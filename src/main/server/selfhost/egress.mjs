/**
 * Copyright (c) 2026, JGraph Ltd
 *
 * The way out of the workers of the self-hosted image that read URLs a page
 * names (/proxy, the fetch= files of /embed2.js): their globalOutbound in the
 * workerd config, in front of the network of network.capnp. It sees every
 * request they make, each redirect included (the runtime that follows a
 * redirect sends the next request here again), with the URL as the runtime
 * reads it, and sends on only what the Java proxy allowed by name and port
 * (Utils.validatedAddress):
 *
 * - http and https only;
 * - no host that ends in .internal, .local or .arpa or that contains
 *   localhost, in any spelling (readHosts: user info, port, trailing dots,
 *   percent-encoding, full-width letters, both readings of a \): names that
 *   a local resolver may answer with an internal service, also where its
 *   address is public;
 * - the default port of the scheme, or one of DRAWIO_PROXY_ALLOWED_PORTS.
 *   An explicit default port (http://example.com:80/) counts as the
 *   default one: the URL drops it. The Java proxy refused it unless listed.
 *
 * Anything else gets a 403 from here and reaches nothing. The addresses are
 * the network's to refuse (network.capnp), the content and the size the
 * proxy's. What passes goes out through the network of the binding NET, or
 * NET10 when ALLOW_INTERNAL_10_NET is 1 (as for the Java proxy: 10.0.0.0/8
 * too); without that binding it gets a 500 and reaches nothing. Only the
 * proxy's egress has NET10 and ALLOW_INTERNAL_10_NET (config.capnp): the
 * fetch= files of /embed2.js always go out through NET, public addresses
 * only, as its script is readable by any page that includes it.
 *
 * Every request that goes out says User-Agent draw.io, as the proxy's own
 * requests and those of the Java EmbedServlet2 did: the proxy refuses such
 * a request (its loop guard), so fetch= of /embed2.js reads nothing through
 * the server's own /proxy (at an address of the server that the network
 * lets through: NAT, a load balancer), and so nothing of 10.x that way.
 *
 * The files of the server's own site (SITE_URL or FILES_URL and the paths
 * under it, with the binding SITE: embed2's stencils and shapes) come from
 * SITE, the webapp's static files, never over the network, which refuses a
 * site on an internal address (and the Java EmbedServlet2 read them from
 * its own webapp). Only those of embed2's egress: the proxy's has no SITE.
 *
 * This file does not follow redirects itself: it hands each redirect back,
 * so that the next request comes through here and is checked as well (a
 * request that arrives here already asks for manual redirects; the option
 * keeps it so).
 *
 * Run it at a current compatibility date (test/selfhost-network uses
 * 2026-10-01): its URL class must be the standard one, which reads
 * http://2130706433:8080/ as 127.0.0.1 port 8080 and parses IPv6 ports. At
 * the legacy dates of the proxy it refuses such URLs (it fails closed).
 *
 * Bindings (env):
 * - NET (required) and NET10: the networks (config.capnp, network.capnp)
 * - ALLOW_INTERNAL_10_NET: 1 for NET10 (the proxy's egress only)
 * - DRAWIO_PROXY_ALLOWED_PORTS: more ports to allow, as for the Java proxy:
 *   numbers from 1 to 65535 separated by commas (spaces are ignored; other
 *   entries are left out). Without it only the default ports.
 * - SITE and SITE_URL: the static files of the server and the URL of its
 *   site (DRAWIO_BASE_URL in the image; an http or https URL without user,
 *   password, query and fragment, as embed2's SITE_URL; otherwise no
 *   request counts as the site's)
 * - FILES_URL: another URL of those files, as SITE_URL (embed2's FILES_URL:
 *   a name that no resolver answers, so that embed2 reads them also without
 *   DRAWIO_BASE_URL)
 */

const REFUSED_SUFFIXES = ['.internal', '.local', '.arpa'];

export default {
	async fetch(request, env)
	{
		let site = sitePath(request.url, env);

		if (site != null)
		{
			return env.SITE.fetch(new Request('http://site' + site, request));
		}
		else if (!allowed(request.url, allowedPorts(env)))
		{
			return new Response('FORBIDDEN', {status: 403, headers: {'Cache-Control': 'no-store'}});
		}

		let network = (env != null) ? ((env.ALLOW_INTERNAL_10_NET === '1') ? env.NET10 : env.NET) : null;

		if (network == null)
		{
			return new Response('NO NETWORK', {status: 500, headers: {'Cache-Control': 'no-store'}});
		}

		let headers = new Headers(request.headers);
		headers.set('User-Agent', 'draw.io');

		return network.fetch(new Request(request, {headers: headers}), {redirect: 'manual'});
	}
};

/**
 * The path and query under SITE_URL or FILES_URL of a URL of the site (with
 * the binding SITE), else null: the same origin, no user or password and a
 * path below that of SITE_URL or FILES_URL.
 */
