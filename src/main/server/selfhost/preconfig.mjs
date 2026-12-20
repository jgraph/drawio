/**
 * Copyright (c) 2026, JGraph Ltd
 *
 * js/PreConfig.js and js/PostConfig.js of the self-hosted image, made from
 * its variables on each request (config.capnp; router.mjs sends both paths
 * here). The entrypoint of the Java image wrote them into the webapp at each
 * start; this worker writes nothing, so the webapp can be read-only and the
 * server run as any user, and the scripts never grow from one start to the
 * next. As there, PreConfig.js is made anew, and PostConfig.js is the
 * webapp's own (WEBAPP; in the public build etc/build/PublicPostConfig.js,
 * which turns the icon services off) followed by the settings.
 *
 * The settings are those of the Java image's entrypoint (docker-drawio's
 * docker-entrypoint.sh), with these differences:
 * - every value is a JavaScript string literal (JSON.stringify), whatever
 *   quotes or line breaks it holds;
 * - DRAWIO_CONFIG that is no object (a file name, a quoted string) is null
 *   with the warning, instead of breaking the whole script; an object that
 *   is no JSON is still written as it is (an object literal of JavaScript
 *   worked before), with the warning;
 * - GitHub is on with DRAWIO_GITHUB_ID (new: the Java image had no GitHub
 *   sign-in and turned it off); DRAWIO_GITHUB_URL is a GitHub Enterprise
 *   server, whose API is under /api/v3 unless DRAWIO_GITHUB_API_URL says
 *   otherwise (which turns GitHub off without such a server, and when it is
 *   github.com's API with one: the token of one server would go to the
 *   other);
 * - a configured GitLab is opted in (urlParams gl=1, unless the page's URL
 *   sets gl, embed=1 or embedInline=1), so its files stay editable after
 *   the end of GitLab support in the hosted app (jgraph/drawio#5773);
 * - only the configured GitLab passes the editor's check without its warning
 *   (GitLabClient.DEFAULT_URL); the Java image set
 *   Editor.enableCustomGitLabUrl, which lets any server through, also one
 *   that a ?gitlab= link sets;
 * - a DRAWIO_GITLAB_URL, DRAWIO_GITHUB_URL or DRAWIO_GITHUB_API_URL that the
 *   sign-in cannot use (urls.mjs) turns that service off, as auth.mjs does,
 *   and the URLs lose the slashes at their ends;
 * - the default Content-Security-Policy lets the editor connect to the
 *   origin of the GitLab or GitHub server (the Java image added the GitLab
 *   URL as it was, which matched no path under it), and no longer allows
 *   scripts from Cloud Storage: the editor loads none from there, and
 *   anyone can put a script there;
 * - the console lines come with the first request of PreConfig.js, not at
 *   the start, and name variables, never their values.
 * The secrets never reach this worker (config.capnp binds none).
 */

import { serverUrl } from './urls.mjs';

// The default policy (the Java image's, without Cloud Storage among the
// scripts), around the servers of the sign-ins
const CSP_START = 'default-src \'self\'; script-src \'self\' https://apis.google.com ' +
	'https://docs.google.com https://code.jquery.com \'unsafe-inline\'; connect-src \'self\'';
const CSP_END = ' https://*.dropboxapi.com https://api.trello.com https://api.github.com https://raw.githubusercontent.com ' +
	'https://*.googleapis.com https://*.googleusercontent.com https://graph.microsoft.com https://*.1drv.com ' +
	'https://*.sharepoint.com https://gitlab.com https://*.google.com https://fonts.gstatic.com https://fonts.googleapis.com; ' +
	'img-src * data:; media-src * data:; font-src * about:; style-src \'self\' \'unsafe-inline\' https://fonts.googleapis.com; ' +
	'frame-src \'self\' https://*.google.com;';

const GITLAB_COM = 'https://gitlab.com';
const GITHUB_COM = 'https://github.com';
const GITHUB_API = 'https://api.github.com';

// The console lines said by this instance
const said = new Set();

