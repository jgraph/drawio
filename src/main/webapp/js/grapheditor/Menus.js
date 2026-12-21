/**
 * Copyright (c) 2006-2012, JGraph Holdings Ltd
 */
/**
 * Constructs a new graph editor
 */
Menus = function(editorUi)
{
	this.editorUi = editorUi;
	this.menus = new Object();
	this.pluginMenuItems = {};
	this.init();
};

/**
 * Sets the default font family.
 */
Menus.prototype.defaultFont = 'Helvetica';

/**
 * Sets the default font size.
 */
Menus.prototype.defaultFontSize = '12';

/**
 * Sets the default font size.
 */
Menus.prototype.defaultMenuItems = ['file', 'edit', 'view', 'arrange', 'extras', 'help'];

/**
 * Lookup for menu items and submenus to hide. Set via the
 * hideMenuItems configuration property (array of names).
 */
Menus.prototype.hiddenMenuItems = null;

/**
 * Adds the label menu items to the given menu and parent.
 */
Menus.prototype.defaultFonts = ['Helvetica', 'Verdana', 'Times New Roman', 'Garamond', 'Comic Sans MS',
           		             'Courier New', 'Georgia', 'Lucida Console', 'Tahoma'];

/**
 * Adds the label menu items to the given menu and parent.
 */
Menus.prototype.autoPopup = true;

/**
 * Adds the label menu items to the given menu and parent.
 */
