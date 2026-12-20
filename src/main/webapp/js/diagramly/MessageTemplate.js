/**
 * Copyright (c) 2026, JGraph Holdings Ltd
 * Copyright (c) 2026, draw.io AG
 */
/**
 * The Message template of prompts (FilenameDialog) in every look (concept
 * 13.1, mockup 54; Fusion's Rename in Simple, 18 November 2026): the
 * headline (the label of the prompt or the verb of its button), what the
 * prompt acts on (for Rename the file and where it is saved), the field on
 * its own row, named by the label for screen readers, the file types with
 * their label and the buttons of the dialog. The prompt keeps its controls
 * and their listeners (the validation, Enter, Escape, the file types and the
 * function of the button), so it does what it did.
 *
 * The layout (EditorUi.createPromptLayout) takes a skin: the Classic skin
 * (MessageTemplate.skins.classic, docs/dialog-style-guide.md: the head of
 * the Preview template, the colors of the other dialogs of the theme light
 * and dark; its CSS is in grapheditor.css under .geMessageTemplate) for the
 * Rename prompts of files, pages and groups of pages in Simple, and in the
 * web app and the desktop app of Classic, Sketch, Minimal and Atlas, behind
 * the row renameDialog of
 * Editor.featureDefaults (Editor.isRenameDialogEnabled),
 * or the skin of Fusion, which SimpleMessages.js adds
 * (MessageTemplate.skins.fusion) for all its prompts, so the code exists
 * once.
 */
var MessageTemplate = {};

/**
 * Width of the content of a prompt in the Classic skin (the frame adds 48),
 * limited to the window (EditorUi.getPromptLayoutWidth); the width of the
 * messages of Fusion (EditorUi.simpleMessageWidth).
 */
MessageTemplate.width = 372;

/**
 * Space between the frame of a prompt in the Classic skin and the window.
 */
MessageTemplate.windowMargin = 16;

/**
 * Resources of buttons that do not name what the prompt does: their prompt
 * has the label as its headline (EditorUi.simpleGenericButtons in Fusion).
 */
MessageTemplate.genericButtons = ['ok', 'apply', 'done', 'close', 'cancel'];

/**
 * Verbs of prompts with OK by the resource of their label; the others say
 * Apply (concept 13.1: never OK). EditorUi.simplePromptVerbs in Fusion.
 */
MessageTemplate.promptVerbs = {commitMessage: 'commit'};

/**
 * The skins of the template. A skin has the classes of the parts (message,
 * label, field) and the builders of its parts: takeInfo, addHeadline,
 * setSize, getFileSubtitle and addSubtitle (see
 * MessageTemplate.skins.classic). The skin of Fusion is added by
 * SimpleMessages.js.
 */
MessageTemplate.skins = {};

/**
 * The Classic skin (docs/dialog-style-guide.md), for Simple: the headline
 * and the subtitle in the head of the Preview template, the field across the
 * dialog, the buttons of the dialog. The CSS is in grapheditor.css under
 * .geMessageTemplate.
 */
MessageTemplate.skins.classic = {
	name: 'classic',
	classes: {message: 'geMessageTemplate', label: 'geMessageLabel', field: 'geMessageField',
		head: 'gePreviewHead', subtitle: 'geDialogHint gePreviewSubtitle geMessageSubtitle'},
	/**
	 * Returns what the next prompt acts on if the caller has said it (none).
	 */
	takeInfo: function(ui)
	{
		return null;
	},
	/**
	 * Adds the given headline before the given grid of the prompt in the
	 * given container, in the head of the Preview template.
	 */
	addHeadline: function(ui, container, headline, grid)
	{
		var head = document.createElement('div');
		head.className = this.classes.head;
		head.appendChild(headline);
		container.insertBefore(head, grid);
	},
	/**
	 * The width of the template and the height of its content are set where
	 * the prompt is shown (EditorUi.showDialog).
	 */
	setSize: function(ui, container)
	{
		// The dialog is sized in showDialog
	},
	/**
	 * Returns what Rename acts on: the name of the given file and the
	 * storage where it is saved, or null if it has neither.
	 */
	getFileSubtitle: function(ui, file)
	{
		return MessageTemplate.getFileSubtitle(file);
	},
	/**
	 * Adds the given subtitle after the given headline (as text).
	 */
	addSubtitle: function(ui, headline, text)
	{
		if (headline != null && headline.parentNode != null && text != null && text != '')
		{
			var sub = document.createElement('div');
			sub.className = this.classes.subtitle;
			mxUtils.write(sub, text);
			headline.parentNode.insertBefore(sub, headline.nextSibling);

			return sub;
		}

		return null;
	}
};

/**
 * Returns the skin of the template for the current theme: the skin of Fusion
 * in Fusion (if its scripts are loaded), else the Classic skin.
 */
