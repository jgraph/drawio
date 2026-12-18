/**
 * From EmbedServlet.java,v 1.18 2014/01/31 22:27:07 gaudenz Exp $
 * Copyright (c) 2011-2024, JGraph Ltd
 *
 * Scripts that draw diagrams in other pages:
 * - /embed2.js, and /embed.js on hosts not in SERVLET_EMBED_HOSTS: the
 *   viewer loader. It adds the viewer (js/viewer-static.min.js), which draws
 *   the elements with a data-mxgraph attribute; s= adds stencils, fetch=
 *   files that the diagrams read.
 * - /embed.js on the hosts of SERVLET_EMBED_HOSTS: the script of the Java
 *   EmbedServlet, the old reader (js/reader.min.js and js/embed.min.js) that
 *   draws <div class="mxgraph"> elements with the diagram inside.
 * - /i/<id>: opens the picture i.imgur.com/<id>.png in the viewer.
 *
 * This source is public and runs unchanged on Cloudflare, where draw.io's
 * production configures it in a private wrangler.toml, and is to run on
 * workerd in the self-hosted image. It names no host of draw.io: hosts are
 * variables (test/public-mirror, check server-public).
 *
 * Variables:
 * - SITE_URL: the draw.io site whose files the scripts are built from
 *   (shapes, stencils, the reader) and whose editor /i/ opens, such as
 *   https://drawio.example.com or https://example.com/drawio: an http or
 *   https URL without user, password, query and fragment. Without it and
 *   FILES_URL every request answers 500, and without it /i/ does: the host
 *   of the request is never a default, as a client can send any host.
 * - FILES_URL: where the files of the site are read, if not from SITE_URL:
 *   a URL as SITE_URL that only this worker's runtime needs to reach (the
 *   self-hosted image reads its own webapp there). With it and without
 *   SITE_URL, the viewer loader adds the viewer that sits next to itself,
 *   as the page loaded it (document.currentScript), or none where that is
 *   no script element (OWN_VIEWER_LOADER), and reads no URL of fetch=: a
 *   server without SITE_URL is no open relay.
 * - VIEWER_URL: the viewer script that the viewer loader adds, an http or
 *   https URL without user and password. Default
 *   SITE_URL/js/viewer-static.min.js, or without SITE_URL
 *   js/viewer-static.min.js next to the viewer loader.
 * - SERVLET_EMBED_HOSTS: the hosts whose /embed.js is EmbedServlet's script,
 *   separated by spaces or commas; *.example.com is every subdomain of
 *   example.com. None without it.
 * - DEPLOY_URL: for EmbedServlet's script, the origin of the deploy that
 *   version.json of SITE_URL names, with {version} for its gaeVersionId (an
 *   http or https URL as SITE_URL; without {version} it is not used). The
 *   script is then built from that deploy's files, which never change, with
 *   its build time (built) as Last-Modified. Without it: the files of
 *   SITE_URL and no Last-Modified.
 * - CHANNEL_PREFIXES: host/path pairs, such as example.com/beta (the host
 *   without a port), whose path is dropped before the request is answered
 *   (a release channel served under a path of the site), separated by spaces
 *   or commas. None without it.
 * - EMBEDJS_LAST_MODIFIED: the Last-Modified of the viewer loader (the time
 *   of the deploy). Without it none, and no 304.
 * - OUTBOUND_CHECKS_PORTS: 1 where the runtime's outbound checks the port
 *   of every request, redirects included (the self-hosted image's
 *   egress.mjs, against DRAWIO_PROXY_ALLOWED_PORTS as for /proxy): fetch=
 *   then takes a URL with any port and leaves the port to it. Without it
 *   (Cloudflare), or with another value, fetch= takes only the default
 *   port of each scheme. Never set it on Cloudflare (wrangler.toml or the
 *   dashboard, which keep_vars keeps): its network checks no ports.
 *
 * SITE_URL, VIEWER_URL or DEPLOY_URL set to a URL that is not usable counts
 * as unset, and the console says so once per isolate. An entry of
 * SERVLET_EMBED_HOSTS or CHANNEL_PREFIXES that is not usable matches no
 * request.
 *
 * Private addresses: fetch= reads the URLs that a page names, and the check
 * below (sanitizeUrl) refuses only local names and ports (ports only
 * without OUTBOUND_CHECKS_PORTS). The runtime's network must refuse
 * loopback, private, link-local and other internal addresses, as
 * Cloudflare's does and workerd's default network (allow = ["public"])
 * does. Never run it where the network allows them, such as wrangler dev
 * (Miniflare allows private addresses). The self-hosted image runs it
 * behind src/main/server/selfhost/egress.mjs (ports and local names, on
 * every redirect too) and the network of network.capnp there
 * (test/selfhost-network), which also refuse a SITE_URL on an internal
 * address or port: the image must reach its own site another way (see the
 * Limits of network.capnp). A file whose request the network refuses
 * (its address, or a redirect's) or fails (a certificate that the runtime
 * does not trust, a connection that breaks) is left out, as a URL that
 * sanitizeUrl refuses: the script answers with the other files, and
 * nothing of the error reaches it (readCachedUrls).
 *
 * TODO
 * 
 * We could split the static part and the stencils into two separate requests
 * in order for multiple graphs in the pages to not load the static part
 * multiple times. This is only relevant if the embed arguments are different,
 * in which case there is a problem with parsin the graph model too soon, ie.
 * before certain stencils become available.
 * 
 * Easier solution is for the user to move the embed script to after the last
 * graph in the page and merge the stencil arguments.
 * 
 * Note: The static part is roundly 105K, the stencils are much smaller in size.
 * This means if the embed function is widely used, it will make sense to factor
 * out the static part because only stencils will change between pages.
 */

