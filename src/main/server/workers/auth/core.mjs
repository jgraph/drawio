/**
 * Copyright (c) 2011-2026, JGraph Ltd
 *
 * The OAuth 2.0 token service of the sign-ins of the storages: /google,
 * /microsoft, /github2 and /gitlab. The path names the provider; a path that
 * names none answers 404 (see handleRequest). getState=1 issues a state with
 * its cookie, the callback of a sign-in exchanges the code for the tokens and
 * answers a page for the window that opened it (or JSON for the app's own
 * code exchange, or a redirect within this origin), and the silent renewals
 * exchange the refresh token that a sign-in keeps in a cookie. A state counts
 * only with its cookie (login CSRF): see stateTag and newStateCookie; the
 * token cookies: see getGoogleToken and logout. A code counts only with the
 * PKCE verifier of its state (RFC 7636): see newKey and pkceVerifier.
 *
 * This file names no host of the deployments that run it: createAuthWorker
 * takes everything specific to a deployment as options, and production adds
 * its own parts in a wrapper of its own.
 *
 * Variables (env), all optional:
 * - <PREFIX>_CLIENT_IDS and <PREFIX>_CLIENT_SECRETS: the OAuth clients of a
 *   provider and their secrets, values joined by /:::/ and paired by
 *   position (prefixes G for /google, MS for /microsoft, GH for /github2 and
 *   GL for /gitlab). A client named in options.secretNames uses its own
 *   variable first.
 * - GH_AUTH_SERVICE_URL and GL_AUTH_SERVICE_URL: the token endpoint of
 *   GitHub (Enterprise) and GitLab (self-managed), else github.com and
 *   gitlab.com.
 * - MS_TENANT_ID: the Microsoft tenant of /microsoft and of every copy of its
 *   provider (an ID or a domain, as the app's authorize endpoint has it),
 *   else common. A value that is no tenant (msTenant) refuses every
 *   Microsoft token request (500); a logout still works.
 *
 * Options of createAuthWorker, all optional:
 * - stateStore(env): the store of the states, {put(key, state),
 *   take(key, state)}: put keeps a state under its key (a few minutes are
 *   enough), take gives the state of a key once and only if it is the given
 *   one (else null) and removes it. The key of a new state is random and is
 *   the PKCE verifier of its sign-in (newKey). A store may also have
 *   stateOf(key), the state of a new key (letters, digits, - and _, at most
 *   128), else a state is random too. memoryStateStore() keeps them in the
 *   memory of the instance (5 minutes, used once); cookieStateStore() keeps
 *   nothing (the state is the SHA-256 of the key in its cookie).
 *   Without a store no state is issued or checked: getState=1 answers 500,
 *   every request that needs a state is refused (401) without a request to
 *   the provider, and the console says so once.
 * - log(env, level, msg): takes a line of the log (level SEVERE or WARNING)
 *   and returns a promise, which goes to context.waitUntil; the errors also
 *   go to the console then. Without it every line goes to the console.
 * - secretNames: {<prefix>: {<client id>: <name of its variable>}}, the
 *   clients with a variable of their own for their secret.
 * - clientSecret(env, prefix, clientId): the secret of a client, else null.
 *   Default: its variable of secretNames, else its entry in the lists.
 * - providers: the providers by path (PROVIDERS and their fields below).
 * - stateWithoutCookie(info): the state of a code or of a declined sign-in
 *   that came without its cookie, which is refused (401) unless this takes
 *   it up. info: {request, env, context, url, params, service, provider,
 *   state, stateVars, code, declined, exchange}. It returns true if the
 *   state counts as checked (it must use it up), a function(declined) that
 *   gives the HTML of the answer instead of the token request, else null. It
 *   is asked only with a state store and a state token that is not empty.
 *   info.verifier: the PKCE verifier that the app's own code exchange sends
 *   (X-Auth-Code-Verifier, see pkceVerifier), else null. With true the code
 *   goes with it, so a store whose keys are the verifiers should then take
 *   the state of that key only.
 * - useHttp(env): true for a server on plain http (not secure, use at your
 *   own risk): the state cookies lose __Host-, no cookie is Secure or
 *   SameSite=None, and the redirect URI is http (httpFetch).
 * - subPaths: true for a server under a sub-path (https://example.com/drawio/):
 *   the last segment of the path names the provider, the token cookies'
 *   path and the redirect URI keep the base, and the app's redirect path in
 *   the state (path=, as for the Java servlets) is used if it is one to this
 *   service (redirectPath), else the request is refused (400), except a
 *   logout (doLogout), which needs no redirect URI. Without it only the
 *   root, and path= is not read.
 * - afterToken(info): called after each token request, with {request, env,
 *   context, url, service, client, idToken} (idToken: Google's ID token, if
 *   any). It must not throw, and must not hold up the answer
 *   (context.waitUntil).
 *
 * No CORS: the pages and the code exchange are on this origin, and so are the
 * PKCE headers of getState=1, which no other site can read.
 *
 * PKCE (RFC 7636, S256), for the providers with pkce (PROVIDERS): getState=1
 * also answers X-Auth-Code-Challenge, the challenge of the key of the new
 * state, and X-Auth-Code-Verifier, that key, which is its verifier. A client
 * sends the challenge in its authorize request and pkce=1 in its state; the
 * code then goes to the provider with the verifier of the state: the key of
 * its cookie, or the one of the app's own code exchange (stateWithoutCookie),
 * never one from a URL. A code with pkce=1 and no verifier is refused (401)
 * without a token request. So a code that leaks before the browser redeems it
 * can't be redeemed with a state of one's own: the provider refuses another
 * verifier. A state without pkce=1 (a client before PKCE, or a server
 * without it such as the Java servlets, which send no challenge) sends no
 * verifier, as a provider may refuse one for a code without a challenge
 * (GitLab does); such a code is redeemable with any state, as before.
 */

const DEBUG = false;
const SEPARATOR = '/:::/';
// The state cookies, __Host-auth-state-<provider>-<n> (newStateCookie). __Host-
// means Secure, Path=/ and no Domain, so another host can't set it for all
// hosts of the domain (browsers refuse to set a __Host- cookie any other way),
// with its own key and state (login CSRF). Until Oct 2026 it was auth-state
// on the service's path, which is ignored now.
export const STATE_COOKIE = '__Host-auth-state';
const CODE_EXCHANGE_HEADER = 'X-Auth-Code-Exchange';
// PKCE (pkceVerifier): the headers of getState=1, and the verifier of the
// app's own code exchange
const CODE_CHALLENGE_HEADER = 'X-Auth-Code-Challenge';
const CODE_VERIFIER_HEADER = 'X-Auth-Code-Verifier';
// A code verifier, RFC 7636 4.1
const CODE_VERIFIER = /^[A-Za-z0-9._~-]{43,128}$/;
// The header of the logout of the app's last Google account (isLastAccount)
const LAST_ACCOUNT_HEADER = 'X-Auth-Last-Account';
export const TOKEN_COOKIE = 'auth-token';
const STATE_COOKIE_AGE = 300; //5 min
const TOKEN_COOKIE_AGE = 31536000; //One year
const CONNECTION_TIMEOUT = 15000;

/**
 * The providers by the path of their service. Each has:
 * - prefix: the prefix of its client lists (<prefix>_CLIENT_IDS) and its key
 *   in secretNames
 * - path: the path of its redirect URI and of its token cookie
 * - url(env): its token endpoint
 * - state: [the provider's name in its state cookies, their number]. The
 *   state cookies of each provider (newStateCookie): any site can load
 *   getState=1 (as an image, with third-party cookies allowed), one load
 *   after another or many at once, and the browser's limit of about 150 to
 *   180 cookies counts all hosts of the domain together, so more state
 *   cookies of a host would push the refresh tokens out (signed out of the
 *   storages). A host gets the sum of the numbers of the providers at most,
 *   about 1 KB for 5 minutes (until Nov 2026 a host got 8 of each service,
 *   and three hosts passed the limit). The names of a provider are its own,
 *   so that states of two providers issued at once (two storages renewing
 *   at once after a sleep) never take one cookie (with 8 names shared by all,
 *   two took the same one 1 time in 8). A provider
 *   keeps that many states that are issued one after another; two of one
 *   provider issued at once, whose requests have the same cookies, take one
 *   cookie 1 time in 3 (of 3) if the browser has none of the provider, more
 *   often with some taken. That is rare: the renewals of Drive wait for each
 *   other across tabs (DriveClient), and a sign-in has its cookie before a
 *   renewal next to it asks for its state. The later state then wins, and
 *   the other renewal gets a 401 once, as with one cookie per service
 *   before Nov 2026. Two services can share the names of one provider.
 * - callback: the function of the window that opened the sign-in
 * - page(json, service): the page of a sign-in's tokens (an inline script
 *   that hands the JSON to callback)
 * - acceptJson: the token request asks for JSON (Accept)
 * - withRedirectUrl: false if the code is exchanged without redirect_uri
 * - declinedWithoutOpener: the script of the page of a declined sign-in
 *   (declinedPage) when it has no opener, else it closes
 * - tokenRequest(req): the token request of the provider, {headers, body,
 *   json} (json: the answer is JSON, not a page), instead of the form below.
 *   req as in requestToken.
 * - pkce(env): true if the provider binds a code to the PKCE challenge of its
 *   authorize request (S256), else no challenge is offered and no verifier
 *   sent (see the header). Google, Microsoft (v2.0 endpoints), github.com
 *   (since July 2025) and GitLab (Doorkeeper) do; GitHub Enterprise Server
 *   does not ("not supported at this time", its docs up to 3.22), so /github2
 *   has it only for github.com.
 */
