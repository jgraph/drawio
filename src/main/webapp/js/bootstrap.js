/**
 * Copyright (c) 2020-2025, JGraph Holdings Ltd
 * Copyright (c) 2020-2025, draw.io AG
 */
/**
 * URL Parameters and protocol description are here:
 *
 * https://www.drawio.com/doc/faq/supported-url-parameters
 *
 * Parameters for developers:
 *
 * - dev=1: For developers only
 * - test=1: For developers only
 * - ignoremime=1: For developers only (see DriveClient.js). Use Cmd-S to override mime.
 * - createindex=1: For developers only (see etc/build/README)
 * - filesupport=0: For developers only (see Editor.js in core)
 * - savesidebar=1: For developers only (see Sidebar.js)
 * - pages=1: For developers only (see Pages.js)
 * - lic=email: For developers only (see LicenseServlet.java)
 * - htmlInCanvas=0|1: Image exports use no HTML-in-Canvas (0) or use it for testing (1), experimental (see Editor.experimentalHtmlInCanvasExport)
 * - fusionReset=new|classic|simple: On the previews of drawio-dev only, after a confirmation, the start of a new user or of a user of Classic or Simple (see below)
 * --
 * - networkshapes=1: For testing network shapes (temporary)
 */
// Parses URL parameters
var urlParams = (function()
{
    var result = new Object();
    var params = window.location.search.slice(1).split('&');
    
    for (var i = 0; i < params.length; i++)
    {
        var idx = params[i].indexOf('=');
        
        if (idx > 0)
        {
            result[params[i].substring(0, idx)] = params[i].substring(idx + 1);
        }
    }
    
    return result;
})();

// The hash as loaded, before a hash of #P replaces it (mxSameOriginEmbedHosts)
var mxLoadedHash = window.location.hash;

// Forces CDN caches by passing URL parameters via URL hash
if (window.location.hash != null && window.location.hash.substring(0, 2) == '#P')
{
    try
    {
        var params = urlParams;
        urlParams = JSON.parse(decodeURIComponent(window.location.hash.substring(2)));
        
        if (urlParams.hash != null)
        {
            window.location.hash = urlParams.hash;
            delete urlParams.hash;
        }

        for (var key in params)
        {
            if (urlParams[key] == null)
            {
                urlParams[key] = params[key];
            }
        }
    }
    catch (e)
    {
        // ignore
    }
}

// The hosts of the app, whose cookies hold the refresh tokens of the storages
// (EditorUi.sameOriginEmbedHosts is the same list, test/embed-origin). Their
// embed mode is for pages of the same origin only: the Connect pages of ac
// and aj.draw.io, Trello's on www.draw.io, the smoke test of a release on
// preprod. An export of embed mode fetches the images and fonts of the
// diagram with the host's cookies, so an embedder of another origin could
// read any answer of the host out of the exported SVG, such as an access
// token of /github2 (GHSA-4q7r-4c32-hxqp). This sends those embedders to
// embed.diagrams.net, whose cookies hold no tokens, with the same path, query
// and hash. Also with dev=1, and with embed=1 in the parameters of the hash
// (#P), which never reach the edge. The page goes on loading until the
// browser leaves it, and the message handlers ignore messages of other
// origins on these hosts whatever this check saw (EditorUi.
// isEmbedMessageOrigin): the opener of a popup is the same window after it
// navigates. Client mode (client=1, the Edit buttons of the lightbox and the
// viewers on other origins) stays here: it only loads a diagram.
var mxSameOriginEmbedHosts = ['app.diagrams.net', 'stage.diagrams.net', 'viewer.diagrams.net',
    'preprod.diagrams.net', 'test.draw.io', 'ac.draw.io', 'aj.draw.io', 'www.draw.io'];

