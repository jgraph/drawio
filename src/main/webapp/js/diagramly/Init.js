/**
 * Copyright (c) 2006-2021, JGraph Holdings Ltd
 * Copyright (c) 2006-2021, draw.io AG
 */

// urlParams is null when used for embedding
window.urlParams = window.urlParams || {};

// mxIsElectron is false in embed mode (set by bootstrap.js for desktop)
if (window.mxIsElectron == null || urlParams['embed'] == '1')
{
	window.mxIsElectron = false;
}

// isLocalStorage controls access to local storage
window.isLocalStorage = window.isLocalStorage || false;

// Checks for SVG support
window.isSvgBrowser = true;

// Checks for Mermaid support
window.isMermaidEnabled = typeof structuredClone === 'function';

// CUSTOM_PARAMETERS - URLs for save and export
// A page that shows the viewer can set these globals without a script: until a
// script assigns a global, window[name] is the element of the page whose id or
// name is name, or a collection or frame of that name (DOM clobbering, see
// DOM_PURIFY_CONFIG in grapheditor/Init.js), and an <a> converts to its href.
// An <a id="DRAWIO_LIGHTBOX_URL" href="https://..."> in a wiki page would send
// the diagram to that host when the reader opens the lightbox, and one named
// DRAW_MATH_URL or SHAPES_PATH would load a script from there. So a URL or path
// is kept only if a script assigned a string (an empty string gets the default,
// as before), and the assignment makes it a property of the window, which an
// element parsed after this file does not replace.
// Base URL defines cases where an absolute URL is needed (eg. embedding)
window.DRAWIO_BASE_URL = (typeof window.DRAWIO_BASE_URL === 'string' && window.DRAWIO_BASE_URL) ||
	((/.*\.draw\.io$/.test(window.location.hostname)) ||
	(/.*\.diagrams\.net$/.test(window.location.hostname)) ?
	window.location.protocol + '//' + window.location.hostname : 'https://app.diagrams.net');
window.DRAWIO_SERVER_URL = (typeof window.DRAWIO_SERVER_URL === 'string' && window.DRAWIO_SERVER_URL) ||
	window.location.origin + window.location.pathname.substring(0,
	window.location.pathname.lastIndexOf('/')) + '/';
window.DRAWIO_LIGHTBOX_URL = (typeof window.DRAWIO_LIGHTBOX_URL === 'string' && window.DRAWIO_LIGHTBOX_URL) ||
	'https://viewer.diagrams.net';
// Defaults only if unset so that a pre-configuration can set null to disable
// server-side export (see EditorUi.isRemoteExportEnabled); an object (an
// element, a collection or a frame) is no value of a script
window.EXPORT_URL = (typeof window.EXPORT_URL === 'undefined' || typeof window.EXPORT_URL === 'function' ||
	(window.EXPORT_URL !== null && typeof window.EXPORT_URL === 'object')) ?
	'https://convert.diagrams.net/node/export' : window.EXPORT_URL;
window.DRAW_MATH_URL = (typeof window.DRAW_MATH_URL === 'string' && window.DRAW_MATH_URL) || 'math4/es5';
window.REALTIME_URL = (typeof window.REALTIME_URL === 'string' && window.REALTIME_URL) ||
	window.DRAWIO_SERVER_URL + 'cache';
window.DRAWIO_GITLAB_URL = (typeof window.DRAWIO_GITLAB_URL === 'string' && window.DRAWIO_GITLAB_URL) ||
	'https://gitlab.com';
window.DRAWIO_GITLAB_ID = (typeof window.DRAWIO_GITLAB_ID === 'string' && window.DRAWIO_GITLAB_ID) ||
	'2b14debc5feeb18ba65358d863ec870e4cc9294b28c3c941cb3014eb4af9a9b4';
window.DRAWIO_GITHUB_URL = (typeof window.DRAWIO_GITHUB_URL === 'string' && window.DRAWIO_GITHUB_URL) ||
	'https://github.com';
window.DRAWIO_GITHUB_API_URL = (typeof window.DRAWIO_GITHUB_API_URL === 'string' &&
	window.DRAWIO_GITHUB_API_URL) || 'https://api.github.com';
