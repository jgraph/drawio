/**
 * LibavoidRouting — draw.io editor binding for the vendored libavoid-js WASM
 * obstacle-avoiding orthogonal edge router (js/libavoid-js/). It ROUTES edges
 * rather than placing nodes: every vertex becomes an obstacle, the target edges
 * are re-routed around them, and the bend points are written back as edge
 * waypoints. Vertices are never moved.
 *
 * Two entry points:
 *   - run()  — one-shot Arrange > Layout > Orthogonal Routing menu action
 *     (diagramly/Menus.js): routes the selected edges (or all edges) once,
 *     converting them to orthogonalEdgeStyle.
 *   - installAutoRouting() — live auto-routing for edges carrying the
 *     `libavoidRouting=1` style flag: re-routes them when they are inserted,
 *     reconnected, or a connected shape is moved/resized, as long as the user
 *     hasn't taken manual control (a manual waypoint edit clears the flag — see
 *     mxEdgeHandler.changePoints in grapheditor/Graph.js) and the edge lives
 *     outside any live layout container (a childLayout ancestor owns its
 *     children's edge geometry and would overwrite every route — see
 *     isAutoEdge/layoutContainerOf; the flag stays on the style, inert). Wired
 *     from the diagramly EditorUi.init (guarded by `typeof LibavoidRouting`).
 *
 * Auto-routing listens on the GRAPH events (CELLS_ADDED / CELL_CONNECTED /
 * CELLS_MOVED / CELLS_RESIZED / cellsArranged, plus the rotation handle of
 * its vertex handlers), not the model CHANGE event:
 * those fire only for forward user actions (never on undo/redo replay or for
 * remote changes), and the route is written via
 * model.setGeometry (a model-level change that does NOT re-fire these graph
 * events) — so there is no re-entry and no fighting with undo. The events only
 * COLLECT the affected cells; the solve is PARKED until the model's BEFORE_UNDO
 * (see autoReroute), which fires after the layout manager has run the edit's
 * synchronous childLayouts — so a terminal dropped into a stack/table/tree
 * container is routed against its final laid-out slot, not the drop point
 * (layout writes are model-level and would never re-trigger an event-time
 * solve). BEFORE_UNDO fires before the edit closes and the endingUpdate latch
 * folds the handler's writes in, so a warm-WASM route still merges into the
 * same undoable edit as the move (one Ctrl+Z reverts both).
 *
 * The routing core (AvoidRouting: computeRoutes + the pure geometry helpers)
 * lives in js/libavoid-js/libavoid-routing.js — the canonical shared artifact
 * that drawio-mcp vendors verbatim for its app-server viewer and node tool
 * server. This file is the EDITOR binding only (mxGraph model access, events,
 * previews, styles); anything editor-independent belongs in the core.
 */
var LibavoidRouting =
{
	// Default shape buffer (obstacle clearance) and nudging distance, in model
	// px. shapeBufferDistance is overridable via the menu's spacing prompt.
	shapeBufferDistance: 16,
	idealNudgingDistance: 14,

	// Routing strategy switch (configurable):
	//   false (default) — one multi-edge computeRoutes: libavoid nudging separates
	//          shared paths (nicer for parallel edges), and it's faster (a single
	//          solve), but competing edges between the same shape pair route
	//          non-deterministically and can oscillate during the live preview.
	//   true  — route each edge in its OWN single-connector solve
	//          (computeRoutesIndependent): deterministic, so competing edges don't
	//          oscillate, but no edge-edge nudging (shared paths can overlap).
	// Toggle live from the console (LibavoidRouting.independentRouting = true) or per
	// session with the ?libavoid-independent=0|1 URL param.
	independentRouting: false,

	// Edge style flag: '1' means "auto-route this edge via libavoid". Paired with
	// edgeStyle=orthogonalEdgeStyle (set together by the Format checkbox and the
	// default-edge-style). Cleared on manual waypoint edits so the user's points
	// win. Listed in Graph.edgeStyles + Graph.createCurrentEdgeStyle so it
	// propagates to new edges and copies as a default like any edge style.
	STYLE: 'libavoidRouting',

	// Style keys of an edge and its terminals that are routing input besides
	// the geometry: the port constraints (maskSides) and the transform of a
	// shape (AvoidRouting.shapeFrame). Style edits of these re-route the
	// affected edges (see installAutoRouting).
	constraintStyles: ['portConstraint', 'portConstraintRotation',
		'sourcePortConstraint', 'targetPortConstraint'],
	frameStyles: ['rotation', 'direction', 'flipH', 'flipV', 'stencilFlipH',
		'stencilFlipV', 'anchorPointDirection', 'legacyAnchorPoints'],

	// Style keys of a vertex that place a label outside the shape that edges
	// end at (labelPerimeter, see getOutsideLabel): routing input of the
	// vertex like its frame.
	labelStyles: ['labelPerimeter', 'labelPosition', 'verticalLabelPosition'],

	// Style keys of a vertex that change the size or the place of such a
	// label: routing input of a vertex with a label outside the shape.
	labelBoxStyles: ['fontSize', 'fontFamily', 'fontStyle', 'whiteSpace', 'html',
		'labelWidth', 'align', 'verticalAlign', 'spacing', 'spacingTop',
		'spacingBottom', 'spacingLeft', 'spacingRight'],

	// The other routing input of the edge ends: the fixed connection points
	// (fixedConstraint), the snapToPoint anchors (snapPoints, from the points
	// or the shape of the terminal) and the jetty sizes (jettyFor), plus the
	// routing flag itself, so that turning it on routes the edge, and the
	// spacing of the edge (spacingFor). As before the lanes.
	endStyles: ['exitX', 'exitY', 'exitPerimeter', 'entryX', 'entryY',
		'entryPerimeter', 'snapToPoint', 'points', 'shape', 'jettySize',
		'sourceJettySize', 'targetJettySize', 'libavoidRouting', 'libavoidSpacing'],

	// The keys of the lane of an edge (edgeSpacingFor): routing input of an
	// edge only where they change its lane (isLaneInput). The distance
	// (libavoidEdgeSpacing) does nothing with libavoidLanes=0, so an edit
	// of it leaves an edge without lanes as it is (Codex on #2447); without
	// libavoidLanes it turns the lanes on, as in 33.0.4 to 33.0.6.
	laneStyles: ['libavoidLanes', 'libavoidEdgeSpacing'],

	// The arrows and their sizes, routing input of an edge only for an end
	// with jettySize=auto (jettyFor).
	arrowStyles: ['startArrow', 'endArrow', 'startSize', 'endSize'],

	// JSON layout-spec name / shorthand (see Graph.createLayouts). Routes the page's
	// edges via libavoid through the generic layout pipeline — custom-layout dialog,
	// embed 'layout' action, executeLayoutSpec (URL / desktop --layout) and headless
	// export — like elk*/mxParallelEdgeLayout. Display label is the 'orthogonalRouting'
	// resource; this is the technical name used in the JSON {layout:...} field.
	LAYOUT_NAME: 'orthogonalEdge',

	// User-facing shorthand accepted wherever a layout spec names a layout
	// without JSON (EditorUi.resolveLayoutList): the CSV `# layout:` line, the
	// embed 'layout' action / load option, the #create hash and the desktop
	// --layout flag. Resolves to [{layout: LAYOUT_NAME}].
	SHORTHAND: 'libavoid'
};

/**
 * One-shot menu action. Awaits WASM readiness, then routes the selected edges
 * (or all edges if none selected), converting them to orthogonalEdgeStyle.
 *
 * @param {EditorUi} editorUi
 * @param {{shapeBufferDistance?:number, idealNudgingDistance?:number}} [opts]
 * @param {function(boolean)} [done]
 */
LibavoidRouting.run = function(editorUi, opts, done)
{
	var finish = function(applied)
	{
		if (typeof done === 'function')
		{
			done(applied);
		}
	};

	var ready = (typeof window !== 'undefined') ? window.__libavoidReady : null;

	if (ready == null)
	{
		editorUi.handleError(new Error(mxResources.get('libavoidUnavailable')));
		finish(false);
		return;
	}

	var spinner = editorUi.spinner;

	if (spinner != null && spinner.spin != null)
	{
		spinner.spin(document.body, mxResources.get('loading'));
	}

	ready.then(function(Avoid)
	{
		if (spinner != null && spinner.stop != null)
		{
			spinner.stop();
		}

		if (Avoid == null)
		{
			editorUi.handleError(new Error(mxResources.get('libavoidUnavailable')));
			finish(false);
			return;
		}

		try
		{
			var graph = editorUi.editor.graph;

			// Records the run for Arrange > Layout > Run Last Layout (replayed
			// through the shared layout-spec pipeline, see
			// EditorUi.executeLayoutSpec).
			var spec = {layout: LibavoidRouting.LAYOUT_NAME};

			if (opts != null)
			{
				spec.config = opts;
			}

			editorUi.lastLayoutSpec = [spec];

			// Selected layout containers take the run as their new
			// childLayout — live orthogonal routing of the container's edges —
			// instead of a one-shot routing pass.
			if (editorUi.applyLayoutToSelectedContainers(editorUi.lastLayoutSpec))
			{
				finish(true);
				return;
			}

			var edgeCells = LibavoidRouting.getTargetEdges(graph);

			// The auto-routed edges in lanes next to the selected ones are
			// solved with them (addLaneEdges), else a lane routed alone takes
			// the line of the others and is drawn on top of them. Only their
			// routes change, not their styles or ends (routeCells)
			var lanes = LibavoidRouting.addLaneEdges(graph, edgeCells);
			var context = (lanes.length > edgeCells.length) ? lanes.slice(edgeCells.length) : null;

			editorUi.executeLayout(function()
			{
				LibavoidRouting.routeCells(graph, Avoid, edgeCells, opts, true, context);
			}, false, function()
			{
				finish(true);
			});
		}
		catch (e)
		{
			editorUi.handleError(e);
			finish(false);
		}
	});
};

/**
 * A layout-pipeline adapter (NOT an mxGraphLayout) that routes the page's edges via
 * libavoid. Like ElkLayout it is asynchronous — the WASM may still be loading — so it
 * exposes prepare(parent, callback): callback(err) on failure, else callback(null,
 * applyFn) where applyFn does the routing. The caller (EditorUi.executeLayouts and the
 * headless export runner) wraps applyFn in the model update, so applyFn must NOT open
 * its own. Built from Graph.createLayouts when the JSON {layout: LAYOUT_NAME} is run.
 *
 * @param {mxGraph} graph
 * @param {{shapeBufferDistance?:number, idealNudgingDistance?:number}} [config]
 *        computeRoutes options; null/absent uses the LibavoidRouting defaults.
 */
LibavoidRouting.createLayout = function(graph, config)
{
	var opts = (config != null) ? config : null;

	// Collect and route the run's edges — synchronous once the WASM
	// namespace exists. Shared by executeSync and the prepare apply
	// closure.
	var runRouting = function(Avoid, parent)
	{
		var model = graph.getModel();
		var edges;

		if (layout.cellFilter != null)
		{
			// Scoped run: route the subset's edges regardless of
			// the current selection.
			edges = [];

			for (var id in model.cells)
			{
				var cell = model.cells[id];

				if (model.isEdge(cell) && layout.cellFilter(cell))
				{
					edges.push(cell);
				}
			}
		}
		else if (parent != null && model.isVertex(parent) &&
			graph.getCellStyle(parent)['childLayout'] != null)
		{
			// A childLayout run: the layout root is a container, so
			// route its descendant edges — not the page or the
			// current selection, which a manager-triggered re-run
			// must not depend on. One-shot pipeline runs keep the
			// legacy selected-or-all scope: their prepare parent is
			// the default parent, which is a layer or (after Enter
			// Group) a plain vertex without childLayout.
			edges = [];

			var collect = function(cell)
			{
				for (var i = 0; i < model.getChildCount(cell); i++)
				{
					var child = model.getChildAt(cell, i);

					if (model.isEdge(child))
					{
						edges.push(child);
					}
					else
					{
						collect(child);
					}
				}
			};

			collect(parent);
		}
		else
		{
			edges = LibavoidRouting.getTargetEdges(graph);
		}

		LibavoidRouting.routeCells(graph, Avoid, edges, opts, true);
	};

	var layout = {
		// Set by EditorUi.scopeLayoutsToCells to restrict the routing to a
		// cell subset (a CSV import only routes the edges it just created);
		// null routes the selected (or all) edges.
		cellFilter: null,

		// mxLayoutManager delegates interactive child moves/resizes to the
		// container's layout via mxCompositeLayout when this runs as a
		// childLayout; edge routing has nothing to do per-cell, so these
		// are no-ops (same as ElkLayout's) — without moveCell, dragging a
		// child inside an orthogonalEdge container throws.
		moveCell: function() { },
		resizeCell: function() { },

		// Sync execution once the WASM is loaded, so Graph.
		// canExecuteLayoutSync routes a composite childLayout containing
		// this adapter through the manager's sync path (inside the
		// triggering edit, where the endingUpdate latch makes re-triggering
		// impossible). Without these the WHOLE composite — including its
		// ELK members — was forced onto the async scheduler, whose
		// cross-container termination depends on converged applies being
		// empty edits: two NESTED containers with e.g.
		// [elkLayered, orthogonalEdge] childLayouts could re-schedule each
		// other forever (an autosave loop). Only the WASM load window still
		// uses prepare below.
		canExecuteSync: function()
		{
			return typeof window !== 'undefined' && window.Avoid != null;
		},

		executeSync: function(parent)
		{
			runRouting(window.Avoid, parent);
		},

		prepare: function(parent, callback)
		{
			var run = function(Avoid)
			{
				if (Avoid == null)
				{
					callback(new Error(mxResources.get('libavoidUnavailable')));
					return;
				}

				callback(null, function()
				{
					runRouting(Avoid, parent);
				});
			};

			if (typeof window !== 'undefined' && window.Avoid != null)
			{
				run(window.Avoid);
			}
			else if (typeof window !== 'undefined' && window.__libavoidReady != null)
			{
				window.__libavoidReady.then(run);
			}
			else
			{
				run(null);
			}
		}
	};

	return layout;
};

/**
 * Install the live auto-routing listeners for `libavoidRouting=1` edges on the
 * given editor's graph. Called once per editor from diagramly EditorUi.init.
 */
LibavoidRouting.installAutoRouting = function(editorUi)
{
	var graph = editorUi.editor.graph;
	var model = graph.getModel();

	// Per-session override of the routing strategy: ?libavoid-independent=0 forces the
	// previous multi-edge/nudged routing; =1 forces independent per-edge routing.
	if (typeof urlParams !== 'undefined' && urlParams != null &&
		urlParams['libavoid-independent'] != null)
	{
		LibavoidRouting.independentRouting = urlParams['libavoid-independent'] != '0';
	}

	// Shows solver errors, which are not thrown from the edit (see disable)
	graph.addListener('libavoidError', function()
	{
		editorUi.handleError({message: mxResources.get('libavoidUnavailable')});
	});

	var values = function(map)
	{
		var a = [];

		for (var id in map)
		{
			a.push(map[id]);
		}

		return a;
	};

	// Inserted cells: route flagged edges that were added, and re-route existing
	// flagged edges that a newly inserted SHAPE now overlaps (same idea as a move
	// dropping a shape onto an edge). Atomic with the insert (CELLS_ADDED fires
	// inside the insert's update).
	graph.addListener(mxEvent.CELLS_ADDED, function(sender, evt)
	{
		var cells = evt.getProperty('cells');

		if (cells == null)
		{
			return;
		}

		var map = Object.create(null);
		var regions = [];
		var inserted = [];

		for (var i = 0; i < cells.length; i++)
		{
			if (LibavoidRouting.isAutoEdge(graph, cells[i]))
			{
				map[cells[i].getId()] = cells[i];
			}
			else if (model.isVertex(cells[i]))
			{
				inserted.push(cells[i]);
				var b = LibavoidRouting.getAbsoluteObstacleBounds(graph, cells[i]);

				if (b != null)
				{
					regions.push({x: b.x, y: b.y, width: b.w, height: b.h});
				}

				LibavoidRouting.addOutsideLabelRegions(graph, cells[i], regions);
			}
		}

		LibavoidRouting.collectOverlappingEdges(graph, regions, map);
		LibavoidRouting.autoReroute(graph, values(map), inserted);
	});

	// A new label of a shape with a label outside (getOutsideLabel) changes
	// the box that its edges end at and that other edges route around. Fired
	// by the in-place editor inside its update, so the solve joins the edit.
	graph.addListener(mxEvent.LABEL_CHANGED, function(sender, evt)
	{
		var cell = evt.getProperty('cell');

		if (cell != null && model.isVertex(cell))
		{
			var map = Object.create(null);
			var regions = [];

			collectRestyled(['value'], [cell], map, regions);
			LibavoidRouting.collectOverlappingEdges(graph, regions, map);
			LibavoidRouting.autoReroute(graph, values(map));
		}
	});

	// A deleted edge in a lane leaves room for the others (rerouteRemovedLanes)
	graph.addListener(mxEvent.CELLS_REMOVED, function(sender, evt)
	{
		var cells = evt.getProperty('cells');

		if (cells != null)
		{
			LibavoidRouting.rerouteRemovedLanes(graph, cells);
		}
	});

	// Edge reconnected to a different terminal, with the lanes it leaves
	// (rerouteReconnectedLanes), also where it moved into a layout container
	// and is no longer auto-routed
	graph.addListener(mxEvent.CELL_CONNECTED, function(sender, evt)
	{
		var edge = evt.getProperty('edge');

		if (edge != null && graph.getModel().isEdge(edge))
		{
			LibavoidRouting.rerouteReconnectedLanes(graph, edge,
				evt.getProperty('source'), evt.getProperty('previous'));
		}
	});

	// New edge finished via the connection handler (hover-icon drag). Re-route it
	// here, not just at CELLS_ADDED: a FIXED connection point (exitX/entryX) is set
	// by setConnectionConstraint AFTER the edge is added, and mxEvent.CONNECT fires
	// after that (still inside the connect update, so the re-route is atomic). The
	// drag preview routed center-to-center (it doesn't see the constraint), so this
	// is what makes the committed route honour the fixed anchor's direction.
	if (graph.connectionHandler != null)
	{
		graph.connectionHandler.addListener(mxEvent.CONNECT, function(sender, evt)
		{
			var edge = evt.getProperty('cell');

			if (LibavoidRouting.isAutoEdge(graph, edge))
			{
				LibavoidRouting.autoReroute(graph, [edge]);
			}
		});
	}

	// Port-constraint edits re-route the affected flagged edges: the masks are
	// routing input (maskSides), but they arrive as pure STYLE writes from the
	// Format panel (property grid Constraint / Source & Target Constraint /
	// Rotate Constraint rows), which fire none of the graph events above. The
	// editor's 'styleChanged' event is the forward-gesture signal for those —
	// fired by the panel editors only, never on undo/redo replay, so the
	// no-model-CHANGE-listener rule above holds. A vertex mask affects every
	// flagged edge at the shape. So does a rotation, direction or flip edit:
	// the shape's transform moves its connection points and turns its drawn
	// box (AvoidRouting.shapeFrame), so edges crossing the new box re-route
	// too. The other end styles (endStyles: fixed connection points,
	// snapToPoint anchors, jetty sizes) re-route like a mask, and turning the
	// routing flag on routes the edge. The keys of the lanes (laneStyles)
	// re-route an edge only where they change its lane (isLaneInput, with the
	// styles before the edit: current, true for those of the current
	// transaction, getStylesBefore, or the styles by id). An edge that leaves
	// its lane by such an edit or by turning off the routing pushes the
	// region of the lane it leaves onto departed (getDepartedLaneRegion), so
	// that the lanes left spread again. An arrow edit re-routes an edge with
	// a jettySize=auto end (arrowStyles). The size and the place of a label
	// outside a shape (labelBoxStyles, and its value for a LABEL_CHANGED) are
	// routing input of a vertex with such a label like its frame. The regions
	// of a framed vertex include the boxes of its label outside the shape
	// before and after the edit. collectRestyled adds those edges for a
	// change of the given style keys of the given cells to map, and the new
	// boxes to regions.
	var collectRestyled = function(keys, cells, map, regions, current, departed)
	{
		var relevant = false;
		var frameOnly = true;
		var framed = false;
		var labelled = false;
		var arrows = false;
		var lanes = false;
		var routing = false;
		var i, j;

		for (i = 0; i < keys.length; i++)
		{
			routing = routing || keys[i] == LibavoidRouting.STYLE;

			if (mxUtils.indexOf(LibavoidRouting.laneStyles, keys[i]) >= 0)
			{
				lanes = true;
			}
			else if (mxUtils.indexOf(LibavoidRouting.constraintStyles, keys[i]) >= 0 ||
				mxUtils.indexOf(LibavoidRouting.endStyles, keys[i]) >= 0)
			{
				relevant = true;
				frameOnly = false;
			}
			else if (mxUtils.indexOf(LibavoidRouting.frameStyles, keys[i]) >= 0 ||
				mxUtils.indexOf(LibavoidRouting.labelStyles, keys[i]) >= 0)
			{
				relevant = true;
				framed = true;
			}
			else if (keys[i] == 'value' ||
				mxUtils.indexOf(LibavoidRouting.labelBoxStyles, keys[i]) >= 0)
			{
				labelled = true;
			}
			else if (mxUtils.indexOf(LibavoidRouting.arrowStyles, keys[i]) >= 0)
			{
				arrows = true;
			}
		}

		if (!relevant && !arrows && !labelled && !lanes)
		{
			return;
		}

		var before = ((lanes || routing) && current != null) ? ((current === true) ?
			LibavoidRouting.getStylesBefore(model, cells) : current) : null;

		for (i = 0; i < cells.length; i++)
		{
			var cell = cells[i];

			if (departed != null && before != null && model.isEdge(cell) &&
				cell.getId() in before)
			{
				var left = LibavoidRouting.getDepartedLaneRegion(graph, cell,
					before[cell.getId()]);

				if (left != null)
				{
					departed.push(left);
				}
			}

			if ((!frameOnly || arrows) && LibavoidRouting.isAutoEdge(graph, cell) &&
				(!frameOnly || LibavoidRouting.hasAutoJetty(graph.getCellStyle(cell))))
			{
				map[cell.getId()] = cell;
			}
			else if (lanes && LibavoidRouting.isAutoEdge(graph, cell) &&
				LibavoidRouting.isLaneInput(graph, cell, keys, (before == null) ? undefined :
				((cell.getId() in before) ? before[cell.getId()] : (model.getStyle(cell) || null))))
			{
				map[cell.getId()] = cell;
			}
			else if (model.isVertex(cell) && (relevant || (labelled &&
				LibavoidRouting.hasOutsideLabel(graph, cell))))
			{
				if (framed || labelled)
				{
					var fb = LibavoidRouting.getAbsoluteObstacleBounds(graph, cell);

					if (fb != null)
					{
						regions.push({x: fb.x, y: fb.y, width: fb.w, height: fb.h});
					}

					LibavoidRouting.addOutsideLabelRegions(graph, cell, regions);
				}

				var edges = model.getEdges(cell);

				for (j = 0; j < edges.length; j++)
				{
					if (LibavoidRouting.isAutoEdge(graph, edges[j]))
					{
						map[edges[j].getId()] = edges[j];
					}
				}
			}
		}
	};

	editorUi.addListener('styleChanged', function(sender, evt)
	{
		var keys = evt.getProperty('keys');
		var cells = evt.getProperty('cells');

		if (keys != null && cells != null)
		{
			var map = Object.create(null);
			var regions = [];
			var departed = [];

			collectRestyled(keys, cells, map, regions, true, departed);
			LibavoidRouting.collectOverlappingEdges(graph, regions, map);
			LibavoidRouting.autoReroute(graph, values(map), null, null,
				LibavoidRouting.collectLanesIn(graph, departed, map));
		}
	});

	// Style writes of arrange actions come with their cellsArranged (see
	// Graph.beginArrange): eg. Edit Style, or Ctrl+R on a swimlane, which
	// turns only its direction. The event carries the replaced styles, so each
	// cell is handled like a styleChanged edit of the routing keys that differ
	// (getChangedStyles). Forward actions only, like styleChanged — and unlike
	// styleChanged, the event does not feed the sticky default styles.
	graph.addListener('cellsArranged', function(sender, evt)
	{
		var cells = evt.getProperty('restyled');
		var previous = evt.getProperty('previousStyles');
		var map = Object.create(null);
		var regions = [];
		var departed = [];

		for (var i = 0; i < cells.length; i++)
		{
			var before = Object.create(null);
			before[cells[i].getId()] = (previous[i] != null) ? previous[i] : null;
			collectRestyled(LibavoidRouting.getChangedStyles(graph, cells[i],
				previous[i]), [cells[i]], map, regions, before, departed);
		}

		LibavoidRouting.collectOverlappingEdges(graph, regions, map);
		LibavoidRouting.autoReroute(graph, values(map), null, null,
			LibavoidRouting.collectLanesIn(graph, departed, map));
	});

	// A shape moved or resized => re-route flagged edges that are affected: the
	// ones CONNECTED to it, plus any whose route the shape now overlaps (an
	// obstacle dropped onto an edge) or just vacated. An edge that a move
	// carried along with both its ends, clear of every shape that stayed, keeps
	// its translated route, as in the move preview (getRigidEdges). autoReroute
	// parks the solve until this edit's BEFORE_UNDO (after any childLayout of
	// the gesture has run), still atomic with the move (one undo).
	var onMoveResize = function(sender, evt)
	{
		var cells = evt.getProperty('cells');

		if (cells == null)
		{
			return;
		}

		var dx = evt.getProperty('dx'), dy = evt.getProperty('dy');   // CELLS_MOVED
		var previous = evt.getProperty('previous');   // CELLS_RESIZED, cellsArranged
		var map = Object.create(null);
		var regions = [];
		var moved = [];
		var i, j;

		for (i = 0; i < cells.length; i++)
		{
			if (!model.isVertex(cells[i]))
			{
				continue;
			}

			moved.push(cells[i]);

			// Connected auto-edges re-route, unless the move carried them
			// along rigidly (getRigidEdges below).
			var edges = model.getEdges(cells[i]);

			for (j = 0; j < edges.length; j++)
			{
				if (LibavoidRouting.isAutoEdge(graph, edges[j]))
				{
					map[edges[j].getId()] = edges[j];
				}
			}

			// Affected region = union of the shape's OLD and NEW drawn boxes
			// (a move or resize keeps its rotation, so both turn the same way).
			var nv = LibavoidRouting.getVertex(graph, cells[i]);

			if (nv == null)
			{
				continue;
			}

			var nb = AvoidRouting.obstacleBounds(nv);
			var ox = nb.x, oy = nb.y, ow = nb.w, oh = nb.h;

			if (previous != null && previous[i] != null)
			{
				var pb = LibavoidRouting.getAbsoluteGeometryBounds(graph, cells[i], previous[i]);
				pb.frame = nv.frame;
				var ob = AvoidRouting.obstacleBounds(pb);
				ox = ob.x; oy = ob.y; ow = ob.w; oh = ob.h;
			}
			else if (dx != null && dy != null)
			{
				ox = nb.x - dx; oy = nb.y - dy;
			}

			var ux = Math.min(ox, nb.x), uy = Math.min(oy, nb.y);
			regions.push({x: ux, y: uy,
				width: Math.max(ox + ow, nb.x + nb.w) - ux,
				height: Math.max(oy + oh, nb.y + nb.h) - uy});
		}

		LibavoidRouting.collectOverlappingEdges(graph, regions, map);

		// A move (not a resize or an arrange, which leave the edges where they
		// are) keeps the edges it carried along rigidly, as the preview does
		// (solveMovePreview). Not under a childLayout container: its layout
		// runs at BEFORE_UNDO and may place the ends anew.
		var rigid = (dx != null && dy != null && previous == null &&
			!LibavoidRouting.anyInLayoutContainer(graph, cells)) ?
			LibavoidRouting.getRigidEdges(graph, cells, map) : null;

		// Re-route the affected edges (routeCells uses the same configured strategy as
		// the live preview, so the dropped route matches what was previewed). The moved
		// vertices ride along so the parked flush can re-expand the affected set
		// against their POST-childLayout positions, without the rigid edges.
		LibavoidRouting.autoReroute(graph, values(map), moved, rigid);
	};

	graph.addListener(mxEvent.CELLS_MOVED, onMoveResize);
	graph.addListener(mxEvent.CELLS_RESIZED, onMoveResize);

	// Arrange actions that write vertex geometries directly (Arrange panel,
	// distribute, turn, layouts — see Graph.beginArrange) fire neither of the
	// above, only this dedicated forward-gesture event.
	graph.addListener('cellsArranged', onMoveResize);

	// The rotation HANDLE (a drag, or a click on it: rotateClick) writes the
	// rotation style directly and fires none of the events above for the
	// shape itself (only a group's moved children come as cellsArranged), yet a
	// rotation moves the shape's connection points and turns its drawn box
	// (AvoidRouting.shapeFrame). So this graph's vertex handlers are wrapped:
	// the gesture's top-level rotation collects the affected edges like a
	// move — the ones connected to the shape or to a group's children (turned
	// with it), plus those crossing any of their drawn boxes before or after.
	// It runs inside the handler's model update, so the parked solve lands in
	// the same undoable edit. (Ctrl+R turns shapes through cellsArranged, the
	// Format panel's angle through styleChanged — both handled above.)
	var rotatedBoxes = function(cell)
	{
		var boxes = Object.create(null);
		var cells = model.getDescendants(cell);

		for (var i = 0; i < cells.length; i++)
		{
			if (model.isVertex(cells[i]))
			{
				var b = LibavoidRouting.getAbsoluteObstacleBounds(graph, cells[i]);

				if (b != null)
				{
					boxes[cells[i].getId()] = b;
				}
			}
		}

		return boxes;
	};

	var rerouteRotated = function(cell, before)
	{
		var after = rotatedBoxes(cell);
		var map = Object.create(null);
		var regions = [];
		var rotated = [];
		var id, j;

		for (id in before)
		{
			regions.push({x: before[id].x, y: before[id].y,
				width: before[id].w, height: before[id].h});
		}

		for (id in after)
		{
			var vertex = model.getCell(id);
			var edges = model.getEdges(vertex);

			regions.push({x: after[id].x, y: after[id].y,
				width: after[id].w, height: after[id].h});
			rotated.push(vertex);

			for (j = 0; j < edges.length; j++)
			{
				if (LibavoidRouting.isAutoEdge(graph, edges[j]))
				{
					map[edges[j].getId()] = edges[j];
				}
			}
		}

		LibavoidRouting.collectOverlappingEdges(graph, regions, map);
		LibavoidRouting.autoReroute(graph, values(map), rotated);
	};

	var createVertexHandler = graph.createVertexHandler;

	graph.createVertexHandler = function(state)
	{
		var handler = createVertexHandler.apply(this, arguments);

		if (handler != null)
		{
			var rotateCell = handler.rotateCell;
			var rotateClick = handler.rotateClick;

			handler.rotateCell = function(cell, angle, parent)
			{
				// A group's children are turned by the recursion; the
				// top-level call covers them.
				if (parent != null)
				{
					rotateCell.apply(this, arguments);
				}
				else
				{
					var before = rotatedBoxes(cell);
					rotateCell.apply(this, arguments);
					rerouteRotated(cell, before);
				}
			};

			handler.rotateClick = function()
			{
				var cell = this.state.cell;
				var before = rotatedBoxes(cell);
				rotateClick.apply(this, arguments);
				rerouteRotated(cell, before);
			};

			// A resize with a handle previews the routes of the auto-edges
			// that the mouse up re-routes through the events above, like the
			// box below (addResizePreviewRoutes). Checked as the core can be
			// older than the extensions. Never lets a preview route break the
			// gesture.
			if (handler.addPreviewGeometries != null)
			{
				var start = handler.start;
				var updateLivePreview = handler.updateLivePreview;
				var reset = handler.reset;
				var destroy = handler.destroy;

				// Collects what the preview reads from the model with the
				// mouse down on a resize handle, so the frames of the drag
				// only solve (startResizePreview)
				handler.start = function(x, y, index)
				{
					start.apply(this, arguments);

					if (this.index != null && this.index >= 0 && this.livePreviewActive)
					{
						try
						{
							LibavoidRouting.startResizePreview(graph, this);
						}
						catch (e)
						{
							// The first frame collects it
						}
					}
				};

				// The event of the last frame for the solve once the
				// pointer rests (getChildPreview reads its Alt key)
				handler.updateLivePreview = function(me)
				{
					this.__libavoidResizeEvent = me;
					updateLivePreview.apply(this, arguments);
				};

				handler.addPreviewGeometries = function(geometries)
				{
					var self = this;

					try
					{
						return LibavoidRouting.addResizePreviewRoutes(graph, this, geometries, function()
						{
							if (self.index != null && self.livePreviewActive &&
								self.__libavoidResizeEvent != null)
							{
								self.updateLivePreview(self.__libavoidResizeEvent);
							}
						});
					}
					catch (e)
					{
						return null;
					}
				};

				handler.reset = function()
				{
					LibavoidRouting.endResizePreview(this);
					this.__libavoidResizeEvent = null;
					reset.apply(this, arguments);
				};

				handler.destroy = function()
				{
					LibavoidRouting.endResizePreview(this);
					this.__libavoidResizeEvent = null;
					destroy.apply(this, arguments);
				};
			}
		}

		return handler;
	};

	// The box of a multi-selection (Graph.MultiSelectionHandler) previews the
	// routes of the auto-edges that a resize re-routes on mouse up through the
	// events above (addResizePreviewRoutes). Checked as the core can be older
	// than the extensions. Never lets a preview route break the gesture.
	var createMultiSelectionHandler = graph.createMultiSelectionHandler;

	if (createMultiSelectionHandler != null)
	{
		graph.createMultiSelectionHandler = function(cells)
		{
			var handler = createMultiSelectionHandler.apply(this, arguments);
			var resetPreview = handler.resetPreview;
			var start = handler.start;

			if (start != null)
			{
				handler.start = function()
				{
					start.apply(this, arguments);

					if (this.previewGraph != null)
					{
						try
						{
							LibavoidRouting.startResizePreview(graph, this);
						}
						catch (e)
						{
							// The first frame collects it
						}
					}
				};
			}

			handler.addPreviewGeometries = function(geometries)
			{
				var self = this;

				try
				{
					return LibavoidRouting.addResizePreviewRoutes(graph, this, geometries, function()
					{
						if (self.index != null && self.previewGraph != null &&
							self.currentBounds != null)
						{
							self.updateLivePreview();
						}
					});
				}
				catch (e)
				{
					return null;
				}
			};

			handler.resetPreview = function()
			{
				LibavoidRouting.endResizePreview(this);
				resetPreview.apply(this, arguments);
			};

			return handler;
		};
	}
};

