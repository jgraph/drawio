/**
 * Copyright (c) 2026, JGraph Ltd
 *
 * The files of the webapp in the self-hosted image: the editor, its scripts,
 * shapes, stencils and the other static files, read from the directory of
 * the disk service that the binding WEBAPP names (config.capnp). The router
 * (router.mjs) sends here every request that names no endpoint, with the
 * path inside the webapp (the context path taken off).
 *
 * workerd's disk service sends every file as application/octet-stream,
 * lists a directory as JSON and ignores If-Modified-Since (measured on
 * workerd 1.20261006.1). So this worker:
 * - answers GET and HEAD only (405 for any other method);
 * - refuses with 404 a path with a segment that starts with a dot (.., .
 *   and dotfiles), holds a backslash, a control character or an escaped
 *   slash, or does not decode, and WEB-INF and META-INF in any case (and
 *   spellings that Windows takes for them), as Tomcat hid them. The disk service gets the path rebuilt from the
 *   checked segments. (It also refuses what leaves its directory and
 *   dotfiles itself; these checks do not depend on it.)
 * - serves index.html for a path that ends with a slash, and sends a
 *   directory without the slash there (302, with a relative Location, so it
 *   holds under any context path). It never sends a listing;
 * - gives each file the type of its extension (UTF-8 for text) with
 *   X-Content-Type-Options: nosniff, so no file is read as another type;
 * - answers 304 when If-Modified-Since is not before the file's time, and
 *   passes Range on to the disk service (206), as Tomcat did, but not with
 *   If-Range (the whole file then: the part of a file that changed since
 *   would be joined to an old copy, and there are no ETags to compare);
 * - refuses with 404 js/PreConfig.js and js/PostConfig.js in any spelling
 *   that reaches it (escapes, case, dots or spaces after it): router.mjs
 *   sends those paths to preconfig.mjs, and the webapp's own files of these
 *   names would give the editor none of the image's settings (its policy
 *   among them);
 * - lets any site read the folders that embeds on other sites load
 *   (resources, styles, shapes and stencils: Access-Control-Allow-Origin: *),
 *   as the CORS filter of the Java image did, and nothing else.
 */

// The folders that pages on other sites read (the viewer of embeds and HTML
// exports loads its language, fonts, themes, shapes and stencils from here)
const CORS_FOLDERS = ['resources', 'styles', 'shapes', 'stencils'];

// Tomcat never served these folders of a webapp
const HIDDEN = ['web-inf', 'meta-inf'];

// The type of each extension of the webapp's files and of what a self-hoster
// may add (fonts, pictures); others are application/octet-stream
const TYPES = {
	html: 'text/html', htm: 'text/html', js: 'text/javascript', mjs: 'text/javascript',
	css: 'text/css', txt: 'text/plain', md: 'text/markdown', csv: 'text/csv',
	yml: 'text/yaml', yaml: 'text/yaml', json: 'application/json', map: 'application/json',
	webmanifest: 'application/manifest+json', xml: 'application/xml', svg: 'image/svg+xml',
	png: 'image/png', gif: 'image/gif', jpg: 'image/jpeg', jpeg: 'image/jpeg',
	webp: 'image/webp', ico: 'image/x-icon', bmp: 'image/bmp', woff: 'font/woff',
	woff2: 'font/woff2', ttf: 'font/ttf', otf: 'font/otf', eot: 'application/vnd.ms-fontobject',
	wasm: 'application/wasm', pdf: 'application/pdf', zip: 'application/zip',
	mp4: 'video/mp4', webm: 'video/webm', mp3: 'audio/mpeg', wav: 'audio/wav'
};

// The types that are text, which get charset=UTF-8 (the webapp's encoding)
const TEXT_TYPES = ['application/json', 'application/manifest+json', 'application/xml', 'image/svg+xml'];