const GITHUB_TOKEN_URL = 'https://github.com/login/oauth/access_token';

export const PROVIDERS = {
	google: {
		prefix: 'G',
		path: '/google',
		url: () => 'https://www.googleapis.com/oauth2/v4/token',
		state: ['google', 3],
		callback: 'onGoogleDriveCallback',
		page: gProcessAuthResponse,
		pkce: () => true
	},
	microsoft: {
		prefix: 'MS',
		path: '/microsoft',
		url: (env) => 'https://login.microsoftonline.com/' + msTenant(env) + '/oauth2/v2.0/token',
		state: ['microsoft', 3],
		callback: 'onOneDriveCallback',
		page: msProcessAuthResponse,
		pkce: () => true
	},
	github2: {
		prefix: 'GH',
		path: '/github2',
		url: (env) => env.GH_AUTH_SERVICE_URL || GITHUB_TOKEN_URL,
		state: ['github', 3],
		callback: 'onGitHubCallback',
		page: ghProcessAuthResponse,
		acceptJson: true,
		withRedirectUrl: false,
		// Not GitHub Enterprise Server
		pkce: (env) => !env.GH_AUTH_SERVICE_URL || env.GH_AUTH_SERVICE_URL === GITHUB_TOKEN_URL
	},
	gitlab: {
		prefix: 'GL',
		path: '/gitlab',
		url: (env) => env.GL_AUTH_SERVICE_URL || 'https://gitlab.com/oauth/token',
		state: ['gitlab', 2],
		callback: 'onGitLabCallback',
		page: glProcessAuthResponse,
		pkce: () => true
	}
};

/**
 * The worker: {fetch(request, env, context)}, and for a wrapper
 * requestToken(req) and log(context, env, level, msg, toConsole) with the
 * logger of the options. See the header for the options.
 */
export function createAuthWorker(options)
{
	options = options || {};
	let opts = {
		providers: options.providers || PROVIDERS,
		stateStore: options.stateStore || (() => null),
		log: options.log || null,
		secretNames: options.secretNames || {},
		clientSecret: options.clientSecret || null,
		stateWithoutCookie: options.stateWithoutCookie || null,
		afterToken: options.afterToken || null,
		useHttp: options.useHttp || null,
		subPaths: options.subPaths === true,
		noStoreSaid: false
	};

	if (opts.clientSecret == null)
	{
		opts.clientSecret = (env, prefix, clientId) => getClientSecret(env, prefix, clientId, opts.secretNames);
	}

	let log = (context, env, level, msg, toConsole) => logLine(opts, context, env, level, msg, toConsole);

	return {
		fetch: (request, env, context) => (opts.useHttp != null && opts.useHttp(env) === true) ?
			httpFetch(request, env, context, opts) : handleRequest(request, env, context, opts),
		requestToken: (req) => contactOAuthServer(Object.assign({log: (level, msg, toConsole) =>
			log(req.context, req.env, level, msg, toConsole)}, req), 1),
		log: log
	};
};

// A line of the log: to the logger of the options, and the lines marked for
// the console also to the console (the logger may drop lines); without a
// logger, every line to the console
function logLine(opts, context, env, level, msg, toConsole)
{
	if (opts.log != null)
	{
		context.waitUntil(opts.log(env, level, msg));

		if (toConsole)
		{
			console.log(msg);
		}
	}
	else
	{
		console.log(level + ': ' + msg);
	}
};

// The state store of a request, else null, which the console names once
function getStateStore(opts, env)
{
	let store = opts.stateStore(env);

	if (store == null && !opts.noStoreSaid)
	{
		opts.noStoreSaid = true;
		console.log('AUTH-WORKER: no state store (stateStore of createAuthWorker): ' +
			'no state is issued, and every sign-in and renewal is refused');
	}

	return store;
};

/**
 * The store of the states in the memory of this instance, as the Java
 * servlets kept them: each state under a random key (the key in its cookie),
 * for STATE_COOKIE_AGE (5 minutes) and used once. A state counts only with
 * its cookie and only on the instance that issued it, so several instances
 * need sticky sessions (else cookieStateStore). A restart loses the sign-ins
 * in progress. At most options.max states (default 100000, about 28 MB): the
 * oldest goes first, so a flood of getState=1 can push out a state in use
 * (that sign-in then fails; nothing is accepted that should not be), and the
 * console says so at most once a minute. options.age: the milliseconds a
 * state lives.
 */
export function memoryStateStore(options)
{
	let max = (options != null && options.max > 0) ? options.max : 100000;
	let age = (options != null && options.age > 0) ? options.age : STATE_COOKIE_AGE * 1000;
	// key -> {state, expires}, oldest first (all live equally long)
	let rows = new Map();
	let warned = 0;

	let dropExpired = function(now)
	{
		for (let [key, row] of rows)
		{
			if (row.expires > now)
			{
				break;
			}

			rows.delete(key);
		}
	};

	return {
		put: async (key, state) =>
		{
			let now = Date.now();
			dropExpired(now);

			while (rows.size >= max)
			{
				rows.delete(rows.keys().next().value);

				// A state that still lives: a sign-in in progress may fail
				if (now - warned > 60000)
				{
					warned = now;
					console.log('AUTH-WORKER: WARNING: the state store is full (' + max + ' states): ' +
						'the oldest states are dropped, so sign-ins in progress may fail (many getState=1 requests)');
				}
			}

			rows.set(key, {state: state, expires: Date.now() + age});
		},
		// A wrong state leaves the row as it is, so a guess can't use it up
		take: async (key, state) =>
		{
			let row = (typeof key === 'string') ? rows.get(key) : null;

			if (row == null)
			{
				return null;
			}
			else if (row.expires <= Date.now())
			{
				rows.delete(key);

				return null;
			}
			else if (typeof state !== 'string' || state.length == 0 || row.state !== state)
			{
				return null;
			}

			rows.delete(key);

			return state;
		}
	};
};

/**
 * The store of the states for a server that keeps none: the key in the
 * cookie of a state is random and the state is its SHA-256 (stateOf), so a
 * state counts only with the cookie that was set with it, and the state, which
 * goes through the URL to the provider and back (and into the logs of a proxy
 * on the way), does not give the key away (RFC 6749 10.12: a hash of a value
 * that only the browser and the server have). Until Dec 2026 the key was the
 * SHA-256 of the state, so anyone who had the state from the URL made the
 * cookie of that state (release check of 32.8.6). There is no secret of the
 * server: anyone can make a key and its state, as anyone gets one from
 * getState=1; the __Host- cookie keeps another host from planting one (login
 * CSRF). The state binds the sign-in to the browser; the code is bound by PKCE
 * (the key is its verifier, see the header), as with every store. Nothing is
 * shared, so any number of instances answer for one another. The cookie is
 * HttpOnly and __Host-, lives
 * 5 minutes (STATE_COOKIE_AGE) and is deleted by the request that used it; a
 * state without its cookie is refused (no stateWithoutCookie). Unlike
 * memoryStateStore the server neither ends a state after 5 minutes nor takes
 * it only once: the browser drops the cookie, and a second request with the
 * same state and cookie (a retry) passes again and sends the code to the
 * provider a second time, which refuses it.
 */
export function cookieStateStore()
{
	return {
		stateOf: (key) => sha256Hex(key),
		put: async () => {},
		take: async (key, state) => (typeof key === 'string' && key.length > 0 && typeof state === 'string' &&
			sameText(state, await sha256Hex(key))) ? state : null
	};
};

// The SHA-256 of text in hex
async function sha256Hex(text)
{
	let hash = new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(text)));

	return Array.from(hash, (b) => b.toString(16).padStart(2, '0')).join('');
};

// Whether two texts are the same, in a time that does not depend on where
// they differ (the length is no secret: a hash is always 64)
function sameText(a, b)
{
	if (a.length != b.length)
	{
		return false;
	}

	let diff = 0;

	for (let i = 0; i < a.length; i++)
	{
		diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
	}

	return diff === 0;
};

// The Microsoft tenant of MS_TENANT_ID (trimmed), else common. It goes into
// the path of the token endpoint, so a value that is no tenant ID or domain
// (letters, digits, dots and dashes, not starting with a dot) throws: a
// request to another path or host would fail at best, and common would
// quietly let other tenants sign in
function msTenant(env)
{
	let tenant = (env != null && typeof env.MS_TENANT_ID === 'string') ? env.MS_TENANT_ID.trim() : '';

	if (tenant == '')
	{
		return 'common';
	}
	else if (!/^[A-Za-z0-9.-]{1,253}$/.test(tenant) || tenant.startsWith('.'))
	{
		throw new Error('MS_TENANT_ID is no tenant ID or domain');
	}

	return tenant;
};