Menus.prototype.init = function()
{
	var ui = this.editorUi;
	var graph = ui.editor.graph;
	var isGraphEnabled = mxUtils.bind(graph, graph.isEnabled);

	this.customFonts = [];
	this.customFontSizes = [];

	this.put('edgeStyle', new Menu(mxUtils.bind(this, function(menu, parent)
	{
		var state = graph.view.getState(graph.getSelectionCell());
		var shape = (state != null) ? mxUtils.getValue(state.style, mxConstants.STYLE_SHAPE) : null;
		
		if (shape != 'arrow')
		{
			// Each routing entry also clears libavoidRouting so the choices stay
			// mutually exclusive (picking any plain routing turns auto-routing off).
			// Straight keeps curved (see Format for the Line style control).
			Format.processMenuIcon(this.edgeStyleChange(menu, '', [mxConstants.STYLE_EDGE, mxConstants.STYLE_NOEDGESTYLE, 'libavoidRouting'],
				[null, null, null], null, parent, true, Format.straightImage.src)).setAttribute('title', mxResources.get('straight'));
			Format.processMenuIcon(this.edgeStyleChange(menu, '', [mxConstants.STYLE_EDGE, mxConstants.STYLE_CURVED, mxConstants.STYLE_NOEDGESTYLE, 'libavoidRouting'],
				['orthogonalEdgeStyle', null, null, null], null, parent, true, Format.orthogonalImage.src)).setAttribute('title', mxResources.get('orthogonal'));

			// libavoid obstacle-avoiding routing (orthogonal + flag, routed at once).
			// Shown only when the libavoid extensions bundle is loaded (a no-op
			// in viewers / configs without extensions.min.js).
			if (typeof LibavoidRouting !== 'undefined')
			{
				Format.processMenuIcon(this.edgeStyleChange(menu, '', [mxConstants.STYLE_EDGE, mxConstants.STYLE_CURVED, mxConstants.STYLE_NOEDGESTYLE, 'libavoidRouting'],
					['orthogonalEdgeStyle', null, null, '1'], null, parent, true, Format.libavoidImage.src, mxUtils.bind(this, function(graph, edges)
					{
						// In lanes (Separate parallel connectors, every theme) in the
						// same step, the new connectors too where the pick set their
						// style (nothing selected: the dropdown of the toolbar of
						// Classic, or the sticky default style)
						this.editorUi.addAutoRouteLanes(edges);
						this.editorUi.addAutoRouteLanesToCurrentStyle(edges.length == 0);

						LibavoidRouting.autoReroute(graph, edges);
					}))).setAttribute('title', mxResources.get('libavoidAutoRoute'));
			}

			Format.processMenuIcon(this.edgeStyleChange(menu, '', [mxConstants.STYLE_EDGE, mxConstants.STYLE_ELBOW, mxConstants.STYLE_CURVED, mxConstants.STYLE_NOEDGESTYLE, 'libavoidRouting'],
				['elbowEdgeStyle', 'vertical', null, null, null], null, parent, true, Format.verticalElbowImage.src)).setAttribute('title', mxResources.get('horizontal'));
			Format.processMenuIcon(this.edgeStyleChange(menu, '', [mxConstants.STYLE_EDGE, mxConstants.STYLE_ELBOW, mxConstants.STYLE_CURVED, mxConstants.STYLE_NOEDGESTYLE, 'libavoidRouting'],
				['elbowEdgeStyle', null, null, null, null], null, parent, true, Format.horizontalElbowImage.src)).setAttribute('title', mxResources.get('vertical'));
			Format.processMenuIcon(this.edgeStyleChange(menu, '', [mxConstants.STYLE_EDGE, mxConstants.STYLE_ELBOW, mxConstants.STYLE_CURVED, mxConstants.STYLE_NOEDGESTYLE, 'libavoidRouting'],
				['isometricEdgeStyle', null, null, null, null], null, parent, true, Format.horizontalIsometricImage.src)).setAttribute('title', mxResources.get('isometric'));
			Format.processMenuIcon(this.edgeStyleChange(menu, '', [mxConstants.STYLE_EDGE, mxConstants.STYLE_ELBOW, mxConstants.STYLE_CURVED, mxConstants.STYLE_NOEDGESTYLE, 'libavoidRouting'],
				['isometricEdgeStyle', 'vertical', null, null, null], null, parent, true, Format.verticalIsometricImage.src)).setAttribute('title', mxResources.get('isometric'));

			if (state == null || Graph.edgeSupportsCurved(state.style))
			{
				Format.processMenuIcon(this.edgeStyleChange(menu, '', [mxConstants.STYLE_EDGE, mxConstants.STYLE_CURVED, mxConstants.STYLE_NOEDGESTYLE, 'libavoidRouting'],
					['orthogonalEdgeStyle', '1', null, null], null, parent, true, Format.curvedImage.src)).setAttribute('title', mxResources.get('curved'));
			}

			Format.processMenuIcon(this.edgeStyleChange(menu, '', [mxConstants.STYLE_EDGE, mxConstants.STYLE_CURVED, mxConstants.STYLE_NOEDGESTYLE, 'libavoidRouting'],
				['entityRelationEdgeStyle', null, null, null], null, parent, true, Format.entityImage.src)).setAttribute('title', mxResources.get('entityRelation'));
			this.addSequenceEdgeStyleItem(menu, parent);
		}
	})));
	
	this.put('edgeShape', new Menu(mxUtils.bind(this, function(menu, parent)
	{
		var keys = [mxConstants.STYLE_SHAPE, mxConstants.STYLE_STARTSIZE, mxConstants.STYLE_ENDSIZE, mxConstants.STYLE_DASHED, 'width',
			'startWidth', 'endWidth', 'defaultFillColor', 'defaultGradientColor'];

		Format.processMenuIcon(this.edgeStyleChange(menu, '', keys, [null, null, null, null, null, null, null, null, null],
			null, parent, true, Format.connectionImage.src)).setAttribute('title', mxResources.get('line'));
		Format.processMenuIcon(this.edgeStyleChange(menu, '', keys, ['link', null, null, null, null, null, null, null, null],
			null, parent, true, Format.linkEdgeImage.src)).setAttribute('title', mxResources.get('link'));
		Format.processMenuIcon(this.edgeStyleChange(menu, '', keys, ['flexArrow', null, null, null, null, null, null, null, null],
			null, parent, true, Format.arrowImage.src)).setAttribute('title', mxResources.get('arrow'));
		Format.processMenuIcon(this.edgeStyleChange(menu, '', keys, ['arrow', null, null, null, null, null, null, null, null],
			null, parent, true, Format.simpleArrowImage.src)).setAttribute('title', mxResources.get('simpleArrow'));
		Format.processMenuIcon(this.edgeStyleChange(menu, '', keys, ['taperedArrow', null, null, null, null, null, null, null, null],
			null, parent, true, Format.taperedArrowImage.src)).setAttribute('title', mxResources.get('taperedArrow'));
		Format.processMenuIcon(this.edgeStyleChange(menu, '', keys, ['filledEdge', null, null, null, null, null, null, null, null],
			null, parent, true, Format.filledEdgeImage.src)).setAttribute('title', mxResources.get('filledEdge'));
		Format.processMenuIcon(this.edgeStyleChange(menu, '', keys, ['pipe', null, null, null, null, null, null, null, null],
			null, parent, true, Format.pipeEdgeImage.src)).setAttribute('title', mxResources.get('pipe'));
		Format.processMenuIcon(this.edgeStyleChange(menu, '', keys, ['wire', null, null, '1', null, null, null, null, null],
			null, parent, true, Format.wireEdgeImage.src)).setAttribute('title', mxResources.get('wire'));
	})));

	this.put('line', new Menu(mxUtils.bind(this, function(menu, parent)
	{
		this.get('edgeStyle').funct(menu, parent);
		menu.addSeparator(parent);
		this.get('edgeShape').funct(menu, parent);
	})));

	this.put('fontFamily', new Menu(mxUtils.bind(this, function(menu, parent)
	{
		var addItem = mxUtils.bind(this, function(fontFamily)
		{
			var tr = this.styleChange(menu, fontFamily, [mxConstants.STYLE_FONTFAMILY],
				[fontFamily], null, parent, function()
			{
				document.execCommand('fontname', false, fontFamily);
				ui.fireEvent(new mxEventObject('styleChanged',
					'keys', [mxConstants.STYLE_FONTFAMILY],
					'values', [fontFamily],
					'cells', [graph.cellEditor.getEditingCell()]));
			}, function()
			{
				graph.updateLabelElements(graph.getSelectionCells(), function(elt)
				{
					elt.removeAttribute('face');
					elt.style.fontFamily = null;
					
					if (elt.nodeName == 'PRE')
					{
						graph.replaceElement(elt, 'div');
					}
				});
			});

			tr.firstChild.nextSibling.style.fontFamily = mxUtils.parseCssFontFamily(fontFamily);
		});
		
		for (var i = 0; i < this.defaultFonts.length; i++)
		{
			addItem(this.defaultFonts[i]);
		}

		menu.addSeparator(parent);
		
		if (this.customFonts.length > 0)
		{
			for (var i = 0; i < this.customFonts.length; i++)
			{
				addItem(this.customFonts[i]);
			}
			
			menu.addSeparator(parent);
			
			menu.addItem(mxResources.get('reset'), null, mxUtils.bind(this, function()
			{
				this.customFonts = [];
				this.editorUi.fireEvent(new mxEventObject('customFontsChanged'));
			}), parent);
			
			menu.addSeparator(parent);
		}
		
		this.promptChange(menu, mxResources.get('custom') + '...', '', mxConstants.DEFAULT_FONTFAMILY, mxConstants.STYLE_FONTFAMILY, parent, true, mxUtils.bind(this, function(newValue)
		{
			if (mxUtils.indexOf(this.customFonts, newValue) < 0)
			{
				this.customFonts.push(newValue);
				this.editorUi.fireEvent(new mxEventObject('customFontsChanged'));
			}
		}));
	})));
	this.put('formatBlock', new Menu(mxUtils.bind(this, function(menu, parent)
	{
		function addItem(label, tag)
		{
			return menu.addItem(label, null, mxUtils.bind(this, function()
			{
				// TODO: Check if visible
				if (graph.cellEditor.textarea != null)
				{
					graph.cellEditor.textarea.focus();
		      		document.execCommand('formatBlock', false, '<' + tag + '>');
				}
			}), parent);
		};
		
		addItem(mxResources.get('normal'), 'p');
		
		addItem('', 'h1').firstChild.nextSibling.innerHTML = '<h1 style="margin:0px;">' + mxResources.get('heading') + ' 1</h1>';
		addItem('', 'h2').firstChild.nextSibling.innerHTML = '<h2 style="margin:0px;">' + mxResources.get('heading') + ' 2</h2>';
		addItem('', 'h3').firstChild.nextSibling.innerHTML = '<h3 style="margin:0px;">' + mxResources.get('heading') + ' 3</h3>';
		addItem('', 'h4').firstChild.nextSibling.innerHTML = '<h4 style="margin:0px;">' + mxResources.get('heading') + ' 4</h4>';
		addItem('', 'h5').firstChild.nextSibling.innerHTML = '<h5 style="margin:0px;">' + mxResources.get('heading') + ' 5</h5>';
		addItem('', 'h6').firstChild.nextSibling.innerHTML = '<h6 style="margin:0px;">' + mxResources.get('heading') + ' 6</h6>';
		
		addItem('', 'pre').firstChild.nextSibling.innerHTML = '<pre style="margin:0px;">' + mxResources.get('formatted') + '</pre>';
		addItem('', 'blockquote').firstChild.nextSibling.innerHTML = '<blockquote style="margin-top:0px;margin-bottom:0px;">' + mxResources.get('blockquote') + '</blockquote>';
	})));
	this.put('fontSize', new Menu(mxUtils.bind(this, function(menu, parent)
	{
		var sizes = [6, 8, 9, 10, 11, 12, 14, 18, 24, 36, 48, 72];

		if (mxUtils.indexOf(sizes, this.defaultFontSize) < 0)
		{
			sizes.push(this.defaultFontSize);
			sizes.sort(function(a, b)
			{
				return a - b;
			});
		}

		var setFontSize = mxUtils.bind(this, function(fontSize)
		{
			if (graph.cellEditor.textarea != null)
			{
				// Creates an element with arbitrary size 3
				document.execCommand('fontSize', false, '3');
				
				// Changes the css font size of the first font element inside the in-place editor with size 3
				// hopefully the above element that we've just created. LATER: Check for new element using
				// previous result of getElementsByTagName (see other actions)
				var elts = graph.cellEditor.textarea.getElementsByTagName('font');
				
				for (var i = 0; i < elts.length; i++)
				{
					if (elts[i].getAttribute('size') == '3')
					{
						elts[i].removeAttribute('size');
						elts[i].style.fontSize = fontSize + 'px';
						
						break;
					}
				}

				ui.fireEvent(new mxEventObject('styleChanged',
					'keys', [mxConstants.STYLE_FONTSIZE],
					'values', [fontSize],
					'cells', [graph.cellEditor.getEditingCell()]));
			}
		});
		
		var addItem = mxUtils.bind(this, function(fontSize)
		{
			this.styleChange(menu, fontSize, [mxConstants.STYLE_FONTSIZE],
				[fontSize], null, parent, function()
			{
				setFontSize(fontSize);
			});
		});
		
		for (var i = 0; i < sizes.length; i++)
		{
			addItem(sizes[i]);
		}

		menu.addSeparator(parent);
		
		if (this.customFontSizes.length > 0)
		{
			var counter = 0;

			for (var i = 0; i < this.customFontSizes.length; i++)
			{
				if (mxUtils.indexOf(sizes, this.customFontSizes[i]) < 0)
				{
					addItem(this.customFontSizes[i]);
					counter++;
				}
			}
			
			if (counter > 0)
			{
				menu.addSeparator(parent);
			}
			
			menu.addItem(mxResources.get('reset'), null, mxUtils.bind(this, function()
			{
				this.customFontSizes = [];
			}), parent);
			
			menu.addSeparator(parent);
		}

		var selState = null;
		
		this.promptChange(menu, mxResources.get('custom') + '...',
			'(' + mxResources.get('points') + ')', this.defaultFontSize,
			mxConstants.STYLE_FONTSIZE, parent, true,
			mxUtils.bind(this, function(newValue)
		{
			if (selState != null && graph.cellEditor.textarea != null)
			{
				graph.cellEditor.textarea.focus();
				graph.cellEditor.restoreSelection(selState);
			}

			if (newValue != null && newValue.length > 0)
			{
				this.customFontSizes.push(newValue);
				setFontSize(newValue);
			}
		}), null, function()
		{
			selState = graph.cellEditor.saveSelection();

			return false;
		});
	})));
	this.put('direction', new Menu(mxUtils.bind(this, function(menu, parent)
	{
		// Fires styleChanged in the same update as the flip, which moves
		// connection points (eg. for libavoid auto-routing)
		var flip = mxUtils.bind(this, function(key)
		{
			graph.getModel().beginUpdate();
			try
			{
				this.toggleStyle(key, false);
			}
			finally
			{
				graph.getModel().endUpdate();
			}
		});

		menu.addItem(mxResources.get('flipH'), null, function() { flip(mxConstants.STYLE_FLIPH); }, parent);
		menu.addItem(mxResources.get('flipV'), null, function() { flip(mxConstants.STYLE_FLIPV); }, parent);
		this.addMenuItems(menu, ['-', 'rotation'], parent);
	})));
	this.put('align', new Menu(mxUtils.bind(this, function(menu, parent)
	{
		var ss = this.editorUi.getSelectionState();
		var enabled = ss.vertices.length > 1;

		// Disabled items say why (see getDisabledReason). The items are the
		// actions Align Left, ... under the words of this menu (setItemAction)
		var addAlign = mxUtils.bind(this, function(key, align, action)
		{
			var item = menu.addItem(mxResources.get(key), null, function() { graph.alignCells(align); }, parent, null, enabled);
			this.setItemAction(item, action, key);

			if (!enabled && item != null)
			{
				this.editorUi.updateDisabledReason(item, 'alignCellsLeft',
					item.getAttribute('title'), false, true);
			}
		});

		addAlign('leftAlign', mxConstants.ALIGN_LEFT, 'alignCellsLeft');
		addAlign('center', mxConstants.ALIGN_CENTER, 'alignCellsCenter');
		addAlign('rightAlign', mxConstants.ALIGN_RIGHT, 'alignCellsRight');
		menu.addSeparator(parent);
		addAlign('topAlign', mxConstants.ALIGN_TOP, 'alignCellsTop');
		addAlign('middle', mxConstants.ALIGN_MIDDLE, 'alignCellsMiddle');
		addAlign('bottomAlign', mxConstants.ALIGN_BOTTOM, 'alignCellsBottom');
		this.addMenuItems(menu, ['-', 'snapToGrid'], parent);
	})));
	this.put('distribute', new Menu(mxUtils.bind(this, function(menu, parent)
	{
		// The actions Distribute Horizontally and Vertically (setItemAction)
		this.setItemAction(menu.addItem(mxResources.get('horizontal'), null,
			function() { graph.distributeCells(true); }, parent), 'distributeHorizontal', 'horizontal');
		this.setItemAction(menu.addItem(mxResources.get('vertical'), null,
			function() { graph.distributeCells(false); }, parent), 'distributeVertical', 'vertical');
		menu.addSeparator(parent);
		this.addSubmenu('distributeSpacing', menu, parent, mxResources.get('spacing'));
	})));
	this.put('distributeSpacing', new Menu(mxUtils.bind(this, function(menu, parent)
	{
		menu.addItem(mxResources.get('horizontal'), null, function() { graph.distributeCells(true, null, true); }, parent);
		menu.addItem(mxResources.get('vertical'), null, function() { graph.distributeCells(false, null, true); }, parent);
	})));
	// Populated by the application, which provides the layouts
	this.put('layout', new Menu(function(menu, parent) {}));
	this.put('navigation', new Menu(mxUtils.bind(this, function(menu, parent)
	{
		this.addMenuItems(menu, ['home', '-', 'exitGroup', 'enterGroup', '-', 'expand', 'collapse', '-', 'collapsible'], parent);
	})));
	this.put('arrange', new Menu(mxUtils.bind(this, function(menu, parent)
	{
		this.addMenuItems(menu, ['toFront', 'toBack', 'bringForward', 'sendBackward', '-'], parent);
		this.addSubmenu('direction', menu, parent);
		this.addMenuItems(menu, ['turn', '-'], parent);
		this.addSubmenu('align', menu, parent);
		this.addSubmenu('distribute', menu, parent);
		menu.addSeparator(parent);
		this.addSubmenu('navigation', menu, parent);
		this.addSubmenu('insert', menu, parent);
		this.addSubmenu('layout', menu, parent);
		this.addArrangeLayoutItems(menu, parent);
		this.addMenuItems(menu, ['-'], parent);

		var groupItem = this.addMenuItem(menu, 'group', parent);

		if (groupItem != null)
		{
			var help = this.editorUi.createHelpIcon(
				'https://www.drawio.com/docs/manual/editor/group-shapes-connectors/');
			help.style.display = 'inline-block';
			help.style.verticalAlign = 'middle';
			help.style.marginLeft = '6px';
			var cells = groupItem.getElementsByTagName('td');

			// Append to the label column (col2) so the icon sits immediately
			// next to the "Group" label, not next to the shortcut in col3.
			if (cells.length > 1)
			{
				cells[1].appendChild(help);
			}
		}

		// No ties: they are in the inline toolbar of connectors, the context
		// menu and the Tie mode of Freehand (Kym and the driver, 7 December 2026)
		this.addMenuItems(menu, ['ungroup', 'removeFromGroup', '-', 'clearWaypoints', 'autosize'], parent);
	}))).isEnabled = isGraphEnabled;
	this.put('insert', new Menu(mxUtils.bind(this, function(menu, parent)
	{
		this.addMenuItems(menu, ['insertLink', 'insertImage'], parent);
	})));
	this.put('view', new Menu(mxUtils.bind(this, function(menu, parent)
	{
		this.addMenuItems(menu, ((this.editorUi.format != null) ? ['format'] : []).
			concat(['outline', 'textOutline', 'layers', '-', 'pageView', 'pageScale', '-', 'tooltips',
			        'grid', 'guides', '-', 'connectionArrows', 'connectionPoints', '-',
			        'resetView', 'zoomIn', 'zoomOut'], parent));
	})));
	// Two special dropdowns that are only used in the toolbar
	this.put('viewPanels', new Menu(mxUtils.bind(this, function(menu, parent)
	{
		if (this.editorUi.format != null)
		{
			this.addMenuItems(menu, ['format'], parent);
		}
		
		this.addMenuItems(menu, ['outline', 'textOutline', 'layers'], parent);
	})));
	this.put('viewZoom', new Menu(mxUtils.bind(this, function(menu, parent)
	{
		this.addMenuItems(menu, ['resetView', 'fitWindow', '-'], parent);
		var scales = [0.25, 0.5, 0.75, 1, 1.25, 1.5, 2, 3, 4];
		var ui = this.editorUi;

		for (var i = 0; i < scales.length; i++)
		{
			(function(scale)
			{
				menu.addItem((scale * 100) + '%', null, function()
				{
					ui.setFitWindowEnabled(false);
					graph.zoomTo(scale);
				}, parent);
			})(scales[i]);
		}

		this.addMenuItems(menu, ['-', 'fitPageWidth', 'fitPage', 'fitTwoPages', '-', 'customZoom'], parent);
	})));
	this.put('file', new Menu(mxUtils.bind(this, function(menu, parent)
	{
		this.addMenuItems(menu, ['new', 'open', '-', 'save', 'saveAs', '-', 'import', 'export', '-', 'pageSetup', 'print'], parent);
	})));
	this.put('edit', new Menu(mxUtils.bind(this, function(menu, parent)
	{
		this.addMenuItems(menu, ['undo', 'redo', '-', 'cut', 'copy', 'paste', 'delete', '-', 'duplicate', '-',
			'editData', 'editTooltip', 'editNote', '-', 'editStyle', '-', 'edit', '-', 'editLink', 'openLink', '-',
			'selectVertices', 'selectEdges', 'selectAll', 'selectNone', '-', 'lockUnlock']);
	})));
	this.put('extras', new Menu(mxUtils.bind(this, function(menu, parent)
	{
		this.addMenuItems(menu, ['collapseExpand', '-', 'editDiagram']);
	})));
	this.put('help', new Menu(mxUtils.bind(this, function(menu, parent)
	{
		this.addMenuItems(menu, ['help', '-', 'about']);
	})));
};