MessageTemplate.getSkin = function()
{
	return (typeof Editor.isSimpleModern === 'function' && Editor.isSimpleModern() &&
		MessageTemplate.skins.fusion != null) ? MessageTemplate.skins.fusion :
		MessageTemplate.skins.classic;
};

/**
 * Returns the name of the given file and the storage where it is saved,
 * joined with a middle dot, or null if it has neither (a new file has no
 * name until it is saved).
 */
MessageTemplate.getFileSubtitle = function(file)
{
	if (file == null)
	{
		return null;
	}

	var mode = file.getMode();
	var storage = (typeof App !== 'undefined' && App.storages != null && mode != null &&
		Object.prototype.hasOwnProperty.call(App.storages, mode)) ? App.storages[mode] : null;
	var title = (file.getTitle() != null) ? mxUtils.trim(String(file.getTitle())) : '';
	var place = (storage != null && storage.title != null) ? mxResources.get(storage.title) : null;
	var text = PreviewDialog.joinList([title, place]);

	return (text.length > 0) ? text : null;
};

/**
 * Returns true if Rename of files, pages and groups of pages shows the
 * Message template in the Classic skin: the feature renameDialog of
 * Editor.featureDefaults (renameDialog in the configuration and the URL), on
 * in Simple in the web app (the driver, 18 November 2026) and the desktop
 * app, and in Classic, Sketch, Minimal and Atlas in the web app (the
 * driver, 15 December 2026) and since 16 December 2026 in their desktop
 * app. The theme Fusion always has it, for all its prompts.
 */
Editor.isRenameDialogEnabled = function()
{
	return Editor.isFeatureEnabled('renameDialog');
};

/**
 * Returns true if the messages show the Message template in the Classic
 * skin: errors and information (ErrorDialog), confirmations (ConfirmDialog),
 * the prompts without content of their own (FilenameDialog), the message of
 * a blocked pop-up (PopupDialog) and the warning about a custom GitLab server
 * (CustomGitLabUrlWarningDialog), see installMessageLayout and
 * installPromptLayout. The feature messageDialogs of
 * Editor.featureDefaults (messageDialogs in the configuration and the URL),
 * on in Simple, Classic, Sketch, Minimal and Atlas in the web app and the
 * desktop app (the driver, 16 December 2026: every theme has every dialog of
 * Fusion), off in embeds, Confluence and Jira and the public build. The
 * theme Fusion has its own messages (SimpleMessages.js).
 */
Editor.isMessageDialogEnabled = function()
{
	return Editor.isFeatureEnabled('messageDialogs');
};

/**
 * Classes of the parts of the messages in the Classic skin (grapheditor.css
 * under .geMessageDialog): the message, its text, its buttons, the row of
 * Remember this setting and the parts of before that the layout replaces.
 */
MessageTemplate.messageClasses = {dialog: 'geMessageDialog', text: 'geMessageText',
	buttons: 'geMessageButtons', remember: 'geMessageRemember',
	replaced: 'geMessageReplaced'};

/**
 * Returns true if the given arguments of a FilenameDialog are a prompt to
 * rename (a file, a page or a group of pages): the button says Rename and
 * the prompt has no content of its own.
 */
MessageTemplate.isRenamePrompt = function(buttonText, content)
{
	return buttonText == mxResources.get('rename') && content == null;
};

/**
 * Runs the given function, which shows the prompt to rename the given file
 * (the action rename of Menus.js), and returns its result. The prompt that
 * the function opens says what it renames: the name of the file and where it
 * is saved (createPromptLayout takes the file, see takeRenameFile). Rename of
 * pages, groups of pages and of plugins have no such subtitle, also if their
 * name is the title of the file.
 */
EditorUi.prototype.withRenameFile = function(file, fn)
{
	var prev = this.pendingRenameFile;
	this.pendingRenameFile = file;

	try
	{
		return fn();
	}
	finally
	{
		this.pendingRenameFile = prev;
	}
};

/**
 * Returns and clears the file that the next prompt renames (withRenameFile),
 * or null if the prompt does not rename the file.
 */
EditorUi.prototype.takeRenameFile = function()
{
	var file = this.pendingRenameFile;
	this.pendingRenameFile = null;

	return (file != null) ? file : null;
};

/**
 * Lays out the given FilenameDialog, built with the given arguments of its
 * constructor, on the Message template in the given skin: the headline (the
 * label, or the verb of the button if it names what the prompt does) before
 * the grid of the dialog, the field on its own row and named by the label
 * (the label is hidden), and for prompts without content of their own the
 * size of the skin, what the prompt acts on (for Rename of the current file
 * its name and storage), the label Type without its colon and a verb instead
 * of OK. The controls stay in their places in the grid, so the dialog works
 * as before.
 */