if ((urlParams['embed'] == '1' || urlParams['embedInline'] == '1') &&
    mxSameOriginEmbedHosts.indexOf(window.location.hostname.replace(/\.$/, '')) >= 0)
{
    (function()
    {
        // The window whose messages embed mode takes (EditorUi.installMessageHandler)
        var embedder = window.opener || window.parent;
        var sameOrigin = embedder == null || embedder === window;

        try
        {
            sameOrigin = sameOrigin || embedder.location.origin === window.location.origin;
        }
        catch (e)
        {
            // Another origin
        }

        if (!sameOrigin)
        {
            window.location.replace('https://embed.diagrams.net' + window.location.pathname +
                window.location.search + mxLoadedHash);
        }
    })();
}

// Global variable for desktop
var mxIsElectron = navigator.userAgent != null && navigator.userAgent.toLowerCase().indexOf(' electron/') > -1 && 
                    navigator.userAgent.indexOf(' draw.io/') > -1;

// Redirects page if required
if (urlParams['dev'] != '1')
{
    (function()
    {
        var proto = window.location.protocol;
        
        if (!mxIsElectron)
        {
            var host = window.location.host;

            // Redirects apex, drive and rt to www
            if (host === 'draw.io' || host === 'rt.draw.io' || host === 'drive.draw.io')
            {
                host = 'app.diagrams.net';
            }
            
            var href = proto + '//' + host + window.location.href.substring(
                    window.location.protocol.length +
                    window.location.host.length + 2);

            // Redirects if href changes
            if (href != window.location.href)
            {
                window.location.href = href;
            }
        }
    })();
}

// Opens Microsoft 365 files from viewer links in the app. Links from before
// 31.5.3 use the viewer, whose Azure app has no /ms365 redirect URI, so the
// sign-in fails with AADSTS50011 [jgraph/drawio#5663]. The target host is
// fixed and frames are not redirected because the app only allows framing
// by itself and Microsoft hosts.
var mxM365Redirect = urlParams['dev'] != '1' &&
    window.location.hostname == 'viewer.diagrams.net' &&
    window.location.hash.substring(0, 2) == '#M' &&
    window.top === window;

if (mxM365Redirect)
{
    (function()
    {
        var search = window.location.search;

        // The viewer host forces lightbox mode
        if (!/[?&]lightbox=1(&|$)/.test(search))
        {
            search = ((search.length > 1) ? search + '&' : '?') + 'lightbox=1';
        }

        window.location.replace('https://app.diagrams.net/' + search + window.location.hash);
    })();
}

/**
 * Adds meta tag to the page.
 */
function mxmeta(name, content, httpEquiv)
{
    try
    {
        var s = document.createElement('meta');
        
        if (name != null) 
        {
            s.setAttribute('name', name);
        }

        s.setAttribute('content', content);
        
        if (httpEquiv != null) 
        {
            s.setAttribute('http-equiv', httpEquiv);
        }

        var t = document.getElementsByTagName('meta')[0];
        t.parentNode.insertBefore(s, t);
    }
    catch (e)
    {
        // ignore
    }
};

/**
 * Synchronously adds scripts to the page.
 */
function mxscript(src, onLoad, id, dataAppKey, noWrite, onError)
{
    if ((urlParams['dev'] != '1' && typeof document.createElement('canvas').getContext === "function") ||
        onLoad != null || noWrite)
    {
        var s = document.createElement('script');
        s.setAttribute('type', 'text/javascript');
        s.setAttribute('defer', 'true');
        s.setAttribute('src', src);

        if (id != null)
        {
            s.setAttribute('id', id);
        }
        
        if (dataAppKey != null)
        {
            s.setAttribute('data-app-key', dataAppKey);
        }
        
        if (onLoad != null)
        {
            var r = false;
        
            s.onload = s.onreadystatechange = function()
            {
                if (!r && (!this.readyState || this.readyState == 'complete'))
                {
                    r = true;
                    onLoad();
                }
            };
        }

        if (onError != null)
        {
            s.onerror = function(e)
            {
                onError('Failed to load ' + src, e);
            };
        }
        
        var t = document.getElementsByTagName('script')[0];
        
        if (t != null)
        {
            t.parentNode.insertBefore(s, t);
        }
    }
    else
    {
        document.write('<script src="' + src + '"' + ((id != null) ? ' id="' + id +'" ' : '') +
            ((dataAppKey != null) ? ' data-app-key="' + dataAppKey +'" ' : '') + '></scr' + 'ipt>');
    }
};