const SHAPES_PATH = '/shapes';
const STENCIL_PATH = '/stencils';
// The files of fetch= get at most this many characters of the script per
// request, as one-byte string literals (stringLiteral: escaping included, a
// control character or one beyond Latin-1 is six), counted as the bytes
// arrive; a file over the rest is left out with the URLs after it (the
// viewer reads them itself). Tolerances: the budget bounds one request, not
// the requests an isolate answers at once, and a script with stencils whose
// JavaScript has a character beyond Latin-1 (emoji, sysml) is two bytes per
// character, its files then twice the budget in memory
const MAX_SIZE = 20 * 1024 * 1024; // 20 MB
// The bytes that stringLiteral decodes at a time
const STRING_SLICE = 64 * 1024;
// At most this many different URLs of fetch= are read per request (the
// editor's HTML embeds name one), the first ones
const MAX_FETCH_URLS = 10;
// One deadline for all the files of fetch= in a request, as the budget of the
// Java EmbedServlet2 (Utils.HTTP_TOTAL_BUDGET): the answers of their servers,
// their redirects and their bodies. A file that is not read by then is left
// out with the URLs after it (the viewer reads them itself), as one over
// MAX_SIZE is. Until December 2026 there was none, so servers that answer
// slowly or trickle their bodies held a request open for as long as they
// liked, up to MAX_FETCH_URLS of them one after another.
const FETCH_DEADLINE = 120 * 1000; // 2 min
// The stencils of s=: at most this many names (each costs a request to the
// site) and a script of at most this many characters, else 400. A Worker
// has 128 MB, a script is built in memory and a Worker's answer is not
// cached at the edge, so a short query must not build a huge one. Tolerance:
// aws4, the largest stencil file (6.6 MB), with the reader is 8.3 MB; the
// viewer loader's own text and its fetch= files come on top of its stencils
const MAX_STENCIL_NAMES = 100;
const MAX_SCRIPT_SIZE = 16 * 1024 * 1024;
// One script with stencils that reads files of the site (EmbedServlet's,
// the viewer loader's when s= names stencils) is built at a time per
// isolate, and one EmbedServlet script without (its own slot, so a flood of
// long s= lists never holds it up): a build holds its script several times
// over (the files, the text, its UTF-8 bytes; 73 MB for a script of 14 MB in
// Node), so a few lists near MAX_SCRIPT_SIZE at once, or a dozen plain
// /embed.js (the reader alone is 1.7 MB), ran the isolate out of memory.
// The others poll every BUILD_POLL ms
// with a timer of their own (not a promise that another request resolves,
// which the Workers runtime may cancel as hung) and answer 503 after
// BUILD_WAIT ms. waitUntil lets a build end after its client is gone; one
// that has held its slot BUILD_EXPIRY ms no longer counts (tolerance: two
// builds of a slot overlap only then)
const BUILD_POLL = 25;
const BUILD_WAIT = 10 * 1000;
const BUILD_EXPIRY = 30 * 1000;
let buildSlots = {stencils: null, plain: null};
// EmbedServlet's script without stencils is the same for every request of a
// deploy: kept per isolate for the deploy that version.json names (never
// for the site's own files, which can change under it), with and without
// dev, so a plain /embed.js builds nothing once it is there
let plainScripts = null;
// The files of a deploy (DEPLOY_URL) never change: cached at the edge for a
// week, a missing one for an hour, a failure not at all (Cloudflare's cache
// options). A Worker's answer is not cached at the edge, so without this
// every /embed.js would read them from the deploy
const VERSION_FILE_INIT = {cf: {cacheEverything: true,
    cacheTtlByStatus: {'200-299': 604800, '404': 3600, '300-403': -1, '405-599': -1}}};
// version.json of the site is kept this long per isolate: every /embed.js
// needs it, and a promote shows within a minute
const SERVED_DEPLOY_TTL = 60 * 1000;
let servedDeployCache = null;

const libraries = {
    'mockup': [SHAPES_PATH + '/mockup/mxMockupButtons.js'],
    'arrows2': [SHAPES_PATH + '/mxArrows.js'],
    'bpmn': [SHAPES_PATH + '/bpmn/mxBpmnShape2.js',
						STENCIL_PATH + '/bpmn.xml'],
    'er': [SHAPES_PATH + '/er/mxER.js'],
    'ios': [SHAPES_PATH + '/mockup/mxMockupiOS.js'],
    'rackGeneral': [SHAPES_PATH + '/rack/mxRack.js',
						STENCIL_PATH + '/rack/general.xml'],
    'rackF5': [STENCIL_PATH + '/rack/f5.xml'],
    'lean_mapping': [SHAPES_PATH + '/mxLeanMap.js',
						STENCIL_PATH + '/lean_mapping.xml'],
    'basic': [SHAPES_PATH + '/mxBasic.js',
				STENCIL_PATH + '/basic.xml'],
    'ios7icons': [STENCIL_PATH + '/ios7/icons.xml'],
    'ios7ui': [SHAPES_PATH + '/ios7/mxIOS7Ui.js',
						STENCIL_PATH + '/ios7/misc.xml'],
    'android': [SHAPES_PATH + '/mxAndroid.js',
				STENCIL_PATH + 'electrical/transmission'],
    'electrical/transmission': [SHAPES_PATH + '/mxElectrical.js',
						STENCIL_PATH + '/electrical/transmission.xml'],
    'mockup/buttons': [SHAPES_PATH + '/mockup/mxMockupButtons.js'],
    'mockup/containers': [SHAPES_PATH + '/mockup/mxMockupContainers.js'],
    'mockup/forms': [SHAPES_PATH + '/mockup/mxMockupForms.js'],
    'mockup/graphics': [SHAPES_PATH + '/mockup/mxMockupGraphics.js',
						STENCIL_PATH + '/mockup/misc.xml'],
    'mockup/markup': [SHAPES_PATH + '/mockup/mxMockupMarkup.js'],
    'mockup/misc': [SHAPES_PATH + '/mockup/mxMockupMisc.js',
						STENCIL_PATH + '/mockup/misc.xml'],
    'mockup/navigation': [SHAPES_PATH + '/mockup/mxMockupNavigation.js',
						STENCIL_PATH + '/mockup/misc.xml'],
    'mockup/text': [SHAPES_PATH + '/mockup/mxMockupText.js'],
    'floorplan': [SHAPES_PATH + '/mxFloorplan.js',
						STENCIL_PATH + '/floorplan.xml'],
    'bootstrap': [SHAPES_PATH + '/mxBootstrap.js',
						STENCIL_PATH + '/bootstrap.xml'],
    'gmdl': [SHAPES_PATH + '/mxGmdl.js',
				STENCIL_PATH + '/gmdl.xml'],
    'cabinets': [SHAPES_PATH + '/mxCabinets.js',
				STENCIL_PATH + '/cabinets.xml'],
    'archimate': [SHAPES_PATH + '/mxArchiMate.js'],
    'archimate3': [SHAPES_PATH + '/mxArchiMate3.js'],
    'sysml': [SHAPES_PATH + '/mxSysML.js'],
    'eip': [SHAPES_PATH + '/mxEip.js',
				STENCIL_PATH + '/eip.xml'],
    'networks': [SHAPES_PATH + '/mxNetworks.js',
				STENCIL_PATH + '/networks.xml'],
    'aws3d': [SHAPES_PATH + '/mxAWS3D.js',
				STENCIL_PATH + '/aws3d.xml'],
    'pid2inst': [SHAPES_PATH + '/pid2/mxPidInstruments.js'],
    'pid2misc': [SHAPES_PATH + '/pid2/mxPidMisc.js',
						STENCIL_PATH + '/pid/misc.xml'],
    'pid2valves': [SHAPES_PATH + '/pid2/mxPidValves.js'],
    'pidFlowSensors': [STENCIL_PATH + '/pid/flow_sensors.xml'],
    'emoji': [SHAPES_PATH + '/emoji/mxEmoji.js']
};

