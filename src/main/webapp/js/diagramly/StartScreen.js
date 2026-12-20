/**
 * Copyright (c) 2026, JGraph Holdings Ltd
 * Copyright (c) 2026, draw.io AG
 */
/**
 * The start screen of Fusion in every look that has it (concept "Fusion
 * ideas in Simple and Classic"): the storage dialog of the first start
 * (StorageDialog of App.showSplash: Save diagrams to, the storages as tiles,
 * the recent files as rows, the Terms of Use, Decide Later and Choose) and
 * the splash dialog after it (SplashDialog: the storage as a card with
 * Change Storage, Change User, the recent files, the language and Sign out,
 * Open Existing Diagram and Create New Diagram). The controls of the dialogs
 * stay in the DOM, hidden, and the new layout drives them (the controls of
 * StorageDialog and SplashDialog), so every choice calls what it called
 * before.
 *
 * The layout (EditorUi.createStartStorageLayout and createStartSplashLayout)
 * takes a skin: the Classic skin (StartScreen.skins.classic,
 * docs/dialog-style-guide.md, its CSS in grapheditor.css under .geStart,
 * which takes the colors, the font and the corners of the other dialogs of
 * the theme) for Simple, Classic, Sketch, Minimal and Atlas, behind the
 * feature startScreen of Editor.featureDefaults
 * (Editor.isStartScreenEnabled), or the skin of
 * Fusion, which SimpleOpen.js adds (StartScreen.skins.fusion), so the code
 * exists once. The dialogs of before are shown as they were where the
 * feature is off.
 */
var StartScreen = {};

/**
 * Width of the content in the Classic skin (the frame adds 48), limited to
 * the window (EditorUi.getStartScreenSize).
 */
StartScreen.width = 520;

/**
 * Space between the frame and the window in the Classic skin.
 */
StartScreen.windowMargin = 32;

/**
 * Most recent files of the start screen (App.addRecent keeps 10).
 */
StartScreen.recentLimit = 5;

/**
 * Adds the given class to the children of the given content of a dialog
 * (the layout of before), except the given ones.
 */
StartScreen.hideOthers = function(elt, keep, className)
{
	for (var i = 0; i < elt.childNodes.length; i++)
	{
		var child = elt.childNodes[i];

		if (child.nodeType == mxConstants.NODETYPE_ELEMENT && mxUtils.indexOf(keep, child) < 0)
		{
			child.classList.add(className);
		}
	}
};

/**
 * Returns the logo of the given storage (App.storages) as the dialogs of
 * before and the New dialog in the Classic skin show it, or null.
 */
StartScreen.getStorageLogo = function(mode)
{
	var storage = (mode != null && typeof App !== 'undefined' && App.storages != null &&
		(typeof App.isKnownMode !== 'function' || App.isKnownMode(mode))) ? App.storages[mode] : null;

	return (storage != null && storage.logo != null) ? IMAGE_PATH + '/' + storage.logo : null;
};

/**
 * The skins of the start screen. A skin has the classes of the parts
 * (footer is optional) and the builders of its parts (see
 * StartScreen.skins.classic). The skin of Fusion is added by SimpleOpen.js.
 */
StartScreen.skins = {};

/**
 * The Classic skin (docs/dialog-style-guide.md), for Simple, Classic,
 * Sketch, Minimal and Atlas: the colors of
 * its dialogs light and dark, the logos of the storages as the dialogs of
 * before show them, the headline of the dialogs, the titles of the Preview
 * template, the buttons without glyphs and the focus rings as outlines
 * inside of the controls. The CSS is in grapheditor.css under .geStart.
 */
