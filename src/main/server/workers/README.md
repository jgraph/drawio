# Workers

The server endpoints of draw.io as JavaScript workers. Each source runs
unchanged on Cloudflare Workers, where draw.io's production configures it,
and runs on [workerd](https://github.com/cloudflare/workerd), the
open-source runtime of Cloudflare Workers, in the self-hosted Docker image,
where it replaced draw.io's former Java servlets.

| Folder | Path | What it does |
|--------|------|--------------|
| `auth/` | `/google`, `/microsoft`, `/github2`, `/gitlab` | The token service of the sign-ins to the storages (OAuth 2.0): the state of a sign-in with its cookie, the exchange of the code for the tokens, their renewal and the logout. `core.mjs` is a module, not a worker of its own: an entry calls `createAuthWorker(options)` with a store for the states. |
| `embed2/` | `/embed2.js`, `/embed.js`, `/i/<id>` | Scripts that draw diagrams in other pages: the viewer loader, or the old reader script on the hosts that keep it, with the stencils that `s=` names. `/i/<id>` opens a picture of imgur in the viewer. |
| `proxy/` | `/proxy?url=` | Fetches a diagram, picture or font from a host that the editor cannot read itself (no CORS there) and returns it if its content is one of those. Pictures from Wikimedia at a width that it refuses are fetched at the next standard width. |

## Rules for these sources

- **No host of draw.io.** Hosts, origins and allow-lists are variables, so
  a self-hosted server never calls draw.io's servers. The check
  `server-public` of `test/public-mirror` fails on a source that names one.
- **Production-only parts need their binding.** A part that only draw.io's
  production uses (such as the binding `LOG`, which takes the log lines)
  runs only when its binding or variable is set. Without it the worker
  logs to the console and keeps working. The auth core takes such parts as
  options of `createAuthWorker` and holds none of them.
- **No change of behaviour when a source moves here.** The tests of each
  worker (`test/proxy-worker`, `test/servlet-workers` for embed2,
  `test/auth-servers` for auth) pin what it answered before.

Each source documents its variables and bindings in its header.

**Self-hosting.** These sources are the code that draw.io's production
runs. The self-hosted server runs them on workerd with
[`../selfhost/config.capnp`](../selfhost/config.capnp), started by
[`../selfhost/entrypoint.sh`](../selfhost/entrypoint.sh) (`<NAME>_FILE`
for each variable of the config, `KEYSTORE_PASS` and `KEY_PASS`, such as a Docker
secret, then `workerd serve --verbose`
with [`../selfhost/tls.capnp`](../selfhost/tls.capnp), which adds https
on 8443 with the certificate of `DRAWIO_TLS_CERT_FILE` and
`DRAWIO_TLS_KEY_FILE`, of the Java image's keystore or one of its own, and
whose https requests trust the authorities of `DRAWIO_EXTRA_CA_CERTS`, such
as that of a self-managed GitLab, besides the system's),
which also serves the webapp's files (`static.mjs`), the
editor's `js/PreConfig.js` and `js/PostConfig.js` from the variables
(`preconfig.mjs`, which writes nothing and gets no secret) and sends each
path to its worker (`router.mjs`), with the variables of the Java image;
its header lists them. On SIGTERM (`docker stop`) workerd answers the
requests in progress and ends; it does not wait for `waitUntil`, so the
self-hosted path must not leave work there that has to finish (the workers
write their log lines to the console at once). The Docker image that runs it is not published yet. The
proxy, and embed2 for the URLs of `fetch=`, refuse an internal address in
the URL itself in any spelling (`readHosts`, `isInternalAddress`, the same
text in both and checked by `test/proxy-worker`), but rely on their
runtime's network to refuse the names of internal addresses and the
redirects to them (Cloudflare's network in production); do not
expose them under `wrangler dev` or any network that reaches private
addresses. The config runs them behind the network of
[`../selfhost/network.capnp`](../selfhost/network.capnp): workerd's
`allow = ["public"]` with a deny list for the ranges that workerd counts as
public but that can reach an internal network (NAT64, 6to4, `0.0.0.0/8` and
others), checked on workerd by `test/selfhost-network`. In front of it,
[`../selfhost/egress.mjs`](../selfhost/egress.mjs) checks the port and the
local names of the Java proxy on every request, redirects included. The
image's entrypoint adds the machine's own addresses to the network's deny
list at the start: those of its interfaces, and those of
`DRAWIO_PROXY_DENIED_ADDRESSES`, for a public address that it cannot see
(Docker's bridge network, NAT). embed2 reads its own site's files
(`DRAWIO_BASE_URL`) from the webapp, not over the network. The sign-ins
reach the token endpoints through a network of their own (`backends`),
which also allows private addresses, for a self-managed GitLab, but not
loopback or link-local ones or the metadata services of the clouds. The proxy answers 404 unless
`ENABLE_DRAWIO_PROXY` is `1`, as the Java proxy did. The entry of the auth
core for the image is [`../selfhost/auth.mjs`](../selfhost/auth.mjs), which
gives the core the image's `DRAWIO_*` variables under the core's names: it
keeps the states in the memory of the instance (`memoryStateStore` of the
core), as the Java servlets did: each lives 5 minutes and counts once, only
with its cookie, in the browser that started the sign-in. Several instances
need sticky sessions, or `DRAWIO_AUTH_STATE_STORE=cookie`, which keeps
nothing on the server (`cookieStateStore`: the cookie alone binds a state,
whose value is the SHA-256 of the random key in that cookie). With either
store the code is bound to the browser too: the random key is the PKCE
verifier (RFC 7636) of the sign-in, the app sends its challenge to Google,
Microsoft, GitHub or GitLab, and the code goes to the provider with the key
of the state's cookie, so a code that leaks before the browser redeems it
gives nobody else tokens. Not for GitHub Enterprise Server
(`GH_AUTH_SERVICE_URL`), which does not support PKCE.
The entry also answers under a sub-path (`https://example.com/drawio/google`):
the token cookies' path and the redirect URI keep it, and the app sends its
redirect path in the state, as it did for the Java servlets. A proxy that
rewrites paths must rewrite the cookies' paths too (nginx
`proxy_cookie_path /drawio/ /tools/drawio/;`).
`DRAWIO_USE_HTTP=1`, as for the Java servlets, serves a server on plain
http: the state cookies lose `__Host-`, no cookie is `Secure` or
`SameSite=None`, and the redirect URI is http. It is not secure, as it was
not with Java:
- anyone on the network can read the codes, the access tokens and the
  refresh tokens, which stay in their cookies for a year, and the PKCE
  verifiers in the state cookies, so PKCE does not protect a code there;
- any other host of the domain, any other port of the same host (cookies
  are not kept apart by port, so on localhost every local service) and
  anyone on the network can plant a state cookie, so a sign-in can end in
  their storage account, where the user's diagrams are then saved (login
  CSRF);
- do not set it behind TLS: the cookies it set stay without `Secure` for a
  year after it is turned off.
Without a store (the option `stateStore`) the core refuses every
sign-in.
