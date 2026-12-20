/**
 * Copyright (c) 2026, JGraph Holdings Ltd
 * Copyright (c) 2026, draw.io AG
 */
/**
 * The page overview: the menu of the page tabs (≡) in Classic, Simple,
 * Sketch, Minimal and Atlas and All Pages of Fusion (the driver, 17 November
 * 2026: the page menu of Fusion with its previews and its search in every
 * theme, the previews optional). It shows the pages as tiles with previews
 * or as a list of their names, with the switch of the view at the top
 * right, the search for more than six pages, Insert Page at the end and the
 * menu of the page (createPageMenu: Rename, Delete, Move, Duplicate, ...)
 * in the … of each page; ⋯ in its head has the other items of the menu
 * Pages (Insert Page, Insert Page Group, Sort Pages, Page Groups, Delete
 * All). The view is the choice of the user in this browser (mxSettings
 * pageOverviewView), else tiles in Fusion and the list in the other themes.
 * The list makes no thumbnails.
 *
 * The overview is the same code in every theme with the parts of a look
 * (EditorUi.pageOverviewSkins): the Classic skin here, whose CSS is in
 * grapheditor.css under .gePageOverview, and the skin of Fusion, which
 * SimplePages.js adds (its classes start with geSm). The menu of the page
 * tabs shows it while the feature pageOverview of Editor.featureDefaults
 * is on (EditorUi.isPageOverviewEnabled), else the menu Pages as before.
 *
 * The thumbnails are SVG images of the pages as the canvas shows them in
 * the mode of the app, on the paper of the page (createPageThumbnail, also
 * used by the page tiles of Edit Link in Fusion), made when their tile is
 * shown, one after the other, kept while the overview is open and made
 * again when dark mode changes.
 *
 * With Page groups (EditorUi.isPageGroupsEnabled) the overview shows the
 * groups as the page tabs: a head with the name of the group before its
 * pages, which a search finds by the name of their group too, and a line
 * before the pages after a group that are in none (Kym, 8 December 2026,
 * 16:52: "All pages does not indicate page groups"; updateGroups).
 *
 * Dragging a page with the mouse, a touch that rests or a pen moves it, with
 * a line in the accent where it goes, in one step of Undo (Kym, 14 December
 * 2026, 16:57); a click or a tap still opens the page. The menus of the
 * overview (More options, the menu of a page) close with it and on a press
 * in it (Kym, 14 December 2026, 16:51).
 *
 * The search changes only the tiles that appear or disappear (filterCards
 * in createPageOverview): a keystroke that finds the same pages changes
 * nothing, so no tile is made again and the previews, the scroll position
 * and the focus in the field stay; the tiles are made again only where
 * the pages, their names, the current page, the view or the lock changed.
 *
 * Load after Pages.js, Menus.js and PreviewDialog.js.
 */
