#!/bin/bash
#
# Copyright (c) 2026, JGraph Ltd
#
# The entrypoint of the self-hosted server (config.capnp, next to this
# script): it prepares the variables, then runs the command it is given, by
# default
#
#   workerd serve --verbose <this folder>/config.capnp
#
# (--verbose: workerd prints the workers' console lines only with it).
#
# - <NAME>_FILE: each variable that config.capnp reads (its fromEnvironment
#   names) may come from a file instead, such as a Docker or Kubernetes
#   secret: DRAWIO_GITLAB_SECRET_FILE=/run/secrets/gitlab_secret, or
#   DRAWIO_CONFIG_FILE for the editor's configuration. The file wins over
#   the variable (with a notice). Its value is taken as it is, without the
#   line breaks at its end. A file that cannot be read leaves the variable
#   as it is (with a warning). <NAME>_FILE itself is not passed on.
# - DRAWIO_BASE_URL is DRAWIO_SERVER_URL without the slash at its end, and
#   DRAWIO_SERVER_URL is DRAWIO_BASE_URL with one, where only one of them is
#   set, as the Java image had them (/embed2.js needs DRAWIO_BASE_URL).
#
# It writes no file: the editor's settings (js/PreConfig.js and
# js/PostConfig.js) come from preconfig.mjs, so the webapp can be read-only
# and the server can run as any user. Its lines name variables, never
# values or paths.

HERE="$(cd "$(dirname "$0")" && pwd)"
CONFIG="${HERE}/config.capnp"
NL=$'\n'
CR=$'\r'

# The variables of the config, each from its file if <NAME>_FILE names one.
# The names are capitals, digits and _ only (the sed pattern), so taking
# their values by name runs nothing.
for name in $(sed -n 's/.*fromEnvironment = "\([A-Z][A-Z0-9_]*\)".*/\1/p' "${CONFIG}" | sort -u); do
    file_name="${name}_FILE"
    file="${!file_name:-}"

    if [ -z "${file}" ]; then
        continue
    fi

    unset "${file_name}"

    # The x keeps the line breaks at the end from the command substitution,
    # so that only those are taken off below. A file that cat cannot read
    # (also one that went away after the test) counts as unreadable.
    if [ -f "${file}" ] && [ -r "${file}" ] && value="$(cat -- "${file}" 2>/dev/null && printf x)"; then
        if [ -n "${!name:-}" ]; then
            echo "NOTICE: Both ${file_name} and ${name} are set, using ${file_name}."
        fi

        value="${value%x}"

        while [ "${value%"${NL}"}" != "${value}" ] || [ "${value%"${CR}"}" != "${value}" ]; do
            value="${value%?}"
        done

        export "${name}=${value}"
    else
        # Not the path: it may be the secret itself, set by mistake
        echo "WARNING: ${file_name} names no file that can be read, ignoring it."
    fi
done

# The address of the server with and without the slash at its end
if [ -n "${DRAWIO_SERVER_URL:-}" ]; then
    if [ -z "${DRAWIO_BASE_URL:-}" ]; then
        export DRAWIO_BASE_URL="${DRAWIO_SERVER_URL%/}"
    fi
elif [ -n "${DRAWIO_BASE_URL:-}" ]; then
    export DRAWIO_SERVER_URL="${DRAWIO_BASE_URL%/}/"
fi

if [ "$#" -eq 0 ]; then
    set -- workerd serve --verbose "${CONFIG}"
fi

exec "$@"
