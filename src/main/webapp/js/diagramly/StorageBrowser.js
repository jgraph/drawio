/**
 * Copyright (c) 2026, JGraph Holdings Ltd
 * Copyright (c) 2026, draw.io AG
 */
/**
 * The storage pickers of GitHub, GitLab, Trello and OneDrive on the layout of
 * Fusion's Browser pattern (concept 13.2; the driver, 16 December 2026: every
 * dialog of Fusion in every theme): the headline and the storage, a search
 * that filters the rows that are shown, Refresh, the path as a breadcrumb and
 * the folders, files, repositories, branches and cards as rows. The links of
 * the client stay the targets of the rows, so the choice is the same as
 * before.
 *
 * The layout (EditorUi.createStorageBrowserLayout) takes a skin: the Classic
 * skin (StorageBrowser.skins.classic, its CSS in grapheditor.css under
 * .geStorageBrowser with the colors of the other dialogs of the theme, the
 * images of the client stay) for every theme but Fusion behind the row
 * storagePickers of Editor.featureDefaults (Editor.isStoragePickerEnabled),
 * or the skin of Fusion, which SimpleFiles.js adds
 * (StorageBrowser.skins.fusion), so the code exists once. Where the row is
 * off the dialogs of before are shown. The pickers of the libraries of
 * Confluence and Jira (SimpleFrames.js) are dialogs of those hosts only.
 */
var StorageBrowser = {};

/**
 * Size of the content of the pickers in the Classic skin (the frame adds 48),
 * limited to the window (StorageBrowser.getSize); a client that asks for more
 * gets more.
 */
StorageBrowser.size = {width: 560, height: 480};

/**
 * Space between the frame of the dialog and the window in the Classic skin.
 */
StorageBrowser.windowMargin = 32;

/**
 * The skins of the layout (see StorageBrowser.getSkin).
 */
StorageBrowser.skins = {};

/**
 * Returns the skin of the current theme: the skin of Fusion in Fusion, else
 * the Classic skin.
 */
StorageBrowser.getSkin = function()
{
	return (typeof Editor.isSimpleModern === 'function' && Editor.isSimpleModern() &&
		StorageBrowser.skins.fusion != null) ? StorageBrowser.skins.fusion :
		StorageBrowser.skins.classic;
};

/**
 * Returns the given text in lower case without accents, for the search.
 */
StorageBrowser.normalize = function(text)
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
};

/**
 * Returns the size of the content of a picker in the Classic skin for the
 * given size that the client asked for: at least StorageBrowser.size, at
 * most the window without its margin (and at least 240).
 */
StorageBrowser.getSize = function(width, height)
{
	var ww = window.innerWidth || document.documentElement.clientWidth;
	var wh = window.innerHeight || document.documentElement.clientHeight;
	var margin = 48 + ((ww < 640) ? 16 : StorageBrowser.windowMargin);

	return {width: Math.max(Math.min(Math.max(width || 0, StorageBrowser.size.width), ww - margin), 240),
		height: Math.max(Math.min(Math.max(height || 0, StorageBrowser.size.height), wh - margin), 240)};
};

/**
 * The Classic skin (docs/dialog-style-guide.md): the headline of the dialogs
 * with the storage below it in gray, the search field of the Settings
 * dialogs with the Refresh of the client next to it, the list in a box that
 * scrolls, the rows with the images of the client. The CSS is in
 * grapheditor.css under .geStorageBrowser.
 */