/**
 * Add to `map` every auto-edge (not already present) whose route bbox overlaps
 * any of the given regions ({x,y,width,height}, absolute model coords). Inclusive
 * test so zero-width vertical / zero-height horizontal edges still match; over-
 * inclusion is harmless (re-routing an unaffected edge yields the same geometry,
 * which routeCells then skips writing — see samePoints). O(cells) — callers run it
 * on commit (drag-end / insert), not per frame. edgeBounds is an optional array of
 * the auto-edges with their route bounds (getAutoEdgeBounds) collected before, so
 * the shape-move preview walks the cells once per drag (getMovePreviewCache).
 * skip (optional) holds edges by id that are never added (getRigidEdges).
 */
LibavoidRouting.collectOverlappingEdges = function(graph, regions, map, edgeBounds, skip)
{
	if (regions == null || regions.length == 0)
	{
		return;
	}

	edgeBounds = (edgeBounds != null) ? edgeBounds :
		LibavoidRouting.getAutoEdgeBounds(graph, map);

	for (var i = 0; i < edgeBounds.length; i++)
	{
		var c = edgeBounds[i].cell;
		var bb = edgeBounds[i].bounds;
		var id = c.getId();

		if (map[id] != null || (skip != null && skip[id] != null))
		{
			continue;
		}

		for (var j = 0; j < regions.length; j++)
		{
			var r = regions[j];

			if (bb.x <= r.x + r.width && r.x <= bb.x + bb.width &&
				bb.y <= r.y + r.height && r.y <= bb.y + bb.height)
			{
				map[id] = c;
				break;
			}
		}
	}
};

/**
 * The auto-edges of the model that are not in the optional skip map (by id)
 * with their route bounds (edgeRouteBounds) as an array of {cell, bounds}.
 * Edges without route bounds are left out. The edges are in the order of
 * model.cells (see getFlaggedCells).
 */
LibavoidRouting.getAutoEdgeBounds = function(graph, skip)
{
	var model = graph.getModel();
	var index = LibavoidRouting.getFlaggedCells(graph);
	var result = [];

	for (var id in index.cells)
	{
		var c = index.cells[id];

		if (model.getCell(id) == c && (skip == null || skip[id] == null) && model.isEdge(c) &&
			index.flagged(c) && LibavoidRouting.isAutoEdge(graph, c))
		{
			var bb = LibavoidRouting.edgeRouteBounds(graph, c);

			if (bb != null)
			{
				result.push({cell: c, bounds: bb});
			}
		}
	}

	return result;
};

/**
 * Returns the cells that the walks over the auto-edges look at
 * (getAutoEdgeBounds) as {cells, flagged}: the cells of the model whose style
 * names the routing flag by ID in the order of model.cells, or model.cells if
 * a style of the stylesheet sets the flag, and the filter for the flag
 * (createStyleFilter). The walks visited all cells for each insert, which
 * made a burst of inserts in one edit quadratic (eg. a CSV import adds one
 * cell after the other). The list follows the changes of the model (see
 * installFlaggedCells) and is created again for a new model.cells (a new
 * root, also the same root again after a page switch, as model.cells then
 * has the order of the cells in the tree) and if the stylesheet starts or
 * stops setting the flag. It may contain cells that are no longer in the
 * model or no longer have the flag.
 */
LibavoidRouting.getFlaggedCells = function(graph)
{
	var model = graph.getModel();

	if (LibavoidRouting.isStylesheetKey(graph, [LibavoidRouting.STYLE]))
	{
		return {cells: model.cells, flagged: function()
		{
			return true;
		}};
	}

	var index = graph.__libavoidFlaggedCells;

	if (index == null || index.lookup != model.cells)
	{
		LibavoidRouting.installFlaggedCells(graph);
		index = {lookup: model.cells, cells: Object.create(null),
			flagged: LibavoidRouting.createStyleFilter(graph, [LibavoidRouting.STYLE])};

		for (var id in model.cells)
		{
			if (index.flagged(model.cells[id]))
			{
				index.cells[id] = model.cells[id];
			}
		}

		graph.__libavoidFlaggedCells = index;
	}

	return index;
};

/**
 * Keeps the flagged cells of the given graph (getFlaggedCells) in the order of
 * model.cells for each change that the model executes, also for undo and
 * redo (EXECUTED): an added cell and its descendants go to the end of both in
 * the order of cellAdded, removed cells are deleted. The list is created again
 * if a cell in the model gets the flag, as its place in model.cells is not
 * known, and for other changes than those of the cells (eg. a new ID).
 */
LibavoidRouting.installFlaggedCells = function(graph)
{
	if (graph.__libavoidFlaggedCellsInstalled)
	{
		return;
	}

	graph.__libavoidFlaggedCellsInstalled = true;
	var model = graph.getModel();

	// Adds the flagged cells of the given cell that was added to the model or
	// deletes the cells of a removed cell, without recursion
	var update = function(index, cell, added)
	{
		var stack = [cell];

		while (stack.length > 0)
		{
			var c = stack.pop();
			var id = c.getId();

			if (!added)
			{
				if (index.cells[id] == c)
				{
					delete index.cells[id];
				}
			}
			else if (index.cells[id] == null && index.flagged(c))
			{
				index.cells[id] = c;
			}

			for (var i = model.getChildCount(c) - 1; i >= 0; i--)
			{
				stack.push(model.getChildAt(c, i));
			}
		}
	};

	model.addListener(mxEvent.EXECUTED, function(sender, evt)
	{
		var index = graph.__libavoidFlaggedCells;
		var change = evt.getProperty('change');

		if (index != null && index.lookup == model.cells)
		{
			if (change instanceof mxChildChange)
			{
				// Cells that are moved in the model keep their places in model.cells
				var child = change.child;
				var added = child != null && model.getCell(child.getId()) == child;

				if (child != null && added != (change.previous != null &&
					model.contains(change.previous)))
				{
					update(index, child, added);
				}
			}
			else if (change instanceof mxStyleChange)
			{
				var cell = change.cell;

				if (cell != null && index.cells[cell.getId()] != cell &&
					model.getCell(cell.getId()) == cell && index.flagged(cell))
				{
					graph.__libavoidFlaggedCells = null;
				}
			}
			else if (!(change instanceof mxGeometryChange || change instanceof mxValueChange ||
				change instanceof mxTerminalChange || change instanceof mxCollapseChange ||
				change instanceof mxVisibleChange || change instanceof mxCellAttributeChange))
			{
				graph.__libavoidFlaggedCells = null;
			}
		}
	});
};

/**
 * Returns true if a style of the stylesheet sets one of the given keys.
 */
LibavoidRouting.isStylesheetKey = function(graph, keys)
{
	var styles = graph.getStylesheet().styles;

	for (var name in styles)
	{
		for (var i = 0; i < keys.length; i++)
		{
			if (styles[name] != null && styles[name][keys[i]] != null)
			{
				return true;
			}
		}
	}

	return false;
};

/**
 * A function that returns false for a cell whose style (getCellStyle) sets
 * none of the given keys, without resolving the style. A resolved style takes
 * its keys only from the style string of the cell and from the styles of the
 * stylesheet (postProcessCellStyle sets no routing keys), so a key that
 * neither names is not set. The walks over all cells test this first, as
 * resolving the style of every cell took most of their time. If a style of
 * the stylesheet sets one of the keys, the function returns true for all
 * cells.
 */
LibavoidRouting.createStyleFilter = function(graph, keys)
{
	if (LibavoidRouting.isStylesheetKey(graph, keys))
	{
		return function()
		{
			return true;
		};
	}

	var model = graph.getModel();

	return function(cell)
	{
		var style = model.getStyle(cell);

		if (style != null)
		{
			for (var j = 0; j < keys.length; j++)
			{
				if (style.indexOf(keys[j]) >= 0)
				{
					return true;
				}
			}
		}

		return false;
	};
};

/**
 * Re-route the given flagged edge cells, honoring any pending childLayout of
 * the same edit. Called inside a model update (every auto-routing event fires
 * within one), the request is PARKED and solved on the model's BEFORE_UNDO
 * instead of immediately: the layout manager runs the edit's synchronous
 * childLayouts from its own BEFORE_UNDO handler (registered at Graph
 * construction, i.e. before the lazily installed flush below), so a terminal
 * dropped into a stack/table/tree container is routed against its final
 * laid-out position — an event-time solve would route against the drop point,
 * and the layout's own writes are model-level, so they re-fire no graph event
 * that could fix it up. BEFORE_UNDO fires before the edit is closed and the
 * endingUpdate latch swallows nested dispatches, so the deferred route still
 * joins the same undoable edit (one undo reverts move + layout + route).
 * Outside an update the solve runs immediately as before.
 *
 * vertexCells (optional) are the gesture's moved/resized/inserted vertices:
 * the flush re-expands the affected-edge set against their post-layout
 * positions (see flushReroute). An edge-less park only matters when such a
 * vertex sits under a live layout container — anywhere else nothing moves
 * after the event — so plain-canvas gestures skip the parking entirely.
 *
 * rigid (optional) holds the edges by id that a move carried along rigidly
 * (getRigidEdges): the flush does not add them again by their overlap with
 * the moved vertices.
 *
 * laneCells (optional) are edges in lanes that are routed again only for the
 * lanes of the edit (the lanes that a deleted, reconnected or restyled edge
 * leaves, see rerouteLanesIn): they are solved as the lanes that addLaneEdges
 * adds (solveReroute), so they take no part in the solve of an edge without
 * the key in the same edit.
 */
LibavoidRouting.autoReroute = function(graph, edgeCells, vertexCells, rigid, laneCells)
{
	var hasEdges = (edgeCells != null && edgeCells.length > 0) ||
		(laneCells != null && laneCells.length > 0);

	if (graph.getModel().updateLevel > 0)
	{
		if (hasEdges || LibavoidRouting.anyInLayoutContainer(graph, vertexCells))
		{
			LibavoidRouting.parkReroute(graph, edgeCells, vertexCells, rigid, laneCells);
		}
	}
	else if (hasEdges)
	{
		LibavoidRouting.solveReroute(graph, edgeCells, rigid, laneCells);
	}
};

/**
 * True if any of the given cells lives under a childLayout ancestor — the only
 * case an edge-less gesture park matters (the container's layout re-runs at
 * BEFORE_UNDO and can move cells over flagged edges).
 */
LibavoidRouting.anyInLayoutContainer = function(graph, cells)
{
	if (cells != null)
	{
		for (var i = 0; i < cells.length; i++)
		{
			if (cells[i] != null &&
				LibavoidRouting.layoutContainerOf(graph, cells[i]) != null)
			{
				return true;
			}
		}
	}

	return false;
};

/**
 * Parks a reroute request until the current edit's BEFORE_UNDO (see
 * autoReroute). The flush listener is installed lazily on first use, which
 * puts it AFTER the layout manager's own BEFORE_UNDO handler in the model's
 * listener list — so the flush runs once the edit's synchronous childLayouts
 * have written their geometry. The parked vertices' childLayout ancestors are
 * resolved and measured NOW as well as at flush time: at park time the chain
 * and bounds still reflect the pre-layout state (a vertex dragged OUT of a
 * stack records the container it left before resizeParent shrinks it), the
 * flush adds the post-layout boxes. rigid (optional, by id) adds to the edges
 * that the flush leaves out of its overlap test (see autoReroute). laneCells
 * (optional) are parked apart from the edges (lanes, see autoReroute).
 */
LibavoidRouting.parkReroute = function(graph, edgeCells, vertexCells, rigid, laneCells)
{
	var pending = graph.__libavoidPendingReroute;
	var i;

	if (pending == null)
	{
		pending = graph.__libavoidPendingReroute = {edges: Object.create(null),
			vertices: Object.create(null), containers: Object.create(null),
			regions: [], rigid: Object.create(null), lanes: Object.create(null)};
	}

	for (i = 0; laneCells != null && i < laneCells.length; i++)
	{
		if (laneCells[i] != null)
		{
			pending.lanes[laneCells[i].getId()] = laneCells[i];
		}
	}

	if (rigid != null)
	{
		for (var id in rigid)
		{
			pending.rigid[id] = rigid[id];
		}
	}

	if (edgeCells != null)
	{
		for (i = 0; i < edgeCells.length; i++)
		{
			if (edgeCells[i] != null)
			{
				pending.edges[edgeCells[i].getId()] = edgeCells[i];
			}
		}
	}

	if (vertexCells != null)
	{
		for (i = 0; i < vertexCells.length; i++)
		{
			if (vertexCells[i] != null)
			{
				pending.vertices[vertexCells[i].getId()] = vertexCells[i];
				LibavoidRouting.addLayoutContainers(graph, vertexCells[i],
					pending.containers, pending.regions);
			}
		}
	}

	if (!graph.__libavoidRerouteFlush)
	{
		graph.__libavoidRerouteFlush = true;

		// Fires per non-empty edit; a null pending returns immediately. The
		// theoretical leak — parking into an edit that ends up EMPTY, so its
		// BEFORE_UNDO never fires — can't happen from the auto-routing events
		// (they all record model changes), and a leftover would only re-solve
		// already-routed edges (samePoints skips the writes).
		graph.getModel().addListener(mxEvent.BEFORE_UNDO, function()
		{
			LibavoidRouting.flushReroute(graph);
		});
	}
};

/**
 * Adds every childLayout ancestor of the cell (nested containers all re-run
 * under the layout manager) to the containers map; a NEWLY seen container also
 * pushes its current absolute bounds onto regions (when non-null) as an
 * affected region.
 */
LibavoidRouting.addLayoutContainers = function(graph, cell, containers, regions)
{
	var model = graph.getModel();
	var p = model.getParent(cell);

	while (p != null && model.isVertex(p))
	{
		if (containers[p.getId()] == null &&
			graph.getCurrentCellStyle(p)['childLayout'] != null)
		{
			containers[p.getId()] = p;

			if (regions != null)
			{
				var b = LibavoidRouting.getAbsoluteObstacleBounds(graph, p);

				if (b != null)
				{
					regions.push({x: b.x, y: b.y, width: b.w, height: b.h});
				}
			}
		}

		p = model.getParent(p);
	}
};

/**
 * Solves a parked reroute request from the model's BEFORE_UNDO, after the
 * layout manager has run the edit's synchronous childLayouts (see
 * autoReroute). The affected-edge set is re-expanded against the POST-layout
 * state: the parked vertices' current bounds plus the current bounds of every
 * childLayout ancestor — resolved both at park time (the pre-gesture chain and
 * boxes) and now (a drop INTO a container resolves its new chain only here;
 * CELLS_MOVED fires before the reparent) — become overlap regions, so edges
 * whose obstacles the layout shifted (a stack re-flowing its items,
 * resizeParent growing the container) are caught even though those writes fire
 * no graph events. Edges that a move carried along rigidly (pending.rigid)
 * are not added by their overlap, as they rode along with the moved vertices
 * (getRigidEdges). The parked lanes (pending.lanes) that are not among the
 * edges are solved as lanes (see autoReroute). Cleared before solving so a
 * listener firing mid-flush starts a new cycle instead of extending this one.
 */
LibavoidRouting.flushReroute = function(graph)
{
	var pending = graph.__libavoidPendingReroute;

	if (pending == null)
	{
		return;
	}

	graph.__libavoidPendingReroute = null;

	var regions = pending.regions;
	var id, b;

	for (id in pending.vertices)
	{
		b = LibavoidRouting.getAbsoluteObstacleBounds(graph, pending.vertices[id]);

		if (b != null)
		{
			regions.push({x: b.x, y: b.y, width: b.w, height: b.h});
		}

		LibavoidRouting.addLayoutContainers(graph, pending.vertices[id],
			pending.containers, null);
	}

	for (id in pending.containers)
	{
		b = LibavoidRouting.getAbsoluteObstacleBounds(graph, pending.containers[id]);

		if (b != null)
		{
			regions.push({x: b.x, y: b.y, width: b.w, height: b.h});
		}
	}

	LibavoidRouting.collectOverlappingEdges(graph, regions, pending.edges, null, pending.rigid);

	var edges = [];
	var lanes = [];

	for (id in pending.edges)
	{
		edges.push(pending.edges[id]);
	}

	for (id in pending.lanes)
	{
		if (pending.edges[id] == null)
		{
			lanes.push(pending.lanes[id]);
		}
	}

	LibavoidRouting.solveReroute(graph, edges, pending.rigid, lanes);
};

/**
 * Runs the actual solve for the given flagged edges: synchronously when the
 * WASM is already warm (so it merges into the caller's ongoing edit for atomic
 * undo), else deferred until the loader resolves (cold start, first use only).
 * Writes only waypoints — the edge already carries orthogonalEdgeStyle (paired
 * with the flag), so no style churn per move. skip (optional) holds the edges
 * by id that a move carried along rigidly (getRigidEdges): the edges in lanes
 * near the given ones (addLaneEdges) are taken without them, so that they
 * keep the route that the preview of the move showed. laneCells (optional)
 * are edges in lanes that are solved like those that addLaneEdges adds (see
 * autoReroute), at most maxLaneEdges with the given ones: beyond that, lanes
 * that the edit leaves keep their routes (a tolerance of very large bundles,
 * as in addLaneEdges). Without given edges, they are the given ones, as
 * there is no edge without the key in the solve.
 */
LibavoidRouting.solveReroute = function(graph, edgeCells, skip, laneCells)
{
	if ((edgeCells == null || edgeCells.length == 0) &&
		(laneCells == null || laneCells.length == 0))
	{
		return;
	}

	var run = function(Avoid)
	{
		if (Avoid == null)
		{
			return;
		}

		// Re-check at solve time. On a cold start this runs only after the
		// __libavoidReady promise resolves, by when the user may have switched the
		// edge to another routing style, added a manual waypoint (both clear the
		// flag via isAutoEdge), or deleted it (contains) — don't overwrite that.
		var model = graph.getModel();
		var live = [];
		var liveLanes = [];
		var ids = Object.create(null);
		var i;

		for (i = 0; edgeCells != null && i < edgeCells.length; i++)
		{
			if (model.contains(edgeCells[i]) &&
				LibavoidRouting.isAutoEdge(graph, edgeCells[i]))
			{
				live.push(edgeCells[i]);
				ids[edgeCells[i].getId()] = true;
			}
		}

		for (i = 0; laneCells != null && i < laneCells.length &&
			live.length + liveLanes.length < LibavoidRouting.maxLaneEdges; i++)
		{
			var lc = laneCells[i];

			if (lc != null && ids[lc.getId()] !== true && model.contains(lc) &&
				LibavoidRouting.isAutoEdge(graph, lc) &&
				LibavoidRouting.edgeSpacingFor(graph.getCellStyle(lc)) != null)
			{
				liveLanes.push(lc);
				ids[lc.getId()] = true;
			}
		}

		if (live.length == 0)
		{
			live = liveLanes;
			liveLanes = [];
		}

		if (live.length == 0)
		{
			return;
		}

		// The edges in lanes next to them are solved with them as the lanes
		// of the solve (context, see routeCells), which an edge without the
		// key neither moves nor is moved by
		var lanes = LibavoidRouting.addLaneEdges(graph, live.concat(liveLanes), skip);
		var context = (lanes.length > live.length) ? lanes.slice(live.length) : null;
		model.beginUpdate();

		try
		{
			LibavoidRouting.routeCells(graph, Avoid, live, null, false, context);
		}
		finally
		{
			model.endUpdate();
		}
	};

	if (typeof window === 'undefined')
	{
		return;
	}

	if (window.Avoid != null)
	{
		run(window.Avoid);
	}
	else if (window.__libavoidReady != null)
	{
		window.__libavoidReady.then(run);
	}
};