StartScreen.skins.classic = {
	name: 'classic',
	classes: {body: 'geStartBody', tiles: 'geStartTiles', on: 'geStartOn', recent: 'geStartRecent',
		notice: 'geStartNotice', card: 'geStartCard', cardIcon: 'geStartCardIcon', cardText: 'geStartCardText',
		cardName: 'geStartCardName', cardMeta: 'geDialogHint geStartCardMeta', user: 'geStartUser',
		userControl: 'geStartUserControl', footer: 'geStartFooter', replaced: 'geStartReplaced'},
	/**
	 * Lays out the given content of the dialog as the start screen.
	 */
	prepare: function(elt)
	{
		elt.classList.add('geStart');
		elt.style.textAlign = '';
		elt.style.whiteSpace = '';
	},
	/**
	 * Hides the given children of the given content (the layout of before),
	 * except the given ones.
	 */
	hideOthers: function(elt, keep)
	{
		StartScreen.hideOthers(elt, keep, this.classes.replaced);
	},
	/**
	 * Returns the headline with the given title.
	 */
	createHead: function(ui, title)
	{
		var head = document.createElement('h3');
		mxUtils.write(head, title);

		return head;
	},
	/**
	 * Returns a heading with the given title (the titles of the sections of
	 * the Preview template).
	 */
	createSectionHead: function(title)
	{
		var head = document.createElement('div');
		head.className = 'gePreviewSectionTitle';
		head.setAttribute('role', 'heading');
		head.setAttribute('aria-level', '3');
		mxUtils.write(head, title);

		return head;
	},
	/**
	 * Returns the image of the tile of the given storage (its logo).
	 */
	getStorageImage: function(ui, mode)
	{
		return StartScreen.getStorageLogo(mode);
	},
	/**
	 * Returns the logo of the given storage for the card of the storage.
	 */
	createStorageIcon: function(ui, mode, storage)
	{
		return this.createImage((storage != null && storage.logo != null) ?
			IMAGE_PATH + '/' + storage.logo : null);
	},
	/**
	 * Returns an image (alt is empty, its name is next to it) for the given
	 * URL, or the glyph of a page (a mask in the color of the text) if there
	 * is none.
	 */
	createImage: function(src)
	{
		var img = null;

		if (src != null)
		{
			img = document.createElement('img');
			img.setAttribute('src', src);
			img.setAttribute('alt', '');
		}
		else if (typeof TemplateBrowser !== 'undefined')
		{
			img = TemplateBrowser.skins.classic.createIcon('page');
		}

		return img;
	},
	/**
	 * Returns a tile (a radio) with the given image, name and hint. The tile
	 * has setHint (see EditorUi.createStartTiles).
	 */
	createTile: function(ui, image, name, hint)
	{
		var tile = document.createElement('button');
		tile.setAttribute('type', 'button');
		tile.setAttribute('role', 'radio');
		tile.setAttribute('aria-checked', 'false');
		tile.className = 'geStartTile';

		var icon = document.createElement('span');
		icon.className = 'geStartTileIcon';
		var img = this.createImage(image);

		if (img != null)
		{
			icon.appendChild(img);
		}

		tile.appendChild(icon);

		var text = document.createElement('span');
		text.className = 'geStartTileText';
		var span = document.createElement('span');
		span.className = 'geStartTileName';
		mxUtils.write(span, name);
		text.appendChild(span);
		tile.appendChild(text);

		/**
		 * Sets the hint below the name (none for null).
		 */
		tile.setHint = function(value)
		{
			var h = text.querySelector('.geStartTileHint');

			if (value == null && h != null)
			{
				text.removeChild(h);
			}
			else if (value != null)
			{
				if (h == null)
				{
					h = document.createElement('span');
					h.className = 'geStartTileHint';
					text.appendChild(h);
				}

				h.textContent = value;
			}

			tile.setAttribute('title', (value != null) ? name + ' (' + value + ')' : name);
		};

		tile.setHint(hint);

		return tile;
	},
	/**
	 * Returns the row of the given recent file with the given title and hint
	 * (the name of its storage): the logo of its storage, the name with an
	 * ellipsis and the storage, the name and the storage in its title.
	 */
	createRecentRow: function(ui, entry, title, hint, fn)
	{
		var row = document.createElement('button');
		row.setAttribute('type', 'button');
		row.className = 'geStartRow';

		var icon = document.createElement('span');
		icon.className = 'geStartRowIcon';
		var img = this.createImage(StartScreen.getStorageLogo(entry.mode));

		if (img != null)
		{
			icon.appendChild(img);
		}

		row.appendChild(icon);

		var name = document.createElement('span');
		name.className = 'geStartRowName';
		mxUtils.write(name, title);
		row.appendChild(name);

		if (hint != null && hint != '')
		{
			var h = document.createElement('span');
			h.className = 'geDialogHint geStartRowHint';
			mxUtils.write(h, hint);
			row.appendChild(h);
			row.setAttribute('title', title + ': ' + hint);
		}
		else
		{
			row.setAttribute('title', title);
		}

		mxEvent.addListener(row, 'click', function(evt)
		{
			fn(evt);
			mxEvent.consume(evt);
		});

		return row;
	},
	/**
	 * Returns the left part of the footer for the given elements, or null.
	 */
	createTools: function(elts)
	{
		var tools = null;

		for (var i = 0; i < elts.length; i++)
		{
			if (elts[i] != null)
			{
				if (tools == null)
				{
					tools = document.createElement('div');
					tools.className = 'geStartTools';
				}

				tools.appendChild(elts[i]);
			}
		}

		return tools;
	},
	/**
	 * Returns a button with the given label that clicks the given hidden
	 * control (the buttons of the Classic skin have no glyphs).
	 */
	createLinkButton: function(label, target, icon)
	{
		var btn = mxUtils.button(label, function()
		{
			target.click();
		});
		btn.className = 'geBtn geStartLinkBtn';

		return btn;
	},
	/**
	 * Returns a button of the footer with the given label (primary is the
	 * button of the default action).
	 */
	createButton: function(label, fn, icon, primary)
	{
		var btn = mxUtils.button(label, fn);
		btn.className = (primary) ? 'geBtn gePrimaryBtn' : 'geBtn';

		return btn;
	},
	/**
	 * Moves the language button of the given dialog (addLanguageMenu, the
	 * desktop app) into the footer and returns it.
	 */
	createLanguageButton: function(elt)
	{
		if (elt == null)
		{
			return null;
		}

		// The button keeps its listener (the menu opens at its position) and
		// is shown again (hideOthers hid the children of the dialog)
		elt.style.position = '';
		elt.style.right = '';
		elt.style.bottom = '';
		elt.style.opacity = '';
		elt.classList.remove(StartScreen.skins.classic.classes.replaced);
		elt.classList.add('geStartLanguage');
		elt.setAttribute('role', 'button');
		elt.setAttribute('tabindex', '0');
		elt.setAttribute('aria-label', mxResources.get('language'));

		mxEvent.addListener(elt, 'keydown', function(evt)
		{
			if (evt.key == 'Enter' || evt.key == ' ')
			{
				elt.click();
				mxEvent.consume(evt);
			}
		});

		return elt;
	},
	/**
	 * Fits the height of the dialog of the given content after a change
	 * (the dialog has the height of its content, see getStartScreenSize).
	 */
	fit: function(ui, elt)
	{
		if (ui.dialog != null && ui.dialog.container.firstChild == elt)
		{
			ui.dialog.container.style.height = Dialog.getFrameHeight(
				ui.dialog.container, elt.scrollHeight) + 'px';
		}
	},
	/**
	 * Focuses the given element once the dialog of the given content is
	 * shown (Enter then runs it), unless the focus is already in the dialog.
	 * Not on touch devices, which have no Enter.
	 */
	focusLater: function(elt, fn)
	{
		window.setTimeout(function()
		{
			var focus = (mxClient.IS_TOUCH) ? null : fn();

			if (focus != null && document.body.contains(elt) && !elt.contains(document.activeElement))
			{
				focus.focus();
			}
		}, 0);
	}
};

/**
 * Returns the skin of the start screen for the current theme: the skin of
 * Fusion in Fusion (if its scripts are loaded), else the Classic skin.
 */
StartScreen.getSkin = function()
{
	return (typeof Editor.isSimpleModern === 'function' && Editor.isSimpleModern() &&
		StartScreen.skins.fusion != null) ? StartScreen.skins.fusion :
		StartScreen.skins.classic;
};

/**
 * Returns true if the storage dialog and the splash dialog of the start
 * show the start screen: the feature startScreen of Editor.featureDefaults
 * (startScreen in the configuration and the URL), on in Simple (the driver,
 * 17 November 2026: the start screen of Fusion for Simple) and in Classic,
 * Sketch, Minimal and Atlas online and in the desktop app (the driver, 16
 * December 2026: every dialog of Fusion in every theme), off in embeds,
 * Confluence and Jira and the public build. The theme Fusion always has it.
 */
Editor.isStartScreenEnabled = function()
{
	return Editor.isFeatureEnabled('startScreen');
};

/**
 * Lays out the given storage dialog (kind storage) or splash dialog (kind
 * splash) as the start screen in the Classic skin where the feature is on
 * (Fusion lays them out in SimpleOpen.js). Called at the end of the
 * constructors of StorageDialog and SplashDialog.
 */
EditorUi.prototype.installStartScreen = function(dlg, kind)
{
	if (!this.editor.isChromelessView() && Editor.isStartScreenEnabled() &&
		StartScreen.getSkin() == StartScreen.skins.classic)
	{
		try
		{
			if (kind == 'storage')
			{
				this.createStartStorageLayout(dlg, StartScreen.skins.classic);
			}
			else if (kind == 'splash')
			{
				this.createStartSplashLayout(dlg, StartScreen.skins.classic);
			}
		}
		catch (e)
		{
			EditorUi.debug('EditorUi.installStartScreen', [this], 'error', [e]);
		}
	}
};

/**
 * Returns the size of the content of the given storage or splash dialog:
 * the width of the start screen (StartScreen.width) limited to the window
 * and the height of its content (null) if the dialog is laid out in the
 * Classic skin, else the given size. Fusion sizes its frame itself.
 */
EditorUi.prototype.getStartScreenSize = function(dlg, width, height)
{
	if (dlg != null && dlg.startScreen != null &&
		dlg.startScreen.skin == StartScreen.skins.classic)
	{
		var ww = window.innerWidth || document.documentElement.clientWidth;
		var margin = 48 + ((ww < 640) ? 16 : StartScreen.windowMargin);

		width = Math.max(Math.min(StartScreen.width, ww - margin), 240);
		height = null;
	}

	return {width: width, height: height};
};

/**
 * Returns the grid of tiles for the given entries ({image, name, hint,
 * target}, target is the hidden control of the dialog that the entry
 * clicks) in the given skin. A click chooses a tile, a double click and
 * Enter choose it and run the primary action (run). The tiles follow the
 * targets: disabled while their storage loads, hidden when it fails. The
 * grid has update and getChosen.
 */
