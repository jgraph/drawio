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
 *   localhost (trailing dots are ignored): names that a local resolver may
 *   answer with an internal service, also where its address is public;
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
 * the default port or one of ports (a Set of port numbers as text).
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

	let host = parsed.hostname.toLowerCase().replace(/\.+$/, '');

	if (host.indexOf('localhost') >= 0 || REFUSED_SUFFIXES.some((suffix) => host.endsWith(suffix)))
	{
		return false;
	}

	return parsed.port == '' || ports.has(parsed.port);
}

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