/**
 * A deleted edge in a lane (edgeSpacingFor) leaves room for the others: the
 * edges in lanes whose routes overlap the box of its route as drawn (or of
 * the two terminals it had where it is not drawn), grown by its distance
 * (getLaneRegion), are solved again, in the same edit (one undo brings all
 * of them back), so that the lanes left spread evenly again. Only edges in lanes, so that a delete
 * changes nothing else, and only for a deleted edge in a lane: an edge
 * without the key moves no lane. A removed edge keeps its terminals
 * (mxChildChange.connect), and the view keeps its state until the edit ends
 * (the model's CHANGE), so its waypoints and free ends count too (review of
 * the lanes, December 2026: a lane next to a deleted edge with a free end
 * kept its place).
 */
LibavoidRouting.rerouteRemovedLanes = function(graph, cells)
{
	var model = graph.getModel();
	var regions = [];

	for (var i = 0; i < cells.length; i++)
	{
		var c = cells[i];

		if (c != null && model.isEdge(c) && !model.contains(c))
		{
			var region = LibavoidRouting.getLaneRegion(graph, c,
				[c.getTerminal(true), c.getTerminal(false)]);

			if (region != null)
			{
				regions.push(region);
			}
		}
	}

	if (regions.length > 0)
	{
		LibavoidRouting.rerouteLanesIn(graph, regions, []);
	}
};

/**
 * An edge in a lane (edgeSpacingFor) that is connected to another terminal
 * or disconnected (CELL_CONNECTED, with the terminal it had: previous) is
 * routed again with the edges in lanes that ran next to it, those whose
 * routes overlap the box of its route as drawn (or of the terminal it had
 * where it is not drawn, see getLaneRegion), so that they spread evenly
 * again without it, in the same edit. A new edge (no route drawn and no
 * terminal before) searches no region: the lanes it joins come from
 * addLaneEdges. The lanes it leaves are rerouted also where the edge itself
 * is no longer auto-routed (isAutoEdge), eg. as it moved into a layout
 * container with the terminal it was connected to. An edge without the key
 * is routed alone, as before the lanes, and moves no lane. source is the end
 * that changed (unused).
 */
LibavoidRouting.rerouteReconnectedLanes = function(graph, edge, source, previous)
{
	// One style per edge, as before: an edge without the routing flag is
	// neither auto-routed nor in a lane (isAutoEdge, getLaneRegion)
	var style = graph.getCellStyle(edge);

	if (style == null || mxUtils.getValue(style, LibavoidRouting.STYLE, null) != '1')
	{
		return;
	}

	var spacing = LibavoidRouting.edgeSpacingFor(style);
	var region = (spacing != null) ? LibavoidRouting.getLaneRegion(graph, edge,
		[previous], spacing) : null;
	var auto = LibavoidRouting.layoutContainerOf(graph, edge) == null;

	if (auto || region != null)
	{
		LibavoidRouting.rerouteLanesIn(graph, (region != null) ? [region] : [],
			(auto) ? [edge] : []);
	}
};

/**
 * The region of collectOverlappingEdges that the given edge in a lane
 * (edgeSpacingFor of an auto-routed style) leaves when it is deleted,
 * connected to another terminal or restyled: the box of its route as drawn
 * (the view keeps the state of the edit before until the model's CHANGE),
 * or where it is not drawn (in a collapsed container, or new) of the given
 * terminals that are in the model, grown by its distance. Null for an edge
 * that is not in a lane or has no box. spacing (optional) is the distance of
 * its lane where the style no longer has it (getDepartedLaneRegion); the
 * region keeps it (spacing), as collectLanesIn grows it to the larger
 * distance of a lane next to it. An
 * approximation: lanes in the box away from the route are solved again too
 * (with the same neighbours they keep their lanes). Only the route, so that
 * an edge at a shape with many lanes (a hub) does not find all of them by
 * the box of the shape.
 */
LibavoidRouting.getLaneRegion = function(graph, edge, terminals, spacing)
{
	var model = graph.getModel();
	var box = null;
	var k;

	if (spacing == null)
	{
		var style = (edge != null) ? graph.getCellStyle(edge) : null;
		spacing = (style != null && mxUtils.getValue(style, LibavoidRouting.STYLE, null) == '1') ?
			LibavoidRouting.edgeSpacingFor(style) : null;
	}

	if (spacing == null)
	{
		return null;
	}

	var add = function(x0, y0, x1, y1)
	{
		box = (box == null) ? {x0: x0, y0: y0, x1: x1, y1: y1} :
			{x0: Math.min(box.x0, x0), y0: Math.min(box.y0, y0),
			x1: Math.max(box.x1, x1), y1: Math.max(box.y1, y1)};
	};

	// The route as drawn, in absolute model coordinates
	var state = (graph.view != null) ? graph.view.getState(edge) : null;
	var pts = (state != null) ? state.absolutePoints : null;

	for (k = 0; pts != null && k < pts.length; k++)
	{
		if (pts[k] != null)
		{
			var px = pts[k].x / graph.view.scale - graph.view.translate.x;
			var py = pts[k].y / graph.view.scale - graph.view.translate.y;
			add(px, py, px, py);
		}
	}

	var drawn = box != null;

	for (k = 0; !drawn && terminals != null && k < terminals.length; k++)
	{
		var t = terminals[k];
		var b = (t != null && model.contains(t)) ?
			LibavoidRouting.getAbsoluteObstacleBounds(graph, t) : null;

		if (b != null)
		{
			add(b.x, b.y, b.x + b.w, b.y + b.h);
		}
	}

	return (box != null) ? {x: box.x0 - spacing, y: box.y0 - spacing,
		width: box.x1 - box.x0 + 2 * spacing, height: box.y1 - box.y0 + 2 * spacing,
		spacing: spacing} : null;
};

/**
 * Routes the given edges again (autoReroute) with the edges in lanes
 * (edgeSpacingFor) whose routes overlap the given regions (collectLanesIn),
 * those as the lanes of the solve (laneCells of autoReroute): an edge
 * without the key among the given ones is solved as on its own.
 */
LibavoidRouting.rerouteLanesIn = function(graph, regions, edgeCells)
{
	var given = Object.create(null);

	for (var i = 0; i < edgeCells.length; i++)
	{
		given[edgeCells[i].getId()] = edgeCells[i];
	}

	LibavoidRouting.autoReroute(graph, edgeCells, null, null,
		LibavoidRouting.collectLanesIn(graph, regions, given));
};

/**
 * The auto-routed edges in lanes (edgeSpacingFor) whose routes overlap the
 * given regions (collectOverlappingEdges), without those in given (by id),
 * at most maxLaneEdges (the solve takes no more, see solveReroute). Without
 * a region (an edge without the key, or a new one) no search, and none. A
 * region of getLaneRegion is grown by the distance of the lane it was
 * (spacing), and libavoid nudges the lanes of a group apart by the largest
 * distance in it (as addLaneEdges tests them), so each edge in lanes is
 * tested with the region grown to its own distance where that is larger: a
 * lane of 4 px next to one of 30 px lies 30 px away from it (Codex on
 * #2479). And by laneRegionTolerance, as the route of the region is read
 * back from the view.
 */
LibavoidRouting.collectLanesIn = function(graph, regions, given)
{
	var result = [];

	if (regions != null && regions.length > 0)
	{
		var found = Object.create(null);
		var tolerance = LibavoidRouting.laneRegionTolerance;
		var lanes = [];
		var all = LibavoidRouting.getAutoEdgeBounds(graph, given);
		var i, j;

		for (i = 0; i < all.length; i++)
		{
			var spacing = LibavoidRouting.edgeSpacingFor(graph.getCellStyle(all[i].cell));

			if (spacing != null)
			{
				lanes.push({cell: all[i].cell, bounds: all[i].bounds, spacing: spacing});
			}
		}

		// One search per region, with the bounds of the lanes grown by
		// what their distance adds to that of the region
		for (j = 0; j < regions.length && lanes.length > 0; j++)
		{
			var r = regions[j];
			var rs = (r.spacing != null) ? r.spacing : 0;
			var grown = [];

			for (i = 0; i < lanes.length; i++)
			{
				var b = lanes[i].bounds;
				var d = Math.max(0, lanes[i].spacing - rs) + tolerance;
				grown.push({cell: lanes[i].cell, bounds: {x: b.x - d, y: b.y - d,
					width: b.width + 2 * d, height: b.height + 2 * d}});
			}

			LibavoidRouting.collectOverlappingEdges(graph, [r], found, grown);
		}

		for (var id in found)
		{
			if (result.length >= LibavoidRouting.maxLaneEdges)
			{
				break;
			}

			result.push(found[id]);
		}
	}

	return result;
};

/**
 * The region of the lane that the given edge leaves by an edit of its style
 * (getLaneRegion with the distance of the lane before), where previous (the
 * style before the edit, a string or null) had the routing and lanes on
 * (libavoidRouting=1 and edgeSpacingFor) and the edge no longer is in a
 * lane (isAutoEdge and edgeSpacingFor), eg. as libavoidLanes or
 * libavoidRouting was turned off. Null otherwise.
 */
LibavoidRouting.getDepartedLaneRegion = function(graph, edge, previous)
{
	var style = graph.stylesheet.getCellStyle(previous,
		graph.stylesheet.getDefaultEdgeStyle());
	var spacing = (mxUtils.getValue(style, LibavoidRouting.STYLE, null) == '1') ?
		LibavoidRouting.edgeSpacingFor(style) : null;

	var model = graph.getModel();

	// Where it is not drawn (in a collapsed container) the region is that
	// of its terminals, as for a deleted edge (rerouteRemovedLanes, Codex
	// on #2479)
	return (spacing != null && (!LibavoidRouting.isAutoEdge(graph, edge) ||
		LibavoidRouting.edgeSpacingFor(graph.getCellStyle(edge)) == null)) ?
		LibavoidRouting.getLaneRegion(graph, edge, [model.getTerminal(edge, true),
			model.getTerminal(edge, false)], spacing) : null;
};

/**
 * Returns the given auto-routed edges and the edges in lanes (edgeSpacingFor)
 * whose route bounds (edgeRouteBounds, grown by the larger distance of the
 * two lanes) overlap those of the edges in lanes among them, and those of the
 * edges added, so that libavoid sees all edges whose lanes it nudges apart.
 * Only edges in lanes: an edge moves another one only where both have
 * libavoidLanes=1 (the driver, 20 December 2026), so an edge without the key
 * neither adds nor is added, and the given edges are returned as they are if
 * none of them is in a lane. At most maxLaneEdges edges. skip (optional)
 * holds edges by id that are never
 * added, the ones a move carried along rigidly (getRigidEdges, as in
 * collectOverlappingEdges). edgeBounds (optional) is the result of
 * getAutoEdgeBounds that the previews keep for a gesture; the edges given
 * that it does not hold (an edge of a resize preview) add no edges.
 */
LibavoidRouting.addLaneEdges = function(graph, edgeCells, skip, edgeBounds)
{
	var inLanes = Object.create(null);
	var count = 0;
	var i, j;

	for (i = 0; i < edgeCells.length; i++)
	{
		var spacing = LibavoidRouting.edgeSpacingFor(graph.getCellStyle(edgeCells[i]));

		if (spacing != null)
		{
			inLanes[edgeCells[i].getId()] = spacing;
			count++;
		}
	}

	if (count == 0 || count >= LibavoidRouting.maxLaneEdges)
	{
		return edgeCells;
	}

	var given = Object.create(null);

	for (i = 0; i < edgeCells.length; i++)
	{
		given[edgeCells[i].getId()] = true;
	}

	// Candidates are the other auto-routed edges in lanes
	var group = [];
	var candidates = [];
	var all = (edgeBounds != null) ? edgeBounds : LibavoidRouting.getAutoEdgeBounds(graph);

	for (i = 0; i < all.length; i++)
	{
		var c = all[i].cell;

		if (given[c.getId()] === true)
		{
			if (inLanes[c.getId()] != null)
			{
				group.push({bounds: all[i].bounds, spacing: inLanes[c.getId()]});
			}
		}
		else if (skip == null || skip[c.getId()] == null)
		{
			var cs = LibavoidRouting.edgeSpacingFor(graph.getCellStyle(c));

			if (cs != null)
			{
				candidates.push({cell: c, bounds: all[i].bounds, spacing: cs});
			}
		}
	}

	// Breadth first: each bound of the group (the given edges, then the edges
	// in lanes added) is tested once against the candidates left,
	// so the work is at most the group times the candidates
	var result = edgeCells.slice();

	for (j = 0; j < group.length && count < LibavoidRouting.maxLaneEdges; j++)
	{
		var g = group[j].bounds;

		for (i = 0; i < candidates.length && count < LibavoidRouting.maxLaneEdges; i++)
		{
			var cand = candidates[i];

			if (cand == null)
			{
				continue;
			}

			var d = Math.max(group[j].spacing, cand.spacing);
			var bb = cand.bounds;

			if (bb != null && bb.x - d <= g.x + g.width && g.x <= bb.x + bb.width + d &&
				bb.y - d <= g.y + g.height && g.y <= bb.y + bb.height + d)
			{
				result.push(cand.cell);
				candidates[i] = null;
				count++;
				group.push({bounds: bb, spacing: cand.spacing});
			}
		}
	}

	return result;
};

/**
 * True if an auto-routed edge of the model may be in a lane (edgeSpacingFor):
 * its style string names libavoidLanes or libavoidEdgeSpacing (the lanes of
 * diagrams saved before the key), or a style of the stylesheet sets one
 * (createStyleFilter over getFlaggedCells). No style is resolved, so
 * a model without lanes costs a test of the style strings of its routed
 * edges (the previews of a move and a resize skip the search of the lanes
 * with it).
 */
LibavoidRouting.hasLaneEdges = function(graph)
{
	var model = graph.getModel();
	var index = LibavoidRouting.getFlaggedCells(graph);
	var keyed = LibavoidRouting.createStyleFilter(graph, ['libavoidLanes', 'libavoidEdgeSpacing']);

	for (var id in index.cells)
	{
		var c = index.cells[id];

		if (model.getCell(id) == c && model.isEdge(c) && keyed(c) && index.flagged(c))
		{
			return true;
		}
	}

	return false;
};

/**
 * The nearest ancestor vertex carrying a childLayout style (the same test as
 * the mxLayoutManager.hasLayout override in grapheditor/Graph.js), or null.
 * Such a LIVE LAYOUT CONTAINER owns the geometry of everything inside it: the
 * manager re-runs its layout on every change within the container, so any
 * route libavoid writes to a child edge is immediately overwritten (and a
 * live preview of that route shows bends that never commit).
 */
LibavoidRouting.layoutContainerOf = function(graph, cell)
{
	var model = graph.getModel();
	var p = model.getParent(cell);

	while (p != null && model.isVertex(p))
	{
		if (graph.getCurrentCellStyle(p)['childLayout'] != null)
		{
			return p;
		}

		p = model.getParent(p);
	}

	return null;
};

/**
 * True if the cell is an edge carrying the auto-routing flag AND living
 * outside any live layout container: inside one, the container's childLayout
 * owns the edge geometry (see layoutContainerOf), so the flag stays on the
 * style but is inert — it takes effect again when the edge leaves the
 * container (e.g. is copied out onto the canvas).
 */
LibavoidRouting.isAutoEdge = function(graph, edge)
{
	if (edge == null || !graph.getModel().isEdge(edge))
	{
		return false;
	}

	var style = graph.getCellStyle(edge);

	return style != null && mxUtils.getValue(style, LibavoidRouting.STYLE, null) == '1' &&
		LibavoidRouting.layoutContainerOf(graph, edge) == null;
};

/**
 * The routing input keys (constraintStyles, frameStyles, endStyles) whose
 * values differ between the given replaced style of the cell and its current
 * style. A changed jetty size of an edge is reported as jettySize also if it
 * comes from the arrow of a jettySize=auto end (jettyFor), and a changed lane
 * of an edge (edgeSpacingFor: turned on or off, or another distance with the
 * lanes on) as libavoidLanes; the lane keys of an edge without lanes are no
 * routing input (laneStyles).
 */
LibavoidRouting.getChangedStyles = function(graph, cell, previous)
{
	var model = graph.getModel();
	var defaults = (model.isEdge(cell)) ? graph.stylesheet.getDefaultEdgeStyle() :
		graph.stylesheet.getDefaultVertexStyle();
	var before = graph.stylesheet.getCellStyle(previous, defaults);
	var after = graph.stylesheet.getCellStyle(model.getStyle(cell), defaults);
	var keys = LibavoidRouting.constraintStyles.concat(LibavoidRouting.frameStyles,
		LibavoidRouting.labelStyles, LibavoidRouting.labelBoxStyles,
		LibavoidRouting.endStyles);
	var changed = [];

	for (var i = 0; i < keys.length; i++)
	{
		if (before[keys[i]] != after[keys[i]])
		{
			changed.push(keys[i]);
		}
	}

	if (model.isEdge(cell) && mxUtils.indexOf(changed, 'jettySize') < 0 &&
		(LibavoidRouting.jettyFor(before, true) != LibavoidRouting.jettyFor(after, true) ||
		LibavoidRouting.jettyFor(before, false) != LibavoidRouting.jettyFor(after, false)))
	{
		changed.push('jettySize');
	}

	if (model.isEdge(cell) && LibavoidRouting.edgeSpacingFor(before) !=
		LibavoidRouting.edgeSpacingFor(after))
	{
		changed.push('libavoidLanes');
	}

	return changed;
};

/**
 * Turn libavoid auto-routing OFF (libavoidRouting=0) on every visible edge
 * under parent that carries the flag, honoring the optional cell filter
 * (function(cell) -> boolean, e.g. an ELK run's selection-as-root component
 * scope; a filtered-out cell is skipped INCLUDING its subtree, matching the
 * adapter's cellFilter semantics). Called by layouts that stamp their own
 * edge routing (diagramly/ElkLayout.js wraps ElkLayout._applyResult):
 * leaving the flag enabled would let the next gesture re-route the
 * just-laid-out edges per-edge via libavoid — with the layout's stamped
 * exit/entry pins forcing fanned detours. Writes only where the flag is
 * currently '1', so converged childLayout re-runs stay empty edits, and
 * runs inside the caller's model edit (one undo reverts layout + flags).
 */
LibavoidRouting.releaseEdges = function(graph, parent, filter)
{
	var model = graph.getModel();
	var release = [];

	var collect = function(cell)
	{
		var n = model.getChildCount(cell);

		for (var i = 0; i < n; i++)
		{
			var child = model.getChildAt(cell, i);

			if (filter == null || filter(child))
			{
				if (model.isEdge(child) && model.isVisible(child) &&
					mxUtils.getValue(graph.getCellStyle(child),
						LibavoidRouting.STYLE, null) == '1')
				{
					release.push(child);
				}

				collect(child);
			}
		}
	};

	collect(parent);

	if (release.length > 0)
	{
		graph.setCellStyles(LibavoidRouting.STYLE, '0', release);
	}
};

/**
 * The edges the menu action should route: selected edges if any, else all edges.
 */
LibavoidRouting.getTargetEdges = function(graph)
{
	var model = graph.getModel();
	var out = [];

	if (!graph.isSelectionEmpty())
	{
		var sel = graph.getSelectionCells();

		for (var i = 0; i < sel.length; i++)
		{
			if (model.isEdge(sel[i]))
			{
				out.push(sel[i]);
			}
		}

		if (out.length > 0)
		{
			return out;
		}
	}

	for (var id in model.cells)
	{
		if (model.isEdge(model.cells[id]))
		{
			out.push(model.cells[id]);
		}
	}

	return out;
};

/**
 * A fixed connection point on one end of an edge (exitX/exitY for the source,
 * entryX/entryY for the target), as {x, y, dir}: proportional position in [0,1]
 * plus the ConnDirFlags approach direction inferred from which shape edge the
 * point sits on (AvoidRouting.constraintForPoint — it clamps to the pin's
 * [0,1] domain and derives the direction from the ORIGINAL values). Returns
 * null for a floating endpoint (no fixed point).
 */
LibavoidRouting.fixedConstraint = function(style, source)
{
	var fx = mxUtils.getValue(style, source ? 'exitX' : 'entryX', null);
	var fy = mxUtils.getValue(style, source ? 'exitY' : 'entryY', null);

	// exitPerimeter/entryPerimeter decide whether flips move the point on a
	// transformed terminal (AvoidRouting.shapePin).
	return (fx != null && fy != null) ?
		AvoidRouting.constraintForPoint(parseFloat(fx), parseFloat(fy),
			mxUtils.getValue(style, source ? 'exitPerimeter' : 'entryPerimeter', 1) != 0) : null;
};

/**
 * Allowed attach sides for one end of an edge per the legacy mxGraph
 * port-constraint styles — the terminal's `portConstraint` (rotated with the
 * shape when portConstraintRotation=1), else the edge's
 * `sourcePortConstraint`/`targetPortConstraint` — as AvoidRouting side
 * letters ('N'/'S'/'E'/'W') for computeRoutes' sourceSides/targetSides, or
 * null when the end is unconstrained. Resolved through
 * mxUtils.getPortConstraints, the exact semantics the orthogonal router
 * enforces on floating ends at render time, so the committed route and the
 * rendered attach agree. Takes parsed STYLE maps like fixedConstraint (the
 * function only reads .style, so plain wrappers suffice).
 */
LibavoidRouting.maskSides = function(edgeStyle, terminalStyle, source)
{
	if (edgeStyle == null || terminalStyle == null)
	{
		return null;
	}

	var mask = mxUtils.getPortConstraints({style: terminalStyle},
		{style: edgeStyle}, source, mxConstants.DIRECTION_MASK_NONE);

	if (mask == mxConstants.DIRECTION_MASK_NONE ||
		mask == mxConstants.DIRECTION_MASK_ALL)
	{
		return null;
	}

	var sides = [];

	if ((mask & mxConstants.DIRECTION_MASK_NORTH) != 0) sides.push('N');
	if ((mask & mxConstants.DIRECTION_MASK_SOUTH) != 0) sides.push('S');
	if ((mask & mxConstants.DIRECTION_MASK_WEST) != 0) sides.push('W');
	if ((mask & mxConstants.DIRECTION_MASK_EAST) != 0) sides.push('E');

	return (sides.length > 0) ? sides : null;
};

/**
 * The terminal's declared connection points for one end of an edge as routing
 * pin candidates [{x, y, dir}] for computeRoutes' sourcePoints/targetPoints,
 * or null when snapToPoint doesn't apply. Mirrors the render-time gate
 * (mxGraphView.updateFloatingTerminalPoint in grapheditor/Graph.js: the
 * terminal OR the edge carries snapToPoint=1) so the committed route attaches
 * where the floating end will snap at render time. The anchors come from
 * graph.getSnapConstraints (the connection points, or the points that a shape
 * had before it got new ones) for a shape created for the given
 * terminal style (stencil and shape constraints need a shape). A terminal the
 * view does not render (hidden, or inside a collapsed cell — isRendered) has
 * no snap, matching a render that draws nothing; one added in the same edit,
 * which has no view state yet when the auto-routing solves, does. Each
 * constraint's dx/dy offset (model px) is folded into the fraction over the
 * terminal's routing box (getAbsoluteModelBounds — the same frame the
 * obstacle box uses, incl. the derived hull of transparentBounds cells) and
 * the approach direction derives from the resulting point (constraintForPoint).
 * Only meaningful for FLOATING ends: the callers' precedence gives an
 * explicit exit/entry anchor the win, like the renderer.
 */
LibavoidRouting.snapPoints = function(graph, terminal, edgeStyle, terminalStyle)
{
	if (terminal == null || edgeStyle == null || terminalStyle == null)
	{
		return null;
	}

	if (mxUtils.getValue(terminalStyle, 'snapToPoint', '0') != '1' &&
		mxUtils.getValue(edgeStyle, 'snapToPoint', '0') != '1')
	{
		return null;
	}

	var b = LibavoidRouting.getAbsoluteModelBounds(graph, terminal);

	if (!LibavoidRouting.isRendered(graph, terminal) || b == null ||
		!(b.w > 0) || !(b.h > 0))
	{
		return null;
	}

	// The auto-routing solves before the view is revalidated (at BEFORE_UNDO),
	// when the view state can still hold the points and shape from before the
	// edit (eg. after Edit Style), so the constraints come from the given style
	// and a shape at the routing size. The rendered shape is copied if the
	// shape name is the same, as some shapes only declare their constraints
	// when painted (mxgraph.bpmn.shape).
	var view = graph.view.getState(terminal);
	var state = new mxCellState(graph.view, terminal, terminalStyle);
	// Constraints computed from the outline of the shape use the size of the
	// state (Graph.getOutlineConstraints)
	state.width = b.w * graph.view.scale;
	state.height = b.h * graph.view.scale;
	// The copy of the rendered shape has the styles from before the edit and
	// a new shape has none, but the points along the outline of the shape
	// depend on them (Graph.getOutlineConstraints), so the shape of an
	// outline perimeter is configured for the given style as the renderer
	// does after a change of the style. Its copy has the fields of the
	// rendered shape as its own, so that resetStyles restores the defaults of
	// the keys that the style does not have.
	var outline = graph.isOutlinePerimeter != null && graph.isOutlinePerimeter(state);
	state.shape = (view != null && view.shape != null && view.style != null &&
		view.style[mxConstants.STYLE_SHAPE] == terminalStyle[mxConstants.STYLE_SHAPE]) ?
		((outline) ? Object.assign(Object.create(Object.getPrototypeOf(view.shape)), view.shape) :
		Object.create(view.shape)) : graph.cellRenderer.createShape(state);

	if (state.shape != null)
	{
		if (outline)
		{
			state.shape.resetStyles();
			graph.cellRenderer.configureShape(state);
		}

		state.shape.direction = mxUtils.getValue(terminalStyle,
			mxConstants.STYLE_DIRECTION, mxConstants.DIRECTION_EAST);
		state.shape.bounds = new mxRectangle(0, 0, b.w, b.h);
		state.shape.scale = 1;
	}

	// The points that the renderer snaps to (Graph.getSnapConstraints, which an
	// older app.min.js does not have)
	var constraints = (graph.getSnapConstraints != null) ?
		graph.getSnapConstraints(state) : graph.getAllConnectionConstraints(state);

	if (constraints == null || constraints.length == 0)
	{
		return null;
	}

	// Points stay in the shape's own frame (the core maps them to where it
	// draws them); a pixel offset (dx/dy) scales by the bounds they are placed
	// in, which direction north/south turn by 90 degrees (shapePin).
	var f = AvoidRouting.shapeFrame(terminalStyle, state.shape != null && state.shape.stencil != null);
	var swap = f != null && (f.direction == 'north' || f.direction == 'south') &&
		(f.anchorPointDirection || !f.legacy);
	var fw = swap ? b.h : b.w;
	var fh = swap ? b.w : b.h;
	var points = [];

	for (var i = 0; i < constraints.length; i++)
	{
		var c = constraints[i];

		if (c == null || c.point == null)
		{
			continue;
		}

		var p = AvoidRouting.constraintForPoint(
			c.point.x + ((c.dx || 0) / fw),
			c.point.y + ((c.dy || 0) / fh), c.perimeter);

		if (p != null)
		{
			points.push(p);
		}
	}

	return (points.length > 0) ? points : null;
};

