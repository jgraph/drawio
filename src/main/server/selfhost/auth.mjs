/**
 * Copyright (c) 2026, JGraph Ltd
 *
 * The auth worker of the self-hosted image: the public core
 * (../workers/auth/core.mjs, /google, /microsoft, /github2 and /gitlab).
 * Its states are in the memory of the instance (memoryStateStore), as the
 * Java servlets kept them: each lives 5 minutes, counts once and only with
 * its cookie, in the browser that started the sign-in. Several instances
 * need sticky sessions, or DRAWIO_AUTH_STATE_STORE=cookie, which keeps
 * nothing on the server (cookieStateStore: a state is bound by its cookie
 * only, and the server neither ends it nor takes it only once). With either,
 * the key in the cookie is the PKCE verifier of the sign-in, so a code that
 * leaks gives nobody else tokens (the core's header).
 *
 * Under a sub-path (https://example.com/drawio/google, the core's option
 * subPaths) the token cookies' path and the redirect URI keep it; the app
 * sends its redirect path in the state, as for the Java servlets.
 *
 * No code relay (accepted, plan D10, 17 Dec 2026): an app in an iframe on
 * another site, whose sign-in popup has none of its cookies, gets a 401
 * and no token, as no state is taken without its cookie. The Java servlets
 * relayed the code (processCodeRelay). An app in a tab of its own is not
 * affected.
 *
 * Variables: those of the image, the names of the Java image kept, which
 * coreEnv turns into the core's:
 * - DRAWIO_GOOGLE_CLIENT_ID and DRAWIO_GOOGLE_CLIENT_SECRET, then
 *   DRAWIO_GOOGLE_VIEWER_CLIENT_ID and DRAWIO_GOOGLE_VIEWER_CLIENT_SECRET
 *   (the viewer's client) if set: G_CLIENT_IDS and G_CLIENT_SECRETS, joined
 *   by /:::/ as the Java image wrote them. No Google without the first.
 * - DRAWIO_MSGRAPH_CLIENT_ID, DRAWIO_MSGRAPH_CLIENT_SECRET and
 *   DRAWIO_MSGRAPH_TENANT_ID: MS_CLIENT_IDS, MS_CLIENT_SECRETS and
 *   MS_TENANT_ID.
 * - DRAWIO_GITLAB_ID and DRAWIO_GITLAB_SECRET: GL_CLIENT_IDS and
 *   GL_CLIENT_SECRETS; DRAWIO_GITLAB_URL (a self-managed GitLab) gives
 *   GL_AUTH_SERVICE_URL, its /oauth/token (gitlab.com's without it). A
 *   DRAWIO_GITLAB_URL or DRAWIO_GITHUB_URL that is no http or https URL
 *   without user, password, query and fragment, with a host of letters,
 *   digits, dots and hyphens or an IP address (urls.mjs), turns that
 *   sign-in off (never gitlab.com or github.com with the secret of another
 *   server), and the console says so once.
 * - DRAWIO_GITHUB_ID and DRAWIO_GITHUB_SECRET (new: the Java image had no
 *   GitHub): GH_CLIENT_IDS and GH_CLIENT_SECRETS; DRAWIO_GITHUB_URL (GitHub
 *   Enterprise) gives GH_AUTH_SERVICE_URL, its /login/oauth/access_token
 *   (github.com's without it).
 * - DRAWIO_AUTH_STATE_STORE: memory (the default) or cookie; any other
 *   value: memory, and the console says so.
 * - DRAWIO_USE_HTTP: "1" for a server on plain http, as for the Java
 *   servlets: not secure, see useHttp of the core and the workers README.
 * No log binding: the lines go to the console.
 */

import { createAuthWorker, memoryStateStore, cookieStateStore } from '../workers/auth/core.mjs';
import { serverUrl } from './urls.mjs';

const MEMORY = memoryStateStore();
const COOKIE = cookieStateStore();
let unknownSaid = false;

// The store that DRAWIO_AUTH_STATE_STORE names; memory, the stricter one,
// for any other value, which the console names once
function stateStore(env)
{
	let value = (env != null) ? env.DRAWIO_AUTH_STATE_STORE : null;

	if (value === 'cookie')
	{
		return COOKIE;
	}
	else if (value != null && value !== '' && value !== 'memory' && !unknownSaid)
	{
		unknownSaid = true;
		console.log('AUTH-WORKER: WARNING: DRAWIO_AUTH_STATE_STORE is neither memory nor cookie: ' +
			'the states are kept in memory');
	}

	return MEMORY;
}

