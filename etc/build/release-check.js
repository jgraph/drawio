/**
 * Copyright (c) 2006-2026, JGraph Holdings Ltd
 * Copyright (c) 2006-2026, draw.io AG
 *
 * The release check of the bundles that run after app.min.js: fusion.min.js,
 * which a session of the theme Fusion loads with ?v=<release of app.min.js>,
 * and extensions.min.js, which every start outside developer mode loads.
 * github-build.xml writes this function in front of both bundles (property
 * release.check: without comments, indents and line breaks) and calls it
 * with the release of the bundle. It returns true if that is the release of
 * app.min.js (EditorUi.VERSION) or that is not known, else false: then
 * fusion.min.js runs nothing (SimpleUi.scriptsLoaded stays false, so the app
 * opens the previous look of Simple with the message to restart, as for a
 * failed load), and extensions.min.js runs anyway, as the start waits for it.
 *
 * Why: without a service worker the browser keeps js/app.min.js and
 * js/extensions.min.js for 30 days (unversioned URLs, the browser TTL of
 * Cloudflare for js/*), while the server answers every URL, ?v= or not, with
 * its current release. A cached app.min.js of an earlier release so ran the
 * scripts of a new one, which stopped half way with "StorageBrowser is not
 * defined" or "Editor.createGlyphImage is not a function" after they had
 * replaced methods of that app (client error log, 21 December 2026). So on
 * another release this also asks the network again for the older of the two
 * files with the HTTP cache bypassed, as SimpleUi.refreshRelease does, so
 * that the next start runs one release: app.min.js if the bundle is newer,
 * else the bundle itself (an edge or origin that answered with the last
 * deploy for a while). Not with a service worker, which answers from the
 * release it precached and replaces it at the next release, nor in the
 * desktop app, whose bundle has app.min.js and both bundles of one release.
 *
 * ES5 that the old apps run, one expression, every statement ended with a
 * semicolon (the build removes the line breaks), no dollar sign, which Ant
 * would read as a property, and no comment markers in strings or regular
 * expressions. The test fusion-bundle-release of test/simple-modern runs it
 * with app.min.js of earlier releases.
 */
(function(version)
{
	var app = (typeof EditorUi !== 'undefined' && EditorUi != null) ? EditorUi.VERSION : null;

	if (app == null || app == version)
	{
		return true;
	}

	try
	{
		// 1 if the bundle is newer than app.min.js, -1 if it is older, else 0
		// (eg. a release that is not a number)
		var a = String(version).split('.');
		var b = String(app).split('.');
		var newer = 0;

		for (var i = 0; i < Math.max(a.length, b.length) && newer == 0; i++)
		{
			var x = parseInt(a[i] || '0', 10);
			var y = parseInt(b[i] || '0', 10);

			if (isNaN(x) || isNaN(y))
			{
				break;
			}

			newer = (x > y) ? 1 : ((x < y) ? -1 : 0);
		}

		var own = (document.currentScript != null) ? document.currentScript.src : null;
		var main = null;
		var scripts = document.getElementsByTagName('script');

		for (var i = 0; i < scripts.length && main == null; i++)
		{
			var src = scripts[i].getAttribute('src');

			if (src != null && /(^|\/)app\.min\.js([?#]|$)/.test(src))
			{
				main = scripts[i].src;
			}
		}

		var url = (newer > 0) ? main : ((newer < 0) ? own : null);

		// Only if the bundle and app.min.js come from one origin: a host that
		// loads the bundles from another server (DRAWIO_SERVER_URL) next to
		// its own app.min.js deploys the two apart, so asking again for either
		// of them would never make them match
		if (url != null && url != '' && own != null && own != '' && main != null && main != '' &&
			new URL(main, window.location.href).origin == new URL(own, window.location.href).origin &&
			window.mxIsElectron !== true && typeof window.fetch === 'function' &&
			(navigator.serviceWorker == null || navigator.serviceWorker.controller == null))
		{
			// At most once an hour for the same two releases and the same file:
			// an edge or proxy that still answers with the old file would else
			// cost a download at every start, and each of the two bundles may
			// be the older one
			var key = '.drawio-release-refresh';
			var mark = version + ' ' + app + ' ' + url;
			var now = Date.now();
			var marks = null;

			try
			{
				marks = JSON.parse(window.localStorage.getItem(key));
			}
			catch (e)
			{
				marks = null;
			}

			marks = (marks != null && typeof marks === 'object') ? marks : {};

			if (!(now - marks[mark] < 3600000))
			{
				// Keeps the marks of the last hour
				var keep = {};

				for (var m in marks)
				{
					if (Object.prototype.hasOwnProperty.call(marks, m) && now - marks[m] < 3600000)
					{
						keep[m] = marks[m];
					}
				}

				keep[mark] = now;

				try
				{
					window.localStorage.setItem(key, JSON.stringify(keep));
				}
				catch (e)
				{
					// Ignores errors, such as no storage in a private window
				}

				window.fetch(url, {cache: 'reload', credentials: 'same-origin'})['catch'](function()
				{
					// Ignores errors, the next start loads it as before
				});
			}
		}
	}
	catch (e)
	{
		// Ignores errors, the next start loads it as before
	}

	return false;
})