/**
 * Resolved jetty size for one end of an edge (the minimum length of the first/
 * last visible segment, model px) from the edge's parsed style. Same lookup as
 * mxEdgeStyle.getJettySize — sourceJettySize/targetJettySize over jettySize over
 * orthBuffer, with 'auto' derived from the end's arrow size — but returning a
 * number (the style map holds strings). Routed edges render via SegmentConnector
 * (orthogonalEdgeStyle + waypoints trips mxEdgeStyle.orthPointsFallback), which
 * has no jetty of its own, so the stub only exists if the ROUTE respects it.
 */
LibavoidRouting.jettyFor = function(style, source)
{
	var value = mxUtils.getValue(style, (source) ? mxConstants.STYLE_SOURCE_JETTY_SIZE :
		mxConstants.STYLE_TARGET_JETTY_SIZE, mxUtils.getValue(style,
			mxConstants.STYLE_JETTY_SIZE, mxEdgeStyle.orthBuffer));

	if (value == 'auto')
	{
		var type = mxUtils.getValue(style, (source) ? mxConstants.STYLE_STARTARROW :
			mxConstants.STYLE_ENDARROW, mxConstants.NONE);

		if (type != mxConstants.NONE)
		{
			var size = mxUtils.getNumber(style, (source) ? mxConstants.STYLE_STARTSIZE :
				mxConstants.STYLE_ENDSIZE, mxConstants.DEFAULT_MARKERSIZE);
			value = Math.max(2, Math.ceil((size + mxEdgeStyle.orthBuffer) /
				mxEdgeStyle.orthBuffer)) * mxEdgeStyle.orthBuffer;
		}
		else
		{
			value = 2 * mxEdgeStyle.orthBuffer;
		}
	}

	value = parseFloat(value);

	return (isNaN(value)) ? 0 : value;
};

/**
 * Clearance between the edge and the shapes (shapeBufferDistance, model px)
 * from the libavoidSpacing style of the edge, or null to use the clearance of
 * the routing run. Edges without the style route as before. The value is
 * limited to the range of the Spacing input of the Style tab (2 to 999), as
 * the style of a crafted diagram could set any number (eg. Infinity).
 */
LibavoidRouting.spacingFor = function(style)
{
	var value = parseFloat(mxUtils.getValue(style, 'libavoidSpacing', null));

	return (isFinite(value)) ? Math.min(999, Math.max(2, value)) : null;
};

/**
 * Distance between the lanes of auto-routed edges (the edgeSpacing of the
 * routing core, model px) for an edge with libavoidLanes=1, or null. The
 * lanes are off unless the style of the edge turns them on: without the key
 * an edge routes exactly as before the lanes, also next to edges in lanes
 * (routeEdgeSet). The distance is libavoidEdgeSpacing, else
 * defaultEdgeSpacing. A style without libavoidLanes whose libavoidEdgeSpacing
 * is a valid distance is in lanes too: the released 33.0.4 to 33.0.6 turned
 * the lanes on with the distance alone, and Fusion wrote
 * libavoidEdgeSpacing=14 into its new routed connectors, so the diagrams
 * saved by them keep their lanes; libavoidLanes=0 turns them off. Edges in
 * lanes that would lie on top of each other are solved together and nudged
 * apart by libavoid (computeRoutesIndependent, addLaneEdges). Positive finite
 * numbers only, at least 1 and at most 999 (AvoidRouting.maxEdgeSpacing), as
 * the style of a crafted diagram could set any number.
 */
LibavoidRouting.edgeSpacingFor = function(style)
{
	var lanes = mxUtils.getValue(style, 'libavoidLanes', null);
	var value = parseFloat(mxUtils.getValue(style, 'libavoidEdgeSpacing', null));
	var valid = isFinite(value) && value > 0;

	if (lanes != '1' && (lanes != null || !valid))
	{
		return null;
	}

	return (valid) ? Math.min(999, Math.max(1, value)) : LibavoidRouting.defaultEdgeSpacing;
};

/**
 * True if an edit of the given style keys changes the lane of the given edge
 * (laneStyles). With the style of the edge before the edit (previous, a
 * style string or null, see getStylesBefore): where its lane (edgeSpacingFor)
 * differs from the lane now, so libavoidLanes=0 on an edge without lanes
 * leaves it and its waypoints as they are. Without it (undefined: an edit
 * outside a transaction of the model, whose changes are gone): libavoidLanes
 * itself, the distance of an edge without libavoidLanes (it turns the lanes
 * on alone, see edgeSpacingFor) or the distance of an edge whose lanes are
 * on. The distance of an edge with libavoidLanes=0 does nothing either way.
 */
LibavoidRouting.isLaneInput = function(graph, edge, keys, previous)
{
	if (previous !== undefined)
	{
		var defaults = graph.stylesheet.getDefaultEdgeStyle();

		return LibavoidRouting.edgeSpacingFor(graph.stylesheet.getCellStyle(previous,
			defaults)) != LibavoidRouting.edgeSpacingFor(graph.stylesheet.getCellStyle(
			graph.getModel().getStyle(edge), defaults));
	}

	var style = graph.getCellStyle(edge);

	return mxUtils.indexOf(keys, 'libavoidLanes') >= 0 ||
		(mxUtils.indexOf(keys, 'libavoidEdgeSpacing') >= 0 &&
		mxUtils.getValue(style, 'libavoidLanes', null) == null) ||
		LibavoidRouting.edgeSpacingFor(style) != null;
};

/**
 * The styles of the given cells before the current transaction of the model,
 * by id: the replaced style of the first style change (mxStyleChange, whose
 * previous is the replaced style once executed) of each in the current edit,
 * null for no style. A cell whose style did not change in it has no entry.
 * Null outside a transaction, where the changes are no longer known.
 */
LibavoidRouting.getStylesBefore = function(model, cells)
{
	if (model.updateLevel == 0 || model.currentEdit == null)
	{
		return null;
	}

	var given = Object.create(null);
	var result = Object.create(null);
	var changes = model.currentEdit.changes;
	var i;

	for (i = 0; i < cells.length; i++)
	{
		if (cells[i] != null)
		{
			given[cells[i].getId()] = cells[i];
		}
	}

	for (i = 0; changes != null && i < changes.length; i++)
	{
		var change = changes[i];

		if (change instanceof mxStyleChange && change.cell != null)
		{
			var id = change.cell.getId();

			if (given[id] === change.cell && !(id in result))
			{
				result[id] = (change.previous != null) ? change.previous : null;
			}
		}
	}

	return result;
};

/**
 * Distance between the lanes (edgeSpacingFor) of an edge with libavoidLanes=1
 * and without libavoidEdgeSpacing, model px.
 */
LibavoidRouting.defaultEdgeSpacing = 14;

/**
 * Largest number of edges with lanes (edgeSpacingFor) that a re-route adds
 * (addLaneEdges): the lanes of a solve grow with the edges whose routes
 * overlap, and a solve grows with more than the square of its connectors.
 */
LibavoidRouting.maxLaneEdges = 50;

/**
 * Tolerance of the regions of the lanes that an edge leaves (collectLanesIn),
 * model px: the route as drawn is read back from the view (getLaneRegion),
 * whose scale and translate move it by a rounding error of the floating
 * point (a lane at x 286 at zoom 2.8 is read back as 285.99999999999994),
 * and the next lane lies exactly one distance away, so the inclusive test of
 * the regions would miss it. 1 px finds it, also where libavoid writes half
 * pixels; a lane up to 1 px further is solved again too, which keeps it
 * where it is (over-inclusion is harmless, see collectOverlappingEdges).
 */
LibavoidRouting.laneRegionTolerance = 1;

/**
 * Number of edges that the buckets of computeRoutes can always take from
 * other buckets (laneContext). Above it a bucket takes at most as many as it
 * has itself, and all buckets together at most as many as there are edges. At
 * a shape with many edges every bucket takes nearly all of them, so a crafted
 * diagram with many clearances (libavoidSpacing) solved all edges once per
 * clearance: 300 edges with 15 clearances took 53 s instead of 0.3 s (release
 * check of 33.0.4). Enough for 48 edges at one shape, the most in real
 * diagrams, with five clearances.
 */
LibavoidRouting.maxLaneContext = 200;

/**
 * True if the view renders the given cell (mxGraphView.validateCell): the cell
 * and its ancestors up to the view's root are visible and no ancestor below
 * that root is collapsed. Unlike a view state, this also holds for a cell
 * added in the current edit before the view is revalidated.
 */
LibavoidRouting.isRendered = function(graph, cell)
{
	var model = graph.getModel();
	var root = (graph.view.currentRoot != null) ? graph.view.currentRoot : model.getRoot();

	for (var c = cell; c != root; c = model.getParent(c))
	{
		if (c == null || !graph.isCellVisible(c) || (c != cell && graph.isCellCollapsed(c)))
		{
			return false;
		}
	}

	return graph.isCellVisible(root);
};

/**
 * True if an end of the edge with the given parsed style has jettySize=auto,
 * whose jetty depends on the arrow (jettyFor).
 */
LibavoidRouting.hasAutoJetty = function(style)
{
	var jetty = mxUtils.getValue(style, mxConstants.STYLE_JETTY_SIZE, null);

	return mxUtils.getValue(style, mxConstants.STYLE_SOURCE_JETTY_SIZE, jetty) == 'auto' ||
		mxUtils.getValue(style, mxConstants.STYLE_TARGET_JETTY_SIZE, jetty) == 'auto';
};

/**
 * Two waypoint lists equal? Treats null/empty as equal and compares rounded
 * coordinates (routeCells rounds its bends), so it matches when a re-route produces
 * the same geometry. Used to avoid recording no-op mxGeometryChanges.
 */
LibavoidRouting.samePoints = function(a, b)
{
	var an = (a != null) ? a.length : 0;
	var bn = (b != null) ? b.length : 0;

	if (an !== bn)
	{
		return false;
	}

	for (var i = 0; i < an; i++)
	{
		var p = a[i], q = b[i];

		if (p == null || q == null)
		{
			if (p !== q)
			{
				return false;
			}
		}
		else if (Math.round(p.x) !== Math.round(q.x) || Math.round(p.y) !== Math.round(q.y))
		{
			return false;
		}
	}

	return true;
};

/**
 * Collect, route, and write back: registers every vertex as an obstacle, routes
 * the given edge cells (those with both terminals on vertices), and writes the
 * bend points back parent-relative. Pure model mutations — the caller owns the
 * update (executeLayout for the menu, a plain beginUpdate for auto). When
 * setStyle is true, also forces orthogonalEdgeStyle (the menu converts edges);
 * auto-routing leaves the style alone (the flag already pairs with it).
 * The optional context edges are solved and written with the given ones (the
 * lanes next to them, see run), but keep their styles and the ends of their
 * routes (no resetRouteEnds, no style pass).
 *
 * @returns {boolean} whether any edge was routed.
 */
/**
 * The absolute-model free point of a DANGLING (unconnected) edge end, or null
 * when that end is connected to a terminal cell. Reads the edge geometry's
 * terminal point (parent-relative) and shifts it by the edge's absolute parent
 * offset — the same frame collectVertices and the committed waypoints use — so
 * the core can route an unconnected end to the exact point the drag preview
 * showed (computeRoutes' sourcePoint/targetPoint).
 */
LibavoidRouting.danglingPoint = function(graph, edge, source)
{
	var geo = graph.getCellGeometry(edge);
	var p = (geo != null) ? geo.getTerminalPoint(source) : null;

	if (p == null)
	{
		return null;
	}

	var off = LibavoidRouting.getAbsoluteParentOffset(graph, edge);

	return {x: p.x + off.x, y: p.y + off.y};
};

LibavoidRouting.routeCells = function(graph, Avoid, edgeCells, opts, setStyle, context)
{
	var model = graph.getModel();
	var vertices = LibavoidRouting.collectVertices(graph);
	var byId = Object.create(null);
	var hasContext = context != null && context.length > 0;
	var own = null;
	var added = null;
	var j;

	if (hasContext)
	{
		own = Object.create(null);
		added = Object.create(null);

		for (j = 0; j < edgeCells.length; j++)
		{
			if (edgeCells[j] != null)
			{
				own[edgeCells[j].getId()] = true;
			}
		}

		for (j = 0; j < context.length; j++)
		{
			if (context[j] != null && own[context[j].getId()] !== true)
			{
				added[context[j].getId()] = true;
			}
		}
	}

	// The context of the lanes (addLaneEdges) and the terminals that only it
	// needs are marked added and left out of the solve of the edges without
	// lanes (getPlainInput, routeEdgeSet)
	var edges = LibavoidRouting.createRouteEdges(graph, vertices,
		(hasContext) ? edgeCells.concat(context) : edgeCells, byId, null, added);

	if (edges.length == 0)
	{
		return false;
	}

	// facingSides without resetConnectionPoints, eg. in the live layout of
	// a layout container (see EditorUi.containerOneShotOptions), keeps the
	// fixed connection points that the user sets
	if (opts != null && (opts.resetConnectionPoints || opts.facingSides))
	{
		LibavoidRouting.resetRouteEnds(vertices, (own == null) ? edges : edges.filter(function(e)
		{
			return own[e.id] === true;
		}), opts.facingSides, !opts.resetConnectionPoints);
	}

	// Route via the configured strategy (independentRouting). Independent per-edge
	// solves route competing edges deterministically (no live-preview oscillation) at
	// the cost of edge-edge nudging; the multi-edge path nudges but is non-deterministic
	// for competing edges. Same strategy here as in the preview, so they match.
	var routes = null;

	try
	{
		routes = LibavoidRouting.routeEdgeSet(Avoid, vertices, edges, opts);
	}
	catch (e)
	{
		LibavoidRouting.disable(graph, e);

		return false;
	}

	var routedEdges = [];

	// libavoid waypoints are absolute; convert to each edge's parent frame.
	for (var id in routes)
	{
		var edge = byId[id];

		if (edge == null)
		{
			continue;
		}

		var wpsAbs = routes[id];
		var off = LibavoidRouting.getAbsoluteParentOffset(graph, edge);
		var pts = [];

		for (var k = 0; k < wpsAbs.length; k++)
		{
			pts.push(new mxPoint(wpsAbs[k].x - off.x, wpsAbs[k].y - off.y));
		}

		var newPoints = (pts.length > 0) ? pts : null;
		var geo = model.getGeometry(edge);

		// Skip the model write when the route is unchanged: setGeometry only
		// reference-compares, so a fresh clone would always record an
		// mxGeometryChange (undo noise, dirty flag, redundant collab deltas) even for
		// a byte-identical route — common because collectOverlappingEdges is
		// deliberately over-inclusive. Still track the edge (for the style pass below).
		if (geo == null || !LibavoidRouting.samePoints(geo.points, newPoints))
		{
			geo = (geo != null) ? geo.clone() : new mxGeometry();
			geo.points = newPoints;
			model.setGeometry(edge, geo);
		}

		routedEdges.push(edge);
	}

	// The context edges keep their styles
	var styled = (own == null) ? routedEdges : routedEdges.filter(function(edge)
	{
		return own[edge.getId()] === true;
	});

	if (styled.length > 0 && setStyle)
	{
		// Keep orthogonalEdgeStyle (libavoid is already orthogonal) so segments
		// stay draggable; leave endpoints floating — each route meets a shape at
		// a side midpoint, which is where a floating orthogonal endpoint connects.
		graph.setCellStyles(mxConstants.STYLE_EDGE, 'orthogonalEdgeStyle', styled);
		graph.setCellStyles(mxConstants.STYLE_CURVED, '0', styled);

		// One corner style for all routed edges (opts.corners of the tile
		// Connectors only of Arrange my diagram), else the corners stay
		if (opts != null && (opts.corners == 'rounded' || opts.corners == 'sharp'))
		{
			graph.setCellStyles(mxConstants.STYLE_ROUNDED,
				(opts.corners == 'rounded') ? '1' : '0', styled);
		}

		// The routes ignored the fixed connection points (see resetRouteEnds)
		if (opts != null && opts.resetConnectionPoints)
		{
			for (var i = 0; i < LibavoidRouting.connectionPointKeys.length; i++)
			{
				graph.setCellStyles(LibavoidRouting.connectionPointKeys[i], null, styled);
			}
		}
	}

	return routedEdges.length > 0;
};

/**
 * Style keys of the fixed connection points of an edge, which
 * resetConnectionPoints removes (own list, as this file may run on an older
 * app.min.js, see BalloonTreeLayout.connectionPointKeys).
 */
LibavoidRouting.connectionPointKeys = ['exitX', 'exitY', 'exitDx', 'exitDy',
	'exitPerimeter', 'entryX', 'entryY', 'entryDx', 'entryDy', 'entryPerimeter'];

/**
 * Lets the ends of the given routing input (see createRouteEdges) attach
 * anywhere instead of at their fixed connection points, which routeCells
 * then removes (resetConnectionPoints), or keeps the fixed connection points
 * if keepFixed is true. If facing is true then each end without a fixed
 * connection point attaches on the side of its shape that faces the other
 * end: the sides east and west if the gap between the boxes as drawn
 * (turned shapes, see AvoidRouting.obstacleBounds) is wider horizontally
 * than vertically, else south and north, so the ends no longer depend on
 * where the connectors attached before. An end that snaps to the connection points of its shape
 * (snapToPoint, sourcePoints and targetPoints), which the core prefers to
 * the sides, keeps only the points on that side as drawn (see
 * AvoidRouting.shapePin), or all of them if none is there, as the view
 * snaps the end to one of them. Ends of a port constraint keep their sides,
 * as do loops and dangling ends.
 */
LibavoidRouting.resetRouteEnds = function(vertices, edges, facing, keepFixed)
{
	var boxes = Object.create(null);
	var drawn = Object.create(null);
	var core = (typeof AvoidRouting !== 'undefined') ? AvoidRouting : {};
	var bits = {N: 1, S: 2, W: 4, E: 8};

	for (var i = 0; i < vertices.length; i++)
	{
		boxes[vertices[i].id] = vertices[i];
		drawn[vertices[i].id] = (typeof core.obstacleBounds === 'function') ?
			core.obstacleBounds(vertices[i]) : vertices[i];
	}

	// The snap points of an end on the given side of its shape as drawn
	var facingPoints = function(v, points, side)
	{
		if (points == null || typeof core.shapePin !== 'function')
		{
			return points;
		}

		var result = points.filter(function(p)
		{
			var pin = core.shapePin(v, p);

			return pin != null && pin.dir != null && (pin.dir & bits[side]) != 0;
		});

		return (result.length > 0) ? result : points;
	};

	for (var i = 0; i < edges.length; i++)
	{
		var e = edges[i];

		if (!keepFixed)
		{
			e.sourceConstraint = null;
			e.targetConstraint = null;
		}

		var s = (e.source != null) ? drawn[e.source] : null;
		var t = (e.target != null) ? drawn[e.target] : null;

		if (facing && s != null && t != null && e.source != e.target)
		{
			var dx = Math.max(t.x - (s.x + s.w), s.x - (t.x + t.w));
			var dy = Math.max(t.y - (s.y + s.h), s.y - (t.y + t.h));
			var horizontal = dx >= dy;
			var after = (horizontal) ? (t.x + t.w / 2 >= s.x + s.w / 2) :
				(t.y + t.h / 2 >= s.y + s.h / 2);
			var sourceSide = (horizontal) ? ((after) ? 'E' : 'W') : ((after) ? 'S' : 'N');
			var targetSide = (horizontal) ? ((after) ? 'W' : 'E') : ((after) ? 'N' : 'S');

			if (e.sourceSides == null && e.sourceConstraint == null)
			{
				e.sourceSides = [sourceSide];
				e.sourcePoints = facingPoints(boxes[e.source], e.sourcePoints, sourceSide);
			}

			if (e.targetSides == null && e.targetConstraint == null)
			{
				e.targetSides = [targetSide];
				e.targetPoints = facingPoints(boxes[e.target], e.targetPoints, targetSide);
			}
		}
	}
};

/**
 * Returns the routing input of the given edges (see routeCells) and adds the
 * edges to byId and their transparentBounds terminals to the given obstacles.
 * The optional offset function returns the offset of a moved cell, which
 * moves the free points of dangling ends and the added terminals (see
 * routeMovedEdges). The optional added map holds the ids of the edges that
 * only the lanes added to the solve (addLaneEdges): their input is marked
 * added, and so are the terminals that only they need (addTerminalVertex),
 * which keeps both out of the plain solve (getPlainInput).
 */
LibavoidRouting.createRouteEdges = function(graph, vertices, edgeCells, byId, offset, added)
{
	var model = graph.getModel();
	var edges = [];
	var seen = Object.create(null);
	var first = vertices.length;
	var i;

	for (i = 0; i < edgeCells.length; i++)
	{
		var c = edgeCells[i];

		if (c == null || !model.isEdge(c))
		{
			continue;
		}

		var s = model.getTerminal(c, true);
		var t = model.getTerminal(c, false);
		var sVertex = (s != null && model.isVertex(s));
		var tVertex = (t != null && model.isVertex(t));

		// A DANGLING end (no terminal vertex) routes to its free point, so a
		// committed edge with one unconnected end matches its drag preview
		// (previewRouteToPoint, the same descriptor).
		var sPoint = sVertex ? null : LibavoidRouting.danglingPoint(graph, c, true);
		var tPoint = tVertex ? null : LibavoidRouting.danglingPoint(graph, c, false);
		var o = (offset != null) ? offset(c) : null;

		if (o != null)
		{
			sPoint = (sPoint != null) ? {x: sPoint.x + o.x, y: sPoint.y + o.y} : null;
			tPoint = (tPoint != null) ? {x: tPoint.x + o.x, y: tPoint.y + o.y} : null;
		}

		// Need at least one real vertex end (like the preview, which routes from a
		// fixed shape); an edge dangling at BOTH ends is left alone.
		if ((sVertex || sPoint != null) && (tVertex || tPoint != null) &&
			(sVertex || tVertex))
		{
			// transparentBounds terminals are not in collectVertices —
			// register their derived hull so the core can route from/to them.
			var lane = added != null && added[c.getId()] === true;
			if (sVertex) { LibavoidRouting.addTerminalVertex(graph, vertices, seen, s, lane); }
			if (tVertex) { LibavoidRouting.addTerminalVertex(graph, vertices, seen, t, lane); }

			// getCellStyle (parses the cell's current style string), NOT
			// getCurrentCellStyle (the cached state style): on a fresh insert the
			// state hasn't re-validated yet, so its cached style is missing the
			// exitX/entryX that setConnectionConstraint just set. A dangling end
			// takes no constraint/pin/mask/jetty — it's a bare free point.
			var st = graph.getCellStyle(c);
			var desc = {id: c.getId(),
				source: sVertex ? s.getId() : null,
				target: tVertex ? t.getId() : null,
				sourcePoint: sPoint, targetPoint: tPoint,
				sourceConstraint: sVertex ? LibavoidRouting.fixedConstraint(st, true) : null,
				targetConstraint: tVertex ? LibavoidRouting.fixedConstraint(st, false) : null,
				sourcePoints: sVertex ? LibavoidRouting.snapPoints(graph, s, st, graph.getCellStyle(s)) : null,
				targetPoints: tVertex ? LibavoidRouting.snapPoints(graph, t, st, graph.getCellStyle(t)) : null,
				sourceSides: sVertex ? LibavoidRouting.maskSides(st, graph.getCellStyle(s), true) : null,
				targetSides: tVertex ? LibavoidRouting.maskSides(st, graph.getCellStyle(t), false) : null,
				sourceJetty: sVertex ? LibavoidRouting.jettyFor(st, true) : 0,
				targetJetty: tVertex ? LibavoidRouting.jettyFor(st, false) : 0,
				shapeBufferDistance: LibavoidRouting.spacingFor(st),
				edgeSpacing: LibavoidRouting.edgeSpacingFor(st)};

			if (lane)
			{
				desc.added = true;
			}

			edges.push(desc);
			byId[c.getId()] = c;
		}
	}

	// Added terminals of moved edges or terminals move with them
	for (i = first; offset != null && i < vertices.length; i++)
	{
		var to = offset(model.getCell(vertices[i].id));

		if (to != null)
		{
			vertices[i].x += to.x;
			vertices[i].y += to.y;
		}
	}

	LibavoidRouting.addRouteOrder(graph, edges, byId);

	return edges;
};

/**
 * Sets the age (order) of the given edge descriptors of computeRoutes, which
 * gives the sides of the lanes: the older ones lie left or above the younger
 * ones. The age is the order of the cells in the model (mxCellPath), and
 * edges that are not in the model (a preview) are younger than all others.
 * The same order in every solve, so that a lane keeps its side (Codex on
 * #2478: an order by the state in the view swapped the sides of an edge
 * once it was drawn). An approximation: Graph.insertBeforeSource puts a new
 * edge before its source, so the order is the age only among the edges of
 * one source, and a new edge drawn from a shape may lie left of an older
 * one. byId holds the cells of the descriptors by id. Nothing is set if no
 * descriptor is in a lane (edgeSpacing).
 */
LibavoidRouting.addRouteOrder = function(graph, edges, byId)
{
	var lanes = false;
	var i;

	for (i = 0; i < edges.length && !lanes; i++)
	{
		lanes = edges[i] != null && edges[i].edgeSpacing != null;
	}

	if (!lanes || byId == null)
	{
		return;
	}

	var list = [];

	for (i = 0; i < edges.length; i++)
	{
		var c = (edges[i] != null) ? byId[edges[i].id] : null;

		if (c != null)
		{
			list.push({desc: edges[i], fresh: !graph.getModel().contains(c),
				path: mxCellPath.create(c).split(mxCellPath.PATH_SEPARATOR)});
		}
	}

	list.sort(function(a, b)
	{
		return (a.fresh != b.fresh) ? (a.fresh ? 1 : -1) : mxCellPath.compare(a.path, b.path);
	});

	for (i = 0; i < list.length; i++)
	{
		list[i].desc.order = i;
	}
};