EditorUi.prototype.createStartTiles = function(entries, chosen, run, label, skin)
{
	var classes = skin.classes;
	var tiles = document.createElement('div');
	tiles.className = classes.tiles;
	tiles.setAttribute('role', 'radiogroup');
	tiles.setAttribute('aria-label', label);

	var isShown = function(entry)
	{
		return entry.target == null || entry.target.style.display != 'none';
	};

	var isEnabled = function(entry)
	{
		return isShown(entry) && (entry.target == null || !entry.target.hasAttribute('disabled'));
	};

	var choose = function(entry)
	{
		chosen = entry;
		tiles.update();
	};

	tiles.update = function()
	{
		// A chosen storage that fails to load is not chosen
		if (chosen != null && !isShown(chosen))
		{
			chosen = null;
		}

		for (var i = 0; i < entries.length; i++)
		{
			var on = entries[i] == chosen;
			entries[i].tile.classList.toggle(classes.on, on);
			entries[i].tile.setAttribute('aria-checked', (on) ? 'true' : 'false');
			var enabled = isEnabled(entries[i]);

			// Storages that load later say so (see addLogo of the dialogs)
			if (enabled != !entries[i].tile.disabled)
			{
				entries[i].tile.disabled = !enabled;
				entries[i].tile.setHint((enabled) ? entries[i].hint : mxResources.get('loading') + '...');
			}

			entries[i].tile.style.display = (isShown(entries[i])) ? '' : 'none';
		}

		if (tiles.onChange != null)
		{
			tiles.onChange(chosen);
		}
	};

	tiles.getChosen = function()
	{
		return (chosen != null && isEnabled(chosen)) ? chosen : null;
	};

	for (var i = 0; i < entries.length; i++)
	{
		(function(entry)
		{
			var tile = skin.createTile(this, entry.image, entry.name, entry.hint);
			entry.tile = tile;

			mxEvent.addListener(tile, 'click', function()
			{
				choose(entry);
			});

			mxEvent.addListener(tile, 'dblclick', function()
			{
				choose(entry);
				run();
			});

			// Enter chooses the tile and runs the primary action, Space chooses
			mxEvent.addListener(tile, 'keydown', function(evt)
			{
				if (evt.key == 'Enter' && !tile.disabled)
				{
					choose(entry);
					run();
					mxEvent.consume(evt);
				}
			});

			tiles.appendChild(tile);
		}).call(this, entries[i]);
	}

	tiles.update();
	EditorUi.addRovingRadios(tiles);

	return tiles;
};

/**
 * Returns the recent files as rows (a section head and the rows) in the
 * given skin, null if there are none. fn is called with the entry of a row.
 */
EditorUi.prototype.createStartRecentRows = function(fn, skin)
{
	var recent = (typeof this.getRecent === 'function' && isLocalStorage) ? this.getRecent() : null;
	var file = this.getCurrentFile();
	var div = null;

	if (recent != null)
	{
		for (var i = 0, n = 0; i < recent.length && n < StartScreen.recentLimit; i++)
		{
			(function(entry)
			{
				if (entry != null && entry.id != null && entry.title != null &&
					(file == null || entry.id != file.getHash()) &&
					this.isStartRecentAvailable(entry))
				{
					if (div == null)
					{
						div = document.createElement('div');
						div.className = skin.classes.recent;
						div.appendChild(skin.createSectionHead(mxResources.get('recent')));
					}

					// Google and OneDrive use other keys
					var key = (entry.mode == App.MODE_GOOGLE) ? 'googleDrive' :
						((entry.mode == App.MODE_ONEDRIVE) ? 'oneDrive' : entry.mode);
					var hint = (key != null) ? mxResources.get(key, null, key) : null;

					div.appendChild(skin.createRecentRow(this, entry, String(entry.title), hint, function()
					{
						fn(entry);
					}));
					n++;
				}
			}).call(this, recent[i]);
		}
	}

	return div;
};

/**
 * Returns true if the storage of the given recent file is known and
 * enabled or loaded (stored entries may be for a storage that has been
 * removed, eg. dropbox, or that is off, ch8e S5). The recent files of the
 * desktop app are paths.
 */
EditorUi.prototype.isStartRecentAvailable = function(entry)
{
	if (EditorUi.isElectronApp || typeof App === 'undefined' || typeof App.isKnownMode !== 'function')
	{
		return true;
	}

	var mode = entry.mode;

	return App.isKnownMode(mode) && (mode == App.MODE_BROWSER || mode == App.MODE_DEVICE ||
		(typeof this.isModeEnabled === 'function' && this.isModeEnabled(mode)) ||
		(typeof this.getServiceForName === 'function' && this.getServiceForName(mode) != null));
};

/**
 * Opens the given recent file. The recent files of the desktop app are
 * paths that open like its Open Recent menu.
 */
EditorUi.prototype.openStartRecent = function(entry)
{
	var ui = this;
	var start = this.dialog;

	// A file that cannot be opened shows its error: if no file is open when
	// it (or another dialog of the load) closes, the start screen comes back
	// (ch8e S5)
	var done = function()
	{
		ui.editor.removeListener(listener);
		ui.editor.removeListener(done);
	};

	var listener = function(sender, evt)
	{
		if (ui.getCurrentFile() != null)
		{
			done();
		}
		else if (evt.getProperty('dialog') != start)
		{
			window.setTimeout(function()
			{
				if (ui.getCurrentFile() != null)
				{
					done();
				}
				else if (ui.dialog == null)
				{
					done();

					if (typeof ui.showSplash === 'function')
					{
						ui.showSplash();
					}
				}
			}, 0);
		}
	};

	this.editor.addListener('hideDialog', listener);
	this.editor.addListener('fileLoaded', done);

	if (EditorUi.isElectronApp && typeof this.loadArgs === 'function')
	{
		this.loadArgs({args: [entry.id]});
	}
	else
	{
		this.loadFile(entry.id);
	}
};

/**
 * Replaces the layout of the given storage dialog (StorageDialog, the
 * first start without a storage) with the start screen in the given skin:
 * Save diagrams to, the storages as tiles, the recent files as rows, the
 * Terms of Use, Decide Later on the left and Choose, which clicks the
 * button of the chosen storage in the dialog. Returns the layout ({skin,
 * head, body, tiles, recent, footer}) and puts it on the dialog
 * (startScreen), or returns null if the dialog has changed.
 */
