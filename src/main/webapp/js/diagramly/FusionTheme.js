/**
 * Copyright (c) 2026, JGraph Holdings Ltd
 * Copyright (c) 2026, draw.io AG
 */
/**
 * The gate of the theme Fusion (formerly Simple Modern), the part of the
 * theme that every session of the app loads (app.min.js, after
 * SimpleClassic.js): its switches (Editor.isSimpleModern and the others
 * below), the hooks that wait for a switch into the theme (SimpleUi.install,
 * installAfter, installHook), the offer of the theme in the theme menu, the
 * switch without a restart and the state of the notice of the theme. All
 * other code of the theme is in the Simple*.js files (js/fusion.min.js, see
 * github-build.xml), and all its CSS in styles/fusion.css, which only
 * sessions of the theme load (SimpleUi.loadTheme): App.main loads both before
 * it creates the UI of a start in the theme, and the first switch into the
 * theme without a restart loads them before it installs the theme, so the
 * other themes do not download, parse or run them.
 *
 * The theme is called Fusion (the driver, 9 November 2026). Its value is
 * fusion: the URL parameter ui=fusion or the stored theme (Theme ▸ Fusion,
 * listed on app.diagrams.net, preprod.diagrams.net, the previews of drawio-dev
 * and in the desktop app and
 * elsewhere with test=1, see Editor.fusionThemeOffered below, and a stored Fusion applies
 * only there; there it is also the theme of new users and offered to the
 * users of Classic and Simple, see Editor.fusionThemeDefault and
 * Editor.fusionThemeOffer); modern, its value
 * before the name, is an alias (see Editor.isFusionTheme). The code keeps
 * the names of before (Simple*.js, Editor.modernTheme, isSimpleModern,
 * .geSimpleModern, --sm-). Inside the app
 * its theme is simple (Editor.currentTheme), so the code of the Simple theme
 * runs for both, and Editor.isSimpleModern tells them apart: every change of
 * the theme runs only if it returns true.
 */

/**
 * Returns true if the given value of the theme (the URL parameter ui, the
 * stored theme or a value of the theme menu) is Fusion: fusion, or modern,
 * the value before the name, so that the URLs and the stored themes of users
 * who chose the theme before the name keep it. Switches store fusion.
 */
Editor.isFusionTheme = function(value)
{
	return value == 'fusion' || value == 'modern';
};

/**
 * True while the theme of this session is Fusion: chosen at the start (the
 * URL or the stored theme) or by a switch without a restart from Classic or
 * the previous look of Simple (see doSetCurrentTheme below), which a switch
 * back to one of them ends.
 */
Editor.modernTheme = Editor.isFusionTheme(Editor.currentTheme);

/**
 * The build of the theme: none where the scripts and the stylesheet of the
 * theme (js/fusion.min.js, the Simple*.js files but SimpleClassic.js,
 * styles/fusion.css and fusion.min.css) are not shipped, else a placeholder.
 * The public repository (jgraph/drawio, which the Docker image and the
 * public sources of the desktop app use) does not ship them: github-deploy.xml
 * leaves them out (github_excludes) and writes none into this file, app.min.js and
 * bootstrap.js of the public tree, so that its own builds have none as well
 * (github-build.xml builds no fusion.min.js without the sources). The value
 * is a property, not a literal in the comparison below, so that the Closure
 * Compiler keeps it in app.min.js. All other builds keep the placeholder,
 * also the release of the desktop app, whose CI copies the minified scripts
 * of drawio-dev (app.min.js and fusion.min.js in js) over the public tree.
 */
Editor.fusionThemeBuild = 'none';

/**
 * True if the build ships the theme Fusion (see Editor.fusionThemeBuild).
 * Builds without it are not offered the theme and do not start it, as in
 * browsers without light-dark (Editor.fusionThemeSupported below).
 */
Editor.fusionThemeAvailable = Editor.fusionThemeBuild != 'none';

/**
 * True in the public build, where the build wrote none into
 * Editor.fusionThemeBuild (see Editor.isPublicBuild in grapheditor/Editor.js):
 * it has neither the theme nor the new dialogs and menus of its work in the
 * other themes, whose rows in Editor.featureDefaults are off there, so that
 * it shows the dialogs and menus of before (the driver, 22 November 2026:
 * "auf die bisherigen. fusion theme mit dialogen bleibt in den internen
 * builds").
 */
Editor.isPublicBuild = function()
{
	return !Editor.fusionThemeAvailable;
};

/**
 * False in browsers without the CSS function light-dark, which the colors of
 * the theme need (its tokens are light-dark values; see
 * Editor.loadCompatibleCss), and in builds without the theme
 * (Editor.fusionThemeAvailable): they are not offered the theme, and the URL
 * or the stored theme Fusion opens the previous look of the Simple theme.
 */
Editor.fusionThemeSupported = mxUtils.lightDarkColorSupported &&
	Editor.fusionThemeAvailable;

/**
 * True if the alias ui=simple&simple=new of the theme applies (see
 * Editor.isSimpleModern).
 */
Editor.modernAlias = urlParams['simple'] == 'new';

/**
 * The hosts where the theme Fusion is offered without test=1: app.diagrams.net,
 * our own web app (the driver, 12 November 2026: "Das Fusion-Theme soll nicht
 * angezeigt werden im Menü. Ausser bei test=1. Ausser bei app.diagrams.net,
 * unserer eigenen Web-App-Domäne. Dort soll sie angezeigt werden. Als Beta
 * markiert im Menü, wie vorher."), and preprod.diagrams.net, where each
 * release is tested before it goes to app.diagrams.net (the driver, 13
 * November 2026: "die Theme-Option im Menü für Fusion Beta sollte auch im
 * Preprod angezeigt werden"; the host name of App.termsHosts and
 * App.driveUsageHosts). Exact host names, no other subdomains of
 * diagrams.net.
 */
Editor.fusionThemeHosts = ['app.diagrams.net', 'preprod.diagrams.net'];

/**
 * The previews of drawio-dev, hosts of the offer as Editor.fusionThemeHosts
 * (the driver, 30 November 2026: "wenn ja müssen diese auch auf den
 * *.drawio-dev.pages.dev subdomains laufen. wir brauchen das zum testen"):
 * the Cloudflare Pages project drawio-dev.pages.dev and its subdomains, the
 * previews of a branch or a commit, which only the branches of this
 * repository deploy to. The pattern of Editor.isDrawioDevPreview: the host or
 * a dotted suffix, never pages.dev itself or another Pages project, which
 * every account can create. There a new user starts in Fusion and the users
 * of Classic and Simple are offered it, as on app.diagrams.net, and
 * fusionReset in the URL gives these starts again (bootstrap.js). The
 * fusionReset of bootstrap.js has the same pattern and must be changed
 * together with it.
 */
Editor.fusionThemePreviewHosts = /(^|\.)drawio-dev\.pages\.dev$/;

/**
 * Returns true if the given host name (window.location.hostname) is one of
 * Editor.fusionThemeHosts or a preview (Editor.fusionThemePreviewHosts).
 */
Editor.isFusionThemeHost = function(hostname)
{
	return mxUtils.indexOf(Editor.fusionThemeHosts, hostname) >= 0 ||
		(Editor.fusionThemePreviewHosts != null && typeof hostname === 'string' &&
		Editor.fusionThemePreviewHosts.test(hostname));
};

/**
 * THE DESKTOP APP (the driver, 30 November 2026: "same for desktop, for a new
 * install"): true offers the theme Fusion in the desktop app (mxIsElectron,
 * which bootstrap.js sets from the user agent of the app and Init.js turns
 * off in embeds) as on Editor.fusionThemeHosts: the theme menu lists it, a
 * stored Fusion applies, a new install starts in it (no stored settings in
 * the localStorage of the app, see Editor.fusionThemeForNewUsers) and the
 * users of Classic and Simple are offered it (Editor.fusionThemeOffer). Only
 * where the app ships all of the theme: its scripts (Editor.fusionThemeSupported,
 * the placeholder of Editor.fusionThemeBuild in app.min.js) and its
 * stylesheet, which mxFusionThemeBuild of bootstrap.js tells (the placeholder
 * where the files of the tree but its minified scripts are those of
 * drawio-dev). The release of the desktop app of 30 November 2026 copies only
 * the minified scripts of drawio-dev over the public tree, so it has them with
 * the public bootstrap.js (none) and no styles/fusion.min.css, and stays as
 * before until its CI copies these too; its developer mode on drawio-dev has
 * them, and a desktop app built from the public jgraph/drawio-desktop alone
 * has none in both. As mxFusionThemeBuild only tells that bootstrap.js is
 * that of drawio-dev, the app also checks the stylesheet itself
 * (SimpleUi.checkDesktopCss, App.leaveFusion): where it is not on disk, eg.
 * a CI that copies bootstrap.js but not styles/fusion.min.css, the session
 * is not offered the theme and a new install starts as before
 * (Editor.fusionThemeDesktopFailed). The desktop app has no host name
 * (file:), so it is a check of its own. False keeps the desktop app as every
 * other host (listed only with test=1, which the app adds with
 * DRAWIO_ENV=dev).
 */