// The provider of a service (the path), else null. Never providers[service]
// alone: /constructor would name one
function getProvider(providers, service)
{
	return Object.prototype.hasOwnProperty.call(providers, service) ? providers[service] : null;
};

// prefix is the service's key in secretNames
function Config(env, prefix, redirectPath, authSrvUrl, opts, http)
{
	this.REDIRECT_PATH = redirectPath;
	// The token endpoint, worked out only for a token request: a logout needs
	// none, and a bad MS_TENANT_ID (which throws) must not keep a user from
	// logging out
	this.authServiceUrl = authSrvUrl;
	this.PREFIX = prefix;

	this.getClientSecret = function(cId)
	{
		return opts.clientSecret(env, prefix, cId);
	}

	// path: the redirect path under a sub-path (checked by redirectPath), else
	// the service's at the root
	this.getRedirectUrl = function(domain, path)
	{
		return (http ? 'http://' : 'https://') + domain + ((path != null) ? path : this.REDIRECT_PATH);
	}
};

// The configuration of a known service, else undefined
function getConfig(env, provider, opts, http)
{
	if (provider != null)
	{
		return new Config(env, provider.prefix, provider.path, () => provider.url(env), opts, http);
	}
};

// A path under which a self-hosted server runs, or the redirect path of its
// app (option subPaths): segments of letters, digits and _~-., none starting
// with a dot, as the Java servlets took them (AbsAuth.REDIRECT_PATH_PATTERN),
// at most MAX_SUB_PATH characters (no backtracking: each segment starts with
// its slash)
const SUB_PATH = /^(\/[A-Za-z0-9_~-][A-Za-z0-9._~-]*)+$/;
const MAX_SUB_PATH = 256;

/**
 * The redirect path of a sign-in under a sub-path (option subPaths): the path
 * that the app sent in the state, which it used to authorize (the path the
 * browser sees, also behind a proxy that rewrites paths), if it is a path to
 * this service (SUB_PATH, ending with the provider's path); without one, the
 * base the server sees and the provider's path. undefined for a path that is
 * not usable, which the caller refuses (400). Root deployments are unchanged.
 */
function redirectPath(statePath, base, provider)
{
	if (statePath == null)
	{
		return base + provider.path;
	}
	else if (typeof statePath === 'string' && statePath.length <= MAX_SUB_PATH && SUB_PATH.test(statePath) &&
		statePath.endsWith(provider.path))
	{
		return statePath;
	}
};

// The state cookies on plain http: their names without __Host-
const HTTP_STATE_COOKIE = STATE_COOKIE.substring('__Host-'.length);

/**
 * A request on plain http (the option useHttp, as DRAWIO_USE_HTTP of the Java
 * servlets: not secure, use at your own risk). Browsers keep no __Host-,
 * Secure or SameSite=None cookie without https, so on the wire the state
 * cookies are auth-state-<provider>-<n>, no cookie is Secure, none has a
 * SameSite (the browser's Lax: the callback is a navigation of the window,
 * the renewals come from the app's own page), and the redirect URI is http.
 * Inside, the core runs as on https: the names are translated at the edge,
 * and a __Host- cookie (which only another host could have set here) is left
 * out. Any host of the domain can set the cookies of a server on http for all
 * hosts, and anyone on the network can read them.
 */
async function httpFetch(request, env, context, opts)
{
	let header = request.headers.get('cookie');

	if (header != null)
	{
		let parts = [];

		for (let part of header.split(';'))
		{
			let eq = part.indexOf('=');
			let name = (eq >= 0) ? trimSpaces(part.substring(0, eq)) : '';

			if (!name.startsWith('__Host-'))
			{
				parts.push(name.startsWith(HTTP_STATE_COOKIE) ? '__Host-' + name + '=' + part.substring(eq + 1) : part);
			}
		}

		let headers = new Headers(request.headers);
		headers.set('cookie', parts.join(';'));
		request = new Request(request, {headers: headers});
	}

	let response = await handleRequest(request, env, context, opts, true);
	let cookies = response.headers.getSetCookie();

	if (cookies.length == 0)
	{
		return response;
	}

	let headers = new Headers(response.headers);
	headers.delete('Set-Cookie');

	for (let cookie of cookies)
	{
		headers.append('Set-Cookie', cookie.replace(/^__Host-(?=auth-state)/, '').replace(/; Secure/g, '').replace(/; SameSite=none/g, ''));
	}

	return new Response(response.body, {status: response.status, statusText: response.statusText, headers: headers});
};

/**
 * The name of the variable of a client's own secret in secretNames, or null
 * if it is not listed. Only own keys: the client ID comes from the request
 * (__proto__, constructor).
 */
export function getSecretName(names, prefix, clientId)
{
	let byClient = (names != null && Object.hasOwn(names, prefix)) ? names[prefix] : null;

	return (byClient != null && typeof clientId === 'string' && Object.hasOwn(byClient, clientId)) ?
		byClient[clientId] : null;
};

/**
 * The secret of a client in the lists <prefix>_CLIENT_IDS and
 * <prefix>_CLIENT_SECRETS, values joined by /:::/ and paired by position,
 * or null.
 */
export function getListSecret(env, prefix, clientId)
{
	let ids = env[prefix + '_CLIENT_IDS'];
	let secrets = env[prefix + '_CLIENT_SECRETS'];

	if (typeof clientId === 'string' && clientId.length > 0 &&
		typeof ids === 'string' && typeof secrets === 'string')
	{
		// The last entry wins, as in the map these lists used to fill
		let i = ids.split(SEPARATOR).lastIndexOf(clientId);
		let secret = (i >= 0) ? secrets.split(SEPARATOR)[i] : null;

		if (typeof secret === 'string' && secret.length > 0)
		{
			return secret;
		}
	}

	return null;
};

/**
 * The client secret of a client of a service (a prefix), or null: its own
 * variable (names, see getSecretName), else its entry in the lists.
 */
export function getClientSecret(env, prefix, clientId, names)
{
	let name = getSecretName(names, prefix, clientId);
	let secret = (name != null) ? env[name] : null;

	if (typeof secret === 'string' && secret.length > 0)
	{
		return secret;
	}

	return getListSecret(env, prefix, clientId);
};

//https://stackoverflow.com/questions/57836459/achieve-new-biginteger130-new-securerandom-tostring32-in-javascript
function getSecureRandom()
{
    // allocate space for 8 32-bit numbers (256)
    const randoms = new Uint32Array(8);
    // get random values
    crypto.getRandomValues(randoms);
    // convert each number to string in base 32, then join together
    return Array.from(randoms).map(elem => elem.toString(32)).join('');
};

// bytes in base64url without padding (RFC 4648 5)
function base64Url(bytes)
{
	return btoa(String.fromCharCode.apply(null, bytes)).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
};

/**
 * The key of a new state, in its cookie and its store: 32 random bytes in
 * base64url, 43 characters, always the same length. It is also the PKCE code
 * verifier of the state's sign-in (RFC 7636 4.1: 43 to 128 of A-Z, a-z, 0-9,
 * -, ., _ and ~, with 256 bits of entropy as 7.1 asks). Until Dec 2026 the key
 * was getSecureRandom, whose length varies.
 */
function newKey()
{
	return base64Url(crypto.getRandomValues(new Uint8Array(32)));
};

// The S256 code challenge of a verifier (RFC 7636 4.2)
async function codeChallenge(verifier)
{
	return base64Url(new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(verifier))));
};

// Whether a provider binds its codes to a PKCE challenge (its pkce)
function hasPkce(provider, env)
{
	return typeof provider.pkce === 'function' && provider.pkce(env) === true;
};

/**
 * The PKCE verifier that a code goes with, or null for none (see the header).
 * pkce: the state has pkce=1 and the provider has PKCE. key: the key of the
 * state's own cookie, which the store gave the state for, else null; header:
 * the verifier of the app's own code exchange without that cookie, which
 * stateWithoutCookie accepted, else null. Never a verifier of a URL. undefined
 * for a code that needs one and has none (a key from before newKey, or no
 * key), which is refused.
 */
function pkceVerifier(pkce, key, header)
{
	if (!pkce)
	{
		return null;
	}

	let verifier = (key != null) ? key : header;

	return (typeof verifier === 'string' && CODE_VERIFIER.test(verifier)) ? verifier : undefined;
};

// The cookies of a Cookie header by name. Names are kept as the browser sent
// them, never decoded: browsers only check the __Host- prefix on the raw
// name, and another host can set __%48ost-auth-state-google for the whole
// domain. Cookies without a name or with a value that can't be decoded are
// left out, so a planted one can't break every sign-in. The last of two with
// one name wins (the cookie on / after the one on the service's path).
// Only space and tab are taken off around a name and a value, and a name with
// a character that a cookie name can't have (COOKIE_NAME) is left out: until
// Dec 2026 String.trim also took off spaces such as U+2000, so another host
// could set "\u2000__Host-auth-state-..." for the whole domain (browsers check
// the prefix on the raw name) and it counted as the __Host- cookie.
export function parseCookie(str)
{
	let cookies = Object.create(null);

	for (let part of String(str || '').split(';'))
	{
		let eq = part.indexOf('=');
		let name = (eq >= 0) ? trimSpaces(part.substring(0, eq)) : '';

		if (COOKIE_NAME.test(name))
		{
			try
			{
				cookies[name] = decodeURIComponent(trimSpaces(part.substring(eq + 1)));
			}
			catch (e)
			{
				// Not a cookie of ours
			}
		}
	}

	return cookies;
}

