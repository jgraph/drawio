# The deny list of /proxy and the fetch= files of /embed2.js where
# DRAWIO_PROXY_DENIED_ADDRESSES names addresses but entrypoint.sh cannot
# write the list of the start (no folder in TMPDIR, a full one): every
# address, so that they reach nothing rather than the addresses that the
# variable names. entrypoint.sh puts this folder first in workerd's import
# path then (-I), as network.capnp imports /denied.capnp. 10.0.0.0/8 for
# publicAnd10Net (ALLOW_INTERNAL_10_NET, /proxy's network): workerd lets its
# allow entry outweigh the shorter 0.0.0.0/0.
const denied :List(Text) = [
  "0.0.0.0/0",
  "::/0",
  "10.0.0.0/8",
];
