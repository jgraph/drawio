/**
 * Copyright (c) 2006-2026, JGraph Holdings Ltd
 * Copyright (c) 2006-2026, draw.io AG
 */
/**
 * The prelude of the viewer bundles (viewer.min.js, viewer-static.min.js and
 * atlas-viewer.min.js, the target app of etc/build/github-build.xml and
 * build-child.xml): the URLs and paths of the files that the viewer loads,
 * set before mxClient.js and Init.js read them.
 *
 * They point to viewer.diagrams.net. A script URL that ends in #base points
 * them to the server of the bundle, the path above its folder js/:
 * <script src="https://drawio.example.com/js/viewer-static.min.js#base">
 * loads MathJax from https://drawio.example.com/math4/es5 and so on, the
 * relative images of diagrams from there (DRAWIO_BASE_URL), and GraphViewer
 * opens the lightbox and Edit there (DRAWIO_VIEWER_BASE). That server must
 * have all the files of src/main/webapp, as a draw.io server or the Docker
 * image has, so only the marker turns it on: integrations that copy the
 * bundle alone to their own server (the monday app, the Forge apps) keep
 * viewer.diagrams.net. Browsers do not send the fragment, so caches and
 * service workers see the same URL.
 *
 * On another site some of those files are requests of another origin, which
 * need Access-Control-Allow-Origin from the server: the UI language
 * (resources/dia_*.txt), the fonts of STYLE_PATH (styles/fonts/*), the shapes
 * of viewer.min.js (shapes/*.js, loaded and evaluated; viewer-static.min.js
 * contains them) and the stencils of bundles without stencils.min.js
 * (stencils/*.xml). Without the header the viewer shows English, the default
 * font and no such shapes; scripts (MathJax) and images need no header. So
 * the editor never adds the marker by itself: a server that sends the header
 * sets DRAWIO_VIEWER_URL with it, which Embed > HTML and the HTML export use
 * as it is, eg. https://drawio.example.com/js/viewer-static.min.js#base.
 *
 * A URL or path is kept only if a script of the page assigned a string, not
 * an element of the page of that id or name (DOM clobbering, see
 * js/diagramly/Init.js).
 */
(function()
{
	var base = null;

	try
	{
		// The script element of the bundle while it runs (null for an inline
		// script). An element of the page named currentScript replaces
		// document.currentScript (DOM clobbering), not the getter of Document.
		// Node has no Document and gets the defaults.
		var script = Object.getOwnPropertyDescriptor(Document.prototype, 'currentScript').get.call(document);

		var src = (script instanceof HTMLScriptElement) ? script.getAttribute('src') || '' : '';

		// Only an absolute URL in the attribute, resolved against the address of
		// the page: script.src is resolved against the base URL of the document,
		// which a <base> of the page's markup after the script (async or defer)
		// could move to another server or, for //host, to http
		if (/^(https?:)?\/\//i.test(src))
		{
			var url = new URL(src, window.location.href);
			var path = url.pathname;
			var js = path.lastIndexOf('/js/');

			if ((url.protocol == 'https:' || url.protocol == 'http:') && url.hash == '#base' &&
				js >= 0 && path.indexOf('/', js + 4) < 0)
			{
				// The pathname encodes quotes, spaces and angle brackets, not
				// apostrophes and parentheses, which would end a URL in CSS (the
				// fonts of STYLE_PATH) or an attribute in single quotes
				base = url.origin + path.substring(0, js).replace(/\/+$/, '').
					replace(/['()]/g, function(c)
					{
						return '%' + c.charCodeAt(0).toString(16).toUpperCase();
					});
			}
		}
	}
	catch (e)
	{
		// The defaults
	}

	var host = (base != null) ? base : 'https://viewer.diagrams.net';

	window.PROXY_URL = (typeof window.PROXY_URL === 'string' && window.PROXY_URL) || host + '/proxy';
	window.STYLE_PATH = (typeof window.STYLE_PATH === 'string' && window.STYLE_PATH) || host + '/styles';
	window.SHAPES_PATH = (typeof window.SHAPES_PATH === 'string' && window.SHAPES_PATH) || host + '/shapes';
	window.STENCIL_PATH = (typeof window.STENCIL_PATH === 'string' && window.STENCIL_PATH) || host + '/stencils';
	window.DRAW_MATH_URL = (typeof window.DRAW_MATH_URL === 'string' && window.DRAW_MATH_URL) || host + '/math4/es5';
	window.GRAPH_IMAGE_PATH = (typeof window.GRAPH_IMAGE_PATH === 'string' && window.GRAPH_IMAGE_PATH) || host + '/img';
	window.mxImageBasePath = (typeof window.mxImageBasePath === 'string' && window.mxImageBasePath) || host + '/mxgraph/images';
	window.mxBasePath = (typeof window.mxBasePath === 'string' && window.mxBasePath) || host + '/mxgraph/';
	window.mxLoadStylesheets = window.mxLoadStylesheets || false;

	// The relative images of diagrams (GraphViewer.imageBaseUrl); Init.js sets
	// the default (app.diagrams.net) without the marker
	if (base != null)
	{
		window.DRAWIO_BASE_URL = (typeof window.DRAWIO_BASE_URL === 'string' && window.DRAWIO_BASE_URL) || base;
	}

	// The server of the bundle with #base, else null (GraphViewer.base). It is
	// no setting: assigned in every case, so neither an element of the page nor
	// a script before the bundle sets it
	window.DRAWIO_VIEWER_BASE = base;
})();