// The characters of a cookie name: a token (RFC 6265 4.1.1, RFC 9110 5.6.2)
const COOKIE_NAME = /^[!#$%&'*+\-.^_`|~0-9A-Za-z]+$/;

// text without the spaces and tabs at its start and end (the whitespace of a
// Cookie header, RFC 6265 5.2), and no other. A loop, not a regular
// expression: /[ \t]+$/ is tried again at each space of a run, so a header
// with a long run of spaces inside a value took seconds of CPU.
function trimSpaces(text)
{
	let start = 0, end = text.length;

	while (start < end && (text[start] == ' ' || text[start] == '\t'))
	{
		start++;
	}

	while (end > start && (text[end - 1] == ' ' || text[end - 1] == '\t'))
	{
		end--;
	}

	return text.substring(start, end);
}

function getCookieValue(name, request)
{
	let cookies = parseCookie(request.headers.get('cookie')), val = null;;

	if (cookies != null)
	{
		for (let cName in cookies)
		{
			if (name == cName)
			{
				val = cookies[cName];
				break;
			}
		}
	}

	return val;
}

// The state cookie of a known service, else of none. Their paths kept them
// apart before (/google, /microsoft), and the app fetches a state for silent
// refreshes too, so two storages refreshing at once would take each other's
// state under one name. Never from the URL alone: the path is whatever
// matched a route (/google;x=y), and this goes into Set-Cookie. Until Nov
// 2026 this was the cookie of every state of the service (see
// newStateCookie); now it names the service in the tag of a state.
function stateCookieName(providers, service)
{
	return (getProvider(providers, service) != null) ? STATE_COOKIE + '-' + service : STATE_COOKIE;
}

// The tag of a state in the value of its cookie (<key>.<tag>): the first 16
// hex digits of the SHA-256 of the service's cookie name and the state. With
// one cookie for all states, the state of a renewal in one tab replaced the
// one of a renewal in another tab of the same browser, whose refresh then got
// a 401 (STATE MISMATCH). The tag only finds the cookie of a state: the key
// in it must still give this very state, and only hex digits of the state,
// which comes from the URL, get into Set-Cookie. 64 bits keep the states of
// one browser apart.
async function stateTag(providers, service, state)
{
	let hash = new Uint8Array(await crypto.subtle.digest('SHA-256',
		new TextEncoder().encode(stateCookieName(providers, service) + ' ' + state)));

	return Array.from(hash.subarray(0, 8), (b) => b.toString(16).padStart(2, '0')).join('');
}

// The number of state cookies of a service (the provider's state), 0 for a
// path that names none
function stateSlots(providers, service)
{
	let provider = getProvider(providers, service);

	return (provider != null) ? provider.state[1] : 0;
}

// A state cookie of the provider of a service, __Host-auth-state-<provider>-<slot>
function stateSlotCookie(providers, service, slot)
{
	return STATE_COOKIE + '-' + getProvider(providers, service).state[0] + '-' + slot;
}

// The cookie for a new state of a service: the first of its provider's names
// that the browser has no cookie of, from one that the tag picks, so that
// states issued at once (whose requests have the same cookies) mostly take
// different ones; with all taken, the one the tag picks, whose state the new
// one replaces, as every state replaced the last before Nov 2026.
function newStateCookie(providers, service, tag, request)
{
	let cookies = parseCookie(request.headers.get('cookie'));
	let slots = stateSlots(providers, service);
	let first = parseInt(tag.substring(0, 2), 16) % slots;

	for (let i = 0; i < slots; i++)
	{
		let name = stateSlotCookie(providers, service, (first + i) % slots);

		if (cookies[name] == null)
		{
			return name;
		}
	}

	return stateSlotCookie(providers, service, first);
}

// Each cookie in a Set-Cookie header of its own (newResponse): they can't be
// joined into one, as their dates have commas. Until Nov 2026 an answer had
// one, so the token cookie of a sign-in or of a renewal with a new refresh
// token (Microsoft) replaced the delete of the used state cookie
function setCookie(headers, cookie)
{
	headers['Set-Cookie'] = (headers['Set-Cookie'] == null) ? cookie : [].concat(headers['Set-Cookie'], cookie);
}

function addCookie(name, val, age, cookiePath, headers)
{
	setCookie(headers, name + '=' + val + '; Max-Age=' + age + ';path=' + cookiePath + '; Secure; HttpOnly; SameSite=none');
}

export function deleteCookie(name, cookiePath, headers)
{
	setCookie(headers, name + '= ;path=' + cookiePath + '; expires=Thu, 01 Jan 1970 00:00:00 UTC; Secure; HttpOnly; SameSite=none');
}

// The answer of the options of handleRequest, with each value of a header that
// is a list (Set-Cookie) in a header of its own
export function newResponse(body, opts)
{
	let headers = new Headers();

	for (let name in opts.headers)
	{
		for (let value of [].concat(opts.headers[name]))
		{
			headers.append(name, value);
		}
	}

	return new Response(body, {status: opts.status, headers: headers});
}

// The token cookie of one Google account (since Nov 2026), <tokenCookie>_<userId>
// on /google (tokenCookie is auth-token<client>), with the refresh token of the
// account. Until then the one cookie auth-token<client> held the tokens of all
// Google accounts of the browser (<userId>:<token>, joined by SEPARATOR), and
// each sign-in wrote all of it: of two sign-ins whose answers overlapped (two
// tabs, the token exchange and userinfo take about a second) the later one
// dropped the new token of the earlier one, which then asked for a sign-in at
// its next renewal, and once it was above the 4096 bytes that browsers keep of
// a cookie (about 30 accounts) the browser ignored it, so further accounts kept
// no token. A cookie of its own is about 200 bytes for each account, sent to
// /google only. Only letters, digits, '.', '_' and '-' go into a name (Google's
// user IDs are digits, client IDs have no '_'): the user ID of a renewal or a
// logout comes from the URL, and so does the client ID of a logout.
function accountCookie(tokenCookie, userId)
{
	return (userId != null && /^[A-Za-z0-9.-]+$/.test(tokenCookie) && /^[A-Za-z0-9._-]{1,255}$/.test(userId)) ?
		tokenCookie + '_' + userId : null;
}

// The refresh token of a Google account in the cookie of all accounts of
// before (until Nov 2026), else null
function getGoogleEntry(tokenCookieVal, userId)
{
	if (tokenCookieVal != null && userId != null)
	{
		let tokens = tokenCookieVal.split(SEPARATOR);

		for (let i = 0; i < tokens.length; i++)
		{
			if (tokens[i].startsWith(userId + ':'))
			{
				return tokens[i].substring(userId.length + 1);
			}
		}
	}

	return null;
}

// The mark of a logout of an entry of the cookie of before (<userId>:<token>):
// auth-out_ and the first 16 hex digits of the SHA-256 of that cookie's name
// (auth-token<client>) and the entry, =1, 27 bytes on /google for a year.
// No worker writes that cookie any more, so a logout can't take its account
// out of it (writing it again from the cookies of a request brought back the
// account of another logout at the same time): it marks the entry instead,
// and no renewal takes a marked entry. The mark has a name of its own, which
// no sign-in and no logout of another account deletes while that cookie is
// there, and is
// of that entry only: a new token of the account in that cookie (a sign-in
// with a worker before, after a rollback) is another entry, with another
// mark. It holds a hash, never a token
const LOGOUT_MARK = 'auth-out_';

async function logoutMark(tokenCookie, entry)
{
	let hash = new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(tokenCookie + ' ' + entry)));

	return LOGOUT_MARK + Array.from(hash.subarray(0, 8), (b) => b.toString(16).padStart(2, '0')).join('');
}

// The entry of a Google account in the cookie of before: its token, its mark
// and whether the cookies have that mark (out), else null
async function oldEntry(tokenCookie, tokenCookieVal, userId, cookies)
{
	let token = getGoogleEntry(tokenCookieVal, userId);
	let mark = (token != null) ? await logoutMark(tokenCookie, userId + ':' + token) : null;

	return (token != null) ? {token: token, mark: mark, out: cookies[mark] != null} : null;
}