/**
 * Adds the label menu items to the given menu and parent.
 */
Menus.prototype.put = function(name, menu)
{
	this.menus[name] = menu;
	
	return menu;
};

/**
 * Adds the label menu items to the given menu and parent.
 */
Menus.prototype.get = function(name)
{
	return this.menus[name];
};

/**
 * The resource keys of the titles of the menus whose title is not the
 * resource of their name: Extras is Settings in every theme (one name per
 * command, Kym and the driver, 17 December 2026, docs/fusion-glossary.md).
 */
Menus.prototype.menuTitles = {extras: 'settings'};

/**
 * Returns the title of the menu with the given name (the menubar, the
 * submenus without a label and the paths of the omnibox). The name of a menu
 * in menuTitles is in no resource file, so it has a resource only if a
 * configuration gives it a text, which is the title then.
 */
Menus.prototype.getMenuTitle = function(name)
{
	return (this.menuTitles != null && Object.prototype.hasOwnProperty.call(this.menuTitles, name)) ?
		mxResources.get(name, null, mxResources.get(this.menuTitles[name])) : mxResources.get(name);
};

/**
 * Adds the given submenu.
 */
Menus.prototype.addSubmenu = function(name, menu, parent, label)
{
	if (this.hiddenMenuItems != null && this.hiddenMenuItems[name])
	{
		return null;
	}

	var entry = this.get(name);
	var submenu = null;
	
	if (entry != null)
	{
		var enabled = entry.isEnabled();
	
		if (menu.showDisabled || enabled)
		{
			submenu = menu.addItem(label || this.getMenuTitle(name),
				null, null, parent, null, enabled);
			this.addMenu(name, menu, submenu);

			// Disabled submenus say why (see getDisabledReason)
			if (!enabled && submenu != null)
			{
				this.editorUi.updateDisabledReason(submenu, name,
					submenu.getAttribute('title'), false, true);
			}
		}
	}

	return submenu;
};

/**
 * Adds the label menu items to the given menu and parent.
 */
Menus.prototype.addMenu = function(name, popupMenu, parent)
{
	var menu = this.get(name);

	if (menu != null && (popupMenu.showDisabled || menu.isEnabled()))
	{
		menu.execute(popupMenu, parent);
	}

	this.appendPluginMenuItems(name, popupMenu, parent);
};

/**
 * Appends the items registered with addPluginMenuItems for the
 * given menu name to the given popup menu and parent.
 */
Menus.prototype.appendPluginMenuItems = function(name, popupMenu, parent)
{
	var pluginItems = this.pluginMenuItems[name];

	if (pluginItems != null && pluginItems.length > 0)
	{
		popupMenu.addSeparator(parent);

		for (var i = 0; i < pluginItems.length; i++)
		{
			if (pluginItems[i] == '-')
			{
				popupMenu.addSeparator(parent);
			}
			else
			{
				this.addMenuItem(popupMenu, pluginItems[i], parent);
			}
		}
	}
};

/**
 * Registers additional menu items (action names) to append to a
 * named menu. Items can be action names or '-' for separators.
 */
Menus.prototype.addPluginMenuItems = function(menuName, items)
{
	if (this.pluginMenuItems[menuName] == null)
	{
		this.pluginMenuItems[menuName] = [];
	}

	this.pluginMenuItems[menuName] =
		this.pluginMenuItems[menuName].concat(items);
};

/**
 * Adds a menu item to insert a table cell.
 */