export default {
	async fetch(request, env)
	{
		let url = new URL(request.url);
		let path = parsePath(url.pathname);
		let headers = new Headers();

		if (path != null && path.segments.length > 0 && CORS_FOLDERS.includes(path.segments[0]))
		{
			headers.set('Access-Control-Allow-Origin', '*');
		}

		if (request.method != 'GET' && request.method != 'HEAD')
		{
			headers.set('Allow', 'GET, HEAD');

			return answer(405, 'Method Not Allowed', headers);
		}
		else if (path == null || isConfigScript(path.segments))
		{
			return answer(404, 'Not Found', headers);
		}

		let name = '/' + path.segments.map(encodeURIComponent).join('/');
		let file = await read(env, request, name);

		if (isDirectory(file))
		{
			cancel(file);

			if (!path.directory)
			{
				// Relative, as the router took the context path off: the last
				// segment (encoded again) and a slash
				headers.set('Location', encodeURIComponent(path.segments[path.segments.length - 1]) + '/' + url.search);

				return answer(302, null, headers);
			}

			file = await read(env, request, name + ((name == '/') ? '' : '/') + 'index.html');
		}
		else if (path.directory && file.status != 404)
		{
			// A file with a slash after its name
			cancel(file);

			return answer(404, 'Not Found', headers);
		}

		if (isDirectory(file) || (file.status != 200 && file.status != 206 && file.status != 416))
		{
			cancel(file);

			return answer(404, 'Not Found', headers);
		}

		let modified = file.headers.get('Last-Modified');

		if (modified != null)
		{
			headers.set('Last-Modified', modified);

			if (notModified(request, modified))
			{
				cancel(file);

				return answer(304, null, headers);
			}
		}

		for (let header of ['Content-Length', 'Content-Range'])
		{
			if (file.headers.has(header))
			{
				headers.set(header, file.headers.get(header));
			}
		}

		headers.set('Content-Type', contentType(path.directory ? 'index.html' : path.segments[path.segments.length - 1]));
		headers.set('X-Content-Type-Options', 'nosniff');
		headers.set('Accept-Ranges', 'bytes');

		return new Response((request.method == 'HEAD') ? null : file.body, {status: file.status, headers: headers});
	}
};

/**
 * The decoded segments of a path and whether it ends with a slash, or null if
 * one of them must not be served. Empty segments (//) are left out.
 */
export function parsePath(pathname)
{
	let segments = [];
	let parts = pathname.split('/');

	for (let i = 1; i < parts.length; i++)
	{
		if (parts[i] == '')
		{
			continue;
		}

		let segment;

		try
		{
			segment = decodeURIComponent(parts[i]);
		}
		catch (e)
		{
			return null;
		}

		if (segment == '' || segment.charAt(0) == '.' || /[\/\\\u0000-\u001f\u007f]/.test(segment) || hidden(segment))
		{
			return null;
		}

		segments.push(segment);
	}

	return {segments: segments, directory: pathname.charAt(pathname.length - 1) == '/'};
}

/**
 * Whether a segment names WEB-INF or META-INF: in any case, also with dots or
 * spaces after it and as the short names of Windows (WEB-IN~1), which a
 * file system there takes for the folder
 */
function hidden(segment)
{
	let name = segment.toLowerCase().replace(/[. ]+$/, '');

	return HIDDEN.includes(name) || /^(web-in|meta-i)~[0-9]+$/.test(name);
}

/**
 * Whether the segments name js/PreConfig.js or js/PostConfig.js, in any case,
 * with dots or spaces after a name, or as short names of Windows
 */
function isConfigScript(segments)
{
	if (segments.length != 2)
	{
		return false;
	}

	let folder = segments[0].toLowerCase().replace(/[. ]+$/, '');
	let name = segments[1].toLowerCase().replace(/[. ]+$/, '');

	return folder == 'js' && (name == 'preconfig.js' || name == 'postconfig.js' || /^(precon|postco)~[0-9]+\.js$/.test(name));
}

/**
 * The Content-Type of a file name, by its extension
 */
export function contentType(name)
{
	let dot = name.lastIndexOf('.');
	let type = (dot > 0) ? TYPES[name.substring(dot + 1).toLowerCase()] : null;

	if (type == null)
	{
		return 'application/octet-stream';
	}

	return (type.startsWith('text/') || TEXT_TYPES.includes(type)) ? type + ';charset=UTF-8' : type;
}

// Reads a path of the disk service with the method and Range of the request
function read(env, request, name)
{
	let headers = new Headers();

	if (request.headers.has('Range') && !request.headers.has('If-Range'))
	{
		headers.set('Range', request.headers.get('Range'));
	}

	return env.WEBAPP.fetch('http://webapp' + name, {method: request.method, headers: headers});
}

// The disk service lists a directory as JSON and sends every file as
// application/octet-stream (test/selfhost-server pins both)
function isDirectory(response)
{
	let type = response.headers.get('Content-Type');

	return (response.status == 200 || response.status == 206) && type != null &&
		type.split(';')[0].trim().toLowerCase() == 'application/json';
}

// Whether If-Modified-Since is not before modified (both HTTP dates)
function notModified(request, modified)
{
	let since = request.headers.get('If-Modified-Since');

	if (since == null || request.headers.has('If-None-Match'))
	{
		return false;
	}

	let sinceTime = Date.parse(since);
	let modifiedTime = Date.parse(modified);

	return !isNaN(sinceTime) && !isNaN(modifiedTime) && modifiedTime <= sinceTime;
}

function cancel(response)
{
	if (response.body != null)
	{
		response.body.cancel().catch(() => {});
	}
}

function answer(status, text, headers)
{
	if (text != null)
	{
		headers.set('Content-Type', 'text/plain;charset=UTF-8');
	}

	return new Response(text, {status: status, headers: headers});
}