export function sitePath(url, env)
{
	if (env == null || env.SITE == null)
	{
		return null;
	}

	for (const siteUrl of [env.SITE_URL, env.FILES_URL])
	{
		const path = pathUnder(url, siteUrl);

		if (path != null)
		{
			return path;
		}
	}

	return null;
}

/**
 * The path and query of url under siteUrl (as SITE_URL), else null
 */
function pathUnder(url, siteUrl)
{
	if (typeof siteUrl !== 'string')
	{
		return null;
	}

	let site, parsed;

	try
	{
		site = new URL(siteUrl);
		parsed = new URL(url);
	}
	catch (e)
	{
		return null;
	}

	if ((site.protocol != 'http:' && site.protocol != 'https:') || site.username != '' || site.password != '' ||
		site.search != '' || site.hash != '' || parsed.username != '' || parsed.password != '' ||
		parsed.origin != site.origin)
	{
		return null;
	}

	let base = site.pathname.replace(/\/+$/, '');

	return parsed.pathname.startsWith(base + '/') ? parsed.pathname.substring(base.length) + parsed.search : null;
}

/**
 * Whether the URL may leave: http or https, a host that is no local name and
 * the default port or one of ports (a Set of port numbers as text). The
 * hosts come from readHosts, as for the proxy and embed2: the URL here is
 * the one that the runtime of the worker sends, which a legacy parser may
 * read otherwise than the URL class here (a \ before an @).
 */
export function allowed(url, ports)
{
	let parsed;

	try
	{
		parsed = new URL(url);
	}
	catch (e)
	{
		return false;
	}

	if (parsed.protocol != 'http:' && parsed.protocol != 'https:')
	{
		return false;
	}

	let hosts = readHosts(url);

	if (hosts.length == 0 || hosts.some((host) => host.indexOf('localhost') >= 0 ||
		REFUSED_SUFFIXES.some((suffix) => host.endsWith(suffix))))
	{
		return false;
	}

	return parsed.port == '' || ports.has(parsed.port);
}

// ---- readHosts: the same text in workers/proxy/proxy.js, workers/embed2/embed2.js and
// selfhost/egress.mjs (host-check-copies of test/proxy-worker) ----
/**
 * The most characters of a host as written that readHosts reads (a DNS name
 * has at most 253): NFKC takes time quadratic in a run of combining marks,
 * about 3 s for 60,000 of them and 4 ms for 1024.
 */
const READ_HOST_MAX = 1024;

/**
 * A host once it is decoded and in lower case: IPv6 in brackets, or a name
 * without a delimiter (: / ? # @ [ ] \) and without %. IPv6 is groups of at
 * most four digits and, at the end, an IPv4 address whose parts have at most
 * three: macOS reads more of them, the URL standard and Linux do not.
 * Tolerance: what it takes in brackets but parseIPv6 does not (1:2:3, two ::)
 * is an address for neither.
 */
