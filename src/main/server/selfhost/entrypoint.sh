#!/bin/bash
#
# Copyright (c) 2026, JGraph Ltd
#
# The entrypoint of the self-hosted server (config.capnp, next to this
# script): it prepares the variables, then runs the command it is given, by
# default
#
#   workerd serve --verbose <this folder>/config.capnp \
#     -I <the deny list's folder> -I <this folder>
#
# (--verbose: workerd prints the workers' console lines only with it; -I:
# network.capnp imports the deny list of /proxy from the import path).
#
# - <NAME>_FILE: each variable that config.capnp reads (its fromEnvironment
#   names), KEYSTORE_PASS and KEY_PASS, may come from a file instead, such as a
#   Docker or Kubernetes secret: DRAWIO_GITLAB_SECRET_FILE=/run/secrets/
#   gitlab_secret, or DRAWIO_CONFIG_FILE for the editor's configuration. The file wins over
#   the variable (with a notice). Its value is taken as it is, without the
#   line breaks at its end. A file that cannot be read leaves the variable
#   as it is (with a warning). <NAME>_FILE itself is not passed on.
# - DRAWIO_BASE_URL is DRAWIO_SERVER_URL without the slash at its end, and
#   DRAWIO_SERVER_URL is DRAWIO_BASE_URL with one, where only one of them is
#   set, as the Java image had them (the viewer of /embed2.js).
#
# - Without a command: https on 8443 (tls.capnp), as the Java image had it,
#   with the certificate of DRAWIO_TLS_CERT_FILE and DRAWIO_TLS_KEY_FILE
#   (PEM, such as fullchain.pem and privkey.pem of Let's Encrypt), else of
#   the Java image's PKCS12 keystore (DRAWIO_TLS_KEYSTORE, by default
#   /usr/local/tomcat/.keystore, with KEYSTORE_PASS, else KEY_PASS, which
#   the Java image's Tomcat opened it with), else one of its own
#   with the subject of PUBLIC_DNS, ORGANISATION_UNIT, ORGANISATION, CITY,
#   STATE and COUNTRY_CODE. It puts the certificate in a new folder of
#   TMPDIR that only the server can read. One that cannot be used, or no
#   openssl, leaves https off (and 8080 on, as the Java image's Tomcat did),
#   with a SEVERE line that says why (one PEM file alone, an unreadable one,
#   no key or certificate that openssl reads, a key of another type or of
#   another certificate, a certificate of X.509 version 1, one that workerd
#   does not load, a wrong password, a keystore of JKS), and one more
#   as the last line of the start: a health check of 8080 does not see it.
#   One that has expired is served, as Tomcat did, with a WARNING.
#   LETS_ENCRYPT_ENABLED=true asks Let's Encrypt for nothing (the Java
#   image's certbot never renewed), with a SEVERE line that says what to do.
# - Without a command: the https requests of the server (the sign-ins, /proxy,
#   the fetch= files of /embed2.js) trust the authorities of the file
#   DRAWIO_EXTRA_CA_CERTS (PEM, such as the root certificate of the internal
#   authority of a self-managed GitLab) besides the system's. A file that
#   openssl cannot read, or no openssl, leaves them out, with a SEVERE line.
#   They are trusted for every https request, the sign-ins of Google and
#   Microsoft included: an authority that signs only internal names (name
#   constraints) is best.
# - Without a command, and with a command of its own that is workerd serve:
#   /proxy and the fetch= files of /embed2.js refuse the addresses of the
#   server itself besides the internal ones (prepare_denied): those of its
#   network interfaces and of DRAWIO_PROXY_DENIED_ADDRESSES (addresses and
#   networks, CIDR, separated by commas, such as the machine's public
#   addresses where the server does not see them: Docker's bridge network,
#   NAT, or the one that DRAWIO_BASE_URL leads to). For workerd serve the
#   entrypoint puts the folder of that list first in the import path (-I)
#   and its own folder last, which network.capnp needs; it changes nothing
#   else of the command. Other commands run as they are.
#
# It ends with exec, so the command is the process that docker stop and
# Kubernetes send SIGTERM to (process 1 of the image). workerd then takes no
# new request, answers those in progress (until the platform's grace period
# ends: docker stop's -t, Kubernetes' terminationGracePeriodSeconds), closes
# idle connections and ends with 0. It does not wait for waitUntil: work
# that must finish does not go there (the workers write their log lines at
# once). As process 1 it ignores SIGINT (Ctrl-C of docker run), which the
# image needs an init for.
#
# It writes nothing into the webapp: the editor's settings (js/PreConfig.js
# and js/PostConfig.js) come from preconfig.mjs, so the webapp can be
# read-only and the server can run as any user. Its lines name variables,
# never values or paths.

HERE="$(cd "$(dirname "$0")" && pwd)"
CONFIG="${HERE}/config.capnp"
NL=$'\n'
CR=$'\r'

# The variables of the config and the keystore's passwords, each from its
# file if <NAME>_FILE names one. The names are capitals, digits and _ only
# (the sed pattern and the two literals), so taking their values by name
# runs nothing.
for name in $(sed -n 's/.*fromEnvironment = "\([A-Z][A-Z0-9_]*\)".*/\1/p' "${CONFIG}" | sort -u) KEYSTORE_PASS KEY_PASS; do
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

# The value of a part of the subject of openssl req -subj, with the
# characters that it reads as separators escaped
subject_value() {
    printf '%s' "$1" | sed 's/[\\/+]/\\&/g'
}

# Whether $1 is the private key of the certificate at the start of $2 (both
# PEM): the same public key
tls_pair() {
    local certificate key
    certificate="$(openssl x509 -in "$2" -noout -pubkey </dev/null 2>/dev/null)" &&
        key="$(openssl pkey -in "$1" -pubout </dev/null 2>/dev/null)" &&
        [ -n "${certificate}" ] && [ "${certificate}" = "${key}" ]
}