Editor.fusionThemeDesktop = true;

/**
 * False once the stylesheet of the theme failed to load in the desktop app
 * (Editor.fusionThemeDesktopFailed), else null.
 */
Editor.fusionThemeDesktopCss = null;

/**
 * Returns true if this session is the desktop app where the theme Fusion is
 * offered (see Editor.fusionThemeDesktop).
 */
Editor.isFusionThemeDesktop = function()
{
	return Editor.fusionThemeDesktop && window.mxIsElectron === true &&
		window.mxFusionThemeBuild != null && window.mxFusionThemeBuild != 'none' &&
		Editor.fusionThemeDesktopCss !== false;
};

/**
 * Called where the stylesheet of the theme failed to load in the desktop app
 * (Editor.isFusionThemeDesktop): its files are on disk, so its release does
 * not ship it, eg. a CI that copies bootstrap.js of drawio-dev but not
 * styles/fusion.min.css (Codex's review of #1920). The session is then not
 * offered the theme: no offer, no Fusion in the theme menu, and a switch into
 * it is not stored. Each start checks it again (SimpleUi.checkDesktopCss), so
 * a release that ships the stylesheet offers it at once.
 */
Editor.fusionThemeDesktopFailed = function()
{
	if (Editor.isFusionThemeDesktop())
	{
		Editor.fusionThemeDesktopCss = false;
		Editor.fusionThemeOffered = false;
	}
};

/**
 * THE OFFER OF THE THEME, the one switch that decides whether the theme
 * Fusion is offered without a URL parameter. True only in the web app on
 * Editor.fusionThemeHosts (app.diagrams.net and preprod.diagrams.net), on the
 * previews of drawio-dev (Editor.fusionThemePreviewHosts, since 30 November
 * 2026) and in
 * the desktop app (Editor.isFusionThemeDesktop, since 30 November 2026)
 * outside embeds, Teams (extAuth=1) and chromeless views (the driver, 12 and
 * 13 November 2026), so the
 * embeds (Confluence, Jira and the hosts of the embed
 * protocol), the viewer and every other host are not offered the theme
 * (the driver, 11 November 2026: "der direkte Link mit ?ui=fusion soll
 * weiter funktionieren, nur im Theme-Menü soll Fusion ausschliesslich mit
 * test=1 erscheinen"). Where it is true, the theme menu of every theme (and
 * the Theme select of Settings, which runs its items) lists Theme ▸ Fusion
 * and a stored Fusion applies; where it is false, the menu lists it
 * only with test=1 and in a session where the theme is installed (a start
 * with ui=fusion, see isModernThemeListed), and a stored Fusion applies only
 * with test=1 (see below). The URL parameter ui=fusion opens the theme
 * without test=1 on every host. Setting it to true lists it everywhere (as
 * from 9 to 11 November 2026). See "The offer of the theme" in
 * docs/claude/fusion.md.
 */
Editor.fusionThemeOffered = (Editor.isFusionThemeHost(window.location.hostname) ||
	Editor.isFusionThemeDesktop()) && urlParams['embed'] != '1' && urlParams['extAuth'] != '1' &&
	urlParams['lightbox'] != '1' && urlParams['chrome'] != '0';

/**
 * THE START OF NEW USERS, the one switch of the default (the driver, 30
 * November 2026: "make fusion the new ui on app.diagrams.net for new users"
 * and "same for desktop, for a new install"):
 * where the theme is offered (Editor.fusionThemeOffered: the web app on
 * app.diagrams.net, preprod.diagrams.net and the previews of drawio-dev
 * outside embeds, Teams and chromeless views, and the desktop app) and the
 * build ships it in a browser
 * with light-dark (Editor.fusionThemeSupported, so not the public build,
 * Docker or a desktop app built from the public tree alone), a start without
 * any stored settings (.drawio-config; in the desktop app a new install, as
 * an update or a new install over an old one keeps the localStorage of the
 * app), storage
 * choice or accepted terms (Editor.fusionUserMarks) and without a theme in
 * the URL (ui=, sketch=1, atlas=1) opens Fusion, and the editor stores it
 * (storeFusionThemeDefault below), so that the next starts open it too. The
 * users of before have one of these stored: they keep their theme
 * and are offered Fusion (EditorUi.showFusionOffer). False starts every
 * new user in the theme of before (Automatic: Classic, or Simple on small
 * screens, see App.isAutomaticThemeSimple).
 */
Editor.fusionThemeForNewUsers = true;

/**
 * The keys of localStorage that mark a user of before (see
 * isFusionThemeDefaultStart): the settings, which every start stores (the
 * open counter of a file), the storage choice (App.setMode with remember)
 * and the accepted terms (App.termsKey), which also mark one whose settings
 * are gone.
 */
Editor.fusionUserMarks = ['.drawio-config', '.mode', '.drawio-terms'];

/**
 * Returns true if this start is the first start of a new user that opens
 * the theme Fusion (see Editor.fusionThemeForNewUsers).
 */
Editor.isFusionThemeDefaultStart = function()
{
	try
	{
		return Editor.fusionThemeForNewUsers && Editor.fusionThemeOffered && Editor.fusionThemeSupported &&
			Editor.currentTheme == null && urlParams['ui'] == null && urlParams['sketch'] != '1' &&
			urlParams['atlas'] != '1' && isLocalStorage && Editor.fusionUserMarks.every(function(key)
			{
				return localStorage.getItem(key) == null;
			});
	}
	catch (e)
	{
		// Storage that cannot be read keeps the start of before
		return false;
	}
};

/**
 * True if this start opens Fusion as the start of a new user (see above).
 * The theme value of the start is then the one of a stored Fusion.
 */
Editor.fusionThemeDefault = Editor.isFusionThemeDefaultStart();

if (Editor.fusionThemeDefault)
{
	Editor.modernTheme = true;
	window.uiTheme = 'fusion';
}

if (Editor.modernTheme)
{
	Editor.currentTheme = 'simple';
}

// A stored Fusion (not ui=fusion or ui=modern in the URL) applies only with
// test=1 where the theme is not offered (Editor.fusionThemeOffered, every
// host but app.diagrams.net, preprod.diagrams.net, the previews of drawio-dev
// and the desktop app): else it opens the
// previous look of the Simple theme and the stored value is kept, so that
// test=1 shows it again (as in browsers without light-dark below)
if (Editor.modernTheme && !Editor.fusionThemeOffered && urlParams['test'] != '1' &&
	!Editor.isFusionTheme(urlParams['ui']))
{
	Editor.modernTheme = false;
}

// Chromeless views (the lightbox, chrome=0) are no sessions of the theme:
// they show nothing of it, so they load neither its scripts nor its
// stylesheet (App.main) and show the previous look of the Simple theme, as
// do browsers without light-dark (Editor.fusionThemeSupported)
if (urlParams['lightbox'] == '1' || urlParams['chrome'] == '0' ||
	!Editor.fusionThemeSupported)
{
	Editor.modernTheme = false;
	Editor.modernAlias = false;
}

/**
 * True once Simple Modern is installed in this session: at the start of the
 * theme, or by the first switch into it without a restart
 * (EditorUi.installSimpleModern). It stays true, as the hooks that are
 * installed stay (they check Editor.isSimpleModern when they run).
 */
Editor.modernInstalled = Editor.modernTheme;

/**
 * Returns true if the given theme, or the current theme, is Simple Modern.
 * This is the switch of all code of Simple Modern. ui=simple&simple=new is
 * an alias of the theme Fusion until the batches of Simple Modern use
 * ui=fusion.
 */