const worker = createAuthWorker({stateStore: stateStore, subPaths: true,
	useHttp: (env) => env != null && env.DRAWIO_USE_HTTP === '1'});

export default {
	fetch: (request, env, context) => worker.fetch(request, coreEnv(env), context)
};

// The ID and secret lists of the core, joined as getClientSecret of the core
// splits them
const SEPARATOR = '/:::/';

/**
 * The variables of the core from those of the image (see the header)
 */
export function coreEnv(env)
{
	let result = {};
	let google = value(env, 'DRAWIO_GOOGLE_CLIENT_ID');

	if (google != null)
	{
		let ids = [google], secrets = [value(env, 'DRAWIO_GOOGLE_CLIENT_SECRET') || ''];
		let viewer = value(env, 'DRAWIO_GOOGLE_VIEWER_CLIENT_ID');

		if (viewer != null)
		{
			ids.push(viewer);
			secrets.push(value(env, 'DRAWIO_GOOGLE_VIEWER_CLIENT_SECRET') || '');
		}

		result.G_CLIENT_IDS = ids.join(SEPARATOR);
		result.G_CLIENT_SECRETS = secrets.join(SEPARATOR);
	}

	client(result, 'MS', value(env, 'DRAWIO_MSGRAPH_CLIENT_ID'), value(env, 'DRAWIO_MSGRAPH_CLIENT_SECRET'));
	copy(result, 'MS_TENANT_ID', value(env, 'DRAWIO_MSGRAPH_TENANT_ID'));

	// A server's URL that cannot be used turns its sign-in off: the core
	// would otherwise send its client's secret to gitlab.com or github.com
	let gitlab = endpoint(value(env, 'DRAWIO_GITLAB_URL'), '/oauth/token', 'DRAWIO_GITLAB_URL');
	let github = endpoint(value(env, 'DRAWIO_GITHUB_URL'), '/login/oauth/access_token', 'DRAWIO_GITHUB_URL');

	if (gitlab !== false)
	{
		client(result, 'GL', value(env, 'DRAWIO_GITLAB_ID'), value(env, 'DRAWIO_GITLAB_SECRET'));
		copy(result, 'GL_AUTH_SERVICE_URL', gitlab);
	}

	if (github !== false)
	{
		client(result, 'GH', value(env, 'DRAWIO_GITHUB_ID'), value(env, 'DRAWIO_GITHUB_SECRET'));
		copy(result, 'GH_AUTH_SERVICE_URL', github);
	}

	copy(result, 'DRAWIO_AUTH_STATE_STORE', value(env, 'DRAWIO_AUTH_STATE_STORE'));
	copy(result, 'DRAWIO_USE_HTTP', value(env, 'DRAWIO_USE_HTTP'));

	return result;
}

function client(result, prefix, id, secret)
{
	if (id != null)
	{
		result[prefix + '_CLIENT_IDS'] = id;
		result[prefix + '_CLIENT_SECRETS'] = (secret != null) ? secret : '';
	}
}

function copy(result, name, v)
{
	if (v != null)
	{
		result[name] = v;
	}
}

let unusableUrlSaid = {};

// The token endpoint under a server's URL (serverUrl of urls.mjs), null
// without the URL, or false if the URL cannot be used: the console says so
// once
function endpoint(url, path, name)
{
	let base = serverUrl(url);

	if (base === false)
	{
		if (!unusableUrlSaid[name])
		{
			unusableUrlSaid[name] = true;
			console.log('AUTH-WORKER: SEVERE: ' + name + ' is no http or https URL without user, password, ' +
				'query and fragment, with a host of letters, digits, dots and hyphens (no _) or an IP address: ' +
				'its sign-in is off');
		}

		return false;
	}

	return (base != null) ? base + path : null;
}

// A variable's text, or null if it is unset or empty
function value(env, name)
{
	let v = (env != null) ? env[name] : null;

	return (typeof v === 'string' && v != '') ? v : null;
}