EditorUi.prototype.createStartStorageLayout = function(dlg, skin)
{
	var ui = this;
	var c = dlg.controls;
	var elt = dlg.container;
	var classes = skin.classes;

	// Keeps the previous layout if the dialog has changed
	if (c == null || c.buttons == null || c.logos == null || c.later == null || c.title == null ||
		c.buttons.parentNode != elt || c.later.parentNode != elt)
	{
		return null;
	}

	skin.prepare(elt);
	elt.style.paddingBottom = '';
	skin.hideOthers(elt, []);

	var head = skin.createHead(this, mxResources.get('saveDiagramsTo'));
	var body = document.createElement('div');
	body.className = classes.body;

	var entries = [];

	for (var i = 0; i < c.logos.length; i++)
	{
		entries.push({mode: c.logos[i].mode, image: skin.getStorageImage(this, c.logos[i].mode),
			name: c.logos[i].title, target: c.logos[i].button});
	}

	var buttons = document.createElement('div');

	if (classes.footer != null)
	{
		buttons.className = classes.footer;
	}

	var primary = mxUtils.button(mxResources.get('choose'), function()
	{
		var entry = tiles.getChosen();

		if (entry != null)
		{
			entry.target.click();
		}
	});
	primary.className = 'geBtn gePrimaryBtn';

	// One storage is chosen, else the user chooses
	var tiles = this.createStartTiles(entries, (entries.length == 1) ? entries[0] : null, function()
	{
		primary.click();
	}, mxResources.get('saveDiagramsTo'), skin);
	body.appendChild(tiles);

	tiles.onChange = function(entry)
	{
		primary.disabled = entry == null || entry.tile.disabled;
	};

	tiles.update();

	if (window.MutationObserver != null)
	{
		new MutationObserver(function()
		{
			tiles.update();
		}).observe(c.buttons, {attributes: true, subtree: true, attributeFilter: ['disabled', 'style']});
	}

	// Opening a recent file continues like the other choices
	var recent = this.createStartRecentRows(function(entry)
	{
		if (dlg.notice != null)
		{
			ui.acceptTerms((entry.mode == App.MODE_GOOGLE) ? ui.drive : null);
		}

		ui.hideDialog();
		ui.openStartRecent(entry);
	}, skin);

	if (recent != null)
	{
		body.appendChild(recent);
	}

	// The Terms of Use (text and links), below the choices
	if (dlg.notice != null)
	{
		dlg.notice.classList.remove(classes.replaced);
		dlg.notice.classList.add(classes.notice);
		dlg.notice.style.margin = '';
		dlg.notice.style.lineHeight = '';
		body.appendChild(dlg.notice);
	}

	var tools = skin.createTools([skin.createLinkButton(mxUtils.trim(c.later.textContent), c.later)]);
	buttons.appendChild(tools);
	buttons.appendChild(primary);

	elt.insertBefore(head, elt.firstChild);
	elt.insertBefore(body, head.nextSibling);
	elt.insertBefore(buttons, body.nextSibling);

	// The hint for a missing Google Drive (added after 5 s) goes into the body
	if (c.missing != null && window.MutationObserver != null)
	{
		var observer = new MutationObserver(function()
		{
			if (c.missing.parentNode == elt)
			{
				observer.disconnect();
				c.missing.style.marginTop = '';
				c.missing.style.padding = '';
				c.missing.classList.add(classes.notice);
				body.appendChild(c.missing);
				skin.fit(ui, elt);
			}
		});

		observer.observe(elt, {childList: true});
	}

	dlg.startScreen = {skin: skin, head: head, body: body, tiles: tiles, recent: recent, footer: buttons};

	return dlg.startScreen;
};

/**
 * Replaces the layout of the given splash dialog (SplashDialog) with the
 * start screen in the given skin: the storage as a card with Change Storage
 * (or the user to change), the recent files as rows, the language and Sign
 * out on the left, Open Existing Diagram and Create New Diagram, which click
 * the buttons of the dialog. Returns the layout ({skin, head, body, recent,
 * footer}) and puts it on the dialog (startScreen), or returns null if the
 * dialog has changed.
 */
EditorUi.prototype.createStartSplashLayout = function(dlg, skin)
{
	var ui = this;
	var c = dlg.controls;
	var elt = dlg.container;
	var classes = skin.classes;

	// Keeps the previous layout if the dialog has changed
	if (c == null || c.create == null || c.open == null || c.buttons == null ||
		c.buttons.parentNode != elt)
	{
		return null;
	}

	skin.prepare(elt);
	skin.hideOthers(elt, []);

	var service = (c.storage != null) ? mxResources.get(c.storage.title) : null;
	var peer = (c.storage != null && c.storage.client != null) ? this[c.storage.client] : null;
	var user = (peer != null && typeof peer.getUser === 'function') ? peer.getUser() : null;
	var userName = (user != null && user.displayName != null) ? String(user.displayName) : null;
	var head = skin.createHead(this, this.getServiceName());
	var body = document.createElement('div');
	body.className = classes.body;

	// The storage as a card with Change Storage
	if (c.change != null && c.storage != null)
	{
		var card = document.createElement('div');
		card.className = classes.card;
		var icon = document.createElement('div');
		icon.className = classes.cardIcon;
		var img = skin.createStorageIcon(this, this.getModeForNewFile(), c.storage);

		if (img != null)
		{
			icon.appendChild(img);
		}

		card.appendChild(icon);
		var text = document.createElement('div');
		text.className = classes.cardText;
		var name = document.createElement('div');
		name.className = classes.cardName;
		mxUtils.write(name, service);
		text.appendChild(name);

		if (userName != null)
		{
			var meta = document.createElement('div');
			meta.className = classes.cardMeta;
			mxUtils.write(meta, mxResources.get('signedInAs', [userName]));
			text.appendChild(meta);
		}

		card.appendChild(text);
		card.appendChild(skin.createLinkButton(mxUtils.trim(c.change.textContent), c.change, 'swap'));
		body.appendChild(card);
	}

	// Change User (Google Drive with more than one account)
	if (c.users != null)
	{
		var r = document.createElement('div');
		r.className = classes.user;
		var l = document.createElement('label');
		mxUtils.write(l, mxResources.get('changeUser'));
		r.appendChild(l);
		var ctl = document.createElement('div');
		ctl.className = classes.userControl;
		c.users.style.marginLeft = '';
		c.users.style.width = '';
		ctl.appendChild(c.users);
		r.appendChild(ctl);
		body.appendChild(r);
	}

	var recent = this.createStartRecentRows(function(entry)
	{
		ui.hideDialog();
		ui.openStartRecent(entry);
	}, skin);

	if (recent != null)
	{
		body.appendChild(recent);
	}

	var buttons = document.createElement('div');

	if (classes.footer != null)
	{
		buttons.className = classes.footer;
	}

	var tools = skin.createTools([skin.createLanguageButton(c.language), (c.logout != null) ?
		skin.createLinkButton(mxUtils.trim(c.logout.textContent), c.logout) : null]);

	if (tools != null)
	{
		buttons.appendChild(tools);
	}

	var open = skin.createButton(mxUtils.trim(c.open.textContent), function()
	{
		c.open.click();
	}, 'open', false);
	buttons.appendChild(open);

	var create = skin.createButton(mxUtils.trim(c.create.textContent), function()
	{
		c.create.click();
	}, 'add', true);
	buttons.appendChild(create);

	elt.insertBefore(head, elt.firstChild);
	elt.insertBefore(body, head.nextSibling);
	elt.insertBefore(buttons, body.nextSibling);

	// Create New Diagram has the focus, Enter runs it
	skin.focusLater(elt, function()
	{
		return create;
	});

	dlg.startScreen = {skin: skin, head: head, body: body, recent: recent, footer: buttons};

	return dlg.startScreen;
};

