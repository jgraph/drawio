# The self-hosted draw.io server on workerd (the open-source runtime of
# Cloudflare Workers), in place of the Java servlets on Tomcat: the webapp's
# files and the endpoints that self-hosted installs use, run from the same
# worker sources as draw.io's production (../workers/).
#
#   entrypoint.sh [workerd serve --verbose config.capnp \
#     --directory-path webapp=/path/to/the/webapp]
#
# entrypoint.sh (next to this file) reads <NAME>_FILE into each variable
# below and sets DRAWIO_BASE_URL from DRAWIO_SERVER_URL (or the other way),
# then runs the command, by default workerd serve --verbose with tls.capnp
# (this config and https on 8443, with the certificate that it puts in
# place) or, where it has none, this config.
# --verbose: workerd prints the workers' console lines (their log, which has
# no other way out here) only with it. --directory-path: the directory of
# the webapp (the built src/main/webapp), if not the path below.
# --socket-addr http=<address>: another address than *:8080. network.capnp
# imports the deny list of /proxy and the fetch= files of /embed2.js
# (/denied.capnp) from the import path: for a workerd serve, with or without
# a command, entrypoint.sh puts the list of the start (with the server's own
# addresses) first in it and this folder last (-I). A start without
# entrypoint.sh needs -I <this folder> (network.capnp's list alone).
#
# The variables are those of the Java image (fromEnvironment below; unset
# is the default of each):
# - DRAWIO_SERVER_URL, DRAWIO_BASE_URL: the address of the server; the last
#   segment of its path is the context path (router.mjs). /embed2.js loads
#   the viewer of DRAWIO_BASE_URL, and without it the viewer next to itself,
#   where the page loaded it from; it reads the shapes and stencils from the
#   webapp either way (siteFiles below), and the files of fetch= only with
#   DRAWIO_BASE_URL.
# - DRAWIO_VIEWER_URL: the viewer script that /embed2.js loads, and that
#   embeds of the editor load.
# - DRAWIO_CSP_HEADER, DRAWIO_LIGHTBOX_URL, DRAWIO_APP_ICON_URL,
#   DRAWIO_CONFIG, DRAWIO_LANG, DRAWIO_GOOGLE_APP_ID,
#   DRAWIO_GOOGLE_VIEWER_APP_ID, DRAWIO_GITHUB_API_URL and the client IDs:
#   the editor's settings in js/PreConfig.js and js/PostConfig.js
#   (preconfig.mjs).
# - ENABLE_DRAWIO_PROXY: 1 serves /proxy (404 otherwise).
# - DRAWIO_PROXY_ALLOWED_PORTS: the ports that /proxy and the fetch= files of
#   /embed2.js may reach besides the default ones (egress.mjs; embed2 leaves
#   the ports of fetch= to egress.mjs, OUTBOUND_CHECKS_PORTS below).
# - ALLOW_INTERNAL_10_NET: 1 lets /proxy reach 10.0.0.0/8 too (network.capnp).
#   Not the fetch= files of /embed2.js, which reach public addresses only,
#   whatever it says (embed2Egress has no binding of it): /embed2.js answers
#   with a script that any page may include, so a file of the internal
#   network in it would be readable by every site.
# - DRAWIO_PROXY_DENIED_ADDRESSES (entrypoint.sh, not a binding): addresses
#   and networks that they never reach, besides the internal ones and the
#   server's own that it sees on its interfaces (network.capnp imports the
#   list that the entrypoint writes, /denied.capnp), such as the machine's
#   public address behind Docker's bridge network or NAT.
# - DRAWIO_GOOGLE_*, DRAWIO_MSGRAPH_*, DRAWIO_GITLAB_*, DRAWIO_GITHUB_*,
#   DRAWIO_AUTH_STATE_STORE, DRAWIO_USE_HTTP: the sign-ins (auth.mjs).
#
# Every worker has a network of its own (network.capnp): /proxy and the
# fetch= files reach only the public internet, through egress.mjs (/proxy
# 10.0.0.0/8 too with ALLOW_INTERNAL_10_NET); the
# sign-ins also the internal network, for a self-managed GitLab; the router,
# the static files and the editor's settings nothing. embed2 reads its own
# site's files from the static files, not over the network. Only the
# sign-ins get the secrets.
#
# The compatibility dates of proxy and embed2 are those of their production
# configs (test/selfhost-server checks it), so both runtimes run them alike.