(function()
{
	/**
	 * Maximum number of pages with a thumbnail in Edit Link and the page
	 * overview where the browser has no IntersectionObserver (else the tiles
	 * in view make theirs) and of their cells (larger pages keep the glyph of
	 * a page).
	 */
	EditorUi.simpleLinkThumbs = {pages: 24, cells: 500};

	/**
	 * Returns the number of cells of the given root up to the given maximum
	 * plus one.
	 */
	EditorUi.countSimpleCells = function(root, max)
	{
		var count = 0;
		var stack = [root];

		while (stack.length > 0 && count <= max)
		{
			var cell = stack.pop();
			count++;

			for (var i = 0; cell.children != null && i < cell.children.length; i++)
			{
				stack.push(cell.children[i]);
			}
		}

		return count;
	};

	/**
	 * Returns the number of cells in the given XML of a graph model up to the
	 * given maximum plus one.
	 */
	EditorUi.countSimpleXmlCells = function(node, max)
	{
		var count = 0;
		var root = (node != null) ? node.firstChild : null;

		while (root != null && root.nodeName != 'root')
		{
			root = root.nextSibling;
		}

		for (var child = (root != null) ? root.firstChild : null; child != null &&
			count <= max; child = child.nextSibling)
		{
			if (child.nodeType == mxConstants.NODETYPE_ELEMENT)
			{
				count++;
			}
		}

		return count;
	};

	/**
	 * Returns a data URI of an SVG of the given page for a thumbnail, or null
	 * for empty pages and pages of more than EditorUi.simpleLinkThumbs.cells
	 * (see createPageThumbnail, which also returns the paper of the page).
	 */
	EditorUi.prototype.createSimplePageThumbnail = function(page)
	{
		var thumb = this.createPageThumbnail(page);

		return (thumb != null) ? thumb.src : null;
	};

	/**
	 * Returns the theme of a thumbnail of the given graph as the canvas
	 * shows it: dark in dark mode unless the adaptive colors of the page
	 * are off (adaptiveColors none in the page or Graph.defaultAdaptiveColors
	 * in the configuration), which keeps the page light on the canvas.
	 */
	EditorUi.prototype.getPageThumbnailTheme = function(graph)
	{
		return (Editor.isDarkMode() && graph.getAdaptiveColors() != 'none') ? 'dark' : 'light';
	};

	/**
	 * Returns the CSS color of the paper of a thumbnail of the given graph
	 * as the canvas paints its page (see validateBackgroundStyles): the
	 * background of the page, as it is with the simple adaptive colors, else
	 * the default page background. The background comes from the file, so
	 * only safe colors are used (see Graph.isSafeCssColor).
	 */
	EditorUi.prototype.getPageThumbnailBackground = function(graph)
	{
		var bg = graph.background;

		if (bg != null && bg != mxConstants.NONE && Graph.isSafeCssColor(bg))
		{
			return (graph.getAdaptiveColors() == 'simple') ? mxUtils.trim(bg) :
				mxUtils.getLightDarkColor(bg).cssText;
		}

		return mxUtils.getLightDarkColor(graph.defaultPageBackgroundColor).cssText;
	};

	/**
	 * Returns the thumbnail of the given page as the canvas shows it in the
	 * current mode as {src, theme, background, gradient} (the data URI of an
	 * SVG of the page in the theme, see getPageThumbnailTheme, and the color
	 * and the gradient of its paper, see setPageThumbnailPaper), or null for
	 * empty pages and pages of more than EditorUi.simpleLinkThumbs.cells.
	 */
	EditorUi.prototype.createPageThumbnail = function(page)
	{
		var index = mxUtils.indexOf(this.pages, page);

		if (index < 0)
		{
			return null;
		}

		// Pages that are not decoded yet are counted in their XML, so larger
		// pages are not decoded (and kept) for a thumbnail
		if (page.root == null && EditorUi.countSimpleXmlCells(this.editor.extractGraphModel(page.node),
			EditorUi.simpleLinkThumbs.cells) > EditorUi.simpleLinkThumbs.cells)
		{
			return null;
		}

		this.updatePageRoot(page);
		var count = (page.root != null) ? EditorUi.countSimpleCells(page.root,
			EditorUi.simpleLinkThumbs.cells) : 0;

		// The root and a layer are not shown
		if (count <= 2 || count > EditorUi.simpleLinkThumbs.cells)
		{
			return null;
		}

		var graph = (page == this.currentPage) ? this.editor.graph : this.createPageGraph(page, index);

		try
		{
			// The SVG has no background, the paper of the thumbnail shows it
			var theme = this.getPageThumbnailTheme(graph);
			var svg = graph.getSvg(null, 1, 0, false, null, true, null, null, null, false, null, theme);
			var gradient = graph.getBackgroundGradient();

			return {src: Editor.createSvgDataUri(mxUtils.getXml(svg)), theme: theme,
				background: this.getPageThumbnailBackground(graph),
				gradient: (gradient != null) ? Graph.createBackgroundGradientCss(gradient,
					graph.getAdaptiveColors() != 'simple') : null};
		}
		finally
		{
			if (graph != this.editor.graph && graph.container.parentNode != null)
			{
				graph.container.parentNode.removeChild(graph.container);
			}
		}
	};

	/**
	 * Paints the given element as the paper of the given thumbnail (see
	 * createPageThumbnail): the color and the gradient of the page in the
	 * theme of the thumbnail, so a page that stays light is light in dark
	 * mode. Null restores the paper of the stylesheet (the glyph of a page).
	 */
	EditorUi.setPageThumbnailPaper = function(elt, thumb)
	{
		elt.style.colorScheme = (thumb != null) ? thumb.theme : '';
		elt.style.backgroundColor = (thumb != null) ? thumb.background : '';
		elt.style.backgroundImage = (thumb != null && thumb.gradient != null) ? thumb.gradient : '';
	};

	/**
	 * The glyphs of the overview (outlines of 1.8 on a grid of 24, as the
	 * icons of Fusion): masks over the color of the text, so one asset serves
	 * light and dark mode.
	 */
	EditorUi.pageOverviewIcons = (function()
	{
		var icon = function(content)
		{
			return Editor.createSvgDataUri('<svg xmlns="http://www.w3.org/2000/svg" ' +
				'viewBox="0 0 24 24" fill="none" stroke="#000" stroke-width="1.8" ' +
				'stroke-linecap="round" stroke-linejoin="round">' + content + '</svg>');
		};

		return {
			tiles: icon('<rect x="4" y="4" width="6.5" height="6.5" rx="1.2"/>' +
				'<rect x="13.5" y="4" width="6.5" height="6.5" rx="1.2"/>' +
				'<rect x="4" y="13.5" width="6.5" height="6.5" rx="1.2"/>' +
				'<rect x="13.5" y="13.5" width="6.5" height="6.5" rx="1.2"/>'),
			list: icon('<path d="M9 6.5h11M9 12h11M9 17.5h11"/>' +
				'<path d="M4.5 6.5h.01M4.5 12h.01M4.5 17.5h.01" stroke-width="2.6"/>'),
			more: icon('<path d="M5.5 12h.01M12 12h.01M18.5 12h.01" stroke-width="2.6"/>'),
			close: icon('<path d="M6 6l12 12M18 6L6 18"/>'),
			search: icon('<circle cx="10.5" cy="10.5" r="6"/><path d="M15 15l5 5"/>'),
			page: icon('<path d="M6.5 3.5h7l4 4v13h-11z"/><path d="M13.5 3.5v4h4"/>'),
			plus: icon('<path d="M12 5v14M5 12h14"/>'),
			folder: icon('<path d="M3.5 7A1.5 1.5 0 0 1 5 5.5h4l2 2h8A1.5 1.5 0 0 1 20.5 9v8.5A1.5 ' +
				'1.5 0 0 1 19 19H5a1.5 1.5 0 0 1-1.5-1.5z"/>')
		};
	})();

	/**
	 * Returns true if the menu of the page tabs shows the page overview: the
	 * feature pageOverview of Editor.featureDefaults (pageOverview=0 in the
	 * URL or pageOverview: false in the configuration bring back the menu).
	 */
	EditorUi.prototype.isPageOverviewEnabled = function()
	{
		return this.isFeatureEnabled('pageOverview');
	};

	/**
	 * Returns the view of the page overview: the choice of the user in this
	 * browser, else tiles in Fusion and list in the other themes (the driver,
	 * 17 November 2026: the list is closer to the menu of before).
	 */
	EditorUi.prototype.getPageOverviewView = function()
	{
		var view = (typeof mxSettings !== 'undefined' && mxSettings.settings != null &&
			typeof mxSettings.getPageOverviewView === 'function') ?
			mxSettings.getPageOverviewView() : null;

		return (view != null) ? view : ((Editor.getFeatureTheme() == 'fusion') ? 'tiles' : 'list');
	};

	/**
	 * Stores the given view of the page overview (tiles or list) in this
	 * browser.
	 */
	EditorUi.prototype.setPageOverviewView = function(view)
	{
		if (typeof mxSettings !== 'undefined' && mxSettings.settings != null &&
			typeof mxSettings.setPageOverviewView === 'function')
		{
			mxSettings.setPageOverviewView(view);
			mxSettings.save();
		}
	};

	/**
	 * The parts of the overview that depend on the look. A skin has the prefix
	 * of its classes, the key of its title, the gap to the page bar, the
	 * glyphs, buttons, search and switch of its look, how it compares names,
	 * changes the case of labels, renames in place (or null for the dialog)
	 * and disables Insert Page. The classic skin is the look of Classic,
	 * Simple, Sketch, Minimal and Atlas, Fusion adds its own (SimplePages.js).
	 */
	EditorUi.pageOverviewSkins = {};

	EditorUi.pageOverviewSkins.classic = {
		prefix: 'ge',
		title: 'pages',
		gap: 4,
		createIcon: function(name)
		{
			var icon = document.createElement('span');
			icon.className = 'gePageOverviewIcon';
			icon.style.setProperty('--ge-ic', 'url(\'' + EditorUi.pageOverviewIcons[name] + '\')');
			icon.setAttribute('aria-hidden', 'true');

			return icon;
		},
		createButton: function(name, title, fn, className)
		{
			var btn = document.createElement('button');
			btn.setAttribute('type', 'button');
			btn.className = 'gePageOverviewBtn' + ((className != null) ? ' ' + className : '');
			btn.setAttribute('title', title);
			btn.setAttribute('aria-label', title);
			btn.appendChild(this.createIcon(name));

			mxEvent.addListener(btn, 'click', function(evt)
			{
				fn(evt);
				mxEvent.consume(evt);
			});

			return btn;
		},
		createSearch: function(placeholder, fn)
		{
			var field = document.createElement('div');
			field.appendChild(this.createIcon('search'));

			var input = document.createElement('input');
			input.setAttribute('type', 'search');
			input.setAttribute('placeholder', placeholder);
			input.setAttribute('aria-label', placeholder);
			input.setAttribute('autocomplete', 'off');
			input.setAttribute('spellcheck', 'false');
			field.appendChild(input);

			mxEvent.addListener(input, 'input', function()
			{
				fn(input.value);
			});

			// Escape clears the search first
			mxEvent.addListener(input, 'keydown', function(evt)
			{
				if (evt.key == 'Escape' && input.value != '')
				{
					input.value = '';
					fn('');
					mxEvent.consume(evt);
				}
			});

			field.input = input;

			return field;
		},
		createViews: function(items, value, fn, label)
		{
			var group = document.createElement('div');
			group.setAttribute('role', 'radiogroup');
			group.setAttribute('aria-label', label);
			var buttons = [];

			var update = function(v)
			{
				for (var i = 0; i < buttons.length; i++)
				{
					var on = items[i].value == v;
					buttons[i].setAttribute('aria-checked', (on) ? 'true' : 'false');
					buttons[i].classList.toggle('geActive', on);
				}
			};

			for (var i = 0; i < items.length; i++)
			{
				(mxUtils.bind(this, function(item)
				{
					var btn = document.createElement('button');
					btn.setAttribute('type', 'button');
					btn.setAttribute('role', 'radio');
					btn.setAttribute('title', item.label);
					btn.setAttribute('aria-label', item.label);
					btn.appendChild(this.createIcon(item.icon));
					buttons.push(btn);
					group.appendChild(btn);

					mxEvent.addListener(btn, 'click', function(evt)
					{
						if (btn.getAttribute('aria-checked') != 'true')
						{
							update(item.value);
							fn(item.value, evt);
						}

						mxEvent.consume(evt);
					});
				}))(items[i]);
			}

			update(value);

			// One stop of Tab, the arrow keys choose
			if (typeof EditorUi.addRovingRadios === 'function')
			{
				EditorUi.addRovingRadios(group);
			}

			group.buttons = buttons;

			return group;
		},
		normalize: function(text)
		{
			text = String((text != null) ? text : '').toLowerCase();

			try
			{
				text = text.normalize('NFKD').replace(/[\u0300-\u036f]/g, '');
			}
			catch (e)
			{
				// ignores missing normalize
			}

			return text;
		},
		startRename: null,
		getDisabledReason: function(ui)
		{
			return null;
		},
		setDisabled: null,
		fadeOut: null
	};

	/**
	 * Returns the skin of the page overview in the current look.
	 */
	EditorUi.prototype.getPageOverviewSkin = function()
	{
		return EditorUi.pageOverviewSkins.classic;
	};

	/**
	 * The menu of the page tabs is a button that shows a dialog where it shows
	 * the page overview.
	 */
	var editorUiCreatePageMenuTab = EditorUi.prototype.createPageMenuTab;

	EditorUi.prototype.createPageMenuTab = function()
	{
		var tab = editorUiCreatePageMenuTab.apply(this, arguments);

		if (this.isPageOverviewEnabled())
		{
			tab.setAttribute('aria-haspopup', 'dialog');
		}

		return tab;
	};

	/**
	 * The new menu tab of a rebuild of the page tabs is the anchor of the open
	 * overview (expanded, the focus returns to it), and the overview shows
	 * the groups of the pages where Page groups changed, also by another
	 * user (DiffSync.js), as the tabs (refresh makes the cards again only
	 * where what they show changed).
	 */
	var editorUiUpdateTabContainer = EditorUi.prototype.updateTabContainer;

	EditorUi.prototype.updateTabContainer = function()
	{
		editorUiUpdateTabContainer.apply(this, arguments);
		var overview = this.pageOverview;

		if (overview != null && overview.anchor != null && overview.anchor.tabKey == 'pages' &&
			this.pageMenuTab != null && this.pageMenuTab != overview.anchor &&
			this.pageMenuTab.parentNode == this.tabContainer)
		{
			overview.anchor = this.pageMenuTab;
			this.pageMenuTab.setAttribute('aria-expanded', 'true');
		}

		if (overview != null && overview.refresh != null && this.pages != null)
		{
			overview.refresh();
		}
	};

	/**
	 * Rename of a page closes an overview that does not rename in place
	 * before its dialog shows.
	 */
	var editorUiRenamePage = EditorUi.prototype.renamePage;

	EditorUi.prototype.renamePage = function(page)
	{
		if (this.pageOverview != null && !this.pageOverview.inPlace)
		{
			this.hidePageOverview();
		}

		return editorUiRenamePage.apply(this, arguments);
	};

	/**
	 * Shows the page overview for the given anchor (the menu tab) or hides it
	 * if it is shown for that anchor.
	 */
	EditorUi.prototype.togglePageOverview = function(anchor)
	{
		if (this.pageOverview != null && this.pageOverview.anchor == anchor)
		{
			this.hidePageOverview();
		}
		else
		{
			this.showPageOverview(anchor);
		}
	};

	/**
	 * Hides the page overview. With restoreFocus the focus goes back to its
	 * anchor (also after a rebuild of the page tabs), else to the diagram.
	 */
	EditorUi.prototype.hidePageOverview = function(restoreFocus)
	{
		var overview = this.pageOverview;

		if (overview != null)
		{
			this.pageOverview = null;
			overview.destroy();

			if (overview.anchor != null)
			{
				overview.anchor.removeAttribute('aria-expanded');
			}

			if (restoreFocus)
			{
				if (overview.anchor != null && overview.anchor.parentNode != null)
				{
					overview.anchor.focus();
				}
				else if (overview.anchor != null && overview.anchor.tabKey != null)
				{
					this.focusTabContainerControl(overview.anchor.tabKey);
				}
				else
				{
					this.editor.graph.container.focus();
				}
			}
		}
	};

	/**
	 * Shows the page overview over the page bar, over its anchor where the
	 * page bar is hidden (the footer of Sketch), or as a sheet where neither
	 * is shown, with the focus on the current page.
	 */
	EditorUi.prototype.showPageOverview = function(anchor)
	{
		this.hidePageOverview();

		if (this.pages == null)
		{
			return null;
		}

		var overview = this.createPageOverview();
		overview.anchor = anchor;
		this.pageOverview = overview;
		this.container.appendChild(overview.div);
		overview.place();

		if (anchor != null)
		{
			anchor.setAttribute('aria-expanded', 'true');
		}

		overview.focusCard(this.currentPage);

		return overview;
	};

	/**
	 * Unique IDs of the overview.
	 */
	EditorUi.pageOverviewCounter = 0;

	/**
	 * Time in ms that a touch or a pen rests on a page of the overview before
	 * it drags the page (one that moves first scrolls), as on the cards of
	 * Fusion (SimpleUi.cardHoldDelay).
	 */
	EditorUi.pageOverviewHoldDelay = 400;

	/**
	 * Creates the page overview in the skin of the current look. Returns
	 * {div, place, refresh, getCard, rename, focusCard, setView, inPlace,
	 * destroy}. With docked the overview is the content of a panel (Pages in
	 * the right panel of Fusion while Page tabs is off, SimplePages.js): the
	 * same search, views, menu, cards and drags, without the title and Close
	 * of the popover (the panel has them), Escape and Tab are the panel's, a
	 * press outside and another look leave it to its panel, a page that is
	 * opened keeps it, and its cards scroll with the panel. The caller adds
	 * div to its panel and calls destroy when the panel shows another host.
	 */
	EditorUi.prototype.createPageOverview = function(docked)
	{
		var ui = this;
		var graph = this.editor.graph;
		var skin = this.getPageOverviewSkin();
		var p = skin.prefix;
		var lightbox = graph.isLightboxView();
		var view = (this.getPageOverviewView() == 'tiles') ? 'tiles' : 'list';
		var id = p + 'PageOverview' + (++EditorUi.pageOverviewCounter);
		var div = document.createElement('div');
		div.className = p + 'PageOverview' + ((docked) ? ' ' + p + 'PageOverviewDocked' : '');
		var destroyed = false;
		var result = null;

		if (!docked)
		{
			div.setAttribute('role', 'dialog');
			div.setAttribute('aria-labelledby', id + '-title');
		}

		var head = document.createElement('div');
		head.className = p + 'PageOverviewHead';
		div.appendChild(head);

		var title = document.createElement('div');
		title.className = p + 'PageOverviewTitle';
		title.setAttribute('id', id + '-title');
		title.setAttribute('role', 'heading');
		title.setAttribute('aria-level', '2');
		mxUtils.write(title, mxResources.get(skin.title));

		// The panel of a docked overview names it in its header
		if (!docked)
		{
			head.appendChild(title);
		}

		var count = document.createElement('div');
		count.className = p + 'PageOverviewCount';
		head.appendChild(count);

		// The switch of the view at the top right
		var views = skin.createViews([{value: 'tiles', label: mxResources.get('gridView'), icon: 'tiles'},
			{value: 'list', label: mxResources.get('listView'), icon: 'list'}], view, function(value)
		{
			setView(value);
		}, mxResources.get('view'));
		views.classList.add(p + 'PageOverviewViews');
		head.appendChild(views);

		// The other items of the menu Pages
		if (!lightbox)
		{
			var options = skin.createButton('more', mxResources.get('moreOptions'), function(evt)
			{
				showPopup(function(menu, parent)
				{
					ui.menus.addPageOverviewItems(menu, parent);
				}, options, evt);
			}, p + 'PageOverviewMore');
			options.setAttribute('aria-haspopup', 'menu');
			head.appendChild(options);
		}

		if (!docked)
		{
			head.appendChild(skin.createButton('close', mxResources.get('close'), function()
			{
				ui.hidePageOverview(true);
			}, p + 'PageOverviewClose'));
		}

		var filter = '';

		// The search shows and hides the cards in place (see filterCards)
		var search = skin.createSearch(mxResources.get('search'), function(value)
		{
			filter = value;
			refresh();
		});
		search.classList.add(p + 'PageOverviewSearch');
		div.appendChild(search);

		var grid = document.createElement('div');
		grid.className = p + 'PageOverviewGrid';
		grid.setAttribute('role', 'list');

		if (docked)
		{
			grid.setAttribute('aria-label', mxResources.get(skin.title));
		}
		else
		{
			grid.setAttribute('aria-labelledby', id + '-title');
		}
		div.appendChild(grid);

		var empty = document.createElement('div');
		empty.className = ((skin.noteClass != null) ? skin.noteClass + ' ' : '') + p + 'PageOverviewEmpty';

		// Thumbnails of this overview by page (see createPageThumbnail), made
		// when their card is shown and again when dark mode changes
		var thumbs = new Map();
		var queue = [];
		var thread = null;
		var cards = new Map();
		var signature = null;
		var focused = null;

		// The pages of the cards in the grid in their order, the cards that
		// the search hid (kept with their previews for the next keystroke
		// until the cards are made again) and the card Insert Page
		var listed = [];
		var spare = new Map();
		var insertCard = null;
		var builtView = null;

		var observer = (typeof IntersectionObserver !== 'undefined') ?
			new IntersectionObserver(function(entries)
		{
			for (var i = 0; i < entries.length; i++)
			{
				if (entries[i].isIntersecting && entries[i].target.smPage != null)
				{
					observer.unobserve(entries[i].target);
					enqueue(entries[i].target.smPage);
				}
			}
		}, {root: (docked) ? null : grid}) : null;

		var isOpen = function()
		{
			return (docked) ? !destroyed : ui.pageOverview != null && ui.pageOverview.div == div;
		};

		var paint = function(page)
		{
			var card = cards.get(page);
			var thumb = (card != null) ? card.querySelector('.' + p + 'PageCardThumb') : null;
			var data = thumbs.get(page);

			if (thumb != null && data !== undefined)
			{
				card.smThumb = data;
				thumb.innerText = '';
				thumb.classList.toggle(p + 'PageCardEmpty', data == null);

				// The button is the paper of the page
				EditorUi.setPageThumbnailPaper(thumb.parentNode, data);

				if (data != null)
				{
					var img = document.createElement('img');
					img.setAttribute('alt', '');
					img.setAttribute('src', data.src);
					thumb.appendChild(img);
				}
				else
				{
					thumb.appendChild(skin.createIcon('page'));
				}
			}
		};

		var next = function()
		{
			thread = null;
			var page = queue.shift();

			if (page != null && isOpen())
			{
				if (!thumbs.has(page) && mxUtils.indexOf(ui.pages, page) >= 0)
				{
					var data = null;

					try
					{
						data = ui.createPageThumbnail(page);
					}
					catch (e)
					{
						// keeps the glyph
					}

					thumbs.set(page, data);
				}

				paint(page);

				if (queue.length > 0)
				{
					thread = window.setTimeout(next, 0);
				}
			}
		};

		var enqueue = function(page)
		{
			if (view != 'tiles')
			{
				// The list has no thumbnails
			}
			else if (thumbs.has(page))
			{
				paint(page);
			}
			else if (queue.indexOf(page) < 0)
			{
				queue.push(page);

				if (thread == null)
				{
					thread = window.setTimeout(next, 0);
				}
			}
		};

		// A card of a page with a preview shows it at once, without the glyph
		// in between; the others make it once they are shown
		var watch = function(card, index)
		{
			var page = card.smPage;

			if (view != 'tiles')
			{
				// The list makes no thumbnails
			}
			else if (thumbs.has(page))
			{
				if (card.smThumb !== thumbs.get(page))
				{
					paint(page);
				}
			}
			else if (observer != null)
			{
				observer.observe(card);
			}
			else if (index < EditorUi.simpleLinkThumbs.pages)
			{
				enqueue(page);
			}
		};

		var getPages = function()
		{
			var result = [];
			var groups = ui.isPageGroupsEnabled();
			var term = skin.normalize(filter);

			for (var i = 0; i < ui.pages.length; i++)
			{
				var name = ui.pages[i].getName() || '';
				var group = (groups) ? ui.pages[i].getGroup() : null;

				// With page groups the search finds the pages of a group by
				// its name too
				if (filter == '' || skin.normalize(name).indexOf(term) >= 0 ||
					(group != null && skin.normalize(group).indexOf(term) >= 0))
				{
					result.push(ui.pages[i]);
				}
			}

			return result;
		};

		// The heads of the groups in the grid (see updateGroups)
		var heads = [];

		// Returns the run of each page with Page groups, consecutive pages
		// with the same group (none without groups, as the page tabs)
		var getRuns = function()
		{
			var runs = new Map();

			if (ui.isPageGroupsEnabled())
			{
				var run = null;
				var any = false;

				for (var i = 0; i < ui.pages.length; i++)
				{
					var group = ui.pages[i].getGroup();

					if (run == null || group != run.group)
					{
						run = {group: group};
					}

					any = any || group != null;
					runs.set(ui.pages[i], run);
				}

				if (!any)
				{
					runs.clear();
				}
			}

			return runs;
		};

		// The head of a group: its glyph and its name as text (a name is user
		// data), or the line before the pages after a group that are in
		// none for null; the button of each card names its group
		var createGroupHead = function(group)
		{
			var head = document.createElement('div');
			head.className = p + 'PageOverviewGroup';
			head.setAttribute('aria-hidden', 'true');

			if (group != null)
			{
				head.appendChild(skin.createIcon('folder'));
				var name = document.createElement('span');
				name.className = p + 'PageOverviewGroupName';
				mxUtils.write(name, group);
				head.appendChild(name);
				head.setAttribute('title', group);
			}
			else
			{
				head.classList.add(p + 'PageOverviewGroupLine');
			}

			return head;
		};

		// Puts the heads of the groups before the first card of each group
		// that the grid shows and the line before the first card after a
		// group that is in none (the heads are text, made again each time)
		var updateGroups = function(pages)
		{
			for (var i = 0; i < heads.length; i++)
			{
				if (heads[i].parentNode == grid)
				{
					grid.removeChild(heads[i]);
				}
			}

			heads = [];
			var runs = getRuns();
			var last = null;

			for (var i = 0; i < pages.length && runs.size > 0; i++)
			{
				var run = runs.get(pages[i]);
				var card = cards.get(pages[i]);

				if (run != null && run != last && card != null)
				{
					if (run.group != null || (last != null && last.group != null))
					{
						var head = createGroupHead(run.group);
						grid.insertBefore(head, card);
						heads.push(head);
					}

					last = run;
				}
			}
		};

		var getButtons = function()
		{
			return Array.prototype.slice.call(grid.querySelectorAll('.' + p + 'PageCardOpen'));
		};

		// One card in the order of Tab, the arrow keys move between them
		var setFocusable = function(btn)
		{
			var buttons = getButtons();

			for (var i = 0; i < buttons.length; i++)
			{
				buttons[i].setAttribute('tabindex', (buttons[i] == btn) ? '0' : '-1');
			}
		};

		// The menu of the overview that is shown (More options, the menu of
		// a page), which closes with the overview and on a press in it: the
		// overview keeps its presses from the gesture handler of the
		// document, which closes the menus of the app (Kym, 14 December 2026)
		var popup = null;

		var hidePopup = function()
		{
			if (popup != null)
			{
				popup.hideMenu();
			}
		};

		// Shows a menu at the given element (the keyboard) or the pointer
		var showPopup = function(funct, elt, evt)
		{
			graph.popupMenuHandler.hideMenu();
			ui.hideCurrentMenu();

			var keyboard = evt.type == 'keydown' || (evt.type == 'click' && evt.detail == 0);
			var bounds = elt.getBoundingClientRect();
			var x = (keyboard) ? bounds.left : mxEvent.getClientX(evt);
			var y = (keyboard) ? bounds.bottom : mxEvent.getClientY(evt);
			var menu = new mxPopupMenu(funct);
			menu.smartSeparators = true;
			menu.showDisabled = true;
			menu.autoExpand = true;

			menu.hideMenu = function()
			{
				if (popup == menu)
				{
					popup = null;
				}

				mxPopupMenu.prototype.hideMenu.apply(menu, arguments);

				// A menu of the app that replaced it stays the current menu
				if (ui.currentMenu == null || ui.currentMenu == menu)
				{
					ui.resetCurrentMenu();
				}

				menu.destroy();
			};

			menu.popup(x, y, null, evt);
			ui.setCurrentMenu(menu, elt);
			popup = menu;

			// Escape returns to the element (popup resets it), so the next
			// Escape closes the overview
			menu.returnFocus = elt;

			if (keyboard && typeof menu.focusFirstItem === 'function')
			{
				menu.focusFirstItem();
			}
		};

		var showMenu = function(page, elt, evt)
		{
			if (lightbox)
			{
				return;
			}

			// The items of the page menu act on the current page, so the card
			// selects its page first, as the tabs of the page bar do
			if (page != ui.currentPage)
			{
				var selector = (elt.classList.contains(p + 'PageCardMore')) ?
					'.' + p + 'PageCardMore' : '.' + p + 'PageCardOpen';
				ui.selectPage(page);
				var card = cards.get(page);

				// The cards are new after the selection
				if (card != null && card.querySelector(selector) != null)
				{
					elt = card.querySelector(selector);
				}
			}

			showPopup(ui.createPageMenu(page), elt, evt);
		};

		var createCard = function(page, index)
		{
			var card = document.createElement('div');
			card.className = p + 'PageCard';
			card.setAttribute('role', 'listitem');
			card.smPage = page;

			var btn = document.createElement('button');
			btn.setAttribute('type', 'button');
			btn.className = p + 'PageCardOpen';
			btn.setAttribute('tabindex', '-1');
			card.appendChild(btn);

			// Tiles show the page, the list only its name
			if (view == 'tiles')
			{
				var thumb = document.createElement('span');
				thumb.className = p + 'PageCardThumb ' + p + 'PageCardEmpty';
				thumb.setAttribute('aria-hidden', 'true');
				thumb.appendChild(skin.createIcon('page'));
				btn.appendChild(thumb);
			}

			// The name and the number next to the button, where a rename puts
			// its field (no field in a button)
			var foot = document.createElement('div');
			foot.className = p + 'PageCardFoot';
			foot.setAttribute('aria-hidden', 'true');
			card.appendChild(foot);

			var name = document.createElement('span');
			name.className = p + 'PageCardName';
			mxUtils.write(name, page.getName() || mxResources.get('untitled'));
			foot.appendChild(name);

			var number = document.createElement('span');
			number.className = p + 'PageCardNumber';
			mxUtils.write(number, String(index + 1));
			foot.appendChild(number);

			// The name of the button names the group of the page (the heads
			// of the groups are hidden from the reader)
			var group = (ui.isPageGroupsEnabled()) ? page.getGroup() : null;

			if (group != null)
			{
				card.classList.add(p + 'PageCardGrouped');
			}

			btn.setAttribute('aria-label', (page.getName() || mxResources.get('untitled')) + ', ' +
				((group != null) ? group + ', ' : '') +
				mxResources.get('pageOfPages', [index + 1, ui.pages.length]));
			btn.setAttribute('title', page.getName() || mxResources.get('untitled'));

			if (page == ui.currentPage)
			{
				card.classList.add(p + 'PageCardCurrent');
				btn.setAttribute('aria-current', 'page');
			}

			if (!lightbox)
			{
				var more = skin.createButton('more', mxResources.get('options'), function(evt)
				{
					showMenu(page, more, evt);
				}, p + 'PageCardMore');
				more.setAttribute('tabindex', '-1');
				more.setAttribute('aria-haspopup', 'menu');
				card.appendChild(more);
			}

			mxEvent.addListener(btn, 'click', function(evt)
			{
				open(page, evt);
				mxEvent.consume(evt);
			});

			mxEvent.addListener(foot, 'click', function(evt)
			{
				if (foot.querySelector('input') == null)
				{
					open(page, evt);
				}

				mxEvent.consume(evt);
			});

			mxEvent.addListener(card, 'contextmenu', function(evt)
			{
				showMenu(page, btn, evt);
				mxEvent.consume(evt);
			});

			mxEvent.addListener(btn, 'focus', function()
			{
				focused = page;
				setFocusable(btn);
			});

			cards.set(page, card);

			return card;
		};

		var open = function(page, evt)
		{
			// A docked overview stays with the focus on the card of a page that
			// the keyboard opened (its click has detail 0), not where a click or
			// a tap opened it, also if a card had the focus (a press does not
			// take it, eg. after the squares or the arrow keys)
			var focus = docked && div.contains(document.activeElement) &&
				(evt == null || evt.detail === 0);

			if (!docked)
			{
				ui.hidePageOverview();
			}

			if (mxUtils.indexOf(ui.pages, page) >= 0)
			{
				if (page != ui.currentPage)
				{
					ui.selectPage(page);
				}

				// A click gives the focus to the diagram as the popover does, so
				// its shortcuts work on the page
				if (!docked || !focus)
				{
					graph.container.focus();
				}
				else if (isOpen())
				{
					result.focusCard(page);
				}
			}
		};

		var rename = function(page)
		{
			// A rename during a drag (F2) ends it: the drop moves nothing,
			// also once the rename is done before the release
			stopDrag(false, null, true);
			var card = cards.get(page);
			var name = (card != null) ? card.querySelector('.' + p + 'PageCardName') : null;

			if (skin.startRename == null)
			{
				// The dialog of the look (the overview closes)
				if (graph.isEnabled())
				{
					if (!docked)
					{
						ui.hidePageOverview();
					}

					ui.renamePage(page);
				}
			}
			else if (name != null && name.style.display != 'none' && graph.isEnabled())
			{
				var input = skin.startRename(ui, name, page.getName() || '', function(value)
				{
					if (mxUtils.indexOf(ui.pages, page) >= 0)
					{
						graph.model.execute(new RenamePage(ui, page, value));
					}
				}, function()
				{
					if (isOpen())
					{
						// The search has the focus if the filter hides the card with
						// the new name (3ypj F10)
						refresh();
						var shown = cards.get(page);

						if (filter != '' && (shown == null || shown.getClientRects().length == 0))
						{
							search.input.focus();
						}
						else
						{
							result.focusCard(page);
						}
					}
				});

				// The keys of the field do not move between the cards
				mxEvent.addListener(input, 'keydown', function(evt)
				{
					evt.stopPropagation();
				});
			}
		};

		var addInsertCard = function(reason)
		{
			var card = document.createElement('div');
			card.className = p + 'PageCard ' + p + 'PageCardAdd';
			card.setAttribute('role', 'listitem');

			var btn = document.createElement('button');
			btn.setAttribute('type', 'button');
			btn.className = p + 'PageCardOpen';
			btn.setAttribute('tabindex', '-1');
			card.appendChild(btn);

			var foot = document.createElement('div');
			foot.className = p + 'PageCardFoot';
			foot.setAttribute('aria-hidden', 'true');
			card.appendChild(foot);

			// The plus is the tile or starts the row of the list
			if (view == 'tiles')
			{
				var thumb = document.createElement('span');
				thumb.className = p + 'PageCardThumb ' + p + 'PageCardEmpty';
				thumb.setAttribute('aria-hidden', 'true');
				thumb.appendChild(skin.createIcon('plus'));
				btn.appendChild(thumb);
			}
			else
			{
				foot.appendChild(skin.createIcon('plus'));
			}

			var label = mxResources.get('insertPage');
			var name = document.createElement('span');
			name.className = p + 'PageCardName';
			mxUtils.write(name, label);
			foot.appendChild(name);
			btn.setAttribute('aria-label', label);

			// Disabled with the reason in read-only diagrams (the arrow keys
			// still reach it)
			if (reason != null)
			{
				card.classList.add(p + 'PageCardDisabled');

				if (skin.setDisabled != null)
				{
					skin.setDisabled(ui, btn, reason, label);
				}
			}

			mxEvent.addListener(foot, 'click', function(evt)
			{
				btn.click();
				mxEvent.consume(evt);
			});

			mxEvent.addListener(btn, 'click', function(evt)
			{
				var action = ui.actions.get('insertPage');

				if (reason == null && action != null && action.isEnabled())
				{
					action.funct();
					refresh();

					// The overview can be closed by then (cause not known)
					if (isOpen())
					{
						result.focusCard(ui.currentPage);
					}
				}

				mxEvent.consume(evt);
			});

			mxEvent.addListener(btn, 'focus', function()
			{
				focused = null;
				setFocusable(btn);
			});

			grid.appendChild(card);
			insertCard = card;
		};

		// What the cards show apart from the search (the search changes only
		// which cards are shown, see filterCards)
		var getSignature = function()
		{
			var groups = ui.isPageGroupsEnabled();
			var s = [view, (ui.currentPage != null) ? ui.currentPage.getId() : '', graph.isEnabled(), groups];

			for (var i = 0; i < ui.pages.length; i++)
			{
				s.push(ui.pages[i].getId() + ':' + ui.pages[i].getName() +
					((groups) ? ':' + (ui.pages[i].getGroup() || '') : ''));
			}

			return s.join('\n');
		};

		// Makes the cards again where the pages, their names, the current page,
		// the view or the lock changed (or with force), else shows the cards of
		// the search (filterCards)
		var refresh = function(force)
		{
			var sig = getSignature();

			// Waits for the end of a rename (the next change shows the pages)
			if (grid.querySelector('input') != null)
			{
				return;
			}
			else if (!force && sig == signature)
			{
				filterCards();

				return;
			}

			// The panel scrolls the cards of a docked overview
			var scroller = (docked) ? getDragScroller() : grid;
			var scroll = (builtView == view && scroller != null) ? scroller.scrollTop : 0;
			builtView = view;
			signature = sig;
			var hadFocus = div.contains(document.activeElement) &&
				document.activeElement.classList.contains(p + 'PageCardOpen');

			if (observer != null)
			{
				observer.disconnect();
			}

			queue = [];
			cards = new Map();
			spare = new Map();
			insertCard = null;
			heads = [];
			grid.innerText = '';
			var pages = getPages();

			for (var i = 0; i < pages.length; i++)
			{
				var card = createCard(pages[i], mxUtils.indexOf(ui.pages, pages[i]));
				grid.appendChild(card);
				watch(card, i);
			}

			updateGroups(pages);

			if (!lightbox && ui.isPageInsertTabVisible() && filter == '')
			{
				addInsertCard(skin.getDisabledReason(ui));
			}

			listed = pages;
			updateHead(pages);

			// The cards made again keep the scroll position of the view
			if (scroll > 0)
			{
				scroller.scrollTop = scroll;
			}

			var buttons = getButtons();
			var target = (focused != null && cards.get(focused) != null) ?
				cards.get(focused).querySelector('.' + p + 'PageCardOpen') : buttons[0];
			setFocusable(target);

			if (hadFocus && target != null)
			{
				target.focus();
			}
		};

		// The note without results, the search and the number of pages
		var updateHead = function(pages)
		{
			if (pages.length == 0)
			{
				empty.innerText = '';
				mxUtils.write(empty, mxResources.get('noResultsFor', [filter]));

				if (empty.parentNode != div)
				{
					div.appendChild(empty);
				}
			}
			else if (empty.parentNode == div)
			{
				div.removeChild(empty);
			}

			search.style.display = (ui.pages.length > 6 || filter != '') ? '' : 'none';

			if (count.textContent != String(ui.pages.length))
			{
				count.innerText = '';
				mxUtils.write(count, String(ui.pages.length));
			}
		};

		// The search changes only the cards that appear or disappear: the same
		// pages in the same order change nothing (no card is made again, the
		// previews, the scroll position and the focus in the field stay), the
		// others are taken out or put in at their place, with their previews
		// at once where they had one
		var filterCards = function()
		{
			var pages = getPages();
			var same = pages.length == listed.length;

			for (var i = 0; same && i < pages.length; i++)
			{
				same = pages[i] == listed[i];
			}

			var hadFocus = div.contains(document.activeElement) &&
				document.activeElement.classList.contains(p + 'PageCardOpen');
			var changed = !same;

			if (!same)
			{
				var found = new Set(pages);
				var removed = new Set();

				for (var i = 0; i < listed.length; i++)
				{
					var card = cards.get(listed[i]);

					if (!found.has(listed[i]) && card != null)
					{
						if (observer != null)
						{
							observer.unobserve(card);
						}

						grid.removeChild(card);
						cards['delete'](listed[i]);
						spare.set(listed[i], card);
						removed.add(listed[i]);
					}
				}

				if (removed.size > 0)
				{
					queue = queue.filter(function(page)
					{
						return !removed.has(page);
					});
				}

				// The cards left are in the order of the pages, so every new
				// card goes before the next card that stays
				var at = grid.firstChild;

				for (var i = 0; i < pages.length; i++)
				{
					var card = cards.get(pages[i]);

					if (card != null)
					{
						at = card.nextSibling;
					}
					else
					{
						card = spare.get(pages[i]);
						spare['delete'](pages[i]);

						if (card == null)
						{
							card = createCard(pages[i], mxUtils.indexOf(ui.pages, pages[i]));
						}

						cards.set(pages[i], card);
						grid.insertBefore(card, at);
						watch(card, i);
					}
				}

				listed = pages;
				updateGroups(pages);
			}

			// Insert Page is the last card without a search
			var insert = !lightbox && ui.isPageInsertTabVisible() && filter == '';

			if (insertCard != null && !insert)
			{
				if (insertCard.parentNode == grid)
				{
					grid.removeChild(insertCard);
				}

				insertCard = null;
				changed = true;
			}
			else if (insertCard == null && insert)
			{
				addInsertCard(skin.getDisabledReason(ui));
				changed = true;
			}

			updateHead(pages);

			// The cards or Insert Page changed: one card stays in the order
			// of Tab (Insert Page may have held it, a new one has none yet)
			if (changed)
			{
				var buttons = getButtons();
				var target = (focused != null && cards.get(focused) != null) ?
					cards.get(focused).querySelector('.' + p + 'PageCardOpen') : buttons[0];
				setFocusable(target);

				if (hadFocus && target != null && !div.contains(document.activeElement))
				{
					target.focus();
				}
			}
		};

		// Tiles or the list: the choice is kept in the browser, the focus stays
		// on the switch
		var setView = function(value)
		{
			value = (value == 'tiles') ? 'tiles' : 'list';

			if (value != view)
			{
				view = value;
				ui.setPageOverviewView(view);
				div.classList.toggle(p + 'PageOverviewList', view == 'list');
				refresh(true);

				if (views.setValue != null)
				{
					views.setValue(view);
				}

				place();
			}
		};

		// The card in the row below or above the given one that is nearest to
		// it across, for the rows of different lengths between the heads of
		// the groups (rows differ by more than a pixel)
		var getVertical = function(buttons, index, down)
		{
			var r = buttons[index].getBoundingClientRect();
			var x = r.left + r.width / 2;
			var row = null;
			var best = index;
			var dist = Infinity;

			for (var i = (down) ? index + 1 : index - 1; i >= 0 && i < buttons.length; i += (down) ? 1 : -1)
			{
				var b = buttons[i].getBoundingClientRect();

				if ((down) ? b.top > r.top + 1 : b.top < r.top - 1)
				{
					if (row == null)
					{
						row = b.top;
					}
					else if (Math.abs(b.top - row) >= 1)
					{
						break;
					}

					var d = Math.abs(b.left + b.width / 2 - x);

					if (d < dist)
					{
						dist = d;
						best = i;
					}
				}
			}

			return best;
		};

		var move = function(btn, evt)
		{
			var buttons = getButtons();
			var index = buttons.indexOf(btn);
			var cols = 1;

			// Cards in the first row of the grid (the offsetTop of the buttons
			// is relative to their cards, so it is the same in every row)
			var top = (buttons.length > 0) ? buttons[0].getBoundingClientRect().top : 0;

			while (cols < buttons.length && Math.abs(buttons[cols].getBoundingClientRect().top - top) < 1)
			{
				cols++;
			}

			var next = index;

			if (evt.key == 'ArrowRight')
			{
				next = index + 1;
			}
			else if (evt.key == 'ArrowLeft')
			{
				next = index - 1;
			}
			else if ((evt.key == 'ArrowDown' || evt.key == 'ArrowUp') && heads.length > 0)
			{
				next = getVertical(buttons, index, evt.key == 'ArrowDown');
			}
			else if (evt.key == 'ArrowDown')
			{
				next = index + cols;
			}
			else if (evt.key == 'ArrowUp')
			{
				next = index - cols;
			}
			else if (evt.key == 'Home')
			{
				next = 0;
			}
			else if (evt.key == 'End')
			{
				next = buttons.length - 1;
			}

			next = Math.max(0, Math.min(buttons.length - 1, next));

			if (buttons[next] != null)
			{
				buttons[next].focus();
				revealButton(buttons[next]);
			}
		};

		// Keys stay in the overview: the shortcuts of the diagram would change
		// the diagram behind it
		mxEvent.addListener(div, 'keydown', function(evt)
		{
			var source = mxEvent.getSource(evt);
			var btn = (source != null && source.classList != null &&
				source.classList.contains(p + 'PageCardOpen')) ? source : null;
			var card = (btn != null) ? btn.parentNode : null;

			if (evt.key == 'Escape')
			{
				// The panel of a docked overview takes it (its way back)
				if (!docked)
				{
					ui.hidePageOverview(true);
					mxEvent.consume(evt);
				}
			}
			else if (btn != null && /^(Arrow(Left|Right|Up|Down)|Home|End)$/.test(evt.key))
			{
				move(btn, evt);
				mxEvent.consume(evt);
			}
			else if (card != null && card.smPage != null && evt.key == 'F2')
			{
				rename(card.smPage);
				mxEvent.consume(evt);
			}
			else if (card != null && card.smPage != null && (evt.key == 'ContextMenu' ||
				(evt.key == 'F10' && evt.shiftKey)))
			{
				showMenu(card.smPage, btn, evt);
				mxEvent.consume(evt);
			}
			else if (btn != null && search.style.display != 'none' && evt.key.length == 1 &&
				!mxEvent.isControlDown(evt) && !mxEvent.isMetaDown(evt) && !mxEvent.isAltDown(evt) &&
				evt.key != ' ')
			{
				// Typing on a card filters the pages
				search.input.focus();
			}
			else if (evt.key == 'Tab')
			{
				// Tab stays in the popover, it leaves a docked overview
				var stops = (docked) ? [] : Dialog.getTabStops(div);

				if (stops.length > 0)
				{
					var i = stops.indexOf(document.activeElement);
					var target = (evt.shiftKey) ? ((i <= 0) ? stops[stops.length - 1] : null) :
						((i == stops.length - 1) ? stops[0] : null);

					if (target != null)
					{
						target.focus();
						mxEvent.consume(evt);
					}
				}

				evt.stopPropagation();
			}
			else
			{
				evt.stopPropagation();
			}
		});

		// Arrow down in the field goes to the cards
		mxEvent.addListener(search.input, 'keydown', function(evt)
		{
			if (evt.key == 'ArrowDown' || evt.key == 'Enter')
			{
				var buttons = getButtons();

				if (buttons.length > 0)
				{
					buttons[0].focus();
				}

				mxEvent.consume(evt);
			}
		});

		// Dragging a page moves it (Kym, 14 December 2026), as the cards of
		// Fusion move (SimpleUi.addCardDrag): a mouse drags a card after 4 px,
		// a touch or a pen (which scroll) after it rests for
		// EditorUi.pageOverviewHoldDelay (one that moves 8 px first
		// scrolls). While it is dragged the card is PageCardDragging and a
		// line of 2 in the accent shows the place before or after the card
		// under the pointer (PageCardDropBefore, PageCardDropAfter: beside
		// the tiles, above or below the rows of the list), none where the
		// page already is, and the grid scrolls at its edges. The drop moves the page in one step
		// of Undo, with page groups into the group of the page that it is
		// dropped next to (as on the page tabs); the overview stays open with
		// the focus on the page. Escape or a cancelled pointer drops nothing.
		// A touch that rests and asks for the menu (the long press of
		// Android) shows the page menu when it is released in place. Not in
		// the viewer, in a file that cannot be changed or with one page.
		var drag = null;

		// The cards of the pages in their order (not Insert Page)
		var getDragCards = function()
		{
			return Array.prototype.filter.call(grid.querySelectorAll('.' + p + 'PageCard'), function(card)
			{
				return card.smPage != null && !card.classList.contains(p + 'PageCardAdd');
			});
		};

		var clearDropMarks = function()
		{
			var marked = grid.querySelectorAll('.' + p + 'PageCardDropBefore, .' + p + 'PageCardDropAfter');

			for (var i = 0; i < marked.length; i++)
			{
				marked[i].classList.remove(p + 'PageCardDropBefore', p + 'PageCardDropAfter');
			}
		};

		// The card nearest to the pointer and the place before or after it:
		// by x and y in the tiles, by y in the list. None outside the part of
		// the cards in view (a release over the diagram drops nothing), and
		// only cards with a part in view (in the tiles a card scrolled out
		// can be nearer to a place in an empty row than the cards in view).
		var getDropPlace = function(x, y)
		{
			var bounds = grid.getBoundingClientRect();
			var clip = (drag != null && drag.scroller != null) ?
				getScrollerView(drag.scroller) : bounds;
			var top = Math.max(bounds.top, clip.top);
			var bottom = Math.min(bounds.bottom, clip.bottom);

			if (x < Math.max(bounds.left, clip.left) || x > Math.min(bounds.right, clip.right) ||
				y < top || y > bottom)
			{
				return null;
			}

			var list = getDragCards();
			var tiles = view == 'tiles';
			var result = null;
			var dist = Infinity;

			for (var i = 0; i < list.length; i++)
			{
				var r = list[i].getBoundingClientRect();

				if ((r.width > 0 || r.height > 0) && r.bottom > top && r.top < bottom)
				{
					var dx = Math.max(r.left - x, 0, x - r.right);
					var dy = Math.max(r.top - y, 0, y - r.bottom);
					var d = (tiles) ? dx * dx + dy * dy : dy;

					if (d < dist)
					{
						result = {card: list[i], after: (tiles) ? x > r.left + r.width / 2 :
							y > r.top + r.height / 2};
						dist = d;
					}
				}
			}

			return result;
		};

		// The move of the dragged page to the given place: its index, the
		// new index and the group (with page groups the group of the page
		// next to the place), or null where the page already is. The pages
		// are those of now (a change of the pages during the drag).
		var getDropMove = function(page, place)
		{
			var target = (place != null) ? place.card.smPage : null;
			var from = mxUtils.indexOf(ui.pages, page);
			var to = (target != null) ? mxUtils.indexOf(ui.pages, target) : -1;

			if (from >= 0 && to >= 0)
			{
				var slot = to + ((place.after) ? 1 : 0);
				var index = (from < slot) ? slot - 1 : slot;
				var group = (ui.isPageGroupsEnabled()) ? target.getGroup() : page.getGroup();

				if (index != from || group != page.getGroup())
				{
					return {from: from, to: index, group: group};
				}
			}

			return null;
		};

		var updateDrag = function()
		{
			var place = getDropPlace(drag.x, drag.y);
			clearDropMarks();
			drag.place = null;

			// The cards are made again after a change of the pages
			var card = cards.get(drag.page);

			if (card != null)
			{
				card.classList.add(p + 'PageCardDragging');
			}

			if (place != null && getDropMove(drag.page, place) != null)
			{
				place.card.classList.add(p + ((place.after) ? 'PageCardDropAfter' : 'PageCardDropBefore'));
				drag.place = place;
			}
		};

		// The part of the scroller in which its cards show: the panel of a
		// docked overview scrolls them below its sticky header (and above a
		// sticky foot), which cover them (Codex's review of the branch)
		var getScrollerView = function(scroller)
		{
			var r = scroller.getBoundingClientRect();
			var result = {left: r.left, top: r.top, right: r.right, bottom: r.bottom};

			if (docked)
			{
				for (var node = scroller.firstElementChild; node != null; node = node.nextElementSibling)
				{
					if (!node.contains(grid) && window.getComputedStyle(node).position == 'sticky')
					{
						var b = node.getBoundingClientRect();

						if (b.height > 0 && b.top <= result.top + 1 && b.bottom > result.top)
						{
							result.top = Math.min(b.bottom, result.bottom);
						}
						else if (b.height > 0 && b.bottom >= result.bottom - 1 && b.top < result.bottom)
						{
							result.bottom = Math.max(b.top, result.top);
						}
					}
				}
			}

			return result;
		};

		// The scroller of the cards (the grid, or the overview on phones)
		var getDragScroller = function()
		{
			// The panel of a docked overview scrolls its cards
			for (var node = grid; node != null && node.nodeType == 1 &&
				(docked || node != div.parentNode); node = node.parentNode)
			{
				var overflow = window.getComputedStyle(node).overflowY;

				if ((overflow == 'auto' || overflow == 'scroll') && node.scrollHeight > node.clientHeight)
				{
					return node;
				}
			}

			return null;
		};

		// Scrolls the card of the button into view (the arrow keys, the focus
		// on a page, a move). The panel of a docked overview shows it below its
		// sticky header (and above a sticky foot), which cover the edge of the
		// panel that scrollIntoView goes to (Codex's review of #2423); 4 px to
		// spare for the ring of the focus, as the padding of the grid
		var revealButton = function(btn)
		{
			btn.scrollIntoView({block: 'nearest'});
			var scroller = (docked) ? getDragScroller() : null;

			if (scroller != null)
			{
				var card = (btn.parentNode != null && btn.parentNode.nodeType == 1) ? btn.parentNode : btn;
				var view = getScrollerView(scroller);
				var r = card.getBoundingClientRect();
				var dy = (r.top < view.top + 4) ? r.top - view.top - 4 : ((r.bottom > view.bottom - 4) ?
					Math.min(r.bottom - view.bottom + 4, r.top - view.top - 4) : 0);

				if (dy != 0)
				{
					scroller.scrollTop += dy;
				}
			}
		};

		// Scrolls while the pointer is within 32 px of the top or the bottom
		// of the part of the scroller in view, up to 16 px each 30 ms; not for
		// a touch or a pen that has not moved yet (it rests on a card at the
		// edge)
		var autoScrollDrag = function()
		{
			if (drag != null && drag.scroller != null && (!drag.rest || drag.moved))
			{
				var r = getScrollerView(drag.scroller);
				var dy = (drag.y < r.top + 32) ? drag.y - r.top - 32 :
					((drag.y > r.bottom - 32) ? drag.y - r.bottom + 32 : 0);

				if (dy != 0)
				{
					var top = drag.scroller.scrollTop;
					drag.scroller.scrollTop += Math.max(-16, Math.min(16, dy / 2));

					if (drag.scroller.scrollTop != top)
					{
						updateDrag();
					}
				}
			}
		};

		// The click after a drag opens no page: the clicks of the next 100 ms,
		// or with the button still held (Escape) those up to 100 ms after its
		// release. A new press ends it (a release that was lost). Clicks of
		// the keyboard (detail 0) pass.
		var suppressClick = function(held)
		{
			var thread = null;

			var consume = function(evt)
			{
				if (evt.detail !== 0)
				{
					mxEvent.consume(evt);
				}
			};

			var remove = function()
			{
				window.clearTimeout(thread);
				window.removeEventListener('click', consume, true);
				window.removeEventListener('pointerup', release, true);
				window.removeEventListener('pointercancel', release, true);
				window.removeEventListener('pointerdown', remove, true);
			};

			var release = function()
			{
				window.clearTimeout(thread);
				thread = window.setTimeout(remove, 100);
			};

			window.addEventListener('click', consume, true);

			if (held)
			{
				window.addEventListener('pointerup', release, true);
				window.addEventListener('pointercancel', release, true);
				window.addEventListener('pointerdown', remove, true);
			}
			else
			{
				release();
			}
		};

		// A scroll during the drag without a move of the pointer (the wheel)
		// puts the line at the card that is under the pointer now
		var scrollDrag = function()
		{
			if (drag != null && drag.active)
			{
				updateDrag();
			}
		};

		var activateDrag = function()
		{
			drag.active = true;
			drag.scroller = getDragScroller();
			grid.classList.add(p + 'PageOverviewDrag');

			if (drag.scroller != null)
			{
				drag.scroller.addEventListener('scroll', scrollDrag);
			}

			if (window.getSelection != null)
			{
				window.getSelection().removeAllRanges();
			}

			drag.scroll = window.setInterval(autoScrollDrag, 30);
			updateDrag();
		};

		var moveDrag = function(evt)
		{
			// A mouse that moves without a button: the page did not see the
			// release (over another window), the drag drops nothing
			if (evt.pointerId == drag.id && evt.pointerType == 'mouse' && evt.buttons === 0)
			{
				stopDrag(false, null, false, true);
			}
			else if (evt.pointerId == drag.id)
			{
				drag.x = evt.clientX;
				drag.y = evt.clientY;
				var d = Math.max(Math.abs(drag.x - drag.x0), Math.abs(drag.y - drag.y0));

				if (d > 8)
				{
					drag.moved = true;
				}

				if (drag.active)
				{
					updateDrag();
				}
				// A touch or a pen that moves before it rests scrolls
				else if (drag.rest && d > 8)
				{
					stopDrag(false);
				}
				else if (!drag.rest && d > 4)
				{
					activateDrag();
				}

				if (drag != null && drag.active)
				{
					evt.preventDefault();
				}
			}
		};

		// The place of the drop is the one under the pointer at the release
		var upDrag = function(evt)
		{
			if (evt.pointerId == drag.id)
			{
				if (drag.active)
				{
					drag.x = evt.clientX;
					drag.y = evt.clientY;
					updateDrag();
				}

				stopDrag(true, evt);
			}
		};

		// A press of the pointer of the drag: the page did not see its
		// release, the drag drops nothing (and the press may start a drag)
		var downDrag = function(evt)
		{
			if (evt.pointerId == drag.id)
			{
				stopDrag(false, null, false, true);
			}
		};

		var cancelDrag = function(evt)
		{
			if (evt.pointerId == drag.id)
			{
				stopDrag(false);
			}
		};

		// Escape drops nothing and keeps the overview
		var keyDrag = function(evt)
		{
			if (evt.key == 'Escape' && drag.active)
			{
				stopDrag(false, null, true);
				mxEvent.consume(evt);
			}
		};

		// Drops the page if drop is true; held is true while the button is
		// still down (Escape, a rename), lost if the page did not see the
		// release (no click follows)
		var stopDrag = function(drop, evt, held, lost)
		{
			var d = drag;

			if (d == null)
			{
				return;
			}

			drag = null;
			window.clearTimeout(d.hold);
			window.clearInterval(d.scroll);

			if (d.scroller != null)
			{
				d.scroller.removeEventListener('scroll', scrollDrag);
			}

			document.removeEventListener('pointerdown', downDrag, true);
			document.removeEventListener('pointermove', moveDrag, true);
			document.removeEventListener('pointerup', upDrag, true);
			document.removeEventListener('pointercancel', cancelDrag, true);
			document.removeEventListener('keydown', keyDrag, true);
			clearDropMarks();
			grid.classList.remove(p + 'PageOverviewDrag');
			d.card.classList.remove(p + 'PageCardDragging');
			var card = cards.get(d.page);

			if (card != null)
			{
				card.classList.remove(p + 'PageCardDragging');
			}

			if (d.active)
			{
				if (!lost)
				{
					suppressClick(held);
				}

				// No move where the diagram became read-only or a page is
				// renamed since the press, nor for a touch that only rested
				var move = (drop && d.place != null && (!d.rest || d.moved) && graph.isEnabled() &&
					grid.querySelector('input') == null) ? getDropMove(d.page, d.place) : null;

				if (move != null)
				{
					if (ui.isPageGroupsEnabled())
					{
						var joins = move.group != d.page.getGroup();
						ui.movePageToGroup(move.from, move.to, move.group);

						// A page that joins a collapsed group expands it (as
						// on the page tabs)
						if (joins && move.group != null && ui.isPageGroupCollapsed(move.group))
						{
							ui.setPageGroupCollapsed(move.group, false);
						}
					}
					else
					{
						ui.movePage(move.from, move.to);
					}

					// The cards are new after the move
					card = cards.get(d.page);
					var btn = (card != null) ? card.querySelector('.' + p + 'PageCardOpen') : null;

					if (btn != null)
					{
						btn.focus();
						revealButton(btn);
					}
				}
				// The long press asked for the menu of the page
				else if (drop && d.menu && !d.moved && evt != null && isOpen())
				{
					card = cards.get(d.page);

					if (card != null && card.querySelector('.' + p + 'PageCardOpen') != null)
					{
						showMenu(d.page, card.querySelector('.' + p + 'PageCardOpen'), evt);
					}
				}
			}
		};

		// Pointer events, not mxClient.IS_POINTER, which is false on every
		// Mac, iPhone and iPad (whose browsers have pointer events)
		if (!lightbox && window.PointerEvent != null)
		{
			mxEvent.addListener(grid, 'pointerdown', function(evt)
			{
				var source = mxEvent.getSource(evt);

				if (drag == null && !evt.defaultPrevented && evt.isPrimary !== false && evt.button == 0 &&
					!evt.shiftKey && !evt.ctrlKey && !evt.metaKey && !evt.altKey && graph.isEnabled() &&
					ui.pages != null && ui.pages.length > 1 && grid.querySelector('input') == null &&
					source != null && source.closest != null && source.closest('.' + p + 'PageCardMore') == null)
				{
					var list = getDragCards();

					for (var i = 0; i < list.length; i++)
					{
						if (list[i].contains(source))
						{
							drag = {card: list[i], page: list[i].smPage, id: evt.pointerId,
								rest: evt.pointerType == 'touch' || evt.pointerType == 'pen',
								x0: evt.clientX, y0: evt.clientY, x: evt.clientX, y: evt.clientY};

							if (drag.rest)
							{
								drag.hold = window.setTimeout(function()
								{
									if (drag != null && !drag.active)
									{
										activateDrag();
									}
								}, EditorUi.pageOverviewHoldDelay);
							}

							document.addEventListener('pointerdown', downDrag, true);
							document.addEventListener('pointermove', moveDrag, true);
							document.addEventListener('pointerup', upDrag, true);
							document.addEventListener('pointercancel', cancelDrag, true);
							document.addEventListener('keydown', keyDrag, true);

							break;
						}
					}
				}
			});

			// No native drag of the card or its picture during a press
			grid.addEventListener('dragstart', function(evt)
			{
				if (drag != null)
				{
					mxEvent.consume(evt);
				}
			}, true);

			// A touch that drags does not scroll
			grid.addEventListener('touchmove', function(evt)
			{
				if (drag != null && drag.active && evt.cancelable)
				{
					evt.preventDefault();
				}
			}, {passive: false});

			// The long press of a touch shows no menu during the drag: the
			// menu of the page shows when it is released in place
			grid.addEventListener('contextmenu', function(evt)
			{
				if (drag != null && drag.rest)
				{
					drag.menu = true;

					if (!drag.active)
					{
						activateDrag();
					}

					mxEvent.consume(evt);
				}
			}, true);
		}

		// Clicks inside are not gestures of the diagram, presses outside close
		// it; a press inside closes the menu of the overview (which the
		// gesture handler of the document does not see)
		mxEvent.addGestureListeners(div, function(evt)
		{
			hidePopup();
			evt.stopPropagation();
		});

		var outside = function(evt)
		{
			var source = mxEvent.getSource(evt);

			// Presses on the anchor leave it to its click, which toggles
			if (isOpen() && !div.contains(source) && (ui.pageOverview.anchor == null ||
				!ui.pageOverview.anchor.contains(source)) && (ui.currentMenu == null ||
				ui.currentMenu.div == null || !ui.currentMenu.div.contains(source)) &&
				(source == null || source.closest == null || source.closest('.mxPopupMenu') == null))
			{
				ui.hidePageOverview();
			}
		};

		// The panel of a docked overview stays
		if (!docked)
		{
			document.addEventListener((mxClient.IS_POINTER) ? 'pointerdown' : 'mousedown', outside, true);
		}

		var changed = function()
		{
			if (ui.pages == null)
			{
				// The panel of a docked overview closes its host
				if (!docked)
				{
					ui.hidePageOverview();
				}
			}
			else
			{
				// Pages that changed get a new thumbnail
				var edit = arguments[1] != null && typeof arguments[1].getProperty === 'function' ?
					arguments[1].getProperty('edit') : null;

				if (edit != null && edit.changes != null)
				{
					for (var i = 0; i < edit.changes.length; i++)
					{
						if (!(edit.changes[i] instanceof RenamePage) && !(edit.changes[i] instanceof MovePage) &&
							!(edit.changes[i] instanceof ChangePageGroup))
						{
							thumbs['delete'](ui.currentPage);
							break;
						}
					}
				}

				refresh();

				if (ui.currentPage != null && !thumbs.has(ui.currentPage) && cards.get(ui.currentPage) != null)
				{
					enqueue(ui.currentPage);
				}

				place();
			}
		};

		// Another look closes the overview (a docked one closes with its host)
		var themeChanged = function()
		{
			if (!docked)
			{
				ui.hidePageOverview();
			}
		};

		// Dark mode makes the thumbnails that were made again in the new mode
		// (the others are made in it when their card is shown)
		var darkModeChanged = function()
		{
			var pages = [];

			thumbs.forEach(function(data, page)
			{
				pages.push(page);
			});

			thumbs.clear();

			// The cards hidden by the search are made again in the new mode
			spare.clear();

			for (var i = 0; i < pages.length; i++)
			{
				enqueue(pages[i]);
			}
		};

		graph.model.addListener(mxEvent.CHANGE, changed);
		ui.addListener('pageSelected', changed);
		ui.addListener('lockedChanged', changed);
		ui.addListener('currentThemeChanged', themeChanged);
		ui.addListener('darkModeChanged', darkModeChanged);

		var resize = function()
		{
			place();
		};

		mxEvent.addListener(window, 'resize', resize);

		// Over the page bar at its left, in the column of the canvas; over its
		// anchor where the page bar is hidden and the anchor is shown (the page
		// button of the footer of Sketch), below the Pages button of the top bar
		// of Simple without the tabs (simplePagesElt, in the upper half of the
		// window) and of Fusion with Page tabs off (smPagesBtn); a sheet at the
		// bottom where neither is shown (phones)
		var place = function()
		{
			// The panel of a docked overview places it
			if (docked)
			{
				return;
			}

			var anchor = (ui.pageOverview != null && ui.pageOverview.div == div) ?
				ui.pageOverview.anchor : null;
			var bar = (ui.tabContainer != null && ui.tabContainer.offsetParent != null) ?
				ui.tabContainer : ((anchor != null && anchor.offsetParent != null) ? anchor : null);
			div.classList.toggle(p + 'PageOverviewSheet', bar == null);

			if (bar != null)
			{
				var c = ui.container.getBoundingClientRect();
				var r = bar.getBoundingClientRect();
				var left = Math.round(r.left - c.left);

				// Inside the window where the page bar starts near its right end,
				// at the right end of an anchor there (the footer of Sketch)
				if (div.parentNode != null && left + div.offsetWidth > c.width - 8)
				{
					left = Math.max(8, Math.round(((bar == anchor) ? Math.min(r.right - c.left,
						c.width - 8) : c.width - 8) - div.offsetWidth));
				}

				div.style.left = left + 'px';

				if (bar == anchor && (anchor == ui.simplePagesElt || anchor == ui.smPagesBtn) &&
					r.top + r.bottom < c.top + c.bottom)
				{
					div.style.top = Math.round(r.bottom - c.top + skin.gap) + 'px';
					div.style.bottom = '';
					div.style.maxHeight = Math.min(480, Math.max(160, Math.round(c.bottom - r.bottom - 72))) + 'px';
				}
				else
				{
					div.style.top = '';
					div.style.bottom = Math.round(c.bottom - r.top + skin.gap) + 'px';
					div.style.maxHeight = Math.min(480, Math.max(160, Math.round(r.top - c.top - 72))) + 'px';
				}
			}
			else
			{
				div.style.left = '';
				div.style.top = '';
				div.style.bottom = '';
				div.style.maxHeight = '';
			}
		};

		div.classList.toggle(p + 'PageOverviewList', view == 'list');
		refresh();

		result = {div: div, place: place, refresh: refresh, rename: rename,
			inPlace: skin.startRename != null, docked: docked == true,
			setView: setView,
			getView: function()
			{
				return view;
			},
			getCard: function(page)
			{
				return cards.get(page);
			},
			focusCard: function(page)
			{
				var card = (page != null) ? cards.get(page) : null;
				var btn = (card != null) ? card.querySelector('.' + p + 'PageCardOpen') : getButtons()[0];

				if (btn != null)
				{
					btn.focus();
					revealButton(btn);
				}
			},
			destroy: function()
			{
				// A drag drops nothing and the menu of the overview closes
				// with it
				destroyed = true;
				stopDrag(false);
				hidePopup();

				if (thread != null)
				{
					window.clearTimeout(thread);
					thread = null;
				}

				if (observer != null)
				{
					observer.disconnect();
				}

				graph.model.removeListener(changed);
				ui.removeListener(changed);
				ui.removeListener(themeChanged);
				ui.removeListener(darkModeChanged);
				mxEvent.removeListener(window, 'resize', resize);
				document.removeEventListener((mxClient.IS_POINTER) ? 'pointerdown' : 'mousedown', outside, true);

				if (div.parentNode != null)
				{
					// The panel of a docked overview has its own transition
					if (skin.fadeOut != null && !docked)
					{
						skin.fadeOut(div);
					}

					div.parentNode.removeChild(div);
				}
			}};

		return result;
	};
})();