// The stencil files of src/main/webapp/stencils (their paths without .xml):
// the only other names of s= that are read from /stencils/, so a name that
// is no file costs no request to the site (a fresh one each time passed
// its 1-hour 404 cache: up to 100 requests per /embed.js). A file added to
// the folder needs its name here (test/servlet-workers checks the list); it
// is served once the release's worker is deployed
const STENCIL_NAMES = new Set([
// STENCIL_NAMES begin
    'alibaba_cloud', 'android/android', 'arrows', 'atlassian', 'atlassian2', 'aws/compute',
    'aws/content_delivery', 'aws/database', 'aws/deployment_management', 'aws/groups',
    'aws/messaging', 'aws/misc', 'aws/networking', 'aws/non_service_specific',
    'aws/on_demand_workforce', 'aws/storage', 'aws2/administration_and_security', 'aws2/analytics',
    'aws2/app_services', 'aws2/compute_and_networking', 'aws2/database',
    'aws2/deployment_and_management', 'aws2/developer_tools', 'aws2/enterprise_applications',
    'aws2/game_development', 'aws2/internet_of_things', 'aws2/management_tools',
    'aws2/mobile_services', 'aws2/networking', 'aws2/non-service_specific',
    'aws2/on-demand_workforce', 'aws2/sdks', 'aws2/security_and_identity',
    'aws2/storage_and_content_delivery', 'aws3', 'aws3d', 'aws4', 'azure', 'basic', 'bootstrap',
    'bpmn', 'cabinets', 'cisco/buildings', 'cisco/computers_and_peripherals',
    'cisco/controllers_and_modules', 'cisco/directors', 'cisco/hubs_and_gateways', 'cisco/misc',
    'cisco/modems_and_phones', 'cisco/people', 'cisco/routers', 'cisco/security', 'cisco/servers',
    'cisco/storage', 'cisco/switches', 'cisco/wireless', 'cisco19', 'cisco_safe/architecture',
    'cisco_safe/business_icons', 'cisco_safe/capability', 'cisco_safe/design',
    'cisco_safe/iot_things_icons', 'cisco_safe/people_places_things_icons',
    'cisco_safe/security_icons', 'cisco_safe/technology_icons', 'cisco_safe/threat', 'citrix',
    'citrix2', 'cloudflare', 'eip', 'electrical/abstract', 'electrical/capacitors',
    'electrical/diodes', 'electrical/electro-mechanical', 'electrical/iec417',
    'electrical/iec_logic_gates', 'electrical/inductors', 'electrical/instruments',
    'electrical/logic_gates', 'electrical/miscellaneous', 'electrical/mosfets1',
    'electrical/mosfets2', 'electrical/op_amps', 'electrical/opto_electronics',
    'electrical/plc_ladder', 'electrical/power_semiconductors', 'electrical/radio',
    'electrical/resistors', 'electrical/rot_mech', 'electrical/signal_sources',
    'electrical/thermionic_devices', 'electrical/transistors', 'electrical/transmission',
    'electrical/waveforms', 'floorplan', 'flowchart', 'fluid_power', 'gcp/big_data', 'gcp/compute',
    'gcp/developer_tools', 'gcp/extras', 'gcp/identity_and_security', 'gcp/machine_learning',
    'gcp/management_tools', 'gcp/networking', 'gcp/product_cards', 'gcp/storage_databases', 'gcp2',
    'gcp3', 'gmdl', 'ibm', 'ibm_cloud', 'ios7/icons', 'ios7/misc', 'kubernetes', 'kubernetes2',
    'lean_mapping', 'mockup/advertising', 'mockup/calendars', 'mockup/carousel',
    'mockup/charts_and_tables', 'mockup/controls', 'mockup/form_elements',
    'mockup/menus_and_buttons', 'mockup/misc', 'mockup/tabs', 'mscae/cloud', 'mscae/deprecated',
    'mscae/enterprise', 'mscae/general', 'mscae/general_symbols', 'mscae/intune', 'mscae/oms',
    'mscae/opsmanager', 'mscae/other', 'mscae/system_center', 'mscae/vm', 'networks', 'networks2',
    'office/clouds', 'office/communications', 'office/concepts', 'office/databases',
    'office/devices', 'office/security', 'office/servers', 'office/services', 'office/sites',
    'office/users', 'openstack', 'pid/agitators', 'pid/apparatus_elements', 'pid/centrifuges',
    'pid/compressors', 'pid/compressors_iso', 'pid/crushers_grinding', 'pid/driers', 'pid/engines',
    'pid/feeders', 'pid/filters', 'pid/fittings', 'pid/flow_sensors', 'pid/heat_exchangers',
    'pid/instruments', 'pid/misc', 'pid/mixers', 'pid/piping', 'pid/pumps', 'pid/pumps_din',
    'pid/pumps_iso', 'pid/separators', 'pid/shaping_machines', 'pid/valves', 'pid/vessels',
    'rack/apc', 'rack/cisco', 'rack/dell', 'rack/f5', 'rack/general', 'rack/hp',
    'rack/hpe_aruba/gateways_controllers', 'rack/hpe_aruba/security', 'rack/hpe_aruba/switches',
    'rack/ibm', 'rack/oracle', 'salesforce', 'signs/animals', 'signs/food', 'signs/healthcare',
    'signs/nature', 'signs/people', 'signs/safety', 'signs/science', 'signs/sports', 'signs/tech',
    'signs/transportation', 'signs/travel', 'sitemap', 'veeam/2d', 'veeam/3d', 'veeam/veeam',
    'veeam/veeam2', 'vvd', 'webicons', 'weblogos'
// STENCIL_NAMES end
]);

addEventListener('fetch', event => 
{
	event.respondWith(handleRequest(event.request, event))
})

/**
 * Respond to the request
 * @param {Request} request
 * @param {FetchEvent} event
 */