# Whether the key $1 (PEM) is of a type that workerd loads and browsers take:
# RSA, or EC on P-256 or P-384 (named). openssl reads others too (P-521,
# brainpool, RSA-PSS, DSA, explicit curves), which would stop workerd at the
# start; workerd loads Ed25519, which browsers do not take. The size of an RSA
# key is for tls_loads.
tls_key_type() {
    local objects
    objects="$(openssl pkey -in "$1" -pubout -outform DER </dev/null 2>/dev/null > "$1.der" &&
        openssl asn1parse -inform DER -in "$1.der" </dev/null 2>/dev/null)"
    rm -f -- "$1.der"

    case "${objects}" in
        *:rsaEncryption*)
            return 0 ;;
        *:id-ecPublicKey*)
            case "${objects}" in
                *:prime256v1*|*:secp384r1*)
                    return 0 ;;
            esac ;;
    esac

    return 1
}

# Whether the certificate at the start of $1 (PEM) is of X.509 version 3, the
# only one that workerd loads for https since 1.20261210.1 (openssl x509 -req
# without extensions wrote version 1 before OpenSSL 3.2). Those after it may
# be of version 1. The first line of that form is the version's: the names
# in the certificate come after it.
tls_version() {
    [ "$(openssl x509 -in "$1" -noout -text </dev/null 2>/dev/null |
        sed -n 's/^ *Version: \([0-9]*\).*/\1/p' | sed -n 1p)" = "3" ]
}

# Whether workerd itself loads the key and the certificates of the folder $1
# (tls-check.capnp): the checks before it say what is wrong where they can,
# and this one catches the rest (an RSA key of another size than 2048, 3072 or
# 4096 bits, such as 2560, or with the exponent 3; a critical extension that
# workerd does not know; what a later workerd refuses), which would stop the
# server, 8080 with it. Without the passwords of the keystore, as the server.
tls_loads() {
    (
        unset KEYSTORE_PASS KEY_PASS
        workerd test "${HERE}/tls-check.capnp" -I "$1" </dev/null >/dev/null 2>&1
    )
}

# Writes the key $1 and the certificates of $2 (PEM, the server's first) into
# the folder of tls.capnp ($3/tls) as openssl reads them: PKCS8, PEM blocks
# only (no byte order mark, no text between them). Fails for a key with a
# passphrase or of a type that workerd does not load, a block that openssl
# cannot read, a key that is not that of the first certificate, and a
# certificate that workerd does not load: workerd would not start with them,
# and 8080 not either. TLS_REASON says which step failed, for the line of
# tls_severe: key, certificate, long (tls_chain_length), type, pair, version
# or load. Tolerance: a full TMPDIR fails a step too, and shows as its reason.
TLS_REASON=""

tls_install() {
    if ! openssl pkey -in "$1" -passin pass: -out "$3/tls/key.pem" </dev/null >/dev/null 2>&1; then
        TLS_REASON="key"
    elif ! { openssl crl2pkcs7 -nocrl -certfile "$2" -out "$3/certificates.p7" </dev/null >/dev/null 2>&1 &&
        openssl pkcs7 -in "$3/certificates.p7" -print_certs -out "$3/certificates.pem" </dev/null >/dev/null 2>&1 &&
        sed -n '/^-----BEGIN CERTIFICATE-----$/,/^-----END CERTIFICATE-----$/p' "$3/certificates.pem" 2>/dev/null > "$3/tls/chain.pem"; }; then
        TLS_REASON="certificate"
    elif ! tls_chain_length "$3/tls/chain.pem"; then
        :
    elif ! tls_key_type "$3/tls/key.pem"; then
        TLS_REASON="type"
    elif ! tls_pair "$3/tls/key.pem" "$3/tls/chain.pem"; then
        TLS_REASON="pair"
    elif ! tls_version "$3/tls/chain.pem"; then
        TLS_REASON="version"
    elif ! tls_loads "$3"; then
        TLS_REASON="load"
    else
        return 0
    fi

    return 1
}

# Whether the chain $1 has 1 to 10 certificates (the server's and 9 more), as
# many as workerd takes: with more it stops at the start. Sets TLS_REASON to
# long otherwise (certificate for none). Never a shortened chain, which may
# lack the intermediate certificate that browsers need.
tls_chain_length() {
    local count
    count="$(grep -c '^-----BEGIN CERTIFICATE-----$' "$1")"

    if [ "${count}" -gt 10 ]; then
        TLS_REASON="long"
        return 1
    elif [ "${count}" -eq 0 ]; then
        TLS_REASON="certificate"
        return 1
    fi
}