/**
 * Asynchronously adds scripts to the page.
 */
function mxinclude(src)
{
    var g = document.createElement('script');
    g.type = 'text/javascript';
    g.async = true;
    g.src = src;
    
    var s = document.getElementsByTagName('script')[0];
    s.parentNode.insertBefore(g, s);
};

/**
 * Adds meta tags with application name (depends on offline URL parameter)
 */
(function()
{
    var name = 'diagrams.net';
    mxmeta('apple-mobile-web-app-title', name);
    mxmeta('application-name', name);

    if (mxIsElectron)
    {
        mxmeta(null, 'default-src \'self\'; script-src \'self\' \'sha256-6g514VrT/cZFZltSaKxIVNFF46+MFaTSDTPB8WfYK+c=\' ' +
            (urlParams['dev'] != '1' ? '' : ' \'unsafe-eval\'') + '; ' +
            'connect-src \'self\' https://*.draw.io https://*.diagrams.net https://fonts.googleapis.com https://fonts.gstatic.com; ' +
            'img-src * data:; media-src *; font-src * data:; frame-src \'self\'; style-src \'self\' \'unsafe-inline\' ' +
            'https://fonts.googleapis.com; base-uri \'none\';child-src \'self\';object-src \'none\';', 'Content-Security-Policy');
    }
})();

// Checks for local storage
var isLocalStorage = false;

try
{
    isLocalStorage = urlParams['local'] != '1' && typeof(localStorage) != 'undefined';
}
catch (e)
{
    // ignored
}

// Release channel: ?channel=stable pins this browser to the stable channel
// before any login (enterprise onboarding link), ?channel=beta clears the
// pin (the next daily login check of a listed domain switches it back).
// Stored here so the service worker registration in App.main sees it on
// this same load.
if (isLocalStorage && urlParams['channel'] != null)
{
    try
    {
        if (urlParams['channel'] == 'stable')
        {
            localStorage.setItem('.drawio-channel', 'stable');
        }
        else if (urlParams['channel'] == 'beta')
        {
            localStorage.removeItem('.drawio-channel');
        }

        localStorage.removeItem('.drawio-channel-ts');
    }
    catch (e)
    {
        // ignored
    }
}