// The refresh token of a Google account: its own cookie, else its entry in the
// cookie of before (auth-token<client>) unless a logout marked it, else that
// cookie's whole value as before (where its account has no entry, Google
// refuses it). A marked entry gives no token, so its renewal gets the 400 of
// a missing token before any request to Google, and the fallback for a
// refused token of its own (handleRequest) skips it too. Renewals only read the
// token cookies: only a sign-in writes an
// account's token, so no answer that comes late can bring back a token
async function getGoogleToken(tokenCookie, tokenCookieVal, userId, cookies)
{
	let name = accountCookie(tokenCookie, userId);
	let own = (name != null) ? cookies[name] : null;

	if (own != null && own.length > 0)
	{
		return own;
	}

	let entry = await oldEntry(tokenCookie, tokenCookieVal, userId, cookies);

	return (entry != null) ? (entry.out ? null : entry.token) : tokenCookieVal;
}

// The names of the token cookies of the Google accounts of a client in the
// cookies of a request, in their order
function accountCookies(tokenCookie, cookies)
{
	return Object.keys(cookies).filter((cName) => cName.startsWith(tokenCookie + '_') &&
		accountCookie(tokenCookie, cName.substring(tokenCookie.length + 1)) == cName);
}

// The most bytes (name=value) of the Google token cookies of a client that a
// sign-in leaves, the cookie of before and the marks of logouts included: as
// many as that cookie alone could take (browsers keep 4096 bytes of a cookie),
// so that a request to /google is about as large as it could be before Nov
// 2026, far below the 8 KB of headers of Tomcat and Apache of self-hosted
// installs. With a client ID of 72 characters, user IDs of 21 digits and
// tokens of about 100 characters a cookie of an account is about 230 bytes:
// 17 accounts, fewer next to the cookie of before (about 130 bytes for each
// of its accounts, and 27 for the mark of each that logged out). The lengths
// are those of the decoded values, the same for Google's tokens and IDs
const GOOGLE_TOKEN_BYTES = 4096;

// Before a sign-in writes the cookie of its account (name=value), deletes the
// cookies of the client's other accounts that signed in first until the token
// cookies, the cookie of before, the marks of logouts and the new one take
// GOOGLE_TOKEN_BYTES at most: the first in the Cookie header, which browsers
// list in the order in which they were created (RFC 6265 5.4; an overwrite
// keeps that time). Only cookies of accounts go, never the sign-in's own (it is
// always written), the cookie of before or a mark (that would give its
// account back its entry), so with the cookie of before near 4096 bytes only
// the new one and the marks are left: at most one of 27 bytes for each of its
// entries, about 850 bytes for 31, the most it can have. The marks of every
// client count, as all of them go to /google. A delete by name can only take
// a token, never bring one back: two sign-ins at once can leave a cookie more
// each, and a late one can delete the cookie of an account that logged out
// and signed in again meanwhile if that one was the oldest, which then asks
// for a sign-in at its next renewal
function deleteOldestAccounts(tokenCookie, name, value, request, cookiePath, headers)
{
	let cookies = parseCookie(request.headers.get('cookie'));
	let size = (cName) => (cookies[cName] != null) ? cName.length + 1 + cookies[cName].length : 0;
	let others = accountCookies(tokenCookie, cookies).filter((cName) => cName != name);
	let marks = Object.keys(cookies).filter((cName) => cName.startsWith(LOGOUT_MARK));
	let bytes = others.concat(marks, [tokenCookie]).reduce((sum, cName) => sum + size(cName), name.length + 1 + value.length);

	for (let i = 0; i < others.length && bytes > GOOGLE_TOKEN_BYTES; i++)
	{
		deleteCookie(others[i], cookiePath, headers);
		bytes -= size(others[i]);
	}
}

// A Google logout ends one account (the app sends its user ID; without one
// nothing is deleted, as before): it deletes the account's own cookie, and if
// the account has an entry in the cookie of before that no logout marked yet,
// marks it (logoutMark). Where that leaves every entry of that cookie marked,
// it deletes that cookie and the marks of its entries instead, so logging out
// of every account leaves no token cookie: no renewal could take any of them,
// and no answer can bring one back, as only a worker before writes that
// cookie. An entry counts as unmarked also where its account has a cookie of
// its own, as the renewal falls back to the entry where Google refuses that
// one (handleRequest). So a logout never deletes a token cookie of another
// account, or a mark while the cookie of before stays, and never writes that
// cookie. Two logouts at once of the last two
// unmarked entries each mark their own, and that cookie stays, its entries
// marked, until it expires. The logout of the app's last Google account
// (lastAccount: the header of isLastAccount, DriveClient.isLastAccount)
// deletes that cookie and the marks of its entries in any case: that cookie
// can have the entry of an account that the app no longer has (two logouts at
// once with the worker of before, a cleared storage of the app), which never
// logs out and so stays unmarked, and that cookie with all its tokens would
// stay after the logout of every account. Cookies of
// accounts with a token stay, as the app may not have stored a sign-in of
// another tab yet. Only the flag goes to the worker, never the app's other
// user IDs, and only the app can send it (isLastAccount: as a flag in the
// URL, a page of another site that knew one user ID of the cookie of before
// could take the tokens of all its accounts). It counts
// only for an account with a token cookie or an entry, so that not even the
// app can delete that cookie with a made-up user ID. A logout without a token
// (noToken: that last account's entry is marked, and it has no cookie of its
// own) expires no cookie of the account that its request didn't have: that
// could only be the one of a sign-in whose answer came after the request left
async function logout(tokenCookieName, tokenCookieVal, userId, cookiePath, headers, service, cookies, lastAccount, noToken)
{
	let name = (service == 'google') ? accountCookie(tokenCookieName, userId) : null;

	if (service != 'google')
	{
		deleteCookie(tokenCookieName, cookiePath, headers);
	}
	else if (name != null)
	{
		let own = await oldEntry(tokenCookieName, tokenCookieVal, userId, cookies);
		let last = lastAccount && (cookies[name] != null || own != null);

		if (!noToken || cookies[name] != null)
		{
			deleteCookie(name, cookiePath, headers);
		}

		if (last && tokenCookieVal != null)
		{
			deleteCookie(tokenCookieName, cookiePath, headers);

			for (let entry of tokenCookieVal.split(SEPARATOR))
			{
				let mark = (entry.indexOf(':') > 0) ? await logoutMark(tokenCookieName, entry) : null;

				if (mark != null && cookies[mark] != null)
				{
					deleteCookie(mark, cookiePath, headers);
				}
			}
		}
		else if (own != null && !own.out)
		{
			let marks = [], unmarked = false;

			for (let entry of tokenCookieVal.split(SEPARATOR))
			{
				if (entry.indexOf(':') > 0 && entry != userId + ':' + own.token)
				{
					let mark = await logoutMark(tokenCookieName, entry);

					if (cookies[mark] != null)
					{
						marks.push(mark);
					}
					else
					{
						unmarked = true;
					}
				}
			}

			if (unmarked)
			{
				addCookie(own.mark, '1', TOKEN_COOKIE_AGE, cookiePath, headers);
			}
			else
			{
				deleteCookie(tokenCookieName, cookiePath, headers);
				marks.forEach((mark) => deleteCookie(mark, cookiePath, headers));
			}
		}
	}
}

// The app exchanging a code itself (the code from its sign-in window): a GET
// from a page on this origin with a header that only that exchange sends,
// answered with JSON. Never a navigation, an image or a URL from a diagram
// that the app loads, which have no such header, nor a POST to an AI endpoint
// that a configuration can point here with any headers. Another site cannot
// send the header with cookies (no CORS answer allows credentials), so
// browsers without Sec-Fetch-Site (Safari before 16.4) are allowed.
function isCodeExchange(request)
{
	let site = request.headers.get('Sec-Fetch-Site');

	return request.method === 'GET' && request.headers.get(CODE_EXCHANGE_HEADER) === '1' &&
		(site == null || site === 'same-origin');
};

// The logout of the app's last Google account (DriveClient.logout), which
// deletes the token cookie of before with the tokens of all its accounts: a
// GET from a page on this origin with a header that only that logout sends,
// as for the code exchange. Never a flag in the URL: the logout is a GET and
// the token cookies are SameSite=none, so any page can load it from the
// visitor's browser (as an image or a link), and so can a URL of a diagram
// that the app loads (#U, the images of an export), with a user ID that it
// knows (no secret: sharing and profile metadata), and it would take the
// tokens of all the visitor's other accounts of that cookie. Nor a POST (an AI endpoint that a configuration
// points here with any headers). Another site cannot send the header with
// cookies (no CORS answer allows credentials), so browsers without
// Sec-Fetch-Site (Safari before 16.4) are allowed
function isLastAccount(request)
{
	let site = request.headers.get('Sec-Fetch-Site');

	return request.method === 'GET' && request.headers.get(LAST_ACCOUNT_HEADER) === '1' &&
		(site == null || site === 'same-origin');
};

// JSON for an inline script: <, >, & and line terminators are escaped so that
// no value can end the script.
export function toScriptJson(value)
{
	return JSON.stringify(value).replace(/[<>&\u2028\u2029]/g,
		c => '\\u' + c.charCodeAt(0).toString(16).padStart(4, '0'));
};

// The variables of a state (a=b&c=d), as the client wrote them (not decoded)
export function parseState(state)
{
	let stateVars = {};

	if (state != null)
	{
		let parts = state.split('&');

		for (let i = 0; i < parts.length; i++)
		{
			let part = parts[i];
			let keyVal = part.split('=');
			stateVars[keyVal[0]] = keyVal[1];
		}
	}

	return stateVars;
};