# Says why the certificate of $1 cannot be used, as TLS_REASON has it: pem
# (DRAWIO_TLS_CERT_FILE and DRAWIO_TLS_KEY_FILE) or keystore (that of $2, for
# a keystore that no password opened, where TLS_REASON is empty: JKS or
# JCEKS, which the Java image's Tomcat read, by their first four bytes, else a
# wrong password). Names variables only.
tls_severe() {
    local key cert key_form="" cert_form="" magic
    local keystore="the keystore (DRAWIO_TLS_KEYSTORE, /usr/local/tomcat/.keystore by default)"

    if [ "$1" = "pem" ]; then
        key="DRAWIO_TLS_KEY_FILE"
        cert="DRAWIO_TLS_CERT_FILE"
        key_form=" (PEM, without a passphrase)"
        cert_form=" (PEM blocks of CERTIFICATE)"
    else
        key="${keystore}"
        cert="${keystore}"
    fi

    case "${TLS_REASON}" in
        long)
            echo "SEVERE: the certificate comes with more than 10 certificates (itself and its chain), more than the" \
                "server takes: give it with its intermediate certificates only. https is off." ;;
        key)
            echo "SEVERE: ${key} holds no private key that openssl reads${key_form}: https is off." ;;
        certificate)
            echo "SEVERE: ${cert} holds no certificate, or a block that openssl cannot read${cert_form}: https is off." ;;
        type)
            echo "SEVERE: the key of ${key} is of a type that the server does not load (it takes RSA with 2048," \
                "3072 or 4096 bits, or EC on P-256 or P-384): https is off." ;;
        version)
            echo "SEVERE: the certificate of ${cert} is of X.509 version 1 or 2, which the server does not load: make" \
                "or request one of version 3 (openssl req -x509, or openssl x509 -req with -extfile). https is off." ;;
        load)
            echo "SEVERE: the server does not load the certificate of ${cert} with its key: it takes keys of RSA with" \
                "2048, 3072 or 4096 bits, or of EC on P-256 or P-384, and no critical extension that it does not know." \
                "https is off." ;;
        pair)
            if [ "$1" = "pem" ]; then
                echo "SEVERE: the key of DRAWIO_TLS_KEY_FILE is not that of the certificate of DRAWIO_TLS_CERT_FILE (its" \
                    "first, before the chain): https is off."
            else
                echo "SEVERE: the key of ${keystore} is not that of its certificate: https is off."
            fi ;;
        *)
            if [ "$1" = "pem" ]; then
                echo "SEVERE: DRAWIO_TLS_CERT_FILE and DRAWIO_TLS_KEY_FILE cannot be used: https is off."
                return
            fi

            # stderr first: an error of the redirection would name the path
            magic="$(od -An -tx1 -N4 2>/dev/null < "$2" | tr -d ' \n')"

            case "${magic}" in
                feedfeed|cececece)
                    echo "SEVERE: ${keystore} is of Java's own type (JKS or JCEKS), which the server does not read:" \
                        "convert it with keytool -importkeystore -deststoretype pkcs12. https is off." ;;
                *)
                    echo "SEVERE: neither KEYSTORE_PASS nor KEY_PASS opens ${keystore}: a wrong password, or a file" \
                        "that is no PKCS12 keystore. https is off." ;;
            esac ;;
    esac
}

# A WARNING where the certificate that the folder $1 serves (the first of
# tls/chain.pem) has expired: it is served, as the Java image's Tomcat did,
# and browsers refuse it
tls_expired() {
    if ! openssl x509 -in "$1/tls/chain.pem" -noout -checkend 0 </dev/null >/dev/null 2>&1; then
        echo "WARNING: the certificate of https has expired, and browsers refuse it: renew it, then restart the server," \
            "which reads it at the start."
    fi
}

# Reads the PKCS12 keystore $1 with the password $2 into the folder $3 (as
# tls_install); $4 is an option of openssl pkcs12 (-legacy for the
# algorithms of Java's keytool before Java 12, which OpenSSL 3 needs)
tls_keystore() {
    DRAWIO_TLS_PASS="$2" openssl pkcs12 ${4:+"$4"} -in "$1" -passin env:DRAWIO_TLS_PASS -nocerts -nodes \
        -out "$3/keystore.key" </dev/null >/dev/null 2>&1 &&
        DRAWIO_TLS_PASS="$2" openssl pkcs12 ${4:+"$4"} -in "$1" -passin env:DRAWIO_TLS_PASS -clcerts -nokeys \
        -out "$3/keystore.pem" </dev/null >/dev/null 2>&1 &&
        DRAWIO_TLS_PASS="$2" openssl pkcs12 ${4:+"$4"} -in "$1" -passin env:DRAWIO_TLS_PASS -cacerts -nokeys \
        </dev/null 2>/dev/null >> "$3/keystore.pem" &&
        tls_install "$3/keystore.key" "$3/keystore.pem" "$3"
}

# The folder of this start (FOLDER), new in TMPDIR: the certificate of https
# (https/) and the authorities of DRAWIO_EXTRA_CA_CERTS. FOLDER stays empty
# where there is none, with a SEVERE line.
FOLDER=""