Menus.prototype.addInsertTableCellItem = function(menu, parent)
{
	var graph = this.editorUi.editor.graph;
	var cell = graph.getSelectionCell();
	var style = graph.getCurrentCellStyle(cell);

	if (graph.getSelectionCount() > 1)
	{
		if (graph.isTableCell(cell))
		{
			cell = graph.model.getParent(cell);
		}

		if (graph.isTableRow(cell))
		{
			cell = graph.model.getParent(cell);
		}
	}

	var isTable = graph.isTable(cell) ||
		graph.isTableRow(cell) ||
		graph.isTableCell(cell);
	var isStack = graph.isStack(cell) ||
		graph.isStackChild(cell);

	var showCols = isTable;
	var showRows = isTable;

	// The items for rows and columns change nothing while the graph is
	// disabled (eg. a locked diagram), also in a menu shown before the lock or
	// from a stale Table button after a patch that locks the file
	// (jgraph/drawio#5865)
	var addItem = function(label, image, funct)
	{
		return menu.addItem(label, image, function()
		{
			if (graph.isEnabled())
			{
				funct.apply(this, arguments);
			}
		});
	};

	if (isStack)
	{
		var style = (graph.isStack(cell)) ? style :
			graph.getCellStyle(graph.model.getParent(cell));

		showRows = style['horizontalStack'] == '0';
		showCols = !showRows;
	}

	if (parent != null || (!isTable && !isStack))
	{
		this.addInsertTableItem(menu, mxUtils.bind(this, function(evt, rows, cols, title, container)
		{
			// Inserts nothing where Insert is disabled (updateActionStates): a
			// menu shown before the graph was disabled (eg. a locked diagram) or
			// a stale Table button over a locked layer (jgraph/drawio#5865)
			if (!graph.isEnabled() || graph.isCellLocked(graph.getDefaultParent()))
			{
				return;
			}

			var table = (container || mxEvent.isControlDown(evt) || mxEvent.isMetaDown(evt)) ?
				graph.createCrossFunctionalSwimlane(rows, cols, null, null,
					(title || mxEvent.isShiftDown(evt)) ? 'Cross-Functional Flowchart' : null) :
				graph.createTable(rows, cols, null, null,
					(title || mxEvent.isShiftDown(evt)) ? 'Table' : null);
			var pt = (mxEvent.isAltDown(evt)) ? graph.getFreeInsertPoint() :
				graph.getCenterInsertPoint(graph.getBoundingBoxFromGeometry([table], true));
			var select = null;

			graph.getModel().beginUpdate();
			try
			{
				select = graph.importCells([table], pt.x, pt.y);
				graph.fireEvent(new mxEventObject('cellsInserted', 'cells',
					graph.model.getDescendants(select[0])));
			}
			finally
			{
				graph.getModel().endUpdate();
			}
			
			if (select != null && select.length > 0)
			{
				graph.scrollCellToVisible(select[0]);
				graph.setSelectionCells(select);
			}
		}), parent);
	}
	else
	{
		if (showCols)
		{
			var elt = addItem(mxResources.get('insertColumnBefore'), Editor.addColumnLeftImage, mxUtils.bind(this, function()
			{
				try
				{
					if (isStack)
					{
						graph.insertLane(cell, true);
					}
					else
					{
						graph.insertTableColumn(cell, true);
					}
				}
				catch (e)
				{
					this.editorUi.handleError(e);
				}
			}));
			elt.setAttribute('title', mxResources.get('insertColumnBefore'));
			
			elt = addItem(mxResources.get('insertColumnAfter'), Editor.addColumnRightImage, mxUtils.bind(this, function()
			{	
				try
				{
					if (isStack)
					{
						graph.insertLane(cell, false);
					}
					else
					{
						graph.insertTableColumn(cell, false);
					}
				}
				catch (e)
				{
					this.editorUi.handleError(e);
				}
			}));
			elt.setAttribute('title', mxResources.get('insertColumnAfter'));

			elt = addItem(mxResources.get('deleteColumn'), Editor.removeColumnImage, mxUtils.bind(this, function()
			{
				if (cell != null)
				{
					try
					{
						if (isStack)
						{
							graph.deleteLane(cell);
						}
						else
						{
							graph.deleteTableColumn(cell);
						}
					}
					catch (e)
					{
						this.editorUi.handleError(e);
					}
				}
			}));
			elt.setAttribute('title', mxResources.get('deleteColumn'));
		}
		
		if (showRows)
		{
			elt = addItem(mxResources.get('insertRowBefore'), Editor.addRowAboveImage, mxUtils.bind(this, function()
			{
				try
				{
					if (isStack)
					{
						graph.insertLane(cell, true);
					}
					else
					{
						graph.insertTableRow(cell, true);
					}
				}
				catch (e)
				{
					this.editorUi.handleError(e);
				}
			}));
			elt.setAttribute('title', mxResources.get('insertRowBefore'));

			elt = addItem(mxResources.get('insertRowAfter'), Editor.addRowBelowImage, mxUtils.bind(this, function()
			{
				try
				{
					if (isStack)
					{
						graph.insertLane(cell, false);
					}
					else
					{
						graph.insertTableRow(cell, false);
					}
				}
				catch (e)
				{
					this.editorUi.handleError(e);
				}
			}));
			elt.setAttribute('title', mxResources.get('insertRowAfter'));

			elt = addItem(mxResources.get('deleteRow'), Editor.removeRowImage, mxUtils.bind(this, function()
			{
				try
				{
					if (isStack)
					{
						graph.deleteLane(cell);
					}
					else
					{
						graph.deleteTableRow(cell);
					}
				}
				catch (e)
				{
					this.editorUi.handleError(e);
				}
			}));
			elt.setAttribute('title', mxResources.get('deleteRow'));
			
			var ss = this.editorUi.getSelectionState();
			
			if (ss.mergeCell != null)
			{
				this.addMenuItem(menu, 'mergeCells');
			}
			else if (ss.style['colspan'] > 1 || ss.style['rowspan'] > 1)
			{
				this.addMenuItem(menu, 'unmergeCells');
			}
		}
	}
};	

/**
 * Adds a menu item to insert a table.
 */
Menus.prototype.addInsertTableItem = function(menu, insertFn, parent, showOptions)
{
	showOptions = (showOptions != null) ? showOptions : true;
	var graph = this.editorUi.editor.graph;
	
	function createTable(rows, cols)
	{
		var html = ['<table>'];
		
		for (var i = 0; i < rows; i++)
		{
			html.push('<tr>');
			
			for (var j = 0; j < cols; j++)
			{
				html.push('<td><br></td>');
			}
			
			html.push('</tr>');
		}
		
		html.push('</table>');
		
		return html.join('');
	};
	
	insertFn = (insertFn != null) ? insertFn : mxUtils.bind(this, function(evt, rows, cols)
	{
		// Clicks must be on a cell of the picker, keystrokes come from the picker
		var td = (evt.type == 'keydown') ? null : graph.getParentByName(mxEvent.getSource(evt), 'TD');

		if ((td != null || evt.type == 'keydown') && graph.cellEditor.textarea != null)
		{
			// To find the new link, we create a list of all existing links first
    		// LATER: Refactor for reuse with code for finding inserted image below
			var tmp = graph.cellEditor.textarea.getElementsByTagName('table');
			var oldTables = [];
			
			for (var i = 0; i < tmp.length; i++)
			{
				oldTables.push(tmp[i]);
			}
			
			// Finding the new table will work with insertHTML, but IE does not support that
			graph.container.focus();
			graph.pasteHtmlAtCaret(createTable(rows, cols));
			
			// Moves cursor to first table cell
			var newTables = graph.cellEditor.textarea.getElementsByTagName('table');
			
			if (newTables.length == oldTables.length + 1)
			{
				// Inverse order in favor of appended tables
				for (var i = newTables.length - 1; i >= 0; i--)
				{
					if (i == 0 || newTables[i] != oldTables[i - 1])
					{
						graph.selectNode(newTables[i].rows[0].cells[0]);
						break;
					}
				}
			}
		}
	});
	
	if (parent == null)
	{
		menu.div.classList.add('geToolbarMenu');
		menu.labels = false;
	}

	var elt2 = menu.addItem('', null, null, parent, null, null, null, true);
	elt2.firstChild.style.fontSize = Menus.prototype.defaultFontSize + 'px';

	// Hide empty rows in menu item
	var tds = elt2.getElementsByTagName('td');

	if (tds.length > 1)
	{
		tds[1].style.display = 'none';
		tds[2].style.display = 'none';
	}
	
	function createPicker(rows, cols)
	{
		var table2 = document.createElement('table');
		table2.className = 'geInsertTablePicker';
		table2.setAttribute('border', '1');
		table2.style.borderCollapse = 'collapse';
		table2.style.borderStyle = 'solid';
		table2.style.marginBottom = '4px';
		table2.style.marginTop = '8px';
		table2.setAttribute('cellPadding', '8');
		
		for (var i = 0; i < rows; i++)
		{
			var row = table2.insertRow(i);
			
			for (var j = 0; j < cols; j++)
			{
				row.insertCell(-1);
			}
		}
		
		return table2;
	};

	function extendPicker(picker, rows, cols)
	{
		for (var i = picker.rows.length; i < rows; i++)
		{
			var row = picker.insertRow(i);
			
			for (var j = 0; j < picker.rows[0].cells.length; j++)
			{
				row.insertCell(-1);
			}
		}
		
		for (var i = 0; i < picker.rows.length; i++)
		{
			var row = picker.rows[i];
			
			for (var j = row.cells.length; j < cols; j++)
			{
				row.insertCell(-1);
			}
		}
	};
	
	elt2.firstChild.innerText = '';
	
	var titleOption = document.createElement('input');
	titleOption.setAttribute('id', 'geTitleOption');
	titleOption.setAttribute('type', 'checkbox');
	titleOption.style.verticalAlign = 'middle';

	var titleLbl = document.createElement('label');
	mxUtils.write(titleLbl, mxResources.get('title'));
	titleLbl.setAttribute('for', 'geTitleOption');
	titleLbl.style.verticalAlign = 'middle';

	// The options and their labels are controls in the row of the picker: a
	// release on them does not reach the row, which would close the menu. The
	// press and the release of a finger or a pen stop there without preventing
	// their default: the row consumed the press, and a touchstart or touchend
	// whose default is prevented cancels the click of the tap (iOS and iPadOS,
	// where mxClient listens to touch events), so a tap never changed an
	// option. The mouse keeps its old handling (the release is consumed).
	var keepInMenu = function(elt)
	{
		var isFingerOrPen = function(e)
		{
			return mxEvent.isTouchEvent(e) || mxEvent.isPenEvent(e);
		};

		mxEvent.addGestureListeners(elt, function(e)
		{
			if (isFingerOrPen(e))
			{
				e.stopPropagation();
			}
		}, null, function(e)
		{
			if (isFingerOrPen(e))
			{
				e.stopPropagation();
			}
			else
			{
				mxEvent.consume(e);
			}
		});
	};

	keepInMenu(titleLbl);
	keepInMenu(titleOption);
	
	var containerOption = document.createElement('input');
	containerOption.setAttribute('id', 'geContainerOption');
	containerOption.setAttribute('type', 'checkbox');
	containerOption.style.verticalAlign = 'middle';
	
	var containerLbl = document.createElement('label');
	mxUtils.write(containerLbl, mxResources.get('container'));
	containerLbl.setAttribute('for', 'geContainerOption');
	containerLbl.style.verticalAlign = 'middle';
	keepInMenu(containerLbl);
	keepInMenu(containerOption);
	
	if (showOptions)
	{
		var titleRow = document.createElement('div');
		titleRow.style.marginBottom = '4px';
		titleRow.appendChild(titleOption);
		titleRow.appendChild(titleLbl);
		elt2.firstChild.appendChild(titleRow);

		var containerRow = document.createElement('div');
		containerRow.style.marginBottom = '6px';
		containerRow.appendChild(containerOption);
		containerRow.appendChild(containerLbl);
		elt2.firstChild.appendChild(containerRow);
	}
	
	var picker = createPicker(5, 5);
	elt2.firstChild.appendChild(picker);
	
	var label = document.createElement('div');
	label.style.textAlign = 'center';
	label.style.padding = '4px';
	label.style.width = '100%';
	label.innerHTML = '1x1';
	elt2.firstChild.appendChild(label);
	
	var row2 = null;
	var td = null;
	var selectedRow = 0;
	var selectedCol = 0;

	// Selects the cells up to the given row and column index and extends the
	// picker by the given number of rows and columns
	function selectSize(rowIndex, colIndex, ext)
	{
		selectedRow = rowIndex;
		selectedCol = colIndex;
		extendPicker(picker, Math.min(20, rowIndex + ext), Math.min(20, colIndex + ext));
		label.innerHTML = (colIndex + 1) + 'x' + (rowIndex + 1);

		for (var i = 0; i < picker.rows.length; i++)
		{
			var r = picker.rows[i];

			for (var j = 0; j < r.cells.length; j++)
			{
				r.cells[j].style.backgroundColor = (i <= rowIndex && j <= colIndex) ?
					'blue' : 'transparent';
			}
		}
	};

	function mouseover(e)
	{
		td = graph.getParentByName(mxEvent.getSource(e), 'TD');
		var selected = false;

		if (td != null)
		{
			row2 = graph.getParentByName(td, 'TR');
			selected = td.style.backgroundColor == 'blue';
			selectSize(row2.sectionRowIndex, td.cellIndex, (mxEvent.isMouseEvent(e)) ? 2 : 4);
		}

		mxEvent.consume(e);

		return selected;
	};
	
	mxEvent.addGestureListeners(picker, null, null, mxUtils.bind(this, function(e)
	{
		var selected = mouseover(e);
		
		if (td != null && row2 != null && selected)
		{
			insertFn(e, row2.sectionRowIndex + 1, td.cellIndex + 1,
				titleOption.checked, containerOption.checked);
			
			// Async required to block event for elements under menu
			window.setTimeout(mxUtils.bind(this, function()
			{
				this.editorUi.hideCurrentMenu();
			}), 0);
		}
	}));
	
	mxEvent.addListener(picker, 'mouseover', mouseover);

	// The picker is an item for the keyboard: the arrow keys change the size,
	// Enter and Space insert the table with the modifiers of a click and Tab
	// moves between the picker and the options (see mxPopupMenu.keyDown)
	var options = (showOptions) ? [elt2, titleOption, containerOption] : [elt2];
	elt2.menuParent = (parent != null) ? parent : menu;
	label.setAttribute('aria-live', 'polite');

	mxEvent.addListener(elt2, 'focus', function()
	{
		selectSize(selectedRow, selectedCol, 2);
	});

	mxEvent.addListener(elt2, 'keydown', mxUtils.bind(this, function(evt)
	{
		var source = mxEvent.getSource(evt);
		var modified = mxEvent.isAltDown(evt) || mxEvent.isControlDown(evt) ||
			mxEvent.isMetaDown(evt);
		var dr = (evt.keyCode == 38) ? -1 : ((evt.keyCode == 40) ? 1 : 0);
		var dc = (evt.keyCode == 37) ? -1 : ((evt.keyCode == 39) ? 1 : 0);

		if (source == elt2 && (dr != 0 || dc != 0) && !modified && !mxEvent.isShiftDown(evt) &&
			selectedRow + dr >= 0 && selectedRow + dr < 20 &&
			selectedCol + dc >= 0 && selectedCol + dc < 20)
		{
			selectSize(selectedRow + dr, selectedCol + dc, 2);
			mxEvent.consume(evt);
		}
		else if (evt.keyCode == 13 /* Enter */ || (source == elt2 && evt.keyCode == 32 /* Space */))
		{
			var focus = (menu.actionFocus != null) ? menu.actionFocus : menu.returnFocus;
			insertFn(evt, selectedRow + 1, selectedCol + 1, titleOption.checked, containerOption.checked);
			this.editorUi.hideCurrentMenu();

			if (document.activeElement == null || document.activeElement == document.body)
			{
				menu.restoreFocus(focus);
			}

			mxEvent.consume(evt);
		}
		else if (evt.keyCode == 9 /* Tab */ && options.length > 1 && !modified)
		{
			var next = options[mxUtils.mod(mxUtils.indexOf(options, source) +
				((mxEvent.isShiftDown(evt)) ? -1 : 1), options.length)];

			if (next == elt2)
			{
				menu.focusItem(elt2);
			}
			else
			{
				next.focus();
			}

			mxEvent.consume(evt);
		}
		// Escape in the options closes the menu as in the picker
		else if (source != elt2 && evt.keyCode == 27 /* Escape */ && menu.keyDown(evt, elt2))
		{
			mxEvent.consume(evt);
		}
	}));
};