// The start of a new user, or of a user of Classic or Simple who never tried
// Fusion, again on the previews of drawio-dev (drawio-dev.pages.dev and its
// subdomains, Editor.fusionThemePreviewHosts of FusionTheme.js, whose pattern
// this must equal), which are offered the theme as app.diagrams.net is, for
// their tests (the driver, 30 November 2026: "wir brauchen das zum testen"):
// fusionReset=new removes what marks a user of before
// (Editor.fusionUserMarks: the settings, the storage choice and the accepted
// terms); fusionReset=classic and fusionReset=simple keep the settings but
// store kennedy or simple and remove the notice of the theme (modernNotice)
// and the count of its offer (fusionOffer). It runs before the preload below
// reads the settings, and the parameter leaves the URL and urlParams, so that
// a reload is the next start and not another reset. Only the query of the
// URL counts: a fusionReset in the #P fragment (the URL parameters as JSON
// above), which stays in the URL on a reload, is ignored, as it would reset
// every start (Codex's review). Every other host ignores it, and a preview is
// its own origin, so it changes only the localStorage of that preview. A link
// that someone else supplies must not change the settings of a visitor, so
// the reset asks first (a confirm of the browser, as the reset of Preferences
// asks; Codex's review): Cancel changes nothing, and the parameter leaves the
// URL either way. The question is in English, as this runs before the
// resources load and only testers of the previews see it; browsers that
// block the dialog, as in a frame of another site, return false. A link
// without dev=1 asks once: preview-dev.js of the previews
// (etc/build/cf-pages/deploy.sh) redirects it before this file, and Chrome
// and Firefox run no script of a page after its location.replace, so only
// the start with dev=1 asks (test fusion-previews).
(function()
{
    try
    {
        var value = null;
        var query = window.location.search.substring(1).split('&');

        for (var i = 0; i < query.length; i++)
        {
            if (query[i].substring(0, 12) == 'fusionReset=')
            {
                value = query[i].substring(12);
            }
        }

        var host = window.location.hostname;

        if (value != null && isLocalStorage && /(^|\.)drawio-dev\.pages\.dev$/.test(host))
        {
            var ui = (value == 'classic') ? 'kennedy' : ((value == 'simple') ? 'simple' : null);
            // Unknown values ask nothing and change nothing
            var confirmed = (value == 'new' || ui != null) && window.confirm((value == 'new') ?
                'Reset ' + host + ' to the start of a new user?\n\nThis removes the settings, ' +
                'the storage choice and the accepted terms of this preview.' :
                'Reset ' + host + ' to the start of a user of ' + ((value == 'classic') ?
                'Classic' : 'Simple') + ' who never tried Fusion?\n\nThis sets the theme and ' +
                'removes the hints of Fusion. The other settings stay.');

            if (confirmed && value == 'new')
            {
                localStorage.removeItem('.drawio-config');
                localStorage.removeItem('.mode');
                localStorage.removeItem('.drawio-terms');
            }
            else if (confirmed && ui != null)
            {
                var stored = localStorage.getItem('.drawio-config');
                var config = (stored != null) ? JSON.parse(stored) : null;

                // A stored value that is not an object of settings starts new
                if (config == null || typeof config !== 'object' || Array.isArray(config))
                {
                    config = {};
                }

                config.ui = ui;
                delete config.modernNotice;
                delete config.fusionOffer;
                localStorage.setItem('.drawio-config', JSON.stringify(config));
            }

            delete urlParams['fusionReset'];

            if (window.history != null && typeof window.history.replaceState === 'function')
            {
                var search = query.filter(function(param)
                {
                    return param.length > 0 && param.substring(0, 12) != 'fusionReset=';
                }).join('&');

                window.history.replaceState(window.history.state, '', window.location.pathname +
                    ((search.length > 0) ? '?' + search : '') + window.location.hash);
            }
        }
    }
    catch (e)
    {
        // ignored
    }
})();

// The build of the theme Fusion of the files of this tree that are not
// js/*.min.js (Editor.fusionThemeBuild of FusionTheme.js): none in the public
// tree, which has no stylesheet of the theme (github-deploy.xml writes none
// here as in FusionTheme.js and app.min.js), else a placeholder. The release
// of the desktop app copies only js/*.min.js of drawio-dev over the public
// tree, so its app.min.js ships the scripts of the theme while this file and
// styles/ are public: the desktop app is offered the theme only where this
// is not none (Editor.isFusionThemeDesktop), so that it does not start or
// offer a theme whose stylesheet it does not have.
var mxFusionThemeBuild = 'none';