EditorUi.prototype.createPromptLayout = function(dlg, filename, buttonText, label, content, skin)
{
	var container = dlg.container;
	var grid = container.firstChild;
	var input = (grid != null) ? grid.querySelector('input') : null;
	container.classList.add(skin.classes.message);

	if ((label != null || content == null) && grid != null && input != null)
	{
		var generic = false;

		for (var i = 0; i < MessageTemplate.genericButtons.length && !generic; i++)
		{
			generic = buttonText == mxResources.get(MessageTemplate.genericButtons[i]);
		}

		var name = (label != null) ? label : mxResources.get('filename');
		var title = document.createElement('h3');
		mxUtils.write(title, (label != null || generic) ? name : buttonText);
		skin.addHeadline(this, container, title, grid);

		grid.firstChild.classList.add(skin.classes.label);
		input.parentNode.classList.add(skin.classes.field);
		input.setAttribute('aria-label', name);
	}

	// What the caller has said the next prompt acts on (Fusion) and the file
	// that the action rename renames (withRenameFile)
	var info = skin.takeInfo(this);
	var file = this.takeRenameFile();
	input = container.querySelector('input');

	if (content != null || input == null)
	{
		return;
	}

	skin.setSize(this, container);
	var headline = container.querySelector('h3');

	// Rename of the file says what it renames and where the file is saved
	// (mockup 54), never Rename of a page or a group with the name of the file
	if (info == null && buttonText == mxResources.get('rename') && file != null &&
		filename == file.getTitle())
	{
		info = {subtitle: skin.getFileSubtitle(this, file)};
	}

	if (info != null)
	{
		skin.addSubtitle(this, headline, info.subtitle);
	}

	// Labels have no colon (concept 13.1): Type of the file types, or the
	// label of the skin (Format in Fusion, like Save as and Export)
	var divs = container.querySelectorAll('div');
	var typeLabel = mxResources.get((skin.typeKey != null) ? skin.typeKey : 'type');

	for (var i = 0; i < divs.length; i++)
	{
		if (divs[i].childNodes.length == 1 && divs[i].textContent == mxResources.get('type') + ':')
		{
			divs[i].textContent = typeLabel;
			var select = (divs[i].nextElementSibling != null) ?
				divs[i].nextElementSibling.querySelector('select') : null;

			if (select != null)
			{
				select.setAttribute('aria-label', typeLabel);
			}
		}
	}

	// The primary action is a verb (concept 13.1)
	var primary = container.querySelector('.gePrimaryBtn');

	if (buttonText == mxResources.get('ok') && primary != null &&
		mxUtils.trim(primary.textContent) == buttonText)
	{
		var verb = 'apply';

		for (var key in MessageTemplate.promptVerbs)
		{
			if (Object.prototype.hasOwnProperty.call(MessageTemplate.promptVerbs, key) &&
				label != null && label == mxResources.get(key))
			{
				verb = MessageTemplate.promptVerbs[key];
			}
		}

		primary.textContent = mxResources.get(verb);
	}
};

/**
 * Lays out the given FilenameDialog, built with the given arguments of its
 * constructor, on the Message template in the Classic skin if it is a
 * prompt to rename and the feature renameDialog is on, or a prompt without
 * content of its own (custom zoom, prompt and the others) and the feature
 * messageDialogs is on (Fusion lays out all its prompts in
 * SimpleMessages.js). Called at the end of the constructor of FilenameDialog.
 * Every other prompt keeps its layout.
 */
EditorUi.prototype.installPromptLayout = function(dlg, args)
{
	var buttonText = args[2];
	var content = args[6];

	// A prompt to rename follows renameDialog only (renameDialog=0 keeps its
	// layout of before also while messageDialogs is on)
	var rename = MessageTemplate.isRenamePrompt(buttonText, content);

	if (dlg.container != null && !this.editor.isChromelessView() &&
		((rename) ? Editor.isRenameDialogEnabled() :
		(content == null && Editor.isMessageDialogEnabled())) &&
		MessageTemplate.getSkin() == MessageTemplate.skins.classic)
	{
		try
		{
			this.createPromptLayout(dlg, args[1], buttonText, args[4], content,
				MessageTemplate.skins.classic);
		}
		catch (e)
		{
			EditorUi.debug('EditorUi.installPromptLayout', [this], 'error', [e]);
		}
	}
};

/**
 * Returns true if the given message (an ErrorDialog or a ConfirmDialog) is
 * laid out on the Message template in the Classic skin: the feature
 * messageDialogs is on, the editor is no viewer and the theme is not Fusion,
 * which has its own messages (SimpleMessages.js).
 */
EditorUi.prototype.isMessageLayoutEnabled = function(dlg)
{
	// A positive check of Fusion (see "The seam" in docs/claude/fusion.md)
	return (typeof Editor.isSimpleModern === 'function' && Editor.isSimpleModern()) ? false :
		dlg != null && dlg.container != null && this.editor != null &&
		!this.editor.isChromelessView() && Editor.isMessageDialogEnabled() &&
		MessageTemplate.getSkin() == MessageTemplate.skins.classic;
};