/**
 * Adds a style change item to the given menu.
 */
Menus.prototype.edgeStyleChange = function(menu, label, keys, values, sprite, parent, reset, image, postFn)
{
	return this.showIconOnly(menu.addItem(label, image, mxUtils.bind(this, function()
	{
		this.applyEdgeStyleChange(keys, values, reset, postFn);
	}), parent, sprite));
};

/**
 * Applies the given keys and values of an edge style to the selected edges
 * (and arcs) as the items of edgeStyleChange do: reset removes the waypoints
 * and postFn runs after the change inside the same update.
 */
Menus.prototype.applyEdgeStyleChange = function(keys, values, reset, postFn)
{
	var graph = this.editorUi.editor.graph;
	graph.stopEditing(false);

	// Keeps edge labels where they were if the new route still passes there
	graph.keepEdgeLabelPositions(graph.getSelectionCells(), mxUtils.bind(this, function()
	{
		var cells = graph.getSelectionCells();
		var edges = [];
		
		for (var i = 0; i < cells.length; i++)
		{
			var cell = cells[i];

			if (graph.getModel().isEdge(cell))
			{
				if (reset)
				{
					var geo = graph.getCellGeometry(cell);

					// Resets all edge points
					if (geo != null)
					{
						geo = geo.clone();
						geo.points = null;
						graph.getModel().setGeometry(cell, geo);
					}

					// Clears the inner-loop flag along with the waypoints it
					// describes (mirrors Graph.resetEdge and Clear Waypoints)
					graph.setCellStyles('innerLoopWaypoints', null, [cell]);
				}

				for (var j = 0; j < keys.length; j++)
				{
					graph.setCellStyles(keys[j], values[j], [cell]);
				}

				edges.push(cell);
			}
			else if (mxUtils.getValue(graph.getCurrentCellStyle(cell),
				mxConstants.STYLE_SHAPE) == 'mxgraph.basic.arc')
			{
				for (var j = 0; j < keys.length; j++)
				{
					graph.setCellStyles(keys[j], values[j], [cell]);
				}

				edges.push(cell);
			}
		}
		
		this.editorUi.fireEvent(new mxEventObject(
			'styleChanged', 'cells', edges,
			'keys', keys, 'values', values,
			'force', edges.length == 0));

		// Optional follow-up inside the same update (e.g. libavoid routing the
		// edges immediately after the style is applied, atomically with it).
		if (postFn != null)
		{
			postFn(graph, edges);
		}
	}));
};

/**
 * Adds the sequence message routing to the given edge style menu if an edge
 * in the selection is connected to a lifeline or an activation bar, or is a
 * sequence message. The messages keep the y where they are routed now (see
 * Graph.makeSequenceMessages).
 */
Menus.prototype.addSequenceEdgeStyleItem = function(menu, parent)
{
	var graph = this.editorUi.editor.graph;
	var cells = graph.getSelectionCells();

	for (var i = 0; i < cells.length; i++)
	{
		if (graph.isSequenceMessageCandidate(cells[i]))
		{
			Format.processMenuIcon(this.edgeStyleChange(menu, '', [mxConstants.STYLE_EDGE,
				mxConstants.STYLE_ELBOW, mxConstants.STYLE_CURVED, mxConstants.STYLE_NOEDGESTYLE,
				'libavoidRouting'], ['sequenceEdgeStyle', null, null, null, null], null,
				parent, true, Format.sequenceImage.src, function(graph, edges)
				{
					graph.makeSequenceMessages(edges);
				})).setAttribute('title', mxResources.get('sequenceDiagram'));

			break;
		}
	}
};

/**
 * Adds a style change item to the given menu.
 */
Menus.prototype.showIconOnly = function(elt)
{
	var td = elt.getElementsByTagName('td');

	for (var i = 0; i < td.length; i++)
	{
		if (td[i].getAttribute('class') == 'mxPopupMenuItem')
		{
			td[i].style.display = 'none';
		}
	}
	
	return elt;
};

/**
 * Adds a style change item to the given menu.
 */
Menus.prototype.styleChange = function(menu, label, keys, values, sprite, parent, fn, post, iconOnly, image)
{
	var apply = this.createStyleChangeFunction(keys, values);
	
	var elt = menu.addItem(label, image, mxUtils.bind(this, function()
	{
		var graph = this.editorUi.editor.graph;
		
		if (fn != null && graph.cellEditor.isContentEditing())
		{
			fn();
		}
		else
		{
			apply(post);
		}
	}), parent, sprite);
	
	if (iconOnly)
	{
		this.showIconOnly(elt);
	}
	
	return elt;
};