prepare_folder() {
    local tmp

    # An explicit path, so that no folder is read as an option
    tmp="${TMPDIR:-/tmp}"

    case "${tmp}" in
        /*) ;;
        *) tmp="./${tmp}" ;;
    esac

    # The folders of earlier starts (each held a key or authorities; workerd
    # read them when it started), but not one that
    # another start may still be filling: folders in TMPDIR only (never
    # TMPDIR itself, nor a file such as a mounted drawio-tls.key), with the
    # six characters of mktemp. The slash makes find enter a TMPDIR that is
    # a symbolic link (/tmp of macOS).
    find "${tmp%/}/" -mindepth 1 -maxdepth 1 -type d -name 'drawio-tls.??????' -user "$(id -u)" -mmin +1 \
        -exec rm -rf -- {} + 2>/dev/null

    # mktemp -d makes the folder 0700; umask 077 makes the files 0600. With
    # $1 (a command of its own) no line: only the deny list uses the folder,
    # and prepare_denied says what is lost.
    if ! FOLDER="$(mktemp -d "${tmp%/}/drawio-tls.XXXXXX" 2>/dev/null)"; then
        FOLDER=""

        if [ -z "${1:-}" ]; then
            echo "SEVERE: no folder in TMPDIR: https is off${DRAWIO_EXTRA_CA_CERTS:+, and the authorities of DRAWIO_EXTRA_CA_CERTS are not trusted}."
        fi
    fi
}

# The number of certificates that openssl reads in the PEM file $1: 0 for
# none, and for a file with a block that it cannot read
certificates() {
    openssl crl2pkcs7 -nocrl -certfile "$1" </dev/null 2>/dev/null | openssl pkcs7 -print_certs 2>/dev/null |
        grep -c '^-----BEGIN CERTIFICATE-----$'
}

# The authorities of DRAWIO_EXTRA_CA_CERTS besides the system's, for the
# https requests of workerd: it trusts the file of SSL_CERT_FILE instead of
# the system's file, so it gets one with both (AUTHORITIES). One block that
# workerd cannot read makes it trust no certificate of that file (measured
# on 1.20261006.1), so openssl takes the certificates out of the file (no
# byte order mark, no text or keys between them), and the file is refused
# with blocks that openssl cannot read, with TRUSTED CERTIFICATE blocks
# (their trust settings, such as a rejected purpose, would be lost on the
# way), with versions other than 1 to 3 (openssl reads 4, workerd does
# not), and with extensions on versions 1 and 2 and unique IDs on version 1,
# which only later versions have (openssl reads them, workerd does not,
# measured for extensions on 2). The file that results must hold all the certificates (a full
# TMPDIR cuts it short). Tolerance: other certificates that openssl reads
# and workerd's BoringSSL refuses would still make workerd drop the file;
# Debian's folder /etc/ssl/certs, which it also reads, stays.
AUTHORITIES=""

prepare_authorities() {
    local count expected file system text

    if [ -z "${DRAWIO_EXTRA_CA_CERTS:-}" ] || [ -z "${FOLDER}" ]; then
        return
    fi

    if ! command -v openssl >/dev/null 2>&1; then
        echo "SEVERE: openssl is missing, which reads DRAWIO_EXTRA_CA_CERTS: its authorities are not trusted."
        return
    fi

    if [ -f "${DRAWIO_EXTRA_CA_CERTS}" ] && [ -r "${DRAWIO_EXTRA_CA_CERTS}" ] &&
        ! grep -q 'BEGIN TRUSTED CERTIFICATE' -- "${DRAWIO_EXTRA_CA_CERTS}" &&
        openssl crl2pkcs7 -nocrl -certfile "${DRAWIO_EXTRA_CA_CERTS}" -out "${FOLDER}/extra.p7" </dev/null >/dev/null 2>&1 &&
        openssl pkcs7 -in "${FOLDER}/extra.p7" -print_certs -out "${FOLDER}/extra.pem" </dev/null >/dev/null 2>&1 &&
        count="$(grep -c '^-----BEGIN CERTIFICATE-----$' "${FOLDER}/extra.pem")" && [ "${count}" -gt 0 ] &&
        text="$(openssl pkcs7 -in "${FOLDER}/extra.p7" -print_certs -text -noout </dev/null 2>/dev/null)" &&
        printf '%s\n' "${text}" | awk -v count="${count}" '
            /^ *Version: / { seen++; version = $2; if (version !~ /^[123]$/) bad = 1 }
            /^ *X509v3 extensions:/ && version != 3 { bad = 1 }
            /^ *(Issuer|Subject) Unique ID/ && version == 1 { bad = 1 }
            END { exit (bad || seen != count) }'; then
        # The system's file: that of SSL_CERT_FILE, else the first of the
        # usual places (Alpine, macOS; Debian, Ubuntu; Red Hat; SUSE)
        system="${SSL_CERT_FILE:-}"

        if [ -z "${system}" ]; then
            for file in /etc/ssl/cert.pem /etc/ssl/certs/ca-certificates.crt /etc/pki/tls/certs/ca-bundle.crt /etc/ssl/ca-bundle.pem; do
                if [ -f "${file}" ]; then
                    system="${file}"
                    break
                fi
            done
        fi

        if [ -n "${system}" ] && [ -f "${system}" ] && [ -r "${system}" ]; then
            expected=$(($(certificates "${system}") + count))
        else
            system=""
            expected="${count}"
        fi

        # stderr first: an error of the redirection would name the path
        if {
            if [ -n "${system}" ]; then
                cat -- "${system}"
            fi

            echo
            sed -n '/^-----BEGIN CERTIFICATE-----$/,/^-----END CERTIFICATE-----$/p' "${FOLDER}/extra.pem"
        } 2>/dev/null >"${FOLDER}/authorities.pem" && [ "$(certificates "${FOLDER}/authorities.pem")" = "${expected}" ]; then
            AUTHORITIES="${FOLDER}/authorities.pem"
            export SSL_CERT_FILE="${AUTHORITIES}"

            if [ -n "${system}" ]; then
                echo "https requests trust the ${count} certificates of DRAWIO_EXTRA_CA_CERTS besides the system's authorities."
            else
                echo "WARNING: no file of the system's authorities (SSL_CERT_FILE, or the usual places): https requests" \
                    "trust the ${count} certificates of DRAWIO_EXTRA_CA_CERTS, and the system's folder of authorities" \
                    "where it has one."
            fi
        else
            rm -f -- "${FOLDER}/authorities.pem"
            echo "SEVERE: the system's authorities and those of DRAWIO_EXTRA_CA_CERTS cannot be put in one file" \
                "(TMPDIR is full, or the system's file has a block that openssl cannot read): DRAWIO_EXTRA_CA_CERTS is" \
                "not trusted."
        fi
    else
        echo "SEVERE: DRAWIO_EXTRA_CA_CERTS names no readable file with certificates (PEM blocks of CERTIFICATE;" \
            "versions 1 to 3, extensions only on 3), or TMPDIR is full: its authorities are not trusted."
    fi

    rm -f -- "${FOLDER}/extra.p7" "${FOLDER}/extra.pem"
}

# The certificate of https in a folder of its own (TLS_FOLDER, https/ of
# FOLDER, for -I of tls.capnp), from DRAWIO_TLS_CERT_FILE and
# DRAWIO_TLS_KEY_FILE, else the keystore of the Java image, else one of its
# own. TLS_FOLDER stays empty where https is off, a SEVERE line says why, and
# the folder is removed.
TLS_FOLDER=""

prepare_tls() {
    local folder

    if ! command -v openssl >/dev/null 2>&1; then
        echo "SEVERE: openssl is missing, which makes and checks the certificate: https is off."
        return
    fi

    if [ -z "${FOLDER}" ]; then
        return
    fi

    folder="${FOLDER}/https"

    if ! mkdir -m 700 "${folder}" "${folder}/tls" 2>/dev/null; then
        rm -rf -- "${folder}"
        echo "SEVERE: no folder for the certificate in TMPDIR: https is off."
        return
    fi

    if [ -n "${DRAWIO_TLS_CERT_FILE:-}" ] || [ -n "${DRAWIO_TLS_KEY_FILE:-}" ]; then
        if [ -z "${DRAWIO_TLS_KEY_FILE:-}" ]; then
            echo "SEVERE: DRAWIO_TLS_CERT_FILE is set without DRAWIO_TLS_KEY_FILE, its private key: https is off."
        elif [ -z "${DRAWIO_TLS_CERT_FILE:-}" ]; then
            echo "SEVERE: DRAWIO_TLS_KEY_FILE is set without DRAWIO_TLS_CERT_FILE, its certificate: https is off."
        elif [ ! -f "${DRAWIO_TLS_CERT_FILE}" ] || [ ! -r "${DRAWIO_TLS_CERT_FILE}" ]; then
            echo "SEVERE: DRAWIO_TLS_CERT_FILE names no file that can be read: https is off."
        elif [ ! -f "${DRAWIO_TLS_KEY_FILE}" ] || [ ! -r "${DRAWIO_TLS_KEY_FILE}" ]; then
            echo "SEVERE: DRAWIO_TLS_KEY_FILE names no file that can be read: https is off."
        elif tls_install "${DRAWIO_TLS_KEY_FILE}" "${DRAWIO_TLS_CERT_FILE}" "${folder}"; then
            echo "https on 8443 with the certificate of DRAWIO_TLS_CERT_FILE."
            TLS_FOLDER="${folder}"
            tls_expired "${folder}"
        else
            tls_severe pem
        fi
    elif [ -n "${DRAWIO_TLS_KEYSTORE:-}" ] && [ ! -f "${DRAWIO_TLS_KEYSTORE}" ]; then
        echo "SEVERE: DRAWIO_TLS_KEYSTORE names no file: https is off."
    elif [ -f "${DRAWIO_TLS_KEYSTORE:-/usr/local/tomcat/.keystore}" ] && [ ! -r "${DRAWIO_TLS_KEYSTORE:-/usr/local/tomcat/.keystore}" ]; then
        echo "SEVERE: the keystore (DRAWIO_TLS_KEYSTORE, /usr/local/tomcat/.keystore by default) cannot be read: https is off."
    elif [ -f "${DRAWIO_TLS_KEYSTORE:-/usr/local/tomcat/.keystore}" ]; then
        # KEYSTORE_PASS (or the Java image's default), else KEY_PASS: the
        # Java image's Tomcat opened the keystore with KEY_PASS, which was
        # KEYSTORE_PASS unless set. TLS_REASON stays empty where no password
        # opens it (tls_keystore sets it only through tls_install), else it
        # says why the last one that opened it failed.
        if tls_keystore "${DRAWIO_TLS_KEYSTORE:-/usr/local/tomcat/.keystore}" "${KEYSTORE_PASS:-V3ry1nS3cur3P4ssw0rd}" "${folder}" "" ||
            tls_keystore "${DRAWIO_TLS_KEYSTORE:-/usr/local/tomcat/.keystore}" "${KEYSTORE_PASS:-V3ry1nS3cur3P4ssw0rd}" "${folder}" "-legacy" ||
            { [ -n "${KEY_PASS:-}" ] && [ "${KEY_PASS}" != "${KEYSTORE_PASS:-V3ry1nS3cur3P4ssw0rd}" ] &&
                { tls_keystore "${DRAWIO_TLS_KEYSTORE:-/usr/local/tomcat/.keystore}" "${KEY_PASS}" "${folder}" "" ||
                    tls_keystore "${DRAWIO_TLS_KEYSTORE:-/usr/local/tomcat/.keystore}" "${KEY_PASS}" "${folder}" "-legacy"; }; }; then
            echo "https on 8443 with the certificate of the keystore."
            TLS_FOLDER="${folder}"
            tls_expired "${folder}"
        else
            tls_severe keystore "${DRAWIO_TLS_KEYSTORE:-/usr/local/tomcat/.keystore}"
        fi
    else
        if [ "${LETS_ENCRYPT_ENABLED:-false}" = "true" ]; then
            echo "SEVERE: LETS_ENCRYPT_ENABLED=true: this image asks Let's Encrypt for no certificate. Give it one with" \
                "DRAWIO_TLS_CERT_FILE and DRAWIO_TLS_KEY_FILE (such as fullchain.pem and privkey.pem of certbot), or" \
                "keep https in a proxy in front. Until then, a certificate of its own."
        fi

        # As the Java image's keytool made it: RSA 2048, 3600 days, the
        # subject in UTF-8 and in keytool's order, as X.500 has it, from the
        # country to the name (-subj gives the parts in the certificate's
        # order; keytool's -dname named them the other way round)
        if openssl req -x509 -utf8 -newkey rsa:2048 -nodes -days 3600 -keyout "${folder}/own.key" -out "${folder}/own.pem" -subj \
            "/C=$(subject_value "${COUNTRY_CODE:-FR}")/ST=$(subject_value "${STATE:-Paris}")/L=$(subject_value "${CITY:-Paris}")/O=$(subject_value "${ORGANISATION:-example inc}")/OU=$(subject_value "${ORGANISATION_UNIT:-Cloud Native Application}")/CN=$(subject_value "${PUBLIC_DNS:-draw.example.com}")" \
            </dev/null >/dev/null 2>&1 && tls_install "${folder}/own.key" "${folder}/own.pem" "${folder}"; then
            echo "https on 8443 with a certificate of its own for PUBLIC_DNS, which browsers do not trust."
            TLS_FOLDER="${folder}"
        elif [ "${TLS_REASON}" = "version" ] || [ "${TLS_REASON}" = "load" ]; then
            echo "SEVERE: the server does not load the certificate of its own, which openssl made: https is off."
        else
            echo "SEVERE: openssl makes no certificate of PUBLIC_DNS, ORGANISATION_UNIT, ORGANISATION, CITY, STATE and" \
                "COUNTRY_CODE (two letters): https is off."
        fi
    fi

    # Only the folder of tls.capnp stays, with key.pem and chain.pem; the
    # copies on the way are removed, and the whole folder where https is off
    if [ -n "${TLS_FOLDER}" ]; then
        rm -f -- "${folder}/keystore.key" "${folder}/keystore.pem" "${folder}/own.key" "${folder}/own.pem" \
            "${folder}/certificates.p7" "${folder}/certificates.pem"
    else
        rm -rf -- "${folder}"
    fi
}

# The deny list of /proxy and the fetch= files of /embed2.js (network.capnp):
# that of network.capnp (const denied) and the addresses of the server
# itself, in denied.capnp of a folder of its own (DENIED_FOLDER, denied/ of
# FOLDER), which goes before this folder in workerd's import path, so that
# network.capnp imports it instead of this folder's (network.capnp's list
# alone). The addresses of the server:
# - those of the machine's network interfaces as the server sees them
#   (hostname -I): an IPv4 address alone, an IPv6 address with its /64 (the
#   network of an interface, where Docker's IPv6 networks also put the
#   containers). Tolerance: where a provider shares one /64 among the
#   machines of several customers, their sites are refused over IPv6 too; a
#   name with IPv4 addresses as well is still reached over IPv4;
# - DRAWIO_PROXY_DENIED_ADDRESSES: addresses and networks (CIDR), separated
#   by commas (spaces and empty entries are ignored).
# Not DRAWIO_BASE_URL's addresses: they may be those of a load balancer, an
# ingress or a CDN that other sites share (an internal wiki behind the same
# ingress, which /proxy reaches with ALLOW_INTERNAL_10_NET; the fetch= files
# of /embed2.js never reach 10.x), which would then be refused too. Where
# the name leads to the machine itself, the variable names its address.
# workerd lets a deny entry win only where its prefix is at least as long as
# that of the allow entry that the address matches, the bare length for
# IPv4 and IPv6 alike ("public" weighs 0; measured on 1.20261006.1). An IPv6
# entry never matches an IPv4 address; an IPv4 entry also matches its
# IPv4-mapped form. So the 10.0.0.0/8 of publicAnd10Net (/proxy's network
# with ALLOW_INTERNAL_10_NET) outweighs a shorter entry such as 0.0.0.0/0:
# an entry of the variable shorter than /8 that covers 10.0.0.0/8 adds it
# (not counted in the line as one of the variable's), and the lists that
# deny everything have it.
# workerd stops at the start on an entry that it cannot read, so only those
# of deny_entry go in: words of hostname -I in other forms are left out. An
# entry of DRAWIO_PROXY_DENIED_ADDRESSES in another form, or a line of
# network.capnp's list in another form than '  "<entry>",' (or a comment),
# makes the list deny everything (/proxy and fetch= reach nothing until it
# is fixed), with a SEVERE line. Where the list cannot be written (no folder
# in TMPDIR, a full one), network.capnp's list alone applies (this
# folder's), or nothing is reached where DRAWIO_PROXY_DENIED_ADDRESSES names
# addresses (deny-all/ of this folder), with a SEVERE line. Where the
# interfaces show no public IPv4 address of the machine and the variable is
# not set, a NOTICE says what to do; a WARNING where hostname -I gives
# nothing. The lines name counts, tools and variables, never addresses. The
# folder is mktemp's (0700, of this user): another user can neither plant
# nor swap it, and one who runs as this user could change the server anyway.
DENIED_FOLDER=""
DENIED_ENTRIES=""
DENIED_COUNT=0
DENIED_TOTAL=0
DENIED_PUBLIC=""

# The entry of the deny list for the address $1, with the prefix $2 (IPv4) or
# $3 (IPv6) where $1 has none: printed, or a failure where workerd might not
# read it. IPv4 in four decimal parts without leading zeros; IPv6 in groups
# of 1 to 4 hexadecimal digits with at most one ::, without an IPv4 part or
# a zone; a prefix from 0 to 32 or 128 without leading zeros. The character
# lists are explicit, so that no locale widens a range.
deny_entry() {
    local address="${1%%/*}" prefix max left right part colons groups re
    local digit='[0123456789]' hex='[0123456789abcdefABCDEF]'
    local number="(0|[123456789]${digit}{0,2})"

    re="^${number}[.]${number}[.]${number}[.]${number}\$"

    if [[ "${address}" =~ ${re} ]]; then
        prefix="$2"
        max=32

        if [ "${BASH_REMATCH[1]}" -gt 255 ] || [ "${BASH_REMATCH[2]}" -gt 255 ] || [ "${BASH_REMATCH[3]}" -gt 255 ] ||
            [ "${BASH_REMATCH[4]}" -gt 255 ]; then
            return 1
        fi
    else
        prefix="$3"
        max=128
        re="^(${hex}{1,4}(:${hex}{1,4})*)?\$"

        case "${address}" in
            *::*::*)
                return 1 ;;
            *::*)
                left="${address%%::*}"
                right="${address#*::}"
                groups=0

                for part in "${left}" "${right}"; do
                    if ! [[ "${part}" =~ ${re} ]]; then
                        return 1
                    elif [ -n "${part}" ]; then
                        colons="${part//[!:]/}"
                        groups=$((groups + ${#colons} + 1))
                    fi
                done

                if [ "${groups}" -gt 7 ]; then
                    return 1
                fi ;;
            *)
                re="^${hex}{1,4}(:${hex}{1,4}){7}\$"

                if ! [[ "${address}" =~ ${re} ]]; then
                    return 1
                fi ;;
        esac
    fi

    if [ "${address}" != "$1" ]; then
        prefix="${1#*/}"
    fi

    re="^${number}\$"

    if ! [[ "${prefix}" =~ ${re} ]] || [ "${prefix}" -gt "${max}" ]; then
        return 1
    fi

    printf '%s/%s\n' "${address}" "${prefix}"
}