/**
 * Returns the auto-edges that the auto-routing re-routes after the given
 * vertices moved by the offsets of the given function, without changing the
 * model, eg. for the preview of a spring move (see routeMovedEdges): the
 * connected ones and those whose route overlaps the old or new box of a
 * vertex, like the re-route of a move (installAutoRouting). offset(cell)
 * returns the offset {x, y} in model units of the given moved cell or null.
 * edgeBounds is the optional result of getAutoEdgeBounds.
 */
LibavoidRouting.getMovedEdges = function(graph, cells, offset, edgeBounds)
{
	var model = graph.getModel();
	var map = Object.create(null);
	var regions = [];

	for (var i = 0; i < cells.length; i++)
	{
		if (model.isVertex(cells[i]))
		{
			var edges = model.getEdges(cells[i]);

			for (var j = 0; j < edges.length; j++)
			{
				if (LibavoidRouting.isAutoEdge(graph, edges[j]))
				{
					map[edges[j].getId()] = edges[j];
				}
			}

			var v = LibavoidRouting.getVertex(graph, cells[i]);
			var o = offset(cells[i]);

			if (v != null && o != null)
			{
				var nb = AvoidRouting.obstacleBounds(LibavoidRouting.moveVertex(v, o));
				var ob = AvoidRouting.obstacleBounds({x: v.x, y: v.y, w: v.w, h: v.h,
					frame: v.frame});
				var x = Math.min(ob.x, nb.x), y = Math.min(ob.y, nb.y);
				regions.push({x: x, y: y,
					width: Math.max(ob.x + ob.w, nb.x + nb.w) - x,
					height: Math.max(ob.y + ob.h, nb.y + nb.h) - y});
			}
		}
	}

	LibavoidRouting.collectOverlappingEdges(graph, regions, map, edgeBounds);
	var result = [];

	for (var id in map)
	{
		result.push(map[id]);
	}

	return result;
};

/**
 * Returns a copy of the given obstacle (see getVertex) and its label outside
 * the shape moved by the given offset.
 */
LibavoidRouting.moveVertex = function(vertex, offset)
{
	var result = LibavoidRouting.shiftVertex(vertex, offset.x, offset.y);

	if (vertex.label != null)
	{
		result.label = LibavoidRouting.shiftVertex(vertex.label, offset.x, offset.y);
	}

	return result;
};

/**
 * Returns the routes of the given auto-edges after the vertices moved by the
 * offsets of the given function (see getMovedEdges), without changing the
 * model, eg. for the preview of a spring move. vertices are the obstacles of
 * collectVertices before the move, ie. with the view states of the moved
 * cells at their positions in the model. The input is the same as in
 * routeCells after the move, so the commit routes the same. Returns the
 * absolute bends by edge ID.
 */
LibavoidRouting.routeMovedEdges = function(graph, Avoid, vertices, edgeCells, offset)
{
	var model = graph.getModel();
	var moved = [];

	for (var i = 0; i < vertices.length; i++)
	{
		var o = offset(model.getCell(vertices[i].id));
		moved.push((o != null) ? LibavoidRouting.moveVertex(vertices[i], o) : vertices[i]);
	}

	var byId = Object.create(null);
	var edges = LibavoidRouting.createRouteEdges(graph, moved, edgeCells, byId, offset);

	return (edges.length > 0) ? LibavoidRouting.routeEdgeSet(Avoid, moved, edges, null) :
		Object.create(null);
};

/**
 * Disables routing for the rest of the session after the solver threw, eg.
 * Aborted() from the routing module, which leaves the module unusable. All
 * entry points check window.Avoid, and __libavoidReady resolves null as for
 * a module that failed to load. The error is logged and fired as a
 * libavoidError event on the graph, which installAutoRouting shows to the
 * user, instead of being thrown from the running edit, where it would skip
 * the end of the edit (see solveReroute).
 */
LibavoidRouting.disable = function(graph, e)
{
	if (typeof window !== 'undefined')
	{
		window.Avoid = null;
		window.__libavoidReady = Promise.resolve(null);
	}

	if (typeof EditorUi !== 'undefined' && EditorUi.logError != null)
	{
		EditorUi.logError('Error in LibavoidRouting: ' + e.message, null, null, null, e);
	}

	graph.fireEvent(new mxEventObject('libavoidError', 'error', e));
};

/**
 * Every vertex as a libavoid obstacle, in absolute model coordinates.
 */
LibavoidRouting.collectVertices = function(graph)
{
	var model = graph.getModel();
	var framed = LibavoidRouting.createStyleFilter(graph, LibavoidRouting.frameStyles);
	var labelled = LibavoidRouting.createStyleFilter(graph, ['labelPerimeter']);
	var vertices = [];

	for (var id in model.cells)
	{
		var c = model.cells[id];

		if (c != null && model.isVertex(c))
		{
			// transparentBounds groups (Mermaid/PlantUML wrappers, layout
			// containers) are not general obstacles: their children are
			// obstacles individually and the padding band inside the hull
			// stays crossable. As a routed edge's TERMINAL the derived
			// hull is registered ad hoc — see addTerminalVertex.
			if (graph.isTransparentBounds(c))
			{
				continue;
			}

			// With its frame: the core routes around the drawn (rotated) box.
			var v = LibavoidRouting.getVertex(graph, c, framed, labelled);

			if (v != null && v.w > 0 && v.h > 0)
			{
				vertices.push(v);
			}
		}
	}

	return vertices;
};

/**
 * Registers a routed edge's transparentBounds terminal as an obstacle:
 * collectVertices skips these hulls (not general obstacles), but the core
 * resolves terminal boxes from the obstacle list by id — without an entry
 * the edge is silently dropped (bounds[id] == null in computeRoutes). The
 * derived hull is the box the view renders, so anchors, mask pins and jetty
 * stubs land where the user sees them; filterEnclosing never drops a routed
 * edge's own terminals, so for its own edge the hull always stays. No-op for
 * other cells; seen dedupes across calls (collectVertices never emits
 * transparentBounds entries, so only appended ids can repeat) and holds the
 * entry by id. A hull that only an edge of the lanes needs (lane: an edge
 * that addLaneEdges added to the solve) is marked added, so that the plain
 * solve leaves it out as it leaves out that edge (getPlainInput); a later
 * registration for an edge of the solve itself clears the mark. Each hull is
 * marked hull, so that the solve of the lanes leaves out those that no edge
 * in a lane ends at (routeEdgeSet).
 */
LibavoidRouting.addTerminalVertex = function(graph, vertices, seen, cell, lane)
{
	if (cell == null || !graph.getModel().isVertex(cell) ||
		!graph.isTransparentBounds(cell))
	{
		return;
	}

	var id = cell.getId();

	if (id in seen)
	{
		if (seen[id] != null && !lane)
		{
			delete seen[id].added;
		}

		return;
	}

	var b = LibavoidRouting.getAbsoluteModelBounds(graph, cell);
	seen[id] = null;

	if (b != null && b.w > 0 && b.h > 0)
	{
		seen[id] = {id: id, x: b.x, y: b.y, w: b.w, h: b.h, hull: true};

		if (lane)
		{
			seen[id].added = true;
		}

		vertices.push(seen[id]);
	}
};

/**
 * Absolute model-coordinate offset of a cell's parent chain. Geometry is stored
 * relative to the parent; for flat diagrams (parent = the default layer) this is
 * {0,0}, but a cell nested in a container needs its ancestors' origins summed
 * (getGeometryOrigin). An edge adds nothing: like the view, it places its
 * absolute children in its parent's frame (relative ones ride the route, see
 * isOnEdge). Stops at the layer. Ported from drawio-mcp.
 */
LibavoidRouting.getAbsoluteParentOffset = function(graph, cell)
{
	var model = graph.getModel();
	var x = 0, y = 0;
	var p = model.getParent(cell);

	while (p != null && (model.isVertex(p) || model.isEdge(p)))
	{
		var pg = model.isVertex(p) ? graph.getCellGeometry(p) : null;

		if (pg != null)
		{
			var o = LibavoidRouting.getGeometryOrigin(graph, p, pg);
			x += o.x;
			y += o.y;
		}

		p = model.getParent(p);
	}

	return {x: x, y: y};
};

/**
 * True when geometry geo positions cell RELATIVE to a vertex parent (a port):
 * geo.x/geo.y are fractions of the parent's size, not coordinates.
 */
LibavoidRouting.isRelativeToVertex = function(graph, cell, geo)
{
	var parent = graph.getModel().getParent(cell);

	return geo.relative && parent != null && graph.getModel().isVertex(parent);
};

/**
 * Where geometry geo puts cell in its parent's frame, as the view computes
 * the cell's origin (mxGraphView.updateCellState): geo.x/geo.y, or for a
 * relative child of a vertex the fraction of the parent's size the view
 * uses (its geometry, or the derived hull of a transparentBounds parent)
 * plus geo.offset.
 */
LibavoidRouting.getGeometryOrigin = function(graph, cell, geo)
{
	if (LibavoidRouting.isRelativeToVertex(graph, cell, geo))
	{
		var parent = graph.getModel().getParent(cell);
		var size = graph.isTransparentBounds(parent) ?
			graph.getTransparentBounds(parent) : graph.getCellGeometry(parent);
		var offset = (geo.offset != null) ? geo.offset : new mxPoint();

		return {x: geo.x * ((size != null) ? size.width : 0) + offset.x,
			y: geo.y * ((size != null) ? size.height : 0) + offset.y};
	}

	return {x: geo.x, y: geo.y};
};

/**
 * The box geometry geo gives cell in absolute model coordinates: its origin
 * (getGeometryOrigin) plus the parent chain's offset. Like
 * mxGraphView.updateVertexState, a relative child of a ROTATED vertex is
 * turned with it about the parent's centre (a port stays on its side); the
 * cell's own rotation is not applied (see getVertex).
 */
LibavoidRouting.getAbsoluteGeometryBounds = function(graph, cell, geo)
{
	var off = LibavoidRouting.getAbsoluteParentOffset(graph, cell);
	var o = LibavoidRouting.getGeometryOrigin(graph, cell, geo);
	var b = {x: o.x + off.x, y: o.y + off.y, w: geo.width, h: geo.height};

	if (LibavoidRouting.isRelativeToVertex(graph, cell, geo))
	{
		var parent = graph.getModel().getParent(cell);
		var alpha = mxUtils.toRadians(mxUtils.getNumber(graph.getCellStyle(parent),
			mxConstants.STYLE_ROTATION, 0));
		// A non-numeric rotation is none, as in AvoidRouting.shapeFrame.
		var pb = (alpha != 0 && isFinite(alpha)) ?
			LibavoidRouting.getAbsoluteModelBounds(graph, parent) : null;

		if (pb != null)
		{
			var ct = mxUtils.getRotatedPoint(new mxPoint(b.x + b.w / 2, b.y + b.h / 2),
				Math.cos(alpha), Math.sin(alpha), new mxPoint(pb.x + pb.w / 2, pb.y + pb.h / 2));
			b.x = ct.x - b.w / 2;
			b.y = ct.y - b.h / 2;
		}
	}

	return b;
};

/**
 * True when cell rides an edge: it or a vertex ancestor is a RELATIVE child
 * of an edge (an edge label). The view places such a cell along the edge's
 * drawn route (mxGraphView.getPoint), which the model does not give and the
 * routing itself changes.
 */
LibavoidRouting.isOnEdge = function(graph, cell)
{
	var model = graph.getModel();

	while (cell != null && model.isVertex(cell))
	{
		var geo = model.getGeometry(cell);
		var parent = model.getParent(cell);

		if (geo != null && geo.relative && model.isEdge(parent))
		{
			return true;
		}

		cell = parent;
	}

	return false;
};

/**
 * A vertex's bounds in absolute model coordinates (getAbsoluteGeometryBounds
 * of its geometry). For a transparentBounds cell the stored geometry is a
 * pinned origin by design ((0,0,0,0) for layout containers) — its routing box
 * is the DERIVED hull the view renders (children + padding,
 * Graph.getTransparentBounds, in the cell's local space), shifted by that
 * origin. null for a cell on an edge (isOnEdge): it moves with the route, so
 * it is no obstacle, and an edge connected to it is not routed. Ported from
 * drawio-mcp.
 */
LibavoidRouting.getAbsoluteModelBounds = function(graph, cell)
{
	var geo = graph.getCellGeometry(cell);

	if (geo == null || LibavoidRouting.isOnEdge(graph, cell))
	{
		return null;
	}

	if (graph.isTransparentBounds(cell))
	{
		var off = LibavoidRouting.getAbsoluteParentOffset(graph, cell);
		var local = graph.getTransparentBounds(cell);

		return (local == null) ? null : {x: geo.x + off.x + local.x,
			y: geo.y + off.y + local.y, w: local.width, h: local.height};
	}

	return LibavoidRouting.getAbsoluteGeometryBounds(graph, cell, geo);
};

/**
 * A vertex as the routing core takes it: getAbsoluteModelBounds (UNROTATED)
 * plus the transform its style applies to its connection points
 * (AvoidRouting.shapeFrame — rotation, direction, flips), from which the
 * core derives the drawn obstacle box and maps each end's constraint and
 * snap points. getCellStyle, not the cached state style, like routeCells: a
 * rotation just written may not be validated yet. framed is an optional
 * createStyleFilter of the frameStyles: the frame of a cell it returns false
 * for is null without resolving the style. labelled is an optional
 * createStyleFilter of labelPerimeter for the label in the same way. null
 * without bounds.
 */
LibavoidRouting.getVertex = function(graph, cell, framed, labelled)
{
	var v = LibavoidRouting.getAbsoluteModelBounds(graph, cell);

	if (v != null)
	{
		v.id = cell.getId();

		// A transparentBounds hull is a derived box, not a drawn shape.
		if (!graph.isTransparentBounds(cell))
		{
			var style = null;

			if (framed != null && !framed(cell))
			{
				v.frame = null;
			}
			else
			{
				var state = graph.view.getState(cell);
				style = graph.getCellStyle(cell);

				v.frame = AvoidRouting.shapeFrame(style,
					state != null && state.shape != null && state.shape.stencil != null);
			}

			var label = (labelled == null || labelled(cell)) ?
				LibavoidRouting.getOutsideLabel(graph, cell, v, style) : null;

			if (label != null)
			{
				v.label = label;
			}
		}
	}

	return v;
};

/**
 * The label of a vertex with labelPerimeter=1 that is placed outside the
 * shape on one side (mxGraphView.getLabelPerimeterSide), as the routing core
 * takes it (AvoidRouting.withOutsideLabels): {side, x, y, w, h} with side
 * 'N', 'S', 'E' or 'W' and the box in absolute model coordinates, placed
 * relative to the vertex bounds b (getAbsoluteModelBounds), which may be
 * newer than the painted label. null for other vertices. The side comes from
 * getCellStyle, not the cached state style, and the box is the painted label
 * only if its style and value are current: a parked solve runs before the
 * view is validated, eg. after a Position change, an edit of the label or an
 * insert (getLabelBox). style is the optional current style of the cell.
 */
LibavoidRouting.getOutsideLabel = function(graph, cell, b, style)
{
	style = (b != null && style == null) ? graph.getCellStyle(cell) : style;
	var side = (b != null) ? LibavoidRouting.getOutsideLabelSide(graph, cell, style) : null;

	if (side == null)
	{
		return null;
	}

	var view = graph.view;
	var state = view.getState(cell);
	var painted = LibavoidRouting.isPaintedLabel(graph, state, style);
	var box = null;

	if (painted && view.getLabelPerimeterSide(state) == side)
	{
		var bb = state.text.boundingBox;
		var s = view.scale;
		box = {x: b.x + (bb.x - state.x) / s, y: b.y + (bb.y - state.y) / s,
			w: bb.width / s, h: bb.height / s};
	}
	else
	{
		box = LibavoidRouting.getLabelBox(graph, cell, style, side, b,
			(painted || LibavoidRouting.isPaintedLabel(graph, state, style,
			LibavoidRouting.labelSizeStyles)) ? state : null);
	}

	if (box == null)
	{
		return null;
	}

	box.side = (side == mxConstants.DIRECTION_SOUTH) ? 'S' :
		((side == mxConstants.DIRECTION_NORTH) ? 'N' :
		((side == mxConstants.DIRECTION_EAST) ? 'E' : 'W'));

	return box;
};

/**
 * Style keys of a label outside the shape that change its size (see
 * getLabelBox).
 */
LibavoidRouting.labelSizeStyles = ['fontSize', 'fontFamily', 'fontStyle',
	'whiteSpace', 'html', 'labelWidth'];

/**
 * True if the given vertex has a label outside the shape that edges end at
 * (getOutsideLabelSide of its current style) or if its painted label is
 * such a label (mxGraphView.getLabelPerimeterSide).
 */
LibavoidRouting.hasOutsideLabel = function(graph, cell)
{
	return LibavoidRouting.getOutsideLabelSide(graph, cell, graph.getCellStyle(cell)) != null ||
		LibavoidRouting.getLabelPerimeterSide(graph.view, graph.view.getState(cell)) != null;
};

/**
 * True if the core supports labelPerimeter (mxGraphView.isLabelPerimeter and
 * getLabelPerimeterSide, since 32.5.6). extensions.min.js can run with the
 * app.min.js of an older release, eg. if a service worker installed right
 * after a release cached the previous app.min.js from the edge. Routing then
 * ignores outside labels, as that core paints them.
 */
LibavoidRouting.isLabelPerimeterSupported = function(view)
{
	return typeof view.isLabelPerimeter === 'function' &&
		typeof view.getLabelPerimeterSide === 'function';
};

/**
 * mxGraphView.getLabelPerimeterSide of the given state, or null if the core
 * does not support labelPerimeter (isLabelPerimeterSupported).
 */
LibavoidRouting.getLabelPerimeterSide = function(view, state)
{
	return LibavoidRouting.isLabelPerimeterSupported(view) ?
		view.getLabelPerimeterSide(state) : null;
};

/**
 * The side of the shape where the label of the given vertex with the given
 * style is placed outside the shape with labelPerimeter=1 (see
 * mxGraphView.isLabelPerimeter and getLabelPerimeterSide), or null if the
 * label is empty or not outside the shape on one side, or if the core does
 * not support labelPerimeter (isLabelPerimeterSupported).
 */
LibavoidRouting.getOutsideLabelSide = function(graph, cell, style)
{
	var view = graph.view;

	if (!LibavoidRouting.isLabelPerimeterSupported(view))
	{
		return null;
	}

	var value = graph.getLabel(cell);

	if (!view.isLabelPerimeter(new mxCellState(view, cell, style)) || value == null ||
		(!mxUtils.isNode(value) && value.length == 0))
	{
		return null;
	}

	var lp = mxUtils.getValue(style, mxConstants.STYLE_LABEL_POSITION, mxConstants.ALIGN_CENTER);
	var vlp = mxUtils.getValue(style, mxConstants.STYLE_VERTICAL_LABEL_POSITION, mxConstants.ALIGN_MIDDLE);

	if (lp == mxConstants.ALIGN_CENTER)
	{
		if (vlp == mxConstants.ALIGN_BOTTOM)
		{
			return mxConstants.DIRECTION_SOUTH;
		}
		else if (vlp == mxConstants.ALIGN_TOP)
		{
			return mxConstants.DIRECTION_NORTH;
		}
	}
	else if (vlp == mxConstants.ALIGN_MIDDLE)
	{
		if (lp == mxConstants.ALIGN_RIGHT)
		{
			return mxConstants.DIRECTION_EAST;
		}
		else if (lp == mxConstants.ALIGN_LEFT)
		{
			return mxConstants.DIRECTION_WEST;
		}
	}

	return null;
};

/**
 * True if the painted label of the given state has the value of its cell and
 * the given style for the given keys (default labelStyles and
 * labelBoxStyles). Measures a label that was painted but not measured yet.
 */
LibavoidRouting.isPaintedLabel = function(graph, state, style, keys)
{
	if (state == null || state.text == null)
	{
		return false;
	}

	if (state.text.invalidBoundingBox)
	{
		graph.view.updateBoundingBox(state);
	}

	if (state.text.boundingBox == null || state.style == null)
	{
		return false;
	}

	keys = (keys != null) ? keys : LibavoidRouting.labelStyles.concat(
		LibavoidRouting.labelBoxStyles);

	for (var i = 0; i < keys.length; i++)
	{
		if (state.style[keys[i]] != style[keys[i]])
		{
			return false;
		}
	}

	return state.text.value == graph.cellRenderer.getLabelValue(state);
};

/**
 * The box {x, y, w, h} of the label of a vertex with the given style placed
 * outside the vertex bounds b on the given side, in absolute model
 * coordinates, as the view and mxText place it: in the bounds of the vertex
 * moved to that side (mxGraphView.updateVertexLabelOffset), aligned with its
 * align, verticalAlign and spacing. The size is the one of the label of the
 * given state, or the size of the text of the cell if it is null. null if the
 * label is not outside the shape on that side.
 */
LibavoidRouting.getLabelBox = function(graph, cell, style, side, b, state)
{
	var lw = mxUtils.getValue(style, mxConstants.STYLE_LABEL_WIDTH, null);
	var align = mxUtils.getValue(style, mxConstants.STYLE_ALIGN, mxConstants.ALIGN_CENTER);
	var valign = mxUtils.getValue(style, mxConstants.STYLE_VERTICAL_ALIGN, mxConstants.ALIGN_MIDDLE);
	var spacing = mxUtils.getNumber(style, mxConstants.STYLE_SPACING, 2);
	var top = spacing + mxUtils.getNumber(style, mxConstants.STYLE_SPACING_TOP, 0);
	var bottom = spacing + mxUtils.getNumber(style, mxConstants.STYLE_SPACING_BOTTOM, 0);
	var left = spacing + mxUtils.getNumber(style, mxConstants.STYLE_SPACING_LEFT, 0);
	var right = spacing + mxUtils.getNumber(style, mxConstants.STYLE_SPACING_RIGHT, 0);
	var rw = (lw != null && side != mxConstants.DIRECTION_EAST) ? parseFloat(lw) : b.w;
	var w = 0;
	var h = 0;

	if (state != null)
	{
		w = state.text.boundingBox.width / graph.view.scale;
		h = state.text.boundingBox.height / graph.view.scale;
	}
	else
	{
		var value = graph.getLabel(cell);

		if (mxUtils.isNode(value))
		{
			value = value.outerHTML;
		}
		else if (mxUtils.getValue(style, 'html', '0') != '1')
		{
			value = mxUtils.htmlEntities(value, false).replace(/\n/g, '<br>');
		}

		// Sanitized in mxUtils.getSizeForString (see Graph.js)
		var size = mxUtils.getSizeForString(value,
			mxUtils.getValue(style, mxConstants.STYLE_FONTSIZE, mxConstants.DEFAULT_FONTSIZE),
			mxUtils.getValue(style, mxConstants.STYLE_FONTFAMILY, mxConstants.DEFAULT_FONTFAMILY),
			(mxUtils.getValue(style, mxConstants.STYLE_WHITE_SPACE, 'nowrap') == 'wrap') ?
				Math.max(1, rw - left - right) : null,
			mxUtils.getValue(style, mxConstants.STYLE_FONTSTYLE, 0));
		w = size.width;
		h = size.height;
	}

	// The bounds of the vertex on the side of the label
	var rx = b.x - (rw - b.w) * ((align == mxConstants.ALIGN_RIGHT) ? 1 :
		((align == mxConstants.ALIGN_CENTER) ? 0.5 : 0));
	var ry = b.y;

	if (side == mxConstants.DIRECTION_SOUTH)
	{
		ry = b.y + b.h;
	}
	else if (side == mxConstants.DIRECTION_NORTH)
	{
		ry = b.y - b.h;
	}
	else if (side == mxConstants.DIRECTION_EAST)
	{
		rx = b.x + b.w;
	}
	else
	{
		rx = b.x - rw;
	}

	var x = (align == mxConstants.ALIGN_LEFT) ? rx + left :
		((align == mxConstants.ALIGN_RIGHT) ? rx + rw - right - w :
		rx + (rw - w + left - right) / 2);
	var y = (valign == mxConstants.ALIGN_TOP) ? ry + top :
		((valign == mxConstants.ALIGN_BOTTOM) ? ry + b.h - bottom - h :
		ry + (b.h - h + top - bottom) / 2);

	return ((side == mxConstants.DIRECTION_SOUTH && y + h > b.y + b.h) ||
		(side == mxConstants.DIRECTION_NORTH && y < b.y) ||
		(side == mxConstants.DIRECTION_EAST && x + w > b.x + b.w) ||
		(side == mxConstants.DIRECTION_WEST && x < b.x)) ?
		{x: x, y: y, w: w, h: h} : null;
};

/**
 * Adds the boxes of the label outside the shape of the given vertex to the
 * given regions: the painted one and the one of its current style and
 * value (getOutsideLabel).
 */
LibavoidRouting.addOutsideLabelRegions = function(graph, cell, regions)
{
	var view = graph.view;
	var state = view.getState(cell);

	if (state != null && LibavoidRouting.getLabelPerimeterSide(view, state) != null)
	{
		var bb = state.text.boundingBox;
		var s = view.scale;
		regions.push({x: mxUtils.unscale(bb.x, s, view.translate.x),
			y: mxUtils.unscale(bb.y, s, view.translate.y),
			width: bb.width / s, height: bb.height / s});
	}

	var v = LibavoidRouting.getVertex(graph, cell);

	if (v != null && v.label != null)
	{
		regions.push({x: v.label.x, y: v.label.y, width: v.label.w, height: v.label.h});
	}
};

/**
 * The box a vertex occupies as drawn (its bounds rotated), in ABSOLUTE MODEL
 * coords: the obstacle the core routes around, and the area a changed shape
 * affects. null without bounds.
 */
LibavoidRouting.getAbsoluteObstacleBounds = function(graph, cell)
{
	return AvoidRouting.obstacleBounds(LibavoidRouting.getVertex(graph, cell));
};

/**
 * Where a connection point (a constraint in the shape's own frame, as from
 * AvoidRouting.constraintForPoint) is drawn, in ABSOLUTE MODEL coords — the
 * position the core pins the route to. null without bounds.
 */
LibavoidRouting.getAbsoluteAnchor = function(graph, cell, constraint)
{
	var v = LibavoidRouting.getVertex(graph, cell);

	if (v == null)
	{
		return null;
	}

	var b = AvoidRouting.obstacleBounds(v);
	var p = AvoidRouting.shapePin(v, constraint);

	return {x: b.x + p.x * b.w, y: b.y + p.y * b.h};
};

/**
 * The bounding box of an edge's route in ABSOLUTE MODEL coords — source + target
 * centres plus any waypoints. Used to detect auto-edges a moved shape overlaps.
 * Returns {x, y, width, height} (a coarse over-approximation; harmless since
 * re-routing is idempotent) or null if either terminal isn't a vertex.
 */