function sayOnce(line)
{
	if (!said.has(line))
	{
		said.add(line);
		console.log(line);
	}
}

export default {
	async fetch(request, env)
	{
		let headers = new Headers();

		if (request.method != 'GET' && request.method != 'HEAD')
		{
			headers.set('Allow', 'GET, HEAD');
			headers.set('Content-Type', 'text/plain;charset=UTF-8');

			return new Response('Method Not Allowed', {status: 405, headers: headers});
		}

		let name = new URL(request.url).pathname;
		let text = null;

		if (name == '/js/PreConfig.js')
		{
			text = preConfig(env, sayOnce);
		}
		else if (name == '/js/PostConfig.js')
		{
			text = await webappFile(env, name) + postConfig(env);
		}

		if (text == null)
		{
			headers.set('Content-Type', 'text/plain;charset=UTF-8');

			return new Response('Not Found', {status: 404, headers: headers});
		}

		// Read again on each load: a new start may have new variables
		headers.set('Content-Type', 'text/javascript;charset=UTF-8');
		headers.set('Cache-Control', 'no-cache');
		headers.set('X-Content-Type-Options', 'nosniff');

		return new Response((request.method == 'HEAD') ? null : text, {headers: headers});
	}
};

/**
 * The text of a file of the webapp (WEBAPP) with a line break at its end, or
 * '' if it has none
 */
async function webappFile(env, name)
{
	if (env == null || env.WEBAPP == null)
	{
		return '';
	}

	// Decoded here: the disk service sends every file as
	// application/octet-stream, and .text() would log a warning about it
	let response = await env.WEBAPP.fetch('http://webapp' + name);
	let text = new TextDecoder().decode(await response.arrayBuffer());

	if (response.status != 200 || text == '')
	{
		return '';
	}

	return text + ((text.charAt(text.length - 1) == '\n') ? '' : '\n');
}

/**
 * The text of PreConfig.js for the variables env; say(line) gets the lines
 * for the console
 */