using Workerd = import "/workerd/workerd.capnp";
using Net = import "network.capnp";

# Without https; tls.capnp is this config with the https socket on 8443
const config :Workerd.Config = (
  services = .services,
  sockets = [.httpSocket],
);

const httpSocket :Workerd.Socket = (name = "http", address = "*:8080", http = (), service = "router");

const services :List(Workerd.Service) = [
    (name = "router", worker = .router),
    (name = "static", worker = .static),
    (name = "preconfig", worker = .preconfig),
    (name = "webapp", disk = (path = "/usr/local/tomcat/webapps/draw", writable = false, allowDotfiles = false)),
    (name = "proxy", worker = .proxy),
    (name = "embed2", worker = .embed2),
    (name = "auth", worker = .auth),
    (name = "proxyEgress", worker = .proxyEgress),
    (name = "embed2Egress", worker = .embed2Egress),
    # Named internet, workerd's default way out, so that a worker without
    # one of its own still reaches only the public internet
    (name = "internet", network = Net.publicOnly),
    (name = "internet10", network = Net.publicAnd10Net),
    (name = "backends", network = Net.backends),
    (name = "nowhere", network = Net.nowhere),
];

const router :Workerd.Worker = (
  modules = [(name = "router.mjs", esModule = embed "router.mjs")],
  compatibilityDate = "2026-10-01",
  bindings = [
    (name = "STATIC", service = "static"),
    (name = "PROXY", service = "proxy"),
    (name = "EMBED2", service = "embed2"),
    (name = "AUTH", service = "auth"),
    (name = "PRECONFIG", service = "preconfig"),
    (name = "DRAWIO_SERVER_URL", fromEnvironment = "DRAWIO_SERVER_URL"),
    (name = "DRAWIO_BASE_URL", fromEnvironment = "DRAWIO_BASE_URL"),
  ],
  globalOutbound = "nowhere",
);

const static :Workerd.Worker = (
  modules = [(name = "static.mjs", esModule = embed "static.mjs")],
  compatibilityDate = "2026-10-01",
  bindings = [(name = "WEBAPP", service = "webapp")],
  globalOutbound = "nowhere",
);

