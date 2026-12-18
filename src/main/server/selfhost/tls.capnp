# The self-hosted server of config.capnp with https on 8443, as the Java
# image had it, for the same router and services. entrypoint.sh starts it
# when it has a certificate:
#
#   workerd serve --verbose tls.capnp -I <folder>
#
# where <folder>/tls holds key.pem (the private key) and chain.pem (the
# certificate and its chain), as PEM. -I makes the paths of embed below,
# which start with /, those of that folder: entrypoint.sh writes it at each
# start (the certificate of DRAWIO_TLS_CERT_FILE and DRAWIO_TLS_KEY_FILE, of
# the keystore, or one of its own), so the image itself stays read-only.
# --socket-addr https=<address>: another address than *:8443.

using Workerd = import "/workerd/workerd.capnp";
using Main = import "config.capnp";

const config :Workerd.Config = (
  services = Main.services,
  sockets = [
    Main.httpSocket,
    (name = "https", address = "*:8443", service = "router",
      https = (options = (), tlsOptions = (keypair = (
        privateKey = embed "/tls/key.pem",
        certificateChain = embed "/tls/chain.pem")))),
  ],
);