/**
 * The Open dialog of Fusion and Create in the Classic skin (the driver, 16
 * December 2026: every dialog of Fusion in every theme), as SimpleOpen.js
 * lays them out in Fusion: Open from, Import from and Library from ›
 * Browser show the diagrams of the browser storage as rows with their date
 * and size, Delete on each row and Open or Import for the chosen row
 * (createOpenBrowserLayout), Import from and Library from › Device a drop
 * zone and Choose a File... (showOpenDeviceDialog; phones open the system
 * picker directly, as before), and Create (the name and the place of a new
 * file from a template, create=) the places as tiles with Create
 * (createOpenCreateLayout). Behind the row openDialog of
 * Editor.featureDefaults (Editor.isOpenDialogEnabled): online in Classic,
 * Simple, Sketch, Minimal and Atlas; the desktop app opens native file
 * dialogs for all of them. Where the row is off, in embeds, Confluence and
 * Jira, the public build and in Fusion (its own skin in SimpleOpen.js) the
 * dialogs of before are shown. The controls of the dialogs of before stay
 * hidden and are driven, so every path calls what it called before.
 */
Editor.isOpenDialogEnabled = function()
{
	return Editor.isFeatureEnabled('openDialog');
};

/**
 * Returns true if the given UI lays out the Open dialog and Create in the
 * Classic skin (the row is on and the theme is not Fusion).
 */
StartScreen.isOpenLayout = function(ui)
{
	return ui != null && ui.editor != null && typeof ui.editor.isChromelessView === 'function' &&
		!ui.editor.isChromelessView() && Editor.isOpenDialogEnabled() &&
		StartScreen.getSkin() == StartScreen.skins.classic;
};

/**
 * Returns true on a phone (a coarse pointer and a window under 500 in one
 * direction), where the device paths open the system picker directly.
 */
StartScreen.isPhone = function()
{
	return window.matchMedia != null && window.matchMedia('(pointer: coarse)').matches &&
		Math.min(window.innerWidth, window.innerHeight) < 500;
};

/**
 * Returns true if Import from and Library from › Device show the Open
 * dialog with a drop zone in the Classic skin: with file support, not on
 * phones.
 */
EditorUi.prototype.isOpenDeviceDialog = function()
{
	return StartScreen.isOpenLayout(this) && Graph.fileSupport && !mxClient.IS_ELECTRON &&
		typeof window.FileReader === 'function' && !StartScreen.isPhone();
};

/**
 * Returns the width of the content of the Open dialog of a device path in
 * the Classic skin: the width of the start screen limited to the window.
 */
StartScreen.getOpenWidth = function()
{
	var ww = window.innerWidth || document.documentElement.clientWidth;
	var margin = 48 + ((ww < 640) ? 16 : StartScreen.windowMargin);

	return Math.max(Math.min(StartScreen.width, ww - margin), 240);
};

/**
 * Returns the head of an Open dialog: the headline and what it acts on.
 */
StartScreen.createOpenHead = function(title, subtitle)
{
	var head = document.createElement('div');
	head.className = 'geStartHead';
	var h3 = document.createElement('h3');
	mxUtils.write(h3, title);
	head.appendChild(h3);

	if (subtitle != null && subtitle != '')
	{
		var sub = document.createElement('div');
		sub.className = 'geDialogHint geStartSubtitle';
		mxUtils.write(sub, subtitle);
		head.appendChild(sub);
	}

	return head;
};

/**
 * Returns a drop zone with the given text.
 */
StartScreen.createDropZone = function(text)
{
	var zone = document.createElement('div');
	zone.className = 'geStartDrop';

	var icon = document.createElement('span');
	icon.className = 'geStartTileIcon';
	var img = StartScreen.skins.classic.createImage(null);

	if (img != null)
	{
		icon.appendChild(img);
	}

	zone.appendChild(icon);

	var label = document.createElement('span');
	label.className = 'geStartDropText';
	mxUtils.write(label, text);
	zone.appendChild(label);

	return zone;
};

/**
 * Passes the files that are dropped on the given element to fn and
 * highlights the zone while files are dragged over it. Drops stop there,
 * so the document does not open them (see addFileDropHandler).
 */
StartScreen.installDrop = function(elt, zone, fn)
{
	var depth = 0;

	var over = function(on)
	{
		zone.classList.toggle('geStartDropOver', on);
	};

	mxEvent.addListener(elt, 'dragenter', function(evt)
	{
		depth++;
		over(true);
		evt.stopPropagation();
		evt.preventDefault();
	});

	mxEvent.addListener(elt, 'dragover', function(evt)
	{
		if (evt.dataTransfer != null)
		{
			evt.dataTransfer.dropEffect = 'copy';
		}

		over(true);
		evt.stopPropagation();
		evt.preventDefault();
	});

	mxEvent.addListener(elt, 'dragleave', function(evt)
	{
		depth = Math.max(0, depth - 1);

		if (depth == 0)
		{
			over(false);
		}

		evt.stopPropagation();
		evt.preventDefault();
	});

	mxEvent.addListener(elt, 'drop', function(evt)
	{
		depth = 0;
		over(false);
		evt.stopPropagation();
		evt.preventDefault();

		// Drop events created by scripts may have no dataTransfer
		if (evt.dataTransfer != null && evt.dataTransfer.files != null &&
			evt.dataTransfer.files.length > 0)
		{
			fn(evt.dataTransfer.files);
		}
	});
};

/**
 * Shows the Open dialog of a device path in the Classic skin: the headline
 * and what it acts on, a drop zone and Choose a File..., which calls choose
 * (the picker of before, it returns its file input; the dialog closes when
 * the input has a file and before its listener runs). Dropped files are
 * passed to drop after the dialog closes.
 */
EditorUi.prototype.showOpenDeviceDialog = function(title, subtitle, choose, drop)
{
	var ui = this;
	var skin = StartScreen.skins.classic;
	var elt = document.createElement('div');
	skin.prepare(elt);
	elt.classList.add('geStartOpen');
	elt.appendChild(StartScreen.createOpenHead(title, subtitle));

	var body = document.createElement('div');
	body.className = skin.classes.body;
	var zone = StartScreen.createDropZone(mxResources.get('dropFileHere'));
	body.appendChild(zone);
	elt.appendChild(body);

	var listener = null;

	var removeListener = function()
	{
		if (listener != null)
		{
			document.removeEventListener('change', listener, true);
			listener = null;
		}
	};

	var close = function()
	{
		removeListener();
		ui.hideDialog(false, false, elt);
	};

	var buttons = document.createElement('div');
	buttons.className = skin.classes.footer;
	buttons.appendChild(skin.createButton(mxResources.get('cancel'), function()
	{
		ui.hideDialog(true);
	}));

	var primary = skin.createButton(mxResources.get('chooseFile'), function()
	{
		var input = choose();

		// Closes the dialog when the input has a file, before its listener
		// (the document gets the event first in the capture phase)
		if (input != null)
		{
			removeListener();

			listener = function(evt)
			{
				if (evt.target == input)
				{
					close();
				}
			};

			document.addEventListener('change', listener, true);
		}
	}, null, true);
	buttons.appendChild(primary);
	elt.appendChild(buttons);

	this.showDialog(elt, StartScreen.getOpenWidth(), null, true, true, removeListener);

	// The whole dialog and its backdrop take the drop, the document would
	// open the file
	if (this.dialog != null && this.dialog.container.firstChild == elt)
	{
		var dropped = function(files)
		{
			close();
			drop(files);
		};

		StartScreen.installDrop(this.dialog.container, zone, dropped);

		if (this.dialog.bg != null)
		{
			StartScreen.installDrop(this.dialog.bg, zone, dropped);
		}
	}

	primary.focus();
};