/**
 * Lays out the given message of the given kind (error for an ErrorDialog,
 * confirm for a ConfirmDialog, popup for a PopupDialog, gitlab for a
 * CustomGitLabUrlWarningDialog), built with the given arguments of its
 * constructor, on the Message template in the Classic skin where
 * isMessageLayoutEnabled. Called at the end of the constructors. A message
 * whose parts are not those of its constructor, eg. a confirmation with
 * images on its buttons, keeps its layout.
 */
EditorUi.prototype.installMessageLayout = function(dlg, kind, args)
{
	if (this.isMessageLayoutEnabled(dlg))
	{
		try
		{
			if (kind == 'error')
			{
				this.createErrorLayout(dlg, args, MessageTemplate.skins.classic);
			}
			else if (kind == 'confirm')
			{
				this.createConfirmLayout(dlg, args, MessageTemplate.skins.classic);
			}
			else if (kind == 'popup')
			{
				this.createPopupLayout(dlg, args, MessageTemplate.skins.classic);
			}
			else if (kind == 'gitlab')
			{
				this.createGitLabWarningLayout(dlg, args, MessageTemplate.skins.classic);
			}
		}
		catch (e)
		{
			EditorUi.debug('EditorUi.installMessageLayout', [this], 'error', [e], kind);
		}
	}
};

/**
 * Lays out the given ErrorDialog, built with the given arguments of its
 * constructor, on the Message template in the given skin (concept 13.1, as
 * Fusion's messages): its title as the headline, the text on the left, which
 * scrolls if it is long, and the buttons on the right in the order of
 * before; a message with OK as its only button says Got it, its primary
 * action. The buttons, their functions, the focus and the text (sanitized by
 * the constructor) stay as they are. Returns the layout or null if the
 * dialog keeps its layout (its parts are not those of the constructor).
 */
EditorUi.prototype.createErrorLayout = function(dlg, args, skin)
{
	var title = args[1];
	var buttonText = args[3];
	var retry = args[5];
	var buttonText2 = args[6];
	var buttonText3 = args[9];
	var c = MessageTemplate.messageClasses;
	var div = dlg.container;
	var hd = (title != null) ? div.firstChild : null;
	var text = (hd != null) ? hd.nextSibling : div.firstChild;
	var btns = (text != null) ? text.nextSibling : null;
	var count = 1 + ((retry != null) ? 1 : 0) + ((buttonText3 != null) ? 1 : 0) +
		((buttonText2 != null) ? 1 : 0);

	if (text == null || btns == null || btns.nextSibling != null ||
		btns.children.length != count)
	{
		return null;
	}

	div.classList.add(skin.classes.message);
	div.classList.add(c.dialog);
	div.style.textAlign = '';
	// The frame follows the height of the message while it is shown, so
	// content that loads later (an image without its size) is not cut
	div.dialogAutoHeight = true;

	// The title as the headline (as text, as before), at most three lines
	// (grapheditor.css) with the whole title as its tooltip
	if (hd != null)
	{
		var headline = document.createElement('h3');
		headline.setAttribute('title', title);
		mxUtils.write(headline, title);
		skin.addHeadline(this, div, headline, hd);
		hd.classList.add(c.replaced);
	}

	text.classList.add(c.text);
	text.style.lineHeight = '';
	text.style.padding = '';
	btns.classList.add(c.buttons);
	btns.style.marginTop = '';
	btns.style.textAlign = '';

	// A message with OK as its only button: Got it, the primary action
	// (concept 13.1: never OK)
	var btn = btns.firstChild;

	if (count == 1 && buttonText == mxResources.get('ok') &&
		mxUtils.trim(btn.textContent) == buttonText)
	{
		btn.textContent = mxResources.get('gotIt');
		btn.classList.add('gePrimaryBtn');
	}

	dlg.messageLayout = {skin: skin.name, kind: 'error'};

	return dlg.messageLayout;
};

/**
 * Lays out the given ConfirmDialog, built with the given arguments of its
 * constructor, on the Message template in the given skin (concept 13.1, as
 * Fusion's confirmations): the text on the left, which scrolls if it is
 * long, the image of the caller, Remember this setting as a checkbox row
 * before the buttons, the buttons on the right in the order of before and
 * Confirm instead of OK. The buttons, their functions (with the state of
 * the checkbox), the focus and the text (written as text by the
 * constructor) stay as they are. Returns the layout or null if the dialog
 * keeps its layout: a confirmation with images on its buttons (Resize large
 * images) or above them (imgSrc, as Google Drive's sharing that is not
 * available: the template sizes its frame before the image is loaded, which
 * would leave the text a thin strip) or whose parts are not those of the
 * constructor.
 */