const HOST_FORM = /^(\[([0-9a-f]{0,4}:){2,8}([0-9a-f]{0,4}|[0-9]{1,3}(\.[0-9]{1,3}){3})\]|[^:\/?#@[\]\\%]*)$/;

/**
 * Returns the hosts of the http or https URL url as a check compares them,
 * else an empty array (another scheme, no host, a host of more than
 * READ_HOST_MAX characters, which is refused unread, or one that is no host:
 * see below). It reads the host as
 * the URL standard does and, where that differs, as workerd's legacy parser
 * and its fetch do (compatibility dates before 2022-10-31, such as the
 * proxy's and embed2's 2022-07-12): the standard ends the host at a \, the
 * legacy parser at the next / only, so for
 * http://example.com\@metadata.google.internal/ it gives both hosts. Not the
 * hostname of the URL class, which at those dates keeps 0x7f.1 as it is and
 * gives [ for every IPv6 address. A host of two or more : without brackets
 * (fd00:ec2::254), which the URL standard refuses, gives the part before
 * the first : and the whole in brackets: workerd's legacy fetch sends such a
 * URL as it is, and its network reads one IPv6 address.
 *
 * A host whose port, brackets or other delimiter is escaped or full-width
 * (169.254.169.254%3A80, %5B::1%5D, %253A), or with brackets around anything
 * but IPv6, gives no hosts at all (HOST_FORM): a check would compare it as a
 * name. fetch loads none of the escaped ones at any date, but at the legacy
 * dates the URL class reads 169.254.169.254:80 in the first, and fetch sends
 * http://[169.254.169.254]/ to that address.
 *
 * Each host is percent-decoded (where that fails, kept as it is), in NFKC
 * (full-width letters and digits as ASCII), without the characters that
 * IDNA ignores (soft hyphen, zero width space, variation selectors), with
 * the ideographic full stops as dots, in lower case and without dots at its
 * end. Tolerance: that is UTS 46 (IDNA) only as far as it maps a host to
 * ASCII; the legacy fetch loads no host beyond ASCII at all. User
 * info, port, path, query and fragment are left out; an IPv6 address keeps
 * its brackets (isInternalAddress reads the forms of an address). Tabs and
 * newlines are removed anywhere and C0 controls and spaces at both ends, as
 * by the URL standard.
 *
 * Linear in the length of url (no lookup tables, no backtracking; NFKC on
 * at most READ_HOST_MAX characters): it runs on every request.
 */
function readHosts(url)
{
	let hosts = [];
	let text = String(url).replace(/[\t\n\r]/g, '');
	let start = 0;
	let end = text.length;

	while (start < end && text.charCodeAt(start) <= 0x20)
	{
		start++;
	}

	while (end > start && text.charCodeAt(end - 1) <= 0x20)
	{
		end--;
	}

	let scheme = /^https?:/i.exec(text.substring(start, start + 6));

	if (scheme == null)
	{
		return hosts;
	}

	let rest = text.substring(start + scheme[0].length, end);
	let slashes = 0;

	while (slashes < rest.length && (rest.charAt(slashes) == '/' || rest.charAt(slashes) == '\\'))
	{
		slashes++;
	}

	// The URL standard: after any number of / and \, up to /, \, ? or #;
	// workerd's legacy parser: after //, up to / ? or #
	if (!addHost(hosts, rest.substring(slashes), true) ||
		(rest.substring(0, 2) == '//' && !addHost(hosts, rest.substring(2), false)))
	{
		return [];
	}

	return hosts;
}

/**
 * Adds the host of the authority at the start of text to hosts, if it has
 * one and hosts does not hold it yet. backslash: \ ends the authority.
 * Returns false for a host of more than READ_HOST_MAX characters and for
 * what is no host (an escaped delimiter, brackets without IPv6).
 */
function addHost(hosts, text, backslash)
{
	let end = text.length;

	for (let i = 0; i < text.length; i++)
	{
		let c = text.charAt(i);

		if (c == '/' || c == '?' || c == '#' || (backslash && c == '\\'))
		{
			end = i;
			break;
		}
	}

	// The host follows the last @ (user info) and ends at the port
	let host = text.substring(text.lastIndexOf('@', end - 1) + 1, end);
	let close = host.indexOf(']');
	let colon = host.indexOf(':');
	let names = [host];

	if (host.length > READ_HOST_MAX)
	{
		return false;
	}
	else if (host.charAt(0) == '[' && close > 0)
	{
		names = [host.substring(0, close + 1)];
	}
	else if (colon >= 0 && host.indexOf(':', colon + 1) > colon)
	{
		names = [host.substring(0, colon), '[' + host + ']'];
	}
	else if (colon >= 0)
	{
		names = [host.substring(0, colon)];
	}

	for (let n = 0; n < names.length; n++)
	{
		let name = names[n];

		try
		{
			name = decodeURIComponent(name);
		}
		catch (e)
		{
			// Kept as it is: its % makes it no host below
		}

		// The characters that IDNA ignores, before and after NFKC (U+1BCA0 to
		// U+1BCA3 and U+E0100 to U+E01EF as their surrogate pairs)
		let ignored = /[\u00AD\u034F\u180B-\u180F\u200B\u2060-\u2064\uFE00-\uFE0F\uFEFF]|\uD82F[\uDCA0-\uDCA3]|\uDB40[\uDD00-\uDDEF]/g;
		name = name.replace(ignored, '').normalize('NFKC').replace(ignored, '').replace(/\u3002/g, '.').toLowerCase();

		// Neither parser loads another host, but for the legacy one's
		// [127.0.0.1]. Left alone with a \ as written: that is a path for the
		// URL standard, and the legacy parser loads no such host
		if (host.indexOf('\\') < 0 && !HOST_FORM.test(name))
		{
			return false;
		}

		let last = name.length;

		while (last > 0 && name.charAt(last - 1) == '.')
		{
			last--;
		}

		name = name.substring(0, last);

		if (name != '' && hosts.indexOf(name) < 0)
		{
			hosts.push(name);
		}
	}

	return true;
}
// ---- end of readHosts ----

/**
 * The ports of DRAWIO_PROXY_ALLOWED_PORTS as a Set of their text (as
 * URL.port gives them: no leading zero)
 */
export function allowedPorts(env)
{
	let ports = new Set();
	let value = (env != null && typeof env.DRAWIO_PROXY_ALLOWED_PORTS === 'string') ? env.DRAWIO_PROXY_ALLOWED_PORTS : '';

	for (let entry of value.split(','))
	{
		entry = entry.trim();

		if (/^[0-9]{1,5}$/.test(entry))
		{
			let port = parseInt(entry, 10);

			if (port >= 1 && port <= 65535)
			{
				ports.add(String(port));
			}
		}
	}

	return ports;
}