//Redirect to a page on this origin only (relative path), else null. Anyone
//can put a redirect into the state of an auth link, and the tokens go into
//the Location fragment, so the path is parsed the way browsers parse it:
//"/\evil.example" passes a startsWith('/') check but is another origin.
export function sameOriginRedirect(successRedirect, url)
{
	if (successRedirect != null)
	{
		try
		{
			let target = new URL(successRedirect, url.origin);
			successRedirect = (successRedirect.startsWith('/') && target.origin === url.origin) ?
				target.pathname + target.search : null;
		}
		catch (e)
		{
			successRedirect = null;
		}
	}

	return successRedirect;
};

async function handleRequest(request, env, context, opts, http)
{
	let url = new URL(request.url);
	let params = url.searchParams;
	let service = url.pathname.substring(1); //The path names the provider (opts.providers)
	let base = '';

	// Under a sub-path (option subPaths: a self-hosted server at
	// https://example.com/drawio/), the last segment names the provider and
	// the ones before it are the base, which the paths of the token cookies
	// and the redirect URI keep. A base with other characters names nothing.
	if (opts.subPaths)
	{
		let slash = url.pathname.lastIndexOf('/');
		base = url.pathname.substring(0, slash);
		service = url.pathname.substring(slash + 1);

		if (base != '' && (base.length > MAX_SUB_PATH || !SUB_PATH.test(base)))
		{
			service = null;
		}
	}

	let provider = (service != null) ? getProvider(opts.providers, service) : null;

	// A path that merely matched a route (/googlex, /google;x=y, /__proto__,
	// which bots load) names no service: it has no sign-in, so it gets no
	// state or state cookie (which any site could add to the ones of each
	// host, the providers' state), uses up no state, asks no hook and logs
	// nothing. Until Dec 2026 everything but getState=1 went on to the state
	// and the hooks and ended in a 500 with a SEVERE line.
	if (provider == null)
	{
		return new Response('NOT_FOUND', {status: 404, headers: {'Cache-Control': 'no-store'}});
	}

	let cookiePath = base + provider.path;
	let log = (level, msg, toConsole) => logLine(opts, context, env, level, msg, toConsole);

	// Responses carry tokens and codes, which no cache may keep (RFC 6749 5.1)
	var respOpts = {status: 200, headers: {'Cache-Control': 'no-store'}};
	var headers = respOpts.headers;
	var respTxt = '';
	let stateOnly = params.get('getState');

	if (stateOnly == '1')
	{
		// A provider of options.providers with no state cookies (state
		// [name, 0]) has no sign-in to start: no state, no cookie
		if (stateSlots(opts.providers, service) == 0)
		{
			return new Response('NOT_FOUND', {status: 404, headers: {'Cache-Control': 'no-store'}});
		}

		let store = getStateStore(opts, env);

		if (store == null)
		{
			return new Response('INTERNAL_SERVER_ERROR', {status: 500});
		}

		try
		{
			// The key in the cookie is always random: a key made from the state,
			// which the URL carries, would let anyone with the URL make the cookie.
			// It is the PKCE verifier of the sign-in too
			let key = newKey();
			let state = (typeof store.stateOf === 'function') ? await store.stateOf(key) : getSecureRandom();

			// The state goes into the state parameter (cId=..&token=<state>),
			// whose & and = split it, and into the answer
			if (typeof state !== 'string' || !/^[A-Za-z0-9_-]{1,128}$/.test(state))
			{
				throw new Error('stateOf of the state store gave no state for a URL');
			}

			await store.put(key, state);
			let tag = await stateTag(opts.providers, service, state);
			addCookie(newStateCookie(opts.providers, service, tag, request), key + '.' + tag, STATE_COOKIE_AGE, '/', headers); //5 min to finish auth
			headers['Content-Type'] = 'text/plain';

			// PKCE: the challenge for the authorize request, and the verifier for
			// the app's own code exchange where it has no cookie. Only this
			// origin can read them (no CORS)
			if (hasPkce(provider, env))
			{
				headers[CODE_CHALLENGE_HEADER] = await codeChallenge(key);
				headers[CODE_VERIFIER_HEADER] = key;
			}

			return newResponse(state, respOpts);
		}
		catch (e)
		{
			log('SEVERE', 'AUTH-WORKER: ERROR: ' + e.message, true);
			return new Response('INTERNAL_SERVER_ERROR' + (DEBUG? ': ' + e.message : ''), {status: 500});
		}
	}

	let code = params.get('code');
	let error = params.get('error');
	// A sign-in that the provider ended without a code, e.g. declined by the user
	let declined = error != null && code == null && params.get('doLogout') == null;
	let scopes = params.get('scopes'); //Used in refresh token flow to request specific scopes since some providers (like Microsoft)

	let stateVars = {};
	let secret = null, client = null, redirectUri = null, domain = null, stateToken = null, cookieToken = null, version = null, successRedirect = null;
	let subPath = null, badPath = false;
	let answerWithoutCookie = null, codeExchange = false;
	// PKCE: the state has pkce=1 for a provider with PKCE, the key of the
	// state's own cookie, the verifier of the app's own code exchange, and
	// that one once stateWithoutCookie accepted the state with it
	let pkce = false, stateKey = null, headerVerifier = null, exchangeVerifier = null;

	try
	{
		let state = params.get('state');

		try
		{
			stateVars = parseState(state);
			domain = stateVars['domain'];
			client = stateVars['cId'];
			// An empty token is none: it can never be a state, also with a
			// store that answers a miss with '' rather than null
			stateToken = (typeof stateVars['token'] === 'string' && stateVars['token'].length > 0) ?
				stateVars['token'] : null;
			version = stateVars['ver'];
			successRedirect = sameOriginRedirect(stateVars['redirect'], url);

			// Before any state is used up: a redirect path that is not
			// usable ends the request (400), but for a logout, which needs no
			// redirect URI (as the Java servlets logged out first)
			if (opts.subPaths)
			{
				subPath = redirectPath(stateVars['path'], base, provider);
				badPath = subPath === undefined && params.get('doLogout') == null;

				if (subPath === undefined)
				{
					subPath = null;
					stateToken = null;
				}
			}

			// Answered with JSON, also if the app's cookies have the state
			codeExchange = code != null && isCodeExchange(request);

			if (codeExchange)
			{
				successRedirect = null;
				// Only the app's own exchange sends a verifier, in a header (never
				// in the URL, which proxies log)
				let value = request.headers.get(CODE_VERIFIER_HEADER);
				headerVerifier = (value != null && CODE_VERIFIER.test(value)) ? value : null;
			}

			pkce = code != null && stateVars['pkce'] === '1' && hasPkce(provider, env);

			//Get the cached state based on the cookie key: the cookie with the tag
			//of this state, else the one cookie of the service, which the worker
			//before set for every state (until Nov 2026; for the states it issued,
			//5 min at most)
			if (stateToken != null)
			{
				let store = getStateStore(opts, env);
				let cookies = parseCookie(request.headers.get('cookie'));
				let tag = '.' + await stateTag(opts.providers, service, stateToken);
				let stateCookie = null, cacheKey = null;

				for (let i = 0; i < stateSlots(opts.providers, service) && cacheKey == null; i++)
				{
					let value = cookies[stateSlotCookie(opts.providers, service, i)];

					if (value != null && value.endsWith(tag))
					{
						stateCookie = stateSlotCookie(opts.providers, service, i);
						cacheKey = value.substring(0, value.length - tag.length);
					}
				}

				// The one cookie of the service of before (not for a store that
				// makes the states, which never set it)
				if (cacheKey == null && !(store != null && typeof store.stateOf === 'function'))
				{
					stateCookie = stateCookieName(opts.providers, service);
					cacheKey = cookies[stateCookie];
				}

				if (cacheKey != null && store != null)
				{
					cookieToken = await store.take(cacheKey, stateToken);

					//Delete cookie & cache after being used since it is a single use, by
					//the request that used the state only: another one with the state
					//(a retry of the browser while the first waits for the provider)
					//would delete the cookie before the first is done, so that a state
					//issued in the meantime could take that name, and the answer of the
					//first would then delete the cookie of that state
					if (cookieToken != null)
					{
						deleteCookie(stateCookie, '/', headers);
						stateKey = cacheKey;
					}
				}
			}

			// No cookie of this state (a cookie of the service with another state
			// counts as none). Anyone can get a state from getState=1, so a state
			// without its cookie does not show that this browser started the
			// sign-in (login CSRF): it is refused below unless the option
			// stateWithoutCookie takes it up (only with a store: without one
			// nothing is accepted). Not the app's code exchange of a state with
			// pkce=1 without a verifier, which is refused below: the hook would
			// use up the state (by its value, which the leaked URL has) for
			// nothing. This does not keep a state from being used up: the same
			// request without pkce=1 (a client before PKCE) still reaches the
			// hook, as before
			if (cookieToken == null && stateToken != null && (code != null || declined) &&
				opts.stateWithoutCookie != null && getStateStore(opts, env) != null &&
				!(pkce && codeExchange && headerVerifier == null))
			{
				let found = await opts.stateWithoutCookie({request: request, env: env, context: context, url: url,
					params: params, service: service, provider: provider, state: stateToken, stateVars: stateVars,
					code: code, declined: declined, exchange: codeExchange, verifier: headerVerifier});

				if (found === true)
				{
					cookieToken = stateToken;
					exchangeVerifier = headerVerifier;
				}
				else if (typeof found === 'function')
				{
					answerWithoutCookie = found;
				}
			}
		}
		catch(e)
		{
			//Ignore, incorrect arguments
		}

		if (badPath)
		{
			return new Response('BAD_REQUEST', {status: 400, headers: {'Cache-Control': 'no-store'}});
		}

		let CONFIG = getConfig(env, provider, opts, http === true);
		// Without domain in the state (the app always sends it): the host that
		// the request came to. Until Dec 2026 this read request.headers.host,
		// which a Headers object does not have (https://undefined/...)
		redirectUri = CONFIG.getRedirectUrl(domain != null? domain : url.host, subPath);

		secret = CONFIG.getClientSecret(client);

		let tokenCookie = TOKEN_COOKIE + client; //Such that we support multiple client ids
		let tokenCookies = parseCookie(request.headers.get('cookie'));

		let refreshToken = params.get('refresh_token'), tokenCookieVal = null;

		if (refreshToken == null)
		{
			tokenCookieVal = getCookieValue(tokenCookie, request);
			// The other services have one token in their cookie
			refreshToken = (service == 'google') ? await getGoogleToken(tokenCookie, tokenCookieVal, params.get('userId'), tokenCookies) :
				tokenCookieVal;

			// No refresh token and no auth code means cookies are likely blocked.
			// Not for the app's logout of its last Google account (isLastAccount):
			// a logout marks an entry, which then has no token, and that logout
			// still deletes the cookie of before with the tokens of the accounts
			// that the app no longer has, as in the servlet (else that cookie
			// would stay where the app's last account is such an entry). Other
			// logouts without a token change nothing, as before
			if (refreshToken == null && code == null && !declined &&
				!(service == 'google' && params.get('doLogout') == '1' && isLastAccount(request)))
			{
				respOpts.status = 400;
				respTxt = 'Error: Third-party cookies may be blocked!';
				return newResponse(respTxt, respOpts);
			}
		}

		//Logout (delete refresh token)
		let logoutParam = params.get('doLogout');

		if (logoutParam == '1')
		{
			// The client of a logout comes from the URL (any client, unlike a
			// token request) and names the token cookie that it deletes
			// (TOKEN_COOKIE + client): one with a character that a cookie name
			// can't have names none ("cId=x; Domain" added attributes to that
			// Set-Cookie until Dec 2026, and CR or LF threw)
			if (client != null && COOKIE_NAME.test(client))
			{
				await logout(tokenCookie, tokenCookieVal, params.get('userId'), cookiePath, headers, service, tokenCookies,
					isLastAccount(request), refreshToken == null);
			}
		}
		else if (error != null && !declined)
		{
			respOpts.status = 401; //UNAUTHORIZED
		}
		else if ((code == null && refreshToken == null && !declined) || client == null || redirectUri == null || secret == null)
		{
			// A known client with neither its own secret nor an entry in the
			// lists. Only the name of the secret is logged.
			if (secret == null && (code != null || refreshToken != null) && getSecretName(opts.secretNames, CONFIG.PREFIX, client) != null)
			{
				log('SEVERE', 'AUTH-WORKER: no client secret, set ' + getSecretName(opts.secretNames, CONFIG.PREFIX, client), false);
			}

			respOpts.status = 400;
			respTxt = 'BAD_REQUEST';
		}
		else if (answerWithoutCookie != null)
		{
			// The answer of stateWithoutCookie for a state without its cookie
			headers['Content-Type'] = 'text/html';

			if (declined)
			{
				headers['X-Content-Type-Options'] = 'nosniff';
			}

			respTxt = answerWithoutCookie(declined);
		}
		else if (stateToken == null || stateToken !== cookieToken)
		{
			// The state tokens are secrets, so only whether each one was there is logged
			let mismatch = 'AUTH-WORKER: STATE MISMATCH (state: ' + ((stateToken != null) ? '[set]' : '[null]') +
				' != cookie: ' + ((cookieToken != null) ? '[set]' : '[null]') + ')';
			log('WARNING', mismatch, true);
			respOpts.status = 401; //UNAUTHORIZED
		}
		else if (pkceVerifier(pkce, stateKey, exchangeVerifier) === undefined)
		{
			// pkce=1 and no verifier: the provider would refuse the code, which is
			// bound to a challenge, so it is not sent (the verifier is a secret,
			// so only that it is missing is logged)
			log('WARNING', 'AUTH-WORKER: NO CODE VERIFIER (pkce=1)', true);
			respOpts.status = 401; //UNAUTHORIZED
		}
		else if (declined)
		{
			// Writes JavaScript code that only passes null to the opener
			headers['Content-Type'] = 'text/html';
			headers['X-Content-Type-Options'] = 'nosniff';
			respTxt = declinedPage(provider, null);
		}
		else
		{
			let req = {url: CONFIG.authServiceUrl(), code: code, refreshToken: refreshToken, secret: secret,
				client: client, redirectUri: redirectUri, directResp: successRedirect != null, service: service,
				provider: provider, scopes: scopes, jsonResp: codeExchange, env: env, context: context, log: log,
				codeVerifier: pkceVerifier(pkce, stateKey, exchangeVerifier)};
			let authResp = await contactOAuthServer(req, 1);

			// A token of its own that Google refuses, of an account with another
			// token in the cookie of before that no logout marked (after a
			// rollback the workers before sign it in again there, and the own one
			// can have been revoked since): the answer is the one for that token,
			// whatever it is, so a failure for a while is no refusal. Nothing is
			// written
			if (service == 'google' && code == null && authResp.status == 400)
			{
				let entry = await oldEntry(tokenCookie, tokenCookieVal, params.get('userId'), tokenCookies);

				if (entry != null && !entry.out && entry.token.length > 0 && entry.token != refreshToken)
				{
					authResp = await contactOAuthServer(Object.assign({}, req, {refreshToken: entry.token}), 1);
				}
			}

			respOpts.status = authResp.status;

			if (opts.afterToken != null)
			{
				opts.afterToken({request: request, env: env, context: context, url: url, service: service,
					client: client, idToken: authResp.idToken});
			}

			if (authResp.refreshToken != null)
			{
				if (service == 'google')
				{
					await keepGoogleToken(tokenCookie, authResp.refreshToken, authResp.accessToken, request, cookiePath, headers);
				}
				else
				{
					addCookie(tokenCookie, authResp.refreshToken, TOKEN_COOKIE_AGE, cookiePath, headers);
				}
			}

			if (authResp.content != null)
			{
				if (successRedirect != null)
				{
					respOpts.status = 302; //Redirect
					headers['Location'] = successRedirect + '#' + encodeURIComponent(authResp.content);
				}
				else
				{
					headers['Content-Type'] = authResp.jsonResponse? 'application/json' : 'text/html';
					headers['X-Content-Type-Options'] = 'nosniff';
					respTxt = authResp.content;
				}
			}
		}
	}
	catch (e)
	{
		respOpts.status = 500;
		respTxt = 'INTERNAL_SERVER_ERROR' + (DEBUG? ': ' + e.message : '');
		log('SEVERE', 'AUTH-WORKER: ERROR: ' + e.message, true);
	}

	return newResponse(respTxt, respOpts);
}

