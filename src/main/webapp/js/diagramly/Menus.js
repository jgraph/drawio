/**
 * Copyright (c) 2006-2020, JGraph Holdings Ltd
 * Copyright (c) 2006-2020, draw.io AG
 */
(function()
{
	// Adds scrollbars for menus that exceed the page height
	var mxPopupMenuShowMenu = mxPopupMenu.prototype.showMenu;
	mxPopupMenu.prototype.showMenu = function()
	{
		this.div.style.overflowY = 'auto';
		this.div.style.overflowX = 'hidden';
		var h0 = Math.max(document.body.clientHeight, document.documentElement.clientHeight);
		this.div.style.maxHeight = (h0 - (EditorUi.isElectronApp? 50 : 10)) + 'px'; //In Electron and without titlebar, the top item is not selectable

		mxPopupMenuShowMenu.apply(this, arguments);
	};
	
	// Styles for the live layout containers used by Insert > Layout and by
	// the Advanced sidebar section (Sidebar-Advanced.js) — a single source
	// so menu inserts and sidebar templates stay in sync. Both variants are
	// transparentBounds=1 containers: the stored geometry stays pinned at
	// (0,0,0,0) with the children carrying the absolute position, the
	// visible box is derived from the children expanded by groupPadding
	// (plus the swimlane title bar), and every layout run anchors at the
	// content's current top-left — parent resize (resizeLayoutRoot /
	// resizeParent) is disabled automatically for transparent roots. The
	// menu inserts a borderless group (style); the sidebar templates keep
	// the titled swimlane look (sidebarStyle). The spacing matches the
	// legacy flowLayout/treeLayout sidebar containers: 50 between
	// ranks/levels, 30 (flow) / 40 (tree) between siblings. elk.padding is
	// inert while the container is transparent (the anchor cancels it) but
	// keeps the legacy margins if transparentBounds is ever toggled off.
	// The ELK entries use the JSON childLayout form and run through the
	// layout-manager path; see CLAUDE.md "ELK childLayout containers".
	// ELK considerModelOrder strategy of the flow (elkLayered) containers:
	// model order breaks crossing-minimization ties and never adds crossings.
	Menus.flowModelOrder = 'NODES_AND_EDGES';

	// Default style for edges seeded inside the layout containers below.
	Menus.layoutContainerEdgeStyle = 'html=1;rounded=1;curved=0;' +
		'sourcePerimeterSpacing=0;targetPerimeterSpacing=0;startSize=6;endSize=6;';

	Menus.layoutContainers = (function()
	{
		var elkChildLayout = function(layout, config)
		{
			config.resizeLayoutRoot = true;

			// Pin node sizes (the Arrange dialog's default): without this the
			// applier writes ELK's node sizes back on every re-run, and ELK
			// grows nodes for their labels — a manual resize of a shape in
			// the container would be overwritten by the next run.
			config.resizeNodes = false;

			// URL-encoded so no ';' or '=' from the JSON can corrupt the
			// style-string parsing (see Graph.encodeChildLayout).
			return 'childLayout=' + Graph.encodeChildLayout(
				[{layout: layout, config: config}]) + ';';
		};

		var group = function(extra)
		{
			return 'group;connectable=0;transparentBounds=1;groupPadding=20;' + extra;
		};

		var swimlane = function(sideTitle, extra)
		{
			return 'swimlane;html=1;startSize=20;horizontal=' +
				((sideTitle) ? '0' : '1') + ';resizable=0;fontSize=12;' +
				'transparentBounds=1;groupPadding=20;swimlaneCorners=1;' + extra;
		};

		// The optional vertex and edge styles are the styles of the seed cells
		// (default is a box with wrapped text and the edge style of the caller)
		var entry = function(sideTitle, width, height, extra, vertexStyle, edgeStyle)
		{
			return {width: width, height: height, style: group(extra),
				sidebarStyle: swimlane(sideTitle, extra),
				vertexStyle: (vertexStyle != null) ? vertexStyle : 'whiteSpace=wrap;html=1;',
				edgeStyle: edgeStyle};
		};

		var topPad = '[top=40,left=20,bottom=20,right=20]';
		var leftPad = '[top=20,left=40,bottom=20,right=20]';

		// Flow containers keep the model order where crossing minimization
		// has no preference (Menus.flowModelOrder), so a shape added to a
		// branch stays where it was dropped instead of the branches being
		// reshuffled on every insert — the layered counterpart of the
		// geometry-based sibling order of the tree containers.
		return {
			horizontalFlow: entry(true, 460, 150, 'containerType=tree;' +
				elkChildLayout('elkLayered', {'elk.direction': 'RIGHT',
					'elk.layered.spacing.nodeNodeBetweenLayers': '50',
					'elk.layered.considerModelOrder.strategy': Menus.flowModelOrder,
					'elk.padding': leftPad, edgeStyle: 'orthogonalEdgeStyle',
					corners: 'rounded', extractIsolated: false})),
			verticalFlow: entry(false, 270, 280, 'containerType=tree;' +
				elkChildLayout('elkLayered', {'elk.direction': 'DOWN',
					'elk.layered.spacing.nodeNodeBetweenLayers': '50',
					'elk.layered.considerModelOrder.strategy': Menus.flowModelOrder,
					'elk.padding': topPad, edgeStyle: 'orthogonalEdgeStyle',
					corners: 'rounded', extractIsolated: false})),
			// edgeNode = half of nodeNode centers the shared tree-edge channel
			// between the levels (mrtree routes it at level end + edgeNode).
			// corners 'rounded' (edge mode stays 'auto') so edges drawn with
			// the session's default style get their corners normalized to the
			// seeded rounded=1 look on the next run; radial/organic/circle
			// route straight edges where corners have no visual effect.
			horizontalTree: entry(true, 300, 160, 'containerType=tree;' +
				elkChildLayout('elkTree', {'elk.direction': 'RIGHT',
					'elk.spacing.nodeNode': '40',
					'elk.spacing.edgeNode': '20', 'elk.padding': leftPad,
					corners: 'rounded'})),
			verticalTree: entry(false, 280, 180, 'containerType=tree;' +
				elkChildLayout('elkTree', {'elk.direction': 'DOWN',
					'elk.spacing.nodeNode': '40',
					'elk.spacing.edgeNode': '20', 'elk.padding': topPad,
					corners: 'rounded'})),
			radialTree: entry(false, 320, 320, 'containerType=tree;' +
				elkChildLayout('elkRadial', {'elk.padding': topPad})),
			organic: entry(false, 320, 320,
				elkChildLayout('elkOrganic', {'elk.padding': topPad})),
			circle: entry(false, 320, 320, 'childLayout=circleLayout;'),
			// Straight connectors without arrows. The shapes pass them on to
			// the connectors of the tree tools (newEdgeStyle), which start
			// with the current style for the children of a root.
			balloonTree: entry(false, 645, 537, 'containerType=tree;childLayout=' +
				Graph.encodeChildLayout([{layout: 'BalloonTreeLayout',
					config: {levelDistance: 30, nodeDistance: 10, arc: 300, childArc: 90}}]) + ';',
				'whiteSpace=wrap;html=1;newEdgeStyle=' + Graph.encodeNewEdgeStyle(
					{edgeStyle: 'none', startArrow: 'none', endArrow: 'none'}) + ';',
				Menus.layoutContainerEdgeStyle + 'startArrow=none;endArrow=none;'),
			// The shapes of the mindmap in the Advanced sidebar (see Trees.js):
			// an ellipse as the root, topics that fit their label and curved
			// connectors
			mindmap: (function()
			{
				var newEdgeStyle = 'newEdgeStyle=' + Graph.encodeNewEdgeStyle({
					edgeStyle: 'entityRelationEdgeStyle', startArrow: 'none',
					endArrow: 'none', segment: 10, curved: 1, sourcePerimeterSpacing: 0,
					targetPerimeterSpacing: 0}) + ';';
				var def = entry(false, 380, 116, 'containerType=tree;childLayout=' +
					Graph.encodeChildLayout([{layout: 'MindmapLayout',
						config: {levelDistance: 40, nodeDistance: 10}}]) + ';',
					'whiteSpace=wrap;html=1;rounded=1;arcSize=50;align=center;' +
					'verticalAlign=middle;strokeWidth=1;autosize=1;spacing=4;' +
					'treeFolding=1;treeMoving=1;' + newEdgeStyle,
					'edgeStyle=entityRelationEdgeStyle;startArrow=none;endArrow=none;' +
					'segment=10;curved=1;sourcePerimeterSpacing=0;targetPerimeterSpacing=0;');
				def.vertexSize = [80, 20];
				def.rootStyle = 'ellipse;whiteSpace=wrap;html=1;align=center;' +
					'treeFolding=1;treeMoving=1;' + newEdgeStyle;

				return def;
			})()
		};
	})();

	Menus.prototype.createHelpLink = function(href)
	{
		return this.editorUi.createHelpIcon(href);
	};

	Menus.prototype.addLinkToItem = function(item, href)
	{
		if (item != null)
		{
			item.firstChild.nextSibling.appendChild(this.createHelpLink(href));
		}
	};

	/**
	 * Adds the collaboration items for the current file as one section.
	 */
	Menus.prototype.addCollaborationItems = function(menu, parent)
	{
		var file = this.editorUi.getCurrentFile();

		if (file != null && file.isRealtimeEnabled() && file.isRealtimeSupported())
		{
			this.addMenuItems(menu, ['-', 'showRemoteCursors', 'shareCursor',
				'bringEveryoneToMe', 'presentToEveryone'], parent);
		}
	};

	/**
	 * Adds the state of the network to the given menu of Share as a disabled
	 * item and a separator: offline or the state of saving and realtime (not
	 * in the standalone app).
	 */
	Menus.prototype.addShareNetworkStatus = function(menu, parent)
	{
		var ui = this.editorUi;

		if (!ui.isStandaloneApp())
		{
			var err = (ui.isOffline(true)) ? mxResources.get('offline') :
				ui.getNetworkStatus();

			if (err != null)
			{
				menu.addItem(err, null, null, parent, null, false);
				menu.addSeparator(parent);
			}
		}
	};

	/**
	 * Returns true if Share has Presentation mode: on the own domains of
	 * draw.io, not in the desktop app and in apps added to the home screen.
	 */
	Menus.prototype.isPresentationModeShown = function()
	{
		var ui = this.editorUi;

		return !EditorUi.isElectronApp && ui.isOwnGDriveDomain() &&
			ui.getServiceName() == 'draw.io' && !navigator.standalone;
	};

	/**
	 * Returns the entries of Share in Simple and Fusion in their order, in two
	 * groups (the driver, 13 November 2026): Share, Publish and the export
	 * entry (export, the look adds its own), then Presentation mode and
	 * Explore. Both looks add the state of the network before them and the
	 * accounts after them; Fusion adds captions, hints and Follow me.
	 */
	Menus.prototype.getShareMenuGroups = function()
	{
		var first = (this.editorUi.isStandaloneApp()) ? [] : ['share'];
		var present = (this.isPresentationModeShown()) ? ['presentationMode'] : [];

		return [first.concat(['publishLink', 'export']), present.concat(['exploreMode'])];
	};

	/**
	 * The captions of the groups of Share (getShareMenuGroups) and the second
	 * lines of its items by the names of the groups, shared by Share of Fusion
	 * (addSimpleShareItems in SimpleMenus.js) and Share with the switch
	 * shareMenu in the other looks (addShareMenuItems). The resources are those
	 * of Fusion.
	 */
	Menus.prototype.shareMenuCaptions = ['share', 'present'];

	Menus.prototype.shareMenuHints = {'share': 'shareInviteHint', 'publishLink': 'publishHint',
		'lastExport': 'lastExportHint', 'export': 'exportFormatsHint',
		'presentationMode': 'presentationModeHint', 'exploreMode': 'exploreHint',
		'presentToEveryone': 'followMeHint', 'bringEveryoneToMe': 'bringEveryoneToMeHint'};

	/**
	 * The glyphs of the items of Share by the names of the groups: those of
	 * Share in Fusion (SimpleUi.icons share, globe, exportAgain, download, play,
	 * explore, eye and cursor: outline on a 24 grid, stroke 1.8, round caps; the test
	 * share-menu-fusion of test/classic-simple compares them), as Simple and
	 * Classic have no glyphs for these items. The share glyph is also on Share
	 * of Simple (updateSimpleShareButton).
	 */
	Menus.shareMenuGlyphs = {
		'share': '<path d="M12 14.5v-11M8.5 7 12 3.5 15.5 7"/><path d="M9 10H7a1.5 1.5 0 0 0-1.5 ' +
			'1.5V19A1.5 1.5 0 0 0 7 20.5h10a1.5 1.5 0 0 0 1.5-1.5v-7.5A1.5 1.5 0 0 0 17 10h-2"/>',
		'publishLink': '<circle cx="12" cy="12" r="8.5"/><path d="M3.5 12h17M12 3.5c2.5 2.6 3.5 5.4 3.5 ' +
			'8.5s-1 5.9-3.5 8.5c-2.5-2.6-3.5-5.4-3.5-8.5s1-5.9 3.5-8.5z"/>',
		'export': '<path d="M12 4v11M7 10l5 5 5-5M5 19.5h14"/>',
		'presentationMode': '<path d="M3.5 12h3M9 12h2M13.5 12h1"/><path d="M16.5 8l4 4-4 4z"/>',
		'exploreMode': '<circle cx="12" cy="12" r="8.5"/><path d="M15.5 8.5l-2 5-5 2 2-5z"/>',
		'presentToEveryone': '<path d="M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 ' +
			'12z"/><circle cx="12" cy="12" r="3"/>',
		'bringEveryoneToMe': '<path d="M5 3.5l13 7.2-5.6 1.4-2.6 5.4z"/>'};

	// Export... with the last settings exports again: the circular arrow of
	// replay (Material Symbols) over the tray of the download of the export
	// entry, as in Fusion (SimpleUi.icons.exportAgain in SimpleModern.js), so
	// that no two items of the menu share a glyph
	Menus.shareMenuGlyphs['lastExport'] = '<path d="M6 9.5a6 6 0 1 0 1.76-4.24"/>' +
		'<path d="M6 3.5v3.2h3.2M5 19.5h14"/>';

	/**
	 * Returns the image of the glyph of the given item of Share (shareMenuGlyphs)
	 * as a data URI, as Fusion draws its glyphs (SimpleUi.createSvgIcon), or null.
	 */
	Menus.prototype.getShareMenuGlyph = function(name)
	{
		return (Object.prototype.hasOwnProperty.call(Menus.shareMenuGlyphs, name)) ?
			Editor.createSvgDataUri('<svg xmlns="http://www.w3.org/2000/svg" ' +
				'viewBox="0 0 24 24" fill="none" stroke="#000" stroke-width="1.8" ' +
				'stroke-linecap="round" stroke-linejoin="round">' +
				Menus.shareMenuGlyphs[name] + '</svg>') : null;
	};

	/**
	 * Returns a new glyph of the given image (getShareMenuGlyph): a mask in the
	 * color of the text, so that it follows dark mode, hover and disabled.
	 */
	Menus.prototype.createShareMenuGlyph = function(image)
	{
		var glyph = document.createElement('span');
		glyph.className = 'geMenuGlyph';
		glyph.style.setProperty('--ge-menu-glyph', 'url(\'' + image + '\')');
		glyph.setAttribute('aria-hidden', 'true');

		return glyph;
	};

	/**
	 * Adds the given caption of Share (shareMenuCaptions) to the given menu or
	 * submenu and returns its row: a heading in capitals that is not an
	 * item (the keys skip it) and is hidden from screen readers, which hear the
	 * items with their second lines, as the captions of Fusion.
	 */
	Menus.prototype.addShareMenuCaption = function(menu, parent, title)
	{
		var owner = parent || menu;
		var tbody = owner.tbody;
		var tr = null;

		if (tbody != null)
		{
			// A separator that smartSeparators keeps for the next item (after the
			// state of the network) goes above the caption
			if (owner.willAddSeparator)
			{
				if (owner.containsItems)
				{
					menu.addSeparator(parent, true);
				}

				owner.willAddSeparator = false;
			}

			tr = document.createElement('tr');
			tr.className = 'geMenuCaption';
			tr.setAttribute('aria-hidden', 'true');
			var td = document.createElement('td');
			td.setAttribute('colspan', '3');
			td.setAttribute('role', 'presentation');
			mxUtils.write(td, title);
			tr.appendChild(td);
			tbody.appendChild(tr);
		}

		return tr;
	};

	/**
	 * Adds the glyph and the second line of the given item of Share by the name
	 * of its group (shareMenuGlyphs, shareMenuHints), the second line of
	 * hintName if it is given (Export... that opens the last export keeps the
	 * download). A checked item (Follow me while presenting) shows its
	 * checkmark in place of the glyph.
	 */
	Menus.prototype.addShareMenuDecoration = function(item, name, hintName)
	{
		if (item != null && item.cells != null && item.cells.length > 1)
		{
			var image = this.getShareMenuGlyph(name);
			var hint = this.shareMenuHints[(hintName != null) ? hintName : name];

			if (image != null && item.getAttribute('aria-checked') != 'true')
			{
				item.cells[0].appendChild(this.createShareMenuGlyph(image));
			}

			if (hint != null)
			{
				// A span: the menu styles the divs of its labels as checkmarks
				var span = document.createElement('span');
				span.className = 'geMenuHint';
				mxUtils.write(span, mxResources.get(hint));
				item.cells[1].appendChild(span);
				item.setAttribute('data-menu-hint', '1');
			}
		}

		return item;
	};

	/**
	 * Adds the items of Share in Simple (getShareMenuGroups) in the look of the
	 * menu of Fusion (the driver, 17 November 2026: "soll auch so aussehen wie
	 * im Fusion Theme"): the captions Share and Present instead of separators,
	 * each item with its glyph and what it does as a second line, in the frame
	 * of the context menu of the theme (a dropdown has the background, border,
	 * radius and shadow of the context menu of its theme; bars and toolbars
	 * keep theirs), so grey in Simple, as its context menu, and white in
	 * Fusion. A caption is only added to a group with items. The export entry
	 * is Export... alone in every theme while the Export dialog is on, as in
	 * Share of Fusion (Embed ▸ stays in File and …), which opens the format
	 * and the settings of the last export while that is on (the driver, 17
	 * November 2026: no Export as next to it), else Export as ▸, also while
	 * Export... is hidden (isSimpleExportItemShown); nothing if Export as ▸
	 * is hidden (hideMenuItems). Files with collaborators in
	 * realtime (Google Drive and OneDrive, see isFollowMeShown) also have
	 * Follow me (the action
	 * presentToEveryone; the driver, 17 November 2026:
	 * "in Google Mode vielleicht noch Follow Me. Bei Share") and Bring
	 * Everyone to Me after Explore, as in Share of Fusion (the driver, 16
	 * November 2026); View of Simple keeps them (addCollaborationItems), as
	 * the menus of Classic, Sketch and Minimal do.
	 */
	Menus.prototype.addShareMenuItems = function(menu, parent)
	{
		var ui = this.editorUi;
		var groups = this.getShareMenuGroups();

		this.addShareNetworkStatus(menu, parent);

		// Captions at the top of a submenu (Share ▸ of the overflow menu) need
		// the submenu
		if (parent != null && parent.div == null && menu.createSubmenu != null)
		{
			menu.createSubmenu(parent);
		}

		var div = (parent != null) ? parent.div : menu.div;

		if (div != null && div.classList != null)
		{
			div.classList.add('geShareMenu');
		}

		for (var i = 0; i < groups.length; i++)
		{
			var caption = this.addShareMenuCaption(menu, parent,
				mxResources.get(this.shareMenuCaptions[i]));
			var count = 0;

			for (var j = 0; j < groups[i].length; j++)
			{
				var name = groups[i][j];
				var hintName = name;
				var item = null;

				if (name == 'export')
				{
					if (this.hiddenMenuItems == null || !this.hiddenMenuItems['exportAs'])
					{
						// Export as ▸ while Export... is hidden (hideMenuItems) or
						// the Export dialog is off (isSimpleExportItemShown)
						if (typeof this.isSimpleExportItemShown === 'function' &&
							this.isSimpleExportItemShown())
						{
							item = this.addMenuItem(menu, 'simpleExport', parent);

							// The second line says what it opens: the last export
							// while that is on (lastExportHint); the glyph stays the
							// download of the export entry, as in Fusion
							if (ui.isLastExportEnabled())
							{
								hintName = 'lastExport';
							}
						}
						else
						{
							item = this.addSubmenu('exportAs', menu, parent);
						}
					}
				}
				else if (name == 'publishLink')
				{
					item = this.addMenuItem(menu, name, parent, null, null,
						mxResources.get('publish') + '...');
				}
				else
				{
					item = this.addMenuItem(menu, name, parent);
				}

				if (item != null)
				{
					this.addShareMenuDecoration(item, name, hintName);
					count++;
				}
			}

			if (count == 0 && caption != null && caption.parentNode != null)
			{
				caption.parentNode.removeChild(caption);
			}
		}

		if (this.isFollowMeShown())
		{
			this.addShareMenuDecoration(this.addMenuItem(menu, 'presentToEveryone', parent),
				'presentToEveryone');
			this.addShareMenuDecoration(this.addMenuItem(menu, 'bringEveryoneToMe', parent),
				'bringEveryoneToMe');
		}

		if (ui.getMainUser() != null)
		{
			menu.addSeparator(parent);
			this.addMenuItems(menu, ['accounts'], parent);
		}
	};

	/**
	 * Returns true if Follow me (Present to Everyone) and Bring Everyone to
	 * Me are offered: files with collaborators in realtime (see
	 * addCollaborationItems), which are the files of Google Drive and
	 * OneDrive (isRealtimeSupported) while realtime is on for them.
	 */
	Menus.prototype.isFollowMeShown = function()
	{
		var file = this.editorUi.getCurrentFile();

		return file != null && file.isRealtimeEnabled() && file.isRealtimeSupported();
	};

	/**
	 * Returns true if Share of the File menu is the menu share as a submenu
	 * (Share ▸, see addShareMenuItems) instead of Share...: in the themes
	 * without a Share button, Sketch, Minimal and Atlas, while the switch
	 * shareMenu is on (the driver, 22 November 2026: "für share button auch in
	 * min das neue menu"). Classic opens the menu with its Share button
	 * (App.updateButtonContainer) and keeps Share... in File, Simple has
	 * Share in its top bar.
	 */
	Menus.prototype.isShareSubmenu = function()
	{
		var theme = Editor.getFeatureTheme();

		return (theme == 'sketch' || theme == 'min' || theme == 'atlas') &&
			Editor.isFeatureEnabled('shareMenu');
	};

	/**
	 * Adds Share to the File menu and returns its item: Share ▸ where
	 * isShareSubmenu is true, else Share... (the action share).
	 */
	Menus.prototype.addFileShareEntry = function(menu, parent)
	{
		return (this.isShareSubmenu()) ? this.addSubmenu('share', menu, parent) :
			this.addMenuItem(menu, 'share', parent);
	};

	/**
	 * Removes the given font from the list of custom fonts.
	 */
	Menus.prototype.removeCustomFont = function(name, url)
	{
		for (var i = 0; i < this.customFonts.length; i++)
		{
			if (this.customFonts[i].name == name &&
				this.customFonts[i].url == url)
			{
				this.customFonts.splice(i, 1);
				this.editorUi.fireEvent(
					new mxEventObject('customFontsChanged',
					'customFonts', this.customFonts));
				
				break;
			}
		}
	};

	/**
	 * Returns true if the given font is in the list of custom fonts.
	 */
	Menus.prototype.containsFont = function(name, url)
	{
		for (var i = 0; i < this.customFonts.length; i++)
		{
			if (this.customFonts[i].name == name &&
				this.customFonts[i].url == url)
			{
				return true;
			}
		}

		for (var i = 0; i < this.defaultFonts.length; i++)
		{
			var value = this.defaultFonts[i];
			
			if ((typeof value !== 'string' &&
				value.fontFamily == name &&
				value.fontUrl == url) ||
				(typeof value === 'string' &&
				value == name && url == null))
			{
				return true;
			}
		}

		return false;
	};

	/**
	 * Adds the given font to the list of custom fonts.
	 */
	Menus.prototype.addCustomFont = function(name, url)
	{
		if (name != null && !this.containsFont(name, url))
		{
			this.customFonts.push({name: name, url: url});
			this.editorUi.fireEvent(
				new mxEventObject('customFontsChanged',
				'customFonts', this.customFonts));
		}
	};

	/**
	 * Returns true if the layout picker and the layout form (Arrange my
	 * diagram, Layout Settings, see LayoutPicker.js) are in the menus: the
	 * feature layoutPicker of Editor.featureDefaults, on in Classic, the
	 * Simple theme, Sketch, Minimal and Atlas in the web app and in Fusion,
	 * where layoutPicker=1 or 0 in the URL and enableLayoutPicker in the
	 * configuration change the default of the themes but Fusion.
	 */
	Menus.prototype.isLayoutPickerEnabled = function()
	{
		return this.editorUi.isFeatureEnabled('layoutPicker');
	};

	/**
	 * Adds the first section of the layout menu of Classic and Simple (Arrange
	 * › Layout ▸ of the menu bar, Layout ▸ of the Insert menu of Simple):
	 * Arrange my diagram... where the layout picker is on, Style my diagram...
	 * where the theme offers it (the switch tidy, see TidyActions.js), and a
	 * separator after them (driver, 16 November 2026: "auf die ersten zwei
	 * Plätze im Layout-Menü [...] mit einem Section-Trenner"). Fusion has its
	 * own items in … › Arrange (SimpleMenus.js) and does not call it. Returns
	 * the number of items that it added (the Layout menu of the top bar of
	 * Simple has them above Layout ▸, see the menu simpleLayout).
	 */
	Menus.prototype.addLayoutStartItems = function(menu, parent)
	{
		var ui = this.editorUi;
		var items = 0;
		var item = (this.isLayoutPickerEnabled()) ?
			this.addMenuItem(menu, 'chooseLayout', parent) : null;

		if (item != null)
		{
			items++;

			// A checkmark while its panel is open, which it closes then (see
			// showLayoutPicker), as Layers and Tags (Kym, 7 December 2026)
			if (ui.layoutPanel != null && !ui.layoutPanel.hosted)
			{
				menu.addCheckmark(item, Editor.checkmarkImage);
			}
		}

		// The action has no dots in its name, as it is also a button. While
		// its panel is open in Simple the item has a checkmark and closes it,
		// keeping the result, as Arrange my diagram... (Kym, 7 December 2026:
		// chosen twice it opened again). Only this item toggles: the action
		// of the context menu and the selection toolbar styles the selection
		var label = mxResources.get('styleMyDiagram') + '...';

		if (ui.actions.get('styleMyDiagram') != null &&
			typeof ui.isStyleMyDiagramShowing === 'function' &&
			ui.isStyleMyDiagramShowing() && (this.hiddenMenuItems == null ||
			!this.hiddenMenuItems['styleMyDiagram']))
		{
			item = menu.addItem(label, null, function()
			{
				if (ui.isStyleMyDiagramShowing())
				{
					ui.tidyWindow.closeKeepingResult();
				}
			}, parent);
			menu.addCheckmark(item, Editor.checkmarkImage);
		}
		else
		{
			item = (ui.actions.get('styleMyDiagram') != null) ?
				this.addMenuItem(menu, 'styleMyDiagram', parent, null, null, label) : null;
		}

		if (item != null)
		{
			items++;
		}

		if (items > 0)
		{
			menu.addSeparator(parent);
		}

		return items;
	};

	/**
	 * Adds Sort Pages, Page Groups, the given toggles after it and Delete All,
	 * the end of the menu Pages and of ⋯ of the page overview (see
	 * addPageOverviewItems).
	 */
	Menus.prototype.addPagesMenuActions = function(menu, parent, toggles)
	{
		var editorUi = this.editorUi;
		this.addMenuItems(menu, ['sortPages', 'pageGroups'].concat(
			(toggles != null) ? toggles : []), parent);

		// The toast with Undo says how many pages were deleted (UndoToast.js)
		menu.addItem(mxResources.get('deleteAll'), null, mxUtils.bind(this, function()
		{
			editorUi.runWithPageToast(function()
			{
				editorUi.removeAllPages();
				editorUi.actions.get('resetView').funct();
			});
		}), parent, null, editorUi.editor.graph.isEnabled());
	};

	/**
	 * Returns the names of the toggle actions that ⋯ of the page overview has
	 * after Page Groups (addPageOverviewItems), or null: none here, Fusion
	 * adds Page tabs (SimplePages.js).
	 */
	Menus.prototype.getPageOverviewToggles = function()
	{
		return null;
	};

	/**
	 * Adds the items of the menu Pages other than the pages to ⋯ in the head of
	 * the page overview (PageOverview.js): Insert Page, Insert Page Group,
	 * Sort Pages, Page Groups, Delete All and the items of plugins.
	 */
	Menus.prototype.addPageOverviewItems = function(menu, parent)
	{
		this.addMenuItems(menu, (this.editorUi.isPageGroupsEnabled()) ?
			['insertPage', 'insertPageGroup', '-'] : ['insertPage', '-'], parent);
		this.addPagesMenuActions(menu, parent, this.getPageOverviewToggles());

		// The items of plugins for the menu Pages (addPluginMenuItems), as the
		// menu Pages of a button has them (createMenu)
		this.appendPluginMenuItems('pages', menu, parent);
	};

	/**
	 * Returns the items of the apps at the end of Embed ▸ in every theme:
	 * Google Docs, Sheets and Slides in one section, then Microsoft Office
	 * and Notion in another (the driver, 22 November 2026). Their actions
	 * exist online and outside embed mode only (addEmbedAppActions), so the
	 * menu leaves both sections out elsewhere; the smart separators of the
	 * menus add a separator only before a next item, so hidden items leave
	 * no double or trailing separator.
	 */
	Menus.prototype.getEmbedAppItems = function()
	{
		return ['-', 'googleDocs', 'googleSheets', 'googleSlides',
			'-', 'microsoftOffice', 'embedNotion'];
	};

	/**
	 * Adds the actions of Embed ▸ that open the page of an app, online and
	 * outside embed mode only: Microsoft Office and the add-ons of draw.io
	 * for Google Docs, Sheets and Slides, whose links open their listings in
	 * the Google Workspace Marketplace. Embed ▸ had the Google items until
	 * July 2025 (88406f7a11, "Removes unused embedding options"): since
	 * August 2024 Google had blocked new authorizations of the scope of the
	 * add-ons then, drive.readonly (jgraph/drawio#4589). Since September 2026
	 * they need drive.file only (etc/google-addons, jgraph/drawio#5559). The
	 * links of then, docsaddon.draw.io and the others, answer 404.
	 */
	Menus.prototype.addEmbedAppActions = function()
	{
		var ui = this.editorUi;

		if (!ui.isOffline() && urlParams['embed'] != '1')
		{
			ui.actions.addAction('microsoftOffice...', function()
			{
				ui.openLink('https://office.draw.io');
			});

			ui.actions.addAction('googleDocs...', function()
			{
				ui.openLink('https://docsaddon.diagrams.net');
			});

			ui.actions.addAction('googleSheets...', function()
			{
				ui.openLink('https://sheetsaddon.diagrams.net');
			});

			ui.actions.addAction('googleSlides...', function()
			{
				ui.openLink('https://slidesaddon.diagrams.net');
			});
		}
	};

	var menusInit = Menus.prototype.init;
	/**
	 * Adds Comment... for the selected cells to the given context menu for
	 * files that support anchored comments and returns the item.
	 */
	Menus.prototype.addPopupCommentItem = function(menu)
	{
		var ui = this.editorUi;
		var graph = ui.editor.graph;
		var item = null;

		if (graph.getSelectionCount() > 0 && ui.commentsSupported() &&
			ui.anchoredCommentsSupported() && ui.canComment() &&
			this.showCommentsWindow != null)
		{
			var selected = graph.getSelectionCells();
			var menus = this;

			menu.addSeparator();
			item = menu.addItem(mxResources.get('comment') + '...', null, function()
			{
				if (ui.currentPage != null)
				{
					var c = null;

					if (selected.length == 1)
					{
						c = selected[0].id;
					}
					else
					{
						c = [];

						for (var i = 0; i < selected.length; i++)
						{
							c.push(selected[i].id);
						}
					}

					menus.showCommentsWindow(null,
						{p: ui.currentPage.getId(), c: c});
				}
			});
		}

		return item;
	};

	Menus.prototype.init = function()
	{
		menusInit.apply(this, arguments);
		var editorUi = this.editorUi;
		var graph = editorUi.editor.graph;
		var isGraphEnabled = mxUtils.bind(graph, graph.isEnabled);
		
		if (urlParams['noFileMenu'] == '1')
		{
			this.defaultMenuItems = this.defaultMenuItems.filter(function(m)
			{
				return m != 'file';
			});
		}

		// The new diagram dialog. onClose runs when it closes, after the new
		// file was created (HomeDialog.createDiagram).
		editorUi.showNewDialog = function(onClose)
		{
			var compact = editorUi.isOffline();
			
			var dlg = new NewDialog(editorUi, compact, !(editorUi.mode == App.MODE_DEVICE &&
				'chooseFileSystemEntries' in window), null, null, null, null, null, null,
				null, null, null, null, null, null, null, null, null, null, null, true);

			// The Browser template is larger (TemplateBrowser.js)
			var size = editorUi.getNewDialogSize(dlg, (compact) ? 350 : 620, (compact) ? 70 : 460);

			editorUi.showDialog(dlg.container, size.width, size.height, true, true, function(cancel)
			{
				if (editorUi.sidebar != null)
				{
					editorUi.sidebar.hideTooltip();
				}

				if (onClose != null)
				{
					onClose(cancel);
				}
				
				if (cancel && editorUi.getCurrentFile() == null)
				{
					editorUi.showSplash();
				}
			});

			// The Browser template can be resized (TemplateBrowser.js)
			editorUi.addNewDialogResize(dlg);
			dlg.init();
		};

		editorUi.actions.addAction('new...', function()
		{
			editorUi.showNewDialog();
		});
		
		editorUi.actions.put('insertTemplate', new Action('template' + '...', function()
		{
			editorUi.openTemplateDialog();
		})).isEnabled = isGraphEnabled;

		// Shown in the Pages menu if the tabs show page groups. Added before
		// insertPage, which the search of the sidebar finds for "insert page"
		// as it returns the last action that matches (see Sidebar.addSearchPalette).
		editorUi.actions.put('insertPageGroup', new Action(mxResources.get('insertPageGroup',
			null, 'Insert group') + '...', function()
		{
			editorUi.insertPageGroup();
		})).isEnabled = function()
		{
			return editorUi.currentPage != null && editorUi.editor.graph.isEnabled() &&
				editorUi.isPageGroupsEnabled();
		};

		editorUi.actions.put('insertPage', new Action(mxResources.get('insertPage'), function()
		{
			try
			{
				editorUi.insertPage();
			}
			catch (e)
			{
				editorUi.handleError(e);
			}
		})).isEnabled = function() { return editorUi.currentPage != null; };

		editorUi.actions.put('removePage', new Action(mxResources.get('removePage'), function()
		{
			editorUi.removePage(editorUi.currentPage);
		})).isEnabled = function() { return editorUi.currentPage != null; };

		editorUi.actions.put('renamePage', new Action(mxResources.get('renamePage') + '...', function()
		{
			editorUi.renamePage(editorUi.currentPage);
		})).isEnabled = function() { return editorUi.currentPage != null; };

		editorUi.actions.put('duplicatePage', new Action(mxResources.get('duplicatePage'), function()
		{
			var page = editorUi.currentPage;
			editorUi.duplicatePage(page, mxResources.get('copyOf', [page.getName()]));
		})).isEnabled = function() { return editorUi.currentPage != null; };

		editorUi.actions.put('sortPages', new Action(mxResources.get('sortPages'), function()
		{
			editorUi.sortPages();
		})).isEnabled = function()
		{
			return editorUi.pages != null && editorUi.pages.length > 1 &&
				editorUi.editor.graph.isEnabled();
		};

		var pageGroupsAction = editorUi.actions.put('pageGroups', new Action(
			mxResources.get('pageGroups', null, 'Page groups'), function()
		{
			editorUi.setPageGroupsEnabled(!editorUi.isPageGroupsEnabled());
		}));

		pageGroupsAction.setToggleAction(true);
		pageGroupsAction.setSelectedCallback(function() { return editorUi.isPageGroupsEnabled(); });
		pageGroupsAction.isEnabled = function()
		{
			return editorUi.fileNode != null && editorUi.editor.graph.isEnabled();
		};
		
		var shareCursorAction = editorUi.actions.addAction('shareCursor', function()
		{
			editorUi.setShareCursorPosition(!editorUi.isShareCursorPosition());;
		});
		
		shareCursorAction.setToggleAction(true);
		shareCursorAction.setSelectedCallback(function() { return editorUi.isShareCursorPosition(); });
		
		var showRemoteCursorsAction = editorUi.actions.addAction('showRemoteCursors', function()
		{
			editorUi.setShowRemoteCursors(!editorUi.isShowRemoteCursors());;
		});
		
		showRemoteCursorsAction.setToggleAction(true);
		showRemoteCursorsAction.setSelectedCallback(function() { return editorUi.isShowRemoteCursors(); });
		
		editorUi.actions.addAction('bringEveryoneToMe', function()
		{
			editorUi.bringEveryoneToMe();
		});

		var presentToEveryoneAction = editorUi.actions.put('presentToEveryone', new Action('followMe', function()
		{
			editorUi.togglePresenting();
		}));

		presentToEveryoneAction.setToggleAction(true);
		presentToEveryoneAction.setSelectedCallback(function() { return editorUi.isPresenting(); });
		
		var pointAction = editorUi.actions.addAction('points', function()
		{
			editorUi.editor.graph.view.setUnit(mxConstants.POINTS);
		});
		
		pointAction.setToggleAction(true);
		pointAction.setSelectedCallback(function() { return editorUi.editor.graph.view.unit == mxConstants.POINTS; });
		
		var inchAction = editorUi.actions.addAction('inches', function()
		{
			editorUi.editor.graph.view.setUnit(mxConstants.INCHES);
		});
		
		inchAction.setToggleAction(true);
		inchAction.setSelectedCallback(function() { return editorUi.editor.graph.view.unit == mxConstants.INCHES; });
		
		var mmAction = editorUi.actions.addAction('millimeters', function()
		{
			editorUi.editor.graph.view.setUnit(mxConstants.MILLIMETERS);
		});
		
		mmAction.setToggleAction(true);
		mmAction.setSelectedCallback(function() { return editorUi.editor.graph.view.unit == mxConstants.MILLIMETERS; });

		var meterAction = editorUi.actions.addAction('meters', function()
		{
			editorUi.editor.graph.view.setUnit(mxConstants.METERS);
		});
		
		meterAction.setToggleAction(true);
		meterAction.setSelectedCallback(function() { return editorUi.editor.graph.view.unit == mxConstants.METERS; });

		var cmAction = editorUi.actions.addAction('centimeters', function()
		{
			editorUi.editor.graph.view.setUnit(mxConstants.CENTIMETERS);
		});

		cmAction.setToggleAction(true);
		cmAction.setSelectedCallback(function() { return editorUi.editor.graph.view.unit == mxConstants.CENTIMETERS; });

		this.put('units', new Menu(mxUtils.bind(this, function(menu, parent)
		{
			this.addMenuItems(menu, ['points', 'inches', 'millimeters', 'centimeters', 'meters'], parent);
		
			// Page Scale of Simple Modern is in the page view
			if (Editor.currentTheme == 'min' || Editor.currentTheme == 'sketch' ||
				Editor.isSimpleClassic()) // SIMPLE-CLASSIC
			{
				editorUi.menus.addMenuItems(menu, ['-', 'pageScale'], parent);
			}
		})));

		var pagesAction = editorUi.actions.addAction('pageTabs', function()
		{
			editorUi.setTabContainerVisible(!editorUi.isTabContainerVisible(), true);
		});
		
		pagesAction.setToggleAction(true);
		pagesAction.setSelectedCallback(function() { return editorUi.isTabContainerVisible(); });
		
		var rulerAction = editorUi.actions.addAction('ruler', function()
		{
			editorUi.setRulerVisible(!editorUi.isRulerVisible());
		});

		rulerAction.setEnabled(Editor.canvasSupported && document.documentMode != 9);
		rulerAction.setToggleAction(true);
		rulerAction.setSelectedCallback(function() { return editorUi.isRulerVisible(); });

        var fullscreenAction = editorUi.actions.addAction('fullscreen', function()
		{
			if (urlParams['embedInline'] == '1')
			{
				editorUi.setInlineFullscreen(!Editor.inlineFullscreen);
			}
			else
			{
				var node = (mxUtils.isAncestorNode(document.body, editorUi.container)) ?
					editorUi.container : editorUi.editor.graph.container;
			
				if (node != null)
				{
					// Root class replaces html:has(.geFullscreen) in the CSS, which
					// restyled the page after every change of the DOM
					if (document.fullscreenElement == null)
					{
						document.body.requestFullscreen();
						node.classList.add('geFullscreen');
						document.documentElement.classList.add('geFullscreen');
					}
					else
					{
						document.exitFullscreen();
						node.classList.remove('geFullscreen');
						document.documentElement.classList.remove('geFullscreen');
					}
				}
			}
		});

		fullscreenAction.visible = urlParams['embedInline'] == '1' ||
			(window == window.top && document.fullscreenEnabled &&
			document.body.requestFullscreen != null);
		fullscreenAction.setToggleAction(true);
		
		fullscreenAction.setSelectedCallback(function()
		{
			return urlParams['embedInline'] == '1' ? 
				Editor.inlineFullscreen :
				document.fullscreenElement != null;
		});

        var lightModeAction = editorUi.actions.put('lightMode', new Action('light', function(e)
        {
			editorUi.setAndPersistDarkMode(false);
        }));

		lightModeAction.setToggleAction(true);
		lightModeAction.setSelectedCallback(function()
		{
			return !editorUi.isAutoDarkMode(true) && !Editor.isDarkMode();
		});
		
        var darkModeAction = editorUi.actions.put('darkMode', new Action('dark', function(e)
        {
			editorUi.setAndPersistDarkMode(true);
        }));

		darkModeAction.setToggleAction(true);
		darkModeAction.setSelectedCallback(function()
		{
			return !editorUi.isAutoDarkMode(true) && Editor.isDarkMode();
		});
		
        var autoModeAction = editorUi.actions.put('autoMode', new Action('automatic', function(e)
        {
			editorUi.setAndPersistDarkMode('auto');
        }));

		autoModeAction.setToggleAction(true);
		autoModeAction.setSelectedCallback(function()
		{
			return editorUi.isAutoDarkMode(true);
		});
		
		editorUi.actions.addAction('properties...', function()
		{
			editorUi.getPublicUrl(editorUi.getCurrentFile(), function(url)
			{
				var dlg = new FilePropertiesDialog(editorUi, url);
				editorUi.showDialog(dlg.container, (typeof editorUi.getPropertiesDialogWidth === 'function') ?
					editorUi.getPropertiesDialogWidth(dlg, 360) : 360, null, true, true);
				dlg.init();
			});
		}).isEnabled = isGraphEnabled;

		// The lock of a locked file in the status (EditorUi.createLockedStatus),
		// invisible as it is in no menu (omnibox, search of the shapes)
		editorUi.actions.put('unlockFile', new Action(mxResources.get('unlock'), function()
		{
			editorUi.confirmUnlockFile();
		}, null, null, null, false));

		var readOnlyAction = editorUi.actions.addAction('readOnly', function()
		{
			editorUi.setReadOnly(!editorUi.readOnly);
		});

		readOnlyAction.setToggleAction(true);
		readOnlyAction.setSelectedCallback(function()
		{
			return editorUi.readOnly;
		});

		if (window.mxFreehand)
		{
			var freehandAction = editorUi.actions.put('insertFreehand', new Action('draw', function()
			{
				// Drawing and the Hand tool of Simple are one tool at a time. The
				// Hand of Fusion stays: it is Read-only (EditorUi.isHandReadOnly),
				// where Draw draws nothing
				if (editorUi.isPanMode() && !editorUi.isHandReadOnly())
				{
					editorUi.setPanMode(false);
				}

				if (graph.isEnabled())
				{
					if (editorUi.freehandWindow == null)
					{
						var saved = mxSettings.getWindowState('freehand');
						// In the window also on phones, where 420 from the right
						// was left of it (Classic and Simple at 390 wide)
						var fx = (saved != null && saved.x != null) ? saved.x :
							Math.max(10, document.body.offsetWidth - 420);
						var fy = (saved != null && saved.y != null) ? saved.y : 102;
						var fw = (saved != null && saved.w != null) ? saved.w : 180;
						var fh = (saved != null && saved.h != null) ? saved.h : 126;

						editorUi.freehandWindow = new FreehandWindow(
							editorUi, fx, fy, fw, fh, true);
						editorUi.installWindowPersistence('freehand', editorUi.freehandWindow);

						if (saved != null)
						{
							editorUi.restoreWindowState('freehand', editorUi.freehandWindow);
						}
					}
					
					var wnd = editorUi.freehandWindow;

					// Shows the window that Hide took away and draws on
					// (FreehandWindow.hideOptions)
					if (wnd.isOptionsHidden())
					{
						wnd.showOptions();
					}
					else
					{
						// Draws in the mode of the window (see FreehandWindow)
						if (wnd.isDrawing())
						{
							wnd.stopDrawing();
						}
						else
						{
							wnd.startDrawing();
						}

						// Hide on start draws without the window (hideOptions
						// keeps drawing, every other hide of the window ends it;
						// with the handle of hideOptions where no Freehand button
						// is shown)
						wnd.optionsHidden = false;

						if (wnd.canHideOptions() && mxSettings.isFreehandHiddenOnStart())
						{
							wnd.hideOptions();
						}
						else
						{
							wnd.window.setVisible(wnd.isDrawing());
						}
					}
				}
			}, null, null, 'X'));
			
			freehandAction.isEnabled = function()
			{
				return isGraphEnabled();
			};

			freehandAction.setToggleAction(true);

			// On while the window draws or Hide took it away: Escape and Stop
			// drawing keep the window of Classic and Simple, where the item
			// starts drawing again
			freehandAction.setSelectedCallback(function()
			{
				var wnd = editorUi.freehandWindow;

				return wnd != null && ((wnd.window.isVisible() && wnd.isDrawing()) ||
					wnd.isOptionsHidden());
			});
		}

		// Draws one tie across any connectors (see EditorUi.startTieTool): the
		// gesture of Alt+Shift+drag without the keys, also on touch, in every
		// theme (the Bundle popover of the inline toolbar and the context menu,
		// in no menu of the menu bar since 7 December 2026; Fusion since batch
		// 33, the others since 19 November 2026)
		var drawTieAction = editorUi.actions.addAction('drawTie', function()
		{
			editorUi.startTieTool();
		});

		// The current isEnabled of the graph, as startTieTool checks it
		// (read-only and locked files replace it after isGraphEnabled was bound)
		drawTieAction.isEnabled = function()
		{
			return typeof TieTool !== 'undefined' && Action.prototype.isEnabled.apply(this, arguments) &&
				graph.isEnabled() && !graph.isCellLocked(graph.getDefaultParent());
		};

		editorUi.actions.put('exportXml', new Action('formatXml' + '...', function()
		{
			var div = document.createElement('div');
			div.style.whiteSpace = 'nowrap';
			var noPages = editorUi.pages == null || editorUi.pages.length <= 1;

			var hd = document.createElement('h3');
			mxUtils.write(hd, mxResources.get('formatXml'));
			div.appendChild(hd);

			var section = document.createElement('div');
			section.className = 'geDialogSection';

			var selection = editorUi.addCheckbox(section, mxResources.get('selectionOnly'),
				false, graph.isSelectionEmpty(), null, null, null, null, true);
			var pages = editorUi.addCheckbox(section, mxResources.get('allPages'), !noPages, noPages,
				null, null, null, null, true);
			var compressed = editorUi.addCheckbox(section, mxResources.get('compressed'),
				Editor.defaultCompressed, null, null, null, null, null, true);

			// The explanation of its info button in the Export dialog (see
			// addOptionInfos in PreviewDialog.js), also for JSON
			compressed.setAttribute('data-info', 'compressedInfo');

			// What the checkboxes export, for the toggle group Pages of the
			// Export dialog of Fusion (see addSimpleExportPagesChoice in
			// SimpleExport.js), also for JSON and VSDX
			selection.setAttribute('data-export-what', 'selection');
			pages.setAttribute('data-export-what', 'all');

			div.appendChild(section);

			mxEvent.addListener(selection, 'change', function()
			{
				if (selection.checked)
				{
					pages.setAttribute('disabled', 'disabled');
				}
				else
				{
					pages.removeAttribute('disabled');
				}
			});

			var dlg = new CustomDialog(editorUi, div, mxUtils.bind(this, function()
			{
				editorUi.downloadFile('xml', !compressed.checked, null,
					!selection.checked, noPages || !pages.checked);
			}), null, mxResources.get('export'));

			editorUi.showDialog(dlg.container, 300, null, true, true);
		}));
		
		if (Editor.enableExportUrl)
		{
			editorUi.actions.put('exportUrl', new Action('url' + '...', function()
			{
				editorUi.showPublishLinkDialog(mxResources.get('url'), null, null, null, null, null, null, null,
					function(linkTarget, linkColor, currentPage, lightbox, editLink, layers, width, height,
						tags, link, transparent, darkMode, allPages, useTagSettings, linkIcons, tooltipIcons,
						viewerUi)
					{
						var params = [];

						if (lightbox && tags)
						{
							var hiddenTagsMap = useTagSettings ? editorUi.getHiddenTagsMap() : null;
							params.push('tags=' + encodeURIComponent(
								JSON.stringify(hiddenTagsMap || {})));
						}

						var link = editorUi.createLink(linkTarget, linkColor,
							allPages, lightbox, editLink, layers, null, true, params, null,
							currentPage, null, darkMode, linkIcons, tooltipIcons, viewerUi);

						// Copy as URL of the Export dialog takes the link (see
						// copyExportText in PreviewDialog.js), unless the
						// address bar cuts it: that link is shown with its
						// warning, as Export URL does, not copied without a
						// word (EmbedDialog.maxLinkLength, review of #2176)
						if (editorUi.exportCopyCapture != null &&
							link.length <= EmbedDialog.maxLinkLength)
						{
							editorUi.exportCopyCapture(link);
						}
						else
						{
							var dlg = new EmbedDialog(editorUi, link);
							editorUi.showDialog(dlg.container, 450, 270, true, true, null, false, null, new mxRectangle(0, 0, 400, 250));
							dlg.init();
						}
					}, null, true, true, true);
			}));
		}
		
		editorUi.actions.put('exportJson', new Action('formatJson' + '...', function()
		{
			var div = document.createElement('div');
			div.style.whiteSpace = 'nowrap';
			var noPages = editorUi.pages == null || editorUi.pages.length <= 1;

			var hd = document.createElement('h3');
			mxUtils.write(hd, mxResources.get('formatJson'));
			div.appendChild(hd);

			var section = document.createElement('div');
			section.className = 'geDialogSection';

			var graph = editorUi.editor.graph;
			var selection = editorUi.addCheckbox(section, mxResources.get('selectionOnly'),
				false, graph.isSelectionEmpty(), null, null, null, null, true);
			var pages = editorUi.addCheckbox(section, mxResources.get('allPages'), !noPages, noPages,
				null, null, null, null, true);
			var includeCopy = editorUi.addCheckbox(section, mxResources.get('includeCopyOfMyDiagram'),
				false, null, null, null, null, null, true);
			var compressed = editorUi.addCheckbox(section, mxResources.get('compressed'),
				Editor.defaultCompressed, true, null, null, null, null, true);
			compressed.setAttribute('data-info', 'compressedInfo');
			selection.setAttribute('data-export-what', 'selection');
			pages.setAttribute('data-export-what', 'all');

			div.appendChild(section);

			// Exporting the selection only is restricted to the current page
			mxEvent.addListener(selection, 'change', function()
			{
				if (selection.checked)
				{
					pages.setAttribute('disabled', 'disabled');
				}
				else if (!noPages)
				{
					pages.removeAttribute('disabled');
				}
			});

			// Compression only applies to the included copy of the diagram
			mxEvent.addListener(includeCopy, 'change', function()
			{
				if (includeCopy.checked)
				{
					compressed.removeAttribute('disabled');
				}
				else
				{
					compressed.setAttribute('disabled', 'disabled');
				}
			});

			var dlg = new CustomDialog(editorUi, div, mxUtils.bind(this, function()
			{
				var useSelection = selection.checked && !graph.isSelectionEmpty();
				var allPages = !useSelection && !noPages && pages.checked;
				var json = editorUi.createJsonForExport(allPages, includeCopy.checked,
					includeCopy.checked && compressed.checked, useSelection);
				editorUi.saveData(editorUi.getBaseFilename(allPages) + '.json', 'json',
					JSON.stringify(json, null, 2), 'application/json');
			}), null, mxResources.get('export'));

			editorUi.showDialog(dlg.container, 300, null, true, true);
		}));

		editorUi.actions.put('exportHtml', new Action('formatHtmlEmbedded' + '...', function()
		{
			editorUi.getPublicUrl(editorUi.getCurrentFile(), function(url)
			{
				editorUi.showHtmlDialog(mxResources.get('export'),
					'https://www.drawio.com/docs/manual/export/embed-html/', url, function(publicUrl, zoomEnabled,
					initialZoom, linkTarget, linkColor, fit, allPages, layers, tags, lightbox, editLink, theme,
					useTagSettings, linkIcons, tooltipIcons)
				{
					editorUi.createHtml(publicUrl, zoomEnabled, initialZoom, linkTarget, linkColor, fit, allPages,
						layers, tags, lightbox, editLink, mxUtils.bind(this, function(html, scriptTag)
						{
							var basename = editorUi.getBaseFilename(allPages);
							var result = '<!--[if IE]><meta http-equiv="X-UA-Compatible" content="IE=5,IE=9" ><![endif]-->\n' +
								'<!DOCTYPE html>\n<html>\n<head>\n<title>' + mxUtils.htmlEntities(basename) + '</title>\n' +
								'<meta charset="utf-8"/>\n</head>\n<body>' + html + '\n' + scriptTag + '\n</body>\n</html>';
							editorUi.saveData(basename + ((basename.substring(basename.length - 7) ==
								'.drawio') ? '' : '.drawio') + '.html', 'html', result, 'text/html');
						}), theme, useTagSettings, linkIcons, tooltipIcons);
				});
			});
		}));
		
		editorUi.actions.put('exportPdf', new Action('formatPdf' + '...', function()
		{
			editorUi.showPrintDialog(mxResources.get('formatPdf'),
				(!EditorUi.isElectronApp && editorUi.isPrintPdfExport()) ?
					null : mxUtils.bind(this, function(preview, args)
					{
						var pageCount = (editorUi.pages != null) ? editorUi.pages.length : 1;
						var noPages = editorUi.pages == null || editorUi.pages.length <= 1;
						var idx = editorUi.getPageIndex(editorUi.currentPage);
						var currentPage = (idx != null) ? idx + 1 : 1;
						var pageRange = (!args.allPages && (args.pagesFrom != currentPage || args.pagesTo != currentPage)) ?
							{from: Math.max(0, Math.min(pageCount - 1, args.pagesFrom - 1)),
								to: Math.max(0, Math.min(pageCount - 1, args.pagesTo - 1))} : null;
						
						editorUi.downloadFile('pdf', null, null, !args.selection, noPages ||
							(!args.allPages && args.pagesFrom == currentPage && args.pagesTo == currentPage), !args.crop,
							args.transparent, args.scale, null, args.grid, args.includeCopy, pageRange, args.border,
							args.fit, args.sheetsAcross, args.sheetsDown, args.shadows, args.icons);					
					}), mxResources.get('export'));
		}));

		editorUi.actions.addAction('open...', function()
		{
			editorUi.pickFile();
		});

		// Not 'home', which is Navigation > Home (graph.home). Whenever the
		// user is signed in to Google Drive (App.isMyDiagramsEnabled), else
		// disabled, which also hides it from the action search.
		editorUi.actions.addAction('myDiagrams...', function()
		{
			if (editorUi.showHome != null)
			{
				editorUi.showHome();
			}
		}).isEnabled = function()
		{
			return editorUi.isMyDiagramsEnabled != null && editorUi.isMyDiagramsEnabled();
		};
		
		editorUi.actions.addAction('close', function()
		{
			var currentFile = editorUi.getCurrentFile();
			
			function fn()
			{
				if (currentFile != null)
				{
					currentFile.removeDraft();
				}
				
				editorUi.fileLoaded(new LocalFile(editorUi,
					editorUi.emptyDiagramXml, null, true));
			};
			
			if (currentFile != null && currentFile.isModified())
			{
				editorUi.confirm(mxResources.get('allChangesLost'), null, fn,
					mxResources.get('cancel'), mxResources.get('discardChanges'));
			}
			else
			{
				fn();
			}
		});
		
		editorUi.actions.addAction('extractText', function(ignoreSelection)
		{
			var text = graph.getIndexableText(
				(ignoreSelection || graph.isSelectionEmpty()) ? null :
				graph.getSelectionCells());
			var dlg = new EmbedDialog(editorUi, text, null,
				null, null, mxResources.get('extractText'));
			editorUi.showDialog(dlg.container, 450, 240, true, true);
			dlg.init();
		});

		editorUi.actions.addAction('editShape...', mxUtils.bind(this, function()
		{
			if (graph.getSelectionCount() == 1)
			{
				var cell = graph.getSelectionCell();
				var state = graph.view.getState(cell);
				
				if (state != null && state.shape != null && state.shape.stencil != null)
				{
			    	var dlg = new EditShapeDialog(editorUi, cell, mxResources.get('editShape'));

					// The dialog has its size (EditShapeDialog.install)
					editorUi.showDialog(dlg.container, dlg.width, dlg.height, true, false,
						null, null, null, dlg.minSize);
					dlg.init();
				}
			}
		}));
		
		editorUi.actions.put('revisionHistory', new Action('versionHistory...', function()
		{
			if (!editorUi.isRevisionHistorySupported())
			{
				editorUi.showError(mxResources.get('error'), mxResources.get('notAvailable'), mxResources.get('ok'));
			}
			else if (editorUi.spinner.spin(document.body, mxResources.get('loading')))
			{
				editorUi.getRevisions(mxUtils.bind(this, function(revs, restoreFn)
				{
					editorUi.spinner.stop();
					var dlg = new RevisionDialog(editorUi, revs, restoreFn);
					var size = RevisionDialog.getSize(dlg, 640, 480);
					editorUi.showDialog(dlg.container, size.width, size.height, true, true);
					dlg.init();
				}), mxUtils.bind(this, function(err)
				{
					editorUi.handleError((err != null) ? err : mxResources.get('notAvailable'));
				}));
			}
		}));
		
		editorUi.actions.addAction('createRevision', function()
		{
			editorUi.actions.get('save').funct();
		}, null, null, Editor.ctrlKey + '+S');
		
		var action = editorUi.actions.addAction('synchronize', function()
		{
			editorUi.synchronizeCurrentFile(DrawioFile.SYNC == 'none');
		}, null, null, Editor.altKey + '+' + Editor.shiftKey + '+Y');
		
		// Changes the label if synchronization is disabled
		if (DrawioFile.SYNC == 'none')
		{
			action.label = mxResources.get('refresh');
		}
		
		editorUi.actions.addAction('upload...', function()
		{
			var file = editorUi.getCurrentFile();
			
			if (file != null)
			{
				// Data is pulled from global variable after tab loads
				// LATER: Change to use message passing to deal with potential cross-domain
				window.drawdata = editorUi.getFileData();
				var filename = (file.getTitle() != null) ? file.getTitle() : editorUi.defaultFilename;
				editorUi.openLink(window.location.protocol + '//' + window.location.host +
						'/?create=drawdata&title=' + encodeURIComponent(filename), null, true);
			}
		}, null, null, null, navigator.onLine && urlParams['stealth'] != '1' && urlParams['lockdown'] != '1');

		if (typeof(DrawioMathJax) !== 'undefined')
		{
			var action = editorUi.actions.addAction('mathematicalTypesetting', function()
			{
				var enabled = !editorUi.isMathEnabled();

				var apply = function()
				{
					// Ignores a repeated click while the bundle was loading
					if (editorUi.isMathEnabled() != enabled)
					{
						graph.model.beginUpdate();
						try
						{
							var change = new ChangePageSetup(editorUi);
							change.ignoreColor = true;
							change.ignoreImage = true;
							change.mathEnabled = enabled;
							graph.model.execute(change);

							// Autosize cells take the size of the math or its source
							graph.updateMathCellSizes();
						}
						finally
						{
							graph.model.endUpdate();
						}
					}
				};

				// Measuring the typeset math needs the bundle, which is only
				// loaded when math is first typeset
				if (enabled && Editor.mathOutputSize && typeof Editor.loadMath === 'function')
				{
					Editor.loadMath(apply);
				}
				else
				{
					apply();
				}
			});
			
			action.setToggleAction(true);
			action.setSelectedCallback(function() { return editorUi.isMathEnabled(); });
			action.isEnabled = isGraphEnabled;
		}

		// Dynamic title is implemented below
		var defaultAdaptiveColors = editorUi.actions.put('defaultAdaptiveColors', new Action('defaultAdaptiveColors',
			function()
		{
			var change = new ChangePageSetup(editorUi);
			change.ignoreColor = true;
			change.ignoreImage = true;
			change.adaptiveColors = 'default';
			
			graph.model.execute(change);
		}));

		defaultAdaptiveColors.getTitle = function()
		{
			return mxResources.get('default') + ' (' + mxResources.get(Graph.getDefaultAdaptiveColorsKey()) + ')';
		};

		defaultAdaptiveColors.setToggleAction(true);
		defaultAdaptiveColors.setSelectedCallback(function() { return graph.adaptiveColors == null; });

		var automaticAdaptiveColors = editorUi.actions.put('automaticAdaptiveColors', new Action('automatic', function()
		{
			var change = new ChangePageSetup(editorUi);
			change.ignoreColor = true;
			change.ignoreImage = true;
			change.adaptiveColors = 'auto';
			
			graph.model.execute(change);
		}));

		automaticAdaptiveColors.setToggleAction(true);
		automaticAdaptiveColors.setSelectedCallback(function() { return graph.adaptiveColors == 'auto'; });

		var simpleAdaptiveColors = editorUi.actions.put('simpleAdaptiveColors', new Action('simple', function()
		{
			var change = new ChangePageSetup(editorUi);
			change.ignoreColor = true;
			change.ignoreImage = true;
			change.adaptiveColors = 'simple';
			
			graph.model.execute(change);
		}));

		simpleAdaptiveColors.setToggleAction(true);
		simpleAdaptiveColors.setSelectedCallback(function() { return graph.adaptiveColors == 'simple'; });

		var noAdaptiveColors = editorUi.actions.put('noAdaptiveColors', new Action('none', function()
		{
			var change = new ChangePageSetup(editorUi);
			change.ignoreColor = true;
			change.ignoreImage = true;
			change.adaptiveColors = 'none';
			
			graph.model.execute(change);
		}));

		noAdaptiveColors.setToggleAction(true);
		noAdaptiveColors.setSelectedCallback(function() { return graph.adaptiveColors == 'none'; });

		this.put('adaptiveColors', new Menu(mxUtils.bind(this, function(menu, parent)
		{
			this.addMenuItems(menu, ['defaultAdaptiveColors', '-',
				'automaticAdaptiveColors', 'simpleAdaptiveColors',
				'noAdaptiveColors'], parent);
		})));

		var autosaveAction = editorUi.actions.addAction('autosave', function()
		{
			editorUi.editor.setAutosave(!editorUi.editor.autosave);
		});
		
		autosaveAction.setToggleAction(true);
		autosaveAction.setSelectedCallback(function()
		{
			return autosaveAction.isEnabled() && editorUi.editor.autosave;
		});
		
		editorUi.actions.addAction('editGeometry...', function()
		{
			var cells = graph.getSelectionCells();
			var vertices = [];
			
			for (var i = 0; i < cells.length; i++)
			{
				if (graph.getModel().isVertex(cells[i]))
				{
					vertices.push(cells[i]);
				}
			}
			
			if (vertices.length > 0)
			{
				var dlg = new EditGeometryDialog(editorUi, vertices);
				editorUi.showDialog(dlg.container, 300, null, true, true);
				dlg.init();
			}
		}, null, null, Editor.ctrlKey + '+' + Editor.shiftKey + '+M');
		
		// Edits the points of a polygon or the connection points of a shape in
		// the draw.io dialogs. Unlike isGraphEnabled, these actions also check
		// their own enabled state, which is updated for the selection.
		var isActionAndGraphEnabled = function()
		{
			return Action.prototype.isEnabled.apply(this, arguments) && graph.isEnabled();
		};

		editorUi.actions.addAction('editPolygon...', function()
		{
			var cell = graph.getSelectionCell();

			if (graph.isEnabled() && cell != null)
			{
				var state = graph.view.getState(cell);

				if (state != null && mxUtils.getValue(state.style,
					mxConstants.STYLE_SHAPE) === 'mxgraph.basic.polygon')
				{
					var dlg = new PolygonDialog(editorUi, cell);
					editorUi.showDialog(dlg.container, 680, 540, true, true,
						function() { dlg.destroy(); },
						null, null, new mxRectangle(0, 0, 740, 600));
					dlg.init();
				}
			}
		}).isEnabled = isActionAndGraphEnabled;

		editorUi.actions.addAction('editConnectionPoints...', function()
		{
			var cell = graph.getSelectionCell();

			if (graph.isEnabled() && !graph.isCellLocked(graph.getDefaultParent()) &&
				cell != null && cell.geometry != null)
			{
				var dlg = new ConnectionPointsDialog(editorUi, cell);
				editorUi.showDialog(dlg.container, 400, 450, true, false, function()
				{
					dlg.destroy();
				}, null, null, new mxRectangle(0, 0, 400 + 50, 450 + 50),
					null, 'editConnectionPoints');
				dlg.init();
			}
		}, null, null,  Editor.altKey + '+' + Editor.shiftKey + '+K').isEnabled = isActionAndGraphEnabled;
		
		// Returns the styles of the given style that Paste Text Style pastes
		var getTextStyle = function(style)
		{
			var result = {};

			for (var i = 0; i < Graph.pasteTextStyles.length; i++)
			{
				var key = Graph.pasteTextStyles[i];

				if (style[key] != null)
				{
					result[key] = style[key];
				}
				else if (key == 'fontStyle')
				{
					result[key] = 0;
				}
			}

			return result;
		};

		editorUi.actions.addAction('copyStyle', function()
		{
			if (graph.isEnabled() && graph.getSelectionCount() == 1)
			{
				var cell = graph.getSelectionCell();
				var style = graph.resolveInheritedLabelStyles(cell,
					graph.getCellStyle(cell, false));
				editorUi.copiedStyle = {};
				var values = [];
				var keys = [];

				for (var key in style)
				{
					values.push(style[key]);
					keys.push(key);
				}

				graph.copyCellStyles([cell], keys, values,
					editorUi.copiedStyle, editorUi.copiedStyle);

				// Paste Text Style pastes the text styles of the last copied style
				// or text style, eg. the label style of an edge to its label cells
				editorUi.copiedTextStyle = getTextStyle(style);
			}
		}, null, null,  Editor.altKey + '+C');

		editorUi.actions.addAction('pasteStyle', function()
		{
			if (graph.isEnabled() && !graph.isSelectionEmpty() && editorUi.copiedStyle != null)
			{
				// Reports the new styles like Edit Style (see Graph.beginArrange),
				// eg. a pasted libavoidRouting flag routes the edges
				var arrange = graph.beginArrange();
				try
				{
					graph.pasteCellStyles(graph.includeDescendantParts(graph.getSelectionCells()),
						editorUi.copiedStyle, editorUi.copiedStyle, true);
				}
				finally
				{
					graph.endArrange(arrange);
				}
			}
		}, null, null,  Editor.altKey + '+V');

		editorUi.actions.addAction('copyTextStyle', function()
		{
			if (graph.isEnabled() && graph.getSelectionCount() == 1)
			{
				var cell = graph.getSelectionCell();
				editorUi.copiedTextStyle = getTextStyle(graph.resolveInheritedLabelStyles(
					cell, graph.getCellStyle(cell, false)));
			}
		}, null, null, Editor.ctrlKey + '+' + Editor.altKey + '+C');

		editorUi.actions.addAction('pasteTextStyle', function()
		{
			if (graph.isEnabled() && !graph.isSelectionEmpty() && editorUi.copiedTextStyle != null)
			{
				graph.pasteTextStyles(graph.includeDescendantParts(graph.getSelectionCells()),
					editorUi.copiedTextStyle);
			}
		}, null, null, Editor.ctrlKey + '+' + Editor.altKey + '+V');
		
		editorUi.actions.put('exportSvg', new Action('formatSvg' + '...', function()
		{
			// Exports with the values of the dialog. The size estimate of the
			// dialog passes a saveFn that gets the SVG, an errorFn, which
			// export without the spinner, and the function that says when the
			// estimate is no longer wanted (see EditorUi.installSvgSizeEstimate),
			// after Labels as Images, the last argument of the dialog
			var exportSvg = function(scale, transparentBackground, ignoreSelection,
				addShadow, editable, embedImages, border, cropImage, currentPage,
				linkTarget, grid, theme, exportType, embedFonts, embedCellMetadata,
				dpi, icons, allPages, optimize, imageSize, tags, labelsAsImages,
				saveFn, errorFn, cancelled)
			{
				// The zoom can have decimals, eg. for a width typed in the dialog
				var val = parseFloat(scale);

				if (isFinite(val) && val > 0)
				{
					// The export of the click in the desktop app, also if the
					// other pages are prepared later (see exportSvg in
					// EditorUi.js, which takes it itself when it starts)
					var exportHandle = (allPages && saveFn == null && typeof errorFn !== 'function' &&
						EditorUi.isElectronApp && typeof editorUi.beginLastExport === 'function') ?
						editorUi.beginLastExport('svg') : null;

					var run = function()
					{
						editorUi.exportSvg(val / 100, transparentBackground, ignoreSelection,
							addShadow, editable, embedImages, border, !cropImage, currentPage,
							linkTarget, theme, exportType, embedFonts, saveFn, embedCellMetadata,
							grid, icons, allPages, null, optimize, imageSize, errorFn,
							cancelled, tags, labelsAsImages, exportHandle);
					};

					if (allPages)
					{
						editorUi.prepareOtherPages(run);
					}
					else
					{
						run();
					}
				}
				else if (errorFn != null)
				{
					errorFn();
				}
			};

			editorUi.showExportDialog(mxResources.get('formatSvg'), true, mxResources.get('export'),
				'https://www.drawio.com/doc/faq/export-diagram',
				mxUtils.bind(this, function(scale, transparentBackground, ignoreSelection,
					addShadow, editable, embedImages, border, cropImage, currentPage,
					linkTarget, grid, theme, exportType, embedFonts, embedCellMetadata,
					dpi, icons, allPages, optimize, imageSize, tags, labelsAsImages)
				{
					editorUi.lastExportSvgEditable = editable;
					exportSvg(scale, transparentBackground, ignoreSelection, addShadow,
						editable, embedImages, border, cropImage, currentPage, linkTarget,
						grid, theme, exportType, embedFonts, embedCellMetadata, dpi, icons,
						allPages, optimize, imageSize, tags, labelsAsImages);
				}), true, editorUi.lastExportSvgEditable, 'svg', true, exportSvg);
		}));

		function exportImage(format, defaultEditable, done)
		{
			if (editorUi.editor.isExportToCanvas())
			{
				editorUi.showExportDialog(mxResources.get('image'), false, mxResources.get('export'),
					'https://www.drawio.com/doc/faq/export-diagram',
					mxUtils.bind(this, function(scale, transparentBackground, ignoreSelection, addShadow, editable,
						embedImages, border, cropImage, currentPage, dummy, grid, theme, exportType, embedFonts,
						embedCellMetadata, dpi)
					{
						// The zoom can have decimals, eg. for a width typed in the dialog
						var val = parseFloat(scale);

						if (isFinite(val) && val > 0)
						{
							editorUi.exportImage(val / 100, transparentBackground && format == 'png',
								ignoreSelection, addShadow, editable && format == 'png', border,
								!cropImage, currentPage, format, grid, (format == 'png') ? dpi : null, theme, exportType);

							if (done != null)
							{
								done(scale, transparentBackground, ignoreSelection, addShadow,
									editable, embedImages, border, cropImage, currentPage,
									dummy, grid, theme, exportType);
							}
						}
					}), true, defaultEditable, format, true);
			}
			else if (editorUi.isRemoteExportEnabled() && (!mxClient.IS_IOS || !navigator.standalone))
			{
				// The grid and the DPI of PNG on the server (see showRemoteExportDialog)
				editorUi.showRemoteExportDialog(mxResources.get('export'), null, mxUtils.bind(this,
					function(ignoreSelection, editable, transparent, scale, border, grid, dpi)
				{
					editorUi.downloadFile((editable && format == 'png') ? 'xmlpng' : format,
						null, null, ignoreSelection, null, null, transparent, scale, border, grid,
						null, null, null, null, null, null, null, null, (format == 'png') ? dpi : null);
				}), false, true, format);
			}
		};
		
		editorUi.actions.put('exportPng', new Action('formatPng' + '...', function()
		{
			exportImage('png', editorUi.lastExportPngEditable, function(scale,
				transparentBackground, ignoreSelection, addShadow, editable)
			{
				editorUi.lastExportPngEditable = editable;
			});
		}));
		
		editorUi.actions.put('exportJpg', new Action('formatJpg' + '...', function()
		{
			exportImage('jpeg');
		}));
		
		editorUi.actions.put('exportWebp', new Action('formatWebp' + '...', function()
		{
			exportImage('webp');
		}));

		// Exports flow animations as GIF and page animations as GIF or MP4
		editorUi.actions.put('exportAnimatedGif', new Action(mxResources.get('animation') + '...', function()
		{
			editorUi.showAnimatedGifExportDialog();
		}));

		action = editorUi.actions.addAction('copyAsImage', mxUtils.bind(this, function()
		{
			var cells = mxUtils.sortCells(graph.model.getTopmostCells(graph.getSelectionCells()));
			editorUi.copyImage(cells);
		}), null, null, Editor.ctrlKey + '+' + Editor.altKey + '+X');

		action.visible = Editor.enableNativeClipboard && editorUi.editor.isExportToCanvas();

		action = editorUi.actions.addAction('copyAsSvg', mxUtils.bind(this, function()
		{
			var cells = mxUtils.sortCells(graph.model.getTopmostCells(graph.getSelectionCells()));
			editorUi.copySvg(cells);
		}), null, null, Editor.ctrlKey + '+' + Editor.altKey + '+' + Editor.shiftKey + '+X');

		action.visible = Editor.enableNativeClipboard && editorUi.editor.isExportToCanvas();

		action = editorUi.actions.put('shadowVisible', new Action('shadow', function()
		{
			graph.setShadowVisible(!graph.shadowVisible);
		}));
		action.setToggleAction(true);
		action.setSelectedCallback(function() { return graph.shadowVisible; });

		// The version at the end of the Help menu (getAppVersion: the one of
		// the desktop app in the desktop app): About draw.io where the row
		// aboutDialog is on (isAboutDialogEnabled, MessageTemplate.js), Shift
		// switches the debug output
		editorUi.actions.put('about', new Action('v' + editorUi.getAppVersion(), function(arg1, evt)
		{
			if (!mxEvent.isShiftDown(evt) && editorUi.isAboutDialogEnabled())
			{
				editorUi.showAboutDialog();
			}
			else if (mxEvent.isShiftDown(evt) && (EditorUi.isElectronApp ||
				editorUi.isOwnGDriveDomain()))
			{
				if (urlParams['test'] == '1')
				{
					EditorUi.debug('Debug output disabled');
					urlParams['test'] = '0';
				}
				else
				{
					urlParams['test'] = '1';
					EditorUi.debug('Debug output enabled');
				}
			}
		}));
		
		editorUi.actions.addAction('support...', function()
		{
			if (EditorUi.isElectronApp)
			{
				editorUi.openLink('https://github.com/jgraph/drawio-desktop/wiki/Getting-Support');
			}
			else
			{
				editorUi.openLink('https://github.com/jgraph/drawio/wiki/Getting-Support');
			}
		});

		editorUi.actions.addAction('downloadDesktop...', function()
		{
			editorUi.openLink('https://get.diagrams.net/');
		});

		editorUi.actions.addAction('exportOptionsDisabled...', function()
		{
			editorUi.handleError({message: mxResources.get('exportOptionsDisabledDetails')},
				mxResources.get('exportOptionsDisabled'));
		});

		editorUi.actions.addAction('keyboardShortcuts...', function()
		{
			// The sheet of the actions in the Classic skin where the feature
			// shortcutsDialog is on (Simple, and Classic, Sketch, Minimal and
			// Atlas in the web app and the desktop app, ShortcutsSheet.js;
			// Fusion shows its skin, SimpleHelp.js), else shortcuts.svg as
			// before (in the desktop app with shortcutsDialog=0)
			if (typeof editorUi.isShortcutsSheetEnabled === 'function' &&
				editorUi.isShortcutsSheetEnabled())
			{
				editorUi.showShortcutsSheet(ShortcutsSheet.skins.classic);
			}
			// Desktop app cannot open local files in a window, so the bundled
			// shortcuts.svg is shown in a dialog which also works offline
			else if (EditorUi.isElectronApp)
			{
				// Height and width of shortcuts.svg
				var ratio = 1165 / 1427;
				var w = Math.max(200, Math.min(1427, window.innerWidth - 120));
				var h = Math.round(w * ratio);
				var maxH = Math.max(150, window.innerHeight - 120);

				if (h > maxH)
				{
					h = maxH;
					w = Math.round(h / ratio);
				}

				var img = document.createElement('img');
				img.setAttribute('src', 'shortcuts.svg');
				img.setAttribute('alt', mxResources.get('keyboardShortcuts'));
				img.style.display = 'block';
				img.style.width = w + 'px';
				img.style.height = h + 'px';

				editorUi.showDialog(img, w, h, true, true, null, true);
			}
			else if (!mxClient.IS_CHROMEAPP &&
				!navigator.standalone)
			{
				editorUi.openLink('shortcuts.svg');
			}
			else
			{
				editorUi.openLink('https://app.diagrams.net/shortcuts.svg');
			}
		});
		
		editorUi.actions.addAction('quickStart...', function()
		{
			if ('ac.draw.io' === window.location.hostname)
			{
				editorUi.openLink('https://www.youtube.com/watch?v=s5BG0705MHU');
			}
			else
			{
				editorUi.openLink('https://www.youtube.com/watch?v=AwGG115DfGg');
			}
		});
		
		editorUi.actions.addAction('styleRules...', function()
		{
			if (editorUi.editor.graph.isEnabled())
			{
				var dlg = new StyleRulesDialog(editorUi);
				// The Classic skin of the Rules template has its own size (RulesLayout.js)
				var size = (typeof editorUi.getStyleRulesDialogSize === 'function') ?
					editorUi.getStyleRulesDialogSize(dlg) : {width: 760, height: 440,
					minSize: new mxRectangle(0, 0, 560, 300)};
				editorUi.showDialog(dlg.container, size.width, size.height, true, true, null, null, null,
					size.minSize, null, 'styleRules');
				dlg.init();
			}
		});

		// The policy of the desktop app refuses the requests of data sources, as
		// it opens untrusted diagrams (see ElectronApp.js). Without the actions
		// there is no row in Page Setup and no option in the inline toolbar, and
		// the sources of files stay as they are
		if (!window.mxIsElectron)
		{
			editorUi.actions.addAction('dataSources...', function()
			{
				if (editorUi.editor.graph.isEnabled())
				{
					var dlg = new DataSourcesDialog(editorUi);
					editorUi.showDialog(dlg.container, 560, null, true, true, function()
					{
						dlg.destroy();
					});
					dlg.init();
				}
			});

			// Refresh All in the Data Sources row of Page Setup, which passes a
			// function(text, error, busy) for the status of the refresh
			var refreshDataSources = editorUi.actions.addAction('refreshDataSources', function(status)
			{
				if (editorUi.editor.graph.isEnabled())
				{
					status = (typeof status === 'function') ? status : function() { };
					status(mxResources.get('loading') + '...', false, true);

					editorUi.refreshDataSources(null, function(count, errors)
					{
						if (errors.length > 0)
						{
							status(errors.map(function(e)
							{
								return e.source.id + ': ' + ((e.error != null &&
									e.error.message != null) ? e.error.message : e.error);
							}).join('; '), true, false);
						}
						else
						{
							status(mxResources.get('refreshedAt',
								[new Date().toLocaleTimeString()], 'Refreshed at {1}'), false, false);
						}
					});
				}
			});

			// Only for pages with data sources
			refreshDataSources.isVisible = function()
			{
				return editorUi.editor.graph.getDataSources().length > 0;
			};
		}

		action = editorUi.actions.addAction('tags', mxUtils.bind(this, function()
		{
			if (this.tagsWindow == null)
			{
				var saved = mxSettings.getWindowState('tags');
				var tx = (saved != null && saved.x != null) ? saved.x :
					document.body.offsetWidth - 400;
				var ty = (saved != null && saved.y != null) ? saved.y : 60;
				var tw = (saved != null && saved.w != null) ? saved.w : 212;
				var th = (saved != null && saved.h != null) ? saved.h : 200;

				this.tagsWindow = new TagsWindow(editorUi, tx, ty, tw, th);
				this.tagsWindow.window.addListener('show', mxUtils.bind(this, function()
				{
					editorUi.fireEvent(new mxEventObject('tags'));
				}));
				this.tagsWindow.window.addListener('hide', function()
				{
					editorUi.fireEvent(new mxEventObject('tags'));
				});

				editorUi.installWindowPersistence('tags', this.tagsWindow);

				if (saved != null)
				{
					editorUi.restoreWindowState('tags', this.tagsWindow);
				}

				this.tagsWindow.window.setVisible(true);

				editorUi.fireEvent(new mxEventObject('tags'));
			}
			else
			{
				this.tagsWindow.window.setVisible(!this.tagsWindow.window.isVisible());
			}
		}), null, null, Editor.ctrlKey + '+K');
		action.setToggleAction(true);
		action.setSelectedCallback(mxUtils.bind(this, function() { return this.tagsWindow != null && this.tagsWindow.window.isVisible(); }));

		action = editorUi.actions.addAction('animation', mxUtils.bind(this, function()
		{
			if (this.animationWindow == null)
			{
				var saved = mxSettings.getWindowState('animation');
				var ax = (saved != null && saved.x != null) ? saved.x :
					Math.max(0, (document.body.offsetWidth - 480) / 2);
				var ay = (saved != null && saved.y != null) ? saved.y : 120;
				var aw = (saved != null && saved.w != null) ? saved.w : 480;
				var ah = (saved != null && saved.h != null) ? saved.h : 460;

				this.animationWindow = new AnimationDialog(editorUi, ax, ay, aw, ah);
				this.animationWindow.window.addListener('show', mxUtils.bind(this, function()
				{
					editorUi.fireEvent(new mxEventObject('animation'));
				}));
				this.animationWindow.window.addListener('hide', function()
				{
					editorUi.fireEvent(new mxEventObject('animation'));
				});

				editorUi.installWindowPersistence('animation', this.animationWindow);

				if (saved != null)
				{
					editorUi.restoreWindowState('animation', this.animationWindow);
				}

				this.animationWindow.window.setVisible(true);
				editorUi.fireEvent(new mxEventObject('animation'));
			}
			else
			{
				this.animationWindow.window.setVisible(!this.animationWindow.window.isVisible());
			}
		}));
		action.setToggleAction(true);
		action.setSelectedCallback(mxUtils.bind(this, function() { return this.animationWindow != null && this.animationWindow.window.isVisible(); }));

		// Shown on aj/ac domains and in the desktop app unless
		// AI is explicitly disabled in the configuration, and only with a
		// backend of the chat (EditorUi.getGenerateBackends): offline has
		// none without a model with its key or the key enableAiClipboard,
		// whose Clipboard is off by default (the driver, 30 November 2026),
		// and the desktop app none without that key, as its header CSP
		// blocks every model (getAiModels of ElectronApp.js; David, 7
		// December 2026)
		if (((EditorUi.isElectronApp && (Editor.enableAi ||
			Editor.config == null || (Editor.config.enableAi == null &&
			Editor.config.enableChatGpt == null))) ||
			((Editor.enableAi || ((Editor.config == null ||
			Editor.config.enableAi == null) &&
			(/ac\.draw\.io$/.test(window.location.hostname)) ||
			(/aj\.draw\.io$/.test(window.location.hostname)))) &&
			!editorUi.isOffline() &&
			Editor.aiActions.length > 0 &&
			editorUi.isExternalDataComms())) &&
			editorUi.getServiceName() == 'draw.io' &&
			EditorUi.isMermaidSupported() &&
			editorUi.getGenerateBackends().length > 0)
		{
			var generateAction = editorUi.actions.put('generate', new Action('generate', function()
			{
				if (!EditorUi.isElectronApp && !Editor.enableAi)
				{
					editorUi.alert('AI features require admin approval' +
						'<br><a href="https://www.drawio.com/doc/faq/confluence-ai-options" target="_blank">Learn more</a>');
				}
				else
				{
					if (editorUi.chatWindow != null)
					{
						editorUi.chatWindow.window.setVisible(!editorUi.chatWindow.window.isVisible());
					}
					else
					{
						editorUi.openGenerateDialog('');
					}
				}
			}));

			generateAction.isEnabled = function()
			{
				return isGraphEnabled();
			};

			// The button Generate of the toolbar of Classic and Atlas shows and
			// runs the flag of the action (Toolbar.addItem), so the flag follows
			// the graph: disabled while no file is open (setGraphEnabled), as
			// the menus have no Generate then (Codex's review, 30 November 2026),
			// and while the diagram is read-only or the file is locked, where
			// the chat would insert into the locked diagram. The current
			// isEnabled of the graph, as read-only and locked files replace it
			// after isGraphEnabled was bound, and they fire lockedChanged
			// (Codex's review of #1915)
			var updateGenerateEnabled = function()
			{
				generateAction.setEnabled(graph.isEnabled());
			};

			graph.addListener('enabledChanged', updateGenerateEnabled);
			editorUi.addListener('lockedChanged', updateGenerateEnabled);
			updateGenerateEnabled();

			generateAction.setToggleAction(true);

			generateAction.setSelectedCallback(function()
			{
				return editorUi.chatWindow != null && editorUi.chatWindow.window.isVisible();
			});
		}
		
		action = editorUi.actions.addAction('findReplace', mxUtils.bind(this, function(arg1, evt)
		{
			editorUi.showSearchWindow(graph.isEnabled() && (evt == null || !mxEvent.isShiftDown(evt)));
		}), null, null, Editor.ctrlKey + '+F');
		
		var exportVsdxAction = new Action('exportVsdx', function()
		{
			var noPages = editorUi.pages == null || editorUi.pages.length <= 1;
			
			if (noPages)
			{
				editorUi.exportVisio();
			}
			else
			{
				var div = document.createElement('div');
				div.style.whiteSpace = 'nowrap';

				var hd = document.createElement('h3');
				mxUtils.write(hd, mxResources.get('formatVsdx'));
				div.appendChild(hd);

				var section = document.createElement('div');
				section.className = 'geDialogSection';

				var pages = editorUi.addCheckbox(section, mxResources.get('allPages'), !noPages, noPages);
				pages.setAttribute('data-export-what', 'all');

				div.appendChild(section);

				var dlg = new CustomDialog(editorUi, div, mxUtils.bind(this, function()
				{
					editorUi.exportVisio(!pages.checked);
				}), null, mxResources.get('export'));

				editorUi.showDialog(dlg.container, 300, 146, true, true);
			}
		});

		exportVsdxAction.getTitle = function()
		{
			return mxResources.get('formatVsdx') + ' (beta)...';
		};

		editorUi.actions.put('exportVsdx', exportVsdxAction);

		// The admin console of the user's organization (admin.html), in a new tab
		editorUi.actions.addAction('organizationAdmin...', function()
		{
			editorUi.openLink(App.getAdminConsoleUrl());
		});

		if (isLocalStorage && localStorage != null && urlParams['embed'] != '1')
		{
			editorUi.actions.addAction('configuration...', function()
			{
				var buttons = [[mxResources.get('reset'), function()
				{
					editorUi.confirm(mxResources.get('areYouSure'), function()
					{
						try
						{
							// Keeps the values that the company configuration of
							// the desktop app enforces (getCompanyManagedValues)
							var managed = EditorUi.getCompanyManagedValues(Editor.configurationKey);

							if (managed != null && Object.keys(managed).length > 0)
							{
								localStorage.setItem(Editor.configurationKey, JSON.stringify(managed));
							}
							else
							{
								localStorage.removeItem(Editor.configurationKey);
							}

							editorUi.hideDialog();
							editorUi.alert(mxResources.get('restartForChangeRequired'));
						}
						catch (e)
						{
							editorUi.handleError(e);
						}
					});
				}]];
				
				if (!editorUi.isOfflineApp() && isLocalStorage && editorUi.mode != App.MODE_ATLAS)
				{
					var pluginsAction = editorUi.actions.get('plugins');

					if (pluginsAction != null && (Editor.currentTheme == 'sketch' ||
						Editor.currentTheme == 'simple' || Editor.currentTheme == 'min'))
					{
						// TODO: Show change message only when plugins have changed
						buttons.push([mxResources.get('plugins'), pluginsAction.funct]);
					}
				}
				
				if (!EditorUi.isElectronApp)
				{
					buttons.push([mxResources.get('link'), function(evt, input)
					{
						if (input.value.length > 0)
						{
							try
							{
								var obj = JSON.parse(input.value);
								var url = window.location.protocol + '//' + window.location.host +
									'/' + editorUi.getSearch() + '#_CONFIG_' +
									Graph.compress(JSON.stringify(obj));
								var dlg = new EmbedDialog(editorUi, url);
								editorUi.showDialog(dlg.container, 450, 270, true, true, null, false, null, new mxRectangle(0, 0, 400, 250));
								dlg.init();
							}
							catch (e)
							{
								editorUi.handleError(e);	
							}
						}
						else
						{
							editorUi.handleError({message: mxResources.get('invalidInput')});
						}
					}])
				}

				if (editorUi.getServiceName() != 'atlassian' && urlParams['embed'] != '1')
				{
					buttons.push([mxResources.get('preferences'), function()
					{
						editorUi.showLocalStorageDialog(mxResources.get('preferences') + ':', Editor.settingsKey,
							[[mxResources.get('reset'), function()
							{
								editorUi.confirm(mxResources.get('areYouSure'), function()
								{
									try
									{
										localStorage.removeItem(Editor.settingsKey);
										localStorage.removeItem('.drawio-config');
										editorUi.hideDialog();
										editorUi.alert(mxResources.get('restartForChangeRequired'));
									}
									catch (e)
									{
										editorUi.handleError(e);
									}
								});
							}]]);
					}]);
				}

				editorUi.showConfigurationEditorDialog(mxResources.get('configuration') + ':', Editor.configurationKey,
					buttons, 'https://www.drawio.com/doc/faq/configure-diagram-editor');
			});
		}
		else if (urlParams['embed'] == '1' && urlParams['proto'] == 'json' &&
			Editor.configurationEditor != null &&
			Editor.getConfigurationTargetOrigin() != null)
		{
			// The embedding host stores the configuration (see Editor.configurationEditor)
			editorUi.actions.addAction('configuration...', function()
			{
				var host = Editor.configurationEditor;

				editorUi.showConfigurationEditorDialog(mxResources.get('configuration') + ':', null, null,
					'https://www.drawio.com/doc/faq/configure-diagram-editor',
					{config: host.config, excludedKeys: host.excludedKeys, save: function(config)
					{
						// Shown again if the host keeps the editor open
						host.config = config;

						// Only to the origin of the configure message, as the config may have
						// API keys and a popup's opener may have navigated elsewhere
						var parent = editorUi.embedMessageSource || window.opener || window.parent;
						var origin = Editor.getConfigurationTargetOrigin();

						if (origin != null)
						{
							parent.postMessage(JSON.stringify({event: 'configuration', config: config}), origin);
						}
					}});
			});
		}
		
		// Adds language menu to options only if localStorage is available for
		// storing the choice. We do not want to use cookies for older browsers.
		// Note that the URL param lang=XX is available for setting the language
		// in older browsers. URL param has precedence over the saved setting.
		if (mxClient.IS_CHROMEAPP || isLocalStorage)
		{
			editorUi.updateOfflineLanguages();

			// The language dialog installs bundles through the active
			// service worker, which need not control this page (the load
			// that installed it, hard reloads)
			var serviceWorkerReady = false;

			try
			{
				if (navigator.serviceWorker != null)
				{
					navigator.serviceWorker.ready.then(function()
					{
						serviceWorkerReady = true;
					})['catch'](function()
					{
						// ignore
					});
				}
			}
			catch (e)
			{
				// ignore
			}

			this.put('language', new Menu(mxUtils.bind(this, function(menu, parent)
			{
				// Refreshes the offline availability of the language bundles
				// for the next time this menu is opened (asynchronous)
				editorUi.updateOfflineLanguages();

				var currentLanguage = mxLanguage;

				if (urlParams['lang'] == null && isLocalStorage)
				{
					currentLanguage = mxSettings.settings.language;
				}
				
				var addLangItem = mxUtils.bind(this, function (id)
				{
					var lang = (id == '') ? mxResources.get('automatic') : mxLanguageMap[id];
					var item = null;
					
					if (lang != '')
					{
						// Language bundles are cached on first use - while
						// offline, only cached bundles produce a translated UI
						var enabled = editorUi.isLanguageAvailableOffline(id);

						item = menu.addItem(lang, null, mxUtils.bind(this, function()
						{
							editorUi.setAndPersistLanguage(id);
						}), parent, null, enabled);

						if (!enabled)
						{
							item.setAttribute('title', mxResources.get('notInOffline'));
						}
						
						if (id == currentLanguage || (id == '' && currentLanguage == null))
						{
							menu.addCheckmark(item, Editor.checkmarkImage);
						}
					}
					
					return item;
				});
				
				addLangItem('');
				menu.addSeparator(parent);

				// LATER: Sort menu by language name
				for(var langId in mxLanguageMap)
				{
					addLangItem(langId);
				}

				// Language dialog with the offline bundles - only useful
				// where a service worker caches them on use
				if (serviceWorkerReady)
				{
					menu.addSeparator(parent);

					menu.addItem(mxResources.get('manage') + '...',
						null, mxUtils.bind(this, function()
					{
						editorUi.showLanguageDialog();
					}), parent);
				}
			})));
		}
		
		// Starts empty so the dialog opens with just the Add dropdown — picking
		// a layout from there builds the JSON entry via that layout's config
		// dialog. Hand-editing is still supported on top of what Add inserts.
		editorUi.customLayoutConfig = [];
		
		// Adds action for running layouts
		editorUi.actions.addAction('runLayout', function()
		{
	    	editorUi.showCustomLayoutDialog(JSON.stringify(
				editorUi.customLayoutConfig, null, 2));
		});

		// Layout picker and layout form (see LayoutPicker.js), disabled where
		// they are not in the menus (eg. no entries in the action search of
		// the sidebar)
		var isLayoutPickerEnabled = function()
		{
			// The current isEnabled of the graph (read-only and locked files
			// replace it after isGraphEnabled was bound)
			return editorUi.menus.isLayoutPickerEnabled() && editorUi.editor.graph.isEnabled();
		};

		var chooseLayoutAction = editorUi.actions.addAction('chooseLayout...', function()
		{
			if (isLayoutPickerEnabled())
			{
				editorUi.showLayoutPicker();
			}
		});

		chooseLayoutAction.isEnabled = isLayoutPickerEnabled;

		// Named Arrange my diagram where the layout picker is on, like the
		// panel (Simple and Classic UI) and the dialog (Classic on phones,
		// Sketch and Minimal, see showLayoutPicker) that it shows; the label
		// keeps the old name, so its words still find the action in the omnibox
		chooseLayoutAction.getTitle = function()
		{
			return (editorUi.menus.isLayoutPickerEnabled()) ?
				mxResources.get('arrangeMyDiagram') + '...' :
				Action.prototype.getTitle.apply(this, arguments);
		};

		// The dialog Layout Settings next to Arrange my diagram in every theme
		// (the driver, 1 December 2026: "dann layout einstellungen den alten
		// dialog wieder zurückbringen, wir behalten den neben arrange my
		// diagram", first for Fusion, then in Classic, Sketch, Minimal, Atlas
		// and Simple too), in the look of the theme (showLayoutSettingsDialog,
		// LayoutForms.js); the section Settings of the panel of Arrange my
		// diagram stays as an API (showLayoutSettings)
		editorUi.actions.addAction('layoutSettings...', function()
		{
			if (isLayoutPickerEnabled())
			{
				editorUi.showLayoutSettingsDialog();
			}
		}).isEnabled = isLayoutPickerEnabled;

		// Re-runs the most recent layout with the same options (recorded as
		// a custom-layout array on lastLayoutSpec by executeLayoutSpec,
		// ElkLayout.run, LibavoidRouting.run and the custom layout dialog).
		// retargetSelection: as a user gesture the replay may retarget a
		// selected layout container's childLayout, like the other Arrange >
		// Layout items (programmatic executeLayoutSpec callers must not).
		// Guarded internally because the Ctrl+Alt keymap invokes the action
		// without checking its enabled state.
		editorUi.actions.addAction('runLastLayout', function()
		{
			if (editorUi.lastLayoutSpec != null)
			{
				editorUi.executeLayoutSpec(editorUi.lastLayoutSpec, null, true);
			}
		}, null, null, Editor.ctrlKey + '+' + Editor.altKey + '+T');

		// Opens the dialog of the layout of the selected layout container
		editorUi.actions.addAction('editLayout...', function()
		{
			var cell = editorUi.getEditableLayoutContainer();

			if (cell != null)
			{
				editorUi.editContainerLayout(cell);
			}
		});

		// Opens the outline of the selected tree, balloon or mindmap container
		editorUi.actions.addAction('editOutline...', function()
		{
			var cell = editorUi.getOutlineContainer();

			if (cell != null)
			{
				editorUi.showOutlineDialog(cell);
			}
		});

		// Adds action for removing user-defined colors
		editorUi.actions.put('adaptiveColors', new Action('adaptiveColors', function(evt)
		{
			if (editorUi.adaptiveColorsWindow == null)
			{
				editorUi.adaptiveColorsWindow = new AdaptiveColorsWindow(
					editorUi, document.body.offsetWidth - 520, 80, 220, 180);
			}

			editorUi.adaptiveColorsWindow.window.setVisible(true);
		}));

		// Adds fullscreen toggle to zoom menu in sketch and min
        var viewZoomMenu = this.get('viewZoom');
		var viewZoomMenuFunct = viewZoomMenu.funct;
		
		viewZoomMenu.funct = mxUtils.bind(this, function(menu, parent)
		{
			viewZoomMenuFunct.apply(this, arguments);
			
			if (Editor.currentTheme == 'sketch' || Editor.currentTheme == 'min')
			{
				this.addMenuItems(menu, ['-', 'outline', 'fullscreen'], parent);
			}
		});
		
		var menus = this;

		// The menu of the Layout button in the top bar of Simple (simpleLayoutElt
		// in SimpleClassic.js): Arrange my diagram... and Style my diagram...,
		// then the layout menu as Layout ▸ without the two (simpleLayoutSubmenu).
		// No Generate (the driver, 1 December 2026: "im layout button sollte
		// dann "erzeugen" fehlen, der rest bleibt wie im sparkle button"),
		// which Insert has; it was the first item, in a section of its own,
		// while the button was the sparkle (25 November to 1 December 2026).
		// The toolbar of Classic and Atlas had this menu from 28 to 30 November
		// 2026; since then it has the button Generate and the Layout menu again
		// (grapheditor/Toolbar.js).
		// Where the theme has neither of the two (the layout picker and tidy
		// are off, as in the desktop app) or the configuration hides Layout ▸
		// it is the layout menu itself. It is enabled as the layout menu is.
		var layoutMenu = this.get('layout');
		var simpleLayoutMenu = this.put('simpleLayout', new Menu(function(menu, parent)
		{
			// Where the configuration hides Layout ▸ (hideMenuItems: ['layout'],
			// eg. Arrange › Layout ▸ of Classic) the menu has the layouts
			// itself, as without the two items, so it never drops them
			// (Codex's review of #1867, when the toolbar of Classic had this
			// menu). Simple shows no Layout button then (isSimpleLayoutMenuShown)
			var submenu = menus.hiddenMenuItems == null || !menus.hiddenMenuItems['layout'];

			if (submenu && menus.addLayoutStartItems(menu, parent) > 0)
			{
				menus.simpleLayoutSubmenu = true;

				try
				{
					menus.addSubmenu('layout', menu, parent);
				}
				finally
				{
					menus.simpleLayoutSubmenu = false;
				}
			}
			else
			{
				menus.addMenu('layout', menu, parent);
			}
		}, layoutMenu.isEnabled()));

		layoutMenu.addListener('stateChanged', function()
		{
			simpleLayoutMenu.setEnabled(layoutMenu.isEnabled());
		});

		this.get('layout').funct = function(menu, parent)
		{
			// The Simple UI has the layout picker and the layout form instead
			// of the names of the layouts and the custom layout JSON
			var picker = menus.isLayoutPickerEnabled();
			var simple = Editor.currentTheme == 'simple' && picker;

			if (typeof Editor.isSimpleModern === 'function' && Editor.isSimpleModern())
			{
				// Fusion: Choose Layout first, so every menu with this submenu
				// can apply a layout, and Layout Settings... with its dialog
				// next to it (… › Arrange has them above Layout ▸, see
				// SimpleMenus.js; the driver, 1 December 2026: "wir behalten
				// den neben arrange my diagram")
				if (simple && !menus.simpleArrangeLayout)
				{
					menus.addMenuItems(menu, ['chooseLayout', 'layoutSettings', '-'], parent);
				}
			}
			else
			{
				// Classic and Simple keep their layouts and tools below
				// Arrange my diagram and Style my diagram, a section of its own
				// at the top (driver, 13 and 16 November 2026); not as Layout ▸
				// of the menu simpleLayout, which has them above it
				if (!menus.simpleLayoutSubmenu)
				{
					menus.addLayoutStartItems(menu, parent);
				}

				// Layout Settings... is the first item below them in Simple and,
				// since 28 November 2026, in Classic, Sketch, Minimal and Atlas
				// too, wherever the layout picker is on (the driver: "noch das
				// "Layout Einstellungen" von simple theme ins classic layout menu
				// nehmen, aber im classic die "alten" layout menu einträge noch
				// lassen, einfach layout einstellungen oben hineinnehmen"), and
				// the first of Layout ▸ of the menu simpleLayout. It opens the
				// dialog Layout Settings (since 1 December 2026), as More
				// options... of Arrange my diagram does in every theme (the
				// driver, 1 December 2026). No separator below it, as in Simple
				if (picker)
				{
					menus.addMenuItems(menu, ['layoutSettings'], parent);
				}
			}

			// Grayed out until a layout has run in this session; see the
			// runLastLayout action for the replay semantics.
			var action = editorUi.actions.get('runLastLayout');

			var lastEnabled = isGraphEnabled() && editorUi.lastLayoutSpec != null;

			var item = menu.addItem(mxResources.get('runLastLayout'), null, function()
			{
				action.funct();
			}, parent, null, lastEnabled);

			// One entry of the omnibox with the path and the state of this item
			menus.setItemAction(item, 'runLastLayout', 'runLastLayout');
			menus.addShortcut(item, action);

			// Says why it is disabled (see EditorUi.getDisabledReason)
			if (!lastEnabled && item != null)
			{
				editorUi.updateDisabledReason(item, 'runLastLayout',
					item.getAttribute('title'), false, true);
			}

			menus.addMenuItems(menu, ['editLayout', 'editOutline'], parent);
			menu.addSeparator(parent);

			if (!simple && typeof ElkLayout !== 'undefined')
			{
				// Resolve each menu name through ElkLayout.MENU_PRESETS (the single
				// source shared with drawio-mcp) so the algorithm + direction live
				// in one place (drawio-elk), not inline here.
				var addElk = function(name)
				{
					menu.addItem(mxResources.get(name) + '...', null, function()
					{
						var p = ElkLayout.MENU_PRESETS[name];
						ElkLayout.runWithDialog(editorUi, p.algorithm, p.options,
							mxResources.get(name));
					}, parent, null, isGraphEnabled());
				};

				addElk('verticalFlow');
				addElk('horizontalFlow');
				menu.addSeparator(parent);
				addElk('verticalTree');
				addElk('horizontalTree');
				addElk('radialTree');
				menu.addSeparator(parent);
				addElk('organic');
			}

			if (!simple)
			{
				// Selected layout containers get the org chart as their layout
				menu.addItem(mxResources.get('orgChart') + '...', null, function()
				{
					editorUi.showOrgChartConfigDialog(function(entry)
					{
						editorUi.runOrgChartLayout(entry);
					});
				}, parent, null, isGraphEnabled());

				// Circle layout has no ELK equivalent (radial is concentric rings,
				// not a single ring), so it lives alongside orgChart.
				menu.addItem(mxResources.get('circle'), null, mxUtils.bind(this, function()
				{
					editorUi.tryAndHandle(mxUtils.bind(this, function()
					{
						// Selected layout containers take circle as their new
						// childLayout (same value as Insert > Layout > Circle).
						if (editorUi.applyLayoutToSelectedContainers('circleLayout'))
						{
							return;
						}

						var layout = new mxCircleLayout(graph);

						editorUi.executeLayout(function()
						{
							var tmp = graph.getSelectionCell();

							if (tmp == null || graph.getModel().getChildCount(tmp) == 0)
							{
								tmp = graph.getDefaultParent();
							}

							layout.execute(tmp);

							if (graph.getModel().isVertex(tmp))
							{
								graph.updateGroupBounds([tmp], graph.gridSize * 2, true);
							}
						}, true);
					}));
				}), parent);

				// Selected layout containers get these layouts as their layout
				menu.addSeparator(parent);

				var addLayoutDialog = function(label, name)
				{
					menu.addItem(mxResources.get(label) + '...', null, function()
					{
						editorUi.showLayoutDialog(name, function(entry)
						{
							editorUi.runLayoutEntry(entry);
						});
					}, parent, null, isGraphEnabled());
				};

				addLayoutDialog('balloonTree', 'BalloonTreeLayout');
				addLayoutDialog('mindmap', 'MindmapLayout');

				menu.addSeparator(parent);
			}

			// Shown only when the libavoid extensions bundle is loaded (a no-op
			// in viewers / configs without extensions.min.js).
			if (typeof LibavoidRouting !== 'undefined')
			{
				menu.addItem(mxResources.get('orthogonalRouting') + '...', null, mxUtils.bind(this, function()
				{
					editorUi.tryAndHandle(mxUtils.bind(this, function()
					{
						editorUi.prompt(mxResources.get('spacing'), LibavoidRouting.shapeBufferDistance, mxUtils.bind(this, function(newValue)
						{
							editorUi.tryAndHandle(mxUtils.bind(this, function()
							{
								var buffer = parseFloat(newValue);
								LibavoidRouting.run(editorUi, isNaN(buffer) ? null : {shapeBufferDistance: buffer});
							}));
						}));
					}));
				}), parent);
			}

			menu.addItem(mxResources.get('parallels') + '...', null, mxUtils.bind(this, function()
			{
				editorUi.tryAndHandle(mxUtils.bind(this, function()
				{
					var layout = new mxParallelEdgeLayout(graph);
					layout.checkOverlap = true;

					editorUi.prompt(mxResources.get('spacing'), layout.spacing, mxUtils.bind(this, function(newValue)
					{
						editorUi.tryAndHandle(mxUtils.bind(this, function()
						{
							layout.spacing = newValue;

							// Records the run for Run Last Layout (replayed
							// through the shared layout-spec pipeline).
							editorUi.lastLayoutSpec = [{layout: 'mxParallelEdgeLayout',
								config: {spacing: layout.spacing, checkOverlap: true}}];

							// Selected layout containers take the run as their
							// new childLayout instead of a one-shot run.
							if (editorUi.applyLayoutToSelectedContainers(
								editorUi.lastLayoutSpec))
							{
								return;
							}

							editorUi.executeLayout(function()
							{
								layout.execute(graph.getDefaultParent(), (!graph.isSelectionEmpty()) ?
									graph.getSelectionCells() : null);
							}, false);
						}));
					}));
				}));
			}), parent);

			if (!simple)
			{
				menu.addSeparator(parent);
				editorUi.menus.addMenuItem(menu, 'runLayout', parent, null, null, mxResources.get('custom') + '...');
			}
		};
		
		this.put('help', new Menu(mxUtils.bind(this, function(menu, parent)
		{
			if (!mxClient.IS_CHROMEAPP && (editorUi.isOffline() || navigator.standalone))
			{
				this.addMenuItems(menu, ['keyboardShortcuts', '-', 'about'], parent);
			}
			else
			{
				// No translation for menu item since help is english only
				var item = menu.addItem(mxResources.get('search') + ':',
					null, null, parent, null, null, false);
				item.style.cursor = 'default';
				
				var input = document.createElement('input');
				input.setAttribute('aria-label', mxResources.get('search'));
				input.setAttribute('type', 'text');
				input.setAttribute('size', '25');
				input.style.borderWidth = '1px';
				input.style.marginLeft = '8px';

				mxEvent.addListener(input, 'keydown', mxUtils.bind(this, function(e)
				{
					var term = mxUtils.trim(input.value);
					
					if (e.keyCode == 13 && term.length > 0)
					{
						this.editorUi.searchHelp(term);
						input.value = '';
						
						window.setTimeout(mxUtils.bind(this, function()
						{
							this.editorUi.hideCurrentMenu();
						}), 0);
					}
	                else if (e.keyCode == 27)
	                {
	                    input.value = '';
	                }
				}));
				
				item.firstChild.nextSibling.appendChild(input);
				
				mxEvent.addGestureListeners(input, function(evt)
				{
					if (document.activeElement != input)
					{
						input.focus();
					}
					
					mxEvent.consume(evt);
				}, function(evt)
				{
					mxEvent.consume(evt);
				}, function(evt)
				{
					mxEvent.consume(evt);
				});
				
				window.setTimeout(function()
				{
					input.focus();
				}, 0);

				if (EditorUi.isElectronApp)
				{
					editorUi.actions.addAction('website...', function()
					{
						editorUi.openLink('https://www.drawio.com');
					});
					
					editorUi.actions.addAction('check4Updates', function()
					{
						editorUi.checkForUpdates();
					});

					editorUi.actions.addAction('restartToUpdate', function()
					{
						editorUi.installUpdate();
					});

					editorUi.actions.put('desktopZoomIn', new Action('zoomIn', function()
					{
						editorUi.desktopZoomIn();
					}));

					editorUi.actions.put('desktopZoomOut', new Action('zoomOut', function()
					{
						editorUi.desktopZoomOut();
					}));

					editorUi.actions.put('desktopResetZoom', new Action('actualSize', function()
					{
						editorUi.desktopResetZoom();
					}));

					this.addMenuItems(menu, ['-', 'keyboardShortcuts', 'quickStart',
						'website', 'support', '-'], parent);

					if (urlParams['disableUpdate'] != '1')
					{
						this.addMenuItems(menu, [(editorUi.updateState != null &&
							editorUi.updateState.status == 'downloaded') ?
							'restartToUpdate' : 'check4Updates', '-'], parent);
					}

					this.addMenuItems(menu, ['desktopResetZoom', 'desktopZoomIn',
						'desktopZoomOut', '-', 'openDevTools', '-', 'about'], parent);
				}
				else
				{
					this.addMenuItems(menu, ['-', 'keyboardShortcuts',
						'quickStart', 'downloadDesktop', 'support', '-',
						'about'], parent);
				}
			}
			
			if (urlParams['test'] == '1')
			{
				menu.addSeparator(parent);
				this.addSubmenu('testDevelop', menu, parent);
			}
		})));
		
		editorUi.actions.addAction('languageCode...', function()
		{
			var lang = Graph.diagramLanguage || '';
					
			var dlg = new FilenameDialog(editorUi, lang, mxResources.get('ok'),
				mxUtils.bind(this, function(newLang)
			{
				if (newLang != null)
				{
					Graph.diagramLanguage = (newLang.length > 0) ? newLang : null;
					Graph.translateDiagram = true;
					graph.refresh();
				}
			}), mxResources.get('languageCode'), null, null,
				'https://www.drawio.com/blog/translate-diagrams');
			editorUi.showDialog(dlg.container, 340, 80, true, true);
			dlg.init();
		});
		
		this.put('diagramLanguage', new Menu(mxUtils.bind(this, function(menu, parent)
		{
			this.addMenuItems(menu, ['languageCode', '-'], parent);

			var item = menu.addItem(mxResources.get('disabled'), null, function()
			{
				Graph.translateDiagram = false;
				graph.refresh();
			}, parent);

			if (!Graph.translateDiagram)
			{
				menu.addCheckmark(item, Editor.checkmarkImage);
			}
		})));

		// Only visible in test mode
		if (urlParams['test'] == '1')
		{
			mxResources.parse('testDevelop=Develop');
			mxResources.parse('showBoundingBox=Show bounding box');
			mxResources.parse('createSidebarEntry=Create Sidebar Entry');
			mxResources.parse('testCheckFile=Check File');
			mxResources.parse('testDiff=Diff/Sync');
			mxResources.parse('testChecksum=Checksum');
			mxResources.parse('testCheckPages=Check Pages');
			mxResources.parse('testFixPages=Fix Pages');
			mxResources.parse('testInspect=Inspect');
			mxResources.parse('testShowConsole=Show Console');
			mxResources.parse('testXmlImageExport=XML Image Export');
			mxResources.parse('testOptimize=Remove Inline Images');
			mxResources.parse('testPerformance=Performance');

			editorUi.actions.addAction('createSidebarEntry', mxUtils.bind(this, function()
			{
				if (!graph.isSelectionEmpty())
				{
					var cells = graph.cloneCells(graph.getSelectionCells());
					var bbox = graph.getBoundingBoxFromGeometry(cells, true);
					cells = graph.moveCells(cells, -bbox.x, -bbox.y);
					
					editorUi.showTextDialog('Create Sidebar Entry', 'this.addDataEntry(\'tag1 tag2\', ' +
						bbox.width + ', ' + bbox.height + ', \'The Title\', \'' +
						Graph.compress(mxUtils.getXml(graph.encodeCells(cells))) + '\'),');
				}
			}));
	
			editorUi.actions.addAction('showBoundingBox', mxUtils.bind(this, function()
			{
				var b = (graph.isSelectionEmpty()) ? graph.getGraphBounds() :
					graph.getBoundingBox(graph.getSelectionCells());
				var tr = graph.view.translate;
				var s = graph.view.scale;
				graph.insertVertex(graph.getDefaultParent(), null, '',
					b.x / s - tr.x, b.y / s - tr.y, b.width / s, b.height / s,
					'fillColor=none;strokeColor=red;');

				// Checking bounding boxes
				function checkBounds(shape)
				{
					return shape == null || shape.boundingBox == null || (!isNaN(shape.boundingBox.x) &&
						!isNaN(shape.boundingBox.y) && !isNaN(shape.boundingBox.width) &&
						!isNaN(shape.boundingBox.height));
				};

				var invalid = 0;
				var count = 0;

				graph.view.states.visit(function(id, state)
				{
					var valid = true;

					if (!checkBounds(state.shape))
					{
						console.log('invalid shape', state.cell.id, state.shape);
						valid = false;
					}

					if (!checkBounds(state.text))
					{
						console.log('invalid text', state.cell.id, state.text);
						valid = false;
					}

					if (!valid)
					{
						invalid++;
					}

					count++;
				});

				console.log('states checked', count, 'invalid', invalid);
			}));
	
			// What the text dialogs of Check File and Diff/Sync act on: the
			// file, its name and its storage (the subtitle of their layout)
			var getDevSubtitle = function()
			{
				return (typeof MessageTemplate !== 'undefined') ?
					MessageTemplate.getFileSubtitle(editorUi.getCurrentFile()) : null;
			};

			editorUi.actions.addAction('testCheckFile', mxUtils.bind(this, function()
			{
				var xml = (editorUi.pages != null && editorUi.getCurrentFile() != null) ?
					editorUi.getCurrentFile().getAnonymizedXmlForPages(editorUi.pages) : '';

		    	var dlg = new TextareaDialog(editorUi, 'Paste Data:', xml,
		    		function(newValue)
				{
					if (newValue.length > 0)
					{
						try
						{
							if (newValue.charAt(0) != '<')
							{
								newValue = Graph.decompress(newValue);
								mxLog.debug('See console for uncompressed XML');
								console.log('xml', newValue);
							}
							
							var doc = mxUtils.parseXml(newValue);
							var pages = editorUi.getPagesForNode(doc.documentElement, 'mxGraphModel');
							
							if (pages != null && pages.length > 0)
							{
								try
								{
									var checksum = editorUi.getHashValueForPages(pages);
									mxLog.debug('Checksum: ', checksum);
								}
								catch (e)
								{
									mxLog.debug('Error: ', e.message);
								}
							}
							else
							{
								mxLog.debug('No pages found for checksum');
							}

							// Checks for duplicates
							function checkModel(node)
							{
								var pageId = node.parentNode.id;
								var all = node.childNodes;
								var allIds = {};
								var childs = {};
								var root = null;
								var dups = {};
								
								for (var i = 0; i < all.length; i++)
								{
									var el = all[i];
									
									if (el.id != null && el.id.length > 0)
									{
										if (allIds[el.id] == null)
										{
											allIds[el.id] = el.id;
											var pid = el.getAttribute('parent');
											
											if (pid == null)
											{
												if (root != null)
												{
													mxLog.debug(pageId + ': Multiple roots: ' + el.id);
												}
												else
												{
													root = el.id;
												}
											}
											else
											{
												if (childs[pid] == null)
												{
													childs[pid] = [];
												}
												
												childs[pid].push(el.id);
											}
										}
										else
										{
											dups[el.id] = el.id;
										}
									}
								}

								var keys = Object.keys(dups);
								
								if (keys.length > 0)
								{
									var log = pageId + ': ' + keys.length +
										' Duplicates: ' + keys.join(', ');
									mxLog.debug(log + ' (see console)');
								}
								else
								{
									mxLog.debug(pageId + ': Checked');
								}
								
								// Checks tree for cycles
								var visited = {};
								
								function visit(id)
								{
									if (visited[id] == null)
									{
										visited[id] = true;
										
										if (childs[id] != null)
										{
											while (childs[id].length > 0)
											{
												var temp = childs[id].pop();
												visit(temp);
											}
											
											delete childs[id];
										}
									}
									else
									{
										mxLog.debug(pageId + ': Visited: ' + id);
									}
								};
								
								if (root == null)
								{
									mxLog.debug(pageId + ': No root');
								}
								else
								{
									visit(root);
									
									if (Object.keys(visited).length != Object.keys(allIds).length)
									{
										mxLog.debug(pageId + ': Invalid tree: (see console)');
										console.log(pageId + ': Invalid tree', childs);
									}
								}
							};
							
							var roots = doc.getElementsByTagName('root');
							
							for (var i = 0; i < roots.length; i++)
							{
								checkModel(roots[i]);
							}
							
							mxLog.show();
						}
						catch (e)
						{
							editorUi.handleError(e);
							
							if (window.console != null)
							{
								console.error(e);
							}
						}
					}
				});
		    	
				var size = editorUi.layoutTextareaDialog(dlg, 'Paste Data:', {width: 620, height: 460,
					minSize: new mxRectangle(0, 0, 440, 280)}, getDevSubtitle());
				editorUi.showDialog(dlg.container, size.width, size.height, true, true, null, null, null,
					size.minSize, null, size.key);
				dlg.init();
			}));
	
			var snapshot = null;
			
			editorUi.actions.addAction('testDiff', mxUtils.bind(this, function()
			{
				if (editorUi.pages != null)
				{
					var buttons = [['Snapshot', function(evt, input)
					{
						try
						{
							snapshot = editorUi.getPagesForXml(editorUi.getFileData(true));
							dlg.textarea.value = 'Snapshot updated ' + new Date().toLocaleString() +
								' Checksum ' + editorUi.getHashValueForPages(snapshot);
						}
						catch (e)
						{
							editorUi.handleError(e);
						}
					}], ['Diff', function(evt, input)
					{
						try
						{
							dlg.textarea.value = JSON.stringify(editorUi.diffPages(
								snapshot, editorUi.pages), null, 2);
						}
						catch (e)
						{
							editorUi.handleError(e);
						}
					}]];
					
			    	var dlg = new TextareaDialog(editorUi, 'Diff/Sync:', '',
			    		function(newValue)
					{
						var file = editorUi.getCurrentFile();
						
						if (newValue.length > 0 && file != null)
						{
							try
							{
								var patch = JSON.parse(newValue);
								file.patch([patch], null, true, true);
								editorUi.hideDialog();
							}
							catch (e)
							{
								editorUi.handleError(e);
							}
						}
					}, null, 'Close', null, null, null, true, null, 'Patch', null, buttons);
			    	
					if (snapshot == null)
					{
						try
						{
							snapshot = editorUi.getPagesForXml(editorUi.getFileData(true));
							dlg.textarea.value = 'Snapshot created ' + new Date().toLocaleString() +
								' Checksum ' + editorUi.getHashValueForPages(snapshot);
						}
						catch (e)
						{
							editorUi.handleError(e);
						}
					}
					else
					{
						dlg.textarea.value = JSON.stringify(editorUi.diffPages(
							snapshot, editorUi.pages), null, 2);
					}
					
					var size = editorUi.layoutTextareaDialog(dlg, 'Diff/Sync:', {width: 620, height: 460,
						minSize: new mxRectangle(0, 0, 440, 280)}, getDevSubtitle());
					editorUi.showDialog(dlg.container, size.width, size.height, true, true, null, null, null,
						size.minSize, null, size.key);
					dlg.init();
				}
				else
				{
					editorUi.alert('No pages');
				}
			}));

			editorUi.actions.addAction('testChecksum', mxUtils.bind(this, function()
			{
				var file = editorUi.getCurrentFile();

				if (editorUi.pages != null && file != null)
				{
					if (editorUi.spinner.spin(document.body, mxResources.get('loading')))
					{
						file.getLatestVersion(function(latestFile)
						{
							editorUi.spinner.stop();

							var localChecksum = editorUi.getHashValueForPages(editorUi.pages);
							var localRev = file.getCurrentRevisionId();
							var remoteChecksum = editorUi.getHashValueForPages(
								latestFile.getShadowPages());
							var descChecksum = latestFile.getDescriptorChecksum(
								latestFile.getDescriptor());
							var remoteRev = latestFile.getCurrentRevisionId();
							
							console.log('Local File', [file],
								'modified', file.isModified(),
								'checksum', localChecksum);
							
							console.log('Remote File', [latestFile],
								'rev', remoteRev == localRev,
								'desc', descChecksum == remoteChecksum,
								'checksum', remoteChecksum);
							
							editorUi.alert('Checksums ' +
								(remoteChecksum == localChecksum ?
								'match' : 'no not match'));
						}, function(err)
						{
							console.log('Error getLatestVersion', err);
							editorUi.handleError(err);
						});
					}
				}
				else
				{
					console.log('Checksum: no file or pages');
				}
			}));

			editorUi.actions.addAction('testCheckPages', mxUtils.bind(this, function()
			{
				var file = editorUi.getCurrentFile();
				console.log('editorUi', editorUi, 'file', file);

				if (file != null && file.isRealtime())
				{
					console.log('Checksum ownPages',
						editorUi.getHashValueForPages(
							file.ownPages));
					console.log('Checksum theirPages',
						editorUi.getHashValueForPages(
							file.theirPages));
					console.log('diff ownPages/theirPages',
						editorUi.diffPages(file.ownPages,
							file.theirPages));

					var shadow = file.getShadowPages();
					
					if (shadow != null)
					{
						console.log('Checksum shadowPages',
							editorUi.getHashValueForPages(shadow));
						console.log('diff shadowPages/ownPages',
							editorUi.diffPages(shadow, file.ownPages));
						console.log('diff ownPages/shadowPages',
							editorUi.diffPages(file.ownPages, shadow));
						console.log('diff theirPages/shadowPages',
							editorUi.diffPages(file.theirPages, shadow));
					}

					if (file.sync != null && file.sync.snapshot != null)
					{
						console.log('Checksum snapshot',
							editorUi.getHashValueForPages(
								file.sync.snapshot));
						console.log('diff ownPages/snapshot',
							editorUi.diffPages(file.ownPages,
								file.sync.snapshot));
						console.log('diff theirPages/snapshot',
							editorUi.diffPages(file.theirPages,
								file.sync.snapshot));

						if (editorUi.pages != null)
						{
							console.log('diff snapshot/actualPages',
								editorUi.diffPages(file.sync.snapshot,
									editorUi.pages));
						}
					}

					if (editorUi.pages != null)
					{
						console.log('diff ownPages/actualPages',
							editorUi.diffPages(file.ownPages,
								editorUi.pages));
						console.log('diff theirPages/actualPages',
							editorUi.diffPages(file.theirPages,
								editorUi.pages));
					}
				}

				if (file != null)
				{
					console.log('Shadow pages',
						[editorUi.getXmlForPages(
							file.getShadowPages())]);
				}

				if (editorUi.pages != null)
				{
					console.log('Checksum actualPages',
						editorUi.getHashValueForPages(
							editorUi.pages));
				}
			}));
			
			editorUi.actions.addAction('testFixPages', mxUtils.bind(this, function()
			{
				console.log('editorUi', editorUi);
				var file = editorUi.getCurrentFile();

				if (file != null && file.isRealtime() &&
					file.shadowPages != null)
				{
					console.log('patching actualPages to shadowPages',
						file.patch([editorUi.diffPages(
							file.shadowPages, editorUi.pages)]));
					file.ownPages = editorUi.clonePages(editorUi.pages);
					file.theirPages = editorUi.clonePages(editorUi.pages);
					file.shadowPages = editorUi.clonePages(editorUi.pages);

					if (file.sync != null)
					{
						file.sync.snapshot = editorUi.clonePages(editorUi.pages);
					}
				}
			}));

			editorUi.actions.addAction('testOptimize', mxUtils.bind(this, function()
			{
				graph.model.beginUpdate();
				try
				{
					var all = graph.model.cells;
					var imageCount = 0;
					var images = [];
					var cells = [];

					for (var id in all)
					{
						var cell = all[id];
						var style = graph.getCurrentCellStyle(cell);
						var image = style[mxConstants.STYLE_IMAGE];

						if (image != null && image.substring(0, 5) == 'data:')
						{
							if (images[image] == null)
							{
								images[image] = (images[image] || 0) + 1;
								imageCount++;
							}

							cells.push(cell);
						}
					}

					graph.setCellStyles(mxConstants.STYLE_IMAGE, null, cells);
					console.log('Removed', imageCount, 'image(s) from', cells.length, 'cell(s): ', [cells, images]);
				}
				finally
				{
					graph.model.endUpdate();
				}
			}));
	
			editorUi.actions.addAction('testInspect', mxUtils.bind(this, function()
			{
				console.log(editorUi, graph.getModel());
			}));
			
			editorUi.actions.addAction('testXmlImageExport', mxUtils.bind(this, function()
			{
				var scale = 1;
				var b = 1;
				
				var imgExport = new mxImageExport();
				var bounds = graph.getGraphBounds();
				var vs = graph.view.scale;
				
	        	// New image export
				var xmlDoc = mxUtils.createXmlDocument();
				var root = xmlDoc.createElement('output');
				xmlDoc.appendChild(root);
				
			    // Renders graph. Offset will be multiplied with state's scale when painting state.
				var xmlCanvas = new mxXmlCanvas2D(root);
				xmlCanvas.translate(Math.floor((b / scale - bounds.x) / vs),
					Math.floor((b / scale - bounds.y) / vs));
				xmlCanvas.scale(scale / vs);
				
				var stateCounter = 0;
				
				var canvasSave = xmlCanvas.save;
				xmlCanvas.save = function()
				{
					stateCounter++;
					canvasSave.apply(this, arguments);
				};
				
				var canvasRestore = xmlCanvas.restore;
				xmlCanvas.restore = function()
				{
					stateCounter--;
					canvasRestore.apply(this, arguments);
				};
				
				var exportDrawShape = imgExport.drawShape;
				imgExport.drawShape = function(state)
				{
					mxLog.debug('entering shape', state, stateCounter);
					exportDrawShape.apply(this, arguments);
					mxLog.debug('leaving shape', state, stateCounter);
				};
				
			    imgExport.drawState(graph.getView().getState(graph.model.root), xmlCanvas);
			    
				// Puts request data together
				var w = Math.ceil(bounds.width * scale / vs + 2 * b);
				var h = Math.ceil(bounds.height * scale / vs + 2 * b);
				
				mxLog.show();
				mxLog.debug(mxUtils.getXml(root));
				mxLog.debug('stateCounter', stateCounter);
			}));

			editorUi.actions.addAction('testShowConsole', function()
			{
				if (!mxLog.isVisible())
				{
					mxLog.show();
				}
				else
				{
					mxLog.window.fit();
				}
				
				mxLog.window.div.style.zIndex = mxPopupMenu.prototype.zIndex - 2;
			});
			

			// Adds logging for performance
			var prevRevalidate = null;
			var prevSelectPage = null;
			var prevDiffPages = null;
			var prevPatchPages = null;
			var prevClonePages = null;
			var prevGetFileData = null;
			var prevGetHashValueForPages = null;
			var prevResolveCrossReferences = null;

			editorUi.actions.addAction('testPerformance', mxUtils.bind(this, function()
			{
				if (prevRevalidate != null)
				{
					graph.view.revalidate = prevRevalidate;
					prevRevalidate = null;
				}
				else
				{
					prevRevalidate = graph.view.revalidate;

					graph.view.revalidate = function()
					{
						var t0 = Date.now();
						var result = prevRevalidate.apply(this, arguments);
						EditorUi.debug('[Performance] mxGraphView.revalidate',
							[this], 'time', (Date.now() - t0) + ' ms',
							'args', arguments);
						
						return result;
					};
				}

				if (prevSelectPage != null)
				{
					editorUi.selectPage = prevSelectPage;
					prevSelectPage = null;
				}
				else
				{
					prevSelectPage = editorUi.selectPage;

					editorUi.selectPage = function()
					{
						var t0 = Date.now();
						var result = prevSelectPage.apply(this, arguments);
						EditorUi.debug('[Performance] EditorUi.selectPage',
							[this], 'time', (Date.now() - t0) + ' ms',
							'args', arguments);
						
						return result;
					};
				}

				if (prevDiffPages != null)
				{
					editorUi.diffPages = prevDiffPages;
					prevDiffPages = null;
				}
				else
				{
					prevDiffPages = editorUi.diffPages;

					editorUi.diffPages = function()
					{
						var t0 = Date.now();
						var result = prevDiffPages.apply(this, arguments);
						EditorUi.debug('[Performance] EditorUi.diffPages',
							[this], 'time', (Date.now() - t0) + ' ms',
							'args', arguments);
						
						return result;
					};
				}

				if (prevPatchPages != null)
				{
					editorUi.patchPages = prevPatchPages;
					prevPatchPages = null;
				}
				else
				{
					prevPatchPages = editorUi.patchPages;

					editorUi.patchPages = function()
					{
						var t0 = Date.now();
						var result = prevPatchPages.apply(this, arguments);
						EditorUi.debug('[Performance] EditorUi.patchPages',
							[this], 'time', (Date.now() - t0) + ' ms',
							'args', arguments);
						
						return result;
					};
				};

				if (prevClonePages != null)
				{
					editorUi.clonePages = prevClonePages;
					prevClonePages = null;
				}
				else
				{
					prevClonePages = editorUi.clonePages;

					editorUi.clonePages = function()
					{
						var t0 = Date.now();
						var result = prevClonePages.apply(this, arguments);
						EditorUi.debug('[Performance] EditorUi.clonePages',
							[this], 'time', (Date.now() - t0) + ' ms',
							'args', arguments);
						
						return result;
					};
				};

				if (prevGetHashValueForPages != null)
				{
					editorUi.getHashValueForPages = prevGetHashValueForPages;
					prevGetHashValueForPages = null;
				}
				else
				{
					prevGetHashValueForPages = editorUi.getHashValueForPages;

					editorUi.getHashValueForPages = function()
					{
						var t0 = Date.now();
						var result = prevGetHashValueForPages.apply(this, arguments);
						EditorUi.debug('[Performance] EditorUi.getHashValueForPages',
							[this], 'time', (Date.now() - t0) + ' ms',
							'args', arguments);
						
						return result;
					};
				}

				if (prevResolveCrossReferences != null)
				{
					editorUi.resolveCrossReferences = prevResolveCrossReferences;
					prevResolveCrossReferences = null;
				}
				else
				{
					prevResolveCrossReferences = editorUi.resolveCrossReferences;

					editorUi.resolveCrossReferences = function()
					{
						var t0 = Date.now();
						var result = prevResolveCrossReferences.apply(this, arguments);
						EditorUi.debug('[Performance] EditorUi.resolveCrossReferences',
							[this], 'time', (Date.now() - t0) + ' ms',
							'args', arguments);

						return result;
					};
				}

				if (prevGetFileData != null)
				{
					editorUi.getFileData = prevGetFileData;
					prevGetFileData = null;
				}
				else
				{
					prevGetFileData = editorUi.getFileData;

					editorUi.getFileData = function()
					{
						var t0 = Date.now();
						var result = prevGetFileData.apply(this, arguments);
						EditorUi.debug('[Performance] EditorUi.getFileData',
							[this], 'time', (Date.now() - t0) + ' ms',
							'args', arguments);

						return result;
					};
				}

				EditorUi.debug('[Performance]', (prevRevalidate != null) ? 'Enabled' : 'Disabled');
			}));

			this.put('testDevelop', new Menu(mxUtils.bind(this, function(menu, parent)
			{
				this.addMenuItems(menu, ['createSidebarEntry', 'showBoundingBox', '-',
					'testCheckPages', 'testChecksum', 'testFixPages', '-',
					'testCheckFile', 'testDiff', '-', 'testInspect', 'testOptimize', '-',
					'testXmlImageExport', '-'], parent);

				var item = menu.addItem(mxResources.get('testPerformance'), null, function()
				{
					editorUi.actions.get('testPerformance').funct();
				}, parent);
				
				if (prevRevalidate != null)
				{
					menu.addCheckmark(item, Editor.checkmarkImage);
				}

				this.addMenuItems(menu, ['-', 'testShowConsole'], parent);
			})));
		}
		
		editorUi.actions.put('shapes', new Action('moreShapes' + '...', function(evt)
		{
			// The Browser template of Simple takes the size of New, limited to
			// the window (MoreShapesDialog.getSize)
			if (mxClient.IS_CHROMEAPP || !editorUi.isOffline())
			{
				var dlg = new MoreShapesDialog(editorUi, true);
				var size = MoreShapesDialog.getSize(dlg, 680, (isLocalStorage) ?
					((mxClient.IS_IOS) ? 500 : 480) : 460);
				editorUi.showDialog(dlg.container, size.width, size.height, true, true);
			}
			else
			{
				var dlg = new MoreShapesDialog(editorUi, false);
				var size = MoreShapesDialog.getSize(dlg, 360, (isLocalStorage) ?
					((mxClient.IS_IOS) ? 300 : 280) : 260);
				editorUi.showDialog(dlg.container, size.width, size.height, true, true);
			}
		}));

		editorUi.actions.put('createShape', new Action('customShape...', function(evt)
		{
			if (graph.isEnabled())
			{
				var cell = new mxCell('', new mxGeometry(0, 0, 120, 120),
					editorUi.defaultCustomShapeStyle);
				cell.vertex = true;
				
				var dlg = new EditShapeDialog(editorUi, cell, mxResources.get('editShape'));

				// The dialog has its size (EditShapeDialog.install)
				editorUi.showDialog(dlg.container, dlg.width, dlg.height, true, false,
					null, null, null, dlg.minSize, null, 'createShape');
				dlg.init();
			}
		})).isEnabled = isGraphEnabled;

		this.addEmbedAppActions();

		if (!editorUi.isOffline())
		{
			if (urlParams['embed'] != '1')
			{
				editorUi.actions.put('embedNotion', new Action('notion' + '...', function()
				{
					var footer = document.createElement('div');
					footer.style.position = 'absolute';
					footer.style.bottom = '12px';
					footer.style.textAlign = 'center';
					footer.style.width = '100%';
					footer.style.left = '0px';
					var link = document.createElement('a');
					link.setAttribute('href', 'javascript:void(0);');
					link.setAttribute('target', '_blank');
					link.style.cursor = 'pointer';
					mxUtils.write(link, mxResources.get('getNotionChromeExtension'));
					footer.appendChild(link);
					
					mxUtils.setPrefixedStyle(link.style, 'transition', 'all 1s ease');
					mxUtils.setOpacity(link, 0);

					window.setTimeout(function()
					{
						mxUtils.setOpacity(link, 100);
					}, 300);
					
					mxEvent.addListener(link, 'click', function(evt)
					{
						editorUi.openLink('https://chrome.google.com/webstore/detail/drawio-for-notion/plhaalebpkihaccllnkdaokdoeaokmle');
						mxEvent.consume(evt);
					});
					
					editorUi.getPublicUrl(editorUi.getCurrentFile(), function(publicUrl)
					{
						editorUi.showPublishLinkDialog(mxResources.get('notion'), null, null, true,
							'https://www.drawio.com/blog/drawio-notion', footer, publicUrl, editorUi.getCurrentFile(),
							function(linkTarget, linkColor, currentPage, lightbox, editLink, layers, width, height,
								tags, link, transparent, darkMode, allPages, useTagSettings, linkIcons, tooltipIcons)
							{
								var params = ['border=0'];

								if (tags)
								{
									var hiddenTagsMap = useTagSettings ? editorUi.getHiddenTagsMap() : null;
									params.push('tags=' + encodeURIComponent(
										JSON.stringify(hiddenTagsMap || {})));
								}

								var dlg = new EmbedDialog(editorUi, editorUi.createLink(linkTarget, linkColor,
									allPages, lightbox, editLink, layers, (link == 'public') ? publicUrl : null,
									link == 'copy', params, null, currentPage, null, darkMode, linkIcons, tooltipIcons));
								editorUi.showDialog(dlg.container, 450, 270, true, true, null, false, null, new mxRectangle(0, 0, 400, 250));
								dlg.init();
							}, null, true);
					});
				}));
			}

			editorUi.actions.put('embedHtml', new Action('html' + '...', function()
			{
				editorUi.getPublicUrl(editorUi.getCurrentFile(), function(url)
				{
					editorUi.showHtmlDialog(mxResources.get('create'), 'https://www.drawio.com/docs/manual/export/embed-html/',
						url, function(publicUrl, zoomEnabled, initialZoom, linkTarget, linkColor, fit, allPages, layers, tags,
							lightbox, editLink, theme, useTagSettings, linkIcons, tooltipIcons)
					{
						editorUi.createHtml(publicUrl, zoomEnabled, initialZoom, linkTarget, linkColor, fit, allPages,
							layers, tags, lightbox, editLink, mxUtils.bind(this, function(html, scriptTag)
							{
								// Comment is workaround for file data check in checkFileContent for Electron
								editorUi.saveData('embed.html', 'html', '<!-- ' + editorUi.editor.appName + ' diagram -->\n' +
									html + '\n' + scriptTag + '\n', 'text/html');
							}), theme, useTagSettings, linkIcons, tooltipIcons);
					});
				});
			}));

			editorUi.actions.put('liveImage', new Action('Live image...', function()
			{
				var current = editorUi.getCurrentFile();
				
				if (current != null)
				{
					editorUi.getPublicUrl(current, function(url)
					{
						if (url != null)
						{
							var dlg = new EmbedDialog(editorUi, '<img src="' + EditorUi.encodeAttributeUrl(
								(current.constructor != DriveFile) ? url : 'https://drive.google.com/uc?id=' +
								current.getId()) + '" alt="' + mxUtils.htmlEntities(
								editorUi.getEmbedImageAlt(true)) + '"/>');
							editorUi.showDialog(dlg.container, 450, 270, true, true, null, false, null, new mxRectangle(0, 0, 400, 250));
							dlg.init();
						}
						else
						{
							editorUi.handleError({message: mxResources.get('invalidPublicUrl')});
						}
					});
				}
			}));
			
			editorUi.actions.put('embedImage', new Action('image' + '...', function()
			{
				editorUi.showEmbedImageDialog(function(fit, shadow, retina, lightbox, editLink, layers, linkIcons, tooltipIcons)
				{
					if (editorUi.spinner.spin(document.body, mxResources.get('loading')))
					{
						editorUi.createEmbedImage(fit, shadow, retina, lightbox, editLink, layers, linkIcons, tooltipIcons, function(result)
						{
							editorUi.spinner.stop();
							editorUi.saveData('embed.html', 'html', result, 'text/html');
						}, function(err)
						{
							editorUi.spinner.stop();
							editorUi.handleError(err);
						});
					}
				}, mxResources.get('image'), mxResources.get('retina'), editorUi.editor.isExportToCanvas(),
					'https://www.drawio.com/docs/manual/export/embed-diagram/');
			}));

			editorUi.actions.put('embedSvg', new Action('formatSvg' + '...', function()
			{
				editorUi.showEmbedImageDialog(function(fit, shadow, image, lightbox, editLink, layers, linkIcons, tooltipIcons, theme, allPages)
				{
					if (editorUi.spinner.spin(document.body, mxResources.get('loading')))
					{
						editorUi.createEmbedSvg(fit, shadow, image, lightbox, editLink, layers, linkIcons, tooltipIcons, theme, allPages, function(result)
						{
							editorUi.spinner.stop();
							editorUi.saveData('embed.html', 'html', result, 'text/html');
						}, function(err)
						{
							editorUi.spinner.stop();
							editorUi.handleError(err);
						});
					}
				}, mxResources.get('formatSvg'), mxResources.get('image'),
					true, 'https://www.drawio.com/docs/manual/export/embed-svg/', true, true);
			}));
			
			editorUi.actions.put('embedIframe', new Action('iframe' + '...', function()
			{
				editorUi.getPublicUrl(editorUi.getCurrentFile(), function(publicUrl)
				{
					var bounds = graph.getGraphBounds();
					
					editorUi.showPublishLinkDialog(mxResources.get('iframe'), '100%',
						Math.ceil(Math.max(100, bounds.height / graph.view.scale)) + 2, null, null, null,
						publicUrl, editorUi.getCurrentFile(), function(linkTarget, linkColor,
							currentPage, lightbox, editLink, layers, width, height, tags, link,
							transparent, darkMode, allPages, useTagSettings, linkIcons, tooltipIcons)
						{
							var params = [];

							if (tags)
							{
								var hiddenTagsMap = useTagSettings ? editorUi.getHiddenTagsMap() : null;
								params.push('tags=' + encodeURIComponent(
									JSON.stringify(hiddenTagsMap || {})));
							}

							var dlg = new EmbedDialog(editorUi, '<iframe frameborder="0" style="width:' +
								mxUtils.htmlEntities(width) + ';height:' + mxUtils.htmlEntities(height) +
								';" src="' + EditorUi.encodeAttributeUrl(editorUi.createLink(linkTarget, linkColor,
								allPages, lightbox, editLink, layers, (link == 'public') ? publicUrl : null,
								link == 'copy', params, null, currentPage, transparent, darkMode, linkIcons,
								tooltipIcons)) + '"' + ((transparent) ? ' allowtransparency="true"' : '') + '></iframe>');
							editorUi.showDialog(dlg.container, 450, 270, true, true, null, false, null, new mxRectangle(0, 0, 400, 250));
							dlg.init();
						}, true, true);
				});
			}));
		}

		editorUi.actions.put('publishLink', new Action('link' + '...', function()
		{
			editorUi.getPublicUrl(editorUi.getCurrentFile(), function(publicUrl)
			{
				editorUi.showPublishLinkDialog(null, null, null, null, null, null, publicUrl, editorUi.getCurrentFile(),
					function(linkTarget, linkColor, currentPage, lightbox, editLink, layers, width, height,
						tags, link, transparent, darkMode, allPages, useTagSettings, linkIcons, tooltipIcons,
						viewerUi)
					{
						var params = [];

						if (lightbox && tags)
						{
							var hiddenTagsMap = useTagSettings ? editorUi.getHiddenTagsMap() : null;
							params.push('tags=' + encodeURIComponent(
								JSON.stringify(hiddenTagsMap || {})));
						}

						// The link has the layout of the form of Publish › Link
						var dlg = new EmbedDialog(editorUi, editorUi.createLink(linkTarget, linkColor,
							allPages, lightbox, editLink, layers, (link == 'public') ? publicUrl : null,
							link == 'copy', params, null, currentPage, null, darkMode, linkIcons, tooltipIcons,
							viewerUi), null, null, null, null, null, null, null, null, 'publishLinkDialog');
						editorUi.showDialog(dlg.container, 450, 270, true, true, null, false, null, new mxRectangle(0, 0, 400, 250));
						dlg.init();
					}, null, true, null, true);
			});
		}, null, null, null, !editorUi.isOffline()));

		// Adds plugins menu item only if localStorage is available for storing the plugins
		if (isLocalStorage || mxClient.IS_CHROMEAPP)
		{
			var action = editorUi.actions.addAction('scratchpad', function()
			{
				editorUi.toggleScratchpad();
			});
			
			action.setToggleAction(true);
			action.setSelectedCallback(function()
			{
				return editorUi.scratchpad != null;
			});
			
			if (urlParams['plugins'] != '0')
			{
				editorUi.actions.addAction('plugins...', function()
				{
					editorUi.showDialog(new PluginsDialog(editorUi).container, 380, null, true, false);
				});
			}
		}

		if (window.matchMedia && document.getElementById('high-contrast-stylesheet') != null)
		{
			var action = editorUi.actions.addAction('highContrast', function()
			{
				editorUi.setAndPersistHighContrast(!editorUi.isHighContrast());
			});
			
			action.setToggleAction(true);
			action.setSelectedCallback(function()
			{
				return editorUi.isHighContrast();
			});
		}

		var action = editorUi.actions.addAction('search', function()
		{
			if (editorUi.sidebar != null)
			{
				var visible = editorUi.sidebar.isEntryVisible('search');
				editorUi.sidebar.showPalette('search', !visible);
				
				if (Editor.isSettingsEnabled())
				{
					mxSettings.settings.search = !visible;
					mxSettings.save();
				}
			}
		});
		
		action.label = mxResources.get('searchShapes');
		action.setToggleAction(true);
		action.setSelectedCallback(function() { return editorUi.sidebar != null &&
			editorUi.sidebar.isEntryVisible('search'); });

		// The library of the shapes of the page in the sidebar (UsedShapes.js),
		// disabled in themes without it (Fusion has its own), also in the omnibox
		if (editorUi.setUsedShapesOn != null)
		{
			action = editorUi.actions.addAction('inThisDiagram', function()
			{
				if (editorUi.sidebar != null && editorUi.isUsedShapesEnabled())
				{
					editorUi.setUsedShapesOn(!editorUi.sidebar.isEntryVisible(EditorUi.usedShapesId));
				}
			});

			action.isEnabled = function()
			{
				return Action.prototype.isEnabled.apply(this, arguments) &&
					editorUi.isUsedShapesEnabled();
			};

			action.setToggleAction(true);
			action.setSelectedCallback(function() { return editorUi.sidebar != null &&
				editorUi.sidebar.isEntryVisible(EditorUi.usedShapesId); });
		}

		editorUi.actions.get('clearDefaultStyle').funct = function(exit)
		{
			if (graph.isEnabled())
			{
				// Drop the persisted current edge style so the reset is permanent
				// (otherwise updateDefaultStyles would restore it on the next reload).
				if (typeof mxSettings !== 'undefined' && mxSettings.setCurrentEdgeStyle != null &&
					mxSettings.settings != null)
				{
					mxSettings.setCurrentEdgeStyle(null);
				}

				editorUi.clearDefaultStyle();

				if (Editor.sketchMode)
				{
					editorUi.setSketchMode(false);
				}
			}
		};
		
		if (urlParams['embed'] == '1')
		{
			editorUi.actions.get('saveAs').setEnabled(false);
			
			editorUi.actions.get('save').funct = function(exit)
			{
				if (graph.isEditing())
				{
					graph.stopEditing();
				}
				
				var data = (urlParams['pages'] != '0' || (editorUi.pages != null && editorUi.pages.length > 1)) ?
					editorUi.getFileData(true) : mxUtils.getXml(editorUi.editor.getGraphXml());
				
				if (urlParams['proto'] == 'json')
				{
					var msg = editorUi.createLoadMessage('save');
					msg.xml = data;
					
					if (exit === true && (urlParams['saveAndExit'] == '1' ||
						urlParams['publishClose'] == '1'))
					{
						msg.exit = true;
					}
					
					data = JSON.stringify(msg);
				}
				
				var parent = window.opener || window.parent;
				parent.postMessage(data, '*');
				
				if (urlParams['modified'] != '0' && urlParams['keepmodified'] != '1')
				{
					editorUi.editor.modified = false;
					editorUi.clearStatus();
				}
				
				//Add support to saving files if embedded mode is running with files
				var file = editorUi.getCurrentFile();
				
				if (file != null && file.constructor != EmbedFile &&
					(file.constructor != LocalFile || file.mode != null))
				{
					editorUi.saveFile();
				}
			};
	
			var saveAndExitAction = editorUi.actions.addAction('saveAndExit', function()
			{
				if (urlParams['toSvg'] == '1')
				{
					editorUi.sendEmbeddedSvgExport();
				}
				else
				{
					editorUi.actions.get('save').funct(true);
				}
			}, null, null, Editor.ctrlKey + '+S');
			
			saveAndExitAction.label = urlParams['publishClose'] == '1' ?
				mxResources.get('publish') : mxResources.get('saveAndExit');
			
			editorUi.actions.addAction('exit', function()
			{
				if (urlParams['embedInline'] == '1')
				{
					editorUi.sendEmbeddedSvgExport();
				}
				else
				{
					var fn = function()
					{
						editorUi.editor.modified = false;
						var msg = (urlParams['proto'] == 'json') ? JSON.stringify({event: 'exit',
							modified: editorUi.editor.modified}) : '';
						var parent = window.opener || window.parent;
						parent.postMessage(msg, '*');
					}
					
					if (!editorUi.editor.modified)
					{
						fn();
					}
					else
					{
						editorUi.confirm(mxResources.get('allChangesLost'), null, fn,
							mxResources.get('cancel'), mxResources.get('discardChanges'));
					}
				}
			}, null, null, (urlParams['embedInline'] == '1') ? 'Escape' : null);
		}
		
		this.put('exportAs', new Menu(mxUtils.bind(this, function(menu, parent)
		{
			if (editorUi.editor.isExportToCanvas())
			{
				this.addMenuItems(menu, ['exportPng'], parent);
				
				if (Editor.jpgSupported)
				{
					this.addMenuItems(menu, ['exportJpg'], parent);
				}

				if (Editor.webpSupported)
				{
					this.addMenuItems(menu, ['exportWebp'], parent);
				}
			}
			
			// Disabled for standalone mode in iOS because new tab cannot be closed
			else if (editorUi.isRemoteExportEnabled() && (!mxClient.IS_IOS || !navigator.standalone))
			{
				this.addMenuItems(menu, ['exportPng', 'exportJpg'], parent);
			}

			if (editorUi.editor.isExportToCanvas())
			{
				this.addMenuItems(menu, ['exportAnimatedGif'], parent);
			}

			this.addMenuItems(menu, ['exportSvg', '-'], parent);
			
			// Redirects export to PDF to print if no export service is available
			if (editorUi.isPrintPdfExport())
			{
				this.addMenuItems(menu, ['exportPdf'], parent);
			}
			// Disabled for standalone mode in iOS because new tab cannot be closed
			else if (!mxClient.IS_IOS || !navigator.standalone)
			{
				this.addMenuItems(menu, ['exportPdf'], parent);
			}

			if (editorUi.vsdxExportEnabled() &&
				(typeof(VsdxExport) !== 'undefined' || !editorUi.isOffline()))
			{
				// The trigger makes VSDX of one page, which has no dialog, open
				// the Export dialog with VSDX while it is on, like the other
				// formats (see installExportDialogActions in PreviewDialog.js)
				this.addMenuItems(menu, ['exportVsdx'], parent, 'exportAs');
			}

			var exportItems = ['-', 'exportHtml', 'exportXml'];

			if (Editor.enableExportUrl)
			{
				exportItems.push('exportUrl');
			}

			exportItems.push('exportJson');

			this.addMenuItems(menu, exportItems, parent);

			if (!mxClient.IS_CHROMEAPP && !EditorUi.isElectronApp &&
				Editor.currentTheme == 'min' && !editorUi.isOffline())
			{
				menu.addSeparator(parent);
				this.addMenuItems(menu, ['publishLink'], parent);
			}

			if (editorUi.mode != App.MODE_ATLAS && urlParams['extAuth'] != '1' &&
				(Editor.currentTheme == 'simple' || Editor.currentTheme == 'sketch' ||
				Editor.currentTheme == 'min') && !editorUi.isOffline())
			{
				menu.addSeparator(parent);
				editorUi.menus.addSubmenu('embed', menu, parent);
			}
		})));

		this.put('importFrom', new Menu(mxUtils.bind(this, function(menu, parent)
		{
			var doImportFile = mxUtils.bind(this, function(data, mime, filename)
			{
				// Gets insert location
				var view = graph.view;
				var bds = graph.getGraphBounds();
				var x = graph.snap(Math.ceil(Math.max(0, bds.x / view.scale - view.translate.x) + 4 * graph.gridSize));
				var y = graph.snap(Math.ceil(Math.max(0, (bds.y + bds.height) / view.scale - view.translate.y) + 4 * graph.gridSize));

				if (data.substring(0, 11) == 'data:image/')
				{
					editorUi.loadImage(data, mxUtils.bind(this, function(img)
	    			{
			    		var resizeImages = true;
			    		
			    		var doInsert = mxUtils.bind(this, function()
			    		{
		    				editorUi.resizeImage(img, data, mxUtils.bind(this, function(data2, w2, h2)
	    	    			{
	    		    			var s = (resizeImages) ? Math.min(1, Math.min(editorUi.maxImageSize / w2, editorUi.maxImageSize / h2)) : 1;
	
    							editorUi.importFile(data, mime, x, y, Math.round(w2 * s), Math.round(h2 * s), filename, function(cells)
    							{
    								editorUi.spinner.stop();
    								graph.setSelectionCells(cells);
    								graph.scrollCellToVisible(graph.getSelectionCell());
    							});
	    	    			}), resizeImages);
			    		});
			    		
			    		if (data.length > editorUi.resampleThreshold)
			    		{
			    			editorUi.confirmImageResize(function(doResize)
	    					{
	    						resizeImages = doResize;
	    						doInsert();
	    					});
			    		}
			    		else
		    			{
			    			doInsert();
		    			}
	    			}), mxUtils.bind(this, function()
	    			{
	    				editorUi.handleError({message: mxResources.get('cannotOpenFile')});
	    			}));
				}
				else
				{
					editorUi.importFile(data, mime, x, y, 0, 0, filename, function(cells)
					{
						editorUi.spinner.stop();
						graph.setSelectionCells(cells);
						graph.scrollCellToVisible(graph.getSelectionCell());
					});
				}
			});
			
			var getMimeType = mxUtils.bind(this, function(filename)
			{
				var mime = 'text/xml';
				
				if (/\.png$/i.test(filename))
				{
					mime = 'image/png';
				}
				else if (/\.jpe?g$/i.test(filename))
				{
					mime = 'image/jpg';
				}
				else if (/\.gif$/i.test(filename))
				{
					mime = 'image/gif';
				}
				else if (/\.pdf$/i.test(filename))
				{
					mime = 'application/pdf';
				}
				
				return mime;
			});
			
			function pickFileFromService(service)
			{
				// Drive requires special arguments for libraries and bypassing realtime
				service.pickFile(function(id)
				{
					if (editorUi.spinner.spin(document.body, mxResources.get('loading')))
					{
						// NOTE The third argument in getFile says denyConvert to match
						// the existing signature in the original DriveClient which has
						// as slightly different semantic, but works the same way.
						service.getFile(id, function(file)
						{
							var mime = (file.getData().substring(0, 11) == 'data:image/') ? getMimeType(file.getTitle()) : 'text/xml';
							
							// Imports SVG as images
							if (/\.svg$/i.test(file.getTitle()) && !editorUi.editor.isDataSvg(file.getData()))
							{
								file.setData(Editor.createSvgDataUri(file.getData()));
								mime = 'image/svg+xml';
							}
							
							doImportFile(file.getData(), mime, file.getTitle());
						},
						function(resp)
						{
							editorUi.handleError(resp, (resp != null) ? mxResources.get('errorLoadingFile') : null);
						}, service == editorUi.drive);
					}
				}, true);
			};
		
			if (typeof(google) != 'undefined' && typeof(google.picker) != 'undefined')
			{
				if (editorUi.drive != null)
				{
					// Requires special arguments for libraries and realtime
					menu.addItem(mxResources.get('googleDrive') + '...', null, function()
					{
						pickFileFromService(editorUi.drive);
					}, parent);
				}
				else if (editorUi.isModeEnabled(App.MODE_GOOGLE))
				{
					menu.addItem(mxResources.get('googleDrive') + ' (' + mxResources.get('loading') + '...)', null, function()
					{
						// do nothing
					}, parent, null, false);
				}
			}

			if (editorUi.isModeReady(App.MODE_ONEDRIVE))
			{
				menu.addItem(mxResources.get('oneDrive') + '...', null, function()
				{
					pickFileFromService(editorUi.oneDrive);
				}, parent);
			}
			else if (editorUi.isModeEnabled(App.MODE_ONEDRIVE))
			{
				menu.addItem(mxResources.get('oneDrive') + ' (' + mxResources.get('loading') + '...)', null, function()
				{
					// do nothing
				}, parent, null, false);
			}

			menu.addSeparator(parent);
			
			if (editorUi.isModeReady(App.MODE_GITHUB))
			{
				menu.addItem(mxResources.get('github') + '...', null, function()
				{
					pickFileFromService(editorUi.gitHub);
				}, parent);
			}
			
			if (editorUi.isModeReady(App.MODE_GITLAB))
			{
				menu.addItem(mxResources.get('gitlab') + '...', null, function()
				{
					pickFileFromService(editorUi.gitLab);
				}, parent);
			}

			if (editorUi.isModeReady(App.MODE_TRELLO))
			{
				menu.addItem(mxResources.get('trello') + '...', null, function()
				{
					pickFileFromService(editorUi.trello);
				}, parent);
			}
			else if (editorUi.isModeEnabled(App.MODE_TRELLO))
			{
				menu.addItem(mxResources.get('trello') + ' (' + mxResources.get('loading') + '...)', null, function()
				{
					// do nothing
				}, parent, null, false);
			}
			
			menu.addSeparator(parent);

			if (isLocalStorage && urlParams['browser'] != '0')
			{
				menu.addItem(mxResources.get('browser') + '...', null, function()
				{
					editorUi.importLocalFile(false);
				}, parent);
			}

			if (urlParams['noDevice'] != '1')
			{
				menu.addItem(mxResources.get('device') + '...', null, function()
				{
					editorUi.importLocalFile(true);
				}, parent);
			}
			
			if (!editorUi.isOffline())
			{
				menu.addSeparator(parent);
				
				menu.addItem(mxResources.get('url') + '...', null, function()
				{
					var dlg = new FilenameDialog(editorUi, '', mxResources.get('import'), function(fileUrl)
					{
						if (fileUrl != null && fileUrl.length > 0 && editorUi.spinner.spin(document.body, mxResources.get('loading')))
						{
							var mime = (/(\.png)($|\?)/i.test(fileUrl)) ? 'image/png' : 'text/xml';
							
							// Uses proxy to avoid CORS issues
							editorUi.editor.loadUrl(PROXY_URL + '?url=' + encodeURIComponent(fileUrl), function(data)
							{
								doImportFile(data, mime, fileUrl);
							},
							function ()
							{
								editorUi.spinner.stop();
								editorUi.handleError(null, mxResources.get('errorLoadingFile'));
							}, mime == 'image/png');
						}
					}, mxResources.get('url'));
					editorUi.showDialog(dlg.container, 300, 80, true, true);
					dlg.init();
				}, parent);
			}
		}))).isEnabled = isGraphEnabled;

		this.put('dynamicAppearance', new Menu(mxUtils.bind(this, function(menu, parent)
		{
			var iw = window.innerWidth || document.documentElement.clientWidth || document.body.clientWidth;

			if (Editor.currentTheme == 'simple')
			{
				// The toolbar hides these buttons at these widths plus the
				// width of the buttons of embeds and of the bell of new
				// notifications (not insert), the zoom, pages and insert
				// later where the label of File needs more room
				// (getSimpleFileShift), share plus the icon of File and its
				// shift (see getSimpleToolbarOffset in SimpleClassic.js)
				// ViewZoom: <750
				// Pages: <480 (only without the tabs of the pages, which
				// have its menu, see isSimplePagesButtonVisible)
				// Share: <=360
				// Insert: <=320
				var eo = 0;
				var off = 0;
				var po = 0;
				var io = 0;
				var ts = 0;

				if (typeof editorUi.getSimpleToolbarOffset === 'function')
				{
					var fo = editorUi.getSimpleFileExtraWidth();
					eo = editorUi.getSimpleToolbarOffset(false);
					off = editorUi.getSimpleToolbarOffset(true);
					po = editorUi.getSimpleFileShift('pages', fo);
					io = editorUi.getSimpleFileShift('insert', fo);
					ts = editorUi.getSimpleFileShift('tools', fo);
				}

				if (iw < 750 + eo + ts)
				{
					this.addSubmenu('viewZoom', menu, parent, mxResources.get('zoom'));
				}

				if (iw < 480 + eo + po && editorUi.isPageMenuVisible() &&
					(typeof editorUi.isSimplePagesButtonVisible !== 'function' ||
					editorUi.isSimplePagesButtonVisible()))
				{
					this.addSubmenu('pages', menu, parent);
				}

				if (iw <= 320 + io)
				{
					this.addSubmenu('insert', menu, parent);
				}

				if (iw <= 360 + off && urlParams['embed'] != '1' &&
					editorUi.getServiceName() == 'draw.io')
				{
					this.addSubmenu('share', menu, parent);
				}
			}
		})));
		
		this.put('appearance', new Menu(mxUtils.bind(this, function(menu, parent)
		{
			if (editorUi.isAutoDarkModeSupported())
			{
				var item = editorUi.menus.addMenuItem(menu, 'autoMode', parent);

				if (item != null)
				{
					item.setAttribute('title', mxResources.get('automatic') +
						' (' + mxResources.get(Editor.isDarkMode() ?
							'dark' : 'light') + ')');
				}
			}

			this.addMenuItems(menu, ['lightMode', 'darkMode', '-'], parent);
			var item = editorUi.menus.addMenuItem(menu, 'highContrast', parent);

			if (!editorUi.isOffline() || mxClient.IS_CHROMEAPP || EditorUi.isElectronApp)
			{
				editorUi.menus.addLinkToItem(item, 'https://github.com/jgraph/drawio/issues/4296');
			}
		})));

		editorUi.actions.addAction('addToScratchpad', function(evt)
		{
			if (!graph.isSelectionEmpty() && editorUi.addSelectionToScratchpad != null)
			{
				editorUi.addSelectionToScratchpad(evt);
			}
		});

		editorUi.actions.addAction('accounts...', function()
		{
			editorUi.toggleUserPanel();
			editorUi.userPanel.style.right = '10px';
			editorUi.userPanel.style.top = '10px';
		});

		this.put('theme', new Menu(mxUtils.bind(this, function(menu, parent)
		{
			var theme = (urlParams['sketch'] == '1') ? 'sketch' : mxSettings.getUi();

			// The theme Fusion shows as chosen while it is shown, a stored Fusion
			// that opened the previous look of Simple as Simple (FusionTheme.js)
			if (urlParams['sketch'] != '1' && typeof Editor.getThemeMenuValue === 'function')
			{
				theme = Editor.getThemeMenuValue(theme);
			}
			
			var autoItem = menu.addItem(mxResources.get('automatic'), null, function()
			{
				editorUi.setCurrentTheme('');
			}, parent);
			
			var item = menu.addItem(mxResources.get('classic'), null, function()
			{
				editorUi.setCurrentTheme('kennedy');
			}, parent);

			var themeFound = false;

			if (theme == 'kennedy' || theme == 'dark')
			{
				menu.addCheckmark(item, Editor.checkmarkImage);
				themeFound = true;
			}

			for (var i = 0; i < Editor.themes.length; i++)
			{
				(mxUtils.bind(this, function(key)
				{
					item = menu.addItem(mxResources.get((key == 'min') ?
						'minimal' : key), null, function()
					{
						editorUi.setCurrentTheme(key);
					}, parent);

					if (theme == key)
					{
						menu.addCheckmark(item, Editor.checkmarkImage);
						themeFound = true;
					}
					
					if (key == 'simple')
					{
						// The theme Fusion (formerly Simple Modern, see FusionTheme.js),
						// listed where it is offered (app.diagrams.net, preprod.diagrams.net,
						// the previews of drawio-dev and a desktop app that ships all of the theme, see
						// Editor.fusionThemeOffered), with test=1 and in its sessions
						if (typeof Editor.isModernThemeListed === 'function' &&
							Editor.isModernThemeListed(theme))
						{
							item = menu.addItem(Editor.getFusionThemeTitle(), null, function()
							{
								editorUi.setCurrentTheme('fusion');
							}, parent);

							if (Editor.isFusionTheme(theme))
							{
								menu.addCheckmark(item, Editor.checkmarkImage);
								themeFound = true;
							}
						}

						menu.addSeparator(parent);
					}
				})(Editor.themes[i]));
			}
			
			if (!themeFound)
			{
				menu.addCheckmark(autoItem, Editor.checkmarkImage);
			}
		})));

		var renameAction = this.editorUi.actions.addAction('rename...', mxUtils.bind(this, function()
		{
			var file = this.editorUi.getCurrentFile();
			
			if (file != null)
			{
				if (file.constructor == LocalFile && file.fileHandle != null &&
					typeof window.showSaveFilePicker === 'function')
				{
					editorUi.showSaveFilePicker(mxUtils.bind(editorUi, function(fileHandle, desc)
					{
						file.invalidFileHandle = null;
						file.fileHandle = fileHandle;
						file.title = desc.name;
						file.desc = desc;
						editorUi.save(desc.name);
					}), null, editorUi.createFileSystemOptions(file.getTitle()));
				}
				else
				{
					var filename = (file.getTitle() != null) ? file.getTitle() : this.editorUi.defaultFilename;
					
					// Marks the prompt as Rename of the file, so it says what it renames
					// and where the file is saved (EditorUi.withRenameFile in MessageTemplate.js)
					var dlg = editorUi.withRenameFile(file, mxUtils.bind(this, function()
					{
						return new FilenameDialog(this.editorUi, filename, mxResources.get('rename'), mxUtils.bind(this, function(title)
						{
							if (title != null && title.length > 0 && file != null && title != file.getTitle() &&
								this.editorUi.spinner.spin(document.body, mxResources.get('renaming')))
							{
								// Delete old file, save new file in dropbox if autosize is enabled
								file.rename(title, mxUtils.bind(this, function(resp)
								{
									this.editorUi.spinner.stop();
								}),
								mxUtils.bind(this, function(resp)
								{
									this.editorUi.handleError(resp, (resp != null) ? mxResources.get('errorRenamingFile') : null);
								}));
							}
						}), (file.constructor == DriveFile || file.constructor == StorageFile) ?
							mxResources.get('diagramName') : null, function(name)
						{
							if (name != null && name.length > 0)
							{
								return true;
							}
						
							editorUi.showError(mxResources.get('error'), mxResources.get('invalidName'), mxResources.get('ok'));
						
							return false;
						}, null, FilenameDialog.filenameHelpLink, null, null, editorUi.editor.fileExtensions);
					}));
					this.editorUi.showDialog(dlg.container, 340, 100, true, true);
					dlg.init();
				}
			}
		}));
		
		renameAction.isEnabled = function()
		{
			return this.enabled && isGraphEnabled.apply(this, arguments);
		}
		
		renameAction.visible = urlParams['embed'] != '1';
		
		editorUi.actions.addAction('makeCopy...', mxUtils.bind(this, function()
		{
			var file = editorUi.getCurrentFile();
			
			if (file != null)
			{
				var title = editorUi.getCopyFilename(file);

				if (file.constructor == DriveFile)
				{
					var dlg = new SaveDialog(editorUi, title, mxUtils.bind(this, function(input, mode, folderId)
					{
						editorUi.hideDialog();

						file.copyFile(mxUtils.bind(this, function(resp)
						{
							file.move(folderId, mxUtils.bind(this, function(resp)
							{
								editorUi.spinner.stop();
							}), mxUtils.bind(this, function(resp)
							{
								editorUi.handleError(resp);
							}));
						}), mxUtils.bind(this, function(resp)
						{
							editorUi.handleError(resp);
						}), input.value);
					}), null, null, null, null, null, null, [App.MODE_GOOGLE], mxResources.get('ok'));
					
					editorUi.showDialog(dlg.container, 420, 162, true, false, mxUtils.bind(this, function()
					{
						editorUi.hideDialog();
					}));

					dlg.init();
				}
				else
				{
					// Creates a copy with no predefined storage
					editorUi.editor.editAsNew(this.editorUi.getFileData(true), title);
				}
			}
		}));

		// Dynamic title implemented below
		var openFolderAction = new Action('openFolder', function(evt, trigger)
		{
			var file = editorUi.getCurrentFile();

			if (file != null)
			{
				editorUi.openLink(file.getFolderUrl());
			}
		});

		openFolderAction.getTitle = function()
		{
			return mxResources.get('openFolder') + '...';
		};

		editorUi.actions.put('openFolder', openFolderAction);
		
		editorUi.actions.addAction('openFile...', mxUtils.bind(this, function()
		{
			var file = editorUi.getCurrentFile();

			if (file != null)
			{
				editorUi.openLink(file.getFileUrl());
			}
		}));
		
		editorUi.actions.addAction('moveToFolder...', mxUtils.bind(this, function()
		{
			var file = editorUi.getCurrentFile();
			
			if (file.getMode() == App.MODE_GOOGLE || file.getMode() == App.MODE_ONEDRIVE)
			{
				var dlg = new SaveDialog(editorUi, '', mxUtils.bind(this, function(input, mode, folderId)
				{
					editorUi.hideDialog();

					if (editorUi.spinner.spin(document.body, mxResources.get('moving')))
	            	{
	            	    file.move(folderId, mxUtils.bind(this, function(resp)
	            		{
	            	    	editorUi.spinner.stop();
	        			}), mxUtils.bind(this, function(resp)
	        			{
	        				editorUi.handleError(resp);
	        			}));
	            	}
				}), null, null, null, null, null, file.getMode());

				editorUi.showDialog(dlg.container, 420, 82, true, false, mxUtils.bind(this, function()
				{
					editorUi.hideDialog();
				}));
				
				dlg.init();
			}
		}));
		
		this.put('publish', new Menu(mxUtils.bind(this, function(menu, parent)
		{
			this.addMenuItems(menu, ['publishLink', 'presentationMode', 'exploreMode'], parent);
		})));

		editorUi.actions.put('presentationMode', new Action('presentationMode' + '...', function()
		{
			// Opening presentation mode is own input and ends the follow of a
			// presenter, unless the follow opens it (see applySharedViewMode)
			if (!editorUi.openingSharedView)
			{
				editorUi.stopFollowing();
			}

			var dark = Editor.isDarkMode();

			// Contains the presentation, which is shown with a zoom from the
			// selected cell, or the center of the editor, after it was loaded and
			// fitted. The labels are measured in the invisible frame.
			var frame = document.createElement('div');
			frame.style.cssText = 'position:fixed;inset:0;z-index:999;opacity:0';
			frame.setAttribute('role', 'dialog');
			frame.setAttribute('aria-modal', 'true');
			frame.setAttribute('aria-label', mxResources.get('presentationMode'));

			// Gets the focus back after closing
			var previousFocus = document.activeElement;

			var getOrigin = function()
			{
				var eg = editorUi.editor.graph;
				var state = eg.view.getState(eg.getSelectionCell());
				var r = eg.container.getBoundingClientRect();
				var pt = (state != null) ? new mxPoint(r.left + state.getCenterX() -
					eg.container.scrollLeft, r.top + state.getCenterY() -
					eg.container.scrollTop) : new mxPoint(r.left + r.width / 2,
					r.top + r.height / 2);

				return new mxPoint(Math.max(0, Math.min(window.innerWidth, pt.x)),
					Math.max(0, Math.min(window.innerHeight, pt.y)));
			};

			// Tooltips of the editor, also pending ones, would be shown above the
			// presentation and never hidden as the presentation gets the mouse
			// events
			if (editorUi.editor.graph.tooltipHandler != null)
			{
				editorUi.editor.graph.tooltipHandler.hide();
			}

			var backdrop = document.createElement('div');
			backdrop.style.cssText = 'position:fixed;inset:0;z-index:999;background-color:#000000';
			frame.appendChild(backdrop);
			document.body.appendChild(frame);

			// Takes the keyboard focus from the editor, whose typing shim would
			// handle the keys (see handleButtonKeys for the buttons)
			frame.setAttribute('tabindex', '-1');
			frame.style.outline = 'none';
			frame.focus({preventScroll: true});

			// Save and set urlParams for chromeless mode
			var savedParams = {};
			var paramKeys = ['pages', 'page-id', 'nav', 'layers', 'dark', 'toolbar'];

			for (var i = 0; i < paramKeys.length; i++)
			{
				savedParams[paramKeys[i]] = urlParams[paramKeys[i]];
			}

			urlParams['pages'] = '1';
			urlParams['page-id'] = (editorUi.currentPage != null) ?
				editorUi.currentPage.getId() : null;
			urlParams['nav'] = '1';
			urlParams['layers'] = '1';
			urlParams['dark'] = dark ? '1' : '0';
			urlParams['toolbar'] = '0';

			var origUpdateActionStates = EditorUi.prototype.updateActionStates;
			var origAddBeforeUnload = EditorUi.prototype.addBeforeUnloadListener;
			var origAddChromelessClick = EditorUi.prototype.addChromelessClickHandler;

			EditorUi.prototype.updateActionStates = function() {};
			EditorUi.prototype.addBeforeUnloadListener = function() {};
			EditorUi.prototype.addChromelessClickHandler = function() {};

			var ui = new EditorUi(new Editor(true), document.createElement('div'), true);

			// Follows the system as the editor does, not as the dark parameter
			// set above (EditorUi.darkModeOfUrl)
			ui.darkModeOfUrl = editorUi.darkModeOfUrl;

			EditorUi.prototype.updateActionStates = origUpdateActionStates;
			EditorUi.prototype.addBeforeUnloadListener = origAddBeforeUnload;
			EditorUi.prototype.addChromelessClickHandler = origAddChromelessClick;

			ui.refresh = function() {};
			ui.updateHashObject = function() {};

			// Fits the diagram and its pages at 100% or less when they are shown.
			// The Fit button uses the limit of other lightboxes.
			var maxFitScale = ui.lightboxMaxFitScale;
			ui.lightboxMaxFitScale = 1;

			var graph = ui.editor.graph;
			var lightbox = graph.container;
			lightbox.style.cssText = 'position:fixed;inset:0;overflow:hidden;outline:none;z-index:999';

			// The glowing cell in the center
			var glow = null;

			// The last clicked cell, or the cell selected in the editor, is explored
			var exploreCell = null;

			// Scrolls with an ease-out timing, stopped by the next gesture or a
			// change of the view state
			var scrollThread = null;

			var stopScroll = function()
			{
				if (scrollThread != null)
				{
					window.cancelAnimationFrame(scrollThread);
					scrollThread = null;
				}
			};

			var scrollTo = function(left, top)
			{
				stopScroll();
				var sx = lightbox.scrollLeft;
				var sy = lightbox.scrollTop;
				var t0 = null;

				var step = function(time)
				{
					t0 = (t0 != null) ? t0 : time;
					var k = Math.min(1, (time - t0) / 600);
					var e = 1 - Math.pow(1 - k, 3);
					lightbox.scrollLeft = sx + (left - sx) * e;
					lightbox.scrollTop = sy + (top - sy) * e;
					scrollThread = (k < 1) ? window.requestAnimationFrame(step) : null;
				};

				scrollThread = window.requestAnimationFrame(step);
			};

			mxEvent.addListener(lightbox, 'wheel', function()
			{
				ForceExplorer.fireInput();
				stopScroll();
			});

			// Changes of the view are sent to collaborators that follow
			mxEvent.addListener(lightbox, 'scroll', ForceExplorer.fireChange);
			graph.view.addListener(mxEvent.SCALE, ForceExplorer.fireChange);
			graph.view.addListener(mxEvent.TRANSLATE, ForceExplorer.fireChange);
			graph.view.addListener(mxEvent.SCALE_AND_TRANSLATE, ForceExplorer.fireChange);
			graph.view.addListener(mxEvent.SCALE, stopScroll);
			graph.view.addListener(mxEvent.TRANSLATE, stopScroll);
			graph.view.addListener(mxEvent.SCALE_AND_TRANSLATE, stopScroll);

			// Limits the scroll position so that the diagram stays near the window:
			// next to a larger diagram at most a quarter of the window is empty and
			// a smaller diagram stays in the window
			var clampScroll = function(left, top)
			{
				var view = graph.view;
				var b = view.getModelGraphBounds();
				var s = view.scale;

				var clamp = function(value, start, size, client)
				{
					var lo = start + size + 20 - client;
					var hi = start - 20;

					if (size > client)
					{
						lo = start - client / 4;
						hi = start + size + client / 4 - client;
					}

					return (lo > hi) ? (lo + hi) / 2 : Math.max(lo, Math.min(hi, value));
				};

				return new mxPoint(clamp(left, (b.x + view.translate.x) * s,
					b.width * s, lightbox.clientWidth), clamp(top,
					(b.y + view.translate.y) * s, b.height * s, lightbox.clientHeight));
			};

			// Makes the given cell glow, or none. The glow is an SVG filter, as
			// WebKit (Safari and all browsers in iOS) ignores the CSS filter
			// functions on SVG elements. It is referenced in the inline style,
			// which WebKit applies and which replaces the drop shadow of shapes
			// with a shadow while they glow, and in the filter attribute.
			var glowCell = null;
			var glowFilter = null;
			var glowRestore = null;
			var glowCss = null;

			// Updates the glow for the scale of the view: a drop shadow that
			// blurs 6 px on the screen, as drop-shadow(0 0 6px) in CSS, in a
			// filter region around the bounding box of the shape, in its user
			// space, so that a shape without a width or a height keeps it. The
			// user space is in model units if the view uses model coordinates.
			var updateGlow = function()
			{
				if (glow != null && glowFilter != null)
				{
					var state = graph.view.getState(glowCell);
					var s = (graph.view.modelCoordinates) ? graph.view.scale : 1;
					var sd = 3 / s;
					var sw = (state != null && state.shape != null) ?
						Number(state.shape.strokewidth) || 1 : 1;
					var m = 4 * sd + sw * graph.view.scale / s;
					var bbox = null;

					try
					{
						bbox = glow.getBBox();
					}
					catch (e)
					{
						// Not rendered
					}

					if (bbox != null && isFinite(bbox.x) && isFinite(bbox.y) &&
						isFinite(bbox.width) && isFinite(bbox.height))
					{
						glowFilter.setAttribute('x', bbox.x - m);
						glowFilter.setAttribute('y', bbox.y - m);
						glowFilter.setAttribute('width', bbox.width + 2 * m);
						glowFilter.setAttribute('height', bbox.height + 2 * m);
					}

					glowFilter.firstChild.setAttribute('stdDeviation', sd);
				}
			};

			// Removes the glow from its shape and restores its filter
			var removeGlow = function()
			{
				if (glow != null)
				{
					glow.removeAttribute('filter');
					glow.style.filter = glowRestore;
					glow = null;
				}
			};

			// Applies the glow to the shape of the glowing cell. Shapes are
			// replaced or painted again, eg. if a container is expanded, and
			// painting sets the inline filter of shapes with a shadow.
			var applyGlow = function()
			{
				var state = graph.view.getState(glowCell);
				var node = (state != null && state.shape != null) ? state.shape.node : null;

				if (node != glow)
				{
					removeGlow();
				}

				if (node != null && node.ownerSVGElement != null)
				{
					if (glowFilter == null)
					{
						var doc = node.ownerDocument;
						glowFilter = doc.createElementNS(mxConstants.NS_SVG, 'filter');
						glowFilter.setAttribute('id', 'mx-present-glow-' + Editor.guid());
						glowFilter.setAttribute('filterUnits', 'userSpaceOnUse');
						glowFilter.setAttribute('color-interpolation-filters', 'sRGB');
						var shadow = doc.createElementNS(mxConstants.NS_SVG, 'feDropShadow');
						shadow.setAttribute('dx', '0');
						shadow.setAttribute('dy', '0');
						shadow.setAttribute('flood-color', '#1a73e8');
						glowFilter.appendChild(shadow);
					}

					if (glowFilter.parentNode != node.ownerSVGElement)
					{
						node.ownerSVGElement.appendChild(glowFilter);
					}

					if (glow == null || glow.style.filter != glowCss)
					{
						// Workaround for references with a base tag in the page
						var base = (mxSvgCanvas2D.prototype.useAbsoluteIds) ?
							mxSvgCanvas2D.prototype.getBaseUrl().replace(/([\(\)])/g, '\\$1') : '';
						var ref = 'url(' + base + '#' + glowFilter.getAttribute('id') + ')';
						glow = node;
						glowRestore = glow.style.filter;
						glow.setAttribute('filter', ref);
						glow.style.filter = ref;
						glowCss = glow.style.filter;
					}

					updateGlow();
				}
			};

			var setGlow = function(cell)
			{
				removeGlow();
				glowCell = (graph.view.getState(cell) != null) ? cell : null;
				applyGlow();
				ForceExplorer.fireChange();
			};

			// Keeps the glow at the same size on the screen, also while zooming
			graph.view.addListener(mxEvent.SCALE, updateGlow);
			graph.view.addListener(mxEvent.SCALE_AND_TRANSLATE, updateGlow);

			// Applies the glow again after the glowing cell was painted
			var cellRendererRedraw = graph.cellRenderer.redraw;

			graph.cellRenderer.redraw = function(state)
			{
				var result = cellRendererRedraw.apply(this, arguments);

				if (glowCell != null && state.cell == glowCell)
				{
					applyGlow();
				}

				return result;
			};

			// Applies the given change of the view at once and transitions from
			// the previous view with an ease-out (see Graph.animateViewChange,
			// also used by the new Lightbox and the new Viewer)
			var animateViewChange = function(change)
			{
				stopScroll();
				graph.animateViewChange(change);
			};

			// Moves the cell to the center, zooming a little if needed, and makes
			// it glow, eg. for Select in Diagram of the explorer. Clicks only
			// make cells glow.
			graph.focusCell = function(cell)
			{
				var state = this.view.getState(cell);

				if (state != null && state.shape != null && state.shape.node != null)
				{
					exploreCell = cell;

					if (this.getFocusScale(state) != this.view.scale)
					{
						stopScroll();
						this.animateViewToCell(cell, null, clampScroll);
					}
					else
					{
						var pt = clampScroll(state.getCenterX() - lightbox.clientWidth / 2,
							state.getCenterY() - lightbox.clientHeight / 2);
						scrollTo(pt.x, pt.y);
					}
				}

				setGlow(cell);
			};

			// Returns true if the shape of the given cell is painted, so that its
			// glow is visible, which is not the case for text cells without a
			// fill and stroke, eg. the fields of a class
			var isPainted = function(cell)
			{
				var state = graph.view.getState(cell);

				return state != null && state.shape != null &&
					(state.shape instanceof mxImageShape ||
					mxUtils.getValue(state.style, mxConstants.STYLE_FILLCOLOR,
						mxConstants.NONE) != mxConstants.NONE ||
					mxUtils.getValue(state.style, mxConstants.STYLE_STROKECOLOR,
						mxConstants.NONE) != mxConstants.NONE);
			};

			// Returns the cell that a click on the given cell highlights: the
			// connector of a label of a connector, the table of a row or cell,
			// which the table paints, the stack of an unpainted part, eg. the
			// class of a field, or else the cell, eg. text in a lane, a frame or
			// a group.
			var getGlowCell = function(cell)
			{
				var model = graph.model;
				var parent = model.getParent(cell);

				if (model.isEdge(parent))
				{
					cell = parent;
				}
				else
				{
					while (model.isVertex(parent) && (graph.isTableRow(cell) ||
						graph.isTableCell(cell) || (!isPainted(cell) &&
						graph.isStack(parent))))
					{
						cell = parent;
						parent = model.getParent(cell);
					}
				}

				return cell;
			};

			// Returns the cell that the explore button explores after a click
			// on the given cell: the cell or its nearest ancestor with
			// connections, eg. the class of a field or the table of a cell.
			var getExploreTarget = function(cell)
			{
				var model = graph.model;
				var result = getGlowCell(cell);
				var tmp = cell;

				while (model.isVertex(tmp))
				{
					if (ForceExplorer.getConnectionCount(graph, tmp) > 0)
					{
						result = tmp;

						break;
					}

					tmp = model.getParent(tmp);
				}

				return result;
			};

			// A click makes the cell glow without moving the view. The click
			// handler of the lightbox ignores graph.click and handles links.
			var down = null;

			var clickListener =
			{
				mouseDown: function(sender, me)
				{
					ForceExplorer.fireInput();
					stopScroll();
					down = new mxPoint(me.getX(), me.getY());
				},
				mouseMove: function() {},
				mouseUp: function(sender, me)
				{
					var evt = me.getEvent();
					var src = mxEvent.getSource(evt);

					if (down != null && Math.abs(me.getX() - down.x) <= graph.tolerance &&
						Math.abs(me.getY() - down.y) <= graph.tolerance &&
						(src == null || src.closest == null || src.closest('a') == null))
					{
						var cell = me.getCell();

						// A click on the background removes the highlight
						if (cell == null && glowCell != null)
						{
							setGlow(null);
							exploreCell = null;
						}
						else if (cell != null && graph.getLinkForCell(cell) == null)
						{
							setGlow(getGlowCell(cell));
							exploreCell = getExploreTarget(cell);
						}
					}

					down = null;
				}
			};

			graph.addMouseListener(clickListener);

			// Double clicks do nothing and do not select the text of labels
			graph.dblClick = function() {};

			mxEvent.addListener(lightbox, 'mousedown', function(evt)
			{
				if (evt.detail > 1)
				{
					evt.preventDefault();
				}
			});

			// Drags always move the diagram, also on labels, whose text cannot be
			// selected, and a drag is never a click of a link in a label
			frame.style.userSelect = 'none';
			frame.style.webkitUserSelect = 'none';
			lightbox.style.userSelect = 'none';
			lightbox.style.webkitUserSelect = 'none';

			graph.panningHandler.isForcePanningEvent = function(me)
			{
				return !mxEvent.isPopupTrigger(me.getEvent());
			};

			var pressPoint = null;

			lightbox.addEventListener('pointerdown', function(evt)
			{
				pressPoint = new mxPoint(evt.clientX, evt.clientY);
			}, true);

			lightbox.addEventListener('click', function(evt)
			{
				if (evt.detail > 0 && pressPoint != null &&
					(Math.abs(evt.clientX - pressPoint.x) > graph.tolerance ||
					Math.abs(evt.clientY - pressPoint.y) > graph.tolerance))
				{
					mxEvent.consume(evt);
				}
			}, true);

			var overflow = document.body.style.overflow;
			document.body.style.overflow = 'hidden';

			// Controls in the style of the explorer (see ForceExplorer.createButton):
			// pages on the top left, explore and close on the top right and zoom
			// on the bottom right
			var createPanel = function(css)
			{
				var panel = document.createElement('div');
				panel.style.cssText = 'position:fixed;z-index:1000;display:flex;gap:6px;' +
					'align-items:center;font-family:Helvetica,Arial,sans-serif;' +
					'color:' + ((dark) ? '#e6e6e6' : '#333333') + ';' + css;

				return panel;
			};

			var topLeft = createPanel('left:14px;top:12px;');
			var topRight = createPanel('right:14px;top:12px;');
			var bottomRight = createPanel('right:14px;bottom:14px;flex-direction:column;');

			var createIcon = function(img)
			{
				var icon = document.createElement('img');
				icon.setAttribute('src', img);
				icon.style.cssText = 'width:20px;height:20px;filter:' +
					((dark) ? 'invert(90%)' : 'none');

				return icon;
			};

			var addButton = function(panel, content, tooltip, fn)
			{
				var btn = ForceExplorer.createButton(content, tooltip, fn);
				panel.appendChild(btn);

				return btn;
			};

			// Page navigation and the name of the page (added after data is
			// loaded, when page count is known)
			var pageName = document.createElement('div');
			pageName.style.cssText = 'font-size:16px;font-weight:bold;';

			var updatePageName = function()
			{
				pageName.textContent = (ui.currentPage != null) ?
					ui.getShortPageName(ui.currentPage) : '';
			};

			var addPageNav = function()
			{
				if (ui.pages != null && ui.pages.length > 1)
				{
					addButton(topLeft, createIcon(Editor.chevronDownImage),
						mxResources.get('pages'), function(evt)
					{
						// Below the button, also for the keyboard
						var r = evt.currentTarget.getBoundingClientRect();

						ui.showPopupMenu(function(menu, parent)
						{
							for (var i = 0; i < ui.pages.length; i++)
							{
								(function(index)
								{
									var item = menu.addItem(ui.getShortPageName(
										ui.pages[index]), null, function()
									{
										ui.selectPage(ui.pages[index]);
										ui.lightboxFit();
										ui.chromelessResize();
									});

									var id = ui.pages[index].getId();
									item.setAttribute('title', ui.pages[index].getName() +
										' (' + (index + 1) + '/' + ui.pages.length + ')' +
										((id != null) ? ' [' + id + ']' : ''));

									if (ui.pages[index] == ui.currentPage)
									{
										menu.addCheckmark(item, Editor.checkmarkImage);
									}
								})(i);
							}
						}, r.left, r.bottom + 4, evt);
					});

					topLeft.appendChild(pageName);
					updatePageName();
				}
			};

			// Explores the current cell, shown if a cell has connections. Hidden
			// for the classic Explore view (forceExplore is false), which opens
			// behind the presentation.
			var exploreButton = addButton(topRight, createIcon(Editor.exploreImage),
				mxResources.get('explore'), function()
			{
				var cell = ui.getExploreCell(exploreCell, true);

				if (cell != null)
				{
					stopScroll();
					Graph.exploreFromCell(graph, cell);
				}
			});

			var updateExploreButton = function()
			{
				exploreButton.style.display = (Editor.forceExplore && ui.getExploreCell(
					exploreCell, true) != null) ? 'flex' : 'none';
			};

			exploreButton.style.display = 'none';

			ui.editor.addListener('pageSelected', function()
			{
				setGlow(null);
				exploreCell = null;
				updateExploreButton();
				updatePageName();
			});

			var closeButton = addButton(topRight, '\u2715', mxResources.get('close') +
				' (Escape)', function()
			{
				ui.destroy();
			});

			closeButton.style.fontSize = '14px';

			// Zoom buttons
			addButton(bottomRight, '+', mxResources.get('zoomIn'), function()
			{
				animateViewChange(function()
				{
					graph.zoomIn();
					ui.chromelessResize(false);
				});
			});

			addButton(bottomRight, '\u2212', mxResources.get('zoomOut'), function()
			{
				animateViewChange(function()
				{
					graph.zoomOut();
					ui.chromelessResize(false);
				});
			});

			// Toggles between actual size and fit (see Graph.toggleActualSize)
			addButton(bottomRight, createIcon(Editor.zoomFitImage), mxResources.get('fit'), function()
			{
				stopScroll();
				graph.toggleActualSize(function()
				{
					ui.lightboxMaxFitScale = maxFitScale;

					try
					{
						ui.lightboxFit();
					}
					finally
					{
						ui.lightboxMaxFitScale = 1;
					}
				}, null, function()
				{
					ui.chromelessResize(false);
				});
			});

			// State for the collaborators that follow this client (see
			// EditorUi.getSharedViewMode): the page, the visible area in model
			// units and the glowing cell
			var loaded = false;
			var closing = false;
			var pendingState = null;
			var lastState = null;

			var presentation = {graph: graph, ui: ui};

			presentation.isShown = function()
			{
				return loaded && !closing;
			};

			presentation.getSharedState = function()
			{
				var view = graph.view;
				var s = view.scale;

				return {page: (ui.currentPage != null) ? ui.currentPage.getId() : null,
					x: Math.round(lightbox.scrollLeft / s - view.translate.x),
					y: Math.round(lightbox.scrollTop / s - view.translate.y),
					w: Math.round(lightbox.clientWidth / s),
					h: Math.round(lightbox.clientHeight / s),
					cell: (glowCell != null) ? glowCell.id : null};
			};

			// Shows the state of a presenter, which comes from a collaborator
			presentation.setSharedState = function(state)
			{
				if (!loaded)
				{
					pendingState = state;
				}
				else if (state != null && typeof state === 'object' && !closing)
				{
					if (state.page != null && ui.pages != null && ui.currentPage != null &&
						String(state.page) != ui.currentPage.getId())
					{
						var page = ui.getPageById(String(state.page));

						if (page != null)
						{
							ui.selectPage(page);
							ui.lightboxFit();
							ui.chromelessResize();
							lastState = null;
						}
					}

					var x = parseFloat(state.x);
					var y = parseFloat(state.y);
					var w = parseFloat(state.w);
					var h = parseFloat(state.h);
					var key = [x, y, w, h].join(',');

					if (key != lastState && isFinite(x) && isFinite(y) && isFinite(w) &&
						isFinite(h) && w > 0 && h > 0 && lightbox.clientWidth > 0)
					{
						lastState = key;
						stopScroll();
						graph.animateView(new mxPoint(x + w / 2, y + h / 2), Math.max(0.05,
							Math.min(8, Math.min(lightbox.clientWidth / w,
							lightbox.clientHeight / h))), 300);
					}

					var cell = (state.cell != null) ? graph.model.getCell(String(state.cell)) : null;

					if (((cell instanceof mxCell) ? cell : null) != glowCell)
					{
						setGlow((cell instanceof mxCell) ? cell : null);
					}
				}
			};

			presentation.close = function()
			{
				ui.destroy();
			};

			editorUi.presentation = presentation;

			// Cleanup function: the editor gets the input at once and the frame
			// zooms out before it is removed
			var destroy = ui.destroy;

			ui.destroy = function()
			{
				if (!closing)
				{
					var args = arguments;
					closing = true;

					if (editorUi.presentation == presentation)
					{
						editorUi.presentation = null;
					}

					ForceExplorer.fireChange();
					mxEvent.removeListener(document.documentElement, 'keydown', keydownHandler);
					graph.removeMouseListener(clickListener);
					stopScroll();
					editorUi.keyHandler.setEnabled(keyHandlerEnabled);
					frame.style.pointerEvents = 'none';

					// Gives the focus back if it was in the presentation, to the diagram
					// if the element that had it is gone (eg. the field of the omnibox).
					// The diagram gets the focus without its focus ring, as after a
					// dialog (EditorUi.hideDialog), however the presentation closes
					// (Kym, 14 December 2026: "the drawing canvas is always
					// highlighted"): it would take :focus-visible from the frame after
					// Escape or another key in the presentation, and where a clicked
					// button takes no focus (Safari, Firefox on macOS) also after a
					// click on ✕ (see EditorUi.init)
					var isFocusLost = function()
					{
						var active = document.activeElement;

						return active == null || active == document.body || frame.contains(active);
					};

					if (isFocusLost())
					{
						ForceExplorer.restoreFocus(previousFocus);

						if (isFocusLost())
						{
							ForceExplorer.restoreFocus(editorUi.editor.graph.container);
						}

						editorUi.editor.graph.container.classList.remove('geFocusVisible');
					}

					// The frame takes no focus while it fades out: the editor of the
					// presentation keeps its listeners until the frame is removed, and
					// a focus in the frame would then fall to the page
					frame.inert = true;

					// Restores the global state at once, as another presentation may
					// be opened during the animation and would save this state
					document.body.style.overflow = overflow;

					for (var i = 0; i < paramKeys.length; i++)
					{
						urlParams[paramKeys[i]] = savedParams[paramKeys[i]];
					}

					ForceExplorer.animateFrame(frame, false, getOrigin(), 220, function()
					{
						document.body.removeChild(frame);
						destroy.apply(ui, args);
					}, ForceExplorer.isReducedMotion() || frame.style.opacity == '0');
				}
			};

			var keydownHandler = function(evt)
			{
				ForceExplorer.fireInput();

				if (ForceExplorer.handleButtonKeys(frame, evt))
				{
					// handled
				}
				else if (evt.keyCode == 27 /* Escape */)
				{
					// Closes the page menu first
					if (ui.currentMenu != null)
					{
						ui.hideCurrentMenu();
					}
					else
					{
						ui.destroy();

						// The editors take no Escape: the presentation's would move
						// the focus back into the frame while it fades out
						mxEvent.consume(evt);
					}
				}
				else if ((evt.keyCode == 37 || evt.keyCode == 39) && !mxEvent.isShiftDown(evt) &&
					(mxEvent.isControlDown(evt) || (mxClient.IS_MAC && mxEvent.isMetaDown(evt))) &&
					ui.pages != null && ui.pages.length > 1)
				{
					// Moves to the previous/next page in the presentation
					var next = ui.getSelectedPageIndex() + ((evt.keyCode == 39) ? 1 : -1);

					if (next >= 0 && next < ui.pages.length)
					{
						ui.selectPage(ui.pages[next]);
						ui.lightboxFit();
						ui.chromelessResize();
					}

					mxEvent.consume(evt);
				}
			};

			// Disables keyboard shortcuts in the underlying editor
			var keyHandlerEnabled = editorUi.keyHandler.isEnabled();
			editorUi.keyHandler.setEnabled(false);

			mxEvent.addListener(document.documentElement, 'keydown', keydownHandler);

			frame.appendChild(lightbox);
			frame.appendChild(topLeft);
			frame.appendChild(topRight);
			frame.appendChild(bottomRight);

			window.setTimeout(function()
			{
				try
				{
					ui.setFileData(editorUi.getFileData(true));

					// Add page navigation now that pages are loaded
					addPageNav();

					// Starts at the cell selected in the editor
					var selected = editorUi.editor.graph.getSelectionCell();
					exploreCell = (selected != null) ? graph.model.getCell(selected.id) : null;
					updateExploreButton();

					ui.lightboxFit();
					ui.chromelessResize();

					ForceExplorer.animateFrame(frame, true, getOrigin(), 300,
						null, ForceExplorer.isReducedMotion());

					// Applies the state of a followed presenter that came in while loading
					loaded = true;

					if (pendingState != null)
					{
						presentation.setSharedState(pendingState);
						pendingState = null;
					}

					if (editorUi.isFollowing() && editorUi.lastSharedViewMode != null)
					{
						editorUi.applySharedViewMode(editorUi.lastSharedViewMode);
					}

					ForceExplorer.fireChange();
				}
				catch (e)
				{
					ui.handleError(e, null, function()
					{
						ui.destroy();
					});
				}
			}, 0);
		}));
		
		this.editorUi.actions.addAction('share...', mxUtils.bind(this, function()
		{
			try
			{
				var file = editorUi.getCurrentFile();
				
				if (file != null)
				{
					file.share();
				}
			}
			catch (e)
			{
				editorUi.handleError(e);
			}
		})).isEnabled = isGraphEnabled;

		this.put('embed', new Menu(mxUtils.bind(this, function(menu, parent)
		{
			var file = editorUi.getCurrentFile();
			
			if (file != null && (file.getMode() == App.MODE_GOOGLE ||
				file.getMode() == App.MODE_GITHUB) && /(\.png)$/i.test(file.getTitle()))
			{
				this.addMenuItems(menu, ['liveImage', '-'], parent);
			}
			
			this.addMenuItems(menu, ['embedImage', 'embedSvg', '-', 'embedHtml'], parent);
			
			if (!navigator.standalone && !editorUi.isOffline())
			{
				this.addMenuItems(menu, ['embedIframe'], parent);
			}
			
			this.addMenuItems(menu, this.getEmbedAppItems(), parent);
		})));

		// The optional key is the name of the action (one name per command in
		// every theme, docs/fusion-glossary.md), else the title of the method
		var addInsertAction = function(method, key)
		{
			var title = (key != null) ? key : mxResources.get(method);

			editorUi.actions.put(method, new Action(title + '...', function(evt)
			{
				editorUi.showParseDialog(method);
			})).isEnabled = isGraphEnabled;
		};

		// Inserts a live layout container with a small seed graph. Replaces the
		// old CreateGraphDialog (a mini editor in a modal): the container's
		// childLayout style makes the layout manager re-run the layout whenever
		// cells inside it are added, connected or resized, so the diagram is
		// assembled directly on the canvas with the full editing UX instead.
		// Styles and seed cells mirror the Advanced sidebar layout containers.
		var addInsertLayoutAction = function(method, def, edgeStyle, seed)
		{
			editorUi.actions.put(method, new Action(mxResources.get(method), function()
			{
				if (graph.isEnabled() && !graph.isCellLocked(graph.getDefaultParent()))
				{
					// transparentBounds container: the stored geometry stays
					// pinned at (0,0,0,0) and the insert position goes into
					// the children, which carry the absolute position. The
					// layout manager lays the seed out on insert, anchored
					// at the seeds' top-left.
					var container = new mxCell('',
						new mxGeometry(0, 0, 0, 0), def.style);
					container.vertex = true;

					var pt = graph.getFreeInsertPoint();
					var vertices = [];

					// The first seed cell is the root
					for (var i = 0; i < seed.nodes.length; i++)
					{
						var root = i == 0 && def.rootStyle != null;
						var size = (!root && def.vertexSize != null) ? def.vertexSize : [100, 40];
						var v = new mxCell(seed.nodes[i], new mxGeometry(pt.x + 20, pt.y + 20,
							size[0], size[1]), (root) ? def.rootStyle : def.vertexStyle);
						v.vertex = true;
						vertices.push(container.insert(v));
					}

					for (var i = 0; i < seed.edges.length; i++)
					{
						var e = new mxCell('', new mxGeometry(), edgeStyle);
						e.geometry.relative = true;
						e.edge = true;
						vertices[seed.edges[i][0]].insertEdge(e, true);
						vertices[seed.edges[i][1]].insertEdge(e, false);
						container.insert(e);
					}

					insertCell(container);
				}
			})).isEnabled = isGraphEnabled;
		};

		// Container styles are shared with the Advanced sidebar templates via
		// Menus.layoutContainers (see the static above). Trees/radial/organic
		// pass no edge treatment (edgeStyle 'auto', corners 'keep') — the same
		// defaults the Arrange > Layout dialog uses for the non-layered
		// algorithms.
		var treeSeed = {nodes: ['Root', 'Child 1', 'Child 2'], edges: [[0, 1], [0, 2]]};
		var flowSeed = {nodes: ['Start', 'Task', 'Task', 'End'],
			edges: [[0, 1], [0, 2], [1, 3], [2, 3]]};
		var balloonSeed = {nodes: ['Root', 'Child 1', 'Child 2', 'Child 3', 'Child 1.1',
			'Child 1.2', 'Child 2.1', 'Child 2.2', 'Child 3.1', 'Child 3.2'],
			edges: [[0, 1], [0, 2], [0, 3], [1, 4], [1, 5], [2, 6], [2, 7], [3, 8], [3, 9]]};

		var addLayoutContainerAction = function(name, seed)
		{
			var def = Menus.layoutContainers[name];
			addInsertLayoutAction(name, def, (def.edgeStyle != null) ?
				def.edgeStyle : Menus.layoutContainerEdgeStyle, seed);
		};

		addLayoutContainerAction('horizontalFlow', flowSeed);
		addLayoutContainerAction('verticalFlow', flowSeed);
		addLayoutContainerAction('horizontalTree', treeSeed);
		addLayoutContainerAction('verticalTree', treeSeed);
		addLayoutContainerAction('radialTree', treeSeed);
		addLayoutContainerAction('balloonTree', balloonSeed);
		addLayoutContainerAction('mindmap', {nodes: ['Central Idea', 'Topic', 'Topic',
			'Topic', 'Topic'], edges: [[0, 1], [0, 2], [0, 3], [0, 4]]});
		addLayoutContainerAction('organic', treeSeed);
		addLayoutContainerAction('circle', treeSeed);

		addInsertAction('mermaid');
		addInsertAction('fromText', 'textOrOutline');
		addInsertAction('formatSql');

		// Always available: both outputs (editable diagram group and static
		// SVG image) parse locally with the native converter and need no
		// PlantUML server
		addInsertAction('plantUml');
		
		var insertCell = function(cell)
		{
    		graph.getModel().beginUpdate();
    		try
    	    {
    			cell = graph.addCell(cell);
    	    	graph.fireEvent(new mxEventObject('cellsInserted', 'cells', [cell]));

				if (graph.model.isVertex(cell) && graph.isAutoSizeCell(cell))
				{
					graph.updateCellSize(cell);
				}
    	    }
    		finally
    		{
    			graph.getModel().endUpdate();
    		}
		
    		graph.scrollCellToVisible(cell);
    		graph.setSelectionCell(cell);
    		graph.container.focus();

    		if (graph.editAfterInsert)
    		{
    	        graph.startEditing(cell);
    		}
    		
    		// Async call is workaroun for touch events resetting hover icons
    		window.setTimeout(function()
    		{
	    		if (editorUi.hoverIcons != null)
				{
					editorUi.hoverIcons.update(graph.view.getState(cell));
				}
    		}, 0);
    		
	    	return cell;
		};
		
		var insertVertex = function(value, w, h, style, pt)
		{
			var cell = new mxCell(value, new mxGeometry(0, 0, w, h), style);
			cell.vertex = true;

			if (pt == null)
			{
				pt = graph.getCenterInsertPoint(graph.getBoundingBoxFromGeometry([cell], true));
			}

			cell.geometry.x = pt.x;
    	    cell.geometry.y = pt.y;

			return insertCell(cell);
		};
		
		var insertEdge  = function(value, length, style, pt)
		{
			if (pt == null)
			{
				pt = graph.getCenterInsertPoint(graph.getBoundingBoxFromGeometry([cell], true));
			}

			var cell = new mxCell('', new mxGeometry(0, 0, length, 0), style);
			cell.geometry.setTerminalPoint(pt, true);
			cell.geometry.setTerminalPoint(new mxPoint(pt.x + cell.geometry.width, pt.y), false);
			cell.geometry.points = [];
			cell.geometry.relative = true;
			cell.edge = true;

			return insertCell(cell);
		};
		
		editorUi.actions.put('insertText', new Action('text', function(evt)
		{
			if (graph.isEnabled() && !graph.isCellLocked(graph.getDefaultParent()))
			{
    			graph.startEditingAtCell(insertVertex('Text', 60, 30, graph.appendFontSize(
					Editor.defaultTextStyle, graph.vertexFontSize), (evt != null &&
					!mxEvent.isControlDown(evt) && !mxEvent.isMetaDown(evt) &&
					graph.isMouseInsertPoint()) ? graph.getInsertPoint() : null));
			}
		}, null, null, 'A')).isEnabled = isGraphEnabled;
		
		editorUi.actions.put('insertRectangle', new Action('rectangle', function(evt)
		{
			if (graph.isEnabled() && !graph.isCellLocked(graph.getDefaultParent()))
			{
    	    	insertVertex('', 120, 60, 'whiteSpace=wrap;html=1;', (evt != null &&
					!mxEvent.isControlDown(evt) && !mxEvent.isMetaDown(evt) &&
					graph.isMouseInsertPoint()) ? graph.getInsertPoint() : null);
			}
		}, null, null, 'D')).isEnabled = isGraphEnabled;
		
		editorUi.actions.put('insertNote', new Action('stickyNote', function(evt)
		{
			if (graph.isEnabled() && !graph.isCellLocked(graph.getDefaultParent()))
			{
    	    	insertVertex('', 160, 160, Editor.defaultNoteStyle,
					(evt != null && !mxEvent.isControlDown(evt) && !mxEvent.isMetaDown(evt) &&
					graph.isMouseInsertPoint()) ? graph.getInsertPoint() : null);
			}
		}, null, null, 'S')).isEnabled = isGraphEnabled;

		editorUi.actions.put('insertEllipse', new Action('ellipse', function(evt)
		{
			if (graph.isEnabled() && !graph.isCellLocked(graph.getDefaultParent()))
			{
    	    	insertVertex('', 80, 80, 'ellipse;whiteSpace=wrap;html=1;shapeInside=1;', (evt != null &&
					!mxEvent.isControlDown(evt) && !mxEvent.isMetaDown(evt) &&
					graph.isMouseInsertPoint()) ? graph.getInsertPoint() : null);
			}
		}, null, null, 'F')).isEnabled = isGraphEnabled;
		
		editorUi.actions.put('insertRhombus', new Action('rhombus', function(evt)
		{
			if (graph.isEnabled() && !graph.isCellLocked(graph.getDefaultParent()))
			{
    	    	insertVertex('', 80, 80, 'rhombus;whiteSpace=wrap;html=1;shapeInside=1;', (evt != null &&
					!mxEvent.isControlDown(evt) && !mxEvent.isMetaDown(evt) &&
					graph.isMouseInsertPoint()) ? graph.getInsertPoint() : null);
			}
		}, null, null, 'R')).isEnabled = isGraphEnabled;

		editorUi.actions.put('insertEdge', new Action('connector', function(evt)
		{
			if (graph.isEnabled() && !graph.isCellLocked(graph.getDefaultParent()))
			{
    	    	insertEdge('', graph.defaultEdgeLength, 'edgeStyle=none;orthogonalLoop=1;jettySize=auto;html=1;',
					(evt != null && !mxEvent.isControlDown(evt) && !mxEvent.isMetaDown(evt) &&
					graph.isMouseInsertPoint()) ? graph.getInsertPoint() : null);
			}
		}, null, null, 'C')).isEnabled = isGraphEnabled;

		editorUi.actions.put('insertPolygon', new Action('polygon' + '...', function(evt)
		{
			if (graph.isEnabled() && !graph.isCellLocked(graph.getDefaultParent()))
			{
				var dlg = new PolygonDialog(editorUi, null, function(style)
				{
					var cell = new mxCell('', new mxGeometry(0, 0, 80, 80), style);
					cell.vertex = true;

					var pt = (evt != null && !mxEvent.isControlDown(evt) &&
						!mxEvent.isMetaDown(evt) && graph.isMouseInsertPoint()) ?
						graph.getInsertPoint() : null;

					if (pt == null)
					{
						pt = graph.getCenterInsertPoint(
							graph.getBoundingBoxFromGeometry([cell], true));
					}

					cell.geometry.x = pt.x;
					cell.geometry.y = pt.y;

					return insertCell(cell);
				});
				editorUi.showDialog(dlg.container, 680, 540, true, true,
					function() { dlg.destroy(); },
					null, null, new mxRectangle(0, 0, 740, 600),
					null, 'insertPolygon');
				dlg.init();
			}
		})).isEnabled = isGraphEnabled;

		var toggleShapes = editorUi.actions.put('toggleShapes', new Action('shapes', function()
        {
			if (editorUi.sidebarWindow != null)
			{
				editorUi.sidebarWindow.window.setVisible(
					!editorUi.sidebarWindow.window.isVisible());
			}
			else
			{
				editorUi.toggleShapesPanel(!editorUi.isShapesPanelVisible());
			}
        }, null, null, Editor.ctrlKey + '+' + Editor.shiftKey + '+K'));

		toggleShapes.setToggleAction(true);
		toggleShapes.setSelectedCallback(mxUtils.bind(this, function()
		{
			return (editorUi.sidebarWindow != null && editorUi.sidebarWindow.window.isVisible()) ||
				(editorUi.sidebarWindow == null && editorUi.hsplitPosition > 0);
		}));
		
		// Shape picker action for passiveScroll mode (shows inline shape picker instead of shapes panel)
		editorUi.actions.put('showShapePicker', new Action('shape...', function()
		{
			// The picker is placed in the scrolled content of the container,
			// so without a point of the context menu it is in the middle of
			// the visible part (the middle of the container's size was off
			// screen in a scrolled diagram)
			var screenPt = graph._contextMenuScreenPoint;
			var x = (screenPt != null) ? screenPt.x : graph.container.scrollLeft +
				graph.container.clientWidth / 2;
			var y = (screenPt != null) ? screenPt.y : graph.container.scrollTop +
				graph.container.clientHeight / 2;

			editorUi.showShapePicker(x, y);
		}));

		this.put('insert', new Menu(mxUtils.bind(this, function(menu, parent)
		{
			// Shape picker at the location of the background context menu
			// (see addPopupMenuItems in EditorUi)
			if (!Editor.passiveScroll && graph._contextMenuScreenPoint != null)
			{
				editorUi.menus.addMenuItems(menu, ['showShapePicker', '-'], parent);
			}

			if (Editor.passiveScroll)
			{
				editorUi.menus.addMenuItems(menu, ['showShapePicker'], parent);
				editorUi.menus.addSubmenu('table', menu, parent);
				menu.addSeparator(parent);
				editorUi.menus.addMenuItems(menu, ['insertRectangle', 'insertEllipse', 'insertRhombus',
					'-', 'insertEdge', 'insertNote', '-', 'insertText', 'insertLink',
					'-', 'insertImage', 'createShape', 'insertPolygon', '-'], parent);

				if (editorUi.insertTemplateEnabled && !editorUi.isOffline())
				{
					editorUi.menus.addMenuItems(menu, ['insertTemplate'], parent);
				}

				editorUi.menus.addMenuItems(menu, ['-', 'insertFreehand', 'generate', '-'], parent);
				editorUi.menus.addSubmenu('layout', menu, parent);
				editorUi.menus.addSubmenu('insertAdvanced', menu, parent, mxResources.get('moreOptions'));
			}
			else if (Editor.currentTheme == 'sketch')
			{
				editorUi.menus.addMenuItems(menu, ['toggleShapes'], parent);
				editorUi.menus.addSubmenu('table', menu, parent);
				menu.addSeparator(parent);
				editorUi.menus.addMenuItems(menu, ['insertText', 'insertLink', '-',
					'insertImage', 'createShape', 'insertPolygon', '-'], parent);

				if (editorUi.insertTemplateEnabled && !editorUi.isOffline())
				{
					editorUi.menus.addMenuItems(menu, ['insertTemplate'], parent);
				}

				if (EditorUi.isMermaidSupported())
				{
					editorUi.menus.addMenuItems(menu, ['mermaid'], parent);
				}

				editorUi.menus.addMenuItems(menu, ['-', 'insertFreehand', 'generate', '-'], parent);
				editorUi.menus.addSubmenu('layout', menu, parent);
				editorUi.menus.addSubmenu('insertAdvanced', menu, parent, mxResources.get('moreOptions'));
			}
			else
			{
				this.addMenuItems(menu, ['insertRectangle', 'insertEllipse', 'insertRhombus',
					'-', 'insertEdge', 'insertNote', '-', 'insertText', 'insertLink',
					'-', 'insertImage', 'createShape', 'insertPolygon', '-'], parent);

				if (editorUi.insertTemplateEnabled && !editorUi.isOffline())
				{
					this.addMenuItems(menu, ['insertTemplate'], parent);
				}

				if (EditorUi.isMermaidSupported())
				{
					this.addMenuItems(menu, ['mermaid'], parent);
				}

				editorUi.menus.addMenuItems(menu, ['-', 'insertFreehand', 'generate', '-'], parent);

				if (uiTheme == 'min' || Editor.currentTheme == 'simple')
				{
					// The layout picker instead of the names of the layouts
					// in the layout menu; Simple has Arrange my diagram only
					// as the first item of Layout ▸ (see addLayoutStartItems)
					if (typeof Editor.isSimpleModern === 'function' &&
						Editor.isSimpleModern() && this.isLayoutPickerEnabled())
					{
						this.addMenuItems(menu, ['chooseLayout'], parent);
					}

					this.addSubmenu('layout', menu, parent);
					this.addSubmenu('insertLayout', menu, parent, mxResources.get('selfArrangingContainer'));
					menu.addSeparator(parent);
					this.addSubmenu('table', menu, parent);
				}
				else
				{
					this.addSubmenu('insertLayout', menu, parent, mxResources.get('selfArrangingContainer'));
				}

				this.addSubmenu('insertAdvanced', menu, parent, mxResources.get('moreOptions'));
			}
		})));

        this.put('table', new Menu(mxUtils.bind(this, function(menu, parent)
		{
			editorUi.menus.addInsertTableCellItem(menu, parent);
		})));

		this.put('insertLayout', new Menu(mxUtils.bind(this, function(menu, parent)
		{
			this.addMenuItems(menu, ['horizontalFlow', 'verticalFlow', '-',
				'horizontalTree', 'verticalTree', 'radialTree', 'balloonTree', 'mindmap', '-',
				'organic', 'circle'], parent);
		})));

		editorUi.actions.put('csv', new Action('spreadsheetCsv...', function()
		{
			graph.popupMenuHandler.hideMenu();
			editorUi.showImportCsvDialog();
		})).isEnabled = isGraphEnabled;

        this.put('insertAdvanced', new Menu(mxUtils.bind(this, function(menu, parent)
        {
			this.addMenuItems(menu, ['fromText', 'plantUml',
				'formatSql', 'csv'], parent);
			
			if (Editor.currentTheme == 'simple' || Editor.currentTheme == 'min')
			{
				this.addMenuItems(menu, ['-', 'createShape', 'editDiagram'], parent);
			}
        })));
        
		this.put('openRecent', new Menu(function(menu, parent)
		{
			var recent = editorUi.getRecent();

			if (recent != null)
			{
				for (var i = 0; i < recent.length; i++)
				{
					(function(entry)
					{
						var modeKey = entry.mode;
						
						// Google and oneDrive use different keys
						if (modeKey == App.MODE_GOOGLE)
						{
							modeKey = 'googleDrive';
						}
						else if (modeKey == App.MODE_ONEDRIVE)
						{
							modeKey = 'oneDrive';
						}
						
						menu.addItem(entry.title + ' (' + mxResources.get(modeKey) + ')', null, function()
						{
							editorUi.loadFile(entry.id);
						}, parent);
					})(recent[i]);
				}

				menu.addSeparator(parent);
			}

			menu.addItem(mxResources.get('reset'), null, function()
			{
				editorUi.resetRecent();
			}, parent);
		}));
		
		this.put('openFrom', new Menu(function(menu, parent)
		{
			if (editorUi.drive != null)
			{
				menu.addItem(mxResources.get('googleDrive') + '...', null, function()
				{
					editorUi.pickFile(App.MODE_GOOGLE);
				}, parent);
			}
			else if (editorUi.isModeEnabled(App.MODE_GOOGLE))
			{
				menu.addItem(mxResources.get('googleDrive') + ' (' + mxResources.get('loading') + '...)', null, function()
				{
					// do nothing
				}, parent, null, false);
			}
			
			if (editorUi.isModeReady(App.MODE_ONEDRIVE))
			{
				menu.addItem(mxResources.get('oneDrive') + '...', null, function()
				{
					editorUi.pickFile(App.MODE_ONEDRIVE);
				}, parent);
			}
			else if (editorUi.isModeEnabled(App.MODE_ONEDRIVE))
			{
				menu.addItem(mxResources.get('oneDrive') + ' (' + mxResources.get('loading') + '...)', null, function()
				{
					// do nothing
				}, parent, null, false);
			}

			if (editorUi.isModeReady(App.MODE_M365))
			{
				menu.addItem(mxResources.get('m365') + '...', null, function()
				{
					editorUi.pickFile(App.MODE_M365);
				}, parent);
			}
			else if (editorUi.isModeEnabled(App.MODE_M365))
			{
				menu.addItem(mxResources.get('m365') + ' (' + mxResources.get('loading') + '...)', null, function()
				{
					// do nothing
				}, parent, null, false);
			}

			menu.addSeparator(parent);
			
			if (editorUi.isModeReady(App.MODE_GITHUB))
			{
				menu.addItem(mxResources.get('github') + '...', null, function()
				{
					editorUi.pickFile(App.MODE_GITHUB);
				}, parent);
			}
			
			if (editorUi.isModeReady(App.MODE_GITLAB))
			{
				menu.addItem(mxResources.get('gitlab') + '...', null, function()
				{
					editorUi.pickFile(App.MODE_GITLAB);
				}, parent);
			}

			if (editorUi.isModeReady(App.MODE_TRELLO))
			{
				menu.addItem(mxResources.get('trello') + '...', null, function()
				{
					editorUi.pickFile(App.MODE_TRELLO);
				}, parent);
			}
			else if (editorUi.isModeEnabled(App.MODE_TRELLO))
			{
				menu.addItem(mxResources.get('trello') + ' (' + mxResources.get('loading') + '...)', null, function()
				{
					// do nothing
				}, parent, null, false);
			}
			
			menu.addSeparator(parent);

			if (isLocalStorage && urlParams['browser'] != '0')
			{
				menu.addItem(mxResources.get('browser') + '...', null, function()
				{
					editorUi.pickFile(App.MODE_BROWSER);
				}, parent);
			}
			
			//if (!mxClient.IS_IOS)
			if (urlParams['noDevice'] != '1')
			{
				menu.addItem(mxResources.get('device') + '...', null, function()
				{
					editorUi.pickFile(App.MODE_DEVICE);
				}, parent);
			}

			if (!editorUi.isOffline())
			{
				menu.addSeparator(parent);
				
				menu.addItem(mxResources.get('url') + '...', null, function()
				{
					var dlg = new FilenameDialog(editorUi, '', mxResources.get('open'), function(fileUrl)
					{
						if (fileUrl != null && fileUrl.length > 0)
						{
							if (editorUi.getCurrentFile() == null)
							{
								window.location.hash = '#U' + encodeURIComponent(fileUrl);
							}
							else
							{
								window.geOpenWindow(((mxClient.IS_CHROMEAPP) ?
									'https://app.diagrams.net/' : 'https://' + location.host + '/') +
									window.location.search + '#U' + encodeURIComponent(fileUrl));
							}
						}
					}, mxResources.get('url'));
					editorUi.showDialog(dlg.container, 300, 80, true, true);
					dlg.init();
				}, parent);
			}
		}));
		
		if (Editor.enableCustomLibraries)
		{
			this.put('newLibrary', new Menu(function(menu, parent)
			{
				if (typeof(google) != 'undefined' && typeof(google.picker) != 'undefined')
				{
					if (editorUi.drive != null)
					{
						menu.addItem(mxResources.get('googleDrive') + '...', null, function()
						{
							editorUi.showLibraryDialog(null, null, null, null, App.MODE_GOOGLE);
						}, parent);
					}
					else if (editorUi.isModeEnabled(App.MODE_GOOGLE))
					{
						menu.addItem(mxResources.get('googleDrive') + ' (' + mxResources.get('loading') + '...)', null, function()
						{
							// do nothing
						}, parent, null, false);
					}
				}

				if (editorUi.isModeReady(App.MODE_ONEDRIVE))
				{
					menu.addItem(mxResources.get('oneDrive') + '...', null, function()
					{
						editorUi.showLibraryDialog(null, null, null, null, App.MODE_ONEDRIVE);
					}, parent);
				}
				else if (editorUi.isModeEnabled(App.MODE_ONEDRIVE))
				{
					menu.addItem(mxResources.get('oneDrive') + ' (' + mxResources.get('loading') + '...)', null, function()
					{
						// do nothing
					}, parent, null, false);
				}

				menu.addSeparator(parent);

				if (editorUi.isModeReady(App.MODE_GITHUB))
				{
					menu.addItem(mxResources.get('github') + '...', null, function()
					{
						editorUi.showLibraryDialog(null, null, null, null, App.MODE_GITHUB);
					}, parent);
				}
				
				if (editorUi.isModeReady(App.MODE_TRELLO))
				{
					menu.addItem(mxResources.get('trello') + '...', null, function()
					{
						editorUi.showLibraryDialog(null, null, null, null, App.MODE_TRELLO);
					}, parent);
				}
				else if (editorUi.isModeEnabled(App.MODE_TRELLO))
				{
					menu.addItem(mxResources.get('trello') + ' (' + mxResources.get('loading') + '...)', null, function()
					{
						// do nothing
					}, parent, null, false);
				}
				
				menu.addSeparator(parent);
	
				if (isLocalStorage && urlParams['browser'] != '0')
				{
					menu.addItem(mxResources.get('browser') + '...', null, function()
					{
						editorUi.showLibraryDialog(null, null, null, null, App.MODE_BROWSER);
					}, parent);
				}
				
				//if (!mxClient.IS_IOS)
				if (urlParams['noDevice'] != '1')
				{
					menu.addItem(mxResources.get('device') + '...', null, function()
					{
						editorUi.showLibraryDialog(null, null, null, null, App.MODE_DEVICE);
					}, parent);
				}

				if (urlParams['confLib'] == '1')
				{
					menu.addItem(mxResources.get('confluenceCloud') + '...', null, function()
					{
						editorUi.showLibraryDialog(null, null, null, null, 'CONF_LIB');
					}, parent);
				}
			}));
	
			this.put('openLibraryFrom', new Menu(function(menu, parent)
			{
				if (typeof(google) != 'undefined' && typeof(google.picker) != 'undefined')
				{
					if (editorUi.drive != null)
					{
						menu.addItem(mxResources.get('googleDrive') + '...', null, function()
						{
							editorUi.pickLibrary(App.MODE_GOOGLE);
						}, parent);
					}
					else if (editorUi.isModeEnabled(App.MODE_GOOGLE))
					{
						menu.addItem(mxResources.get('googleDrive') + ' (' + mxResources.get('loading') + '...)', null, function()
						{
							// do nothing
						}, parent, null, false);
					}
				}

				if (editorUi.isModeReady(App.MODE_ONEDRIVE))
				{
					menu.addItem(mxResources.get('oneDrive') + '...', null, function()
					{
						editorUi.pickLibrary(App.MODE_ONEDRIVE);
					}, parent);
				}
				else if (editorUi.isModeEnabled(App.MODE_ONEDRIVE))
				{
					menu.addItem(mxResources.get('oneDrive') + ' (' + mxResources.get('loading') + '...)', null, function()
					{
						// do nothing
					}, parent, null, false);
				}

				menu.addSeparator(parent);
				
				if (editorUi.isModeReady(App.MODE_GITHUB))
				{
					menu.addItem(mxResources.get('github') + '...', null, function()
					{
						editorUi.pickLibrary(App.MODE_GITHUB);
					}, parent);
				}
				
				if (editorUi.isModeReady(App.MODE_GITLAB))
				{
					menu.addItem(mxResources.get('gitlab') + '...', null, function()
					{
						editorUi.pickLibrary(App.MODE_GITLAB);
					}, parent);
				}

				if (editorUi.isModeReady(App.MODE_TRELLO))
				{
					menu.addItem(mxResources.get('trello') + '...', null, function()
					{
						editorUi.pickLibrary(App.MODE_TRELLO);
					}, parent);
				}
				else if (editorUi.isModeEnabled(App.MODE_TRELLO))
				{
					menu.addItem(mxResources.get('trello') + ' (' + mxResources.get('loading') + '...)', null, function()
					{
						// do nothing
					}, parent, null, false);
				}
				
				menu.addSeparator(parent);
	
				if (isLocalStorage && urlParams['browser'] != '0')
				{
					menu.addItem(mxResources.get('browser') + '...', null, function()
					{
						editorUi.pickLibrary(App.MODE_BROWSER);
					}, parent);
				}
				
				//if (!mxClient.IS_IOS)
				if (urlParams['noDevice'] != '1')
				{
					menu.addItem(mxResources.get('device') + '...', null, function()
					{
						editorUi.pickLibrary(App.MODE_DEVICE);
					}, parent);
				}
	
				if (!editorUi.isOffline())
				{
					menu.addSeparator(parent);
					
					menu.addItem(mxResources.get('url') + '...', null, function()
					{
						var dlg = new FilenameDialog(editorUi, '', mxResources.get('open'), function(fileUrl)
						{
							if (fileUrl != null && fileUrl.length > 0 && editorUi.spinner.spin(document.body, mxResources.get('loading')))
							{
								var realUrl = fileUrl;
								
								if (!editorUi.editor.isCorsEnabledForUrl(fileUrl))
								{
									realUrl = PROXY_URL + '?url=' + encodeURIComponent(fileUrl);
								}
								
								// Uses proxy to avoid CORS issues
								mxUtils.get(realUrl, function(req)
								{
									if (req.getStatus() >= 200 && req.getStatus() <= 299)
									{
										editorUi.spinner.stop();
										
										try
										{
											editorUi.loadLibrary(new UrlLibrary(
												editorUi, req.getText(), fileUrl));
											editorUi.showSidebar();
										}
										catch (e)
										{
											editorUi.handleError(e, mxResources.get('errorLoadingFile'));
										}
									}
									else
									{
										editorUi.spinner.stop();
										editorUi.handleError(null, mxResources.get('errorLoadingFile'));
									}
								}, function()
								{
									editorUi.spinner.stop();
									editorUi.handleError(null, mxResources.get('errorLoadingFile'));
								});
							}
						}, mxResources.get('url'));
						editorUi.showDialog(dlg.container, 300, 80, true, true);
						dlg.init();
					}, parent);
				}
				
				if (urlParams['confLib'] == '1')
				{
					menu.addSeparator(parent);
					
					menu.addItem(mxResources.get('confluenceCloud') + '...', null, function()
					{
						editorUi.showRemotelyStoredLibrary(mxResources.get('libraries'));
					}, parent);
				}
			}));
		}

		// Overrides edit menu to add find, copyAsImage editGeometry
		this.put('edit', new Menu(mxUtils.bind(this, function(menu, parent)
		{
			this.addMenuItems(menu, ['undo', 'redo', '-', 'cut', 'copy', 'copyAsImage', 'copyAsSvg', 'paste',
				'delete', '-', 'duplicate', '-', 'findReplace', '-', 'editData', 'editTooltip', 'editNote', '-',
				'editStyle',  'editGeometry', 'editPolygon', 'editConnectionPoints', '-', 'edit', '-',
				'editLink', 'openLink', '-', 'selectVertices', 'selectEdges', 'selectAll', 'selectNone', '-',
				'lockUnlock'], parent);
		})));

		// Shows the comments window, creating it if needed, and optionally
		// scrolls to the comments of a cell or starts a comment anchored
		// to a cell (also used by the comment icons on the cells and by
		// the popup menu)
		this.showCommentsWindow = mxUtils.bind(this, function(scrollToCellId, newCommentAnchor)
		{
			if (this.commentsWindow == null)
			{
				var saved = mxSettings.getWindowState('comments');
				var cmx = (saved != null && saved.x != null) ? saved.x :
					document.body.offsetWidth - 380;
				var cmy = (saved != null && saved.y != null) ? saved.y : 120;
				var cmw = (saved != null && saved.w != null) ? saved.w : 300;
				var cmh = (saved != null && saved.h != null) ? saved.h : 350;

				this.commentsWindow = new CommentsWindow(editorUi, cmx, cmy, cmw, cmh);
				this.commentsWindow.window.addListener('show', function()
				{
					editorUi.fireEvent(new mxEventObject('comments'));
				});
				this.commentsWindow.window.addListener('hide', function()
				{
					editorUi.fireEvent(new mxEventObject('comments'));
				});

				editorUi.installWindowPersistence('comments', this.commentsWindow);

				if (saved != null)
				{
					editorUi.restoreWindowState('comments', this.commentsWindow);
				}

				editorUi.fireEvent(new mxEventObject('comments'));
			}
			else if (!this.commentsWindow.window.isVisible())
			{
				// Shows the cached comments and refreshes them in the
				// background
				this.commentsWindow.refreshComments();
			}

			this.commentsWindow.window.setVisible(true);
			this.commentsWindow.refreshCommentsTime();

			if (scrollToCellId != null)
			{
				// The comments of the cell are shown and flash, also in
				// a window that was minimized (which it keeps otherwise)
				if (this.commentsWindow.window.minimized)
				{
					this.commentsWindow.window.toggleMinimized();
				}

				this.commentsWindow.scrollToCell(scrollToCellId);
			}

			if (newCommentAnchor != null)
			{
				this.commentsWindow.startNewComment(newCommentAnchor);
			}
		});

		var action = editorUi.actions.addAction('comments', mxUtils.bind(this, function()
		{
			if (this.commentsWindow != null && this.commentsWindow.window.isVisible())
			{
				this.commentsWindow.window.setVisible(false);
			}
			else
			{
				this.showCommentsWindow();
			}
		}));
		action.setToggleAction(true);
		action.setSelectedCallback(mxUtils.bind(this, function() { return this.commentsWindow != null && this.commentsWindow.window.isVisible(); }));

		// Destroys comments window to force update or disable if not supported
		editorUi.editor.addListener('fileLoaded', mxUtils.bind(this, function()
		{
			if (this.commentsWindow != null)
			{
				this.commentsWindow.destroy();
				this.commentsWindow = null;
			}
		}));
		
		// Extends toolbar dropdown
		var viewPanelsMenu = this.get('viewPanels');
		
		viewPanelsMenu.funct = function(menu, parent)
		{
			editorUi.menus.addMenuItems(menu, ['toggleShapes', 'format', 'ruler', '-',
				'findReplace', 'layers', 'tags', 'outline', 'textOutline'], parent);

			// Comments opens a window so it shares the section with the panels
			if (editorUi.commentsSupported())
			{
				editorUi.menus.addMenuItems(menu, ['comments'], parent);
			}

			editorUi.menus.addCollaborationItems(menu, parent);
			editorUi.menus.addMenuItems(menu, ['-', 'fullscreen'], parent);
		};

		// Overrides view menu to add search and scratchpad
		this.put('view', new Menu(mxUtils.bind(this, function(menu, parent)
		{
			if (Editor.currentTheme == 'simple' && Editor.isSimpleModern != null &&
				Editor.isSimpleModern() && editorUi.addSimpleMenuHead != null)
			{
				// The new look has the toggles of the shell under … › Show, so
				// View starts with the panels (docs/claude/fusion-panels.md)
				if (parent != null && parent.div == null)
				{
					menu.createSubmenu(parent);
				}

				// In the order of the rail
				editorUi.addSimpleMenuHead(menu, parent, mxResources.get('panels'));
				editorUi.menus.addMenuItems(menu, ['findReplace', 'layers', 'tags'], parent);

				// The data of the selection (the host Data, SimplePageData.js)
				if (editorUi.isSimpleMenuItemVisible('editData'))
				{
					editorUi.menus.addMenuItems(menu, ['dataPanel'], parent);
				}

				if (editorUi.commentsSupported())
				{
					editorUi.menus.addMenuItems(menu, ['comments'], parent);
				}

				editorUi.menus.addMenuItems(menu, ['textOutline', 'animation'], parent);

				// Action shows the actions of the link of the selection
				// (addSimpleActionPanelAction in SimpleWindows.js), which
				// writes links as Edit Link
				if (editorUi.isSimpleMenuItemVisible('editLink'))
				{
					editorUi.menus.addMenuItems(menu, ['actionPanel'], parent);
				}

				editorUi.menus.addMenuItems(menu, ['-', 'outline', 'search'], parent);

				if (isLocalStorage || mxClient.IS_CHROMEAPP)
				{
					var item = editorUi.menus.addMenuItem(menu, 'scratchpad', parent);

					if (!editorUi.isOffline() || mxClient.IS_CHROMEAPP || EditorUi.isElectronApp)
					{
						editorUi.menus.addLinkToItem(item, 'https://www.drawio.com/doc/faq/scratchpad');
					}
				}

				this.addCollaborationItems(menu, parent);
				this.addMenuItems(menu, ['-', 'readOnly', 'fullscreen'], parent);
			}
			else if (Editor.currentTheme == 'simple')
			{
				editorUi.menus.addMenuItems(menu, ['toggleShapes', 'format'], parent);

				// Rail of the hosts of the right panel in the new look (phones
				// have no rail)
				if (Editor.isSimpleModern != null && Editor.isSimpleModern() &&
					(editorUi.isSimplePhone == null || !editorUi.isSimplePhone()))
				{
					editorUi.menus.addMenuItems(menu, ['toolRail'], parent);
				}
	
				if (editorUi.isPageMenuVisible())
				{
					editorUi.menus.addMenuItems(menu, ['pageTabs'], parent);
				}

				editorUi.menus.addMenuItems(menu, ['ruler', '-', 'search'], parent);

				if (isLocalStorage || mxClient.IS_CHROMEAPP)
				{
					var item = editorUi.menus.addMenuItem(menu, 'scratchpad', parent);
					
					if (!editorUi.isOffline() || mxClient.IS_CHROMEAPP || EditorUi.isElectronApp)
					{
						editorUi.menus.addLinkToItem(item, 'https://www.drawio.com/doc/faq/scratchpad');
					}
				}

				if (editorUi.isUsedShapesEnabled != null && editorUi.isUsedShapesEnabled())
				{
					editorUi.menus.addMenuItems(menu, ['inThisDiagram'], parent);
				}
				
				editorUi.menus.addMenuItems(menu, ['-', 'findReplace',
					'layers', 'tags', 'outline', 'textOutline'], parent);
				
				// Comments opens a window so it shares the section with the panels
				if (editorUi.commentsSupported())
				{
					editorUi.menus.addMenuItems(menu, ['comments'], parent);
				}

				this.addCollaborationItems(menu, parent);

				// Read-only directly above Fullscreen: a drag pans there instead of
				// the rubber band (EditorUi.isReadOnlyPanEnabled; the driver,
				// 24 November 2026). Select (V) and the Hand tool (H) are above it
				// only while the top bar has no Hand button (windows narrower than
				// simpleHandToolMinWidth; the driver, 22 November 2026), checked as
				// the menu opens, as the pair of the top bar (the driver, 25
				// November 2026)
				var items = ['-'];

				if (editorUi.isHandToolEnabled() && (editorUi.isSimpleHandButtonShown == null ||
					!editorUi.isSimpleHandButtonShown()))
				{
					items.push('selectTool', 'handTool');
				}

				this.addMenuItems(menu, items.concat(['readOnly', 'fullscreen']), parent);
			}
			else
			{
				this.addMenuItems(menu, (['format', 'outline', 'textOutline', 'layers', 'tags']).
					concat((editorUi.commentsSupported()) ?
					['comments', '-'] : ['-']));
				
				this.addMenuItems(menu, ['-', 'search'], parent);
				
				if (isLocalStorage || mxClient.IS_CHROMEAPP)
				{
					var item = this.addMenuItem(menu, 'scratchpad', parent);
					
					if (!editorUi.isOffline() || mxClient.IS_CHROMEAPP || EditorUi.isElectronApp)
					{
						this.addLinkToItem(item, 'https://www.drawio.com/doc/faq/scratchpad');
					}
				}

				if (editorUi.isUsedShapesEnabled != null && editorUi.isUsedShapesEnabled())
				{
					this.addMenuItems(menu, ['inThisDiagram'], parent);
				}
				
				this.addMenuItems(menu, ['toggleShapes', '-', 'pageView', 'pageScale']);
				this.addSubmenu('units', menu, parent);
				menu.addSeparator(parent);

				if (editorUi.isPageMenuVisible())
				{
					editorUi.menus.addMenuItems(menu, ['pageTabs'], parent);
				}

				this.addMenuItems(menu, ['ruler', '-', 'tooltips', 'animations'], parent);

				if (editorUi.isZoomWheelMenuVisible())
				{
					this.addMenuItems(menu, ['zoomWheel'], parent);
				}

				this.addMenuItems(menu, ['-', 'grid', 'guides', '-', 'connectionArrows',
					'connectionPoints', '-', 'resetView', 'zoomIn', 'zoomOut', '-', 'readOnly'], parent);

				if (urlParams['sketch'] != '1')
				{
					this.addMenuItems(menu, ['fullscreen'], parent);
				}
			}
		})));

		// Edit cell menu
		this.put('editCell', new Menu(mxUtils.bind(this, function(menu, parent)
		{
			// Last entry edits cell label
			this.addMenuItems(menu, ['editLink', 'editShape', 'editImage', 'crop', '-',
				'editData', 'copyData', 'pasteData', '-', 'editPolygon'], parent);
			// This submenu is only opened from the context menu, whose
			// trigger point is the location of the new connection point
			this.addConnectionPointMenuItem(menu, graph.getSelectionCell(), parent);
			this.addMenuItems(menu, ['editConnectionPoints', 'editGeometry', '-',
				'editTooltip', 'editNote', 'editStyle', '-', 'edit'], parent);
		})));
				
		// Current page menu
		this.put('currentPage', new Menu(mxUtils.bind(this, function(menu, parent)
		{
			var page = editorUi.currentPage;

			if (page != null)
			{
				this.addMenuItems(menu, ['renamePage'], parent);

				if (editorUi.pages.length > 1)
				{
					editorUi.menus.addSubmenu('movePage', menu, parent, mxResources.get('move'));
				}

				if (editorUi.isPageGroupsEnabled())
				{
					editorUi.menus.addSubmenu('pageGroup', menu, parent, mxResources.get('group'));
				}

				this.addMenuItems(menu, ['-', 'duplicatePage'], parent);

				if (urlParams['embed'] != 1)
				{
					if (!mxClient.IS_CHROMEAPP && !EditorUi.isElectronApp && editorUi.getServiceName() == 'draw.io')
					{
						menu.addItem(mxResources.get('openInNewWindow'), null, mxUtils.bind(this, function()
						{
							editorUi.editor.editAsNew(editorUi.getFileData(true, null, null, null, true, true));
						}), parent);
					}
				}

				// Last and apart, as in the menu of the page tab
				editorUi.addRemovePageMenuItem(menu, parent);
			}
		})));

		// Pages menu
		this.put('pages', new Menu(mxUtils.bind(this, function(menu, parent)
		{
			var page = editorUi.currentPage;

			// Pages in groups are added to a submenu for each group
			var groups = editorUi.isPageGroupsEnabled();

			if (!editorUi.editor.graph.isLightboxView())
			{
				this.addMenuItems(menu, (groups) ? ['insertPage', 'insertPageGroup', '-'] :
					['insertPage', '-'], parent);
			}

			if (editorUi.pages != null)
			{
				var groupItem = null;
				var lastGroup = null;

				for (var i = 0; i < editorUi.pages.length; i++)
				{
					(mxUtils.bind(this, function(index)
					{
						var group = (groups) ? editorUi.pages[index].getGroup() : null;
						var item = null;

						if (group != lastGroup)
						{
							groupItem = (group != null) ? menu.addItem(group, null, null, parent) : null;
							lastGroup = group;

							// The group of the item for other views of the pages
							// (eg. the grid of the sheet of Fusion on phones)
							if (groupItem != null)
							{
								groupItem.menuPageGroup = group;
							}
						}

						var itemParent = (groupItem != null) ? groupItem : parent;

						if (editorUi.pages[index] == page && !editorUi.editor.graph.isLightboxView() &&
							editorUi.editor.graph.isEnabled())
						{
							item = editorUi.menus.addSubmenu('currentPage', menu, itemParent,
								editorUi.getShortPageName(page));
						}
						else
						{
							item = menu.addItem(editorUi.getShortPageName(editorUi.pages[index]),
								null, mxUtils.bind(this, function()
							{
								editorUi.selectPage(editorUi.pages[index]);
							}), itemParent);
						}

						// The page of the item for other views of the pages
						item.menuPage = editorUi.pages[index];

						var id = editorUi.pages[index].getId();
						item.setAttribute('title', editorUi.pages[index].getName() +
							' (' + (index + 1) + '/' + editorUi.pages.length + ')' +
							((id != null) ? ' [' + id + ']' : ''));
						
						// Adds checkmark to current page and its group
						if (editorUi.pages[index] == page)
						{
							menu.addCheckmark(item, Editor.checkmarkImage);

							if (groupItem != null)
							{
								menu.addCheckmark(groupItem, Editor.checkmarkImage);
							}
						}
					}))(i);
				}

				if (!editorUi.editor.graph.isLightboxView())
				{
					menu.addSeparator(parent);
					this.addPagesMenuActions(menu, parent);
				}
			}
		})));
		
		if (EditorUi.isElectronApp)
		{
			var enableSpellCheck = urlParams['enableSpellCheck'] == '1';

			var spellCheckAction = editorUi.actions.addAction('spellCheck', function()
			{
				editorUi.toggleSpellCheck();
				enableSpellCheck = !enableSpellCheck;
				editorUi.alert(mxResources.get('restartForChangeRequired'));
			});
			
			spellCheckAction.setToggleAction(true);
			spellCheckAction.setSelectedCallback(function() { return enableSpellCheck; });

			var enableStoreBkp = urlParams['enableStoreBkp'] == '1';

			var storeBkpAction = editorUi.actions.addAction('autoBkp', function()
			{
				editorUi.toggleStoreBkp();
				enableStoreBkp = !enableStoreBkp;
			});
			
			storeBkpAction.setToggleAction(true);
			storeBkpAction.setSelectedCallback(function() { return enableStoreBkp; });

			var enableGoogleFonts = urlParams['isGoogleFontsEnabled'] == '1';
			
			var googleFontsAction = editorUi.actions.addAction('googleFonts', function()
			{
				editorUi.toggleGoogleFonts();
				enableGoogleFonts = !enableGoogleFonts;
				editorUi.alert(mxResources.get('restartForChangeRequired'));
			});

			googleFontsAction.setToggleAction(true);
			googleFontsAction.setSelectedCallback(function() { return enableGoogleFonts; });

			var autoUpdate = urlParams['autoUpdate'] == '1';

			var autoUpdateAction = editorUi.actions.addAction('autoUpdate', function()
			{
				editorUi.toggleAutoUpdate();
				autoUpdate = !autoUpdate;
			});

			autoUpdateAction.setToggleAction(true);
			autoUpdateAction.setSelectedCallback(function() { return autoUpdate; });

			// A setting that the company configuration of the desktop app
			// enforces shows the enforced value, is disabled and says why: the
			// desktop app does not change it, so its checkmark never flips
			// (jgraph/drawio-desktop#2461). Without a company configuration
			// nothing changes.
			var lockCompanySetting = function(action, key, value)
			{
				if (EditorUi.isCompanyEnforced(key))
				{
					var enforced = EditorUi.getCompanyEnforced()[key];
					var selected = (typeof enforced === 'boolean') ? enforced : value;

					action.funct = function() {};
					action.setEnabled(false);
					action.setSelectedCallback(function() { return selected; });
					action.getDisabledReason = function()
					{
						return mxResources.get('managedByOrganization', null,
							'Managed by your organization');
					};
				}
			};

			lockCompanySetting(spellCheckAction, 'enableSpellCheck', enableSpellCheck);
			lockCompanySetting(storeBkpAction, 'enableStoreBkp', enableStoreBkp);
			lockCompanySetting(googleFontsAction, 'isGoogleFontsEnabled', enableGoogleFonts);
			lockCompanySetting(autoUpdateAction, 'autoUpdate', autoUpdate);

			// Older desktop builds do not pass autoUpdate and have no handler for it
			var desktopItems = ['-', 'googleFonts', 'spellCheck', 'autoBkp', 'drafts'];

			if (urlParams['autoUpdate'] != null && urlParams['disableUpdate'] != '1')
			{
				desktopItems.push('autoUpdate');
			}

			editorUi.actions.addAction('openDevTools', function()
			{
				editorUi.openDevTools();
			});

			editorUi.actions.addAction('drafts...', function()
			{
				var dlg = new FilenameDialog(editorUi, (EditorUi.draftSaveDelay / 1000) + '',
					mxResources.get('apply'), mxUtils.bind(this, function(newValue)
				{
					var val = parseInt(newValue);
					
					if (val >= 0)
					{
						EditorUi.draftSaveDelay = val * 1000;
						EditorUi.enableDrafts = val > 0;  //Disable if zero
						mxSettings.setDraftSaveDelay(val);
						mxSettings.save();		
					}
				}), mxResources.get('draftSaveInt'));
				editorUi.showDialog(dlg.container, 320, 80, true, true);
				dlg.init();
			});
		}
		
		var langMenu = this.get('language');

		this.put('extras', new Menu(mxUtils.bind(this, function(menu, parent)
		{
			// Compatiblity code for live UI switch and static UI
			if (Editor.currentTheme == 'simple' ||
				Editor.currentTheme == 'sketch' ||
				Editor.currentTheme == 'min')
			{
				if ((urlParams['embed'] != '1' || urlParams['atlas'] == '1') &&
					urlParams['extAuth'] != '1' && urlParams['embedInline'] != '1')
				{
					editorUi.menus.addSubmenu('appearance', menu, parent);
				}
				
				if (langMenu != null && (urlParams['embed'] != '1' || urlParams['lang'] == null))
				{
					editorUi.menus.addSubmenu('language', menu, parent);
				}
				
				if (editorUi.isThemeMenuVisible())
				{
					editorUi.menus.addSubmenu('theme', menu, parent);
				}

				menu.addSeparator(parent);

				editorUi.menus.addSubmenu('units', menu, parent);
				this.addSubmenu('diagramLanguage', menu, parent);
				editorUi.menus.addMenuItems(menu, ['-', 'collapseExpand',
					'animations', 'tooltips'], parent);

				if (editorUi.isZoomWheelMenuVisible())
				{
					editorUi.menus.addMenuItems(menu, ['zoomWheel'], parent);
				}

				if (Editor.currentTheme != 'simple')
				{
					editorUi.menus.addMenuItems(menu, ['ruler'], parent);

					// Collaboration items are in the view menu in the simple theme
					this.addCollaborationItems(menu, parent);
				}

				if (EditorUi.isElectronApp)
				{
					editorUi.menus.addMenuItems(menu, desktopItems, parent);
				}

				menu.addSeparator(parent);

				if (editorUi.mode != App.MODE_ATLAS)
				{
					editorUi.menus.addMenuItem(menu, 'configuration', parent);
				}

				if (editorUi.isOrganizationAdminVisible != null && editorUi.isOrganizationAdminVisible())
				{
					editorUi.menus.addMenuItem(menu, 'organizationAdmin', parent);
				}

				// All settings... as the last item of Simple (the Settings dialog
				// of SettingsLayouts.js, which shows this menu without it): where
				// Menus.addMenu shows this menu it adds the item after the items
				// that plugins add, see allSettingsPlace
				if (!this.allSettingsMenu && editorUi.isAllSettingsShown != null &&
					editorUi.isAllSettingsShown())
				{
					if (this.allSettingsPlace != null)
					{
						this.allSettingsPlace.count = menu.itemCount;
						this.allSettingsPlace.separator = (parent || menu).willAddSeparator == true;
					}
					else
					{
						editorUi.menus.addMenuItem(menu, 'allSettings', parent);
					}
				}

				// Adds trailing separator in case new plugin entries are added
				menu.addSeparator(parent);
			}
			else
			{
				if (urlParams['embed'] != '1' || urlParams['atlas'] == '1')
				{
					editorUi.menus.addSubmenu('appearance', menu, parent);
				}

				if (urlParams['embed'] != '1' || urlParams['lang'] == null)
				{
					this.addSubmenu('language', menu, parent);
				}
				
				if (editorUi.isThemeMenuVisible())
				{
					this.addSubmenu('theme', menu, parent);
				}

				if (EditorUi.isElectronApp)
				{
					this.addMenuItems(menu, desktopItems, parent);
				}

				menu.addSeparator(parent);

				if (typeof(DrawioMathJax) !== 'undefined')
				{
					var item = this.addMenuItem(menu, 'mathematicalTypesetting', parent);

					if (!editorUi.isOffline() || mxClient.IS_CHROMEAPP || EditorUi.isElectronApp)
					{
						this.addLinkToItem(item, 'https://www.drawio.com/doc/faq/math-typesetting');
					}
				}
				
				if (urlParams['embed'] != '1')
				{
					this.addMenuItems(menu, ['autosave'], parent);
				}

				this.addMenuItems(menu, ['collapseExpand'], parent);

				if (urlParams['embed'] != '1')
				{
					this.addCollaborationItems(menu, parent);
				}

				this.addMenuItems(menu, ['-'], parent);
				this.addSubmenu('diagramLanguage', menu, parent);
				this.addMenuItems(menu, ['editDiagram', '-'], parent);

				if (!editorUi.isOfflineApp() && isLocalStorage)
				{
					this.addMenuItem(menu, 'plugins', parent);
				}
	
				this.addMenuItems(menu, ['configuration'], parent);

				if (editorUi.isOrganizationAdminVisible != null && editorUi.isOrganizationAdminVisible())
				{
					this.addMenuItems(menu, ['organizationAdmin'], parent);
				}

				// All settings... as the last item of Classic and Atlas, as in
				// Simple above (the driver, 16 December 2026); the menubar
				// (createMenubar of grapheditor) shows this menu without
				// Menus.addMenu, there appendPluginMenuItems adds the item after
				// the items of plugins (SettingsLayouts.js)
				if (!this.allSettingsMenu && editorUi.isAllSettingsShown != null &&
					editorUi.isAllSettingsShown())
				{
					var place = (this.allSettingsPlace != null) ? this.allSettingsPlace : {};
					place.count = menu.itemCount;
					place.separator = (parent || menu).willAddSeparator == true;

					if (this.allSettingsPlace == null)
					{
						menu.allSettingsPlace = place;
					}
				}
			}
		})));

		this.put('movePage', new Menu(mxUtils.bind(this, function(menu, parent)
		{
			var currentPage = editorUi.currentPage;
			var current = editorUi.getPageIndex(currentPage);

			if (editorUi.pages != null)
			{
				for (var i = 0; i < editorUi.pages.length; i++)
				{
					if (i != current)
					{
						(function(index)
						{
							menu.addItem(editorUi.getShortPageName(editorUi.pages[index]), null, function()
							{
								var target = editorUi.pages[index];

								// Takes the place and the group of the page
								if (editorUi.isPageGroupsEnabled() && target != null)
								{
									editorUi.movePageToGroup(current, index, target.getGroup());
								}
								else
								{
									editorUi.movePage(current, index);
								}

								editorUi.scrollToPage(currentPage, true);
							}, parent);
						})(i);
					}
				}
			}
		})));

		this.put('pageGroup', new Menu(mxUtils.bind(this, function(menu, parent)
		{
			var page = editorUi.currentPage;

			if (page != null)
			{
				var groups = editorUi.getPageGroups();

				for (var i = 0; i < groups.length; i++)
				{
					(function(group)
					{
						var item = menu.addItem(group, null, function()
						{
							editorUi.setPageGroup(page, group);
						}, parent);

						if (page.getGroup() == group)
						{
							menu.addCheckmark(item, Editor.checkmarkImage);
						}
					})(groups[i]);
				}

				menu.addSeparator(parent);

				menu.addItem(mxResources.get('new') + '...', null, function()
				{
					editorUi.addPageGroup(page);
				}, parent);

				menu.addItem(mxResources.get('removeFromGroup'), null, function()
				{
					editorUi.setPageGroup(page, null);
				}, parent, null, page.getGroup() != null);
			}
		})));

		this.put('share', new Menu(mxUtils.bind(this, function(menu, parent)
		{
			// Simple has the order of Fusion: Share, Publish and Export, then
			// Presentation mode and Explore (the driver, 13 November 2026; the
			// switch shareMenu of Editor.featureDefaults), and so do the Share
			// button of Classic and Share ▸ of the File menu of Sketch, Minimal
			// and Atlas (22 November 2026, isShareSubmenu). Fusion adds its own
			// items (addSimpleShareItems) and keeps these where it has no menu
			// of its own (embeds)
			if (Editor.isFeatureEnabled('shareMenu') && Editor.getFeatureTheme() != 'fusion')
			{
				this.addShareMenuItems(menu, parent);
			}
			else
			{
				this.addShareNetworkStatus(menu, parent);

				if (!editorUi.isStandaloneApp())
				{
					editorUi.menus.addMenuItems(menu, ['share'], parent);
				}

				this.addMenuItem(menu, 'publishLink', parent, null,
					null, mxResources.get('publish') + '...');

				if (this.isPresentationModeShown())
				{
					this.addMenuItem(menu, 'presentationMode', parent);
				}

				this.addMenuItem(menu, 'exploreMode', parent);

				if (editorUi.getMainUser() != null)
				{
					this.addMenuItems(menu, ['accounts'], parent);
				}
			}
		})));

		this.put('diagram', new Menu(mxUtils.bind(this, function(menu, parent)
		{
			var file = editorUi.getCurrentFile();

			if (Editor.currentTheme != 'simple')
			{
				editorUi.menus.addSubmenu('extras', menu, parent, mxResources.get('settings'));
				menu.addSeparator(parent);
			}

			// Compatiblity code for live UI switch and static UI
			var sketchTheme = Editor.currentTheme == 'simple' ||
				Editor.currentTheme == 'sketch';
			
			if (mxClient.IS_CHROMEAPP || EditorUi.isElectronApp)
			{
				editorUi.menus.addMenuItems(menu, ['new', 'open'], parent);
				editorUi.menus.addSubmenu('openRecent', menu, parent);
				editorUi.menus.addMenuItems(menu,
					['-', 'synchronize', 'properties', '-',
					'save', 'saveAs', '-'], parent);
			}
			else if (editorUi.mode == App.MODE_ATLAS)
			{
				if (urlParams['noSaveBtn'] != '1' &&
					urlParams['embedInline'] != '1')
				{
					editorUi.menus.addMenuItems(menu, ['-', 'save'], parent);
				}
				
				editorUi.menus.addMenuItems(menu, ['saveAndExit'], parent);

				if (file != null && file.isRevisionHistorySupported())
				{
					editorUi.menus.addMenuItems(menu, ['revisionHistory'], parent);
				}
				
				menu.addSeparator(parent);
			}
			else if (urlParams['noFileMenu'] != '1')
			{
				// The File button of Simple Modern shows the items of File directly
				// (addMenu adds the items of plugins), except in embeds, where File
				// repeats items of this menu
				if (editorUi.simpleFileMenu && urlParams['embed'] != '1')
				{
					// A hidden File stays hidden (hideMenuItems, see addSubmenu)
					if (editorUi.menus.hiddenMenuItems == null ||
						!editorUi.menus.hiddenMenuItems['file'])
					{
						editorUi.menus.addMenu('file', menu, parent);
					}
				}
				else
				{
					editorUi.menus.addSubmenu('file', menu, parent);
				}

				menu.addSeparator(parent);

				if (Editor.currentTheme == 'min')
				{
					editorUi.menus.addMenuItems(menu, ['toggleShapes', 'format',
						'layers', 'tags', 'textOutline', '-', 'findReplace'], parent);
			
					if (editorUi.commentsSupported())
					{
						editorUi.menus.addMenuItems(menu, ['comments'], parent);
					}
					
					menu.addSeparator(parent);
				}
			}
			
			// Simple has one export entry in File and … (addSimpleExportEntry)
			if (typeof editorUi.addSimpleExportEntry === 'function' && Editor.isSimpleClassic()) // SIMPLE-CLASSIC
			{
				editorUi.addSimpleExportEntry(menu, parent);
			}
			else
			{
				editorUi.menus.addExportEntry(menu, parent);
			}

			if (mxClient.IS_CHROMEAPP || EditorUi.isElectronApp || editorUi.getServiceName() == 'atlassian')
			{
				editorUi.menus.addMenuItems(menu, ['import'], parent);
			}
			else if (urlParams['noFileMenu'] != '1')
			{
				editorUi.menus.addSubmenu('importFrom', menu, parent);
			}
	
			if (Editor.currentTheme != 'simple' && Editor.currentTheme != 'min')
			{
				editorUi.menus.addMenuItems(menu, ['-',  'findReplace'], parent);
		
				if (editorUi.commentsSupported())
				{
					editorUi.menus.addMenuItems(menu, ['comments', '-'], parent);
				}

				editorUi.menus.addMenuItems(menu, ['toggleShapes', 'format',
					'layers', 'tags', 'textOutline', '-'], parent);
				editorUi.menus.addMenuItems(menu, ['pageSetup'], parent);
			}
			else if (Editor.currentTheme != 'min')
			{
				this.addMenuItems(menu, ['-'], parent);
				this.addSubmenu('newLibrary', menu, parent);
				this.addSubmenu('openLibraryFrom', menu, parent);
			}

			// Sketch already shows pageSetup just above; keep it adjacent to
			// print without a separator. Simple/min add pageSetup here.
			if (Editor.currentTheme != 'sketch')
			{
				menu.addSeparator(parent);
			}

			// Page setup of Simple Modern is in the page view (and Print)
			if (Editor.currentTheme == 'min' || Editor.isSimpleClassic()) // SIMPLE-CLASSIC
			{
				editorUi.menus.addMenuItems(menu, ['pageSetup'], parent);
			}

			// Cannot use print in standalone mode on iOS as we cannot open new windows
			if (urlParams['noFileMenu'] != '1' && (!mxClient.IS_IOS || !navigator.standalone))
			{
				editorUi.menus.addMenuItems(menu, ['print'], parent);
			}
	
			if (!sketchTheme && Editor.currentTheme != 'min')
			{
				if (file != null && editorUi.fileNode != null && urlParams['embedInline'] != '1')
				{
					this.addMenuItems(menu, ['-', 'properties']);
				}
			}
	
			menu.addSeparator(parent);
			
			// Settings and Help of Simple Modern are in its … menu
			if (Editor.currentTheme == 'simple' && !editorUi.simpleFileMenu)
			{
				editorUi.menus.addSubmenu('extras', menu, parent, mxResources.get('settings'));
				menu.addSeparator(parent);
			}

			if (!editorUi.simpleFileMenu)
			{
				editorUi.menus.addSubmenu('help', menu, parent);
				menu.addSeparator(parent);
			}

			if (urlParams['embed'] == '1')
			{
				if (urlParams['noSaveBtn'] != '1' &&
					urlParams['embedInline'] != '1')
				{
					editorUi.menus.addMenuItems(menu, ['save'], parent);
				}
				
				if (urlParams['saveAndExit'] == '1' || 
					(urlParams['noSaveBtn'] == '1' &&
					urlParams['saveAndExit'] != '0'))
				{
					editorUi.menus.addMenuItems(menu, ['saveAndExit'], parent);
					
					if (file != null && file.isRevisionHistorySupported())
					{
						editorUi.menus.addMenuItems(menu, ['revisionHistory'], parent);
					}
				}
			}

			if (urlParams['embed'] == '1' || editorUi.mode == App.MODE_ATLAS)
			{
				if (urlParams['noExitBtn'] != '1' || editorUi.mode == App.MODE_ATLAS)
				{
					editorUi.menus.addMenuItems(menu, ['exit'], parent);
				}
			}
			
			if (urlParams['embed'] != '1' && file != null && typeof AtlasFile == 'undefined') // Exclude Atlasian plugin
			{
				editorUi.menus.addMenuItems(menu, ['-', 'close'], parent);
			}
		})));

		this.put('save', new Menu(mxUtils.bind(this, function(menu, parent)
		{
			var file = editorUi.getCurrentFile();
			
			if (file != null && (file.constructor == DriveFile || file.constructor == OneDriveFile))
			{
				editorUi.menus.addMenuItems(menu, ['save', 'makeCopy', '-', 'rename', 'moveToFolder'], parent);
			}
			else
			{
				editorUi.menus.addMenuItems(menu, ['save', 'saveAs', '-', 'rename'], parent);
				this.addMenuItems(menu, [(editorUi.isOfflineApp()) ? 'upload' : 'makeCopy'], parent);
			}
			
			editorUi.menus.addMenuItems(menu, ['-', 'autosave'], parent);
	
			if (file != null && file.isRevisionHistorySupported())
			{
				editorUi.menus.addMenuItems(menu, ['-', 'revisionHistory'], parent);
			}
		})));

		this.put('file', new Menu(mxUtils.bind(this, function(menu, parent)
		{
			// Compatiblity code for live UI switch and static UI
			var minTheme = Editor.currentTheme == 'simple' ||
				Editor.currentTheme == 'sketch' ||
				Editor.currentTheme == 'min';

			if (urlParams['embed'] == '1')
			{
				this.addSubmenu('importFrom', menu, parent);
				this.addExportEntry(menu, parent);

				// Export... may be followed by Embed ▸ (addExportEntry)
				if (this.exportEmbedItem == null)
				{
					this.addSubmenu('embed', menu, parent);
				}

				if (urlParams['libraries'] == '1')
				{
					this.addMenuItems(menu, ['-'], parent);
					this.addSubmenu('newLibrary', menu, parent);
					this.addSubmenu('openLibraryFrom', menu, parent);
				}
				
				if (editorUi.isRevisionHistorySupported())
				{
					this.addMenuItems(menu, ['-', 'revisionHistory'], parent);
				}
				
				this.addMenuItems(menu, ['-', 'pageSetup', 'print', '-', 'rename'], parent);
				
				if (urlParams['embedInline'] != '1')
				{
					if (urlParams['noSaveBtn'] == '1')
					{
						if (urlParams['saveAndExit'] != '0')
						{
							this.addMenuItems(menu, ['saveAndExit'], parent);
						}
					}
					else
					{
						this.addMenuItems(menu, ['save'], parent);
						
						if (urlParams['saveAndExit'] == '1')
						{
							this.addMenuItems(menu, ['saveAndExit'], parent);
						}
					}
				}
				
				if (urlParams['noExitBtn'] != '1')
				{
					this.addMenuItems(menu, ['exit'], parent);
				}
			}
			else if (minTheme)
			{
				var file = editorUi.getCurrentFile();
				editorUi.menus.addMenuItems(menu, ['new'], parent);

				if (editorUi.isMyDiagramsEnabled != null && editorUi.isMyDiagramsEnabled())
				{
					editorUi.menus.addMenuItems(menu, ['myDiagrams'], parent);
				}

				editorUi.menus.addSubmenu('openFrom', menu, parent);

				if (isLocalStorage)
				{
					this.addSubmenu('openRecent', menu, parent);
				}
				
				menu.addSeparator(parent);
				editorUi.menus.addMenuItems(menu, ['-', 'save'], parent);

				if (file == null || file.constructor != DriveFile)
				{
					editorUi.menus.addMenuItems(menu, ['saveAs'], parent);
				}

				if (!mxClient.IS_CHROMEAPP && !EditorUi.isElectronApp &&
					file != null && (file.constructor != LocalFile ||
					file.fileHandle != null))
				{
					editorUi.menus.addMenuItems(menu, ['synchronize'], parent);
				}

				menu.addSeparator(parent);

				if (file != null)
				{
					if (Editor.currentTheme != 'simple' &&
						(file.constructor == DriveFile ||
						file.constructor == GitHubFile ||
						file.constructor == OneDriveFile))
					{
						this.addFileShareEntry(menu, parent);
					}

					if ((Editor.currentTheme == 'sketch' || Editor.currentTheme == 'min') &&
						!mxClient.IS_CHROMEAPP && !EditorUi.isElectronApp)
					{
						this.addMenuItem(menu, 'publishLink', parent, null, null,
							mxResources.get('publish') + '...');
					}

					if ((Editor.currentTheme == 'sketch' || Editor.currentTheme == 'min') &&
						!EditorUi.isElectronApp && editorUi.isOwnGDriveDomain() &&
						editorUi.getServiceName() == 'draw.io' && !navigator.standalone)
					{
						this.addMenuItem(menu, 'presentationMode', parent);
					}

					if (Editor.currentTheme == 'sketch' || Editor.currentTheme == 'min')
					{
						this.addMenuItem(menu, 'exploreMode', parent);
					}
				}

				menu.addSeparator(parent);

				if (file != null && file.isRenamable())
				{
					this.addMenuItems(menu, ['rename'], parent);
				}
				
				if (editorUi.isOfflineApp())
				{
					this.addMenuItems(menu, ['upload'], parent);
				}
				else
				{
					editorUi.menus.addMenuItems(menu, ['makeCopy'], parent);

					if (file != null)
					{
						if (file.constructor == OneDriveFile ||
							file.constructor == DriveFile)
						{
							editorUi.menus.addMenuItems(menu, ['moveToFolder'], parent);
						}

						menu.addSeparator(parent);

						if (file.getFolderUrl() != null)
						{
							editorUi.menus.addMenuItems(menu, ['openFolder'], parent);
						}

						if (file.getFileUrl() != null)
						{
							editorUi.menus.addMenuItems(menu, ['openFile'], parent);
						}
					}
				}
				
				menu.addSeparator(parent);

				// The File button of Simple also has import, export, page setup
				// and print in the groups of Classic's File (the driver, 13
				// November 2026), not File ▸ of the … menu, where they follow
				var simpleFileButton = parent == null && typeof editorUi.addSimpleExportEntry === 'function' &&
					Editor.isSimpleClassic(); // SIMPLE-CLASSIC

				if (simpleFileButton)
				{
					this.addSubmenu('importFrom', menu, parent);
					editorUi.addSimpleExportEntry(menu, parent);
					menu.addSeparator(parent);
				}

				if (file != null && file.isRevisionHistorySupported())
				{
					editorUi.menus.addMenuItems(menu, ['revisionHistory'], parent);
				}

				if (file != null && editorUi.fileNode != null && urlParams['embedInline'] != '1')
				{
					this.addMenuItems(menu, ['properties'], parent);
				}

				if (simpleFileButton)
				{
					this.addMenuItems(menu, ['-', 'pageSetup'], parent);

					// Cannot use print in standalone mode on iOS as we cannot open new windows
					if (!mxClient.IS_IOS || !navigator.standalone)
					{
						this.addMenuItems(menu, ['print'], parent);
					}
				}

				if (Editor.currentTheme == 'simple')
				{
					editorUi.menus.addMenuItems(menu, ['-', 'autosave'], parent);
				}

				// The File button of Simple ends with Close where the … menu has
				// it (the driver, 17 November 2026); File ▸ of …, which Close
				// follows there, does not repeat it
				if (simpleFileButton && urlParams['embed'] != '1' && file != null &&
					typeof AtlasFile == 'undefined') // Exclude Atlasian plugin
				{
					this.addMenuItems(menu, ['-', 'close'], parent);
				}
			}
			else
			{
				var file = this.editorUi.getCurrentFile();
				
				if (file != null && file.constructor == DriveFile)
				{
					if (file.isRestricted())
					{
						this.addMenuItems(menu, ['exportOptionsDisabled'], parent);
					}
					
					this.addMenuItems(menu, ['save', '-'], parent);
					this.addFileShareEntry(menu, parent);
					
					var item = this.addMenuItem(menu, 'synchronize', parent);
					
					if (!editorUi.isOffline() || mxClient.IS_CHROMEAPP || EditorUi.isElectronApp)
					{
						this.addLinkToItem(item, 'https://www.drawio.com/doc/faq/synchronize');
					}
					
					menu.addSeparator(parent);
				}
				else
				{
					this.addMenuItems(menu, ['new'], parent);
				}

				if (editorUi.isMyDiagramsEnabled != null && editorUi.isMyDiagramsEnabled())
				{
					this.addMenuItems(menu, ['myDiagrams'], parent);
				}
				
				this.addSubmenu('openFrom', menu, parent);

				if (isLocalStorage)
				{
					this.addSubmenu('openRecent', menu, parent);
				}
				
				if (file != null && file.constructor == DriveFile)
				{
					this.addMenuItems(menu, ['new', '-', 'rename', 'makeCopy',
						'openFolder', 'moveToFolder'], parent);
				}
				else
				{
					if (!mxClient.IS_CHROMEAPP && !EditorUi.isElectronApp &&
						file != null && (file.constructor != LocalFile ||
						file.fileHandle != null))
					{	
						menu.addSeparator(parent);
						var item = this.addMenuItem(menu, 'synchronize', parent);
						
						if (!editorUi.isOffline() || mxClient.IS_CHROMEAPP || EditorUi.isElectronApp)
						{
							this.addLinkToItem(item, 'https://www.drawio.com/doc/faq/synchronize');
						}
					}
					
					this.addMenuItems(menu, ['-', 'save', 'saveAs', '-'], parent);
					
					if (!mxClient.IS_CHROMEAPP && !EditorUi.isElectronApp &&
						editorUi.getServiceName() == 'draw.io' &&
						!editorUi.isOfflineApp() && file != null)
					{
						this.addFileShareEntry(menu, parent);
						menu.addSeparator(parent);
					}
					
					if (file != null && file.isRenamable())
					{
						this.addMenuItems(menu, ['rename'], parent);
					}
					
					if (editorUi.isOfflineApp())
					{
						this.addMenuItems(menu, ['upload'], parent);
					}
					else
					{
						this.addMenuItems(menu, ['makeCopy'], parent);

						if (file != null)
						{
							if (file.constructor == OneDriveFile)
							{
								this.addMenuItems(menu, ['moveToFolder'], parent);
							}

							if (file.getFolderUrl() != null)
							{
								editorUi.menus.addMenuItems(menu, ['openFolder'], parent);
							}
						}
					}
				}
				
				menu.addSeparator(parent);
				this.addSubmenu('importFrom', menu, parent);
				this.addExportEntry(menu, parent);

				if (!editorUi.isOffline())
				{
					menu.addSeparator(parent);
					this.addSubmenu('embed', menu, parent);
					this.addSubmenu('publish', menu, parent);
				}

				menu.addSeparator(parent);
				this.addSubmenu('newLibrary', menu, parent);
				this.addSubmenu('openLibraryFrom', menu, parent);

				if (editorUi.isRevisionHistorySupported())
				{
					this.addMenuItems(menu, ['-', 'revisionHistory'], parent);
				}
				
				if (file != null && editorUi.fileNode != null && urlParams['embedInline'] != '1')
				{
					this.addMenuItems(menu, ['-', 'properties']);
				}
				
				this.addMenuItems(menu, ['-', 'pageSetup'], parent);
				
				// Cannot use print in standalone mode on iOS as we cannot open new windows
				if (!mxClient.IS_IOS || !navigator.standalone)
				{
					this.addMenuItems(menu, ['print'], parent);
				}

				this.addMenuItems(menu, ['-', 'close']);
			}
		})));
		
		//Replace the default font family menu
		this.put('fontFamily', new Menu(mxUtils.bind(this, function(menu, parent)
		{
			var addItem = mxUtils.bind(this, function(fontName, fontUrl, deletable, fontLabel, tooltip)
			{
				var graph = editorUi.editor.graph;

				var tr = this.styleChange(menu, (fontLabel != null) ? fontLabel : fontName,
					[mxConstants.STYLE_FONTFAMILY, 'fontSource', 'FType'],
					[fontName, (fontUrl != null) ? encodeURIComponent(fontUrl) : null, null],
					null, parent, function()
				{
					graph.setFont(fontName, fontUrl);
					editorUi.fireEvent(new mxEventObject('styleChanged',
						'keys', [mxConstants.STYLE_FONTFAMILY, 'fontSource', 'FType'],
						'values', [fontName, (fontUrl != null) ? encodeURIComponent(fontUrl) : null, null],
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
				
				if (deletable)
				{
					var img = document.createElement('img');
					img.className = 'geAdaptiveAsset';
					img.setAttribute('src', Editor.crossImage);
					img.setAttribute('title', mxResources.get('delete'));
					img.setAttribute('valign', 'absmiddle');
					img.setAttribute('border', '0');
					img.style.position = 'relative';
					img.style.top = '2px';
					img.style.width = '14px';
					img.style.cursor = 'default';
					img.style.margin = '0 3px';
					tr.firstChild.nextSibling.nextSibling.appendChild(img);
					
					mxEvent.addListener(img, (mxClient.IS_POINTER) ? 'pointerup' : 'mouseup', mxUtils.bind(this, function(evt)
					{
						this.removeCustomFont(fontName, fontUrl);
						this.editorUi.hideCurrentMenu();
						mxEvent.consume(evt);
					}));
				}
				
				Graph.addFont(fontName, fontUrl);
				tr.firstChild.nextSibling.style.fontFamily = mxUtils.parseCssFontFamily(fontName);
				
				var tooltip = (fontLabel != null) ? fontLabel : fontName;
						
				if (fontUrl != null)
				{
					tooltip += ' (' + fontUrl + ')';
				}

				tr.setAttribute('title', tooltip);
			});
			
			var reserved = {};

			for (var i = 0; i < this.defaultFonts.length; i++)
			{
				var value = this.defaultFonts[i];
				
				if (typeof value === 'string')
				{
					addItem(value);
				}
				else if (value.fontFamily != null && value.fontUrl != null)
				{
					reserved[encodeURIComponent(value.fontFamily) + '@' +
						encodeURIComponent(value.fontUrl)] = true;
					addItem(value.fontFamily, value.fontUrl);
				}
			}

			menu.addSeparator(parent);
		
			// Special entries in the font menu are composed of custom fonts
			// from the local storage and actual used fonts in the file
			var duplicates = {};
			var fontNames = {};
			var entries = [];
			
			function addEntry(entry)
			{
				var key = encodeURIComponent(entry.name) +
					((entry.url == null) ? '' :
					'@' + encodeURIComponent(entry.url));
					
				if (!reserved[key])
				{
					var label = entry.name;
					var counter = 0;
					
					while (fontNames[label.toLowerCase()] != null)
					{
						label = entry.name + ' (' + (++counter) + ')';
					}
					
					if (duplicates[key] == null)
					{
						entries.push({name: entry.name, url: entry.url,
							label: label, title: entry.url});
						fontNames[label.toLowerCase()] = entry;
						duplicates[key] = entry;
					}
				}
			};
			
			// Adds custom user-defined fonts from local storage
			for (var i = 0; i < this.customFonts.length; i++)
			{
				addEntry(this.customFonts[i]);
			}
			
			// Sorts by label
			entries.sort(function(a, b)
			{
				if (a.label < b.label)
				{
					return -1;
				}
				else if (a.label > b.label)
				{
					return 1;
				}
				else
				{
					return 0;
				}
			});
			
			if (entries.length > 0)
			{
				for (var i = 0; i < entries.length; i++)
				{
					addItem(entries[i].name, entries[i].url,
						true, entries[i].label);
				}

				menu.addSeparator(parent);
			}
			
			menu.addItem(mxResources.get('reset'), null, mxUtils.bind(this, function()
			{
				this.customFonts = [];
				editorUi.fireEvent(new mxEventObject('customFontsChanged'));
			}), parent);
			
			menu.addSeparator(parent);
			
			menu.addItem(mxResources.get('custom') + '...', null, mxUtils.bind(this, function()
			{
				var graph = this.editorUi.editor.graph;
				var curFontName = graph.getStylesheet().getDefaultVertexStyle()
					[mxConstants.STYLE_FONTFAMILY];
				var curType = 's';
				var curUrl = null;
				
				// Handles in-place editing custom fonts via font family lookup
				if (graph.isEditing())
				{
					var node = graph.getSelectedEditingElement();

					if (node != null)
					{
						var css = mxUtils.getCurrentStyle(node);

						if (css != null)
						{
							curFontName = mxUtils.getCssFontFamily(css.fontFamily);

							// Finds the URL for the current font by finding the nearest parent element
							// with a data-font-src attribute or the fontSource attribute from the cell
							var state = graph.getView().getState(graph.cellEditor.getEditingCell());
							var curUrl = (state != null) ? state.style['fontSource'] : null;
			    			
			    			if (curUrl != null)
			    			{
				    			curUrl = decodeURIComponent(curUrl);
							}

							var temp = node;

							while (temp != null && temp != graph.cellEditor.textarea)
							{
								if (temp.nodeType == mxConstants.NODETYPE_ELEMENT)
								{
									if (temp.getAttribute('data-font-src') != null)
									{
										curUrl = temp.getAttribute('data-font-src');
										break;
									}
									else if (temp.getAttribute('face') == curFontName)
									{
										// Means that a system font is used for the element
										curUrl = null;
										break;
									}
								}

								temp = temp.parentNode;
							}
							
							if (curUrl != null)
							{
								if (Graph.isGoogleFontUrl(curUrl))
								{
									curUrl = null;
									curType = 'g';
								}
								else
								{
									curType = 'w';
								}
							}
						}
					}
				}
				else
				{
			    	var state = graph.getView().getState(graph.getSelectionCell());
			    	
			    	if (state != null)
			    	{
			    		curFontName = state.style[mxConstants.STYLE_FONTFAMILY] || curFontName;
						var temp = state.style['fontSource'];
						
						if (temp != null)
						{
							temp = decodeURIComponent(temp);
							
							if (Graph.isGoogleFontUrl(temp))
							{
								curType = 'g';
							}
							else
							{
								curType = 'w';
								curUrl = temp;
							}
						}
			    	}
				}
		    	
    			if (curUrl != null && curUrl.substring(0, PROXY_URL.length) == PROXY_URL)
				{
    				curUrl = decodeURIComponent(curUrl.substr((PROXY_URL + '?url=').length));
				}
		    	
		    	// Saves the current selection state
		    	var selState = null;
		    	
		    	if (document.activeElement == graph.cellEditor.textarea)
				{
					selState = graph.cellEditor.saveSelection();
				}
				
				var dlg = new FontDialog(this.editorUi, curFontName, curUrl, curType, mxUtils.bind(this, function(fontName, fontUrl, type)
				{
					// Restores the selection state
					if (selState != null)
					{
						graph.cellEditor.restoreSelection(selState);
						selState = null;
					}
					
					if (fontName != null && fontName.length > 0)
					{
						this.addCustomFont(fontName, fontUrl);

						if (graph.isEditing())
						{
							graph.setFont(fontName, fontUrl);
						}
						else
						{
							graph.getModel().beginUpdate();
							
							try
							{
								graph.stopEditing(false);
								graph.setCellStyles(mxConstants.STYLE_FONTFAMILY, fontName);
								graph.setCellStyles('fontSource', (fontUrl != null) ?
									encodeURIComponent(fontUrl) : null);
								graph.setCellStyles('FType', null);
							}
							finally
							{
								graph.getModel().endUpdate();
							}
						}
					}
				}));
				this.editorUi.showDialog(dlg.container, 380, null, true, true);
				dlg.init();
			}), parent, null, true);
		})));
	};
})();