LibavoidRouting.edgeRouteBounds = function(graph, edge)
{
	var model = graph.getModel();
	var s = model.getTerminal(edge, true);
	var t = model.getTerminal(edge, false);
	var sVertex = (s != null && model.isVertex(s));
	var tVertex = (t != null && model.isVertex(t));

	// A dangling end contributes its free point (not a terminal centre) to the
	// route bbox, so a moved shape still detects the auto-edge it's connected to.
	// Need at least one vertex end.
	if (!sVertex && !tVertex)
	{
		return null;
	}

	var sb = sVertex ? LibavoidRouting.getAbsoluteModelBounds(graph, s) : null;
	var tb = tVertex ? LibavoidRouting.getAbsoluteModelBounds(graph, t) : null;
	var sPt = sVertex ? null : LibavoidRouting.danglingPoint(graph, edge, true);
	var tPt = tVertex ? null : LibavoidRouting.danglingPoint(graph, edge, false);

	if ((sVertex && sb == null) || (tVertex && tb == null) ||
		(sPt == null && !sVertex) || (tPt == null && !tVertex))
	{
		return null;
	}

	var scx = sVertex ? sb.x + sb.w / 2 : sPt.x, scy = sVertex ? sb.y + sb.h / 2 : sPt.y;
	var tcx = tVertex ? tb.x + tb.w / 2 : tPt.x, tcy = tVertex ? tb.y + tb.h / 2 : tPt.y;
	var minX = Math.min(scx, tcx), maxX = Math.max(scx, tcx);
	var minY = Math.min(scy, tcy), maxY = Math.max(scy, tcy);

	var geo = graph.getCellGeometry(edge);

	if (geo != null && geo.points != null)
	{
		var off = LibavoidRouting.getAbsoluteParentOffset(graph, edge);

		for (var k = 0; k < geo.points.length; k++)
		{
			if (geo.points[k] == null)
			{
				continue;
			}

			var px = geo.points[k].x + off.x, py = geo.points[k].y + off.y;
			minX = Math.min(minX, px); maxX = Math.max(maxX, px);
			minY = Math.min(minY, py); maxY = Math.max(maxY, py);
		}
	}

	return {x: minX, y: minY, width: maxX - minX, height: maxY - minY};
};

/**
 * The boxes that the routing core routes around for the given obstacles
 * (vertices of collectVertices or addTerminalVertex, absolute model coords):
 * a shape with its label outside (labelPerimeter=1) grown to the label, and
 * the label itself (AvoidRouting.withOutsideLabels); a turned shape as the
 * box it is drawn in (AvoidRouting.obstacleBounds). Boxes {x, y, w, h} for
 * isRouteClear.
 */
LibavoidRouting.getDrawnObstacles = function(vertices)
{
	var boxes = AvoidRouting.withOutsideLabels(vertices, []).vertices;
	var result = [];

	for (var i = 0; i < boxes.length; i++)
	{
		result.push(AvoidRouting.obstacleBounds(boxes[i]));
	}

	return result;
};

/**
 * True if the route of the edge, moved by dx, dy, keeps the routing gap (its
 * spacing, else shapeBufferDistance) to every one of the given obstacles
 * ({x, y, w, h}, absolute model coords, the drawn boxes of
 * getDrawnObstacles). The test of a rigid move, shared by the move preview
 * (solveMovePreview) and the drop (getRigidEdges): only a shape that did not
 * move can newly conflict with a route that moved along with both its ends.
 * The route is its bounding box (edgeRouteBounds): an over-approximation
 * that re-routes more often than needed, never less; an edge without route
 * bounds is never clear.
 */
LibavoidRouting.isRouteClear = function(graph, edge, dx, dy, obstacles)
{
	var bb = LibavoidRouting.edgeRouteBounds(graph, edge);

	if (bb == null)
	{
		return false;
	}

	var eb = LibavoidRouting.spacingFor(graph.getCellStyle(edge));
	eb = (eb != null) ? eb : LibavoidRouting.shapeBufferDistance;

	for (var i = 0; i < obstacles.length; i++)
	{
		var o = obstacles[i];

		if (bb.x + dx <= o.x + o.w + eb && o.x - eb <= bb.x + dx + bb.width &&
			bb.y + dy <= o.y + o.h + eb && o.y - eb <= bb.y + dy + bb.height)
		{
			return false;
		}
	}

	return true;
};

/**
 * The auto-edges of map that a move (CELLS_MOVED) carried along rigidly, the
 * same rule as the move preview (solveMovePreview): the edge and both its
 * terminals (vertices) moved by the one offset, as each of them or one of its
 * ancestors is among the moved cells, and the moved route keeps the routing
 * gap to every shape that stayed (isRouteClear). Their translated route is
 * what the preview showed, so they are removed from map and not routed again;
 * returns them by id, or null if there are none. Called after the move, so
 * the geometries in the model are already the moved ones. Cells not in the
 * model (the copies of a cloning move, added later) never count.
 */
LibavoidRouting.getRigidEdges = function(graph, cells, map)
{
	var model = graph.getModel();
	var ids = Object.create(null);
	var candidates = [];
	var id, i, s, t;

	for (i = 0; i < cells.length; i++)
	{
		if (cells[i] != null && model.contains(cells[i]))
		{
			ids[cells[i].getId()] = true;
		}
	}

	var isMoved = function(cell)
	{
		while (cell != null)
		{
			if (ids[cell.getId()])
			{
				return true;
			}

			cell = model.getParent(cell);
		}

		return false;
	};

	for (id in map)
	{
		s = model.getTerminal(map[id], true);
		t = model.getTerminal(map[id], false);

		if (s != null && t != null && model.isVertex(s) && model.isVertex(t) &&
			model.contains(map[id]) && isMoved(map[id]) && isMoved(s) && isMoved(t))
		{
			candidates.push(map[id]);
		}
	}

	if (candidates.length == 0)
	{
		return null;
	}

	// The obstacles of the solve (collectVertices plus the transparentBounds
	// terminals of the affected edges) that did not move.
	var vertices = LibavoidRouting.collectVertices(graph);
	var added = Object.create(null);
	var stationary = [];

	for (id in map)
	{
		LibavoidRouting.addTerminalVertex(graph, vertices, added,
			model.getTerminal(map[id], true));
		LibavoidRouting.addTerminalVertex(graph, vertices, added,
			model.getTerminal(map[id], false));
	}

	for (i = 0; i < vertices.length; i++)
	{
		var c = model.getCell(vertices[i].id);

		if (c == null || !isMoved(c))
		{
			stationary.push(vertices[i]);
		}
	}

	stationary = LibavoidRouting.getDrawnObstacles(stationary);
	var rigid = null;

	for (i = 0; i < candidates.length; i++)
	{
		if (LibavoidRouting.isRouteClear(graph, candidates[i], 0, 0, stationary))
		{
			id = candidates[i].getId();
			rigid = (rigid != null) ? rigid : Object.create(null);
			rigid[id] = candidates[i];
			delete map[id];
		}
	}

	return rigid;
};

// ── Live endpoint-drag preview (tier 2) ──────────────────────────────────────
// While the user drags an edge's source/target handle, route the dashed preview
// EXACTLY the way the drop commits. Wired from mxEdgeSegmentHandler.getPreviewPoints
// (orthogonal edges use that handler) and mxEdgeHandler.reset in
// grapheditor/Graph.js. Only for flagged edges with no manual waypoints; requires
// the WASM warm (window.Avoid) — synchronous, no async preview.
//
// The route is computed in ABSOLUTE MODEL coords over ALL model vertices
// (collectVertices, buffer 16) for a single connector
// fixedCellCenter -> (targetCellCenter when hovering a target, else cursor-model
// point), and bends are converted to control points via getAbsoluteParentOffset —
// byte-for-byte the same pipeline as routeCells/computeRoutes. When the cursor is
// over a valid target cell, the preview connector is identical to the one the
// commit builds (fixed center -> target center over the same obstacles + buffer),
// so the preview route == the committed route.
//
// Every frame is a fresh computeRoutes solve, which registers only the
// obstacles in a region around the ends (see Obstacle regions in
// docs/claude/libavoid-routing.md). A per-drag Router with all obstacles
// registered once was ~20x slower per frame in large diagrams: libavoid
// rebuilds the orthogonal visibility graph over all its obstacles whenever an
// end moves. The fixed end's parameters are kept on the handler for the drag
// (buildPreviewSession) and dropped in endPreview (mxEdgeHandler.reset).

// Min ms between preview re-solves (between them the last result is reused).
LibavoidRouting.previewThrottleMs = 30;

/**
 * Fresh obstacle-avoiding route between two cells — the SAME computeRoutes call the
 * commit (routeCells) makes, so a preview built from it is byte-identical to the
 * dropped route. Used while the dragged end hovers a target cell. Returns interior
 * bends in ABSOLUTE model coords.
 */
LibavoidRouting.previewRouteToCell = function(graph, Avoid, sourceCell, targetCell, srcConstr, dstConstr, srcJetty, dstJetty, srcSides, dstSides, srcPoints, dstPoints, spacing)
{
	if (sourceCell == null || targetCell == null || sourceCell == targetCell)
	{
		return [];
	}

	var vertices = LibavoidRouting.collectVertices(graph);
	var added = Object.create(null);

	// transparentBounds terminals are registered ad hoc, like the commit.
	LibavoidRouting.addTerminalVertex(graph, vertices, added, sourceCell);
	LibavoidRouting.addTerminalVertex(graph, vertices, added, targetCell);

	var routes = LibavoidRouting.computeRoutes(Avoid, vertices, [{
		id: 'preview', source: sourceCell.getId(), target: targetCell.getId(),
		sourceConstraint: srcConstr || null, targetConstraint: dstConstr || null,
		sourcePoints: srcPoints || null, targetPoints: dstPoints || null,
		sourceSides: srcSides || null, targetSides: dstSides || null,
		sourceJetty: srcJetty || 0, targetJetty: dstJetty || 0,
		shapeBufferDistance: (spacing != null) ? spacing : null
	}], null);

	return routes['preview'] || [];
};

/**
 * Fresh commit-parity solve from the fixed cell to a FREE POINT — used while
 * the cursor tracks over empty space (or a cell that is no target). Mirrors
 * routeCells' dangling-end descriptor exactly, so releasing the endpoint there
 * commits this route: the dragged end is a bare free point with no
 * constraint, pins, mask or jetty.
 */
LibavoidRouting.previewRouteToPoint = function(graph, Avoid, fixedCell, draggingSource, point, fixedConstr, fixedJetty, fixedSides, fixedPoints, spacing)
{
	if (fixedCell == null || point == null)
	{
		return [];
	}

	var vertices = LibavoidRouting.collectVertices(graph);

	// transparentBounds terminals are registered ad hoc, like the commit.
	LibavoidRouting.addTerminalVertex(graph, vertices, Object.create(null), fixedCell);

	var fixedId = fixedCell.getId();
	var edge = (draggingSource) ?
		{id: 'preview', source: null, target: fixedId,
			sourcePoint: {x: point.x, y: point.y}, targetPoint: null,
			sourceConstraint: null, targetConstraint: fixedConstr || null,
			sourcePoints: null, targetPoints: fixedPoints || null,
			sourceSides: null, targetSides: fixedSides || null,
			sourceJetty: 0, targetJetty: fixedJetty || 0} :
		{id: 'preview', source: fixedId, target: null,
			sourcePoint: null, targetPoint: {x: point.x, y: point.y},
			sourceConstraint: fixedConstr || null, targetConstraint: null,
			sourcePoints: fixedPoints || null, targetPoints: null,
			sourceSides: fixedSides || null, targetSides: null,
			sourceJetty: fixedJetty || 0, targetJetty: 0};
	edge.shapeBufferDistance = (spacing != null) ? spacing : null;

	var routes = LibavoidRouting.computeRoutes(Avoid, vertices, [edge], null);

	return routes['preview'] || [];
};

/**
 * @returns {Array.<mxPoint>|null} preview control points (parent-relative), or
 *          null to fall back to the handler's default preview.
 */
LibavoidRouting.previewEndpointDrag = function(handler, point)
{
	if (typeof window === 'undefined' || window.Avoid == null)
	{
		return null; // not warm: no live preview (commit-time routing still runs)
	}

	if (!(handler.isSource || handler.isTarget))
	{
		return null;
	}

	var graph = handler.graph;
	var edge = handler.state.cell;

	// isAutoEdge, not just the style flag: inside a live layout container the
	// commit is the container's layout re-run, not a libavoid route — reconnect
	// does not re-parent the edge, so the current parent chain decides.
	if (!LibavoidRouting.isAutoEdge(graph, edge))
	{
		return null;
	}

	// NOTE: do NOT bail when geo.points are present. We've already confirmed the
	// edge is flagged (above), and a manual waypoint edit CLEARS the flag
	// (mxEdgeHandler.changePoints) — so a flagged edge's geo.points are always
	// libavoid's own auto-routed bends, not user waypoints. Bailing here made the
	// endpoint-drag preview fall back to the default the moment an auto-edge had
	// any bend (e.g. after it routed around an obstacle, or after a shape move
	// committed a bent route), which read as "the preview stopped working".

	// Fixed terminal (the end NOT being dragged): its STATE gives the model cell,
	// and computeRoutes uses the cell's model-coord center — same as the commit.
	var source = handler.state.getVisibleTerminalState(true);
	var target = handler.state.getVisibleTerminalState(false);
	var fixedState = handler.isSource ? target : source;

	if (fixedState == null)
	{
		return null; // need a fixed shape to route from
	}

	var fixedCell = fixedState.cell;

	if (fixedCell == null || !graph.getModel().isVertex(fixedCell))
	{
		return null;
	}

	// Prospective target cell under the cursor, resolved by the base handler's
	// previous mouseMove (getPreviewTerminalState ran AFTER getPreviewPoints, so
	// marker/constraint state here reflects the prior frame — a one-frame lag the
	// throttle already tolerates). null over empty space.
	var targetCell = LibavoidRouting.getPreviewTargetCell(handler, fixedCell);

	// Skip self-loops (target resolves back to the fixed cell).
	if (targetCell != null && targetCell == fixedCell)
	{
		return null;
	}

	var sess = handler.__libavoidPreview;

	if (sess == null)
	{
		// Fixed end's connection constraint: dragging the SOURCE leaves the TARGET
		// fixed (entryX/entryY); dragging the TARGET leaves the SOURCE fixed
		// (exitX/exitY). fixedConstraint(style, source) reads exit* when source=true,
		// so pass handler.isTarget. Same source-selector for the fixed end's jetty,
		// its snapToPoint anchor set and its port-constraint mask (an explicit
		// anchor wins over both, like the commit).
		var fixedConstr = LibavoidRouting.fixedConstraint(handler.state.style, handler.isTarget);
		var fixedSides = (fixedConstr == null) ? LibavoidRouting.maskSides(
			handler.state.style, fixedState.style, handler.isTarget) : null;
		var fixedPoints = (fixedConstr == null) ? LibavoidRouting.snapPoints(
			graph, fixedCell, handler.state.style, fixedState.style) : null;
		sess = handler.__libavoidPreview = LibavoidRouting.buildPreviewSession(
			graph, fixedCell, fixedConstr,
			LibavoidRouting.jettyFor(handler.state.style, handler.isTarget),
			fixedSides, fixedPoints);

		if (sess != null)
		{
			// The edge's per-end jetty (stable for the drag) for the pinned path.
			sess.srcJetty = LibavoidRouting.jettyFor(handler.state.style, true);
			sess.dstJetty = LibavoidRouting.jettyFor(handler.state.style, false);
		}
	}

	if (sess == null)
	{
		return null;
	}

	// Does the dragged end snap to a FIXED connection point on the target? If so the
	// commit pins it (exitX/entryX) — preview to that anchor too, with a directed pin,
	// not the shape centre. The constraint must belong to the resolved target.
	var ch = (handler.getConstraintHandler != null) ? handler.getConstraintHandler() :
		handler.constraintHandler;
	var dragConstraint = null;

	if (targetCell != null && ch != null && ch.currentFocus != null &&
		ch.currentFocus.cell == targetCell && ch.currentConstraint != null &&
		ch.currentConstraint.point != null)
	{
		var cp = ch.currentConstraint.point;
		dragConstraint = AvoidRouting.constraintForPoint(cp.x, cp.y,
			ch.currentConstraint.perimeter);
	}

	// The dragged endpoint, in ABSOLUTE MODEL coords:
	//  - snapped to a target connection point => that anchor's model position (a pin
	//    is attached below so the route enters perpendicular, like the commit).
	//  - hovering a target cell (no snap)      => the target's model-coord center.
	//  - empty space (no target)               => the cursor point in model coords.
	var dragModel;

	if (targetCell != null)
	{
		var tb = LibavoidRouting.getAbsoluteModelBounds(graph, targetCell);

		if (tb == null)
		{
			return null;
		}

		// A snapped anchor where the (possibly rotated) target draws it.
		dragModel = (dragConstraint != null) ?
			LibavoidRouting.getAbsoluteAnchor(graph, targetCell, dragConstraint) :
			{x: tb.x + tb.w / 2, y: tb.y + tb.h / 2};
	}
	else
	{
		dragModel = LibavoidRouting.viewToModelPoint(graph, point);
	}

	// A snapToPoint anchor set or a port-constraint mask on the hovered target
	// (dragged end): route with the commit's candidate pins. An explicit anchor
	// snap wins over both (computeRoutes' makeEnd precedence).
	var dragSides = null;
	var dragPoints = null;

	if (targetCell != null && dragConstraint == null)
	{
		var dts = graph.view.getState(targetCell);
		var dtStyle = (dts != null) ? dts.style : graph.getCellStyle(targetCell);
		dragSides = LibavoidRouting.maskSides(handler.state.style, dtStyle,
			handler.isSource);
		dragPoints = LibavoidRouting.snapPoints(graph, targetCell,
			handler.state.style, dtStyle);
	}

	// Throttle: reuse the last result between re-solves (the dragged endpoint
	// itself is rendered by the handler, so only the bends lag, briefly). Re-solve
	// immediately when the dragged endpoint snaps to/from a target center, so the
	// commit-matching route appears the instant the cursor enters a shape. The
	// pinned flag is part of the key so float<->pin transitions always re-solve.
	// A resolved hover target routes to the cell (the commit's solve), anything
	// else to a free point (the commit's dangling solve). The target must be an
	// obstacle of the drag (buildPreviewSession) or a transparentBounds cell,
	// whose derived hull previewRouteToCell registers itself.
	var pinned = (targetCell != null && (sess.obstacles[targetCell.getId()] ||
		graph.isTransparentBounds(targetCell)));
	var now = Date.now();

	if (sess.lastResult !== undefined && (now - sess.lastT) < LibavoidRouting.previewThrottleMs &&
		sess.lastDragX === dragModel.x && sess.lastDragY === dragModel.y &&
		sess.lastPinned === pinned)
	{
		return sess.lastResult;
	}

	var Avoid = window.Avoid;
	var result = [];
	var off = LibavoidRouting.getAbsoluteParentOffset(graph, edge);

	// Keep the edge's source->target order (dragged end first when dragging the
	// source) so the preview control points line up with the committed geometry.
	var spacing = LibavoidRouting.spacingFor(graph.getCellStyle(edge));
	var bendsAbs = (!pinned) ?
		LibavoidRouting.previewRouteToPoint(graph, Avoid,
			fixedCell, handler.isSource, dragModel, sess.fixedConstr,
			sess.fixedJetty, sess.fixedSides, sess.fixedPoints, spacing) :
		((handler.isSource) ?
			LibavoidRouting.previewRouteToCell(graph, Avoid, targetCell, fixedCell,
				dragConstraint, sess.fixedConstr, sess.srcJetty, sess.dstJetty,
				dragSides, sess.fixedSides, dragPoints, sess.fixedPoints, spacing) :
			LibavoidRouting.previewRouteToCell(graph, Avoid, fixedCell, targetCell,
				sess.fixedConstr, dragConstraint, sess.srcJetty, sess.dstJetty,
				sess.fixedSides, dragSides, sess.fixedPoints, dragPoints, spacing));

	for (var bi = 0; bi < bendsAbs.length; bi++)
	{
		result.push(new mxPoint(bendsAbs[bi].x - off.x, bendsAbs[bi].y - off.y));
	}

	sess.lastT = now;
	sess.lastDragX = dragModel.x;
	sess.lastDragY = dragModel.y;
	sess.lastPinned = pinned;
	// A successful solve is authoritative even when its route is STRAIGHT: keep the
	// (possibly empty) bend list, never collapse it to null. Empty => "preview with no
	// waypoints" (a straight line, matching the commit, which writes geo.points=null).
	// null is reserved for the not-applicable/cold early-returns above — returning it
	// here would make getPreviewPoints fall back to the DEFAULT preview, which re-reads
	// the edge's stale committed geo.points (the old route's waypoint) and draws the
	// pre-drag detour instead of the straight route the drop will produce.
	sess.lastResult = result;

	return sess.lastResult;
};

/**
 * The prospective target vertex under the cursor during an endpoint drag, or null
 * over empty space. Reads the base mxEdgeHandler's resolved drag state:
 * constraintHandler.currentFocus with a SNAPPED currentConstraint (the drop
 * will pin to that anchor), else marker.validState (a floating target STATE —
 * the drop's actual connect decision). These are set by the prior mouseMove
 * (mxEdgeHandler.getPreviewTerminalState). A focus WITHOUT a snapped
 * constraint is not a target: the focused cell merely displays its
 * connection points and the release does not connect — e.g. hovering a
 * container's body focuses the container while the marker never validates
 * it, and the drop commits a dangling end at the cursor. The fixed cell is
 * excluded so a hover over the opposite terminal isn't treated as the target.
 */
LibavoidRouting.getPreviewTargetCell = function(handler, fixedCell)
{
	var ch = (handler.getConstraintHandler != null) ? handler.getConstraintHandler() :
		handler.constraintHandler;
	var state = null;

	if (ch != null && ch.currentFocus != null && ch.currentConstraint != null)
	{
		state = ch.currentFocus;
	}
	else if (handler.marker != null)
	{
		state = (handler.marker.validState != null) ? handler.marker.validState :
			((handler.marker.getValidState != null) ? handler.marker.getValidState() : null);
	}

	if (state == null || state.cell == null)
	{
		return null;
	}

	var model = handler.graph.getModel();

	return (model.isVertex(state.cell) && state.cell != fixedCell) ? state.cell : null;
};

/**
 * Convert a scaled-view point (the getPreviewPoints `point` arg) to ABSOLUTE
 * MODEL coords — mxEdgeHandler.convertPoint's scale/translate math WITHOUT its final
 * Math.round (intentional: sub-pixel cursor tracking; bends are rounded downstream).
 * Used only for the empty-space endpoint (no target cell), so the preview tracks the
 * cursor in model space.
 */
LibavoidRouting.viewToModelPoint = function(graph, point)
{
	var view = graph.getView();
	var scale = view.getScale();
	var tr = view.getTranslate();

	return {x: point.x / scale - tr.x, y: point.y / scale - tr.y};
};

/**
 * The per-drag state of a drag preview: the fixed end's parameters (stable for
 * the drag) and the ids of the drag's OBSTACLES, i.e. the cells a hovered target
 * routes to as a cell: every model vertex the commit registers (collectVertices),
 * minus the shapes enclosing the fixed terminal (computeRoutes drops the routed
 * terminals' containers via filterEnclosing). Collected once per drag, as the
 * model does not change during it. Returns null if the fixed cell has no bounds.
 */
LibavoidRouting.buildPreviewSession = function(graph, fixedCell, fixedConstraint, fixedJetty, fixedSides, fixedPoints)
{
	if (LibavoidRouting.getAbsoluteObstacleBounds(graph, fixedCell) == null)
	{
		return null;
	}

	var fixedId = fixedCell.getId();
	var vertices = LibavoidRouting.collectVertices(graph);

	// A transparentBounds fixed terminal is not in collectVertices — register
	// its derived hull like the commit (filterEnclosing keeps it: terminals are
	// never dropped).
	LibavoidRouting.addTerminalVertex(graph, vertices, Object.create(null), fixedCell);

	// Containment of the drawn (rotated) boxes, as the commit tests it
	// (computeRoutes' toWorldFrame).
	vertices = AvoidRouting.filterEnclosing(AvoidRouting.toWorldFrame(
		vertices, []).vertices, [{source: fixedId, target: fixedId}]);
	var obstacles = Object.create(null);

	for (var i = 0; i < vertices.length; i++)
	{
		obstacles[vertices[i].id] = true;
	}

	return {obstacles: obstacles, fixedConstr: fixedConstraint || null,
		fixedJetty: fixedJetty, fixedSides: fixedSides || null,
		fixedPoints: fixedPoints || null};
};

/**
 * Drops the per-drag preview state. Wired from mxEdgeHandler.reset (endpoint
 * drag), mxConnectionHandler.reset (new-edge drag) and the hover-icon shape
 * picker's preview.
 */
LibavoidRouting.endPreview = function(handler)
{
	if (handler != null)
	{
		handler.__libavoidPreview = null;
	}
};

/**
 * Live route for a NEW edge dragged from the connection handler (hover-icon blue
 * arrows). When the preview edge carries libavoidRouting=1 (libavoid is the
 * current edge style), routes it source-centre -> target-cell-centre (or cursor)
 * around obstacles — the same model-coord pipeline as the commit. Returns the
 * interior bend points in ABSOLUTE MODEL coords (mxPoint[]) or null. Keeps the
 * per-drag session (dropped in endPreview on mxConnectionHandler.reset).
 */