// The new refresh token of a Google sign-in, in the cookie of its account,
// which userinfo gives (the cookie of before stays as it is: the own cookie
// wins). Without the account no cookie is written, so the tokens of the other
// accounts stay (until Nov 2026 the one cookie was written again as it was, or
// with null)
async function keepGoogleToken(tokenCookie, refreshToken, accessToken, request, cookiePath, headers)
{
	let userId = null;

	try
	{
		let response = await fetchTimeout('https://www.googleapis.com/oauth2/v2/userinfo?alt=json', {
			method: 'GET',
			headers: {
				'Authorization': 'Bearer ' + accessToken,
				'User-Agent': 'draw.io'
			},
			timeout: CONNECTION_TIMEOUT
		});

		let userInfo = await response.json();
		userId = (userInfo.id != null) ? String(userInfo.id) : null;
	}
	catch(e) {} //Ignore

	let name = accountCookie(tokenCookie, userId);

	if (name != null)
	{
		deleteOldestAccounts(tokenCookie, name, refreshToken, request, cookiePath, headers);
		addCookie(name, refreshToken, TOKEN_COOKIE_AGE, cookiePath, headers);
	}
}

const fetchTimeout = (url, { timeout, signal, ...options } = {}) =>
{
	if (timeout)
	{
		const controller = new AbortController();
		const promise = fetch(url, { signal: controller.signal, ...options });
		if (signal) signal.addEventListener('abort', () => controller.abort());
		const timer = setTimeout(() => controller.abort(), timeout);
		return promise.finally(() => clearTimeout(timer));
	}
	else
	{
		return fetch(url, { ...options });
	}
};