# Adds the entry $1 to DENIED_ENTRIES (one a line) unless it is there, and
# counts it in DENIED_COUNT
deny_add() {
    case "${NL}${DENIED_ENTRIES}" in
        *"${NL}$1${NL}"*)
            return ;;
    esac

    DENIED_ENTRIES="${DENIED_ENTRIES}$1${NL}"
    DENIED_COUNT=$((DENIED_COUNT + 1))
    DENIED_TOTAL=$((DENIED_TOTAL + 1))
}

# Whether the entry $1 (of deny_entry) is a public IPv4 address: not
# "this network", loopback, private, shared (100.64.0.0/10), link-local,
# 192.0.0.0/24, a documentation range, 6to4's relays, benchmarking
# (198.18.0.0/15, also the fake addresses of some proxies), multicast or
# reserved (224.0.0.0/3). Only for the NOTICE.
public_ipv4() {
    case "$1" in
        *:*|0.*|10.*|127.*|192.168.*|169.254.*|172.1[6789].*|172.2[0123456789].*|172.3[01].*)
            return 1 ;;
        100.6[456789].*|100.[789][0123456789].*|100.1[01][0123456789].*|100.12[01234567].*)
            return 1 ;;
        192.0.0.*|192.0.2.*|198.51.100.*|203.0.113.*|192.88.99.*|198.1[89].*)
            return 1 ;;
        22[456789].*|2[345][0123456789].*)
            return 1 ;;
    esac
}