EditorUi.prototype.createConfirmLayout = function(dlg, args, skin)
{
	var okLabel = args[4];
	var okImg = args[6];
	var cancelImg = args[7];
	var remember = args[8];
	var imgSrc = args[9];
	var c = MessageTemplate.messageClasses;
	var div = dlg.container;
	var text = div.firstChild;
	var btns = (text != null) ? text.nextSibling : null;
	var row = (btns != null && remember) ? btns.nextSibling : null;
	var cb = (row != null) ? row.querySelector('input[type="checkbox"]') : null;
	var ok = (btns != null) ? btns.querySelector('.gePrimaryBtn') : null;

	if (okImg != null || cancelImg != null || imgSrc != null || text == null ||
		btns == null || btns.children.length != 2 || ok == null ||
		(remember && cb == null))
	{
		return null;
	}

	div.classList.add(skin.classes.message);
	div.classList.add(c.dialog);
	div.style.textAlign = '';
	// The frame follows the height of the message while it is shown
	div.dialogAutoHeight = true;
	text.classList.add(c.text);
	text.style.padding = '';
	text.style.overflow = '';
	text.style.maxHeight = '';
	text.style.lineHeight = '';

	btns.classList.add(c.buttons);
	btns.style.textAlign = '';
	btns.style.whiteSpace = '';
	btns.style.marginTop = '';

	// Confirm instead of OK (concept 13.1: never OK)
	if (okLabel == null || okLabel == mxResources.get('ok'))
	{
		ok.textContent = mxResources.get('confirm');
	}

	// Remember this setting as a checkbox row with its label before the
	// buttons; the checkbox stays the one whose state the buttons pass
	if (cb != null)
	{
		var check = document.createElement('div');
		check.className = 'geDialogCheckRow ' + c.remember;
		cb.id = 'geMessageRemember-' + Editor.guid();
		var label = document.createElement('label');
		label.setAttribute('for', cb.id);
		mxUtils.write(label, mxResources.get('rememberThisSetting'));
		check.appendChild(cb);
		check.appendChild(label);
		div.insertBefore(check, btns);
		row.parentNode.removeChild(row);
	}

	dlg.messageLayout = {skin: skin.name, kind: 'confirm'};

	return dlg.messageLayout;
};

/**
 * Lays out the given PopupDialog, the message of a blocked pop-up, on the
 * Message template in the given skin (as Fusion's, SimpleFiles.js): the
 * question as the headline, Allow pop-ups to avoid this dialog as the text on
 * the left and its two buttons on the right, Open in New Window the primary
 * action. The buttons, their functions and the focus stay as they are.
 * Returns the layout or null if the dialog keeps its layout (its parts are
 * not those of the constructor).
 */
EditorUi.prototype.createPopupLayout = function(dlg, args, skin)
{
	var c = MessageTemplate.messageClasses;
	var div = dlg.container;
	// A static list: the buttons stay after the content is cleared
	var btns = div.querySelectorAll('button');

	if (btns.length != 2)
	{
		return null;
	}

	div.textContent = '';
	div.style.textAlign = '';
	div.style.height = '';
	div.classList.add(skin.classes.message);
	div.classList.add(c.dialog);
	// The frame follows the height of the message while it is shown
	div.dialogAutoHeight = true;

	var text = document.createElement('div');
	text.className = c.text;
	mxUtils.write(text, mxResources.get('allowPopups'));
	div.appendChild(text);

	var headline = document.createElement('h3');
	mxUtils.write(headline, mxResources.get('fileOpenLocation'));
	skin.addHeadline(this, div, headline, text);

	var footer = document.createElement('div');
	footer.className = c.buttons;

	for (var i = 0; i < btns.length; i++)
	{
		btns[i].style.width = '';
		btns[i].style.marginBottom = '';
		footer.appendChild(btns[i]);
	}

	div.appendChild(footer);
	dlg.messageLayout = {skin: skin.name, kind: 'popup'};

	return dlg.messageLayout;
};

/**
 * Lays out the given CustomGitLabUrlWarningDialog, the warning about a
 * custom GitLab server, on the Message template in the given skin (as
 * Fusion's, SimpleMessages.js): its title as the headline, the text and the
 * requested server (as code, as before) on the left, Learn more on the left
 * of the footer and Got it, which only closes, on the right. Returns the
 * layout or null if the dialog keeps its layout (its parts are not those of
 * the constructor).
 */