window.DRAWIO_GITHUB_ID = (typeof window.DRAWIO_GITHUB_ID === 'string' && window.DRAWIO_GITHUB_ID) ||
	'Iv1.98d62f0431e40543';
window.SAVE_URL = (typeof window.SAVE_URL === 'string' && window.SAVE_URL) || window.DRAWIO_SERVER_URL + 'save';
window.PROXY_URL = (typeof window.PROXY_URL === 'string' && window.PROXY_URL) || window.DRAWIO_SERVER_URL + 'proxy';
window.DRAWIO_VIEWER_URL = (typeof window.DRAWIO_VIEWER_URL === 'string' && window.DRAWIO_VIEWER_URL) || null;
// The page that the app icon opens for files on the device or in the browser and
// with no file open, instead of the draw.io website (see App.appIconClicked)
window.DRAWIO_APP_ICON_URL = (typeof window.DRAWIO_APP_ICON_URL === 'string' && window.DRAWIO_APP_ICON_URL) || null;
window.NOTIFICATIONS_URL = (typeof window.NOTIFICATIONS_URL === 'string' && window.NOTIFICATIONS_URL) ||
	((/.*\.draw\.io$/.test(window.location.hostname)) ||
	(/.*\.diagrams\.net$/.test(window.location.hostname)) ?
	window.DRAWIO_SERVER_URL + 'notifications' : null);
window.RT_WEBSOCKET_URL = (typeof window.RT_WEBSOCKET_URL === 'string' && window.RT_WEBSOCKET_URL) ||
	('wss://' + ((window.location.hostname == 'test.draw.io') ?
	'app.diagrams.net' : window.location.hostname) + '/rt');
// AI diagram generation (generate/v3 worker), on the own origin of the hosts
// that route it, on aj.draw.io for the Forge CDN (the egress of the Jira Forge
// app allows aj.draw.io; the Confluence Forge app answers the request itself)
// and on app.diagrams.net for all others (www.draw.io until December 2026,
// which is only a redirect now)
window.GENERATE_URL = (typeof window.GENERATE_URL === 'string' && window.GENERATE_URL) ||
	(((/^(ac|aj)\.draw\.io$/.test(window.location.hostname) ||
	window.location.hostname == 'app.diagrams.net') ? window.location.origin :
	((/\.cdn\.prod\.atlassian-dev(-us-gov-mod)?\.net$/.test(window.location.hostname)) ?
	'https://aj.draw.io' : 'https://app.diagrams.net')) + '/generate/v3');
// Maximum AI prompt length on the Atlassian deployments (applied to
// Editor.maxPublicPromptLength on ac.draw.io / aj.draw.io / Forge CDN hosts,
// 0 disables the limit); must not exceed the generate/v3 worker's
// MAX_PROMPT_LENGTH_ATLASSIAN, which enforces the server-side cap
window.DRAWIO_ATLASSIAN_PROMPT_LENGTH = (window.DRAWIO_ATLASSIAN_PROMPT_LENGTH != null) ?
	window.DRAWIO_ATLASSIAN_PROMPT_LENGTH : 100000;

