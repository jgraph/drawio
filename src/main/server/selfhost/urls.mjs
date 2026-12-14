/**
 * Copyright (c) 2026, JGraph Ltd
 *
 * The address of a GitLab or GitHub server in a variable of the self-hosted
 * image (DRAWIO_GITLAB_URL, DRAWIO_GITHUB_URL, DRAWIO_GITHUB_API_URL), as
 * the sign-ins (auth.mjs) and the editor's settings (preconfig.mjs) both
 * take it, so that a server that the sign-in refuses is also off in the
 * editor.
 */

/**
 * The URL without the slashes at its end, null if url is unset or empty, or
 * false if it is not an http or https URL without user, password, query and
 * fragment (those would end up in the token endpoint and the logs), with a
 * host of letters, digits, dots and hyphens or an IP address. Built
 * from the URL as parsed: the parser drops spaces and control characters at
 * the ends and reads \ as /, which the text keeps.
 */
export function serverUrl(url)
{
	if (typeof url !== 'string' || url == '')
	{
		return null;
	}

	let parsed = null;

	try
	{
		parsed = new URL(url);
	}
	catch (e)
	{
		// Not a URL
	}

	// The parser allows ; * , and others in a host, which would end up in the
	// editor's Content-Security-Policy as directives or wildcards
	if (parsed == null || (parsed.protocol != 'http:' && parsed.protocol != 'https:') || parsed.username != '' ||
		parsed.password != '' || parsed.search != '' || parsed.hash != '' || /[?#@]/.test(url) ||
		!/^([a-z0-9-]+\.)*[a-z0-9-]+$|^\[[0-9a-f:.]+\]$/.test(parsed.hostname))
	{
		return false;
	}

	return parsed.origin + parsed.pathname.replace(/\/+$/, '');
}
