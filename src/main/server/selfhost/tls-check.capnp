# Whether workerd loads the certificate of https and its key. entrypoint.sh
# asks it before the start:
#
#   workerd test tls-check.capnp -I <folder>
#
# with the folder of tls.capnp (<folder>/tls/key.pem and chain.pem). It ends
# with 0 where workerd loads them, else with another status; workerd serve
# with tls.capnp would stop at the start then, and http on 8080 with it. No
# socket: the certificate is that of a client here, which workerd loads at the
# start as it does that of a server, and nothing connects.

using Workerd = import "/workerd/workerd.capnp";

const config :Workerd.Config = (
  services = [
    (name = "check", worker = .check),
    (name = "certificate", external = (
      address = "127.0.0.1:9",
      https = (options = (), tlsOptions = (keypair = (
        privateKey = embed "/tls/key.pem",
        certificateChain = embed "/tls/chain.pem"))))),
    (name = "nowhere", network = (allow = [])),
  ],
);

# workerd test needs a test to run
const check :Workerd.Worker = (
  modules = [(name = "check.mjs", esModule = "export default { test() {} };")],
  compatibilityDate = "2026-10-01",
  globalOutbound = "nowhere",
);
