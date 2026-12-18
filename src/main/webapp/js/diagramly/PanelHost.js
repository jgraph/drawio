/**
 * Copyright (c) 2026, JGraph Holdings Ltd
 * Copyright (c) 2026, draw.io AG
 */
/**
 * The panel host of Simple: Layers, Tags and the Text Outline open as panels
 * in the place of the Format panel (batch 14 of the plan of 13 November 2026
 * for Classic and Simple, "Panel-Ablage, Ebenen und Tags", with the Text
 * Outline of batch 15; the driver, 20 November 2026), after the model of
 * Arrange my diagram (LayoutPanel in LayoutPicker.js), and the width of the
 * right panel can be dragged and is kept (H33 of batch 19). Generate (the
 * chat of ChatWindow) opens there too, as Fusion shows it in its right panel
 * (the driver, 25 November 2026: "im simple den generate dialog mit dem
 * panel ersetzen"; decorateSidePanelChat below).
 *
 * Theme-neutral (app.min.js): the windows of before (LayersWindow, TagsWindow
 * and TextOutlineWindow) are built as before and their whole element moves
 * into the host, as Fusion moves them into its panel (adoptSimpleHostWindow
 * in SimpleWindows.js), so ui.actions.layersWindow, ui.menus.tagsWindow and
 * ui.actions.textOutlineWindow keep their interface for plugins. The head
 * has the title (with the shortcut in its tooltip, H19), Back to the Format
 * panel when it was shown (Escape goes one level back, H24) and Close; Tags
 * without tags show a note (H8, the Text Outline has its own), and phones
 * show the panel as a sheet at the bottom.
 *
 * Each panel has a row in Editor.featureDefaults (layersPanel, tagsPanel,
 * textOutlinePanel, generatePanel; panelResize for the width), on in Simple
 * in the web app (the panels also in the desktop app) and off in Classic, Sketch, Minimal and Atlas unless the URL
 * or the configuration switches them on (Sketch and Minimal have the Format
 * panel in a window and keep the windows). Generate is the panel in every
 * theme on every platform (the driver, 30 November 2026: "in classic, switch
 * to the generate panel instead of the generate dialog, so that means no
 * theme should now use the generate dialog"), in Sketch and Minimal in the
 * empty last column of the editor (isSidePanelColumnFree). Fusion has its own
 * panels (SimplePanels.js, SimpleGenerate.js, fixed in the rows) and is not
 * changed.
 */