// Preloads the stylesheet of the theme Fusion if the URL or the stored theme
// starts a session of it, so that it loads next to app.min.js instead of
// after it ran. The scripts of the theme (js/fusion.min.js) are not
// preloaded: SimpleUi.getScriptsUrl requests them with the version of
// app.min.js (?v=EditorUi.VERSION), which is not known here, and a preload
// of another URL would download them twice; the service workers of the
// editor precache them (workbox-config.js, workbox-config-app-diagrams-net.js).
// The URL and conditions are those of SimpleUi.loadCss and
// Editor.modernTheme in FusionTheme.js and of uiTheme in Init.js (a stored
// theme does not apply in embeds, the lightbox and Teams; chromeless views
// and browsers without light-dark get no session of the theme). A stored
// Fusion applies only with test=1 or where Editor.fusionThemeOffered is true,
// the web app on the hosts of Editor.fusionThemeHosts (app.diagrams.net and
// preprod.diagrams.net), the previews of drawio-dev
// (Editor.fusionThemePreviewHosts) and the desktop app (mxIsElectron above,
// where this tree ships the theme, Editor.isFusionThemeDesktop) outside
// embeds, Teams and chromeless views; the list of hosts here (fusionHosts)
// and the pattern of the previews must equal Editor.fusionThemeHosts and
// Editor.fusionThemePreviewHosts in FusionTheme.js. Init.js runs after this
// and changes the URL parameters before uiTheme reads them: embedInline=1 sets ui=sketch and embed=1,
// extAuth=1 (Teams) chooses sketch and the viewer domain sets lightbox=1, so
// these are checked here as well. The first start of a new user (no stored
// settings, storage choice or accepted terms, Editor.fusionUserMarks, and no
// theme in the URL: ui=, sketch=1, atlas=1) on those hosts and in the desktop
// app (a new install) opens
// Fusion (Editor.fusionThemeDefault in FusionTheme.js, whose conditions these
// must equal). Builds without the theme preload nothing: fusionBuild is
// Editor.fusionThemeBuild of FusionTheme.js, which the public repository sets
// to none in both files (github-deploy.xml).
(function()
{
    try
    {
        var ui = (urlParams['embedInline'] == '1' || urlParams['extAuth'] == '1') ?
            'sketch' : urlParams['ui'];
        var lightbox = urlParams['lightbox'] == '1' ||
            window.location.hostname == 'viewer.diagrams.net';
        var fusionHosts = ['app.diagrams.net', 'preprod.diagrams.net'];
        var fusionBuild = mxFusionThemeBuild;
        var offered = fusionHosts.indexOf(window.location.hostname) >= 0 ||
            /(^|\.)drawio-dev\.pages\.dev$/.test(window.location.hostname) ||
            (mxIsElectron && fusionBuild != 'none');

        if (ui == null && (urlParams['test'] == '1' || offered) &&
            isLocalStorage && urlParams['embed'] != '1' && !lightbox)
        {
            var value = localStorage.getItem('.drawio-config');

            if (value != null)
            {
                ui = JSON.parse(value).ui;
            }
            else if (offered &&
                urlParams['sketch'] != '1' && urlParams['atlas'] != '1' &&
                localStorage.getItem('.mode') == null &&
                localStorage.getItem('.drawio-terms') == null)
            {
                ui = 'fusion';
            }
        }

        if (fusionBuild != 'none' && (ui == 'fusion' || ui == 'modern' || (ui == 'simple' &&
            urlParams['simple'] == 'new')) && !lightbox &&
            urlParams['chrome'] != '0' && window.CSS != null &&
            CSS.supports('color', 'light-dark(white, black)'))
        {
            var dev = urlParams['dev'] == '1';
            var links = document.getElementsByTagName('link');
            var head = document.getElementsByTagName('head')[0];
            var css = 'styles/' + ((dev) ? 'fusion.css' : 'fusion.min.css');

            for (var i = 0; i < links.length; i++)
            {
                var href = links[i].getAttribute('href');

                if (links[i].getAttribute('rel') == 'stylesheet' && href != null &&
                    /(^|\/)grapheditor\.css([?#]|$)/.test(href))
                {
                    css = href.replace(/grapheditor\.css(?=[?#]|$)/,
                        (dev) ? 'fusion.css' : 'fusion.min.css');
                    break;
                }
            }

            var preload = function(url, type)
            {
                var link = document.createElement('link');
                link.setAttribute('rel', 'preload');
                link.setAttribute('as', type);
                link.setAttribute('href', url);
                head.appendChild(link);
            };

            preload(css, 'style');
        }
    }
    catch (e)
    {
        // ignore
    }
})();

var mxScriptsLoaded = false, mxWinLoaded = false;

function checkAllLoaded()
{
    if (mxScriptsLoaded && mxWinLoaded)
    {
        App.main();				
    }
};

var t0 = new Date();

// Changes paths for local development environment
if (urlParams['dev'] == '1')
{
    // Used to request grapheditor/mxgraph sources in dev mode
    var mxDevUrl = '';
    
    // Used to request draw.io sources in dev mode
    var drawDevUrl = '';
    var geBasePath = 'js/grapheditor';
    var mxBasePath = 'mxgraph/src';
    
    if (document.location.protocol == 'file:')
    {
        // Forces includes for dev environment in node.js
        mxForceIncludes = true;
    }

    mxForceIncludes = false;

    mxscript(drawDevUrl + 'js/PreConfig.js');
    mxscript(drawDevUrl + 'js/diagramly/Init.js');
    mxscript(geBasePath + '/Init.js');
    mxscript(mxBasePath + '/mxClient.js');
    
    // Adds all JS code that depends on mxClient. This indirection via Devel.js is
    // required in some browsers to make sure mxClient.js (and the files that it
    // loads asynchronously) are available when the code loaded in Devel.js runs.
    mxscript(drawDevUrl + 'js/diagramly/Devel.js');
    
    // Electron
    if (mxIsElectron)
    {
        mxscript('js/desktop/DesktopLibrary.js');
        mxscript('js/desktop/ElectronApp.js');

        // ELK, Mermaid and PlantUML are loaded by Devel.js above. Do not
        // load js/elk/drawio-elk.min.js again here: re-running its footer
        // (var ElkLayout = ELK.ElkLayout) replaces the class after the
        // ElkLayout.js editor statics have attached, breaking Arrange >
        // Layout with "ElkLayout.runWithDialog is not a function".
    }

    mxscript(drawDevUrl + 'js/PostConfig.js');
}
// Skips the app while the page is redirected
else if (!mxM365Redirect)
{
    (function()
    {
        var hostName = window.location.hostname;
        
        // Supported domains are *.draw.io and the packaged version in Quip
        var supportedDomain = (hostName.substring(hostName.length - 8, hostName.length) === '.draw.io') ||
            (hostName.substring(hostName.length - 13, hostName.length) === '.diagrams.net');
        
        function loadAppJS()
        {
            mxscript('js/app.min.js', function()
            {
                mxScriptsLoaded = true;
                checkAllLoaded();
                
                // Electron
                if (mxIsElectron)
                {
                    mxscript('js/diagramly/DesktopLibrary.js', function()
                    {
                        mxscript('js/diagramly/ElectronApp.js', function()
                        {
                            mxscript('js/extensions.min.js', function()
                            {
                                mxscript('js/stencils.min.js', function()
                                {
                                    mxscript('js/shapes-14-6-5.min.js', function()
                                    {
                                        // ELK and Mermaid ship inside extensions.min.js
                                        // above (elk bundle, then the ElkLayout editor
                                        // statics, then mermaid). Loading
                                        // js/elk/drawio-elk.min.js again would re-run its
                                        // footer (var ElkLayout = ELK.ElkLayout) and swap
                                        // in a bare class without the statics, breaking
                                        // Arrange > Layout with "ElkLayout.runWithDialog
                                        // is not a function" [jgraph/drawio-desktop#2471].
                                        // Only PlantUML is not in extensions.min.js; it
                                        // is preloaded here and EditorUi.loadPlantUml
                                        // skips its own load once mxPlantUmlToDrawio is
                                        // defined.
                                        mxscript('js/plantuml/drawio-plantuml.min.js', function()
                                        {
                                            mxscript('js/PostConfig.js');
                                        });
                                    });
                                });
                            });
                        });
                    });
                }
                else if (!supportedDomain)
                {
                    mxscript('js/PostConfig.js');
                }
            });
        };
        
        if (!supportedDomain || mxIsElectron)
        {
            mxscript('js/PreConfig.js', loadAppJS);
        }
        else
        {
            loadAppJS();
        }
    })();
}

// Adds basic error handling
window.onerror = function()
{
    var status = document.getElementById('geStatus');
    
    if (status != null)
    {
        status.innerHTML = 'Page could not be loaded. Please try refreshing.';
    }
};