EditorUi.prototype.createGitLabWarningLayout = function(dlg, args, skin)
{
	var c = MessageTemplate.messageClasses;
	var div = dlg.container;
	var wrapper = div.firstChild;
	var content = (wrapper != null) ? wrapper.firstChild : null;
	var btns = div.lastChild;
	var hd = (content != null) ? content.querySelector('h3') : null;
	var close = (btns != null && btns != wrapper) ? btns.querySelector('button.gePrimaryBtn') : null;

	if (hd == null || close == null)
	{
		return null;
	}

	div.classList.add(skin.classes.message);
	div.classList.add(c.dialog);
	div.classList.add('geMessageGitLab');
	div.style.paddingBottom = '';
	// The frame follows the height of the message while it is shown
	div.dialogAutoHeight = true;
	skin.addHeadline(this, div, hd, wrapper);

	wrapper.classList.add(c.text);
	wrapper.style.flex = '';
	wrapper.style.minHeight = '';
	wrapper.style.overflowY = '';
	btns.classList.add(c.buttons);
	btns.style.flex = '';
	btns.style.marginTop = '';
	btns.style.textAlign = '';

	// Learn more on the left of the footer (the link of before)
	var link = content.querySelector('a');

	if (link != null)
	{
		var p = link.parentNode;
		link.classList.add('geMessageLink');
		btns.insertBefore(link, btns.firstChild);

		if (p != content && p.parentNode != null && p.childNodes.length == 0)
		{
			p.parentNode.removeChild(p);
		}
	}

	// Learn more, the only tab stop in the text of before, is in the footer:
	// the text scrolls with the keyboard where it overflows (a short window)
	MessageTemplate.installScrollStop(wrapper, mxUtils.trim(hd.textContent));

	// Got it, the primary action (concept 13.1: Close only closes)
	close.textContent = '';
	mxUtils.write(close, mxResources.get('gotIt'));
	dlg.messageLayout = {skin: skin.name, kind: 'gitlab'};

	return dlg.messageLayout;
};

/**
 * Makes the given scroll area of the text of a message a tab stop, a region
 * with the given name, while its text overflows it and it holds no tab stop
 * of its own: the focus trap of the dialog (Dialog.getTabStops) and Safari
 * skip a scroll area without one, so the keyboard could not scroll the text.
 * Checks it whenever the size of the area changes (it is shown, a short
 * window, a turn of a phone; only once it is shown where ResizeObserver is
 * missing). A text that fits is no tab stop. Tolerance: an overflow of 1px
 * (rounding of the heights) does not count.
 */
MessageTemplate.installScrollStop = function(text, name)
{
	var update = function()
	{
		var stop = text.scrollHeight > text.clientHeight + 1 &&
			Dialog.getTabStops(text).length == 0;

		if (stop != text.hasAttribute('tabindex'))
		{
			if (stop)
			{
				text.setAttribute('tabindex', '0');
				text.setAttribute('role', 'region');
				text.setAttribute('aria-label', name);
			}
			else
			{
				text.removeAttribute('tabindex');
				text.removeAttribute('role');
				text.removeAttribute('aria-label');
			}
		}
	};

	if (typeof ResizeObserver !== 'undefined')
	{
		new ResizeObserver(update).observe(text);
	}
	else
	{
		// Once, after the message is shown
		window.setTimeout(update, 0);
	}
};

/**
 * Returns the width of the content of a prompt in the Classic skin: the width
 * of the template limited to the window.
 */
EditorUi.prototype.getPromptLayoutWidth = function()
{
	var max = Math.max(0, window.innerWidth || document.documentElement.clientWidth || 0) -
		48 - 2 * MessageTemplate.windowMargin;

	return Math.max(200, Math.min(MessageTemplate.width, max));
};

(function()
{
	/**
	 * Shows a prompt on the Message template in the Classic skin with the
	 * width of the template and the height of its content.
	 */
	var editorUiShowDialog = EditorUi.prototype.showDialog;

	EditorUi.prototype.showDialog = function(elt, w, h, modal, closable, onClose, noScroll, transparent)
	{
		var args = arguments;

		if (elt != null && elt.nodeType == mxConstants.NODETYPE_ELEMENT && !transparent &&
			elt.classList.contains(MessageTemplate.skins.classic.classes.message) &&
			MessageTemplate.getSkin() == MessageTemplate.skins.classic)
		{
			args = Array.prototype.slice.call(arguments);
			args[1] = this.getPromptLayoutWidth();
			args[2] = null;
		}

		return editorUiShowDialog.apply(this, args);
	};
})();

/**
 * About draw.io in every theme (the driver, 1 December 2026: "in den anderen
 * themes, ebenfalls nur in der online app, auch den about dialog verwenden
 * (mit dem neuen update feature)"): the version at the end of the Help menu
 * opens it where the row aboutDialog of Editor.featureDefaults is on (online
 * and in the desktop app in Classic, Simple, Sketch, Minimal and Atlas, the
 * desktop app without the line of the update; Fusion always has it). The
 * dialog shows the logo, the name, the running version, the line of the
 * update of the online app (createAboutStatus), the pages of getAboutLinks
 * and Got it. One layout with a skin: the Classic skin below (its CSS in
 * grapheditor.css under .geAboutDialog) and the skin of Fusion, which
 * SimpleHelp.js adds (MessageTemplate.aboutSkins.fusion, its CSS in
 * fusion.css under .geSmAbout). Every part has its class geAbout* in both
 * skins, and the class of the skin beside it.
 */
MessageTemplate.aboutSkins = {};

/**
 * The icon of About draw.io: the glyph of Editor.js, kept when the script
 * loads, as the dialog always has the name and the website of draw.io (a
 * build that sets its own Editor.logoImage later would show its logo next to
 * them).
 */
