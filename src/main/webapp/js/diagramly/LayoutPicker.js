/**
 * Copyright (c) 2006-2026, JGraph Holdings Ltd
 * Copyright (c) 2006-2026, draw.io AG
 */
/**
 * Choose Layout (the layout picker) and Layout Settings (a form for the
 * custom layout JSON), actions chooseLayout and layoutSettings.
 *
 * The picker shows a tile per layout with a picture of the selection or the
 * page laid out that way, a name and what the layout is for. The pictures
 * are layout runs on copies of the cells in small graphs (LayoutPreviews),
 * one after the other, with a limit on the number of cells and on the time,
 * after which the tiles show the layout of an example. A click on a tile
 * runs the layout as one undoable edit (applyLayoutList).
 *
 * The form edits the {layout, config} entries of a custom layout (see
 * EditorUi.resolveLayoutList). It writes only the keys of the config that
 * the user changed (EditorUi.mergeLayoutConfig), so keys that it does not
 * show keep their values, and the JSON stays in the same dialog under Edit
 * as JSON. Lists that the form can't show are edited as JSON. All values
 * go through Graph.createLayouts, which limits the ELK options with
 * Graph.sanitizeElkLayoutOptions.
 *
 * In app.min.js and base.min.js after diagramly/Menus.js.
 */
