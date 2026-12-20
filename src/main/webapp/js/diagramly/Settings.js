/**
 * Copyright (c) 2006-2017, JGraph Holdings Ltd
 * Copyright (c) 2006-2017, draw.io AG
 */
/**
 * Contains current settings.
 */
var mxSettings =
{
	/**
	 * Defines current version of settings.
	 */
	currentVersion: 18,
	
	defaultFormatWidth: (screen.width < 600) ? '0' : '240',
	
	// NOTE: Hardcoded in index.html due to timing of JS loading
	key: Editor.settingsKey,

	getLanguage: function()
	{
		return mxSettings.settings.language;
	},
	setLanguage: function(lang)
	{
		mxSettings.settings.language = lang;
	},
	isMainSettings: function()
	{
		return mxSettings.key == '.drawio-config';
	},
	getMainSettings: function()
	{
		var value = localStorage.getItem('.drawio-config');

		if (value == null)
		{
			value = mxSettings.getDefaults();
			delete value.isNew;
		}
		else
		{
			value = JSON.parse(value);
			value.version = mxSettings.currentVersion;
		}

		return value;
	},
	getUi: function()
	{
		return (mxSettings.isMainSettings()) ? mxSettings.settings.ui :
			mxSettings.getMainSettings().ui;
	},
	setUi: function(ui)
	{
		if (mxSettings.isMainSettings())
		{
			mxSettings.settings.ui = ui;
			mxSettings.save();
		}
		else
		{
			var value = mxSettings.getMainSettings();
			value.ui = ui;
			localStorage.setItem('.drawio-config', JSON.stringify(value));
		}
	},
	getCurrentEdgeStyle: function()
	{
		return (mxSettings.settings != null) ? mxSettings.settings.currentEdgeStyle : null;
	},
	setCurrentEdgeStyle: function(value)
	{
		mxSettings.settings.currentEdgeStyle = value;
		mxSettings.save();
	},
	/**
	 * Returns the stored array of export presets for the given format or an
	 * empty array. The entries are unvalidated and must be sanitized by the
	 * caller (see EditorUi.sanitizeExportPreset).
	 */
	getExportPresets: function(format)
	{
		var presets = (mxSettings.settings != null) ?
			mxSettings.settings.exportPresets : null;

		if (presets != null && typeof presets === 'object' &&
			!Array.isArray(presets) && typeof format === 'string' &&
			Object.prototype.hasOwnProperty.call(presets, format) &&
			Array.isArray(presets[format]))
		{
			return presets[format];
		}

		return [];
	},
	/**
	 * Stores the given array of export presets for the given format.
	 */
	setExportPresets: function(format, value)
	{
		if (typeof format === 'string' && /^[a-z]+$/.test(format) &&
			Array.isArray(value))
		{
			var presets = mxSettings.settings.exportPresets;

			if (presets == null || typeof presets !== 'object' || Array.isArray(presets))
			{
				presets = {};
			}

			presets[format] = value;
			mxSettings.settings.exportPresets = presets;
			mxSettings.save();
		}
	},
	/**
	 * Returns the stored format and settings of the last export
	 * ({format, values}) or null. The value is unvalidated and must be
	 * sanitized by the caller (see EditorUi.sanitizeLastExport).
	 */
	getLastExport: function()
	{
		var value = (mxSettings.settings != null) ?
			mxSettings.settings.lastExport : null;

		return (value != null && typeof value === 'object' &&
			!Array.isArray(value)) ? value : null;
	},
	/**
	 * Stores the given format and settings of the last export
	 * (see EditorUi.storeLastExport).
	 */
	setLastExport: function(value)
	{
		if (mxSettings.settings != null)
		{
			mxSettings.settings.lastExport = value;
			mxSettings.save();
		}
	},
	getGridColor: function(darkMode)
	{
		var result = (darkMode) ? mxSettings.settings.darkGridColor :
			mxSettings.settings.gridColor;

		if (mxUtils.isLightDarkColor(result))
		{
			var ld = mxUtils.getLightDarkColor(result);
			result = (darkMode) ? ld.dark : ld.light;
		}

		return result;
	},
	setGridColor: function(gridColor, darkMode)
	{
		if (darkMode)
		{
			mxSettings.settings.darkGridColor = gridColor;
		}
		else
		{
			mxSettings.settings.gridColor = gridColor;
		}
	},
	getAutosave: function()
	{
		return mxSettings.settings.autosave;
	},
	setAutosave: function(autosave)
	{
		mxSettings.settings.autosave = autosave;
	},
	getResizeImages: function()
	{
		return mxSettings.settings.resizeImages;
	},
	setResizeImages: function(resizeImages)
	{
		mxSettings.settings.resizeImages = resizeImages;
	},
	getOpenCounter: function()
	{
		return mxSettings.settings.openCounter;
	},
	setOpenCounter: function(openCounter)
	{
		mxSettings.settings.openCounter = openCounter;
	},
	setCustomFonts: function(fonts)
	{
		mxSettings.settings.customFonts = fonts;
	},
	getCustomFonts: function()
	{
		//Convert from old format to the new one
		var custFonts = mxSettings.settings.customFonts || [];
		
		for (var i = 0 ; i < custFonts.length; i++)
		{
			if (typeof custFonts[i] === 'string')
			{
				custFonts[i] = {name: custFonts[i], url: null};
			}
		}
		
		return custFonts;
	},
	getLibraries: function()
	{
		return mxSettings.settings.libraries;
	},
	setLibraries: function(libs)
	{
		mxSettings.settings.libraries = libs;
	},
	addCustomLibrary: function(id)
	{
		// Makes sure to update the latest data from the localStorage
		mxSettings.load();
		
		//If the setting is incorrect, reset it to an empty array
		if (!Array.isArray(mxSettings.settings.customLibraries))
		{
			mxSettings.settings.customLibraries = [];
		}
		
		if (mxUtils.indexOf(mxSettings.settings.customLibraries, id) < 0)
		{
			// Makes sure scratchpad is below search in sidebar
			if (id === 'L.scratchpad')
			{
				mxSettings.settings.customLibraries.splice(0, 0, id);
			}
			else
			{
				mxSettings.settings.customLibraries.push(id);
			}
		}
		
		mxSettings.save();
	},
	removeCustomLibrary: function(id)
	{
		// Makes sure to update the latest data from the localStorage
		mxSettings.load();
		mxUtils.remove(id, mxSettings.settings.customLibraries);
		mxSettings.save();
	},
	getCustomLibraries: function()
	{
		return mxSettings.settings.customLibraries;
	},
	getPlugins: function()
	{
		return mxSettings.settings.plugins;
	},
	setPlugins: function(plugins)
	{
		mxSettings.settings.plugins = plugins;
	},
	getRecentColors: function()
	{
		return mxSettings.settings.recentColors;
	},
	setRecentColors: function(recentColors)
	{
		mxSettings.settings.recentColors = recentColors;
	},
	getRecentShapes: function()
	{
		return mxSettings.settings.recentShapes;
	},
	setRecentShapes: function(recentShapes)
	{
		mxSettings.settings.recentShapes = recentShapes;
	},
	getFormatWidth: function()
	{
		return parseInt(mxSettings.settings.formatWidth);
	},
	setFormatWidth: function(formatWidth)
	{
		mxSettings.settings.formatWidth = formatWidth;
	},
	// The width of the right panel in px that the user dragged (panelResize,
	// see EditorUi.updatePanelResizer in PanelHost.js) or null for the default
	getPanelWidth: function()
	{
		var value = parseInt(mxSettings.settings.panelWidth);

		return (isNaN(value) || value <= 0) ? null : value;
	},
	setPanelWidth: function(value)
	{
		if (value == null)
		{
			delete mxSettings.settings.panelWidth;
		}
		else
		{
			mxSettings.settings.panelWidth = value;
		}
	},
	getSidebarWidth: function()
	{
		return mxSettings.settings.sidebarWidth;
	},
	setSidebarWidth: function(sidebarWidth)
	{
		mxSettings.settings.sidebarWidth = sidebarWidth;
	},
	getCollapsedSections: function()
	{
		return mxSettings.settings.collapsedSections || {};
	},
	setCollapsedSections: function(collapsedSections)
	{
		mxSettings.settings.collapsedSections = collapsedSections;
	},
	getCollapsedLibraries: function()
	{
		return mxSettings.settings.collapsedLibraries || {};
	},
	setCollapsedLibraries: function(collapsedLibraries)
	{
		mxSettings.settings.collapsedLibraries = collapsedLibraries;
	},
	getLibraryOrder: function()
	{
		return mxSettings.settings.libraryOrder || null;
	},
	setLibraryOrder: function(order)
	{
		mxSettings.settings.libraryOrder = order;
	},
	getWindowState: function(name)
	{
		var states = mxSettings.settings.windowStates;

		return (states != null) ? states[name] : null;
	},
	setWindowState: function(name, state)
	{
		if (mxSettings.settings.windowStates == null)
		{
			mxSettings.settings.windowStates = {};
		}

		mxSettings.settings.windowStates[name] = state;
	},
	getPageFormat: function()
	{
		return mxSettings.settings.pageFormat;
	},
	setPageFormat: function(value)
	{
		mxSettings.settings.pageFormat = value;
	},
	getUnit: function()
	{
		return mxSettings.settings.unit || mxConstants.POINTS;
	},
	setUnit: function(value)
	{
		mxSettings.settings.unit = value;
	},
	isRulerOn: function()
	{
		return mxSettings.settings.isRulerOn;
	},
	setRulerOn: function(value)
	{
		mxSettings.settings.isRulerOn = value;
	},
	/**
	 * Pen only of Freehand and Brush (mxFreehand.setPenOnly), off by default.
	 */
	isPenOnly: function()
	{
		return mxSettings.settings.penOnly == true;
	},
	setPenOnly: function(value)
	{
		mxSettings.settings.penOnly = value;
	},
	/**
	 * Returns the choice of the user in Settings › Canvas of Fusion for the
	 * given feature of Editor.canvasFeatures (true or false), or null if the
	 * user chose none (see Editor.getFeatureUserValue).
	 */
	getCanvasFeature: function(name)
	{
		// Read on every Editor.isFeatureEnabled of Fusion, so without a copy:
		// only the known keys with true or false (parse sanitizes them too)
		var features = (mxSettings.settings != null) ? mxSettings.settings.canvasFeatures : null;

		return (features != null && typeof features === 'object' && typeof Editor !== 'undefined' &&
			mxUtils.indexOf(Editor.canvasFeatures, name) >= 0 &&
			Object.prototype.hasOwnProperty.call(features, name) &&
			typeof features[name] === 'boolean') ? features[name] : null;
	},
	/**
	 * Sets the choice of the user for the given feature of
	 * Editor.canvasFeatures: true or false, or null to remove it, so that the
	 * default of Fusion applies. Other names are ignored. The caller saves
	 * the settings.
	 */
	setCanvasFeature: function(name, value)
	{
		if (mxSettings.settings != null && typeof Editor !== 'undefined' &&
			mxUtils.indexOf(Editor.canvasFeatures, name) >= 0)
		{
			var features = mxSettings.sanitizeCanvasFeatures(
				mxSettings.settings.canvasFeatures) || {};

			if (value == null)
			{
				delete features[name];
			}
			else
			{
				features[name] = value === true;
			}

			if (Object.keys(features).length > 0)
			{
				mxSettings.settings.canvasFeatures = features;
			}
			else
			{
				delete mxSettings.settings.canvasFeatures;
			}
		}
	},
	/**
	 * Returns a new object with the keys of Editor.canvasFeatures of the given
	 * stored value whose values are true or false, or null if it has none:
	 * the stored settings are untrusted, so other keys (also __proto__ or
	 * constructor) and other values are dropped.
	 */
	sanitizeCanvasFeatures: function(value)
	{
		var result = null;

		if (value != null && typeof value === 'object' && !Array.isArray(value) &&
			typeof Editor !== 'undefined' && Editor.canvasFeatures != null)
		{
			for (var i = 0; i < Editor.canvasFeatures.length; i++)
			{
				var key = Editor.canvasFeatures[i];

				if (Object.prototype.hasOwnProperty.call(value, key) &&
					typeof value[key] === 'boolean')
				{
					result = (result != null) ? result : {};
					result[key] = value[key];
				}
			}
		}

		return result;
	},
	/**
	 * The values of the type and the arrow size of new connectors in
	 * Settings › Canvas of Fusion (Nr. 16 of the acceptance of Fusion, see
	 * EditorUi.prototype.applyNewConnectorKeys in SimpleCalm.js).
	 */
	newConnectorValues: {type: ['straight', 'orthogonal', 'curved'], arrowSize: ['small', 'large']},
	/**
	 * Returns the type or the arrow size (key type or arrowSize) of new
	 * connectors that the user chose in Settings › Canvas of Fusion, or null
	 * for the default of the theme.
	 */
	getNewConnector: function(key)
	{
		var value = mxSettings.sanitizeNewConnector((mxSettings.settings != null) ?
			mxSettings.settings.newConnector : null);

		return (value != null && Object.prototype.hasOwnProperty.call(value, key)) ? value[key] : null;
	},
	/**
	 * Sets the type or the arrow size of new connectors (see getNewConnector),
	 * null for the default of the theme. Other keys and values are ignored.
	 * The caller saves the settings.
	 */
	setNewConnector: function(key, value)
	{
		if (mxSettings.settings != null && Object.prototype.hasOwnProperty.call(
			mxSettings.newConnectorValues, key))
		{
			var current = mxSettings.sanitizeNewConnector(mxSettings.settings.newConnector) || {};

			if (value != null && mxUtils.indexOf(mxSettings.newConnectorValues[key], value) >= 0)
			{
				current[key] = value;
			}
			else
			{
				delete current[key];
			}

			if (Object.keys(current).length > 0)
			{
				mxSettings.settings.newConnector = current;
			}
			else
			{
				delete mxSettings.settings.newConnector;
			}
		}
	},
	/**
	 * Returns the look of the grid of the canvas that the user chose in
	 * Settings › Canvas of Fusion ('dots' or 'lines'), or null for the
	 * default of Fusion (see EditorUi.getSimpleGridStyle). The stored
	 * settings are untrusted: any other value is null.
	 */
	getGridType: function()
	{
		var value = (mxSettings.settings != null) ? mxSettings.settings.gridType : null;

		return (value === 'dots' || value === 'lines') ? value : null;
	},
	/**
	 * Sets the look of the grid of the canvas of Fusion (see getGridType),
	 * null or any other value for the default. The caller saves the
	 * settings.
	 */
	setGridType: function(value)
	{
		if (mxSettings.settings != null)
		{
			if (value === 'dots' || value === 'lines')
			{
				mxSettings.settings.gridType = value;
			}
			else
			{
				delete mxSettings.settings.gridType;
			}
		}
	},
	/**
	 * Returns a new object with the keys type and arrowSize of the given
	 * stored value whose values are in newConnectorValues, or null if it has
	 * none: the stored settings are untrusted, so other keys (also __proto__
	 * or constructor) and other values are dropped.
	 */
	sanitizeNewConnector: function(value)
	{
		var result = null;

		if (value != null && typeof value === 'object' && !Array.isArray(value))
		{
			for (var key in mxSettings.newConnectorValues)
			{
				if (Object.prototype.hasOwnProperty.call(value, key) && typeof value[key] === 'string' &&
					mxUtils.indexOf(mxSettings.newConnectorValues[key], value[key]) >= 0)
				{
					result = (result != null) ? result : {};
					result[key] = value[key];
				}
			}
		}

		return result;
	},
	/**
	 * Pen pressure of Brush (mxFreehand.setPenPressure): on if the level of
	 * Pressure is above 0, off by default.
	 */
	isPenPressure: function()
	{
		return mxSettings.getPenPressureLevel() > 0;
	},
	setPenPressure: function(value)
	{
		mxSettings.setPenPressureLevel((value) ? mxSettings.defaultPenPressureLevel : 0);
	},
	/**
	 * The level of Pressure of Brush, 0 (off, the default) to 10; the effect
	 * of mxFreehand is the level / 10. The switch Pen pressure of before (the
	 * key penPressure, which stays in sync for older versions) on is the
	 * recommended level. Where the switch disagrees with the level, an older
	 * version changed it after the level, so the switch wins.
	 */
	defaultPenPressureLevel: 5,
	maxPenPressureLevel: 10,
	getPenPressureLevel: function()
	{
		var value = mxSettings.settings.penPressureLevel;
		var on = mxSettings.settings.penPressure == true;
		value = (typeof value === 'number' && isFinite(value)) ?
			Math.max(0, Math.min(mxSettings.maxPenPressureLevel, Math.round(value))) : null;

		return (value != null && (value > 0) == on) ? value :
			((on) ? mxSettings.defaultPenPressureLevel : 0);
	},
	setPenPressureLevel: function(value)
	{
		value = (typeof value === 'number' && isFinite(value)) ?
			Math.max(0, Math.min(mxSettings.maxPenPressureLevel, Math.round(value))) : 0;
		mxSettings.settings.penPressureLevel = value;
		mxSettings.settings.penPressure = value > 0;
	},
	/**
	 * Hide on start of Draw (FreehandWindow.hideOptions): drawing starts
	 * without its window, off by default.
	 */
	isFreehandHiddenOnStart: function()
	{
		return mxSettings.settings.freehandHiddenOnStart == true;
	},
	setFreehandHiddenOnStart: function(value)
	{
		mxSettings.settings.freehandHiddenOnStart = value;
	},
	/**
	 * Show in toolbar of Draw in Fusion (EditorUi.isSimpleDrawInPill): true
	 * or false as the user chose it, null for the default of the theme.
	 */
	getFreehandInToolbar: function()
	{
		var value = mxSettings.settings.freehandInToolbar;

		return (value === true || value === false) ? value : null;
	},
	setFreehandInToolbar: function(value)
	{
		mxSettings.settings.freehandInToolbar = (value === true || value === false) ? value : null;
	},
	// The view of the page overview (PageOverview.js): tiles, list or null
	// for the default of the theme
	getPageOverviewView: function()
	{
		var value = mxSettings.settings.pageOverviewView;

		return (value == 'tiles' || value == 'list') ? value : null;
	},
	setPageOverviewView: function(value)
	{
		mxSettings.settings.pageOverviewView = value;
	},
	getDraftSaveDelay: function()
	{
		return mxSettings.settings.draftSaveDelay;
	},
	setDraftSaveDelay: function(value)
	{
		mxSettings.settings.draftSaveDelay = value;
	},
	getDefaults: function()
	{
		return {
			language: '',
			configVersion: Editor.configVersion,
			customFonts: [],
			libraries: Sidebar.prototype.defaultEntries,
			customLibraries: Editor.defaultCustomLibraries,
			plugins: [],
			recentColors: [],
			recentShapes: [],
			formatWidth: mxSettings.defaultFormatWidth,
			sidebarWidth: null,
			collapsedSections: {},
			collapsedLibraries: {},
			pageFormat: mxGraph.prototype.pageFormat,
			search: true,
			gridColor: mxGraphView.prototype.defaultGridColor,
			darkGridColor: mxGraphView.prototype.defaultDarkGridColor,
			darkMode: 'auto',
			autosave: !EditorUi.isElectronApp,
			resizeImages: null,
			openCounter: 0,
			version: mxSettings.currentVersion,
			// Only defined and true for new settings which haven't been saved
			isNew: true,
			unit: mxConstants.POINTS,
			isRulerOn: false,
			windowStates: {},
			// Persisted global current edge style (the toolbar dropdown's choice for
			// new edges when nothing is selected). null => use the theme default.
			currentEdgeStyle: null,
			// New settings need no reset of the floating toolbar (see parse)
			simpleFloatingToolbarReset: 1
		};
	},
	init: function()
	{
		mxSettings.settings = mxSettings.getDefaults();
	},
	save: function()
	{
		if (isLocalStorage && typeof(JSON) !== 'undefined')
		{
			try
			{
				delete mxSettings.settings.isNew;
				mxSettings.settings.version = mxSettings.currentVersion;
				localStorage.setItem(mxSettings.key, JSON.stringify(mxSettings.settings));
			}
			catch (e)
			{
				// ignores quota exceeded
			}
		}
	},
	load: function()
	{
		try
		{
			if (isLocalStorage && typeof(JSON) !== 'undefined')
			{
				mxSettings.parse(localStorage.getItem(mxSettings.key));
			}
		}
		catch (e)
		{
			if (window.console != null)
			{
				console.log('Error loading settings:', mxSettings.key, e);
			}
		}

		if (mxSettings.settings == null)
		{
			mxSettings.init();
		}
	},
	parse: function(value)
	{
		var config = (value != null) ? JSON.parse(value) : null;

		// A stored value that is not an object, eg. 1, would silently drop all
		// defaults below, including the page format
		if (config == null || typeof config !== 'object' ||
			(config.configVersion != Editor.configVersion) ||
			(Editor.config != null && Editor.config.override))
		{
			mxSettings.settings = null;
			mxSettings.init();
		}
		else
		{
			mxSettings.settings = config;

			// Only the known keys of Settings › Canvas with true or false
			var canvasFeatures = mxSettings.sanitizeCanvasFeatures(
				mxSettings.settings.canvasFeatures);

			if (canvasFeatures != null)
			{
				mxSettings.settings.canvasFeatures = canvasFeatures;
			}
			else
			{
				delete mxSettings.settings.canvasFeatures;
			}

			// The floating toolbar of shapes of Fusion comes back once where it
			// was stored off before 16 December 2026, by Hide floating toolbar
			// (simpleHideFloatingToolbar) or Floating toolbar of Settings ›
			// Canvas, also by Classic or Calm: the testers did not find it
			// again (the driver, 16 December 2026: "Hier sehe ich noch immer
			// keine Shape-Inline-Toolbar"). The marker keeps a choice after
			// that (getDefaults has it for new settings)
			if (mxSettings.settings.simpleFloatingToolbarReset !== 1)
			{
				delete mxSettings.settings.simpleHideFloatingToolbar;
				var features = mxSettings.settings.canvasFeatures;

				if (features != null && features.shapeInlineToolbars === false)
				{
					delete features.shapeInlineToolbars;

					if (Object.keys(features).length == 0)
					{
						delete mxSettings.settings.canvasFeatures;
					}
				}

				mxSettings.settings.simpleFloatingToolbarReset = 1;
			}

			// Only the known keys and values of new connectors (Settings › Canvas)
			var newConnector = mxSettings.sanitizeNewConnector(mxSettings.settings.newConnector);

			if (newConnector != null)
			{
				mxSettings.settings.newConnector = newConnector;
			}
			else
			{
				delete mxSettings.settings.newConnector;
			}

			// Only dots or lines as the grid type (Settings › Canvas)
			mxSettings.setGridType(mxSettings.settings.gridType);

			if (mxSettings.settings.plugins == null)
			{
				mxSettings.settings.plugins = [];
			}
			
			if (mxSettings.settings.recentColors == null)
			{
				mxSettings.settings.recentColors = [];
			}

			// Recent shapes of the sidebar (see Sidebar.addRecentShapes)
			if (!Array.isArray(mxSettings.settings.recentShapes))
			{
				mxSettings.settings.recentShapes = [];
			}

			if (mxSettings.settings.customFonts == null)
			{
				mxSettings.settings.customFonts = [];
			}
			
			if (mxSettings.settings.libraries == null)
			{
				mxSettings.settings.libraries = Sidebar.prototype.defaultEntries;
			}
			
			if (mxSettings.settings.customLibraries == null)
			{
				mxSettings.settings.customLibraries = Editor.defaultCustomLibraries;
			}
			
			if (mxSettings.settings.ui == null)
			{
				mxSettings.settings.ui = '';
			}
			
			if (mxSettings.settings.formatWidth == null)
			{
				mxSettings.settings.formatWidth = mxSettings.defaultFormatWidth;
			}
			
			if (mxSettings.settings.lastAlert != null)
			{
				delete mxSettings.settings.lastAlert;
			}

			// The choice of the grid button of Fusion, which is gone (the driver,
			// 11 December 2026): the look of the grid follows the width, the key
			// gridType and the choice of Settings › Canvas (gridType here,
			// EditorUi.getSimpleGridStyle)
			if (mxSettings.settings.simpleGridStyle != null)
			{
				delete mxSettings.settings.simpleGridStyle;
			}
			
			if (mxSettings.settings.pageFormat == null)
			{
				mxSettings.settings.pageFormat = mxGraph.prototype.pageFormat;
			}
			
			if (mxSettings.settings.search == null)
			{
				mxSettings.settings.search = true;
			}
			
			if (mxSettings.settings.gridColor == null)
			{
				mxSettings.settings.gridColor = mxGraphView.prototype.defaultGridColor;
			}

			if (mxSettings.settings.darkGridColor == null)
			{
				mxSettings.settings.darkGridColor = mxGraphView.prototype.defaultDarkGridColor;
			}
			
			if (mxSettings.settings.autosave == null)
			{
				mxSettings.settings.autosave = !EditorUi.isElectronApp;
			}
			else if (EditorUi.isElectronApp && localStorage.getItem('._autoSaveTrans_') == null) //Transition to no autosave
			{
				localStorage.setItem('._autoSaveTrans_', '1');
				mxSettings.settings.autosave = false;
				mxSettings.save();
			}
			
			if (mxSettings.settings.scratchpadSeen != null)
			{
				delete mxSettings.settings.scratchpadSeen;
			}
		}
	},
	clear: function() 
	{
		if (isLocalStorage)
		{
			localStorage.removeItem(mxSettings.key);
		}
	}
}

/**
 * Variable: mxLoadSettings
 * 
 * Optional global config variable to toggle loading the settings. Default is true.
 *
 * (code)
 * <script type="text/javascript">
 * 		var mxLoadSettings = false;
 * </script>
 * (end)
 */
if (typeof(mxLoadSettings) == 'undefined' || mxLoadSettings)
{
	// Loads initial content
	mxSettings.load();
}
