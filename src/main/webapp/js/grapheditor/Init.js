/**
 * Copyright (c) 2006-2021, JGraph Holdings Ltd
 * Copyright (c) 2006-2021, draw.io AG
 */

 // urlParams is null when used for embedding
window.urlParams = window.urlParams || {};

// Public global variables
// DOMPurify allows all data attributes by default, which let a label carry an
// attribute that the embedding application later expands into HTML. Denylisting
// the known-dangerous names cannot work because the host supplies those sinks,
// so data attributes are denied by default and the ones draw.io reads back off
// its own sanitized DOM are allowed explicitly below. Do not trim that list
// without checking the call sites: data-font-src is read by
// Graph.processFontAttributes for custom label fonts in the editor, the viewer
// and SVG export, data-action, data-title, data-message, data-link and
// data-effect are read off the sanitized status container in EditorUi, and
// data-lucid-type and data-lucid-content carry a Lucidchart paste.
// data-icon and data-icon-content stay denied explicitly: they are written by
// the SVG export on the icon wrappers it creates, and the script it injects
// writes their values to innerHTML when the reader hovers the shape. FORBID_ATTR
// is evaluated first, so they remain excluded even if later added to ADD_ATTR.
// ALLOWED_URI_REGEXP rejects javascript: anywhere in the value. It must not
// repeat a group per character, eg. /^((?!javascript:).)*$/i, which needs
// stack per character and throws for data URIs of a few MB.
// A page that shows the viewer can set the config without a script: until a
// script assigns a global, window[name] is the element of the page whose id or
// name is name, or a collection or frame of that name (DOM clobbering, eg. an
// img named DOM_PURIFY_CONFIG above the diagram in a wiki page). DOMPurify
// finds none of the settings below on such a value and uses its defaults, which
// allow every data attribute. So such a value is replaced: anything that is not
// an object, the window of a frame (window is unforgeable on every window, also
// of another origin, whose prototype is null and whose class string reads
// [object Object]) and an element or a collection (its class string, from
// Symbol.toStringTag, which no id, name or form input can shadow, also across
// frames, where instanceof Node is false). Every other object is a config that a
// script assigned and is kept, also one without a prototype, an instance of a
// class or an object of another frame (another Object.prototype), unless
// DOMPurify would not see all its settings: it copies only the own enumerable
// properties of the config, so an inherited setting (Object.create(base), a
// getter of a class) or a non-enumerable one would be dropped and the defaults
// of DOMPurify, which allow every data attribute, used in their place. The
// settings of DOMPurify are the names in upper case (ALLOW_DATA_ATTR, ...), so
// a name of that form on the config or its prototypes that is no own enumerable
// property also gets the config below. The assignment below makes the config a
// property of the window, which an element parsed after this file does not
// replace.
// The class string comes first: reading window off an object that inherits
// from a window (Object.create(window)) throws, as the getter of window is
// called on an object that is no window.
if (window.DOM_PURIFY_CONFIG != null && (typeof window.DOM_PURIFY_CONFIG !== 'object' ||
	Object.prototype.toString.call(window.DOM_PURIFY_CONFIG) !== '[object Object]' ||
	window.DOM_PURIFY_CONFIG.window === window.DOM_PURIFY_CONFIG ||
	(function(cfg)
	{
		for (var obj = cfg; obj != null; obj = Object.getPrototypeOf(obj))
		{
			var names = Object.getOwnPropertyNames(obj);

			for (var i = 0; i < names.length; i++)
			{
				if (/^[A-Z][A-Z0-9_]*$/.test(names[i]) &&
					!Object.prototype.propertyIsEnumerable.call(cfg, names[i]))
				{
					return true;
				}
			}
		}

		return false;
	})(window.DOM_PURIFY_CONFIG)))
{
	window.DOM_PURIFY_CONFIG = null;
}

window.DOM_PURIFY_CONFIG = window.DOM_PURIFY_CONFIG ||
    {ADD_TAGS: ['use', 'foreignObject'], FORBID_TAGS: ['form'],
    FORBID_ATTR: ['data-icon', 'data-icon-content'],
    ALLOWED_URI_REGEXP: /^(?!.*javascript:).*$/i,
    HTML_INTEGRATION_POINTS: {'foreignobject': true},
    ALLOW_DATA_ATTR: false,
    ADD_ATTR: ['target', 'content', 'pointer-events',
        'requiredFeatures', 'data-font-src', 'data-action',
        'data-title', 'data-message', 'data-link', 'data-effect',
        'data-lucid-type', 'data-lucid-content']};
window.MAX_REQUEST_SIZE = window.MAX_REQUEST_SIZE  || 10485760;
window.MAX_AREA = window.MAX_AREA || 15000 * 15000;

// URLs for save and export
// An element of the page can be any of these globals as it can be
// DOM_PURIFY_CONFIG above, and an <a> converts to its href: an
// <a id="STENCIL_PATH" href="https://..."> would load the shapes from there.
// So a URL or path is kept only if a script assigned a string (an empty string
// gets the default, as before), and the assignment makes it a property of the
// window, which an element parsed after this file does not replace.
// EXPORT_URL defaults only if unset so that a pre-configuration can set null
// to disable server-side export (see EditorUi.isRemoteExportEnabled); an
// object (an element, a collection or a frame) is no value of a script.
window.EXPORT_URL = (typeof window.EXPORT_URL === 'undefined' || typeof window.EXPORT_URL === 'function' ||
	(window.EXPORT_URL !== null && typeof window.EXPORT_URL === 'object')) ? '/export' : window.EXPORT_URL;
window.SAVE_URL = (typeof window.SAVE_URL === 'string' && window.SAVE_URL) || '/save';
window.OPEN_URL = (typeof window.OPEN_URL === 'string' && window.OPEN_URL) || '/open';
window.RESOURCES_PATH = (typeof window.RESOURCES_PATH === 'string' && window.RESOURCES_PATH) || 'resources';
window.RESOURCE_BASE = (typeof window.RESOURCE_BASE === 'string' && window.RESOURCE_BASE) ||
	window.RESOURCES_PATH + '/grapheditor';
window.STENCIL_PATH = (typeof window.STENCIL_PATH === 'string' && window.STENCIL_PATH) || 'stencils';
window.IMAGE_PATH = (typeof window.IMAGE_PATH === 'string' && window.IMAGE_PATH) || 'images';
window.STYLE_PATH = (typeof window.STYLE_PATH === 'string' && window.STYLE_PATH) || 'styles';
window.CSS_PATH = (typeof window.CSS_PATH === 'string' && window.CSS_PATH) || 'styles';
window.OPEN_FORM = (typeof window.OPEN_FORM === 'string' && window.OPEN_FORM) || 'open.html';

// Sets the base path, the UI language via URL param and configures the
// supported languages to avoid 404s. The loading of all core language
// resources is disabled as all required resources are in grapheditor.
// properties. Note that in this example the loading of two resource
// files (the special bundle and the default bundle) is disabled to
// save a GET request. This requires that all resources be present in
// each properties file since only one file is loaded.
// (The paths and the language are strings as the URLs above.)
window.mxBasePath = (typeof window.mxBasePath === 'string' && window.mxBasePath) || 'mxgraph';
window.mxImageBasePath = (typeof window.mxImageBasePath === 'string' && window.mxImageBasePath) || 'mxgraph/images';
window.mxLanguage = (typeof window.mxLanguage === 'string' && window.mxLanguage) || urlParams['lang'];
window.mxLanguages = window.mxLanguages || ['de', 'se'];