LibavoidRouting.connectionPreview = function(handler)
{
	if (typeof window === 'undefined' || window.Avoid == null)
	{
		return null;
	}

	var es = handler.edgeState;

	if (es == null || mxUtils.getValue(es.style, LibavoidRouting.STYLE, null) != '1')
	{
		return null;
	}

	var graph = handler.graph;
	var model = graph.getModel();
	var sourceState = handler.previous;

	if (sourceState == null || sourceState.cell == null || !model.isVertex(sourceState.cell))
	{
		return null;
	}

	var sess = handler.__libavoidPreview;

	if (sess == null)
	{
		// Source's fixed exit, if the drag started on a connection point
		// (handler.sourceConstraint; the commit pins it via setConnectionConstraint).
		// Usually null for a hover-icon drag => source floats to centre, like the commit.
		var srcConstr = null;

		if (handler.sourceConstraint != null && handler.sourceConstraint.point != null)
		{
			var sp = handler.sourceConstraint.point;
			srcConstr = AvoidRouting.constraintForPoint(sp.x, sp.y,
				handler.sourceConstraint.perimeter);
		}

		// The source's snapToPoint anchor set and port-constraint mask, unless
		// the drag started on an explicit anchor (which wins, like the commit).
		var srcSides = (srcConstr == null) ? LibavoidRouting.maskSides(
			es.style, sourceState.style, true) : null;
		var srcPoints = (srcConstr == null) ? LibavoidRouting.snapPoints(
			graph, sourceState.cell, es.style, sourceState.style) : null;

		sess = handler.__libavoidPreview = LibavoidRouting.buildPreviewSession(
			graph, sourceState.cell, srcConstr,
			LibavoidRouting.jettyFor(es.style, true), srcSides, srcPoints);

		if (sess != null)
		{
			// The preview edge's per-end jetty (stable for the drag) for the pinned path.
			sess.srcJetty = LibavoidRouting.jettyFor(es.style, true);
			sess.dstJetty = LibavoidRouting.jettyFor(es.style, false);
		}
	}

	if (sess == null)
	{
		return null;
	}

	var targetState = handler.currentState;
	var targetCell = (targetState != null && model.isVertex(targetState.cell)) ? targetState.cell : null;

	// The connect re-parents the edge under the terminals' nearest common
	// ancestor (mxGraphModel.maintainEdgeParent). If that leaves it inside a
	// live layout container, the childLayout owns its geometry (isAutoEdge is
	// false), so the CELLS_ADDED/CONNECT re-route never replaces the preview
	// bends that connect() bakes into geometry.points — and those are ABSOLUTE
	// coords, stale garbage in the container parent's frame (e.g. an edge from
	// a nested list to its outer list: common ancestor = the outer list, whose
	// nearest layout containers differ per end). No libavoid preview there —
	// the edge commits without waypoints, like any layout-owned edge. Drags
	// whose common ancestor is outside every layout container (edge lands in
	// the default parent or a plain group) keep the preview.
	if (targetCell != null)
	{
		var ca = model.getNearestCommonAncestor(sourceState.cell, targetCell);

		if (ca != null && ((model.isVertex(ca) &&
			graph.getCurrentCellStyle(ca)['childLayout'] != null) ||
			LibavoidRouting.layoutContainerOf(graph, ca) != null))
		{
			return null;
		}
	}

	// Dragged (dest) end snapped to a fixed connection point on the target? The
	// commit pins it (constraintHandler.currentConstraint, setConnectionConstraint) —
	// preview to that anchor with a directed pin, else to the shape centre.
	var ch = handler.constraintHandler;
	var dragConstraint = null;

	if (targetCell != null && ch != null && ch.currentFocus != null &&
		ch.currentFocus.cell == targetCell && ch.currentConstraint != null &&
		ch.currentConstraint.point != null)
	{
		var cp = ch.currentConstraint.point;
		dragConstraint = AvoidRouting.constraintForPoint(cp.x, cp.y,
			ch.currentConstraint.perimeter);
	}

	// Dragged (dest) endpoint in model coords: snapped anchor pos, else target centre
	// (matches the committed route), else the cursor point over empty space.
	var dragModel;

	if (targetCell != null)
	{
		var tb = LibavoidRouting.getAbsoluteModelBounds(graph, targetCell);

		if (tb == null)
		{
			return null;
		}

		// A snapped anchor where the (possibly rotated) target draws it.
		dragModel = (dragConstraint != null) ?
			LibavoidRouting.getAbsoluteAnchor(graph, targetCell, dragConstraint) :
			{x: tb.x + tb.w / 2, y: tb.y + tb.h / 2};
	}
	else if (handler.currentPoint != null)
	{
		dragModel = LibavoidRouting.viewToModelPoint(graph, handler.currentPoint);
	}
	else
	{
		return null;
	}

	// A snapToPoint anchor set or a port-constraint mask on the hovered target
	// routes through the fresh path with the commit's candidate pins (an
	// explicit anchor snap wins over both).
	var dragSides = null;
	var dragPoints = null;

	if (targetCell != null && dragConstraint == null)
	{
		var tgStyle = (targetState != null) ? targetState.style :
			graph.getCellStyle(targetCell);
		dragSides = LibavoidRouting.maskSides(es.style, tgStyle, false);
		dragPoints = LibavoidRouting.snapPoints(graph, targetCell, es.style, tgStyle);
	}

	// A resolved hover target routes to the cell (the commit's solve), anything
	// else to a free point (see previewEndpointDrag).
	var pinned = (targetCell != null && (sess.obstacles[targetCell.getId()] ||
		graph.isTransparentBounds(targetCell)));
	var now = Date.now();

	if (sess.lastResult !== undefined && (now - sess.lastT) < LibavoidRouting.previewThrottleMs &&
		sess.lastDragX === dragModel.x && sess.lastDragY === dragModel.y &&
		sess.lastPinned === pinned)
	{
		return sess.lastResult;
	}

	var Avoid = window.Avoid;
	var out = [];
	var spacing = LibavoidRouting.spacingFor(es.style);
	var bendsAbs = (pinned) ?
		LibavoidRouting.previewRouteToCell(graph, Avoid,
			sourceState.cell, targetCell, sess.fixedConstr, dragConstraint,
			sess.srcJetty, sess.dstJetty, sess.fixedSides, dragSides,
			sess.fixedPoints, dragPoints, spacing) :
		LibavoidRouting.previewRouteToPoint(graph, Avoid,
			sourceState.cell, false, dragModel, sess.fixedConstr,
			sess.fixedJetty, sess.fixedSides, sess.fixedPoints, spacing);

	for (var bi = 0; bi < bendsAbs.length; bi++)
	{
		out.push(new mxPoint(bendsAbs[bi].x, bendsAbs[bi].y));
	}

	sess.lastT = now;
	sess.lastDragX = dragModel.x;
	sess.lastDragY = dragModel.y;
	sess.lastPinned = pinned;
	sess.lastResult = (out.length > 0) ? out : null;

	return sess.lastResult;
};

/**
 * Apply the connection-handler preview route to handler.edgeState: store the
 * bends on the PREVIEW edge's geometry (so mxConnectionHandler.connect copies the
 * route onto the committed edge — it does setGeometry(edge, edgeState.cell.geometry)
 * after insert) AND re-run the edge style so the dashed preview renders orthogonally
 * routed via the connection handler's OWN waypoint machinery.
 *
 * The bends are fed in as handler.waypoints (in scaled-VIEW coords, the space
 * mxConnectionHandler uses): the base updateEdgeState then routes the preview
 * through them with orthogonalEdgeStyle — identical to user-added waypoints, so
 * the endpoint segments stay orthogonal (setting absolutePoints directly left
 * diagonal endpoints) — and mxConnectionHandler.connect bakes them into the
 * committed edge's geometry.points. Returns the waypoints (mxPoint[] in view
 * coords), or null for a straight route / unflagged edge / cold WASM.
 */
LibavoidRouting.connectionWaypoints = function(handler)
{
	var es = handler.edgeState;

	if (es == null || mxUtils.getValue(es.style, LibavoidRouting.STYLE, null) != '1')
	{
		return null;
	}

	var bends = LibavoidRouting.connectionPreview(handler); // absolute model coords

	if (bends == null || bends.length == 0)
	{
		return null;
	}

	var view = handler.graph.view;
	var scale = view.scale, tr = view.translate;
	var wp = [];

	for (var i = 0; i < bends.length; i++)
	{
		wp.push(new mxPoint((bends[i].x + tr.x) * scale, (bends[i].y + tr.y) * scale));
	}

	return wp;
};

/**
 * The parts of the shape-move preview that only depend on the model, which does
 * not change during a drag, collected once per drag instead of on every mouse
 * move (each one walks all cells): the moving vertices with their obstacle
 * bounds, their connected auto-edges, the route bounds of all auto-edges
 * (getAutoEdgeBounds) and the obstacles (collectVertices) with the indices of
 * the moving ones. Stored in handler.__libavoidMoveCache until the model changes
 * (eg. a remote change during the drag or the drop) or endMovePreview.
 */
LibavoidRouting.getMovePreviewCache = function(graph, handler)
{
	var cache = handler.__libavoidMoveCache;

	if (cache == null)
	{
		var model = graph.getModel();
		var moving = [];
		var connected = Object.create(null);
		var id, c, i;

		for (id in model.cells)
		{
			c = model.cells[id];

			if (c != null && model.isVertex(c) && handler.isCellMoving(c))
			{
				var conn = model.getEdges(c);

				for (i = 0; i < conn.length; i++)
				{
					if (LibavoidRouting.isAutoEdge(graph, conn[i]))
					{
						connected[conn[i].getId()] = conn[i];
					}
				}

				moving.push({cell: c, bounds: LibavoidRouting.getAbsoluteObstacleBounds(graph, c)});
			}
		}

		var vertices = LibavoidRouting.collectVertices(graph);
		var movingIndex = [];
		var stationary = [];

		for (i = 0; i < vertices.length; i++)
		{
			c = model.getCell(vertices[i].id);

			if (c != null && handler.isCellMoving(c))
			{
				movingIndex.push(i);
			}
			else
			{
				stationary.push(vertices[i]);
			}
		}

		// The stationary shapes as drawn (isRouteClear); the solve takes
		// vertices as they are.
		cache = {moving: moving, connected: connected,
			edgeBounds: LibavoidRouting.getAutoEdgeBounds(graph),
			lanes: LibavoidRouting.hasLaneEdges(graph),
			vertices: vertices, movingIndex: movingIndex,
			stationary: LibavoidRouting.getDrawnObstacles(stationary)};

		cache.listener = function()
		{
			model.removeListener(cache.listener);

			if (handler.__libavoidMoveCache === cache)
			{
				handler.__libavoidMoveCache = null;
			}
		};

		model.addListener(mxEvent.CHANGE, cache.listener);
		handler.__libavoidMoveCache = cache;
	}

	return cache;
};

/**
 * A copy of the given vertex (getVertex) moved by dx, dy.
 */
LibavoidRouting.shiftVertex = function(vertex, dx, dy)
{
	var copy = {};

	for (var key in vertex)
	{
		copy[key] = vertex[key];
	}

	copy.x += dx;
	copy.y += dy;

	return copy;
};

/**
 * One obstacle-avoiding solve for a shape-move preview at drag delta (mdx,mdy) in
 * MODEL coords: the affected edge set (connected auto-edges of the moving shapes PLUS
 * edges whose route a moving shape now overlaps) routed (via routeEdgeSet — the
 * configured strategy) with the moving shapes at their preview position. Returns
 * {routes:{edgeId->absolute bends}, byId:{edgeId->edge cell}} or null when there are
 * no routable edges. The SAME pipeline + strategy as the commit (onMoveResize/
 * routeCells), so the dropped route matches the preview (and with independent
 * per-edge routing it's deterministic, with no caching needed).
 *
 * Edges that move RIGIDLY with the drag (edge and both terminals in the moving
 * set — e.g. the whole container/selection dragged) are skipped: the base
 * preview has already translated their displayed route, which IS the correct
 * preview, and a fresh solve would visibly replace it for no reason. They are
 * re-routed only when their translated route could newly conflict with a
 * STATIONARY obstacle (buffer-inflated bbox test).
 */
LibavoidRouting.solveMovePreview = function(graph, handler, mdx, mdy)
{
	var model = graph.getModel();
	var cache = LibavoidRouting.getMovePreviewCache(graph, handler);
	var id, c, i;
	var map = Object.create(null);
	var regions = [];

	for (id in cache.connected)
	{
		map[id] = cache.connected[id];
	}

	for (i = 0; i < cache.moving.length; i++)
	{
		var mb = cache.moving[i].bounds;

		if (mb != null)
		{
			var nx = mb.x + mdx, ny = mb.y + mdy;
			var rx = Math.min(mb.x, nx), ry = Math.min(mb.y, ny);
			regions.push({x: rx, y: ry,
				width: Math.max(mb.x + mb.w, nx + mb.w) - rx,
				height: Math.max(mb.y + mb.h, ny + mb.h) - ry});
		}
	}

	LibavoidRouting.collectOverlappingEdges(graph, regions, map, cache.edgeBounds);

	var hasEdges = false;

	for (id in map)
	{
		hasEdges = true;
		break;
	}

	if (!hasEdges)
	{
		return null;
	}

	// Obstacles: the SAME collection as the commit (collectVertices, incl. its
	// transparentBounds skip), moving ones at their preview position (model
	// bounds + the drag delta in model coords). Stationary ones are kept aside
	// for the rigid-translation test below. The cached obstacles are copied
	// before the moving ones are shifted.
	var vertices = cache.vertices.slice();
	var stationary = cache.stationary;

	for (i = 0; i < cache.movingIndex.length; i++)
	{
		vertices[cache.movingIndex[i]] = LibavoidRouting.shiftVertex(
			vertices[cache.movingIndex[i]], mdx, mdy);
	}

	// transparentBounds terminals of the affected edges are registered ad hoc,
	// like the commit — and shifted below, so a moving container hull rides
	// the drag like any obstacle. Those that only the context of the lanes
	// needs (lane) are marked added, as in the commit (createRouteEdges).
	var seen = Object.create(null);

	function addTerminals(cells, lane)
	{
		var first = vertices.length;

		for (var j = 0; j < cells.length; j++)
		{
			LibavoidRouting.addTerminalVertex(graph, vertices, seen,
				model.getTerminal(cells[j], true), lane);
			LibavoidRouting.addTerminalVertex(graph, vertices, seen,
				model.getTerminal(cells[j], false), lane);
		}

		for (j = first; j < vertices.length; j++)
		{
			var tc = model.getCell(vertices[j].id);

			if (tc != null && handler.isCellMoving(tc))
			{
				vertices[j].x += mdx;
				vertices[j].y += mdy;
			}
			else
			{
				stationary = (stationary === cache.stationary) ?
					stationary.slice() : stationary;
				stationary.push(vertices[j]);
			}
		}
	}

	var affected = [];

	for (id in map)
	{
		affected.push(map[id]);
	}

	addTerminals(affected);

	// Rigid move (edge + both terminals share the one drag delta): the base
	// preview's translation of the displayed route is already correct — skip
	// the re-solve unless the translated route lands within buffer distance
	// of a stationary obstacle (only those can newly conflict; everything
	// moving keeps its relative geometry). Only applies with two vertex ends;
	// a dangling end's free point stays put, so always re-solve those.
	// The drop keeps the same edges (getRigidEdges in onMoveResize).
	var rigid = Object.create(null);
	var given = [];

	for (id in map)
	{
		c = map[id];
		var rs = model.getTerminal(c, true);
		var rt = model.getTerminal(c, false);

		if (rs != null && rt != null && model.isVertex(rs) && model.isVertex(rt) &&
			handler.isCellMoving(c) && handler.isCellMoving(rs) && handler.isCellMoving(rt) &&
			LibavoidRouting.isRouteClear(graph, c, mdx, mdy, stationary))
		{
			rigid[id] = c;
		}
		else
		{
			given.push(c);
		}
	}

	// The edges in lanes next to them are solved with them as at the drop
	// (addLaneEdges in solveReroute), else a lane is previewed on another
	// line than it lands on
	var laneAdded = null;

	if (cache.lanes && given.length > 0)
	{
		var lanes = LibavoidRouting.addLaneEdges(graph, given, rigid, cache.edgeBounds);

		for (i = given.length; i < lanes.length; i++)
		{
			map[lanes[i].getId()] = lanes[i];
			laneAdded = (laneAdded != null) ? laneAdded : Object.create(null);
			laneAdded[lanes[i].getId()] = true;
		}

		addTerminals(lanes.slice(given.length), true);
	}

	var edgeArray = [];
	var byId = Object.create(null);

	for (id in map)
	{
		c = map[id];
		var s = model.getTerminal(c, true);
		var t = model.getTerminal(c, false);
		var sVertex = (s != null && model.isVertex(s));
		var tVertex = (t != null && model.isVertex(t));

		// A dangling end re-routes to its (stationary) free point when the
		// connected shape moves — same as routeCells. Need one vertex end.
		var sPoint = sVertex ? null : LibavoidRouting.danglingPoint(graph, c, true);
		var tPoint = tVertex ? null : LibavoidRouting.danglingPoint(graph, c, false);

		// The free point rides the drag when the edge itself moves, as the
		// commit translates the edge geometry including its terminal points
		if (handler.isCellMoving(c))
		{
			if (sPoint != null)
			{
				sPoint.x += mdx;
				sPoint.y += mdy;
			}

			if (tPoint != null)
			{
				tPoint.x += mdx;
				tPoint.y += mdy;
			}
		}

		if (!((sVertex || sPoint != null) && (tVertex || tPoint != null) &&
			(sVertex || tVertex)))
		{
			continue;
		}

		// Rigid (see above): the base preview moves it
		if (rigid[id] != null)
		{
			continue;
		}

		var est = graph.getCellStyle(c);
		edgeArray.push({id: c.getId(),
			source: sVertex ? s.getId() : null,
			target: tVertex ? t.getId() : null,
			sourcePoint: sPoint, targetPoint: tPoint,
			sourceConstraint: sVertex ? LibavoidRouting.fixedConstraint(est, true) : null,
			targetConstraint: tVertex ? LibavoidRouting.fixedConstraint(est, false) : null,
			sourcePoints: sVertex ? LibavoidRouting.snapPoints(graph, s, est, graph.getCellStyle(s)) : null,
			targetPoints: tVertex ? LibavoidRouting.snapPoints(graph, t, est, graph.getCellStyle(t)) : null,
			sourceSides: sVertex ? LibavoidRouting.maskSides(est, graph.getCellStyle(s), true) : null,
			targetSides: tVertex ? LibavoidRouting.maskSides(est, graph.getCellStyle(t), false) : null,
			sourceJetty: sVertex ? LibavoidRouting.jettyFor(est, true) : 0,
			targetJetty: tVertex ? LibavoidRouting.jettyFor(est, false) : 0,
			shapeBufferDistance: LibavoidRouting.spacingFor(est),
			edgeSpacing: LibavoidRouting.edgeSpacingFor(est),
			added: laneAdded != null && laneAdded[c.getId()] === true});
		byId[c.getId()] = c;
	}

	if (edgeArray.length == 0)
	{
		return null;
	}

	LibavoidRouting.addRouteOrder(graph, edgeArray, byId);

	return {routes: LibavoidRouting.routeEdgeSet(window.Avoid, vertices, edgeArray, null), byId: byId};
};

/**
 * Live preview while DRAGGING a shape (mxGraphHandler): re-route the affected
 * libavoidRouting=1 edges around obstacles at the shape's CURRENT preview position,
 * transiently (edge STATES only — the model is untouched and reverts on cancel; the
 * real CELLS_MOVED re-route commits the final geometry on drop).
 *
 * Routes come from solveMovePreview via routeEdgeSet (the configured strategy):
 * independent per-edge routing is deterministic and matches the commit exactly (no
 * flicker); the multi-edge default nudges but can oscillate for competing edges.
 * Either way the preview and commit use the same strategy, so no caching is needed.
 * Wired from an mxGraphHandler.updateLivePreview override (Graph.js), after the base
 * has translated the moving cell states.
 *
 * @param {mxGraphHandler} handler
 * @param {number} dx,dy  drag delta in SCALED-VIEW px (model delta = d/scale).
 */
LibavoidRouting.livePreviewMove = function(handler, dx, dy)
{
	if (typeof window === 'undefined' || window.Avoid == null)
	{
		return;
	}

	var graph = handler.graph;
	var model = graph.getModel();
	var view = graph.view;
	var mdx = dx / view.scale, mdy = dy / view.scale;
	var id;

	// Clone drags leave the originals in place (the preview moves the handler
	// borders only), so there is nothing to re-route — the clone's edges are
	// routed by the CELLS_MOVED commit on drop. The empty route set drops
	// every touched edge from the affected set below, so edges routed before
	// a mid-drag switch to cloning revert to their model route.
	var fr = (handler.cloning) ? null :
		LibavoidRouting.solveMovePreview(graph, handler, mdx, mdy);
	var routes = (fr != null) ? fr.routes : Object.create(null);
	var byId = (fr != null) ? fr.byId : Object.create(null);

	// Transient-state lifecycle: every edge state this preview mutates is
	// recorded on the handler until the drag ends (endMovePreview, wired from
	// mxGraphHandler.reset, restores them all). An edge that leaves the
	// affected set mid-drag (the drag moved off its corridor) is restored
	// HERE: its state keeps the last transient route (invalid == false, model
	// untouched), and neither the base preview nor a later validate would
	// ever repaint it — the ghost route would survive the drop and be
	// un-undoable. Edges that are themselves moving are left to the base
	// preview (it re-derives their states every frame; invalidating them here
	// would flash them at the model position for a frame).
	var touched = handler.__libavoidMoveTouched;

	if (touched == null)
	{
		touched = handler.__libavoidMoveTouched = Object.create(null);
	}

	var stale = false;

	for (id in touched)
	{
		if (routes[id] == null && !handler.isCellMoving(touched[id]))
		{
			view.invalidate(touched[id]);
			delete touched[id];
			stale = true;
		}
	}

	if (stale)
	{
		view.validate();
	}

	if (fr == null)
	{
		return;
	}

	// mxGraphHandler.updateLivePreview translates the moving cell STATES (state.x +=
	// dx) but RESETS them at its end (resetPreviewStates), so by the time this runs
	// the moving terminals are back at their original positions. Re-apply the drag
	// offset to those states while we re-route: otherwise updatePoints derives the
	// segment directions from the ORIGINAL terminal position while the endpoint sits
	// at the moved one, skewing the preview route. Restored in the finally so the
	// post-condition (states reset, DOM moved) matches the base.
	var movedStates = [];
	var moving = LibavoidRouting.getMovePreviewCache(graph, handler).moving;

	for (var i = 0; i < moving.length; i++)
	{
		var vst = view.getState(moving[i].cell);

		if (vst != null)
		{
			vst.x += dx;
			vst.y += dy;
			movedStates.push(vst);
		}
	}

	try
	{
		// Apply each route to the edge STATE (transient) and redraw. updatePoints
		// feeds the bends through the edge style so endpoints stay orthogonal; the
		// moved terminal states give the preview endpoints.
		for (id in routes)
		{
			var edge = byId[id];
			var state = view.getState(edge);

			if (state == null)
			{
				continue;
			}

			var wpsAbs = routes[id];
			var off = LibavoidRouting.getAbsoluteParentOffset(graph, edge);
			var pts = [];

			for (var k = 0; k < wpsAbs.length; k++)
			{
				pts.push(new mxPoint(wpsAbs[k].x - off.x, wpsAbs[k].y - off.y));
			}

			var src = state.getVisibleTerminalState(true);
			var trg = state.getVisibleTerminalState(false);

			// Replicate mxGraphView.updateEdgeState exactly (with the libavoid bends
			// as the control points). updateFixedTerminalPoints FIRST is essential:
			// it resets the floating endpoints to null (and sets fixed exit/entry),
			// so updateFloatingTerminalPoints then recomputes them toward the NEW
			// route. Without it the base's default-route endpoints survive (non-null
			// => updateFloatingTerminalPoints skips them) and the bends meet the
			// shape on the wrong side — the preview skews while the dropped route,
			// which goes through the full updateEdgeState, is correct.
			view.updateFixedTerminalPoints(state, src, trg);

			// A dangling terminal point of a moving edge rides the drag like
			// in the base preview: updateFixedTerminalPoints reads it from
			// the model geometry, which only translates when the drop commits
			if (handler.isCellMoving(edge) && state.absolutePoints != null)
			{
				if (src == null && state.absolutePoints[0] != null)
				{
					var p0 = state.absolutePoints[0];
					state.setAbsoluteTerminalPoint(
						new mxPoint(p0.x + dx, p0.y + dy), true);
				}

				var pn = state.absolutePoints[state.absolutePoints.length - 1];

				if (trg == null && pn != null)
				{
					state.setAbsoluteTerminalPoint(
						new mxPoint(pn.x + dx, pn.y + dy), false);
				}
			}

			view.updatePoints(state, pts, src, trg);
			view.updateFloatingTerminalPoints(state, src, trg);
			view.updateEdgeBounds(state);
			view.updateEdgeLabelOffset(state);

			// Refresh the line-jump cache from the new absolutePoints. A jumpStyle edge
			// renders from state.routedPoints (the cache updateLineJumps builds during
			// validate), NOT directly from absolutePoints — so without this the redraw
			// repaints the stale (base) route and the live preview appears to do nothing.
			if (typeof view.updateLineJumps === 'function')
			{
				view.updateLineJumps(state);
			}

			state.invalid = false;
			graph.cellRenderer.redraw(state, true);
			touched[id] = edge;

			// Repositions the edge's child labels: their states derive from the
			// parent edge state only at validation time, which the transient
			// preview bypasses (and the base preview never re-validates edges
			// that are merely crossed by the drag), so they would keep painting
			// on the old route. The restore paths need no equivalent —
			// invalidate recurses into the children.
			var childCount = model.getChildCount(edge);

			for (var j = 0; j < childCount; j++)
			{
				var childState = view.getState(model.getChildAt(edge, j));

				if (childState != null)
				{
					view.updateCellState(childState);
					childState.invalid = false;
					graph.cellRenderer.redraw(childState, true);
				}
			}
		}
	}
	finally
	{
		for (var m = 0; m < movedStates.length; m++)
		{
			movedStates[m].x -= dx;
			movedStates[m].y -= dy;
		}
	}
};

/**
 * End-of-drag cleanup for the shape-move preview: restore every edge state
 * livePreviewMove mutated during the drag. Wired from mxGraphHandler.reset
 * (grapheditor/Graph.js), which runs on BOTH drop (after moveCells committed —
 * the model already carries any re-routes, so re-deriving shows them) and
 * cancel/escape. Without this, an edge whose commit ends up writing nothing
 * (the drag crossed it and moved on, so the re-route equals the stored route
 * and samePoints skips the write) keeps the transient preview route on
 * screen: a ghost that is not in the model, survives the drop, and cannot be
 * undone.
 */
LibavoidRouting.endMovePreview = function(handler)
{
	var cache = (handler != null) ? handler.__libavoidMoveCache : null;

	if (cache != null)
	{
		handler.graph.getModel().removeListener(cache.listener);
		handler.__libavoidMoveCache = null;
	}

	var touched = (handler != null) ? handler.__libavoidMoveTouched : null;

	if (touched == null)
	{
		return;
	}

	handler.__libavoidMoveTouched = null;

	var view = handler.graph.view;
	var any = false;

	for (var id in touched)
	{
		view.invalidate(touched[id]);
		any = true;
	}

	if (any)
	{
		view.validate();
	}
};

/**
 * The parts of the preview of a resize (addResizePreviewRoutes) that only
 * depend on the model, collected once per gesture like getMovePreviewCache:
 * the vertices that the resize changes (the cells of the box of a
 * multi-selection or the cell of a vertex handler, and their descendants)
 * with their obstacle bounds before the resize and their indices in the
 * obstacles, their connected auto-edges, the route bounds of the other
 * auto-edges (getAutoEdgeBounds) with the indices of the edges that the
 * resize changes, and the obstacles (collectVertices), which are null if
 * there are no auto-edges to route. Stored in handler.__libavoidResizeCache
 * until the model changes or the preview ends (endResizePreview), with the
 * bends of the last solve, its time and the timer of the solve once the
 * pointer rests (scheduleResizePreview).
 */
