# The network of the workers of the self-hosted image, which runs them on
# workerd (the open-source runtime of Cloudflare Workers): their way to the
# URLs that a page names (/proxy, the fetch= files of /embed2.js). The
# workers refuse an internal address in the URL itself (isInternalAddress),
# not the names of internal addresses or redirects to them. This network
# refuses the internal addresses below, as Cloudflare's network does for
# them in production (for its limits, see Limits).
#
# workerd checks the address of every connection, the addresses a hostname
# resolves to included (a hostname with none left behaves as if it did not
# exist), and each redirect is a new connection. So numeric forms of an
# address (2130706433, 0x7f.1), DNS names of internal addresses and DNS
# rebinding get nowhere.
#
# allow = ["public"] leaves out loopback, private (RFC 1918), shared (CGNAT,
# 100.64.0.0/10), link-local, unique-local (fc00::/7), multicast and
# broadcast addresses, and some special ones (192.0.0.0/24, Teredo, ORCHID).
# workerd counts a few more as public that the Java proxy refused or that
# can reach an internal network; deny takes them out (test/selfhost-network
# checks every entry against workerd):
# - 0.0.0.0/8 ("this network") and the reserved ::/8: IPv4-compatible
#   (::/96), IPv4-mapped (::ffff:0:0/96) and SIIT (::ffff:0:0:0/96) forms of
#   IPv4 addresses, which a translator on the network can reach
# - IPv6 forms that carry an IPv4 address to a translator or relay on the
#   network: 64:ff9b::/96 and 64:ff9b:1::/48 (NAT64), 2002::/16 and its
#   relays 192.88.99.0/24 (6to4), 2001::/32 (Teredo, also refused by allow)
# - 198.18.0.0/15 (benchmarking, used inside some networks), fec0::/10
#   (site-local, deprecated) and 5f00::/16 (SRv6 segment identifiers)
# - the documentation and discard ranges, which no public host has:
#   192.0.2.0/24, 198.51.100.0/24, 203.0.113.0/24, 2001:db8::/32,
#   3fff::/20 and 100::/63
#
# The addresses of the server itself: both networks take their deny list
# from /denied.capnp of workerd's import path (-I). The image's entrypoint
# (entrypoint.sh) writes one at the start with the list above and the
# machine's own addresses: those of its network interfaces as the server
# sees them, and those of DRAWIO_PROXY_DENIED_ADDRESSES. Without it,
# selfhost's own denied.capnp gives the list above alone.
#
# ALLOW_INTERNAL_10_NET of the Java image becomes the network
# publicAnd10Net: 10.0.0.0/8 too, nothing else internal, and not the
# machine's own 10.x addresses (Kubernetes, a cloud network), which the
# Java image reached. For /proxy only: the fetch= files of /embed2.js stay on
# publicOnly whatever it says (config.capnp), as the script that /embed2.js
# answers is readable by any page that includes it; the Java image read
# them from 10.x too. workerd lets a deny entry win only where its prefix
# is at least as long as that of the allow entry that matches, the bare
# length for IPv4 and IPv6 alike ("public" weighs 0). So a deny entry
# shorter than /8 does not refuse 10.x here (entrypoint.sh adds 10.0.0.0/8
# for one of DRAWIO_PROXY_DENIED_ADDRESSES that covers it), while ::/8 above
# ties with it and refuses ::ffff:10.x too. An IPv6 entry never matches an
# IPv4 address; an IPv4 entry also matches its IPv4-mapped form.
#
# Limits:
# - embed2 also reads the files of its own site (SITE_URL: stencils,
#   shapes) through its outbound. Behind this network alone, a site on an
#   internal address (localhost, a Docker or LAN host) is refused, so the
#   image's config (config.capnp) gives embed2's egress the binding SITE:
#   the site's URLs are read from the webapp's static files, and only the
#   rest goes through this network. The Java EmbedServlet2 read them from
#   its own webapp.
# - The network has no ports and no names. egress.mjs, the outbound of the
#   workers in front of it, checks both on every request, redirects
#   included: the default ports and DRAWIO_PROXY_ALLOWED_PORTS, and none of
#   Java's local names (.internal, .local, .arpa, localhost).
# - The machine's own public addresses are refused only where the server
#   sees them on its interfaces (the host's network; entrypoint.sh). Behind
#   Docker's bridge network, NAT or a load balancer the machine's public
#   address is hidden from it (DRAWIO_BASE_URL's addresses may be those of
#   a load balancer that other sites share, so they are not taken), and a
#   service that listens on all addresses and that only a firewall outside
#   the machine hides stays reachable through that address, unless
#   DRAWIO_PROXY_DENIED_ADDRESSES names it (the start says so in a NOTICE)
#   or an egress firewall blocks it. The machine's private addresses are
#   refused as any other.
# - Never add "local" or "unix" to allow: http://unix:<path>/ would then
#   reach a Unix socket of the machine.
#
# TLS: trustBrowserCas trusts the system's authorities: workerd has no list
# of its own, its BoringSSL reads the file of SSL_CERT_FILE (else
# /etc/ssl/cert.pem) and the hashed folder of SSL_CERT_DIR (else
# /etc/ssl/certs), so the image needs its system's authorities there.
# entrypoint.sh adds those of DRAWIO_EXTRA_CA_CERTS through SSL_CERT_FILE.
# Without tlsOptions workerd makes no https request.