MessageTemplate.aboutImage = Editor.logoImage;

/**
 * Width of the content of About draw.io in the Classic skin (the frame adds
 * 48), as the Message template.
 */
MessageTemplate.aboutWidth = 372;

/**
 * The Classic skin of About draw.io: the headline of the theme's dialogs,
 * the logo next to the name, the version and the line of the update, the
 * pages as links and Got it on the right.
 */
MessageTemplate.aboutSkins.classic = {
	name: 'classic',
	classes: {about: 'geAboutDialog', logo: null, text: null, name: null, version: null,
		status: null, links: null, link: 'geBtn', footer: 'geAboutButtons'},
	/**
	 * Prepares the given content of the dialog (nothing to do).
	 */
	prepare: function(ui, div)
	{
		// The dialog is sized in show
	},
	/**
	 * Adds the theme to the given text (Classic does not name it).
	 */
	addTheme: function(ui, text)
	{
		// The theme is named in Fusion only
	},
	/**
	 * Shows the given content with the width of the template, limited to the
	 * window, and the height of its content.
	 */
	show: function(ui, div)
	{
		ui.showDialog(div, Math.min(MessageTemplate.aboutWidth, ui.getPromptLayoutWidth()), null, true, true);
	}
};

/**
 * Returns the skin of About draw.io for the current theme: the skin of
 * Fusion in Fusion (if its scripts are loaded), else the Classic skin.
 */
MessageTemplate.getAboutSkin = function()
{
	return (typeof Editor.isSimpleModern === 'function' && Editor.isSimpleModern() &&
		MessageTemplate.aboutSkins.fusion != null) ? MessageTemplate.aboutSkins.fusion :
		MessageTemplate.aboutSkins.classic;
};

/**
 * Returns the given class of the part of About draw.io and the class of the
 * skin, if it has one.
 */
MessageTemplate.getAboutClass = function(base, skinClass)
{
	return (skinClass != null && skinClass != '') ? base + ' ' + skinClass : base;
};

/**
 * Returns true if the version at the end of the Help menu opens About
 * draw.io: the row aboutDialog of Editor.featureDefaults (on online and in
 * the desktop app in every theme, fixed on in Fusion; embeds, Confluence and
 * Jira and the public build keep the version).
 */
EditorUi.prototype.isAboutDialogEnabled = function()
{
	return Editor.isFeatureEnabled('aboutDialog');
};

/**
 * Returns true if About draw.io checks for an update of the online app
 * (App.prototype.isUpdateCheckEnabled): never here.
 */
EditorUi.prototype.isUpdateCheckEnabled = function()
{
	return false;
};

/**
 * Checks for an update when About draw.io opens and calls the given
 * function with the state (App.prototype.checkForUpdate): nothing here.
 */
EditorUi.prototype.checkForUpdate = function(callback)
{
	callback(null, null);
};

/**
 * Reloads the page (a hook for the tests).
 */
EditorUi.prototype.reloadApp = function()
{
	window.location.reload();
};

/**
 * The pages of About draw.io as tertiary actions: the website, the Terms of
 * Use and the Privacy Policy (the pages of the notice of the start).
 */
EditorUi.prototype.getAboutLinks = function()
{
	var links = [{label: mxResources.get('website'), url: 'https://www.drawio.com'}];

	if (typeof App !== 'undefined' && App.termsUrl != null && App.privacyUrl != null)
	{
		links.push({label: mxResources.get('termsOfUse'), url: App.termsUrl});
		links.push({label: mxResources.get('privacyPolicy'), url: App.privacyUrl});
	}

	return links;
};

/**
 * Returns the version of the app that runs, as About draw.io and the version
 * at the end of the Help menu show it: the version of the editor here, the
 * one of the desktop app in the desktop app (ElectronApp.js).
 */
EditorUi.prototype.getAppVersion = function()
{
	return EditorUi.VERSION;
};

/**
 * Shows About draw.io in the given skin (default is the skin of the theme):
 * the headline, the logo, the name, the running version, the line of the
 * update where the online app checks for one, the pages of getAboutLinks and
 * Got it. The check runs only here, when the dialog opens.
 */