/**
 * 
 */
Menus.prototype.createStyleChangeFunction = function(keys, values)
{
	return mxUtils.bind(this, function(post)
	{
		var graph = this.editorUi.editor.graph;
		graph.stopEditing(false);
		
		graph.getModel().beginUpdate();
		try
		{
			var cells = graph.getEditableCells(graph.getSelectionCells());
			var autoSizeCells = false;
			
			for (var i = 0; i < keys.length; i++)
			{
				graph.setCellStyles(keys[i], values[i], cells);

				// Removes CSS alignment to produce consistent output
				if (keys[i] == mxConstants.STYLE_ALIGN)
				{
					graph.updateLabelElements(cells, function(elt)
					{
						elt.removeAttribute('align');
						elt.style.textAlign = null;
					});
				}
				
				// Updates autosize after font changes
				if (keys[i] == mxConstants.STYLE_FONTFAMILY ||
					keys[i] == 'fontSource')
				{
					autoSizeCells = true;
				}
			}
			
			if (autoSizeCells)
			{
				for (var j = 0; j < cells.length; j++)
				{
					if (graph.model.getChildCount(cells[j]) == 0)
					{
						graph.autoSizeCell(cells[j], false);
					}
				}
			}
			
			if (post != null)
			{
				post();
			}
			
			this.editorUi.fireEvent(new mxEventObject('styleChanged',
				'keys', keys, 'values', values, 'cells', cells));
		}
		finally
		{
			graph.getModel().endUpdate();
		}
	});
};

/**
 * Adds a style change item with a prompt to the given menu.
 */
Menus.prototype.promptChange = function(menu, label, hint, defaultValue, key, parent, enabled, fn, sprite, beforeFn)
{
	return menu.addItem(label, null, mxUtils.bind(this, function()
	{
		var graph = this.editorUi.editor.graph;
		var value = defaultValue;
    	var state = graph.getView().getState(graph.getSelectionCell());
    	
    	if (state != null)
    	{
    		value = state.style[key] || value;
    	}

		var doStopEditing = (beforeFn != null) ? beforeFn() : true;
    	
		var dlg = new FilenameDialog(this.editorUi, value, mxResources.get('apply'),
			mxUtils.bind(this, function(newValue)
		{
			if (newValue != null && newValue.length > 0)
			{
				if (doStopEditing)
				{
					graph.getModel().beginUpdate();
					try
					{
						graph.stopEditing(false);
						graph.setCellStyles(key, newValue);
					}
					finally
					{
						graph.getModel().endUpdate();
					}
				}
				
				if (fn != null)
				{
					fn(newValue);
				}
			}
		}), mxResources.get('enterValue') + ((hint.length > 0) ? (' ' + hint) : ''),
			null, null, null, null, function()
		{
			if (fn != null && beforeFn != null)
			{
				fn(null);
			}
		});
		this.editorUi.showDialog(dlg.container, 300, 80, true, true);
		dlg.init();
	}), parent, sprite, enabled);
};

/**
 * Adds a handler for showing a menu in the given element.
 */
Menus.prototype.pickColor = function(key, cmd, defaultValue, defaultColor, defaultColorValue, singleColorMode, title)
{
	this.editorUi.tryAndHandle(mxUtils.bind(this, function()
	{
		var graph = this.editorUi.editor.graph;

		if (cmd != null && graph.cellEditor.isContentEditing())
		{
			// Gets current foreground or background color
			var node = graph.getSelectedEditingElement();

			if (node != null && graph.cellEditor.textarea != null)
			{
				var color = graph.getTextColor(node, cmd == 'forecolor');
				var getColorFn = null;

				// Text without a color of its own has the font color of the
				// label, which default sets unless all text is selected. The
				// color window updates both if the text selection changes.
				if (cmd == 'forecolor')
				{
					var labelDefaultColorValue = defaultColorValue;

					getColorFn = function()
					{
						var elt = (graph.cellEditor.isContentEditing()) ?
							graph.getSelectedEditingElement() : null;
						var current = (elt != null) ? graph.getTextColor(elt, true) : null;

						return (current == 'default') ? graph.getEditingLabelFontColor() : current;
					};

					defaultColorValue = function()
					{
						var labelColor = graph.getEditingLabelFontColor();

						return (labelColor != 'default' && !graph.cellEditor.isAllTextSelected()) ?
							labelColor : labelDefaultColorValue;
					};

					if (color == 'default')
					{
						color = graph.getEditingLabelFontColor();
					}
				}

				this.editorUi.pickColor(color, mxUtils.bind(this, function(color)
				{
					if (graph.cellEditor.textarea != null)
					{
						// Sets the font color for the label if all text is selected
						if (cmd == 'forecolor')
						{
							graph.setEditingFontColor(color);
						}
						else
						{
							Graph.setTextColor(graph.cellEditor.textarea, color, false);
						}

						this.editorUi.fireEvent(new mxEventObject('styleChanged',
							'keys', [(cmd == 'forecolor') ? mxConstants.STYLE_FONTCOLOR :
								mxConstants.STYLE_LABEL_BACKGROUNDCOLOR], 'values', [color],
							'cells', [graph.cellEditor.getEditingCell()]));
					}
				}), defaultColor, defaultColorValue, singleColorMode, title, getColorFn);
			}
		}
		else
		{
			var getColorFn = function()
			{
				var cell = graph.getSelectionCell();
				var style = graph.resolveInheritedLabelStyles(cell,
					graph.getCellStyle(cell, false));

				return (style != null) ? (style[key] || mxConstants.NONE) : mxConstants.NONE;
			};

			this.editorUi.pickColor(getColorFn(), ColorDialog.createApplyFunction(
				this.editorUi, key), defaultColor, defaultColorValue,
				singleColorMode, title, getColorFn);
		}
	}));
};

/**
 * Adds a handler for showing a menu in the given element.
 */
Menus.prototype.toggleStyle = function(key, defaultValue)
{
	var graph = this.editorUi.editor.graph;
	var value = graph.toggleCellStyles(key, defaultValue);
	this.editorUi.fireEvent(new mxEventObject('styleChanged', 'keys', [key], 'values', [value],
			'cells', graph.getSelectionCells()));
};

/**
 * Called for an action that a menu shows without addMenuItem (eg. a button in
 * a row of a menu), so that the probes of the menus (Omnibox) see it.
 */
Menus.prototype.recordMenuAction = function(menu, key) { };

/**
 * Called for an item of a menu that runs no action (eg. a suggestion or a
 * choice of a row of a menu), so that the probes of the menus (Omnibox) can
 * offer it too: command is {id, label, run} with optional keys (the
 * resource keys of the label) and icon. This implementation does nothing.
 */
Menus.prototype.recordMenuCommand = function(menu, command) { };

/**
 * Adds the items after Layout in the arrange menu. This implementation does
 * nothing.
 */
Menus.prototype.addArrangeLayoutItems = function(menu, parent) { };

/**
 * Creates the keyboard event handler for the current graph and history.
 */
Menus.prototype.addMenuItem = function(menu, key, parent, trigger, sprite, label)
{
	if (this.hiddenMenuItems != null && this.hiddenMenuItems[key])
	{
		return null;
	}

	var action = this.editorUi.actions.get(key);

	if (action != null && (menu.showDisabled || action.isEnabled()) && action.visible)
	{
		var item = menu.addItem(label || action.getTitle(), null, mxUtils.bind(this, function(evt)
		{
			try
			{
				action.funct(trigger, evt);
			}
			catch (e)
			{
				this.editorUi.handleError(e);
			}
		}), parent, sprite, action.isEnabled());
		
		// Adds checkmark image
		if (action.toggleAction && item != null)
		{
			var checkmark = (action.isSelected()) ? menu.addCheckmark(item, Editor.checkmarkImage) : null;

			// Sets the checkmark of the open menu to the state of the action
			// (EditorUi.updateMenuToggles)
			item.updateMenuToggle = function()
			{
				var selected = action.isSelected();

				if (selected && checkmark == null)
				{
					checkmark = menu.addCheckmark(item, Editor.checkmarkImage);
				}
				else if (!selected && checkmark != null)
				{
					if (checkmark.parentNode != null)
					{
						checkmark.parentNode.removeChild(checkmark);
					}

					checkmark = null;
					item.setAttribute('aria-checked', 'false');
				}
			};
		}

		this.addShortcut(item, action, menu.hideShortcuts);

		// Disabled items say why in their tooltip (see getDisabledReason)
		if (!action.isEnabled() && item != null)
		{
			this.editorUi.updateDisabledReason(item, key,
				item.getAttribute('title'), false, true);
		}
		
		return item;
	}
	
	return null;
};

/**
 * Marks the given item as an item of the action with the given name that it
 * runs under other words, eg. Left Align of Arrange › Align for the action
 * Align Left, so the omnibox offers the action once, with the path of the
 * item and its label as a keyword (Omnibox.recordMenus). The item is null if
 * it is hidden. The optional labelKey is the resource key of the label of the
 * item, whose English text is a keyword too: a translated label may be the
 * text of several keys (Center and Middle of Arrange › Align are both Orta in
 * Turkish), so the omnibox only guesses the key of a label without it.
 */
Menus.prototype.setItemAction = function(item, name, labelKey)
{
	if (item != null)
	{
		item.omniboxAction = name;

		if (labelKey != null)
		{
			item.omniboxLabelKey = labelKey;
		}
	}
};

/**
 * Adds a checkmark to the given menuitem.
 */
Menus.prototype.addShortcut = function(item, action, asTooltip)
{
	if (action.shortcut != null)
	{
		if (asTooltip)
		{
			item.setAttribute('title', action.shortcut);
		}
		else
		{
			var td = item.firstChild.nextSibling.nextSibling;	
			var span = document.createElement('span');
			span.className = 'geMenuShortcut';
			mxUtils.write(span, action.shortcut);
			td.appendChild(span);
		}
	}
};