(function()
{
	/**
	 * The panels of the host: the feature of Editor.featureDefaults, the key
	 * of the title, the action that toggles the window and the window. A
	 * panel with isEmpty shows the note of the key empty while it is empty.
	 */
	EditorUi.sidePanels = {
		layers: {feature: 'layersPanel', title: 'layers', action: 'layers',
			getWindow: function(ui)
			{
				return (ui.actions != null) ? ui.actions.layersWindow : null;
			}},
		tags: {feature: 'tagsPanel', title: 'tags', action: 'tags',
			getWindow: function(ui)
			{
				return (ui.menus != null) ? ui.menus.tagsWindow : null;
			},
			// The tag cloud of Graph.createTagsDialog has no rows without tags
			isEmpty: function(ui, wnd)
			{
				var cloud = (wnd.window.content != null) ? wnd.window.content.firstChild : null;

				return cloud != null && cloud.firstChild == null;
			},
			empty: 'noTagsInDiagram'},
		textOutline: {feature: 'textOutlinePanel', title: 'textOutline', action: 'textOutline',
			getWindow: function(ui)
			{
				return (ui.actions != null) ? ui.actions.textOutlineWindow : null;
			}},
		// The chat of Generate (ChatWindow) with its help in the head and the
		// list of its conversations as a menu (decorateSidePanelChat), in the
		// frame of the tool panels (tool, see showSidePanel)
		generate: {feature: 'generatePanel', title: 'generate', action: 'generate', tool: true,
			help: 'https://www.drawio.com/doc/faq/configure-ai-options',
			getWindow: function(ui)
			{
				return ui.chatWindow;
			},
			decorate: function(ui, wnd)
			{
				ui.decorateSidePanelChat(wnd);
			}}
	};

	/**
	 * The constructors of the windows of the panels.
	 */
	EditorUi.sidePanelWindows = {LayersWindow: 'layers', TagsWindow: 'tags',
		TextOutlineWindow: 'textOutline', ChatWindow: 'generate'};

	/**
	 * Least width of the editor in which the panels are in the place of the
	 * Format panel; narrower editors (phones) show them as a sheet at the
	 * bottom, as Arrange my diagram is a dialog there
	 * (EditorUi.layoutPanelMinWidth).
	 */
	EditorUi.sidePanelSheetWidth = 600;

	/**
	 * Least and largest width of the right panel in px: the default width of
	 * the Format panel (div.geFormatContainer in grapheditor.css) up to
	 * panelMaxWidth, and at most panelMaxRatio of the editor.
	 */
	EditorUi.panelMinWidth = 240;

	EditorUi.panelMaxWidth = 600;

	EditorUi.panelMaxRatio = 0.5;

	/**
	 * Steps in px of the arrow keys on the divider of the right panel.
	 */
	EditorUi.panelResizeStep = 16;

	/**
	 * Returns true if the given panel of EditorUi.sidePanels opens in the
	 * host: its feature is on, the editor has the Format panel as its last
	 * column (not the viewer) or, for a tool panel (Generate), leaves that
	 * column empty (isSidePanelColumnFree: Sketch and Minimal, whose Format
	 * panel is a window), and the theme is not Fusion, which has its own
	 * panels.
	 */
	EditorUi.prototype.isSidePanelEnabled = function(id)
	{
		var cfg = (Object.prototype.hasOwnProperty.call(EditorUi.sidePanels, id)) ?
			EditorUi.sidePanels[id] : null;

		return cfg != null && Editor.getFeatureTheme() != 'fusion' &&
			this.editor != null && !this.editor.isChromelessView() &&
			this.formatContainer != null && this.container != null &&
			(this.formatContainer.parentNode == this.container ||
			(cfg.tool && this.isSidePanelColumnFree())) &&
			Editor.isFeatureEnabled(cfg.feature);
	};

	/**
	 * Returns true if the last column of the editor is empty, as the Format
	 * panel is a window (Sketch and Minimal, EditorUi.initMinimalTheme), so
	 * that Generate takes that column as in Classic (the driver, 30 November
	 * 2026: "no theme should now use the generate dialog"). With windows=0
	 * the Format panel of Minimal is that column (formatElt) and is hidden
	 * under the panel like the window (see hideSidePanelFormat).
	 */
	EditorUi.prototype.isSidePanelColumnFree = function()
	{
		return (Editor.currentTheme == 'sketch' || Editor.currentTheme == 'min') &&
			this.container != null && this.diagramContainer != null &&
			this.diagramContainer.parentNode == this.container &&
			this.formatContainer.parentNode != this.container;
	};

	/**
	 * Returns true if the open panel is in the free last column of Sketch and
	 * Minimal (showSidePanel), where it takes the place of their Format window.
	 */
	EditorUi.prototype.isSidePanelInColumn = function()
	{
		return this.sidePanel != null && this.sidePanel.container != null &&
			this.sidePanel.container.classList.contains('geSidePanelColumn');
	};

	/**
	 * Hides the Format window of Sketch and Minimal (or their formatElt with
	 * windows=0) under the given panel in the last column of the editor, which
	 * it would cover, and keeps what it hid in the panel, so that
	 * showSidePanelFormat shows it again. The Format window and the panel are
	 * never shown together: whatever shows the window while the panel is open
	 * (Minimal's toggle of Format, setGraphEnabled of a file opened again)
	 * closes the panel, with one listener of the window for all panels.
	 */
	EditorUi.prototype.hideSidePanelFormat = function(panel)
	{
		if (this.formatWindow != null && this.formatWindow.window != null &&
			!this.formatWindow.window.sidePanelListener)
		{
			this.formatWindow.window.sidePanelListener = true;

			this.formatWindow.window.addListener(mxEvent.SHOW, mxUtils.bind(this, function()
			{
				if (this.isSidePanelInColumn())
				{
					this.hideSidePanel();
				}
			}));
		}

		if (this.formatWindow != null && this.formatWindow.window != null &&
			this.formatWindow.window.isVisible())
		{
			panel.formatWindow = this.formatWindow.window;
			panel.formatWindow.setVisible(false);
		}
		else if (this.formatElt != null && this.formatElt.parentNode == this.container &&
			this.formatElt.style.display != 'none')
		{
			panel.formatElt = this.formatElt;
			panel.formatElt.style.display = 'none';
		}
	};

	/**
	 * Shows the Format window or formatElt again that hideSidePanelFormat hid
	 * under the given panel, unless it is shown already (showing it while the
	 * panel is open closes the panel, see hideSidePanelFormat).
	 */
	EditorUi.prototype.showSidePanelFormat = function(panel)
	{
		if (panel.formatWindow != null)
		{
			if (this.formatWindow != null && this.formatWindow.window == panel.formatWindow &&
				!panel.formatWindow.isVisible())
			{
				panel.formatWindow.setVisible(true);
			}

			panel.formatWindow = null;
		}

		if (panel.formatElt != null)
		{
			if (panel.formatElt.style.display == 'none')
			{
				panel.formatElt.style.display = '';

				// Format skips its refreshes while it is hidden (immediateRefresh),
				// so a selection changed under the panel is shown now
				if (this.formatEltFormat != null && this.formatEltFormat.container == panel.formatElt)
				{
					this.formatEltFormat.refresh();
				}
			}

			panel.formatElt = null;
		}
	};

	/**
	 * Returns true if the panels are a sheet at the bottom (phones).
	 */
	EditorUi.prototype.isSidePanelSheet = function()
	{
		return this.container != null && this.container.clientWidth < EditorUi.sidePanelSheetWidth;
	};

	/**
	 * Builds the windows of the panels as before and moves them into the host
	 * if their panel is enabled (see adoptSidePanelWindow). The prototypes and
	 * the static members stay those of the windows, so plugins and instanceof
	 * see no difference. Fusion wraps them again with its own hosts
	 * (EditorUi.wrapSimpleWindow), where isSidePanelEnabled is false.
	 *
	 * Called once at the start of the first editor (EditorUi.prototype.init
	 * below), not when this file loads, so the wrapper is the outermost one
	 * and wraps the constructors that the files after this one install. A
	 * constructor that builds its window in a new layout without calling the
	 * one before (the Text Outline of TextOutlineLayout.js, after this file
	 * in app.min.js) would else skip the adoption and open as a window.
	 */
	EditorUi.installSidePanelWindows = function()
	{
		if (EditorUi.sidePanelWindowsInstalled)
		{
			return;
		}

		EditorUi.sidePanelWindowsInstalled = true;

		for (var name in EditorUi.sidePanelWindows)
		{
			(function(name, id)
			{
				var base = window[name];

				if (typeof base !== 'function')
				{
					return;
				}

				var wrapper = function(editorUi)
				{
					base.apply(this, arguments);

					if (editorUi != null && this.window != null && this.window.div != null &&
						typeof editorUi.isSidePanelEnabled === 'function' &&
						editorUi.isSidePanelEnabled(id))
					{
						editorUi.adoptSidePanelWindow(id, this);
					}
				};

				wrapper.prototype = base.prototype;

				for (var key in base)
				{
					if (Object.prototype.hasOwnProperty.call(base, key))
					{
						wrapper[key] = base[key];
					}
				}

				window[name] = wrapper;
			})(name, EditorUi.sidePanelWindows[name]);
		}
	};

	/**
	 * Makes the given window (with its mxWindow in wnd.window) the panel of
	 * the given id: it keeps its element and its listeners, loses its place,
	 * size and title bar and is shown and hidden in the host. Its element
	 * stays in the document while it is hidden, as mxWindow.destroy removes
	 * it from its parent.
	 */
	EditorUi.prototype.adoptSidePanelWindow = function(id, wnd)
	{
		var ui = this;
		var win = wnd.window;
		var div = win.div;

		win.sidePanel = id;
		div.classList.add('geSidePanelWindow');

		// The host is the region named by the title
		div.removeAttribute('role');
		div.removeAttribute('aria-label');
		div.style.left = '';
		div.style.top = '';
		div.style.width = '';
		div.style.height = '';
		div.style.zIndex = '';
		div.style.display = 'none';
		win.table.style.width = '';
		win.table.style.height = '';
		win.contentWrapper.style.height = '';

		if (div.parentNode != document.body)
		{
			document.body.appendChild(div);
		}

		win.isVisible = function()
		{
			return ui.sidePanel != null && ui.sidePanel.wnd == wnd;
		};

		win.show = function()
		{
			ui.showSidePanel(id, wnd);
		};

		win.hide = function()
		{
			if (ui.sidePanel != null && ui.sidePanel.wnd == wnd)
			{
				ui.hideSidePanel();
			}
		};

		var noop = function() {};
		win.activate = noop;
		win.fit = noop;
		win.setLocation = noop;
		win.setSize = noop;

		var destroy = win.destroy;

		win.destroy = function()
		{
			if (ui.sidePanel != null && ui.sidePanel.wnd == wnd)
			{
				ui.removeSidePanel();
			}

			destroy.apply(this, arguments);
		};

		// The parts of a panel that its window does not have (Generate)
		var cfg = EditorUi.sidePanels[id];

		if (cfg.decorate != null)
		{
			cfg.decorate(this, wnd);
		}
	};

	/**
	 * Shows the window of the given panel in the host in the place of the
	 * Format panel (or as a sheet on phones). Another panel and Arrange my
	 * diagram close, and so does the window of Tidy up and Style my diagram,
	 * which is in the same place (see showLayoutPanel).
	 */
	EditorUi.prototype.showSidePanel = function(id, wnd)
	{
		var cfg = EditorUi.sidePanels[id];
		var win = wnd.window;
		var previous = null;

		// The panel before is removed now and hears of it (hide) once this
		// one is in its place, so a listener of hide that opens a panel (eg. a
		// plugin) replaces this one and leaves no panel behind
		if (this.sidePanel != null)
		{
			if (this.sidePanel.wnd == wnd)
			{
				return;
			}

			previous = this.removeSidePanel();
		}

		if (this.layoutPanel != null && !this.layoutPanel.hosted &&
			typeof this.hideLayoutPanel === 'function')
		{
			this.hideLayoutPanel();
		}

		if (this.tidyWindow != null && typeof this.tidyWindow.destroy === 'function')
		{
			this.tidyWindow.destroy();
		}

		var ui = this;
		var graph = this.editor.graph;
		var tool = cfg.tool && typeof EditorUi.ToolPanel === 'function';
		var panel = {id: id, wnd: wnd, back: !tool && this.isFormatPanelVisible(),
			formatDisplay: this.formatContainer.style.display, tool: tool};
		var container = null;
		var header = null;
		var parent = null;

		// Help of a panel with a page of help (Generate), as the help icon in
		// the title bar of its window, not offline
		var help = (cfg.help != null && !this.isOffline()) ? function()
		{
			ui.openLink(cfg.help);
		} : null;

		if (tool)
		{
			// The frame of Arrange my diagram (EditorUi.ToolPanel in
			// LayoutPicker.js; the driver, 25 November 2026: "ich finde das von
			// Anordnen am besten, bitte überall verwenden"): the card with its
			// head, Close and Escape show the Format panel again as it was (no
			// Back), and phones keep the sheet (geSidePanelSheet), whose card
			// is flat (grapheditor.css)
			var frame = new EditorUi.ToolPanel(this, {className: 'geSidePanel', help: help,
				close: function()
				{
					ui.hideSidePanel(true);
				}});

			container = frame.container;
			header = frame.header;
			parent = frame.card;
			panel.frame = frame;
			panel.title = frame.title;
			panel.helpButton = frame.helpButton;
			panel.closeButton = frame.closeButton;
		}
		else
		{
			container = document.createElement('div');
			container.className = 'geSidePanel';
			container.setAttribute('role', 'region');
			parent = container;

			header = document.createElement('div');
			header.className = 'geSidePanelHeader';
			container.appendChild(header);

			var title = document.createElement('div');
			title.className = 'geSidePanelTitle';
			title.setAttribute('role', 'heading');
			title.setAttribute('aria-level', '2');
			title.id = 'geSidePanelTitle' + EditorUi.sidePanelCount++;
			container.setAttribute('aria-labelledby', title.id);
			header.appendChild(title);
			panel.title = title;

			if (help != null)
			{
				panel.helpButton = this.createSidePanelButton('geSidePanelHelp', '?', help);
				header.appendChild(panel.helpButton);
			}

			// Close also hides the Format panel under a panel that came from it
			panel.closeButton = this.createSidePanelButton('geSidePanelClose', '×', function()
			{
				var back = panel.back;
				ui.hideSidePanel(true);

				if (back)
				{
					ui.toggleFormatPanel(false);
				}
			});
			header.appendChild(panel.closeButton);
		}

		container.setAttribute('data-panel', id);
		panel.container = container;
		panel.header = header;

		var body = document.createElement('div');
		body.className = 'geSidePanelBody';
		parent.appendChild(body);
		panel.body = body;

		if (cfg.isEmpty != null)
		{
			panel.empty = document.createElement('div');
			panel.empty.className = 'geSidePanelEmpty';
			body.appendChild(panel.empty);
		}

		this.sidePanel = panel;
		this.updateSidePanelBack();

		// Escape goes one level back (to the Format panel if it was shown) and
		// the focus goes to the diagram, unless an element of the panel used it
		// (eg. renaming a layer)
		mxEvent.addListener(container, 'keydown', function(evt)
		{
			if (evt.keyCode == 27 /* Escape */ && !evt.defaultPrevented)
			{
				ui.hideSidePanel(true);
				mxEvent.consume(evt);
			}
		});

		// A tree (the Text Outline) uses Escape to give the focus to the
		// diagram, which the panel also does, so Escape in a tree goes back
		// before the tree consumes it. A field in the tree (eg. a label edited
		// in place in the Text Outline of TextOutlineLayout.js) keeps Escape,
		// which ends its edit
		panel.treeEscape = function(evt)
		{
			var target = evt.target;

			if (evt.keyCode == 27 /* Escape */ && !evt.defaultPrevented &&
				ui.sidePanel == panel && target != null && target.closest != null &&
				target.closest('[role="tree"]') != null && !ui.isTextInputElement(target))
			{
				ui.hideSidePanel(true);
				mxEvent.consume(evt);
			}
		};

		container.addEventListener('keydown', panel.treeEscape, true);

		// The note of an empty panel follows the diagram and the content of
		// the window, which also changes without an event (eg. Add of Tags
		// without a selection lists a new tag)
		if (panel.empty != null)
		{
			panel.update = function()
			{
				if (ui.sidePanel == panel)
				{
					ui.updateSidePanelEmpty();
				}
			};

			graph.getModel().addListener(mxEvent.CHANGE, panel.update);
			graph.getSelectionModel().addListener(mxEvent.CHANGE, panel.update);
			graph.addListener(mxEvent.REFRESH, panel.update);

			if (typeof MutationObserver !== 'undefined' && win.content != null)
			{
				panel.observer = new MutationObserver(panel.update);
				panel.observer.observe(win.content, {childList: true, subtree: true});
			}
		}

		body.appendChild(win.div);
		win.div.style.display = '';
		this.formatContainer.style.display = 'none';

		// After the Format panel, or in the empty last column of Sketch and
		// Minimal, whose Format window it hides (isSidePanelColumnFree)
		if (this.formatContainer.parentNode == this.container)
		{
			this.container.insertBefore(container, this.formatContainer.nextSibling);
		}
		else
		{
			container.classList.add('geSidePanelColumn');
			this.hideSidePanelFormat(panel);
			this.container.appendChild(container);
		}

		this.updateSidePanelSheet();
		graph.sizeDidChange();

		if (previous != null)
		{
			previous.wnd.window.fireEvent(new mxEventObject(mxEvent.HIDE));
		}

		// Unless a listener of hide opened another panel
		if (this.sidePanel == panel)
		{
			win.fireEvent(new mxEventObject(mxEvent.SHOW));
			this.updateSidePanelEmpty();
			this.updatePanelResizer();
		}
	};

	/**
	 * Counter for the IDs of the titles of the panels.
	 */
	EditorUi.sidePanelCount = 0;

	/**
	 * Creates a button of the head of the panels.
	 */
	EditorUi.prototype.createSidePanelButton = function(className, label, fn)
	{
		var btn = document.createElement('button');
		btn.setAttribute('type', 'button');
		btn.className = 'geSidePanelButton ' + className;
		mxUtils.write(btn, label);

		mxEvent.addListener(btn, 'click', function(evt)
		{
			fn();
			mxEvent.consume(evt);
		});

		return btn;
	};

	/**
	 * Gives the chat of Generate (ChatWindow) the parts of a panel, as Fusion
	 * does in its right panel (decorateSimpleChatWindow in SimpleGenerate.js),
	 * in the look of Simple: the list of conversations at the left of the
	 * window (150 px of the 240 px of the panel) is a menu in a bar above the
	 * conversation (the conversations with a checkmark on the current one, New
	 * Chat and Delete...) with New Chat at the end of the bar, a conversation
	 * without content shows a hint, and the composer of the window (Attach,
	 * Paste of the clipboard backend, the backend, Dictate, the counter of the
	 * free model and Send) stays at the bottom. The window keeps its logic: the
	 * parts call the functions of ChatWindow.controls. Titles of conversations
	 * are the words of the user and are only written as text.
	 */
	EditorUi.prototype.decorateSidePanelChat = function(wnd)
	{
		var ui = this;
		var c = wnd.controls;

		if (c == null || c.root == null || c.root.classList.contains('geChatPanel'))
		{
			return;
		}

		var root = c.root;
		root.classList.add('geChatPanel');

		// The list of the window is the menu of the bar, the padding of the
		// conversation is in the CSS
		c.conversationBar.style.display = 'none';
		c.main.style.padding = '';

		// The window sets these once; the panel sets them in its CSS, closer to
		// the Generate panel of Fusion (the driver, 25 November 2026: "beim
		// simple generate panel mehr style von fusion reinbringen"): the
		// composer with a border that shows the focus, the text and the
		// conversation in the size of the panel and a quiet backend
		var clear = function(elt, keys)
		{
			if (elt != null)
			{
				for (var i = 0; i < keys.length; i++)
				{
					elt.style[keys[i]] = '';
				}
			}
		};

		clear(c.history, ['fontSize']);
		clear(c.composer, ['borderRadius', 'backgroundColor', 'padding', 'marginTop']);
		clear(c.input, ['fontSize', 'padding']);
		clear(c.backendSelect, ['borderColor', 'background', 'fontSize', 'opacity', 'padding']);
		clear(c.sendButton, ['opacity', 'height']);

		// Send is the one primary action of the composer, as in Fusion: the
		// image of the window in a button of the accent color, which the
		// keyboard reaches (Enter and Space click the image)
		var send = document.createElement('span');
		send.className = 'geChatPanelSend';
		send.setAttribute('role', 'button');
		send.setAttribute('tabindex', '0');
		c.sendButton.parentNode.insertBefore(send, c.sendButton);
		send.appendChild(c.sendButton);
		c.sendButton.setAttribute('alt', '');

		mxEvent.addListener(send, 'click', function(evt)
		{
			if (evt.target == send)
			{
				c.sendButton.click();
			}
		});

		mxEvent.addListener(send, 'keydown', function(evt)
		{
			if (evt.key == 'Enter' || evt.key == ' ')
			{
				c.sendButton.click();
				mxEvent.consume(evt);
			}
		});

		wnd.focus = function()
		{
			c.input.focus();
		};

		var bar = document.createElement('div');
		bar.className = 'geChatPanelBar';

		var titleBtn = document.createElement('button');
		titleBtn.setAttribute('type', 'button');
		titleBtn.setAttribute('aria-haspopup', 'menu');
		titleBtn.className = 'geChatPanelTitle';
		var titleText = document.createElement('span');
		titleText.className = 'geChatPanelTitleText';
		titleBtn.appendChild(titleText);
		var chevron = document.createElement('span');
		chevron.className = 'geChatPanelChevron';
		titleBtn.appendChild(chevron);
		bar.appendChild(titleBtn);

		// Only an empty conversation is a new chat: one with content but no
		// title (a paste of the clipboard backend or an attachment sent alone)
		// shows the hint of the list of the window, Describe your diagram
		var getTitle = function(entry)
		{
			return (entry.title != null) ? entry.title : ((entry.empty) ?
				mxResources.get('newChat') : mxResources.get('describeYourDiagram'));
		};

		mxEvent.addListener(titleBtn, 'click', function(evt)
		{
			var offset = mxUtils.getOffset(titleBtn);

			ui.showPopupMenu(function(menu, parent)
			{
				var list = c.getConversations();
				var current = null;

				for (var i = 0; i < list.length; i++)
				{
					(function(entry)
					{
						var item = menu.addItem(getTitle(entry), null, function()
						{
							c.selectConversation(entry.conversation);
						}, parent);

						if (entry.current)
						{
							current = entry;
							menu.addCheckmark(item, Editor.checkmarkImage);
						}
					})(list[i]);
				}

				menu.addSeparator(parent);

				menu.addItem(mxResources.get('newChat'), null, function()
				{
					c.newConversation();
				}, parent);

				// Asks first, as the delete of the list of the window
				menu.addItem(mxResources.get('delete') + '...', null, function()
				{
					var conv = c.getCurrentConversation();

					ui.confirm(mxResources.get('areYouSure'), function()
					{
						c.removeConversation(conv);
					});
				}, parent, null, current != null && !current.empty);
			}, offset.x, offset.y + titleBtn.offsetHeight + 2, evt);

			mxEvent.consume(evt);
		});

		var spacer = document.createElement('div');
		spacer.className = 'geChatPanelSpacer';
		bar.appendChild(spacer);

		var newBtn = this.createSidePanelButton('geChatPanelNew', '+', function()
		{
			c.newConversation();
		});

		bar.appendChild(newBtn);
		c.main.insertBefore(bar, c.main.firstChild);

		// The hint of a conversation without content in the free height, with
		// the sparkle of Generate above it, as the empty state of Fusion
		var empty = document.createElement('div');
		empty.className = 'geChatPanelEmpty';
		var emptyIcon = document.createElement('div');
		emptyIcon.className = 'geChatPanelEmptyIcon';
		var sparkle = document.createElement('img');
		sparkle.className = 'geAdaptiveAsset';
		sparkle.setAttribute('src', Editor.thinSparklesImage);
		sparkle.setAttribute('alt', '');
		emptyIcon.appendChild(sparkle);
		empty.appendChild(emptyIcon);
		var emptyTitle = document.createElement('div');
		emptyTitle.className = 'geChatPanelEmptyTitle';
		empty.appendChild(emptyTitle);
		var emptyHint = document.createElement('div');
		empty.appendChild(emptyHint);
		c.main.insertBefore(empty, c.history);

		// Follows the conversations, their content and the language
		var update = function()
		{
			var current = c.getCurrentConversation();
			var entry = {title: (current != null) ? current.title : null, empty: c.isEmpty()};
			var title = getTitle(entry);
			titleText.textContent = title;
			titleText.classList.toggle('geChatPanelUntitled', entry.title == null && !entry.empty);
			titleBtn.setAttribute('title', title);
			newBtn.setAttribute('title', mxResources.get('newChat'));
			newBtn.setAttribute('aria-label', mxResources.get('newChat'));
			send.setAttribute('title', mxResources.get('sendMessage'));
			send.setAttribute('aria-label', mxResources.get('sendMessage'));
			emptyTitle.textContent = mxResources.get('describeYourDiagram');
			emptyHint.textContent = mxResources.get('generateEmptyHint');
			root.classList.toggle('geChatPanelIsEmpty', entry.empty);
		};

		var onChange = c.onChange;

		c.onChange = function()
		{
			if (onChange != null)
			{
				onChange.apply(this, arguments);
			}

			update();
		};

		// The texts of a language that changed while the panel was closed
		wnd.window.addListener(mxEvent.SHOW, update);
		wnd.updateSidePanelTexts = update;
		update();

		// The height of the conversation that can not shrink in a low sheet:
		// the padding, the bar and the composer (the hint and the history
		// give their height first, see updateSidePanelMinHeight)
		wnd.getSidePanelMinHeight = function()
		{
			var outer = function(elt)
			{
				var style = window.getComputedStyle(elt);

				return elt.offsetHeight + (parseFloat(style.marginTop) || 0) +
					(parseFloat(style.marginBottom) || 0);
			};

			var style = window.getComputedStyle(c.main);

			return (parseFloat(style.paddingTop) || 0) + (parseFloat(style.paddingBottom) || 0) +
				outer(bar) + outer(c.composer);
		};

		// The composer grows with its text and attachments, and the grabber
		// of the sheet takes height from the window. The sheet changes in the
		// next frame: a change of the height of the observed window in the
		// callback would end the loop of the observer with an error
		if (typeof ResizeObserver !== 'undefined')
		{
			var pending = false;

			var observer = new ResizeObserver(function()
			{
				if (!pending)
				{
					pending = true;

					window.requestAnimationFrame(function()
					{
						pending = false;

						if (ui.sidePanel != null && ui.sidePanel.wnd == wnd)
						{
							ui.updateSidePanelMinHeight();
						}
					});
				}
			});

			observer.observe(root);
			observer.observe(c.composer);

			wnd.window.addListener(mxEvent.DESTROY, function()
			{
				observer.disconnect();
			});
		}
	};

	/**
	 * Updates the texts of the open panel: the title with the shortcut of its
	 * action in the tooltip (H19), Back and Close with Escape, the note of an
	 * empty panel (eg. in a new language, see rebuildPanels).
	 */
	EditorUi.prototype.updateSidePanelTexts = function()
	{
		var panel = this.sidePanel;

		if (panel != null)
		{
			var cfg = EditorUi.sidePanels[panel.id];
			var text = mxResources.get(cfg.title);
			var action = (this.actions != null) ? this.actions.get(cfg.action) : null;
			var esc = ' (Esc)';

			panel.title.textContent = text;
			panel.title.setAttribute('title', (action != null && action.shortcut != null) ?
				text + ' (' + action.shortcut + ')' : text);

			if (panel.backButton != null)
			{
				panel.backButton.setAttribute('aria-label', mxResources.get('back'));
				panel.backButton.setAttribute('title', mxResources.get('back') + esc);
				panel.closeButton.setAttribute('aria-label', mxResources.get('close'));
				panel.closeButton.setAttribute('title', mxResources.get('close'));
			}
			else
			{
				panel.closeButton.setAttribute('aria-label', mxResources.get('close'));
				panel.closeButton.setAttribute('title', mxResources.get('close') + esc);
			}

			if (panel.helpButton != null)
			{
				panel.helpButton.setAttribute('aria-label', mxResources.get('help'));
				panel.helpButton.setAttribute('title', mxResources.get('help'));
			}

			if (panel.empty != null)
			{
				panel.empty.textContent = mxResources.get(cfg.empty);
			}

			if (panel.wnd != null && typeof panel.wnd.updateSidePanelTexts === 'function')
			{
				panel.wnd.updateSidePanelTexts();
			}
		}
	};

	/**
	 * Adds or removes Back in the head of the open panel: it goes back to the
	 * Format panel under the panel (one level back, H24), so it is there
	 * while the Format panel is shown under it (see toggleFormatPanel).
	 */
	EditorUi.prototype.updateSidePanelBack = function()
	{
		var panel = this.sidePanel;

		if (panel != null)
		{
			var ui = this;

			if (panel.back && panel.backButton == null)
			{
				panel.backButton = this.createSidePanelButton('geSidePanelBack', '‹', function()
				{
					ui.hideSidePanel(true);
				});
				panel.header.insertBefore(panel.backButton, panel.header.firstChild);
			}
			else if (!panel.back && panel.backButton != null)
			{
				// The focus on Back stays in the panel
				var focused = document.activeElement == panel.backButton;
				panel.backButton.parentNode.removeChild(panel.backButton);
				panel.backButton = null;

				if (focused)
				{
					panel.closeButton.focus();
				}
			}

			this.updateSidePanelTexts();
		}
	};

	/**
	 * Shows the note of the open panel while it is empty (H8).
	 */
	EditorUi.prototype.updateSidePanelEmpty = function()
	{
		var panel = this.sidePanel;

		if (panel != null && panel.empty != null)
		{
			var cfg = EditorUi.sidePanels[panel.id];
			panel.empty.style.display = (cfg.isEmpty(this, panel.wnd)) ? '' : 'none';
		}
	};

	/**
	 * Makes the open panel a sheet at the bottom in narrow editors (phones),
	 * and so the tool panel (Arrange my diagram and Style my diagram of
	 * Simple, see ToolPanel.updateSheet in LayoutPicker.js).
	 */
	EditorUi.prototype.updateSidePanelSheet = function()
	{
		if (this.sidePanel != null)
		{
			var sheet = this.isSidePanelSheet();

			if (sheet != this.sidePanel.container.classList.contains('geSidePanelSheet'))
			{
				this.sidePanel.container.classList.toggle('geSidePanelSheet', sheet);
				this.editor.graph.sizeDidChange();
			}

			this.updateSidePanelMinHeight();
		}

		if (this.toolPanel != null)
		{
			this.toolPanel.updateSheet();
		}

		// The height of a sheet follows the editor, and the toast above it
		// follows the sheet (UndoToast.place; Codex's review of #1723: a lower
		// editor left the toast above it), also a sheet that opens (Claude's
		// review of #1723: without the grabber it covered the toast)
		if (typeof this.placeUndoToast === 'function')
		{
			this.placeUndoToast();
		}
	};

	/**
	 * Gives the sheet of the open panel the height that the parts of its
	 * window need, which can not shrink (--ge-sheet-min, used by the sheet of
	 * Generate in grapheditor.css): the head and the grabber of the sheet and
	 * the height that the window returns from getSidePanelMinHeight (the bar
	 * and the composer of the chat, decorateSidePanelChat). The heights of the
	 * head and the grabber do not depend on the height of the sheet, so the
	 * value is the same after the sheet took it.
	 */
	EditorUi.prototype.updateSidePanelMinHeight = function()
	{
		var panel = this.sidePanel;

		if (panel != null)
		{
			var container = panel.container;
			var min = (container.classList.contains('geSidePanelSheet') && panel.wnd != null &&
				typeof panel.wnd.getSidePanelMinHeight === 'function') ?
				panel.wnd.getSidePanelMinHeight() : 0;

			if (min > 0)
			{
				var value = Math.ceil(container.offsetHeight - panel.body.offsetHeight + min) + 'px';

				if (container.style.getPropertyValue('--ge-sheet-min') != value)
				{
					container.style.setProperty('--ge-sheet-min', value);
				}
			}
			else if (container.style.getPropertyValue('--ge-sheet-min') != '')
			{
				container.style.removeProperty('--ge-sheet-min');
			}
		}
	};

	/**
	 * Removes the open panel without events: its window goes back to the
	 * document, hidden, and the Format panel shows again as it was. Returns
	 * the removed panel.
	 */
	EditorUi.prototype.removeSidePanel = function()
	{
		var panel = this.sidePanel;

		if (panel != null)
		{
			var graph = this.editor.graph;
			var div = panel.wnd.window.div;
			this.sidePanel = null;

			if (panel.update != null)
			{
				graph.getModel().removeListener(panel.update);
				graph.getSelectionModel().removeListener(panel.update);
				graph.removeListener(panel.update);
			}

			if (panel.observer != null)
			{
				panel.observer.disconnect();
				panel.observer = null;
			}

			if (div != null)
			{
				div.style.display = 'none';
				document.body.appendChild(div);
			}

			mxEvent.release(panel.container);

			if (panel.treeEscape != null)
			{
				panel.container.removeEventListener('keydown', panel.treeEscape, true);
			}

			if (panel.container.parentNode != null)
			{
				panel.container.parentNode.removeChild(panel.container);
			}

			this.formatContainer.style.display = panel.formatDisplay || '';
			this.showSidePanelFormat(panel);
			graph.sizeDidChange();
			this.updatePanelResizer();

			// The undo toast above the sheet of the panel goes back to the
			// bottom of the canvas (UndoToast.place; Claude's review of #1723:
			// it stayed high on the canvas)
			if (typeof this.placeUndoToast === 'function')
			{
				this.placeUndoToast();
			}

			// The hidden Format panel skipped the changes of the selection (see
			// Format.immediateRefresh), so its controls would change the cells
			// that were selected before the panel opened
			if (this.format != null)
			{
				this.format.refresh();
			}
		}

		return panel;
	};

	/**
	 * Hides the open panel and fires hide on its window, so its action and
	 * the menus follow. The diagram gets the focus if focus is true, or if
	 * focus is null and the focus was in the panel (false leaves the focus to
	 * what comes next, eg. another panel).
	 */
	EditorUi.prototype.hideSidePanel = function(focus)
	{
		var panel = this.sidePanel;

		if (panel != null)
		{
			var focused = (focus != null) ? focus :
				panel.container.contains(document.activeElement);
			this.removeSidePanel();
			panel.wnd.window.fireEvent(new mxEventObject(mxEvent.HIDE));

			if (focused)
			{
				this.editor.graph.container.focus();
			}
		}
	};

	/**
	 * The open panel is the format region of the keyboard (see
	 * getTabRegions).
	 */
	var editorUiGetFormatRegion = EditorUi.prototype.getFormatRegion;

	EditorUi.prototype.getFormatRegion = function()
	{
		return (this.sidePanel != null) ? this.sidePanel.container :
			editorUiGetFormatRegion.apply(this, arguments);
	};

	/**
	 * Focusing the Format panel (Shift+Enter) focuses the open panel.
	 */
	var editorUiFocusFormatPanel = EditorUi.prototype.focusFormatPanel;

	EditorUi.prototype.focusFormatPanel = function()
	{
		if (this.sidePanel != null)
		{
			var wnd = this.sidePanel.wnd;

			if (typeof wnd.focus === 'function')
			{
				wnd.focus();
			}
			else
			{
				var elt = this.sidePanel.body.querySelector('button, input, select, ' +
					'textarea, a[href], [tabindex]:not([tabindex="-1"])');

				if (elt != null)
				{
					elt.focus();
				}
			}
		}
		else
		{
			editorUiFocusFormatPanel.apply(this, arguments);
		}
	};

	/**
	 * Showing or hiding the Format panel closes the panel in its place: the
	 * toggle shows the Format panel again (as with Arrange my diagram, see
	 * LayoutPicker.js). The toggles of the size of the window (see
	 * windowResized) keep the panel and show or hide the Format panel under
	 * it, where Back goes.
	 */
	var editorUiToggleFormatPanel = EditorUi.prototype.toggleFormatPanel;

	EditorUi.prototype.toggleFormatPanel = function(visible)
	{
		if (this.sidePanel != null)
		{
			if (this.sidePanelWindowResize && visible != null)
			{
				// A tool panel has no Back (showSidePanel)
				this.sidePanel.back = !this.sidePanel.tool && visible && this.format != null;
				this.updateSidePanelBack();
			}
			else
			{
				// In the free column of Sketch and Minimal the panel is in the
				// place of their Format window: the toggle closes the panel
				// (which shows the window again if it hid it) and shows the
				// window if it was closed before (formatWidth is the column of
				// the other themes, not this window)
				var column = this.isSidePanelInColumn();
				this.hideSidePanel();

				if (visible == null && (column ? this.isFormatPanelVisible() : this.formatWidth > 0))
				{
					return;
				}
			}
		}

		editorUiToggleFormatPanel.apply(this, arguments);
	};

	/**
	 * Marks the toggles of the Format panel of a change of the size of the
	 * window (Simple hides the Format panel below Editor.smallScreenWidth and
	 * shows it again above), which keep the open panel.
	 */
	var editorUiWindowResized = EditorUi.prototype.windowResized;

	EditorUi.prototype.windowResized = function()
	{
		var previous = this.sidePanelWindowResize;
		this.sidePanelWindowResize = true;

		try
		{
			return editorUiWindowResized.apply(this, arguments);
		}
		finally
		{
			this.sidePanelWindowResize = previous;
		}
	};

	/**
	 * Arrange my diagram in the place of the Format panel closes the open
	 * panel (and the other way, see showSidePanel).
	 */
	var editorUiShowLayoutPanel = EditorUi.prototype.showLayoutPanel;

	if (editorUiShowLayoutPanel != null)
	{
		EditorUi.prototype.showLayoutPanel = function()
		{
			// The panel hears of it (hide) once Arrange my diagram is in its
			// place (see showSidePanel)
			var previous = this.removeSidePanel();
			editorUiShowLayoutPanel.apply(this, arguments);
			this.updatePanelResizer();

			if (previous != null)
			{
				previous.wnd.window.fireEvent(new mxEventObject(mxEvent.HIDE));
			}
		};
	}

	var editorUiHideLayoutPanel = EditorUi.prototype.hideLayoutPanel;

	if (editorUiHideLayoutPanel != null)
	{
		EditorUi.prototype.hideLayoutPanel = function()
		{
			editorUiHideLayoutPanel.apply(this, arguments);
			this.updatePanelResizer();
		};
	}

	/**
	 * A new language updates the texts of the open panel.
	 */
	var editorUiRebuildPanels = EditorUi.prototype.rebuildPanels;

	EditorUi.prototype.rebuildPanels = function()
	{
		editorUiRebuildPanels.apply(this, arguments);
		this.updateSidePanelTexts();
		this.updatePanelResizer();
	};

	/**
	 * A change of the theme closes the open panel; the windows are destroyed
	 * (destroyWindows) and built again for the new theme.
	 */
	var editorUiSwitchTheme = EditorUi.prototype.switchTheme;

	if (editorUiSwitchTheme != null)
	{
		EditorUi.prototype.switchTheme = function(value)
		{
			if (this.sidePanel != null)
			{
				this.hideSidePanel(false);
			}

			editorUiSwitchTheme.apply(this, arguments);
		};
	}

	/**
	 * Windows in the host keep no place or size: their state in the settings
	 * stays the one of the window (as in Fusion, see SimpleWindows.js), and
	 * they are not opened at startup (restoreVisibleWindows), as the panel is
	 * opened by the user.
	 */
	var editorUiSaveWindowState = EditorUi.prototype.saveWindowState;

	if (editorUiSaveWindowState != null)
	{
		EditorUi.prototype.saveWindowState = function(name, wrapperWindow)
		{
			if (wrapperWindow == null || wrapperWindow.window == null ||
				wrapperWindow.window.sidePanel == null)
			{
				editorUiSaveWindowState.apply(this, arguments);
			}
		};
	}

	var editorUiRestoreWindowState = EditorUi.prototype.restoreWindowState;

	if (editorUiRestoreWindowState != null)
	{
		EditorUi.prototype.restoreWindowState = function(name, wrapperWindow)
		{
			return (wrapperWindow != null && wrapperWindow.window != null &&
				wrapperWindow.window.sidePanel != null) ? null :
				editorUiRestoreWindowState.apply(this, arguments);
		};
	}

	var editorUiRestoreVisibleWindows = EditorUi.prototype.restoreVisibleWindows;

	if (editorUiRestoreVisibleWindows != null)
	{
		EditorUi.prototype.restoreVisibleWindows = function()
		{
			var names = this.restoredWindows;

			if (names != null)
			{
				var own = Object.prototype.hasOwnProperty.call(this, 'restoredWindows');

				this.restoredWindows = names.filter(mxUtils.bind(this, function(name)
				{
					return !this.isSidePanelEnabled(name);
				}));

				try
				{
					editorUiRestoreVisibleWindows.apply(this, arguments);
				}
				finally
				{
					if (own)
					{
						this.restoredWindows = names;
					}
					else
					{
						delete this.restoredWindows;
					}
				}
			}
			else
			{
				editorUiRestoreVisibleWindows.apply(this, arguments);
			}
		};
	}

	/**
	 * A file with layers does not open the Layers panel when it is loaded, as
	 * it would take the place of the Format panel: the user opens the panels
	 * (as in Fusion, see showLayersDialog in SimpleWindows.js). An open panel
	 * stays open.
	 */
	var editorUiShowLayersDialog = EditorUi.prototype.showLayersDialog;

	if (editorUiShowLayersDialog != null)
	{
		EditorUi.prototype.showLayersDialog = function()
		{
			if (!this.isSidePanelEnabled('layers'))
			{
				editorUiShowLayersDialog.apply(this, arguments);
			}
		};
	}

	/**
	 * Returns true if the width of the right panel can be dragged: the feature
	 * panelResize where the Format panel is the last column of the editor
	 * (not in Fusion, which has its own panel).
	 */
	EditorUi.prototype.isPanelResizeEnabled = function()
	{
		return Editor.getFeatureTheme() != 'fusion' && this.editor != null &&
			!this.editor.isChromelessView() && this.formatContainer != null &&
			this.container != null && this.formatContainer.parentNode == this.container &&
			Editor.isFeatureEnabled('panelResize');
	};

	/**
	 * Returns the given width of the right panel in the bounds of the editor.
	 */
	EditorUi.prototype.clampPanelWidth = function(width)
	{
		var max = Math.min(EditorUi.panelMaxWidth, Math.floor(
			this.container.clientWidth * EditorUi.panelMaxRatio));

		return Math.round(Math.max(EditorUi.panelMinWidth, Math.min(max, width)));
	};

	/**
	 * Returns the width of the right panel: the stored width in the bounds of
	 * the editor, else the default.
	 */
	EditorUi.prototype.getPanelWidth = function()
	{
		var width = (typeof mxSettings !== 'undefined' && mxSettings.getPanelWidth != null) ?
			mxSettings.getPanelWidth() : null;

		return this.clampPanelWidth((width != null) ? width : EditorUi.panelMinWidth);
	};

	/**
	 * Sets the width of the right panel (the CSS variable --ge-panel-width of
	 * the editor, see .gePanelResizable in grapheditor.css). Null is the
	 * default width.
	 */
	EditorUi.prototype.setPanelWidth = function(width)
	{
		if (width == null || width == EditorUi.panelMinWidth)
		{
			this.container.style.removeProperty('--ge-panel-width');
		}
		else
		{
			this.container.style.setProperty('--ge-panel-width', width + 'px');
		}

		if (this.panelResizer != null)
		{
			var w = (width != null) ? width : EditorUi.panelMinWidth;
			this.panelResizer.setAttribute('aria-valuenow', w);
			this.panelResizer.setAttribute('aria-valuemin', EditorUi.panelMinWidth);
			this.panelResizer.setAttribute('aria-valuemax', this.clampPanelWidth(EditorUi.panelMaxWidth));
		}
	};

	/**
	 * Stores the given width of the right panel (null for the default).
	 */
	EditorUi.prototype.storePanelWidth = function(width)
	{
		if (typeof mxSettings !== 'undefined' && mxSettings.setPanelWidth != null)
		{
			mxSettings.setPanelWidth((width == null || width == EditorUi.panelMinWidth) ? null : width);
			mxSettings.save();
		}
	};

	/**
	 * Adds, shows or removes the divider on the left of the right panel that
	 * drags its width: shown with the Format panel and the panels of the host
	 * (not with Arrange my diagram and the other tool panels, which have
	 * their own width, and not on phones, where the panels are a sheet).
	 */
	EditorUi.prototype.updatePanelResizer = function()
	{
		if (this.container == null)
		{
			return;
		}

		if (this.isPanelResizeEnabled())
		{
			this.container.classList.add('gePanelResizable');

			if (this.panelResizer == null)
			{
				this.panelResizer = this.createPanelResizer();
			}

			if (this.panelResizer.parentNode != this.container)
			{
				this.container.appendChild(this.panelResizer);
			}

			this.panelResizer.setAttribute('aria-label', mxResources.get('panelWidth'));
			this.panelResizer.setAttribute('title', mxResources.get('panelWidth'));
			this.setPanelWidth(this.getPanelWidth());

			var visible = (this.sidePanel != null) ? !this.isSidePanelSheet() && !this.sidePanel.tool :
				(this.layoutPanel == null && this.format != null && this.formatWidth > 0 &&
				this.formatContainer.style.display != 'none' && !this.isSidePanelSheet());
			this.panelResizer.style.display = (visible) ? '' : 'none';
		}
		else
		{
			this.container.classList.remove('gePanelResizable');
			this.container.style.removeProperty('--ge-panel-width');

			if (this.panelResizer != null && this.panelResizer.parentNode != null)
			{
				this.panelResizer.parentNode.removeChild(this.panelResizer);
			}

			// A drag of the detached divider ends here
			if (this.cancelPanelResize != null)
			{
				this.cancelPanelResize();
			}
		}
	};

	/**
	 * Creates the divider of the right panel: drag it with the mouse, touch or
	 * pen, move it with the arrow keys, Home and End, and double click it for
	 * the default width.
	 */
	EditorUi.prototype.createPanelResizer = function()
	{
		var ui = this;
		var graph = this.editor.graph;
		var elt = document.createElement('div');
		elt.className = 'gePanelResizer';
		elt.setAttribute('role', 'separator');
		elt.setAttribute('aria-orientation', 'vertical');
		elt.setAttribute('tabindex', '0');

		var frame = null;

		// The size of the diagram follows once per frame while dragging
		var sizeDidChange = function()
		{
			if (frame == null)
			{
				frame = window.requestAnimationFrame(function()
				{
					frame = null;
					graph.sizeDidChange();
				});
			}
		};

		var getWidth = function()
		{
			var panel = (ui.sidePanel != null) ? ui.sidePanel.container : ui.formatContainer;

			return (panel != null && panel.offsetWidth > 0) ? panel.offsetWidth : ui.getPanelWidth();
		};

		var apply = function(width, store)
		{
			width = ui.clampPanelWidth(width);
			ui.setPanelWidth(width);
			sizeDidChange();

			if (store)
			{
				ui.storePanelWidth(width);
				ui.fireEvent(new mxEventObject('panelWidthChanged'));
			}
		};

		var start = null;

		mxEvent.addListener(elt, 'pointerdown', function(evt)
		{
			if (evt.button == 0 || evt.pointerType != 'mouse')
			{
				start = {x: evt.clientX, w: getWidth(), id: evt.pointerId,
					before: ui.container.style.getPropertyValue('--ge-panel-width')};
				elt.classList.add('gePanelResizing');

				if (elt.setPointerCapture != null)
				{
					elt.setPointerCapture(evt.pointerId);
				}

				evt.preventDefault();
			}
		});

		// Ends a drag without storing its width (see updatePanelResizer)
		ui.cancelPanelResize = function()
		{
			if (start != null)
			{
				start = null;
				elt.classList.remove('gePanelResizing');
			}
		};

		// A pointer without buttons ended its drag where the divider did not
		// hear it (eg. while it was detached)
		mxEvent.addListener(elt, 'pointermove', function(evt)
		{
			if (start != null && evt.pointerId == start.id)
			{
				if (evt.buttons === 0)
				{
					ui.cancelPanelResize();
				}
				else
				{
					apply(start.w + start.x - evt.clientX, false);
				}
			}
		});

		// A drag that the system cancels returns to its width of before and
		// stores nothing
		var end = function(evt)
		{
			if (start != null && evt.pointerId == start.id)
			{
				var s = start;
				start = null;
				elt.classList.remove('gePanelResizing');

				if (evt.type == 'pointercancel')
				{
					apply((s.before != '') ? parseFloat(s.before) : null, false);
				}
				else
				{
					apply(s.w + s.x - evt.clientX, true);
				}
			}
		};

		mxEvent.addListener(elt, 'pointerup', end);
		mxEvent.addListener(elt, 'pointercancel', end);

		mxEvent.addListener(elt, 'dblclick', function(evt)
		{
			apply(EditorUi.panelMinWidth, true);
			mxEvent.consume(evt);
		});

		// Left widens the panel on the right, right narrows it; Escape goes one
		// level back as in the panel (see showSidePanel), whose sibling the
		// divider is
		mxEvent.addListener(elt, 'keydown', function(evt)
		{
			var width = null;

			if (evt.keyCode == 27 /* Escape */)
			{
				if (ui.sidePanel != null && !evt.defaultPrevented)
				{
					ui.hideSidePanel(true);
					mxEvent.consume(evt);
				}
			}
			else if (evt.keyCode == 37 /* Left */)
			{
				width = getWidth() + EditorUi.panelResizeStep;
			}
			else if (evt.keyCode == 39 /* Right */)
			{
				width = getWidth() - EditorUi.panelResizeStep;
			}
			else if (evt.keyCode == 36 /* Home */)
			{
				width = EditorUi.panelMinWidth;
			}
			else if (evt.keyCode == 35 /* End */)
			{
				width = EditorUi.panelMaxWidth;
			}

			if (width != null)
			{
				apply(width, true);
				mxEvent.consume(evt);
			}
		});

		return elt;
	};

	/**
	 * Wraps the windows of the panels (installSidePanelWindows) and adds the
	 * divider of the right panel after the start of the editor, which follows
	 * the theme, the size of the editor and the Format panel.
	 */
	var editorUiInit = EditorUi.prototype.init;

	EditorUi.prototype.init = function()
	{
		// The windows of the panels are wrapped before the start may build one
		EditorUi.installSidePanelWindows();
		editorUiInit.apply(this, arguments);

		var update = mxUtils.bind(this, function()
		{
			this.updateSidePanelSheet();
			this.updatePanelResizer();
		});

		this.addListener('formatWidthChanged', update);
		this.addListener('currentThemeChanged', update);
		this.panelHostResizeListener = update;
		mxEvent.addListener(window, 'resize', update);

		// The breakpoint of the sheet and the largest width follow the editor,
		// which an embedding page can resize without resizing the window
		if (typeof ResizeObserver !== 'undefined' && this.container != null)
		{
			this.panelHostObserver = new ResizeObserver(update);
			this.panelHostObserver.observe(this.container);
		}

		update();
	};

	var editorUiDestroy = EditorUi.prototype.destroy;

	EditorUi.prototype.destroy = function()
	{
		if (this.panelHostResizeListener != null)
		{
			mxEvent.removeListener(window, 'resize', this.panelHostResizeListener);
			this.panelHostResizeListener = null;
		}

		if (this.panelHostObserver != null)
		{
			this.panelHostObserver.disconnect();
			this.panelHostObserver = null;
		}

		this.removeSidePanel();
		editorUiDestroy.apply(this, arguments);
	};
})();