/**
 * Loads the given dropped file as a library like the input of pickLibrary:
 * added to the sidebar and scrolled into view.
 */
EditorUi.prototype.loadOpenDroppedLibrary = function(file)
{
	var reader = new FileReader();

	reader.onload = mxUtils.bind(this, function(e)
	{
		try
		{
			var lib = new LocalLibrary(this, e.target.result, file.name);
			this.loadLibrary(lib);
			this.showSidebar();

			try
			{
				this.sidebar.palettes[lib.getHash()][0].scrollIntoView({behavior: 'smooth'});
			}
			catch (e)
			{
				// ignore
			}
		}
		catch (e)
		{
			this.handleError(e, mxResources.get('errorLoadingFile'));
		}
	});

	reader.readAsText(file);
};

/**
 * Returns the content of the Open dialog for the browser storage in the
 * Classic skin (window.openFile, listBrowserFiles, openBrowserFile and
 * deleteBrowserFile are set by the caller, as for open.html, the page of
 * the dialog of before). The dialog keeps its size, the list scrolls.
 */
EditorUi.prototype.createOpenBrowserLayout = function()
{
	var ui = this;
	var skin = StartScreen.skins.classic;
	var importing = window.openKey == 'import';
	var verb = mxResources.get((importing) ? 'import' : 'open');
	var elt = document.createElement('div');
	skin.prepare(elt);
	elt.classList.add('geStartOpen', 'geStartBrowser');
	elt.appendChild(StartScreen.createOpenHead((this.openLibraryDialog) ?
		mxResources.get('openLibrary') : verb, mxResources.get('browser')));

	var body = document.createElement('div');
	body.className = skin.classes.body;
	elt.appendChild(body);

	var list = document.createElement('div');
	list.className = 'geStartList';
	list.setAttribute('role', 'listbox');
	list.setAttribute('aria-label', mxResources.get('browser'));
	body.appendChild(list);

	var buttons = document.createElement('div');
	buttons.className = skin.classes.footer;
	buttons.appendChild(skin.createButton(mxResources.get('cancel'), function()
	{
		if (window.openFile != null)
		{
			window.openFile.cancel(true);
		}
		else
		{
			ui.hideDialog(true);
		}
	}));

	var chosen = null;
	var busy = false;

	var openFile = function(k)
	{
		var of = window.openFile;

		if (busy || of == null)
		{
			return;
		}

		// An answer after the dialog closed or another one opened does
		// nothing (open.html went away with its dialog)
		var current = function()
		{
			return window.openFile === of && document.body.contains(elt);
		};

		var error = function(e)
		{
			busy = false;

			if (current())
			{
				ui.handleError(e);
			}
		};

		busy = true;

		// As the links of open.html
		if (window.openNew && window.baseUrl != null && typeof window.geOpenWindow === 'function')
		{
			window.openBrowserFile(k, function(data)
			{
				busy = false;

				if (current())
				{
					window.geOpenWindow(window.baseUrl + '#L' + encodeURIComponent(k), function()
					{
						of.cancel(false);
					}, function()
					{
						of.setData(data, k);
					});
				}
			}, error);
		}
		else
		{
			window.openBrowserFile(k, function(data)
			{
				busy = false;

				if (current())
				{
					of.setData(data, k);
				}
			}, error);
		}
	};

	var primary = skin.createButton(verb, function()
	{
		if (chosen != null)
		{
			openFile(chosen);
		}
	}, null, true);
	primary.disabled = true;
	buttons.appendChild(primary);
	elt.appendChild(buttons);

	var rows = [];

	var choose = function(row, focus)
	{
		chosen = (row != null) ? row.getAttribute('data-title') : null;

		for (var i = 0; i < rows.length; i++)
		{
			var on = rows[i] == row;
			rows[i].classList.toggle(skin.classes.on, on);
			rows[i].setAttribute('aria-selected', (on) ? 'true' : 'false');
			rows[i].setAttribute('tabindex', (on || (row == null && i == 0)) ? '0' : '-1');
		}

		primary.disabled = chosen == null;

		if (focus && row != null)
		{
			row.focus();
		}
	};

	var showMessage = function(text, error)
	{
		var msg = document.createElement('div');
		msg.className = 'geDialogHint geStartEmpty';

		if (error)
		{
			msg.setAttribute('role', 'alert');
		}

		mxUtils.write(msg, text);
		list.appendChild(msg);
	};

	var load = function()
	{
		window.listBrowserFiles(function(filesInfo)
		{
			var focused = list.contains(document.activeElement);
			var previous = chosen;
			list.textContent = '';
			rows = [];
			chosen = null;
			primary.disabled = true;

			// Sorted by the names (titles) as in open.html
			filesInfo.sort(function(a, b)
			{
				return a.title.toLowerCase().localeCompare(b.title.toLowerCase());
			});

			for (var i = 0; i < filesInfo.length; i++)
			{
				if (filesInfo[i].title.length > 0)
				{
					list.appendChild(createRow(filesInfo[i]));
				}
			}

			// The chosen row stays chosen after Delete of another one (also
			// one chosen while the deletion ran), so that Open takes it
			var kept = null;

			for (var i = 0; i < rows.length && kept == null; i++)
			{
				if (previous != null && rows[i].getAttribute('data-title') == previous)
				{
					kept = rows[i];
				}
			}

			// The focus stays in the list after Delete, the first row (or the
			// kept one) has it in a dialog that is shown; the chosen row
			// follows the focus
			var focus = focused || (document.body.contains(elt) && !elt.contains(document.activeElement) &&
				!mxClient.IS_TOUCH);

			if (rows.length == 0)
			{
				showMessage(mxResources.get('noFiles'));
			}
			else if (kept != null || focus)
			{
				choose((kept != null) ? kept : rows[0], focus);
			}
			else
			{
				choose(null);
			}
		}, function(e)
		{
			// The error where the files would be (the storage of the browser
			// is blocked or broken)
			list.textContent = '';
			rows = [];
			chosen = null;
			primary.disabled = true;
			showMessage(mxResources.get('errorFetchingFolder') + ((e != null &&
				typeof e.message === 'string' && e.message.length > 0) ? ': ' + e.message : ''), true);
		});
	};

	var createRow = function(info)
	{
		var k = info.title;
		var row = document.createElement('div');
		row.className = 'geStartListRow';
		row.setAttribute('role', 'option');
		row.setAttribute('data-title', k);
		row.setAttribute('aria-selected', 'false');
		row.setAttribute('tabindex', '-1');
		row.setAttribute('title', k);

		var icon = document.createElement('span');
		icon.className = 'geStartRowIcon';
		var img = skin.createImage(null);

		if (img != null)
		{
			icon.appendChild(img);
		}

		row.appendChild(icon);

		var name = document.createElement('span');
		name.className = 'geStartRowName';
		mxUtils.write(name, k);
		row.appendChild(name);

		var hint = document.createElement('span');
		hint.className = 'geDialogHint geStartRowHint';
		var since = EditorUi.prototype.timeSince(new Date(info.lastModified));
		mxUtils.write(hint, mxResources.get('timeAgo', [(since != null) ? since :
			mxResources.get('lessThanAMinute')]) + ', ' + EditorUi.prototype.formatFileSize(info.size));
		row.appendChild(hint);

		// Delete asks first (as open.html)
		if (typeof window.deleteBrowserFile === 'function')
		{
			var del = document.createElement('button');
			del.setAttribute('type', 'button');
			del.setAttribute('tabindex', '-1');
			del.setAttribute('title', mxResources.get('delete'));
			del.setAttribute('aria-label', mxResources.get('delete'));
			del.className = 'geStartListDelete';
			var glyph = document.createElement('span');
			glyph.className = 'geBrowserGlyph';
			glyph.style.setProperty('--ge-browser-glyph', 'url(\'' + Editor.trashImage + '\')');
			glyph.setAttribute('aria-hidden', 'true');
			del.appendChild(glyph);

			mxEvent.addListener(del, 'click', function(evt)
			{
				mxEvent.consume(evt);

				// Asks nothing while a diagram is read: the confirm of
				// open.html blocked the page, the question of ui.confirm
				// would be closed by the answer of the read
				if (busy)
				{
					return;
				}

				ui.confirm(mxResources.get('delete') + ' "' + k + '"?', function()
				{
					window.deleteBrowserFile(k, load, function(e)
					{
						ui.handleError(e);
					});
				});
			});

			row.appendChild(del);
		}

		// The focus follows the chosen row (also for clicks by scripts)
		mxEvent.addListener(row, 'click', function()
		{
			choose(row, true);
		});

		mxEvent.addListener(row, 'dblclick', function()
		{
			choose(row);
			primary.click();
		});

		rows.push(row);

		return row;
	};

	// The arrows choose a row, Enter opens it, Delete deletes it
	mxEvent.addListener(list, 'keydown', function(evt)
	{
		var index = mxUtils.indexOf(rows, document.activeElement);

		if (index >= 0)
		{
			var next = -1;

			if (evt.key == 'ArrowDown')
			{
				next = Math.min(rows.length - 1, index + 1);
			}
			else if (evt.key == 'ArrowUp')
			{
				next = Math.max(0, index - 1);
			}
			else if (evt.key == 'Home')
			{
				next = 0;
			}
			else if (evt.key == 'End')
			{
				next = rows.length - 1;
			}
			else if (evt.key == 'Enter' || evt.key == ' ')
			{
				choose(rows[index]);

				if (evt.key == 'Enter')
				{
					primary.click();
				}

				mxEvent.consume(evt);
			}
			else if (evt.key == 'Delete' || evt.key == 'Backspace')
			{
				var del = rows[index].querySelector('.geStartListDelete');

				if (del != null)
				{
					del.click();
					mxEvent.consume(evt);
				}
			}

			if (next >= 0)
			{
				choose(rows[next], true);
				mxEvent.consume(evt);
			}
		}
	});

	// Files dropped on the dialog stay in it, as in the iframe of open.html
	// (the file opener of the document in App.js would open them as a
	// diagram and close the dialog)
	var refuse = function(evt)
	{
		if (evt.dataTransfer != null)
		{
			evt.dataTransfer.dropEffect = 'none';
		}

		evt.stopPropagation();
		evt.preventDefault();
	};

	mxEvent.addListener(elt, 'dragover', refuse);
	mxEvent.addListener(elt, 'drop', refuse);

	// Also on the frame of the dialog around it once it is shown (the
	// caller shows the dialog after the layout is made)
	window.setTimeout(function()
	{
		var frame = elt.parentNode;

		if (frame != null && frame.classList.contains('geDialog'))
		{
			mxEvent.addListener(frame, 'dragover', refuse);
			mxEvent.addListener(frame, 'drop', refuse);
		}
	}, 0);

	load();

	// The first diagram is chosen and has the focus, Enter opens it
	skin.focusLater(elt, function()
	{
		if (rows.length > 0 && chosen == null)
		{
			choose(rows[0]);
		}

		return (rows.length > 0) ? rows[0] : null;
	});

	return elt;
};