/**
 * Creates the keyboard event handler for the current graph and history.
 */
Menus.prototype.addMenuItems = function(menu, keys, parent, trigger, sprites)
{
	for (var i = 0; i < keys.length; i++)
	{
		if (keys[i] == '-')
		{
			menu.addSeparator(parent);
		}
		else
		{
			this.addMenuItem(menu, keys[i], parent, trigger, (sprites != null) ? sprites[i] : null);
		}
	}
};

/**
 * Creates the keyboard event handler for the current graph and history.
 */
Menus.prototype.createPopupMenu = function(menu, cell, evt)
{
	menu.smartSeparators = true;
	menu.hideShortcuts = true;
	this.addPopupMenuItems(menu, cell, evt);
};

/**
 * Creates the keyboard event handler for the current graph and history.
 */
Menus.prototype.addPopupMenuItems = function(menu, cell, evt)
{
	if (this.isShowHistoryItems())
	{
		this.addPopupMenuHistoryItems(menu, cell, evt);	
	}

	this.addPopupMenuEditItems(menu, cell, evt);

	if (this.isShowStyleItems())
	{
		this.addPopupMenuStyleItems(menu, cell, evt);
	}

	if (this.isShowArrangeItems())
	{
		this.addPopupMenuArrangeItems(menu, cell, evt);
	}

	this.addPopupMenuCellItems(menu, cell, evt);
	this.addPopupMenuSelectionItems(menu, cell, evt);
};

/**
 * Creates the keyboard event handler for the current graph and history.
 */
Menus.prototype.isShowHistoryItems = function()
{
	return true;
};

/**
 * Creates the keyboard event handler for the current graph and history.
 */
Menus.prototype.addPopupMenuHistoryItems = function(menu, cell, evt)
{
	if (this.editorUi.editor.graph.isSelectionEmpty())
	{
		this.addMenuItems(menu, ['undo', 'redo'], null, evt);
	}
};

/**
 * Paints the label of the given menu item in the color of destructive
 * actions: red, as Delete in the context menu (Fusion paints it in its
 * danger color, fusion.css).
 */
Menus.prototype.setDangerItem = function(item)
{
	if (item != null && item.firstChild != null &&
		item.firstChild.nextSibling != null)
	{
		item.firstChild.nextSibling.style.color = 'red';
	}
};

/**
 * Creates the keyboard event handler for the current graph and history.
 */
Menus.prototype.addPopupDeleteItem = function(menu, cell, evt)
{
	var item = this.addMenuItem(menu, 'delete');
	this.setDangerItem(item);

	if (item != null && item.firstChild != null &&
		item.firstChild.nextSibling != null)
	{
		var graph = this.editorUi.editor.graph;

		if (graph.getSelectionCount() > 1)
		{
			item.firstChild.nextSibling.innerHTML =
				mxUtils.htmlEntities(mxResources.get('delete') +
				' (' + graph.getSelectionCount() + ')');
		}
	}
};

/**
 * Creates the keyboard event handler for the current graph and history.
 */
Menus.prototype.addPopupMenuEditItems = function(menu, cell, evt)
{
	if (this.editorUi.editor.graph.isSelectionEmpty())
	{
		this.addMenuItems(menu, ['pasteHere'], null, evt);
	}
	else
	{
		this.addMenuItems(menu, ['cut', 'copy', 'duplicate',
			'-', 'delete', 'lockUnlock'], null, evt);
	}
};

/**
 * Creates the keyboard event handler for the current graph and history.
 */
Menus.prototype.isShowStyleItems = function()
{
	return true;
};

/**
 * Returns the names of the actions for the newEdgeStyle of the selection:
 * setAsDefaultForNewConnections for a single edge with an editable source
 * and clearDefaultForNewConnections for a single vertex with a newEdgeStyle.
 */
Menus.prototype.getNewEdgeStyleActions = function()
{
	var graph = this.editorUi.editor.graph;
	var cell = graph.getSelectionCell();
	var result = [];

	if (graph.isEnabled() && graph.getSelectionCount() == 1)
	{
		if (graph.getNewEdgeStyleSource(cell) != null)
		{
			result.push('setAsDefaultForNewConnections');
		}
		else if (graph.model.isVertex(cell) && graph.isCellEditable(cell) &&
			graph.getCurrentCellStyle(cell)['newEdgeStyle'] != null)
		{
			result.push('clearDefaultForNewConnections');
		}
	}

	return result;
};

/**
 * Creates the keyboard event handler for the current graph and history.
 */
Menus.prototype.addPopupMenuStyleItems = function(menu, cell, evt)
{
	if (this.editorUi.editor.graph.getSelectionCount() == 1)
	{
		this.addMenuItems(menu, ['-', 'setAsDefaultStyle'].concat(
			this.getNewEdgeStyleActions()), null, evt);
	}
	else if (this.editorUi.editor.graph.isSelectionEmpty())
	{
		this.addMenuItems(menu, ['-', 'clearDefaultStyle'], null, evt);
	}
};

/**
 * Creates the keyboard event handler for the current graph and history.
 */
Menus.prototype.isShowArrangeItems = function()
{
	return true;
};

/**
 * Creates the keyboard event handler for the current graph and history.
 */
Menus.prototype.addPopupMenuArrangeItems = function(menu, cell, evt)
{
	var graph = this.editorUi.editor.graph;
	
	// Shows group actions
	if (graph.getSelectionCount() > 1 || (graph.getSelectionCount() > 0 &&
		!graph.getModel().isEdge(cell) && !graph.isSwimlane(cell) &&
		graph.getModel().getChildCount(cell) > 0 && graph.isCellEditable(cell)))
	{
		this.addMenuItems(menu, ['group', 'ungroup'], null, evt);
	}

	var count = graph.getEditableCells(graph.getSelectionCells()).length;

	if (count > 1)
	{
		menu.addSeparator();
		this.addSubmenu('align', menu);
		this.addSubmenu('distribute', menu);
	}

	if (count >= 1)
	{
		this.addMenuItems(menu, ['-', 'toFront', 'toBack'], null, evt);
		
		if (this.isShowCellEditItems() && graph.getSelectionCount() == 1)
		{
			this.addMenuItems(menu, ['bringForward', 'sendBackward'], null, evt);
		}
	}
};

/**
 * Creates the keyboard event handler for the current graph and history.
 */
Menus.prototype.addPopupMenuCellItems = function(menu, cell, evt)
{
	var graph = this.editorUi.editor.graph;
	var ss = this.editorUi.getSelectionState();
	var state = graph.view.getState(cell);
	
	if (state != null)
	{
		// Adds reset waypoints option if waypoints exist
		var geo = graph.getModel().getGeometry(cell);
		var hasWaypoints = geo != null && geo.points != null && geo.points.length > 0;
		menu.addSeparator();

		if (this.isShowStyleItems() && ss.vertices.length == 0 && ss.edges.length > 0)
		{
			this.addSubmenu('line', menu);

			if (mxUtils.getValue(state.style, mxConstants.STYLE_EDGE, null) != 'entityRelationEdgeStyle' &&
				mxUtils.getValue(state.style, mxConstants.STYLE_SHAPE, null) != 'arrow')
			{
				if (this.isShowCellEditItems() && ss.vertices.length == 0 && ss.edges.length > 0)
				{
					this.addMenuItem(menu, 'turn', null, evt, null, mxResources.get('reverse'));
				}
				
				if (graph.getSelectionCount() == 1)
				{	
					var handler = graph.selectionCellsHandler.getHandler(cell);
					var isWaypoint = false;
					
					if (hasWaypoints && handler instanceof mxEdgeHandler &&
						handler.bends != null && handler.bends.length > 2)
					{
						var index = handler.getHandleForEvent(
							graph.updateMouseEvent(new mxMouseEvent(evt)));

						// Ignores ghosted and virtual waypoints
						if (index > 0 && index < handler.bends.length - 1 &&
							(handler.bends[index] == null ||
							handler.bends[index].node == null ||
							handler.bends[index].node.style.opacity == ''))
						{
							// Configures removeWaypoint action before execution
							// Using trigger parameter is cleaner but have to find waypoint here anyway.
							var rmWaypointAction = this.editorUi.actions.get('removeWaypoint');
							rmWaypointAction.handler = handler;
							rmWaypointAction.index = index;

							isWaypoint = true;
						}
					}
					
					// Waypoints are hidden while ignored for a collapsed terminal
					if (isWaypoint || !graph.view.isCollapsedPointsIgnored(cell, graph.getCurrentCellStyle(cell)))
					{
						this.addMenuItems(menu, [(isWaypoint) ? 'removeWaypoint' : 'addWaypoint'], null, evt);
					}
				}
			}
		}

		if (this.isShowCellEditItems() &&
			((ss.vertices.length == 0 && ss.edges.length > 0) ||
			(hasWaypoints || (graph.getModel().isVertex(cell) &&
			graph.getModel().getEdgeCount(cell) > 0))))
		{
			this.addMenuItems(menu, ['clearWaypoints'], null, evt);
		}

		this.addPopupMenuTieItems(menu, evt);

		if (this.isShowCellEditItems() &&
			graph.getSelectionCount() == 1 &&
			graph.isCellEditable(cell))
		{
			this.addPopupMenuCellEditItems(menu, cell, evt);
		}
	}
};

/**
 * Adds the items of ties in every theme, as the context menu of Fusion (the
 * driver, 19 November 2026: "Tie muss in Simple und Classic direkt
 * erreichbar sein, in der Inline Toolbar bei mehreren markierten Kanten und
 * auch im Kontextmenü"): Bundle for two or more connectors without shapes,
 * with what it does as its tooltip, Draw a tie after it on coarse pointers
 * and for touches, which have no Alt+Shift+drag, and Select tied connectors
 * and Unbundle for ties and connectors with ties. The menus without the edit
 * items of cells (Simple, Sketch and Minimal) have them in a group of their
 * own.
 */