(function()
{
	/**
	 * Returns true in a session of the theme Fusion. Editor.isSimpleModern is
	 * defined in FusionTheme.js, which base.min.js (atlas.min.js,
	 * integrate.min.js) and the bundles of build-child.xml do not have, so
	 * the layout picker of layoutPicker=1 must not call it there.
	 */
	var isFusion = function()
	{
		return typeof Editor.isSimpleModern === 'function' && Editor.isSimpleModern();
	};

	/**
	 * Layout types of the form. layout is the name in the JSON, name the
	 * resource key of the label, shapes and levels the config keys and
	 * defaults of the spacings (Normal), spacings the [shapes, levels] of the
	 * other presets where they are not the factors of layoutSpacings, unset
	 * the [shapes, levels] that the layout uses without the keys where they
	 * are not the Normal ones (the settings show them for a list without the
	 * keys), connectors the choices of the connector style and checks the
	 * options with checkboxes. The trees and the org chart have more room at
	 * Compact and Normal than the factors would give (Kym, 30 November 2026:
	 * leaves edge to edge and levels very close at 10 and 20, only Airy
	 * looked good); without the keys they keep 20 (ELK's elk.spacing.nodeNode
	 * and Graph.getOrgChartSpacing).
	 */
	EditorUi.layoutTypes = {
		flow: {layout: 'elkLayered', name: 'layoutFlow', elk: 'layered', directions: true,
			shapes: ['elk.spacing.nodeNode', 30], levels: ['elk.layered.spacing.nodeNodeBetweenLayers', 30],
			connectors: ['orthogonal', 'straight', 'keep'], connector: 'orthogonal', corners: 'rounded',
			checks: ['resizeNodes', 'preserveOrigin']},
		tree: {layout: 'elkTree', name: 'layoutTree', elk: 'mrtree', directions: true,
			shapes: ['elk.spacing.nodeNode', 40], spacings: {compact: [25], airy: [60]}, unset: [20],
			connectors: ['auto', 'orthogonal', 'straight', 'keep'],
			connector: 'auto', corners: 'keep', checks: ['sharedStems', 'resizeNodes', 'preserveOrigin']},
		radial: {layout: 'elkRadial', name: 'radialTree', elk: 'radial',
			shapes: ['elk.spacing.nodeNode', 20], connectors: ['auto', 'orthogonal', 'straight', 'keep'],
			connector: 'auto', corners: 'keep', checks: ['resizeNodes', 'preserveOrigin']},
		mindmap: {layout: 'MindmapLayout', name: 'mindmap', shapes: ['nodeDistance', 10],
			levels: ['levelDistance', 40], checks: ['resetConnectionPoints']},
		orgChart: {layout: 'mxOrgChartLayout', name: 'orgChart', shapes: ['siblingSpacing', 30],
			levels: ['parentChildSpacing', 40], spacings: {compact: [20, 30], airy: [40, 60]},
			unset: [20, 20], checks: ['resetConnectionPoints']},
		balloon: {layout: 'BalloonTreeLayout', name: 'balloonTree', shapes: ['nodeDistance', 10],
			levels: ['levelDistance', 30], checks: ['resetConnectionPoints', 'straightConnectors']},
		organic: {layout: 'elkOrganic', name: 'layoutSpreadOut', elk: 'force',
			shapes: ['elk.spacing.nodeNode', 30], connectors: ['auto', 'orthogonal', 'straight', 'keep'],
			connector: 'auto', corners: 'keep', checks: ['resizeNodes', 'preserveOrigin']},
		circle: {layout: 'mxCircleLayout', name: 'circle', checks: ['resetConnectionPoints']},
		connectors: {layout: 'orthogonalEdge', name: 'layoutConnectorsOnly', shapes: ['shapeBufferDistance', 16]}
	};

	/**
	 * Order of the layout types in the form.
	 */
	EditorUi.layoutTypeOrder = ['flow', 'tree', 'radial', 'mindmap', 'orgChart',
		'balloon', 'organic', 'circle', 'connectors'];

	/**
	 * Tiles of the layout picker with the type, the direction and the resource
	 * keys of the name and of the hint: a tile for every type of the settings
	 * (EditorUi.layoutTypes), which have no types of their own (the driver, 30
	 * November 2026: the tile is the type). Org Chart is loaded with the tile
	 * (see isLayoutTypeLoadable).
	 */
	EditorUi.layoutPickerEntries = [
		{id: 'verticalFlow', type: 'flow', direction: 'DOWN', name: 'layoutFlowDown', hint: 'layoutFlowDownHint'},
		{id: 'horizontalFlow', type: 'flow', direction: 'RIGHT', name: 'layoutFlowRight', hint: 'layoutFlowRightHint'},
		{id: 'verticalTree', type: 'tree', direction: 'DOWN', name: 'layoutTreeDown', hint: 'layoutTreeDownHint'},
		{id: 'horizontalTree', type: 'tree', direction: 'RIGHT', name: 'layoutTreeRight', hint: 'layoutTreeRightHint'},
		{id: 'orgChart', type: 'orgChart', name: 'orgChart', hint: 'layoutOrgChartHint'},
		{id: 'radialTree', type: 'radial', name: 'radialTree', hint: 'layoutRadialHint'},
		{id: 'mindmap', type: 'mindmap', name: 'mindmap', hint: 'layoutMindmapHint'},
		{id: 'balloonTree', type: 'balloon', name: 'balloonTree', hint: 'layoutBalloonHint'},
		{id: 'organic', type: 'organic', name: 'layoutSpreadOut', hint: 'layoutSpreadOutHint'},
		{id: 'circle', type: 'circle', name: 'circle', hint: 'layoutCircleHint'},
		{id: 'tidyConnectors', type: 'connectors', name: 'layoutConnectorsOnly', hint: 'layoutConnectorsOnlyHint'}
	];

	/**
	 * Factors of the spacings of Compact, Normal and Airy.
	 */
	EditorUi.layoutSpacings = {compact: 0.5, normal: 1, airy: 2};

	/**
	 * Largest spacing of the form.
	 */
	EditorUi.maxLayoutSpacing = 1000;

	/**
	 * Returns true if the layouts of the given type are loaded.
	 */
	EditorUi.isLayoutTypeAvailable = function(type)
	{
		var t = EditorUi.layoutTypes[type];

		return t != null && (t.elk == null || (typeof ElkLayout !== 'undefined' &&
			ElkLayout.MENU_PRESETS != null)) && (type != 'orgChart' ||
			typeof mxOrgChartLayout !== 'undefined') && (type != 'connectors' ||
			typeof LibavoidRouting !== 'undefined');
	};

	/**
	 * Returns true if the layouts of the given type are not loaded but can be
	 * loaded with their tile: Org Chart online (EditorUi.loadOrgChartScripts,
	 * as Arrange › Layout › Org Chart of Classic loads it on demand). Its tile
	 * is disabled until it is loaded and removed if it cannot be loaded.
	 */
	EditorUi.prototype.isLayoutTypeLoadable = function(type)
	{
		return type == 'orgChart' && typeof mxOrgChartLayout === 'undefined' &&
			typeof EditorUi.loadOrgChartScripts === 'function' && !this.isOffline(true);
	};

	/**
	 * Returns a copy of the given object without the keys that change
	 * prototypes (the object is untrusted JSON).
	 */
	EditorUi.copyLayoutObject = function(obj)
	{
		var result = {};

		if (obj != null && typeof obj === 'object' && !Array.isArray(obj))
		{
			for (var key in obj)
			{
				if (Object.prototype.hasOwnProperty.call(obj, key) && key != '__proto__' &&
					key != 'constructor' && key != 'prototype')
				{
					result[key] = obj[key];
				}
			}
		}

		return result;
	};

	/**
	 * Returns the given value as a spacing of the form or the given default.
	 */
	EditorUi.getLayoutSpacing = function(value, defaultValue)
	{
		var n = (typeof value === 'number' || typeof value === 'string') ? parseFloat(value) : NaN;

		return (isFinite(n) && n >= 0) ? Math.min(EditorUi.maxLayoutSpacing, n) : defaultValue;
	};

	/**
	 * Returns the values of the form with the defaults of the given type and
	 * the spacings of the given preset (see layoutSpacings).
	 */
	EditorUi.getLayoutFormDefaults = function(type, preset)
	{
		var t = EditorUi.layoutTypes[type];
		var f = EditorUi.layoutSpacings[preset] || 1;
		var own = (t.spacings != null && EditorUi.layoutSpacings[preset] != null &&
			preset != 'normal') ? t.spacings[preset] : null;
		var values = {type: type, direction: 'DOWN', connector: t.connector || 'auto',
			corners: t.corners || 'keep', resizeNodes: false, preserveOrigin: true,
			sharedStems: true, resetConnectionPoints: false, straightConnectors: false};

		if (t.elk == 'layered' && typeof ElkLayout !== 'undefined' &&
			ElkLayout.CANONICAL_EDGE != null && ElkLayout.CANONICAL_EDGE.corners != null)
		{
			values.corners = ElkLayout.CANONICAL_EDGE.corners;
		}

		if (t.shapes != null)
		{
			values.shapes = (own != null) ? own[0] : Math.round(t.shapes[1] * f);
		}

		if (t.levels != null)
		{
			values.levels = (own != null) ? own[1] : Math.round(t.levels[1] * f);
		}

		if (type == 'connectors' && typeof LibavoidRouting !== 'undefined' &&
			isFinite(LibavoidRouting.shapeBufferDistance))
		{
			values.shapes = Math.round(LibavoidRouting.shapeBufferDistance * f);
		}

		return values;
	};

	/**
	 * Returns the preset of the spacings in the given values or null, also
	 * for types without spacings (circle).
	 */
	EditorUi.getLayoutSpacingPreset = function(values)
	{
		if (EditorUi.layoutTypes[values.type].shapes == null)
		{
			return null;
		}

		for (var key in EditorUi.layoutSpacings)
		{
			var defaults = EditorUi.getLayoutFormDefaults(values.type, key);

			if (defaults.shapes === values.shapes && defaults.levels === values.levels)
			{
				return key;
			}
		}

		return null;
	};

	/**
	 * Returns the values of the form for the given {layout, config} entry or
	 * null if the form can't show the entry. Container is true if the entry
	 * is applied to layout containers.
	 */
	EditorUi.getLayoutFormValues = function(entry, container)
	{
		entry = (entry != null && typeof entry === 'object') ? Graph.replaceLegacyLayout(entry) : null;

		if (entry == null || typeof entry.layout !== 'string')
		{
			return null;
		}

		var type = null;

		for (var key in EditorUi.layoutTypes)
		{
			if (EditorUi.layoutTypes[key].layout === entry.layout)
			{
				type = key;
			}
		}

		if (type == null)
		{
			return null;
		}

		var t = EditorUi.layoutTypes[type];
		var config = EditorUi.copyLayoutObject(entry.config);
		var values = EditorUi.getLayoutFormDefaults(type);
		var unset = t.unset || [];

		if (t.shapes != null)
		{
			values.shapes = EditorUi.getLayoutSpacing(config[t.shapes[0]],
				(unset[0] != null) ? unset[0] : values.shapes);
		}

		if (t.levels != null)
		{
			values.levels = EditorUi.getLayoutSpacing(config[t.levels[0]],
				(unset[1] != null) ? unset[1] : values.levels);
		}

		if (t.elk != null)
		{
			var direction = config['elk.direction'];

			// ELK lays out layered graphs from left to right by default
			values.direction = (direction == 'DOWN' || direction == 'RIGHT' || direction == 'UP' ||
				direction == 'LEFT') ? direction : ((t.elk == 'layered') ? 'RIGHT' : 'DOWN');

			if (t.elk == 'layered')
			{
				values.connector = (config.edgeStyle == 'keep') ? 'keep' :
					((config['elk.edgeRouting'] == 'POLYLINE' || config.edgeStyle == 'straight') ?
					'straight' : 'orthogonal');
			}
			else
			{
				values.connector = (config.edgeStyle == 'orthogonal' || config.edgeStyle == 'straight' ||
					config.edgeStyle == 'keep') ? config.edgeStyle : 'auto';
			}

			values.corners = (config.corners == 'straight' || config.corners == 'rounded' ||
				config.corners == 'curved') ? config.corners : 'keep';
			// Without the key, the ELK bridge resizes the shapes, but layout
			// containers get resizeNodes=false (see createContainerChildLayout)
			values.resizeNodes = (config.resizeNodes != null) ? !!config.resizeNodes : !container;
			values.preserveOrigin = config.preserveOrigin === true;
			values.sharedStems = config.sharedStems !== false;
		}
		else if (EditorUi.getLayoutDialog(entry.layout) != null)
		{
			var options = EditorUi.getLayoutDialogOptions(entry.layout, config);
			values.resetConnectionPoints = options.resetConnectionPoints === true;
			values.straightConnectors = options.straightConnectors === true;
		}
		else if (t.checks != null)
		{
			// Circle drops the connection points only with true (see
			// Graph.createLayouts), so a list without it shows it off
			for (var i = 0; i < t.checks.length; i++)
			{
				values[t.checks[i]] = config[t.checks[i]] === true;
			}
		}

		return values;
	};

	/**
	 * Returns the config of the layout of the given values of the form.
	 */
	EditorUi.getLayoutFormConfig = function(values)
	{
		var t = EditorUi.layoutTypes[values.type];
		var config = {};

		if (t.elk != null)
		{
			// Same options as the ELK dialog (see ElkLayout.runWithDialog)
			var layoutOptions = {};
			var runOptions = {applierOptions: {resizeParent: values.resizeNodes},
				corners: values.corners, preserveOrigin: values.preserveOrigin};

			if (t.directions)
			{
				layoutOptions['elk.direction'] = values.direction;
			}

			layoutOptions[t.shapes[0]] = values.shapes;

			if (t.levels != null)
			{
				layoutOptions[t.levels[0]] = values.levels;
			}

			if (t.elk == 'layered')
			{
				if (values.connector == 'straight')
				{
					layoutOptions['elk.edgeRouting'] = 'POLYLINE';
					runOptions.edgeStyleMode = 'straight';
				}
				else if (values.connector == 'keep')
				{
					runOptions.edgeStyleMode = 'keep';
				}
				else
				{
					layoutOptions['elk.edgeRouting'] = 'ORTHOGONAL';
					runOptions.edgeStyleMode = ((typeof ElkLayout !== 'undefined') ?
						(ElkLayout.CANONICAL_EDGE || {}).edgeStyleMode : null) ||
						'orthogonalEdgeStyle';
				}
			}
			else
			{
				runOptions.edgeStyleMode = values.connector;
			}

			if (values.type == 'tree' && !values.sharedStems)
			{
				runOptions.sharedStems = false;
			}

			config = Graph.elkOptionsToConfig(layoutOptions, runOptions);
		}
		else if (values.type == 'orgChart')
		{
			config = EditorUi.getOrgChartConfig(EditorUi.getOrgChartOptions(
				{parentChildSpacing: values.levels, siblingSpacing: values.shapes}));

			// Only with true, so the lists of before stay as they were (see
			// Graph.addOrgChartConnectorReset)
			if (values.resetConnectionPoints === true)
			{
				config.resetConnectionPoints = true;
			}
		}
		else
		{
			if (t.shapes != null)
			{
				config[t.shapes[0]] = values.shapes;
			}

			if (t.levels != null)
			{
				config[t.levels[0]] = values.levels;
			}

			if (t.checks != null)
			{
				for (var i = 0; i < t.checks.length; i++)
				{
					config[t.checks[i]] = values[t.checks[i]] === true;
				}
			}
		}

		return config;
	};

	/**
	 * Keeps the top left of the shapes that the given layout of the given
	 * graph moves where it was: the org chart starts its result at the top
	 * left of the page, which put a selection over the other shapes. The
	 * shapes and connectors of the parent whose geometries the layout wrote
	 * are moved by the same distance in the same edit. The initLayout of the
	 * entries of the tile Org Chart (createLayoutRuns), also of its pictures,
	 * in every theme (createLayoutFormEntry; Fusion's getSimpleOrgChartList).
	 * An org chart that routes all connectors afterwards (executeLayout, see
	 * Graph.addOrgChartConnectorReset) gets its shapes moved before, so the
	 * routes are for the places that this keeps.
	 */
	EditorUi.keepSimpleLayoutOrigin = function(graph, layout)
	{
		var name = (typeof layout.executeLayout === 'function') ? 'executeLayout' : 'execute';
		var execute = layout[name];

		layout[name] = function(parent)
		{
			var model = graph.model;
			var cells = [];
			var geos = [];

			for (var i = 0; i < model.getChildCount(parent); i++)
			{
				var child = model.getChildAt(parent, i);
				cells.push(child);
				geos.push(model.getGeometry(child));
			}

			model.beginUpdate();
			try
			{
				execute.apply(this, arguments);
				var changed = [];
				var before = null;
				var after = null;

				for (var i = 0; i < cells.length; i++)
				{
					var geo = model.getGeometry(cells[i]);

					if (geo != null && geo != geos[i] && model.getParent(cells[i]) == parent)
					{
						changed.push(cells[i]);

						if (model.isVertex(cells[i]) && geos[i] != null && !geo.relative)
						{
							before = (before == null) ? new mxPoint(geos[i].x, geos[i].y) :
								new mxPoint(Math.min(before.x, geos[i].x), Math.min(before.y, geos[i].y));
							after = (after == null) ? new mxPoint(geo.x, geo.y) :
								new mxPoint(Math.min(after.x, geo.x), Math.min(after.y, geo.y));
						}
					}
				}

				var dx = (before != null) ? before.x - after.x : 0;
				var dy = (before != null) ? before.y - after.y : 0;

				if (isFinite(dx) && isFinite(dy) && (dx != 0 || dy != 0))
				{
					for (var i = 0; i < changed.length; i++)
					{
						var geo = model.getGeometry(changed[i]).clone();
						geo.translate(dx, dy);
						model.setGeometry(changed[i], geo);
					}
				}
			}
			finally
			{
				model.endUpdate();
			}
		};
	};

	/**
	 * Returns the {layout, config} entry of the given values of the form.
	 * If a base entry of the same type and its values when the form showed
	 * it are given, then the config of the base gets the values that differ
	 * from the initial values and keeps all other keys, eg. the keys that
	 * the form does not show (see EditorUi.mergeLayoutConfig), and a flow or
	 * a tree whose direction changes gets directionSides if its config has
	 * no value for it. Else flows and trees get directionSides, as the tiles.
	 */
	EditorUi.createLayoutFormEntry = function(values, base, initial)
	{
		var t = EditorUi.layoutTypes[values.type];
		var config = EditorUi.getLayoutFormConfig(values);
		var entry = {layout: t.layout};

		if (base != null && initial != null && initial.type == values.type)
		{
			base = Graph.replaceLegacyLayout(base);
			entry = EditorUi.copyLayoutObject(base);
			entry.layout = t.layout;
			config = EditorUi.mergeLayoutConfig(EditorUi.copyLayoutObject(base.config),
				EditorUi.getLayoutFormConfig(initial), config);

			// A new direction frees the connection points on the sides of the
			// old one once, as the tiles do, also in a layout container, whose
			// childLayout never has directionSides (a one-shot, see
			// containerOneShotOptions; Codex's review of #2063: from top to
			// bottom switched to left to right, the connectors kept starting
			// at the bottom). A value in the config, eg. false, stays.
			if ((t.elk == 'layered' || t.elk == 'mrtree') && values.direction != initial.direction &&
				config.directionSides == null)
			{
				config.directionSides = true;
			}
		}

		else if (t.elk == 'layered' || t.elk == 'mrtree')
		{
			// The connectors of flows and trees start and end on the sides
			// of the direction, so connection points elsewhere go (see
			// Graph.addDirectionSides; jgraph/drawio-desktop#2620: from
			// left to right, every connector started at the bottom), also
			// after a change of the type in Layout Settings, which drops the
			// keys that the form does not show (Codex's review of #2056)
			config.directionSides = true;
		}

		entry.config = config;

		// The org chart starts at the top left of the page: a selection keeps
		// its place, as in Fusion (Claude's review of #1871)
		if (entry.layout == 'mxOrgChartLayout')
		{
			entry.initLayout = EditorUi.keepSimpleLayoutOrigin;
		}

		return entry;
	};

	/**
	 * Returns the custom layout of the tile of the layout picker with the
	 * given spacing preset: one style of corners for all connectors, and for
	 * flows and trees room for arrows of the given optional length between
	 * the levels and for the given optional length of the arrows at both
	 * ends of a connector (see getLayoutMarkers).
	 */
	EditorUi.getLayoutPickerList = function(pickerEntry, preset, markerSize, markerSpan)
	{
		var t = EditorUi.layoutTypes[pickerEntry.type];
		var values = EditorUi.getLayoutFormDefaults(pickerEntry.type, preset);
		var corners = ((typeof ElkLayout !== 'undefined') ?
			(ElkLayout.CANONICAL_EDGE || {}).corners : null) || 'rounded';

		if (pickerEntry.direction != null)
		{
			values.direction = pickerEntry.direction;
		}

		// One style of corners for all connectors of a tile
		if (t.elk != null && values.corners == 'keep')
		{
			values.corners = corners;
		}

		var entry = EditorUi.createLayoutFormEntry(values);
		var config = entry.config;

		if (pickerEntry.type == 'connectors')
		{
			// Connectors only: one style of corners and the ends on the
			// sides that face each other (see LibavoidRouting.routeCells)
			config.corners = corners;
			config.resetConnectionPoints = true;
			config.facingSides = true;
		}
		else if (pickerEntry.type == 'circle')
		{
			// Straight connectors between the centres (see
			// Graph.addConnectionPointReset), which the settings show as
			// Reset connection points: without it, the connection points of
			// a layout before stay and the arrows enter their shapes from the
			// far side (Kym, 30 November 2026)
			config.resetConnectionPoints = true;
		}
		else if (pickerEntry.type == 'mindmap' || pickerEntry.type == 'balloon')
		{
			// Straight connectors between the outlines, as orthogonal ones
			// of a tree before would cross the branches
			config.resetConnectionPoints = true;
			config.straightConnectors = true;
		}
		else if (t.elk != null || pickerEntry.type == 'orgChart')
		{
			EditorUi.addLayoutMarkerSpace(config, (t.elk != null) ? t.elk : pickerEntry.type,
				markerSize, EditorUi.getLayoutMinSpacing(pickerEntry.type), markerSpan);

			if (pickerEntry.type == 'orgChart')
			{
				// The connectors outside the tree get new routes without their
				// waypoints and fixed connection points, which went around the
				// shapes (Graph.addOrgChartConnectorReset, the driver's diagram
				// of 30 November 2026), which the settings show as Reset
				// connection points
				config.resetConnectionPoints = true;
			}
		}

		return [entry];
	};

	/**
	 * Maximum length of the arrows that the tiles of Arrange my diagram and
	 * Tidy up leave room for (see getLayoutMarkerSize), the distance of the
	 * connectors to the shapes between the levels of a flow (ELK's default
	 * of elk.layered.spacing.edgeNodeBetweenLayers), the length of the line
	 * before an arrow and the distance of the shared stems of mrtree to the
	 * parent (see addLayoutMarkerSpace).
	 */
	EditorUi.maxLayoutMarkerSize = 40;
	EditorUi.layoutEdgeNodeSpacing = 10;
	EditorUi.layoutMarkerGap = 6;
	EditorUi.layoutTreeStemOffset = 12;

	/**
	 * Adds room for arrows of the given length between the levels to the
	 * given config of an ELK layout with the given algorithm. In a flow
	 * (layered) the last segment of a bent connector is about the distance
	 * of the connectors to the shapes between the levels plus a few units,
	 * so that distance grows by the arrow, and a straight connector is the
	 * spacing between the levels, which is at least the arrows at both of
	 * its ends and layoutMarkerGap. A tree (mrtree) has one spacing for the
	 * shapes and the levels, and the last segment of a connector is that
	 * spacing minus layoutTreeStemOffset (shared stems, measured with ELK
	 * 0.9, within 1 unit), so the spacing is at least the offset, the arrow
	 * and layoutMarkerGap, and at least the arrows at both ends of a straight
	 * connector and layoutMarkerGap. The org chart (orgChart,
	 * mxOrgChartLayout) bends its connectors halfway between the levels
	 * (measured with its default type Hanger 4 and up to 3 children per
	 * parent, within 1 unit), so the spacing between the levels is at least
	 * twice the arrow and layoutMarkerGap, which leaves the arrow at each end
	 * its half. The optional markerSpan is the length
	 * of the arrows at both ends of a connector (see getLayoutMarkers,
	 * default is markerSize, a connector with one arrow). The optional
	 * minSpacing is the smallest spacing between the levels of the presets
	 * (see getLayoutMinSpacing): the spacing then grows by what that one
	 * lacks, so that the presets stay apart (Compact and Normal would else
	 * both be the smallest spacing with room). Other algorithms and length 0
	 * change nothing.
	 */
	EditorUi.addLayoutMarkerSpace = function(config, algorithm, markerSize, minSpacing, markerSpan)
	{
		var m = (typeof markerSize === 'number' && isFinite(markerSize) && markerSize > 0) ?
			Math.ceil(Math.min(markerSize, EditorUi.maxLayoutMarkerSize)) : 0;
		var span = Math.max(m, (typeof markerSpan === 'number' && isFinite(markerSpan) && markerSpan > 0) ?
			Math.ceil(Math.min(markerSpan, 2 * EditorUi.maxLayoutMarkerSize)) : 0);

		// Adds what the smallest preset lacks of the given room
		var grow = function(key, room)
		{
			var spacing = config[key];

			if (typeof spacing === 'number' && isFinite(spacing))
			{
				var base = (typeof minSpacing === 'number' && isFinite(minSpacing)) ?
					Math.min(spacing, minSpacing) : spacing;
				config[key] = spacing + Math.max(0, room - base);
			}
		};

		if (config != null && m > 0)
		{
			if (algorithm == 'layered')
			{
				var current = config['elk.layered.spacing.edgeNodeBetweenLayers'];
				config['elk.layered.spacing.edgeNodeBetweenLayers'] = Math.max(
					(typeof current === 'number' && isFinite(current)) ? current : 0,
					EditorUi.layoutEdgeNodeSpacing + m);
				grow('elk.layered.spacing.nodeNodeBetweenLayers', span + EditorUi.layoutMarkerGap);
			}
			else if (algorithm == 'mrtree')
			{
				grow('elk.spacing.nodeNode', Math.max(EditorUi.layoutTreeStemOffset + m, span) +
					EditorUi.layoutMarkerGap);
			}
			else if (algorithm == 'orgChart')
			{
				grow('parentChildSpacing', 2 * (m + EditorUi.layoutMarkerGap));
			}
		}

		return config;
	};

	/**
	 * Returns the smallest spacing between the levels of the presets of the
	 * given layout type (see layoutSpacings and getLayoutFormDefaults): of
	 * the levels if the type has them, else of the shapes (trees), or null if
	 * it has no spacings.
	 */
	EditorUi.getLayoutMinSpacing = function(type)
	{
		var t = EditorUi.layoutTypes[type];
		var result = null;

		if (t != null && (t.levels != null || t.shapes != null))
		{
			for (var key in EditorUi.layoutSpacings)
			{
				var values = EditorUi.getLayoutFormDefaults(type, key);
				var value = (t.levels != null) ? values.levels : values.shapes;
				result = (result == null) ? value : Math.min(result, value);
			}
		}

		return result;
	};

	/**
	 * Returns the scopes of the given scope (see getLayoutScope): one for
	 * each selected layout container, which each get the layout, else the
	 * scope itself.
	 */
	EditorUi.prototype.getLayoutScopes = function(scope)
	{
		return (scope == null) ? [] : ((scope.containers != null) ? scope.containers.map(function(container)
		{
			return {parent: container};
		}) : [scope]);
	};

	/**
	 * Returns the arrows of the connectors of the given scope (see
	 * getLayoutScopeCells and getLayoutScopes) as {size, span} in model
	 * units (see EditorUi.getLayoutMarkers). Takes linear time.
	 */
	EditorUi.prototype.getLayoutMarkers = function(scope)
	{
		var scopes = this.getLayoutScopes(scope);
		var result = {size: 0, span: 0};

		for (var i = 0; i < scopes.length; i++)
		{
			var cells = this.getLayoutScopeCells(scopes[i], 5000);

			if (cells != null)
			{
				var markers = EditorUi.getLayoutMarkers(this.editor.graph, cells);
				result.size = Math.max(result.size, markers.size);
				result.span = Math.max(result.span, markers.span);
			}
		}

		return result;
	};

	/**
	 * Returns the length of the longest arrow of the connectors of the given
	 * scope in model units or 0 if they have no arrows (see
	 * getLayoutMarkers). Takes linear time.
	 */
	EditorUi.prototype.getLayoutMarkerSize = function(scope)
	{
		return this.getLayoutMarkers(scope).size;
	};

	/**
	 * Returns the arrows of the connectors in the given cells of the given
	 * graph as {size, span} in model units: size is the length of the
	 * longest arrow, span the longest length of the arrows at both ends of a
	 * connector, both 0 if there are no arrows. The length of an arrow is the
	 * size of the marker and twice its stroke width and a bit, which is the
	 * length of the classic arrow of mxMarker (size + 2.12 * strokeWidth) and
	 * within 2 units of the block, open and diamond markers of the same size,
	 * at most maxLayoutMarkerSize.
	 */
	EditorUi.getLayoutMarkers = function(graph, cells)
	{
		var keys = [[mxConstants.STYLE_ENDARROW, mxConstants.STYLE_ENDSIZE],
			[mxConstants.STYLE_STARTARROW, mxConstants.STYLE_STARTSIZE]];
		var result = {size: 0, span: 0};

		for (var i = 0; i < cells.length; i++)
		{
			if (graph.model.isEdge(cells[i]))
			{
				var style = graph.getCellStyle(cells[i]);
				var sw = parseFloat(mxUtils.getValue(style, mxConstants.STYLE_STROKEWIDTH, 1));
				sw = (isFinite(sw) && sw > 0) ? sw : 1;
				var span = 0;

				for (var j = 0; j < keys.length; j++)
				{
					var marker = mxUtils.getValue(style, keys[j][0], mxConstants.NONE);

					if (marker != null && marker != '' && marker != mxConstants.NONE)
					{
						var size = parseFloat(mxUtils.getValue(style, keys[j][1],
							mxConstants.DEFAULT_MARKERSIZE));

						if (isFinite(size) && size > 0)
						{
							var length = Math.min(size + 2.12 * sw, EditorUi.maxLayoutMarkerSize);
							result.size = Math.max(result.size, length);
							span += length;
						}
					}
				}

				result.span = Math.max(result.span, span);
			}
		}

		return result;
	};

	/**
	 * Returns the length of the longest arrow of the connectors in the given
	 * cells of the given graph in model units or 0 if they have no arrows
	 * (see getLayoutMarkers).
	 */
	EditorUi.getLayoutMarkerSize = function(graph, cells)
	{
		return EditorUi.getLayoutMarkers(graph, cells).size;
	};

	/**
	 * Removes the fixed connection points of the connectors between the
	 * children of each of the given containers of the given graph (see
	 * BalloonTreeLayout.connectionPointKeys), wherever the connectors are
	 * stored, and gives them the given optional corners (rounded or sharp).
	 * Connectors to cells outside a container keep theirs, and so do the
	 * connectors that cannot move and the connectors between shapes that
	 * cannot move, or with one such shape if routing is true (the layout only
	 * routes connectors), as in the layouts of the page (see
	 * keepLockedGeometries). Takes linear time.
	 */
	EditorUi.resetLayoutConnectionPoints = function(graph, containers, corners, routing)
	{
		var model = graph.model;
		var edges = EditorUi.getContainerConnectors(graph, containers);

		if (edges.length > 0)
		{
			// The writes to the cells that cannot move are dropped
			EditorUi.keepLockedGeometries(graph, containers, function()
			{
				model.beginUpdate();
				try
				{
					for (var i = 0; i < BalloonTreeLayout.connectionPointKeys.length; i++)
					{
						graph.setCellStyles(BalloonTreeLayout.connectionPointKeys[i], null, edges);
					}

					if (corners == 'rounded' || corners == 'sharp')
					{
						graph.setCellStyles(mxConstants.STYLE_ROUNDED, (corners == 'rounded') ? '1' : '0', edges);
					}
				}
				finally
				{
					model.endUpdate();
				}
			}, null, routing === true)();
		}
	};

	/**
	 * Removes the connection points of the connectors between the children
	 * of each of the given layout containers of the given graph that are not
	 * on the sides of the given value of elk.direction once, on the click, as
	 * a flow or a tree with directionSides does on the page (see
	 * Graph.addDirectionSides), before the layouts of the containers run at
	 * the end of the edit: directionSides is never in their childLayout
	 * (containerOneShotOptions), so a connection point that the user sets
	 * afterwards stays. This includes the connectors in the groups in the
	 * containers, which the layout lays out too (Codex's review of #2056),
	 * and the connectors to the shapes in the shapes that the layout lays out
	 * as one shape, eg. a layout container in the container, which lose the
	 * connection point at the other end only (Codex's review of #2064).
	 * Connectors to cells outside a container keep theirs,
	 * as do hidden connectors and connectors to hidden shapes, and the
	 * writes to the cells that cannot move are dropped (see
	 * keepLockedGeometries). Only what changes is written.
	 */
	EditorUi.resetContainerDirectionSides = function(graph, containers, direction)
	{
		var model = graph.model;
		var climbed = new mxDictionary();

		// Skips the connectors to hidden shapes, as the layout does, and
		// takes those in the groups that the layout lays out too
		var edges = EditorUi.getContainerConnectors(graph, containers, true, climbed).filter(function(edge)
		{
			return graph.isCellVisible(edge) && graph.isCellVisible(model.getTerminal(edge, true)) &&
				graph.isCellVisible(model.getTerminal(edge, false));
		});

		// The layout moves the end of a connector at a shape in a shape that it
		// lays out as one shape up to that shape and never keeps its connection
		// point, so only the other end is freed, as on the page (the bridge
		// reads the connection points of the ends at their terminal only, see
		// Graph.addDirectionSides)
		var ends = graph.getOffSideConnectionEnds(edges, direction).filter(function(end)
		{
			var up = climbed.get(end.cell);

			if (up != null)
			{
				end.source = end.source && !up.source;
				end.target = end.target && !up.target;
			}

			return end.source || end.target;
		});

		if (ends.length > 0)
		{
			EditorUi.keepLockedGeometries(graph, containers, function()
			{
				graph.removeConnectionPointEnds(ends);
			})();
		}
	};

	/**
	 * Returns the connectors between the children of each of the given
	 * containers of the given graph, wherever the connectors are stored.
	 * If groups is true, then the children of the visible, expanded groups
	 * without a childLayout in the containers count as children too, at any
	 * depth and without the parts of shapes (children with a relative
	 * geometry), as the ELK layouts lay them out. If the optional
	 * mxDictionary climbed is given, then the connectors from such a child
	 * to a cell inside another, visible child (eg. a shape in a layout
	 * container in the container, a part of a shape or a shape in a
	 * collapsed group) count too, as the ELK layouts move their end at that
	 * cell up to the other child (Codex's review of #2064), and climbed gets
	 * {source, target} for each of them, with true for the moved end.
	 * Takes linear time, times the depth of the moved ends.
	 */
	EditorUi.getContainerConnectors = function(graph, containers, groups, climbed)
	{
		var model = graph.model;
		var seen = new mxDictionary();
		var edges = [];

		for (var i = 0; i < containers.length; i++)
		{
			var cells = new mxDictionary();
			var vertices = [];

			var add = function(parent, nested)
			{
				for (var j = 0; j < model.getChildCount(parent); j++)
				{
					var child = model.getChildAt(parent, j);
					var geo = model.getGeometry(child);

					if (model.isVertex(child) && (!nested || geo == null || !geo.relative))
					{
						cells.put(child, true);
						vertices.push(child);

						if (groups && model.getChildCount(child) > 0 &&
							graph.isCellVisible(child) && !graph.isCellCollapsed(child) &&
							graph.getCellStyle(child)['childLayout'] == null)
						{
							add(child, true);
						}
					}
				}
			};

			add(containers[i], false);

			// Returns the visible child that the layout of the given container
			// moves the end at the given cell up to, or null if the cell is
			// outside the container
			var climb = function(cell, container)
			{
				var parent = model.getParent(cell);

				while (parent != null && parent != container)
				{
					if (cells.get(parent) != null && graph.isCellVisible(parent))
					{
						return parent;
					}

					parent = model.getParent(parent);
				}

				return null;
			};

			for (var j = 0; j < vertices.length; j++)
			{
				var connected = model.getEdges(vertices[j]);

				for (var k = 0; k < connected.length; k++)
				{
					var src = model.getTerminal(connected[k], true);
					var trg = model.getTerminal(connected[k], false);

					if (seen.get(connected[k]) == null && src != null && trg != null)
					{
						var srcIn = cells.get(src) != null;
						var trgIn = cells.get(trg) != null;

						if (srcIn && trgIn)
						{
							seen.put(connected[k], true);
							edges.push(connected[k]);
						}
						else if (climbed != null && srcIn != trgIn &&
							climb((srcIn) ? trg : src, containers[i]) != null)
						{
							seen.put(connected[k], true);
							edges.push(connected[k]);
							climbed.put(connected[k], {source: !srcIn, target: !trgIn});
						}
					}
				}
			}
		}

		return edges;
	};

	/**
	 * Options of the custom layouts that change the connectors once, on the
	 * click, and never in the layout of a layout container, which runs again
	 * after every edit in it, so a connection point or the corners that the
	 * user sets afterwards stay: Connectors only (orthogonalEdge) drops the
	 * connection points and gives all connectors one style of corners (see
	 * getLayoutPickerList and applyLayoutList, which does it once), Org Chart
	 * drops the connection points and routes the connectors outside its tree
	 * once after the layouts of the containers (see routeContainerOrgCharts;
	 * the layout of a container does not route them, see
	 * Graph.addOrgChartConnectorReset, and Graph.createContainerOrgChartLayout
	 * reads only its own keys), Flow and Tree drop the connection points that
	 * are not on the sides of their direction once (directionSides, see
	 * resetContainerDirectionSides).
	 */
	EditorUi.containerOneShotOptions = {orthogonalEdge: ['resetConnectionPoints', 'corners'],
		mxOrgChartLayout: ['resetConnectionPoints'], elkLayered: ['directionSides'],
		elkTree: ['directionSides']};

	/**
	 * Options that change the connectors once, as containerOneShotOptions, but
	 * only from the tiles of Arrange my diagram and their settings
	 * (applyLayoutList): the tiles Mind map and Balloon tree drop the
	 * connection points and the style of the waypoints of the connectors of
	 * their trees once (see resetContainerTreeConnectors), as in the childLayout
	 * every edit in the container made them straight again and dropped the
	 * connection points that the user set (Claude's review of #1871). The
	 * switches of the dialogs Balloon Tree... and Mindmap... and of Edit Layout
	 * stay in the childLayout of a container, as the user turns them on there.
	 */
	EditorUi.containerTileOneShotOptions = {BalloonTreeLayout: ['resetConnectionPoints', 'straightConnectors'],
		MindmapLayout: ['resetConnectionPoints', 'straightConnectors']};

	/**
	 * Returns the options of the given {layout, config} entry that change the
	 * connectors once in layout containers (containerOneShotOptions, with
	 * containerTileOneShotOptions if tile is true) or null.
	 */
	EditorUi.getContainerOneShotKeys = function(entry, tile)
	{
		var layout = (entry != null && entry.config != null && typeof entry.layout === 'string') ?
			entry.layout : null;

		return (layout == null) ? null : ((Object.prototype.hasOwnProperty.call(
			EditorUi.containerOneShotOptions, layout)) ? EditorUi.containerOneShotOptions[layout] :
			((tile && Object.prototype.hasOwnProperty.call(EditorUi.containerTileOneShotOptions, layout)) ?
			EditorUi.containerTileOneShotOptions[layout] : null));
	};

	/**
	 * Returns true if the given {layout, config} entry is a balloon tree or a
	 * mindmap with resetConnectionPoints or straightConnectors (the values that
	 * the layout takes, see BalloonTreeLayout.isEnabled).
	 */
	EditorUi.isTreeConnectorReset = function(entry)
	{
		return (entry.layout == 'BalloonTreeLayout' || entry.layout == 'MindmapLayout') &&
			typeof BalloonTreeLayout !== 'undefined' &&
			(BalloonTreeLayout.isEnabled(entry.config.resetConnectionPoints) ||
			BalloonTreeLayout.isEnabled(entry.config.straightConnectors));
	};

	/**
	 * Returns true if the given {layout, config} entry is a flow or a tree
	 * with directionSides and without Keep style (see Graph.addDirectionSides).
	 */
	EditorUi.isDirectionSides = function(entry)
	{
		return (entry.layout == 'elkLayered' || entry.layout == 'elkTree') &&
			entry.config.directionSides === true && entry.config.edgeStyle != 'keep';
	};

	/**
	 * Removes the connection points (resetConnectionPoints) and the style of
	 * the waypoints (straightConnectors) of the connectors of the trees in the
	 * given layout containers once, as a balloon tree or a mindmap with the
	 * given config does on every run (the connectors of getTrees, see
	 * BalloonTreeLayout.writeTrees), for the options that the childLayout of
	 * the containers has not (see containerTileOneShotOptions). Only what
	 * changes is written.
	 */
	EditorUi.resetContainerTreeConnectors = function(graph, containers, config)
	{
		var model = graph.model;
		var keys = [];

		if (BalloonTreeLayout.isEnabled(config.resetConnectionPoints))
		{
			keys.push(BalloonTreeLayout.connectionPointKeys);
		}

		if (BalloonTreeLayout.isEnabled(config.straightConnectors))
		{
			keys.push(BalloonTreeLayout.straightKeys);
		}

		if (keys.length > 0)
		{
			var layout = new BalloonTreeLayout(graph);

			model.beginUpdate();
			try
			{
				for (var i = 0; i < containers.length; i++)
				{
					if (model.contains(containers[i]))
					{
						var edges = layout.getTrees(containers[i]).edges;

						for (var j = 0; j < edges.length; j++)
						{
							var style = layout.getEdgeStyle(edges[j], keys);

							if (style != model.getStyle(edges[j]))
							{
								model.setStyle(edges[j], style);
							}
						}
					}
				}
			}
			finally
			{
				model.endUpdate();
			}
		}
	};

	/**
	 * Returns the function that applies the options of the given list of
	 * layouts that the childLayout of a layout container has not (see
	 * getContainerLayoutSpec) once to the containers that it is called with,
	 * in the edit of applyLayoutToSelectedContainers, which writes their
	 * childLayout after it, or null if the list has none: Circle drops the
	 * connection points (the string circleLayout has no options), Connectors
	 * only drops them and gives the connectors one style of corners, also
	 * without the connectors that cannot move, Org Chart routes the
	 * connectors outside its tree, Mind map and Balloon tree drop the
	 * connection points and the style of the waypoints of the connectors of
	 * their trees (containerTileOneShotOptions), Flow and Tree drop the
	 * connection points that are not on the sides of their direction
	 * (directionSides); each entry of a list of several layouts too (Edit as
	 * JSON, Codex's review of #1933). For the tiles and the settings of
	 * Arrange my diagram (applyLayoutList) and Arrange > Layout (ElkLayout.run).
	 */
	EditorUi.prototype.createContainerOneShots = function(list)
	{
		var graph = this.editor.graph;
		var circle = Array.isArray(list) && list.length == 1 && list[0] != null &&
			list[0].layout == 'mxCircleLayout';
		var resets = [];

		for (var i = 0; Array.isArray(list) && i < list.length; i++)
		{
			var entry = list[i];

			// Flows and trees change the connectors once only with
			// directionSides: the ELK layouts ignore resetConnectionPoints
			if (entry != null && entry.config != null && typeof entry.config === 'object' &&
				(circle || EditorUi.getContainerOneShotKeys(entry, true) != null) &&
				((entry.config.resetConnectionPoints === true && entry.layout != 'elkLayered' &&
				entry.layout != 'elkTree') || EditorUi.isTreeConnectorReset(entry) ||
				EditorUi.isDirectionSides(entry)))
			{
				resets.push(entry);
			}
		}

		return (resets.length > 0) ? function(containers)
		{
			var orgChart = false;

			for (var i = 0; i < resets.length; i++)
			{
				// The org chart drops the connection points of the connectors
				// of its tree and routes the others, so the connectors that it
				// does not lay out (loops, to hidden shapes) keep them, as on
				// the page (Codex's review of #1933)
				if (resets[i].layout == 'mxOrgChartLayout')
				{
					orgChart = true;
				}
				else if (EditorUi.isTreeConnectorReset(resets[i]))
				{
					EditorUi.resetContainerTreeConnectors(graph, containers, resets[i].config);
				}
				else if (EditorUi.isDirectionSides(resets[i]))
				{
					EditorUi.resetContainerDirectionSides(graph, containers,
						resets[i].config['elk.direction']);
				}
				else
				{
					EditorUi.resetLayoutConnectionPoints(graph, containers, (!circle) ?
						resets[i].config.corners : null, EditorUi.isRoutingLayout(resets[i]));
				}
			}

			if (orgChart)
			{
				EditorUi.routeContainerOrgCharts(graph, containers);
			}
		} : null;
	};

	/**
	 * Routes the connectors between the children of each of the given layout
	 * containers of the given graph that are not in the tree of their org
	 * chart once, after the layout manager ran the layouts of the containers
	 * at the end of the current edit, in the same edit (see
	 * Graph.resetOrgChartConnectors), as the picture of the tile Org Chart
	 * shows them: the layout of a container routes only the connectors of its
	 * tree, so the others kept their waypoints of before (Codex's review of
	 * this change, 30 November 2026). The writes to the cells that cannot move are dropped (see
	 * keepLockedGeometries). Called inside the edit, whose end runs the
	 * listener of the layout manager first (it is added when the graph is
	 * created). An edit without changes until then (eg. a second click on Org
	 * Chart after the user gave a connector a waypoint, with the tree as it
	 * is) ends without the listener of the layout manager, and the routes are
	 * made at its end, whose changes become the edit (Codex's review of #1933).
	 * An error of the routes is logged, as LibavoidRouting.disable logs the
	 * errors of libavoid, so it does not end the edit without its step of
	 * undo and the repaint.
	 */
	EditorUi.routeContainerOrgCharts = function(graph, containers)
	{
		var model = graph.model;

		var remove = function()
		{
			model.removeListener(route);
			model.removeListener(end);
		};

		var route = function()
		{
			remove();
			var layout = new mxGraphLayout(graph);

			try
			{
				EditorUi.keepLockedGeometries(graph, containers, function()
				{
					model.beginUpdate();
					try
					{
						for (var i = 0; i < containers.length; i++)
						{
							if (model.contains(containers[i]))
							{
								graph.resetOrgChartConnectors(layout, containers[i]);
							}
						}
					}
					finally
					{
						model.endUpdate();
					}
				})();
			}
			catch (e)
			{
				if (EditorUi.logError != null)
				{
					EditorUi.logError('Error in routeContainerOrgCharts: ' + e.message, null, null, null, e);
				}
			}
		};

		var end = function()
		{
			if (model.updateLevel == 0 && model.currentEdit.isEmpty())
			{
				route();
			}
		};

		model.addListener(mxEvent.BEFORE_UNDO, route);
		model.addListener(mxEvent.END_UPDATE, end);
	};

	/**
	 * Returns the childLayout for the given custom layout in layout
	 * containers: circle is the circleLayout string, as the JSON form is not
	 * safe in containers (see setContainerChildLayout), and the other layouts
	 * a copy without the options of containerOneShotOptions, and of
	 * containerTileOneShotOptions if tile is true (the tiles of Arrange my
	 * diagram and their settings, see applyLayoutList).
	 */
	EditorUi.getContainerLayoutSpec = function(list, tile)
	{
		if (list.length == 1 && list[0] != null && list[0].layout == 'mxCircleLayout')
		{
			return 'circleLayout';
		}

		return list.map(function(entry)
		{
			var keys = EditorUi.getContainerOneShotKeys(entry, tile);

			if (keys != null)
			{
				var config = {};

				for (var key in entry.config)
				{
					// The list can be untrusted JSON (see createContainerChildLayout)
					if (Object.prototype.hasOwnProperty.call(entry.config, key) &&
						mxUtils.indexOf(keys, key) < 0 && key != '__proto__' &&
						key != 'constructor' && key != 'prototype')
					{
						config[key] = entry.config[key];
					}
				}

				entry = {layout: entry.layout, config: config};
			}

			return entry;
		});
	};

	/**
	 * Returns the given childLayout of layout containers (see
	 * getContainerLayoutSpec) of the given list for Run Last Layout: the
	 * flows and trees of the list with directionSides keep it (see
	 * isDirectionSides), which Run Last Layout applies once on the page and in
	 * selected containers, as the tiles do (see executeLayoutSpec). Other keys
	 * stay as in the childLayout, and so does a spec that is no array.
	 */
	EditorUi.getLastContainerLayoutSpec = function(spec, list)
	{
		if (!Array.isArray(spec) || !Array.isArray(list))
		{
			return spec;
		}

		return spec.map(function(entry, i)
		{
			var full = list[i];

			// getContainerLayoutSpec copied the entries without directionSides
			if (entry != null && entry !== full && entry.config != null &&
				typeof entry.config === 'object' && full != null && full.config != null &&
				typeof full.config === 'object' && EditorUi.isDirectionSides(full))
			{
				entry.config.directionSides = true;
			}

			return entry;
		});
	};

	/**
	 * Returns the given list of a tile of Arrange my diagram or its settings
	 * for the dialog Layout Settings of layout containers (More options...):
	 * a copy without the options that the tiles apply once
	 * (containerTileOneShotOptions), as the childLayout of the containers has
	 * them not (getContainerLayoutSpec) and the Apply of the dialog keeps the
	 * switches it shows in the childLayout (applyLayoutList with
	 * keepSwitches). Else an Apply without a change made Mind map and Balloon
	 * tree drop the connection points and the style of the waypoints of the
	 * connectors again after every edit in the container (Codex's pre-review
	 * of the merge of dev-ga into dev, 2 December 2026). The user can turn
	 * them on in the dialog. Other entries stay as they are, and so does a
	 * list that is no array.
	 */
	EditorUi.getContainerTileDialogList = function(list)
	{
		if (!Array.isArray(list))
		{
			return list;
		}

		return list.map(function(entry)
		{
			var keys = (entry != null && entry.config != null && typeof entry.config === 'object' &&
				typeof entry.layout === 'string' && Object.prototype.hasOwnProperty.call(
				EditorUi.containerTileOneShotOptions, entry.layout)) ?
				EditorUi.containerTileOneShotOptions[entry.layout] : null;

			if (keys != null)
			{
				var config = {};

				for (var key in entry.config)
				{
					// The list can be untrusted JSON (see createContainerChildLayout)
					if (Object.prototype.hasOwnProperty.call(entry.config, key) &&
						mxUtils.indexOf(keys, key) < 0 && key != '__proto__' &&
						key != 'constructor' && key != 'prototype')
					{
						config[key] = entry.config[key];
					}
				}

				entry = {layout: entry.layout, config: config};
			}

			return entry;
		});
	};

	/**
	 * Returns the given list as layout containers run it, for the picture of
	 * the dialog Layout Settings (showLayoutSettingsDialog): an ELK layout
	 * without resizeNodes keeps the sizes of the shapes, as Apply writes
	 * resizeNodes=false (EditorUi.createContainerChildLayout) and the switch
	 * Resize shapes shows it off (getLayoutFormValues; Codex on the branch
	 * voice/layout-settings-dialog). Other entries stay as they are, and so
	 * does a list that is no array (it shows its error).
	 */
	EditorUi.getContainerPreviewList = function(list)
	{
		if (!Array.isArray(list))
		{
			return list;
		}

		return list.map(function(entry)
		{
			var e = (entry != null && typeof entry === 'object') ? Graph.replaceLegacyLayout(entry) : null;

			if (e != null && typeof e.layout === 'string' &&
				Object.prototype.hasOwnProperty.call(Graph.elkLayoutAlgorithms, e.layout) &&
				(e.config == null || typeof e.config !== 'object' || e.config.resizeNodes == null))
			{
				// The list is untrusted JSON (copyLayoutObject)
				var config = EditorUi.copyLayoutObject(e.config);
				config.resizeNodes = false;
				e = EditorUi.copyLayoutObject(e);
				e.config = config;

				return e;
			}

			return entry;
		});
	};

	/**
	 * Returns the given list of a form with the changes that it made to base
	 * (the layout of a layout container when the form showed it) written into
	 * current (the layout of the container now, eg. after a change of a
	 * collaborator while the dialog was open; Codex on the branch
	 * voice/layout-settings-dialog): for one layout of the same name in all
	 * three, the config of current with the keys whose values differ in base
	 * and list (see EditorUi.mergeLayoutConfig), so the keys that the user
	 * did not change keep the values of current. Else (eg. the user or the
	 * collaborator chose another layout) the given list, which replaces it.
	 */
	EditorUi.rebaseLayoutList = function(list, base, current)
	{
		var one = function(l)
		{
			return (Array.isArray(l) && l.length == 1 && l[0] != null &&
				typeof l[0] === 'object') ? Graph.replaceLegacyLayout(l[0]) : null;
		};

		var entry = one(list);
		var prev = one(base);
		var now = one(current);

		if (entry != null && prev != null && now != null && typeof entry.layout === 'string' &&
			entry.layout == prev.layout && entry.layout == now.layout)
		{
			var result = EditorUi.copyLayoutObject(entry);
			result.config = EditorUi.mergeLayoutConfig(EditorUi.copyLayoutObject(now.config),
				EditorUi.copyLayoutObject(prev.config), EditorUi.copyLayoutObject(entry.config));

			// The form gives a new direction directionSides, which frees the
			// connection points of the old direction once (see
			// createLayoutFormEntry). If the layout has that direction now
			// already (eg. a collaborator chose it and then set a connection
			// point), then the direction does not change and nothing is freed
			// (Codex's review of #2064). A directionSides of base stays.
			var direction = function(e)
			{
				var values = EditorUi.getLayoutFormValues(e);

				return (values != null) ? values.direction : null;
			};

			if (result.config.directionSides === true && (prev.config == null ||
				typeof prev.config !== 'object' || prev.config.directionSides == null) &&
				direction(result) != null && direction(result) == direction(now))
			{
				delete result.config.directionSides;
			}

			return [result];
		}

		return list;
	};

	/**
	 * Returns what a layout run from the picker or the form lays out:
	 * {containers} for selected layout containers (see
	 * getSelectedLayoutContainers), {parent} for a selected group or the
	 * default parent and {parent, cells} for selected vertices with the same
	 * parent, where cells has the vertices and the connectors between them.
	 */
	EditorUi.prototype.getLayoutScope = function()
	{
		var graph = this.editor.graph;
		var model = graph.model;
		var containers = this.getSelectedLayoutContainers();

		if (containers.length > 0)
		{
			return {containers: containers, parent: containers[0]};
		}

		var vertices = [];
		var sel = graph.getSelectionCells();

		for (var i = 0; i < sel.length; i++)
		{
			if (model.isVertex(sel[i]))
			{
				vertices.push(sel[i]);
			}
		}

		// Groups like ElkLayout.run, but not tables, stacks and racks
		if (vertices.length == 1 && model.getChildCount(vertices[0]) > 1 &&
			graph.getCellStyle(vertices[0])['childLayout'] == null &&
			!graph.isTable(vertices[0]))
		{
			return {parent: vertices[0]};
		}
		else if (vertices.length > 1)
		{
			var parent = model.getParent(vertices[0]);
			var lookup = new mxDictionary();

			for (var i = 0; i < vertices.length; i++)
			{
				if (model.getParent(vertices[i]) != parent)
				{
					return {parent: graph.getDefaultParent()};
				}

				lookup.put(vertices[i], true);
			}

			var cells = vertices.slice();
			var edges = new mxDictionary();

			for (var i = 0; i < vertices.length; i++)
			{
				for (var j = 0; j < model.getEdgeCount(vertices[i]); j++)
				{
					var edge = model.getEdgeAt(vertices[i], j);

					if (!edges.get(edge) && lookup.get(model.getTerminal(edge, true)) &&
						lookup.get(model.getTerminal(edge, false)))
					{
						edges.put(edge, true);
						cells.push(edge);
					}
				}
			}

			return {parent: parent, cells: cells};
		}

		return {parent: graph.getDefaultParent()};
	};

	/**
	 * Returns the vertices and the connectors between them of the given scope
	 * (see getLayoutScope) or null if there are more than max cells.
	 */
	EditorUi.prototype.getLayoutScopeCells = function(scope, max)
	{
		var model = this.editor.graph.model;
		var cells = (scope.cells != null) ? scope.cells.slice() :
			(model.getChildren(scope.parent) || []).slice();

		return (cells.length <= max) ? cells : null;
	};

	/**
	 * Returns the ID of the tile of the layout picker that suits the given
	 * scope or null: a tree for trees without decisions, a flow for other
	 * graphs without cycles and spread out for graphs with cycles. Sequence
	 * diagrams (lifelines), which no tile suits, get no suggestion, as in
	 * Tidy up (see Tidy.classify), also in one of several selected layout
	 * containers (see isLayoutSequenceScope). Takes linear time.
	 */
	EditorUi.prototype.getSuggestedLayout = function(scope)
	{
		var graph = this.editor.graph;
		var model = graph.model;
		var cells = this.getLayoutScopeCells(scope, 5000);
		var result = null;

		if (cells != null && !this.isLayoutSequenceScope(scope))
		{
			var index = new mxDictionary();
			var vertices = [];
			var edges = [];
			var decisions = false;

			for (var i = 0; i < cells.length; i++)
			{
				if (model.isVertex(cells[i]))
				{
					var style = graph.getCellStyle(cells[i]);
					var shape = String(style[mxConstants.STYLE_SHAPE]);
					decisions = decisions || shape == 'rhombus' ||
						shape == 'mxgraph.flowchart.decision';
					index.put(cells[i], vertices.length);
					vertices.push([]);
				}
			}

			var incoming = [];

			for (var i = 0; i < vertices.length; i++)
			{
				incoming.push(0);
			}

			for (var i = 0; i < cells.length; i++)
			{
				if (model.isEdge(cells[i]))
				{
					var s = index.get(model.getTerminal(cells[i], true));
					var t = index.get(model.getTerminal(cells[i], false));

					if (s != null && t != null && s != t)
					{
						vertices[s].push(t);
						incoming[t]++;
						edges.push(cells[i]);
					}
				}
			}

			if (edges.length > 0)
			{
				// Kahn's algorithm finds cycles
				var queue = [];
				var counts = incoming.slice();
				var tree = true;
				var visited = 0;

				for (var i = 0; i < counts.length; i++)
				{
					tree = tree && counts[i] <= 1;

					if (counts[i] == 0)
					{
						queue.push(i);
					}
				}

				for (var i = 0; i < queue.length; i++)
				{
					var targets = vertices[queue[i]];
					visited++;

					for (var j = 0; j < targets.length; j++)
					{
						if (--counts[targets[j]] == 0)
						{
							queue.push(targets[j]);
						}
					}
				}

				if (visited < vertices.length)
				{
					result = 'organic';
				}
				else
				{
					result = (tree && !decisions) ? 'verticalTree' : 'verticalFlow';
				}
			}
		}

		return result;
	};

	/**
	 * Returns true if the given scope (see getLayoutScope) is a sequence
	 * diagram, which no layout suits (see getSuggestedLayout), or one of
	 * its selected layout containers, which all get the layout (see
	 * getLayoutScopes). Takes linear time.
	 */
	EditorUi.prototype.isLayoutSequenceScope = function(scope)
	{
		var scopes = this.getLayoutScopes(scope);

		for (var i = 0; i < scopes.length; i++)
		{
			var cells = this.getLayoutScopeCells(scopes[i], 5000);

			if (cells != null && EditorUi.isLayoutSequence(this.editor.graph.model, cells))
			{
				return true;
			}
		}

		return false;
	};

	/**
	 * Returns true if one of the given cells of the given model or their
	 * descendants, eg. in a group, is a lifeline: the rule of a sequence
	 * diagram of Tidy up, which also looks into groups (see Tidy.collect and
	 * Tidy.classify), on the styles as they are stored. Takes linear time.
	 */
	EditorUi.isLayoutSequence = function(model, cells)
	{
		var stack = cells.slice();

		while (stack.length > 0)
		{
			var cell = stack.pop();

			if (model.isVertex(cell))
			{
				if (/umlLifeline/.test(model.getStyle(cell) || ''))
				{
					return true;
				}

				for (var i = 0; i < model.getChildCount(cell); i++)
				{
					stack.push(model.getChildAt(cell, i));
				}
			}
		}

		return false;
	};

	/**
	 * Returns the descendants of the given cell and the connectors between
	 * them that are stored in other parents.
	 */
	EditorUi.prototype.getLayoutGroupCells = function(parent)
	{
		var model = this.editor.graph.model;
		var lookup = new mxDictionary();
		var result = [];
		var stack = [parent];

		while (stack.length > 0)
		{
			var cell = stack.pop();

			for (var i = 0; i < model.getChildCount(cell); i++)
			{
				var child = model.getChildAt(cell, i);
				lookup.put(child, true);
				result.push(child);
				stack.push(child);
			}
		}

		for (var i = 0, n = result.length; i < n; i++)
		{
			for (var j = 0; j < model.getEdgeCount(result[i]); j++)
			{
				var edge = model.getEdgeAt(result[i], j);

				if (!lookup.get(edge) && lookup.get(model.getTerminal(edge, true)) &&
					lookup.get(model.getTerminal(edge, false)))
				{
					lookup.put(edge, true);
					result.push(edge);
				}
			}
		}

		return result;
	};

	/**
	 * Names of the layouts that only route connectors and never move shapes
	 * (Connectors only, see isRoutingLayout).
	 */
	EditorUi.routingLayouts = ['orthogonalEdge', 'mxParallelEdgeLayout'];

	/**
	 * Returns true if the given {layout, config} entry only routes
	 * connectors (see routingLayouts and keepLockedGeometries).
	 */
	EditorUi.isRoutingLayout = function(entry)
	{
		entry = (entry != null && typeof entry === 'object') ? Graph.replaceLegacyLayout(entry) : null;

		return entry != null && mxUtils.indexOf(EditorUi.routingLayouts, entry.layout) >= 0;
	};

	/**
	 * Returns {layouts, routing} for the given custom layout, where routing
	 * has true for each layout that only routes connectors (see
	 * isRoutingLayout). Graph.createLayouts skips removed layouts, so each
	 * entry is created on its own. An entry with a function initLayout gets
	 * the graph and each of its layouts (Org Chart keeps its place,
	 * keepSimpleLayoutOrigin); stored specs are JSON, which has no
	 * functions, so only the code of the app sets it.
	 */
	EditorUi.createLayoutRuns = function(graph, list)
	{
		var result = {layouts: [], routing: []};

		for (var i = 0; i < list.length; i++)
		{
			var layouts = graph.createLayouts([list[i]]);

			for (var j = 0; j < layouts.length; j++)
			{
				if (list[i] != null && typeof list[i].initLayout === 'function')
				{
					list[i].initLayout(graph, layouts[j]);
				}

				result.layouts.push(layouts[j]);
				result.routing.push(EditorUi.isRoutingLayout(list[i]));
			}
		}

		return result;
	};

	/**
	 * Returns a function that runs the given function, a layout of the given
	 * cells and their descendants (wrapped in keepLockedGeometries, so that
	 * the labels are placed on the final routes), and then moves apart the
	 * labels of the connectors among them between the same two shapes that
	 * are on top of each other (see Graph.separateEdgeLabels; Kym, 7 Dec
	 * 2026), in the same edit. The labels of connectors that keep their
	 * geometries (see keepLockedGeometries with the given isLocked and
	 * routing) stay, the others go next to them.
	 */
	EditorUi.separateLayoutEdgeLabels = function(graph, cells, fn, isLocked, routing)
	{
		return function()
		{
			var result = fn.apply(this, arguments);
			var model = graph.getModel();
			var seen = new mxDictionary();
			var edges = [];

			var isKept = function(cell)
			{
				return cell != null && ((isLocked != null) ? isLocked(cell) :
					!graph.isCellMovable(cell));
			};

			var isFixed = function(edge)
			{
				var source = isKept(model.getTerminal(edge, true));
				var target = isKept(model.getTerminal(edge, false));

				return isKept(edge) || (source && target) ||
					(routing === true && (source || target));
			};

			// Connectors of Orthogonal Routing get their routes at the end of
			// the edit (see LibavoidRouting), so their labels stay
			var isAuto = function(cell)
			{
				return typeof LibavoidRouting !== 'undefined' &&
					typeof LibavoidRouting.isAutoEdge === 'function' &&
					LibavoidRouting.isAutoEdge(graph, cell);
			};

			for (var i = 0; i < cells.length; i++)
			{
				if (cells[i] != null && model.contains(cells[i]))
				{
					var found = model.filterDescendants(function(cell)
					{
						return model.isEdge(cell) && !seen.get(cell) && !isAuto(cell);
					}, cells[i]);

					for (var j = 0; j < found.length; j++)
					{
						seen.put(found[j], true);
						edges.push(found[j]);
					}
				}
			}

			graph.separateEdgeLabels(edges, isFixed);

			return result;
		};
	};

	/**
	 * Returns a function that runs the given function, which writes the
	 * geometries of a layout of the given cells, their descendants and their
	 * connectors, without its writes to the cells that cannot move (locked,
	 * movable=0, also in a locked layer or container, also the ends of the
	 * connectors in other parents and layers): shapes and connectors
	 * that cannot move keep their geometries and styles, connectors between
	 * two such shapes too. A connector from one such shape gets the geometry
	 * of the layout without its waypoints if the layout would have moved or
	 * resized the shape (also a locked container of it), as the waypoints are
	 * for the place where the shape is not, else its geometry of the layout.
	 * The routes that an org chart makes after it placed the shapes (see
	 * Graph.addOrgChartConnectorReset) are for the places where the shapes
	 * are, so the connectors at such shapes keep them (Codex's review of
	 * #1933). If routing is true (the layout only routes connectors, see
	 * isRoutingLayout), connectors at such shapes keep their geometries and
	 * styles, like the shapes keep their places (#1210). The layouts of the
	 * picker (ELK, trees, mind maps, circle) would else move locked shapes
	 * and connectors (w94m S2, M3). Without such cells the function runs as
	 * it is. The optional isLocked returns true for the cells that cannot
	 * move, eg. for the copies of a picture, whose layer is not the locked
	 * layer or container of the cells they copy (default is
	 * graph.isCellMovable).
	 */
	EditorUi.keepLockedGeometries = function(graph, cells, fn, isLocked, routing)
	{
		return function()
		{
			var model = graph.model;
			var locked = new mxDictionary();
			var visited = new mxDictionary();
			var checked = new mxDictionary();
			var stack = (cells != null) ? cells.slice() : [];
			var count = 0;

			var check = function(cell)
			{
				if (cell != null && !checked.get(cell))
				{
					checked.put(cell, true);

					if ((model.isVertex(cell) || model.isEdge(cell)) && ((isLocked != null) ?
						isLocked(cell) : !graph.isCellMovable(cell)))
					{
						locked.put(cell, true);
						count++;
					}
				}
			};

			// Cells, descendants and connectors, also connectors in other parents,
			// and the ends of the connectors, also in other parents and layers
			while (stack.length > 0)
			{
				var cell = stack.pop();

				if (cell != null && !visited.get(cell))
				{
					visited.put(cell, true);
					check(cell);

					if (model.isEdge(cell))
					{
						check(model.getTerminal(cell, true));
						check(model.getTerminal(cell, false));
					}

					for (var i = 0; i < model.getChildCount(cell); i++)
					{
						stack.push(model.getChildAt(cell, i));
					}

					for (var i = 0; i < model.getEdgeCount(cell); i++)
					{
						stack.push(model.getEdgeAt(cell, i));
					}
				}
			}

			if (count == 0)
			{
				return fn.apply(this, arguments);
			}

			var isKept = function(cell)
			{
				return cell != null && locked.get(cell) === true;
			};

			// Connectors whose ends are both kept or, for layouts that only
			// route connectors, one of them
			var isFixed = function(cell)
			{
				if (model.isEdge(cell))
				{
					var source = isKept(model.getTerminal(cell, true));
					var target = isKept(model.getTerminal(cell, false));

					return (source && target) || (routing === true && (source || target));
				}

				return false;
			};

			// Kept shapes that the layout would have moved or resized
			var blocked = new mxDictionary();

			// True if the layout would have moved or resized the given kept
			// shape or a kept ancestor (a locked container)
			var isBlocked = function(cell)
			{
				while (isKept(cell))
				{
					if (blocked.get(cell))
					{
						return true;
					}

					cell = model.getParent(cell);
				}

				return false;
			};

			// Connectors at a kept shape that got the waypoints of the layout
			// before it was known that the layout would have moved the shape
			var pending = [];

			var removePoints = function(cell, geo)
			{
				if (geo != null && geo.points != null && geo.points.length > 0 &&
					(isBlocked(model.getTerminal(cell, true)) ||
					isBlocked(model.getTerminal(cell, false))))
				{
					geo = geo.clone();
					geo.points = null;
				}

				return geo;
			};

			var ownGeometry = Object.prototype.hasOwnProperty.call(model, 'setGeometry');
			var ownStyle = Object.prototype.hasOwnProperty.call(model, 'setStyle');
			var setGeometry = model.setGeometry;
			var setStyle = model.setStyle;

			model.setGeometry = function(cell, geo)
			{
				if (isKept(cell) || isFixed(cell))
				{
					var current = model.getGeometry(cell);

					// Moves and resizes by less than a pixel don't count
					if (geo != null && model.isVertex(cell) && (current == null ||
						!(Math.abs(geo.x - current.x) < 1 && Math.abs(geo.y - current.y) < 1 &&
						Math.abs(geo.width - current.width) < 1 &&
						Math.abs(geo.height - current.height) < 1)))
					{
						blocked.put(cell, true);
					}

					return geo;
				}
				else if (!routed && geo != null && geo.points != null && geo.points.length > 0 && model.isEdge(cell) &&
					(isKept(model.getTerminal(cell, true)) || isKept(model.getTerminal(cell, false))))
				{
					var result = removePoints(cell, geo);

					if (result == geo)
					{
						pending.push(cell);
					}

					geo = result;
				}

				return setGeometry.call(this, cell, geo);
			};

			model.setStyle = function(cell, style)
			{
				return (isKept(cell) || isFixed(cell)) ? style : setStyle.apply(this, arguments);
			};

			// Shapes that the layout would have moved after it wrote their
			// connectors
			var flush = function()
			{
				for (var i = 0; i < pending.length; i++)
				{
					var geo = model.getGeometry(pending[i]);
					var next = removePoints(pending[i], geo);

					if (next != geo)
					{
						setGeometry.call(model, pending[i], next);
					}
				}

				pending = [];
			};

			// The routes after the places of the org chart (see
			// Graph.addOrgChartConnectorReset) are for the places of now
			var routed = false;
			var ownRoute = Object.prototype.hasOwnProperty.call(graph, 'resetOrgChartConnectors');
			var route = graph.resetOrgChartConnectors;

			if (typeof route === 'function')
			{
				graph.resetOrgChartConnectors = function()
				{
					flush();
					var previous = routed;
					routed = true;

					try
					{
						return route.apply(this, arguments);
					}
					finally
					{
						routed = previous;
					}
				};
			}

			try
			{
				var result = fn.apply(this, arguments);
				flush();

				return result;
			}
			finally
			{
				if (typeof route === 'function')
				{
					if (ownRoute)
					{
						graph.resetOrgChartConnectors = route;
					}
					else
					{
						delete graph.resetOrgChartConnectors;
					}
				}

				if (ownGeometry)
				{
					model.setGeometry = setGeometry;
				}
				else
				{
					delete model.setGeometry;
				}

				if (ownStyle)
				{
					model.setStyle = setStyle;
				}
				else
				{
					delete model.setStyle;
				}
			}
		};
	};

	/**
	 * Runs the given custom layout (see resolveLayoutList) in the given scope
	 * (see getLayoutScope, default is the current scope) and records it for
	 * Run Last Layout. Selected layout containers get the layout as their
	 * child layout. Each layout of the list is an undoable edit. If animate is
	 * false the cells move at once, else with the morph of executeLayout.
	 * The optional run ({depth, cancelled, failed}, see LayoutPanel.apply)
	 * tells the caller the edits of the list from the user's: its depth is
	 * above 0 while a layout of the list runs. A layout that prepared
	 * asynchronously (ELK) for a run that was cancelled meanwhile applies
	 * nothing, nor do the layouts after it, and an error sets failed. If
	 * keepSwitches is true (the dialog Layout Settings, see
	 * showLayoutSettingsDialog) layout containers keep the switches of Mind
	 * map and Balloon tree in their child layout, as the dialogs of the
	 * layouts do (containerTileOneShotOptions are for the tiles only).
	 */
	EditorUi.prototype.applyLayoutList = function(list, scope, done, animate, run, keepSwitches)
	{
		var graph = this.editor.graph;
		scope = (scope != null) ? scope : this.getLayoutScope();
		animate = animate !== false;

		if (scope.containers != null)
		{
			var spec = EditorUi.getContainerLayoutSpec(list, keepSwitches != true);

			// Run Last Layout gives the containers the child layout of now,
			// and frees the connection points as the click did (Codex's
			// review of #2056)
			if (spec != 'circleLayout')
			{
				this.lastLayoutSpec = EditorUi.getLastContainerLayoutSpec(spec, list);
			}

			// The options that the child layout has not (see
			// getContainerLayoutSpec) change the connectors in the containers
			// once, in the same edit, as in the pictures
			this.applyLayoutToSelectedContainers(spec, this.createContainerOneShots(list));

			if (done != null)
			{
				done();
			}

			return;
		}

		var runs = EditorUi.createLayoutRuns(graph, list);
		var layouts = runs.layouts;
		var parent = scope.parent;
		this.lastLayoutSpec = list;

		if (scope.cells != null)
		{
			// Connectors outside the selection stay (see scopeLayoutsToCells)
			this.scopeLayoutsToCells(layouts, scope.cells, true);

			// Keeps ignoring ties (see Graph.createLayouts)
			for (var i = 0; i < layouts.length; i++)
			{
				if (typeof ElkLayout !== 'undefined' && layouts[i] instanceof ElkLayout)
				{
					layouts[i].cellFilter = graph.createTieFilter(layouts[i].cellFilter);
				}
			}
		}
		else if (parent != graph.getDefaultParent())
		{
			// Layouts that don't take their cells from the parent (libavoid
			// routes the selected or all connectors of the page) get the cells
			// of the selected group
			var adapters = [];

			for (var i = 0; i < layouts.length; i++)
			{
				if (layouts[i].cellFilter === null && (typeof ElkLayout === 'undefined' ||
					!(layouts[i] instanceof ElkLayout)))
				{
					adapters.push(layouts[i]);
				}
			}

			if (adapters.length > 0)
			{
				this.scopeLayoutsToCells(adapters, this.getLayoutGroupCells(parent));
			}
		}

		var idx = 0;
		var finished = false;

		// Locked shapes keep their geometries (w94m S2, M3). On the page, the
		// cells of all layers, as Connectors only routes the connectors of all
		// layers (LibavoidRouting.getTargetEdges, review of #1243)
		var lockedCells = (scope.cells != null) ? scope.cells :
			((parent == graph.getDefaultParent()) ? [graph.model.getRoot()] : [parent]);

		// The labels that a layout moves apart are those of the cells that it
		// lays out: on the page, of the active layer, which the picture of the
		// tile shows (Codex's review of #2168); Connectors only takes all
		// layers, as it routes the connectors of all layers
		var labelCells = (scope.cells != null) ? scope.cells : [parent];

		// Ends the list once, also after an error or if the parent is gone
		// (the layouts after it do not run)
		var finish = function()
		{
			idx = layouts.length;

			if (!finished)
			{
				finished = true;

				if (done != null)
				{
					done();
				}
			}
		};

		var fail = mxUtils.bind(this, function(e)
		{
			if (run != null)
			{
				run.failed = true;
			}

			this.handleError(e);
			finish();
		});

		// The edit of the layout is added before post (see executeLayout),
		// which runs also if the layout throws
		var execute = mxUtils.bind(this, function(exec, routing, post)
		{
			var ended = false;

			if (run != null)
			{
				run.depth++;
			}

			this.executeLayout(EditorUi.separateLayoutEdgeLabels(graph,
				(routing) ? lockedCells : labelCells,
				EditorUi.keepLockedGeometries(graph, lockedCells, exec, null, routing),
				null, routing), animate, function()
			{
				if (!ended)
				{
					ended = true;

					if (run != null)
					{
						run.depth--;
					}
				}

				post();
			});
		});

		var next = mxUtils.bind(this, function()
		{
			if (idx >= layouts.length || (run != null && run.cancelled))
			{
				finish();

				return;
			}

			var routing = runs.routing[idx];
			var layout = layouts[idx++];

			if (typeof layout.prepare === 'function')
			{
				var spinning = this.spinner.spin(document.body, mxResources.get('loading'));

				layout.prepare(parent, mxUtils.bind(this, function(err, apply)
				{
					if (spinning)
					{
						this.spinner.stop();
					}

					if (err != null)
					{
						fail(err);
					}
					else if (graph.model.contains(parent) && (run == null || !run.cancelled))
					{
						// executeLayout runs its callback also if the layout
						// throws, the layouts after it must not run then
						var failed = false;

						this.tryAndHandle(mxUtils.bind(this, function()
						{
							execute(function()
							{
								failed = true;
								apply();
								failed = false;
							}, routing, function()
							{
								if (!failed)
								{
									next();
								}
							});
						}), fail);
					}
					else
					{
						finish();
					}
				}));
			}
			else
			{
				// executeLayout runs its callback also if the layout throws,
				// the layouts after it must not run then
				var failed = false;

				this.tryAndHandle(mxUtils.bind(this, function()
				{
					execute(function()
					{
						failed = true;
						layout.execute(parent);

						// Like Arrange > Layout > Circle
						if (layout instanceof mxCircleLayout && graph.model.isVertex(parent))
						{
							graph.updateGroupBounds([parent], graph.gridSize * 2, true);
						}

						failed = false;
					}, routing, function()
					{
						if (!failed)
						{
							next();
						}
					});
				}), fail);
			}
		});

		next();
	};

	/**
	 * Pictures of layouts of the cells of the given scope (see
	 * getLayoutScope) in small graphs. The layouts run one after the other.
	 * Scopes with more than maxCells cells, and the pictures of a pass (see
	 * startPass) after its layouts took timeLimit ms, show the layout of an
	 * example.
	 */
	var LayoutPreviews = function(editorUi, scope)
	{
		this.editorUi = editorUi;
		this.graph = editorUi.editor.graph;
		this.jobs = [];
		this.graphs = [];
		this.time = 0;
		this.pass = 0;
		this.setScope(scope);
	};

	/**
	 * Copies the cells of the given scope for the next pictures. The pictures
	 * stay until they are replaced, but are no results (see getResult).
	 */
	LayoutPreviews.prototype.setScope = function(scope)
	{
		var editorUi = this.editorUi;
		var cells = editorUi.getLayoutScopeCells(scope, LayoutPreviews.maxCells);
		this.parent = (scope != null) ? scope.parent : null;
		// Selected layout containers get the layout as their child layout,
		// which leaves the labels (see applyLayoutList)
		this.containers = scope != null && scope.containers != null;
		this.cells = null;
		this.sources = null;
		this.locked = null;
		this.jobs = [];

		for (var i = 0; i < this.graphs.length; i++)
		{
			this.graphs[i].layoutPreviewStale = true;
		}

		if (cells != null)
		{
			var model = this.graph.model;
			var count = 0;

			// Counts the descendants, which are copied
			var visit = function(cell)
			{
				count++;

				for (var i = 0; i < model.getChildCount(cell) &&
					count <= LayoutPreviews.maxCells; i++)
				{
					visit(model.getChildAt(cell, i));
				}
			};

			for (var i = 0; i < cells.length && count <= LayoutPreviews.maxCells; i++)
			{
				visit(cells[i]);
			}

			if (count > 0 && count <= LayoutPreviews.maxCells)
			{
				this.cells = model.cloneCells(cells, true);
				this.sources = cells;
				this.locked = this.getLockedCopies(cells, this.cells);
			}
		}
	};

	/**
	 * Returns the copies in the given clones of the given cells of the graph
	 * of the editor whose cells cannot move there (see keepLockedGeometries),
	 * also as children of a locked layer or container, or null if there are
	 * none. The copies are in the unlocked layer of a picture, so the
	 * pictures keep the shapes and connectors that Apply keeps.
	 */
	LayoutPreviews.prototype.getLockedCopies = function(cells, clones)
	{
		var graph = this.graph;
		var model = graph.model;
		var result = null;
		var stack = [];

		for (var i = 0; i < cells.length && i < clones.length; i++)
		{
			stack.push([cells[i], clones[i]]);
		}

		while (stack.length > 0)
		{
			var pair = stack.pop();

			if ((model.isVertex(pair[0]) || model.isEdge(pair[0])) && !graph.isCellMovable(pair[0]))
			{
				result = (result != null) ? result : new mxDictionary();
				result.put(pair[1], true);
			}

			for (var i = 0; i < model.getChildCount(pair[0]) && i < pair[1].getChildCount(); i++)
			{
				stack.push([model.getChildAt(pair[0], i), pair[1].getChildAt(i)]);
			}
		}

		return result;
	};

	/**
	 * Returns a function for keepLockedGeometries that returns true for the
	 * given clones of cells whose cells are locked (see getLockedCopies).
	 */
	LayoutPreviews.prototype.createLockedTest = function(clones)
	{
		var locked = this.locked;
		var lookup = new mxDictionary();
		var stack = [];

		for (var i = 0; locked != null && i < this.cells.length && i < clones.length; i++)
		{
			stack.push([this.cells[i], clones[i]]);
		}

		while (stack.length > 0)
		{
			var pair = stack.pop();

			if (locked.get(pair[0]))
			{
				lookup.put(pair[1], true);
			}

			for (var i = 0; i < pair[0].getChildCount() && i < pair[1].getChildCount(); i++)
			{
				stack.push([pair[0].getChildAt(i), pair[1].getChildAt(i)]);
			}
		}

		return function(cell)
		{
			return lookup.get(cell) === true;
		};
	};

	/**
	 * Largest number of cells of a picture of the scope.
	 */
	LayoutPreviews.maxCells = 200;

	/**
	 * Time in ms of the layouts of a pass after which its pictures show the
	 * example.
	 */
	LayoutPreviews.timeLimit = 2000;

	/**
	 * Time in ms after which a picture is skipped, eg. while libavoid loads.
	 */
	LayoutPreviews.jobTimeout = 4000;

	/**
	 * Longest wait in ms for an idle period before the next picture of
	 * previews with idle (see next).
	 */
	LayoutPreviews.idleTimeout = 250;

	/**
	 * If true, each picture waits for an idle period of the page (at most
	 * idleTimeout ms), else for the next frame.
	 */
	LayoutPreviews.prototype.idle = false;

	/**
	 * Cells of the scope or null for the example.
	 */
	LayoutPreviews.prototype.cells = null;

	/**
	 * Cells of the graph whose copies are in cells.
	 */
	LayoutPreviews.prototype.sources = null;

	/**
	 * Copies in cells of the cells that cannot move (see getLockedCopies).
	 */
	LayoutPreviews.prototype.locked = null;

	/**
	 * Set when the previews are destroyed.
	 */
	LayoutPreviews.prototype.destroyed = false;

	/**
	 * Starts a pass of pictures with a new time budget, eg. the pictures of
	 * all tiles or the preview after a change.
	 */
	LayoutPreviews.prototype.startPass = function()
	{
		this.pass++;
		this.time = 0;
	};

	/**
	 * Shows the given custom layout in the given container of the given size
	 * and calls done with true if the picture shows the example and true if
	 * the layout failed. With fallback, failed layouts show the example, and
	 * with example the picture is the example (eg. Tidy up on a page that is
	 * too large to analyse in idle time). Replaces the pending picture of the
	 * container.
	 */
	LayoutPreviews.prototype.render = function(container, list, w, h, done, fallback, example)
	{
		for (var i = 0; i < this.jobs.length; i++)
		{
			if (this.jobs[i].container == container)
			{
				this.jobs.splice(i, 1);
				break;
			}
		}

		this.jobs.push({container: container, list: list, w: w, h: h, done: done,
			fallback: fallback, pass: this.pass, example: example === true});

		for (var i = 0; i < this.graphs.length; i++)
		{
			if (this.graphs[i].container == container)
			{
				this.graphs[i].layoutPreviewStale = true;
			}
		}

		if (!this.running)
		{
			this.next();
		}
	};

	/**
	 * Runs the next job after the next frame: each picture takes 15-30 ms, so
	 * the panel paints first and taps, hovers and the other work of the page
	 * get a gap between the pictures (in a hidden page, which has no frames,
	 * after the current event). With idle, the job waits for an idle period
	 * of the page instead (at most idleTimeout ms).
	 */
	LayoutPreviews.prototype.next = function()
	{
		this.running = this.jobs.length > 0 && !this.destroyed;

		if (this.running)
		{
			var run = mxUtils.bind(this, function()
			{
				if (!this.destroyed && this.jobs.length > 0)
				{
					this.run(this.jobs.shift());
				}
				else
				{
					this.running = false;
				}
			});

			if (this.idle && typeof window.requestIdleCallback === 'function' &&
				document.visibilityState != 'hidden')
			{
				window.requestIdleCallback(run, {timeout: LayoutPreviews.idleTimeout});
			}
			else if (typeof window.requestAnimationFrame === 'function' && document.visibilityState != 'hidden')
			{
				window.requestAnimationFrame(function()
				{
					window.setTimeout(run, 0);
				});
			}
			else
			{
				window.setTimeout(run, 0);
			}
		}
	};

	/**
	 * Parent of the cells of the scope in the graph of the editor.
	 */
	LayoutPreviews.prototype.parent = null;

	/**
	 * Creates the graph of a picture in the given container. The cells look
	 * as in the page (w94m B3): the graph has the data of the root of the
	 * page (style rules and the variables of the page), the hidden tags, the
	 * colors of the theme and the measure scale, and placeholders are looked
	 * up in the parent of the scope and its ancestors and in the global
	 * variables of the page.
	 */
	LayoutPreviews.prototype.createGraph = function(container)
	{
		var source = this.graph;
		var graph = new Graph(container, null, null, source.getStylesheet());
		graph.resetViewOnRootChange = false;
		graph.foldingEnabled = false;
		graph.gridEnabled = false;
		graph.autoScroll = false;
		graph.setTooltips(false);
		graph.setConnectable(false);
		graph.setPanning(false);
		graph.setEnabled(false);
		LayoutPreviews.copyPage(source, graph, this.parent);
		this.graphs.push(graph);

		return graph;
	};

	/**
	 * Gives the given graph of a picture the settings of the page of the given
	 * graph that change how its cells look (see createGraph). Placeholders of
	 * the cells in the default layer of the picture are looked up in the
	 * given parent of the source graph and its ancestors.
	 */
	LayoutPreviews.copyPage = function(source, graph, parent)
	{
		var sourceModel = source.model;
		var root = sourceModel.getRoot();

		// The value of the root is replaced, not changed by edits (see
		// Graph.getStyleRules), so the picture can share it
		if (root != null && root.value != null)
		{
			graph.model.getRoot().value = root.value;
		}

		graph.hiddenTags = (source.hiddenTags != null) ? source.hiddenTags.slice() : [];
		graph.shapeForegroundColor = source.shapeForegroundColor;
		graph.shapeBackgroundColor = source.shapeBackgroundColor;
		graph.setAdaptiveColors(source.adaptiveColors);
		graph.setMeasureScale(source.measureScale);

		graph.layoutPreviewParent = parent;

		if (!graph.layoutPreviewPage)
		{
			graph.layoutPreviewPage = true;

			graph.getGlobalVariable = function()
			{
				return source.getGlobalVariable.apply(source, arguments);
			};

			var graphGetPlaceholderParent = graph.getPlaceholderParent;

			graph.getPlaceholderParent = function(cell)
			{
				var result = graphGetPlaceholderParent.apply(this, arguments);
				var p = this.layoutPreviewParent;

				// The ancestors of the scope in the page (groups, the layer and
				// the root) instead of the layer and the root of the picture
				return (result != null && result == this.getDefaultParent() && p != null &&
					sourceModel.contains(p)) ? p : result;
			};
		}
	};

	/**
	 * Destroys the given graph of a picture.
	 */
	LayoutPreviews.prototype.removeGraph = function(graph)
	{
		var container = graph.container;
		var idx = mxUtils.indexOf(this.graphs, graph);

		if (idx >= 0)
		{
			this.graphs.splice(idx, 1);
		}

		graph.destroy();

		if (container != null)
		{
			container.innerHTML = '';
		}
	};

	/**
	 * Adds the example to the given graph: a tree of seven shapes in no
	 * order.
	 */
	LayoutPreviews.addExample = function(graph)
	{
		var parent = graph.getDefaultParent();
		var style = 'rounded=1;whiteSpace=wrap;html=1;';
		var pos = [[110, 0], [0, 90], [200, 60], [40, 200], [130, 150], [260, 170], [190, 250]];
		var v = [];

		for (var i = 0; i < pos.length; i++)
		{
			v.push(graph.insertVertex(parent, null, '', pos[i][0], pos[i][1], 60, 30, style));
		}

		var edges = [[0, 1], [0, 2], [1, 3], [1, 4], [2, 5], [2, 6]];

		for (var i = 0; i < edges.length; i++)
		{
			graph.insertEdge(parent, null, '', v[edges[i][0]], v[edges[i][1]], 'endSize=4;');
		}
	};

	/**
	 * Scales and centers the cells of the given graph in the given size.
	 */
	LayoutPreviews.fit = function(graph, w, h)
	{
		var border = 8;
		graph.view.scaleAndTranslate(1, 0, 0);
		var b = graph.getGraphBounds();

		if (b.width > 0 && b.height > 0)
		{
			var s = Math.min(1, (w - 2 * border) / b.width, (h - 2 * border) / b.height);
			graph.view.scaleAndTranslate(s, (w / s - b.width) / 2 - b.x,
				(h / s - b.height) / 2 - b.y);
		}
	};

	/**
	 * Runs the given job and the next job when it is done.
	 */
	LayoutPreviews.prototype.run = function(job)
	{
		var t0 = Date.now();
		var example = job.example || this.cells == null || this.time > LayoutPreviews.timeLimit;
		var container = job.container;
		// The labels of connectors between the same shapes go apart as Apply
		// moves them (see separateLayoutEdgeLabels): not for a function, which
		// draws the picture of what it applies (Tidy up, which does not move
		// labels apart), nor for layout containers (Codex's review of #2165)
		var separate = typeof job.list !== 'function' && !this.containers;

		// Replaces the previous picture of the container
		for (var i = this.graphs.length - 1; i >= 0; i--)
		{
			if (this.graphs[i].container == container)
			{
				this.removeGraph(this.graphs[i]);
			}
		}

		container.innerHTML = '';
		var graph = this.createGraph(container);
		var model = graph.model;
		var parent = graph.getDefaultParent();
		var finished = false;
		var timer = null;
		var isLocked = null;

		var finish = mxUtils.bind(this, function(err, timedOut)
		{
			if (!finished)
			{
				finished = true;
				window.clearTimeout(timer);
				// Pictures that take too long don't count for the others
				if (!timedOut && job.pass == this.pass)
				{
					this.time += Date.now() - t0;
				}

				if (!this.destroyed)
				{
					var failed = job.failed || (err != null && !timedOut);

					if (err != null)
					{
						this.removeGraph(graph);
					}
					else
					{
						LayoutPreviews.fit(graph, job.w, job.h);
						graph.layoutPreviewExample = example;
						graph.layoutPreviewDone = true;
					}

					// Layouts that fail or take too long show the example
					if (err != null && !example && (job.fallback || timedOut))
					{
						job.example = true;
						job.failed = failed;
						this.jobs.unshift(job);
					}
					else if (job.done != null)
					{
						job.done(example, failed);
					}
				}

				this.next();
			}
		});

		timer = window.setTimeout(function()
		{
			finish(new Error(mxResources.get('timeout')), true);
		}, LayoutPreviews.jobTimeout);

		try
		{
			model.beginUpdate();
			try
			{
				if (example)
				{
					LayoutPreviews.addExample(graph);
				}
				else
				{
					var cells = model.cloneCells(this.cells, true);
					isLocked = this.createLockedTest(cells);

					for (var i = 0; i < cells.length; i++)
					{
						model.add(parent, cells[i]);
					}
				}
			}
			finally
			{
				model.endUpdate();
			}

			// A function instead of a list draws the picture itself (eg. Tidy up
			// in Fusion): it gets the graph, the parent, the cells of the scope
			// in the diagram (null for the example) and their copies
			var sources = (example) ? null : this.sources;
			var runs = (typeof job.list === 'function') ? {layouts: [{execute: function(p)
			{
				job.list(graph, p, sources, (sources != null) ? cells : null);
			}}], routing: [false]} : EditorUi.createLayoutRuns(graph, job.list);
			var layouts = runs.layouts;
			var idx = 0;

			var next = function()
			{
				if (!finished)
				{
					if (idx >= layouts.length)
					{
						finish();
					}
					else
					{
						var routing = runs.routing[idx];
						var layout = layouts[idx++];

						if (typeof layout.prepare === 'function')
						{
							layout.prepare(parent, function(err, apply)
							{
								if (!finished)
								{
									if (err != null)
									{
										finish(err);
									}
									else
									{
										try
										{
											model.beginUpdate();
											try
											{
												// Locked shapes stay, as in applyLayoutList
												var exec = EditorUi.keepLockedGeometries(graph, [parent],
													apply, isLocked, routing);

												if (separate)
												{
													exec = EditorUi.separateLayoutEdgeLabels(graph, [parent],
														exec, isLocked, routing);
												}

												exec();
											}
											finally
											{
												model.endUpdate();
											}

											next();
										}
										catch (e)
										{
											finish(e);
										}
									}
								}
							});
						}
						else
						{
							model.beginUpdate();
							try
							{
								var exec = EditorUi.keepLockedGeometries(graph, [parent], function()
								{
									layout.execute(parent);
								}, isLocked, routing);

								if (separate)
								{
									exec = EditorUi.separateLayoutEdgeLabels(graph, [parent],
										exec, isLocked, routing);
								}

								exec();
							}
							finally
							{
								model.endUpdate();
							}

							next();
						}
					}
				}
			};

			next();
		}
		catch (e)
		{
			finish(e);
		}
	};

	/**
	 * Returns the graph with the layout of the cells of the scope in the
	 * given container, or null if it is pending, failed or the example.
	 */
	LayoutPreviews.prototype.getResult = function(container)
	{
		for (var i = 0; i < this.graphs.length; i++)
		{
			var graph = this.graphs[i];

			if (graph.container == container && graph.layoutPreviewDone &&
				!graph.layoutPreviewStale && !graph.layoutPreviewExample)
			{
				return graph;
			}
		}

		return null;
	};

	/**
	 * Stops all pictures and destroys their graphs.
	 */
	LayoutPreviews.prototype.destroy = function()
	{
		this.destroyed = true;
		this.jobs = [];

		while (this.graphs.length > 0)
		{
			this.graphs.pop().destroy();
		}
	};

	EditorUi.LayoutPreviews = LayoutPreviews;

	/**
	 * Returns a group of toggle buttons for the given items {value, label,
	 * title} with the given value. onChange is called with the new value.
	 * The result has setValue.
	 */
	EditorUi.prototype.createLayoutSegments = function(items, value, onChange, label, className)
	{
		var div = document.createElement('div');
		div.className = 'geLayoutSegments' + ((className != null) ? ' ' + className : '');
		div.setAttribute('role', 'group');

		if (label != null)
		{
			div.setAttribute('aria-label', label);
		}

		var buttons = [];

		var setValue = function(newValue)
		{
			for (var i = 0; i < buttons.length; i++)
			{
				buttons[i].setAttribute('aria-pressed', (items[i].value === newValue) ? 'true' : 'false');
			}
		};

		for (var i = 0; i < items.length; i++)
		{
			(function(item)
			{
				var btn = document.createElement('button');
				btn.setAttribute('type', 'button');
				btn.className = 'geLayoutSegment';
				mxUtils.write(btn, item.label);

				if (item.title != null)
				{
					btn.setAttribute('title', item.title);
					btn.setAttribute('aria-label', item.title);
				}

				mxEvent.addListener(btn, 'click', function()
				{
					setValue(item.value);
					onChange(item.value);
				});

				buttons.push(btn);
				div.appendChild(btn);
			})(items[i]);
		}

		setValue(value);
		div.setValue = setValue;

		return div;
	};

	/**
	 * Adds a row with the given label and control to the given section.
	 */
	EditorUi.addLayoutFormRow = function(section, label, control)
	{
		var row = document.createElement('div');
		row.className = 'geDialogFormRow';

		var lbl = document.createElement('span');
		lbl.className = 'geDialogFormLabel';
		mxUtils.write(lbl, label + ':');
		row.appendChild(lbl);
		row.appendChild(control);
		section.appendChild(row);

		return row;
	};

	/**
	 * Updates the height of the dialog of the given element after its content
	 * changed (see addAdvancedSection).
	 */
	EditorUi.updateDialogHeight = function(elt)
	{
		var dlg = (elt != null) ? elt.closest('.geDialog') : null;

		if (dlg != null && dlg.firstElementChild != null)
		{
			// The top stays where it is (see addAdvancedSection)
			var top = dlg.getBoundingClientRect().top;
			dlg.style.height = '';
			Dialog.setFrameHeight(dlg, Dialog.getFrameHeight(dlg, dlg.firstElementChild.scrollHeight), top);
		}
	};

	/**
	 * Tiles of Arrange my diagram (see LayoutPanel) with the type, the
	 * direction and the resource keys of the name and of the hint. The names
	 * are those of the tiles of Choose Layout and of the types of Layout
	 * Settings in sentence case (the driver, 10 November 2026: one function,
	 * one name; the tiles said Tree, Tree, sideways, Radial and Tidy
	 * connectors only next to Flow, top to bottom, and Layout Settings Radial
	 * Tree and Connectors Only).
	 */
	EditorUi.layoutPanelEntries = [
		{id: 'verticalFlow', type: 'flow', direction: 'DOWN', name: 'arrangeFlowDown', hint: 'arrangeFlowDownHint'},
		{id: 'horizontalFlow', type: 'flow', direction: 'RIGHT', name: 'arrangeFlowRight', hint: 'arrangeFlowRightHint'},
		{id: 'verticalTree', type: 'tree', direction: 'DOWN', name: 'arrangeTree', hint: 'arrangeTreeHint'},
		{id: 'horizontalTree', type: 'tree', direction: 'RIGHT', name: 'arrangeTreeSideways', hint: 'arrangeTreeSidewaysHint'},
		{id: 'radialTree', type: 'radial', name: 'arrangeRadial', hint: 'arrangeRadialHint'},
		{id: 'mindmap', type: 'mindmap', name: 'mindmap', hint: 'arrangeMindmapHint'},
		{id: 'balloonTree', type: 'balloon', name: 'balloonTree', hint: 'arrangeBalloonHint'},
		{id: 'organic', type: 'organic', name: 'arrangeSpreadOut', hint: 'arrangeSpreadOutHint'},
		{id: 'circle', type: 'circle', name: 'circle', hint: 'arrangeCircleHint'},
		{id: 'tidyConnectors', type: 'connectors', name: 'arrangeTidyConnectors', hint: 'arrangeTidyConnectorsHint'}
	];

	/**
	 * Tiles that Arrange my diagram has outside of the theme Fusion (see
	 * LayoutPanel.getEntries), after the tile with the ID in after: Org Chart
	 * next to the trees, which Fusion adds with options of its own
	 * (addSimpleOrgChartTile in SimpleLayouts.js). Mindmap was a tile of
	 * Classic only until the tiles became the types of the settings, which
	 * every theme has (the driver, 30 November 2026).
	 */
	EditorUi.layoutPanelExtraEntries = [
		{id: 'orgChart', type: 'orgChart', name: 'orgChart', hint: 'arrangeOrgChartHint', after: 'horizontalTree'}
	];

	/**
	 * Page of the help of Arrange my diagram: Layouts of the manual, as the
	 * help of the layout dialogs (ElkLayoutBindings.HELP_URL); the manual has
	 * no page of Arrange my diagram and Tidy up, and the page of before
	 * (/doc/faq/arrange-my-diagram) answered 404 (the driver, 30 November
	 * 2026). The Help button of the panel and the help icon of the dialog open
	 * it (openLink), not offline.
	 */
	EditorUi.arrangeMyDiagramHelpUrl = 'https://www.drawio.com/docs/manual/layouts/';

	/**
	 * Adds the info button of the given tile of Arrange my diagram (a button of
	 * the panel or of the dialog) to the given wrapper of the tile, at the end
	 * of the line of the name (CSS): the text of the given resource key as a
	 * tooltip on hover, the focus of the keyboard, a click or a tap, closed by
	 * Escape (the picker stays), a click elsewhere and a second click
	 * (installOptionInfo in PreviewDialog.js, as the info buttons of the
	 * options). The driver, 30 November 2026: an info icon at Tidy up instead
	 * of the line above the tiles. The text describes the button and the tile
	 * for screen readers. Returns the info button, or null where the info
	 * buttons of PreviewDialog.js are missing.
	 */
	EditorUi.prototype.addLayoutTileInfo = function(button, wrap, key)
	{
		var info = null;

		if (typeof this.installOptionInfo === 'function' && typeof EditorUi.createOptionInfoGlyph === 'function')
		{
			var fusion = isFusion();
			var text = mxResources.get(key);
			var desc = document.createElement('span');
			desc.id = 'geOptionInfo-' + Editor.guid();
			desc.className = 'geOptionInfoText';
			desc.style.display = 'none';
			mxUtils.write(desc, text);

			info = document.createElement('button');
			info.setAttribute('type', 'button');
			info.className = 'geOptionInfo geLayoutTileInfo' + ((fusion) ? ' geSmOptionInfo' : '');
			info.setAttribute('aria-label', mxResources.get('details'));
			info.setAttribute('aria-describedby', desc.id);
			info.appendChild(EditorUi.createOptionInfoGlyph());

			var described = button.getAttribute('aria-describedby');
			button.setAttribute('aria-describedby', ((described != null && described != '') ?
				described + ' ' : '') + desc.id);

			wrap.classList.add('geLayoutTileInfoWrap');
			wrap.appendChild(info);
			wrap.appendChild(desc);
			this.installOptionInfo(info, text, (fusion) ? 'geSmOptionInfoTip' : null);
		}

		return info;
	};

	/**
	 * Returns true if the given scope (see getLayoutScope) is the page while
	 * cells are selected: shapes in different containers, a single shape or
	 * only connectors, so the layout arranges the whole page and not the
	 * selection (w94m M2; Codex's review of #1931).
	 */
	EditorUi.prototype.isLayoutPageScopeOfSelection = function(scope)
	{
		var graph = this.editor.graph;

		return scope != null && !graph.isSelectionEmpty() && scope.containers == null &&
			scope.cells == null && scope.parent == graph.getDefaultParent();
	};

	/**
	 * Creates the hidden line of Arrange my diagram above its tiles with the
	 * given class names that says that the pictures arrange the whole page
	 * (arrangePageNote, see isLayoutPageScopeOfSelection). The only text
	 * above the tiles, as a click on a tile applies it at once.
	 */
	EditorUi.createLayoutPageNote = function(className)
	{
		var note = document.createElement('div');
		note.className = className;
		note.style.display = 'none';
		mxUtils.write(note, mxResources.get('arrangePageNote'));

		return note;
	};

	/**
	 * Returns the name of a layout for the given resource key as the tiles
	 * of Arrange my diagram show it (the tiles of Choose Layout and the types
	 * of Layout Settings).
	 */
	EditorUi.getLayoutName = function(key)
	{
		return mxResources.get(key);
	};

	/**
	 * The tool panel of Classic and Simple: the frame of Arrange my diagram
	 * (LayoutPanel below) and, in Simple, also of Style my diagram and Tidy
	 * up (TidyWindow.js, see isToolPanelDocked) and of Generate (the chat in
	 * PanelHost.js), so the three tools of the sparkle of the top bar of
	 * Simple open the same kind of panel (the driver, 25 November 2026: "die
	 * drei optionen oben 'erzeugen', 'anordnen' und 'gestalten' öffnen
	 * jeweils eine andere art von panel. ich finde das von Anordnen am
	 * besten, bitte überall verwenden"): a card in the place of the Format
	 * panel (.geToolPanel in grapheditor.css: min(500px, 50vw) wide, 12px
	 * around the card) with the head of Arrange my diagram (Back before the
	 * title where the tool has a way back, the title, the count or Help where
	 * the tool has them, and Close) as a region named by its title. Close and
	 * Escape close the tool (Escape goes back where it has a way back), the
	 * Format panel shows again as it was (detach) and the focus goes to the
	 * diagram if it was in the panel. On phones Simple shows the panel as the
	 * sheet at the bottom that Generate has there (updateSheet), so the three
	 * tools also open the same way on phones (the driver, 25 November 2026).
	 * Fusion hosts the tools in its own panel and hides the head
	 * (fusion.css). The options are:
	 * - title: the text of the title
	 * - className: the classes of the container after geToolPanel
	 * - prefix: the classes of the parts that the tool had before its frame
	 *   (eg. geLayoutPanel for geLayoutPanelCard, geLayoutPanelHeader,
	 *   geLayoutPanelTitle, geLayoutPanelCount and geLayoutPanelClose), which
	 *   the parts keep for the styles and scripts of the tool
	 * - card: the element of the card (eg. the panel of TidyWindow), else a
	 *   new one; the head is its first child
	 * - back: {label, fn} for Back before the title
	 * - count: true for the count after the title (this.count)
	 * - help: the function of Help in the head
	 * - close: the function of Close and of Escape
	 * - escape: the function of Escape, if it differs from close, or false
	 *   for none (the tool handles it)
	 * - focus: the function that focuses the panel (see focus)
	 */
	var ToolPanel = function(editorUi, options)
	{
		this.editorUi = editorUi;
		this.options = (options != null) ? options : {};
		this.init();
	};

	/**
	 * Counter for the IDs of the titles.
	 */
	ToolPanel.count = 0;

	/**
	 * Returns the classes of the given part: geToolPanel with the name and the
	 * class with the given prefix, if any.
	 */
	ToolPanel.getClassName = function(name, prefix)
	{
		return 'geToolPanel' + name + ((prefix != null) ? ' ' + prefix + name : '');
	};

	/**
	 * Returns the arrow of Back (an SVG that follows the color of the text).
	 */
	ToolPanel.createBackIcon = function()
	{
		var ns = 'http://www.w3.org/2000/svg';
		var svg = document.createElementNS(ns, 'svg');
		svg.setAttribute('viewBox', '0 0 24 24');
		svg.setAttribute('width', '16');
		svg.setAttribute('height', '16');
		svg.setAttribute('aria-hidden', 'true');
		svg.setAttribute('focusable', 'false');

		var path = document.createElementNS(ns, 'path');
		path.setAttribute('d', 'M19 12H5M11 6l-6 6 6 6');
		path.setAttribute('fill', 'none');
		path.setAttribute('stroke', 'currentColor');
		path.setAttribute('stroke-width', '1.8');
		path.setAttribute('stroke-linecap', 'round');
		path.setAttribute('stroke-linejoin', 'round');
		svg.appendChild(path);

		return svg;
	};

	/**
	 * Creates the container, the card and the head.
	 */
	ToolPanel.prototype.init = function()
	{
		var options = this.options;
		var prefix = options.prefix;
		var div = document.createElement('div');
		div.className = 'geToolPanel' + ((options.className != null) ? ' ' + options.className : '');
		div.setAttribute('role', 'region');
		this.container = div;

		var card = (options.card != null) ? options.card : document.createElement('div');
		card.className = ToolPanel.getClassName('Card', prefix) +
			((card.className != '') ? ' ' + card.className : '');
		div.appendChild(card);
		this.card = card;

		var header = document.createElement('div');
		header.className = ToolPanel.getClassName('Header', prefix);
		card.insertBefore(header, card.firstChild);
		this.header = header;

		if (options.back != null)
		{
			var label = options.back.label || mxResources.get('back');
			this.backButton = this.createButton('Back', null, label, options.back.fn);
			this.backButton.appendChild(ToolPanel.createBackIcon());
		}

		var title = document.createElement('div');
		title.className = ToolPanel.getClassName('Title', prefix);
		title.setAttribute('role', 'heading');
		title.setAttribute('aria-level', '2');
		title.id = 'geToolPanelTitle' + ToolPanel.count++;
		mxUtils.write(title, options.title || '');
		header.appendChild(title);
		div.setAttribute('aria-labelledby', title.id);
		this.title = title;

		if (options.count)
		{
			this.count = document.createElement('span');
			this.count.className = ToolPanel.getClassName('Count', prefix);
			header.appendChild(this.count);
		}

		if (options.help != null)
		{
			this.helpButton = this.createButton('Help', '?', mxResources.get('help'), options.help);
		}

		if (options.close != null)
		{
			this.closeButton = this.createButton('Close', '×', mxResources.get('close'), options.close);
		}

		var escape = (options.escape != null) ? options.escape : options.close;

		if (typeof escape === 'function')
		{
			mxEvent.addListener(div, 'keydown', function(evt)
			{
				if (evt.keyCode == 27 /* Escape */ && !evt.defaultPrevented)
				{
					escape();
					mxEvent.consume(evt);
				}
			});
		}
	};

	/**
	 * Adds a button with the given name (the class), text, label (the tooltip
	 * and the name for screen readers) and function to the head.
	 */
	ToolPanel.prototype.createButton = function(name, text, label, fn)
	{
		var btn = document.createElement('button');
		btn.setAttribute('type', 'button');
		btn.className = ToolPanel.getClassName(name, this.options.prefix);
		btn.setAttribute('title', label);
		btn.setAttribute('aria-label', label);

		if (text != null)
		{
			mxUtils.write(btn, text);
		}

		this.header.appendChild(btn);

		mxEvent.addListener(btn, 'click', function(evt)
		{
			fn(evt);
		});

		return btn;
	};

	/**
	 * Closes the tool (Close).
	 */
	ToolPanel.prototype.close = function()
	{
		if (typeof this.options.close === 'function')
		{
			this.options.close();
		}
	};

	/**
	 * Focuses the panel (Shift+Enter of the Format panel, see
	 * focusFormatPanel): the function of the tool or its first control.
	 */
	ToolPanel.prototype.focus = function()
	{
		if (typeof this.options.focus === 'function')
		{
			this.options.focus();
		}
		else
		{
			var elt = this.card.querySelector('button:not(:disabled), input, select, textarea, ' +
				'a[href], [tabindex]:not([tabindex="-1"])');

			if (elt != null)
			{
				elt.focus();
			}
		}
	};

	/**
	 * Shows the panel in the place of the Format panel, which is hidden until
	 * detach, and makes it the tool panel of the editor (toolPanel).
	 */
	ToolPanel.prototype.attach = function()
	{
		var ui = this.editorUi;

		if (ui.toolPanel != null && ui.toolPanel != this)
		{
			ui.toolPanel.close();
		}

		if (this.container.parentNode == null)
		{
			this.formatDisplay = ui.formatContainer.style.display;
			ui.formatContainer.style.display = 'none';
			ui.container.insertBefore(this.container, ui.formatContainer.nextSibling);
			ui.toolPanel = this;
			this.updateSheet();
			ui.editor.graph.sizeDidChange();

			if (typeof ui.updatePanelResizer === 'function')
			{
				ui.updatePanelResizer();
			}
		}
	};

	/**
	 * Makes the attached panel a sheet at the bottom where the editor shows
	 * the tool panels so (isToolPanelSheet), with the classes of the sheet of
	 * Generate on phones (geSidePanelSheet, see updateSidePanelSheet in
	 * PanelHost.js, which also calls this when the editor changes its size),
	 * and the card in the place of the Format panel otherwise. TouchSupport.js
	 * adds the grabber and the drag of the sheet. Returns true if the panel
	 * is a sheet.
	 */
	ToolPanel.prototype.updateSheet = function()
	{
		var ui = this.editorUi;
		var sheet = ui.toolPanel == this && ui.isToolPanelSheet();

		if (sheet != this.container.classList.contains('geSidePanelSheet'))
		{
			this.container.classList.toggle('geSidePanelSheet', sheet);
			ui.editor.graph.sizeDidChange();

			if (typeof ui.placeUndoToast === 'function')
			{
				ui.placeUndoToast();
			}
		}

		return sheet;
	};

	/**
	 * Returns the sheet from its full height to half height (setSidePanelFull
	 * in TouchSupport.js), so that the diagram above it is in view, eg. for
	 * the picture of a tile on the canvas or a layout that is applied
	 * (Codex's review of #1690: the full sheet hid both). A drag of the
	 * sheet keeps its height.
	 */
	ToolPanel.prototype.showDiagram = function()
	{
		var ui = this.editorUi;

		if (this.full && ui.toolPanel == this && this.snap == null &&
			!this.container.classList.contains('geSidePanelDragging') &&
			this.container.classList.contains('geSidePanelSheet') &&
			typeof ui.setSidePanelFull === 'function')
		{
			ui.setSidePanelFull(this, false);
		}
	};

	/**
	 * Removes the panel and shows the Format panel as it was. The diagram
	 * gets the focus if it was in the panel and focus is not false. Returns
	 * true if the focus was in the panel.
	 */
	ToolPanel.prototype.detach = function(focus)
	{
		var ui = this.editorUi;
		var focused = this.container.contains(document.activeElement);

		if (this.container.parentNode != null)
		{
			this.container.parentNode.removeChild(this.container);
		}

		if (ui.toolPanel == this)
		{
			ui.toolPanel = null;
			ui.formatContainer.style.display = this.formatDisplay || '';
			ui.editor.graph.sizeDidChange();

			if (typeof ui.updatePanelResizer === 'function')
			{
				ui.updatePanelResizer();
			}

			// The hidden Format panel skipped the changes of the selection (see
			// Format.immediateRefresh), so its controls would change the cells
			// that were selected before the tool opened (as removeSidePanel in
			// PanelHost.js)
			if (ui.format != null)
			{
				ui.format.refresh();
			}

			// The toast was above the sheet (UndoToast.place)
			if (typeof ui.placeUndoToast === 'function')
			{
				ui.placeUndoToast();
			}
		}

		if (focused && focus !== false)
		{
			ui.editor.graph.container.focus();
		}

		return focused;
	};

	EditorUi.ToolPanel = ToolPanel;

	/**
	 * The tool panel in the place of the Format panel (see ToolPanel.attach).
	 */
	EditorUi.prototype.toolPanel = null;

	/**
	 * Returns true if Style my diagram and Tidy up open as a tool panel in
	 * the place of the Format panel (TidyWindow.js), as Arrange my diagram:
	 * in Simple (not Fusion, which hosts them, nor Classic, which keeps the
	 * floating card) in editors with the Format panel as their last column,
	 * on phones as the sheet at the bottom (isToolPanelSheet).
	 */
	EditorUi.prototype.isToolPanelDocked = function()
	{
		return typeof Editor.isSimpleClassic === 'function' && Editor.isSimpleClassic() && // SIMPLE-CLASSIC
			this.editor != null && !this.editor.isChromelessView() &&
			this.formatContainer != null && this.container != null &&
			this.formatContainer.parentNode == this.container;
	};

	/**
	 * Returns true if the tool panels are a sheet at the bottom (see
	 * ToolPanel.updateSheet): in Simple in the editors where the panels of
	 * PanelHost.js are one (isSidePanelSheet, phones), so Generate, Arrange
	 * my diagram and Style my diagram open the same way there (the driver,
	 * 25 November 2026, on the question if all three should be the sheet of
	 * Generate on phones: "as recommended"). Classic keeps the card (a
	 * narrower Classic opens the dialog of Arrange my diagram), and Fusion
	 * hosts the tools in its own panel.
	 */
	EditorUi.prototype.isToolPanelSheet = function()
	{
		return typeof Editor.isSimpleClassic === 'function' && Editor.isSimpleClassic() && // SIMPLE-CLASSIC
			typeof this.isSidePanelSheet === 'function' && this.isSidePanelSheet();
	};

	/**
	 * Arrange my diagram, the layout picker of the Simple UI and of Classic: a
	 * panel in the place of the Format panel with a tile per layout of the
	 * selection or the page. Resting on a tile (or focusing it with the
	 * keyboard) for previewDelay ms shows the picture of the tile on the
	 * canvas in a graph over the diagram, which changes nothing in the model:
	 * the user's own diagram morphs into it, and back when the tile is left
	 * (motion catalogue 3.8). A click, Enter or Space or a tap runs its layout
	 * at once as one undoable edit, as the theme tiles of Fusion apply their
	 * theme, with the undo toast (Undo, and Hold to compare in Fusion); a
	 * second tile while the panel is open replaces the layout of the first
	 * while that is the last edit (see applyTile). There is no chosen tile and
	 * no Apply (driver, 21 November 2026). Coarse pointers (touch) have no
	 * hover: each tile has an eye that shows its picture on the canvas, in
	 * Fusion with the preview bar (Apply, Cancel). The pictures follow the
	 * changes of the diagram and of the selection.
	 */
	var LayoutPanel = function(editorUi)
	{
		this.editorUi = editorUi;
		this.graph = editorUi.editor.graph;
		this.preset = (EditorUi.layoutSpacings[editorUi.layoutPickerSpacing] != null) ?
			editorUi.layoutPickerSpacing : 'normal';
		this.tiles = [];
		this.hidden = [];
		this.init();
	};

	/**
	 * Delay in ms after changes of the diagram or the selection after which
	 * the pictures are updated.
	 */
	LayoutPanel.refreshDelay = 300;

	/**
	 * Style keys whose changes change the pictures or the suggestion: the
	 * layout of a container, the shapes that the layouts keep in place, the
	 * shape (decisions, see getSuggestedLayout), ties, which the layouts
	 * skip (see Graph.createTieFilter), and containers and the lines of the
	 * brush (lineShape), which Tidy up tells from panels behind shapes
	 * (Tidy.isFrame and Tidy.isDrawing), and the direction, flips and
	 * rotation, which move the lines of such a drawing over the shapes in its
	 * box (Tidy.getDrawingLines). Changes of the names in a style count
	 * too, as they can change the shape (eg. rhombus), and a fill that is
	 * added or removed (see isLayoutStyleChange).
	 */
	LayoutPanel.layoutStyleKeys = ['childLayout', 'container', 'direction', 'flipH', 'flipV', 'lineShape',
		'locked', 'movable', 'rotation', 'shape', 'tie'];

	/**
	 * Style keys of connectors whose changes change the pictures: the arrows,
	 * which the flows and trees leave room for between the levels (see
	 * EditorUi.getLayoutMarkers).
	 */
	LayoutPanel.markerStyleKeys = ['endArrow', 'endSize', 'startArrow', 'startSize', 'strokeWidth'];

	/**
	 * Returns true if the given edit of the model changes the pictures: every
	 * change except changes of labels and data that keep the tags and changes
	 * of styles that keep their names and the keys in layoutStyleKeys (and
	 * in markerStyleKeys for connectors). Other
	 * changes count, also those of draw.io such as a new page (SelectPage),
	 * so the pictures and the scope never stay on another page.
	 */
	LayoutPanel.isLayoutEdit = function(edit)
	{
		var changes = (edit != null) ? edit.changes : null;

		if (changes == null)
		{
			return true;
		}

		for (var i = 0; i < changes.length; i++)
		{
			var change = changes[i];

			if (change instanceof mxValueChange)
			{
				// Tags can hide cells (see Graph.hiddenTags)
				if (LayoutPanel.getTags(change.value) != LayoutPanel.getTags(change.previous))
				{
					return true;
				}
			}
			else if (change instanceof mxCellAttributeChange)
			{
				if (change.attribute == 'tags' && (change.value || '') != (change.previous || ''))
				{
					return true;
				}
			}
			else if (change instanceof mxStyleChange)
			{
				if (LayoutPanel.isLayoutStyleChange(change.style, change.previous,
					change.model != null && change.model.isEdge(change.cell)))
				{
					return true;
				}
			}
			else
			{
				return true;
			}
		}

		return false;
	};

	/**
	 * Returns the tags of the given value of a cell or an empty string.
	 */
	LayoutPanel.getTags = function(value)
	{
		return (value != null && typeof value === 'object' && typeof value.getAttribute === 'function') ?
			(value.getAttribute('tags') || '') : '';
	};

	/**
	 * Returns true if the given styles differ in their names, in a key of
	 * layoutStyleKeys, of markerStyleKeys if edge is true (the styles of a
	 * connector) or in having a fill: a shape without a fill is a frame
	 * or a drawing of the brush for Tidy up, which counts the shapes in its
	 * box as in a frame or as overlaps (Tidy.isFrame and Tidy.isDrawing),
	 * while another colour of a fill changes nothing.
	 */
	LayoutPanel.isLayoutStyleChange = function(style, previous, edge)
	{
		var noFill = function(value)
		{
			return Graph.getOwnStyleValue(value, mxConstants.STYLE_FILLCOLOR) == mxConstants.NONE;
		};

		var names = function(value)
		{
			return (typeof value === 'string') ? value.split(';').filter(function(token)
			{
				return token.length > 0 && token.indexOf('=') < 0;
			}).join(';') : '';
		};

		if (names(style) != names(previous) || noFill(style) != noFill(previous))
		{
			return true;
		}

		var keys = (edge) ? LayoutPanel.layoutStyleKeys.concat(LayoutPanel.markerStyleKeys) :
			LayoutPanel.layoutStyleKeys;

		for (var i = 0; i < keys.length; i++)
		{
			var key = keys[i];

			if (Graph.getOwnStyleValue(style, key) != Graph.getOwnStyleValue(previous, key))
			{
				return true;
			}
		}

		return false;
	};

	/**
	 * Counter of the edits of the model that change the pictures (see
	 * isLayoutEdit).
	 */
	LayoutPanel.prototype.revision = 0;

	/**
	 * Key of the scope, the revision, the spacing and the width of the
	 * pictures (see getRenderKey).
	 */
	LayoutPanel.prototype.renderedKey = null;

	/**
	 * Returns the key of the pictures of the given scope (see getLayoutScope):
	 * the root of the model, the IDs of its parent, cells and containers, the
	 * revision of the model, the spacing, the lengths of the arrows (the room
	 * between the levels, see getMarkers) and the width of the tiles. The
	 * pages have their own roots, whose cells have the same IDs (0 and 1).
	 */
	LayoutPanel.prototype.getRenderKey = function(scope)
	{
		var ids = function(cells)
		{
			return (cells != null) ? cells.map(function(cell)
			{
				return cell.id;
			}).join(',') : '';
		};

		var thumb = (this.tiles.length > 0) ? this.tiles[0].thumb : null;
		var markers = this.getMarkers(scope);

		return [mxObjectIdentity.get(this.graph.model.getRoot()),
			(scope.parent != null) ? scope.parent.id : '', ids(scope.cells), ids(scope.containers),
			this.revision, this.preset, markers.size + ',' + markers.span, (thumb != null) ? thumb.clientWidth : 0,
			(thumb != null) ? thumb.clientHeight : 0].join('\n');
	};

	/**
	 * Delay in ms that the pointer or the focus rests on a tile before its
	 * picture is shown on the canvas: passing over a tile does not flicker,
	 * and the canvas changes within 150 ms of pointing at it (concept,
	 * checklist item 4; test/simple-modern-ux).
	 */
	LayoutPanel.previewDelay = 100;

	/**
	 * Steps and delay in ms of a step of the morph between the diagram and the
	 * picture on the canvas: 200 ms, the duration of --sm-med.
	 */
	LayoutPanel.morphSteps = 10;

	LayoutPanel.morphDelay = 20;

	/**
	 * The last layout that the panel applied: {tile, preset, key, scope,
	 * edits, selection, open, depth, cancelled, failed}, where key is what
	 * the tile applied (see getApplyKey), edits are the
	 * undoable edits of the layout, selection the selection before it and
	 * open is true while the layout runs, depth above 0 while it changes the
	 * diagram, cancelled is set if a new tile stopped it and failed after an
	 * error (see apply). A second tile undoes it while it is the last edit
	 * (see applyTile).
	 */
	LayoutPanel.prototype.applied = null;

	/**
	 * Set if the pointer is coarse (touch) when the panel is created: the
	 * tiles have an eye that previews, as there is no hover (see addTile).
	 */
	LayoutPanel.prototype.touch = false;

	/**
	 * Tile whose picture the eye of a tile shows on the canvas (touch).
	 */
	LayoutPanel.prototype.eyeTile = null;

	/**
	 * Tile under the mouse.
	 */
	LayoutPanel.prototype.hover = null;

	/**
	 * Tile with the focus of the keyboard.
	 */
	LayoutPanel.prototype.focus = null;

	/**
	 * Tile whose picture is shown on the canvas.
	 */
	LayoutPanel.prototype.previewTile = null;

	/**
	 * Set while the model of the picture has the open update of a morph.
	 */
	LayoutPanel.prototype.morphUpdate = false;

	/**
	 * Set if the panel is in a host of the right panel of Simple Modern
	 * (SimpleLayouts.js) instead of in the place of the Format panel.
	 */
	LayoutPanel.prototype.hosted = false;

	/**
	 * Creates the panel.
	 */
	LayoutPanel.prototype.init = function()
	{
		var editorUi = this.editorUi;

		// The frame of the tool panels (Close and Escape close the panel), its
		// parts with the classes of the panel of before
		this.frame = new ToolPanel(editorUi, {title: mxResources.get('arrangeMyDiagram'),
			className: 'geLayoutPanel', prefix: 'geLayoutPanel', count: true,
			close: function()
			{
				editorUi.hideLayoutPanel();
			},
			focus: mxUtils.bind(this, function()
			{
				var tile = this.getSuggestedTile() || this.tiles[0];

				if (tile != null)
				{
					tile.button.focus();
				}
			})});

		var div = this.frame.container;
		var card = this.frame.card;
		this.container = div;
		this.counter = this.frame.count;
		this.touch = typeof editorUi.isCoarsePointer === 'function' && editorUi.isCoarsePointer();

		if (this.touch)
		{
			div.classList.add('geLayoutPanelTouch');
		}

		// No hint above the tiles (the driver, 30 November 2026: "die infos
		// oben brauchen zu viel platz. der erste abschnitt ist selbstredend"),
		// only the line that names the whole page for a selection that does not
		// limit the layout (updateScopeNote)
		this.scopeNote = EditorUi.createLayoutPageNote('geLayoutPanelHint geLayoutPanelScopeNote');
		card.appendChild(this.scopeNote);

		this.grid = document.createElement('div');
		this.grid.className = 'geLayoutPanelGrid';
		card.appendChild(this.grid);

		var entries = this.getEntries();

		for (var i = 0; i < entries.length; i++)
		{
			if (EditorUi.isLayoutTypeAvailable(entries[i].type))
			{
				this.addTile(entries[i]);
			}
			else if (editorUi.isLayoutTypeLoadable(entries[i].type))
			{
				this.addLoadingTile(entries[i]);
			}
		}

		// Tidy up is the first tile where the tools are on (see
		// createTidyLayoutEntry in TidyActions.js, not in Fusion, which adds
		// its own with addSimpleTidyTile in SimpleTidy.js)
		var tidy = (typeof editorUi.createTidyLayoutEntry === 'function') ?
			editorUi.createTidyLayoutEntry(mxUtils.bind(this, function()
			{
				return this.scope;
			}), mxUtils.bind(this, function()
			{
				return this.preset;
			})) : null;

		if (tidy != null)
		{
			this.addTile(tidy);
			var tile = this.tiles.pop();
			this.tiles.unshift(tile);
			this.grid.insertBefore(tile.elt, this.grid.firstChild);
			tile.button.setAttribute('data-tile', tidy.id);
			this.addTidyInfo(tile);
		}

		this.example = document.createElement('div');
		this.example.className = 'geLayoutPanelHint geLayoutPanelExample';
		this.example.style.display = 'none';
		mxUtils.write(this.example, mxResources.get('layoutExampleHint'));
		card.appendChild(this.example);

		// The settings of a tile, below the tiles, which only the API
		// showLayoutSettings shows since 1 December 2026 (More options...
		// opens the dialog Layout Settings in every theme)
		this.initSettings(card);

		var footer = document.createElement('div');
		footer.className = 'geLayoutPanelFooter';
		card.appendChild(footer);
		this.footer = footer;

		var label = document.createElement('span');
		label.className = 'geLayoutPanelLabel';
		mxUtils.write(label, mxResources.get('spacing'));
		footer.appendChild(label);

		// Compact as in Layout Settings and Tidy up (Kym, 27 November 2026)
		footer.appendChild(editorUi.createLayoutSegments([
			{value: 'compact', label: mxResources.get('compact')},
			{value: 'normal', label: mxResources.get('normal')},
			{value: 'airy', label: mxResources.get('airy')}], this.preset, mxUtils.bind(this, function(value)
		{
			this.setPreset(value);
		}), mxResources.get('spacing'), 'geLayoutPanelSegments'));

		var actions = document.createElement('div');
		actions.className = 'geLayoutPanelActions';
		footer.appendChild(actions);

		// Help opens the page of Arrange my diagram, like the help icons of
		// the dialogs (not offline)
		if (!editorUi.isOffline())
		{
			var help = document.createElement('button');
			help.setAttribute('type', 'button');
			help.className = 'geLayoutPanelButton geLayoutPanelHelp';
			mxUtils.write(help, mxResources.get('help'));
			actions.appendChild(help);

			mxEvent.addListener(help, 'click', mxUtils.bind(this, function()
			{
				this.endPreview();
				editorUi.openLink(EditorUi.arrangeMyDiagramHelpUrl);
			}));
		}

		var more = document.createElement('button');
		more.setAttribute('type', 'button');
		more.className = 'geLayoutPanelButton geLayoutPanelMore';
		more.setAttribute('aria-haspopup', 'dialog');
		mxUtils.write(more, mxResources.get('moreOptions') + '...');
		actions.appendChild(more);
		this.moreButton = more;

		// Opens the dialog Layout Settings with what the layout of the scope
		// is now (the tile applied last while its scope keeps that tile's
		// layout, else the layout of the selected container or the last
		// layout, else the suggestion; see showSettingsDialog), as in
		// production before #1911 (the driver, 1 December 2026: "Bitte wie in
		// Produktion wiederherstellen: "More options..." öffnet den
		// Layout-Einstellungen-Dialog, in allen Themes")
		mxEvent.addListener(more, 'click', mxUtils.bind(this, function()
		{
			this.endPreview();
			this.showSettingsDialog();
		}));

		// Changes of the diagram and of the selection update the pictures and
		// end the preview, which shows the cells as they were. In Fusion only
		// changes of geometries or of the structure and selections with
		// another scope update the pictures (see isLayoutEdit and refresh), so
		// a change of a style or of a label renders nothing (vmyn U3)
		this.changeListener = mxUtils.bind(this, function(sender, evt)
		{
			this.endPreview();

			if (sender == this.graph.model && isFusion() &&
				!LayoutPanel.isLayoutEdit(evt.getProperty('edit')))
			{
				return;
			}

			if (sender == this.graph.model)
			{
				this.revision++;
			}

			this.scheduleRefresh();
		});

		this.graph.model.addListener(mxEvent.CHANGE, this.changeListener);
		this.graph.getSelectionModel().addListener(mxEvent.CHANGE, this.changeListener);

		this.viewListener = mxUtils.bind(this, function()
		{
			if (this.previewTile != null)
			{
				this.syncPreview();
			}
			else
			{
				// Ends the morph back to the diagram
				this.hidePreview();
			}
		});

		this.graph.view.addListener(mxEvent.SCALE, this.viewListener);
		this.graph.view.addListener(mxEvent.TRANSLATE, this.viewListener);
		this.graph.view.addListener(mxEvent.SCALE_AND_TRANSLATE, this.viewListener);
		this.graph.addListener(mxEvent.SIZE, this.viewListener);
	};

	/**
	 * Adds the info button of the given tile Tidy up, which says how Tidy up
	 * differs from the other tiles (arrangeTidyNote: it keeps the arrangement
	 * and fixes it, the others apply a new layout), at the end of the line of
	 * its name (addLayoutTileInfo). The tile goes into a wrapper with the
	 * button, as a button holds no button (on touch the wrapper of its eye).
	 * For panels with the tile Tidy up (init, and addSimpleTidyTile in
	 * Fusion, which adds its own tile). Returns the info button.
	 */
	LayoutPanel.prototype.addTidyInfo = function(tile)
	{
		if (this.tidyInfo == null && tile != null)
		{
			var wrap = tile.elt;

			if (wrap == null || wrap == tile.button)
			{
				wrap = document.createElement('div');
				wrap.className = 'geLayoutPanelTileWrap';

				if (tile.button.parentNode != null)
				{
					tile.button.parentNode.replaceChild(wrap, tile.button);
				}

				wrap.appendChild(tile.button);
				tile.elt = wrap;
			}

			this.tidyInfo = this.editorUi.addLayoutTileInfo(tile.button, wrap, 'arrangeTidyNote');
		}

		return this.tidyInfo;
	};

	/**
	 * Returns the entries of the tiles of the layouts: layoutPanelEntries,
	 * outside of the theme Fusion with the entries of layoutPanelExtraEntries
	 * after the tile in their after, so that every type of the settings has a
	 * tile (Org Chart, which Fusion adds itself).
	 */
	LayoutPanel.prototype.getEntries = function()
	{
		var entries = EditorUi.layoutPanelEntries.slice();

		if (!isFusion())
		{
			for (var i = 0; i < EditorUi.layoutPanelExtraEntries.length; i++)
			{
				var entry = EditorUi.layoutPanelExtraEntries[i];
				var index = entries.length;

				for (var j = 0; j < entries.length; j++)
				{
					if (entries[j].id == entry.after)
					{
						index = j + 1;
					}
				}

				entries.splice(index, 0, entry);
			}
		}

		return entries;
	};

	/**
	 * Adds the tile for the given entry of layoutPanelEntries: a button, on
	 * touch in a wrapper with the eye (elt of the tile is the child of the
	 * grid, the button or its wrapper).
	 */
	LayoutPanel.prototype.addTile = function(entry)
	{
		var button = document.createElement('button');
		button.setAttribute('type', 'button');
		button.className = 'geLayoutPanelTile';

		// The ID of the layout, as the tiles of the dialog
		if (entry.id != null)
		{
			button.setAttribute('data-tile', entry.id);
		}

		var thumb = document.createElement('div');
		thumb.className = 'geLayoutPanelThumb';
		thumb.setAttribute('aria-hidden', 'true');
		button.appendChild(thumb);

		var name = document.createElement('div');
		name.className = 'geLayoutPanelName';
		// Title Case as Tidy Up (Kym, 27 November 2026), sentence case in Fusion
		mxUtils.write(name, EditorUi.getLayoutName(entry.name));
		button.appendChild(name);

		var badge = document.createElement('span');
		badge.className = 'geLayoutPanelBadge';
		badge.style.display = 'none';
		mxUtils.write(badge, mxResources.get('suggested'));
		name.appendChild(badge);

		var desc = document.createElement('div');
		desc.className = 'geLayoutPanelDesc';
		mxUtils.write(desc, mxResources.get(entry.hint));
		button.appendChild(desc);

		var tile = {entry: entry, button: button, thumb: thumb, badge: badge, desc: desc, elt: button};
		this.tiles.push(tile);

		// Touch has no hover: a small eye on the tile, which is always shown,
		// previews (an element of its own, as a button holds no button)
		if (this.touch)
		{
			var wrap = document.createElement('div');
			wrap.className = 'geLayoutPanelTileWrap';
			wrap.appendChild(button);

			var eye = document.createElement('button');
			eye.setAttribute('type', 'button');
			eye.className = 'geLayoutPanelEye';
			eye.setAttribute('aria-pressed', 'false');
			eye.setAttribute('title', mxResources.get('preview'));
			eye.setAttribute('aria-label', mxResources.get('preview') + ': ' + EditorUi.getLayoutName(entry.name));
			var icon = document.createElement('span');
			icon.className = 'geLayoutPanelEyeIcon';
			icon.setAttribute('aria-hidden', 'true');
			icon.style.setProperty('--ge-layout-eye', 'url(\'' + Editor.visibleImage + '\')');
			eye.appendChild(icon);
			wrap.appendChild(eye);
			tile.eye = eye;
			tile.elt = wrap;

			mxEvent.addListener(eye, 'click', mxUtils.bind(this, function(evt)
			{
				this.toggleEyePreview(tile);
				mxEvent.consume(evt);
			}));
		}

		this.grid.appendChild(tile.elt);

		// A touch emulates mouseenter before its click: only the eye previews
		mxEvent.addListener(button, 'mouseenter', mxUtils.bind(this, function()
		{
			if (!this.touch)
			{
				this.hover = tile;
				this.updatePreview();
			}
		}));

		mxEvent.addListener(button, 'mouseleave', mxUtils.bind(this, function()
		{
			if (this.hover == tile)
			{
				this.hover = null;
				this.updatePreview(true);
			}
		}));

		// Only the focus of the keyboard previews, a click also focuses
		mxEvent.addListener(button, 'focus', mxUtils.bind(this, function()
		{
			if (!this.ignoreFocus && !this.touch && button.matches(':focus-visible'))
			{
				this.focus = tile;
				this.updatePreview();
			}
		}));

		mxEvent.addListener(button, 'blur', mxUtils.bind(this, function()
		{
			if (this.focus == tile)
			{
				this.focus = null;
				this.updatePreview();
			}
		}));

		// In the capture phase, as the picture may stop events (see click)
		button.addEventListener('pointerdown', mxUtils.bind(this, function()
		{
			this.downTile = tile;
		}), true);

		// A click, Enter or Space and a tap apply at once (the second click of
		// a double click does nothing, see applyTile). A click of the pointer
		// that did not go down on the tile is the click of a tap that opened
		// the panel under the finger, which applies nothing. In the capture
		// phase: the labels of the picture stop the clicks on them (links).
		button.addEventListener('click', mxUtils.bind(this, function(evt)
		{
			var down = this.downTile;
			this.downTile = null;

			if (evt.detail == 0 || down == tile)
			{
				this.applyTile(tile);
			}
		}), true);
	};

	/**
	 * Adds the tile of the given entry whose layout is loaded with it (Org
	 * Chart, see isLayoutTypeLoadable): it is disabled and has no picture
	 * until the layout is loaded, and it is removed if the layout cannot be
	 * loaded, without a spinner or an error dialog, so the other tiles stay
	 * usable (as the tile Org chart of Fusion, addSimpleOrgChartTile).
	 */
	LayoutPanel.prototype.addLoadingTile = function(entry)
	{
		this.addTile(entry);
		var tile = this.tiles[this.tiles.length - 1];
		tile.loading = true;
		tile.button.disabled = true;

		EditorUi.loadOrgChartScripts(mxUtils.bind(this, function()
		{
			tile.loading = false;

			if (this.previews != null && this.scope != null && mxUtils.indexOf(this.tiles, tile) >= 0)
			{
				this.renderTile(tile);
			}

			this.settingsLoaded(tile);
		}), mxUtils.bind(this, function()
		{
			var i = mxUtils.indexOf(this.tiles, tile);

			if (i >= 0)
			{
				this.tiles.splice(i, 1);
			}

			if (tile.elt.parentNode != null)
			{
				tile.elt.parentNode.removeChild(tile.elt);
			}

			if (this.settingsTile == tile)
			{
				this.loadSettings(null);
			}
		}));

		return tile;
	};

	/**
	 * Tile whose settings show below the tiles, or null (see showSettings).
	 */
	LayoutPanel.prototype.settingsTile = null;

	/**
	 * List that the settings show instead of the list of their tile until
	 * the user changes it (eg. the layout of the selected layout container,
	 * see showSettings), or null.
	 */
	LayoutPanel.prototype.settingsList = null;

	/**
	 * Counter of the IDs of the sections of the settings.
	 */
	LayoutPanel.settingsCount = 0;

	/**
	 * Creates the settings of a tile below the tiles in the given parent,
	 * hidden until EditorUi.showLayoutSettings shows them (see showSettings;
	 * no way of the UI since 1 December 2026: More options... opens the
	 * dialog Layout Settings, the driver: "der dialog war besser, die more
	 * options eingebettet im panel sind zu klein"): the title
	 * Settings: <name of the tile>, which hides them again, and the rows of
	 * Layout Settings (EditorUi.LayoutSettings), whose changes apply at once
	 * (see settingsChanged). A tile with options of its own (Org chart in
	 * Fusion, showOptions) shows the button for them instead of the rows.
	 */
	LayoutPanel.prototype.initSettings = function(parent)
	{
		var editorUi = this.editorUi;
		var id = 'geLayoutPanelSettings' + (++LayoutPanel.settingsCount);

		var section = document.createElement('div');
		section.className = 'geLayoutPanelSettings';
		section.setAttribute('id', id);
		section.setAttribute('role', 'region');
		section.setAttribute('aria-labelledby', id + 'Title');
		section.style.display = 'none';
		parent.appendChild(section);
		this.settingsSection = section;

		// The title of a section that is open, as Edit as JSON below it (see
		// addAdvancedSection): a click closes it
		var title = document.createElement('div');
		title.className = 'geCollapsibleTitle geExpanded geLayoutPanelSettingsTitle';
		title.setAttribute('id', id + 'Title');
		title.setAttribute('aria-expanded', 'true');
		editorUi.initKeyboardButton(title);
		section.appendChild(title);
		this.settingsTitle = title;

		mxEvent.addListener(title, 'click', mxUtils.bind(this, function()
		{
			this.hideSettings(true);
		}));

		var options = document.createElement('div');
		options.className = 'geLayoutPanelSettingsOptions';
		options.style.display = 'none';
		section.appendChild(options);
		this.settingsOptions = options;

		var btn = document.createElement('button');
		btn.setAttribute('type', 'button');
		btn.className = 'geLayoutPanelButton';
		mxUtils.write(btn, mxResources.get('options') + '...');
		options.appendChild(btn);

		mxEvent.addListener(btn, 'click', mxUtils.bind(this, function()
		{
			var tile = this.settingsTile;

			if (tile != null && typeof tile.entry.showOptions === 'function')
			{
				this.endPreview();
				tile.entry.showOptions(this, tile, this.settingsList);
			}
		}));

		this.settings = new LayoutSettings(editorUi, {change: mxUtils.bind(this, function(list, values, json)
		{
			this.settingsChanged(list, values, json);
		})});
		section.appendChild(this.settings.elt);
	};

	/**
	 * Returns true if the settings below the tiles are shown.
	 */
	LayoutPanel.prototype.isSettingsVisible = function()
	{
		return this.settingsSection != null && this.settingsSection.style.display != 'none';
	};

	/**
	 * Returns true if the layouts of the panel are applied to layout
	 * containers (see getLayoutScope).
	 */
	LayoutPanel.prototype.isContainerScope = function()
	{
		return this.scope != null && this.scope.containers != null;
	};

	/**
	 * Returns true if the given tile has settings: the tiles of the types of
	 * the settings (EditorUi.layoutTypes), not Tidy up, which applies itself,
	 * nor a tile with options of its own (see canShowSettings).
	 */
	LayoutPanel.prototype.hasSettings = function(tile)
	{
		return tile != null && typeof tile.entry.apply !== 'function' &&
			typeof tile.entry.showOptions !== 'function' &&
			EditorUi.layoutTypes[tile.entry.type] != null;
	};

	/**
	 * Returns true if the given tile of the panel can be the tile of the
	 * settings: a tile with settings or with options of its own.
	 */
	LayoutPanel.prototype.canShowSettings = function(tile)
	{
		return tile != null && mxUtils.indexOf(this.tiles, tile) >= 0 &&
			(this.hasSettings(tile) || typeof tile.entry.showOptions === 'function');
	};

	/**
	 * Returns the tile of the settings if no tile is given: the tile applied
	 * last, else the suggestion, else the first tile with settings. Rows is
	 * true for a tile with the rows (see hasSettings), not one with options
	 * of its own (eg. for a list that no tile shows, whose Edit as JSON is
	 * in the rows).
	 */
	LayoutPanel.prototype.getDefaultSettingsTile = function(rows)
	{
		var can = mxUtils.bind(this, function(t)
		{
			return this.canShowSettings(t) && (!rows || this.hasSettings(t));
		});
		var tile = (this.applied != null) ? this.applied.tile : null;

		if (!can(tile))
		{
			tile = this.getSuggestedTile();
		}

		for (var i = 0; i < this.tiles.length && !can(tile); i++)
		{
			tile = (this.hasSettings(this.tiles[i])) ? this.tiles[i] : null;
		}

		return (can(tile)) ? tile : null;
	};

	/**
	 * Shows the settings below the tiles (EditorUi.showLayoutSettings):
	 * of the given tile, else of the tile of the given list (see
	 * EditorUi.findLayoutSettingsEntry), which they show until the user
	 * changes it, else of the tile applied last or the suggestion (see
	 * getDefaultSettingsTile). Focus moves the focus into them.
	 */
	LayoutPanel.prototype.showSettings = function(list, focus, tile)
	{
		var shown = null;

		if (tile == null && Array.isArray(list))
		{
			var entries = [];

			for (var i = 0; i < this.tiles.length; i++)
			{
				entries.push(this.tiles[i].entry);
			}

			var index = EditorUi.findLayoutSettingsEntry(entries, list, this.isContainerScope());

			if (index >= 0 && this.canShowSettings(this.tiles[index]))
			{
				tile = this.tiles[index];

				// The list of the tile needs no list of its own; a tile with
				// options of its own gets it for them (Org chart in Fusion)
				shown = (JSON.stringify(list) != JSON.stringify(this.getApplyList(tile))) ? list : null;
			}
			else if (list.length > 0)
			{
				// A list that no tile shows (eg. several layouts) stays in Edit as
				// JSON of the default tile with the hint (see LayoutSettings.load),
				// a tile with the rows
				shown = list;
			}
		}

		tile = (this.canShowSettings(tile)) ? tile : this.getDefaultSettingsTile(shown != null);
		this.endPreview();
		this.loadSettings(tile, shown);

		if (this.settingsTile != null)
		{
			this.setSettingsVisible(true);

			if (focus)
			{
				this.focusSettings();
			}
		}
	};

	/**
	 * Shows the settings of the given tile, or of the default tile if the
	 * given one is gone (see getDefaultSettingsTile), with the given list
	 * instead of the list of the tile (see showSettings). Hides the settings
	 * if there is no such tile (eg. Org chart could not be loaded).
	 */
	LayoutPanel.prototype.loadSettings = function(tile, list)
	{
		tile = (this.canShowSettings(tile)) ? tile : this.getDefaultSettingsTile(Array.isArray(list));
		this.settingsTile = tile;
		this.settingsList = (tile != null && Array.isArray(list)) ? list : null;
		this.settingsScope = this.scope;
		this.settingsContainer = this.isContainerScope();
		this.settingsTitle.textContent = '';

		if (tile == null)
		{
			this.setSettingsVisible(false);
		}
		else
		{
			mxUtils.write(this.settingsTitle, mxResources.get('layoutSettingsFor',
				[EditorUi.getLayoutName(tile.entry.name)], 'Settings: {1}'));
			var options = !this.hasSettings(tile);
			this.settingsOptions.style.display = (options) ? '' : 'none';
			this.settings.elt.style.display = (options) ? 'none' : '';

			if (!options)
			{
				this.settings.load((this.settingsList != null) ? this.settingsList :
					this.getApplyList(tile), this.settingsContainer);
			}
		}
	};

	/**
	 * Called when the layouts of the given tile are loaded (see
	 * addLoadingTile): settings that show the tile show its rows now, which
	 * LayoutSettings.load leaves out before (only Edit as JSON with its hint),
	 * with the list that they show for the same scope (see refreshSettings),
	 * and the focus moves from their title, where focusSettings put it
	 * without the rows, into them. A change that waits for its delay loads
	 * the rows itself (see LayoutSettings.scheduleJson) and is not dropped.
	 */
	LayoutPanel.prototype.settingsLoaded = function(tile)
	{
		if (this.previews != null && this.settingsTile == tile && this.isSettingsVisible() &&
			mxUtils.indexOf(this.tiles, tile) >= 0 && !this.settings.isPending())
		{
			var focused = document.activeElement == this.settingsTitle;
			this.loadSettings(tile, (this.settingsList != null &&
				LayoutPanel.isSameScope(this.settingsScope, this.scope)) ? this.settingsList : null);

			if (focused && this.isSettingsVisible())
			{
				this.focusSettings();
			}
		}
	};

	/**
	 * Shows or hides the settings below the tiles. The panel has the class
	 * geLayoutPanelSettingsOpen while they are shown.
	 */
	LayoutPanel.prototype.setSettingsVisible = function(visible)
	{
		if (this.settingsSection != null)
		{
			var title = this.settingsTitle;
			this.settingsSection.style.display = (visible) ? '' : 'none';
			this.container.classList.toggle('geLayoutPanelSettingsOpen', visible);
			title.classList.toggle('geExpanded', visible);
			title.setAttribute('aria-expanded', (visible) ? 'true' : 'false');
		}
	};

	/**
	 * Returns the layout of the scope of the panel as JSON: the list of
	 * Layout Settings (see EditorUi.getLayoutSettingsList), eg. the layout of
	 * the selected layout container or the last layout (see setAppliedSource
	 * and showSettingsDialog). Scope is the scope of the panel if it is
	 * missing.
	 */
	LayoutPanel.prototype.getSettingsSource = function(scope)
	{
		return JSON.stringify(this.editorUi.getLayoutSettingsList(null,
			(scope != null) ? scope : this.scope));
	};

	/**
	 * Records what the given layout of the panel left for its scope (see
	 * getSettingsSource), when it is done, so More options... shows its tile
	 * only while the layout of the scope is still that (see
	 * showSettingsDialog).
	 */
	LayoutPanel.prototype.setAppliedSource = function(applied)
	{
		applied.source = this.getSettingsSource(applied.scope);
	};

	/**
	 * Runs a refresh that waits for its delay now (see scheduleRefresh), eg.
	 * after a selection of a moment ago.
	 */
	LayoutPanel.prototype.flushRefresh = function()
	{
		if (this.refreshThread != null)
		{
			window.clearTimeout(this.refreshThread);
			this.refreshThread = null;
			this.refresh();
		}
	};

	/**
	 * Hides the settings below the tiles (their title). The focus goes to
	 * More options if it was in the settings or if focus is true.
	 */
	LayoutPanel.prototype.hideSettings = function(focus)
	{
		var focused = this.settingsSection != null &&
			this.settingsSection.contains(document.activeElement);
		this.setSettingsVisible(false);

		if ((focus || focused) && this.moreButton != null)
		{
			this.moreButton.focus();
		}
	};

	/**
	 * Focuses the first control of the settings that is shown (the chosen
	 * direction, else the first field, else Options... of a tile with options
	 * of its own), else their title. Options... comes before the rows and is
	 * hidden while they show.
	 */
	LayoutPanel.prototype.focusSettings = function()
	{
		var section = this.settingsSection;
		var elts = [section.querySelector('.geLayoutSettingsRows [aria-pressed="true"]')].concat(
			Array.prototype.slice.call(section.querySelectorAll('.geLayoutSettingsRows input, ' +
			'.geLayoutSettingsRows button, .geLayoutPanelSettingsOptions button')));
		var elt = this.settingsTitle;

		for (var i = 0; i < elts.length; i++)
		{
			if (elts[i] != null && elts[i].offsetParent != null)
			{
				elt = elts[i];
				break;
			}
		}

		elt.focus();
	};

	/**
	 * Shows the settings of the current tile again after a refresh (eg. a
	 * selection of a layout container, whose layouts keep their position),
	 * unless they have the focus or a change waits for its delay. A list of
	 * their own (see showSettings) stays for the same scope. A selection of
	 * another layout container shows its layout, as Layout Settings of it
	 * does (see EditorUi.getLayoutContainerList), so a change keeps the
	 * options of its layout that the rows don't show.
	 */
	LayoutPanel.prototype.refreshSettings = function()
	{
		if (this.isSettingsVisible() && !this.settings.isPending() &&
			!this.settingsSection.contains(document.activeElement))
		{
			var same = LayoutPanel.isSameScope(this.settingsScope, this.scope);
			var list = (!same) ? this.editorUi.getLayoutContainerList(this.scope) : null;

			if (list != null)
			{
				this.showSettings(list, false);
			}
			else
			{
				this.loadSettings(this.settingsTile, (this.settingsList != null && same) ?
					this.settingsList : null);
			}
		}
	};

	/**
	 * Called after the user changed the settings of a tile (see
	 * LayoutSettings): the tile keeps them (see EditorUi.setLayoutTileSettings,
	 * also for the dialog and when the panel opens again) and applies them
	 * at once in place of its layout before while that is the last edit, so
	 * the changes are one step of undo (see applyTile), as a second tile
	 * replaces the layout of the first. Layout containers get the layout as
	 * their child layout (see applyLayoutList). The values of the form are
	 * kept as the keys that differ from those of the tile (see
	 * EditorUi.getLayoutOverrides), so they stay for another spacing,
	 * else the list (the JSON, or a list that the settings showed for a
	 * container).
	 */
	LayoutPanel.prototype.settingsChanged = function(list, values, json)
	{
		var editorUi = this.editorUi;
		var tile = this.settingsTile;

		if (!this.hasSettings(tile) || mxUtils.indexOf(this.tiles, tile) < 0)
		{
			return;
		}

		// A change that waited for its delay (a number, the JSON) while the
		// selection changed belongs to the shapes that the settings showed: it
		// is dropped, so no other shapes move, and the settings show the new
		// selection (refreshSettings skips them while a change waits)
		if (!LayoutPanel.isSameScope(this.settingsScope, editorUi.getLayoutScope()))
		{
			this.settingsList = null;
			this.loadSettings(tile);

			return;
		}

		var current = editorUi.getLayoutTileSettings(tile.entry);
		var exact = json || values == null || this.settingsList != null ||
			(current != null && current.json != null);

		// A direction of the other axis is the tile of that axis, which the
		// title names and which replaces the layout before as a second tile
		// does (see applyTile), also for a list of their own or of the tile
		// (the JSON): the tile keeps the axis of its name for a later click
		var entries = this.tiles.map(function(t) { return t.entry; });
		var entry = EditorUi.getLayoutAxisEntry(entries, tile.entry, list,
			this.settingsContainer, mxUtils.bind(this, function(e)
		{
			var t = this.tiles[mxUtils.indexOf(entries, e)];

			return !t.button.disabled && this.hasSettings(t);
		}));

		if (entry != tile.entry)
		{
			tile = this.tiles[mxUtils.indexOf(entries, entry)];
			this.settingsTile = tile;
			this.settingsTitle.textContent = '';
			mxUtils.write(this.settingsTitle, mxResources.get('layoutSettingsFor',
				[EditorUi.getLayoutName(tile.entry.name)], 'Settings: {1}'));
		}

		var settings = null;

		if (exact)
		{
			settings = {json: list};
		}
		else
		{
			var overrides = EditorUi.getLayoutOverrides(this.getEntryList(tile.entry),
				values, this.settingsContainer);
			settings = (overrides != null) ? {overrides: overrides} : null;
		}

		this.settingsList = null;
		editorUi.setLayoutTileSettings(tile.entry, settings);
		editorUi.customLayoutConfig = list;
		this.applyTile(tile, true);

		// The picture of the tile (a layout that changes nothing renders no
		// other pictures, see refresh)
		if (this.previews != null && mxUtils.indexOf(this.tiles, tile) >= 0)
		{
			this.renderTile(tile);
		}
	};

	/**
	 * Returns the list of layouts that the given tile applies: the list of
	 * the tile (see getEntryList) with its settings (see settingsChanged).
	 * A tile without settings (eg. Org chart of Fusion, which has options of
	 * its own, see hasSettings) applies its list: the settings under its ID
	 * are those of another tile (Org Chart of Classic and Simple, kept for
	 * the session after a switch of the theme).
	 */
	LayoutPanel.prototype.getApplyList = function(tile)
	{
		var list = this.getEntryList(tile.entry);
		var markers = this.getMarkers();

		return (this.hasSettings(tile)) ? this.editorUi.getLayoutTileList(tile.entry,
			list, this.isContainerScope(), markers.size, markers.span) : list;
	};

	/**
	 * Returns the key of what the given tile applies now: the spacing and its
	 * settings (see applyTile and getApplyList).
	 */
	LayoutPanel.prototype.getApplyKey = function(tile)
	{
		return this.preset + '\n' + JSON.stringify((this.hasSettings(tile)) ?
			this.editorUi.getLayoutTileSettings(tile.entry) : null);
	};

	/**
	 * Sets the spacing of the tiles (Compact, Normal, Airy): the spacings of
	 * the settings of the tiles make way for it (see resetLayoutTileSpacing),
	 * and the pictures and the settings show it. A list that the settings
	 * show for the same scope (eg. the layout of a container, see
	 * showSettings) stays with the spacings (see EditorUi.getLayoutPresetList).
	 */
	LayoutPanel.prototype.setPreset = function(value)
	{
		var markers = this.getMarkers();
		this.preset = value;
		this.editorUi.layoutPickerSpacing = value;
		this.editorUi.resetLayoutTileSpacing(value);
		this.endPreview();
		this.render();

		if (this.isSettingsVisible())
		{
			this.loadSettings(this.settingsTile, (this.settingsList != null &&
				LayoutPanel.isSameScope(this.settingsScope, this.scope)) ?
				EditorUi.getLayoutPresetList(this.settingsList, value, this.settingsContainer,
					markers.size, markers.span) : null);
		}
	};

	/**
	 * Returns the tile with the badge Suggested or null.
	 */
	LayoutPanel.prototype.getSuggestedTile = function()
	{
		var suggested = (this.scope != null) ? this.getSuggestion() : null;

		for (var i = 0; suggested != null && i < this.tiles.length; i++)
		{
			if (this.tiles[i].entry.id == suggested)
			{
				return this.tiles[i];
			}
		}

		return null;
	};

	/**
	 * More options... of the footer: opens the dialog Layout Settings (see
	 * EditorUi.showLayoutSettingsDialog) for the scope of the panel, as in
	 * production before #1911 (the driver, 1 December 2026: "Bitte wie in
	 * Produktion wiederherstellen: "More options..." öffnet den
	 * Layout-Einstellungen-Dialog, in allen Themes"), with what the layout of
	 * the scope is now (Codex's and Opus's reviews of the branch
	 * voice/more-options-layout-dialog): what the settings below the tiles
	 * show where they show for the scope, else the tile that was applied last
	 * while the layout of its scope is still that tile's (see
	 * setAppliedSource), else the layout of
	 * the selected layout container or the last layout (see
	 * EditorUi.getLayoutSettingsList), else the suggestion. The list of a
	 * tile is that with its settings (see getApplyList), so the dialog shows
	 * what the tile applies, in layout containers without the options that
	 * the tiles apply once (getContainerTileDialogList). A tile with options
	 * of its own shows them (Org chart in Fusion, showOptions), and one
	 * without a layout of its own (Tidy up) opens the dialog without a list.
	 * A change of the settings that waits for its delay (a number, the JSON)
	 * is passed on first, so the dialog shows it and nothing changes behind
	 * the dialog; an invalid JSON in shown settings (one that waited, or whose
	 * error shows) keeps its text and error and opens no dialog, as the type
	 * and the spacing of the dialog do (flushJson). Only the own layout of a
	 * single layout container goes to the dialog as it is, with the switches
	 * that the user set in its dialog; every other list (of a tile, its
	 * settings or the last layout) goes to layout containers without the
	 * options that the tiles apply once. The panel stays open and nothing
	 * else changes before Apply of the dialog.
	 */
	LayoutPanel.prototype.showSettingsDialog = function()
	{
		// A selection of a moment ago is the scope of the dialog
		this.flushRefresh();

		// An invalid JSON keeps its text and shows its error, also after its
		// delay (reviews of jgraph/drawio-dev#1979 and #1998)
		var flushed = this.settings == null || this.settings.flush();

		if (this.isSettingsVisible() && (!flushed || this.settings.isInvalid()))
		{
			return;
		}

		var tile = null;
		var list = null;
		// A list that is not the own layout of the container (of a tile, its
		// settings or the last layout), which containers get without the
		// options that the tiles apply once
		var strip = false;

		if (this.isSettingsVisible() && this.settings != null && this.settings.list != null &&
			this.hasSettings(this.settingsTile) && LayoutPanel.isSameScope(this.settingsScope, this.scope))
		{
			list = this.settings.list;

			// A list of their own (eg. the layout of the container with the
			// switches of its dialog) is not the list of the tile (review of
			// jgraph/drawio-dev#1979); a change of the settings makes it the
			// tile's (settingsChanged)
			strip = this.settingsList == null;
		}
		else if (this.applied != null && this.canShowSettings(this.applied.tile) &&
			LayoutPanel.isSameScope(this.applied.scope, this.scope) &&
			this.applied.source != null && this.applied.source == this.getSettingsSource())
		{
			tile = this.applied.tile;
		}
		else
		{
			list = this.editorUi.getLayoutSettingsList(null, this.scope);
			tile = (list == null) ? this.getSuggestedTile() : null;

			// The last layout is not the own layout of the containers (eg. a
			// balloon tree on the page with several containers selected;
			// review of jgraph/drawio-dev#1998)
			strip = list != null && this.editorUi.getLayoutContainerList(this.scope) == null;
		}

		if (tile != null && typeof tile.entry.showOptions === 'function')
		{
			tile.entry.showOptions(this, tile);
		}
		else
		{
			if (tile != null && typeof tile.entry.layout !== 'function' &&
				typeof tile.entry.apply !== 'function')
			{
				list = this.getApplyList(tile);
				strip = true;
			}

			// Layout containers keep the options that the tiles apply once
			// out of their childLayout, and so does the dialog
			if (strip && this.isContainerScope())
			{
				list = EditorUi.getContainerTileDialogList(list);
			}

			this.editorUi.showLayoutSettingsDialog(list, this.scope);
		}
	};

	/**
	 * Shows the picture of the given tile on the canvas or ends it if it is
	 * shown (the eye of a tile on touch). In Fusion the preview bar has Apply
	 * and Cancel (SimplePreviewBar.js); elsewhere the eye again, the eye of
	 * another tile or the tile itself, which applies, ends it.
	 */
	LayoutPanel.prototype.toggleEyePreview = function(tile)
	{
		var shown = this.eyeTile == tile && this.previewTile == tile;
		this.hover = null;
		this.focus = null;
		this.hidePreview();

		if (!shown && !tile.button.disabled)
		{
			this.showPreview(tile);

			if (this.previewTile == tile)
			{
				this.eyeTile = tile;
				this.updateEyes();

				// The picture is on the canvas above the sheet
				this.frame.showDiagram();
			}
		}
	};

	/**
	 * Marks the eye of the tile whose picture is on the canvas (aria-pressed).
	 */
	LayoutPanel.prototype.updateEyes = function()
	{
		if (this.eyeTile != null && this.previewTile != this.eyeTile)
		{
			this.eyeTile = null;
		}

		for (var i = 0; i < this.tiles.length; i++)
		{
			var eye = this.tiles[i].eye;
			var pressed = (this.tiles[i] == this.eyeTile) ? 'true' : 'false';

			if (eye != null && eye.getAttribute('aria-pressed') != pressed)
			{
				eye.setAttribute('aria-pressed', pressed);
			}
		}
	};

	/**
	 * Returns true if the edits of the given layout of the panel (see applied)
	 * are the last edits of the history and its layout is done.
	 */
	LayoutPanel.prototype.isAppliedLast = function(applied)
	{
		return applied != null && !applied.open &&
			LayoutPanel.isLastEdits(this.editorUi.editor.undoManager, applied.edits);
	};

	/**
	 * Returns true if the given edits are the last edits of the given undo
	 * manager, in this order (the next undo undoes them).
	 */
	LayoutPanel.isLastEdits = function(um, edits)
	{
		var n = edits.length;

		if (n == 0 || um.indexOfNextAdd < n)
		{
			return false;
		}

		for (var i = 0; i < n; i++)
		{
			if (um.history[um.indexOfNextAdd - n + i] !== edits[i])
			{
				return false;
			}
		}

		return true;
	};

	/**
	 * Returns true if the given edits are the next edits of the given undo
	 * manager, in this order (the next redo redoes them).
	 */
	LayoutPanel.isNextEdits = function(um, edits)
	{
		for (var i = 0; i < edits.length; i++)
		{
			if (um.history[um.indexOfNextAdd + i] !== edits[i])
			{
				return false;
			}
		}

		return true;
	};

	/**
	 * Returns true if the given scopes (see getLayoutScope) lay out the same
	 * cells: a scope without cells lays out the children of its parent (see
	 * getLayoutScopeCells), so a selection of exactly these cells is the same
	 * scope, eg. the cells that redo of a layout of the page selects (the
	 * undoHandler of Editor) or Select All.
	 */
	LayoutPanel.isSameScope = function(a, b)
	{
		var same = function(c1, c2)
		{
			if (c1 == null || c2 == null)
			{
				return c1 == c2;
			}
			else if (c1.length != c2.length)
			{
				return false;
			}

			var lookup = new mxDictionary();

			for (var i = 0; i < c2.length; i++)
			{
				lookup.put(c2[i], true);
			}

			for (var i = 0; i < c1.length; i++)
			{
				if (!lookup.get(c1[i]))
				{
					return false;
				}
			}

			return true;
		};

		var cells = function(scope)
		{
			return (scope.cells != null || scope.containers != null) ? scope.cells :
				(scope.parent.children || []);
		};

		return a != null && b != null && a.parent == b.parent &&
			same(cells(a), cells(b)) && same(a.containers, b.containers);
	};

	/**
	 * Returns true if the layout of the given tile replaces the layout that
	 * the panel applied before (see applyTile). Connectors only and Tidy up
	 * (the tiles with a function apply of their own) keep the shapes where
	 * they are, as their pictures show them: they go on top of the layout
	 * before.
	 */
	LayoutPanel.prototype.isReplacing = function(tile)
	{
		return LayoutPanel.isReplacingEntry(tile.entry);
	};

	/**
	 * Returns true if the layout of the given entry of a tile replaces the
	 * layout before (see isReplacing, also for the dialog).
	 */
	LayoutPanel.isReplacingEntry = function(entry)
	{
		return entry.type != 'connectors' && typeof entry.apply !== 'function';
	};

	/**
	 * Applies the layout of the given tile (see apply). The layout that the
	 * panel applied before is undone first while it is the last edit and the
	 * scope is the same, and the selection before it comes back, so the
	 * second tile replaces it, as the tiles of Tidy up replace their result
	 * (TidyWindow.select), except for the tiles that keep the shapes where
	 * they are (isReplacing). A new selection of other shapes is a new scope
	 * whose layout keeps the one before. The same tile with the same spacing
	 * on the same scope while its layout is the last edit or still runs does
	 * nothing (eg. the second click of a double click). The picture of the
	 * tile on the canvas ends (eg. Apply of the preview bar or a tap while
	 * the eye shows it), and the pointer that rests on the tile shows no
	 * preview of the result. settings is true for a change of the section
	 * Settings (settingsChanged): the same tile with other settings replaces
	 * its layout too, also a tile that keeps the shapes, and the section
	 * keeps the tile it shows; without it a click shows the tile in the
	 * open section. The tile, the spacing and its settings are the key of
	 * the layout (getApplyKey), so the same key does nothing.
	 */
	LayoutPanel.prototype.applyTile = function(tile, settings)
	{
		var last = this.applied;

		// A change of the settings of a tile whose picture failed applies, as
		// the user changed it on purpose (eg. a list in Edit as JSON that
		// repairs it); a list that fails reports it when it runs
		if (tile == null || (tile.button.disabled && !settings) || !this.graph.isEnabled())
		{
			return;
		}

		this.hover = null;
		this.focus = null;
		this.hidePreview();

		// The settings below the tiles show the tile that is applied, also the
		// same tile while they show a list of their own (eg. the layout of a
		// container), which the click replaces with the list of the tile
		if (!settings && this.isSettingsVisible() && (tile != this.settingsTile ||
			this.settingsList != null) && this.canShowSettings(tile))
		{
			this.loadSettings(tile);
		}

		var same = last != null && LayoutPanel.isSameScope(last.scope, this.editorUi.getLayoutScope());
		var key = this.getApplyKey(tile);

		if (same && last.tile == tile && last.key == key && (last.open || this.isAppliedLast(last)))
		{
			return;
		}

		// A layout of the same scope that still runs (eg. a list whose next
		// layout waits for ELK) stops here, so the edits that it made so far
		// are replaced as those of a layout that is done, not kept below the
		// next one (one step of undo)
		if (same && last.open)
		{
			this.closeApplied(last, true);
		}

		var isLast = same && this.isAppliedLast(last);

		// A change of the settings of the tile replaces its layout before
		var replaced = (isLast && (this.isReplacing(tile) || (settings &&
			last.tile == tile))) ? last : null;

		if (replaced != null)
		{
			var um = this.editorUi.editor.undoManager;

			for (var i = 0; i < replaced.edits.length; i++)
			{
				um.undo();
			}

			this.restoreSelection(replaced.selection);
		}

		this.apply(tile, replaced, settings);
	};

	/**
	 * Selects the given cells that are still in the model.
	 */
	LayoutPanel.prototype.restoreSelection = function(selection)
	{
		var cells = [];

		for (var i = 0; i < selection.length; i++)
		{
			if (this.graph.model.contains(selection[i]))
			{
				cells.push(selection[i]);
			}
		}

		this.graph.setSelectionCells(cells);
	};

	/**
	 * Brings back the given layout that the panel replaced (see applyTile)
	 * after the layout that replaced it failed without an edit: its edits
	 * are redone while they are the next edits of the history.
	 */
	LayoutPanel.prototype.restoreReplaced = function(replaced, selection)
	{
		var um = this.editorUi.editor.undoManager;

		if (!LayoutPanel.isNextEdits(um, replaced.edits))
		{
			return;
		}

		for (var i = 0; i < replaced.edits.length; i++)
		{
			um.redo();
		}

		this.restoreSelection(selection);
		this.applied = replaced;
	};

	/**
	 * Updates the pictures after changes.
	 */
	LayoutPanel.prototype.scheduleRefresh = function()
	{
		window.clearTimeout(this.refreshThread);

		this.refreshThread = window.setTimeout(mxUtils.bind(this, function()
		{
			this.refreshThread = null;
			this.refresh();
		}), LayoutPanel.refreshDelay);
	};

	/**
	 * Shows the line above the tiles that names the whole page where the
	 * current scope arranges the page although cells are selected (see
	 * isLayoutPageScopeOfSelection), else hides it.
	 */
	LayoutPanel.prototype.updateScopeNote = function()
	{
		if (this.scopeNote != null)
		{
			this.scopeNote.style.display = (this.editorUi.isLayoutPageScopeOfSelection(this.scope)) ? '' : 'none';
		}
	};

	/**
	 * Updates the scope, the counter, the suggestion and the pictures.
	 */
	LayoutPanel.prototype.refresh = function()
	{
		var editorUi = this.editorUi;
		var model = this.graph.model;
		this.hidePreview();
		var scope = editorUi.getLayoutScope();

		// In Fusion the pictures of the same scope, revision, spacing and size
		// are kept, eg. after a selection in the same scope (vmyn U3), where
		// the selection may still change what the line of the page says
		if (isFusion() && this.previews != null && this.scope != null &&
			this.renderedKey != null && this.getRenderKey(scope) == this.renderedKey)
		{
			this.scope = scope;
			this.updateScopeNote();

			return;
		}

		this.scope = scope;
		this.updateScopeNote();

		if (this.previews == null)
		{
			this.previews = new LayoutPreviews(editorUi, this.scope);

			// The pictures render while the page is idle, so taps, keys and
			// the editor come first (vmyn U3)
			this.previews.idle = isFusion();
		}
		else
		{
			this.previews.setScope(this.scope);
		}

		// Shapes and connectors of the scope
		var cells = editorUi.getLayoutScopeCells(this.scope, Infinity);
		var vertices = 0;
		var edges = 0;

		for (var i = 0; i < cells.length; i++)
		{
			if (model.isVertex(cells[i]))
			{
				vertices++;
			}
			else if (model.isEdge(cells[i]))
			{
				edges++;
			}
		}

		this.counter.innerHTML = '';
		mxUtils.write(this.counter, mxResources.get('arrangeCount', [vertices, edges]));
		var suggested = this.getSuggestion();

		for (var i = 0; i < this.tiles.length; i++)
		{
			var tile = this.tiles[i];
			var isSuggested = tile.entry.id == suggested;
			// The name of the tile is its visible text (name, Suggested and hint):
			// an aria-label would differ from the labels of the picture, which
			// are visible text too (WCAG 2.5.3)
			tile.badge.style.display = (isSuggested) ? '' : 'none';
		}

		this.render();
		this.refreshSettings();
	};

	/**
	 * Returns the ID of the tile with the badge Suggested for the scope or null
	 * (see getSuggestedLayout).
	 */
	LayoutPanel.prototype.getSuggestion = function()
	{
		return this.editorUi.getSuggestedLayout(this.scope);
	};

	/**
	 * Renders the pictures of the tiles with the spacing preset. Does nothing
	 * before the first refresh, which renders them (the host of Fusion runs it
	 * when it is open, see EditorUi.simpleArrangeMinWidth), and after destroy.
	 */
	LayoutPanel.prototype.render = function()
	{
		if (this.previews == null)
		{
			return;
		}

		this.example.style.display = 'none';
		this.previews.startPass();
		this.renderedKey = this.getRenderKey(this.scope);

		for (var i = 0; i < this.tiles.length; i++)
		{
			this.renderTile(this.tiles[i]);
		}
	};

	/**
	 * Returns the list of layouts of the given entry of a tile with the
	 * spacing preset and the arrows of the scope (see getMarkers): the list
	 * of its getList function (eg. Org chart in Fusion, which keeps the
	 * options of its own) or the one of its type and direction (see
	 * EditorUi.getLayoutPickerList).
	 */
	LayoutPanel.prototype.getEntryList = function(entry)
	{
		var markers = this.getMarkers();

		return (typeof entry.getList === 'function') ? entry.getList(this.preset, markers.size, markers.span) :
			EditorUi.getLayoutPickerList(entry, this.preset, markers.size, markers.span);
	};

	/**
	 * Returns the arrows of the given scope or of the scope of the panel as
	 * {size, span} (see EditorUi.getLayoutMarkers), once per scope: refresh
	 * gets a new scope for every change of the diagram that changes the
	 * pictures, also of the arrows (see isLayoutEdit).
	 */
	LayoutPanel.prototype.getMarkers = function(scope)
	{
		scope = (scope != null) ? scope : this.scope;

		if (this.markerScope !== scope || this.markers == null)
		{
			this.markerScope = scope;
			this.markers = (scope != null) ? this.editorUi.getLayoutMarkers(scope) : {size: 0, span: 0};
		}

		return this.markers;
	};

	/**
	 * Returns the list of layouts of the given tile with the spacing preset,
	 * or the function of a tile that draws its picture itself (the layout of
	 * its entry, see LayoutPreviews.run).
	 */
	LayoutPanel.prototype.getTileList = function(tile)
	{
		return (typeof tile.entry.layout === 'function') ? tile.entry.layout :
			this.getApplyList(tile);
	};

	/**
	 * Renders the picture of the given tile. A tile whose entry has an
	 * isExample function that returns true shows the example. A tile whose
	 * entry has a whenReady function (Tidy up in Classic and Simple, see
	 * createTidyLayoutEntry) renders when it calls back, an isEnabled function
	 * disables the tile and a getHint function gives its description.
	 */
	LayoutPanel.prototype.renderTile = function(tile)
	{
		var entry = tile.entry;

		// No picture until the layout is loaded (see addLoadingTile)
		if (tile.loading)
		{
			tile.button.disabled = true;

			return;
		}

		tile.button.disabled = false;
		var example = typeof entry.isExample === 'function' && entry.isExample() === true;

		if (typeof entry.getHint === 'function' && tile.desc != null)
		{
			tile.desc.textContent = entry.getHint();
		}

		if (typeof entry.whenReady === 'function' && !example && this.previews.sources != null)
		{
			var previews = this.previews;
			var pass = previews.pass;

			// The picture of the previous result is not shown on the canvas
			// while the new one is computed (see LayoutPreviews.getResult)
			for (var i = 0; i < previews.graphs.length; i++)
			{
				if (previews.graphs[i].container == tile.thumb)
				{
					previews.graphs[i].layoutPreviewStale = true;
				}
			}

			entry.whenReady(mxUtils.bind(this, function()
			{
				if (this.previews == previews && previews.pass == pass)
				{
					this.renderTilePicture(tile, false);
				}
			}));
		}
		else
		{
			this.renderTilePicture(tile, example);
		}
	};

	/**
	 * Renders the picture of the given tile, or the example (see renderTile).
	 */
	LayoutPanel.prototype.renderTilePicture = function(tile, example)
	{
		var entry = tile.entry;

		// Layouts that fail for the diagram (eg. a radial tree without a
		// root) show the example and can't be chosen
		this.previews.render(tile.thumb, this.getTileList(tile),
			tile.thumb.clientWidth || 196, tile.thumb.clientHeight || 100,
			mxUtils.bind(this, function(isExample, failed)
		{
			tile.button.disabled = failed || (typeof entry.isEnabled === 'function' &&
				!entry.isEnabled());

			if (typeof entry.getHint === 'function' && tile.desc != null)
			{
				tile.desc.textContent = entry.getHint();
			}

			if (tile.eye != null && tile.eye.disabled != tile.button.disabled)
			{
				tile.eye.disabled = tile.button.disabled;
			}

			if (isExample && !failed)
			{
				this.example.style.display = '';
			}

			// Shows the picture of a tile that was hovered while it was
			// computed
			if (this.previewTile == null && (this.hover == tile || this.focus == tile))
			{
				this.updatePreview();
			}
		}), true, example);
	};

	/**
	 * Shows the picture of the hovered or focused tile on the canvas once the
	 * pointer or the focus rested on it for previewDelay ms, or morphs back to
	 * the cells as they are. Pointer is true if the pointer left a tile (the
	 * preview bar of Fusion keeps the picture on its way to the bar, see
	 * SimplePreviewBar.js).
	 */
	LayoutPanel.prototype.updatePreview = function(pointer)
	{
		var tile = this.hover || this.focus;
		window.clearTimeout(this.previewThread);
		this.previewThread = null;

		if (tile == null)
		{
			this.hidePreview(true);
		}
		else if (tile != this.previewTile)
		{
			this.previewThread = window.setTimeout(mxUtils.bind(this, function()
			{
				this.previewThread = null;

				if ((this.hover || this.focus) == tile && tile != this.previewTile)
				{
					this.showPreview(tile);
				}
			}), LayoutPanel.previewDelay);
		}
	};

	/**
	 * Returns true if the diagram morphs into the pictures: animations are
	 * allowed and the user does not prefer reduced motion.
	 */
	LayoutPanel.prototype.isMorphEnabled = function()
	{
		return this.editorUi.allowAnimation && !(typeof window.matchMedia === 'function' &&
			window.matchMedia('(prefers-reduced-motion: reduce)').matches);
	};

	/**
	 * Returns [cell, geometry before, geometry after] for each cell of the
	 * given root of a picture, where the geometry before is the one of the
	 * copy of the cell in the diagram, or null if the picture does not have
	 * the cells of the copies (the layout added or removed cells).
	 */
	LayoutPanel.prototype.getMorphGeometries = function(root)
	{
		var cells = (this.previews != null) ? this.previews.cells : null;
		var layer = (root != null && root.getChildCount() > 0) ? root.getChildAt(0) : null;

		if (cells == null || layer == null || layer.getChildCount() != cells.length)
		{
			return null;
		}

		var result = [];
		var stack = [];

		for (var i = 0; i < cells.length; i++)
		{
			stack.push([cells[i], layer.getChildAt(i)]);
		}

		while (stack.length > 0)
		{
			var pair = stack.pop();

			if (pair[0].getChildCount() != pair[1].getChildCount() ||
				pair[0].isEdge() != pair[1].isEdge())
			{
				return null;
			}

			result.push([pair[1], (pair[0].geometry != null) ? pair[0].geometry.clone() : null,
				pair[1].geometry]);

			for (var i = 0; i < pair[0].getChildCount(); i++)
			{
				stack.push([pair[0].getChildAt(i), pair[1].getChildAt(i)]);
			}
		}

		return result;
	};

	/**
	 * Returns the geometries of the cells of the picture on the canvas where
	 * they are drawn (the picture or a morph on its way), in the order of
	 * morphGeometries, or null if no picture is on the canvas. Shapes of the
	 * first level get the position of their state, the others keep theirs.
	 */
	LayoutPanel.prototype.getShownGeometries = function()
	{
		var geos = this.morphGeometries;
		var overlay = this.overlay;

		if (geos == null || overlay == null || overlay.container.style.display == 'none')
		{
			return null;
		}

		var model = overlay.model;
		var view = overlay.view;
		var s = view.scale;
		var result = [];

		for (var i = 0; i < geos.length; i++)
		{
			var cell = geos[i][0];
			var geo = model.getGeometry(cell);
			var state = view.getState(cell);
			var parent = model.getParent(cell);

			if (geo != null && state != null && model.isVertex(cell) && !geo.relative &&
				parent != null && model.getParent(parent) == model.getRoot())
			{
				geo = geo.clone();
				geo.x = state.x / s - view.translate.x;
				geo.y = state.y / s - view.translate.y;
			}

			result.push(geo);
		}

		return result;
	};

	/**
	 * Morphs the picture on the canvas from the geometries it shows to the
	 * geometries at the given index of morphGeometries (1 is the diagram, 2
	 * the picture) and calls done at the end.
	 */
	LayoutPanel.prototype.morph = function(index, done)
	{
		var model = this.overlay.model;
		var geos = this.morphGeometries;

		// A morph that was stopped on its way keeps its update open, so this
		// one starts where the shapes are
		if (!this.morphUpdate)
		{
			model.beginUpdate();
			this.morphUpdate = true;
		}

		for (var i = 0; i < geos.length; i++)
		{
			model.setGeometry(geos[i][0], geos[i][index]);
		}

		var morph = new mxMorphing(this.overlay, LayoutPanel.morphSteps, null, LayoutPanel.morphDelay);
		this.morphing = morph;

		morph.addListener(mxEvent.DONE, mxUtils.bind(this, function()
		{
			if (this.morphing == morph)
			{
				this.morphing = null;
				this.morphUpdate = false;
				model.endUpdate();

				if (done != null)
				{
					done();
				}
			}
		}));

		morph.startAnimation();
	};

	/**
	 * Ends the morph of the picture on the canvas at its end, or where it is
	 * if keepUpdate is true (the next morph starts there and ends the update).
	 */
	LayoutPanel.prototype.stopMorph = function(keepUpdate)
	{
		if (this.morphing != null)
		{
			var morph = this.morphing;
			this.morphing = null;
			morph.stopAnimation();
		}

		if (!keepUpdate && this.morphUpdate)
		{
			this.morphUpdate = false;
			this.overlay.model.endUpdate();
		}
	};

	/**
	 * Returns the cells whose shapes the picture on the canvas replaces.
	 */
	LayoutPanel.prototype.getPreviewCells = function()
	{
		var model = this.graph.model;

		if (this.scope.cells == null)
		{
			return this.editorUi.getLayoutGroupCells(this.scope.parent);
		}

		var result = [];
		var stack = this.scope.cells.slice();

		while (stack.length > 0)
		{
			var cell = stack.pop();
			result.push(cell);

			for (var i = 0; i < model.getChildCount(cell); i++)
			{
				stack.push(model.getChildAt(cell, i));
			}
		}

		return result;
	};

	/**
	 * Shows the picture of the given tile on the canvas: a graph with a copy
	 * of the cells of the picture over the diagram, where the shapes of the
	 * cells of the scope are hidden. The copy starts as the diagram and morphs
	 * into the picture. The model is not changed.
	 */
	LayoutPanel.prototype.showPreview = function(tile)
	{
		var result = (this.previews != null) ? this.previews.getResult(tile.thumb) : null;

		// From another picture or a morph back the next one starts where the
		// shapes are drawn
		var shown = (result != null && this.isMorphEnabled()) ? this.getShownGeometries() : null;
		this.hidePreview();

		if (result != null && !this.graph.isEditing())
		{
			if (this.overlay == null)
			{
				var div = document.createElement('div');
				div.className = 'geLayoutPanelOverlay';
				div.setAttribute('aria-hidden', 'true');
				this.graph.container.appendChild(div);

				var overlay = new Graph(div, null, null, this.graph.getStylesheet());
				overlay.resetViewOnRootChange = false;
				overlay.foldingEnabled = false;
				overlay.gridEnabled = false;
				overlay.autoScroll = false;
				overlay.setTooltips(false);
				overlay.setConnectable(false);
				overlay.setPanning(false);
				overlay.setEnabled(false);
				this.overlay = overlay;
			}

			this.previewTile = tile;
			LayoutPreviews.copyPage(this.graph, this.overlay, this.scope.parent);
			var root = this.overlay.model.cloneCell(result.model.getRoot(), true);
			this.updatePreviewStyles(root);
			this.morphGeometries = (this.isMorphEnabled()) ? this.getMorphGeometries(root) : null;

			// Starts with the geometries of the diagram, or with those of the
			// shapes on the canvas
			if (this.morphGeometries != null)
			{
				var from = (shown != null && shown.length == this.morphGeometries.length) ? shown : null;

				for (var i = 0; i < this.morphGeometries.length; i++)
				{
					this.morphGeometries[i][0].geometry = (from != null) ? from[i] : this.morphGeometries[i][1];
				}
			}

			this.overlay.model.setRoot(root);
			this.syncPreview();

			if (this.morphGeometries != null)
			{
				this.morph(2);
			}
		}
	};

	/**
	 * Gives the cells of the given root of a picture the values of the cells
	 * of the diagram that they copy, their styles with the keys that the
	 * layout of the picture wrote (eg. the style of connectors of ELK), and
	 * the root the value of the root of the page: the pictures are kept after
	 * changes of styles and labels in Fusion (see isLayoutEdit), the picture
	 * on the canvas shows the cells as they are and as the layout leaves them.
	 */
	LayoutPanel.prototype.updatePreviewStyles = function(root)
	{
		var model = this.graph.model;
		var sources = (this.previews != null) ? this.previews.sources : null;
		var templates = (this.previews != null) ? this.previews.cells : null;
		var layer = (root != null && root.getChildCount() > 0) ? root.getChildAt(0) : null;
		var copy = function(value)
		{
			return (value != null && typeof value === 'object' && typeof value.cloneNode === 'function') ?
				value.cloneNode(true) : value;
		};

		if (root != null)
		{
			root.value = copy(model.getValue(model.getRoot()));
		}

		if (sources != null && templates != null && layer != null &&
			layer.getChildCount() == sources.length &&
			templates.length == sources.length)
		{
			var stack = [];

			for (var i = 0; i < sources.length; i++)
			{
				stack.push([sources[i], templates[i], layer.getChildAt(i)]);
			}

			while (stack.length > 0)
			{
				var t = stack.pop();
				var n = t[0].getChildCount();

				if (model.contains(t[0]) && t[1].getChildCount() == n && t[2].getChildCount() == n)
				{
					t[2].style = LayoutPanel.mergeLayoutStyle(t[0].style, t[1].style, t[2].style);
					t[2].value = copy(t[0].value);

					for (var i = 0; i < n; i++)
					{
						stack.push([t[0].getChildAt(i), t[1].getChildAt(i), t[2].getChildAt(i)]);
					}
				}
			}
		}
	};

	/**
	 * Returns the given current style of a cell with the changes from the
	 * given style before a layout to the given style after it: the keys that
	 * the layout added, changed or removed.
	 */
	LayoutPanel.mergeLayoutStyle = function(current, before, after)
	{
		if (after == before)
		{
			return current;
		}
		else if (current == before)
		{
			return after;
		}

		var parse = function(style)
		{
			var result = {};
			var tokens = (typeof style === 'string') ? style.split(';') : [];

			for (var i = 0; i < tokens.length; i++)
			{
				var j = tokens[i].indexOf('=');

				if (j > 0)
				{
					result['$' + tokens[i].substring(0, j)] = tokens[i].substring(j + 1);
				}
			}

			return result;
		};

		var b = parse(before);
		var a = parse(after);
		var result = (current != null) ? current : '';

		for (var key in a)
		{
			if (a[key] !== b[key])
			{
				result = mxUtils.setStyle(result, key.substring(1), a[key]);
			}
		}

		for (var key in b)
		{
			if (!(key in a))
			{
				result = mxUtils.setStyle(result, key.substring(1), null);
			}
		}

		return result;
	};

	/**
	 * Aligns the picture on the canvas with the view and hides the shapes of
	 * the cells it replaces, the handles and the toolbar of the selection.
	 */
	LayoutPanel.prototype.syncPreview = function()
	{
		this.stopMorph();
		var view = this.graph.view;
		var container = this.graph.container;
		var div = this.overlay.container;
		var state = view.getState(this.scope.parent);
		var origin = (state != null && state.origin != null) ? state.origin : new mxPoint();
		this.restoreHidden();

		div.style.display = 'none';
		div.style.width = container.scrollWidth + 'px';
		div.style.height = container.scrollHeight + 'px';
		div.style.display = '';
		this.overlay.view.scaleAndTranslate(view.scale, view.translate.x + origin.x,
			view.translate.y + origin.y);

		// The classes hide the nodes (see geLayoutPreviewHidden in
		// grapheditor.css), also the shapes in them, which set visibility:
		// visible on their own node when they are painted, and are removed in
		// any order with those of the other previews on the canvas
		var mark = mxUtils.bind(this, function(node, className)
		{
			if (node != null)
			{
				this.hidden.push([node, className]);
				node.classList.add(className);
			}
		});

		var hide = function(node)
		{
			mark(node, 'geLayoutPreviewHidden');
		};

		var cells = this.getPreviewCells();
		var replaced = new mxDictionary();

		for (var i = 0; i < cells.length; i++)
		{
			replaced.put(cells[i], true);
			var s = view.getState(cells[i]);

			if (s != null)
			{
				hide((s.shape != null) ? s.shape.node : null);
				hide((s.text != null) ? s.text.node : null);
				hide((s.control != null) ? s.control.node : null);

				if (s.overlays != null)
				{
					s.overlays.visit(function(id, shape)
					{
						hide(shape.node);
					});
				}
			}
		}

		// The overlay pane hides the handles of the selection but keeps the
		// overlays and folding icons of the cells outside the picture
		var pane = view.getOverlayPane();

		view.states.visit(function(key, s)
		{
			if (!replaced.get(s.cell))
			{
				if (s.control != null && s.control.node != null &&
					s.control.node.parentNode == pane)
				{
					mark(s.control.node, 'geLayoutPreviewKept');
				}

				if (s.overlays != null)
				{
					s.overlays.visit(function(id, shape)
					{
						if (shape.node != null && shape.node.parentNode == pane)
						{
							mark(shape.node, 'geLayoutPreviewKept');
						}
					});
				}
			}
		});

		mark(pane, 'geLayoutPreviewPane');
		hide(view.getDecoratorPane());

		if (this.editorUi.inlineToolbar != null)
		{
			hide(this.editorUi.inlineToolbar.toolbar);
		}

		// The arrows of the hovered or selected shape (HoverIcons, in the
		// container of the graph, not in its panes) are at the shape of the
		// diagram, not where the picture shows it, and would add a shape to
		// it (the driver, 10 December 2026: they stayed next to the picture).
		// The class also hides the arrows that are not on the canvas yet, as
		// they keep it when they are added while the picture shows (eg. the
		// arrows of the selected shape in Fusion, a hover that ends after the
		// pointer left the shape, see HoverIcons.update); restoreHidden shows
		// them again where the shape is, also after a layout is applied
		if (this.editorUi.hoverIcons != null)
		{
			this.editorUi.hoverIcons.visitNodes(hide);
		}
	};

	/**
	 * Shows the nodes that the picture on the canvas hides.
	 */
	LayoutPanel.prototype.restoreHidden = function()
	{
		while (this.hidden.length > 0)
		{
			var entry = this.hidden.pop();
			entry[0].classList.remove(entry[1]);
		}
	};

	/**
	 * Removes the picture from the canvas and shows the cells as they are. If
	 * animate is true the picture first morphs back into the diagram.
	 */
	LayoutPanel.prototype.hidePreview = function(animate)
	{
		// A picture that was about to show is not shown (eg. after Apply)
		window.clearTimeout(this.previewThread);
		this.previewThread = null;
		this.removePreview(animate);

		if (this.eyeTile != null)
		{
			this.updateEyes();
		}
	};

	/**
	 * Ends the preview: Apply, a change of the diagram (also Undo) or of the
	 * selection, another spacing, Help and More options (Escape in Fusion, see
	 * SimplePreviewBar.js). In Fusion the picture and the preview bar do not
	 * come back by themselves (eg. when the pictures are drawn again after the
	 * change that ended them, renderTilePicture): only when the pointer
	 * enters a tile or the focus of the keyboard moves to one (Kym's report of
	 * 20 November 2026, see *Preview bar* in docs/claude/fusion-style-guide.md).
	 */
	LayoutPanel.prototype.endPreview = function()
	{
		if (isFusion())
		{
			this.hover = null;
			this.focus = null;
		}

		this.hidePreview();
	};

	/**
	 * Removes the picture from the canvas like hidePreview but keeps a picture
	 * that is about to show (the end of a morph back while the pointer rests
	 * on the next tile).
	 */
	LayoutPanel.prototype.removePreview = function(animate)
	{
		var back = animate && this.previewTile != null && this.morphGeometries != null && this.isMorphEnabled();
		this.stopMorph(back);

		if (back)
		{
			this.previewTile = null;
			this.morph(1, mxUtils.bind(this, function()
			{
				this.removePreview();
			}));
		}
		else
		{
			this.restoreHidden();
			this.previewTile = null;
			this.morphGeometries = null;

			if (this.overlay != null)
			{
				this.overlay.container.style.display = 'none';
				this.overlay.model.clear();
			}
		}
	};

	/**
	 * Runs the layout of the given tile at once as one undoable edit: the
	 * picture already showed the way there. The edits of the layout are kept
	 * in applied (see applyTile): only the edits that are added while the
	 * layout itself runs, synchronously or in an asynchronous step that ends
	 * the wait of a layout (see the run of applyLayoutList), and not those
	 * of the user while it waits (eg. a shape moved while ELK or the analysis
	 * of Tidy up in Fusion is loading). A new tile cancels the layout that
	 * still waits, so it never lands on top of the newer one. A tile with a
	 * function apply of its own gets the panel, the tile, a function that it
	 * calls when it is done and the run; outside of Fusion, whose functions
	 * show the toast with Hold to compare (SimpleToast.js), the layout shows
	 * the undo toast of the theme with Undo (EditorUi.showUndoToast). The
	 * given layout that the tile replaces (see applyTile) comes back if the
	 * layout fails without an edit. Settings is true for a change of the
	 * settings, which also applies to a disabled tile (see applyTile).
	 */
	LayoutPanel.prototype.apply = function(tile, replaced, settings)
	{
		var editorUi = this.editorUi;
		var um = editorUi.editor.undoManager;

		if (tile != null && (!tile.button.disabled || settings) && this.graph.isEnabled())
		{
			this.endPreview();

			// The result and the undo toast are above the sheet
			this.frame.showDiagram();

			// A refresh that waits for its delay runs first, so the layout gets
			// the scope of the diagram as it is (eg. after a new page). A panel
			// in a host that is still opening has no scope yet (see
			// EditorUi.simpleArrangeMinWidth)
			if (this.refreshThread != null || this.scope == null ||
				!this.graph.model.contains(this.scope.parent))
			{
				window.clearTimeout(this.refreshThread);
				this.refreshThread = null;
				this.refresh();
			}

			var applied = {tile: tile, preset: this.preset, key: this.getApplyKey(tile),
				scope: this.scope, edits: [], open: true, depth: 0, cancelled: false,
				failed: false, selection: this.graph.getSelectionCells()};
			this.closeApplied(null, true);
			this.applied = applied;

			applied.listener = function(sender, evt)
			{
				if (applied.depth > 0)
				{
					applied.edits.push(evt.getProperty('edit'));
				}
			};

			um.addListener(mxEvent.ADD, applied.listener);

			var done = mxUtils.bind(this, function()
			{
				if (applied.open)
				{
					this.closeApplied(applied);
					this.setAppliedSource(applied);

					if (applied.failed && applied.edits.length == 0 && replaced != null &&
						this.applied == applied)
					{
						this.restoreReplaced(replaced, applied.selection);
					}
					// The toast of Classic and Simple (Fusion shows its own)
					else if (applied.edits.length > 0 && typeof tile.entry.apply !== 'function' &&
						typeof editorUi.showUndoToast === 'function' &&
						!(typeof editorUi.isSimpleToastEnabled === 'function' &&
						editorUi.isSimpleToastEnabled()))
					{
						editorUi.showUndoToast(mxResources.get('toastLayoutAppliedName',
							[mxResources.get(tile.entry.name)], 'Layout applied: {1}'),
							{edits: applied.edits, selection: applied.selection});
					}
				}
			});

			editorUi.tryAndHandle(mxUtils.bind(this, function()
			{
				applied.depth++;

				try
				{
					// A tile with a function of its own applies itself (Tidy up)
					if (typeof tile.entry.apply === 'function')
					{
						tile.entry.apply(this, tile, done, applied);
					}
					else
					{
						editorUi.applyLayoutList(this.getApplyList(tile),
							this.scope, done, false, applied);
					}
				}
				catch (e)
				{
					applied.failed = true;
					done();

					throw e;
				}
				finally
				{
					applied.depth--;
				}
			}));
		}
	};

	/**
	 * Stops collecting the edits of the given layout of the panel, or of the
	 * one that runs (see apply). If cancel is true a layout that still waits
	 * applies nothing (see applyLayoutList).
	 */
	LayoutPanel.prototype.closeApplied = function(applied, cancel)
	{
		applied = (applied != null) ? applied : this.applied;

		if (applied != null && applied.open)
		{
			applied.open = false;
			applied.cancelled = cancel == true;
			this.editorUi.editor.undoManager.removeListener(applied.listener);
		}
	};

	/**
	 * Removes the panel and its listeners, pictures and preview.
	 */
	LayoutPanel.prototype.destroy = function()
	{
		window.clearTimeout(this.refreshThread);
		window.clearTimeout(this.previewThread);
		this.hidePreview();
		this.closeApplied();

		if (this.settings != null)
		{
			this.settings.destroy();
		}

		// Tiles with work of their own stop it (Tidy up, see renderTile)
		for (var i = 0; i < this.tiles.length; i++)
		{
			if (typeof this.tiles[i].entry.destroy === 'function')
			{
				this.tiles[i].entry.destroy();
			}
		}
		this.graph.model.removeListener(this.changeListener);
		this.graph.getSelectionModel().removeListener(this.changeListener);
		this.graph.view.removeListener(this.viewListener);
		this.graph.removeListener(this.viewListener);

		if (this.previews != null)
		{
			this.previews.destroy();
			this.previews = null;
		}

		if (this.overlay != null)
		{
			var div = this.overlay.container;
			this.overlay.destroy();
			div.parentNode.removeChild(div);
			this.overlay = null;
		}

		// The tooltip of an info button of the panel (Tidy up, the settings) is
		// a child of the body, which would stay until the next key or press
		// (one tooltip is shown at a time, see installOptionInfo)
		if (typeof EditorUi.hideOptionInfo === 'function')
		{
			EditorUi.hideOptionInfo();
		}

		if (this.container.parentNode != null)
		{
			this.container.parentNode.removeChild(this.container);
		}
	};

	EditorUi.LayoutPanel = LayoutPanel;

	/**
	 * Least width of the editor in which Arrange my diagram of Classic is the
	 * panel: the panel takes half of the width (see .geLayoutPanel in
	 * grapheditor.css), which leaves no room for its tiles and the canvas in
	 * narrower windows (phones), which show the dialog.
	 */
	EditorUi.layoutPanelMinWidth = 600;

	/**
	 * Returns true if the layout picker is a panel in the place of the
	 * Format panel instead of a dialog: in the Simple UI, and in Classic
	 * (every theme whose Format panel is the last column of the editor, not
	 * the window of Sketch and Minimal) in editors that are at least
	 * layoutPanelMinWidth wide, so that Classic has the preview of the
	 * pictures on the canvas as Simple and Fusion (driver, 17 November 2026:
	 * "das normale Panel nehmen wie bei Fusion, also auch das Side Panel mit
	 * dem Preview").
	 */
	EditorUi.prototype.isLayoutPanelSupported = function()
	{
		return this.formatContainer != null && this.formatContainer.parentNode == this.container &&
			(Editor.currentTheme == 'simple' || (Editor.currentTheme != 'sketch' &&
			Editor.currentTheme != 'min' && this.container.clientWidth >= EditorUi.layoutPanelMinWidth));
	};

	/**
	 * Shows Arrange my diagram in the place of the Format panel (see
	 * LayoutPanel).
	 */
	EditorUi.prototype.showLayoutPanel = function()
	{
		var opened = this.layoutPanel == null;

		if (opened)
		{
			// The window of Tidy up and Style my diagram is in the same place:
			// it closes and keeps its result, as with Escape (see runTidy in
			// TidyActions.js for the other way)
			if (this.tidyWindow != null && typeof this.tidyWindow.destroy === 'function')
			{
				this.tidyWindow.destroy();
			}

			var panel = new LayoutPanel(this);
			this.layoutPanel = panel;
			panel.frame.attach();
			panel.refresh();
		}

		var tile = this.layoutPanel.getSuggestedTile() || this.layoutPanel.tiles[0];

		// Opening shows no preview, and the tiles from the top (Tidy up first,
		// as in the host of Fusion) also if the focused tile (the suggestion)
		// is further down
		if (tile != null)
		{
			this.layoutPanel.ignoreFocus = true;
			tile.button.focus({preventScroll: opened});
			this.layoutPanel.ignoreFocus = false;
		}
	};

	/**
	 * Removes Arrange my diagram and shows the Format panel again.
	 */
	EditorUi.prototype.hideLayoutPanel = function()
	{
		if (this.layoutPanel != null)
		{
			var panel = this.layoutPanel;
			var focused = panel.container.contains(document.activeElement);
			panel.destroy();
			this.layoutPanel = null;

			// The Format panel shows again as it was (not under a host of
			// Fusion, where the frame was never attached)
			panel.frame.detach(false);

			if (focused)
			{
				this.editor.graph.container.focus();
			}
		}
	};

	/**
	 * Shows Arrange my diagram again with the focus on the tile with the given
	 * ID and no picture on the canvas: the way back of a tool that the tile
	 * opened in the place of the panel or after the dialog (Back and Escape
	 * of the window of Tidy up, see createTidyLayoutEntry in TidyActions.js),
	 * as Back of the hosts of Fusion focuses the control that showed the
	 * host. The panel where it is supported, else the dialog (see
	 * showLayoutPicker).
	 */
	EditorUi.prototype.showLayoutPickerTile = function(id)
	{
		if (this.layoutPanel == null)
		{
			this.showLayoutPicker();
		}

		var panel = this.layoutPanel;

		if (panel != null)
		{
			for (var i = 0; i < panel.tiles.length; i++)
			{
				if (panel.tiles[i].entry.id == id)
				{
					panel.ignoreFocus = true;
					panel.tiles[i].button.focus({preventScroll: true});
					panel.ignoreFocus = false;
				}
			}
		}
		else
		{
			var tiles = document.querySelectorAll('.geDialog .geLayoutPicker .geLayoutTile');

			for (var i = 0; i < tiles.length; i++)
			{
				if (tiles[i].getAttribute('data-tile') == id)
				{
					tiles[i].focus();
				}
			}
		}
	};

	/**
	 * Builds Arrange my diagram in the place of the Format panel again, eg. in
	 * the new language (see EditorUi.rebuildPanels), with the scroll position
	 * of the tiles, the settings below them and the focus as they were. The
	 * spacing and the settings of the tiles stay (layoutPickerSpacing and
	 * getLayoutTileSettings). The host of Fusion is built again with its host
	 * (rebuildPanelHost).
	 */
	EditorUi.prototype.rebuildLayoutPanel = function()
	{
		var panel = this.layoutPanel;

		if (panel != null && !panel.hosted)
		{
			var active = document.activeElement;
			var selector = 'button, input, select, textarea, a[href], [tabindex]';
			var elts = panel.container.querySelectorAll(selector);
			var focus = mxUtils.indexOf(elts, active);
			var scroll = (panel.grid != null) ? panel.grid.scrollTop : 0;
			var settings = (panel.isSettingsVisible() && panel.settingsTile != null) ?
				panel.settingsTile.entry.id : null;

			this.hideLayoutPanel();
			this.showLayoutPanel();
			panel = this.layoutPanel;

			if (panel != null)
			{
				// The settings stay open
				for (var i = 0; i < panel.tiles.length && settings != null; i++)
				{
					if (panel.tiles[i].entry.id == settings)
					{
						panel.showSettings(null, false, panel.tiles[i]);
						settings = null;
					}
				}

				// Opening focuses a tile (showLayoutPanel): the focus goes back
				// to where it was, also outside of the panel
				var elt = (focus >= 0) ? panel.container.querySelectorAll(selector)[focus] :
					((active != null && active != document.body && document.body.contains(active)) ?
						active : null);

				if (elt != null)
				{
					panel.ignoreFocus = true;

					try
					{
						elt.focus({preventScroll: true});
					}
					finally
					{
						panel.ignoreFocus = false;
					}
				}

				if (panel.grid != null)
				{
					panel.grid.scrollTop = scroll;
				}
			}
		}
	};

	/**
	 * Arrange my diagram is the format region of the keyboard while it is
	 * open (see getTabRegions).
	 */
	var editorUiGetFormatRegion = EditorUi.prototype.getFormatRegion;

	EditorUi.prototype.getFormatRegion = function()
	{
		return (this.toolPanel != null) ? this.toolPanel.container :
			((this.layoutPanel != null && !this.layoutPanel.hosted) ? this.layoutPanel.container :
			editorUiGetFormatRegion.apply(this, arguments));
	};

	/**
	 * Focusing the Format panel (Shift+Enter) focuses the suggested tile (or
	 * the first) of Arrange my diagram while it is open, and the other tool
	 * panels (see ToolPanel.focus).
	 */
	var editorUiFocusFormatPanel = EditorUi.prototype.focusFormatPanel;

	EditorUi.prototype.focusFormatPanel = function()
	{
		if (this.layoutPanel != null)
		{
			var tile = this.layoutPanel.getSuggestedTile() || this.layoutPanel.tiles[0];

			if (tile != null)
			{
				tile.button.focus();
			}
		}
		else if (this.toolPanel != null)
		{
			this.toolPanel.focus();
		}
		else
		{
			editorUiFocusFormatPanel.apply(this, arguments);
		}
	};

	/**
	 * Showing or hiding the Format panel closes Arrange my diagram and the
	 * other tool panels in its place (a host is hidden with the panel).
	 */
	var editorUiToggleFormatPanel = EditorUi.prototype.toggleFormatPanel;

	EditorUi.prototype.toggleFormatPanel = function(visible)
	{
		var tool = this.toolPanel;

		if ((this.layoutPanel != null && !this.layoutPanel.hosted) || tool != null)
		{
			if (this.layoutPanel != null && !this.layoutPanel.hosted)
			{
				this.hideLayoutPanel();
			}
			else
			{
				tool.close();
			}

			// The Format panel shows again
			if (visible == null && this.formatWidth > 0)
			{
				return;
			}
		}

		editorUiToggleFormatPanel.apply(this, arguments);
	};

	/**
	 * A change of the theme without a restart closes Arrange my diagram in the
	 * place of the Format panel and shows the Format panel again: its tiles
	 * and its place are those of the theme that opened it (Mindmap in
	 * Classic), and Fusion shows Arrange my diagram in a host of its panel
	 * (createSimpleArrangeHost), which resets itself.
	 */
	var editorUiSwitchTheme = EditorUi.prototype.switchTheme;

	EditorUi.prototype.switchTheme = function(value)
	{
		if (this.layoutPanel != null && !this.layoutPanel.hosted)
		{
			this.hideLayoutPanel();
		}

		// The other tool panels (Style my diagram of Simple)
		if (this.toolPanel != null)
		{
			this.toolPanel.close();
		}

		editorUiSwitchTheme.apply(this, arguments);
	};

	/**
	 * Shows the layout picker (Choose Layout): the panel Arrange my diagram
	 * in the Simple UI and in Classic (see LayoutPanel and
	 * isLayoutPanelSupported), where it is toggled, the dialog Arrange my
	 * diagram otherwise (Sketch and Minimal with the switch layoutPicker,
	 * Classic on phones). An open panel closes also where it would not open
	 * now (Classic in a window that has become narrower than
	 * layoutPanelMinWidth since it opened), instead of a dialog over it.
	 */
	EditorUi.prototype.showLayoutPicker = function()
	{
		var supported = this.isLayoutPanelSupported();

		if (this.layoutPanel != null && (supported || !this.layoutPanel.hosted))
		{
			this.hideLayoutPanel();

			return;
		}
		else if (supported)
		{
			this.showLayoutPanel();

			return;
		}

		this.showLayoutPickerDialog();
	};

	/**
	 * Shows the dialog Arrange my diagram (see showLayoutPicker) with the
	 * tiles, the spacing, More options... (the dialog Layout Settings, see
	 * showLayoutSettingsDialog) and, if settings is true (see
	 * showLayoutSettings), the settings of a tile below the tiles as in the
	 * panel (see LayoutPanel.showSettings): of the tile of the given list,
	 * which they show until the user changes it, else of the suggestion. A
	 * tile applies its layout and closes the
	 * dialog; while the settings are open it applies in place of the layout
	 * before (as a second tile in the panel), the dialog stays open and the
	 * settings show the tile. Changes of the settings apply at once in place
	 * of the layout before while that is the last edit, so they are one step
	 * of undo (see LayoutPanel.settingsChanged).
	 */
	EditorUi.prototype.showLayoutPickerDialog = function(settings, list)
	{
		var editorUi = this;
		var graph = this.editor.graph;
		var um = this.editor.undoManager;
		var scope = this.getLayoutScope();
		var container = scope.containers != null;
		var previews = new LayoutPreviews(this, scope);
		var suggested = this.getSuggestedLayout(scope);
		var markers = this.getLayoutMarkers(scope);
		var preset = (EditorUi.layoutSpacings[this.layoutPickerSpacing] != null) ?
			this.layoutPickerSpacing : 'normal';
		var current = null;
		// True while the dialog focuses its first tile as it opens, which is no
		// choice of the user (see the focus of the tiles and More options...)
		var opening = false;
		// The element that had the focus as the window lost it: the browser
		// focuses it again, without a related target, as the window comes
		// back, which is no choice of the user either (review of
		// jgraph/drawio-dev#1998; see Dialog.checkRadioOnInput)
		var refocus = null;
		var windowBlurred = function()
		{
			refocus = document.activeElement;
		};
		mxEvent.addListener(window, 'blur', windowBlurred);
		var entries = [];
		var destroyed = false;

		for (var i = 0; i < EditorUi.layoutPickerEntries.length; i++)
		{
			var type = EditorUi.layoutPickerEntries[i].type;

			if (EditorUi.isLayoutTypeAvailable(type) || this.isLayoutTypeLoadable(type))
			{
				entries.push(EditorUi.layoutPickerEntries[i]);
			}
		}

		// Tidy up is the first tile where the tools are on (see
		// createTidyLayoutEntry in TidyActions.js)
		var tidy = (typeof this.createTidyLayoutEntry === 'function') ?
			this.createTidyLayoutEntry(function()
			{
				return scope;
			}, function()
			{
				return preset;
			}) : null;

		if (tidy != null)
		{
			entries.unshift(tidy);
		}

		var getEntryList = function(entry)
		{
			return EditorUi.getLayoutPickerList(entry, preset, markers.size, markers.span);
		};

		// The list of the tile with its settings (see getLayoutTileList)
		var getApplyList = function(entry)
		{
			return editorUi.getLayoutTileList(entry, getEntryList(entry), container,
				markers.size, markers.span);
		};

		var div = document.createElement('div');
		div.className = 'geLayoutPicker';

		// Named after the menu item that opens it (see the chooseLayout action)
		var hd = document.createElement('h3');
		mxUtils.write(hd, mxResources.get('arrangeMyDiagram'));
		div.appendChild(hd);

		// The spacing, no hint (as in the panel, see LayoutPanel.init), only
		// the line of the whole page below it (see isLayoutPageScopeOfSelection)
		var top = document.createElement('div');
		top.className = 'geLayoutPickerTop';
		div.appendChild(top);

		var tiles = [];
		var example = false;

		var renderTile = function(tile)
		{
			var entry = tile.entry;

			// No picture until the layout is loaded
			if (tile.loading)
			{
				tile.button.disabled = true;

				return;
			}

			tile.button.disabled = false;

			// Layouts that fail for the diagram (eg. a radial tree
			// without a root) can't be chosen
			var show = function(isExample)
			{
				previews.render(tile.thumb, (typeof entry.layout === 'function') ? entry.layout :
					getApplyList(entry), tile.thumb.clientWidth || 176, tile.thumb.clientHeight || 100,
					function(isExample, failed)
				{
					tile.button.disabled = failed || (typeof entry.isEnabled === 'function' &&
						!entry.isEnabled());

					if (typeof entry.getHint === 'function')
					{
						tile.desc.textContent = entry.getHint();
					}

					if (isExample && !failed && !example)
					{
						example = true;
						exampleHint.style.display = '';
					}
				}, true, isExample);
			};

			// A tile with a picture of its own (Tidy up) shows it when it is
			// ready, the example on large pages and for large scopes
			var isExample = typeof entry.isExample === 'function' && entry.isExample() === true;

			if (typeof entry.whenReady === 'function' && !isExample && previews.sources != null)
			{
				var pass = previews.pass;

				if (typeof entry.getHint === 'function')
				{
					tile.desc.textContent = entry.getHint();
				}

				entry.whenReady(function()
				{
					if (!previews.destroyed && previews.pass == pass)
					{
						show(false);
					}
				});
			}
			else
			{
				show(isExample);
			}
		};

		var render = function()
		{
			example = false;
			exampleHint.style.display = 'none';
			previews.startPass();

			for (var i = 0; i < tiles.length; i++)
			{
				renderTile(tiles[i]);
			}
		};

		var spacing = this.createLayoutSegments([
			{value: 'compact', label: mxResources.get('compact')},
			{value: 'normal', label: mxResources.get('normal')},
			{value: 'airy', label: mxResources.get('airy')}], preset, function(value)
		{
			preset = value;
			editorUi.layoutPickerSpacing = value;
			editorUi.resetLayoutTileSpacing(value);
			render();

			// A list of their own stays with the spacings (see
			// LayoutPanel.setPreset)
			if (isSettingsVisible())
			{
				loadSettings(settingsEntry, (settingsList != null) ?
					EditorUi.getLayoutPresetList(settingsList, value, container,
						markers.size, markers.span) : null);
			}
		}, mxResources.get('spacing'));

		var spacingRow = document.createElement('div');
		spacingRow.className = 'geLayoutPickerSpacing';
		var spacingLabel = document.createElement('span');
		mxUtils.write(spacingLabel, mxResources.get('spacing') + ':');
		spacingRow.appendChild(spacingLabel);
		spacingRow.appendChild(spacing);
		top.appendChild(spacingRow);

		// The scope of the dialog is the one of its opening (see above)
		var pageNote = EditorUi.createLayoutPageNote('geDialogHint geLayoutPickerScopeNote');
		pageNote.style.display = (this.isLayoutPageScopeOfSelection(scope)) ? '' : 'none';
		div.appendChild(pageNote);

		var grid = document.createElement('div');
		grid.className = 'geLayoutPickerGrid';
		div.appendChild(grid);

		// The last layout of the dialog while the settings are open: {entry,
		// key, edits, selection, open, depth, cancelled, failed} as the one of
		// the panel (see LayoutPanel.apply)
		var last = null;

		var closeRun = function(run, cancel)
		{
			if (run != null && run.open)
			{
				run.open = false;
				run.cancelled = cancel == true;
				um.removeListener(run.listener);
			}
		};

		var restoreSelection = function(selection)
		{
			graph.setSelectionCells(selection.filter(function(cell)
			{
				return graph.model.contains(cell);
			}));
		};

		// Applies the layout of the given tile while the dialog stays open, in
		// place of the layout before while that is the last edit (see
		// LayoutPanel.applyTile): the layouts of the other tiles except
		// Connectors only, and a change of the settings of the same tile
		var applyStep = function(entry, fromSettings)
		{
			var key = preset + '\n' + JSON.stringify(editorUi.getLayoutTileSettings(entry));

			if (!graph.isEnabled() || (last != null && last.entry == entry && last.key == key &&
				(last.open || LayoutPanel.isLastEdits(um, last.edits))))
			{
				return;
			}

			// A layout that still runs stops here, so its edits so far are
			// replaced (see LayoutPanel.applyTile)
			closeRun(last, true);
			var isLast = last != null && LayoutPanel.isLastEdits(um, last.edits);

			var replaced = (isLast && (LayoutPanel.isReplacingEntry(entry) ||
				(fromSettings && last.entry == entry))) ? last : null;

			if (replaced != null)
			{
				for (var i = 0; i < replaced.edits.length; i++)
				{
					um.undo();
				}

				restoreSelection(replaced.selection);
			}

			var run = {entry: entry, key: key, edits: [], open: true, depth: 0,
				cancelled: false, failed: false, selection: graph.getSelectionCells()};
			last = run;

			run.listener = function(sender, evt)
			{
				if (run.depth > 0)
				{
					run.edits.push(evt.getProperty('edit'));
				}
			};

			um.addListener(mxEvent.ADD, run.listener);

			var done = function()
			{
				if (run.open)
				{
					closeRun(run);

					// A layout that failed brings back the one it replaced
					if (run.failed && run.edits.length == 0 && replaced != null && last == run &&
						LayoutPanel.isNextEdits(um, replaced.edits))
					{
						for (var i = 0; i < replaced.edits.length; i++)
						{
							um.redo();
						}

						restoreSelection(run.selection);
						last = replaced;
					}
				}
			};

			editorUi.tryAndHandle(function()
			{
				run.depth++;

				try
				{
					editorUi.applyLayoutList(getApplyList(entry), scope, done, false, run);
				}
				catch (e)
				{
					run.failed = true;
					done();

					throw e;
				}
				finally
				{
					run.depth--;
				}
			});
		};

		var apply = function(entry)
		{
			// While the settings are open the dialog stays open and they show
			// the tile (not Tidy up, which applies itself)
			if (isSettingsVisible() && typeof entry.apply !== 'function')
			{
				// Also the same tile while they show a list of their own (see
				// LayoutPanel.applyTile)
				if (entry != settingsEntry || settingsList != null)
				{
					loadSettings(entry);
				}

				applyStep(entry, false);

				return;
			}

			editorUi.hideDialog();

			editorUi.tryAndHandle(function()
			{
				// A tile with a function of its own applies itself (Tidy up)
				if (typeof entry.apply === 'function')
				{
					entry.apply();
				}
				else
				{
					editorUi.applyLayoutList(getApplyList(entry), scope);
				}
			});
		};

		for (var i = 0; i < entries.length; i++)
		{
			(function(entry)
			{
				var tile = document.createElement('button');
				tile.setAttribute('type', 'button');
				tile.className = 'geLayoutTile';
				tile.setAttribute('data-tile', entry.id);

				// The name is the visible text of the tile, as in the panel

				var thumb = document.createElement('div');
				thumb.className = 'geLayoutTileThumb';
				thumb.setAttribute('aria-hidden', 'true');
				tile.appendChild(thumb);

				var name = document.createElement('div');
				name.className = 'geLayoutTileName';
				mxUtils.write(name, EditorUi.getLayoutName(entry.name));
				tile.appendChild(name);

				if (entry.id == suggested)
				{
					tile.classList.add('geLayoutTileSuggested');
					var badge = document.createElement('span');
					badge.className = 'geLayoutTileBadge';
					mxUtils.write(badge, mxResources.get('suggested'));
					tile.appendChild(badge);
				}

				var desc = document.createElement('div');
				desc.className = 'geDialogHint';
				mxUtils.write(desc, mxResources.get(entry.hint));
				tile.appendChild(desc);

				// The focused or clicked tile is the one of More options, not
				// the one under the mouse: the way to the button crosses other
				// tiles (w94m S1), nor the one that the dialog focuses as it
				// opens or the window focuses again as it comes back (reviews
				// of jgraph/drawio-dev#1979 and #1998)
				mxEvent.addListener(tile, 'focus', function(evt)
				{
					var back = refocus == tile && evt.relatedTarget == null;
					refocus = null;

					if (!opening && !back)
					{
						current = entry;
					}
				});

				mxEvent.addListener(tile, 'click', function()
				{
					current = entry;
					apply(entry);
				});

				// How Tidy up differs from the layouts in the info button at the
				// end of the line of its name, as in the panel (addTidyInfo),
				// in a wrapper with the tile
				if (entry == tidy)
				{
					var wrap = document.createElement('div');
					wrap.className = 'geLayoutTileWrap';
					wrap.appendChild(tile);
					grid.appendChild(wrap);
					editorUi.addLayoutTileInfo(tile, wrap, 'arrangeTidyNote');
				}
				else
				{
					grid.appendChild(tile);
				}

				// Only a layout that loads with its tile (Org Chart) waits, not
				// a tile with a function of its own (Tidy up has no type)
				var t = {entry: entry, thumb: thumb, button: tile, desc: desc,
					loading: editorUi.isLayoutTypeLoadable(entry.type)};
				tiles.push(t);

				// Org chart is loaded with the tile, which is removed if it
				// cannot be loaded (see LayoutPanel.addLoadingTile)
				if (t.loading)
				{
					tile.disabled = true;

					EditorUi.loadOrgChartScripts(function()
					{
						t.loading = false;

						if (!destroyed)
						{
							renderTile(t);
							settingsLoaded(entry);
						}
					}, function()
					{
						var index = mxUtils.indexOf(tiles, t);

						if (index >= 0)
						{
							tiles.splice(index, 1);
						}

						if (tile.parentNode != null)
						{
							tile.parentNode.removeChild(tile);
						}

						if (current == entry)
						{
							current = null;
						}

						if (!destroyed && settingsEntry == entry)
						{
							loadSettings(null);
						}
					});
				}
			})(entries[i]);
		}

		var exampleHint = document.createElement('div');
		exampleHint.className = 'geDialogHint geLayoutPickerExample';
		exampleHint.style.display = 'none';
		mxUtils.write(exampleHint, mxResources.get('layoutExampleHint'));
		div.appendChild(exampleHint);

		// The settings of a tile below the tiles, as in the panel
		var sectionId = 'geLayoutPanelSettings' + (++LayoutPanel.settingsCount);
		var section = document.createElement('div');
		section.className = 'geLayoutPickerSettings';
		section.setAttribute('id', sectionId);
		section.setAttribute('role', 'region');
		section.setAttribute('aria-labelledby', sectionId + 'Title');
		section.style.display = 'none';
		div.appendChild(section);

		var title = document.createElement('div');
		title.className = 'geCollapsibleTitle geExpanded geLayoutPanelSettingsTitle';
		title.setAttribute('id', sectionId + 'Title');
		title.setAttribute('aria-expanded', 'true');
		this.initKeyboardButton(title);
		section.appendChild(title);

		var settingsEntry = null;
		var settingsList = null;

		var layoutSettings = new LayoutSettings(this, {change: function(list, values, json)
		{
			var entry = settingsEntry;

			if (entry == null || destroyed)
			{
				return;
			}

			var stored = editorUi.getLayoutTileSettings(entry);
			var exact = json || values == null || settingsList != null ||
				(stored != null && stored.json != null);

			// A direction of the other axis is the tile of that axis, also for
			// a list (see LayoutPanel.settingsChanged)
			var axisEntry = EditorUi.getLayoutAxisEntry(entries, entry, list, container, function(e)
			{
				return hasSettings(e) && tiles.some(function(t)
				{
					return t.entry == e && !t.button.disabled;
				});
			});

			if (axisEntry != entry)
			{
				entry = axisEntry;
				settingsEntry = entry;
				title.textContent = '';
				mxUtils.write(title, mxResources.get('layoutSettingsFor',
					[EditorUi.getLayoutName(entry.name)], 'Settings: {1}'));
			}

			var value = null;

			if (exact)
			{
				value = {json: list};
			}
			else
			{
				var overrides = EditorUi.getLayoutOverrides(getEntryList(entry), values, container);
				value = (overrides != null) ? {overrides: overrides} : null;
			}

			settingsList = null;
			editorUi.setLayoutTileSettings(entry, value);
			editorUi.customLayoutConfig = list;
			applyStep(entry, true);

			for (var i = 0; i < tiles.length; i++)
			{
				if (tiles[i].entry == entry)
				{
					renderTile(tiles[i]);
				}
			}
		}});
		section.appendChild(layoutSettings.elt);

		var isSettingsVisible = function()
		{
			return section.style.display != 'none';
		};

		// The tiles that have settings (see LayoutPanel.hasSettings)
		var hasSettings = function(entry)
		{
			return entry != null && typeof entry.apply !== 'function' &&
				EditorUi.layoutTypes[entry.type] != null && mxUtils.indexOf(entries, entry) >= 0 &&
				tiles.some(function(tile)
				{
					return tile.entry == entry;
				});
		};

		var loadSettings = function(entry, shown)
		{
			if (!hasSettings(entry))
			{
				entry = (last != null && hasSettings(last.entry)) ? last.entry : null;

				for (var i = 0; i < tiles.length && entry == null; i++)
				{
					if (tiles[i].entry.id == suggested && hasSettings(tiles[i].entry))
					{
						entry = tiles[i].entry;
					}
				}

				for (var i = 0; i < tiles.length && entry == null; i++)
				{
					if (hasSettings(tiles[i].entry))
					{
						entry = tiles[i].entry;
					}
				}
			}

			settingsEntry = entry;
			settingsList = (entry != null && Array.isArray(shown)) ? shown : null;
			title.textContent = '';

			if (entry == null)
			{
				setSettingsVisible(false);
			}
			else
			{
				mxUtils.write(title, mxResources.get('layoutSettingsFor',
					[EditorUi.getLayoutName(entry.name)], 'Settings: {1}'));
				layoutSettings.load((settingsList != null) ? settingsList :
					getApplyList(entry), container);
			}
		};

		var setSettingsVisible = function(visible)
		{
			section.style.display = (visible) ? '' : 'none';
			div.classList.toggle('geLayoutPickerSettingsOpen', visible);
			EditorUi.updateDialogHeight(div);
		};

		var showSettings = function(shown, focus)
		{
			var entry = null;

			if (Array.isArray(shown))
			{
				var index = EditorUi.findLayoutSettingsEntry(entries, shown, container);
				entry = (index >= 0) ? entries[index] : null;

				// The list of the tile needs no list of its own
				if (entry != null && JSON.stringify(shown) == JSON.stringify(getApplyList(entry)))
				{
					shown = null;
				}
			}

			// The focused or clicked tile, else the suggestion (see loadSettings);
			// a list that no tile shows (eg. several layouts) stays in its Edit
			// as JSON with the hint
			if (entry == null)
			{
				shown = (Array.isArray(shown) && shown.length > 0) ? shown : null;
				entry = current;
			}

			loadSettings(entry, shown);

			if (settingsEntry != null)
			{
				setSettingsVisible(true);

				if (focus)
				{
					focusSettings();
				}
			}
		};

		// The chosen direction, else the first field, else the title (see
		// LayoutPanel.focusSettings)
		var focusSettings = function()
		{
			var elt = section.querySelector('.geLayoutSettingsRows [aria-pressed="true"]') ||
				section.querySelector('.geLayoutSettingsRows input') || title;

			if (elt.offsetParent == null)
			{
				elt = title;
			}

			elt.focus();
		};

		// Settings that show the tile of a layout that is loaded now show its
		// rows (see LayoutPanel.settingsLoaded)
		var settingsLoaded = function(entry)
		{
			if (layoutSettings != null && settingsEntry == entry && isSettingsVisible() &&
				!layoutSettings.isPending())
			{
				var focused = document.activeElement == title;
				loadSettings(entry, settingsList);

				if (focused && isSettingsVisible())
				{
					focusSettings();
				}
			}
		};

		var hideSettings = function()
		{
			setSettingsVisible(false);
			settingsBtn.focus();
		};

		mxEvent.addListener(title, 'click', hideSettings);

		// More options... as the button of the panel (Kym, 27 November 2026:
		// Sketch and Minimal said Layout Settings...) closes this dialog and
		// opens the dialog Layout Settings, as in production before #1911 (the
		// driver, 1 December 2026: "Bitte wie in Produktion wiederherstellen:
		// "More options..." öffnet den Layout-Einstellungen-Dialog, in allen
		// Themes"; see LayoutPanel.showSettingsDialog), with what the section
		// Settings shows where it is open (a change that waits is passed on
		// first; an invalid JSON keeps its text and error and opens nothing),
		// else the tile that the user focused or clicked: the list of the
		// tile with its settings (Tidy up has no layout of its own: the dialog
		// without a list). Without one, what the layout of the scope is now,
		// as in the panel: the layout of the selected layout container or the
		// last layout (see getLayoutSettingsList), else the suggested tile
		// among the tiles that are left (Org Chart is gone if it could not be
		// loaded). Only the own layout of a single container goes to the
		// dialog as it is; every other list goes to containers without the
		// options that the tiles apply once (reviews of jgraph/drawio-dev#1979
		// and #1998)
		var settingsBtn = mxUtils.button(mxResources.get('moreOptions') + '...', function()
		{
			var flushed = layoutSettings.flush();

			if (isSettingsVisible() && (!flushed || layoutSettings.isInvalid()))
			{
				return;
			}

			var entry = null;
			var list = null;
			var strip = false;

			if (isSettingsVisible() && settingsEntry != null && layoutSettings.list != null)
			{
				list = layoutSettings.list;
				strip = settingsList == null;
			}
			else if (current != null)
			{
				entry = current;
			}
			else
			{
				var own = editorUi.getLayoutContainerList(scope);
				list = (own != null) ? own : editorUi.getLayoutSettingsList(null, scope);
				strip = own == null;

				for (var i = 0; i < tiles.length && entry == null && list == null; i++)
				{
					if (tiles[i].entry.id == suggested)
					{
						entry = tiles[i].entry;
					}
				}
			}

			if (entry != null)
			{
				list = (typeof entry.layout !== 'function' && typeof entry.apply !== 'function') ?
					getApplyList(entry) : null;
				strip = true;
			}

			// Layout containers keep the options that the tiles apply once
			// out of their childLayout, and so does the dialog
			if (container && strip)
			{
				list = EditorUi.getContainerTileDialogList(list);
			}

			editorUi.hideDialog();
			editorUi.showLayoutSettingsDialog(list, scope);
		});
		settingsBtn.className = 'geBtn geLayoutPickerMore';
		settingsBtn.setAttribute('aria-haspopup', 'dialog');

		var dlg = new CustomDialog(this, div, null, null, mxResources.get('close'),
			EditorUi.arrangeMyDiagramHelpUrl, settingsBtn, true);
		this.showDialog(dlg.container, 600, null, true, true, function()
		{
			destroyed = true;
			mxEvent.removeListener(window, 'blur', windowBlurred);
			closeRun(last);
			layoutSettings.destroy();
			previews.destroy();

			if (tidy != null)
			{
				tidy.destroy();
			}
		});

		render();

		if (settings)
		{
			showSettings(list, true);
		}

		if (!settings || settingsEntry == null)
		{
			var first = grid.querySelector('.geLayoutTileSuggested') || grid.querySelector('.geLayoutTile');

			if (first != null)
			{
				opening = true;

				try
				{
					first.focus();
				}
				finally
				{
					opening = false;
				}
			}
		}
	};

	/**
	 * Returns the tile for the settings of the given list among the given
	 * entries of tiles: the tile of the type of the list in the form (see
	 * getLayoutFormValues) whose direction has the axis of the list (Flow,
	 * bottom to top is the settings of Flow, top to bottom), else the first
	 * tile of the type, or null for lists that the settings can't show.
	 * Container is true for the layouts of layout containers. Returns the
	 * index of the entry or -1.
	 */
	EditorUi.findLayoutSettingsEntry = function(entries, list, container)
	{
		var values = (Array.isArray(list) && list.length == 1) ?
			EditorUi.getLayoutFormValues(list[0], container) : null;
		var axis = function(dir)
		{
			return (dir == 'LEFT' || dir == 'RIGHT') ? 'h' : 'v';
		};
		var result = -1;

		for (var i = 0; values != null && i < entries.length; i++)
		{
			var entry = entries[i];

			if (entry != null && entry.type == values.type && typeof entry.apply !== 'function')
			{
				if (result < 0)
				{
					result = i;
				}

				if (entry.direction != null && axis(entry.direction) == axis(values.direction) &&
					(entries[result].direction == null || axis(entries[result].direction) != axis(values.direction)))
				{
					result = i;
				}
			}
		}

		return result;
	};

	/**
	 * Returns the entry of the tile that a change of the settings of the given
	 * entry to the given list belongs to: for a direction of the other axis
	 * the tile of the same type with that axis (Flow, Top to Bottom with Left
	 * to Right is Flow, Left to Right; Bottom to Top stays Flow, Top to
	 * Bottom, see findLayoutSettingsEntry), so a tile keeps the axis of its
	 * name, else the given entry. Entries for which the given filter returns
	 * false are skipped (eg. disabled tiles).
	 */
	EditorUi.getLayoutAxisEntry = function(entries, entry, list, container, filter)
	{
		var values = (entry != null && entry.direction != null && Array.isArray(list) &&
			list.length == 1) ? EditorUi.getLayoutFormValues(list[0], container) : null;
		var axis = function(dir)
		{
			return (dir == 'LEFT' || dir == 'RIGHT') ? 'h' : 'v';
		};

		if (values != null && values.type == entry.type && values.direction != null &&
			axis(values.direction) != axis(entry.direction))
		{
			for (var i = 0; i < entries.length; i++)
			{
				var e = entries[i];

				if (e != null && e != entry && e.type == entry.type && e.direction != null &&
					typeof e.apply !== 'function' && axis(e.direction) == axis(values.direction) &&
					(filter == null || filter(e)))
				{
					return e;
				}
			}
		}

		return entry;
	};

	/**
	 * Returns the values of the settings that differ from those of the given
	 * list of a tile (the keys of the form that the user changed, see
	 * applyLayoutOverrides), or null.
	 */
	EditorUi.getLayoutOverrides = function(list, values, container)
	{
		var initial = (Array.isArray(list) && list.length == 1 && values != null) ?
			EditorUi.getLayoutFormValues(list[0], container) : null;
		var result = null;

		if (initial != null && initial.type == values.type)
		{
			for (var key in values)
			{
				if (Object.prototype.hasOwnProperty.call(values, key) && key != 'type' &&
					values[key] !== initial[key])
				{
					result = (result != null) ? result : {};
					result[key] = values[key];
				}
			}
		}

		return result;
	};

	/**
	 * Returns the given list of a tile with the given values of the settings
	 * (see getLayoutOverrides), so the tile keeps them for another spacing or
	 * scope: only the keys of the config that the values change are written
	 * (createLayoutFormEntry), so the room for the arrows and the options of
	 * the tile that the settings do not show stay.
	 */
	EditorUi.applyLayoutOverrides = function(list, overrides, container)
	{
		var base = (Array.isArray(list) && list.length == 1) ? list[0] : null;
		var initial = (overrides != null) ? EditorUi.getLayoutFormValues(base, container) : null;

		if (initial == null)
		{
			return list;
		}

		var values = mxUtils.clone(initial);

		for (var key in overrides)
		{
			if (Object.prototype.hasOwnProperty.call(overrides, key) && key != 'type')
			{
				values[key] = overrides[key];
			}
		}

		return [EditorUi.createLayoutFormEntry(values, base, initial)];
	};

	/**
	 * Returns the settings that the user gave the given tile of Arrange my
	 * diagram ({overrides} or {json}, see LayoutPanel.settingsChanged) or
	 * null. The panel and the dialog share them until the page is closed, as
	 * the spacing (layoutPickerSpacing).
	 */
	EditorUi.prototype.getLayoutTileSettings = function(entry)
	{
		var all = this.layoutTileSettings;

		return (all != null && entry != null && typeof entry.id === 'string' &&
			Object.prototype.hasOwnProperty.call(all, entry.id)) ? all[entry.id] : null;
	};

	/**
	 * Sets the settings of the given tile (see getLayoutTileSettings), or
	 * removes them if settings is null.
	 */
	EditorUi.prototype.setLayoutTileSettings = function(entry, settings)
	{
		if (entry != null && typeof entry.id === 'string')
		{
			if (this.layoutTileSettings == null)
			{
				this.layoutTileSettings = {};
			}

			if (settings != null)
			{
				this.layoutTileSettings[entry.id] = settings;
			}
			else
			{
				delete this.layoutTileSettings[entry.id];
			}
		}
	};

	/**
	 * Returns the given list of the given tile with the settings of the tile
	 * (see getLayoutTileSettings): their list, or the list with their values
	 * (see EditorUi.applyLayoutOverrides). Container is true for layout
	 * containers. A list that a spacing preset gave its spacings (see
	 * resetLayoutTileSpacing) gets them with room for the given optional
	 * arrows of the scope (see getLayoutPresetList), so the room is that of
	 * the shapes that it lays out, not of those of the preset's change.
	 */
	EditorUi.prototype.getLayoutTileList = function(entry, list, container, markerSize, markerSpan)
	{
		var settings = this.getLayoutTileSettings(entry);

		if (settings != null && settings.json != null)
		{
			return (settings.preset != null) ? EditorUi.getLayoutPresetList(settings.json,
				settings.preset, container, markerSize, markerSpan) : settings.json;
		}

		return (settings == null) ? list : EditorUi.applyLayoutOverrides(list,
			settings.overrides, container);
	};

	/**
	 * The spacings of the settings of the tiles make way for the given
	 * spacing preset of the tiles: the values drop them, and a list gets the
	 * spacings of the preset (see getLayoutFormDefaults) and keeps the preset,
	 * so it gets the room for the arrows of the scope that it lays out (see
	 * getLayoutTileList). The settings are those of the session, for every
	 * selection: the room for the arrows of the selection of now would stay
	 * for another one (Codex's review of #1930).
	 */
	EditorUi.prototype.resetLayoutTileSpacing = function(preset)
	{
		var all = this.layoutTileSettings;

		for (var id in all)
		{
			if (Object.prototype.hasOwnProperty.call(all, id))
			{
				var settings = all[id];

				if (settings.overrides != null)
				{
					delete settings.overrides.shapes;
					delete settings.overrides.levels;
					settings.overrides = (Object.keys(settings.overrides).length > 0) ?
						settings.overrides : null;
				}
				else if (Array.isArray(settings.json))
				{
					settings.json = EditorUi.getLayoutPresetList(settings.json, preset);
					settings.preset = preset;
				}

				if (settings.overrides == null && settings.json == null)
				{
					delete all[id];
				}
			}
		}
	};

	/**
	 * Returns the given list with the spacings of the given spacing preset of
	 * the tiles (see getLayoutFormDefaults) if the settings show it (one
	 * layout, see getLayoutFormValues), else the list: a spacing preset sets
	 * the spacings of a list (see resetLayoutTileSpacing), also of a list
	 * that the settings show for a layout container (see
	 * LayoutPanel.setPreset). Container is true for layout containers. The
	 * optional markerSize and markerSpan are the arrows of the scope, which
	 * the spacings make room for as on the tiles (see getLayoutPickerList and
	 * addLayoutMarkerSpace: trees and the org chart; the distance of the
	 * connectors to the shapes of a flow is not a spacing of the settings).
	 */
	EditorUi.getLayoutPresetList = function(list, preset, container, markerSize, markerSpan)
	{
		var values = (Array.isArray(list) && list.length == 1) ?
			EditorUi.getLayoutFormValues(list[0], container) : null;

		if (values != null)
		{
			var defaults = EditorUi.getLayoutFormDefaults(values.type, preset);
			var t = EditorUi.layoutTypes[values.type];
			var spacing = {};

			if (t.elk != null || values.type == 'orgChart')
			{
				var config = {};

				if (defaults.shapes != null)
				{
					config[t.shapes[0]] = defaults.shapes;
				}

				if (defaults.levels != null)
				{
					config[t.levels[0]] = defaults.levels;
				}

				EditorUi.addLayoutMarkerSpace(config, (t.elk != null) ? t.elk : values.type,
					markerSize, EditorUi.getLayoutMinSpacing(values.type), markerSpan);
				defaults.shapes = (defaults.shapes != null) ? config[t.shapes[0]] : null;
				defaults.levels = (defaults.levels != null) ? config[t.levels[0]] : null;
			}

			if (defaults.shapes != null)
			{
				spacing.shapes = defaults.shapes;
			}

			if (defaults.levels != null)
			{
				spacing.levels = defaults.levels;
			}

			list = EditorUi.applyLayoutOverrides(list, spacing, container);
		}

		return list;
	};

	/**
	 * The settings of one tile of Arrange my diagram (Layout Settings, in the
	 * panel below the tiles, see LayoutPanel.showSettings, and in the dialog,
	 * see showLayoutPickerDialog): the rows of the form for one {layout,
	 * config} entry (the direction, the spacings between the shapes and
	 * between the levels in pt, the connectors, the corners and the options
	 * of the type, see EditorUi.layoutTypes) and the list as JSON under Edit
	 * as JSON. The tiles are the types (the driver, 30 November 2026: one
	 * panel instead of the picker and the dialog Layout Settings, the tile is
	 * the type) and the spacing presets are those of the panel. The form
	 * writes only the keys it changed into the config of the entry it shows
	 * (createLayoutFormEntry, EditorUi.mergeLayoutConfig), so keys that it
	 * does not show keep their values; lists that it can't show are edited
	 * as JSON. Every change of the user calls the function change of the
	 * options with the list, the values of the form (null for a list that
	 * the form can't show) and true for a change of the JSON, which applies
	 * it: at once for the choices and the checkboxes, after changeDelay for
	 * the numbers and the JSON. The JSON is untrusted: it is parsed and
	 * checked with Graph.createLayouts (unknown layouts throw, the ELK options
	 * go through sanitizeElkLayoutOptions) and, for layout containers, with
	 * createContainerChildLayout before it is passed on; errors show below it
	 * as text and pass nothing on. Options: change and decorate (called with
	 * the container after the rows are rendered, eg. by the skin of Fusion).
	 */
	var LayoutSettings = function(editorUi, options)
	{
		this.editorUi = editorUi;
		this.options = (options != null) ? options : {};
		this.init();
	};

	/**
	 * Delay in ms after the last key of a number or of the JSON before the
	 * change is passed on (the layout runs once per pause, not per key).
	 */
	LayoutSettings.changeDelay = 400;

	/**
	 * True if the layouts are applied to layout containers (see load).
	 */
	LayoutSettings.prototype.container = false;

	/**
	 * Creates the rows, the hint for lists that the form can't show and Edit
	 * as JSON.
	 */
	LayoutSettings.prototype.init = function()
	{
		var div = document.createElement('div');
		div.className = 'geLayoutSettings';
		this.elt = div;

		// Layout containers keep the layout (see load)
		this.scopeHint = document.createElement('div');
		this.scopeHint.className = 'geDialogHint geLayoutFormScope';
		this.scopeHint.style.display = 'none';
		mxUtils.write(this.scopeHint, mxResources.get('layoutAppliesToContainer'));
		div.appendChild(this.scopeHint);

		this.rows = document.createElement('div');
		this.rows.className = 'geLayoutSettingsRows';
		div.appendChild(this.rows);

		this.jsonHint = document.createElement('div');
		this.jsonHint.className = 'geDialogHint geLayoutFormJsonHint';
		this.jsonHint.style.display = 'none';
		mxUtils.write(this.jsonHint, mxResources.get('layoutSettingsJsonHint', null,
			'These settings can\'t show this layout. Edit it as JSON.'));
		div.appendChild(this.jsonHint);

		this.advanced = this.editorUi.addAdvancedSection(div, 'editAsJson');
		this.textarea = document.createElement('textarea');
		this.textarea.className = 'geLayoutFormJson';
		this.textarea.setAttribute('spellcheck', 'false');
		this.textarea.setAttribute('aria-label', mxResources.get('editAsJson'));
		this.advanced.content.appendChild(this.textarea);

		this.jsonError = document.createElement('div');
		this.jsonError.className = 'geDialogHint geLayoutFormJsonError';
		this.jsonError.setAttribute('role', 'alert');
		this.advanced.content.appendChild(this.jsonError);

		mxEvent.addListener(this.textarea, 'input', mxUtils.bind(this, function()
		{
			this.scheduleJson();
		}));
	};

	/**
	 * Shows the given list. Container is true if the layouts are applied to
	 * layout containers: they keep their position (no row for it) and a
	 * missing resizeNodes is false (see getLayoutFormValues). Changes that
	 * wait for their delay are dropped.
	 */
	LayoutSettings.prototype.load = function(list, container, keepJson)
	{
		window.clearTimeout(this.changeThread);
		this.changeThread = null;

		if (!keepJson)
		{
			window.clearTimeout(this.jsonThread);
			this.jsonThread = null;
		}

		this.container = container == true;
		this.scopeHint.style.display = (this.container) ? '' : 'none';
		this.list = list;
		this.base = (Array.isArray(list) && list.length == 1) ? list[0] : null;
		this.values = EditorUi.getLayoutFormValues(this.base, this.container);

		if (this.values != null && !EditorUi.isLayoutTypeAvailable(this.values.type))
		{
			this.values = null;
		}

		this.initial = (this.values != null) ? mxUtils.clone(this.values) : null;
		this.render();

		if (!keepJson)
		{
			this.writeJson();
		}
	};

	/**
	 * Writes the list into Edit as JSON and clears its error.
	 */
	LayoutSettings.prototype.writeJson = function()
	{
		this.lastJson = (this.list != null) ? JSON.stringify(this.list, null, 2) : '';
		this.textarea.value = this.lastJson;
		this.setError(null);
	};

	/**
	 * Shows the given error of the JSON as text, or none.
	 */
	LayoutSettings.prototype.setError = function(message)
	{
		this.jsonError.textContent = '';
		this.invalid = message != null;

		if (message != null)
		{
			mxUtils.write(this.jsonError, message);
		}
	};

	/**
	 * Returns true while Edit as JSON shows the error of a JSON that does not
	 * parse (see setError), eg. after its delay ran out: More options...
	 * stops then, as it stops for a JSON that waits (flush; review of
	 * jgraph/drawio-dev#1998).
	 */
	LayoutSettings.prototype.isInvalid = function()
	{
		return this.invalid === true;
	};

	/**
	 * Returns the list of the given JSON or throws an error: an array of
	 * layouts that Graph.createLayouts knows and, for layout containers, that
	 * a container can have (createContainerChildLayout).
	 */
	LayoutSettings.prototype.parseList = function(text)
	{
		var list = JSON.parse(text);

		if (!Array.isArray(list))
		{
			throw new Error(mxResources.get('error') + ': ' + mxResources.get('expectedJsonArray'));
		}

		this.editorUi.editor.graph.createLayouts(list);

		if (this.container)
		{
			this.editorUi.createContainerChildLayout(EditorUi.getContainerLayoutSpec(list));
		}

		return list;
	};

	/**
	 * Passes on the JSON after changeDelay if it is valid, else shows the
	 * error and passes on nothing.
	 */
	LayoutSettings.prototype.scheduleJson = function()
	{
		window.clearTimeout(this.jsonThread);
		window.clearTimeout(this.changeThread);
		this.changeThread = null;

		this.jsonThread = window.setTimeout(mxUtils.bind(this, function()
		{
			this.flushJson();
		}), LayoutSettings.changeDelay);
	};

	/**
	 * Passes on the JSON at once if it waits for its delay (see scheduleJson)
	 * and returns true, or shows its error and returns false if it is
	 * invalid. Returns true if no JSON waits. A control that changes the
	 * values calls it first, so a JSON typed or pasted just before is not
	 * overwritten by the values of before (eg. the spacing presets of the
	 * dialog Layout Settings; Codex on the branch
	 * voice/layout-settings-dialog). A JSON whose error shows already waits
	 * no more: the next change of the values replaces it, as before. The
	 * JSON of before again (eg. a typo undone) clears the error.
	 */
	LayoutSettings.prototype.flushJson = function()
	{
		var result = true;

		if (this.jsonThread != null)
		{
			window.clearTimeout(this.jsonThread);
			this.jsonThread = null;
			var text = this.textarea.value;

			if (text != this.lastJson)
			{
				try
				{
					var list = this.parseList(text);
					this.setError(null);
					this.lastJson = text;
					this.load(list, this.container, true);
					this.fire(true);
				}
				catch (e)
				{
					this.setError(e.message);
					result = false;
				}
			}
			else
			{
				// The JSON of before again (eg. a typo undone) is valid: its
				// error goes, so More options... opens again (isInvalid; review
				// of jgraph/drawio-dev#1998)
				this.setError(null);
			}
		}

		return result;
	};

	/**
	 * Called after the form changed the values: the list gets them, the JSON
	 * shows it and the change is passed on, after changeDelay if delay is
	 * true.
	 */
	LayoutSettings.prototype.changed = function(delay)
	{
		window.clearTimeout(this.jsonThread);
		this.jsonThread = null;
		this.list = [EditorUi.createLayoutFormEntry(this.values, this.base, this.initial)];
		this.writeJson();
		window.clearTimeout(this.changeThread);
		this.changeThread = null;

		if (delay)
		{
			this.changeThread = window.setTimeout(mxUtils.bind(this, function()
			{
				this.changeThread = null;
				this.fire(false);
			}), LayoutSettings.changeDelay);
		}
		else
		{
			this.fire(false);
		}
	};

	/**
	 * Passes the list on to the function change of the options.
	 */
	LayoutSettings.prototype.fire = function(json)
	{
		if (!this.destroyed && typeof this.options.change === 'function')
		{
			this.options.change(this.list, (this.values != null) ?
				mxUtils.clone(this.values) : null, json);
		}
	};

	/**
	 * Creates the rows of the values of the type of the list.
	 */
	LayoutSettings.prototype.render = function()
	{
		var editorUi = this.editorUi;
		var rows = this.rows;
		var values = this.values;
		rows.innerHTML = '';
		this.jsonHint.style.display = (values == null && this.list != null) ? '' : 'none';

		if (values != null)
		{
			var t = EditorUi.layoutTypes[values.type];
			var changed = mxUtils.bind(this, function(delay)
			{
				this.changed(delay);
			});

			if (t.directions)
			{
				var directions = editorUi.createLayoutSegments([
					{value: 'DOWN', label: '↓', title: mxResources.get('topToBottom')},
					{value: 'RIGHT', label: '→', title: mxResources.get('leftToRight')},
					{value: 'UP', label: '↑', title: mxResources.get('bottomToTop')},
					{value: 'LEFT', label: '←', title: mxResources.get('rightToLeft')}],
					values.direction, function(value)
				{
					values.direction = value;
					changed();
				}, mxResources.get('direction'), 'geLayoutDirections');
				EditorUi.addLayoutFormRow(rows, mxResources.get('direction'), directions);
			}

			var addSpacing = function(key, label)
			{
				var wrapper = document.createElement('div');
				wrapper.className = 'geLayoutFormNumber';

				var input = document.createElement('input');
				input.setAttribute('type', 'number');
				input.setAttribute('min', '0');
				input.setAttribute('max', String(EditorUi.maxLayoutSpacing));
				input.setAttribute('aria-label', label);
				input.setAttribute('data-key', key);
				input.value = String(values[key]);
				wrapper.appendChild(input);

				var unit = document.createElement('span');
				unit.className = 'geDialogHint';
				mxUtils.write(unit, 'pt');
				wrapper.appendChild(unit);

				mxEvent.addListener(input, 'input', function()
				{
					var value = EditorUi.getLayoutSpacing(input.value, null);

					if (value != null && value !== values[key])
					{
						values[key] = value;
						changed(true);
					}
				});

				EditorUi.addLayoutFormRow(rows, label, wrapper);
			};

			if (t.shapes != null)
			{
				addSpacing('shapes', mxResources.get('betweenShapes'));
			}

			if (t.levels != null)
			{
				addSpacing('levels', mxResources.get('betweenLevels'));
			}

			if (t.connectors != null)
			{
				var labels = {auto: 'automatic', orthogonal: 'rightAngles',
					straight: 'straight', keep: 'layoutKeepStyle'};
				var items = [];

				for (var i = 0; i < t.connectors.length; i++)
				{
					items.push({value: t.connectors[i], label: mxResources.get(labels[t.connectors[i]])});
				}

				EditorUi.addLayoutFormRow(rows, mxResources.get('connectors'),
					editorUi.createLayoutSegments(items, values.connector, function(value)
				{
					values.connector = value;
					changed();
				}, mxResources.get('connectors'), 'geLayoutConnectors'));

				EditorUi.addLayoutFormRow(rows, mxResources.get('corners'),
					editorUi.createLayoutSegments([
					{value: 'keep', label: mxResources.get('layoutKeepStyle')},
					{value: 'straight', label: mxResources.get('sharp')},
					{value: 'rounded', label: mxResources.get('rounded')},
					{value: 'curved', label: mxResources.get('curved')}],
					values.corners, function(value)
				{
					values.corners = value;
					changed();
				}, mxResources.get('corners'), 'geLayoutCorners'));
			}

			// The options in sentence case in every theme (Kym, 27 November
			// 2026), as every resource is written (17 December 2026): keys of
			// their own where the text differs, else the resource of the
			// dialogs of Balloon Tree, Mindmap and the layout containers as it
			// is (never a copy of a resource, nothing changes its case)
			var checks = t.checks || [];
			var checkLabels = {resizeNodes: 'layoutResizeShapes', preserveOrigin: 'layoutKeepPosition',
				sharedStems: 'layoutBundleConnectors', resetConnectionPoints: 'resetConnectionPoints',
				straightConnectors: 'straightConnectors'};

			for (var i = 0; i < checks.length; i++)
			{
				// Layout containers keep their position
				if (checks[i] != 'preserveOrigin' || !this.container)
				{
					(function(key)
					{
						var label = mxResources.get(checkLabels[key]);

						// The labels of a configuration of before
						if (key == 'resetConnectionPoints')
						{
							label = Editor.getRetiredResource('layoutResetConnectionPoints', null, label);
						}
						else if (key == 'straightConnectors')
						{
							label = Editor.getRetiredResource('layoutStraightConnectors', null, label);
						}

						var cb = editorUi.addCheckbox(rows, label,
							values[key] === true, null, null, null, null, null, true);
						cb.setAttribute('data-key', key);

						// Says that it keeps the place of the diagram on the page, not
						// the arrangement as Keep my arrangement of Tidy up (Kym, 27
						// November 2026: "Is this the same thing?")
						if (key == 'preserveOrigin')
						{
							cb.setAttribute('data-info', 'layoutKeepPositionInfo');
						}

						mxEvent.addListener(cb, 'change', function()
						{
							values[key] = cb.checked;
							changed();
						});
					})(checks[i]);
				}
			}

		}

		// Lists that the rows can't show have only their JSON
		rows.style.display = (rows.firstChild == null) ? 'none' : '';

		// The info buttons of the options that need explaining (PreviewDialog.js)
		if (typeof editorUi.addOptionInfos === 'function')
		{
			editorUi.addOptionInfos(rows, null, (isFusion()) ?
				{button: 'geSmOptionInfo', tip: 'geSmOptionInfoTip'} : null);
		}

		if (typeof this.options.decorate === 'function')
		{
			this.options.decorate(this.elt);
		}

		// The dialog takes the height of the rows (no-op in the panel)
		EditorUi.updateDialogHeight(this.elt);
	};

	/**
	 * Passes on a change that waits for its delay at once (see changed and
	 * flushJson), eg. before More options... of Arrange my diagram opens the
	 * dialog Layout Settings (see LayoutPanel.showSettingsDialog). Returns
	 * false if a JSON that waited is invalid (its error shows).
	 */
	LayoutSettings.prototype.flush = function()
	{
		if (this.changeThread != null)
		{
			window.clearTimeout(this.changeThread);
			this.changeThread = null;
			this.fire(false);
		}

		return this.flushJson();
	};

	/**
	 * Returns true while a change waits for its delay (see changed and
	 * scheduleJson).
	 */
	LayoutSettings.prototype.isPending = function()
	{
		return this.changeThread != null || this.jsonThread != null;
	};

	/**
	 * Stops the changes that wait for their delay.
	 */
	LayoutSettings.prototype.destroy = function()
	{
		this.destroyed = true;
		window.clearTimeout(this.changeThread);
		window.clearTimeout(this.jsonThread);
	};

	EditorUi.LayoutSettings = LayoutSettings;

	/**
	 * Returns the layouts of the layout container of the given scope (see
	 * getLayoutScope) if it has one container with layouts, else null.
	 */
	EditorUi.prototype.getLayoutContainerList = function(scope)
	{
		var list = null;

		if (scope != null && scope.containers != null && scope.containers.length == 1)
		{
			try
			{
				var style = this.editor.graph.getCellStyle(scope.containers[0]);

				// Circle is the string circleLayout in containers, which has
				// no options (see getContainerLayoutSpec), so the settings
				// show Circle and not the layout before (Codex's review of
				// #1930), whose change would replace it
				var layouts = (style['childLayout'] == 'circleLayout') ?
					[{layout: 'mxCircleLayout', config: {}}] : Graph.getChildLayouts(style);

				if (Array.isArray(layouts) && layouts.length > 0)
				{
					list = layouts;
				}
			}
			catch (e)
			{
				// Ignores invalid layouts
			}
		}

		return list;
	};

	/**
	 * Returns the list that Layout Settings shows: the given list, else the
	 * layout of the selected layout container, the last layout or the last
	 * custom layout, in this order, or null (the panel shows the tile applied
	 * last or the suggestion, see LayoutPanel.showSettings). The container is
	 * that of the given scope, else of the selection (see getLayoutScope).
	 */
	EditorUi.prototype.getLayoutSettingsList = function(list, scope)
	{
		if (list == null)
		{
			list = this.getLayoutContainerList((scope !== undefined) ? scope : this.getLayoutScope());
		}

		if (list == null)
		{
			list = (Array.isArray(this.lastLayoutSpec) && this.lastLayoutSpec.length > 0) ?
				this.lastLayoutSpec : ((Array.isArray(this.customLayoutConfig) &&
				this.customLayoutConfig.length > 0) ? this.customLayoutConfig : null);
		}

		return list;
	};

	/**
	 * The section Settings of Arrange my diagram (Layout settings... of the
	 * menus and the omnibox from 30 November to 1 December 2026, now the
	 * dialog, see showLayoutSettingsDialog): shows Arrange my diagram with
	 * the settings of the tile of the given list (see getLayoutSettingsList)
	 * open, in the panel where it is supported (the host in Fusion), else in
	 * the dialog (see showLayoutPickerDialog), which are the ones of Choose
	 * Layout (the driver, 30 November 2026: one panel instead of the dialog
	 * Layout Settings; the menus open the dialog again since 1 December 2026,
	 * first in Fusion, then in every theme, see showLayoutSettingsDialog). A
	 * list that no tile can show (eg. more
	 * than one layout) shows the settings of the tile applied last or of the
	 * suggestion, whose Edit as JSON writes any list. No way of the UI calls
	 * it since 1 December 2026: More options... of Arrange my diagram opens
	 * the dialog Layout Settings too, and no settings are embedded in the
	 * panel (the driver: "der dialog war besser, die more options eingebettet
	 * im panel sind zu klein").
	 */
	EditorUi.prototype.showLayoutSettings = function(list)
	{
		list = this.getLayoutSettingsList(list);

		if (this.isLayoutPanelSupported())
		{
			this.showLayoutPanel();

			if (this.layoutPanel != null)
			{
				this.layoutPanel.showSettings(list, true);
			}
		}
		else
		{
			// An open panel in a window that became too narrow for it
			if (this.layoutPanel != null && !this.layoutPanel.hosted)
			{
				this.hideLayoutPanel();
			}

			this.showLayoutPickerDialog(true, list);
		}
	};

	/**
	 * Returns true if the dialog Layout Settings shows the given list with its
	 * rows (see showLayoutSettingsDialog): one {layout, config} entry of a type
	 * of the settings (EditorUi.layoutTypes) that is loaded or loads with the
	 * dialog (Org Chart online, isLayoutTypeLoadable). Container is true for
	 * the layout of a layout container. Loaded is true after the dialog tried
	 * to load Org Chart: only a type that is loaded counts then, as a failed
	 * load leaves Org Chart loadable while the browser is online (Codex on
	 * the branch voice/layout-settings-dialog).
	 */
	EditorUi.prototype.isLayoutSettingsDialogList = function(list, container, loaded)
	{
		var values = (Array.isArray(list) && list.length == 1) ?
			EditorUi.getLayoutFormValues(list[0], container) : null;

		return values != null && (EditorUi.isLayoutTypeAvailable(values.type) ||
			(!loaded && this.isLayoutTypeLoadable(values.type)));
	};

	/**
	 * The dialog Layout Settings (Layout settings... of the menus in every
	 * theme and of Fusion's omnibox, Edit layout... of a layout container in
	 * Fusion; the driver, 1 December 2026: "dann layout einstellungen den
	 * alten dialog wieder zurückbringen, wir behalten den neben arrange my
	 * diagram", first for Fusion, then in Classic, Sketch, Minimal, Atlas and
	 * Simple too, and for Edit Layout "könnte man dort den neuen layout
	 * einstellungen dialog verwenden?"): the form of before #1911 (the headline with what the
	 * layout acts on, Arrange as with the types, the spacing, the rows, a
	 * picture and Edit as JSON, Cancel and Apply) on the rows of the section
	 * Settings of Arrange my diagram (EditorUi.LayoutSettings), in the layout
	 * of LayoutForms.js (the skin of Fusion in SimpleLayouts.js, the Classic
	 * skin in Simple with the row layoutSettingsDialog, the plain form in
	 * Classic, Sketch, Minimal and Atlas). It shows the
	 * given list, else the one of getLayoutSettingsList, else Flow from top to
	 * bottom, and changes nothing before Apply, which runs the list on the
	 * given scope (default getLayoutScope) as one step of undo per layout: a
	 * selected layout container gets it as its child layout, which keeps the
	 * keys of its config that the dialog does not show (createLayoutFormEntry).
	 * Org Chart loads first where it can (isLayoutTypeLoadable), so its type
	 * is there; a dialog that waits for it is dropped by a later call, by a
	 * change of the file or the page, if the file can no longer be edited (eg.
	 * read-only or locked meanwhile) and if its scope no longer holds (the
	 * given scope, else the selection as it is called, not as it is after the
	 * load; see isLayoutScopeValid), and it shows without Org Chart if that
	 * fails. The note that a selection arranges the whole page is that of the
	 * selection as it is called too (isLayoutPageScopeOfSelection). The optional
	 * fallback runs instead of the dialog if the given list can't be shown
	 * with rows after the load (isLayoutSettingsDialogList, eg. an org chart
	 * whose scripts failed to load; Edit layout... opens its dialog then).
	 */
	EditorUi.prototype.showLayoutSettingsDialog = function(list, scope, fallback)
	{
		var request = this.layoutSettingsDialogRequest = (this.layoutSettingsDialogRequest || 0) + 1;
		var file = this.getCurrentFile();
		var page = this.currentPage;
		var graph = this.editor.graph;

		// The selection as the user asked for the dialog: a selection that
		// changes while Org Chart loads changes nothing (Codex's pre-review
		// of voice/layout-settings-all-themes, 1)
		scope = (scope != null) ? scope : this.getLayoutScope();

		// The note of the whole page of that selection, also if the selection
		// is cleared while Org Chart loads (Codex's review of #1956, 1)
		var pageNote = this.isLayoutPageScopeOfSelection(scope);

		// The layout of a single container as the given list was taken (eg.
		// More options... of Arrange my diagram, Edit layout... of Fusion), the
		// base of Apply for a change of a collaborator while Org Chart loads
		// (Codex's review of #1966, 4); without a list the dialog takes both
		// as it shows (see doShowLayoutSettingsDialog)
		var opened = undefined;

		if (list != null)
		{
			opened = (scope.containers != null && scope.containers.length == 1) ?
				this.getLayoutContainerList(scope) : null;
			opened = (opened != null) ? JSON.stringify(opened) : null;
		}

		var show = mxUtils.bind(this, function()
		{
			// No dialog in a file that can no longer be edited (Codex's review
			// of #1956, 3) or for a scope that no longer holds (eg. cells that
			// a collaborator deleted or moved to another layer meanwhile), as
			// Apply would lay out what is no longer there (Codex's review of
			// #1956, 2)
			var current = request == this.layoutSettingsDialogRequest &&
				file == this.getCurrentFile() && page == this.currentPage &&
				graph.isEnabled() && this.isLayoutScopeValid(scope);

			if (current)
			{
				this.tryAndHandle(mxUtils.bind(this, function()
				{
					// After the load only a loaded type counts (eg. Org Chart
					// whose scripts failed to load while the browser is online)
					if (list != null && fallback != null && !this.isLayoutSettingsDialogList(list,
						scope != null && scope.containers != null, true))
					{
						fallback();
					}
					else
					{
						this.doShowLayoutSettingsDialog(list, scope, pageNote, opened);
					}
				}));
			}
		});

		if (this.isLayoutTypeLoadable('orgChart'))
		{
			// Every open waits for the load, the one that started the spinner
			// stops it (a second open meanwhile finds it spinning)
			var spinning = this.spinner.spin(document.body, mxResources.get('loading'));

			var done = mxUtils.bind(this, function()
			{
				if (spinning)
				{
					this.spinner.stop();
				}

				show();
			});

			EditorUi.loadOrgChartScripts(done, done);
		}
		else
		{
			show();
		}
	};

	/**
	 * Returns true if the given scope (see getLayoutScope) still holds for a
	 * layout, eg. after a wait for Org Chart or the changes of a collaborator:
	 * its cells are in the model, the selected shapes have the parent of the
	 * scope, whose layouts arrange them, and the layout containers have a
	 * layout that a layout replaces (isLayoutContainer).
	 */
	EditorUi.prototype.isLayoutScopeValid = function(scope)
	{
		var model = this.editor.graph.model;

		if (scope == null || (scope.parent != null && !model.contains(scope.parent)))
		{
			return false;
		}

		for (var i = 0; scope.containers != null && i < scope.containers.length; i++)
		{
			if (!model.contains(scope.containers[i]) || !this.isLayoutContainer(scope.containers[i]))
			{
				return false;
			}
		}

		for (var i = 0; scope.cells != null && i < scope.cells.length; i++)
		{
			if (!model.contains(scope.cells[i]) || (model.isVertex(scope.cells[i]) &&
				model.getParent(scope.cells[i]) != scope.parent))
			{
				return false;
			}
		}

		return true;
	};

	/**
	 * Shows the dialog Layout Settings once Org Chart is loaded (see
	 * showLayoutSettingsDialog). pageNote is true if the note that the layout
	 * arranges the whole page shows (default isLayoutPageScopeOfSelection of
	 * the selection now). opened is the layout of a single container as JSON
	 * as the given list was taken, or null (default: as the dialog shows).
	 */
	EditorUi.prototype.doShowLayoutSettingsDialog = function(list, scope, pageNote, opened)
	{
		var editorUi = this;
		var graph = this.editor.graph;
		scope = (scope != null) ? scope : this.getLayoutScope();
		pageNote = (pageNote != null) ? pageNote : this.isLayoutPageScopeOfSelection(scope);
		var container = scope.containers != null;
		list = this.getLayoutSettingsList(list, scope);

		// The layout of a container as the given list was taken (see
		// showLayoutSettingsDialog), else as the dialog opens, for the changes
		// of a collaborator meanwhile (see rebaseLayoutList)
		if (opened === undefined)
		{
			opened = (container && scope.containers.length == 1) ?
				this.getLayoutContainerList(scope) : null;
			opened = (opened != null) ? JSON.stringify(opened) : null;
		}

		// The arrows of the scope, which the spacing presets make room for
		// between the levels as on the tiles (getLayoutPresetList)
		var markers = this.getLayoutMarkers(scope);

		if (list == null)
		{
			list = EditorUi.getLayoutPickerList(EditorUi.layoutPickerEntries[0], null,
				markers.size, markers.span);
		}

		var previews = new LayoutPreviews(this, scope);
		var previewThread = null;

		var div = document.createElement('div');
		div.className = 'geLayoutForm';

		var hd = document.createElement('h3');
		mxUtils.write(hd, mxResources.get('layoutSettings'));
		div.appendChild(hd);

		// What the layout acts on, the subtitle of the layout of the dialog: a
		// container, the selection, or the whole page while shapes are selected
		// that the layout doesn't arrange alone (a single shape, shapes in
		// different containers), as the panel says (arrangePageNote; Codex's
		// pre-review of voice/layout-settings-all-themes, 2)
		var scopeKey = (container) ? 'layoutAppliesToContainer' : ((scope.cells != null) ?
			'layoutAppliesToSelection' : ((pageNote) ? 'arrangePageNote' : null));

		if (scopeKey != null)
		{
			var scopeHint = document.createElement('div');
			scopeHint.className = 'geDialogHint geLayoutFormScope';
			mxUtils.write(scopeHint, mxResources.get(scopeKey));
			div.appendChild(scopeHint);
		}

		var typeSection = document.createElement('div');
		typeSection.className = 'geDialogSection';
		div.appendChild(typeSection);

		var types = [];

		for (var i = 0; i < EditorUi.layoutTypeOrder.length; i++)
		{
			var type = EditorUi.layoutTypeOrder[i];

			if (EditorUi.isLayoutTypeAvailable(type))
			{
				types.push({value: type, label: EditorUi.getLayoutName(EditorUi.layoutTypes[type].name)});
			}
		}

		var settings = null;

		var typeSegments = this.createLayoutSegments(types, null, function(value)
		{
			setType(value);
		}, mxResources.get('arrangeAs'), 'geLayoutTypes');
		var typeRow = EditorUi.addLayoutFormRow(typeSection, mxResources.get('arrangeAs'), typeSegments);
		typeRow.className += ' geDialogFormRowTop';

		var spacingSegments = this.createLayoutSegments([
			{value: 'compact', label: mxResources.get('compact')},
			{value: 'normal', label: mxResources.get('normal')},
			{value: 'airy', label: mxResources.get('airy')}], null, function(value)
		{
			setPreset(value);
		}, mxResources.get('spacing'));
		var spacingRow = EditorUi.addLayoutFormRow(typeSection, mxResources.get('spacing'), spacingSegments);

		// The picture of the list on a copy of the scope, after a pause
		var preview = document.createElement('div');
		preview.className = 'geLayoutFormPreview';
		preview.setAttribute('aria-hidden', 'true');

		var previewHint = document.createElement('div');
		previewHint.className = 'geDialogHint geLayoutPickerExample';
		previewHint.style.display = 'none';
		mxUtils.write(previewHint, mxResources.get('layoutExampleHint'));

		var updatePreview = function()
		{
			window.clearTimeout(previewThread);

			previewThread = window.setTimeout(function()
			{
				var w = preview.clientWidth;
				var h = preview.clientHeight;
				previews.startPass();

				// Layout containers keep the sizes of the shapes without
				// resizeNodes, as Apply writes it (getContainerPreviewList)
				previews.render(preview, (container) ? EditorUi.getContainerPreviewList(settings.list) :
					settings.list, (w > 0) ? w : 500, (h > 0) ? h : 160, function(example, failed)
				{
					previewHint.style.display = (example && !failed) ? '' : 'none';
				});
			}, 250);
		};

		var lastPreset = null;

		// The spacings of the given preset for the given values with room for
		// the arrows of the scope (see getLayoutPresetList), or null
		var getPresetValues = function(values, preset)
		{
			var entry = EditorUi.createLayoutFormEntry(values, settings.base, settings.initial);
			var result = EditorUi.getLayoutPresetList([entry], preset, container,
				markers.size, markers.span);

			return (result != null && result.length == 1) ?
				EditorUi.getLayoutFormValues(result[0], container) : null;
		};

		// The preset of the spacings of the given values, with or without the
		// room for the arrows, or null (also for types without spacings)
		var getPreset = function(values)
		{
			var t = EditorUi.layoutTypes[values.type];

			if (t == null || t.shapes == null)
			{
				return null;
			}

			for (var key in EditorUi.layoutSpacings)
			{
				var v = getPresetValues(values, key);

				if (v != null && v.shapes === values.shapes && v.levels === values.levels)
				{
					return key;
				}
			}

			return EditorUi.getLayoutSpacingPreset(values);
		};

		// Sets the spacings of the given preset in the given values
		var applyPreset = function(values, preset)
		{
			var v = getPresetValues(values, preset);

			if (v != null)
			{
				values.shapes = v.shapes;

				if (v.levels != null)
				{
					values.levels = v.levels;
				}
			}
		};

		// The type, the spacing and the picture of the list that the rows show
		var update = function()
		{
			var values = settings.values;
			var t = (values != null) ? EditorUi.layoutTypes[values.type] : null;
			typeSegments.setValue((values != null) ? values.type : null);
			spacingRow.style.display = (t != null && t.shapes != null) ? '' : 'none';
			var preset = (t != null && t.shapes != null) ? getPreset(values) : null;
			spacingSegments.setValue(preset);

			// The preset stays for the next type while one without spacings
			// (Circle) shows
			if (t != null && t.shapes != null)
			{
				lastPreset = preset;
			}

			updatePreview();
		};

		// The rows, the hint for lists that they can't show and Edit as JSON of
		// the section Settings; a change shows in the picture, Apply runs it
		settings = new EditorUi.LayoutSettings(this, {change: update});

		// The scope is the subtitle above
		if (settings.scopeHint.parentNode != null)
		{
			settings.scopeHint.parentNode.removeChild(settings.scopeHint);
		}

		// The picture comes before Edit as JSON, as in the form of before
		var jsonTitle = settings.elt.querySelector('.geCollapsibleTitle');
		settings.elt.insertBefore(preview, jsonTitle);
		settings.elt.insertBefore(previewHint, jsonTitle);
		div.appendChild(settings.elt);

		// Another type keeps the direction, the spacing preset and the switches
		// of the values, and the initial values of the list for its own type.
		// A JSON that waits for its delay is passed on first, so the type
		// changes its list (an invalid one shows its error and keeps the type)
		var setType = function(value)
		{
			if (!settings.flushJson())
			{
				update();

				return;
			}

			var prev = settings.values;

			if (prev == null || prev.type != value)
			{
				var values = null;

				if (settings.initial != null && settings.initial.type == value)
				{
					values = mxUtils.clone(settings.initial);
				}
				else
				{
					var pt = (prev != null) ? EditorUi.layoutTypes[prev.type] : null;
					var preset = (pt != null && pt.shapes != null) ? getPreset(prev) : lastPreset;
					values = EditorUi.getLayoutFormDefaults(value, preset);

					// With room for the arrows of the scope
					applyPreset(values, (preset != null) ? preset : 'normal');

					if (prev != null)
					{
						values.direction = prev.direction;
						values.resizeNodes = prev.resizeNodes;
						values.preserveOrigin = prev.preserveOrigin;
					}
					else if (container)
					{
						values.resizeNodes = false;
					}
				}

				settings.values = values;
				settings.render();
				settings.changed();
			}
		};

		// The spacings of a preset for the type of the values, of the JSON if it
		// waits for its delay (see setType)
		var setPreset = function(preset)
		{
			if (!settings.flushJson())
			{
				update();

				return;
			}

			var values = settings.values;

			if (values != null)
			{
				applyPreset(values, preset);
				settings.render();
				settings.changed();
			}
		};

		// Returns the list to apply or throws an error: the JSON if it was
		// changed after the last valid list (also while it waits for its
		// delay), checked as the settings check it (unknown layouts and those
		// that a layout container can't have throw)
		var getList = function()
		{
			var result = settings.list;

			if (settings.textarea.value != settings.lastJson)
			{
				result = settings.parseList(settings.textarea.value);
			}
			else
			{
				if (!Array.isArray(result))
				{
					throw new Error(mxResources.get('error') + ': ' + mxResources.get('expectedJsonArray'));
				}

				graph.createLayouts(result);

				if (container)
				{
					editorUi.createContainerChildLayout(EditorUi.getContainerLayoutSpec(result));
				}
			}

			return result;
		};

		// Errors keep the dialog open (hideAfterOKFn)
		var dlg = new CustomDialog(this, div, function()
		{
			var result = null;

			// A file that became read-only or locked while the dialog is open
			// keeps its cells, as the tiles of the panel (Codex's review of
			// #1956, 3)
			if (!graph.isEnabled())
			{
				return;
			}

			try
			{
				result = getList();
			}
			catch (e)
			{
				return e.message;
			}

			// The layout containers that the dialog shows get the layout (the
			// selection may change while Org Chart loads or by a collaborator),
			// those that were deleted meanwhile or lost their layout are
			// skipped, as one that is no layout container makes the others
			// keep theirs (getSelectedLayoutContainers; Codex's review of
			// #1956, 2)
			if (container)
			{
				var cells = [];

				for (var i = 0; i < scope.containers.length; i++)
				{
					if (graph.model.contains(scope.containers[i]) &&
						editorUi.isLayoutContainer(scope.containers[i]))
					{
						cells.push(scope.containers[i]);
					}
				}

				if (cells.length == 0)
				{
					return;
				}

				graph.setSelectionCells(cells);

				// A change of the layout of the container meanwhile (eg. by a
				// collaborator) keeps the keys that the user did not change
				if (opened != null && cells.length == 1)
				{
					var now = editorUi.getLayoutContainerList({containers: cells, parent: cells[0]});

					if (now != null && JSON.stringify(now) != opened)
					{
						result = EditorUi.rebaseLayoutList(result, JSON.parse(opened), now);
					}
				}
			}

			editorUi.customLayoutConfig = result;

			editorUi.tryAndHandle(function()
			{
				editorUi.applyLayoutList(result, scope, null, null, null, true);
			});
		}, null, mxResources.get('apply'), EditorUi.APPLY_LAYOUTS_SPEC_URL,
			null, null, null, true);

		this.showDialog(dlg.container, 560, null, true, true, function()
		{
			window.clearTimeout(previewThread);
			settings.destroy();
			previews.destroy();
		});

		settings.load(list, container);
		update();

		var focus = typeSegments.querySelector('[aria-pressed="true"]') || typeSegments.firstChild;

		if (focus != null && div.contains(document.activeElement) == false)
		{
			focus.focus();
		}
	};
})();