StorageBrowser.skins.classic = {
	name: 'classic',
	classes: {storage: 'geStorageBrowser', wrapper: 'geStorageBrowserWrapper', head: 'geStorageBrowserHead',
		subtitle: 'geDialogHint geStorageBrowserSubtitle', tools: 'geStorageBrowserTools',
		search: 'geStorageBrowserSearch', body: 'geStorageBrowserBody', none: 'geDialogHint geStorageBrowserNone',
		hidden: 'geStorageBrowserHidden', oneDrive: 'geStorageBrowserOneDrive', kind: 'geStorageBrowser',
		list: 'geStorageBrowserList', message: 'geStorageBrowserMessage', row: 'geStorageBrowserRow',
		up: 'geStorageBrowserUp', action: 'geStorageBrowserAction', more: 'geStorageBrowserMore',
		crumbs: 'geStorageBrowserCrumbs', thumb: 'geStorageBrowserThumb',
		replaced: 'geStorageBrowserReplaced'},
	/**
	 * Lays out the given content of the dialog (the frame takes the size of
	 * StorageBrowser.getSize).
	 */
	prepare: function(elt) { },
	/**
	 * Returns the name of the storage below the headline.
	 */
	createSubtitle: function(text)
	{
		var sub = document.createElement('div');
		sub.className = this.classes.subtitle;
		mxUtils.write(sub, text);

		return sub;
	},
	/**
	 * Returns the search field of the Settings dialogs (the glyph of the
	 * search of the Template Browser, Escape clears it); the input is its
	 * property input.
	 */
	createSearchField: function(placeholder, fn)
	{
		return LanguagesLayout.skins.classic.createSearchField(placeholder, fn);
	},
	/**
	 * Returns the button that refreshes the list: the button of the client
	 * itself, with its image and its listener.
	 */
	createRefresh: function(refresh)
	{
		// createToolbarButton made it a keyboard button already: a second
		// listener would refresh twice on Enter
		if (!refresh.hasAttribute('role'))
		{
			Editor.initKeyboardButton(refresh);
		}

		refresh.setAttribute('aria-label', mxResources.get('refresh'));

		return refresh;
	},
	/**
	 * The rows keep the images of the client (no icon of their own).
	 */
	createIcon: function(name)
	{
		return null;
	},
	normalize: StorageBrowser.normalize
};

/**
 * Returns true if the storage pickers of GitHub, GitLab, Trello and OneDrive
 * show the layout of Fusion: the row storagePickers of Editor.featureDefaults
 * (storagePickers in the configuration and the URL), on online in Classic,
 * Simple, Sketch, Minimal and Atlas (since 16 December 2026; the desktop
 * app has none of these storages). The theme Fusion always has it.
 */
Editor.isStoragePickerEnabled = function()
{
	return Editor.isFeatureEnabled('storagePickers');
};

/**
 * The storage pickers: the function with the given name of the given client
 * class names the storage of the next dialog that it shows (see showDialog
 * below and in SimpleFiles.js) where the row storagePickers is on; picker is
 * true for a function that returns the function that shows the dialog.
 * Clients that the app disables before this file runs are not used.
 */
EditorUi.wrapStoragePicker = function(c, name, kind, picker)
{
	if (typeof c === 'function' && typeof c.prototype[name] === 'function')
	{
		var fn = c.prototype[name];

		var run = function(ui, self, f, args)
		{
			if (ui == null || !Editor.isStoragePickerEnabled())
			{
				return f.apply(self, args);
			}

			var prev = ui.pendingStoragePicker;
			ui.pendingStoragePicker = kind;

			try
			{
				return f.apply(self, args);
			}
			finally
			{
				ui.pendingStoragePicker = prev;
			}
		};

		if (picker)
		{
			// Returns the function that shows the dialog
			c.prototype[name] = function()
			{
				var f = fn.apply(this, arguments);
				var ui = this.ui;

				return (typeof f === 'function') ? function()
				{
					return run(ui, this, f, arguments);
				} : f;
			};
		}
		else
		{
			c.prototype[name] = function()
			{
				return run(this.ui, this, fn, arguments);
			};
		}
	}
};

EditorUi.wrapStoragePicker(window.GitHubClient, 'showGitHubDialog', 'github');
EditorUi.wrapStoragePicker(window.GitLabClient, 'showGitLabDialog', 'gitlab');
EditorUi.wrapStoragePicker(window.TrelloClient, 'showTrelloDialog', 'trello');
EditorUi.wrapStoragePicker(window.OneDriveClient, 'createInlinePicker', 'onedrive', true);