# Adds 10.0.0.0/8 where the IPv4 entry $1 is shorter and covers it (see
# above), without counting it in DENIED_COUNT
deny_ten() {
    local first="${1%%.*}" prefix="${1#*/}" count="${DENIED_COUNT}"

    case "$1" in
        *:*)
            return ;;
    esac

    if [ "${prefix}" -lt 8 ] && [ $((first >> (8 - prefix))) -eq $((10 >> (8 - prefix))) ]; then
        deny_add "10.0.0.0/8"
        DENIED_COUNT="${count}"
    fi
}

# Without the list of this start ($1 says why): nothing reached where
# DRAWIO_PROXY_DENIED_ADDRESSES names addresses (deny-all/ of this folder),
# else network.capnp's list alone (this folder's), with a SEVERE line
deny_unwritten() {
    if [ -n "${DRAWIO_PROXY_DENIED_ADDRESSES//[[:space:],]/}" ]; then
        DENIED_FOLDER="${HERE}/deny-all"
        echo "SEVERE: the deny list cannot be written ($1): /proxy and the fetch= files of /embed2.js reach nothing, as" \
            "DRAWIO_PROXY_DENIED_ADDRESSES names addresses."
    else
        echo "SEVERE: the deny list cannot be written ($1): /proxy and the fetch= files of /embed2.js do not refuse the" \
            "addresses of this server."
    fi
}