/**
 * Lays out the given Create dialog in the Classic skin where the row
 * openDialog is on (Fusion lays it out in SimpleOpen.js). Called at the end
 * of the constructor of CreateDialog.
 */
EditorUi.prototype.installOpenCreateLayout = function(dlg)
{
	if (StartScreen.isOpenLayout(this))
	{
		try
		{
			this.createOpenCreateLayout(dlg);
		}
		catch (e)
		{
			EditorUi.debug('EditorUi.installOpenCreateLayout', [this], 'error', [e]);
		}
	}
};

/**
 * Replaces the layout of the given Create dialog with the layout of Fusion
 * in the Classic skin: the name, the format, the storages, Download and Open
 * in New Window as tiles, the language and Decide Later on the left and
 * Create, which clicks the control of the chosen tile in the dialog (so the
 * new file is created as before). Returns the layout ({skin, head, body,
 * tiles, footer}) and puts it on the dialog (startScreen, so that
 * getStartScreenSize sizes it), or returns null if the dialog has changed.
 */
EditorUi.prototype.createOpenCreateLayout = function(dlg)
{
	var skin = StartScreen.skins.classic;
	var classes = skin.classes;
	var c = dlg.controls;
	var elt = dlg.container;

	// Keeps the previous layout if the dialog has changed or shows the
	// picture of an export (which the layout has no place for)
	if (c == null || c.name == null || c.title == null || c.buttons == null || c.logos == null ||
		c.footer == null || c.cancel == null || c.footer.parentNode != elt || c.name.parentNode != elt ||
		c.preview != null)
	{
		return null;
	}

	skin.prepare(elt);
	elt.classList.add('geStartCreate');

	var head = document.createElement('div');
	head.className = 'geStartHead';
	c.title.removeAttribute('style');
	head.appendChild(c.title);

	var body = document.createElement('div');
	body.className = classes.body;

	var row = function(label, control)
	{
		var r = document.createElement('div');
		r.className = classes.user;
		var l = document.createElement('label');
		mxUtils.write(l, label);
		r.appendChild(l);
		var ctl = document.createElement('div');
		ctl.className = classes.userControl;
		r.appendChild(ctl);
		ctl.appendChild(control);
		body.appendChild(r);

		return r;
	};

	c.name.style.width = '';
	c.name.style.maxWidth = '';
	c.name.style.marginLeft = '';
	c.name.style.marginBottom = '';
	c.name.setAttribute('aria-label', mxResources.get('filename'));
	row(mxResources.get('filename'), c.name);

	if (c.type != null)
	{
		c.type.style.width = '';
		c.type.style.marginLeft = '';
		c.type.setAttribute('aria-label', mxResources.get('format'));
		row(mxResources.get('format'), c.type);
	}

	// The places: the storages of the dialog, Download and Open in New Window
	var entries = [];
	var cloud = [App.MODE_GOOGLE, App.MODE_ONEDRIVE, App.MODE_M365, App.MODE_GITHUB,
		App.MODE_GITLAB, App.MODE_TRELLO];

	for (var i = 0; i < c.logos.length; i++)
	{
		var logo = c.logos[i];
		entries.push({mode: logo.mode, image: skin.getStorageImage(this, logo.mode), name: logo.title,
			hint: (mxUtils.indexOf(cloud, logo.mode) >= 0) ? mxResources.get('pickFolder') + '...' : null,
			target: logo.button});
	}

	if (c.download != null)
	{
		entries.push({mode: 'download', image: skin.getStorageImage(this, App.MODE_DEVICE),
			name: mxResources.get('download'), target: c.download});
	}

	if (c.open != null)
	{
		entries.push({mode: '_blank', image: null, name: mxResources.get('openInNewWindow'),
			target: c.open});
	}

	// The storage of the app, else the device, else the first place
	var chosen = null;

	for (var i = 0; i < entries.length && chosen == null; i++)
	{
		if (entries[i].mode == this.mode)
		{
			chosen = entries[i];
		}
	}

	for (var i = 0; i < entries.length && chosen == null; i++)
	{
		if (entries[i].mode == App.MODE_DEVICE || entries[i].mode == 'download')
		{
			chosen = entries[i];
		}
	}

	var primary = skin.createButton(c.label || mxResources.get('create'), function()
	{
		var entry = tiles.getChosen();

		if (entry != null)
		{
			entry.target.click();
		}
	}, null, true);

	body.appendChild(skin.createSectionHead(mxResources.get('where')));
	var tiles = this.createStartTiles(entries, (chosen != null) ? chosen : entries[0], function()
	{
		primary.click();
	}, mxResources.get('where'), skin);
	body.appendChild(tiles);

	// The chosen place that still loads (see addLogo of the dialog)
	var loading = false;

	tiles.onChange = function(entry)
	{
		loading = entry != null && entry.tile.disabled;
		primary.disabled = entry == null || entry.tile.disabled;
	};

	tiles.update();

	// The storages that load later (see addLogo of the dialog)
	if (window.MutationObserver != null)
	{
		new MutationObserver(function()
		{
			tiles.update();
		}).observe(c.buttons, {attributes: true, subtree: true, attributeFilter: ['disabled', 'style']});
	}

	// The footer: the language and Decide Later on the left, Cancel, Create
	var later = (c.later != null) ? skin.createLinkButton(c.later.textContent, c.later) : null;
	var copy = null;

	if (c.copy != null)
	{
		copy = c.copy;
		copy.style.marginTop = '';
	}

	// Help (the first child of the footer if it is not a button) goes left
	var footer = c.footer;
	var help = (footer.firstChild != null && footer.firstChild.nodeType == mxConstants.NODETYPE_ELEMENT &&
		footer.firstChild.nodeName != 'BUTTON') ? footer.firstChild : null;
	var tools = skin.createTools([help, skin.createLanguageButton(c.language), later, copy]);

	// The buttons that the tiles and the tools replace (help stays)
	var replaced = [c.later, c.open, c.download, c.create];

	for (var i = 0; i < replaced.length; i++)
	{
		if (replaced[i] != null)
		{
			replaced[i].classList.add(classes.replaced);
		}
	}

	for (var i = footer.childNodes.length - 1; i >= 0; i--)
	{
		if (footer.childNodes[i].nodeName == 'BR')
		{
			footer.removeChild(footer.childNodes[i]);
		}
	}

	footer.removeAttribute('style');
	footer.classList.add(classes.footer);
	footer.appendChild(c.cancel);
	footer.appendChild(primary);

	if (tools != null)
	{
		footer.insertBefore(tools, footer.firstChild);
	}

	// Enter in the name runs Create with the chosen place (the listener of
	// the name in the dialog always chose the device), before that listener;
	// while the chosen place still loads Enter does nothing, as Create (that
	// listener would create the file on the device while the dialog shows
	// the place); with no place chosen (it failed) that listener runs as
	// before
	elt.addEventListener('keypress', function(evt)
	{
		if (evt.keyCode == 13 && evt.target == c.name && (!primary.disabled || loading))
		{
			evt.stopPropagation();
			evt.preventDefault();

			if (!primary.disabled)
			{
				primary.click();
			}
		}
	}, true);

	skin.hideOthers(elt, [footer]);
	elt.insertBefore(head, elt.firstChild);
	elt.insertBefore(body, head.nextSibling);
	dlg.startScreen = {skin: skin, head: head, body: body, tiles: tiles, footer: footer};

	return dlg.startScreen;
};