(function()
{
	/**
	 * The first dialog that a storage picker shows gets the layout in the
	 * Classic skin and its size. Fusion lays it out before its frame measures
	 * it (SimpleFiles.js), so the name of the storage is gone here.
	 */
	var editorUiShowDialog = EditorUi.prototype.showDialog;

	EditorUi.prototype.showDialog = function(elt, w, h)
	{
		var kind = this.pendingStoragePicker;
		var args = arguments;
		var layout = null;

		if (kind != null && elt != null && Editor.isStoragePickerEnabled() &&
			StorageBrowser.getSkin() == StorageBrowser.skins.classic)
		{
			this.pendingStoragePicker = null;

			try
			{
				layout = this.createStorageBrowserLayout(elt, kind, StorageBrowser.skins.classic);
			}
			catch (e)
			{
				// Keeps the dialog of before
				EditorUi.debug('EditorUi.createStorageBrowserLayout', [this], 'error', [e]);
			}

			if (layout != null)
			{
				var size = StorageBrowser.getSize(w, h);
				args = Array.prototype.slice.call(arguments);
				args[1] = size.width;
				args[2] = size.height;
			}
		}

		var result = editorUiShowDialog.apply(this, args);

		if (layout != null)
		{
			layout.shown(this.dialog);
		}

		return result;
	};
})();

/**
 * Replaces the layout of the given storage picker of the given kind (github,
 * gitlab, trello or onedrive: a CustomDialog with a headline and a list that
 * the client fills, or the OneDrive picker) with the layout in the given
 * skin: the headline and the storage, a search that filters the rows that
 * are shown, Refresh, the path as a breadcrumb and the folders, files,
 * repositories, branches and cards as rows. The links of the client stay the
 * targets of the rows, so the choice is the same as before. Returns an
 * object whose shown function is called with the dialog after it is shown,
 * or null if the dialog is not a storage picker. (createSimpleStorageLayout
 * of SimpleOpen.js is the start sheet of Fusion.)
 */
