/**
 * Copyright (c) 2011-2020, JGraph Ltd
 *
 * /proxy: fetches a file for the editor from a host that it cannot read
 * itself (no CORS there) and returns it if it is a diagram, a picture or a
 * font.
 *
 * This source is public and runs unchanged on Cloudflare, where draw.io's
 * production configures it in a private wrangler.toml, and is to run on
 * workerd in the self-hosted image. It names no host of draw.io: hosts and
 * allow-lists are variables (test/public-mirror, check server-public).
 *
 * Variables and bindings:
 * - ENABLE_DRAWIO_PROXY: "1" turns the proxy on, as the variable of the same
 *   name did for the Java proxy. Without it (or with any other value) every
 *   request gets an empty 404 and nothing is fetched. Production's config
 *   sets it; the self-hosted image leaves it to the server's owner.
 *
 * Optional:
 * - CORS_DOMAINS: the domains whose pages, and the pages of their
 *   subdomains, may read the answers (Access-Control-Allow-Origin),
 *   separated by spaces or commas. None without it: the pages of a
 *   self-hosted server are on its own origin and need no CORS.
 * - LOG: a service binding that takes the log lines. Without it the lines
 *   go to the console.
 *
 * The URL (url=) must be http or https, its scheme in any case (HTTP:// is
 * http://, as for the URL standard and the Java proxy; refused until December
 * 2026). The proxy writes the scheme in lower case once (getTargetUrl) and
 * fetches and checks that one string; it changes nothing else in it.
 *
 * Private addresses: the URL check below refuses only the metadata host, by
 * its text (getTargetUrl). The runtime's network must refuse loopback,
 * private, link-local and other internal addresses, as Cloudflare's does and
 * workerd's default network (allow = ["public"]) does. Never run it where
 * the network allows them, such as wrangler dev (Miniflare allows private
 * addresses): it would fetch internal pages for anyone. The self-hosted
 * image runs it behind src/main/server/selfhost/egress.mjs, which checks the
 * port and the local names of Java (.internal, .local, .arpa, localhost) on
 * every request, redirects included (DRAWIO_PROXY_ALLOWED_PORTS), and the
 * network of network.capnp there, which refuses internal addresses
 * (test/selfhost-network).
 */

 addEventListener('fetch', event => {
	event.respondWith(handleRequest(event))
  })
  
  /**
   * Deadline of the whole request: the answers of the server, its
   * redirects, the other widths of a Wikimedia thumbnail and the body, so a
   * server that trickles its body (GHSA-r85c) cannot hold a request open.
   * As the budget of the Java servlets (Utils.HTTP_TOTAL_BUDGET) and embed2's
   * FETCH_DEADLINE. Until December 2026 there was none; from 12 to 13
   * December it was TIMEOUT, which failed pictures that took longer.
   */
  const DEADLINE = 120 * 1000; // 2 min
  /**
   * Longest wait for an answer of the server or for the next piece of its
   * body, as the Java proxy's connect and read timeouts (Utils.HTTP_TIMEOUT,
   * per read), so a server that stops sending ends before DEADLINE. fetch
   * follows the redirects of a request without Authorization itself: they
   * share one wait.
   */
  const TIMEOUT = 29000;
  /**
   * Largest response body the proxy returns, as in the Java ProxyServlet
   * (Utils.MAX_SIZE). The body is buffered for the content check and for
   * base64, and an isolate has 128 MB for all of its requests.
   */
  const MAX_SIZE = 20 * 1024 * 1024;
  /**
   * Bytes of the largest and of the first blocks that readRestricted copies
   * the pieces of a body into. Each block after the first is as large as the
   * blocks before it, so a small body gets small blocks.
   */
  const BLOCK_SIZE = 64 * 1024;
  const FIRST_BLOCK_SIZE = 1024;
  /**
   * URLs that get the client's Authorization header, as prefixes. Only the
   * Trello clients send one (TrelloClient.js, connect/trello/js/attSection.js),
   * for attachment URLs that they pick by file name, so a link attachment
   * named x.drawio could send the viewer's Trello token to any host. Downloads
   * from these hosts redirect to signed files.trello.com URLs, which need no
   * header.
   */
  const AUTH_PREFIXES = ['https://trello.com/', 'https://api.trello.com/'];
  /**
   * Most redirects followed, as in the Java ProxyServlet.
   */
  const MAX_REDIRECTS = 7;
  /**
   * Redirect statuses that fetch follows.
   */
  const REDIRECT_STATUS = [301, 302, 303, 307, 308];
  /**
   * Widths of the thumbnails that upload.wikimedia.org serves to direct
   * requests. It refuses every other width with 400 "Use thumbnail sizes
   * listed on https://w.wiki/GHai" (Wikimedia task T414805), browsers
   * included, so pictures in diagrams that link eg. 1200px-Logo.svg.png show
   * nothing. Wikimedia's own pages round up to the next of these widths, and
   * so does getWikimediaThumbUrls (DID-21296).
   */
  const WIKIMEDIA_WIDTHS = [20, 40, 60, 120, 250, 330, 500, 960, 1280, 1920, 3840];
  /**
   * Widest thumbnail that getWikimediaThumbUrls asks for: diagrams show
   * pictures far smaller, and a picture at 3840 px can be larger than
   * MAX_SIZE or than the apps take (10 MB in the Confluence Cloud viewer).
   */
  const WIKIMEDIA_MAX_WIDTH = 1920;
  /**
   * @param {Request} request
   */
  async function handleRequest(event) 
  {
	  let request = event.request;

	  if (!proxyEnabled())
	  {
		  return new Response(null, { status: 404 });
	  }
	  
	  if (request.method !== 'GET') 
	  {
		  return new Response('Only GET method is supported', { status: 400 })
	  }

	  // Refuses pages and frames: the clients fetch from script or load
	  // images. Links to /proxy?url= are spread for SEO spam and to hand out
	  // pages of other sites as downloads from our domain (phishing).
	  if (request.headers.get('Sec-Fetch-Mode') == 'navigate')
	  {
		  return new Response('Forbidden', { status: 403,
			  headers: { 'X-Robots-Tag': 'noindex' } });
	  }

	  let reqUrl = new URL(request.url);
	  let params = reqUrl.searchParams;
	  let urlParam = params.get('url');
	  // The one URL that every check below and fetch see
	  let url = getTargetUrl(urlParam);
	  
	  if (url != null)
	  {
		  // build the UML source from the compressed request parameter
		  let ref = request.headers.get('referer');
		  let ua = request.headers.get('User-Agent');
		  let auth = request.headers.get('Authorization');
		  let dom = getCorsDomain(ref, ua);
		  let timeout = createTimeout(DEADLINE, TIMEOUT);
		  
		  try
		  {
			  if (ua == 'draw.io')
			  {
				throw new Error('infinite loop detected, proxy should not call itself');
			  }

			  var headers = {
				  'Cache-Control': 'private, max-age=86400',
				  'Content-Type': 'application/octet-stream',
				  // Crawlers follow links to proxied URLs
				  'X-Robots-Tag': 'noindex'
			  }
			  
			  if (dom)
			  {
				  headers['Access-Control-Allow-Origin'] = dom;
			  }
			  
			  let response = await fetchProxied(url, auth, timeout);
			  
			  let status = response.status;
			  
			  if (status >= 200 && status <= 299)
			  {
				  let body = await readRestricted(response, MAX_SIZE, timeout);

				  if (body == null)
				  {
					  event.waitUntil(log('FINE', 'proxy response too large', url, ref));
					  return new Response('BAD_REQUEST', { status: 400 });
				  }
				  // Copies input stream to output stream
				  else if (contentAlwaysAllowed(url) || checkStreamContent(body))
				  {
					  let base64 = params.get('base64') == '1';
  //					event.waitUntil(log('FINEST', 'processed proxy request', url, ref));
					  return new Response(base64? bytesToBase64(body) : body, {
						  status: status,
						  headers: headers
					  });
				  }
				  else
				  {
					  event.waitUntil(log('SEVERE', 'proxy request with invalid content', url, ref));
					  return new Response('BAD_REQUEST', { status: 400 });
				  }
			  }
			  else if (status == 404)
			  {
				  event.waitUntil(log('FINE', 'proxy request not found', url, ref));
				  return new Response('BAD_REQUEST', { status: 400 });
			  }
			  else if (status == 408 || status == 504)
			  {
				  event.waitUntil(log('FINE', 'proxy request time out', url, ref));
				  return new Response('BAD_REQUEST', { status: 400 });
			  }
			  else
			  {
				  event.waitUntil(log('SEVERE', 'proxy request failed with status ' + status, url, ref));
				  return new Response('BAD_REQUEST', { status: 400 });
			  }
		  }
		  catch(e)
		  {
			  if (e != null && e.name == 'TimeoutError')
			  {
				  event.waitUntil(log('FINE', 'proxy request time out', url, ref));
				  return new Response('BAD_REQUEST', { status: 400 });
			  }

			  // Fetch errors quote the full URL, redirect targets included,
			  // after a fixed phrase ("Fetch API cannot load: <url>", "Too
			  // many redirects.<urls>"), so only that phrase is logged
			  event.waitUntil(log('SEVERE', 'proxy request failed with error ' + String(e.message).split(/[:.]/)[0], url, ref));
			  return new Response('BAD_REQUEST', { status: 400 });			
		  }
		  finally
		  {
			  timeout.stop();
		  }
	  }
	  else
	  {
		  event.waitUntil(log('SEVERE', 'proxy request with invalid URL parameter', urlParam));
		  return new Response('BAD_REQUEST', { status: 400 });
	  }
  }
  
  /**
   * Whether ENABLE_DRAWIO_PROXY is "1" (only that, as in the Java proxy)
   */
  function proxyEnabled()
  {
	  return typeof ENABLE_DRAWIO_PROXY !== 'undefined' && ENABLE_DRAWIO_PROXY === '1';
  }

  /**
   * Returns the timeouts of one request: signal, for its fetches, aborts
   * with a TimeoutError total ms after this call, or idle ms after the last
   * call of wait (before each answer and each read of the body). stop
   * clears both timers.
   */
  function createTimeout(total, idle)
  {
	  let controller = new AbortController();
	  let abort = function()
	  {
		  controller.abort(new DOMException('The operation was aborted due to timeout', 'TimeoutError'));
	  };
	  let totalTimer = setTimeout(abort, total);
	  let idleTimer = null;

	  return {
		  signal: controller.signal,
		  wait: function()
		  {
			  clearTimeout(idleTimer);
			  idleTimer = setTimeout(abort, idle);
		  },
		  stop: function()
		  {
			  clearTimeout(totalTimer);
			  clearTimeout(idleTimer);
		  }
	  };
  }

  /**
   * Returns the URL that the proxy fetches for the parameter url, or null if
   * it fetches none: an http or https URL in any case of its scheme, as the
   * URL standard, browsers and the Java proxy's URL class read it (D9 (d) of
   * the Java retirement; until December 2026 HTTP:// got a 400), without
   * the text ://metadata.google.internal/ in any case. That is a check of the
   * text only, as before: a port, user info, a trailing dot or ?, # or \
   * right after the host get past it, so the network must refuse the host
   * (see the top of this file; on Cloudflare the name does not resolve, the
   * self-hosted egress refuses .internal in all these forms, and fetch a \).
   * It is url with its scheme in lower case and the rest as it was sent:
   * every check below and fetch see this one string. The
   * Authorization (getAuthPrefix) and the Wikimedia widths compare it with
   * prefixes that end with the slash after the host, in lower case, so a
   * host in another case fails them (closed: no Authorization, the width as
   * asked); the content check of contentAlwaysAllowed compares it in lower
   * case, also with the slash after the host.
   *
   * Not the href of the URL class: at production's compatibility date
   * (2022-07-12) that is workerd's legacy parser, which writes the query
   * anew (%20 becomes +, = in a value %3D, ; %3B: a signed URL would break)
   * and throws on a stray % or a host beyond ASCII, which fetch sends as
   * they are.
   */
  function getTargetUrl(url)
  {
	  let scheme = (url != null) ? /^https?:\/\//i.exec(url) : null;

	  if (scheme == null)
	  {
		  return null;
	  }

	  url = scheme[0].toLowerCase() + url.substring(scheme[0].length);

	  return (url.toLowerCase().indexOf('://metadata.google.internal/') < 0) ? url : null;
  }
  
  /**
  * Returns true if the content check should be omitted.
  */
  function contentAlwaysAllowed(url)
  {
	  return url.toLowerCase()
			  .startsWith('https://trello-attachments.s3.amazonaws.com/')
			  || url.toLowerCase().startsWith('https://docs.google.com/');
  }
  
  /**
   * Fetches url with fetchFollow. A Wikimedia thumbnail at a width that
   * Wikimedia refuses is fetched at the next standard width instead and, if
   * that fails, at the standard width below, as a raster original narrower
   * than the next width has no thumbnail at that width. Returns the last
   * response. timeout (createTimeout) ends every request and the body.
   */
  async function fetchProxied(url, auth, timeout)
  {
	  let urls = getWikimediaThumbUrls(url) || [url];
	  let response = null;

	  for (let i = 0; i < urls.length; i++)
	  {
		  if (response != null && response.body != null)
		  {
			  await response.body.cancel();
		  }

		  response = await fetchFollow(urls[i], auth, timeout);

		  if (response.ok)
		  {
			  break;
		  }
	  }

	  return response;
  }

  /**
   * Returns the URLs to try for a thumbnail on upload.wikimedia.org whose
   * file name (eg. 1200px-Logo.svg.png, page1-800px-Doc.pdf.jpg) has a width
   * that is not in WIKIMEDIA_WIDTHS: the URL with the next width up, at most
   * WIKIMEDIA_MAX_WIDTH, and with the width below that, the rest of the URL
   * unchanged. The width is the first one in the file name, as the name of
   * the original that follows it can have one too (1280px-Map-1200px.png).
   * Returns null for any other URL. Only the digits of the width change,
   * never the host.
   */
  function getWikimediaThumbUrls(url)
  {
	  let end = url.search(/[?#]/);
	  let path = (end < 0) ? url : url.substring(0, end);
	  let slash = path.lastIndexOf('/');
	  // The prefix (page1-, lossy-page1-) is tried shortest first, none first
	  let name = /^((?:[^\/]*?-)??)([0-9]{1,6})px-([^\/]+)$/.exec(path.substring(slash + 1));

	  if (name == null || !/^https?:\/\/upload\.wikimedia\.org\/[^\/]+\/[^\/]+\/thumb\//.test(path))
	  {
		  return null;
	  }

	  let width = parseInt(name[2], 10);

	  if (WIKIMEDIA_WIDTHS.indexOf(width) >= 0)
	  {
		  return null;
	  }

	  let i = 0;

	  while (WIKIMEDIA_WIDTHS[i] < width && WIKIMEDIA_WIDTHS[i] < WIKIMEDIA_MAX_WIDTH)
	  {
		  i++;
	  }

	  let up = WIKIMEDIA_WIDTHS[i];
	  let down = (i > 0) ? WIKIMEDIA_WIDTHS[i - 1] : null;

	  let start = path.substring(0, slash + 1) + name[1];
	  let rest = 'px-' + name[3] + ((end < 0) ? '' : url.substring(end));

	  return [up, down].filter(function(w)
	  {
		  return w != null;
	  }).map(function(w)
	  {
		  return start + w + rest;
	  });
  }

  /**
   * Fetches url and follows redirects. The client's Authorization header
   * goes to AUTH_PREFIXES only. Fetch keeps it on every redirect in workerd,
   * so these requests follow redirects here and drop the header for the rest
   * of the chain once a redirect leaves the prefix (https to http included,
   * and trello.com to api.trello.com). Other
   * requests use fetch's redirects as before: the URL class re-encodes the
   * query when it resolves a relative Location.
   */
  async function fetchFollow(url, auth, timeout)
  {
	  let headers = {
		  // Workaround for 451 response from Iconfinder CDN
		  'User-Agent': 'draw.io'
	  };
	  let prefix = (auth) ? getAuthPrefix(url) : null;

	  if (prefix != null)
	  {
		  headers['Authorization'] = auth;

		  for (let redirects = 0; ; redirects++)
		  {
			  timeout.wait();
			  let response = await fetch(url, {
				  method: 'GET',
				  headers: headers,
				  redirect: 'manual',
				  signal: timeout.signal
			  });
			  let location = response.headers.get('Location');

			  if (REDIRECT_STATUS.indexOf(response.status) < 0 || location == null)
			  {
				  return response;
			  }
			  else if (response.body != null)
			  {
				  await response.body.cancel();
			  }

			  // Same phrase as fetch's error, which is all that is logged
			  if (redirects >= MAX_REDIRECTS)
			  {
				  throw new Error('Too many redirects');
			  }

			  url = (/^[a-z][a-z0-9+.-]*:/i.test(location)) ? location :
				  new URL(location, url).href;

			  if (getAuthPrefix(url) != prefix)
			  {
				  delete headers['Authorization'];
				  break;
			  }
		  }
	  }

	  timeout.wait();

	  return fetch(url, {
		  method: 'GET',
		  headers: headers,
		  redirect: 'follow',
		  signal: timeout.signal
	  });
  }

  /**
   * Returns the entry of AUTH_PREFIXES that url starts with, or null. The
   * host is followed by a slash, so every URL parser finds the same host.
   * The URL class and fetch use different parsers at some compatibility
   * dates and disagree on eg. https://trello.com\@evil.example/.
   */
  function getAuthPrefix(url)
  {
	  for (let i = 0; i < AUTH_PREFIXES.length; i++)
	  {
		  if (url.startsWith(AUTH_PREFIXES[i]))
		  {
			  return AUTH_PREFIXES[i];
		  }
	  }

	  return null;
  }
  
  /**
  * Gets CORS header for request. Returning null means do not respond.
  * A referer on a domain of CORS_DOMAINS, or on one of its subdomains, gets
  * its origin, cut at the first '.<domain>/' of the referer as it was sent.
  * The cut has always been made that way, so an upper-case host or the
  * domain without a subdomain gives a cut origin, which matches no page.
  */
  function getCorsDomain(referer, userAgent)
  {
	  let dom = null;
	  let domains = getCorsDomains();

	  for (let i = 0; i < domains.length && dom == null; i++)
	  {
		  let domain = domains[i];

		  if (referer != null && new RegExp('^https?://([a-z0-9,-]+[.])*' +
			  domain.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '/.*').test(referer.toLowerCase()))
		  {
			  dom = referer.toLowerCase().substring(0,
				  referer.indexOf('.' + domain + '/') + domain.length + 1);
		  }
	  }

	  // Enables Confluence/Jira proxy via referer or hardcoded user-agent (for old versions)
	  // UA refers to old FF on macOS so low risk and fixes requests from existing servers
	  if (dom == null && (referer == 'draw.io Proxy Confluence Server'
			  || userAgent == 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10.12; rv:50.0) Gecko/20100101 Firefox/50.0'))
	  {
		  dom = '';
	  }
  
	  return dom;
  }

  /**
   * Returns the domains of the variable CORS_DOMAINS in lower case, or none
   * without it.
   */
  function getCorsDomains()
  {
	  let value = (typeof CORS_DOMAINS === 'string') ? CORS_DOMAINS : '';

	  return value.toLowerCase().split(/[\s,]+/).filter(function(domain)
	  {
		  return domain != '';
	  });
  }
  
  /**
   * Checks the file type of an input stream and returns the
   * bytes that have been read (because URL connections to not
   * have support for mark/reset).
   * Ported from Java although it can be simplified in JS!
   */
  function checkStreamContent(body)
  {
	  if (body != null)
	  {
		  let head = new TextDecoder("utf-8").decode(body.subarray(0, 50));
  
		  let c1 = head[0],
		  c2 = head[1],
		  c3 = head[2],
		  c4 = head[3],
		  c5 = head[4],
		  c6 = head[5],
		  c7 = head[6],
		  c8 = head[7],
		  c9 = head[8],
		  c10 = head[9],
		  c11 = head[10],
		  c12 = head[11],
		  c13 = head[12],
		  c14 = head[13],
		  c15 = head[14],
		  c16 = head[15];
		  
		  let cc1 = body[0],
		  cc2 = body[1],
		  cc3 = body[2],
		  cc4 = body[3],
		  cc5 = body[4],
		  cc6 = body[5],
		  cc7 = body[6],
		  cc8 = body[7],
		  cc9 = body[8],
		  cc10 = body[9],
		  cc11 = body[10],
		  cc12 = body[11],
		  cc13 = body[12],
		  cc14 = body[13],
		  cc15 = body[14],
		  cc16 = body[15];
  
		  if (c1 == '<')
		  {
			  // text/html
			  if (c2 == '!'
					  || ((c2 == 'h'
							  && (c3 == 't' && c4 == 'm' && c5 == 'l'
									  || c3 == 'e' && c4 == 'a' && c5 == 'd')
							  || (c2 == 'b' && c3 == 'o' && c4 == 'd'
									  && c5 == 'y')))
					  || ((c2 == 'H'
							  && (c3 == 'T' && c4 == 'M' && c5 == 'L'
									  || c3 == 'E' && c4 == 'A' && c5 == 'D')
							  || (c2 == 'B' && c3 == 'O' && c4 == 'D'
									  && c5 == 'Y'))))
			  {
				  return true;
			  }
  
			  // application/xml
			  if (c2 == '?' && c3 == 'x' && c4 == 'm' && c5 == 'l'
					  && c6 == ' ')
			  {
				  return true;
			  }
			  
			  // application/svg+xml
			  if (c2 == 's' && c3 == 'v' && c4 == 'g' && c5 == ' ')
			  {
				  return true;
			  }
		  }
  
		  // big and little (identical) endian UTF-8 encodings, with BOM
		  // application/xml
		  if (cc1 == 0xef && cc2 == 0xbb && cc3 == 0xbf)
		  {
			  if (c4 == '<' && c5 == '?' && c6 == 'x')
			  {
				  return true;
			  }
		  }
  
		  // big and little endian UTF-16 encodings, with byte order mark
		  // application/xml
		  if (cc1 == 0xfe && cc2 == 0xff)
		  {
			  if (cc3 == 0 && c4 == '<' && cc5 == 0 && c6 == '?' && cc7 == 0
					  && c8 == 'x')
			  {
				  return true;
			  }
		  }
  
		  // application/xml
		  if (cc1 == 0xff && cc2 == 0xfe)
		  {
			  if (c3 == '<' && cc4 == 0 && c5 == '?' && cc6 == 0 && c7 == 'x'
					  && cc8 == 0)
			  {
				  return true;
			  }
		  }
  
		  // big and little endian UTF-32 encodings, with BOM
		  // application/xml
		  if (cc1 == 0x00 && cc2 == 0x00 && cc3 == 0xfe && cc4 == 0xff)
		  {
			  if (cc5 == 0 && cc6 == 0 && cc7 == 0 && c8 == '<' && cc9 == 0
					  && cc10 == 0 && cc11 == 0 && c12 == '?' && cc13 == 0
					  && cc14 == 0 && cc15 == 0 && c16 == 'x')
			  {
				  return true;
			  }
		  }
  
		  // application/xml
		  if (cc1 == 0xff && cc2 == 0xfe && cc3 == 0x00 && cc4 == 0x00)
		  {
			  if (c5 == '<' && cc6 == 0 && cc7 == 0 && cc8 == 0 && c9 == '?'
					  && cc10 == 0 && cc11 == 0 && cc12 == 0 && c13 == 'x'
					  && cc14 == 0 && cc15 == 0 && cc16 == 0)
			  {
				  return true;
			  }
		  }
  
		  // image/gif
		  if (c1 == 'G' && c2 == 'I' && c3 == 'F' && c4 == '8')
		  {
			  return true;
		  }
  
		  // image/x-bitmap
		  if (c1 == '#' && c2 == 'd' && c3 == 'e' && c4 == 'f')
		  {
			  return true;
		  }
  
		  // image/x-pixmap
		  if (c1 == '!' && c2 == ' ' && c3 == 'X' && c4 == 'P' && c5 == 'M'
				  && c6 == '2')
		  {
			  return true;
		  }
  
		  // image/png
		  if (cc1 == 137 && cc2 == 80 && cc3 == 78 && cc4 == 71 && cc5 == 13
				  && cc6 == 10 && cc7 == 26 && cc8 == 10)
		  {
			  return true;
		  }
  
		  // image/jpeg
		  if (cc1 == 0xFF && cc2 == 0xD8 && cc3 == 0xFF)
		  {
			  if (cc4 == 0xE0 || cc4 == 0xEE)
			  {
				  return true;
			  }
  
			  /**
			   * File format used by digital cameras to store images.
			   * Exif Format can be read by any application supporting
			   * JPEG. Exif Spec can be found at:
			   * http://www.pima.net/standards/it10/PIMA15740/Exif_2-1.PDF
			   */
			  if ((cc4 == 0xE1) && (c7 == 'E' && c8 == 'x' && c9 == 'i'
					  && c10 == 'f' && cc11 == 0))
			  {
				  return true;
			  }
		  }

		  // image/webp (RIFF container of type WEBP)
		  if (cc1 == 0x52 && cc2 == 0x49 && cc3 == 0x46 && cc4 == 0x46
				  && cc9 == 0x57 && cc10 == 0x45 && cc11 == 0x42 && cc12 == 0x50)
		  {
			  return true;
		  }

		  // image/avif (ftyp box with the brand avif of an image or avis of
		  // an image sequence)
		  if (cc5 == 0x66 && cc6 == 0x74 && cc7 == 0x79 && cc8 == 0x70
				  && cc9 == 0x61 && cc10 == 0x76 && cc11 == 0x69
				  && (cc12 == 0x66 || cc12 == 0x73))
		  {
			  return true;
		  }

		  // Additional signatures
		  // See https://www.garykessler.net/library/file_sigs.html
		  // and https://en.wikipedia.org/wiki/List_of_file_signatures
		  // TODO: Add check for .eot fonts
		  // ttf
		  if (cc1 == 0x00 && cc2 == 0x01 && cc3 == 0x00 && cc4 == 0x00
				  && cc5 == 0x00)
		  {
			  return true;
		  }
  
		  // otf
		  if (cc1 == 0x4F && cc2 == 0x54 && cc3 == 0x54 && cc4 == 0x4F
				  && cc5 == 0x00)
		  {
			  return true;
		  }
  
		  // woff
		  if (cc1 == 0x77 && cc2 == 0x4F && cc3 == 0x46 && cc4 == 0x46)
		  {
			  return true;
		  }
  
		  // woff2
		  if (cc1 == 0x77 && cc2 == 0x4F && cc3 == 0x46 && cc4 == 0x32)
		  {
			  return true;
		  }
  
		  // vsdx, vssx (also zip, jar, odt, ods, odp, docx, xlsx, pptx, apk, aar)
		  if (cc1 == 0x50 && cc2 == 0x4B && cc3 == 0x03 && cc4 == 0x04)
		  {
			  return true;
		  }
		  else if (cc1 == 0x50 && cc2 == 0x4B && cc3 == 0x03 && cc4 == 0x06)
		  {
			  return true;
		  }
  
		  // vsd, ppt
		  if (cc1 == 0xD0 && cc2 == 0xCF && cc3 == 0x11 && cc4 == 0xE0
				  && cc5 == 0xA1 && cc6 == 0xB1 && cc7 == 0x1A && cc8 == 0xE1)
		  {
			  return true;
		  }
  
		  // mxfile, mxlibrary, mxGraphModel
		  if (c1 == '<' && c2 == 'm' && c3 == 'x')
		  {
			  return true;
		  }
  
		  if (c1 == '<' && c2 == 'D' && c3 == 'O' && c4 == 'C' && c5 == 'T'
				  && c6 == 'Y' && c7 == 'P' && c8 == 'E')
		  {
			  return true;
		  }
  
		  if (c1 == '<' && c2 == '!' && c3 == '-' && c4 == '-' && c5 == '['
				  && c6 == 'i' && c7 == 'f' && c8 == ' ')
		  {
			  return true;
		  }
  
		  // Gliffy
		  if (c1 == '{' && c2 == '"' && c3 == 'c' && c4 == 'o' && c5 == 'n'
				  && c6 == 't' && c7 == 'e' && c8 == 'n' && c9 == 't'
				  && c10 == 'T' && c11 == 'y' && c12 == 'p' && c13 == 'e'
				  && c14 == '"' && c15 == ':')
		  {
			  return true;
		  }
  
		  // Lucidchart
		  if (c1 == '{' && c2 == '"' && c3 == 's' && c4 == 't' && c5 == 'a'
				  && c6 == 't' && c7 == 'e' && c8 == '"' && c9 == ':')
		  {
			  return true;
		  }

		  // Google fonts css
		  if (head.replace(/^\/\*[\s\S]*?\*\//, '').indexOf('@font-face') == 0)
		  {
			return true;
		  }
	  }
  
	  return false;
  }
  
  /**
   * Reads the response body into one array, or returns null and cancels the
   * body if it has more than limit bytes. Content-Length rejects early, but
   * it can be missing, wrong or the compressed size, so the bytes are
   * counted as well. timeout (createTimeout) waits anew for each read. The
   * pieces of the body are copied into blocks of FIRST_BLOCK_SIZE up to
   * BLOCK_SIZE bytes, never kept: each piece can be a view of a buffer of its
   * own that is far larger than its bytes, so a server that sends a byte at
   * a time made the proxy hold a buffer for each byte (on workerd 200,000
   * pieces of one byte, a body of 200 KB, held 994 MB; the release check of
   * 32.8.7). The blocks and the body together hold about twice the bytes,
   * as the pieces and the body did for pieces that fill their buffers, and
   * a body of a few bytes holds 1 KB of blocks.
   */
  async function readRestricted(response, limit, timeout)
  {
	  let contentLength = Number(response.headers.get('Content-Length'));

	  if (response.body == null)
	  {
		  return new Uint8Array(0);
	  }
	  else if (contentLength > limit)
	  {
		  await response.body.cancel();

		  return null;
	  }

	  let reader = response.body.getReader();
	  let blocks = [];
	  let block = null;
	  let filled = 0;
	  let copied = 0;
	  let total = 0;

	  while (true)
	  {
		  timeout.wait();
		  let result = await reader.read();

		  if (result.done)
		  {
			  break;
		  }

		  let piece = result.value;
		  total += piece.byteLength;

		  if (total > limit)
		  {
			  await reader.cancel();

			  return null;
		  }

		  for (let offset = 0; offset < piece.byteLength;)
		  {
			  if (block == null)
			  {
				  block = new Uint8Array(Math.min(BLOCK_SIZE, Math.max(FIRST_BLOCK_SIZE, copied)));
				  filled = 0;
			  }

			  let count = Math.min(block.byteLength - filled, piece.byteLength - offset);
			  block.set(piece.subarray(offset, offset + count), filled);
			  filled += count;
			  offset += count;

			  if (filled == block.byteLength)
			  {
				  blocks.push(block);
				  copied += filled;
				  block = null;
			  }
		  }
	  }

	  let body = new Uint8Array(total);
	  let offset = 0;

	  for (let i = 0; i < blocks.length; i++)
	  {
		  body.set(blocks[i], offset);
		  offset += blocks[i].byteLength;
	  }

	  if (block != null)
	  {
		  body.set(block.subarray(0, filled), offset);
	  }

	  return body;
  }

  /**
   * Returns the base64 of bytes as ASCII bytes. Slices of a multiple of 3
   * bytes are encoded with btoa, so only the last one is padded, and are
   * written straight into the result, which avoids a joined string and its
   * UTF-8 copy in the response. Appending one character at a time used
   * about 30 bytes of memory per input byte (a 5 MB body took 180 MB).
   */
  function bytesToBase64(bytes)
  {
	  const SLICE = 3 * 8192;
	  let encoder = new TextEncoder();
	  let result = new Uint8Array(4 * Math.ceil(bytes.length / 3));
	  let offset = 0;

	  for (let i = 0; i < bytes.length; i += SLICE)
	  {
		  offset += encoder.encodeInto(btoa(String.fromCharCode.apply(null,
			  bytes.subarray(i, i + SLICE))), result.subarray(offset)).written;
	  }

	  return result;
  }
  
  /**
   * Reduces a URL to its origin for the logs, as full URLs can carry paths,
   * query strings and tokens (user data). Returns null for null and
   * '[invalid]' if the URL does not parse or has no origin (eg. file:).
   */
  function logOrigin(url)
  {
	  if (url == null)
	  {
		  return null;
	  }

	  try
	  {
		  let origin = new URL(url).origin;

		  return (origin != 'null') ? origin + '/' : '[invalid]';
	  }
	  catch (e)
	  {
		  return '[invalid]';
	  }
  };

  function log(level, msg, url, ref) 
  {
	// Origins only: the proxied URL can carry signed-URL tokens and the
	// referer can be the Connect iframe URL with its jwt. The Confluence
	// Server plugin sends a fixed referer that is not a URL. The user agent
	// is not logged (it was until 27 Nov 2026).
	url = logOrigin(url);
	ref = (ref == 'draw.io Proxy Confluence Server') ? ref : logOrigin(ref);

	return sendLog('PROXY', level + ', ' + msg + ': url='
			  + ((url != null) ? url : '[null]')
			  + ', referer=' + ((ref != null) ? ref : '[null]'));
  };

  /**
   * Sends a line to the service binding LOG, which takes the log lines of
   * the workers (on Cloudflare the worker that keeps draw.io's logs; its
   * wrangler.toml says where). The line goes in a POST body, never in a
   * URL. The host in the URL is a placeholder: the binding decides where the
   * request goes. Without the binding (a self-hosted server) the line goes
   * to the console.
   */
  function sendLog(src, data)
  {
	if (typeof LOG === 'undefined' || LOG == null)
	{
		console.log(src + ' ' + data);

		return Promise.resolve();
	}

	return LOG.fetch('https://log-worker/images/1x1.png', {method: 'POST',
		headers: {'Content-Type': 'application/json'},
		body: JSON.stringify({src: src, data: data})}).then(function(res)
	{
		return (res.body != null) ? res.body.cancel() : null;
	}).catch(function()
	{
		// ignore
	});
  };