async function handleRequest(request, event)
{
    try
    {
        let config = getConfig();

        if (config.files == null)
        {
            return new Response(null,
                {
                    status: 500,
                    statusText: 'Internal Server Error'
                });
        }

        let url = new URL(request.url);
        let params = url.searchParams;
        let pathname = url.pathname;

        // A release channel under a path of the site (CHANNEL_PREFIXES) gets
        // the same answers: the scripts of the deploy that SITE_URL serves,
        // not of the channel's
        for (let i = 0; i < config.prefixes.length; i++)
        {
            let prefix = config.prefixes[i];

            if (url.hostname == prefix.host && pathname.startsWith(prefix.path + '/'))
            {
                pathname = pathname.substring(prefix.path.length);
                break;
            }
        }

        if (pathname.startsWith('/i/'))
        {
            return imgurRedirect(request, url, config);
        }
        else if (pathname == '/embed.js' && isServletEmbedHost(url.hostname, config))
        {
            return await servletEmbed(request, url, event, config);
        }
        else if (url.search == '?stats')
        {
            return writeStats(config);
        }
        else
        {
            // Checks or sets last modified date of delivered content.
            // Date comparison not needed. Only return 304 if
            // delivered by this servlet instance.
            const modSince = request.headers.get('If-Modified-Since');

            if (modSince != null && config.lastModified != null && modSince == config.lastModified
                    && params.get('fetch') == null)
            {
                return new Response(null, 
                    {
                        status: 304, // Not Modified
                        statusText: 'Not Modified'
                    });
            }
            else
            {
                return await writeEmbedResponse(params, event, config);
            }
        }
    }
    catch (e)
    {
        return new Response(null, 
            {
                status: 400, // Bad Request
                statusText: 'Bad Request'
            });
    }
}

// The variables already named in a console line (once per isolate)
let configWarned = {};

/**
 * The variables (see the header): {site, files (FILES_URL, else the site),
 * viewer, servletHosts, deployUrl, prefixes, lastModified}, null or an empty
 * list when unset. A URL that is not usable counts as unset, with one
 * console line per isolate.
 */