# The editor's settings: every variable that PreConfig.js and PostConfig.js
# read, and no secret; the webapp for its own PostConfig.js
const preconfig :Workerd.Worker = (
  modules = [
    (name = "selfhost/preconfig.mjs", esModule = embed "preconfig.mjs"),
    (name = "selfhost/urls.mjs", esModule = embed "urls.mjs"),
  ],
  compatibilityDate = "2026-10-01",
  bindings = [
    (name = "WEBAPP", service = "webapp"),
    (name = "DRAWIO_SERVER_URL", fromEnvironment = "DRAWIO_SERVER_URL"),
    (name = "DRAWIO_BASE_URL", fromEnvironment = "DRAWIO_BASE_URL"),
    (name = "DRAWIO_CSP_HEADER", fromEnvironment = "DRAWIO_CSP_HEADER"),
    (name = "DRAWIO_VIEWER_URL", fromEnvironment = "DRAWIO_VIEWER_URL"),
    (name = "DRAWIO_LIGHTBOX_URL", fromEnvironment = "DRAWIO_LIGHTBOX_URL"),
    (name = "DRAWIO_APP_ICON_URL", fromEnvironment = "DRAWIO_APP_ICON_URL"),
    (name = "DRAWIO_CONFIG", fromEnvironment = "DRAWIO_CONFIG"),
    (name = "DRAWIO_LANG", fromEnvironment = "DRAWIO_LANG"),
    (name = "DRAWIO_GOOGLE_CLIENT_ID", fromEnvironment = "DRAWIO_GOOGLE_CLIENT_ID"),
    (name = "DRAWIO_GOOGLE_APP_ID", fromEnvironment = "DRAWIO_GOOGLE_APP_ID"),
    (name = "DRAWIO_GOOGLE_VIEWER_CLIENT_ID", fromEnvironment = "DRAWIO_GOOGLE_VIEWER_CLIENT_ID"),
    (name = "DRAWIO_GOOGLE_VIEWER_APP_ID", fromEnvironment = "DRAWIO_GOOGLE_VIEWER_APP_ID"),
    (name = "DRAWIO_MSGRAPH_CLIENT_ID", fromEnvironment = "DRAWIO_MSGRAPH_CLIENT_ID"),
    (name = "DRAWIO_MSGRAPH_TENANT_ID", fromEnvironment = "DRAWIO_MSGRAPH_TENANT_ID"),
    (name = "DRAWIO_GITLAB_ID", fromEnvironment = "DRAWIO_GITLAB_ID"),
    (name = "DRAWIO_GITLAB_URL", fromEnvironment = "DRAWIO_GITLAB_URL"),
    (name = "DRAWIO_GITHUB_ID", fromEnvironment = "DRAWIO_GITHUB_ID"),
    (name = "DRAWIO_GITHUB_URL", fromEnvironment = "DRAWIO_GITHUB_URL"),
    (name = "DRAWIO_GITHUB_API_URL", fromEnvironment = "DRAWIO_GITHUB_API_URL"),
  ],
  globalOutbound = "nowhere",
);

# ALLOW_INTERNAL_10_NET here too: the proxy refuses 10.x URLs itself
# without it (isInternalAddress), as its egress takes NET10 with it
const proxy :Workerd.Worker = (
  serviceWorkerScript = embed "../workers/proxy/proxy.js",
  compatibilityDate = "2022-07-12",
  bindings = [
    (name = "ENABLE_DRAWIO_PROXY", fromEnvironment = "ENABLE_DRAWIO_PROXY"),
    (name = "ALLOW_INTERNAL_10_NET", fromEnvironment = "ALLOW_INTERNAL_10_NET"),
  ],
  globalOutbound = "proxyEgress",
);

const embed2 :Workerd.Worker = (
  serviceWorkerScript = embed "../workers/embed2/embed2.js",
  compatibilityDate = "2022-07-12",
  bindings = [
    (name = "SITE_URL", fromEnvironment = "DRAWIO_BASE_URL"),
    (name = "FILES_URL", text = .siteFiles),
    (name = "VIEWER_URL", fromEnvironment = "DRAWIO_VIEWER_URL"),
    # embed2Egress checks the port of every request of fetch=, redirects
    # included, as for /proxy (DRAWIO_PROXY_ALLOWED_PORTS): embed2 leaves the
    # ports to it, where on Cloudflare it takes only the default ones
    (name = "OUTBOUND_CHECKS_PORTS", text = "1"),
  ],
  globalOutbound = "embed2Egress",
);

# Where embed2 reads the files of its site (FILES_URL): a name that no
# resolver answers (.invalid, RFC 6761), which embed2Egress maps onto the
# static files, so that /embed2.js reads the webapp also without
# DRAWIO_BASE_URL, as the Java EmbedServlet2 did
const siteFiles :Text = "http://site.invalid";

