/**
 * Copyright (c) 2006-2012, JGraph Holdings Ltd
 */
/**
 * Constructs a new graph editor
 */
EditorUi = function(editor, container, lightbox)
{
	mxEventSource.call(this);
	
	this.destroyFunctions = [];
	this.editor = editor || new Editor();
	this.container = container || document.body;
	
	var ui = this;
	var graph = this.editor.graph;
	graph.lightbox = lightbox;

	// Overrides graph bounds to include background images
	var graphGetGraphBounds = graph.getGraphBounds;

	graph.getGraphBounds = function()
	{
		var bounds = graphGetGraphBounds.apply(this, arguments);
		var img = this.backgroundImage;
		
		if (img != null && img.width != null && img.height != null)
		{
			var t = this.view.translate;
			var s = this.view.scale;

			bounds = mxRectangle.fromRectangle(bounds);
			bounds.add(new mxRectangle(
				(t.x + img.x) * s, (t.y + img.y) * s,
				img.width * s, img.height * s));
		}

		return bounds;
	};

	// Installs selection state listener
	this.selectionStateListener = mxUtils.bind(this, function(sender, evt)
	{
		this.clearSelectionState();
	});
	
	graph.getSelectionModel().addListener(mxEvent.CHANGE, this.selectionStateListener);
	graph.getModel().addListener(mxEvent.CHANGE, this.selectionStateListener);
	graph.addListener(mxEvent.EDITING_STARTED, this.selectionStateListener);
	graph.addListener(mxEvent.EDITING_STOPPED, this.selectionStateListener);
	graph.getView().addListener('unitChanged', this.selectionStateListener);

	// Disables graph and forced panning in chromeless mode
	if (this.editor.chromeless && !this.editor.editable)
	{
		graph.isEnabled = function() { return false; };

		// Enables text selection in lightbox
		graph.panningHandler.isForcePanningEvent = function(me)
		{
			var source = me.getSource();

			while (source != null && source != graph.container)
			{
				if (source.nodeName === 'foreignObject' ||
					source.nodeName === 'text')
				{
					return false;
				}

				source = source.parentNode;
			}

			return !mxEvent.isPopupTrigger(me.getEvent());
		};

		// Clears selection on start panning
		var panningHandlerStart = graph.panningHandler.start;

		graph.panningHandler.start = function()
		{
			panningHandlerStart.apply(this, arguments);
			mxUtils.clearSelection();
		};
	}
	
    // Creates the user interface
	this.actions = new Actions(this);
	this.menus = this.createMenus();
	
	if (!graph.standalone)
	{
		var vertexStyleIgnored = false;
		var edgeStyleIgnored = false;
		
		// Note: Everything that is not in styles is ignored (styles is augmented below)
		/**
		 * Returns true while the default style of connectors is pinned by
		 * setDefaultStyle: style changes do not update it.
		 */
		this.isEdgeStyleIgnored = function()
		{
			return edgeStyleIgnored;
		};

		this.setDefaultStyle = function(cell)
		{
			try
			{
				var model = graph.getModel();

				// Edge labels (text or edgeLabel children of edges) only update the
				// text styles of the edge default so they stay consistent with the
				// edge's own label and never touch the vertex default (see
				// pasteCellStyles). Other children of edges, such as symbols, set
				// the vertex default.
				var pairs = (typeof cell.style === 'string') ? cell.style.split(';') : [];
				var isEdgeLabel = model.isVertex(cell) && model.isEdge(model.getParent(cell)) &&
					(mxUtils.indexOf(pairs, 'text') >= 0 || mxUtils.indexOf(pairs, 'edgeLabel') >= 0);

				if (model.isEdge(cell) || isEdgeLabel)
				{
					edgeStyleIgnored = false;

					if (model.isEdge(cell))
					{
						graph.pasteEdgeStyle = false;
					}
				}
				else
				{
					vertexStyleIgnored = false;
					graph.pasteStylesToText = false;
				}

				// Text styles that edge labels inherit are taken from the edge
				var style = graph.resolveInheritedLabelStyles(cell,
					graph.getCellStyle(cell, false));
				var values = [];
				var keys = [];

				for (var key in style)
				{
					values.push(style[key]);
					keys.push(key);
				}

				// Resets current style
				if (model.isEdge(cell))
				{
					graph.currentEdgeStyle = {};
				}
				else if (!isEdgeLabel)
				{
					graph.currentVertexStyle = {}
				}

				this.fireEvent(new mxEventObject('styleChanged',
					'keys', keys, 'values', values, 'cells', [cell],
					'force', true, 'edgeLabel', isEdgeLabel));

				// Blocks update of default style with style changes
				// and allows change of edge style if default style
				// was changed using this function via app UI
				if (model.isEdge(cell) || isEdgeLabel)
				{
					edgeStyleIgnored = true;

					if (model.isEdge(cell))
					{
						graph.pasteEdgeStyle = true;
					}
				}
				else
				{
					vertexStyleIgnored = true;

					// Applies all styles to inserted text cells if the default
					// style was set from a text cell (see pasteCellStyles)
					var cellStyle = model.getStyle(cell);
					graph.pasteStylesToText = typeof cellStyle === 'string' &&
						mxUtils.indexOf(cellStyle.split(';'), 'text') >= 0;
				}
			}
			catch (e)
			{
				this.handleError(e);
			}
		};

		this.clearDefaultStyle = function()
		{
			graph.currentEdgeStyle = mxUtils.clone(graph.defaultEdgeStyle);
			graph.currentVertexStyle = mxUtils.clone(graph.defaultVertexStyle);
			graph.pasteEdgeStyle = false;
			graph.pasteStylesToText = false;
			edgeStyleIgnored = false;
			vertexStyleIgnored = false;
			
			// Updates UI
			this.fireEvent(new mxEventObject('styleChanged', 'keys', [], 'values', [], 'cells', []));
		};
		
		graph.addListener('cellsInserted', function(sender, evt)
		{
			ui.pasteNewCellStyles(graph.includeDescendants(evt.getProperty('cells')));
		});
		
		graph.addListener('textInserted', function(sender, evt)
		{
			ui.pasteNewCellStyles(evt.getProperty('cells'));
		});
		
		this.createDivs();
		this.createUi();
		this.refresh();

		// Disables HTML and text selection
		var textEditing =  mxUtils.bind(this, function(evt)
		{
			if (evt == null)
			{
				evt = window.event;
			}
			
			return graph.isEditing() || (evt != null && this.isSelectionAllowed(evt));
		});
		
		// macOS Cmd/Ctrl+rubberband selects the page text: focusing the contentEditable
		// clipboard element (see showTypingShim) while a drag contests focus lets the
		// browser extend a native selection out to document.body, which sits outside the
		// per-container onselectstart handlers below. The editor never selects the page
		// chrome, so cancel any selectstart that targets the body/root element.
		var selectStartHandler = function(evt)
		{
			var src = mxEvent.getSource(evt);

			if (src == document.body || src == document.documentElement)
			{
				evt.preventDefault();
			}
		};

		document.addEventListener('selectstart', selectStartHandler, true);

		this.destroyFunctions.push(function()
		{
			document.removeEventListener('selectstart', selectStartHandler, true);
		});

		// Disables text selection while not editing and no dialog visible
		if (this.container == document.body && (!this.editor.chromeless ||
			this.editor.editable))
		{
			this.menubarContainer.onselectstart = textEditing;
			this.menubarContainer.onmousedown = textEditing;
			this.toolbarContainer.onselectstart = textEditing;
			this.toolbarContainer.onmousedown = textEditing;
			this.diagramContainer.onselectstart = textEditing;
			this.diagramContainer.onmousedown = textEditing;
			this.sidebarContainer.onselectstart = textEditing;
			this.sidebarContainer.onmousedown = textEditing;
			this.formatContainer.onselectstart = textEditing;
			this.formatContainer.onmousedown = textEditing;
			
			if (this.tabContainer != null)
			{
				// Mouse down is needed for drag and drop
				this.tabContainer.onselectstart = textEditing;
			}

			// Workaround for rubberband selection on iPadOS 16
			// Avoid on previous versions to allow label editing
			if (mxClient.IS_IOS)
			{
				function iOSversion()
				{
					var result = null;

					if (/iP(hone|od|ad)/.test(navigator.platform))
					{
						// supports iOS 2.0 and later: <http://bit.ly/TJjs1V>
						var v = (navigator.appVersion).match(/OS (\d+)_(\d+)_?(\d+)?/);

						try
						{
							result = [parseInt(v[1], 10), parseInt(v[2], 10), parseInt(v[3] || 0, 10)];
						}
						catch (e)
						{
							// ignore
						}
					}

					return result;
				};
				
				var ver = iOSversion();
				
				if (ver != null && ver[0] >= 16)
				{
					mxUtils.setPrefixedStyle(this.menubarContainer.style, 'userSelect', 'none');
					mxUtils.setPrefixedStyle(this.diagramContainer.style, 'userSelect', 'none');
					mxUtils.setPrefixedStyle(this.sidebarContainer.style, 'userSelect', 'none');
					mxUtils.setPrefixedStyle(this.formatContainer.style, 'userSelect', 'none');

					if (this.tabContainer != null)
					{
						mxUtils.setPrefixedStyle(this.tabContainer.style, 'userSelect', 'none');
					}
				}
			}
		}
		
		// And uses built-in context menu while editing
		if (!this.editor.chromeless || this.editor.editable)
		{
			// Allows context menu for links in hints
			var linkHandler = function(evt)
			{
				if (evt != null)
				{
					var source = mxEvent.getSource(evt);
					
					if (source.nodeName == 'A')
					{
						while (source != null)
						{
							if (source.className == 'geHint')
							{
								return true;
							}
							
							source = source.parentNode;
						}
					}
				}
				
				return textEditing(evt);
			};
			
			// Allows browser context menu outside of diagram and sidebar
			this.diagramContainer.oncontextmenu = linkHandler;
		}
		else
		{
			graph.panningHandler.usePopupTrigger = false;
		}
	
		// Contains the main graph instance inside the given panel
		graph.init(this.diagramContainer);
		
	    // Improves line wrapping for in-place editor
	    if (mxClient.IS_SVG && graph.view.getDrawPane() != null)
	    {
	        var root = graph.view.getDrawPane().ownerSVGElement;
	        
	        if (root != null)
	        {
	            root.style.position = 'absolute';
	        }
	    }
	    
		// Creates hover icons
		this.hoverIcons = this.createHoverIcons();

		// Creates the inline toolbar unless enableInlineToolbar switches it off
		// (a switch of the theme without a restart may change the default of
		// shapes, see Editor.isInlineToolbarEnabled and
		// Editor.isShapeInlineToolbarEnabled)
		this.inlineToolbar = (Editor.getInlineToolbarConfig() !== false ||
			Editor.isInlineToolbarEnabled()) ? this.createInlineToolbar() : null;

		// Zoom Preview
		this.editor.graph.addListener('zoomPreview', mxUtils.bind(this, function(sender, evt)
		{
			if (this.hoverIcons != null)
			{
				this.hoverIcons.reset();
			}

			if (this.inlineToolbar != null)
			{
				this.inlineToolbar.hide();
			}

			this.editor.graph.cellEditor.previewZoom(evt.getProperty('factor'),
				evt.getProperty('x'), evt.getProperty('y'));
		}));

		// Zoom Preview Complete
		this.editor.graph.addListener('zoomPreviewComplete', mxUtils.bind(this, function(sender, evt)
		{
			this.editor.graph.cellEditor.previewZoom(null);

			if (this.inlineToolbar != null)
			{
				this.inlineToolbar.updateSelection();
			}
		}));

		// Hides hover icons when cells are moved
		if (graph.graphHandler != null)
		{
			var graphHandlerStart = graph.graphHandler.start;

			graph.graphHandler.start = function(cell)
			{
				if (ui.hoverIcons != null)
				{
					ui.hoverIcons.reset();
				}

				if (ui.inlineToolbar != null && cell != null)
				{
					ui.inlineToolbar.hide();
				}

				graphHandlerStart.apply(this, arguments);
			};

			var graphHandlerMouseUp = graph.graphHandler.mouseUp;

			graph.graphHandler.mouseUp = function()
			{
				graphHandlerMouseUp.apply(this, arguments);

				if (ui.inlineToolbar != null)
				{
					ui.inlineToolbar.updateSelection();
				}
			};
		}

		// Hides inline toolbar when handles are being dragged. The handlers
		// of this graph are changed, as changing the prototypes in each
		// instance would keep all instances, eg. of presentations.
		var graphCreateHandler = graph.createHandler;

		graph.createHandler = function(state)
		{
			var handler = graphCreateHandler.apply(this, arguments);

			if (handler instanceof mxVertexHandler || handler instanceof mxEdgeHandler)
			{
				var handlerStart = handler.start;

				handler.start = function()
				{
					// A vertex handler starts on the press of a handle, which is
					// a click until the pointer moves (see mouseMove below), so
					// the toolbar stays for a click on a handle. The edge
					// handler starts once the pointer left the tolerance.
					if (ui.inlineToolbar != null && !(this instanceof mxVertexHandler))
					{
						ui.inlineToolbar.hide();
					}

					handlerStart.apply(this, arguments);
				};

				if (handler instanceof mxVertexHandler)
				{
					var handlerMouseMove = handler.mouseMove;

					// Hides the toolbar once the pointer is more than the
					// tolerance of the graph (4 px, 12 px with touch) away from
					// the press of a handle: a click with a jitter within it
					// keeps the toolbar, which a resize, rotation or custom
					// handle of up to that size passes over until the release
					handler.mouseMove = function(sender, me)
					{
						handlerMouseMove.apply(this, arguments);

						if (ui.inlineToolbar != null && this.index != null &&
							this.startX != null && this.startY != null &&
							ui.inlineToolbar.isShowing() &&
							(Math.abs(me.getGraphX() - this.startX) > this.graph.tolerance ||
							Math.abs(me.getGraphY() - this.startY) > this.graph.tolerance))
						{
							ui.inlineToolbar.hide();
						}
					};
				}

				var handlerMouseUp = handler.mouseUp;

				handler.mouseUp = function()
				{
					handlerMouseUp.apply(this, arguments);

					if (ui.inlineToolbar != null)
					{
						ui.inlineToolbar.updateSelection();
					}
				};
			}

			return handler;
		};

		// Adds tooltip when mouse is over scrollbars to show space-drag panning option
		mxEvent.addListener(this.diagramContainer, 'mousemove', mxUtils.bind(this, function(evt)
		{
			var off = mxUtils.getOffset(this.diagramContainer);
			
			if (mxEvent.getClientX(evt) - off.x - this.diagramContainer.clientWidth > 0 ||
				mxEvent.getClientY(evt) - off.y - this.diagramContainer.clientHeight > 0)
			{
				this.diagramContainer.setAttribute('title', mxResources.get('panTooltip'));
			}
			else
			{
				this.diagramContainer.removeAttribute('title');
			}
		}));
		
		// Overrides hovericons to disable while space key is pressed
		var hoverIconsIsResetEvent = this.hoverIcons.isResetEvent;
		
		this.hoverIcons.isResetEvent = function(evt, allowShift)
		{
			return ui.isSpaceDown() || hoverIconsIsResetEvent.apply(this, arguments);
		};
		
		this.keydownHandler = mxUtils.bind(this, function(evt)
		{
			// In passive scroll mode, only handle keyboard events when the
			// graph container or one of its children has focus.  This prevents
			// the embedded editor from capturing keystrokes meant for the host.
			// F10 also moves the focus to the top bar from the other controls
			// of the editor, eg. its toolbar (see focusTopBar).
			if (Editor.passiveScroll)
			{
				var src = mxEvent.getSource(evt);

				if (graph.container == null || (src != graph.container && !graph.container.contains(src) &&
					!graph.isEditing() && (evt.keyCode != 121 /* F10 */ ||
					!mxUtils.isAncestorNode(this.container, src))))
				{
					return;
				}
			}

			if (evt.which == 16 /* Shift */)
			{
				this.shiftDown = true;
			}
			else if (evt.which == 32 /* Space */ && !graph.isEditing())
			{
				var source = mxEvent.getSource(evt);

				// Space pans the diagram, but controls outside of it, eg. buttons,
				// keep Space for clicking them
				if (source.nodeName != 'INPUT' && source.nodeName != 'TEXTAREA' &&
					source.nodeName != 'SELECT' && !source.isContentEditable &&
					(source == document.body || source == document.documentElement ||
					mxUtils.isAncestorNode(graph.container, source)))
				{
					this.spaceDown = true;
					this.hoverIcons.reset();

					if (graph.container != null)
					{
						graph.container.style.cursor = 'move';
					}

					mxEvent.consume(evt);
				}
			}
			else if (!mxEvent.isConsumed(evt) && evt.keyCode == 27 /* Escape */)
			{
				// Closes closable tooltips (eg. template preview) before dialogs
				if (this.sidebar != null && this.sidebar.tooltip != null &&
					this.sidebar.tooltip.style.display != 'none' &&
					this.sidebar.tooltipCloseImage != null &&
					this.sidebar.tooltipCloseImage.style.display != 'none')
				{
					this.sidebar.hideTooltip();
					mxEvent.consume(evt);
				}
				else if (this.dialog != null)
				{
					this.hideDialog(null, true);
				}
				// Returns the focus to the diagram from other parts of the user
				// interface, eg. after Escape closed a menu (see mxPopupMenu.keyDown),
				// and closes the window with the focus, eg. Layers, except from text
				// areas, eg. a comment that is being written
				else if (graph.container != null && graph.container.style.visibility != 'hidden' &&
					!mxUtils.isAncestorNode(graph.container, document.activeElement))
				{
					var wnd = this.getToolWindow(document.activeElement);

					if (wnd != null && wnd.window.isClosable() &&
						document.activeElement.nodeName != 'TEXTAREA' &&
						!document.activeElement.isContentEditable)
					{
						wnd.window.close(evt);
					}

					graph.container.focus();
				}
			}
			// F10 moves the focus to the top bar, the convention of menu bars
			// (Shift+F10 opens the context menu), not over a dialog or another
			// modal element, eg. a presentation, whose keys stay in it (see
			// focusTopBar)
			else if (!mxEvent.isConsumed(evt) && evt.keyCode == 121 /* F10 */ && this.dialog == null &&
				!mxEvent.isShiftDown(evt) && !mxEvent.isControlDown(evt) && !mxEvent.isMetaDown(evt) &&
				!mxEvent.isAltDown(evt) && this.focusTopBar())
			{
				mxEvent.consume(evt);
			}
			// Tab and Shift+Tab follow the reading order of the user interface,
			// not the order of the DOM (see getTabStops, onKeyDown for the diagram)
			else if (!mxEvent.isConsumed(evt) && evt.keyCode == 9 /* Tab */ && this.dialog == null &&
				!mxEvent.isControlDown(evt) && !mxEvent.isMetaDown(evt) && !mxEvent.isAltDown(evt) &&
				this.moveTabFocus(mxEvent.isShiftDown(evt), mxUtils.bind(this, function()
				{
					var start = this.getTabStart();

					// Leaves Tab to the browser at the ends of the order in a frame
					if (this.isTabOrderEnd(start, mxEvent.isShiftDown(evt)))
					{
						this.focusFrameExit(mxEvent.isShiftDown(evt));

						return false;
					}

					return this.focusAdjacentTabStop(start, mxEvent.isShiftDown(evt));
				})))
			{
				mxEvent.consume(evt);
			}
			// Shift+arrow keys move the focus between the controls outside of the
			// diagram, where they move and select cells (see focusTabStopInDirection,
			// isArrowKeyEvent), also on from the focus that a closed menu restored
			// (see getKeySource), and arrow keys without Shift outside of areas that
			// scroll, where they are left to the browser (see isInScrollArea)
			else if (!mxEvent.isConsumed(evt) && evt.keyCode >= 37 && evt.keyCode <= 40 &&
				!mxEvent.isControlDown(evt) && !mxEvent.isMetaDown(evt) &&
				!mxEvent.isAltDown(evt) && !this.isArrowKeyEvent(this.getKeySource(evt), evt) &&
				!mxUtils.isAncestorNode(graph.container, this.getKeySource(evt)) &&
				(mxEvent.isShiftDown(evt) || !this.isInScrollArea(this.getKeySource(evt))) &&
				this.focusTabStopInDirection(this.getKeySource(evt), evt.keyCode))
			{
				mxEvent.consume(evt);
			}
		});

		mxEvent.addListener(document, 'keydown', this.keydownHandler);
		this.installEllipsisTitles();

		// Tab continues from the last click, also if it did not move the focus,
		// eg. on a toolbar button, until another key is pressed (see getTabStart)
		this.tabStartHandler = mxUtils.bind(this, function(evt)
		{
			if (evt.type == 'keydown')
			{
				if (mxUtils.indexOf(['Tab', 'Shift', 'Control', 'Alt', 'Meta'], evt.key) < 0)
				{
					this.tabStart = null;
					this.tabHistory = null;
					this.tabEndOfDiagram = false;
				}
			}
			else
			{
				this.tabStart = mxEvent.getSource(evt);
				this.tabHistory = null;
				this.tabEndOfDiagram = false;
			}
		});

		this.tabStartEvents = [(window.PointerEvent != null) ? 'pointerdown' : 'mousedown', 'keydown'];

		for (var i = 0; i < this.tabStartEvents.length; i++)
		{
			document.addEventListener(this.tabStartEvents[i], this.tabStartHandler, true);
		}

		this.keyupHandler = mxUtils.bind(this, function(evt)
		{
			if (graph.container != null)
			{
				graph.container.style.cursor = '';
			}

			this.spaceDown = false;
			this.shiftDown = false;
		});
	
		mxEvent.addListener(document, 'keyup', this.keyupHandler);

		// Blocks pinch gestures outside of the diagram which show
		// the tab overview in Safari on macOS (pinch gestures in
		// the diagram are handled in mxEvent.addMouseWheelListener)
		// if the UI owns the page (eg. not for viewer lightboxes)
		if (mxClient.IS_SF && !mxClient.IS_TOUCH && container == null)
		{
			this.pinchGestureHandler = function(evt)
			{
				evt.preventDefault();
			};

			mxEvent.addListener(document, 'gesturestart', this.pinchGestureHandler);
			mxEvent.addListener(document, 'gesturechange', this.pinchGestureHandler);
		}
	    
	    // Forces panning for middle and right mouse buttons
		var panningHandlerIsForcePanningEvent = graph.panningHandler.isForcePanningEvent;
		graph.panningHandler.isForcePanningEvent = function(me)
		{
			if (graph.freehand != null && graph.freehand.isActive())
			{
				return false;
			}

			// Ctrl+left button is reported as right button in FF on Mac
			return panningHandlerIsForcePanningEvent.apply(this, arguments) ||
				ui.isSpaceDown() || (mxEvent.isMouseEvent(me.getEvent()) &&
				(this.usePopupTrigger || !mxEvent.isPopupTrigger(me.getEvent())) &&
				((!mxEvent.isControlDown(me.getEvent()) &&
				mxEvent.isRightMouseButton(me.getEvent())) ||
				mxEvent.isMiddleMouseButton(me.getEvent())));
		};
	
		// Ctrl/Cmd+Enter applies editing value except in Safari where Ctrl+Enter creates
		// a new line (while Enter creates a new paragraph and Shift+Enter stops)
		var cellEditorIsStopEditingEvent = graph.cellEditor.isStopEditingEvent;
		graph.cellEditor.isStopEditingEvent = function(evt)
		{
			return cellEditorIsStopEditingEvent.apply(this, arguments) ||
				(evt.keyCode == 13 && ((!mxClient.IS_SF && mxEvent.isControlDown(evt)) ||
				(mxClient.IS_MAC && mxEvent.isMetaDown(evt)) ||
				(mxClient.IS_SF && mxEvent.isShiftDown(evt))));
		};
				
		// Adds space+wheel for zoom
		var graphIsZoomWheelEvent = graph.isZoomWheelEvent;
		
		graph.isZoomWheelEvent = function()
		{
			return ui.isSpaceDown() || graphIsZoomWheelEvent.apply(this, arguments);
		};
		
		// Hides elements based on width
		var hideToolbarElements = mxUtils.bind(this, function()
		{
			if (this.toolbar != null)
			{
				var sw = window.innerWidth ||
					document.documentElement.clientWidth ||
					document.body.clientWidth;
				var temp = this.toolbar.container.firstChild;
				
				while (temp != null)
				{
					var minWidth = temp.getAttribute('data-min-width');

					if (minWidth != null && parseInt(minWidth) > sw)
					{
						temp.style.display = 'none';
					}
					else
					{
						temp.style.display = '';
					}

					temp = temp.nextSibling;
				}
			}
		});
		
		// Switches toolbar for text editing
		var textMode = false;
		var fontMenu = null;
		var sizeMenu = null;
		var nodes = null;
		
		var updateToolbar = mxUtils.bind(this, function()
		{
			if (this.toolbar != null && textMode != graph.cellEditor.isContentEditing())
			{
				var node = this.toolbar.container.firstChild;
				var newNodes = [];
				
				while (node != null)
				{
					var tmp = node.nextSibling;
					node.parentNode.removeChild(node);
					newNodes.push(node);
					node = tmp;
				}
				
				// Saves references to special items
				var tmp1 = this.toolbar.fontMenu;
				var tmp2 = this.toolbar.sizeMenu;
				
				if (nodes == null)
				{
					this.toolbar.createTextToolbar();
				}
				else
				{
					for (var i = 0; i < nodes.length; i++)
					{
						this.toolbar.container.appendChild(nodes[i]);
					}
					
					// Restores references to special items
					this.toolbar.fontMenu = fontMenu;
					this.toolbar.sizeMenu = sizeMenu;
				}
				
				textMode = graph.cellEditor.isContentEditing();
				fontMenu = tmp1;
				sizeMenu = tmp2;
				nodes = newNodes;
				hideToolbarElements();
			}
		});

		// Updates toolbar when the language changes
		this.addListener('languageChanged', mxUtils.bind(this, function()
		{
			this.destroyWindows(true);
			this.rebuildPanels();
			this.descriptorChanged();
			this.updateStatusAgain();
			updateToolbar();
		}));

		this.addListener('currentThemeChanged', hideToolbarElements);
		mxEvent.addListener(window, 'resize', hideToolbarElements);
		hideToolbarElements();

		this.destroyFunctions.push(function()
		{
			mxEvent.removeListener(window, 'resize', hideToolbarElements);
		});

		// Blocks popup menu on touch devices when dialogs are showing
		graph.isTouchPopupMenuEnabled = function()
		{
			return ui.dialog == null;
		};
		
		// Overrides cell editor to update toolbar
		var cellEditorStartEditing = graph.cellEditor.startEditing;
		graph.cellEditor.startEditing = function()
		{
			cellEditorStartEditing.apply(this, arguments);
			updateToolbar();
			
			if (graph.cellEditor.isContentEditing())
			{
				var updating = false;
				
				var updateCssHandler = function()
				{
					if (!updating)
					{
						updating = true;
					
						window.setTimeout(function()
						{
							var node = graph.getSelectedEditingElement();

							if (node != null)
							{
								var css = mxUtils.getCurrentStyle(node);
		
								if (css != null && ui.toolbar != null)
								{
									ui.toolbar.setFontName(mxUtils.getCssFontFamily(css.fontFamily));
									ui.toolbar.setFontSize(parseInt(css.fontSize));
								}
							}
							
							updating = false;
						}, 0);
					}
				};
				
				mxEvent.addListener(graph.cellEditor.textarea, 'input', updateCssHandler)
				mxEvent.addListener(graph.cellEditor.textarea, 'touchend', updateCssHandler);
				mxEvent.addListener(graph.cellEditor.textarea, 'mouseup', updateCssHandler);
				mxEvent.addListener(graph.cellEditor.textarea, 'keyup', updateCssHandler);
				updateCssHandler();
			}
		};
		
		// Updates toolbar and handles possible errors
		var cellEditorStopEditing = graph.cellEditor.stopEditing;
		graph.cellEditor.stopEditing = function(cell, trigger)
		{
			try
			{
				cellEditorStopEditing.apply(this, arguments);
				updateToolbar();
			}
			catch (e)
			{
				ui.handleError(e);
			}
		};
		
	    // Enables scrollbars and sets cursor style for the container
		graph.container.setAttribute('tabindex', '0');
	   	graph.container.style.cursor = 'default';

		// Workaround for page scroll if embedded via iframe
		if (window.self === window.top && graph.container.parentNode != null)
		{
			try
			{
				graph.container.focus();
			}
			catch (e)
			{
				// ignores error in old versions of IE
			}
		}
	
	   	// Keeps graph container focused on mouse down
	   	var graphFireMouseEvent = graph.fireMouseEvent;
	   	graph.fireMouseEvent = function(evtName, me, sender)
	   	{
			try
			{
				if (evtName == mxEvent.MOUSE_DOWN)
				{
					this.container.focus();
				}
				
				graphFireMouseEvent.apply(this, arguments);
			}
			catch (e)
			{
				ui.handleError(e);
			}
	   	};

		// Adds error handling for foldCells
		var graphFoldCells = graph.foldCells;
		graph.foldCells = function(collapse, recurse, cells, checkFoldable, evt)
		{
			try
			{
				graphFoldCells.apply(this, arguments);
			}
			catch (e)
			{
				ui.handleError(e);
			}
		};
	
	   	// Configures automatic expand on mouseover
		graph.popupMenuHandler.autoExpand = true;
	
	    // Installs context menu
		if (this.menus != null)
		{
			graph.popupMenuHandler.factoryMethod = mxUtils.bind(this, function(menu, cell, evt)
			{
				this.menus.createPopupMenu(menu, cell, evt);
			});
		}
		
		// Hides context menu
		var hideMenuHandler = function(evt)
		{
			graph.popupMenuHandler.hideMenu();
		};

		mxEvent.addGestureListeners(document, hideMenuHandler);

		this.destroyFunctions.push(function()
		{
			mxEvent.removeGestureListeners(document, hideMenuHandler);
		});
	
	    // Create handler for key events
		this.keyHandler = this.createKeyHandler(editor);
	    
		// Getter for key handler
		this.getKeyHandler = function()
		{
			return keyHandler;
		};

		graph.connectionHandler.addListener(mxEvent.CONNECT, function(sender, evt)
		{
			var cells = [evt.getProperty('cell')];
			
			if (evt.getProperty('terminalInserted'))
			{
				cells.push(evt.getProperty('terminal'));

				// The copy of the source at the end of the arrow counts for the
				// recent shapes like an insert
				ui.addRecentShapesOfCopies([evt.getProperty('terminal')]);

				window.setTimeout(function()
				{
					if (ui.hoverIcons != null)
					{
						ui.hoverIcons.update(graph.view.getState(cells[cells.length - 1]));
					}
				}, 0);
			}
			
			ui.pasteNewCellStyles(cells);
		});

		// The copies of a drag with the clone key count for the recent shapes
		// like an insert (see collectRecentShapesOfCopies)
		var graphHandlerMoveCells = graph.graphHandler.moveCells;

		graph.graphHandler.moveCells = function(cells, dx, dy, clone)
		{
			var args = arguments;

			return (clone) ? ui.collectRecentShapesOfCopies(mxUtils.bind(this, function()
			{
				return graphHandlerMoveCells.apply(this, args);
			})) : graphHandlerMoveCells.apply(this, arguments);
		};

		// Shows current edge style and shape in toolbar. The images are computed
		// lazily as the first update may come before the first styleChanged event
		// and Format.js is not available in the viewer (lightbox without toolbar)
		var edgeStyleImage = null;
		var edgeShapeImage = null;

		var updateEdgeImages = mxUtils.bind(this, function()
		{
			if (this.toolbar != null)
			{
				var ss = this.getSelectionState();

				if (graph.isEnabled() && ss.edges.length > 0)
				{
					if (this.toolbar.edgeStyleMenu != null)
					{
						var src = this.getImageForEdgeStyle(ss.style);

						if (ss.edges.length == 1 && ss.style[mxConstants.STYLE_SHAPE] == 'arrow')
						{
							src = Format.straightImage.src;
						}

						this.toolbar.edgeStyleMenu.style.backgroundImage = 'url(' + src + ')';
					}

					if (this.toolbar.edgeShapeMenu != null)
					{
						this.toolbar.edgeShapeMenu.style.backgroundImage = 'url(' +
							this.getImageForEdgeShape(ss.style) + ')';
					}
				}
				else
				{
					if (this.toolbar.edgeStyleMenu != null)
					{
						if (edgeStyleImage == null)
						{
							edgeStyleImage = this.getImageForEdgeStyle(graph.currentEdgeStyle);
						}

						this.toolbar.edgeStyleMenu.style.backgroundImage =
							'url(' + edgeStyleImage + ')';
					}

					if (this.toolbar.edgeShapeMenu != null)
					{
						if (edgeShapeImage == null)
						{
							edgeShapeImage = this.getImageForEdgeShape(graph.currentEdgeStyle);
						}

						this.toolbar.edgeShapeMenu.style.backgroundImage ='url(' + edgeShapeImage + ')';
					}
				}
			}
		});

		graph.selectionModel.addListener(mxEvent.CHANGE, updateEdgeImages);
		graph.getModel().addListener(mxEvent.CHANGE, updateEdgeImages);

		this.addListener('styleChanged', mxUtils.bind(this, function(sender, evt)
		{
			var force = evt.getProperty('force');
			
			// Checks if edges and/or vertices were modified
			if (this.updateDefaultStyle || force)
			{
				graph.copyCellStyles(evt.getProperty('cells'),
					evt.getProperty('keys'), evt.getProperty('values'),
					graph.currentVertexStyle, graph.currentEdgeStyle,
					vertexStyleIgnored, edgeStyleIgnored, evt.getProperty('edgeLabel'),
					force);

				// A font color written into the current vertex style of a named
				// theme with textDefault (Teal or Navy of Simple) ends the default
				// font color of new text, also if it is the font color of the theme:
				// a picked font color stays (pasteTextDefaultFontColor). Undo and redo
				// of the theme keep it, as they swap the marker with the current
				// styles (Format.CurrentStyleChange). Fusion has its own listener
				// (installSimpleCalm in SimpleCalm.js)
				var keys = evt.getProperty('keys');
				var values = evt.getProperty('values');
				var index = (keys != null) ? mxUtils.indexOf(keys, mxConstants.STYLE_FONTCOLOR) : -1;
				var current = graph.currentVertexStyle;

				if (index >= 0 && values != null && current != null &&
					graph.textDefaultVertexStyle === current &&
					current[mxConstants.STYLE_FONTCOLOR] == values[index])
				{
					graph.textDefaultVertexStyle = null;
					graph.textDefaultFontColor = null;
				}
			}

			if (this.toolbar != null)
			{
				this.toolbar.setFontName(graph.currentVertexStyle['fontFamily'] ||
					Menus.prototype.defaultFont);
				this.toolbar.setFontSize(graph.currentVertexStyle['fontSize'] ||
					Menus.prototype.defaultFontSize);
				var ss = this.getSelectionState();
				
				if (this.toolbar.edgeStyleMenu != null)
				{
					edgeStyleImage = this.getImageForEdgeStyle(graph.currentEdgeStyle);

					if (ss.edges.length == 0)
					{
						this.toolbar.edgeStyleMenu.style.backgroundImage = 'url(' + edgeStyleImage + ')';
					}
				}
				
				if (this.toolbar.edgeShapeMenu != null)
				{
					edgeShapeImage = this.getImageForEdgeShape(graph.currentEdgeStyle);

					if (ss.edges.length == 0)
					{
						this.toolbar.edgeShapeMenu.style.backgroundImage = 'url(' + edgeShapeImage + ')';
					}
				}
			}
		}));
		
		// Update font size and font family labels
		if (this.toolbar != null)
		{
			var update = mxUtils.bind(this, function()
			{
				var ff = graph.currentVertexStyle['fontFamily'] || 'Helvetica';
				var fs = String(graph.currentVertexStyle['fontSize'] || '12');
			    	var state = graph.getView().getState(graph.getSelectionCell());
			    	
			    	if (state != null)
			    	{
			    		ff = state.style[mxConstants.STYLE_FONTFAMILY] || ff;
			    		fs = state.style[mxConstants.STYLE_FONTSIZE] || fs;
			    		
			    		if (ff.length > 10)
			    		{
			    			ff = ff.substring(0, 8) + '...';
			    		}
			    	}
			    	
			    	this.toolbar.setFontName(ff);
			    	this.toolbar.setFontSize(fs);
			});
			
		    graph.getSelectionModel().addListener(mxEvent.CHANGE, update);
		    graph.getModel().addListener(mxEvent.CHANGE, update);
		}
		
		// Makes sure the current layer is visible when cells are added
		graph.addListener(mxEvent.CELLS_ADDED, function(sender, evt)
		{
			var cells = evt.getProperty('cells');
			var parent = evt.getProperty('parent');
			
			if (parent != null && graph.getModel().isLayer(parent) &&
				!graph.isCellVisible(parent) && cells != null &&
				cells.length > 0)
			{
				graph.getModel().setVisible(parent, true);
			}
		});
		
		// Selects parent layer for current selection
		if (Graph.selectParentLayer)
		{
			graph.selectionModel.addListener(mxEvent.CHANGE, function()
			{
				if (graph.isEnabled() && !graph.isSelectionEmpty())
				{
					var layer = graph.getLayerForCells(graph.getSelectionCells());

					if (layer != null)
					{
						graph.setDefaultParent(layer);
					}
				}
			});
		}

		// Global handler to hide the current menu
		this.gestureHandler = mxUtils.bind(this, function(evt)
		{
			if (this.isHideCurrentMenuEvent(evt))
			{
				this.hideCurrentMenu();
			}
		});
		
		mxEvent.addGestureListeners(document, this.gestureHandler);
	
		// Updates the editor UI after the window has been resized or the orientation changes
		// Timeout is workaround for old IE versions which have a delay for DOM client sizes.
		var resizeThread = null;

		this.resizeHandler = mxUtils.bind(this, function()
	   	{
			if (resizeThread != null)
			{
				window.clearTimeout(resizeThread);
			}

			resizeThread = window.setTimeout(mxUtils.bind(this, function()
			{
				resizeThread = null;
				this.windowResized();
			}), 100);
	   	});
		
	   	mxEvent.addListener(window, 'resize', this.resizeHandler);
	   	
	   	this.orientationChangeHandler = mxUtils.bind(this, function()
	   	{
	   		this.refresh();
	   	});
	   	
	   	mxEvent.addListener(window, 'orientationchange', this.orientationChangeHandler);
	   	
		// Workaround for bug on iOS see
		// http://stackoverflow.com/questions/19012135/ios-7-ipad-safari-landscape-innerheight-outerheight-layout-issue
		if (mxClient.IS_IOS && !window.navigator.standalone && typeof Menus !== 'undefined')
		{
			this.scrollHandler = mxUtils.bind(this, function()
		   	{
		   		window.scrollTo(0, 0);
		   	});
			
		   	mxEvent.addListener(window, 'scroll', this.scrollHandler);
		}
	
		/**
		 * Sets the initial scrollbar locations after a file was loaded.
		 */
		this.editor.addListener('resetGraphView', mxUtils.bind(this, function()
		{
			this.resetScrollbars();
		}));
		
		/**
		 * Repaints the grid.
		 */
		this.addListener('gridEnabledChanged', mxUtils.bind(this, function()
		{
			graph.view.validateBackground();
		}));
		
		this.addListener('backgroundColorChanged', mxUtils.bind(this, function()
		{
			graph.view.validateBackground();
		}));
	
		/**
		 * Repaints the grid.
		 */
		graph.addListener('gridSizeChanged', mxUtils.bind(this, function()
		{
			if (graph.isGridEnabled())
			{
				graph.view.validateBackground();
			}
		}));
		
	   	// Resets UI, updates action and menu states
	   	this.editor.resetGraph();
	}

	this.init();
	
	if (!graph.standalone)
	{
		this.open();
	}
};

/**
 * Global config that specifies if the compact UI elements should be used.
 */
 EditorUi.compactUi = true;

 /**
  * Static method for pasing PNG files.
  */
 EditorUi.parsePng = function(f, fn, error)
 {
	 var pos = 0;
	 
	 function fread(d, count)
	 {
		 var start = pos;
		 pos += count;
		 
		 return d.substring(start, pos);
	 };
	 
	 // Reads unsigned long 32 bit big endian
	 function _freadint(d)
	 {
		 var bytes = fread(d, 4);
		 
		 return (bytes.charCodeAt(3) + (bytes.charCodeAt(2) << 8) +
			 (bytes.charCodeAt(1) << 16) + (bytes.charCodeAt(0) << 24)) >>> 0;
	 };
	 
	 // Checks signature
	 if (fread(f,8) != String.fromCharCode(137) + 'PNG' + String.fromCharCode(13, 10, 26, 10))
	 {
		 if (error != null)
		 {
			 error();
		 }
		 
		 return;
	 }
	 
	 // Reads header chunk
	 fread(f,4);
	 
	 if (fread(f,4) != 'IHDR')
	 {
		 if (error != null)
		 {
			 error();
		 }
		 
		 return;
	 }
	 
	 fread(f, 17);
	 
	 do
	 {
		 var n = _freadint(f);
		 var type = fread(f,4);
		 
		 if (fn != null)
		 {
			 if (fn(pos - 8, type, n))
			 {
				 break;
			 }
		 }
		 
		 var value = fread(f,n);
		 fread(f,4);
		 
		 if (type == 'IEND')
		 {
			 break;
		 }
	 }
	 while (n);
 };
 
// Extends mxEventSource
mxUtils.extend(EditorUi, mxEventSource);

/**
 * Specifies the size of the split bar.
 */
EditorUi.prototype.splitSize = (mxClient.IS_TOUCH || mxClient.IS_POINTER) ? 12 : 8;

/**
 * Specifies the width of the format panel should be enabled. Default is true.
 */
EditorUi.prototype.formatEnabled = true;

/**
 * Specifies the width of the format panel. Default is 240.
 */
EditorUi.prototype.formatWidth = 240;

/**
 * Specifies the default sidebar width.
 */
EditorUi.prototype.defaultSidebarWidth = Math.min(screen.width / 2,
	(urlParams['sidebar-entries'] != 'large') ? 232 : 242);

/**
 * Specifies the position of the horizontal split bar.
 */
EditorUi.prototype.hsplitPosition = (screen.width <= Editor.smallScreenWidth) ? 0 :
	EditorUi.prototype.defaultSidebarWidth;

/**
 * Specifies if animations are allowed in <executeLayout>. Default is true.
 */
EditorUi.prototype.allowAnimation = true;

/**
 * Default is 2.
 */
EditorUi.prototype.lightboxMaxFitScale = 2;

/**
 * Default is 4.
 */
EditorUi.prototype.lightboxVerticalDivider = 4;

/**
 * Specifies if single click on horizontal split should collapse sidebar. Default is false.
 */
EditorUi.prototype.hsplitClickEnabled = false;

/**
 * Whether the default styles should be updated when styles are changed. Default is true.
 */
EditorUi.prototype.updateDefaultStyle = false;

/**
 * Applies the current default styles to the given new cells: inserted cells
 * (cellsInserted), typed text (textInserted) and connections with the cells
 * they insert. Only the keys the cells do not set are written (see
 * Graph.pasteCellStyles). The optional target is the graph of the cells if
 * they are not in the diagram (the clones of a drag preview of the sidebar),
 * which gets the default styles of the diagram. New free text gets the
 * default font color of a named theme with textDefault
 * (pasteTextDefaultFontColor).
 */
EditorUi.prototype.pasteNewCellStyles = function(cells, target)
{
	var graph = this.editor.graph;

	this.pasteTextDefaultFontColor(cells, target, function()
	{
		if (target != null)
		{
			target.pasteCellStyles(cells, graph.currentVertexStyle, graph.currentEdgeStyle,
				null, graph.pasteEdgeStyle, graph.pasteStylesToText);
		}
		else
		{
			graph.pasteCellStyles(cells);
		}
	});
};

/**
 * Runs fn, which pastes the current styles to the given new cells, and then
 * gives the new free text without a font color of its own the default font
 * color while the current vertex style is that of a named theme with
 * textDefault (Teal and Navy, whose light font is for their dark fills;
 * graph.textDefaultVertexStyle, kept by identity, see
 * DiagramStylePanel.applyNamedGraphStyle) with the font color of the theme
 * (graph.textDefaultFontColor: a font color picked since with
 * updateDefaultStyle stays, and a pick of any font color drops the marker,
 * see the listener of styleChanged), as the text of the page got it:
 * pasteNewCellStyles and the shapes of the shape picker. The optional target
 * is the graph of the cells if they are not in the diagram. Fusion has its
 * own (pasteTextDefaultStyles in SimpleCalm.js).
 */
EditorUi.prototype.pasteTextDefaultFontColor = function(cells, target, fn)
{
	var graph = this.editor.graph;
	var current = graph.currentVertexStyle;
	var g = (target != null) ? target : graph;
	var texts = [];

	if (current != null && graph.textDefaultVertexStyle === current &&
		current[mxConstants.STYLE_FONTCOLOR] != null &&
		current[mxConstants.STYLE_FONTCOLOR] == graph.textDefaultFontColor &&
		typeof g.isFreeTextCell === 'function')
	{
		for (var i = 0; i < cells.length; i++)
		{
			if (g.isFreeTextCell(cells[i]) && !/(^|;)fontColor=/.test(g.model.getStyle(cells[i])))
			{
				texts.push(cells[i]);
			}
		}
	}

	if (texts.length > 0)
	{
		g.model.beginUpdate();
	}

	try
	{
		fn();

		for (var i = 0; i < texts.length; i++)
		{
			var style = g.model.getStyle(texts[i]);
			var match = /(?:^|;)fontColor=([^;]*)/.exec(style);

			if (match != null && match[1] == current[mxConstants.STYLE_FONTCOLOR])
			{
				g.model.setStyle(texts[i], mxUtils.setStyle(style,
					mxConstants.STYLE_FONTCOLOR, 'default'));
			}
		}
	}
	finally
	{
		if (texts.length > 0)
		{
			g.model.endUpdate();
		}
	}
};

/**
 * Hook for the cell that a shape picker without a callback has just added to
 * the diagram with addCell (the double-click picker, its search and Insert >
 * Shape...), inside the model update of the insert. addCell fires no
 * cellsInserted, so the cell does not get pasteNewCellStyles. This
 * implementation does nothing.
 */
EditorUi.prototype.shapePickerCellAdded = function(cell) { };

/**
 * Whether the default styles should be updated when styles are changed. Default is true.
 */
EditorUi.prototype.spaceDown = false;

/**
 * Whether the default styles should be updated when styles are changed. Default is true.
 */
EditorUi.prototype.shiftDown = false;

/**
 * Installs the listeners to update the action states.
 */
EditorUi.prototype.init = function()
{
	var graph = this.editor.graph;
	
	if (!graph.standalone)
	{
		if (urlParams['shape-picker'] != '0')
		{
			this.installShapePicker();
		}

		this.installLineMarkerMenu();
		
		// Hides tooltips and connection points when scrolling
		var pageBreaksUpdate = null;

		mxEvent.addListener(graph.container, 'scroll', mxUtils.bind(this, function()
		{
			graph.tooltipHandler.hide();

			if (graph.connectionHandler != null && graph.connectionHandler.constraintHandler != null)
			{
				graph.connectionHandler.constraintHandler.reset();
			}

			// Redraws the clipped page breaks if the visible area is no
			// longer within the area covered by the last update
			if (graph.pageBreakCoverage != null && pageBreaksUpdate == null)
			{
				var b = graph.pageBreakCoverage;
				var c = graph.container;

				if (c.scrollLeft < b.x || c.scrollTop < b.y ||
					c.scrollLeft + c.clientWidth > b.x + b.width ||
					c.scrollTop + c.clientHeight > b.y + b.height)
				{
					pageBreaksUpdate = window.requestAnimationFrame(function()
					{
						pageBreaksUpdate = null;
						graph.updatePageBreaks(graph.pageBreaksVisible, 0, 0);
					});
				}
			}
		}));
		
		// Hides tooltip on escape
		graph.addListener(mxEvent.ESCAPE, mxUtils.bind(this, function()
		{
			graph.tooltipHandler.hide();
			var rb = graph.getRubberband();
			
			if (rb != null)
			{
				rb.cancel();
			}
		}));
		
		mxEvent.addListener(graph.container, 'keydown', mxUtils.bind(this, function(evt)
		{
			this.onKeyDown(evt);
			this.onKeyPress(evt);
		}));

		// Shows a focus ring if the diagram gets the focus from another control
		// with the keyboard (eg. Tab) until the next click or until a selected
		// cell takes the focus (the typing shim shows the cell handles instead)
		mxEvent.addListener(graph.container, 'focus', function(evt)
		{
			try
			{
				if (document.activeElement == graph.container && evt.relatedTarget != null &&
					!mxUtils.isAncestorNode(graph.container, evt.relatedTarget) &&
					graph.container.matches(':focus-visible'))
				{
					graph.container.classList.add('geFocusVisible');
				}
			}
			catch (e)
			{
				// ignores unsupported :focus-visible
			}
		});

		var removeFocusRing = function()
		{
			graph.container.classList.remove('geFocusVisible');
		};

		mxEvent.addListener(graph.container, 'blur', removeFocusRing);
		mxEvent.addGestureListeners(graph.container, removeFocusRing);

		// Hidden textarea that captures keyboard input (including IME) when a
		// cell is selected but not being edited. This ensures the OS engages
		// IME from the very first keystroke on CJK and other input methods.
		this.installTypingShim();
		this.installScreenReaderSupport();

		// Updates action states
		this.addUndoListener();
		this.addBeforeUnloadListener();
		
		graph.getSelectionModel().addListener(mxEvent.CHANGE, mxUtils.bind(this, function()
		{
			this.updateActionStates();
		}));
		
		graph.getModel().addListener(mxEvent.CHANGE, mxUtils.bind(this, function()
		{
			this.updateActionStates();
		}));
		
		// Changes action states after change of default parent
		var graphSetDefaultParent = graph.setDefaultParent;
		var ui = this;
		
		this.editor.graph.setDefaultParent = function()
		{
			graphSetDefaultParent.apply(this, arguments);
			ui.updateActionStates();
		};
		
		// Hack to make showLinkDialog and editLink available in vertex handler
		graph.showLinkDialog = mxUtils.bind(ui, ui.showLinkDialog);
		graph.editLink = ui.actions.get('editLink').funct;
		
		this.updateActionStates();

		// Clipboard overrides mxClipboard globally and must not be installed
		// by read-only chromeless instances (e.g. presentation mode, lightbox),
		// otherwise destroying them leaves mxClipboard.copy/cut/paste pointing
		// at a dead ui and breaks clipboard in the surviving editor.
		if (!this.editor.chromeless || this.editor.editable)
		{
			this.initClipboard();
		}

		this.initCanvas();
		
		if (this.format != null)
		{
			this.format.init();
		}
	}
};

/**
 * Returns information about the current selection.
 */
EditorUi.prototype.clearSelectionState = function()
{
	this.selectionState = null;
};

/**
 * Returns information about the current selection.
 */
EditorUi.prototype.getSelectionState = function()
{
	if (this.selectionState == null)
	{
		this.selectionState = this.editor.graph.cacheLockedStates(
			mxUtils.bind(this, this.createSelectionState));
	}
	
	return this.selectionState;
};

/**
 * Returns information about the current selection.
 */
EditorUi.prototype.createSelectionState = function()
{
	var graph = this.editor.graph;
	var cells = graph.getSelectionCells();
	var result = this.initSelectionState();
	var initial = true;
	
	for (var i = 0; i < cells.length; i++)
	{
		var style = graph.getCurrentCellStyle(cells[i]);
	
		if (mxUtils.getValue(style, mxConstants.STYLE_EDITABLE, '1') != '0')
		{
			this.updateSelectionStateForCell(result, cells[i], cells, initial);
			initial = false;
		}
	}

	this.updateSelectionStateForTableCells(result);

	if (Editor.enableCustomProperties)
	{
		// Null prototype: keyed by property names taken from the customProperties
		// attribute of a user object, and later deleted from during intersection
		result.customProperties = Object.create(null);
		var vertices = result.vertices;
		var edges = result.edges;
		
		for (var i = 0; i < vertices.length; i++) 
		{
			this.findCommonProperties(vertices[i],
				result.customProperties,
				i == 0, result);
		}
		
		for (var i = 0; i < edges.length; i++) 
		{
			this.findCommonProperties(edges[i], result.customProperties,
				vertices.length == 0 && i == 0, result);
		}
	}
	
	return result;
};

/**
 * Returns information about the current selection.
 */
EditorUi.prototype.findCommonProperties = function(cell, properties, addAll, sstate)
{
	var addProperties = mxUtils.bind(this, function(custProperties)
	{
		if (custProperties != null)
		{
			if (addAll)
			{
				for (var i = 0; i < custProperties.length; i++)
				{
					properties[custProperties[i].name] = custProperties[i];
				}
			}
			else
			{
				for (var key in properties)
				{
					if (key != null)
					{
						var found = false;
						
						for (var i = 0; i < custProperties.length; i++)
						{
							if (custProperties[i].name == key &&
								custProperties[i].type == properties[key].type)
							{
								found = true;
								break;
							}
						}
						
						if (!found)
						{
							delete properties[key];
						}
					}
				}
			}
		}
	});
	
	var graph = this.editor.graph;
	var view = graph.view;
	var state = view.getState(cell);
	
	if (state != null && state.shape != null)
	{
		// Adds common properties to all shapes
		if (!state.shape.commonCustomPropAdded)
		{
			state.shape.commonCustomPropAdded = true;

			// Copies the array of the shape prototype which is shared by all instances
			state.shape.customProperties = (state.shape.customProperties || []).slice();
			
			// Adds custom colors from stencils
			if (state.shape != null && state.shape.stencil != null &&
				state.shape.stencil.desc != null)
			{
				var stencil = state.shape.stencil
				var handledKeys = [];
				
				var getStencilColors = mxUtils.bind(this, function(nodeName)
				{
					var nodes = stencil.desc.getElementsByTagName(nodeName);
					var props = [];

					for (var i = 0; i < nodes.length; i++)
					{
						var name = nodes[i].getAttribute('color');

						// A node without a color attribute defines no custom property
						if (name != null && !mxUtils.isValidColor(name) && !handledKeys[name] &&
							name != 'fill' && name != 'stroke' && name != 'font')
						{
							handledKeys[name] = true;
							var label = nodes[i].getAttribute('name');
							label = (label != null) ? label :
								Editor.getLabelForStylename(name);
							var defaultValue = nodes[i].getAttribute('default');
							var defaultColor = stencil.getDefaultColorValue(
								nodes[i], graph);
							var undefinedValue = defaultValue;

							// If the value of the default attribute is none then the
							// style when the color is checked in the UI is 'default'
							if (defaultValue == mxConstants.NONE)
							{
								defaultValue = 'default';
							}

							// A name of the stencil is a name of its author, which
							// the panel shows as it is (getPropertyName)
							props.push({name: name, type: 'color', primary:
								nodes[i].getAttribute('primary') != 'false',
								defVal: defaultValue, defaultColor: defaultColor,
								undefinedColor: undefinedValue, dispName: label,
								userName: nodes[i].getAttribute('name') != null});
						}
					}
					
					return props;
				});

				Array.prototype.push.apply(state.shape.customProperties,
						getStencilColors('fillcolor'));
				Array.prototype.push.apply(state.shape.customProperties,
						getStencilColors('strokecolor'));
				Array.prototype.push.apply(state.shape.customProperties,
						getStencilColors('fontcolor'));

				// Adds boolean properties for conditional label bounds
				var lbNodes = stencil.desc.getElementsByTagName('labelBounds');

				for (var i = 0; i < lbNodes.length; i++)
				{
					var name = lbNodes[i].getAttribute('if');

					if (name != null && !handledKeys[name])
					{
						handledKeys[name] = true;
						state.shape.customProperties.push({name: name,
							dispName: (name == 'boundedLbl') ? 'Bounded label' :
							Editor.getLabelForStylename(name),
							type: 'bool', defVal: false});
					}
				}
			}

			// Adds common vertex/edge properties
			if (state.cell.vertex)
			{
				Array.prototype.push.apply(state.shape.customProperties,
					Editor.commonVertexProperties);					
			}
			else
			{
				Array.prototype.push.apply(state.shape.customProperties,
					Editor.commonEdgeProperties);
			}
		}

		addProperties(state.shape.customProperties);
	}
	
	//This currently is not needed but let's keep it in case we needed in the future
	var userCustomProp = cell.getAttribute('customProperties');
	
	if (userCustomProp != null)
	{
		try
		{
			var userProps = JSON.parse(userCustomProp);

			// The names of these properties are texts of the user, which the
			// panel shows as they are (getPropertyName); only a list, as the
			// length of another object is a value of the user
			for (var i = 0; Array.isArray(userProps) && i < userProps.length; i++)
			{
				if (userProps[i] != null && typeof userProps[i] === 'object')
				{
					userProps[i].userName = true;
				}
			}

			addProperties(userProps);
		}
		catch(e)
		{
			// ignore
		}
	}
};

/**
 * Returns information about the current selection.
 */
EditorUi.prototype.initSelectionState = function()
{
	return {vertices: [], edges: [], cells: [], x: null, y: null, width: null, height: null,
		style: {}, containsImage: false, containsLabel: false, fill: true, glass: true, html: true,
		rounded: true, autoSize: false, image: false, shadow: true, lineJumps: true, resizable: true,
		table: false, cell: false, row: false, movable: true, rotatable: true, stroke: true,
		swimlane: false, transparentBounds: false, unlocked: this.editor.graph.isEnabled(),
		connections: false, connectedEdges: false};
};

/**
 * Adds information about current selected table cells range.
 */
EditorUi.prototype.updateSelectionStateForTableCells = function(result)
{
	if (result.cells.length > 1 && result.cell)
	{
		var cells = mxUtils.sortCells(result.cells);
		var model = this.editor.graph.model;
		var parent = model.getParent(cells[0]);
		var table = model.getParent(parent);

		if (parent != null && table != null)
		{
			var col = parent.getIndex(cells[0]);
			var row = table.getIndex(parent);
			var lastspan = null;
			var colspan = 1;
			var rowspan = 1;
			var index = 0;

			var nextRowCell = (row < table.getChildCount() - 1) ?
				model.getChildAt(model.getChildAt(
					table, row + 1), col) : null;
			
			while (index < cells.length - 1)
			{
				var next = cells[++index];
				
				if (nextRowCell != null && nextRowCell == next &&
					(lastspan == null || colspan == lastspan))
				{
					lastspan = colspan;
					colspan = 0;
					rowspan++;
					parent = model.getParent(nextRowCell);
					nextRowCell = (row + rowspan < table.getChildCount()) ?
						model.getChildAt(model.getChildAt(
							table, row + rowspan), col) : null;
				}

				var state = this.editor.graph.view.getState(next);

				if (next == model.getChildAt(parent, col + colspan) && state != null &&
					mxUtils.getValue(state.style, 'colspan', 1) == 1 &&
					mxUtils.getValue(state.style, 'rowspan', 1) == 1)
				{
					colspan++;
				}
				else
				{
					break;
				}
			}

			if (index == rowspan * colspan - 1)
			{
				result.mergeCell = cells[0];
				result.colspan = colspan;
				result.rowspan = rowspan;
			}
		}
	}
};

/**
 * Returns information about the current selection.
 */
EditorUi.prototype.windowResized = function()
{
	window.setTimeout(mxUtils.bind(this, function()
	{
		if (this.editor != null && this.editor.graph != null)
		{
			this.editor.graph.sizeDidChange();
		}
	}), 0);
};

/**
 * Returns information about the current selection.
 */
EditorUi.prototype.createTimeout = function(timeout, fn, error)
{
	var acceptResponse = true;
	var result = null;

	var handleError = mxUtils.bind(this, function(e)
	{
		if (result.clear())
		{
			acceptResponse = false;
			// Value of App.ERROR_TIMEOUT, App is not defined in the viewer
			e = (e != null) ? e : {code: 'timeout',
				message: mxResources.get('timeout'),
				retry: mxUtils.bind(this, function()
				{
					this.createTimeout(timeout, fn, error);
				})};

			if (error != null)
			{
				error(e);
			}
			else
			{
				this.handleError(e);
			}
		}
	});
	
	var timeoutThread = window.setTimeout(handleError,
		(timeout != null) ? timeout : this.timeout);

	var result = {
		clear: function()
		{
			window.clearTimeout(timeoutThread);

			return acceptResponse;
		},
		isAlive: function()
		{
			return acceptResponse;
		}
	};

	if (fn != null)
	{
		this.tryAndHandle(mxUtils.bind(this, function()
		{
			fn(result);
		}), handleError);
	}

	return result;
};

/**
 * Returns information about the current selection.
 */
EditorUi.prototype.tryAndHandle = function(fn, error)
{
	try
	{
		fn();
	}
	catch (e)
	{
		if (error != null)
		{
			error(e);
		}
		else
		{
			this.handleError(e);
		}
	}
};

/**
 * Returns information about the current selection.
 */
EditorUi.prototype.removeUserDefinedDarkColors = function(cells, includeLabels, background)
{
	var graph = this.editor.graph;
	cells = (cells != null) ? cells : graph.getSelectionCells();
	var keys = Graph.colorStyles;

	// Label colors in styles follow the labels option like
	// the colors in HTML labels below
	if (!includeLabels)
	{
		keys = keys.filter(function(key)
		{
			return key != mxConstants.STYLE_FONTCOLOR &&
				key != mxConstants.STYLE_LABEL_BORDERCOLOR &&
				key != mxConstants.STYLE_LABEL_BACKGROUNDCOLOR;
		});
	}

	// Element for parsing HTML labels and implementing dark mode colors
	var tempDiv = document.createElement('div');
	
	graph.model.beginUpdate();
	try
	{
		for (var i = 0; i < cells.length; i++)
		{
			if (graph.model.isEdge(cells[i]) || graph.model.isVertex(cells[i]))
			{
				// Removes user-defined dark colors in styles
				var style = graph.getCellStyle(cells[i], false);

				if (style != null)
				{
					for (var j = 0; j < keys.length; j++)
					{
						try
						{
							var value = style[keys[j]];

							if (mxUtils.isLightDarkColor(value))
							{
								var cssColor = mxUtils.getLightDarkColor(value);
								graph.setCellStyles(keys[j], cssColor.light, [cells[i]]);
							}
						}
						catch (e)
						{
							// ignore
						}
					}
				}

				// Removes user-defined dark colors in labels
				if (includeLabels && graph.isHtmlLabel(cells[i]) &&
					mxUtils.getValue(style, 'html', '0') != '0')
				{
					tempDiv.innerHTML = Graph.sanitizeHtml(graph.getLabel(cells[i]));
					
					if (Graph.addLightDarkColors(tempDiv, null, null, function(elt, key, value)
					{
						if (mxUtils.isLightDarkColor(value))
						{
							var cssColor = mxUtils.getLightDarkColor(value);
							elt.style.setProperty(key, cssColor.light);

							return true;
						}
						else
						{
							return false;
						}
					}))
					{
						graph.cellLabelChanged(cells[i], tempDiv.innerHTML);
					}
				}
			}
		}
		
		// Removes user-defined dark background color
		if (background && mxUtils.isLightDarkColor(graph.background))
		{
			var cssColor = mxUtils.getLightDarkColor(graph.background);
			var change = new ChangePageSetup(this, cssColor.light);
			change.ignoreImage = true;

			graph.model.execute(change);
		}
	}
	finally
	{
		graph.model.endUpdate();
	}

	return cells;
};

/**
 * Returns information about the current selection.
 */
EditorUi.prototype.updateSelectionStateForCell = function(result, cell, cells, initial)
{
	var graph = this.editor.graph;
	result.cells.push(cell);
	
	if (graph.getModel().isVertex(cell))
	{
		result.connections = result.connections || graph.model.getEdgeCount(cell) > 0;
		result.unlocked = result.unlocked && !graph.isCellLocked(cell);
		result.resizable = result.resizable && graph.isCellResizable(cell);
		result.rotatable = result.rotatable && graph.isCellRotatable(cell);
		result.movable = result.movable && graph.isCellMovable(cell) &&
			!graph.isTableRow(cell) && !graph.isTableCell(cell);
		result.swimlane = result.swimlane || graph.isSwimlane(cell);
		result.transparentBounds = result.transparentBounds || graph.isTransparentBounds(cell);
		result.table = result.table || graph.isTable(cell);
		result.cell = result.cell || graph.isTableCell(cell);
		result.row = result.row || graph.isTableRow(cell);
		result.vertices.push(cell);
		var geo = graph.getCellGeometry(cell);
		
		if (geo != null)
		{
			if (geo.width > 0)
			{
				if (result.width == null)
				{
					result.width = geo.width;
				}
				else if (result.width != geo.width)
				{
					result.width = '';
				}
			}
			else
			{
				result.containsLabel = true;
			}
			
			if (geo.height > 0)
			{
				if (result.height == null)
				{
					result.height = geo.height;
				}
				else if (result.height != geo.height)
				{
					result.height = '';
				}
			}
			else
			{
				result.containsLabel = true;
			}
			
			if (!geo.relative || geo.offset != null)
			{
				var x = (geo.relative) ? geo.offset.x : geo.x;
				var y = (geo.relative) ? geo.offset.y : geo.y;
				
				if (result.x == null)
				{
					result.x = x;
				}
				else if (result.x != x)
				{
					result.x = '';
				}
				
				if (result.y == null)
				{
					result.y = y;
				}
				else if (result.y != y)
				{
					result.y = '';
				}
			}
		}
	}
	else if (graph.getModel().isEdge(cell))
	{
		result.edges.push(cell);
		result.connections = true;
		result.resizable = false;
		result.rotatable = false;
		result.movable = false;
		// Tracks edges with at least one connected end so that the turn action
		// can rotate fully unconnected edges by 90 degrees (see issue #5076)
		result.connectedEdges = result.connectedEdges ||
			graph.model.getTerminal(cell, true) != null ||
			graph.model.getTerminal(cell, false) != null;
	}

	var state = graph.view.getState(cell);
	
	if (state != null)
	{
		result.html = result.html && graph.isHtmlLabel(cell);
		result.autoSize = result.autoSize || graph.isAutoSizeState(state);
		result.glass = result.glass && graph.isGlassState(state);
		result.rounded = result.rounded && graph.isRoundedState(state);
		result.lineJumps = result.lineJumps && graph.isLineJumpState(state);
		result.image = result.image || graph.isImageState(state);
		result.shadow = result.shadow && graph.isShadowState(state);
		result.fill = result.fill && graph.isFillState(state);
		result.gradient = result.fill && graph.isGradientState(state);
		result.stroke = result.stroke && graph.isStrokeState(state);
		
		var shape = mxUtils.getValue(state.style, mxConstants.STYLE_SHAPE, null);
		result.containsImage = result.containsImage || shape == 'image';
		graph.mergeStyle(state.style, result.style, initial);
	}
};

/**
 * Returns true if the given cells can show the fine-tuning of their flow
 * animation (the flow rows of the Format panel and of More in every theme):
 * one or more connectors that are not locked and that all have the
 * animation on.
 */
EditorUi.prototype.isFlowAnimationCells = function(cells)
{
	var graph = this.editor.graph;
	var result = cells != null && cells.length > 0;

	for (var i = 0; result && i < cells.length; i++)
	{
		result = graph.model.isEdge(cells[i]) && !graph.isCellLocked(cells[i]) &&
			mxUtils.getValue(graph.getCurrentCellStyle(cells[i]), 'flowAnimation', '0') == '1';
	}

	return result;
};

/**
 * Returns the values and the changes of the flow animation of the given
 * connectors, which the flow rows of the Format panel and of More show in
 * every theme with the rules of the flow rows of Fusion: the type (off,
 * dash, dot or ring), the speed as a step from -2 (four times slower) to 2
 * (four times faster than the default duration of the type), the direction
 * (normal, reverse or alternate), the repeat of dots and rings ('1' for
 * loop, '0' for once), their count and their size. A value that differs
 * between the connectors is null, but the speed and the size, which are
 * those of the first connector (hasSize checks the size of each). Each set
 * function changes the keys of the flow animation (flowAnimation,
 * flowAnimationType, flowAnimationDuration, flowAnimationDirection,
 * flowAnimationLoop, flowAnimationCount and flowAnimationSize) of each
 * connector that can be changed in one edit, defaults left out, and fires
 * styleChanged. The slot of dots and rings in the flow cycle of the page
 * (flowAnimationSlot, 0 for none) and the number of slots of the cycle
 * (flowAnimationSlotCount, 0 for the highest slot of the page, see
 * Graph.getFlowSlotCycle) are numbers, or null if they differ; the rows
 * show the number of slots of the cycle (getCycleCount).
 */
EditorUi.prototype.createFlowAnimationModel = function(cells)
{
	var ui = this;
	var graph = this.editor.graph;

	var getTypeKey = function(style)
	{
		var type = mxUtils.getValue(style, 'flowAnimationType', 'dash');

		return (type == 'dot' || type == 'ring') ? type : 'dash';
	};

	var getType = function(style)
	{
		return (mxUtils.getValue(style, 'flowAnimation', '0') != '1') ? 'off' : getTypeKey(style);
	};

	// Default duration of a type (see Editor.commonEdgeProperties)
	var getDefaultDuration = function(type)
	{
		return (type == 'dot' || type == 'ring') ? Graph.defaultFlowRingDuration : 500;
	};

	// The speed as a step: the duration is the default of the type times 2^-step
	var getStep = function(style)
	{
		var duration = parseFloat(mxUtils.getValue(style, 'flowAnimationDuration', NaN));

		return (isFinite(duration) && duration > 0) ? -Math.log(duration /
			getDefaultDuration(getTypeKey(style))) / Math.LN2 : 0;
	};

	var getSize = function(style)
	{
		var size = parseFloat(mxUtils.getValue(style, 'flowAnimationSize', NaN));
		var sw = mxUtils.getNumber(style, mxConstants.STYLE_STROKEWIDTH, 1);
		sw = (isFinite(sw)) ? sw : 1;

		return (isFinite(size) && size >= 0) ? size : ((getTypeKey(style) == 'dot') ?
			Math.max(Graph.defaultFlowDotSize, 3 * sw) :
			Math.max(Graph.defaultFlowRingSize, 4 * sw));
	};

	// The slot in the flow cycle and the number of slots, 0 for none
	var getSlot = function(style)
	{
		return graph.getFlowAnimationSlot(style);
	};

	var getSlotCount = function(style)
	{
		// A number of 22 digits or more is in exponent notation (see
		// Graph.getFlowAnimationSlot)
		var value = Math.floor(parseFloat(mxUtils.getValue(style, 'flowAnimationSlotCount', 0)));

		return (value > 0) ? Math.min(value, Graph.maxFlowSlotCount) : 0;
	};

	// The value of all connectors or null if they differ
	var common = function(fn)
	{
		var result = null;

		for (var i = 0; i < cells.length; i++)
		{
			var value = fn(graph.getCurrentCellStyle(cells[i]));

			if (i > 0 && value !== result)
			{
				return null;
			}

			result = value;
		}

		return result;
	};

	var first = function(fn)
	{
		return (cells.length > 0) ? fn(graph.getCurrentCellStyle(cells[0])) : null;
	};

	// One edit with the keys that fn returns for each connector
	var edit = function(fn)
	{
		graph.stopEditing(false);
		graph.getModel().beginUpdate();

		try
		{
			var edges = graph.getEditableCells(cells);
			var keys = [];
			var values = [];

			for (var i = 0; i < edges.length; i++)
			{
				var change = fn(graph.getCurrentCellStyle(edges[i]));

				for (var key in change)
				{
					graph.setCellStyles(key, change[key], [edges[i]]);

					if (i == 0)
					{
						keys.push(key);
						values.push(change[key]);
					}
				}
			}

			ui.fireEvent(new mxEventObject('styleChanged', 'keys', keys,
				'values', values, 'cells', edges));
		}
		finally
		{
			graph.getModel().endUpdate();
		}
	};

	return {
		getType: function()
		{
			return common(getType);
		},
		getSpeed: function()
		{
			return first(getStep);
		},
		getDirection: function()
		{
			return common(function(style)
			{
				return mxUtils.getValue(style, 'flowAnimationDirection', 'normal');
			});
		},
		getLoop: function()
		{
			return common(function(style)
			{
				return (mxUtils.getValue(style, 'flowAnimationLoop', '1') == '0') ? '0' : '1';
			});
		},
		getCount: function()
		{
			return common(function(style)
			{
				return String(parseInt(mxUtils.getValue(style, 'flowAnimationCount', 1)));
			});
		},
		getSize: function()
		{
			return first(getSize);
		},
		// True if each connector has the given size, so a size that only the
		// first one has applies to the others (Codex's review of #1679)
		hasSize: function(value)
		{
			return common(getSize) === value;
		},
		// Off ends the animation; a type keeps the speed of each connector
		setType: function(type)
		{
			edit(function(style)
			{
				if (type == 'off')
				{
					return {flowAnimation: '0'};
				}
				else
				{
					var step = getStep(style);
					var change = {flowAnimation: '1', flowAnimationType: (type == 'dash') ? null : type};

					if (mxUtils.getValue(style, 'flowAnimationDuration', null) != null)
					{
						change.flowAnimationDuration = (step == 0) ? null :
							Math.round(getDefaultDuration(type) * Math.pow(2, -step));
					}

					return change;
				}
			});
		},
		// The duration of each connector from the default of its own type
		setSpeed: function(step)
		{
			edit(function(style)
			{
				return {flowAnimationDuration: (step == 0) ? null :
					Math.round(getDefaultDuration(getTypeKey(style)) * Math.pow(2, -step))};
			});
		},
		setDirection: function(value)
		{
			edit(function()
			{
				return {flowAnimationDirection: (value == 'normal') ? null : value};
			});
		},
		setLoop: function(value)
		{
			edit(function()
			{
				return {flowAnimationLoop: (value == '1') ? null : '0'};
			});
		},
		setCount: function(value)
		{
			value = Math.max(1, Math.min(Graph.maxFlowRingCount, Math.round(value)));

			edit(function()
			{
				return {flowAnimationCount: (value == 1) ? null : String(value)};
			});
		},
		setSize: function(value)
		{
			value = Math.max(0, Math.min(Graph.maxFlowRingSize, value));

			edit(function()
			{
				return {flowAnimationSize: value};
			});
		},
		getSlot: function()
		{
			return common(getSlot);
		},
		getSlotCount: function()
		{
			return common(getSlotCount);
		},
		// True if each connector has a slot, which ignores Repeat and the count
		hasSlot: function()
		{
			for (var i = 0; i < cells.length; i++)
			{
				if (getSlot(graph.getCurrentCellStyle(cells[i])) == 0)
				{
					return false;
				}
			}

			return cells.length > 0;
		},
		// The number of slots of the cycle of the page
		getCycleCount: function()
		{
			return graph.getFlowSlotCycle().count;
		},
		// 0 takes the connectors out of the cycle with their number of slots
		setSlot: function(value)
		{
			value = (isFinite(value)) ? Math.max(0, Math.min(Graph.maxFlowSlotCount,
				Math.round(value))) : 0;

			edit(function()
			{
				return (value > 0) ? {flowAnimationSlot: String(value)} :
					{flowAnimationSlot: null, flowAnimationSlotCount: null};
			});
		},
		// A number up to the highest slot of the page has no effect, so it
		// removes the key. The higher counts of the other connectors of the
		// page would keep the cycle longer, so they are removed in the same
		// edit and the cycle has the given number of slots.
		setSlotCount: function(value)
		{
			value = (isFinite(value)) ? Math.max(0, Math.min(Graph.maxFlowSlotCount,
				Math.round(value))) : 0;
			var maxSlot = graph.getFlowSlotCycle().maxSlot;
			value = (value > maxSlot) ? value : 0;
			var count = Math.max(value, maxSlot);
			var others = [];

			graph.view.states.visit(function(key, state)
			{
				if (graph.model.isEdge(state.cell) && mxUtils.indexOf(cells, state.cell) < 0 &&
					graph.getFlowAnimationSlot(state.style) > 0 && parseFloat(mxUtils.getValue(
					state.style, 'flowAnimationSlotCount', 0)) > count)
				{
					others.push(state.cell);
				}
			});

			graph.stopEditing(false);
			graph.getModel().beginUpdate();

			try
			{
				others = graph.getEditableCells(others);

				if (others.length > 0)
				{
					graph.setCellStyles('flowAnimationSlotCount', null, others);
				}

				edit(function()
				{
					return {flowAnimationSlotCount: (value > 0) ? String(value) : null};
				});
			}
			finally
			{
				graph.getModel().endUpdate();
			}
		}
	};
};

/**
 * Returns true if the given event should start editing. This implementation returns true.
 */
EditorUi.prototype.installShapePicker = function()
{
	var graph = this.editor.graph;
	var ui = this;

	// Uses this event to process mouseDown to check the selection state before it is changed
	graph.addListener(mxEvent.FIRE_MOUSE_EVENT, mxUtils.bind(this, function(sender, evt)
	{
		if (evt.getProperty('eventName') == 'mouseDown')
		{
			ui.hideShapePicker();
		}
	}));

	var hidePicker = mxUtils.bind(this, function()
	{
		ui.hideShapePicker(true);
	});
	
	graph.addListener('wheel', hidePicker);
	graph.addListener(mxEvent.ESCAPE, hidePicker);
	graph.view.addListener(mxEvent.SCALE, hidePicker);
	graph.view.addListener(mxEvent.SCALE_AND_TRANSLATE, hidePicker);
	graph.getSelectionModel().addListener(mxEvent.CHANGE, hidePicker);
	
	// Counts as popup menu
	var popupMenuHandlerIsMenuShowing = graph.popupMenuHandler.isMenuShowing;
	 
	graph.popupMenuHandler.isMenuShowing = function()
	{
		return popupMenuHandlerIsMenuShowing.apply(this, arguments) ||
			ui.shapePicker != null || ui.currentMenu != null;
	};
	
	// Adds dbl click dialog for inserting shapes
	var graphDblClick = graph.dblClick;
	
	graph.dblClick = function(evt, cell)
	{
		if (this.isEnabled())
		{
			// Offers a shape to connect when double clicking an unconnected edge
			// terminal (edge line or an orthogonal/elbow terminal handle, which
			// routes here; straight-edge handles are handled via the edge handler)
			var terminal = (cell != null && ui.sidebar != null && !mxEvent.isShiftDown(evt) &&
				!graph.isCellLocked(cell) && graph.getLockedGroupAncestor(
				graph.model.getParent(cell)) == null) ?
				ui.getDoubleClickTerminalForEvent(evt, cell) : null;

			if (cell == null && ui.sidebar != null && !mxEvent.isShiftDown(evt) &&
				!graph.isCellLocked(graph.getDefaultParent()))
			{
				var pt = mxUtils.convertPoint(this.container, mxEvent.getClientX(evt), mxEvent.getClientY(evt));
				mxEvent.consume(evt);

				// Asynchronous to avoid direct insert after double tap
				window.setTimeout(mxUtils.bind(this, function()
				{
					ui.showShapePicker(pt.x, pt.y);
				}), 30);
			}
			else if (terminal != null)
			{
				mxEvent.consume(evt);

				// Asynchronous to avoid direct insert after double tap
				window.setTimeout(mxUtils.bind(this, function()
				{
					ui.showShapePickerForEdgeTerminal(cell, terminal.source, terminal.point);
				}), 30);
			}
			else
			{
				graphDblClick.apply(this, arguments);
			}
		}
	};

	// Shows the shape picker for double click on a straight-edge terminal handle
	// (fired by mxEdgeHandler.removePoint for unconnected terminals)
	graph.addListener('doubleClickEdgeTerminal', mxUtils.bind(this, function(sender, evt)
	{
		var cell = evt.getProperty('cell');
		var point = evt.getProperty('point');

		if (cell != null && point != null && !graph.isCellLocked(cell) &&
			graph.getLockedGroupAncestor(graph.model.getParent(cell)) == null)
		{
			var source = evt.getProperty('source');

			// Asynchronous to avoid direct insert after double tap
			window.setTimeout(mxUtils.bind(this, function()
			{
				ui.showShapePickerForEdgeTerminal(cell, source, point);
			}), 30);
		}
	}));

	if (this.hoverIcons != null)
	{
		// Shows the shape picker after hovering an arrow
		var thread = null;

		var cancelHoverPicker = function()
		{
			if (thread != null)
			{
				window.clearTimeout(thread);
				thread = null;
			}
		};

		this.hoverIcons.addListener('reset', mxUtils.bind(this, function()
		{
			// Removed arrows fire no mouseleave
			cancelHoverPicker();

			if (this.hoverIcons.shapePickerHoverDiv != null)
			{
				this.hoverIcons.shapePickerHoverDiv = null;
				ui.hideShapePicker(true);
			}
		}));
		var hoverIconsDrag = this.hoverIcons.drag;
		
		this.hoverIcons.drag = function()
		{
			// Not all browsers fire mouseleave for the arrow that is hidden
			// on mouse down, and the picker would replace the one of the click
			cancelHoverPicker();
			ui.hideShapePicker();
			hoverIconsDrag.apply(this, arguments);
		};
		
		var hoverIconsExecute = this.hoverIcons.execute;
		
		this.hoverIcons.execute = function(state, dir, me)
		{
			var evt = me.getEvent();

			// Nothing for arrows shown before the icons were suspended (eg. a
			// locked diagram, see HoverIcons.execute)
			if (this.isSuspended())
			{
				this.reset();
			}
			else if (!this.graph.isCloneEvent(evt) && !mxEvent.isShiftDown(evt))
			{
				this.graph.connectVertex(state.cell, dir, this.graph.defaultEdgeLength, evt, null, null, mxUtils.bind(this, function(x, y, execute)
				{
					var temp = graph.getCompositeParent(state.cell);
					var geo = graph.getCellGeometry(temp);
					me.consume();
					
					while (temp != null && graph.model.isVertex(temp) && geo != null && geo.relative)
					{
						var cell = temp;
						temp = graph.model.getParent(cell)
						geo = graph.getCellGeometry(temp);
					}
					
					// Asynchronous to avoid direct insert after double tap
					window.setTimeout(mxUtils.bind(this, function()
					{
						this.shapePickerHoverDiv = ui.showShapePicker(
							me.getGraphX(), me.getGraphY(), temp, mxUtils.bind(this, function(cell)
							{
								execute(cell);
								
								if (ui.hoverIcons != null)
								{
									ui.hoverIcons.update(graph.view.getState(cell));
								}
							}), dir);
					}), 30);
				}), mxUtils.bind(this, function(result)
				{
					this.graph.selectCellsForConnectVertex(result, evt, this);
				}));
			}
			else
			{
				// The copy of the clone key counts for the recent shapes like an insert
				var args = arguments;

				ui.collectRecentShapesOfCopies(mxUtils.bind(this, function()
				{
					hoverIconsExecute.apply(this, args);
				}));
			}
		};

		this.hoverIcons.addListener('focus', mxUtils.bind(this, function(sender, evt)
		{
			cancelHoverPicker();

			thread = window.setTimeout(mxUtils.bind(this, function()
			{
				thread = null;
				var arrow = evt.getProperty('arrow');
				var dir = evt.getProperty('direction');
				var mouseEvent = evt.getProperty('event');

				// Hidden or removed arrows have no position for the picker
				if (arrow.parentNode == null || arrow.style.display == 'none' ||
					this.hoverIcons.currentState == null)
				{
					return;
				}

				var rect = arrow.getBoundingClientRect();
				var offset = mxUtils.getOffset(graph.container);
				var x = graph.container.scrollLeft + rect.x - offset.x;
				var y = graph.container.scrollTop + rect.y - offset.y;

				var temp = graph.getCompositeParent((this.hoverIcons.currentState != null) ?
					this.hoverIcons.currentState.cell : null);
				var div = ui.showShapePicker(x, y, temp, mxUtils.bind(this, function(cell)
				{
					if (cell != null)
					{
						graph.connectVertex(temp, dir, graph.defaultEdgeLength,
							mouseEvent, true, false, null, function(cells)
						{
							graph.selectCellsForConnectVertex(cells);

							if (ui.hoverIcons != null)
							{
								ui.hoverIcons.update(graph.view.getState(cell));
							}
						}, cell);
					}
				}), dir, true);

				if (div != null)
				{
					this.centerShapePicker(div, rect, x, y, dir);
					this.hoverIcons.shapePickerHoverDiv = div;
					mxUtils.setOpacity(div, 30);

					mxEvent.addListener(div, 'mouseenter', function()
					{
						mxUtils.setOpacity(div, 100);
					});

					mxEvent.addListener(div, 'mouseleave', function()
					{
						ui.hideShapePicker();
					});
				}
			}), Editor.shapePickerHoverDelay);
		}));

		this.hoverIcons.addListener('blur', cancelHoverPicker);
	}

	// Shows shape picker when connect handle is clicked (not dragged)
	var connectHandleDragged = false;

	graph.addMouseListener(
	{
		mouseDown: mxUtils.bind(this, function(sender, me)
		{
			connectHandleDragged = false;
		}),
		mouseMove: mxUtils.bind(this, function(sender, me)
		{
			if (graph.connectHandleClickState != null &&
				graph.connectionHandler != null &&
				graph.connectionHandler.shape != null)
			{
				connectHandleDragged = true;
			}
		}),
		mouseUp: mxUtils.bind(this, function(sender, me)
		{
			var state = graph.connectHandleClickState;
			graph.connectHandleClickState = null;

			// Not if the graph was disabled between the press and the release
			// (eg. a locked diagram, jgraph/drawio#5865)
			if (state != null && !connectHandleDragged && graph.isEnabled())
			{
				var evt = me.getEvent();

				if (!graph.isCloneEvent(evt) && !mxEvent.isShiftDown(evt))
				{
					var dir = mxConstants.DIRECTION_EAST;
					var temp = graph.getCompositeParent(state.cell);
					var geo = graph.getCellGeometry(temp);

					while (temp != null && graph.model.isVertex(temp) && geo != null && geo.relative)
					{
						temp = graph.model.getParent(temp);
						geo = graph.getCellGeometry(temp);
					}

					graph.connectVertex(state.cell, dir, graph.defaultEdgeLength, evt, null, true,
						mxUtils.bind(this, function(x, y, execute)
					{
						me.consume();

						// Asynchronous to avoid direct insert after double tap
						window.setTimeout(mxUtils.bind(this, function()
						{
							ui.showShapePicker(me.getGraphX(), me.getGraphY(), temp,
								mxUtils.bind(this, function(cell)
							{
								execute(cell);

								if (ui.hoverIcons != null)
								{
									ui.hoverIcons.update(graph.view.getState(cell));
								}
							}), dir);
						}), 30);
					}), mxUtils.bind(this, function(result)
					{
						graph.selectCellsForConnectVertex(result, evt);
					}));
				}
			}

			connectHandleDragged = false;
		})
	});
};

/**
 * Returns {point, source} for an unconnected terminal of the given edge cell
 * that is within tolerance of the given double click event, otherwise null.
 * The point is in absolute (scaled) coordinates as used by the shape picker.
 */
EditorUi.prototype.getDoubleClickTerminalForEvent = function(evt, cell)
{
	var graph = this.editor.graph;

	if (evt != null && cell != null && graph.model.isEdge(cell))
	{
		var state = graph.view.getState(cell);

		if (state != null && state.absolutePoints != null &&
			state.absolutePoints.length >= 2)
		{
			var pt = mxUtils.convertPoint(graph.container,
				mxEvent.getClientX(evt), mxEvent.getClientY(evt));
			var tol = graph.tolerance + mxConstants.HANDLE_SIZE;

			for (var i = 0; i < 2; i++)
			{
				var source = (i == 0);

				if (graph.model.getTerminal(cell, source) == null)
				{
					var abs = state.absolutePoints[source ? 0 :
						state.absolutePoints.length - 1];

					if (abs != null && Math.abs(abs.x - pt.x) <= tol &&
						Math.abs(abs.y - pt.y) <= tol)
					{
						return {point: abs.clone(), source: source};
					}
				}
			}
		}
	}

	return null;
};

/**
 * Shows the shape picker at an unconnected edge terminal and connects the
 * picked shape to that terminal. Replaces the default insert-label / remove-
 * point behaviour for double clicks on a dangling edge endpoint or its handle.
 * The point is in absolute (scaled) coordinates.
 */
EditorUi.prototype.showShapePickerForEdgeTerminal = function(edge, source, point)
{
	var ui = this;
	var graph = this.editor.graph;

	this.showShapePicker(point.x, point.y, null, mxUtils.bind(this, function(clone)
	{
		if (clone != null)
		{
			var geo = clone.geometry;

			if (geo != null)
			{
				// Centers the new shape on the edge terminal point
				geo.x = graph.snap(Math.round(point.x / graph.view.scale) -
					graph.view.translate.x - geo.width / 2);
				geo.y = graph.snap(Math.round(point.y / graph.view.scale) -
					graph.view.translate.y - geo.height / 2);
			}

			graph.model.beginUpdate();
			try
			{
				graph.addCell(clone);

				if (graph.model.isVertex(clone) && graph.isAutoSizeCell(clone))
				{
					graph.updateCellSize(clone);
				}

				// Connects the unconnected edge terminal to the new shape
				graph.model.setTerminal(edge, clone, source);

				// Clears the now obsolete fixed terminal point
				var egeo = graph.getCellGeometry(edge);

				if (egeo != null && egeo.getTerminalPoint(source) != null)
				{
					egeo = egeo.clone();
					egeo.setTerminalPoint(null, source);
					graph.model.setGeometry(edge, egeo);
				}
			}
			finally
			{
				graph.model.endUpdate();
			}

			graph.setSelectionCell(clone);
			graph.scrollCellToVisible(clone);
			graph.startEditing(clone);

			if (ui.hoverIcons != null)
			{
				ui.hoverIcons.update(graph.view.getState(clone));
			}
		}
	}), null, false, null, false, false,
		this.getCellsForShapePicker(null, false, false), {cell: edge, source: source});
};

/**
 * Creates a temporary graph instance for rendering off-screen content.
 */
EditorUi.prototype.centerShapePicker = function(div, rect, x, y, dir)
{
	if (dir == mxConstants.DIRECTION_EAST || dir == mxConstants.DIRECTION_WEST)
	{
		div.style.width = '40px';
	}

	var r2 = div.getBoundingClientRect();

	if (dir == mxConstants.DIRECTION_NORTH)
	{
		x -= r2.width / 2 - 10;
		y -= r2.height + 6;
	}
	else if (dir == mxConstants.DIRECTION_SOUTH)
	{
		x -= r2.width / 2 - 10;
		y += rect.height + 6;
	}
	else if (dir == mxConstants.DIRECTION_WEST)
	{
		x -= r2.width + 6;
		y -= r2.height / 2 - 10;
	}
	else if (dir == mxConstants.DIRECTION_EAST)
	{
		x += rect.width + 6;
		y -= r2.height / 2 - 10;
	}

	div.style.left = x + 'px';
	div.style.top = y + 'px';
};

/**
 * Creates a temporary graph instance for rendering off-screen content.
 */
EditorUi.prototype.showShapePicker = function(x, y, source, callback, direction, hovering,
	getInsertLocationFn, showEdges, startEditing, cells, connectEdge)
{
	var div = null;

	if (!this.editor.graph.freehand.isDrawing())
	{
		showEdges = showEdges || source == null;
		cells = (cells != null) ? cells :
			this.getCellsForShapePicker(source, hovering, showEdges);

		div = this.createShapePicker(x, y, source, callback, direction, mxUtils.bind(this, function()
		{
			this.hideShapePicker();
		}), cells, hovering, getInsertLocationFn, showEdges, startEditing, connectEdge);
		
		if (div != null)
		{
			if (this.hoverIcons != null && !hovering)
			{
				this.hoverIcons.reset();
			}
			
			var graph = this.editor.graph;
			graph.popupMenuHandler.hideMenu();
			graph.tooltipHandler.hideTooltip();
			this.hideCurrentMenu();
			this.hideShapePicker();
			
			this.shapePickerCallback = callback;
			this.shapePicker = div;

			// Hides the inline toolbar while a shape picker that was opened
			// with a click is shown, eg. after a click on a hover icon
			if (!hovering && this.inlineToolbar != null)
			{
				this.inlineToolbar.setSuspended(true);
			}
		}
	}

	return div;
};

/**
 * Creates a temporary graph instance for rendering off-screen content.
 */
EditorUi.prototype.createShapePicker = function(x, y, source, callback, direction,
	afterClick, cells, hovering, getInsertLocationFn, showEdges, startEditing, connectEdge)
{
	startEditing = (startEditing != null) ? startEditing : true;
	var graph = this.editor.graph;
	var div = null;

	getInsertLocationFn = (getInsertLocationFn != null) ? getInsertLocationFn : function(cells)
	{
		var cell = cells[0];
		var w = 0;
		var h = 0;
		var geo = cell.geometry;

		if (geo != null)
		{	
			if (graph.model.isEdge(cell))
			{
				var pt = geo.getTerminalPoint(false);
				geo = new mxRectangle(0, 0, pt.x, pt.y);
			}

			w = geo.width / 2;
			h = geo.height / 2;
		}

		return new mxPoint(graph.snap(Math.round(x / graph.view.scale) - graph.view.translate.x - w),
			graph.snap(Math.round(y / graph.view.scale) - graph.view.translate.y - h));
	};
	
	// The entries are styled and rendered with the sidebar's scratch graph,
	// so a chromeless editor without a sidebar has no shape picker
	if (cells != null && cells.length > 0 && this.sidebar != null)
	{
		var ui = this;
		var graph = this.editor.graph;
		div = document.createElement('div');
		var sourceState = graph.view.getState(source);
		var style = (source != null && (sourceState == null ||
			!graph.isTransparentState(sourceState))) ?
			graph.copyStyle(source) : null;
		
		// Do not place entry under pointer for touch devices
		div.className = 'geShapePicker';
		div.setAttribute('title', mxResources.get('sidebarTooltip'));
		div.style.left = Math.round(x) + 'px';
		div.style.top = Math.round(y) + 'px';

		// Disables built-in pan and zoom on touch devices
		if (mxClient.IS_POINTER)
		{
			div.style.touchAction = 'none';
		}

		if (!hovering)
		{
			mxUtils.setPrefixedStyle(div.style, 'transform', 'translate(-22px,-22px)');
		}
		
		graph.container.appendChild(div);

		// Items and click handlers of the shapes (see insertShapeForTyping)
		var items = [];

		var addCell = mxUtils.bind(this, function(cell)
		{
			// Wrapper needed to catch events
			var node = document.createElement('a');
			div.appendChild(node);

			var fixed = cell.shapePickerKeepStyle;
			var styleOnly = cell.shapePickerStyleOnly;
			delete cell.shapePickerKeepStyle;
			delete cell.shapePickerStyleOnly;

			if (!fixed)
			{
				if (style != null && urlParams['sketch'] != '1')
				{
					this.sidebar.graph.pasteStyle(style, [cell]);
				}
				else
				{
					// New free text of a named theme with textDefault gets the
					// default font color here too, as addCell fires no
					// cellsInserted (see shapePickerCellAdded)
					this.pasteTextDefaultFontColor([cell], this.sidebar.graph, mxUtils.bind(this, function()
					{
						this.sidebar.graph.pasteCellStyles([cell],
							graph.currentVertexStyle,
							graph.currentEdgeStyle, null, null,
							graph.pasteStylesToText);
					}));
				}
			}

			var geo = cell.geometry;
			
			if (graph.model.isEdge(cell))
			{
				var pt = geo.getTerminalPoint(false);
				geo = new mxRectangle(0, 0, pt.x, pt.y);
			}
			
			if (geo != null)
			{
				// Typed is true for a keystroke that types the label of the shape,
				// which inserts it like a click without the modifier keys and lets
				// the browser type the character (see insertShapeForTyping)
				var click = mxUtils.bind(this, function(evt, typed)
				{
					// A picker shown before the graph was disabled (eg. a locked
					// diagram) closes and inserts nothing, and the click does not
					// reach Sidebar.itemClicked (jgraph/drawio#5865)
					if (!graph.isEnabled())
					{
						this.hideShapePicker();

						if (!typed)
						{
							mxEvent.consume(evt);
						}
					}
					else if (typed || !mxEvent.isAltDown(evt) || graph.getSelectionCount() != 1)
					{
						this.sidebar.addRecentShapes([cell]);

						if (!typed && mxEvent.isShiftDown(evt) && (source != null ||
							!graph.isSelectionEmpty()))
						{
							var temp = graph.getEditableCells((source != null) ?
								[source] : graph.getSelectionCells());
							// Shapes that replace only the style keep the children
							// and the size of the shapes (see Graph.updateShapes)
							graph.updateShapes((styleOnly) ? graph.model.cloneCell(cell, false) : cell,
								temp, false, (styleOnly) ? Graph.cellStyles : null);
						}
						else
						{
							var clone = graph.cloneCell(cell);

							if (callback != null)
							{
								callback(clone);
							}
							else
							{
								var pt = getInsertLocationFn([clone]);

								if (graph.model.isEdge(clone))
								{
									clone.geometry.translate(pt.x, pt.y);
								}
								else
								{
									clone.geometry.x = pt.x;
									clone.geometry.y = pt.y;
								}
								
								graph.model.beginUpdate();
								try
								{
									graph.addCell(clone);
									ui.shapePickerCellAdded(clone);

									if (graph.model.isVertex(clone) &&
										graph.isAutoSizeCell(clone))
									{
										graph.updateCellSize(clone);
									}
								}
								finally
								{
									graph.model.endUpdate();
								}
								
								graph.setSelectionCell(clone);
								graph.scrollCellToVisible(clone);
								
								if (startEditing)
								{
									graph.startEditing(clone);
								}
								
								if (ui.hoverIcons != null)
								{
									ui.hoverIcons.update(graph.view.getState(clone));
								}
							}
						}
						
						if (afterClick != null)
						{
							afterClick(evt);
						}

						if (!typed)
						{
							mxEvent.consume(evt);
						}
					}
				});

				var temp = this.sidebar.createVertexTemplateFromCells([cell],
					geo.width, geo.height, '', true, false, null, true,
					click, 25, 25, null, null, source, connectEdge);
				items.push({elt: temp, click: click});

				// Name for screen readers, eg. Ellipse, or the text of the label, eg. Text
				var label = graph.getIndexableText([cell]);

				if (label.length == 0)
				{
					var shape = mxUtils.getValue(graph.getCellStyle(cell),
						mxConstants.STYLE_SHAPE, mxConstants.SHAPE_RECTANGLE);
					shape = (graph.model.isEdge(cell)) ? 'connection' :
						((shape == mxConstants.SHAPE_LABEL) ? mxConstants.SHAPE_RECTANGLE : shape);
					label = mxResources.get(shape, null, Editor.getLabelForStylename(shape));
				}

				temp.setAttribute('aria-label', label);
				temp.style.display = 'flex';
				temp.style.alignItems = 'center';
				temp.style.justifyContent = 'center';
				node.appendChild(temp);
			}
		});
		
		for (var i = 0; i < (hovering ? Math.min(cells.length, 4) : cells.length); i++)
		{
			addCell(cells[i]);
		}

		// Inserts the focused or else the first shape for a keystroke that types
		// its label (see typeIntoShapePicker). Editing that starts here gets the focus
		// before the browser types the character (see mxCellEditor.editByTyping),
		// else the inserted shape is selected and the typing shim gets it.
		div.insertShapeForTyping = function(evt)
		{
			var item = (items.length > 0) ? items[0] : null;

			for (var i = 0; i < items.length; i++)
			{
				if (mxUtils.isAncestorNode(items[i].elt, document.activeElement))
				{
					item = items[i];
					break;
				}
			}

			if (item != null)
			{
				graph.cellEditor.editByTyping = true;

				try
				{
					item.click(evt, true);
				}
				finally
				{
					graph.cellEditor.editByTyping = false;
				}
			}
		};

		// Tab and Shift+Tab move between the shapes and Escape closes the picker
		// (see Sidebar.addClickHandler for the arrow keys, Enter and Space)
		mxEvent.addListener(div, 'keydown', mxUtils.bind(this, function(evt)
		{
			if (evt.keyCode == 9 /* Tab */ && !mxEvent.isAltDown(evt) &&
				!mxEvent.isControlDown(evt) && !mxEvent.isMetaDown(evt))
			{
				var items = this.sidebar.getKeyboardItems(div);
				var index = mxUtils.indexOf(items, document.activeElement);

				if (items.length > 0)
				{
					items[mxUtils.mod(index + ((mxEvent.isShiftDown(evt)) ?
						-1 : 1), items.length)].focus();
				}

				mxEvent.consume(evt);
			}
			else if (evt.keyCode == 27 /* Escape */)
			{
				this.hideShapePicker();
				mxEvent.consume(evt);
			}
		}));
		
		var b = graph.container.scrollTop + graph.container.offsetHeight;
		var dy = div.offsetTop + div.clientHeight - b;
		
		if (dy > 0)
		{
			div.style.top = Math.max(graph.container.scrollTop + 22, y - dy) + 'px';
		}
		
		var r = graph.container.scrollLeft + graph.container.offsetWidth;
		var dx = div.offsetLeft + div.clientWidth - r;
		
		if (dx > 0)
		{
			div.style.left = Math.max(graph.container.scrollLeft + 22, x - dx) + 'px';
		}
	}
	
	return div;
};

/**
 * Creates a temporary graph instance for rendering off-screen content.
 */
EditorUi.prototype.defaultShapePickerEntries = null;

/**
 * Creates cells for the shape picker popup.
 */
EditorUi.prototype.getCellsForShapePicker = function(cell, hovering, showEdges)
{
	var graph = this.editor.graph;

	var createVertex = mxUtils.bind(this, function(style, w, h, value)
	{
		return graph.createVertex(null, null, value || '', 0, 0, w || 120, h || 60, style, false);
	});

	var createEdge = mxUtils.bind(this, function(style, y, value)
	{
		var cell = new mxCell(value || '', new mxGeometry(0, 0, graph.defaultEdgeLength + 20, 0), style);
		cell.geometry.setTerminalPoint(new mxPoint(0, 0), true);
		cell.geometry.setTerminalPoint(new mxPoint(cell.geometry.width, (y != null) ? y : 0), false);
		cell.geometry.points = (y != null) ? [new mxPoint(cell.geometry.width / 2, y)] : [];
		cell.geometry.relative = true;
		cell.edge = true;

		return cell;
	});

	// Creates a clone of the source cell and moves it to the origin
	if (cell != null)
	{
		try
		{
			cell = graph.cloneCell(cell);

			if (graph.model.isVertex(cell) && cell.geometry != null)
			{
				cell.geometry.x = 0;
				cell.geometry.y = 0;
			}
		}
		catch (e)
		{
			cell = null;
		}
	}

	if (this.defaultShapePickerEntries != null)
	{
		var vertices = [];
		var edges = [];

		var createUserObject = function(value)
		{
			if (value != null && typeof value === 'object')
			{
				var doc = mxUtils.createXmlDocument();
				var obj = doc.createElement('UserObject');

				for (var key in value)
				{
					if (value.hasOwnProperty(key))
					{
						obj.setAttribute(key, value[key]);
					}
				}

				if (obj.getAttribute('label') == null)
				{
					obj.setAttribute('label', '');
				}

				return obj;
			}

			return value;
		};

		for (var i = 0; i < this.defaultShapePickerEntries.length; i++)
		{
			var entry = this.defaultShapePickerEntries[i];

			if (entry != null && entry.style != null)
			{
				var value = createUserObject(entry.value);

				if (entry.edge)
				{
					edges.push(createEdge(entry.style, entry.y, value));
				}
				else
				{
					var vertex = createVertex(entry.style, entry.width,
						entry.height, value);

					if (entry.keepStyle)
					{
						vertex.shapePickerKeepStyle = true;
					}

					vertices.push(vertex);
				}
			}
		}

		// Prepend cloned source cell or use first configured vertex entry
		if (cell != null)
		{
			vertices[0] = cell;
		}

		var cells = vertices;

		if (showEdges)
		{
			cells = cells.concat(edges);
		}

		return cells;
	}

	// Shapes of the palette of the given shape or basic shapes
	var shapes = (cell != null) ? this.getPaletteCellsForShapePicker(cell) : null;

	if (cell == null)
	{
		cell = createVertex(graph.appendFontSize(Editor.defaultTextStyle,
			graph.vertexFontSize), 60, 30, 'Text');
	}

	var cells = (shapes != null) ? [cell].concat(shapes) : [cell, createVertex('whiteSpace=wrap;html=1;'),
		createVertex('ellipse;whiteSpace=wrap;html=1;shapeInside=1;', 80, 80),
		createVertex('rhombus;whiteSpace=wrap;html=1;shapeInside=1;', 80, 80),
		createVertex('rounded=1;whiteSpace=wrap;html=1;'),
		createVertex('shape=parallelogram;perimeter=parallelogramPerimeter;whiteSpace=wrap;html=1;shapeInside=1;fixedSize=1;'),
		createVertex('shape=trapezoid;perimeter=trapezoidPerimeter;whiteSpace=wrap;html=1;shapeInside=1;fixedSize=1;', 120, 60),
		createVertex('shape=hexagon;perimeter=hexagonPerimeter2;whiteSpace=wrap;html=1;shapeInside=1;fixedSize=1;', 120, 80),
		createVertex('shape=step;perimeter=stepPerimeter;whiteSpace=wrap;html=1;shapeInside=1;fixedSize=1;', 120, 80),
		createVertex('shape=process;whiteSpace=wrap;html=1;backgroundOutline=1;'),
		createVertex('triangle;whiteSpace=wrap;html=1;shapeInside=1;', 60, 80),
		createVertex('shape=document;whiteSpace=wrap;html=1;boundedLbl=1;', 120, 80),
		createVertex('shape=tape;whiteSpace=wrap;html=1;', 120, 100),
		createVertex('ellipse;shape=cloud;whiteSpace=wrap;html=1;perimeter=cloudPerimeter;', 120, 80),
		createVertex('shape=singleArrow;whiteSpace=wrap;html=1;arrowWidth=0.4;arrowSize=0.4;', 80, 60),
		createVertex('shape=waypoint;sketch=0;size=6;pointerEvents=1;points=[];fillColor=none;resizable=0;' +
			'rotatable=0;perimeter=centerPerimeter;snapToPoint=1;', 20, 20)];

	if (showEdges)
	{
		cells = cells.concat([
			createEdge('edgeStyle=none;orthogonalLoop=1;jettySize=auto;html=1;'),
			createEdge('edgeStyle=none;orthogonalLoop=1;jettySize=auto;html=1;endArrow=classic;startArrow=classic;endSize=8;startSize=8;'),
			createEdge('edgeStyle=none;orthogonalLoop=1;jettySize=auto;html=1;shape=flexArrow;rounded=1;startSize=8;endSize=8;'),
			createEdge('edgeStyle=segmentEdgeStyle;endArrow=classic;html=1;curved=0;rounded=0;endSize=8;startSize=8;sourcePerimeterSpacing=0;targetPerimeterSpacing=0;',
				this.editor.graph.defaultEdgeLength / 2)
		]);
	}

	return cells;
};

/**
 * Maximum number of shapes of a palette after the given shape in the shape
 * picker (see getPaletteCellsForShapePicker). Default is 15, which fills four
 * rows of four shapes with the given shape.
 */
EditorUi.prototype.maxShapePickerPaletteCells = 15;

/**
 * Returns the cells for the shape picker after the given shape if it is a
 * shape of a palette of the sidebar other than the basic shapes (see
 * getShapePickerMatch and Sidebar.isBasicLibrary), else null: the shapes of
 * the library of the shape on the current page, the most used first (see
 * getUsedShapeStyles), the recent shapes of the library (see
 * Sidebar.getRecentShapes) and the shapes of the library for the shape
 * picker (see Sidebar.getPickerShapes), without the given shape. The cells
 * have the size and style of their palette with the formatting of the given
 * shape (see getPaletteStyle), which the shape picker keeps and sets as it is
 * on the shapes that the cells replace, which keep their children and size,
 * eg. the attributes of classes (see Graph.updateShapes).
 */
EditorUi.prototype.getPaletteCellsForShapePicker = function(cell)
{
	var graph = this.editor.graph;
	var sidebar = this.sidebar;
	var style = graph.model.getStyle(cell);
	var matches = (sidebar != null && graph.model.isVertex(cell)) ?
		sidebar.getShapeMatches(style) : null;
	var result = [];

	// Shapes that are only in the basic library have the basic shapes
	if (matches != null && matches.some(function(match) { return !sidebar.isBasicLibrary(match.lib.id); }))
	{
		var used = this.getUsedShapeStyles();
		var match = this.getShapePickerMatch(matches, used);
		var lib = match.lib;

		if (!sidebar.isBasicLibrary(lib.id))
		{
			var previous = sidebar.getPaletteShape(style, function(temp)
			{
				return temp === lib;
			});

			// Shapes of the library on the page by the number of shapes
			var counts = new mxDictionary();
			var usedShapes = [];

			for (var i = 0; i < used.styles.length; i++)
			{
				var entry = sidebar.getPaletteShape(used.styles[i], function(temp)
				{
					return temp.id == lib.id;
				});

				if (entry != null)
				{
					if (counts.get(entry) == null)
					{
						usedShapes.push(entry);
					}

					counts.put(entry, (counts.get(entry) || 0) + used.counts[used.styles[i]]);
				}
			}

			usedShapes.sort(function(a, b)
			{
				return mxUtils.compareNumbers(counts.get(b), counts.get(a));
			});

			var entries = [];

			var addEntries = mxUtils.bind(this, function(list)
			{
				for (var i = 0; i < list.length && entries.length <
					this.maxShapePickerPaletteCells; i++)
				{
					if ((list[i].name != match.name || list[i].key != match.key) &&
						mxUtils.indexOf(entries, list[i]) < 0)
					{
						entries.push(list[i]);
					}
				}
			});

			addEntries(usedShapes);
			addEntries(sidebar.getRecentShapes(lib.id));
			addEntries(sidebar.getPickerShapes(lib, previous));

			for (var i = 0; i < entries.length; i++)
			{
				var clone = graph.cloneCell(entries[i].cell);
				clone.style = this.getPaletteStyle(cell, entries[i], previous);
				clone.shapePickerKeepStyle = true;
				clone.shapePickerStyleOnly = true;
				result.push(clone);
			}
		}
	}

	return (result.length > 0) ? result : null;
};

/**
 * Returns the match of a shape (see Sidebar.getShapeMatches) whose library
 * has the most shapes on the current page, where each shape counts for the
 * libraries of all its matches (see getUsedShapeStyles), or the first match.
 * Shapes may be in several libraries, eg. the classes of UML are lists of the
 * General palette and of ER.
 */
EditorUi.prototype.getShapePickerMatch = function(matches, used)
{
	var counts = Object.create(null);

	for (var i = 0; i < used.styles.length; i++)
	{
		var temp = this.sidebar.getShapeMatches(used.styles[i]);
		var seen = Object.create(null);

		for (var j = 0; temp != null && j < temp.length; j++)
		{
			var id = temp[j].lib.id;

			if (seen[id] == null)
			{
				seen[id] = true;
				counts[id] = (counts[id] || 0) + used.counts[used.styles[i]];
			}
		}
	}

	var result = matches[0];

	for (var i = 1; i < matches.length; i++)
	{
		if ((counts[matches[i].lib.id] || 0) > (counts[result.lib.id] || 0))
		{
			result = matches[i];
		}
	}

	return result;
};

/**
 * Maximum number of styles of the shapes on the current page for the shape
 * picker (see getUsedShapeStyles). Default is 1000.
 */
EditorUi.prototype.maxShapePickerStyles = 1000;

/**
 * Returns the styles of the shapes on the current page, the most used first
 * and at most maxShapePickerStyles, and the number of shapes for each style
 * as an object with styles and counts. Edges and their labels, rows and
 * cells of tables, children of stack layouts, eg. the attributes of classes,
 * and other parts of shapes are not counted.
 */
EditorUi.prototype.getUsedShapeStyles = function()
{
	var graph = this.editor.graph;
	var model = graph.model;
	var counts = Object.create(null);
	var styles = [];
	var queue = [model.getRoot()];

	for (var i = 0; i < queue.length; i++)
	{
		var parent = queue[i];
		var childCount = model.getChildCount(parent);
		var parts = childCount > 0 && model.isVertex(parent) && (graph.isStack(parent) ||
			graph.isTable(parent) || graph.isTableRow(parent));

		for (var j = 0; j < childCount; j++)
		{
			var child = model.getChildAt(parent, j);

			if (!model.isEdge(child))
			{
				var style = model.getStyle(child);

				if (model.isVertex(child) && !parts && typeof style === 'string' &&
					mxUtils.getValue(graph.getCurrentCellStyle(child), 'part', '0') != '1')
				{
					if (counts[style] == null)
					{
						counts[style] = 0;
						styles.push(style);
					}

					counts[style]++;
				}

				queue.push(child);
			}
		}
	}

	styles.sort(function(a, b)
	{
		return mxUtils.compareNumbers(counts[b], counts[a]);
	});

	if (styles.length > this.maxShapePickerStyles)
	{
		styles.length = this.maxShapePickerStyles;
	}

	return {styles: styles, counts: counts};
};

/**
 * Returns the style of the given entry of a palette (see
 * Sidebar.getPaletteShapes) for the given shape: the style of the entry with
 * its label perimeter (see Graph.addLabelPerimeters), the HTML labels of the
 * shape, and the values of Graph.cellStyles, word wrap, perimeter, eg. the
 * outline perimeter of an image, and label position that the shape changed
 * from its previous entry, or all of these values that the shape sets if
 * there is no previous entry. Values are compared with the values of named
 * styles and the default style. Values of a group in
 * Graph.cellStyleGroups are kept together. A changed label position is kept
 * with the alignment and the label perimeter, which the Format panel sets
 * together, while a changed alignment alone keeps the label position of the
 * entry and is kept only where the label of the entry is centered or placed as
 * in the shape. The colors of a palette, such as the colors of the AWS
 * categories, are not kept, and the values of the palette are ignored when
 * shapes are found in palettes (see Sidebar.getKeyStyle).
 */
EditorUi.prototype.getPaletteStyle = function(cell, entry, previous)
{
	var graph = this.editor.graph;

	// Returns the style of the entry as inserted from the sidebar
	var getEntryStyle = function(entry, values)
	{
		var clone = graph.model.cloneCell(entry.cell);

		for (var key in values)
		{
			clone.style = mxUtils.setStyle(clone.style, key, values[key]);
		}

		graph.addLabelPerimeters([clone]);

		return clone.style;
	};

	var parse = function(style)
	{
		var result = {};
		var tokens = (typeof style === 'string') ? style.split(';') : [];

		for (var i = 0; i < tokens.length; i++)
		{
			var index = tokens[i].indexOf('=');

			if (index > 0)
			{
				result[tokens[i].substring(0, index)] = tokens[i].substring(index + 1);
			}
		}

		return result;
	};

	// Effective styles with the values of named styles and the default style,
	// where label positions and alignments are centered if they are not set
	var defaultStyle = graph.stylesheet.getDefaultVertexStyle();
	var position = [mxConstants.STYLE_LABEL_POSITION, mxConstants.STYLE_VERTICAL_LABEL_POSITION];
	var align = [mxConstants.STYLE_ALIGN, mxConstants.STYLE_VERTICAL_ALIGN];
	var centered = [mxConstants.ALIGN_CENTER, mxConstants.ALIGN_MIDDLE];

	var resolve = function(style)
	{
		var result = mxUtils.clone(graph.stylesheet.getCellStyle(style, defaultStyle));

		for (var i = 0; i < position.length; i++)
		{
			result[position[i]] = mxUtils.getValue(result, position[i], centered[i]);
			result[align[i]] = mxUtils.getValue(result, align[i], centered[i]);
		}

		return result;
	};

	var style = graph.model.getStyle(cell);
	var values = parse(style);
	var current = resolve(style);
	var before = (previous != null) ? resolve(getEntryStyle(previous, {})) : null;
	var after = resolve(getEntryStyle(entry, {}));

	// Changed from the previous entry or set if there is no previous entry
	var changed = function(key)
	{
		return (before != null) ? current[key] != before[key] : values[key] != null;
	};

	var keys = Graph.cellStyles.concat([mxConstants.STYLE_WHITE_SPACE, mxConstants.STYLE_PERIMETER]);
	var kept = ['html'];

	for (var i = 0; i < keys.length; i++)
	{
		if (mxUtils.indexOf(align, keys[i]) < 0 && changed(keys[i]))
		{
			kept.push(keys[i]);
		}
	}

	for (var i = 0; i < Graph.cellStyleGroups.length; i++)
	{
		var group = Graph.cellStyleGroups[i];

		for (var j = 0; j < group.length; j++)
		{
			if (mxUtils.indexOf(kept, group[j]) >= 0)
			{
				kept = kept.concat(group);
				break;
			}
		}
	}

	var result = {};

	for (var i = 0; i < kept.length; i++)
	{
		result[kept[i]] = values[kept[i]];
	}

	// A moved label keeps its position, alignment and label perimeter, which
	// the Format panel sets together. A changed alignment alone is kept on the
	// axes where the label of the entry is centered or placed as in the shape.
	if (changed(position[0]) || changed(position[1]))
	{
		for (var i = 0; i < position.length; i++)
		{
			result[position[i]] = current[position[i]];
			result[align[i]] = current[align[i]];
		}

		result[mxConstants.STYLE_LABEL_PERIMETER] = values[mxConstants.STYLE_LABEL_PERIMETER];
	}
	else
	{
		for (var i = 0; i < align.length; i++)
		{
			if (changed(align[i]) && (after[position[i]] == centered[i] ||
				after[position[i]] == current[position[i]]))
			{
				result[align[i]] = current[align[i]];
			}
		}
	}

	return getEntryStyle(entry, result);
};

/**
 * Returns true if searchShapePickerCells searches the shapes of all
 * libraries like the search of the shape picker. This implementation
 * returns false (the app adds the search, see diagramly/EditorUi.js).
 */
EditorUi.prototype.canSearchShapePickerCells = function()
{
	return false;
};

/**
 * Searches the shapes of all libraries for the given term and calls the given
 * function once with the cells and titles found and more, which is true if
 * there are more shapes ({cells, titles, more}), see
 * canSearchShapePickerCells. The optional isCurrent function returns false
 * once the answer is no longer needed, the optional accept function false
 * for cells that are skipped. The optional count is the number of shapes to
 * find, the optional from the result of a previous search for the same term,
 * after whose shapes the search goes on; with the optional quick, the shapes
 * found are returned at once instead of waiting for more. Returns true if the
 * function is called later. This implementation finds nothing.
 */
EditorUi.prototype.searchShapePickerCells = function(term, fn, isCurrent, accept, count, from, quick)
{
	fn({cells: [], titles: [], more: false});

	return false;
};

/**
 * Searches the next page of shapes for More Results of the shape picker
 * (addShapePickerSearch in diagramly/EditorUi.js) and of the Shape popover
 * of the inline toolbar: like searchShapePickerCells with quick, the given
 * count of shapes after the given result of the search before (null for the
 * first shapes), and calls the given function once with them. Pages with no
 * shapes that can be shown (connectors, groups, cells that accept skips) end
 * a search of searchShapePickerCells after a few pages: this search goes on
 * after them while there are more, so it never ends with no shapes while
 * later pages have some (No Results without More Results, or More Results
 * that adds nothing). Returns true if the function is called later.
 */
EditorUi.prototype.searchShapePickerPage = function(term, fn, isCurrent, accept, count, from)
{
	var called = false;

	var handle = mxUtils.bind(this, function(found)
	{
		if (found.cells.length == 0 && found.more && (isCurrent == null || isCurrent()))
		{
			this.searchShapePickerCells(term, handle, isCurrent, accept, count, found, true);
		}
		else
		{
			called = true;
			fn(found);
		}
	});

	this.searchShapePickerCells(term, handle, isCurrent, accept, count, from, true);

	return !called;
};

/**
 * Returns true if a shape picker is shown. A picker that was removed with the
 * contents of its container is not (see hideShapePicker).
 */
EditorUi.prototype.isShapePickerVisible = function(cancel)
{
	return this.shapePicker != null && this.shapePicker.parentNode != null;
};

/**
 * Creates a temporary graph instance for rendering off-screen content.
 */
EditorUi.prototype.hideShapePicker = function(cancel)
{
	if (this.shapePicker != null)
	{
		var focused = mxUtils.isAncestorNode(this.shapePicker, document.activeElement);

		// The picker may already have been removed with the contents of its container
		if (this.shapePicker.parentNode != null)
		{
			this.shapePicker.parentNode.removeChild(this.shapePicker);
		}

		this.shapePicker = null;

		// Returns the focus from the picker to the diagram, eg. after Escape
		if (focused && document.activeElement == document.body)
		{
			this.editor.graph.container.focus();
		}

		if (this.hoverIcons != null &&
			this.hoverIcons.shapePickerHoverDiv != null)
		{
			this.hoverIcons.shapePickerHoverDiv = null;
		}
				
		if (!cancel && this.shapePickerCallback != null)
		{
			this.shapePickerCallback();
		}

		this.shapePickerCallback = null;

		if (this.inlineToolbar != null && this.inlineToolbar.suspended)
		{
			this.inlineToolbar.setSuspended(false);
		}
	}
};

/**
 * Specifies if the Hand tool is on (see setPanMode). Default is false.
 */
EditorUi.prototype.panMode = false;

/**
 * Set while a mouse down is dispatched to the handlers of the graph in the
 * Hand tool: the graph is disabled for them, so none of them starts a gesture
 * (see installHandTool). Default is false.
 */
EditorUi.prototype.handDown = false;

/**
 * True while a chain of steps of custom links runs that started where the
 * Hand tool selects nothing, so its steps change only this view (see
 * installHandTool).
 */
EditorUi.prototype.handToolActions = false;

/**
 * Returns true if the Hand tool is offered: in the Simple theme (the button
 * of the top bar, else View › Hand, and the key H, next to View › Read-only)
 * and in Fusion (its tool pill and H, where the app makes it Read-only of the
 * window, see updateHandReadOnly in diagramly/EditorUi.js). Classic, Sketch
 * and Minimal keep Read-only in the View menu only. Not in chromeless views
 * and inline embedding.
 */
EditorUi.prototype.isHandToolEnabled = function()
{
	return Editor.currentTheme == 'simple' && !this.editor.chromeless &&
		urlParams['embedInline'] != '1';
};

/**
 * Returns true if the Hand tool is on (see setPanMode).
 */
EditorUi.prototype.isPanMode = function()
{
	return this.panMode == true;
};

/**
 * Returns true if a drawing tool is drawing, which the Hand tool leaves the
 * mouse to (see diagramly/EditorUi.js). This implementation returns false.
 */
EditorUi.prototype.isDrawing = function()
{
	return false;
};

/**
 * Stops the drawing tools (see isDrawing). This implementation does nothing.
 */
EditorUi.prototype.stopDrawing = function() { };

/**
 * Returns true if the pointer is coarse (touch), which has no keys for
 * gestures such as Alt+Shift+drag (formerly in SimpleUi.js, where the tokens
 * of Fusion use 44 px targets then).
 */
EditorUi.prototype.isCoarsePointer = function()
{
	return window.matchMedia != null && window.matchMedia('(pointer: coarse)').matches;
};

/**
 * Returns true if the given event comes from a finger or a pen, or if the
 * pointer is coarse (see isCoarsePointer): the primary pointer of a
 * touchscreen laptop is fine, but a tap there has no keys for gestures
 * either.
 */
EditorUi.prototype.isCoarseEvent = function(evt)
{
	return this.isCoarsePointer() || (evt != null &&
		(mxEvent.isTouchEvent(evt) || mxEvent.isPenEvent(evt)));
};

/**
 * Returns true if the mouse is a hand on the canvas: the Hand tool is on and
 * nothing is drawn (see setPanMode).
 */
EditorUi.prototype.isHandTool = function()
{
	return this.isPanMode() && !this.isDrawing();
};

/**
 * Returns true if a click selects in the Hand tool (see setPanMode). This
 * implementation returns false: the Hand tool of Simple selects nothing, it
 * is for panning and zooming, eg. to present a diagram (concept S8, the
 * driver, 14 November 2026), so a click is that of a read-only diagram
 * (isHandToolViewOnly). Fusion's is Read-only of the window, which selects
 * nothing itself (diagramly/EditorUi.js).
 */
EditorUi.prototype.isHandToolSelectEnabled = function()
{
	return false;
};

/**
 * Returns true if the mouse is a hand that selects nothing (isHandTool and
 * not isHandToolSelectEnabled): a click on a shape opens its link as in a
 * read-only diagram, also the links in labels, else it clears the
 * selection, and a right click shows the context menu of the background
 * (installHandTool).
 */
EditorUi.prototype.isHandToolViewOnly = function()
{
	return this.isHandTool() && !this.isHandToolSelectEnabled();
};

/**
 * Turns the Hand tool on or off. On, a drag with the left button, a pen or
 * one finger pans, also on shapes and their handles (isPanningTrigger), and
 * the mouse changes nothing (the driver, 12 November 2026: not read-only,
 * the menus must work): nothing is moved, resized, connected or framed with
 * a rubber band, double clicks and tap and hold do nothing, the folding
 * icons, the move handles of tables, the hover arrows and the highlights of
 * connections are off, the tooltip icon shows the tooltip and shapes and
 * files are not dropped on the canvas (installHandTool). Where the tool
 * selects (isHandToolSelectEnabled) a click selects as with the mouse
 * (graph.click), so the menus, the Format panel, the inline toolbar, the
 * keys and the omnibox work on the selection as without the tool, and the
 * selection stays when the tool is turned on; the app makes Fusion's Hand
 * Read-only of the window instead (Kym and the driver, 25 November 2026:
 * it clears the selection and disables the graph, so a click opens links
 * only, updateHandReadOnly in diagramly/EditorUi.js). Elsewhere (Simple) the
 * tool selects nothing (isHandToolViewOnly): turning it on clears the
 * selection, a click opens links as in a read-only diagram (the show, hide,
 * toggle and style steps of custom links change only the view until the
 * tool turns off, which ends their chain, resetHandToolView) and the menus
 * and the keys work as without a selection.
 * The wheel and pinch zoom as usual. The canvas shows the grab cursor
 * (grabbing while pressed, gePanMode). Escape, the letter of a tool and
 * drawing leave it. A read-only diagram stays read-only in Simple, where
 * Read-only is a state of its own next to the tool. Fires panModeChanged if
 * the state changes.
 */
EditorUi.prototype.setPanMode = function(value)
{
	var graph = this.editor.graph;
	value = value == true;
	var changed = value != this.isPanMode();

	if (value)
	{
		this.installHandTool();
		this.stopDrawing();

		if (changed)
		{
			if (graph.isEditing())
			{
				graph.stopEditing(false);
			}

			// The selection stays where the tool selects, the gestures of the
			// mouse end
			this.hideShapePicker();

			if (!this.isHandToolSelectEnabled())
			{
				graph.clearSelection();
			}

			if (this.hoverIcons != null)
			{
				this.hoverIcons.reset();
			}

			if (graph.connectionHandler.first == null)
			{
				graph.connectionHandler.marker.reset();
				graph.connectionHandler.constraintHandler.reset();
			}
		}
	}

	this.panMode = value;

	if (changed)
	{
		// The steps of custom links that the tool ran in this view only end
		// with it
		if (!value)
		{
			this.resetHandToolView();
		}

		graph.panningHandler.useLeftButtonForPanning = value;
		graph.container.classList.toggle('gePanMode', value);

		// The move handles of a selected table go and come back with the tool
		// (mxVertexHandler.isMoveHandlesVisible)
		if (graph.selectionCellsHandler != null)
		{
			graph.selectionCellsHandler.handlers.visit(function(key, handler)
			{
				if (handler.refreshMoveHandles != null && handler.state != null &&
					graph.isTable(handler.state.cell))
				{
					handler.refreshMoveHandles();
					handler.redraw();
				}
			});
		}

		this.fireEvent(new mxEventObject('panModeChanged'));
	}
};

/**
 * Ends the steps of custom links that changed only this view while the Hand
 * tool selected nothing (graph.isCellViewLocal, installHandTool), once it
 * does not: when it turns off or a switch of the theme lets it select
 * (Simple to Fusion). A chain of steps that started in the tool and still
 * runs (eg. a wait) is stopped as by a second click, so that its remaining
 * steps run at once and in this view only, and the cells are shown and
 * styled as stored in the file, unless the view stays local (eg. a locked
 * file). A chain that still runs after the stop (eg. a fade) shows the
 * file's state when it ends.
 */
EditorUi.prototype.resetHandToolView = function()
{
	var graph = this.editor.graph;

	if (this.handToolActions && graph.executingCustomActions &&
		graph.executeCustomActions != null)
	{
		graph.executeCustomActions();
	}

	if (!graph.isCellViewLocal())
	{
		graph.resetCellViewVisibility();
		graph.resetCellViewStyles();
	}
};

/**
 * Returns true if Escape from the given element leaves the Hand tool: from
 * the diagram and the page, not from fields, menus and dialogs.
 */
EditorUi.prototype.isHandToolEscapeSource = function(source)
{
	return source != null && (source == document.body ||
		source == document.documentElement ||
		mxUtils.isAncestorNode(this.editor.graph.container, source));
};

/**
 * Installs the hooks of the Hand tool once, with the first setPanMode(true),
 * so they wrap the overrides of the editor and the themes. They do nothing
 * while the tool is off. The graph stays enabled for the menus, the panels
 * and the keys: it is disabled only for the handlers of a mouse down
 * (handDown), so none of them starts a gesture (moves, handles, connections,
 * rubber bands, the dividers of tables and the hover handling of Graph). A
 * trigger, not a forced pan, so a click without a drag selects (graph.click).
 */
EditorUi.prototype.installHandTool = function()
{
	if (this.handToolInstalled)
	{
		return;
	}

	this.handToolInstalled = true;
	var ui = this;
	var graph = this.editor.graph;
	var panningHandler = graph.panningHandler;
	var graphIsEnabled = graph.isEnabled;

	graph.isEnabled = function()
	{
		return graphIsEnabled.apply(this, arguments) && !ui.handDown;
	};

	// The Hand tool for the code that has the graph but not the window
	// (HoverIcons.isSuspended, mxVertexHandler.isMoveHandlesVisible,
	// mxDragSource.graphContainsEvent in Graph.js)
	graph.isHandTool = function()
	{
		return ui.isHandTool();
	};

	graph.isHandToolViewOnly = function()
	{
		return ui.isHandToolViewOnly();
	};

	// Where the tool selects nothing a click on a custom link is that of a
	// read-only diagram (graph.click below), so its show, hide, toggle and
	// style steps change only this view (executeCustomActions in
	// diagramly/Editor.js), also those that run later: a model change would
	// mark the file as modified, save and sync it and add an undo step,
	// while the mouse changes nothing in the tool. resetHandToolView shows the
	// file's state again when the tool turns off or selects, as the end of a
	// lock does
	var graphIsCellViewLocal = graph.isCellViewLocal;

	graph.isCellViewLocal = function()
	{
		return ui.isHandToolViewOnly() || (ui.handToolActions == true &&
			this.executingCustomActions == true) ||
			graphIsCellViewLocal.apply(this, arguments);
	};

	// An edit of the file (eg. a fill in the Format panel after Select All)
	// shows the new state of the cells whose style or visibility it changes,
	// as a style or visibility that a step set in this view only would hide
	// it until the tool turns off (the eye of a layer, whose state in the file
	// may not change, is in setLayersVisible). The view stays where it is
	// local for the file (eg. a locked file, whose model changes come from
	// others)
	graph.model.addListener(mxEvent.CHANGE, function(sender, evt)
	{
		var edit = evt.getProperty('edit');

		if (edit != null && (graph.cellViewVisibility != null ||
			graph.cellViewStyles != null ||
			graph.suspendedCellViewVisibility != null ||
			graph.suspendedCellViewStyles != null) &&
			!graphIsCellViewLocal.apply(graph, []))
		{
			var visible = [];
			var styled = [];

			for (var i = 0; i < edit.changes.length; i++)
			{
				var change = edit.changes[i];

				if (change instanceof mxVisibleChange)
				{
					visible.push(change.cell);
				}
				else if (change instanceof mxStyleChange)
				{
					styled.push(change.cell);
				}
			}

			graph.removeCellViewEntries(visible, styled);
		}
	});

	// A chain of steps that starts where the tool selects nothing stays in
	// this view until it ends (handToolActions), also the steps after a wait
	// in which the tool turned off or started to select (resetHandToolView
	// stops the chain), so that they neither change the file nor stay in
	// the view: its end shows the file's state if the tool is off or
	// selects by then. executingCustomActions is false at the end of
	// a chain and after an error in a step, so a chain that ends without
	// done keeps nothing local, and each chain sets the flag when it starts
	var graphExecuteCustomActions = graph.executeCustomActions;

	if (graphExecuteCustomActions != null)
	{
		graph.executeCustomActions = function(actions, done, cell)
		{
			if (!this.executingCustomActions)
			{
				ui.handToolActions = ui.isHandToolViewOnly();

				if (ui.handToolActions)
				{
					var callerDone = done;

					done = function()
					{
						ui.handToolActions = false;

						if (!ui.isHandToolViewOnly())
						{
							ui.resetHandToolView();
						}

						if (callerDone != null)
						{
							callerDone.apply(this, arguments);
						}
					};
				}
			}

			return graphExecuteCustomActions.call(this, actions, done, cell);
		};
	}

	// A switch of the theme that keeps the tool but lets it select (Simple to
	// Fusion, isHandToolSelectEnabled) ends the steps that it ran in this
	// view, as turning it off does
	this.addListener('currentThemeChanged', function()
	{
		if (ui.isPanMode() && ui.isHandToolSelectEnabled())
		{
			ui.resetHandToolView();
		}
	});

	// The states of the actions never follow the mask of a mouse down. The
	// function of the prototype is looked up for each call, as themes that
	// load later (fusion.min.js) override it
	this.updateActionStates = function()
	{
		var down = this.handDown;
		this.handDown = false;

		try
		{
			return Object.getPrototypeOf(this).updateActionStates.apply(this, arguments);
		}
		finally
		{
			this.handDown = down;
		}
	};

	// The mask starts where mxGraph.fireMouseEvent hands the mouse down to
	// the handlers (isEventIgnored), not in the wrapper below, as the wrappers
	// of the constructor of EditorUi run before that with the graph enabled:
	// the focus of the container (which applies a field of the Format panel
	// and keeps the typing shim) and the commit of a move with the arrow
	// keys, which would otherwise hide the inline toolbar of the selection
	var down = false;
	var graphIsEventIgnored = graph.isEventIgnored;

	graph.isEventIgnored = function(evtName)
	{
		var ignored = graphIsEventIgnored.apply(this, arguments);

		if (!ignored && down && evtName == mxEvent.MOUSE_DOWN)
		{
			ui.handDown = true;
		}

		return ignored;
	};

	var graphFireMouseEvent = graph.fireMouseEvent;

	graph.fireMouseEvent = function(evtName)
	{
		if (evtName == mxEvent.MOUSE_DOWN && !down && ui.isHandTool())
		{
			down = true;

			try
			{
				return graphFireMouseEvent.apply(this, arguments);
			}
			finally
			{
				down = false;
				ui.handDown = false;
			}
		}

		return graphFireMouseEvent.apply(this, arguments);
	};

	// A click on the tooltip icon of a shape shows the tooltip as in a
	// read-only diagram: else it opens Edit Tooltip, which is a dialog of the
	// shape like those of double clicks (Edit Tooltip of the menus works).
	// The click is not a mouse down of the mask
	// (mxCellRenderer.installCellOverlayListeners)
	var graphIsTooltipOverlayEditable = graph.isTooltipOverlayEditable;

	if (graphIsTooltipOverlayEditable != null)
	{
		graph.isTooltipOverlayEditable = function()
		{
			return !ui.isHandTool() && graphIsTooltipOverlayEditable.apply(this, arguments);
		};
	}

	// A mouse down outside of the text editor ends editing as without the
	// tool (the keys start it in the Hand tool), unmasked so the label is
	// applied
	var graphStopEditing = graph.stopEditing;

	graph.stopEditing = function()
	{
		var masked = ui.handDown;
		ui.handDown = false;

		try
		{
			return graphStopEditing.apply(this, arguments);
		}
		finally
		{
			ui.handDown = masked;
		}
	};

	// Where the tool selects nothing (isHandToolViewOnly) a click is that of
	// a read-only diagram (the click of the constructor of Graph): the link of
	// the shape under the pointer (or of its ancestors, also in locked
	// layers) opens, else the selection is cleared. Elsewhere a click selects
	// as without the tool, which selects in the mouse down that the Hand tool
	// masks (mxGraphHandler.mouseDown and its delayed selection in mouseUp):
	// the topmost shape that is not in a selected one, the shape under the
	// pointer in a selected one, and a tap of a finger on a selected shape
	// keeps the selection. The rest is that of the mouse (a click on the
	// background clears the selection, links of shapes in locked layers open)
	var graphClick = graph.click;

	graph.click = function(me)
	{
		var evt = me.getEvent();
		var gh = this.graphHandler;

		if (ui.isHandToolViewOnly())
		{
			if (this.isEnabled() && !me.isConsumed() && !mxEvent.isConsumed(evt) &&
				!mxEvent.isMultiTouchEvent(evt) && !this.popupMenuHandler.isPopupTrigger(me) &&
				(!mxEvent.isMouseEvent(evt) || mxEvent.isLeftMouseButton(evt)))
			{
				var target = me.getCell();

				if (target == null && me.sourceState != null)
				{
					target = me.sourceState.cell;
				}

				var link = (target != null) ? this.getClickableLinkForCell(target) : null;

				if (link != null)
				{
					if (this.isCustomLink(link))
					{
						this.customLinkClicked(link, target);
					}
					else
					{
						this.openLink(link);
					}
				}
				else
				{
					this.clearSelection();
				}

				me.consume();
			}
		}
		else if (ui.isHandTool() && this.isEnabled() && !me.isConsumed() &&
			!mxEvent.isConsumed(evt) && me.getState() != null && gh != null &&
			gh.isEnabled() && gh.isSelectEnabled() && !mxEvent.isMultiTouchEvent(evt) &&
			!this.popupMenuHandler.isPopupTrigger(me) &&
			(!mxEvent.isMouseEvent(evt) || mxEvent.isLeftMouseButton(evt)))
		{
			var cell = gh.getInitialCellForEvent(me);

			if (cell != null)
			{
				if (!gh.isDelayedSelection(cell, me))
				{
					this.selectCellForEvent(cell, evt);
				}
				else if (!mxEvent.isTouchEvent(evt) || !this.isCellSelected(cell))
				{
					gh.selectDelayed(me);
				}

				me.consume();
			}
		}

		return graphClick.apply(this, arguments);
	};

	// A right click where the tool selects nothing shows the context menu of
	// the background and clears the selection, as the shape under the pointer
	// is not selected (mxPopupMenuHandler.mouseUp)
	var popupMenuHandler = graph.popupMenuHandler;
	var getCellForPopupEvent = popupMenuHandler.getCellForPopupEvent;

	popupMenuHandler.getCellForPopupEvent = function(me)
	{
		return (ui.isHandToolViewOnly() && this.graph.isEnabled()) ?
			null : getCellForPopupEvent.apply(this, arguments);
	};

	// No double clicks (editing, the shape picker, the dialogs of shapes)
	// and no tap and hold (rubber bands, connections)
	var graphDblClick = graph.dblClick;

	graph.dblClick = function(evt, cell)
	{
		if (ui.isHandTool())
		{
			if (evt != null)
			{
				mxEvent.consume(evt);
			}
		}
		else
		{
			return graphDblClick.apply(this, arguments);
		}
	};

	var graphTapAndHold = graph.tapAndHold;

	graph.tapAndHold = function(me)
	{
		if (!ui.isHandTool())
		{
			return graphTapAndHold.apply(this, arguments);
		}
	};

	// No rubber band with Alt and no ties with Alt+Shift (they start before
	// the handlers of the mouse down, see mxRubberband)
	var rubberband = (graph.getRubberband != null) ? graph.getRubberband() : null;

	if (rubberband != null)
	{
		var isForceRubberbandEvent = rubberband.isForceRubberbandEvent;

		rubberband.isForceRubberbandEvent = function(me)
		{
			if (ui.isHandTool())
			{
				this.tieGesture = false;

				return false;
			}

			return isForceRubberbandEvent.apply(this, arguments);
		};
	}

	// The folding icons of containers do nothing (the only callers with an
	// event; Collapse and Expand in the menus and the keys work)
	var graphFoldCells = graph.foldCells;

	graph.foldCells = function(collapse, recurse, cells, checkFoldable, evt)
	{
		if (evt != null && ui.isHandTool())
		{
			return [];
		}

		return graphFoldCells.apply(this, arguments);
	};

	// No highlights and connection points under the pointer, as no
	// connection starts there
	var connectionHandler = graph.connectionHandler;
	var updateCurrentState = connectionHandler.updateCurrentState;

	connectionHandler.updateCurrentState = function(me, point)
	{
		if (this.first == null && ui.isHandTool())
		{
			this.marker.reset();
			this.constraintHandler.reset();
			this.currentState = null;
		}
		else
		{
			return updateCurrentState.apply(this, arguments);
		}
	};

	// Files, images and text are not dropped on the canvas (the hover arrows
	// and the shapes of the sidebar, see HoverIcons.isSuspended and
	// mxDragSource.graphContainsEvent in Graph.js): the drop is refused
	// before the listeners of the container see it
	var refuseDrop = function(evt)
	{
		if (ui.isHandTool())
		{
			if (evt.dataTransfer != null)
			{
				evt.dataTransfer.dropEffect = 'none';
			}

			evt.preventDefault();
			evt.stopImmediatePropagation();
		}
	};

	graph.container.addEventListener('dragenter', refuseDrop, true);
	graph.container.addEventListener('dragover', refuseDrop, true);
	graph.container.addEventListener('drop', refuseDrop, true);

	var isPanningTrigger = panningHandler.isPanningTrigger;

	panningHandler.isPanningTrigger = function(me)
	{
		var evt = me.getEvent();

		return (ui.isHandTool() && !mxEvent.isMultiTouchEvent(evt) &&
			!mxEvent.isPopupTrigger(evt) && (!mxEvent.isMouseEvent(evt) ||
			mxEvent.isLeftMouseButton(evt))) || isPanningTrigger.apply(this, arguments);
	};

	// Drawing (freehand, polygon, tie) and the Hand tool are one tool at a
	// time: drawing turns the Hand tool off
	var drawingChanged = function()
	{
		if (ui.isPanMode() && ui.isDrawing())
		{
			ui.setPanMode(false);
		}
	};

	graph.addListener('freehandStateChanged', drawingChanged);
	graph.addListener('polygonStateChanged', drawingChanged);
	graph.addListener('tieToolStateChanged', drawingChanged);

	// Escape leaves the Hand tool where it reaches the diagram or the page
	// (isHandToolEscapeSource), not in fields, menus and dialogs. Where it
	// comes from is noted before the key handler sees it, as its Escape clears
	// the selection, which removes the typing shim that had the focus
	var escapeEvent = null;
	var escapeInside = false;

	this.handToolEscapeSourceListener = function(evt)
	{
		if (evt.keyCode == 27)
		{
			escapeEvent = evt;
			escapeInside = ui.isHandToolEscapeSource(mxEvent.getSource(evt));
		}
	};

	this.handToolEscapeListener = function(evt)
	{
		var inside = escapeEvent == evt && escapeInside;
		escapeEvent = null;

		if (evt.keyCode == 27 && ui.isPanMode() && !mxEvent.isConsumed(evt) &&
			(ui.dialogs == null || ui.dialogs.length == 0) &&
			!graph.popupMenuHandler.isMenuShowing() && inside)
		{
			ui.setPanMode(false);
		}
	};

	document.addEventListener('keydown', this.handToolEscapeSourceListener, true);
	document.addEventListener('keydown', this.handToolEscapeListener);
};

/**
 * Whether the default styles should be updated when styles are changed. Default is true.
 */
EditorUi.prototype.isSpaceDown = function()
{
	return this.spaceDown;
};

/**
 * Whether the default styles should be updated when styles are changed. Default is true.
 */
EditorUi.prototype.isShiftDown = function()
{
	return this.shiftDown;
};

/**
 * Returns true if the given event should start editing. This implementation returns true.
 */
EditorUi.prototype.onKeyDown = function(evt)
{
	var graph = this.editor.graph;
	
	// Alt+tab for task switcher in Windows, ctrl+tab for tab control in Chrome
	if (evt.which == 9 && graph.isEnabled() && !mxEvent.isControlDown(evt))
	{
		if (graph.isEditing())
		{
			if (mxEvent.isAltDown(evt))
			{
				graph.stopEditing(false);
			}
			else
			{
				try
				{
					var nesting = graph.cellEditor.isContentEditing() && graph.cellEditor.isTextSelected();

					if (window.getSelection && graph.cellEditor.isContentEditing() &&
						!nesting)
					{
						var selection = window.getSelection();
						var container = (selection.rangeCount > 0) ? selection.getRangeAt(0).commonAncestorContainer : null;
						nesting = container != null && (container.nodeName == 'LI' || (container.parentNode != null &&
							container.parentNode.nodeName == 'LI'));
					}

					if (nesting)
					{
						// (Shift+)tab indents/outdents with text selection or inside list elements
						document.execCommand(mxEvent.isShiftDown(evt) ? 'outdent' : 'indent', false, null);
					}
					// Shift+tab applies value with cursor
					else if (mxEvent.isShiftDown(evt))
					{
						graph.stopEditing(false);
					}
					else
					{
						// Inserts tab character
						graph.cellEditor.insertTab(!graph.cellEditor.isContentEditing() ? 4 : null);
					}
				}
				catch (e)
				{
					// ignore
				}
			}
		}
		else if (mxEvent.isAltDown(evt))
		{
			graph.selectParentCell();
		}
		else
		{
			var previous = mxEvent.isShiftDown(evt);
			var leave = false;

			// Moves the focus from the given element or leaves an editor in a
			// frame at the ends of the order (see isTabOrderEnd)
			var moveFrom = mxUtils.bind(this, function(elt)
			{
				leave = this.isTabOrderEnd(elt, previous);

				return leave || this.focusAdjacentTabStop(elt, previous);
			});

			this.moveTabFocus(previous, mxUtils.bind(this, function()
			{
				var start = this.getTabStart();

				// Continues from a click outside of the diagram that kept the focus
				// here, eg. on a toolbar button (see getTabStart), or selects the
				// next cell, which goes into containers (table, row, cell), or the
				// container or previous cell, which goes out of them, where the
				// empty selection comes before the first and after the last cell
				// (see tabEndOfDiagram), and from the empty selection moves the
				// focus to the next or previous control
				if (mxUtils.isAncestorNode(graph.container, start) || !moveFrom(start))
				{
					if (graph.isSelectionEmpty() && this.tabEndOfDiagram != previous)
					{
						moveFrom(graph.container);
					}
					else if ((previous) ? graph.selectParentOrPreviousCell() :
						graph.selectCell(true, null, null, true))
					{
						this.tabEndOfDiagram = false;
					}
					else if (graph.isSelectionEmpty())
					{
						moveFrom(graph.container);
					}
					else
					{
						graph.clearSelection();
						this.tabEndOfDiagram = !previous;

						// Shows the focus ring of the diagram, which got the focus from
						// the selected cell (see installTypingShim)
						if (document.activeElement == graph.container)
						{
							graph.container.classList.add('geFocusVisible');
						}
					}
				}

				if (leave)
				{
					this.focusFrameExit(previous);
				}

				return !leave;
			}));

			this.tabStart = null;

			// Leaves Tab to the browser (see focusFrameExit)
			if (leave)
			{
				return;
			}
		}

		mxEvent.consume(evt);
	}
};

/**
 * Makes the given element, eg. a toolbar button or the title of a collapsible
 * section, a button for the keyboard (see Editor.initKeyboardButton) that
 * moves the focus into a window or dialog that it opens, eg. Layers, or to the
 * next control if it disables itself.
 */
EditorUi.prototype.initKeyboardButton = function(elt)
{
	Editor.initKeyboardButton(elt, mxUtils.bind(this, function(evt)
	{
		var windows = this.getVisibleWindows();
		var dialog = this.dialog;
		Editor.clickWithKeyboard(elt, evt);

		// Moves on if the button disabled itself, eg. Delete for the selection
		if (!this.focusOpenedWindow(windows) && !this.focusOpenedDialog(dialog) &&
			document.activeElement == elt &&
			(elt.hasAttribute('disabled') || elt.classList.contains('mxDisabled')))
		{
			this.focusAdjacentTabStop(elt, false);
		}
	}));
};

/**
 * Moves the focus to the search field if it is visible and returns true if
 * the focus was moved.
 */
EditorUi.prototype.focusOmniSearch = function()
{
	var omniSearch = document.getElementById('geOmniSearch');
	var result = omniSearch != null && omniSearch.clientWidth > 30;

	if (result)
	{
		omniSearch.focus();
	}

	return result;
};

/**
 * Opens the search of the key /: the omnibox if it is enabled, as its input
 * shows this key (Omnibox.keyHint), else the search field of the shapes (see
 * focusOmniSearch). Returns true if a search was opened.
 */
EditorUi.prototype.openSearch = function()
{
	var action = this.actions.get('searchActions');

	if (action != null && action.isEnabled() && !this.editor.isChromelessView())
	{
		this.showOmnibox(null);

		return true;
	}
	else
	{
		return this.focusOmniSearch();
	}
};

/**
 * Shows the omnibox, the search for actions, menus and the format of the
 * selection, with the given scope (see Omnibox.show).
 */
EditorUi.prototype.showOmnibox = function(scope)
{
	var omnibox = this.getOmnibox();

	if (omnibox != null)
	{
		omnibox.show(scope);
	}
};

/**
 * Returns the omnibox, eg. to add entries with addProvider, or null if it is
 * not available.
 */
EditorUi.prototype.getOmnibox = function()
{
	if (this.omnibox == null)
	{
		this.omnibox = this.createOmnibox();
	}

	return this.omnibox;
};

/**
 * Creates the omnibox or returns null if it is not available.
 */
EditorUi.prototype.createOmnibox = function()
{
	return (typeof Omnibox !== 'undefined') ? new Omnibox(this) : null;
};

/**
 * Returns true if the given feature is on in the current theme and on the
 * platform of this session. This implementation returns
 * Editor.isFeatureEnabled (the URL, the configuration, the default of the
 * theme in Editor.featureDefaults).
 */
EditorUi.prototype.isFeatureEnabled = function(name)
{
	return Editor.isFeatureEnabled(name);
};

/**
 * Returns true if the omnibox can be shown (the action searchActions, its
 * keystroke Ctrl+Alt+P and the search buttons). This implementation returns
 * true if the omnibox is loaded.
 */
EditorUi.prototype.isOmniboxEnabled = function()
{
	return typeof Omnibox !== 'undefined';
};

/**
 * Returns true if the format panel shows a button that searches its controls
 * in the omnibox. This implementation returns false.
 */
EditorUi.prototype.isFormatSearchVisible = function()
{
	return false;
};

/**
 * Returns true if the given element takes text input, eg. a text field, where
 * keystrokes like Slash are typed.
 */
EditorUi.prototype.isTextInputElement = function(elt)
{
	return elt.isContentEditable || elt.nodeName == 'TEXTAREA' || (elt.nodeName == 'INPUT' &&
		!/^(button|checkbox|color|file|image|radio|range|reset|submit)$/.test(elt.type));
};

/**
 * Returns the parts of the user interface in the order of Tab, which is the
 * reading order (see getTabStops). This implementation returns the menubar,
 * toolbar, shapes, diagram, format panel and page tabs.
 */
EditorUi.prototype.getTabRegions = function()
{
	return [this.menubarContainer, this.toolbarContainer,
		(this.sidebar != null) ? this.sidebar.container : null,
		this.editor.graph.container, this.getFormatRegion(),
		this.tabContainer];
};

/**
 * Returns the part of the user interface that is the format panel (see
 * getTabRegions, focusFormatPanel).
 */
EditorUi.prototype.getFormatRegion = function()
{
	return this.formatContainer;
};

/**
 * Returns the windows of the user interface, eg. Layers, as objects with a
 * window property (mxWindow). This implementation returns an empty array.
 */
EditorUi.prototype.getWindows = function()
{
	return [];
};

/**
 * Returns the visible windows (see getWindows).
 */
EditorUi.prototype.getVisibleWindows = function()
{
	var wnds = this.getWindows();
	var result = [];

	for (var i = 0; i < wnds.length; i++)
	{
		if (wnds[i] != null && wnds[i].window != null && wnds[i].window.isVisible())
		{
			result.push(wnds[i]);
		}
	}

	return result;
};

/**
 * Returns the visible window that contains the given element, eg. Layers, or
 * null if there is none. Windows that are or contain parts of the user
 * interface (see getTabRegions), eg. the shapes and format windows of the
 * minimal and sketch themes, are ignored.
 */
EditorUi.prototype.getToolWindow = function(elt)
{
	var regions = this.getTabRegions();
	var wnds = this.getVisibleWindows();

	for (var i = 0; i < wnds.length; i++)
	{
		if (mxUtils.isAncestorNode(wnds[i].window.div, elt))
		{
			for (var j = 0; j < regions.length; j++)
			{
				if (regions[j] != null && mxUtils.isAncestorNode(wnds[i].window.div, regions[j]))
				{
					return null;
				}
			}

			return wnds[i];
		}
	}

	return null;
};

/**
 * Moves the focus to the first control of a visible window that is not in the
 * given windows (see getVisibleWindows), ie. a window that was opened since,
 * eg. Layers from a menu with the keyboard, unless the focus is already in
 * it. A window without controls, eg. Outline, takes the focus itself so that
 * Escape closes it. Returns true if such a window has the focus.
 */
EditorUi.prototype.focusOpenedWindow = function(windows)
{
	var wnds = this.getVisibleWindows();

	for (var i = 0; i < wnds.length; i++)
	{
		if (mxUtils.indexOf(windows, wnds[i]) < 0)
		{
			var div = wnds[i].window.div;

			if (!mxUtils.isAncestorNode(div, document.activeElement))
			{
				var stops = Dialog.getTabStops(div);
				var first = null;

				// The buttons of the title bar come after the controls
				for (var j = 0; j < stops.length && first == null; j++)
				{
					if (!mxUtils.isAncestorNode(wnds[i].window.title, stops[j]))
					{
						first = stops[j];
					}
				}

				this.focusTabStop((first != null) ? first : div);
			}

			if (mxUtils.isAncestorNode(div, document.activeElement))
			{
				return true;
			}
		}
	}

	return false;
};

/**
 * Moves the focus to the first control of the current dialog if it was opened
 * since the given dialog, eg. Print from a menu with the keyboard, and does not
 * have the focus, ie. if it did not focus one of its fields itself. Returns
 * true if such a dialog has the focus.
 */
EditorUi.prototype.focusOpenedDialog = function(dialog)
{
	var dlg = this.dialog;

	if (dlg != null && dlg != dialog && dlg.container != null &&
		dlg.container.parentNode != null)
	{
		if (!mxUtils.isAncestorNode(dlg.container, document.activeElement))
		{
			dlg.focusTabStop(dlg.getTabStops(), true);
		}

		return mxUtils.isAncestorNode(dlg.container, document.activeElement);
	}

	return false;
};

/**
 * Moves the focus to the given control (see getTabGroups). A window without
 * controls, eg. Outline, is focusable only while it has the focus so that a
 * click into it keeps the focus where it is, eg. in the diagram.
 */
EditorUi.prototype.focusTabStop = function(elt)
{
	if (!elt.hasAttribute('tabindex') && elt.getAttribute('role') == 'dialog')
	{
		var removeTabIndex = function()
		{
			elt.removeEventListener('blur', removeTabIndex);
			elt.removeAttribute('tabindex');
		};

		elt.setAttribute('tabindex', '-1');
		elt.addEventListener('blur', removeTabIndex);
	}

	elt.focus();
};

/**
 * Returns the visible parts of the user interface in the order of Tab (see
 * getTabRegions), each with its controls. The diagram is one control for its
 * cells (see onKeyDown) and the windows, eg. Layers, follow the diagram that
 * they float over.
 */
EditorUi.prototype.getTabGroups = function()
{
	var graph = this.editor.graph;
	var regions = this.getTabRegions().slice();
	var wnds = this.getVisibleWindows();
	var index = mxUtils.indexOf(regions, graph.container) + 1;
	var groups = [];
	var all = [];

	for (var i = 0; i < wnds.length; i++)
	{
		if (mxUtils.indexOf(regions, wnds[i].window.div) < 0)
		{
			regions.splice(index++, 0, wnds[i].window.div);
		}
	}

	for (var i = 0; i < regions.length; i++)
	{
		var region = regions[i];

		// Collapsed panels have a width of 0 and a border
		if (region != null && region.clientWidth > 0 && region.clientHeight > 0 &&
			mxUtils.getCurrentStyle(region).visibility != 'hidden')
		{
			// The diagram is one control for its cells (see onKeyDown), or the links
			// in its labels follow it if it cannot be edited, eg. in the lightbox
			var elts = (region != graph.container) ? Dialog.getTabStops(region) :
				((graph.isEnabled()) ? [region] : [region].concat(Dialog.getTabStops(region)));
			var stops = [];

			// Windows without controls, eg. Outline, are one control (see focusTabStop)
			if (elts.length == 0 && region.getAttribute('role') == 'dialog')
			{
				elts = [region];
			}

			// The buttons in the title bar of a window come after its controls
			for (var j = 0; j < wnds.length; j++)
			{
				if (wnds[j].window.div == region)
				{
					var controls = [];
					var buttons = [];

					for (var k = 0; k < elts.length; k++)
					{
						if (mxUtils.isAncestorNode(wnds[j].window.title, elts[k]))
						{
							buttons.push(elts[k]);
						}
						else
						{
							controls.push(elts[k]);
						}
					}

					elts = controls.concat(buttons);
				}
			}

			for (var j = 0; j < elts.length; j++)
			{
				if (mxUtils.indexOf(all, elts[j]) < 0)
				{
					stops.push(elts[j]);
					all.push(elts[j]);
				}
			}

			groups.push({region: region, stops: stops});
		}
	}

	return groups;
};

/**
 * Returns the controls of the user interface or of the given groups in the
 * order of Tab (see getTabGroups).
 */
EditorUi.prototype.getTabStops = function(groups)
{
	groups = (groups != null) ? groups : this.getTabGroups();
	var stops = [];

	for (var i = 0; i < groups.length; i++)
	{
		stops = stops.concat(groups[i].stops);
	}

	return stops;
};

/**
 * Returns the position of the given element in the order of Tab of the given
 * groups (see getTabGroups): the index of the innermost control that is or
 * contains the element or, for another element, eg. a click into the format
 * panel, the index of the next control minus 0.5. Returns null for elements
 * outside of the groups.
 */
EditorUi.prototype.getTabIndex = function(groups, elt)
{
	var count = 0;

	for (var i = 0; i < groups.length; i++)
	{
		var stops = groups[i].stops;

		if (mxUtils.isAncestorNode(groups[i].region, elt))
		{
			// The controls of a group are not in the order of the document if
			// a window moves its title bar buttons to the end (see getTabGroups),
			// and controls may contain controls, eg. the button of a page tab
			var index = null;

			for (var j = 0; j < stops.length; j++)
			{
				if (mxUtils.isAncestorNode(stops[j], elt) && (index == null ||
					mxUtils.isAncestorNode(stops[index], stops[j])))
				{
					index = j;
				}
			}

			if (index != null)
			{
				return count + index;
			}

			for (var j = 0; j < stops.length; j++)
			{
				if ((elt.compareDocumentPosition(stops[j]) &
					Node.DOCUMENT_POSITION_FOLLOWING) != 0)
				{
					return count + j - 0.5;
				}
			}

			return count + stops.length - 0.5;
		}

		count += stops.length;
	}

	return null;
};

/**
 * Returns the element that Tab and Shift+Tab start from: the last clicked
 * element if no other key was pressed after the click and no Tab used it,
 * else the element with the focus.
 */
EditorUi.prototype.getTabStart = function()
{
	return (this.tabStart != null && document.body.contains(this.tabStart)) ?
		this.tabStart : document.activeElement;
};

/**
 * Specifies if Shift+Cursor selects the nearest shape or connector in that
 * direction and Alt+Cursor moves the selection by the grid size, instead of
 * the other way around (see createKeyHandler). Default is false.
 */
EditorUi.prototype.shiftArrowSelect = false;

/**
 * Specifies if the empty selection of the diagram is the stop of Tab after its
 * last cell, not the stop before its first cell (see onKeyDown). Other keys and
 * clicks reset this (see tabStartHandler). Default is false.
 */
EditorUi.prototype.tabEndOfDiagram = false;

/**
 * Returns the focus and the selection that Tab and Shift+Tab go back to (see
 * moveTabFocus). The focus in the diagram is the diagram.
 */
EditorUi.prototype.getTabState = function()
{
	var graph = this.editor.graph;
	var focus = document.activeElement;

	return {focus: (mxUtils.isAncestorNode(graph.container, focus)) ? graph.container : focus,
		cells: graph.getSelectionCells(), end: this.tabEndOfDiagram};
};

/**
 * Returns true if the given states (see getTabState) have the same focus and
 * selection.
 */
EditorUi.prototype.isTabState = function(a, b)
{
	var result = a.focus == b.focus && a.cells.length == b.cells.length &&
		a.end == b.end;

	for (var i = 0; i < a.cells.length && result; i++)
	{
		result = a.cells[i] == b.cells[i];
	}

	return result;
};

/**
 * Restores the given state (see getTabState) and returns true if its focus is
 * still visible. The selection is restored before the focus as the typing shim
 * takes the focus for a new selection (see updateTypingShim).
 */
EditorUi.prototype.restoreTabState = function(state)
{
	var graph = this.editor.graph;
	var result = state.focus != null && state.focus != document.body &&
		document.body.contains(state.focus) && state.focus.getClientRects().length > 0;

	if (result)
	{
		var cells = [];

		for (var i = 0; i < state.cells.length; i++)
		{
			if (graph.model.contains(state.cells[i]))
			{
				cells.push(state.cells[i]);
			}
		}

		if (!this.isTabState({focus: null, cells: cells},
			{focus: null, cells: graph.getSelectionCells()}))
		{
			graph.setSelectionCells(cells);
		}

		this.tabStart = null;
		this.tabEndOfDiagram = state.end;
		this.focusTabStop(state.focus);
	}

	return result;
};

/**
 * Moves the focus for Tab or Shift+Tab with the given function, which returns
 * true if it moved the focus, and returns true if the focus was moved. Shift+Tab
 * right after Tab and Tab right after Shift+Tab go back to the focus and the
 * selection before, also for a series of keystrokes, eg. after Tab moved into
 * the diagram, which keeps its selection. Other keys and clicks clear this
 * history (see tabStartHandler).
 */
EditorUi.prototype.moveTabFocus = function(previous, funct)
{
	var history = (this.tabHistory != null) ? this.tabHistory : [];
	var last = history[history.length - 1];
	var state = this.getTabState();
	var result = false;

	if (last != null && !this.isTabState(last.to, state))
	{
		history = [];
		last = null;
	}

	if (last != null && last.previous != previous && this.restoreTabState(last.from))
	{
		history.pop();
		result = true;
	}
	else
	{
		result = funct();
		var to = this.getTabState();

		if (result && !this.isTabState(state, to))
		{
			history.push({previous: previous, from: state, to: to});
		}
	}

	this.tabHistory = history;

	return result;
};

/**
 * Moves the focus from the given element, or from nothing, to the next or
 * previous control in the order of Tab (see getTabGroups) and returns true if
 * the focus was moved. The order wraps around, except in a frame, eg. in embed
 * mode, where Tab and Shift+Tab leave the editor at the ends of the order. Tab
 * and Shift+Tab into the diagram keep the selection, where the empty selection
 * comes before the first cell for Tab and after the last cell for Shift+Tab
 * (see onKeyDown).
 */
EditorUi.prototype.focusAdjacentTabStop = function(elt, previous)
{
	var graph = this.editor.graph;
	var groups = this.getTabGroups();
	var stops = this.getTabStops(groups);
	var index = this.getAdjacentTabIndex(groups, stops, elt, previous);
	var next = null;

	if (index != null && (window.self === window.top ||
		(index >= 0 && index < stops.length)))
	{
		next = stops[mxUtils.mod(index, stops.length)];
	}

	if (next != null)
	{
		this.tabStart = null;
		this.focusTabStop(next);

		if (next == graph.container)
		{
			this.tabEndOfDiagram = previous;
		}
		// Selects the text like Tab does
		else if (next.nodeName == 'INPUT')
		{
			next.select();
		}
	}

	return next != null;
};

/**
 * Returns the position in the given controls in the order of Tab (see
 * getTabGroups) that Tab or Shift+Tab moves to from the given element, or
 * from nothing, which is before the first or after the last control at the
 * ends of the order, or null if the element is in no part of the order, eg.
 * in a window that is not one of them (see getWindows).
 */
EditorUi.prototype.getAdjacentTabIndex = function(groups, stops, elt, previous)
{
	var index = (elt == null || elt == document.body) ? ((previous) ?
		stops.length - 0.5 : -0.5) : this.getTabIndex(groups, elt);

	return (stops.length > 0 && index != null) ? ((previous) ?
		Math.ceil(index - 1) : Math.floor(index + 1)) : null;
};

/**
 * Returns true if Tab or Shift+Tab from the given element leave the editor,
 * which is if the editor is in a frame, eg. in embed mode, and the element is
 * the last or the first control in the order of Tab (see focusFrameExit).
 */
EditorUi.prototype.isTabOrderEnd = function(elt, previous)
{
	var result = false;

	if (window.self !== window.top)
	{
		var groups = this.getTabGroups();
		var stops = this.getTabStops(groups);
		var index = this.getAdjacentTabIndex(groups, stops, elt, previous);
		result = index != null && (index < 0 || index >= stops.length);
	}

	return result;
};

/**
 * Moves the focus to an element at the end of the document, or at its start
 * if previous is true, if the editor is in a frame, eg. in embed mode, so
 * that the Tab or Shift+Tab of the browser leaves the frame at the ends of the
 * order of Tab (see focusAdjacentTabStop), which follows the reading order,
 * not the order of the document. The element is removed when it loses the
 * focus.
 */
EditorUi.prototype.focusFrameExit = function(previous)
{
	if (window.self !== window.top && document.body != null)
	{
		// A tab stop as Chrome wraps around in the frame from other elements
		var elt = document.createElement('div');
		elt.setAttribute('tabindex', '0');
		elt.style.position = 'fixed';
		elt.style.width = '1px';
		elt.style.height = '1px';
		elt.style.overflow = 'hidden';
		elt.style.outline = 'none';

		mxEvent.addListener(elt, 'blur', function()
		{
			if (elt.parentNode != null)
			{
				elt.parentNode.removeChild(elt);
			}
		});

		document.body.insertBefore(elt, (previous) ? document.body.firstChild : null);
		elt.focus({preventScroll: true});
	}
};

/**
 * Returns true if the given element is in an area that scrolls, eg. the
 * shapes or the format panel, where the arrow keys without Shift are left to
 * the browser, which scrolls the area, and only Shift+arrow keys move the
 * focus (see focusTabStopInDirection). The diagram is no such area, eg. for
 * the shape picker.
 */
EditorUi.prototype.isInScrollArea = function(elt)
{
	var graph = this.editor.graph;

	for (var node = elt; node != null && node != document.body && node != graph.container &&
		node.nodeType == mxConstants.NODETYPE_ELEMENT; node = node.parentNode)
	{
		var style = mxUtils.getCurrentStyle(node);

		if (style != null && (/^(auto|scroll|overlay)$/.test(style.overflowY) ||
			/^(auto|scroll|overlay)$/.test(style.overflowX)))
		{
			return true;
		}
	}

	return false;
};

/**
 * Returns the element of the given keystroke, which is the element with the
 * focus if the keystroke removed its source, eg. the item of a menu that
 * Shift+Arrow Left closed (see mxPopupMenu.keyDown).
 */
EditorUi.prototype.getKeySource = function(evt)
{
	var source = mxEvent.getSource(evt);

	return (source != null && document.body.contains(source)) ?
		source : document.activeElement;
};

/**
 * Returns true if the given element uses the given arrow keystroke itself
 * instead of moving the focus (see focusTabStopInDirection): multi-line text
 * uses all arrow keys, selects, sliders, radio buttons, number and date fields
 * use them without Shift, text fields with suggestions (datalist) use Arrow Up
 * and Down without Shift, and other text fields use Shift+Arrow Left and Right
 * to select text, unless they are read-only, and Arrow Left and Right without
 * Shift except at the start and the end of their text. Shift+arrow keys move
 * the focus from everywhere else, also from menus (see mxPopupMenu.keyDown).
 */
EditorUi.prototype.isArrowKeyEvent = function(elt, evt)
{
	var result = elt.isContentEditable || elt.nodeName == 'TEXTAREA';

	if (!result && mxEvent.isShiftDown(evt))
	{
		result = (evt.keyCode == 37 || evt.keyCode == 39) &&
			this.isTextInputElement(elt) && !elt.readOnly;
	}
	else if (!result)
	{
		if (elt.nodeName == 'SELECT' || (elt.nodeName == 'INPUT' &&
			(/^(range|radio|number|date|datetime-local|month|time|week)$/.test(elt.type) ||
			((evt.keyCode == 38 || evt.keyCode == 40) && elt.list != null))))
		{
			result = true;
		}
		else if (this.isTextInputElement(elt) && (evt.keyCode == 37 || evt.keyCode == 39))
		{
			try
			{
				result = elt.selectionStart == null || elt.selectionStart != elt.selectionEnd ||
					((evt.keyCode == 37) ? elt.selectionStart > 0 :
					elt.selectionEnd < elt.value.length);
			}
			catch (e)
			{
				result = true;
			}
		}
	}

	return result;
};

/**
 * Moves the focus from the given control outside of the diagram to the
 * nearest control in the direction of the given arrow key (see
 * getDirectionalDistance), in the same part of the user interface if region
 * is true, in a window or in the dialog that is showing, and returns true if
 * the focus was moved. The diagram, where the arrow keys move and select
 * cells, is left with Shift+Cursor without a selection (see createKeyHandler),
 * Tab and Escape, and keeps its selection when the focus moves into it.
 * Controls that float over the diagram, eg. the toolbars of the sketch theme,
 * move into it after the last control of their part in the direction.
 */
EditorUi.prototype.focusTabStopInDirection = function(elt, keyCode, region)
{
	var graph = this.editor.graph;
	var next = null;

	if (elt != null && elt != document.body && (elt == graph.container ||
		!mxUtils.isAncestorNode(graph.container, elt)))
	{
		// A dialog that is showing is the only part of the user interface
		var groups = (this.dialog != null) ? [{region: this.dialog.container,
			stops: Dialog.getTabStops(this.dialog.container)}] : this.getTabGroups();
		var group = null;

		for (var i = 0; i < groups.length && group == null; i++)
		{
			if (mxUtils.isAncestorNode(groups[i].region, elt))
			{
				group = groups[i];
			}
		}

		if (group != null)
		{
			// Windows, eg. Layers, keep the focus as they float over the other parts,
			// and in windows and dialogs Arrow Left and Right stay in the row
			var inner = this.dialog != null || this.getToolWindow(elt) != null;
			var bounds = elt.getBoundingClientRect();
			var dx = (keyCode == 37) ? -1 : ((keyCode == 39) ? 1 : 0);
			var dy = (keyCode == 38) ? -1 : ((keyCode == 40) ? 1 : 0);

			// Controls whose center is over the diagram float over it
			var diagram = graph.container.getBoundingClientRect();
			var cx = (bounds.left + bounds.right) / 2;
			var cy = (bounds.top + bounds.bottom) / 2;
			var floating = !region && !inner && elt != graph.container &&
				cx > diagram.left && cx < diagram.right &&
				cy > diagram.top && cy < diagram.bottom;
			var stops = (region || inner || floating) ? group.stops : this.getTabStops(groups);

			// Includes the controls of grids that are not tab stops, eg. the colors
			var targets = stops.concat(this.getDirectionalStops((region || inner || floating) ?
				group.region : document.body));

			var findNext = mxUtils.bind(this, function()
			{
				var result = null;
				var min = null;

				for (var i = 0; i < targets.length; i++)
				{
					if (!mxUtils.isAncestorNode(targets[i], elt) &&
						!mxUtils.isAncestorNode(elt, targets[i]))
					{
						var dist = this.getDirectionalDistance(bounds,
							targets[i].getBoundingClientRect(), dx, dy, inner);

						if (dist != null && (min == null || dist < min))
						{
							result = targets[i];
							min = dist;
						}
					}
				}

				return result;
			});

			// Arrow Left and Right move along the controls inside of a control
			// first, eg. the buttons in the title of a library
			next = (dx != 0) ? this.getInnerTabStop(stops, elt, dx) : null;

			if (next == null)
			{
				next = findNext();
			}

			// In windows and dialogs, Arrow Left and Right continue with the previous or
			// next control in the order of Tab at the ends of a row, eg. from the preview
			// of the More Shapes dialog to its buttons
			if (next == null && inner && dx != 0)
			{
				var index = this.getTabIndex([group], elt);

				if (index != null)
				{
					next = group.stops[(dx > 0) ? Math.floor(index) + 1 : Math.ceil(index) - 1] || null;
				}
			}

			if (next == null)
			{
				// The diagram is beyond the last control of a part that floats over it
				if (floating)
				{
					next = graph.container;
				}
				// The diagram continues from its center if no control is beyond its
				// edge, eg. if the toolbars float over it in the sketch theme
				else if (elt == graph.container)
				{
					cx = bounds.left + elt.clientWidth / 2;
					cy = bounds.top + elt.clientHeight / 2;
					bounds = {left: cx, right: cx, top: cy, bottom: cy};
					next = findNext();
				}
			}

			if (next != null)
			{
				this.tabStart = null;

				// Moves only the focus, eg. without the menu that the search shows
				// when it gets the focus (see addMenuHandler)
				try
				{
					this.arrowFocus = true;
					this.focusTabStop(next);
				}
				finally
				{
					this.arrowFocus = false;
				}

				// Puts the caret at the end of the text in the direction of the
				// arrow key, so that the next arrow key in this direction moves on
				if (next.nodeName == 'INPUT' && this.isTextInputElement(next))
				{
					try
					{
						var pos = (keyCode == 37) ? 0 : next.value.length;
						next.setSelectionRange(pos, pos);
					}
					catch (e)
					{
						// ignores fields without a caret, eg. numbers
					}
				}
			}
		}
	}

	return next != null;
};

/**
 * Returns the control before (dx is -1) or after (dx is 1) the given control
 * in the row of a control of the given controls and the controls inside of
 * it, eg. the title of a library and its buttons, or null if there is none
 * (see focusTabStopInDirection).
 */
EditorUi.prototype.getInnerTabStop = function(stops, elt, dx)
{
	var row = null;

	for (var i = 0; i < stops.length && row == null; i++)
	{
		if (mxUtils.isAncestorNode(stops[i], elt))
		{
			var inner = [];

			for (var j = 0; j < stops.length; j++)
			{
				if (stops[j] != stops[i] && mxUtils.isAncestorNode(stops[i], stops[j]))
				{
					inner.push(stops[j]);
				}
			}

			if (inner.length > 0)
			{
				row = [stops[i]].concat(inner);
			}
		}
	}

	var index = (row != null) ? mxUtils.indexOf(row, elt) + dx : -1;

	return (index >= 0 && index < row.length) ? row[index] : null;
};

/**
 * Selects the shape or connector that is nearest to the selection in the
 * direction of the given arrow key (see getDirectionalDistance) and returns
 * true if a cell was selected. A connector counts as the middle of its path,
 * so that it comes between the shapes that it connects. Cells that contain or
 * are contained in the selection, labels of connectors and cells whose center
 * is not beyond the center of the selection are skipped, so that eg. two
 * connectors on the same path do not select each other. Each level of nesting
 * between a cell and the selection counts as 1 px, so that eg. the next cell
 * of a table comes before its row, which has the same edges, and a shape next
 * to a list before its items (Tab goes into containers, Shift+Tab out).
 */
EditorUi.prototype.selectCellInDirection = function(keyCode)
{
	var graph = this.editor.graph;
	var model = graph.model;
	var cell = graph.getSelectionCell();
	var next = null;

	var bounds = function(s)
	{
		var p = (model.isEdge(s.cell)) ? graph.view.getPoint(s) : null;

		return (p != null) ? {left: p.x, top: p.y, right: p.x, bottom: p.y} :
			{left: s.x, top: s.y, right: s.x + s.width, bottom: s.y + s.height};
	};

	var depth = function(c)
	{
		var result = 0;

		for (var p = model.getParent(c); p != null; p = model.getParent(p))
		{
			result++;
		}

		return result;
	};

	var state = graph.view.getState(cell);

	if (state != null)
	{
		var level = depth(cell);
		var a = bounds(state);
		var dx = (keyCode == 37) ? -1 : ((keyCode == 39) ? 1 : 0);
		var dy = (keyCode == 38) ? -1 : ((keyCode == 40) ? 1 : 0);
		var min = null;

		graph.view.states.visit(mxUtils.bind(this, function(key, s)
		{
			if (s.cell != cell && (model.isEdge(s.cell) || (model.isVertex(s.cell) &&
				!model.isEdge(model.getParent(s.cell)))) &&
				graph.isCellSelectable(s.cell) &&
				!model.isAncestor(s.cell, cell) &&
				!model.isAncestor(cell, s.cell))
			{
				var b = bounds(s);
				var dist = (dx * (b.left + b.right - a.left - a.right) +
					dy * (b.top + b.bottom - a.top - a.bottom) > 0) ?
					this.getDirectionalDistance(a, b, dx, dy) : null;

				if (dist != null)
				{
					dist += Math.abs(depth(s.cell) - level);
				}

				if (dist != null && (min == null || dist < min))
				{
					next = s.cell;
					min = dist;
				}
			}
		}));

		if (next != null)
		{
			graph.setSelectionCell(next);
			graph.scrollCellToVisible(next);
		}
	}

	return next != null;
};

/**
 * Returns the visible controls in the given element that Shift+arrow keys move
 * to although they are not tab stops, eg. the colors of the color dialog (see
 * Editor.createKeyboardGrid).
 */
EditorUi.prototype.getDirectionalStops = function(container)
{
	var elts = container.getElementsByClassName('geDirectionalStop');
	var result = [];

	for (var i = 0; i < elts.length; i++)
	{
		if (elts[i].getClientRects().length > 0)
		{
			result.push(elts[i]);
		}
	}

	return result;
};

/**
 * Returns the distance from the bounds a to the bounds b in the direction
 * dx, dy or null if b is not in that direction, or for left and right not in
 * the same row if row is true. The gap across the direction counts 30 times
 * for left and right and twice for up and down, so that the controls in the
 * same row or column come first, and the offset of the centers decides
 * between controls at the same distance.
 */
EditorUi.prototype.getDirectionalDistance = function(a, b, dx, dy, row)
{
	var tol = 2;
	var along = (dx > 0) ? b.left - a.right : ((dx < 0) ? a.left - b.right :
		((dy > 0) ? b.top - a.bottom : a.top - b.bottom));
	var result = null;

	if (along >= -tol)
	{
		var across = (dx != 0) ? Math.max(0, Math.max(a.top, b.top) -
			Math.min(a.bottom, b.bottom)) : Math.max(0, Math.max(a.left, b.left) -
			Math.min(a.right, b.right));
		var offset = (dx != 0) ? Math.abs((a.top + a.bottom) - (b.top + b.bottom)) / 2 :
			Math.abs((a.left + a.right) - (b.left + b.right)) / 2;

		if (!row || dx == 0 || across == 0)
		{
			result = Math.max(0, along) + ((dx != 0) ? 30 : 2) * across + offset / 100;
		}
	}

	return result;
};

/**
 * Inserts the focused or else the first shape of the shown shape picker for a
 * keystroke that types a character and returns true if it did. The character
 * becomes the label, like typing on a selected cell. Space is left for panning
 * and keys with a binding run their shortcut. Characters typed with AltGr
 * (which Windows reports with Ctrl and Alt pressed) are typed, keys with Alt
 * or Ctrl alone are not. Called from onKeyPress for keystrokes in the container
 * (also in the typing shim of a selected cell) and from the key handler for
 * keystrokes outside (eg. if the page has the focus).
 */
EditorUi.prototype.typeIntoShapePicker = function(evt)
{
	var graph = this.editor.graph;
	var altGraph = !mxClient.IS_MAC && typeof evt.getModifierState === 'function' &&
		evt.getModifierState('AltGraph');

	if (this.isShapePickerVisible() && this.shapePicker.insertShapeForTyping != null &&
		this.isImmediateEditingEvent(evt) && graph.isEnabled() && !graph.isEditing() &&
		evt.key != null && evt.key.length === 1 && evt.key != ' ' &&
		(altGraph || (!mxEvent.isAltDown(evt) && !mxEvent.isControlDown(evt))) &&
		!mxEvent.isMetaDown(evt) && !EditorUi.isComposingKeyEvent(evt) &&
		(this.keyHandler == null || this.keyHandler.resolveFunction(evt) == null))
	{
		this.shapePicker.insertShapeForTyping(evt);

		return true;
	}

	return false;
};

/**
 * Starts editing on keydown for the selected cell. This is a fallback for
 * when the typing shim is not active. The shim handles IME correctly by
 * keeping an invisible textarea focused so the OS engages IME from the
 * first keystroke.
 */
EditorUi.prototype.onKeyPress = function(evt)
{
	var graph = this.editor.graph;

	// Typing while a shape picker is shown inserts one of its shapes, also
	// if a cell is selected and the typing shim has the focus
	if (this.typeIntoShapePicker(evt))
	{
		return;
	}

	// Skip if the event came from the typing shim (the shim handles editing start)
	if (this.typingShim != null && mxEvent.getSource(evt) === this.typingShim)
	{
		return;
	}

	// KNOWN: Focus does not work if label is empty in quirks mode
	if (this.isImmediateEditingEvent(evt) && !graph.isEditing() && !graph.isSelectionEmpty() &&
		!mxEvent.isAltDown(evt) && !mxEvent.isControlDown(evt) && !mxEvent.isMetaDown(evt))
	{
		// evt.key.length === 1 identifies printable characters (excludes "Shift", "Enter", etc.)
		// keyCode 229 indicates IME is processing the input
		if ((evt.key != null && evt.key.length === 1) || evt.keyCode === 229)
		{
			// Defers to mxKeyHandler if it has a binding for this key
			// (e.g. "/" for omni search) to avoid intercepting shortcuts
			if (this.keyHandler != null && this.keyHandler.resolveFunction(evt) != null)
			{
				return;
			}

			graph.escape();
			graph.cellEditor.editByTyping = true;
			graph.startEditing();
		}
	}
};

/**
 * Returns true if focusing an editable element on this device is expected to
 * engage the virtual keyboard (Android and iOS tablets, other multi-touch
 * devices). Hidden editable elements that only exist to capture keystrokes or
 * clipboard events from a physical keyboard use this to add inputmode="none",
 * which keeps the soft keyboard and its side effects (viewport resize, scroll
 * of the focused element into view) out of the way.
 */
EditorUi.prototype.isVirtualKeyboardDevice = function()
{
	return mxClient.IS_ANDROID || mxClient.IS_IOS ||
		('ontouchstart' in document.documentElement && navigator.maxTouchPoints > 1);
};

/**
 * Creates and installs a hidden textarea ("typing shim") that stays focused
 * when a cell is selected but not being edited. Because the OS sees an editable
 * element with focus, it properly engages IME from the very first keystroke.
 * When input is detected (regular text or composed IME text), the shim starts
 * the real cell editing and injects the captured text.
 */
EditorUi.prototype.installTypingShim = function()
{
	var ui = this;
	var graph = this.editor.graph;

	var shim = document.createElement('textarea');
	shim.setAttribute('autocomplete', 'off');
	shim.setAttribute('autocorrect', 'off');
	shim.setAttribute('autocapitalize', 'off');
	shim.setAttribute('spellcheck', 'false');

	// Names the field that has the focus while a cell is selected (typing edits its label)
	shim.setAttribute('aria-label', mxResources.get('editText'));

	// Suppress virtual keyboard on touch devices (Android/iOS tablets).
	// The shim is for capturing keystrokes from physical keyboards and IME;
	// on touch-only devices focusing a textarea triggers the soft keyboard.
	if (this.isVirtualKeyboardDevice())
	{
		shim.setAttribute('inputmode', 'none');
	}

	shim.tabIndex = -1;
	shim.className = 'mxTypingShim';
	shim.style.cssText = 'position:absolute;overflow:hidden;resize:none;' +
		'outline:none;border:none;padding:0;margin:0;z-index:1;' +
		'width:4px;height:1em;opacity:0;pointer-events:none;';

	this.typingShim = shim;
	var composing = false;

	// Captures text from the shim and starts editing
	var startEditingFromShim = mxUtils.bind(this, function()
	{
		if (!composing && shim.value.length > 0)
		{
			var text = shim.value;
			shim.value = '';
			this.hideTypingShim();

			graph.escape();
			graph.cellEditor.editByTyping = true;
			graph.startEditing(null, text);
		}
	});

	// Track IME composition state
	mxEvent.addListener(shim, 'compositionstart', function()
	{
		composing = true;
	});

	// Some browsers fire input before compositionend, so also
	// check for text to capture when composition finishes
	mxEvent.addListener(shim, 'compositionend', function()
	{
		composing = false;
		startEditingFromShim();
	});

	// Detect input and start editing with the captured text.
	// During composition, waits for compositionend first.
	mxEvent.addListener(shim, 'input', function()
	{
		startEditingFromShim();
	});

	// Handle keydown: let printable characters through to the shim,
	// but prevent non-printable keys from affecting the textarea
	// content while still allowing them to bubble for graph handling
	mxEvent.addListener(shim, 'keydown', mxUtils.bind(this, function(evt)
	{
		// IME processing: let through
		if (evt.keyCode === 229)
		{
			return;
		}

		// Ctrl/Meta modifier: let through for clipboard shortcuts (Ctrl+C/V/X)
		// and other modifier-based shortcuts. The clipboard textInput mechanism
		// in diagramly/EditorUi.js handles Ctrl/Meta by focusing a separate
		// contentEditable element, so these events must not be prevented.
		if (mxEvent.isControlDown(evt) || mxEvent.isMetaDown(evt))
		{
			return;
		}

		// Shift+Insert: let through for native paste via the same
		// clipboard element (shown on the Insert keydown there)
		if (evt.keyCode == 45 && mxEvent.isShiftDown(evt) && !mxEvent.isAltDown(evt))
		{
			return;
		}

		// Printable character without modifier: let it type into the shim
		if (evt.key != null && evt.key.length === 1 && !mxEvent.isAltDown(evt))
		{
			// But check for keyboard shortcuts bound to this key
			if (this.keyHandler != null && this.keyHandler.resolveFunction(evt) != null)
			{
				evt.preventDefault();
			}

			return;
		}

		// Non-printable key (arrows, delete, escape, tab, etc.):
		// prevent textarea behavior but let event bubble for graph handling
		evt.preventDefault();
	}));

	// Show/hide shim based on selection changes.
	// Also defer in case cell states are not yet available
	// (e.g., after programmatic cell insertion before view validation).
	graph.getSelectionModel().addListener(mxEvent.CHANGE, mxUtils.bind(this, function()
	{
		this.updateTypingShim();

		window.setTimeout(mxUtils.bind(this, function()
		{
			this.updateTypingShim();
		}), 0);
	}));

	// Hide shim when editing starts
	graph.addListener(mxEvent.EDITING_STARTED, mxUtils.bind(this, function()
	{
		this.hideTypingShim();
	}));

	// Re-show shim when editing ends if a cell is still selected
	graph.addListener(mxEvent.EDITING_STOPPED, mxUtils.bind(this, function()
	{
		// Defer to let focus settle after editing stops
		window.setTimeout(mxUtils.bind(this, function()
		{
			this.updateTypingShim();
		}), 0);
	}));

	// Redirect container focus to the shim. Many code paths call
	// graph.container.focus() after inserting cells or stopping
	// editing (Sidebar.itemClicked, mxDragSource.drop, etc.).
	// Make the container focusable so we can intercept this.
	if (graph.container.tabIndex == null || graph.container.tabIndex < 0)
	{
		graph.container.tabIndex = -1;
	}

	mxEvent.addListener(graph.container, 'focus', mxUtils.bind(this, function()
	{
		this.updateTypingShim();
	}));

	// Override focusContainer to redirect to shim after editing stops
	var cellEditorFocusContainer = graph.cellEditor.focusContainer;

	graph.cellEditor.focusContainer = mxUtils.bind(this, function()
	{
		if (!graph.isSelectionEmpty() && !graph.isEditing())
		{
			this.updateTypingShim();
		}
		else
		{
			cellEditorFocusContainer.apply(graph.cellEditor);
		}
	});
};

/**
 * Keystrokes in the typing shim are for the diagram, not for a text field, so
 * a menu that is showing handles them (see mxPopupMenu.documentKeyDown).
 */
(function()
{
	var mxPopupMenuIsTextInputEvent = mxPopupMenu.prototype.isTextInputEvent;

	mxPopupMenu.prototype.isTextInputEvent = function(evt)
	{
		return mxPopupMenuIsTextInputEvent.apply(this, arguments) &&
			mxEvent.getSource(evt).className != 'mxTypingShim';
	};
})();

/**
 * Shows or hides the typing shim based on the current state.
 */
EditorUi.prototype.updateTypingShim = function()
{
	// Deferred updates can run after the UI was destroyed
	if (this.editor == null)
	{
		return;
	}

	var graph = this.editor.graph;

	if (!graph.isEditing() && !graph.isSelectionEmpty() &&
		graph.isEnabled() && !graph.isCellLocked(graph.getSelectionCell()))
	{
		this.showTypingShim();
	}
	else
	{
		this.hideTypingShim();
	}
};

/**
 * Shows the typing shim, positions it near the selected cell, and focuses it.
 */
EditorUi.prototype.showTypingShim = function()
{
	var graph = this.editor.graph;
	var shim = this.typingShim;

	if (shim == null || graph.isEditing())
	{
		return;
	}

	var cell = graph.getSelectionCell();
	var state = graph.getView().getState(cell);

	if (state != null)
	{
		// Never steal focus from a text input or editable element that lives
		// outside the graph container (Find/Replace, Edit Data, ...). Checked
		// before either the clipboard element or the shim is focused: a
		// clipboard element left attached (e.g. after Ctrl+F, whose Ctrl/Meta
		// keyup teardown the Find dialog consumes) would otherwise grab the
		// next keystroke out of the search field.
		var ae = document.activeElement;

		if (ae != null && ae !== document.body && ae !== graph.container &&
			!graph.container.contains(ae))
		{
			return;
		}

		// Position near the cell so IME candidate window appears at the right
		// location, inside the visible area of the container, as Safari scrolls
		// the container to the focused shim despite preventScroll (eg. to the
		// top left corner of a large cell or the source of an edge)
		var c = graph.container;
		shim.style.left = Math.round(Math.max(c.scrollLeft, Math.min(state.x,
			c.scrollLeft + c.clientWidth - 8))) + 'px';
		shim.style.top = Math.round(Math.max(c.scrollTop, Math.min(state.y,
			c.scrollTop + c.clientHeight - 24))) + 'px';

		if (shim.parentNode !== graph.container)
		{
			graph.container.appendChild(shim);
		}

		shim.value = '';

		// If the native clipboard textInput is present (Ctrl/Meta is held),
		// keep focus on it so Ctrl+V/C/X reach its handlers instead of the
		// shim. Without this, Ctrl+click moves focus to graph.container,
		// focus events bring focus to the shim, and a subsequent Ctrl+V
		// pastes into the shim and triggers cell-edit-from-typing.
		if (this.clipboardElt != null && this.clipboardElt.parentNode != null)
		{
			// Safari ignores {preventScroll: true} when focusing the contentEditable
			// clipboard div and scrolls the container to it, so snapshot and restore the
			// scroll position around the focus/selectAll - the same workaround the
			// Ctrl/Meta keydown handler uses for this element.
			var sx = graph.container.scrollLeft;
			var sy = graph.container.scrollTop;

			this.clipboardElt.focus({preventScroll: true});

			// Select via a Range instead of execCommand('selectAll'): selectAll fires a
			// selectstart that, when focus is contended (eg. during a rubberband), targets
			// document.body and is cancelled by the body/root selectstart block - leaving
			// no selection, so a later Ctrl+V lands on body and is swallowed. A Range
			// fires no selectstart and is scoped to the clipboard element.
			try
			{
				var clipRange = document.createRange();
				clipRange.selectNodeContents(this.clipboardElt);
				var clipSel = window.getSelection();

				if (clipSel != null)
				{
					clipSel.removeAllRanges();
					clipSel.addRange(clipRange);
				}
			}
			catch (e)
			{
				// ignore
			}

			graph.container.scrollLeft = sx;
			graph.container.scrollTop = sy;

			return;
		}

		// External inputs are already handled by the early return above, so ae
		// is null/body/container/inside-container here. Still defer to a
		// contentEditable inside the container (e.g. the clipboard element).
		if (ae == null || ae.contentEditable !== 'true')
		{
			var sx = graph.container.scrollLeft;
			var sy = graph.container.scrollTop;

			shim.focus({preventScroll: true});

			// Restores the scroll position if the browser ignored preventScroll
			if (graph.container.scrollLeft != sx || graph.container.scrollTop != sy)
			{
				graph.container.scrollLeft = sx;
				graph.container.scrollTop = sy;
			}
		}
	}
};

/**
 * Hides and removes the typing shim from the DOM.
 */
EditorUi.prototype.hideTypingShim = function()
{
	var shim = this.typingShim;

	if (shim != null && shim.parentNode != null)
	{
		var focused = document.activeElement == shim;
		shim.parentNode.removeChild(shim);

		// Keeps the focus in the diagram, eg. after deleting the selected cell
		if (focused)
		{
			this.editor.graph.container.focus({preventScroll: true});
		}
	}
};

/**
 * Returns true if the given event should start editing. This implementation returns true.
 */
EditorUi.prototype.isImmediateEditingEvent = function(evt)
{
	return true;
};

/**
 * Updates the CSS for the given element to match the selection. The optional
 * label is the element for the text of no marker, which is otherwise written
 * to the marker element. If noneImage is true, no marker is shown as the
 * image of None in the menu of the markers (the line without a marker, named
 * None) instead of the text.
 */
EditorUi.prototype.updateCssForMarker = function(markerDiv, prefix, shape, marker, fill, label, noneImage)
{
	var src = this.getImageForMarker(marker, fill, shape);
	var none = src == null && noneImage;
	markerDiv.innerHTML = '';

	if (label != null)
	{
		label.innerHTML = '';
	}

	if (src == null && !none)
	{
		mxUtils.write((label != null) ? label : markerDiv, mxResources.get('none'));
	}
	else
	{
		var img = document.createElement('img');
		img.setAttribute('src', (none) ? Format.noMarkerImage.src : src);

		if (none)
		{
			img.setAttribute('alt', mxResources.get('none'));
		}

		if (prefix == 'end')
		{
			mxUtils.setPrefixedStyle(img.style, 'transform', 'scaleX(-1)');
		}

		markerDiv.appendChild(img);
	}
};

/**
 * Returns the image for the given marker, fill and shape.
 */
EditorUi.prototype.getImageForMarker = function(marker, fill, shape)
{
	var result = null;

	if (shape == 'flexArrow')
	{
		if (marker != null && marker != mxConstants.NONE)
		{
			result = Format.blockMarkerImage.src;
		}
		else
		{
			result = null;
		}
	}
	else if (marker == mxConstants.ARROW_CLASSIC)
	{
		result = (fill != '1') ? Format.classicMarkerImage.src :
			Format.classicFilledMarkerImage.src
	}
	else if (marker == mxConstants.ARROW_CLASSIC_THIN)
	{
		result = (fill != '1') ? Format.classicThinMarkerImage.src :
			Format.openThinFilledMarkerImage.src;
	}
	else if (marker == mxConstants.ARROW_OPEN)
	{
		result = Format.openFilledMarkerImage.src;
	}
	else if (marker == mxConstants.ARROW_OPEN_THIN)
	{
		result = Format.openThinFilledMarkerImage.src;
	}
	else if (marker == mxConstants.ARROW_BLOCK)
	{
		result = (fill != '1') ? Format.blockMarkerImage.src :
			Format.blockFilledMarkerImage.src;
	}
	else if (marker == mxConstants.ARROW_BLOCK_THIN)
	{
		result = (fill != '1') ? Format.blockThinMarkerImage.src :
			Format.blockThinFilledMarkerImage.src;
	}
	else if (marker == mxConstants.ARROW_OVAL)
	{
		result = (fill != '1') ? Format.ovalMarkerImage.src :
			Format.ovalFilledMarkerImage.src;
	}
	else if (marker == mxConstants.ARROW_DIAMOND)
	{
		result = (fill != '1') ? Format.diamondMarkerImage.src :
			Format.diamondFilledMarkerImage.src;
	}
	else if (marker == mxConstants.ARROW_DIAMOND_THIN)
	{
		result = (fill != '1') ? Format.diamondThinMarkerImage.src :
			Format.diamondThinFilledMarkerImage.src;
	}
	else if (marker == 'doubleBlock')
	{
		result = (fill != '1') ? Format.doubleBlockMarkerImage.src :
			Format.doubleBlockFilledMarkerImage.src;
	}
	else if (marker == 'box')
	{
		result = Format.boxMarkerImage.src;
	}
	else if (marker == 'halfCircle')
	{
		result = Format.halfCircleMarkerImage.src;
	}
	else if (marker == 'openAsync')
	{
		result = Format.openAsyncFilledMarkerImage.src;
	}
	else if (marker == 'async')
	{
		result = (fill != '1') ? Format.asyncMarkerImage.src :
			Format.asyncFilledMarkerImage.src;
	}
	else if (marker == 'dash')
	{
		result = Format.dashMarkerImage.src;
	}
	else if (marker == 'baseDash')
	{
		result = Format.baseDashMarkerImage.src;
	}
	else if (marker == 'cross')
	{
		result = Format.crossMarkerImage.src;
	}
	else if (marker == 'circle')
	{
		result = Format.circleMarkerImage.src;
	}
	else if (marker == 'circlePlus')
	{
		result = Format.circlePlusMarkerImage.src;
	}
	else if (marker == 'ERone')
	{
		result = Format.EROneMarkerImage.src;
	}
	else if (marker == 'ERmandOne')
	{
		result = Format.ERmandOneMarkerImage.src;
	}
	else if (marker == 'ERmany')
	{
		result = Format.ERmanyMarkerImage.src;
	}
	else if (marker == 'ERoneToMany')
	{
		result = Format.ERoneToManyMarkerImage.src;
	}
	else if (marker == 'ERzeroToOne')
	{
		result = Format.ERzeroToOneMarkerImage.src;
	}
	else if (marker == 'ERzeroToMany')
	{
		result = Format.ERzeroToManyMarkerImage.src;
	}
	else
	{
		result = null;
	}

	return result;
};

/**
 * Returns the image for the edge shape in the given style.
 */
EditorUi.prototype.getImageForEdgeShape = function(style)
{
	var result = Format.connectionImage.src;

	if (style.shape == 'link')
	{
		result = Format.linkEdgeImage.src;
	}
	else if (style.shape == 'flexArrow')
	{
		result = Format.arrowImage.src;
	}
	else if (style.shape == 'arrow')
	{
		result = Format.simpleArrowImage.src;
	}
	else if (style.shape == 'taperedArrow')
	{
		result = Format.taperedArrowImage.src;
	}
	else if (style.shape == 'filledEdge')
	{
		result = Format.filledEdgeImage.src;
	}
	else if (style.shape == 'pipe')
	{
		result = Format.pipeEdgeImage.src;
	}
	else if (style.shape == 'wire')
	{
		result = Format.wireEdgeImage.src;
	}

	return result;
};

/**
 * Returns the label of the buttons that add the next results of a search of
 * shapes (the search of the sidebar, the Shape popover of the inline toolbar
 * and the search of the shape picker). Themes may change its case.
 */
EditorUi.prototype.getMoreResultsLabel = function()
{
	return mxResources.get('moreResults');
};

/**
 * Returns the name of the shape of connectors in the given style, the title
 * of its item in the menu Connection of the Format panel (Line, Link,
 * Arrow, ...), for the image of getImageForEdgeShape.
 */
EditorUi.prototype.getNameForEdgeShape = function(style)
{
	var names = {'link': 'link', 'flexArrow': 'arrow', 'arrow': 'simpleArrow',
		'taperedArrow': 'taperedArrow', 'filledEdge': 'filledEdge',
		'pipe': 'pipe', 'wire': 'wire'};
	var shape = (style != null) ? style.shape : null;

	return mxResources.get((typeof shape === 'string' &&
		Object.prototype.hasOwnProperty.call(names, shape)) ?
		names[shape] : 'line');
};

/**
 * Returns the image for the edge style in the given style.
 */
EditorUi.prototype.getImageForEdgeStyle = function(style)
{
	// libavoid auto-routing edges are orthogonal + the flag; show the distinct
	// obstacle-avoiding icon rather than the plain orthogonal one.
	if (mxUtils.getValue(style, 'libavoidRouting', null) == '1')
	{
		return Format.libavoidImage.src;
	}

	var result = Format.orthogonalImage.src;
	var es = mxUtils.getValue(style, mxConstants.STYLE_EDGE, null);
	
	if (mxUtils.getValue(style, mxConstants.STYLE_NOEDGESTYLE, null) == '1')
	{
		es = null;
	}

	if (es == 'orthogonalEdgeStyle' && mxUtils.getValue(style,
		mxConstants.STYLE_CURVED, null) == '1')
	{
		result = Format.curvedImage.src;
	}
	else if (es == 'straight' || es == 'none' || es == null)
	{
		result = Format.straightImage.src;
	}
	else if (es == 'entityRelationEdgeStyle')
	{
		result = Format.entityImage.src;
	}
	else if (es == 'sequenceEdgeStyle')
	{
		result = Format.sequenceImage.src;
	}
	else if (es == 'elbowEdgeStyle')
	{
		result = (mxUtils.getValue(style, mxConstants.STYLE_ELBOW, null) == 'vertical') ?
			Format.verticalElbowImage.src : Format.horizontalElbowImage.src;
	}
	else if (es == 'isometricEdgeStyle')
	{
		result = (mxUtils.getValue(style, mxConstants.STYLE_ELBOW, null) == 'vertical') ?
			Format.verticalIsometricImage.src : Format.horizontalIsometricImage.src;
	}

	return result;
};

/**
 * Returns whether the given cells are connectors that are all auto-routed
 * (libavoidRouting=1 in their styles) with the routing loaded: the selection
 * of the switch Separate parallel connectors (libavoidLanes) in the popover
 * Waypoints of the inline toolbar, the Format panel and Properties.
 */
EditorUi.prototype.isAutoRoutedEdges = function(cells)
{
	var graph = this.editor.graph;

	if (typeof LibavoidRouting === 'undefined' || cells == null || cells.length == 0)
	{
		return false;
	}

	for (var i = 0; i < cells.length; i++)
	{
		if (!graph.model.isEdge(cells[i]) || mxUtils.getValue(
			graph.getCurrentCellStyle(cells[i]), 'libavoidRouting', null) != '1')
		{
			return false;
		}
	}

	return true;
};

/**
 * Returns '1' if all the given connectors are in lanes (libavoidLanes=1, see
 * LibavoidRouting.edgeSpacingFor), '0' if none is and null for both. As
 * there, a style without libavoidLanes whose libavoidEdgeSpacing is a
 * positive number is in lanes: the released 33.0.4 to 33.0.6 turned them on
 * with the distance alone. Read here, not by edgeSpacingFor, as the
 * extensions may be of another release for a while after one.
 */
EditorUi.prototype.getAutoRouteLanes = function(edges)
{
	var graph = this.editor.graph;
	var result = null;

	for (var i = 0; i < edges.length; i++)
	{
		var style = graph.getCurrentCellStyle(edges[i]);
		var lanes = mxUtils.getValue(style, 'libavoidLanes', null);
		var spacing = parseFloat(mxUtils.getValue(style, 'libavoidEdgeSpacing', null));
		var value = (lanes == '1' || (lanes == null && isFinite(spacing) &&
			spacing > 0)) ? '1' : '0';

		if (i > 0 && value != result)
		{
			return null;
		}

		result = value;
	}

	return result;
};

/**
 * Whether the connectors that this editor auto-routes get libavoidLanes=1
 * (Separate parallel connectors, addAutoRouteLanes), in every theme (the
 * driver, 20 December 2026: "bei allen themes neu für den edge style
 * "auto-route around shapes" den "separate parallel connectors" style
 * defaultmässig einschalten"): Auto-route of Waypoints in the inline
 * toolbar, the Format panel and the menu (also the dropdown of the toolbar
 * of Classic for new connectors, addAutoRouteLanesToCurrentStyle), and in
 * Fusion its new right-angled connectors and Route around shapes. It only
 * adds the key to the styles where this editor turns Auto-route on: the
 * routes depend on the styles alone, never on the theme, so a diagram that
 * is opened keeps its routes, and a 0 of the user stays.
 */
EditorUi.prototype.isAutoRouteLanesDefault = function()
{
	return true;
};

/**
 * Writes libavoidLanes=1 into the styles of the given connectors whose styles
 * have no libavoidLanes (a 0 of the user stays) if isAutoRouteLanesDefault, in
 * the current update of the model. Returns the connectors that it changed.
 */
EditorUi.prototype.addAutoRouteLanes = function(edges)
{
	var graph = this.editor.graph;
	var changed = [];

	if (edges != null && this.isAutoRouteLanesDefault())
	{
		for (var i = 0; i < edges.length; i++)
		{
			if (graph.model.isEdge(edges[i]) && mxUtils.getValue(
				graph.getCurrentCellStyle(edges[i]), 'libavoidLanes', null) == null)
			{
				changed.push(edges[i]);
			}
		}

		if (changed.length > 0)
		{
			graph.setCellStyles('libavoidLanes', '1', changed);
		}
	}

	return changed;
};

/**
 * Returns true while the default style of connectors is pinned (Set as
 * Default Style), so that style changes do not update it. The editor sets
 * its own in the constructor.
 */
EditorUi.prototype.isEdgeStyleIgnored = function()
{
	return false;
};

/**
 * After Auto-route of the menu Waypoints (force: nothing was selected),
 * writes libavoidLanes=1 into the style of new connectors (currentEdgeStyle)
 * if isAutoRouteLanesDefault, the pick updated that style and it auto-routes
 * them (libavoidRouting=1) without libavoidLanes (a 0 of the user stays).
 * The pick updates it with nothing selected (the dropdown of the toolbar of
 * Classic) and, with selected connectors, as the sticky default style
 * (updateDefaultStyle), never while it is pinned (isEdgeStyleIgnored), as
 * copyCellStyles in styleChanged. Only the style of connectors gets the key
 * (copyCellStyles would also write it into currentVertexStyle); the
 * styleChanged with no keys updates the toolbar, and with force it saves
 * the style (getPersistedEdgeStyle in diagramly) as the pick does; the
 * sticky style is not saved. Returns true if it wrote the key.
 */
EditorUi.prototype.addAutoRouteLanesToCurrentStyle = function(force)
{
	var style = this.editor.graph.currentEdgeStyle;

	if (style != null && (force || this.updateDefaultStyle) && !this.isEdgeStyleIgnored() &&
		this.isAutoRouteLanesDefault() && style['libavoidRouting'] == '1' &&
		style['libavoidLanes'] == null)
	{
		style['libavoidLanes'] = '1';
		this.fireEvent(new mxEventObject('styleChanged', 'keys', [],
			'values', [], 'cells', [], 'force', force));

		return true;
	}

	return false;
};

/**
 * Switches the lanes of the given auto-routed connectors on (libavoidLanes=1)
 * or off (0) in one step that routes them (styleChanged, which the routing
 * listens to, see LibavoidRouting.collectRestyled). A connector that leaves
 * its lane leaves room for the others as a deleted one does
 * (LibavoidRouting.rerouteRemovedLanes): the connectors in lanes next to it
 * spread again in the same step, one left of two back onto the line.
 */
EditorUi.prototype.setAutoRouteLanes = function(edges, on)
{
	var graph = this.editor.graph;
	var value = (on) ? '1' : '0';
	var regions = [];

	// The regions are read before the change, while the connectors are still
	// in their lanes (getLaneRegion is null for a connector without lanes).
	// Not where the routing finds the lanes left by a style edit itself
	// (getDepartedLaneRegion, on styleChanged), which would solve them twice.
	if (!on && typeof LibavoidRouting !== 'undefined' &&
		typeof LibavoidRouting.getDepartedLaneRegion !== 'function' &&
		typeof LibavoidRouting.getLaneRegion === 'function' &&
		typeof LibavoidRouting.rerouteLanesIn === 'function')
	{
		for (var i = 0; i < edges.length; i++)
		{
			var region = LibavoidRouting.getLaneRegion(graph, edges[i],
				[graph.model.getTerminal(edges[i], true),
				graph.model.getTerminal(edges[i], false)]);

			if (region != null)
			{
				regions.push(region);
			}
		}
	}

	graph.model.beginUpdate();

	try
	{
		graph.setCellStyles('libavoidLanes', value, edges);
		this.fireEvent(new mxEventObject('styleChanged', 'keys', ['libavoidLanes'],
			'values', [value], 'cells', edges));

		if (regions.length > 0)
		{
			LibavoidRouting.rerouteLanesIn(graph, regions, []);
		}
	}
	finally
	{
		graph.model.endUpdate();
	}
};

/**
 * Sets the distance of the lanes of the given connectors (libavoidEdgeSpacing,
 * null removes it and the default applies) in one step that routes them, the
 * entry Spacing of Properties. A connector whose lanes the distance alone
 * turns on (no libavoidLanes, see getAutoRouteLanes: saved by 33.0.4 to
 * 33.0.6) gets libavoidLanes=1 in the same step, so that it stays in its
 * lanes without the key or with another distance. A libavoidLanes of the
 * style stays, also 0. The routing re-routes the connectors whose lanes
 * change (styleChanged with the keys, LibavoidRouting.isLaneInput).
 */
EditorUi.prototype.setAutoRouteLaneSpacing = function(edges, value)
{
	var graph = this.editor.graph;
	var keys = ['libavoidEdgeSpacing'];
	var values = [value];
	var legacy = [];

	for (var i = 0; i < edges.length; i++)
	{
		if (mxUtils.getValue(graph.getCurrentCellStyle(edges[i]), 'libavoidLanes', null) == null &&
			this.getAutoRouteLanes([edges[i]]) == '1')
		{
			legacy.push(edges[i]);
		}
	}

	graph.model.beginUpdate();

	try
	{
		graph.setCellStyles('libavoidEdgeSpacing', value, edges);

		if (legacy.length > 0)
		{
			graph.setCellStyles('libavoidLanes', '1', legacy);
			keys.push('libavoidLanes');
			values.push('1');
		}

		this.fireEvent(new mxEventObject('styleChanged', 'keys', keys,
			'values', values, 'cells', edges));
	}
	finally
	{
		graph.model.endUpdate();
	}
};

/**
 * Returns the name of the waypoints of connectors in the given style, the
 * title of the item of its image of getImageForEdgeStyle in the menu Waypoints
 * of the Format panel (Straight, Orthogonal, ...; the image of a vertical
 * elbow is the item Horizontal there).
 */
EditorUi.prototype.getNameForEdgeStyle = function(style)
{
	var names = [['straightImage', 'straight'], ['orthogonalImage', 'orthogonal'],
		['libavoidImage', 'libavoidAutoRoute'], ['verticalElbowImage', 'horizontal'],
		['horizontalElbowImage', 'vertical'], ['horizontalIsometricImage', 'isometric'],
		['verticalIsometricImage', 'isometric'], ['curvedImage', 'curved'],
		['entityImage', 'entityRelation'], ['sequenceImage', 'sequenceDiagram']];
	var src = this.getImageForEdgeStyle(style);

	for (var i = 0; i < names.length; i++)
	{
		var img = Format[names[i][0]];

		if (img != null && img.src == src)
		{
			return mxResources.get(names[i][1]);
		}
	}

	return mxResources.get('orthogonal');
};

/**
 * Overridden in Menus.js
 */
EditorUi.prototype.createMenus = function()
{
	return null;
};

/**
 * Hook for allowing selection and context menu for certain events.
 */
EditorUi.prototype.updatePasteActionStates = function()
{
	var graph = this.editor.graph;
	var paste = this.actions.get('paste');
	var pasteHere = this.actions.get('pasteHere');
	
	paste.setEnabled(this.editor.graph.cellEditor.isContentEditing() ||
		((navigator.clipboard != null || !mxClipboard.isEmpty()) &&
		graph.isEnabled() && !graph.isCellLocked(graph.getDefaultParent())));
	pasteHere.setEnabled(paste.isEnabled());
};

/**
 * Hook for allowing selection and context menu for certain events.
 */
EditorUi.prototype.initClipboard = function()
{
	var ui = this;

	var mxClipboardCut = mxClipboard.cut;
	mxClipboard.cut = function(graph, cells)
	{
		if (graph.cellEditor.isContentEditing())
		{
			document.execCommand('cut', false, null);
		}
		else
		{
			mxClipboardCut.call(this, graph, graph.getCutCells(
				(cells != null) ? cells : graph.getSelectionCells()));
		}
		
		ui.updatePasteActionStates();
	};
	
	mxClipboard.copy = function(graph, cells)
	{
		var result = null;
		
		if (graph.cellEditor.isContentEditing())
		{
			document.execCommand('copy', false, null);
		}
		else
		{
			result = (cells != null) ? cells : graph.getSelectionCells();
			result = graph.getExportableCells(graph.model.getTopmostCells(result));
			
			var cloneMap = new Object();
			var lookup = graph.createCellLookup(result);
			var clones = graph.cloneCells(result, null, cloneMap);
			
			// Uses temporary model to force new IDs to be assigned
			// to avoid having to carry over the mapping from object
			// ID to cell ID to the paste operation
			var model = new mxGraphModel();
			var parent = model.getChildAt(model.getRoot(), 0);
			
			for (var i = 0; i < clones.length; i++)
			{
				model.add(parent, clones[i]);
				
				// Checks for orphaned relative children and makes absolute				
				var state = graph.view.getState(result[i]);
				
				if (state != null)
				{
					var geo = graph.getCellGeometry(clones[i]);
				
					if (geo != null && geo.relative && !model.isEdge(result[i]) &&
						lookup[mxObjectIdentity.get(model.getParent(result[i]))] == null)
					{
						geo.offset = null;
						geo.relative = false;
						geo.x = state.x / state.view.scale - state.view.translate.x;
						geo.y = state.y / state.view.scale - state.view.translate.y;

						// Stores the text styles that the label inherits from the edge
						clones[i].setStyle(graph.updateInheritedLabelValues(result[i], clones[i].getStyle()));
					}
				}
			}
			
			graph.updateCustomLinks(graph.createCellMapping(cloneMap, lookup), clones);

			mxClipboard.insertCount = 1;
			mxClipboard.setCells(clones);
		}
		
		ui.updatePasteActionStates();
		
		return result;
	};

	var mxClipboardPaste = mxClipboard.paste;
	mxClipboard.paste = function(graph)
	{
		var result = null;
		
		if (graph.cellEditor.isContentEditing())
		{
			document.execCommand('paste', false, null);
		}
		else
		{
			result = mxClipboardPaste.apply(this, arguments);
		}
		
		ui.updatePasteActionStates();
		
		return result;
	};

	// Overrides cell editor to update paste action state
	var cellEditorStartEditing = this.editor.graph.cellEditor.startEditing;
	
	this.editor.graph.cellEditor.startEditing = function()
	{
		cellEditorStartEditing.apply(this, arguments);
		ui.updatePasteActionStates();
	};
	
	var cellEditorStopEditing = this.editor.graph.cellEditor.stopEditing;
	
	this.editor.graph.cellEditor.stopEditing = function(cell, trigger)
	{
		cellEditorStopEditing.apply(this, arguments);
		ui.updatePasteActionStates();
	};
	
	this.updatePasteActionStates();
};

/**
 * Delay between zoom steps when not using preview.
 */
EditorUi.prototype.lazyZoomDelay = 20;

/**
 * Specifies if the diagram or the pages are fitted to the window again if
 * the size of the container changes (see <setFitWindowEnabled>). Default is
 * false.
 */
EditorUi.prototype.fitWindowEnabled = false;

/**
 * Delay before update of DOM when using preview.
 */
EditorUi.prototype.wheelZoomDelay = 500;

/**
 * Delay before update of DOM when using preview.
 */
EditorUi.prototype.buttonZoomDelay = 600;

/**
 * Initializes the infinite canvas.
 */
EditorUi.prototype.initCanvas = function()
{
	// Initial page layout view, scrollBuffer and timer-based scrolling
	var graph = this.editor.graph;
	graph.timerAutoScroll = true;

	// Marks chromeless views for the fit, viewbox and scroll paths. The
	// minimal theme creates a chromeless editor that is no chromeless view.
	graph.chromeless = this.editor.isChromelessView();

	// Paints the cells in model units so that zoom and pan do not repaint
	graph.view.modelCoordinates = Editor.fastRendering ||
		this.editor.isChromelessView();

	// Replaces the zoom preview sooner as zooming does not repaint, and
	// zooms chromeless views without a preview
	if (graph.view.modelCoordinates)
	{
		this.wheelZoomDelay = 150;

		if (this.editor.isChromelessView())
		{
			this.lazyZoomDelay = 0;
		}
	}

	if (this.isFitWindowSupported())
	{
		this.installFitWindowHandler();
	}

	// Enables autoscroll near container edges that touch the window
	// edge, eg. if the side panels are hidden
	var graphCreatePanningManager = graph.createPanningManager;

	graph.createPanningManager = function()
	{
		var pm = graphCreatePanningManager.apply(this, arguments);
		pm.windowBorder = 20;

		return pm;
	};

	/**
	 * Returns the padding for pages in page view with scrollbars for the
	 * given scale or the scale of the view.
	 */
	graph.getPagePadding = function(scale)
	{
		var metrics = graph.getContainerMetrics();
		scale = (scale != null) ? scale : graph.view.scale;

		return new mxPoint(Math.max(0, Math.round((metrics.offsetWidth - 34) / scale)),
				Math.max(0, Math.round((metrics.offsetHeight - 34) / scale)));
	};

	// Fits the number of background pages to the graph
	graph.view.getBackgroundPageBounds = function()
	{
		var layout = this.graph.getPageLayout();
		var page = this.graph.getPageSize();
		
		return new mxRectangle(this.scale * (this.translate.x + layout.x * page.width),
				this.scale * (this.translate.y + layout.y * page.height),
				this.scale * layout.width * page.width,
				this.scale * layout.height * page.height);
	};

	graph.getPreferredPageSize = function(bounds, width, height)
	{
		var pages = this.getPageLayout();
		var size = this.getPageSize();
		
		return new mxRectangle(0, 0, pages.width * size.width, pages.height * size.height);
	};
	
	// Scales pages/graph to fit available size
	var resize = null;
	var ui = this;
	
	if (this.editor.isChromelessView())
	{
		// Returns true if the diagram is padded (see isChromelessDiagramPadded)
		var isPadded = function()
		{
			return ui.isChromelessDiagramPadded();
		};

		// Returns the bounds of the diagram or the pages in model units. The
		// bounds of the last validation are also valid before the validation
		// of a new scale or translate (see view.validate below).
		var getDiagramBounds = function()
		{
			if (!graph.pageVisible && graph.view.modelGraphBounds != null)
			{
				return graph.view.modelGraphBounds;
			}
			else
			{
				var bds = (graph.pageVisible) ? graph.view.getBackgroundPageBounds() :
					graph.getGraphBounds();
				var s = graph.view.scale;
				var tr = graph.view.translate;

				return new mxRectangle(bds.x / s - tr.x, bds.y / s - tr.y,
					bds.width / s, bds.height / s);
			}
		};

		// Returns the page padding of the editor for the given scale, which is
		// limited to the minimum zoom of 1% so that the tiny fit scale of a far
		// away cell does not move the diagram to coordinates where it loses its
		// precision (eg. no free boxes for automatic labels)
		var getPadding = function(scale)
		{
			return graph.getPagePadding(Math.max(0.01, scale));
		};

		// Adds the page padding of the editor around the diagram so that it can
		// be moved almost out of the view at any scale [jgraph/drawio#5811]
		var graphGetChromelessTranslate = graph.getChromelessTranslate;

		graph.getChromelessTranslate = function(scale)
		{
			if (isPadded())
			{
				var b = getDiagramBounds();
				var pad = getPadding(scale);
				var t = this.view.translate;
				var tx = pad.x - b.x;
				var ty = pad.y - b.y;

				// Ignores differences of less than one unit, which may be
				// rounding errors of the bounds, to keep the translate stable
				return new mxPoint((Math.abs(t.x - tx) < 1) ? t.x : Math.floor(tx),
					(Math.abs(t.y - ty) < 1) ? t.y : Math.floor(ty));
			}
			else
			{
				return graphGetChromelessTranslate.apply(this, arguments);
			}
		};

		// Updates the padding for the scale, the size of the container and the
		// diagram and keeps the view (see the sizeDidChange of the editor below)
		var graphSizeDidChange = graph.sizeDidChange;
		var lastPage = null;

		graph.sizeDidChange = function()
		{
			if (isPadded())
			{
				var b = getDiagramBounds();
				var pad = getPadding(this.view.scale);
				var tr = this.getChromelessTranslate(this.view.scale);
				var t = this.view.translate;
				var pageChanged = ui.currentPage != lastPage;
				lastPage = ui.currentPage;
				this.minimumGraphSize = new mxRectangle(0, 0,
					b.width + 2 * pad.x, b.height + 2 * pad.y);

				// Ignores translates that are not finite, which would never be
				// equal to the translate that is set and translate it forever
				if (isFinite(tr.x) && isFinite(tr.y) && (tr.x != t.x || tr.y != t.y))
				{
					var dx = Math.round((tr.x - t.x) * this.view.scale);
					var dy = Math.round((tr.y - t.y) * this.view.scale);
					var sl = this.container.scrollLeft;
					var st = this.container.scrollTop;

					// Calls this function again, which keeps the new translate,
					// and its listeners, eg. the page selection, which must see
					// the padding of the scale it sets, so there is no guard
					this.view.setTranslate(tr.x, tr.y);

					// Keeps the view unless a new page was shown, whose view the
					// page selection sets. Uses the scroll position before the
					// translate, as the browser clamps it if the size shrinks.
					if (!pageChanged)
					{
						this.container.scrollLeft = sl + dx;
						this.container.scrollTop = st + dy;
					}

					return;
				}
			}

			graphSizeDidChange.apply(this, arguments);
		};

		// Applies the padding for a new scale or size of the container before
		// the validation, which sizeDidChange would otherwise repeat for the
		// new translate (see the validate of the editor below). Changes of the
		// bounds or of the pages are still padded in sizeDidChange.
		var viewValidate = graph.view.validate;

		graph.view.validate = function(cell)
		{
			var scroll = null;

			if (cell == null && this.modelCoordinates && !graph.pageVisible &&
				this.modelGraphBounds != null && isPadded())
			{
				var tr = graph.getChromelessTranslate(this.scale);
				var t = this.translate;

				if (isFinite(tr.x) && isFinite(tr.y) && (tr.x != t.x || tr.y != t.y))
				{
					scroll =(ui.currentPage != lastPage) ? null : new mxPoint(
						graph.container.scrollLeft + Math.round((tr.x - t.x) * this.scale),
						graph.container.scrollTop + Math.round((tr.y - t.y) * this.scale));
					t.x = tr.x;
					t.y = tr.y;
				}
			}

			var result = viewValidate.apply(this, arguments);

			// Keeps the view after the size of the container was updated
			if (scroll != null)
			{
				graph.sizeDidChange();
				graph.container.scrollLeft = scroll.x;
				graph.container.scrollTop = scroll.y;
			}

			return result;
		};

        resize = mxUtils.bind(this, function(autoscale, maxScale, cx, cy)
        {
            if (graph.container != null && !graph.isViewer())
            {
                cx = (cx != null) ? cx : 0;
                cy = (cy != null) ? cy : 0;
                
                var b = getDiagramBounds();
                var scroll = mxUtils.hasScrollbars(graph.container);
                var s = graph.view.scale;
                var st = graph.container.scrollTop;
                var sl = graph.container.scrollLeft;
                var sb = (document.documentMode >= 8) ? 20 : 14;
                
                if (document.documentMode == 8 || document.documentMode == 9)
                {
                    sb += 3;
                }
                
                var cw = graph.container.offsetWidth - sb;
                var ch = graph.container.offsetHeight - sb;
                
                var ns = (autoscale) ? Math.max(0.3, Math.min(maxScale || 1, cw / b.width)) : s;
                var dx = ((cw - ns * b.width) / 2) / ns;
                var dy = (this.lightboxVerticalDivider == 0) ? 0 : ((ch - ns * b.height) / this.lightboxVerticalDivider) / ns;

                if (isPadded())
                {
                    // Updates the padding for the size of the view, which keeps
                    // the view, or places the diagram if the view is reset
                    if (ns != s)
                    {
                        graph.view.setScale(ns);
                    }
                    else
                    {
                        graph.sizeDidChange();
                    }

                    if (autoscale)
                    {
                        this.centerChromelessDiagram();
                    }
                }
                else if (scroll || b.width * s < cw || b.height * s < ch)
                {
                    // Centers the diagram if it fits into the view
                    if (scroll)
                    {
                        dx = Math.max(dx, 0);
                        dy = Math.max(dy, 0);
                    }

                    graph.view.scaleAndTranslate(ns, Math.floor(dx - b.x), Math.floor(dy - b.y));
                    graph.container.scrollTop = st * ns / s;
                    graph.container.scrollLeft = sl * ns / s;
                }
                else if (cx != 0 || cy != 0)
                {
                    var t = graph.view.translate;
                    graph.view.setTranslate(Math.floor(t.x + cx / s), Math.floor(t.y + cy / s));
                }
            }
        });
		
		// Hack to make function available to subclassers
		this.chromelessResize = resize;

		// Hook for subclassers for override
		this.chromelessWindowResize = mxUtils.bind(this, function()
	   	{
			this.chromelessResize(false);
			this.centerChromelessDiagram(true);
	   	});

		// Removable resize listener
		var autoscaleResize = mxUtils.bind(this, function()
	   	{
			this.chromelessWindowResize(false);
	   	});
		
	   	mxEvent.addListener(window, 'resize', autoscaleResize);
	   	
	   	this.destroyFunctions.push(function()
	   	{
	   		mxEvent.removeListener(window, 'resize', autoscaleResize);
	   	});

		// Refits when the container gets its first usable size. The window resize
		// listener above keeps the current scale, so a viewer that was loaded into
		// a collapsed or hidden container never fits itself when it is revealed
		// [jgraph/drawio-dev#647]
		if (typeof ResizeObserver !== 'undefined' && graph.container != null)
		{
			var isEmptyContainer = function()
			{
				return graph.container.offsetWidth == 0 || graph.container.offsetHeight == 0;
			};

			var wasEmpty = isEmptyContainer();

			var containerObserver = new ResizeObserver(mxUtils.bind(this, function()
			{
				var empty = isEmptyContainer();

				if (wasEmpty && !empty)
				{
					if (graph.isLightboxView())
					{
						this.lightboxFit();
					}

					this.chromelessResize();
					this.centerChromelessDiagram();
				}

				wasEmpty = empty;
			}));

			containerObserver.observe(graph.container);

			this.destroyFunctions.push(function()
			{
				containerObserver.disconnect();
			});
		}

		this.editor.addListener('resetGraphView', mxUtils.bind(this, function()
		{
			this.chromelessResize(true);
		}));

		this.actions.get('zoomIn').funct = mxUtils.bind(this, function(evt)
		{
			graph.zoomIn();
			this.chromelessResize(false);
		});
		this.actions.get('zoomOut').funct = mxUtils.bind(this, function(evt)
		{
			graph.zoomOut();
			this.chromelessResize(false);
		});
		
		// Creates toolbar for viewer - do not use CSS here
		// as this may be used in a viewer that has no CSS
		if (urlParams['toolbar'] != '0' && !this.installModernChromelessToolbar())
		{
			var toolbarConfig = JSON.parse(decodeURIComponent(urlParams['toolbar-config'] || '{}'));
			
			this.chromelessToolbar = document.createElement('div');
			this.chromelessToolbar.style.position = 'fixed';
			this.chromelessToolbar.style.overflow = 'hidden';
			this.chromelessToolbar.style.boxSizing = 'border-box';
			this.chromelessToolbar.style.whiteSpace = 'nowrap';
			this.chromelessToolbar.style.padding = '10px 10px 8px 10px';
			this.chromelessToolbar.style.left = (graph.isViewer()) ? '0' : '50%';

			this.chromelessToolbar.style.backgroundColor = '#000000';
			
			mxUtils.setPrefixedStyle(this.chromelessToolbar.style, 'borderRadius', '16px');
			mxUtils.setPrefixedStyle(this.chromelessToolbar.style, 'transition', 'opacity 600ms ease-in-out');
			
			var updateChromelessToolbarPosition = mxUtils.bind(this, function()
			{
				var css = mxUtils.getCurrentStyle(graph.container);
				
				if (graph.isViewer())
				{
					this.chromelessToolbar.style.top = '0';
				}
				else
				{
				 	this.chromelessToolbar.style.bottom = ((css != null) ? parseInt(css['margin-bottom'] || 0) : 0) +
				 		((this.tabContainer != null) ? (20 + parseInt(this.tabContainer.style.height)) : 20) + 'px';
				} 
			});
			
			this.editor.addListener('resetGraphView', updateChromelessToolbarPosition);
			updateChromelessToolbarPosition();
			
			var btnCount = 0;
	
			var addButton = mxUtils.bind(this, function(fn, imgSrc, tip)
			{
				btnCount++;
				
				var a = document.createElement('span');
				a.style.paddingLeft = '8px';
				a.style.paddingRight = '8px';
				a.style.cursor = 'pointer';
				mxEvent.addListener(a, 'click', fn);
				Editor.initKeyboardButton(a);

				if (tip != null)
				{
					a.setAttribute('title', tip);
				}

				// The title of the button is its name
				var img = document.createElement('img');
				img.setAttribute('alt', '');
				img.setAttribute('border', '0');
				img.setAttribute('src', imgSrc);
				img.style.width = '36px';
				img.style.filter = 'invert(100%)';
				
				a.appendChild(img);
				this.chromelessToolbar.appendChild(a);
				
				return a;
			});
			
			if (toolbarConfig.backBtn != null)
			{
				var backUrl = Graph.sanitizeLink(toolbarConfig.backBtn.url);

				// Same-origin only as the URL comes from a URL parameter
				if (backUrl != null && Graph.isSameOrigin(backUrl))
				{
					addButton(mxUtils.bind(this, function(evt)
					{
						window.location.href = backUrl;
						mxEvent.consume(evt);
					}), Editor.backImage, mxResources.get('back'));
				}
			}
			
			if (this.isPagesEnabled())
			{
				var prevButton = addButton(mxUtils.bind(this, function(evt)
				{
					this.actions.get('previousPage').funct();
					mxEvent.consume(evt);
				}), Editor.chevronLeftImage, mxResources.get('previousPage'));
				
				var pageInfo = document.createElement('div');
				pageInfo.style.fontFamily = Editor.defaultHtmlFont;
				pageInfo.style.display = 'inline-block';
				pageInfo.style.verticalAlign = 'top';
				pageInfo.style.fontWeight = 'bold';
				pageInfo.style.marginTop = '8px';
				pageInfo.style.fontSize = '14px';
				pageInfo.style.cursor = 'default';

				pageInfo.style.color = '#ffffff';

				this.chromelessToolbar.appendChild(pageInfo);
				
				var nextButton = addButton(mxUtils.bind(this, function(evt)
				{
					this.actions.get('nextPage').funct();
					mxEvent.consume(evt);
				}), Editor.chevronRightImage, mxResources.get('nextPage'));
				
				var updatePageInfo = mxUtils.bind(this, function()
				{
					if (this.pages != null && this.pages.length > 1 && this.currentPage != null)
					{
						pageInfo.innerText = '';
						var index = mxUtils.indexOf(this.pages, this.currentPage);
						mxUtils.write(pageInfo, (index + 1) + ' / ' + this.pages.length);
						pageInfo.setAttribute('title', mxResources.get('currentPage') + ': ' +
							this.currentPage.getName());
						prevButton.setAttribute('title', mxResources.get('previousPage') + ': ' +
							this.pages[mxUtils.mod(index - 1, this.pages.length)].getName());
						nextButton.setAttribute('title', mxResources.get('nextPage') + ': ' +
							this.pages[mxUtils.mod(index + 1, this.pages.length)].getName());
					}
				});
				
				prevButton.style.paddingLeft = '0px';
				prevButton.style.paddingRight = '4px';
				nextButton.style.paddingLeft = '4px';
				nextButton.style.paddingRight = '0px';
				
				var updatePageButtons = mxUtils.bind(this, function()
				{
					if (this.pages != null && this.pages.length > 1 && this.currentPage != null)
					{
						nextButton.style.display = '';
						prevButton.style.display = '';
						pageInfo.style.display = 'inline-block';
					}
					else
					{
						nextButton.style.display = 'none';
						prevButton.style.display = 'none';
						pageInfo.style.display = 'none';
					}
					
					updatePageInfo();
				});

				if (this.menus != null)
				{
					var pagesMenu = this.menus.get('pages');

					if (pagesMenu != null)
					{
						mxEvent.addListener(pageInfo, 'click', mxUtils.bind(this, function(evt)
						{
							var menu = new mxPopupMenu(pagesMenu.funct);
							menu.smartSeparators = true;
							menu.showDisabled = true;
							menu.autoExpand = true;
							
							// Disables autoexpand and destroys menu when hidden
							menu.hideMenu = mxUtils.bind(this, function()
							{
								mxPopupMenu.prototype.hideMenu.apply(menu, arguments);
								menu.destroy();
							});
			
							var offset = mxUtils.getOffset(pageInfo);
							menu.popup(offset.x, offset.y + pageInfo.offsetHeight, null, evt);
							this.setCurrentMenu(menu);

							mxEvent.addListener(menu.div, 'mouseleave', mxUtils.bind(this, function()
							{
								menu.hideMenu();
							}));
						}));
					}
				}
				
				this.editor.addListener('resetGraphView', updatePageButtons);
				this.editor.addListener('pageSelected', updatePageInfo);
			}
		
			addButton(mxUtils.bind(this, function(evt)
			{
				this.actions.get('zoomOut').funct();
				mxEvent.consume(evt);
			}), Editor.zoomOutImage, mxResources.get('zoomOut') + ' (Ctrl+Mousewheel)');
			
			addButton(mxUtils.bind(this, function(evt)
			{
				this.actions.get('zoomIn').funct();
				mxEvent.consume(evt);
			}), Editor.zoomInImage, mxResources.get('zoomIn') + ' (Ctrl+Mousewheel)');
			
			addButton(mxUtils.bind(this, function(evt)
			{
				this.actions.get('smartFit').funct();
				mxEvent.consume(evt);
			}), Editor.zoomFitImage, mxResources.get('fit'));
	
			// Changes toolbar opacity on hover
			var fadeThread = null;
			var fadeThread2 = null;
			
			var fadeOut = mxUtils.bind(this, function(delay)
			{
				if (fadeThread != null)
				{
					window.clearTimeout(fadeThread);
					fadeThread = null;
				}
				
				if (fadeThread2 != null)
				{
					window.clearTimeout(fadeThread2);
					fadeThread2 = null;
				}

				// The toolbar stays while it has the keyboard focus
				if (mxUtils.isAncestorNode(this.chromelessToolbar, document.activeElement))
				{
					return;
				}

				fadeThread = window.setTimeout(mxUtils.bind(this, function()
				{
				 	mxUtils.setOpacity(this.chromelessToolbar, 0);
					fadeThread = null;
				 	
					fadeThread2 = window.setTimeout(mxUtils.bind(this, function()
					{
						this.chromelessToolbar.style.display = 'none';
						fadeThread2 = null;
					}), 600);
				}), delay || 200);
			});
			
			var fadeIn = mxUtils.bind(this, function(opacity)
			{
				if (fadeThread != null)
				{
					window.clearTimeout(fadeThread);
					fadeThread = null;
				}
				
				if (fadeThread2 != null)
				{
					window.clearTimeout(fadeThread2);
					fadeThread2 = null;
				}
				
				this.chromelessToolbar.style.display = '';
				mxUtils.setOpacity(this.chromelessToolbar, opacity || 30);
			});
	
			if (urlParams['layers'] == '1')
			{
				this.layersDialog = null;
				
				var layersButton = addButton(mxUtils.bind(this, function(evt)
				{
					if (this.layersDialog != null)
					{
						this.layersDialog.parentNode.removeChild(this.layersDialog);
						this.layersDialog = null;
					}
					else
					{
						this.layersDialog = graph.createLayersDialog(mxUtils.bind(this, function()
						{
							if (this.chromelessResize)
							{
								this.chromelessResize();
							}
						}), true);
						
						mxEvent.addListener(this.layersDialog, 'mouseleave', mxUtils.bind(this, function()
						{
							this.layersDialog.parentNode.removeChild(this.layersDialog);
							this.layersDialog = null;
						}));
						
						var r = layersButton.getBoundingClientRect();
						
						mxUtils.setPrefixedStyle(this.layersDialog.style, 'borderRadius', '5px');
						this.layersDialog.style.position = 'fixed';
						this.layersDialog.style.fontFamily = Editor.defaultHtmlFont;
						this.layersDialog.style.width = '160px';
						this.layersDialog.style.padding = '4px 2px 4px 2px';
						this.layersDialog.style.left = r.left + 'px';
						this.layersDialog.style.bottom = parseInt(this.chromelessToolbar.style.bottom) +
							this.chromelessToolbar.offsetHeight + 4 + 'px';

						this.layersDialog.style.backgroundColor = '#000000';
						this.layersDialog.style.color = '#ffffff';
						mxUtils.setOpacity(this.layersDialog, 80);

						// Puts the dialog on top of the container z-index
						var style = mxUtils.getCurrentStyle(this.editor.graph.container);
						this.layersDialog.style.zIndex = style.zIndex;
						
						document.body.appendChild(this.layersDialog);
						this.editor.fireEvent(new mxEventObject('layersDialogShown'));
					}
					
					mxEvent.consume(evt);
				}), Editor.layersImage, mxResources.get('layers'));
				
				// Shows/hides layers button depending on content
				var model = graph.getModel();
	
				model.addListener(mxEvent.CHANGE, function()
				{
					layersButton.style.display = (model.getChildCount(model.root) > 1) ? '' : 'none';
				});
			}
	
			if (urlParams['openInSameWin'] != '1' || navigator.standalone)
			{
				this.addChromelessToolbarItems(addButton);
			}
	
			if (this.editor.editButtonLink != null || this.editor.editButtonFunc != null)
			{
				addButton(mxUtils.bind(this, function(evt)
				{
					if (this.editor.editButtonFunc != null) 
					{
						this.editor.editButtonFunc();
					} 
					else if (this.editor.editButtonLink == '_blank')
					{
						var pageId = (this.currentPage != null) ?
							this.currentPage.getId() : null;
						this.editor.editAsNew(this.getEditBlankXml(),
							null, null, pageId);
					}
					else
					{
						graph.openLink(this.editor.editButtonLink, 'editWindow');
					}
					
					mxEvent.consume(evt);
				}), Editor.editImage, mxResources.get('edit'));
			}
			
			if (this.lightboxToolbarActions != null)
			{
				for (var i = 0; i < this.lightboxToolbarActions.length; i++)
				{
					var lbAction = this.lightboxToolbarActions[i];
					lbAction.elem = addButton(lbAction.fn, lbAction.icon, lbAction.tooltip);
				}
			}

			if (toolbarConfig.refreshBtn != null)
			{
				var refreshUrl = (toolbarConfig.refreshBtn.url == null) ? null :
					Graph.sanitizeLink(toolbarConfig.refreshBtn.url);

				// Same-origin only as the URL comes from a URL parameter
				if (refreshUrl != null && !Graph.isSameOrigin(refreshUrl))
				{
					refreshUrl = null;
				}

				addButton(mxUtils.bind(this, function(evt)
				{
					if (refreshUrl != null)
					{
						window.location.href = refreshUrl;
					}
					else
					{
						window.location.reload();
					}
					
					mxEvent.consume(evt);
				}), Editor.refreshImage, mxResources.get('refresh'));
			}

			if (toolbarConfig.fullscreenBtn != null && window.self !== window.top)
			{
				// Uses the Fullscreen API if fullscreen=true is specified and the
				// iframe allows fullscreen (allowfullscreen or allow="fullscreen")
				var useFullscreen = toolbarConfig.fullscreenBtn.fullscreen === true &&
					document.fullscreenEnabled && document.documentElement != null &&
					typeof document.documentElement.requestFullscreen === 'function';

				var fullscreenBtn = addButton(mxUtils.bind(this, function(evt)
				{
					if (useFullscreen)
					{
						try
						{
							var result = (document.fullscreenElement == null) ?
								document.documentElement.requestFullscreen() :
								document.exitFullscreen();

							if (result != null && typeof result.then === 'function')
							{
								result['catch'](function()
								{
									// ignore
								});
							}
						}
						catch (e)
						{
							// ignore
						}
					}
					else if (toolbarConfig.fullscreenBtn.url)
					{
						graph.openLink(toolbarConfig.fullscreenBtn.url);
					}
					else
					{
						graph.openLink(window.location.href);
					}
					
					mxEvent.consume(evt);
				}), Editor.fullscreenImage, mxResources.get((useFullscreen) ?
					'fullscreen' : 'openInNewWindow'));

				if (useFullscreen)
				{
					mxEvent.addListener(document, 'fullscreenchange', function()
					{
						var img = fullscreenBtn.getElementsByTagName('img')[0];

						if (img != null)
						{
							img.setAttribute('src', (document.fullscreenElement != null) ?
								Editor.fullscreenExitImage : Editor.fullscreenImage);
						}
					});
				}
			}
			
			if (!toolbarConfig.noCloseBtn && ((toolbarConfig.closeBtn && window.self === window.top) ||
				(graph.lightbox && (urlParams['close'] == '1' || this.container != document.body))))
			{
				addButton(mxUtils.bind(this, function(evt)
				{
					if (urlParams['close'] == '1' || toolbarConfig.closeBtn)
					{
						window.close();
					}
					else
					{
						this.destroy();
						mxEvent.consume(evt);
					}
				}), Editor.closeImage, mxResources.get('close') + ' (Escape)');
			}
	
			// Initial state invisible
			this.chromelessToolbar.style.display = 'none';
			
			if (!graph.isViewer())
			{
				mxUtils.setPrefixedStyle(this.chromelessToolbar.style, 'transform', 'translate(-50%,0)');
			}
			
			graph.container.appendChild(this.chromelessToolbar);
			
			mxEvent.addListener(graph.container, (mxClient.IS_POINTER) ? 'pointermove' : 'mousemove', mxUtils.bind(this, function(evt)
			{
				if (!mxEvent.isTouchEvent(evt))
				{
					if (!mxEvent.isShiftDown(evt))
					{
						fadeIn(30);
					}
					
					fadeOut();
				}
			}));
			
			mxEvent.addListener(this.chromelessToolbar, (mxClient.IS_POINTER) ? 'pointermove' : 'mousemove', function(evt)
			{
				mxEvent.consume(evt);
			});
			
			mxEvent.addListener(this.chromelessToolbar, 'mouseenter', mxUtils.bind(this, function(evt)
			{
				graph.tooltipHandler.resetTimer();
				graph.tooltipHandler.hideTooltip();

				if (!mxEvent.isShiftDown(evt))
				{
					fadeIn(100);
				}
				else
				{
					fadeOut();
				}
			}));

			mxEvent.addListener(this.chromelessToolbar, 'mousemove',  mxUtils.bind(this, function(evt)
			{
				if (!mxEvent.isShiftDown(evt))
				{
					fadeIn(100);
				}
				else
				{
					fadeOut();
				}
				
				mxEvent.consume(evt);
			}));

			mxEvent.addListener(this.chromelessToolbar, 'mouseleave',  mxUtils.bind(this, function(evt)
			{
				if (!mxEvent.isTouchEvent(evt))
				{
					fadeIn(30);
				}
			}));

			// Shows the toolbar for Tab in the diagram, which can then move the focus
			// into it, and keeps it while it has the focus. In the capture phase, as
			// the text outline button stops the keys (see Graph.addTextOutlineButton)
			var tabContainer = graph.container;

			var showToolbarForTab = mxUtils.bind(this, function(evt)
			{
				if (evt.keyCode == 9 /* Tab */ && this.chromelessToolbar.style.display == 'none')
				{
					fadeIn(30);
					fadeOut();
				}
			});

			tabContainer.addEventListener('keydown', showToolbarForTab, true);

			// Not released with the listeners of mxEvent
			this.destroyFunctions.push(function()
			{
				tabContainer.removeEventListener('keydown', showToolbarForTab, true);
			});

			mxEvent.addListener(this.chromelessToolbar, 'focusin', function()
			{
				fadeIn(100);
			});

			mxEvent.addListener(this.chromelessToolbar, 'focusout', function()
			{
				fadeOut();
			});

			// Shows/hides toolbar for touch devices
			graph.addTouchTapListener(function()
			{
				if (parseFloat(ui.chromelessToolbar.style.opacity || 0) > 0)
				{
					fadeOut();
				}
				else
				{
					fadeIn(30);
				}
			});
		} // end if toolbar

		// Installs handling of highlight and handling links to relative links and anchors
		if (!this.editor.editable)
		{
			this.addChromelessClickHandler();
		}
	}
	else if (this.editor.extendCanvas)
	{
		/**
		 * Guesses autoTranslate to avoid another repaint (see below).
		 * Works if only the scale of the graph changes or if pages
		 * are visible and the visible pages do not change. Uses
		 * geometries to guess the bounding box of the graph.
		 */
		var graphViewValidate = graph.view.validate;
		var zero = new mxPoint();
		var pageChanged = false;
		var lastPage = null;

		// Page padding and scale of the last validation (see below)
		var lastPadding = null;
		var lastScale = null;

		// Scroll position of the last scroll event that the browser did not
		// clamp, with the size of the container, translate and scale
		var lastScroll = null;

		/**
		 * Returns the scroll position of the container before the browser
		 * clamped it to the extent of the canvas. If the container grows while
		 * it is scrolled to the right or bottom end, the browser clamps the
		 * scroll position as soon as it lays out the new size, before
		 * sizeDidChange grows the canvas, so that the diagram point at the top,
		 * left corner can be scrolled to again. Uses the last scroll event if
		 * the container grew since, at the same translate and scale, and the
		 * scroll position is at the end of the canvas (tolerance 1 px for
		 * fractional scroll positions) and less than in that event.
		 */
		graph.getUnclampedScroll = function()
		{
			var c = this.container;
			var result = new mxPoint(c.scrollLeft, c.scrollTop);

			if (lastScroll != null && lastScroll.scale == this.view.scale &&
				lastScroll.tx == this.view.translate.x &&
				lastScroll.ty == this.view.translate.y)
			{
				if (result.x < lastScroll.x && c.clientWidth > lastScroll.width &&
					result.x >= c.scrollWidth - c.clientWidth - 1)
				{
					result.x = lastScroll.x;
				}

				if (result.y < lastScroll.y && c.clientHeight > lastScroll.height &&
					result.y >= c.scrollHeight - c.clientHeight - 1)
				{
					result.y = lastScroll.y;
				}
			}

			return result;
		};

		// Keeps the scroll position and size of the container where the
		// browser clamped the scroll position (see getUnclampedScroll)
		mxEvent.addListener(graph.container, 'scroll', function()
		{
			var c = graph.container;
			var scroll = graph.getUnclampedScroll();
			var t = graph.view.translate;

			lastScroll = {x: scroll.x, y: scroll.y,
				width: (scroll.x != c.scrollLeft) ? lastScroll.width : c.clientWidth,
				height: (scroll.y != c.scrollTop) ? lastScroll.height : c.clientHeight,
				tx: t.x, ty: t.y, scale: graph.view.scale};
		});

		graph.view.validate = function()
		{
			var scroll = null;

			if (graph.container != null &&
				mxUtils.hasScrollbars(graph.container))
			{
				var newPage = false;

				// Sets initial state after page changes
				if (ui.currentPage != null &&
					lastPage != ui.currentPage)
				{
					lastPage = ui.currentPage;
					pageChanged = true;
					newPage = true;

					// Sets initial translate based on geometries
					// to avoid revalidation in sizeDidChange
					var bbox = graph.getBoundingBoxFromGeometry(
						graph.model.getCells(), true, null, true);
					
					// Handles blank diagrams
					if (bbox == null)
					{
						bbox = new mxRectangle(
							graph.view.translate.x * graph.view.scale,
							graph.view.translate.y * graph.view.scale);
					}

					var pageLayout = graph.getPageLayout(bbox, zero, 1);
					var tr = graph.getDefaultTranslate(pageLayout);
					this.x0 = pageLayout.x;
					this.y0 = pageLayout.y;
					
					if (tr.x != this.translate.x ||
						tr.y != this.translate.y)
					{
						if (!this.modelCoordinates)
						{
							this.invalidate();
						}

						this.translate.x = tr.x;
						this.translate.y = tr.y;
					}
				}
				
				var pad = graph.getPagePadding();
				var size = graph.getPageSize();
				var tx = pad.x - (this.x0 || 0) * size.width;
				var ty = pad.y - (this.y0 || 0) * size.height;

				if (this.translate.x != tx || this.translate.y != ty)
				{
					// Keeps the diagram point at the top, left corner of the
					// container, as sizeDidChange below does, if the padding
					// changed with the size of the container at the same scale.
					// This is the first validation after a resize that came
					// before the deferred handlers (ResizeObserver below,
					// windowResized), eg. a change of a collaborator that is
					// loaded once a tab is shown again, in which the window was
					// resized while it was hidden. Zooms set the scroll position
					// for the new translate themselves, and so does the view of
					// a new page. Uses the scroll position before the browser
					// clamped it to the canvas of the smaller container.
					if (!newPage && lastPadding != null && this.scale == lastScale &&
						(pad.x != lastPadding.x || pad.y != lastPadding.y))
					{
						var unclamped = graph.getUnclampedScroll();
						scroll = new mxPoint(unclamped.x - this.translate.x * this.scale,
							unclamped.y - this.translate.y * this.scale);
					}

					if (!this.modelCoordinates)
					{
						this.invalidate();
					}

					this.translate.x = tx
					this.translate.y = ty
				}

				lastPadding = pad;
				lastScale = this.scale;
			}

			graphViewValidate.apply(this, arguments);

			// Updates the size of the container first, so that the browser does
			// not clamp the scroll position, and adds a change of the translate
			// in sizeDidChange (eg. if the change added a page on the left)
			if (scroll != null)
			{
				graph.sizeDidChange();
				graph.container.scrollLeft = Math.round(scroll.x + this.translate.x * this.scale);
				graph.container.scrollTop = Math.round(scroll.y + this.translate.y * this.scale);
			}
		};
		
		if (!graph.isViewer())
		{
			var graphSizeDidChange = graph.sizeDidChange;

			graph.sizeDidChange = function()
			{
				var skipScroll = pageChanged;
				pageChanged = false;

				if (this.container != null &&
					this.getContainerMetrics().scrollbars)
				{
					this.updateMinimumSize();

					if (!this.autoTranslate)
					{
						var pageLayout = this.getPageLayout();
						var tr = this.getDefaultTranslate(pageLayout);
						var tx = this.view.translate.x;
						var ty = this.view.translate.y;
						
						if (tr.x != tx || tr.y != ty)
						{
							this.view.x0 = pageLayout.x;
							this.view.y0 = pageLayout.y;

							// Scroll position before the browser clamped it to the
							// canvas of a smaller container, and before the canvas
							// changes with the translate
							var scroll = (!skipScroll) ? this.getUnclampedScroll() : null;

							// Requires full revalidation
							this.autoTranslate = true;
							this.view.setTranslate(tr.x, tr.y);
							this.autoTranslate = false;

							// Skipped if initial autoTranslate is wrong
							if (scroll != null)
							{
								this.container.scrollLeft = scroll.x + Math.round((tr.x - tx) * this.view.scale);
								this.container.scrollTop = scroll.y + Math.round((tr.y - ty) * this.view.scale);
							}

							return;
						}
					}

					// The translate is up to date, so a scroll position that the
					// browser clamped stays as it is (see getUnclampedScroll)
					lastScroll = null;
					graphSizeDidChange.apply(this, arguments);
				}
				else
				{
					// Fires event but does not invoke superclass
					this.fireEvent(new mxEventObject(mxEvent.SIZE,
						'bounds', this.getGraphBounds()));
				}
			};

			// Updates the translate after the container was resized without a
			// refresh, eg. at the end of an animation of the format panel or
			// when the footer appears after loading, as the next change of the
			// model would otherwise apply it without keeping the scroll position
			// (the translate changes with the page padding, see getPagePadding)
			if (typeof ResizeObserver !== 'undefined')
			{
				var containerWidth = graph.container.offsetWidth;
				var containerHeight = graph.container.offsetHeight;
				var resizeThread = null;

				new ResizeObserver(function()
				{
					if (graph.container != null && (graph.container.offsetWidth != containerWidth ||
						graph.container.offsetHeight != containerHeight))
					{
						containerWidth = graph.container.offsetWidth;
						containerHeight = graph.container.offsetHeight;
						window.clearTimeout(resizeThread);

						resizeThread = window.setTimeout(function()
						{
							if (graph.container != null && graph.view.getDrawPane() != null)
							{
								graph.sizeDidChange();
							}
						}, 100);
					}
				}).observe(graph.container, {box: 'border-box'});
			}
		}
	}
	
	// Accumulates the zoom factor while the rendering is taking place
	// so that not the complete sequence of zoom steps must be painted.
	// In model coordinates the draw pane has the transform of the view,
	// so the preview is applied to the canvas that contains all panes.
	var bgGroup = (graph.view.modelCoordinates) ? graph.view.getCanvas() :
		graph.view.getBackgroundPane();
	var mainGroup = (graph.view.modelCoordinates) ? graph.view.getCanvas() :
		graph.view.getDrawPane();
	graph.cumulativeZoomFactor = 1;
	var updateZoomTimeout = null;
	// True while the preview of a fast zoom hides the handles and hints,
	// also of a zoom that went back to its scale (factor 1)
	var zoomPreview = false;
	var cursorPosition = null;
	var scrollPosition = null;
	var forcedZoom = null;
	var filter = null;
	var smoothZoom = false;
	var smoothScale = null;
	var committedScale = null;

	// Returns the multiplier for rounding the zoom: the 5% grid of the zoom
	// stops, or 1% for continuous (pinch) zooms and if the zoom stops are on
	// the 1% grid (see Graph.isFineZoom), which includes the 5% grid
	var getZoomMultiplier = function()
	{
		return (smoothZoom || graph.isFineZoom()) ? 100 : 20;
	};
	
	// Commits the zoom after the given delay, or at once if now is true
	var scheduleZoom = function(delay, now)
	{
		if (updateZoomTimeout != null)
		{
			window.clearTimeout(updateZoomTimeout);
		}

		if (delay >= 0)
		{
			var schedule = function()
			{
				if (!graph.isMouseDown || forcedZoom || now)
				{
					var commit = mxUtils.bind(this, function()
					{
						// Destroyed while the zoom was pending, eg. a closed lightbox
						if (graph.destroyed)
						{
							return;
						}

						if (graph.isFastZoomEnabled())
						{
							// Transforms background page
							if (graph.view.backgroundPageShape != null && graph.view.backgroundPageShape.node != null)
							{
								mxUtils.setPrefixedStyle(graph.view.backgroundPageShape.node.style, 'transform-origin', null);
								mxUtils.setPrefixedStyle(graph.view.backgroundPageShape.node.style, 'transform', null);
							}
							
							// Transforms graph and background image
							mainGroup.style.transformOrigin = '';
							bgGroup.style.transformOrigin = '';

							// Workaround for no reset of transform in Safari
							if (mxClient.IS_SF)
							{
								mainGroup.style.transform = 'scale(1)';
								bgGroup.style.transform = 'scale(1)';
								
								window.setTimeout(function()
								{
									mainGroup.style.transform = '';
									bgGroup.style.transform = '';
								}, 0)
							}
							else
							{
								mainGroup.style.transform = '';
								bgGroup.style.transform = '';
							}
							
							// Shows interactive elements
							graph.view.getDecoratorPane().style.opacity = '';
							graph.view.getOverlayPane().style.opacity = '';

							var hints = graph.container.querySelectorAll('.geHint');

							for (var i = 0; i < hints.length; i++)
							{
								hints[i].style.opacity = '';
							}
						}
						
						var sp = new mxPoint(graph.container.scrollLeft, graph.container.scrollTop);
						var offset = mxUtils.getOffset(graph.container);
						var prev = graph.view.scale;
						var tx0 = graph.view.translate.x;
						var ty0 = graph.view.translate.y;
						var dx = 0;
						var dy = 0;
						
						if (cursorPosition != null)
						{
							dx = graph.container.offsetWidth / 2 - cursorPosition.x + offset.x;
							dy = graph.container.offsetHeight / 2 - cursorPosition.y + offset.y;
						}

						// Skips the built-in scroll reconciliation for editor (scrollbar)
						// mode so the exact zoom-to-cursor anchor can be applied below.
						// The chromeless/no-scrollbar path keeps the legacy behaviour.
						var exact = resize == null && mxUtils.hasScrollbars(graph.container);
						graph.zoom(graph.cumulativeZoomFactor, exact ? false : null,
							graph.isFastZoomEnabled() ? getZoomMultiplier() : null, exact);
						var s = graph.view.scale;

						if (s != prev)
						{
							if (exact)
							{
								// Exact zoom-to-cursor: keeps the world point under the
								// anchor pixel (cursor, else viewport centre) fixed as the
								// scale changes. Derived from holding the on-screen position
								// p = (w + translate) * scale - scroll constant, which gives
								// scroll' = scroll * f + p * (f - 1) + (translate' - translate) * s.
								// Uses the rounded scale s so the repaint lands on exactly the
								// previewed scale, and folds in any translate shift caused by
								// the canvas resize during the zoom.
								var f = s / prev;
								var px = (cursorPosition != null) ?
									cursorPosition.x - offset.x : graph.container.clientWidth / 2;
								var py = (cursorPosition != null) ?
									cursorPosition.y - offset.y : graph.container.clientHeight / 2;

								// Accounts for any pan/scroll that happened while the repaint
								// was pending (e.g. right-button pan): the CSS preview pivots
								// about a content point that moves with the scroll, so the
								// anchor pixel must follow it to match the preview at handoff.
								if (scrollPosition != null)
								{
									px -= sp.x - scrollPosition.x;
									py -= sp.y - scrollPosition.y;
								}

								graph.container.scrollLeft = Math.round(sp.x * f + px * (f - 1) +
									(graph.view.translate.x - tx0) * s);
								graph.container.scrollTop = Math.round(sp.y * f + py * (f - 1) +
									(graph.view.translate.y - ty0) * s);
							}
							else
							{
								if (scrollPosition != null)
								{
									dx += sp.x - scrollPosition.x;
									dy += sp.y - scrollPosition.y;
								}

								if (resize != null)
								{
									ui.chromelessResize(false, null, dx * (graph.cumulativeZoomFactor - 1),
										dy * (graph.cumulativeZoomFactor - 1));
								}

								if (mxUtils.hasScrollbars(graph.container) && (dx != 0 || dy != 0))
								{
									graph.container.scrollLeft -= dx * (graph.cumulativeZoomFactor - 1);
									graph.container.scrollTop -= dy * (graph.cumulativeZoomFactor - 1);
								}
							}
						}
						
						if (filter != null)
						{
							mainGroup.setAttribute('filter', filter);
						}
						
						graph.fireEvent(new mxEventObject('zoomPreviewComplete'));

						// Keeps the exact scale of a continuous zoom for its next
						// step so that steps which are committed one by one (eg.
						// a slow pinch) are not lost in the rounding of the scale
						smoothScale = (smoothZoom) ? prev * graph.cumulativeZoomFactor : null;
						committedScale = graph.view.scale;
						graph.cumulativeZoomFactor = 1;
						updateZoomTimeout = null;
						zoomPreview = false;
						scrollPosition = null;
						cursorPosition = null;
						forcedZoom = null;
						filter = null;
					});

					if (now)
					{
						commit();
					}
					else
					{
						updateZoomTimeout = window.setTimeout(commit, (delay != null) ? delay :
							((graph.isFastZoomEnabled()) ? ui.wheelZoomDelay : ui.lazyZoomDelay));
					}
				}
			};

			if (now)
			{
				schedule();
			}
			else
			{
				window.setTimeout(schedule, 0);
			}
		}
	};
	
	// Commits a pending zoom at once (eg. of a pinch whose fingers are still
	// down), before input whose points are in the coordinates of the screen
	// starts (the stroke of a pen in Freehand). A zoom that went back to its
	// scale (factor 1) is pending as long as its preview hides the handles
	// and hints, also before its timer is set or after a press cleared it,
	// and is ended as well.
	graph.commitZoom = function()
	{
		if (graph.cumulativeZoomFactor != 1 || zoomPreview)
		{
			scheduleZoom(0, true);
		}
	};

	graph.lazyZoom = function(zoomIn, ignoreCursorPosition, delay, factor, smooth, percent)
	{
		ui.setFitWindowEnabled(false);
		factor = (factor != null) ? factor : this.zoomFactor;

		// TODO: Fix ignored cursor position if scrollbars are disabled
		ignoreCursorPosition = ignoreCursorPosition || !graph.scrollbars;

		if (ignoreCursorPosition)
		{
			cursorPosition = new mxPoint(
				graph.container.offsetLeft + graph.container.clientWidth / 2,
				graph.container.offsetTop + graph.container.clientHeight / 2);
		}

		smoothZoom = smooth;

		if (smooth)
		{
			// Continuous (pinch) zoom accumulates the exact gesture factor,
			// which is rounded to 1% for the preview and the zoom, so that
			// small steps add up at all scales. Factor 1 keeps an externally
			// assigned cumulativeZoomFactor unchanged (iOS gesture scale).
			if (factor != 1)
			{
				// Continues from the exact scale of the last committed step
				// if the scale did not change since
				if (smoothScale != null && this.cumulativeZoomFactor == 1 &&
					this.view.scale == committedScale)
				{
					this.cumulativeZoomFactor = smoothScale / this.view.scale;
				}

				this.cumulativeZoomFactor = (zoomIn) ? this.cumulativeZoomFactor * factor :
					this.cumulativeZoomFactor / factor;
			}

			smoothScale = null;
		}
		else
		{
			smoothScale = null;

			// Discrete zoom steps move to the adjacent stop on the ladder
			// of getZoomSteps so that repeated steps share the same stops
			// from any start scale and always land on exactly 100%
			this.cumulativeZoomFactor = this.getZoomStep(this.view.scale *
				this.cumulativeZoomFactor, zoomIn, percent) / this.view.scale;
		}

		this.cumulativeZoomFactor = Math.max(this.getZoomSteps(percent)[0], Math.min(this.view.scale *
			this.cumulativeZoomFactor, 160)) / this.view.scale;

		if (graph.isFastZoomEnabled())
		{
			if (filter == null && mainGroup.getAttribute('filter') != '')
			{
				filter = mainGroup.getAttribute('filter');
				mainGroup.removeAttribute('filter');
			}

			scrollPosition = new mxPoint(graph.container.scrollLeft, graph.container.scrollTop);

			// Applies final rounding to preview
			var mult = getZoomMultiplier();
			var f = Math.round((Math.round(this.view.scale * this.cumulativeZoomFactor *
				100) / 100) * mult) / (mult * this.view.scale);
			
			var cx = (ignoreCursorPosition || cursorPosition == null) ?
				graph.container.scrollLeft + graph.container.clientWidth / 2 :
				cursorPosition.x + graph.container.scrollLeft - graph.container.offsetLeft;
			var cy = (ignoreCursorPosition || cursorPosition == null) ?
				graph.container.scrollTop + graph.container.clientHeight / 2 :
				cursorPosition.y + graph.container.scrollTop - graph.container.offsetTop;
			mainGroup.style.transformOrigin = cx + 'px ' + cy + 'px';
			mainGroup.style.transform = 'scale(' + f + ')';
			bgGroup.style.transformOrigin = cx + 'px ' + cy + 'px';
			bgGroup.style.transform = 'scale(' + f + ')';
			
			if (graph.view.backgroundPageShape != null && graph.view.backgroundPageShape.node != null)
			{
				var page = graph.view.backgroundPageShape.node;
				
				mxUtils.setPrefixedStyle(page.style, 'transform-origin',
					((ignoreCursorPosition || cursorPosition == null) ?
						((graph.container.clientWidth / 2 + graph.container.scrollLeft -
						page.offsetLeft) + 'px') : ((cursorPosition.x + graph.container.scrollLeft -
						page.offsetLeft - graph.container.offsetLeft) + 'px')) + ' ' +
					((ignoreCursorPosition || cursorPosition == null) ?
						((graph.container.clientHeight / 2 + graph.container.scrollTop -
						page.offsetTop) + 'px') : ((cursorPosition.y + graph.container.scrollTop -
						page.offsetTop - graph.container.offsetTop) + 'px')));
				mxUtils.setPrefixedStyle(page.style, 'transform', 'scale(' + f + ')');
			}
			else
			{
				graph.view.validateBackgroundStyles(f, cx, cy);
			}

			graph.view.getDecoratorPane().style.opacity = '0';
			graph.view.getOverlayPane().style.opacity = '0';
			zoomPreview = true;

			var hints = graph.container.querySelectorAll('.geHint');

			for (var i = 0; i < hints.length; i++)
			{
				hints[i].style.opacity = '0';
			}

			graph.fireEvent(new mxEventObject('zoomPreview', 'factor', f, 'x', cx, 'y', cy));
		}
		
		scheduleZoom(graph.isFastZoomEnabled() ? delay : 0);
	};
	
	// Holds back repaint until after mouse gestures
	mxEvent.addGestureListeners(graph.container, function(evt)
	{
		if (updateZoomTimeout != null)
		{
			window.clearTimeout(updateZoomTimeout);
		}
	}, null, function(evt)
	{
		// Also ends the preview of a zoom that went back to its scale
		// (factor 1), whose timer the press cleared
		if (graph.cumulativeZoomFactor != 1 || zoomPreview)
		{
			scheduleZoom(0);
		}
	});
	
	// Holds back repaint until scroll ends
	mxEvent.addListener(graph.container, 'scroll', function(evt)
	{
		if (updateZoomTimeout != null && !graph.isMouseDown && graph.cumulativeZoomFactor != 1)
		{
			scheduleZoom(0);
		}
	});
	
	mxEvent.addMouseWheelListener(mxUtils.bind(this, function(evt, up, force, cx, cy, pinch)
	{
		graph.fireEvent(new mxEventObject('wheel'));

		// While freehand drawing is on, the wheel is ignored during a stroke
		// and while strokes are not yet inserted (autoInsert off), whose points
		// are in the coordinates of the screen, and so is the pinch of fingers
		// or a pen on a touch screen (pinch is its factor), which zoomed in the
		// middle of strokes (jgraph/drawio#3959) and zooms with pen only
		// between them. Between strokes Ctrl+wheel and the pinch of trackpads
		// zoom as without it (jgraph/drawio#5883).
		if (graph.freehand != null && graph.freehand.isDrawing() &&
			(((graph.freehand.hasStrokes != null) ? graph.freehand.hasStrokes() :
			(graph.freehand.isActive != null && graph.freehand.isActive())) ||
			(force && pinch != null && !(graph.freehand.isPinchEnabled != null &&
			graph.freehand.isPinchEnabled()))))
		{
			return;
		}

		// Passive scroll mode: forward non-zoom wheel events to
		// the parent frame for page scrolling instead of handling
		// them as diagram pan/scroll.  This allows the host
		// application to own the scroll behaviour while the
		// embedded editor remains fully interactive.
		if (Editor.passiveScroll && !force &&
			graph.isScrollWheelEvent(evt))
		{
			if (window.parent != null && window.parent != window)
			{
				// Line and page modes
				var f = (evt.deltaMode == 1) ? 16 : ((evt.deltaMode == 2) ?
					graph.container.clientHeight : 1);
				var deltaY = (evt.deltaY != null) ? evt.deltaY * f :
					((up) ? -60 : 60);
				var deltaX = (evt.deltaX != null) ? evt.deltaX * f : 0;

				window.parent.postMessage(JSON.stringify({
					event: 'scrollWheel',
					deltaX: deltaX,
					deltaY: deltaY
				}), '*');
			}

			return;
		}

		if (this.dialogs == null || this.dialogs.length == 0)
		{
			// Scrolls with scrollbars turned off
			if (!graph.scrollbars && !force && graph.isScrollWheelEvent(evt))
            {
                var t = graph.view.getTranslate();
                var step = 40 / graph.view.scale;
				var dx = (evt.deltaX != null) ? evt.deltaX : 0;
				var dy = (evt.deltaY != null) ? evt.deltaY : 0;

				// Uses the deltas of trackpads (horizontal or small pixel deltas)
				// for diagonal scrolling and fixed steps for mouse wheels
				if (!mxEvent.isShiftDown(evt) && (dx != 0 || (evt.deltaMode == 0 &&
					Math.abs(dy) < 50)))
				{
					// Line and page modes
					var f = (evt.deltaMode == 1) ? 16 : ((evt.deltaMode == 2) ?
						graph.container.clientHeight : 1);

					graph.view.setTranslate(t.x - dx * f / graph.view.scale,
						t.y - dy * f / graph.view.scale);
				}
                else if (!mxEvent.isShiftDown(evt))
                {
                    graph.view.setTranslate(t.x, t.y + ((up) ? step : -step));
                }
                else
                {
                    graph.view.setTranslate(t.x + ((up) ? -step : step), t.y);
                }

				// Avoids navigation gestures for horizontal scrolling
				mxEvent.consume(evt);
            }
			// Scrolls with Alt+Wheel as the default action of browsers
			// differs (eg. history navigation in Firefox)
			else if (!force && mxEvent.isAltDown(evt) && graph.isScrollWheelEvent(evt))
			{
				var dx = (evt.deltaX != null) ? evt.deltaX : 0;
				var dy = (evt.deltaY != null) ? evt.deltaY : 0;

				// Line and page modes
				var f = (evt.deltaMode == 1) ? 16 : ((evt.deltaMode == 2) ?
					graph.container.clientHeight : 1);

				if (mxEvent.isShiftDown(evt) && dx == 0)
				{
					dx = dy;
					dy = 0;
				}

				graph.container.scrollLeft += dx * f;
				graph.container.scrollTop += dy * f;
				mxEvent.consume(evt);
			}
			else if (force || graph.isZoomWheelEvent(evt))
			{
				var source = mxEvent.getSource(evt);

				while (source != null)
				{
					if (source == graph.container)
					{
						graph.tooltipHandler.hideTooltip();
						var mousePos = (cx != null && cy != null) ? new mxPoint(cx, cy) :
							new mxPoint(mxEvent.getClientX(evt), mxEvent.getClientY(evt));
						var prevCursorPosition = (cursorPosition != null) ?
							new mxPoint(cursorPosition.x, cursorPosition.y) : null;
						var prevFactor = graph.cumulativeZoomFactor;
						cursorPosition = mousePos;
						forcedZoom = force;
						var factor = graph.zoomFactor;
						var smooth = false;
						var delay = null;

						// Slower zoom for pinch gesture on trackpad with max delta to
						// filter out mouse wheel events in Brave browser for Windows
						if (evt.ctrlKey && evt.deltaY != null && Math.abs(evt.deltaY) < 40 &&
							Math.round(evt.deltaY) != evt.deltaY)
						{
							factor = 1 + (Math.abs(evt.deltaY) / 20) * (factor - 1);
							smooth = true;
						}
						// Pinch gesture on touch screens zooms by the change of the
						// distance between the fingers
						else if (pinch != null)
						{
							factor = (pinch > 1) ? pinch : 1 / pinch;
							smooth = true;
							delay = -1;
						}

						// Steps of the mouse wheel are on the 1% grid in model coordinates
						graph.lazyZoom(up, null, delay, factor, smooth, true);

						// Computes combined zoom origin when mouse moves during
						// a zoom sequence to avoid viewport jump at the final DOM
						// update. Reapplies CSS transform-origin with the corrected
						// origin that represents the single equivalent zoom point
						// for all accumulated steps.
						if (prevCursorPosition != null && prevFactor != 1 &&
							graph.isFastZoomEnabled() && graph.scrollbars)
						{
							var newFactor = graph.cumulativeZoomFactor;
							var stepFactor = newFactor / prevFactor;
							var denom = 1 - newFactor;

							if (Math.abs(denom) > 0.001)
							{
								cursorPosition = new mxPoint(
									(mousePos.x * (1 - stepFactor) +
										stepFactor * prevCursorPosition.x *
										(1 - prevFactor)) / denom,
									(mousePos.y * (1 - stepFactor) +
										stepFactor * prevCursorPosition.y *
										(1 - prevFactor)) / denom);

								var ox = cursorPosition.x + graph.container.scrollLeft -
									graph.container.offsetLeft;
								var oy = cursorPosition.y + graph.container.scrollTop -
									graph.container.offsetTop;
								mainGroup.style.transformOrigin = ox + 'px ' + oy + 'px';
								bgGroup.style.transformOrigin = ox + 'px ' + oy + 'px';

								if (graph.view.backgroundPageShape != null &&
									graph.view.backgroundPageShape.node != null)
								{
									var page = graph.view.backgroundPageShape.node;

									mxUtils.setPrefixedStyle(page.style, 'transform-origin',
										(cursorPosition.x + graph.container.scrollLeft -
											page.offsetLeft - graph.container.offsetLeft) + 'px ' +
										(cursorPosition.y + graph.container.scrollTop -
											page.offsetTop - graph.container.offsetTop) + 'px');
								}
								else
								{
									var mult = getZoomMultiplier();
									var f = Math.round((Math.round(graph.view.scale *
										newFactor * 100) / 100) * mult) / (mult *
										graph.view.scale);
									graph.view.validateBackgroundStyles(f, ox, oy);
								}
							}
						}

						mxEvent.consume(evt);

						return false;
					}
					
					source = source.parentNode;
				}
			}
		}
	}), graph.container);
	
	// Uses fast zoom for pinch gestures on iOS where evt.scale is the
	// absolute gesture scale relative to the scale at the start of the
	// gesture, including a pending zoom, as zooms are committed during
	// the gesture if it pauses (see wheelZoomDelay)
	var gestureScale = null;

	// Center between the fingers of a pinch in client coordinates from the
	// touch events that come with the gesture events
	var pinchCenter = null;

	// Selection before the first finger of a touch sequence and if the
	// sequence was a pinch, see the gesture listener below
	var touchSelection = null;
	var pinched = false;

	var updatePinchCenter = function(evt)
	{
		pinchCenter = (evt.touches != null && evt.touches.length > 1) ? new mxPoint(
			(evt.touches[0].clientX + evt.touches[1].clientX) / 2,
			(evt.touches[0].clientY + evt.touches[1].clientY) / 2) : null;

		if (evt.type == 'touchstart' && evt.touches != null && evt.touches.length == 1)
		{
			touchSelection = graph.getSelectionCells();
			pinched = false;
		}
	};

	if (mxClient.IS_TOUCH)
	{
		var touchOptions = {passive: true, capture: true};
		graph.container.addEventListener('touchstart', updatePinchCenter, touchOptions);
		graph.container.addEventListener('touchmove', updatePinchCenter, touchOptions);
		graph.container.addEventListener('touchend', updatePinchCenter, touchOptions);
		graph.container.addEventListener('touchcancel', updatePinchCenter, touchOptions);
	}

	// Point in the scrollable area that stays under the center between the
	// fingers of a pinch while the view is zoomed around it and scrolled with
	// the fingers, and the scale for which it was found
	var pinchAnchor = null;
	var pinchAnchorScale = null;
	var rebasePanning = false;

	// Point in model units that stays under the center between the fingers
	// in chromeless views (eg. the lightbox), which are positioned with the
	// translate of the view instead of the scrollbars
	var pinchModelAnchor = null;

	graph.panningHandler.zoomGraph = function(evt)
	{
		if (evt.type == 'gesturestart' || gestureScale == null)
		{
			gestureScale = graph.view.scale * graph.cumulativeZoomFactor;
			pinchAnchor = null;
		}

		graph.cumulativeZoomFactor = gestureScale * evt.scale / graph.view.scale;
		var c = graph.container;

		if (pinchCenter != null && graph.scrollbars && graph.isFastZoomEnabled() &&
			mxUtils.hasScrollbars(c))
		{
			// Same conversion as the zoom preview in lazyZoom
			var x = pinchCenter.x - c.offsetLeft;
			var y = pinchCenter.y - c.offsetTop;

			// Finds the point again after a zoom was committed in the gesture
			if (pinchAnchor == null || pinchAnchorScale != graph.view.scale)
			{
				pinchAnchor = new mxPoint(x + c.scrollLeft, y + c.scrollTop);
				pinchAnchorScale = graph.view.scale;
			}

			c.scrollLeft = pinchAnchor.x - x;
			c.scrollTop = pinchAnchor.y - y;
			cursorPosition = pinchCenter;
			graph.lazyZoom(evt.scale > 1, false, null, 1, true);
		}
		else if (pinchCenter != null && graph.view.modelCoordinates &&
			ui.editor.isChromelessView())
		{
			// Zooms directly as this does not repaint the cells in model
			// coordinates, lays out the view as after other zooms and moves
			// the point under the fingers with the scrollbars if the view
			// has them (eg. the lightbox) or with the translate otherwise
			var v = graph.view;
			var scroll = mxUtils.hasScrollbars(c);
			var x = pinchCenter.x - c.offsetLeft;
			var y = pinchCenter.y - c.offsetTop;

			if (pinchModelAnchor == null)
			{
				// Applies a pan of the first finger before the gesture
				var ph = graph.panningHandler;

				if (ph.active && ph.dx != null && ph.dy != null &&
					(!graph.useScrollbarsForPanning || !scroll))
				{
					graph.panGraph(0, 0);
					v.setTranslate(v.translate.x + ph.dx / v.scale,
						v.translate.y + ph.dy / v.scale);
				}

				ph.dx = null;
				ph.dy = null;
				pinchModelAnchor = new mxPoint(
					(x + ((scroll) ? c.scrollLeft : 0)) / v.scale - v.translate.x,
					(y + ((scroll) ? c.scrollTop : 0)) / v.scale - v.translate.y);
			}

			var scale = Math.max(graph.getZoomSteps(true)[0], Math.min(160,
				graph.cumulativeZoomFactor * v.scale));
			graph.cumulativeZoomFactor = 1;

			if (Math.round(scale * 100) / 100 != v.scale)
			{
				graph.zoomTo(scale);

				if (ui.chromelessResize != null)
				{
					ui.chromelessResize(false);
				}
			}

			if (scroll)
			{
				c.scrollLeft = Math.round((pinchModelAnchor.x + v.translate.x) * v.scale - x);
				c.scrollTop = Math.round((pinchModelAnchor.y + v.translate.y) * v.scale - y);
			}
			else
			{
				v.setTranslate(x / v.scale - pinchModelAnchor.x,
					y / v.scale - pinchModelAnchor.y);
			}
		}
		else
		{
			graph.lazyZoom(evt.scale > 1, true, null, 1, true);
		}

		mxEvent.consume(evt);
	};

	// Pinch gestures scroll with the center between the fingers instead of
	// the first finger, and panning with the remaining finger after a pinch
	// starts at the current scroll position
	graph.addListener(mxEvent.GESTURE, function(sender, eo)
	{
		var evt = eo.getProperty('event');

		// Cancels what the first finger started (eg. a selection, a move,
		// a new connection, a rubberband or a tap and hold)
		if (evt != null && evt.type == 'gesturestart' && !pinched)
		{
			pinched = true;
			graph.tapAndHoldValid = false;
			graph.graphHandler.reset();
			graph.connectionHandler.reset();
			graph.selectionCellsHandler.reset();

			if (graph.getRubberband != null && graph.getRubberband() != null)
			{
				graph.getRubberband().reset();
			}

			if (touchSelection != null && !mxUtils.equalEntries(touchSelection,
				graph.getSelectionCells()))
			{
				graph.setSelectionCells(touchSelection);
			}
		}
		else if (evt != null && evt.type == 'gestureend' && pinchAnchor != null)
		{
			pinchAnchor = null;
			rebasePanning = true;
		}
		else if (evt != null && evt.type == 'gestureend' && pinchModelAnchor != null)
		{
			pinchModelAnchor = null;
			rebasePanning = true;
		}
	});

	// Ignores the release of the last finger of a pinch as a click
	var graphFireMouseEvent = graph.fireMouseEvent;

	graph.fireMouseEvent = function(evtName, me, sender)
	{
		if (pinched && evtName == mxEvent.MOUSE_UP)
		{
			me.consume();
		}

		graphFireMouseEvent.apply(this, arguments);
	};

	var panningHandlerMouseMove = graph.panningHandler.mouseMove;

	graph.panningHandler.mouseMove = function(sender, me)
	{
		if (pinchAnchor != null || pinchModelAnchor != null)
		{
			me.consume();
		}
		else
		{
			if (rebasePanning)
			{
				rebasePanning = false;
				this.dx0 = -graph.container.scrollLeft;
				this.dy0 = -graph.container.scrollTop;
				this.startX = me.getX();
				this.startY = me.getY();
			}

			panningHandlerMouseMove.apply(this, arguments);
		}
	};
};

/**
 * Creates a temporary graph instance for rendering off-screen content.
 */
EditorUi.prototype.addChromelessToolbarItems = function(addButton)
{
	if (urlParams['noPrint'] != '1')
	{
		addButton(mxUtils.bind(this, function(evt)
		{
			this.actions.get('print').funct();
			mxEvent.consume(evt);
		}), Editor.printImage, mxResources.get('print'));
	}
};

/**
 * Hook for the toolbar of a chromeless view in another look. Returns true
 * if it installed one, then the default toolbar is not created. This
 * implementation returns false (see LightboxModern.js).
 */
EditorUi.prototype.installModernChromelessToolbar = function()
{
	return false;
};

/**
 * Creates a temporary graph instance for rendering off-screen content.
 */
EditorUi.prototype.isPagesEnabled = function()
{
	return this.editor.editable || urlParams['hide-pages'] != '1';
};

/**
 * Hook for adding the options of the current page to the given parent in
 * the advanced section of Page Setup. Returns a function that applies the
 * options or null. The given functions style the labels and the contents
 * of the rows.
 */
EditorUi.prototype.addPageSetupOptions = function(parent, styleLabel, styleContent)
{
	return null;
};

/**
 * Creates a temporary graph instance for rendering off-screen content.
 */
EditorUi.prototype.createTemporaryGraph = function(stylesheet)
{
	return Graph.createOffscreenGraph(stylesheet);
};

/**
 * 
 */
EditorUi.prototype.addChromelessClickHandler = function()
{
	var hl = urlParams['highlight'];
	
	// Adds leading # for highlight color code
	if (hl != null && hl.length > 0)
	{
		hl = '#' + hl;
	}

	this.editor.graph.addClickHandler(hl);
};

/**
 * 
 */
EditorUi.prototype.toggleFormatPanel = function(visible)
{
	visible = (visible != null) ? visible : this.formatWidth == 0;

	if (this.format != null)
	{
		var delay = Editor.transitionDelay;
		mxUtils.setPrefixedStyle(this.formatContainer.style, 'transition', 'width ' + delay + 's ease-in-out');

		window.setTimeout(mxUtils.bind(this, function()
		{
			this.formatWidth = (visible) ? 240 : 0;
			this.hsplitPosition = Math.min(this.container.clientWidth -
				this.hsplit.clientWidth - this.formatWidth, this.hsplitPosition);
			this.refresh();

			window.setTimeout(mxUtils.bind(this, function()
			{
				mxUtils.setPrefixedStyle(this.formatContainer.style, 'transition', null);
				this.refresh(true);
				this.fireEvent(new mxEventObject('formatWidthChanged'));
			}), delay * 1000);
		}, 0));
	}
};

/**
 * 
 */
EditorUi.prototype.isFormatPanelVisible = function()
{
	return this.formatWidth > 0;
};

/**
 * Fits the diagram into the lightbox with the border from the URL or 60px,
 * or resets the scale if the diagram is empty, and centers it.
 */
EditorUi.prototype.lightboxFit = function(maxHeight)
{
	if (this.isDiagramEmpty())
	{
		this.editor.graph.view.setScale(1);
	}
	else
	{
		var p = urlParams['border'];
		var border = 60;

		if (p != null)
		{
			border = parseInt(p);
		}

		// LATER: Use initial graph bounds to avoid rounding errors
		this.editor.graph.maxFitScale = this.lightboxMaxFitScale;
		this.editor.graph.fit(border, null, null, null, null, null, maxHeight);
		this.editor.graph.maxFitScale = null;
	}

	this.centerChromelessDiagram();
};

/**
 * Returns true if the diagram of a chromeless view with scrollbars is padded
 * like the pages in the editor, so that it can be moved almost out of view.
 */
EditorUi.prototype.isChromelessDiagramPadded = function()
{
	var graph = this.editor.graph;

	return graph.container != null && this.editor.isChromelessView() &&
		!graph.isViewer() && mxUtils.hasScrollbars(graph.container);
};

/**
 * Scrolls a chromeless view where the diagram is padded (see
 * <isChromelessDiagramPadded>) so that the diagram is centered horizontally and
 * placed at <lightboxVerticalDivider> vertically, or at the top left on axes
 * where it is larger than the view. If fitting is true then only axes where
 * the diagram fits into the view are changed.
 */
EditorUi.prototype.centerChromelessDiagram = function(fitting)
{
	var graph = this.editor.graph;
	var c = graph.container;

	if (this.isChromelessDiagramPadded())
	{
		// Updates the padding for the current view
		graph.sizeDidChange();

		var b = (graph.pageVisible) ? graph.view.getBackgroundPageBounds() :
			graph.getGraphBounds();

		if (!fitting || b.width <= c.clientWidth)
		{
			c.scrollLeft = Math.round(b.x - Math.max(0, (c.clientWidth - b.width) / 2));
		}

		if (!fitting || b.height <= c.clientHeight)
		{
			c.scrollTop = Math.round(b.y - ((this.lightboxVerticalDivider == 0) ? 0 :
				Math.max(0, (c.clientHeight - b.height) / this.lightboxVerticalDivider)));
		}
	}
};

/**
 * Returns true if the diagram has a single layer without cells.
 */
EditorUi.prototype.isDiagramEmpty = function()
{
	var model = this.editor.graph.getModel();
	
	return model.getChildCount(model.root) == 1 && model.getChildCount(model.getChildAt(model.root, 0)) == 0;
};

/**
 * Hook for searching templates. Returns false in the generic editor.
 */
EditorUi.prototype.isTemplateSearchSupported = function()
{
	return false;
};

/**
 * Hook for opening the templates dialog with the given search terms. Does
 * nothing in the generic editor (see isTemplateSearchSupported).
 */
EditorUi.prototype.searchTemplates = function(terms) { };

/**
 * Hook for allowing selection and context menu for certain events.
 */
EditorUi.prototype.isSelectionAllowed = function(evt)
{
	return mxEvent.getSource(evt).nodeName == 'SELECT' ||
		mxEvent.getSource(evt).nodeName == 'INPUT';
};

/**
 * Installs dialog if browser window is closed without saving
 * This must be disabled during save and image export.
 */
EditorUi.prototype.addBeforeUnloadListener = function()
{
	// Installs dialog if browser window is closed without saving
	// This must be disabled during save and image export
	window.onbeforeunload = mxUtils.bind(this, function()
	{
		// The handler stays installed after the editor was destroyed
		if (this.editor != null && !this.editor.isChromelessView())
		{
			return this.onBeforeUnload();
		}
	});
};

/**
 * Sets the onbeforeunload for the application
 */
EditorUi.prototype.onBeforeUnload = function()
{
	if (this.editor.modified)
	{
		return mxResources.get('allChangesLost');
	}
};

/**
 * Opens the current diagram via the window.opener if one exists.
 */
EditorUi.prototype.open = function()
{
	// Cross-domain window access is not allowed in FF, so if we
	// were opened from another domain then this will fail.
	try
	{
		if (window.opener != null && window.opener.openFile != null)
		{
			window.opener.openFile.setConsumer(mxUtils.bind(this, function(xml, filename)
			{
				try
				{
					var doc = mxUtils.parseXml(xml); 
					this.editor.setGraphXml(doc.documentElement);
					this.editor.setModified(false);
					this.editor.undoManager.clear();
					
					if (filename != null)
					{
						this.editor.setFilename(filename);
						this.updateDocumentTitle();
					}
					
					return;
				}
				catch (e)
				{
					mxUtils.alert(mxResources.get('invalidOrMissingFile') + ': ' + e.message);
				}
			}));
		}
	}
	catch(e)
	{
		// ignore
	}
	
	// Fires as the last step if no file was loaded
	this.editor.graph.view.validate();
	
	// Required only in special cases where an initial file is opened
	// and the minimumGraphSize changes and CSS must be updated.
	this.editor.graph.sizeDidChange();
	this.editor.fireEvent(new mxEventObject('resetGraphView'));
};

/**
 * 
 */
EditorUi.prototype.showPrintDialog = function(title, fn)
{
	this.showDialog(new PrintDialog(this, title, fn).container, 300, 180, true, true);
};

/**
 * Shows the given popup menu.
 */
EditorUi.prototype.showPopupMenu = function(fn, x, y, evt)
{
	this.editor.graph.popupMenuHandler.hideMenu();
	
	var menu = new mxPopupMenu(fn);
	menu.smartSeparators = true;
	menu.showDisabled = true;
	menu.autoExpand = true;
	
	// Disables autoexpand and destroys menu when hidden
	menu.hideMenu = mxUtils.bind(this, function()
	{
		mxPopupMenu.prototype.hideMenu.apply(menu, arguments);
		menu.destroy();
	});

	menu.popup(x, y, null, evt);
	
	// Allows hiding by clicking on document
	this.setCurrentMenu(menu);	
};

/**
 * Shows the line start or end menu for a click on the terminal handle of a
 * single selected edge instead of selecting the terminal (see the core
 * mxEdgeHandler.mouseUp). The menu is delayed so that the second click of a
 * double click (see doubleClickEdgeTerminal) or a long press cancel it.
 */
EditorUi.prototype.installLineMarkerMenu = function()
{
	var graph = this.editor.graph;
	var terminalClickDelay = 300;
	var terminalClickThread = null;
	var terminalClickTime = 0;
	var terminalDownTime = 0;

	graph.addListener(mxEvent.FIRE_MOUSE_EVENT, mxUtils.bind(this, function(sender, evt)
	{
		var name = evt.getProperty('eventName');
		var me = evt.getProperty('event');

		if (name == mxEvent.MOUSE_DOWN)
		{
			window.clearTimeout(terminalClickThread);
			terminalDownTime = Date.now();
		}
		else if (name == mxEvent.MOUSE_UP && graph.isEnabled() &&
			graph.getSelectionCount() == 1)
		{
			var cell = graph.getSelectionCell();
			var handler = graph.selectionCellsHandler.getHandler(cell);
			var now = Date.now();

			if (graph.model.isEdge(cell) && handler != null && handler.bends != null &&
				handler.handle != null && handler.index == null &&
				(handler.handle == 0 || handler.handle == handler.bends.length - 1) &&
				handler.mouseDownX != null && handler.mouseDownY != null &&
				Math.abs(me.getX() - handler.mouseDownX) <= graph.tolerance &&
				Math.abs(me.getY() - handler.mouseDownY) <= graph.tolerance &&
				!mxEvent.isAltDown(me.getEvent()) && !mxEvent.isShiftDown(me.getEvent()) &&
				!mxEvent.isControlDown(me.getEvent()) && !mxEvent.isMetaDown(me.getEvent()) &&
				graph.isCellEditable(cell) && !graph.isCellLocked(cell) &&
				(mxEvent.isMouseEvent(me.getEvent()) ||
				now - terminalDownTime < graph.tapAndHoldDelay))
			{
				var source = handler.handle == 0;
				var bounds = handler.bends[handler.handle].bounds;

				// Disables selecting the terminal in mxEdgeHandler.mouseUp
				// and the cell under the mouse in mxGraph.click
				handler.handle = null;
				me.consume();

				// Ignores the second click of a double click
				if (now - terminalClickTime > terminalClickDelay)
				{
					terminalClickTime = now;

					terminalClickThread = window.setTimeout(mxUtils.bind(this, function()
					{
						if (graph.isEnabled() && !graph.isEditing() &&
							graph.getSelectionCount() == 1 &&
							graph.getSelectionCell() == cell &&
							!graph.popupMenuHandler.isMenuShowing() &&
							bounds != null)
						{
							var off = mxUtils.getOffset(graph.container);

							this.showLineMarkerMenu(cell, source,
								off.x + bounds.x + bounds.width - graph.container.scrollLeft,
								off.y + bounds.y + bounds.height - graph.container.scrollTop);
						}
					}), terminalClickDelay);
				}
				else
				{
					terminalClickTime = 0;
				}
			}
		}
	}));
};

/**
 * Shows the menu for the line start (start is true) or line end markers of
 * the given selected edge at the given page coordinates.
 */
EditorUi.prototype.showLineMarkerMenu = function(cell, start, x, y)
{
	var graph = this.editor.graph;
	var style = graph.getCurrentCellStyle(cell);

	// Format is not loaded in the viewer
	if (typeof Format !== 'undefined')
	{
		this.showPopupMenu(mxUtils.bind(this, function(menu)
		{
			Format.addLineMarkerItems(this, menu, style, start);
		}), x, y);
	}
};

/**
 * Returns true if the given event should hide the current menu.
 */
EditorUi.prototype.isHideCurrentMenuEvent = function(evt)
{
	var source = mxEvent.getSource(evt);

	if (this.currentMenu != null)
	{
		if (source == this.currentMenu.div)
		{
			return false;
		}
		else
		{
			var activeRow = this.currentMenu.activeRow;

			while (activeRow != null)
			{
				if (source == activeRow.div)
				{
					return false;
				}

				activeRow = activeRow.activeRow;
			}
		}

		return true;
	}
	else
	{
		return false;
	}
};

/**
 * Sets the current menu and element.
 */
EditorUi.prototype.setCurrentMenu = function(menu, elt)
{
	this.currentMenuElt = elt;
	this.currentMenu = menu;
	this.hideShapePicker();

	// A menu closes the dropdown of the inline toolbar (see hidePopupMenus)
	if (menu != null && this.inlineToolbar != null)
	{
		this.inlineToolbar.currentMenuShown(menu);
	}

	// The lists of the fields of the Format panel (Fusion places its own
	// menus, geSmMenu)
	if (menu != null && menu.div != null && elt != null && elt.classList != null &&
		elt.classList.contains('geStyleBtn') && !menu.div.classList.contains('geSmMenu') &&
		menu.div.parentNode != null && elt.closest('.geFormatContainer') != null)
	{
		this.placeFormatListMenu(menu, elt);
	}
};

/**
 * Places the list of the given field of the Format panel (a.geStyleBtn of
 * BaseFormatPanel.addArrow: Connection, Pattern, Waypoints, Line start and
 * Line end, and the Font and the text style of the Text tab) at its field (Kym, 9 December 2026): as wide as the field, or as
 * its items where they are wider (geFormatListMenu), level with the left edge
 * of the field and below it, or above it where only there it has the room,
 * inside the window; where it fits neither below nor above, it is shortened
 * to the side with more room and scrolls. It is placed again when an image
 * of its items has loaded (the arrows of Line start and Line end, which make
 * it higher), where it keeps its scroll and its focused item in view, unless
 * the user scrolled it away from that item (formatListKeepFocus). The
 * lists were narrower than their field, and those of Line
 * start and Line end, higher than the window, opened at its top, away from
 * the field. Fusion places its lists itself (placeSimpleListMenu).
 */
EditorUi.prototype.placeFormatListMenu = function(menu, elt)
{
	var div = menu.div;
	var margin = EditorUi.formatListMenuMargin;

	if (div.formatListPlace == null)
	{
		// Load events of images do not bubble
		div.formatListPlace = mxUtils.bind(this, function()
		{
			if (menu.div == div && div.parentNode != null && elt.isConnected)
			{
				this.placeFormatListMenu(menu, elt);
			}
		});

		div.addEventListener('load', div.formatListPlace, true);

		// The focused item is kept in view until the user scrolls the list
		// away from it (the wheel, touch, its scrollbar, Page Up and Page
		// Down), and again once the focus moves (the keyboard, the mouse
		// over an item): a later load leaves the list where it was scrolled to
		div.formatListKeepFocus = true;

		var scrolled = function(evt)
		{
			if ((evt.type != 'pointerdown' || evt.target == div) &&
				(evt.type != 'keydown' || evt.keyCode == 33 || evt.keyCode == 34))
			{
				div.formatListKeepFocus = false;
			}
		};

		div.addEventListener('focusin', function()
		{
			div.formatListKeepFocus = true;
		}, true);

		div.addEventListener('wheel', scrolled, {capture: true, passive: true});
		div.addEventListener('touchmove', scrolled, {capture: true, passive: true});
		div.addEventListener('pointerdown', scrolled, true);
		div.addEventListener('keydown', scrolled, true);
	}

	var b = elt.getBoundingClientRect();
	var origin = mxUtils.getDocumentScrollOrigin(document);
	var scrollTop = div.scrollTop;
	div.classList.add('geFormatListMenu');
	div.style.setProperty('--ge-list-w', b.width + 'px');
	div.style.overflowY = 'auto';
	div.style.overflowX = 'hidden';

	// Measured at the left edge, where the window does not limit its width
	div.style.left = origin.x + 'px';
	div.style.maxHeight = Math.max(0, window.innerHeight - 2 * margin) + 'px';
	var w = div.offsetWidth;
	var h = div.offsetHeight;
	var below = window.innerHeight - margin - b.bottom;
	var above = b.top - margin;

	// Below the field, or above it where only there it has the room, at most
	// as high as the room on its side (a list that grows scrolls)
	var down = h <= below || below >= above;
	div.style.maxHeight = Math.max(0, Math.min(window.innerHeight - 2 * margin,
		(down) ? below : above)) + 'px';
	h = div.offsetHeight;

	var x = Math.max(margin, Math.min(window.innerWidth - margin - w, b.left));
	var y = (down) ? b.bottom : b.top - h;
	y = Math.max(margin, Math.min(window.innerHeight - margin - h, y));
	div.style.left = (origin.x + x) + 'px';
	div.style.top = (origin.y + y) + 'px';

	// Placed again, the list keeps where it was scrolled to (the measure at
	// the height of the window resets it) and its focused item in view,
	// unless the user scrolled it away from that item
	div.scrollTop = scrollTop;
	var active = document.activeElement;

	if (div.formatListKeepFocus && active != null && active != div && div.contains(active))
	{
		var db = div.getBoundingClientRect();
		var ab = active.getBoundingClientRect();
		var top = db.top + div.clientTop;

		if (ab.top < top)
		{
			div.scrollTop -= top - ab.top;
		}
		else if (ab.bottom > top + div.clientHeight)
		{
			div.scrollTop += ab.bottom - top - div.clientHeight;
		}
	}
};

/**
 * Distance of the lists of the fields of the Format panel to the edges of
 * the window (placeFormatListMenu).
 */
EditorUi.formatListMenuMargin = 8;

/**
 * Resets the current menu and element.
 */
EditorUi.prototype.resetCurrentMenu = function()
{
	this.currentMenuElt = null;
	this.currentMenu = null;
};

/**
 * Hides and destroys the current menu.
 */
EditorUi.prototype.hideCurrentMenu = function()
{
	if (this.currentMenu != null)
	{
		this.currentMenu.hideMenu();
		this.resetCurrentMenu();
	}
};

/**
 * Sets the checkmarks of the toggles in the open menus, also in their
 * submenus that are not shown, to the state of their actions. Menus build
 * their checkmarks once and stay open while a shortcut or a window changes
 * the state (Kym, 12 December 2026: with the + menu open, closing the
 * freehand tool left Freehand checked).
 */
EditorUi.prototype.updateMenuToggles = function()
{
	var visit = function(tbody)
	{
		for (var row = (tbody != null) ? tbody.firstChild : null; row != null; row = row.nextSibling)
		{
			if (typeof row.updateMenuToggle === 'function')
			{
				row.updateMenuToggle();
			}

			// Submenus that are shown are tables of their own in the document
			if (row.tbody != null && (row.div == null || row.div.parentNode == null))
			{
				visit(row.tbody);
			}
		}
	};

	var tables = document.querySelectorAll('table.mxPopupMenu');

	for (var i = 0; i < tables.length; i++)
	{
		visit(tables[i].tBodies[0]);
	}
};

/**
 * Updates the document title.
 */
EditorUi.prototype.updateDocumentTitle = function()
{
	var title = this.editor.getOrCreateFilename();
	
	if (this.editor.appName != null)
	{
		title += ' - ' + this.editor.appName;
	}
	
	document.title = title;
};

/**
 * Updates the document title.
 */
EditorUi.prototype.createHoverIcons = function()
{
	return new HoverIcons(this.editor.graph);
};

/**
 * Hook for creating the inline toolbar.
 */
EditorUi.prototype.createInlineToolbar = function()
{
	return null;
};

/**
 * Returns the URL for a copy of this editor with no state.
 */
EditorUi.prototype.redo = function()
{
	try
	{
		var graph = this.editor.graph;
		
		if (graph.isEditing())
		{
			document.execCommand('redo', false, null);
		}
		else
		{
			this.editor.undoManager.redo();
		}
	}
	catch (e)
	{
		// ignore all errors
	}
};

/**
 * Returns the URL for a copy of this editor with no state.
 */
EditorUi.prototype.undo = function()
{
	try
	{
		var graph = this.editor.graph;
	
		if (graph.isEditing())
		{
			// Stops editing and executes undo on graph if native undo
			// does not affect current editing value
			var value = graph.cellEditor.textarea.innerHTML;
			document.execCommand('undo', false, null);
	
			if (value == graph.cellEditor.textarea.innerHTML)
			{
				graph.stopEditing(true);
				this.editor.undoManager.undo();
			}
		}
		else
		{
			this.editor.undoManager.undo();
		}
	}
	catch (e)
	{
		// ignore all errors
	}
};

/**
 * Returns the URL for a copy of this editor with no state.
 */
EditorUi.prototype.canRedo = function()
{
	return this.editor.graph.isEditing() || this.editor.undoManager.canRedo();
};

/**
 * Returns true if layers can be shown or hidden in the Layers window. This
 * is true if the graph is enabled or if layers are shown and hidden only in
 * this view.
 */
EditorUi.prototype.isLayerVisibilityEditable = function()
{
	return this.editor.graph.isEnabled() || this.isLayerVisibilityLocal();
};

/**
 * Returns true if layers are shown and hidden only in this view, without
 * changing the diagram (see <Graph.setLayersVisibleInView>). Default is false.
 */
EditorUi.prototype.isLayerVisibilityLocal = function()
{
	return false;
};

/**
 * Shows or hides the given layers in the Layers window: in this view if
 * <isLayerVisibilityLocal> returns true, else in the diagram.
 */
EditorUi.prototype.setLayersVisible = function(layers, visible)
{
	var graph = this.editor.graph;

	if (this.isLayerVisibilityLocal())
	{
		graph.setLayersVisibleInView(layers, visible);
	}
	else if (graph.isEnabled())
	{
		graph.setCellsVisible(layers, visible);

		// A layer that a step of a custom link showed or hid in this view
		// only (the Hand tool, see installHandTool) shows the file's new state,
		// also if the file has that state already, which changes nothing
		var inView = (graph.cellViewVisibility != null) ? layers.filter(function(layer)
		{
			return graph.cellViewVisibility.get(layer) != null;
		}) : [];

		if (inView.length > 0)
		{
			graph.setCellsVisibleInView(inView, visible);
		}
	}
};

/**
 * Returns the URL for a copy of this editor with no state.
 */
EditorUi.prototype.canUndo = function()
{
	return this.editor.graph.isEditing() || this.editor.undoManager.canUndo();
};

/**
 * Returns the current page and XML for the given page.
 */
EditorUi.prototype.getDiagramSnapshot = function()
{
	return {node: this.editor.getGraphXml()};
};

/**
 * 
 */
EditorUi.prototype.updateDiagramData = function(snapshot, node)
{
	this.replaceDiagramData(mxUtils.getXml(node));
};

/**
 * 
 */
EditorUi.prototype.replaceDiagramData = function(data)
{
	this.editor.graph.model.beginUpdate();
	try
	{
		this.editor.setGraphXml(mxUtils.parseXml(data).documentElement);
	}
	finally
	{
		this.editor.graph.model.endUpdate();				
	}
};

/**
 * 
 */
EditorUi.prototype.getEditBlankXml = function()
{
	return mxUtils.getXml(this.editor.getGraphXml());
};

/**
 * Returns the URL for a copy of this editor with no state.
 */
EditorUi.prototype.getUrl = function(pathname)
{
	var href = (pathname != null) ? pathname : window.location.pathname;
	var parms = (href.indexOf('?') > 0) ? 1 : 0;
	
	// Removes template URL parameter for new blank diagram
	for (var key in urlParams)
	{
		if (parms == 0)
		{
			href += '?';
		}
		else
		{
			href += '&';
		}
	
		href += key + '=' + urlParams[key];
		parms++;
	}
	
	return href;
};

/**
 * Specifies if the graph has scrollbars.
 */
EditorUi.prototype.setScrollbars = function(value)
{
	var graph = this.editor.graph;
	var prev = graph.container.style.overflow;
	graph.scrollbars = value;
	this.editor.updateGraphComponents();

	if (prev != graph.container.style.overflow)
	{
		graph.container.scrollTop = 0;
		graph.container.scrollLeft = 0;
		graph.view.scaleAndTranslate(1, 0, 0);
		this.resetScrollbars();
	}
	
	this.fireEvent(new mxEventObject('scrollbarsChanged'));
};

/**
 * Function: initialFitDiagram
 * 
 * Zooms the diagram to fit into the window.
 */
EditorUi.prototype.initialFitDiagram = function(maxScale)
{
	var b = (urlParams['border'] != null) ?
		parseInt(urlParams['border']) : 10;
	var bds = new mxRectangle(b, b, b, b);
	this.fitDiagramOrPages((maxScale != null) ?
		maxScale : 1, bds, true);
};

/**
 * Function: fitDiagramOrPages
 * 
 * Zooms the diagram to fit into the window.
 */
EditorUi.prototype.fitDiagramOrPages = function(maxScale, borders, ignorePages, ignoreSelection)
{
	var graph = this.editor.graph;

	if (graph.pageVisible && (ignoreSelection || graph.isSelectionEmpty()) && !ignorePages)
	{
		graph.fitPages(maxScale);
	}
	else
	{
		this.fitDiagramToWindow(maxScale, borders, ignorePages, ignoreSelection);
	}
};

/**
 * Function: setFitWindowEnabled
 *
 * Specifies if the diagram or the pages are fitted to the window and fitted
 * again if the size of the container changes, until the zoom is changed
 * otherwise. Enabling it fits the diagram or the pages.
 */
EditorUi.prototype.setFitWindowEnabled = function(value)
{
	value = value && this.isFitWindowSupported();

	if (this.fitWindowEnabled != value)
	{
		this.fitWindowEnabled = value;
		this.fireEvent(new mxEventObject('fitWindowEnabledChanged'));
	}

	if (value)
	{
		this.updateFitWindow();
	}
};

/**
 * Function: isFitWindowSupported
 * 
 * Returns true if the diagram can be kept fitted to the window (see
 * <setFitWindowEnabled>). This requires model coordinates as fitting
 * again repaints the diagram otherwise, which can block resizing the
 * window, and is not used in chromeless views.
 */
EditorUi.prototype.isFitWindowSupported = function()
{
	return this.editor.graph.view.modelCoordinates &&
		!this.editor.isChromelessView();
};

/**
 * Function: updateFitWindow
 *
 * Fits the diagram or the pages to the window, ignoring the selection, if
 * <fitWindowEnabled> is true.
 */
EditorUi.prototype.updateFitWindow = function()
{
	var graph = this.editor.graph;

	if (this.fitWindowEnabled && graph.container != null)
	{
		this.fittingWindow = true;

		try
		{
			// Updates the translate for the size of the container, which
			// is otherwise done after the fit if the window was resized
			graph.sizeDidChange();
			this.fitDiagramOrPages(null, null, null, true);
		}
		finally
		{
			this.fittingWindow = false;
		}

		this.fitWindowSize = new mxRectangle(0, 0,
			graph.container.offsetWidth,
			graph.container.offsetHeight);
	}
};

/**
 * Function: installFitWindowHandler
 * 
 * Fits the diagram or the pages to the window again if the size of the
 * container, the page view, the page format or the page scale changes while
 * <fitWindowEnabled> is true, and disables it if the zoom is changed
 * otherwise.
 */
EditorUi.prototype.installFitWindowHandler = function()
{
	var graph = this.editor.graph;

	var pagesListener = mxUtils.bind(this, function()
	{
		this.updateFitWindow();
	});

	this.addListener('pageViewChanged', pagesListener);
	this.addListener('pageFormatChanged', pagesListener);
	this.addListener('pageScaleChanged', pagesListener);

	var scaleListener = mxUtils.bind(this, function(sender, evt)
	{
		if (!this.fittingWindow && evt.getProperty('scale') !=
			evt.getProperty('previousScale'))
		{
			this.setFitWindowEnabled(false);
		}
	});

	graph.view.addListener(mxEvent.SCALE, scaleListener);
	graph.view.addListener(mxEvent.SCALE_AND_TRANSLATE, scaleListener);

	if (typeof window.ResizeObserver === 'function')
	{
		var thread = null;

		// Compares the size of the border box to ignore scrollbars
		this.fitWindowObserver = new ResizeObserver(mxUtils.bind(this, function()
		{
			if (this.fitWindowEnabled && thread == null)
			{
				thread = window.requestAnimationFrame(mxUtils.bind(this, function()
				{
					var size = this.fitWindowSize;
					var c = graph.container;
					thread = null;

					if (c != null && (size == null || size.width != c.offsetWidth ||
						size.height != c.offsetHeight))
					{
						this.updateFitWindow();
					}
				}));
			}
		}));

		this.fitWindowObserver.observe(graph.container);
	}
};

/**
 * Function: fitDiagramToWindow
 * 
 * Zooms the diagram to fit into the window.
 */
EditorUi.prototype.fitDiagramToWindow = function(maxScale, borders, zoomOutOnly, ignoreSelection)
{
	var graph = this.editor.graph;
	var bounds = (ignoreSelection || graph.isSelectionEmpty()) ?
		mxRectangle.fromRectangle(graph.getGraphBounds()) :
		graph.getBoundingBox(graph.getSelectionCells());

	if (bounds == null)
	{
		return;
	}

	var t = graph.view.translate;
	var s = graph.view.scale;

	bounds.x = bounds.x / s - t.x;
	bounds.y = bounds.y / s - t.y;
	bounds.width /= s;
	bounds.height /= s;

	if (graph.backgroundImage != null)
	{
		bounds.add(new mxRectangle(0, 0,
			graph.backgroundImage.width,
			graph.backgroundImage.height));
	}

	if (bounds.width == 0 || bounds.height == 0)
	{
		graph.zoomTo(1);
		this.resetScrollbars();
	}
	else
	{
		var b = (borders != null) ? borders :
			Editor.fitWindowBorders;

		// Leaves room for the icons of the cells that are outside of the
		// graph bounds, such as link icons, which scales with the zoom
		bounds.grow(graph.fitPadding);
		
		if (b != null)
		{
			bounds.x -= b.x;
			bounds.y -= b.y;
			bounds.width += b.width + b.x;
			bounds.height += b.height + b.y;
		}
		
		graph.fitWindow(bounds, null, maxScale, zoomOutOnly, zoomOutOnly);
	}
};

/**
 * Returns true if the graph has scrollbars.
 */
EditorUi.prototype.hasScrollbars = function()
{
	return this.editor.graph.scrollbars;
};

/**
 * Resets the state of the scrollbars.
 */
EditorUi.prototype.resetScrollbars = function()
{
	var graph = this.editor.graph;
	var c = graph.container;

	if (!this.editor.extendCanvas)
	{
		c.scrollTop = 0;
		c.scrollLeft = 0;
	
		if (!mxUtils.hasScrollbars(c))
		{
			graph.view.setTranslate(0, 0);
		}
	}
	else if (!this.editor.isChromelessView())
	{
		if (mxUtils.hasScrollbars(c))
		{
			if (graph.pageVisible)
			{
				// Page padding is in unscaled units
				var pad = graph.getPagePadding();
				var s = graph.view.scale;
				c.scrollTop = Math.floor(pad.y * s);
				c.scrollLeft = Math.floor(Math.min(pad.x * s,
					(c.scrollWidth - c.clientWidth) / 2));

				// Scrolls graph to visible area
				var bounds = graph.getGraphBounds();
				
				if (bounds.width > 0 && bounds.height > 0)
				{
					if (bounds.x > c.scrollLeft + c.clientWidth * 0.9)
					{
						c.scrollLeft = Math.min(bounds.x + bounds.width - c.clientWidth, bounds.x - 10);
					}
					
					if (bounds.y > c.scrollTop + c.clientHeight * 0.9)
					{
						c.scrollTop = Math.min(bounds.y + bounds.height - c.clientHeight, bounds.y - 10);
					}
				}
			}
			else
			{
				var bounds = graph.getGraphBounds();

				if (bounds.width == 0 && bounds.height == 0)
				{
					c.scrollLeft = (c.scrollWidth - c.clientWidth) / 2;
					c.scrollTop = (c.scrollHeight - c.clientHeight) / 2;
				}
				else
				{
					var width = Math.max(bounds.width, graph.scrollTileSize.width * graph.view.scale);
					var height = Math.max(bounds.height, graph.scrollTileSize.height * graph.view.scale);

					c.scrollLeft = Math.floor(Math.max(0, bounds.x - Math.max(0, (c.clientWidth - width) / 2)));
					c.scrollTop = Math.floor(Math.max(0, bounds.y - Math.max(20, (c.clientHeight - height) / 4)));
				}
			}
		}
		else
		{
			var b = mxRectangle.fromRectangle((graph.pageVisible) ?
				graph.view.getBackgroundPageBounds() :
				graph.getGraphBounds())
			var tr = graph.view.translate;
			var s = graph.view.scale;
            b.x = b.x / s - tr.x;
            b.y = b.y / s - tr.y;
            b.width /= s;
            b.height /= s;

            var dy = (graph.pageVisible) ? 0 : Math.max(0, (c.clientHeight - b.height) / 4);

            if (urlParams['embedInline'] == '1')
            {
				graph.view.setTranslate(Math.floor(-b.x + 2),
					Math.floor(dy - b.y + 1));
            }
            else
            {
				graph.view.setTranslate(Math.floor(Math.max(0,
					(c.clientWidth - b.width) / 2) - b.x + 2),
					Math.floor(dy - b.y + 1));
            }
		}
	}
};

/**
 * Loads the stylesheet for this graph.
 */
EditorUi.prototype.setPageVisible = function(value)
{
	var graph = this.editor.graph;
	var hasScrollbars = mxUtils.hasScrollbars(graph.container);
	var tx = 0;
	var ty = 0;
	
	if (hasScrollbars)
	{
		tx = graph.view.translate.x * graph.view.scale - graph.container.scrollLeft;
		ty = graph.view.translate.y * graph.view.scale - graph.container.scrollTop;
	}
	
	graph.pageVisible = value;
	graph.pageBreaksVisible = value; 
	graph.preferPageSize = value;
	graph.view.validateBackground();

	// Workaround for possible handle offset
	if (hasScrollbars)
	{
		var cells = graph.getSelectionCells();
		graph.clearSelection();
		graph.setSelectionCells(cells);
	}
	
	// Calls updatePageBreaks
	graph.sizeDidChange();
	
	if (hasScrollbars)
	{
		graph.container.scrollLeft = graph.view.translate.x * graph.view.scale - tx;
		graph.container.scrollTop = graph.view.translate.y * graph.view.scale - ty;
	}
	
	graph.defaultPageVisible = value;
	this.fireEvent(new mxEventObject('pageViewChanged'));
};

/**
 * Loads the stylesheet for this graph.
 */
EditorUi.prototype.installResizeHandler = function(dialog, resizable, destroy)
{
	if (resizable)
	{
		dialog.window.setSize = function(w, h)
		{
			if (this.div == null) return;

			if (!this.minimized)
			{
				var iw = window.innerWidth || document.body.clientWidth || document.documentElement.clientWidth;
				var ih = window.innerHeight || document.body.clientHeight || document.documentElement.clientHeight;

				// Move the window to accommodate the new size before clamping
				var x = this.getX();
				var y = this.getY();
				var nx = (x + w > iw) ? Math.max(0, iw - w) : x;
				var ny = (y + h > ih) ? Math.max(0, ih - h) : y;

				if (nx != x || ny != y)
				{
					mxWindow.prototype.setLocation.call(this, nx, ny);
				}

				// Only clamp if still larger than entire viewport
				w = Math.min(w, iw);
				h = Math.min(h, ih);
			}

			mxWindow.prototype.setSize.apply(this, arguments);
		};
	}	

	dialog.window.setLocation = function(x, y)
	{
		if (this.div == null) return;

		var iw = window.innerWidth || document.body.clientWidth || document.documentElement.clientWidth;
		var ih = window.innerHeight || document.body.clientHeight || document.documentElement.clientHeight;

		var w = parseInt(this.div.style.width);
		var h = parseInt(this.div.style.height);

		// Move to keep the window within the viewport, preserving its size
		x = Math.max(0, Math.min(x, Math.max(0, iw - w)));
		y = Math.max(0, Math.min(y, Math.max(0, ih - h)));

		if (this.getX() != x || this.getY() != y)
		{
			mxWindow.prototype.setLocation.apply(this, arguments);
		}

		// Clamp size only if the window is still larger than the viewport
		if (resizable && !this.minimized)
		{
			var nw = Math.min(w, iw);
			var nh = Math.min(h, ih);

			if (nw != w || nh != h)
			{
				this.setSize(nw, nh);
			}
		}
	};
	
	var resizeListener = mxUtils.bind(this, function()
	{
		// A destroyed window has no div (see below)
		if (dialog.window.div == null)
		{
			mxEvent.removeListener(window, 'resize', resizeListener);

			return;
		}

		var x = dialog.window.getX();
		var y = dialog.window.getY();

		dialog.window.setLocation(x, y);
	});

	mxEvent.addListener(window, 'resize', resizeListener);

	// Also removes the listener if the window is destroyed directly with
	// mxWindow.destroy instead of dialog.destroy (eg. the windows that a
	// switch of the theme destroys): it would otherwise read the position
	// of the destroyed window on each resize event of the browser window
	// and throw (null is not an object (evaluating 'this.div.style'))
	dialog.window.addListener(mxEvent.DESTROY, function()
	{
		mxEvent.removeListener(window, 'resize', resizeListener);
	});

	dialog.destroy = function()
	{
		mxEvent.removeListener(window, 'resize', resizeListener);
		dialog.window.destroy();

		if (destroy != null)
		{
			destroy();
		}
	}
};

/**
 * Class: ChangeGridColor
 *
 * Undoable change to grid color.
 */
function ChangeGridColor(ui, color)
{
	this.ui = ui;
	this.color = color;
};

/**
 * Executes selection of a new page.
 */
ChangeGridColor.prototype.execute = function()
{
	var temp = this.ui.editor.graph.view.gridColor;
	this.ui.setGridColor(this.color);
	this.color = temp;
};

/**
 * Change types
 */
function ChangePageSetup(ui, color, image, format, pageScale)
{
	this.ui = ui;
	this.color = color;
	this.previousColor = color;
	this.image = image;
	this.previousImage = image;
	this.format = format;
	this.previousFormat = format;
	this.pageScale = pageScale;
	this.previousPageScale = pageScale;
	
	// Needed since null are valid values for color and image
	this.ignoreColor = false;
	this.ignoreImage = false;
}

/**
 * Implementation of the undoable page rename.
 */
ChangePageSetup.prototype.execute = function()
{
	var graph = this.ui.editor.graph;
	
	if (!this.ignoreColor)
	{
		this.color = this.previousColor;
		var tmp = graph.background;
		this.ui.setBackgroundColor(this.previousColor);
		this.previousColor = tmp;
	}
	
	if (!this.ignoreImage)
	{
		this.image = this.previousImage;
		var tmp = graph.backgroundImage;
		var img = this.previousImage;

		if (img != null && Graph.isPageLink(img.src))
		{
			img = this.ui.createImageForPageLink(img.src, this.ui.currentPage);
		}

		this.ui.setBackgroundImage(img);
		this.previousImage = tmp;
	}
	
	if (this.previousFormat != null)
	{
		this.format = this.previousFormat;
		var tmp = graph.pageFormat;
		
		if (this.previousFormat.width != tmp.width ||
			this.previousFormat.height != tmp.height)
		{
			this.ui.setPageFormat(this.previousFormat);
			this.previousFormat = tmp;
		}
	}

    if (this.foldingEnabled != null && this.foldingEnabled != this.ui.editor.graph.foldingEnabled)
    {
    	this.ui.setFoldingEnabled(this.foldingEnabled);
        this.foldingEnabled = !this.foldingEnabled;
    }

    if (this.previousPageScale != null)
    {
	    var currentPageScale = this.ui.editor.graph.pageScale;
	    
	    if (this.previousPageScale != currentPageScale)
	    {
	    	this.ui.setPageScale(this.previousPageScale);
	        this.previousPageScale = currentPageScale;
	    }
    }

	// Optional measure scale (see Graph.measureScale), swapped for undo
	if (this.measureScale != null && this.measureScale != graph.measureScale)
	{
		var tmp = graph.measureScale;
		this.ui.setMeasureScale(this.measureScale);
		this.measureScale = tmp;
	}

	// Optional gradient of the page background as {color, direction}, where
	// a null color removes the gradient (see Graph.backgroundGradient)
	if (this.gradient != null)
	{
		var tmp = {color: graph.backgroundGradient,
			direction: graph.backgroundGradientDirection};
		this.ui.setBackgroundGradient(this.gradient.color, this.gradient.direction);
		this.gradient = tmp;
	}
};

/**
 * Loads the stylesheet for this graph.
 */
EditorUi.prototype.setBackgroundColor = function(value)
{
	this.editor.graph.background = value;
	this.editor.graph.view.validateBackground();

	this.fireEvent(new mxEventObject('backgroundColorChanged'));
};

/**
 * Loads the stylesheet for this graph.
 */
EditorUi.prototype.setFoldingEnabled = function(value)
{
	this.editor.graph.foldingEnabled = value;
	this.editor.graph.view.revalidate();
	
	this.fireEvent(new mxEventObject('foldingEnabledChanged'));
};

/**
 * Loads the stylesheet for this graph.
 */
EditorUi.prototype.setPageFormat = function(value, ignorePageVisible)
{
	ignorePageVisible = (ignorePageVisible != null) ? ignorePageVisible : urlParams['sketch'] == '1';
	this.editor.graph.pageFormat = value;
	
	if (!ignorePageVisible)
	{
		if (!this.editor.graph.pageVisible)
		{
			this.actions.get('pageView').funct();
		}
		else
		{
			this.editor.graph.view.validateBackground();
			this.editor.graph.sizeDidChange();
		}
	}

	this.fireEvent(new mxEventObject('pageFormatChanged'));
};

/**
 * Loads the stylesheet for this graph.
 */
EditorUi.prototype.setPageScale = function(value)
{
	this.editor.graph.pageScale = value;
	
	if (!this.editor.graph.pageVisible)
	{
		this.actions.get('pageView').funct();
	}
	else
	{
		this.editor.graph.view.validateBackground();
		this.editor.graph.sizeDidChange();
	}

	this.fireEvent(new mxEventObject('pageScaleChanged'));
};

/**
 * Sets the gradient of the page background (see Graph.setBackgroundGradient).
 */
EditorUi.prototype.setBackgroundGradient = function(color, direction)
{
	this.editor.graph.setBackgroundGradient(color, direction);
	this.editor.graph.view.validateBackground();

	this.fireEvent(new mxEventObject('backgroundGradientChanged'));
};

/**
 * Sets the measure scale of the graph (see Graph.measureScale) and updates
 * the labels with measure placeholders.
 */
EditorUi.prototype.setMeasureScale = function(value)
{
	var graph = this.editor.graph;
	graph.setMeasureScale(value);
	graph.refresh();

	this.fireEvent(new mxEventObject('measureScaleChanged'));
};

/**
 * Loads the stylesheet for this graph.
 */
EditorUi.prototype.setGridColor = function(value, darkMode)
{
	darkMode = (darkMode != null) ? darkMode : Editor.isDarkMode();
	var graph = this.editor.graph;

	if (darkMode)
	{
		graph.view.defaultDarkGridColor = value;
	}
	else
	{
		graph.view.defaultGridColor = value;
	}

	graph.view.gridColor = 'light-dark(' +
		graph.view.defaultGridColor + ', ' +
		graph.view.defaultDarkGridColor + ')';
	graph.view.validateBackground();
	this.fireEvent(new mxEventObject('gridColorChanged'));
};

/**
 * Updates the states of the given undo/redo items.
 */
EditorUi.prototype.addUndoListener = function()
{
	var undoMgr = this.editor.undoManager;
	
    var undoListener = mxUtils.bind(this, function()
    {
		this.updateActionStates();
    });

    undoMgr.addListener(mxEvent.ADD, undoListener);
    undoMgr.addListener(mxEvent.UNDO, undoListener);
    undoMgr.addListener(mxEvent.REDO, undoListener);
    undoMgr.addListener(mxEvent.CLEAR, undoListener);
	
	// Overrides cell editor to update action states
	var cellEditorStartEditing = this.editor.graph.cellEditor.startEditing;
	
	this.editor.graph.cellEditor.startEditing = function()
	{
		cellEditorStartEditing.apply(this, arguments);
		undoListener();
	};
	
	var cellEditorStopEditing = this.editor.graph.cellEditor.stopEditing;
	
	this.editor.graph.cellEditor.stopEditing = function(cell, trigger)
	{
		cellEditorStopEditing.apply(this, arguments);
		undoListener();
	};
	
	// Updates the button states once
    undoListener();
};

/**
* Updates the states of the given toolbar items based on the selection.
*/
EditorUi.prototype.updateActionStates = function()
{
	var graph = this.editor.graph;
	var ss = this.getSelectionState();
    var unlocked = graph.isEnabled() && !graph.isCellLocked(graph.getDefaultParent());
	var editable = !this.editor.chromeless || this.editor.editable;

	// Updates action states
	var actions = ['cut', 'copy', 'bold', 'italic', 'underline', 'delete', 'duplicate',
	               'editStyle', 'editTooltip', 'editLink', 'backgroundColor', 'borderColor',
	               'edit', 'toFront', 'toBack', 'solid', 'dashed', 'pasteSize',
	               'dotted', 'fillColor', 'gradientColor', 'shadow', 'fontColor',
	               'formattedText', 'rounded', 'toggleRounded', 'strokeColor',
				   'sharp', 'snapToGrid'];
	
	for (var i = 0; i < actions.length; i++)
	{
		this.actions.get(actions[i]).setEnabled(ss.cells.length > 0);
	}

	// Not for a selection that starts while the graph is disabled (eg. a
	// locked diagram, jgraph/drawio#5865)
	this.actions.get('delete').setEnabled(ss.cells.length > 0 && graph.isEnabled());
	this.actions.get('grid').setEnabled(editable);
	this.actions.get('undo').setEnabled(this.canUndo() && editable);
	this.actions.get('redo').setEnabled(this.canRedo() && editable);
	this.actions.get('swap').setEnabled(ss.cells.length == 2 && ss.vertices.length == 2);
	this.actions.get('pasteSize').setEnabled(this.copiedSize != null && ss.vertices.length > 0);
	this.actions.get('pasteData').setEnabled(this.copiedValue != null && ss.cells.length > 0);
	this.actions.get('setAsDefaultStyle').setEnabled(graph.getSelectionCount() == 1);
	this.actions.get('lockUnlock').setEnabled(!graph.isSelectionEmpty());
	this.actions.get('bringForward').setEnabled(ss.cells.length == 1);
	this.actions.get('sendBackward').setEnabled(ss.cells.length == 1);
	var alignDistributeActions = ['alignCellsLeft', 'alignCellsCenter', 'alignCellsRight',
		'alignCellsTop', 'alignCellsMiddle', 'alignCellsBottom',
		'distributeHorizontal', 'distributeVertical'];
	for (var ai = 0; ai < alignDistributeActions.length; ai++)
	{
		this.actions.get(alignDistributeActions[ai]).setEnabled(ss.unlocked && ss.vertices.length > 1);
	}
	this.actions.get('rotation').setEnabled(ss.vertices.length == 1);
	this.actions.get('wordWrap').setEnabled(ss.vertices.length == 1);
	this.actions.get('autosize').setEnabled(ss.vertices.length > 0);
	this.actions.get('copySize').setEnabled(ss.vertices.length == 1);
	this.actions.get('clearWaypoints').setEnabled(ss.connections);
	this.actions.get('clearAnchors').setEnabled(ss.connections);
	var edgeLabels = ss.connections;

	for (var i = 0; i < ss.vertices.length && !edgeLabels; i++)
	{
		edgeLabels = graph.isEdgeLabelCell(ss.vertices[i]);
	}

	this.actions.get('resetLabelPositions').setEnabled(edgeLabels);
	var ownLabelStyles = false;

	for (var i = 0; i < ss.vertices.length && !ownLabelStyles; i++)
	{
		ownLabelStyles = graph.isEdgeLabelCell(ss.vertices[i]) &&
			!graph.isLabelStyleInherited(ss.vertices[i]);
	}

	this.actions.get('matchConnector').setEnabled(graph.isEnabled() && ownLabelStyles);
	this.actions.get('curved').setEnabled(ss.edges.length > 0);
	this.actions.get('turn').setEnabled(ss.cells.length > 0);
	this.actions.get('group').setEnabled((ss.cells.length > 1 ||
		(ss.vertices.length == 1 && graph.model.getChildCount(ss.cells[0]) == 0 &&
		!graph.isContainer(ss.vertices[0]))));
	this.actions.get('ungroup').setEnabled(!ss.row && !ss.cell && !ss.table &&
		ss.vertices.length > 0 && (graph.isContainer(ss.vertices[0]) ||
		graph.getModel().getChildCount(ss.vertices[0]) > 0));
   	this.actions.get('removeFromGroup').setEnabled(ss.cells.length == 1 &&
   		graph.getModel().isVertex(graph.getModel().getParent(ss.cells[0])));
	this.actions.get('collapsible').setEnabled(ss.vertices.length == 1 &&
		(graph.model.getChildCount(ss.vertices[0]) > 0 ||
		graph.isContainer(ss.vertices[0])));
		this.actions.get('exitGroup').setEnabled(graph.view.currentRoot != null);
	this.actions.get('home').setEnabled(graph.view.currentRoot != null);
	this.actions.get('enterGroup').setEnabled(ss.cells.length == 1 &&
		graph.isValidRoot(ss.cells[0]));
	// Copies the data of the diagram without a selection
	this.actions.get('copyData').setEnabled(ss.cells.length == 1 || graph.isSelectionEmpty());
	this.actions.get('copyAsText').setEnabled(ss.cells.length == 1);
	// Edit Link writes to every editable cell in the selection, like
	// Edit Style — same URL or custom action on a group of shapes.
	this.actions.get('editLink').setEnabled(ss.cells.length > 0);
	this.actions.get('editStyle').setEnabled(ss.cells.length > 0);
	this.actions.get('editTooltip').setEnabled(ss.cells.length == 1);
	this.actions.get('editNote').setEnabled(ss.cells.length == 1);
	this.actions.get('openLink').setEnabled(ss.cells.length == 1 &&
		graph.getLinkForCell(ss.cells[0]) != null);
	this.actions.get('guides').setEnabled(graph.isEnabled());
    this.actions.get('selectVertices').setEnabled(unlocked);
    this.actions.get('selectEdges').setEnabled(unlocked);
    this.actions.get('selectAll').setEnabled(unlocked);
    this.actions.get('selectNone').setEnabled(unlocked);
	
	var foldable = false;

	for (var i = 0; i < ss.vertices.length; i++)
	{
		if (graph.isCellFoldable(ss.vertices[i]))
		{
			foldable = true;
			break;
		}
	}

	this.actions.get('expand').setEnabled(foldable);
	this.actions.get('collapse').setEnabled(foldable);

	// Updates menu states
    this.menus.get('navigation').setEnabled(ss.cells.length > 0 ||
		graph.view.currentRoot != null);
    this.menus.get('layout').setEnabled(unlocked);
    this.menus.get('insert').setEnabled(unlocked);
    this.menus.get('direction').setEnabled(ss.unlocked &&
		ss.vertices.length == 1);
    this.menus.get('distribute').setEnabled(ss.unlocked &&
		ss.vertices.length > 1);
    this.menus.get('align').setEnabled(ss.unlocked &&
		ss.cells.length > 0);

    this.updatePasteActionStates();
};

EditorUi.prototype.zeroOffset = new mxPoint(0, 0);

/**
 * 
 */
EditorUi.prototype.getDiagramContainerOffset = function()
{
	return this.zeroOffset;
};

/**
 * Refreshes the viewport.
 */
EditorUi.prototype.refresh = function(sizeDidChange)
{
	var sw = this.sidebarContainer.style.width;
	var fw = this.formatContainer.style.width;

	this.sidebarContainer.style.width = this.hsplitPosition + 'px';
	this.formatContainer.style.width = (this.format != null &&
		this.formatWidth > 0) ? '' : '0';
	
	if (sizeDidChange ||
		sw != this.sidebarContainer.style.width ||
		fw != this.formatContainer.style.width)
	{
		this.editor.graph.sizeDidChange();
	}
};

/**
 * Creates the required containers.
 */
EditorUi.prototype.createTabContainer = function()
{
	return null;
};

/**
 * Creates the required containers.
 */
EditorUi.prototype.createDivs = function()
{
	this.menubarContainer = this.createDiv('geMenubarContainer');
	this.toolbarContainer = this.createDiv('geToolbarContainer');
	this.sidebarContainer = this.createDiv('geSidebarContainer');
	this.formatContainer = this.createDiv('geSidebarContainer geFormatContainer');
	this.diagramContainer = this.createDiv('geDiagramContainer');
	this.hsplit = this.createDiv('geHsplit');

	if (!this.editor.chromeless)
	{
		this.tabContainer = this.createTabContainer();
	}
};

/**
 * Hook for sidebar footer container. This implementation returns null.
 */
EditorUi.prototype.createSidebarContainer = function()
{
	var div = document.createElement('div');
	div.className = 'geSidebarContainer';

	return div;
};

/**
 * Creates the required containers.
 */
EditorUi.prototype.createUi = function()
{
	// Creates menubar
	this.statusContainer = this.createStatusContainer();

	// Exists before the first announcement so that it is announced (see announce)
	this.liveRegion = document.createElement('div');
	this.liveRegion.className = 'geLiveRegion';
	this.liveRegion.setAttribute('role', 'status');

	// Hidden inline as well as by .geLiveRegion: without that rule (eg. an
	// older cached grapheditor.css) the region is an item of the .geEditor
	// grid and each announcement moves the diagram (jgraph/drawio#5904)
	this.liveRegion.style.cssText = 'position:absolute;width:1px;height:1px;' +
		'overflow:hidden;clip-path:inset(50%);white-space:nowrap;';
	this.container.appendChild(this.liveRegion);

	this.menubar = (this.editor.chromeless) ? null : this.menus.createMenubar(this.createDiv('geMenubar'));
	
	if (this.menubar != null)
	{
		this.menubarContainer.appendChild(this.menubar.container);
	}
	
	// Adds status bar in menubar
	if (this.menubar != null)
	{
		// Connects the status bar to the editor status
		this.editor.addListener('statusChanged', mxUtils.bind(this, function()
		{
			this.setStatusText(this.editor.getStatus());
		}));
	
		this.setStatusText(this.editor.getStatus());
		this.menubar.container.appendChild(this.statusContainer);
		
		// Inserts into DOM
		this.container.appendChild(this.menubarContainer);
	}

	// Creates the sidebar
	this.sidebar = (this.editor.chromeless) ? null : this.createSidebar(this.sidebarContainer);
	
	if (this.sidebar != null)
	{
		this.container.appendChild(this.sidebarContainer);
	}
	
	// Creates the format sidebar
	this.format = (this.editor.chromeless) ?
		null : this.createFormat(this.formatContainer);

	if (this.format != null)
	{
		this.container.appendChild(this.formatContainer);
	}
	
	this.container.appendChild(this.diagramContainer);

	if (this.container != null && this.tabContainer != null)
	{
		this.container.appendChild(this.tabContainer);
	}

	// Creates toolbar
	this.toolbar = (this.editor.chromeless) ? null : this.createToolbar(this.createDiv('geToolbar'));
	
	if (this.toolbar != null)
	{
		this.toolbarContainer.appendChild(this.toolbar.container);
		this.container.appendChild(this.toolbarContainer);
	}

	// HSplit
	if (this.sidebar != null)
	{
		this.container.appendChild(this.hsplit);
		
		this.addSplitHandler(this.hsplit, true, 0, mxUtils.bind(this, function(value)
		{
			this.hsplitPosition = value;
			this.refresh();
			this.fireEvent(new mxEventObject('sidebarWidthChanged'));
		}));
	}
};

/**
 * Creates a new toolbar for the given container.
 */
EditorUi.prototype.createStatusContainer = function()
{
	var container = document.createElement('a');
	container.className = 'geStatus';

	// Handles data-action attribute
	mxEvent.addListener(container, 'click', mxUtils.bind(this, function(evt)
	{
		var elt = mxEvent.getSource(evt);

		if (elt != container)
		{
			// Null if the target was removed from the status
			while (elt != null && elt.parentNode != container)
			{
				elt = elt.parentNode;
			}
		}

		if (elt != null && elt.nodeName != 'A')
		{
			var name = elt.getAttribute('data-action');

			// Make generic
			if (name == 'statusFunction' && this.editor.statusFunction != null)
			{
				this.editor.statusFunction();
			}
			else if (name != null)
			{
				var action = this.actions.get(name);

				if (action != null)
				{
					action.funct();
				}
			}
			else
			{
				var title = elt.getAttribute('data-title');
				var msg = elt.getAttribute('data-message');

				if (title != null && msg != null)
				{
					this.showError(title, msg);
				}
				else
				{
					var link = elt.getAttribute('data-link');

					if (link != null)
					{
						this.editor.graph.openLink(link);
					}
				}
			}

			mxEvent.consume(evt);
		}
	}));

	// Enter and Space click the messages with an action (see setStatusText)
	// and a click with the mouse keeps the focus where it is
	mxEvent.addListener(container, 'keydown', function(evt)
	{
		var elt = mxEvent.getSource(evt);

		if (elt.parentNode == container && elt.getAttribute('role') == 'button' &&
			(evt.keyCode == 13 /* Enter */ || evt.keyCode == 32 /* Space */) &&
			!mxEvent.isAltDown(evt) && !mxEvent.isControlDown(evt) &&
			!mxEvent.isMetaDown(evt))
		{
			Editor.clickWithKeyboard(elt, evt);
			mxEvent.consume(evt);
		}
	});

	mxEvent.preventDefault(container);

	return container;
};

/**
 * Sets the given HTML as the status. The nodes of the status that are
 * unchanged are kept: the status is set again with the same content, eg. by
 * the polling of browser files after every mouse move, key press and focus
 * of the window, and a new node under the pointer between mousedown and
 * mouseup loses the click in all browsers (the first click on the eye or
 * the lock in Safari, where a pointer move or the focus of the window comes
 * with that click).
 */
EditorUi.prototype.setStatusText = function(value)
{
	// The status is parsed in a detached element of the same type
	var parsed = document.createElement(this.statusContainer.nodeName);
	parsed.innerHTML = Graph.sanitizeHtml(value);

	// Wraps simple status messages in a div for styling
	if (parsed.getElementsByTagName('div').length == 0 &&
		value != null && value.length > 0)
	{
		parsed.innerHTML = '';
		parsed.appendChild(this.createStatusDiv(value));
	}

	// Messages with an action, an error or a link are buttons for the keyboard
	for (var i = 0; i < parsed.children.length; i++)
	{
		var child = parsed.children[i];

		if (child.nodeName != 'A' && (child.getAttribute('data-action') != null ||
			child.getAttribute('data-message') != null ||
			child.getAttribute('data-link') != null))
		{
			child.setAttribute('role', 'button');
			child.setAttribute('tabindex', '0');
		}
	}

	// Only new nodes are faded in (data-effect attribute)
	var spans = parsed.querySelectorAll('[data-effect="fade"]');
	var current = Array.prototype.slice.call(this.statusContainer.childNodes);
	var nodes = [];
	var next = 0;

	// Uses the current node for each equal new node in the same order, so
	// the kept nodes are never moved, eg. a message added before an icon
	for (var i = 0; i < parsed.childNodes.length; i++)
	{
		var node = parsed.childNodes[i];

		for (var j = next; j < current.length; j++)
		{
			if (current[j].isEqualNode(node))
			{
				node = current[j];
				next = j + 1;
				break;
			}
		}

		nodes.push(node);
	}

	for (var i = 0; i < current.length; i++)
	{
		if (mxUtils.indexOf(nodes, current[i]) < 0)
		{
			this.statusContainer.removeChild(current[i]);
		}
	}

	// Inserts the new nodes between the kept nodes
	for (var i = 0; i < nodes.length; i++)
	{
		if (nodes[i].parentNode != this.statusContainer)
		{
			this.statusContainer.insertBefore(nodes[i],
				this.statusContainer.childNodes[i] || null);
		}
	}

	this.updateStatusAction();
	this.announce(this.statusContainer.textContent);

	if (spans != null)
	{
		for (var i = 0; i < spans.length; i++)
		{
			if (!this.statusContainer.contains(spans[i]))
			{
				continue;
			}

			(function(temp)
			{
				mxUtils.setOpacity(temp, 0);
				mxUtils.setPrefixedStyle(temp.style, 'transform', 'scaleX(0)');
				mxUtils.setPrefixedStyle(temp.style, 'transition', 'all 0.2s ease');
				
				window.setTimeout(mxUtils.bind(this, function()
				{
					mxUtils.setOpacity(temp, 100);
					mxUtils.setPrefixedStyle(temp.style, 'transform', 'scaleX(1)');
					mxUtils.setPrefixedStyle(temp.style, 'transition', 'all 1s ease');
					
					window.setTimeout(mxUtils.bind(this, function()
					{
						mxUtils.setPrefixedStyle(temp.style, 'transform', 'scaleX(0)');
						mxUtils.setOpacity(temp, 0);
		
						window.setTimeout(mxUtils.bind(this, function()
						{
							if (temp.parentNode != null)
							{
								temp.parentNode.removeChild(temp);
							}
						}), 1000);
					}), Editor.updateStatusInterval / 2);
				}), 0);
			})(spans[i]);
		}
	}		
};

/**
 * Adds the geStatusAction class to the status container if it contains an
 * enabled action, which dims the status while it is pressed. A :has()
 * selector for this made the browser restyle large parts of the page after
 * every change of the DOM, eg. for every repaint while moving cells.
 * Uses chained :not() because a selector list inside :not() throws in
 * older browsers (Chrome before 88, Safari before 9).
 */
EditorUi.prototype.updateStatusAction = function()
{
	this.statusContainer.classList.toggle('geStatusAction',
		this.statusContainer.querySelector('div[data-action]' +
			':not(.mxDisabled):not([disabled])') != null);
};

/**
 * Announces the given text to screen readers, eg. a new status like "All
 * changes saved", unless it was announced last and repeat is not true. The
 * text is not shown.
 */
EditorUi.prototype.announce = function(text, repeat)
{
	text = (text != null) ? mxUtils.trim(text) : '';

	if (this.liveRegion != null && (repeat || text != this.lastAnnouncement))
	{
		this.lastAnnouncement = text;

		if (this.liveRegion.textContent == text)
		{
			// Live regions only announce changes of their text
			this.liveRegion.textContent = '';

			window.setTimeout(mxUtils.bind(this, function()
			{
				// The UI may have been destroyed in the meantime
				if (this.liveRegion != null && this.lastAnnouncement == text)
				{
					this.liveRegion.textContent = text;
				}
			}), 100);
		}
		else
		{
			this.liveRegion.textContent = text;
		}
	}
};

/**
 * Describes the diagram and the selection for screen readers. The diagram
 * is an application with its own keys, which screen readers pass on, and
 * is named after the diagram and its number of cells when it gets the focus
 * (see getDiagramDescription). Changes of the selection are announced (see
 * Graph.getSelectionDescription) and the handles of the selection, which
 * are for the mouse, are hidden from screen readers.
 */
EditorUi.prototype.installScreenReaderSupport = function()
{
	var graph = this.editor.graph;
	var container = graph.container;
	var thread = null;

	// Diagrams that are only shown, eg. in the lightbox, are figures that
	// screen readers read like the page, with a text outline, named after
	// the text alternative of the author if there is one, which is also the
	// first text in the figure (see Graph.setAltTextCaption). The diagram of
	// the editor is described by that text.
	var figure = this.editor.chromeless && !this.editor.editable;

	var updateName = mxUtils.bind(this, function()
	{
		var alt = this.getDiagramAltText();
		container.setAttribute('aria-roledescription', mxResources.get('diagram'));

		if (figure)
		{
			container.setAttribute('aria-label', (alt != null) ? alt : this.getDiagramDescription());
			graph.setAltTextCaption(alt);
		}
		else
		{
			container.setAttribute('aria-label', this.getDiagramDescription());

			if (alt != null)
			{
				container.setAttribute('aria-description', alt);
			}
			else
			{
				container.removeAttribute('aria-description');
			}
		}
	});

	container.setAttribute('role', (figure) ? 'figure' : 'application');
	graph.view.getOverlayPane().setAttribute('aria-hidden', 'true');
	graph.view.getDecoratorPane().setAttribute('aria-hidden', 'true');

	// Counts the cells only when the diagram gets the focus after a change,
	// or after each change of a figure, which has no focus to wait for
	graph.getModel().addListener(mxEvent.CHANGE, mxUtils.bind(this, function()
	{
		this.cellCounts = null;

		if (figure)
		{
			updateName();
		}
	}));

	mxEvent.addListener(container, 'focus', updateName);

	if (figure)
	{
		graph.addTextOutlineButton();
	}

	graph.getSelectionModel().addListener(mxEvent.CHANGE, mxUtils.bind(this, function()
	{
		window.clearTimeout(thread);

		// Announces the selection once after all changes of an event, an
		// empty selection only in the diagram, eg. not after a page change,
		// and not in trees, whose items say it, eg. in the text outline
		thread = window.setTimeout(mxUtils.bind(this, function()
		{
			var focused = document.activeElement;

			if ((focused == null || focused.getAttribute == null ||
				focused.getAttribute('role') != 'treeitem') &&
				(!graph.isSelectionEmpty() || focused == container ||
				(this.typingShim != null && focused == this.typingShim)))
			{
				// Says the same description again for another selection,
				// eg. the next rectangle without a label
				this.announce(graph.getSelectionDescription(), true);
			}
		}), 0);
	}));
};

/**
 * Name of the diagram for screen readers instead of the name of its file, eg.
 * the title of the viewer of a lightbox. Default is null.
 */
EditorUi.prototype.diagramName = null;

/**
 * Returns the name of the diagram for screen readers.
 */
EditorUi.prototype.getDiagramName = function()
{
	return (this.diagramName != null) ? this.diagramName : this.editor.getOrCreateFilename();
};

/**
 * Returns the text alternative that the author gave the diagram, which names
 * diagrams that are only shown (see installScreenReaderSupport), or null.
 */
EditorUi.prototype.getDiagramAltText = function()
{
	return null;
};

/**
 * Returns the number of shapes and connectors of the diagram as {vertices,
 * edges}. The numbers are kept until the model changes (see
 * installScreenReaderSupport).
 */
EditorUi.prototype.getCellCounts = function()
{
	if (this.cellCounts == null)
	{
		this.cellCounts = this.editor.graph.getCellCounts();
	}

	return this.cellCounts;
};

/**
 * Returns the name of the diagram and its number of shapes and connectors
 * for screen readers.
 */
EditorUi.prototype.getDiagramDescription = function()
{
	return this.editor.graph.getDiagramDescription(this.getDiagramName(), this.getCellCounts());
};

/**
 * Returns the detailed description of the selection for screen readers: all
 * about a selected cell (see Graph.getCellDescription), the names of the
 * selected cells, or the diagram if nothing is selected.
 */
EditorUi.prototype.getSelectionDetails = function()
{
	var graph = this.editor.graph;
	var cells = graph.getSelectionCells();

	if (cells.length == 0)
	{
		return this.getDiagramDescription() + '. ' + mxResources.get('nothingIsSelected');
	}
	else if (cells.length == 1)
	{
		return graph.getCellDescription(cells[0], true);
	}
	else
	{
		return graph.getSelectionDescription() + ': ' + graph.joinCellNames(cells, 20);
	}
};

/**
 * Sets the current status to an empty string.
 */
EditorUi.prototype.clearStatus = function()
{
	this.updateStatus(mxUtils.bind(this, function()
	{
		this.editor.setStatus('');
	}));
};

/**
 * Executes the given function to update the status and stores
 * the function as the last update status function.
 */
EditorUi.prototype.updateStatus = function(fn)
{
	if (fn != null)
	{
		fn();
	}
	
	this.lastStatusUpdate = fn;
};

/**
 * Executes the last update status function.
 */
EditorUi.prototype.updateStatusAgain = function()
{
	if (this.lastStatusUpdate != null)
	{
		this.lastStatusUpdate();
	}
};

/**
 * Builds the open panels again after a change of the language without a
 * reload (languageChanged), as panels write their texts when they are built:
 * here the inline toolbar, whose buttons get their titles when it is
 * created, and the name of the typing shim. The Format panel and the sidebar
 * listen to the event themselves and the tool windows are destroyed
 * (destroyWindows); this is the one place for the other panels, which
 * subclasses add by overriding it.
 */
EditorUi.prototype.rebuildPanels = function()
{
	if (this.inlineToolbar != null)
	{
		var suspended = this.inlineToolbar.suspended;
		this.inlineToolbar.destroy();
		this.inlineToolbar = this.createInlineToolbar();

		// Eg. while the shape picker is shown (see showShapePicker)
		if (suspended)
		{
			this.inlineToolbar.suspended = true;
		}

		this.inlineToolbar.updateSelection();
	}

	if (this.typingShim != null)
	{
		this.typingShim.setAttribute('aria-label', mxResources.get('editText'));
	}
};

/**
 * Creates a new toolbar for the given container.
 */
EditorUi.prototype.createStatusDiv = function(value)
{
	var div = document.createElement('div');
	div.className = 'geStatusDiv';
	div.setAttribute('title', value);
	div.innerText = value;
	
	return div;
};

/**
 * Creates a new toolbar for the given container.
 */
EditorUi.prototype.createToolbar = function(container)
{
	return new Toolbar(this, container);
};

/**
 * Creates a new sidebar for the given container.
 */
EditorUi.prototype.createSidebar = function(container)
{
	return new Sidebar(this, container);
};

/**
 * Creates a new sidebar for the given container.
 */
EditorUi.prototype.createFormat = function(container)
{
	return new Format(this, container);
};

/**
 * Returns the persisted collapsed sections state for the format panel.
 */
EditorUi.prototype.getCollapsedSections = function()
{
	return {};
};

/**
 * Creates the actual toolbar for the toolbar container.
 */
EditorUi.prototype.createDiv = function(classname)
{
	var elt = document.createElement('div');
	elt.className = classname;
	
	return elt;
};

/**
 * Adds a handler for dragging and clicking the given split element. The new
 * size is passed to onChange.
 */
EditorUi.prototype.addSplitHandler = function(elt, horizontal, dx, onChange)
{
	var start = null;
	var initial = null;
	var ignoreClick = true;
	var last = null;

	// Disables built-in pan and zoom in IE10 and later
	if (mxClient.IS_POINTER)
	{
		elt.style.touchAction = 'none';
	}
	
	var getValue = mxUtils.bind(this, function()
	{
		var result = parseInt(((horizontal) ?
			elt.offsetLeft : elt.offsetTop));
		
		// Takes into account hidden footer
		if (!horizontal)
		{
			result = result + dx;
		}
		
		return result;
	});

	function moveHandler(evt)
	{
		if (start != null)
		{
			var pt = new mxPoint(mxEvent.getClientX(evt), mxEvent.getClientY(evt));
			onChange(Math.max(0, initial + ((horizontal) ? (pt.x - start.x) : (start.y - pt.y)) - dx));
			mxEvent.consume(evt);
			
			if (initial != getValue())
			{
				ignoreClick = true;
				last = null;
			}
		}
	};
	
	function dropHandler(evt)
	{
		moveHandler(evt);
		initial = null;
		start = null;
	};
	
	mxEvent.addGestureListeners(elt, function(evt)
	{
		start = new mxPoint(mxEvent.getClientX(evt), mxEvent.getClientY(evt));
		initial = getValue();
		ignoreClick = false;
		mxEvent.consume(evt);
	});
	
	mxEvent.addListener(elt, 'click', mxUtils.bind(this, function(evt)
	{
		if (!ignoreClick && this.hsplitClickEnabled)
		{
			var next = (last != null) ? last - dx : 0;
			last = getValue();
			onChange(next);
			mxEvent.consume(evt);
		}
	}));

	mxEvent.addGestureListeners(document, null, moveHandler, dropHandler);
	
	this.destroyFunctions.push(function()
	{
		mxEvent.removeGestureListeners(document, null, moveHandler, dropHandler);
	});	
};

/**
 * Hook for the layout of the given FilenameDialog, called at the end of its
 * constructor with the arguments of the constructor. This implementation
 * does nothing.
 */
EditorUi.prototype.installPromptLayout = function(dlg, args) { };

/**
 * Hook for the layout of the given message of the given kind (error for an
 * ErrorDialog, confirm for a ConfirmDialog, or a kind of a message of the app),
 * called at the end of its constructor with the arguments of the constructor.
 * This implementation does nothing.
 */
EditorUi.prototype.installMessageLayout = function(dlg, kind, args) { };

/**
 * Shows a dialog for entering a value with the given title and default
 * value. The value is passed to fn as text if asText is true, otherwise as a
 * number.
 */
EditorUi.prototype.prompt = function(title, defaultValue, fn, asText)
{
	var dlg = new FilenameDialog(this, defaultValue,
		mxResources.get('apply'), function(newValue)
	{
		fn((asText) ? newValue : parseFloat(newValue));
	}, title);

	this.showDialog(dlg.container, 300, 80, true, true);
	dlg.init();
};

/**
 * Shows the message of the given error or response in an error dialog with
 * the given title. If there is no error and no title, fn is invoked
 * directly. If invokeFnOnClose is true, fn is also invoked when the dialog
 * is closed.
 */
EditorUi.prototype.handleError = function(resp, title, fn, invokeFnOnClose, notFoundMessage)
{
	var e = (resp != null && resp.error != null) ? resp.error : resp;

	if (e != null || title != null)
	{
		var msg = mxUtils.htmlEntities(mxResources.get('unknownError'));
		var btn = mxResources.get('ok');
		title = (title != null) ? title : mxResources.get('error');
		
		if (e != null && e.message != null)
		{
			msg = mxUtils.htmlEntities(e.message);
		}

		this.showError(title, msg, btn, fn, null, null, null, null, null,
			null, null, null, (invokeFnOnClose) ? fn : null);
	}
	else if (fn != null)
	{
		fn();
	}
};

/**
 * Shows an error dialog with the given title, message and buttons. The
 * default width is 340 and the height fits the message unless h is given.
 */
EditorUi.prototype.showError = function(title, msg, btn, fn, retry, btn2, fn2, btn3, fn3, w, h, hide, onClose)
{
	var dlg = new ErrorDialog(this, title, msg, btn || mxResources.get('ok'),
		fn, retry, btn2, fn2, hide, btn3, fn3);
	// Auto-height (null) so the dialog fits the wrapped message; the content's
	// max-height/overflow still caps very long messages at the viewport.
	this.showDialog(dlg.container, w || 340, h, true, false, onClose);

	// Auto-height fits the content exactly, which leaves the message area's
	// overflow:auto a sub-pixel short and shows a spurious scrollbar. Nudge the
	// dialog slightly taller so the flex message area has breathing room (no-op
	// when the caller passed an explicit height or the message has the
	// layout of its theme, which sizes it, see installMessageLayout).
	if (h == null && dlg.messageLayout == null && this.dialog != null &&
		this.dialog.container != null)
	{
		this.dialog.container.style.height = (this.dialog.container.offsetHeight + 16) + 'px';
	}

	dlg.init();
};

/**
 * Returns true if the given helper of the keyboard and the history is on
 * (Classic and Simple; the theme Fusion has its own, see the override in
 * diagramly/EditorUi.js): undoToast (deleting shapes and pages shows a toast
 * with Undo, see UndoToast.js), disabledReasons (disabled menu items,
 * toolbar buttons and controls of the format panel say why in their
 * tooltip and description, see getDisabledReason), dialogFocus (dialogs
 * take the focus when they open and Enter in a field presses their primary
 * button, see focusDialogStart and installDialogEnter) and focusReturn (the
 * focus returns to the control that opened a dialog from a menu with the
 * keyboard or the color window), topBarKeys (F10 moves the focus to the top
 * bar, see focusTopBar), tabWheel (the wheel scrolls the page tabs, see
 * installTabWheel) and ellipsisTitles (cut-off text shows its full text as
 * the tooltip, see installEllipsisTitles).
 */
EditorUi.prototype.isHelperEnabled = function(name)
{
	return true;
};

/**
 * Returns the bar at the top of the user interface, which F10 focuses (see
 * focusTopBar): the first part of the order of Tab (see getTabRegions), eg.
 * the menubar or the top bar of Simple.
 */
EditorUi.prototype.getTopBar = function()
{
	return this.getTabRegions()[0];
};

/**
 * Returns the control that F10 focuses: the first control of the top bar
 * (see getTopBar), eg. File, or null if the helper topBarKeys is off (see
 * isHelperEnabled) or the bar shows no control.
 */
EditorUi.prototype.getTopBarStart = function()
{
	var bar = (this.isHelperEnabled('topBarKeys')) ? this.getTopBar() : null;
	var stops = (bar != null && bar.getClientRects().length > 0) ?
		Dialog.getTabStops(bar) : [];

	return (stops.length > 0) ? stops[0] : null;
};

/**
 * Returns true if a modal element shows above the given element: a modal
 * dialog (see showDialog) or one that the editor does not know as a dialog,
 * eg. a presentation, the explorer or the omnibox (role dialog and
 * aria-modal, in the page while they are open), whose keys stay in it.
 */
EditorUi.prototype.isBehindModal = function(elt)
{
	var modals = document.querySelectorAll('[aria-modal="true"]');

	for (var i = 0; i < modals.length; i++)
	{
		if (modals[i].getClientRects().length > 0 &&
			!mxUtils.isAncestorNode(modals[i], elt))
		{
			return true;
		}
	}

	return false;
};

/**
 * Hides the menu that is showing, also the context menu of the diagram (eg.
 * of a right click, whose focus stays in the diagram, so that the menu does
 * not hide itself when the focus moves), and moves the focus to the control
 * that F10 focuses (see getTopBarStart), from where the arrow keys move along
 * the bar (see focusTabStopInDirection) and Enter, Space and Arrow Down open
 * a menu (see addMenuHandler). Not while a modal element shows above the bar
 * (see isBehindModal), eg. a presentation, whose keys stay in it. Returns true
 * if the focus was moved.
 */
EditorUi.prototype.focusTopBar = function()
{
	var start = this.getTopBarStart();

	if (start != null && this.isBehindModal(start))
	{
		start = null;
	}

	if (start != null)
	{
		this.hideCurrentMenu();
		this.editor.graph.popupMenuHandler.hideMenu();
		start.focus();
	}

	return start != null;
};

/**
 * Shows the full text of cut-off text of the user interface as its tooltip
 * while the pointer is on it (the helper ellipsisTitles, see
 * isHelperEnabled): text that ends in an ellipsis, eg. the titles of the
 * libraries of shapes and the labels of the format panel, where neither the
 * text nor a control around it has a tooltip (see getEllipsisElement and
 * updateEllipsisTitle). Not in the diagram, whose labels have tooltips of
 * their own.
 */
EditorUi.prototype.installEllipsisTitles = function()
{
	if (this.ellipsisTitleHandler == null && this.container != null)
	{
		this.ellipsisTitleHandler = mxUtils.bind(this, function(evt)
		{
			var source = mxEvent.getSource(evt);
			var graph = this.editor.graph;

			if (source != null && source.nodeType == mxConstants.NODETYPE_ELEMENT &&
				(graph.container == null || !mxUtils.isAncestorNode(graph.container, source)) &&
				this.isHelperEnabled('ellipsisTitles'))
			{
				var target = EditorUi.getEllipsisElement(source, this.container);

				if (target != null)
				{
					EditorUi.updateEllipsisTitle(target, this.container);
				}
			}
		});

		mxEvent.addListener(this.container, 'mouseover', this.ellipsisTitleHandler);
	}
};

/**
 * Returns the element that cuts its text with an ellipsis (text-overflow) and
 * is or contains the given element, at most three levels up and below the
 * given root, or null if there is none.
 */
EditorUi.getEllipsisElement = function(elt, root)
{
	var result = null;

	for (var i = 0; i < 3 && result == null && elt != null && elt != root &&
		elt.nodeType == mxConstants.NODETYPE_ELEMENT; i++)
	{
		var style = mxUtils.getCurrentStyle(elt);

		if (style != null && style.textOverflow == 'ellipsis' &&
			style.overflowX != 'visible')
		{
			result = elt;
		}

		elt = elt.parentNode;
	}

	return result;
};

/**
 * Returns true if the tooltip of an element around the given element, below
 * the given root, already shows the given text, eg. of a button or a page tab
 * around its label. Another tooltip around it, eg. Drag to reorder of the
 * title of a library, gives way to the full text over the text, as in Fusion.
 */
EditorUi.isEllipsisTitleAround = function(elt, root, text)
{
	// The nearest tooltip around the text is the one that is shown, tooltips
	// that updateEllipsisTitle set are skipped
	for (var e = elt.parentNode; e != null && e != root &&
		e.nodeType == mxConstants.NODETYPE_ELEMENT; e = e.parentNode)
	{
		var title = e.getAttribute('title');

		if (title != null && title != e.ellipsisTitle)
		{
			return title.replace(/\s+/g, ' ').indexOf(text) >= 0;
		}
	}

	return false;
};

/**
 * Sets the full text of the given element as its tooltip while its text is
 * cut (wider than the element), and removes the tooltip that this set while
 * it is not, eg. after a change of the text or of the width, or while a
 * tooltip around it below the given optional root shows the text (see
 * isEllipsisTitleAround), eg. one that was added later, so that the stale
 * text never hides it. Tooltips that were not set here are kept.
 */
EditorUi.updateEllipsisTitle = function(elt, root)
{
	var title = elt.getAttribute('title');

	if (title == null || (elt.ellipsisTitle != null && title == elt.ellipsisTitle))
	{
		var text = mxUtils.trim((elt.textContent || '').replace(/\s+/g, ' '));

		if (text.length > 0 && elt.scrollWidth > elt.clientWidth + 1 &&
			(root == null || !EditorUi.isEllipsisTitleAround(elt, root, text)))
		{
			elt.setAttribute('title', text);
			elt.ellipsisTitle = text;
		}
		else if (elt.ellipsisTitle != null)
		{
			elt.removeAttribute('title');
			elt.ellipsisTitle = null;
		}
	}
	else
	{
		// Another tooltip replaced this one
		elt.ellipsisTitle = null;
	}
};

/**
 * Shows the full text of the given elements, or of their descendants that
 * match the given selector, as the tooltip while they are cut with an
 * ellipsis (see updateEllipsisTitle). The text is read when the pointer is on
 * it, so it may change. Fusion uses this for its names and other data that
 * keep one line (SimpleUi.addEllipsisTitle).
 */
EditorUi.addEllipsisTitle = function(elt, selector)
{
	mxEvent.addListener(elt, 'mouseover', function(evt)
	{
		var target = (selector != null) ? ((evt.target != null && evt.target.closest != null) ?
			evt.target.closest(selector) : null) : elt;

		if (target != null && elt.contains(target))
		{
			EditorUi.updateEllipsisTitle(target);
		}
	});
};

/**
 * Names of the actions and menus that need a selection (see
 * getDisabledReason).
 */
EditorUi.selectionActions = ['cut', 'copy', 'delete', 'deleteAll', 'duplicate',
	'editStyle', 'editTooltip', 'editNote', 'editLink', 'edit', 'toFront', 'toBack',
	'bringForward', 'sendBackward', 'lockUnlock', 'group', 'ungroup', 'removeFromGroup',
	'turn', 'rotation', 'wordWrap', 'autosize', 'copySize', 'pasteSize', 'pasteData',
	'setAsDefaultStyle', 'copyAsText', 'curved', 'solid', 'dashed', 'dotted', 'rounded',
	'toggleRounded', 'sharp', 'snapToGrid', 'fillColor', 'strokeColor', 'fontColor',
	'gradientColor', 'shadow', 'bold', 'italic', 'underline', 'formattedText',
	'backgroundColor', 'borderColor', 'swap', 'collapsible', 'enterGroup', 'openLink',
	'expand', 'collapse', 'clearWaypoints', 'clearAnchors', 'resetLabelPositions',
	'alignCellsLeft', 'alignCellsCenter', 'alignCellsRight', 'alignCellsTop',
	'alignCellsMiddle', 'alignCellsBottom', 'distributeHorizontal',
	'distributeVertical', 'align', 'distribute', 'direction', 'navigation'];

/**
 * Names of the actions and menus that need two or more shapes (see
 * getDisabledReason).
 */
EditorUi.multipleShapeActions = ['alignCellsLeft', 'alignCellsCenter', 'alignCellsRight',
	'alignCellsTop', 'alignCellsMiddle', 'alignCellsBottom', 'distributeHorizontal',
	'distributeVertical', 'distribute'];

/**
 * Names of the actions and menus that need a selection without locked cells
 * (see getDisabledReason).
 */
EditorUi.unlockedSelectionActions = ['alignCellsLeft', 'alignCellsCenter', 'alignCellsRight',
	'alignCellsTop', 'alignCellsMiddle', 'alignCellsBottom', 'distributeHorizontal',
	'distributeVertical', 'align', 'distribute', 'direction'];

/**
 * Resource keys of the reasons of the actions and menus that need a certain
 * selection or state, eg. Arrange › Ungroup a group (see getDisabledReason).
 * The application adds its own (eg. Edit Layout in diagramly/EditorUi.js).
 */
EditorUi.disabledReasonKeys = {bringForward: 'selectOnlyOneCell',
	sendBackward: 'selectOnlyOneCell', direction: 'selectOnlyOneShape',
	rotation: 'selectOnlyOneShape', group: 'selectCellsToGroup',
	ungroup: 'selectGroupOrContainer', removeFromGroup: 'selectShapeInGroup',
	clearWaypoints: 'selectConnectorOrConnected', clearAnchors: 'selectConnectorOrConnected',
	autosize: 'selectOneOrMoreShapes', home: 'enterGroupFirst', exitGroup: 'enterGroupFirst',
	enterGroup: 'selectOneGroupOrContainer', collapsible: 'selectOneGroupOrContainer',
	expand: 'selectCollapsibleShape', collapse: 'selectCollapsibleShape',
	layout: 'layerLocked', insert: 'layerLocked'};

/**
 * Returns why the action or menu with the given name is disabled as
 * {kind, text} or null if there is no reason to give: the diagram is
 * read-only, there is nothing to undo or redo, nothing is selected, the
 * action needs two or more shapes, the selection is locked, or the reason
 * of the action (getDisabledReason of Action) or of its name in
 * EditorUi.disabledReasonKeys. Only called for disabled actions and menus.
 */
EditorUi.prototype.getDisabledReason = function(key)
{
	var graph = this.editor.graph;
	var action = (key != null) ? this.actions.get(key) : null;
	var text = (action != null && typeof action.getDisabledReason === 'function') ?
		action.getDisabledReason() : null;

	if (text != null)
	{
		return {kind: 'action', text: text};
	}
	else if (!graph.isEnabled())
	{
		return {kind: 'readOnly', text: mxResources.get('readOnlyHint')};
	}
	else if (key == 'undo' || key == 'redo')
	{
		return (graph.isEditing()) ? null : {kind: key,
			text: mxResources.get((key == 'undo') ? 'nothingToUndo' : 'nothingToRedo')};
	}
	else if (mxUtils.indexOf(EditorUi.selectionActions, key) >= 0 && graph.isSelectionEmpty())
	{
		return {kind: 'selection', text: mxResources.get('nothingSelected')};
	}
	else if (mxUtils.indexOf(EditorUi.multipleShapeActions, key) >= 0 &&
		!graph.isSelectionEmpty() && this.getSelectionState().vertices.length < 2)
	{
		return {kind: 'multiple', text: mxResources.get('selectTwoOrMoreShapes')};
	}
	else if (mxUtils.indexOf(EditorUi.unlockedSelectionActions, key) >= 0 &&
		!graph.isSelectionEmpty() && !this.getSelectionState().unlocked)
	{
		return {kind: 'locked', text: mxResources.get('selectionLocked')};
	}
	else if (key != null && Object.prototype.hasOwnProperty.call(EditorUi.disabledReasonKeys, key))
	{
		return {kind: key, text: mxResources.get(EditorUi.disabledReasonKeys[key])};
	}

	return null;
};

/**
 * Shows the given control disabled with the given reason (see
 * getDisabledReason) as the second line of its tooltip and as its
 * description. With focusable it keeps the focus (aria-disabled only, eg.
 * the items of menus and the buttons of toolbars, which set their disabled
 * state themselves). The tooltip without the reason is kept in
 * data-tooltip, eg. for the labels of the omnibox. Controls whose name
 * would come from the tooltip (eg. the icons of toolbars) get it as their
 * label, so that screen readers say the reason once, as the description.
 */
EditorUi.prototype.setDisabledReason = function(elt, reason, tooltip, focusable)
{
	if (!focusable)
	{
		elt.setAttribute('disabled', 'disabled');
	}

	elt.setAttribute('aria-disabled', 'true');
	elt.setAttribute('aria-description', reason.text);
	elt.setAttribute('title', ((tooltip != null && tooltip != '') ?
		tooltip + '\n' : '') + reason.text);
	elt.setAttribute('data-tooltip', (tooltip != null) ? tooltip : '');
	this.setDisabledReasonLabel(elt, tooltip);
};

/**
 * Gives the given control the given tooltip as its label while it shows a
 * reason (see setDisabledReason) if its name would come from the title, ie.
 * it has no label and no text of its own. The label is removed with the
 * reason (see clearDisabledReason).
 */
EditorUi.prototype.setDisabledReasonLabel = function(elt, tooltip)
{
	var own = elt.hasAttribute('data-reason-label');

	if (own || (!elt.hasAttribute('aria-label') && !elt.hasAttribute('aria-labelledby') &&
		mxUtils.trim(elt.textContent || '') == '' && (elt.labels == null || elt.labels.length == 0)))
	{
		if (tooltip != null && tooltip != '')
		{
			elt.setAttribute('aria-label', tooltip);
			elt.setAttribute('data-reason-label', '1');
		}
		else if (own)
		{
			elt.removeAttribute('aria-label');
			elt.removeAttribute('data-reason-label');
		}
	}
};

/**
 * Sets the tooltip of the given control, also while it shows a reason (see
 * setDisabledReason), which stays as the second line, eg. for the buttons
 * of toolbars whose tooltip depends on the language.
 */
EditorUi.prototype.setControlTooltip = function(elt, tooltip)
{
	if (elt.hasAttribute('data-tooltip'))
	{
		var reason = elt.getAttribute('aria-description');
		elt.setAttribute('data-tooltip', (tooltip != null) ? tooltip : '');
		elt.setAttribute('title', ((tooltip != null && tooltip != '') ?
			tooltip + ((reason != null && reason != '') ? '\n' : '') : '') +
			((reason != null) ? reason : ''));
		this.setDisabledReasonLabel(elt, tooltip);
	}
	else if (tooltip != null && tooltip != '')
	{
		elt.setAttribute('title', tooltip);
	}
	else
	{
		elt.removeAttribute('title');
	}
};

/**
 * Removes the reason of setDisabledReason from the given control and gives
 * it the given tooltip (none if it is null).
 */
EditorUi.prototype.clearDisabledReason = function(elt, tooltip)
{
	if (elt.hasAttribute('data-tooltip'))
	{
		elt.removeAttribute('data-tooltip');
		elt.removeAttribute('aria-description');
		elt.removeAttribute('aria-disabled');
	}

	if (elt.hasAttribute('data-reason-label'))
	{
		elt.removeAttribute('data-reason-label');
		elt.removeAttribute('aria-label');
	}

	if (tooltip != null && tooltip != '')
	{
		elt.setAttribute('title', tooltip);
	}
	else
	{
		elt.removeAttribute('title');
	}
};

/**
 * Updates the tooltip and the reason of the given control of the action or
 * menu with the given name (a button of a toolbar or an item of a menu) for
 * the given enabled state. Focusable is passed to setDisabledReason.
 */
EditorUi.prototype.updateDisabledReason = function(elt, key, tooltip, enabled, focusable)
{
	var reason = (!enabled && this.isHelperEnabled('disabledReasons')) ?
		this.getDisabledReason(key) : null;

	if (reason != null)
	{
		this.setDisabledReason(elt, reason, tooltip, focusable);
	}
	else
	{
		this.clearDisabledReason(elt, tooltip);
	}
};

/**
 * Adds the reason of the given resource key (or the reason of the diagram,
 * eg. read-only, if it is null) to the tooltip and the description of the
 * given disabled control of the format panel (a button or an option) and
 * its parts with a tooltip, eg. the checkbox and the label of an option that
 * needs word wrap.
 */
EditorUi.prototype.addFormatDisabledReason = function(elt, key)
{
	var reason = (elt != null && this.isHelperEnabled('disabledReasons')) ?
		((key != null) ? {kind: key, text: mxResources.get(key)} :
		this.getDisabledReason(null)) : null;

	if (reason != null)
	{
		var elts = Array.prototype.slice.call(elt.querySelectorAll('[title], input, button'));

		if (elt.nodeName == 'BUTTON' || elt.nodeName == 'INPUT' || elt.hasAttribute('title'))
		{
			elts.unshift(elt);
		}

		for (var i = 0; i < elts.length; i++)
		{
			this.setDisabledReason(elts[i], reason, elts[i].getAttribute('title'), true);
		}
	}
};

/**
 * Returns the first visible enabled text field of the given element.
 */
EditorUi.getFirstField = function(elt)
{
	var fields = elt.querySelectorAll('input, textarea');

	for (var i = 0; i < fields.length; i++)
	{
		if ((fields[i].nodeName == 'TEXTAREA' ||
			/^(text|number|search|url|email|)$/.test(fields[i].type || '')) &&
			!fields[i].disabled && !fields[i].readOnly && fields[i].offsetParent != null)
		{
			return fields[i];
		}
	}

	return null;
};

/**
 * Returns the last visible enabled primary button of the given dialog.
 */
EditorUi.prototype.getDialogPrimary = function(dlg)
{
	var btns = dlg.container.querySelectorAll('.gePrimaryBtn');

	for (var i = btns.length - 1; i >= 0; i--)
	{
		if (btns[i].offsetParent != null && !btns[i].disabled)
		{
			return btns[i];
		}
	}

	return null;
};

/**
 * Returns true if the given element or one of its ancestors below the
 * given container listens to keys (with mxEvent or as a property).
 */
EditorUi.hasKeyListener = function(elt, container)
{
	var names = ['keydown', 'keypress', 'keyup'];

	for (var p = elt; p != null && p != container; p = p.parentNode)
	{
		if (p.onkeydown != null || p.onkeypress != null || p.onkeyup != null)
		{
			return true;
		}

		var list = p.mxListenerList;

		if (list != null)
		{
			for (var i = 0; i < list.length; i++)
			{
				if (mxUtils.indexOf(names, list[i].name) >= 0)
				{
					return true;
				}
			}
		}
	}

	return false;
};

/**
 * Enter in a field of one line of the given dialog runs its primary action,
 * the button that the given function returns (getDialogPrimary by
 * default): not in fields that the dialog or its ancestors in the content
 * listen to for keys (the dialogs with an Enter of their own, see
 * hasKeyListener), not in comboboxes and fields with suggestions, not with a
 * modifier key and not while an input method composes. The field commits
 * its value first.
 */
EditorUi.prototype.installDialogEnter = function(dlg, getPrimary)
{
	var ui = this;
	var div = dlg.container;

	getPrimary = (getPrimary != null) ? getPrimary : function()
	{
		return ui.getDialogPrimary(dlg);
	};

	mxEvent.addListener(div, 'keydown', function(evt)
	{
		var source = mxEvent.getSource(evt);

		if (evt.keyCode == 13 && !evt.isComposing && !evt.defaultPrevented && !mxEvent.isConsumed(evt) &&
			!mxEvent.isControlDown(evt) && !mxEvent.isMetaDown(evt) && !mxEvent.isAltDown(evt) &&
			!mxEvent.isShiftDown(evt) && source != null && source.nodeName == 'INPUT' &&
			/^(text|number|url|email|tel|password|)$/.test(String(source.getAttribute('type') ||
			'').toLowerCase()) && !source.readOnly && !source.hasAttribute('list') &&
			source.getAttribute('role') != 'combobox' && source.getAttribute('aria-autocomplete') == null &&
			!EditorUi.hasKeyListener(source, div))
		{
			var primary = getPrimary();

			// Not after a listener of the field closed the dialog
			if (primary != null && !primary.disabled && div.parentNode != null &&
				div.contains(primary))
			{
				source.dispatchEvent(new Event('change', {bubbles: true}));

				if (!primary.disabled)
				{
					primary.click();
				}

				mxEvent.consume(evt);
			}
		}
	});
};

/**
 * The focus goes into the given dialog when it is shown, so keys no longer
 * reach the diagram behind it and Enter or Space no longer press the button
 * that opened it again: unless the dialog moved the focus into it, the
 * control of the given function (or else the first field, else the primary
 * button) gets it, and on touch (with touch true) the dialog itself, which
 * shows no keyboard. After the timeouts of the init of the dialog, which
 * chooses its control first. Options are functions: touch (returns true
 * on touch, a coarse pointer by default), getTarget (returns the control,
 * the first field by default), getPrimary (returns the primary button,
 * getDialogPrimary by default) and isEnabled (returns false if the focus
 * should no longer move, eg. after a switch of the theme), and focusDialog
 * (the dialog itself gets the focus if it has no field and no primary
 * button). Quiet (a boolean) hides the focus ring around the dialog that
 * takes the focus on touch.
 */
EditorUi.prototype.focusDialogStart = function(dlg, options)
{
	var ui = this;
	var div = dlg.container;
	options = (options != null) ? options : {};

	var visible = function(elt)
	{
		return elt != null && elt.offsetParent != null && !elt.disabled;
	};

	window.setTimeout(function()
	{
		window.setTimeout(function()
		{
			if (div.parentNode == null || div.contains(document.activeElement) ||
				(options.isEnabled != null && !options.isEnabled()))
			{
				return;
			}

			var target = null;
			var touch = (options.touch != null) ? options.touch() :
				(window.matchMedia != null && window.matchMedia('(pointer: coarse)').matches);

			if (!touch)
			{
				target = (options.getTarget != null) ? options.getTarget() :
					EditorUi.getFirstField(div);

				if (!visible(target))
				{
					target = (options.getPrimary != null) ? options.getPrimary() :
						ui.getDialogPrimary(dlg);
				}
			}

			// The dialog itself on touch and if it has no field and no button
			if (touch || (!visible(target) && options.focusDialog))
			{
				if (!div.hasAttribute('tabindex'))
				{
					div.setAttribute('tabindex', '-1');
				}

				// No focus ring around the dialog after a tap (options.quiet,
				// see .geQuietFocus in grapheditor.css)
				if (touch && options.quiet)
				{
					div.classList.add('geQuietFocus');
				}

				target = div;
			}

			if (target == div || visible(target))
			{
				target.focus({preventScroll: target == div});
			}
		}, 0);
	}, 0);
};

/**
 * Moves the focus back to the given control (see hideDialog) and returns
 * true if it is visible.
 */
EditorUi.prototype.restoreFocus = function(elt)
{
	if (elt != null && elt.getClientRects().length > 0)
	{
		elt.focus();

		return true;
	}

	return false;
};

/**
 * Hook to lay out the given Edit Style dialog (the TextareaDialog of the
 * action editStyle... for the given cells) before it is shown. Returns the
 * size of its content, its smallest size and the key of its size
 * ({width, height, minSize, key}, see showDialog). This implementation keeps
 * the layout of the dialog.
 */
EditorUi.prototype.layoutEditStyleDialog = function(dlg, cells)
{
	return {width: 420, height: 300, minSize: new mxRectangle(0, 0, 300, 200), key: 'editStyle'};
};

/**
 * Hook to lay out the given Edit Diagram dialog (the EditDiagramDialog of the
 * action editDiagram...) before it is shown. Returns the size of its content,
 * its smallest size and the key of its size ({width, height, minSize, key},
 * see showDialog). This implementation keeps the layout of the dialog.
 */
EditorUi.prototype.layoutEditDiagramDialog = function(dlg)
{
	return {width: 620, height: 420, minSize: new mxRectangle(0, 0, 440, 280), key: null};
};

/**
 * Shows the given element in a new dialog with the given size. The size of
 * resizable dialogs is persisted if persistenceKey is given.
 */
EditorUi.prototype.showDialog = function(elt, w, h, modal, closable, onClose, noScroll, transparent, minSize, ignoreBgClick, persistenceKey)
{
	this.editor.graph.tooltipHandler.resetTimer();
	this.editor.graph.tooltipHandler.hideTooltip();

	if (this.dialogs == null)
	{
		this.dialogs = [];
	}

	this.dialog = new Dialog(this, elt, w, h, modal, closable, onClose, noScroll, transparent, minSize, ignoreBgClick);
	this.dialogs.push(this.dialog);

	// Enter presses the primary button, the dialog takes the focus
	if (this.isHelperEnabled('dialogFocus'))
	{
		this.installDialogEnter(this.dialog);
		this.focusDialogStart(this.dialog, {focusDialog: true, quiet: true});
	}

	// Persistent size support for resizable dialogs
	if (persistenceKey != null && minSize != null && typeof mxSettings !== 'undefined' &&
		mxSettings.getWindowState != null)
	{
		var state = mxSettings.getWindowState(persistenceKey);

		if (state != null && state.w != null && state.h != null)
		{
			this.dialog.container.style.width = Math.max(minSize.width, state.w) + 'px';
			this.dialog.container.style.height = Math.max(minSize.height, state.h) + 'px';
		}

		this.dialog.onResize = function(newW, newH)
		{
			mxSettings.setWindowState(persistenceKey, {w: newW, h: newH});
			mxSettings.save();
		};
	}
};

/**
 * Closes the topmost dialog that is not already closing and fires a
 * hideDialog event. If matchContainer is given, the dialog is only closed if
 * it contains the given element.
 */
EditorUi.prototype.hideDialog = function(cancel, isEsc, matchContainer)
{
	// Finds topmost non-closing dialog
	// This closes dialogs underneath the closing dialog when hideDialog
	// is called in the process of closing the current dialog
	var dlg = null;

	if (this.dialogs != null && this.dialogs.length > 0)
	{
		for (var i = this.dialogs.length - 1; i >= 0; i--)
		{
			if (!this.dialogs[i].closing)
			{
				dlg = this.dialogs[i];
				break;
			}
		}
	}
	
	if (dlg != null)
	{
		if (matchContainer != null && matchContainer != this.dialog.container.firstChild)
		{
			return;
		}
		
		dlg.closing = true;
		
		if (dlg.close(cancel, isEsc) == false) 
		{
			delete dlg.closing;

			return;
		}

		// Removes dialog from stack
		delete dlg.closing;

		var index = mxUtils.lastIndexOf(this.dialogs, dlg);

		if (index >= 0)
		{
			this.dialogs.splice(index, 1);
		}
		
		this.dialog = (this.dialogs.length > 0) ? this.dialogs[this.dialogs.length - 1] : null;

		// Restores existing dialogs and adds new dialogs
		this.editor.fireEvent(new mxEventObject('hideDialog', 'dialog', dlg));

		var focusGraph = this.dialog == null && this.editor.graph.container != null &&
			this.editor.graph.container.style.visibility != 'hidden';

		if (focusGraph || dlg.returnFocus != null)
		{
			window.setTimeout(mxUtils.bind(this, function()
			{
				if (this.editor != null)
				{
					var elt = dlg.returnFocus;

					// Returns the focus to the control that opened the dialog with
					// the keyboard unless it was removed or another dialog was opened
					if (elt != null && (this.dialog == null || mxUtils.isAncestorNode(
						this.dialog.container, elt)) && this.restoreFocus(elt))
					{
						// focus restored
					}
					else if (focusGraph && (this.dialogs == null || this.dialogs.length == 0))
					{
						if (this.editor.graph.isEditing() && this.editor.graph.cellEditor.textarea != null)
						{
							this.editor.graph.cellEditor.textarea.focus();
						}
						else
						{
							mxUtils.clearSelection();
							this.editor.graph.container.focus();
						}
					}
				}
			}), 0);
		}
	}
};

/**
 * Returns true if the copies of a clone or a paste count for the recent
 * shapes of the sidebar like an insert (see addRecentShapesOfCopies). This
 * implementation returns false, so the recent shapes of the shape picker stay
 * as they were; the new look of the theme Fusion overrides it.
 */
EditorUi.prototype.isRecentShapesOfCopies = function()
{
	return false;
};

/**
 * Adds the library shapes of the given copies to the recent shapes of the
 * sidebar if copies count (see isRecentShapesOfCopies). Like an insert, the
 * shape of the library is added, never the style of the copy, a shape that is
 * there already moves to the front instead of a second entry and a copy that
 * matches no library adds nothing (see Sidebar.addRecentShapes). The shapes
 * in a copied group count too (see getRecentShapesOfCopies). Only copies that
 * are still in the model count. Until the maps of the libraries are complete
 * (Sidebar.isStyleToLibsLoaded, eg. right after the start) the copies that
 * match no shape yet wait (see holdRecentShapesOfCopies), the others count
 * at once.
 */
EditorUi.prototype.addRecentShapesOfCopies = function(cells)
{
	if (this.sidebar != null && cells != null && cells.length > 0 &&
		this.isRecentShapesOfCopies())
	{
		var held = (this.sidebar.isStyleToLibsLoaded()) ? null : [];
		var vertices = this.getRecentShapesOfCopies(cells, true, held);

		if (vertices.length > 0)
		{
			this.sidebar.addRecentShapes(vertices);
		}

		if (held != null && held.length > 0)
		{
			this.holdRecentShapesOfCopies(held);
		}
	}
};

/**
 * Returns the vertices of the given copies whose library shapes count for the
 * recent shapes (see addRecentShapesOfCopies), each once and in one pass, so
 * that a paste of many shapes takes work in proportion to their number: each
 * copy and, as the copies of the shapes themselves would, the shapes in a
 * copied group (the group does not count: its style is the same for every
 * group, and a library with group shapes, eg. SAP, would take it for one of
 * them) and in a copy that matches no shape of a library (see
 * Sidebar.getShapeMatches), eg. a container. The parts of a shape of a
 * library, eg. the rows of a class or the cells of a table, do not count, as
 * its insert counts the shape alone; nor do shapes that were put into it, eg.
 * into a pool, as they cannot be told apart from its parts. Edges and their
 * labels do not count. If inModel is true then the given copies that are no
 * longer in the model are left out. The optional held array takes the
 * vertices that match no shape of a library instead of the result, without
 * the shapes in them, for the maps of the libraries while they are not
 * complete (see addRecentShapesOfCopies).
 */
EditorUi.prototype.getRecentShapesOfCopies = function(cells, inModel, held)
{
	var model = this.editor.graph.model;
	var sb = this.sidebar;
	var seen = new mxDictionary();
	var stack = [];
	var result = [];

	for (var i = cells.length - 1; i >= 0; i--)
	{
		if (cells[i] != null && (!inModel || model.contains(cells[i])))
		{
			stack.push(cells[i]);
		}
	}

	while (stack.length > 0)
	{
		var cell = stack.pop();

		if (model.isVertex(cell) && seen.get(cell) == null)
		{
			var style = model.getStyle(cell);
			var group = sb.getShapeName(style) == 'group';
			var unmatched = !group && sb.getShapeMatches(style) == null;
			seen.put(cell, true);

			if (unmatched && held != null)
			{
				held.push(cell);
			}
			else if (!group)
			{
				result.push(cell);
			}

			if (group || (unmatched && held == null))
			{
				for (var j = model.getChildCount(cell) - 1; j >= 0; j--)
				{
					stack.push(model.getChildAt(cell, j));
				}
			}
		}
	}

	return result;
};

/**
 * Keeps the given copies that match no shape yet for the recent shapes
 * until the maps of the libraries are complete (see
 * addPendingRecentShapesOfCopies), as their shapes may be found then: the
 * styles of the vertices of each copy and of the vertices in it, as they are
 * now, in cells of their own, so that a later change or removal of the copies
 * changes nothing. Tolerance: they count when the maps are complete (after
 * the start a few seconds of idle time), so a shape inserted or copied
 * meanwhile can end up behind them in the recent shapes.
 */
EditorUi.prototype.holdRecentShapesOfCopies = function(cells)
{
	var model = this.editor.graph.model;

	if (this.pendingRecentShapesOfCopies == null)
	{
		this.pendingRecentShapesOfCopies = [];
	}

	var copy = function(cell)
	{
		var result = new mxCell(null, null, model.getStyle(cell));
		result.vertex = true;

		for (var i = 0; i < model.getChildCount(cell); i++)
		{
			var child = model.getChildAt(cell, i);

			if (model.isVertex(child))
			{
				result.insert(copy(child));
			}
		}

		return result;
	};

	for (var i = 0; i < cells.length; i++)
	{
		if (cells[i] != null && model.isVertex(cells[i]) && model.contains(cells[i]))
		{
			this.pendingRecentShapesOfCopies.push(copy(cells[i]));
		}
	}
};

/**
 * Adds the library shapes of the copies that waited for the maps of the
 * libraries (see holdRecentShapesOfCopies) to the recent shapes, in the
 * order of the copies. Sidebar.endLibMapsRebuild calls it once the maps are
 * complete.
 */
EditorUi.prototype.addPendingRecentShapesOfCopies = function()
{
	var pending = this.pendingRecentShapesOfCopies;
	this.pendingRecentShapesOfCopies = null;

	if (pending != null && this.sidebar != null && this.isRecentShapesOfCopies())
	{
		var vertices = this.getRecentShapesOfCopies(pending, false);

		if (vertices.length > 0)
		{
			this.sidebar.addRecentShapes(vertices);
		}
	}
};

/**
 * Runs the given function and adds the library shapes of the cells that it
 * added to the model (see addRecentShapesOfCopies), eg. for the copies of
 * Duplicate, of a drag with the clone key or of the arrows. Returns the result
 * of the function. Nested calls collect in the outermost call.
 */
EditorUi.prototype.collectRecentShapesOfCopies = function(funct)
{
	if (this.recentShapesOfCopies != null || !this.isRecentShapesOfCopies())
	{
		return funct();
	}
	else
	{
		var model = this.editor.graph.model;
		var added = [];

		var listener = function(sender, evt)
		{
			var change = evt.getProperty('change');

			// An executed child change of a new cell has no previous parent
			if (change instanceof mxChildChange && change.child != null &&
				change.previous == null && change.parent != null)
			{
				added.push(change.child);
			}
		};

		this.recentShapesOfCopies = added;
		model.addListener(mxEvent.EXECUTE, listener);

		try
		{
			return funct();
		}
		finally
		{
			model.removeListener(listener);
			this.recentShapesOfCopies = null;
			this.addRecentShapesOfCopies(added);
		}
	}
};

/**
 * Handles ctrl+enter keystroke to clone cells or, without a selection, to
 * insert a shape with the shape picker in the center of the diagram.
 */
EditorUi.prototype.ctrlEnter = function()
{
	var graph = this.editor.graph;

	if (graph.isEnabled())
	{
		if (graph.isSelectionEmpty())
		{
			if (!graph.isEditing() && !graph.isCellLocked(graph.getDefaultParent()))
			{
				var container = graph.container;
				var picker = this.showShapePicker(container.scrollLeft + container.clientWidth / 2,
					container.scrollTop + container.clientHeight / 2);
				var item = (picker != null) ? picker.querySelector('[data-sidebar-item]') : null;

				if (item != null)
				{
					item.focus();
				}
			}
		}
		else
		{
			try
			{
				var cells = graph.getSelectionCells();
			    var lookup = new mxDictionary();
			    var newCells = [];

			    for (var i = 0; i < cells.length; i++)
			    {
			    	// Clones table rows instead of cells
			    	var cell = (graph.isTableCell(cells[i])) ? graph.model.getParent(cells[i]) : cells[i];

			    	if (cell != null && !lookup.get(cell))
			    	{
			    		lookup.put(cell, true);
			            newCells.push(cell);
			        }
			    }

				// The copies count for the recent shapes like an insert
				graph.setSelectionCells(this.collectRecentShapesOfCopies(function()
				{
					return graph.duplicateCells(newCells, false);
				}));
			}
			catch (e)
			{
				this.handleError(e);
			}
		}
	}
};

/**
 * Shows the context menu of the selection below the selection or the context
 * menu of the diagram in its center with the focus on the first item, eg. for
 * Shift+F10 and the Menu key.
 */
EditorUi.prototype.showContextMenu = function()
{
	var graph = this.editor.graph;
	var container = graph.container;

	if (graph.isEnabled() && !graph.isEditing())
	{
		var x = container.scrollLeft + container.clientWidth / 2;
		var y = container.scrollTop + container.clientHeight / 2;
		var bbox = graph.getBoundingBox(graph.getSelectionCells());

		// Below the selection inside of the visible part of the diagram
		if (bbox != null)
		{
			x = Math.max(container.scrollLeft, Math.min(bbox.x,
				container.scrollLeft + container.clientWidth - 20));
			y = Math.max(container.scrollTop, Math.min(bbox.y + bbox.height,
				container.scrollTop + container.clientHeight - 20));
		}

		x = Math.round(x);
		y = Math.round(y);
		var bounds = container.getBoundingClientRect();
		var clientX = bounds.left + x - container.scrollLeft;
		var clientY = bounds.top + y - container.scrollTop;
		var origin = mxUtils.getScrollOrigin();
		var handler = graph.popupMenuHandler;

		handler.hideMenu();
		handler.triggerX = x;
		handler.triggerY = y;
		handler.popup(clientX + origin.x, clientY + origin.y, graph.getSelectionCell(),
			new MouseEvent('contextmenu', {clientX: clientX, clientY: clientY}));

		if (handler.isMenuShowing())
		{
			handler.returnFocus = container;
			handler.focusFirstItem();
		}
	}
};

/**
 * Moves the focus to the first control of the format panel, which shows the
 * format of the selection or of the diagram, eg. for Shift+Enter, and shows
 * the panel if it is hidden. Escape moves the focus back to the diagram.
 */
EditorUi.prototype.focusFormatPanel = function()
{
	var focus = mxUtils.bind(this, function()
	{
		// After a pending refresh of the format panel, which may be in a window
		// that is a part of the user interface of its own (see getTabGroups)
		window.setTimeout(mxUtils.bind(this, function()
		{
			var region = this.getFormatRegion();
			var groups = this.getTabGroups();

			for (var i = 0; i < groups.length && region != null; i++)
			{
				if (groups[i].stops.length > 0 && mxUtils.isAncestorNode(groups[i].region, region))
				{
					this.focusTabStop(groups[i].stops[0]);
					break;
				}
			}
		}), 0);
	});

	if (this.isFormatPanelVisible())
	{
		focus();
	}
	// Showing the panel may create it, eg. the format window of the minimal theme
	else if (this.formatEnabled)
	{
		this.toggleFormatPanel(true);

		// Windows show at once, eg. in the minimal theme
		if (this.isFormatPanelVisible())
		{
			focus();
		}
		// Waits for the transition of the panel (see toggleFormatPanel)
		else if (this.format != null)
		{
			var listener = mxUtils.bind(this, function()
			{
				this.removeListener(listener);
				focus();
			});

			this.addListener('formatWidthChanged', listener);
		}
	}
};

/**
 * Display a color dialog. The defaultColorValue may be a function that
 * returns it if it depends on the text selection (see ColorWindow.update).
 */
EditorUi.prototype.pickColor = function(color, apply, defaultColor, defaultColorValue, singleColorMode, title, getColorFn, allowInherit)
{
	// The color tool window is a non-modal mxWindow that renders below the
	// modal dialog backdrop, so it cannot be reached while a modal dialog is
	// open. In that case fall back to the modal color dialog (Apply/Cancel)
	// which stacks on top of the existing modal dialog.
	if (this.dialog != null && this.dialog.bg != null &&
		this.dialog.bg.parentNode != null)
	{
		this.pickColorModal(color, apply, defaultColor, defaultColorValue,
			singleColorMode, title, null, allowInherit);

		return;
	}

	var graph = this.editor.graph;
	var selState = graph.cellEditor.saveSelection();

	// The control that opened the window with the keyboard gets the focus
	// back when it closes (see ColorWindow)
	var opener = (this.isHelperEnabled('focusReturn')) ?
		Dialog.prototype.getReturnFocus.call({editorUi: this}) : null;

	var self = this;

	var wrappedApply = function(color)
	{
		var cw = self.colorWindow;
		graph.cellEditor.restoreSelection(cw.selState);
		cw.applying = true;
		apply(color);
		cw.applying = false;

		// Saves the resulting selection for the next color, as changing
		// the text color changes the DOM, which moves the saved ranges
		if (graph.cellEditor.isContentEditing())
		{
			cw.selState = graph.cellEditor.saveSelection();
		}
	};

	if (this.colorWindow == null)
	{
		var saved = (this.installWindowPersistence != null) ?
			mxSettings.getWindowState('colorPicker') : null;
		var cx = (saved != null && saved.x != null) ? saved.x :
			document.body.offsetWidth - 280;
		var cy = (saved != null && saved.y != null) ? saved.y : 100;
		var cw = (saved != null && saved.w != null) ? saved.w : 260;

		this.colorWindow = new ColorWindow(this, cx, cy, cw);

		if (this.installWindowPersistence != null)
		{
			this.installWindowPersistence('colorPicker', this.colorWindow);

			if (saved != null)
			{
				this.restoreWindowState('colorPicker', this.colorWindow);
			}
		}
	}

	this.colorWindow.selState = selState;

	if (opener == null || !mxUtils.isAncestorNode(this.colorWindow.window.div, opener))
	{
		this.colorWindow.returnFocus = opener;
	}

	this.colorWindow.update(color, wrappedApply,
		title || mxResources.get('fillColor'),
		defaultColor, defaultColorValue, singleColorMode,
		getColorFn, allowInherit);
};

/**
 * Displays a modal color dialog with Apply and Cancel buttons. Use this
 * variant when picking a color from within another modal dialog, where the
 * non-modal color tool window (see pickColor) would be hidden behind the
 * modal backdrop. The dialog stacks on top of the existing modal dialog and
 * closes on Apply or Cancel. pickColor delegates here automatically when a
 * modal dialog is already showing. The optional cancelFn runs on Cancel/Esc.
 */
EditorUi.prototype.pickColorModal = function(color, apply, defaultColor, defaultColorValue, singleColorMode, title, cancelFn, allowInherit)
{
	var graph = this.editor.graph;
	var selState = graph.cellEditor.saveSelection();

	// The selection cannot change while the modal dialog is open
	if (typeof defaultColorValue === 'function')
	{
		defaultColorValue = defaultColorValue();
	}

	var dlg = new ColorDialog(this, color, function(color)
	{
		graph.cellEditor.restoreSelection(selState);

		if (apply != null)
		{
			apply(color);
		}
	}, function()
	{
		graph.cellEditor.restoreSelection(selState);

		if (cancelFn != null)
		{
			cancelFn();
		}
	}, defaultColor, defaultColorValue, singleColorMode, null, allowInherit);

	// Shows the property name as a heading (the tool window puts it in its
	// title bar; the modal dialog has no title bar, so prepend it instead)
	if (title != null)
	{
		var hd = document.createElement('div');
		hd.style.cssText = 'width:100%;text-align:center;font-weight:bold;' +
			'margin-bottom:10px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis';
		mxUtils.write(hd, title);
		dlg.container.insertBefore(hd, dlg.container.firstChild);
	}

	// Height is null so the dialog auto-fits its content (collapsed advanced
	// section). The picker's slider box overflows its 230px div to ~237px
	// (overflow: visible), so the content box needs to be a bit wider than
	// 230 to avoid clipping it on the right (the tool window leaves the same
	// slack). Height auto-fits to the content.
	this.showDialog(dlg.container, 250, null, true, false);

	// Re-fits the modal dialog to its content when the advanced/dark section
	// is toggled, mirroring the tool window's fitHeight behavior (plus the
	// .geDialog padding, as showDialog's auto-size).
	var dialogContainer = this.dialog.container;

	dlg.resizeFn = function()
	{
		// The top stays where it is, so the toggle stays under the pointer
		Dialog.setFrameHeight(dialogContainer, Dialog.getFrameHeight(dialogContainer, dlg.container.scrollHeight));
	};

	dlg.init();
};

/**
 * Shows the dialog for opening a file.
 */
EditorUi.prototype.openFile = function()
{
	// Closes dialog after open
	window.openFile = new OpenFile(mxUtils.bind(this, function(cancel)
	{
		this.hideDialog(cancel);
	}));

	// Removes openFile if dialog is closed
	this.showDialog(new OpenDialog(this).container, (Editor.useLocalStorage) ? 640 : 320,
			(Editor.useLocalStorage) ? 480 : 220, true, true, function()
	{
		window.openFile = null;
	});
};

/**
 * Returns a Blob with the given content type for the given base64 data.
 */
EditorUi.prototype.base64ToBlob = function(base64Data, contentType)
{
	contentType = contentType || '';
	var sliceSize = 1024;
	var byteCharacters = atob(base64Data);
	var bytesLength = byteCharacters.length;
	var slicesCount = Math.ceil(bytesLength / sliceSize);
	var byteArrays = new Array(slicesCount);

	for (var sliceIndex = 0; sliceIndex < slicesCount; ++sliceIndex)
	{
		var begin = sliceIndex * sliceSize;
		var end = Math.min(begin + sliceSize, bytesLength);

		var bytes = new Array(end - begin);
		
		for (var offset = begin, i = 0 ; offset < end; ++i, ++offset)
		{
			bytes[i] = byteCharacters[offset].charCodeAt(0);
		}
		
		byteArrays[sliceIndex] = new Uint8Array(bytes);
	}

	return new Blob(byteArrays, {type: contentType});
};

/**
 * Extracs the graph model from the given HTML data from a data transfer event.
 */
EditorUi.prototype.extractGraphModelFromHtml = function(data)
{
	var result = null;
	
	try
	{
    	var idx = data.indexOf('&lt;mxGraphModel ');
    	
    	if (idx >= 0)
    	{
    		var idx2 = data.lastIndexOf('&lt;/mxGraphModel&gt;');
    		
    		if (idx2 > idx)
    		{
    			result = data.substring(idx, idx2 + 21).replace(/&gt;/g, '>').
    				replace(/&lt;/g, '<').replace(/\\&quot;/g, '"').replace(/\n/g, '');
    		}
    	}
	}
	catch (e)
	{
		// ignore
	}
	
	return result;
};

/**
 * Opens the given files in the editor.
 */
EditorUi.prototype.extractGraphModelFromEvent = function(evt)
{
	var result = null;
	var data = null;
	
	if (evt != null)
	{
		var provider = (evt.dataTransfer != null) ?
			evt.dataTransfer : evt.clipboardData;
		
		if (provider != null)
		{
			data = (mxUtils.indexOf(provider.types, 'text/html') >= 0) ?
				provider.getData('text/html') : null;
		
			if (mxUtils.indexOf(provider.types, 'text/plain') >= 0 &&
				(data == null || data.length == 0))
			{
				data = provider.getData('text/plain');
			}
			
			if (data != null)
			{
				data = Graph.zapGremlins(mxUtils.trim(data));
				
				// Tries parsing as HTML document with embedded XML
				var xml =  this.extractGraphModelFromHtml(data);
				
				if (xml != null)
				{
					data = xml;
				}
			}		
		}
	}
	
	if (data != null && this.isCompatibleString(data))
	{
		result = data;
	}
	
	return result;
};

/**
 * Hook for subclassers to return true if event data is a supported format.
 * This implementation always returns false.
 */
EditorUi.prototype.isCompatibleString = function(data)
{
	return false;
};

/**
 * Adds the label menu items to the given menu and parent.
 */
EditorUi.prototype.saveFile = function(forceDialog)
{
	if (!forceDialog && this.editor.filename != null)
	{
		this.save(this.editor.getOrCreateFilename());
	}
	else
	{
		var dlg = new FilenameDialog(this, this.editor.getOrCreateFilename(),
			mxResources.get('save'), mxUtils.bind(this, function(name)
		{
			this.save(name);
		}), null, mxUtils.bind(this, function(name)
		{
			if (name != null && name.length > 0)
			{
				return true;
			}
			
			mxUtils.confirm(mxResources.get('invalidName'));
			
			return false;
		}));
		this.showDialog(dlg.container, 340, 96, true, true);
		dlg.init();
	}
};

/**
 * Saves the current graph under the given filename.
 */
EditorUi.prototype.save = function(name)
{
	if (name != null)
	{
		if (this.editor.graph.isEditing())
		{
			this.editor.graph.stopEditing();
		}
		
		var xml = mxUtils.getXml(this.editor.getGraphXml());
		
		try
		{
			if (Editor.useLocalStorage)
			{
				if (localStorage.getItem(name) != null &&
					!mxUtils.confirm(mxResources.get('replaceIt', [name])))
				{
					return;
				}

				localStorage.setItem(name, xml);

				this.updateStatus(mxUtils.bind(this, function()
				{
					this.editor.setStatus(mxUtils.htmlEntities(
						mxResources.get('saved')) + ' ' + new Date());
				}));
			}
			else
			{
				if (xml.length < MAX_REQUEST_SIZE)
				{
					new mxXmlRequest(SAVE_URL, 'filename=' + encodeURIComponent(name) +
						'&xml=' + encodeURIComponent(xml)).simulate(document, '_blank');
				}
				else
				{
					mxUtils.alert(mxResources.get('drawingTooLarge'));
					mxUtils.popup(xml);
					
					return;
				}
			}

			this.editor.setModified(false);
			this.editor.setFilename(name);
			this.updateDocumentTitle();
		}
		catch (e)
		{
			this.updateStatus(mxUtils.bind(this, function()
			{
				this.editor.setStatus(mxUtils.htmlEntities(
					mxResources.get('errorSavingFile')));
			}));
		}
	}
};

/**
 * Executes the given array of graph layouts using executeLayout and
 * calls done after the last layout has finished.
 *
 * If any layout in the chain has a `prepare(parent, cb)` method (the ELK
 * bridge signature), runs them sequentially via that async API instead of
 * the synchronous mxCompositeLayout — each layout's apply() runs inside its
 * own executeLayout call so morph animation triggers between steps. Pure-mx
 * chains keep the original composite path so behaviour stays byte-identical.
 */
EditorUi.prototype.executeLayouts = function(layouts, post)
{
	var hasAsync = false;

	for (var i = 0; i < layouts.length; i++)
	{
		if (typeof layouts[i].prepare === 'function')
		{
			hasAsync = true;
			break;
		}
	}

	if (!hasAsync)
	{
		this.executeLayout(mxUtils.bind(this, function()
		{
			var layout = new mxCompositeLayout(this.editor.graph, layouts);
			var cells = this.editor.graph.getSelectionCells();

			layout.execute(this.editor.graph.getDefaultParent(),
				cells.length == 0 ? null : cells);
		}), true, post);
	}
	else
	{
		var self = this;
		var graph = this.editor.graph;
		var parent = graph.getDefaultParent();
		var idx = 0;

		var next = function()
		{
			if (idx >= layouts.length)
			{
				if (post != null) post();
				return;
			}

			var layout = layouts[idx++];

			if (typeof layout.prepare === 'function')
			{
				layout.prepare(parent, function(err, apply)
				{
					if (err != null)
					{
						self.handleError(err);
						return;
					}

					self.executeLayout(apply, true, next);
				});
			}
			else
			{
				self.executeLayout(function()
				{
					layout.execute(parent);
				}, true, next);
			}
		};

		next();
	}
};

/**
 * Executes the given layout.
 */
EditorUi.prototype.executeLayout = function(exec, animate, post)
{
	var graph = this.editor.graph;
	var arrange = graph.beginArrange();
	try
	{
		exec();
	}
	catch (e)
	{
		throw e;
	}
	finally
	{
		// Animates the changes in the graph model
		if (this.allowAnimation && animate && graph.isEnabled())
		{
			// New API for animating graph layout results asynchronously
			var morph = new mxMorphing(graph);
			morph.addListener(mxEvent.DONE, mxUtils.bind(this, function()
			{
				graph.endArrange(arrange);

				if (post != null)
				{
					post();
				}
			}));

			morph.startAnimation();
		}
		else
		{
			graph.endArrange(arrange);
			
			if (post != null)
			{
				post();
			}
		}
	}
};

/**
 * Hides the current menu.
 */
EditorUi.prototype.showImageDialog = function(title, value, fn, ignoreExisting)
{
	var cellEditor = this.editor.graph.cellEditor;
	var selState = cellEditor.saveSelection();
	var newValue = mxUtils.prompt(title, value);
	cellEditor.restoreSelection(selState);
	
	if (newValue != null && newValue.length > 0)
	{
		var img = new Image();
		
		img.onload = function()
		{
			fn(newValue, img.width, img.height);
		};
		img.onerror = function()
		{
			fn(null);
			mxUtils.alert(mxResources.get('fileNotFound'));
		};
		
		img.src = newValue;
	}
	else
	{
		fn(null);
	}
};

/**
 * Shows the link dialog. showNewWindowOption and linkTarget are only used
 * in subclasses. mixed is an optional object whose link and linkTarget
 * flags mark values that differ between the cells being edited, which fn
 * then reports in its fourth argument if the user left them unchanged.
 */
EditorUi.prototype.showLinkDialog = function(value, btnLabel, fn,
	showNewWindowOption, linkTarget, mixed)
{
	var dlg = new LinkDialog(this, value, btnLabel, fn, mixed);
	this.showDialog(dlg.container, 420, null, true, true);
	dlg.init();
};

/**
 * Shows the given exported data with the given filename, eg. the JSON of the
 * Export button in the Edit Data dialog. This implementation shows the data in
 * a read-only text dialog.
 */
EditorUi.prototype.showDataExport = function(data, filename)
{
	var dlg = new TextareaDialog(this, mxResources.get('export') + ':', data,
		null, null, mxResources.get('close'));
	dlg.textarea.setAttribute('readonly', 'readonly');
	this.showDialog(dlg.container, 450, 300, true, true);
	dlg.init();
};

/**
 * Hook for the layout of the given dialog of the given kind (pageSetup for
 * PageSetupDialog, editData for EditDataDialog, markup for MarkupDialog),
 * called at the end of their constructors. This implementation does nothing.
 */
EditorUi.prototype.installFormLayout = function(dlg, kind) { };

/**
 * Hides the current menu.
 */
EditorUi.prototype.showDataDialog = function(cell)
{
	// Accepts an array of cells, unwraps arrays with less than two cells
	if (cell instanceof Array)
	{
		cell = (cell.length > 1) ? cell : cell[0];
	}

	if (cell != null && typeof window.EditDataDialog !== 'undefined')
	{
		var dlg = new EditDataDialog(this, cell);
		this.showDialog(dlg.container, 480, 420, true, false, null,
			false, null, new mxRectangle(0, 0, 440, 340), null, 'editData');
		dlg.init();
	}
};

/**
 * Shows the dialog that edits the given formatted text of the given cell
 * (Edit Tooltip, Edit Note) with the given title and calls fn with the new
 * value after Apply. The id names the stored size of the dialog.
 */
EditorUi.prototype.showMarkupDialog = function(cell, title, value, fn, id)
{
	var dlg = new MarkupDialog(this, title, value, fn);
	this.showDialog(dlg.container, 420, 300, true, true, null, null, null,
		new mxRectangle(0, 0, 320, 240), null, id);
	dlg.init();
};

/**
 * Hides the current menu.
 */
EditorUi.prototype.showBackgroundImageDialog = function(apply, img)
{
	apply = (apply != null) ? apply : mxUtils.bind(this, function(image)
	{
		var change = new ChangePageSetup(this, null, image);
		change.ignoreColor = true;
		
		this.editor.graph.model.execute(change);
	});
	
	var newValue = mxUtils.prompt(mxResources.get('backgroundImage'), (img != null) ? img.src : '');
	
	if (newValue != null && newValue.length > 0)
	{
		var img = new Image();
		
		img.onload = function()
		{
			apply(new mxImage(newValue, img.width, img.height), false);
		};
		img.onerror = function()
		{
			apply(null, true);
			mxUtils.alert(mxResources.get('fileNotFound'));
		};
		
		img.src = newValue;
	}
	else
	{
		apply(null);
	}
};

/**
 * Loads the stylesheet for this graph.
 */
EditorUi.prototype.setBackgroundImage = function(image)
{
	this.editor.graph.setBackgroundImage(image);
	this.editor.graph.view.validateBackgroundImage();

	this.fireEvent(new mxEventObject('backgroundImageChanged'));
};

/**
 * Creates the keyboard event handler for the current graph and history.
 */
EditorUi.prototype.confirm = function(msg, okFn, cancelFn)
{
	if (mxUtils.confirm(msg))
	{
		if (okFn != null)
		{
			okFn();
		}
	}
	else if (cancelFn != null)
	{
		cancelFn();
	}
};

/**
 * Creates the keyboard event handler for the current graph and history.
 */
EditorUi.prototype.createOutline = function(wnd)
{
	var outline = new mxOutline(this.editor.graph);

	mxEvent.addListener(window, 'resize', function()
	{
		outline.update(false);
	});
	
	return outline;
};

// The following mappings are bound in createKeyHandler, use
// keyHandler.bindAction to add or replace bindings later.

// Alt+Shift+Keycode mapping to action
EditorUi.prototype.altShiftActions = {
  65: 'connectionArrows', // Alt+Shift+A
  68: 'describeSelection', // Alt+Shift+D
  85: 'textOutline', // Alt+Shift+U
  82: 'clearWaypoints', // Alt+Shift+R
  76: 'editLink', // Alt+Shift+L
  79: 'connectionPoints', // Alt+Shift+O
  75: 'editConnectionPoints', // Alt+Shift+K
  84: 'editTooltip', // Alt+Shift+T
  78: 'editNote', // Alt+Shift+N
  86: 'pasteSize', // Alt+Shift+V
  70: 'copySize', // Alt+Shift+F
  66: 'copyData', // Alt+Shift+B
  69: 'pasteData' // Alt+Shift+E
};

// Ctrl+Alt+Shift+Keycode mapping to action
EditorUi.prototype.ctrlAltShiftActions = {
	70: 'bringForward', // Ctrl+Alt+Shift+F
	66: 'sendBackward', // Ctrl+Alt+Shift+B
	88: 'copyAsSvg' // Ctrl+Alt+Shift+X
};

// Ctrl+Alt+Keycode mapping to action
EditorUi.prototype.ctrlAltActions = {
	88: 'copyAsImage' // Ctrl+Alt+X
};

// Alt+Keycode mapping to action, empty by default
EditorUi.prototype.altActions = {};

/**
 * Key codes of the US layout for the physical keys (KeyboardEvent.code) of
 * letters, digits, punctuation and the numeric keypad (see
 * EditorUi.createUsKeyEvent).
 */
EditorUi.usKeyCodes = (function()
{
	var codes = {Minus: 189, Equal: 187, BracketLeft: 219, BracketRight: 221,
		Backslash: 220, Semicolon: 186, Quote: 222, Comma: 188, Period: 190,
		Slash: 191, Backquote: 192, NumpadMultiply: 106, NumpadAdd: 107,
		NumpadSubtract: 109, NumpadDecimal: 110, NumpadDivide: 111};

	for (var i = 0; i < 26; i++)
	{
		codes['Key' + String.fromCharCode(65 + i)] = 65 + i;
	}

	for (var i = 0; i < 10; i++)
	{
		codes['Digit' + i] = 48 + i;
		codes['Numpad' + i] = 96 + i;
	}

	return codes;
})();

/**
 * Returns true if the given key event is part of an IME composition, where
 * keystrokes must not run shortcuts.
 */
EditorUi.isComposingKeyEvent = function(evt)
{
	return evt != null && (evt.isComposing || evt.keyCode == 229);
};

/**
 * Returns true if the given key event types a character with AltGr on a
 * letter key (eg. AltGr+V for @ on Hungarian layouts, which Windows reports
 * with Ctrl and Alt pressed), where keystrokes must not run shortcuts. AltGr
 * on a letter without a character on the layout reports the letter and runs
 * the shortcut. Option on macOS is not checked as it is used for shortcuts.
 */
EditorUi.isAltGraphKeyEvent = function(evt)
{
	return !mxClient.IS_MAC && evt != null && evt.keyCode >= 65 && evt.keyCode <= 90 &&
		typeof evt.getModifierState === 'function' && evt.getModifierState('AltGraph') &&
		evt.key != null && evt.key.length == 1 &&
		evt.key.toUpperCase() != String.fromCharCode(evt.keyCode);
};

/**
 * Returns an object with the properties of the given key event that the key
 * handler reads, but the key code of the key at the same position on the US
 * layout (see EditorUi.usKeyCodes), or null if the physical key is not known
 * or has the same key code. This allows shortcuts to be resolved for key
 * codes that other layouts do not bind (eg. the punctuation and digits of
 * other layouts or key codes of 0). Keys with the key code of a letter are
 * ignored as their letter was already looked up (eg. Ctrl+Q on AZERTY must
 * not run Ctrl+A).
 */
EditorUi.createUsKeyEvent = function(evt)
{
	var keyCode = (evt != null && typeof evt.code === 'string' &&
		!(evt.keyCode >= 65 && evt.keyCode <= 90) &&
		Object.prototype.hasOwnProperty.call(EditorUi.usKeyCodes, evt.code)) ?
		EditorUi.usKeyCodes[evt.code] : null;

	if (keyCode != null && keyCode != evt.keyCode)
	{
		return {type: evt.type, keyCode: keyCode, which: keyCode, key: evt.key,
			code: evt.code, shiftKey: evt.shiftKey, ctrlKey: evt.ctrlKey,
			altKey: evt.altKey, metaKey: evt.metaKey, target: evt.target,
			srcElement: evt.srcElement, isComposing: false,
			preventDefault: function()
			{
				evt.preventDefault();
			},
			stopPropagation: function()
			{
				evt.stopPropagation();
			}};
	}

	return null;
};

/**
 * Returns true if Escape in the diagram has an effect other than clearing the
 * selection, eg. it cancels a gesture, closes a menu, a popover of the inline
 * toolbar, a note or a tooltip or stops the freehand tool (see keyHandler.escape
 * in createKeyHandler).
 */
EditorUi.prototype.isEscapeHandled = function(evt)
{
	var graph = this.editor.graph;
	var tooltip = (graph.tooltipHandler != null) ? graph.tooltipHandler.div : null;

	return graph.isEditing() || graph.isMouseDown || graph.popupMenuHandler.isMenuShowing() ||
		(this.inlineToolbar != null && this.inlineToolbar.currentPopover != null) ||
		graph.noteBox != null || (tooltip != null && tooltip.style.visibility != 'hidden') ||
		(graph.freehand != null && graph.freehand.isDrawing()) ||
		(this.sidebar != null && this.sidebar.activeDragSource != null &&
		this.sidebar.activeDragSource.isActive());
};

/**
 * Creates the keyboard event handler for the current graph and history.
 */
EditorUi.prototype.createKeyHandler = function(editor)
{
	var editorUi = this;
	var graph = this.editor.graph;
	var keyHandler = new mxKeyHandler(graph);

	var isEventIgnored = keyHandler.isEventIgnored;
	keyHandler.isEventIgnored = function(evt)
	{
		// Ignores Ctrl+, (188) when not content editing to allow
		// browser default (eg. Cmd+, for Chrome settings on macOS)
		if (evt.keyCode == 188 && this.isControlDown(evt) &&
			!this.graph.cellEditor.isContentEditing())
		{
			return true;
		}

		// Handles undo/redo/ctrl+./,/u via action and allows ctrl+b/i
		// only if editing value is HTML (except for FF and Safari)
		// 66, 73 are keycodes for editing actions like bold, italic,
		// handles Ctrl+S (83) also while editing labels
		return !(mxEvent.isShiftDown(evt) && evt.keyCode == 9) &&
			((!this.isControlDown(evt) || mxEvent.isShiftDown(evt) ||
			(evt.keyCode != 90 && evt.keyCode != 89 && evt.keyCode != 188 &&
			evt.keyCode != 190 && evt.keyCode != 85 && evt.keyCode != 83)) &&
			((evt.keyCode != 66 && evt.keyCode != 73) ||
			!this.isControlDown(evt) || (this.graph.cellEditor.isContentEditing() &&
			!mxClient.IS_FF && !mxClient.IS_SF)) &&
			((evt.keyCode != 109 && evt.keyCode != 107) ||
			(!this.isControlDown(evt) && !mxEvent.isShiftDown(evt)) ||
			(!this.graph.cellEditor.isContentEditing() &&
			!mxClient.IS_FF && !mxClient.IS_SF)) &&
			isEventIgnored.apply(this, arguments));
	};
	
	// Ignores graph enabled state but not chromeless state
	keyHandler.isEnabledForEvent = function(evt)
	{
		return (!mxEvent.isConsumed(evt) && this.isGraphEvent(evt) && this.isEnabled() &&
			(editorUi.dialogs == null || editorUi.dialogs.length == 0));
	};
	
	// Routes command-key to control-key on Mac
	keyHandler.isControlDown = function(evt)
	{
		return mxEvent.isControlDown(evt) || (mxClient.IS_MAC && evt.metaKey);
	};

	// Returns the function for the given keystroke: the binding of its key
	// code (getFunction, unchanged), so that layouts such as AZERTY or Dvorak
	// keep the shortcuts on the printed characters, or if nothing is bound
	// for the key code, the binding of the key at the same position on the
	// US layout (KeyboardEvent.code, see EditorUi.createUsKeyEvent), eg. for
	// the punctuation of other layouts. Never resolves a shortcut during an
	// IME composition or for a character typed with AltGr. The resolved
	// function is called with the given event.
	keyHandler.resolveFunction = function(evt)
	{
		var result = null;

		if (!EditorUi.isComposingKeyEvent(evt) && !EditorUi.isAltGraphKeyEvent(evt))
		{
			result = this.getFunction(evt);

			if (result == null)
			{
				var usEvt = EditorUi.createUsKeyEvent(evt);

				if (usEvt != null && !this.isEventIgnored(usEvt))
				{
					result = this.getFunction(usEvt);
				}
			}
		}

		return result;
	};

	// Same as mxKeyHandler.keyDown with resolveFunction and no shortcuts
	// (incl. escape) during an IME composition
	keyHandler.keyDown = function(evt)
	{
		if (this.isEnabledForEvent(evt) && !EditorUi.isComposingKeyEvent(evt))
		{
			// Cancels the editing if escape is pressed
			if (evt.keyCode == 27 /* Escape */)
			{
				this.escape(evt);
			}
			// Invokes the function for the keystroke
			else if (!this.isEventIgnored(evt))
			{
				// Keystrokes outside the container (eg. on the page) do not reach
				// onKeyPress, which types the others into a shape picker
				if (!mxUtils.isAncestorNode(graph.container, mxEvent.getSource(evt)) &&
					editorUi.typeIntoShapePicker(evt))
				{
					return;
				}

				var boundFunction = this.resolveFunction(evt);

				if (boundFunction != null)
				{
					boundFunction(evt);
					mxEvent.consume(evt);
				}
			}
		}
	};

	var thread = null;
	var sizeGuidesThread = null;

	// Helper function to commit a pending cursor-key move, but not a move
	// with the mouse or a finger (eg. if another finger starts a pinch)
	function commitNudge()
	{
		if (thread != null)
		{
			window.clearTimeout(thread);
			thread = null;

			var handler = graph.graphHandler;

			if (handler != null && handler.first != null)
			{
				var scale = graph.getView().scale;
				var dx = handler.roundLength(handler.currentDx / scale);
				var dy = handler.roundLength(handler.currentDy / scale);
				handler.moveCells(handler.cells, dx, dy);
				handler.reset();
			}
		}
	};

	// Commits pending cursor-key moves before mouse gestures are processed
	// so that panning or rubberband selection does not continue the open
	// move session with a delta relative to the keyboard anchor point
	var graphFireMouseEvent = graph.fireMouseEvent;

	graph.fireMouseEvent = function(evtName, me, sender)
	{
		if (evtName == mxEvent.MOUSE_DOWN)
		{
			commitNudge();
		}

		graphFireMouseEvent.apply(this, arguments);
	};

	// Helper function to move cells with the cursor keys
	function nudge(keyCode, stepSize, resize)
	{
		if (!graph.isSelectionEmpty() && graph.isEnabled())
		{
			// Default nudge respects the document unit (1px for points)
			stepSize = (stepSize != null) ? stepSize : Editor.getCursorMoveStep(graph.view.unit);

			var cells = graph.getCompositeParents(graph.getSelectionCells());
			var cell = (cells.length > 0) ? cells[0] : null;

			if (cell != null)
			{
				if (resize)
				{
					// Resizes all selected vertices and fires cellsArranged
					// (see Graph.beginArrange)
					var arrange = graph.beginArrange();
					try
					{
						for (var i = 0; i < cells.length; i++)
						{
							if (graph.getModel().isVertex(cells[i]) && graph.isCellResizable(cells[i]))
							{
								var geo = graph.getCellGeometry(cells[i]);
								
								if (geo != null)
								{
									geo = geo.clone();
									
									if (keyCode == 37)
									{
										geo.width = Math.max(0, geo.width - stepSize);
									}
									else if (keyCode == 38)
									{
										geo.height = Math.max(0, geo.height - stepSize);
									}
									else if (keyCode == 39)
									{
										geo.width += stepSize;
									}
									else if (keyCode == 40)
									{
										geo.height += stepSize;
									}
									
									graph.keepResizeCenter(cells[i], geo);
									graph.getModel().setGeometry(cells[i], geo);
								}
							}
						}
					}
					finally
					{
						graph.endArrange(arrange);
					}

					// Shows the guides for the size and the moved edge of a single shape
					// until the keys pause, like a move (see commitNudge)
					var vertexHandler = (cells.length == 1) ?
						graph.selectionCellsHandler.getHandler(cell) : null;

					if (vertexHandler != null && vertexHandler.showSizeGuides != null)
					{
						vertexHandler.showSizeGuides((keyCode == 37 || keyCode == 39) ? 4 : 6);

						if (sizeGuidesThread != null)
						{
							window.clearTimeout(sizeGuidesThread);
						}

						sizeGuidesThread = window.setTimeout(function()
						{
							sizeGuidesThread = null;
							vertexHandler.destroySizeGuides();
						}, 400);
					}
				}
				else
				{
					// Moves vertices up/down in a stack layout
					var parent = graph.model.getParent(cell);
					var scale = graph.getView().scale;
					var layout = null;

					if (graph.getSelectionCount() == 1 && graph.model.isVertex(cell) &&
						graph.layoutManager != null && !graph.isCellLocked(cell))
					{
						layout = graph.layoutManager.getLayout(parent);
					}
					
					if (layout != null && layout.constructor == mxStackLayout)
					{
						var index = parent.getIndex(cell);
						
						if (keyCode == 37 || keyCode == 38)
						{
							graph.model.add(parent, cell, Math.max(0, index - 1));
						}
						else if (keyCode == 39 ||keyCode == 40)
						{
							graph.model.add(parent, cell, Math.min(graph.model.getChildCount(parent), index + 1));
						}
					}
					else
					{
						var handler = graph.graphHandler;

						if (handler != null)
						{
							if (handler.first == null)
							{
								handler.start(cell, 0, 0, graph.getMovableCells(cells));
							}

							if (handler.first != null)
							{
								var dx = 0;
								var dy = 0;
								
								if (keyCode == 37)
								{
									dx = -stepSize;
								}
								else if (keyCode == 38)
								{
									dy = -stepSize;
								}
								else if (keyCode == 39)
								{
									dx = stepSize;
								}
								else if (keyCode == 40)
								{
									dy = stepSize;
								}

								handler.currentDx += dx * scale;
								handler.currentDy += dy * scale;
								handler.checkPreview();
								handler.updatePreview();

								// Shows the guides where the cells are aligned
								if (handler.guide != null && handler.bounds != null)
								{
									handler.guide.moveExact(handler.bounds,
										new mxPoint(handler.currentDx, handler.currentDy));
								}
							}

							// Groups move steps in undoable change
							if (thread != null)
							{
								window.clearTimeout(thread);
							}

							thread = window.setTimeout(commitNudge, 400);
						}
					}
				}
			}
		}
	};
	
	// Overridden to handle special alt+shift+cursor keyboard shortcuts
	var directions = {37: mxConstants.DIRECTION_WEST, 38: mxConstants.DIRECTION_NORTH,
		39: mxConstants.DIRECTION_EAST, 40: mxConstants.DIRECTION_SOUTH};
	var keyHandlerGetFunction = keyHandler.getFunction;

	keyHandler.getFunction = function(evt)
	{
		var alt = mxEvent.isAltDown(evt);

		if (graph.isEnabled())
		{
			// Keystrokes bound with Alt take precedence over the cursor keys
			var result = (alt) ? keyHandlerGetFunction.apply(this, arguments) : null;

			if (result != null)
			{
				return result;
			}
			else if (evt.key == '/' && !this.isControlDown(evt) && !alt)
			{
				return function()
				{
					editorUi.openSearch();
				};
			}
			// Shift+F10 and the Menu key show the context menu
			else if ((evt.keyCode == 121 /* F10 */ && mxEvent.isShiftDown(evt) &&
				!this.isControlDown(evt) && !alt) || evt.key == 'ContextMenu')
			{
				return function()
				{
					editorUi.showContextMenu();
				};
			}
			// Shift+Cursor moves the focus out of the diagram without a selection
			// like outside of the diagram (see focusTabStopInDirection)
			else if (directions[evt.keyCode] != null && graph.isSelectionEmpty() &&
				mxEvent.isShiftDown(evt) && !this.isControlDown(evt) && !alt)
			{
				return function()
				{
					editorUi.focusTabStopInDirection(graph.container, evt.keyCode);
				};
			}
			else if (directions[evt.keyCode] != null && !graph.isSelectionEmpty())
			{
				// On macOS, Control+Cursor is used by Expose so allow for Alt+Control to resize
				if (!this.isControlDown(evt) && mxEvent.isShiftDown(evt) && mxEvent.isAltDown(evt))
				{
					if (graph.model.isVertex(graph.getSelectionCell()))
					{
						return function()
						{
							// The copy counts for the recent shapes like an insert
							var cells = editorUi.collectRecentShapesOfCopies(function()
							{
								return graph.connectVertex(graph.getSelectionCell(), directions[evt.keyCode],
									graph.defaultEdgeLength, evt, true);
							});
			
							if (cells != null && cells.length > 0)
							{
								if (cells.length == 1 && graph.model.isEdge(cells[0]))
								{
									graph.setSelectionCell(graph.model.getTerminal(cells[0], false));
								}
								else
								{
									graph.setSelectionCell(cells[cells.length - 1]);
								}

								graph.scrollCellToVisible(graph.getSelectionCell());
								
								if (editorUi.hoverIcons != null)
								{
									editorUi.hoverIcons.update(graph.view.getState(graph.getSelectionCell()));
								}
							}
						};
					}
				}
				else
				{
					// Avoids consuming event if no vertex is selected by returning null below
					// Cursor keys move and resize (ctrl) cells
					if (this.isControlDown(evt))
					{
						return function()
						{
							nudge(evt.keyCode, (mxEvent.isShiftDown(evt)) ? graph.gridSize : null, true);
						};
					}
					// Alt+Cursor selects the nearest cell in that direction and Shift+Cursor
					// moves by the grid size, or the other way around with shiftArrowSelect,
					// where Shift+Cursor moves the focus out of the diagram if there is no
					// cell in that direction
					else if (alt || mxEvent.isShiftDown(evt))
					{
						return function()
						{
							if (alt == editorUi.shiftArrowSelect)
							{
								nudge(evt.keyCode, graph.gridSize);
							}
							else
							{
								// Ends a pending move of the selection before it changes
								commitNudge();

								if (!editorUi.selectCellInDirection(evt.keyCode) && !alt)
								{
									editorUi.focusTabStopInDirection(graph.container, evt.keyCode);
								}
							}
						};
					}
					else
					{
						return function()
						{
							nudge(evt.keyCode);
						};
					}
				}
			}
		}

		// Keystrokes with Alt are only handled if the graph is enabled
		return (alt) ? null : keyHandlerGetFunction.apply(this, arguments);
	};

	// Binds keystrokes to actions. The binding checks the enabled state of
	// the action but consumes the event if the action is disabled.
	keyHandler.bindAction = mxUtils.bind(this, function(code, control, key, shift, alt)
	{
		var action = this.actions.get(key);
		
		if (action != null)
		{
			keyHandler.bindKey(code, function()
			{
				if (action.isEnabled())
				{
					var dialog = editorUi.dialog;
					action.funct.apply(this, arguments);

					// Moves the focus into a dialog that the action opened, eg. Print
					editorUi.focusOpenedDialog(dialog);
				}
			}, ((control) ? mxKeyHandler.CONTROL : 0) |
				((shift) ? mxKeyHandler.SHIFT : 0) |
				((alt) ? mxKeyHandler.ALT : 0));
		}
	});

	// Binds the keystrokes of the given Alt mapping to actions
	var bindAltActions = function(actions, control, shift)
	{
		for (var code in actions)
		{
			keyHandler.bindAction(code, control, actions[code], shift, true);
		}
	};

	var ui = this;
	var keyHandlerEscape = keyHandler.escape;
	keyHandler.escape = function(evt)
	{
		// Escape in the diagram clears the selection if it has no other effect
		var clear = mxUtils.isAncestorNode(graph.container, mxEvent.getSource(evt)) &&
			!graph.isSelectionEmpty() && !ui.isEscapeHandled(evt);
		keyHandlerEscape.apply(this, arguments);

		if (clear)
		{
			graph.clearSelection();

			// Shows the focus ring of the diagram, which got the focus from the
			// selected cell (see installTypingShim)
			if (document.activeElement == graph.container)
			{
				graph.container.classList.add('geFocusVisible');
			}
		}
	};

	// Ignores enter keystroke. Remove this line if you want the
	// enter keystroke to stop editing. N, W, T are reserved.
	keyHandler.enter = function() {};
	
	keyHandler.bindControlShiftKey(36, function() { graph.exitGroup(); }); // Ctrl+Shift+Home
	keyHandler.bindControlShiftKey(35, function() { graph.enterGroup(); }); // Ctrl+Shift+End
	keyHandler.bindShiftKey(36, function() { graph.home(); }); // Ctrl+Shift+Home
	keyHandler.bindKey(35, function() { graph.refresh(); }); // End
	keyHandler.bindAction(80, true, 'print'); // Ctrl+P
	
	// Zoom keys are best effort for international keyboards, the actual
	// US keycodes for + is 61 and - is 173. Keypad + is 107 and - is 109.
	keyHandler.bindAction(107, true, 'zoomIn'); // Ctrl+Plus (Numpad)
	keyHandler.bindAction(109, true, 'zoomOut'); // Ctrl+Minus (Numpad)
	keyHandler.bindAction(61, true, 'zoomIn'); // Ctrl +   tested by DB, firefox only.
	keyHandler.bindAction(187, true, 'zoomIn'); // Ctrl + (US)   tested by DB, chrome and desktop
	keyHandler.bindAction(222, true, 'zoomIn'); // Ctrl Minus (CH: '/?)  tested by GA, CH keyboard
	keyHandler.bindAction(173, true, 'zoomOut'); // Ctrl - (US)   tested by DB, firefox only.
	keyHandler.bindAction(189, true, 'zoomOut'); // Ctrl Slash (CH: -/_)   tested by DB, chrome and desktop
	bindAltActions(this.altActions, false, false);
	bindAltActions(this.altShiftActions, false, true);
	bindAltActions(this.ctrlAltActions, true, false);
	bindAltActions(this.ctrlAltShiftActions, true, true);
	
	if (!this.editor.chromeless || this.editor.editable)
	{
		keyHandler.bindAction(79, true, 'outline', true); // Ctrl+Shift+O
		keyHandler.bindControlKey(36, function() { if (graph.isEnabled()) { graph.foldCells(true); }}); // Ctrl+Home
		keyHandler.bindControlKey(35, function() { if (graph.isEnabled()) { graph.foldCells(false); }}); // Ctrl+End
		keyHandler.bindControlKey(13, function() { ui.ctrlEnter(); }); // Ctrl+Enter
		keyHandler.bindShiftKey(13, function() { ui.focusFormatPanel(); }); // Shift+Enter
		keyHandler.bindAction(8, false, 'delete'); // Backspace
		keyHandler.bindAction(8, true, 'deleteAll'); // Ctrl+Backspace
		keyHandler.bindAction(8, false, 'deleteLabels', true); // Shift+Backspace
		keyHandler.bindAction(46, false, 'delete'); // Delete
		keyHandler.bindAction(46, true, 'deleteAll'); // Ctrl+Delete
		keyHandler.bindAction(46, false, 'deleteLabels', true); // Shift+Delete
		keyHandler.bindAction(36, false, 'resetView'); // Home
		keyHandler.bindAction(72, true, 'fitWindow', true); // Ctrl+Shift+H
		keyHandler.bindAction(74, true, 'fitPage'); // Ctrl+J
		keyHandler.bindAction(74, true, 'fitTwoPages', true); // Ctrl+Shift+J
		keyHandler.bindAction(48, true, 'customZoom'); // Ctrl+0
		keyHandler.bindAction(82, true, 'turn'); // Ctrl+R
		keyHandler.bindAction(82, true, 'clearDefaultStyle', true); // Ctrl+Shift+R
		keyHandler.bindAction(83, true, 'save'); // Ctrl+S
		keyHandler.bindAction(83, true, 'saveAs', true); // Ctrl+Shift+S
		keyHandler.bindAction(65, true, 'selectAll'); // Ctrl+A
		keyHandler.bindAction(65, true, 'selectNone', true); // Ctrl+A
		if (urlParams['dev'] != '1')
		{
			keyHandler.bindAction(73, true, 'selectVertices', true); // Ctrl+Shift+I
		}
		keyHandler.bindAction(69, true, 'selectEdges', true); // Ctrl+Shift+E
		keyHandler.bindAction(69, true, 'editStyle'); // Ctrl+E
		keyHandler.bindAction(66, true, 'bold'); // Ctrl+B
		keyHandler.bindAction(66, true, 'toBack', true); // Ctrl+Shift+B
		keyHandler.bindAction(70, true, 'toFront', true); // Ctrl+Shift+F
		keyHandler.bindAction(68, true, 'duplicate'); // Ctrl+D
		keyHandler.bindAction(68, true, 'setAsDefaultStyle', true); // Ctrl+Shift+D   
		keyHandler.bindAction(90, true, 'undo'); // Ctrl+Z
		keyHandler.bindAction(90, true, 'redo', true); // Ctrl+Shift+Z
		keyHandler.bindAction(89, true, 'redo'); // Ctrl+Y
		keyHandler.bindAction(89, true, 'autosize', true); // Ctrl+Shift+Y
		keyHandler.bindAction(88, true, 'cut'); // Ctrl+X
		keyHandler.bindAction(67, true, 'copy'); // Ctrl+C
		keyHandler.bindAction(86, true, 'paste'); // Ctrl+V
		keyHandler.bindAction(71, true, 'group'); // Ctrl+G
		keyHandler.bindAction(77, true, 'editData'); // Ctrl+M
		keyHandler.bindAction(71, true, 'grid', true); // Ctrl+Shift+G
		keyHandler.bindAction(73, true, 'italic'); // Ctrl+I
		keyHandler.bindAction(76, true, 'lockUnlock'); // Ctrl+L
		keyHandler.bindAction(76, true, 'layers', true); // Ctrl+Shift+L
		keyHandler.bindAction(80, true, 'format', true); // Ctrl+Shift+P
		keyHandler.bindAction(85, true, 'underline'); // Ctrl+U
		keyHandler.bindAction(85, true, 'ungroup', true); // Ctrl+Shift+U
		keyHandler.bindAction(109, true, 'decreaseFontSize', true); // Ctrl+Shift+Minus
		keyHandler.bindAction(107, true, 'increaseFontSize', true); // Ctrl+Shift+Plus
		keyHandler.bindAction(219, true, 'decreaseFontSize', true); // Ctrl+{
		keyHandler.bindAction(221, true, 'increaseFontSize', true); // Ctrl+}
		keyHandler.bindAction(190, true, 'superscript'); // Ctrl+.
		keyHandler.bindAction(188, true, 'subscript'); // Ctrl+,
		keyHandler.bindAction(13, false, 'keyPressEnter'); // Enter
		keyHandler.bindKey(113, function() { if (graph.isEnabled()) { graph.startEditingAtCell(); }}); // F2
	}

	// Ctrl+Alt+P shows the omnibox only where it is enabled; elsewhere the
	// keystroke does what it did before (eg. AltGr+P types a character)
	var keyHandlerGetOmniboxFunction = keyHandler.getFunction;

	keyHandler.getFunction = function(evt)
	{
		if (evt.keyCode == 80 && this.isControlDown(evt) && mxEvent.isAltDown(evt) &&
			!mxEvent.isShiftDown(evt) && graph.isEnabled() && editorUi.isOmniboxEnabled())
		{
			return function()
			{
				editorUi.actions.get('searchActions').funct();
			};
		}

		return keyHandlerGetOmniboxFunction.apply(this, arguments);
	};

	// The keys of the Hand tool (setPanMode) where it is offered: H turns it
	// on and V (the action selectTool, Select as in other editors) leaves it
	// and ends drawing where the letters of the tools work (nothing selected,
	// so that both type into a selected label, no shape picker, and nothing
	// else bound to the key, eg. by keyboardShortcuts) and no gesture runs (a
	// connection dragged from a hover arrow would end in the Hand tool, which
	// masks only a new mouse down), the letter of another tool (eg. A, D or
	// X) leaves it and picks that tool where the graph is enabled (the app
	// makes the Hand read-only, where the tools are disabled and their
	// letters do nothing, as in Read-only, but V leaves it as Select does)
	var keyHandlerGetHandFunction = keyHandler.getFunction;

	keyHandler.getFunction = function(evt)
	{
		var fn = keyHandlerGetHandFunction.apply(this, arguments);
		var letter = evt != null && evt.keyCode >= 65 && evt.keyCode <= 90 &&
			!mxEvent.isControlDown(evt) && !mxEvent.isMetaDown(evt) &&
			!mxEvent.isAltDown(evt) && !mxEvent.isShiftDown(evt);

		if (letter && !graph.isEditing() && editorUi.isHandToolEnabled())
		{
			var select = (evt.keyCode == 86 /* V */) ? editorUi.actions.get('selectTool') : null;

			if (fn == null && (evt.keyCode == 72 /* H */ || select != null) &&
				graph.isSelectionEmpty() && !editorUi.isShapePickerVisible() &&
				!graph.isMouseDown)
			{
				return function()
				{
					if (select != null)
					{
						select.funct();
					}
					else
					{
						editorUi.setPanMode(true);
					}
				};
			}
			else if (fn != null && editorUi.isPanMode() && graph.isEnabled())
			{
				return function()
				{
					editorUi.setPanMode(false);

					return fn.apply(this, arguments);
				};
			}
		}

		return fn;
	};

	return keyHandler;
};

/**
 * Adds a handler for showing a menu in the given element.
 */
EditorUi.prototype.createMenuElement = function(label, funct, clickFn)
{
	var elt = document.createElement('a');
	this.addMenuHandler(elt, funct, clickFn);
	mxUtils.write(elt, label);
	elt.className = 'geItem';
	
	return elt;
};

/**
 * Adds a handler for showing a menu in the given element.
 */
EditorUi.prototype.addMenuHandler = function(elt, funct, clickFn, handleKeyUp)
{
	if (funct != null)
	{
		var button = elt.nodeName != 'INPUT';
		var showingMenu = null;
		var show = true;

		var clickHandler = mxUtils.bind(this, function(evt)
		{
			if (clickFn != null)
			{
				clickFn(evt);
			}

			if (!mxEvent.isConsumed(evt) && show &&
				(elt.enabled == null || elt.enabled))
			{
				this.editor.graph.popupMenuHandler.hideMenu();
				var menu = new mxPopupMenu(funct);
				menu.smartSeparators = true;
				menu.showDisabled = true;
				menu.autoExpand = true;
				
				// Disables autoexpand and destroys menu when hidden
				menu.hideMenu = mxUtils.bind(this, function()
				{
					mxPopupMenu.prototype.hideMenu.apply(menu, arguments);
					this.resetCurrentMenu();
					showingMenu = null;
					menu.destroy();

					if (button)
					{
						elt.setAttribute('aria-expanded', 'false');
					}
				});

				if (!this.menus.autoPopup &&
					this.currentMenu != null)
				{
					this.hideCurrentMenu();
				}

				var offset = mxUtils.getOffset(elt);
				menu.popup(offset.x, offset.y + elt.offsetHeight, null, evt);
				this.setCurrentMenu(menu, elt);
				showingMenu = menu

				// Keystrokes in the menu move to the previous and next menu and
				// focus the diagram after an action (see mxPopupMenu.keyDown) or
				// the window or dialog that the action opened, eg. Layers or Print
				if (button && menu.isMenuShowing())
				{
					var windows = this.getVisibleWindows();
					var dialog = this.dialog;
					var menuRestoreFocus = menu.restoreFocus;

					elt.setAttribute('aria-expanded', 'true');
					menu.actionFocus = this.editor.graph.container;
					menu.restoreFocus = mxUtils.bind(this, function()
					{
						if (!this.focusOpenedWindow(windows) &&
							!this.focusOpenedDialog(dialog))
						{
							menuRestoreFocus.apply(menu, arguments);
						}
					});

					menu.moveToSiblingMenu = mxUtils.bind(this, function(previous, keyEvent)
					{
						var next = this.focusSiblingMenu(elt, previous);

						if (next != null)
						{
							next.showMenuWithKeyboard(keyEvent);
						}

						return next != null;
					});
				}
			}
			
			if (!handleKeyUp)
			{
				mxEvent.consume(evt);
			}
		});
		
		// Shows menu automatically while in expanded state
		mxEvent.addListener(elt, 'mousemove', mxUtils.bind(this, function(evt)
		{
			if (this.menus.autoPopup && this.currentMenu != null &&
				this.currentMenuElt != elt && this.currentMenuElt != null)
			{
				var temp = this.currentMenuElt;
				this.hideCurrentMenu();

				if (temp.parentNode == elt.parentNode && elt.nodeName != 'INPUT')
				{
					clickHandler(evt);
				}
			}
		}));
		
		// Hides menu if already showing and prevents focus
        mxEvent.addListener(elt, (mxClient.IS_POINTER) ? 'pointerdown' : 'mousedown',
        	mxUtils.bind(this, function(evt)
		{
			if (!this.menus.autoPopup && this.currentMenu != null &&
				this.currentMenuElt != elt && mxEvent.isMouseEvent(evt))
			{
				this.hideCurrentMenu();
			}

			show = this.currentMenu == null;

			if (mxEvent.getSource(evt).nodeName != 'INPUT')
			{
				evt.preventDefault();
			}
			else
			{
				evt.stopPropagation();
			}
		}));

		mxEvent.addListener(elt, 'click', mxUtils.bind(this, function(evt)
		{
			clickHandler(evt);
			show = true;
		}));

		// Opens the menu with Enter, Space, Arrow Down or Arrow Up (last item)
		// and moves the focus into it, Arrow Left and Right move the focus to
		// the previous and next menu, eg. in the menubar (see mxPopupMenu.keyDown)
		if (button)
		{
			elt.setAttribute('role', 'button');
			elt.setAttribute('aria-haspopup', 'menu');
			elt.setAttribute('aria-expanded', 'false');

			if (!elt.hasAttribute('tabindex'))
			{
				elt.setAttribute('tabindex', '0');
			}

			elt.showMenuWithKeyboard = mxUtils.bind(this, function(evt, last)
			{
				this.hideCurrentMenu();
				show = true;
				clickHandler(evt);

				if (showingMenu != null)
				{
					showingMenu.returnFocus = elt;
					showingMenu.focusFirstItem(last);
				}
			});

			mxEvent.addListener(elt, 'keydown', mxUtils.bind(this, function(evt)
			{
				if (!mxEvent.isAltDown(evt) && !mxEvent.isControlDown(evt) &&
					!mxEvent.isMetaDown(evt))
				{
					if (evt.keyCode == 13 /* Enter */ || evt.keyCode == 32 /* Space */)
					{
						elt.showMenuWithKeyboard(evt);
						mxEvent.consume(evt);
					}
					// Moves to the control above or below in the same part of the user
					// interface, eg. in the format panel, or opens the menu with the focus
					// on its first or last item, eg. in the menubar. Shift+arrow keys only
					// move the focus (see isArrowKeyEvent).
					else if ((evt.keyCode == 38 /* Up */ || evt.keyCode == 40 /* Down */) &&
						!mxEvent.isShiftDown(evt))
					{
						if (this.dialog != null || !this.focusTabStopInDirection(elt, evt.keyCode, true))
						{
							elt.showMenuWithKeyboard(evt, evt.keyCode == 38);
						}

						mxEvent.consume(evt);
					}
					// Moves to the control in that direction in the same part of the
					// user interface, eg. in a toolbar, or wraps around to the first or
					// last menu, eg. in the menubar
					else if ((evt.keyCode == 37 /* Left */ || evt.keyCode == 39 /* Right */) &&
						!mxEvent.isShiftDown(evt) && ((this.dialog == null &&
						this.focusTabStopInDirection(elt, evt.keyCode, true)) ||
						this.focusSiblingMenu(elt, evt.keyCode == 37) != null))
					{
						mxEvent.consume(evt);
					}
				}
			}));
		}

		if (handleKeyUp)
		{
			// Arrow keys only move the focus (see focusTabStopInDirection)
			mxEvent.addListener(elt, 'focus', mxUtils.bind(this, function(evt)
			{
				if (!this.arrowFocus)
				{
					clickHandler(evt);
					show = true;
				}
			}));

			mxEvent.addListener(elt, 'blur', mxUtils.bind(this, function(evt)
			{
				if (this.currentMenu == showingMenu)
				{
					this.hideCurrentMenu();
				}
			}));

			// Keys that do not change the text, eg. Shift after Shift+Arrow Down
			// moved the focus here, keep the menu as it is
			mxEvent.addListener(elt, 'keyup', mxUtils.bind(this, function(evt)
			{
				if ((evt.keyCode >= 37 /* Left */ && evt.keyCode <= 40 /* Down */) ||
					(evt.keyCode >= 16 /* Shift */ && evt.keyCode <= 18 /* Alt */) ||
					evt.keyCode == 91 || evt.keyCode == 93 || evt.keyCode == 224 /* Meta */)
				{
					return;
				}

				this.hideCurrentMenu();

				if (evt.keyCode != 13 /* Enter */ &&
					evt.keyCode != 27 /* Escape */)
				{
					clickHandler(evt);
					show = true;
				}
			}));
		}
	}
};

/**
 * Moves the focus to the previous or next visible element with a menu next
 * to the given element, eg. in the menubar, and returns it or null if there
 * is none (see addMenuHandler).
 */
EditorUi.prototype.focusSiblingMenu = function(elt, previous)
{
	var elts = [];

	if (elt.parentNode != null)
	{
		for (var child = elt.parentNode.firstChild; child != null; child = child.nextSibling)
		{
			if (child.showMenuWithKeyboard != null && child.getClientRects().length > 0)
			{
				elts.push(child);
			}
		}
	}

	var index = mxUtils.indexOf(elts, elt);
	var next = (index >= 0 && elts.length > 1) ? elts[(index +
		((previous) ? elts.length - 1 : 1)) % elts.length] : null;

	if (next != null)
	{
		next.focus();
	}

	return next;
};

/**
 * Adds a submenu to this menubar.
 */
EditorUi.prototype.addShapePicker = function(elt, vertical)
{
	var graph = this.editor.graph;

	mxEvent.addListener(elt, 'click', mxUtils.bind(this, function(evt)
	{
		if (this.isShapePickerVisible())
		{
			this.hideShapePicker();
		}
		// Not while the graph is disabled (eg. a locked diagram, where Simple
		// and Sketch only grey the button out) or the button is disabled with
		// Insert (Toolbar.followInsertMenu, jgraph/drawio#5865)
		else if (graph.isEnabled() && elt.enabled !== false)
		{
			var off = mxUtils.getOffset(elt);
			
			if (Editor.inlineFullscreen || this.embedViewport == null)
			{
				if (vertical)
				{
					off.x -= this.diagramContainer.offsetLeft + 30;
					off.y = elt.offsetHeight - 2;
				}
				else
				{
					off.x += 16 + elt.offsetHeight +
						this.sketchPickerMenuElt.offsetWidth / 2;
					off.y += 20;
				}
			}
			else
			{
				off.x = 0;
				off.y = elt.offsetTop;
			}

			this.showShapePicker(Math.max(this.diagramContainer.scrollLeft + Math.max(24, off.x)),
				this.diagramContainer.scrollTop + off.y, null, null, null, null,
				mxUtils.bind(this, function(cells)
			{
				return graph.getCenterInsertPoint(graph.getBoundingBoxFromGeometry(cells, true));
			}), vertical, false);
		}

		mxEvent.consume(evt);
	}));
};


/**
 * Adds a submenu to this menubar.
 */
EditorUi.prototype.createZoomInput = function(readOnly)
{
	var zoomInput = document.createElement('input');
	zoomInput.className = 'geButton geZoomInput';
	zoomInput.style.backgroundImage = 'url(' + Editor.thinExpandImage + ')';
	zoomInput.setAttribute('type', 'text')
	zoomInput.setAttribute('value', '100%')
	var zoomMenu = this.menus.get('viewZoom');
	
	this.dependsOnLanguage(mxUtils.bind(this, function()
	{
		zoomInput.setAttribute('title',
			mxResources.get('zoom') +
				' (Ctrl+Mousewheel)');
	}));

	if (readOnly || mxClient.IS_TOUCH)
	{
		zoomInput.setAttribute('readonly', 'true');
	}
	
	var consumeEvent = false;

	mxEvent.addGestureListeners(zoomInput, mxUtils.bind(this, function(evt)
	{
		consumeEvent = false;

		if (!mxClient.IS_TOUCH && mxEvent.getSource(evt) == zoomInput &&
			document.activeElement != zoomInput)
		{
			zoomInput.focus();

			if (mxClient.IS_GC || mxClient.IS_FF)
			{
				zoomInput.select();
			}
			else
			{
				document.execCommand('selectAll', false, null);
			}

			consumeEvent = true;
		}
	}), mxUtils.bind(this, function(evt)
	{
		if (mxEvent.getSource(evt) == zoomInput &&
			consumeEvent)
		{
			mxEvent.consume(evt);
		}
	}), mxUtils.bind(this, function(evt)
	{
		if (consumeEvent)
		{
			mxEvent.consume(evt);
			consumeEvent = false;
		}
	}));

	this.addMenuHandler(zoomInput, zoomMenu.funct);

	// Updates the label if the scale changes
	(mxUtils.bind(this, function(elt)
	{
		// Adds shift+/alt+click on zoom label
		mxEvent.addListener(elt, 'click', mxUtils.bind(this, function(evt)
		{
			if (mxEvent.isAltDown(evt))
			{
				this.hideCurrentMenu();
				this.actions.get('customZoom').funct();
				mxEvent.consume(evt);
			}
			else if (mxEvent.isShiftDown(evt))
			{
				this.hideCurrentMenu();
				this.actions.get('smartFit').funct();
				mxEvent.consume(evt);
			}
		}));

		var updateZoom = mxUtils.bind(this, function(sender, evt, f)
		{
			f = (f != null) ? f : 1;
			zoomInput.value = Math.round(this.editor.graph.view.scale * 100 * f) + '%';

			if (document.activeElement == zoomInput)
			{
				this.editor.graph.container.focus();
			}
		});

		// Handles enter and tab on zoom input field
		mxEvent.addListener(zoomInput, 'keydown', mxUtils.bind(this, function(evt)
		{
			if (evt.keyCode == 27 || evt.keyCode == 13 || evt.keyCode == 9)
			{
				// The value is read first as the blur resets it (see updateZoom)
				var value = parseInt(zoomInput.value);

				// Tab moves the focus before the zoom changes, which focuses the
				// diagram if the zoom input still has the focus (see updateZoom),
				// or leaves an editor in a frame at the ends of the order
				var leave = evt.keyCode == 9 && this.isTabOrderEnd(zoomInput, mxEvent.isShiftDown(evt));

				if (leave)
				{
					this.focusFrameExit(mxEvent.isShiftDown(evt));
				}
				else if (evt.keyCode == 9)
				{
					this.moveTabFocus(mxEvent.isShiftDown(evt), mxUtils.bind(this, function()
					{
						return this.focusAdjacentTabStop(zoomInput, mxEvent.isShiftDown(evt));
					}));
				}

				if (evt.keyCode == 27 || isNaN(value))
				{
					updateZoom();
				}
				else
				{
					this.editor.graph.zoomTo(value / 100);
				}

				this.hideCurrentMenu();

				if (!leave)
				{
					mxEvent.consume(evt);
				}
			}
		}));

		this.editor.graph.view.addListener(mxEvent.EVENT_SCALE, updateZoom);
		this.editor.addListener('resetGraphView', updateZoom);
		this.editor.addListener('pageSelected', updateZoom);
		mxEvent.addListener(zoomInput, 'blur', updateZoom);

		// Zoom Preview
		this.editor.graph.addListener('zoomPreview', mxUtils.bind(this, function(sender, evt)
		{
			updateZoom(sender, evt, evt.getProperty('factor'));
		}));
	}))(zoomInput);
	
	return zoomInput;
};

/**
 * Creates the keyboard event handler for the current graph and history.
 */
EditorUi.prototype.createHelpIcon = function(href, noCssClass)
{
	var link = document.createElement('img');
	link.setAttribute('src', Editor.helpImage);
	link.setAttribute('title', mxResources.get('help') + ' (' + href + ')');
	link.className = 'geHelpIcon';

	// A mouse opens the link on the press, a finger or a pen at the end of
	// the tap: only the end of a tap gives the user activation that lets a
	// window open, the browser blocks a window of its start (iOS, Android)
	var helpTap = false;

	mxEvent.addGestureListeners(link, mxUtils.bind(this, function(evt)
	{
		helpTap = evt.pointerType == 'touch' || evt.pointerType == 'pen' ||
			evt.type.indexOf('touch') == 0;

		if (!helpTap)
		{
			this.hideCurrentMenu();
			this.openLink(href);
		}

		mxEvent.consume(evt);
	}), null, mxUtils.bind(this, function(evt)
	{
		if (helpTap)
		{
			helpTap = false;
			this.hideCurrentMenu();
			this.openLink(href);
			mxEvent.consume(evt);
		}
	}));

	// Opens the link with Enter and Space
	Editor.initKeyboardButton(link, mxUtils.bind(this, function()
	{
		this.hideCurrentMenu();
		this.openLink(href);
	}));

	return link;
};

/**
 * Creates the keyboard event handler for the current graph and history.
 */
EditorUi.prototype.destroy = function()
{
	var graph = this.editor.graph;

	// Closes dialogs and menus outside of the containers, which would call
	// into the destroyed editor, eg. after Escape closed the lightbox
	this.hideCurrentMenu();

	if (this.dialogs != null)
	{
		var dialogs = this.dialogs;
		this.dialogs = null;
		this.dialog = null;

		for (var i = dialogs.length - 1; i >= 0; i--)
		{
			// Closes dialogs that refuse to close without their handler
			if (dialogs[i].close(true) == false)
			{
				dialogs[i].onDialogClose = null;
				dialogs[i].close(true);
			}
		}
	}

	if (this.colorWindow != null)
	{
		this.colorWindow.destroy();
		this.colorWindow = null;
	}

	if (graph != null && this.selectionStateListener != null)
	{
		graph.getSelectionModel().removeListener(this.selectionStateListener);
		graph.getModel().removeListener(this.selectionStateListener);
		graph.getView().removeListener(this.selectionStateListener);
		graph.removeListener(this.selectionStateListener);
		this.selectionStateListener = null;
	}
	
	if (this.inlineToolbar != null)
	{
		this.inlineToolbar.destroy();
		this.inlineToolbar = null;
	}

	// Escape of the Hand tool (installHandTool)
	if (this.handToolEscapeListener != null)
	{
		document.removeEventListener('keydown', this.handToolEscapeSourceListener, true);
		document.removeEventListener('keydown', this.handToolEscapeListener);
		this.handToolEscapeSourceListener = null;
		this.handToolEscapeListener = null;
	}

	if (this.sidebar != null)
	{
		this.sidebar.destroy();
		this.sidebar = null;
	}

	if (this.editor != null)
	{
		this.editor.destroy();
		this.editor = null;
	}

	if (this.menubar != null)
	{
		this.menubar.destroy();
		this.menubar = null;
	}

	if (this.toolbar != null)
	{
		this.toolbar.destroy();
		this.toolbar = null;
	}
	
	if (this.keyHandler != null)
	{
		this.keyHandler.destroy();
		this.keyHandler = null;
	}
	
	if (this.keydownHandler != null)
	{
		mxEvent.removeListener(document, 'keydown', this.keydownHandler);
		this.keydownHandler = null;
	}

	if (this.ellipsisTitleHandler != null)
	{
		mxEvent.removeListener(this.container, 'mouseover', this.ellipsisTitleHandler);
		this.ellipsisTitleHandler = null;
	}

	if (this.tabStartHandler != null)
	{
		for (var i = 0; i < this.tabStartEvents.length; i++)
		{
			document.removeEventListener(this.tabStartEvents[i], this.tabStartHandler, true);
		}

		this.tabStartHandler = null;
	}

	if (this.liveRegion != null)
	{
		if (this.liveRegion.parentNode != null)
		{
			this.liveRegion.parentNode.removeChild(this.liveRegion);
		}

		this.liveRegion = null;
	}

	if (this.keyupHandler != null)
	{
		mxEvent.removeListener(document, 'keyup', this.keyupHandler);
		this.keyupHandler = null;
	}

	if (this.pinchGestureHandler != null)
	{
		mxEvent.removeListener(document, 'gesturestart', this.pinchGestureHandler);
		mxEvent.removeListener(document, 'gesturechange', this.pinchGestureHandler);
		this.pinchGestureHandler = null;
	}
	
	if (this.resizeHandler != null)
	{
		mxEvent.removeListener(window, 'resize', this.resizeHandler);
		this.resizeHandler = null;
	}

	if (this.fitWindowObserver != null)
	{
		this.fitWindowObserver.disconnect();
		this.fitWindowObserver = null;
	}
	
	if (this.gestureHandler != null)
	{
		mxEvent.removeGestureListeners(document, this.gestureHandler);
		this.gestureHandler = null;
	}
	
	if (this.orientationChangeHandler != null)
	{
		mxEvent.removeListener(window, 'orientationchange', this.orientationChangeHandler);
		this.orientationChangeHandler = null;
	}
	
	if (this.scrollHandler != null)
	{
		mxEvent.removeListener(window, 'scroll', this.scrollHandler);
		this.scrollHandler = null;
	}

	if (this.destroyFunctions != null)
	{
		for (var i = 0; i < this.destroyFunctions.length; i++)
		{
			this.destroyFunctions[i]();
		}
		
		this.destroyFunctions = null;
	}
	
	var c = [this.menubarContainer, this.toolbarContainer, this.sidebarContainer,
	         this.formatContainer, this.diagramContainer, this.hsplit,
	         this.chromelessToolbar, this.layersDialog];
	
	for (var i = 0; i < c.length; i++)
	{
		if (c[i] != null && c[i].parentNode != null)
		{
			c[i].parentNode.removeChild(c[i]);
		}
	}
};
