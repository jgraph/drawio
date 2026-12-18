# The deny list of /proxy and the fetch= files of /embed2.js (the networks
# publicOnly and publicAnd10Net of network.capnp), which network.capnp
# imports as /denied.capnp from workerd's import path (-I).
#
# This one is network.capnp's list alone. entrypoint.sh writes another with
# the addresses of the server itself added into a folder of its own, and puts
# that folder before this one in the import path of a workerd serve, so that
# workerd reads its list instead. A start without entrypoint.sh gives this
# folder:
#
#   workerd serve config.capnp -I <this folder>

using Net = import "network.capnp";

const denied :List(Text) = Net.denied;