# The module names keep the folders of the repository, so that the entry's
# import of ../workers/auth/core.mjs resolves
const auth :Workerd.Worker = (
  modules = [
    (name = "selfhost/auth.mjs", esModule = embed "auth.mjs"),
    (name = "selfhost/urls.mjs", esModule = embed "urls.mjs"),
    (name = "workers/auth/core.mjs", esModule = embed "../workers/auth/core.mjs"),
  ],
  compatibilityDate = "2026-10-01",
  bindings = [
    (name = "DRAWIO_GOOGLE_CLIENT_ID", fromEnvironment = "DRAWIO_GOOGLE_CLIENT_ID"),
    (name = "DRAWIO_GOOGLE_CLIENT_SECRET", fromEnvironment = "DRAWIO_GOOGLE_CLIENT_SECRET"),
    (name = "DRAWIO_GOOGLE_VIEWER_CLIENT_ID", fromEnvironment = "DRAWIO_GOOGLE_VIEWER_CLIENT_ID"),
    (name = "DRAWIO_GOOGLE_VIEWER_CLIENT_SECRET", fromEnvironment = "DRAWIO_GOOGLE_VIEWER_CLIENT_SECRET"),
    (name = "DRAWIO_MSGRAPH_CLIENT_ID", fromEnvironment = "DRAWIO_MSGRAPH_CLIENT_ID"),
    (name = "DRAWIO_MSGRAPH_CLIENT_SECRET", fromEnvironment = "DRAWIO_MSGRAPH_CLIENT_SECRET"),
    (name = "DRAWIO_MSGRAPH_TENANT_ID", fromEnvironment = "DRAWIO_MSGRAPH_TENANT_ID"),
    (name = "DRAWIO_GITLAB_ID", fromEnvironment = "DRAWIO_GITLAB_ID"),
    (name = "DRAWIO_GITLAB_SECRET", fromEnvironment = "DRAWIO_GITLAB_SECRET"),
    (name = "DRAWIO_GITLAB_URL", fromEnvironment = "DRAWIO_GITLAB_URL"),
    (name = "DRAWIO_GITHUB_ID", fromEnvironment = "DRAWIO_GITHUB_ID"),
    (name = "DRAWIO_GITHUB_SECRET", fromEnvironment = "DRAWIO_GITHUB_SECRET"),
    (name = "DRAWIO_GITHUB_URL", fromEnvironment = "DRAWIO_GITHUB_URL"),
    (name = "DRAWIO_AUTH_STATE_STORE", fromEnvironment = "DRAWIO_AUTH_STATE_STORE"),
    (name = "DRAWIO_USE_HTTP", fromEnvironment = "DRAWIO_USE_HTTP"),
  ],
  globalOutbound = "backends",
);

# /proxy: NET, or NET10 (10.0.0.0/8 too) where ALLOW_INTERNAL_10_NET is 1
const proxyEgress :Workerd.Worker = (
  modules = [(name = "egress.mjs", esModule = embed "egress.mjs")],
  compatibilityDate = "2026-10-01",
  bindings = [
    (name = "NET", service = "internet"),
    (name = "NET10", service = "internet10"),
    (name = "ALLOW_INTERNAL_10_NET", fromEnvironment = "ALLOW_INTERNAL_10_NET"),
    (name = "DRAWIO_PROXY_ALLOWED_PORTS", fromEnvironment = "DRAWIO_PROXY_ALLOWED_PORTS"),
  ],
  globalOutbound = "nowhere",
);

# The fetch= files of /embed2.js: public addresses only (internet), with no
# NET10 and no ALLOW_INTERNAL_10_NET, so egress.mjs always takes NET. The
# script that /embed2.js answers is readable by any page that includes it,
# so 10.x is /proxy's alone (proxyEgress), which answers the editor.
const embed2Egress :Workerd.Worker = (
  modules = [(name = "egress.mjs", esModule = embed "egress.mjs")],
  compatibilityDate = "2026-10-01",
  bindings = [
    (name = "NET", service = "internet"),
    (name = "DRAWIO_PROXY_ALLOWED_PORTS", fromEnvironment = "DRAWIO_PROXY_ALLOWED_PORTS"),
    (name = "SITE", service = "static"),
    (name = "SITE_URL", fromEnvironment = "DRAWIO_BASE_URL"),
    (name = "FILES_URL", text = .siteFiles),
  ],
  globalOutbound = "nowhere",
);