LibavoidRouting.getResizePreviewCache = function(graph, handler)
{
	var cache = handler.__libavoidResizeCache;

	if (cache == null)
	{
		var model = graph.getModel();
		var roots = (handler.cells != null) ? handler.cells : [handler.state.cell];
		var handled = [];
		var connected = Object.create(null);
		var hasEdges = false;
		var i, j, k;

		// The box changes the edges it handles, a vertex handler those
		// inside its cell (the recursive resize of a group or container)
		var isHandled = function(cell)
		{
			return (handler.cells != null) ? handler.isCellHandled(cell) :
				model.isAncestor(handler.state.cell, cell);
		};

		for (i = 0; i < roots.length; i++)
		{
			var cells = model.getDescendants(roots[i]);

			for (j = 0; j < cells.length; j++)
			{
				if (model.isVertex(cells[j]))
				{
					var edges = model.getEdges(cells[j]);
					handled.push({cell: cells[j]});

					for (k = 0; k < edges.length; k++)
					{
						if (LibavoidRouting.isAutoEdge(graph, edges[k]))
						{
							connected[edges[k].getId()] = edges[k];
							hasEdges = true;
						}
					}
				}
			}
		}

		cache = {handled: handled, connected: connected, handledEdges: [],
			edgeBounds: LibavoidRouting.getAutoEdgeBounds(graph, connected),
			lanes: LibavoidRouting.hasLaneEdges(graph), laneBounds: null,
			vertices: null};

		if (hasEdges || cache.edgeBounds.length > 0)
		{
			var vertices = LibavoidRouting.collectVertices(graph);
			var index = Object.create(null);
			cache.framed = LibavoidRouting.createStyleFilter(graph, LibavoidRouting.frameStyles);
			cache.labelled = LibavoidRouting.createStyleFilter(graph, ['labelPerimeter']);

			for (i = 0; i < vertices.length; i++)
			{
				index[vertices[i].id] = i;
			}

			for (i = 0; i < handled.length; i++)
			{
				handled[i].index = index[handled[i].cell.getId()];
				handled[i].transparent = graph.isTransparentBounds(handled[i].cell);
				handled[i].bounds = AvoidRouting.obstacleBounds(LibavoidRouting.getVertex(
					graph, handled[i].cell, cache.framed, cache.labelled));
			}

			for (i = 0; i < cache.edgeBounds.length; i++)
			{
				if (isHandled(cache.edgeBounds[i].cell))
				{
					cache.handledEdges.push(i);
				}
			}

			cache.vertices = vertices;
		}

		cache.listener = function()
		{
			model.removeListener(cache.listener);
			LibavoidRouting.scheduleResizePreview(handler, cache, null);

			if (handler.__libavoidResizeCache === cache)
			{
				handler.__libavoidResizeCache = null;
			}
		};

		model.addListener(mxEvent.CHANGE, cache.listener);
		handler.__libavoidResizeCache = cache;
	}

	return cache;
};

/**
 * Collects the parts of the preview of a resize that only depend on the model
 * (getResizePreviewCache) when the gesture starts, so the frames of the drag
 * only solve: on 2600 shapes with 2100 auto-edges they take some 15-20 ms
 * (getAutoEdgeBounds, collectVertices), more than a frame. Wired from the
 * start of the box and of a resize handle of the vertex handler
 * (installAutoRouting).
 */
LibavoidRouting.startResizePreview = function(graph, handler)
{
	if (typeof window !== 'undefined' && window.Avoid != null)
	{
		LibavoidRouting.getResizePreviewCache(graph, handler);
	}
};

/**
 * Solves of the preview of a resize (addResizePreviewRoutes) that took longer
 * than this many milliseconds run only once the pointer rests for
 * previewRestTime milliseconds, as those of the spring move
 * (SpringMove.movingRouteTime), so a frame stays within its budget; the frames
 * in between keep the bends of the last solve. The first frame of a gesture
 * always solves.
 */
LibavoidRouting.previewRouteTime = 12;

/**
 * Milliseconds without a new frame after which the preview of a resize solves
 * again when its solves are slower than previewRouteTime.
 */
LibavoidRouting.previewRestTime = 100;

/**
 * Starts the timer that solves the preview of a resize again once the pointer
 * rests (previewRestTime) by calling the given refresh, which runs the live
 * preview of the handler again, or only stops it if refresh is null.
 */
LibavoidRouting.scheduleResizePreview = function(handler, cache, refresh)
{
	if (cache.timer != null)
	{
		window.clearTimeout(cache.timer);
		cache.timer = null;
	}

	if (refresh != null)
	{
		cache.timer = window.setTimeout(function()
		{
			cache.timer = null;

			if (handler.__libavoidResizeCache === cache)
			{
				cache.resting = true;

				try
				{
					refresh();
				}
				finally
				{
					cache.resting = false;
				}
			}
		}, LibavoidRouting.previewRestTime);
	}
};

/**
 * Adds the routes of the auto-edges that a resize re-routes, of the box of a
 * multi-selection (Graph.MultiSelectionHandler) or with a handle of a vertex
 * (mxVertexHandler), to the given geometries of its preview and returns the
 * edges, or null without the routing module or auto-edges. The vertices that
 * the resize changes are taken
 * like the cells of the CELLS_RESIZED and cellsArranged of the resize
 * (onMoveResize in installAutoRouting): their connected auto-edges and those
 * whose route overlaps their box before or after the resize are routed
 * around the obstacles after the resize. The routing reads the geometries of
 * the preview as Graph.previewGeometries, which getCellGeometry returns
 * instead of the geometries in the model, so the input is the one of
 * routeCells after the resize and the preview shows the routes of the mouse
 * up. Wired from the addPreviewGeometries of the box and of the vertex
 * handler (installAutoRouting), which run before the geometries are set as
 * Graph.previewGeometries. A solve slower than previewRouteTime makes the
 * next frames keep its bends on the geometries of the frame (free ends
 * follow) until the pointer rests, then the optional refresh runs the
 * preview again, which solves (scheduleResizePreview).
 */
LibavoidRouting.addResizePreviewRoutes = function(graph, handler, geometries, refresh)
{
	var cache = (typeof window !== 'undefined' && window.Avoid != null) ?
		LibavoidRouting.getResizePreviewCache(graph, handler) : null;
	var result = null;
	var i;

	// Keeps the bends of the last solve while the pointer moves, on the
	// geometry of this frame, so free ends and labels follow the resize
	if (cache != null && cache.vertices != null && cache.routes != null &&
		!cache.resting && cache.cost > LibavoidRouting.previewRouteTime)
	{
		LibavoidRouting.scheduleResizePreview(handler, cache, refresh);
		var model = graph.getModel();
		result = [];

		for (i = 0; i < cache.routes.length; i++)
		{
			var entry = cache.routes[i];
			var current = geometries.get(entry.edge);
			current = (current != null) ? current : model.getGeometry(entry.edge);
			var g = (current != null) ? current.clone() : new mxGeometry();
			g.points = (entry.points != null) ? entry.points.map(function(p)
			{
				return p.clone();
			}) : null;
			geometries.put(entry.edge, g);
			result.push(entry.edge);
		}
	}
	else if (cache != null && cache.vertices != null)
	{
		var t0 = (typeof performance !== 'undefined') ? performance.now() : Date.now();
		var preview = graph.previewGeometries;
		graph.previewGeometries = geometries;
		LibavoidRouting.scheduleResizePreview(handler, cache, null);
		cache.routes = null;

		try
		{
			var map = Object.create(null);
			var vertices = cache.vertices.slice();
			var edgeBounds = cache.edgeBounds;
			var regions = [];
			var id;

			for (id in cache.connected)
			{
				map[id] = cache.connected[id];
			}

			// Obstacles after the resize and the areas they leave or cover.
			// As in collectVertices, a vertex is an obstacle only with a
			// positive size, so one that the resize gives a size joins the
			// obstacles and one whose size it takes away leaves them
			var removed = false;

			for (i = 0; i < cache.handled.length; i++)
			{
				var h = cache.handled[i];
				var v = LibavoidRouting.getVertex(graph, h.cell, cache.framed, cache.labelled);
				var nb = AvoidRouting.obstacleBounds(v);
				var obstacle = v != null && v.w > 0 && v.h > 0;

				if (h.index != null && v != null)
				{
					vertices[h.index] = (obstacle) ? v : null;
					removed = removed || !obstacle;
				}
				else if (h.index == null && obstacle && !h.transparent)
				{
					vertices.push(v);
				}

				if (nb != null)
				{
					var ob = (h.bounds != null) ? h.bounds : nb;
					var x = Math.min(ob.x, nb.x), y = Math.min(ob.y, nb.y);
					regions.push({x: x, y: y,
						width: Math.max(ob.x + ob.w, nb.x + nb.w) - x,
						height: Math.max(ob.y + ob.h, nb.y + nb.h) - y});
				}
			}

			if (removed)
			{
				vertices = vertices.filter(function(vertex)
				{
					return vertex != null;
				});
			}

			// Route bounds of the edges that the box changes after the resize
			if (cache.handledEdges.length > 0)
			{
				edgeBounds = edgeBounds.slice();

				for (i = 0; i < cache.handledEdges.length; i++)
				{
					var e = edgeBounds[cache.handledEdges[i]];
					var bb = LibavoidRouting.edgeRouteBounds(graph, e.cell);

					if (bb != null)
					{
						edgeBounds[cache.handledEdges[i]] = {cell: e.cell, bounds: bb};
					}
				}
			}

			LibavoidRouting.collectOverlappingEdges(graph, regions, map, edgeBounds);
			var cells = [];

			for (id in map)
			{
				cells.push(map[id]);
			}

			// The edges in lanes next to them are solved with them as at the
			// drop (addLaneEdges in solveReroute)
			var count = cells.length;

			if (cache.lanes && count > 0)
			{
				if (cache.laneBounds == null)
				{
					cache.laneBounds = LibavoidRouting.getAutoEdgeBounds(graph);
				}

				cells = LibavoidRouting.addLaneEdges(graph, cells, null, cache.laneBounds);
			}

			var byId = Object.create(null);
			var added = null;

			for (i = count; i < cells.length; i++)
			{
				added = (added != null) ? added : Object.create(null);
				added[cells[i].getId()] = true;
			}

			// The edges added for the lanes and the terminals that only they
			// need are left out of the solve of those without lanes
			// (getPlainInput, routeEdgeSet)
			var edges = LibavoidRouting.createRouteEdges(graph, vertices, cells,
				byId, null, added);

			var routes = (edges.length > 0) ? LibavoidRouting.routeEdgeSet(
				window.Avoid, vertices, edges, null) : Object.create(null);
			var last = [];
			result = [];

			// Bends in the frame of the parent of the edge as in routeCells
			for (id in routes)
			{
				var edge = byId[id];
				var off = LibavoidRouting.getAbsoluteParentOffset(graph, edge);
				var geo = graph.getCellGeometry(edge);
				var pts = [];

				for (i = 0; i < routes[id].length; i++)
				{
					pts.push(new mxPoint(routes[id][i].x - off.x, routes[id][i].y - off.y));
				}

				geo = (geo != null) ? geo.clone() : new mxGeometry();
				geo.points = (pts.length > 0) ? pts : null;
				geometries.put(edge, geo);
				result.push(edge);
				last.push({edge: edge, points: geo.points});
			}

			cache.routes = last;
		}
		finally
		{
			graph.previewGeometries = preview;
			cache.cost = ((typeof performance !== 'undefined') ?
				performance.now() : Date.now()) - t0;
		}
	}

	return result;
};

/**
 * Drops the cache of the preview of a resize (getResizePreviewCache) and
 * stops its timer. Wired from the resetPreview of the box and the reset and
 * destroy of the vertex handler (installAutoRouting), which run at the end of
 * each gesture.
 */
LibavoidRouting.endResizePreview = function(handler)
{
	var cache = handler.__libavoidResizeCache;

	if (cache != null)
	{
		handler.graph.getModel().removeListener(cache.listener);
		LibavoidRouting.scheduleResizePreview(handler, cache, null);
		handler.__libavoidResizeCache = null;
	}
};

/**
 * Compute obstacle-avoiding orthogonal routes for a set of edges. Thin wrapper
 * around AvoidRouting.computeRoutes (js/libavoid-js/libavoid-routing.js — the
 * shared routing core, vendored verbatim by drawio-mcp) that fills the option
 * defaults from the LibavoidRouting statics, so the menu's spacing prompt and
 * console overrides keep working. Same contract: edge id -> interior bend
 * points (ABSOLUTE, collinear-filtered); endpoints dropped; straight => [].
 */
LibavoidRouting.computeRoutes = function(Avoid, vertices, edges, opts)
{
	var buffer = (opts != null && opts.shapeBufferDistance != null) ?
		opts.shapeBufferDistance : LibavoidRouting.shapeBufferDistance;
	var nudge = (opts != null && opts.idealNudgingDistance != null) ?
		opts.idealNudgingDistance : LibavoidRouting.idealNudgingDistance;

	// Cap the clearance PER EDGE to what the terminal pair's gap physically
	// allows: 2*buffer + a 4px routing channel must fit between the shapes,
	// or the buffered obstacles swallow the corridor and the jetty
	// checkpoints force degenerate side-jogs (visible on compact Mermaid/
	// PlantUML layouts with 32px row gaps at the default 16). The buffer is
	// a per-Router parameter, so edges are BUCKETED by their effective
	// buffer and each bucket routed in its own solve; roomy edges keep the
	// configured buffer (single bucket = single solve, as before). The
	// jetty minimums get the matching per-end treatment INSIDE the core
	// (AvoidRouting.cappedJetty — clearance along each stub's own axis),
	// so drawio-mcp's direct core callers inherit it. Applies to every
	// strategy and to the previews, which route through this wrapper too —
	// commit and preview stay byte-identical.
	var byId = Object.create(null);
	var i;

	if (vertices != null)
	{
		for (i = 0; i < vertices.length; i++)
		{
			if (vertices[i] != null)
			{
				byId[vertices[i].id] = vertices[i];
			}
		}
	}

	var buckets = {};

	for (i = 0; i < edges.length; i++)
	{
		var e = edges[i];

		if (e == null)
		{
			continue;
		}

		// The spacing of the edge (libavoidSpacing, see spacingFor) replaces
		// the clearance of the run, so such edges are solved in their own bucket
		var eff = (e.shapeBufferDistance != null) ? e.shapeBufferDistance : buffer;
		var s = AvoidRouting.obstacleBounds(byId[e.source]);
		var t = AvoidRouting.obstacleBounds(byId[e.target]);

		if (s != null && t != null)
		{
			var gap = Math.max(
				Math.max(s.x, t.x) - Math.min(s.x + s.w, t.x + t.w),
				Math.max(s.y, t.y) - Math.min(s.y + s.h, t.y + t.h));

			if (gap > 0 && Math.floor((gap - 4) / 2) < eff)
			{
				eff = Math.max(2, Math.floor((gap - 4) / 2));
			}
		}

		// Edges in lanes (edgeSpacing, see edgeSpacingFor) stay in the bucket
		// of their clearance: the core nudges them apart from the others in it,
		// and from those of other buckets next to them (laneContext)
		(buckets[eff] = buckets[eff] || []).push(e);
	}

	var out = Object.create(null);
	var context = LibavoidRouting.laneContext(byId, buckets);

	for (var key in buckets)
	{
		var extra = (context != null) ? context[key] : null;
		var r = AvoidRouting.computeRoutes(Avoid, vertices,
			(extra != null) ? buckets[key].concat(extra.edges) : buckets[key], {
			shapeBufferDistance: parseFloat(key),
			idealNudgingDistance: nudge
		});

		for (var id in r)
		{
			if (extra == null || extra.ids[id] !== true)
			{
				out[id] = r[id];
			}
		}
	}

	return out;
};

/**
 * The edges of other buckets of computeRoutes that a bucket with edges in
 * lanes (edgeSpacing) solves with its own as {key: {edges, ids}}, or null:
 * the core nudges its lanes apart from them too, and their routes of that
 * solve are dropped, as each edge keeps the route of its own bucket. Else
 * two lanes with different clearances (libavoidSpacing, or a gap that caps
 * it) were each solved alone and drawn on the same line (review of the
 * lanes, December 2026). Taken are the edges whose corridor (the box of
 * their ends, a shape or a free point) lies within the larger edge spacing
 * of the corridor of an edge in a lane of the bucket. An approximation: a
 * route that leaves the box of its ends (a detour) is missed where it does,
 * an edge taken routes with the clearance of the bucket, so that the lanes
 * of the two solves may differ by the difference of the clearances, and the
 * neighbours of an edge taken in its own bucket are not taken. Buckets
 * without lanes take none, so that their edges route as before. The work is
 * the edges in lanes times all edges, and only with two or more buckets.
 * A bucket takes at most as many edges as it has itself, and all buckets
 * together at most as many as there are edges (maxLaneContext if that is
 * more), from the smallest clearance up, so that all solves of a large
 * diagram together have at most twice its edges. A bucket that needs more
 * takes none: its lanes are nudged apart from each other only and can lie on
 * the line of a lane with another clearance.
 */
LibavoidRouting.laneContext = function(byId, buckets)
{
	// In the order of the clearances, not of the edges: the preview and the
	// commit give the edges in different orders
	var keys = Object.keys(buckets).sort(function(a, b) { return a - b; });

	if (keys.length < 2)
	{
		return null;
	}

	// The box of the ends of an edge in absolute coordinates, or null
	var corridor = function(e)
	{
		var box = null;
		var ends = [AvoidRouting.obstacleBounds(byId[e.source]) || e.sourcePoint,
			AvoidRouting.obstacleBounds(byId[e.target]) || e.targetPoint];

		for (var i = 0; i < ends.length; i++)
		{
			var b = ends[i];

			if (b == null || !isFinite(b.x) || !isFinite(b.y))
			{
				return null;
			}

			var w = (b.w != null && isFinite(b.w)) ? b.w : 0;
			var h = (b.h != null && isFinite(b.h)) ? b.h : 0;
			box = (box == null) ? {x0: b.x, y0: b.y, x1: b.x + w, y1: b.y + h} :
				{x0: Math.min(box.x0, b.x), y0: Math.min(box.y0, b.y),
				x1: Math.max(box.x1, b.x + w), y1: Math.max(box.y1, b.y + h)};
		}

		return box;
	};

	var all = [];
	var i, j;

	for (i = 0; i < keys.length; i++)
	{
		var list = buckets[keys[i]];

		for (j = 0; j < list.length; j++)
		{
			all.push({key: keys[i], edge: list[j], box: corridor(list[j]),
				spacing: AvoidRouting.laneSpacing(list[j].edgeSpacing)});
		}
	}

	var result = null;
	var left = Math.max(LibavoidRouting.maxLaneContext, all.length);

	for (i = 0; i < keys.length; i++)
	{
		var entry = {edges: [], ids: Object.create(null)};
		var limit = Math.min(left, Math.max(LibavoidRouting.maxLaneContext, buckets[keys[i]].length));
		var lanes = all.filter(function(a)
		{
			return a.key == keys[i] && a.spacing != null && a.box != null;
		});

		for (j = 0; j < all.length && lanes.length > 0 && entry.edges.length <= limit; j++)
		{
			var a = all[j];

			if (a.key == keys[i] || a.box == null)
			{
				continue;
			}

			for (var k = 0; k < lanes.length; k++)
			{
				var l = lanes[k].box;
				var d = Math.max(lanes[k].spacing, (a.spacing != null) ? a.spacing : 0);

				if (a.box.x0 - d <= l.x1 && l.x0 <= a.box.x1 + d && a.box.y0 - d <= l.y1 && l.y0 <= a.box.y1 + d)
				{
					entry.edges.push(a.edge);
					entry.ids[a.edge.id] = true;

					break;
				}
			}
		}

		if (entry.edges.length > 0 && entry.edges.length <= limit)
		{
			left -= entry.edges.length;
			result = result || Object.create(null);
			result[keys[i]] = entry;
		}
	}

	return result;
};

/**
 * Route each edge in its OWN single-connector libavoid solve (all vertices as
 * obstacles, exactly ONE connector per Router), merging the results. With a single
 * connector there is no other connector to compete with, so libavoid's route is
 * DETERMINISTIC — this avoids the non-deterministic "which competing edge takes the
 * detour" tie that makes a multi-edge solve flip between equal-cost topologies across
 * calls (the live-preview oscillation, observed only when 2+ edges run between the
 * same shape pair). Because each edge is solved in isolation, its route is also
 * independent of which OTHER edges are in the batch, so the live preview and the
 * commit produce identical routes with no need for caching/hysteresis.
 *
 * Trade-off vs computeRoutes: no edge-edge nudging — two edges that share a path are
 * not separated (they can overlap). Same {edgeId -> bends} contract as computeRoutes.
 * App-only: drawio-mcp routes multi-edge via AvoidRouting.computeRoutes directly
 * (server-side one-shot routing never oscillates).
 */
LibavoidRouting.computeRoutesIndependent = function(Avoid, vertices, edges, opts)
{
	var out = Object.create(null);

	if (edges == null)
	{
		return out;
	}

	// Edges in lanes (edgeSpacingFor) are solved together, so that libavoid
	// sees the segments that would lie on top of each other and nudges them
	// apart. The others stay alone. The core orders a solve with lanes by id.
	var lanes = [];
	var id;

	for (var i = 0; i < edges.length; i++)
	{
		if (edges[i] == null)
		{
			continue;
		}

		if (edges[i].edgeSpacing != null)
		{
			lanes.push(edges[i]);

			continue;
		}

		var r = LibavoidRouting.computeRoutes(Avoid, vertices, [edges[i]], opts);

		for (id in r)
		{
			out[id] = r[id];
		}
	}

	if (lanes.length > 0)
	{
		var lr = LibavoidRouting.computeRoutes(Avoid, vertices, lanes, opts);

		for (id in lr)
		{
			out[id] = lr[id];
		}
	}

	return out;
};

/**
 * The input of the solve of the edges without lanes: the one place where the
 * input of the lanes is taken apart from the routing as before the lanes
 * (routeEdgeSet). It is the given edges without those that only the lanes
 * added to the solve (added, the context of addLaneEdges) and without their
 * lanes (withoutLanes), next to the given obstacles without the terminals
 * that only those added edges need (added, see addTerminalVertex). So an
 * edge without libavoidLanes=1 sees what it saw before the lanes, also next
 * to edges in lanes. Returns {vertices, edges, ids, keyless, lanes}: ids
 * holds the ids of the plain edges without lanes, whose routes come from
 * this solve (keyless: there is one), and lanes is true if an edge of the
 * given ones is in a lane. Without lanes and without added input, the given
 * arrays as they are.
 */
LibavoidRouting.getPlainInput = function(vertices, edges)
{
	var lanes = false;
	var added = false;
	var i;

	for (i = 0; edges != null && i < edges.length; i++)
	{
		if (edges[i] != null)
		{
			lanes = lanes || edges[i].edgeSpacing != null;
			added = added || edges[i].added === true;
		}
	}

	for (i = 0; vertices != null && i < vertices.length && !added; i++)
	{
		added = vertices[i] != null && vertices[i].added === true;
	}

	if (!lanes && !added)
	{
		return {vertices: vertices, edges: edges, ids: null, keyless: false, lanes: false};
	}

	var plain = {vertices: [], edges: [], ids: Object.create(null), keyless: false, lanes: lanes};

	for (i = 0; vertices != null && i < vertices.length; i++)
	{
		if (vertices[i] != null && vertices[i].added !== true)
		{
			plain.vertices.push(vertices[i]);
		}
	}

	for (i = 0; i < edges.length; i++)
	{
		if (edges[i] != null && edges[i].added !== true)
		{
			plain.edges.push(LibavoidRouting.withoutLanes(edges[i]));

			if (edges[i].edgeSpacing == null)
			{
				plain.ids[edges[i].id] = true;
				plain.keyless = true;
			}
		}
	}

	return plain;
};

/**
 * Route a set of edges using the configured strategy (LibavoidRouting.
 * independentRouting): independent per-edge solves (deterministic, no nudging) or a
 * single multi-edge computeRoutes (nudged, non-deterministic for competing edges).
 * Same {edgeId -> bends} contract. Used by both routeCells (commit) and
 * solveMovePreview (live preview) so they always agree.
 *
 * The edges without lanes (libavoidLanes, see edgeSpacingFor) route exactly
 * as before the lanes: their routes come from the solve of the plain input
 * (getPlainInput), with the edges in lanes of the set as plain edges, as the
 * solve with lanes nudges, orders and pins all its connectors. The edges in
 * lanes are solved again on their own, on all the obstacles but the hulls
 * of terminals (addTerminalVertex) that no edge in a lane ends at: edges are
 * no obstacles, and the lanes spread only among the edges in lanes, so an
 * edge without the key neither moves a lane nor is moved by one (the driver,
 * 20 December 2026). Two solves only where an edge in a lane and one without
 * are in the set.
 */
LibavoidRouting.routeEdgeSet = function(Avoid, vertices, edges, opts)
{
	var independent = LibavoidRouting.independentRouting;
	var plain = LibavoidRouting.getPlainInput(vertices, edges);
	var input = plain.edges;
	var i;

	// Independent solves are alone, so the edges in lanes take no part in
	// the plain solve. Where all given edges are in lanes, nothing keeps a
	// route of the plain solve, so there is only the solve of the lanes
	// (#2453).
	if (plain.ids != null && (independent || !plain.keyless))
	{
		input = input.filter(function(e)
		{
			return plain.ids[e.id] === true;
		});
	}

	var out = (input !== edges && input.length == 0) ? Object.create(null) :
		((independent) ? LibavoidRouting.computeRoutesIndependent(Avoid,
			plain.vertices, input, opts) : LibavoidRouting.computeRoutes(Avoid,
			plain.vertices, input, opts));

	// Without lanes, every plain edge is one of plain.ids
	if (!plain.lanes)
	{
		return out;
	}

	var laned = [];
	var ends = Object.create(null);

	for (i = 0; i < edges.length; i++)
	{
		if (edges[i] != null && edges[i].edgeSpacing != null)
		{
			laned.push(edges[i]);

			if (edges[i].source != null)
			{
				ends[edges[i].source] = true;
			}

			if (edges[i].target != null)
			{
				ends[edges[i].target] = true;
			}
		}
	}

	var routes = LibavoidRouting.computeRoutes(Avoid, vertices.filter(function(v)
	{
		return v == null || v.hull !== true || ends[v.id] === true;
	}), laned, opts);
	var result = Object.create(null);
	var id;

	for (id in routes)
	{
		if (plain.ids[id] !== true)
		{
			result[id] = routes[id];
		}
	}

	for (id in plain.ids)
	{
		if (out[id] != null)
		{
			result[id] = out[id];
		}
	}

	return result;
};

/**
 * A copy of the given edge descriptor of computeRoutes without the input of
 * the lanes (edgeSpacing, order, added), as before the lanes.
 */
LibavoidRouting.withoutLanes = function(edge)
{
	var copy = mxUtils.clone(edge, null, true);
	delete copy.edgeSpacing;
	delete copy.order;
	delete copy.added;

	return copy;
};