/**
 * Import from › Device and Library from › Device show the Open dialog with
 * a drop zone, Library from › Browser names the dialog Open Library, and the
 * Open dialog of the browser storage is laid out in the Classic skin where
 * the row openDialog is on (Fusion wraps these in SimpleOpen.js, the desktop
 * app has its native pickers in ElectronApp.js).
 */
(function()
{
	var editorUiImportLocalFile = EditorUi.prototype.importLocalFile;

	if (typeof editorUiImportLocalFile === 'function')
	{
		EditorUi.prototype.importLocalFile = function(device, noSplash)
		{
			if (device && this.isOpenDeviceDialog())
			{
				var ui = this;
				var args = arguments;
				var file = this.getCurrentFile();

				this.showOpenDeviceDialog(mxResources.get('import'), (file != null) ? file.getTitle() : null, function()
				{
					editorUiImportLocalFile.apply(ui, args);

					return ui.importFileInputElt;
				}, function(files)
				{
					// As the input of importLocalFile
					ui.importFiles(files, null, null, ui.maxImageSize);
				});
			}
			else
			{
				editorUiImportLocalFile.apply(this, arguments);
			}
		};
	}

	if (typeof App !== 'undefined' && typeof App.prototype.pickLibrary === 'function')
	{
		var appPickLibrary = App.prototype.pickLibrary;

		App.prototype.pickLibrary = function(mode)
		{
			var m = (mode != null) ? mode : this.mode;

			if (m == App.MODE_DEVICE && this.isOpenDeviceDialog())
			{
				var ui = this;
				var args = arguments;

				this.showOpenDeviceDialog(mxResources.get('openLibrary'), mxResources.get('device'), function()
				{
					appPickLibrary.apply(ui, args);

					return ui.libFileInputElt;
				}, function(files)
				{
					for (var i = 0; i < files.length; i++)
					{
						ui.loadOpenDroppedLibrary(files[i]);
					}
				});
			}
			else
			{
				var prev = this.openLibraryDialog;
				this.openLibraryDialog = m == App.MODE_BROWSER;

				try
				{
					appPickLibrary.apply(this, arguments);
				}
				finally
				{
					this.openLibraryDialog = prev;
				}
			}
		};
	}

	var openDialog = window.OpenDialog;

	if (typeof openDialog === 'function')
	{
		window.OpenDialog = function(ui)
		{
			openDialog.apply(this, arguments);

			if (ui instanceof EditorUi && StartScreen.isOpenLayout(ui) && Editor.useLocalStorage &&
				window.openFile != null && typeof window.listBrowserFiles === 'function' &&
				typeof window.openBrowserFile === 'function')
			{
				try
				{
					this.container = ui.createOpenBrowserLayout();
				}
				catch (e)
				{
					EditorUi.debug('OpenDialog', [ui], 'error', [e]);
				}
			}
		};

		window.OpenDialog.prototype = openDialog.prototype;

		for (var key in openDialog)
		{
			if (Object.prototype.hasOwnProperty.call(openDialog, key))
			{
				window.OpenDialog[key] = openDialog[key];
			}
		}
	}
})();