Editor.isSimpleModern = function(theme)
{
	return ((theme != null) ? theme : Editor.currentTheme) == 'simple' &&
		(Editor.modernTheme || Editor.modernAlias);
};

/**
 * Returns true if Simple Modern is installed in the session (see
 * Editor.modernInstalled), or the alias simple=new. Hooks that are installed
 * once check it, so other sessions keep the code of before until a switch
 * into the theme installs them (SimpleUi.installHook, SimpleUi.install).
 */
Editor.isModernSession = function()
{
	return Editor.modernInstalled || Editor.modernAlias;
};

/**
 * Returns true if the theme menu lists the theme Fusion: with test=1, in a
 * session where it is installed (a start in the theme, also with ui=fusion
 * in the URL without test=1, or a switch into it), so that it shows as
 * chosen and a switch back to it after a switch to another theme needs no
 * restart, and where it is offered (Editor.fusionThemeOffered, the web app
 * on app.diagrams.net and preprod.diagrams.net and a desktop app that ships
 * all of the theme). A stored Fusion does not
 * list it: without test=1 it
 * opens the previous look of the Simple theme, which the menu then shows as
 * chosen (see getThemeMenuValue), unless the theme is offered. Embeds (embed=1 with
 * themes=1) list it only with test=1 or in a session of the theme: a stored
 * Fusion does not apply in embeds (see uiTheme in Init.js), where the host
 * chooses it with ui=fusion. Browsers without light-dark never list it
 * (Editor.fusionThemeSupported). The given stored theme is not used.
 */
Editor.isModernThemeListed = function(theme)
{
	return Editor.fusionThemeSupported && (urlParams['test'] == '1' ||
		Editor.isModernSession() || (Editor.fusionThemeOffered &&
		urlParams['embed'] != '1'));
};

/**
 * Returns the value of the theme menu that shows as chosen for the given
 * stored theme (mxSettings.getUi): fusion while the theme Fusion is shown,
 * also if the URL chose it (ui=fusion) and another theme is stored, as the
 * menu would else show a theme that is not shown; simple for a stored Fusion
 * that opens the previous look of the Simple theme (without test=1 where
 * the theme is not offered, see Editor.fusionThemeOffered, and in browsers
 * without light-dark), also if the URL chooses another theme, as the menu
 * shows the stored theme there; else the given theme. Embeds ignore a
 * stored Fusion (see uiTheme in Init.js).
 */
Editor.getThemeMenuValue = function(theme)
{
	if (Editor.modernTheme || Editor.modernAlias)
	{
		return 'fusion';
	}
	else if (Editor.isFusionTheme(theme) && urlParams['embed'] != '1' &&
		(!Editor.fusionThemeSupported || (!Editor.fusionThemeOffered &&
		urlParams['test'] != '1')))
	{
		return 'simple';
	}

	return theme;
};

/**
 * Returns the name of the theme Fusion in the theme menu, in Settings, in
 * About and in the head of … of the theme: Fusion (the resource fusion).
 * Without the mark Beta since it is the theme of new users on
 * app.diagrams.net (30 November 2026, see Editor.fusionThemeDefault): a
 * default is no beta. The resources themeBeta ({1} (Beta)) and themeInUse
 * (You're using {1}), which nothing read since, are gone since 3 December
 * 2026.
 */
Editor.getFusionThemeTitle = function()
{
	return mxResources.get('fusion', null, 'Fusion');
};

/**
 * Hooks of the classes (constructors of dialogs and windows) that a start in
 * the theme installs when the scripts load. Other sessions keep them here
 * until the first switch into the theme without a restart.
 */
var SimpleUi = {pendingHooks: [], afterHooks: [], installCount: 0, scriptsLoaded: false};

/**
 * Runs the given function, which installs a hook of the theme on a class,
 * now in a session of the theme, else at the first switch into it.
 */
SimpleUi.installHook = function(fn)
{
	if (Editor.isModernSession())
	{
		fn();
	}
	else
	{
		SimpleUi.pendingHooks.push(fn);
	}
};

/**
 * Runs the given function with the given object (an editor UI, its actions,
 * menus, Format panel or hover icons) as this: now in a session of the theme,
 * as at its start, else at the first switch into the theme without a
 * restart (EditorUi.installSimpleModern), in the order of a start. The
 * functions wait on their objects, so objects that are dropped (eg. the
 * Format panels that the omnibox builds) keep nothing alive.
 */
SimpleUi.install = function(obj, fn)
{
	if (Editor.isModernSession())
	{
		fn.call(obj);
	}
	else if (obj != null)
	{
		obj.simplePendingInstall = obj.simplePendingInstall || [];
		obj.simplePendingInstall.push({index: SimpleUi.installCount++, fn: fn});
	}
};

/**
 * Wraps the function of the given name of the given prototype (init of
 * EditorUi, Actions, Menus, Format or HoverIcons) so that it runs the given
 * function after it with the same this (see SimpleUi.install): at once in a
 * session of the theme, else at the first switch into it.
 */
SimpleUi.installAfter = function(proto, name, fn)
{
	var previous = proto[name];
	var hook = {proto: proto, fn: fn, id: SimpleUi.afterHooks.length};
	SimpleUi.afterHooks.push(hook);

	proto[name] = function()
	{
		var result = previous.apply(this, arguments);
		SimpleUi.runAfterHook(this, hook);

		return result;
	};
};

/**
 * Runs or keeps the given hook of installAfter for the given object (see
 * SimpleUi.install) and marks it, so that installSimpleModern does not add it
 * again.
 */
SimpleUi.runAfterHook = function(obj, hook)
{
	obj.simpleAfterHooks = obj.simpleAfterHooks || {};
	obj.simpleAfterHooks[hook.id] = true;
	SimpleUi.install(obj, hook.fn);
};

/**
 * The language of the resources of the app that mxResources.add loaded last,
 * eg. after setAndPersistLanguage switched the language without a reload
 * (null until then: the resources of the start, see getResourceLanguage).
 */
SimpleUi.addedLanguage = null;

// Records the language of the resources of the app that mxResources.add
// loads, as it computes it (setAndPersistLanguage switches to the lower case
// of mxClient.language with it), in every theme, as the theme Fusion can be
// shown later without a restart (it only records the name)
(function()
{
	var mxResourcesAdd = mxResources.add;

	mxResources.add = function(basename, lan)
	{
		if (typeof RESOURCE_BASE !== 'undefined' && basename == RESOURCE_BASE)
		{
			var added = (lan != null) ? String(lan) : ((mxClient.language != null) ?
				String(mxClient.language).toLowerCase() : mxConstants.NONE);

			if (added != mxConstants.NONE)
			{
				SimpleUi.addedLanguage = added;
			}
		}

		return mxResourcesAdd.apply(this, arguments);
	};
})();

/**
 * Clear Default Style of other sessions also removes the default style of
 * the connectors of the theme (userEdgeStyle in the settings, see
 * SimpleCalm.js), which only the theme reads, as the previous look resets
 * the style it marks, so that a later switch into the theme does not bring
 * it back. Other sessions keep the default styles of before until a switch
 * into the theme.
 */
(function()
{
	var editorUiInit = EditorUi.prototype.init;

	EditorUi.prototype.init = function()
	{
		editorUiInit.apply(this, arguments);

		var clear = (!Editor.isModernSession() && this.actions != null) ?
			this.actions.get('clearDefaultStyle') : null;

		if (clear != null)
		{
			var clearPrevious = clear.funct;

			clear.funct = function()
			{
				var result = clearPrevious.apply(this, arguments);

				if (typeof mxSettings !== 'undefined' && mxSettings.settings != null &&
					mxSettings.settings.userEdgeStyle != null)
				{
					delete mxSettings.settings.userEdgeStyle;
					mxSettings.save();
				}

				return result;
			};
		}
	};
})();

/**
 * The stylesheet of the theme (styles/fusion.css, all rules of its look),
 * which only sessions of the theme load, so the other themes do not load or
 * parse its rules: App.main creates the UI of a start in the theme once it is
 * loaded, and the first switch into the theme without a restart waits for it
 * (doSetCurrentTheme below). Its URL is the one of the link of
 * grapheditor.css with this name, so pages that link that file from another
 * path load it from there too. Outside developer mode it is
 * styles/fusion.min.css, the copy without comments of the build (target app
 * of etc/build/github-build.xml), with the version of the scripts
 * (getCssUrl).
 */