// Paths and files (strings as the URLs above)
window.SHAPES_PATH = (typeof window.SHAPES_PATH === 'string' && window.SHAPES_PATH) || 'shapes';
// Path for images inside the diagram
window.GRAPH_IMAGE_PATH = (typeof window.GRAPH_IMAGE_PATH === 'string' && window.GRAPH_IMAGE_PATH) || 'img';
// The icon search of the sidebar. The branch previews of drawio-dev on
// Cloudflare Pages (*.drawio-dev.pages.dev, see Editor.isDrawioDevPreview)
// have none of their own (the worker icon-search2 has routes in the zones
// diagrams.net and draw.io only, the previews answer its paths with 404),
// so a search that would go to a preview (the page itself with dev=1, else
// DRAWIO_SERVER_URL, which is the page unless a script configured it) uses
// the one of app.diagrams.net, which allows every origin. A server that a
// script configured elsewhere keeps the search, as before.
window.ICONSEARCH_PATH = (typeof window.ICONSEARCH_PATH === 'string' && window.ICONSEARCH_PATH) ||
	((urlParams['dev'] && window.location.protocol != 'file:') ?
	((/(^|\.)drawio-dev\.pages\.dev$/.test(window.location.hostname)) ?
	'https://app.diagrams.net/iconSearch2' : 'iconSearch2') :
	((/^https?:\/\/([^\/?#]+\.)?drawio-dev\.pages\.dev(\/|$)/.test(window.DRAWIO_SERVER_URL)) ?
	'https://app.diagrams.net/iconSearch2' : window.DRAWIO_SERVER_URL + 'iconSearch2'));
// Grouped icon search service (v3): returns icon sets alongside results
// and supports server-side data URI inlining. Takes precedence over
// ICONSEARCH_PATH in the sidebar search when defined. A search that would
// go to a preview uses the service of app.diagrams.net, as above.
window.ICON_SERVICE_PATH = (typeof window.ICON_SERVICE_PATH === 'string' && window.ICON_SERVICE_PATH) ||
	((urlParams['dev'] && window.location.protocol != 'file:') ?
	((/(^|\.)drawio-dev\.pages\.dev$/.test(window.location.hostname)) ?
	'https://app.diagrams.net/api/icons' : 'api/icons') :
	((/^https?:\/\/([^\/?#]+\.)?drawio-dev\.pages\.dev(\/|$)/.test(window.DRAWIO_SERVER_URL)) ?
	'https://app.diagrams.net/api/icons' : window.DRAWIO_SERVER_URL + 'api/icons'));
window.TEMPLATE_PATH = (typeof window.TEMPLATE_PATH === 'string' && window.TEMPLATE_PATH) || 'templates';
window.NEW_DIAGRAM_CATS_PATH = (typeof window.NEW_DIAGRAM_CATS_PATH === 'string' &&
	window.NEW_DIAGRAM_CATS_PATH) || 'newDiagramCats';
window.PLUGINS_BASE_PATH = (typeof window.PLUGINS_BASE_PATH === 'string' && window.PLUGINS_BASE_PATH) || '';

// Allows third-party plugins to run
window.ALLOW_CUSTOM_PLUGINS = window.ALLOW_CUSTOM_PLUGINS || false;

// Directory for i18 files and basename for main i18n file
window.RESOURCES_PATH = (typeof window.RESOURCES_PATH === 'string' && window.RESOURCES_PATH) || 'resources';
window.RESOURCE_BASE = (typeof window.RESOURCE_BASE === 'string' && window.RESOURCE_BASE) ||
	RESOURCES_PATH + '/dia';

// Specifies global configuration via variable
window.DRAWIO_CONFIG = window.DRAWIO_CONFIG || null;

// Sets the base path, the UI language via URL param and configures the
// supported languages to avoid 404s. The loading of all core language
// resources is disabled as all required resources are in grapheditor.
// properties. Note that in this example the loading of two resource
// files (the special bundle and the default bundle) is disabled to
// save a GET request. This requires that all resources be present in
// the special bundle.
window.mxLoadResources = window.mxLoadResources || false;
window.mxLanguage = (typeof window.mxLanguage === 'string' && window.mxLanguage) || (function() 
{
	var lang = urlParams['lang'];
	
	// Known issue: No JSON object at this point in quirks in IE8
	if (lang == null && typeof(JSON) != 'undefined')
	{
		// Cannot use mxSettings here
		if (isLocalStorage) 
		{
			try
			{
				var value = localStorage.getItem('.drawio-config');
				
				if (value != null)
				{
					lang = JSON.parse(value).language || null;
				}
				
				if (!lang && window.mxIsElectron)
				{
					lang = urlParams['appLang'];
					
					if (lang != null)
			    	{
			    		var dash = lang.indexOf('-');
			    		
			    		if (dash >= 0)
			    		{
			    			lang = lang.substring(0, dash);
			    		}
			    		
			    		lang = lang.toLowerCase();
			    	}
				}
			}
			catch (e)
			{
				// cookies are disabled, attempts to use local storage will cause
				// a DOM error at a minimum on Chrome
				isLocalStorage = false;
			}
		}
	}
	
	return lang;
})();

// Add new languages here. First entry is translated to [Automatic]
// in the menu defintion in Diagramly.js.
window.mxLanguageMap = window.mxLanguageMap ||
{
	'i18n': '',
	'id' : 'Bahasa Indonesia',
	'ms' : 'Bahasa Melayu',
	'bs' : 'Bosanski',
	'bg' : 'Bulgarian',
	'ca' : 'Català',
	'cs' : 'Čeština',
	'da' : 'Dansk',
	'de' : 'Deutsch',
	'et' : 'Eesti',
	'en' : 'English',
	'es' : 'Español',
	'eu' : 'Euskara',
	'fil' : 'Filipino',
	'fr' : 'Français',
	'gl' : 'Galego',
	'it' : 'Italiano',
	'hu' : 'Magyar',
	'kl' : 'Kalaallisut',
	'lt' : 'Lietuvių',
	'lv' : 'Latviešu',
	'nl' : 'Nederlands',
	'no' : 'Norsk',
	'pl' : 'Polski',
	'pt-br' : 'Português (Brasil)',
	'pt' : 'Português (Portugal)',
	'ro' : 'Română',
	'fi' : 'Suomi',
	'sv' : 'Svenska',
	'vi' : 'Tiếng Việt',
	'tr' : 'Türkçe',
	'el' : 'Ελληνικά',
	'ru' : 'Русский',
	'sr' : 'Српски',
	'uk' : 'Українська',
	'he' : 'עברית',
	'ar' : 'العربية',
	'fa' : 'فارسی',
	'th' : 'ไทย',
	'ta' : 'தமிழ்',
	'ko' : '한국어',
	'ja' : '日本語',
	'zh' : '简体中文',
	'zh-tw' : '繁體中文'
};

// (A string as the URLs above, else the defaults of both paths.)
if (typeof window.mxBasePath !== 'string')
{
	window.mxBasePath = 'mxgraph';
	window.mxImageBasePath = 'mxgraph/images';
}

if (window.mxLanguages == null)
{
	window.mxLanguages = [];
	
	// Populates the list of supported special language bundles
	for (var lang in mxLanguageMap)
	{
		// Empty means default (ie. browser language), "en" means English (default for unsupported languages)
		// Since "en" uses no extension this must not be added to the array of supported language bundles.
		if (lang != 'en')
		{
			window.mxLanguages.push(lang);
		}
	}

	// Uses browser language if supported
	if (window.mxLanguage == null &&
		(window.location.hostname == 'test.draw.io' ||
		window.location.hostname == 'www.draw.io' ||
		window.location.hostname == 'viewer.diagrams.net' ||
		window.location.hostname == 'embed.diagrams.net' ||
		window.location.hostname == 'app.diagrams.net' ||
		window.location.hostname == 'jgraph.github.io'))
	{
		var lang = navigator.language;

		if (lang != null)
		{
			var dash = lang.indexOf('-');
				
			if (dash > 0)
			{
				lang = lang.substring(0, dash);
			}

			if (window.mxLanguages.indexOf(lang) >= 0)
			{
				window.mxLanguage = lang;
			}
		}
	}
}

//Disable Google Drive when running in a WebView (e.g, MS Teams App) Since auth doesn't work with disallowd_useragent
//[For MS Teams only] TODO Check if other apps are affected also (android and iOS)
if (urlParams['extAuth'] == '1' && /((iPhone|iPod|iPad).*AppleWebKit(?!.*Version)|; wv)/i.test(navigator.userAgent))
{
	urlParams['gapi'] = '0';
	urlParams['noDevice'] = '1';
	//Force viewer only
	//TODO This should always be for MS Teams only
	if (urlParams['lightbox'] != '1')
	{
		urlParams['lightbox'] = '1';
		urlParams['layers'] = '1';
		urlParams['viewerOnlyMsg'] = '1';
	}
}

// Uses lightbox mode on viewer domain
if (window.location.hostname == 'viewer.diagrams.net')
{
	urlParams['lightbox'] = '1';
}	

// Lightbox enables chromeless mode
if (urlParams['lightbox'] == '1')
{
	urlParams['chrome'] = '0';
}

// Embed inline is embed mode and sketch UI
if (urlParams['embedInline'] == '1')
{
	urlParams['embed'] = '1';
	urlParams['ui'] = 'sketch';
	urlParams['plugins'] = '0';
	urlParams['proto'] = 'json';
	urlParams['prefetchFonts'] = '1';

	// Forces page view off by default so the inline editor matches the
	// host page while the page setting stored in the file is preserved
	// (see savedGraphState in Editor.setGraphXml/getGraphXml)
	if (urlParams['pv'] == null)
	{
		urlParams['pv'] = '0';
	}
}

// The configuration message (configure=1) is only accepted in embed mode,
// where the host supplies and receives the diagram anyway. Otherwise any
// opener could configure the app that has the user's storage and sign-ins.
if (urlParams['configure'] == '1' && urlParams['embed'] != '1')
{
	delete urlParams['configure'];

	if (window.console != null)
	{
		console.log('Ignored configure=1 without embed=1');
	}
}

// Disables loading settings in configured mode
window.mxLoadSettings = window.mxLoadSettings || urlParams['configure'] != '1';

/**
 * Global function for loading local files via servlet
 */
function setCurrentXml(data, filename)
{
	if (window.parent != null && window.parent.openFile != null)
	{
		window.parent.openFile.setData(data, filename);
	}
};

/**
 * Returns the global UI setting before running static draw.io code
 */
window.uiTheme = window.uiTheme || (function() 
{
	var ui = urlParams['ui'];

	//Use Sketch theme for MS Teams (and any future extAuth) by default
	if (urlParams['extAuth'] == '1')
	{
		ui = 'sketch';
	}

	// Known issue: No JSON object at this point in quirks in IE8
	if (ui == null && isLocalStorage && typeof JSON !== 'undefined' && urlParams['lightbox'] != '1')
	{
		try
		{
			var value = localStorage.getItem('.drawio-config');
			
			if (value != null)
			{
				ui = JSON.parse(value).ui || null;
			}

			// The stored theme Fusion (Beta, ui=fusion or its alias modern)
			// does not apply in embeds, which offer no way back to another
			// theme without themes=1; hosts choose it with ui=fusion
			if (urlParams['embed'] == '1' && (ui == 'fusion' || ui == 'modern'))
			{
				ui = null;
			}
		}
		catch (e)
		{
			// cookies are disabled, attempts to use local storage will cause
			// a DOM error at a minimum on Chrome
			isLocalStorage = false;
		}
	}
	
	// Redirects dark UI parameter
	if (urlParams['ui'] == 'dark' && urlParams['dark'] == null)
	{
		urlParams['dark'] = '1';
	}
	
	// Activates sketch mode in Confluence Cloud sketch theme
	if (ui == 'sketch' && urlParams['sketch'] == null &&
		window.location.hostname === 'ac.draw.io')
	{
		urlParams['sketch'] = '1';
	}
	
	return ui;
})();

/**
 * Overrides splash URL parameter via configuration
 */
(function()
{
	if (typeof JSON !== 'undefined')
	{
		// Cannot use mxSettings or Editor.config here
		var showSplash = (window.DRAWIO_CONFIG != null) ?
			window.DRAWIO_CONFIG.showSplashOnStart : null;

		if (isLocalStorage)
		{
			// Handles lockdown and splash screen configuration
			try
			{
				var value = localStorage.getItem('.configuration');

				if (value != null)
				{
					var config = JSON.parse(value);

					if (config != null)
					{
						if (config.lockdown != null)
						{
							urlParams['lockdown'] = config.lockdown;
						}

						if (config.showSplashOnStart != null)
						{
							showSplash = config.showSplashOnStart;
						}
					}
				}
			}
			catch (e)
			{
				// ignore
			}
		}

		if (showSplash != true && urlParams['splash'] == null)
		{
			urlParams['splash'] = '0';
		}
	}
	
	// The export service is not taken from the URL. The export request carries
	// the diagram, so a link that picked the service would send the diagram to
	// whoever wrote the link as soon as the user exported [GHSA-ff67-v9r9-6877].
	// A deployment sets window.EXPORT_URL in PreConfig.js, which loads first.

	// Customizes gitlab URL
	var glUrl = urlParams['gitlab'];

	if (glUrl != null)
	{
		glUrl = decodeURIComponent(glUrl);
		
		if (glUrl.substring(0, 7) != 'http://' &&  glUrl.substring(0, 8) != 'https://')
		{
			glUrl = 'http://' + glUrl;
		}
		
		DRAWIO_GITLAB_URL = glUrl;
	}
	
	var glId = urlParams['gitlab-id'];

	if (glId != null)
	{
		DRAWIO_GITLAB_ID = glId;
	}

	// URL for logging
	window.DRAWIO_LOG_URL = (typeof window.DRAWIO_LOG_URL === 'string' && window.DRAWIO_LOG_URL) || '';

	//Adds hard-coded logging domain for draw.io domains
	var host = window.location.host;
	
	if (host != 'test.draw.io')
	{
		var searchString = 'diagrams.net';
		var position = host.length - searchString.length;
		var lastIndex = host.lastIndexOf(searchString, position);
		
		if (lastIndex !== -1 && lastIndex === position)
		{
			window.DRAWIO_LOG_URL = 'https://log.diagrams.net';
		}
		else
		{
			// For atlas integrations
			var searchString = 'draw.io';
			var position = host.length - searchString.length;
			var lastIndex = host.lastIndexOf(searchString, position);
			
			if (lastIndex !== -1 && lastIndex === position)
			{
				window.DRAWIO_LOG_URL = 'https://log.draw.io';
			}
		}
	}
})();

// Enables stealth mode with Google Drive
if (urlParams['gapi-stealth'] == '1')
{
	urlParams['stealth'] = '1';
}

// Enables offline mode
if (urlParams['offline'] == '1' || urlParams['demo'] == '1' || 
	urlParams['stealth'] == '1' || urlParams['local'] == '1' ||
	urlParams['lockdown'] == '1')
{
	urlParams['picker'] = (urlParams['gapi-stealth'] == '1') ? '1' : '0';
	urlParams['gapi'] = (urlParams['gapi-stealth'] == '1') ? '1' : '0';
	urlParams['od'] = '0';
	urlParams['gh'] = '0';
	urlParams['gl'] = '0';
	urlParams['tr'] = '0';
	urlParams['ms365'] = '0';
}

// Disables Trello client by default
if (urlParams['mode'] == 'trello')
{
	urlParams['tr'] = '1';
}

// Uses embed mode on embed domain
if (window.location.hostname == 'embed.diagrams.net')
{
	urlParams['embed'] = '1';
}

// The Trello client of embed mode (the editor of the Trello Power-Up, framed by
// connect/trello/editor.html of the same origin) uses the Trello token in the
// storage of this origin. In a frame that storage is shared by every frame of
// this origin under the same top-level site, such as the frames of other
// Power-Ups on trello.com, and embed mode of embed.diagrams.net takes the
// messages of any embedder: the client is only for the URL that editor.html
// of the same origin approved and loaded (drawioTrelloEditorUrl), not for
// another page of the origin that frames the editor with parameters of its
// own (eg. connect/jira/editor.js, with a language from its host), nor for a
// frame that an ancestor navigates, nor for a window of its own. The hash is
// not compared: the editor puts the file of a save into it (a save replaces
// the Trello attachment, TrelloFile.getHash), so a reload of the frame has
// another one, and a navigation that changes only the hash keeps this page.
if (urlParams['embed'] == '1' && urlParams['tr'] == '1')
{
	(function()
	{
		var embedder = window.opener || window.parent;
		var trelloEditor = false;
		var withoutHash = function(url)
		{
			return (typeof url === 'string') ? url.split('#')[0] : null;
		};

		try
		{
			trelloEditor = embedder != null && embedder !== window &&
				embedder.location.origin === window.location.origin &&
				typeof embedder.drawioTrelloEditorUrl === 'string' &&
				withoutHash(embedder.drawioTrelloEditorUrl) ===
				withoutHash(window.location.href);
		}
		catch (e)
		{
			// Another origin
		}

		if (!trelloEditor)
		{
			urlParams['tr'] = '0';
		}
	})();
}

// Fallback for cases where the hash property is not available
if ((window.location.hash == null || window.location.hash.length <= 1) &&
	urlParams['open'] != null)
{
	window.location.hash = urlParams['open'];
}

// TODO: One day we could remove this. It's just to stop mermaid throwing syntax error on startup for pre v98 browsers
// Maybe remove in 2027
if (typeof window.structuredClone !== 'function')
{
	window.structuredClone = function(value)
	{
		{
			return value;
		}
	}
}