EditorUi.prototype.showAboutDialog = function(skin)
{
	skin = (skin != null) ? skin : MessageTemplate.getAboutSkin();
	var cls = skin.classes;
	var ui = this;

	var div = document.createElement('div');
	div.className = MessageTemplate.getAboutClass('geAbout', cls.about);
	skin.prepare(this, div);

	var h3 = document.createElement('h3');
	mxUtils.write(h3, mxResources.get('aboutDrawio'));
	div.appendChild(h3);

	// The glyph of the app on its orange, as the icon of the app
	var logo = document.createElement('img');
	logo.className = MessageTemplate.getAboutClass('geAboutLogo', cls.logo);
	logo.setAttribute('src', MessageTemplate.aboutImage);
	logo.setAttribute('alt', '');
	div.appendChild(logo);

	// The name and the version in the text of the message
	var text = document.createElement('div');
	text.className = MessageTemplate.getAboutClass('geAboutText', cls.text);
	var name = document.createElement('div');
	name.className = MessageTemplate.getAboutClass('geAboutName', cls.name);
	mxUtils.write(name, 'draw.io');
	text.appendChild(name);

	var version = document.createElement('div');
	version.className = MessageTemplate.getAboutClass('geAboutVersion', cls.version);
	mxUtils.write(version, mxResources.get('cfgVersion') + ' ' + this.getAppVersion());
	text.appendChild(version);
	skin.addTheme(this, text);

	var status = this.createAboutStatus(skin);

	if (status != null)
	{
		text.appendChild(status.elt);
	}

	div.appendChild(text);

	var links = document.createElement('div');
	links.className = MessageTemplate.getAboutClass('geAboutLinks', cls.links);
	var entries = this.getAboutLinks();

	for (var i = 0; i < entries.length; i++)
	{
		(function(entry)
		{
			var btn = mxUtils.button(entry.label, function()
			{
				ui.openLink(entry.url);
			});

			btn.className = cls.link;
			links.appendChild(btn);
		})(entries[i]);
	}

	div.appendChild(links);

	var footer = document.createElement('div');
	footer.className = cls.footer;
	var close = mxUtils.button(mxResources.get('gotIt'), function()
	{
		ui.hideDialog();
	});

	close.className = 'geBtn gePrimaryBtn';
	footer.appendChild(close);
	div.appendChild(footer);

	skin.show(this, div);

	if (status != null)
	{
		status.start();
	}
};

/**
 * The text of the line of the update for the given state: Updating… while
 * About draw.io checks or a new version installs, the version that a reload
 * starts, or that draw.io is up to date.
 */
EditorUi.prototype.getAboutStatusText = function(state, version)
{
	return (state == 'ready') ? mxResources.get('aboutUpdateReady', [version]) :
		((state == 'current') ? mxResources.get('aboutUpToDate') :
		mxResources.get('aboutUpdating'));
};

/**
 * Returns the line of the update of About draw.io in the given skin, or null
 * where the app checks for none (isUpdateCheckEnabled: the online app with
 * its service worker): {elt, start}. The line keeps its size in every state,
 * so nothing moves when the answer comes: the text of the longest state
 * (the version that a reload starts, with a version one character longer
 * than the running one; a longer version may wrap once more) is laid out
 * hidden under the text, and Reload keeps its place while it is hidden.
 * start checks once; an answer for a dialog that is closed or opened again
 * changes nothing (aboutStatusRequest).
 */
EditorUi.prototype.createAboutStatus = function(skin)
{
	if (!this.isUpdateCheckEnabled())
	{
		return null;
	}

	var ui = this;
	var elt = document.createElement('div');
	elt.className = MessageTemplate.getAboutClass('geAboutStatus', skin.classes.status);

	var stack = document.createElement('div');
	stack.className = 'geAboutStatusStack';
	var label = document.createElement('div');
	label.className = 'geAboutStatusText';
	label.setAttribute('role', 'status');
	label.setAttribute('aria-live', 'polite');
	stack.appendChild(label);

	var sizer = document.createElement('div');
	sizer.className = 'geAboutStatusSizer';
	sizer.setAttribute('aria-hidden', 'true');
	mxUtils.write(sizer, this.getAboutStatusText('ready', EditorUi.VERSION + '0'));
	stack.appendChild(sizer);
	elt.appendChild(stack);

	var newVersion = null;
	var set = null;
	var btn = mxUtils.button(mxResources.get('aboutReload'), function()
	{
		if (newVersion != null)
		{
			// A worker that went back meanwhile (a rollback) offers nothing new:
			// up to date, or no line if it does not answer
			ui.reloadForUpdate(newVersion, function(state)
			{
				if (elt.isConnected)
				{
					set(state);
				}
			});
		}
	});

	btn.className = 'geBtn geAboutReload';
	elt.appendChild(btn);

	set = function(state, version)
	{
		newVersion = (state == 'ready') ? version : null;
		elt.setAttribute('data-state', (state != null) ? state : 'none');
		elt.style.visibility = (state != null) ? '' : 'hidden';
		label.textContent = (state != null) ? ui.getAboutStatusText(state, version) : '';
		btn.style.visibility = (newVersion != null) ? '' : 'hidden';
		btn.disabled = newVersion == null;
		btn.setAttribute('aria-hidden', (newVersion != null) ? 'false' : 'true');
	};

	set('checking');

	return {elt: elt, start: function()
	{
		var request = {};
		ui.aboutStatusRequest = request;

		ui.checkForUpdate(function(state, version)
		{
			if (ui.aboutStatusRequest == request && elt.isConnected)
			{
				set(state, version);
			}
		});
	}};
};