function getConfig()
{
    // Unset variables are undeclared globals: typeof reads them safely
    let text = function(value)
    {
        return (typeof value === 'string' && value.trim().length > 0) ? value.trim() : null;
    };
    let list = function(value)
    {
        return (text(value) != null) ? value.split(/[\s,]+/).filter(function(item)
        {
            return item.length > 0;
        }) : [];
    };
    let warn = function(name, message)
    {
        if (!configWarned[name])
        {
            configWarned[name] = true;
            console.error('embed2: ' + name + ' ' + message);
        }
    };
    // value as an http or https URL without user and password (and, unless
    // query is true, without query and fragment), or null
    let httpUrl = function(value, query)
    {
        try
        {
            let url = new URL(value);

            return ((url.protocol == 'http:' || url.protocol == 'https:') && url.username == '' &&
                url.password == '' && (query || (url.search == '' && url.hash == ''))) ? url : null;
        }
        catch (e)
        {
            return null;
        }
    };

    // The origin and path of an http or https URL without user, password,
    // query and fragment, without the trailing /, else null
    let siteOf = function(value)
    {
        let url = (value != null) ? httpUrl(value, false) : null;

        return (url != null) ? (url.origin + url.pathname).replace(/\/+$/, '') : null;
    };
    let siteText = text((typeof SITE_URL !== 'undefined') ? SITE_URL : null);
    let site = siteOf(siteText);
    let filesText = text((typeof FILES_URL !== 'undefined') ? FILES_URL : null);
    let files = siteOf(filesText);

    if (filesText != null && files == null)
    {
        warn('FILES_URL', 'is not an http or https URL without user, password, query and fragment; ' +
            'reading the files from SITE_URL');
    }

    files = (files != null) ? files : site;

    // Unset is no mistake where FILES_URL is set (the self-hosted image
    // without DRAWIO_BASE_URL)
    if (site == null && (siteText != null || files == null))
    {
        warn('SITE_URL', 'is not set to an http or https URL without user, password, query and fragment; ' +
            ((files == null) ? 'every request answers 500' : '/i/ answers 500'));
    }

    let viewer = text((typeof VIEWER_URL !== 'undefined') ? VIEWER_URL : null);

    if (viewer != null)
    {
        let viewerUrl = httpUrl(viewer, true);

        if (viewerUrl == null)
        {
            warn('VIEWER_URL', 'is not an http or https URL without user and password; using SITE_URL/js/viewer-static.min.js ' +
                '(without SITE_URL the viewer next to the loader)');
        }

        viewer = (viewerUrl != null) ? viewerUrl.href : null;
    }

    let deployUrl = text((typeof DEPLOY_URL !== 'undefined') ? DEPLOY_URL : null);

    if (deployUrl != null)
    {
        deployUrl = deployUrl.replace(/\/+$/, '');

        // Each version its own origin, so the files of one version are never
        // kept for another. A bare ? or # is no query or fragment to the URL
        // parser, but the file paths would follow it
        if (deployUrl.indexOf('{version}') < 0 || /[?#]/.test(deployUrl) ||
            httpUrl(deployUrl.split('{version}').join('0-0-0'), false) == null)
        {
            warn('DEPLOY_URL', 'is not an http or https URL with {version} and without user, password, query and ' +
                'fragment; using the files of SITE_URL');
            deployUrl = null;
        }
    }

    let prefixes = list((typeof CHANNEL_PREFIXES !== 'undefined') ? CHANNEL_PREFIXES : null);

    return {
        site: site,
        files: files,
        // null: next to the viewer loader (createEmbedJavaScript)
        viewer: (viewer != null) ? viewer : ((site != null) ? site + '/js/viewer-static.min.js' : null),
        servletHosts: list((typeof SERVLET_EMBED_HOSTS !== 'undefined') ? SERVLET_EMBED_HOSTS : null)
            .map(function(host) { return host.toLowerCase(); }),
        deployUrl: deployUrl,
        // host/path, the path without its trailing /
        prefixes: prefixes.filter(function(item)
        {
            return item.indexOf('/') > 0;
        }).map(function(item)
        {
            let slash = item.indexOf('/');

            return {host: item.substring(0, slash).toLowerCase(),
                path: item.substring(slash).replace(/\/+$/, '')};
        }).filter(function(prefix)
        {
            return prefix.path.length > 0;
        }),
        lastModified: text((typeof EMBEDJS_LAST_MODIFIED !== 'undefined') ? EMBEDJS_LAST_MODIFIED : null),
        // 1 (trimmed, as text() reads every variable): any other value keeps
        // the check of the ports here
        outboundChecksPorts: text((typeof OUTBOUND_CHECKS_PORTS !== 'undefined') ? OUTBOUND_CHECKS_PORTS : null) == '1'
    };
}

/**
 * value as a JavaScript string literal in single quotes
 */
function jsString(value)
{
    return '\'' + value.replace(/[\\'\n\r\u2028\u2029]/g, function(c)
    {
        return (c == '\\' || c == '\'') ? '\\' + c : '\\u' + ('000' + c.charCodeAt(0).toString(16)).slice(-4);
    }) + '\'';
}

async function writeEmbedResponse(params, event, config)
{
    // The files of fetch= first, before the build slot: a server that
    // answers slowly or never must not hold up every build with stencils. A
    // request without s= (the editor's HTML embeds) never waits. Only with
    // SITE_URL: a server without it (FILES_URL alone) relays no URL
    let setCachedUrls = await readCachedUrls((config.site != null) ? params.getAll('fetch') : null,
        config.outboundChecksPorts);
    let sparam = params.get('s');
    let build = async function()
    {
        let headers = {
            'Content-Type': 'application/javascript; charset=UTF-8'
        };

        if (config.lastModified != null)
        {
            headers['Last-Modified'] = config.lastModified;
        }

        let script = await createEmbedJavaScript(sparam, setCachedUrls, config);

        // A stencil file that failed to load: no cache keeps the answer
        if (params.get('fetch') != null || script.incomplete)
        {
            headers['Cache-Control'] = 'no-store';
        }

        return new Response(script.text,
            {
                status: 200,
                headers: headers
            });
    };

    return (sparam != null && sparam.length > 0) ? withBuildSlot(event, 'stencils', build) : build();
}

async function createEmbedJavaScript(sparam, setCachedUrls, config)
{
    let stencils = await collectStencils(sparam, function(file, xmlContent)
    {
        return readFile(config.files + file, xmlContent);
    }, false, 0);
    let result = stencils.result, js = stencils.js;

    // Installs a callback to load the stencils after the viewer was injected
    return {incomplete: stencils.incomplete, text: 'window.onDrawioViewerLoad = function() {' + setCachedUrls
            + 'mxStencilRegistry.parseStencilSets(' + result
            + ');' + js + 'GraphViewer.processElements(); };'
            + ((config.viewer == null) ? OWN_VIEWER_LOADER :
            'var t = document.getElementsByTagName(\'script\');'
            + 'if (t != null && t.length > 0) {'
            + 'var script = document.createElement(\'script\');'
            + 'script.type = \'text/javascript\';script.src = '
            + jsString(config.viewer) + ';'
            + 't[0].parentNode.appendChild(script);}')};
}

/**
 * Adds the viewer next to the viewer loader (no VIEWER_URL and no SITE_URL):
 * js/viewer-static.min.js in the folder of the address that the page loaded
 * the loader from (the context path included), as the src attribute of
 * document.currentScript names it while the loader runs. Not the host of
 * the request, which a client sends as it likes.
 *
 * Fails closed, adding no viewer:
 * - where the current script is no script element: a page that renders
 *   <img name="currentScript"> (DOM clobbering, as webpack's
 *   CVE-2024-43788) would choose the viewer's address;
 * - where there is no current script (the loader's text inline in the
 *   page, or loaded as a module): a path relative to the page would follow
 *   its <base href>;
 * - where the src attribute is no absolute http or https URL (new URL
 *   without a base throws for any other, and parses an absolute one as the
 *   fetch of the loader did). The script's src property resolves a
 *   relative attribute against the <base href> of the moment, which a page
 *   that renders user HTML may get after the tag (a deferred or async
 *   script). Tolerance: a page that names the loader with a relative or
 *   protocol-relative src gets no viewer, and needs DRAWIO_BASE_URL or
 *   DRAWIO_VIEWER_URL.
 * Without a viewer it says so in the page's console (nothing goes to the
 * server).
 */
const OWN_VIEWER_LOADER = '(function(c){var a=false;try{if(typeof HTMLScriptElement!=\'undefined\'&&' +
    'c instanceof HTMLScriptElement){var u=new URL(String(c.getAttribute(\'src\')));' +
    'if(u.protocol==\'http:\'||u.protocol==\'https:\'){var t=document.getElementsByTagName(\'script\');' +
    'if(t!=null&&t.length>0){var e=document.createElement(\'script\');e.type=\'text/javascript\';' +
    'e.src=new URL(\'js/viewer-static.min.js\',u).href;t[0].parentNode.appendChild(e);a=true;}}}}catch(x){}' +
    'if(!a&&typeof console!=\'undefined\'&&console.warn){console.warn(\'draw.io: embed2.js adds no viewer: ' +
    'load it with an absolute http or https src, or set DRAWIO_BASE_URL or DRAWIO_VIEWER_URL on its server\');}' +
    '})(document.currentScript);';

/**
 * The files of fetch= for the viewer loader, as statements that put them in
 * GraphViewer.cachedUrls. The viewer reads a URL that is left out itself.
 * Left out: a URL that sanitizeUrl refuses (with anyPort, one with a port
 * is not refused for it: the outbound checks the ports), an error answer,
 * and a request that fails (the network refuses the address of the URL or
 * of a redirect, the runtime does not trust the certificate, the connection
 * breaks); the URLs after it are read. Left out with the URLs after it: a
 * file over the rest of MAX_SIZE, and the files not read by FETCH_DEADLINE.
 * Every URL that is requested counts towards MAX_FETCH_URLS, one that fails
 * too, and the bytes of a body that breaks count towards MAX_SIZE.
 */
async function readCachedUrls(urls, anyPort)
{
    let setCachedUrls = '';

    if (urls != null)
    {
        let completed = new Set();
        let sizeLimit = MAX_SIZE;
        let signal = null;

        for (let i = 0; i < urls.length && completed.size < MAX_FETCH_URLS; i++)
        {
            // Checks if URL already fetched to avoid duplicates
            if (!completed.has(urls[i]) && sanitizeUrl(urls[i], anyPort))
            {
                completed.add(urls[i]);
                signal = signal || AbortSignal.timeout(FETCH_DEADLINE);
                let response = null, bytes = null;
                let received = {size: 0};

                try
                {
                    response = await fetch(urls[i], {signal: signal});

                    // A body that is not read is cancelled, so that it holds
                    // no connection until the deadline
                    if (!response.ok)
                    {
                        cancelBody(response);
                        continue;
                    }

                    let contentLength = response.headers.get('content-length');

                    // If content length is available, use it to enforce maximum size
                    if (contentLength != null && parseInt(contentLength) > sizeLimit)
                    {
                        cancelBody(response);
                        break;
                    }

                    bytes = await readBytes(response, sizeLimit, received);
                }
                catch (e)
                {
                    // Past the deadline: this file and the ones after it are
                    // left out
                    if (signal.aborted)
                    {
                        break;
                    }

                    // Any other error fails this file alone (D9 (b); until
                    // December 2026 it failed the whole script with 400, and
                    // no diagram of the page showed). Neither the script nor
                    // the log gets anything of the error: its message may
                    // name an internal address. The bytes of a body that
                    // broke count towards MAX_SIZE as if they had been read,
                    // else ten bodies that break just under it read ten
                    // times MAX_SIZE
                    sizeLimit -= received.size;
                    continue;
                }

                let literal = (bytes != null) ? stringLiteral(bytes, sizeLimit) : null;

                if (literal == null)
                {
                    break;
                }

                sizeLimit -= literal.length - 2;
                setCachedUrls += 'GraphViewer.cachedUrls['
                        + latin1(JSON.stringify(urls[i])) + '] = '
                        + literal + ';';
            }
        }
    }

    return setCachedUrls;
}

/**
 * Cancels the body of response, if any, without waiting for it
 */
function cancelBody(response)
{
    if (response.body != null)
    {
        response.body.cancel().catch(function() {});
    }
}

/**
 * The bytes of the body of response, or null once more than limit bytes
 * have arrived (the rest is not read). They go into one buffer: a string per
 * chunk cost up to 32 bytes per byte when a server sends tiny chunks.
 * received.size, if received is given, is the number of bytes kept so far,
 * also when the body breaks and this throws. The body is cancelled whenever
 * this does not read it to the end.
 */
async function readBytes(response, limit, received)
{
    let buffer = new Uint8Array(0);
    let size = 0;

    if (response.body != null)
    {
        let reader = response.body.getReader();

        try
        {
            for (;;)
            {
                let chunk = await reader.read();

                if (chunk.done)
                {
                    break;
                }

                let bytes = chunk.value;

                if (size + bytes.byteLength > limit)
                {
                    reader.cancel().catch(function() {});

                    return null;
                }
                else if (size + bytes.byteLength > buffer.byteLength)
                {
                    // Doubles, at most up to the limit
                    let grown = new Uint8Array(Math.min(limit, Math.max(buffer.byteLength * 2,
                        size + bytes.byteLength, 64 * 1024)));
                    grown.set(buffer.subarray(0, size));
                    buffer = grown;
                }

                buffer.set(bytes, size);
                size += bytes.byteLength;

                if (received != null)
                {
                    received.size = size;
                }
            }
        }
        catch (e)
        {
            // An error of the reading, not of the stream (a chunk that is no
            // bytes, a buffer that cannot grow), leaves the body open: the
            // caller goes on with the next URL, so the connection would be
            // held until the deadline. Cancelling an errored stream does
            // nothing
            reader.cancel().catch(function() {});

            throw e;
        }
    }

    return buffer.subarray(0, size);
}

/**
 * The text of bytes, as Response.text() decodes it in workerd (UTF-8,
 * invalid bytes as U+FFFD, a leading BOM kept), as a JavaScript string
 * literal: JSON.stringify's, with every character beyond Latin-1 as \uXXXX,
 * so the literal is one byte per character in memory (a single character
 * beyond Latin-1 made the runtime store the whole script at two bytes per
 * character). null if the literal without its quotes is longer than limit.
 * The bytes are decoded in slices, so the text is never one large string.
 */
function stringLiteral(bytes, limit)
{
    let decoder = new TextDecoder('utf-8', {ignoreBOM: true});
    let parts = [];
    let size = 0;

    for (let offset = 0; offset <= bytes.byteLength; offset += STRING_SLICE)
    {
        let last = offset + STRING_SLICE > bytes.byteLength;
        let text = decoder.decode(bytes.subarray(offset, Math.min(offset + STRING_SLICE, bytes.byteLength)),
            {stream: !last});
        let part = latin1(JSON.stringify(text));
        size += part.length - 2;

        if (size > limit)
        {
            return null;
        }

        parts.push(part.substring(1, part.length - 1));
    }

    return '"' + parts.join('') + '"';
}

/**
 * text with every character beyond Latin-1 as \uXXXX (text is JSON or a
 * JavaScript string literal, where that escape means the same character)
 */
function latin1(text)
{
    return text.replace(/[^\x00-\xff]/g, function(c)
    {
        return '\\u' + ('000' + c.charCodeAt(0).toString(16)).slice(-4);
    });
}

/**
 * Answers build() (a function that returns a promise of the response) once
 * no other build holds the isolate's slot of that name (buildSlots), or 503
 * if none frees within BUILD_WAIT (see BUILD_POLL). ready (optional) returns
 * the answer without a build, or null; it is asked before each wait.
 */
async function withBuildSlot(event, name, build, ready)
{
    let deadline = Date.now() + BUILD_WAIT;

    // The polls are counted too: they end also if the clock stood still
    for (let polls = 0; ; polls++)
    {
        let answer = (ready != null) ? ready() : null;

        if (answer != null)
        {
            return answer;
        }

        let busy = buildSlots[name];

        if (busy == null || Date.now() - busy.started >= BUILD_EXPIRY)
        {
            break;
        }
        else if (Date.now() >= deadline || polls * BUILD_POLL >= BUILD_WAIT)
        {
            return new Response(null, {status: 503,
                headers: {'Retry-After': '10', 'Cache-Control': 'no-store'}});
        }

        await new Promise(function(resolve) { setTimeout(resolve, BUILD_POLL); });
    }

    let slot = {started: Date.now()};
    buildSlots[name] = slot;

    let result = (async function()
    {
        try
        {
            return await build();
        }
        finally
        {
            // An expired slot may have passed to another build
            if (buildSlots[name] === slot)
            {
                buildSlots[name] = null;
            }
        }
    })();

    // The build ends and frees the slot also if the client is gone
    event.waitUntil(result.catch(function() {}));

    return result;
}

function writeStats(config)
{
    return new Response('<html><body>Deployed: ' + ((config.lastModified != null) ? config.lastModified : '') +
        '</body></html>', 
        {
            status: 200
        });
}

/**
 * The hosts of SERVLET_EMBED_HOSTS (*.example.com: its subdomains) keep the
 * script of the Java EmbedServlet, the old reader that draws <div
 * class="mxgraph"> elements with the diagram inside. The viewer loader of
 * the other hosts draws only elements with a data-mxgraph attribute and
 * empties the others.
 */
function isServletEmbedHost(host, config)
{
    host = host.toLowerCase();

    return config.servletHosts.some(function(entry)
    {
        return (entry.startsWith('*.')) ? host.endsWith(entry.substring(1)) : host == entry;
    });
}

/**
 * EmbedServlet's answer to /embed.js: the reader, the JavaScript of the
 * libraries in s, Embed.js, then a call with the default stylesheet and the
 * stencils, from the files of the deploy that SITE_URL serves, byte for
 * byte.
 */
async function servletEmbed(request, url, event, config)
{
    if (request.method != 'GET' && request.method != 'HEAD')
    {
        return new Response(null, {status: 405, headers: {'Allow': 'GET, HEAD'}});
    }

    // EmbedServlet's stats page, which named the deploy, is gone: version.json
    // names it
    if (url.search == '?stats')
    {
        return new Response('Not Found', {status: 404,
            headers: {'Content-Type': 'text/plain; charset=UTF-8'}});
    }

    let deploy = await servedDeploy(config);
    // The servlet's answer was cached for a day (browser TTL); a Worker's
    // answer gets none unless it sets it
    let headers = {
        'Content-Type': 'application/javascript; charset=UTF-8',
        'Cache-Control': 'public, max-age=86400'
    };

    if (deploy.lastModified != null)
    {
        headers['Last-Modified'] = deploy.lastModified;

        if (request.headers.get('If-Modified-Since') == deploy.lastModified)
        {
            return new Response(null, {status: 304, headers: headers});
        }
    }

    let sparam = url.searchParams.get('s');
    let plain = sparam == null || sparam.length == 0;
    let key = (url.searchParams.get('dev') == '1') ? 'dev' : 'min';
    let respond = function(text)
    {
        return new Response((request.method == 'HEAD') ? null : text,
            {status: 200, headers: headers});
    };
    // The plain script of this deploy if it is there (plainScripts)
    let ready = function()
    {
        return (plain && deploy.lastModified != null && plainScripts != null &&
            plainScripts.base == deploy.base && plainScripts[key] != null) ?
            respond(plainScripts[key]) : null;
    };

    // HEAD builds it too, so it answers what GET answers (the servlet's doHead)
    return withBuildSlot(event, plain ? 'plain' : 'stencils', async function()
    {
        let script = await createServletEmbedJavaScript(deploy, url.searchParams);

        // A stencil or library file that failed to load: left out, and no
        // cache keeps that answer
        if (script.incomplete)
        {
            headers['Cache-Control'] = 'no-store';
            delete headers['Last-Modified'];
        }
        else if (plain && deploy.lastModified != null)
        {
            if (plainScripts == null || plainScripts.base != deploy.base)
            {
                plainScripts = {base: deploy.base};
            }

            plainScripts[key] = script.text;
        }

        return respond(script.text);
    }, ready);
}

/**
 * The deploy that SITE_URL serves: version.json of the site names its
 * version, DEPLOY_URL the origin that serves that version's files, and its
 * build time is the Last-Modified. So the script and its Last-Modified are
 * always of one deploy, also right after a new deploy goes live (a 304 never
 * keeps an older reader). Without DEPLOY_URL, or without a version.json it
 * can trust: the site's files and no Last-Modified (no 304).
 */
async function servedDeploy(config)
{
    let now = Date.now();

    if (config.deployUrl == null)
    {
        return {base: config.files, lastModified: null, init: null};
    }
    else if (servedDeployCache != null && servedDeployCache.expires > now)
    {
        return servedDeployCache.deploy;
    }

    try
    {
        let response = await fetch(config.files + '/version.json');

        if (response.ok)
        {
            let info = await response.json();
            let id = (info != null) ? info.gaeVersionId : null;
            let built = (info != null && typeof info.built == 'string') ?
                new Date(info.built) : null;

            // The id goes into a host name: release ids only
            if (typeof id == 'string' && /^[0-9]{1,4}-[0-9]{1,4}-[0-9]{1,4}$/.test(id) &&
                built != null && !isNaN(built.getTime()))
            {
                let deploy = {base: config.deployUrl.split('{version}').join(id),
                    lastModified: built.toUTCString(), init: VERSION_FILE_INIT};
                servedDeployCache = {deploy: deploy, expires: now + SERVED_DEPLOY_TTL};

                return deploy;
            }
        }
    }
    catch (e)
    {
        // Falls through to the site's files
    }

    return {base: config.files, lastModified: null, init: null};
}

/**
 * EmbedServlet.createEmbedJavaScript with the files of the deploy: {text,
 * incomplete}. A missing reader, Embed.js or stylesheet answers 400, as the
 * servlet did, and so does one that fails to load.
 */
async function createServletEmbedJavaScript(deploy, params)
{
    let read = function(file, xmlContent)
    {
        return readFile(deploy.base + file, xmlContent, deploy.init);
    };

    let files = await Promise.all([read('/js/reader.min.js', false),
        read((params.get('dev') == '1') ? '/js/embed.dev.js' : '/js/embed.min.js', false),
        read('/styles/default.xml', true)]);

    if (files[0] == null || files[1] == null || files[2] == null)
    {
        throw new Error('Not Found');
    }

    // The characters of the script besides the stencils' js and result
    let fixed = files[0].length + 1 + files[1].length + 4 + files[2].length + 2 + 3;
    let stencils = await collectStencils(params.get('s'), read, true, fixed);

    // JS must be executed after core but before embed function. The servlet
    // wrote it with println
    return {incomplete: stencils.incomplete, text: files[0] + '\n' + stencils.js + files[1]
        + '})(\'' + files[2] + '\',' + stencils.result + ');\n'};
}

/**
 * The stencils of s as EmbedServlet collected them: names separated by ;,
 * each once, none with .., a library name adds its JavaScript files (to js)
 * and stencil files, any other name the file /stencils/<name>.xml. A missing
 * file is left out. Returns {js, result}, result the stencil files as an
 * array literal of JavaScript strings, and incomplete. read(file, xmlContent) returns the
 * file or null if it is missing; one that throws is left out too, and
 * incomplete says so. servlet: * answers 400 when its files are
 * missing (/stencils.xml is gone since 2016), as the servlet did; the viewer
 * loader writes null for them, as it always did. fixed: the characters of
 * the script besides js and result; more than MAX_STENCIL_NAMES names or a
 * script of more than MAX_SCRIPT_SIZE characters throws (400).
 */
async function collectStencils(sparam, read, servlet, fixed)
{
    let result = '[', js = '';
    let incomplete = false;
    // A stencil or library file that fails to load (5xx, network) is left
    // out, as a missing one is, and the answer says so (incomplete)
    let optional = async function(file, xmlContent)
    {
        try
        {
            return await read(file, xmlContent);
        }
        catch (e)
        {
            incomplete = true;

            return null;
        }
    };
    // Processes each stencil only once
    let done = new Set();
    // Processes each lib only once
    let libsLoaded = new Set();
    let checkSize = function()
    {
        // + 1: the ] of result
        if (fixed + js.length + result.length + 1 > MAX_SCRIPT_SIZE)
        {
            throw new Error('Too large');
        }
    };

    if (sparam != null)
    {
        let names = sparam.split(';');

        // Counted before the first request
        if (new Set(names.filter(function(name)
            {
                return name.length > 0 && name.indexOf('..') < 0;
            })).size > MAX_STENCIL_NAMES)
        {
            throw new Error('Too many names');
        }

        for (let i = 0; i < names.length; i++)
        {
            let name = names[i];

            if (name.length == 0 || name.indexOf('..') >= 0 || done.has(name))
            {
                continue;
            }

            done.add(name);

            if (name == '*')
            {
                let shapes = await optional('/js/shapes-14-6-5.min.js', false);
                let all = await optional('/stencils.xml', true);

                if (servlet && (shapes == null || all == null))
                {
                    throw new Error('Not Found');
                }

                js += shapes;
                result += '\'' + all + '\'';
                checkSize();
            }
            else if (Object.prototype.hasOwnProperty.call(libraries, name))
            {
                // Checks if any JS files are associated with the library
                // name and injects the JS into the page
                let libs = libraries[name];

                for (let j = 0; j < libs.length; j++)
                {
                    if (!libsLoaded.has(libs[j]))
                    {
                        libsLoaded.add(libs[j]);
                        let isJs = libs[j].toLowerCase().endsWith('.js');
                        let tmp = await optional(libs[j], !isJs);

                        if (tmp != null)
                        {
                            // TODO: Add JS to Javascript code inline. This had to be done to quickly
                            // add JS-based dynamic loading to the existing embed setup where everything
                            // dynamic is passed via function call, so an indirection via eval must be
                            // used even though the JS could be parsed directly by adding it to JS.
                            if (isJs)
                            {
                                js += tmp;
                            }
                            else
                            {
                                if (result.length > 1)
                                {
                                    result += ',';
                                }

                                result += '\'' + tmp + '\'';
                            }

                            checkSize();
                        }
                    }
                }
            }
            // The names of the stencil files only (STENCIL_NAMES), so a name
            // is one file below /stencils/ (no %2e%2e, query, backslash, or
            // ./x and /x for the same file); any other name has no file, as
            // for the servlet, and costs no request
            else if (STENCIL_NAMES.has(name))
            {
                let tmp = await optional(STENCIL_PATH + '/' + name + '.xml', true);

                if (tmp != null)
                {
                    if (result.length > 1)
                    {
                        result += ',';
                    }

                    result += '\'' + tmp + '\'';
                    checkSize();
                }
            }
        }
    }

    return {js: js, result: result + ']', incomplete: incomplete};
}

/**
 * A file as EmbedServlet read it (Utils.readInputStream): each line ended by
 * \n; with xmlContent as readXmlFile, for a JavaScript string literal: ' as
 * \' and no tabs or line breaks. null if the file is missing (404); any other
 * failure throws. init: the options of the request (cf caching).
 */
async function readFile(url, xmlContent, init)
{
    let response = await ((init != null) ? fetch(url, init) : fetch(url));

    if (response.status == 404)
    {
        return null;
    }
    else if (!response.ok)
    {
        throw new Error('HTTP ' + response.status);
    }

    let result = await response.text();

    // BufferedReader.readLine ends a line at \n, \r or \r\n
    if (result.length > 0)
    {
        result = result.replace(/\r\n?/g, '\n');

        if (!result.endsWith('\n'))
        {
            result += '\n';
        }
    }

    if (xmlContent)
    {
        result = result.replaceAll('\'', '\\\'').replaceAll('\t', '')
                .replaceAll('\n', '');
    }

    return result;
}

/**
 * ImgurRedirectServlet: /i/<id> opens the picture i.imgur.com/<id>.png in the
 * viewer, with a link that edits it. The id is the last segment of the path,
 * encoded into both URLs (the servlet put it in as it came, so it could add
 * parameters).
 */
function imgurRedirect(request, url, config)
{
    if (config.site == null)
    {
        return new Response(null, {status: 500, statusText: 'Internal Server Error'});
    }
    else if (request.method != 'GET' && request.method != 'HEAD')
    {
        return new Response(null, {status: 405, headers: {'Allow': 'GET, HEAD'}});
    }

    // A malformed escape throws (400)
    let id = decodeURIComponent(url.pathname.substring(url.pathname.lastIndexOf('/') + 1));
    let picture = encodeURIComponent('http://i.imgur.com/' + id + '.png');

    return new Response(null, {status: 307, headers: {'Location':
        config.site + '/?chrome=0&lightbox=1&layers=1&url=' + picture +
        '&edit=' + encodeURIComponent(config.site + '/?url=' + picture)}});
}

/**
 * Whether fetch= may request url: http or https, no local name, and no port
 * but the scheme's default one unless anyPort (OUTBOUND_CHECKS_PORTS: the
 * outbound checks the ports)
 */
function sanitizeUrl(url, anyPort)
{
    if (url != null)
    {
        try
        {
            let parsedUrl = new URL(url);
            let protocol = parsedUrl.protocol;
            // The name without the port, which anyPort lets through
            let host = parsedUrl.hostname.toLowerCase();
            
            // Internal addresses: the runtime's network refuses them (see the
            // header)
            return (protocol == 'http:' || protocol == 'https:')
                    && (anyPort || parsedUrl.port == '')
                    && !host.endsWith('.internal')
                    && !host.endsWith('.local')
                    && host.indexOf('localhost') < 0
                    && !host.endsWith('.arpa');
        }
        catch (e)
        {
            return false;
        }
    }
    else
    {
        return false;
    }
}