Menus.prototype.addPopupMenuTieItems = function(menu, evt)
{
	var ui = this.editorUi;
	var graph = ui.editor.graph;
	var ss = ui.getSelectionState();
	var bundle = ss.vertices.length == 0 && ss.edges.length > 1;
	var ties = graph.hasTies(graph.getSelectionCells());

	if (bundle || ties)
	{
		if (!this.isShowCellEditItems())
		{
			menu.addSeparator();
		}

		if (bundle)
		{
			var item = this.addMenuItem(menu, 'bundle', null, evt);

			if (item != null)
			{
				item.setAttribute('title', mxResources.get('bundleHint'));
			}

			// Also for a touch on a touchscreen laptop (see isCoarseEvent)
			if (ui.isCoarseEvent(evt))
			{
				item = this.addMenuItem(menu, 'drawTie', null, evt);

				if (item != null)
				{
					item.setAttribute('title', mxResources.get('drawTieHint'));
				}
			}
		}

		if (ties)
		{
			this.addMenuItems(menu, ['selectTiedEdges', 'unbundle'], null, evt);
		}
	}
};

/**
 * Creates the keyboard event handler for the current graph and history.
 */
Menus.prototype.isShowCellEditItems = function()
{
	return true;
};

/**
 * Creates the keyboard event handler for the current graph and history.
 */
Menus.prototype.addPopupMenuCellEditItems = function(menu, cell, evt, parent)
{
	var graph = this.editorUi.editor.graph;
	var state = graph.view.getState(cell);
	this.addMenuItems(menu, ['-', 'editStyle', 'editData', 'editLink'], parent, evt);
	
	// Shows edit image action if there is an image in the style
	if (graph.getModel().isVertex(cell) && mxUtils.getValue(state.style, mxConstants.STYLE_IMAGE, null) != null)
	{
		menu.addSeparator();
		this.addMenuItem(menu, 'image', parent, evt).firstChild.nextSibling.innerHTML = mxResources.get('editImage') + '...';
		this.addMenuItem(menu, 'crop', parent, evt);
	}

	if (graph.getModel().isVertex(cell) && graph.isCellConnectable(cell))
	{
		this.addConnectionPointMenuItem(menu, cell, parent, evt);
		this.addMenuItem(menu, 'editConnectionPoints', parent, evt);
	}

	if (state != null && mxUtils.getValue(state.style, mxConstants.STYLE_SHAPE) === 'mxgraph.basic.polygon')
	{
		this.addMenuItem(menu, 'editPolygon', parent, evt);
	}
};

/**
 * Adds addConnectionPoint for the given cell if the location of the context
 * menu maps to a connection point of the cell (see
 * Graph.getConnectionConstraintForPoint). Must only be used in menus that
 * are opened by the popup menu handler.
 */
Menus.prototype.addConnectionPointMenuItem = function(menu, cell, parent, evt)
{
	var graph = this.editorUi.editor.graph;

	if (cell != null && graph.getModel().isVertex(cell) &&
		graph.isCellConnectable(cell) && !graph.isCellLocked(cell))
	{
		// Adds a connection point at the location of the context menu
		var pt = graph.popupMenuHandler.getTriggerPoint();

		if (graph.getConnectionConstraintForPoint(
			graph.view.getState(cell), pt.x, pt.y) != null)
		{
			this.addMenuItem(menu, 'addConnectionPoint', parent, evt);
		}
	}
};

/**
 * Creates the keyboard event handler for the current graph and history.
 */
Menus.prototype.addPopupMenuSelectionItems = function(menu, cell, evt)
{
	if (this.editorUi.editor.graph.isSelectionEmpty())
	{
		this.addMenuItems(menu, ['-', 'selectAll', 'selectVertices', 'selectEdges'], null, evt);
	}
};

/**
 * Creates the keyboard event handler for the current graph and history.
 */
Menus.prototype.createMenubar = function(container)
{
	var menubar = new Menubar(this.editorUi, container);

	var initMenubar = mxUtils.bind(this, function()
	{
		var menus = this.defaultMenuItems;
		
		for (var i = 0; i < menus.length; i++)
		{
			(mxUtils.bind(this, function(menu, name)
			{
				var elt = menubar.addMenu(this.getMenuTitle(name), mxUtils.bind(this, function(popupMenu, parent)
				{
					try
					{
						// Allows extensions of menu.funct
						menu.funct.apply(this, arguments);
						this.appendPluginMenuItems(name, popupMenu, parent);
					}
					catch (e)
					{
						// ignore
					}
				}));
				
				this.menuCreated(menu, elt);
			}))(this.get(menus[i]), menus[i]);
		}
		
		if (Editor.currentTheme == 'kennedy' ||
			Editor.currentTheme == 'atlas')
		{
			container.appendChild(this.editorUi.statusContainer);
		}
	});

	initMenubar();

	// Adds language change listener
	var refresh = mxUtils.bind(this, function()
	{
		container.innerHTML = '';
		initMenubar();
	});

	this.editorUi.addListener('currentThemeChanged', refresh);
	this.editorUi.addListener('languageChanged', refresh);

	return menubar;
};

/**
 * Makes the given element follow the enabled state of the given menu. The
 * menus live as long as the editor while the elements of the Format panel
 * (Font and Style of the Text tab) and of the menu bar (after a change of
 * the theme or the language) are created again, so the listener holds the
 * element weakly (addElementListener) and does not keep removed panels alive.
 */
Menus.prototype.menuCreated = function(menu, elt, className)
{
	if (elt != null)
	{
		className = (className != null) ? className : 'geItem';
		elt.className = className;

		Menus.addElementListener(menu, 'stateChanged', elt, function(item)
		{
			Menus.setElementEnabled(item, menu.enabled, className);
		});
	}
};

/**
 * Shows the given element of a menu enabled or disabled (see menuCreated).
 */
Menus.setElementEnabled = function(item, enabled, className)
{
	item.enabled = enabled;
	item.setAttribute('aria-disabled', (enabled) ? 'false' : 'true');

	if (!enabled)
	{
		item.className = className + ' mxDisabled';

		if (document.documentMode == 8)
		{
			item.style.color = '#c3c3c3';
		}
	}
	else
	{
		item.className = className;

		if (document.documentMode == 8)
		{
			item.style.color = '';
		}
	}
};

/**
 * Adds a listener for the given event of the given mxEventSource that calls
 * fn with the given element, the sender and the event while the element
 * exists. The element is held by a WeakRef (where the browser has one), so
 * the source, which lives longer, does not keep it alive: fn must not hold
 * the element itself. The listeners of collected elements are removed when
 * the next element listener is added to the source (not while an event is
 * fired, which would skip the next listener).
 */
Menus.addElementListener = function(source, name, elt, fn)
{
	if (typeof WeakRef !== 'function')
	{
		source.addListener(name, function(sender, evt)
		{
			fn(elt, sender, evt);
		});
	}
	else
	{
		var entries = source.elementListeners;

		if (entries == null)
		{
			entries = [];
			source.elementListeners = entries;
		}
		else
		{
			for (var i = entries.length - 1; i >= 0; i--)
			{
				if (entries[i].ref.deref() == null)
				{
					source.removeListener(entries[i].listener);
					entries.splice(i, 1);
				}
			}
		}

		var entry = Menus.createElementListener(new WeakRef(elt), fn);
		entries.push(entry);
		source.addListener(name, entry.listener);
	}
};

/**
 * Returns {ref, listener} for addElementListener. A function of its own, so
 * the listener holds only the WeakRef and fn.
 */
Menus.createElementListener = function(ref, fn)
{
	return {ref: ref, listener: function(sender, evt)
	{
		var elt = ref.deref();

		if (elt != null)
		{
			fn(elt, sender, evt);
		}
	}};
};

/**
 * Construcs a new menubar for the given editor.
 */
function Menubar(editorUi, container)
{
	this.editorUi = editorUi;
	this.container = container;
};

/**
 * Adds the menubar elements.
 */
Menubar.prototype.hideMenu = function()
{
	this.editorUi.hideCurrentMenu();
};

/**
 * Adds a submenu to this menubar.
 */
Menubar.prototype.addMenu = function(label, fn, before, clickFn)
{
	var elt = this.editorUi.createMenuElement(label, fn, clickFn);
	elt.className = 'geMenubar';	
	
    if (before != null)
    {
    	this.container.insertBefore(elt, before);
    }
    else
    {
    	this.container.appendChild(elt);
    }
	
	return elt;
};

/**
 * Creates the keyboard event handler for the current graph and history.
 */
Menubar.prototype.destroy = function()
{
	// do nothing
};

/**
 * Constructs a new action for the given parameters.
 */
function Menu(funct, enabled)
{
	mxEventSource.call(this);
	this.funct = funct;
	this.enabled = (enabled != null) ? enabled : true;
};

// Menu inherits from mxEventSource
mxUtils.extend(Menu, mxEventSource);

/**
 * Sets the enabled state of the action and fires a stateChanged event.
 */
Menu.prototype.isEnabled = function()
{
	return this.enabled;
};

/**
 * Sets the enabled state of the action and fires a stateChanged event.
 */
Menu.prototype.setEnabled = function(value)
{
	if (this.enabled != value)
	{
		this.enabled = value;
		this.fireEvent(new mxEventObject('stateChanged'));
	}
};

/**
 * Sets the enabled state of the action and fires a stateChanged event.
 */
Menu.prototype.execute = function(menu, parent)
{
	this.funct(menu, parent);
};

/**
 * "Installs" menus in EditorUi.
 */
EditorUi.prototype.createMenus = function()
{
	return new Menus(this);
};