using Workerd = import "/workerd/workerd.capnp";
using Denied = import "/denied.capnp";

const denied :List(Text) = [
  "0.0.0.0/8",
  "::/8",
  "64:ff9b::/96",
  "64:ff9b:1::/48",
  "2002::/16",
  "192.88.99.0/24",
  "2001::/32",
  "198.18.0.0/15",
  "fec0::/10",
  "5f00::/16",
  "192.0.2.0/24",
  "198.51.100.0/24",
  "203.0.113.0/24",
  "2001:db8::/32",
  "3fff::/20",
  "100::/63",
];

const publicOnly :Workerd.Network = (
  allow = ["public"],
  deny = Denied.denied,
  tlsOptions = (trustBrowserCas = true),
);

const publicAnd10Net :Workerd.Network = (
  allow = ["public", "10.0.0.0/8"],
  deny = Denied.denied,
  tlsOptions = (trustBrowserCas = true),
);

# The network of the sign-ins (auth.mjs): only the token endpoints of the
# providers, which the image's variables name, never a URL of a page (and
# the redirects they answer, which the sign-ins follow). A self-managed
# GitLab or GitHub Enterprise is often on the internal network (a Compose
# service, a host on the LAN), so private addresses are allowed here, as the
# Java servlets reached them. Not allowed: loopback (the server itself),
# link-local addresses, the metadata services of the clouds where "private"
# would let them through (AWS's fd00:ec2::254, Google Cloud's fd20:ce::254,
# Oracle Cloud's fd00:c1::a9fe:a9fe, Alibaba's 100.100.100.200; the others
# are link-local), and the entries of denied above, whose IPv4
# forms (::127.0.0.1, 64:ff9b::7f00:1) reach loopback or a translator.
const backends :Workerd.Network = (
  allow = ["public", "private"],
  deny = [
    "local",
    "169.254.0.0/16",
    "fe80::/10",
    "fd00:ec2::254/128",
    "fd20:ce::254/128",
    "fd00:c1::a9fe:a9fe/128",
    "100.100.100.200/32",
    "0.0.0.0/8",
    "::/8",
    "64:ff9b::/96",
    "64:ff9b:1::/48",
    "2002::/16",
    "192.88.99.0/24",
    "2001::/32",
    "198.18.0.0/15",
    "fec0::/10",
    "5f00::/16",
    "192.0.2.0/24",
    "198.51.100.0/24",
    "203.0.113.0/24",
    "2001:db8::/32",
    "3fff::/20",
    "100::/63",
  ],
  tlsOptions = (trustBrowserCas = true),
);

# The network of the workers that need none (the router and the static
# files): nothing.
const nowhere :Workerd.Network = (
  allow = [],
);