# Text in small letters (sed, as the image has no other tool for it that
# macOS's bash 3 shares)
lower() {
    printf '%s' "$1" | sed 'y/ABCDEFGHIJKLMNOPQRSTUVWXYZ/abcdefghijklmnopqrstuvwxyz/'
}

prepare_denied() {
    local folder text word entry line last trimmed bad="" statics=0 machine=0 named=0 written=0 closed=""
    local -a words

    if [ -z "${FOLDER}" ]; then
        deny_unwritten "no folder in TMPDIR"
        return
    fi

    folder="${FOLDER}/denied"

    if ! mkdir -m 700 "${folder}" 2>/dev/null; then
        deny_unwritten "no folder in TMPDIR"
        return
    fi

    # network.capnp's list, each entry checked as the others: every line of
    # the block is an entry of the form below or a comment, else nothing is
    # reached (an entry left out would be reachable)
    text="$(sed -n '/^const denied :List(Text) = \[$/,/^];$/p' "${HERE}/network.capnp" 2>/dev/null)"

    while IFS= read -r line; do
        trimmed="${line#"${line%%[![:space:]]*}"}"

        case "${line}" in
            'const denied :List(Text) = [') ;;
            '];')
                closed=1 ;;
            '  "'*'",')
                word="${line#  \"}"
                word="${word%\",}"

                if entry="$(deny_entry "${word}" "" "")"; then
                    deny_add "${entry}"
                    statics=$((statics + 1))
                else
                    bad="network.capnp"
                fi ;;
            *)
                case "${trimmed}" in
                    ''|'#'*) ;;
                    *)
                        bad="network.capnp" ;;
                esac ;;
        esac
    done <<< "${text}"

    if [ "${statics}" -eq 0 ] || [ -z "${closed}" ]; then
        bad="network.capnp"
    fi

    # The machine's interfaces as this server sees them
    text="$(hostname -I </dev/null 2>/dev/null)" || text=""
    read -r -a words <<< "$(lower "${text//${NL}/ }")"
    DENIED_COUNT=0

    for word in "${words[@]}"; do
        case "${word}" in
            */*|*%*) ;;
            *)
                if entry="$(deny_entry "${word}" 32 64)"; then
                    deny_add "${entry}"

                    if public_ipv4 "${entry}"; then
                        DENIED_PUBLIC=1
                    fi
                fi ;;
        esac
    done

    machine="${DENIED_COUNT}"
    DENIED_COUNT=0

    if [ "${#words[@]}" -eq 0 ]; then
        echo "WARNING: hostname -I lists no address of this machine: /proxy and the fetch= files of /embed2.js do not" \
            "refuse the addresses of its interfaces."
    fi

    # DRAWIO_PROXY_DENIED_ADDRESSES: each entry, or nothing reached
    text="$(lower "${DRAWIO_PROXY_DENIED_ADDRESSES:-}")"
    IFS=, read -r -a words <<< "${text//[[:space:]]/}"

    for word in "${words[@]}"; do
        if [ -z "${word}" ]; then
            continue
        elif entry="$(deny_entry "${word}" 32 128)"; then
            deny_add "${entry}"
            deny_ten "${entry}"
        else
            bad="DRAWIO_PROXY_DENIED_ADDRESSES"
        fi
    done

    named="${DENIED_COUNT}"

    if [ -n "${bad}" ]; then
        DENIED_ENTRIES="0.0.0.0/0${NL}::/0${NL}10.0.0.0/8${NL}"
        DENIED_TOTAL=3
    fi

    # The file, checked whole: one cut short (a full TMPDIR) would stop
    # workerd at the start
    if {
        echo "# The deny list of /proxy and the fetch= files of /embed2.js, written by entrypoint.sh at the start"
        echo "const denied :List(Text) = ["

        while IFS= read -r entry; do
            if [ -n "${entry}" ]; then
                printf '  "%s",\n' "${entry}"
            fi
        done <<< "${DENIED_ENTRIES}"

        echo "];"
    } 2>/dev/null > "${folder}/denied.capnp"; then
        while IFS= read -r line; do
            case "${line}" in
                '  "'*)
                    written=$((written + 1)) ;;
            esac

            last="${line}"
        done < "${folder}/denied.capnp"
    fi

    if [ "${last}" = "];" ] && [ "${written}" -eq "${DENIED_TOTAL}" ]; then
        DENIED_FOLDER="${folder}"
    else
        rm -rf -- "${folder}" 2>/dev/null
        deny_unwritten "TMPDIR is full"
        return
    fi

    if [ "${bad}" = "network.capnp" ]; then
        echo "SEVERE: the deny list of network.capnp cannot be read: /proxy and the fetch= files of /embed2.js reach nothing."
    elif [ -n "${bad}" ]; then
        echo "SEVERE: DRAWIO_PROXY_DENIED_ADDRESSES has an entry that is no IPv4 or IPv6 address or network (CIDR, such as" \
            "192.0.2.0/24): /proxy and the fetch= files of /embed2.js reach nothing until it is fixed."
    else
        echo "/proxy and the fetch= files of /embed2.js refuse the addresses of this server: ${machine} of its network" \
            "interfaces and ${named} of DRAWIO_PROXY_DENIED_ADDRESSES."

        if [ -z "${DENIED_PUBLIC}" ] && [ "${named}" -eq 0 ]; then
            echo "NOTICE: this server sees no public IPv4 address of its machine on its interfaces (Docker's bridge" \
                "network, NAT). Where the machine has public addresses (such as the one that DRAWIO_BASE_URL leads to)," \
                "set DRAWIO_PROXY_DENIED_ADDRESSES to them, or block them in a firewall, so that /proxy and the fetch=" \
                "files of /embed2.js cannot reach the machine's services through them."
        fi
    fi
}

if [ "$#" -eq 0 ]; then
    UMASK="$(umask)"
    umask 077
    prepare_folder
    prepare_authorities
    prepare_tls
    prepare_denied
    umask "${UMASK}"

    if [ -n "${FOLDER}" ] && [ -z "${TLS_FOLDER}" ] && [ -z "${AUTHORITIES}" ] && [ "${DENIED_FOLDER}" != "${FOLDER}/denied" ]; then
        rm -rf -- "${FOLDER}"
    fi

    # https off (a SEVERE line above says why): once more as the last line
    # of the start, as nothing else shows it. The server runs on without it,
    # as the Java image's Tomcat did, and its health check probes 8080.
    if [ -z "${TLS_FOLDER}" ]; then
        echo "SEVERE: https is off (see above): nothing answers on 8443. http on 8080 runs on, so a health check of" \
            "8080, such as the image's HEALTHCHECK, still passes."
    fi

    if [ -n "${TLS_FOLDER}" ]; then
        set -- workerd serve --verbose "${HERE}/tls.capnp" -I "${TLS_FOLDER}"
    else
        set -- workerd serve --verbose "${CONFIG}"
    fi

    # The deny list of this start (or deny-all/) first, then this folder's
    # (network.capnp's list alone)
    if [ -n "${DENIED_FOLDER}" ]; then
        set -- "$@" -I "${DENIED_FOLDER}"
    fi

    set -- "$@" -I "${HERE}"

    # The keystore is read: its passwords need not reach workerd
    unset KEYSTORE_PASS KEY_PASS
elif [ "${1##*/}" = "workerd" ] && [ "${2:-}" = "serve" ]; then
    # A workerd serve of its own: the deny list of this start (or deny-all/)
    # first in the import path, before the command's own options, so that
    # network.capnp's import of /denied.capnp finds it and nothing shadows
    # it; this folder last, so that it shadows none of the command's own -I
    # folders (only the fallback of /denied.capnp). A command with -- before
    # its config gets this -I after the --, and workerd stops at the start
    # (loudly; give -I <this folder> before the -- yourself).
    UMASK="$(umask)"
    umask 077
    prepare_folder quiet
    prepare_denied
    umask "${UMASK}"

    if [ -n "${FOLDER}" ] && [ "${DENIED_FOLDER}" != "${FOLDER}/denied" ]; then
        rm -rf -- "${FOLDER}" 2>/dev/null
    fi

    COMMAND="$1"
    shift 2

    if [ -n "${DENIED_FOLDER}" ]; then
        set -- "${COMMAND}" serve -I "${DENIED_FOLDER}" "$@" -I "${HERE}"
    else
        set -- "${COMMAND}" serve "$@" -I "${HERE}"
    fi
fi

exec "$@"