// The token request of a code or a refresh token, retried once (not after a
// 401). req: {url, code, refreshToken, secret, client, redirectUri,
// directResp (the answer goes into a redirect), service, provider, scopes,
// jsonResp (the app's code exchange), env, context, log(level, msg,
// toConsole), codeVerifier (the PKCE verifier of a code, else null)}. Gives
// {status, content, jsonResponse, refreshToken, accessToken, idToken, error}
async function contactOAuthServer(req, retryCount)
{
	let respObj = {};
	let authSrvUrl = req.url, code = req.code, refreshToken = req.refreshToken, service = req.service;

	try
	{
		let provider = req.provider, processAuthResponse = provider.page;
		let jsonResponse = false;
		let urlParameters = '';
		let headers = {};
		let own = (provider.tokenRequest != null) ? provider.tokenRequest(req) : null;

		if (own != null)
		{
			headers = own.headers;
			urlParameters = own.body;
			jsonResponse = own.json === true;
		}
		else
		{
			headers['Content-Type'] = 'application/x-www-form-urlencoded';

			if (provider.acceptJson)
			{
				headers['Accept'] = 'application/json';
			}

			urlParameters += 'client_id=';
			urlParameters += encodeURIComponent(req.client);
			urlParameters += '&client_secret=';
			urlParameters += encodeURIComponent(req.secret);

			if (req.scopes != null)
			{
				urlParameters += '&scope=';
				urlParameters += encodeURIComponent(req.scopes);
			}

			if (code != null)
			{
				if (provider.withRedirectUrl !== false)
				{
					urlParameters += '&redirect_uri=';
					urlParameters += encodeURIComponent(req.redirectUri);
				}

				urlParameters += '&code=';
				urlParameters += encodeURIComponent(code);
				urlParameters += '&grant_type=authorization_code';

				if (req.codeVerifier != null)
				{
					urlParameters += '&code_verifier=';
					urlParameters += encodeURIComponent(req.codeVerifier);
				}
			}
			else
			{
				urlParameters += '&redirect_uri=';
				urlParameters += encodeURIComponent(req.redirectUri);
				urlParameters += '&refresh_token=';
				urlParameters += encodeURIComponent(refreshToken);
				urlParameters += '&grant_type=refresh_token';
				jsonResponse = true;
			}
		}

		let response = await fetchTimeout(authSrvUrl, {
		    method: 'POST',
			body: urlParameters,
		    headers: headers,
			timeout: CONNECTION_TIMEOUT
		});

		respObj.status = response.status;

		if (response.ok)
		{
			let authRes = await response.json();

			let accessToken = authRes.access_token;
			respObj.refreshToken = authRes.refresh_token;
			respObj.accessToken = accessToken;

			let result = {
				access_token: accessToken,
				expires_in: authRes.expires_in
			};

			// Google's ID token proves who the user is (OpenID Connect) and
			// can't read Drive. Checked to be a JWT because the popup response
			// writes it into an inline script. Never put into a redirect URL
			// (directResp), where it would stay in the browser history.
			if (service == 'google' && typeof authRes.id_token == 'string' &&
				/^[A-Za-z0-9_-]+\.[A-Za-z0-9_-]+\.[A-Za-z0-9_-]+$/.test(authRes.id_token))
			{
				// For the option afterToken, also after a redirect, but not part
				// of respObj.content
				respObj.idToken = authRes.id_token;

				if (!req.directResp)
				{
					result.id_token = authRes.id_token;
				}
			}

			// Escaped for the pages: an error can repeat values of the request
			let respContent = toScriptJson(authRes.error? authRes : result);

			if (req.directResp || jsonResponse || req.jsonResp)
			{
				respObj.jsonResponse = true;
				respObj.content = respContent;
			}
			else
			{
				// Writes JavaScript code
				respObj.content = processAuthResponse(respContent, service);
			}
		}
		else
		{
			if (response.status != 401 && retryCount > 0)
		    {
				return await contactOAuthServer(req, --retryCount);
		    }
			else
			{
				respObj.content = await response.text();
				// Never as HTML: the body can repeat values of the request
				respObj.jsonResponse = true;
				respObj.error = true;
				let errMsg = 'AUTH-WORKER: [' + authSrvUrl+ '] ERROR: ' + response.status + ' -> ' + getOAuthErrorCodes(respObj.content);
				req.log('SEVERE', errMsg, true);
			}
		}
	}
	catch(e)
	{
		//Handles timeout errors
		if (e.name === 'AbortError' && retryCount > 0)
		{
			return await contactOAuthServer(req, --retryCount);
        }
		else
		{
			req.log('SEVERE', 'AUTH-WORKER: [' + authSrvUrl+ '] ERROR: ' + e.message, true);
			respObj.status = 500;

			if (DEBUG)
			{
				respObj.content = e.message;
			}
		}
	}

	return respObj;
}

function gProcessAuthResponse(authRes)
{
	let res = '';

	res += '<!DOCTYPE html><html><head>';
	res += '<script type="text/javascript">';
	res += '(function() { var authInfo = ';  //The following is a json containing access_token
	res += authRes;
	res += ';';
	res += 'if (window.opener != null && window.opener.onGoogleDriveCallback != null)';
	res += '{';
	res += '	window.opener.onGoogleDriveCallback(authInfo, window);';
	res += '}';
	res += '})();</script>';
	res += '</head><body></body></html>';

	return res;
};

function msProcessAuthResponse(authRes)
{
	let res = '';

	//Call the opener callback function directly with the given json
	res += '<!DOCTYPE html><html><head><script>';
	res += '(function() { var authInfo = ';  //The following is a json containing access_token
	res += authRes;
	res += ';';
	res += 'if (window.opener != null && window.opener.onOneDriveCallback != null)';
	res += '{';
	res += '	window.opener.onOneDriveCallback(authInfo, window);';
	res += '}';
	res += '})();</script></head><body><div>Automatic login interrupted. Please close and select OneDrive again.</div></body></html>';

	return res;
};

function ghProcessAuthResponse(authRes)
{
	let res = '';

	res += '<!DOCTYPE html><html><head><script type="text/javascript">';
	res += '(function() { var authInfo = ';  //The following is a json containing access_token
	res += authRes;
	res += ';';
	res += 'if (window.opener != null && window.opener.onGitHubCallback != null)';
	res += '{';
	res += '	window.opener.onGitHubCallback(authInfo, window);';
	res += '} else {';
	res += '	onGitHubCallback(authInfo);';
	res += '}';
	res += '})();</script>';
	res += '</head><body></body></html>';

	return res;
};

function glProcessAuthResponse(authRes)
{
	let res = '';

	res += '<!DOCTYPE html><html><head><script type="text/javascript">';
	res += '(function() { var authInfo = ';  //The following is a json containing access_token
	res += authRes;
	res += ';';
	res += 'if (window.opener != null && window.opener.onGitLabCallback != null)';
	res += '{';
	res += '	window.opener.onGitLabCallback(authInfo, window);';
	res += '} else {';
	res += '	onGitLabCallback(authInfo);';
	res += '}';
	res += '})();</script>';
	res += '</head><body></body></html>';

	return res;
};

// The page of a declined sign-in. Calls the opener's callback with null, as for
// a sign-in that failed, and closes. Nothing of the request gets into it except
// the given token (else null) as a third argument, for an opener that checks
// that the sign-in is its own. Clients before Nov 2026 ignore that argument.
// Without an opener, the provider's declinedWithoutOpener, else it closes.
export function declinedPage(provider, token)
{
	let callback = provider.callback;
	let res = '';

	res += '<!DOCTYPE html><html><head><script type="text/javascript">';
	res += '(function() { var opener = null;';
	res += 'try { opener = (window.opener != null && window.opener.' + callback + ' != null) ? ';
	res += 'window.opener : null; } catch (e) { /* another origin */ }';
	res += 'if (opener != null)';
	res += '{';
	res += '	try { opener.' + callback + '(null, window, ' + toScriptJson(token) + '); }';
	res += '	finally { window.close(); }';
	res += '} else {';
	res += (provider.declinedWithoutOpener != null) ? provider.declinedWithoutOpener : '	window.close();';
	res += '}';
	res += '})();</script></head><body><div>The sign-in was not completed. Please close this window and try again.</div></body></html>';

	return res;
};

// Error codes of a token endpoint's error body, for the logs: the OAuth error
// code plus Microsoft's numeric AADSTS codes. The rest of the body is free
// text that can carry user and tenant details.
function getOAuthErrorCodes(body)
{
	try
	{
		let obj = JSON.parse(body);
		let codes = (typeof obj.error === 'string' && /^[\w.-]{1,64}$/.test(obj.error)) ? obj.error : '[other]';

		if (Array.isArray(obj.error_codes))
		{
			codes += ' ' + obj.error_codes.filter(Number.isInteger).slice(0, 10).join(',');
		}

		return codes;
	}
	catch (e)
	{
		return '[other]';
	}
};
