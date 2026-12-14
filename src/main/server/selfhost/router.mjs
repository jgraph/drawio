/**
 * Copyright (c) 2026, JGraph Ltd
 *
 * The front of the self-hosted server (config.capnp): every request on its
 * socket comes here first and goes to the worker of its path, as Tomcat
 * mapped the servlets of the Java image:
 * - /proxy: the proxy (PROXY), which answers 404 unless ENABLE_DRAWIO_PROXY
 *   is 1;
 * - /embed2.js: the viewer loader (EMBED2), with the context path taken off;
 * - /google, /microsoft, /gitlab and /github2: the sign-ins (AUTH), with the
 *   path as it is, as the auth core keeps the context path in its cookies
 *   and redirect URIs;
 * - /js/PreConfig.js and /js/PostConfig.js: the editor's settings from the
 *   variables (PRECONFIG, preconfig.mjs), with the context path taken off,
 *   also with empty segments (/drawio//js/PreConfig.js): the static files
 *   serve the editor at /drawio//, and the editor loads its settings
 *   relative to the page. static.mjs refuses any other spelling of these
 *   names, so the webapp's own files of these names are never served;
 * - anything else: the files of the webapp (STATIC), with the context path
 *   taken off.
 * The other paths of the Java image (/export, /service, /convert, /dropbox,
 * /log, /embed.js, /i/) are gone and get the webapp's 404.
 *
 * The context path is that of the Java image: the last segment of the path
 * of DRAWIO_SERVER_URL, else of DRAWIO_BASE_URL, so
 * https://example.com/tools/drawio/ serves the app at /drawio/ (a proxy in
 * front takes /tools off); none (the root) without either or without a path.
 * Under a context path, the path itself without its slash is sent there
 * (302) and any path outside it gets 404. A last segment that is not
 * letters, digits and . _ ~ - (not first) is no context path that the
 * sign-ins can use: every request then gets 500, and the console says so.
 */

const AUTH_PATHS = ['/google', '/microsoft', '/gitlab', '/github2'];
const CONFIG_PATHS = ['/js/PreConfig.js', '/js/PostConfig.js'];

// A segment of a path as the auth core takes it (SUB_PATH of core.mjs)
const SEGMENT = /^[A-Za-z0-9_~-][A-Za-z0-9._~-]*$/;

let unusableSaid = false;

export default {
	async fetch(request, env)
	{
		let context = contextPath(env);

		if (context == null)
		{
			if (!unusableSaid)
			{
				unusableSaid = true;
				console.log('SELFHOST: SEVERE: the last segment of the path of DRAWIO_SERVER_URL or DRAWIO_BASE_URL ' +
					'is no context path (letters, digits and . _ ~ -): every request answers 500');
			}

			return text(500, 'Internal Server Error');
		}

		let url = new URL(request.url);
		let path = url.pathname;

		if (context != '')
		{
			if (path == context)
			{
				// Relative: the context's own segment with a slash
				return new Response(null, {status: 302, headers: {'Location': context.substring(1) + '/' + url.search}});
			}
			else if (!path.startsWith(context + '/'))
			{
				return text(404, 'Not Found');
			}

			path = path.substring(context.length);
		}

		if (path == '/proxy')
		{
			return env.PROXY.fetch(request);
		}
		else if (path == '/embed2.js')
		{
			return env.EMBED2.fetch(new Request(url.origin + path + url.search, request));
		}
		else if (AUTH_PATHS.includes(path))
		{
			return env.AUTH.fetch(request);
		}
		else if (CONFIG_PATHS.includes(withoutEmptySegments(path)))
		{
			return env.PRECONFIG.fetch(new Request(url.origin + withoutEmptySegments(path) + url.search, request));
		}
		else
		{
			return env.STATIC.fetch(new Request(url.origin + path + url.search, request));
		}
	}
};

/**
 * The context path of the app ('' for the root, else / and one segment), or
 * null if the URL's last segment cannot be one. As the entrypoint of the Java
 * image worked it out (scheme and host, then query and fragment taken off;
 * the last segment that is left).
 */
export function contextPath(env)
{
	let server = value(env, 'DRAWIO_SERVER_URL');
	let base = value(env, 'DRAWIO_BASE_URL');
	let url = (server != null) ? server : ((base != null) ? base : '');
	let segments = url.replace(/^https?:\/\/[^\/]+/, '').replace(/[?#].*$/, '').split('/').filter((s) => s != '');

	if (segments.length == 0)
	{
		return '';
	}

	let last = segments[segments.length - 1];

	return SEGMENT.test(last) ? '/' + last : null;
}

// The path with its empty segments (//) left out, as the static files read it
function withoutEmptySegments(path)
{
	return '/' + path.split('/').filter((s) => s != '').join('/');
}

function value(env, name)
{
	let v = (env != null) ? env[name] : null;

	return (typeof v === 'string' && v != '') ? v : null;
}

function text(status, body)
{
	return new Response(body, {status: status, headers: {'Content-Type': 'text/plain;charset=UTF-8'}});
}