export function preConfig(env, say)
{
	say = say || function() {};
	let lines = [];
	let gitLab = gitLabOf(env, say);
	let gitHub = gitHubOf(env, say);

	// The policy as a meta element. One of the operator is written as the
	// browser gets it: older images needed its quotes escaped by hand as \',
	// and a policy never holds a backslash.
	let csp = value(env, 'DRAWIO_CSP_HEADER');

	if (csp != null)
	{
		csp = csp.split('\\\'').join('\'');
	}
	else
	{
		let servers = '';

		if (gitLab != null && gitLab.url != '')
		{
			servers += ' ' + new URL(gitLab.url).origin;
		}

		if (gitHub != null && gitHub.apiUrl != null)
		{
			servers += ' ' + new URL(gitHub.apiUrl).origin;
		}

		csp = CSP_START + servers + CSP_END;
	}

	lines.push('(function() {', '  try {', '    var s = document.createElement(\'meta\');',
		'    s.setAttribute(\'content\', ' + js(csp) + ');', '    s.setAttribute(\'http-equiv\', \'Content-Security-Policy\');',
		'    var t = document.getElementsByTagName(\'meta\')[0];', '    t.parentNode.insertBefore(s, t);',
		'  } catch (e) {} // ignore', '})();');

	// DRAWIO_SERVER_URL is the address with a slash at its end, DRAWIO_BASE_URL
	// without; either gives the other, and both are taken as they are
	let server = value(env, 'DRAWIO_SERVER_URL');
	let base = value(env, 'DRAWIO_BASE_URL');

	if (server != null)
	{
		base = (base != null) ? base : server.replace(/\/$/, '');
	}
	else if (base != null)
	{
		server = base.replace(/\/$/, '') + '/';
	}

	lines.push('window.DRAWIO_SERVER_URL = ' + js((server != null) ? server : '') + ';');

	if (base != null)
	{
		lines.push('window.DRAWIO_BASE_URL = ' + js(base) + ';');
	}
	else
	{
		// The folder of the page (index.html and teams.html, which load this
		// script, are at the top of the webapp), so that the links built from
		// it work on any host and port
		lines.push('window.DRAWIO_BASE_URL = window.location.origin + ' +
			'window.location.pathname.substring(0, window.location.pathname.lastIndexOf(\'/\'));');
	}

	// Embeds and lightbox links use this server by default only at an https
	// address set by the operator: over http a script of the embed code is
	// blocked on https pages, and the address of the page may be one that
	// others cannot open
	let embedBase = (base != null && /^https:\/\//i.test(base)) ? base.replace(/\/+$/, '') : null;
	let viewer = value(env, 'DRAWIO_VIEWER_URL');
	let lightbox = value(env, 'DRAWIO_LIGHTBOX_URL');
	let appIcon = value(env, 'DRAWIO_APP_ICON_URL');

	if (viewer != null)
	{
		lines.push('window.DRAWIO_VIEWER_URL = ' + js(viewer) + ';');
	}
	else if (embedBase != null)
	{
		lines.push('window.DRAWIO_VIEWER_URL = ' + js(embedBase + '/js/viewer-static.min.js#base') + ';');
		say('PRECONFIG: Embeds (File > Embed > HTML) load the viewer from DRAWIO_BASE_URL. If their readers cannot ' +
			'reach this server, set DRAWIO_VIEWER_URL to a viewer script that they can reach.');
	}

	if (lightbox != null)
	{
		lines.push('window.DRAWIO_LIGHTBOX_URL = ' + js(lightbox) + ';');
	}
	else if (embedBase != null)
	{
		lines.push('window.DRAWIO_LIGHTBOX_URL = ' + js(embedBase) + ';');
		say('PRECONFIG: Lightbox links open at DRAWIO_BASE_URL. If their readers cannot reach this server, ' +
			'set DRAWIO_LIGHTBOX_URL to a lightbox that they can reach.');
	}

	if (appIcon != null)
	{
		lines.push('window.DRAWIO_APP_ICON_URL = ' + js(appIcon) + ';');
	}

	// No export server comes with the image: null tells the editor that
	// there is none (PDF through the browser's print dialog)
	lines.push('window.DRAW_MATH_URL = \'math4/es5\';', 'window.EXPORT_URL = null;');
	lines.push('window.DRAWIO_CONFIG = ' + config(env, say) + ';');

	// The default language: only where neither the URL nor the user's choice
	// saved in the editor names one
	let lang = value(env, 'DRAWIO_LANG');

	if (lang != null)
	{
		if (/^[A-Za-z]{2,3}(-[A-Za-z]{2})?$/.test(lang))
		{
			lines.push('(function() {', '  try {', '    if (urlParams[\'lang\'] == null) {',
				'      var saved = (window.isLocalStorage) ? localStorage.getItem(\'.drawio-config\') : null;',
				'      if (saved == null || !JSON.parse(saved).language) {',
				'        window.mxLanguage = ' + js(lang.toLowerCase()) + '; //DRAWIO_LANG default', '      }', '    }',
				'  } catch (e) {} // ignore', '})();');
		}
		else
		{
			say('PRECONFIG: WARNING: DRAWIO_LANG is not a language code such as es or pt-br, ignoring it.');
		}
	}

	// No real-time collaboration, Dropbox or Trello
	lines.push('urlParams[\'sync\'] = \'manual\'; //Disable Real-Time', 'urlParams[\'db\'] = \'0\'; //dropbox',
		'urlParams[\'tr\'] = \'0\'; //trello');

	let googleId = value(env, 'DRAWIO_GOOGLE_CLIENT_ID');

	if (googleId == null)
	{
		lines.push('urlParams[\'gapi\'] = \'0\'; //Google Drive');
	}
	else
	{
		lines.push('window.DRAWIO_GOOGLE_APP_ID = ' + js(value(env, 'DRAWIO_GOOGLE_APP_ID') || '') + ';',
			'window.DRAWIO_GOOGLE_CLIENT_ID = ' + js(googleId) + ';');
		let viewerId = value(env, 'DRAWIO_GOOGLE_VIEWER_CLIENT_ID');

		if (viewerId != null)
		{
			lines.push('window.DRAWIO_GOOGLE_VIEWER_APP_ID = ' + js(value(env, 'DRAWIO_GOOGLE_VIEWER_APP_ID') || '') + ';',
				'window.DRAWIO_GOOGLE_VIEWER_CLIENT_ID = ' + js(viewerId) + ';');
		}
	}

	let msId = value(env, 'DRAWIO_MSGRAPH_CLIENT_ID');

	if (msId == null)
	{
		lines.push('urlParams[\'od\'] = \'0\'; //OneDrive');
	}
	else
	{
		lines.push('window.DRAWIO_MSGRAPH_CLIENT_ID = ' + js(msId) + ';');
		let tenant = value(env, 'DRAWIO_MSGRAPH_TENANT_ID');

		if (tenant != null)
		{
			lines.push('window.DRAWIO_MSGRAPH_TENANT_ID = ' + js(tenant) + ';');
		}
	}

	if (gitLab == null)
	{
		lines.push('urlParams[\'gl\'] = \'0\'; //Gitlab');
	}
	else
	{
		// An empty URL is gitlab.com (Init.js). The configured GitLab is
		// opted in (gl=1), so its files stay editable after the end of GitLab
		// support (GitLabFile.isEditable), unless the page's URL sets gl, and
		// not in embed mode (also embedInline=1, which Init.js turns into
		// embed=1 after this script), where gl=1 would add the GitLab client
		// (App.js)
		lines.push('window.DRAWIO_GITLAB_URL = ' + js(gitLab.url) + ';', 'window.DRAWIO_GITLAB_ID = ' + js(gitLab.id) + ';',
			'if (urlParams[\'gl\'] == null && urlParams[\'embed\'] != \'1\' && urlParams[\'embedInline\'] != \'1\') ' +
			'{ urlParams[\'gl\'] = \'1\'; } //GitLab opted in');
	}

	if (gitHub == null)
	{
		lines.push('urlParams[\'gh\'] = \'0\'; //github');
	}
	else
	{
		lines.push('window.DRAWIO_GITHUB_ID = ' + js(gitHub.id) + ';');

		if (gitHub.url != null)
		{
			lines.push('window.DRAWIO_GITHUB_URL = ' + js(gitHub.url) + ';');
		}

		if (gitHub.apiUrl != null)
		{
			lines.push('window.DRAWIO_GITHUB_API_URL = ' + js(gitHub.apiUrl) + ';');
		}
	}

	return lines.join('\n') + '\n';
}

/**
 * The text of PostConfig.js for the variables env (after Init.js and the
 * app's scripts)
 */
export function postConfig(env)
{
	let lines = ['window.ICONSEARCH_PATH = null;', 'EditorUi.enableLogging = false; //Disable logging'];
	let gitLab = gitLabOf(env, null);

	// GitLabClient warns about any GitLab other than its DEFAULT_URL (unless
	// Editor.enableCustomGitLabUrl, which the Java image set and which lets
	// any server through, also one that a ?gitlab= link sets): only the
	// configured server passes
	if (gitLab != null && gitLab.url != '' && gitLab.url != GITLAB_COM)
	{
		lines.push('if (typeof GitLabClient !== \'undefined\') { GitLabClient.DEFAULT_URL = ' + js(gitLab.url) + '; } //The self-hosted GitLab');
	}

	// This domain counts as a draw.io domain
	lines.push('App.prototype.isDriveDomain = function() { return true; }');

	return lines.join('\n') + '\n';
}

/**
 * The value of DRAWIO_CONFIG for the script: an object as given, or null
 */
function config(env, say)
{
	// The white space at both ends taken off, also a byte order mark of a
	// file (DRAWIO_CONFIG_FILE saved by PowerShell 5 or Notepad), which
	// JavaScript took for white space in the Java image's PreConfig.js
	let text = (value(env, 'DRAWIO_CONFIG') || '').trim();

	if (text == '' || text == 'null')
	{
		return 'null';
	}

	if (text.length >= 2 && text.charAt(0) == '\'' && text.charAt(text.length - 1) == '\'')
	{
		// docker compose keeps the quotes of its list syntax
		// (- DRAWIO_CONFIG='{...}'); no JSON object starts with a quote
		say('PRECONFIG: NOTICE: Stripping the single quotes around DRAWIO_CONFIG. In docker compose use the map syntax ' +
			'(DRAWIO_CONFIG: \'{...}\') so the quotes do not end up in the value.');
		text = text.substring(1, text.length - 1);
	}

	if (text.charAt(0) != '{')
	{
		say('PRECONFIG: WARNING: DRAWIO_CONFIG must be an inline JSON object such as {"defaultFonts":["Helvetica"]}, ' +
			'ignoring it. To load it from a file, set DRAWIO_CONFIG_FILE to the file\'s path inside the container.');

		return 'null';
	}

	try
	{
		JSON.parse(text);
	}
	catch (e)
	{
		// Not the message: it quotes the value
		say('PRECONFIG: WARNING: DRAWIO_CONFIG is not valid JSON. If the browser cannot parse it, PreConfig.js fails ' +
			'to load and ALL DRAWIO_* settings are ignored.');
	}

	return text;
}

/**
 * GitLab of the editor: {id, url ('' for gitlab.com)}, or null if it is off
 */
function gitLabOf(env, say)
{
	let id = value(env, 'DRAWIO_GITLAB_ID');
	let url = serverUrl(value(env, 'DRAWIO_GITLAB_URL'));

	if (id == null)
	{
		return null;
	}
	else if (url === false)
	{
		unusable(say, 'DRAWIO_GITLAB_URL', 'GitLab');

		return null;
	}

	return {id: id, url: (url != null) ? url : ''};
}

/**
 * GitHub of the editor: {id, url, apiUrl} (null for github.com's), or null if
 * it is off
 */
function gitHubOf(env, say)
{
	let id = value(env, 'DRAWIO_GITHUB_ID');
	let url = serverUrl(value(env, 'DRAWIO_GITHUB_URL'));
	let apiUrl = serverUrl(value(env, 'DRAWIO_GITHUB_API_URL'));

	if (id == null)
	{
		return null;
	}
	else if (url === false || apiUrl === false)
	{
		unusable(say, (url === false) ? 'DRAWIO_GITHUB_URL' : 'DRAWIO_GITHUB_API_URL', 'GitHub');

		return null;
	}

	let enterprise = url != null && url != GITHUB_COM;

	if (apiUrl != null && (enterprise ? apiUrl == GITHUB_API : apiUrl != GITHUB_API))
	{
		// The editor would send the token of the server where the user signs
		// in (github.com, or the enterprise server) to another server's API
		if (say != null)
		{
			say('PRECONFIG: SEVERE: DRAWIO_GITHUB_API_URL needs DRAWIO_GITHUB_URL of its GitHub Enterprise server, and ' +
				'is not github.com\'s API with one: GitHub is off');
		}

		return null;
	}
	else if (apiUrl == null && enterprise)
	{
		// GitHub Enterprise Server
		apiUrl = url + '/api/v3';
	}

	return {id: id, url: url, apiUrl: apiUrl};
}

function unusable(say, name, service)
{
	if (say != null)
	{
		say('PRECONFIG: SEVERE: ' + name + ' is no http or https URL without user, password, query and fragment, ' +
			'with a host of letters, digits, dots and hyphens (no _) or an IP address: ' + service + ' is off');
	}
}

// A string literal of JavaScript for any text (JSON is a subset of
// JavaScript since ES2019, U+2028 and U+2029 included)
function js(text)
{
	return JSON.stringify(String(text));
}

// A variable's text, or null if it is unset or empty
function value(env, name)
{
	let v = (env != null) ? env[name] : null;

	return (typeof v === 'string' && v != '') ? v : null;
}