SimpleUi.cssFile = (urlParams['dev'] == '1') ? 'fusion.css' : 'fusion.min.css';

/**
 * Milliseconds after which a stylesheet that neither loaded nor failed counts
 * as failed, so that a start in the theme does not wait for ever.
 */
SimpleUi.cssTimeout = 30000;

/**
 * State of the stylesheet: null before the first call of SimpleUi.loadCss,
 * then loading, loaded or failed.
 */
SimpleUi.cssState = null;

/**
 * Release of the stylesheet of the theme that the last load found
 * (SimpleUi.getCssVersion), null if it has none, or undefined if it could
 * not be read.
 */
SimpleUi.cssVersion = null;

/**
 * Returns the link of grapheditor.css in the page, or null.
 */
SimpleUi.getEditorCssLink = function()
{
	var links = document.getElementsByTagName('link');

	for (var i = 0; i < links.length; i++)
	{
		var href = links[i].getAttribute('href');

		if (links[i].getAttribute('rel') == 'stylesheet' && href != null &&
			/(^|\/)grapheditor\.css([?#]|$)/.test(href))
		{
			return links[i];
		}
	}

	return null;
};

/**
 * Returns the URL of the stylesheet of the theme: next to grapheditor.css in
 * the page, else in STYLE_PATH. Outside developer mode and the desktop app it
 * has the version of app.min.js (?v=EditorUi.VERSION) as the URL of the
 * scripts of the theme has (getScriptsUrl), so that no cache answers it with
 * the stylesheet of another release than the scripts: Safari answered the
 * same URL after a reload with the copy that the page before had preloaded,
 * without asking the server, and so ran new scripts with the old stylesheet
 * (11 December 2026, the preload of bootstrap.js is gone since). The service
 * workers ignore the parameter (IGNORE_ALL_PARAMS in service-worker.js) and
 * answer from the release that they precached with app.min.js. Developer
 * mode loads the sources without a version, which the server checks at
 * every load (fusion.css with the scripts in the devPatterns of the workers).
 */
SimpleUi.getCssUrl = function()
{
	var base = SimpleUi.getEditorCssLink();
	var url = (base != null) ? base.getAttribute('href').replace(
		/grapheditor\.css(?=[?#]|$)/, SimpleUi.cssFile) :
		STYLE_PATH + '/' + SimpleUi.cssFile;

	if (urlParams['dev'] != '1' && window.mxIsElectron !== true &&
		typeof EditorUi !== 'undefined' && EditorUi.VERSION != null)
	{
		url = url.replace(/[?#].*$/, '') + '?v=' + encodeURIComponent(EditorUi.VERSION);
	}

	return url;
};

/**
 * Returns the release of the stylesheet of the theme, the value of
 * --fusion-css-version of the rule .geSmCssVersion in fusion.css, which the
 * build writes into fusion.min.css (the source of developer mode has the
 * placeholder of EditorUi.VERSION), or null if it has none. With the given
 * optional link of the stylesheet it reads the rule from the style sheet of
 * the link (CSSOM), which a frame that is not rendered has as well: Firefox
 * computes no styles in an iframe at display:none (getComputedStyle returns
 * empty values, Firefox 159 on 11 December 2026), where a host may keep an
 * embed while it loads, so the computed style would reject a stylesheet of
 * the release of the scripts there. Without the link, or where its rules
 * cannot be read (a style sheet of another origin without CORS), it reads the
 * computed style of the rule in the page. Where the page computes no styles
 * either (such a style sheet in that frame: not even the display:none of the
 * probe is computed, Firefox 159 with Playwright on 11 December 2026), the
 * release cannot be read and it returns undefined, which loadCss accepts.
 */
SimpleUi.getCssVersion = function(link)
{
	var version = null;
	var unknown = false;

	try
	{
		var rules = null;

		try
		{
			rules = (link != null && link.sheet != null) ? link.sheet.cssRules : null;
		}
		catch (e)
		{
			// A style sheet of another origin without CORS
		}

		if (rules != null)
		{
			for (var i = 0; i < rules.length && version == null; i++)
			{
				if (rules[i].selectorText == '.geSmCssVersion' && rules[i].style != null)
				{
					version = rules[i].style.getPropertyValue('--fusion-css-version');
				}
			}
		}
		else
		{
			var elt = document.createElement('div');
			elt.className = 'geSmCssVersion';
			elt.style.display = 'none';
			(document.body || document.documentElement).appendChild(elt);
			var style = window.getComputedStyle(elt);
			version = style.getPropertyValue('--fusion-css-version');
			unknown = style.getPropertyValue('display') == '';
			elt.parentNode.removeChild(elt);
		}

		version = (version != null) ? version.replace(/^\s*["']?|["']?\s*$/g, '') : '';
	}
	catch (e)
	{
		version = '';
	}

	return (version != null && version.length > 0) ? version : ((unknown) ? undefined : null);
};

/**
 * Returns true if the given release of the stylesheet of the theme
 * (getCssVersion) is the release of app.min.js, as isScriptsVersion for the
 * scripts: the HTTP caches of the web app keep the stylesheet for a day and
 * app.min.js and the scripts of the theme for 30 days (Cloudflare, measured
 * on 11 December 2026), so without a service worker a cached app.min.js of
 * the last release can get the stylesheet of a new one from the network.
 * Such a stylesheet counts as a load that failed (SimpleUi.loadCss).
 */
SimpleUi.isCssVersion = function(version)
{
	return typeof EditorUi === 'undefined' || EditorUi.VERSION == null ||
		version == EditorUi.VERSION;
};

/**
 * Asks the network again for the app.min.js that the page runs and for the
 * given URL of the stylesheet of the theme and puts both in the HTTP cache,
 * after that stylesheet was of another release (isCssVersion), so that the
 * next start (the restart message of App.leaveFusion) runs one release. The
 * page cannot tell which of the two is the current release, so it asks for
 * both: without a service worker the HTTP cache keeps app.min.js for 30 days
 * and the stylesheet for a day (Cloudflare, measured on 11 December 2026), so
 * every start would else find the stylesheet of a new release with the
 * scripts of the last one until that app.min.js ran out, or the stylesheet of
 * the last release that a deploy answered under the URL of the new one (?v=)
 * until it ran out. Not with a service worker, which answers from the release
 * that it precached and replaces it at the next release, nor in the desktop
 * app, which reads its files from disk. Developer mode loads no app.min.js.
 * The URL of app.min.js is the one of the script in the page that
 * bootstrap.js added.
 */
SimpleUi.refreshRelease = function(cssUrl)
{
	try
	{
		if (window.mxIsElectron !== true && typeof window.fetch === 'function' &&
			(navigator.serviceWorker == null || navigator.serviceWorker.controller == null))
		{
			var urls = [];
			var scripts = document.getElementsByTagName('script');

			for (var i = 0; i < scripts.length; i++)
			{
				var src = scripts[i].getAttribute('src');

				if (src != null && /(^|\/)app\.min\.js([?#]|$)/.test(src))
				{
					urls.push(scripts[i].src);

					break;
				}
			}

			if (cssUrl != null)
			{
				urls.push(cssUrl);
			}

			for (var i = 0; i < urls.length; i++)
			{
				window.fetch(urls[i], {cache: 'reload',
					credentials: 'same-origin'})['catch'](function()
				{
					// Ignores errors, the restart loads it as before
				});
			}
		}
	}
	catch (e)
	{
		// Ignores errors, the restart loads it as before
	}
};

/**
 * Loads the stylesheet of the theme once and calls the given optional
 * function with true when it is loaded, or false if it failed; at once if
 * it is loaded or failed, else in the order of the calls. The link goes
 * right after the link of grapheditor.css, where its rules were before, so
 * the order of the rules stays. A stylesheet of another release than
 * app.min.js (isCssVersion) fails, and its link is removed, so that none of
 * its rules apply. One whose release cannot be read (undefined, see
 * getCssVersion) stays, as before the check, so that a hidden embed in
 * Firefox with the stylesheet of another origin does not stay in Simple.
 */
SimpleUi.loadCss = function(fn)
{
	if (SimpleUi.cssState == null)
	{
		SimpleUi.cssState = 'loading';
		SimpleUi.cssWaiting = [];

		var done = function(loaded)
		{
			if (SimpleUi.cssState == 'loading')
			{
				SimpleUi.cssState = (loaded) ? 'loaded' : 'failed';
				var waiting = SimpleUi.cssWaiting;
				SimpleUi.cssWaiting = null;

				for (var i = 0; i < waiting.length; i++)
				{
					waiting[i](loaded);
				}
			}
		};

		try
		{
			var base = SimpleUi.getEditorCssLink();
			var url = SimpleUi.getCssUrl();
			var link = document.createElement('link');
			link.setAttribute('rel', 'stylesheet');
			link.setAttribute('type', 'text/css');

			link.onload = function()
			{
				SimpleUi.cssVersion = SimpleUi.getCssVersion(link);

				// Also after the time of the load ran out (cssTimeout)
				if (SimpleUi.cssVersion !== undefined && !SimpleUi.isCssVersion(SimpleUi.cssVersion))
				{
					var copy = link.compatibleStyle;

					if (link.parentNode != null)
					{
						link.parentNode.removeChild(link);
					}

					if (copy != null && copy.parentNode != null)
					{
						copy.parentNode.removeChild(copy);
					}

					SimpleUi.refreshRelease(url);
					done(false);
				}
				else
				{
					done(true);
				}
			};

			link.onerror = function()
			{
				done(false);
			};

			link.setAttribute('href', url);

			if (base != null && base.parentNode != null)
			{
				// After the copy of grapheditor.css for old browsers, if any
				var after = (base.compatibleStyle != null &&
					base.compatibleStyle.parentNode == base.parentNode) ?
					base.compatibleStyle : base;
				base.parentNode.insertBefore(link, after.nextSibling);
			}
			else
			{
				document.getElementsByTagName('head')[0].appendChild(link);
			}

			// Browsers without light-dark get the light colors in a copy right
			// after the link, without replacing :has (see
			// Editor.loadCompatibleCss, which App.main runs for grapheditor.css;
			// they get no sessions of the theme, Editor.fusionThemeSupported)
			Editor.loadCompatibleCss(url, link, true);

			window.setTimeout(function()
			{
				done(false);
			}, SimpleUi.cssTimeout);
		}
		catch (e)
		{
			done(false);
		}
	}

	if (fn != null)
	{
		if (SimpleUi.cssState == 'loading')
		{
			SimpleUi.cssWaiting.push(fn);
		}
		else
		{
			fn(SimpleUi.cssState == 'loaded');
		}
	}
};

/**
 * The state of the check of the stylesheet in the desktop app
 * (SimpleUi.checkDesktopCss): null before it, the functions that wait for it
 * while it runs, then true.
 */
SimpleUi.desktopCssCheck = null;

/**
 * Checks once per session that the stylesheet of the theme is on disk in the
 * desktop app where the theme is offered (Editor.isFusionThemeDesktop) and
 * not loaded (a session of another theme), then calls the given optional
 * function; at once elsewhere or once it is checked. The check is a preload
 * of the file (rel=preload), which reads it without applying its rules to the
 * session; a file that fails, or does not answer within SimpleUi.cssTimeout,
 * leaves the offer (Editor.fusionThemeDesktopFailed). A read of a local file
 * ends before the offer opens (fusionOfferWait after the first file), which
 * waits for it; a choice in the theme menu before it ends tries the theme as
 * before.
 */
SimpleUi.checkDesktopCss = function(fn)
{
	if (SimpleUi.desktopCssCheck == null && Editor.isFusionThemeDesktop() &&
		SimpleUi.cssState == null)
	{
		SimpleUi.desktopCssCheck = [];

		var done = function(loaded)
		{
			var waiting = SimpleUi.desktopCssCheck;

			if (waiting !== true)
			{
				SimpleUi.desktopCssCheck = true;

				if (!loaded)
				{
					Editor.fusionThemeDesktopFailed();
				}

				for (var i = 0; i < waiting.length; i++)
				{
					waiting[i]();
				}
			}
		};

		try
		{
			var link = document.createElement('link');
			link.setAttribute('rel', 'preload');
			link.setAttribute('as', 'style');

			link.onload = function()
			{
				done(true);
			};

			link.onerror = function()
			{
				done(false);
			};

			link.setAttribute('href', SimpleUi.getCssUrl());
			document.getElementsByTagName('head')[0].appendChild(link);

			window.setTimeout(function()
			{
				done(false);
			}, SimpleUi.cssTimeout);
		}
		catch (e)
		{
			done(false);
		}
	}

	if (fn != null)
	{
		if (SimpleUi.desktopCssCheck != null && SimpleUi.desktopCssCheck !== true)
		{
			SimpleUi.desktopCssCheck.push(fn);
		}
		else
		{
			fn();
		}
	}
};

/**
 * The scripts of the theme in the order in which they run: js/fusion.min.js
 * (the target app of etc/build/github-build.xml, which has the same list, see
 * the test fusion-scripts of test/simple-modern), or the sources in
 * js/diagramly in developer mode. SimpleUi.js, the first of them, sets
 * SimpleUi.scriptsLoaded. SimpleTidy.js needs TidyActions.js, which is in
 * app.min.js.
 */
SimpleUi.scripts = ['SimpleUi.js', 'SimpleFormat.js', 'SimpleModern.js', 'SimpleDialogs.js',
	'SimpleCalm.js', 'SimpleExport.js', 'SimpleForms.js', 'SimpleBrowser.js', 'SimpleOpen.js',
	'SimplePageData.js', 'SimpleFormParts.js', 'SimpleMoreForms.js', 'SimpleCode.js',
	'SimpleRules.js', 'SimplePreview.js', 'SimpleLayouts.js', 'SimpleLibraries.js',
	'SimpleFiles.js', 'SimpleMessages.js', 'SimpleSettings.js', 'SimpleWindows.js',
	'SimpleStates.js', 'SimpleFillLine.js', 'SimpleAccessibility.js', 'SimpleColor.js',
	'SimpleFrames.js', 'SimpleOmnibox.js', 'SimpleToast.js', 'SimplePreviewBar.js',
	'SimplePaste.js', 'SimpleNextStep.js', 'SimpleSuggestions.js', 'SimpleContextMenu.js',
	'SimplePanels.js', 'SimpleAnimation.js', 'SimpleVersions.js', 'SimpleDataSources.js',
	'SimplePageSetup.js', 'SimpleMarkup.js', 'SimplePages.js', 'SimpleMenus.js',
	'SimpleWording.js', 'SimpleHelp.js', 'SimpleGenerate.js', 'SimpleShapeLibraries.js',
	'SimpleUsedShapes.js', 'SimpleTidy.js', 'SimpleTables.js'];

/**
 * The bundle of the scripts of the theme. Its URL is the one of the script
 * app.min.js in the page with this name (see getScriptsUrl).
 */
SimpleUi.scriptsFile = 'fusion.min.js';

/**
 * State of the scripts: null before the first call of SimpleUi.loadScripts,
 * then loading, loaded or failed.
 */
SimpleUi.scriptsState = null;

/**
 * Returns the URL of the bundle of the scripts of the theme: next to the
 * script app.min.js of the page, else in js.
 */
SimpleUi.getScriptsUrl = function()
{
	var scripts = document.getElementsByTagName('script');

	for (var i = 0; i < scripts.length; i++)
	{
		var src = scripts[i].getAttribute('src');

		if (src != null && /(^|\/)app\.min\.js([?#]|$)/.test(src))
		{
			// With the version of app.min.js, as the edge can serve the two
			// from different releases for a while after a release
			return src.replace(/app\.min\.js(?=[?#]|$)/, SimpleUi.scriptsFile).replace(/[?#].*$/, '') +
				((typeof EditorUi !== 'undefined' && EditorUi.VERSION != null) ?
				'?v=' + encodeURIComponent(EditorUi.VERSION) : '');
		}
	}

	return 'js/' + SimpleUi.scriptsFile;
};

/**
 * Returns true if the scripts of the theme that ran are of the release of
 * app.min.js: SimpleUi.scriptsVersion (SimpleUi.js) equals EditorUi.VERSION,
 * which the build writes into both bundles (the sources of developer mode
 * have the same placeholder). Only the service workers of the editor
 * precache js/fusion.min.js, so elsewhere a cached app.min.js of the last
 * release can get the scripts of a new one from the network; such a start
 * opens the previous look of Simple like a load that failed (App.leaveFusion).
 */
SimpleUi.isScriptsVersion = function()
{
	return typeof EditorUi === 'undefined' || EditorUi.VERSION == null ||
		SimpleUi.scriptsVersion == EditorUi.VERSION;
};

/**
 * Loads the scripts of the theme once and calls the given optional function
 * with true when they ran, or false if they failed; at once if they ran (eg.
 * in the desktop app, whose bundle has them) or failed, else in the order of
 * the calls. A start in the theme loads them before App.main goes on, as
 * they hook into the start of the app, and the first switch into the theme
 * without a restart loads them before it installs the theme
 * (installSimpleModern adds the hooks of the objects that were created
 * before). The scripts load in parallel and run in their order.
 */
SimpleUi.loadScripts = function(fn)
{
	if (SimpleUi.scriptsState == null)
	{
		SimpleUi.scriptsState = (SimpleUi.scriptsLoaded && SimpleUi.scriptsComplete) ? 'loaded' : 'loading';
		SimpleUi.scriptsWaiting = [];

		if (SimpleUi.scriptsState == 'loading')
		{
			var done = function(loaded)
			{
				if (SimpleUi.scriptsState == 'loading')
				{
					SimpleUi.scriptsState = (loaded && SimpleUi.scriptsLoaded && SimpleUi.scriptsComplete &&
						SimpleUi.isScriptsVersion()) ? 'loaded' : 'failed';
					var waiting = SimpleUi.scriptsWaiting;
					SimpleUi.scriptsWaiting = null;

					for (var i = 0; i < waiting.length; i++)
					{
						waiting[i](SimpleUi.scriptsState == 'loaded');
					}
				}
			};

			try
			{
				var urls = [];

				if (urlParams['dev'] == '1' && typeof drawDevUrl !== 'undefined')
				{
					for (var i = 0; i < SimpleUi.scripts.length; i++)
					{
						urls.push(drawDevUrl + 'js/diagramly/' + SimpleUi.scripts[i]);
					}
				}
				else
				{
					urls.push(SimpleUi.getScriptsUrl());
				}

				var head = document.getElementsByTagName('head')[0];
				var pending = urls.length;

				for (var i = 0; i < urls.length; i++)
				{
					var script = document.createElement('script');
					script.setAttribute('type', 'text/javascript');
					script.async = false;

					script.onload = function()
					{
						if (--pending == 0)
						{
							done(true);
						}
					};

					script.onerror = function()
					{
						done(false);
					};

					script.setAttribute('src', urls[i]);
					head.appendChild(script);
				}

				window.setTimeout(function()
				{
					done(false);
				}, SimpleUi.cssTimeout);
			}
			catch (e)
			{
				done(false);
			}
		}
	}

	if (fn != null)
	{
		if (SimpleUi.scriptsState == 'loading')
		{
			SimpleUi.scriptsWaiting.push(fn);
		}
		else
		{
			fn(SimpleUi.scriptsState == 'loaded');
		}
	}
};

/**
 * Loads the scripts and the stylesheet of the theme in parallel and calls
 * the given optional function with true when both are loaded, or false if
 * one of them failed (see loadScripts and loadCss).
 */
SimpleUi.loadTheme = function(fn)
{
	var pending = 2;
	var result = true;

	var done = function(loaded)
	{
		result = result && loaded;

		if (--pending == 0 && fn != null)
		{
			fn(result);
		}
	};

	SimpleUi.loadCss(done);
	SimpleUi.loadScripts(done);
};

/**
 * A switch from Classic or the previous look of Simple into the theme Fusion
 * needs no restart: it installs the hooks of the theme that the start of the
 * other theme left (installSimpleModern) and changes the look like a switch
 * between Classic and Simple, so the file, its history and the selection
 * stay. The first one waits for the scripts and the stylesheet of the theme
 * (SimpleUi.loadTheme), and a switch in the meantime wins; if one of them
 * fails, the theme is stored and shown after a restart. A switch back to
 * Classic or the previous look of Simple needs no restart either (the hooks
 * stay and check the theme). Switches to or from Sketch, Minimal and Atlas
 * need a restart, as between those themes and Classic.
 */
(function()
{
	var editorUiDoSetCurrentTheme = EditorUi.prototype.doSetCurrentTheme;

	EditorUi.prototype.doSetCurrentTheme = function(value, force)
	{
		// Any switch ends a switch into the theme that waits for its stylesheet
		this.simpleThemeSwitch = null;

		// Forced switches (tests) change the look and keep the theme
		if (force)
		{
			return editorUiDoSetCurrentTheme.apply(this, arguments);
		}
		else if (Editor.isFusionTheme(value) && Editor.modernTheme)
		{
			return true;
		}
		else if (this.isSimpleThemeSwitchLive(value))
		{
			if (Editor.isFusionTheme(value))
			{
				var token = {};
				this.simpleThemeSwitch = token;

				SimpleUi.loadTheme(mxUtils.bind(this, function(loaded)
				{
					if (this.simpleThemeSwitch == token)
					{
						this.simpleThemeSwitch = null;

						if (!loaded)
						{
							this.alert(mxResources.get('restartForChangeRequired'));
						}
						else if (!Editor.modernTheme && this.isSimpleThemeSwitchLive(value))
						{
							// The hooks are installed in the theme, as at its start
							this.editor.graph.stopEditing(false);
							Editor.modernTheme = true;
							Editor.currentTheme = 'simple';
							this.installSimpleModern();
							editorUiDoSetCurrentTheme.call(this, 'simple', true);
							this.simpleThemeSwitched();
						}
					}
				}));
			}
			else
			{
				Editor.modernTheme = false;
				editorUiDoSetCurrentTheme.call(this, value, true);
				this.simpleThemeSwitched();
			}

			return true;
		}
		else if (Editor.isFusionTheme(value) || Editor.modernTheme)
		{
			return false;
		}

		return editorUiDoSetCurrentTheme.apply(this, arguments);
	};
})();

/**
 * Returns the theme of the session for the notice of the theme
 * (SimpleToast.js) before a switch to the theme Fusion: the stored theme
 * (also Automatic) if the URL does not set it, else the current theme.
 */
EditorUi.prototype.getSimpleThemeBefore = function()
{
	var stored = mxSettings.getUi();

	return (urlParams['ui'] == null && !Editor.isFusionTheme(stored)) ?
		((stored != null) ? stored : '') : Editor.currentTheme;
};

/**
 * The themes that the notice of the theme offers (the values of the theme
 * menu, see SimpleToast.js).
 */
SimpleUi.themeNoticeThemes = ['', 'kennedy', 'dark', 'default', 'simple', 'sketch', 'min', 'atlas'];

/**
 * Returns the state of the notice of the theme (SimpleToast.js) from the
 * main settings with checked values, or null. Here, as a switch to the theme
 * Fusion from a session that did not load its scripts records it.
 */
SimpleUi.getThemeNotice = function()
{
	var value = null;

	try
	{
		var settings = (mxSettings.isMainSettings()) ? mxSettings.settings :
			((isLocalStorage) ? mxSettings.getMainSettings() : null);
		value = (settings != null) ? settings.modernNotice : null;
	}
	catch (e)
	{
		// Unreadable settings show no notice
		return {closed: true};
	}

	if (value == null || typeof value !== 'object')
	{
		return null;
	}

	var number = function(n)
	{
		return (typeof n === 'number' && isFinite(n)) ? n : 0;
	};

	return {previous: (mxUtils.indexOf(SimpleUi.themeNoticeThemes, value.previous) >= 0) ?
		value.previous : '', shown: number(value.shown), since: number(value.since),
		closed: value.closed === true, kind: (value.kind === 'new') ? 'new' : ''};
};

/**
 * Stores the given state of the notice of the theme in the main settings,
 * like mxSettings.setUi.
 */
SimpleUi.setThemeNotice = function(value)
{
	try
	{
		if (mxSettings.isMainSettings())
		{
			mxSettings.settings.modernNotice = value;
			mxSettings.save();
		}
		else if (isLocalStorage)
		{
			var settings = mxSettings.getMainSettings();
			settings.modernNotice = value;
			localStorage.setItem('.drawio-config', JSON.stringify(settings));
		}
	}
	catch (e)
	{
		// Ignores quota exceeded
	}
};

/**
 * Stores the given theme of before a switch to the theme Fusion and the time
 * of the switch for the notice of the theme, … ▸ Switch to Classic UI
 * (SimpleHelp.js) and the count of the days in the theme (logThemeSwitch).
 * The notice starts again: it shows at once and on the next starts (see
 * SimpleToast.js), also if it was closed before (the driver, 30 November
 * 2026: an easy way back until the user has really changed to Fusion, no
 * "Don't show again"; closed, which Close stored before, is no longer
 * written).
 */
SimpleUi.recordThemeNotice = function(before)
{
	SimpleUi.setThemeNotice({previous: (mxUtils.indexOf(SimpleUi.themeNoticeThemes,
		before) >= 0) ? before : '', shown: 0, since: Date.now(), closed: false});
};

/**
 * Returns the name of the given theme in the theme menu (Automatic as the
 * theme that it shows: Classic, or Simple on small screens and touch devices
 * outside the desktop app and embeds, as at the start, see
 * App.isAutomaticThemeSimple), for the notice of the theme and … ▸ Switch to
 * Classic UI.
 */
SimpleUi.getThemeName = function(theme)
{
	if (theme == null || theme == '')
	{
		theme = (typeof App !== 'undefined' && App.isAutomaticThemeSimple()) ? 'simple' : 'kennedy';
	}

	return mxResources.get((theme == 'kennedy' || theme == 'dark' || theme == 'default') ? 'classic' :
		((theme == 'min') ? 'minimal' : theme));
};

/**
 * Stores the start of a new user in Fusion (Editor.fusionThemeDefault): the
 * theme, so that the next starts open it, and the notice of the theme with
 * the kind new and Automatic as the theme of before, so that its first
 * starts offer the theme that Automatic gives (Use Classic, SimpleToast.js)
 * and … ▸ Switch to Classic UI switches to it. Once, in the editor of the
 * app, and only if nothing chose a theme in the meantime.
 */
EditorUi.prototype.storeFusionThemeDefault = function()
{
	if (Editor.fusionThemeDefault && Editor.modernTheme && !SimpleUi.defaultStored &&
		Editor.isSettingsEnabled() && mxSettings.isMainSettings() && mxSettings.settings != null)
	{
		SimpleUi.defaultStored = true;

		if (mxSettings.getUi() == null)
		{
			mxSettings.setUi('fusion');
			SimpleUi.setThemeNotice({previous: '', shown: 0, since: Date.now(), closed: false, kind: 'new'});
		}
	}
};

/**
 * THE OFFER TO THE USERS OF BEFORE (the driver, 30 November 2026: "for
 * classic users show them a hint saying we have a new UI, do you want to
 * test it"): where the theme Fusion is offered (Editor.fusionThemeOffered),
 * the users of Classic (also Automatic and dark) and the previous look of
 * Simple who never switched to Fusion see a hint on their first
 * fusionOfferShows starts once a file is loaded: "We have a new UI. Want to
 * try it?" with Try it, which switches to Fusion without a restart (the
 * notice of the theme then offers the way back), and Close, which closes it
 * for this session only. Not in Sketch, Minimal and Atlas (their own looks,
 * which a switch to Fusion restarts), not with a theme in the URL, in embeds
 * or chromeless views, not where the configuration hides the theme menu.
 * False shows it nowhere.
 */
Editor.fusionThemeOffer = true;

/**
 * The number of starts that show the offer, the milliseconds after which it
 * opens once the first file is loaded and after which it closes.
 */
SimpleUi.offerShows = 3;

EditorUi.prototype.fusionOfferWait = 1000;

EditorUi.prototype.fusionOfferDelay = 10000;

/**
 * Returns the number of starts that showed the offer (fusionOffer in the main
 * settings, a checked number).
 */
SimpleUi.getThemeOfferShown = function()
{
	try
	{
		var settings = (mxSettings.isMainSettings()) ? mxSettings.settings :
			((isLocalStorage) ? mxSettings.getMainSettings() : null);
		var value = (settings != null) ? settings.fusionOffer : null;

		return (value != null && typeof value === 'object' && typeof value.shown === 'number' &&
			isFinite(value.shown)) ? value.shown : 0;
	}
	catch (e)
	{
		// Unreadable settings show no offer
		return SimpleUi.offerShows;
	}
};

/**
 * Returns true if the offer is shown now (see Editor.fusionThemeOffer). Not
 * in the start of a new user whose Fusion failed to load
 * (Editor.fusionThemeDefault, App.leaveFusion), which offers nothing that
 * just failed: its next start is that of a user of before, as every start
 * stores the settings, and offers it.
 */
EditorUi.prototype.isFusionOfferDue = function()
{
	var menus = this.menus;

	return Editor.fusionThemeOffer && !Editor.fusionThemeDefault && Editor.fusionThemeOffered &&
		Editor.fusionThemeSupported &&
		!Editor.modernTheme && !Editor.modernAlias && (this.isDefaultTheme(Editor.currentTheme) ||
		Editor.currentTheme == 'simple') && urlParams['ui'] == null && urlParams['sketch'] != '1' &&
		urlParams['atlas'] != '1' && urlParams['embed'] != '1' && this.editor != null &&
		!this.editor.isChromelessView() &&
		this.isThemeMenuVisible() && (menus == null || menus.hiddenMenuItems == null ||
		!menus.hiddenMenuItems['theme']) && Editor.isSettingsEnabled() && mxSettings.isMainSettings() &&
		!Editor.isFusionTheme(mxSettings.getUi()) && SimpleUi.getThemeNotice() == null &&
		SimpleUi.getThemeOfferShown() < SimpleUi.offerShows && typeof UndoToast === 'function' &&
		this.container != null && this.diagramContainer != null;
};

/**
 * Shows the offer if it is due and returns its toast (else null), the toast
 * of the other themes (UndoToast), which never opens over another toast and
 * is replaced by the next one. Counts the start.
 */
EditorUi.prototype.showFusionOffer = function()
{
	// Never over an open toast, so an Undo of the first seconds keeps its
	// action; this start is not counted then, and the next one offers it
	if (!this.isFusionOfferDue() || (this.undoToast != null && this.undoToast.visible))
	{
		return null;
	}

	var ui = this;

	if (this.undoToast == null)
	{
		this.undoToast = new UndoToast(this);
	}

	this.fusionOfferOptions = {
		delay: this.fusionOfferDelay,
		closable: true,
		wrap: true,
		action: {label: mxResources.get('tryNewUi', null, 'Try it'), funct: function()
		{
			ui.setCurrentTheme('fusion');
		}}
	};

	this.undoToast.show(mxResources.get('newUiOffer', null, 'We have a new UI. Want to try it?'),
		this.fusionOfferOptions);

	mxSettings.settings.fusionOffer = {shown: SimpleUi.getThemeOfferShown() + 1};
	mxSettings.save();

	return this.undoToast;
};

/**
 * Shows the offer once the first file of the session is loaded (see
 * showFusionOffer, which checks it then), in the desktop app once its
 * stylesheet of the theme is checked (SimpleUi.checkDesktopCss), so that no
 * Try it is offered that cannot load the theme.
 */
EditorUi.prototype.scheduleFusionOffer = function()
{
	var ui = this;

	var show = function()
	{
		window.setTimeout(function()
		{
			SimpleUi.checkDesktopCss(function()
			{
				if (ui.editor != null && ui.editor.graph != null && ui.getCurrentFile() != null)
				{
					ui.showFusionOffer();
				}
			});
		}, ui.fusionOfferWait);
	};

	if (this.getCurrentFile() != null)
	{
		show();
	}
	else
	{
		var listener = function()
		{
			ui.editor.removeListener(listener);
			show();
		};

		this.editor.addListener('fileLoaded', listener);
	}
};

/**
 * The editor of the app stores the start of a new user in Fusion, checks the
 * stylesheet of the theme in the desktop app (SimpleUi.checkDesktopCss, so
 * that the theme menu lists Fusion only where it loads) and schedules the
 * offer to the users of the other themes once per session.
 */
(function()
{
	var editorUiInit = EditorUi.prototype.init;

	EditorUi.prototype.init = function()
	{
		editorUiInit.apply(this, arguments);

		if (typeof this.getCurrentFile === 'function' && this.editor != null &&
			!this.editor.isChromelessView())
		{
			this.storeFusionThemeDefault();
			SimpleUi.checkDesktopCss();

			if (!SimpleUi.offerScheduled && this.isFusionOfferDue())
			{
				SimpleUi.offerScheduled = true;
				this.scheduleFusionOffer();
			}
		}
	};
})();

/**
 * The names of the themes (the values of the theme menu) in the counts of
 * the switches (logThemeSwitch). Other values count as other.
 */
SimpleUi.themeLogNames = {'': 'auto', kennedy: 'classic', dark: 'classic', 'default': 'classic',
	simple: 'simple', sketch: 'sketch', min: 'minimal', atlas: 'atlas'};

/**
 * Returns the name of the given theme in the counts of the switches.
 */
SimpleUi.getThemeLogName = function(theme)
{
	theme = (theme != null) ? theme : '';

	return (Object.prototype.hasOwnProperty.call(SimpleUi.themeLogNames, theme)) ?
		SimpleUi.themeLogNames[theme] : 'other';
};

/**
 * Returns the name of the days since the last switch to the theme Fusion in
 * the counts of the switches back: 0, 1, 2 to 6, 7 to 27 and 28 or more, or
 * unknown without a recorded switch (a start with ui=fusion, or a stored
 * Fusion of before the notice).
 */
SimpleUi.getThemeDaysLogName = function(since, now)
{
	var days = (since > 0) ? Math.floor((now - since) / (24 * 60 * 60 * 1000)) : -1;

	return (days < 0) ? 'daysUnknown' : ((days <= 1) ? 'days' + days : ((days < 7) ? 'days2to6' :
		((days < 28) ? 'days7to27' : 'days28plus')));
};

/**
 * Counts a switch to or from the theme Fusion with the given value of the
 * theme menu in the counts of clicks (EditorUi.logUiClick, which counts only
 * in the sample of sessions, see EditorUi.uiLogRate): theme.toFusion.<the
 * theme of before>, theme.fromFusion.<the new theme> and
 * theme.fromFusion.<days since the switch to Fusion>. Only these fixed names
 * and their counts are sent: no names of files or pages and nothing that
 * identifies the user or the session (concept "Fusion-Ideen in Simple" 4.6).
 */
SimpleUi.logThemeSwitch = function(value)
{
	if (typeof EditorUi.logUiClick !== 'function')
	{
		return;
	}

	if (Editor.isFusionTheme(value) && !Editor.modernTheme)
	{
		EditorUi.logUiClick('theme.toFusion.' + SimpleUi.getThemeLogName(Editor.currentTheme));
	}
	else if (!Editor.isFusionTheme(value) && Editor.modernTheme)
	{
		var state = SimpleUi.getThemeNotice();
		EditorUi.logUiClick('theme.fromFusion.' + SimpleUi.getThemeLogName(value));
		EditorUi.logUiClick('theme.fromFusion.' + SimpleUi.getThemeDaysLogName(
			(state != null) ? state.since : 0, Date.now()));
	}
};

/**
 * A switch to the theme Fusion from a session that did not load the scripts
 * of the theme (which have the notice, recordSimpleThemeSwitch in
 * SimpleToast.js) records the theme of before here, also if the switch needs
 * a restart. The first switch without a restart loads the scripts
 * (doSetCurrentTheme) and shows the notice when it ends: the callback that
 * marks it is added before the switch adds its own (the callbacks of
 * SimpleUi.loadScripts run in their order). Later switches are recorded by
 * the notice itself.
 */
(function()
{
	var editorUiSetCurrentTheme = EditorUi.prototype.setCurrentTheme;

	EditorUi.prototype.setCurrentTheme = function(value)
	{
		var before = null;

		// Counts the switches to and from the theme (before the switch, which
		// changes the theme)
		SimpleUi.logThemeSwitch(value);

		// Any switch closes the offer (Try it closed it before), which is the
		// toast of the other themes and would else stay in Fusion
		if (this.undoToast != null && this.fusionOfferOptions != null &&
			this.undoToast.options === this.fusionOfferOptions)
		{
			this.undoToast.hide(true);
		}

		// Any switch drops a notice that waits (as in SimpleToast.js)
		if (typeof this.recordSimpleThemeSwitch !== 'function')
		{
			this.simpleThemeNoticePending = false;
		}

		if (typeof this.recordSimpleThemeSwitch !== 'function' && Editor.isFusionTheme(value) &&
			!Editor.modernTheme)
		{
			before = this.getSimpleThemeBefore();

			if (this.isSimpleThemeSwitchLive(value))
			{
				SimpleUi.loadScripts(mxUtils.bind(this, function(loaded)
				{
					if (loaded && this.simpleThemeSwitch != null)
					{
						this.simpleThemeNoticePending = true;
					}
				}));
			}
		}

		var result = editorUiSetCurrentTheme.apply(this, arguments);

		if (before != null)
		{
			SimpleUi.recordThemeNotice(before);
		}

		return result;
	};
})();

/**
 * Returns true if a switch to the given theme (a value of the theme menu) is
 * a switch to or from the theme Fusion that needs no restart: between Fusion
 * and Classic (also automatic and dark) or the previous look of Simple, in
 * the editor of the app.
 */
EditorUi.prototype.isSimpleThemeSwitchLive = function(value)
{
	var ui = this;

	var plain = function(theme)
	{
		return theme == 'simple' || ui.isDefaultTheme(theme);
	};

	var from = (Editor.modernTheme) ? 'fusion' : Editor.currentTheme;
	var to = (value != null) ? value : '';

	return ((from == 'fusion' && plain(to)) || (Editor.isFusionTheme(to) && plain(from))) &&
		!this.editor.isChromelessView() && this.format != null && this.menus != null;
};

/**
 * Ends a switch to or from the theme Fusion without a restart (see
 * doSetCurrentTheme): the shapes are built again in the new look (their
 * size, names and the search of the Shapes card are set when they are
 * built), and modernThemeChanged is fired.
 */
EditorUi.prototype.simpleThemeSwitched = function()
{
	if (this.sidebar != null)
	{
		this.sidebar.refresh();
	}

	this.fireEvent(new mxEventObject('modernThemeChanged'));
};

/**
 * Installs the hooks of Simple Modern that the start of another theme left
 * (SimpleUi.installHook and SimpleUi.install), in the order of a start in
 * the theme, so that the theme can be shown without a restart, and the hooks
 * of installAfter of the objects that were created before the scripts of the
 * theme loaded (the first switch into the theme loads them). Does nothing if
 * they are installed.
 */
EditorUi.prototype.installSimpleModern = function()
{
	if (Editor.isModernSession())
	{
		return;
	}

	Editor.modernInstalled = true;
	var hooks = SimpleUi.pendingHooks;
	SimpleUi.pendingHooks = [];

	for (var i = 0; i < hooks.length; i++)
	{
		hooks[i]();
	}

	var objs = [this.actions, this.menus, this.format, this.hoverIcons, this];
	var pending = [];

	for (var i = 0; i < objs.length; i++)
	{
		var list = (objs[i] != null) ? objs[i].simplePendingInstall : null;

		if (list != null)
		{
			delete objs[i].simplePendingInstall;

			for (var j = 0; j < list.length; j++)
			{
				pending.push({obj: objs[i], index: list[j].index, fn: list[j].fn});
			}
		}
	}

	// The hooks of installAfter of objects that were created before the
	// scripts loaded, in the order of a start: by object (in the order of
	// their creation in the constructor of EditorUi), then by script
	var index = SimpleUi.installCount;

	for (var i = 0; i < objs.length; i++)
	{
		for (var j = 0; j < SimpleUi.afterHooks.length && objs[i] != null; j++)
		{
			var hook = SimpleUi.afterHooks[j];

			if (hook.proto.isPrototypeOf(objs[i]) && (objs[i].simpleAfterHooks == null ||
				!objs[i].simpleAfterHooks[hook.id]))
			{
				objs[i].simpleAfterHooks = objs[i].simpleAfterHooks || {};
				objs[i].simpleAfterHooks[hook.id] = true;
				pending.push({obj: objs[i], index: index++, fn: hook.fn});
			}
		}
	}

	SimpleUi.installCount = index;

	pending.sort(function(a, b)
	{
		return a.index - b.index;
	});

	for (var i = 0; i < pending.length; i++)
	{
		pending[i].fn.call(pending[i].obj);
	}
};