EditorUi.prototype.createStorageBrowserLayout = function(elt, kind, skin)
{
	var cls = skin.classes;
	var wrapper = elt.firstChild;
	var content = (wrapper != null) ? wrapper.firstChild : null;

	if (content == null || content.nodeName != 'DIV' || wrapper.nextSibling == null)
	{
		return null;
	}

	var picker = kind == 'onedrive';
	var title = content.querySelector('h3');
	var list = null;
	var refresh = null;

	if (!picker)
	{
		for (var i = 0; i < content.children.length; i++)
		{
			var child = content.children[i];

			if (child.nodeName == 'DIV' && child.style.overflow == 'auto')
			{
				list = child;
			}
			else if (child.classList.contains('geButton'))
			{
				refresh = child;
			}
		}

		if (title == null || list == null)
		{
			return null;
		}
	}

	elt.classList.add(cls.storage);
	wrapper.classList.add(cls.wrapper);
	skin.prepare(elt);

	// The headline and the storage
	var head = document.createElement('div');
	head.className = cls.head;

	// The picker of OneDrive has no headline: Select Folder or Open from
	if (title == null)
	{
		var primary = elt.querySelector('.gePrimaryBtn');
		title = document.createElement('h3');
		mxUtils.write(title, mxResources.get((primary != null && mxUtils.trim(primary.textContent) ==
			mxResources.get('select')) ? 'selectFolder' : 'openFrom'));
	}

	head.appendChild(title);
	var storage = (typeof App !== 'undefined' && App.storages != null) ? App.storages[kind] : null;
	var sub = (storage != null) ? skin.createSubtitle(mxResources.get(storage.title)) : null;

	if (sub != null)
	{
		head.appendChild(sub);
	}

	wrapper.insertBefore(head, wrapper.firstChild);

	// The search and Refresh
	var tools = document.createElement('div');
	tools.className = cls.tools;
	var query = '';
	var filter = null;
	var search = skin.createSearchField(mxResources.get('search'), function(value)
	{
		query = value;
		filter();
	});
	search.classList.add(cls.search);
	tools.appendChild(search);

	if (refresh != null)
	{
		var button = skin.createRefresh(refresh);

		if (button != null)
		{
			tools.appendChild(button);
		}
	}

	wrapper.insertBefore(tools, head.nextSibling);
	content.classList.add(cls.body);
	content.style.height = '';
	content.style.overflow = '';
	content.style.whiteSpace = '';

	// No results for the search in the rows that are shown
	var none = document.createElement('div');
	none.className = cls.none;
	none.style.display = 'none';
	wrapper.appendChild(none);

	// The picker of OneDrive acts on its selected row: while the search
	// hides that row, Open and Select are disabled until a shown row is
	// chosen (a click on a row chooses it)
	var updatePickerSelection = function()
	{
		var ok = (picker) ? elt.querySelector('.gePrimaryBtn') : null;

		if (ok != null)
		{
			var selected = content.querySelector('.odFileListGrid tr.odRowSelected');
			var hidden = selected != null && selected.classList.contains(cls.hidden);

			if (hidden && !ok.disabled)
			{
				ok.disabled = true;
				ok.smHiddenSelection = true;
			}
			else if (!hidden && ok.smHiddenSelection)
			{
				ok.disabled = false;
				ok.smHiddenSelection = false;
			}
		}
	};

	if (picker)
	{
		mxEvent.addListener(content, 'click', function()
		{
			updatePickerSelection();
		});
	}

	filter = function()
	{
		var terms = skin.normalize(mxUtils.trim(query)).split(/\s+/);
		var rows = content.querySelectorAll((picker) ? '.odFileListGrid tr' :
			'.' + cls.row + ':not(.' + cls.up + ')');
		var count = 0;

		for (var i = 0; i < rows.length; i++)
		{
			var text = skin.normalize(rows[i].textContent);
			var match = terms.every(function(t)
			{
				return text.indexOf(t) >= 0;
			});

			rows[i].classList.toggle(cls.hidden, !match);

			if (match)
			{
				count++;
			}
		}

		updatePickerSelection();
		none.textContent = '';

		if (count == 0 && rows.length > 0 && mxUtils.trim(query) != '')
		{
			mxUtils.write(none, mxResources.get('noResultsFor', [mxUtils.trim(query)]));
			none.style.display = '';
		}
		else
		{
			none.style.display = 'none';
		}
	};

	// The search starts again in each folder; the rows show again at once,
	// also where the click changes no list (eg. a cancelled Enter Value...)
	var clearSearch = function()
	{
		if (search.input.value != '' || query != '')
		{
			search.input.value = '';
			query = '';
			filter();
		}
	};

	// Inserts the icon of the given name (if the skin has one) as the first
	// child of the given parent or else before the given image, which the
	// icon replaces (the image of the client stays where there is no icon)
	var addIcon = function(name, parent, img)
	{
		var icon = skin.createIcon(name);

		if (icon != null)
		{
			if (img != null)
			{
				img.classList.add(cls.replaced);
			}

			if (parent != null)
			{
				parent.insertBefore(icon, parent.firstChild);
			}
			else
			{
				img.parentNode.insertBefore(icon, img);
			}
		}
	};

	var decorate = null;

	if (picker)
	{
		content.classList.add(cls.oneDrive);

		// The icons of the picker (which builds its content after it is shown)
		decorate = function()
		{
			var imgs = content.querySelectorAll('img.odFileImg:not(.' + cls.replaced +
				'):not(.geStorageBrowserIconDone), .odRefreshButton>img:not(.' + cls.replaced +
				'):not(.geStorageBrowserIconDone)');

			for (var i = 0; i < imgs.length; i++)
			{
				var img = imgs[i];
				img.classList.add('geStorageBrowserIconDone');
				var src = img.getAttribute('src') || '';
				addIcon((img.parentNode.classList.contains('odRefreshButton')) ? 'refresh' :
					((/folder\.png$/.test(src)) ? 'folder' : 'file'), null, img);
			}

			var refreshBtn = content.querySelector('.odRefreshButton');

			if (refreshBtn != null && !refreshBtn.hasAttribute('role'))
			{
				Editor.initKeyboardButton(refreshBtn);
				refreshBtn.setAttribute('aria-label', mxResources.get('refresh'));
				refreshBtn.setAttribute('title', mxResources.get('refresh'));
			}

			var cats = content.querySelectorAll('.odCatListTitle:not([role])');

			for (var i = 0; i < cats.length; i++)
			{
				Editor.initKeyboardButton(cats[i]);
			}

			filter();
		};

		mxEvent.addListener(content, 'click', function(evt)
		{
			var src = mxEvent.getSource(evt);

			if (src != null && src.closest != null && src.closest('.odCatListTitle, .odBCFolder') != null)
			{
				clearSearch();
			}
		});

		mxEvent.addListener(content, 'dblclick', function()
		{
			clearSearch();
		});
	}
	else
	{
		content.classList.add(cls.kind + kind.charAt(0).toUpperCase() + kind.substring(1));
		list.classList.add(cls.list);
		list.style.height = '';
		list.style.border = '';
		list.style.padding = '';
		list.style.lineHeight = '';
		var actions = [mxResources.get('enterValue') + '...', mxResources.get('filterCards') + '...'];

		// The file pickers have no Open (decision d3qe, 1 November): a click on
		// a row opens it with the click of the client, as in the previous look

		// The children that the client adds: the path, Up, the rows, More
		decorate = function()
		{
			var nodes = Array.prototype.slice.call(list.childNodes);

			for (var i = 0; i < nodes.length; i++)
			{
				var node = nodes[i];

				if (node.nodeType == mxConstants.NODETYPE_TEXT)
				{
					// Messages of the client (no files, not found)
					if (mxUtils.trim(node.nodeValue) != '')
					{
						var msg = document.createElement('div');
						msg.className = cls.message;
						list.insertBefore(msg, node);
						msg.appendChild(node);
					}
				}
				else if (node.nodeType == mxConstants.NODETYPE_ELEMENT && !node.smDecorated &&
					!node.classList.contains(cls.message))
				{
					node.smDecorated = true;
					var link = (node.nodeName == 'A') ? node : node.querySelector('a');

					if (node.nodeName == 'BR')
					{
						node.classList.add(cls.replaced);
					}
					else if (node.nodeName == 'A')
					{
						node.classList.add(cls.more);
					}
					else if (node.nodeName == 'DIV' && node.style.marginBottom == '8px')
					{
						node.classList.add(cls.crumbs);
						node.setAttribute('role', 'navigation');
						node.setAttribute('aria-label', mxResources.get('folder'));
					}
					else if (node.nodeName == 'DIV' && link != null)
					{
						var label = mxUtils.trim(link.textContent);
						node.classList.add(cls.row);
						var img = node.querySelector('img');
						var image = (kind == 'trello') ? 'note' : 'folder';
						var replace = null;

						if (label == '../ [Up]')
						{
							node.classList.add(cls.up);
							link.textContent = '';
							mxUtils.write(link, mxResources.get('back'));
							image = 'back';
						}
						else if (mxUtils.indexOf(actions, label) >= 0)
						{
							node.classList.remove(cls.row);
							node.classList.add(cls.action);
							image = (kind == 'trello') ? 'search' : 'edit';
						}
						else if (img != null && img.parentNode == node)
						{
							// Folders and files of GitHub and GitLab
							replace = img;
							image = (/folder\.png$/.test(img.getAttribute('src') || '')) ? 'folder' : 'file';
						}
						else if (img != null)
						{
							// Previews of attachments of Trello
							img.classList.add(cls.thumb);
							image = null;
						}

						if (image != null)
						{
							addIcon(image, link, replace);
						}
					}
				}
			}

			filter();
		};

		// More... of the clients loads the next page into the same list: the
		// search stays and filters its rows too (decorate). It is known by
		// its label, as the class more also marks the other links that are
		// children of the list (Enter Value..., which empties the search)
		mxEvent.addListener(list, 'click', function(evt)
		{
			var src = mxEvent.getSource(evt);
			var a = (src != null && src.closest != null) ? src.closest('a') : null;

			if (a != null && mxUtils.trim(a.textContent) != mxResources.get('more') + '...')
			{
				clearSearch();
			}
		}, true);
	}

	if (window.MutationObserver != null)
	{
		new MutationObserver(decorate).observe((picker) ? content : list, {childList: true, subtree: picker});
	}

	decorate();

	return {skin: skin, shown: function(dlg)
	{
		// The verb of the primary action (Select instead of OK)
		var ok = elt.querySelector('.gePrimaryBtn');

		if (ok != null && mxUtils.trim(ok.textContent) == mxResources.get('ok'))
		{
			ok.textContent = mxResources.get('select');
		}

		// Clients that remove the primary button after the dialog is shown
		// (the file pickers) have no action in the bar of phones of Fusion
		window.setTimeout(function()
		{
			if (ok != null && !elt.contains(ok) && dlg != null && dlg.simpleBar != null)
			{
				var action = dlg.simpleBar.querySelector('.geSmDialogBarAction');

				if (action != null)
				{
					action.parentNode.removeChild(action);
				}
			}
		}, 0);

		decorate();
	}};
};
