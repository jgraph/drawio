/**
 * Copyright (c) 2006-2020, JGraph Holdings Ltd
 * Copyright (c) 2006-2020, draw.io AG
 */

var StorageDialog = function(editorUi, fn, rowLimit)
{
	rowLimit = (rowLimit != null) ? rowLimit : 2;
	
	var div = document.createElement('div');
	div.style.textAlign = 'center';
	div.style.whiteSpace = 'nowrap';
	div.style.paddingTop = '0px';
	div.style.paddingBottom = '20px';
	
	var buttons = document.createElement('div');
	buttons.style.borderStyle = 'solid';
	buttons.style.borderWidth = '1px 0px 1px 0px';
	buttons.style.padding = '10px 0px 20px 0px';
	
	var count = 0, totalBtns = 0;
	var container = document.createElement('div');
	container.style.paddingTop = '2px';
	buttons.appendChild(container);
	
	var p3 = document.createElement('p');
	var logos = [];

	// Choosing a storage, or deciding later, accepts the Terms of Use where
	// the notice shows
	var notice = editorUi.createTermsNotice();

	function accept(mode)
	{
		if (notice != null)
		{
			editorUi.acceptTerms((mode == App.MODE_GOOGLE) ? editorUi.drive : null);
		}
	}
	
	function addLogo(img, title, mode, clientName, labels, clientFn)
	{
		totalBtns++;
		
		if (++count > rowLimit)
		{
			mxUtils.br(container);
			count = 1;
		}
		
		var button = document.createElement('a');
		button.style.overflow = 'hidden';
		button.style.display = 'inline-block';
		button.className = 'geBaseButton';
		button.style.boxSizing = 'border-box';
		button.style.fontSize = '11px';
		button.style.position = 'relative';
		button.style.margin = '4px';
		button.style.marginTop = '8px';
		button.style.marginBottom = '0px';
		button.style.padding = '8px 10px 8px 10px';
		button.style.width = '88px';
		button.style.height = '100px';
		button.style.whiteSpace = 'nowrap';
		button.setAttribute('title', title);
		Editor.initKeyboardButton(button);

		var label = document.createElement('div');
		label.style.textOverflow = 'ellipsis';
		label.style.overflow = 'hidden';
		label.style.position = 'absolute';
		label.style.bottom = '8px';
		label.style.left = '0px';
		label.style.right = '0px';
		mxUtils.write(label, title);
		button.appendChild(label);
		
		if (img != null)
		{
			// The name of the storage is next to the logo
			var logo = document.createElement('img');
			logo.setAttribute('src', img);
			logo.setAttribute('alt', '');
			logo.setAttribute('border', '0');
			logo.setAttribute('align', 'absmiddle');
			logo.style.width = '60px';
			logo.style.height = '60px';
			logo.style.paddingBottom = '6px';

			button.appendChild(logo);
		}
		else
		{
			label.style.paddingTop = '5px';
			label.style.whiteSpace = 'normal';
			
			// Handles special case
			if (mxClient.IS_IOS)
			{
				button.style.padding = '0px 10px 20px 10px';
				button.style.top = '6px';
			}
			else if (mxClient.IS_FF)
			{
				label.style.paddingTop = '0px';
				label.style.marginTop = '-2px';
			}
		}
		
		if (labels != null)
		{
			for (var i = 0; i < labels.length; i++)
			{
				mxUtils.br(label);
				mxUtils.write(label, labels[i]);
			}
		}
		
		function initButton()
		{
			mxEvent.addListener(button, 'click', function()
			{
				accept(mode);
			});

			mxEvent.addListener(button, 'click', (clientFn != null) ? clientFn : function()
			{
				if (mode == App.MODE_GOOGLE && editorUi.spinner.spin(document.body, mxResources.get('authorizing')))
				{
					// Tries immediate authentication
					editorUi.drive.checkToken(mxUtils.bind(this, function()
					{
						editorUi.spinner.stop();
						editorUi.setMode(mode, true);
						fn();
					}));
				}
				else if (mode == App.MODE_ONEDRIVE && editorUi.spinner.spin(document.body, mxResources.get('authorizing')))
				{
					// Tries immediate authentication
					editorUi.oneDrive.checkToken(mxUtils.bind(this, function()
					{
						editorUi.spinner.stop();
						editorUi.setMode(mode, true);
						fn();
					}), function(err)
					{
						editorUi.spinner.stop();
						editorUi.handleError(err);
					});
				}
				else
				{
					editorUi.setMode(mode, true);
					fn();
				}
			});
		};
		
		// Supports lazy loading
		if (clientName != null && editorUi[clientName] == null)
		{
			// Disabled for the keyboard and screen readers until it can be used
			logo.style.visibility = 'hidden';
			mxUtils.setOpacity(label, 10);
			button.setAttribute('disabled', 'disabled');
			var size = 12;
			
			var spinner = new Spinner({
				lines: 12, // The number of lines to draw
				length: size, // The length of each line
				width: 5, // The line thickness
				radius: 10, // The radius of the inner circle
				rotate: 0, // The rotation offset
				color: 'light-dark(#000000, #C0C0C0)',
				speed: 1.5, // Rounds per second
				trail: 60, // Afterglow percentage
				shadow: false, // Whether to render a shadow
				hwaccel: false, // Whether to use hardware acceleration
				top: '40%',
				zIndex: 2e9 // The z-index (defaults to 2000000000)
			});
			spinner.spin(button);
			spinner.el.setAttribute('aria-label', mxResources.get('loading'));
			
			// Timeout after 30 secs
			var timeout = window.setTimeout(function()
			{
				if (editorUi[clientName] == null)
				{
					spinner.stop();
					button.style.display = 'none';
				}
			}, 30000);
			
			editorUi.addListener('clientLoaded', mxUtils.bind(this, function(sender, evt)
			{
				if (editorUi[clientName] != null && evt.getProperty('client') == editorUi[clientName])
				{
					window.clearTimeout(timeout);
					mxUtils.setOpacity(label, 100);
					logo.style.visibility = '';
					button.removeAttribute('disabled');
					spinner.stop();
					initButton();
					
					if (clientName == 'drive' && p3.parentNode != null)
					{
						p3.parentNode.removeChild(p3);
					}
				}
			}));
		}
		else
		{
			initButton();
		}

		container.appendChild(button);
		logos.push({mode: mode, title: title, button: button});
	};

	// Long titles wrap (eg. German) instead of overflowing the dialog
	var hd = document.createElement('p');
	hd.className = 'geSecondaryText';
	hd.style.cssText = 'font-size:22px;padding:4px 0 16px 0;margin:0;white-space:normal;';
	mxUtils.write(hd, mxResources.get('saveDiagramsTo') + ':');
	div.appendChild(hd);
	
	var addButtons = function()
	{
		count = 0;
		
		if (typeof window.DriveClient === 'function')
		{
			addLogo(IMAGE_PATH + '/google-drive-logo.svg', mxResources.get('googleDrive'), App.MODE_GOOGLE, 'drive');
		}

		if (editorUi.m365 != null)
		{
			addLogo(IMAGE_PATH + '/onedrive-logo.svg', mxResources.get('m365'), App.MODE_M365, 'm365');
		}

		if (urlParams['noDevice'] != '1')
		{
			addLogo(IMAGE_PATH + '/osa_drive-harddisk.png', mxResources.get('device'), App.MODE_DEVICE);
		}

		if (isLocalStorage && (urlParams['browser'] == '1' || urlParams['offline'] == '1'))
		{
			addLogo(IMAGE_PATH + '/osa_database.png', mxResources.get('browser'), App.MODE_BROWSER);
		}

		if (typeof window.OneDriveClient === 'function')
		{
			addLogo(IMAGE_PATH + '/onedrive-logo.svg', mxResources.get('oneDrive'), App.MODE_ONEDRIVE, 'oneDrive');
		}

		if (editorUi.gitHub != null)
		{
			addLogo(IMAGE_PATH + '/github-logo.svg', mxResources.get('github'), App.MODE_GITHUB, 'gitHub');
		}
	};
	
	div.appendChild(buttons);
	addButtons();

	if (notice != null)
	{
		notice.style.margin = '12px 8px 0 8px';
		div.appendChild(notice);
	}

	var later = document.createElement('span');
	later.className = 'geSecondaryText';
	later.style.position = 'absolute';
	later.style.cursor = 'pointer';
	later.style.bottom = '27px';
	later.style.userSelect = 'none';
	later.style.textAlign = 'center';
	later.style.left = '50%';
	mxUtils.setPrefixedStyle(later.style, 'transform', 'translate(-50%,0)');
	mxUtils.write(later, mxResources.get('decideLater'));
	Editor.initKeyboardButton(later);
	div.appendChild(later);

	// Below the notice, which the dialog's height follows (App.showSplash)
	if (notice != null)
	{
		later.style.position = '';
		later.style.display = 'inline-block';
		later.style.marginTop = '14px';
		mxUtils.setPrefixedStyle(later.style, 'transform', '');
	}

	mxEvent.addListener(later, 'click', function()
	{
		accept(null);
		editorUi.hideDialog();
		var prev = Editor.useLocalStorage;
		editorUi.createFile(editorUi.defaultFilename,
			null, null, null, null, null, null, true);
		Editor.useLocalStorage = prev;
	});
	
	// Checks if Google Drive is missing after a 5 sec delay
	if (mxClient.IS_SVG && isLocalStorage && urlParams['gapi'] != '0' &&
		(document.documentMode == null || document.documentMode >= 10))
	{
		window.setTimeout(function()
		{
			if (editorUi.drive == null)
			{
				// To check for Disconnect plugin in chrome use mxClient.IS_GC and check for URL:
				// chrome-extension://jeoacafpbcihiomhlakheieifhpjdfeo/scripts/vendor/jquery/jquery-2.0.3.min.map
				p3.style.padding = '7px';
				p3.style.fontSize = '9pt';
				p3.style.marginTop = '-14px';
				p3.innerHTML = '<a style="background-color:light-dark(var(--border-color), var(--dark-border-color));' +
					'padding:6px;color:light-dark(var(--strong-text-color), var(--dark-strong-text-color));' +
					'text-decoration:none;" ' +
					'href="https://www.drawio.com/doc/faq/google-drive-connection-problems" target="_blank">' +
					'<img border="0" src="' + mxGraph.prototype.warningImage.src + '" align="absmiddle" ' +
					'style="margin-top:-4px"> ' + mxResources.get('googleDriveMissingClickHere') + '</a>';
				div.appendChild(p3);

				// The dialog's height follows its content with the notice
				if (notice != null && div.parentNode != null && div.parentNode.className == 'geDialog')
				{
					p3.style.marginTop = '14px';
					div.parentNode.style.height = Dialog.getFrameHeight(div.parentNode, div.scrollHeight) + 'px';
				}
			}
		}, 5000);
	}
	
	// The parts of the dialog for layouts that rearrange them (the start
	// screen of Fusion and Simple, see StartScreen.js)
	this.controls = {title: hd, buttons: buttons, logos: logos, later: later, missing: p3};
	this.notice = notice;
	this.container = div;

	// The start screen of Fusion in the Classic skin (StartScreen.js)
	if (typeof editorUi.installStartScreen === 'function')
	{
		editorUi.installStartScreen(this, 'storage');
	}
};

/**
 * Constructs a dialog for creating new files from templates.
 */
var SplashDialog = function(editorUi)
{
	var div = document.createElement('div');
	div.style.textAlign = 'center';

	// The parts of the dialog for layouts that rearrange them (the start
	// screen of Fusion and Simple, see StartScreen.js)
	var controls = {};
	
	if (mxClient.IS_CHROMEAPP || EditorUi.isElectronApp)
	{
		var elt = editorUi.addLanguageMenu(div, false, '28px');
		
		if (elt != null)
		{
			elt.style.bottom = '24px';
		}

		controls.language = elt;
	}
	
	// The name of the storage is next to the logo
	var logo = document.createElement('img');
	logo.setAttribute('alt', '');
	logo.setAttribute('border', '0');
	logo.setAttribute('align', 'absmiddle');
	logo.style.width = '32px';
	logo.style.height = '32px';
	logo.style.marginRight = '8px';
	logo.style.marginTop = '-4px';
	
	var buttons = document.createElement('div');
	buttons.style.margin = '8px 0px 0px 0px';
	buttons.style.padding = '18px 0px 24px 0px';
	
	var storage = (editorUi.mode != null) ? App.storages[editorUi.mode] : null;

	if (storage == null || editorUi.mode == App.MODE_DEVICE)
	{
		storage = App.storages[App.MODE_DEVICE];
		buttons.style.paddingBottom = '10px';
		buttons.style.paddingTop = '30px';
	}

	logo.src = IMAGE_PATH + '/' + storage.logo;
	var service = mxResources.get(storage.title);

	var btn = document.createElement('button');
	btn.className = 'geBigButton';
	btn.style.marginBottom = '8px';
	btn.style.fontSize = '18px';
	btn.style.padding = '10px';
	btn.style.width = '340px';
	
	if (!mxClient.IS_CHROMEAPP && !EditorUi.isElectronApp)
	{
		buttons.style.borderStyle = 'solid';
		buttons.style.borderWidth = '1px 0px 1px 0px';
	
		var table = document.createElement('table');
		var tbody = document.createElement('tbody');
		var row = document.createElement('tr');
		var left = document.createElement('td');
		var right = document.createElement('td');
		table.setAttribute('align', 'center');
		left.appendChild(logo);
		
		var title = document.createElement('div');
		title.className = 'geSecondaryText';
		title.style.fontSize = '22px';
		title.style.paddingBottom = '6px';
		mxUtils.write(title, service);
		
		right.style.textAlign = 'left';
		right.appendChild(title);
		
		row.appendChild(left);
		row.appendChild(right);
		tbody.appendChild(row);
		table.appendChild(tbody);
		div.appendChild(table);
	
		var change = document.createElement('span');
		change.className = 'geSecondaryText';
		change.style.cssText = 'position:absolute;cursor:pointer;bottom:27px;userSelect:none;text-align:center;left:50%;';
		mxUtils.setPrefixedStyle(change.style, 'transform', 'translate(-50%,0)');
		mxUtils.write(change, mxResources.get('changeStorage'));
		Editor.initKeyboardButton(change);

		mxEvent.addListener(change, 'click', function()
		{
			editorUi.hideDialog(false);
			editorUi.setMode(null);
			editorUi.clearMode();
			editorUi.showSplash(true);
		});
		
		div.appendChild(change);
		controls.title = table;
		controls.change = change;
	}
	else
	{
		buttons.style.padding = '42px 0px 10px 0px';
		btn.style.marginBottom = '12px';
	}

	mxUtils.write(btn, mxResources.get('createNewDiagram'));
	
	mxEvent.addListener(btn, 'click', function()
	{
		editorUi.hideDialog();
		editorUi.actions.get('new').funct();
	});
	
	buttons.appendChild(btn);
	controls.create = btn;
	mxUtils.br(buttons);
	
	var btn = document.createElement('button');
	btn.className = 'geBigButton';
	btn.style.marginBottom = '22px';
	btn.style.fontSize = '18px';
	btn.style.padding = '10px';
	btn.style.width = '340px';
	
	mxUtils.write(btn, mxResources.get('openExistingDiagram'));
	
	mxEvent.addListener(btn, 'click', function()
	{
		editorUi.actions.get('open').funct();
	});
	
	buttons.appendChild(btn);
	controls.open = btn;

	if (!mxClient.IS_CHROMEAPP && !EditorUi.isElectronApp)
	{
		function addLogout(logout)
		{
			btn.style.marginBottom = '24px';
			
			var link = document.createElement('a');
			link.className = 'geSecondaryText';
			link.style.display = 'inline-block';
			link.style.cursor = 'pointer';
			link.style.marginTop = '6px';
			mxUtils.write(link, mxResources.get('signOut'));
			Editor.initKeyboardButton(link);

			// Makes room after last big buttons
			btn.style.marginBottom = '16px';
			buttons.style.paddingBottom = '18px';
			
			mxEvent.addListener(link, 'click', function()
			{
				editorUi.confirm(mxResources.get('areYouSure'), function()
				{
					logout();
				});
			});
			
			buttons.appendChild(link);
			controls.logout = link;
		};
				
		if (editorUi.mode == App.MODE_GOOGLE && editorUi.drive != null)
		{
			var driveUsers = editorUi.drive.getUsersList();
		
			if (driveUsers.length > 0)
			{
				var title = document.createElement('span');
				title.style.marginTop = '6px';
				mxUtils.write(title, mxResources.get('changeUser') + ':');
	
				// Makes room after last big buttons
				btn.style.marginBottom = '16px';
				buttons.style.paddingBottom = '18px';
				buttons.appendChild(title);
				
				var usersSelect = document.createElement('select');
				usersSelect.setAttribute('aria-label', mxResources.get('changeUser'));
				usersSelect.style.marginLeft = '4px';
				usersSelect.style.width = '140px';
				
				for (var i = 0; i < driveUsers.length; i++)
				{
					var option = document.createElement('option');
					mxUtils.write(option, driveUsers[i].displayName);
					option.value = i;
					usersSelect.appendChild(option);
					//More info (email) about the user in a disabled option
					option = document.createElement('option');
					option.innerHTML = '&nbsp;&nbsp;&nbsp;';
					mxUtils.write(option, '<' + driveUsers[i].email + '>');
					option.setAttribute('disabled', 'disabled');
					usersSelect.appendChild(option);
				}
				
				//Add account option
				var option = document.createElement('option');
				mxUtils.write(option, mxResources.get('addAccount'));
				option.value = driveUsers.length;
				usersSelect.appendChild(option);
				
				mxEvent.addListener(usersSelect, 'change', function()
				{
					var userIndex = usersSelect.value;
					var existingAccount = driveUsers.length != userIndex;
					
					if (existingAccount)
					{
						editorUi.drive.setUser(driveUsers[userIndex]);
					}
					
					editorUi.drive.authorize(existingAccount, function()
					{
						editorUi.setMode(App.MODE_GOOGLE);
						editorUi.hideDialog();
						editorUi.showSplash();
					}, function(resp)
					{
						editorUi.handleError(resp, null, function()
						{
							editorUi.hideDialog();
							editorUi.showSplash();
						});
					}, true);
				});
				
				buttons.appendChild(usersSelect);
				controls.users = usersSelect;
				controls.usersTitle = title;
			}
			else
			{
				addLogout(function()
				{
					editorUi.drive.logout();
				});
			}
		}
		else if (editorUi.mode == App.MODE_ONEDRIVE && editorUi.oneDrive != null && !editorUi.oneDrive.noLogout)
		{
			addLogout(function()
			{
				editorUi.oneDrive.logout();
			});
		}
		else if (editorUi.mode == App.MODE_GITHUB && editorUi.gitHub != null)
		{
			addLogout(function()
			{
				editorUi.gitHub.logout();
				editorUi.openLink('https://www.github.com/logout');
			});
		}
		else if (editorUi.mode == App.MODE_GITLAB && editorUi.gitLab != null)
		{
			addLogout(function()
			{
				editorUi.gitLab.logout();

				// Must use POST request to sign out of GitLab
				// see https://gitlab.com/gitlab-org/gitlab/-/issues/202291
				var form = document.createElement('form');
				form.setAttribute('method', 'post');
				form.setAttribute('action', DRAWIO_GITLAB_URL + '/users/sign_out');
				form.setAttribute('target', '_blank');

				document.body.appendChild(form);
				form.submit();
				form.parentNode.removeChild(form);
			});
		}
		else if (editorUi.mode == App.MODE_TRELLO && editorUi.trello != null)
		{
			if (editorUi.trello.isAuthorized())
			{
				addLogout(function()
				{
					editorUi.trello.logout();
				});
			}
		}
	}

	div.appendChild(buttons);
	controls.storage = storage;
	controls.buttons = buttons;
	this.controls = controls;
	this.container = div;

	// The start screen of Fusion in the Classic skin (StartScreen.js)
	if (typeof editorUi.installStartScreen === 'function')
	{
		editorUi.installStartScreen(this, 'splash');
	}
};

/**
 * Constructs a new embed dialog
 */
var EmbedDialog = function(editorUi, result, timeout, ignoreSize, previewFn, title, tweet, previewTitle, filename, hideExport)
{
	tweet = (tweet != null) ? tweet : 'Check out the diagram I made using @drawio';
	var div = document.createElement('div');
	div.style.height = '100%';
	div.style.display = 'flex';
	div.style.flexDirection = 'column';
	var maxSize = EmbedDialog.maxSize;

	// Checks if result is a link
	var validUrl = /^https?:\/\//.test(result) || /^mailto:\/\//.test(result);

	var header = document.createElement('div');
	header.style.flexShrink = '0';
	header.style.position = 'relative';

	if (title != null)
	{
		mxUtils.write(header, title);
	}
	else
	{
		mxUtils.write(header, mxResources.get((result.length < maxSize) ?
			((validUrl) ? 'link' : 'mainEmbedNotice') : 'preview') + ':');
	}

	var size = document.createElement('span');
	size.className = 'geDialogHint';
	size.style.cssFloat = 'right';
	mxUtils.write(size, editorUi.formatFileSize(result.length));
	header.appendChild(size);

	div.appendChild(header);

	// Using DIV for faster rendering
	var text = document.createElement('textarea');
	text.setAttribute('autocomplete', 'off');
	text.setAttribute('autocorrect', 'off');
	text.setAttribute('autocapitalize', 'off');
	text.setAttribute('spellcheck', 'false');
	text.style.fontFamily = 'monospace';
	text.style.wordBreak = 'break-all';
	text.style.marginTop = '10px';
	text.style.resize = 'none';
	text.style.flex = '1';
	text.style.width = '100%';
	text.style.boxSizing = 'border-box';
	text.value = mxResources.get('updatingDocument');
	div.appendChild(text);

	// A link that the address bar can cut says so under the text and offers
	// the ways that keep the diagram (EmbedDialog.maxLinkLength)
	var warning = (validUrl && result.length > EmbedDialog.maxLinkLength) ?
		EmbedDialog.createLongLinkWarning(editorUi, result.length) : null;

	if (warning != null)
	{
		text.setAttribute('aria-describedby', warning.text.getAttribute('id'));
		div.appendChild(warning.container);
	}

	this.init = function()
	{
		window.setTimeout(function()
		{
			if (result.length < maxSize)
			{
				text.value = result;
				text.focus();
					
				if (mxClient.IS_GC || mxClient.IS_FF || document.documentMode >= 5)
				{
					text.select();
				}
				else
				{
					document.execCommand('selectAll', false, null);
				}
			}
			else
			{
				text.setAttribute('readonly', 'true');
				text.value = mxResources.get('tooLargeUseDownload');
			}
		}, 0);
	};
	
	var buttons = document.createElement('div');
	buttons.style.flexShrink = '0';
	buttons.style.textAlign = 'right';
	buttons.style.paddingTop = '14px';
	buttons.style.whiteSpace = 'nowrap';
	
	var previewBtn = null;

	// A link that is longer than Chrome opens has no button that opens it,
	// which was the primary button of a link of this length, as the warning
	// says that it does not open (Codex's review of #1686)
	if (EmbedDialog.showPreviewOption && !mxIsElectron &&
		!navigator.standalone && validUrl && (previewFn != null ||
		result.length <= EmbedDialog.maxOpenLength))
	{
		previewBtn = mxUtils.button((previewTitle != null) ? previewTitle :
			mxResources.get((result.length < maxSize) ? 'preview' : 'openInNewWindow'), function()
		{
			var value = (result.length < maxSize) ? text.value : result;
			
			if (previewFn != null)
			{
				previewFn(value);
			}
			else
			{
				if (validUrl)
				{
					try
					{
						var win = editorUi.openLink(value);
						
						if (win != null && (timeout == null || timeout > 0))
						{
							window.setTimeout(mxUtils.bind(this, function()
							{
								try
								{
									if (win != null && win.location.href != null &&
										win.location.href.substring(0, 8) != value.substring(0, 8))
									{
										win.close();
										editorUi.handleError({message: mxResources.get('drawingTooLarge')});
									}
								}
								catch (e)
								{
									// ignore
								}
							}), timeout || 500);
						}
					}
					catch (e)
					{
						editorUi.handleError({message: e.message || mxResources.get('drawingTooLarge')});
					}
				}
				else
				{
					var wnd = window.open();
					var doc = (wnd != null) ? wnd.document : null;
					
					if (doc != null)
					{
						doc.writeln('<html><head><title>' +
							mxUtils.htmlEntities(mxResources.get('preview')) +
							'</title><meta charset="utf-8"></head><body>' +
							(result.substring(0, 7) == '<iframe' ? result :
								mxUtils.htmlEntities(result)) + '</body></html>');
						doc.close();
					}
					else
					{
						editorUi.handleError({message: mxResources.get('errorUpdatingPreview')});
					}
				}
			}
		});
		
		previewBtn.className = 'geBtn';
		buttons.appendChild(previewBtn);
	}
	
	if (!hideExport)
	{
		var downloadBtn = mxUtils.button(mxResources.get('export'), function()
		{
			editorUi.hideDialog();
			editorUi.saveData((filename != null) ? filename : 'embed.txt',
				'txt', result, 'text/plain');
		});

		downloadBtn.className = 'geBtn';
		buttons.appendChild(downloadBtn);
	}

	if (!editorUi.isOffline() && result.length < maxSize)
	{
		var emailBtn = mxUtils.button('', function()
		{
			try
			{
				var url = 'mailto:?subject=' +
					encodeURIComponent(filename || editorUi.defaultFilename) + '&body=' +
					encodeURIComponent(text.value);

				editorUi.openLink(url);
			}
			catch (e)
			{
				editorUi.handleError({message: e.message || mxResources.get('drawingTooLarge')});
			}
		});
		
		var img = document.createElement('img');
		img.className = 'geAdaptiveAsset';
		img.setAttribute('src', Editor.mailImage);
		img.setAttribute('width', '18');
		img.setAttribute('height', '18');
		img.setAttribute('border', '0');
		img.style.marginBottom = '5px'

		emailBtn.appendChild(img);
		emailBtn.setAttribute('title', mxResources.get('email', null, 'Email'));
		emailBtn.style.verticalAlign = 'bottom';
		emailBtn.style.paddingTop = '4px';
		emailBtn.style.minWidth = '46px'
		emailBtn.className = 'geBtn';
		buttons.appendChild(emailBtn);
	}

	var closeBtn = mxUtils.button(mxResources.get('close'), function()
	{
		editorUi.hideDialog();
	});

	closeBtn.className = 'geBtn';

	if (editorUi.editor.cancelFirst)
	{
		buttons.appendChild(closeBtn);
	}

	var copyBtn = mxUtils.button(mxResources.get('copy'), function()
	{
		text.focus();
		
		if (mxClient.IS_GC || mxClient.IS_FF || document.documentMode >= 5)
		{
			text.select();
		}
		else
		{
			document.execCommand('selectAll', false, null);
		}
		
		document.execCommand('copy');
		editorUi.alert(mxResources.get('copiedToClipboard'));
	});

	if (result.length < maxSize)
	{
		// Does not work in Safari and shows annoying dialog for IE11-
		if (!mxClient.IS_SF && document.documentMode == null)
		{
			buttons.appendChild(copyBtn);
			copyBtn.className = 'geBtn gePrimaryBtn';
		}
		else
		{
			closeBtn.className = 'geBtn gePrimaryBtn';
		}
	}
	else if (previewBtn != null)
	{
		buttons.appendChild(previewBtn);
		previewBtn.className = 'geBtn gePrimaryBtn';
	}

	if (!editorUi.editor.cancelFirst)
	{
		buttons.appendChild(closeBtn);
	}

	div.appendChild(buttons);

	// The parts of the dialog for layouts that rearrange them (the Form and
	// Code templates of Simple Modern, see SimpleMoreForms.js)
	this.controls = {header: header, size: size, text: text, buttons: buttons,
		preview: previewBtn, download: downloadBtn, email: emailBtn, close: closeBtn,
		copy: (copyBtn.parentNode == buttons) ? copyBtn : null, validUrl: validUrl,
		title: title, tooLarge: result.length >= maxSize, warning: warning};
	this.container = div;

	// The layout of the templates (EmbedLayout.js)
	if (typeof this.installLayout === 'function')
	{
		this.installLayout(editorUi, filename);
	}
};

/**
 * Add embed dialog option.
 */
EmbedDialog.showPreviewOption = true;

/**
 * Maximum size for contents to be displayed in the dialog.
 */
EmbedDialog.maxSize = 500000;

/**
 * Number of characters of a link above which the dialog warns that it can be
 * cut: the address bar of Chrome keeps 32 KiB of a URL (kMaxURLDisplayChars
 * of Chromium), so a longer link that is pasted or edited there opens only
 * its start (for a copy of the diagram an error "Premature end of data" on
 * line 1), while a click opens all of it (Chrome takes 2 MB). Many mail and
 * chat apps cut long links too.
 */
EmbedDialog.maxLinkLength = 32768;

/**
 * Number of characters of a link above which Chrome does not open it at all,
 * also with a click (2 MiB, kMaxURLChars of Chromium): the warning says so
 * instead of that a click opens it (linkTooLongToOpen, Codex 3 of #1660).
 */
EmbedDialog.maxOpenLength = 2097152;

/**
 * Returns the warning of the dialog for a link of the given length
 * ({container, text, row, buttons}): the text (linkTooLong, linkTooLongToOpen
 * above maxOpenLength) and the ways that keep the diagram as buttons that
 * close the dialog: Publish... for a file in a storage, which has a link of
 * its own (Publish › Link links to it), and
 * Export as HTML.... The layouts of the result (createEmbedResultLayout)
 * move it with its skin.
 */
EmbedDialog.createLongLinkWarning = function(editorUi, length)
{
	var container = document.createElement('div');
	container.className = 'geEmbedLongLink';
	container.style.flexShrink = '0';
	container.style.marginTop = '8px';
	container.style.whiteSpace = 'normal';

	var text = document.createElement('div');
	text.className = 'geDialogFieldError';
	text.setAttribute('id', 'geEmbedLongLink-' + Editor.guid(8));
	text.style.marginTop = '0px';

	// The numbers with the separators of the language of the resources
	var format = function(value)
	{
		return (typeof PreviewDialog !== 'undefined') ?
			PreviewDialog.formatNumber(value) : String(value);
	};

	// A link that is longer than Chrome opens does not open with a click either
	var unopened = length > EmbedDialog.maxOpenLength;
	mxUtils.write(text, mxResources.get((unopened) ? 'linkTooLongToOpen' : 'linkTooLong',
		[format(length), format((unopened) ? EmbedDialog.maxOpenLength : EmbedDialog.maxLinkLength)]));
	container.appendChild(text);

	var row = document.createElement('div');
	row.style.marginTop = '4px';
	var buttons = [];

	function addAction(name, label)
	{
		var action = editorUi.actions.get(name);

		// Not where the app hides the action (Publish offline)
		if (action != null && action.isEnabled() && action.visible)
		{
			var btn = mxUtils.button(label, function()
			{
				editorUi.hideDialog();
				action.funct();
			});

			btn.className = 'geBtn';
			btn.style.marginLeft = '0px';
			btn.style.marginRight = '8px';
			row.appendChild(btn);
			buttons.push(btn);
		}
	};

	// Publish › Link links to a file with a link of its own in a storage (it
	// chooses Authorization required for it, see showPublishLinkDialog). Not
	// for a temporary file, which has no mode: the hash of a file of a #R link
	// is the data of that link, which the edits do not change (App.loadFile),
	// so Publish would share the diagram of before (Claude's review of #1660),
	// and the hash of a file of a #U link opens the original. Not for a file
	// on the device or in the browser either, where Publish › Link makes a
	// copy, which is just as long.
	var file = editorUi.getCurrentFile();
	var mode = (file != null) ? file.getMode() : null;
	var hash = (file != null) ? file.getHash() : null;

	if (mode != null && mode != App.MODE_DEVICE && mode != App.MODE_BROWSER &&
		hash != null && hash != '' && hash.charAt(0) != 'R')
	{
		addAction('publishLink', mxResources.get('publish') + '...');
	}

	addAction('exportHtml', mxResources.get('exportAsHtml') + '...');

	if (buttons.length > 0)
	{
		container.appendChild(row);
	}

	return {container: container, text: text, row: row, buttons: buttons};
};

/**
 * Constructs a new background dialog. The optional gradient of the fill color
 * is given as {color, direction} (see Graph.backgroundGradient) and passed to
 * applyFn after the color, with a null color if there is no gradient.
 */
var BackgroundImageDialog = function(editorUi, applyFn, img, color, showColor, gradient)
{
	var div = document.createElement('div');

	var hd = document.createElement('h3');
	mxUtils.write(hd, mxResources.get('background'));
	div.appendChild(hd);

	var isPageLink = img != null && img.originalSrc != null;
	var pageFound = false;

	var urlRadio = document.createElement('input');
	urlRadio.setAttribute('value', 'url');
	urlRadio.setAttribute('type', 'radio');
	urlRadio.setAttribute('name', 'geBackgroundImageDialogOption');

	var pageRadio = document.createElement('input');
	pageRadio.setAttribute('value', 'url');
	pageRadio.setAttribute('type', 'radio');
	pageRadio.setAttribute('name', 'geBackgroundImageDialogOption');

	var urlInput = document.createElement('input');
	urlInput.setAttribute('type', 'text');
	urlInput.style.flex = '1';
	urlInput.style.minWidth = '0';
	urlInput.value = (isPageLink || img == null) ? '' : img.src;

	var pageSelect = document.createElement('select');
	pageSelect.style.flex = '1';
	pageSelect.style.minWidth = '0';
	pageSelect.style.marginLeft = '0';

	var checkUrl = Dialog.checkRadioOnInput(urlInput, urlRadio, pageRadio);
	Dialog.checkRadioOnInput(pageSelect, pageRadio, urlRadio);

	if (editorUi.pages != null)
	{
		for (var i = 0; i < editorUi.pages.length; i++)
		{
			var pageOption = document.createElement('option');
			mxUtils.write(pageOption, editorUi.pages[i].getName() ||
				mxResources.get('pageWithNumber', [i + 1]));
			pageOption.setAttribute('value', 'data:page/id,' +
				editorUi.pages[i].getId());

			if (editorUi.pages[i] == editorUi.currentPage)
			{
				pageOption.setAttribute('disabled', 'disabled');
			}

			if (img != null && img.originalSrc == pageOption.getAttribute('value'))
			{
				pageOption.setAttribute('selected', 'selected');
				pageFound = true;
			}

			pageSelect.appendChild(pageOption);
		}
	}

	if (!isPageLink && (editorUi.pages == null || editorUi.pages.length == 1))
	{
		urlRadio.style.display = 'none';
		pageRadio.style.display = 'none';
		pageSelect.style.display = 'none';
	}

	var notFoundOption = document.createElement('option');
	var resetting = false;
	var ignoreEvt = false;

	var urlChanged = function(evt, done)
	{
		// Skips blur event if called from apply button
		if (!resetting && (evt == null || !ignoreEvt))
		{
			if (pageRadio.checked)
			{
				if (done != null)
				{
					done((notFoundOption.selected) ? null : pageSelect.value);
				}
			}
			else if (urlInput.value != '' && !editorUi.isOffline())
			{
				urlInput.value = mxUtils.trim(urlInput.value);

				editorUi.loadImage(urlInput.value, function(img)
				{
					widthInput.value = img.width;
					heightInput.value = img.height;

					if (done != null)
					{
						done(urlInput.value);
					}
				}, function()
				{
					editorUi.showError(mxResources.get('error'), mxResources.get('fileNotFound'), mxResources.get('ok'));
					widthInput.value = '';
					heightInput.value = '';

					if (done != null)
					{
						done(null);
					}
				});
			}
			else
			{
				widthInput.value = '';
				heightInput.value = '';

				if (done != null)
				{
					done('');
				}
			}
		}
	};

	var openFiles = mxUtils.bind(this, function(files)
	{
		editorUi.importFiles(files, 0, 0, editorUi.maxBackgroundSize, function(data, mimeType, x, y, w, h)
		{
			urlInput.value = data;
			urlChanged();
			checkUrl();
			urlInput.focus();
		}, function()
		{
			// No post processing
		}, function(file)
		{
			// Handles only images
			return file.type.substring(0, 6) == 'image/';
		}, function(queue)
		{
			// Invokes elements of queue in order
			for (var i = 0; i < queue.length; i++)
			{
				queue[i]();
			}
		}, true, editorUi.maxBackgroundBytes, editorUi.maxBackgroundBytes, true);
	});

	this.init = function()
	{
		if (isPageLink)
		{
			pageSelect.focus();
		}
		else
		{
			urlInput.focus();
		}

		// Installs drag and drop handler for local images and links
		if (Graph.fileSupport)
		{
			urlInput.setAttribute('placeholder', mxResources.get('dragImagesHere'));

			editorUi.addDropHandler(div.parentNode, function(evt)
			{
				if (evt.dataTransfer.files.length > 0)
				{
					openFiles(evt.dataTransfer.files);
				}
				else if (mxUtils.indexOf(evt.dataTransfer.types, 'text/uri-list') >= 0)
				{
					var uri = evt.dataTransfer.getData('text/uri-list');

					if ((/\.(gif|jpg|jpeg|tiff|png|svg)$/i).test(uri))
					{
						urlInput.value = decodeURIComponent(uri);
						urlChanged();
					}
				}
			});
		}
	};

	// Image source section
	var srcSection = document.createElement('div');
	srcSection.className = 'geDialogSection';

	// URL row
	var urlRow = document.createElement('div');
	urlRow.className = 'geDialogCheckRow';
	urlRow.appendChild(urlRadio);
	urlRow.appendChild(urlInput);
	srcSection.appendChild(urlRow);

	// Width + Height inline fields
	var dimRow = document.createElement('div');
	dimRow.className = 'geDialogInlineFields';
	dimRow.style.marginTop = '6px';
	dimRow.style.paddingLeft = '24px';

	var wField = document.createElement('div');
	wField.className = 'geDialogInlineField';

	var wLabel = document.createElement('label');
	mxUtils.write(wLabel, mxResources.get('width'));
	wField.appendChild(wLabel);

	var widthInput = document.createElement('input');
	widthInput.setAttribute('type', 'text');
	widthInput.value = (img != null && !isPageLink) ? img.width : '';
	wField.appendChild(widthInput);
	dimRow.appendChild(wField);

	var hField = document.createElement('div');
	hField.className = 'geDialogInlineField';

	var hLabel = document.createElement('label');
	mxUtils.write(hLabel, mxResources.get('height'));
	hField.appendChild(hLabel);

	var heightInput = document.createElement('input');
	heightInput.setAttribute('type', 'text');
	heightInput.value = (img != null && !isPageLink) ? img.height : '';
	hField.appendChild(heightInput);
	dimRow.appendChild(hField);

	srcSection.appendChild(dimRow);

	mxEvent.addListener(urlInput, 'change', urlChanged);

	ImageDialog.filePicked = function(data)
	{
		if (data.action == google.picker.Action.PICKED)
		{
			if (data.docs[0].thumbnails != null)
			{
				var thumb = data.docs[0].thumbnails[data.docs[0].thumbnails.length - 1];

				if (thumb != null)
				{
					urlInput.value = thumb.url;
					urlChanged();
				}
			}
		}

		urlInput.focus();
	};

	// Page row
	var pageRow = document.createElement('div');
	pageRow.className = 'geDialogCheckRow';
	pageRow.style.marginTop = '6px';
	pageRow.appendChild(pageRadio);
	pageRow.appendChild(pageSelect);
	srcSection.appendChild(pageRow);

	div.appendChild(srcSection);

	if (isPageLink)
	{
		pageRadio.setAttribute('checked', 'checked');
		pageRadio.checked = true;
	}
	else
	{
		urlRadio.setAttribute('checked', 'checked');
		urlRadio.checked = true;
	}

	if (!pageFound && pageRadio.checked)
	{
		mxUtils.write(notFoundOption, mxResources.get('pageNotFound'));
		notFoundOption.setAttribute('disabled', 'disabled');
		notFoundOption.setAttribute('selected', 'selected');
		notFoundOption.setAttribute('value', 'pageNotFound');
		pageSelect.appendChild(notFoundOption);

		mxEvent.addListener(pageSelect, 'change', function()
		{
			if (notFoundOption.parentNode != null && !notFoundOption.selected)
			{
				notFoundOption.parentNode.removeChild(notFoundOption);
			}
		});
	}

	// Options section (fill color)
	var optSection = document.createElement('div');
	optSection.className = 'geDialogSection';
	optSection.style.display = (showColor) ? '' : 'none';

	var bgRow = document.createElement('div');
	bgRow.className = 'geDialogCheckRow';
	bgRow.style.cursor = 'default';

	var cb = document.createElement('input');
	cb.setAttribute('type', 'checkbox');
	cb.defaultChecked = color != mxConstants.NONE && color != null;
	cb.checked = cb.defaultChecked;
	bgRow.appendChild(cb);

	var cbLabel = document.createElement('label');
	mxUtils.write(cbLabel, mxResources.get('fillColor'));
	bgRow.appendChild(cbLabel);

	var backgroundButton = document.createElement('button');
	backgroundButton.style.width = '36px';
	backgroundButton.style.height = '18px';
	backgroundButton.style.cursor = 'pointer';
	backgroundButton.style.marginLeft = '10px';
	backgroundButton.style.backgroundPosition = 'center center';
	backgroundButton.style.backgroundRepeat = 'no-repeat';
	backgroundButton.className = 'geColorBtn';

	var newBackgroundColor = color;

	function updateColorButton(button, value)
	{
		var cssColor = mxUtils.getLightDarkColor(value);

		if (mxUtils.isLightDarkColor(value) && cssColor.light != cssColor.dark)
		{
			button.style.background = 'linear-gradient(to right bottom, ' +
				cssColor.cssText + ' 50%, ' + mxUtils.invertLightDarkColor(cssColor).
				cssText + ' 50.3%)';
		}
		else
		{
			button.style.background = '';
			button.style.backgroundColor = cssColor.cssText;
		}
	};

	function updateBackgroundColor()
	{
		if (newBackgroundColor == null || newBackgroundColor == mxConstants.NONE)
		{
			backgroundButton.style.display = 'none';
			cb.checked = false;
		}
		else
		{
			updateColorButton(backgroundButton, newBackgroundColor);
			backgroundButton.style.display = '';
			cb.checked = true;
		}

		updateGradient();
	};

	mxEvent.addListener(bgRow, 'click', function(evt)
	{
		if (mxEvent.getSource(evt) != cb)
		{
			cb.checked = !cb.checked;
		}

		if (cb.checked)
		{
			newBackgroundColor = editorUi.editor.graph.defaultPageBackgroundColor;
		}
		else
		{
			newBackgroundColor = null;
		}

		updateBackgroundColor();
	});

	mxEvent.addListener(backgroundButton, 'click', function(evt)
	{
		editorUi.pickColor(newBackgroundColor || 'none', function(color)
		{
			newBackgroundColor = color;
			updateBackgroundColor();
		});

		mxEvent.consume(evt);
	});

	bgRow.appendChild(backgroundButton);
	optSection.appendChild(bgRow);

	// Gradient of the fill color, which is disabled and removed without a fill
	// color (see Graph.backgroundGradient)
	var newGradientColor = (gradient != null) ? gradient.color : null;
	var gradientRow = document.createElement('div');
	gradientRow.className = 'geDialogCheckRow';
	gradientRow.style.cursor = 'default';

	var gradientCb = document.createElement('input');
	gradientCb.setAttribute('type', 'checkbox');
	gradientRow.appendChild(gradientCb);

	var gradientLabel = document.createElement('label');
	mxUtils.write(gradientLabel, mxResources.get('gradient'));
	gradientRow.appendChild(gradientLabel);

	// Same look as the button of the fill color
	var gradientButton = backgroundButton.cloneNode(false);
	gradientButton.setAttribute('title', mxResources.get('gradientColor'));
	gradientRow.appendChild(gradientButton);

	var gradientSelect = document.createElement('select');
	gradientSelect.setAttribute('title', mxResources.get('direction'));
	gradientSelect.style.flex = '0 1 auto';

	for (var i = 0; i < Graph.backgroundGradientDirections.length; i++)
	{
		var option = document.createElement('option');
		option.setAttribute('value', Graph.backgroundGradientDirections[i]);
		mxUtils.write(option, mxResources.get(Graph.backgroundGradientDirections[i]));
		gradientSelect.appendChild(option);
	}

	gradientSelect.value = (gradient != null && gradient.direction != null) ?
		gradient.direction : mxConstants.DIRECTION_SOUTH;
	gradientRow.appendChild(gradientSelect);

	function updateGradient()
	{
		if (!cb.checked)
		{
			newGradientColor = null;
		}

		gradientCb.disabled = !cb.checked;
		gradientRow.style.opacity = (cb.checked) ? '' : '0.5';

		if (newGradientColor == null)
		{
			gradientButton.style.display = 'none';
			gradientSelect.style.display = 'none';
			gradientCb.checked = false;
		}
		else
		{
			updateColorButton(gradientButton, newGradientColor);
			gradientButton.style.display = '';
			gradientSelect.style.display = '';
			gradientCb.checked = true;
		}
	};

	// Listens to the checkbox and label only so that the select and the
	// color button do not toggle the gradient
	function gradientToggled()
	{
		newGradientColor = (gradientCb.checked) ? '#ffffff' : null;
		updateGradient();
	};

	mxEvent.addListener(gradientCb, 'change', gradientToggled);

	mxEvent.addListener(gradientLabel, 'click', function()
	{
		if (!gradientCb.disabled)
		{
			gradientCb.checked = !gradientCb.checked;
			gradientToggled();
		}
	});

	mxEvent.addListener(gradientButton, 'click', function(evt)
	{
		editorUi.pickColor(newGradientColor || 'none', function(color)
		{
			newGradientColor = (color != mxConstants.NONE) ? color : null;
			updateGradient();
		});

		mxEvent.consume(evt);
	});

	optSection.appendChild(gradientRow);
	div.appendChild(optSection);
	updateBackgroundColor();

	// Buttons
	var btns = document.createElement('div');
	btns.style.marginTop = '34px';
	btns.style.textAlign = 'right';

	var cancelBtn = mxUtils.button(mxResources.get('cancel'), function()
	{
		resetting = true;
		editorUi.hideDialog();
	});

	cancelBtn.className = 'geBtn';

	if (editorUi.editor.cancelFirst)
	{
		btns.appendChild(cancelBtn);
	}

	var resetBtn = mxUtils.button(mxResources.get('reset'), function()
	{
		urlInput.value = '';
		widthInput.value = '';
		heightInput.value = '';
		urlRadio.checked = true;
		newBackgroundColor = mxConstants.NONE;
		updateBackgroundColor();
		resetting = false;
	});
	mxEvent.addGestureListeners(resetBtn, function()
	{
		// Blocks processing a image URL while clicking reset
		resetting = true;
	});
	resetBtn.className = 'geBtn';
	btns.appendChild(resetBtn);

	if (Graph.fileSupport)
	{
		var fileInput = document.createElement('input');
		fileInput.setAttribute('multiple', 'multiple');
		fileInput.setAttribute('type', 'file');

		mxEvent.addListener(fileInput, 'change', function(evt)
		{
			if (fileInput.files != null)
			{
				openFiles(fileInput.files);

				// Resets input to force change event for same file (type reset required for IE)
				fileInput.type = '';
				fileInput.type = 'file';
				fileInput.value = '';
			}
		});

		fileInput.style.display = 'none';
		div.appendChild(fileInput);

		var btn = mxUtils.button(mxResources.get('open'), function()
		{
			fileInput.click();
		});

		btn.className = 'geBtn';
		btns.appendChild(btn);
	}

	var applyBtn = mxUtils.button(mxResources.get('apply'), function()
	{
		editorUi.hideDialog();

		urlChanged(null, function(url)
		{
			applyFn((url != '' && url != null) ? new mxImage(url, widthInput.value,
				heightInput.value) : null, url == null, newBackgroundColor,
				{color: newGradientColor, direction: (newGradientColor != null) ?
					gradientSelect.value : null});
		});
	});

	mxEvent.addGestureListeners(applyBtn, function()
	{
		ignoreEvt = true;
	});

	applyBtn.className = 'geBtn gePrimaryBtn';
	btns.appendChild(applyBtn);

	if (!editorUi.editor.cancelFirst)
	{
		btns.appendChild(cancelBtn);
	}

	div.appendChild(btns);

	// The parts of the dialog for layouts that rearrange them (the Form
	// template of Simple Modern, see SimpleMoreForms.js)
	this.controls = {title: hd, source: srcSection, url: urlRadio, page: pageRadio, urlInput: urlInput,
		pageSelect: pageSelect, sizeRow: dimRow, width: widthInput, height: heightInput,
		pages: urlRadio.style.display != 'none', fill: optSection, fillRow: bgRow, fillCheckbox: cb,
		fillButton: backgroundButton, gradientRow: gradientRow, gradientCheckbox: gradientCb,
		gradientButton: gradientButton, gradientSelect: gradientSelect, buttons: btns,
		reset: resetBtn, open: (Graph.fileSupport) ? btn : null, apply: applyBtn,
		// Apply loads the URL itself: skips the change of the field when Enter
		// commits it before Apply (as the pointer down on Apply above)
		ignoreChange: function()
		{
			ignoreEvt = true;
		}};
	this.container = div;

	// The layout of Fusion in the Classic skin where the feature
	// backgroundDialog is on (Fusion lays the dialog out with its skin in
	// SimpleMoreForms.js)
	BackgroundImageDialog.install(editorUi, this);
};

/**
 * The layout of the background of the page of Fusion (the Form template) in
 * every look: the headline, Image (a URL with Open and its size, or another
 * page of the file, chosen with URL and Page where the file has more than one
 * page) and Fill (the color and its gradient, where the dialog shows them),
 * Reset on the left of the footer and Enter for Apply. The controls of the
 * dialog (BackgroundImageDialog.controls) move into the new layout with their
 * listeners, so the URL, the files of the device, drag and drop, the pages,
 * the size, the fill, the gradient and Reset apply as before.
 *
 * The layout (BackgroundImageDialog.createLayout) takes a skin: the Classic
 * skin (BackgroundImageDialog.skins.classic, docs/dialog-style-guide.md, its
 * CSS in grapheditor.css under .geBackgroundDlg, which takes the colors, the
 * font and the corners of the other dialogs of the theme) behind the feature
 * backgroundDialog of Editor.featureDefaults
 * (Editor.isBackgroundDialogEnabled), or the skin of Fusion, which
 * SimpleMoreForms.js adds (BackgroundImageDialog.skins.fusion), so the code
 * exists once. Where the feature is off the dialog keeps its layout of
 * before.
 */
BackgroundImageDialog.skins = {};

/**
 * Counter of the IDs of the fields of the Classic skin (the labels name them).
 */
BackgroundImageDialog.idCount = 0;

/**
 * The Classic skin (docs/dialog-style-guide.md): the headline of the
 * dialogs without a subtitle, the sections as geDialogSection cards with a
 * title, the fields as geDialogFormRow with labels that name them, URL and
 * Page as a list (not a toggle group), the fill and its gradient as the
 * check rows of the dialog (checkboxes, not switches) and the buttons of the
 * dialog in their order (Editor.cancelFirst) with Reset on the left. A skin
 * has the classes of the parts and the builders prepare (before the layout),
 * createSubtitle (null for none), createSection, createRow, createChoice,
 * initOpen, addFillRow, fit (after rows are shown or hidden), arrangeFooter
 * and addEnter.
 */
BackgroundImageDialog.skins.classic = {
	name: 'classic',
	classes: {dialog: 'geBackgroundDlg', head: 'geBackgroundDlgHead', body: 'geBackgroundDlgBody',
		replaced: 'geBackgroundDlgReplaced', url: 'geBackgroundDlgUrl', unit: 'geDialogHint geBackgroundDlgUnit',
		footer: 'geBackgroundDlgFooter', reset: 'geBackgroundDlgReset'},
	/**
	 * Prepares the given content of the dialog (the class of the skin).
	 */
	prepare: function(ui, elt)
	{
		elt.classList.add(this.classes.dialog);
	},
	/**
	 * Returns the subtitle of the dialog (none, as the other dialogs of the
	 * theme).
	 */
	createSubtitle: function(ui)
	{
		return null;
	},
	/**
	 * Adds a section with the given title to the given body and returns the
	 * card that takes its rows.
	 */
	createSection: function(title, body)
	{
		var head = document.createElement('div');
		head.className = 'gePreviewSectionTitle';
		head.setAttribute('role', 'heading');
		head.setAttribute('aria-level', '3');
		mxUtils.write(head, title);
		body.appendChild(head);

		var card = document.createElement('div');
		card.className = 'geDialogSection';
		body.appendChild(card);

		return card;
	},
	/**
	 * Adds a row with the given label and control to the given parent and
	 * returns the element that holds the control. The label names the control.
	 */
	createRow: function(label, control, className, parent)
	{
		var r = document.createElement('div');
		r.className = 'geDialogFormRow' + ((className != null) ? ' ' + className : '');
		var l = document.createElement('label');
		l.className = 'geDialogFormLabel';
		mxUtils.write(l, label + ':');
		r.appendChild(l);
		var ctl = document.createElement('div');
		ctl.className = 'geBackgroundDlgControl';
		r.appendChild(ctl);
		ctl.appendChild(control);

		if (control.id == null || control.id == '')
		{
			control.id = 'geBackgroundDlgField' + (BackgroundImageDialog.idCount++);
		}

		l.setAttribute('for', control.id);
		parent.appendChild(r);

		return ctl;
	},
	/**
	 * Adds a row with a list of the given items ({value, label}) with the
	 * given value and label to the given parent and returns the list, which
	 * calls fn with the chosen value. setValue changes the value without fn.
	 */
	createChoice: function(items, value, fn, label, parent)
	{
		var select = document.createElement('select');

		for (var i = 0; i < items.length; i++)
		{
			var option = document.createElement('option');
			option.value = items[i].value;
			mxUtils.write(option, items[i].label);
			select.appendChild(option);
		}

		select.value = value;

		select.setValue = function(v)
		{
			select.value = v;
		};

		mxEvent.addListener(select, 'change', function()
		{
			fn(select.value);
		});

		this.createRow(mxResources.get('type'), select, 'geBackgroundDlgKinds', parent);

		return select;
	},
	/**
	 * Prepares Open (Choose a File) next to the URL (its label stays).
	 */
	initOpen: function(btn)
	{
		// The button keeps its label and its look
	},
	/**
	 * Moves the given check row of the fill (the checkbox, its label, the
	 * color button with the given title and the given list) into the given
	 * card. The rows of the dialog toggle their checkbox, so the checkbox is
	 * named by aria-label instead of a label with for.
	 */
	addFillRow: function(ui, parent, input, button, title, select)
	{
		var row = input.parentNode;
		var label = row.querySelector('label');

		if (label != null && !input.hasAttribute('aria-label'))
		{
			input.setAttribute('aria-label', mxUtils.trim(label.textContent));
		}

		button.setAttribute('title', title);
		button.setAttribute('aria-label', title);
		row.style.marginTop = '';
		parent.appendChild(row);
	},
	/**
	 * Fits the height of the dialog to its content after rows were shown or
	 * hidden (the dialog measures its height once when it is shown).
	 */
	fit: function(ui, elt)
	{
		var dlg = elt.parentNode;

		if (dlg != null && dlg.classList != null && dlg.classList.contains('geDialog'))
		{
			// The top stays where it is (Dialog.setFrameHeight)
			var top = dlg.getBoundingClientRect().top;
			dlg.style.height = '';
			Dialog.setFrameHeight(dlg, Dialog.getFrameHeight(dlg, elt.scrollHeight), top);
		}
	},
	/**
	 * Puts Reset on the left of the footer and keeps the order of Cancel and
	 * Apply (Editor.cancelFirst).
	 */
	arrangeFooter: function(ui, btns, reset)
	{
		btns.classList.add(this.classes.footer);
		btns.style.textAlign = '';

		if (reset != null)
		{
			reset.classList.add(this.classes.reset);
		}

		// Removes the text between the buttons (the gap of the footer spaces them)
		for (var i = btns.childNodes.length - 1; i >= 0; i--)
		{
			if (btns.childNodes[i].nodeType != mxConstants.NODETYPE_ELEMENT)
			{
				btns.removeChild(btns.childNodes[i]);
			}
		}
	},
	/**
	 * Enter applies (BackgroundImageDialog.addEnter).
	 */
	addEnter: function(ui, elt, primary, before)
	{
		BackgroundImageDialog.addEnter(elt, primary, before);
	}
};

/**
 * Enter runs the given primary button of the given content in fields, lists
 * and checkboxes; not in text areas, buttons and links, not with a modifier
 * key and not while an input method composes. The field is committed first,
 * so its change and blur listeners run before the primary button (as
 * addSimpleFormEnter of the forms of Fusion). The optional function before
 * runs first: the dialog skips the change of the URL there, as Apply loads
 * the image and its size itself (else Enter loads it twice and an image that
 * is not found shows its error twice).
 */
BackgroundImageDialog.addEnter = function(elt, primary, before)
{
	var buttons = ['button', 'submit', 'reset', 'file', 'image'];

	mxEvent.addListener(elt, 'keydown', function(evt)
	{
		var source = mxEvent.getSource(evt);
		var type = (source.nodeName == 'INPUT') ? String(source.getAttribute('type') || 'text').toLowerCase() : null;

		if (evt.keyCode == 13 && !evt.isComposing && !evt.defaultPrevented && !mxEvent.isConsumed(evt) &&
			!mxEvent.isControlDown(evt) && !mxEvent.isMetaDown(evt) && !mxEvent.isAltDown(evt) &&
			!mxEvent.isShiftDown(evt) && primary != null && !primary.disabled &&
			(source.nodeName == 'SELECT' || (type != null && mxUtils.indexOf(buttons, type) < 0)))
		{
			if (before != null)
			{
				before();
			}

			if (document.activeElement == source && typeof source.blur === 'function')
			{
				source.blur();
			}

			if (!primary.disabled)
			{
				primary.click();
			}

			mxEvent.consume(evt);
		}
	});
};

/**
 * Returns the skin of the background dialog for the current theme: the skin
 * of Fusion in Fusion (if its scripts are loaded), else the Classic skin.
 */
BackgroundImageDialog.getSkin = function()
{
	return (typeof Editor.isSimpleModern === 'function' && Editor.isSimpleModern() &&
		BackgroundImageDialog.skins.fusion != null) ? BackgroundImageDialog.skins.fusion :
		BackgroundImageDialog.skins.classic;
};

/**
 * Lays out the given background dialog in the Classic skin where the feature
 * backgroundDialog is on (Editor.isBackgroundDialogEnabled; Fusion lays it
 * out in SimpleMoreForms.js). Called at the end of the constructor of
 * BackgroundImageDialog.
 */
BackgroundImageDialog.install = function(ui, dlg)
{
	if (ui != null && ui.editor != null && !ui.editor.isChromelessView() &&
		typeof Editor.isBackgroundDialogEnabled === 'function' && Editor.isBackgroundDialogEnabled() &&
		BackgroundImageDialog.getSkin() == BackgroundImageDialog.skins.classic)
	{
		try
		{
			BackgroundImageDialog.createLayout(ui, dlg, BackgroundImageDialog.skins.classic);
		}
		catch (e)
		{
			EditorUi.debug('BackgroundImageDialog.install', [ui], 'error', [e]);
		}
	}
};

/**
 * Replaces the layout of the given background dialog with the layout in the
 * given skin. Returns the skin, or null if the dialog keeps its layout (if
 * its content has changed). The skin is also dlg.layoutSkin.
 */
BackgroundImageDialog.createLayout = function(ui, dlg, skin)
{
	var c = dlg.controls;
	var elt = dlg.container;
	var classes = skin.classes;

	// Keeps the previous layout if the dialog has changed
	if (c == null || c.title == null || c.source == null || c.fill == null || c.buttons == null ||
		c.apply == null || c.urlInput == null || c.pageSelect == null || c.width == null ||
		c.height == null || c.title.parentNode != elt)
	{
		return null;
	}

	skin.prepare(ui, elt);

	var head = document.createElement('div');
	head.className = classes.head;
	elt.replaceChild(head, c.title);
	head.appendChild(c.title);
	var sub = skin.createSubtitle(ui);

	if (sub != null)
	{
		head.appendChild(sub);
	}

	var body = document.createElement('div');
	body.className = classes.body;
	elt.insertBefore(body, c.source);
	c.source.classList.add(classes.replaced);

	// Image: a URL (with Open and the size) or another page
	var parent = skin.createSection(mxResources.get('image'), body);

	var getKind = function()
	{
		return (c.page.checked) ? 'page' : 'url';
	};

	var kinds = null;

	var fit = function()
	{
		skin.fit(ui, elt);
	};

	if (c.pages)
	{
		kinds = skin.createChoice([{value: 'url', label: mxResources.get('url')},
			{value: 'page', label: mxResources.get('page')}], getKind(), function(v)
			{
				var radio = (v == 'page') ? c.page : c.url;
				radio.checked = true;
				show(v);
				fit();
			}, mxResources.get('image'), parent);
	}

	c.urlInput.style.flex = '';
	c.urlInput.style.minWidth = '';
	var urlCtl = skin.createRow(mxResources.get('url'), c.urlInput, classes.url, parent);

	if (c.open != null)
	{
		skin.initOpen(c.open);
		c.open.setAttribute('title', mxResources.get('chooseFile'));
		urlCtl.appendChild(c.open);
	}

	var unit = function(ctl)
	{
		var hint = document.createElement('span');
		hint.className = classes.unit;
		hint.setAttribute('aria-hidden', 'true');
		mxUtils.write(hint, 'px');
		ctl.appendChild(hint);

		return ctl;
	};

	var widthRow = unit(skin.createRow(mxResources.get('width'), c.width, null, parent)).parentNode;
	var heightRow = unit(skin.createRow(mxResources.get('height'), c.height, null, parent)).parentNode;
	c.pageSelect.style.flex = '';
	c.pageSelect.style.minWidth = '';
	c.pageSelect.style.marginLeft = '';
	var pageRow = skin.createRow(mxResources.get('page'), c.pageSelect, null, parent).parentNode;

	var shown = null;

	var show = function(kind)
	{
		shown = kind;
		urlCtl.parentNode.style.display = (kind == 'url') ? '' : 'none';
		widthRow.style.display = (kind == 'url') ? '' : 'none';
		heightRow.style.display = (kind == 'url') ? '' : 'none';
		pageRow.style.display = (kind == 'page' && c.pages) ? '' : 'none';
	};

	show(getKind());

	// Typing a URL or picking a page checks its radio (see
	// Dialog.checkRadioOnInput), Reset and an opened or dropped image check
	// the radio of the URL in code
	if (kinds != null)
	{
		var sync = function()
		{
			var kind = getKind();
			kinds.setValue(kind);

			if (kind != shown)
			{
				show(kind);
				fit();
			}
		};

		mxEvent.addListener(c.urlInput, 'input', sync);
		mxEvent.addListener(c.pageSelect, 'change', sync);

		if (c.reset != null)
		{
			mxEvent.addListener(c.reset, 'click', sync);
		}

		if (window.MutationObserver != null)
		{
			var observer = new MutationObserver(sync);
			observer.observe(c.url, {attributes: true, attributeFilter: ['checked']});
			observer.observe(c.page, {attributes: true, attributeFilter: ['checked']});
		}
	}

	// Fill: the color and its gradient (only where the dialog shows them)
	if (c.fill.style.display != 'none' && c.fillCheckbox != null && c.gradientCheckbox != null)
	{
		c.fill.classList.add(classes.replaced);
		parent = skin.createSection(mxResources.get('fill'), body);
		skin.addFillRow(ui, parent, c.fillCheckbox, c.fillButton, mxResources.get('fillColor'));
		skin.addFillRow(ui, parent, c.gradientCheckbox, c.gradientButton,
			mxResources.get('gradientColor'), c.gradientSelect);
	}

	// Reset as the tertiary action, Enter applies
	if (c.reset != null)
	{
		c.buttons.insertBefore(c.reset, c.buttons.firstChild);
	}

	skin.arrangeFooter(ui, c.buttons, c.reset);
	skin.addEnter(ui, elt, c.apply, c.ignoreChange);
	dlg.layoutSkin = skin;

	return skin;
};

/**
 * Constructs a new parse dialog.
 */
var ParseDialog = function(editorUi, title, defaultType)
{
	var plantUmlExample = '@startuml\nskinparam shadowing false\nAlice -> Bob: Authentication Request\nBob --> Alice: Authentication Response\n\n' +
		'Alice -> Bob: Another authentication Request\nAlice <-- Bob: Another authentication Response\n@enduml';
	var insertPoint = editorUi.editor.graph.getFreeInsertPoint();

	function parse(text, type, evt)
	{
		if (type == 'plantUmlDiagram' || type == 'plantUmlImage')
		{
			// Native converter paths (drawio-plantuml): parsed locally, no
			// PlantUML server involved, mirroring the Mermaid Diagram/Image
			// outputs. Parsing is async (the converter bundle loads on
			// demand), so the dialog stays open until it succeeds (see okBtn).
			if (editorUi.spinner.spin(document.body, mxResources.get('inserting')))
			{
				var insertPlantUml = mxUtils.bind(this, function(insertXml, warnings)
				{
					editorUi.spinner.stop();
					editorUi.hideDialog();
					var graph = editorUi.editor.graph;
					graph.getModel().beginUpdate();
					try
					{
						var inserted = editorUi.importXml(insertXml,
							Math.max(insertPoint.x, 20),
							Math.max(insertPoint.y, 20),
							true, null, null, editorUi.getConvertedDiagramStyles());
						graph.setSelectionCells(inserted);
					}
					finally
					{
						graph.getModel().endUpdate();
					}

					graph.scrollCellToVisible(graph.getSelectionCell());

					// Reports what the converter could not use, after the
					// insert is complete: the diagram stays inserted
					editorUi.showPlantUmlWarnings(warnings);
				});

				var onPlantUmlError = mxUtils.bind(this, function(e)
				{
					// Keeps the dialog open on parse failure so the input
					// isn't lost
					editorUi.spinner.stop();
					editorUi.handleError(e);
				});

				if (type == 'plantUmlImage')
				{
					// Inserts the parsed diagram as a static SVG image cell
					// (carrying the PlantUML source for re-editing).
					editorUi.parsePlantUmlImage(text, insertPlantUml, onPlantUmlError);
				}
				else
				{
					editorUi.parsePlantUmlDiagram(text, null, mxUtils.bind(this, function(xml, warnings)
					{
						insertPlantUml(mxPlantUmlToDrawio.wrapGroup(xml, text, null), warnings);
					}), onPlantUmlError);
				}
			}
		}
		else if (type == 'mermaid' || type == 'mermaidImage')
		{
			if (editorUi.spinner.spin(document.body, mxResources.get('inserting')))
			{
				var insertMermaid = mxUtils.bind(this, function(insertXml)
				{
					editorUi.spinner.stop();

					// Parsing is async so the dialog is kept open until it
					// succeeds (see okBtn); hide it now that insert is happening
					editorUi.hideDialog();
					var graph = editorUi.editor.graph;
					graph.getModel().beginUpdate();
					try
					{
						// The text alternative of the diagram becomes the tooltip
						var inserted = editorUi.importXml(editorUi.addMermaidTooltip(insertXml),
							Math.max(insertPoint.x, 20),
							Math.max(insertPoint.y, 20),
							true, null, null, editorUi.getConvertedDiagramStyles());
						graph.setSelectionCells(inserted);
					}
					finally
					{
						graph.getModel().endUpdate();
					}

					graph.scrollCellToVisible(graph.getSelectionCell());
				});

				var onMermaidError = mxUtils.bind(this, function(e)
				{
					// Keeps the dialog open on parse failure (e.g. unsupported
					// diagram type) so the input isn't lost
					editorUi.spinner.stop();
					editorUi.handleError(e);
				});

				if (type == 'mermaidImage')
				{
					// Inserts the parsed diagram as a static SVG image cell
					// (carrying the mermaid source for re-editing).
					editorUi.parseMermaidImage(text, insertMermaid, onMermaidError);
				}
				else
				{
					// New diagrams use (and store) the current defaults version
					var version = EditorUi.getInsertMermaidVersion();

					editorUi.parseMermaidDiagram(text, null, mxUtils.bind(this, function(xml)
					{
						insertMermaid(mxMermaidToDrawio.wrapGroup(xml, text,
							EditorUi.getInsertMermaidConfig(),
							(version != null) ? {version: version} : null));
					}), onMermaidError, null, version);
				}
			}
		}
		else if (mxUtils.indexOf(EditorUi.OUTLINE_TYPES, type) >= 0 || type == 'csvTable' ||
			(EditorUi.TEXT_BOX_TYPES[type] != null && editableCheckbox != null &&
			editableCheckbox.checked))
		{
			// Lays out containers of any size (see Graph.isLiveLayoutLimited)
			editorUi.editor.graph.executeWithoutLayoutLimits(function()
			{
				editorUi.insertOutline(text, type, editableCheckbox != null &&
					!editableCheckbox.checked);
			});
		}
		else if (type == 'table')
		{
			var lines = text.split('\n');
			var tableCell = null;
			var cells = [];
			var dx = 0;
			var pkMap = {};

			//First pass to find primary keys
			for (var i = 0; i < lines.length; i++)
			{
				var line = mxUtils.trim(lines[i]);
				
				if (line.substring(0, 11).toLowerCase() == 'primary key')
				{
					var pk = line.match(/\((.+)\)/);
					
					if (pk && pk[1])
					{
						pkMap[pk[1]] = true;						
					}
					
					lines.splice(i, 1);
				}
				else if (line.toLowerCase().indexOf('primary key') > 0)
				{
					pkMap[line.split(' ')[0]] = true;
					lines[i] = mxUtils.trim(line.replace(/primary key/i, ''));
				}
			}
			
			for (var i = 0; i < lines.length; i++)
			{
				var tmp = mxUtils.trim(lines[i]);
				
				if (tmp.substring(0, 12).toLowerCase() == 'create table')
				{
					var name = mxUtils.trim(tmp.substring(12));
					
					if (name.charAt(name.length - 1) == '(')
					{
						name = mxUtils.trim(name.substring(0, name.length - 1));
					}
					
					tableCell = new mxCell(name, new mxGeometry(dx, 0, 160, 30),
						'shape=table;startSize=30;container=1;collapsible=1;childLayout=tableLayout;' +
						'fixedRows=1;rowLines=0;fontStyle=1;align=center;resizeLast=1;');
					tableCell.vertex = true;
					cells.push(tableCell);
					
					var size = editorUi.editor.graph.getPreferredSizeForCell(rowCell);
		   			
		   			if (size != null)
		   			{
		   				tableCell.geometry.width = size.width + 10;
		   			}
				}
				else if (tableCell != null && tmp.charAt(0) == ')')
				{
					dx += tableCell.geometry.width + 40;
					tableCell = null;
				}
				else if (tmp != '(' && tableCell != null)
				{
					var name = tmp.substring(0, (tmp.charAt(tmp.length - 1) == ',') ? tmp.length - 1 : tmp.length);
				
					var pk = pkMap[name.split(' ')[0]];
					var rowCell = new mxCell('', new mxGeometry(0, 0, 160, 30),
						'shape=tableRow;horizontal=0;startSize=0;swimlaneHead=0;swimlaneBody=0;fillColor=none;' +
						'collapsible=0;dropTarget=0;points=[[0,0.5],[1,0.5]];portConstraint=eastwest;' +
						'strokeColor=inherit;top=0;left=0;right=0;bottom=' + (pk ? '1' : '0') + ';');
					rowCell.vertex = true;
					
					var left = new mxCell(pk ? 'PK' : '', new mxGeometry(0, 0, 30, 30),
						'shape=partialRectangle;overflow=hidden;connectable=0;fillColor=none;' +
						'strokeColor=inherit;top=0;left=0;bottom=0;right=0;' +
						(pk ? 'fontStyle=1;' : ''));
					left.vertex = true;
					rowCell.insert(left);
					
					var right = new mxCell(name, new mxGeometry(30, 0, 130, 30),
						'shape=partialRectangle;overflow=hidden;connectable=0;fillColor=none;align=left;' +
						'strokeColor=inherit;top=0;left=0;bottom=0;right=0;spacingLeft=6;' +
						(pk ? 'fontStyle=5;' : ''));
					right.vertex = true;
					rowCell.insert(right);
					
		   			var size = editorUi.editor.graph.getPreferredSizeForCell(right);
		   			
		   			if (size != null && tableCell.geometry.width < size.width + 30)
		   			{
		   				tableCell.geometry.width = Math.min(320, Math.max(tableCell.geometry.width, size.width + 30));
		   			}
		   			
		   			tableCell.insert(rowCell, pk? 0 : null);
		   			tableCell.geometry.height += 30;
				}
			}
			
			if (cells.length > 0)
			{
				var graph = editorUi.editor.graph;
				graph.setSelectionCells(graph.importCells(cells, insertPoint.x, insertPoint.y));
				graph.scrollCellToVisible(graph.getSelectionCell());
			}
		}
		else if (type == 'list')
		{
			var lines = text.split('\n');
			
			if (lines.length > 0)
			{
				var graph = editorUi.editor.graph;
				var listCell = null;
				var cells = [];
				var x0 = 0;

				for (var i = 0; i < lines.length; i++)
				{
					if (lines[i].charAt(0) != ';')
					{
						if (lines[i].length == 0)
						{
							listCell = null;
						}
						else
						{
							if (listCell == null)
							{
								listCell = new mxCell(lines[i], new mxGeometry(x0, 0,
									EditorUi.LIST_STYLES.list.width, EditorUi.LIST_STYLES.list.height),
									EditorUi.LIST_STYLES.list.style);
								listCell.vertex = true;
								cells.push(listCell);

								var size = graph.getPreferredSizeForCell(listCell);
						
					   			if (size != null && listCell.geometry.width < size.width + 10)
					   			{
					   				listCell.geometry.width = size.width + 10;
					   			}
					   			
					   			x0 += listCell.geometry.width + 40;
							}
							else if (lines[i] == '--')
							{
								var divider = new mxCell('', new mxGeometry(0, 0, EditorUi.LIST_STYLES.divider.width,
									EditorUi.LIST_STYLES.divider.height), EditorUi.LIST_STYLES.divider.style);
								divider.vertex = true;
								listCell.geometry.height += divider.geometry.height;
								listCell.insert(divider);
							}
							else if (lines[i].length > 0)
							{
								var field = new mxCell(lines[i], new mxGeometry(0, 0, EditorUi.LIST_STYLES.field.width,
									EditorUi.LIST_STYLES.field.height), EditorUi.LIST_STYLES.field.style);
								field.vertex = true;
								
								var size = graph.getPreferredSizeForCell(field);
			   			
					   			if (size != null && field.geometry.width < size.width)
					   			{
					   				field.geometry.width = size.width;
					   			}
								
					   			listCell.geometry.width = Math.max(listCell.geometry.width, field.geometry.width);
								listCell.geometry.height += field.geometry.height;
								listCell.insert(field);
							}
						}
					}
				}
				
				if (cells.length > 0)
				{
					graph.getModel().beginUpdate();
					try
					{
						cells = graph.importCells(cells, insertPoint.x, insertPoint.y);
						var inserted = [];
						
						for (var i = 0; i < cells.length; i++)
						{
							inserted.push(cells[i]);
							inserted = inserted.concat(cells[i].children);
						}
						
						graph.fireEvent(new mxEventObject('cellsInserted', 'cells', inserted));
					}
					finally
					{
						graph.getModel().endUpdate();
					}
					
					graph.setSelectionCells(cells);
					graph.scrollCellToVisible(graph.getSelectionCell());
				}
			}
		}
		else
		{
			var lines = text.split('\n');
			var vertices = new Object();
			var cells = [];
			
			function getOrCreateVertex(id)
			{
				var vertex = vertices[id];
	
				if (vertex == null)
				{
					vertex = new mxCell(id, new mxGeometry(0, 0, 80, 30), 'whiteSpace=wrap;html=1;');
					vertex.vertex = true;
					vertices[id] = vertex;
					cells.push(vertex);
				}
				
				return vertex;
			};
			
			for (var i = 0; i < lines.length; i++)
			{
				if (lines[i].charAt(0) != ';')
				{
					var values = lines[i].split('->');
					
					if (values.length >= 2)
					{
						var source = getOrCreateVertex(values[0]);
						var target = getOrCreateVertex(values[values.length - 1]);
						
						var edge = new mxCell((values.length > 2) ? values[1] : '', new mxGeometry());
						edge.edge = true;
						edge.geometry.relative = true;
						source.insertEdge(edge, true);
						target.insertEdge(edge, false);
						cells.push(edge);
					}
				}
			}
			
			if (cells.length > 0)
			{
				var container = document.createElement('div');
				container.style.visibility = 'hidden';
				document.body.appendChild(container);
				
				// Temporary graph for running the layout
				var graph = new Graph(container);
				
				graph.getModel().beginUpdate();
				try
				{
					cells = graph.importCells(cells);
					
					for (var i = 0; i < cells.length; i++)
					{
						if (graph.getModel().isVertex(cells[i]))
						{
							var size = graph.getPreferredSizeForCell(cells[i]);
							cells[i].geometry.width = Math.max(cells[i].geometry.width, size.width);
							cells[i].geometry.height = Math.max(cells[i].geometry.height, size.height);
						}
					}

					if (type == 'circle')
					{
						var circleLayout = new mxCircleLayout(graph);
						circleLayout.execute(graph.getDefaultParent());
					}
					else
					{
						// Same ELK layouts as Arrange > Layout: organic for
						// the diagram, layered for the flows
						var list = editorUi.resolveLayoutList(
							(type == 'diagram') ? 'organic' : type);

						if (list == null)
						{
							throw new Error(mxResources.get(
								'invalidCallFnNotFound', [type]));
						}

						var layouts = graph.createLayouts(list);

						for (var i = 0; i < layouts.length; i++)
						{
							layouts[i].executeSync(graph.getDefaultParent());
						}
					}

					// The flows route parallel edges themselves
					if (type == 'diagram' || type == 'circle')
					{
						var edgeLayout = new mxParallelEdgeLayout(graph);
						edgeLayout.spacing = 30;
						edgeLayout.execute(graph.getDefaultParent());
					}
				}
				finally
				{
					graph.getModel().endUpdate();
				}
				
				graph.clearCellOverlays();
				
				// Copy to actual graph
				var inserted = [];
				
				editorUi.editor.graph.getModel().beginUpdate();
				try
				{
					cells = graph.getModel().getChildren(graph.getDefaultParent());
					inserted = editorUi.editor.graph.importCells(cells, insertPoint.x, insertPoint.y)
					editorUi.editor.graph.fireEvent(new mxEventObject('cellsInserted', 'cells', inserted));
				}
				finally
				{
					editorUi.editor.graph.getModel().endUpdate();
				}

				editorUi.editor.graph.setSelectionCells(inserted);
				editorUi.editor.graph.scrollCellToVisible(editorUi.editor.graph.getSelectionCell());
				graph.destroy();
				container.parentNode.removeChild(container);
			}
		}
	};
	
	var div = document.createElement('div');
	div.style.display = 'flex';
	div.style.flexDirection = 'column';
	div.style.height = '100%';
	div.style.boxSizing = 'border-box';
	// the flex column never overflows (the textarea scrolls internally),
	// so opt out of the .geDialog > :first-child scroll container — it
	// clips the focus halo of the bottom-row controls
	div.style.overflow = 'visible';

	var hd = document.createElement('h3');
	mxUtils.write(hd, title || mxResources.get('insert'));
	div.appendChild(hd);

	var textarea = document.createElement('textarea');
	textarea.style.flex = '1';
	textarea.style.minHeight = '0';
	textarea.style.width = '100%';
	textarea.style.boxSizing = 'border-box';
	textarea.style.resize = 'none';

	textarea.setAttribute('wrap', 'off');
	textarea.setAttribute('spellcheck', 'false');
	textarea.setAttribute('autocorrect', 'off');
	textarea.setAttribute('autocomplete', 'off');
	textarea.setAttribute('autocapitalize', 'off');

	var typeSelect = document.createElement('select');
	typeSelect.className = 'geBtn';
	
	if (defaultType == 'formatSql' ||
		((defaultType == 'mermaid' || defaultType == 'plantUml') &&
		editorUi.getServiceName() != 'draw.io' &&
		editorUi.getServiceName() != 'atlassian'))
	{
		typeSelect.style.display = 'none';
	}

	var listOption = document.createElement('option');
	listOption.setAttribute('value', 'list');
	mxUtils.write(listOption, mxResources.get('list'));
	
	// A table from comma, semicolon or tab separated values (see
	// EditorUi.applyTableText)
	var csvTableOption = document.createElement('option');
	csvTableOption.setAttribute('value', 'csvTable');
	mxUtils.write(csvTableOption, mxResources.get('table'));

	if (defaultType != 'plantUml' && defaultType != 'mermaid')
	{
		typeSelect.appendChild(listOption);
		typeSelect.appendChild(csvTableOption);
	}

	if (defaultType == null || defaultType == 'fromText')
	{
		listOption.setAttribute('selected', 'selected');
	}
	
	var tableOption = document.createElement('option');
	tableOption.setAttribute('value', 'table');
	mxUtils.write(tableOption, mxResources.get('formatSql'));
	
	if (defaultType == 'formatSql')
	{
		typeSelect.appendChild(tableOption);
		tableOption.setAttribute('selected', 'selected');
	}

	if (defaultType == 'mermaid')
	{
		// Diagram (default, editable group) vs Image (static SVG) — restores the
		// legacy Mermaid output dropdown. Hidden for embedded services by the
		// service check above, where only the default (diagram) output is used.
		var mermaidDiagramOption = document.createElement('option');
		mermaidDiagramOption.setAttribute('value', 'mermaid');
		mermaidDiagramOption.setAttribute('selected', 'selected');
		mxUtils.write(mermaidDiagramOption, mxResources.get('diagram'));
		typeSelect.appendChild(mermaidDiagramOption);

		var mermaidImageOption = document.createElement('option');
		mermaidImageOption.setAttribute('value', 'mermaidImage');
		mxUtils.write(mermaidImageOption, mxResources.get('image'));
		typeSelect.appendChild(mermaidImageOption);
	}

	var diagramOption = document.createElement('option');
	diagramOption.setAttribute('value', 'diagram');
	mxUtils.write(diagramOption, mxResources.get('diagram'));

	var circleOption = document.createElement('option');
	circleOption.setAttribute('value', 'circle');
	mxUtils.write(circleOption, mxResources.get('circle'));

	var horizontalFlowOption = document.createElement('option');
	horizontalFlowOption.setAttribute('value', 'horizontalFlow');
	mxUtils.write(horizontalFlowOption, mxResources.get('horizontalFlow'));
	
	var verticalFlowOption = document.createElement('option');
	verticalFlowOption.setAttribute('value', 'verticalFlow');
	mxUtils.write(verticalFlowOption, mxResources.get('verticalFlow'));

	if (defaultType != 'plantUml' && defaultType != 'mermaid')
	{
		typeSelect.appendChild(diagramOption);
		typeSelect.appendChild(circleOption);
		typeSelect.appendChild(horizontalFlowOption);
		typeSelect.appendChild(verticalFlowOption);

		// Layout containers from an outline (see EditorUi.insertOutline)
		for (var i = 0; i < EditorUi.OUTLINE_TYPES.length; i++)
		{
			var outlineOption = document.createElement('option');
			outlineOption.setAttribute('value', EditorUi.OUTLINE_TYPES[i]);
			mxUtils.write(outlineOption, mxResources.get(EditorUi.OUTLINE_TYPES[i]));
			typeSelect.appendChild(outlineOption);
		}
	}

	if (defaultType == 'plantUml')
	{
		// Diagram (default, editable group) vs Image (static SVG rendered
		// client-side by the native drawio-plantuml converter), mirroring
		// the Mermaid output dropdown. Both parse locally, so they need no
		// PlantUML server and work offline (desktop, PWA). Hidden for
		// embedded services by the service check above, where only the
		// default (diagram) output is used.
		var plantUmlDiagramOption = document.createElement('option');
		plantUmlDiagramOption.setAttribute('value', 'plantUmlDiagram');
		plantUmlDiagramOption.setAttribute('selected', 'selected');
		mxUtils.write(plantUmlDiagramOption, mxResources.get('diagram'));
		typeSelect.appendChild(plantUmlDiagramOption);

		var plantUmlImageOption = document.createElement('option');
		plantUmlImageOption.setAttribute('value', 'plantUmlImage');
		mxUtils.write(plantUmlImageOption, mxResources.get('image'));
		typeSelect.appendChild(plantUmlImageOption);
	}

	function getDefaultValue()
	{
		if (typeSelect.value == 'list')
		{
			return 'Person\n-name: String\n-birthDate: Date\n--\n+getName(): String\n+setName(String): void\n+isBirthday(): boolean\n\n' +
				'Address\n-street: String\n-city: String\n-state: String';
		}
		else if (typeSelect.value == 'csvTable')
		{
			return 'Name,Role,Team\nAlice,Developer,Frontend\nBob,Designer,"UX, Research"\n' +
				'Carol,Manager,Product';
		}
		else if (typeSelect.value == 'mermaid' || typeSelect.value == 'mermaidImage')
		{
			return 'graph TD;\n  A-->B;\n  A-->C;\n  B-->D;\n  C-->D;';
		}
		else if (typeSelect.value == 'table')
		{
			return 'CREATE TABLE Suppliers\n(\nsupplier_id int NOT NULL PRIMARY KEY,\n' +
				'supplier_name char(50) NOT NULL,\ncontact_name char(50),\n);\n' +
				'CREATE TABLE Customers\n(\ncustomer_id int NOT NULL PRIMARY KEY,\n' +
				'customer_name char(50) NOT NULL,\naddress char(50),\n' +
				'city char(50),\nstate char(25),\nzip_code char(10)\n);\n';
		}
		else if (typeSelect.value == 'plantUmlDiagram' ||
			typeSelect.value == 'plantUmlImage')
		{
			return plantUmlExample;
		}
		else if (mxUtils.indexOf(EditorUi.OUTLINE_TYPES, typeSelect.value) >= 0)
		{
			return 'Root\n  Child 1\n    Child 1.1\n    Child 1.2\n  Child 2\n  Child 3';
		}
		else
		{
			return ';Example:\na->b\nb->edge label->c\nc->a\n';
		}
	};
	
	var defaultValue = getDefaultValue();
	textarea.value = defaultValue;
	div.appendChild(textarea);

	var buttons = document.createElement('div');
	buttons.style.display = 'flex';
	buttons.style.justifyContent = 'end';
	buttons.style.alignItems = 'center';
	buttons.style.marginTop = '14px';
	buttons.style.flexShrink = '0';
	
	this.init = function()
	{
		textarea.focus();
	};
	
	// Enables dropping files
	if (Graph.fileSupport)
	{
		function handleDrop(evt)
		{
		    evt.stopPropagation();
		    evt.preventDefault();
		    
		    // Drop events created by scripts may have no dataTransfer and no data
		    if (evt.dataTransfer != null && evt.dataTransfer.files.length > 0)
		    {
		    	var file = evt.dataTransfer.files[0];
    			
				var reader = new FileReader();
				reader.onload = function(e) { textarea.value = e.target.result; };
				reader.readAsText(file);
    		}
		};
		
		function handleDragOver(evt)
		{
			evt.stopPropagation();
			evt.preventDefault();
		};

		// Setup the dnd listeners.
		textarea.addEventListener('dragover', handleDragOver, false);
		textarea.addEventListener('drop', handleDrop, false);
	}

	// Solicits bug reports for the native converter, which renders all
	// PlantUML outputs since the server-rendered ones were removed
	if (defaultType == 'plantUml')
	{
		let warning = document.createElement('div');
		warning.style.display = 'inline-block';
		warning.style.fontSize = '12px';
		warning.style.marginRight = '10px';
		warning.style.display = 'flex';
		warning.style.alignItems = 'center';

		var link = document.createElement('a');
		link.setAttribute('href', 'https://github.com/jgraph/drawio/issues');
		link.setAttribute('target', '_blank');
		link.setAttribute('rel', 'noopener noreferrer');
		mxUtils.write(link, mxResources.get('plantUmlReportIssues',
			null, 'Report any PlantUML issues'));
		warning.appendChild(link);
		buttons.appendChild(warning);
	}

	if ((!editorUi.isOffline() || mxClient.IS_CHROMEAPP) &&
		(defaultType == 'mermaid' || defaultType == 'plantUml'))
	{
		buttons.appendChild(editorUi.createHelpIcon(
			(defaultType == 'mermaid') ?
				'https://www.drawio.com/docs/manual/mermaid/' :
				'https://plantuml.com/'));
	}

	// Inserts the cells of all types in a box that edits its text (see
	// EditorUi.insertOutline) or only the cells (remembered in the browser)
	var editableCheckbox = null;

	if (defaultType == null || defaultType == 'fromText')
	{
		var settings = EditorUi.getStoredLayoutSettings(ParseDialog.SETTINGS_KEY);
		editableCheckbox = editorUi.addCheckbox(buttons, mxResources.get('editable'),
			settings == null || settings.editable !== false, null, null, null, null, null, true);
		editableCheckbox.checkRow.style.marginRight = 'auto';

		mxEvent.addListener(editableCheckbox, 'change', function()
		{
			EditorUi.setStoredLayoutSettings(ParseDialog.SETTINGS_KEY,
				(editableCheckbox.checked) ? null : {editable: false});
		});
	}

	buttons.appendChild(typeSelect);

	mxEvent.addListener(typeSelect, 'change', function()
	{
		var newDefaultValue = getDefaultValue();

		if (textarea.value.length == 0 || textarea.value == defaultValue)
		{
			defaultValue = newDefaultValue;
			textarea.value = defaultValue;
		}
	});

	// Previews the parse result in the zoomable tooltip, keeping the
	// dialog open, using the same parser and config as the insert
	if (editorUi.sidebar != null && (defaultType == 'mermaid' ||
		defaultType == 'plantUml'))
	{
		var previewBtn = mxUtils.button(mxResources.get('preview'), function(evt)
		{
			if (editorUi.spinner.spin(document.body, mxResources.get('loading')))
			{
				var showPreview = function(xml)
				{
					editorUi.spinner.stop();
					editorUi.showPreviewTooltip(xml, evt);
				};

				var onError = function(e)
				{
					editorUi.spinner.stop();
					editorUi.handleError(e);
				};

				if (defaultType == 'mermaid')
				{
					// Matches the insert: the diagram (and a configured image)
					// render with the default config (null resolves to
					// EditorUi.defaultMermaidConfig in getMermaidConfig); an
					// unconfigured image keeps the legacy look, like parseMermaidImage
					editorUi.parseMermaidDiagram(textarea.value,
						(typeSelect.value == 'mermaidImage' && !EditorUi.isMermaidConfigured()) ?
							mxUtils.clone(EditorUi.legacyMermaidConfig) : null,
						showPreview, onError, null, EditorUi.getInsertMermaidVersion());
				}
				else
				{
					editorUi.parsePlantUmlDiagram(textarea.value, null,
						function(xml, warnings)
					{
						showPreview(xml);

						// Reports what the converter could not use, after the
						// preview is up: the tooltip stays open
						editorUi.showPlantUmlWarnings(warnings);
					}, onError);
				}
			}
		});

		previewBtn.className = 'geBtn';
		buttons.appendChild(previewBtn);
	}

	var cancelBtn = mxUtils.button(mxResources.get('close'), function()
	{
		// The text that a tile of New put in is unchanged too (the types of
		// From Text and the examples of From Mermaid, see
		// EditorUi.setFromTextDialogInput)
		if (textarea.value == defaultValue || (textarea.exampleText != null &&
			textarea.value == textarea.exampleText))
		{
			editorUi.hideDialog();
		}
		else
		{
			editorUi.confirm(mxResources.get('areYouSure'), function()
			{
				editorUi.hideDialog();
			});
		}
	});
	
	cancelBtn.setAttribute('title', 'Escape');
	cancelBtn.className = 'geBtn';
	
	if (editorUi.editor.cancelFirst)
	{
		buttons.appendChild(cancelBtn);
	}
	
	var okBtn = mxUtils.button(mxResources.get('insert'), function(evt)
	{
		try
		{
			// Mermaid and PlantUML parsing is async and may fail (e.g. a syntax
			// error); keep the dialog open so the input isn't lost. Those
			// branches in parse hide the dialog themselves once parsing succeeds.
			if (typeSelect.value != 'mermaid' && typeSelect.value != 'mermaidImage' &&
				typeSelect.value != 'plantUmlDiagram' && typeSelect.value != 'plantUmlImage')
			{
				editorUi.hideDialog();
			}

			parse(textarea.value, typeSelect.value, evt);
		}
		catch (e)
		{
			editorUi.handleError(e);
		}
	});
	
	okBtn.setAttribute('title', 'Ctrl+Enter');
	okBtn.className = 'geBtn gePrimaryBtn';
	buttons.appendChild(okBtn);

	mxEvent.addListener(textarea, 'keydown', function(e)
	{
		if (e.keyCode == 13 && mxEvent.isControlDown(e))
		{
			okBtn.click();
		}
	});
	
	if (!editorUi.editor.cancelFirst)
	{
		buttons.appendChild(cancelBtn);
	}

	div.appendChild(buttons);
	this.container = div;
};

/**
 * Key of the settings of the From Text dialog in the local storage.
 */
ParseDialog.SETTINGS_KEY = '.drawio-from-text-settings';

/**
 * Constructs a new dialog for creating files from templates.
 */
var NewDialog = function(editorUi, compact, showName, callback, createOnly, cancelCallback,
		leftHighlight, rightHighlight, rightHighlightBorder, itemPadding, templateFile,
		recentDocsCallback, searchDocsCallback, openExtDocCallback, showImport, createButtonLabel,
		customTempCallback, withoutType, generatePrompt, noBlank, showFromText)
{
	var ww = window.innerWidth || document.documentElement.clientWidth || document.body.clientWidth;
	var smallScreen = ww < 500;
	showName = (showName != null) ? showName : true;
	createOnly = (createOnly != null) ? createOnly : false;
	leftHighlight = (leftHighlight != null) ? leftHighlight : 'light-dark(#ebf2f9, ' + Editor.darkColor + ')';
	rightHighlight = (rightHighlight != null) ? rightHighlight : 'light-dark(#e6eff8, #ffffff)';
	rightHighlightBorder = (rightHighlightBorder != null) ? rightHighlightBorder :
		'2px dashed light-dark(#29b6f2, #00a8ff)';
	templateFile = (templateFile != null) ? templateFile : EditorUi.templateFile;

	// Handles click on insert while entering generate prompt
	var insertWasPressed = false;

	// True while the name of a new file of a From Text entry is checked
	// (see App.checkNewFile)
	var checkingName = false;
	
	var outer = document.createElement('div');
	outer.style.userSelect = 'none';
	outer.style.height = '100%';
	
	var header = document.createElement('div');
	header.style.whiteSpace = 'nowrap';
	header.style.height = '46px';
	
	if (showName)
	{
		outer.appendChild(header);
	}
	
	var logo = document.createElement('img');
	logo.setAttribute('border', '0');
	logo.setAttribute('align', 'absmiddle');
	logo.style.width = '40px';
	logo.style.height = '40px';
	logo.style.marginRight = '10px';
	logo.style.paddingBottom = '4px';
	
	// The logo is the only name of the storage in the dialog
	var storage = (editorUi.mode != null) ? App.storages[editorUi.mode] : null;
	storage = (storage != null) ? storage : App.storages[App.MODE_DEVICE];
	logo.src = IMAGE_PATH + '/' + storage.logo;
	logo.setAttribute('alt', mxResources.get(storage.title));

	// Where the new file is created: the storage of the app, or the one that
	// the place of the Browser template sets (controls.setMode)
	var createMode = editorUi.mode;

	if (!compact && !smallScreen && showName)
	{
		header.appendChild(logo);
	}

	var nameLabel = (smallScreen) ? mxResources.get('name') : ((editorUi.mode == null ||
		editorUi.mode == App.MODE_GOOGLE || editorUi.mode == App.MODE_BROWSER) ?
		mxResources.get('diagramName') : mxResources.get('filename'));

	if (showName)
	{
		mxUtils.write(header, nameLabel + ':');
	}

	var peer = editorUi.getServiceForName(editorUi.mode);
	var ext = (peer != null) ? peer.extension : '.drawio';

	var nameInput = document.createElement('input');
	nameInput.setAttribute('aria-label', nameLabel);
	nameInput.setAttribute('value', editorUi.defaultFilename + ext);
	nameInput.style.marginLeft = '10px';
	nameInput.style.width = (compact || smallScreen) ? '144px' : '244px';
	
	this.init = function()
	{
		if (showName)
		{
			Editor.selectFilename(nameInput);
		}
		
		if (div.parentNode != null && div.parentNode.parentNode != null)
		{
			mxEvent.addGestureListeners(div.parentNode.parentNode, mxUtils.bind(this, function(evt)
			{
				if (editorUi.sidebar != null)
				{
					editorUi.sidebar.hideTooltip();
				}
			}), null, null);
		}
	};
	
	// Adds filetype dropdown
	if (showName)
	{
		header.appendChild(nameInput);

		if (withoutType)
		{
			nameInput.style.width = (compact || smallScreen) ? '350px' : '450px';
		}
		else
		{
			if (editorUi.editor.diagramFileTypes != null)
			{
				var typeSelect = FilenameDialog.createFileTypes(editorUi, nameInput, editorUi.editor.diagramFileTypes);
				typeSelect.style.marginLeft = '6px';
				typeSelect.style.width = (compact || smallScreen) ? '80px' : '180px';
				header.appendChild(typeSelect);
			}
		}
	}

	var hasTabs = false;
	var i0 = 0;

	// While Recent or a search of the host shows (getExtTemplates) a search
	// of the templates waits for the Templates tab: a search typed just
	// before the tab (TemplateBrowser.js searches 250 ms after the typing)
	// would show its result under the spinner and drop the list of before
	// (Codex's review of #1677)
	var extTabShown = false;
	var extSearchSkipped = false;

	// The index of the templates that arrives while Recent or a search of the
	// host shows waits for the Templates tab, which builds the list with it
	// (see loadDrawioTemplates)
	var extIndexSkipped = false;
	
	// Dynamic loading
	function addTemplates(smallSize)
	{
		//smallSize: Reduce template button size to fit 4 in a row
		if (smallSize != null)
		{
			w = h = smallSize? 135 : 140;
		}
		
		var first = true;
		
		//TODO support paging of external templates
		if (templates != null)
		{
			while (i0 < templates.length && (first || mxUtils.mod(i0, 30) != 0))
			{
				var tmp = templates[i0++];
				var btn = addButton(tmp.url, tmp.libs, tmp.title, tmp.tooltip? tmp.tooltip : tmp.title,
					tmp.select, tmp.imgUrl, tmp.info, tmp.onClick, tmp.preview, tmp.noImg, tmp.clibs,
					tmp.type, tmp.action, tmp.fromTextInput, tmp.svgPreview);
				
				if (first)
				{
					btn.click();
				}
				
				first = false;
			}
		}		
	};
	
	var spinner = new Spinner({
		lines: 12, // The number of lines to draw
		length: 10, // The length of each line
		width: 5, // The line thickness
		radius: 10, // The radius of the inner circle
		rotate: 0, // The rotation offset
		color: 'light-dark(#000000, #C0C0C0)', // #rgb or #rrggbb
		speed: 1.5, // Rounds per second
		trail: 60, // Afterglow percentage
		shadow: false, // Whether to render a shadow
		hwaccel: false, // Whether to use hardware acceleration
		top: '40%',
		zIndex: 2e9 // The z-index (defaults to 2000000000)
	});
	
	var createButton = mxUtils.button(createButtonLabel || mxResources.get('create'), function()
	{
		createButton.setAttribute('disabled', 'disabled');
		create();

		// A load that Create started (Google Sheets of From a sheet) enables
		// Create again once it has ended (setLoading)
		if (templateFileLoading)
		{
			enableAfterLoad = true;
		}
		else
		{
			createButton.removeAttribute('disabled');
		}
	});
	
	createButton.className = 'geBtn gePrimaryBtn';

	var magnifyImage = document.createElement('img');
	magnifyImage.setAttribute('src', Editor.magnifyImage);
	magnifyImage.setAttribute('title', mxResources.get('preview'));
	magnifyImage.className = 'geButton geRoundButton';
		
	// Shows a tooltip with the rendered template
	var loading = false;
	var wasVisible = false;
	
	function showTooltip(xml, x, y, elt, title, url, infoObj, clibs)
	{
		// Checks if dialog still visible
		if (xml != null && mxUtils.isAncestorNode(document.body, elt))
		{
			var doc = mxUtils.parseXml(xml);
			var tempNode = Editor.parseDiagramNode(doc.documentElement, null, true);
			var codec = new mxCodec(tempNode.ownerDocument);
			var model = new mxGraphModel();
			codec.decode(tempNode, model);
			var cells = model.root.children;
			
			var ww = window.innerWidth || document.documentElement.clientWidth || document.body.clientWidth;
			var wh = window.innerHeight || document.documentElement.clientHeight || document.body.clientHeight;
			
			// TODO: Use maxscreensize
			editorUi.sidebar.createTooltip(elt, cells, Math.min(ww - 120, 1000), Math.min(wh - 120, 800),
				(title != null) ? mxResources.get(title) : null,
				true, new mxPoint(x, y), true, function()
				{
					wasVisible = editorUi.sidebar.tooltip != null &&
						editorUi.sidebar.tooltip.style.display != 'none';

					if (url != null)
					{
						selectElement(elt, null, null, url, infoObj, clibs);
					}
				}, true, false);
		}
	};

	if (recentDocsCallback || searchDocsCallback)
	{
		var tabsEl = [];
		var oldTemplates = null, origCategories = null, origCustomCatCount = null;

		// The number of the last call of the host (Recent or Search): Templates
		// and every newer call make an answer that is still pending stale, so
		// that it shows nothing (Claude's review of #1677)
		var extRequest = 0;

		// The row of the list with the category of the given row of before
		// (the same list of templates, so never a row of the host in the
		// place of a category of the templates with its name), or with first
		// the row of the first category (as initUi chooses it)
		var findListRow = function(entry, first)
		{
			var info = (entry != null) ? entry.templateEntry : null;

			if (info != null || first)
			{
				var nodes = list.querySelectorAll('*');

				for (var i = 0; i < nodes.length; i++)
				{
					var e = nodes[i].templateEntry;

					if (e != null && ((first) ? !e.custom && !e.subCategory :
						e.category == info.category && e.subCategory == info.subCategory &&
						e.custom == info.custom && e.templates == info.templates))
					{
						return nodes[i];
					}
				}
			}

			return null;
		};

		var setActiveTab = function(index)
		{
			createButton.setAttribute('disabled', 'disabled');
			enableAfterLoad = false;
			
			for (var i = 0; i < tabsEl.length; i++)
			{
				if (i == index)
					tabsEl[i].className = 'geBtn gePrimaryBtn';
				else
					tabsEl[i].className = 'geBtn';
			}
		}
		
		hasTabs = true;
		var tabs = document.createElement('div');
		tabs.style.whiteSpace = 'nowrap';
		tabs.style.height = '30px';
		outer.appendChild(tabs);
		
		var templatesTab = mxUtils.button(mxResources.get('templates'), function()
		{
			// Templates while it shows keeps the grid as it is (it emptied
			// the grid and disabled Create)
			if (!extTabShown)
			{
				return;
			}

			extRequest++;
			extTabShown = false;
			spinner.stop();
			list.style.display = '';
			searchBox.style.display = '';
			div.style.left = '160px';
			setActiveTab(0);

			div.scrollTop = 0;
			div.innerText = '';
			i0 = 0;
			
			if (oldTemplates != templates || extIndexSkipped)
			{
				templates = oldTemplates;
				oldTemplates = null;

				// The list is built again only where a search of the host
				// replaced its categories, so that the chosen row stays in the
				// list with its highlight (Claude's review of #1677), or where
				// the index of the templates arrived while the host's tab
				// showed (Claude's review of #1751)
				if (categories != origCategories || extIndexSkipped)
				{
					extIndexSkipped = false;
					categories = origCategories;
					customCatCount = origCustomCatCount;

					// The rows of before are gone with the list: the chosen row
					// and the row that clearing a search of the templates goes
					// back to (resetTemplates) are the new rows of their
					// category. A row of the host, also one with the name of a
					// category of the templates (its own list of the host), has
					// none: the first category is chosen in its place. Else a
					// detached row stayed chosen (no row chosen in the list, an
					// empty grid for a row of the host), or clearing the search
					// chose it, or threw where its category is not in the list
					// (Codex's reviews of #1729 and #1737)
					var chosen = currentEntry, last = lastEntry;

					// The message of a search of the templates stays chosen
					// (filterTemplates), with the results that it shows
					var chooseRow = chosen != null && chosen.templateEntry != null;
					list.innerText = '';

					// The click on the new row shows its templates (initUi
					// clicks no row while one is chosen)
					if (chooseRow)
					{
						templates = null;
					}

					initUi();

					if (chooseRow)
					{
						var row = findListRow(chosen);

						if (row == null)
						{
							row = findListRow(null, true);
						}

						if (row != null)
						{
							row.click();
						}
					}

					lastEntry = findListRow(last);
				}
				else
				{
					addTemplates(false);
				}
			}

			// The search that was typed while the host answered
			if (extSearchSkipped)
			{
				extSearchSkipped = false;
				filterTemplates();
			}
		});

		tabsEl.push(templatesTab);
		tabs.appendChild(templatesTab);
		
		var getExtTemplates = function(isSearch)
		{
			list.style.display = 'none';
			searchBox.style.display = 'none';
			div.style.left = '30px';				
			
			setActiveTab(isSearch? -1 : 1); //deselect all of them if isSearch
			extTabShown = true;

			if (oldTemplates == null)
			{
				oldTemplates = templates;
			}
			
			// No list while the host answers: a scroll of the empty grid adds
			// nothing of the list of before under the spinner (the browser
			// fills a grid that fits, TemplateBrowser.js; the review of #1664)
			templates = null;
			i0 = 0;
			div.scrollTop = 0;
			div.innerText = '';
			spinner.spin(div);
			var request = ++extRequest;

			var callback2 = function(docList, errorMsg, searchImportCats) 
			{
				// An answer after Templates or after a newer call
				if (request != extRequest)
				{
					return;
				}

				i0 = 0;
				spinner.stop();
				templates = docList;
				searchImportCats = searchImportCats || {};
				var importListsCount = 0;
				
				for (var cat in searchImportCats)
				{
					importListsCount += searchImportCats[cat].length;
				}
				
				if (errorMsg)
				{
					div.innerText = errorMsg;
				}
				else if (docList.length == 0 && importListsCount == 0)
				{
					div.innerText = mxResources.get('noDiagrams');
				}
				else
				{
					div.innerText = '';
					
					if (importListsCount > 0)
					{
						list.style.display = '';
						div.style.left = '160px';
						list.innerText = '';

						customCatCount = 0;
						categories = {'draw.io': docList};
						
						for (var cat in searchImportCats)
						{	
							categories[cat] = searchImportCats[cat];
						}
						
						initUi();
					}
					else
					{
						addTemplates(true);
					}
				}
			}
			
			if (isSearch)
			{
				searchDocsCallback(searchInput.value, callback2);
			}
			else
			{
				recentDocsCallback(callback2);
			}
		}
		
		if (recentDocsCallback)
		{
			var recentTab = mxUtils.button(mxResources.get('recent'), function()
			{
				getExtTemplates();
			});

			tabs.appendChild(recentTab);
			tabsEl.push(recentTab);
		}
		
		if (searchDocsCallback)
		{
			var searchTab = document.createElement('span');
			searchTab.style.marginLeft = '10px';
			searchTab.innerText = mxResources.get('search') + ':';
			tabs.appendChild(searchTab);

			var searchInput = document.createElement('input');
			searchInput.style.marginRight = '10px';
			searchInput.style.marginLeft = '10px';
			searchInput.style.width = '220px';

			mxEvent.addListener(searchInput, 'keypress', function(e)
			{
				if (e.keyCode == 13)
				{
					getExtTemplates(true);
				}
			});

			tabs.appendChild(searchInput);

			var searchBtn = mxUtils.button(mxResources.get('search'), function()
			{
				getExtTemplates(true);
			});
					
			searchBtn.className = 'geBtn';

			tabs.appendChild(searchBtn);
		}
		
		setActiveTab(0);
	}
	
	var templateLibs = null;
	var templateClibs = null;
	var templateXml = null;
	var selectedElt = null;
	var templateExtUrl = null;
	var templateRealUrl = null;
	var templateInfoObj = null;
	// While a file of From a template or a Google Sheet of From a sheet
	// loads (templateFile, setLoading): nothing creates, and Create is
	// enabled again after the last load if it was enabled before or an entry
	// was chosen meanwhile. The loads can overlap, so each has its name in
	// pendingLoads and templateFileLoading is true while any is pending
	var templateFileLoading = false;
	var pendingLoads = [];
	var enableAfterLoad = false;
	// Drop the pending loads of the input of the chosen entry (the functions
	// that its loads returned, see create): another entry chosen meanwhile
	// ends them, so they open nothing and show no error (selectElement). All
	// of them, as Create can start another one before the first has begun to
	// load (the Picker of Google Sheets still opens; Codex's review of #1722)
	var entryLoadDrops = [];
	var lastAiXml = editorUi.lastGenerateXml;
	var lastAiTitle = editorUi.lastGenerateTitle;

	// Runs the action of a From Text entry for the new or current diagram
	// with the given text and choices for its dialog (the rows of a Google
	// Sheet of From a sheet, see setFromTextDialogInput), if any
	function runFromTextAction(name, input)
	{
		var action = (name != null) ? editorUi.actions.get(name) : null;

		if (action != null && action.isEnabled())
		{
			var prev = editorUi.dialog;
			action.funct();

			if (input != null && editorUi.dialog != null && editorUi.dialog != prev &&
				typeof editorUi.setFromTextDialogInput === 'function')
			{
				editorUi.setFromTextDialogInput(editorUi.dialog.container, input);
			}
		}
	};

	// cancel is called if the new file is not created (see App.createFile).
	// template is the file of From Template URL ({xml, realUrl}): it is
	// created as it is, whatever entry is selected (without the From Text
	// action, the libraries and the external document of that entry), and it
	// is not kept in the dialog, which still creates the selected entry after
	// it (eg. if the file of the URL is not created). loadedInput is the
	// input of the selected entry once it has loaded (see below)
	function create(cancel, template, loadedInput)
	{
		if (templateFileLoading)
		{
			return;
		}

		var fromUrl = template != null;
		var xml = (fromUrl) ? template.xml : templateXml;
		var realUrl = (fromUrl) ? template.realUrl : templateRealUrl;
		var libs = (fromUrl) ? null : templateLibs;
		var clibs = (fromUrl) ? null : templateClibs;
		var extUrl = (fromUrl) ? null : templateExtUrl;
		var fromTextAction = (!fromUrl && selectedElt != null) ? selectedElt.fromTextAction : null;
		// The text and choices of its dialog (eg. the example of a tile of
		// From Text), else the dialog as before
		var fromTextInput = (fromTextAction != null) ? ((loadedInput != null) ?
			loadedInput : selectedElt.fromTextInput) : null;

		// An input that loads first (Google Sheets of From a sheet picks a
		// sheet and loads its rows, getNewDialogSheetEntries in
		// TemplateBrowser.js): Create loads it, and creates with it once it
		// has loaded if the entry is still chosen and the dialog still open
		// and on top (not below a dialog of From a template › URL..., which
		// creating would close; Codex's review of #1692). Choosing another
		// entry meanwhile drops the load (entryLoadDrops)
		if (fromTextInput != null && typeof fromTextInput.load === 'function')
		{
			var loadingElt = selectedElt;
			var loaded = false;

			var drop = fromTextInput.load(function(input)
			{
				loaded = true;
				var index = mxUtils.indexOf(entryLoadDrops, drop);

				if (index >= 0)
				{
					entryLoadDrops.splice(index, 1);
				}

				if (input != null && selectedElt == loadingElt &&
					mxUtils.isAncestorNode(document.body, outer) &&
					editorUi.dialog != null && editorUi.dialog.container != null &&
					mxUtils.isAncestorNode(editorUi.dialog.container, outer))
				{
					create(cancel, null, input);
				}
			});

			if (!loaded && typeof drop === 'function')
			{
				entryLoadDrops.push(drop);
			}

			return;
		}

		if (selectedElt == generateElt && xml == null &&
			generateButton != null && generateInput != null &&
			mxUtils.trim(generateInput.value) != '')
		{
			var insertGenerated = function()
			{
				if (callback && editorUi.spinner.spin(document.body,
					mxResources.get('generate') + ' \''+
						generateInput.value + '\''))
				{
					insertWasPressed = true;
					editorUi.hideDialog();
				}
			};

			// On the previews of drawio-dev (isGeneratePreviewOnly) the
			// message of Generate shows first, over the dialog, and only
			// then the spinner and the sample as the answer, which inserts
			if (callback && editorUi.isGeneratePreviewOnly())
			{
				editorUi.showGeneratePreviewOnly(function()
				{
					// Another entry can be selected while the message shows (eg.
					// a template whose file loaded meanwhile), whose result would
					// be discarded and leave the spinner: the dialog stays open
					if (selectedElt == generateElt && mxUtils.trim(generateInput.value) != '')
					{
						// The result of a run that was in flight when Insert was
						// clicked arrived while the message showed: inserts it
						if (templateXml != null)
						{
							create();
						}
						else
						{
							insertGenerated();
							generateDiagram(false, true);
						}
					}
				});
			}
			else
			{
				insertGenerated();
				generateButton.click();
			}
		}
		else
		{
			if (insertWasPressed)
			{
				editorUi.spinner.stop();
			}

			if (extUrl && openExtDocCallback != null)
			{
				if (!showName && !insertWasPressed)
				{
					editorUi.hideDialog();
				}
				
				openExtDocCallback(extUrl, templateInfoObj, nameInput.value);
			}
			else if (callback)
			{
				if (!showName && !insertWasPressed)
				{
					editorUi.hideDialog();
				}

				callback(xml, nameInput.value, realUrl, libs);
				runFromTextAction(fromTextAction, fromTextInput);
			}
			else
			{
				var title = nameInput.value;
					
				if (title != null && title.length > 0)
				{
					var target = createMode;

					// Chooses where the file is created and passes the storage,
					// the folder and the name to fn: Google Drive and OneDrive
					// ask in SaveDialog (which stays open below what comes
					// next), other storages pick a folder if they have one
					var choose = function(fn)
					{
						if (target == App.MODE_GOOGLE || target == App.MODE_ONEDRIVE)
						{
							var dlg = new SaveDialog(editorUi, title, mxUtils.bind(this, function(input, mode, folderId)
							{
								fn(mode, folderId, input.value);
							}), null, null, null, null, target);

							editorUi.showDialog(dlg.container, 420, 162, true, false);
							dlg.init();
						}
						else
						{
							editorUi.pickFolder(target, function(folderId)
							{
								fn(target, folderId, title);
							}, target != App.MODE_GOOGLE ||
								editorUi.stateArg == null ||
								editorUi.stateArg.folderId == null);
						}
					};

					// Creates the file with the given data and runs the given
					// action of a From Text entry for it. cancel is called if
					// the file is not created (see App.createFile), overwrite
					// is the version of a file that the user has confirmed to
					// replace (see App.checkNewFile), input the text and the
					// choices of the dialog of the action (see runFromTextAction).
					var save = function(mode, folderId, filename, data, action, cancel, overwrite, input)
					{
						editorUi.createFile(filename, data, (libs != null &&
							libs.length > 0) ? libs : null, mode, function()
						{
							if (!insertWasPressed)
							{
								editorUi.hideDialog();
							}

							// Opens the dialog of a From Text entry for the new file
							runFromTextAction(action, input);
						}, null, folderId, null, (clibs != null &&
							clibs.length > 0) ? clibs : null,
							null, cancel, overwrite);
					};

					// New is still open (to go back to it)
					var isOpen = function()
					{
						return mxUtils.isAncestorNode(document.body, outer);
					};

					// With a file open, the new file may open in a new window (see
					// App.fileCreated), which would not run the action, so the
					// dialog of a From Text entry is shown here first and the
					// file is created with the diagram that it inserts
					// (showNewFileFromTextDialog). The storage, the folder and
					// the name are chosen and checked before (checkNewFile): a
					// file of the same name is replaced or the name is changed
					// before anything is entered, and if the file is not created
					// after all (eg. a question of the storage is cancelled),
					// the dialog is shown again with what was entered.
					var fromText = function(mode, folderId, filename, overwrite)
					{
						var show = function(input)
						{
							return editorUi.showNewFileFromTextDialog(fromTextAction, function(xml, back)
							{
								var cancel = function()
								{
									if (isOpen())
									{
										back();
									}
								};

								// The file picker of the device needs a click, and the
								// click in the dialog has expired after a few seconds
								// (eg. after a parse or a layout), so Create asks for
								// one again (Google Drive and OneDrive ask in SaveDialog)
								// (Escape goes back to the dialog as Cancel)
								if (mode == App.MODE_DEVICE && EditorUi.nativeFileSupport &&
									(navigator.userActivation == null || !navigator.userActivation.isActive))
								{
									editorUi.confirmOrCancel(mxResources.get('createNewDiagram') + ': ' + filename, function()
									{
										save(mode, folderId, filename, xml, null, cancel, overwrite);
									}, cancel, mxResources.get('create'), mxResources.get('cancel'));
								}
								else
								{
									save(mode, folderId, filename, xml, null, cancel, overwrite);
								}
							}, filename, input);
						};

						if (!show(fromTextInput))
						{
							save(mode, folderId, filename, xml, fromTextAction, null, overwrite, fromTextInput);
						}
					};

					choose(function(mode, folderId, filename)
					{
						if (fromTextAction != null && editorUi.getCurrentFile() != null &&
							mxUtils.indexOf(EditorUi.newFileFromTextActions, fromTextAction) >= 0 &&
							typeof editorUi.checkNewFile === 'function')
						{
							// One check at a time: Create clicked again while the
							// name is checked does nothing (each check opens a dialog)
							if (checkingName)
							{
								return;
							}

							// The answer can come after New or the dialog of the
							// check (SaveDialog) is closed (eg. the storage is slow):
							// nothing asks or opens for it then
							var dialog = editorUi.dialog;
							var active = function()
							{
								return isOpen() && editorUi.dialog == dialog;
							};

							checkingName = true;

							editorUi.checkNewFile(mode, folderId, filename, function(overwrite)
							{
								checkingName = false;

								if (active())
								{
									fromText(mode, folderId, filename, overwrite);
								}
							}, function()
							{
								checkingName = false;

								// Back to the name (in SaveDialog if it is open)
								if (isOpen() && editorUi.dialog != null &&
									editorUi.dialog.container != null &&
									mxUtils.isAncestorNode(editorUi.dialog.container, outer))
								{
									nameInput.focus();
									Editor.selectFilename(nameInput);
								}
							}, active);
						}
						// The file picker of the device needs a click, and the
						// click on Create has expired while the input of the
						// entry loaded (a Google Sheet, see above), so Create
						// asks for one again (Claude's review of #1692)
						else if (loadedInput != null && mode == App.MODE_DEVICE &&
							EditorUi.nativeFileSupport && (navigator.userActivation == null ||
							!navigator.userActivation.isActive))
						{
							editorUi.confirmOrCancel(mxResources.get('createNewDiagram') + ': ' + filename, function()
							{
								save(mode, folderId, filename, xml, fromTextAction, cancel, null, fromTextInput);
							}, cancel, mxResources.get('create'), mxResources.get('cancel'));
						}
						else
						{
							save(mode, folderId, filename, xml, fromTextAction, cancel, null, fromTextInput);
						}
					});
				}
			}
		}
	};
	
	var div = document.createElement('div');
	div.style.border = '1px solid light-dark(var(--border-color), var(--dark-border-color))';
	div.style.position = 'absolute';
	div.style.left = '160px';
	div.style.right = '34px';
	var divTop = (showName) ? 72 : 40;
	divTop += hasTabs? 30 : 0;
	div.style.top = divTop + 'px';
	div.style.bottom = '68px';
	div.style.margin = '6px 0 0 -1px';
	div.style.padding = '6px';
	div.style.overflow = 'auto';
	
	var searchBox = document.createElement('div');
	searchBox.style.cssText = 'position:absolute;left:30px;width:128px;top:' + divTop +
		'px;height:22px;margin-top: 6px;white-space: nowrap;';
	var tmplSearchInput = document.createElement('input');
	tmplSearchInput.style.cssText = 'width:105px;height:16px;' +
		'border:1px solid light-dark(var(--border-color), var(--dark-border-color));' +
		'padding: 3px 20px 3px 3px;font-size: 12px;border-radius:0px;';
	tmplSearchInput.setAttribute('placeholder', mxResources.get('search'));
	tmplSearchInput.setAttribute('type', 'text');
	searchBox.appendChild(tmplSearchInput);
	
	var cross = document.createElement('img');
	cross.setAttribute('src', Editor.magnifyImage);
	cross.setAttribute('title', mxResources.get('search'));
	cross.className = 'geAdaptiveAsset';
	cross.style.position = 'relative';
	cross.style.cursor = 'pointer';
	cross.style.opacity = '0.5';
	cross.style.height = '16px';
	cross.style.left = '-20px';
	cross.style.top = '4px';
	searchBox.appendChild(cross);
	
	mxEvent.addListener(cross, 'click', function()
	{
		if (cross.getAttribute('src') != Editor.magnifyImage)
		{
			cross.setAttribute('src', Editor.magnifyImage);
			cross.setAttribute('title', mxResources.get('search'));
			cross.setAttribute('tabindex', '-1');
			tmplSearchInput.value = '';
			resetTemplates();
		}

		tmplSearchInput.focus();
	});

	// A control for the keyboard only while it resets the search
	Editor.initKeyboardButton(cross);
	cross.setAttribute('tabindex', '-1');
	
	mxEvent.addListener(tmplSearchInput, 'keydown', mxUtils.bind(this, function(evt)
	{
		if (evt.keyCode == 13 /* Enter */)
		{
			filterTemplates();
			mxEvent.consume(evt);
		}
	}));
	
	function updateSearchIcon()
	{
		if (tmplSearchInput.value == '')
		{
			cross.setAttribute('src', Editor.magnifyImage);
			cross.setAttribute('title', mxResources.get('search'));
			cross.setAttribute('tabindex', '-1');
		}
		else
		{
			cross.setAttribute('src', Editor.crossImage);
			cross.setAttribute('title', mxResources.get('reset'));
			cross.setAttribute('tabindex', '0');
		}
	};

	mxEvent.addListener(tmplSearchInput, 'keyup', updateSearchIcon);

	// Search terms to be applied after the template index was loaded
	var pendingSearch = null;
	var templatesReady = false;

	/**
	 * Shows the templates that match the given search terms. The search
	 * is applied after the template index was loaded.
	 */
	this.searchTemplates = function(terms)
	{
		if (!compact)
		{
			tmplSearchInput.value = terms;
			updateSearchIcon();

			if (templatesReady)
			{
				filterTemplates();
			}
			else
			{
				pendingSearch = terms;
			}
		}
	};

	divTop += 23;

	var list = document.createElement('div');
	list.style.cssText = 'position:absolute;left:30px;width:128px;top:' + divTop +
		'px;bottom:68px;margin-top:6px;overflow:auto;' +
		'border:1px solid light-dark(var(--border-color), var(--dark-border-color));';
	
	mxEvent.addListener(div, 'scroll', function()
	{
		if (editorUi.sidebar != null)
		{
			editorUi.sidebar.hideTooltip();
		}
	});
	
	var w = 140;
	var h = w;
	var generateElt = null;
	var generateBackground = (editorUi.lastGenerateBackground != null) ?
		editorUi.lastGenerateBackground : 'url(' + Editor.thinSparklesImage + ')';
	
	var generateForm = document.createElement('div');
	generateForm.className = 'geGenerateDiagramForm';
	generateForm.style.position = 'absolute';
	generateForm.style.width = '100%';
	generateForm.style.height = '100%';

	var generatePreview = document.createElement('div');
	generatePreview.className = 'geTemplatePreview geAdaptiveAsset';
	generatePreview.style.backgroundImage = generateBackground

	// Ends the pending loads of the input of the chosen entry: their results
	// or errors are dropped, also if that entry is chosen again before they
	// answer (Codex's review of #1692 and #1722). Used where another entry is
	// chosen (selectElement) and where the chosen tile is gone (deselectAction)
	function dropEntryLoads()
	{
		if (entryLoadDrops.length > 0)
		{
			var drops = entryLoadDrops;
			entryLoadDrops = [];

			for (var i = 0; i < drops.length; i++)
			{
				drops[i]();
			}
		}
	};

	function selectElement(elt, xml, libs, extUrl, infoObj, clibs, realUrl)
	{
		if (selectedElt != elt)
		{
			// The loads of the input of the entry of before end
			dropEntryLoads();

			if (selectedElt != null)
			{
				selectedElt.classList.remove('geTemplateSelected');
				selectedElt.classList.remove('geTemplateHasPreview');

				if (selectedElt.templateControl != null)
				{
					selectedElt.templateControl.setAttribute('aria-pressed', 'false');
				}

				if (selectedElt == generateElt)
				{
					generateForm.style.display = 'none';
					generatePreview.style.display = '';
					editGenerate.style.visibility = 'hidden';
					magnifyGenerate.style.visibility = (lastAiXml != null) ? 'visible' : 'hidden';
				}
			}

			if (elt == generateElt)
			{
				// While a run is in flight the tile is that run, not the result
				// of earlier in the session: Insert inserts its result (create)
				xml = (generatingDiagram) ? null : lastAiXml;
				
				if (generatingDiagram)
				{
					generateForm.style.display = 'none';
					generatePreview.style.display = '';
					editGenerate.style.visibility = 'hidden';
					magnifyGenerate.style.visibility = 'hidden';
				}
				else if (xml != null)
				{
					magnifyGenerate.style.visibility = 'visible';
					magnifyGenerate.style.visibility = (lastAiXml != null) ? 'visible' : 'hidden';
					editGenerate.style.visibility = 'visible';
				}
				else
				{
					generateForm.style.display = '';
					editGenerate.style.visibility = 'hidden';
					magnifyGenerate.style.visibility = 'hidden';
				}
			}

			if (templateFileLoading)
			{
				enableAfterLoad = true;
			}
			else
			{
				createButton.removeAttribute('disabled');
			}

			templateXml = xml;
			templateLibs = libs;
			templateClibs = clibs;
			selectedElt = elt;
			templateExtUrl = extUrl;
			templateRealUrl = realUrl;
			templateInfoObj = infoObj;

			selectedElt.classList.add('geTemplateSelected');

			if (selectedElt.templateControl != null)
			{
				selectedElt.templateControl.setAttribute('aria-pressed', 'true');
			}

			// Class replaces :has(div) in the CSS, which restyled the
			// page after every change of the DOM
			if (selectedElt.getElementsByTagName('div').length > 0)
			{
				selectedElt.classList.add('geTemplateHasPreview');
			}
			
			return true;
		}
		else
		{
			return false;
		}
	};

	// Chooses nothing and disables Create where the chosen tile is gone with
	// its action, eg. an example of From Mermaid that a search removed from
	// the grid: Create would open the dialog of that example, which the grid
	// no longer shows (Codex's review of #1675). Tiles of a template keep
	// their choice, as before. The loads of the input of the tile end as
	// where another entry is chosen (dropEntryLoads): the spinner of a Google
	// Sheet stopped only once its export answered (Codex's review of #1729)
	function deselectAction()
	{
		if (selectedElt != null && selectedElt.fromTextAction != null &&
			!mxUtils.isAncestorNode(document.body, selectedElt))
		{
			dropEntryLoads();

			selectedElt.classList.remove('geTemplateSelected');
			selectedElt.classList.remove('geTemplateHasPreview');

			if (selectedElt.templateControl != null)
			{
				selectedElt.templateControl.setAttribute('aria-pressed', 'false');
			}

			selectedElt = null;
			templateXml = null;
			templateLibs = null;
			templateClibs = null;
			templateExtUrl = null;
			templateRealUrl = null;
			templateInfoObj = null;
			enableAfterLoad = false;
			createButton.setAttribute('disabled', 'disabled');
		}
	};

	var generateInput = document.createElement('textarea');
	generateInput.setAttribute('placeholder', mxResources.get('describeYourDiagram'));
	generateInput.className = 'geGenerateDiagramDescription';

	var generateButton = document.createElement('button');
	generateButton.className = 'geBtn gePrimaryBtn geGenerateDiagramButton';
	generateButton.setAttribute('disabled', 'disabled');
	generateButton.setAttribute('title', mxResources.get('ok'));
	mxUtils.write(generateButton, mxResources.get('ok'));

	var magnifyGenerate = magnifyImage.cloneNode(true);
	magnifyGenerate.style.display = 'none';
	var generatePreviewWasVisible = false;

	var mouseDownHandler = function(evt)
	{
		generatePreviewWasVisible = editorUi.sidebar.tooltip != null &&
			editorUi.sidebar.tooltip.style.display != 'none';
	};

	var mouseUpHandler = function(evt)
	{
		if (!generatePreviewWasVisible && lastAiXml != null)
		{
			var previewXml = '<mxfile><diagram>' + Graph.compress(lastAiXml) + '</diagram></mxfile>';
			showTooltip(previewXml, mxEvent.getClientX(evt),
				mxEvent.getClientY(evt), generateElt,
				lastAiTitle);
		}
	};
	
	mxEvent.addGestureListeners(magnifyGenerate, mouseDownHandler, null, mouseUpHandler);
	
	var editGenerate = magnifyImage.cloneNode(true);
	editGenerate.setAttribute('src', Editor.editImage);
	editGenerate.setAttribute('title', mxResources.get('edit'));
	editGenerate.style.visibility = 'hidden';
	editGenerate.style.left = '0px';

	var helpGenerate = magnifyImage.cloneNode(true);
	helpGenerate.setAttribute('src', Editor.helpImage);
	helpGenerate.setAttribute('title', mxResources.get('help'));

	mxEvent.addListener(helpGenerate, 'click', function(evt)
	{
		editorUi.openLink('https://www.drawio.com/blog/write-query-generate-diagram');
		mxEvent.consume(evt);
	});
	
	generateForm.appendChild(generateInput);
	generateForm.appendChild(generateButton);
	generateForm.appendChild(helpGenerate);
	generateForm.style.display = 'none';

	function createGenerate()
	{
		// Keeps the state of a run in flight (also for a double click on the
		// tile and Enter on its name), whose result is otherwise discarded
		if (generatingDiagram)
		{
			return;
		}

		generateForm.style.display = '';
		generatePreview.style.display = 'none';
		editGenerate.style.visibility = 'hidden';
		magnifyGenerate.style.visibility = 'hidden';
		generateInput.focus();

		if (mxClient.IS_GC || mxClient.IS_FF || document.documentMode >= 5)
		{
			generateInput.select();
		}
		else
		{
			document.execCommand('selectAll', false, null);
		}
	};

	mxEvent.addListener(editGenerate, 'click', createGenerate);

	function updateGenerateButtonState()
	{
		if (generateInput.value != '')
		{
			generateButton.removeAttribute('disabled');
		}
		else
		{
			generateButton.setAttribute('disabled', 'disabled');
		}
	};

	mxEvent.addListener(generateInput, 'input', updateGenerateButtonState);

	function resetPreview()
	{
		generatePreview.style.backgroundImage = generateBackground;
		generatePreview.style.backgroundSize = 'contain';
	};

	function stopInput()
	{
		resetPreview();
		generateForm.style.display = 'none';
		generatePreview.style.display = '';
		editGenerate.style.visibility = 'visible';
		magnifyGenerate.style.visibility = 'visible';
	};

	var generatingDiagram = false;
	var generateRequest = null;
	// True once the dialog is hidden (a file of a template that arrives
	// after that changes nothing, see activate)
	var dialogHidden = false;

	// Cancels the pending request when the dialog is closed unless the
	// dialog was hidden to insert the result after it was generated
	var hideDialogListener = function(sender, evt)
	{
		var dlg = evt.getProperty('dialog');

		if (dlg != null && dlg.container != null &&
			mxUtils.isAncestorNode(dlg.container, outer))
		{
			// Removed after the event: a listener removed while the event is
			// fired makes mxEventSource.fireEvent skip the next one, such as
			// the end of the load of a sheet (pickNewDialogSheet), whose
			// spinner kept turning after Insert › Template was closed
			// (Claude's and Codex's review of #1692,
			// TemplateBrowser.removeHideDialogListener)
			window.setTimeout(function()
			{
				editorUi.editor.removeListener(hideDialogListener);
			}, 0);

			dialogHidden = true;

			if (generateRequest != null && !insertWasPressed)
			{
				generateRequest.abort();
				generateRequest = null;
				generatingDiagram = false;
			}
		}
	};

	editorUi.editor.addListener('hideDialog', hideDialogListener);

	function startGenerating()
	{
		generatingDiagram = true;

		// The result of earlier in the session is no longer the selection of
		// the tile, so that Insert while the run is in flight inserts the
		// result of this run (create)
		if (selectedElt == generateElt)
		{
			templateXml = null;
		}

		generatePreview.style.backgroundImage = 'url(' + Editor.spinImage + ')';
		generatePreview.style.backgroundSize = '12px 12px';
		generatePreview.style.display = '';
		generateForm.style.display = 'none';
	};

	// noticeShown is true if the message of the previews was shown already
	// (Insert with a prompt, see create)
	function generateDiagram(cancel, noticeShown)
	{
		if (generatingDiagram)
		{
			return;
		}

		var desc = mxUtils.trim(generateInput.value);

		// The previews of drawio-dev show Generate for testing only
		// (isGeneratePreviewOnly): the message first, then the sample as
		// the answer of the hosted service
		if (!cancel && desc != '' && !noticeShown && editorUi.isGeneratePreviewOnly())
		{
			editorUi.showGeneratePreviewOnly(function()
			{
				generateDiagram(false, true);
			});
		}
		else if (!cancel && desc != '')
		{
			startGenerating();

			var request = editorUi.generateOpenAiMermaidDiagram(desc, function(xml)
			{
				generatingDiagram = false;
				generateRequest = null;

				if (selectedElt == generateElt && generateForm.style.display == 'none')
				{
					generateBackground = 'url(' + Editor.createSvgDataUri(
						mxUtils.getXml(editorUi.getSvgForXml(xml))) + ')';
					generateElt.setAttribute('title', desc);
					magnifyGenerate.style.display = '';
					templateXml = xml;
					lastAiXml = xml;
					lastAiTitle = desc;
					editorUi.lastGenerateXml = xml;
					editorUi.lastGenerateTitle = desc;
					editorUi.lastGenerateBackground = generateBackground;
					stopInput();

					if (insertWasPressed)
					{
						create();
					}
				}
				else
				{
					// Removes progress icon if the result was discarded
					resetPreview();
				}
			}, mxUtils.bind(this, function(e)
			{
				generatingDiagram = false;
				generateRequest = null;
				resetPreview();

				if (selectedElt == generateElt)
				{
					generateForm.style.display = '';
					generatePreview.style.display = 'none';
					editGenerate.style.visibility = 'hidden';
					magnifyGenerate.style.visibility = 'hidden';

					if (e != null && e.retry != null)
					{
						// Restores progress state for retry so that the
						// success handler above accepts the result
						var retry = e.retry;

						e.retry = function()
						{
							startGenerating();
							generateRequest = request;
							retry();
						};
					}

					editorUi.handleError(e);
				}
			}));

			// Keeps the request if the callbacks were invoked synchronously
			if (generatingDiagram)
			{
				generateRequest = request;
			}
		}
		else if (lastAiTitle != null)
		{
			generateInput.value = lastAiTitle;

			// The tile shows the result of earlier in the session again, which
			// Insert inserts, also after a run that failed (startGenerating)
			if (selectedElt == generateElt)
			{
				templateXml = lastAiXml;
			}

			stopInput();
		}
	};

	mxEvent.addListener(generateButton, 'click', function()
	{
		generateDiagram();
	});	

	mxEvent.addListener(generateInput, 'keydown', function(evt)
	{
		if (evt.keyCode == 13 && !mxEvent.isShiftDown(evt))
		{
			generateDiagram();
			mxEvent.consume(evt);
		}
		else if (evt.keyCode == 27)
		{
			generateDiagram(true);
			mxEvent.consume(evt);
		}
	});

	// fromTextInput is the text and the choices of the dialog of the action
	// (see runFromTextAction; the types of From Text in the browser of
	// TemplateBrowser.js)
	function addButton(url, libs, title, tooltip, select, imgUrl, infoObj, onClick, preview, noImg, clibs, templateType, action,
		fromTextInput, svgPreview)
	{
		var elt = null;

		// Image of this template, previews of other templates must not use it
		var extImg = null;

		// Selects the template for the keyboard, and creates the diagram if the
		// argument is true
		var keyFn = null;

		if (templateType != 'generative' || generateElt == null)
		{
			elt = document.createElement('div');
			elt.className = 'geTemplate';

			// Action to run after creating a blank diagram (see create)
			elt.fromTextAction = action;

			if (action != null && fromTextInput != null)
			{
				elt.fromTextInput = fromTextInput;
			}

			var xmlData = null, realUrl = url;
			
			if (title != null)
			{
				elt.setAttribute('title', mxResources.get(title, null, title));
			}
			else if (tooltip != null && tooltip.length > 0)
			{
				elt.setAttribute('title', tooltip);
			}
		}
		else
		{
			elt = generateElt;
		}
			
		function loadXmlData(url, callback)
		{
			if (xmlData == null)
			{
				realUrl = url;
		
				if (/^https?:\/\//.test(realUrl))
				{
					realUrl = editorUi.editor.isCorsEnabledForUrl(realUrl) ? realUrl :
						PROXY_URL + '?url=' + encodeURIComponent(realUrl);
				}
				else
				{
					realUrl = TEMPLATE_PATH + '/' + realUrl;
				}
				
				mxUtils.get(realUrl, mxUtils.bind(this, function(req)
				{
					if (req.getStatus() >= 200 && req.getStatus() <= 299)
					{
						xmlData = req.getText();
						callback(xmlData, realUrl);
					}
					else
					{
						callback(xmlData, realUrl);	
					}				
				}));
			}
			else
			{
				callback(xmlData, realUrl);
			}
		};

		function loadTooltip(evt, tooltipTitle)
		{
			if (url != null && !loading && editorUi.sidebar.currentElt != elt)
			{
				editorUi.sidebar.hideTooltip();
				
				if (extImg != null)
				{
					// Create a diagram with the image to use the same code
					// Note: Without compression it doesn't work for some reason. Find out why later
					var xml = '<mxfile><diagram>' + Graph.compress('<mxGraphModel><root><mxCell id="0"/><mxCell id="1" parent="0"/>' +
						'<mxCell id="2" value="" style="shape=image;image=' + mxUtils.htmlEntities(extImg.src) +
						';imageAspect=1;" parent="1" vertex="1">' +
						'<mxGeometry width="' + extImg.naturalWidth + '" height="' + extImg.naturalHeight + '" as="geometry" />' +
						'</mxCell></root></mxGraphModel>') + '</diagram></mxfile>';
					showTooltip(xml, mxEvent.getClientX(evt), mxEvent.getClientY(evt),
						elt, title, url, infoObj, clibs);
					return;
				}
				
				editorUi.sidebar.currentElt = elt;
				loading = true;
				
				loadXmlData(url, function(xml)
				{
					if (loading && editorUi.sidebar.currentElt == elt)
					{
						try
						{
							showTooltip(xml, mxEvent.getClientX(evt),
								mxEvent.getClientY(evt), elt,
								tooltipTitle);
						}
						catch (e)
						{
							editorUi.sidebar.currentElt = null;
							editorUi.handleError(e);
						}
					}
					
					loading = false;
				});
			}
			else
			{
				editorUi.sidebar.hideTooltip();
			}
		};

		var span = document.createElement('span');
		span.className = 'geAdaptiveAsset';
		mxUtils.write(span, mxResources.get(title, null, title));

		if (imgUrl != null)
		{
			elt.style.display = 'inline-flex';
			elt.style.justifyContent = 'center';
			elt.style.alignItems = 'center';
			var img = document.createElement('img');
			img.setAttribute('src', imgUrl);
			img.setAttribute('alt', tooltip);
			img.style.maxWidth = w + 'px';
			img.style.maxHeight = h + 'px';
			extImg = img;
			
			var fallbackImgUrl = imgUrl.replace('.drawio.xml', '').replace('.drawio', '').replace('.xml', '');
			elt.appendChild(img);
			
			img.onerror = function()
			{
				if (this.src != fallbackImgUrl)
				{
					this.src = fallbackImgUrl;
				}
				else
				{
					this.src = Editor.errorImage;
					this.onerror = null;
				}
			};
			
			mxEvent.addGestureListeners(elt, mxUtils.bind(this, function(evt)
			{
				selectElement(elt, null, null, url, infoObj, clibs);
			}), null, null);
			
			mxEvent.addListener(elt, 'dblclick', function(evt)
			{
				create();
				mxEvent.consume(evt);
			});

			keyFn = function(doCreate)
			{
				selectElement(elt, null, null, url, infoObj, clibs);

				if (doCreate)
				{
					create();
				}
			};
		}
		else if (!noImg && url != null && url.length > 0)
		{
			var png = preview || (TEMPLATE_PATH + '/' + url.substring(0, url.length - 4) + '.png');
			var svg = (preview == null && svgPreview) ? TEMPLATE_PATH + '/' +
				url.substring(0, url.length - 4) + '.svg' : null;
			// An element of its own, not a clone of the preview of Generate
			// (generatePreview), whose inline style is the spinner of a run
			// at 12 × 12 px while it runs (startGenerating), so the tiles of
			// a category shown then drew their pictures at that size
			// (Claude's review of #1862)
			var preview = document.createElement('div');
			preview.className = 'geTemplatePreview geAdaptiveAsset';
			elt.appendChild(preview);
			NewDialog.setTemplatePreview(preview, png, svg);
			
			if (title != null)
			{
				elt.appendChild(span);
			}
			
			function activate(doCreate)
			{
				if (spinner.spin(div))
				{
					loadXmlData(url, function(xml, realUrl)
					{
						spinner.stop();

						// A file that arrives after Insert of Generate hid the dialog
						// (insertWasPressed) changes nothing: selecting it would
						// discard the result of Generate and leave its spinner.
						// Nor does one that arrives after the dialog was hidden
						// otherwise, eg. by Insert of a result of Generate that
						// arrived while the file loaded: Enter or a double click
						// would insert it as a second diagram (dialogHidden)
						if (xml != null && !insertWasPressed && !dialogHidden)
						{
							selectElement(elt, xml, libs, null, null, clibs, realUrl);
							
							if (doCreate)
							{
								create();
							}
						}
					});
				}
			};
			
			mxEvent.addGestureListeners(elt, mxUtils.bind(this, function(evt)
			{
				activate();
			}), null, null);

			mxEvent.addListener(elt, 'dblclick', function(evt)
			{
				activate(true);
				mxEvent.consume(evt);
			});

			keyFn = activate;
		}
		else
		{
			elt.appendChild(span);

			if (templateType == 'generative' && generateElt == null)
			{
				elt.appendChild(generatePreview);
				elt.appendChild(generateForm);
				elt.appendChild(magnifyGenerate);
				elt.appendChild(editGenerate);
				generateElt = elt;

				// Restores last generated diagram from this session
				if (lastAiXml != null)
				{
					elt.setAttribute('title', lastAiTitle);
					generateInput.value = lastAiTitle;
					updateGenerateButtonState();
					magnifyGenerate.style.display = '';
				}
			}

			if (select)
			{
				selectElement(elt);
			}

			if (onClick != null)
			{
				mxEvent.addGestureListeners(elt, null, null, mxUtils.bind(this, function(evt)
				{
					selectElement(elt, null, null, url, infoObj);
				}));
				
				mxEvent.addListener(elt, 'click', onClick);
			}
			else
			{
				mxEvent.addListener(elt, 'click', function(evt)
				{
					if (selectElement(elt, null, null, url, infoObj) && templateType == 'generative')
					{
						// Keeps the state of a run in flight (selectElement)
						if (lastAiXml == null && !generatingDiagram)
						{
							createGenerate();
						}
					}
				});

				mxEvent.addListener(elt, 'dblclick', function(evt)
				{
					if (templateType != 'generative')
					{
						create();
					}
					else if (generateForm.style.display == 'none')
					{
						createGenerate();
					}

					mxEvent.consume(evt);
				});
			}

			// Like a click and a double click with the mouse
			keyFn = function(doCreate)
			{
				if (onClick != null)
				{
					selectElement(elt, null, null, url, infoObj);
				}

				Editor.clickWithKeyboard(elt);

				if (doCreate)
				{
					elt.dispatchEvent(new MouseEvent('dblclick',
						{bubbles: true, cancelable: true}));
				}
			};
		}

		// Templates are buttons for the keyboard: Space selects them like a click
		// and Enter creates the diagram like a double click, also after a click.
		// The name of the generative template is the control, as its form has
		// other controls.
		var control = (templateType == 'generative') ? span : elt;
		elt.templateControl = control;
		control.setAttribute('aria-pressed', (selectedElt == elt) ? 'true' : 'false');

		Editor.initKeyboardButton(control, function(evt)
		{
			keyFn(evt.keyCode == 13 /* Enter */);
		}, true);

		if (control != elt)
		{
			Editor.addFocusRing(control, elt);
		}

		// Adds preview button (the preview is a tooltip of the sidebar,
		// which chromeless and destroyed UIs do not have)
		if (url != null && editorUi.sidebar != null)
		{
			var magnify = magnifyImage.cloneNode(true);
			elt.appendChild(magnify);
			
			mxEvent.addGestureListeners(magnify, mxUtils.bind(this, function(evt)
			{
				wasVisible = editorUi.sidebar.currentElt == elt;
			}), null, null);
			
			mxEvent.addListener(magnify, 'click', mxUtils.bind(this, function(evt)
			{
				if (!wasVisible)
				{
					loadTooltip(evt, (title != null) ? title : tooltip);
				}
				
				mxEvent.consume(evt);
			}));
		}

		div.appendChild(elt);
		return elt;
	};

	var categories = {}, subCategories = {}, customCats = {};
	var customCatCount = 0, firstInitUi = true;
	var currentEntry = null, lastEntry = null;

	// Adds local basic templates
	categories['basic'] = noBlank? [] : [{title: 'blankDiagram'}];
	var templates = categories['basic'];

	// The tile sends its prompt to the hosted service of draw.io only
	// (generateOpenAiMermaidDiagram in generateDiagram), so it is offered
	// where the chat offers that service: not where aiActions leaves out
	// createPublic or a model with its own key is set up, nor where Generate
	// has no backend at all (Codex's review of #1916; the links that
	// generate check the same in App.js)
	if (Editor.enableAi &&
		editorUi.getServiceName() == 'draw.io' &&
		editorUi.isPublicGenerateEnabled())
	{
		categories['basic'].push({title: 'generate', type: 'generative'});
	}

	// Blank diagrams that open the dialog for creating a diagram from text
	if (showFromText && !compact)
	{
		var fromText = [];
		var addFromText = function(title, action)
		{
			if (editorUi.actions.get(action) != null)
			{
				fromText.push({title: title, action: action});
			}
		};

		if (EditorUi.isMermaidSupported())
		{
			addFromText('mermaid', 'mermaid');
		}

		addFromText('formatSql', 'formatSql');
		addFromText('csv', 'csv');
		addFromText('plantUml', 'plantUml');
		addFromText('text', 'fromText');

		if (fromText.length > 0)
		{
			categories['fromText'] = fromText;
		}
	}
	
	function resetTemplates()
	{
		if (lastEntry != null)
		{
			lastEntry.click();
			lastEntry = null;
		}
	};
	
	function filterTemplates()
	{
		// Waits for the Templates tab (see extTabShown)
		if (extTabShown)
		{
			extSearchSkipped = true;

			return;
		}

		var searchTerms = tmplSearchInput.value;

		if (searchTerms == '')
		{
			resetTemplates();
			return;
		}
		
		if (NewDialog.tagsList[templateFile] == null)
		{
			// Null prototype: tags come from the template index and from custom
			// template titles supplied by the embedding page
			var tagsList = Object.create(null);
			
			for (var cat in categories)
			{
				if (categories[cat].content == null)
				{
					var templateList = categories[cat];
					
					for (var i = 0; i < templateList.length; i++)
					{
						var temp = templateList[i];
						
						if (temp.tags != null)
						{
							var tags = temp.tags.toLowerCase().split(';');
							
							for (var j = 0; j < tags.length; j++)
							{
								if (tagsList[tags[j]] == null)
								{
									tagsList[tags[j]] = [];
								}
								
								tagsList[tags[j]].push(temp);
							}
						}
					}
				}
			}
			
			NewDialog.tagsList[templateFile] = tagsList;
		}

		var tmp = searchTerms.toLowerCase().split(' ');
		tagsList = NewDialog.tagsList[templateFile];
		
		if (customCatCount > 0 && tagsList.__tagsList__ == null)
		{
			for (var cat in customCats)
			{
				var templateList = customCats[cat];
				
				for (var i = 0; i < templateList.length; i++)
				{
					var temp = templateList[i];
					var tags = temp.title.split(' ');
					tags.push(cat);
					
					for (var j = 0; j < tags.length; j++)
					{
						var tag = tags[j].toLowerCase();
						
						if (tagsList[tag] == null)
						{
							tagsList[tag] = [];
						}
						
						tagsList[tag].push(temp);
					}
				}				
			}
			
			tagsList.__tagsList__ = true;
		}
		
		var results = [], resMap = Object.create(null), index = 0;

		for (var i = 0; i < tmp.length; i++)
		{
			if (tmp[i].length > 0)
			{
				var list = tagsList[tmp[i]];
				var tmpResMap = Object.create(null);
				results = [];

				if (list != null)
				{
					for (var j = 0; j < list.length; j++)
					{
						var temp = list[j];

						// ANDing terms, once per template if a tag
						// is repeated (eg. Sequence;Diagram;Sequence)
						if (tmpResMap[temp.url] == null &&
							(index == 0) == (resMap[temp.url] == null))
						{
							tmpResMap[temp.url] = true;
							results.push(temp);
						}
					}
				}
				
				resMap = tmpResMap;
				index++;
			}
		}
		
		div.scrollTop = 0;
		div.innerText = '';
		i0 = 0;
		var msgDiv = document.createElement('div');
		msgDiv.style.padding = '6px';
		msgDiv.style.whiteSpace = 'nowrap';
		msgDiv.style.overflow = 'hidden';
		msgDiv.style.textOverflow = 'ellipsis';
		var temp = mxResources.get(results.length == 0 ?
			'noResultsFor' : 'resultsFor', [searchTerms]);
		msgDiv.setAttribute('title', temp);
		mxUtils.write(msgDiv, temp);
		div.appendChild(msgDiv);

		if (currentEntry != null && lastEntry == null)
		{
			currentEntry.style.backgroundColor = '';
			lastEntry = currentEntry;
			currentEntry = msgDiv; //To prevent NPE later
		}

		templates = results;
		oldTemplates = null;
		addTemplates(false);

		// The results are templates, which the user chooses (a click does not
		// choose them, see addButton), so a chosen tile of the grid with an
		// action that the search removed is chosen no longer
		deselectAction();
	};
	
	function initUi()
	{
		if (firstInitUi)
		{
			firstInitUi = false;
			
			mxEvent.addListener(div, 'scroll', function(evt)
			{
				if (div.scrollTop + div.clientHeight >= div.scrollHeight)
				{
					addTemplates();
					mxEvent.consume(evt);
				}
			});
		}

		if (customCatCount > 0)
		{
			var titleCss = 'font-weight: bold;background: light-dark(var(--soft-color), var(--dark-soft-color));' +
				'padding: 5px 0 5px 0;text-align: center;';
			var title = document.createElement('div');
			title.style.cssText = titleCss;
			mxUtils.write(title, mxResources.get('custom'));
			list.appendChild(title);
			
			for (var cat in customCats)
			{
				var entry = document.createElement('div');
				var label = cat;
				var templateList = customCats[cat];
				
				if (label.length > 18)
				{
					label = label.substring(0, 18) + '…';
				}
				
				entry.style.cssText = 'display:block;cursor:pointer;padding:6px;white-space:nowrap;margin-bottom:-1px;overflow:hidden;text-overflow:ellipsis;user-select:none;';
				entry.templateEntry = {category: cat, templates: templateList, custom: true};
				entry.setAttribute('title', label + ' (' + templateList.length + ')');
				mxUtils.write(entry, entry.getAttribute('title'));
				
				if (itemPadding != null)
				{
					entry.style.padding = itemPadding;
				}

				list.appendChild(entry);
				
				(function(cat2, entry2)
				{
					mxEvent.addListener(entry, 'click', function()
					{
						if (currentEntry != entry2)
						{
							currentEntry.style.backgroundColor = '';
							currentEntry = entry2;
							currentEntry.style.backgroundColor = leftHighlight;

							// Ends the way back of a search (see addEntryHandler)
							lastEntry = null;

							div.scrollTop = 0;
							div.innerText = '';
							i0 = 0;
							
							templates = customCats[cat2];
							oldTemplates = null;
							addTemplates(false);
						}
					});
				})(cat, entry);

				Editor.initKeyboardButton(entry);
			}
			
			title = document.createElement('div');
			title.style.cssText = titleCss;
			mxUtils.write(title, 'draw.io');
			list.appendChild(title);
		}
		
		function getEntryTitle(cat, templateList)
		{
			var label = mxResources.get(cat, null,
				cat.substring(0, 1).toUpperCase() +
				cat.substring(1));
			
			if (label.length > 18)
			{
				label = label.substring(0, 18) + '…';
			}
			
			return label + ((templateList != null) ?
				' (' + templateList.length + ')' : '');
		};
		
		function addEntryHandler(cat, entry, subCat)
		{
			Editor.initKeyboardButton(entry);

			// The category of the entry for other looks (see SimpleBrowser.js)
			entry.templateEntry = {category: cat, subCategory: subCat,
				templates: (categories[cat].content != null) ? null :
					((subCat) ? subCategories[cat][subCat] : categories[cat])};

			mxEvent.addListener(entry, 'click', function()
			{
				if (currentEntry != entry)
				{
					if (currentEntry != null)
					{
						currentEntry.style.backgroundColor = '';
					}
					
					currentEntry = entry;
					currentEntry.style.backgroundColor = leftHighlight;

					// The category chosen during a search of the templates (the
					// dialog of before keeps its terms in the input) ends the way
					// back of that search: else the next search kept this row
					// chosen, Templates after a Search of the host showed its
					// templates in the place of the results, and clearing the
					// search went back to the row of before it (Codex's review
					// of #1751). Only a row of the templates' own list: a
					// category of the host's Search or Recent keeps it, so that
					// clearing the search after Templates (its terms stay in the
					// input) goes back to the row of before it (Codex's review
					// of #1763)
					if (!extTabShown)
					{
						lastEntry = null;
					}

					div.scrollTop = 0;
					div.innerText = '';
					i0 = 0;

					// The grid no longer shows a chosen tile with an action, eg.
					// Mermaid of From Text in the dialog of before, as after a
					// search: Create opened its dialog (Claude's review of #1729).
					// Before the category sets its own choice
					deselectAction();

					if (categories[cat].content != null)
					{
						div.appendChild(categories[cat].content);
						templateXml = lastAiXml;
						templates = null;

						if (categories[cat].content.init != null)
						{
							categories[cat].content.init();
						}
					}
					else
					{
						templates = subCat? subCategories[cat][subCat] : categories[cat];
						oldTemplates = null;
						addTemplates(false);
					}
				}
			});
		};
			
		for (var cat in categories)
		{
			var templateList = null;
			var clickElem = null;

			if (categories[cat].content != null)
			{
				var entry = document.createElement(subCats? 'ul' : 'div');
				var title = getEntryTitle(cat);

				entry.style.cssText = 'display:block;cursor:pointer;padding:6px;white-space:nowrap;margin-bottom:-1px;overflow:hidden;text-overflow:ellipsis;user-select:none;transition: all 0.5s;';
				entry.setAttribute('title', title);
				mxUtils.write(entry, title);

				list.appendChild(entry);
				clickElem = entry;
			}
			else
			{
				var subCats = subCategories[cat];
				var entry = document.createElement(subCats? 'ul' : 'div');
				var clickElem = entry;
				templateList = categories[cat];
				var entryTitle = getEntryTitle(cat, templateList);
				
				if (subCats != null)
				{
					var entryLi = document.createElement('li');
					var entryDiv = document.createElement('div');
					entryDiv.className = 'geTempTreeCaret';
					entryDiv.setAttribute('title', entryTitle);
					mxUtils.write(entryDiv, entryTitle);
					clickElem = entryDiv;
					entryLi.appendChild(entryDiv);
					//We support one level deep only
					var subUl = document.createElement('ul');
					subUl.className = 'geTempTreeNested';
					subUl.style.visibility = 'hidden';
					
					for (var subCat in subCats)
					{
						var subLi = document.createElement('li');
						var subTitle = getEntryTitle(subCat, subCats[subCat]);
						subLi.setAttribute('title', subTitle);
						mxUtils.write(subLi, subTitle);
						addEntryHandler(cat, subLi, subCat);
						subUl.appendChild(subLi);
					}
					
					entryLi.appendChild(subUl);
					entry.className = 'geTempTree';
					entry.appendChild(entryLi);
					
					(function(subUl2, entryDiv2)
					{
						mxEvent.addListener(entryDiv2, 'click', function()
						{
							subUl2.style.visibility = 'visible';
							subUl2.classList.toggle('geTempTreeActive');
							
							if (subUl2.classList.toggle('geTempTreeNested'))
							{
								//Must hide sub elements to allow click on elements above it
								setTimeout(function()
								{
									subUl2.style.visibility = 'hidden';
								}, 550);
							}
							
							entryDiv2.classList.toggle('geTempTreeCaret-down');
						});
					})(subUl, entryDiv);
				}
				else
				{
					entry.style.cssText = 'display:block;cursor:pointer;padding:6px;white-space:nowrap;margin-bottom:-1px;overflow:hidden;text-overflow:ellipsis;user-select:none;transition: all 0.5s;';
					entry.setAttribute('title', entryTitle);
					mxUtils.write(entry, entryTitle);
				}
				
				if (itemPadding != null)
				{
					entry.style.padding = itemPadding;
				}

				list.appendChild(entry);
			}

			addEntryHandler(cat, clickElem);

			if (currentEntry == null)
			{
				clickElem.click();
			}
		}
		
		addTemplates(false);
	};

	if (!compact)
	{
		outer.appendChild(searchBox);
		outer.appendChild(list);
		outer.appendChild(div);
		var indexLoaded = false;
		var realUrl = templateFile;
		
		if (/^https?:\/\//.test(realUrl) && !editorUi.editor.isCorsEnabledForUrl(realUrl))
		{
			realUrl = PROXY_URL + '?url=' + encodeURIComponent(realUrl);
		}

		// The SVG pictures of svg="1" only for the bundled index: a custom
		// templateFile (eg. a copy of the index whose PNG files were changed)
		// and customTemplates keep their PNG (Codex on #1703)
		function addTemplateEntry(entry, clibs, svgAllowed)
		{
			var url = entry.url;

			if (url != null)
			{
				var category = entry.section;
				var subCategory = entry.subsection;

				if (category == null)
				{
					var slash = url.indexOf('/');
					category = url.substring(0, slash);

					if (subCategory == null)
					{
						var nextSlash = url.indexOf('/', slash + 1);

						if (nextSlash > -1)
						{
							subCategory = url.substring(slash + 1, nextSlash);
						}
					}
				}

				if (EditorUi.enabledTemplateSections == null ||
					mxUtils.indexOf(EditorUi.enabledTemplateSections, category) >= 0)
				{
					// The categories of the templates, also while a search of
					// the host replaced them with its own (callback2): else the
					// index went into those of the host, and Templates restored
					// the list without it (Claude's review of #1751)
					var cats = (origCategories != null) ? origCategories : categories;
					var list = cats[category];

					if (list == null)
					{
						list = [];
						cats[category] = list;
					}

					var tempLibs = entry.clibs;

					if (clibs[tempLibs] != null)
					{
						tempLibs = clibs[tempLibs];
					}

					var tempObj = {url: entry.url, libs: entry.libs,
						title: entry.title, tooltip: entry.name || entry.url,
						preview: entry.preview, clibs: tempLibs, tags: entry.tags,
						svgPreview: svgAllowed === true && entry.svg == '1'};
					list.push(tempObj);

					if (subCategory != null)
					{
						var subCats = subCategories[category];

						if (subCats == null)
						{
							subCats = {};
							subCategories[category] = subCats;
						}

						var subCatList = subCats[subCategory];

						if (subCatList == null)
						{
							subCatList = [];
							subCats[subCategory] = subCatList;
						}

						subCatList.push(tempObj);
					}
				}
			}
		};

		function loadDrawioTemplates()
		{
			mxUtils.get(realUrl, function(req)
			{
				// Workaround for index loaded 3 times in iOS offline mode
				if (!indexLoaded)
				{
					indexLoaded = true;
					var tmpDoc = req.getXml();
					var node = tmpDoc.documentElement.firstChild;
					var clibs = {};
					var bundled = templateFile == TEMPLATE_PATH + '/index.xml';
		
					while (node != null)
					{
						if (typeof(node.getAttribute) !== 'undefined')
						{
							if (node.nodeName == 'parsererror')
							{
								if (window.console != null)
								{
									console.log('Parser error in ' +
										templateFile + ': ' +
										node.textContent);
								}
							}
							else if (node.nodeName == 'clibs')
							{
								var name = node.getAttribute('name');
								var adds = node.getElementsByTagName('add');
								var temp = [];
								
								for (var i = 0; i < adds.length; i++)
								{
									temp.push(encodeURIComponent(mxUtils.getTextContent(adds[i])));
								}
								
								if (name != null && temp.length > 0)
								{
									clibs[name] = temp.join(';');
								}
							}
							else
							{
								addTemplateEntry({url: node.getAttribute('url'),
									section: node.getAttribute('section'),
									subsection: node.getAttribute('subsection'),
									libs: node.getAttribute('libs'),
									clibs: node.getAttribute('clibs'),
									title: node.getAttribute('title'),
									name: node.getAttribute('name'),
									preview: node.getAttribute('preview'),
									tags: node.getAttribute('tags'),
									svg: node.getAttribute('svg')}, clibs, bundled);
							}
						}

						node = node.nextSibling;
					}

					if (Array.isArray(EditorUi.customTemplates))
					{
						for (var i = 0; i < EditorUi.customTemplates.length; i++)
						{
							if (EditorUi.customTemplates[i] != null)
							{
								addTemplateEntry(EditorUi.customTemplates[i], clibs);
							}
						}
					}

					// While Recent or a search of the host shows, the list waits
					// for Templates (extIndexSkipped): else the rows of the index
					// were added to the list of the host, its first category
					// filled the grid of the host (also under its spinner), and
					// Templates showed an empty grid (Claude's review of #1751)
					if (extTabShown)
					{
						extIndexSkipped = true;
					}
					else
					{
						spinner.stop();
						initUi();
					}

					templatesReady = true;

					if (pendingSearch != null)
					{
						pendingSearch = null;
						filterTemplates();
					}
				}
			});
		};
		
		spinner.spin(div);
		
		if (customTempCallback != null)
		{
			customTempCallback(function(cats, count)
			{
				customCats = cats;
				customCatCount = count;
				//Custom templates doesn't change after being loaded, so cache them here. Also, only count is overridden
				origCustomCatCount = count;

				loadDrawioTemplates();
			},
			
			loadDrawioTemplates); //In case of an error, just load draw.io templates only
		}
		else
		{
			loadDrawioTemplates();
		}
		
		//draw.io templates doesn't change after being loaded, so cache them here
		origCategories = categories;
	}
	
	// Enter creates as Create does, so nothing while Create is disabled (eg.
	// after a search removed the chosen example of From Mermaid, see
	// deselectAction, which made a blank diagram; Codex's review of #1729)
	mxEvent.addListener(nameInput, 'keypress', function(e)
	{
		if (editorUi.dialog.container.firstChild == outer &&
			e.keyCode == 13 && !createButton.hasAttribute('disabled'))
		{
			create();
		}
	});
	
	var btns = document.createElement('div');
	btns.style.marginTop = (compact) ? '4px' : '16px';
	btns.style.textAlign = 'right';
	btns.style.position = 'absolute';
	btns.style.left = '40px';
	btns.style.bottom = '24px';
	btns.style.right = '40px';
	
	var cancelBtn = mxUtils.button(mxResources.get('cancel'), function()
	{
		if (cancelCallback != null)
		{
			cancelCallback();
		}
		
		editorUi.hideDialog(true);
	});
	
	cancelBtn.className = 'geBtn';
	
	if (editorUi.editor.cancelFirst && (!createOnly || cancelCallback != null))
	{
		btns.appendChild(cancelBtn);
	}

	// A file as the template: From Template URL here, From a template in
	// Start from of the Browser template (TemplateBrowser.js), which shows it
	// also with noDevice=1 (it only leaves out the device)
	var fromFile = !compact && urlParams['embed'] != '1' && !createOnly &&
		!mxClient.IS_ANDROID && !mxClient.IS_IOS;

	if (fromFile && urlParams['noDevice'] != '1')
	{
		// Shows the dialog of the URL with the given URL
		var showTemplateUrl = function(value)
		{
			var dlg = new FilenameDialog(editorUi, value, mxResources.get('create'), function(fileUrl)
			{
				if (fileUrl != null && fileUrl.length > 0)
				{
					editorUi.editor.loadUrl(editorUi.editor.getProxiedUrl(fileUrl), function(data)
					{
						editorUi.hideDialog();

						// The file of the URL is the template of this file only: the
						// selected entry and its template stay as they are (see
						// create). Back to the URL if the file is not created (eg. a
						// file of the same name is not replaced) while New is open
						create(function()
						{
							if (mxUtils.isAncestorNode(document.body, outer))
							{
								showTemplateUrl(fileUrl);
							}
						}, {xml: data, realUrl: fileUrl});
					}, function(err)
					{
						editorUi.handleError(err);
					});
				}
			}, mxResources.get('url'), null, null, null, false);
			editorUi.showDialog(dlg.container, 300, 80, true, true);
			dlg.init();
		};

		var fromTmpBtn = mxUtils.button(mxResources.get('fromTemplateUrl'), function()
		{
			showTemplateUrl('');
		});
		
		fromTmpBtn.className = 'geBtn';
		btns.appendChild(fromTmpBtn);
	}
	
	if (Graph.fileSupport && showImport)
	{
		var importBtn = mxUtils.button(mxResources.get('import'), function()
		{
			if (editorUi.newDlgFileInputElt == null) 
			{
				var fileInput = document.createElement('input');
				fileInput.setAttribute('multiple', 'multiple');
				fileInput.setAttribute('type', 'file');
				
				mxEvent.addListener(fileInput, 'change', function(evt)
				{
					editorUi.openFiles(fileInput.files, true);
					fileInput.value = '';
				});
				
				fileInput.style.display = 'none';
				document.body.appendChild(fileInput);
				editorUi.newDlgFileInputElt = fileInput;
			}
			
			editorUi.newDlgFileInputElt.click();
		});
				
		importBtn.className = 'geBtn';
		btns.appendChild(importBtn);
	}
	
	btns.appendChild(createButton);
	
	if (!editorUi.editor.cancelFirst && (!createOnly || cancelCallback != null))
	{
		btns.appendChild(cancelBtn);
	}
	
	outer.appendChild(btns);
	
	this.container = outer;

	// Disables Create (and creating) while the load with the given name (a
	// file of From a template or a Google Sheet of From a sheet) or another
	// one is pending; Create is enabled again after the last load if it was
	// enabled before or an entry was chosen meanwhile. Returns true while
	// another load is still pending (it keeps the spinner).
	var setLoading = function(loading, name)
	{
		var index = mxUtils.indexOf(pendingLoads, name);

		if (loading && index < 0)
		{
			pendingLoads.push(name);
		}
		else if (!loading && index >= 0)
		{
			pendingLoads.splice(index, 1);
		}

		var pending = pendingLoads.length > 0;

		if (pending != templateFileLoading)
		{
			if (pending)
			{
				enableAfterLoad = !createButton.hasAttribute('disabled');
				createButton.setAttribute('disabled', 'disabled');
			}

			templateFileLoading = pending;

			if (!pending && enableAfterLoad)
			{
				createButton.removeAttribute('disabled');
			}
		}

		return pending;
	};

	// The parts of the dialog for other looks (see SimpleBrowser.js)
	this.controls = {header: header, name: (showName) ? nameInput : null, type: typeSelect,
		storage: storage, tabs: tabs, searchBox: searchBox, search: tmplSearchInput,
		cross: cross, list: list, templates: div, buttons: btns, create: createButton,
		cancel: cancelBtn, fromUrl: fromTmpBtn, importBtn: importBtn, compact: compact,
		generate: {form: generateForm, preview: generatePreview, input: generateInput,
			button: generateButton, magnify: magnifyGenerate, edit: editGenerate},
		// From a template of the Browser template (createNewDialogTemplateFile):
		// chooses the given element with the diagram of a file as the
		// template, and creates (or inserts) the chosen template
		templateFile: (fromFile) ? {
			select: function(elt, xml, realUrl)
			{
				selectElement(elt, xml, null, null, null, null, realUrl);
			},
			create: function()
			{
				create();
			},
			// Disables Create (and creating) while a file loads; returns
			// true while another load is still pending
			setLoading: function(loading)
			{
				return setLoading(loading, 'templateFile');
			}} : null,
		// Disables Create (and creating) while the content of an entry loads
		// (a Google Sheet of From a sheet, pickNewDialogSheet); returns true
		// while another load is still pending
		setLoading: function(loading)
		{
			return setLoading(loading, 'entry');
		},
		getCategories: function()
		{
			return categories;
		},
		getCurrentEntry: function()
		{
			return currentEntry;
		},
		// The storage of the new file (App.MODE_*, null to decide later)
		getMode: function()
		{
			return createMode;
		},
		setMode: function(mode)
		{
			createMode = mode;
		},
		// Creates the element of the given template (see addTemplates)
		addTemplate: function(tmp)
		{
			return addButton(tmp.url, tmp.libs, tmp.title, (tmp.tooltip) ? tmp.tooltip : tmp.title,
				tmp.select, tmp.imgUrl, tmp.info, tmp.onClick, tmp.preview, tmp.noImg, tmp.clibs,
				tmp.type, tmp.action, tmp.fromTextInput, tmp.svgPreview);
		}};

	// The Browser template in Classic, Simple, Sketch, Minimal and Atlas
	// (TemplateBrowser.js); Fusion lays the dialog out in SimpleBrowser.js
	if (typeof editorUi.installTemplateBrowser === 'function')
	{
		editorUi.installTemplateBrowser(this, callback);
	}
};

// Null prototype: keyed by the configured templateFile URL
NewDialog.tagsList = Object.create(null);

/**
 * Returns true if this browser draws the SVG pictures of templates in the
 * color scheme of the page. Their light-dark() colors (the theme auto of the
 * export, see etc/xmltosvg) need light-dark(), and Safari (WebKit, also
 * every browser on iOS) draws SVG images in the color scheme of the system,
 * not in the one of the element that shows them (WebKit bugs 283489 and
 * 199134, web-platform-tests/interop#1058): dark pictures in light mode
 * with a dark system (Kym, 27 November 2026, on 32.7.9). So it gets them in
 * their light colors (getLightSvgUrl) and inverts them as the PNG pictures
 * (Chrome and Firefox follow the color scheme of the element, as does the
 * WebKit 27.2 of Playwright of November 2026, so this can follow the
 * version of Safari that ships it).
 */
NewDialog.isAdaptivePreviewSupported = function()
{
	return mxUtils.lightDarkColorSupported && !mxClient.IS_SF && !mxClient.IS_IOS;
};

/**
 * Shows the picture of a template on the given element: the given SVG (a
 * bundled template with svg="1" in templates/index.xml) or the PNG, also
 * where the SVG cannot be loaded (eg. a copy of the templates with the PNG
 * files only) and in browsers without light-dark(), which the SVG needs for
 * colors that have no fallback (eg. the fills of HTML tables, Codex on
 * #1703). The SVG has the colors of light and dark mode on a
 * transparent background, so where this browser draws it in the color
 * scheme of the page it is never inverted (no geAdaptiveAsset, which would
 * invert it twice, but geAdaptivePreview); else it is inverted in dark mode
 * as the PNG. It has no paper (geSvgPreview, the tile shows through), the
 * PNG keeps its white paper, which dark mode inverts with it. The fragment
 * #ge-svg-template of the SVG for screens of scale 2 (image-set) halves the
 * minimum width of its strokes, so that they are 1 device pixel wide on
 * every screen (see addMinStroke in etc/xmltosvg/export.js); a browser
 * without image-set keeps the url of the SVG with strokes of at least 1px.
 */
NewDialog.setTemplatePreview = function(elt, png, svg)
{
	var showPng = function()
	{
		elt.classList.remove('geAdaptivePreview', 'geSvgPreview');
		elt.classList.add('geAdaptiveAsset');
		elt.style.backgroundImage = 'url(' + png + ')';
	};

	// With failed, which is called if the SVG does not decode
	var showSvg = function(url, failed)
	{
		var img = new Image();

		img.onerror = function()
		{
			showPng();

			if (failed != null)
			{
				failed();
			}
		};

		img.src = url;
		elt.style.backgroundImage = 'url(' + url + ')';
		elt.style.backgroundImage = 'image-set(url(' + url + ') 1x, url(' +
			url + '#ge-svg-template) 2x)';
	};

	if (svg != null && mxUtils.lightDarkColorSupported)
	{
		elt.classList.add('geSvgPreview');

		if (NewDialog.isAdaptivePreviewSupported())
		{
			elt.classList.remove('geAdaptiveAsset');
			elt.classList.add('geAdaptivePreview');
			showSvg(svg);
		}
		else
		{
			// The SVG in its light colors, which dark mode inverts
			// (geAdaptiveAsset). Each tile has an element of its own for
			// one template, so a late answer paints the element it was
			// asked for (one that is no longer shown after a close). No
			// picture until it answers, whatever the element showed before.
			// An SVG that does not decode is not kept, so that the next tile
			// asks for it again (removeLightSvgUrl)
			elt.style.backgroundImage = 'none';
			NewDialog.getLightSvgUrl(svg, function(url)
			{
				if (url != null)
				{
					showSvg(url, function()
					{
						NewDialog.removeLightSvgUrl(svg, url);
					});
				}
				else
				{
					showPng();
				}
			});
		}
	}
	else
	{
		elt.style.backgroundImage = 'url(' + png + ')';
	}
};

/**
 * The SVG pictures of templates in their light colors for the browsers that
 * draw SVG images in the color scheme of the system (see
 * isAdaptivePreviewSupported): by the URL of the SVG, its blob URL (url) or
 * the callbacks that wait for it (waiting). The blob URLs stay for the
 * session, as the tiles of every New dialog show them, which bounds them by
 * the bundled SVGs (155 templates, about 5 MB); a failed load is not kept,
 * nor one that takes longer than lightSvgTimeout or does not decode
 * (removeLightSvgUrl), so that the next tile tries again.
 */
NewDialog.lightSvgUrls = Object.create(null);

/**
 * The time limit in ms of a request of getLightSvgUrl, after which the tiles
 * that wait for it show the PNG and the next tile asks again (Codex's review
 * of #1862: a request that never answered left them without a picture, in
 * every later New dialog too). The largest SVG of a template has 640 KB
 * (about 60 KB compressed), so the limit is far above the time of a
 * category of tiles also on a slow connection; on a slower one a tile shows
 * its PNG, as where the SVG fails.
 */
NewDialog.lightSvgTimeout = 10000;

/**
 * Removes the given blob URL of the given SVG of a template (getLightSvgUrl)
 * if it is still the one kept for it, where the SVG does not decode (Codex's
 * review of #1862: a broken answer was kept for the session, so every later
 * tile showed the PNG without asking for the SVG again).
 */
NewDialog.removeLightSvgUrl = function(svg, url)
{
	var entry = NewDialog.lightSvgUrls[svg];

	if (entry != null && entry.url == url)
	{
		delete NewDialog.lightSvgUrls[svg];
		URL.revokeObjectURL(url);
	}
};

/**
 * Calls fn with the URL of the given SVG of a template in its light colors
 * (getLightSvg), or with null if it cannot be loaded or has no color scheme
 * of light and dark mode, for which the tile shows the PNG.
 */
NewDialog.getLightSvgUrl = function(svg, fn)
{
	var entry = NewDialog.lightSvgUrls[svg];

	if (entry != null && entry.url != null)
	{
		fn(entry.url);
	}
	else if (entry != null)
	{
		entry.waiting.push(fn);
	}
	else
	{
		entry = {url: null, waiting: [fn]};
		NewDialog.lightSvgUrls[svg] = entry;
		var answered = false;

		// Once: a request that takes too long also ends in its onload
		var done = function(text)
		{
			if (answered)
			{
				return;
			}

			answered = true;
			var light = (text != null) ? NewDialog.getLightSvg(text) : null;

			if (light != null)
			{
				entry.url = URL.createObjectURL(new Blob([light], {type: 'image/svg+xml'}));
			}
			else if (NewDialog.lightSvgUrls[svg] == entry)
			{
				delete NewDialog.lightSvgUrls[svg];
			}

			var waiting = entry.waiting;
			entry.waiting = [];

			for (var i = 0; i < waiting.length; i++)
			{
				waiting[i](entry.url);
			}
		};

		mxUtils.get(svg, function(req)
		{
			done((req.getStatus() >= 200 && req.getStatus() <= 299) ? req.getText() : null);
		}, function()
		{
			done(null);
		}, null, NewDialog.lightSvgTimeout, function()
		{
			done(null);
		});
	}
};

/**
 * Returns the given SVG of a template (svg="1", etc/xmltosvg/export.js) with
 * the color scheme of its root fixed to light, so that its light-dark()
 * colors are the light ones whatever color scheme the browser draws it in,
 * or null if its root has no color-scheme: light dark. Only the style of the
 * root changes: the root is the first <svg tag, and its embedded diagram
 * (the attribute content) is escaped, so it has no quotes and no > that
 * could end the tag or the style early (then this returns null).
 */
NewDialog.getLightSvg = function(text)
{
	var start = (text != null) ? text.indexOf('<svg') : -1;
	var end = (start >= 0) ? text.indexOf('>', start) : -1;

	if (end > start)
	{
		var tag = text.substring(start, end);
		var light = tag.replace(/(\sstyle="[^"]*?)color-scheme:\s*light\s+dark\b/, '$1color-scheme: light');

		if (light != tag)
		{
			return text.substring(0, start) + light + text.substring(end);
		}
	}

	return null;
};

/**
 * 
 */
var SaveDialog = function(editorUi, title, saveFn, disabledModes, data, mimeType,
	base64Encoded, defaultMode, folderPickerMode, enabledModes, saveBtnLabel)
{
	var div = document.createElement('div');
	div.style.display = 'flex';
	div.style.flexWrap = 'wrap';
	div.style.whiteSpace = 'nowrap';

	var table = document.createElement('div');
	table.style.display = 'grid';
	table.style.gap = '5px 8px';
	table.style.gridAutoRows = 'auto auto auto';
	table.style.gridAutoColumns = '0fr minmax(0,1fr)';
	table.style.width = '100%';

	var preview = null;
	var copyBtn = null;

	// Disables SVG preview if SVG is not supported in browser
	if (data != null && mimeType != null && (mimeType.substring(0, 6) == 'image/' &&
		(mimeType.substring(0, 9) != 'image/svg' || mxClient.IS_SVG)))
	{
		table.style.display = 'inline-grid';
		table.style.flexBasis = '75%';

		preview = document.createElement('div');
		preview.style.display = 'inline-block';
		preview.style.height = 'auto';
		preview.style.maxWidth = '25%';
		preview.style.margin = 'auto';

		var img = document.createElement('img');
		var temp = (base64Encoded) ? data : btoa(unescape(encodeURIComponent(data)));
		var dataUri = 'data:' + mimeType + ';base64,' + temp;
		img.setAttribute('src', dataUri);
		img.style.boxSizing = 'border-box';
		img.style.maxHeight = '50px';
		img.style.maxWidth = '100%';
		img.style.paddingLeft = '10px';
		preview.appendChild(img);

		if ((mimeType == 'image/png' || mimeType == 'image/svg+xml') &&
			typeof window.ClipboardItem === 'function' &&
			navigator.clipboard != null)
		{
			copyBtn = mxUtils.button(mxResources.get('copy'), function()
			{
				editorUi.writeImageToClipboard(dataUri, null, null, mimeType,
					mxUtils.bind(this, function()
					{
						if (defaultMode == 'copy')
						{
							editorUi.hideDialog();
						}
						else
						{
							editorUi.alert(mxResources.get('copiedToClipboard'));
						}
					}),
					mxUtils.bind(this, function(e)
					{
						editorUi.handleError(e);
					}));
			}, null, 'geBtn');
		}

		if (Editor.popupsAllowed && (disabledModes == null ||
			mxUtils.indexOf(disabledModes, '_blank') < 0))
		{
			preview.setAttribute('title', mxResources.get('openInNewWindow'));
			preview.style.cursor = 'pointer';
			
			mxEvent.addGestureListeners(preview, null, null, function(evt)
			{
				if (!mxEvent.isPopupTrigger(evt))
				{
					editorUi.openInNewWindow(data, mimeType, base64Encoded);
				}
			});
		}
		else
		{
			preview.setAttribute('title', mxResources.get('preview'));
		}
	}
	else if (data != null && !base64Encoded && mimeType != null &&
		(mimeType.substring(0, 5) == 'text/' || mimeType == 'application/json') &&
		navigator.clipboard != null && navigator.clipboard.writeText != null)
	{
		copyBtn = mxUtils.button(mxResources.get('copy'), function()
		{
			editorUi.writeTextToClipboard(data, function(e)
			{
				editorUi.handleError(e);
			}, function()
			{
				if (defaultMode == 'copy')
				{
					editorUi.hideDialog();
				}
				else
				{
					editorUi.alert(mxResources.get('copiedToClipboard'));
				}
			});
		}, null, 'geBtn');
	}

	var left = document.createElement('div');
	left.style.display = 'flex';
	left.style.padding = '1px';
	left.style.alignItems = 'center';
	left.style.justifyContent = 'flex-end';
	left.style.gridColumn = '1';
	left.style.whiteSpace = 'nowrap';

	var right = document.createElement('div');
	right.style.display = 'grid';
	right.style.padding = '1px';
	right.style.alignItems = 'center';
	right.style.gridColumn = '2';
	right.style.gridAutoColumns = 'minmax(0,1fr) auto';
	right.style.gap = '6px';
	
	mxUtils.write(left, mxResources.get('saveAs') + ':');

	var saveAsInput = document.createElement('input');
	saveAsInput.setAttribute('type', 'text');
	saveAsInput.setAttribute('value', title);
	saveAsInput.style.boxSizing = 'border-box';
	saveAsInput.style.width = '100%';
	right.appendChild(saveAsInput);

	if (folderPickerMode == null)
	{
		table.appendChild(left);
		table.appendChild(right);
	}

	var typeSelect = null;

	if (editorUi.editor.diagramFileTypes != null && mimeType == null &&
		folderPickerMode == null)
	{
		left = left.cloneNode(false);
		right = right.cloneNode(false);

		mxUtils.write(left, mxResources.get('type') + ':');
		
		typeSelect = FilenameDialog.createFileTypes(editorUi, saveAsInput,
			editorUi.editor.diagramFileTypes);
		typeSelect.style.boxSizing = 'border-box';
		typeSelect.style.width = '100%';
		right.appendChild(typeSelect);

		table.appendChild(left);
		table.appendChild(right);
	}
	
	left = left.cloneNode(false);
	right = right.cloneNode(false);

	mxUtils.write(left, mxResources.get('where') + ':');

	var storageSelect = document.createElement('select');
	storageSelect.style.textOverflow = 'ellipsis';
	storageSelect.style.gridColumn = '1';

	var localServices = ['browser', 'device', 'download', '_blank'];
	var dash = '&nbsp;&nbsp;&#8211&nbsp;&nbsp;';
	
	function addStorageEntry(mode, path, id, selected, title, entryType)
	{
		var option = null;

		// GitLab storage is deprecated, no longer offered as a save target
		if (mode != App.MODE_GITLAB &&
			(disabledModes == null || mxUtils.indexOf(disabledModes, mode) < 0) &&
			(folderPickerMode == null || mode == folderPickerMode) &&
			(enabledModes == null || mxUtils.indexOf(enabledModes, mode) >= 0))
		{
			title = (title != null) ? title : editorUi.getTitleForService(mode);
			var isLocal = mxUtils.indexOf(localServices, mode) >= 0;

			if (isLocal || editorUi.getServiceForName(mode) != null)
			{
				option = document.createElement('option');
				var state = '';

				if (!isLocal && editorUi.isOffline(mode == App.MODE_GOOGLE &&
					urlParams['gapi-stealth'] == '1'))
				{
					option.setAttribute('disabled', 'disabled');
					state = ' (' + mxResources.get('offline') + ')';
				}

				if (entryType == 'pick')
				{
					option.innerHTML = mxUtils.htmlEntities(title) + dash +
						mxUtils.htmlEntities(mxResources.get('pickFolder')) +
						'...' + state;
					option.setAttribute('value', 'pickFolder-' + mode);
					option.setAttribute('title', title + ' - ' +
						mxResources.get('pickFolder') + '...');
				}
				else
				{
					var entryId = mode + ((id != null) ? ('-' + id) : '');
					var entry = entries[entryId];

					if (entry != null && entry.option != null)
					{
						entry.option.parentNode.removeChild(entry.option);
					}

					var shortPath = null;

					if (path != null)
					{
						if (path.charAt(path.length - 1) == '/')
						{
							path = path.substring(0, path.length - 1);
						}

						if (path.charAt(0) == '/')
						{
							path = path.substring(1);
						}

						shortPath = path;

						if (mode != App.MODE_GITHUB && mode == App.MODE_GITLAB)
						{
							var idx = shortPath.lastIndexOf('/');

							if (idx >= 0)
							{
								shortPath = shortPath.substring(idx + 1);
							}
						}
						
						if (shortPath.length > 40)
						{
							shortPath = shortPath.substring(0, 20) + '...' +
								shortPath.substring(shortPath.length - 20);
						}
					}

					option.innerHTML = mxUtils.htmlEntities(title) + ((shortPath != null) ?
						dash + mxUtils.htmlEntities(shortPath) : '') + state;
					option.setAttribute('title', title + ((path != null) ? ' (' + path + ')' : '') +
						((id != null && decodeURIComponent(id) != path) ? ' [' + id + ']' : ''));
					option.setAttribute('value', entryId);
					entries[entryId] = {option: option, mode: mode, path: path, id: id};

					if (SaveDialog.lastValue == entryId && defaultMode == null &&
						!option.getAttribute('disabled') == 'disabled')
					{
						selected = true;
					}
					else if (selected == null)
					{
						if (entryType == 'root')
						{
							selected = (defaultMode == null && editorUi.mode == mode) ||
								(mode != null && mode == defaultMode);
						}
						else if (storageSelect.value.substring(0, 11) == 'pickFolder-')
						{
							selected = true;
						}
					}

					if (selected)
					{
						option.setAttribute('selected', 'selected');
					}
				}

				storageSelect.appendChild(option);
			}
		}

		return option;
	};

	var defaultValue = null;

	function pickFolder(mode)
	{
		editorUi.pickFolder(mode, function(result)
		{
			var entry = null;

			if (mode == App.MODE_GOOGLE && result.docs != null && result.docs.length > 0)
			{
				entry = {mode: mode, path: result.docs[0].name, id: result.docs[0].id};
			}
			else if (mode == App.MODE_ONEDRIVE && result.value != null && result.value.length > 0)
			{
				entry = {mode: mode, path: result.value[0].name,
					id: OneDriveFile.prototype.getIdOf(result.value[0])};
			}
			else if (mode == App.MODE_M365 && result.value != null && result.value.length > 0) {
				entry = {
					mode: mode, path: result.value[0].name,
					id: OneDriveFile.prototype.getIdOf(result.value[0])
				};
			}
			else if ((mode == App.MODE_GITHUB || mode == App.MODE_GITLAB) &&
				result != null && result.length > 0)
			{
				entry = {mode: mode, path: decodeURIComponent(result), id: result};
			}

			if (entry != null)
			{
				editorUi.addRecent(entry, 'Folders', 5);

				var option = addStorageEntry(entry.mode, entry.path, entry.id, true);
				storageSelect.innerHTML = '';
				entries = {};
				addStorageEntries();

				// Selects new entry
				var prev = storageSelect.selectedIndex;
				storageSelect.value = option.value;

				// Checks if entry exists
				// LATER: Pass value to select to addStorageEntries
				if (storageSelect.selectedIndex < 0)
				{
					storageSelect.selectedIndex = prev;
				}
			}
		}, true, true, true, true);
	};

	var entries = {};
	
	function checkExtension()
	{
		if (typeSelect != null &&  entries[storageSelect.value] != null &&
			editorUi.editor.diagramFileTypes != null &&
			editorUi.editor.diagramFileTypes[typeSelect.value].extension == 'drawio')
		{
			var ext = editorUi.getExtensionForService(entries[storageSelect.value].mode);
			var name = saveAsInput.value;

			if (ext != null && title.indexOf('.') < 0 &&
				name.indexOf('.') < 0)
			{
				saveAsInput.value = name + ext;
			}
		}
	};

	var resetBtn = mxUtils.button(mxResources.get('reset'), function()
	{
		saveAsInput.value = title;
		saveAsInput.dispatchEvent(new Event('change'));
		editorUi.resetRecent('Folders');
		storageSelect.innerHTML = '';
		storageSelect.value = '';
		entries = {};
		addStorageEntries();
	}, null, 'geBtn');

	function addStorageEntries()
	{
		var recent = editorUi.getRecent('Folders');
		var recentCount = 0;

		if (recent != null && recent.length > 0)
		{
			for (var i = 0; i < recent.length; i++)
			{
				if (addStorageEntry(recent[i].mode, recent[i].path, recent[i].id) != null)
				{
					recentCount++;
				}
			}
		}

		addStorageEntry(App.MODE_GOOGLE, mxResources.get('myDrive'),
			'root', null, null, 'root');
		addStorageEntry(App.MODE_GOOGLE, null, null, null, null, 'pick');

		if (editorUi.oneDrive != null)
		{
			addStorageEntry(App.MODE_ONEDRIVE, mxResources.get('myFiles'),
				OneDriveFile.prototype.getIdOf(editorUi.oneDrive.rootId),
				null, null, 'root');
			addStorageEntry(App.MODE_ONEDRIVE, null, null, null, null, 'pick');
		}

		if (editorUi.m365 != null)
		{
			addStorageEntry(App.MODE_M365, null, null, null, null, 'pick');
		}

		addStorageEntry(App.MODE_GITHUB, null, null, null, null, 'pick');

		addStorageEntry(App.MODE_TRELLO);

		var allowDevice = urlParams['noDevice'] != '1' && (!Editor.useLocalStorage ||
			urlParams['storage'] == 'device' || editorUi.getCurrentFile() != null);

		if (EditorUi.nativeFileSupport && allowDevice)
		{
			addStorageEntry(App.MODE_DEVICE, null, null, editorUi.mode == App.MODE_DEVICE ||
				(disabledModes != null && mxUtils.indexOf(disabledModes,
					App.MODE_BROWSER) >= 0) ? true : null);
		}
		
		if (isLocalStorage && urlParams['browser'] != '0')
		{
			addStorageEntry(App.MODE_BROWSER);
		}

		if (allowDevice)
		{
			addStorageEntry('download');
		}

		// Adds device and download if there is no other place to save
		// the file, ie. ignores noDevice if all else is disabled
		if (storageSelect.options.length == 0)
		{
			if (EditorUi.nativeFileSupport)
			{
				addStorageEntry(App.MODE_DEVICE, null, null,
					editorUi.mode == App.MODE_DEVICE ? true : null);
			}

			addStorageEntry('download');
		}

		if (Editor.popupsAllowed)
		{
			addStorageEntry('_blank', null, null, null, mxResources.get('openInNewWindow'));
		}

		// Adds title to avoid entries that execute an action
		if (storageSelect.value.substring(0, 11) == 'pickFolder-')
		{
			var option = document.createElement('option');
			option.setAttribute('value', '');
			option.setAttribute('selected', 'selected');
			mxUtils.write(option, mxResources.get('pickFolder') + '...');
			storageSelect.insertBefore(option, storageSelect.firstChild);
		}
		
		defaultValue = storageSelect.value;
	};

	// Label is updated below
	var saveBtn = mxUtils.button('', function()
	{
		SaveDialog.lastValue = storageSelect.value;
		var entry = entries[SaveDialog.lastValue];

		if (entry != null)
		{
			saveFn(saveAsInput, entry.mode, entry.id);
		}
	}, null, 'geBtn gePrimaryBtn');

	// Handles enter key
	mxEvent.addListener(saveAsInput, 'keypress', function(e)
	{
		if (e.keyCode == 13)
		{
			if (defaultMode == 'copy' && copyBtn != null)
			{
				copyBtn.click();
			}
			else
			{
				saveBtn.click();
			}
		}
	});

	function storageChanged()
	{
		if (storageSelect.value.substring(0, 11) == 'pickFolder-')
		{
			var mode = storageSelect.value.substring(11);
			storageSelect.value = defaultValue;
			pickFolder(mode);
		}
		else
		{
			checkExtension();
		}

		saveBtn.innerHTML = '';
		mxUtils.write(saveBtn, (saveBtnLabel != null) ? saveBtnLabel :
			mxResources.get((storageSelect.value == 'download' ||
			storageSelect.value == '_blank' ||
			folderPickerMode != null) ?
				'ok' : 'save'));
		
		if (storageSelect.value == '')
		{
			saveBtn.setAttribute('disabled', 'disabled');
		}
		else
		{
			saveBtn.removeAttribute('disabled');
		}
	};
	
	mxEvent.addListener(storageSelect, 'change', storageChanged);
	addStorageEntries();

	right.appendChild(storageSelect);

	// Selects last entry
	if (SaveDialog.lastValue != null && entries[SaveDialog.lastValue] != null)
	{
		storageSelect.value = SaveDialog.lastValue;
	}

	storageChanged();
	table.appendChild(left);
	table.appendChild(right);
	div.appendChild(table);

	if (preview != null)
	{
		div.appendChild(preview);
	}

	var btns = document.createElement('div');
	btns.style.flexBasis = '100%';
	btns.style.textAlign = 'right';
	btns.style.marginTop = '20px';

	if (!editorUi.isOffline() || mxClient.IS_CHROMEAPP)
	{
		btns.appendChild(editorUi.createHelpIcon(
			'https://www.drawio.com/doc/faq/save-file-formats'));
	}

	var cancelBtn = mxUtils.button(mxResources.get('cancel'), function()
	{
		editorUi.hideDialog();
	}, null, 'geBtn');

	if (editorUi.editor.cancelFirst)
	{
		btns.appendChild(cancelBtn);
	}

	btns.appendChild(resetBtn);

	if (defaultMode == 'copy' && copyBtn != null)
	{
		copyBtn.className = 'geBtn gePrimaryBtn';
		saveBtn.className = 'geBtn';
		btns.appendChild(saveBtn);
		btns.appendChild(copyBtn);
	}
	else
	{
		// Copy
		if (copyBtn != null)
		{
			btns.appendChild(copyBtn);
		}

		// Save
		btns.appendChild(saveBtn);
	}

	if (!editorUi.editor.cancelFirst)
	{
		btns.appendChild(cancelBtn);
	}

	div.appendChild(btns);

	this.init = function()
	{
		Editor.selectFilename(saveAsInput);
	};

	// The parts of the dialog for layouts that rearrange them (the Place
	// template of Simple Modern, see SimpleForms.js)
	this.controls = {table: table, preview: preview, name: saveAsInput, type: typeSelect,
		storage: storageSelect, buttons: btns, save: saveBtn, reset: resetBtn, copy: copyBtn,
		folderPicker: folderPickerMode != null, saveLabel: saveBtnLabel, defaultMode: defaultMode, data: data,
		getEntry: function(value)
		{
			return entries[value];
		}};
	this.container = div;

	// The Form template in Classic and Simple (FormTemplate.js); Fusion lays
	// the dialog out in SimpleForms.js
	if (typeof editorUi.installSaveLayout === 'function')
	{
		editorUi.installSaveLayout(this);
	}
};

/**
 * Constructs a dialog for creating new files from a template URL.
 * Also used for dialog choosing where to save or export resources
 */
var CreateDialog = function(editorUi, title, createFn, cancelFn, dlgTitle, btnLabel, overrideExtension, allowBrowser,
	allowTab, helpLink, showDeviceButton, rowLimit, data, mimeType, base64Encoded, hints, hideDialog)
{
	showDeviceButton = urlParams['noDevice'] == '1'? false : showDeviceButton;
	overrideExtension = (overrideExtension != null) ? overrideExtension : true;
	allowBrowser = (allowBrowser != null) ? allowBrowser : true;
	rowLimit = (rowLimit != null) ? rowLimit : 4;
	hideDialog = (hideDialog != null) ? hideDialog : true;

	var div = document.createElement('div');
	div.style.whiteSpace = 'nowrap';
	
	var showButtons = true;
	var languageElt = null;
	
	if (cancelFn == null)
	{
		languageElt = editorUi.addLanguageMenu(div);
	}

	var h3 = document.createElement('h3');
	mxUtils.write(h3, dlgTitle || mxResources.get('create'));
	div.appendChild(h3);

	var span = document.createElement('span');
	mxUtils.write(span, mxResources.get('filename') + ':');
	span.style.maxWidth = '106px';
	span.style.overflow = 'hidden';
	span.style.textOverflow = 'ellipsis';
	span.style.display = 'inline-block';
	div.appendChild(span);

	var nameInput = document.createElement('input');
	nameInput.setAttribute('aria-label', mxResources.get('filename'));
	nameInput.setAttribute('value', title);
	nameInput.style.width = '180px';
	nameInput.style.marginLeft = '10px';
	nameInput.style.marginBottom = '20px';
	nameInput.style.maxWidth = '70%';
	
	this.init = function()
	{
		Editor.selectFilename(nameInput);
	};

	div.appendChild(nameInput);

	if (hints != null && editorUi.editor.diagramFileTypes != null)
	{
		var typeSelect = FilenameDialog.createFileTypes(editorUi, nameInput, editorUi.editor.diagramFileTypes);
		typeSelect.style.marginLeft = '6px';
		typeSelect.style.width = '90px';
		div.appendChild(typeSelect);
	}
	
	var copyBtn = null;
	
	// Disables SVG preview if SVG is not supported in browser
	if (urlParams['noDevice'] != '1' && data != null && mimeType != null && (mimeType.substring(0, 6) == 'image/' &&
		(mimeType.substring(0, 9) != 'image/svg' || mxClient.IS_SVG)))
	{
		nameInput.style.width = '160px';
		var preview = document.createElement('img');
		var temp = (base64Encoded) ? data : btoa(unescape(encodeURIComponent(data)));
		preview.setAttribute('src', 'data:' + mimeType + ';base64,' + temp);
		preview.style.position = 'absolute';
		preview.style.top = '70px';
		preview.style.right = '100px';
		preview.style.maxWidth = '120px';
		preview.style.maxHeight = '80px';
		mxUtils.setPrefixedStyle(preview.style, 'transform',
			'translate(50%,-50%)');
		div.appendChild(preview);
		
		if (!mxClient.IS_FF  && mimeType == 'image/png' && navigator.clipboard != null &&
			typeof window.ClipboardItem === 'function')
		{
			copyBtn = mxUtils.button(mxResources.get('copy'), function(evt)
			{
				var blob = editorUi.base64ToBlob(temp, 'image/png');
				var html = '<img src="' + 'data:' + mimeType + ';base64,' + temp + '">';
				var cbi = new ClipboardItem({'image/png': blob,
					'text/html': new Blob([html], {type: 'text/html'})});
				navigator.clipboard.write([cbi]).then(mxUtils.bind(this, function()
				{
					editorUi.alert(mxResources.get('copiedToClipboard'));
				}))['catch'](mxUtils.bind(this, function(e)
				{
					editorUi.handleError(e);
				}));
			});
			
			copyBtn.style.marginTop = '6px';
			copyBtn.className = 'geBtn';
		}
		
		if (allowTab && Editor.popupsAllowed)
		{
			preview.style.cursor = 'pointer';
			
			mxEvent.addGestureListeners(preview, null, null, function(evt)
			{
				if (!mxEvent.isPopupTrigger(evt))
				{
					create('_blank');
				}
			});
		}
	}
	
	mxUtils.br(div);
	
	var buttons = document.createElement('div');
	buttons.style.textAlign = 'center';
	var count = 0;
	var logos = [];

	function addLogo(img, title, mode, clientName)
	{
		var button = document.createElement('a');
		button.style.overflow = 'hidden';
		Editor.initKeyboardButton(button);

		// The name of the storage is next to the logo
		var logo = document.createElement('img');
		logo.src = img;
		logo.setAttribute('alt', '');
		logo.setAttribute('border', '0');
		logo.setAttribute('align', 'absmiddle');
		logo.style.width = '60px';
		logo.style.height = '60px';
		logo.style.paddingBottom = '6px';
		button.style.display = 'inline-block';
		button.className = 'geBaseButton';
		button.style.position = 'relative';
		button.style.margin = '4px';
		button.style.padding = '8px 8px 10px 8px';
		button.style.whiteSpace = 'nowrap';
		
		button.appendChild(logo);

		button.classList.add('geSecondaryText');
		button.style.fontSize = '11px';
		
		var label = document.createElement('div');
		button.appendChild(label);
		mxUtils.write(label, title);
		
		function initButton()
		{
			mxEvent.addListener(button, 'click', function()
			{
				// Updates extension
				change(mode);
				create(mode);
			});
		};
		
		// Supports lazy loading
		if (clientName != null && editorUi[clientName] == null)
		{
			// Disabled for the keyboard and screen readers until it can be used
			logo.style.visibility = 'hidden';
			mxUtils.setOpacity(label, 10);
			button.setAttribute('disabled', 'disabled');
			var size = 12;
			
			var spinner = new Spinner({
				lines: 12, // The number of lines to draw
				length: size, // The length of each line
				width: 5, // The line thickness
				radius: 10, // The radius of the inner circle
				rotate: 0, // The rotation offset
				color: 'light-dark(#000000, #C0C0C0)', // #rgb or #rrggbb
				speed: 1.5, // Rounds per second
				trail: 60, // Afterglow percentage
				shadow: false, // Whether to render a shadow
				hwaccel: false, // Whether to use hardware acceleration
				top: '40%',
				zIndex: 2e9 // The z-index (defaults to 2000000000)
			});
			spinner.spin(button);
			spinner.el.setAttribute('aria-label', mxResources.get('loading'));
			
			// Timeout after 30 secs
			var timeout = window.setTimeout(function()
			{
				if (editorUi[clientName] == null)
				{
					spinner.stop();
					button.style.display = 'none';
				}
			}, 30000);
			
			editorUi.addListener('clientLoaded', mxUtils.bind(this, function()
			{
				if (editorUi[clientName] != null)
				{
					window.clearTimeout(timeout);
					mxUtils.setOpacity(label, 100);
					logo.style.visibility = '';
					button.removeAttribute('disabled');
					spinner.stop();
					initButton();
				}
			}));
		}
		else
		{
			initButton();
		}

		buttons.appendChild(button);
		logos.push({mode: mode, title: title, button: button});
		
		if (++count == rowLimit)
		{
			mxUtils.br(buttons);
			count = 0;
		}
	};

	if (!showButtons)
	{
		mxUtils.write(div, mxResources.get('chooseAnOption') + ':');
	}
	else
	{
		buttons.style.marginTop = '6px';
		div.appendChild(buttons);
	}
	
	// Adds all papersize options
	var serviceSelect = document.createElement('select');
	serviceSelect.style.marginLeft = '10px';

	if (!editorUi.isOfflineApp() && !editorUi.isOffline())
	{
		if (typeof window.DriveClient === 'function')
		{
			var googleOption = document.createElement('option');
			googleOption.setAttribute('value', App.MODE_GOOGLE);
			mxUtils.write(googleOption, mxResources.get('googleDrive'));
			serviceSelect.appendChild(googleOption);
			
			addLogo(IMAGE_PATH + '/google-drive-logo.svg', mxResources.get('googleDrive'), App.MODE_GOOGLE, 'drive');
		}
		
		if (typeof window.OneDriveClient === 'function')
		{
			var oneDriveOption = document.createElement('option');
			oneDriveOption.setAttribute('value', App.MODE_ONEDRIVE);
			mxUtils.write(oneDriveOption, mxResources.get('oneDrive'));
			serviceSelect.appendChild(oneDriveOption);
			
			if (editorUi.mode == App.MODE_ONEDRIVE)
			{
				oneDriveOption.setAttribute('selected', 'selected');
			}
			
			addLogo(IMAGE_PATH + '/onedrive-logo.svg', mxResources.get('oneDrive'), App.MODE_ONEDRIVE, 'oneDrive');
		}

		if (editorUi.m365 != null)
		{
			var m365Option = document.createElement('option');
			m365Option.setAttribute('value', App.MODE_M365);
			mxUtils.write(m365Option, mxResources.get('m365'));
			serviceSelect.appendChild(m365Option);

			if (editorUi.mode == App.MODE_M365)
			{
				m365Option.setAttribute('selected', 'selected');
			}

			addLogo(IMAGE_PATH + '/onedrive-logo.svg', mxResources.get('m365'), App.MODE_M365, 'm365');
		}

		if (editorUi.gitHub != null)
		{
			var gitHubOption = document.createElement('option');
			gitHubOption.setAttribute('value', App.MODE_GITHUB);
			mxUtils.write(gitHubOption, mxResources.get('github'));
			serviceSelect.appendChild(gitHubOption);
			
			addLogo(IMAGE_PATH + '/github-logo.svg', mxResources.get('github'), App.MODE_GITHUB, 'gitHub');
		}
		
		if (typeof window.TrelloClient === 'function')
		{
			var trelloOption = document.createElement('option');
			trelloOption.setAttribute('value', App.MODE_TRELLO);
			mxUtils.write(trelloOption, mxResources.get('trello'));
			serviceSelect.appendChild(trelloOption);
			
			addLogo(IMAGE_PATH + '/trello-logo.svg', mxResources.get('trello'), App.MODE_TRELLO, 'trello');
		}
	}
	
	if (!Editor.useLocalStorage || urlParams['storage'] == 'device' ||
		(editorUi.getCurrentFile() != null/* && !mxClient.IS_IOS*/ && urlParams['noDevice'] != '1'))
	{
		var deviceOption = document.createElement('option');
		deviceOption.setAttribute('value', App.MODE_DEVICE);
		mxUtils.write(deviceOption, mxResources.get('device'));
		serviceSelect.appendChild(deviceOption);
		
		if (editorUi.mode == App.MODE_DEVICE || !allowBrowser)
		{
			deviceOption.setAttribute('selected', 'selected');
		}
		
		if (showDeviceButton)
		{
			addLogo(IMAGE_PATH + '/osa_drive-harddisk.png', mxResources.get('device'), App.MODE_DEVICE);
		}
	}
	
	if (allowBrowser && isLocalStorage && urlParams['browser'] != '0')
	{
		var browserOption = document.createElement('option');
		browserOption.setAttribute('value', App.MODE_BROWSER);
		mxUtils.write(browserOption, mxResources.get('browser'));
		serviceSelect.appendChild(browserOption);
		
		if (editorUi.mode == App.MODE_BROWSER)
		{
			browserOption.setAttribute('selected', 'selected');
		}
		
		addLogo(IMAGE_PATH + '/osa_database.png', mxResources.get('browser'), App.MODE_BROWSER);
	}

	function change(newMode)
	{
		if (overrideExtension)
		{
			var fn = nameInput.value;
			var idx = fn.lastIndexOf('.');
			
			if (title.lastIndexOf('.') < 0 && (!showButtons || idx < 0))
			{
				newMode = (newMode != null) ? newMode : serviceSelect.value;
				var ext = '';
				
				if (newMode == App.MODE_GOOGLE)
				{
					ext = editorUi.drive.extension;
				}
				else if (newMode == App.MODE_GITHUB)
				{
					ext = editorUi.gitHub.extension;
				}
				else if (newMode == App.MODE_GITLAB)
				{
					ext = editorUi.gitLab.extension;
				}
				else if (newMode == App.MODE_TRELLO)
				{
					ext = editorUi.trello.extension;
				}
				else if (newMode == App.MODE_ONEDRIVE)
				{
					ext = editorUi.oneDrive.extension;
				}
				else if (newMode == App.MODE_DEVICE)
				{
					ext = '.drawio';
				}
				
				if (idx >= 0)
				{
					fn = fn.substring(0, idx);
				}
				
				nameInput.value = fn + ext;
			}
		}
	};

	var btns = document.createElement('div');
	btns.style.marginTop = (showButtons) ? '26px' : '38px';
	btns.style.textAlign = 'center';
	
	if (!showButtons)
	{
		div.appendChild(serviceSelect);
		mxEvent.addListener(serviceSelect, 'change', change);
		change();
	}
	
	if (helpLink != null)
	{
		btns.appendChild(editorUi.createHelpIcon(helpLink));
	}
	
	var cancelBtn = mxUtils.button(mxResources.get((cancelFn != null) ? 'close' : 'cancel'), function()
	{
		if (cancelFn != null)
		{
			cancelFn();
		}
		else
		{
			editorUi.fileLoaded(null);
			editorUi.hideDialog();
			window.close();
			window.location.href = editorUi.getUrl();
		}
	});
	
	cancelBtn.className = 'geBtn';
	
	if (editorUi.editor.cancelFirst && cancelFn == null)
	{
		btns.appendChild(cancelBtn);
	}

	function create(mode)
	{
		var title = nameInput.value;
		
		if (mode == null || (title != null && title.length > 0))
		{
			if (hideDialog)
			{
				editorUi.hideDialog();
			}
			
			createFn(title, mode, nameInput);
		};
	}
	
	if (cancelFn == null)
	{
		var laterBtn = mxUtils.button(mxResources.get('decideLater'), function()
		{
			create(null);
		});
		
		laterBtn.className = 'geBtn';
		btns.appendChild(laterBtn);
	}

	if (allowTab && Editor.popupsAllowed)
	{
		var openBtn = mxUtils.button(mxResources.get('openInNewWindow'), function()
		{
			create('_blank');
		});
		
		openBtn.className = 'geBtn';
		btns.appendChild(openBtn);
	}

	if (CreateDialog.showDownloadButton)
	{
		var downloadButton = mxUtils.button(mxResources.get('download'), function()
		{
			create('download');
		});
		
		downloadButton.className = 'geBtn';
		btns.appendChild(downloadButton);
		
		if (copyBtn != null)
		{
			downloadButton.style.marginTop = '6px';
			btns.style.marginTop = '6px';
		}
	}
		
	if (copyBtn != null)
	{
		mxUtils.br(btns);
		btns.appendChild(copyBtn);
	}
	
	if (/*!mxClient.IS_IOS || */!showButtons)
	{
		var createBtn = mxUtils.button(btnLabel || mxResources.get('create'), function()
		{
			create((showDeviceButton) ? 'download' : ((showButtons) ? App.MODE_DEVICE : serviceSelect.value));
		});
		
		createBtn.className = 'geBtn gePrimaryBtn';
		btns.appendChild(createBtn);
	}
	
	if (!editorUi.editor.cancelFirst || cancelFn != null)
	{
		btns.appendChild(cancelBtn);
	}
	
	mxEvent.addListener(nameInput, 'keypress', function(e)
	{
		if (e.keyCode == 13)
		{
			create((showButtons) ? App.MODE_DEVICE : serviceSelect.value);
		}
		else if (e.keyCode == 27)
		{
			editorUi.fileLoaded(null);
			editorUi.hideDialog();
			window.close();
		}
	});

	div.appendChild(btns);

	// The parts of the dialog for layouts that rearrange them (the Place
	// template of Simple Modern, see SimpleOpen.js)
	this.controls = {title: h3, name: nameInput, type: typeSelect, preview: preview, copy: copyBtn,
		buttons: buttons, logos: logos, footer: btns, cancel: cancelBtn, later: laterBtn, open: openBtn,
		download: downloadButton, create: createBtn, language: languageElt, label: btnLabel};
	this.container = div;
};

/**
 * 
 */
CreateDialog.showDownloadButton = urlParams['noDevice'] != '1';

/**
 * Constructs a new popup dialog.
 */
var PopupDialog = function(editorUi, url, pre, fallback, hideDialog) 
{
	hideDialog = (hideDialog != null) ? hideDialog : true;
	
	var div = document.createElement('div');
	div.style.textAlign = 'center';
	div.style.height = '100%';
	
	mxUtils.write(div, mxResources.get('fileOpenLocation'));
	mxUtils.br(div);
	mxUtils.br(div);

	var replaceBtn = mxUtils.button(mxResources.get('openInThisWindow'), function()
	{
		if (hideDialog)
		{
			editorUi.hideDialog();
		}
		
		if (fallback != null)
		{
			fallback();
		}
	});
	replaceBtn.className = 'geBtn';
	replaceBtn.style.marginBottom = '8px';
	replaceBtn.style.width = '280px';
	div.appendChild(replaceBtn);
	
	mxUtils.br(div);
	
	var wndBtn = mxUtils.button(mxResources.get('openInNewWindow'), function()
	{
		if (hideDialog)
		{
			editorUi.hideDialog();
		}

		if (pre != null)
		{
			pre();
		}
		
		editorUi.openLink(url, null, true);
	});
	wndBtn.className = 'geBtn gePrimaryBtn';
	wndBtn.style.width = replaceBtn.style.width;
	div.appendChild(wndBtn);
	
	mxUtils.br(div);
	mxUtils.br(div);
	mxUtils.write(div, mxResources.get('allowPopups'));
	
	this.container = div;
};

/**
 * Constructs a new image dialog.
 */
 var ImageDialog = function(editorUi, title, initialValue, fn, ignoreExisting, convertDataUri, withCrop, initClipPath)
{
	convertDataUri = (convertDataUri != null) ? convertDataUri : true;
	
	var graph = editorUi.editor.graph;
	var div = document.createElement('div');
	mxUtils.write(div, title);
	
	var inner = document.createElement('div');
	inner.className = 'geTitle';
	inner.style.backgroundColor = 'transparent';
	inner.style.borderColor = 'transparent';
	inner.style.whiteSpace = 'nowrap';
	inner.style.textOverflow = 'clip';
	inner.style.cursor = 'default';
	inner.style.paddingRight = '20px';
	
	var linkInput = document.createElement('input');
	linkInput.setAttribute('value', initialValue);
	linkInput.setAttribute('type', 'text');
	linkInput.setAttribute('spellcheck', 'false');
	linkInput.setAttribute('autocorrect', 'off');
	linkInput.setAttribute('autocomplete', 'off');
	linkInput.setAttribute('autocapitalize', 'off');
	linkInput.style.marginTop = '6px';
	var realWidth = (Graph.fileSupport) ? 460 : 340;
	linkInput.style.width = realWidth - 20 + 'px';
	linkInput.style.backgroundImage = 'url(\'' + Editor.crossImage + '\')';
	linkInput.style.backgroundRepeat = 'no-repeat';
	linkInput.style.backgroundPosition = '100% 50%';
	linkInput.style.paddingRight = '14px';
	
	var cross = document.createElement('div');
	cross.setAttribute('title', mxResources.get('reset'));
	cross.style.position = 'relative';
	cross.style.left = '-16px';
	cross.style.width = '12px';
	cross.style.height = '14px';
	cross.style.cursor = 'pointer';

	// Workaround for inline-block not supported in IE
	cross.style.display = 'inline-block';
	cross.style.top = '3px';
	
	// Needed to block event transparency in IE
	cross.style.background = 'url(\'' + editorUi.editor.transparentImage + '\')';

	mxEvent.addListener(cross, 'click', function()
	{
		linkInput.value = '';
		linkInput.focus();
	});
	
	inner.appendChild(linkInput);
	inner.appendChild(cross);
	div.appendChild(inner);

	var clipPath = initClipPath, cW, cH;

	var insertImage = function(newValue, w, h, resize)
	{
		var dataUri = newValue.substring(0, 5) == 'data:';
		
		if (!editorUi.isOffline() || (dataUri && typeof chrome === 'undefined'))
		{
			if (newValue.length > 0 && editorUi.spinner.spin(document.body, mxResources.get('inserting')))
			{
				var maxSize = 520;
				
				editorUi.loadImage(newValue, function(img)
				{
					editorUi.spinner.stop();
					editorUi.hideDialog();
					var s = (resize === false) ? 1 :
						(w != null && h != null) ? Math.max(w / img.width, h / img.height) :
						Math.min(1, Math.min(maxSize / img.width, maxSize / img.height));
					
					// Handles special case of data URI which needs to be rewritten
					// to be used in a cell style to remove the semicolon
					if (convertDataUri)
					{
						newValue = editorUi.convertDataUri(newValue);
					}
					
					fn(newValue, Math.round(Number(img.width) * s), Math.round(Number(img.height) * s), clipPath, cW, cH);
				}, function()
				{
					editorUi.spinner.stop();
					fn(null);
					editorUi.showError(mxResources.get('error'), mxResources.get('fileNotFound'), mxResources.get('ok'));
		    	});
			}
			else
			{
				editorUi.hideDialog();
				fn(newValue, null, null, clipPath, cW, cH);
			}
		}
		else
		{
			if (convertDataUri)
			{
				newValue = editorUi.convertDataUri(newValue);
			}

			w = (w == null) ? 120 : w;
			h = (h == null) ? 100 : h;
			
			editorUi.hideDialog();				
			fn(newValue, w, h, clipPath, cW, cH);
		}
	};
	
	var apply = function(newValue, resize)
	{
		if (newValue != null)
		{
			var geo = (ignoreExisting) ? null : graph.getModel().getGeometry(graph.getSelectionCell());

			// Reuses width and height of existing cell
			if (geo != null)
			{
				insertImage(newValue, geo.width, geo.height, resize);
			}
			else
			{
				insertImage(newValue, null, null, resize);
			}
		}
		else
		{
			editorUi.hideDialog();
			fn(null);
		}
	};

	this.init = function()
	{
		linkInput.focus();
		
		// Installs drag and drop handler for local images and links
		if (Graph.fileSupport)
		{
			linkInput.setAttribute('placeholder', mxResources.get('dragImagesHere'));
			
			editorUi.addDropHandler(div.parentNode, function(evt)
			{
			    if (evt.dataTransfer.files.length > 0)
			    {
			    	editorUi.importFiles(evt.dataTransfer.files, 0, 0, editorUi.maxImageSize, function(data, mimeType, x, y, w, h, fileName, resize)
			    	{
			    		apply(data, resize);
			    	}, function()
			    	{
			    		// No post processing
			    	}, function(file)
			    	{
			    		// Handles only images
			    		return file.type.substring(0, 6) == 'image/';
			    	}, function(queue)
			    	{
			    		// Invokes elements of queue in order
			    		for (var i = 0; i < queue.length; i++)
			    		{
			    			queue[i]();
			    		}
			    	}, !mxEvent.isControlDown(evt), null, null, true);
	    		}
			    else if (mxUtils.indexOf(evt.dataTransfer.types, 'text/uri-list') >= 0)
			    {
					var uri = evt.dataTransfer.getData('text/uri-list');
					
					if ((/\.(gif|jpg|jpeg|tiff|png|svg)($|\?)/i).test(uri))
					{
				    	apply(decodeURIComponent(uri));
					}
			    }
			});
		}
	};
	
	var btns = document.createElement('div');
	btns.style.marginTop = '14px';
	btns.style.textAlign = 'right';
	
	var cancelBtn = mxUtils.button(mxResources.get('cancel'), function()
	{
		// Just in case a spinner is spinning, has no effect otherwise
		editorUi.spinner.stop();
		editorUi.hideDialog();
	});
	
	cancelBtn.className = 'geBtn';
	
	if (editorUi.editor.cancelFirst)
	{
		btns.appendChild(cancelBtn);
	}

	ImageDialog.filePicked = function(data)
	{
        if (data.action == google.picker.Action.PICKED)
        {
        	if (data.docs[0].thumbnails != null)
        	{
	        	var thumb = data.docs[0].thumbnails[data.docs[0].thumbnails.length - 1];
	        	
	        	if (thumb != null)
	        	{
	        		linkInput.value = thumb.url;
	        	}
        	}
        }
        
        linkInput.focus();
	};

	if (Graph.fileSupport)
	{
		// Inserts the files picked with the Open button of this dialog.
		// Like the drop handler, it ignores diagrams in PNG and SVG files.
		var openFiles = function(files)
		{
			editorUi.importFiles(files, 0, 0, editorUi.maxImageSize, function(data, mimeType, x, y, w, h)
			{
				apply(data);
			}, function()
			{
				// No post processing
			}, function(file)
			{
				// Handles only images
				return file.type.substring(0, 6) == 'image/';
			}, function(queue)
			{
				// Invokes elements of queue in order
				for (var i = 0; i < queue.length; i++)
				{
					queue[i]();
				}
			}, true, null, null, true);
		};

		// The file input is shared by all image dialogs, so the dialog
		// whose Open button was clicked last gets the picked files
		if (editorUi.imgDlgFileInputElt == null)
		{
			var fileInput = document.createElement('input');
			fileInput.setAttribute('multiple', 'multiple');
			fileInput.setAttribute('type', 'file');
			
			mxEvent.addListener(fileInput, 'change', function(evt)
			{
				if (fileInput.files != null)
				{
					if (fileInput.openFiles != null)
					{
						fileInput.openFiles(fileInput.files);
					}
					
		    		// Resets input to force change event for same file (type reset required for IE)
					fileInput.type = '';
					fileInput.type = 'file';
					fileInput.value = '';
				}
			});
			
			fileInput.style.display = 'none';
			document.body.appendChild(fileInput);
			editorUi.imgDlgFileInputElt = fileInput;
		}
		
		var btn = mxUtils.button(mxResources.get('open'), function()
		{
			editorUi.imgDlgFileInputElt.openFiles = openFiles;
			editorUi.imgDlgFileInputElt.click();
		});

		btn.className = 'geBtn';
		btns.appendChild(btn);
	}

	mxEvent.addListener(linkInput, 'keypress', function(e)
	{
		if (e.keyCode == 13)
		{
			apply(linkInput.value);
		}
	});

	var cropBtn = mxUtils.button(mxResources.get('crop'), function()
	{
		var dlg = new CropImageDialog(editorUi, linkInput.value, clipPath, 
				function(clipPath_p, width, height)
			{
				clipPath = clipPath_p;
				cW = width;
				cH = height;
			});
	   
		// The dialog has its size (CropImageDialog.install)
		editorUi.showDialog(dlg.container, dlg.width, dlg.height, true, true,
			null, null, null, dlg.minSize);
	});
	
	if (withCrop)
 	{
 		cropBtn.className = 'geBtn';
		btns.appendChild(cropBtn);
	}
	
	var embedBtn = mxUtils.button(mxResources.get('embed'), function()
	{
		if (linkInput.value.substring(0, 5) != 'data:' && editorUi.spinner.spin(
			document.body, mxResources.get('loading')))
		{
			var converter = editorUi.editor.createImageUrlConverter();
			var src = converter.convert(linkInput.value);
			var img = new Image();

			img.onload = function()
			{
				editorUi.editor.convertImageToDataUri(src, function(uri)
				{
					editorUi.confirmImageResize(function(doResize)
					{
						editorUi.resizeImage(img, uri, mxUtils.bind(this, function(data2, w2, h2)
						{
							editorUi.spinner.stop();

							// Refuses to insert images above a certain size as they kill the app
							if (data2 != null && data2.length < editorUi.maxImageBytes)
							{
								linkInput.value = data2;
								updateButtonStates();
							}
							else
							{
								editorUi.handleError({message: mxResources.get('imageTooBig')});
							}
						}), doResize, editorUi.maxImageSize);
					}, img.width > editorUi.maxImageSize || img.height > editorUi.maxImageSize ||
						uri.length > editorUi.maxImageBytes);
				}, mxUtils.bind(this, function()
				{
					editorUi.handleError({message: mxResources.get('fileNotFound')});
				}));
			};

			img.onerror = function()
			{
				editorUi.spinner.stop();
				editorUi.handleError({message: mxResources.get('fileNotFound')});
			};

			img.src = src;
		}
	});

	function updateButtonStates()
	{
		if (linkInput.value.length > 0)
		{
			cropBtn.removeAttribute('disabled');
		}
		else
		{
			cropBtn.setAttribute('disabled', 'disabled');
		}

		if (linkInput.value.substring(0, 5) != 'data:')
		{
			embedBtn.removeAttribute('disabled');
		}
		else
		{
			embedBtn.setAttribute('disabled', 'disabled');
		}
	};

	embedBtn.className = 'geBtn';

	mxEvent.addListener(linkInput, 'change', function(e)
	{
		clipPath = null;
		updateButtonStates();
	});

	updateButtonStates();
	btns.appendChild(embedBtn);
	
	var applyBtn = mxUtils.button(mxResources.get('apply'), function()
	{
		apply(linkInput.value);
	});
	
	applyBtn.className = 'geBtn gePrimaryBtn';
	btns.appendChild(applyBtn);
	
	if (!editorUi.editor.cancelFirst)
	{
		btns.appendChild(cancelBtn);
	}
	
	// Shows drop icon in dialog background
	if (Graph.fileSupport)
	{
		btns.style.marginTop = '120px';
		div.style.backgroundImage = 'url(\'' + IMAGE_PATH + '/droptarget.png\')';
		div.style.backgroundPosition = 'center 65%';
		div.style.backgroundRepeat = 'no-repeat';
		
		var bg = document.createElement('div');
		bg.style.position = 'absolute';
		bg.style.width = '420px';
		bg.style.top = '58%';
		bg.style.textAlign = 'center';
		bg.style.fontSize = '18px';
		bg.style.color = '#a0c3ff';
		mxUtils.write(bg, mxResources.get('dragImagesHere'));
		div.appendChild(bg);
	}

	div.appendChild(btns);

	this.container = div;

	// The layout of Fusion in the Classic skin where the feature imageDialog
	// is on (Fusion lays the dialog out with its skin in SimpleCode.js)
	ImageDialog.install(editorUi, this, title, initialValue, ignoreExisting);
};

/**
 * The layout of Insert › Image and Edit Image of Fusion (the Place template)
 * in every look: the headline, a drop zone with Choose a File, the URL with
 * Reset, a preview of the image, Crop and Embed on the left of the footer
 * and Insert (Apply for the image of the selection) on the right. The
 * controls of the dialog move into the new layout with their listeners, so
 * the URL, the files of the device, drag and drop, paste into the field,
 * Crop, Embed (with the question to resize large images, maxImageSize and
 * maxImageBytes), the size of the selected shapes and data URIs work as
 * before.
 *
 * The layout (ImageDialog.createLayout) takes a skin: the Classic skin
 * (ImageDialog.skins.classic, docs/dialog-style-guide.md, its CSS in
 * grapheditor.css under .geImageDlg, which takes the colors, the font and
 * the corners of the other dialogs of the theme) behind the feature
 * imageDialog of Editor.featureDefaults (Editor.isImageDialogEnabled), or
 * the skin of Fusion, which SimpleCode.js adds (ImageDialog.skins.fusion),
 * so the code exists once. Where the feature is off the dialog keeps its
 * layout of before.
 */
ImageDialog.skins = {};

/**
 * The outline glyphs of the Classic skin (on a 24 grid, stroke 1.8, round
 * caps), the icons image and close of Fusion (SimpleUi.icons).
 */
ImageDialog.glyphs = {
	image: '<rect x="3.5" y="4.5" width="17" height="15" rx="2"/>' +
		'<circle cx="9" cy="10" r="1.8"/><path d="M20.5 15.5l-5-5L5 19.5"/>',
	close: '<path d="M6 6l12 12M18 6L6 18"/>'
};

/**
 * The Classic skin (docs/dialog-style-guide.md): the headline of the
 * dialogs, the URL as a geDialogFormRow, the glyphs as masks in the color of
 * the text, so that they follow dark mode, the preview with its place kept
 * (No preview while there is no image, so the dialog keeps its size) and
 * the buttons of the dialog in their order (Editor.cancelFirst). A skin has
 * the classes of the parts, idPrefix and labelSuffix, and the builders
 * createIcon, createIconButton, createSubtitle (null for none), prepare
 * (before the layout), fit (after the preview changed), arrangeFooter and
 * optionally getPreviewDelay (default ImageDialog.previewDelay).
 */
ImageDialog.skins.classic = {
	name: 'classic',
	classes: {dialog: 'geImageDlg', head: 'geImageDlgHead', body: 'geImageDlgBody',
		zone: 'geImageDlgDrop', zoneIcon: 'geImageDlgDropIcon', zoneText: 'geImageDlgDropText',
		row: 'geDialogFormRow geImageDlgUrl', label: 'geDialogFormLabel', control: 'geImageDlgControl',
		preview: 'geImageDlgPreview', previewEmpty: 'geImageDlgIsEmpty', empty: 'geImageDlgEmpty',
		replaced: 'geImageDlgReplaced', footer: 'geImageDlgFooter', tools: 'geImageDlgTools'},
	idPrefix: 'geImageDlgUrl-',
	labelSuffix: ':',
	/**
	 * Returns a new glyph of the given name (ImageDialog.glyphs): a mask in
	 * the color of the text.
	 */
	createIcon: function(name)
	{
		var icon = document.createElement('span');
		icon.className = 'geImageDlgGlyph';
		icon.setAttribute('aria-hidden', 'true');

		if (Object.prototype.hasOwnProperty.call(ImageDialog.glyphs, name))
		{
			icon.style.setProperty('--ge-image-glyph', 'url(\'' + Editor.createSvgDataUri(
				'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" ' +
				'stroke="#000" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">' +
				ImageDialog.glyphs[name] + '</svg>') + '\')');
		}

		return icon;
	},
	/**
	 * Returns a button with the given glyph, title and click handler.
	 */
	createIconButton: function(name, title, fn)
	{
		var btn = document.createElement('button');
		btn.setAttribute('type', 'button');
		btn.className = 'geImageDlgClear';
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
	/**
	 * Returns the subtitle of the dialog (none, as the other dialogs of the
	 * theme).
	 */
	createSubtitle: function(ui, graph, cells)
	{
		return null;
	},
	/**
	 * Prepares the given content of the dialog (nothing to do).
	 */
	prepare: function(ui, elt)
	{
		// The size of the dialog is set when it is shown (showImageDialog)
	},
	/**
	 * Called after the preview of the given content changed (nothing to do:
	 * the preview keeps its place).
	 */
	fit: function(ui, elt)
	{
		// The dialog keeps its size
	},
	/**
	 * Puts the buttons of the dialog other than Cancel and the primary button
	 * (Crop and Embed) on the left of the footer and keeps the order of
	 * Cancel and the primary button (Editor.cancelFirst).
	 */
	arrangeFooter: function(ui, btns, primary, cancel)
	{
		var tools = document.createElement('div');
		tools.className = this.classes.tools;
		var children = Array.prototype.slice.call(btns.childNodes);

		for (var i = 0; i < children.length; i++)
		{
			var child = children[i];

			if (child != primary && child != cancel)
			{
				if (child.nodeType == mxConstants.NODETYPE_ELEMENT)
				{
					tools.appendChild(child);
				}
				else
				{
					btns.removeChild(child);
				}
			}
		}

		btns.classList.add(this.classes.footer);
		btns.insertBefore(tools, btns.firstChild);
		btns.style.marginTop = '';
		btns.style.textAlign = '';
	}
};

/**
 * Returns the skin of the image dialog for the current theme: the skin of
 * Fusion in Fusion (if its scripts are loaded), else the Classic skin.
 */
ImageDialog.getSkin = function()
{
	return (typeof Editor.isSimpleModern === 'function' && Editor.isSimpleModern() &&
		ImageDialog.skins.fusion != null) ? ImageDialog.skins.fusion :
		ImageDialog.skins.classic;
};

/**
 * Lays out the given image dialog in the Classic skin where the feature
 * imageDialog is on (Editor.isImageDialogEnabled; Fusion lays it out in
 * SimpleCode.js). Called at the end of the constructor of ImageDialog.
 */
ImageDialog.install = function(ui, dlg, title, initialValue, ignoreExisting)
{
	if (ui != null && ui.editor != null && !ui.editor.isChromelessView() &&
		typeof Editor.isImageDialogEnabled === 'function' && Editor.isImageDialogEnabled() &&
		ImageDialog.getSkin() == ImageDialog.skins.classic)
	{
		try
		{
			ImageDialog.createLayout(ui, dlg, title, initialValue, ignoreExisting, ImageDialog.skins.classic);
		}
		catch (e)
		{
			EditorUi.debug('ImageDialog.install', [ui], 'error', [e]);
		}
	}
};

/**
 * Replaces the layout of the given image dialog with the layout in the given
 * skin. Returns the skin, or null if the dialog keeps its layout (if its
 * content has changed). The skin is also dlg.layoutSkin.
 */
ImageDialog.createLayout = function(ui, dlg, title, initialValue, ignoreExisting, skin)
{
	var classes = skin.classes;
	var graph = ui.editor.graph;
	var elt = dlg.container;
	var input = elt.querySelector('input[type="text"]');
	var inner = (input != null) ? input.parentNode : null;
	var cross = (input != null) ? input.nextSibling : null;
	var btns = elt.lastChild;
	var primary = (btns != null) ? btns.querySelector('.gePrimaryBtn') : null;

	// Keeps the previous layout if the dialog has changed
	if (input == null || inner == null || inner.parentNode != elt || cross == null ||
		primary == null || btns.nodeName != 'DIV' || primary.parentNode != btns)
	{
		return null;
	}

	// The buttons of the dialog by their labels
	var find = function(key)
	{
		for (var i = 0; i < btns.children.length; i++)
		{
			if (btns.children[i].nodeName == 'BUTTON' &&
				mxUtils.trim(btns.children[i].textContent) == mxResources.get(key))
			{
				return btns.children[i];
			}
		}

		return null;
	};

	var cancel = find('cancel');
	var open = find('open');
	var name = mxUtils.trim(String(title || '').replace(/:\s*$/, ''));
	var cells = (ignoreExisting) ? [] : graph.getSelectionCells();
	var action = title == mxResources.get('image') + ' (' + mxResources.get('url') + '):';
	var insert = action && cells.length == 0;

	elt.classList.add.apply(elt.classList, classes.dialog.split(' '));
	skin.prepare(ui, elt);
	elt.style.backgroundImage = '';

	// The title (text) and the caption of the drop target are replaced
	for (var i = elt.childNodes.length - 1; i >= 0; i--)
	{
		var child = elt.childNodes[i];

		if (child.nodeType == mxConstants.NODETYPE_TEXT)
		{
			elt.removeChild(child);
		}
		else if (child != inner && child != btns && child.style != null &&
			child.style.position == 'absolute')
		{
			child.classList.add(classes.replaced);
		}
	}

	var head = document.createElement('div');
	head.className = classes.head;
	var h3 = document.createElement('h3');
	mxUtils.write(h3, (action) ? mxResources.get((initialValue != null && initialValue != '') ?
		'editImage' : 'insertImage') : name);
	head.appendChild(h3);
	var sub = skin.createSubtitle(ui, graph, cells);

	if (sub != null)
	{
		head.appendChild(sub);
	}

	elt.insertBefore(head, elt.firstChild);

	var body = document.createElement('div');
	body.className = classes.body;
	elt.insertBefore(body, inner);
	inner.classList.add(classes.replaced);

	// The drop zone (the whole dialog takes drops, see ImageDialog.init)
	if (open != null)
	{
		var zone = document.createElement('div');
		zone.className = classes.zone;
		var icon = document.createElement('span');
		icon.className = classes.zoneIcon;
		icon.appendChild(skin.createIcon('image'));
		zone.appendChild(icon);
		var hint = document.createElement('span');
		hint.className = classes.zoneText;
		mxUtils.write(hint, mxResources.get('dragImagesHere'));
		zone.appendChild(hint);
		open.textContent = mxResources.get('chooseFile');
		zone.appendChild(open);
		body.appendChild(zone);
	}

	// The URL with Reset
	var row = document.createElement('div');
	row.className = classes.row;
	var label = document.createElement('label');

	if (classes.label != null)
	{
		label.className = classes.label;
	}

	mxUtils.write(label, mxResources.get('url') + (skin.labelSuffix || ''));
	row.appendChild(label);
	var control = document.createElement('div');
	control.className = classes.control;
	row.appendChild(control);
	input.id = skin.idPrefix + Editor.guid();
	label.setAttribute('for', input.id);
	input.setAttribute('aria-label', mxResources.get('url'));
	input.style.width = '';
	input.style.marginTop = '';
	input.style.paddingRight = '';
	input.style.backgroundImage = '';
	control.appendChild(input);
	control.appendChild(skin.createIconButton('close', mxResources.get('reset'), function()
	{
		cross.click();
		update();
	}));
	body.appendChild(row);

	// The preview of the image (data URIs, and links where requests to
	// other hosts are allowed). An img never runs scripts of an SVG.
	var preview = document.createElement('div');
	preview.className = classes.preview;
	preview.setAttribute('aria-hidden', 'true');
	var img = document.createElement('img');
	img.setAttribute('alt', '');
	preview.appendChild(img);

	if (classes.empty != null)
	{
		var empty = document.createElement('span');
		empty.className = classes.empty;
		mxUtils.write(empty, mxResources.get('noPreview'));
		preview.appendChild(empty);
	}

	body.appendChild(preview);

	// Shows or hides the preview, or keeps its place (previewEmpty)
	var show = function(visible)
	{
		if (classes.previewEmpty != null)
		{
			if (visible)
			{
				preview.classList.remove(classes.previewEmpty);
			}
			else
			{
				preview.classList.add(classes.previewEmpty);
			}
		}
		else
		{
			preview.style.display = (visible) ? '' : 'none';
		}
	};

	var shown = null;

	var fit = function()
	{
		skin.fit(ui, elt);
	};

	var update = function()
	{
		var value = mxUtils.trim(input.value);
		var ok = /^data:image\//i.test(value) || (urlParams['lockdown'] != '1' &&
			/^https?:\/\/[^\s]+$/i.test(value));

		if (!ok)
		{
			shown = null;
			img.removeAttribute('src');
			show(false);
		}
		else if (value != shown)
		{
			shown = value;
			show(false);
			img.setAttribute('src', value);
		}

		fit();
	};

	mxEvent.addListener(img, 'load', function()
	{
		show(true);
		fit();
	});

	mxEvent.addListener(img, 'error', function()
	{
		show(false);
		fit();
	});

	var thread = null;

	mxEvent.addListener(input, 'input', function()
	{
		window.clearTimeout(thread);
		thread = window.setTimeout(update, (skin.getPreviewDelay != null) ?
			skin.getPreviewDelay() : ImageDialog.previewDelay);
	});

	mxEvent.addListener(input, 'change', update);

	// Embed and the picker set the field without an event
	var desc = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value');

	if (desc != null && desc.get != null && desc.set != null)
	{
		Object.defineProperty(input, 'value', {configurable: true,
			get: function()
			{
				return desc.get.call(this);
			},
			set: function(value)
			{
				desc.set.call(this, value);
				window.setTimeout(update, 0);
			}});
	}

	show(false);
	window.setTimeout(update, 0);

	// The drop zone names what can be dropped, the field needs no
	// placeholder (init sets it)
	var init = dlg.init;

	dlg.init = function()
	{
		init.apply(this, arguments);
		input.removeAttribute('placeholder');
	};

	// Insert for a new image, Apply for the image of the selection
	if (insert)
	{
		primary.textContent = mxResources.get('insert');
	}

	skin.arrangeFooter(ui, btns, primary, cancel);
	dlg.layoutSkin = skin;

	return skin;
};

/**
 * Delay of the preview after typing in the URL (ms; a skin may have its own,
 * getPreviewDelay).
 */
ImageDialog.previewDelay = 300;

/**
 * Overrides link dialog to add Google Picker. mixed is an optional object
 * whose link and linkTarget flags mark values that differ between the cells
 * being edited. A mixed link shows an empty field and stays unchanged if the
 * result is empty and the user neither typed into the field nor reset it. A
 * mixed target shows an indeterminate checkbox and stays unchanged if it was
 * not clicked. fn is then called with an object as its fourth argument whose
 * link and linkTarget flags mark the mixed values the user left unchanged,
 * so the caller keeps each cell's own value.
 */
var LinkDialog = function(editorUi, initialValue, btnLabel, fn, showPages,
	showNewWindowOption, linkTarget, mixed)
{
	var div = document.createElement('div');
	div.style.paddingBottom = '10px';

	var hd = document.createElement('h3');
	mxUtils.write(hd, mxResources.get('editLink'));
	div.appendChild(hd);

	var urlRadio = document.createElement('input');
	urlRadio.setAttribute('value', 'url');
	urlRadio.setAttribute('type', 'radio');
	urlRadio.setAttribute('name', 'geLinkDialogOption');

	var pageRadio = document.createElement('input');
	pageRadio.setAttribute('value', 'url');
	pageRadio.setAttribute('type', 'radio');
	pageRadio.setAttribute('name', 'geLinkDialogOption');

	// Third option: a custom action encoded as a data:action/json,... URI.
	// Currently the only editable action kind is "animation"; the picker is
	// shaped to grow (toggle, highlight, etc. can plug in later).
	var actionRadio = document.createElement('input');
	actionRadio.setAttribute('value', 'action');
	actionRadio.setAttribute('type', 'radio');
	actionRadio.setAttribute('name', 'geLinkDialogOption');

	// Holds the current encoded action URL (data:action/json,...). Updated
	// when the user finishes editing via CustomActionDialog.
	var actionValue = (initialValue != null &&
		initialValue.substring(0, 17) == 'data:action/json,') ? initialValue : null;

	var mixedLink = mixed != null && mixed.link == true;
	var mixedTarget = mixed != null && mixed.linkTarget == true;
	var linkEdited = false;

	var linkInput = document.createElement('input');
	linkInput.setAttribute('placeholder', mxResources.get((mixedLink) ?
		'multipleValues' : 'dragUrlsHere'));
	linkInput.setAttribute('type', 'text');
	linkInput.style.flex = '1';
	linkInput.style.minWidth = '0';

	mxEvent.addListener(linkInput, 'input', function()
	{
		linkEdited = true;
	});

	var cross = document.createElement('div');
	cross.setAttribute('title', mxResources.get('reset'));
	cross.style.backgroundImage = 'url(' + Editor.crossImage + ')';
	cross.className = 'geAdaptiveAsset';
	cross.style.width = '12px';
	cross.style.height = '14px';
	cross.style.cursor = 'pointer';
	cross.style.flexShrink = '0';
	cross.style.marginLeft = '-20px';
	cross.style.marginRight = '8px';

	var pageSelect = document.createElement('select');
	pageSelect.style.flex = '1';
	pageSelect.style.minWidth = '0';
	pageSelect.style.marginLeft = '0';

	var checkUrl = Dialog.checkRadioOnInput(linkInput, urlRadio, pageRadio);
	Dialog.checkRadioOnInput(pageSelect, pageRadio, urlRadio);

	mxEvent.addListener(cross, 'click', function()
	{
		linkInput.value = '';
		checkUrl();
		linkInput.focus();
		linkEdited = true;
	});

	Editor.initKeyboardButton(cross);

	var newWindowCheckbox = document.createElement('input');
	newWindowCheckbox.setAttribute('type', 'checkbox');

	if (linkTarget != null)
	{
		newWindowCheckbox.setAttribute('checked', 'checked');
		newWindowCheckbox.defaultChecked = true;
	}

	linkTarget = (linkTarget != null) ? linkTarget : '_blank';
	newWindowCheckbox.setAttribute('title', linkTarget);

	// Clicking clears the indeterminate state, so it is
	// still set when the user left the targets unchanged
	newWindowCheckbox.indeterminate = mixedTarget;

	var getUnchanged = function(value)
	{
		return {link: mixedLink && !linkEdited && value == '',
			linkTarget: mixedTarget && newWindowCheckbox.indeterminate};
	};

	// Link section
	var linkSection = document.createElement('div');
	linkSection.className = 'geDialogSection';

	if (showPages && editorUi.pages != null)
	{
		if (actionValue != null)
		{
			actionRadio.setAttribute('checked', 'checked');
			actionRadio.defaultChecked = true;
		}
		else if (initialValue != null && Graph.isPageLink(initialValue))
		{
			pageRadio.setAttribute('checked', 'checked');
			pageRadio.defaultChecked = true;
		}
		else
		{
			linkInput.setAttribute('value', initialValue);
			urlRadio.setAttribute('checked', 'checked');
			urlRadio.defaultChecked = true;
		}

		// URL row
		var urlRow = document.createElement('div');
		urlRow.className = 'geDialogCheckRow';
		urlRow.appendChild(urlRadio);
		urlRow.appendChild(linkInput);
		urlRow.appendChild(cross);

		if (showNewWindowOption)
		{
			var nwLabel = document.createElement('label');
			nwLabel.style.display = 'flex';
			nwLabel.style.alignItems = 'center';
			nwLabel.style.gap = '4px';
			nwLabel.style.marginLeft = '8px';
			nwLabel.style.whiteSpace = 'nowrap';
			nwLabel.style.fontSize = '13px';
			nwLabel.appendChild(newWindowCheckbox);
			mxUtils.write(nwLabel, mxResources.get('openInNewWindow'));
			urlRow.appendChild(nwLabel);
		}

		linkSection.appendChild(urlRow);

		// Page row
		var pageFound = false;

		for (var i = 0; i < editorUi.pages.length; i++)
		{
			var pageOption = document.createElement('option');
			mxUtils.write(pageOption, editorUi.pages[i].getName() ||
				mxResources.get('pageWithNumber', [i + 1]));
			pageOption.setAttribute('value', 'data:page/id,' +
				editorUi.pages[i].getId());

			if (initialValue == pageOption.getAttribute('value'))
			{
				pageOption.setAttribute('selected', 'selected');
				pageFound = true;
			}

			pageSelect.appendChild(pageOption);
		}

		if (!pageFound && pageRadio.checked)
		{
			var notFoundOption = document.createElement('option');
			mxUtils.write(notFoundOption, mxResources.get('pageNotFound'));
			notFoundOption.setAttribute('disabled', 'disabled');
			notFoundOption.setAttribute('selected', 'selected');
			notFoundOption.setAttribute('value', 'pageNotFound');
			pageSelect.appendChild(notFoundOption);

			mxEvent.addListener(pageSelect, 'change', function()
			{
				if (notFoundOption.parentNode != null && !notFoundOption.selected)
				{
					notFoundOption.parentNode.removeChild(notFoundOption);
				}
			});
		}

		var pageRow = document.createElement('div');
		pageRow.className = 'geDialogCheckRow';
		pageRow.style.marginTop = '6px';
		pageRow.appendChild(pageRadio);
		pageRow.appendChild(pageSelect);
		linkSection.appendChild(pageRow);

		// Action row — third option. Shows a summary of the current action
		// and an "Edit…" button that opens the CustomActionDialog.
		var actionRow = document.createElement('div');
		actionRow.className = 'geDialogCheckRow';
		actionRow.style.marginTop = '6px';
		actionRow.appendChild(actionRadio);

		var actionSummary = document.createElement('span');
		// line-height keeps descenders (g, y, p) from being cropped by the
		// overflow:hidden that drives the horizontal ellipsis.
		actionSummary.style.cssText = 'flex:1;min-width:0;font-size:13px;' +
			'line-height:1.5;' +
			'color:light-dark(var(--strong-text-color), var(--dark-strong-text-color));' +
			'overflow:hidden;text-overflow:ellipsis;white-space:nowrap;' +
			'margin-left:8px';

		// Button label flips between Insert (no action yet) and Edit
		// (an action is configured) so we can drop the dedicated
		// noActionYet resource — the empty state is conveyed by the
		// label "Action" + the "Insert" affordance on the button.
		var editActionBtn = mxUtils.button('', function()
		{
			actionRadio.checked = true;

			// editCustomAction hides the LinkDialog modal first, then opens
			// a non-modal CustomActionDialog. Once the user saves there, we
			// go directly through fn() to write the link onto the cell —
			// the LinkDialog is already gone so we can't round-trip back
			// through its OK button.
			LinkDialog.editCustomAction(editorUi, actionValue, function(newValue)
			{
				actionValue = newValue;
				fn(newValue, LinkDialog.selectedDocs,
					(newWindowCheckbox.checked) ? linkTarget : null,
					getUnchanged(newValue));
			}, editorUi.editor.graph.getSelectionCells());
		});
		editActionBtn.className = 'geBtn';

		var updateActionSummary = function()
		{
			actionSummary.textContent = '';

			if (actionValue == null)
			{
				mxUtils.write(actionSummary,
					mxResources.get('action'));
				editActionBtn.textContent = mxResources.get('insert');
				return;
			}

			editActionBtn.textContent = mxResources.get('edit');

			try
			{
				var json = JSON.parse(actionValue.substring(17));
				var label;

				// Prefer the user's title — it's set explicitly in the
				// custom-action dialog and tends to be more descriptive
				// than any auto-generated summary.
				if (typeof json.title == 'string' && json.title.trim() != '')
				{
					label = json.title.trim();
				}
				else
				{
					var n = (json.actions != null) ? json.actions.length : 0;
					var first = (n > 0) ? Object.keys(json.actions[0])[0] : '';

					// "Effects (3 steps)" fallback — labels a cell-link
					// custom action whose payload is `{animation:{steps:[…]}}`.
					if (first == 'animation' && json.actions[0].animation.steps != null)
					{
						var sc = json.actions[0].animation.steps.length;
						var name = mxResources.get('effects');
						label = name + ' (' + sc + ')';
					}
					else if (first != '')
					{
						// Resolve the action key (e.g. "fadeIn") to its
						// human-readable, capitalized, localized label
						// via the schema catalogue ("Fade In"). Falls
						// back to the raw key only if the schema is
						// unknown for some reason. `schema.labelKey`
						// overrides the default key→resource lookup
						// (used by viewbox → `view`).
						var schema = (CustomActionDialog != null) ?
							CustomActionDialog.SCHEMAS[first] : null;
						var fallback = (schema != null) ? schema.label : first;
						var resKey = (schema != null && schema.labelKey) ?
							schema.labelKey : first;
						label = mxResources.get(resKey, null, fallback);
					}
					else
					{
						label = mxResources.get('action');
					}
				}

				mxUtils.write(actionSummary, label);
			}
			catch (e)
			{
				mxUtils.write(actionSummary, '(' +
					mxResources.get('invalid') + ')');
			}
		};

		updateActionSummary();
		actionRow.appendChild(actionSummary);

		editActionBtn.style.marginLeft = '8px';
		actionRow.appendChild(editActionBtn);

		linkSection.appendChild(actionRow);
	}
	else
	{
		linkInput.setAttribute('value', initialValue);

		var urlRow = document.createElement('div');
		urlRow.className = 'geDialogFormRow';
		urlRow.appendChild(linkInput);
		urlRow.appendChild(cross);
		linkSection.appendChild(urlRow);
	}

	div.appendChild(linkSection);

	var mainBtn = mxUtils.button(btnLabel, function()
	{
		editorUi.hideDialog();

		var value;

		if (actionRadio.checked)
		{
			value = (actionValue != null) ? actionValue : initialValue;
		}
		else if (pageRadio.checked)
		{
			value = (pageSelect.value !== 'pageNotFound') ?
				pageSelect.value : initialValue;
		}
		else
		{
			value = linkInput.value;
		}

		fn(value, LinkDialog.selectedDocs, (newWindowCheckbox.checked) ?
			linkTarget : null, getUnchanged(value));
	});
	mainBtn.style.verticalAlign = 'middle';
	mainBtn.className = 'geBtn gePrimaryBtn';

	this.init = function()
	{
		if (pageRadio.checked)
		{
			pageSelect.focus();
		}
		else
		{
			linkInput.focus();

			if (mxClient.IS_GC || mxClient.IS_FF || document.documentMode >= 5)
			{
				linkInput.select();
			}
			else
			{
				document.execCommand('selectAll', false, null);
			}
		}

		// Installs drag and drop handler for links
		if (Graph.fileSupport && div.parentNode != null)
		{
			editorUi.addDropHandler(div.parentNode, function(evt)
			{
				try
				{
					if (mxUtils.indexOf(evt.dataTransfer.types, 'text/uri-list') >= 0)
					{
						linkInput.value = decodeURIComponent(evt.dataTransfer.getData('text/uri-list'));
						urlRadio.setAttribute('checked', 'checked');
						urlRadio.checked = true;
						mainBtn.click();
					}
				}
				catch (e)
				{
					editorUi.handleError(e);
				}
			});
		}
	};

	var btns = document.createElement('div');
	btns.style.marginTop = '34px';
	btns.style.textAlign = 'right';

	if (!editorUi.isOffline())
	{
		btns.appendChild(editorUi.createHelpIcon('https://www.drawio.com/doc/faq/custom-links'));
	}

	var cancelBtn = mxUtils.button(mxResources.get('cancel'), function()
	{
		editorUi.hideDialog();
	});
	cancelBtn.style.verticalAlign = 'middle';
	cancelBtn.className = 'geBtn';

	if (editorUi.editor.cancelFirst)
	{
		btns.appendChild(cancelBtn);
	}

	LinkDialog.selectedDocs = null;

	LinkDialog.filePicked = function(data)
	{
		if (data.action == google.picker.Action.PICKED)
		{
			LinkDialog.selectedDocs = data.docs;
			var href = data.docs[0].url;

			if (data.docs[0].mimeType == 'application/mxe' || (data.docs[0].mimeType != null &&
				data.docs[0].mimeType.substring(0, 23) == 'application/vnd.jgraph.'))
			{
				href = 'https://app.diagrams.net/#G' + data.docs[0].id;
			}
			else if (data.docs[0].mimeType == 'application/vnd.google-apps.folder')
			{
				// Do not use folderview in data.docs[0].url link to Google Drive instead
				href = 'https://drive.google.com/#folders/' + data.docs[0].id;
			}

			linkInput.value = href;
			checkUrl();
			linkInput.focus();
		}
		else
		{
			LinkDialog.selectedDocs = null;
		}

		linkInput.focus();
	};

	var selectDropdown = document.createElement('select');
	selectDropdown.className = 'geBtn';
	selectDropdown.style.position = 'relative';
	selectDropdown.style.top = '1px';
	selectDropdown.style.maxWidth = '120px';
	var selectFn = {};

	var option = document.createElement('option');
	mxUtils.write(option, mxResources.get('select') + '...');
	option.value = '';
	selectDropdown.appendChild(option);

	function addButton(key, fn)
	{
		var option = document.createElement('option');
		mxUtils.write(option, mxResources.get(key));
		option.value = key;
		selectDropdown.appendChild(option);
		selectFn[key] = fn;
	};

	if (typeof(google) != 'undefined' && typeof(google.picker) != 'undefined' && editorUi.drive != null)
	{
		addButton('googleDrive', function()
		{
			if (editorUi.spinner.spin(document.body, mxResources.get('authorizing')))
			{
				editorUi.drive.checkToken(mxUtils.bind(this, function()
				{
					editorUi.spinner.stop();

					// Creates one picker and reuses it to avoid polluting the DOM
					if (editorUi.linkPicker == null)
					{
						var picker = editorUi.drive.createLinkPicker();

						editorUi.linkPicker = picker.setCallback(function(data)
						{
							LinkDialog.filePicked(data);
						}).build();
					}

					editorUi.linkPicker.setVisible(true);
				}));
			}
		});
	}

	if (editorUi.oneDrive != null)
	{
		addButton('oneDrive', function()
		{
			editorUi.oneDrive.pickFile(function(id, files)
			{
				if (files != null && files.value != null && files.value.length > 0)
				{
					linkInput.value = files.value[0].webUrl;
					checkUrl();
					linkInput.focus();
				}
			}, true);
		});
	}

	if (editorUi.gitHub != null)
	{
		addButton('github', function()
		{
			editorUi.gitHub.pickFile(function(path)
			{
				if (path != null)
				{
					var tokens = path.split('/');
					var org = tokens[0];
					var repo = tokens[1];
					var ref = tokens[2];
					var path = tokens.slice(3, tokens.length).join('/');

					linkInput.value = 'https://github.com/' + org + '/' +
						repo + '/blob/' + ref + '/' + path;
					checkUrl();
					linkInput.focus();
				}
			});
		});
	}

	if (editorUi.gitLab != null)
	{
		addButton('gitlab', function()
		{
			editorUi.gitLab.pickFile(function(path)
			{
				if (path != null)
				{
					var tokens = path.split('/');
					var org = tokens[0];
					var repo = tokens[1];
					var ref = tokens[2];
					var path = tokens.slice(3, tokens.length).join('/');

					linkInput.value = DRAWIO_GITLAB_URL + '/' + org + '/' +
						repo + '/blob/' + ref + '/' + path;
					checkUrl();
					linkInput.focus();
				}
			});
		});
	}

	if (selectDropdown.children.length > 1)
	{
		btns.appendChild(selectDropdown);

		mxEvent.addListener(selectDropdown, 'change', function(evt)
		{
			if (selectFn[selectDropdown.value] != null)
			{
				selectFn[selectDropdown.value]();
				selectDropdown.value = '';
			}
		});
	}

	mxEvent.addListener(linkInput, 'keypress', function(e)
	{
		if (e.keyCode == 13)
		{
			mainBtn.click();
		}
	});

	btns.appendChild(mainBtn);

	if (!editorUi.editor.cancelFirst)
	{
		btns.appendChild(cancelBtn);
	}

	div.appendChild(btns);

	// The parts of the dialog for layouts that rearrange them (the Form
	// template of Simple Modern, see SimpleForms.js)
	this.controls = {title: hd, section: linkSection, buttons: btns, url: urlRadio, page: pageRadio,
		action: actionRadio, link: linkInput, cross: cross, pages: pageSelect,
		newWindow: (showNewWindowOption) ? newWindowCheckbox : null, actionSummary: actionSummary,
		actionButton: editActionBtn, kinds: urlRow != null && urlRow.className == 'geDialogCheckRow',
		mixed: mixed};
	this.urlInput = linkInput;
	this.container = div;

	// The Form template in Classic and Simple (FormTemplate.js); Fusion lays
	// the dialog out in SimpleForms.js
	if (typeof editorUi.installLinkLayout === 'function')
	{
		editorUi.installLinkLayout(this);
	}
};

/**
 * Static helper used by the LinkDialog's "Action" row. Closes the (modal)
 * LinkDialog and opens a CustomActionDialog (non-modal mxWindow) so the
 * user can freely select cells in the canvas while editing the action.
 *
 * The CustomActionDialog calls `onSave(newValue)` with a fully-encoded
 * `data:action/json,...` URL when the user clicks Save, or with the empty
 * string when the last action was deleted — the callers read that as
 * "remove the link". If the user cancels (closes without saving), nothing
 * happens — the cell keeps whatever link it had before Edit Link was
 * opened.
 */
LinkDialog.editCustomAction = function(editorUi, currentValue, onSave, cells)
{
	editorUi.hideDialog();

	var open = function()
	{
		var dlg = new CustomActionDialog(editorUi, currentValue, onSave, cells);
		dlg.cells = cells;
		editorUi.actionWindow = dlg;

		// The reference is cleared on close, so a fresh Edit later opens a
		// new dialog bound to the current cell. The closed dialog is never
		// shown again and is destroyed to remove its listeners on the model,
		// the editor and the window. Deferred as it can close from inside
		// one of these listeners (fileLoaded), where removing the listener
		// would skip the next one.
		dlg.window.addListener('hide', function()
		{
			editorUi.actionWindow = null;

			window.setTimeout(function()
			{
				if (dlg.window.div != null)
				{
					dlg.destroy();
				}
			}, 0);
		});
	};

	var current = editorUi.actionWindow;

	if (current != null && current.window != null && current.window.isVisible())
	{
		// Edit… again for the same cells: bring the open editor back instead
		// of stacking a duplicate.
		if (LinkDialog.sameCells(current.cells, cells))
		{
			current.window.setVisible(true);
			current.window.activate();
			return;
		}

		// Another cell's link: the open editor is bound to the other cell's
		// save callback, so refocusing it would save the edits onto the wrong
		// cell (and silently dropped this Insert/Edit). Close it through its
		// unsaved-changes prompt and open a fresh one for these cells — if the
		// user keeps the open editor, nothing else happens.
		if (current.requestClose != null)
		{
			current.requestClose(open);
			return;
		}
	}

	open();
};

/**
 * Returns true if both arrays hold the same cells in the same order.
 */
LinkDialog.sameCells = function(a, b)
{
	if (a == null || b == null || a.length != b.length)
	{
		return false;
	}

	for (var i = 0; i < a.length; i++)
	{
		if (a[i] != b[i])
		{
			return false;
		}
	}

	return true;
};

// End-user manual for the animation / custom-action editors.
var ANIMATION_HELP_URL =
	'https://www.drawio.com/docs/manual/links-tooltips-tags/animations-custom-actions/';


/**
 * Polished selector styles (cell-list chip, tag pills, tag picker popover).
 * Installed once on first use, then shared by every dialog that calls
 * `createCellListField` / `createTagListField`.
 */
function installCustomActionStyles()
{
	if (installCustomActionStyles._done) return;
	installCustomActionStyles._done = true;

	var css = [
		// Field (label + chip + buttons grouped together)
		'.geSelField{display:inline-flex;align-items:center;gap:6px;',
			'font:12px/1.3 -apple-system,BlinkMacSystemFont,"Segoe UI",Roboto,',
			'Helvetica,Arial,sans-serif;-webkit-font-smoothing:antialiased}',
		'.geSelFieldLabel{color:light-dark(var(--secondary-text-color), var(--dark-secondary-text-color));',
			'font-weight:500;letter-spacing:0.01em}',

		// Chip (the count pill itself)
		'.geSelChip{display:inline-flex;align-items:center;gap:4px;',
			'min-height:24px;padding:2px 10px;border-radius:999px;',
			'border:1px solid light-dark(var(--field-border-color), var(--dark-field-border-color));',
			'background:light-dark(var(--soft-color), var(--dark-card-color));',
			'color:light-dark(var(--strong-text-color), var(--dark-strong-text-color));font:inherit;font-weight:500;',
			// flex:0 0 auto so the chip never shrinks below its content
			// — when the dialog narrows the row overflows (clipped by
			// row.overflow:hidden) from the right edge instead of the
			// numeric inputs sliding into the chip's space.
			'flex:0 0 auto;max-width:100%;',
			'white-space:nowrap;user-select:none;',
			'transition:background-color .15s,',
			'border-color .15s,box-shadow .15s}',
		'.geSelChipReadOnly{cursor:default}',
		// Tag chip is clickable (opens picker) so it gets hover affordance
		'button.geSelChip,a.geSelChip{cursor:pointer}',
		'button.geSelChip:hover,a.geSelChip:hover{',
			'background:light-dark(var(--soft-hover-color), var(--dark-soft-hover-color));',
			'border-color:light-dark(var(--strong-border-color), var(--dark-strong-border-color))}',
		'button.geSelChip:focus-visible{outline:2px solid ',
			'light-dark(var(--focus-color), var(--dark-focus-color));outline-offset:1px}',
		'.geSelChipEmpty{color:light-dark(var(--faint-text-color), var(--dark-faint-text-color));',
			'border-style:dashed;background:transparent}',
		'.geSelChipAll{background:light-dark(var(--mention-background-color), var(--dark-mention-background-color));',
			'border-color:light-dark(#a3c4f8,#2a5aa8);',
			'color:light-dark(var(--mention-color), var(--dark-mention-color))}',
		// Chip whose list names cells or layers that no longer exist in
		// the diagram — same amber as geAnimationFieldWarn, and kept on
		// hover, which would otherwise swap in the strong border.
		'.geSelChip.geSelChipWarn,.geSelChip.geSelChipWarn:hover{',
			'border-color:light-dark(#e6a700,#ffcc4d);',
			'box-shadow:0 0 0 1px light-dark(rgba(230,167,0,0.25),',
			'rgba(255,204,77,0.25))}',
		'.geSelChipTags{padding:2px 6px;gap:3px}',
		// Disclosure caret on chips that open a popover
		'.geSelChipExpandable::after{content:"";display:inline-block;',
			'width:5px;height:5px;margin-left:6px;',
			'border:solid currentColor;border-width:0 1.4px 1.4px 0;',
			'transform:translateY(-2px) rotate(45deg);opacity:.55}',

		// Icon-only inline buttons (Use Selection / Show on Canvas)
		'.geSelIconBtn{display:inline-flex;align-items:center;justify-content:center;',
			'width:24px;height:24px;padding:0;border-radius:6px;',
			'border:1px solid light-dark(var(--field-border-color), var(--dark-field-border-color));',
			'background:light-dark(var(--field-color), var(--dark-field-color));',
			'color:light-dark(var(--text-color), var(--dark-text-color));cursor:pointer;',
			'transition:background-color .15s,border-color .15s,color .15s}',
		'.geSelIconBtn:hover{background:light-dark(var(--soft-color), var(--dark-card-color));',
			'border-color:light-dark(var(--strong-border-color), var(--dark-strong-border-color));',
			'color:light-dark(var(--focus-color), var(--dark-focus-color))}',
		'.geSelIconBtn:focus-visible{outline:2px solid ',
			'light-dark(var(--focus-color), var(--dark-focus-color));outline-offset:1px}',
		'.geSelIconBtn:active{background:light-dark(var(--inactive-color), var(--dark-soft-color))}',
		'.geSelIconBtnActive{background:light-dark(var(--focus-color), var(--dark-focus-color));',
			'border-color:light-dark(var(--focus-color), var(--dark-focus-color));',
			'color:#ffffff}',
		'.geSelIconBtnActive:hover{background:light-dark(#0062c4,#1a90ff);',
			'border-color:light-dark(#0062c4,#1a90ff);',
			'color:#ffffff}',
		'.geSelIconBtn svg{display:block}',

		// Tag picker popover — matches the inline-toolbar popover style
		// (12px radius, soft shadow, bouncy scale-in animation with
		// transform-origin pinned to the arrow tip).
		'.geTagPicker{position:fixed;z-index:10000;min-width:220px;max-width:300px;',
			'background:light-dark(var(--field-color), var(--dark-field-color));',
			'border:1px solid light-dark(#d0d0d0,#505050);border-radius:12px;',
			'box-shadow:0 4px 16px rgba(0,0,0,0.15);',
			'font:12px/1.3 -apple-system,BlinkMacSystemFont,"Segoe UI",Roboto,',
			'Helvetica,Arial,sans-serif;color:light-dark(var(--strong-text-color), var(--dark-strong-text-color));',
			'opacity:0;transform:scale(0);',
			'transition:transform .2s cubic-bezier(0.34,1.56,0.64,1),',
			'opacity .1s ease-out}',
		'.geTagPickerOpen{opacity:1;transform:scale(1)}',
		// Arrow notch — CSS triangle outside the popover. Two stacked
		// triangles give the hairline border without leaving any
		// rotated-square bleed inside the popover's content area.
		'.geTagPickerArrow{position:absolute;top:-7px;width:0;height:0;',
			'border-left:7px solid transparent;border-right:7px solid transparent;',
			'border-bottom:7px solid light-dark(var(--field-border-color), var(--dark-field-border-color));',
			'pointer-events:none}',
		'.geTagPickerArrow::after{content:"";position:absolute;',
			'top:1px;left:-6px;width:0;height:0;',
			'border-left:6px solid transparent;border-right:6px solid transparent;',
			'border-bottom:6px solid light-dark(var(--field-color), var(--dark-field-color))}',
		'.geTagPickerArrowBottom{top:auto;bottom:-7px;',
			'border-bottom:none;',
			'border-top:7px solid light-dark(var(--field-border-color), var(--dark-field-border-color))}',
		'.geTagPickerArrowBottom::after{top:auto;bottom:1px;',
			'border-bottom:none;',
			'border-top:6px solid light-dark(var(--field-color), var(--dark-field-color))}',
		'.geTagPickerHeader{padding:10px 14px 6px;font-weight:600;',
			'color:light-dark(var(--strong-text-color), var(--dark-strong-text-color));font-size:12px;',
			'letter-spacing:.02em;text-transform:uppercase;opacity:.8}',
		'.geTagPickerEmpty{padding:14px 18px;',
			'color:light-dark(var(--faint-text-color), var(--dark-faint-text-color));font-style:italic;text-align:center}',
		'.geTagPickerFooter{padding:4px;',
			'border-top:1px solid light-dark(var(--inactive-color), var(--dark-soft-color))}',
		// AND/OR mode toggle in the tag picker header
		'.geTagPickerModeBar{display:flex;align-items:center;gap:6px;',
			'padding:6px 10px 4px}',
		'.geTagPickerModeLabel{font-size:11px;font-weight:500;',
			'color:light-dark(var(--secondary-text-color), var(--dark-secondary-text-color));margin-right:4px}',
		'.geTagPickerModeBtn{padding:2px 10px;border-radius:999px;',
			'font:inherit;font-size:11px;font-weight:500;cursor:pointer;',
			'border:1px solid light-dark(var(--field-border-color), var(--dark-field-border-color));',
			'background:transparent;color:light-dark(var(--text-color), var(--dark-text-color));',
			'transition:background-color .12s,color .12s,border-color .12s}',
		'.geTagPickerModeBtn:hover{background:light-dark(var(--soft-hover-color), var(--dark-card-color))}',
		'.geTagPickerModeBtnActive{background:light-dark(var(--focus-color), var(--dark-focus-color));',
			'border-color:light-dark(var(--focus-color), var(--dark-focus-color));color:#ffffff}',
		'.geTagPickerModeBtnActive:hover{',
			'background:light-dark(#0062c4,#1a90ff);',
			'border-color:light-dark(#0062c4,#1a90ff)}',

		// Tag cloud — flowing list of clickable pills inside the popover.
		// max-height caps the list at ~14 rows; anything beyond scrolls.
		// Tested with 500+ tags — the popover stays bounded and the
		// rest is reachable via the inner scrollbar.
		'.geTagPickerCloud{display:flex;flex-wrap:wrap;gap:6px;',
			'padding:8px 10px 12px;max-height:320px;overflow:auto;',
			'max-width:320px}',
		'.geTagCloudPill{display:inline-block;padding:3px 10px;',
			'border-radius:999px;cursor:pointer;font:inherit;',
			'font-size:11px;font-weight:500;line-height:1.4;',
			'background:light-dark(var(--inactive-color), var(--dark-field-border-color));',
			'color:light-dark(var(--text-color), var(--dark-text-color));',
			'border:1px solid transparent;white-space:nowrap;',
			'transition:background-color .12s,color .12s,border-color .12s}',
		'.geTagCloudPill:hover{background:light-dark(#d5d5da,#5a5a5e)}',
		'.geTagCloudPillActive{background:light-dark(#d4f0db,#1c4530);',
			'color:light-dark(#1f7a3e,#86e0a3);',
			'border-color:light-dark(#a8e0b8,#2d6849)}',
		'.geTagCloudPillActive:hover{background:light-dark(#c4e8ce,#235c3d)}',

		// Layer picker — vertical list of checkbox rows. Distinct from
		// the tag cloud (which uses pills) because the user asked for a
		// classic checkbox list, and because layer names are typically
		// longer than tag names and wouldn't pack neatly into pills.
		// max-height caps the list at ~12 rows; anything beyond scrolls.
		'.geLayerPickerList{display:flex;flex-direction:column;gap:2px;',
			'padding:6px 6px 10px;max-height:320px;overflow:auto;',
			'min-width:220px}',
		'.geLayerPickerRow{display:flex;align-items:center;gap:8px;',
			'padding:5px 8px;border-radius:6px;cursor:pointer;',
			'font:inherit;font-size:12px;',
			'color:light-dark(var(--strong-text-color), var(--dark-strong-text-color));',
			'transition:background-color .1s}',
		'.geLayerPickerRow:hover{background:light-dark(var(--soft-hover-color), var(--dark-card-color))}',
		'.geLayerPickerRow input[type="checkbox"]{margin:0;flex:0 0 auto}',
		'.geLayerPickerRowLabel{flex:1;white-space:nowrap;',
			'overflow:hidden;text-overflow:ellipsis}',

		// Destructive picker entry (e.g. "Delete All" at the bottom of
		// the AnimationDialog picker). Most browsers only honor `color`
		// on <option> — that's fine, the red text is the cue.
		'option.geDeleteOpt{color:light-dark(#d70015,#ff453a);font-weight:500}',

		// Inline number inputs (viewbox X/Y/W/H/B, fade delay, opacity,
		// highlight color/duration/opacity, etc). The class:
		//   1) Hides the native spinner buttons (they ate ~16-20px of
		//      declared width on WebKit/Firefox).
		//   2) Pins width to 60px (flex-basis + width + max-width) so
		//      the layout algorithm doesn't reserve the input's much
		//      larger intrinsic content width (~150px from default
		//      size=20) when distributing space — that was making the
		//      cells chip shrink past the input's right edge and
		//      "overlap" visually after clipping.
		// box-sizing:border-box so padding stays inside the budget.
		'.geNoSpin{-moz-appearance:textfield;',
			'flex:0 0 60px;width:60px;max-width:60px;',
			'box-sizing:border-box}',
		'.geNoSpin::-webkit-outer-spin-button,',
		'.geNoSpin::-webkit-inner-spin-button{',
			'-webkit-appearance:none;margin:0}',

		// Action menu (the cell chip popover)
		'.geActionMenuList{padding:4px;min-width:180px}',
		'.geActionMenuItem{display:block;width:100%;padding:6px 12px;',
			'background:none;border:0;border-radius:6px;text-align:left;',
			'font:inherit;font-size:13px;cursor:pointer;',
			'color:light-dark(var(--strong-text-color), var(--dark-strong-text-color));',
			'transition:background-color .1s}',
		'.geActionMenuItem:hover{background:light-dark(var(--soft-hover-color), var(--dark-card-color))}',
		'.geActionMenuItemActive{color:light-dark(var(--focus-color), var(--dark-focus-color));',
			'font-weight:600}',
		'.geActionMenuItemDanger{color:light-dark(#d70015,#ff453a)}',
		'.geActionMenuItemDanger:hover{background:light-dark(#fdf0f0,#3a2020)}',
		'.geActionMenuItemDisabled{color:light-dark(#aeaeb2,#636366);',
			'cursor:default;pointer-events:none}',
		'.geActionMenuSeparator{height:1px;margin:4px 6px;',
			'background:light-dark(var(--inactive-color), var(--dark-soft-color))}',

		// Active step highlight — applied by the animation preview to
		// the row whose step is currently executing. Subtle blue tint,
		// no border-shift so the row height stays stable.
		'.geAnimationStepActive{background:',
			'light-dark(color-mix(in srgb, var(--focus-color) 10%, transparent), color-mix(in srgb, var(--dark-focus-color) 18%, transparent))}',

		// Selected step highlight — rows whose selection checkbox is on
		// (feeds Copy / Paste / Duplicate). Weaker than the active tint
		// so the playback highlight stays visible; the combined state
		// gets its own stronger tint.
		'.geAnimationStepSelected{background:',
			'light-dark(color-mix(in srgb, var(--focus-color) 6%, transparent), color-mix(in srgb, var(--dark-focus-color) 10%, transparent))}',
		'.geAnimationStepActive.geAnimationStepSelected{background:',
			'light-dark(color-mix(in srgb, var(--focus-color) 16%, transparent), color-mix(in srgb, var(--dark-focus-color) 28%, transparent))}',

		// Placeholders in the animation / action dialog. The browser
		// default is a translucent take on the text color, which in dark
		// mode sits close enough to a real value that the hint reads as
		// a configured one (Kym, 2026-09-18) — pin it to the faint text
		// color and italicize it so a hint never looks like a value.
		'.geAnimationDialog input::placeholder,',
		'.geAnimationDialog textarea::placeholder{',
			'color:light-dark(var(--faint-text-color), var(--dark-faint-text-color));',
			'opacity:1;font-style:italic}',

		// Dimmed step list while the animation is disabled — the steps
		// stay editable and previewable (that's the point of the
		// switch), but the dialog has to show at a glance that nothing
		// will autoplay (Kym, 2026-09-18).
		'.geAnimationDisabledArea{opacity:0.55}',

		// Brief pulse on the step toolbar buttons (Copy / Paste /
		// Duplicate / Delete) to confirm the click. Copy needs it because
		// it leaves no visible trace — its only other feedback is the
		// Paste button going from disabled to enabled, which says nothing
		// when the clipboard was already filled; the other three pulse
		// too so the group reacts uniformly.
		'@keyframes geAnimationBtnFlash{',
			'0%{background-color:light-dark(color-mix(in srgb, var(--focus-color) 45%, transparent), color-mix(in srgb, var(--dark-focus-color) 55%, transparent));',
			'border-color:light-dark(var(--focus-color), var(--dark-focus-color))}',
			'100%{background-color:transparent;',
			'border-color:light-dark(var(--field-border-color), var(--dark-field-border-color))}}',
		'.geAnimationBtnFlash{animation:geAnimationBtnFlash .5s ease-out}',

		// Color swatch next to a style value whose key names a color.
		// Sized like the inline inputs next to it; the color itself is
		// set inline (a light-dark pair as a diagonal split).
		'.geAnimationColorSwatch{width:22px;height:22px;flex:0 0 22px}',

		// Marks a required field that is still empty (the style key of a
		// Set / Toggle Style step, which does nothing without one). The
		// inputs carry an inline border, hence the !important.
		'.geAnimationFieldWarn{',
			'border-color:light-dark(#e6a700,#ffcc4d) !important;',
			'box-shadow:0 0 0 1px light-dark(rgba(230,167,0,0.25),',
			'rgba(255,204,77,0.25))}'
	].join('');

	var style = document.createElement('style');
	style.setAttribute('data-source', 'customActionDialog');
	style.textContent = css;
	document.head.appendChild(style);
}

/**
 * Calls `installResizeHandler` with `EditorUi.windowed` forced true for
 * the duration of the call. The dock-manager wrap inside
 * `installResizeHandler` is guarded by that flag, which is only set in
 * the sketch/minimal UI — without this override the custom-action and
 * animation dialogs wouldn't snap to viewport edges in the classic UI.
 *
 * The multi-corner / multi-edge resize handles are installed globally
 * by the `mxWindow.prototype.setResizable` override in Editor.js — they
 * apply to every resizable mxWindow, not just these two dialogs.
 */
function installDialogDocking(editorUi, dialog)
{
	var prev = EditorUi.windowed;
	EditorUi.windowed = true;
	try
	{
		editorUi.installResizeHandler(dialog, true);
	}
	finally
	{
		EditorUi.windowed = prev;
	}
}

/**
 * Stops HTML5 drag events from bubbling out of the given list container.
 * Row reorder uses native drag-and-drop, and without this the events
 * reach the mxGraph canvas underneath — which interprets them as a
 * potential cell drop and highlights the container.
 */
function containDragEvents(el)
{
	var events = ['dragstart', 'dragenter', 'dragover',
		'dragleave', 'drop', 'dragend'];

	for (var i = 0; i < events.length; i++)
	{
		el.addEventListener(events[i], function(e)
		{
			e.stopPropagation();
		});
	}
}

/**
 * Reusable selector-chip factory. Call `SelectorChips.create(graph,
 * editorUi)` and use the returned `.cellListField(...)` / `.tagListField(...)`
 * helpers to render polished, count-only chips with inline "Use Selection"
 * / "Show on Canvas" actions and a tag picker popover. Both the
 * CustomActionDialog and the AnimationDialog instantiate one of these
 * so their cell/tag editing UI stays consistent.
 */
var SelectorChips = {};

SelectorChips.create = function(graph, editorUi)
{
	installCustomActionStyles();

	// Returns a small icon-only button rendered with an inline SVG.
	function makeIconButton(iconKey, title, onClick)
	{
		var b = document.createElement('button');
		b.type = 'button';
		b.title = title;
		b.className = 'geSelIconBtn';
		b.appendChild(CustomActionDialog.createIcon(iconKey, 16));
		b.addEventListener('click', function(e)
		{
			e.preventDefault();
			onClick(e);
		});
		return b;
	}

	// Renders a chip that opens a menu popover with the available
	// actions: Use Selection, All Cells (when wildcard is allowed),
	// Show on Canvas, None. The chip displays a self-describing count
	// like "5 cells" / "5 Excluded", or just the bare noun when
	// empty ("cells" / "Excluded") — no separate label needed.
	// `opts.singularKey` / `opts.pluralKey` pick the noun (defaults
	// 'cell' / 'cells' — match the app's broader terminology even
	// though the chip can also seed layers/tags). `opts.allowWildcard`
	// enables the "All cells" state which preserves the user's
	// explicit IDs in a stash for non-destructive toggling.
	function cellListField(label, getValue, setValue, opts)
	{
		opts = opts || {};
		var singularKey = opts.singularKey || 'cell';
		var pluralKey = opts.pluralKey || 'cells';
		var singularFallback = opts.singularFallback || 'cell';
		var pluralFallback = opts.pluralFallback || 'cells';
		// Empty-state label keeps the call-to-action visible — "select"
		// reads as a verb prompting the user to pick cells, rather than
		// the noun "cells" which can look like a column header.
		var emptyKey = opts.emptyKey || 'select';
		var emptyFallback = opts.emptyFallback || 'Select';

		var field = document.createElement('div');
		field.className = 'geSelField';

		if (label)
		{
			var lbl = document.createElement('span');
			lbl.className = 'geSelFieldLabel';
			mxUtils.write(lbl, label);
			field.appendChild(lbl);
		}

		var chip = document.createElement('button');
		chip.type = 'button';
		chip.className = 'geSelChip geSelChipExpandable';

		var stashedCells = null;

		var isWildcard = function()
		{
			var v = getValue();
			return Array.isArray(v) && v.length == 1 && v[0] === '*';
		};

		var hasCells = function()
		{
			var v = getValue();
			return Array.isArray(v) && v.length > 0;
		};

		// IDs in the list that no longer resolve to a cell — the cells
		// were deleted after the step was written (or the list came from
		// another diagram). The engine skips them silently, so the chip
		// says how many of its entries are dead.
		var missingIds = function()
		{
			var v = getValue();
			var missing = [];

			if (Array.isArray(v) && !isWildcard())
			{
				for (var i = 0; i < v.length; i++)
				{
					if (v[i] !== '*' && graph.getModel().getCell(v[i]) == null)
					{
						missing.push(v[i]);
					}
				}
			}

			return missing;
		};

		var updateChip = function()
		{
			var v = getValue();
			var missing = missingIds();
			var count = (Array.isArray(v) && !isWildcard()) ?
				v.length - missing.length : 0;
			// Caller-provided suffix (the cells chip appends "+ Descendants"
			// while the descendants toggle is on) so the state shows on the
			// chip, not only as a checkmark in its menu.
			var suffix = (typeof opts.suffix == 'function') ? (opts.suffix() || '') : '';
			chip.textContent = '';
			chip.classList.remove('geSelChipEmpty', 'geSelChipAll', 'geSelChipWarn');
			chip.title = '';

			if (isWildcard())
			{
				chip.classList.add('geSelChipAll');
				mxUtils.write(chip, mxResources.get('allCells') + suffix);
			}
			else if (count == 0 && missing.length == 0)
			{
				// Empty: call-to-action verb ("Select"), no leading "0"
				// — invites a click without shouting "you have nothing
				// here".
				chip.classList.add('geSelChipEmpty');
				mxUtils.write(chip,
					mxResources.get(emptyKey, null, emptyFallback) + suffix);
			}
			else
			{
				// Counts only the cells that still exist; dead entries are
				// called out separately ("2 cells, 3 deleted") so a step
				// whose cells were all deleted reads "0 cells, 4 deleted"
				// instead of looking configured. "Deleted" rather than
				// "missing" — that is what happened to them (tester,
				// 2026-09-21).
				var text = count + ' ' + (count == 1 ?
					mxResources.get(singularKey, null, singularFallback) :
					mxResources.get(pluralKey, null, pluralFallback));

				if (missing.length > 0)
				{
					chip.classList.add('geSelChipWarn');
					text += ', ' + mxResources.get('nDeleted',
						[missing.length], '{1} deleted');
				}

				mxUtils.write(chip, text + suffix);
				chip.title = v.map(function(id)
				{
					return (missing.indexOf(id) >= 0) ? id + ' (?)' : id;
				}).join('\n');
			}
		};

		chip.addEventListener('click', function(e)
		{
			e.preventDefault();

			// Click-to-toggle: if our popover is already open, close it
			// instead of reopening. Without this the mousedown-outside
			// handler closes the existing popover, then the click event
			// reopens a fresh one — so the popover never goes away.
			if (openPopover._open != null && openPopover._open.anchor === chip)
			{
				openPopover._open.close();
				return;
			}

			var items = [];

			items.push({
				label: mxResources.get('useSelection'),
				// Function form — re-evaluated when the popover hears a
				// canvas selection change, so this item enables/disables
				// live as the user picks cells without closing the menu.
				disabled: function() { return graph.getSelectionCount() == 0; },
				onClick: function()
				{
					var cells = graph.getSelectionCells();
					if (cells.length == 0) return;
					setValue(cells.map(function(c) { return c.id; }));
					updateChip();
				}
			});

			if (opts.allowWildcard)
			{
				items.push({
					label: mxResources.get('allCells'),
					active: isWildcard(),
					onClick: function()
					{
						if (isWildcard())
						{
							setValue(stashedCells);
							stashedCells = null;
						}
						else
						{
							var v = getValue();
							stashedCells = Array.isArray(v) ? v.slice() : null;
							setValue(['*']);
						}
						updateChip();
					}
				});
			}

			if (hasCells())
			{
				items.push({
					label: mxResources.get('selectCellsInDiagram',
					null, 'Select cells in diagram'),
					onClick: function()
					{
						var v = getValue();
						var cells = [];
						for (var i = 0; i < v.length; i++)
						{
							if (v[i] === '*')
							{
								cells = graph.model.getDescendants(
									graph.model.getRoot());
								break;
							}
							var c = graph.model.getCell(v[i]);
							if (c != null) cells.push(c);
						}
						if (cells.length > 0) graph.setSelectionCells(cells);
						else graph.clearSelection();
					}
				});

				// Drops the dead entries. Offered rather than done on its
				// own: the cells may come back through undo or paste, and
				// the step's other settings are worth keeping either way.
				if (missingIds().length > 0)
				{
					items.push({
						label: mxResources.get('removeDeletedCells',
							null, 'Remove deleted cells'),
						onClick: function()
						{
							var missing = missingIds();
							var kept = getValue().filter(function(id)
							{
								return missing.indexOf(id) < 0;
							});
							setValue((kept.length > 0) ? kept : null);
							updateChip();
						}
					});
				}

				items.push({separator: true});

				items.push({
					// "None" — the counterpart of "All cells" above.
					// "Reset" suggested restoring a default, while this
					// clears the target (Kym, 2026-09-18).
					label: mxResources.get('none'),
					danger: true,
					onClick: function()
					{
						setValue(null);
						stashedCells = null;
						updateChip();
					}
				});
			}

			// Caller-provided extras land at the bottom (with a leading
			// separator unless they bring their own). Used by the cells
			// chip to host "Exclude selected cells", which writes to a
			// sibling field on the same selector object.
			if (Array.isArray(opts.extraMenuItems) && opts.extraMenuItems.length > 0)
			{
				if (items.length > 0 && !items[items.length - 1].separator)
				{
					items.push({separator: true});
				}
				for (var i = 0; i < opts.extraMenuItems.length; i++)
				{
					items.push(opts.extraMenuItems[i]);
				}
			}

			openMenuPopover(chip, items);
		});

		field.appendChild(chip);

		updateChip();
		return field;
	}

	// Renders a field with a leading label and a clickable chip that
	// shows the selected tags as inline pills. Clicking opens a popover
	// with checkboxes for every tag present in the diagram, plus a
	// freeform "+ Add" input.
	function tagListField(label, getValue, setValue, opts)
	{
		opts = opts || {};

		var field = document.createElement('div');
		field.className = 'geSelField';

		if (label)
		{
			var lbl = document.createElement('span');
			lbl.className = 'geSelFieldLabel';
			mxUtils.write(lbl, label);
			field.appendChild(lbl);
		}

		var chip = document.createElement('button');
		chip.type = 'button';
		chip.className = 'geSelChip geSelChipExpandable';

		var updateChip = function()
		{
			var v = getValue();
			var count = Array.isArray(v) ? v.length : 0;
			chip.textContent = '';
			chip.classList.remove('geSelChipEmpty');
			chip.title = '';

			if (count == 0)
			{
				chip.classList.add('geSelChipEmpty');
				mxUtils.write(chip, mxResources.get('tags'));
			}
			else
			{
				mxUtils.write(chip, count + ' ' + (count == 1 ?
					mxResources.get('tag') :
					mxResources.get('tags')));
				chip.title = v.join('\n');
			}
		};

		chip.addEventListener('click', function(e)
		{
			e.preventDefault();

			// Toggle behavior — see the cells chip for the same logic.
			if (openPopover._open != null && openPopover._open.anchor === chip)
			{
				openPopover._open.close();
				return;
			}

			openTagPicker(chip, getValue, function(newTags)
			{
				setValue(newTags);
				updateChip();
			}, opts.getMode, opts.setMode);
		});
		field.appendChild(chip);

		updateChip();
		return field;
	}

	// Renders a chip that opens the layer picker. Mirrors tagListField,
	// but uses the layer-list popover (checkbox rows) and resolves the
	// layer cell name for the tooltip.
	function layerListField(label, getValue, setValue)
	{
		var field = document.createElement('div');
		field.className = 'geSelField';

		if (label)
		{
			var lbl = document.createElement('span');
			lbl.className = 'geSelFieldLabel';
			mxUtils.write(lbl, label);
			field.appendChild(lbl);
		}

		var chip = document.createElement('button');
		chip.type = 'button';
		chip.className = 'geSelChip geSelChipExpandable';

		var updateChip = function()
		{
			var v = getValue();
			var total = Array.isArray(v) ? v.length : 0;
			chip.textContent = '';
			chip.classList.remove('geSelChipEmpty', 'geSelChipWarn');
			chip.title = '';

			if (total == 0)
			{
				chip.classList.add('geSelChipEmpty');
				mxUtils.write(chip,
					mxResources.get('layers'));
			}
			else
			{
				// Hover title with resolved layer names — same UX as the
				// tags chip, which lists tag values on hover. A layer that
				// was deleted since the step was written counts as missing
				// (the engine resolves nothing for it) and is called out
				// on the chip like a dead cell on the cells chip.
				var names = [];
				var missing = 0;
				var model = graph.getModel();
				for (var i = 0; i < v.length; i++)
				{
					var cell = model.getCell(v[i]);
					if (cell != null)
					{
						var n = graph.convertValueToString(cell);
						names.push((n != null && n !== '') ? n : v[i]);
					}
					else
					{
						names.push(v[i] + ' (?)');
						missing++;
					}
				}

				var count = total - missing;
				var text = count + ' ' + (count == 1 ?
					mxResources.get('layer') :
					mxResources.get('layers'));

				if (missing > 0)
				{
					chip.classList.add('geSelChipWarn');
					text += ', ' + mxResources.get('nDeleted',
						[missing], '{1} deleted');
				}

				mxUtils.write(chip, text);
				chip.title = names.join('\n');
			}
		};

		chip.addEventListener('click', function(e)
		{
			e.preventDefault();

			if (openPopover._open != null && openPopover._open.anchor === chip)
			{
				openPopover._open.close();
				return;
			}

			openLayerPicker(chip, getValue, function(newLayers)
			{
				setValue(newLayers);
				updateChip();
			});
		});
		field.appendChild(chip);

		updateChip();
		return field;
	}

	// Tag-cloud popover: the diagram's existing tags rendered as a wrapped
	// row of clickable pills. Active (selected) tags are tinted green;
	// inactive ones are gray. Click toggles. No add-new — the dialog is
	// for filtering against existing tags, not authoring new ones.
	function openTagPicker(anchor, getValue, onChange, getMode, setMode)
	{
		var current = (Array.isArray(getValue()) ? getValue() : []).slice();
		var allTags = (typeof graph.getAllTags == 'function') ?
			graph.getAllTags() : [];
		// Include user-selected tags that aren't in the diagram (yet) so
		// they remain visible/toggle-able in the cloud
		for (var i = 0; i < current.length; i++)
		{
			if (allTags.indexOf(current[i]) < 0) allTags.push(current[i]);
		}
		allTags.sort();

		var body = document.createElement('div');

		if (allTags.length == 0)
		{
			var empty = document.createElement('div');
			empty.className = 'geTagPickerEmpty';
			mxUtils.write(empty, mxResources.get('noTagsInDiagram',
				null, 'No tags in this diagram yet.'));
			body.appendChild(empty);
		}
		else
		{
			// AND/OR toggle — only rendered when the caller supplied
			// getMode/setMode. Sits above the cloud so the user sees the
			// match rule before picking tags.
			var mode = (typeof getMode == 'function') ? (getMode() || 'and') : null;

			if (typeof setMode == 'function')
			{
				var modeBar = document.createElement('div');
				modeBar.className = 'geTagPickerModeBar';

				var modeLabel = document.createElement('span');
				modeLabel.className = 'geTagPickerModeLabel';
				mxUtils.write(modeLabel,
					mxResources.get('match') + ':');
				modeBar.appendChild(modeLabel);

				var modeAnd = document.createElement('button');
				modeAnd.type = 'button';
				modeAnd.className = 'geTagPickerModeBtn';
				mxUtils.write(modeAnd, mxResources.get('matchAll'));
				modeAnd.title = mxResources.get('matchAllHint', null,
					'Match cells that have every selected tag (AND)');

				var modeOr = document.createElement('button');
				modeOr.type = 'button';
				modeOr.className = 'geTagPickerModeBtn';
				mxUtils.write(modeOr, mxResources.get('matchAny'));
				modeOr.title = mxResources.get('matchAnyHint', null,
					'Match cells that have at least one selected tag (OR)');

				var refreshMode = function()
				{
					modeAnd.classList.toggle('geTagPickerModeBtnActive',
						mode === 'and');
					modeOr.classList.toggle('geTagPickerModeBtnActive',
						mode === 'or');
				};
				refreshMode();

				modeAnd.addEventListener('click', function(e)
				{
					e.preventDefault();
					mode = 'and';
					setMode('and');
					refreshMode();
				});
				modeOr.addEventListener('click', function(e)
				{
					e.preventDefault();
					mode = 'or';
					setMode('or');
					refreshMode();
				});

				modeBar.appendChild(modeAnd);
				modeBar.appendChild(modeOr);
				body.appendChild(modeBar);
			}

			var cloud = document.createElement('div');
			cloud.className = 'geTagPickerCloud';

			var pillRefreshers = [];

			for (var i = 0; i < allTags.length; i++)
			{
				(function(tag)
				{
					var pill = document.createElement('button');
					pill.type = 'button';
					pill.className = 'geTagCloudPill';
					pill.title = tag;
					pill.textContent = tag;

					var refresh = function()
					{
						pill.classList.toggle('geTagCloudPillActive',
							current.indexOf(tag) >= 0);
					};

					refresh();
					pillRefreshers.push(refresh);

					pill.addEventListener('click', function(e)
					{
						e.preventDefault();
						var idx = current.indexOf(tag);
						if (idx >= 0) current.splice(idx, 1);
						else current.push(tag);
						onChange(current.slice());
						refresh();
						refreshFooter();
					});
					cloud.appendChild(pill);
				})(allTags[i]);
			}

			body.appendChild(cloud);

			// Footer: "Select cells" (only when any tags are active) and
			// "None" (clears the whole selection, same label as the cells
			// and excludes chip menus).
			var footer = document.createElement('div');
			footer.className = 'geTagPickerFooter';

			var selectBtn = document.createElement('button');
			selectBtn.type = 'button';
			selectBtn.className = 'geActionMenuItem';
			mxUtils.write(selectBtn,
				mxResources.get('selectCellsInDiagram',
					null, 'Select cells in diagram'));
			selectBtn.addEventListener('click', function(e)
			{
				e.preventDefault();
				if (current.length == 0) return;
				var cells = (typeof graph.getCellsForTags == 'function') ?
					graph.getCellsForTags(current, null, null, true, mode) : [];
				if (cells.length > 0) graph.setSelectionCells(cells);
				else graph.clearSelection();
			});
			footer.appendChild(selectBtn);

			var resetBtn = document.createElement('button');
			resetBtn.type = 'button';
			resetBtn.className = 'geActionMenuItem geActionMenuItemDanger';
			mxUtils.write(resetBtn, mxResources.get('none'));
			resetBtn.addEventListener('click', function(e)
			{
				e.preventDefault();
				current = [];
				onChange([]);
				for (var i = 0; i < pillRefreshers.length; i++)
				{
					pillRefreshers[i]();
				}
				refreshFooter();
			});
			footer.appendChild(resetBtn);
			body.appendChild(footer);

			// Dim Select cells / None when nothing's selected — they're
			// no-ops at that point but stay visible so the user can
			// discover the actions even before toggling any tag.
			var refreshFooter = function()
			{
				var empty = current.length == 0;
				selectBtn.classList.toggle('geActionMenuItemDisabled', empty);
				selectBtn.disabled = empty;
				resetBtn.classList.toggle('geActionMenuItemDisabled', empty);
				resetBtn.disabled = empty;
			};
			refreshFooter();
		}

		openPopover(anchor, mxResources.get('tags'), body);
	}

	// Returns the layers (top-level children of the model root) along
	// with a display name. Renamed layers store the name as the cell
	// value; the first unnamed layer falls back to "Background" to
	// match the LayersWindow convention.
	function getAllLayers()
	{
		var model = graph.getModel();
		var root = model.getRoot();
		var count = model.getChildCount(root);
		var layers = [];

		for (var i = 0; i < count; i++)
		{
			var layer = model.getChildAt(root, i);
			if (layer == null) continue;
			var name = graph.convertValueToString(layer);
			if (name == null || name === '')
			{
				name = (i == 0) ? mxResources.get('background',
					null, 'Background') :
					mxResources.get('untitledLayer',
					null, 'Untitled Layer');
			}
			layers.push({id: layer.id, name: name, cell: layer});
		}

		return layers;
	}

	// Layer picker popover: vertical list of checkbox rows for every
	// layer (top-level child of the model root). User toggles rows;
	// `onChange` fires on every flip with the new array of layer IDs.
	// Callers are expected to gate entry on "model has at least one
	// layer" (the cells-chip menu's "Select layers" item is disabled
	// when `getChildCount(getRoot()) == 0`) — this function does not
	// handle the empty case.
	function openLayerPicker(anchor, getValue, onChange)
	{
		var allLayers = getAllLayers();

		// The picker lists the diagram's layers, so an ID whose layer was
		// deleted has no row to uncheck. It is left out of the working
		// list instead: the next change commits what the checkboxes show,
		// and opening the picker without touching anything keeps the
		// stored list as is.
		var current = (Array.isArray(getValue()) ? getValue() : []).filter(function(id)
		{
			return allLayers.some(function(layer) { return layer.id == id; });
		});

		var body = document.createElement('div');

		var list = document.createElement('div');
		list.className = 'geLayerPickerList';

		var refreshers = [];

		for (var i = 0; i < allLayers.length; i++)
		{
			(function(layer)
			{
				var row = document.createElement('label');
				row.className = 'geLayerPickerRow';
				row.title = layer.name;

				var cb = document.createElement('input');
				cb.type = 'checkbox';
				cb.checked = current.indexOf(layer.id) >= 0;
				row.appendChild(cb);

				var lbl = document.createElement('span');
				lbl.className = 'geLayerPickerRowLabel';
				mxUtils.write(lbl, layer.name);
				row.appendChild(lbl);

				var refresh = function()
				{
					cb.checked = current.indexOf(layer.id) >= 0;
				};
				refreshers.push(refresh);

				cb.addEventListener('change', function()
				{
					var idx = current.indexOf(layer.id);
					if (cb.checked && idx < 0) current.push(layer.id);
					else if (!cb.checked && idx >= 0) current.splice(idx, 1);
					onChange(current.slice());
					refreshFooter();
				});

				list.appendChild(row);
			})(allLayers[i]);
		}

		body.appendChild(list);

		// Footer: "Select cells in diagram" + "None" (clears the picked
		// layers, same label as the cells and excludes chip menus).
		// Layers are model containers (mxGraph never selects the layer cell itself), so the
		// select button resolves each picked layer to its descendant cells
		// via getCellsForLayers and selects those — mirroring the tag
		// picker. Disabled when no layer is picked.
		var footer = document.createElement('div');
		footer.className = 'geTagPickerFooter';

		var selectBtn = document.createElement('button');
		selectBtn.type = 'button';
		selectBtn.className = 'geActionMenuItem';
		mxUtils.write(selectBtn,
			mxResources.get('selectCellsInDiagram',
				null, 'Select cells in diagram'));
		selectBtn.addEventListener('click', function(e)
		{
			e.preventDefault();
			if (current.length == 0) return;
			var cells = (typeof graph.getCellsForLayers == 'function') ?
				graph.getCellsForLayers(current) : [];
			if (cells.length > 0) graph.setSelectionCells(cells);
			else graph.clearSelection();
		});
		footer.appendChild(selectBtn);

		var resetBtn = document.createElement('button');
		resetBtn.type = 'button';
		resetBtn.className = 'geActionMenuItem geActionMenuItemDanger';
		mxUtils.write(resetBtn, mxResources.get('none'));
		resetBtn.addEventListener('click', function(e)
		{
			e.preventDefault();
			current = [];
			onChange([]);
			for (var i = 0; i < refreshers.length; i++)
			{
				refreshers[i]();
			}
			refreshFooter();
		});
		footer.appendChild(resetBtn);
		body.appendChild(footer);

		var refreshFooter = function()
		{
			var empty = current.length == 0;
			selectBtn.classList.toggle('geActionMenuItemDisabled', empty);
			selectBtn.disabled = empty;
			resetBtn.classList.toggle('geActionMenuItemDisabled', empty);
			resetBtn.disabled = empty;
		};
		refreshFooter();

		openPopover(anchor, mxResources.get('selectLayers'), body);
	}

	// Generic anchored popover. The caller owns the body element; this
	// helper handles positioning (under the anchor, flip up if cramped),
	// the arrow, the open animation, and the close-on-outside-click /
	// resize / scroll lifecycle.
	function openPopover(anchor, header, body)
	{
		if (openPopover._open != null) openPopover._open.close();

		var pop = document.createElement('div');
		pop.className = 'geTagPicker';

		var arrow = document.createElement('div');
		arrow.className = 'geTagPickerArrow';
		pop.appendChild(arrow);

		if (header)
		{
			var headerEl = document.createElement('div');
			headerEl.className = 'geTagPickerHeader';
			mxUtils.write(headerEl, header);
			pop.appendChild(headerEl);
		}

		pop.appendChild(body);

		document.body.appendChild(pop);

		var rect = anchor.getBoundingClientRect();
		// `offsetWidth/Height` give the *layout* box, ignoring the
		// initial `transform: scale(0)` we use for the open animation.
		// `getBoundingClientRect()` would return zeros here and throw
		// the arrow's alignment off.
		var popW = pop.offsetWidth;
		var popH = pop.offsetHeight;
		var top = rect.bottom + 6;
		var flippedAbove = false;

		if (top + popH > window.innerHeight - 12)
		{
			top = Math.max(8, rect.top - popH - 6);
			arrow.classList.add('geTagPickerArrowBottom');
			flippedAbove = true;
		}

		var left = rect.left;

		if (left + popW > window.innerWidth - 8)
		{
			left = Math.max(8, window.innerWidth - popW - 8);
		}

		pop.style.top = top + 'px';
		pop.style.left = left + 'px';

		var arrowLeftPx = Math.min(popW - 24,
			Math.max(12, rect.left + rect.width / 2 - left - 6));
		arrow.style.left = arrowLeftPx + 'px';

		// Scale-in from the arrow tip — matches the inline-toolbar
		// popover effect (a bouncy zoom anchored to the source button).
		pop.style.transformOrigin = (arrowLeftPx + 6) + 'px ' +
			(flippedAbove ? popH + 'px' : '0px');

		requestAnimationFrame(function() { pop.classList.add('geTagPickerOpen'); });

		function close()
		{
			document.removeEventListener('mousedown', onDocDown, true);
			window.removeEventListener('resize', dismiss);
			window.removeEventListener('scroll', onScroll, true);
			if (pop.parentNode) pop.parentNode.removeChild(pop);
			if (openPopover._open === api) openPopover._open = null;
		}

		function onDocDown(e)
		{
			if (pop.contains(e.target) || anchor.contains(e.target)) return;
			// Canvas interaction (selecting cells, panning, etc.) should
			// keep the popover open — the user often opens "Use selected
			// cells" then picks cells in the canvas. Both background and
			// cell clicks land inside the graph container, so a single
			// containment check covers them consistently.
			if (graph.container != null &&
				graph.container.contains(e.target)) return;
			dismiss();
		}

		// A scroll moves the anchor away from the popover, except a scroll
		// inside the popover: the capture listener on window also gets the
		// scroll of its own lists (the layer list and the tag cloud), which
		// closed the pickers as soon as their list scrolled, so the layers
		// after the 12th could not be picked (jgraph/drawio-desktop#2602)
		function onScroll(e)
		{
			if (e.target instanceof Node && pop.contains(e.target)) return;
			dismiss();
		}

		// The listeners close through api.close, not the inner close, so
		// that wrappers of callers run too: openMenuPopover removes its
		// selection listener in its wrapper, which stayed on the graph for
		// good when a scroll, an outside click or a resize closed the menu
		function dismiss()
		{
			api.close();
		}

		document.addEventListener('mousedown', onDocDown, true);
		window.addEventListener('resize', dismiss);
		window.addEventListener('scroll', onScroll, true);

		// Expose the anchor so chip click handlers can detect "popover
		// is already open for this chip" and toggle it closed instead
		// of reopening.
		var api = {close: close, anchor: anchor};
		openPopover._open = api;
		return api;
	}

	// Menu popover for the cell chip. Items: [{label, onClick, danger?,
	// active?, separator?}]. A separator entry renders a thin divider.
	// Clicking an item runs its handler and closes the menu.
	function openMenuPopover(anchor, items)
	{
		var body = document.createElement('div');
		body.className = 'geActionMenuList';

		var refreshers = [];
		var api;

		for (var i = 0; i < items.length; i++)
		{
			(function(item)
			{
				if (item.separator)
				{
					var sep = document.createElement('div');
					sep.className = 'geActionMenuSeparator';
					body.appendChild(sep);
					return;
				}

				var btn = document.createElement('button');
				btn.type = 'button';
				btn.className = 'geActionMenuItem';
				if (item.danger) btn.classList.add('geActionMenuItemDanger');
				if (item.active) btn.classList.add('geActionMenuItemActive');

				// `item.disabled` may be a boolean OR a getter — getters
				// let the menu reflect live state (e.g. canvas selection)
				// without the popover being closed and reopened.
				var isDisabled = function()
				{
					return (typeof item.disabled == 'function') ?
						!!item.disabled() : !!item.disabled;
				};

				var refresh = function()
				{
					var d = isDisabled();
					btn.classList.toggle('geActionMenuItemDisabled', d);
					btn.disabled = d;
				};
				refresh();
				refreshers.push(refresh);

				mxUtils.write(btn, item.label);
				btn.addEventListener('click', function(e)
				{
					e.preventDefault();
					if (isDisabled()) return;
					if (api) api.close();
					// Pass the chip element so handlers that open a
					// second popover (e.g. "Select by tags") can anchor
					// it on the same chip the user just clicked.
					item.onClick(anchor);
				});
				body.appendChild(btn);
			})(items[i]);
		}

		api = openPopover(anchor, null, body);

		// Keep menu item enabled-state in sync with the canvas selection
		// while the popover is open. Listener is detached on close.
		var onSelChange = function()
		{
			for (var i = 0; i < refreshers.length; i++) refreshers[i]();
		};
		graph.getSelectionModel().addListener(mxEvent.CHANGE, onSelChange);

		var prevClose = api.close;
		api.close = function()
		{
			graph.getSelectionModel().removeListener(onSelChange);
			prevClose();
		};

		return api;
	}

	return {
		cellListField: cellListField,
		tagListField: tagListField,
		layerListField: layerListField,
		iconButton: makeIconButton,
		// Programmatic entry points so callers can pop the tag or
		// layer picker from a different anchor (e.g. the cells chip's
		// "Select by tags" / "Select layers" items, which have no
		// visible chip yet).
		openTagPicker: openTagPicker,
		openLayerPicker: openLayerPicker,
		openPopover: openPopover,
		openMenuPopover: openMenuPopover,
		closePopover: function() {
			if (openPopover._open != null) openPopover._open.close();
		},
		isPopoverOpen: function() {
			return openPopover._open != null;
		}
	};
};


/**
 * Custom action editor. Thin wrapper around AnimationDialog (kind='action')
 * — translates the cell-link payload (`data:action/json,{title?,actions}`)
 * into / out of AnimationDialog's `{title?, steps}` shape and forwards the
 * save callback. All UI (picker, row rendering, selector chips, preview
 * session, footer buttons) lives in AnimationDialog; the wrapper is just
 * the format adapter. cells are the cells whose link is edited.
 */
var CustomActionDialog = function(editorUi, currentValue, onSave, cells)
{
	installCustomActionStyles();

	// Parse the cell-link payload into the AnimationDialog initial shape.
	// `{actions: […]}` → `{steps: […]}`. Nested `{animation: {steps: […]}}`
	// wrappers inside `actions` are flattened so the user edits the inner
	// steps inline alongside any other actions.
	var initial = {steps: []};

	if (currentValue != null && currentValue.substring(0, 17) == 'data:action/json,')
	{
		try
		{
			var parsed = JSON.parse(currentValue.substring(17));

			if (Array.isArray(parsed.actions))
			{
				var flat = [];
				for (var i = 0; i < parsed.actions.length; i++)
				{
					var a = parsed.actions[i];
					if (a && a.animation && Array.isArray(a.animation.steps))
					{
						for (var s = 0; s < a.animation.steps.length; s++)
						{
							flat.push(a.animation.steps[s]);
						}
					}
					else
					{
						flat.push(a);
					}
				}
				initial.steps = CustomActionDialog.liftLegacyLayers(
					editorUi.editor.graph, flat);
			}

			if (typeof parsed.title == 'string' && parsed.title !== '')
			{
				initial.title = parsed.title;
			}
		}
		catch (e)
		{
			// Malformed — open with an empty editor.
		}
	}

	// Read previously-saved window position / size. Falls back to a
	// centered 700×560 box. Same pattern as the animation window in
	// Menus.js — `installWindowPersistence` below keeps the saved state
	// up to date on every move/resize/dock event.
	var saved = mxSettings.getWindowState('customAction');
	var w = (saved != null && saved.w != null) ? saved.w : 700;
	var h = (saved != null && saved.h != null) ? saved.h : 560;
	var x = (saved != null && saved.x != null) ? saved.x :
		Math.max(40, (document.body.offsetWidth - w) / 2);
	var y = (saved != null && saved.y != null) ? saved.y : 80;

	var dialog = new AnimationDialog(editorUi, x, y, w, h, {
		kind: 'action',
		cells: cells,
		showTitle: true,
		windowTitleKey: 'action',
		windowTitleFallback: 'Action',
		initial: initial,
		save: function(data)
		{
			// No actions left — the link has nothing to do, so remove it
			// from the cell instead of writing an empty payload, which
			// would leave the link text and the link decoration behind
			// (Kym, 2026-09-18). Every showLinkDialog callback treats the
			// empty string as "remove the link".
			if (data.steps == null || data.steps.length == 0)
			{
				onSave('');
				return;
			}

			// Strip empty title to keep the JSON tight.
			var out = {actions: data.steps};
			if (data.title) out.title = data.title;
			onSave('data:action/json,' + JSON.stringify(out));
		}
	});

	editorUi.installWindowPersistence('customAction', dialog);

	if (saved != null)
	{
		editorUi.restoreWindowState('customAction', dialog);

		// restoreWindowState applies the saved `visible` flag too — which is
		// `false` if the previous session closed the dialog via Cancel — so we
		// would re-open hidden. Force visible again to match the user's intent
		// (they just clicked Edit). Mirrors the same setVisible(true) call
		// the animation window does in Menus.js after restoring.
		dialog.window.setVisible(true);
	}

	return dialog;
};


/**
 * Moves layer IDs that legacy links list under `cells` of a toggle/show/hide
 * action (e.g. {"toggle":{"cells":["<layerId>"]}}, written before the
 * `layers` selector existed) to `layers`. On click both forms flip the
 * layer's own `visible` (getCellsForAction with layerCells resolves `layers`
 * to the layer cell itself), but the dialog listed the layer as a cell and
 * its transient preview did nothing, since a layer has no shape to fade.
 * Actions with an explicit `transient: true` are left alone: they never
 * touched a layer listed as a cell, so moving it would change what the link
 * does. Mutates and returns the given steps.
 */
CustomActionDialog.liftLegacyLayers = function(graph, steps)
{
	var model = graph.getModel();
	var keys = ['toggle', 'show', 'hide'];

	for (var i = 0; i < steps.length; i++)
	{
		for (var k = 0; steps[i] != null && k < keys.length; k++)
		{
			var sel = steps[i][keys[k]];

			if (sel != null && typeof sel == 'object' && Array.isArray(sel.cells) &&
				sel.transient !== true)
			{
				var cells = [];
				var layers = Array.isArray(sel.layers) ? sel.layers.slice() : [];

				for (var j = 0; j < sel.cells.length; j++)
				{
					var id = sel.cells[j];
					var cell = (typeof id == 'string') ? model.getCell(id) : null;

					if (cell != null && model.isLayer(cell))
					{
						if (mxUtils.indexOf(layers, id) < 0)
						{
							layers.push(id);
						}
					}
					else
					{
						cells.push(id);
					}
				}

				if (cells.length < sel.cells.length)
				{
					sel.layers = layers;

					if (cells.length > 0)
					{
						sel.cells = cells;
					}
					else
					{
						delete sel.cells;
					}
				}
			}
		}
	}

	return steps;
};

/**
 * Schema describing the form fields each action type needs in the dialog.
 * `selector: true` means the action carries cells/tags/excludeCells.
 * `fields` is a list of inline inputs for action-specific params, rendered
 * inside the row after the selector (or instead of it when `noSelector`).
 * `primary` is a single value-bearing field used by actions that aren't
 * objects (e.g. `wait: 1000` or `open: "https://..."`).
 */
/**
 * Icons of the action and animation dialogs: Material Symbols (outlined,
 * weight 400, 24px; Apache License 2.0), the set of the app's own icons
 * (Editor.helpImage, Editor.copyImage, ...). Only the path data is kept:
 * createIcon draws it with fill=currentColor, so an icon takes the color
 * of its text (light and dark mode, the amber warning, the gray handle).
 * The step icons were emoji and text symbols from different fonts, which
 * looked inconsistent and differed per platform (Kym, 2026-09-25).
 */
CustomActionDialog.ICONS = {
	swap_horiz: 'M280-160 80-360l200-200 56 57-103 103h287v80H233l103 103-56 57Zm' +
		'400-240-56-57 103-103H440v-80h287L624-743l56-57 200 200-200 200Z',
	visibility: 'M607.5-372.5Q660-425 660-500t-52.5-127.5Q555-680 480-680t-127.5 ' +
		'52.5Q300-575 300-500t52.5 127.5Q405-320 480-320t127.5-52.5Zm-204' +
		'-51Q372-455 372-500t31.5-76.5Q435-608 480-608t76.5 31.5Q588-545 ' +
		'588-500t-31.5 76.5Q525-392 480-392t-76.5-31.5ZM214-281.5Q94-363 ' +
		'40-500q54-137 174-218.5T480-800q146 0 266 81.5T920-500q-54 137-1' +
		'74 218.5T480-200q-146 0-266-81.5ZM480-500Zm207.5 160.5Q782-399 8' +
		'32-500q-50-101-144.5-160.5T480-720q-113 0-207.5 59.5T128-500q50 ' +
		'101 144.5 160.5T480-280q113 0 207.5-59.5Z',
	visibility_off: 'm644-428-58-58q9-47-27-88t-93-32l-58-58q17-8 34.5-12t37.5-4q75 0' +
		' 127.5 52.5T660-500q0 20-4 37.5T644-428Zm128 126-58-56q38-29 67.' +
		'5-63.5T832-500q-50-101-143.5-160.5T480-720q-29 0-57 4t-55 12l-62' +
		'-62q41-17 84-25.5t90-8.5q151 0 269 83.5T920-500q-23 59-60.5 109.' +
		'5T772-302Zm20 246L624-222q-35 11-70.5 16.5T480-200q-151 0-269-83' +
		'.5T40-500q21-53 53-98.5t73-81.5L56-792l56-56 736 736-56 56ZM222-' +
		'624q-29 26-53 57t-41 67q50 101 143.5 160.5T480-280q20 0 39-2.5t3' +
		'9-5.5l-36-38q-11 3-21 4.5t-21 1.5q-75 0-127.5-52.5T300-500q0-11 ' +
		'1.5-21t4.5-21l-84-82Zm319 93Zm-151 75Z',
	select: 'M200-200v80q-33 0-56.5-23.5T120-200h80Zm-80-80v-80h80v80h-80Zm0-' +
		'160v-80h80v80h-80Zm0-160v-80h80v80h-80Zm80-160h-80q0-33 23.5-56.' +
		'5T200-840v80Zm80 640v-80h80v80h-80Zm0-640v-80h80v80h-80Zm160 640' +
		'v-80h80v80h-80Zm0-640v-80h80v80h-80Zm160 640v-80h80v80h-80Zm0-64' +
		'0v-80h80v80h-80Zm160 560h80q0 33-23.5 56.5T760-120v-80Zm0-80v-80' +
		'h80v80h-80Zm0-160v-80h80v80h-80Zm0-160v-80h80v80h-80Zm0-160v-80q' +
		'33 0 56.5 23.5T840-760h-80Z',
	jump_to_element: 'M440-440v-160h80v80h80v80H440Zm280 0v-80h80v-80h80v160H720ZM440-' +
		'720v-160h160v80h-80v80h-80Zm360 0v-80h-80v-80h160v160h-80ZM136-8' +
		'0l-56-56 224-224H120v-80h320v320h-80v-184L136-80Z',
	opacity: 'M253.5-212Q160-304 160-436q0-65 25-121.5T254-658l226-222 226 222' +
		'q44 44 69 100.5T800-436q0 132-93.5 224T480-120q-133 0-226.5-92ZM' +
		'242-400h474q12-72-13.5-123T650-600L480-768 310-600q-27 26-53 77t' +
		'-15 123Z',
	transition_fade: 'M200-120q-33 0-56.5-23.5T120-200v-560q0-33 23.5-56.5T200-840h200' +
		'v720H200Zm251.5-11.5Q440-143 440-160t11.5-28.5Q463-200 480-200t2' +
		'8.5 11.5Q520-177 520-160t-11.5 28.5Q497-120 480-120t-28.5-11.5Zm' +
		'0-160Q440-303 440-320t11.5-28.5Q463-360 480-360t28.5 11.5Q520-33' +
		'7 520-320t-11.5 28.5Q497-280 480-280t-28.5-11.5Zm0-160Q440-463 4' +
		'40-480t11.5-28.5Q463-520 480-520t28.5 11.5Q520-497 520-480t-11.5' +
		' 28.5Q497-440 480-440t-28.5-11.5Zm0-160Q440-623 440-640t11.5-28.' +
		'5Q463-680 480-680t28.5 11.5Q520-657 520-640t-11.5 28.5Q497-600 4' +
		'80-600t-28.5-11.5Zm0-160Q440-783 440-800t11.5-28.5Q463-840 480-8' +
		'40t28.5 11.5Q520-817 520-800t-11.5 28.5Q497-760 480-760t-28.5-11' +
		'.5Zm80 560Q520-223 520-240t11.5-28.5Q543-280 560-280t28.5 11.5Q6' +
		'00-257 600-240t-11.5 28.5Q577-200 560-200t-28.5-11.5Zm0-160Q520-' +
		'383 520-400t11.5-28.5Q543-440 560-440t28.5 11.5Q600-417 600-400t' +
		'-11.5 28.5Q577-360 560-360t-28.5-11.5Zm0-160Q520-543 520-560t11.' +
		'5-28.5Q543-600 560-600t28.5 11.5Q600-577 600-560t-11.5 28.5Q577-' +
		'520 560-520t-28.5-11.5Zm0-160Q520-703 520-720t11.5-28.5Q543-760 ' +
		'560-760t28.5 11.5Q600-737 600-720t-11.5 28.5Q577-680 560-680t-28' +
		'.5-11.5Zm80 560Q600-143 600-160t11.5-28.5Q623-200 640-200t28.5 1' +
		'1.5Q680-177 680-160t-11.5 28.5Q657-120 640-120t-28.5-11.5Zm0-160' +
		'Q600-303 600-320t11.5-28.5Q623-360 640-360t28.5 11.5Q680-337 680' +
		'-320t-11.5 28.5Q657-280 640-280t-28.5-11.5Zm0-160Q600-463 600-48' +
		'0t11.5-28.5Q623-520 640-520t28.5 11.5Q680-497 680-480t-11.5 28.5' +
		'Q657-440 640-440t-28.5-11.5Zm0-160Q600-623 600-640t11.5-28.5Q623' +
		'-680 640-680t28.5 11.5Q680-657 680-640t-11.5 28.5Q657-600 640-60' +
		'0t-28.5-11.5Zm0-160Q600-783 600-800t11.5-28.5Q623-840 640-840t28' +
		'.5 11.5Q680-817 680-800t-11.5 28.5Q657-760 640-760t-28.5-11.5ZM7' +
		'20-200q-17 0-28.5-11.5T680-240q0-17 11.5-28.5T720-280q17 0 28.5 ' +
		'11.5T760-240q0 17-11.5 28.5T720-200Zm0-160q-17 0-28.5-11.5T680-4' +
		'00q0-17 11.5-28.5T720-440q17 0 28.5 11.5T760-400q0 17-11.5 28.5T' +
		'720-360Zm0-160q-17 0-28.5-11.5T680-560q0-17 11.5-28.5T720-600q17' +
		' 0 28.5 11.5T760-560q0 17-11.5 28.5T720-520Zm-28.5-171.5Q680-703' +
		' 680-720t11.5-28.5Q703-760 720-760t28.5 11.5Q760-737 760-720t-11' +
		'.5 28.5Q737-680 720-680t-28.5-11.5Zm80 560Q760-143 760-160t11.5-' +
		'28.5Q783-200 800-200t28.5 11.5Q840-177 840-160t-11.5 28.5Q817-12' +
		'0 800-120t-28.5-11.5Zm0-160Q760-303 760-320t11.5-28.5Q783-360 80' +
		'0-360t28.5 11.5Q840-337 840-320t-11.5 28.5Q817-280 800-280t-28.5' +
		'-11.5Zm0-160Q760-463 760-480t11.5-28.5Q783-520 800-520t28.5 11.5' +
		'Q840-497 840-480t-11.5 28.5Q817-440 800-440t-28.5-11.5Zm0-160Q76' +
		'0-623 760-640t11.5-28.5Q783-680 800-680t28.5 11.5Q840-657 840-64' +
		'0t-11.5 28.5Q817-600 800-600t-28.5-11.5Zm0-160Q760-783 760-800t1' +
		'1.5-28.5Q783-840 800-840t28.5 11.5Q840-817 840-800t-11.5 28.5Q81' +
		'7-760 800-760t-28.5-11.5Z',
	transition_dissolve: 'M220-160q-25 0-42.5-17.5T160-220q0-25 17.5-42.5T220-280q25 0 42.' +
		'5 17.5T280-220q0 25-17.5 42.5T220-160Zm173 0q-25 0-42.5-17.5T333' +
		'-220q0-25 17.5-42.5T393-280q25 0 42.5 17.5T453-220q0 25-17.5 42.' +
		'5T393-160Zm174 0q-25 0-42.5-17.5T507-220q0-25 17.5-42.5T567-280q' +
		'25 0 42.5 17.5T627-220q0 25-17.5 42.5T567-160Zm173 0q-25 0-42.5-' +
		'17.5T680-220q0-25 17.5-42.5T740-280q25 0 42.5 17.5T800-220q0 25-' +
		'17.5 42.5T740-160ZM220-333q-25 0-42.5-17.5T160-393q0-25 17.5-42.' +
		'5T220-453q25 0 42.5 17.5T280-393q0 25-17.5 42.5T220-333Zm173 0q-' +
		'25 0-42.5-17.5T333-393q0-25 17.5-42.5T393-453q25 0 42.5 17.5T453' +
		'-393q0 25-17.5 42.5T393-333Zm174 0q-25 0-42.5-17.5T507-393q0-25 ' +
		'17.5-42.5T567-453q25 0 42.5 17.5T627-393q0 25-17.5 42.5T567-333Z' +
		'm173 0q-25 0-42.5-17.5T680-393q0-25 17.5-42.5T740-453q25 0 42.5 ' +
		'17.5T800-393q0 25-17.5 42.5T740-333ZM220-507q-25 0-42.5-17.5T160' +
		'-567q0-25 17.5-42.5T220-627q25 0 42.5 17.5T280-567q0 25-17.5 42.' +
		'5T220-507Zm173 0q-25 0-42.5-17.5T333-567q0-25 17.5-42.5T393-627q' +
		'25 0 42.5 17.5T453-567q0 25-17.5 42.5T393-507Zm174 0q-25 0-42.5-' +
		'17.5T507-567q0-25 17.5-42.5T567-627q25 0 42.5 17.5T627-567q0 25-' +
		'17.5 42.5T567-507Zm173 0q-25 0-42.5-17.5T680-567q0-25 17.5-42.5T' +
		'740-627q25 0 42.5 17.5T800-567q0 25-17.5 42.5T740-507ZM220-680q-' +
		'25 0-42.5-17.5T160-740q0-25 17.5-42.5T220-800q25 0 42.5 17.5T280' +
		'-740q0 25-17.5 42.5T220-680Zm173 0q-25 0-42.5-17.5T333-740q0-25 ' +
		'17.5-42.5T393-800q25 0 42.5 17.5T453-740q0 25-17.5 42.5T393-680Z' +
		'm174 0q-25 0-42.5-17.5T507-740q0-25 17.5-42.5T567-800q25 0 42.5 ' +
		'17.5T627-740q0 25-17.5 42.5T567-680Zm173 0q-25 0-42.5-17.5T680-7' +
		'40q0-25 17.5-42.5T740-800q25 0 42.5 17.5T800-740q0 25-17.5 42.5T' +
		'740-680Z',
	invert_colors: 'M480-120q-133 0-226.5-92.5T160-436q0-66 25-122t69-100l226-222 22' +
		'6 222q44 44 69 100t25 122q0 131-93.5 223.5T480-120Zm0-80v-568L31' +
		'0-600q-35 33-52.5 74.5T240-436q0 97 70 166.5T480-200Z',
	arrow_right_alt: 'm560-240-56-58 142-142H160v-80h486L504-662l56-58 240 240-240 240' +
		'Z',
	arrow_left_alt: 'M400-240 160-480l240-240 56 58-142 142h486v80H314l142 142-56 58Z',
	open_in_full: 'M120-120v-320h80v184l504-504H520v-80h320v320h-80v-184L256-200h18' +
		'4v80H120Z',
	close_fullscreen: 'm136-80-56-56 264-264H160v-80h320v320h-80v-184L136-80Zm344-400v-' +
		'320h80v184l264-264 56 56-264 264h184v80H480Z',
	highlight: 'm226-640-86-84 56-58 86 86-56 56Zm214-120v-120h80v120h-80Zm296 1' +
		'20-58-56 86-84 56 56-84 84ZM360-80v-200L240-400v-200h480v200L600' +
		'-280v200H360Zm80-80h80v-153l120-120v-87H320v87l120 120v153Zm40-1' +
		'80Z',
	palette: 'M480-80q-82 0-155-31.5t-127.5-86Q143-252 111.5-325T80-480q0-83 3' +
		'2.5-156t88-127Q256-817 330-848.5T488-880q80 0 151 27.5t124.5 76q' +
		'53.5 48.5 85 115T880-518q0 115-70 176.5T640-280h-74q-9 0-12.5 5t' +
		'-3.5 11q0 12 15 34.5t15 51.5q0 50-27.5 74T480-80Zm0-400Zm-177 23' +
		'q17-17 17-43t-17-43q-17-17-43-17t-43 17q-17 17-17 43t17 43q17 17' +
		' 43 17t43-17Zm120-160q17-17 17-43t-17-43q-17-17-43-17t-43 17q-17' +
		' 17-17 43t17 43q17 17 43 17t43-17Zm200 0q17-17 17-43t-17-43q-17-' +
		'17-43-17t-43 17q-17 17-17 43t17 43q17 17 43 17t43-17Zm120 160q17' +
		'-17 17-43t-17-43q-17-17-43-17t-43 17q-17 17-17 43t17 43q17 17 43' +
		' 17t43-17ZM480-160q9 0 14.5-5t5.5-13q0-14-15-33t-15-57q0-42 29-6' +
		'7t71-25h70q66 0 113-38.5T800-518q0-121-92.5-201.5T488-800q-136 0' +
		'-232 93t-96 227q0 133 93.5 226.5T480-160Z',
	format_paint: 'M440-80q-33 0-56.5-23.5T360-160v-160H240q-33 0-56.5-23.5T160-400' +
		'v-280q0-66 47-113t113-47h480v440q0 33-23.5 56.5T720-320H600v160q' +
		'0 33-23.5 56.5T520-80h-80ZM240-560h480v-200h-40v160h-80v-160h-40' +
		'v80h-80v-80H320q-33 0-56.5 23.5T240-680v120Zm0 160h480v-80H240v8' +
		'0Zm0 0v-80 80Z',
	conversion_path: 'M760-120q-39 0-70-22.5T647-200H440q-66 0-113-47t-47-113q0-66 47-' +
		'113t113-47h80q33 0 56.5-23.5T600-600q0-33-23.5-56.5T520-680H313q' +
		'-13 35-43.5 57.5T200-600q-50 0-85-35t-35-85q0-50 35-85t85-35q39 ' +
		'0 69.5 22.5T313-760h207q66 0 113 47t47 113q0 66-47 113t-113 47h-' +
		'80q-33 0-56.5 23.5T360-360q0 33 23.5 56.5T440-280h207q13-35 43.5' +
		'-57.5T760-360q50 0 85 35t35 85q0 50-35 85t-85 35ZM228.5-691.5Q24' +
		'0-703 240-720t-11.5-28.5Q217-760 200-760t-28.5 11.5Q160-737 160-' +
		'720t11.5 28.5Q183-680 200-680t28.5-11.5Z',
	conversion_path_off: 'M818-28 26-820l57-57L875-85l-57 57ZM440-200q-66 0-113-47t-47-113' +
		'q0-66 47-113t113-47l80 80h-80q-33 0-56.5 23.5T360-360q0 33 23.5 ' +
		'56.5T440-280h240l142 142q-14 8-29.5 13t-32.5 5q-39 0-70-22.5T647' +
		'-200H440Zm433-1L721-353q9-3 18.5-5t20.5-2q50 0 85 35t35 85q0 11-' +
		'2 20.5t-5 18.5ZM608-466l-59-59q23-9 37-29t14-46q0-33-23.5-56.5T5' +
		'20-680H394l-80-80h206q66 0 113 47t47 113q0 42-20 77t-52 57ZM200-' +
		'600q-50 0-85-35t-35-85q0-32 16-59t42-43l164 164q-16 26-43 42t-59' +
		' 16Z',
	timer: 'M360-840v-80h240v80H360Zm80 440h80v-240h-80v240Zm-99.5 291.5Q275' +
		'-137 226-186t-77.5-114.5Q120-366 120-440t28.5-139.5Q177-645 226-' +
		'694t114.5-77.5Q406-800 480-800q62 0 119 20t107 58l56-56 56 56-56' +
		' 56q38 50 58 107t20 119q0 74-28.5 139.5T734-186q-49 49-114.5 77.' +
		'5T480-80q-74 0-139.5-28.5ZM678-242q82-82 82-198t-82-198q-82-82-1' +
		'98-82t-198 82q-82 82-82 198t82 198q82 82 198 82t198-82ZM480-440Z',
	link: 'M440-280H280q-83 0-141.5-58.5T80-480q0-83 58.5-141.5T280-680h160' +
		'v80H280q-50 0-85 35t-35 85q0 50 35 85t85 35h160v80ZM320-440v-80h' +
		'320v80H320Zm200 160v-80h160q50 0 85-35t35-85q0-50-35-85t-85-35H5' +
		'20v-80h160q83 0 141.5 58.5T880-480q0 83-58.5 141.5T680-280H520Z',
	sell: 'M856-390 570-104q-12 12-27 18t-30 6q-15 0-30-6t-27-18L103-457q-1' +
		'1-11-17-25.5T80-513v-287q0-33 23.5-56.5T160-880h287q16 0 31 6.5t' +
		'26 17.5l352 353q12 12 17.5 27t5.5 30q0 15-5.5 29.5T856-390ZM513-' +
		'160l286-286-353-354H160v286l353 354ZM260-640q25 0 42.5-17.5T320-' +
		'700q0-25-17.5-42.5T260-760q-25 0-42.5 17.5T200-700q0 25 17.5 42.' +
		'5T260-640Zm220 160Z',
	crop_free: 'M200-120q-33 0-56.5-23.5T120-200v-160h80v160h160v80H200Zm400 0v-' +
		'80h160v-160h80v160q0 33-23.5 56.5T760-120H600ZM120-600v-160q0-33' +
		' 23.5-56.5T200-840h160v80H200v160h-80Zm640 0v-160H600v-80h160q33' +
		' 0 56.5 23.5T840-760v160h-80Z',
	drag_indicator: 'M360-160q-33 0-56.5-23.5T280-240q0-33 23.5-56.5T360-320q33 0 56.' +
		'5 23.5T440-240q0 33-23.5 56.5T360-160Zm240 0q-33 0-56.5-23.5T520' +
		'-240q0-33 23.5-56.5T600-320q33 0 56.5 23.5T680-240q0 33-23.5 56.' +
		'5T600-160ZM360-400q-33 0-56.5-23.5T280-480q0-33 23.5-56.5T360-56' +
		'0q33 0 56.5 23.5T440-480q0 33-23.5 56.5T360-400Zm240 0q-33 0-56.' +
		'5-23.5T520-480q0-33 23.5-56.5T600-560q33 0 56.5 23.5T680-480q0 3' +
		'3-23.5 56.5T600-400ZM360-640q-33 0-56.5-23.5T280-720q0-33 23.5-5' +
		'6.5T360-800q33 0 56.5 23.5T440-720q0 33-23.5 56.5T360-640Zm240 0' +
		'q-33 0-56.5-23.5T520-720q0-33 23.5-56.5T600-800q33 0 56.5 23.5T6' +
		'80-720q0 33-23.5 56.5T600-640Z',
	warning: 'm40-120 440-760 440 760H40Zm138-80h604L480-720 178-200Zm330.5-51' +
		'.5Q520-263 520-280t-11.5-28.5Q497-320 480-320t-28.5 11.5Q440-297' +
		' 440-280t11.5 28.5Q463-240 480-240t28.5-11.5ZM440-360h80v-200h-8' +
		'0v200Zm40-100Z',
	hourglass_empty: 'M320-160h320v-120q0-66-47-113t-113-47q-66 0-113 47t-47 113v120Zm' +
		'273-407q47-47 47-113v-120H320v120q0 66 47 113t113 47q66 0 113-47' +
		'ZM160-80v-80h80v-120q0-61 28.5-114.5T348-480q-51-32-79.5-85.5T24' +
		'0-680v-120h-80v-80h640v80h-80v120q0 61-28.5 114.5T612-480q51 32 ' +
		'79.5 85.5T720-280v120h80v80H160Z',
	fast_forward: 'M100-240v-480l360 240-360 240Zm400 0v-480l360 240-360 240ZM180-4' +
		'80Zm400 0Zm-400 90 136-90-136-90v180Zm400 0 136-90-136-90v180Z',
	play_arrow: 'M320-200v-560l440 280-440 280Zm80-280Zm0 134 210-134-210-134v268' +
		'Z',
	download: 'M480-320 280-520l56-58 104 104v-326h80v326l104-104 56 58-200 200' +
		'ZM240-160q-33 0-56.5-23.5T160-240v-120h80v120h480v-120h80v120q0 ' +
		'33-23.5 56.5T720-160H240Z',
	// Same picture as Editor.exploreImage (the Explore buttons)
	explore: 'M286.6-718.6L422.6-582.6L377.4-537.4L241.4-673.4ZM718.6-673.4L58' +
		'2.6-537.4L537.4-582.6L673.4-718.6ZM512-360L512-240L448-240L448-36' +
		'0ZM360-480a120 120 0 1 1 240 0a120 120 0 1 1-240 0ZM112-760a88 88' +
		' 0 1 1 176 0a88 88 0 1 1-176 0ZM672-760a88 88 0 1 1 176 0a88 88 0' +
		' 1 1-176 0ZM392-160a88 88 0 1 1 176 0a88 88 0 1 1-176 0Z'
};

/**
 * Returns true if name is a key of CustomActionDialog.ICONS. Schemas
 * that a plugin adds may still use a character as their icon.
 */
CustomActionDialog.hasIcon = function(name)
{
	return typeof name === 'string' && Object.prototype.hasOwnProperty.call(
		CustomActionDialog.ICONS, name);
};

/**
 * Returns an SVG element for the given icon name, size x size pixels.
 */
CustomActionDialog.createIcon = function(name, size)
{
	var svg = document.createElementNS(mxConstants.NS_SVG, 'svg');
	svg.setAttribute('viewBox', '0 -960 960 960');
	svg.setAttribute('width', size);
	svg.setAttribute('height', size);
	svg.setAttribute('fill', 'currentColor');
	svg.setAttribute('aria-hidden', 'true');
	svg.style.display = 'block';
	svg.style.flex = '0 0 auto';

	var path = document.createElementNS(mxConstants.NS_SVG, 'path');
	path.setAttribute('d', (CustomActionDialog.hasIcon(name)) ?
		CustomActionDialog.ICONS[name] : '');
	svg.appendChild(path);

	return svg;
};

// `allowLayers: true` adds the "Select layers" item to the cells-chip
// popover. It's set on every cell-targeting (selector) action; the layer
// resolves to the cells *within* it at playback (getCellsForLayers). The
// one exception is the visibility actions (toggle/show/hide) with
// transient:false, where the engine flips the layer cell's own `visible`
// (cascading) instead — see the layerCells branch in getCellsForAction.
CustomActionDialog.SCHEMAS = {
	toggle:      {label: 'Toggle',        icon: 'swap_horiz', selector: true, allowLayers: true},
	show:        {label: 'Show',          icon: 'visibility', selector: true, allowLayers: true},
	hide:        {label: 'Hide',          icon: 'visibility_off', selector: true, allowLayers: true},
	select:      {label: 'Select',        icon: 'select', selector: true, allowLayers: true},
	scroll:      {label: 'Scroll To',     icon: 'jump_to_element', selector: true, allowLayers: true,
		fields: [{name: 'border', type: 'number', placeholder: '0', width: 36, label: '',
			titleKey: 'border', title: 'Border'},
		         {name: 'smooth', type: 'checkbox',
			labelKey: 'transition', label: 'Transition'}]},
	// labelKey: the plain `opacity` resource reads "Opacity", which is the
	// property rather than the action; the picker, step list and link
	// summary all show "Set Opacity" instead.
	opacity:     {label: 'Set Opacity',   labelKey: 'setOpacity',
		icon: 'opacity', selector: true, allowLayers: true,
		fields: [{name: 'value', type: 'number', min: 0, max: 1, step: 0.1, def: '1',
			width: 50, label: '', titleKey: 'opacity', title: 'Opacity'}]},
	fadeIn:      {label: 'Fade In',       icon: 'transition_fade', selector: true, allowLayers: true,
		fields: [{name: 'delay', type: 'number', min: 0, step: 100, width: 50,
			placeholder: '400', label: 'ms',
			titleKey: 'duration', title: 'Duration (ms)'}]},
	fadeOut:     {label: 'Fade Out',      icon: 'transition_dissolve', selector: true, allowLayers: true,
		fields: [{name: 'delay', type: 'number', min: 0, step: 100, width: 50,
			placeholder: '400', label: 'ms',
			titleKey: 'duration', title: 'Duration (ms)'}]},
	fadeTo:      {label: 'Fade To',       icon: 'invert_colors', selector: true, allowLayers: true,
		fields: [{name: 'value', type: 'number', min: 0, max: 1, step: 0.1, def: '0.5',
			width: 50, label: '', titleKey: 'opacity', title: 'Opacity'},
		         {name: 'delay', type: 'number', min: 0, step: 100, width: 50,
			placeholder: '400', label: 'ms',
			titleKey: 'duration', title: 'Duration (ms)'}]},
	wipeIn:      {label: 'Wipe In',       icon: 'arrow_right_alt', selector: true, allowLayers: true},
	wipeOut:     {label: 'Wipe Out',      icon: 'arrow_left_alt', selector: true, allowLayers: true},
	popIn:       {label: 'Pop In',        icon: 'open_in_full', selector: true, allowLayers: true},
	popOut:      {label: 'Pop Out',       icon: 'close_fullscreen', selector: true, allowLayers: true},
	highlight:   {label: 'Highlight',     icon: 'highlight', selector: true, allowLayers: true,
		// Native <input type="color"> can't be empty / placeholder, so
		// we pre-fill with mxGraph's default highlight color
		// (DEFAULT_VALID_COLOR — lime green). The runtime's
		// graph.highlightCells() falls back to the same value when the
		// field is absent, so the picker mirrors the runtime default.
		fields: [{name: 'color',    type: 'color',  def: '#00FF00', width: 36, label: '',
			titleKey: 'color', title: 'Color'},
		         {name: 'duration', type: 'number', min: 0, step: 100, width: 50,
			placeholder: '1000', label: 'ms',
			titleKey: 'duration', title: 'Duration (ms)'},
		         {name: 'opacity',  type: 'number', min: 0, max: 100, step: 10,
			placeholder: '100', width: 50, label: '%',
			titleKey: 'opacity', title: 'Opacity'}]},
	// `styleKey: true` adds the style-key datalist and the "use selected
	// cells" picker to the key field (createStyleKeyPicker in AnimationDialog).
	// The placeholders prompt for the field ("Enter style key...",
	// "Value") rather than showing an example pair — an example reads as
	// a value that is already set, so a step with an empty key looked
	// configured (Kym, 2026-09-18). `colorValue` adds a color swatch to
	// the field while the key names a color.
	style:       {label: 'Set Style',     icon: 'palette', selector: true, allowLayers: true,
		fields: [{name: 'key',   type: 'text', placeholderKey: 'enterStyleKey',
			placeholder: 'Enter style key...', width: 90, label: '',
			titleKey: 'property', title: 'Key', styleKey: true},
		         {name: 'value', type: 'text', placeholderKey: 'value',
			placeholder: 'Value', width: 50, label: '',
			titleKey: 'value', title: 'Value', colorValue: true}]},
	// Toggles key between value and defaultValue (an empty default removes
	// the key so the stylesheet default applies); with value left empty the
	// legacy 0 ↔ 1 boolean toggle runs (Graph.nextToggleStyleValue).
	toggleStyle: {label: 'Toggle Style',  icon: 'format_paint', selector: true, allowLayers: true,
		fields: [{name: 'key',          type: 'text', placeholderKey: 'enterStyleKey',
			placeholder: 'Enter style key...', width: 90, label: '',
			titleKey: 'property', title: 'Key', styleKey: true},
		         {name: 'value',        type: 'text', placeholderKey: 'value',
			placeholder: 'Value', width: 50, label: '',
			titleKey: 'value', title: 'Value', colorValue: true},
		         // An empty default removes the key rather than writing a
		         // 0, so the placeholder must not name a value either.
		         {name: 'defaultValue', type: 'text', placeholderKey: 'default',
			placeholder: 'Default', width: 50, label: '',
			titleKey: 'default', title: 'Default value', colorValue: true}]},
	flow:        {label: 'Flow',          icon: 'conversion_path', selector: true, allowLayers: true,
		fields: [{name: 'start', type: 'select', options: [
			{value: '', labelKey: 'toggle', label: 'Toggle'},
			{value: 'true', labelKey: 'on', label: 'On'},
			{value: 'false', labelKey: 'off', label: 'Off'}], label: ''}]},
	wait:        {label: 'Wait',          icon: 'timer', noSelector: true,
		primary: {name: 'value', type: 'number', min: 0, step: 100, width: 60,
			def: '1000', label: 'ms', titleKey: 'wait', title: 'Wait'}},
	// `grow: true` lets the URL field take the free width of the row
	// instead of a fixed 80px box at the right edge, which cut the
	// placeholder and any link down to a few characters (Kym, 2026-09-25).
	open:        {label: 'Open Link',     icon: 'link', noSelector: true,
		primary: {name: 'value', type: 'text', grow: true,
			placeholderKey: 'openLinkPlaceholder',
			placeholder: 'https://… or data:page/id,…', label: '',
			titleKey: 'url', title: 'URL'}},
	// labelKey reroutes the action label to the generic `view` resource
	// so we don't need to ship a dedicated `viewbox` translation across
	// every locale — the picker, step list, and link summary all honor
	// `schema.labelKey` when present.
	// The selector makes the viewbox dynamic: with cells/tags/layers set,
	// the box is derived from the resolved cells' bounds at execution time
	// and the static x/y/width/height (`staticOnly` fields, grayed out
	// while a selector is active) are ignored [jgraph/drawio#4584].
	viewbox:     {label: 'View',          labelKey: 'view',
		icon: 'crop_free', selector: true, allowLayers: true,
		fields: [{name: 'x',      type: 'number', placeholder: 'x', width: 36, label: '',
			title: 'X', staticOnly: true},
		         {name: 'y',      type: 'number', placeholder: 'y', width: 36, label: '',
			title: 'Y', staticOnly: true},
		         {name: 'width',  type: 'number', placeholder: 'w', width: 36, label: '',
			titleKey: 'width', title: 'Width', staticOnly: true},
		         {name: 'height', type: 'number', placeholder: 'h', width: 36, label: '',
			titleKey: 'height', title: 'Height', staticOnly: true},
		         {name: 'border', type: 'number', placeholder: 'b', width: 36, label: '',
			titleKey: 'border', title: 'Border'},
		         {name: 'smooth', type: 'checkbox',
			labelKey: 'transition', label: 'Transition'}]},
	// Opens the explorer for the shape with the link, so the picker only
	// offers it for custom links (see AnimationDialog). Classic opens the
	// classic Explore view, which has no levels (see Graph.exploreFromCell),
	// so it disables the levels.
	explore:     {label: 'Explore',       icon: 'explore', noSelector: true,
		fields: [{name: 'depth', type: 'number', min: 1, max: 6, step: 1,
			width: 36, placeholder: '1', labelKey: 'levels', label: 'Levels',
			titleKey: 'levels', title: 'Levels', disabledBy: 'classic'},
		         {name: 'classic', type: 'checkbox',
			labelKey: 'classic', label: 'Classic'}]},
	tags:        {label: 'Toggle Tags',   icon: 'sell', noSelector: true,
		fields: [{name: 'toggle',  type: 'tagList',
			labelKey: 'toggle', label: 'Toggle',
			modeField: 'toggleMatch'},
		         {name: 'hidden',  type: 'tagList',
			labelKey: 'hide',   label: 'Hide',
			modeField: 'hiddenMatch'},
		         {name: 'visible', type: 'tagList',
			labelKey: 'show',   label: 'Show',
			modeField: 'visibleMatch'}]}
};


/**
 * Constructs a new revision dialog
 */
var RevisionDialog = function(editorUi, revs, restoreFn)
{
	var div = document.createElement('div');
	
	// Exception to the plain h3 title: the list and preview below are absolutely
	// positioned, so the title must keep this margin to stay aligned with them
	var title = document.createElement('h3');
	title.style.marginTop = '3px';
	mxUtils.write(title, mxResources.get('revisionHistory'));
	div.appendChild(title);
	
	var list = document.createElement('div');
	list.style.position = 'absolute';
	list.style.overflow = 'auto';
	list.style.width = '210px';
	list.style.height = '378px';
	div.appendChild(list);
	
	var container = document.createElement('div');
	container.style.position = 'absolute';
	container.style.left = '240px';
	container.style.width = '430px';
	container.style.height = '376px';
	container.style.overflow = 'hidden';
	container.style.borderWidth = '1px';
	container.style.borderStyle = 'solid';

	// Contains possible error messages
	var errorNode = document.createElement('div');
	errorNode.style.position = 'absolute',
	errorNode.style.display = 'none';
	errorNode.style.textAlign = 'center';
	errorNode.style.padding = '8px';
	errorNode.style.borderRadius = '8px';
	errorNode.style.left = '50%';
	errorNode.style.top = '50%';
	errorNode.style.width = 'max-content';
	errorNode.style.maxWidth = '80%';
	errorNode.style.boxSizing = 'border-box';
	errorNode.style.transform = 'translate(-50%, -50%)';
	errorNode.style.background = 'inherit';
	errorNode.style.border = '1px solid';
	container.appendChild(errorNode);
	
	mxEvent.disableContextMenu(container);
	div.appendChild(container);

	var graph = new Graph(container);
	graph.setTooltips(false);
	graph.setEnabled(false);
	graph.setPanning(true);
	graph.panningHandler.ignoreCell = true;
	graph.panningHandler.useLeftButtonForPanning = true;
	graph.minFitScale = null;
	graph.maxFitScale = null;
	graph.centerZoom = true;
	
	// Handles placeholders for pages
	var currentPage = 0;
	var diagrams = null;
	var realPage = 0;
	
	var graphGetGlobalVariable = graph.getGlobalVariable;
	
	graph.getGlobalVariable = function(name)
	{
		if (name == 'page' && diagrams != null && diagrams[realPage] != null)
		{
			return diagrams[realPage].getAttribute('name');
		}
		else if (name == 'pagenumber')
		{
			return realPage + 1;
		}
		else if (name == 'pagecount')
		{
			return (diagrams != null) ? diagrams.length : 1;
		}
		
		return graphGetGlobalVariable.apply(this, arguments);
	};
	
	// Disables hyperlinks
	graph.getLinkForCell = function()
	{
		return null;
	};

	var opts = {
	  lines: 11, // The number of lines to draw
	  length: 15, // The length of each line
	  width: 6, // The line thickness
	  radius: 10, // The radius of the inner circle
	  corners: 1, // Corner roundness (0..1)
	  rotate: 0, // The rotation offset
	  direction: 1, // 1: clockwise, -1: counterclockwise
	  color: 'light-dark(#000000, #C0C0C0)', // #rgb or #rrggbb
	  speed: 1.4, // Rounds per second
	  trail: 60, // Afterglow percentage
	  shadow: false, // Whether to render a shadow
	  hwaccel: false, // Whether to use hardware acceleration
	  className: 'spinner', // The CSS class to assign to the spinner
	  zIndex: 2e9, // The z-index (defaults to 2000000000)
	  top: '50%', // Top position relative to parent
	  left: '50%' // Left position relative to parent
	};
	
	var spinner = new Spinner(opts);

	var file = editorUi.getCurrentFile();
	var fileNode = editorUi.getXmlFileData(true, false, true);
	var tmp = fileNode.getElementsByTagName('diagram');
	var currentDiagrams = {};
	
	for (var i = 0; i < tmp.length; i++)
	{
		currentDiagrams[tmp[i].getAttribute('id')] = tmp[i];
	}

	var currentRow = null;
	var currentRev = null;
	var currentDoc = null;
	var currentXml = null;

	var zoomInBtn = editorUi.createToolbarButton(Editor.zoomInImage, mxResources.get('zoomIn'), function()
	{
		if (currentDoc != null)
		{
			graph.zoomIn();
		}
	}, 20);

	zoomInBtn.setAttribute('disabled', 'disabled');

	var zoomOutBtn = editorUi.createToolbarButton(Editor.zoomOutImage, mxResources.get('zoomOut'), function()
	{
		if (currentDoc != null)
		{
			graph.zoomOut();
		}
	}, 20);

	zoomOutBtn.setAttribute('disabled', 'disabled');

	var zoomFitBtn = editorUi.createToolbarButton(Editor.zoomFitImage, mxResources.get('fit'), function()
	{
		if (currentDoc != null)
		{
			if (graph.view.scale == 1)
			{
				graph.maxFitScale = 8;
				graph.fit(8);
			}
			else
			{
				graph.zoomActual();
			}

			graph.center();
		}
	}, 20);

	zoomFitBtn.setAttribute('disabled', 'disabled');

	// Gesture listener added below to handle pressed state
	var compareBtn = editorUi.createToolbarButton(Editor.compareImage, mxResources.get('compare'));
	compareBtn.setAttribute('disabled', 'disabled');

	var mergeBtn = editorUi.createToolbarButton(Editor.thinDataImage, mxResources.get('merge'));
	mergeBtn.setAttribute('disabled', 'disabled');
	
	var cmpContainer = container.cloneNode(false);
	cmpContainer.style.pointerEvent = 'none';
	container.parentNode.appendChild(cmpContainer);

	var cmpGraph = new Graph(cmpContainer);
	cmpGraph.setTooltips(false);
	cmpGraph.setEnabled(false);
	cmpGraph.setPanning(true);
	cmpGraph.panningHandler.ignoreCell = true;
	cmpGraph.panningHandler.useLeftButtonForPanning = true;
	cmpGraph.minFitScale = null;
	cmpGraph.maxFitScale = null;
	cmpGraph.centerZoom = true;

	var fileInfo = document.createElement('div');
	fileInfo.className = 'geDialogHint';
	fileInfo.style.textAlign = 'left';
	fileInfo.style.backgroundColor = 'transparent';
	fileInfo.style.overflow = 'hidden';
	fileInfo.style.textOverflow = 'ellipsis';
	fileInfo.style.whiteSpace = 'nowrap';
	fileInfo.style.cursor = 'default';
	fileInfo.style.height = '100%';
	fileInfo.style.display = 'inline-flex';
	fileInfo.style.alignItems = 'center';
	fileInfo.style.flexGrow = '1';

	mxEvent.addListener(fileInfo, 'click', function()
	{
		var textContent = mxUtils.getTextContent(fileInfo);

		if (textContent != '')
		{
			editorUi.alert(textContent);
		}
	});

	var prevFileInfo = null;
	var dlg = this;
	// Compare is pressed (with the pointer, or held with the keyboard in the
	// layout of Simple, see RevisionDialog.createCompare)
	var comparing = false;

	// Shows the preview again instead of the page that Compare shows
	var restorePreview = function()
	{
		if (container.style.display == 'none')
		{
			container.style.display = '';
			fileInfo.innerHTML = prevFileInfo;
			cmpContainer.style.display = 'none';
		}
	};

	// Shows the current state of the page with the ID of the shown page
	// (update is true where it is shown again while Compare stays pressed)
	var showCompare = function(evt, update)
	{
		comparing = true;

		try
		{
			// The layout of Simple shows what it compares with instead
			// (controls.getCompare of RevisionDialog.createLayout: {node,
			// label, error}, the node of the page of that version or of the
			// current diagram, the same page as its count of the differences;
			// pressed, a version that could not be downloaded loads again)
			var other = (dlg.controls != null && dlg.controls.getCompare != null) ?
				dlg.controls.getCompare(update != true) : null;
			var curr = (other != null) ? other.node : ((diagrams[currentPage] != null) ?
				currentDiagrams[diagrams[currentPage].getAttribute('id')] : null);
			mxUtils.setOpacity(compareBtn, 20);
			errorNode.innerText = '';

			if (curr == null)
			{
				// The preview with the message (eg. Loading while the version
				// that it compares with loads, see controls.updateCompare)
				restorePreview();
				errorNode.style.display = 'inline-block';
				mxUtils.write(errorNode, (other != null && other.error != null) ?
					other.error : mxResources.get('pageNotFound'));
			}
			else
			{
				// Shown again after the version that it compares with loaded
				// (instead of Loading)
				errorNode.style.display = 'none';

				if (container.style.display != 'none')
				{
					prevFileInfo = fileInfo.innerHTML;
				}

				var tempNode = (other != null) ? curr : Editor.parseDiagramNode(curr);

				if (other != null)
				{
					fileInfo.innerText = '';
					mxUtils.write(fileInfo, other.label);
				}
				else
				{
					fileInfo.innerHTML = mxResources.get('current');
				}

				// The background of its own page (as the preview)
				var bg = Graph.parseBackground(tempNode.getAttribute('background'));

				if (bg == null || bg == '' || bg == mxConstants.NONE)
				{
					bg = graph.defaultPageBackgroundColor;
				}

				cmpContainer.style.backgroundColor = mxUtils.getLightDarkColor(bg).cssText;

				container.style.display = 'none';
				cmpContainer.style.display = '';

				var codec = new mxCodec(tempNode.ownerDocument);
				codec.decode(tempNode, cmpGraph.getModel());
				cmpGraph.view.scaleAndTranslate(graph.view.scale,
					graph.view.translate.x, graph.view.translate.y);
				cmpGraph.mathEnabled = tempNode.getAttribute('math') == '1';
				cmpGraph.setAdaptiveColors(tempNode.getAttribute('adaptiveColors'));
				
				if (Editor.MathJaxRender && cmpGraph.mathEnabled)
				{
					Editor.MathJaxRender(cmpGraph.container);
				}
			}
		}
		catch (e)
		{
			// The error on the preview, not below the page that failed
			restorePreview();
			errorNode.style.display = 'inline-block';
			errorNode.innerText = '';
			mxUtils.write(errorNode, mxResources.get('pageNotFound') + ': ' + e.message);
		}
	};

	var hideCompare = function()
	{
		comparing = false;
		mxUtils.setOpacity(compareBtn, 60);
		errorNode.style.display = 'none';
		errorNode.innerText = '';
		restorePreview();
	};

	mxEvent.addGestureListeners(compareBtn, showCompare, null, hideCompare);

	mxEvent.addListener(mergeBtn, 'click', mxUtils.bind(this, function(e)
	{
		if (currentDoc != null)
		{
			// Hides the revision history after the merge
			editorUi.showRevisionMergeDialog(file, currentDoc, function()
			{
				editorUi.hideDialog();
			});
		}
	}));

	var restoreBtn = mxUtils.button(mxResources.get('restore'), function(e)
	{
		if (currentDoc != null && currentXml != null)
		{
			editorUi.confirm(mxResources.get('areYouSure'), function()
			{
				editorUi.restoreRevision(file, currentXml, restoreFn, function()
				{
					restoreBtn.setAttribute('disabled', 'disabled');
				}, function()
				{
					editorUi.hideDialog();
				}, null, function()
				{
					restoreBtn.removeAttribute('disabled');
				});
			});
		}
	});

	restoreBtn.className = 'geBtn gePrimaryBtn';
	restoreBtn.setAttribute('disabled', 'disabled');
	
	var pageSelect = document.createElement('select');
	pageSelect.setAttribute('disabled', 'disabled');
	pageSelect.style.userSelect = 'none';
	pageSelect.style.maxWidth = '100px';
	pageSelect.style.marginLeft = '10px';
	pageSelect.style.display = 'none';
	
	var pageSelectFunction = null;
	
	mxEvent.addListener(pageSelect, 'change', function(evt)
	{
		if (pageSelectFunction != null)
		{
			pageSelectFunction(evt);
			mxEvent.consume(evt);
		}
	});
	
	var newBtn = mxUtils.button(mxResources.get('open'), function()
	{
		if (currentDoc != null)
		{
			editorUi.openRevisionInNewWindow(currentDoc);
		}
	});

	newBtn.className = 'geBtn';
	newBtn.setAttribute('disabled', 'disabled');

	var createBtn = mxUtils.button(mxResources.get('createRevision'), function()
	{
		editorUi.actions.get('save').funct(false);
	});

	createBtn.className = 'geBtn';
	createBtn.setAttribute('disabled', 'disabled');
	
	if (restoreFn != null)
	{
		newBtn.style.display = 'none';
	}
	
	var buttons = document.createElement('div');
	buttons.style.position = 'absolute';
	buttons.style.top = '482px';
	buttons.style.right = '28px';
	buttons.style.left = '32px';
	buttons.style.justifyContent = 'end';
	buttons.style.display = 'flex';

	var tb = document.createElement('div');
	tb.className = 'geToolbarContainer';
	tb.style.backgroundColor = 'transparent';
	tb.style.left = '32px';
	tb.style.right = '32px';
	tb.style.border = 'none';
	tb.style.top = '442px';

	var currentElt = null;
	var revRows = [];

	if (revs != null && revs.length > 0)
	{
		container.style.cursor = 'move';
		
		var table = document.createElement('table');
		table.style.borderWidth = '1px';
		table.style.borderStyle = 'solid';
		table.style.borderCollapse = 'collapse';
		table.style.borderSpacing = '0px';
		table.style.width = '100%';
		var tbody = document.createElement('tbody');

		if (editorUi.currentPage != null && editorUi.pages != null)
		{
			currentPage = mxUtils.indexOf(editorUi.pages, editorUi.currentPage);
		}
		
		for (var i = revs.length - 1; i >= 0; i--)
		{
			var elt = (function(item)
			{
				var ts = new Date(item.modifiedDate);
				var row = null;
				var pd = '6px';
				
				// Workaround for negative timestamps in Dropbox
				if (ts.getTime() >= 0)
				{
					row = document.createElement('tr');
					row.style.borderBottomWidth = '1px';
					row.style.borderBottomStyle = 'solid';
					row.style.fontSize = '12px';
					row.style.cursor = 'pointer';
					
					var date = document.createElement('td');
					date.style.padding = pd;
					date.style.whiteSpace = 'nowrap';
					
					if (item == revs[revs.length - 1])
					{
						mxUtils.write(date, mxResources.get('current'));
					}
					else
					{
						mxUtils.write(date, editorUi.formatDateTime(ts, true));
					}
					
					row.appendChild(date);

					row.setAttribute('title', editorUi.formatDateTime(ts) +
						((item.fileSize != null)? ' ' +
						editorUi.formatFileSize(parseInt(item.fileSize)) : '') +
						((item.lastModifyingUserName != null) ? ' ' +
						item.lastModifyingUserName : ''));

					function updateGraph(xml)
					{
						spinner.stop();
						errorNode.innerText = '';
						errorNode.style.display = 'none';
						var doc = mxUtils.parseXml(xml);
						var node = editorUi.editor.extractGraphModel(doc.documentElement, true);

						if (node != null)
						{
							pageSelect.style.display = 'none';
							pageSelect.innerText = '';
							currentDoc = doc;
							currentXml = xml;
							diagrams = null;
							realPage = 0;
							
							function parseGraphModel(dataNode)
							{
								var bg = Graph.parseBackground(dataNode.getAttribute('background'));
								
								if (bg == null || bg == '' || bg == mxConstants.NONE)
								{
									bg = graph.defaultPageBackgroundColor;
								}
								
								// The CSS of the color (the object was ignored)
								container.style.backgroundColor = mxUtils.getLightDarkColor(bg).cssText;
								
								var codec = new mxCodec(dataNode.ownerDocument);
								codec.decode(dataNode, graph.getModel());
								graph.maxFitScale = 1;
								graph.fit(8);
								graph.center();
								graph.mathEnabled = dataNode.getAttribute('math') == '1';
								graph.setAdaptiveColors(dataNode.getAttribute('adaptiveColors'));

								if (Editor.MathJaxRender && graph.mathEnabled)
								{
									Editor.MathJaxRender(graph.container);
								}

								return dataNode;
							};
							
							function parseDiagram(diagramNode)
							{
								if (diagramNode != null)
								{
									diagramNode = parseGraphModel(Editor.parseDiagramNode(diagramNode));
								}
								
								return diagramNode;
							};

							if (node.nodeName == 'mxfile')
							{
								// Workaround for "invalid calling object" error in IE
								var tmp = node.getElementsByTagName('diagram');
								var newPages = {};
								diagrams = [];
								
								for (var i = 0; i < tmp.length; i++)
								{
									diagrams.push(tmp[i]);
								}
								
								realPage = Math.min(currentPage, diagrams.length - 1);
								
								if (diagrams.length > 0)
								{
									parseDiagram(diagrams[realPage]);
								}
								
								if (diagrams.length > 1)
								{
									pageSelect.removeAttribute('disabled');
									pageSelect.style.display = '';

									for (var i = 0; i < diagrams.length; i++)
									{
										var pageOption = document.createElement('option');
										pageOption.setAttribute('title', name + ' (' +
											diagrams[i].getAttribute('id') + ')');
										pageOption.setAttribute('value', i);
										var name = diagrams[i].getAttribute('name') ||
											mxResources.get('pageWithNumber', [i + 1]);
										var localPage = editorUi.getPageById(diagrams[i].getAttribute('id'));
										var state = '';
										
										if (localPage != null)
										{
											var newPage = new DiagramPage(diagrams[i]);

											if (editorUi.getHashValueForPages([localPage]) != editorUi.getHashValueForPages([newPage]))
											{
												state = ' (M)';
											}
										}
										else
										{
											state = ' (X)';
										}

										mxUtils.write(pageOption, name + state);
										
										if (i == realPage)
										{
											pageOption.setAttribute('selected', 'selected');
										}
										
										pageSelect.appendChild(pageOption);
									}
								}
								
								pageSelectFunction = function()
								{
									try
									{
										var temp = parseInt(pageSelect.value);
										currentPage = temp;
										realPage = currentPage;
										parseDiagram(diagrams[temp]);
									}
									catch (e)
									{
										pageSelect.value = currentPage;
										editorUi.handleError(e);
									}
								};
							}
							else
							{
								parseGraphModel(node);
							}
							
							var shortUser = item.lastModifyingUserName;
							
							if (shortUser != null && shortUser.length > 20)
							{
								shortUser = shortUser.substring(0, 20) + '...';
							}
							
							fileInfo.innerText = '';
							mxUtils.write(fileInfo, ((shortUser != null) ?
								(shortUser + ' ') : '') + editorUi.formatDateTime(ts));
							
							fileInfo.setAttribute('title', row.getAttribute('title'));
							zoomInBtn.removeAttribute('disabled');
							zoomOutBtn.removeAttribute('disabled');
							zoomFitBtn.removeAttribute('disabled');
							compareBtn.removeAttribute('disabled');
							mergeBtn.removeAttribute('disabled');
							
							if (file == null || !file.isRestricted())
							{
								if (editorUi.editor.graph.isEnabled())
								{
									restoreBtn.removeAttribute('disabled');
								}

								newBtn.removeAttribute('disabled');
								createBtn.removeAttribute('disabled');
							}
							
							mxUtils.setOpacity(zoomInBtn, 60);
							mxUtils.setOpacity(zoomOutBtn, 60);
							mxUtils.setOpacity(zoomFitBtn, 60);
							mxUtils.setOpacity(compareBtn, 60);
							mxUtils.setOpacity(mergeBtn, 60);
						}
						else
						{
							pageSelect.style.display = 'none';
							pageSelect.innerText = '';
							fileInfo.innerText = '';
							errorNode.innerText = '';
							mxUtils.write(fileInfo, mxResources.get('errorLoadingFile'));
							mxUtils.write(errorNode, mxResources.get('errorLoadingFile'));
							errorNode.style.display = 'inline-block';
						}
					};
					
					mxEvent.addListener(row, 'click', function(evt)
					{
						if (currentRev != item)
						{
							spinner.stop();
							
							if (currentRow != null)
							{
								currentRow.style.backgroundColor = '';
							}
							
							currentRev = item;
							currentRow = row;
							currentRow.style.backgroundColor = 'light-dark(#ebf2f9, #000000)';
							currentDoc = null;
							currentXml = null;

							fileInfo.removeAttribute('title');
							fileInfo.innerText = mxResources.get('loading') + '...';
							container.style.backgroundColor = graph.defaultPageBackgroundColor;
							errorNode.innerText = '';
							errorNode.style.display = 'none';
							graph.getModel().clear();
							
							restoreBtn.setAttribute('disabled', 'disabled');
							zoomInBtn.setAttribute('disabled', 'disabled');
							zoomOutBtn.setAttribute('disabled', 'disabled');
							zoomFitBtn.setAttribute('disabled', 'disabled');
							compareBtn.setAttribute('disabled', 'disabled');
							mergeBtn.setAttribute('disabled', 'disabled');

							newBtn.setAttribute('disabled', 'disabled');
							pageSelect.setAttribute('disabled', 'disabled');
							
							mxUtils.setOpacity(zoomInBtn, 20);
							mxUtils.setOpacity(zoomOutBtn, 20);
							mxUtils.setOpacity(zoomFitBtn, 20);
							mxUtils.setOpacity(compareBtn, 20);
							mxUtils.setOpacity(mergeBtn, 20);

							spinner.spin(container);
							
							item.getXml(function(xml)
				   			{
								if (currentRev == item)
								{
									try
									{
										updateGraph(xml);
									}
									catch (e)
									{
										fileInfo.innerText = mxResources.get('error') + ': ' + e.message;
									}
								}
				   			}, function(err)
				   			{
								if (currentRev == item)
								{
									spinner.stop();
									pageSelect.style.display = 'none';
									pageSelect.innerText = '';
									fileInfo.innerText = '';
									errorNode.innerText = '';
									mxUtils.write(fileInfo, mxResources.get('errorLoadingFile'));

									// Shown in the preview with the cause where the
									// provider names one (eg. a revision the user may
									// not download)
									mxUtils.write(errorNode, mxResources.get('errorLoadingFile') +
										((err != null && typeof err.message == 'string') ?
										': ' + err.message : ''));
									errorNode.style.display = 'inline-block';
								}
				   			});

							mxEvent.consume(evt);
						}
					});
					
					mxEvent.addListener(row, 'dblclick', function(evt)
					{
						newBtn.click();
						
						if (window.getSelection)
						{
							window.getSelection().removeAllRanges();
						}
					    else if (document.selection)
					    {
					    	document.selection.empty();
					    }
						
						mxEvent.consume(evt);
					}, false);
					
					tbody.appendChild(row);
				}

				return row;
			})(revs[i]);
			
			// Selects and loads first element in list (ie current version) after
			// graph container was initialized since there is no loading delay
			if (elt != null && i == revs.length - 1)
			{
				currentElt = elt;
			}

			if (elt != null)
			{
				revRows.push({row: elt, item: revs[i], current: i == revs.length - 1});
			}
		}
		
		table.appendChild(tbody);
		list.appendChild(table);
	}
	else if (file == null || (editorUi.drive == null && file.constructor == window.DriveFile))
	{
		container.style.display = 'none';
		tb.style.display = 'none';
		mxUtils.write(list, mxResources.get('notAvailable'));
	}
	else
	{
		container.style.display = 'none';
		tb.style.display = 'none';
		mxUtils.write(list, mxResources.get('noRevisions'));
	}
	
	this.init = function()
	{
		if (currentElt != null)
		{
			currentElt.click();
		}
	};

	var closeBtn = mxUtils.button(mxResources.get('cancel'), function()
	{
		editorUi.hideDialog();
	});
	closeBtn.className = 'geBtn';

	tb.appendChild(fileInfo);
	tb.appendChild(compareBtn);
	tb.appendChild(zoomOutBtn);
	tb.appendChild(zoomFitBtn);
	tb.appendChild(zoomInBtn);
	tb.appendChild(pageSelect);
	tb.appendChild(mergeBtn);

	if (editorUi.editor.cancelFirst)
	{
		buttons.appendChild(closeBtn);
	}

	buttons.appendChild(newBtn);

	if (file != null && file.constructor == DriveFile)
	{
		buttons.appendChild(createBtn);
	}

	buttons.appendChild(restoreBtn);

	if (!editorUi.editor.cancelFirst)
	{
		buttons.appendChild(closeBtn);
	}

	div.appendChild(buttons);
	div.appendChild(tb);

	// The parts of the dialog for other looks (see SimpleFiles.js), the shown
	// version (getDoc, null while it loads), its shown page (getPage, the
	// diagram node or null for a file of one page without pages, and its
	// index, getPageIndex), the pages of the current diagram by ID
	// (currentDiagrams) and Compare (showCompare and hideCompare as pressed
	// and released, isComparing, updateCompare shows it again while it is
	// pressed) for the comparison of the layout of Simple
	// (RevisionDialog.createLayout)
	this.controls = {title: title, list: list, rows: revRows, container: container,
		compareContainer: cmpContainer, errorNode: errorNode, toolbar: tb, fileInfo: fileInfo,
		buttons: buttons, restore: restoreBtn, open: newBtn, create: createBtn, cancel: closeBtn,
		pageSelect: pageSelect, graph: graph, compareGraph: cmpGraph, file: file,
		compareButton: compareBtn, currentDiagrams: currentDiagrams,
		getDoc: function()
		{
			return currentDoc;
		},
		getPage: function()
		{
			return (diagrams != null && diagrams[realPage] != null) ? diagrams[realPage] : null;
		},
		getPageIndex: function()
		{
			return realPage;
		},
		showCompare: showCompare,
		hideCompare: hideCompare,
		isComparing: function()
		{
			return comparing;
		},
		updateCompare: function()
		{
			if (comparing)
			{
				showCompare(null, true);
			}
		}};

	this.container = div;

	// The layout of Fusion in the Classic skin where the feature
	// revisionDialog is on (Fusion lays the dialog out with its skin in
	// SimpleFiles.js)
	RevisionDialog.install(editorUi, this);
};

/**
 * Revision History on the Preview template of Fusion in every look: the
 * headline with the file and its storage, the versions as a list on the left
 * (its rows click the rows of the dialog, which load the revisions), the
 * preview of the dialog with its tools (compare, zoom, the pages, merge) on
 * the right, Open in New Window and Create Revision on the left of the
 * footer, Cancel and Restore on the right. The controls of the dialog
 * (RevisionDialog.controls) move into the new layout with their listeners or
 * stay hidden, so Restore, Open in New Window, Create Revision, compare and
 * merge work as before.
 *
 * The layout (RevisionDialog.createLayout) takes a skin: the Classic skin
 * (RevisionDialog.skins.classic, docs/dialog-style-guide.md, its CSS in
 * grapheditor.css under .geRevisionDlg, which takes the colors, the font and
 * the corners of the other dialogs of the theme) behind the feature
 * revisionDialog of Editor.featureDefaults (Editor.isRevisionDialogEnabled),
 * or the skin of Fusion, which SimpleFiles.js adds
 * (RevisionDialog.skins.fusion), so the code exists once. Where the feature
 * is off the dialog keeps its layout of before.
 */
RevisionDialog.skins = {};

/**
 * Size of the content of the dialog in the Classic skin (the frame adds 48),
 * limited to the window (RevisionDialog.getSize): the size of Fusion
 * (EditorUi.simpleRevisionSize).
 */
RevisionDialog.size = {width: 912, height: 632};

/**
 * Space between the frame of the dialog and the window in the Classic skin.
 */
RevisionDialog.windowMargin = 32;

/**
 * The Classic skin (docs/dialog-style-guide.md): the headline of the
 * dialogs with the file and its storage as the hint below it, the title of
 * the sections of the Preview template above the list, the date and who
 * changed the version with its size in the rows, the information of the
 * shown version on the left of the tools (as in the dialog of before) and
 * the buttons of the dialog in their order (Editor.cancelFirst). A skin has
 * the classes of the parts (badge, info and dot are optional) and the
 * builders createIcon (null for none), createSubtitle (null for none),
 * createSectionHead, createBadge, joinList, isCancelFirst and prepare (before
 * the layout). With the optional classes of the comparison (compare, day,
 * group, count, marks, mark; Simple only, Fusion compares in its panel
 * Versions) the versions are grouped by day below their captions with their
 * time, and a version can be compared with another one or with the current
 * diagram (Compare with below the preview): the shapes and connectors that
 * differ are framed in the preview, the row counts them (Differences: n)
 * and Compare shows the other version while it is pressed.
 */
RevisionDialog.skins.classic = {
	name: 'classic',
	classes: {template: 'geRevisionDlg', head: 'gePreviewHead', body: 'geRevisionDlgBody',
		side: 'geRevisionDlgSide', list: 'geRevisionDlgList', replaced: 'geRevisionDlgReplaced',
		main: 'geRevisionDlgMain', pane: 'gePreviewPane geRevisionDlgPane', graph: 'geRevisionDlgGraph',
		badge: null, info: null, tools: 'geRevisionDlgTools', empty: 'geRevisionDlgEmpty',
		row: 'geRevisionDlgRow', on: 'geRevisionDlgOn', dot: null, text: 'geRevisionDlgText',
		date: 'geRevisionDlgDate', hint: 'geRevisionDlgHint', footer: 'geRevisionDlgFooter',
		footerStart: 'geRevisionDlgFooterStart', compare: 'geRevisionDlgCompare',
		day: 'geRevisionDlgDay', group: 'geRevisionDlgGroup', count: 'geRevisionDlgCount',
		marks: 'geRevisionDlgMarks', mark: 'geRevisionDlgMark'},
	/**
	 * Returns the glyph of the given name (none in this skin).
	 */
	createIcon: function(name)
	{
		return null;
	},
	/**
	 * Returns the hint below the headline: the name of the given file and the
	 * name of the given storage (as text, the name is untrusted).
	 */
	createSubtitle: function(ui, file, storage)
	{
		var parts = [];
		var name = file.getTitle();

		if (name != null && name != '')
		{
			parts.push(String(name));
		}

		if (storage != null && storage.title != null)
		{
			parts.push(mxResources.get(storage.title));
		}

		var sub = null;

		if (parts.length > 0)
		{
			sub = document.createElement('div');
			sub.className = 'geDialogHint gePreviewSubtitle';
			mxUtils.write(sub, this.joinList(parts));
		}

		return sub;
	},
	/**
	 * Returns the title of the list (the title of the sections of the
	 * Preview template).
	 */
	createSectionHead: function(label)
	{
		var head = document.createElement('div');
		head.className = 'gePreviewSectionTitle';
		head.setAttribute('role', 'heading');
		head.setAttribute('aria-level', '3');
		mxUtils.write(head, label);

		return head;
	},
	/**
	 * Returns the badge with the given label (Current on the newest version).
	 */
	createBadge: function(label)
	{
		var badge = document.createElement('span');
		badge.className = 'geRevisionDlgBadge';
		mxUtils.write(badge, label);

		return badge;
	},
	/**
	 * Returns the given texts as one.
	 */
	joinList: function(items)
	{
		return items.join(' · ');
	},
	/**
	 * Cancel is before Restore where the dialogs have Cancel first.
	 */
	isCancelFirst: function(ui)
	{
		return ui.editor.cancelFirst;
	},
	/**
	 * Prepares the given content of the dialog (nothing to do: the size is set
	 * when it is shown, see RevisionDialog.getSize).
	 */
	prepare: function(ui, div)
	{
		// Sized by the caller
	}
};

/**
 * Returns the skin of the revision dialog for the current theme: the skin of
 * Fusion in Fusion (if its scripts are loaded), else the Classic skin.
 */
RevisionDialog.getSkin = function()
{
	return (typeof Editor.isSimpleModern === 'function' && Editor.isSimpleModern() &&
		RevisionDialog.skins.fusion != null) ? RevisionDialog.skins.fusion :
		RevisionDialog.skins.classic;
};

/**
 * Lays out the given revision dialog in the Classic skin where the feature
 * revisionDialog is on (Editor.isRevisionDialogEnabled; Fusion lays it out in
 * SimpleFiles.js). Called at the end of the constructor of RevisionDialog.
 */
RevisionDialog.install = function(ui, dlg)
{
	if (ui != null && ui.editor != null && !ui.editor.isChromelessView() &&
		typeof Editor.isRevisionDialogEnabled === 'function' && Editor.isRevisionDialogEnabled() &&
		RevisionDialog.getSkin() == RevisionDialog.skins.classic)
	{
		try
		{
			RevisionDialog.createLayout(ui, dlg, RevisionDialog.skins.classic);
		}
		catch (e)
		{
			EditorUi.debug('RevisionDialog.install', [ui], 'error', [e]);
		}
	}
};

/**
 * Returns the size of the content of the given revision dialog: the size of
 * the layout (RevisionDialog.size) limited to the window if the dialog is in
 * the Classic skin, else the given size. Fusion sizes its frame itself.
 */
RevisionDialog.getSize = function(dlg, width, height)
{
	if (dlg != null && dlg.layoutSkin == RevisionDialog.skins.classic)
	{
		var ww = window.innerWidth || document.documentElement.clientWidth;
		var wh = window.innerHeight || document.documentElement.clientHeight;
		var margin = 48 + ((ww < 640) ? 0 : RevisionDialog.windowMargin);

		width = Math.max(Math.min(RevisionDialog.size.width, ww - margin), 240);
		height = Math.max(Math.min(RevisionDialog.size.height, wh - margin), 240);
	}

	return {width: width, height: height};
};

/**
 * Returns the cells of the given model for RevisionDialog.getChanges: the XML
 * of each cell (without its children) by its ID (xml) and the IDs of the
 * children of each cell in their order (order, the stacking order) by the ID
 * of the cell, in objects without a prototype (the IDs come from the file).
 * The comparison of two versions in Revision History of Simple
 * (RevisionDialog.createLayout) and in the panel Versions of Fusion
 * (SimpleVersions.js).
 */
RevisionDialog.getCellXml = function(model)
{
	var xml = Object.create(null);
	var order = Object.create(null);
	var codec = new mxCodec();
	var cells = model.getDescendants(model.getRoot());

	for (var i = 0; i < cells.length; i++)
	{
		var id = cells[i].getId();

		if (id != null)
		{
			xml[id] = mxUtils.getXml(codec.encode(cells[i]));
			var parent = model.getParent(cells[i]);
			var parentId = (parent != null) ? parent.getId() : null;

			// The descendants are in the order of the children
			if (parentId != null)
			{
				if (order[parentId] == null)
				{
					order[parentId] = [];
				}

				order[parentId].push(id);
			}
		}
	}

	return {xml: xml, order: order};
};

/**
 * Returns the IDs of the cells that are added, removed, changed or moved in
 * the order of their siblings (eg. To Front) between the given cells
 * (RevisionDialog.getCellXml of two versions) as {ids: an object without a
 * prototype with true for each ID, count}. Of the siblings in both, the
 * fewest that keep the others in their order count as moved.
 */
RevisionDialog.getChanges = function(a, b)
{
	var ids = Object.create(null);
	var count = 0;

	var add = function(id)
	{
		if (ids[id] !== true)
		{
			ids[id] = true;
			count++;
		}
	};

	for (var id in a.xml)
	{
		if (a.xml[id] !== b.xml[id])
		{
			add(id);
		}
	}

	for (var other in b.xml)
	{
		if (a.xml[other] === undefined)
		{
			add(other);
		}
	}

	for (var parentId in b.order)
	{
		var before = a.order[parentId];

		if (before != null)
		{
			var index = Object.create(null);

			for (var i = 0; i < before.length; i++)
			{
				index[before[i]] = i;
			}

			// The siblings in both in their order in b by their index in a
			var after = b.order[parentId];
			var seq = [];
			var seqIds = [];

			for (var j = 0; j < after.length; j++)
			{
				if (index[after[j]] !== undefined)
				{
					seq.push(index[after[j]]);
					seqIds.push(after[j]);
				}
			}

			// A longest increasing subsequence of the indices stays, the
			// others moved: tails[n] is the position of the smallest last
			// index of an increasing subsequence of the length n + 1
			var tails = [];
			var prev = [];

			for (var k = 0; k < seq.length; k++)
			{
				var lo = 0;
				var hi = tails.length;

				while (lo < hi)
				{
					var mid = (lo + hi) >> 1;

					if (seq[tails[mid]] < seq[k])
					{
						lo = mid + 1;
					}
					else
					{
						hi = mid;
					}
				}

				prev[k] = (lo > 0) ? tails[lo - 1] : -1;
				tails[lo] = k;
			}

			var stays = [];
			var last = (tails.length > 0) ? tails[tails.length - 1] : -1;

			while (last >= 0)
			{
				stays[last] = true;
				last = prev[last];
			}

			for (var m = 0; m < seq.length; m++)
			{
				if (stays[m] !== true)
				{
					add(seqIds[m]);
				}
			}
		}
	}

	return {ids: ids, count: count};
};

/**
 * Adds a frame with the given class to the given element for each shape and
 * connector of the given graph whose ID is in the given IDs (the ids of
 * RevisionDialog.getChanges): the bounds of its state in the container of
 * the graph, 4 outside.
 */
RevisionDialog.addChangeMarks = function(elt, graph, ids, className)
{
	var model = graph.getModel();
	var cells = model.getDescendants(model.getRoot());

	for (var i = 0; i < cells.length; i++)
	{
		var state = (ids[cells[i].getId()] === true && (model.isVertex(cells[i]) ||
			model.isEdge(cells[i]))) ? graph.view.getState(cells[i]) : null;

		if (state != null && isFinite(state.x) && isFinite(state.y) &&
			isFinite(state.width) && isFinite(state.height))
		{
			var mark = document.createElement('div');
			mark.className = className;
			mark.style.left = Math.round(state.x - 4) + 'px';
			mark.style.top = Math.round(state.y - 4) + 'px';
			mark.style.width = Math.round(state.width + 8) + 'px';
			mark.style.height = Math.round(state.height + 8) + 'px';
			elt.appendChild(mark);
		}
	}
};

/**
 * Replaces the layout of the given revision dialog with the layout in the
 * given skin. Returns the skin, or null if the dialog keeps its layout (if
 * its content has changed). The skin is also dlg.layoutSkin.
 */
RevisionDialog.createLayout = function(ui, dlg, skin)
{
	var classes = skin.classes;
	var c = dlg.controls;
	var div = dlg.container;

	// Keeps the previous layout if the dialog has changed
	if (c == null || c.title == null || c.list == null || c.rows == null || c.container == null ||
		c.compareContainer == null || c.toolbar == null || c.buttons == null || c.restore == null ||
		c.cancel == null || c.fileInfo == null || c.title.parentNode != div ||
		c.buttons.parentNode != div || c.toolbar.parentNode != div)
	{
		return null;
	}

	div.classList.add.apply(div.classList, classes.template.split(' '));
	skin.prepare(ui, div);

	// The headline and the file with its storage
	var head = document.createElement('div');
	head.className = classes.head;
	c.title.style.marginTop = '';
	head.appendChild(c.title);
	var file = (c.file != null) ? c.file : ui.getCurrentFile();

	if (file != null)
	{
		// The file in its place, the place of a new file without a title
		var mode = file.getMode();
		var storage = (typeof App !== 'undefined' && App.storages != null && mode != null) ?
			App.storages[mode] : null;
		var sub = skin.createSubtitle(ui, file, storage);

		if (sub != null)
		{
			head.appendChild(sub);
		}
	}

	div.insertBefore(head, div.firstChild);

	var body = document.createElement('div');
	body.className = classes.body;
	div.insertBefore(body, c.buttons);

	// The versions: rows that click the rows of the dialog
	var side = document.createElement('div');
	side.className = classes.side;
	side.appendChild(skin.createSectionHead(mxResources.get('versions')));
	var list = document.createElement('div');
	list.className = classes.list;
	list.setAttribute('role', 'listbox');
	list.setAttribute('aria-label', mxResources.get('versions'));
	side.appendChild(list);
	body.appendChild(side);
	c.list.classList.add(classes.replaced);

	// The preview of the dialog and its tools
	var main = document.createElement('div');
	main.className = classes.main;
	var pane = document.createElement('div');
	pane.className = classes.pane;
	main.appendChild(pane);

	// Moves the given graph container of the dialog into the pane, which it
	// fills (below the badge)
	var setGraph = function(container)
	{
		container.style.position = 'absolute';
		container.style.left = '';
		container.style.right = '';
		container.style.top = '';
		container.style.bottom = '';
		container.style.width = '';
		container.style.height = '';
		container.style.marginTop = '';
		container.style.borderStyle = 'none';
		container.style.borderWidth = '';
		container.classList.add(classes.graph);
		pane.appendChild(container);
	};

	setGraph(c.container);
	setGraph(c.compareContainer);

	// The compare graph is shown while Compare is pressed
	c.compareContainer.style.display = 'none';

	// The information of the shown version as a badge in the pane, else it
	// stays on the left of the tools
	var badge = null;

	if (classes.badge != null)
	{
		badge = document.createElement('div');
		badge.className = classes.badge;
		var eye = skin.createIcon('eye');

		if (eye != null)
		{
			badge.appendChild(eye);
		}

		c.fileInfo.style.cssText = '';
		c.fileInfo.className = classes.info;
		badge.appendChild(c.fileInfo);
		pane.appendChild(badge);
	}

	// The tools of the dialog (zoom buttons and selects) as a row
	var tb = c.toolbar;
	tb.style.cssText = '';
	tb.className = classes.tools;
	var selects = tb.querySelectorAll('select');

	for (var i = 0; i < selects.length; i++)
	{
		selects[i].style.position = '';
		selects[i].style.top = '';
		selects[i].style.verticalAlign = '';
		selects[i].style.marginLeft = '';
		selects[i].style.marginRight = '';
		selects[i].style.maxWidth = '';
	}

	// The comparison of the versions between the preview and the tools
	// (Simple, see RevisionDialog.createCompare)
	var compare = (classes.compare != null && c.rows.length > 1) ?
		RevisionDialog.createCompare(ui, dlg, skin) : null;

	if (compare != null)
	{
		main.appendChild(compare.elt);
	}

	main.appendChild(tb);
	body.appendChild(main);

	var rows = [];
	// The versions by day below their captions (with the classes of the
	// comparison)
	var grouped = classes.day != null && classes.group != null;
	var day = null;
	var group = null;

	if (c.rows.length == 0)
	{
		// Not available or no revisions: the text of the dialog
		var empty = document.createElement('div');
		empty.className = classes.empty;
		mxUtils.write(empty, mxUtils.trim(c.list.textContent));
		pane.appendChild(empty);

		if (badge != null)
		{
			badge.style.display = 'none';
		}
	}

	var update = function(selected)
	{
		for (var i = 0; i < rows.length; i++)
		{
			var on = c.rows[i].row == selected;
			rows[i].classList.toggle(classes.on, on);
			rows[i].setAttribute('aria-selected', (on) ? 'true' : 'false');
			rows[i].setAttribute('tabindex', (on) ? '0' : '-1');

			if (on && compare != null)
			{
				compare.setShown(i);
			}
		}
	};

	var moveTo = function(index)
	{
		if (rows[index] != null)
		{
			rows[index].focus();
			c.rows[index].row.click();
		}
	};

	for (var i = 0; i < c.rows.length; i++)
	{
		(function(index, r)
		{
			var item = r.item;
			var row = document.createElement('div');
			row.className = classes.row;
			row.setAttribute('role', 'option');
			row.setAttribute('tabindex', (index == 0) ? '0' : '-1');
			row.setAttribute('title', r.row.getAttribute('title') || '');

			if (classes.dot != null)
			{
				var dot = document.createElement('span');
				dot.className = classes.dot;
				row.appendChild(dot);
			}

			var text = document.createElement('span');
			text.className = classes.text;
			var date = document.createElement('span');
			date.className = classes.date;
			var ts = new Date(item.modifiedDate);
			var valid = !isNaN(ts.getTime());

			// The time below the caption of its day, else the date
			mxUtils.write(date, (!valid) ? mxUtils.trim(r.row.textContent) :
				((grouped) ? ui.getSimpleTimeTitle(ts) : ui.formatDateTime(ts, true)));
			text.appendChild(date);

			// Who changed it and the size, as text
			var who = [];

			if (item.lastModifyingUserName != null && item.lastModifyingUserName != '')
			{
				who.push(String(item.lastModifyingUserName));
			}

			if (item.fileSize != null && !isNaN(parseInt(item.fileSize)))
			{
				who.push(ui.formatFileSize(parseInt(item.fileSize)));
			}

			if (who.length > 0)
			{
				var hint = document.createElement('span');
				hint.className = classes.hint;
				mxUtils.write(hint, skin.joinList(who));
				text.appendChild(hint);
			}

			row.appendChild(text);

			if (r.current)
			{
				row.appendChild(skin.createBadge(mxResources.get('current')));
			}

			// The badge of the version that the shown one is compared with
			if (compare != null)
			{
				compare.addRow(index, row);
			}

			mxEvent.addListener(row, 'click', function()
			{
				r.row.click();
			});

			// Double click opens the version in a new window (the dialog's)
			mxEvent.addListener(row, 'dblclick', function(evt)
			{
				r.row.dispatchEvent(new MouseEvent('dblclick', {bubbles: true, cancelable: true}));
				mxEvent.consume(evt);
			});

			mxEvent.addListener(row, 'keydown', function(evt)
			{
				var next = (evt.keyCode == 38) ? index - 1 : ((evt.keyCode == 40) ? index + 1 :
					((evt.keyCode == 36) ? 0 : ((evt.keyCode == 35) ? rows.length - 1 : null)));

				if (next != null)
				{
					moveTo(next);
					mxEvent.consume(evt);
				}
				else if (evt.keyCode == 13 && !c.restore.disabled && c.restore.style.display != 'none')
				{
					c.restore.click();
					mxEvent.consume(evt);
				}
				else if (evt.keyCode == 32)
				{
					r.row.click();
					mxEvent.consume(evt);
				}
			});

			// Follows the rows of the dialog (also the first one of init)
			mxEvent.addListener(r.row, 'click', function()
			{
				update(r.row);
			});

			rows.push(row);

			// A group below the caption of the day for each day (Today,
			// Yesterday, the date), named after it for screen readers
			if (grouped && valid && ts.toDateString() != day)
			{
				day = ts.toDateString();
				var title = ui.getSimpleDayTitle(ts);
				group = document.createElement('div');
				group.className = classes.group;
				group.setAttribute('role', 'group');
				group.setAttribute('aria-label', title);
				var caption = document.createElement('div');
				caption.className = classes.day;
				caption.setAttribute('aria-hidden', 'true');
				mxUtils.write(caption, title);
				group.appendChild(caption);
				list.appendChild(group);
			}

			((grouped && group != null) ? group : list).appendChild(row);
		})(i, c.rows[i]);
	}

	// The footer: Open in New Window and Create Revision on the left,
	// Cancel and Restore on the right
	var btns = c.buttons;
	btns.style.cssText = '';

	if (classes.footer != null)
	{
		btns.classList.add(classes.footer);
	}

	var start = document.createElement('div');
	start.className = classes.footerStart;

	if (c.open != null && c.open.parentNode == btns)
	{
		c.open.textContent = '';
		var open = skin.createIcon('open');

		if (open != null)
		{
			c.open.appendChild(open);
		}

		mxUtils.write(c.open, mxResources.get('openInNewWindow'));
		start.appendChild(c.open);
	}

	if (c.create != null && c.create.parentNode == btns)
	{
		start.appendChild(c.create);
	}

	btns.insertBefore(start, btns.firstChild);

	if (skin.isCancelFirst(ui))
	{
		btns.appendChild(c.cancel);
		btns.appendChild(c.restore);
	}
	else
	{
		btns.appendChild(c.restore);
		btns.appendChild(c.cancel);
	}

	var clock = skin.createIcon('clock');

	if (clock != null)
	{
		c.restore.insertBefore(clock, c.restore.firstChild);
	}

	// The chosen version has the focus
	window.setTimeout(function()
	{
		if (div.parentNode != null && rows.length > 0)
		{
			(list.querySelector('[aria-selected="true"]') || rows[0]).focus();
		}
	}, 0);

	dlg.layoutSkin = skin;

	return skin;
};

/**
 * Returns the comparison of the given revision dialog in the given skin
 * (the classes compare, count, marks and mark; Simple): Compare with (the
 * current diagram or another version) and the count of the differences
 * (Differences: n) in a row below the preview, the frames of the shapes
 * and connectors that differ in the preview and in the compare graph of the
 * dialog, and what Compare of the dialog shows while it is pressed with the
 * pointer or Space or Enter is held on it (controls.getCompare, the page of
 * the count). The current diagram is the one of the dialog
 * (controls.currentDiagrams), its pages and those of the versions are
 * compared by ID (as Compare of the dialog), a version without pages is the
 * first page. Returns {elt, setShown(index of the shown row), addRow(index,
 * row of the layout)}.
 */
RevisionDialog.createCompare = function(ui, dlg, skin)
{
	var classes = skin.classes;
	var c = dlg.controls;
	// The index of the shown row and of the row compared with (null for the
	// current diagram), the versions loaded for the comparison by index,
	// the cells of the pages by version and page, the changes
	var shown = null;
	var picked = null;
	var versions = [];
	var cells = [];
	var changes = null;
	var badges = [];

	var elt = document.createElement('div');
	elt.className = classes.compare;

	// Compare with: the current diagram, then the other versions
	var label = document.createElement('label');
	label.setAttribute('for', 'geRevisionDlgCompareWith');
	mxUtils.write(label, mxResources.get('compareWith'));
	elt.appendChild(label);

	var select = document.createElement('select');
	select.id = 'geRevisionDlgCompareWith';
	var option = document.createElement('option');
	option.value = '';
	mxUtils.write(option, mxResources.get('current'));
	select.appendChild(option);

	// The day and the time of the given row
	var getName = function(index)
	{
		var ts = new Date(c.rows[index].item.modifiedDate);

		return (isNaN(ts.getTime())) ? mxUtils.trim(c.rows[index].row.textContent) :
			skin.joinList([ui.getSimpleDayTitle(ts), ui.getSimpleTimeTitle(ts)]);
	};

	for (var i = 0; i < c.rows.length; i++)
	{
		if (!c.rows[i].current)
		{
			option = document.createElement('option');
			option.value = String(i);
			mxUtils.write(option, getName(i));
			select.appendChild(option);
		}
	}

	elt.appendChild(select);

	// The count of the differences, or why there is none
	var count = document.createElement('div');
	count.className = classes.count;
	count.setAttribute('role', 'status');
	elt.appendChild(count);

	// The frames of the differences, above each graph (as children of the
	// container they move with the graph while it is panned)
	var marks = [c.graph, c.compareGraph].map(function(graph)
	{
		var layer = document.createElement('div');
		layer.className = classes.marks;
		layer.setAttribute('aria-hidden', 'true');

		return {graph: graph, layer: layer};
	});

	// The given version, loaded once ({loading, error, node, failed where it
	// could not be downloaded, see retry})
	var getVersion = function(index)
	{
		var version = versions[index];

		if (version == null)
		{
			version = {loading: true, error: null, node: null, failed: false};
			versions[index] = version;

			c.rows[index].item.getXml(function(xml)
			{
				try
				{
					var doc = mxUtils.parseXml(xml);
					version.node = ui.editor.extractGraphModel(doc.documentElement, true);
				}
				catch (e)
				{
					version.node = null;
				}

				version.loading = false;
				version.error = (version.node == null) ? mxResources.get('errorLoadingFile') : null;
				loaded();
			}, function(err)
			{
				version.loading = false;
				version.failed = true;
				version.error = mxResources.get('errorLoadingFile') + ((err != null &&
					typeof err.message == 'string') ? ': ' + err.message : '');
				loaded();
			});
		}

		return version;
	};

	// The picked version loads again where it could not be downloaded (picked
	// again or Compare pressed, not while it is shown again), as Fusion's
	// Versions panel keeps only the versions that loaded (load in
	// SimpleVersions.js). Returns true where it is loaded again.
	var retry = function()
	{
		var failed = picked != null && versions[picked] != null && versions[picked].failed;

		if (failed)
		{
			versions[picked] = null;
		}

		return failed;
	};

	// After a version loaded: its count, and Compare shows it if it is
	// pressed (instead of Loading)
	var loaded = function()
	{
		refresh();
		c.updateCompare();
	};

	// The model of the page with the given ID in the given file or model
	// (the first page for no ID). The model of a file without pages is its
	// first page (first, the shown page is the first page of its version).
	var getPageNode = function(node, id, first)
	{
		if (node.nodeName != 'mxfile')
		{
			return (first) ? node : null;
		}

		var diagrams = node.getElementsByTagName('diagram');

		for (var i = 0; i < diagrams.length; i++)
		{
			if ((id == null && i == 0) || diagrams[i].getAttribute('id') == id)
			{
				return Editor.parseDiagramNode(diagrams[i]);
			}
		}

		return null;
	};

	// The model of the page with the given ID in the current diagram (its
	// first page for no ID, as the version is a file without pages)
	var getCurrentNode = function(id)
	{
		id = (id != null) ? id : ((ui.pages != null && ui.pages.length > 0) ? ui.pages[0].getId() :
			((ui.currentPage != null) ? ui.currentPage.getId() : null));

		return (id != null && Object.prototype.hasOwnProperty.call(c.currentDiagrams, id)) ?
			Editor.parseDiagramNode(c.currentDiagrams[id]) : null;
	};

	// The cells of the given page of the given version ('current' for the
	// diagram), decoded once, or null if it has no such page
	var getCells = function(key, id, first, getNode)
	{
		for (var i = 0; i < cells.length; i++)
		{
			if (cells[i].key === key && cells[i].id === id && cells[i].first === first)
			{
				return cells[i].cells;
			}
		}

		var node = getNode();
		var result = null;

		if (node != null)
		{
			var model = new mxGraphModel();
			new mxCodec(node.ownerDocument).decode(node, model);
			result = RevisionDialog.getCellXml(model);
		}

		cells.push({key: key, id: id, first: first, cells: result});

		return result;
	};

	var paint = function()
	{
		for (var i = 0; i < marks.length; i++)
		{
			var layer = marks[i].layer;
			layer.textContent = '';

			if (changes != null && changes.count > 0)
			{
				RevisionDialog.addChangeMarks(layer, marks[i].graph, changes.ids, classes.mark);
			}

			// Above the graph
			if (layer.parentNode != marks[i].graph.container ||
				layer.nextSibling != null)
			{
				marks[i].graph.container.appendChild(layer);
			}
		}
	};

	// Compares the shown version with the current diagram or the picked
	// version, counts and frames the differences
	var refresh = function()
	{
		var text = null;
		var error = false;
		changes = null;

		// Not the current version with the current diagram
		if (shown != null && c.getDoc() != null && (picked != null || !c.rows[shown].current))
		{
			try
			{
				var page = c.getPage();
				var id = (page != null) ? page.getAttribute('id') : null;
				var first = c.getPageIndex() == 0;
				var other = null;

				if (picked == null)
				{
					other = getCells('current', id, null, function()
					{
						return getCurrentNode(id);
					});

					if (other == null)
					{
						text = mxResources.get('pageNotFound');
					}
				}
				else
				{
					var version = getVersion(picked);

					if (version.loading)
					{
						text = mxResources.get('loading') + '...';
					}
					else if (version.error != null)
					{
						text = version.error;
						error = true;
					}
					else
					{
						other = getCells(picked, id, first, function()
						{
							return getPageNode(version.node, id, first);
						});

						if (other == null)
						{
							text = mxResources.get('notInThisVersion');
						}
					}
				}

				if (other != null)
				{
					changes = RevisionDialog.getChanges(RevisionDialog.getCellXml(
						c.graph.getModel()), other);
					text = mxResources.get('versionDifferences', [changes.count]);
				}
			}
			catch (e)
			{
				changes = null;
				text = mxResources.get('errorLoadingFile');
				error = true;
			}
		}

		count.textContent = '';
		count.classList.toggle('geRevisionDlgError', error);

		if (text != null)
		{
			mxUtils.write(count, text);
		}

		paint();
	};

	// The badge Compare on the row compared with, the shown version cannot be
	// picked
	var updatePicked = function()
	{
		select.value = (picked != null) ? String(picked) : '';

		for (var i = 0; i < select.options.length; i++)
		{
			select.options[i].disabled = select.options[i].value !== '' &&
				parseInt(select.options[i].value) === shown;
		}

		for (var j = 0; j < badges.length; j++)
		{
			if (badges[j] != null)
			{
				badges[j].style.display = (j === picked) ? '' : 'none';
			}
		}
	};

	mxEvent.addListener(select, 'change', function()
	{
		var index = (select.value !== '') ? parseInt(select.value) : null;
		picked = (index != null && c.rows[index] != null && index !== shown) ? index : null;
		retry();
		updatePicked();
		refresh();
	});

	// The shown version and its page in the preview, the compare graph of
	// the dialog and the view of both
	c.graph.getModel().addListener(mxEvent.CHANGE, refresh);
	c.compareGraph.getModel().addListener(mxEvent.CHANGE, paint);

	for (var i = 0; i < marks.length; i++)
	{
		marks[i].graph.view.addListener(mxEvent.SCALE, paint);
		marks[i].graph.view.addListener(mxEvent.TRANSLATE, paint);
		marks[i].graph.view.addListener(mxEvent.SCALE_AND_TRANSLATE, paint);
	}

	// Compare of the dialog shows what the shown version is compared with
	// while it is pressed (the current diagram or the picked version): the
	// page of the count, or why there is none. Pressed is false where it is
	// shown again while Compare stays pressed (updateCompare after the
	// version loaded), so a version that cannot be downloaded loads once per
	// press.
	c.getCompare = function(pressed)
	{
		var page = c.getPage();
		var id = (page != null) ? page.getAttribute('id') : null;

		if (picked == null)
		{
			var current = getCurrentNode(id);

			return {label: mxResources.get('current'), node: current,
				error: (current == null) ? mxResources.get('pageNotFound') : null};
		}

		// The count says Loading... while it loads again
		if (pressed && retry())
		{
			refresh();
		}

		var version = getVersion(picked);
		var node = (version.loading || version.error != null) ? null :
			getPageNode(version.node, id, c.getPageIndex() == 0);

		return {label: getName(picked), node: node, error: (version.loading) ?
			mxResources.get('loading') + '...' : ((version.error != null) ? version.error :
			((node == null) ? mxResources.get('notInThisVersion') : null))};
	};

	// Space or Enter held on Compare shows it as the pointer does (Fusion:
	// Space held on the row of the shown version)
	var isHoldKey = function(evt)
	{
		return (evt.keyCode == 13 /* Enter */ || evt.keyCode == 32 /* Space */) &&
			!mxEvent.isAltDown(evt) && !mxEvent.isControlDown(evt) &&
			!mxEvent.isMetaDown(evt);
	};

	mxEvent.addListener(c.compareButton, 'keydown', function(evt)
	{
		if (isHoldKey(evt))
		{
			if (!c.isComparing() && c.compareButton.getAttribute('disabled') != 'disabled')
			{
				c.showCompare();
			}

			mxEvent.consume(evt);
		}
	});

	mxEvent.addListener(c.compareButton, 'keyup', function(evt)
	{
		if ((evt.keyCode == 13 || evt.keyCode == 32) && c.isComparing())
		{
			c.hideCompare();
			mxEvent.consume(evt);
		}
	});

	mxEvent.addListener(c.compareButton, 'blur', function()
	{
		if (c.isComparing())
		{
			c.hideCompare();
		}
	});

	return {elt: elt,
		setShown: function(index)
		{
			if (index !== shown)
			{
				shown = index;

				// A version is not compared with itself
				if (picked === index)
				{
					picked = null;
				}

				updatePicked();
				refresh();
			}
		},
		addRow: function(index, row)
		{
			if (!c.rows[index].current)
			{
				var badge = skin.createBadge(mxResources.get('compare'));
				badge.style.display = 'none';
				badges[index] = badge;
				row.appendChild(badge);
			}
		}};
};

/**
 * Constructs a dialog that lets the user choose among best-effort recovery
 * candidates for a file that failed to load. okFn(candidate) is called with the
 * chosen candidate; each opens as a new unsaved copy (the original is never
 * overwritten). Used when two or more candidates are available (eg. a prior
 * version/backup and an in-memory repair).
 */
var RecoveryDialog = function(editorUi, candidates, okFn, cancelFn)
{
	var div = document.createElement('div');
	div.style.paddingBottom = '10px';

	var hd = document.createElement('h3');
	mxUtils.write(hd, mxResources.get('recoverTitle'));
	div.appendChild(hd);
	var rows = [];

	var addCandidate = function(candidate)
	{
		var row = document.createElement('div');
		row.className = 'geDialogSection';
		row.style.cursor = 'pointer';
		row.style.marginBottom = '8px';
		row.style.padding = '10px';

		var label = document.createElement('div');
		label.style.fontWeight = '600';
		label.style.marginBottom = '4px';
		mxUtils.write(label, candidate.label);
		row.appendChild(label);

		if (candidate.description != null)
		{
			var desc = document.createElement('div');
			desc.style.fontSize = '12px';
			desc.style.opacity = '0.75';
			mxUtils.write(desc, candidate.description);
			row.appendChild(desc);
		}

		mxEvent.addListener(row, 'click', function()
		{
			okFn(candidate);
		});

		div.appendChild(row);
		rows.push({row: row, candidate: candidate});
	};

	for (var i = 0; i < candidates.length; i++)
	{
		addCandidate(candidates[i]);
	}

	var btns = document.createElement('div');
	btns.style.marginTop = '34px';
	btns.style.textAlign = 'right';

	var cancelBtn = mxUtils.button(mxResources.get('cancel'), function()
	{
		if (cancelFn != null)
		{
			cancelFn();
		}
	});

	cancelBtn.className = 'geBtn';
	btns.appendChild(cancelBtn);
	div.appendChild(btns);

	// The parts of the dialog for other looks (see DraftLayout.js)
	this.controls = {title: hd, rows: rows, buttons: btns, cancel: cancelBtn};

	this.container = div;

	// The layout of Fusion in the Classic skin where the feature draftDialog
	// is on (DraftLayout.js, not in every bundle)
	if (typeof editorUi.installRecoveryLayout === 'function')
	{
		editorUi.installRecoveryLayout(this);
	}
};

/**
 * Constructs a new revision dialog
 */
var DraftDialog = function(editorUi, title, xml, editFn, discardFn, editLabel, discardLabel, ignoreFn, drafts)
{
	var div = document.createElement('div');
	
	var titleDiv = document.createElement('div');
	titleDiv.style.marginTop = '0px';
	titleDiv.style.whiteSpace = 'nowrap';
	titleDiv.style.overflow = 'auto';
	titleDiv.style.lineHeight = 'normal';
	mxUtils.write(titleDiv, title);
	div.appendChild(titleDiv);
	
	var select = document.createElement('select');
	
	var draftSelected = mxUtils.bind(this, function()
	{
		if (select.value == '-1')
		{
			select.value = select.options[0].value;
			draftSelected();

			// Discard all drafts
			editorUi.confirm(mxResources.get('areYouSure'), null, mxUtils.bind(this, async function()
			{
				for (var i = 0; i < drafts.length; i++)
				{
					discardFn.apply(this, [i, mxUtils.bind(this, function()
					{
						// Do nothing
					})]);
				}

				editorUi.hideDialog(true);
			}), mxResources.get('no'), mxResources.get('yes'));
		}
		else
		{
			doc = mxUtils.parseXml(drafts[select.value].data);
			node = editorUi.editor.extractGraphModel(doc.documentElement, true);
			currentPage = 0;
				
			this.init();
		}
	});
	
	if (drafts != null)
	{
		select.style.marginLeft = '4px';
		
		for (var i = 0; i < drafts.length; i++)
		{
			var opt = document.createElement('option');
			opt.setAttribute('value', i);
			var ts0 = new Date(drafts[i].created);
			var ts1 = new Date(drafts[i].modified);
			
			mxUtils.write(opt, ts0.toLocaleDateString() + ' ' +
				ts0.toLocaleTimeString() + ' - ' +
				((ts0.toDateString() != ts1.toDateString() || true) ?
				ts1.toLocaleDateString() : ' ') +
				' ' + ts1.toLocaleTimeString());
			
			select.appendChild(opt);
		}

		// Delete all option
		var opt = document.createElement('option');
		opt.setAttribute('value', '-1');
		mxUtils.write(opt, mxResources.get('deleteAll'));
		select.appendChild(opt);
		titleDiv.appendChild(select);
		mxEvent.addListener(select, 'change', draftSelected);
	}
	
	if (xml == null)
	{
		xml = drafts[0].data;
	}
	
	var container = document.createElement('div');
	container.style.position = 'absolute';
	container.style.borderWidth = '1px';
	container.style.borderStyle = 'solid';
	container.style.marginTop = '10px';
	container.style.left = '40px';
	container.style.right = '40px';
	container.style.top = '46px';
	container.style.bottom = '74px';
	container.style.overflow = 'hidden';
	
	mxEvent.disableContextMenu(container);
	div.appendChild(container);

	var graph = new Graph(container);
	graph.setEnabled(false);
	graph.setPanning(true);
	graph.shapeBackgroundColor = 'light-dark(#ffffff, #2a252f)';
	graph.panningHandler.ignoreCell = true;
	graph.panningHandler.useLeftButtonForPanning = true;
	graph.minFitScale = null;
	graph.maxFitScale = null;
	graph.centerZoom = true;
	
	// Handles placeholders for pages
	var doc = mxUtils.parseXml(xml);
	var node = editorUi.editor.extractGraphModel(doc.documentElement, true);
	var currentPage = 0;
	var diagrams = null;
	var graphGetGlobalVariable = graph.getGlobalVariable;

	graph.getGlobalVariable = function(name)
	{
		if (name == 'page' && diagrams != null && diagrams[currentPage] != null)
		{
			return diagrams[currentPage].getAttribute('name');
		}
		else if (name == 'pagenumber')
		{
			return currentPage + 1;
		}
		else if (name == 'pagecount')
		{
			return (diagrams != null) ? diagrams.length : 1;
		}
		
		return graphGetGlobalVariable.apply(this, arguments);
	};
	
	// Disables hyperlinks
	graph.getLinkForCell = function()
	{
		return null;
	};
	
	var zoomInBtn = editorUi.createToolbarButton(Editor.zoomInImage, mxResources.get('zoomIn'), function()
	{
		graph.zoomIn();
	}, 20);

	var zoomOutBtn = editorUi.createToolbarButton(Editor.zoomOutImage, mxResources.get('zoomOut'), function()
	{
		graph.zoomOut();
	}, 20);

	var zoomFitBtn = editorUi.createToolbarButton(Editor.zoomFitImage, mxResources.get('fit'), function()
	{
		if (graph.view.scale == 1)
		{
			graph.maxFitScale = 8;
			graph.fit(8);
		}
		else
		{
			graph.zoomActual();
		}

		graph.center();
	}, 20);

	var restoreBtn = mxUtils.button(discardLabel || mxResources.get('discard'), function()
	{
		editorUi.confirm(mxResources.get('areYouSure'), null, mxUtils.bind(this, async function()
		{
			discardFn.apply(this, [select.value, mxUtils.bind(this, function()
			{
				if (select.parentNode != null)
				{
					select.options[select.selectedIndex].parentNode.removeChild(select.options[select.selectedIndex]);
					
					if (select.options.length > 1)
					{
						select.value = select.options[0].value;
						draftSelected();
					}
					else
					{
						editorUi.hideDialog(true);
					}
				}
			})]);
		}), mxResources.get('no'), mxResources.get('yes'));
	});
	restoreBtn.className = 'geBtn';
	
	var pageSelect = document.createElement('select');
	pageSelect.style.maxWidth = '80px';
	pageSelect.style.position = 'relative';
	pageSelect.style.top = '-2px';
	pageSelect.style.verticalAlign = 'bottom';
	pageSelect.style.marginRight = '6px';
	pageSelect.style.display = 'none';

	var showBtn = mxUtils.button(editLabel || mxResources.get('edit'), function()
	{
		editFn.apply(this, [select.value])
	});
	showBtn.className = 'geBtn gePrimaryBtn';

	var buttons = document.createElement('div');
	buttons.style.position = 'absolute';
	buttons.style.bottom = '30px';
	buttons.style.right = '40px';
	buttons.style.textAlign = 'right';

	var tb = document.createElement('div');
	tb.className = 'geToolbarContainer';
	tb.style.cssText = 'box-shadow:none !important;background-color:transparent;' +
		'padding:2px;border-style:none !important;bottom:30px;';

	this.init = function()
	{
		function parseGraphModel(dataNode)
		{
			if (dataNode != null)
			{
				var bg = Graph.parseBackground(dataNode.getAttribute('background'));
				
				if (bg == null || bg == '' || bg == mxConstants.NONE)
				{
					bg = 'light-dark(#ffffff, transparent)';
				}
				
				container.style.backgroundColor = bg;
				
				var codec = new mxCodec(dataNode.ownerDocument);
				codec.decode(dataNode, graph.getModel());
				graph.maxFitScale = 1;
				graph.fit(8);
				graph.center();
			}
			
			return dataNode;
		};
			
		function parseDiagram(diagramNode)
		{
			if (diagramNode != null)
			{
				try
				{
					diagramNode = parseGraphModel(Editor.parseDiagramNode(diagramNode));
				}
				catch (e)
				{
					editorUi.handleError(e);
				}
			}

			return diagramNode;
		};

		mxEvent.addListener(pageSelect, 'change', function(evt)
		{
			currentPage = parseInt(pageSelect.value);
			parseDiagram(diagrams[currentPage]);
			mxEvent.consume(evt);
		});
		
		if (node.nodeName == 'mxfile')
		{
			// Workaround for "invalid calling object" error in IE
			var tmp = node.getElementsByTagName('diagram');
			diagrams = [];
			
			for (var i = 0; i < tmp.length; i++)
			{
				diagrams.push(tmp[i]);	
			}
			
			if (diagrams.length > 0)
			{
				parseDiagram(diagrams[currentPage]);
			}

			pageSelect.innerText = '';
			
			if (diagrams.length > 1)
			{
				pageSelect.style.display = '';
	
				for (var i = 0; i < diagrams.length; i++)
				{
					var pageOption = document.createElement('option');
					mxUtils.write(pageOption, diagrams[i].getAttribute('name') ||
						mxResources.get('pageWithNumber', [i + 1]));
					pageOption.setAttribute('value', i);
					
					if (i == currentPage)
					{
						pageOption.setAttribute('selected', 'selected');
					}
	
					pageSelect.appendChild(pageOption);
				}
			}
			else
			{
				pageSelect.style.display = 'none';
			}
		}
		else
		{
			parseGraphModel(node);
		}
	};
	
	tb.appendChild(pageSelect);
	tb.appendChild(zoomInBtn);
	tb.appendChild(zoomOutBtn);
	tb.appendChild(zoomFitBtn);
	
	var cancelBtn = mxUtils.button(mxResources.get('cancel'), function()
	{
		editorUi.hideDialog(true);
	});
	
	cancelBtn.className = 'geBtn';
	
	var ignoreBtn = (ignoreFn != null) ? mxUtils.button(mxResources.get('ignore'), ignoreFn) : null;
	
	if (ignoreBtn != null)
	{
		ignoreBtn.className = 'geBtn';
	}

	if (editorUi.editor.cancelFirst)
	{
		buttons.appendChild(cancelBtn);
		
		if (ignoreBtn != null)
		{
			buttons.appendChild(ignoreBtn);
		}
		
		buttons.appendChild(restoreBtn);
		buttons.appendChild(showBtn);
	}
	else
	{
		buttons.appendChild(showBtn);
		buttons.appendChild(restoreBtn);
		
		if (ignoreBtn != null)
		{
			buttons.appendChild(ignoreBtn);
		}
		
		buttons.appendChild(cancelBtn);
	}

	div.appendChild(buttons);
	div.appendChild(tb);

	// The parts of the dialog for other looks (see DraftLayout.js)
	this.controls = {message: titleDiv, select: (drafts != null) ? select : null, container: container,
		graph: graph, toolbar: tb, buttons: buttons, edit: showBtn, discard: restoreBtn,
		ignore: ignoreBtn, cancel: cancelBtn};

	this.container = div;

	// The layout of Fusion in the Classic skin where the feature draftDialog
	// is on (DraftLayout.js, not in every bundle)
	if (typeof editorUi.installDraftLayout === 'function')
	{
		editorUi.installDraftLayout(this, drafts);
	}
};

/**
 *
 */
var FindWindow = function(ui, x, y, w, h, withReplace)
{
	var action = ui.actions.get('findReplace');
	
	var graph = ui.editor.graph;
	var lastSearch = null;
	var lastFound = null;
	var lastSearchSuccessful = false;
	var allChecked = false;
	var lblMatch = null;
	var lblMatchPos = 0;
	var searchThread = null;
	var notFoundColor = 'light-dark(var(--error-background-color), ' +
		'var(--dark-error-background-color))';
	
	var div = document.createElement('div');
	div.style.userSelect = 'none';
	div.style.overflow = 'hidden';
	div.style.padding = '10px';
	div.style.height = '100%';
	
	var txtWidth = withReplace? '260px' : '200px';
	var searchInput = document.createElement('input');
	searchInput.setAttribute('placeholder', mxResources.get('find'));
	searchInput.setAttribute('type', 'text');
	searchInput.style.marginTop = '4px';
	searchInput.style.marginBottom = '6px';
	searchInput.style.width = txtWidth;
	searchInput.style.fontSize = '12px';
	searchInput.style.borderRadius = '4px';
	searchInput.style.padding = '6px';
	div.appendChild(searchInput);
	mxUtils.br(div);

	var replaceInput;
	
	if (withReplace)
	{
		replaceInput = document.createElement('input');
		replaceInput.setAttribute('placeholder', mxResources.get('replaceWith'));
		replaceInput.setAttribute('type', 'text');
		replaceInput.style.marginTop = '4px';
		replaceInput.style.marginBottom = '6px';
		replaceInput.style.width = txtWidth;
		replaceInput.style.fontSize = '12px';
		replaceInput.style.borderRadius = '4px';
		replaceInput.style.padding = '6px';
		div.appendChild(replaceInput);
		mxUtils.br(div);
		
		mxEvent.addListener(replaceInput, 'input', updateReplBtns);
	}
	
	var regexInput = document.createElement('input');
	regexInput.setAttribute('id', 'geFindWinRegExChck');
	regexInput.setAttribute('type', 'checkbox');
	regexInput.style.marginRight = '4px';
	div.appendChild(regexInput);
	
	var regexLabel = document.createElement('label');
	regexLabel.setAttribute('for', 'geFindWinRegExChck');
	div.appendChild(regexLabel);
	mxUtils.write(regexLabel, mxResources.get('regularExpression'));
	div.appendChild(regexLabel);
	
    var help = ui.menus.createHelpLink('https://www.drawio.com/doc/faq/find-shapes');
    help.style.position = 'relative';
    help.style.marginLeft = '6px';
    div.appendChild(help);
    
	mxUtils.br(div);

	// Shows the position of the current match and the number of matches
	var countLabel = document.createElement('span');
	countLabel.style.float = 'right';
	countLabel.style.marginTop = '2px';
	countLabel.style.fontSize = '12px';
	countLabel.style.opacity = '0.7';
	div.appendChild(countLabel);

    var allPagesInput = document.createElement('input');
    allPagesInput.setAttribute('id', 'geFindWinAllPagesChck');
    allPagesInput.setAttribute('type', 'checkbox');
    allPagesInput.style.marginRight = '4px';
	div.appendChild(allPagesInput);
	
	var allPagesLabel = document.createElement('label');
	allPagesLabel.setAttribute('for', 'geFindWinAllPagesChck');
	div.appendChild(allPagesLabel);
	mxUtils.write(allPagesLabel, mxResources.get('allPages'));
	div.appendChild(allPagesLabel);
    
	var tmp = document.createElement('div');
	
	//Caches the text of HTML labels so that unchanged labels are not
	//sanitized and parsed again for each search while typing
	var htmlLabelText = new Map();

	//Returns the lowercase label text of the given state with control
	//characters and whitespace collapsed to single spaces
	function getSearchLabel(state)
	{
		var label = graph.getLabel(state.cell);

		if (state.style != null && state.style['html'] == '1')
		{
			var text = htmlLabelText.get(label);

			if (text == null)
			{
				tmp.innerHTML = graph.sanitizeHtml(label);
				text = mxUtils.extractTextWithWhitespace([tmp]);
				htmlLabelText.set(label, text);
			}

			label = text;
		}

		return mxUtils.trim(label.replace(/[\x00-\x1F\x7F-\x9F]|\s+/g, ' ')).toLowerCase();
	};

	function testMeta(re, cell, search)
	{
		//Plain search matches the full ID only since short search terms
		//would otherwise match most generated IDs
		if (cell.id != null)
		{
			var id = String(cell.id).toLowerCase();

			if ((re == null && id == search) || (re != null && re.test(id)))
			{
				return true;
			}
		}

		if (typeof cell.value === 'object' && cell.value.attributes != null)
		{
			var attrs = cell.value.attributes;
			
			for (var i = 0; i < attrs.length; i++)
			{
				if (attrs[i].nodeName != 'label' && !Graph.isDataSourceBaseAttribute(attrs[i].nodeName))
				{
					var value = mxUtils.trim(attrs[i].nodeValue.replace(/[\x00-\x1F\x7F-\x9F]|\s+/g, ' ')).toLowerCase();
					
					if ((re == null && value.indexOf(search) >= 0) ||
						(re != null && re.test(value)))
					{
						return true;
					}
				}
			}
		}
		
		return false;
	};

	//Returns the collapsed ancestors of the given cell (an empty array if it
	//is not inside a collapsed container) or null if the cell or one of its
	//ancestors is invisible
	// True if the given cell or one of its ancestors is hidden
	function isHidden(cell)
	{
		var model = graph.model;

		while (cell != null && model.getParent(cell) != null)
		{
			if (!graph.isCellVisible(cell))
			{
				return true;
			}

			cell = model.getParent(cell);
		}

		return false;
	};

	function getCollapsedAncestors(cell)
	{
		var model = graph.model;
		var result = [];

		// Edges with a hidden terminal are not rendered either
		if (!graph.isCellVisible(cell) || (model.isEdge(cell) &&
			(isHidden(model.getTerminal(cell, true)) ||
			isHidden(model.getTerminal(cell, false)))))
		{
			return null;
		}

		var parent = model.getParent(cell);

		while (parent != null && model.getParent(parent) != null)
		{
			if (!graph.isCellVisible(parent))
			{
				return null;
			}
			else if (graph.isCellCollapsed(parent))
			{
				result.push(parent);
			}

			parent = model.getParent(parent);
		}

		return result;
	};

	function updateReplBtns()
	{
		var enabled = graph.isEnabled();

		if (enabled && lastSearchSuccessful)
		{
			replaceFindBtn.removeAttribute('disabled');
			replaceBtn.removeAttribute('disabled');
		}
		else
		{
			replaceFindBtn.setAttribute('disabled', 'disabled');
			replaceBtn.setAttribute('disabled', 'disabled');
		}
		
		if (enabled && searchInput.value)
		{
			replaceAllBtn.removeAttribute('disabled');
		}
		else
		{
			replaceAllBtn.setAttribute('disabled', 'disabled');
		}
	}
				
	function search(internalCall, trySameCell, stayOnPage, backwards)
	{
		//Supersedes a pending search while typing
		window.clearTimeout(searchThread);
		replAllNotif.innerText = '';
		var cells = graph.model.getDescendants(graph.model.getRoot());

		if (backwards)
		{
			cells.reverse();
		}

		var searchStr = searchInput.value.toLowerCase();
		var re = (regexInput.checked) ? new RegExp(searchStr) : null;
		var firstMatch = null;
		lblMatch = null;
		
		if (lastSearch != searchStr)
		{
			lastSearch = searchStr;
			lastFound = null;
			allChecked = false;
		}

		var active = lastFound == null;
		
		if (searchStr.length > 0)
		{
			if (allChecked)
			{
				allChecked = false;
				
				//Find current page index
				var currentPageIndex;
				
				for (var i = 0; i < ui.pages.length; i++)
				{
					if (ui.currentPage == ui.pages[i])
					{
						currentPageIndex = i;
						break;
					}
				}
				
				var step = (backwards) ? ui.pages.length - 1 : 1;
				var nextPageIndex = (currentPageIndex + step) % ui.pages.length, nextPage;
				lastFound = null;

				//Other pages are searched in a single offscreen graph with model
				//events disabled so that the pages are not rendered (the cells
				//have no state and use a temporary state below)
				graph = ui.createTemporaryGraph(graph.getStylesheet());
				graph.model.setEventsEnabled(false);

				try
				{
					do
					{
						allChecked = false;
						nextPage = ui.pages[nextPageIndex];
						ui.updatePageRoot(nextPage);
						graph.model.setRoot(nextPage.root);
						nextPageIndex = (nextPageIndex + step) % ui.pages.length;
					}
					while(!search(true, trySameCell, stayOnPage, backwards) && nextPageIndex != currentPageIndex);
				}
				finally
				{
					// Removes the document listeners of the offscreen graph
					graph.destroy();
					graph = ui.editor.graph;
				}

				if (lastFound)
				{
					lastFound = null;
					
					if (!stayOnPage)
					{
						ui.selectPage(nextPage);
					}
					else
					{
						ui.editor.graph.model.execute(new SelectPage(ui, nextPage));

						//Creates the states of the new page which are otherwise only
						//created at the end of the open update of Replace All
						ui.editor.graph.view.validate();
					}
				}
				
				allChecked = false;
				
				return search(true, trySameCell, stayOnPage, backwards);
			}
			
			var i;
			
			for (i = 0; i < cells.length; i++)
			{
				var state = graph.view.getState(cells[i]);

				//Cells on other pages and inside collapsed containers have
				//no state so a temporary state is used to check their label
				//(only if the containers can be expanded to reveal the match)
				if (state == null && (graph.model.isVertex(cells[i]) ||
					graph.model.isEdge(cells[i])))
				{
					var collapsed = getCollapsedAncestors(cells[i]);

					if (collapsed != null && ((collapsed.length > 0) ?
						ui.editor.graph.isEnabled() : graph != ui.editor.graph))
					{
						state = {cell: cells[i], style: graph.getCellStyle(cells[i])};
					}
				}

				var isLastFound = state != null && lastFound != null &&
					state.cell == lastFound.cell;

				//Try the same cell with replace to find other occurances
				if (trySameCell)
				{
					active = active || isLastFound;
				}
							
				if (state != null && state.cell.value != null && (active || firstMatch == null) &&
					(graph.model.isVertex(state.cell) || graph.model.isEdge(state.cell)))
				{
					var label = getSearchLabel(state);
					var lblPosShift = 0;
					
					//Continues in the label of the last match after a replace
					//without matching its data and ID again
					var sameCell = trySameCell && withReplace && isLastFound;

					if (sameCell)
					{
						label = label.substr(lblMatchPos);
						lblPosShift = lblMatchPos;
					}
					
					var checkMeta = !sameCell && (replaceInput == null || replaceInput.value == '');
					
					if ((re == null && ((label.indexOf(searchStr) >= 0) ||
						(checkMeta && testMeta(re, state.cell, searchStr)))) ||
						(re != null && (re.test(label) || (checkMeta &&
						testMeta(re, state.cell, searchStr)))))
					{
						if (withReplace)
						{
							if (re != null)
							{
								var result = label.match(re);

								if (result != null && result.length > 0)
								{
									lblMatch = result[0].toLowerCase();
									lblMatchPos = lblPosShift + result.index + lblMatch.length;
								}
							}
							else
							{
								lblMatch = searchStr;
								lblMatchPos = lblPosShift + label.indexOf(searchStr) + lblMatch.length;
							} 	
						}
						
						if (active)
						{
							firstMatch = state;
						
							break;
						}
						else if (firstMatch == null)
						{
							firstMatch = state;
						}
					}
				}
	
				active = active || isLastFound;
			}
		}
					
		if (firstMatch != null)
		{
			if (i == cells.length && allPagesInput.checked)
			{
				lastFound = null;
				allChecked = true;
				return search(true, trySameCell, stayOnPage, backwards);
			}
			
			lastFound = firstMatch;

			//Expands collapsed containers to reveal the match
			if (graph.view.getState(lastFound.cell) == null)
			{
				var collapsed = getCollapsedAncestors(lastFound.cell);

				if (collapsed != null && !stayOnPage && graph.isEnabled())
				{
					graph.foldCells(false, false, collapsed);
					lastFound = graph.view.getState(lastFound.cell) || lastFound;
				}
			}

			var c = graph.container;

			//Centers the match unless it is already fully visible, so it
			//does not end up flush against the viewport edge where it is
			//easily missed
			if (lastFound.width == null)
			{
				// Match is still hidden in a collapsed container
			}
			else if (c == null || lastFound.x < c.scrollLeft ||
				lastFound.y < c.scrollTop ||
				lastFound.x + lastFound.width > c.scrollLeft + c.clientWidth ||
				lastFound.y + lastFound.height > c.scrollTop + c.clientHeight)
			{
				graph.scrollCellToVisible(lastFound.cell, true);
			}
			
			if (graph.isEnabled() && !graph.isCellLocked(lastFound.cell))
			{
				if (!stayOnPage &&
					(graph.getSelectionCell() != lastFound.cell ||
					graph.getSelectionCount() != 1))
				{
					graph.setSelectionCell(lastFound.cell);
				}
			}
			else
			{
				graph.highlightCell(lastFound.cell);
			}
		}
		//Check other pages
		else if (!internalCall && allPagesInput.checked)
		{
			allChecked = true;
			return search(true, trySameCell, stayOnPage, backwards);
		}
		else if (graph.isEnabled() && !stayOnPage)
		{
			graph.clearSelection();
		}
		
		lastSearchSuccessful = firstMatch != null;
		
		if (withReplace && !internalCall)
		{
			updateReplBtns();
		}
		
		return searchStr.length == 0 || firstMatch != null;
	};

	//Returns true if the given cell is counted as a match in the given graph
	//using the same conditions as search
	function isMatch(cell, re, searchStr)
	{
		var model = graph.model;
		var state = graph.view.getState(cell);

		if (state == null && (model.isVertex(cell) || model.isEdge(cell)))
		{
			var collapsed = getCollapsedAncestors(cell);

			if (collapsed != null && ((collapsed.length > 0) ?
				ui.editor.graph.isEnabled() : graph != ui.editor.graph))
			{
				state = {cell: cell, style: graph.getCellStyle(cell)};
			}
		}

		if (state != null && cell.value != null &&
			(model.isVertex(cell) || model.isEdge(cell)))
		{
			var label = getSearchLabel(state);
			var checkMeta = replaceInput == null || replaceInput.value == '';

			return (re == null) ? (label.indexOf(searchStr) >= 0 ||
				(checkMeta && testMeta(re, cell, searchStr))) :
				(re.test(label) || (checkMeta && testMeta(re, cell, searchStr)));
		}

		return false;
	};

	//Updates the label with the position of the current match and the
	//number of matches in the current page or in all pages
	function updateCount()
	{
		var searchStr = searchInput.value.toLowerCase();
		var text = '';

		try
		{
			if (searchStr.length > 0)
			{
				var re = (regexInput.checked) ? new RegExp(searchStr) : null;
				var pages = (allPagesInput.checked && ui.pages != null &&
					ui.pages.length > 1) ? ui.pages : [ui.currentPage];
				var current = 0;
				var total = 0;

				for (var i = 0; i < pages.length; i++)
				{
					var temp = null;

					//Other pages are counted in an offscreen graph as in search
					if (pages[i] != null && pages[i] != ui.currentPage)
					{
						temp = ui.createTemporaryGraph(graph.getStylesheet());
						temp.model.setEventsEnabled(false);
						ui.updatePageRoot(pages[i]);
						temp.model.setRoot(pages[i].root);
						graph = temp;
					}

					try
					{
						var cells = graph.model.getDescendants(graph.model.getRoot());

						for (var j = 0; j < cells.length; j++)
						{
							if (isMatch(cells[j], re, searchStr))
							{
								total++;

								if (temp == null && lastFound != null &&
									lastFound.cell == cells[j])
								{
									current = total;
								}
							}
						}
					}
					finally
					{
						if (temp != null)
						{
							temp.destroy();
							graph = ui.editor.graph;
						}
					}
				}

				if (total > 0)
				{
					text = ((current > 0) ? current : '-') + '/' + total;
				}
			}
		}
		catch (e)
		{
			// Ignores invalid regular expressions
		}

		countLabel.innerText = text;
	};

	function find(backwards, showError)
	{
		try
		{
			searchInput.style.backgroundColor = search(false, false,
				false, backwards) ? '' : notFoundColor;
		}
		catch (e)
		{
			if (showError)
			{
				ui.handleError(e);
			}
			else
			{
				searchInput.style.backgroundColor = notFoundColor;
			}
		}

		updateCount();
	};

	mxUtils.br(div);
	
	var btnsCont = document.createElement('div');
	btnsCont.style.left = '0px';
	btnsCont.style.right = '0px';
	btnsCont.style.marginTop = '6px';
	btnsCont.style.padding = '0 6px 0 6px';
	div.appendChild(btnsCont);

	var resetBtn = mxUtils.button(mxResources.get('reset'), function()
	{
		window.clearTimeout(searchThread);
		replAllNotif.innerText = '';
		searchInput.value = '';
		searchInput.style.backgroundColor = '';
		
		if (withReplace)
		{
			replaceInput.value = '';
			updateReplBtns();
		}
		
		lastFound = null;
		lastSearch = null;
		allChecked = false;
		countLabel.innerText = '';
		searchInput.focus();
	});
	
	resetBtn.setAttribute('title', mxResources.get('reset'));
	resetBtn.style.float = 'none';
	resetBtn.style.width = '120px';
	resetBtn.style.marginTop = '6px';
	resetBtn.style.marginLeft = '8px';
	resetBtn.style.overflow = 'hidden';
	resetBtn.style.textOverflow = 'ellipsis';
	resetBtn.className = 'geBtn';
	
	if (!withReplace)
	{
		btnsCont.appendChild(resetBtn);		
	}

	var btn = mxUtils.button(mxResources.get('find'), function()
	{
		find(false, true);
	});
	
	// TODO: Reset state after selection change
	btn.setAttribute('title', mxResources.get('find') + ' (Enter)');
	btn.style.float = 'none';
	btn.style.width = '120px';
	btn.style.marginTop = '6px';
	btn.style.marginLeft = '8px';
	btn.style.overflow = 'hidden';
	btn.style.textOverflow = 'ellipsis';
	btn.className = 'geBtn gePrimaryBtn';

	if (!withReplace)
	{
		var prevBtn = mxUtils.button('', function()
		{
			find(true, true);
		});

		prevBtn.setAttribute('title', mxResources.get('find') + ' (Shift+Enter)');
		prevBtn.className = 'geBtn';
		prevBtn.style.minWidth = '0';
		prevBtn.style.width = '30px';
		prevBtn.style.padding = '0';
		prevBtn.style.marginTop = '6px';

		var prevImg = document.createElement('img');
		prevImg.setAttribute('src', Editor.arrowUpImage);
		prevImg.className = 'geAdaptiveAsset';
		prevImg.style.width = '18px';
		prevBtn.appendChild(prevImg);
		btnsCont.appendChild(prevBtn);
	}
	
	btnsCont.appendChild(btn);

	var replAllNotif = document.createElement('div');
	replAllNotif.style.marginTop = '10px';
	
	if (!withReplace)
	{
		btnsCont.style.display = 'flex';
		btnsCont.style.alignItems = 'center';
		resetBtn.style.width = '';	
		btn.style.width = '';
	}
	else
	{
		btnsCont.style.textAlign = 'center';

		function replaceInLabel(str, substr, newSubstr, startIndex, style)
		{
			if (style == null || style['html'] != '1')
			{
				var replStart = str.toLowerCase().indexOf(substr, startIndex);
				return replStart < 0? str : str.substr(0, replStart) + newSubstr + str.substr(replStart + substr.length);
			}
			
			var origStr = str;
			substr = mxUtils.htmlEntities(substr, false, false, false);
			var tagPos = [];
			
			//Original position (startIndex) counts for \n which is removed when tags are removed, so handle <br> separately
			// The same for block level elements which are replaced by \n
			str = str.replace(/<br>/ig, '\n').replace(/(\s|\S)(<(BLOCKQUOTE|DIV|H1|H2|H3|H4|H5|H6|OL|P|PRE|TABLE|UL)[^>]*>)/ig, '$1\n$2');

			//Positions of the tags only since a < in the text (eg. in the value
			//of a placeholder) or in an attribute does not start a tag
			var tags = [], tagRe = /<[^>]*>/g, tag;

			while ((tag = tagRe.exec(str)) != null)
			{
				tagPos.push(tag.index);
				tags.push(tag[0]);
			}

			str = str.replace(/<[^>]*>/g, '');
			var lStr = str.toLowerCase();
			var replStart = lStr.indexOf(substr, startIndex);
			
			if (replStart < 0)
			{
				return origStr;	
			}
			
			var replEnd = replStart + substr.length;
			var newSubstr = mxUtils.htmlEntities(newSubstr);
			
			//Tags within the replaced text is added before it
			var newStr = str.substr(0, replStart) + newSubstr + str.substr(replEnd);
			var tagDiff = 0;
			
			for (var i = 0; i < tagPos.length; i++)
			{
				if (tagPos[i] - tagDiff < replStart)
				{
					newStr = newStr.substr(0, tagPos[i]) + tags[i] + newStr.substr(tagPos[i]);
				}
				else if (tagPos[i] - tagDiff < replEnd)
				{
					var inPos = replStart + tagDiff;
					newStr = newStr.substr(0, inPos) + tags[i] + newStr.substr(inPos);
				}
				else
				{
					var inPos = tagPos[i] + (newSubstr.length - substr.length);
					newStr = newStr.substr(0, inPos) + tags[i] + newStr.substr(inPos);
				}
				
				tagDiff += tags[i].length;
			}
			
			return newStr.replace(/\n(<(BLOCKQUOTE|DIV|H1|H2|H3|H4|H5|H6|OL|P|PRE|TABLE|UL)[^>]*>)/ig, '$1').replace(/\n/g, '<br>');
		};
		
		//Returns the cell and the name of the attribute that the placeholder
		//with the given name shows in the label of the given cell as in
		//Graph.replacePlaceholders, or null if it shows no attribute (eg.
		//%id%, %width%, %date{...}%, the page number or the file name)
		function getPlaceholderAttribute(cell, name)
		{
			var model = graph.model;

			if (name == 'id' || name.indexOf('{') >= 0 || name.substring(0, 6) == 'length' ||
				(model.isVertex(cell) && (name.substring(0, 5) == 'width' ||
				name.substring(0, 6) == 'height')))
			{
				return null;
			}

			var current = cell;

			while (current != null)
			{
				if (current.value != null && typeof(current.value) == 'object')
				{
					if (Graph.translateDiagram && Graph.diagramLanguage != null &&
						current.getAttribute(name + '_' + Graph.diagramLanguage) != null)
					{
						return {cell: current, name: name + '_' + Graph.diagramLanguage};
					}
					else if (current.hasAttribute(name))
					{
						return {cell: current, name: name};
					}
				}

				current = model.getParent(current);
			}

			return null;
		};

		//Returns the parts of the shown label of the given cell with the given
		//label template as in Graph.getLabel: the text of the template and the
		//value of each placeholder with its attribute. If html is true then
		//values from data sources are text, which is HTML-escaped as in
		//getLabel, and value is the value of such a part.
		function getPlaceholderParts(cell, template, html)
		{
			var re = new RegExp(graph.placeholderPattern.source, 'g');
			var parts = [];
			var last = 0;
			var match;

			while ((match = re.exec(template)) != null)
			{
				var val = match[0];

				if (val != '%label%' && val != '%tooltip%')
				{
					parts.push({text: template.substring(last, match.index)});

					//Escaped placeholders (%%name%) are shown as text without
					//the first % but are not replaced like values
					if (match.index > last && template.charAt(match.index - 1) == '%')
					{
						parts.push({text: val.substring(1), placeholder: val});
					}
					else
					{
						var attr = getPlaceholderAttribute(cell, val.substring(1, val.length - 1));

						parts.push({text: graph.replacePlaceholders(cell, val, null, null, html),
							placeholder: val, attr: attr, value: (html && attr != null &&
							graph.isDataSourceValue(attr.cell, attr.name)) ?
							graph.replacePlaceholders(cell, val) : null});
					}

					last = match.index + val.length;
				}
			}

			parts.push({text: template.substring(last)});

			return parts;
		};

		//Replaces the current match in the shown label of the given cell with
		//placeholders where the text is stored: in the label template for text
		//of the template and in the attribute that a placeholder shows for text
		//of its value (like cells with a placeholder attribute). Matches in
		//other values (eg. %id% or %date{...}%) or across the start or end of
		//a value are not replaced since the label would lose its placeholders.
		function replacePlaceholderMatch(cell, lbl, startIndex, style)
		{
			var html = graph.isHtmlLabelShown(cell);
			var parts = getPlaceholderParts(cell, graph.convertValueToString(cell), html);
			var texts = parts.map(function(part) { return part.text; });
			var index = -1;
			var text = null;

			//Hidden labels are empty here and dates may have changed
			if (texts.join('') != lbl)
			{
				return;
			}

			if (style == null || style['html'] != '1')
			{
				var replStart = lbl.toLowerCase().indexOf(lblMatch, startIndex);
				var replEnd = replStart + lblMatch.length;

				for (var i = 0, start = 0; i < texts.length && replStart >= 0; i++)
				{
					var end = start + texts[i].length;

					if (replStart >= start && replEnd <= end)
					{
						index = i;
						text = texts[i].substring(0, replStart - start) +
							((parts[i].value != null) ? mxUtils.htmlEntities(replaceInput.value) :
							replaceInput.value) + texts[i].substring(replEnd - start);

						break;
					}

					start = end;
				}
			}
			else
			{
				//Separates the parts with tags, which keep their position in the
				//text, and compares the parts with the parts after replacing an
				//empty match, which normalizes the line breaks in the same way,
				//so that the part with the match is the only one that differs.
				//A match across the end of a part moves the tag before the new
				//text and changes two parts.
				var sep = '<\uE000>';

				//Quotes in values from data sources are raw like in HTML that
				//users typed, as replaceInLabel escapes the search text without
				//quotes
				var marked = parts.map(function(part, i)
				{
					return (part.value != null) ? mxUtils.htmlEntities(
						part.value, false, false) : texts[i];
				}).join(sep);
				var value = replaceInLabel(marked, lblMatch, replaceInput.value, startIndex, style);
				var before = replaceInLabel(marked, '', '', 0, style).split(sep);
				var after = value.split(sep);
				var changed = [];

				if (value != marked && before.length == texts.length && after.length == texts.length)
				{
					for (var i = 0; i < after.length; i++)
					{
						if (after[i] != before[i])
						{
							changed.push(i);
						}
					}
				}

				if (changed.length == 1)
				{
					index = changed[0];
					text = after[index];
				}
			}

			if (index >= 0 && parts[index].placeholder == null)
			{
				//Writes the new text into the template if the label then shows
				//the new text, which is not the case if the replacement adds a
				//placeholder or the text before a placeholder ends with %
				var tmp = texts.slice();
				tmp[index] = text;

				var template = parts.map(function(part, i)
				{
					return (i == index) ? text : ((part.placeholder != null) ?
						part.placeholder : part.text);
				}).join('');

				if (graph.replacePlaceholders(cell, template, null, null, html) == tmp.join(''))
				{
					graph.cellLabelChanged(cell, template);
				}
			}
			else if (index >= 0 && parts[index].attr != null)
			{
				var attr = parts[index].attr;
				var stored = parts[index].text;

				//Values from data sources are text, so the new value is the text
				//of the escaped part, whose only tags are the line breaks of
				//replaceInLabel (decodeHtml creates no elements)
				if (parts[index].value != null)
				{
					stored = parts[index].value;
					text = mxUtils.decodeHtml(text.replace(/<br>/g, '\n'));
				}

				if (attr.cell.getAttribute(attr.name) == stored)
				{
					graph.setAttributeForCell(attr.cell, attr.name,
						Graph.zapGremlins(text));
				}
			}
		};

		//Replaces the current match in the label of the given cell. Changes
		//only the label like an in-place edit so that the data, link and
		//tooltip of cells with an XML value are kept.
		function replaceMatch(cell)
		{
			//Regular expressions that match only the data have no match
			if (lblMatch != null)
			{
				var lbl = graph.getLabel(cell);
				var startIndex = lblMatchPos - lblMatch.length;
				var style = graph.getCurrentCellStyle(cell);

				//Cells with a placeholder attribute show and change an attribute
				//of an ancestor in cellLabelChanged below
				if (graph.isReplacePlaceholders(cell) && cell.getAttribute('placeholder') == null)
				{
					replacePlaceholderMatch(cell, lbl, startIndex, style);
				}
				else
				{
					var value = replaceInLabel(lbl, lblMatch, replaceInput.value,
						startIndex, style);

					//Matches in the data or ID leave the label unchanged, which
					//is not written back since hidden labels are empty here
					if (value != lbl)
					{
						graph.cellLabelChanged(cell, value);
					}
				}
			}
		};

		var replaceFindBtn = mxUtils.button(mxResources.get('replFind'), function()
		{
			try
			{
				if (graph.isEnabled() && lblMatch != null && lastFound != null)
				{
					var cell = lastFound.cell;
					
					if (graph.isCellEditable(cell))
					{
						replaceMatch(cell);
					}
					
					searchInput.style.backgroundColor = search(false, true) ? '' : notFoundColor;
					updateCount();
				}
			}
			catch (e)
			{
				ui.handleError(e);
			}
		});
		
		replaceFindBtn.setAttribute('title', mxResources.get('replFind'));
		replaceFindBtn.style.float = 'none';
		replaceFindBtn.style.width = '120px';
		replaceFindBtn.style.marginTop = '6px';
		replaceFindBtn.style.marginLeft = '8px';
		replaceFindBtn.style.overflow = 'hidden';
		replaceFindBtn.style.textOverflow = 'ellipsis';
		replaceFindBtn.className = 'geBtn gePrimaryBtn';
		replaceFindBtn.setAttribute('disabled', 'disabled');
		
		btnsCont.appendChild(replaceFindBtn);
		mxUtils.br(btnsCont);
		
		var replaceBtn = mxUtils.button(mxResources.get('replace'), function()
		{
			try
			{
				if (graph.isEnabled() && lblMatch != null && lastFound != null)
				{
					replaceMatch(lastFound.cell);
					replaceFindBtn.setAttribute('disabled', 'disabled');
					replaceBtn.setAttribute('disabled', 'disabled');
				}
			}
			catch (e)
			{
				ui.handleError(e);	
			}
		});
		
		replaceBtn.setAttribute('title', mxResources.get('replace'));
		replaceBtn.style.float = 'none';
		replaceBtn.style.width = '120px';
		replaceBtn.style.marginTop = '6px';
		replaceBtn.style.marginLeft = '8px';
		replaceBtn.style.overflow = 'hidden';
		replaceBtn.style.textOverflow = 'ellipsis';
		replaceBtn.className = 'geBtn gePrimaryBtn';
		replaceBtn.setAttribute('disabled', 'disabled');
		
		btnsCont.appendChild(replaceBtn);
		
		var replaceAllBtn = mxUtils.button(mxResources.get('replaceAll'), function()
		{
			// The button can be stale, eg. after a change of the file or a patch that locks it
			if (!graph.isEnabled())
			{
				updateReplBtns();

				return;
			}

			replAllNotif.innerText = '';
			
			lastSearch = null; // Reset last search to check all matches
			var currentPage = ui.currentPage;
			var cells = ui.editor.graph.getSelectionCells();
			ui.editor.graph.rendering = false;
			
			graph.getModel().beginUpdate();
			try
			{
				var safeguard = 0;

				//Uses the cells as keys since IDs are only unique in a page
				var seen = new Map();

				while (search(false, true, true) && safeguard < 100)
				{
					var cell = lastFound.cell;

					if (seen.has(cell) && seen.get(cell) >= lblMatchPos)
					{
						break;
					}

					seen.set(cell, lblMatchPos);
					
					if (graph.isCellEditable(cell))
					{
						replaceMatch(cell);
						safeguard++;
					}
				}
				
				if (currentPage != ui.currentPage)
				{
					ui.editor.graph.model.execute(new SelectPage(ui, currentPage));
				}
				
				mxUtils.write(replAllNotif, mxResources.get('matchesRepl', [safeguard]));
				countLabel.innerText = '';
			}
			catch (e)
			{
				ui.handleError(e);
			}
			finally
			{
				graph.getModel().endUpdate();
				ui.editor.graph.setSelectionCells(cells);
				ui.editor.graph.rendering = true;
			}
		});
		
		replaceAllBtn.setAttribute('title', mxResources.get('replaceAll'));
		replaceAllBtn.style.float = 'none';
		replaceAllBtn.style.width = '120px';
		replaceAllBtn.style.marginTop = '6px';
		replaceAllBtn.style.marginLeft = '8px';
		replaceAllBtn.style.overflow = 'hidden';
		replaceAllBtn.style.textOverflow = 'ellipsis';
		replaceAllBtn.className = 'geBtn gePrimaryBtn';
		replaceAllBtn.setAttribute('disabled', 'disabled');
		
		btnsCont.appendChild(replaceAllBtn);
		mxUtils.br(btnsCont);
		btnsCont.appendChild(resetBtn);		

		var closeBtn = mxUtils.button(mxResources.get('close'), mxUtils.bind(this, function()
		{
			this.window.setVisible(false);
		}));
		
		closeBtn.setAttribute('title', mxResources.get('close'));
		closeBtn.style.float = 'none';
		closeBtn.style.width = '120px';
		closeBtn.style.marginTop = '6px';
		closeBtn.style.marginLeft = '8px';
		closeBtn.style.overflow = 'hidden';
		closeBtn.style.textOverflow = 'ellipsis';
		closeBtn.className = 'geBtn';
		
		btnsCont.appendChild(closeBtn);
		mxUtils.br(btnsCont);
		btnsCont.appendChild(replAllNotif);
	}
	
	mxEvent.addListener(searchInput, 'keyup', function(evt)
	{
		// Ctrl or Cmd keys
		if (evt.keyCode == 91 || evt.keyCode == 93 || evt.keyCode == 17)
		{
			// Workaround for lost focus on show
			mxEvent.consume(evt);
		}
		else if (evt.keyCode == 27)
		{
			// Escape closes window
			action.funct();
		}
		else
		{
			window.clearTimeout(searchThread);

			//Searches after a delay while typing since searching all pages
			//can take a while (Enter searches immediately)
			if (lastSearch != searchInput.value.toLowerCase() || evt.keyCode == 13)
			{
				//Shift+Enter finds the previous match
				var backwards = evt.keyCode == 13 && mxEvent.isShiftDown(evt);

				searchThread = window.setTimeout(function()
				{
					find(backwards);
				}, (evt.keyCode == 13) ? 0 : 250);
			}
		}
	});

	// Ctrl+F closes window
	mxEvent.addListener(div, 'keydown', function(evt)
	{
		if (evt.keyCode == 70 && ui.keyHandler.isControlDown(evt) && !mxEvent.isShiftDown(evt))
		{
			action.funct();
			mxEvent.consume(evt);
		}
	});

	this.window = new mxWindow(mxResources.get('find') + ((withReplace) ?
		'/' + mxResources.get('replace') : ''),
		div, x, y, w, h, true, true);
	this.window.destroyOnClose = false;
	this.window.setMaximizable(false);
	this.window.setResizable(false);
	this.window.setClosable(true);
	
	this.window.addListener('show', mxUtils.bind(this, function()
	{
		this.window.fit();
		
		if (this.window.isVisible())
		{
			searchInput.focus();
			
			if (mxClient.IS_GC || mxClient.IS_FF)
			{
				searchInput.select();
			}
			else
			{
				document.execCommand('selectAll', false, null);
			}
			
			if (ui.pages != null && ui.pages.length > 1)
			{
				allPagesInput.removeAttribute('disabled');
			}
			else
			{
				allPagesInput.checked = false;
				allPagesInput.setAttribute('disabled', 'disabled');
			}
		}
		else
		{
			graph.container.focus();
		}
	}));

	this.window.addListener('hide', function()
	{
		window.clearTimeout(searchThread);
		htmlLabelText.clear();
	});
	
	if (withReplace)
	{
		ui.addListener('lockedChanged', updateReplBtns);
	}

	ui.installResizeHandler(this, false, function()
	{
		ui.removeListener(updateReplBtns);
	});

	this.doSearch = function(searchTerms)
	{
		searchInput.focus();
		searchInput.value = searchTerms;
		btn.click();
	};

	// Finds the next or previous match as the buttons do (the window of
	// Find and replace has no button for the previous match)
	this.findNext = function(backwards)
	{
		find(backwards, true);
	};
};

/**
 * 
 */
var FreehandWindow = function(editorUi, x, y, w, h, withBrush)
{
	var graph = editorUi.editor.graph;

	var div = document.createElement('div');
	div.style.textAlign = 'center';
	div.style.userSelect = 'none';
	div.style.overflow = 'hidden';
	div.style.height = '100%';
	
	// Mode dropdown on the left and the settings and color buttons on the
	// right, centered vertically on the same row
	var row = document.createElement('div');
	row.style.display = 'flex';
	row.style.alignItems = 'center';
	row.style.height = '20px';
	row.style.margin = '7px 8px 0px 10px';
	div.appendChild(row);

	// Drawing modes: the freehand tool without and with the brush (stored in
	// the freehand tool as before), the polygon tool (see PolygonTool) and
	// the tie tool (see TieTool). The polygon and tie modes are stored in the
	// editor so that they are kept if the window is created again (eg. after
	// a theme change). Without the brush, the freehand tool is used in the
	// mode it has.
	var modeSelect = document.createElement('select');
	modeSelect.style.boxSizing = 'border-box';
	modeSelect.style.minWidth = '0px';
	modeSelect.style.height = '20px';
	modeSelect.style.marginRight = '4px';
	modeSelect.style.padding = '0px 2px';
	modeSelect.style.textOverflow = 'ellipsis';

	var addMode = function(value, key)
	{
		var option = document.createElement('option');
		option.setAttribute('value', value);
		mxUtils.write(option, mxResources.get(key));
		modeSelect.appendChild(option);
	};

	addMode('freehand', 'freehand');

	if (withBrush)
	{
		addMode('brush', 'brush');
	}

	addMode('polygon', 'polygon');
	addMode('tie', 'tie');
	modeSelect.value = (editorUi.freehandTieMode) ? 'tie' :
		((editorUi.freehandPolygonMode) ? 'polygon' :
		((withBrush && graph.freehand.isPerfectFreehandMode()) ?
		'brush' : 'freehand'));
	row.appendChild(modeSelect);

	var spacer = document.createElement('div');
	spacer.style.flexGrow = '1';
	row.appendChild(spacer);

	// Selects the ties of the selected connectors or all ties in the tie mode,
	// in the place of the settings and color buttons of the other modes
	var selectTies = document.createElement('img');
	selectTies.setAttribute('title', mxResources.get('selectAll'));
	selectTies.setAttribute('alt', mxResources.get('selectAll'));
	selectTies.className = 'geAdaptiveAsset';

	// The padding makes the button a 24 px target and the margin keeps the row (WCAG 2.5.8)
	selectTies.style.margin = '-4px -4px -4px 0px';
	selectTies.style.padding = '4px';
	selectTies.style.width = '16px';
	selectTies.style.height = '16px';
	selectTies.style.flexShrink = '0';
	selectTies.style.cursor = 'pointer';
	selectTies.style.display = 'none';
	selectTies.src = Editor.selectImage;

	mxEvent.addListener(selectTies, 'click', mxUtils.bind(this, function(evt)
	{
		var cells = graph.getSelectionCells();

		if (this.isDrawing())
		{
			this.stopDrawing();
		}

		graph.setSelectionCells(graph.getTies(cells));
		mxEvent.consume(evt);
	}));

	row.appendChild(selectTies);

	if (withBrush)
	{
		var tempDiv = document.createElement('tempDiv');
		tempDiv.style.display = 'block';
		tempDiv.style.width = '100%';
		tempDiv.style.height = '100%';
		tempDiv.style.borderRadius = '2px';
		tempDiv.style.boxSizing = 'border-box';
		tempDiv.style.borderWidth = '1px';
		tempDiv.style.borderStyle = 'solid';
		tempDiv.style.backgroundColor = graph.freehand.getStrokeColor();

		function updateName()
		{
			var color = graph.freehand.getStrokeColor(true);

			if (color != null && color != mxConstants.NONE &&
				color.length > 1 && typeof color === 'string')
			{
				var name = null;

				if (color == 'default')
				{
					name = mxResources.get('useBlackAndWhite');
				}
				else
				{
					var clr = (color.charAt(0) == '#') ?
						color.substring(1).toUpperCase() : color;
					name = ColorDialog.prototype.colorNames[clr];
				}

				if (name != null)
				{
					tempDiv.setAttribute('title', name);
				}
			}
		};

		editorUi.addListener('darkModeChanged', function()
		{
			tempDiv.style.backgroundColor = graph.freehand.getStrokeColor();
		});
		
		updateName();

		var settings = document.createElement('img');
		settings.setAttribute('title', mxResources.get('settings'));
		settings.setAttribute('src', Editor.gearImage);
		settings.className = 'geButton';
		settings.style.boxSizing = 'border-box';
		settings.style.flexShrink = '0';
		settings.style.padding = '2px';
		settings.style.margin = '0px 4px 0px 0px';
		settings.style.width = '18px';
		settings.style.height = '18px';
		settings.style.opacity = '0.6';
		row.appendChild(settings);

		/**
		 * Sets the color of the strokes and updates the swatch.
		 */
		this.setStrokeColor = function(newColor)
		{
			graph.freehand.setStrokeColor(newColor);
			tempDiv.style.backgroundColor = graph.freehand.getStrokeColor();
			updateName();
		};

		var btn = mxUtils.button('', mxUtils.bind(this, function(evt)
		{
			editorUi.pickColor(graph.freehand.getStrokeColor(true), mxUtils.bind(this, function(newColor)
			{
				this.setStrokeColor(newColor);
			}), 'default');
			
			mxEvent.consume(evt);
		}));
		
		btn.style.boxSizing = 'border-box';
		btn.style.flexShrink = '0';
		btn.style.padding = '2px';
		btn.style.margin = '0px';
		btn.style.width = '28px';
		btn.style.height = '18px';
		btn.className = 'geColorBtn';
		btn.innerText = '';
		btn.appendChild(tempDiv);
		row.appendChild(btn);

		var promptSmoothing = function()
		{
			var smoothing = graph.freehand.getSmoothing();

			editorUi.prompt(mxResources.get('smoothing') + ' (1-20)', smoothing, function(newValue)
			{
				if (!isNaN(newValue) && newValue > 0 && newValue <= 20)
				{
					graph.freehand.setSmoothing(parseInt(newValue));
				}
			});
		};

		// The level of Pressure of Brush from 0 (off) to 10, the effect of
		// mxFreehand.setPressureEffect in tenths (mxSettings.getPenPressureLevel),
		// as a string, as the field of the prompt would be empty for 0
		var promptPressure = function()
		{
			editorUi.prompt(mxResources.get('pressure') + ' (0-' + mxSettings.maxPenPressureLevel + ')',
				String(mxSettings.getPenPressureLevel()), function(value)
			{
				if (!isNaN(value) && isFinite(value))
				{
					mxSettings.setPenPressureLevel(value);
					mxSettings.save();
					applyPenSettings();
				}
			});
		};

		// The gear has a menu with the smoothing, with the feature penDrawing
		// on a device with a touch screen or a pen the options of the pen, and
		// Hide on start (jgraph/drawio#5875)
		mxEvent.addListener(settings, 'click', mxUtils.bind(this, function(evt)
		{
			var offset = mxUtils.getOffset(settings);
			var pen = editorUi.isFeatureEnabled('penDrawing') && graph.freehand.isPenAvailable();

			editorUi.showPopupMenu(mxUtils.bind(this, function(menu, parent)
			{
				menu.addItem(mxResources.get('smoothing') + '...', null, promptSmoothing, parent);

				// The pressure sets the width of the brush
				if (pen && modeSelect.value == 'brush')
				{
					menu.addItem(mxResources.get('pressure') + '...', null, promptPressure, parent);
				}

				menu.addSeparator(parent);

				var addOption = mxUtils.bind(this, function(key, isOn, setOn)
				{
					var item = menu.addItem(mxResources.get(key), null, mxUtils.bind(this, function()
					{
						setOn(!isOn());
						mxSettings.save();
						applyPenSettings();
					}), parent);

					if (isOn())
					{
						menu.addCheckmark(item, Editor.checkmarkImage);
					}

					return item;
				});

				if (pen)
				{
					// Pen only with the help icon of the menus, which opens
					// its help and leaves the option as it is
					var penOnly = addOption('penOnly', mxSettings.isPenOnly, mxSettings.setPenOnly);
					editorUi.menus.addLinkToItem(penOnly, FreehandWindow.penOnlyHelpLink);
					var help = (penOnly != null) ? penOnly.querySelector('.geHelpIcon') : null;

					if (help != null)
					{
						help.setAttribute('aria-label', mxResources.get('help') + ': ' + mxResources.get('penOnly'));
					}

					menu.addSeparator(parent);
				}

				addOption('hideOnStart', mxSettings.isFreehandHiddenOnStart,
					mxSettings.setFreehandHiddenOnStart);
			}), offset.x, offset.y + settings.offsetHeight + 4, evt);
		}));

		var brushSize = document.createElement('input');
		brushSize.setAttribute('type', 'range');
		brushSize.setAttribute('min', '2');
		brushSize.setAttribute('max', '30');
		brushSize.setAttribute('value', graph.freehand.getBrushSize());
		brushSize.style.width = '90%';
		brushSize.style.visibility = 'hidden';
		div.appendChild(brushSize);
		mxUtils.br(div);

		mxEvent.addListener(brushSize, 'change', function()
		{
			graph.freehand.setBrushSize(parseInt(this.value));
		});
	}
	else
	{
		mxUtils.br(div);
	}

	var updateMode = function()
	{
		var mode = modeSelect.value;
		editorUi.freehandPolygonMode = mode == 'polygon';
		editorUi.freehandTieMode = mode == 'tie';
		selectTies.style.display = (mode == 'tie') ? '' : 'none';

		if (withBrush)
		{
			if (mode != 'polygon' && mode != 'tie')
			{
				graph.freehand.setPerfectFreehandMode(mode == 'brush');
			}

			brushSize.style.visibility = (mode == 'brush') ? 'visible' : 'hidden';

			// Smoothing only applies to the freehand tool and ties have no color
			settings.style.visibility = (mode == 'polygon') ? 'hidden' : 'visible';
			settings.style.display = (mode == 'tie') ? 'none' : '';
			btn.style.display = (mode == 'tie') ? 'none' : '';
		}
	};

	updateMode();

	/**
	 * Returns the mode of the tool that is drawing or null.
	 */
	var getActiveMode = function()
	{
		return (editorUi.tieTool != null && editorUi.tieTool.isActive()) ? 'tie' :
			((editorUi.polygonTool != null && editorUi.polygonTool.isActive()) ? 'polygon' :
			((graph.freehand.isDrawing()) ? 'freehand' : null));
	};

	/**
	 * Returns true if the freehand, the polygon or the tie tool is drawing.
	 */
	this.isDrawing = function()
	{
		return getActiveMode() != null;
	};

	/**
	 * Starts drawing in the selected mode.
	 */
	this.startDrawing = function()
	{
		if (modeSelect.value == 'polygon')
		{
			if (editorUi.polygonTool == null)
			{
				editorUi.polygonTool = new PolygonTool(editorUi);
			}

			editorUi.polygonTool.start();
		}
		else if (modeSelect.value == 'tie')
		{
			if (editorUi.tieTool == null)
			{
				editorUi.tieTool = new TieTool(editorUi);
			}

			editorUi.tieTool.start();
		}
		else
		{
			// Stops the polygon tool (freehandStateChanged)
			applyPenSettings();
			graph.freehand.startDrawing();
		}
	};

	/**
	 * Applies the options of the pen of the settings of the browser to the
	 * freehand tool, if the feature penDrawing is on.
	 */
	var applyPenSettings = function()
	{
		var on = editorUi.isFeatureEnabled('penDrawing');
		graph.freehand.setPenOnly(on && mxSettings.isPenOnly());
		var level = mxSettings.getPenPressureLevel();
		graph.freehand.setPenPressure(on && level > 0);
		graph.freehand.setPressureEffect((level > 0) ? level / mxSettings.maxPenPressureLevel : null);
	};

	this.applyPenSettings = applyPenSettings;

	/**
	 * Stops drawing and discards an unfinished polygon.
	 */
	this.stopDrawing = function()
	{
		if (editorUi.polygonTool != null)
		{
			editorUi.polygonTool.cancel();
		}

		if (editorUi.tieTool != null)
		{
			editorUi.tieTool.cancel();
		}

		if (graph.freehand.isDrawing())
		{
			graph.freehand.stopDrawing();
		}

		// The end of drawing ends Hide (see hideOptions)
		this.optionsHidden = false;

		if (this.updateHandle != null)
		{
			this.updateHandle();
		}
	};

	// Continues drawing in the new mode
	mxEvent.addListener(modeSelect, 'change', mxUtils.bind(this, function()
	{
		var active = getActiveMode();
		updateMode();

		if (active != null && active != ((modeSelect.value == 'brush') ?
			'freehand' : modeSelect.value))
		{
			this.stopDrawing();
			this.startDrawing();
		}
	}));

	var startBtn = mxUtils.button(mxResources.get('startDrawing'), mxUtils.bind(this, function()
	{
		if (this.isDrawing())
		{
			this.stopDrawing();
		}
		else
		{
			this.startDrawing();
		}
	}));
	
	startBtn.setAttribute('title', mxResources.get('startDrawing') + ' (X)');
	startBtn.style.width = '90%';
	startBtn.style.marginLeft = '0px';
	startBtn.style.position = 'relative';
	startBtn.className = 'geBtn gePrimaryBtn';
	
	div.appendChild(startBtn);

	// The controls, for other looks of the window (see decorateSimpleFreehandWindow)
	this.controls = {mode: modeSelect, row: row, settings: (withBrush) ? settings : null,
		color: (withBrush) ? btn : null, brushSize: (withBrush) ? brushSize : null,
		start: startBtn};

	this.window = new mxWindow(mxResources.get('freehand'), div, x, y, w, h, true, true);
	this.window.destroyOnClose = false;
	this.window.setMaximizable(false);
	this.window.setResizable(false);
	this.window.setClosable(true);

	// Hide (the driver, 10 December 2026, jgraph/drawio#5875: "dass wir den
	// Freehand-Dialog irgendwie auch ausschalten können"): the window goes
	// and drawing goes on with its settings. The Draw action shows it again
	// (insertFreehand), Hide on start (mxSettings.isFreehandHiddenOnStart)
	// starts drawing without it, and the end of drawing ends the state.
	this.optionsHidden = false;

	/**
	 * Returns true if the window can be hidden while drawing goes on. Not in
	 * the Tie mode: each tie is selected (TieTool), and in Fusion a selection
	 * on a phone puts the format bar in the place of Draw and Done, so with
	 * the window hidden nothing was left to end drawing.
	 */
	this.canHideOptions = function()
	{
		return this.isDrawing() && getActiveMode() != 'tie';
	};

	// True while Hide hides the window (hideOptions): only that hide keeps
	// drawing. Every other hide ends it, also of a hidden window, such as
	// hideWindows when the diagram is closed (setGraphEnabled), as
	// mxWindow.setVisible fires the hide of a hidden window again
	var hidingOptions = false;

	/**
	 * Hides the window while drawing goes on.
	 */
	this.hideOptions = function()
	{
		if (this.canHideOptions())
		{
			this.optionsHidden = true;
			hidingOptions = true;

			try
			{
				this.window.setVisible(false);
			}
			finally
			{
				hidingOptions = false;
			}

			// Fusion shows Draw in its tool pill from now on (isSimpleDrawInPill)
			editorUi.fireEvent(new mxEventObject('freehandOptionsHidden'));
			this.updateHandle();
		}
	};

	/**
	 * Shows the hidden window again.
	 */
	this.showOptions = function()
	{
		this.optionsHidden = false;
		this.window.setVisible(true);
	};

	/**
	 * Returns true if the window is hidden while drawing goes on.
	 */
	this.isOptionsHidden = function()
	{
		return this.optionsHidden && this.isDrawing() && !this.window.isVisible();
	};

	// Hide in the title before Minimize, while drawing. It acts on the click,
	// so the title does not move the window with its press and the release
	// of a tap does not reach the diagram under it.
	var hideImg = document.createElement('img');
	hideImg.setAttribute('src', Graph.createSvgImage(18, 12, '<path d="M 2 6 Q 9 -1 16 6 Q 9 13 2 6 Z" ' +
		'stroke="#707070" stroke-width="1.5" fill="none"/><circle cx="9" cy="6" r="2" fill="#707070"/>' +
		'<path d="M 4 11 L 14 1" stroke="#707070" stroke-width="1.5"/>').src);
	hideImg.setAttribute('title', mxResources.get('hide'));
	hideImg.setAttribute('aria-label', mxResources.get('hide'));
	hideImg.className = 'geFreehandHide';
	hideImg.style.cursor = 'pointer';
	hideImg.style.marginLeft = '2px';
	hideImg.style.display = 'none';
	this.window.buttons.insertBefore(hideImg, this.window.buttons.firstChild);

	var hideFunct = mxUtils.bind(this, function(evt)
	{
		this.hideOptions();
		mxEvent.consume(evt);
	});

	mxEvent.addGestureListeners(hideImg, function(evt)
	{
		evt.stopPropagation();
	});

	mxEvent.addListener(hideImg, 'click', hideFunct);
	this.window.installKeyboardButton(hideImg, hideFunct);

	// The handle of the hidden window (the driver, 10 December 2026: "an easy
	// way to bring it back, for example a small settings handle"): where no
	// Freehand button is shown (EditorUi.isFreehandButtonShown), as on phones
	// and in Minimal, where Insert holds Freehand, a small button at the end
	// of the title of the window shows it again. It never ends drawing.
	var handle = null;
	var handleSize = 0;
	var resizeThread = null;

	var showFunct = mxUtils.bind(this, function(evt)
	{
		this.showOptions();
		mxEvent.consume(evt);
	});

	/**
	 * Shows the handle while the window is hidden and no Freehand button is
	 * shown, else hides it.
	 */
	this.updateHandle = function()
	{
		var show = this.isOptionsHidden() && !editorUi.isFreehandButtonShown();

		if (show && handle == null)
		{
			handle = document.createElement('button');
			handle.setAttribute('type', 'button');
			handle.setAttribute('title', mxResources.get('freehand'));
			handle.setAttribute('aria-label', mxResources.get('freehand'));
			handle.setAttribute('aria-expanded', 'false');
			handle.className = 'geFreehandHandle';

			var img = document.createElement('img');
			img.setAttribute('src', Editor.freehandImage);
			img.setAttribute('alt', '');
			img.className = 'geAdaptiveAsset';
			handle.appendChild(img);

			// A press on the handle never reaches the diagram under it
			mxEvent.addGestureListeners(handle, function(evt)
			{
				evt.stopPropagation();
			});

			mxEvent.addListener(handle, 'click', showFunct);
			document.body.appendChild(handle);
		}

		if (handle != null)
		{
			handle.style.display = (show) ? '' : 'none';

			if (show)
			{
				// At the end of the title, where Hide was, in the window: 44 for
				// a finger (EditorUi.isCoarsePointer), else 32
				handleSize = (editorUi.isCoarsePointer()) ? 44 : 32;
				var iw = window.innerWidth || document.documentElement.clientWidth;
				var ih = window.innerHeight || document.documentElement.clientHeight;
				var ww = parseInt(this.window.div.style.width) || w;
				var hx = this.window.getX() + ww - handleSize - 4;
				var hy = this.window.getY() + 2;

				handle.style.width = handleSize + 'px';
				handle.style.height = handleSize + 'px';
				handle.style.left = Math.max(8, Math.min(hx, iw - handleSize - 8)) + 'px';
				handle.style.top = Math.max(8, Math.min(hy, ih - handleSize - 8)) + 'px';
				handle.style.zIndex = this.window.div.style.zIndex || '3';
			}
		}
	};

	// A resize (a turn of the device) changes the buttons of the toolbar
	// (data-min-width) and the place of the handle, after its own update
	var resizeListener = mxUtils.bind(this, function()
	{
		if (handle != null || this.isOptionsHidden())
		{
			window.clearTimeout(resizeThread);

			resizeThread = window.setTimeout(mxUtils.bind(this, function()
			{
				resizeThread = null;
				this.updateHandle();
			}), 100);
		}
	});

	mxEvent.addListener(window, 'resize', resizeListener);

	// The title text is centered and the buttons lie over its right end: with
	// Hide the buttons are wider than the padding of the title, so it keeps
	// clear of them. Only where the eye is drawn: Fusion hides the images of
	// its popovers by CSS (and clears what the first show measured before
	// it was a popover, decorateSimpleFreehandWindow).
	var updateTitlePadding = mxUtils.bind(this, function()
	{
		var w = (hideImg.offsetWidth > 0) ? this.window.buttons.offsetWidth : 0;
		this.window.title.style.paddingRight = (w > 0) ? (w + 8) + 'px' : '';
	});

	var updateButton = mxUtils.bind(this, function()
	{
		var drawing = this.isDrawing();
		hideImg.style.display = (this.canHideOptions()) ? '' : 'none';
		updateTitlePadding();

		// Each stroke ends drawing and starts it again in one go (autoInsert),
		// any other end of drawing hides the handle
		this.updateHandle();

		startBtn.innerText = '';
		mxUtils.write(startBtn, mxResources.get(drawing ? 'stopDrawing' : 'startDrawing'));

		var shortcut = document.createElement('span');
		shortcut.className = 'geShortcutKey';
		shortcut.style.margin = '0 2px 4px 0';
		mxUtils.write(shortcut, 'X');
		startBtn.appendChild(shortcut);

		startBtn.setAttribute('title', mxResources.get(drawing ? 'stopDrawing' : 'startDrawing') + ' (X)');
		startBtn.className = 'geBtn' + (drawing ? ' gePrimaryBtn' : '');
	});

	graph.addListener('freehandStateChanged', updateButton);
	graph.addListener('polygonStateChanged', updateButton);
	graph.addListener('tieToolStateChanged', updateButton);

	// Escape ends drawing in every mode (mxFreehand, PolygonTool, TieTool)
	// without stopDrawing, and with it Hide, so a later Draw is not hidden
	var escapeListener = mxUtils.bind(this, function()
	{
		this.optionsHidden = false;
		this.updateHandle();
	});

	graph.addListener(mxEvent.ESCAPE, escapeListener);
	
	// Shown again, the window is no longer hidden: not at the end of drawing,
	// as each stroke ends drawing and starts it again (mxFreehand.autoInsert),
	// and isOptionsHidden is false while nothing draws
	this.window.addListener('show', mxUtils.bind(this, function()
	{
		this.optionsHidden = false;
		this.updateHandle();
		updateTitlePadding();
		this.window.fit();
	}));
	
	// Closing the window ends drawing, Hide does not (hideOptions)
	this.window.addListener('hide', mxUtils.bind(this, function()
	{
		if (this.isDrawing() && !hidingOptions)
		{
			this.stopDrawing();
		}
	}));
	
	// Stops drawing if the window is destroyed (eg. after a theme change)
	editorUi.installResizeHandler(this, false, mxUtils.bind(this, function()
	{
		graph.removeListener(updateButton);
		graph.removeListener(escapeListener);
		mxEvent.removeListener(window, 'resize', resizeListener);
		window.clearTimeout(resizeThread);
		this.stopDrawing();

		if (handle != null)
		{
			handle.parentNode.removeChild(handle);
			handle = null;
		}
	}));
};

/**
 * The help of Pen only of the Draw dialog (the gear of Classic, the row of
 * Fusion), jgraph/drawio#5875.
 */
FreehandWindow.penOnlyHelpLink = 'https://www.drawio.com/docs/manual/shapes/freehand-pen-only/';

/**
 * 
 */
var AdaptiveColorsWindow = function(editorUi, x, y, w, h)
{
	var graph = editorUi.editor.graph;

	var div = document.createElement('div');
	div.style.userSelect = 'none';
	div.style.overflow = 'hidden';
	div.style.boxSizing = 'border-box';
	div.style.padding = '12px';
	div.style.height = '100%';

	// This window lives under document.body and does not inherit the
	// editor's color scheme in every theme - track it explicitly so
	// the light-dark() colors of the controls follow the editor
	var updateColorScheme = function()
	{
		div.style.colorScheme = (Editor.isDarkMode != null &&
			Editor.isDarkMode()) ? 'dark' : 'light';
	};

	updateColorScheme();
	editorUi.addListener('darkModeChanged', updateColorScheme);

	var section = document.createElement('div');
	section.className = 'geDialogSection';

	var backgroundCheckbox = editorUi.addCheckbox(section,
		mxResources.get('background'), true, null, null,
		null, null, null, true);
	var labelCheckbox = editorUi.addCheckbox(section,
		mxResources.get('labels'), true, null, null,
		null, null, null, true);
	div.appendChild(section);

	var btn = mxUtils.button(mxResources.get('removeIt', [mxResources.get('userDefined')]), function()
	{
		editorUi.removeUserDefinedDarkColors((graph.isSelectionEmpty()) ?
			graph.getVerticesAndEdges() : graph.getSelectionCells(),
			labelCheckbox.checked, backgroundCheckbox.checked);
	});

	btn.className = 'geBtn gePrimaryBtn';
	btn.style.boxSizing = 'border-box';
	btn.style.margin = '0';
	btn.style.width = '100%';
	div.appendChild(btn);

	this.window = new mxWindow(mxResources.get('adaptiveColors'), div, x, y, w, h, true, true);
	this.window.destroyOnClose = false;
	this.window.setMinimizable(false);
	this.window.setMaximizable(false);
	this.window.setResizable(false);
	this.window.setClosable(true);
	
	this.window.addListener('show', mxUtils.bind(this, function()
	{
		this.window.fit();
	}));
	
	editorUi.installResizeHandler(this, false);
};

/**
 * 
 */
var ChatWindow = function(editorUi, x, y, w, h)
{
	var graph = editorUi.editor.graph;

	// Backends selectable in the model dropdown: the configured BYO-key
	// models, the hosted draw.io service and, with the key
	// enableAiClipboard, a manual clipboard transport that copies the
	// request for use with an external AI and pastes the response back
	// (EditorUi.getGenerateBackends). There is no mode dropdown - the action
	// is derived from the attachment (context attached -> update, otherwise
	// create).
	var backends = editorUi.getGenerateBackends();

	var div = document.createElement('div');
	div.className = 'geChatWindow';
	div.style.display = 'flex';
	div.style.overflow = 'hidden';
	div.style.height = '100%';
	div.style.boxSizing = 'border-box';

	// draw.io toggles dark mode with a class plus an inline color-scheme on
	// the editor container, but this window lives under document.body and
	// does not inherit that scheme in every theme - so the native model
	// <select> popup and the dialog's light-dark() colors would follow the OS
	// instead of the editor theme (e.g. a white dropdown in dark mode). Track
	// it explicitly on the dialog root.
	var updateColorScheme = function()
	{
		div.style.colorScheme = (Editor.isDarkMode != null &&
			Editor.isDarkMode()) ? 'dark' : 'light';
	};

	updateColorScheme();
	editorUi.addListener('darkModeChanged', updateColorScheme);

	mxEvent.addGestureListeners(div, function(evt)
	{
		if (editorUi.sidebar != null)
		{
			editorUi.sidebar.hideTooltip();
		}
	}, null, null);

	// Conversation list on the left, kept in memory only (session-scoped)
	var convBar = document.createElement('div');
	convBar.className = 'geChatConversations';
	convBar.style.display = 'flex';
	convBar.style.flexDirection = 'column';
	convBar.style.flexShrink = '0';
	convBar.style.width = '150px';
	convBar.style.boxSizing = 'border-box';
	convBar.style.padding = '8px 6px 20px 6px';
	convBar.style.borderRight = '1px solid light-dark(#e5e5e5, #505050)';
	convBar.style.overflow = 'hidden';
	div.appendChild(convBar);

	var convList = document.createElement('div');
	convList.className = 'geChatConversationList';
	convList.style.flexGrow = '1';
	convList.style.overflow = 'auto';
	convList.style.marginTop = '6px';

	var main = document.createElement('div');
	main.className = 'geChatMain';
	main.style.display = 'flex';
	main.style.flexDirection = 'column';
	main.style.flexGrow = '1';
	main.style.minWidth = '0';
	main.style.boxSizing = 'border-box';
	main.style.padding = '10px 12px 20px 12px';
	div.appendChild(main);

	var hist = document.createElement('div');
	hist.className = 'geChatHistory';
	hist.style.flexGrow = '1';
	hist.style.overflow = 'auto';
	hist.style.fontSize = '12px';
	hist.style.marginRight = '-8px';
	hist.style.paddingRight = '8px';
	main.appendChild(hist);

	mxEvent.addListener(hist, 'scroll', function()
	{
		if (editorUi.sidebar != null)
		{
			editorUi.sidebar.hideTooltip();
		}
	});

	var conversations = [];
	var currentConv = null;

	// Tells the look that shows this window (see controls below) that the
	// conversations, their content, the attachment or the backend changed
	var notifyChange = mxUtils.bind(this, function()
	{
		if (this.controls != null && this.controls.onChange != null)
		{
			this.controls.onChange();
		}
	});

	var itemActiveBg = 'light-dark(var(--highlight-color), var(--dark-soft-color))';
	var itemHoverBg = 'light-dark(#ececec, #333333)';

	var updateConvItems = function()
	{
		for (var i = 0; i < conversations.length; i++)
		{
			var conv = conversations[i];
			conv.active = (conv == currentConv);
			conv.item.style.backgroundColor = (conv.active) ?
				itemActiveBg : 'transparent';

			// Delete stays visible once there is something to delete as
			// hover-only affordances are unreachable on touch devices
			conv.del.style.display = (conv.el.firstChild != null) ?
				'' : 'none';
		}

		notifyChange();
	};

	var selectConversation = function(conv)
	{
		currentConv = conv;

		// Keeps at most one empty conversation - the placeholder left
		// behind when switching away holds no state and is discarded
		for (var i = conversations.length - 1; i >= 0; i--)
		{
			if (conversations[i] != conv &&
				conversations[i].el.firstChild == null)
			{
				removeConversation(conversations[i]);
			}
		}

		hist.innerHTML = '';
		hist.appendChild(conv.el);
		hist.scrollTop = hist.scrollHeight;
		updateConvItems();
		updateCounter();
		inp.focus();
	};

	// Untitled conversations show the composer placeholder as a hint
	// rather than repeating the New Chat button label
	var setConversationTitle = function(conv, title)
	{
		conv.title = title;
		conv.label.innerHTML = '';
		mxUtils.write(conv.label, (title != null) ?
			title : mxResources.get('describeYourDiagram'));
		conv.label.style.fontStyle = (title != null) ? '' : 'italic';
		conv.item.setAttribute('title', (title != null) ?
			title : mxResources.get('describeYourDiagram'));
	};

	var removeConversation = function(conv)
	{
		var idx = mxUtils.indexOf(conversations, conv);

		if (idx >= 0)
		{
			conversations.splice(idx, 1);
		}

		if (conv.item.parentNode != null)
		{
			conv.item.parentNode.removeChild(conv.item);
		}

		if (conv == currentConv)
		{
			if (conversations.length > 0)
			{
				selectConversation(conversations[Math.min(idx,
					conversations.length - 1)]);
			}
			else
			{
				selectConversation(createConversation());
			}
		}
	};

	function createConversation()
	{
		var conv = {
			title: null,
			turns: [],
			el: document.createElement('div'),
			lastContext: null
		};

		conv.el.className = 'geChatThread';

		var item = document.createElement('a');
		item.className = 'geChatConversation';
		item.style.display = 'flex';
		item.style.alignItems = 'center';
		item.style.gap = '4px';
		item.style.padding = '5px 6px';
		item.style.borderRadius = '8px';
		item.style.fontSize = '11px';
		item.style.cursor = 'default';
		item.style.overflow = 'hidden';
		conv.item = item;

		var label = document.createElement('span');
		label.style.flexGrow = '1';
		label.style.overflow = 'hidden';
		label.style.textOverflow = 'ellipsis';
		label.style.whiteSpace = 'nowrap';
		item.appendChild(label);
		conv.label = label;

		var del = document.createElement('img');
		del.className = 'geAdaptiveAsset';
		del.setAttribute('src', Editor.trashImage);
		del.setAttribute('title', mxResources.get('delete'));
		del.style.width = '13px';
		del.style.flexShrink = '0';
		del.style.cursor = 'pointer';
		del.style.opacity = '0.6';
		del.style.display = 'none';
		item.appendChild(del);
		conv.del = del;

		mxEvent.addListener(item, 'mouseenter', function()
		{
			if (!conv.active)
			{
				item.style.backgroundColor = itemHoverBg;
			}
		});

		mxEvent.addListener(item, 'mouseleave', function()
		{
			if (!conv.active)
			{
				item.style.backgroundColor = 'transparent';
			}
		});

		mxEvent.addListener(item, 'click', function(evt)
		{
			if (mxEvent.getSource(evt) == del)
			{
				editorUi.confirm(mxResources.get('areYouSure'), function()
				{
					removeConversation(conv);
				});
			}
			else if (conv != currentConv)
			{
				selectConversation(conv);
			}

			mxEvent.consume(evt);
		});

		setConversationTitle(conv, null);
		convList.insertBefore(item, convList.firstChild);
		conversations.splice(0, 0, conv);

		return conv;
	};

	var newChatBtn = document.createElement('a');
	newChatBtn.className = 'geChatNewChat';
	newChatBtn.style.display = 'flex';
	newChatBtn.style.alignItems = 'center';
	newChatBtn.style.gap = '5px';
	newChatBtn.style.flexShrink = '0';
	newChatBtn.style.padding = '5px 6px';
	newChatBtn.style.borderRadius = '8px';
	newChatBtn.style.fontSize = '11px';
	newChatBtn.style.fontWeight = 'bold';
	newChatBtn.style.cursor = 'pointer';
	newChatBtn.style.overflow = 'hidden';
	newChatBtn.style.whiteSpace = 'nowrap';

	var newChatIcon = document.createElement('img');
	newChatIcon.className = 'geAdaptiveAsset';
	newChatIcon.setAttribute('src', Editor.plusImage);
	newChatIcon.style.width = '13px';
	newChatIcon.style.flexShrink = '0';
	newChatBtn.appendChild(newChatIcon);

	var newChatLabel = document.createElement('span');
	newChatLabel.style.overflow = 'hidden';
	newChatLabel.style.textOverflow = 'ellipsis';
	mxUtils.write(newChatLabel, mxResources.get('newChat'));
	newChatBtn.appendChild(newChatLabel);

	mxEvent.addListener(newChatBtn, 'mouseenter', function()
	{
		newChatBtn.style.backgroundColor = itemHoverBg;
	});

	mxEvent.addListener(newChatBtn, 'mouseleave', function()
	{
		newChatBtn.style.backgroundColor = 'transparent';
	});

	var newConversation = function()
	{
		// Reuses the current conversation while it is still empty
		if (currentConv == null || currentConv.el.firstChild != null)
		{
			selectConversation(createConversation());
		}
		else
		{
			inp.focus();
		}
	};

	mxEvent.addListener(newChatBtn, 'click', newConversation);

	convBar.appendChild(newChatBtn);
	convBar.appendChild(convList);

	// Composer: attachment chip, growing input and a controls row with the
	// plus (attach) menu, paste (clipboard transport) and model selector
	var user = document.createElement('div');
	user.className = 'geChatComposer';
	user.style.borderRadius = '12px';
	user.style.backgroundColor = 'light-dark(var(--highlight-color), var(--dark-soft-color))';
	user.style.padding = '8px 10px';
	user.style.marginTop = '8px';
	user.style.flexShrink = '0';

	var chipRow = document.createElement('div');
	chipRow.className = 'geChatChips';
	chipRow.style.display = 'none';
	chipRow.style.flexWrap = 'wrap';
	chipRow.style.gap = '4px';
	chipRow.style.marginBottom = '6px';
	user.appendChild(chipRow);

	var pendingChip = null;

	var renderChip = function()
	{
		chipRow.innerHTML = '';

		if (pendingChip != null)
		{
			var pill = document.createElement('div');
			pill.className = 'geChatChip';
			pill.style.display = 'flex';
			pill.style.alignItems = 'center';
			pill.style.gap = '5px';
			pill.style.fontSize = '11px';
			pill.style.padding = '2px 8px';
			pill.style.borderRadius = '10px';
			pill.style.backgroundColor = 'light-dark(#cfcfcf, #4a4a4a)';
			mxUtils.write(pill, pendingChip.label);

			var close = document.createElement('img');
			close.className = 'geAdaptiveAsset geChatChipRemove';
			close.setAttribute('src', Editor.closeImage);
			close.setAttribute('title', mxResources.get('remove'));
			close.style.width = '10px';
			close.style.cursor = 'pointer';
			close.style.opacity = '0.6';
			pill.appendChild(close);

			mxEvent.addListener(close, 'click', function(evt)
			{
				pendingChip = null;
				renderChip();
				mxEvent.consume(evt);
			});

			chipRow.appendChild(pill);
			chipRow.style.display = 'flex';
		}
		else
		{
			chipRow.style.display = 'none';
		}

		updateCounter();
		notifyChange();
	};

	// Captures the given context as the pending attachment. The XML (and
	// the encoded node later used for apply-diffs) is snapshotted here so
	// selection or diagram changes before send do not alter it.
	var attachContext = function(kind)
	{
		try
		{
			var chip = {kind: kind, page: editorUi.currentPage};

			if (kind == 'file')
			{
				chip.label = mxResources.get('file');
				chip.data = editorUi.getFileData(true, null, null, null,
					true, false, null, null, null, true);
			}
			else
			{
				var enc = new mxCodec(mxUtils.createXmlDocument());

				if (kind == 'selection')
				{
					chip.label = mxResources.get('selection');

					enc.isObjectIgnored = function(obj)
					{
						return obj.constructor == mxCell &&
							(!graph.model.isRoot(obj) &&
							!graph.model.isLayer(obj) &&
							!graph.isCellSelected(obj) &&
							!graph.isAncestorSelected(obj));
					};
				}
				else
				{
					chip.label = mxResources.get('page');
				}

				var node = enc.encode(graph.getModel());

				// Sets node.ownerDocument.documentElement == node so
				// that forward references work correctly
				node.ownerDocument.appendChild(node);
				chip.xmlNode = node;
				chip.data = mxUtils.getXml(node);
			}

			pendingChip = chip;
			renderChip();
			inp.focus();
		}
		catch (e)
		{
			editorUi.handleError(e);
		}
	};

	var inp = document.createElement('textarea');
	inp.className = 'geChatInput';
	inp.setAttribute('rows', '1');
	inp.setAttribute('placeholder', mxResources.get('describeYourDiagram'));
	inp.style.width = '100%';
	inp.style.outline = 'none';
	inp.style.border = 'none';
	inp.style.resize = 'none';
	inp.style.background = 'transparent';
	inp.style.fontFamily = 'inherit';
	inp.style.fontSize = '12px';
	inp.style.padding = '4px 2px';
	inp.style.margin = '0';
	inp.style.boxSizing = 'border-box';
	inp.style.maxHeight = '92px';
	inp.style.overflow = 'auto';
	user.appendChild(inp);

	// Grows the input with its content (up to maxHeight)
	var updateInputHeight = function()
	{
		inp.style.height = 'auto';
		inp.style.height = Math.min(92, inp.scrollHeight) + 'px';
	};

	mxEvent.addListener(inp, 'input', function()
	{
		updateInputHeight();
		updateCounter();
	});

	var controls = document.createElement('div');
	controls.className = 'geChatControls';
	controls.style.display = 'flex';
	controls.style.alignItems = 'center';
	controls.style.gap = '6px';
	controls.style.marginTop = '2px';
	user.appendChild(controls);

	var plusBtn = document.createElement('img');
	plusBtn.className = 'geAdaptiveAsset geChatAttach';
	plusBtn.setAttribute('src', Editor.thinAddCircleImage);
	plusBtn.setAttribute('title', mxResources.get('add'));
	plusBtn.style.width = '18px';
	plusBtn.style.cursor = 'pointer';
	plusBtn.style.opacity = '0.7';
	plusBtn.style.flexShrink = '0';
	controls.appendChild(plusBtn);

	mxEvent.addListener(plusBtn, 'click', function(evt)
	{
		var offset = mxUtils.getOffset(plusBtn);

		editorUi.showPopupMenu(function(menu, parent)
		{
			var kinds = getAttachments();

			for (var i = 0; i < kinds.length; i++)
			{
				(function(entry)
				{
					menu.addItem(entry.label, null, function()
					{
						attachContext(entry.kind);
					}, parent, null, entry.enabled);
				})(kinds[i]);
			}
		}, offset.x, offset.y + plusBtn.offsetHeight + 4, evt);
	});

	// What can be attached and whether it is there now
	var getAttachments = function()
	{
		return [{kind: 'file', label: mxResources.get('file'),
			enabled: (editorUi.pages != null && editorUi.pages.length > 1) ||
				!editorUi.isDiagramEmpty()},
			{kind: 'page', label: mxResources.get('page'),
			enabled: !editorUi.isDiagramEmpty()},
			{kind: 'selection', label: mxResources.get('selection'),
			enabled: !graph.isSelectionEmpty()}];
	};

	var pasteBtn = mxUtils.button(mxResources.get('paste'), function()
	{
		pasteStandalone(currentConv);
	});
	pasteBtn.className = 'geBtn geChatPaste';
	pasteBtn.setAttribute('title', mxResources.get('pasteResponse'));
	pasteBtn.style.margin = '0';
	pasteBtn.style.fontSize = '11px';
	pasteBtn.style.minWidth = '0';
	pasteBtn.style.padding = '2px 8px';
	controls.appendChild(pasteBtn);

	var spacer = document.createElement('div');
	spacer.style.flexGrow = '1';
	controls.appendChild(spacer);

	var modelSelect = document.createElement('select');
	modelSelect.className = 'geChatBackend';
	modelSelect.style.borderColor = 'transparent';
	// An explicit adaptive background (matching the composer) - a transparent
	// native <select> is painted white by some browsers even under a dark
	// color-scheme. This is not a .geDialog, so the global select styling
	// that gives every other dropdown a dark background does not apply here.
	modelSelect.style.background = 'light-dark(var(--highlight-color), var(--dark-soft-color))';
	modelSelect.style.textOverflow = 'ellipsis';
	modelSelect.style.fontSize = '11px';
	modelSelect.style.opacity = '0.8';
	modelSelect.style.maxWidth = '60%';
	modelSelect.style.minWidth = '0';
	modelSelect.style.padding = '2px';

	for (var i = 0; i < backends.length; i++)
	{
		var option = document.createElement('option');
		option.setAttribute('value', backends[i].id);
		mxUtils.write(option, backends[i].label);
		modelSelect.appendChild(option);
	}

	// A list of one backend (or none) has nothing to choose, so it is hidden
	// in the window and in the panels that take its controls (PanelHost.js,
	// SimpleGenerate.js; the driver, 30 November 2026: "don't show the
	// dropdown in the generate dialog/panel if there is only one option")
	if (backends.length < 2)
	{
		modelSelect.style.display = 'none';
	}

	modelSelect.value = (backends.length > 0) ? backends[0].id : '';
	controls.appendChild(modelSelect);

	// The chosen backend, or null if there is none (Generate has no action
	// then, see Menus.js, but the search of the Shapes panel and the New
	// dialog open the chat with their own checks)
	var currentBackend = function()
	{
		for (var i = 0; i < backends.length; i++)
		{
			if (backends[i].id == modelSelect.value)
			{
				return backends[i];
			}
		}

		return (backends.length > 0) ? backends[backends.length - 1] : null;
	};

	var updateControls = function()
	{
		var backend = currentBackend();
		pasteBtn.style.display = (backend != null && backend.kind == 'clipboard') ?
			'' : 'none';
		updateCounter();
		notifyChange();
	};

	mxEvent.addListener(modelSelect, 'change', updateControls);

	// Dictation via the Web Speech API where the browser provides it
	// (Chrome/Edge/Safari, secure context only); recognized text is
	// appended to the prompt. No button is added when unavailable.
	var SpeechRec = window.SpeechRecognition || window.webkitSpeechRecognition;
	var stopDictation = null;
	var micBtn = null;
	var recognition = null;

	if (SpeechRec != null)
	{
		micBtn = document.createElement('img');
		micBtn.className = 'geAdaptiveAsset geChatDictate';
		micBtn.setAttribute('src', Editor.micImage);
		micBtn.setAttribute('title', mxResources.get('dictate'));
		micBtn.style.width = '18px';
		micBtn.style.cursor = 'pointer';
		micBtn.style.opacity = '0.7';
		micBtn.style.flexShrink = '0';
		micBtn.style.borderRadius = '50%';
		controls.appendChild(micBtn);

		stopDictation = function()
		{
			if (recognition != null)
			{
				var temp = recognition;
				recognition = null;

				try
				{
					temp.stop();
				}
				catch (e)
				{
					// ignore
				}
			}

			micBtn.style.backgroundColor = '';
			micBtn.style.opacity = '0.7';
			notifyChange();
		};

		mxEvent.addListener(micBtn, 'click', function()
		{
			if (recognition != null)
			{
				stopDictation();

				return;
			}

			try
			{
				var rec = new SpeechRec();
				rec.continuous = true;
				rec.interimResults = true;

				// Recognized text is appended to what was already typed
				var base = inp.value;

				rec.onresult = function(evt)
				{
					var text = '';

					for (var i = 0; i < evt.results.length; i++)
					{
						text += evt.results[i][0].transcript;
					}

					inp.value = base + ((base != '' && text != '' &&
						base.charAt(base.length - 1) != ' ') ? ' ' : '') + text;
					updateInputHeight();
				};

				// Fires on permission denial, no-speech timeout and network
				// errors; onend covers recognition stopping by itself
				rec.onerror = function(evt)
				{
					if (recognition == rec)
					{
						stopDictation();

						if (evt != null && (evt.error == 'not-allowed' ||
							evt.error == 'service-not-allowed'))
						{
							editorUi.alert(mxResources.get('error') +
								': ' + evt.error);
						}
					}
				};

				rec.onend = function()
				{
					if (recognition == rec)
					{
						stopDictation();
					}
				};

				recognition = rec;
				micBtn.style.backgroundColor = 'light-dark(#fbd2d2, #7a3a3a)';
				micBtn.style.opacity = '1';
				rec.start();
				notifyChange();
			}
			catch (e)
			{
				stopDictation();
				editorUi.handleError(e);
			}
		});
	}

	// Builds the single-shot prompt sent to the hosted backend: the whole
	// conversation followed by the new request. Not trimmed - the caller
	// enforces Editor.maxPublicPromptLength on the full result so the ring
	// counter and the send both measure exactly what is sent.
	var buildPublicPrompt = function(turns, current)
	{
		var lines = [];

		for (var i = 0; i < turns.length; i++)
		{
			lines.push(((turns[i].role == 'assistant') ? 'Assistant: ' :
				'User: ') + turns[i].content);
		}

		return (lines.length > 0) ? 'Previous conversation:\n\n' +
			lines.join('\n\n') + '\n\nRequest: ' + current : current;
	};

	// Length of the payload the hosted backend would receive for the
	// current draft (message + attachment + conversation history).
	var publicPromptLength = function()
	{
		var draft = mxUtils.trim(inp.value) + ((pendingChip != null) ?
			'\n\nDiagram XML:\n' + pendingChip.data : '');

		return (currentConv != null) ?
			buildPublicPrompt(currentConv.turns, draft).length : draft.length;
	};

	// Character-budget dial for the hosted (free) backend: a small ring
	// (grey track, coloured fill) showing how much of
	// Editor.maxPublicPromptLength the payload about to be sent uses.
	// Hover shows a summary, click opens a details popover. Hidden for BYO
	// models and the clipboard transport (not capped).
	var svgNs = 'http://www.w3.org/2000/svg';
	var counter = document.createElement('span');
	counter.className = 'geChatCounter';
	counter.style.display = 'none';
	counter.style.alignItems = 'center';
	counter.style.justifyContent = 'center';
	counter.style.flexShrink = '0';
	counter.style.cursor = 'pointer';
	counter.style.padding = '3px';
	counter.style.borderRadius = '50%';
	counter.style.lineHeight = '0';

	mxEvent.addListener(counter, 'mouseenter', function()
	{
		counter.style.backgroundColor = 'light-dark(#0000000f, #ffffff24)';
	});

	mxEvent.addListener(counter, 'mouseleave', function()
	{
		counter.style.backgroundColor = '';
	});

	var counterSvg = document.createElementNS(svgNs, 'svg');
	counterSvg.setAttribute('width', '13');
	counterSvg.setAttribute('height', '13');
	counterSvg.setAttribute('viewBox', '0 0 36 36');
	counterSvg.style.display = 'block';

	// r=14 with stroke-width 5 keeps the ring inside the 36 box;
	// pathLength=100 lets the arc dash-array stay a plain percentage
	var counterTrack = document.createElementNS(svgNs, 'circle');
	counterTrack.setAttribute('cx', '18');
	counterTrack.setAttribute('cy', '18');
	counterTrack.setAttribute('r', '14');
	counterTrack.setAttribute('fill', 'none');
	counterTrack.setAttribute('stroke', 'light-dark(#d8d8d8, #555555)');
	counterTrack.setAttribute('stroke-width', '5');
	counterSvg.appendChild(counterTrack);

	var counterArc = document.createElementNS(svgNs, 'circle');
	counterArc.setAttribute('cx', '18');
	counterArc.setAttribute('cy', '18');
	counterArc.setAttribute('r', '14');
	counterArc.setAttribute('fill', 'none');
	counterArc.setAttribute('stroke-width', '5');
	counterArc.setAttribute('stroke-linecap', 'round');
	counterArc.setAttribute('pathLength', '100');
	counterArc.setAttribute('transform', 'rotate(-90 18 18)');
	counterSvg.appendChild(counterArc);

	counter.appendChild(counterSvg);
	controls.appendChild(counter);

	// Details popover, appended to the document body so the dialog's
	// overflow does not clip it. Toggled by clicking the dial, dismissed
	// on an outside click.
	var counterPopover = document.createElement('div');
	counterPopover.className = 'geChatCounterPopover';
	counterPopover.style.position = 'fixed';
	counterPopover.style.display = 'none';
	counterPopover.style.zIndex = '10000';
	counterPopover.style.width = '210px';
	counterPopover.style.boxSizing = 'border-box';
	counterPopover.style.padding = '10px 12px';
	counterPopover.style.borderRadius = '8px';
	counterPopover.style.fontSize = '11px';
	counterPopover.style.lineHeight = '1.5';
	counterPopover.style.background = 'light-dark(#ffffff, #2a2a2a)';
	counterPopover.style.color = 'light-dark(#000000, #f0f0f0)';
	counterPopover.style.border = '1px solid light-dark(#d0d0d0, #505050)';
	counterPopover.style.boxShadow = '0 4px 14px rgba(0, 0, 0, 0.25)';
	document.body.appendChild(counterPopover);

	var hidePopover = null;

	var buildPopover = function()
	{
		var maxLen = Editor.maxPublicPromptLength;
		var len = publicPromptLength();
		var pct = Math.round((len / maxLen) * 100);
		var remaining = maxLen - len;

		counterPopover.innerHTML = '';

		var title = document.createElement('div');
		title.style.fontWeight = 'bold';
		title.style.marginBottom = '2px';
		mxUtils.write(title, mxResources.get('draw.io'));
		counterPopover.appendChild(title);

		var usage = document.createElement('div');
		usage.style.fontVariantNumeric = 'tabular-nums';
		mxUtils.write(usage, len.toLocaleString() + ' / ' +
			maxLen.toLocaleString() + ' (' + pct + '%)');
		counterPopover.appendChild(usage);

		var rem = document.createElement('div');
		rem.style.color = (remaining < 0) ? '#e53935' : '';
		mxUtils.write(rem, mxResources.get('charactersRemaining',
			[remaining.toLocaleString()]));
		counterPopover.appendChild(rem);

		var hint = document.createElement('div');
		hint.style.marginTop = '6px';
		hint.style.opacity = '0.7';
		mxUtils.write(hint, mxResources.get('aiFreeModelHint'));
		counterPopover.appendChild(hint);
	};

	var outsideHandler = function(evt)
	{
		var t = mxEvent.getSource(evt);

		if (t != counter && !counter.contains(t) &&
			t != counterPopover && !counterPopover.contains(t))
		{
			hidePopover();
		}
	};

	hidePopover = function()
	{
		if (counterPopover.style.display != 'none')
		{
			counterPopover.style.display = 'none';
			mxEvent.removeListener(document, 'mousedown', outsideHandler);
		}
	};

	var showPopover = function()
	{
		buildPopover();
		counterPopover.style.display = 'block';

		// Anchor the popover above the dial (below it if there is no room)
		var r = counter.getBoundingClientRect();
		var pr = counterPopover.getBoundingClientRect();
		counterPopover.style.left = Math.max(8, r.right - pr.width) + 'px';
		counterPopover.style.top = ((r.top - pr.height - 8 < 8) ?
			(r.bottom + 8) : (r.top - pr.height - 8)) + 'px';

		mxEvent.addListener(document, 'mousedown', outsideHandler);
	};

	mxEvent.addListener(counter, 'click', function(evt)
	{
		if (counterPopover.style.display == 'none')
		{
			showPopover();
		}
		else
		{
			hidePopover();
		}

		mxEvent.consume(evt);
	});

	var updateCounter = function()
	{
		var maxLen = Editor.maxPublicPromptLength;
		var backend = currentBackend();

		if (backend == null || backend.kind != 'public' || maxLen <= 0)
		{
			counter.style.display = 'none';
			hidePopover();

			return;
		}

		var len = publicPromptLength();

		if (len == 0)
		{
			counter.style.display = 'none';
			hidePopover();

			return;
		}

		var frac = len / maxLen;
		counterArc.setAttribute('stroke-dasharray',
			(Math.max(0, Math.min(1, frac)) * 100) + ' 100');

		// Blue fill normally, amber approaching the cap, red once over
		counterArc.setAttribute('stroke', (frac > 1) ? '#e53935' :
			((frac >= 0.8) ? '#f9a825' : '#4d90fe'));

		counter.setAttribute('title', mxResources.get('charactersRemaining',
			[(maxLen - len).toLocaleString()]) + ' — ' +
			len.toLocaleString() + '/' + maxLen.toLocaleString() +
			' (' + Math.round(frac * 100) + '%)');
		counter.style.display = 'flex';

		// Keep an open popover in sync as the draft changes
		if (counterPopover.style.display != 'none')
		{
			buildPopover();
		}
	};

	var sendImg = document.createElement('img');
	sendImg.setAttribute('src', Editor.sendImage);
	sendImg.setAttribute('title', mxResources.get('sendMessage'));
	sendImg.className = 'geAdaptiveAsset geChatSend';
	sendImg.style.cursor = 'pointer';
	sendImg.style.opacity = '0.6';
	sendImg.style.height = '19px';
	sendImg.style.flexShrink = '0';
	controls.appendChild(sendImg);

	main.appendChild(user);
	updateControls();

	function createBubble()
	{
		var bubble = document.createElement('div');
		bubble.style.textAlign = 'left';
		bubble.style.padding = '6px';
		bubble.style.margin = '6px 0';

		return bubble;
	};

	function parseAIMarkup(text)
	{
		return mxUtils.htmlEntities(text, false)
			// Headings (consume surrounding newlines)
			.replace(/\n*^##### (.+)$\n*/gm, '<h5>$1</h5>')
			.replace(/\n*^#### (.+)$\n*/gm, '<h4>$1</h4>')
			.replace(/\n*^### (.+)$\n*/gm, '<h3>$1</h3>')
			.replace(/\n*^## (.+)$\n*/gm, '<h2>$1</h2>')
			.replace(/\n*^# (.+)$\n*/gm, '<h1>$1</h1>')
			// Bold
			.replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>')
			// Italic
			.replace(/\*(.+?)\*/g, '<em>$1</em>')
			// Inline code
			.replace(/`([^`]+)`/g, '<code>$1</code>')
	};

	function createDivForText(text)
	{
		var wrapper = document.createElement('div');
		wrapper.className = 'geChatText';
		wrapper.style.whiteSpace = 'pre-wrap';
		// Text without a break (an address, a token) wraps in the width of
		// the conversation instead of scrolling it sideways
		wrapper.style.overflowWrap = 'anywhere';
		wrapper.style.overflow = 'auto';
		wrapper.innerHTML = Graph.sanitizeHtml(parseAIMarkup(text));

		return wrapper;
	};

	function createRetryButton(fn, title)
	{
		var buttons = document.createElement('div');
		buttons.className = 'geChatActions';
		buttons.style.display = 'flex';

		var btn = document.createElement('img');
		btn.className = 'geAdaptiveAsset geLibraryButton';
		btn.setAttribute('src', Editor.refreshImage);
		btn.setAttribute('title', (title != null) ? title :
			mxResources.get('retry'));
		buttons.appendChild(btn);
		mxEvent.addListener(btn, 'click', fn);

		return buttons;
	};

	function createError(err, retryFn)
	{
		var title = mxResources.get('error') + ': ';
		var wrapper = document.createElement('div');
		wrapper.className = 'geChatError';
		wrapper.style.whiteSpace = 'pre-wrap';
		wrapper.style.overflowWrap = 'anywhere';

		// Error can be an Error/object with a message, a plain string
		// (e.g. mxscript's "Failed to load ..." on script load failure)
		// or null, so the message is derived defensively here
		var message = (err != null && err.message != null) ? err.message :
			((typeof err === 'string') ? err : mxResources.get('unknownError'));

		// Coerces to string in case message is a non-string (e.g. a
		// parsed JSON error object assigned to e.message)
		if (typeof message !== 'string')
		{
			message = String(message);
		}

		if (message.substring(0, title.length) != title)
		{
			message = title + message;
		}

		mxUtils.write(wrapper, message);

		if (retryFn != null)
		{
			wrapper.appendChild(createRetryButton(retryFn));
		}

		return wrapper;
	};

	// Renders a parsed response ([textBefore, diagramXml, textAfter], see
	// Editor.extractGraphModelFromText) into the given bubble. opts:
	// prompt (drag/tooltip label), applyCtx ({xmlNode, page} snapshot,
	// {fresh: true} for a diff against the current page, or null for
	// insert-only), retryFn (re-runs the request) and infoLabel.
	// Encodes the current page's model keeping only the cells whose id is in
	// the given set (plus root and layers) - the same filtering the selection
	// attachment uses, keyed on a tracked cell set. Used to snapshot an
	// inserted diagram so a later response can update it in place.
	var scopedNode = function(ids)
	{
		var enc = new mxCodec(mxUtils.createXmlDocument());

		enc.isObjectIgnored = function(obj)
		{
			return obj.constructor == mxCell &&
				!graph.model.isRoot(obj) && !graph.model.isLayer(obj) &&
				!(obj.id != null && ids[obj.id]);
		};

		var node = enc.encode(graph.getModel());
		node.ownerDocument.appendChild(node);

		return node;
	};

	var renderResponseData = function(target, data, opts)
	{
		var cells = null;

		if (data != null && data.length > 1 && data[1].length > 0)
		{
			try
			{
				cells = editorUi.stringToCells(data[1]);

				// A full <mxfile> that wraps a bare <mxGraphModel> (no
				// <diagram> element, as some models emit) is not unwrapped by
				// stringToCells; pull the inner model out and retry so the
				// file still renders inline instead of falling back to raw XML
				if (cells.length == 0)
				{
					var inner = Editor.extractGraphModelFromText(data[1]);

					if (inner != null && inner[1].length > 0 &&
						inner[1] != data[1])
					{
						cells = editorUi.stringToCells(inner[1]);
					}
				}
			}
			catch (e)
			{
				throw new Error(e.toString() + '\n\n' + data[1]);
			}
		}

		target.innerHTML = '';

		if (cells != null && cells.length > 0)
		{
			var bbox = graph.getBoundingBoxFromGeometry(cells);
			editorUi.sidebar.graph.moveCells(cells, -bbox.x, -bbox.y);
			var sentModel = null;

			// Returns the page-side cells created by the import (fresh ids -
			// importCells strips the source ids and the model assigns new ones)
			var insertCells = function()
			{
				var pt = graph.getFreeInsertPoint();
				var inserted = graph.importCells(cells, pt.x, pt.y);
				graph.setSelectionCells(inserted);

				return inserted;
			};

			var insertFn = function(e)
			{
				if (editorUi.sidebar != null)
				{
					editorUi.sidebar.hideTooltip();
				}

				var inserted = null;

				graph.model.beginUpdate();
				try
				{
					inserted = insertCells();
				}
				finally
				{
					graph.model.endUpdate();
				}

				// Adopt the inserted diagram as the conversation's update
				// target so a later response can modify it in place
				if (opts.onInsert != null)
				{
					opts.onInsert(inserted);
				}

				if (graph.getSelectionCell() != null)
				{
					graph.scrollCellToVisible(graph.getSelectionCell());
				}

				if (e != null)
				{
					mxEvent.consume(e);
				}
			};

			// Applies the response as a diff against the context that was
			// sent (or the current page for pasted responses) so concurrent
			// changes are not lost; falls back to insert if the page is gone
			var applyFn = (opts.applyCtx == null) ? null : function(e)
			{
				if (editorUi.sidebar != null)
				{
					editorUi.sidebar.hideTooltip();
				}

				try
				{
					var page = opts.applyCtx.page;
					var base = null;

					if (opts.applyCtx.fresh)
					{
						// Pasted response: diff against a fresh full-page snapshot
						var enc = new mxCodec(mxUtils.createXmlDocument());
						var node = enc.encode(graph.getModel());
						node.ownerDocument.appendChild(node);
						var dec = new mxCodec(node.ownerDocument);
						base = new mxGraphModel();
						dec.decode(node, base);
						page = editorUi.currentPage;
					}
					else
					{
						// Static snapshot of what the model was shown (a
						// page/selection attachment, or the adopted diagram it
						// last returned). Diffing against this - not the live
						// page - means only the model's own changes are applied,
						// so manual edits to untouched cells survive.
						if (sentModel == null)
						{
							var dec2 = new mxCodec(opts.applyCtx.xmlNode.ownerDocument);
							sentModel = new mxGraphModel();
							dec2.decode(opts.applyCtx.xmlNode, sentModel);
						}

						base = sentModel;
					}

					var insertedFallback = null;

					graph.model.beginUpdate();
					try
					{
						if (base != null && page != null &&
							editorUi.getPageIndex(page) != null)
						{
							editorUi.selectPage(page);
							var doc = mxUtils.parseXml(data[1]);
							var codec = new mxCodec(doc);
							var receivedModel = new mxGraphModel();
							codec.decode(doc.documentElement, receivedModel);

							// Diff of the sent and received diagrams to patch
							// the page without losing concurrent changes
							var patch = editorUi.diffCells(base.root,
								receivedModel.root);
							editorUi.patchPage(page, patch, null, true);
							EditorUi.debug('EditorUi.ChatWindow.apply',
								'base', base, 'receivedModel', receivedModel,
								'patch', patch);

							// Track the applied diagram so the next response
							// diffs against what the model last returned
							if (opts.onApplied != null)
							{
								opts.onApplied(doc.documentElement, page);
							}
						}
						else
						{
							insertedFallback = insertCells();
						}
					}
					finally
					{
						graph.model.endUpdate();
					}

					// Apply target was gone: the fallback inserted a fresh copy,
					// so adopt it like a normal insert
					if (insertedFallback != null && opts.onInsert != null)
					{
						opts.onInsert(insertedFallback);
					}

					if (graph.getSelectionCell() != null)
					{
						graph.scrollCellToVisible(graph.getSelectionCell());
					}
				}
				catch (err)
				{
					editorUi.handleError(err);
				}

				if (e != null)
				{
					mxEvent.consume(e);
				}
			};

			if (data[0].length > 0)
			{
				target.appendChild(createDivForText(data[0]));
			}

			var svg = editorUi.getSvgForXml(data[1]);
			svg.style.overflow = 'visible';
			svg.style.padding = '1px';
			svg.style.cursor = 'move';
			svg.style.width = '160px';
			svg.style.height = 'auto';
			svg.style.maxHeight = '460px';
			// The picture shrinks to the width of a narrow conversation
			svg.style.maxWidth = '100%';
			svg.style.boxSizing = 'border-box';

			var item = document.createElement('a');
			item.className = 'geItem geChatPicture';
			item.style.padding = '4px';
			item.style.borderRadius = '10px';
			item.style.maxWidth = '100%';
			item.style.boxSizing = 'border-box';
			item.appendChild(svg);
			target.appendChild(item);
			editorUi.sidebar.createItem(cells, opts.prompt, true, true,
				bbox.width, bbox.height, true, true, (applyFn != null) ?
				applyFn : insertFn, null, null, null, null, null, item);

			if (opts.infoLabel != null)
			{
				item.setAttribute('title', opts.infoLabel);
			}

			// Hints that the response was cut off and the diagram shows
			// only the part that was received
			if (opts.partial)
			{
				var partialHint = document.createElement('div');
				partialHint.className = 'geChatHint';
				partialHint.style.opacity = '0.7';
				partialHint.style.fontSize = '11px';
				mxUtils.write(partialHint, mxResources.get('partialResponse'));
				target.appendChild(partialHint);
			}

			var buttons = document.createElement('div');
			buttons.className = 'geChatActions';
			buttons.style.display = 'flex';
			// Up to five actions wrap in a narrow conversation (the window at
			// its minimum width) instead of being cut by the answer
			buttons.style.flexWrap = 'wrap';

			// No retry button on a successful response - retry is only
			// offered when the request failed (see the error branch below)
			var btn = document.createElement('img');
			btn.className = 'geAdaptiveAsset geLibraryButton';
			btn.setAttribute('src', Editor.copyImage);
			btn.setAttribute('title', mxResources.get('copy'));
			buttons.appendChild(btn);

			mxEvent.addListener(btn, 'click', function()
			{
				editorUi.writeTextToClipboard(data[1], function(e)
				{
					editorUi.handleError(e);
				});
			});

			if (editorUi.getServiceName() == 'draw.io')
			{
				btn = btn.cloneNode();
				btn.setAttribute('src', Editor.shareImage);
				btn.setAttribute('title', mxResources.get(!editorUi.isStandaloneApp() ?
					'openInNewWindow' : 'export'));
				buttons.appendChild(btn);

				mxEvent.addListener(btn, 'click', function(evt)
				{
					if (!editorUi.isStandaloneApp())
					{
						// Serializes the normalized cells (moved to start at
						// (0,0) above) so the wrapper group opens at the origin
						// instead of carrying the response's original offset
						editorUi.editor.editAsNew(mxUtils.getXml(
							graph.encodeCells(cells)));
					}
					else
					{
						editorUi.saveData('export.xml', 'xml', data[1], 'text/xml');
					}
				});
			}

			btn = btn.cloneNode();
			btn.setAttribute('src', Editor.magnifyImage);
			btn.setAttribute('title', mxResources.get('preview'));
			buttons.appendChild(btn);

			mxEvent.addListener(btn, 'click', function(evt)
			{
				var ww = window.innerWidth || document.documentElement.clientWidth ||
					document.body.clientWidth;
				var wh = window.innerHeight || document.documentElement.clientHeight ||
					document.body.clientHeight;

				editorUi.sidebar.createTooltip(target, cells,
					Math.min(ww - 120, 1600), Math.min(wh - 120, 1200),
					opts.prompt, true, new mxPoint(mxEvent.getClientX(evt),
					mxEvent.getClientY(evt)), true, null, true, false);
			});

			btn = btn.cloneNode();
			btn.setAttribute('src', Editor.plusImage);
			btn.setAttribute('title', mxResources.get('insert'));
			buttons.appendChild(btn);
			mxEvent.addListener(btn, 'click', insertFn);

			if (applyFn != null)
			{
				btn = btn.cloneNode();
				btn.setAttribute('src', Editor.checkImage);
				btn.setAttribute('title', mxResources.get('apply'));
				buttons.appendChild(btn);
				mxEvent.addListener(btn, 'click', applyFn);
			}

			target.appendChild(buttons);

			if (data[2].length > 0)
			{
				target.appendChild(createDivForText(data[2]));
			}
		}
		else if (data == null || (data[1] != null && data[1].length > 0))
		{
			// A diagram was expected but produced no cells (e.g. a truncated
			// or malformed XML reply): surface it as an error with a retry
			// rather than dumping the raw XML as if it were a normal answer
			if (data != null && data[0] != null && data[0].length > 0)
			{
				target.appendChild(createDivForText(data[0]));
			}

			target.appendChild(createError({message:
				mxResources.get('errShowingDiag')}, opts.retryFn));
		}
		else
		{
			// Plain-text answer (no diagram payload): show it as-is with no
			// retry, since it is a successful response
			target.style.whiteSpace = 'pre-wrap';
			target.appendChild(createDivForText(data[0]));

			if (data[2] != null && data[2].length > 0)
			{
				target.appendChild(createDivForText(data[2]));
			}
		}

		target.scrollIntoView({behavior: 'smooth',
			block: 'end', inline: 'nearest'});
	};

	// Handles raw model output: a mermaid declaration is converted to
	// draw.io XML via the native parser, everything else goes through
	// Editor.extractGraphModelFromText. On success the exchange is recorded
	// via opts.recordTurn; for a mermaid response the recorded turn contains
	// both the mermaid source and the converted XML so a follow-up request
	// lets the model iterate on the XML.
	var renderModelText = function(target, text, opts, onError)
	{
		var mermaid = editorUi.extractMermaidDeclaration(text);

		if (mermaid == null)
		{
			var data = Editor.extractGraphModelFromText(text);

			// A response cut off mid-model has no closing tag so nothing
			// was extracted: repair the truncation and re-extract so the
			// complete prefix of the diagram still renders, with a hint
			// that the response is partial
			if (data[1] == '' && text.indexOf('<mxGraphModel') >= 0)
			{
				var repaired = Editor.repairTruncatedXml(text);

				if (repaired != null)
				{
					var parsed = Editor.extractGraphModelFromText(repaired);

					if (parsed[1] != '')
					{
						opts.partial = true;
						data = parsed;
					}
				}
			}

			renderResponseData(target, data, opts);

			if (opts.recordTurn != null)
			{
				opts.recordTurn(text);
			}
		}
		else
		{
			var version = EditorUi.getInsertMermaidVersion();

			editorUi.parseMermaidDiagram(mermaid, null, function(xml)
			{
				try
				{
					// Wraps in an editable mermaid group (carries the source
					// for double-click edit), as the insert dialog does
					renderResponseData(target, ['', editorUi.addMermaidTooltip(
						mxMermaidToDrawio.wrapGroup(xml, mermaid,
						EditorUi.getInsertMermaidConfig(),
						(version != null) ? {version: version} : null)), ''], opts);

					if (opts.recordTurn != null)
					{
						opts.recordTurn('```mermaid\n' + mermaid + '\n```\n\n' +
							'The same diagram as draw.io XML, use this as the ' +
							'basis for changes:\n\n```xml\n' + xml + '\n```');
					}
				}
				catch (e)
				{
					onError(e);
				}
			}, onError, null, version);
		}
	};

	// Records the exchange in the conversation history once a response
	// arrives; a retry updates the assistant turn in place instead of
	// appending a duplicate
	var createTurnRecorder = function(conv, waiting, userContent)
	{
		var userTurn = null;
		var assistantTurn = null;

		return {
			record: function(assistantContent)
			{
				// Skip if the conversation's response bubble was detached
				// mid-flight so an in-flight response cannot leave an orphan
				// turn in the history
				if (waiting.parentNode == null)
				{
					return;
				}

				if (assistantTurn == null)
				{
					userTurn = {role: 'user', content: userContent};
					assistantTurn = {role: 'assistant', content: assistantContent};
					conv.turns.push(userTurn, assistantTurn);
				}
				else
				{
					assistantTurn.content = assistantContent;
				}

				// History grew - refresh the ring for the next message
				updateCounter();
			},
			// Replaces the recorded assistant content (used when a response is
			// inserted, to make the model iterate on the as-inserted XML)
			amend: function(assistantContent)
			{
				if (assistantTurn != null)
				{
					assistantTurn.content = assistantContent;
					updateCounter();
				}
			}
		};
	};

	// Clones all properties of the given object and replaces placeholders
	// in string properties recursively
	var populateTemplate = function(obj, resolver)
	{
		var result = new obj.constructor();

		for (var key in obj)
		{
			var value = obj[key];

			if (typeof value === 'object')
			{
				result[key] = populateTemplate(value, resolver);
			}
			else if (typeof value === 'string')
			{
				result[key] = Editor.replacePlaceholders(value, resolver);
			}
			else
			{
				result[key] = value;
			}
		}

		return result;
	};

	// Prepends the recorded conversation turns to the request so the model
	// can refine its previous answer. Provider request shapes differ, so the
	// two known shapes are handled explicitly (OpenAI/Claude 'messages',
	// Gemini 'contents'); an unknown shape falls back to a single-shot
	// request.
	var threadHistory = function(params, turns)
	{
		if (params != null && turns != null && turns.length > 0)
		{
			if (Array.isArray(params.messages) && params.messages.length > 0)
			{
				var current = params.messages[params.messages.length - 1];
				var head = params.messages.slice(0, params.messages.length - 1);
				var histMsgs = [];

				for (var i = 0; i < turns.length; i++)
				{
					histMsgs.push({role: turns[i].role,
						content: turns[i].content});
				}

				params.messages = head.concat(histMsgs, [current]);
			}
			else if (Array.isArray(params.contents) && params.contents.length > 0)
			{
				var currentC = params.contents[params.contents.length - 1];
				currentC.role = 'user';
				var headC = params.contents.slice(0, params.contents.length - 1);
				var histContents = [];

				for (var i = 0; i < turns.length; i++)
				{
					histContents.push({role: (turns[i].role == 'assistant') ?
						'model' : 'user', parts: [{text: turns[i].content}]});
				}

				params.contents = headC.concat(histContents, [currentC]);
			}
		}
	};

	// Renders clipboard content as a response bubble in the given
	// conversation (replaces the old insert/update-from-clipboard
	// commands): the result can be inserted or applied as a diff
	// against the current page
	var pasteStandalone = function(conv)
	{
		var waiting = createBubble();
		waiting.className = 'geSidebar geChatResponse';
		conv.el.appendChild(waiting);

		// The conversation may just have received its first content
		updateConvItems();

		var fail = function(e)
		{
			waiting.innerHTML = '';
			waiting.appendChild(createError(e, null));
			waiting.scrollIntoView({behavior: 'smooth',
				block: 'end', inline: 'nearest'});
		};

		try
		{
			navigator.clipboard.readText().then(function(text)
			{
				try
				{
					renderModelText(waiting, mxUtils.trim(text),
						{prompt: mxResources.get('paste'),
						applyCtx: {fresh: true}}, fail);
				}
				catch (e)
				{
					fail(e);
				}
			})['catch'](fail);
		}
		catch (e)
		{
			fail(e);
		}
	};

	// Adds a user message and its asynchronous response to the given
	// conversation. chip is the attached context (or null) and backend
	// the selected transport.
	var addExchange = function(conv, prompt, chip, backend)
	{
		var bubble = createBubble();
		bubble.className = 'geChatPrompt';
		bubble.style.whiteSpace = 'pre-wrap';
		bubble.style.overflowWrap = 'anywhere';
		bubble.style.marginBottom = '2px';
		bubble.style.marginLeft = '40%';
		bubble.style.borderRadius = '10px';
		bubble.style.backgroundColor = 'light-dark(var(--highlight-color), var(--dark-soft-color))';
		mxUtils.write(bubble, (prompt != '') ? prompt : chip.label);
		conv.el.appendChild(bubble);

		// The conversation may just have received its first content
		updateConvItems();

		if (chip != null && prompt != '')
		{
			var chipEcho = document.createElement('div');
			chipEcho.className = 'geChatPromptChip';
			chipEcho.style.fontSize = '10px';
			chipEcho.style.opacity = '0.7';
			chipEcho.style.marginTop = '4px';
			mxUtils.write(chipEcho, '+ ' + chip.label);
			bubble.appendChild(chipEcho);
		}

		// Copy and edit actions for the user prompt. There is no per-message
		// delete - the whole conversation is deleted from the sidebar.
		if (prompt != '')
		{
			var buttons = document.createElement('div');
			buttons.className = 'geInlineButtons geChatPromptActions';
			buttons.style.display = 'flex';
			buttons.style.justifyContent = 'end';
			conv.el.appendChild(buttons);

			var btn = document.createElement('img');
			btn.className = 'geAdaptiveAsset geLibraryButton';
			btn.setAttribute('src', Editor.copyImage);
			btn.setAttribute('title', mxResources.get('copy'));
			buttons.appendChild(btn);

			mxEvent.addListener(btn, 'click', function()
			{
				editorUi.writeTextToClipboard(prompt, function(e)
				{
					editorUi.handleError(e);
				}, function()
				{
					editorUi.alert(mxResources.get('copiedToClipboard'));
				});
			});

			btn = btn.cloneNode();
			btn.setAttribute('src', Editor.editImage);
			btn.setAttribute('title', mxResources.get('edit'));
			buttons.appendChild(btn);

			mxEvent.addListener(btn, 'click', function()
			{
				inp.value = prompt;
				updateInputHeight();
				inp.focus();

				if (mxClient.IS_GC || mxClient.IS_FF || document.documentMode >= 5)
				{
					inp.select();
				}
				else
				{
					document.execCommand('selectAll', false, null);
				}
			});
		}

		var waiting = createBubble();
		waiting.className = 'geSidebar geChatResponse';
		waiting.style.marginTop = '2px';
		conv.el.appendChild(waiting);

		// The recorded user turn embeds the attached diagram so follow-up
		// requests keep the context without re-attaching it
		var userContent = (chip == null) ? prompt :
			((prompt != '') ? prompt + '\n\n' : '') +
			'Diagram XML:\n```xml\n' + chip.data + '\n```';

		var recorder = createTurnRecorder(conv, waiting, userContent);

		// Context for the apply diff: a page/selection chip creates a new
		// snapshot which also becomes the conversation default so follow-up
		// responses without a chip remain applicable; a file attachment has
		// no page-level snapshot to diff against
		var applyCtx = null;

		if (chip != null)
		{
			if (chip.kind == 'file')
			{
				conv.lastContext = null;
			}
			else
			{
				applyCtx = {xmlNode: chip.xmlNode, page: chip.page};
				conv.lastContext = applyCtx;
			}
		}
		else
		{
			applyCtx = conv.lastContext;
		}

		// Called when this response's cells are inserted: adopts them as the
		// conversation's live update target and rewrites the recorded assistant
		// turn to the as-inserted XML (page ids/positions) so the model
		// iterates on what is actually on the canvas.
		var onInsert = function(insertedCells)
		{
			try
			{
				if (insertedCells == null || insertedCells.length == 0)
				{
					return;
				}

				var ids = {};

				var collect = function(cell)
				{
					if (cell.id != null)
					{
						ids[cell.id] = true;
					}

					for (var i = 0; i < graph.model.getChildCount(cell); i++)
					{
						collect(graph.model.getChildAt(cell, i));
					}
				};

				for (var i = 0; i < insertedCells.length; i++)
				{
					collect(insertedCells[i]);
				}

				// Snapshot the inserted diagram; this becomes the base the next
				// response diffs against (same shape as a page/selection chip)
				var node = scopedNode(ids);
				conv.lastContext = {xmlNode: node, page: editorUi.currentPage};

				recorder.amend('The current diagram as draw.io XML (keep ' +
					'these cell ids when modifying it):\n```xml\n' +
					mxUtils.getXml(node) + '\n```');
			}
			catch (e)
			{
				EditorUi.debug('EditorUi.ChatWindow.onInsert', 'error', e);
			}
		};

		// Called after a successful Apply: retargets the conversation at the
		// diagram the model just returned so the next response diffs against
		// it rather than the original snapshot.
		var onApplied = function(receivedNode, page)
		{
			conv.lastContext = {xmlNode: receivedNode, page: page};
		};

		var historyTurns = conv.turns.slice();
		var t0 = Date.now();
		var processMessage = null;

		var handleError = function(e)
		{
			waiting.innerHTML = '';
			waiting.appendChild(createError(e, processMessage));
			waiting.scrollIntoView({behavior: 'smooth',
				block: 'end', inline: 'nearest'});
			EditorUi.debug('EditorUi.ChatWindow.handleError', 'error', e);

			if (window.console != null)
			{
				console.error(e);
			}
		};

		var showWaiting = function()
		{
			waiting.innerHTML = '';

			var wrapper = document.createElement('div');
			wrapper.className = 'geChatLoading';
			wrapper.style.display = 'flex';
			wrapper.style.alignItems = 'center';
			mxUtils.write(wrapper, mxResources.get('loading') + '...');

			var img = document.createElement('img');
			img.className = 'geAdaptiveAsset';
			img.setAttribute('src', Editor.svgSpinImage);
			img.style.width = '16px';
			img.style.height = '16px';
			img.style.marginLeft = '6px';
			wrapper.appendChild(img);
			waiting.appendChild(wrapper);

			waiting.scrollIntoView({behavior: 'smooth',
				block: 'end', inline: 'nearest'});
		};

		if (backend.kind == 'model')
		{
			var aiModel = backend.model;
			var config = Editor.aiConfigs[aiModel.config];

			var resolver = function(name)
			{
				var value = null;

				if (name == 'prompt')
				{
					value = prompt;
				}
				else if (name == 'data' && chip != null)
				{
					value = chip.data;
				}
				else if (name == 'model')
				{
					value = aiModel.model;
				}
				else if (name == 'apiKey')
				{
					name = config.apiKey;
				}
				else if (name == 'action')
				{
					// No mode dropdown: an attached context makes this an
					// update request, otherwise create (which also answers
					// plain questions as text)
					name = (chip != null) ? 'update' : 'create';
				}

				if (value == null)
				{
					value = Editor.replacePlaceholders(Editor.aiGlobals[name], resolver);
				}

				return value;
			};

			var params = populateTemplate(config.request, resolver);
			threadHistory(params, historyTurns);

			processMessage = function()
			{
				showWaiting();

				editorUi.createTimeout(editorUi.editor.generateTimeout, function(timeout)
				{
					var handleErrorWithTimeout = function(e)
					{
						timeout.clear();
						handleError(e);
					};

					var url = Editor.replacePlaceholders(config.endpoint, resolver);

					if (!Editor.isAllowedAiEndpoint(url))
					{
						EditorUi.debug('EditorUi.ChatWindow.send', 'blocked url', url);
						handleErrorWithTimeout({message: mxResources.get('serviceUnavailableOrBlocked')});

						return;
					}

					var req = new mxXmlRequest(url, JSON.stringify(params), 'POST');

					req.setRequestHeaders = function(request, params)
					{
						request.setRequestHeader('Content-Type', 'application/json');

						for (var key in config.requestHeaders)
						{
							request.setRequestHeader(key, Editor.replacePlaceholders(
								config.requestHeaders[key], resolver));
						}
					};

					EditorUi.debug('EditorUi.ChatWindow.send', 'url', url,
						'params', params, 'aiModel', aiModel, 'config', config);

					req.send(function(req)
					{
						if (timeout.clear())
						{
							try
							{
								if (req.getStatus() >= 200 && req.getStatus() <= 299)
								{
									var response = JSON.parse(req.getText());
									var result = Editor.executeSimpleJsonPath(
										response, config.responsePath);
									var text = mxUtils.trim((result.length > 0) ?
										result[0] : req.getText());
									var dt = Date.now() - t0;
									EditorUi.debug('EditorUi.ChatWindow.response',
										'params', params, 'response', response,
										'text', [text], 'time', dt);

									renderModelText(waiting, text, {prompt: prompt,
										applyCtx: applyCtx, retryFn: processMessage,
										recordTurn: recorder.record,
										onInsert: onInsert, onApplied: onApplied,
										infoLabel: (urlParams['test'] == 1) ?
											backend.label + ' (' + dt + ' ms)' : null},
										handleErrorWithTimeout);
								}
								else
								{
									var result = 'Error: ' + req.getStatus();

									try
									{
										var resp = JSON.parse(req.getText());

										if (resp != null && resp.error != null &&
											resp.error.message != null)
										{
											result = resp.error.message;
										}
									}
									catch (e)
									{
										// ignore
									}

									handleError({message: result});
								}
							}
							catch (e)
							{
								handleErrorWithTimeout(e);
							}
						}
					}, handleErrorWithTimeout);
				}, handleError);
			};

			processMessage();
		}
		else if (backend.kind == 'public')
		{
			// The hosted service is free for the user and paid for by
			// draw.io, so the entire payload sent to it (the message, the
			// attached diagram and the conversation history) is capped at
			// Editor.maxPublicPromptLength characters
			var current = prompt + ((chip != null) ?
				'\n\nDiagram XML:\n' + chip.data : '');
			var full = buildPublicPrompt(historyTurns, current);

			processMessage = function()
			{
				var maxLen = Editor.maxPublicPromptLength;

				if (maxLen > 0 && full.length > maxLen)
				{
					// Names what is counted, its length and how much is
					// too much, then what to do about it
					waiting.innerHTML = '';
					waiting.appendChild(createError({message:
						mxResources.get('chatTooLong', [full.length.toLocaleString(),
							(full.length - maxLen).toLocaleString(), maxLen.toLocaleString()]) +
						' ' + mxResources.get('aiFreeModelHint')}, null));
					waiting.scrollIntoView({behavior: 'smooth',
						block: 'end', inline: 'nearest'});

					return;
				}

				var generate = function()
				{
					showWaiting();

					editorUi.generateOpenAiMermaidDiagram(full,
						function(xml, partial)
						{
							try
							{
								var dt = Date.now() - t0;
								renderResponseData(waiting, ['', xml, ''],
									{prompt: prompt, applyCtx: applyCtx,
									retryFn: processMessage, partial: partial,
									onInsert: onInsert, onApplied: onApplied,
									infoLabel: (urlParams['test'] == 1) ?
										backend.label + ' (' + dt + ' ms)' : null});
								recorder.record(xml);
							}
							catch (e)
							{
								handleError(e);
							}
						}, handleError);
				};

				// The previews of drawio-dev show Generate for testing only
				// (isGeneratePreviewOnly): the message first, then the sample
				// as the answer of the hosted service
				if (editorUi.isGeneratePreviewOnly())
				{
					editorUi.showGeneratePreviewOnly(generate);
				}
				else
				{
					generate();
				}
			};

			processMessage();
		}
		else
		{
			// Manual transport: copies the request (instructions, context
			// and prompt) for an external AI; the response is pasted back
			// into this exchange and rendered like a normal reply
			var text = null;

			if (prompt == '' && chip != null)
			{
				// Bare context copy for pasting into an external chat
				text = chip.data;
			}
			else
			{
				var sys = Editor.aiGlobals[(chip != null) ? 'update' : 'create'];

				text = Editor.replacePlaceholders(sys, function(name)
				{
					return (name == 'data' && chip != null) ? chip.data : null;
				}) + '\n\n' + prompt;
			}

			var pasteFailed = null;

			var addPasteButton = function()
			{
				var pasteResp = mxUtils.button(mxResources.get('pasteResponse'), function()
				{
					try
					{
						navigator.clipboard.readText().then(function(respText)
						{
							try
							{
								waiting.innerHTML = '';
								renderModelText(waiting, mxUtils.trim(respText),
									{prompt: (prompt != '') ? prompt : chip.label,
									applyCtx: applyCtx, recordTurn: recorder.record,
									onInsert: onInsert, onApplied: onApplied},
									pasteFailed);
							}
							catch (e)
							{
								pasteFailed(e);
							}
						})['catch'](pasteFailed);
					}
					catch (e)
					{
						pasteFailed(e);
					}
				});
				pasteResp.className = 'geBtn geChatPasteResponse';
				pasteResp.style.margin = '6px 0 0 0';
				waiting.appendChild(pasteResp);
			};

			// Re-offers the paste button so a failed paste (e.g. text that
			// is neither a diagram nor mermaid yet) can be retried
			pasteFailed = function(e)
			{
				waiting.innerHTML = '';
				waiting.appendChild(createError(e, null));
				addPasteButton();
				waiting.scrollIntoView({behavior: 'smooth',
					block: 'end', inline: 'nearest'});
			};

			editorUi.writeTextToClipboard(text, function(e)
			{
				handleError(e);
			}, function()
			{
				waiting.innerHTML = '';

				var wrapper = document.createElement('div');
				wrapper.className = 'geChatHint';
				mxUtils.write(wrapper, mxResources.get('copiedToClipboard'));
				waiting.appendChild(wrapper);
				addPasteButton();
				waiting.scrollIntoView({behavior: 'smooth',
					block: 'end', inline: 'nearest'});
			});
		}
	};

	function send()
	{
		if (stopDictation != null)
		{
			stopDictation();
		}

		var prompt = mxUtils.trim(inp.value);
		var backend = currentBackend();

		// A bare attachment can be sent to the clipboard (copies the
		// diagram for an external chat), all other backends need a prompt;
		// nothing is sent without a backend
		if (backend == null || (prompt == '' && !(backend.kind == 'clipboard' && pendingChip != null)))
		{
			return;
		}

		try
		{
			var chip = pendingChip;
			pendingChip = null;
			renderChip();

			if (currentConv.title == null && prompt != '')
			{
				setConversationTitle(currentConv, (prompt.length > 40) ?
					prompt.substring(0, 40) + '…' : prompt);
			}

			addExchange(currentConv, prompt, chip, backend);
			inp.value = '';
			updateInputHeight();
			updateCounter();
		}
		catch (e)
		{
			EditorUi.debug('EditorUi.ChatWindow.send', 'error', e);
		}
	};

	mxEvent.addListener(sendImg, 'click', send);

	mxEvent.addListener(inp, 'keydown', function(evt)
	{
		if (evt.keyCode == 13 && !mxEvent.isShiftDown(evt))
		{
			send();
			mxEvent.consume(evt);
		}
	});

	this.generate = mxUtils.bind(this, function(prompt)
	{
		// External entry point (e.g. smart templates): starts a fresh
		// conversation when the current one already has content
		if (currentConv == null || currentConv.el.firstChild != null)
		{
			selectConversation(createConversation());
		}

		inp.value = prompt;
		updateInputHeight();
		send();
	});

	// The parts and functions of this window for other looks that show it
	// (SimpleGenerate.js): they keep the logic of the window and add their
	// own parts, which call these functions. onChange is called when the
	// conversations, their content, the attachment, the backend or the
	// dictation change.
	this.controls = {root: div, conversationBar: convBar, main: main,
		history: hist, composer: user, chips: chipRow, input: inp,
		controls: controls, attachButton: plusBtn, pasteButton: pasteBtn,
		backendSelect: modelSelect, dictateButton: micBtn, counter: counter,
		counterPopover: counterPopover, sendButton: sendImg, onChange: null,
		getConversations: function()
		{
			var result = [];

			for (var i = 0; i < conversations.length; i++)
			{
				result.push({conversation: conversations[i],
					title: conversations[i].title,
					empty: conversations[i].el.firstChild == null,
					current: conversations[i] == currentConv});
			}

			return result;
		},
		getCurrentConversation: function()
		{
			return currentConv;
		},
		isEmpty: function()
		{
			return currentConv == null || currentConv.el.firstChild == null;
		},
		// True if the chat holds what a reload of the page would lose, as it
		// keeps it in memory only: a conversation with an exchange (also one
		// whose request is on its way), a typed prompt, an attachment or a
		// dictation (App.handleUpdateReload, review of #1871)
		hasContent: function()
		{
			if (mxUtils.trim(inp.value) != '' || pendingChip != null || recognition != null)
			{
				return true;
			}

			for (var i = 0; i < conversations.length; i++)
			{
				if (conversations[i].el.firstChild != null)
				{
					return true;
				}
			}

			return false;
		},
		selectConversation: function(conv)
		{
			if (conv != currentConv)
			{
				selectConversation(conv);
			}
		},
		newConversation: newConversation,
		removeConversation: function(conv)
		{
			removeConversation(conv);
		},
		getAttachments: getAttachments,
		attach: attachContext,
		getAttachment: function()
		{
			return pendingChip;
		},
		removeAttachment: function()
		{
			pendingChip = null;
			renderChip();
		},
		getBackend: currentBackend,
		isDictating: function()
		{
			return recognition != null;
		},
		send: function()
		{
			send();
		},
		paste: function()
		{
			pasteStandalone(currentConv);
		}};

	selectConversation(createConversation());

	this.window = new mxWindow(mxResources.get('generate'),
		div, x, y, w, h, true, true);
	this.window.minimumSize = new mxRectangle(0, 0, 280, 200);
	this.window.destroyOnClose = false;
	this.window.setMaximizable(false);
	this.window.setResizable(true);
	this.window.setClosable(true);

	// Adds help icon to title bar
	if (!editorUi.isOffline())
	{
		var icon = editorUi.createHelpIcon('https://www.drawio.com/doc/faq/configure-ai-options');
		icon.style.cursor = 'help';
		icon.style.opacity = '0.5';
		this.window.buttons.insertBefore(icon, this.window.buttons.firstChild);
	}

	this.window.addListener('show', mxUtils.bind(this, function()
	{
		this.window.fit();
		inp.focus();
	}));

	// Dismiss the counter details popover when the dialog is hidden, and
	// remove it from the document body if the window is ever destroyed
	this.window.addListener('hide', function()
	{
		hidePopover();
	});

	this.window.addListener(mxEvent.DESTROY, function()
	{
		hidePopover();
		editorUi.removeListener(updateColorScheme);

		if (counterPopover.parentNode != null)
		{
			counterPopover.parentNode.removeChild(counterPopover);
		}
	});

	editorUi.installResizeHandler(this, true);
};

/**
 * 
 */
var TagsWindow = function(editorUi, x, y, w, h)
{
	var graph = editorUi.editor.graph;
	var helpButton = null;

	if (!editorUi.isOffline() || mxClient.IS_CHROMEAPP)
	{
		helpButton = editorUi.menus.createHelpLink('https://www.drawio.com/blog/tags-in-diagrams');
	}

	var tagsComponent = editorUi.editor.graph.createTagsDialog(mxUtils.bind(this, function()
	{
		return this.window.isVisible();
	}), null, function(allTags, updateFn)
	{
		if (graph.isEnabled())
		{
			var dlg = new FilenameDialog(editorUi, '', mxResources.get('add'), function(newValue)
			{
				editorUi.hideDialog();
				
				if (newValue != null && newValue.length > 0)
				{
					var temp = newValue.split(' ');
					var newTags = [];
					var tags = [];

					for (var i = 0; i < temp.length; i++)
					{
						var token = mxUtils.trim(temp[i]);

						if (token != '')
						{
							tags.push(token);

							if (mxUtils.indexOf(allTags, token) < 0)
							{
								newTags.push(token);
							}
						}
					}

					if (graph.isSelectionEmpty())
					{
						updateFn(allTags.concat(newTags));
					}
					else
					{
						graph.addTagsForCells(graph.getSelectionCells(), tags);
					}
				}
			}, mxResources.get('tags'), null, null, 'https://www.drawio.com/blog/tags-in-diagrams');
			
			editorUi.showDialog(dlg.container, 320, 80, true, true);
			dlg.init();
		}
	}, helpButton);

	var div = tagsComponent.div;
	this.window = new mxWindow(mxResources.get('tags'), div, x, y, w, h, true, true);
	this.window.minimumSize = new mxRectangle(0, 0, 212, 120);
	this.window.destroyOnClose = false;
	this.window.setMaximizable(false);
	this.window.setResizable(true);
	this.window.setClosable(true);

	this.window.addListener('show', mxUtils.bind(this, function()
	{
		tagsComponent.refresh();
		this.window.fit();
	}));

	editorUi.installResizeHandler(this, true);
};

/**
 * Step-based animation editor. Non-modal floating window so the user can
 * select cells in the main canvas while building the script.
 *
 * The script is stored as an 'animation' attribute on each page's model
 * root, so each page has its own animation. Switching pages reloads the
 * script for the new page and persists any unsaved changes from the old one.
 *
 * The animation engine is Editor.AnimationPlayer — see Editor.js.
 */
/**
 * Step-based animation editor. Edits a JSON {steps: [...]} array directly —
 * the same structure used in {animation: {steps: [...]}} custom-link actions
 * and on the model root's `animation` attribute (after legacy text conversion).
 *
 * Two operating modes:
 *   - kind 'page' (default): reads/writes the model root's animation
 *     attribute. Auto-converts legacy text on read; always writes JSON.
 *   - kind 'action': operates on the steps array passed in via opts.initial
 *     and hands the edited array back to opts.save(steps) on Apply. Used by
 *     the LinkDialog's "Custom action" option.
 */
var AnimationDialog = function(editorUi, x, y, w, h, opts)
{
	opts = opts || {};
	var kind = opts.kind || 'page';
	var graph = editorUi.editor.graph;
	var selectorChips = SelectorChips.create(graph, editorUi);

	// Adds a class to a part of the steps for the panel of Simple Modern
	// (see SimpleAnimation.js), only in its theme
	var addStepClass = function(elt, name)
	{
		if (typeof Editor.isSimpleModern === 'function' && Editor.isSimpleModern())
		{
			elt.classList.add(name);
		}
	};

	// Initialized up-front so `makeStepRow` — called via the initial
	// `renderList()` further below — can safely call `.has(idx)` on it.
	// `var` hoisting alone isn't enough: the value would still be
	// `undefined` until the assignment lower in the function runs.
	var playingSteps = new Set();

	// Static label refreshers — registered closures get re-run when the
	// active language changes, so the dialog re-localizes without close /
	// reopen. (Dynamic row labels re-localize for free via renderList.)
	var staticRefreshers = [];

	var resolveWindowTitle = function()
	{
		if (opts.windowTitleKey)
		{
			return mxResources.get(opts.windowTitleKey, null,
				opts.windowTitleFallback || 'Animation');
		}
		// Default title — page-mode opens via Edit > Page Setup > Edit;
		// the section there is labelled "Animation", so reuse that
		// resource to keep the wording consistent.
		return mxResources.get('animation');
	};

	var div = document.createElement('div');
	div.className = 'geAnimationDialog';
	div.style.cssText = 'padding:18px;box-sizing:border-box;height:100%;' +
		'display:flex;flex-direction:column;font-size:13px;overflow:hidden;' +
		'color:light-dark(var(--strong-text-color), var(--dark-strong-text-color))';

	// Optional title row — only rendered for action mode (opts.showTitle).
	// Lets the user attach a human-readable label to a custom action, which
	// the host (e.g. Edit Link dialog) shows in place of the action chip's
	// generic summary.
	var titleInput = null;
	var titleLabel = null;
	if (opts.showTitle)
	{
		var titleRow = document.createElement('div');
		titleRow.style.cssText = 'display:flex;align-items:center;gap:8px;' +
			'margin-bottom:8px;flex:0 0 auto';

		titleLabel = document.createElement('span');
		titleLabel.style.cssText = 'font-weight:600;flex:0 0 auto';
		var applyTitleLabel = function()
		{
			titleLabel.textContent = '';
			mxUtils.write(titleLabel,
				mxResources.get('title') + ':');
		};
		applyTitleLabel();
		staticRefreshers.push(applyTitleLabel);
		titleRow.appendChild(titleLabel);

		titleInput = document.createElement('input');
		titleInput.type = 'text';
		titleInput.style.cssText = 'flex:1;padding:4px 6px;' +
			'border:1px solid light-dark(var(--field-border-color), var(--dark-field-border-color));border-radius:4px;' +
			'background:light-dark(var(--field-color), var(--dark-field-color));' +
			'color:light-dark(var(--strong-text-color), var(--dark-strong-text-color))';
		var applyTitlePlaceholder = function()
		{
			titleInput.placeholder = mxResources.get('optional');
			titleInput.title = mxResources.get('title');
		};
		applyTitlePlaceholder();
		staticRefreshers.push(applyTitlePlaceholder);

		titleRow.appendChild(titleInput);
		div.appendChild(titleRow);
	}

	// Header row layout (page mode):
	//   Loop (left) | Enabled (centered) | Edit Text (right)
	// Action mode (custom links) has only Edit Text on the right with a
	// leading spacer — the other two controls don't apply.
	var listHeader = document.createElement('div');
	listHeader.style.cssText = 'display:flex;align-items:center;' +
		'justify-content:space-between;margin-bottom:6px;flex:0 0 auto';

	// Shared layout for the three header checkbox labels — the muted
	// font comes from .geDialogHint.
	var headerLabelCss = 'display:flex;align-items:center;gap:4px;' +
		'cursor:pointer';

	// Loop checkbox — only meaningful in page mode (chromeless playback
	// reads the loop flag from the file). Action mode (custom links) is
	// always one-shot — adding loop there would loop forever once a user
	// clicks the link, which is never what they want.
	var loopCheckbox = null;
	// Disabled checkbox — gates chromeless autoplay. Checked = the steps
	// stay attached to the page but don't autoplay (a temporary off-switch
	// without deleting the script). The JSON field is `enabled` (default
	// true); this checkbox is its inverse, reusing the pre-existing
	// `disabled` resource. Unchecked by default.
	var disabledCheckbox = null;

	if (kind == 'page')
	{
		var loopLabel = document.createElement('label');
		loopLabel.className = 'geDialogHint';
		loopLabel.style.cssText = headerLabelCss;
		loopCheckbox = document.createElement('input');
		loopCheckbox.type = 'checkbox';
		loopCheckbox.style.margin = '0';
		loopLabel.appendChild(loopCheckbox);
		var loopText = document.createElement('span');
		var applyLoopText = function()
		{
			loopText.textContent = '';
			mxUtils.write(loopText, mxResources.get('loop'));
		};
		applyLoopText();
		staticRefreshers.push(applyLoopText);
		loopLabel.appendChild(loopText);
		listHeader.appendChild(loopLabel);

		// Disabled checkbox — centered between Loop and Edit Text. Wrapped
		// in flex:1 + justify-content:center so it sits in the middle
		// regardless of the side labels' widths.
		var disabledWrap = document.createElement('span');
		disabledWrap.style.cssText = 'flex:1;display:flex;' +
			'justify-content:center';
		var disabledLabel = document.createElement('label');
		disabledLabel.className = 'geDialogHint';
		disabledLabel.style.cssText = headerLabelCss;
		disabledCheckbox = document.createElement('input');
		disabledCheckbox.type = 'checkbox';
		disabledCheckbox.style.margin = '0';
		disabledLabel.appendChild(disabledCheckbox);
		var disabledText = document.createElement('span');
		var applyDisabledText = function()
		{
			disabledText.textContent = '';
			mxUtils.write(disabledText, mxResources.get('disabled',
				null, 'Disabled'));
		};
		applyDisabledText();
		staticRefreshers.push(applyDisabledText);
		disabledLabel.appendChild(disabledText);
		disabledWrap.appendChild(disabledLabel);
		listHeader.appendChild(disabledWrap);
	}
	else
	{
		// Pad the left side so the right-aligned Edit Text checkbox keeps
		// its position (flex justify-content: space-between needs at least
		// two children to look right).
		var spacer = document.createElement('span');
		listHeader.appendChild(spacer);
	}

	var advancedLabel = document.createElement('label');
	advancedLabel.className = 'geDialogHint';
	advancedLabel.style.cssText = headerLabelCss;
	var advancedCheckbox = document.createElement('input');
	advancedCheckbox.type = 'checkbox';
	advancedCheckbox.style.margin = '0';
	advancedLabel.appendChild(advancedCheckbox);
	var advancedText = document.createElement('span');
	var applyAdvancedText = function()
	{
		advancedText.textContent = '';
		mxUtils.write(advancedText, mxResources.get('editText',
			null, 'Edit Text'));
	};
	applyAdvancedText();
	staticRefreshers.push(applyAdvancedText);
	advancedLabel.appendChild(advancedText);
	listHeader.appendChild(advancedLabel);

	div.appendChild(listHeader);

	// Structured step list view (default). flex:1 1 0 with min-height:0 lets
	// it expand to fill the available space without being capped — the
	// dialog gets a real resize handle and this is the area that absorbs it.
	var stepList = document.createElement('div');
	stepList.style.cssText = 'flex:1 1 0;min-height:0;' +
		// overflow:auto (not just overflow-y) so a horizontal scrollbar
		// appears when rows are wider than the dialog — keeps the chip
		// and the right-aligned inputs both visible instead of letting
		// the inputs slide into the chip's space.
		'overflow:auto;padding:4px;box-sizing:border-box;' +
		// One grid column as wide as the list so every row gets the same
		// width and the right-hand inputs and the preview button line up
		// in one column. Rows wrap their fields instead of widening the
		// column: as wide as the widest row, a row with style fields
		// pushed its fields and every preview button behind a horizontal
		// scrollbar that was easy to miss (Kym, 2026-09-28).
		'display:grid;grid-template-columns:minmax(0,1fr);' +
		'align-content:start;' +
		'border:1px solid light-dark(var(--field-border-color), var(--dark-field-border-color));border-radius:6px;' +
		'background:light-dark(var(--field-color), var(--dark-field-color))';
	// Contain row-reorder drag events — otherwise dragover bubbles to
	// the mxGraph canvas, which highlights as if a cell were being dropped.
	containDragEvents(stepList);
	div.appendChild(stepList);

	// Chrome fires the change of a field that has the focus while renderList
	// removes its row, so after the steps changed: Delete or Duplicate in
	// the … of a card in Fusion leaves the focus in the field. Its handler
	// holds the index of its step from before the change, so it wrote into
	// the step that is now at that index, or threw where there was none
	// (client error log, 32.8.3). The fields commit on input, so the change
	// of a row that is removed is stopped before it reaches the field.
	var removingRows = false;

	stepList.addEventListener('change', function(evt)
	{
		if (removingRows)
		{
			evt.stopPropagation();
		}
	}, true);

	// Raw textarea (toggled via advanced checkbox). Same flex behavior.
	var list = document.createElement('textarea');
	list.spellcheck = false;
	list.style.cssText = 'display:none;width:100%;flex:1 1 0;min-height:0;' +
		'resize:none;font-family:monospace;font-size:12px;' +
		'padding:8px;box-sizing:border-box;' +
		'border:1px solid light-dark(var(--field-border-color), var(--dark-field-border-color));border-radius:6px;' +
		'background:light-dark(var(--field-color), var(--dark-field-color));' +
		'color:light-dark(var(--strong-text-color), var(--dark-strong-text-color))';
	div.appendChild(list);

	// Reflects the Disabled checkbox in the rest of the dialog: the step
	// list is dimmed and Loop is switched off and greyed, so an animation
	// that won't play can't be mistaken for one that will — the lone
	// checkbox was too easy to overlook (Kym, 2026-09-18). The steps stay
	// editable and previewable, which is the point of the off-switch.
	var updateDisabledState = function()
	{
		if (disabledCheckbox == null) return;

		var off = disabledCheckbox.checked;
		stepList.classList.toggle('geAnimationDisabledArea', off);
		list.classList.toggle('geAnimationDisabledArea', off);

		if (loopCheckbox != null)
		{
			loopCheckbox.disabled = off;
			loopLabel.classList.toggle('geAnimationDisabledArea', off);
			loopLabel.style.cursor = (off) ? 'default' : 'pointer';
		}
	};

	// Inline validation message for advanced (raw JSON) mode. Shown when the
	// textarea fails to parse so an invalid edit is visibly rejected instead
	// of being silently dropped — parseAnimationData now throws on malformed
	// JSON, and without this the user gets no feedback at all.
	var jsonError = document.createElement('div');
	jsonError.style.cssText = 'display:none;flex:0 0 auto;margin-top:6px;' +
		'padding:6px 8px;border-radius:6px;font-size:12px;' +
		'background:light-dark(#fde7e9,#3a1d1f);' +
		'color:light-dark(#b3261e,#ffb4ab);' +
		'border:1px solid light-dark(#f1aeb5,#7a2e2e);' +
		'white-space:pre-wrap;word-break:break-word';
	div.appendChild(jsonError);

	// True while the advanced-mode textarea last parsed cleanly. Save is
	// blocked when false so we never silently commit the last valid state
	// behind a textarea showing something different.
	var jsonValid = true;

	var showJsonError = function(msg)
	{
		jsonValid = (msg == null);
		jsonError.style.display = (msg == null) ? 'none' : 'block';
		if (msg != null) jsonError.textContent = msg;
	};

	// Formats a JSON parse error for the inline message. Engines that
	// only report a character offset (V8's "at position N") get the
	// offset resolved to a line/column against the textarea content —
	// a raw offset is useless in a multi-line script. Messages that
	// already carry line info (Firefox, newer V8) pass through as is.
	var describeJsonError = function(text, e)
	{
		var msg = (e != null && e.message != null) ? e.message : String(e);

		if (!(/line \d+/i.test(msg)))
		{
			var m = msg.match(/at position (\d+)/i);

			if (m != null)
			{
				var pos = Math.min(parseInt(m[1], 10), text.length);
				var head = text.substring(0, pos).split('\n');
				msg += ' (line ' + head.length + ' column ' +
					(head[head.length - 1].length + 1) + ')';
			}
		}

		return mxResources.get('error') + ': ' + msg;
	};

	// Validates the current textarea content and updates the inline error.
	var validateTextarea = function()
	{
		try
		{
			Editor.parseAnimationData(list.value);
			showJsonError(null);
		}
		catch (e)
		{
			showJsonError(describeJsonError(list.value, e));
		}
	};

	// Internal state: the canonical JSON {steps:[...]} array. The textarea
	// (advanced mode) shows a pretty-printed copy of this; mutations always
	// go through setData() which re-renders and syncs the textarea.
	var data = {steps: []};
	var currentRoot = graph.getModel().getRoot();

	var clone = function(o)
	{
		return JSON.parse(JSON.stringify(o));
	};

	// Loads initial data from the right source for our editing mode.
	var loadFromContext = function()
	{
		if (kind == 'page')
		{
			var raw = graph.getAttributeForCell(currentRoot, 'animation');

			try
			{
				data = Editor.parseAnimationData(raw);
			}
			catch (e)
			{
				// Malformed JSON in the stored attribute — start empty
				// rather than failing to open the dialog.
				data = Editor.parseAnimationData(null);
			}
		}
		else
		{
			// 'action' mode — caller supplies the initial state as either
			// a bare steps array (legacy) or a `{title?, steps}` object.
			var init = opts.initial;
			if (Array.isArray(init))
			{
				data = {steps: clone(init)};
			}
			else if (init != null && typeof init == 'object')
			{
				data = clone(init);
			}
			else
			{
				data = {steps: []};
			}
		}

		if (data.steps == null)
		{
			data.steps = [];
		}

		// Action mode has no Loop / Disabled checkboxes (custom links are
		// one-shot triggers and don't have an autoplay gate) — strip any
		// stray values that may have leaked in via the host so the saved
		// payload stays clean.
		if (kind != 'page')
		{
			if (data.loop != null) delete data.loop;
			if (data.enabled != null) delete data.enabled;
		}

		list.value = JSON.stringify(data, null, 2);
		if (titleInput != null) titleInput.value = data.title || '';
		// Sync the Loop and Disabled checkboxes to the loaded state.
		// parseAnimationData normalizes both to booleans (true when
		// missing); for hand-built JSON without normalization, treat
		// undefined as enabled. The Disabled checkbox is the inverse of
		// the `enabled` field.
		if (loopCheckbox != null)
		{
			loopCheckbox.checked = (data.loop == null) ? true : !!data.loop;
		}
		if (disabledCheckbox != null)
		{
			disabledCheckbox.checked = (data.enabled == null) ? false :
				!data.enabled;
		}

		updateDisabledState();
	};

	loadFromContext();

	// Dirty tracking — any mutation flips the flag; Apply / Share clears it.
	// When dirty, Apply gets the primary-button style as a visual nudge.
	var dirty = false;
	var applyBtn = null;
	var previewBtn = null;

	// Called with the new state after each change of the dirty flag (the
	// panel of Simple Modern writes every change at once, see controls)
	var dirtyListener = null;

	var setDirty = function(value)
	{
		dirty = value;

		if (applyBtn != null)
		{
			applyBtn.className = 'geBtn' + (dirty ? ' gePrimaryBtn' : '');
		}

		if (previewBtn != null)
		{
			previewBtn.className = 'geBtn' + (dirty ? '' : ' gePrimaryBtn');
		}

		if (dirtyListener != null)
		{
			dirtyListener(value);
		}
	};

	// Disabled checkbox change handler — same pattern as Loop below. The
	// checkbox is the inverse of the `enabled` field (checked = disabled).
	if (disabledCheckbox != null)
	{
		disabledCheckbox.addEventListener('change', function()
		{
			data.enabled = !disabledCheckbox.checked;
			list.value = JSON.stringify(data, null, 2);
			updateDisabledState();
			setDirty(true);
		});
	}

	// Loop checkbox change handler — wired after setDirty is defined so it
	// can flip the dirty flag without a forward reference.
	if (loopCheckbox != null)
	{
		loopCheckbox.addEventListener('change', function()
		{
			data.loop = !!loopCheckbox.checked;
			// Keep the raw textarea in sync — `setData` doesn't fire for
			// this checkbox since it isn't a step mutation.
			list.value = JSON.stringify(data, null, 2);
			setDirty(true);
		});
	}

	// Title input change handler — wired after setDirty is defined so the
	// input flips the dirty flag without a forward reference.
	if (titleInput != null)
	{
		titleInput.addEventListener('input', function()
		{
			if (titleInput.value) data.title = titleInput.value;
			else delete data.title;
			setDirty(true);
		});

		// Enter in the title input = Save. `applyBtn` is created later
		// in the function; by the time the user actually hits Enter,
		// the click() call resolves to the real button (which runs
		// applyChanges + closes the window). Shift+Enter / IME composing
		// keystrokes are ignored.
		titleInput.addEventListener('keydown', function(e)
		{
			if (e.keyCode === 13 && !e.shiftKey && !e.isComposing &&
				applyBtn != null)
			{
				e.preventDefault();
				applyBtn.click();
			}
		});
	}

	// ============================================================
	// Step / selector helpers
	// ============================================================

	// Recognized action keys, in the order we check for them when deciding
	// how to render a step. A step is allowed to have multiple keys (= parallel
	// effects within that step), but the UI keys its display off the first one.
	// Same vocabulary as CustomActionDialog.SCHEMAS so every custom-action
	// type works as an animation step.
	var STEP_KEYS = ['wait', 'fadeIn', 'fadeOut', 'fadeTo', 'opacity',
		'wipeIn', 'wipeOut', 'popIn', 'popOut', 'flow',
		'toggle', 'show', 'hide', 'select', 'style', 'toggleStyle',
		'highlight', 'scroll', 'viewbox', 'open', 'explore', 'tags'];

	var getStepKey = function(step)
	{
		for (var i = 0; i < STEP_KEYS.length; i++)
		{
			if (step[STEP_KEYS[i]] !== undefined) return STEP_KEYS[i];
		}

		return null;
	};

	// Returns the selector sub-object (cells/tags/excludeCells/params) for the
	// step's primary action key. null for wait (no cell parameter) and for
	// unknown shapes.
	var getStepSel = function(step)
	{
		var key = getStepKey(step);

		if (key == null || key == 'wait') return null;

		return step[key];
	};

	// Returns the first cell whose link is edited, or null. Explore runs
	// for the shape with the link only, which the preview does not pass to
	// executeCustomActions (cell == null keeps the preview transient).
	var getLinkCell = function()
	{
		var cells = (kind != 'page') ? opts.cells : null;

		return (cells != null && cells.length > 0 &&
			graph.model.contains(cells[0])) ? cells[0] : null;
	};

	// Opens the explorer of the first explore step in the given steps for
	// the cell whose link is edited.
	var previewExplore = function(steps)
	{
		var cell = getLinkCell();

		for (var i = 0; i < steps.length && cell != null; i++)
		{
			if (steps[i] != null && steps[i].explore != null)
			{
				Graph.exploreFromCell(graph, cell, steps[i].explore);
				break;
			}
		}
	};

	// Display name + icon for a step. fadeTo with value 1 or 0 is shown as
	// Fade In / Fade Out so common cases get familiar labels.
	var stepLabel = function(step)
	{
		var key = getStepKey(step);
		var T = function(k, dflt) { return mxResources.get(k, null, dflt); };

		// fadeTo collapses to Fade In / Fade Out at the boundary values so
		// merged step labels stay consistent with what the engine produces.
		if (key == 'fadeTo')
		{
			var v = step.fadeTo.value;
			if (v === 1) return {icon: 'transition_fade', text: T('fadeIn', 'Fade In')};
			if (v === 0) return {icon: 'transition_dissolve', text: T('fadeOut', 'Fade Out')};
			return {icon: 'invert_colors', text: T('fadeTo', 'Fade To')};
		}

		// Flow direction surfaces in the label so the row is readable
		// without inspecting the inline select control.
		if (key == 'flow')
		{
			if (step.flow.start === true) return {icon: 'conversion_path', text: T('flowOn', 'Flow On')};
			if (step.flow.start === false) return {icon: 'conversion_path_off', text: T('flowOff', 'Flow Off')};
			return {icon: 'conversion_path', text: T('flowToggle', 'Flow Toggle')};
		}

		// Generic fallback: read icon/label from the SCHEMAS catalogue so
		// any action type (highlight, viewbox, scroll, etc.) renders with
		// the same visual identity it has in the CustomActionDialog. If
		// the schema declares a `labelKey`, that resource is looked up
		// instead of the action key — lets actions share a generic label
		// (e.g. viewbox → `view`) without shipping a dedicated string.
		var schema = (key != null) ? CustomActionDialog.SCHEMAS[key] : null;
		if (schema != null)
		{
			return {icon: schema.icon || '?',
				text: T(schema.labelKey || key, schema.label || key)};
		}

		return {icon: '?', text: key || '?'};
	};

	var cellLabel = function(ref)
	{
		// "*" matches every animatable cell. "all" was the legacy keyword and
		// still works unless a real cell is literally named "all".
		if (ref == '*' || (ref == 'all' && graph.getModel().getCell('all') == null))
		{
			return mxResources.get('allCells');
		}

		var cell = graph.getModel().getCell(ref);

		if (cell == null)
		{
			return ref + ' (?)';
		}

		var label = graph.convertValueToString(cell);
		label = (label || '').replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();

		return label != '' ? label : ref;
	};

	// Renders the selector (cells + tags) as a compact human-readable string.
	// Truncates the cell list at 3 names; tag chips are shown as "tag: foo".
	var formatSelectorText = function(sel)
	{
		if (sel == null) return '';

		var parts = [];

		if (Array.isArray(sel.cells) && sel.cells.length > 0)
		{
			var hasWildcard = false;
			var ids = [];

			for (var i = 0; i < sel.cells.length; i++)
			{
				if (sel.cells[i] == '*' ||
					(sel.cells[i] == 'all' && graph.getModel().getCell('all') == null))
				{
					hasWildcard = true;
				}
				else
				{
					ids.push(sel.cells[i]);
				}
			}

			if (hasWildcard)
			{
				parts.push(mxResources.get('allCells'));
			}

			if (ids.length > 0)
			{
				var names = [];
				for (var i = 0; i < Math.min(ids.length, 3); i++)
				{
					names.push(cellLabel(ids[i]));
				}
				var s = names.join(', ');
				if (ids.length > 3) s += ', … +' + (ids.length - 3);
				parts.push(s);
			}
		}

		if (Array.isArray(sel.tags) && sel.tags.length > 0)
		{
			parts.push(mxResources.get('tag') + ': ' +
				sel.tags.join(', '));
		}

		if (Array.isArray(sel.layers) && sel.layers.length > 0)
		{
			var layerNames = [];
			for (var i = 0; i < sel.layers.length; i++)
			{
				var cell = graph.getModel().getCell(sel.layers[i]);
				if (cell != null)
				{
					var n = graph.convertValueToString(cell);
					layerNames.push((n != null && n !== '') ? n : sel.layers[i]);
				}
				else layerNames.push(sel.layers[i]);
			}
			parts.push(mxResources.get('layer') + ': ' +
				layerNames.join(', '));
		}

		if (sel.descendants === true)
		{
			parts.push(mxResources.get('descendants'));
		}

		return parts.join(', ') || '—';
	};

	// ============================================================
	// State accessors / mutations
	// ============================================================

	// Pretty-prints the current state into the textarea (advanced mode).
	var syncTextarea = function()
	{
		list.value = JSON.stringify(data, null, 2);
	};

	// Refreshes both views after mutating data.steps directly. Use this
	// for structural changes (add/remove/reorder steps, chip visibility
	// changes) where the row DOM needs to be rebuilt.
	var refresh = function()
	{
		syncTextarea();
		setDirty(true);
		renderList();
	};

	// Lighter-weight variant: syncs the textarea and dirty flag but
	// does NOT rebuild the row list. Use for inline field edits so the
	// active input doesn't get destroyed mid-keystroke (which would
	// otherwise drop focus — e.g. typing in highlight's opacity field).
	var syncOnly = function()
	{
		syncTextarea();
		setDirty(true);
		updateImmediateToggles();
	};

	// Explore opens the explorer over the diagram, so an action explores
	// once and last: the steps after it would run behind the explorer (Kym,
	// 2026-10-22). Moves the given explore step, eg. the one that was in the
	// list before a paste, or else the first one to the end and removes the
	// others. The selection stays on the same steps. The picker offers no
	// second one (see renderList), this is for steps that are added after
	// the explore step, pasted, duplicated or moved.
	var keepExploreLast = function(keep)
	{
		var selected = selectionOrder().map(function(index)
		{
			return data.steps[index];
		});
		var anchor = (selectionAnchor != null) ? data.steps[selectionAnchor] : null;
		var explore = null;
		var steps = [];

		for (var i = 0; i < data.steps.length; i++)
		{
			if (data.steps[i] != null && data.steps[i].explore != null)
			{
				if (explore == null || data.steps[i] == keep)
				{
					explore = data.steps[i];
				}
			}
			else
			{
				steps.push(data.steps[i]);
			}
		}

		if (explore != null)
		{
			steps.push(explore);
			Array.prototype.splice.apply(data.steps,
				[0, data.steps.length].concat(steps));
			selectedSteps.clear();

			for (var i = 0; i < selected.length; i++)
			{
				var index = data.steps.indexOf(selected[i]);

				if (index >= 0)
				{
					selectedSteps.add(index);
				}
			}

			selectionAnchor = (anchor != null && data.steps.indexOf(anchor) >= 0) ?
				data.steps.indexOf(anchor) : null;
		}
	};

	// Option of the picker that adds an explore step (see keepExploreLast)
	var exploreOption = null;

	var updateExploreOption = function()
	{
		if (exploreOption != null)
		{
			exploreOption.disabled = data.steps.some(function(step)
			{
				return step != null && step.explore != null;
			});
		}
	};

	// Convenience: append a step and scroll into view.
	var appendStep = function(step)
	{
		data.steps.push(step);
		keepExploreLast();
		refresh();
		stepList.scrollTop = stepList.scrollHeight;
	};

	// ============================================================
	// Step selection + copy/paste/duplicate [jgraph/drawio#5672]
	// ============================================================

	// Selector objects whose `cells` list was seeded from the canvas
	// selection when the step was added, rather than picked deliberately.
	// Switching such a step to layers or tags replaces the seed instead of
	// adding to it — the union is what the engine does, but nobody asks
	// for it by changing the target right after adding the step (Kym,
	// 2026-09-18). Any explicit edit of the cells chip drops the mark, so
	// a list the user set themselves is never taken away.
	var seededSelectors = new WeakSet();

	// Indices into data.steps of the rows whose selection checkbox is
	// on. Structural mutations clear the indices (delete, reorder,
	// Delete All, raw-JSON edits, page switch; paste/duplicate re-select
	// the inserted block) — they would otherwise go stale.
	var selectedSteps = new Set();

	// Last explicitly toggled index — the range end for shift-click.
	var selectionAnchor = null;

	// Toolbar buttons (created next to the Add picker below); their
	// enabled state tracks the selection and the shared clipboard.
	var copyBtnRef = null;
	var pasteBtnRef = null;
	var duplicateBtnRef = null;
	var deleteBtnRef = null;

	var setEditBtnEnabled = function(b, enabled)
	{
		if (b == null) return;
		b.disabled = !enabled;
		b.style.opacity = (enabled) ? '' : '0.3';
		b.style.cursor = (enabled) ? 'pointer' : 'default';
	};

	// Pulses a toolbar button once; called by all four step edit actions
	// (button click and keyboard shortcut alike). Copy is otherwise
	// silent whenever the clipboard already held something — the Paste
	// button is enabled either way, so nothing on screen said the copy
	// happened (Kym, 2026-09-18).
	var flashEditButton = function(b)
	{
		if (b == null) return;

		b.classList.remove('geAnimationBtnFlash');

		// Reading a layout property flushes the class removal, so
		// re-adding it below starts a new pulse instead of continuing
		// the finished one (which would show nothing). The read is done
		// in the condition so the compiler can't drop it as unused.
		if (b.offsetWidth >= 0)
		{
			b.classList.add('geAnimationBtnFlash');
		}
	};

	var updateEditButtons = function()
	{
		var clip = AnimationDialog.stepsClipboard;
		setEditBtnEnabled(copyBtnRef, selectedSteps.size > 0);
		setEditBtnEnabled(duplicateBtnRef, selectedSteps.size > 0);
		setEditBtnEnabled(deleteBtnRef, selectedSteps.size > 0);
		setEditBtnEnabled(pasteBtnRef, clip != null && clip.length > 0);
	};

	// Applies selection highlight + checkbox state to the existing rows
	// without rebuilding them (keeps focused inputs alive).
	var renderSelection = function()
	{
		var rows = stepList.querySelectorAll('[data-step-idx]');

		for (var i = 0; i < rows.length; i++)
		{
			var rowIdx = parseInt(rows[i].getAttribute('data-step-idx'), 10);
			var on = selectedSteps.has(rowIdx);
			rows[i].classList.toggle('geAnimationStepSelected', on);
			var cb = rows[i].querySelector('input[data-step-select]');
			if (cb != null) cb.checked = on;
		}

		updateEditButtons();
	};

	// Selected indices in list order.
	var selectionOrder = function()
	{
		return Array.from(selectedSteps).sort(function(a, b)
		{
			return a - b;
		});
	};

	// Copies the selected steps (in list order) to the clipboard shared
	// by every AnimationDialog / CustomActionDialog in this session, so
	// sequences can be pasted into another page's animation or a cell
	// action. Also mirrors the JSON to the system clipboard for pasting
	// into the Edit Text view or elsewhere (best effort).
	var copySelection = function()
	{
		if (selectedSteps.size == 0) return;

		var order = selectionOrder();
		var steps = [];

		for (var i = 0; i < order.length; i++)
		{
			steps.push(clone(data.steps[order[i]]));
		}

		AnimationDialog.stepsClipboard = steps;

		if (navigator.clipboard != null &&
			navigator.clipboard.writeText != null)
		{
			navigator.clipboard.writeText(JSON.stringify(steps, null, 2))
				['catch'](function() { /* ignored */ });
		}

		updateEditButtons();
		flashEditButton(copyBtnRef);
	};

	// Inserts clones of the given steps at the given index and selects
	// the inserted block, so the result is visible and can be moved,
	// deleted or re-copied immediately.
	var insertSteps = function(steps, at)
	{
		// Pasted explore steps do not replace the one in the list
		var existing = null;

		for (var i = 0; i < data.steps.length && existing == null; i++)
		{
			if (data.steps[i] != null && data.steps[i].explore != null)
			{
				existing = data.steps[i];
			}
		}

		var clones = clone(steps);
		Array.prototype.splice.apply(data.steps, [at, 0].concat(clones));
		keepExploreLast(existing);

		selectedSteps.clear();
		selectionAnchor = null;

		for (var i = 0; i < clones.length; i++)
		{
			var index = data.steps.indexOf(clones[i]);

			if (index >= 0)
			{
				selectedSteps.add(index);
				selectionAnchor = (selectionAnchor == null) ? index :
					Math.min(selectionAnchor, index);
			}
		}

		refresh();

		var row = stepList.querySelector('[data-step-idx="' +
			selectionAnchor + '"]');
		if (row != null && row.scrollIntoView != null)
		{
			row.scrollIntoView({block: 'nearest'});
		}
	};

	// Paste target: after the selected block if there is one, else at
	// the end of the list.
	var pasteSteps = function()
	{
		var clip = AnimationDialog.stepsClipboard;
		if (clip == null || clip.length == 0) return;

		var order = selectionOrder();
		var at = (order.length > 0) ?
			order[order.length - 1] + 1 : data.steps.length;
		insertSteps(clip, at);
		flashEditButton(pasteBtnRef);
	};

	// Duplicate: copy of the selected block inserted right behind it,
	// without touching the clipboard.
	var duplicateSelection = function()
	{
		if (selectedSteps.size == 0) return;

		var order = selectionOrder();
		var steps = [];

		for (var i = 0; i < order.length; i++)
		{
			steps.push(data.steps[order[i]]);
		}

		insertSteps(steps, order[order.length - 1] + 1);
		flashEditButton(duplicateBtnRef);
	};

	// Delete: removes the selected steps. This is the only way to delete
	// individual steps — the rows carry no per-row delete icon.
	var deleteSelection = function()
	{
		if (selectedSteps.size == 0) return;

		var order = selectionOrder();

		for (var i = order.length - 1; i >= 0; i--)
		{
			data.steps.splice(order[i], 1);
		}

		selectedSteps.clear();
		selectionAnchor = null;
		refresh();
		flashEditButton(deleteBtnRef);
	};

	// ============================================================
	// Drag-and-drop
	// ============================================================

	// Drag state — sourceIndex into data.steps. Cleared on dragend.
	var dragState = null;

	var makeDragHandle = function(row, index)
	{
		var handle = document.createElement('span');
		addStepClass(handle, 'geAnimationStepHandle');
		handle.style.cssText = 'flex:0 0 16px;display:inline-flex;' +
			'justify-content:center;color:light-dark(#86868b,#86868b);' +
			'cursor:grab;user-select:none';
		handle.title = mxResources.get('reorder');
		handle.appendChild(CustomActionDialog.createIcon('drag_indicator', 16));

		handle.addEventListener('mousedown', function()
		{
			row.draggable = true;
		});

		handle.addEventListener('mouseup', function()
		{
			row.draggable = false;
		});

		row.addEventListener('dragstart', function(e)
		{
			dragState = {sourceIndex: index};

			// Drag events created by scripts may have no dataTransfer
			if (e.dataTransfer != null)
			{
				e.dataTransfer.effectAllowed = 'move';
				e.dataTransfer.setData('text/plain', 'animstep');
			}

			row.style.opacity = '0.4';
		});

		row.addEventListener('dragend', function()
		{
			row.draggable = false;
			row.style.opacity = '';
			var rows = stepList.querySelectorAll('div');
			for (var i = 0; i < rows.length; i++)
			{
				rows[i].style.borderTop = '';
				rows[i].style.borderBottom = '';
			}
			dragState = null;
		});

		return handle;
	};

	var attachDropTarget = function(row, targetIndex)
	{
		row.addEventListener('dragover', function(e)
		{
			if (dragState == null) return;

			var rect = row.getBoundingClientRect();
			var insertAfter = e.clientY > rect.top + rect.height / 2;
			var insertAt = insertAfter ? targetIndex + 1 : targetIndex;
			var s = dragState.sourceIndex;

			// No-op zone: dropping in the slot the source already occupies.
			if (insertAt == s || insertAt == s + 1)
			{
				row.style.borderTop = '';
				row.style.borderBottom = '';
				return;
			}

			e.preventDefault();

			if (e.dataTransfer != null)
			{
				e.dataTransfer.dropEffect = 'move';
			}

			row._dropInsertAt = insertAt;

			var color = 'light-dark(var(--focus-color), var(--dark-focus-color))';

			if (insertAfter)
			{
				row.style.borderTop = '';
				row.style.borderBottom = '2px solid ' + color;
			}
			else
			{
				row.style.borderBottom = '';
				row.style.borderTop = '2px solid ' + color;
			}
		});

		row.addEventListener('dragleave', function()
		{
			row.style.borderTop = '';
			row.style.borderBottom = '';
		});

		row.addEventListener('drop', function(e)
		{
			if (dragState == null) return;
			e.preventDefault();
			e.stopPropagation();
			row.style.borderTop = '';
			row.style.borderBottom = '';

			var s = dragState.sourceIndex;
			var insertAt = (row._dropInsertAt != null) ?
				row._dropInsertAt : targetIndex;

			if (insertAt == s || insertAt == s + 1) return;

			var step = data.steps.splice(s, 1)[0];
			if (s < insertAt) insertAt--;
			data.steps.splice(insertAt, 0, step);
			keepExploreLast();
			// Reorder shifts an arbitrary span of indices — drop the
			// selection instead of remapping it.
			selectedSteps.clear();
			selectionAnchor = null;
			refresh();
		});
	};

	// Shared button factory — keeps row icons consistent. enabled=false renders
	// a dimmed non-clickable button (used for ↑ on the first row, ↓ on the last).
	var makeIconButton = function(label, title, enabled, fn)
	{
		var b = document.createElement('button');
		b.type = 'button';
		b.title = title;
		// The width as well as the flex basis: Safari sizes a flex
		// container from its items' widths, not their bases, and took
		// the ▶ button as 19px, so a step row's field group came out
		// too narrow and wrapped ▶ onto a line of its own.
		b.style.cssText = 'flex:0 0 22px;width:22px;height:22px;' +
			'line-height:1;padding:0;box-sizing:border-box;' +
			'border:1px solid light-dark(var(--field-border-color), var(--dark-field-border-color));border-radius:3px;' +
			'background:transparent;cursor:pointer;font-size:14px;' +
			'color:light-dark(var(--strong-text-color), var(--dark-strong-text-color))';

		if (!enabled)
		{
			b.disabled = true;
			b.style.opacity = '0.3';
			b.style.cursor = 'default';
		}

		mxUtils.write(b, label);

		if (enabled)
		{
			b.addEventListener('click', fn);
		}

		return b;
	};

	// Variant of makeIconButton with a CustomActionDialog.ICONS icon.
	var makeSvgButton = function(name, title, fn)
	{
		var b = makeIconButton('', title, true, fn);
		b.style.display = 'inline-flex';
		b.style.alignItems = 'center';
		b.style.justifyContent = 'center';
		b.appendChild(CustomActionDialog.createIcon(name, 16));
		return b;
	};

	// Image-icon variant of makeIconButton (uses <img> child).
	var makeImgButton = function(src, title, fn)
	{
		var b = makeIconButton('', title, true, fn);
		var img = document.createElement('img');
		img.className = 'geAdaptiveAsset';
		img.setAttribute('src', src);
		img.style.cssText = 'width:14px;height:14px;vertical-align:middle';
		b.appendChild(img);
		return b;
	};

	// Common number-input styling for inline parameter editing.
	var inlineNumberInput = function(value, opts)
	{
		opts = opts || {};
		var inp = document.createElement('input');
		inp.type = 'number';
		if (opts.min != null) inp.min = opts.min;
		if (opts.max != null) inp.max = opts.max;
		if (opts.step != null) inp.step = opts.step;
		if (opts.placeholder != null) inp.placeholder = opts.placeholder;
		if (value != null) inp.value = value;
		// Hide the native spinner buttons — they ate ~16-20px of the
		// declared width on WebKit/Firefox, making the visible editable
		// area uselessly small. The .geNoSpin class (installed in
		// installCustomActionStyles) zeroes the appearance on both engines.
		inp.className = 'geNoSpin';
		// No inline width — .geNoSpin caps everything at 60px and lets
		// the browser size to the natural content. Per-field `opts.width`
		// hints from the schemas are ignored.
		inp.style.cssText = 'padding:2px 4px;' +
			'border:1px solid light-dark(var(--field-border-color), var(--dark-field-border-color));border-radius:3px;' +
			'background:light-dark(var(--field-color), var(--dark-field-color));' +
			'color:light-dark(var(--strong-text-color), var(--dark-strong-text-color))';

		return inp;
	};

	// Appends a "select cells" button. Resolves the step's selector against
	// the graph (cells/tags/excludeCells / wildcard) and selects those cells.
	// Renders the step's cells + tags as polished chips with inline
	// Use Selection / Show on Canvas buttons. Replaces both the old
	// text-only target label and the standalone select-cells button.
	var appendStepSelectors = function(row, idx, key, sel)
	{
		if (sel == null) return;

		var wrap = document.createElement('span');
		addStepClass(wrap, 'geAnimationStepTargets');
		// Never shrinks below its chips: with flex-shrink and min-width:0
		// the chips overflowed a narrowed wrap and the fields and the
		// preview button after it painted over them (Kym, 2026-09-25).
		// The spacer after the chips takes the leftover width instead.
		// Chips wider than the row wrap to more lines inside the group
		// (max-width:100%): cells, layer, tag and excluded chips take
		// ~340px and scrolled the list sideways in the minimum-size
		// dialog.
		wrap.style.cssText = 'display:inline-flex;flex-wrap:wrap;' +
			'align-items:center;flex:0 0 auto;gap:4px 6px;max-width:100%';

		// Helper: getter/setter pair for a specific field on this step's
		// selector object. Mirrors how CustomActionDialog binds chips.
		var bind = function(field)
		{
			return {
				get: function()
				{
					var s = data.steps[idx] && data.steps[idx][key];
					return (s && Array.isArray(s[field])) ? s[field] : null;
				},
				set: function(v)
				{
					var s = data.steps[idx][key];
					if (!s || typeof s != 'object')
					{
						s = data.steps[idx][key] = {};
					}
					if (!v || !v.length) delete s[field];
					else s[field] = v;
					refresh();
				}
			};
		};

		var cellsBind = bind('cells');
		var tagsBind = bind('tags');
		var tagsGetMode = function()
		{
			var s = data.steps[idx] && data.steps[idx][key];
			return (s && s.tagsMatch === 'or') ? 'or' : 'and';
		};
		var tagsSetMode = function(m)
		{
			var s = data.steps[idx][key];
			if (!s || typeof s != 'object')
			{
				s = data.steps[idx][key] = {};
			}
			if (m === 'or') s.tagsMatch = 'or';
			else delete s.tagsMatch;
			refresh();
		};

		var layersBind = bind('layers');

		// Switching the step's target: a cell list that was only seeded
		// from the canvas selection when the step was added is dropped in
		// favor of the layers / tags picked here, so the target changes
		// instead of growing (see seededSelectors). A cell list the user
		// picked themselves is kept — cells + layers is a union the
		// engine supports, and re-adding cells afterwards never clears
		// the layers.
		var takeOverSeededCells = function(value)
		{
			if (!Array.isArray(value) || value.length == 0) return;

			var sel = data.steps[idx][key];

			if (sel != null && typeof sel == 'object' &&
				seededSelectors.has(sel))
			{
				seededSelectors['delete'](sel);
				delete sel.cells;
			}
		};

		var layersSet = function(value)
		{
			takeOverSeededCells(value);
			layersBind.set(value);
		};

		var tagsSet = function(value)
		{
			takeOverSeededCells(value);
			tagsBind.set(value);
		};

		// Any deliberate edit of the cell list settles the question —
		// from here on cells, layers and tags stack up as the engine
		// resolves them.
		var cellsSet = function(value)
		{
			var sel = data.steps[idx][key];

			if (sel != null && typeof sel == 'object')
			{
				seededSelectors['delete'](sel);
			}

			cellsBind.set(value);
		};

		// "Select layers" shows for every cell-targeting action (allowLayers
		// in SCHEMAS); the layer resolves to its contained cells at playback.
		var keySchema = CustomActionDialog.SCHEMAS[key];
		var extraItems = [];

		if (keySchema != null && keySchema.allowLayers)
		{
			extraItems.push({
				// "…" suffix marks items that open a follow-up dialog
				// (the layer picker popover), matching the UI convention
				// used elsewhere in drawio. Appended at the call site so
				// the resource string ("Select layers") can be reused as
				// a popover title without the ellipsis.
				label: mxResources.get('selectLayers') + '…',
				disabled: function()
				{
					return graph.getModel().getChildCount(
						graph.getModel().getRoot()) == 0;
				},
				onClick: function(chipEl)
				{
					selectorChips.openLayerPicker(chipEl,
						layersBind.get, layersSet);
				}
			});
		}

		extraItems.push({
			// "…" suffix — opens the tag picker popover. Same convention
			// as selectLayers above.
			label: mxResources.get('selectByTags',
				null, 'Select by tags') + '…',
			onClick: function(chipEl)
			{
				selectorChips.openTagPicker(chipEl,
					tagsBind.get, tagsSet,
					tagsGetMode, tagsSetMode);
			}
		});

		extraItems.push({
			label: mxResources.get('excludeSelection',
				null, 'Exclude selected cells'),
			disabled: function()
			{
				return graph.getSelectionCount() == 0;
			},
			onClick: function()
			{
				var cells = graph.getSelectionCells();
				if (cells.length == 0) return;
				var s = data.steps[idx][key];
				if (!s || typeof s != 'object')
				{
					s = data.steps[idx][key] = {};
				}
				var existing = Array.isArray(s.excludeCells) ?
					s.excludeCells.slice() : [];
				var seen = {};
				for (var i = 0; i < existing.length; i++)
				{
					seen[existing[i]] = true;
				}
				for (var i = 0; i < cells.length; i++)
				{
					if (!seen[cells[i].id])
					{
						existing.push(cells[i].id);
						seen[cells[i].id] = true;
					}
				}
				s.excludeCells = existing;
				refresh();
			}
		});

		// Toggle for `descendants`: the action also targets everything
		// inside the resolved cells, looked up when it runs (see
		// Graph.getCellsForAction) — so an effect on a group or container
		// reaches its contents and follows children added later, which an
		// explicit list cannot. Off, only the listed cells are affected.
		var hasDescendants = function()
		{
			var s = data.steps[idx][key];
			return s != null && typeof s == 'object' && s.descendants === true;
		};

		extraItems.push({
			label: mxResources.get('descendants'),
			active: hasDescendants(),
			onClick: function()
			{
				var s = data.steps[idx][key];
				if (!s || typeof s != 'object')
				{
					s = data.steps[idx][key] = {};
				}
				if (s.descendants === true) delete s.descendants;
				else s.descendants = true;
				refresh();
			}
		});

		// Cells chip — hosts "Select layers" (when supported), "Select
		// by tags", "Exclude selected cells" and the descendants toggle so
		// the secondary chips stay hidden until populated.
		wrap.appendChild(selectorChips.cellListField('',
			cellsBind.get, cellsSet,
			{allowWildcard: true, extraMenuItems: extraItems,
			 suffix: function()
			 {
				return (hasDescendants()) ?
					' + ' + mxResources.get('descendants') : '';
			 }}));

		// Layers chip only when populated.
		var layersValue = layersBind.get();
		if (Array.isArray(layersValue) && layersValue.length > 0)
		{
			wrap.appendChild(selectorChips.layerListField('',
				layersBind.get, layersSet));
		}

		// Tags chip only when populated.
		var tagsValue = tagsBind.get();
		if (Array.isArray(tagsValue) && tagsValue.length > 0)
		{
			wrap.appendChild(selectorChips.tagListField('',
				tagsBind.get, tagsSet,
				{getMode: tagsGetMode, setMode: tagsSetMode}));
		}

		// Exclude chip only when populated.
		var excludeBind = bind('excludeCells');
		var excludeValue = excludeBind.get();
		if (Array.isArray(excludeValue) && excludeValue.length > 0)
		{
			wrap.appendChild(selectorChips.cellListField('',
				excludeBind.get, excludeBind.set,
				{allowWildcard: false,
				 singularKey: 'excluded', pluralKey: 'excluded',
				 singularFallback: 'Excluded', pluralFallback: 'Excluded'}));
		}

		row.appendChild(wrap);
	};

	// Each JSON step renders as one row — the "cells" array inside a step is
	// inherently parallel, so multi-cell picks already collapse into one entry.
	var renderList = function()
	{
		// Without the changes of the removed rows (see removingRows)
		removingRows = true;

		try
		{
			stepList.innerHTML = '';
		}
		finally
		{
			removingRows = false;
		}

		updateExploreOption();

		if (data.steps.length == 0)
		{
			var empty = document.createElement('div');
			addStepClass(empty, 'geAnimationStepsEmpty');
			empty.style.cssText = 'padding:12px;text-align:center;' +
				'color:light-dark(#86868b,#86868b);font-size:12px';
			mxUtils.write(empty, mxResources.get('noStepsYet', null,
				'No steps yet. Add the first step below.'));
			stepList.appendChild(empty);
			updateEditButtons();
			return;
		}

		for (var i = 0; i < data.steps.length; i++)
		{
			stepList.appendChild(makeStepRow(data.steps[i], i,
				i == data.steps.length - 1));
		}

		updateEditButtons();
	};

	var rowBase = function(isLast)
	{
		var row = document.createElement('div');
		addStepClass(row, 'geAnimationStep');
		// A row that doesn't fit the list wraps: the trailing group with
		// the fields and the preview button (see makeStepRow) moves to a
		// second line as one unit, right-aligned, so fields are never
		// hidden behind the horizontal scrollbar. When the row fits, the
		// spacer between chips and inputs grows to push the group to the
		// right edge. No overflow:hidden so nothing clips.
		row.style.cssText = 'display:flex;flex-wrap:wrap;align-items:center;' +
			'gap:4px 6px;min-width:0;' +
			'padding:6px 4px;border-radius:4px;' +
			'border-bottom:1px solid light-dark(rgba(0,0,0,0.05),rgba(255,255,255,0.05))';

		if (isLast)
		{
			row.style.borderBottom = 'none';
		}

		return row;
	};

	// Inserted between the action label / selector chips (left side)
	// and the input fields (right side). flex:1 grabs all leftover
	// width when the row is wider than its content; collapses to 0
	// when the row is at min-width:max-content (narrow stepList).
	var appendSpacer = function(row)
	{
		var sp = document.createElement('span');
		addStepClass(sp, 'geAnimationStepSpacer');
		sp.style.cssText = 'flex:1 1 auto;min-width:0';
		row.appendChild(sp);
	};

	// The action's icon, drawn like the text (not as a button: only the
	// immediate toggle and the preview are clickable). A plugin schema
	// may still give a character instead of an icon name.
	var appendIcon = function(row, name)
	{
		var icon = document.createElement('span');
		addStepClass(icon, 'geAnimationStepIcon');
		icon.style.cssText = 'flex:0 0 18px;display:inline-flex;' +
			'justify-content:center;font-size:14px;' +
			'color:light-dark(var(--strong-text-color), var(--dark-strong-text-color))';

		if (CustomActionDialog.hasIcon(name))
		{
			icon.appendChild(CustomActionDialog.createIcon(name, 16));
		}
		else
		{
			mxUtils.write(icon, name);
		}

		row.appendChild(icon);
		return icon;
	};

	var appendActionLabel = function(row, text)
	{
		var action = document.createElement('span');
		addStepClass(action, 'geAnimationStepLabel');
		// Fixed 70px slot — long localized labels get truncated with
		// an ellipsis instead of wrapping; full text stays in tooltip.
		action.style.cssText = 'flex:0 0 70px;font-weight:500;font-size:12px;' +
			'white-space:nowrap;overflow:hidden;text-overflow:ellipsis';
		action.title = text;
		mxUtils.write(action, text);
		row.appendChild(action);
	};

	// True when a selector names a target that resolves to no cell at
	// all: its cells were deleted, its layers are gone or empty, no cell
	// carries its tags, or the exclude list swallows the whole selection.
	// Resolved through the engine's own call so the verdict matches
	// playback. An unset target is left alone — the empty chip already
	// shows that one.
	var resolvesToNothing = function(sel)
	{
		if (sel == null || typeof sel != 'object') return false;

		var hasTarget = ['cells', 'tags', 'layers'].some(function(k)
		{
			return Array.isArray(sel[k]) && sel[k].length > 0;
		});

		return hasTarget && graph.getCellsForAction(sel, true).length == 0;
	};

	// True when a step holds the chain back in executeCustomActions (the
	// effects that bump its waitCounter). Nested animations and anything
	// unknown count as blocking so a toggle is never hidden wrongly.
	var isBlockingStep = function(step)
	{
		return step != null && (step.wait != null || step.fadeIn != null ||
			step.fadeOut != null || step.fadeTo != null || step.wipeIn != null ||
			step.wipeOut != null || step.popIn != null || step.popOut != null ||
			step.animation != null || getStepKey(step) == null ||
			(step.scroll != null && step.scroll.smooth === true) ||
			(step.viewbox != null && step.viewbox.smooth === true));
	};

	// The immediate toggle of a step only changes playback when the batch
	// before it (the previous step plus its immediate predecessors) has a
	// blocking effect. Otherwise that batch finishes synchronously, so the
	// step starts at the same moment either way — e.g. after a highlight,
	// which does not block for its duration.
	var immediateHasEffect = function(idx)
	{
		for (var i = idx - 1; i >= 0; i--)
		{
			if (isBlockingStep(data.steps[i]))
			{
				return true;
			}
			else if (data.steps[i] == null || data.steps[i].immediate !== true)
			{
				break;
			}
		}

		return false;
	};

	// Re-evaluates immediateHasEffect for all rows after inline edits: a
	// toggle or a smooth checkbox changes the batches behind later rows.
	var updateImmediateToggles = function()
	{
		var btns = stepList.querySelectorAll('[data-immediate-toggle]');

		for (var i = 0; i < btns.length; i++)
		{
			var btnIdx = parseInt(btns[i].getAttribute('data-immediate-toggle'));
			btns[i].style.visibility = (immediateHasEffect(btnIdx)) ? '' : 'hidden';
		}
	};

	// True when the step's own cells, tags or layers do match cells and
	// it is only the exclude list that removes all of them (e.g. the
	// listed cells were also excluded), so the warning can name the
	// cause instead of claiming nothing matches (Kym, 2026-09-25).
	var excludesRemoveAll = function(sel)
	{
		if (!Array.isArray(sel.excludeCells) ||
			sel.excludeCells.length == 0)
		{
			return false;
		}

		// Only the keys getCellsForAction reads, rather than a clone of
		// the parsed JSON.
		return graph.getCellsForAction({cells: sel.cells, tags: sel.tags,
			layers: sel.layers, tagsMatch: sel.tagsMatch,
			descendants: sel.descendants}, true).length > 0;
	};

	// Warning glyph behind the action label of a step that would run
	// without any visible effect (see resolvesToNothing). The step stays:
	// its cells may come back through undo or paste, and its other
	// settings are worth keeping either way. A plain tooltip like
	// the amber chip and field warnings: no help cursor, which in this app
	// marks clickable help icons that open a page.
	var appendNoEffectMarker = function(row, sel)
	{
		var mark = document.createElement('span');
		addStepClass(mark, 'geAnimationStepWarning');
		mark.style.cssText = 'flex:0 0 auto;display:inline-flex;' +
			'color:light-dark(#e6a700,#ffcc4d);cursor:default';
		mark.title = (excludesRemoveAll(sel)) ?
			mxResources.get('stepExcludesAll', null,
				'No effect: the excluded cells remove every cell this step targets') :
			mxResources.get('stepNoEffect', null,
				'No effect: this step matches no cells in the diagram');
		mark.appendChild(CustomActionDialog.createIcon('warning', 16));
		row.appendChild(mark);
	};

	var appendTargetLabel = function(row, sel)
	{
		var target = document.createElement('span');
		target.style.cssText = 'flex:1 1 auto;min-width:0;' +
			'color:light-dark(var(--strong-text-color), var(--dark-strong-text-color));' +
			'overflow:hidden;text-overflow:ellipsis;white-space:nowrap';

		var refs = [];
		if (sel != null)
		{
			if (Array.isArray(sel.cells)) refs = refs.concat(sel.cells);
			if (Array.isArray(sel.tags)) refs = refs.concat(sel.tags.map(function(t) { return 'tag:' + t; }));
			if (Array.isArray(sel.layers)) refs = refs.concat(sel.layers.map(function(l) { return 'layer:' + l; }));
		}
		target.title = refs.join(', ');
		mxUtils.write(target, formatSelectorText(sel));
		row.appendChild(target);
	};

	// Resolves a tooltip from a field spec (titleKey > title > placeholder).
	// Same priority as appendField in CustomActionDialog.
	var resolveFieldTitle = function(spec)
	{
		if (spec.titleKey != null)
		{
			return mxResources.get(spec.titleKey, null, spec.title || '');
		}
		if (spec.title != null) return spec.title;
		if (spec.placeholderKey != null)
		{
			return mxResources.get(spec.placeholderKey,
				null, spec.placeholder || '');
		}
		if (spec.placeholder != null) return spec.placeholder;
		return null;
	};

	// Returns the given value if the browser reads it as a color, else
	// null. Style values come from the diagram, so nothing goes into a
	// `background` shorthand unchecked: an arbitrary string could close
	// the gradient below and add a url() layer, which would be fetched.
	// Assigning to `color` accepts colors only, including light-dark().
	var colorProbe = document.createElement('span');

	var asColor = function(value)
	{
		colorProbe.style.color = '';
		colorProbe.style.color = value;

		return (colorProbe.style.color != '') ? value : null;
	};

	// Renders one schema field into the step row. Mirrors appendField in
	// CustomActionDialog but uses the AnimationDialog's inline styling so
	// the row layout stays tight and consistent with existing step types.
	// Style-key fields (Set Style / Toggle Style, `styleKey: true` in the
	// schema): a datalist of the common style keys named by their Format
	// panel labels, and a "use selected cells" button that lists the
	// selected cell's own style entries — picking one fills in the key and
	// the value, so nobody has to look the key up via Edit Style.
	var styleKeyList = null;

	var fillStyleKeyList = function()
	{
		while (styleKeyList.firstChild != null)
		{
			styleKeyList.removeChild(styleKeyList.firstChild);
		}

		for (var i = 0; i < AnimationDialog.STYLE_KEYS.length; i++)
		{
			var entry = AnimationDialog.STYLE_KEYS[i];
			var opt = document.createElement('option');
			opt.value = entry.key;

			var label = (typeof entry.label == 'function') ? entry.label() :
				mxResources.get(entry.label, null, entry.fallback);

			// Browsers render the label as a second line under the value,
			// so a label that is just the prettified key (opacity /
			// Opacity, textOpacity / Text Opacity) doubles every entry for
			// no gain (Kym, 2026-09-18). Keep it only where it adds
			// something the key doesn't say — another word (strokeWidth /
			// Line Width) or a translation.
			if (AnimationDialog.normalizeStyleLabel(label) !=
				AnimationDialog.normalizeStyleLabel(entry.key))
			{
				opt.label = label;
			}

			styleKeyList.appendChild(opt);
		}
	};

	var getStyleKeyListId = function()
	{
		if (styleKeyList == null)
		{
			styleKeyList = document.createElement('datalist');
			styleKeyList.id = 'geStyleKeys' + (++AnimationDialog.styleKeyListCount);
			fillStyleKeyList();
			div.appendChild(styleKeyList);
			staticRefreshers.push(fillStyleKeyList);
		}

		return styleKeyList.id;
	};

	var createStyleKeyPicker = function(inp, idx, key)
	{
		inp.setAttribute('list', getStyleKeyListId());

		var schema = CustomActionDialog.SCHEMAS[key];
		var hasValue = false;

		if (schema != null && Array.isArray(schema.fields))
		{
			for (var i = 0; i < schema.fields.length; i++)
			{
				hasValue = hasValue || schema.fields[i].name == 'value';
			}
		}

		var btn = selectorChips.iconButton('download',
			mxResources.get('useSelection'), function()
		{
			var cell = graph.getSelectionCell();
			var pairs = (cell != null) ? AnimationDialog.getStylePairs(
				graph.model.getStyle(cell)) : [];
			var items = [];

			if (pairs.length == 0)
			{
				items.push({label: mxResources.get((cell == null) ?
					'nothingIsSelected' : 'none'), disabled: true});
			}

			for (var i = 0; i < pairs.length; i++)
			{
				(function(pair)
				{
					items.push({label: pair.key + ' = ' + pair.value, onClick: function()
					{
						var s = data.steps[idx][key];

						if (s == null || typeof s != 'object')
						{
							s = data.steps[idx][key] = {};
						}

						s.key = pair.key;

						if (hasValue)
						{
							s.value = pair.value;
						}

						refresh();
					}});
				})(pairs[i]);
			}

			selectorChips.openMenuPopover(btn, items);
		});

		return btn;
	};

	var renderStepField = function(row, idx, key, spec, isPrimary, disabled)
	{
		// getter/setter for nested {key: {field: value}} (object actions)
		// or top-level (primary actions like wait). Uses syncOnly() (not
		// refresh()) so inline edits don't tear down the row mid-keystroke
		// — keeps focus alive when typing into number/text/color inputs.
		var get, set;

		if (isPrimary)
		{
			get = function() { return data.steps[idx][key]; };
			set = function(v)
			{
				if (v == null || v === '')
				{
					// Numbers fall back to 0 (matches the legacy wait
					// input — never store '' as a numeric primary).
					data.steps[idx][key] = (spec.type == 'number') ? 0 : '';
				}
				else
				{
					data.steps[idx][key] = v;
				}
				syncOnly();
			};
		}
		else
		{
			get = function()
			{
				var s = data.steps[idx][key];
				return (s != null && typeof s == 'object') ? s[spec.name] : undefined;
			};
			set = function(v)
			{
				var s = data.steps[idx][key];
				if (s == null || typeof s != 'object')
				{
					s = data.steps[idx][key] = {};
				}
				if (v == null || v === '') delete s[spec.name];
				else s[spec.name] = v;
				syncOnly();
			};
		}

		var title = resolveFieldTitle(spec);

		// Checkbox — boolean field, set to `true` when checked, removed
		// from the JSON when not (so the action stays tidy).
		if (spec.type == 'checkbox')
		{
			var wrap = document.createElement('label');
			wrap.style.cssText = 'flex:0 0 auto;display:inline-flex;' +
				'align-items:center;gap:4px;cursor:pointer;font-size:12px;' +
				'color:light-dark(var(--strong-text-color), var(--dark-strong-text-color));user-select:none';
			if (title) wrap.title = title;

			var cb = document.createElement('input');
			cb.type = 'checkbox';
			cb.checked = !!get();
			cb.style.cssText = 'margin:0;accent-color:' +
				'light-dark(var(--focus-color), var(--dark-focus-color))';
			cb.addEventListener('change', function()
			{
				if (cb.checked) set(true);
				else set(undefined);

				// Updates the fields this checkbox disables (see disabledBy)
				var schema = CustomActionDialog.SCHEMAS[key];

				if (schema != null && Array.isArray(schema.fields) &&
					schema.fields.some(function(f)
					{
						return f.disabledBy == spec.name;
					}))
				{
					refresh();
				}
			});
			wrap.appendChild(cb);

			if (spec.labelKey || spec.label)
			{
				var txt = document.createElement('span');
				mxUtils.write(txt, spec.labelKey ?
					mxResources.get(spec.labelKey, null, spec.label || '') :
					(spec.label || ''));
				wrap.appendChild(txt);
			}
			row.appendChild(wrap);
			return;
		}

		// TagList — uses selectorChips to render a chip + popover.
		if (spec.type == 'tagList')
		{
			var lblText = spec.labelKey ?
				mxResources.get(spec.labelKey, null, spec.label || '') :
				(spec.label || '');
			var modeBinding = spec.modeField ? {
				getMode: function()
				{
					var s = data.steps[idx][key];
					return (s && s[spec.modeField] === 'or') ? 'or' : 'and';
				},
				setMode: function(m)
				{
					var s = data.steps[idx][key];
					if (s == null || typeof s != 'object')
					{
						s = data.steps[idx][key] = {};
					}
					if (m === 'or') s[spec.modeField] = 'or';
					else delete s[spec.modeField];
					syncOnly();
				}
			} : null;
			row.appendChild(selectorChips.tagListField(lblText, get,
				function(v)
				{
					if (!Array.isArray(v) || v.length == 0) set(undefined);
					else set(v);
				}, modeBinding || undefined));
			return;
		}

		// Select dropdown
		if (spec.type == 'select')
		{
			var sel = document.createElement('select');
			sel.style.cssText = 'flex:0 0 auto;padding:2px 4px;' +
				'border:1px solid light-dark(var(--field-border-color), var(--dark-field-border-color));border-radius:3px;' +
				'background:light-dark(var(--field-color), var(--dark-field-color));' +
				'color:light-dark(var(--strong-text-color), var(--dark-strong-text-color))';
			for (var i = 0; i < spec.options.length; i++)
			{
				var o = document.createElement('option');
				o.value = spec.options[i].value;
				o.textContent = (spec.options[i].labelKey != null) ?
					mxResources.get(spec.options[i].labelKey, null,
						spec.options[i].label) : spec.options[i].label;
				sel.appendChild(o);
			}
			var cur = get();
			if (cur != null) sel.value = String(cur);
			if (title) sel.title = title;
			sel.addEventListener('change', function()
			{
				var v = sel.value;
				if (v === '') set(undefined);
				else if (v === 'true') set(true);
				else if (v === 'false') set(false);
				else set(v);
			});
			row.appendChild(sel);
			if (spec.label)
			{
				var lbl = document.createElement('span');
				lbl.className = 'geDialogHint';
				lbl.style.cssText = 'flex:0 0 auto';
				mxUtils.write(lbl, spec.label);
				row.appendChild(lbl);
			}
			return;
		}

		// Number / text / color — share the same inline input shape, but
		// number gets the existing inlineNumberInput visual treatment.
		var inp;

		if (spec.type == 'number')
		{
			var placeholder = (spec.placeholderKey != null) ?
				mxResources.get(spec.placeholderKey,
					null, spec.placeholder || '') :
				spec.placeholder;
			inp = inlineNumberInput(get(),
				{min: spec.min, max: spec.max, step: spec.step,
				 width: spec.width || 55, placeholder: placeholder});
		}
		else
		{
			inp = document.createElement('input');
			inp.type = spec.type || 'text';
			// Default widths kept tight so step rows stay one-line at
			// typical dialog widths; schemas can override per field.
			var w = spec.width || (spec.type == 'color' ? 36 : 80);

			if (spec.type == 'color')
			{
				inp.style.cssText = 'flex:0 0 ' + w + 'px;min-width:0;' +
					'height:22px;padding:1px;cursor:pointer;' +
					'border:1px solid light-dark(var(--field-border-color), var(--dark-field-border-color));border-radius:3px;' +
					'background:light-dark(var(--field-color), var(--dark-field-color))';
			}
			else
			{
				// `grow` fields fill the free width, `w` is their basis.
				// Others shrink (down to 32px) when their row's field
				// group is wider than the list, as in the minimum-size
				// dialog with a Toggle Style step's three text fields.
				inp.style.cssText = 'flex:' + (spec.grow ? '1 1 ' : '0 1 ') +
					w + 'px;min-width:' + (spec.grow ? '0' : '32px') +
					';padding:2px 4px;' +
					'border:1px solid light-dark(var(--field-border-color), var(--dark-field-border-color));border-radius:3px;' +
					'background:light-dark(var(--field-color), var(--dark-field-color));' +
					'color:light-dark(var(--strong-text-color), var(--dark-strong-text-color))';
			}

			var placeholder = (spec.placeholderKey != null) ?
				mxResources.get(spec.placeholderKey,
					null, spec.placeholder || '') :
				spec.placeholder;
			if (placeholder) inp.placeholder = placeholder;
			var cur = get();
			if (cur != null) inp.value = String(cur);
		}

		if (title) inp.title = title;

		// Overridden field (see the `staticOnly` handling in makeStepRow) —
		// same visual treatment as the disabled Reset button.
		if (disabled)
		{
			inp.disabled = true;
			inp.style.opacity = '0.4';
		}

		var commit = function()
		{
			var v = inp.value;
			if (spec.type == 'number')
			{
				if (v === '') { set(undefined); return; }
				var n = parseFloat(v);
				if (isNaN(n)) { set(undefined); return; }
				set(n);
			}
			else
			{
				// A known style key is stored in its case as it is typed: the
				// change that corrects the field (below) does not arrive when
				// the row is removed first (removingRows)
				if (spec.styleKey && !isPrimary)
				{
					v = AnimationDialog.canonicalStyleKey(v) || v;
				}

				set(v === '' ? undefined : v);
			}
		};
		inp.addEventListener('change', commit);
		inp.addEventListener('input', commit);
		row.appendChild(inp);

		if (spec.styleKey && !isPrimary)
		{
			// mxGraph style keys are case sensitive, so a hand-typed
			// "fillcolor" never paints anything and the step looks
			// broken (Kym, 2026-09-18, chasing adaptive light-dark()
			// colors that were fine all along). Fix the case of known
			// keys in the field once it is committed — on change, not on
			// every keystroke, so typing isn't fought (the stored key has
			// its case already, see commit). Unknown keys are left alone:
			// custom shapes define their own.
			inp.addEventListener('change', function()
			{
				var canonical = AnimationDialog.canonicalStyleKey(inp.value);

				if (canonical != null && canonical !== inp.value)
				{
					inp.value = canonical;
					commit();
				}
			});

			// A Set / Toggle Style step without a key does nothing at all,
			// and nothing in the row said so (Kym, 2026-09-18). Marks the
			// field while it is empty; the placeholder asks for the key.
			var updateKeyWarning = function()
			{
				inp.classList.toggle('geAnimationFieldWarn',
					mxUtils.trim(inp.value) == '');
			};

			inp.addEventListener('input', updateKeyWarning);
			inp.addEventListener('change', updateKeyWarning);
			updateKeyWarning();

			row.appendChild(createStyleKeyPicker(inp, idx, key));
		}

		// A page link typed without the comma is not a page link at all
		// (it did nothing), a page ID, name or number on its own opens
		// as a relative URL in a new tab, and a mistyped ID reports
		// "Page not found" only when the step runs (Kym, 2026-09-25).
		// Marks the URL field of an Open step in those cases, with the
		// reason as its tooltip.
		if (isPrimary && key == 'open' && spec.type == 'text')
		{
			var updateLinkWarning = function()
			{
				var msg = AnimationDialog.getPageLinkWarning(
					editorUi, inp.value);
				inp.classList.toggle('geAnimationFieldWarn', msg != null);
				inp.title = (msg != null) ? msg : (title || '');
			};

			inp.addEventListener('input', updateLinkWarning);
			inp.addEventListener('change', updateLinkWarning);
			updateLinkWarning();
		}

		// Color swatch for a style value once the key names a color —
		// fillColor and friends were typed by hand, including adaptive
		// light-dark() pairs (Kym, 2026-09-18). Opens the app's own color
		// picker, which writes light-dark(light,dark) when a dark color is
		// set, so the adaptive case needs no special handling here.
		if (spec.colorValue && !isPrimary)
		{
			var swatch = document.createElement('button');
			swatch.type = 'button';
			swatch.className = 'geSelIconBtn geAnimationColorSwatch';
			swatch.title = mxResources.get('color');

			// The key is read from the step rather than from a sibling
			// input, and refreshed on any input in the row: the key field
			// commits on every keystroke, so typing "fillColor" reveals
			// the swatch without re-rendering the row.
			var updateSwatch = function()
			{
				var sel = data.steps[idx][key];
				var styleKey = (sel != null && typeof sel == 'object' &&
					sel.key != null) ? String(sel.key) : '';
				var on = AnimationDialog.isColorStyleKey(styleKey);
				swatch.style.display = (on) ? '' : 'none';

				if (!on) return;

				// Both cleared first so a value the browser can't read as
				// a color shows the empty swatch rather than the previous
				// color.
				swatch.style.background = '';
				swatch.style.backgroundColor = '';

				var current = mxUtils.trim(inp.value);

				if (current == '') return;

				// Previewed the way the canvas will paint it: adaptive
				// colors on 'auto' give a plain color an inverted dark
				// variant, 'simple' keeps it, and 'none' pins the diagram
				// to the light color.
				var mode = graph.getAdaptiveColors();

				if (mode == 'none')
				{
					swatch.style.backgroundColor = asColor(
						mxUtils.parseLightDarkColor(current).light) || '';

					return;
				}

				var cssColor = mxUtils.getLightDarkColor(current, null,
					null, mode == 'simple');
				var here = asColor(cssColor.cssText);
				var other = asColor(mxUtils.invertLightDarkColor(cssColor).cssText);

				// An explicit light-dark() pair shows both colors split
				// diagonally, in either theme — the same treatment the
				// Format panel's color swatches get: `cssText` paints the
				// color for the current theme, the inverted pair the other
				// one. A plain color stays solid; its dark variant is the
				// automatic inversion, not a second color the user picked.
				if (here != null && other != null &&
					mxUtils.isLightDarkColor(current) &&
					cssColor.light != cssColor.dark)
				{
					swatch.style.background = 'linear-gradient(to right ' +
						'bottom, ' + here + ' 50%, ' + other + ' 50.3%)';
				}
				else if (here != null)
				{
					swatch.style.backgroundColor = here;
				}
			};

			swatch.addEventListener('click', function()
			{
				var current = mxUtils.trim(inp.value);

				editorUi.pickColor((current != '') ? current :
					mxConstants.NONE, function(newColor)
				{
					inp.value = (newColor != null) ? newColor : '';
					commit();
					updateSwatch();
				});
			});

			row.appendChild(swatch);
			row.addEventListener('input', updateSwatch);
			updateSwatch();
		}

		if (spec.label)
		{
			var lbl = document.createElement('span');
			lbl.className = 'geDialogHint';
			lbl.style.cssText = 'flex:0 0 auto';
			mxUtils.write(lbl, (spec.labelKey != null) ?
				mxResources.get(spec.labelKey, null, spec.label) : spec.label);

			if (disabled)
			{
				lbl.style.opacity = '0.4';
			}

			row.appendChild(lbl);
		}
	};

	// Renders one JSON step as a row. Each step is its own row — multi-cell
	// parallel effects are encoded as one step with cells: [A,B,C], so no
	// grouping/expanding logic is needed in the UI.
	var makeStepRow = function(step, idx, isLast)
	{
		var info = stepLabel(step);
		var key = getStepKey(step);
		var schema = (key != null) ? CustomActionDialog.SCHEMAS[key] : null;
		var sel = getStepSel(step);
		var row = rowBase(isLast);

		// Carry the step index so setPlayingStep() can find this row
		// and toggle the active-step highlight without a full re-render.
		// `playingSteps` is a Set so all rows in a parallel batch (the
		// current step + any consecutive `immediate: true` followers) can
		// highlight simultaneously while their effects play.
		row.setAttribute('data-step-idx', idx);
		if (playingSteps.has(idx)) row.classList.add('geAnimationStepActive');
		if (selectedSteps.has(idx)) row.classList.add('geAnimationStepSelected');

		// Selection checkbox — feeds the Copy / Paste / Duplicate / Delete
		// buttons next to the Add picker. Shift-click selects the whole
		// range from the last toggled row (the anchor).
		var selectCb = document.createElement('input');
		selectCb.type = 'checkbox';
		selectCb.setAttribute('data-step-select', '1');
		selectCb.checked = selectedSteps.has(idx);
		selectCb.title = mxResources.get('select');
		selectCb.style.cssText = 'flex:0 0 auto;margin:0;' +
			'accent-color:light-dark(var(--focus-color), var(--dark-focus-color))';
		selectCb.addEventListener('click', function(e)
		{
			if (e.shiftKey && selectionAnchor != null)
			{
				var from = Math.min(selectionAnchor, idx);
				var to = Math.max(selectionAnchor, idx);

				for (var i = from; i <= to; i++)
				{
					selectedSteps.add(i);
				}
			}
			else if (selectCb.checked)
			{
				selectedSteps.add(idx);
				selectionAnchor = idx;
			}
			else
			{
				selectedSteps['delete'](idx);
				selectionAnchor = idx;
			}

			renderSelection();
		});
		row.appendChild(selectCb);

		row.appendChild(makeDragHandle(row, idx));
		attachDropTarget(row, idx);

		// "Immediate" toggle — when active, this step runs in parallel
		// with the previous step (sets `immediate: true` at the step root).
		// The default is sequential (this step waits for the previous step's
		// blocking effects to finish). Hidden via visibility:hidden (keeps
		// the column aligned) wherever it would change nothing: on the
		// first step and after non-blocking steps (immediateHasEffect,
		// kept current by updateImmediateToggles). The button's icon AND
		// tooltip swap to reflect state: fast_forward + "Immediate" when
		// on (this step skips the wait), hourglass_empty + "Wait" when off
		// (this step waits for the previous one to finish). Same bordered
		// button as the preview, so the two clickable icons of a row look
		// clickable and the action's icon does not (Kym, 2026-09-25).
		var immediateBtn = makeIconButton('', '', true, function()
		{
			if (step.immediate === true)
			{
				delete data.steps[idx].immediate;
				step.immediate = undefined;
			}
			else
			{
				data.steps[idx].immediate = true;
				step.immediate = true;
			}
			applyImmediateIcon();
			syncOnly();
		});
		immediateBtn.style.display = 'inline-flex';
		immediateBtn.style.alignItems = 'center';
		immediateBtn.style.justifyContent = 'center';

		var applyImmediateIcon = function()
		{
			immediateBtn.textContent = '';

			if (step.immediate === true)
			{
				immediateBtn.appendChild(CustomActionDialog.createIcon(
					'fast_forward', 16));
				immediateBtn.title = mxResources.get('immediate',
					null, 'Immediate');
			}
			else
			{
				immediateBtn.appendChild(CustomActionDialog.createIcon(
					'hourglass_empty', 16));
				immediateBtn.title = mxResources.get('wait',
					null, 'Wait');
			}
		};
		applyImmediateIcon();
		immediateBtn.setAttribute('data-immediate-toggle', idx);
		if (!immediateHasEffect(idx))
		{
			immediateBtn.style.visibility = 'hidden';
		}
		row.appendChild(immediateBtn);

		appendIcon(row, info.icon);
		appendActionLabel(row, info.text);

		if (schema != null && schema.selector && resolvesToNothing(sel))
		{
			appendNoEffectMarker(row, sel);
		}

		// Fields and the preview button share one trailing group, so a
		// row that doesn't fit the list wraps them to a second line as
		// a unit (right-aligned by margin-left:auto) instead of pushing
		// them behind the list's horizontal scrollbar, and the preview
		// button stays at the right edge of every row (Kym, 2026-09-28).
		var tail = document.createElement('span');
		addStepClass(tail, 'geAnimationStepFields');
		// max-width keeps the group inside the row. A group still wider
		// than the row wraps inside itself, right-aligned so the preview
		// button ends the last line at the row's right edge: the View
		// step's five fixed-width number fields, Transition and Use
		// Current need ~520px and cannot shrink (.geNoSpin), which put
		// its ▶ behind a horizontal scrollbar in the default 480px
		// dialog. Text fields also shrink (renderStepField).
		tail.style.cssText = 'display:inline-flex;flex-wrap:wrap;' +
			'justify-content:flex-end;align-items:center;gap:4px 6px;' +
			'flex:0 0 auto;margin-left:auto;max-width:100%;min-width:0';

		if (schema != null && schema.primary != null)
		{
			// Primary-value action (wait, open). Spacer pushes the
			// single input over to the right edge of the row, in line
			// with the input column of object-shaped actions below. A
			// `grow` field (open) fills that space itself, so its group
			// takes the free width instead.
			if (schema.primary.grow)
			{
				tail.style.flex = '1 1 auto';
				tail.style.minWidth = '0';
			}
			else
			{
				appendSpacer(row);
			}

			renderStepField(tail, idx, key, schema.primary, true);
		}
		else
		{
			// Object-shaped action. Render selector chips first (left
			// side); insert a spacer; then render the schema fields
			// (right side) — so chips and inputs occupy opposite ends
			// of the row regardless of how many fields exist.
			if (schema == null || schema.selector)
			{
				appendStepSelectors(row, idx, key, sel);
			}

			appendSpacer(row);

			if (schema != null && Array.isArray(schema.fields))
			{
				// `staticOnly` fields (viewbox x/y/w/h) are ignored by the
				// engine while a cells/tags/layers selector is active (the
				// box then derives from the cells' bounds) — gray them out
				// so the inputs reflect that they're overridden.
				var hasSelector = sel != null &&
					((Array.isArray(sel.cells) && sel.cells.length > 0) ||
					 (Array.isArray(sel.tags) && sel.tags.length > 0) ||
					 (Array.isArray(sel.layers) && sel.layers.length > 0));

				for (var f = 0; f < schema.fields.length; f++)
				{
					// `disabledBy` fields are ignored while the checkbox
					// they name is on (explore levels in classic mode)
					var disabledBy = schema.fields[f].disabledBy;

					renderStepField(tail, idx, key, schema.fields[f], false,
						(schema.fields[f].staticOnly === true && hasSelector) ||
						(disabledBy != null && sel != null &&
						typeof sel == 'object' && sel[disabledBy] === true));
				}
			}

			// Fallback duration input for animated effects whose schema
			// has no `delay` field — keeps wipeIn/wipeOut/popIn/popOut/
			// flow rows actionable without forcing the user into raw
			// JSON mode. fadeIn/fadeOut/fadeTo already have a `delay`
			// field in their schema so this branch skips them.
			if (schema != null && schema.selector &&
				(key == 'wipeIn' || key == 'wipeOut' ||
				 key == 'popIn'  || key == 'popOut'))
			{
				// Wipe/pop engine default is 30 frames × 30ms ≈ 900ms
				// (see Graph.prototype.executeAnimations).
				var durInput = inlineNumberInput(sel.delay,
					{min: 0, step: 100, width: 55, placeholder: '900'});
				durInput.title = mxResources.get('duration');

				// Commits on input like the other fields, since the change
				// of a row that is removed does not arrive (removingRows)
				var commitDuration = function()
				{
					var ms = parseFloat(durInput.value);
					var d = (durInput.value === '' || isNaN(ms) || ms < 0) ? undefined : ms;
					if (d == null) delete data.steps[idx][key].delay;
					else data.steps[idx][key].delay = d;
					syncOnly();
				};

				durInput.addEventListener('change', commitDuration);
				durInput.addEventListener('input', commitDuration);
				tail.appendChild(durInput);

				var msLbl = document.createElement('span');
				msLbl.className = 'geDialogHint';
				msLbl.style.cssText = 'flex:0 0 auto';
				mxUtils.write(msLbl, 'ms');
				tail.appendChild(msLbl);
			}

			// "Use Current" affordance for viewbox — re-captures the
			// current canvas viewport into the action's x/y/width/height.
			// Picker-time defaults already pre-fill these, but the user
			// often pans/zooms after adding the step and wants to update
			// without retyping. The button updates the stored values and
			// re-renders so the inputs show the new numbers.
			if (key == 'viewbox')
			{
				var useCurrentBtn = document.createElement('button');
				useCurrentBtn.type = 'button';
				useCurrentBtn.className = 'geBtn';
				useCurrentBtn.style.cssText = 'flex:0 0 auto;' +
					'padding:2px 8px;font-size:11px;min-width:0';
				useCurrentBtn.textContent = mxResources.get('useCurrent');
				useCurrentBtn.title = useCurrentBtn.textContent;
				useCurrentBtn.addEventListener('click', function(e)
				{
					e.preventDefault();
					var vp = captureCurrentViewport();
					var s = data.steps[idx].viewbox;
					if (s == null || typeof s != 'object')
					{
						s = data.steps[idx].viewbox = {};
					}
					s.x = vp.x;
					s.y = vp.y;
					s.width = vp.width;
					s.height = vp.height;
					if (s.border == null) s.border = vp.border;
					// Converting to static: an active selector would keep
					// overriding the captured numbers at execution time, so
					// it is cleared (re-add cells via the chips to go back
					// to a dynamic viewbox).
					delete s.cells;
					delete s.tags;
					delete s.tagsMatch;
					delete s.layers;
					delete s.excludeCells;
					refresh();  // re-render so inputs reflect the new numbers
				});
				tail.appendChild(useCurrentBtn);
			}
		}

		// Preview — execute just this one step inside the shared
		// preview session, so the original opacity stays captured for
		// Reset to restore. Last item of the trailing group, which the
		// spacer and its margin-left:auto keep at the row's right edge.
		var previewIconBtn = makeSvgButton('play_arrow',
			mxResources.get('preview'), function()
			{
				startPreviewSession();
				var single = JSON.parse(JSON.stringify(
					Graph.flattenAnimationActions([step])));
				graph.executeCustomActions(single);
				previewExplore([step]);
			});
		// A wait step on its own shows nothing, so its preview is hidden
		// like the immediate toggle (keeps the column aligned). Same for
		// an explore step without a cell to explore from.
		if ((key == 'wait' && Object.keys(step).every(function(k)
			{ return k == 'wait' || k == 'immediate'; })) ||
			(key == 'explore' && getLinkCell() == null))
		{
			previewIconBtn.style.visibility = 'hidden';
		}

		// The preview button wraps together with the field before it, so
		// a group that wraps (View, Tags) never leaves ▶ on a line alone.
		// Not after a growing field (Open), which fills the group itself.
		var lastGroup = tail;

		if (tail.lastElementChild != null && !(schema != null &&
			schema.primary != null && schema.primary.grow))
		{
			lastGroup = document.createElement('span');
			lastGroup.style.cssText = 'display:inline-flex;' +
				'align-items:center;gap:6px;flex:0 0 auto';
			lastGroup.appendChild(tail.lastElementChild);
			tail.appendChild(lastGroup);
		}

		addStepClass(previewIconBtn, 'geAnimationStepPreview');
		lastGroup.appendChild(previewIconBtn);
		row.appendChild(tail);

		return row;
	};

	// Toggle between list and textarea
	advancedCheckbox.addEventListener('change', function()
	{
		if (advancedCheckbox.checked)
		{
			stepList.style.display = 'none';
			list.style.display = 'block';
			// Re-check validity so the error reflects the visible textarea.
			validateTextarea();
		}
		else
		{
			list.style.display = 'none';
			stepList.style.display = 'grid';
			// The list view is driven by the (always valid) data, so a
			// stale textarea parse error is irrelevant while it's hidden.
			showJsonError(null);
			renderList();
		}
	});

	// In advanced (raw JSON) mode, every keystroke re-parses the textarea and
	// updates the canonical state. Invalid JSON is held in the textarea until
	// it parses cleanly — the list view stays on the last good state.
	list.addEventListener('input', function()
	{
		setDirty(true);

		try
		{
			var parsed = Editor.parseAnimationData(list.value);

			if (parsed != null && Array.isArray(parsed.steps))
			{
				data = parsed;
				// Raw edits invalidate the row indices behind the
				// checkbox selection.
				selectedSteps.clear();
				selectionAnchor = null;
				showJsonError(null);

				// Sync the Loop / Disabled checkboxes if the user edited
				// the raw JSON. parseAnimationData normalizes both to
				// booleans (defaulting to true); the Disabled checkbox is
				// the inverse of `enabled`.
				if (loopCheckbox != null)
				{
					loopCheckbox.checked = !!data.loop;
				}
				if (disabledCheckbox != null)
				{
					disabledCheckbox.checked = !data.enabled;
				}

				updateDisabledState();

				if (!advancedCheckbox.checked)
				{
					renderList();
				}
			}
		}
		catch (e)
		{
			// Surface the parse error and mark invalid (Save is blocked).
			// data is intentionally left at the last valid state so an
			// in-progress typo doesn't wipe the user's steps.
			showJsonError(describeJsonError(list.value, e));
		}
	});

	renderList();

	// "Add step" section — single grouped dropdown of every available
	// action type. Mirrors the CustomActionDialog picker so both dialogs
	// share the same look. No radio for "Selection / All cells" — the
	// picker handler defaults to the current canvas selection if one
	// exists, otherwise to the wildcard `*` (all cells).
	var addSection = document.createElement('div');
	addSection.className = 'geDialogSection';
	addSection.style.cssText = 'margin-top:10px;margin-bottom:0;flex:0 0 auto;' +
		'display:flex;flex-direction:column;gap:8px';

	var pickRow = document.createElement('div');
	pickRow.style.cssText = 'display:flex;align-items:center;gap:8px;flex-wrap:wrap';
	addSection.appendChild(pickRow);

	var pickSelect = document.createElement('select');
	// Zero basis: the picker takes whatever the edit buttons leave, down
	// to its min-width, before the button group wraps below it.
	pickSelect.style.cssText = 'flex:1 1 0;min-width:120px;padding:5px 6px;' +
		'border:1px solid light-dark(var(--field-border-color), var(--dark-field-border-color));border-radius:4px;' +
		'background:light-dark(var(--field-color), var(--dark-field-color));' +
		'color:light-dark(var(--strong-text-color), var(--dark-strong-text-color));font-size:13px';

	// Placeholder option — selected by default, can't be picked as a real
	// step. After picking a real option we reset back to this. Localized
	// labels register a refresher so the picker re-localizes on language
	// change (collected at the bottom of the picker construction).
	var pickerL10n = [];

	var placeholderOpt = document.createElement('option');
	placeholderOpt.value = '';
	placeholderOpt.disabled = true;
	placeholderOpt.selected = true;
	// Placeholder reads "Add…" (Unicode ellipsis) — the resource is
	// reused from elsewhere in drawio without the trailing dots, so we
	// append the ellipsis here. A dedicated refresher rebuilds the
	// label on language change instead of going through the generic
	// pickerL10n array (which only does a plain assignment).
	var applyAddPlaceholder = function()
	{
		placeholderOpt.textContent =
			mxResources.get('add') + '…';
	};
	applyAddPlaceholder();
	staticRefreshers.push(applyAddPlaceholder);
	pickSelect.appendChild(placeholderOpt);

	// Same grouping as the CustomActionDialog picker so both dialogs offer
	// the same vocabulary in the same order. Every action type listed in
	// SCHEMAS is available — including viewbox, scroll, highlight, etc.
	var pickerGroups = [
		{labelKey: 'visibilityActions', label: 'Visibility',
			keys: ['toggle', 'show', 'hide']},
		{labelKey: 'effects',           label: 'Effects',
			keys: ['fadeIn', 'fadeOut', 'fadeTo',
			       'wipeIn', 'wipeOut', 'popIn', 'popOut']},
		{labelKey: 'style',             label: 'Style',
			keys: ['opacity', 'style', 'toggleStyle', 'highlight', 'flow']},
		// Explore needs the shape with the link, which page animations
		// do not have
		{labelKey: 'navigation',        label: 'Navigation',
			keys: ['select', 'scroll', 'viewbox', 'open'].concat(
				(kind == 'page') ? [] : ['explore'])},
		{labelKey: 'tags',              label: 'Tags',
			keys: ['tags']},
		{labelKey: 'timing',            label: 'Timing',
			keys: ['wait']}
	];

	for (var gi = 0; gi < pickerGroups.length; gi++)
	{
		var og = document.createElement('optgroup');
		og.label = mxResources.get(pickerGroups[gi].labelKey,
			null, pickerGroups[gi].label);
		pickerL10n.push({el: og, prop: 'label',
			key: pickerGroups[gi].labelKey,
			fallback: pickerGroups[gi].label});

		for (var ki = 0; ki < pickerGroups[gi].keys.length; ki++)
		{
			var pk = pickerGroups[gi].keys[ki];
			var schema = CustomActionDialog.SCHEMAS[pk];
			if (schema == null) continue;
			var o = document.createElement('option');
			o.value = pk;
			// schema.labelKey overrides the default key→resource lookup
			// (used by viewbox → `view`).
			var resKey = schema.labelKey || pk;
			o.textContent = mxResources.get(resKey, null, schema.label);
			pickerL10n.push({el: o, prop: 'textContent',
				key: resKey, fallback: schema.label});
			og.appendChild(o);

			if (pk == 'explore')
			{
				exploreOption = o;
			}
		}
		pickSelect.appendChild(og);
	}

	updateExploreOption();

	// Destructive entry: clears every step. Lives in its own divider
	// optgroup so it sits below all the action types. The CSS class
	// `geDeleteOpt` paints it red.
	var dangerGroup = document.createElement('optgroup');
	dangerGroup.label = '──────';
	var deleteAllOpt = document.createElement('option');
	deleteAllOpt.value = '__deleteAll__';
	deleteAllOpt.className = 'geDeleteOpt';
	deleteAllOpt.textContent = mxResources.get('deleteAll');
	pickerL10n.push({el: deleteAllOpt, prop: 'textContent',
		key: 'deleteAll', fallback: 'Delete All'});
	dangerGroup.appendChild(deleteAllOpt);
	pickSelect.appendChild(dangerGroup);

	staticRefreshers.push(function()
	{
		for (var i = 0; i < pickerL10n.length; i++)
		{
			var b = pickerL10n[i];
			b.el[b.prop] = mxResources.get(b.key, null, b.fallback);
		}
	});

	pickRow.appendChild(pickSelect);

	// Copy / Paste / Duplicate / Delete for the checkbox-selected steps
	// [jgraph/drawio#5672]. The clipboard is shared across dialogs
	// (AnimationDialog.stepsClipboard), so sequences can be pasted into
	// another page's animation or a cell's custom action. Duplicate
	// inserts the copy right behind the selected block.
	var editBtnL10n = [];

	// One unbreakable group, so a narrow dialog wraps the four buttons
	// together below the picker instead of leaving Delete alone on the
	// next line (Kym, 2026-09-25).
	var editBtnGroup = document.createElement('div');
	editBtnGroup.style.cssText = 'display:flex;align-items:center;gap:8px;' +
		'flex:0 0 auto';
	pickRow.appendChild(editBtnGroup);

	var makeEditButton = function(src, key, fallback, fn)
	{
		var b = makeImgButton(src, mxResources.get(key, null, fallback), fn);
		editBtnL10n.push({el: b, key: key, fallback: fallback});
		editBtnGroup.appendChild(b);
		return b;
	};

	copyBtnRef = makeEditButton(Editor.copyImage, 'copy', 'Copy',
		copySelection);
	pasteBtnRef = makeEditButton(Editor.pasteImage, 'paste', 'Paste',
		pasteSteps);
	duplicateBtnRef = makeEditButton(Editor.duplicateImage, 'duplicate',
		'Duplicate', duplicateSelection);
	deleteBtnRef = makeEditButton(Editor.trashImage, 'delete', 'Delete',
		deleteSelection);
	updateEditButtons();

	staticRefreshers.push(function()
	{
		for (var i = 0; i < editBtnL10n.length; i++)
		{
			var b = editBtnL10n[i];
			b.el.title = mxResources.get(b.key, null, b.fallback);
		}
	});

	// True for a control that owns the user's keystrokes: text fields keep
	// their native clipboard/editing behavior in the shortcut handler
	// below, and a row holding a focused one is not rebuilt under the
	// cursor by the model listener further down.
	var isTextControl = function(el)
	{
		var tag = (el != null && el.tagName != null) ?
			el.tagName.toLowerCase() : '';

		return tag == 'textarea' || tag == 'select' ||
			(tag == 'input' && el.type != 'checkbox') ||
			(el != null && el.isContentEditable);
	};

	// Keyboard shortcuts for the list view: Ctrl/Cmd+C copies the
	// selected steps, Ctrl/Cmd+V pastes, Ctrl/Cmd+D duplicates,
	// Delete/Backspace deletes. Only fires when the focus is on a
	// non-text control inside this dialog (clicking a selection checkbox
	// focuses it), and stopPropagation keeps the canvas key handler from
	// also acting on the same stroke.
	div.addEventListener('keydown', function(e)
	{
		if (isTextControl(e.target))
		{
			return;
		}

		var key = (e.key != null) ? e.key.toLowerCase() : '';
		var handled = false;

		if ((key == 'delete' || key == 'backspace') &&
			!e.metaKey && !e.ctrlKey && !e.altKey &&
			selectedSteps.size > 0)
		{
			deleteSelection();
			handled = true;
		}
		else if ((mxClient.IS_MAC ? e.metaKey : e.ctrlKey) && !e.altKey)
		{
			if (key == 'c' && selectedSteps.size > 0 &&
				window.getSelection().toString() == '')
			{
				copySelection();
				handled = true;
			}
			else if (key == 'v' && AnimationDialog.stepsClipboard != null &&
				AnimationDialog.stepsClipboard.length > 0)
			{
				pasteSteps();
				handled = true;
			}
			else if (key == 'd' && selectedSteps.size > 0)
			{
				duplicateSelection();
				handled = true;
			}
		}

		if (handled)
		{
			e.preventDefault();
			e.stopPropagation();
		}
	});

	div.appendChild(addSection);

	// Reads the visible canvas window in graph coordinates — same math as
	// the CustomActionDialog's Use Current button, used to pre-fill a
	// viewbox step with the current viewport on pick.
	var captureCurrentViewport = function()
	{
		var view = graph.view;
		var container = graph.container;
		var scale = view.scale;
		var t = view.translate;

		return {
			x: Math.round(container.scrollLeft / scale - t.x),
			y: Math.round(container.scrollTop  / scale - t.y),
			width: Math.round(container.clientWidth  / scale),
			height: Math.round(container.clientHeight / scale),
			border: 0
		};
	};

	// Builds one JSON step for the picked action key, driven by SCHEMAS.
	// Multi-cell picks collapse into one step with cells: [A, B, C] —
	// inherently parallel.
	var buildStepObject = function(key, cellRefs)
	{
		var schema = CustomActionDialog.SCHEMAS[key];
		if (schema == null) return null;

		var step = {};

		if (schema.primary != null)
		{
			// Standalone scalar action (e.g. wait, open).
			var def = schema.primary.def;
			step[key] = (def != null) ?
				(schema.primary.type == 'number' ? parseFloat(def) : def) :
				(schema.primary.type == 'number' ? 0 : '');
		}
		else
		{
			var sel = {};

			if (schema.selector && Array.isArray(cellRefs) && cellRefs.length > 0)
			{
				sel.cells = cellRefs.slice();
			}

			if (Array.isArray(schema.fields))
			{
				for (var i = 0; i < schema.fields.length; i++)
				{
					var f = schema.fields[i];
					if (f.def != null)
					{
						sel[f.name] = f.type == 'number' ?
							parseFloat(f.def) : f.def;
					}
				}
			}

			// Viewbox defaults to the current viewport — same UX as the
			// CustomActionDialog picker, so picking "Viewbox" is a
			// one-click snapshot of what you see right now. With cells
			// picked (canvas selection) the action is dynamic instead —
			// the box derives from the cells' bounds at execution time —
			// so no static numbers are stored.
			if (key == 'viewbox' && sel.cells == null)
			{
				var vp = captureCurrentViewport();
				if (sel.x == null) sel.x = vp.x;
				if (sel.y == null) sel.y = vp.y;
				if (sel.width == null) sel.width = vp.width;
				if (sel.height == null) sel.height = vp.height;
				if (sel.border == null) sel.border = vp.border;
			}

			step[key] = sel;
		}

		return step;
	};

	pickSelect.addEventListener('change', function()
	{
		var key = pickSelect.value;
		pickSelect.value = '';

		if (!key) return;

		// Destructive "Delete All" entry — guarded by editorUi.confirm
		// since it can't be undone (the dialog's data is the source of
		// truth; once cleared, the previous list is gone).
		if (key == '__deleteAll__')
		{
			if (data.steps.length == 0) return;
			editorUi.confirm(mxResources.get('areYouSure', null,
				'Are you sure?'), function()
			{
				data.steps = [];
				selectedSteps.clear();
				selectionAnchor = null;
				refresh();
			});
			return;
		}

		var schema = CustomActionDialog.SCHEMAS[key];
		if (schema == null) return;

		// Cell-targeting actions default to the current canvas selection
		// if any cells are picked, else to the "*" wildcard (all cells).
		// No alert when selection is empty — the wildcard fallback makes
		// the picker always succeed. Exception: viewbox with an empty
		// selection stays a static snapshot of the current viewport (see
		// buildStepObject) rather than a fit-everything wildcard.
		var refs = null;

		if (schema.selector)
		{
			var selectionCells = graph.getSelectionCells();
			refs = (selectionCells.length > 0) ?
				selectionCells.map(function(c) { return c.id; }) :
				((key == 'viewbox') ? null : [Editor.ANIMATION_ALL]);
		}

		var step = buildStepObject(key, refs);

		if (step != null)
		{
			if (refs != null && step[key] != null && typeof step[key] == 'object')
			{
				seededSelectors.add(step[key]);
			}

			appendStep(step);
		}
	});

	var player = null;

	// Called with true when the steps start to play and with false when
	// they end or stop (the panel of Simple Modern, see controls)
	var playListener = null;

	var notifyPlay = function()
	{
		if (playListener != null)
		{
			playListener(player != null);
		}
	};

	// Preview "session" — captures the pre-preview opacity of every
	// referenced cell on the first preview click and persists across
	// follow-up step previews so the user can stack multiple previews
	// without losing the original state. Reset wipes the session and
	// restores opacity in one shot.
	var previewSession = null;

	// Reset button is enabled only when a preview session is open.
	// Same pattern as the CustomActionDialog footer.
	var resetBtnRef = null;
	var updateResetBtn = function()
	{
		if (resetBtnRef == null) return;
		var enabled = previewSession != null;
		resetBtnRef.disabled = !enabled;
		resetBtnRef.style.opacity = enabled ? '' : '0.4';
		resetBtnRef.style.cursor = enabled ? '' : 'default';
	};

	var startPreviewSession = function()
	{
		if (previewSession == null)
		{
			previewSession = new Editor.AnimationPlayer(graph, data);
		}

		// Snapshot on every preview, not only the first: the player keeps
		// the live steps, and snapshotOpacity only adds cells it has not
		// recorded yet, so a step added or retargeted after the session
		// started is restored by Reset and close as well.
		previewSession.snapshotOpacity();
		updateResetBtn();
	};

	var endPreviewSession = function()
	{
		if (previewSession == null) return;
		previewSession.restoreOpacity();

		// Stop flow animation on any edges that may have been touched —
		// restoreOpacity only resets opacity, not the mxEdgeFlow class.
		var refs = previewSession.collectReferencedCells();
		var edges = [];
		for (var i = 0; i < refs.length; i++)
		{
			if (graph.getModel().isEdge(refs[i])) edges.push(refs[i]);
		}
		if (edges.length > 0)
		{
			Editor.toggleFlowAnimation(graph, edges, 'stop');
		}

		// Refresh to revert any transient style mutations from the
		// state-changing actions (toggle / show / hide / style /
		// toggleStyle in transient mode mutate `state.style` and
		// `shape.apply/redraw` without touching the model — only a
		// re-validate clears them). restoreOpacity already wrote the
		// snapshot back into the DOM, so the inline opacity attributes
		// survive the refresh (shape.clear strips child SVG nodes but
		// not the parent group's style attribute).
		graph.refresh();

		previewSession = null;
		updateResetBtn();
	};

	var stopPlayer = function()
	{
		if (player != null)
		{
			player.stop();
			player = null;
			notifyPlay();
		}
	};

	// Bottom action row — generous margin-top per docs/dialog-style-guide.md
	// (CustomDialog uses 34px; we use 20px because mxWindow already has
	// its own title-bar chrome above the content). Two unbreakable groups
	// — help / Preview / Reset on the left, Cancel / Save pushed right by
	// margin-left:auto — and the row wraps between them: the buttons do
	// not fit into the minimum dialog width (360px, less still with longer
	// translations), and without wrapping Save was cut off at the right
	// edge (Kym, 2026-09-25). A wrapped Cancel / Save stays right-aligned.
	var actions = document.createElement('div');
	actions.style.cssText = 'margin-top:20px;display:flex;flex-wrap:wrap;' +
		'gap:6px;flex:0 0 auto';
	var actionsLeft = document.createElement('div');
	actionsLeft.style.cssText = 'display:flex;gap:6px;flex:0 0 auto';
	actions.appendChild(actionsLeft);
	var actionsRight = document.createElement('div');
	actionsRight.style.cssText = 'display:flex;gap:6px;flex:0 0 auto;' +
		'margin-left:auto';
	actions.appendChild(actionsRight);

	// `playingSteps` is hoisted to the top of the function — see comment
	// there. It tracks the currently-playing step(s) as a Set so a parallel
	// batch of `immediate: true` steps lights up together (the player calls
	// `setPlayingStep(startIdx, endIdx)` and every row in that half-open
	// range gets the active class).
	var setPlayingStep = function(start, end)
	{
		// start === -1 (or any negative value) clears the highlight.
		var nextSet = new Set();
		if (start != null && start >= 0)
		{
			// end defaults to start+1 (single-step highlight). Callers
			// running a parallel batch pass the exclusive end so the
			// whole batch lights up at once.
			var stop = (end != null) ? end : start + 1;
			for (var i = start; i < stop; i++) nextSet.add(i);
		}

		// Skip the DOM walk if the active set is unchanged — avoids
		// thrashing the row classes on every player tick.
		if (nextSet.size === playingSteps.size)
		{
			var same = true;
			for (var v of nextSet) if (!playingSteps.has(v)) { same = false; break; }
			if (same) return;
		}

		playingSteps = nextSet;
		var rows = stepList.querySelectorAll('[data-step-idx]');
		for (var i = 0; i < rows.length; i++)
		{
			var rowIdx = parseInt(rows[i].getAttribute('data-step-idx'), 10);
			rows[i].classList.toggle('geAnimationStepActive',
				playingSteps.has(rowIdx));
		}
	};

	// Help button — opens the end-user manual in a new window.
	actionsLeft.appendChild(editorUi.createHelpIcon(ANIMATION_HELP_URL));

	var thisDialog = this;

	// Persists state for the current mode. Page mode writes JSON to the
	// model root's animation attribute (omitting it entirely when empty
	// so the attribute doesn't bloat the file). Action mode calls back
	// to the host with the full `{title?, steps}` object so the host can
	// serialize it however it stores the link.
	// The value of the animation attribute of the page for the current
	// state, null for no steps.
	var getPageValue = function()
	{
		// Page-level animations don't carry a title — strip it so
		// the stored JSON stays clean even if the user typed one
		// before switching to page mode (defensive — page mode
		// doesn't show the title input).
		var payload = {steps: data.steps};
		// Only persist `loop` / `enabled` when they differ from the
		// default (true). Most diagrams use the defaults; emitting
		// the field only for opt-outs keeps file size and noise down.
		if (data.loop === false)
		{
			payload.loop = false;
		}
		if (data.enabled === false)
		{
			payload.enabled = false;
		}

		return (payload.steps.length > 0) ?
			JSON.stringify({animation: payload}) : null;
	};

	var applyChanges = function()
	{
		if (kind == 'page')
		{
			var root = graph.getModel().getRoot();
			var value = getPageValue();
			graph.setAttributeForCell(root, 'animation', value);
			// Legacy attribute — cleared since hideInitial is no longer
			// a runtime concept (the converter prepended explicit
			// setOpacity steps instead).
			graph.setAttributeForCell(root, 'animationHideInitial', null);
		}
		else if (typeof opts.save == 'function')
		{
			opts.save(data);
		}

		setDirty(false);
	};

	// Footer layout: secondary actions on the left (Preview, then Reset),
	// and primary intent on the right (Cancel next to Save) — mirrors
	// the convention used elsewhere in drawio and avoids "Cancel" being
	// far from its companion "Save". Preview comes first because it's
	// the action you take BEFORE Reset (you preview, then optionally
	// reset to clear the canvas).

	// Plays the steps from the given index in the preview session. The
	// steps before it are applied at once in their final state
	// (AnimationDialog.getFastForwardSteps), so the step starts from the
	// canvas it would see when the whole animation plays.
	var playFrom = function(index)
	{
		index = Math.max(0, Math.min(index || 0, data.steps.length));
		stopPlayer();
		startPreviewSession();
		var playData = data;
		var offset = 0;

		if (index > 0)
		{
			var before = AnimationDialog.getFastForwardSteps(
				data.steps.slice(0, index));
			var rest = clone(data.steps.slice(index));

			// The first step waits for the steps before it
			if (rest.length > 0)
			{
				delete rest[0].immediate;
			}

			offset = index - before.length;
			playData = {steps: before.concat(rest)};
		}

		player = new Editor.AnimationPlayer(graph, playData);
		// The session owns the snapshot. Suppress the player's own
		// restore-on-done so the canvas stays at the final state until
		// the user clicks Reset.
		player.snapshot = [];
		player.play({
			done: function() { player = null; setPlayingStep(-1); notifyPlay(); },
			// Player calls onStep(start, end) — end is the exclusive
			// upper bound of the parallel batch, so two-step batches
			// light up both rows at once. Single-step (sequential)
			// dispatches have end = start + 1. The steps before the
			// index light up nothing.
			onStep: function(start, end)
			{
				end = (end != null) ? end : start + 1;

				if (start >= 0 && start + offset < index)
				{
					setPlayingStep(-1);
				}
				else
				{
					setPlayingStep((start >= 0) ? start + offset : start,
						end + offset);

					if (start >= 0)
					{
						previewExplore(data.steps.slice(start + offset,
							end + offset));
					}
				}
			}
		});

		if (player != null)
		{
			notifyPlay();
		}
	};

	previewBtn = mxUtils.button(mxResources.get('preview'), function()
	{
		playFrom(0);
	});
	previewBtn.className = 'geBtn';
	staticRefreshers.push(function()
	{
		previewBtn.textContent = mxResources.get('preview');
		previewBtn.title = mxResources.get('preview');
	});
	previewBtn.title = mxResources.get('preview');
	actionsLeft.appendChild(previewBtn);

	// Reset — restores the canvas to its pre-preview state and stops
	// any running playback. Disabled until a preview session is open.
	var resetBtn = mxUtils.button(mxResources.get('reset'),
		function()
		{
			stopPlayer();
			setPlayingStep(-1);
			endPreviewSession();
		});
	resetBtn.className = 'geBtn';
	staticRefreshers.push(function()
	{
		var t = mxResources.get('reset');
		resetBtn.textContent = t;
		resetBtn.title = t;
	});
	resetBtn.title = mxResources.get('reset');
	resetBtnRef = resetBtn;
	updateResetBtn();
	actionsLeft.appendChild(resetBtn);

	var cancelBtn = mxUtils.button(mxResources.get('cancel'), function()
	{
		// Cancel button: if there are unsaved changes, prompt before
		// closing (default action is to stay open). If clean, close
		// immediately. The close X (mxWindow title bar) bypasses this
		// and auto-saves via the setVisible override below.
		if (dirty)
		{
			showUnsavedPrompt();
		}
		else
		{
			thisDialog.window.setVisible(false);
		}
	});
	cancelBtn.className = 'geBtn';
	staticRefreshers.push(function()
	{
		cancelBtn.textContent = mxResources.get('cancel');
		cancelBtn.title = mxResources.get('cancel');
	});
	cancelBtn.title = mxResources.get('cancel');

	if (editorUi.editor.cancelFirst)
	{
		actionsRight.appendChild(cancelBtn);
	}

	applyBtn = mxUtils.button(mxResources.get('save'), function()
	{
		// Block save while the advanced-mode textarea holds invalid JSON —
		// otherwise applyChanges would silently persist the last valid
		// state behind a textarea showing something different.
		if (advancedCheckbox.checked && !jsonValid)
		{
			validateTextarea();
			list.focus();
			return;
		}

		applyChanges();
		thisDialog.window.setVisible(false);
	});
	applyBtn.className = 'geBtn gePrimaryBtn';
	staticRefreshers.push(function()
	{
		applyBtn.textContent = mxResources.get('save');
		applyBtn.title = mxResources.get('save');
	});
	applyBtn.title = mxResources.get('save');
	actionsRight.appendChild(applyBtn);

	if (!editorUi.editor.cancelFirst)
	{
		actionsRight.appendChild(cancelBtn);
	}

	div.appendChild(actions);

	// The parts of the dialog for layouts that restyle them (the Rules
	// template of Simple Modern, see SimpleRules.js)
	this.controls = {kind: kind, cells: (opts.cells != null) ? opts.cells : null,
		div: div, titleRow: titleRow, title: titleInput,
		header: listHeader, loop: loopCheckbox, disabled: disabledCheckbox,
		advanced: advancedCheckbox, advancedLabel: advancedLabel, steps: stepList,
		text: list, error: jsonError, add: addSection, picker: pickSelect,
		actions: actions, preview: previewBtn, reset: resetBtn, cancel: cancelBtn,
		save: applyBtn, chips: selectorChips, edit: editBtnGroup, copy: copyBtnRef,
		paste: pasteBtnRef, duplicate: duplicateBtnRef, remove: deleteBtnRef,
		// The state for a panel that writes each change at once: the steps,
		// the value of the page, the dirty flag and its listener, the picked
		// steps, and functions that load the page again, move steps, play
		// from a step and stop
		getSteps: function()
		{
			return data.steps;
		},
		getValue: getPageValue,
		isDirty: function()
		{
			return dirty;
		},
		setDirty: setDirty,
		setDirtyListener: function(fn)
		{
			dirtyListener = fn;
		},
		getPicked: selectionOrder,
		setPicked: function(indices)
		{
			selectedSteps.clear();
			selectionAnchor = null;

			for (var i = 0; i < indices.length; i++)
			{
				if (indices[i] >= 0 && indices[i] < data.steps.length)
				{
					selectedSteps.add(indices[i]);
					selectionAnchor = (selectionAnchor == null) ?
						indices[i] : selectionAnchor;
				}
			}

			renderSelection();
		},
		reload: function()
		{
			stopPlayer();
			setPlayingStep(-1);
			endPreviewSession();
			loadFromContext();
			selectedSteps.clear();
			selectionAnchor = null;
			setDirty(false);
			renderList();
		},
		moveStep: function(from, to)
		{
			if (from >= 0 && from < data.steps.length && to >= 0 &&
				to < data.steps.length && from != to)
			{
				var step = data.steps.splice(from, 1)[0];
				data.steps.splice(to, 0, step);
				keepExploreLast();
				selectedSteps.clear();
				selectionAnchor = null;
				refresh();
			}
		},
		playFrom: playFrom,
		isPlaying: function()
		{
			return player != null;
		},
		setPlayListener: function(fn)
		{
			playListener = fn;
		},
		isPreviewing: function()
		{
			return previewSession != null;
		},
		apply: applyChanges,
		stop: function()
		{
			stopPlayer();
			setPlayingStep(-1);
		}};

	this.window = new mxWindow(resolveWindowTitle(),
		div, x, y, w, h, true, true);
	this.window.minimumSize = new mxRectangle(0, 0, 360, 360);
	this.window.destroyOnClose = false;
	this.window.setMaximizable(false);
	this.window.setResizable(true);
	this.window.setClosable(true);

	// Close any open chip popover when the window moves or resizes —
	// popovers are positioned fixed at open time and don't follow.
	var closeOpenPopover = function()
	{
		if (typeof selectorChips.closePopover == 'function')
		{
			selectorChips.closePopover();
		}
	};
	this.window.addListener(mxEvent.MOVE, closeOpenPopover);
	this.window.addListener(mxEvent.RESIZE, closeOpenPopover);

	// Refresh on language change so row labels pick up new translations
	// even while the (stateful, non-modal) dialog stays open. Also
	// re-applies the registered static label refreshers and updates the
	// window's mxWindow title.
	var onLanguageChanged = function()
	{
		for (var i = 0; i < staticRefreshers.length; i++)
		{
			try { staticRefreshers[i](); } catch (e) {}
		}
		if (thisDialog.window != null && thisDialog.window.title != null)
		{
			thisDialog.window.title.innerHTML = mxUtils.htmlEntities(
				resolveWindowTitle());
		}
		renderList();
	};
	editorUi.addListener('languageChanged', onLanguageChanged);
	this.window.addListener(mxEvent.DESTROY, function()
	{
		editorUi.removeListener(onLanguageChanged);
	});

	// Unsaved-changes prompt — delegates to the shared confirm dialog (the
	// same "All changes will be lost!" prompt shown on file close) so every
	// dialog is consistent. The primary "Cancel" keeps this dialog open; the
	// secondary "Discard Changes" discards and closes the window. The close X
	// auto-saves and skips this entirely.
	var showUnsavedPrompt = function()
	{
		editorUi.confirm(mxResources.get('allChangesLost'), null, function()
		{
			// User chose Discard — clear dirty so the setVisible override's
			// auto-save branch doesn't fire, then hide the AnimationDialog.
			setDirty(false);
			thisDialog.window.setVisible(false);
		}, mxResources.get('cancel'), mxResources.get('discardChanges'));
	};

	// Closes the dialog for a caller that wants a fresh one (Edit… on
	// another cell's link while this action editor is open): the same
	// discard prompt as the Cancel button when dirty, then `onClosed` once
	// the window is hidden — never when the user keeps this dialog open.
	this.requestClose = function(onClosed)
	{
		var finish = function()
		{
			thisDialog.window.setVisible(false);

			if (onClosed != null)
			{
				onClosed();
			}
		};

		if (dirty)
		{
			editorUi.confirm(mxResources.get('allChangesLost'), null, function()
			{
				setDirty(false);
				finish();
			}, mxResources.get('cancel'), mxResources.get('discardChanges'));
		}
		else
		{
			finish();
		}
	};

	// Auto-save on close-X. mxWindow's close X calls setVisible(false)
	// without going through our footer buttons; intercept here so that
	// path saves first. Save / Cancel buttons drive their own flow
	// (Save calls applyChanges; Cancel either calls setDirty(false) via
	// the prompt's Discard button, or shows the prompt). By the time
	// origSetVisible runs, dirty is always false in those branches, so
	// applyChanges is a no-op.
	var origSetVisible = thisDialog.window.setVisible.bind(thisDialog.window);
	thisDialog.window.setVisible = function(visible)
	{
		if (visible === false && dirty)
		{
			applyChanges();
		}
		origSetVisible(visible);
	};

	// 'hide' fires once the window is actually hiding — clean up the
	// player and preview snapshot then.
	this.window.addListener('hide', function()
	{
		stopPlayer();
		setPlayingStep(-1);
		// Restore any leftover preview state so closing the dialog
		// doesn't leave cells faded out on the canvas.
		endPreviewSession();
	});

	// Cells come and go under the non-modal dialog — a delete on the
	// canvas, an undo that brings them back, a collaborator's edit — and
	// the rows report which targets still resolve, so the list is rebuilt
	// when a change adds or removes cells. Other changes (values,
	// geometry, styles) cannot alter that verdict and are skipped, as is
	// a change arriving while a row's text field has focus (a
	// collaborator's edit mid-keystroke): rebuilding the rows would
	// swallow the input, and the next refresh catches up.
	var onModelChange = function(sender, evt)
	{
		var changes = evt.getProperty('edit').changes;

		for (var i = 0; i < changes.length; i++)
		{
			if (changes[i] instanceof mxChildChange &&
				(changes[i].parent == null || changes[i].previous == null))
			{
				var focused = document.activeElement;

				if (!(stepList.contains(focused) && isTextControl(focused)))
				{
					renderList();
				}

				return;
			}
		}
	};
	graph.getModel().addListener(mxEvent.CHANGE, onModelChange);
	this.window.addListener(mxEvent.DESTROY, function()
	{
		graph.getModel().removeListener(onModelChange);
	});

	// Page-switch handling only applies when we're editing the page-level
	// animation — action mode operates on a single in-memory steps array
	// independent of which page is active.
	if (kind == 'page')
	{
		graph.addListener(mxEvent.ROOT, function()
		{
			var newRoot = graph.getModel().getRoot();

			if (newRoot != currentRoot)
			{
				// Persist any unsaved changes for the page we're leaving.
				// Use the same payload shape as applyChanges — omit
				// `loop` / `enabled` when at their default (true) to
				// keep stored JSON minimal.
				if (dirty)
				{
					var payload = {steps: data.steps};
					if (data.loop === false) payload.loop = false;
					if (data.enabled === false) payload.enabled = false;
					var value = (data.steps.length > 0) ?
						JSON.stringify({animation: payload}) : null;
					graph.setAttributeForCell(currentRoot, 'animation', value);
				}

				currentRoot = newRoot;
				loadFromContext();
				setDirty(false);
				// The new page's steps are unrelated to the old indices.
				selectedSteps.clear();
				selectionAnchor = null;
				renderList();
				stopPlayer();
			}
		});
	}

	// Close this dialog when a different file is loaded — its cells and
	// page animation belong to the previous document. Clearing dirty first
	// makes hiding skip the auto-save override (which would otherwise write
	// to the outgoing file or a now-removed cell).
	var onFileLoaded = function()
	{
		setDirty(false);
		thisDialog.window.setVisible(false);
	};
	editorUi.editor.addListener('fileLoaded', onFileLoaded);
	this.window.addListener(mxEvent.DESTROY, function()
	{
		editorUi.editor.removeListener(onFileLoaded);
	});

	installDialogDocking(editorUi, this);

	// Make sure the window is visible — action-mode dialogs are opened
	// fresh from another dialog and never go through `setVisible(true)`
	// via the menu/persistence path.
	this.window.setVisible(true);

	// Clamp into the viewport after layout settles. setVisible() (and the
	// page-mode restoreWindowState that runs right after construction) place
	// the window at a fixed position/size without checking the viewport, so
	// opening in a short browser window can leave it partly off-screen — the
	// installResizeHandler clamp otherwise only fires on a browser 'resize'.
	// Deferred so the flex content has its final height before we measure
	// (the height drives the clamp), addressing the "fit runs before the
	// content is sized" ordering. setLocation() re-applies the resize
	// handler's position + size clamp and is a no-op when already in view.
	window.setTimeout(mxUtils.bind(this, function()
	{
		if (this.window != null && this.window.div != null &&
			!this.window.minimized && this.window.dockState == null)
		{
			this.window.setLocation(this.window.getX(), this.window.getY());
		}
	}), 0);
};

// Clipboard for animation steps — shared across every AnimationDialog and
// CustomActionDialog instance in this session so sequences can be copied
// between pages and cell actions. Holds deep clones; pasting clones again.
AnimationDialog.stepsClipboard = null;

/**
 * Returns the given steps as one batch that leaves the canvas in their final
 * state at once (Play from here): fades, wipes and pops become the opacity
 * they end with, waits, highlights and the steps that leave the page (open,
 * explore, page) are dropped, viewport steps snap and the rest (visibility,
 * styles, flow, tags, select) run as they are. The selectors of a step stay,
 * so the batch affects the same cells. Returns clones.
 */
AnimationDialog.getFastForwardSteps = function(steps)
{
	var ends = {fadeIn: 1, wipeIn: 1, popIn: 1, fadeOut: 0, wipeOut: 0, popOut: 0};
	var dropped = {wait: true, highlight: true, open: true, explore: true,
		page: true, immediate: true};
	var params = ['cells', 'tags', 'tagsMatch', 'layers', 'excludeCells',
		'descendants'];
	var result = [];

	var add = function(key, value)
	{
		var out = {};
		out[key] = value;

		if (result.length > 0)
		{
			out.immediate = true;
		}

		result.push(out);
	};

	for (var i = 0; i < steps.length; i++)
	{
		var step = (steps[i] != null && typeof steps[i] == 'object') ?
			JSON.parse(JSON.stringify(steps[i])) : null;

		// Each effect of a step is a step of its own in the batch, as
		// the effects of one step run in parallel
		for (var key in step)
		{
			if (Object.prototype.hasOwnProperty.call(step, key) &&
				!dropped[key])
			{
				var value = step[key];

				if (Object.prototype.hasOwnProperty.call(ends, key) ||
					key == 'fadeTo')
				{
					if (value != null && typeof value == 'object')
					{
						var sel = {value: (key == 'fadeTo') ? value.value :
							ends[key]};

						for (var j = 0; j < params.length; j++)
						{
							if (value[params[j]] != null)
							{
								sel[params[j]] = value[params[j]];
							}
						}

						if (sel.value != null)
						{
							add('opacity', sel);
						}
					}
				}
				else
				{
					if ((key == 'scroll' || key == 'viewbox') &&
						value != null && typeof value == 'object')
					{
						delete value.smooth;
					}

					add(key, value);
				}
			}
		}
	}

	return result;
};

/**
 * Counter for the ids of the per-dialog style-key datalists.
 */
AnimationDialog.styleKeyListCount = 0;

/**
 * Lazily built by getKnownStyleKeys.
 */
AnimationDialog.knownStyleKeys = null;

/**
 * Style keys offered by the Set Style / Toggle Style key fields, labelled
 * with the Format panel resource (fallback English) so the panel's
 * natural-language names map to the keys the actions need.
 */
AnimationDialog.STYLE_KEYS = [
	{key: 'strokeWidth', label: 'linewidth', fallback: 'Line Width'},
	{key: 'strokeColor', label: 'strokeColor', fallback: 'Line Color'},
	{key: 'fillColor', label: 'fillColor', fallback: 'Fill Color'},
	{key: 'gradientColor', label: 'gradient', fallback: 'Gradient'},
	{key: 'opacity', label: 'opacity', fallback: 'Opacity'},
	{key: 'fontColor', label: 'fontColor', fallback: 'Font Color'},
	{key: 'fontSize', label: 'fontSize', fallback: 'Font Size'},
	{key: 'fontFamily', label: 'fontFamily', fallback: 'Font Family'},
	{key: 'fontStyle', label: function()
	{
		return mxResources.get('font') + ': 1 ' + mxResources.get('bold') +
			', 2 ' + mxResources.get('italic') + ', 4 ' + mxResources.get('underline');
	}},
	{key: 'textOpacity', label: 'textOpacity', fallback: 'Text Opacity'},
	{key: 'labelBackgroundColor', label: 'backgroundColor', fallback: 'Background Color'},
	{key: 'labelBorderColor', label: 'borderColor', fallback: 'Border Color'},
	{key: 'align', label: 'align', fallback: 'Align'},
	{key: 'spacing', label: 'spacing', fallback: 'Spacing'},
	{key: 'dashed', label: 'dashed', fallback: 'Dashed'},
	{key: 'rounded', label: 'rounded', fallback: 'Rounded'},
	{key: 'curved', label: 'curved', fallback: 'Curved'},
	{key: 'startArrow', label: 'linestart', fallback: 'Line Start'},
	{key: 'endArrow', label: 'lineend', fallback: 'Line End'},
	{key: 'flowAnimation', label: 'flowAnimation', fallback: 'Flow Animation'},
	{key: 'shadow', label: 'shadow', fallback: 'Shadow'},
	{key: 'glass', label: 'glass', fallback: 'Glass'},
	{key: 'sketch', label: 'sketch', fallback: 'Sketch'},
	{key: 'comic', label: 'comic', fallback: 'Comic'},
	{key: 'rotation', label: 'rotation', fallback: 'Rotation'},
	{key: 'perimeterSpacing', label: 'perimeter', fallback: 'Perimeter'}
];

/**
 * Returns true if the given style key holds a color. Decided by the name:
 * every color style in the app ends in "color" (fillColor, strokeColor,
 * gradientColor, labelBackgroundColor, shadowColor, footerColor, …) and
 * that also covers the custom color properties of individual shapes,
 * which the property tables only describe per shape.
 */
AnimationDialog.isColorStyleKey = function(key)
{
	return key != null && /colou?r$/i.test(String(key));
};

/**
 * Returns why the given Open step URL won't reach a page of the current
 * file, or null if it is fine or not meant as a page link: a data:page
 * link that isn't data:page/id,ID (no comma, leading whitespace — the
 * runtime ignores it or opens it as a URL), one whose page does not
 * exist, or a page ID, name or number entered on its own (opened as a
 * relative URL in a new tab).
 */
AnimationDialog.getPageLinkWarning = function(editorUi, value)
{
	var pages = editorUi.pages;
	var text = (value != null) ? mxUtils.trim(String(value)) : '';
	var format = mxResources.get('pageLinkFormat', null,
		'Page links use the format data:page/id,ID');

	if (text.toLowerCase().substring(0, 9) == 'data:page')
	{
		if (!Graph.isPageLink(value))
		{
			return format;
		}
		else if (pages != null && editorUi.getPageByLink(value) == null)
		{
			return mxResources.get('pageNotFound', null, 'Page not found');
		}
	}
	else if (text != '' && pages != null &&
		text.substring(0, 5).toLowerCase() != 'data:')
	{
		var index = (/^[0-9]+$/.test(text)) ? parseInt(text) - 1 : -1;

		if (pages[index] != null || editorUi.getPageById(text) != null)
		{
			return format;
		}

		for (var i = 0; i < pages.length; i++)
		{
			if (pages[i].getName() == text)
			{
				return format;
			}
		}
	}

	return null;
};

/**
 * Returns the known style keys (every mxConstants.STYLE_* value plus the
 * keys the picker offers) as a lowercase → canonical spelling map. Built
 * on a null prototype so a typed "__proto__" can't resolve to anything.
 */
AnimationDialog.getKnownStyleKeys = function()
{
	if (AnimationDialog.knownStyleKeys == null)
	{
		var map = Object.create(null);

		for (var name in mxConstants)
		{
			if (name.substring(0, 6) == 'STYLE_' &&
				typeof mxConstants[name] == 'string')
			{
				map[mxConstants[name].toLowerCase()] = mxConstants[name];
			}
		}

		for (var i = 0; i < AnimationDialog.STYLE_KEYS.length; i++)
		{
			var key = AnimationDialog.STYLE_KEYS[i].key;
			map[key.toLowerCase()] = key;
		}

		AnimationDialog.knownStyleKeys = map;
	}

	return AnimationDialog.knownStyleKeys;
};

/**
 * Returns the canonical spelling of the given style key if it is a known
 * key written in the wrong case, else null.
 */
AnimationDialog.canonicalStyleKey = function(value)
{
	var key = (value != null) ? mxUtils.trim(String(value)) : '';

	if (key != '')
	{
		var known = AnimationDialog.getKnownStyleKeys()[key.toLowerCase()];

		if (known != null && known !== key)
		{
			return known;
		}
	}

	return null;
};

/**
 * Strips case and separators so a style key can be compared with its
 * human-readable label ("textOpacity" vs "Text Opacity"). Used to drop
 * datalist labels that only repeat the key.
 */
AnimationDialog.normalizeStyleLabel = function(value)
{
	return (value != null) ?
		String(value).toLowerCase().replace(/[^a-z0-9]/g, '') : '';
};

/**
 * Returns the key=value entries of a raw cell style string as
 * [{key, value}], skipping bare tokens such as the shape name.
 */
AnimationDialog.getStylePairs = function(style)
{
	var pairs = [];
	var tokens = (style != null) ? String(style).split(';') : [];

	for (var i = 0; i < tokens.length; i++)
	{
		var pos = tokens[i].indexOf('=');

		if (pos > 0)
		{
			pairs.push({key: tokens[i].substring(0, pos),
				value: tokens[i].substring(pos + 1)});
		}
	}

	return pairs;
};

/**
 * Warning dialog shown when the GitLab server URL has been overridden via the
 * ?gitlab= URL parameter but the deployment has not opted in to custom GitLab
 * hosts via DRAWIO_CONFIG.enableCustomGitLabUrl. See issue #493.
 */
var CustomGitLabUrlWarningDialog = function(editorUi, requestedUrl)
{
	var div = document.createElement('div');

	var hd = document.createElement('h3');
	mxUtils.write(hd, mxResources.get('customGitlabUrlTitle', null,
		'Custom GitLab Server'));
	div.appendChild(hd);

	var p = document.createElement('p');
	mxUtils.write(p, mxResources.get('customGitlabUrlWarning', null,
		'Custom GitLab servers are disabled for security reasons. ' +
		'To use a self-hosted GitLab server, set enableCustomGitLabUrl ' +
		'to true in the configuration.'));
	div.appendChild(p);

	var urlRow = document.createElement('p');
	var lbl = document.createElement('strong');
	mxUtils.write(lbl, mxResources.get('customGitlabUrlServer', null,
		'Requested server:') + ' ');
	urlRow.appendChild(lbl);
	var urlCode = document.createElement('code');
	mxUtils.write(urlCode, requestedUrl);
	urlRow.appendChild(urlCode);
	div.appendChild(urlRow);

	var linkRow = document.createElement('p');
	var link = document.createElement('a');
	link.setAttribute('href', 'https://github.com/jgraph/drawio/issues/493');
	link.setAttribute('target', '_blank');
	link.setAttribute('rel', 'noopener noreferrer');
	mxUtils.write(link, mxResources.get('customGitlabUrlLearnMore', null,
		'Learn more'));
	linkRow.appendChild(link);
	div.appendChild(linkRow);

	var dlg = new CustomDialog(editorUi, div, null, null,
		mxResources.get('close'), null, null, true);
	this.container = dlg.container;
};

/**
 * Constructs a new auth dialog. The optional serviceName replaces the name of
 * the given storage client.
 */
var AuthDialog = function(editorUi, peer, showRememberOption, fn, serviceName)
{
	var div = document.createElement('div');
	div.style.textAlign = 'center';
	
	var hd = document.createElement('p');
	hd.style.fontSize = '16pt';
	hd.style.padding = '0px';
	hd.style.margin = '0px';
	hd.style.color = 'gray';
	
	mxUtils.write(hd, mxResources.get('authorizationRequired'));

	var service = AuthDialog.getServiceInfo(editorUi, peer);

	var p = document.createElement('p');
	mxUtils.write(p, mxResources.get('authorizeThisAppIn',
		[(serviceName != null) ? serviceName : service.name]));

	var cb = document.createElement('input');
	cb.setAttribute('type', 'checkbox');

	// The button accepts the Terms of Use where the notice shows
	var notice = editorUi.createTermsNotice();

	var button = mxUtils.button(mxResources.get('authorize'), function()
	{
		if (notice != null)
		{
			editorUi.acceptTerms(peer);
		}

		fn(cb.checked);
	});

	button.insertBefore(service.img, button.firstChild);
	button.style.marginTop = '6px';
	button.className = 'geBigButton';
	button.style.fontSize = '18px';
	button.style.padding = '14px';

	div.appendChild(hd);
	div.appendChild(p);
	div.appendChild(button);

	if (notice != null)
	{
		notice.style.margin = '14px 0 0 0';
		div.appendChild(notice);
	}
	
	if (showRememberOption)
	{
		var p2 = document.createElement('p');
		p2.style.marginTop = '20px';
		p2.appendChild(cb);
		var span = document.createElement('span');
		mxUtils.write(span, ' ' + mxResources.get('rememberMe'));
		p2.appendChild(span);
		div.appendChild(p2);
		cb.checked = true;
		cb.defaultChecked = true;
		
		mxEvent.addListener(span, 'click', function(evt)
		{
			cb.checked = !cb.checked;
			mxEvent.consume(evt);
		});
	}

	// The parts of the dialog for layouts that rearrange them (the Message
	// template of Simple Modern, see SimpleMessages.js)
	this.controls = {title: hd, text: p, button: button, notice: notice,
		remember: (showRememberOption) ? cb : null,
		rememberRow: (showRememberOption) ? p2 : null};
	this.notice = notice;
	this.container = div;

	// The layout of the sign-in in the Classic skin where the feature
	// authDialog is on (AuthLayout.js); Fusion lays the dialog out in
	// SimpleMessages.js
	if (typeof editorUi.installAuthLayout === 'function')
	{
		editorUi.installAuthLayout(this, 'auth');
	}
};

/**
 * Returns the display name and a new logo image for the given storage client.
 */
AuthDialog.getServiceInfo = function(editorUi, peer)
{
	var service = 'Unknown';

	var img = document.createElement('img');
	img.setAttribute('border', '0');
	img.setAttribute('align', 'absmiddle');
	img.style.marginRight = '10px';

	if (peer == editorUi.drive)
	{
		service = mxResources.get('googleDrive');
		img.src = IMAGE_PATH + '/google-drive-logo-white.svg';
	}
	else if (peer == editorUi.oneDrive)
	{
		service = mxResources.get('oneDrive');
		img.src = IMAGE_PATH + '/onedrive-logo-white.svg';
	}
	else if (peer == editorUi.gitHub)
	{
		service = mxResources.get('github');
		img.src = IMAGE_PATH + '/github-logo-white.svg';
	}
	else if (peer == editorUi.gitLab)
	{
		service = mxResources.get('gitlab');
		img.src = IMAGE_PATH + '/gitlab-logo.svg';
		img.style.width = '32px';
	}
	else if (peer == editorUi.trello)
	{
		service = mxResources.get('trello');
		img.src = IMAGE_PATH + '/trello-logo-white.svg';
	}
	else if (peer == editorUi.m365)
	{
		service = mxResources.get('m365');
		img.src = IMAGE_PATH + '/onedrive-logo-white.svg';
	}

	return {name: service, img: img};
};

var MoreShapesDialog = function(editorUi, expanded, entries)
{
	entries = (entries != null) ? entries : editorUi.sidebar.entries;
	var div = document.createElement('div');
	var newEntries = [];
	
	// Adds custom sections first
	if (editorUi.sidebar.customEntries != null)
	{
		for (var i = 0; i < editorUi.sidebar.customEntries.length; i++)
		{
			var section = editorUi.sidebar.customEntries[i] || {};
			var tmp = {title: editorUi.getResource(section.title), entries: []};
			
			for (var j = 0; section.entries != null && j < section.entries.length; j++)
			{
				var entry = section.entries[j];
				tmp.entries.push({id: entry.id, title:
					editorUi.getResource(entry.title),
					desc: editorUi.getResource(entry.desc),
					image: entry.preview});
			}
			
			if (tmp.entries.length > 0)
			{
				newEntries.push(tmp);
			}
		}
	}
	
	// Adds built-in sections and filter entries
	for (var i = 0; i < entries.length; i++)
	{
		if (editorUi.sidebar.enabledLibraries == null)
		{
			newEntries.push(entries[i]);
		}
		else
		{
			var tmp = {title: entries[i].title, entries: []};
			
			for (var j = 0; j < entries[i].entries.length; j++)
			{
				if (mxUtils.indexOf(editorUi.sidebar.enabledLibraries,
					entries[i].entries[j].id) >= 0)
				{
					tmp.entries.push(entries[i].entries[j]);
				}
			}
			
			if (tmp.entries.length > 0)
			{
				newEntries.push(tmp);
			}
		}
	}
	
	entries = newEntries;

	// The sections with their entries and checkboxes for other looks (see
	// SimpleLibraries.js)
	var sections = [];

	// The library In This Diagram has a row if it is in the entries after
	// enabledLibraries (UsedShapes.js)
	var usedShapesRow = false;

	for (var i = 0; i < entries.length && !usedShapesRow; i++)
	{
		for (var j = 0; j < entries[i].entries.length && !usedShapesRow; j++)
		{
			usedShapesRow = entries[i].entries[j].id == EditorUi.usedShapesId;
		}
	}

	// Takes the library In This Diagram out of the given libraries and turns
	// it on or off if the dialog has its row, for this session only if the
	// choice is not remembered (UsedShapes.js)
	var applyUsedShapes = function(libs, remember)
	{
		var idx = mxUtils.indexOf(libs, EditorUi.usedShapesId);
		var on = idx >= 0 && libs.splice(idx, 1).length > 0;

		if (usedShapesRow && editorUi.isUsedShapesListed != null && editorUi.isUsedShapesListed() &&
			on != editorUi.sidebar.isEntryVisible(EditorUi.usedShapesId))
		{
			editorUi.setUsedShapesOn(on, !remember);
		}
	};

	if (expanded)
	{
		var addEntries = mxUtils.bind(this, function(e)
		{
			for (var i = 0; i < e.length; i++)
			{
				(function(section)
				{
					var title = document.createElement('div');
					title.className = 'geMoreShapesSectionHeader';
					mxUtils.write(title, section.title);
					list.appendChild(title);
					var items = [];
					sections.push({title: section.title, items: items});

					for (var j = 0; j < section.entries.length; j++)
					{
						(function(entry)
						{
							var option = document.createElement('div');
							option.className = 'geMoreShapesItem';
							option.setAttribute('title', entry.title + ' (' + entry.id + ')');

							var checkbox = document.createElement('input');
							checkbox.setAttribute('type', 'checkbox');
							checkbox.setAttribute('aria-label', entry.title);
							checkbox.checked = editorUi.sidebar.isEntryVisible(entry.id);
							checkbox.defaultChecked = checkbox.checked;
							option.appendChild(checkbox);
							var label = document.createElement('span');
							mxUtils.write(label, entry.title);
							option.appendChild(label);
		
							list.appendChild(option);
							
							var itemClicked = function(evt)
							{
								if (evt == null || mxEvent.getSource(evt).nodeName != 'INPUT')
								{
									preview.style.textAlign = 'center';
									preview.style.padding = '0px';
									preview.style.color = '';
									preview.innerText = '';
									
									if (entry.desc != null)
									{
										var pre = document.createElement('pre');
										pre.style.boxSizing = 'border-box';
										pre.style.fontFamily = 'inherit';
										pre.style.margin = '20px';
										pre.style.right = '0px';
										pre.style.textAlign = 'left';
										mxUtils.write(pre, entry.desc);
										preview.appendChild(pre);
									}
									
									if (entry.imageCallback != null)
									{
										entry.imageCallback(preview);
									}
									else if (entry.image != null)
									{
										var img = document.createElement('img');
										img.setAttribute('border', '0');
										img.setAttribute('alt', entry.title || '');
										img.style.maxWidth = '100%';
										img.setAttribute('src', entry.image);
										preview.appendChild(img);
									}
									else if (entry.desc == null)
									{
										preview.style.padding = '20px';
										var hint = document.createElement('div');
										hint.className = 'geDialogHint';
										mxUtils.write(hint, mxResources.get('noPreview'));
										preview.appendChild(hint);
									}
									
									if (currentListItem != null)
									{
										currentListItem.classList.remove('geMoreShapesItemSelected');
									}

									currentListItem = option;
									currentListItem.classList.add('geMoreShapesItemSelected');
									
									if (evt != null)
									{
										mxEvent.consume(evt);
									}
								}
							};
							
							mxEvent.addListener(option, 'click', itemClicked);

							// Shows the preview for the keyboard
							mxEvent.addListener(checkbox, 'focus', function()
							{
								itemClicked();
							});
							mxEvent.addListener(option, 'dblclick', function(evt)
							{
								checkbox.checked = !checkbox.checked;
								mxEvent.consume(evt);
							});
							
							applyFunctions.push(function()
							{
								return (checkbox.checked) ? entry.id : null;
							});

							items.push({entry: entry, option: option, checkbox: checkbox});

							// Selects first entry
							if (i == 0 && j == 0)
							{
								itemClicked();
							}
						})(section.entries[j]);
					}
				})(e[i]);
			}
		});
		
		var hd = document.createElement('div');
		hd.className = 'geDialogTitle';
		mxUtils.write(hd, mxResources.get('shapes'));
		hd.style.position = 'absolute';
		hd.style.top = '0px';
		hd.style.left = '0px';
		hd.style.lineHeight = '40px';
		hd.style.height = '40px';
		hd.style.right = '0px';
		
		var list = document.createElement('div');
		var preview = document.createElement('div');
		
		list.style.position = 'absolute';
		list.style.top = '40px';
		list.style.left = '0px';
		list.style.width = '220px';
		list.style.bottom = '70px';
		list.style.overflow = 'auto';

		preview.className = 'geMoreShapesPreview';
		preview.style.position = 'absolute';
		preview.style.left = '220px';
		preview.style.right = '0px';
		preview.style.top = '40px';
		preview.style.bottom = '70px';
		preview.style.overflow = 'auto';
		preview.style.textAlign = 'center';

		// The preview takes the focus so that the arrow keys scroll it, Shift+Arrow
		// Right moves to it from the list and Shift+Arrow Left back to the library
		preview.setAttribute('tabindex', '0');
		preview.setAttribute('role', 'region');
		preview.setAttribute('aria-label', mxResources.get('preview'));
		preview.style.outlineOffset = '-2px';

		mxEvent.addListener(preview, 'keydown', function(evt)
		{
			if (evt.keyCode == 37 /* Left */ && mxEvent.isShiftDown(evt) &&
				!mxEvent.isAltDown(evt) && !mxEvent.isControlDown(evt) &&
				!mxEvent.isMetaDown(evt) && currentListItem != null)
			{
				currentListItem.querySelector('input').focus();
				mxEvent.consume(evt);
			}
		});

		var currentListItem = null;
		var applyFunctions = [];

		addEntries(entries);
		
		div.appendChild(hd);
		div.appendChild(list);
		div.appendChild(preview);
		
		var buttons = document.createElement('div');
		buttons.className = 'geDialogFooter';
		buttons.style.position = 'absolute';
		buttons.style.display = 'flex';
		buttons.style.alignItems = 'center';
		buttons.style.paddingRight = '16px';
		buttons.style.paddingLeft = '16px';
		buttons.style.left = '0px';
		buttons.style.right = '0px';
		buttons.style.bottom = '0px';
		buttons.style.height = '70px';

		var checksDiv = document.createElement('div');
		checksDiv.className = 'geMoreShapesFooterChecks';

		var labelsLabel = document.createElement('label');
		labelsLabel.className = 'geMoreShapesFooterCheck';
		var labels = document.createElement('input');
		labels.setAttribute('type', 'checkbox');
		labels.checked = editorUi.sidebar.sidebarTitles;
		labels.defaultChecked = labels.checked;
		labelsLabel.appendChild(labels);
		var labelsText = document.createElement('span');
		mxUtils.write(labelsText, mxResources.get('labels'));
		labelsLabel.appendChild(labelsText);
		checksDiv.appendChild(labelsLabel);

		var cb = document.createElement('input');
		cb.setAttribute('type', 'checkbox');

		if (isLocalStorage || mxClient.IS_CHROMEAPP)
		{
			var rememberLabel = document.createElement('label');
			rememberLabel.className = 'geMoreShapesFooterCheck';
			cb.checked = true;
			cb.defaultChecked = true;
			rememberLabel.appendChild(cb);
			var rememberText = document.createElement('span');
			mxUtils.write(rememberText, mxResources.get('rememberThisSetting'));
			rememberLabel.appendChild(rememberText);
			checksDiv.appendChild(rememberLabel);
		}

		buttons.appendChild(checksDiv);
		
		var cancelBtn = mxUtils.button(mxResources.get('cancel'), function()
		{
			editorUi.hideDialog();
		});
		cancelBtn.className = 'geBtn';
		
		var applyBtn = mxUtils.button(mxResources.get('apply'), function()
		{
	    	editorUi.hideDialog();
	    	var libs = [];
			
			for (var i = 0; i < applyFunctions.length; i++)
			{
				var lib = applyFunctions[i].apply(this, arguments);
				
				if (lib != null)
				{
					libs.push(lib);
				}
			}

			// Redirects scratchpad and search entries
			if ((Editor.currentTheme == 'simple' ||
				Editor.currentTheme == 'sketch' ||
				Editor.currentTheme == 'min') &&
				Editor.isSettingsEnabled())
			{
				var idx = mxUtils.indexOf(libs, '.scratchpad');

				if ((editorUi.scratchpad != null) != (idx >= 0 && libs.splice(idx, 1).length > 0))
				{
					editorUi.toggleScratchpad();
				}

				// Handles search after scratchpad
				idx = mxUtils.indexOf(libs, 'search');
				mxSettings.settings.search = (idx >= 0 && libs.splice(idx, 1).length > 0);
				editorUi.sidebar.showPalette('search', mxSettings.settings.search);

				if (cb.checked)
				{
					mxSettings.save();
				}
			}

			applyUsedShapes(libs, cb.checked);
			editorUi.sidebar.showEntries(libs.join(';'), cb.checked, true);
			editorUi.setSidebarTitles(labels.checked, cb.checked);
		});
		applyBtn.className = 'geBtn gePrimaryBtn';

		var btnsRight = document.createElement('div');
		btnsRight.style.flex = '1';
		btnsRight.style.textAlign = 'right';

		if (editorUi.editor.cancelFirst)
		{
			btnsRight.appendChild(cancelBtn);
			btnsRight.appendChild(applyBtn);
		}
		else
		{
			btnsRight.appendChild(applyBtn);
			btnsRight.appendChild(cancelBtn);
		}

		buttons.appendChild(btnsRight);

		div.appendChild(buttons);

		// The parts of the dialog for other looks (see SimpleLibraries.js)
		this.controls = {expanded: true, sections: sections, title: hd, list: list, preview: preview,
			buttons: buttons, checks: checksDiv, labels: labels,
			remember: (isLocalStorage || mxClient.IS_CHROMEAPP) ? cb : null,
			cancel: cancelBtn, apply: applyBtn, right: btnsRight};
	}
	else
	{
		var libFS = document.createElement('table');
		var tbody = document.createElement('tbody');
		div.style.height = '100%';
		div.style.overflow = 'auto';
		var row = document.createElement('tr');
		libFS.style.width = '100%';
		
		var leftDiv = document.createElement('td');
		var midDiv = document.createElement('td');
		var rightDiv = document.createElement('td');
				
		var addLibCB = mxUtils.bind(this, function(wrapperDiv, title, key, item)
		{
			var libCB = document.createElement('input');
			libCB.type = 'checkbox';
			libCB.setAttribute('aria-label', title);
			libFS.appendChild(libCB);
			
			libCB.checked = editorUi.sidebar.isEntryVisible(key);
			
			var libSpan = document.createElement('span');
			mxUtils.write(libSpan, title);
			
			var label = document.createElement('div');
			label.style.display = 'block';
			label.appendChild(libCB);
			label.appendChild(libSpan);
			
			mxEvent.addListener(libSpan, 'click', function(evt)
			{
				libCB.checked = !libCB.checked;
				mxEvent.consume(evt);
			});
			
			wrapperDiv.appendChild(label);

			if (item != null)
			{
				item.option = label;
				item.checkbox = libCB;
			}

			return function()
			{
				return (libCB.checked) ? key : null;
			};
		});
		
		row.appendChild(leftDiv);
		row.appendChild(midDiv);
		row.appendChild(rightDiv);
	
		tbody.appendChild(row);
		libFS.appendChild(tbody);
		
		var applyFunctions = [];
		var count = 0;
		
		// Counts total number of entries
		for (var i = 0; i < entries.length; i++)
		{
			for (var j = 0; j < entries[i].entries.length; j++)
			{
				count++;
			}
		}
		
		// Distributes entries on columns
		var cols = [leftDiv, midDiv, rightDiv];
		var counter = 0;
		
		for (var i = 0; i < entries.length; i++)
		{
			(function(section)
			{
				var items = [];
				sections.push({title: section.title, items: items});

				for (var j = 0; j < section.entries.length; j++)
				{
					(function(entry)
					{
						var index = Math.floor(counter / (count / 3));
						var item = {entry: entry};
						applyFunctions.push(addLibCB(cols[index], entry.title, entry.id, item));
						items.push(item);
						counter++;
					})(section.entries[j]);
				}
			})(entries[i]);
		}

		div.appendChild(libFS);

		var remember = document.createElement('div');
		remember.style.marginTop = '18px';
		remember.style.textAlign = 'center';

		var cb = document.createElement('input');
		
		if (isLocalStorage)
		{
			cb.setAttribute('type', 'checkbox');
			cb.setAttribute('aria-label', mxResources.get('rememberThisSetting'));
			cb.checked = true;
			cb.defaultChecked = true;
			remember.appendChild(cb);
			var span = document.createElement('span');
			mxUtils.write(span, ' ' + mxResources.get('rememberThisSetting'));
			remember.appendChild(span);
			
			mxEvent.addListener(span, 'click', function(evt)
			{
				cb.checked = !cb.checked;
				mxEvent.consume(evt);
			});
		}
		
		div.appendChild(remember);
		
		var cancelBtn = mxUtils.button(mxResources.get('cancel'), function()
		{
			editorUi.hideDialog();
		});
		cancelBtn.className = 'geBtn';
		
		var applyBtn = mxUtils.button(mxResources.get('apply'), function()
		{
			var libs = ['search'];
			
			for (var i = 0; i < applyFunctions.length; i++)
			{
				var lib = applyFunctions[i].apply(this, arguments);
				
				if (lib != null)
				{
					libs.push(lib);
				}
			}

			applyUsedShapes(libs, cb.checked);
			editorUi.sidebar.showEntries((libs.length > 0) ? libs.join(';') : '', cb.checked);
	    	editorUi.hideDialog();
		});
		applyBtn.className = 'geBtn gePrimaryBtn';
		
		var buttons = document.createElement('div');
		buttons.style.marginTop = '34px';
		buttons.style.textAlign = 'right';
		
		if (editorUi.editor.cancelFirst)
		{
			buttons.appendChild(cancelBtn);
			buttons.appendChild(applyBtn);
		}
		else
		{
			buttons.appendChild(applyBtn);
			buttons.appendChild(cancelBtn);
		}

		div.appendChild(buttons);

		// The parts of the dialog for other looks (see SimpleLibraries.js)
		this.controls = {expanded: false, sections: sections, table: libFS,
			remember: (isLocalStorage) ? cb : null, checks: remember, buttons: buttons,
			cancel: cancelBtn, apply: applyBtn};
	}

	this.container = div;

	// The layout of the Browser template in Simple (Fusion lays it out in
	// SimpleLibraries.js)
	MoreShapesDialog.install(editorUi, this);
};

/**
 * More Shapes on the Browser template of Fusion in every look: the
 * headline and how many libraries are on, the sections of the libraries
 * (and Enabled, the libraries that are on) as categories, a search of the
 * libraries, the libraries as tiles with a picture of their first shapes
 * and the checkbox of the dialog (a click on the tile, not on its checkbox,
 * shows its shapes: the preview of the dialog), Labels and Remember this
 * setting in the footer. The checkboxes and the buttons are those of the
 * dialog (MoreShapesDialog.controls), so Apply shows the same libraries,
 * labels and scratchpad as before.
 *
 * The layout (MoreShapesDialog.createLayout) takes a skin: the Classic skin
 * (MoreShapesDialog.skins.classic, docs/dialog-style-guide.md, the classes
 * of the Browser template of TemplateBrowser.js and its CSS in
 * grapheditor.css under .geBrowser and .geShapesDlg, which take the colors,
 * the font and the corners of the other dialogs of the theme) behind the
 * feature moreShapesDialog of Editor.featureDefaults
 * (Editor.isMoreShapesDialogEnabled), or the skin of Fusion, which
 * SimpleLibraries.js adds (MoreShapesDialog.skins.fusion), so the code
 * exists once. Where the feature is off the dialog keeps its layout of
 * before.
 */
MoreShapesDialog.skins = (MoreShapesDialog.skins != null) ? MoreShapesDialog.skins : {};

/**
 * The glyphs of the categories by the resource of the title of the section
 * (names of TemplateBrowser.glyphs and of SimpleUi.icons).
 */
MoreShapesDialog.sectionGlyphs = {standard: 'shapes', software: 'code', networking: 'network',
	business: 'briefcase', other: 'grid'};

/**
 * The outline glyphs of the Classic skin that the Browser template has not
 * (on a 24 grid, stroke 1.8, round caps, as TemplateBrowser.glyphs): the
 * icons check, note and back of Fusion.
 */
MoreShapesDialog.glyphs = {
	check: '<path d="M5 12.5l4.5 4.5L19 7.5"/>',
	note: '<path d="M5 4.5h14v10l-5 5H5z"/><path d="M19 14.5h-5v5"/>',
	back: '<path d="M19 12H5M11 6l-6 6 6 6"/>'
};

/**
 * Returns the image of the given glyph (MoreShapesDialog.glyphs, else
 * TemplateBrowser.glyphs) as a data URI, or null if there is no such glyph.
 */
MoreShapesDialog.getGlyphImage = function(name)
{
	if (name != null && Object.prototype.hasOwnProperty.call(MoreShapesDialog.glyphs, name))
	{
		return Editor.createSvgDataUri('<svg xmlns="http://www.w3.org/2000/svg" ' +
			'viewBox="0 0 24 24" fill="none" stroke="#000" stroke-width="1.8" ' +
			'stroke-linecap="round" stroke-linejoin="round">' +
			MoreShapesDialog.glyphs[name] + '</svg>');
	}
	else
	{
		return (typeof TemplateBrowser !== 'undefined') ? TemplateBrowser.getGlyphImage(name) : null;
	}
};

/**
 * Normalizes the given text for the search: lower case without accents
 * (as SimpleUi.normalize).
 */
MoreShapesDialog.normalize = function(text)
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
 * The Classic skin (docs/dialog-style-guide.md): the Browser template of
 * New (the classes of TemplateBrowser.skins.classic for the head, the
 * categories, the search and the footer), the tiles and the preview of
 * .geShapesDlg, the glyphs as masks in the color of the text, so that they
 * follow dark mode, the pictures on white paper as in the dialog of before,
 * checkboxes (no switches) and the buttons of the dialog in their order
 * (Editor.cancelFirst). A skin has the classes of the parts (footer is
 * optional), switches (the checkboxes are switches) and the builders
 * formatTitle, createIcon (with a fallback), createIconButton,
 * createSectionHead, nameWithDetail, normalize, prepare (before the layout),
 * isSearchFocused (if the search takes the focus) and isCancelFirst (the
 * order of the buttons).
 */
MoreShapesDialog.skins.classic = {
	name: 'classic',
	classes: {dialog: 'geBrowser geShapesDlg', replaced: 'geBrowserReplaced', head: 'geBrowserHead',
		subtitle: 'geDialogHint geBrowserSubtitle', body: 'geBrowserBody', cats: 'geBrowserCats',
		cat: 'geBrowserCat', catName: 'geBrowserCatName', count: 'geBrowserCount', on: 'geBrowserOn',
		main: 'geBrowserMain', search: 'geBrowserSearch', gridHead: 'geBrowserGridHead',
		grid: 'geShapesDlgGrid', inSection: 'geShapesDlgInSection', tile: 'geShapesDlgTile',
		tileOn: 'geShapesDlgOn', thumb: 'geShapesDlgThumb', open: 'geShapesDlgOpen',
		text: 'geShapesDlgText', name: 'geShapesDlgName', hint: 'geShapesDlgHint',
		sectionHint: 'geShapesDlgSectionHint', detail: 'geShapesDlgDetail',
		detailHead: 'geShapesDlgDetailHead', detailName: 'geShapesDlgName geShapesDlgDetailName',
		options: 'geShapesDlgOptions', option: 'geShapesDlgOption',
		footer: 'geBrowserFooter geShapesDlgFooter'},
	switches: false,
	/**
	 * Returns the given title as it is.
	 */
	formatTitle: function(title)
	{
		return title;
	},
	/**
	 * Returns a new glyph of the given name (TemplateBrowser.glyphs or
	 * MoreShapesDialog.glyphs), else of the fallback: a mask in the color of
	 * the text.
	 */
	createIcon: function(name, fallback)
	{
		var image = MoreShapesDialog.getGlyphImage(name);
		image = (image != null) ? image : MoreShapesDialog.getGlyphImage(fallback);
		var icon = document.createElement('span');
		icon.className = 'geBrowserGlyph';
		icon.setAttribute('aria-hidden', 'true');

		if (image != null)
		{
			icon.style.setProperty('--ge-browser-glyph', 'url(\'' + image + '\')');
		}

		return icon;
	},
	/**
	 * Returns a button with the glyph of the given name, the given title and
	 * click handler (the clear button of the search of the Browser template;
	 * back is a bit larger).
	 */
	createIconButton: function(name, title, fn)
	{
		var btn = document.createElement('button');
		btn.setAttribute('type', 'button');
		btn.className = 'geBrowserClear' + ((name != 'close') ? ' geShapesDlgIconBtn' : '');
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
	 * Returns the given name with the given detail in brackets, as the
	 * dialogs of the theme show them.
	 */
	nameWithDetail: function(name, detail)
	{
		return name + ' (' + detail + ')';
	},
	/**
	 * Normalizes the given text for the search.
	 */
	normalize: function(text)
	{
		return MoreShapesDialog.normalize(text);
	},
	/**
	 * Prepares the given content of the dialog (its size is set where it is
	 * shown, see MoreShapesDialog.getSize).
	 */
	prepare: function(ui, elt)
	{
		// The browser fills the dialog
	},
	/**
	 * Returns true if the search takes the focus when the dialog opens (not
	 * on touch devices, where the keyboard would cover the dialog).
	 */
	isSearchFocused: function(ui)
	{
		return !mxClient.IS_IOS && !mxClient.IS_ANDROID;
	},
	/**
	 * Returns true if Cancel comes before Apply (the order of the buttons of
	 * the dialogs of the theme).
	 */
	isCancelFirst: function(ui)
	{
		return ui.editor.cancelFirst;
	}
};

/**
 * Size of the content of More Shapes in the Classic skin (the frame adds
 * 48), limited to the window (MoreShapesDialog.getSize): the size of the
 * Browser template of New.
 */
MoreShapesDialog.size = {width: 1132, height: 692};

/**
 * Returns the skin of More Shapes for the current theme: the skin of Fusion
 * in Fusion (if its scripts are loaded), else the Classic skin.
 */
MoreShapesDialog.getSkin = function()
{
	return (typeof Editor.isSimpleModern === 'function' && Editor.isSimpleModern() &&
		MoreShapesDialog.skins.fusion != null) ? MoreShapesDialog.skins.fusion :
		MoreShapesDialog.skins.classic;
};

/**
 * Lays out the given More Shapes dialog in the Classic skin where the
 * feature moreShapesDialog is on (Editor.isMoreShapesDialogEnabled; Fusion
 * lays it out in SimpleLibraries.js). Called at the end of the constructor
 * of MoreShapesDialog.
 */
MoreShapesDialog.install = function(ui, dlg)
{
	if (ui != null && ui.editor != null && !ui.editor.isChromelessView() &&
		typeof Editor.isMoreShapesDialogEnabled === 'function' && Editor.isMoreShapesDialogEnabled() &&
		MoreShapesDialog.getSkin() == MoreShapesDialog.skins.classic)
	{
		try
		{
			MoreShapesDialog.createLayout(ui, dlg, MoreShapesDialog.skins.classic);
		}
		catch (e)
		{
			EditorUi.debug('MoreShapesDialog.install', [ui], 'error', [e]);
		}
	}
};

/**
 * Returns the size of the content of the given More Shapes dialog: the size
 * of the browser (MoreShapesDialog.size) limited to the window if the
 * dialog is laid out in the Classic skin, else the given size. Fusion sizes
 * its frame itself.
 */
MoreShapesDialog.getSize = function(dlg, width, height)
{
	if (dlg != null && dlg.layoutSkin != null && dlg.layoutSkin == MoreShapesDialog.skins.classic)
	{
		var ww = window.innerWidth || document.documentElement.clientWidth;
		var wh = window.innerHeight || document.documentElement.clientHeight;
		var margin = 48 + ((ww < 640) ? 0 : 32);

		width = Math.max(Math.min(MoreShapesDialog.size.width, ww - margin), 240);
		height = Math.max(Math.min(MoreShapesDialog.size.height, wh - margin), 240);
	}

	return {width: width, height: height};
};

/**
 * Returns the categories of the Browser template in the given skin: a
 * vertical tab list of rows with a glyph, a name and a count. Arrows, Home
 * and End move the focus and choose.
 */
MoreShapesDialog.createCats = function(skin, label)
{
	var classes = skin.classes;
	var cats = document.createElement('div');
	cats.className = classes.cats;
	cats.setAttribute('role', 'tablist');
	cats.setAttribute('aria-orientation', 'vertical');
	cats.setAttribute('aria-label', label);
	cats.rows = [];

	cats.addRow = function(name, iconName, count, fn)
	{
		var row = document.createElement('button');
		row.setAttribute('type', 'button');
		row.setAttribute('role', 'tab');
		row.className = classes.cat;
		row.appendChild(skin.createIcon(iconName, 'folder'));
		var text = document.createElement('span');
		text.className = classes.catName;
		mxUtils.write(text, name);
		row.appendChild(text);
		row.setAttribute('title', name);

		if (count != null)
		{
			var cnt = document.createElement('span');
			cnt.className = classes.count;
			mxUtils.write(cnt, String(count));
			row.appendChild(cnt);
			row.countNode = cnt;
		}

		row.smName = name;
		row.smShow = fn;

		mxEvent.addListener(row, 'keydown', function(evt)
		{
			var i = mxUtils.indexOf(cats.rows, row);
			var next = (evt.keyCode == 38) ? cats.rows[i - 1] : ((evt.keyCode == 40) ? cats.rows[i + 1] :
				((evt.keyCode == 36) ? cats.rows[0] : ((evt.keyCode == 35) ?
				cats.rows[cats.rows.length - 1] : null)));

			if (next != null)
			{
				next.focus();
				next.click();
				mxEvent.consume(evt);
			}
		});

		cats.appendChild(row);
		cats.rows.push(row);

		return row;
	};

	// Marks the given row as chosen (null for none, eg. a search)
	cats.setCurrent = function(row)
	{
		for (var i = 0; i < cats.rows.length; i++)
		{
			var on = cats.rows[i] == row;
			cats.rows[i].classList.toggle(classes.on, on);
			cats.rows[i].setAttribute('aria-selected', (on) ? 'true' : 'false');
			cats.rows[i].setAttribute('tabindex', (on || (row == null && i == 0)) ? '0' : '-1');
		}
	};

	return cats;
};

/**
 * Returns the search field of the Browser template in the given skin with a
 * button that clears it (the field calls fn 150 ms after typing).
 */
MoreShapesDialog.createSearch = function(skin, placeholder, fn)
{
	var search = document.createElement('div');
	search.className = skin.classes.search;
	search.appendChild(skin.createIcon('search'));
	var input = document.createElement('input');
	input.setAttribute('type', 'text');
	input.setAttribute('placeholder', placeholder);
	input.setAttribute('aria-label', placeholder);
	input.setAttribute('autocomplete', 'off');
	input.setAttribute('spellcheck', 'false');
	search.appendChild(input);
	var thread = null;

	mxEvent.addListener(input, 'input', function()
	{
		window.clearTimeout(thread);
		thread = window.setTimeout(function()
		{
			thread = null;
			fn(mxUtils.trim(input.value));
		}, 150);
	});

	// Escape clears the search before it closes the dialog
	mxEvent.addListener(input, 'keydown', function(evt)
	{
		if (evt.keyCode == 27 && input.value != '')
		{
			input.value = '';
			fn('');
			mxEvent.consume(evt);
		}
	});

	search.appendChild(skin.createIconButton('close', mxResources.get('reset'), function()
	{
		input.value = '';
		fn('');
		input.focus();
	}));

	search.input = input;

	return search;
};

/**
 * Replaces the layout of the given More Shapes dialog with the Browser
 * template in the given skin. Returns the skin, or null if the dialog keeps
 * its layout (if its content has changed). The skin is also dlg.layoutSkin.
 */
MoreShapesDialog.createLayout = function(ui, dlg, skin)
{
	var classes = skin.classes;
	var c = dlg.controls;
	var elt = dlg.container;

	// Keeps the previous layout if the dialog has changed
	if (c == null || c.sections == null || c.apply == null || c.cancel == null ||
		c.buttons == null || c.buttons.parentNode != elt)
	{
		return null;
	}

	var items = [];

	for (var i = 0; i < c.sections.length; i++)
	{
		for (var j = 0; j < c.sections[i].items.length; j++)
		{
			var item = c.sections[i].items[j];

			if (item.checkbox == null || item.entry == null)
			{
				return null;
			}

			item.section = c.sections[i];
			items.push(item);
		}
	}

	elt.classList.add.apply(elt.classList, classes.dialog.split(' '));
	elt.style.height = '';
	elt.style.overflow = '';
	skin.prepare(ui, elt);

	// The previous parts stay in the DOM, hidden (the list keeps the
	// entries that show the preview)
	for (var i = 0; i < elt.children.length; i++)
	{
		if (elt.children[i] != c.buttons)
		{
			elt.children[i].classList.add(classes.replaced);
		}
	}

	// The title of the dialog is not the headline of the template
	if (c.title != null && c.title.parentNode != null)
	{
		c.title.parentNode.removeChild(c.title);
	}

	// The headline and how many libraries are on
	var head = document.createElement('div');
	head.className = classes.head;
	var h3 = document.createElement('h3');
	mxUtils.write(h3, skin.formatTitle(mxResources.get('moreShapes')));
	head.appendChild(h3);
	var sub = document.createElement('div');
	sub.className = classes.subtitle;
	head.appendChild(sub);
	elt.insertBefore(head, elt.firstChild);

	var body = document.createElement('div');
	body.className = classes.body;
	elt.insertBefore(body, c.buttons);

	var cats = MoreShapesDialog.createCats(skin, mxResources.get('libraries'));
	body.appendChild(cats);

	var main = document.createElement('div');
	main.className = classes.main;
	body.appendChild(main);

	// The search filters the libraries of all sections as the user types
	var search = MoreShapesDialog.createSearch(skin, mxResources.get('searchLibraries'), function(value)
	{
		show((value == '') ? first : null);
	});
	var input = search.input;
	main.appendChild(search);

	var gridHead = skin.createSectionHead('');
	gridHead.classList.add(classes.gridHead);
	main.appendChild(gridHead);

	var grid = document.createElement('div');
	grid.className = classes.grid;
	grid.setAttribute('role', 'tabpanel');
	main.appendChild(grid);

	// The preview of a library: the preview of the dialog with its name and
	// checkbox, back returns to the tiles
	var detail = null;
	var detailHead = null;
	var detailName = null;
	var detailItem = null;
	var back = null;

	var closePreview = function(focus)
	{
		if (detailItem != null)
		{
			var item = detailItem;
			detailItem = null;
			item.tile.appendChild(item.checkbox);
			detail.style.display = 'none';
			grid.style.display = '';
			gridHead.style.display = '';

			if (focus && item.openBtn != null)
			{
				item.openBtn.focus();
			}
		}
	};

	var showPreview = function(item)
	{
		closePreview();
		detailItem = item;
		detailName.textContent = '';
		mxUtils.write(detailName, item.entry.title);
		detailHead.appendChild(item.checkbox);
		grid.style.display = 'none';
		gridHead.style.display = 'none';
		detail.style.display = '';

		// The entry of the dialog shows its preview
		item.option.click();
		c.preview.scrollTop = 0;
		back.focus();
	};

	if (c.preview != null && c.list != null)
	{
		detail = document.createElement('div');
		detail.className = classes.detail;
		detail.style.display = 'none';
		detailHead = document.createElement('div');
		detailHead.className = classes.detailHead;
		back = skin.createIconButton('back', mxResources.get('back'), function()
		{
			closePreview(true);
		});
		detailHead.appendChild(back);
		detailName = document.createElement('div');
		detailName.className = classes.detailName;
		detailName.setAttribute('role', 'heading');
		detailName.setAttribute('aria-level', '3');
		detailHead.appendChild(detailName);
		detail.appendChild(detailHead);

		var preview = c.preview;
		preview.classList.remove(classes.replaced);
		preview.style.position = '';
		preview.style.left = '';
		preview.style.right = '';
		preview.style.top = '';
		preview.style.bottom = '';
		detail.appendChild(preview);
		main.appendChild(detail);

		// Shift+Arrow Left in the preview goes back (the checkbox is no
		// longer in its entry of the list)
		detail.addEventListener('keydown', function(evt)
		{
			if (evt.keyCode == 37 && mxEvent.isShiftDown(evt) && !mxEvent.isAltDown(evt) &&
				!mxEvent.isControlDown(evt) && !mxEvent.isMetaDown(evt))
			{
				closePreview(true);
				mxEvent.consume(evt);
			}
		}, true);
	}

	var enabledRow = null;

	// The number of libraries that are on in the subtitle and in Enabled
	var updateCounts = function()
	{
		var n = 0;

		for (var i = 0; i < items.length; i++)
		{
			var on = items[i].checkbox.checked;
			items[i].tile.classList.toggle(classes.tileOn, on);

			if (on)
			{
				n++;
			}
		}

		sub.textContent = '';
		mxUtils.write(sub, mxResources.get('librariesOnOf', [n, items.length]));

		if (enabledRow != null)
		{
			enabledRow.countNode.textContent = String(n);
		}
	};

	// The tiles: the picture of the first shapes of the library (the top of
	// its preview) and the name with its section or description in a button
	// that shows its shapes, and the checkbox of the dialog (a switch in
	// Fusion)
	for (var i = 0; i < items.length; i++)
	{
		(function(item)
		{
			var entry = item.entry;
			var tile = document.createElement('div');
			tile.className = classes.tile;
			tile.setAttribute('title', entry.title + ((entry.id != null) ? ' (' + entry.id + ')' : ''));
			item.tile = tile;

			var thumb = document.createElement('span');
			thumb.className = classes.thumb;
			thumb.setAttribute('aria-hidden', 'true');

			// Previews of custom libraries are only shown if they are images
			// (data or http(s) URLs)
			if (entry.image != null && /^(data:image\/|https?:\/\/|[^:]*$)/i.test(String(entry.image)))
			{
				var img = document.createElement('img');
				img.setAttribute('loading', 'lazy');
				img.setAttribute('alt', '');
				img.setAttribute('src', entry.image);
				thumb.appendChild(img);
			}
			else
			{
				thumb.appendChild(skin.createIcon((entry.id == 'search') ? 'search' :
					((entry.id == '.scratchpad') ? 'note' : 'shapes')));
			}

			// Shows the shapes where the dialog has a preview, else the tile
			// switches the library
			var open = null;

			if (detail != null && item.option != null)
			{
				open = document.createElement('button');
				open.setAttribute('type', 'button');
				open.className = classes.open;
				open.setAttribute('aria-label', skin.nameWithDetail(entry.title, mxResources.get('preview')));
				item.openBtn = open;
				tile.appendChild(open);
			}

			var parent = (open != null) ? open : tile;
			parent.appendChild(thumb);

			var text = document.createElement('span');
			text.className = classes.text;
			var name = document.createElement('span');
			name.className = classes.name;
			mxUtils.write(name, entry.title);
			text.appendChild(name);
			var hint = document.createElement('span');
			hint.className = classes.hint + ((entry.desc == null) ? ' ' + classes.sectionHint : '');
			mxUtils.write(hint, (entry.desc != null) ? entry.desc : item.section.title);
			text.appendChild(hint);
			parent.appendChild(text);

			var cb = item.checkbox;

			if (skin.switches)
			{
				cb.setAttribute('role', 'switch');
			}

			cb.setAttribute('aria-label', entry.title);
			tile.appendChild(cb);

			mxEvent.addListener(cb, 'change', updateCounts);
			grid.appendChild(tile);

			// A click on the tile (not on its checkbox) shows its shapes, or
			// switches the library if the dialog has no preview
			mxEvent.addListener(tile, 'click', function(evt)
			{
				if (mxEvent.getSource(evt) != cb)
				{
					if (open != null)
					{
						showPreview(item);
					}
					else
					{
						cb.click();
					}
				}
			});
		})(items[i]);
	}

	// Shows the tiles of the given category (or of the search if row is null)
	var show = function(row)
	{
		closePreview();
		var list = (row != null) ? row.smShow() : [];

		if (row == null)
		{
			var terms = skin.normalize(mxUtils.trim(input.value)).split(/\s+/);

			list = items.filter(function(item)
			{
				var text = skin.normalize(item.entry.title + ' ' + (item.entry.id || '') +
					' ' + item.section.title);

				return terms.every(function(t)
				{
					return text.indexOf(t) >= 0;
				});
			});
		}

		// The tiles stay in the grid (in the order of the sections), the
		// others are hidden
		grid.classList.toggle(classes.inSection, row != null && row.smSection != null);

		for (var i = 0; i < items.length; i++)
		{
			items[i].tile.style.display = (mxUtils.indexOf(list, items[i]) >= 0) ? '' : 'none';
		}

		cats.setCurrent(row);
		gridHead.textContent = '';

		if (row != null)
		{
			mxUtils.write(gridHead, skin.nameWithDetail(row.smName, list.length));
			grid.setAttribute('aria-label', row.smName);
		}
		else
		{
			mxUtils.write(gridHead, mxResources.get((list.length > 0) ? 'resultsFor' : 'noResultsFor',
				[mxUtils.trim(input.value)]));
			grid.setAttribute('aria-label', mxResources.get('search'));
		}

		grid.scrollTop = 0;
	};

	// The categories: Enabled and the sections of the dialog; a category
	// ends the search
	var addCat = function(name, iconName, count, fn)
	{
		var row = cats.addRow(name, iconName, count, fn);

		mxEvent.addListener(row, 'click', function()
		{
			input.value = '';
			show(row);
		});

		return row;
	};

	enabledRow = addCat(mxResources.get('enabled'), 'check', 0, function()
	{
		return items.filter(function(item)
		{
			return item.checkbox.checked;
		});
	});

	var first = null;

	for (var i = 0; i < c.sections.length; i++)
	{
		(function(section)
		{
			var sectionItems = section.items.filter(function(item)
			{
				return mxUtils.indexOf(items, item) >= 0;
			});

			if (sectionItems.length > 0)
			{
				var iconName = null;

				for (var k in MoreShapesDialog.sectionGlyphs)
				{
					if (section.title == mxResources.get(k))
					{
						iconName = MoreShapesDialog.sectionGlyphs[k];
					}
				}

				var row = addCat(section.title, iconName, sectionItems.length, function()
				{
					return sectionItems;
				});

				row.smSection = section;

				if (first == null)
				{
					first = row;
				}
			}
		})(c.sections[i]);
	}

	if (first == null)
	{
		first = enabledRow;
	}

	// The footer: Labels and Remember this setting on the left, Cancel and
	// Apply on the right
	var btns = c.buttons;
	btns.style.cssText = '';
	btns.className = (classes.footer != null) ? classes.footer : '';
	var options = document.createElement('div');
	options.className = classes.options;

	if (c.checks != null)
	{
		if (c.expanded)
		{
			c.checks.className = classes.options;
			options = c.checks;

			for (var i = 0; i < options.children.length; i++)
			{
				options.children[i].className = classes.option;
			}
		}
		else if (c.remember != null)
		{
			c.checks.style.cssText = '';
			c.checks.className = classes.option;
			c.checks.classList.remove(classes.replaced);
			options.appendChild(c.checks);
		}
	}

	if (skin.switches)
	{
		var switches = [c.labels, c.remember];

		for (var i = 0; i < switches.length; i++)
		{
			if (switches[i] != null)
			{
				switches[i].setAttribute('role', 'switch');
			}
		}
	}

	btns.textContent = '';
	btns.appendChild(options);

	// The order of the buttons of the theme
	if (skin.isCancelFirst(ui))
	{
		btns.appendChild(c.cancel);
		btns.appendChild(c.apply);
	}
	else
	{
		btns.appendChild(c.apply);
		btns.appendChild(c.cancel);
	}

	// Enter applies (also in the search field, which searches as the user
	// types); buttons keep their own Enter
	mxEvent.addListener(elt, 'keydown', function(evt)
	{
		var src = mxEvent.getSource(evt);

		if (evt.keyCode == 13 && !mxEvent.isAltDown(evt) && !mxEvent.isShiftDown(evt) &&
			src != null && src.nodeName != 'BUTTON' && src.nodeName != 'TEXTAREA' &&
			src.nodeName != 'SELECT' && src.nodeName != 'A' && !c.apply.disabled)
		{
			c.apply.click();
			mxEvent.consume(evt);
		}
	});

	updateCounts();
	show(first);

	// The search has the focus where the keyboard does not cover the dialog
	window.setTimeout(function()
	{
		if (elt.parentNode != null && skin.isSearchFocused(ui))
		{
			input.focus();
		}
	}, 0);

	dlg.layoutSkin = skin;

	return skin;
};

var PluginsDialog = function(editorUi, addFn, delFn, closeOnly)
{
	var div = document.createElement('div');
	div.style.paddingBottom = '10px';

	var hd = document.createElement('h3');
	mxUtils.write(hd, mxResources.get('plugins'));
	div.appendChild(hd);

	var inner = document.createElement('div');
	inner.className = 'geDialogSection';
	inner.style.height = '160px';
	inner.style.overflow = 'auto';
	inner.style.fontSize = '13px';

	var plugins = mxSettings.getPlugins().slice();
	var changed = false;

	// Removes the plugin at the given index from the list
	function removePlugin(index)
	{
		if (delFn != null)
		{
			delFn(plugins[index]);
		}

		plugins.splice(index, 1);
		refresh();
	}

	function refresh()
	{
		changed = true;

		if (plugins.length == 0)
		{
			inner.innerText = '';
			var noPlugins = document.createElement('div');
			noPlugins.className = 'geDialogHint';
			mxUtils.write(noPlugins, mxResources.get('noPlugins'));
			inner.appendChild(noPlugins);
		}
		else
		{
			inner.innerText = '';

			for (var i = 0; i < plugins.length; i++)
			{
				var span = document.createElement('span');
				span.style.display = 'flex';
				span.style.alignItems = 'center';
				span.style.whiteSpace = 'nowrap';
				span.style.minHeight = '26px';

				var img = document.createElement('img');
				img.src = Editor.trashImage;
				img.style.cursor = 'pointer';
				img.style.marginRight = '8px';
				img.style.width = '16px';
				img.style.flexShrink = '0';
				img.setAttribute('title', mxResources.get('delete'));
				span.appendChild(img);

				var nameSpan = document.createElement('span');
				nameSpan.style.overflow = 'hidden';
				nameSpan.style.textOverflow = 'ellipsis';
				mxUtils.write(nameSpan, plugins[i]);
				span.appendChild(nameSpan);

				inner.appendChild(span);

				mxEvent.addListener(img, 'click', (function(index)
				{
					return function()
					{
						editorUi.confirm(mxResources.get('delete') + ' "' + plugins[index] + '"?', function()
						{
							removePlugin(index);
						});
					};
				})(i));
			}
		}
	}

	div.appendChild(inner);
	refresh();
	changed = false;

	// Inline "add built-in" row (webapp only). Desktop overrides addFn to
	// pick a file from disk, so we keep the legacy bottom Add button there.
	var pluginsSelect = null;
	var inlineAddBtn = null;

	if (addFn == null)
	{
		var addRow = document.createElement('div');
		addRow.style.display = 'flex';
		addRow.style.alignItems = 'center';
		addRow.style.gap = '8px';
		addRow.style.marginTop = '10px';

		pluginsSelect = document.createElement('select');
		pluginsSelect.style.flex = '1';
		pluginsSelect.style.minWidth = '0';
		addRow.appendChild(pluginsSelect);

		inlineAddBtn = mxUtils.button(mxResources.get('add'), function()
		{
			var key = pluginsSelect.value;

			if (key == '')
			{
				return;
			}

			var url = App.pluginRegistry[key];

			if (url != null && mxUtils.indexOf(plugins, url) < 0)
			{
				plugins.push(url);
				refresh();
			}
		});
		inlineAddBtn.className = 'geBtn';
		inlineAddBtn.style.margin = '0';
		inlineAddBtn.disabled = true;
		addRow.appendChild(inlineAddBtn);

		mxEvent.addListener(pluginsSelect, 'change', function()
		{
			inlineAddBtn.disabled = (pluginsSelect.value == '');
		});

		if (ALLOW_CUSTOM_PLUGINS)
		{
			var customBtn = mxUtils.button(mxResources.get('custom') + '...', function()
			{
				// The prompt closes itself (a second hideDialog closed Plugins
				// too since the inline row replaced the dialog of Add)
				var dlg = new FilenameDialog(editorUi, '', mxResources.get('add'), function(newValue)
				{
					if (newValue != null && newValue.length > 0)
					{
						var tokens = newValue.split(';');

						for (var i = 0; i < tokens.length; i++)
						{
							var token = tokens[i];
							var url = App.pluginRegistry[token];

							if (url != null)
							{
								token = url;
							}

							if (token.length > 0 && mxUtils.indexOf(plugins, token) < 0)
							{
								plugins.push(token);
							}
						}

						refresh();
					}
				}, mxResources.get('enterValue') + ' (' + mxResources.get('url') + ')');

				editorUi.showDialog(dlg.container, 300, 80, true, true);
				dlg.init();
			});
			customBtn.className = 'geBtn';
			customBtn.style.margin = '0';
			addRow.appendChild(customBtn);
		}

		div.appendChild(addRow);
	}

	// Rebuilds the dropdown so already-loaded plugins are disabled but visible
	function refreshAddOptions()
	{
		if (pluginsSelect == null)
		{
			return;
		}

		pluginsSelect.innerText = '';

		var placeholder = document.createElement('option');
		placeholder.value = '';
		mxUtils.write(placeholder, mxResources.get('chooseAnOption') || 'Choose…');
		pluginsSelect.appendChild(placeholder);

		for (var i = 0; i < App.publicPlugin.length; i++)
		{
			var key = App.publicPlugin[i];
			var url = App.pluginRegistry[key];
			var option = document.createElement('option');
			mxUtils.write(option, key);
			option.value = key;

			if (url == null || mxUtils.indexOf(plugins, url) >= 0)
			{
				option.disabled = true;
			}

			pluginsSelect.appendChild(option);
		}

		if (inlineAddBtn != null)
		{
			inlineAddBtn.disabled = true;
		}
	}

	// Hook the dropdown refresh into the existing list refresh path
	var refreshList = refresh;

	refresh = function()
	{
		refreshList();
		refreshAddOptions();
	};

	refreshAddOptions();

	// Desktop keeps a bottom Add button driven by addFn (file picker etc.)
	var addBtn = null;

	if (addFn != null)
	{
		addBtn = mxUtils.button(mxResources.get('add'), function()
		{
			addFn(function(newPlugin)
			{
				if (newPlugin && mxUtils.indexOf(plugins, newPlugin) < 0)
				{
					plugins.push(newPlugin);
				}

				refresh();
			});
		});
		addBtn.className = 'geBtn';
	}

	var cancelBtn = mxUtils.button(mxResources.get('cancel'), function()
	{
		editorUi.hideDialog();
	});

	cancelBtn.className = 'geBtn';

	var applyBtn = mxUtils.button(closeOnly? mxResources.get('close') : mxResources.get('apply'), function()
	{
		if (changed)
		{
			mxSettings.setPlugins(plugins);
			mxSettings.save();
			editorUi.hideDialog();
			editorUi.alert(mxResources.get('restartForChangeRequired'));
		}
		else
		{
			editorUi.hideDialog();
		}
	});

	applyBtn.className = 'geBtn gePrimaryBtn';

	var buttons = document.createElement('div');
	buttons.style.marginTop = '34px';
	buttons.style.textAlign = 'right';

	if (!editorUi.isOffline())
	{
		buttons.appendChild(editorUi.createHelpIcon('https://www.drawio.com/doc/faq/plugins'));
	}

	if (editorUi.editor.cancelFirst)
	{
		if (!closeOnly)
		{
			buttons.appendChild(cancelBtn);
		}

		if (addBtn != null)
		{
			buttons.appendChild(addBtn);
		}

		buttons.appendChild(applyBtn);
	}
	else
	{
		if (addBtn != null)
		{
			buttons.appendChild(addBtn);
		}

		buttons.appendChild(applyBtn);

		if (!closeOnly)
		{
			buttons.appendChild(cancelBtn);
		}
	}

	div.appendChild(buttons);

	// The parts of the dialog for layouts that rearrange them (the Form
	// template of Simple Modern, see SimpleSettings.js)
	this.controls = {title: hd, list: inner, plugins: plugins, remove: removePlugin,
		addRow: addRow, select: pluginsSelect, add: inlineAddBtn, custom: customBtn,
		addButton: addBtn, buttons: buttons, apply: applyBtn, cancel: cancelBtn,
		closeOnly: closeOnly == true};
	this.container = div;

	// The layout of Fusion in the Classic skin (SettingsLayouts.js)
	if (typeof editorUi.installPluginsLayout === 'function')
	{
		editorUi.installPluginsLayout(this);
	}
};

var CropImageDialog = function(editorUi, image, clipPath, fn)
{
	var div = document.createElement('div');
	div.style.display = 'flex';
	div.style.flexDirection = 'column';
	div.style.height = '100%';

	var croppingDiv = document.createElement('div');
	croppingDiv.style.flex = '1';
	croppingDiv.style.minHeight = '0';
	croppingDiv.style.overflow = 'auto';
	croppingDiv.style.border = '1px solid';
	
	div.appendChild(croppingDiv);

	var imageUrl = image.replace(';base64', '');
	var cropGraph = null, bgCell = null, initGeo = null,
		arcSizeVal = 5, cropCell = new mxCell('', new mxGeometry(0, 0, 1, 1), ''),
		imgW = 0, imgH = 0,
		commonStyle = 'shape=image;fillColor=none;rotatable=0;cloneable=0;deletable=0;image=' +
						imageUrl + ';clipPath=',
		bgDimStyle = 'shape=image;fillColor=none;movable=0;resizable=0;editable=0;' +
			'connectable=0;rotatable=0;deletable=0;opacity=40;image=' + imageUrl + ';',
		bgFullStyle = 'shape=image;fillColor=none;movable=0;resizable=0;editable=0;' +
			'connectable=0;rotatable=0;deletable=0;image=' + imageUrl + ';';

	function fitGraph()
	{
		if (cropGraph != null)
		{
			croppingDiv.style.overflow = 'hidden';
			cropGraph.maxFitScale = null;
			cropGraph.fit(8);
			cropGraph.center();
			croppingDiv.style.overflow = 'auto';
		}
	};

	var imgObj = new Image();
	imgObj.onload = init;
	imgObj.onerror = function()
	{
		imgObj.onload = null;
		imgObj.src = Editor.errorImage;
	};
	imgObj.src = image;

	function init()
	{
		imgW = imgObj.naturalWidth;
		imgH = imgObj.naturalHeight;

		initGeo = new mxGeometry(imgW * 0.15, imgH * 0.15,
			imgW * 0.7, imgH * 0.7);
		cropCell.geometry = initGeo.clone();

		cropGraph = new Graph(croppingDiv);
		cropGraph.autoExtend = false;
		cropGraph.autoScroll = false;
		cropGraph.setGridEnabled(false);
		cropGraph.setEnabled(true);
		cropGraph.setPanning(true);
		cropGraph.setConnectable(false);
		cropGraph.getRubberband().setEnabled(false);
		cropGraph.graphHandler.allowLivePreview = false;
		cropGraph.centerZoom = true;
		cropGraph.background = '#ffffff';

		var origCreateVertexHandler = cropGraph.createVertexHandler;

		cropGraph.createVertexHandler = function()
		{
			var handler = origCreateVertexHandler.apply(this, arguments);
			handler.livePreview = false;
			return handler;
		};

		var origIsCellSelectable = cropGraph.isCellSelectable;

		cropGraph.isCellSelectable = function(cell)
		{
			return cell === cropCell && origIsCellSelectable.apply(this, arguments);
		};

		bgCell = new mxCell('', new mxGeometry(0, 0, imgW, imgH), bgDimStyle);
		bgCell.vertex = true;
		cropGraph.addCell(bgCell);

		if (clipPath != null)
		{
			//Find position and size of cropCell
			try
			{
				if (clipPath.substring(0, 5) == 'inset')
				{
					var geo = cropCell.geometry;
					var tokens = clipPath.match(/\(([^)]+)\)/)[1].split(/[ ,]+/);

					var top = parseFloat(tokens[0]);
					var right = parseFloat(tokens[1]);
					var bottom = parseFloat(tokens[2]);
					var left = parseFloat(tokens[3]);

					if (isFinite(top) && isFinite(right) && isFinite(bottom) && isFinite(left))
					{
						geo.x = left / 100 * imgW;
						geo.y = top / 100 * imgH;
						geo.width = (100 - right) / 100 * imgW - geo.x;
						geo.height = (100 - bottom) / 100 * imgH - geo.y;

						if (tokens[4] == 'round')
						{
							if (tokens[5] == '50%')
							{
								ellipseInput.setAttribute('checked', 'checked');
							}
							else
							{
								arcSizeVal = parseInt(tokens[5]);
								arcSize.value = arcSizeVal;
								roundedInput.setAttribute('checked', 'checked');
								arcSizeDiv.style.visibility = 'visible';
							}
						}
						else
						{
							rectInput.setAttribute('checked', 'checked');
						}
					}
					else //Invalid clipPath
					{
						clipPath = null;
					}
				}
				else //The dialog supports inset only
				{
					clipPath = null;
				}
			}
			catch (e){} //Ignore
		}

		cropCell.style = getCropCellStyle(clipPath);
		cropCell.vertex = true;
		cropGraph.addCell(cropCell);
		cropGraph.selectAll();

		function updateCropCell()
		{
			cropGraph.model.setStyle(cropCell, getCropCellStyle());
			updateInputs();
		};

		cropGraph.addListener(mxEvent.CELLS_MOVED, updateCropCell);
		cropGraph.addListener(mxEvent.CELLS_RESIZED, updateCropCell);

		var origMouseUp = cropGraph.graphHandler.mouseUp;
		var origMouseDown = cropGraph.graphHandler.mouseDown;

		cropGraph.graphHandler.mouseUp = function()
		{
			origMouseUp.apply(this, arguments);

			if (bgCell != null)
			{
				cropGraph.model.setStyle(bgCell, bgDimStyle);
			}
		};

		cropGraph.graphHandler.mouseDown = function()
		{
			origMouseDown.apply(this, arguments);

			if (bgCell != null)
			{
				cropGraph.model.setStyle(bgCell, bgFullStyle);
			}
		};

		cropGraph.dblClick = function(){} //Disable text adding

		var origChangeSelection = cropGraph.getSelectionModel().changeSelection;

		//Prevent deselection
		cropGraph.getSelectionModel().changeSelection = function()
		{
			origChangeSelection.call(this, [cropCell], [cropCell]);
		};

		updateInputs();
		fitGraph();
	};

	// Zoom buttons
	var zoomBtns = document.createElement('div');
	zoomBtns.style.display = 'flex';
	zoomBtns.style.flexShrink = '0';
	zoomBtns.style.alignItems = 'center';
	zoomBtns.style.justifyContent = 'center';
	zoomBtns.style.paddingTop = '6px';

	var zoomInBtn = editorUi.createToolbarButton(Editor.zoomInImage,
		mxResources.get('zoomIn'), function()
	{
		if (cropGraph != null)
		{
			cropGraph.zoomIn()
		}
	});

	var zoomOutBtn = editorUi.createToolbarButton(Editor.zoomOutImage,
		mxResources.get('zoomOut'), function()
	{
		if (cropGraph != null)
		{
			cropGraph.zoomOut();
		}
	});

	var zoomFitBtn = editorUi.createToolbarButton(Editor.zoomFitImage,
		mxResources.get('fit'), function()
	{
		fitGraph();
	});

	zoomBtns.appendChild(zoomInBtn);
	zoomBtns.appendChild(zoomOutBtn);
	zoomBtns.appendChild(zoomFitBtn);

	var inputStyle = 'width:46px;margin:0 2px;text-align:right;';

	function createInput(label)
	{
		var lbl = document.createElement('span');
		lbl.style.marginLeft = '6px';
		lbl.style.fontSize = '11px';
		mxUtils.write(lbl, label);
		zoomBtns.appendChild(lbl);

		var input = document.createElement('input');
		input.setAttribute('type', 'text');
		input.style.cssText = inputStyle;
		zoomBtns.appendChild(input);

		return input;
	};

	var xInput = createInput('X');
	var yInput = createInput('Y');
	var wInput = createInput('W');
	var hInput = createInput('H');

	function updateInputs()
	{
		var geo = cropCell.geometry;
		xInput.value = Math.round(geo.x);
		yInput.value = Math.round(geo.y);
		wInput.value = Math.round(geo.width);
		hInput.value = Math.round(geo.height);
	};

	function applyInputs()
	{
		if (cropGraph == null) return;

		var x = parseFloat(xInput.value);
		var y = parseFloat(yInput.value);
		var w = parseFloat(wInput.value);
		var h = parseFloat(hInput.value);

		if (isFinite(x) && isFinite(y) && isFinite(w) && isFinite(h) && w > 0 && h > 0)
		{
			var geo = cropCell.geometry.clone();
			geo.x = x;
			geo.y = y;
			geo.width = w;
			geo.height = h;
			cropGraph.model.setGeometry(cropCell, geo);
			cropGraph.model.setStyle(cropCell, getCropCellStyle());
			cropGraph.selectAll();
		}
	};

	mxEvent.addListener(xInput, 'change', applyInputs);
	mxEvent.addListener(yInput, 'change', applyInputs);
	mxEvent.addListener(wInput, 'change', applyInputs);
	mxEvent.addListener(hInput, 'change', applyInputs);

	div.appendChild(zoomBtns);

	var radioDiv = document.createElement('div');
	radioDiv.style.whiteSpace = 'nowrap';
	radioDiv.style.display = 'flex';
	radioDiv.style.flexShrink = '0';
	radioDiv.style.alignItems = 'center';
	radioDiv.style.justifyContent = 'center';

	var rectInput = document.createElement('input');
	rectInput.setAttribute('type', 'radio');
	rectInput.setAttribute('id', 'croppingRect');
	rectInput.setAttribute('name', 'croppingShape');
	rectInput.setAttribute('checked', 'checked');
	rectInput.style.margin = '5px';
	radioDiv.appendChild(rectInput);

	var rectLbl = document.createElement('label');
	rectLbl.setAttribute('for', 'croppingRect');
	rectLbl.style.overflow = 'hidden';
	rectLbl.style.textOverflow = 'ellipsis';
	rectLbl.style.padding = '3px';
	mxUtils.write(rectLbl, mxResources.get('rectangle'));
	radioDiv.appendChild(rectLbl);

	var roundedInput = document.createElement('input');
	roundedInput.setAttribute('type', 'radio');
	roundedInput.setAttribute('id', 'croppingRounded');
	roundedInput.setAttribute('name', 'croppingShape');
	roundedInput.style.margin = '5px';
	radioDiv.appendChild(roundedInput);

	var roundedLbl = document.createElement('label');
	roundedLbl.setAttribute('for', 'croppingRounded');
	roundedLbl.style.overflow = 'hidden';
	roundedLbl.style.textOverflow = 'ellipsis';
	roundedLbl.style.padding = '3px';
	mxUtils.write(roundedLbl, mxResources.get('rounded'));
	radioDiv.appendChild(roundedLbl);

	var ellipseInput = document.createElement('input');
	ellipseInput.setAttribute('type', 'radio');
	ellipseInput.setAttribute('id', 'croppingEllipse');
	ellipseInput.setAttribute('name', 'croppingShape');
	ellipseInput.style.margin = '5px';
	radioDiv.appendChild(ellipseInput);

	var ellipseLbl = document.createElement('label');
	ellipseLbl.setAttribute('for', 'croppingEllipse');
	ellipseLbl.style.overflow = 'hidden';
	ellipseLbl.style.textOverflow = 'ellipsis';
	ellipseLbl.style.padding = '3px';
	mxUtils.write(ellipseLbl, mxResources.get('ellipse'));
	radioDiv.appendChild(ellipseLbl);
	div.appendChild(radioDiv);

	function calcClipPath()
	{
		var isRounded = roundedInput.checked;
		var isEllipse = ellipseInput.checked;

		var geo = cropCell.geometry;

		//prevent coords outside the image
		if (geo.x < 0)
		{
			geo.width += geo.x;
			geo.x = 0;
		}
		else if (geo.x + geo.width > imgW)
		{
			geo.width = imgW - geo.x;
			geo.x = Math.min(geo.x, imgW);
		}

		if (geo.y < 0)
		{
			geo.height += geo.y;
			geo.y = 0;
		}
		else if (geo.y + geo.height > imgH)
		{
			geo.height = imgH - geo.y;
			geo.y = Math.min(geo.y, imgH);
		}

		var left = geo.x / imgW * 100;
		var right = 100 - (geo.x + geo.width) / imgW * 100;
		var top = geo.y / imgH * 100;
		var bottom = 100 - (geo.y + geo.height) / imgH * 100;

		return 'inset(' + mxUtils.format(top) + '% ' + mxUtils.format(right) + '% ' + mxUtils.format(bottom) + '% ' + mxUtils.format(left) + '%' +
							(isRounded? ' round ' + arcSizeVal + '%' : (isEllipse? ' round 50%' : '')) + ')';
	}

	function typeChanged(noGeoReset)
	{
		if (cropGraph == null) return; //Image is not loaded yet

		if (noGeoReset !== true)
		{
			cropGraph.model.setGeometry(cropCell, initGeo.clone());
			arcSizeVal = 5;
			arcSize.value = arcSizeVal;
		}

		cropGraph.model.setStyle(cropCell, getCropCellStyle());
		cropGraph.selectAll();
		updateInputs();
		arcSizeDiv.style.visibility = roundedInput.checked ? 'visible' : 'hidden';
	}

	function getCropCellStyle(clipPath)
	{
		return commonStyle + (clipPath? clipPath : calcClipPath());
	}

	mxEvent.addListener(rectInput, 'change', typeChanged);
	mxEvent.addListener(roundedInput, 'change', typeChanged);
	mxEvent.addListener(ellipseInput, 'change', typeChanged);

	//Arc size slider
	var arcSizeDiv = document.createElement('div');
	arcSizeDiv.style.textAlign = 'center';
	arcSizeDiv.style.flexShrink = '0';
	arcSizeDiv.style.visibility = 'hidden';

	var arcSize = document.createElement('input');
	arcSize.setAttribute('type', 'range');
	arcSize.setAttribute('min', '1');
	arcSize.setAttribute('max', '49');
	arcSize.setAttribute('value', arcSizeVal);
	arcSize.setAttribute('title', mxResources.get('arcSize'));
	arcSizeDiv.appendChild(arcSize);

	div.appendChild(arcSizeDiv);

	mxEvent.addListener(arcSize, 'change', function()
	{
		arcSizeVal = this.value;
		typeChanged(true);
	});

	var cancelBtn = mxUtils.button(mxResources.get('cancel'), function()
	{
		editorUi.hideDialog();
	});

	cancelBtn.className = 'geBtn';

	var applyBtn = mxUtils.button(mxResources.get('apply'), function()
	{
		fn(calcClipPath(), cropCell.geometry.width, cropCell.geometry.height);
		editorUi.hideDialog();
	});

	applyBtn.className = 'geBtn gePrimaryBtn';

	var resetBtn = mxUtils.button(mxResources.get('reset'), function()
	{
		fn(null, imgW, imgH);
		editorUi.hideDialog();
	});

	resetBtn.className = 'geBtn';

	var buttons = document.createElement('div');
	buttons.style.flexShrink = '0';
	buttons.style.marginTop = '14px';
	buttons.style.whiteSpace = 'nowrap';
	buttons.style.display = 'flex';
	buttons.style.justifyContent = 'flex-end';

	if (editorUi.editor.cancelFirst)
	{
		buttons.appendChild(cancelBtn);
		buttons.appendChild(resetBtn);
		buttons.appendChild(applyBtn);
	}
	else
	{
		buttons.appendChild(resetBtn);
		buttons.appendChild(applyBtn);
		buttons.appendChild(cancelBtn);
	}

	div.appendChild(buttons);

	// The controls of the dialog (see SimplePreview.js)
	this.controls = {croppingDiv: croppingDiv, zoomBtns: zoomBtns, zoomInBtn: zoomInBtn,
		zoomOutBtn: zoomOutBtn, zoomFitBtn: zoomFitBtn, xInput: xInput, yInput: yInput,
		wInput: wInput, hInput: hInput, radioDiv: radioDiv, rectInput: rectInput,
		roundedInput: roundedInput, ellipseInput: ellipseInput, arcSizeDiv: arcSizeDiv,
		arcSize: arcSize, buttons: buttons, cancelBtn: cancelBtn, resetBtn: resetBtn,
		applyBtn: applyBtn, getGraph: function() { return cropGraph; }};
	this.container = div;

	// The size of the dialog (showDialog), the layout in the Classic skin has
	// its own
	this.width = 380;
	this.height = 390;
	this.minSize = new mxRectangle(0, 0, 440, 450);

	// The layout of Fusion in the Classic skin where the feature cropDialog
	// is on (Fusion lays the dialog out with its skin in SimplePreview.js)
	CropImageDialog.install(editorUi, this);
};

/**
 * The layout of Crop of Fusion (the Preview template of the shape editors)
 * in every look: the headline, the picture with the crop handles and a bar
 * with its zoom next to the shape of the crop (with the corners of a rounded
 * crop), the aspect ratio, the position and the size, and the footer with
 * Reset on the left and Cancel and Crop on the right. The controls of the
 * dialog move into the new layout with their listeners (or stay hidden and
 * are driven), so the crop handles, the shapes, the corners, Reset, the
 * fields and the clip path that the dialog returns (the style clipPath of
 * the image, one undoable edit of its caller) work as before. The aspect
 * ratio (CropImageDialog.ratios) makes the crop the largest rectangle with
 * the ratio in the current crop and keeps the ratio while it is resized.
 *
 * The layout (CropImageDialog.createLayout) takes a skin: the Classic skin
 * (CropImageDialog.skins.classic, docs/dialog-style-guide.md, the Preview
 * template of PreviewDialog.js in its Classic skin and its CSS in
 * grapheditor.css under .geCropDlg) behind the feature cropDialog of
 * Editor.featureDefaults (Editor.isCropDialogEnabled), or the skin of
 * Fusion, which SimplePreview.js adds (CropImageDialog.skins.fusion), so the
 * code exists once. Where the feature is off the dialog keeps its layout of
 * before.
 */
CropImageDialog.skins = {};

/**
 * Aspect ratios of the crop (width / height, null is free).
 */
CropImageDialog.ratios = [{value: 'free', ratio: null}, {value: '1:1', ratio: 1},
	{value: '4:3', ratio: 4 / 3}, {value: '16:9', ratio: 16 / 9}];

/**
 * Width of the content of the layout in the Classic skin (the height is the
 * height of its content).
 */
CropImageDialog.width = 720;

/**
 * The outline glyphs of the tools of the Classic skin (on a 24 grid, stroke
 * 1.8, round caps), the icons minus, plus and fit of Fusion (SimpleUi.icons).
 */
CropImageDialog.glyphs = {
	minus: '<path d="M6 12h12"/>',
	plus: '<path d="M12 6v12M6 12h12"/>',
	fit: '<path d="M4.5 9V4.5H9M15 4.5h4.5V9M19.5 15v4.5H15M9 19.5H4.5V15"/>'
};

/**
 * The Classic skin (docs/dialog-style-guide.md): the Preview template in the
 * Classic skin of PreviewDialog.js (sections are geDialogSection cards, rows
 * geDialogFormRow with a label that names the field), the shape and the
 * aspect ratio as lists (select), the corners as a slider in the accent
 * color, the tools as buttons with glyphs (masks in the color of the text,
 * so that they follow dark mode) over the picture and the buttons of the
 * dialog in their order (Editor.cancelFirst) with Reset on the left. The
 * shape, its corners and the aspect ratio share a card without a title, as
 * their labels name them, and the corners are disabled unless the crop is
 * rounded (the dialog keeps its size). A skin has the classes replaced,
 * shapeRow, ratioRow, slider and unit and the builders createLayout (the
 * head, the body and the functions canvas, tool, section(name, named) and
 * row), getSubtitle, createChoice (with setValue), updateSlider, showRow,
 * arrangeFooter, focus and fit.
 */
CropImageDialog.skins.classic = {
	name: 'classic',
	classes: {replaced: 'geCropDlgReplaced', shapeRow: 'geCropDlgShape', ratioRow: 'geCropDlgRatio',
		slider: 'geCropDlgSlider', unit: 'geDialogHint geCropDlgUnit'},
	/**
	 * Returns the parts of the layout for the given content of the dialog:
	 * the head, the body and the functions that add the canvas, the tools,
	 * the sections and the rows.
	 */
	createLayout: function(ui, elt, title, subtitle)
	{
		var skin = this;
		var preview = PreviewDialog.createLayout(PreviewDialog.skins.classic, {title: title,
			subtitle: subtitle, paneClass: 'geCropDlgPane', paneHidden: false});
		var pane = preview.pane;
		elt.classList.add(PreviewDialog.skins.classic.classes.template, 'geCropDlg');

		var tools = document.createElement('div');
		tools.className = 'geCropDlgTools';
		tools.setAttribute('role', 'toolbar');
		tools.setAttribute('aria-label', title);
		var untitled = false;

		return {head: preview.head, body: preview.body, pane: pane,
			// The canvas of the dialog fills the pane, the tools float over it
			canvas: function(canvas)
			{
				canvas.classList.add('geCropDlgCanvas');
				pane.appendChild(canvas);
			},
			// A tool that clicks the given control of the dialog
			tool: function(name, label, control)
			{
				var btn = skin.createIconButton(name, label, function(evt)
				{
					control.dispatchEvent(new MouseEvent('click', {bubbles: true, cancelable: true}));
				});

				tools.appendChild(btn);
				pane.appendChild(tools);

				return btn;
			},
			// A section whose rows name it (named) has no title and goes into
			// the card of the section before if that has no title either
			section: function(name, named)
			{
				if (named && untitled)
				{
					return null;
				}

				untitled = named == true;

				return preview.section((named) ? null : name).head;
			},
			row: function(label, control, className)
			{
				return preview.row(label, control, className);
			}};
	},
	/**
	 * Returns a new glyph of the given name (CropImageDialog.glyphs): a mask
	 * in the color of the text.
	 */
	createIcon: function(name)
	{
		var icon = document.createElement('span');
		icon.className = 'geCropDlgGlyph';
		icon.setAttribute('aria-hidden', 'true');

		if (Object.prototype.hasOwnProperty.call(CropImageDialog.glyphs, name))
		{
			icon.style.setProperty('--ge-crop-glyph', 'url(\'' + Editor.createSvgDataUri(
				'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" ' +
				'stroke="#000" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">' +
				CropImageDialog.glyphs[name] + '</svg>') + '\')');
		}

		return icon;
	},
	/**
	 * Returns a button with the given glyph, title and click handler.
	 */
	createIconButton: function(name, title, fn)
	{
		var btn = document.createElement('button');
		btn.setAttribute('type', 'button');
		btn.className = 'geCropDlgTool';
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
	/**
	 * Returns the subtitle of the dialog (none, as the other dialogs of the
	 * theme).
	 */
	getSubtitle: function(ui, graph, cells)
	{
		return null;
	},
	/**
	 * Returns a list for the given items ({value, label}) with the given
	 * value, which calls fn with the value of a change.
	 */
	createChoice: function(items, value, fn, label)
	{
		return PreviewDialog.skins.classic.createChoice(items, value, function(v)
		{
			fn(v);
		}, label);
	},
	/**
	 * Updates the given slider after its value changed (nothing to do: the
	 * slider of the browser shows its value).
	 */
	updateSlider: function(input)
	{
		// The slider shows its value
	},
	/**
	 * Shows the given row of the given control if visible is true, else
	 * disables it: the row keeps its place, so the dialog keeps its size.
	 */
	showRow: function(row, input, visible)
	{
		input.disabled = !visible;
		row.classList.toggle('geCropDlgDisabled', !visible);
	},
	/**
	 * Puts Reset on the left of the footer and keeps the order of Cancel and
	 * Crop (Editor.cancelFirst), and makes Enter crop on the picture and in
	 * the fields.
	 */
	arrangeFooter: function(ui, dlg, c)
	{
		var footer = c.buttons;
		footer.style.cssText = '';
		footer.classList.add('geCropDlgFooter');
		c.resetBtn.classList.add('geCropDlgReset');
		footer.insertBefore(c.resetBtn, footer.firstChild);
		c.applyBtn.innerHTML = '';
		mxUtils.write(c.applyBtn, mxResources.get('crop'));

		mxEvent.addListener(dlg.container, 'keydown', function(evt)
		{
			var target = mxEvent.getSource(evt);

			if (evt.keyCode == 13 && !evt.shiftKey && !evt.altKey && !evt.defaultPrevented &&
				target != null && (target == c.croppingDiv || (target.nodeName == 'INPUT' &&
				target.getAttribute('type') == 'text')))
			{
				// Fields apply their value before (their change listeners)
				if (target.nodeName == 'INPUT')
				{
					target.dispatchEvent(new Event('change', {bubbles: true}));
				}

				c.applyBtn.click();
				mxEvent.consume(evt);
			}
		});
	},
	/**
	 * Moves the focus to the picture once the dialog is shown, unless the
	 * focus is already in the dialog (Enter crops).
	 */
	focus: function(ui, dlg, c)
	{
		c.croppingDiv.setAttribute('tabindex', '0');
		c.croppingDiv.setAttribute('role', 'img');
		c.croppingDiv.setAttribute('aria-label', mxResources.get('crop'));

		window.setTimeout(function()
		{
			var div = dlg.container.parentNode;

			if (div != null && div.parentNode != null && !div.contains(document.activeElement) &&
				c.croppingDiv.offsetParent != null)
			{
				c.croppingDiv.focus();
			}
		}, 0);
	},
	/**
	 * Fits the picture into the pane.
	 */
	fit: function(ui, dlg, c)
	{
		c.zoomFitBtn.dispatchEvent(new MouseEvent('click', {bubbles: true, cancelable: true}));
	}
};

/**
 * Returns the skin of the crop dialog for the current theme: the skin of
 * Fusion in Fusion (if its scripts are loaded), else the Classic skin.
 */
CropImageDialog.getSkin = function()
{
	return (typeof Editor.isSimpleModern === 'function' && Editor.isSimpleModern() &&
		CropImageDialog.skins.fusion != null) ? CropImageDialog.skins.fusion :
		CropImageDialog.skins.classic;
};

/**
 * Lays out the given crop dialog in the Classic skin where the feature
 * cropDialog is on (Editor.isCropDialogEnabled; Fusion lays it out in
 * SimplePreview.js). Called at the end of the constructor of
 * CropImageDialog.
 */
CropImageDialog.install = function(ui, dlg)
{
	if (ui != null && ui.editor != null && !ui.editor.isChromelessView() &&
		typeof Editor.isCropDialogEnabled === 'function' && Editor.isCropDialogEnabled() &&
		CropImageDialog.getSkin() == CropImageDialog.skins.classic)
	{
		try
		{
			if (CropImageDialog.createLayout(ui, dlg, CropImageDialog.skins.classic) != null)
			{
				// The width of the template, the height of its content
				dlg.width = CropImageDialog.width;
				dlg.height = null;
				dlg.minSize = new mxRectangle(0, 0, 560, 400);
			}
		}
		catch (e)
		{
			EditorUi.debug('CropImageDialog.install', [ui], 'error', [e]);
		}
	}
};

/**
 * Replaces the layout of the given crop dialog with the layout in the given
 * skin. Returns the skin, or null if the dialog keeps its layout (if its
 * controls are missing). The skin is also dlg.layoutSkin.
 */
CropImageDialog.createLayout = function(ui, dlg, skin)
{
	var c = dlg.controls;
	var elt = dlg.container;
	var classes = skin.classes;
	var graph = ui.editor.graph;
	var cells = graph.getSelectionCells();

	if (c == null || c.croppingDiv == null || c.buttons == null || c.applyBtn == null)
	{
		return null;
	}

	var layout = skin.createLayout(ui, elt, mxResources.get('crop'), (cells.length == 1) ?
		skin.getSubtitle(ui, graph, cells) : null);

	// The picture and its tools
	c.croppingDiv.style.border = '';
	c.croppingDiv.style.flex = '';
	layout.canvas(c.croppingDiv);
	layout.tool('minus', mxResources.get('zoomOut'), c.zoomOutBtn);
	layout.tool('plus', mxResources.get('zoomIn'), c.zoomInBtn);
	layout.tool('fit', mxResources.get('fit'), c.zoomFitBtn);

	// The shape of the crop drives the radios (its rows name the section)
	layout.section(mxResources.get('shape'), true);
	var radios = [c.rectInput, c.roundedInput, c.ellipseInput];
	var getShape = function()
	{
		return (c.ellipseInput.checked) ? 'ellipse' : ((c.roundedInput.checked) ? 'rounded' : 'rectangle');
	};

	var shapeGroup = skin.createChoice([{value: 'rectangle', label: mxResources.get('rectangle')},
		{value: 'rounded', label: mxResources.get('rounded')}, {value: 'ellipse', label: mxResources.get('ellipse')}],
		getShape(), function(value)
	{
		var radio = (value == 'ellipse') ? c.ellipseInput : ((value == 'rounded') ? c.roundedInput : c.rectInput);
		radio.checked = true;
		radio.dispatchEvent(new Event('change'));
	}, mxResources.get('shape'));
	layout.row(mxResources.get('shape'), shapeGroup, classes.shapeRow);
	c.radioDiv.classList.add(classes.replaced);

	// The corners of a rounded crop (the slider is 1 to 49)
	c.arcSize.classList.add(classes.slider);
	c.arcSize.style.cssText = '';
	var arcRow = layout.row(mxResources.get('arcSize'), c.arcSize).parentNode;
	c.arcSizeDiv.classList.add(classes.replaced);

	var updateArc = function()
	{
		skin.updateSlider(c.arcSize);
	};

	mxEvent.addListener(c.arcSize, 'input', updateArc);

	// The aspect ratio: makes the crop the largest rectangle with the ratio in
	// the current crop and keeps the ratio while resizing it (the stored
	// crop is computed from the rectangle as before)
	var ratio = null;
	var installed = null;

	var constrain = function(handler)
	{
		if (handler != null && handler.isConstrainedEvent != null && !handler.simpleRatio)
		{
			var isConstrainedEvent = handler.isConstrainedEvent;
			handler.simpleRatio = true;

			handler.isConstrainedEvent = function()
			{
				return ratio != null || isConstrainedEvent.apply(this, arguments);
			};
		}

		return handler;
	};

	var applyRatio = function()
	{
		var g = c.getGraph();

		if (g != null && installed != g)
		{
			installed = g;
			var createVertexHandler = g.createVertexHandler;

			g.createVertexHandler = function()
			{
				return constrain(createVertexHandler.apply(this, arguments));
			};

			constrain(g.selectionCellsHandler.getHandler(g.getSelectionCell()));
		}

		var x = parseFloat(c.xInput.value), y = parseFloat(c.yInput.value);
		var w = parseFloat(c.wInput.value), h = parseFloat(c.hInput.value);

		if (ratio != null && w > 0 && h > 0 && Math.abs(w / h - ratio) > 0.01)
		{
			var nw = Math.min(w, h * ratio);
			var nh = nw / ratio;
			c.xInput.value = Math.round(x + (w - nw) / 2);
			c.yInput.value = Math.round(y + (h - nh) / 2);
			c.wInput.value = Math.round(nw);
			c.hInput.value = Math.round(nh);
			c.hInput.dispatchEvent(new Event('change'));
		}
	};

	var updateShape = function()
	{
		shapeGroup.setValue(getShape());
		skin.showRow(arcRow, c.arcSize, c.arcSizeDiv.style.visibility == 'visible');
		updateArc();
	};

	CropImageDialog.observe(c.arcSizeDiv, updateShape);

	// A new shape resets the crop, which gets the ratio again
	for (var i = 0; i < radios.length; i++)
	{
		mxEvent.addListener(radios[i], 'change', function()
		{
			updateShape();
			applyRatio();
		});
	}

	// The image sets the radios after it is loaded (the checked attribute,
	// which a crop of an ellipse sets alone)
	for (var i = 0; i < radios.length; i++)
	{
		CropImageDialog.observe(radios[i], updateShape, {attributes: true, attributeFilter: ['checked']});
	}

	window.setTimeout(updateShape, 0);
	updateShape();

	layout.section(mxResources.get('aspectRatio'), true);
	var ratios = [];

	for (var i = 0; i < CropImageDialog.ratios.length; i++)
	{
		var r = CropImageDialog.ratios[i];
		ratios.push({value: r.value, label: (r.ratio == null) ? mxResources.get('none') : r.value});
	}

	var ratioGroup = skin.createChoice(ratios, 'free', function(value)
	{
		ratio = null;

		for (var i = 0; i < CropImageDialog.ratios.length; i++)
		{
			if (CropImageDialog.ratios[i].value == value)
			{
				ratio = CropImageDialog.ratios[i].ratio;
			}
		}

		applyRatio();
	}, mxResources.get('aspectRatio'));
	layout.row(mxResources.get('aspectRatio'), ratioGroup, classes.ratioRow);

	// Position and size of the crop in pixels of the image
	layout.section(mxResources.get('area'));

	var pair = function(label, a, b, la, lb)
	{
		a.style.cssText = '';
		b.style.cssText = '';
		a.setAttribute('aria-label', la);
		b.setAttribute('aria-label', lb);
		var ctl = layout.row(label, a);
		ctl.appendChild(b);
		var u = document.createElement('span');
		u.className = classes.unit;
		mxUtils.write(u, 'px');
		ctl.appendChild(u);
	};

	pair(mxResources.get('position'), c.xInput, c.yInput, 'X', 'Y');
	pair(mxResources.get('size'), c.wInput, c.hInput, mxResources.get('width'), mxResources.get('height'));

	// Head, body and footer
	c.zoomBtns.classList.add(classes.replaced);
	elt.insertBefore(layout.head, elt.firstChild);
	elt.insertBefore(layout.body, c.buttons);
	skin.arrangeFooter(ui, dlg, c);

	// The focus starts on the picture (Enter crops)
	skin.focus(ui, dlg, c);

	// The picture fits the pane once it is shown
	window.setTimeout(function()
	{
		var g = c.getGraph();

		if (g != null)
		{
			g.sizeDidChange();
			skin.fit(ui, dlg, c);
		}
	}, 0);

	dlg.layoutSkin = skin;

	return skin;
};

/**
 * Calls the given function when the attributes of the given element change
 * (the state of a control that the dialog sets on its old controls; the
 * style and the class by default).
 */
CropImageDialog.observe = function(elt, fn, options)
{
	if (elt != null && window.MutationObserver != null)
	{
		new MutationObserver(fn).observe(elt, (options != null) ? options :
			{attributes: true, attributeFilter: ['style', 'disabled', 'class']});
	}
};

var EditGeometryDialog = function(editorUi, vertices)
{
	var graph = editorUi.editor.graph;
	var geo = (vertices.length == 1) ? graph.getCellGeometry(vertices[0]) : null;
	var div = document.createElement('div');

	var hd = document.createElement('h3');
	mxUtils.write(hd, mxResources.get('editGeometry'));
	div.appendChild(hd);

	// Helper to create an inline field with label and input
	function createInlineField(labelText, value)
	{
		var field = document.createElement('div');
		field.className = 'geDialogInlineField';

		var lbl = document.createElement('label');
		mxUtils.write(lbl, labelText);
		field.appendChild(lbl);

		var input = document.createElement('input');
		input.setAttribute('type', 'text');
		input.value = (value != null) ? value : '';
		field.appendChild(input);

		field.input = input;

		return field;
	}

	// Position section
	var posSection = document.createElement('div');
	posSection.className = 'geDialogSection';

	var relRow = document.createElement('div');
	relRow.className = 'geDialogCheckRow';

	var relInput = document.createElement('input');
	relInput.setAttribute('type', 'checkbox');
	relInput.setAttribute('id', 'geEditGeoRelative');

	if (geo != null && geo.relative)
	{
		relInput.setAttribute('checked', 'checked');
		relInput.defaultChecked = true;
	}

	relRow.appendChild(relInput);

	var relLabel = document.createElement('label');
	relLabel.setAttribute('for', 'geEditGeoRelative');
	mxUtils.write(relLabel, mxResources.get('relative'));
	relRow.appendChild(relLabel);

	posSection.appendChild(relRow);

	// Left + Top
	var xyRow = document.createElement('div');
	xyRow.className = 'geDialogInlineFields';

	var xField = createInlineField(mxResources.get('left'),
		(geo != null) ? geo.x : null);
	var xInput = xField.input;
	xyRow.appendChild(xField);

	var yField = createInlineField(mxResources.get('top'),
		(geo != null) ? geo.y : null);
	var yInput = yField.input;
	xyRow.appendChild(yField);

	posSection.appendChild(xyRow);

	// DX + DY
	var dxyRow = document.createElement('div');
	dxyRow.className = 'geDialogInlineFields';
	dxyRow.style.marginTop = '6px';

	var dxField = createInlineField(mxResources.get('dx'),
		(geo != null && geo.offset != null) ? geo.offset.x : null);
	var dxInput = dxField.input;
	dxyRow.appendChild(dxField);

	var dyField = createInlineField(mxResources.get('dy'),
		(geo != null && geo.offset != null) ? geo.offset.y : null);
	var dyInput = dyField.input;
	dxyRow.appendChild(dyField);

	posSection.appendChild(dxyRow);
	div.appendChild(posSection);

	// Size section
	var sizeSection = document.createElement('div');
	sizeSection.className = 'geDialogSection';

	var whRow = document.createElement('div');
	whRow.className = 'geDialogInlineFields';

	var wField = createInlineField(mxResources.get('width'),
		(geo != null) ? geo.width : null);
	var wInput = wField.input;
	whRow.appendChild(wField);

	var hField = createInlineField(mxResources.get('height'),
		(geo != null) ? geo.height : null);
	var hInput = hField.input;
	whRow.appendChild(hField);

	sizeSection.appendChild(whRow);
	div.appendChild(sizeSection);

	// Rotation section
	var rotSection = document.createElement('div');
	rotSection.className = 'geDialogSection';

	var rotRow = document.createElement('div');
	rotRow.className = 'geDialogFormRow';

	var rotLabel = document.createElement('span');
	rotLabel.className = 'geDialogFormLabel';
	mxUtils.write(rotLabel, mxResources.get('rotation') + ':');
	rotRow.appendChild(rotLabel);

	var rotInput = document.createElement('input');
	rotInput.setAttribute('type', 'text');
	rotInput.value = (vertices.length == 1) ? mxUtils.getValue(graph.getCellStyle(vertices[0]),
			mxConstants.STYLE_ROTATION, 0) : '';

	// A stored negative angle as the same turn between 0 and 360, and one
	// that is not a finite number (eg. Infinity of a crafted file) as it is
	if (rotInput.value.length > 0 && isFinite(parseFloat(rotInput.value)))
	{
		rotInput.value = mxUtils.normalizeAngle(parseFloat(rotInput.value));
	}
	rotRow.appendChild(rotInput);

	rotSection.appendChild(rotRow);
	div.appendChild(rotSection);

	this.init = function()
	{
		xInput.focus();
		xInput.select();
	};

	var applyFn = function()
	{
		var arrange = graph.beginArrange();
		try
		{
			for (var i = 0; i < vertices.length; i++)
			{
				var g = graph.getCellGeometry(vertices[i]);

				if (g != null)
				{
					g = g.clone();

					if (graph.isCellMovable(vertices[i]))
					{
						g.relative = relInput.checked;

						if (mxUtils.trim(xInput.value).length > 0)
						{
							g.x = Number(xInput.value);
						}

						if (mxUtils.trim(yInput.value).length > 0)
						{
							g.y = Number(yInput.value);
						}

						if (mxUtils.trim(dxInput.value).length > 0)
						{
							if (g.offset == null)
							{
								g.offset = new mxPoint();
							}

							g.offset.x = Number(dxInput.value);
						}

						if (mxUtils.trim(dyInput.value).length > 0)
						{
							if (g.offset == null)
							{
								g.offset = new mxPoint();
							}

							g.offset.y = Number(dyInput.value);
						}
					}

					if (graph.isCellResizable(vertices[i]))
					{
						if (mxUtils.trim(wInput.value).length > 0)
						{
							g.width = Number(wInput.value);
						}

						if (mxUtils.trim(hInput.value).length > 0)
						{
							g.height = Number(hInput.value);
						}
					}

					graph.getModel().setGeometry(vertices[i], g);
				}

				// Only a finite angle is applied, so that a rotation that is
				// not one (eg. Infinity or abc of a crafted file, shown as it
				// is) stays as it is when only the size changes
				var rotation = Number(rotInput.value);

				if (mxUtils.trim(rotInput.value).length > 0 && isFinite(rotation))
				{
					// Rotates group children as a rigid body (see setCellRotation)
					graph.setCellRotation(vertices[i], rotation);
				}
			}
		}
		finally
		{
			graph.endArrange(arrange);
		}
	};

	var dlg = new CustomDialog(editorUi, div, applyFn, null,
		mxResources.get('apply'));
	this.container = dlg.container;

	// The parts of the dialog for layouts that rearrange them (the Form
	// template of Simple Modern, see SimpleMoreForms.js)
	this.controls = {title: hd, cells: vertices, relative: relInput, x: xInput, y: yInput,
		dx: dxInput, dy: dyInput, width: wInput, height: hInput, rotation: rotInput,
		sections: [posSection, sizeSection, rotSection], button: dlg.okButton};

	mxEvent.addListener(this.container, 'keypress', function(e)
	{
		if (e.keyCode == 13)
		{
			applyFn();
			editorUi.hideDialog();
		}
	});

	// The layout of Fusion in the Classic skin where it is on (FormTemplate.js)
	if (typeof editorUi.installFormTemplate === 'function')
	{
		editorUi.installFormTemplate('geometry', this, [vertices]);
	}
};

/**
 * Constructs a new dialog for creating files from templates.
 */
var LibraryDialog = function(editorUi, name, library, initialImages, file, mode, allowBrowser)
{
	var images = [];
	var graph = editorUi.editor.graph;
	var outer = document.createElement('div');
	outer.style.height = '100%';
	outer.style.display = 'flex';
	outer.style.flexDirection = 'column';

	// Filename section
	var nameSection = document.createElement('div');
	nameSection.className = 'geDialogSection';
	nameSection.style.flexShrink = '0';

	var nameRow = document.createElement('div');
	nameRow.className = 'geDialogFormRow';

	var nameLabel = document.createElement('span');
	nameLabel.className = 'geDialogFormLabel';
	mxUtils.write(nameLabel, mxResources.get('filename') + ':');
	nameRow.appendChild(nameLabel);

	var nameValue = name;

	if (nameValue == null)
	{
		nameValue = editorUi.defaultLibraryName + '.xml';
	}

	var nameInput = document.createElement('input');
	nameInput.setAttribute('aria-label', mxResources.get('filename'));
	nameInput.setAttribute('type', 'text');
	nameInput.setAttribute('value', nameValue);

	if (file != null && !file.isRenamable())
	{
		nameInput.setAttribute('disabled', 'true');
	}

	nameRow.appendChild(nameInput);
	nameSection.appendChild(nameRow);

	if (Editor.enableUncompressedLibraries)
	{
		var compressedRow = document.createElement('div');
		compressedRow.className = 'geDialogCheckRow';

		var compressedInput = document.createElement('input');
		compressedInput.setAttribute('type', 'checkbox');
		compressedInput.setAttribute('id', 'geLibCompressed');
		compressedRow.appendChild(compressedInput);

		var compressedLabel = document.createElement('label');
		compressedLabel.setAttribute('for', 'geLibCompressed');
		mxUtils.write(compressedLabel, mxResources.get('compressed'));
		compressedRow.appendChild(compressedLabel);

		nameSection.appendChild(compressedRow);
	}

	outer.appendChild(nameSection);

	this.init = function()
	{
		if (file == null || file.isRenamable())
		{
			nameInput.focus();

			if (mxClient.IS_GC || mxClient.IS_FF || document.documentMode >= 5)
			{
				nameInput.select();
			}
			else
			{
				document.execCommand('selectAll', false, null);
			}
		}
	};

	// Content area for images
	var div = document.createElement('div');
	div.style.border = '1px solid light-dark(rgba(0, 0, 0, 0.15), rgba(255, 255, 255, 0.15))';
	div.style.borderRadius = '8px';
	div.style.marginTop = '10px';
	div.style.overflow = 'auto';
	div.style.flex = '1';
	div.style.minHeight = '0';
	div.style.backgroundPosition = 'center center';
	div.style.backgroundRepeat = 'no-repeat';

	if (images.length == 0 && Graph.fileSupport)
	{
		div.style.backgroundImage = 'url(\'' + IMAGE_PATH + '/droptarget.png\')';
	}

	var bg = document.createElement('div');
	bg.style.position = 'absolute';
	bg.style.left = '0';
	bg.style.right = '0';
	bg.style.top = '260px';
	bg.style.textAlign = 'center';
	bg.style.fontSize = '22px';
	bg.style.color = '#a0c3ff';
	mxUtils.write(bg, mxResources.get('dragImagesHere'));
	outer.appendChild(bg);
	
	var entries = {};
	var ew = 100;
	var eh = 100;

	// Entries selected with Shift/Ctrl/Cmd+Click for deleting multiple entries
	var selected = [];

	function isMultiSelectEvent(evt)
	{
		return mxEvent.isShiftDown(evt) || mxEvent.isControlDown(evt) ||
			mxEvent.isMetaDown(evt);
	};

	function setSelected(wrapper, value)
	{
		var idx = mxUtils.indexOf(selected, wrapper);

		if (value && idx < 0)
		{
			selected.push(wrapper);
		}
		else if (!value && idx >= 0)
		{
			selected.splice(idx, 1);
		}

		wrapper.style.backgroundColor = (value) ?
			'light-dark(rgba(41, 128, 255, 0.15), rgba(41, 128, 255, 0.3))' : '';
		wrapper.querySelector('.geFocusLabel').setAttribute('aria-pressed', (value) ? 'true' : 'false');
	};

	function clearSelection()
	{
		while (selected.length > 0)
		{
			setSelected(selected[0], false);
		}
	};

	function removeSelected()
	{
		var tmp = selected.slice();
		clearSelection();

		for (var i = 0; i < tmp.length; i++)
		{
			tmp[i].removeEntry();
		}
	};
	
	var dragSourceIndex = null;
	var dropTargetIndex = null;
	
	function getIndexForEvent(evt)
	{
		var dropTarget = document.elementFromPoint(evt.clientX, evt.clientY);
		
		while (dropTarget != null && dropTarget.parentNode != div)
		{
			dropTarget = dropTarget.parentNode;
		}
		
		var result = null;
		
		if (dropTarget != null)
		{
			var tmp = div.firstChild;
			result = 0;
			
			while (tmp != null && tmp != dropTarget)
			{
				tmp = tmp.nextSibling;
				result++;
			}
		}
		
		return result;
	};
	
	var stopEditing = null;
	var stopWrapper = function(evt)
	{
		var source = mxEvent.getSource(evt);
		
		if (source.getAttribute('contentEditable') != 'true' && stopEditing != null)
		{
			stopEditing();
			stopEditing = null;
			
			mxEvent.consume(evt);
		}
	};
	
	mxEvent.addListener(div, 'mousedown', stopWrapper);
	mxEvent.addListener(div, 'pointerdown', stopWrapper);
	mxEvent.addListener(div, 'touchstart', stopWrapper);

	// For converting image URLs
	var converter = new mxUrlConverter();
	var errorShowed = false;
	
	function addButton(data, mimeType, x, y, w, h, img, aspect, title)
	{
		// Ignores duplicates
		try
		{
			editorUi.spinner.stop();
			
			if (mimeType == null || mimeType.substring(0, 6) == 'image/')
			{
				if ((data == null && img != null) || entries[data] == null)
				{
					div.style.backgroundImage = '';
					bg.style.display = 'none';
		
					var iw = w;
					var ih = h;
					
					if (w > editorUi.maxImageSize || h > editorUi.maxImageSize)
					{
						var s = Math.min(1, Math.min(editorUi.maxImageSize / Math.max(1, w)),
							editorUi.maxImageSize / Math.max(1, h));
						w *= s;
						h *= s;
					}
					
					if (iw > ih)
					{
						ih = Math.round(ih * ew / iw);
						iw = ew;
					}
					else
					{
						iw = Math.round(iw * eh / ih);
						ih = eh;
					}
					
					var wrapper = document.createElement('div');
					wrapper.setAttribute('draggable', 'true');
					wrapper.style.display = 'inline-block';
					wrapper.style.position = 'relative';
					wrapper.style.padding = '0 12px';
					wrapper.style.cursor = 'move';
					mxUtils.setPrefixedStyle(wrapper.style, 'transition', 'transform .1s ease-in-out');
					
					if (data != null)
					{
						var elt = document.createElement('img');
						elt.setAttribute('src', converter.convert(data));
						elt.style.width = iw + 'px';
						elt.style.height = ih + 'px';
						elt.style.margin = '10px';
			
						elt.style.paddingBottom = Math.floor((eh - ih) / 2) + 'px';
						elt.style.paddingLeft = Math.floor((ew - iw) / 2) + 'px';
						
						wrapper.appendChild(elt);
					}
					else if (img != null)
					{
						var cells = editorUi.stringToCells((img.xml.charAt(0) == '<') ?
							img.xml : Graph.decompress(img.xml));
						
						if (cells.length > 0)
						{
							// Keeps a shape whose thumbnail cannot be painted, as
							// the library would be saved without it
							try
							{
								editorUi.sidebar.createThumb(cells, ew, eh, wrapper, null,
									true, false, null, null, graph.shapeBackgroundColor);

								// Needs inline block on SVG for delete icon to appear on same line
								wrapper.firstChild.style.display = 'inline-block';
								wrapper.firstChild.style.cursor = '';
							}
							catch (e)
							{
								Graph.reportError(e, 'library');
							}
						}
					}
					
					var rem = document.createElement('img');
					rem.setAttribute('src', Editor.closeBlackImage);
					rem.setAttribute('border', '0');
					rem.setAttribute('title', mxResources.get('delete'));
					rem.setAttribute('align', 'top');
					rem.style.paddingTop = '4px';
					rem.style.position = 'absolute';
					rem.style.marginLeft = '-12px';
					rem.style.zIndex = '1';
					rem.style.cursor = 'pointer';
					
					// Blocks dragging of remove icon
					mxEvent.addListener(rem, 'dragstart', function(evt)
					{
						mxEvent.consume(evt);
					});
					
					(function(wrapperDiv, dataParam, imgParam)
					{
						wrapperDiv.removeEntry = function()
						{
							setSelected(wrapperDiv, false);
							entries[dataParam] = null;
							
							for (var i = 0; i < images.length; i++)
							{
								if ((images[i].data != null && images[i].data == dataParam) ||
									(images[i].xml != null && imgParam != null &&
									images[i].xml == imgParam.xml))
								{
									images.splice(i, 1);
									break;
								}
							}
							
							if (wrapperDiv.parentNode != null)
							{
								wrapperDiv.parentNode.removeChild(wrapperDiv);
							}
							
							if (images.length == 0)
							{
								div.style.backgroundImage = 'url(\'' + IMAGE_PATH + '/droptarget.png\')';
								bg.style.display = '';
							}
						};

						// Deletes all selected entries if the entry is selected and moves
						// the focus to the entry in the same place for the keyboard
						wrapperDiv.removeEntries = function()
						{
							var focused = mxUtils.isAncestorNode(wrapperDiv, document.activeElement);
							var index = mxUtils.indexOf(div.children, wrapperDiv);

							if (selected.length > 1 && mxUtils.indexOf(selected, wrapperDiv) >= 0)
							{
								removeSelected();
							}
							else
							{
								wrapperDiv.removeEntry();
							}

							if (focused)
							{
								var next = div.children[Math.min(index, div.children.length - 1)];
								((next != null) ? next.querySelector('.geFocusLabel') : div).focus();
							}
						};

						mxEvent.addListener(rem, 'click', function(evt)
						{
							wrapperDiv.removeEntries();
							mxEvent.consume(evt);
						});
						// Workaround for accidental select all
						mxEvent.addListener(rem, 'dblclick', function(evt)
						{
							mxEvent.consume(evt);
						});
					})(wrapper, data, img);

					Editor.initKeyboardButton(rem);
					wrapper.appendChild(rem);
					wrapper.style.marginBottom = '30px';
					
					var label = document.createElement('div');
					label.style.position = 'absolute';
					label.style.boxSizing = 'border-box';
					label.style.bottom = '-18px';
					label.style.left = '10px';
					label.style.right = '10px';
					label.style.backgroundColor = 'light-dark(#ffffff, transparent)';
					label.style.overflow = 'hidden';
					label.style.textAlign = 'center';
					label.setAttribute('title', mxResources.get('rename'));
					
					var entry = null;
					
					if (data != null)
					{
						entry = {data: data, w: w, h: h, title: title};
						
						if (aspect != null)
						{
							entry.aspect = aspect;
						}
						
						entries[data] = elt;
						images.push(entry);
					}
					else if (img != null)
					{
						img.aspect = 'fixed';
						images.push(img);
						entry = img;
					}
					
					function updateLabel()
					{
						label.innerText = '';
						label.style.cursor = 'pointer';
						label.style.whiteSpace = 'nowrap';
						label.style.textOverflow = 'ellipsis';
						mxUtils.write(label, (entry.title != null && entry.title.length > 0) ?
							entry.title : mxResources.get('untitled'));

						if (entry.title == null || entry.title.length == 0)
						{
							// Placeholder uses the .geDialogHint palette
							label.style.color = 'light-dark(var(--secondary-text-color), ' +
								'var(--dark-secondary-text-color))';
						}
						else
						{
							label.style.color = '';
						}
					};
					
					mxEvent.addListener(label, 'keydown', function(evt)
					{
						if (evt.keyCode == 13 && stopEditing != null)
						{
							stopEditing();
							stopEditing = null;

							// Keeps the focus on the label, which is the entry for the keyboard
							label.focus();
							mxEvent.consume(evt);
						}
					});

					// A name that is renamed in place takes pasted text only, never
					// the elements of pasted HTML
					mxEvent.addListener(label, 'paste', function(evt)
					{
						if (label.getAttribute('contentEditable') == 'true' && evt.clipboardData != null)
						{
							document.execCommand('insertText', false, String(
								evt.clipboardData.getData('text/plain') || '').replace(/[\r\n]+/g, ' '));
							mxEvent.consume(evt);
						}
					});

					updateLabel();

					// Before the delete button in the order of Tab (both are absolute)
					wrapper.insertBefore(label, rem);
					
					// Blocks dragging of label
					mxEvent.addListener(label, 'mousedown', function(evt)
					{
						if (label.getAttribute('contentEditable') != 'true')
						{
							mxEvent.consume(evt);
						}
					});
					
					var startEditing = function(evt)
					{
						if (LibraryDialog.isRenameInPlace())
						{
							if (label.getAttribute('contentEditable') != 'true')
							{
								if (stopEditing != null)
								{
									stopEditing();
									stopEditing = null;
								}
								
								if (entry.title == null || entry.title.length == 0)
								{
									label.innerText = '';
								}
								
								label.style.textOverflow = '';
								label.style.whiteSpace = '';
								label.style.cursor = 'text';
								label.style.color = '';
								label.setAttribute('contentEditable', 'true');
								mxUtils.setPrefixedStyle(label.style, 'user-select', 'text');

								// Firefox places no caret in a name in a draggable entry
								wrapper.setAttribute('draggable', 'false');
								label.focus();

								// Selects the name with a range as selectAll selects the
								// first field of the dialog if the label has a tabindex
								var range = document.createRange();
								range.selectNodeContents(label);
								var selection = window.getSelection();
								selection.removeAllRanges();
								selection.addRange(range);
								
								stopEditing = function()
								{
									label.removeAttribute('contentEditable');
									wrapper.setAttribute('draggable', 'true');
									label.style.cursor = 'pointer';
									entry.title = mxUtils.getTextContent(label);
									updateLabel();
								}
						
								mxEvent.consume(evt);
							}
						}
						else
						{
							var dlg = new FilenameDialog(editorUi, entry.title || '',
								mxResources.get('ok'), function(newTitle)
							{
								if (newTitle != null)
								{
									entry.title = newTitle;
									updateLabel();
								}
							}, mxResources.get('enterValue'));
							editorUi.showDialog(dlg.container, 300, 80, true, true);
							dlg.init();
							
							mxEvent.consume(evt);
						}
					};
					
					mxEvent.addListener(label, 'click', function(evt)
					{
						// Multi-select clicks are handled in the wrapper
						if (!isMultiSelectEvent(evt))
						{
							startEditing(evt);
						}
					});

					mxEvent.addListener(wrapper, 'dblclick', startEditing);

					// The label is the entry for the keyboard as the entry also contains
					// its delete button: Enter renames the entry, Space toggles its
					// selection and Delete and Backspace delete it like the button
					label.setAttribute('role', 'button');
					label.setAttribute('tabindex', '0');
					label.setAttribute('aria-pressed', 'false');
					Editor.addFocusRing(label, wrapper);

					mxEvent.addListener(wrapper, 'keydown', function(evt)
					{
						if (mxEvent.getSource(evt) == label && label.getAttribute('contentEditable') != 'true' &&
							!mxEvent.isAltDown(evt) &&
							!mxEvent.isControlDown(evt) && !mxEvent.isMetaDown(evt))
						{
							if (evt.keyCode == 13 /* Enter */)
							{
								startEditing(evt);
							}
							else if (evt.keyCode == 32 /* Space */)
							{
								setSelected(wrapper, mxUtils.indexOf(selected, wrapper) < 0);
								mxEvent.consume(evt);
							}
							else if (evt.keyCode == 46 /* Delete */ || evt.keyCode == 8 /* Backspace */)
							{
								wrapper.removeEntries();
								mxEvent.consume(evt);
							}
						}
					});

					// Shift/Ctrl/Cmd+Click toggles the selection of the entry
					mxEvent.addListener(wrapper, 'click', function(evt)
					{
						if (isMultiSelectEvent(evt) && stopEditing == null)
						{
							setSelected(wrapper, mxUtils.indexOf(selected, wrapper) < 0);
							div.focus();
							mxEvent.consume(evt);
						}
					});
					
					div.appendChild(wrapper);
	
					mxEvent.addListener(wrapper, 'dragstart', function(evt)
					{
						if (stopEditing != null)
						{
							return;
						}

						if (data == null && img != null)
						{
							rem.style.visibility = 'hidden';
							label.style.visibility = 'hidden';
						}
						
						// Workaround for no DnD on DIV in FF
						if (mxClient.IS_FF && img != null && img.xml != null && evt.dataTransfer != null)
						{
							evt.dataTransfer.setData('Text', img.xml);
						}

						dragSourceIndex = getIndexForEvent(evt);
						
						// Workaround for missing drag preview in Google Chrome
						if (mxClient.IS_GC)
						{
							wrapper.style.opacity = '0.9';
						}
						
						window.setTimeout(function()
						{
							mxUtils.setPrefixedStyle(wrapper.style, 'transform', 'scale(0.5,0.5)');
							mxUtils.setOpacity(wrapper, 30);
							rem.style.visibility = '';
							label.style.visibility = '';
						}, 0);
					});
					
					mxEvent.addListener(wrapper, 'dragend', function(evt)
					{
						if (rem.style.visibility == 'hidden')
						{
							rem.style.visibility = '';
							label.style.visibility = '';
						}
						
						dragSourceIndex = null;
						mxUtils.setOpacity(wrapper, 100);
						mxUtils.setPrefixedStyle(wrapper.style, 'transform', null);
					});
				}
				else if (!errorShowed)
				{
					errorShowed = true;
					editorUi.handleError({message: mxResources.get('fileExists')})
				}
			}
			else
			{
				var done = false;
				
				try
				{
					var doc = mxUtils.parseXml(data);
					
					if (doc.documentElement.nodeName == 'mxlibrary')
					{
						var temp = JSON.parse(mxUtils.getTextContent(doc.documentElement));
							
						if (temp != null && temp.length > 0)
						{
							for (var i = 0; i < temp.length; i++)
							{
								if (temp[i].xml != null)
								{
									addButton(null, null, 0, 0, 0, 0, temp[i]);
								}
								else
								{
									addButton(temp[i].data, null, 0, 0, temp[i].w, temp[i].h, null, 'fixed', temp[i].title);
								}
							}
						}
						
						done = true;
					}
					else if (doc.documentElement.nodeName == 'mxfile')
					{
						var pages = doc.documentElement.getElementsByTagName('diagram');
						
						for (var i = 0; i < pages.length; i++)
						{
							var xml = Editor.getDiagramNodeXml(pages[i]);
							var cells = editorUi.stringToCells(xml);

							if (cells.length > 0)
							{
								var size = editorUi.editor.graph.getBoundingBoxFromGeometry(cells);

								if (size != null)
								{
									addButton(null, null, 0, 0, 0, 0, {xml: xml, w: size.width, h: size.height});
								}
							}
						}
						
						done = true;
					}
				}
				catch (e)
				{
					if (window.console != null)
					{
						console.error('Error in library dialog: ' + e);
					}
				}

				if (!done)
				{
					editorUi.spinner.stop();
					editorUi.handleError({message: mxResources.get('errorLoadingFile')})
				}
			}
		}
		catch (e)
		{
			if (window.console != null)
			{
				console.log('Error in library dialog: ' + e);
			}
		}
		
		return null;
	};
	
	if (initialImages != null)
	{
		for (var i = 0; i < initialImages.length; i++)
		{
			var img = initialImages[i];
			addButton(img.data, null, 0, 0, img.w, img.h, img, img.aspect, img.title);
		}
	}
	
	// Setup the dnd listeners
	mxEvent.addListener(div, 'dragleave', function(evt)
	{
		bg.style.cursor = '';
		var source = mxEvent.getSource(evt);
		
		while (source != null)
		{
			if (source == div || source == bg)
			{
				evt.stopPropagation();
				evt.preventDefault();
				break;
			}
			
			source = source.parentNode;
		}
	});
	
	function dragOver(evt)
	{
		// Drag events created by scripts may have no dataTransfer
		if (evt.dataTransfer != null)
		{
			evt.dataTransfer.dropEffect = (dragSourceIndex != null) ? 'move' : 'copy';
		}


		evt.stopPropagation();
		evt.preventDefault();
	};
	
	var createImportHandler = function(evt)
	{
		return function(data, mimeType, x, y, w, h, img, doneFn, file)
		{
			if (file != null && EditorUi.isVisioFilename(file.name))
			{
				editorUi.importVisio(file, mxUtils.bind(this, function(xml)
				{
		    		addButton(xml, mimeType, x, y, w, h, img, 'fixed', (mxEvent.isAltDown(evt)) ?
		    			null : img.substring(0, img.lastIndexOf('.')).replace(/_/g, ' '));
				}));
			}
			else if (file != null && editorUi.isGliffyData(data, file.name))
			{
				editorUi.importGliffy(data, mxUtils.bind(this, function(xml)
				{
					editorUi.spinner.stop();
					addButton(xml, mimeType, x, y, w, h, img, 'fixed', (mxEvent.isAltDown(evt)) ?
						null : img.substring(0, img.lastIndexOf('.')).replace(/_/g, ' '));
					div.scrollTop = div.scrollHeight;
				}), mxUtils.bind(this, function(err)
				{
					editorUi.spinner.stop();
					editorUi.showError(mxResources.get('error'), (err != null && err.status == 413) ?
						mxResources.get('diagramTooLarge') : mxResources.get('unknownError'));
				}), file.name);
			}
			else
			{
				addButton(data, mimeType, x, y, w, h, img, 'fixed', (mxEvent.isAltDown(evt)) ?
					null : img.substring(0, img.lastIndexOf('.')).replace(/_/g, ' '));
				div.scrollTop = div.scrollHeight;
			}
		};
	};
	
	function dropHandler(evt)
	{
		evt.stopPropagation();
		evt.preventDefault();
		errorShowed = false;
		dropTargetIndex = getIndexForEvent(evt);
		
		if (dragSourceIndex != null)
		{
	    	if (dropTargetIndex != null && dropTargetIndex < div.children.length)
	    	{
				images.splice((dropTargetIndex > dragSourceIndex) ? dropTargetIndex - 1 : dropTargetIndex,
					0, images.splice(dragSourceIndex, 1)[0]);
				div.insertBefore(div.children[dragSourceIndex], div.children[dropTargetIndex]);
			}
			else
			{
				images.push(images.splice(dragSourceIndex, 1)[0]);
				div.appendChild(div.children[dragSourceIndex]);
			}
		}
		else if (evt.dataTransfer != null && evt.dataTransfer.files.length > 0)
		{
			editorUi.importFiles(evt.dataTransfer.files, 0, 0, editorUi.maxImageSize, createImportHandler(evt));
		}
		else if (evt.dataTransfer != null && mxUtils.indexOf(evt.dataTransfer.types, 'text/uri-list') >= 0)
		{
			var uri = decodeURIComponent(evt.dataTransfer.getData('text/uri-list'));
			
			if (/(\.jpg)($|\?)/i.test(uri) || /(\.png)($|\?)/i.test(uri) ||
				/(\.gif)($|\?)/i.test(uri) || /(\.svg)($|\?)/i.test(uri))
			{
				editorUi.loadImage(uri, function(img)
				{
					addButton(uri, null, 0, 0, img.width, img.height);
					div.scrollTop = div.scrollHeight;
				});
			}
		}
		
		evt.stopPropagation();
		evt.preventDefault();
	};
	
	mxEvent.addListener(div, 'dragover', dragOver);
	mxEvent.addListener(div, 'drop', dropHandler);

	// Clears the selection on click and deletes selected entries with
	// Delete or Backspace (Shift/Ctrl/Cmd+Click is consumed in entries)
	div.setAttribute('tabindex', '-1');
	div.style.outline = 'none';

	mxEvent.addListener(div, 'click', function(evt)
	{
		if (!isMultiSelectEvent(evt))
		{
			clearSelection();
		}
	});

	mxEvent.addListener(div, 'keydown', function(evt)
	{
		var source = mxEvent.getSource(evt);

		if ((evt.keyCode == 46 || evt.keyCode == 8) && selected.length > 0 &&
			(source == null || source.getAttribute('contentEditable') != 'true'))
		{
			removeSelected();
			mxEvent.consume(evt);
		}
	});
	mxEvent.addListener(bg, 'dragover', dragOver);
	mxEvent.addListener(bg, 'drop', dropHandler);

	outer.appendChild(div);

	var btns = document.createElement('div');
	btns.style.textAlign = 'right';
	btns.style.marginTop = '14px';
	btns.style.flexShrink = '0';

	var cancelBtn = mxUtils.button(mxResources.get('cancel'), function()
	{
		editorUi.hideDialog(true);
	});

	cancelBtn.setAttribute('id', 'btnCancel');
	cancelBtn.className = 'geBtn';

	if (editorUi.editor.cancelFirst)
	{
		btns.appendChild(cancelBtn);
	}

	if (editorUi.getServiceName() == 'draw.io' && file != null &&
		// Limits button to libraries which are known to have public URLs
		(file.constructor == DriveLibrary || file.constructor == GitHubLibrary))
	{
		var btn = mxUtils.button(mxResources.get('link'), function()
		{
			editorUi.getPublicUrl(file, function(url)
			{
				if (url != null)
				{
					var search = editorUi.getSearch(['create', 'title', 'mode', 'url', 'drive', 'splash', 'state', 'clibs', 'ui']);
					search += ((search.length == 0) ? '?' : '&') + 'splash=0&clibs=U' + encodeURIComponent(url);
					var dlg = new EmbedDialog(editorUi, window.location.protocol + '//' +
						window.location.host + '/' + search, null, null, null, null,
						'Check out the library I made using @drawio');
					editorUi.showDialog(dlg.container, 450, 270, true, true, null,
						false, null, new mxRectangle(0, 0, 400, 250));
					dlg.init();
				}
				else if (file.constructor == DriveLibrary)
				{
					editorUi.showError(mxResources.get('error'), mxResources.get('diagramIsNotPublic'),
						mxResources.get('share'), mxUtils.bind(this, function()
						{
							editorUi.drive.showPermissions(file.getId(), file);
						}), null, mxResources.get('ok'), mxUtils.bind(this, function()
						{
							// Hides dialog
						})
					);
				}
				else
				{
					editorUi.handleError({message: mxResources.get('diagramIsNotPublic')});
				}
			});
		});

		btn.className = 'geBtn';
		btns.appendChild(btn);
	}

	var btn = mxUtils.button(mxResources.get('export'), function()
	{
		// Commits a name that is renamed in place
		if (stopEditing != null)
		{
			stopEditing();
			stopEditing = null;
		}

		var data = editorUi.createLibraryDataFromImages(images);
		var filename = nameInput.value;

		if (!/(\.xml)$/i.test(filename))
		{
			filename += '.xml';
		}

		if (editorUi.isLocalFileSave())
		{
			editorUi.saveLocalFile(data, filename, 'text/xml', null, null, allowBrowser != null? allowBrowser : true, null, 'xml');
		}
		else
		{
			new mxXmlRequest(SAVE_URL, 'filename=' + encodeURIComponent(filename) +
				'&format=xml&xml=' + encodeURIComponent(data)).simulate(document, '_blank');
		}
	});

	btn.setAttribute('id', 'btnDownload');
	btn.className = 'geBtn';
	btns.appendChild(btn);

	if (Graph.fileSupport)
	{
		// Adds the files picked with the Import button of this dialog
		var importFiles = function(fileInput, evt)
		{
			errorShowed = false;

			editorUi.importFiles(fileInput.files, 0, 0, editorUi.maxImageSize, function(data, mimeType, x, y, w, h, img, doneFn, file)
			{
				if (fileInput.files != null)
				{
					createImportHandler(evt)(data, mimeType, x, y, w, h, img, doneFn, file);

					// Resets input to force change event for same file (type reset required for IE)
					fileInput.type = '';
					fileInput.type = 'file';
					fileInput.value = '';
				}
			});

			div.scrollTop = div.scrollHeight;
		};

		// The file input is shared by all library dialogs, so the dialog
		// whose Import button was clicked last gets the picked files
		if (editorUi.libDlgFileInputElt == null)
		{
			var fileInput = document.createElement('input');
			fileInput.setAttribute('multiple', 'multiple');
			fileInput.setAttribute('type', 'file');

			mxEvent.addListener(fileInput, 'change', function(evt)
			{
				if (fileInput.importFiles != null)
				{
					fileInput.importFiles(fileInput, evt);
				}
			});

			fileInput.style.display = 'none';
			document.body.appendChild(fileInput);
			editorUi.libDlgFileInputElt = fileInput;
		}

		var btn = mxUtils.button(mxResources.get('import'), function()
		{
			if (stopEditing != null)
			{
				stopEditing();
				stopEditing = null;
			}

			editorUi.libDlgFileInputElt.importFiles = importFiles;
			editorUi.libDlgFileInputElt.click();
		});
		btn.setAttribute('id', 'btnAddImage');
		btn.className = 'geBtn';

		btns.appendChild(btn);
	}

	var btn = mxUtils.button(mxResources.get('addImages'), function()
	{
		if (stopEditing != null)
		{
			stopEditing();
			stopEditing = null;
		}

		editorUi.showImageDialog(mxResources.get('addImageUrl'), '', function(url, w, h)
		{
			errorShowed = false;

			if (url != null)
			{
				// Image dialog returns modified data URLs which
				// must be converted back to real data URL
				if (url.substring(0, 11) == 'data:image/')
				{
					var comma = url.indexOf(',');

					if (comma > 0)
					{
						url = url.substring(0, comma) + ';base64,' + url.substring(comma + 1);
					}
				}

				addButton(url, null, 0, 0, w, h);
				div.scrollTop = div.scrollHeight;
			}
		});
	});

	btn.setAttribute('id', 'btnAddImageUrl');
	btn.className = 'geBtn';
	btns.appendChild(btn);

	// Indirection for overriding
	this.saveBtnClickHandler = function(name, images, file, mode)
	{
		editorUi.saveLibrary(name, images, file, mode);
	};

	var btn = mxUtils.button(mxResources.get('save'), mxUtils.bind(this, function()
	{
		if (stopEditing != null)
		{
			stopEditing();
			stopEditing = null;
		}

		this.saveBtnClickHandler(nameInput.value, images, file, mode);
	}));

	btn.setAttribute('id', 'btnSave');
	btn.className = 'geBtn gePrimaryBtn';
	btns.appendChild(btn);

	if (!editorUi.editor.cancelFirst)
	{
		btns.appendChild(cancelBtn);
	}

	outer.appendChild(btns);

	// The parts of the dialog for other looks (see LibraryLayout.js)
	this.controls = {nameSection: nameSection, nameInput: nameInput, compressed: (Editor.enableUncompressedLibraries) ?
		compressedInput : null, grid: div, hint: bg, buttons: btns, cancel: cancelBtn, save: btn};

	this.container = outer;

	// The library editor of Fusion in the Classic skin (LibraryLayout.js)
	if (typeof editorUi.installLibraryLayout === 'function')
	{
		editorUi.installLibraryLayout(this, file, mode);
	}
};

/**
 * Returns true if the names of the entries are edited in place, else they
 * are edited in a prompt (old versions of IE). Firefox and iOS rename in
 * place too: the entry is not draggable while its name is edited.
 */
LibraryDialog.isRenameInPlace = function()
{
	return document.documentMode == null || document.documentMode > 9;
};

/**
 * Constructs a new textarea dialog.
 */
var EditShapeDialog = function(editorUi, cell, title)
{
	var div = document.createElement('div');
	div.style.position = 'absolute';
	div.style.left = '30px';
	div.style.right = '30px';
	div.style.top = '30px';
	div.style.bottom = '30px';

	var hd = document.createElement('h3');
	mxUtils.write(hd, title);
	div.appendChild(hd);

	// Below the title and its 16px bottom margin
	var contentDiv = document.createElement('div');
	contentDiv.style.position = 'absolute';
	contentDiv.style.width = '100%';
	contentDiv.style.display = 'flex';
	contentDiv.style.alignItems = 'stretch';
	contentDiv.style.top = '30px';
	contentDiv.style.bottom = '50px';

	var textarea = document.createElement('textarea');
	textarea.style.outline = 'none';
	textarea.style.resize = 'horizontal';
	textarea.style.width = '430px';
	textarea.style.maxWidth = 'calc(100% - 100px)';
	textarea.style.flexShrink = '0';
	textarea.style.borderRadius = '4px';
	textarea.style.marginRight = '4px';
	contentDiv.appendChild(textarea);

	var previewDiv = document.createElement('div');
	previewDiv.style.borderWidth = '1px';
	previewDiv.style.borderStyle = 'solid';
	previewDiv.style.padding = '20px';
	previewDiv.style.flexGrow = '1';
	previewDiv.style.borderRadius = '4px';
	mxEvent.disableContextMenu(previewDiv);
	contentDiv.appendChild(previewDiv);

	var graph = new Graph(previewDiv);
	graph.setEnabled(false);

	var clone = editorUi.editor.graph.cloneCell(cell);
	graph.addCells([clone]);

	// Shows the connection points of the preview with their names as tooltips
	var constraintShapes = [];

	var updateConstraints = function()
	{
		for (var i = 0; i < constraintShapes.length; i++)
		{
			constraintShapes[i].destroy();
		}

		constraintShapes = [];
		var s = graph.view.getState(clone);
		var constraints = (s != null && s.shape != null) ?
			graph.getAllConnectionConstraints(s, true) : null;

		if (constraints != null)
		{
			var img = mxConstraintHandler.prototype.pointImage;

			for (var i = 0; i < constraints.length; i++)
			{
				var pt = graph.getConnectionPoint(s, constraints[i]);

				if (pt != null)
				{
					var shape = new mxImageShape(new mxRectangle(
						Math.round(pt.x - img.width / 2),
						Math.round(pt.y - img.height / 2),
						img.width, img.height), img.src);
					shape.dialect = mxConstants.DIALECT_SVG;
					shape.preserveImageAspect = false;
					shape.init(graph.view.getOverlayPane());
					shape.redraw();

					// Name is user data so it is only added as text content
					var name = constraints[i].name;

					if (name != null && name !== '' && shape.node != null)
					{
						var tooltip = shape.node.ownerDocument.createElementNS(
							mxConstants.NS_SVG, 'title');
						mxUtils.write(tooltip, name);
						shape.node.appendChild(tooltip);
						shape.node.style.cursor = 'help';
					}

					constraintShapes.push(shape);
				}
			}
		}
	};

	graph.view.addListener(mxEvent.SCALE, updateConstraints);
	graph.view.addListener(mxEvent.TRANSLATE, updateConstraints);
	graph.view.addListener(mxEvent.SCALE_AND_TRANSLATE, updateConstraints);
	graph.model.addListener(mxEvent.CHANGE, updateConstraints);
	updateConstraints();

	var state = graph.view.getState(clone);
	var stencil = '';
	
	if (state.shape != null && state.shape.stencil != null)
	{
		stencil = mxUtils.getPrettyXml(state.shape.stencil.desc);
	}
	
	mxUtils.write(textarea, stencil || '');
	div.appendChild(contentDiv);

	var btns = document.createElement('div');
	btns.style.position = 'absolute';
	btns.style.display = 'flex';
	btns.style.alignItems = 'center';
	btns.style.justifyContent = 'end';
	btns.style.bottom = '6px';
	btns.style.height = '30px';
	btns.style.width = '100%';
	
	if (!editorUi.isOffline())
	{
		btns.appendChild(editorUi.createHelpIcon(
			'https://www.drawio.com/doc/faq/shape-complex-create-edit'));
	}
	
	var cancelBtn = mxUtils.button(mxResources.get('cancel'), function()
	{
		editorUi.hideDialog();
	});
	cancelBtn.setAttribute('title', 'Escape');
	cancelBtn.className = 'geBtn';
	
	if (editorUi.editor.cancelFirst)
	{
		btns.appendChild(cancelBtn);
	}

	var updateShape = function(targetGraph, targetCell, hide)
	{
		var newValue = textarea.value;
		
		// Checks if XML has changed (getPrettyXml "normalizes" DOM)
		var doc = mxUtils.parseXml(newValue);
		newValue = mxUtils.getPrettyXml(doc.documentElement);
		
		// Checks for validation errors
		// LATER: Validate against XSD
		var errors = doc.documentElement.getElementsByTagName('parsererror');
		
		if (errors != null && errors.length > 0)
		{
			editorUi.showError(mxResources.get('error'), mxResources.get('containsValidationErrors'), mxResources.get('ok'));
		}
		else
		{
			if (hide)
			{
				editorUi.hideDialog();
			}
			
			var isNew = !targetGraph.model.contains(targetCell);
			
			if (!hide || isNew || newValue != stencil)
			{
				// Transform XML value to be used in cell style
				newValue = Graph.compress(newValue);
				
				// Reports the new shape like an arrange action (see
				// Graph.beginArrange), eg. for snapToPoint auto-routing
				var arrange = targetGraph.beginArrange();
				try
				{
					// Inserts cell if required
					if (isNew)
					{
						var pt = editorUi.editor.graph.getFreeInsertPoint();
						targetCell.geometry.x = pt.x;
						targetCell.geometry.y = pt.y;
						targetGraph.addCell(targetCell)
					}
					
					targetGraph.setCellStyles(mxConstants.STYLE_SHAPE, 'stencil(' + newValue + ')', [targetCell]);
				}
				catch (e)
				{
					throw e;
				}
				finally
				{
					// Updates the display
					targetGraph.endArrange(arrange);
				}
				
				// Updates selection after stencil was created for rendering
				if (isNew)
				{
					targetGraph.setSelectionCell(targetCell);
					targetGraph.scrollCellToVisible(targetCell);
				}
			}
		}
	};
	
	var previewBtn = mxUtils.button(mxResources.get('preview'), function()
	{
		updateShape(graph, clone, false);
		graph.fit();
	});
	
	previewBtn.className = 'geBtn';	
	btns.appendChild(previewBtn);
	
	var applyBtn = mxUtils.button(mxResources.get('apply'), function()
	{
		updateShape(editorUi.editor.graph, cell, true);
	});
	
	applyBtn.setAttribute('title', 'Ctrl+Enter');
	applyBtn.className = 'geBtn gePrimaryBtn';	
	btns.appendChild(applyBtn);

	mxEvent.addListener(textarea, 'keydown', function(e)
	{
		if (e.keyCode == 13 && mxEvent.isControlDown(e))
		{
			applyBtn.click();
		}
	});
	
	if (!editorUi.editor.cancelFirst)
	{
		btns.appendChild(cancelBtn);
	}

	div.appendChild(btns);

	this.init = function()
	{
		textarea.focus();
		textarea.scrollTop = 0;
		graph.fit();
		previewDiv.style.overflow = 'auto';
		graph.fit();
	};

	// The controls of the dialog (see EditShapeDialog.createLayout)
	this.controls = {title: hd, contentDiv: contentDiv, textarea: textarea, previewDiv: previewDiv,
		graph: graph, buttons: btns, previewBtn: previewBtn, applyBtn: applyBtn, cancelBtn: cancelBtn};
	this.container = div;

	// The size of the dialog (showDialog), the layout in the Classic skin has
	// its own
	this.width = 640;
	this.height = 480;
	this.minSize = new mxRectangle(0, 0, 300, 200);

	// The layout of Fusion in the Classic skin where the feature
	// editShapeDialog is on (Fusion lays the dialog out with its skin in
	// SimplePreview.js)
	EditShapeDialog.install(editorUi, this, cell);
};

/**
 * The layout of Create Shape and Edit Shape of Fusion (the Preview template
 * of the shape editors) in every look: the headline, the XML of the stencil
 * as code on the left with the errors of the XML below it, a live preview of
 * the shape with its connection points on the right and the footer with
 * Cancel and Apply (Insert for new shapes). The controls of the dialog move
 * into the new layout with their listeners, Preview stays hidden and is
 * driven: the preview follows the code 400 ms after typing while the XML is
 * valid and every coordinate of a drawing command is a number, and Apply,
 * Ctrl+Enter and the errors of invalid XML work as before.
 *
 * The layout (EditShapeDialog.createLayout) takes a skin: the Classic skin
 * (EditShapeDialog.skins.classic, docs/dialog-style-guide.md, the Preview
 * template of PreviewDialog.js in its Classic skin and its CSS in
 * grapheditor.css under .geEditShapeDlg) behind the feature editShapeDialog
 * of Editor.featureDefaults (Editor.isEditShapeDialogEnabled), or the skin of
 * Fusion, which SimplePreview.js adds (EditShapeDialog.skins.fusion), so the
 * code exists once. Where the feature is off the dialog keeps its layout of
 * before.
 */
EditShapeDialog.skins = {};

/**
 * Size of the content of the layout in the Classic skin (the frame adds 48),
 * limited to the window (EditShapeDialog.install).
 */
EditShapeDialog.size = {width: 800, height: 520};

/**
 * Smallest size of the content of the layout in the Classic skin when the
 * dialog is resized.
 */
EditShapeDialog.minSize = {width: 480, height: 360};

/**
 * Delay of the live preview after typing in ms.
 */
EditShapeDialog.previewDelay = 400;

/**
 * The coordinates of the drawing commands of stencils (see isComplete in
 * EditShapeDialog.createLayout).
 */
EditShapeDialog.coordinates = {move: ['x', 'y'], line: ['x', 'y'], quad: ['x1', 'y1', 'x2', 'y2'],
	curve: ['x1', 'y1', 'x2', 'y2', 'x3', 'y3'], arc: ['rx', 'ry', 'x', 'y'],
	rect: ['x', 'y', 'w', 'h'], roundrect: ['x', 'y', 'w', 'h'], ellipse: ['x', 'y', 'w', 'h'],
	image: ['x', 'y', 'w', 'h'], text: ['x', 'y']};

/**
 * The Classic skin (docs/dialog-style-guide.md): the Preview template in the
 * Classic skin of PreviewDialog.js with the colors, the font and the corners
 * of the other dialogs of the theme, the code in a monospace field of the
 * dialogs, the preview in the pane of the template and the buttons of the
 * dialog in their order (Editor.cancelFirst) with help on the left. A skin
 * has the classes code (the column of the code), status (the errors) and
 * replaced (hidden parts of the dialog) and the builders createLayout (the
 * head, the body, the pane, the options and the function canvas),
 * getSubtitle (null for none), createCodeField (the field around the text
 * area with its function update) and arrangeFooter.
 */
EditShapeDialog.skins.classic = {
	name: 'classic',
	classes: {code: 'geEditShapeDlgCode', status: 'geEditShapeDlgStatus',
		replaced: 'geEditShapeDlgReplaced'},
	/**
	 * Returns the parts of the layout for the given content of the dialog:
	 * the head, the body, the pane, the options and the function that puts
	 * the canvas into the pane.
	 */
	createLayout: function(ui, elt, title, subtitle)
	{
		var preview = PreviewDialog.createLayout(PreviewDialog.skins.classic, {title: title,
			subtitle: subtitle, paneClass: 'geEditShapeDlgPane', paneHidden: false});
		var pane = preview.pane;
		elt.classList.add(PreviewDialog.skins.classic.classes.template, 'geEditShapeDlg');

		// The dialog places its content absolutely, the CSS fills the frame
		elt.style.position = '';
		elt.style.left = '';
		elt.style.right = '';
		elt.style.top = '';
		elt.style.bottom = '';

		return {head: preview.head, body: preview.body, pane: pane, options: preview.options,
			// The canvas of the dialog fills the pane
			canvas: function(canvas)
			{
				canvas.classList.add('geEditShapeDlgCanvas');
				pane.appendChild(canvas);
			}};
	},
	/**
	 * Returns the subtitle of the dialog (none, as the other dialogs of the
	 * theme).
	 */
	getSubtitle: function(ui, graph, cell, isNew)
	{
		return null;
	},
	/**
	 * Returns the field of the code around the given text area, a field of
	 * the dialogs in a monospace font without wrapping.
	 */
	createCodeField: function(textarea)
	{
		var field = document.createElement('div');
		field.className = 'geEditShapeDlgField';

		if (textarea.parentNode != null)
		{
			textarea.parentNode.replaceChild(field, textarea);
		}

		field.appendChild(textarea);
		textarea.style.cssText = '';
		textarea.setAttribute('wrap', 'off');
		textarea.setAttribute('spellcheck', 'false');

		field.update = function()
		{
			// Nothing to update
		};

		return field;
	},
	/**
	 * Puts help on the left of the footer and keeps the order of Cancel and
	 * the primary button (Editor.cancelFirst); Preview is hidden.
	 */
	arrangeFooter: function(ui, dlg, c, help, isNew)
	{
		c.buttons.style.cssText = '';
		c.buttons.className = 'geEditShapeDlgFooter';

		if (help != null)
		{
			help.classList.add('geEditShapeDlgHelp');
		}

		if (isNew)
		{
			c.applyBtn.innerHTML = '';
			mxUtils.write(c.applyBtn, mxResources.get('insert'));
		}
	}
};

/**
 * Returns the skin of the Edit Shape dialog for the current theme: the skin
 * of Fusion in Fusion (if its scripts are loaded), else the Classic skin.
 */
EditShapeDialog.getSkin = function()
{
	return (typeof Editor.isSimpleModern === 'function' && Editor.isSimpleModern() &&
		EditShapeDialog.skins.fusion != null) ? EditShapeDialog.skins.fusion :
		EditShapeDialog.skins.classic;
};

/**
 * Lays out the given Edit Shape dialog in the Classic skin where the feature
 * editShapeDialog is on (Editor.isEditShapeDialogEnabled; Fusion lays it out
 * in SimplePreview.js) and sets its size (EditShapeDialog.size, limited to
 * the window). Called at the end of the constructor of EditShapeDialog.
 */
EditShapeDialog.install = function(ui, dlg, cell)
{
	if (ui != null && ui.editor != null && !ui.editor.isChromelessView() &&
		typeof Editor.isEditShapeDialogEnabled === 'function' && Editor.isEditShapeDialogEnabled() &&
		EditShapeDialog.getSkin() == EditShapeDialog.skins.classic)
	{
		try
		{
			if (EditShapeDialog.createLayout(ui, dlg, cell, EditShapeDialog.skins.classic) != null)
			{
				var ww = window.innerWidth || document.documentElement.clientWidth;
				var wh = window.innerHeight || document.documentElement.clientHeight;
				var margin = 48 + ((ww < 700) ? 0 : 32);

				dlg.width = Math.max(Math.min(EditShapeDialog.size.width, ww - margin), 240);
				dlg.height = Math.max(Math.min(EditShapeDialog.size.height, wh - margin), 240);
				dlg.minSize = new mxRectangle(0, 0, Math.min(EditShapeDialog.minSize.width, dlg.width),
					Math.min(EditShapeDialog.minSize.height, dlg.height));
			}
		}
		catch (e)
		{
			EditorUi.debug('EditShapeDialog.install', [ui], 'error', [e]);
		}
	}
};

/**
 * Replaces the layout of the given Edit Shape dialog for the given cell with
 * the layout in the given skin. Returns the skin, or null if the dialog keeps
 * its layout (if its controls are missing). The skin is also
 * dlg.layoutSkin.
 */
EditShapeDialog.createLayout = function(ui, dlg, cell, skin)
{
	var c = dlg.controls;
	var elt = dlg.container;
	var classes = skin.classes;
	var graph = ui.editor.graph;
	var isNew = !graph.model.contains(cell);

	if (c == null || c.textarea == null || c.previewDiv == null || c.title == null ||
		c.buttons == null)
	{
		return null;
	}

	var help = c.buttons.querySelector('.geHelpIcon');
	var layout = skin.createLayout(ui, elt, mxResources.get((isNew) ? 'createShape' : 'editShape'),
		skin.getSubtitle(ui, graph, cell, isNew));

	// The code on the left, the preview on the right
	var code = document.createElement('div');
	code.className = classes.code;
	var field = skin.createCodeField(c.textarea);
	c.textarea.setAttribute('aria-label', mxResources.get('code'));
	code.appendChild(field);
	layout.body.insertBefore(code, layout.pane);
	layout.options.parentNode.removeChild(layout.options);
	c.previewDiv.style.cssText = '';
	layout.canvas(c.previewDiv);

	// Errors of the XML below the code
	var status = document.createElement('div');
	status.className = classes.status;
	status.setAttribute('role', 'status');
	code.appendChild(status);

	// The shape in the middle of the pane with a border of 32
	var fit = function()
	{
		c.graph.fit(32);
		c.graph.center();
	};

	// Updates the preview while typing if the XML is valid (Preview shows
	// an error for invalid XML) and no coordinate of a drawing command is
	// a value that is not a number (a command that is being typed would
	// paint NaN); missing coordinates are drawn as 0
	var thread = null;
	var coordinates = EditShapeDialog.coordinates;

	var isComplete = function(doc)
	{
		for (var name in coordinates)
		{
			var nodes = doc.getElementsByTagName(name);

			for (var i = 0; i < nodes.length; i++)
			{
				for (var j = 0; j < coordinates[name].length; j++)
				{
					// Missing attributes are drawn as 0 by mxStencil
					var value = nodes[i].getAttribute(coordinates[name][j]);

					if (value != null && !isFinite(Number(value)))
					{
						return false;
					}
				}
			}
		}

		return true;
	};

	mxEvent.addListener(c.textarea, 'input', function()
	{
		window.clearTimeout(thread);

		thread = window.setTimeout(function()
		{
			var doc = mxUtils.parseXml(c.textarea.value);
			var errors = (doc != null && doc.documentElement != null) ?
				doc.getElementsByTagName('parsererror') : null;
			var valid = errors != null && errors.length == 0;
			status.textContent = (valid) ? '' : mxResources.get('containsValidationErrors');

			if (valid && isComplete(doc))
			{
				c.previewBtn.click();
				fit();
			}
		}, EditShapeDialog.previewDelay);
	});

	c.contentDiv.classList.add(classes.replaced);
	c.title.classList.add(classes.replaced);
	c.previewBtn.classList.add(classes.replaced);
	elt.insertBefore(layout.head, elt.firstChild);
	elt.insertBefore(layout.body, c.buttons);
	skin.arrangeFooter(ui, dlg, c, help, isNew);

	// The preview fits its pane after the dialog is shown
	var init = dlg.init;

	dlg.init = function()
	{
		init.apply(this, arguments);
		field.update();
		c.previewDiv.style.overflow = 'hidden';
		fit();
	};

	dlg.layoutSkin = skin;

	return skin;
};

var CustomDialog = function(editorUi, content, okFn, cancelFn, okButtonText, helpLink,
		buttonsContent, hideCancel, cancelButtonText, hideAfterOKFn, customButtons,
		marginTop)
{
	// Flex column so the footer buttons stay pinned at the bottom and the
	// content area scrolls if the dialog is capped by viewport max-height.
	var div = document.createElement('div');
	div.style.display = 'flex';
	div.style.flexDirection = 'column';
	div.style.minHeight = '0';
	div.style.paddingBottom = '10px';

	var scrollWrapper = document.createElement('div');
	scrollWrapper.style.flex = '1 1 auto';
	scrollWrapper.style.minHeight = '0';
	scrollWrapper.style.overflowY = 'auto';
	scrollWrapper.appendChild(content);
	div.appendChild(scrollWrapper);

	var btns = document.createElement('div');
	btns.style.flex = '0 0 auto';
	btns.style.marginTop = (marginTop != null) ? marginTop : '34px';
	btns.style.textAlign = 'right';
	
	// Help icon first so it sits leftmost in the button row, before any
	// caller-supplied buttons (e.g. Reset) — same position as in the
	// dialogs that assemble their button row by hand.
	if (!editorUi.isOffline() && helpLink != null)
	{
		btns.appendChild(editorUi.createHelpIcon(helpLink));
	}

	if (buttonsContent != null)
	{
		btns.appendChild(buttonsContent);
	}
	
	var cancelBtn = mxUtils.button(cancelButtonText || mxResources.get('cancel'), function()
	{
		editorUi.hideDialog();
		
		if (cancelFn != null)
		{
			cancelFn();
		}
	});
	
	cancelBtn.className = 'geBtn';
	
	if (hideCancel)
	{
		cancelBtn.style.display = 'none';
	}
	
	if (editorUi.editor.cancelFirst)
	{
		btns.appendChild(cancelBtn);
	}

	var okBtn = mxUtils.button(okButtonText || mxResources.get('ok'), mxUtils.bind(this, function()
	{
		if (!hideAfterOKFn)
		{
			editorUi.hideDialog(null, null, this.container);
		}
		
		if (okFn != null)
		{
			var okRet = okFn();
			
			if (typeof okRet === 'string')
			{
				editorUi.showError(mxResources.get('error'), okRet);
				return;	
			}
		}
		
		if (hideAfterOKFn)
		{
			editorUi.hideDialog(null, null, this.container);
		}
	}));
	btns.appendChild(okBtn);
	
	okBtn.className = 'geBtn gePrimaryBtn';
	
	if (!editorUi.editor.cancelFirst)
	{
		btns.appendChild(cancelBtn);
	}

	if (customButtons != null)
	{
		for (var i = 0; i < customButtons.length; i++)
		{
			(function(label, fn, title)
			{
				var customBtn = mxUtils.button(label, function(e)
				{
					fn(e);
				});

				if (title != null)
				{
					customBtn.setAttribute('title', title);
				}

				customBtn.className = 'geBtn';
				btns.appendChild(customBtn);
			})(customButtons[i][0], customButtons[i][1], customButtons[i][2]);
		}
	}
	
	div.appendChild(btns);

	this.cancelBtn = cancelBtn;
	this.okButton = okBtn;
	this.container = div;
};

/**
 * Dialog for the rules of the current page (see Graph.getStyleRules). Rules
 * are added, edited, deleted and reordered by dragging their handle, and OK
 * writes them to the root cell in one undoable edit. Incomplete rules are
 * dropped (see Graph.parseStyleRule).
 */
var StyleRulesDialog = function(editorUi)
{
	var graph = editorUi.editor.graph;
	var root = graph.getModel().getRoot();
	var json = graph.getStyleRulesJson(root.value);
	var rules = StyleRulesDialog.parseRules(json);
	var cells = StyleRulesDialog.getCells(graph);
	var uid = StyleRulesDialog.counter = (StyleRulesDialog.counter || 0) + 1;
	// Tags and values of the cells for counting the matches of the rules,
	// which do not change while the dialog is open
	var contexts = [];
	var dragIndex = null;

	// The parts of the dialog for layouts that rearrange them (see the end)
	var controls = {};

	var div = document.createElement('div');

	var hd = document.createElement('h3');
	mxUtils.write(hd, mxResources.get('styleRules', null, 'Style Rules'));
	div.appendChild(hd);

	var hint = document.createElement('div');
	hint.className = 'geDialogHint';
	hint.style.marginBottom = '12px';
	mxUtils.write(hint, mxResources.get('styleRulesHint', null, 'Rules change the ' +
		'style of the shapes on this page whose data matches. The first rule ' +
		'that sets a style wins.'));
	div.appendChild(hint);

	var propertyList = StyleRulesDialog.createDataList('geStyleRuleProperties' + uid,
		StyleRulesDialog.getProperties(graph, cells));
	div.appendChild(propertyList);

	var list = document.createElement('div');
	div.appendChild(list);

	// Says how many rules after Graph.maxStyleRules are not shown
	var limitHint = document.createElement('div');
	limitHint.className = 'geDialogHint';
	limitHint.style.margin = '0 0 12px 0';
	div.appendChild(limitHint);

	var createIconButton = StyleRulesDialog.createIconButton;

	var createIcon = function(name, title)
	{
		var span = document.createElement('span');
		span.style.cssText = 'flex:0 0 16px;display:inline-flex;justify-content:center;' +
			'color:light-dark(var(--secondary-text-color), var(--dark-secondary-text-color));';
		span.appendChild(CustomActionDialog.createIcon(name, 16));

		if (title != null)
		{
			span.setAttribute('title', title);
		}

		return span;
	};

	var createInput = function(value, placeholder, listId, type)
	{
		var input = document.createElement('input');
		input.setAttribute('type', type || 'text');

		if (placeholder != null)
		{
			input.setAttribute('placeholder', placeholder);
			input.setAttribute('title', placeholder);
		}

		input.value = (value != null) ? value : '';

		if (listId != null)
		{
			input.setAttribute('list', listId);
		}

		return input;
	};

	var createColorButton = function(color, title, apply)
	{
		var btn = document.createElement('button');
		btn.className = 'geColorBtn';
		btn.setAttribute('title', title);
		btn.style.cssText = 'flex:0 0 36px;width:36px;height:18px;cursor:pointer;margin:0;';

		var update = function()
		{
			var cssColor = mxUtils.getLightDarkColor(color);
			btn.style.background = '';
			btn.style.backgroundColor = (color == mxConstants.NONE) ?
				'transparent' : cssColor.cssText;
		};

		mxEvent.addListener(btn, 'click', function(evt)
		{
			editorUi.pickColor(color, function(newColor)
			{
				color = apply(newColor);
				update();
			}, null, null, true, title);

			mxEvent.consume(evt);
		});

		update();

		return btn;
	};

	// Rows wrap in narrow dialogs, the trailing buttons stay together at the
	// right edge of the row
	var createRow = function()
	{
		var row = document.createElement('div');
		row.className = 'geDialogFormRow';
		row.style.flexWrap = 'wrap';
		row.style.rowGap = '6px';

		return row;
	};

	var createGroup = function()
	{
		var group = document.createElement('span');
		group.style.cssText = 'display:inline-flex;align-items:center;gap:6px;' +
			'flex:0 0 auto;margin-left:auto;';

		return group;
	};

	// Marks a required field that is still empty or invalid, as the rule
	// does nothing without it
	var mark = function(input, warn)
	{
		if (warn)
		{
			input.classList.add('geDialogFieldWarn');
		}
		else
		{
			input.classList.remove('geDialogFieldWarn');
		}
	};

	// Number of shapes on the page that the given rule applies to
	var getCount = function(rule)
	{
		var parsed = Graph.parseStyleRule(StyleRulesDialog.toObject(rule));
		var count = 0;

		if (parsed != null)
		{
			for (var i = 0; i < cells.length; i++)
			{
				contexts[i] = contexts[i] || {};

				if (graph.isStyleRuleMatch(cells[i], parsed, contexts[i]))
				{
					count++;
				}
			}
		}

		return (parsed != null) ? mxResources.get('shapes') + ': ' + count : '';
	};

	// Control for the value of the given style entry of a rule
	var createValueControl = function(entry, label)
	{
		var type = Graph.dataStyleKeys[entry.key];
		var control = null;

		if (type == 'color')
		{
			control = createColorButton(entry.value, label, function(color)
			{
				entry.value = (Graph.getDataStyleValue(entry.key, color) != null) ?
					color : entry.value;

				return entry.value;
			});
		}
		else if (type == 'flag')
		{
			control = document.createElement('input');
			control.setAttribute('type', 'checkbox');
			control.setAttribute('title', label);
			control.style.flex = '0 0 auto';
			control.checked = entry.value == '1';

			mxEvent.addListener(control, 'change', function()
			{
				entry.value = (control.checked) ? '1' : '0';
			});
		}
		else if (type == 'url')
		{
			control = createInput(entry.value, label, null, 'url');
			control.style.flex = '1 1 auto';

			// Marks a URL that is not used (see Graph.getDataStyleValue)
			var markUrl = function()
			{
				if (Graph.getDataStyleValue(entry.key, control.value) == null)
				{
					control.classList.add('geDialogFieldWarn');
				}
				else
				{
					control.classList.remove('geDialogFieldWarn');
				}
			};

			mxEvent.addListener(control, 'input', function()
			{
				entry.value = control.value;
				markUrl();
			});

			markUrl();
		}
		else if (entry.key == mxConstants.STYLE_FONTSTYLE)
		{
			control = document.createElement('div');
			control.style.cssText = 'display:flex;align-items:center;gap:8px;flex:0 0 auto;';
			var names = ['bold', 'italic', 'underline', 'strikethrough'];

			for (var i = 0; i < names.length; i++)
			{
				(function(bit, name)
				{
					var lbl = document.createElement('label');
					lbl.style.cssText = 'display:inline-flex;align-items:center;gap:4px;';
					var cb = document.createElement('input');
					cb.setAttribute('type', 'checkbox');
					cb.checked = (parseInt(entry.value) & bit) == bit;
					lbl.appendChild(cb);
					mxUtils.write(lbl, mxResources.get(name));
					control.appendChild(lbl);

					mxEvent.addListener(cb, 'change', function()
					{
						var value = parseInt(entry.value) || 0;
						entry.value = String((cb.checked) ? (value | bit) : (value & ~bit));
					});
				})(1 << i, names[i]);
			}
		}
		else
		{
			control = createInput(entry.value, label, null, 'number');
			control.setAttribute('min', type[0]);
			control.setAttribute('max', type[1]);
			control.setAttribute('step', (type[2]) ? '1' : 'any');
			control.style.flex = '0 0 80px';

			mxEvent.addListener(control, 'input', function()
			{
				entry.value = control.value;
			});
		}

		return control;
	};

	// Select for the style keys of the given type (all if type is null),
	// where the keys of the other entries of the rule are disabled
	var createKeySelect = function(value, type, rule)
	{
		var select = document.createElement('select');
		select.style.flex = '0 1 160px';
		select.style.minWidth = '100px';

		for (var key in Graph.dataStyleKeys)
		{
			if (type == null || Graph.dataStyleKeys[key] == type)
			{
				var option = document.createElement('option');
				option.setAttribute('value', key);
				mxUtils.write(option, StyleRulesDialog.getKeyLabel(key));

				for (var i = 0; rule != null && i < rule.style.length; i++)
				{
					if (rule.style[i].key == key && key != value)
					{
						option.disabled = true;
					}
				}

				select.appendChild(option);
			}
		}

		select.value = value;

		return select;
	};

	// Rows of the style entries of the given rule
	var addStyleRows = function(card, rule)
	{
		for (var i = 0; i < rule.style.length; i++)
		{
			(function(entry, index)
			{
				var row = createRow();
				row.appendChild(createIcon('arrow_right_alt'));

				var key = createKeySelect(entry.key, null, rule);
				row.appendChild(key);

				var label = StyleRulesDialog.getKeyLabel(entry.key);
				row.appendChild(createValueControl(entry, label));

				var group = createGroup();
				row.appendChild(group);

				mxEvent.addListener(key, 'change', function()
				{
					entry.key = key.value;

					if (Graph.getDataStyleValue(entry.key, entry.value) == null ||
						entry.key == mxConstants.STYLE_FONTSTYLE)
					{
						entry.value = StyleRulesDialog.getDefaultValue(entry.key);
					}

					render();
				});

				if (rule.style.length > 1)
				{
					group.appendChild(createIconButton(Editor.crossImage,
						mxResources.get('remove'), function()
					{
						rule.style.splice(index, 1);
						render();
					}));
				}

				if (index == rule.style.length - 1)
				{
					group.appendChild(createIconButton(Editor.plusImage,
						mxResources.get('add'), function()
					{
						var key = StyleRulesDialog.getUnusedKey(rule);
						rule.style.push({key: key,
							value: StyleRulesDialog.getDefaultValue(key)});
						render();
					}));
				}

				card.appendChild(row);
			})(rule.style[i], i);
		}
	};

	// Row of the color scale of the given rule
	var addScaleRow = function(card, rule, updateCount)
	{
		var row = createRow();
		row.appendChild(createIcon('arrow_right_alt'));

		var updateMarks = function()
		{
			mark(min, isNaN(Graph.parseDataNumber(min.value)));
			mark(max, isNaN(Graph.parseDataNumber(max.value)));
		};

		var min = createInput(rule.min, null, null, 'number');
		min.style.flex = '0 0 70px';
		row.appendChild(min);

		mxEvent.addListener(min, 'input', function()
		{
			rule.min = min.value;
			updateMarks();
			updateCount();
		});

		var title = mxResources.get('colorScale', null, 'Color Scale');
		var stops = createGroup();
		stops.style.marginLeft = '0';
		row.appendChild(stops);

		for (var i = 0; i < rule.colors.length; i++)
		{
			(function(index)
			{
				stops.appendChild(createColorButton(rule.colors[index], title, function(color)
				{
					var hex = StyleRulesDialog.toHex(color);
					rule.colors[index] = (hex != null) ? hex : rule.colors[index];

					return rule.colors[index];
				}));
			})(i);
		}

		if (rule.colors.length < 10)
		{
			stops.appendChild(createIconButton(Editor.plusImage, mxResources.get('add'), function()
			{
				rule.colors.push(rule.colors[rule.colors.length - 1]);
				render();
			}));
		}

		if (rule.colors.length > 2)
		{
			stops.appendChild(createIconButton(Editor.crossImage, mxResources.get('remove'), function()
			{
				rule.colors.pop();
				render();
			}));
		}

		var max = createInput(rule.max, null, null, 'number');
		max.style.flex = '0 0 70px';
		row.appendChild(max);

		mxEvent.addListener(max, 'input', function()
		{
			rule.max = max.value;
			updateMarks();
			updateCount();
		});

		var target = createKeySelect(rule.target, 'color');
		row.appendChild(target);

		mxEvent.addListener(target, 'change', function()
		{
			rule.target = target.value;
		});

		updateMarks();
		card.appendChild(row);
	};

	// Reordering by dragging the handle of a rule
	var installDrag = function(card, handle, index)
	{
		var clear = function()
		{
			card.style.boxShadow = '';
		};

		mxEvent.addListener(handle, 'mousedown', function()
		{
			card.draggable = true;
		});

		mxEvent.addListener(handle, 'mouseup', function()
		{
			card.draggable = false;
		});

		mxEvent.addListener(card, 'dragstart', function(evt)
		{
			dragIndex = index;

			if (evt.dataTransfer != null)
			{
				evt.dataTransfer.effectAllowed = 'move';
				evt.dataTransfer.setData('text/plain', 'styleRule');
			}

			card.style.opacity = '0.4';
		});

		mxEvent.addListener(card, 'dragend', function()
		{
			card.draggable = false;
			card.style.opacity = '';
			dragIndex = null;
			render();
		});

		mxEvent.addListener(card, 'dragover', function(evt)
		{
			if (dragIndex != null)
			{
				var rect = card.getBoundingClientRect();
				var after = evt.clientY > rect.top + rect.height / 2;
				var insertAt = (after) ? index + 1 : index;

				if (insertAt != dragIndex && insertAt != dragIndex + 1)
				{
					evt.preventDefault();
					card.dropIndex = insertAt;
					card.style.boxShadow = ((after) ? '0 2px 0 0 ' : '0 -2px 0 0 ') +
						'light-dark(var(--focus-color), var(--dark-focus-color))';
				}
				else
				{
					card.dropIndex = null;
					clear();
				}
			}
		});

		mxEvent.addListener(card, 'dragleave', clear);

		mxEvent.addListener(card, 'drop', function(evt)
		{
			if (dragIndex != null && card.dropIndex != null)
			{
				evt.preventDefault();
				var insertAt = card.dropIndex;
				var rule = rules.splice(dragIndex, 1)[0];
				rules.splice((dragIndex < insertAt) ? insertAt - 1 : insertAt, 0, rule);
				dragIndex = null;
				render();
			}
		});
	};

	var createCard = function(rule, index)
	{
		var card = document.createElement('div');
		card.className = 'geDialogSection';

		var row = createRow();
		card.appendChild(row);

		var handle = createIcon('drag_indicator', mxResources.get('reorder'));
		handle.style.cursor = 'grab';
		row.appendChild(handle);
		installDrag(card, handle, index);

		var property = createInput(rule.property, mxResources.get('property'), propertyList.id);
		property.style.flex = '1 1 0';
		property.style.minWidth = '100px';
		row.appendChild(property);

		var op = document.createElement('select');
		op.style.flex = '0 0 auto';

		for (var i = 0; i < Graph.styleRuleOperators.length; i++)
		{
			var option = document.createElement('option');
			option.setAttribute('value', Graph.styleRuleOperators[i]);
			mxUtils.write(option, StyleRulesDialog.getOperatorLabel(Graph.styleRuleOperators[i]));
			op.appendChild(option);
		}

		op.value = rule.op;
		row.appendChild(op);

		var valueList = StyleRulesDialog.createDataList('geStyleRuleValues' + uid + '_' + index,
			StyleRulesDialog.getValues(graph, cells, rule.property));
		card.appendChild(valueList);

		var value = createInput(rule.value, mxResources.get('value'), valueList.id);
		value.style.flex = '1 1 0';
		value.style.minWidth = '80px';
		value.style.display = (rule.op == 'empty' || rule.op == 'notEmpty' ||
			rule.op == 'scale') ? 'none' : '';
		row.appendChild(value);

		var tags = createInput(rule.tags, mxResources.get('tags'));
		tags.style.flex = '0 1 90px';
		tags.style.minWidth = '60px';
		row.appendChild(tags);

		var group = createGroup();
		row.appendChild(group);

		var count = document.createElement('span');
		count.className = 'geDialogHint';
		count.style.whiteSpace = 'nowrap';
		group.appendChild(count);

		// Updates the number of matching shapes and marks the fields that the
		// rule needs: the property and the value of comparisons
		var updateCount = function()
		{
			count.textContent = getCount(rule);
			mark(property, mxUtils.trim(property.value).length == 0);
			mark(value, (rule.op == 'contains' && mxUtils.trim(value.value).length == 0) ||
				(mxUtils.indexOf(['<', '<=', '>', '>='], rule.op) >= 0 &&
				isNaN(Graph.parseDataNumber(value.value))));
		};

		var removeBtn = createIconButton(Editor.trashImage, mxResources.get('delete'), function()
		{
			rules.splice(index, 1);
			render();
		});

		group.appendChild(removeBtn);

		mxEvent.addListener(property, 'input', function()
		{
			rule.property = property.value;
			var next = StyleRulesDialog.createDataList(valueList.id,
				StyleRulesDialog.getValues(graph, cells, rule.property));
			valueList.parentNode.replaceChild(next, valueList);
			valueList = next;
			updateCount();
		});

		mxEvent.addListener(op, 'change', function()
		{
			rule.op = op.value;
			render();
		});

		mxEvent.addListener(value, 'input', function()
		{
			rule.value = value.value;
			updateCount();
		});

		mxEvent.addListener(tags, 'input', function()
		{
			rule.tags = tags.value;
			updateCount();
		});

		if (rule.op == 'scale')
		{
			addScaleRow(card, rule, updateCount);
		}
		else
		{
			addStyleRows(card, rule);
		}

		updateCount();

		// Layouts that rearrange the parts of a card (the Rules template of
		// Simple Modern, see SimpleRules.js)
		if (controls.decorateCard != null)
		{
			controls.decorateCard(card, {rule: rule, index: index, row: row, handle: handle,
				property: property, op: op, value: value, tags: tags, count: count,
				remove: removeBtn, valueList: valueList, updateCount: updateCount});
		}

		return card;
	};

	// Number of rules with a card that are written (see toJson), which are
	// the rules that the page uses (hidden rules are ignored by the page and
	// do not count)
	var shown = 0;

	// Rules with a card in the order of the cards
	var cardRules = [];

	// Returns the rules with a card and the number of written rules among
	// them: the rules up to Graph.maxStyleRules written rules, as the page
	// ignores the rules after them. Incomplete rules, which are not written,
	// have a card and are not counted, so that a cleared rule shows the rule
	// that the page uses instead.
	var getCardRules = function()
	{
		var result = {rules: [], indices: [], written: 0, skipped: 0};

		for (var i = 0; i < rules.length; i++)
		{
			if (!rules[i].hidden)
			{
				if (result.written < Graph.maxStyleRules)
				{
					result.rules.push(rules[i]);
					result.indices.push(i);

					if (Graph.parseStyleRule(StyleRulesDialog.toObject(rules[i])) != null)
					{
						result.written++;
					}
				}
				else
				{
					result.skipped++;
				}
			}
		}

		return result;
	};

	// Shows the rules with a card (see getCardRules). Each card counts the
	// matching shapes. The other rules are kept as they are. The focused
	// field and its selection are restored.
	var render = function()
	{
		var focused = document.activeElement;
		var focusRule = null;
		var focusIndex = -1;
		var start = null;
		var end = null;

		for (var i = 0; i < list.children.length && focusRule == null; i++)
		{
			if (list.children[i].contains(focused))
			{
				focusRule = cardRules[i];
				focusIndex = mxUtils.indexOf(list.children[i].querySelectorAll(
					'input, select, textarea'), focused);

				try
				{
					start = focused.selectionStart;
					end = focused.selectionEnd;
				}
				catch (e)
				{
					// No selection in select elements
				}
			}
		}

		var cards = getCardRules();
		cardRules = cards.rules;
		shown = cards.written;

		while (list.firstChild != null)
		{
			list.removeChild(list.firstChild);
		}

		for (var i = 0; i < cardRules.length; i++)
		{
			list.appendChild(createCard(cardRules[i], cards.indices[i]));
		}

		var index = mxUtils.indexOf(cardRules, focusRule);

		if (index >= 0 && focusIndex >= 0)
		{
			var field = list.children[index].querySelectorAll(
				'input, select, textarea')[focusIndex];

			if (field != null)
			{
				field.focus();

				try
				{
					if (start != null && end != null)
					{
						field.setSelectionRange(start, end);
					}
				}
				catch (e)
				{
					// No selection in select elements
				}
			}
		}

		limitHint.textContent = (cards.skipped > 0) ? mxResources.get('styleRulesLimit',
			[Graph.maxStyleRules, cards.skipped], 'Only the first {1} rules are used. ' +
			'The other {2} rules are not shown.') : '';
		limitHint.style.display = (cards.skipped > 0) ? '' : 'none';
		addBtn.disabled = shown >= Graph.maxStyleRules;
	};

	// Changes of a rule that make it complete or incomplete can change the
	// rules that the page uses if it has more than Graph.maxStyleRules rules
	var checkCards = function()
	{
		if (rules.length <= Graph.maxStyleRules)
		{
			return;
		}

		var next = getCardRules().rules;
		var changed = next.length != cardRules.length;

		for (var i = 0; i < next.length && !changed; i++)
		{
			changed = next[i] != cardRules[i];
		}

		if (changed)
		{
			render();
		}
	};

	mxEvent.addListener(list, 'input', checkCards);
	mxEvent.addListener(list, 'change', checkCards);

	var addBtn = mxUtils.button(mxResources.get('addRule', null, 'Add Rule'), function()
	{
		if (shown < Graph.maxStyleRules)
		{
			rules.push(StyleRulesDialog.createRule());
			render();

			var inputs = list.lastChild.getElementsByTagName('input');

			if (inputs.length > 0)
			{
				inputs[0].focus();
			}
		}
	});

	addBtn.className = 'geBtn';
	addBtn.style.marginLeft = '0';
	div.appendChild(addBtn);

	// Returns an error if a rule with a property would not be written, eg. a
	// rule whose only style is a URL that is not used, as it would be lost
	var validate = function()
	{
		for (var i = 0; i < rules.length; i++)
		{
			if (!rules[i].hidden && mxUtils.trim(rules[i].property).length > 0 &&
				Graph.parseStyleRule(StyleRulesDialog.toObject(rules[i])) == null)
			{
				return mxResources.get('invalidInput');
			}
		}

		return null;
	};

	// Writes the rules like OK and inserts their legend in the same edit
	var legendBtn = mxUtils.button(mxResources.get('insertLegend', null, 'Insert Legend'), function()
	{
		var error = validate();

		if (error != null)
		{
			editorUi.showError(mxResources.get('error'), error);
		}
		else
		{
			var result = StyleRulesDialog.toJson(rules);
			var legend = StyleRulesDialog.createLegend(graph, Graph.parseStyleRules(result));

			if (legend != null)
			{
				editorUi.hideDialog();
				var pt = graph.getFreeInsertPoint();
				legend.geometry.x = pt.x;
				legend.geometry.y = pt.y;

				graph.getModel().beginUpdate();
				try
				{
					if (result != initial)
					{
						graph.setAttributeForCell(root, Graph.styleRulesAttribute, result);
					}

					legend = graph.addCell(legend);
				}
				finally
				{
					graph.getModel().endUpdate();
				}

				graph.setSelectionCell(legend);
				graph.scrollCellToVisible(legend);
			}
		}
	});

	legendBtn.className = 'geBtn';
	div.appendChild(legendBtn);

	render();

	this.init = function()
	{
		var inputs = list.getElementsByTagName('input');

		if (inputs.length > 0)
		{
			inputs[0].focus();
		}
		else
		{
			addBtn.focus();
		}
	};

	// Rules that are changed, removed or added are written, other differences
	// to the JSON in the file, eg. numbers in strings, are kept
	var initial = StyleRulesDialog.toJson(rules);

	var dlg = new CustomDialog(editorUi, div, function()
	{
		var error = validate();

		if (error == null)
		{
			var result = StyleRulesDialog.toJson(rules);

			if (result != initial)
			{
				graph.setAttributeForCell(root, Graph.styleRulesAttribute, result);
			}
		}

		return error;
	}, null, null, null, null, null, null, true);

	// Fills the dialog, which can be resized, so that the rules scroll and the
	// buttons stay at the bottom
	dlg.container.style.height = '100%';

	// The parts of the dialog for layouts that rearrange them (the Rules
	// template of Simple Modern, see SimpleRules.js): the rules are edited in
	// place, render shows them again and decorateCard is called for each card
	controls.title = hd;
	controls.hint = hint;
	controls.list = list;
	controls.limitHint = limitHint;
	controls.add = addBtn;
	controls.legend = legendBtn;
	controls.rules = rules;
	controls.cells = cells;
	controls.render = render;
	controls.validate = validate;
	controls.ok = dlg.okButton;
	controls.cancel = dlg.cancelBtn;
	this.controls = controls;

	this.container = dlg.container;
	this.okButton = dlg.okButton;

	// The Rules template of Fusion in the Classic skin where the feature
	// styleRulesDialog is on (RulesLayout.js)
	if (typeof editorUi.installStyleRulesLayout === 'function')
	{
		editorUi.installStyleRulesLayout(this);
	}
};

/**
 * Returns a small button with the given icon and title that calls fn.
 */
StyleRulesDialog.createIconButton = function(src, title, fn)
{
	var btn = document.createElement('button');
	btn.className = 'geBtn';
	btn.setAttribute('title', title);
	btn.style.cssText = 'flex:0 0 auto;margin:0;padding:0 4px;min-width:0;' +
		'height:24px;display:inline-flex;align-items:center;justify-content:center;';

	var img = document.createElement('img');
	img.className = 'geAdaptiveAsset';
	img.setAttribute('src', src);
	img.setAttribute('alt', title);
	img.style.width = '16px';
	img.style.height = '16px';
	btn.appendChild(img);

	mxEvent.addListener(btn, 'click', function(evt)
	{
		fn();
		mxEvent.consume(evt);
	});

	return btn;
};

/**
 * Labels of the operators that are not resource keys.
 */
StyleRulesDialog.operatorLabels = {'=': '=', '!=': '≠', '<': '<', '<=': '≤',
	'>': '>', '>=': '≥'};

/**
 * Resource keys of the labels of the other operators.
 */
StyleRulesDialog.operatorKeys = {contains: ['contains', 'contains'],
	empty: ['isEmpty', 'is empty'], notEmpty: ['isNotEmpty', 'is not empty'],
	scale: ['colorScale', 'Color Scale']};

/**
 * Returns the label of the given style key (see Format.getStyleRuleKeyLabel).
 */
StyleRulesDialog.getKeyLabel = function(key)
{
	return Format.getStyleRuleKeyLabel(key);
};

/**
 * Returns the label of the given operator.
 */
StyleRulesDialog.getOperatorLabel = function(op)
{
	if (Object.prototype.hasOwnProperty.call(StyleRulesDialog.operatorLabels, op))
	{
		return StyleRulesDialog.operatorLabels[op];
	}
	else if (Object.prototype.hasOwnProperty.call(StyleRulesDialog.operatorKeys, op))
	{
		return mxResources.get(StyleRulesDialog.operatorKeys[op][0], null,
			StyleRulesDialog.operatorKeys[op][1]);
	}

	return op;
};

/**
 * Returns the default value for the given style key.
 */
StyleRulesDialog.getDefaultValue = function(key)
{
	var type = Graph.dataStyleKeys[key];

	if (type == 'color')
	{
		return (key == mxConstants.STYLE_FILLCOLOR) ? '#F8CECC' : '#B85450';
	}
	else if (type == 'flag')
	{
		return '1';
	}
	else if (type == 'url')
	{
		return '';
	}
	else if (key == mxConstants.STYLE_FONTSTYLE)
	{
		return '1';
	}
	else
	{
		return String(Math.min(type[1], Math.max(type[0],
			(key == mxConstants.STYLE_FONTSIZE) ? 14 :
			((key == mxConstants.STYLE_STROKEWIDTH) ? 2 : 50))));
	}
};

/**
 * Returns the first style key that the given rule does not set.
 */
StyleRulesDialog.getUnusedKey = function(rule)
{
	for (var key in Graph.dataStyleKeys)
	{
		var used = false;

		for (var i = 0; i < rule.style.length && !used; i++)
		{
			used = rule.style[i].key == key;
		}

		if (!used)
		{
			return key;
		}
	}

	return mxConstants.STYLE_FILLCOLOR;
};

/**
 * Returns a new rule for the dialog.
 */
StyleRulesDialog.createRule = function()
{
	return {property: '', op: '=', value: '', tags: '',
		style: [{key: mxConstants.STYLE_FILLCOLOR, value: '#F8CECC'},
			{key: mxConstants.STYLE_STROKECOLOR, value: '#B85450'}],
		min: '0', max: '100', colors: ['#D5E8D4', '#F8CECC'],
		target: mxConstants.STYLE_FILLCOLOR};
};

/**
 * Returns the given color as #rrggbb or null if it is not a color.
 */
StyleRulesDialog.toHex = function(color)
{
	if (typeof color === 'string' && /^#[0-9a-f]{3}$/i.test(color))
	{
		return '#' + color.charAt(1) + color.charAt(1) + color.charAt(2) +
			color.charAt(2) + color.charAt(3) + color.charAt(3);
	}
	else if (typeof color === 'string' && color != mxConstants.NONE &&
		Graph.isSafeCssColor(color) && !mxUtils.isLightDarkColor(color))
	{
		var hex = mxUtils.rgba2hex(color);

		if (typeof hex === 'string' && /^#[0-9a-f]{6}/i.test(hex))
		{
			return hex.substring(0, 7);
		}
	}

	return null;
};

/**
 * Fields of a rule that the dialog edits (see Graph.parseStyleRule).
 */
StyleRulesDialog.ruleFields = ['property', 'op', 'value', 'tags', 'style',
	'min', 'max', 'colors', 'target'];

/**
 * Returns true if the given key of a parsed JSON object can be copied to
 * another object.
 */
StyleRulesDialog.isCopyableKey = function(obj, key)
{
	return Object.prototype.hasOwnProperty.call(obj, key) && key != '__proto__' &&
		key != 'constructor' && key != 'prototype';
};

/**
 * Returns the rules in the given JSON for the dialog. Rules that the rules
 * of this version ignore, eg. from a newer version, are hidden and kept as
 * they are, and the rules keep the fields and style keys that the dialog
 * does not edit (see toObject).
 */
StyleRulesDialog.parseRules = function(json)
{
	var result = [];
	var rules = null;

	try
	{
		rules = (json != null) ? JSON.parse(json) : null;
	}
	catch (e)
	{
		// Starts with no rules
	}

	if (Array.isArray(rules))
	{
		for (var i = 0; i < rules.length; i++)
		{
			var obj = rules[i];

			if (Graph.parseStyleRule(obj) == null)
			{
				result.push({raw: obj, hidden: true});
			}
			else
			{
				var get = function(name, defaultValue)
				{
					var value = (Object.prototype.hasOwnProperty.call(obj, name)) ? obj[name] : null;

					return (typeof value === 'string') ? value : ((typeof value === 'number' &&
						isFinite(value)) ? String(value) : defaultValue);
				};

				var rule = StyleRulesDialog.createRule();
				rule.raw = obj;
				rule.property = get('property', '');
				rule.op = get('op', '=');
				rule.value = get('value', '');
				rule.tags = get('tags', '');

				if (rule.op == 'scale')
				{
					rule.min = get('min', rule.min);
					rule.max = get('max', rule.max);
					rule.target = get('target', rule.target);
					rule.colors = [];

					for (var j = 0; j < obj.colors.length && j < 10; j++)
					{
						rule.colors.push(StyleRulesDialog.toHex(obj.colors[j]));
					}
				}
				else
				{
					rule.style = [];

					for (var key in obj.style)
					{
						var value = (Object.prototype.hasOwnProperty.call(obj.style, key)) ?
							Graph.getDataStyleValue(key, obj.style[key]) : null;

						if (value != null)
						{
							rule.style.push({key: key, value: value});
						}
					}
				}

				result.push(rule);
			}
		}
	}

	return result;
};

/**
 * Returns the given rule of the dialog as an object for the JSON of the
 * rules (see Graph.parseStyleRule). The fields and the style keys that the
 * dialog does not edit are copied from the rule that was loaded.
 */
StyleRulesDialog.toObject = function(rule)
{
	var raw = (rule.raw != null && typeof rule.raw === 'object') ? rule.raw : {};
	var obj = {};

	for (var key in raw)
	{
		if (StyleRulesDialog.isCopyableKey(raw, key) &&
			mxUtils.indexOf(StyleRulesDialog.ruleFields, key) < 0)
		{
			obj[key] = raw[key];
		}
	}

	obj.property = mxUtils.trim(rule.property);
	obj.op = rule.op;

	if (rule.op == 'scale')
	{
		obj.min = Graph.parseDataNumber(rule.min);
		obj.max = Graph.parseDataNumber(rule.max);
		obj.colors = rule.colors.slice();
		obj.target = rule.target;
	}
	else
	{
		if (rule.op != 'empty' && rule.op != 'notEmpty')
		{
			obj.value = rule.value;
		}

		obj.style = {};
		var style = (Object.prototype.hasOwnProperty.call(raw, 'style') &&
			raw.style != null && typeof raw.style === 'object') ? raw.style : {};

		for (var key in style)
		{
			if (StyleRulesDialog.isCopyableKey(style, key) &&
				!Object.prototype.hasOwnProperty.call(Graph.dataStyleKeys, key))
			{
				obj.style[key] = style[key];
			}
		}

		for (var i = 0; i < rule.style.length; i++)
		{
			obj.style[rule.style[i].key] = rule.style[i].value;
		}
	}

	if (mxUtils.trim(rule.tags).length > 0)
	{
		obj.tags = mxUtils.trim(rule.tags);
	}

	return obj;
};

/**
 * Returns the JSON of the given rules of the dialog without the incomplete
 * rules or null if there are no rules. Hidden rules are kept as they are.
 */
StyleRulesDialog.toJson = function(rules)
{
	var result = [];

	for (var i = 0; i < rules.length; i++)
	{
		if (rules[i].hidden)
		{
			result.push(rules[i].raw);
		}
		else
		{
			var obj = StyleRulesDialog.toObject(rules[i]);

			if (Graph.parseStyleRule(obj) != null)
			{
				result.push(obj);
			}
		}
	}

	return (result.length > 0) ? JSON.stringify(result) : null;
};

/**
 * Returns the vertices and edges of the current page that rules can change
 * (see Graph.applyDataStyles).
 */
StyleRulesDialog.getCells = function(graph)
{
	var model = graph.getModel();

	return model.filterDescendants(function(cell)
	{
		return (model.isVertex(cell) || model.isEdge(cell)) &&
			graph.getCurrentCellStyle(cell)['styleRules'] != '0';
	});
};

/**
 * Returns a legend of the given rules (see Graph.parseStyleRules) as a
 * container with a row for each rule: a shape with the style of the rule,
 * or the colors of a scale, and the condition as plain text. The cells of
 * the legend are not changed by the rules (styleRules=0). Returns null if
 * there are no rules.
 */
StyleRulesDialog.createLegend = function(graph, rules)
{
	var legend = null;

	if (rules.length > 0)
	{
		var title = mxResources.get('legend', null, 'Legend');
		var titleHeight = 30;
		var rowHeight = 24;
		var spacing = 8;
		var swatchWidth = 40;
		var labels = [];
		var labelWidth = mxUtils.getSizeForString(title, mxConstants.DEFAULT_FONTSIZE,
			mxConstants.DEFAULT_FONTFAMILY).width + 2 * spacing - swatchWidth;

		for (var i = 0; i < rules.length; i++)
		{
			var rule = rules[i];
			var label = rule.property + ' ' + StyleRulesDialog.getOperatorLabel(rule.op);

			if (rule.op == 'scale')
			{
				label = rule.property + ' ' + rule.min + ' – ' + rule.max;
			}
			else if (rule.op != 'empty' && rule.op != 'notEmpty')
			{
				label += ' ' + rule.value;
			}

			if (rule.tags != null)
			{
				label += ' (' + rule.tags.join(' ') + ')';
			}

			labels.push(label);
			// Adds the spacing of the text and room for other fonts
			labelWidth = Math.max(labelWidth, Math.min(400, mxUtils.getSizeForString(
				mxUtils.htmlEntities(label, false), mxConstants.DEFAULT_FONTSIZE,
				mxConstants.DEFAULT_FONTFAMILY).width * 1.1 + 12));
		}

		var width = Math.ceil(3 * spacing + swatchWidth + labelWidth);
		legend = new mxCell(mxUtils.htmlEntities(title), new mxGeometry(0, 0, width,
			titleHeight + rules.length * (rowHeight + spacing) + spacing),
			'swimlane;startSize=' + titleHeight + ';html=1;whiteSpace=wrap;' +
			'collapsible=0;styleRules=0;swimlaneCorners=1;');
		legend.vertex = true;

		for (var i = 0; i < rules.length; i++)
		{
			var rule = rules[i];
			var y = titleHeight + spacing + i * (rowHeight + spacing);

			if (rule.op == 'scale')
			{
				for (var j = 0; j < rule.colors.length; j++)
				{
					var hex = '#';

					for (var k = 0; k < 3; k++)
					{
						hex += ((rule.colors[j][k] < 16) ? '0' : '') + rule.colors[j][k].toString(16);
					}

					// Whole units so that there are no gaps between the stops
					var x0 = Math.round(j * swatchWidth / rule.colors.length);
					var x1 = Math.round((j + 1) * swatchWidth / rule.colors.length);
					var stop = new mxCell('', new mxGeometry(spacing + x0, y,
						x1 - x0, rowHeight), 'rounded=0;html=1;strokeColor=none;fillColor=' +
						hex + ';styleRules=0;');
					stop.vertex = true;
					legend.insert(stop);
				}
			}
			else
			{
				var style = 'rounded=0;whiteSpace=wrap;html=1;styleRules=0;';
				var text = false;

				for (var j = 0; j < rule.style.length; j++)
				{
					var key = rule.style[j].key;

					// Font size and rotation are not shown in the small shape and
					// line widths are limited
					if (key == mxConstants.STYLE_STROKEWIDTH)
					{
						style += key + '=' + Math.min(4, parseFloat(rule.style[j].value)) + ';';
					}
					else if (key != mxConstants.STYLE_FONTSIZE && key != mxConstants.STYLE_ROTATION)
					{
						style += key + '=' + rule.style[j].value + ';';
					}

					text = text || key == mxConstants.STYLE_FONTCOLOR ||
						key == mxConstants.STYLE_FONTSIZE ||
						key == mxConstants.STYLE_FONTSTYLE ||
						key == mxConstants.STYLE_LABEL_BACKGROUNDCOLOR ||
						key == mxConstants.STYLE_LABEL_BORDERCOLOR ||
						key == mxConstants.STYLE_TEXT_OPACITY;
				}

				var swatch = new mxCell((text) ? 'Aa' : '', new mxGeometry(spacing, y,
					swatchWidth, rowHeight), style);
				swatch.vertex = true;
				legend.insert(swatch);
			}

			var label = new mxCell(labels[i], new mxGeometry(2 * spacing + swatchWidth, y,
				labelWidth, rowHeight), 'text;html=0;align=left;verticalAlign=middle;' +
				'whiteSpace=nowrap;overflow=hidden;styleRules=0;');
			label.vertex = true;
			legend.insert(label);
		}
	}

	return legend;
};

/**
 * Returns the sorted names of the data of the given cells and label.
 */
StyleRulesDialog.getProperties = function(graph, cells)
{
	var names = Object.create(null);
	names.label = true;

	for (var i = 0; i < cells.length; i++)
	{
		var value = cells[i].value;

		if (value != null && typeof value === 'object' && value.attributes != null)
		{
			for (var j = 0; j < value.attributes.length; j++)
			{
				var name = value.attributes[j].name;

				// Internal attributes of generated cells are not data
				if (name != 'placeholders' && name != 'id' &&
					!graph.isBuiltInPropertyPrefix(name))
				{
					names[name] = true;
				}
			}
		}
	}

	return Object.keys(names).sort();
};

/**
 * Returns the sorted distinct values of the given property of the given
 * cells, at most 100.
 */
StyleRulesDialog.getValues = function(graph, cells, property)
{
	var values = Object.create(null);
	var count = 0;

	if (property != null && property.length > 0)
	{
		for (var i = 0; i < cells.length && count < 100; i++)
		{
			var value = graph.getStyleRuleValue(cells[i], property);

			if (value != null && value.length > 0 && values[value] == null)
			{
				values[value] = true;
				count++;
			}
		}
	}

	return Object.keys(values).sort();
};

/**
 * Returns a datalist with the given ID and values.
 */
StyleRulesDialog.createDataList = function(id, values)
{
	var list = document.createElement('datalist');
	list.id = id;

	for (var i = 0; i < values.length; i++)
	{
		var option = document.createElement('option');
		option.setAttribute('value', values[i]);
		list.appendChild(option);
	}

	return list;
};

/**
 * Dialog for the data sources of the current page (see Graph.getDataSources)
 * with the linked shapes and the result of the last refresh of each source.
 * Sources are refreshed, added, edited and deleted here, each change is an
 * undoable edit. Call destroy when the dialog is closed.
 */
var DataSourcesDialog = function(editorUi)
{
	var graph = editorUi.editor.graph;
	var createIconButton = StyleRulesDialog.createIconButton;

	// The parts of the dialog for layouts that rearrange them (see the end)
	var controls = {};

	var div = document.createElement('div');

	var hd = document.createElement('h3');
	mxUtils.write(hd, mxResources.get('dataSources', null, 'Data Sources'));
	div.appendChild(hd);

	var hint = document.createElement('div');
	hint.className = 'geDialogHint';
	hint.style.marginBottom = '12px';
	mxUtils.write(hint, mxResources.get('dataSourcesHint', null, 'Values of the selected ' +
		'columns are copied into the diagram, and anyone who can open the diagram can see them.'));
	div.appendChild(hint);

	var list = document.createElement('div');
	div.appendChild(list);

	var refresh = function(ids)
	{
		editorUi.refreshDataSources(ids);
	};

	var showSourceDialog = function(source)
	{
		var dlg = new DataSourceDialog(editorUi, source, function()
		{
			render();
		});

		editorUi.showDialog(dlg.container, 600, null, true, true);
		dlg.init();
	};

	var createCard = function(source, linked)
	{
		var card = document.createElement('div');
		card.className = 'geDialogSection';

		var row = document.createElement('div');
		row.className = 'geDialogFormRow';
		card.appendChild(row);

		var name = document.createElement('span');
		name.className = 'geDialogFormLabel';
		name.style.cssText = 'min-width:0;max-width:160px;overflow:hidden;' +
			'text-overflow:ellipsis;white-space:nowrap;line-height:normal;';
		name.setAttribute('title', source.id);
		mxUtils.write(name, source.id);
		row.appendChild(name);

		var url = document.createElement('span');
		url.className = 'geDialogHint';
		url.style.cssText = 'flex:1 1 auto;min-width:0;overflow:hidden;' +
			'text-overflow:ellipsis;white-space:nowrap;line-height:normal;';
		url.setAttribute('title', source.url);
		mxUtils.write(url, source.url);
		row.appendChild(url);

		var refreshBtn = createIconButton(Editor.refreshImage, mxResources.get('refresh'), function()
		{
			refresh([source.id]);
		});

		row.appendChild(refreshBtn);

		var editBtn = createIconButton(Editor.editImage, mxResources.get('edit'), function()
		{
			showSourceDialog(source);
		});

		row.appendChild(editBtn);

		var removeBtn = createIconButton(Editor.trashImage, mxResources.get('delete'), function()
		{
			graph.removeDataSource(source.id);
			render();
		});

		row.appendChild(removeBtn);

		var info = document.createElement('div');
		info.className = 'geDialogHint';
		info.style.marginTop = '6px';
		mxUtils.write(info, mxResources.get('keyColumn', null, 'Key Column') + ': ' + source.key +
			' · ' + mxResources.get('columns', null, 'Columns') + ': ' + source.columns.join(', ') +
			' · ' + mxResources.get('shapes') + ': ' + ((linked != null) ? linked.length : 0));
		card.appendChild(info);

		var status = editorUi.getDataSourceStatus(source.id);
		var line = null;

		if (status != null)
		{
			line = document.createElement('div');
			line.className = 'geDialogHint';
			line.style.marginTop = '4px';

			if (status.loading)
			{
				mxUtils.write(line, mxResources.get('loading') + '...');
			}
			else if (status.error != null)
			{
				line.style.color = 'light-dark(var(--error-color), var(--dark-error-color))';
				mxUtils.write(line, status.error);
			}
			else
			{
				mxUtils.write(line, mxResources.get('refreshedAt',
					[status.time.toLocaleTimeString()], 'Refreshed at {1}'));
			}

			card.appendChild(line);
		}

		// Layouts that rearrange the parts of a card (the Rules template of
		// Simple Modern, see SimpleRules.js)
		if (controls.decorateCard != null)
		{
			controls.decorateCard(card, {source: source, linked: linked, row: row, name: name,
				url: url, refresh: refreshBtn, edit: editBtn, remove: removeBtn, info: info,
				status: line, state: status});
		}

		return card;
	};

	var render = function()
	{
		while (list.firstChild != null)
		{
			list.removeChild(list.firstChild);
		}

		var sources = graph.getDataSources();
		var linked = (sources.length > 0) ? graph.getDataSourceCells() : null;

		for (var i = 0; i < sources.length; i++)
		{
			list.appendChild(createCard(sources[i], linked[sources[i].id]));
		}

		DataSourcesDialog.fit(div);
	};

	var addBtn = mxUtils.button(mxResources.get('addSource', null, 'Add Source'), function()
	{
		showSourceDialog(null);
	});

	addBtn.className = 'geBtn';
	addBtn.style.marginLeft = '0';
	div.appendChild(addBtn);

	var refreshBtn = mxUtils.button(mxResources.get('refreshAll', null, 'Refresh All'), function()
	{
		refresh(null);
	});

	refreshBtn.className = 'geBtn';
	div.appendChild(refreshBtn);

	render();

	// Renders once for the events of all sources of a refresh
	var renderThread = null;

	var statusListener = function()
	{
		if (renderThread == null)
		{
			renderThread = window.setTimeout(function()
			{
				renderThread = null;
				render();
			}, 0);
		}
	};

	editorUi.addListener('dataSourceStatusChanged', statusListener);

	this.init = function()
	{
		addBtn.focus();
	};

	this.destroy = function()
	{
		editorUi.removeListener(statusListener);
		window.clearTimeout(renderThread);
	};

	var dlg = new CustomDialog(editorUi, div, null, null, mxResources.get('close'), null, null, true);

	// The parts of the dialog for layouts that rearrange them (the Rules
	// template of Simple Modern, see SimpleRules.js): render shows the
	// sources again and decorateCard is called for each card
	controls.title = hd;
	controls.hint = hint;
	controls.list = list;
	controls.add = addBtn;
	controls.refreshAll = refreshBtn;
	controls.render = render;
	controls.ok = dlg.okButton;
	this.controls = controls;

	this.container = dlg.container;

	// The layout of Fusion in the Classic skin (DataSourcesLayout.js)
	if (typeof editorUi.installDataSourcesLayout === 'function')
	{
		editorUi.installDataSourcesLayout(this);
	}
};

/**
 * Fits the height of the dialog with the given content to the content, as
 * the height is measured once when the dialog is shown. The CSS of the
 * dialog keeps it in the window.
 */
DataSourcesDialog.fit = function(content)
{
	var dlg = content.closest('.geDialog');

	if (dlg != null && dlg.firstElementChild != null)
	{
		// The top stays where it is, so the control that changed the content
		// stays under the pointer (Dialog.setFrameHeight)
		var top = dlg.getBoundingClientRect().top;
		dlg.style.height = '';
		Dialog.setFrameHeight(dlg, Dialog.getFrameHeight(dlg, dlg.firstElementChild.scrollHeight), top);
	}
};

/**
 * Dialog for adding the given data source of the current page, or a new one
 * if source is null (see Graph.parseDataSource): the name and the URL of the
 * CSV, which is loaded for the preview, the key column, the columns that are
 * written to the shapes, the mode for missing rows and whether shapes whose
 * label or other data is a key are linked to the source. OK writes the
 * source, links the shapes and writes the data in one undoable edit and
 * calls done.
 */
var DataSourceDialog = function(editorUi, source, done)
{
	var graph = editorUi.editor.graph;
	var model = graph.getModel();
	var preview = null;

	var div = document.createElement('div');

	var hd = document.createElement('h3');
	mxUtils.write(hd, (source != null) ? mxResources.get('edit') :
		mxResources.get('addSource', null, 'Add Source'));
	div.appendChild(hd);

	var createRow = function(parent, label, className)
	{
		var row = document.createElement('div');
		row.className = className || 'geDialogFormRow';

		var lbl = document.createElement('span');
		lbl.className = 'geDialogFormLabel';
		mxUtils.write(lbl, label + ':');
		row.appendChild(lbl);
		parent.appendChild(row);

		return row;
	};

	var section = document.createElement('div');
	section.className = 'geDialogSection';
	div.appendChild(section);

	var nameInput = document.createElement('input');
	nameInput.setAttribute('type', 'text');
	nameInput.value = (source != null) ? source.id : '';
	nameInput.disabled = source != null;
	createRow(section, mxResources.get('name')).appendChild(nameInput);

	var urlRow = createRow(section, mxResources.get('url'));
	var urlInput = document.createElement('input');
	urlInput.setAttribute('type', 'text');
	urlInput.value = (source != null) ? source.url : '';
	urlRow.appendChild(urlInput);

	var previewBtn = mxUtils.button(mxResources.get('preview'), function()
	{
		load();
	});

	previewBtn.className = 'geBtn';
	previewBtn.style.flex = '0 0 auto';
	urlRow.appendChild(previewBtn);

	var urlHint = document.createElement('div');
	urlHint.className = 'geDialogHint';
	urlHint.style.marginTop = '4px';
	mxUtils.write(urlHint, mxResources.get('dataSourceUrlHint', null, 'Paste the link of a ' +
		'Google Sheet that anyone with the link can view, or the URL of a CSV file.'));
	section.appendChild(urlHint);

	var status = document.createElement('div');
	status.className = 'geDialogHint';
	status.style.marginTop = '6px';
	section.appendChild(status);

	var options = document.createElement('div');
	options.className = 'geDialogSection';
	options.style.display = 'none';
	div.appendChild(options);

	var keySelect = document.createElement('select');
	createRow(options, mxResources.get('keyColumn', null, 'Key Column')).appendChild(keySelect);

	var columnsDiv = document.createElement('div');
	columnsDiv.style.cssText = 'display:flex;flex-wrap:wrap;gap:4px 14px;flex:1;min-width:0;';
	createRow(options, mxResources.get('columns', null, 'Columns'),
		'geDialogFormRow geDialogFormRowTop').appendChild(columnsDiv);

	var missingSelect = document.createElement('select');
	var missingModes = [['delete', 'deleteShapes', 'Delete Shapes'],
		['fade', 'fadeShapes', 'Fade Shapes'], ['keep', 'keepShapes', 'Keep Shapes']];

	for (var i = 0; i < missingModes.length; i++)
	{
		var option = document.createElement('option');
		option.setAttribute('value', missingModes[i][0]);
		mxUtils.write(option, mxResources.get(missingModes[i][1], null, missingModes[i][2]));
		missingSelect.appendChild(option);
	}

	missingSelect.value = (source != null) ? source.missing : 'delete';
	createRow(options, mxResources.get('missingRows', null, 'Missing Rows')).appendChild(missingSelect);

	// Shapes of the rows: linked by a property, generated or none
	var shapesRow = createRow(options, mxResources.get('shapes'));
	var shapesSelect = document.createElement('select');
	shapesSelect.style.flex = '0 1 auto';
	var shapesModes = [['link', 'linkShapes', 'Link Shapes'],
		['generate', 'generateShapes', 'Generate Shapes'], ['none', 'none', 'None']];

	for (var i = 0; i < shapesModes.length; i++)
	{
		var option = document.createElement('option');
		option.setAttribute('value', shapesModes[i][0]);
		mxUtils.write(option, mxResources.get(shapesModes[i][1], null, shapesModes[i][2]));
		shapesSelect.appendChild(option);
	}

	shapesSelect.value = (source == null) ? 'link' : ((source.generate != null) ? 'generate' : 'none');
	shapesRow.appendChild(shapesSelect);

	var propertySelect = document.createElement('select');
	propertySelect.setAttribute('title', mxResources.get('property'));
	shapesRow.appendChild(propertySelect);

	var linkCount = document.createElement('span');
	linkCount.className = 'geDialogHint';
	linkCount.style.cssText = 'flex:0 0 auto;white-space:nowrap;margin-left:auto;';
	shapesRow.appendChild(linkCount);

	// CSV import directives of generated shapes
	var templateRow = createRow(options, mxResources.get('template'), 'geDialogFormRow geDialogFormRowTop');
	var templateDiv = document.createElement('div');
	templateDiv.style.cssText = 'flex:1;min-width:0;';
	templateRow.appendChild(templateDiv);

	var templateInput = document.createElement('textarea');
	templateInput.setAttribute('rows', '6');
	templateInput.setAttribute('spellcheck', 'false');
	templateInput.style.cssText = 'width:100%;box-sizing:border-box;resize:vertical;' +
		'font-family:monospace;font-size:12px;white-space:pre-wrap;';
	templateInput.value = (source != null && source.generate != null) ? source.generate : '';
	templateDiv.appendChild(templateInput);

	var templateHint = document.createElement('div');
	templateHint.className = 'geDialogHint';
	templateHint.style.marginTop = '4px';
	mxUtils.write(templateHint, mxResources.get('generateShapesHint', null, 'Lines that start ' +
		'with # define the shapes like in the CSV import and can use the selected columns.'));
	templateDiv.appendChild(templateHint);

	// The template follows the key column until it is changed
	var templateChanged = source != null && source.generate != null;

	// Applies the template to the generated shapes (selected when the
	// template changes until the box is changed)
	var generated = (templateChanged) ? (graph.getDataSourceCells()[source.id] ||
		[]).filter(function(cell) { return model.isVertex(cell); }).length : 0;
	var applyLabel = null;
	var applyCheckbox = null;
	var applyChanged = false;

	if (generated > 0)
	{
		applyLabel = document.createElement('label');
		applyLabel.className = 'geDialogHint';
		applyLabel.style.cssText = 'display:none;align-items:center;gap:6px;margin-top:6px;';
		applyCheckbox = document.createElement('input');
		applyCheckbox.setAttribute('type', 'checkbox');
		applyLabel.appendChild(applyCheckbox);
		mxUtils.write(applyLabel, mxResources.get('applyTemplateToShapes', [generated],
			'Apply the template to the {1} existing shapes'));
		templateDiv.appendChild(applyLabel);

		mxEvent.addListener(applyCheckbox, 'change', function()
		{
			applyChanged = true;
		});
	}

	var isTemplateApplied = function()
	{
		return applyCheckbox != null && shapesSelect.value == 'generate' &&
			applyCheckbox.checked;
	};

	var updateApply = function()
	{
		if (applyLabel != null)
		{
			var visible = shapesSelect.value == 'generate';

			if (!applyChanged)
			{
				applyCheckbox.checked = templateInput.value != source.generate;
			}

			if (visible != (applyLabel.style.display != 'none'))
			{
				applyLabel.style.display = (visible) ? 'flex' : 'none';
				DataSourcesDialog.fit(div);
			}
		}
	};

	mxEvent.addListener(templateInput, 'input', function()
	{
		templateChanged = true;
		updateApply();
		loadOrgChart();
	});

	// Loads the org chart layout for a template that needs it before OK
	// generates the shapes (see EditorUi.isOrgChartCsv)
	var loadOrgChart = function()
	{
		if (EditorUi.isOrgChartCsv(templateInput.value))
		{
			EditorUi.loadOrgChartScripts(function() {});
		}
	};

	loadOrgChart();

	var table = document.createElement('table');
	table.style.cssText = 'border-collapse:collapse;white-space:nowrap;';
	var tableDiv = document.createElement('div');
	tableDiv.style.cssText = 'max-height:140px;overflow:auto;margin-top:8px;';
	tableDiv.appendChild(table);
	options.appendChild(tableDiv);

	var consent = document.createElement('div');
	consent.className = 'geDialogHint';
	mxUtils.write(consent, mxResources.get('dataSourcesHint', null, 'Values of the selected ' +
		'columns are copied into the diagram, and anyone who can open the diagram can see them.'));
	div.appendChild(consent);

	// Shapes that are not linked to a source
	var candidates = model.filterDescendants(function(cell)
	{
		return (model.isVertex(cell) || model.isEdge(cell)) && (cell.value == null ||
			typeof cell.value !== 'object' || !cell.value.hasAttribute(Graph.dataSourceAttribute));
	});

	var properties = StyleRulesDialog.getProperties(graph, candidates);

	for (var i = 0; i < properties.length; i++)
	{
		var option = document.createElement('option');
		option.setAttribute('value', properties[i]);
		mxUtils.write(option, properties[i]);
		propertySelect.appendChild(option);
	}

	propertySelect.value = 'label';

	var parser = new DOMParser();

	// Returns the value of the given cell for linking: the text of the label or
	// the value of the property
	var getLinkValue = function(cell, property)
	{
		var value = null;

		if (property == 'label')
		{
			value = graph.getLabel(cell);

			if (value != null && /[<&]/.test(value) && graph.isHtmlLabelShown(cell))
			{
				// Parses into an inert document, which runs no scripts and loads
				// nothing, as sanitizing each label is slow
				var doc = parser.parseFromString(String(value), 'text/html');
				var hidden = doc.body.querySelectorAll('script, style, template');

				for (var i = 0; i < hidden.length; i++)
				{
					hidden[i].parentNode.removeChild(hidden[i]);
				}

				value = mxUtils.extractTextWithWhitespace(doc.body.childNodes);
			}
		}
		else
		{
			value = graph.getStyleRuleValue(cell, property);
		}

		return (value != null) ? mxUtils.trim(String(value)) : null;
	};

	// Values of the candidates for each property, which do not change while
	// the dialog is open
	var linkValues = Object.create(null);

	// Returns the keys of the preview for the selected key column
	var getKeys = function()
	{
		var keys = Object.create(null);
		var index = mxUtils.indexOf(preview.names, keySelect.value);

		for (var i = 0; i < preview.rows.length && index >= 0; i++)
		{
			var key = Graph.zapGremlins(mxUtils.trim(preview.rows[i][index] || ''));

			if (key.length > 0)
			{
				keys[key] = true;
			}
		}

		return keys;
	};

	// Returns the shapes that are linked if the dialog is applied
	var getLinkCells = function()
	{
		var keys = getKeys();
		var property = propertySelect.value;
		var values = linkValues[property];
		var result = [];

		if (values == null)
		{
			values = [];

			for (var i = 0; i < candidates.length; i++)
			{
				values.push(getLinkValue(candidates[i], property));
			}

			linkValues[property] = values;
		}

		for (var i = 0; i < candidates.length; i++)
		{
			if (values[i] != null && keys[values[i]])
			{
				result.push({cell: candidates[i], key: values[i]});
			}
		}

		return result;
	};

	// Number of shapes that are linked or generated
	var updateLinks = function()
	{
		linkCount.textContent = mxResources.get('shapes') + ': ' +
			((shapesSelect.value == 'generate') ? Object.keys(getKeys()).length :
			getLinkCells().length);
	};

	// Returns the directives of the shapes of a new source with the key column
	var getTemplate = function()
	{
		var key = (graph.isDataSourceColumn(keySelect.value)) ? keySelect.value :
			Graph.dataKeyAttribute;

		return '# label: %' + key + '%\n' +
			'# style: rounded=1;whiteSpace=wrap;html=1;\n' +
			'# layout: auto';
	};

	var renderColumns = function()
	{
		var checked = Object.create(null);
		var inputs = columnsDiv.getElementsByTagName('input');

		for (var i = 0; i < inputs.length; i++)
		{
			checked[inputs[i].value] = inputs[i].checked;
		}

		while (columnsDiv.firstChild != null)
		{
			columnsDiv.removeChild(columnsDiv.firstChild);
		}

		for (var i = 0; i < preview.used.length; i++)
		{
			var name = preview.used[i];
			var writable = name != keySelect.value && graph.isDataSourceColumn(name);
			var lbl = document.createElement('label');
			lbl.style.cssText = 'display:inline-flex;align-items:center;gap:4px;';
			lbl.style.opacity = (writable) ? '' : '0.5';
			var cb = document.createElement('input');
			cb.setAttribute('type', 'checkbox');
			cb.value = name;
			cb.disabled = !writable;
			cb.checked = writable && ((checked[name] != null) ? checked[name] :
				source != null && mxUtils.indexOf(source.columns, name) >= 0);
			lbl.appendChild(cb);
			mxUtils.write(lbl, name);
			columnsDiv.appendChild(lbl);
		}
	};

	var renderTable = function()
	{
		while (table.firstChild != null)
		{
			table.removeChild(table.firstChild);
		}

		var addRow = function(values, header)
		{
			var tr = document.createElement('tr');

			for (var i = 0; i < preview.names.length; i++)
			{
				var td = document.createElement((header) ? 'th' : 'td');
				td.style.cssText = 'padding:2px 8px;text-align:left;border-bottom:1px solid ' +
					'light-dark(var(--field-border-color), var(--dark-field-border-color));';
				mxUtils.write(td, values[i] || '');
				tr.appendChild(td);
			}

			table.appendChild(tr);
		};

		addRow(preview.names, true);

		for (var i = 0; i < preview.rows.length && i < 5; i++)
		{
			addRow(preview.rows[i], false);
		}
	};

	// Marks the name and the URL if they are empty or invalid
	var updateMarks = function()
	{
		var mark = function(input, warn)
		{
			if (warn)
			{
				input.classList.add('geDialogFieldWarn');
			}
			else
			{
				input.classList.remove('geDialogFieldWarn');
			}
		};

		var url = mxUtils.trim(urlInput.value);
		mark(nameInput, mxUtils.trim(nameInput.value).length == 0);
		mark(urlInput, !/^https?:\/\/[^\s]+$/i.test(url) || editorUi.getDataSourceUrlError(url) != null);
	};

	mxEvent.addListener(nameInput, 'input', updateMarks);
	mxEvent.addListener(urlInput, 'input', updateMarks);
	updateMarks();

	// Shows the property for linking, the count and the template of the mode
	var updateLinkControls = function()
	{
		var mode = shapesSelect.value;
		propertySelect.style.display = (mode == 'link') ? '' : 'none';
		linkCount.style.display = (mode != 'none') ? '' : 'none';
		templateRow.style.display = (mode == 'generate') ? '' : 'none';
		updateApply();

		if (mode == 'generate' && !templateChanged && preview != null)
		{
			templateInput.value = getTemplate();
		}

		if (preview != null)
		{
			updateLinks();
		}

		DataSourcesDialog.fit(div);
	};

	mxEvent.addListener(shapesSelect, 'change', updateLinkControls);
	updateLinkControls();

	// Shows the given text below the URL, errors in the error color
	var setStatus = function(text, error)
	{
		status.textContent = text;
		status.style.color = (error) ? 'light-dark(var(--error-color), var(--dark-error-color))' : '';
		DataSourcesDialog.fit(div);
	};

	// Shows the error of a URL that cannot be loaded here while it is typed
	var urlError = null;

	var checkUrl = function()
	{
		var url = mxUtils.trim(urlInput.value);
		var error = (/^https?:\/\/[^\s]+$/i.test(url)) ? editorUi.getDataSourceUrlError(url) : null;

		if (error != null)
		{
			setStatus(error, true);
		}
		else if (urlError != null && status.textContent == urlError)
		{
			setStatus('');
		}

		urlError = error;
	};

	mxEvent.addListener(urlInput, 'input', checkUrl);

	// A changed URL needs a new preview, as OK writes the rows of the preview
	mxEvent.addListener(urlInput, 'input', function()
	{
		if (preview != null && mxUtils.trim(urlInput.value) != preview.url)
		{
			preview = null;
			options.style.display = 'none';
			DataSourcesDialog.fit(div);
		}
	});

	var load = function()
	{
		var url = mxUtils.trim(urlInput.value);
		preview = null;
		options.style.display = 'none';

		if (!/^https?:\/\/[^\s]+$/i.test(url))
		{
			setStatus(mxResources.get('invalidInput'), true);
		}
		else
		{
			setStatus(mxResources.get('loading') + '...');
			previewBtn.disabled = true;

			editorUi.loadDataSource({url: url}, function(text)
			{
				previewBtn.disabled = false;
				var error = null;

				try
				{
					preview = DataSourceDialog.parsePreview(text);
				}
				catch (e)
				{
					// Files with too many rows or columns
					error = e.message;
				}

				// A URL that was changed while it was loaded needs a new preview
				if (mxUtils.trim(urlInput.value) != url)
				{
					preview = null;
					setStatus('');
				}
				else if (preview == null)
				{
					setStatus((error != null) ? error : mxResources.get('invalidOrMissingFile'), true);
				}
				else
				{
					preview.url = url;

					if (mxUtils.trim(nameInput.value).length == 0)
					{
						nameInput.value = DataSourceDialog.suggestName(graph, url);
						updateMarks();
					}

					while (keySelect.firstChild != null)
					{
						keySelect.removeChild(keySelect.firstChild);
					}

					for (var i = 0; i < preview.used.length; i++)
					{
						var option = document.createElement('option');
						option.setAttribute('value', preview.used[i]);
						mxUtils.write(option, preview.used[i]);
						keySelect.appendChild(option);
					}

					keySelect.value = (source != null && mxUtils.indexOf(preview.used,
						source.key) >= 0) ? source.key : preview.used[0];
					renderColumns();
					renderTable();
					options.style.display = '';
					updateLinkControls();
					setStatus('');
				}
			}, function(e)
			{
				previewBtn.disabled = false;
				setStatus((e != null && e.message != null) ? e.message : String(e), true);
			});
		}
	};

	mxEvent.addListener(keySelect, 'change', function()
	{
		renderColumns();
		updateLinkControls();
	});

	mxEvent.addListener(propertySelect, 'change', updateLinks);

	this.init = function()
	{
		checkUrl();

		if (source != null)
		{
			urlInput.focus();
			load();
		}
		else
		{
			nameInput.focus();
		}
	};

	var dlg = new CustomDialog(editorUi, div, function()
	{
		var id = mxUtils.trim(nameInput.value);
		var columns = [];
		var inputs = columnsDiv.getElementsByTagName('input');

		for (var i = 0; i < inputs.length; i++)
		{
			if (inputs[i].checked)
			{
				columns.push(inputs[i].value);
			}
		}

		var mode = shapesSelect.value;
		var obj = {id: id, type: 'csv', url: mxUtils.trim(urlInput.value),
			key: keySelect.value, columns: columns, missing: missingSelect.value,
			generate: (mode == 'generate') ? templateInput.value : null};
		var parsed = graph.parseDataSource(obj);

		if (!graph.isEnabled())
		{
			return mxResources.get('readOnly');
		}
		else if (preview == null)
		{
			return mxResources.get('invalidOrMissingFile');
		}
		else if (parsed == null || (source == null && graph.getDataSource(id) != null))
		{
			return mxResources.get('invalidName');
		}
		else if (mode == 'generate' && parsed.generate == null)
		{
			return mxResources.get('invalidInput');
		}

		var rows = null;
		var keys = [];

		try
		{
			rows = editorUi.parseDataSourceRows(preview.text, parsed, keys);
		}
		catch (e)
		{
			return e.message;
		}

		var links = (mode == 'link') ? getLinkCells() : [];
		var error = null;

		// Writes the rows like a refresh, which lays out containers of any size
		// (see Graph.isLiveLayoutLimited)
		graph.executeWithoutLayoutLimits(function()
		{
			model.beginUpdate();
			try
			{
				// A changed key column links the shapes of the rows again with their
				// keys in this column, so that they are not missing rows
				var start = model.currentEdit.changes.length;

				if (source != null && source.key != parsed.key)
				{
					DataSourceDialog.changeKeys(graph, id, preview, source.key, parsed.key);
				}

				var rekeyed = model.currentEdit.changes.slice(start);

				// The source is only written if its shapes can be generated
				if (mode == 'generate')
				{
					// A changed template that is not applied keeps the styles and
					// labels of the existing shapes and connections
					editorUi.generateDataSourceCells(parsed, rows, keys, function(e)
					{
						error = e;
					}, (isTemplateApplied()) ? source.generate : null, !isTemplateApplied() &&
						source != null && source.generate != parsed.generate);
				}

				if (error == null)
				{
					graph.setDataSource(id, obj);

					for (var i = 0; i < links.length; i++)
					{
						graph.setAttributeForCell(links[i].cell, Graph.dataSourceAttribute, id);
						graph.setAttributeForCell(links[i].cell, Graph.dataKeyAttribute, links[i].key);
					}

					graph.updateDataSourceCells([parsed], [rows]);
				}
				else
				{
					editorUi.revertChanges(graph, rekeyed);
				}
			}
			finally
			{
				model.endUpdate();
			}
		});

		if (error != null)
		{
			return (error.message != null) ? error.message : String(error);
		}

		editorUi.setDataSourceStatus(id, {time: new Date(), error: null});

		if (done != null)
		{
			done();
		}
	}, null, null, null, null, null, null, true);

	// The parts of the dialog for layouts that rearrange them (the Rules
	// template of Simple Modern, see SimpleRules.js)
	this.controls = {title: hd, section: section, name: nameInput, url: urlInput,
		preview: previewBtn, urlHint: urlHint, status: status, options: options,
		key: keySelect, columns: columnsDiv, missing: missingSelect, shapes: shapesSelect,
		property: propertySelect, linkCount: linkCount, templateRow: templateRow,
		template: templateInput, templateHint: templateHint, apply: applyLabel,
		table: tableDiv, consent: consent, ok: dlg.okButton, cancel: dlg.cancelBtn,
		isNew: source == null};

	this.container = dlg.container;

	// The layout of Fusion in the Classic skin (DataSourcesLayout.js)
	if (typeof editorUi.installDataSourceLayout === 'function')
	{
		editorUi.installDataSourceLayout(this);
	}
};

/**
 * Changes the keys of the shapes that are linked to the data source with the
 * given ID from the values in the given old key column to the values in the
 * given new key column of the same rows of the given preview (see
 * parsePreview), where the first row of a key wins as in
 * EditorUi.parseDataSourceRows. Shapes whose key has no row keep it.
 */
DataSourceDialog.changeKeys = function(graph, id, preview, oldKey, newKey)
{
	var oldIndex = mxUtils.indexOf(preview.names, oldKey);
	var newIndex = mxUtils.indexOf(preview.names, newKey);
	var keys = Object.create(null);

	for (var i = 0; oldIndex >= 0 && newIndex >= 0 && i < preview.rows.length; i++)
	{
		var oldValue = Graph.zapGremlins(mxUtils.trim(preview.rows[i][oldIndex] || ''));
		var newValue = Graph.zapGremlins(mxUtils.trim(preview.rows[i][newIndex] || ''));

		if (oldValue.length > 0 && newValue.length > 0 && keys[oldValue] == null)
		{
			keys[oldValue] = newValue;
		}
	}

	var cells = graph.getDataSourceCells()[id] || [];

	for (var i = 0; i < cells.length; i++)
	{
		var key = cells[i].getAttribute(Graph.dataKeyAttribute);

		if (key != null && keys[key] != null && keys[key] != key)
		{
			graph.setAttributeForCell(cells[i], Graph.dataKeyAttribute, keys[key]);
		}
	}
};

/**
 * Returns the names of the columns up to the last name of the header (see
 * Graph.toDataName) and the rows of the given CSV for the preview of a data
 * source as {text, names, rows} or null if the CSV has no header. Empty
 * lines and lines before the header that start with # are ignored, and
 * files with too many rows or columns throw an error (see
 * EditorUi.getDataSourceRecords).
 */
DataSourceDialog.parsePreview = function(text)
{
	var records = EditorUi.getDataSourceRecords(text);
	var names = null;
	var rows = [];

	for (var i = 0; i < records.length; i++)
	{
		var values = Editor.prototype.csvToArray(records[i]);

		if (names == null)
		{
			names = EditorUi.getDataSourceNames(values);
		}
		else
		{
			rows.push(values);
		}
	}

	// The empty columns at the end, eg. of spreadsheets, are not counted for
	// the limit (see getDataSourceRecords) and are not shown in the table
	while (names != null && names.length > 0 && names[names.length - 1].length == 0)
	{
		names.pop();
	}

	// Columns without a name cannot be used
	var used = [];
	var added = Object.create(null);

	for (var i = 0; names != null && i < names.length; i++)
	{
		if (names[i].length > 0 && added[names[i]] == null)
		{
			added[names[i]] = true;
			used.push(names[i]);
		}
	}

	return (used.length > 0) ? {text: text, names: names, used: used, rows: rows} : null;
};

/**
 * Returns a name for a new data source with the given URL that no source of
 * the current page has: the name of the file without the extension, or sheet
 * for a Google Sheet, whose links have no name.
 */
DataSourceDialog.suggestName = function(graph, url)
{
	var file = (EditorUi.getGoogleSheetCsvUrl(url) != null) ? 'sheet' :
		url.split(/[?#]/)[0].split('/').pop().replace(/\.[^.]*$/, '');

	try
	{
		file = decodeURIComponent(file);
	}
	catch (e)
	{
		// Keeps a name with an invalid escape as it is
	}

	var name = Graph.toDataName(file.substring(0, 50)) || 'source';
	var result = name;

	for (var i = 2; graph.getDataSource(result) != null; i++)
	{
		result = name + '_' + i;
	}

	return result;
};

/**
 * Constructs a new popup opener button dialog.
 */
var BtnDialog = function(editorUi, peer, btnLbl, fn)
{
	var div = document.createElement('div');
	div.style.textAlign = 'center';
	
	var hd = document.createElement('p');
	hd.style.fontSize = '16pt';
	hd.style.padding = '0px';
	hd.style.margin = '0px';
	hd.style.color = 'gray';
	
	mxUtils.write(hd, mxResources.get('done'));

	var service = AuthDialog.getServiceInfo(editorUi, peer);

	var p = document.createElement('p');
	mxUtils.write(p, mxResources.get('authorizedIn', [service.name], 'You are now authorized in {1}'));

	var button = mxUtils.button(btnLbl, fn);

	button.insertBefore(service.img, button.firstChild);
	button.style.marginTop = '6px';
	button.className = 'geBigButton';
	button.style.fontSize = '18px';
	button.style.padding = '14px';

	div.appendChild(hd);
	div.appendChild(p);
	div.appendChild(button);
	
	this.container = div;

	// The layout of the sign-in in the Classic skin where the feature
	// authDialog is on (AuthLayout.js); Fusion lays the dialog out in
	// SimpleFiles.js
	if (typeof editorUi.installAuthLayout === 'function')
	{
		editorUi.installAuthLayout(this, 'signedIn');
	}
};

/**
 * Constructs a new font dialog.
 */
var FontDialog = function(editorUi, curFontname, curUrl, curType, fn)
{
	var div = document.createElement('div');

	var hd = document.createElement('h3');
	mxUtils.write(hd, mxResources.get('font'));
	div.appendChild(hd);

	function addFormRow(section, labelText, input)
	{
		var row = document.createElement('div');
		row.className = 'geDialogFormRow';
		row.style.paddingLeft = '24px';

		var lbl = document.createElement('span');
		lbl.className = 'geDialogFormLabel';
		mxUtils.write(lbl, labelText + ':');
		row.appendChild(lbl);

		row.appendChild(input);
		section.appendChild(row);

		return row;
	};

	// System fonts section
	var sysSection = document.createElement('div');
	sysSection.className = 'geDialogSection';

	var sysFontRadio = editorUi.addCheckbox(sysSection,
		mxResources.get('sysFonts'),
		false, null, null, null, true, 'current-fontdialog', true);

	var sysFontInput = document.createElement('input');
	sysFontInput.setAttribute('type', 'text');

	if (curType == 's')
	{
		sysFontInput.setAttribute('value', curFontname);
	}

	sysFontInput.className = 'dlg_fontName_s';

	var datalist = null;

	if (Editor.localFonts != null)
	{
		datalist = document.createElement('datalist');
		datalist.id = 'fontdialog-localfonts';

		for (var i = 0; i < Editor.localFonts.length; i++)
		{
			var option = document.createElement('option');
			option.value = Editor.localFonts[i];
			datalist.appendChild(option);
		}

		sysFontInput.setAttribute('list', 'fontdialog-localfonts');
	}

	var sysFontRow = addFormRow(sysSection,
		mxResources.get('fontname'), sysFontInput);

	if (datalist != null)
	{
		sysFontRow.appendChild(datalist);
	}

	div.appendChild(sysSection);

	// Google fonts section
	var googleSection = document.createElement('div');
	googleSection.className = 'geDialogSection';

	var googleFontRadio = editorUi.addCheckbox(googleSection,
		mxResources.get('googleFonts'),
		false, null, null, null, true, 'current-fontdialog', true);

	if (!editorUi.isOffline() || EditorUi.isElectronApp)
	{
		googleFontRadio.checkRow.appendChild(
			editorUi.createHelpIcon('https://fonts.google.com/'));
	}

	var googleFontInput = document.createElement('input');
	googleFontInput.setAttribute('type', 'text');

	if (curType == 'g')
	{
		googleFontInput.setAttribute('value', curFontname);
	}

	googleFontInput.className = 'dlg_fontName_g';
	addFormRow(googleSection,
		mxResources.get('fontname'), googleFontInput);

	if (urlParams['isGoogleFontsEnabled'] != '0')
	{
		div.appendChild(googleSection);
	}

	// Web fonts section
	var webSection = document.createElement('div');
	webSection.className = 'geDialogSection';

	var webFontRadio = editorUi.addCheckbox(webSection,
		mxResources.get('webfonts'),
		false, null, null, null, true, 'current-fontdialog', true);

	var webFontInput = document.createElement('input');
	webFontInput.setAttribute('type', 'text');

	if (curType == 'w')
	{
		if (Editor.enableWebFonts)
		{
			webFontInput.setAttribute('value', curFontname);
		}
		else
		{
			sysFontInput.setAttribute('value', curFontname);
		}
	}

	webFontInput.className = 'dlg_fontName_w';
	addFormRow(webSection,
		mxResources.get('fontname'), webFontInput);

	var webFontUrlInput = document.createElement('input');
	webFontUrlInput.setAttribute('type', 'text');
	webFontUrlInput.setAttribute('value', curUrl || '');
	webFontUrlInput.className = 'dlg_fontUrl';
	addFormRow(webSection,
		mxResources.get('fontUrl'), webFontUrlInput);

	if (Editor.enableWebFonts)
	{
		div.appendChild(webSection);
	}

	this.init = function()
	{
		var input = sysFontInput;
		var radio = sysFontRadio;

		if (curType == 'g')
		{
			input = googleFontInput;
			radio = googleFontRadio;
		}
		else if (curType == 'w' && Editor.enableWebFonts)
		{
			input = webFontInput;
			radio = webFontRadio;
		}

		radio.setAttribute('checked', 'checked');
		radio.checked = true;
		input.focus();

		if (mxClient.IS_GC || mxClient.IS_FF || document.documentMode >= 5)
		{
			input.select();
		}
		else
		{
			document.execCommand('selectAll', false, null);
		}
	};

	function validateFn(fontName, fontUrl, type)
	{
		var urlPattern = /(ftp|http|https):\/\/(\w+:{0,1}\w*@)?(\S+)(:[0-9]+)?(\/|\/([\w#!:.?+=&%@!\-\/]))?/;
		var elt = div.querySelector('.dlg_fontName_' + type);

		if (elt != null && (fontName == null || fontName.length == 0))
		{
			elt.style.border = '1px solid red';
			return false;
		}

		elt = div.querySelector('.dlg_fontUrl');

		if (elt != null && type == 'w' && !urlPattern.test(fontUrl))
		{
			elt.style.border = '1px solid red';
			return false;
		}

		return true;
	};

	// Manual button row matches CustomDialog spacing (34px top, 10px padding-bottom)
	div.style.paddingBottom = '10px';

	var btns = document.createElement('div');
	btns.style.marginTop = '34px';
	btns.style.textAlign = 'right';
	btns.style.whiteSpace = 'nowrap';

	if (!editorUi.isOffline())
	{
		btns.appendChild(editorUi.createHelpIcon(
			'https://www.drawio.com/blog/external-fonts'));
	}

	var cancelBtn = mxUtils.button(mxResources.get('cancel'), function()
	{
		editorUi.hideDialog();
		fn();
	});
	cancelBtn.className = 'geBtn';

	var okBtn = mxUtils.button(mxResources.get('apply'), function()
	{
		var fontName, fontUrl, type;

		if (sysFontRadio.checked)
		{
			fontName = sysFontInput.value;
			type = 's';
		}
		else if (googleFontRadio.checked)
		{
			fontName = googleFontInput.value;
			fontUrl = Editor.GOOGLE_FONTS + encodeURIComponent(fontName).replace(/%20/g, '+');
			type = 'g';
		}
		else if (webFontRadio.checked)
		{
			fontName = webFontInput.value;
			fontUrl = webFontUrlInput.value;
			type = 'w';
		}

		if (validateFn(fontName, fontUrl, type))
		{
			fn(fontName, fontUrl, type);
			editorUi.hideDialog();
		}
	});
	okBtn.className = 'geBtn gePrimaryBtn';

	function enterSubmit(e)
	{
		this.style.border = '';

		if (e.keyCode == 13)
		{
			okBtn.click();
		}
	};

	mxEvent.addListener(sysFontInput, 'keypress', enterSubmit);
	mxEvent.addListener(googleFontInput, 'keypress', enterSubmit);
	mxEvent.addListener(webFontInput, 'keypress', enterSubmit);
	mxEvent.addListener(webFontUrlInput, 'keypress', enterSubmit);

	Dialog.checkRadioOnInput(sysFontInput, sysFontRadio);
	Dialog.checkRadioOnInput(googleFontInput, googleFontRadio);
	Dialog.checkRadioOnInput(webFontInput, webFontRadio);
	Dialog.checkRadioOnInput(webFontUrlInput, webFontRadio);

	if (editorUi.editor.cancelFirst)
	{
		btns.appendChild(cancelBtn);
		btns.appendChild(okBtn);
	}
	else
	{
		btns.appendChild(okBtn);
		btns.appendChild(cancelBtn);
	}

	div.appendChild(btns);

	// The parts of the dialog for layouts that rearrange them (the Form
	// template of Simple Modern, see SimpleCode.js)
	this.controls = {title: hd, sections: [sysSection, googleSection, webSection],
		system: sysFontRadio, systemName: sysFontInput, google: googleFontRadio,
		googleName: googleFontInput, web: webFontRadio, webName: webFontInput,
		webUrl: webFontUrlInput, buttons: btns, apply: okBtn, cancel: cancelBtn};
	this.container = div;

	// The layout of Fusion in the Classic skin where it is on (FormTemplate.js)
	if (typeof editorUi.installFormTemplate === 'function')
	{
		editorUi.installFormTemplate('font', this, [curFontname, curUrl, curType, fn]);
	}
};

/* Aspect Dialog
 * @module drawio/aspect-dialog
 */
function AspectDialog(editorUi, pageId, layerIds, okFn, cancelFn)
{
	this.aspect = {pageId : pageId || (editorUi.pages? editorUi.pages[0].getId() : null), layerIds : layerIds || []};
	var div = document.createElement('div');
	
	var title = document.createElement('h5');
	title.style.margin = '0 0 10px';
	mxUtils.write(title, mxResources.get('pages'));
	div.appendChild(title);

	var pagesContainer = document.createElement('div');
	pagesContainer.className = 'geAspectDlgList';
	div.appendChild(pagesContainer);

	title = document.createElement('h5');
	title.style.margin = '0 0 10px';
	mxUtils.write(title, mxResources.get('layers'));
	div.appendChild(title);

	var layersContainer = document.createElement('div');
	layersContainer.className = 'geAspectDlgList';
	div.appendChild(layersContainer);
	
	this.pagesContainer = pagesContainer;
	this.layersContainer = layersContainer;
	this.ui = editorUi;
	
	var btns = document.createElement('div');
	btns.style.marginTop = '16px';
	btns.style.textAlign = 'right';
	
	var cancelBtn = mxUtils.button(mxResources.get('cancel'), function()
	{
		editorUi.hideDialog();
		
		if (cancelFn != null)
		{
			cancelFn();
		}
	});
	
	cancelBtn.className = 'geBtn';
	
	if (editorUi.editor.cancelFirst)
	{
		btns.appendChild(cancelBtn);
	}

	var okBtn = mxUtils.button(mxResources.get('ok'), mxUtils.bind(this, function()
	{
		editorUi.hideDialog();
		okFn({pageId: this.selectedPage, layerIds: Object.keys(this.selectedLayers)});
	}));

	btns.appendChild(okBtn);
	okBtn.className = 'geBtn gePrimaryBtn';
	
	if (!editorUi.editor.cancelFirst)
	{
		btns.appendChild(cancelBtn);
	}

	okBtn.setAttribute('disabled', 'disabled');
	this.okBtn = okBtn;
	div.appendChild(btns);
	this.container = div;
};

//Drawing the graph with dialog not visible doesn't get dimensions right. It has to be visible!
AspectDialog.prototype.init = function()
{
	var xml = this.ui.getFileData(true); //Force pages to update their nodes
	
	if (this.ui.pages)
	{
		for (var i = 0; i < this.ui.pages.length; i++)
		{
			var page = this.ui.updatePageRoot(this.ui.pages[i]);
	
			this.createPageItem(page.getId(), page.getName(), page.node);
		}
	}
	else
	{
		this.createPageItem('1', mxResources.get('pageWithNumber', [1]),
			mxUtils.parseXml(xml).documentElement);
	}
};

AspectDialog.prototype.createViewer = function(container, pageNode, layerId, defaultBackground)
{
	mxEvent.disableContextMenu(container);
	container.style.userSelect = 'none';

	var graph = new Graph(container);
	graph.setTooltips(false);
	graph.setEnabled(false);
	graph.setPanning(false);
	graph.minFitScale = null;
	graph.maxFitScale = null;
	graph.centerZoom = true;
	
	var node = pageNode.nodeName == 'mxGraphModel'? pageNode : Editor.parseDiagramNode(pageNode); //Handles compressed and non-compressed page node
	
	if (node != null)
	{
		var bg = Graph.parseBackground(node.getAttribute('background'));
		
		if (bg == null || bg == '' || bg == mxConstants.NONE)
		{
			bg = (defaultBackground != null) ? defaultBackground : '#ffffff';
		}
		
		container.style.backgroundColor = bg;
		
		var codec = new mxCodec(node.ownerDocument);
		var model = graph.getModel();
		codec.decode(node, model);
		
		var childCount = model.getChildCount(model.root);
		
		var showAll = layerId == null;
		
		// handle layers visibility
		for (var i = 0; i < childCount; i++)
		{
			var child = model.getChildAt(model.root, i);
			model.setVisible(child, showAll || layerId == child.id);
		}

		graph.maxFitScale = 1;
		graph.fit(0);
		graph.center();
	}
	
	return graph;
};

AspectDialog.prototype.createPageItem = function(pageId, pageName, pageNode)
{
	var $listItem = document.createElement('div');
	$listItem.className = 'geAspectDlgListItem';
	$listItem.setAttribute('data-page-id', pageId)
	$listItem.innerHTML = '<div style="max-width: 100%; max-height: 100%;"></div><div class="geAspectDlgListItemText">' + mxUtils.htmlEntities(pageName) + '</div>';
	
	this.pagesContainer.appendChild($listItem);
	
	var graph = this.createViewer($listItem.childNodes[0], pageNode);
	
	var onClick = mxUtils.bind(this, function()
	{
		if (this.selectedItem != null)
		{
			this.selectedItem.className = 'geAspectDlgListItem';
		}
		
		this.selectedItem = $listItem;
		this.selectedPage = pageId;
		$listItem.className += ' geAspectDlgListItemSelected';
		this.layersContainer.innerText = '';
		this.selectedLayers = {};
		this.okBtn.setAttribute('disabled', 'disabled');
		
		var graphModel = graph.model;
		var layers = graphModel.getChildCells(graphModel.getRoot());
		
		for (var i = 0; i < layers.length; i++) 
		{
			this.createLayerItem(layers[i], pageId, graph, pageNode);
		}
	});
	
	mxEvent.addListener($listItem, 'click', onClick);
	
	if(this.aspect.pageId == pageId) 
	{
		onClick();
	}
};

AspectDialog.prototype.createLayerItem = function(layer, pageId, graph, pageNode)
{
	var layerName = graph.convertValueToString(layer) || (mxResources.get('background') || 'Background');
	var $listItem = document.createElement('div');
	$listItem.setAttribute('data-layer-id', layer.id);
	$listItem.className = 'geAspectDlgListItem';
	$listItem.innerHTML = '<div style="max-width: 100%; max-height: 100%;"></div><div class="geAspectDlgListItemText">' + mxUtils.htmlEntities(layerName) + '</div>';
	this.layersContainer.appendChild($listItem);
	
	this.createViewer($listItem.childNodes[0], pageNode, layer.id);

	var onClick = mxUtils.bind(this, function()
	{
		if ($listItem.className.indexOf('geAspectDlgListItemSelected') >= 0) //Selected
		{
			$listItem.className = 'geAspectDlgListItem';
			delete this.selectedLayers[layer.id];
			
			if (mxUtils.isEmptyObject(this.selectedLayers))
			{
				this.okBtn.setAttribute('disabled', 'disabled');
			}
		}
		else
		{
			$listItem.className += ' geAspectDlgListItemSelected';
			this.selectedLayers[layer.id] = true;
			this.okBtn.removeAttribute('disabled');
		}
	});
	
	mxEvent.addListener($listItem, 'click', onClick);
	
	if(this.aspect.layerIds.indexOf(layer.id) != -1) 
	{
		onClick();
	}
};

/**
 * Constructs a new page setup dialog.
 */
var FilePropertiesDialog = function(editorUi, publicLink)
{
	var div = document.createElement('div');

	var hd = document.createElement('h3');
	mxUtils.write(hd, mxResources.get('properties'));
	div.appendChild(hd);

	var file = editorUi.getCurrentFile();
	var filename = (file != null && file.getTitle() != null) ?
		file.getTitle() : editorUi.defaultFilename;
	var isPng = /(\.png)$/i.test(filename);
	var isSvg = /(\.svg)$/i.test(filename);
	var isPdf = /(\.pdf)$/i.test(filename);
	var apply = function(success, error)
	{
		success();
	};

	function addApply(fn)
	{
		var prevApply = apply;

		apply = function(success, error)
		{
			try
			{
				fn(function()
				{
					prevApply(success, error);
				}, error);
			}
			catch (e)
			{
				error(e);
			}
		};
	};

	function addFormRow(section, labelText, input)
	{
		var row = document.createElement('div');
		row.className = 'geDialogFormRow';

		var lbl = document.createElement('span');
		lbl.className = 'geDialogFormLabel';
		mxUtils.write(lbl, labelText + ':');
		row.appendChild(lbl);

		row.appendChild(input);
		section.appendChild(row);

		return row;
	};

	// Settings section: editable toggles and inputs, file type
	// specific options above the common options
	var settingsSection = document.createElement('div');
	settingsSection.className = 'geDialogSection';

	// Notes are added to saved PDF files as sticky note annotations
	// by the local export pipeline which only exists in the desktop app
	if (isPdf && EditorUi.isElectronApp)
	{
		var initialNotes = editorUi.getPdfFileProperties(editorUi.fileNode).notes;

		var notesInput = editorUi.addCheckbox(settingsSection, mxResources.get('notes'),
			initialNotes, null, null, null, null, null, true);

		this.init = this.init || function()
		{
			notesInput.focus();
		};

		addApply(function(success, error)
		{
			if (editorUi.fileNode != null && initialNotes != notesInput.checked)
			{
				editorUi.fileNode.setAttribute('notes',
					(notesInput.checked) ? 'true' : 'false');

				if (file != null)
				{
					file.fileChanged();
				}
			}

			success();
		});
	}

	if (isPng || isSvg)
	{
		var scale = 1;
		var border = 0;
		var node = editorUi.fileNode;

		if (node != null)
		{
			if (node.hasAttribute('scale'))
			{
				scale = parseFloat(node.getAttribute('scale'));
			}

			if (node.hasAttribute('border'))
			{
				border = parseInt(node.getAttribute('border'));
			}
		}

		var zoomInput = document.createElement('input');
		zoomInput.setAttribute('type', 'text');
		zoomInput.setAttribute('value', (scale * 100) + '%');
		addFormRow(settingsSection, mxResources.get('zoom'), zoomInput);

		var borderInput = document.createElement('input');
		borderInput.setAttribute('type', 'text');
		borderInput.setAttribute('value', border);
		addFormRow(settingsSection, mxResources.get('borderWidth'), borderInput);

		var embedFontsInput = null;

		if (isSvg)
		{
			embedFontsInput = editorUi.addCheckbox(settingsSection, mxResources.get('embedFonts'),
				editorUi.getSvgFileProperties(node).embedFonts, null, null, null, null, null, true);
		}

		this.init = this.init || function()
		{
			zoomInput.focus();

			if (mxClient.IS_GC || mxClient.IS_FF || document.documentMode >= 5)
			{
				zoomInput.select();
			}
			else
			{
				document.execCommand('selectAll', false, null);
			}
		};

		addApply(function(success, error)
		{
			if (editorUi.fileNode != null)
			{
				editorUi.fileNode.setAttribute('scale', Math.max(0, parseInt(zoomInput.value) / 100));
				editorUi.fileNode.setAttribute('border', Math.max(0, parseInt(borderInput.value)));

				if (embedFontsInput != null)
				{
					editorUi.fileNode.setAttribute('embedFonts',
						(embedFontsInput.checked) ? 'true' : 'false');
				}

				if (file != null)
				{
					file.fileChanged();
				}
			}

			success();
		});
	}
	else if (!/(\.html)$/i.test(filename) &&
		!/(\.svg)$/i.test(filename))
	{
		var initialCompressed = (file != null) ? file.isCompressed() : Editor.defaultCompressed;

		var compressedInput = editorUi.addCheckbox(settingsSection, mxResources.get('compressed'),
			initialCompressed, null, null, null, null, null, true);

		this.init = this.init || function()
		{
			compressedInput.focus();
		};

		addApply(function(success, error)
		{
			if (editorUi.fileNode != null && initialCompressed != compressedInput.checked)
			{
				window.setTimeout(function()
				{
					editorUi.fileNode.setAttribute('compressed',
						(compressedInput.checked) ? 'true' : 'false');

					if (file != null)
					{
						file.compressionChanged(compressedInput.checked);
						file.fileChanged();
					}

					success();
				}, 0);
			}
			else
			{
				success();
			}
		});
	}

	var initialLocked = (file != null) ? file.isLocked() : false;

	var lockedInput = editorUi.addCheckbox(settingsSection, mxResources.get('locked'),
		initialLocked, null, null, null, null, null, true);

	this.init = this.init || function()
	{
		lockedInput.focus();
	};

	addApply(function(success, error)
	{
		if (editorUi.fileNode != null && initialLocked != lockedInput.checked)
		{
			window.setTimeout(function()
			{
				if (file != null)
				{
					file.setLocked(lockedInput.checked);
				}

				success();
			}, 0);
		}
		else
		{
			success();
		}
	});

	if (file != null && file.isRealtimeOptional())
	{
		var collab = editorUi.drive.getCustomProperty(file.desc, 'collaboration');
		var initialCollab = collab != 'disabled';

		var collabInput = editorUi.addCheckbox(settingsSection, mxResources.get('realtimeCollaboration'),
			initialCollab, null, null, null, null, null, true);
		collabInput.checkRow.appendChild(editorUi.menus.createHelpLink(
			'https://www.drawio.com/docs/manual/collaboration/concurrent-editing/#disable-real-time-collaboration'));

		addApply(function(success, error)
		{
			if (collabInput.checked != initialCollab)
			{
				file.setRealtimeEnabled(collabInput.checked, success, error);
			}
			else
			{
				success();
			}
		});

		this.init = (this.init != null) ? this.init : function()
		{
			collabInput.focus();
		};
	}

	div.appendChild(settingsSection);

	// Info section: read-only fields
	var infoSection = document.createElement('div');
	infoSection.className = 'geDialogSection';
	var infoSectionUsed = false;

	if (file != null && editorUi.getServiceName() == 'draw.io' &&
		file.getSize() > 0 && urlParams['embed'] != '1')
	{
		var temp = editorUi.formatFileSize(file.getSize());

		var sizeInput = document.createElement('input');
		sizeInput.setAttribute('type', 'text');
		sizeInput.setAttribute('title', temp);
		sizeInput.setAttribute('value', temp);
		sizeInput.setAttribute('disabled', 'disabled');
		addFormRow(infoSection, mxResources.get('size'), sizeInput);
		infoSectionUsed = true;
	}

	if (file != null && file.fileObject != null &&
		file.fileObject.path != null)
	{
		var pathInput = document.createElement('input');
		pathInput.setAttribute('type', 'text');
		pathInput.setAttribute('title', file.fileObject.path);
		pathInput.setAttribute('value', file.fileObject.path);
		pathInput.setAttribute('disabled', 'disabled');
		addFormRow(infoSection, mxResources.get('pathFilename'), pathInput);
		infoSectionUsed = true;
	}

	if (publicLink != null)
	{
		var a = document.createElement('a');
		a.setAttribute('href', publicLink);
		a.setAttribute('title', publicLink);
		a.style.flex = '1';
		a.style.minWidth = '0';
		a.style.whiteSpace = 'nowrap';
		a.style.overflow = 'hidden';
		a.style.textOverflow = 'ellipsis';
		mxUtils.write(a, publicLink);

		mxEvent.addListener(a, 'click', function(evt)
		{
			editorUi.openLink(publicLink);
			mxEvent.consume(evt);
		});

		addFormRow(infoSection, mxResources.get('publicDiagramUrl'), a);
		infoSectionUsed = true;
	}

	if (infoSectionUsed)
	{
		div.appendChild(infoSection);
	}

	this.init = (this.init != null) ? this.init : function() { };

	// Manual button row matches CustomDialog spacing (34px top, 10px padding-bottom)
	div.style.paddingBottom = '10px';

	var btns = document.createElement('div');
	btns.style.marginTop = '34px';
	btns.style.textAlign = 'right';
	btns.style.whiteSpace = 'nowrap';

	var cancelBtn = mxUtils.button(mxResources.get('cancel'), function()
	{
		editorUi.hideDialog();
	});
	cancelBtn.className = 'geBtn';

	var genericBtn = mxUtils.button(mxResources.get('apply'), function()
	{
		if (editorUi.spinner.spin(document.body, mxResources.get('updatingDocument')))
		{
			apply(function()
			{
				editorUi.spinner.stop();
				editorUi.hideDialog();
			}, function(e)
			{
				editorUi.spinner.stop();
				editorUi.handleError(e, mxResources.get('error'));
			});
		}
	});
	genericBtn.className = 'geBtn gePrimaryBtn';

	var varsBtn = null;

	if (editorUi.fileNode != null)
	{
		varsBtn = mxUtils.button(mxResources.get('editData') + '...', function()
		{
			editorUi.hideDialog();
			var dlg = FilePropertiesDialog.createDataDialog(editorUi);
			editorUi.showDialog(dlg.container, 480, 420, true, false, null,
				false, null, new mxRectangle(0, 0, 440, 220));
			dlg.init();
		});

		varsBtn.className = 'geBtn';
	}

	if (editorUi.editor.cancelFirst)
	{
		btns.appendChild(cancelBtn);

		if (varsBtn != null)
		{
			btns.appendChild(varsBtn);
		}

		btns.appendChild(genericBtn);
	}
	else
	{
		if (varsBtn != null)
		{
			btns.appendChild(varsBtn);
		}

		btns.appendChild(genericBtn);
		btns.appendChild(cancelBtn);
	}

	div.appendChild(btns);

	// The parts of the dialog for layouts that rearrange them (the Form
	// template of Simple Modern, see SimpleForms.js)
	this.controls = {title: hd, settings: settingsSection, info: (infoSectionUsed) ? infoSection : null,
		size: sizeInput, path: pathInput, publicLink: a, buttons: btns, data: varsBtn};
	this.container = div;

	// The layout of Fusion in the Classic skin (PropertiesLayout.js)
	if (typeof editorUi.installPropertiesLayout === 'function')
	{
		editorUi.installPropertiesLayout(this);
	}
};

/**
 * Returns an Edit Data dialog for the data of the diagram (the vars of the
 * file node), which are written to the file when the dialog applies. The
 * dialog edits a cell of a temporary graph, so it does not change the model
 * of the page.
 */
FilePropertiesDialog.createDataDialog = function(editorUi)
{
	// Parses the vars of the file node
	var vars = {};

	try
	{
		var varsStr = editorUi.fileNode.getAttribute('vars');

		if (varsStr != null && varsStr.length > 0)
		{
			vars = JSON.parse(varsStr);
		}
	}
	catch (e) {}

	// A temporary XML node with the vars as attributes
	var doc = mxUtils.createXmlDocument();
	var obj = doc.createElement('object');
	obj.setAttribute('label', '');

	for (var key in vars)
	{
		obj.setAttribute(key, vars[key]);
	}

	// Uses a temporary graph so EditDataDialog operates on
	// its own model instead of overriding setValue on the
	// real graph model.
	var tempGraph = editorUi.createTemporaryGraph(
		editorUi.editor.graph.getStylesheet());
	var tempCell = new mxCell(obj);
	tempGraph.getModel().add(tempGraph.getDefaultParent(), tempCell);

	tempGraph.getModel().addListener(mxEvent.CHANGE, function(sender, evt)
	{
		var changes = evt.getProperty('edit').changes;

		for (var i = 0; i < changes.length; i++)
		{
			if (changes[i] instanceof mxValueChange &&
				changes[i].cell === tempCell)
			{
				var value = changes[i].value;
				var newVars = {};
				var attrs = value.attributes;

				for (var j = 0; j < attrs.length; j++)
				{
					if (attrs[j].nodeName != 'label')
					{
						newVars[attrs[j].nodeName] = attrs[j].nodeValue;
					}
				}

				var json = JSON.stringify(newVars);

				if (json == '{}')
				{
					editorUi.fileNode.removeAttribute('vars');
				}
				else
				{
					editorUi.fileNode.setAttribute('vars', json);
				}

				editorUi.updateFileVars();
				editorUi.editor.graph.refresh();

				var currentFile = editorUi.getCurrentFile();

				if (currentFile != null)
				{
					currentFile.fileChanged();
				}
			}
		}
	});

	return new EditDataDialog(editorUi, tempCell, tempGraph);
};

var ConnectionPointsDialog = function(editorUi, cell)
{
	var CP_SIZE = 6, CP_HLF_SIZE = 3;
	var div = document.createElement('div');
	div.style.userSelect = 'none';
	div.style.display = 'flex';
	div.style.flexDirection = 'column';
	div.style.height = '100%';
	var keyHandler = null;
	var resizeObserver = null;

	this.init = function()
	{
		var graphDiv = document.createElement('div');
		graphDiv.style.flex = '1';
		graphDiv.style.minHeight = '0';
		graphDiv.style.overflow = 'hidden';
		graphDiv.style.borderStyle = 'solid';
		graphDiv.style.borderWidth = '1px';
		graphDiv.style.boxSizing = 'border-box';
		mxEvent.disableContextMenu(graphDiv);
		div.appendChild(graphDiv);

		var editingGraph = new Graph(graphDiv);
		editingGraph.transparentBackground = false;
		editingGraph.autoExtend = false;
		editingGraph.autoScroll = false;
		editingGraph.setGridEnabled(false);
		editingGraph.setEnabled(true);
		editingGraph.setPanning(true);
		editingGraph.setConnectable(false);
		editingGraph.setTooltips(false);
		editingGraph.minFitScale = null;
		editingGraph.maxFitScale = null;
		editingGraph.centerZoom = true;
		editingGraph.maxFitScale = 2;

		function createCPoint(x, y, constObj)
		{
			var cPointStyle = 'shape=image;points=[];rotatable=0;resizable=0;connectable=0;editable=0;image=' +
				editorUi.convertDataUri(mxConstraintHandler.prototype.pointImage.src) + ';';
			var cPoint = new mxCell('', new mxGeometry(x, y, CP_SIZE, CP_SIZE), cPointStyle);
			cPoint.vertex = true;
			cPoint.cp = true;
			cPoint.constObj = constObj;

			return editingGraph.addCell(cPoint);
		};
	
		// Add cell and current connection points on it. The cell is shown
		// unrotated and unflipped because connection points are stored in the
		// unrotated and unflipped shape and points moved in a rotated or
		// flipped preview are saved in the wrong (eg. mirrored) place, so they
		// seem to revert after the dialog is reopened. For the same reason the
		// cell is shown without its direction (with width and height swapped
		// for north and south) as points are turned with the direction, unless
		// anchorPointDirection=0 where points are stored in the bounds turned
		// by 90 degrees for north and south (see mxGraph.getConnectionPoint)
		var geo = cell.geometry;
		var cellStyle = editorUi.editor.graph.getCurrentCellStyle(cell);
		var direction = mxUtils.getValue(cellStyle, mxConstants.STYLE_DIRECTION,
			mxConstants.DIRECTION_EAST);
		var vertical = direction == mxConstants.DIRECTION_NORTH ||
			direction == mxConstants.DIRECTION_SOUTH;
		var anchorDirection = mxUtils.getValue(cellStyle,
			mxConstants.STYLE_ANCHOR_POINT_DIRECTION, 1) == 1;
		var swap = vertical && anchorDirection;
		var mainCell = new mxCell(cell.value, new mxGeometry(0, 0,
			(swap) ? geo.height : geo.width, (swap) ? geo.width : geo.height),
			cell.style + ';rotation=0;flipH=0;flipV=0;stencilFlipH=0;stencilFlipV=0;' +
			((anchorDirection && direction != mxConstants.DIRECTION_EAST) ? 'direction=east;' : '') +
			'rotatable=0;resizable=0;connectable=0;editable=0;movable=0;opacity=50;');
		mainCell.vertex = true;
		editingGraph.addCell(mainCell);

		// Bounds that connection point fractions are relative to
		var frame = new mxRectangle(mainCell.geometry.x, mainCell.geometry.y,
			mainCell.geometry.width, mainCell.geometry.height);

		if (vertical && !anchorDirection)
		{
			frame.rotate90();
		}

		// Adding a point via double click
		editingGraph.dblClick = function(evt, cell)
		{
			if (cell != null && cell != mainCell)
			{
				editingGraph.setSelectionCell(cell);
			}
			else
			{
				var pt = mxUtils.convertPoint(editingGraph.container, mxEvent.getClientX(evt), mxEvent.getClientY(evt));
				mxEvent.consume(evt);
				var scale = editingGraph.view.scale;
				var tr = editingGraph.view.translate;

				// Snaps the center of the new point to the grid
				editingGraph.setSelectionCell(createCPoint(
					editingGraph.snap(pt.x / scale - tr.x) - CP_HLF_SIZE,
					editingGraph.snap(pt.y / scale - tr.y) - CP_HLF_SIZE));
			}
		}

		// Snaps the center of moved points to the grid and guides instead
		// of the top, left corner of their handle
		var graphHandlerGetStateBounds = editingGraph.graphHandler.getStateBounds;

		editingGraph.graphHandler.getStateBounds = function(cells)
		{
			var bounds = graphHandlerGetStateBounds.apply(this, arguments);
			var points = bounds != null && cells != null && cells.length > 0;

			for (var i = 0; points && i < cells.length; i++)
			{
				points = cells[i].cp == true;
			}

			if (points)
			{
				var d = CP_HLF_SIZE * editingGraph.view.scale;
				bounds = new mxRectangle(bounds.x + d, bounds.y + d,
					Math.max(0, bounds.width - 2 * d),
					Math.max(0, bounds.height - 2 * d));
			}

			return bounds;
		};

		keyHandler = new mxKeyHandler(editingGraph);
		
		function removeCPoints(evt)
		{
			var cells = editingGraph.getSelectionCells();
			editingGraph.deleteCells(cells);
		};

		keyHandler.bindKey(46, removeCPoints);
		keyHandler.bindKey(8, removeCPoints);

		// Force rubberband inside the cell
		editingGraph.getRubberband().isForceRubberbandEvent = function(event)
		{
			// Left click and not a click on a connection point
			return event.evt.button == 0 &&
				(event.getCell() == null ||
				event.getCell() == mainCell);
		};
		// Force panning inside the cell
		editingGraph.panningHandler.isForcePanningEvent = function(event)
		{
			return event.evt.button == 2;
		};

		var origIsCellSelectable = editingGraph.isCellSelectable;
		editingGraph.isCellSelectable = function(cell)
		{
			if (cell == mainCell)
			{
				return false;
			}
			else
			{
				return origIsCellSelectable.apply(this, arguments);
			}
		};

		// Disables hyperlinks
		editingGraph.getLinkForCell = function()
		{
			return null;
		};

		var state = editingGraph.view.getState(mainCell);

		// The cells of tables keep the points of the sides that the table
		// paints (see PartialRectangleShape.getConstraints), but the copy has
		// no table, so their points come from the cell in the diagram
		var editorGraph = editorUi.editor.graph;
		var editorState = (editorGraph.isTableCell(cell)) ?
			editorGraph.view.getState(cell) : null;
		var constraints = (editorState != null && editorState.shape != null) ?
			editorGraph.getAllConnectionConstraints(editorState) :
			editingGraph.getAllConnectionConstraints(state);

		for (var i = 0; constraints != null && i < constraints.length; i++)
		{
			var cp = editingGraph.getConnectionPoint(state, constraints[i]);
			createCPoint(cp.x - CP_HLF_SIZE, cp.y - CP_HLF_SIZE, constraints[i]);
		}

		var zoomInBtn = editorUi.createToolbarButton(Editor.zoomInImage,
			mxResources.get('zoomIn'), function()
		{
			editingGraph.zoomIn();
		});
	
		var zoomOutBtn = editorUi.createToolbarButton(Editor.zoomOutImage,
			mxResources.get('zoomOut'), function()
		{
			editingGraph.zoomOut();
		});
	
		var zoomFitBtn = editorUi.createToolbarButton(Editor.zoomFitImage,
			mxResources.get('fit'), function()
		{
			if (editingGraph.view.scale == 1)
			{
				editingGraph.maxFitScale = 8;
				editingGraph.fit(8);
			}
			else
			{
				editingGraph.zoomActual();
			}

			editingGraph.center();
		});

		var changeGridSize = function()
		{
			editorUi.prompt(mxResources.get('gridSize'), editingGraph.gridSize, function(newValue)
			{
				if (!isNaN(newValue) && newValue > 0)
				{
					editingGraph.setGridSize(newValue);
					editingGraph.setGridEnabled(true);
					editingGraph.refresh();
				}
			});
		};

		var gridBtn = editorUi.createToolbarButton(Editor.thinGridImage,
			mxResources.get('grid'), function(evt)
		{
			if (mxEvent.isShiftDown(evt))
			{
				changeGridSize();
			}
			else
			{
				editingGraph.setGridEnabled(!editingGraph.isGridEnabled());
				editingGraph.refresh();
			}
		});

		mxEvent.addListener(gridBtn, 'dblclick', changeGridSize);

		var deleteBtn = editorUi.createToolbarButton(Editor.trashImage,
			mxResources.get('delete'), removeCPoints);
		mxUtils.setOpacity(deleteBtn, 10); //Disabled
		
		var zoomBtns = document.createElement('div');
		zoomBtns.style.display = 'flex';
		zoomBtns.style.flexShrink = '0';
		zoomBtns.style.alignItems = 'center';
		zoomBtns.style.paddingTop = '6px';

		zoomBtns.appendChild(zoomInBtn);
		zoomBtns.appendChild(zoomOutBtn);
		zoomBtns.appendChild(zoomFitBtn);
		zoomBtns.appendChild(gridBtn);
		zoomBtns.appendChild(deleteBtn);

		div.appendChild(zoomBtns);

		var pCount = document.createElement('input');
		pCount.setAttribute('type', 'number');
		pCount.setAttribute('min', '1');
		pCount.setAttribute('value', '1');
		pCount.style.width = '45px';
		pCount.style.position = 'relative';
		pCount.style.margin = '0 4px 0 4px';

		var sideSelect = document.createElement('select');
		sideSelect.style.position = 'relative';
		var sides = ['left', 'right', 'top', 'bottom'];

		for (var i = 0; i < sides.length; i++)
		{
			var side = sides[i];
			var option = document.createElement('option');
			mxUtils.write(option, mxResources.get(side));
			option.value = side;
			sideSelect.appendChild(option);
		}

		var addBtn = mxUtils.button(mxResources.get('add'), function()
		{
			var count = parseInt(pCount.value);
			count = isNaN(count)? 1 : (count < 1? 1 : (count > 100? 100 : count));
			pCount.value = count;
			var side = sideSelect.value;
			var horizontal = side == 'top' || side == 'bottom';

			// New points go into the gaps between the existing points on the
			// edge - an even spread lands exactly on the default constraints
			// of most shapes where identical points are invisible and then
			// removed as duplicates on apply
			var fractions = [0, 1];

			for (var id in editingGraph.model.cells)
			{
				var cp = editingGraph.model.cells[id];

				if (!cp.cp) continue;

				var constraint = getConstraintFromCPoint(cp);

				if ((side == 'left' && constraint.x == 0) ||
					(side == 'right' && constraint.x == 1) ||
					(side == 'top' && constraint.y == 0) ||
					(side == 'bottom' && constraint.y == 1))
				{
					// Style points can carry non-numeric or out of range
					// values so invalid fractions are ignored
					var f = parseFloat(horizontal? constraint.x : constraint.y);

					if (isFinite(f) && f > 0 && f < 1)
					{
						fractions.push(f);
					}
				}
			}

			fractions.sort(function(a, b)
			{
				return a - b;
			});

			var gaps = [];

			for (var i = 1; i < fractions.length; i++)
			{
				if (fractions[i] > fractions[i - 1])
				{
					gaps.push({start: fractions[i - 1],
						len: fractions[i] - fractions[i - 1], count: 0});
				}
			}

			for (var i = 0; i < count; i++)
			{
				var best = gaps[0];

				for (var j = 1; j < gaps.length; j++)
				{
					if (gaps[j].len / (gaps[j].count + 1) >
						best.len / (best.count + 1))
					{
						best = gaps[j];
					}
				}

				best.count++;
			}

			var cells = [];

			for (var i = 0; i < gaps.length; i++)
			{
				for (var j = 1; j <= gaps[i].count; j++)
				{
					var f = parseFloat((gaps[i].start +
						j * gaps[i].len / (gaps[i].count + 1)).toFixed(6));
					var fx = horizontal? f : (side == 'left'? 0 : 1);
					var fy = horizontal? (side == 'top'? 0 : 1) : f;

					cells.push(createCPoint(frame.x + fx * frame.width - CP_HLF_SIZE,
						frame.y + fy * frame.height - CP_HLF_SIZE,
						new mxConnectionConstraint(new mxPoint(fx, fy), false)));
				}
			}

			editingGraph.setSelectionCells(cells);
		});

		addBtn.className = 'geBtn';
		addBtn.style.marginLeft = 'auto';
		zoomBtns.appendChild(addBtn);
		zoomBtns.appendChild(pCount);
		zoomBtns.appendChild(sideSelect);
		
		//Point properties
		var pointPropsDiv = document.createElement('div');
		pointPropsDiv.style.flexShrink = '0';
		pointPropsDiv.style.margin = '4px 0px 8px 0px';
		pointPropsDiv.style.whiteSpace = 'nowrap';
		pointPropsDiv.style.height = '24px';
		var xSpan = document.createElement('span');
		mxUtils.write(xSpan, mxResources.get('dx'));
		pointPropsDiv.appendChild(xSpan);
		var xInput = document.createElement('input');
		xInput.setAttribute('type', 'number');
		xInput.setAttribute('min', '0');
		xInput.setAttribute('max', '100');
		xInput.setAttribute('step', 'any');
		xInput.style.width = '45px';
		xInput.style.margin = '0 4px 0 4px';
		pointPropsDiv.appendChild(xInput);
		mxUtils.write(pointPropsDiv, '%');

		var dxInput = document.createElement('input');
		dxInput.setAttribute('type', 'number');
		dxInput.style.width = '45px';
		dxInput.style.margin = '0 4px 0 4px';
		pointPropsDiv.appendChild(dxInput);
		mxUtils.write(pointPropsDiv, 'pt');

		var ySpan = document.createElement('span');
		mxUtils.write(ySpan, mxResources.get('dy'));
		ySpan.style.marginLeft = '12px';
		pointPropsDiv.appendChild(ySpan);
		var yInput = document.createElement('input');
		yInput.setAttribute('type', 'number');
		yInput.setAttribute('min', '0');
		yInput.setAttribute('max', '100');
		yInput.setAttribute('step', 'any');
		yInput.style.width = '45px';
		yInput.style.margin = '0 4px 0 4px';
		pointPropsDiv.appendChild(yInput);
		mxUtils.write(pointPropsDiv, '%');

		var dyInput = document.createElement('input');
		dyInput.setAttribute('type', 'number');
		dyInput.style.width = '45px';
		dyInput.style.margin = '0 4px 0 4px';
		pointPropsDiv.appendChild(dyInput);
		mxUtils.write(pointPropsDiv, 'pt');
		div.appendChild(pointPropsDiv);

		function applyPointProp()
		{
			var x = parseFloat(xInput.value) || 0;
			x = x < 0? 0 : (x > 100? 100 : x);
			xInput.value = x;

			var y = parseFloat(yInput.value) || 0;
			y = y < 0? 0 : (y > 100? 100 : y);
			yInput.value = y;

			var dx = parseInt(dxInput.value) || 0;
			var dy = parseInt(dyInput.value) || 0;
			var cell = editingGraph.getSelectionCell();

			// Points on the shape outline keep following it when their
			// numbers are edited, dragged points have become fixed points
			var perimeter = (cell != null && cell.constObj != null) ?
				cell.constObj.perimeter : false;
			var constObj = new mxConnectionConstraint(new mxPoint(parseFloat((x / 100).toFixed(6)),
				parseFloat((y / 100).toFixed(6))), perimeter, null, dx, dy);
			var cp = editingGraph.getConnectionPoint(state, constObj);

			if (cell != null)
			{
				cell.constObj = constObj;
				var geo = cell.geometry.clone();
				var scale = editingGraph.view.scale;
				var tr = editingGraph.view.translate;
				geo.x = (cp.x - CP_HLF_SIZE * scale) / scale - tr.x;
				geo.y = (cp.y - CP_HLF_SIZE * scale) / scale - tr.y;
				editingGraph.model.setGeometry(cell, geo);
			}
		};

		function getConstraintFromCPoint(cp)
		{
			if (cp.constObj)
			{
				// The perimeter flag must survive the round trip or default
				// points that are projected onto the outline, eg. the sloped
				// sides of a trapezoid, end up on the bounding box after an
				// apply without any changes [jgraph/drawio#4821]
				return {x: cp.constObj.point.x, y: cp.constObj.point.y,
					perimeter: cp.constObj.perimeter, dx: cp.constObj.dx, dy: cp.constObj.dy};
			}

			// Two decimal places (mxUtils.format) are not enough precision as
			// points drift off the grid on shapes larger than 100pt
			var dx = 0, dy = 0;
			var x = parseFloat(((cp.geometry.x + CP_HLF_SIZE - frame.x) / frame.width).toFixed(6));
			var y = parseFloat(((cp.geometry.y + CP_HLF_SIZE - frame.y) / frame.height).toFixed(6));

			if (x < 0)
			{
				dx = x * frame.width;
				x = 0;
			}
			else if (x > 1)
			{
				dx = (x - 1) * frame.width;
				x = 1;
			}

			if (y < 0)
			{
				dy = y * frame.height;
				y = 0;
			}
			else if (y > 1)
			{
				dy = (y - 1) * frame.height;
				y = 1;
			}

			return {x: x, y: y, perimeter: false, dx: Math.round(dx), dy: Math.round(dy)};
		};

		function fillCPointProp(evt)
		{
			if (editingGraph.getSelectionCount() == 1)
			{
				var cell = editingGraph.getSelectionCell();

				// On move events, exact constraint is lost
				if (evt)
				{
					cell.constObj = null;
				}
				
				var constraint = getConstraintFromCPoint(cell);
				xInput.value = parseFloat((constraint.x * 100).toFixed(4));
				yInput.value = parseFloat((constraint.y * 100).toFixed(4));
				dxInput.value = constraint.dx;
				dyInput.value = constraint.dy;
				pointPropsDiv.style.visibility = '';
			}
			else
			{
				pointPropsDiv.style.visibility = 'hidden';
			}
		};

		fillCPointProp();

		editingGraph.getSelectionModel().addListener(mxEvent.CHANGE, function()
		{
			if (editingGraph.getSelectionCount() > 0)
			{
				mxUtils.setOpacity(deleteBtn, 60); //Enabled
			}
			else
			{
				mxUtils.setOpacity(deleteBtn, 10); //Disabled
			}

			fillCPointProp();
		}); 
		editingGraph.addListener(mxEvent.CELLS_MOVED, function(sender, evt)
		{
			// Moved points lose their exact constraints, also if several
			// points are moved at once
			var cells = evt.getProperty('cells');

			for (var i = 0; cells != null && i < cells.length; i++)
			{
				cells[i].constObj = null;
			}

			fillCPointProp(evt);
		});

		mxEvent.addListener(xInput, 'change', applyPointProp);
		mxEvent.addListener(yInput, 'change', applyPointProp);
		mxEvent.addListener(dxInput, 'change', applyPointProp);
		mxEvent.addListener(dyInput, 'change', applyPointProp);

		// Groups and other non-connectable cells never show their own
		// connection points in the editor so edits are a silent no-op
		// unless the cell is also made connectable [jgraph/drawio#5733]
		var initialConnectable = editorUi.editor.graph.isCellConnectable(cell);
		var connectableCb = document.createElement('input');
		connectableCb.setAttribute('type', 'checkbox');
		connectableCb.style.verticalAlign = 'middle';
		connectableCb.style.marginRight = '6px';
		connectableCb.checked = initialConnectable;

		function applyConnectable()
		{
			if (connectableCb.checked != initialConnectable)
			{
				editorUi.editor.graph.setCellStyles('connectable',
					(connectableCb.checked) ? '1' : '0', [cell]);
			}
		};

		var cancelBtn = mxUtils.button(mxResources.get('cancel'), function()
		{
			destroy();
			editorUi.hideDialog();
		});

		cancelBtn.className = 'geBtn';

		var applyBtn = mxUtils.button(mxResources.get('apply'), function()
		{
			var cells = editingGraph.model.cells, points = [], constraints = [];

			for (var id in cells)
			{
				var cp = cells[id];

				if (!cp.cp) continue;

				constraints.push(getConstraintFromCPoint(cp));
			}

			// Returns the location of a point on the shape in the editor
			function isSameLocation(a, b)
			{
				var p1 = editingGraph.getConnectionPoint(state, new mxConnectionConstraint(
					new mxPoint(a.x, a.y), a.perimeter, null, a.dx, a.dy));
				var p2 = editingGraph.getConnectionPoint(state, new mxConnectionConstraint(
					new mxPoint(b.x, b.y), b.perimeter, null, b.dx, b.dy));

				return p1.x == p2.x && p1.y == p2.y;
			};

			// Sorts by x, y, dx, dy and perimeter so identical points are
			// adjacent with the perimeter point first
			// (style points can have missing or other values than numbers)
			constraints.sort(function(a, b)
			{
				return mxUtils.compareNumbers(a.x, b.x) || mxUtils.compareNumbers(a.y, b.y) ||
					mxUtils.compareNumbers(a.dx, b.dx) || mxUtils.compareNumbers(a.dy, b.dy) ||
					((b.perimeter ? 1 : 0) - (a.perimeter ? 1 : 0));
			});

			for (var i = 0; i < constraints.length; i++)
			{
				var c = constraints[i];

				// Skips identical points - equal coordinates with a different
				// perimeter flag are only identical where the outline is the
				// bounding box, so the point that follows the outline is kept
				if (i > 0 && c.x == constraints[i - 1].x && c.y == constraints[i - 1].y &&
					c.dx == constraints[i - 1].dx && c.dy == constraints[i - 1].dy &&
					(c.perimeter == constraints[i - 1].perimeter ||
					isSameLocation(c, constraints[i - 1])))
				{
					continue;
				}

				points.push('[' + c.x + ',' + c.y + ',' + ((c.perimeter) ? '1' : '0') +
					',' + c.dx + ',' + c.dy + ']');
			}

			// Reports the new points like an arrange action (see
			// Graph.beginArrange), eg. for snapToPoint auto-routing
			var editorGraph = editorUi.editor.graph;
			var arrange = editorGraph.beginArrange();
			try
			{
				editorGraph.setCellStyles('points', '[' + points.join(',') + ']', [cell]);
				applyConnectable();
			}
			finally
			{
				editorGraph.endArrange(arrange);
			}

			destroy();
			editorUi.hideDialog();
		});

		applyBtn.className = 'geBtn gePrimaryBtn';

		var resetBtn = mxUtils.button(mxResources.get('reset'), function()
		{
			var editorGraph = editorUi.editor.graph;
			var arrange = editorGraph.beginArrange();
			try
			{
				editorGraph.setCellStyles('points', null, [cell]);
				applyConnectable();
			}
			finally
			{
				editorGraph.endArrange(arrange);
			}

			destroy();
			editorUi.hideDialog();
		});
		
		resetBtn.className = 'geBtn';
		
		var buttons = document.createElement('div');
		buttons.style.flexShrink = '0';
		buttons.style.marginTop = '10px';
		buttons.style.textAlign = 'right';

		if (!editorUi.isOffline())
		{
			buttons.appendChild(editorUi.createHelpIcon(
				'https://www.drawio.com/doc/faq/shape-connection-points-customise'));
		}

		var connectableLabel = document.createElement('label');
		connectableLabel.style.cssFloat = 'left';
		connectableLabel.style.marginTop = '8px';
		connectableLabel.appendChild(connectableCb);
		mxUtils.write(connectableLabel, mxResources.get('connectable', null, 'Connectable'));
		buttons.appendChild(connectableLabel);

		if (editorUi.editor.cancelFirst)
		{
			buttons.appendChild(cancelBtn);
		}
		
		buttons.appendChild(resetBtn);
		buttons.appendChild(applyBtn);

		if (!editorUi.editor.cancelFirst)
		{
			buttons.appendChild(cancelBtn);
		}

		div.appendChild(buttons);

		// The controls of the dialog (see SimplePreview.js)
		this.controls = {graph: editingGraph, graphDiv: graphDiv, zoomBtns: zoomBtns,
			zoomInBtn: zoomInBtn, zoomOutBtn: zoomOutBtn, zoomFitBtn: zoomFitBtn,
			gridBtn: gridBtn, deleteBtn: deleteBtn, addBtn: addBtn, pCount: pCount,
			sideSelect: sideSelect, pointPropsDiv: pointPropsDiv, xInput: xInput,
			dxInput: dxInput, yInput: yInput, dyInput: dyInput, connectableCb: connectableCb,
			connectableLabel: connectableLabel, buttons: buttons, cancelBtn: cancelBtn,
			resetBtn: resetBtn, applyBtn: applyBtn, getConstraint: getConstraintFromCPoint};

		editingGraph.fit(8);
		editingGraph.center();
	};

	function destroy()
	{
		if (keyHandler != null)
		{
			keyHandler.destroy();
		}
	};

	this.destroy = destroy;

	this.container = div;

	// The layout of Fusion in the Classic skin where it is on (FormTemplate.js,
	// laid out in init, which builds the content)
	if (typeof editorUi.installFormTemplate === 'function')
	{
		editorUi.installFormTemplate('connectionPoints', this, [cell]);
	}
};

/**
 * Constructs a new polygon editing dialog for mxgraph.basic.polygon shapes.
 */
var PolygonDialog = function(editorUi, cell, insertFn)
{
	var graph = editorUi.editor.graph;
	var CANVAS_SIZE = 400;
	var VERTEX_RADIUS = 5;
	var SNAP_SIZE = 20;

	var points = [];
	var selectedIndex = -1;
	var closePath = true;
	var snapToGrid = true;
	var undoStack = [];
	var redoStack = [];
	var dragIndex = -1;
	var dragType = null;
	var isDragging = false;
	var dragStarted = false;

	var viewX = 0, viewY = 0;
	var viewW = CANVAS_SIZE, viewH = CANVAS_SIZE;
	var zoom = 1;
	var isPanning = false;
	var panStartX = 0, panStartY = 0;
	var panStartViewX = 0, panStartViewY = 0;
	var spacePressed = false;
	var MIN_ZOOM = 0.05;
	var MAX_ZOOM = 5;

	var listDragSource = null;

	// Load current polygon data from cell style
	var state = graph.view.getState(cell);

	if (state != null)
	{
		try
		{
			var coords = JSON.parse(mxUtils.getValue(state.style, 'polyCoords', '[]'));
			var curves = JSON.parse(mxUtils.getValue(state.style, 'polyCurves', '[]'));
			var polyline = mxUtils.getValue(state.style, 'polyline', 0);
			closePath = !(polyline == 1 || polyline === true ||
				polyline === 'true' || polyline === '1');

			for (var i = 0; i < coords.length; i++)
			{
				var pt = {x: Math.round(coords[i][0] * CANVAS_SIZE),
					y: Math.round(coords[i][1] * CANVAS_SIZE), type: 'L'};

				if (i > 0 && curves.length > i - 1 && curves[i - 1] != null &&
					curves[i - 1].length >= 3 && curves[i - 1][0] === 'Q')
				{
					pt.type = 'Q';
					pt.cx = Math.round(curves[i - 1][1] * CANVAS_SIZE);
					pt.cy = Math.round(curves[i - 1][2] * CANVAS_SIZE);
				}

				points.push(pt);
			}

			// Check closing segment curve
			if (closePath && coords.length > 2 && curves.length >= coords.length &&
				curves[coords.length - 1] != null && curves[coords.length - 1].length >= 3 &&
				curves[coords.length - 1][0] === 'Q')
			{
				points[0].type = 'Q';
				points[0].cx = Math.round(curves[coords.length - 1][1] * CANVAS_SIZE);
				points[0].cy = Math.round(curves[coords.length - 1][2] * CANVAS_SIZE);
			}
		}
		catch (e)
		{
			// ignore
		}
	}

	var div = document.createElement('div');
	div.style.userSelect = 'none';
	div.setAttribute('tabindex', '0');
	div.style.outline = 'none';
	div.style.position = 'absolute';
	div.style.left = '30px';
	div.style.right = '30px';
	div.style.top = '30px';
	div.style.bottom = '30px';

	// Main content area - flex layout
	var contentDiv = document.createElement('div');
	contentDiv.style.display = 'flex';
	contentDiv.style.gap = '10px';
	contentDiv.style.position = 'absolute';
	contentDiv.style.left = '0px';
	contentDiv.style.right = '0px';
	contentDiv.style.top = '0px';
	contentDiv.style.bottom = '40px';
	div.appendChild(contentDiv);

	// Left: SVG canvas
	var svgContainer = document.createElement('div');
	svgContainer.style.border = '1px solid';
	svgContainer.style.borderColor = 'inherit';
	svgContainer.style.borderRadius = '4px';
	svgContainer.style.flexGrow = '1';
	svgContainer.style.flexShrink = '1';
	svgContainer.style.minWidth = '200px';
	svgContainer.style.position = 'relative';
	svgContainer.style.overflow = 'hidden';
	contentDiv.appendChild(svgContainer);

	var svgNS = 'http://www.w3.org/2000/svg';
	var svg = document.createElementNS(svgNS, 'svg');
	svg.setAttribute('width', '100%');
	svg.setAttribute('height', '100%');
	svg.setAttribute('viewBox', '0 0 ' + CANVAS_SIZE + ' ' + CANVAS_SIZE);
	svg.style.display = 'block';
	svg.style.cursor = 'crosshair';

	// Grid pattern
	var defs = document.createElementNS(svgNS, 'defs');
	var pattern = document.createElementNS(svgNS, 'pattern');
	var gridPatternId = 'polygonGrid_' + Date.now();
	pattern.setAttribute('id', gridPatternId);
	pattern.setAttribute('width', SNAP_SIZE);
	pattern.setAttribute('height', SNAP_SIZE);
	pattern.setAttribute('patternUnits', 'userSpaceOnUse');

	var gridPath = document.createElementNS(svgNS, 'path');
	gridPath.setAttribute('d', 'M ' + SNAP_SIZE + ' 0 L 0 0 0 ' + SNAP_SIZE);
	gridPath.setAttribute('fill', 'none');
	gridPath.setAttribute('stroke-width', '0.5');
	// CSS property since presentation attributes do not support var()
	gridPath.style.stroke = 'light-dark(var(--border-color), var(--dark-strong-border-color))';
	pattern.appendChild(gridPath);
	defs.appendChild(pattern);
	svg.appendChild(defs);

	var gridRect = document.createElementNS(svgNS, 'rect');
	gridRect.setAttribute('x', '-5000');
	gridRect.setAttribute('y', '-5000');
	gridRect.setAttribute('width', '10000');
	gridRect.setAttribute('height', '10000');
	gridRect.setAttribute('fill', 'url(#' + gridPatternId + ')');
	svg.appendChild(gridRect);

	// Polygon path element
	var polyPath = document.createElementNS(svgNS, 'path');
	polyPath.setAttribute('fill', 'rgba(66, 133, 244, 0.1)');
	polyPath.setAttribute('stroke', '#4285f4');
	polyPath.setAttribute('stroke-width', '2');
	svg.appendChild(polyPath);

	// Group for control point guide lines
	var controlGuideGroup = document.createElementNS(svgNS, 'g');
	svg.appendChild(controlGuideGroup);

	// Group for vertex circles
	var vertexGroup = document.createElementNS(svgNS, 'g');
	svg.appendChild(vertexGroup);

	// Group for control point handles
	var controlPointGroup = document.createElementNS(svgNS, 'g');
	svg.appendChild(controlPointGroup);

	svgContainer.appendChild(svg);

	// Scrollbar constants
	var SCROLLBAR_SIZE = 12;
	var SCROLL_MIN = -CANVAS_SIZE;
	var SCROLL_MAX = 2 * CANVAS_SIZE;
	var SCROLL_RANGE = SCROLL_MAX - SCROLL_MIN;

	// Horizontal scrollbar
	var hScrollbar = document.createElement('div');
	hScrollbar.style.position = 'absolute';
	hScrollbar.style.bottom = '0px';
	hScrollbar.style.left = '0px';
	hScrollbar.style.right = SCROLLBAR_SIZE + 'px';
	hScrollbar.style.height = SCROLLBAR_SIZE + 'px';
	hScrollbar.style.backgroundColor = 'rgba(128,128,128,0.08)';

	var hThumb = document.createElement('div');
	hThumb.style.position = 'absolute';
	hThumb.style.top = '2px';
	hThumb.style.height = (SCROLLBAR_SIZE - 4) + 'px';
	hThumb.style.borderRadius = '4px';
	hThumb.style.backgroundColor = 'rgba(128,128,128,0.35)';
	hThumb.style.cursor = 'pointer';
	hThumb.style.minWidth = '20px';
	hScrollbar.appendChild(hThumb);
	svgContainer.appendChild(hScrollbar);

	// Vertical scrollbar
	var vScrollbar = document.createElement('div');
	vScrollbar.style.position = 'absolute';
	vScrollbar.style.top = '0px';
	vScrollbar.style.right = '0px';
	vScrollbar.style.bottom = SCROLLBAR_SIZE + 'px';
	vScrollbar.style.width = SCROLLBAR_SIZE + 'px';
	vScrollbar.style.backgroundColor = 'rgba(128,128,128,0.08)';

	var vThumb = document.createElement('div');
	vThumb.style.position = 'absolute';
	vThumb.style.left = '2px';
	vThumb.style.width = (SCROLLBAR_SIZE - 4) + 'px';
	vThumb.style.borderRadius = '4px';
	vThumb.style.backgroundColor = 'rgba(128,128,128,0.35)';
	vThumb.style.cursor = 'pointer';
	vThumb.style.minHeight = '20px';
	vScrollbar.appendChild(vThumb);
	svgContainer.appendChild(vScrollbar);

	function zoomTo(newZoom)
	{
		var rect = svg.getBoundingClientRect();

		if (rect.width > 0 && rect.height > 0)
		{
			var cx = viewX + viewW / 2;
			var cy = viewY + viewH / 2;
			zoom = Math.max(MIN_ZOOM, Math.min(MAX_ZOOM, newZoom));
			viewW = rect.width * zoom;
			viewH = rect.height * zoom;
			viewX = cx - viewW / 2;
			viewY = cy - viewH / 2;
			updateViewBox();
		}
	};

	// Scrollbar state
	var hScrollDragging = false;
	var vScrollDragging = false;
	var scrollDragStart = 0;
	var scrollDragStartView = 0;

	function updateScrollbars()
	{
		var containerRect = svgContainer.getBoundingClientRect();

		if (containerRect.width <= 0 || containerRect.height <= 0)
		{
			return;
		}

		// Horizontal
		var trackW = containerRect.width - SCROLLBAR_SIZE;
		var thumbRatio = Math.min(1, viewW / SCROLL_RANGE);
		var thumbW = Math.max(20, trackW * thumbRatio);
		var maxScroll = SCROLL_RANGE - viewW;
		var scrollFrac = maxScroll > 0 ? (viewX - SCROLL_MIN) / maxScroll : 0.5;
		scrollFrac = Math.max(0, Math.min(1, scrollFrac));
		hThumb.style.width = thumbW + 'px';
		hThumb.style.left = (scrollFrac * (trackW - thumbW)) + 'px';

		// Vertical
		var trackH = containerRect.height - SCROLLBAR_SIZE;
		var thumbRatioV = Math.min(1, viewH / SCROLL_RANGE);
		var thumbH = Math.max(20, trackH * thumbRatioV);
		var maxScrollV = SCROLL_RANGE - viewH;
		var scrollFracV = maxScrollV > 0 ? (viewY - SCROLL_MIN) / maxScrollV : 0.5;
		scrollFracV = Math.max(0, Math.min(1, scrollFracV));
		vThumb.style.height = thumbH + 'px';
		vThumb.style.top = (scrollFracV * (trackH - thumbH)) + 'px';
	};

	// Scrollbar thumb drag handlers
	mxEvent.addListener(hThumb, 'mousedown', function(evt)
	{
		hScrollDragging = true;
		scrollDragStart = evt.clientX;
		scrollDragStartView = viewX;
		evt.preventDefault();
		evt.stopPropagation();
	});

	mxEvent.addListener(vThumb, 'mousedown', function(evt)
	{
		vScrollDragging = true;
		scrollDragStart = evt.clientY;
		scrollDragStartView = viewY;
		evt.preventDefault();
		evt.stopPropagation();
	});

	// Scrollbar track click handlers
	mxEvent.addListener(hScrollbar, 'mousedown', function(evt)
	{
		if (evt.target === hScrollbar)
		{
			var trackW = hScrollbar.getBoundingClientRect().width;
			var clickX = evt.clientX - hScrollbar.getBoundingClientRect().left;
			var maxScroll = SCROLL_RANGE - viewW;

			if (maxScroll > 0)
			{
				viewX = SCROLL_MIN + (clickX / trackW) * maxScroll;
				updateViewBox();
			}

			evt.preventDefault();
			evt.stopPropagation();
		}
	});

	mxEvent.addListener(vScrollbar, 'mousedown', function(evt)
	{
		if (evt.target === vScrollbar)
		{
			var trackH = vScrollbar.getBoundingClientRect().height;
			var clickY = evt.clientY - vScrollbar.getBoundingClientRect().top;
			var maxScroll = SCROLL_RANGE - viewH;

			if (maxScroll > 0)
			{
				viewY = SCROLL_MIN + (clickY / trackH) * maxScroll;
				updateViewBox();
			}

			evt.preventDefault();
			evt.stopPropagation();
		}
	});

	var scrollMoveHandler = function(evt)
	{
		if (hScrollDragging)
		{
			var trackW = svgContainer.getBoundingClientRect().width - SCROLLBAR_SIZE;
			var thumbW = parseFloat(hThumb.style.width) || 20;
			var maxScroll = SCROLL_RANGE - viewW;

			if (trackW > thumbW && maxScroll > 0)
			{
				var dx = evt.clientX - scrollDragStart;
				viewX = scrollDragStartView + (dx / (trackW - thumbW)) * maxScroll;
				updateViewBox();
			}

			evt.preventDefault();
		}

		if (vScrollDragging)
		{
			var trackH = svgContainer.getBoundingClientRect().height - SCROLLBAR_SIZE;
			var thumbH = parseFloat(vThumb.style.height) || 20;
			var maxScroll = SCROLL_RANGE - viewH;

			if (trackH > thumbH && maxScroll > 0)
			{
				var dy = evt.clientY - scrollDragStart;
				viewY = scrollDragStartView + (dy / (trackH - thumbH)) * maxScroll;
				updateViewBox();
			}

			evt.preventDefault();
		}
	};

	var scrollUpHandler = function(evt)
	{
		hScrollDragging = false;
		vScrollDragging = false;
	};

	mxEvent.addListener(document, 'mousemove', scrollMoveHandler);
	mxEvent.addListener(document, 'mouseup', scrollUpHandler);

	function updateViewBox()
	{
		svg.setAttribute('viewBox', viewX + ' ' + viewY + ' ' + viewW + ' ' + viewH);
		updateScrollbars();
	};

	function syncViewBoxToContainer()
	{
		var rect = svg.getBoundingClientRect();

		if (rect.width > 0 && rect.height > 0)
		{
			var cx = viewX + viewW / 2;
			var cy = viewY + viewH / 2;
			viewW = rect.width * zoom;
			viewH = rect.height * zoom;
			viewX = cx - viewW / 2;
			viewY = cy - viewH / 2;
			updateViewBox();
		}
	};

	if (typeof ResizeObserver !== 'undefined')
	{
		new ResizeObserver(function() { syncViewBoxToContainer(); }).observe(svgContainer);
	}

	// Right: Point list panel
	var listPanel = document.createElement('div');
	listPanel.style.width = '200px';
	listPanel.style.flexShrink = '0';
	listPanel.style.overflowY = 'auto';
	listPanel.style.border = '1px solid';
	listPanel.style.borderColor = 'inherit';
	listPanel.style.borderRadius = '4px';
	listPanel.style.padding = '4px';
	contentDiv.appendChild(listPanel);

	function snapValue(val, ignoreGrid)
	{
		if (snapToGrid && !ignoreGrid)
		{
			return Math.round(val / SNAP_SIZE) * SNAP_SIZE;
		}

		return Math.round(val);
	};

	function getSvgPoint(evt)
	{
		var rect = svg.getBoundingClientRect();
		var clientX = evt.touches != null ? evt.touches[0].clientX : evt.clientX;
		var clientY = evt.touches != null ? evt.touches[0].clientY : evt.clientY;
		var x = viewX + ((clientX - rect.left) / rect.width) * viewW;
		var y = viewY + ((clientY - rect.top) / rect.height) * viewH;
		// Holding Alt (Option) temporarily ignores the grid, as on the main canvas
		var ignoreGrid = mxEvent.isAltDown(evt);

		return {x: snapValue(x, ignoreGrid), y: snapValue(y, ignoreGrid)};
	};

	function getDefaultControlPoint(prevPt, pt)
	{
		var midX = (prevPt.x + pt.x) / 2;
		var midY = (prevPt.y + pt.y) / 2;
		var dx = pt.x - prevPt.x;
		var dy = pt.y - prevPt.y;
		var len = Math.sqrt(dx * dx + dy * dy);

		if (len === 0)
		{
			return {x: midX, y: midY};
		}

		var px = -dy / len;
		var py = dx / len;
		var offset = len * 0.25;

		return {x: Math.round(midX + px * offset), y: Math.round(midY + py * offset)};
	};

	function hitTestPoint(evt)
	{
		var rect = svg.getBoundingClientRect();
		var clientX = evt.touches != null ? evt.touches[0].clientX : evt.clientX;
		var clientY = evt.touches != null ? evt.touches[0].clientY : evt.clientY;
		var rawX = viewX + ((clientX - rect.left) / rect.width) * viewW;
		var rawY = viewY + ((clientY - rect.top) / rect.height) * viewH;
		var hitRadius = (VERTEX_RADIUS + 4) * (viewW / CANVAS_SIZE);

		// Check closing segment control point
		if (closePath && points.length > 2 && points[0].type === 'Q')
		{
			var dx = points[0].cx - rawX;
			var dy = points[0].cy - rawY;

			if (Math.sqrt(dx * dx + dy * dy) <= hitRadius)
			{
				return {type: 'control', index: 0};
			}
		}

		// Check control points first (they render on top)
		for (var i = 1; i < points.length; i++)
		{
			if (points[i].type === 'Q')
			{
				var dx = points[i].cx - rawX;
				var dy = points[i].cy - rawY;

				if (Math.sqrt(dx * dx + dy * dy) <= hitRadius)
				{
					return {type: 'control', index: i};
				}
			}
		}

		for (var i = 0; i < points.length; i++)
		{
			var dx = points[i].x - rawX;
			var dy = points[i].y - rawY;

			if (Math.sqrt(dx * dx + dy * dy) <= hitRadius)
			{
				return {type: 'vertex', index: i};
			}
		}

		return null;
	};

	function pushUndo()
	{
		undoStack.push(JSON.stringify(points));
		redoStack = [];
		updateUndoButtons();
	};

	function undo()
	{
		if (undoStack.length > 0)
		{
			redoStack.push(JSON.stringify(points));
			points = JSON.parse(undoStack.pop());
			selectedIndex = Math.min(selectedIndex, points.length - 1);
			renderPolygon();
			updateUndoButtons();
		}
	};

	function redo()
	{
		if (redoStack.length > 0)
		{
			undoStack.push(JSON.stringify(points));
			points = JSON.parse(redoStack.pop());
			selectedIndex = Math.min(selectedIndex, points.length - 1);
			renderPolygon();
			updateUndoButtons();
		}
	};

	function updateUndoButtons()
	{
		if (undoBtn != null)
		{
			undoBtn.style.opacity = undoStack.length > 0 ? '1' : '0.3';
			undoBtn.style.pointerEvents = undoStack.length > 0 ? '' : 'none';
		}

		if (redoBtn != null)
		{
			redoBtn.style.opacity = redoStack.length > 0 ? '1' : '0.3';
			redoBtn.style.pointerEvents = redoStack.length > 0 ? '' : 'none';
		}
	};

	function renderPolygon()
	{
		// Update SVG path
		var d = '';

		for (var i = 0; i < points.length; i++)
		{
			if (i === 0)
			{
				d += 'M' + points[i].x + ' ' + points[i].y;
			}
			else if (points[i].type === 'Q')
			{
				d += 'Q' + points[i].cx + ' ' + points[i].cy +
					' ' + points[i].x + ' ' + points[i].y;
			}
			else
			{
				d += 'L' + points[i].x + ' ' + points[i].y;
			}
		}

		if (closePath && points.length > 2)
		{
			if (points[0].type === 'Q')
			{
				d += 'Q' + points[0].cx + ' ' + points[0].cy +
					' ' + points[0].x + ' ' + points[0].y;
			}

			d += 'Z';
		}

		polyPath.setAttribute('d', d);
		polyPath.setAttribute('fill', closePath && points.length > 2 ?
			'rgba(66, 133, 244, 0.1)' : 'none');

		// Update control point guide lines
		while (controlGuideGroup.firstChild)
		{
			controlGuideGroup.removeChild(controlGuideGroup.firstChild);
		}

		for (var i = 1; i < points.length; i++)
		{
			if (points[i].type === 'Q')
			{
				var guideLine = document.createElementNS(svgNS, 'polyline');
				guideLine.setAttribute('points',
					points[i - 1].x + ',' + points[i - 1].y + ' ' +
					points[i].cx + ',' + points[i].cy + ' ' +
					points[i].x + ',' + points[i].y);
				guideLine.setAttribute('fill', 'none');
				guideLine.setAttribute('stroke', '#f0a030');
				guideLine.setAttribute('stroke-width', '1');
				guideLine.setAttribute('stroke-dasharray', '4,3');
				controlGuideGroup.appendChild(guideLine);
			}
		}

		if (closePath && points.length > 2 && points[0].type === 'Q')
		{
			var closingGuide = document.createElementNS(svgNS, 'polyline');
			closingGuide.setAttribute('points',
				points[points.length - 1].x + ',' + points[points.length - 1].y + ' ' +
				points[0].cx + ',' + points[0].cy + ' ' +
				points[0].x + ',' + points[0].y);
			closingGuide.setAttribute('fill', 'none');
			closingGuide.setAttribute('stroke', '#f0a030');
			closingGuide.setAttribute('stroke-width', '1');
			closingGuide.setAttribute('stroke-dasharray', '4,3');
			controlGuideGroup.appendChild(closingGuide);
		}

		// Update vertex circles
		while (vertexGroup.firstChild)
		{
			vertexGroup.removeChild(vertexGroup.firstChild);
		}

		for (var i = 0; i < points.length; i++)
		{
			var circle = document.createElementNS(svgNS, 'circle');
			circle.setAttribute('cx', points[i].x);
			circle.setAttribute('cy', points[i].y);
			circle.setAttribute('r', VERTEX_RADIUS);
			circle.setAttribute('fill', i === selectedIndex ? '#ff4444' : '#4285f4');
			circle.setAttribute('stroke', '#fff');
			circle.setAttribute('stroke-width', '1.5');
			circle.style.cursor = 'move';
			vertexGroup.appendChild(circle);
		}

		// Update control point handles
		while (controlPointGroup.firstChild)
		{
			controlPointGroup.removeChild(controlPointGroup.firstChild);
		}

		for (var i = 1; i < points.length; i++)
		{
			if (points[i].type === 'Q')
			{
				var handle = document.createElementNS(svgNS, 'rect');
				handle.setAttribute('x', points[i].cx - 5);
				handle.setAttribute('y', points[i].cy - 5);
				handle.setAttribute('width', 10);
				handle.setAttribute('height', 10);
				handle.setAttribute('fill', i === selectedIndex ? '#ff8800' : '#f0a030');
				handle.setAttribute('stroke', '#fff');
				handle.setAttribute('stroke-width', '1.5');
				handle.style.cursor = 'move';
				controlPointGroup.appendChild(handle);
			}
		}

		if (closePath && points.length > 2 && points[0].type === 'Q')
		{
			var closingHandle = document.createElementNS(svgNS, 'rect');
			closingHandle.setAttribute('x', points[0].cx - 5);
			closingHandle.setAttribute('y', points[0].cy - 5);
			closingHandle.setAttribute('width', 10);
			closingHandle.setAttribute('height', 10);
			closingHandle.setAttribute('fill', 0 === selectedIndex ? '#ff8800' : '#f0a030');
			closingHandle.setAttribute('stroke', '#fff');
			closingHandle.setAttribute('stroke-width', '1.5');
			closingHandle.style.cursor = 'move';
			controlPointGroup.appendChild(closingHandle);
		}

		updatePointList();
	};

	function updatePointList()
	{
		listPanel.innerHTML = '';

		if (points.length === 0)
		{
			var hint = document.createElement('div');
			hint.style.padding = '20px 10px';
			hint.style.textAlign = 'center';
			hint.style.opacity = '0.5';
			hint.style.fontSize = '12px';
			mxUtils.write(hint, mxResources.get('clickToAdd'));
			listPanel.appendChild(hint);
			return;
		}

		for (var i = 0; i < points.length; i++)
		{
			(function(idx)
			{
				var row = document.createElement('div');
				row.style.display = 'flex';
				row.style.alignItems = 'center';
				row.style.padding = '2px 4px';
				row.style.gap = '4px';
				row.style.borderRadius = '3px';
				row.style.marginBottom = '2px';
				row.style.fontSize = '12px';
				row.setAttribute('draggable', 'true');
				row.setAttribute('data-idx', idx);

				if (idx === selectedIndex)
				{
					row.style.backgroundColor = 'rgba(66, 133, 244, 0.15)';
				}

				row.style.cursor = 'pointer';

				mxEvent.addListener(row, 'click', function()
				{
					selectedIndex = idx;
					renderPolygon();
				});

				// Drag handle
				var dragHandle = document.createElement('span');
				dragHandle.innerHTML = '&#9776;';
				dragHandle.style.cursor = 'grab';
				dragHandle.style.fontSize = '11px';
				dragHandle.style.opacity = '0.4';
				dragHandle.style.flexShrink = '0';
				row.appendChild(dragHandle);

				var label = document.createElement('span');
				label.style.minWidth = '18px';
				label.style.fontWeight = 'bold';
				mxUtils.write(label, (idx + 1) + '');
				row.appendChild(label);

				var xInput = document.createElement('input');
				xInput.type = 'number';
				xInput.value = Math.round(points[idx].x);
				xInput.style.width = '48px';
				xInput.style.fontSize = '11px';
				xInput.style.padding = '1px 3px';
				xInput.title = 'X';

				mxEvent.addListener(xInput, 'change', function()
				{
					pushUndo();
					points[idx].x = parseInt(this.value) || 0;
					renderPolygon();
				});

				mxEvent.addListener(xInput, 'click', function(e)
				{
					e.stopPropagation();
				});

				row.appendChild(xInput);

				var yInput = document.createElement('input');
				yInput.type = 'number';
				yInput.value = Math.round(points[idx].y);
				yInput.style.width = '48px';
				yInput.style.fontSize = '11px';
				yInput.style.padding = '1px 3px';
				yInput.title = 'Y';

				mxEvent.addListener(yInput, 'change', function()
				{
					pushUndo();
					points[idx].y = parseInt(this.value) || 0;
					renderPolygon();
				});

				mxEvent.addListener(yInput, 'click', function(e)
				{
					e.stopPropagation();
				});

				row.appendChild(yInput);

				// Curve toggle (for closing segment when idx is 0 and path is closed)
				if (idx > 0 || (idx === 0 && closePath && points.length > 2))
				{
					var curveLabel = document.createElement('label');
					curveLabel.style.display = 'flex';
					curveLabel.style.alignItems = 'center';
					curveLabel.style.cursor = 'pointer';
					curveLabel.style.flexShrink = '0';
					curveLabel.title = mxResources.get('curved');

					var curveCb = document.createElement('input');
					curveCb.type = 'checkbox';
					curveCb.checked = points[idx].type === 'Q';
					curveCb.style.margin = '0';

					mxEvent.addListener(curveCb, 'click', function(e)
					{
						e.stopPropagation();
					});

					mxEvent.addListener(curveCb, 'change', function()
					{
						pushUndo();

						if (points[idx].type === 'Q')
						{
							points[idx].type = 'L';
							delete points[idx].cx;
							delete points[idx].cy;
						}
						else
						{
							var prevPt = idx > 0 ? points[idx - 1] : points[points.length - 1];
							var defCp = getDefaultControlPoint(prevPt, points[idx]);
							points[idx].type = 'Q';
							points[idx].cx = defCp.x;
							points[idx].cy = defCp.y;
						}

						renderPolygon();
					});

					curveLabel.appendChild(curveCb);
					row.appendChild(curveLabel);
				}

				// Delete button
				var delBtn = document.createElement('img');
				delBtn.setAttribute('src', Editor.trashImage);
				delBtn.style.cursor = 'pointer';
				delBtn.style.marginLeft = 'auto';
				delBtn.style.width = '14px';
				delBtn.style.height = '14px';
				delBtn.style.opacity = '0.5';
				delBtn.style.flexShrink = '0';
				delBtn.title = mxResources.get('delete');

				if (Editor.isDarkMode())
				{
					delBtn.style.filter = 'invert(1)';
				}

				mxEvent.addListener(delBtn, 'click', function(e)
				{
					e.stopPropagation();
					pushUndo();
					points.splice(idx, 1);

					if (selectedIndex >= points.length)
					{
						selectedIndex = points.length - 1;
					}

					renderPolygon();
				});

				row.appendChild(delBtn);

				// Drag-and-drop handlers
				mxEvent.addListener(row, 'dragstart', function(e)
				{
					listDragSource = idx;
					row.style.opacity = '0.4';

					// Drag events created by scripts may have no dataTransfer
					if (e.dataTransfer != null)
					{
						e.dataTransfer.effectAllowed = 'move';
						e.dataTransfer.setData('text/plain', '' + idx);
					}

					e.stopPropagation();
				});

				mxEvent.addListener(row, 'dragover', function(e)
				{
					e.preventDefault();
					e.stopPropagation();

					if (e.dataTransfer != null)
					{
						e.dataTransfer.dropEffect = 'move';
					}

					var targetIdx = parseInt(row.getAttribute('data-idx'));

					if (listDragSource !== null && targetIdx !== listDragSource)
					{
						row.style.borderTop = targetIdx < listDragSource ?
							'2px solid #4285f4' : '';
						row.style.borderBottom = targetIdx > listDragSource ?
							'2px solid #4285f4' : '';
					}
				});

				mxEvent.addListener(row, 'dragleave', function(e)
				{
					row.style.borderTop = '';
					row.style.borderBottom = '';
				});

				mxEvent.addListener(row, 'drop', function(e)
				{
					e.preventDefault();
					e.stopPropagation();
					row.style.borderTop = '';
					row.style.borderBottom = '';
					var targetIdx = parseInt(row.getAttribute('data-idx'));

					if (listDragSource !== null && targetIdx !== listDragSource)
					{
						pushUndo();
						var movedPoint = points.splice(listDragSource, 1)[0];
						var insertIdx = targetIdx > listDragSource ? targetIdx - 1 : targetIdx;
						points.splice(insertIdx, 0, movedPoint);

						if (selectedIndex === listDragSource)
						{
							selectedIndex = insertIdx;
						}
						else if (listDragSource < selectedIndex && insertIdx >= selectedIndex)
						{
							selectedIndex--;
						}
						else if (listDragSource > selectedIndex && insertIdx <= selectedIndex)
						{
							selectedIndex++;
						}

						renderPolygon();
					}

					listDragSource = null;
				});

				mxEvent.addListener(row, 'dragend', function(e)
				{
					row.style.opacity = '';
					row.style.borderTop = '';
					row.style.borderBottom = '';
					listDragSource = null;
				});

				listPanel.appendChild(row);
			})(i);
		}
	};

	// Mouse handling on SVG canvas
	mxEvent.addGestureListeners(svg, function(evt)
	{
		if (spacePressed || evt.button === 1 || evt.button === 2) return;

		var hit = hitTestPoint(evt);

		if (hit != null)
		{
			// Start dragging an existing point
			dragIndex = hit.index;
			dragType = hit.type;
			isDragging = true;
			dragStarted = false;
			selectedIndex = hit.index;
			renderPolygon();
		}
		else
		{
			var pt = getSvgPoint(evt);
			pushUndo();

			if (points.length < 2)
			{
				// Not enough points for segments, just append
				points.push({x: pt.x, y: pt.y, type: 'L'});
				selectedIndex = points.length - 1;
			}
			else
			{
				// Find nearest segment and insert there
				var bestDist = Infinity;
				var bestSeg = points.length - 1;
				var segCount = closePath ? points.length : points.length - 1;

				for (var si = 0; si < segCount; si++)
				{
					var ni = (si + 1) % points.length;
					var d = mxUtils.ptSegDistSq(points[si].x, points[si].y,
						points[ni].x, points[ni].y, pt.x, pt.y);

					if (d < bestDist)
					{
						bestDist = d;
						bestSeg = si;
					}
				}

				points.splice(bestSeg + 1, 0, {x: pt.x, y: pt.y, type: 'L'});
				selectedIndex = bestSeg + 1;
			}

			dragIndex = selectedIndex;
			dragType = 'vertex';
			isDragging = true;
			dragStarted = true;
			renderPolygon();
		}

		mxEvent.consume(evt);
	},
	function(evt)
	{
		if (isDragging && dragIndex >= 0 && dragIndex < points.length)
		{
			if (!dragStarted)
			{
				pushUndo();
				dragStarted = true;
			}

			var pt = getSvgPoint(evt);

			if (dragType === 'control')
			{
				points[dragIndex].cx = pt.x;
				points[dragIndex].cy = pt.y;
			}
			else
			{
				points[dragIndex].x = pt.x;
				points[dragIndex].y = pt.y;
			}

			renderPolygon();
			mxEvent.consume(evt);
		}
	},
	function(evt)
	{
		if (spacePressed || evt.button === 1 || evt.button === 2) return;

		if (isDragging && dragIndex >= 0)
		{
			isDragging = false;
			dragIndex = -1;
			dragType = null;
			mxEvent.consume(evt);
		}
	});

	// Mouse wheel zoom on SVG
	mxEvent.addListener(svg, 'wheel', function(evt)
	{
		evt.preventDefault();
		var rect = svg.getBoundingClientRect();
		var px = (evt.clientX - rect.left) / rect.width;
		var py = (evt.clientY - rect.top) / rect.height;
		var cursorX = viewX + px * viewW;
		var cursorY = viewY + py * viewH;

		var factor = evt.deltaY > 0 ? 1.15 : 1 / 1.15;
		zoom = Math.max(MIN_ZOOM, Math.min(MAX_ZOOM, zoom * factor));

		viewW = rect.width * zoom;
		viewH = rect.height * zoom;
		viewX = cursorX - px * viewW;
		viewY = cursorY - py * viewH;
		updateViewBox();
	});

	// Suppress context menu on SVG canvas
	mxEvent.addListener(svg, 'contextmenu', function(evt)
	{
		evt.preventDefault();
	});

	// Pan (middle-click, right-click or Space+left-click)
	mxEvent.addListener(svg, 'mousedown', function(evt)
	{
		if (evt.button === 1 || evt.button === 2 || (evt.button === 0 && spacePressed))
		{
			isPanning = true;
			panStartX = evt.clientX;
			panStartY = evt.clientY;
			panStartViewX = viewX;
			panStartViewY = viewY;
			svg.style.cursor = 'grabbing';
			evt.preventDefault();
		}
	});

	var panMoveHandler = function(evt)
	{
		if (isPanning)
		{
			var rect = svg.getBoundingClientRect();
			viewX = panStartViewX - (evt.clientX - panStartX) / rect.width * viewW;
			viewY = panStartViewY - (evt.clientY - panStartY) / rect.height * viewH;
			updateViewBox();
			evt.preventDefault();
		}
	};

	var panUpHandler = function(evt)
	{
		if (isPanning)
		{
			isPanning = false;
			svg.style.cursor = spacePressed ? 'grab' : 'crosshair';
		}
	};

	mxEvent.addListener(document, 'mousemove', panMoveHandler);
	mxEvent.addListener(document, 'mouseup', panUpHandler);

	// Bottom bar with all controls
	var bottomBar = document.createElement('div');
	bottomBar.style.display = 'flex';
	bottomBar.style.alignItems = 'center';
	bottomBar.style.gap = '6px';
	bottomBar.style.position = 'absolute';
	bottomBar.style.left = '0px';
	bottomBar.style.right = '0px';
	bottomBar.style.bottom = '0px';
	bottomBar.style.height = '34px';

	var undoBtn = editorUi.createToolbarButton(Editor.undoImage,
		mxResources.get('undo'), function() { undo(); });
	bottomBar.appendChild(undoBtn);

	var redoBtn = editorUi.createToolbarButton(Editor.redoImage,
		mxResources.get('redo'), function() { redo(); });
	bottomBar.appendChild(redoBtn);

	var zoomInBtn = editorUi.createToolbarButton(Editor.zoomInImage,
		mxResources.get('zoomIn'), function()
	{
		zoomTo(zoom / 1.15);
	});
	bottomBar.appendChild(zoomInBtn);

	var zoomOutBtn = editorUi.createToolbarButton(Editor.zoomOutImage,
		mxResources.get('zoomOut'), function()
	{
		zoomTo(zoom * 1.15);
	});
	bottomBar.appendChild(zoomOutBtn);

	var zoomFitBtn = editorUi.createToolbarButton(Editor.zoomFitImage,
		mxResources.get('fit'), function()
	{
		var rect = svg.getBoundingClientRect();

		if (rect.width > 0 && rect.height > 0)
		{
			if (zoom == 1)
			{
				// Fit: compute bounding box of points and fit to view
				if (points.length > 0)
				{
					var minX = points[0].x, minY = points[0].y;
					var maxX = points[0].x, maxY = points[0].y;

					for (var i = 1; i < points.length; i++)
					{
						minX = Math.min(minX, points[i].x);
						minY = Math.min(minY, points[i].y);
						maxX = Math.max(maxX, points[i].x);
						maxY = Math.max(maxY, points[i].y);

						if (points[i].type === 'Q')
						{
							minX = Math.min(minX, points[i].cx);
							minY = Math.min(minY, points[i].cy);
							maxX = Math.max(maxX, points[i].cx);
							maxY = Math.max(maxY, points[i].cy);
						}
					}

					var pad = 20;
					var bw = maxX - minX + pad * 2;
					var bh = maxY - minY + pad * 2;
					var sx = rect.width / bw;
					var sy = rect.height / bh;
					zoom = 1 / Math.min(sx, sy);
					viewW = rect.width * zoom;
					viewH = rect.height * zoom;
					viewX = (minX - pad) + (bw - viewW) / 2;
					viewY = (minY - pad) + (bh - viewH) / 2;
				}
				else
				{
					zoom = 1;
					viewW = rect.width;
					viewH = rect.height;
					viewX = (CANVAS_SIZE - viewW) / 2;
					viewY = (CANVAS_SIZE - viewH) / 2;
				}
			}
			else
			{
				// Reset to zoom=1
				zoom = 1;
				viewW = rect.width * zoom;
				viewH = rect.height * zoom;
				viewX = (CANVAS_SIZE - viewW) / 2;
				viewY = (CANVAS_SIZE - viewH) / 2;
			}

			updateViewBox();
		}
	});
	bottomBar.appendChild(zoomFitBtn);

	var deleteAllBtn = mxUtils.button(mxResources.get('deleteAll'), function()
	{
		if (points.length > 0)
		{
			pushUndo();
			points = [];
			selectedIndex = -1;
			renderPolygon();
		}
	});
	deleteAllBtn.className = 'geBtn';
	deleteAllBtn.style.padding = '2px 10px';
	deleteAllBtn.style.fontSize = '12px';
	bottomBar.appendChild(deleteAllBtn);

	// Separator
	var sep = document.createElement('span');
	sep.style.flexGrow = '1';
	bottomBar.appendChild(sep);

	// Snap to grid checkbox
	var snapLabel = document.createElement('label');
	snapLabel.style.display = 'flex';
	snapLabel.style.alignItems = 'center';
	snapLabel.style.gap = '4px';
	snapLabel.style.fontSize = '12px';
	snapLabel.style.cursor = 'pointer';
	snapLabel.style.whiteSpace = 'nowrap';

	var snapCb = document.createElement('input');
	snapCb.type = 'checkbox';
	snapCb.checked = snapToGrid;

	mxEvent.addListener(snapCb, 'change', function()
	{
		snapToGrid = this.checked;
		gridRect.style.display = snapToGrid ? '' : 'none';
	});

	snapLabel.appendChild(snapCb);
	mxUtils.write(snapLabel, mxResources.get('grid'));
	bottomBar.appendChild(snapLabel);

	// Close path checkbox
	var closeLabel = document.createElement('label');
	closeLabel.style.display = 'flex';
	closeLabel.style.alignItems = 'center';
	closeLabel.style.gap = '4px';
	closeLabel.style.fontSize = '12px';
	closeLabel.style.cursor = 'pointer';
	closeLabel.style.whiteSpace = 'nowrap';

	var closeCb = document.createElement('input');
	closeCb.type = 'checkbox';
	closeCb.checked = closePath;

	mxEvent.addListener(closeCb, 'change', function()
	{
		closePath = this.checked;
		renderPolygon();
	});

	closeLabel.appendChild(closeCb);
	mxUtils.write(closeLabel, mxResources.get('closePath'));
	bottomBar.appendChild(closeLabel);

	// Apply/Cancel buttons
	var cancelBtn = mxUtils.button(mxResources.get('cancel'), function()
	{
		editorUi.hideDialog();
	});
	cancelBtn.className = 'geBtn';

	var applyBtn = mxUtils.button(mxResources.get('apply'), function()
	{
		if (points.length < 2)
		{
			editorUi.showError(mxResources.get('error'),
				mxResources.get('minTwoPoints'),
				mxResources.get('ok'));
			return;
		}

		// Compute bounding box of all points and control points
		var bminX = points[0].x, bmaxX = points[0].x;
		var bminY = points[0].y, bmaxY = points[0].y;

		for (var i = 0; i < points.length; i++)
		{
			bminX = Math.min(bminX, points[i].x);
			bmaxX = Math.max(bmaxX, points[i].x);
			bminY = Math.min(bminY, points[i].y);
			bmaxY = Math.max(bmaxY, points[i].y);

			if (points[i].type === 'Q')
			{
				bminX = Math.min(bminX, points[i].cx);
				bmaxX = Math.max(bmaxX, points[i].cx);
				bminY = Math.min(bminY, points[i].cy);
				bmaxY = Math.max(bmaxY, points[i].cy);
			}
		}

		var rangeX = bmaxX - bminX;
		var rangeY = bmaxY - bminY;

		// Normalize coordinates to bounding box (0-1 range)
		var nx = function(val)
		{
			return rangeX > 0 ? Math.round(((val - bminX) / rangeX) * 100000) / 100000 : 0.5;
		};

		var ny = function(val)
		{
			return rangeY > 0 ? Math.round(((val - bminY) / rangeY) * 100000) / 100000 : 0.5;
		};

		var newCoords = [];
		var newCurves = [];

		for (var i = 0; i < points.length; i++)
		{
			newCoords.push([nx(points[i].x), ny(points[i].y)]);

			if (i > 0)
			{
				if (points[i].type === 'Q')
				{
					newCurves.push(['Q', nx(points[i].cx), ny(points[i].cy)]);
				}
				else
				{
					newCurves.push([]);
				}
			}
		}

		// Handle closing segment curve
		if (closePath && points.length > 2 && points[0].type === 'Q')
		{
			newCurves.push(['Q', nx(points[0].cx), ny(points[0].cy)]);
		}

		if (insertFn != null)
		{
			var style = 'shape=mxgraph.basic.polygon;polyCoords=' +
				JSON.stringify(newCoords) + ';polyCurves=' +
				JSON.stringify(newCurves) + ';polyline=' +
				(closePath ? '0' : '1') + ';whiteSpace=wrap;html=1;';
			insertFn(style);
		}
		else
		{
			// Update cell geometry to maintain visual position and size
			var geo = graph.getCellGeometry(cell);

			if (geo != null)
			{
				geo = geo.clone();

				if (rangeX > 0)
				{
					geo.x = geo.x + (bminX / CANVAS_SIZE) * geo.width;
					geo.width = (rangeX / CANVAS_SIZE) * geo.width;
				}

				if (rangeY > 0)
				{
					geo.y = geo.y + (bminY / CANVAS_SIZE) * geo.height;
					geo.height = (rangeY / CANVAS_SIZE) * geo.height;
				}
			}

			graph.getModel().beginUpdate();

			try
			{
				if (geo != null)
				{
					graph.getModel().setGeometry(cell, geo);
				}

				graph.setCellStyles('polyCoords', JSON.stringify(newCoords), [cell]);
				graph.setCellStyles('polyCurves', JSON.stringify(newCurves), [cell]);
				graph.setCellStyles('polyline', closePath ? '0' : '1', [cell]);
			}
			finally
			{
				graph.getModel().endUpdate();
			}
		}

		editorUi.hideDialog();
	});
	applyBtn.className = 'geBtn gePrimaryBtn';

	if (editorUi.editor.cancelFirst)
	{
		bottomBar.appendChild(cancelBtn);
		bottomBar.appendChild(applyBtn);
	}
	else
	{
		bottomBar.appendChild(applyBtn);
		bottomBar.appendChild(cancelBtn);
	}

	div.appendChild(bottomBar);

	// Keyboard handling
	mxEvent.addListener(div, 'keydown', function(evt)
	{
		if (evt.keyCode === 32) // Space
		{
			if (!spacePressed)
			{
				spacePressed = true;
				svg.style.cursor = 'grab';
			}

			mxEvent.consume(evt);
			return;
		}

		if (evt.keyCode === 46 || evt.keyCode === 8) // Delete/Backspace
		{
			if (selectedIndex >= 0 && selectedIndex < points.length)
			{
				if (evt.target.tagName !== 'INPUT')
				{
					pushUndo();
					points.splice(selectedIndex, 1);

					if (selectedIndex >= points.length)
					{
						selectedIndex = points.length - 1;
					}

					renderPolygon();
					mxEvent.consume(evt);
				}
			}
		}
		else if (evt.keyCode === 90 && (evt.ctrlKey || evt.metaKey)) // Ctrl+Z
		{
			if (evt.shiftKey)
			{
				redo();
			}
			else
			{
				undo();
			}

			mxEvent.consume(evt);
		}
		else if (evt.keyCode === 89 && (evt.ctrlKey || evt.metaKey)) // Ctrl+Y
		{
			redo();
			mxEvent.consume(evt);
		}
	});

	mxEvent.addListener(div, 'keyup', function(evt)
	{
		if (evt.keyCode === 32)
		{
			spacePressed = false;

			if (!isPanning)
			{
				svg.style.cursor = 'crosshair';
			}
		}
	});

	// Initial render
	renderPolygon();
	updateUndoButtons();

	this.init = function()
	{
		div.focus();
		var rect = svg.getBoundingClientRect();

		if (rect.width > 0 && rect.height > 0)
		{
			zoom = 1;
			viewW = rect.width * zoom;
			viewH = rect.height * zoom;
			viewX = (CANVAS_SIZE - viewW) / 2;
			viewY = (CANVAS_SIZE - viewH) / 2;
			updateViewBox();
		}
	};

	this.destroy = function()
	{
		mxEvent.removeListener(document, 'mousemove', scrollMoveHandler);
		mxEvent.removeListener(document, 'mouseup', scrollUpHandler);
		mxEvent.removeListener(document, 'mousemove', panMoveHandler);
		mxEvent.removeListener(document, 'mouseup', panUpHandler);
	};

	// The controls of the dialog (see SimplePreview.js)
	this.controls = {contentDiv: contentDiv, svgContainer: svgContainer, listPanel: listPanel,
		bottomBar: bottomBar, undoBtn: undoBtn, redoBtn: redoBtn, zoomInBtn: zoomInBtn,
		zoomOutBtn: zoomOutBtn, zoomFitBtn: zoomFitBtn, deleteAllBtn: deleteAllBtn,
		snapCb: snapCb, snapLabel: snapLabel, closeCb: closeCb, closeLabel: closeLabel,
		cancelBtn: cancelBtn, applyBtn: applyBtn};
	this.container = div;

	// The layout of Fusion in the Classic skin where it is on (FormTemplate.js)
	if (typeof editorUi.installFormTemplate === 'function')
	{
		editorUi.installFormTemplate('polygon', this, [cell, insertFn]);
	}
};

/**
 * Draws polygons on the canvas like the freeform tool of PowerPoint (the
 * Polygon mode of the freehand window, see FreehandWindow). A click adds a
 * corner, a press and drag draws a freehand stretch (simplified with
 * Ramer-Douglas-Peucker and a tolerance in screen pixels), a click on the
 * first point (or a stretch that ends there) closes the shape and a double
 * click or Enter finishes an open shape. Backspace removes the last point,
 * Escape discards the shape or stops drawing if there is no point. Shift
 * constrains the next segment to 45 degree steps and corners snap to the
 * grid unless Alt is pressed. The result is a mxgraph.basic.polygon cell
 * with the style of PolygonDialog (polyCoords normalized to its bounds) and
 * the stroke color of the freehand tool, which is passed to insertCell.
 * Drawing continues with a new shape until the tool is stopped. Changes of
 * the drawing state fire a polygonStateChanged event on the graph.
 *
 * The points are kept in model units and the preview is painted in screen
 * units in the overlay pane, which model coordinates (fastRendering) do not
 * transform, so it follows zoom and scrolling in both renderings. The mouse
 * events of the drawing are consumed before the handlers of the graph see
 * them, except for panning gestures (space, right or middle button, pinch).
 */
var PolygonTool = function(editorUi)
{
	this.editorUi = editorUi;
	this.graph = editorUi.editor.graph;
	this.init();
};

/**
 * Distance in screen pixels from the first point for closing the shape.
 */
PolygonTool.prototype.closeTolerance = 8;

/**
 * Tolerance in screen pixels for simplifying freehand stretches.
 */
PolygonTool.prototype.simplifyTolerance = 1.5;

/**
 * Time in milliseconds after closing a shape with a click in which the
 * second click of a double click on the first point does not start a new
 * shape (see isIgnoredClick).
 */
PolygonTool.prototype.dblClickDelay = 500;

/**
 * Specifies if the tool is drawing.
 */
PolygonTool.prototype.active = false;

/**
 * Installs the listeners of the tool, which do nothing while it is not
 * drawing.
 */
PolygonTool.prototype.init = function()
{
	var graph = this.graph;
	var tool = this;

	this.points = [];
	this.ignoreDblClickUntil = 0;

	// Consumes the mouse events of the drawing before the other handlers
	// (selection, rubberband, connections, panning) process them
	graph.addListener(mxEvent.FIRE_MOUSE_EVENT, mxUtils.bind(this, function(sender, evt)
	{
		if (this.active)
		{
			var me = evt.getProperty('event');

			if (evt.getProperty('eventName') == mxEvent.MOUSE_DOWN)
			{
				this.panning = this.isPanningEvent(me);

				// A panning gesture discards a stretch in progress (eg. a
				// second finger for a pinch)
				if (this.panning)
				{
					this.down = null;
					this.stroke = null;
				}
			}

			if (!this.panning)
			{
				me.consume();
			}
		}
	}));

	graph.addMouseListener(
	{
		mouseDown: mxUtils.bind(this, function(sender, me)
		{
			if (this.active && !this.panning)
			{
				this.mouseDown(me);
			}
		}),
		mouseMove: mxUtils.bind(this, function(sender, me)
		{
			if (this.active && !this.panning)
			{
				this.mouseMove(me);
			}
		}),
		mouseUp: mxUtils.bind(this, function(sender, me)
		{
			if (this.active && !this.panning)
			{
				this.mouseUp(me);
			}

			this.panning = false;
		})
	});

	// Double clicks finish an open shape and are ignored right after a click
	// closed a shape. Wraps the double click handler as it inserts text or
	// shows the shape picker before firing the double click event.
	var graphDblClick = graph.dblClick;

	graph.dblClick = function(evt, cell)
	{
		if (tool.active)
		{
			mxEvent.consume(evt);
			tool.finish(false);
		}
		else if (Date.now() < tool.ignoreDblClickUntil)
		{
			mxEvent.consume(evt);
		}
		else
		{
			graphDblClick.apply(this, arguments);
		}
	};

	graph.addListener(mxEvent.ESCAPE, mxUtils.bind(this, function()
	{
		this.cancel();
	}));

	// Stops when the freehand tool starts or the page changes
	graph.addListener('freehandStateChanged', mxUtils.bind(this, function()
	{
		if (graph.freehand != null && graph.freehand.isDrawing())
		{
			this.cancel();
		}
	}));

	graph.getModel().addListener(mxEvent.CHANGE, mxUtils.bind(this, function(sender, evt)
	{
		var changes = (this.active) ? evt.getProperty('edit').changes : [];

		for (var i = 0; i < changes.length; i++)
		{
			if (changes[i] instanceof mxRootChange)
			{
				this.cancel();
				break;
			}
		}
	}));

	// Hides the hover icons while drawing
	var hoverIcons = this.editorUi.hoverIcons;

	if (hoverIcons != null)
	{
		var hoverIconsIsResetEvent = hoverIcons.isResetEvent;

		hoverIcons.isResetEvent = function()
		{
			return tool.active || hoverIconsIsResetEvent.apply(this, arguments);
		};
	}

	this.keyHandler = mxUtils.bind(this, function(evt)
	{
		this.keyChanged(evt);
	});

	this.repaintHandler = mxUtils.bind(this, function()
	{
		this.updatePreview();
	});
};

/**
 * Returns true if the tool is drawing.
 */
PolygonTool.prototype.isActive = function()
{
	return this.active;
};

/**
 * Returns true if the graph allows inserting a shape.
 */
PolygonTool.prototype.isEnabled = function()
{
	return this.graph.isEnabled() && !this.graph.isCellLocked(this.graph.getDefaultParent());
};

/**
 * Returns true if the given mouse event starts a panning gesture, which is
 * not handled by the tool.
 */
PolygonTool.prototype.isPanningEvent = function(me)
{
	var evt = me.getEvent();
	var handler = this.graph.panningHandler;

	return mxEvent.isPopupTrigger(evt) || mxEvent.isMultiTouchEvent(evt) ||
		(handler != null && (handler.isActive() || handler.isForcePanningEvent(me)));
};

/**
 * Starts drawing and stops the freehand tool.
 */
PolygonTool.prototype.start = function()
{
	if (!this.active && this.isEnabled())
	{
		var graph = this.graph;

		if (graph.freehand != null && graph.freehand.isDrawing())
		{
			graph.freehand.stopDrawing();
		}

		graph.stopEditing(false);
		graph.clearSelection();

		if (this.editorUi.hoverIcons != null)
		{
			this.editorUi.hoverIcons.reset();
		}

		this.reset();
		this.last = null;
		this.closedAt = null;
		this.panning = false;
		this.active = true;

		graph.container.classList.add('gePolygonMode');
		window.addEventListener('keydown', this.keyHandler, true);
		window.addEventListener('keyup', this.keyHandler, true);
		graph.view.addListener(mxEvent.SCALE, this.repaintHandler);
		graph.view.addListener(mxEvent.TRANSLATE, this.repaintHandler);
		graph.view.addListener(mxEvent.SCALE_AND_TRANSLATE, this.repaintHandler);
		graph.fireEvent(new mxEventObject('polygonStateChanged'));
	}
};

/**
 * Discards the points of the current shape and keeps drawing.
 */
PolygonTool.prototype.reset = function()
{
	this.points = [];
	this.stroke = null;
	this.down = null;
	this.current = null;
	this.closable = false;
	this.updatePreview();
};

/**
 * Stops drawing and discards the current shape.
 */
PolygonTool.prototype.cancel = function()
{
	if (this.active)
	{
		this.stop();
	}
};

/**
 * Removes the preview and the listeners of the drawing.
 */
PolygonTool.prototype.stop = function()
{
	var graph = this.graph;

	this.active = false;
	this.points = [];
	this.stroke = null;
	this.down = null;
	this.current = null;
	this.last = null;
	this.closable = false;

	if (this.node != null)
	{
		if (this.node.parentNode != null)
		{
			this.node.parentNode.removeChild(this.node);
		}

		this.node = null;
	}

	if (graph.container != null)
	{
		graph.container.classList.remove('gePolygonMode');
	}

	window.removeEventListener('keydown', this.keyHandler, true);
	window.removeEventListener('keyup', this.keyHandler, true);

	if (graph.view != null)
	{
		graph.view.removeListener(this.repaintHandler);
	}

	graph.fireEvent(new mxEventObject('polygonStateChanged'));
};

/**
 * Stops drawing when the editor is destroyed.
 */
PolygonTool.prototype.destroy = function()
{
	this.cancel();
};

/**
 * Handles Escape (discard the shape or stop drawing if there is no point),
 * Enter (finish an open shape) and Backspace (remove the last point) and
 * updates the preview for Shift and Alt. Runs in the capture phase so that
 * the shortcuts of these keys do not run.
 */
PolygonTool.prototype.keyChanged = function(evt)
{
	var keyHandler = this.editorUi.keyHandler;

	if (!this.active || this.graph.container == null)
	{
		this.cancel();
	}
	else if (!this.graph.isEditing() && (keyHandler == null || keyHandler.isGraphEvent(evt)))
	{
		var modified = mxEvent.isControlDown(evt) || mxEvent.isMetaDown(evt) || mxEvent.isAltDown(evt);
		var handled = false;

		if (evt.type == 'keydown')
		{
			if (evt.keyCode == 27)
			{
				if (this.points.length > 0 || this.down != null)
				{
					this.reset();
				}
				else
				{
					this.cancel();
				}

				handled = true;
			}
			else if (evt.keyCode == 13 && !modified)
			{
				this.finish(false);
				handled = true;
			}
			else if (evt.keyCode == 8 && !modified)
			{
				this.removeLastPoint();
				handled = true;
			}
		}

		if (handled)
		{
			mxEvent.consume(evt);
		}
		else if ((evt.keyCode == 16 || evt.keyCode == 18) && this.last != null)
		{
			this.last.shift = mxEvent.isShiftDown(evt);
			this.last.alt = mxEvent.isAltDown(evt);
			this.updateCurrent();
			this.updatePreview();
		}
	}
};

/**
 * Returns the distance between the given points.
 */
PolygonTool.prototype.getDistance = function(p1, p2)
{
	var dx = p2.x - p1.x;
	var dy = p2.y - p1.y;

	return Math.sqrt(dx * dx + dy * dy);
};

/**
 * Returns the given point in graph coordinates in model units.
 */
PolygonTool.prototype.getModelPoint = function(x, y)
{
	var s = this.graph.view.scale;
	var tr = this.graph.view.translate;

	return new mxPoint(Math.round((x / s - tr.x) * 100) / 100,
		Math.round((y / s - tr.y) * 100) / 100);
};

/**
 * Returns the given point in model units in graph coordinates.
 */
PolygonTool.prototype.getScreenPoint = function(pt)
{
	var s = this.graph.view.scale;
	var tr = this.graph.view.translate;

	return new mxPoint((pt.x + tr.x) * s, (pt.y + tr.y) * s);
};

/**
 * Returns the corner for the given point in graph coordinates: snapped to
 * the grid unless alt is true and constrained to 45 degree steps from the
 * last point if shift is true.
 */
PolygonTool.prototype.getPoint = function(x, y, shift, alt)
{
	var graph = this.graph;
	var pt = this.getModelPoint(x, y);
	var last = (this.points.length > 0) ? this.points[this.points.length - 1] : null;
	var snap = function(value)
	{
		return (alt) ? value : graph.snap(value);
	};

	if (shift && last != null)
	{
		var dx = pt.x - last.x;
		var dy = pt.y - last.y;
		var a = Math.round(Math.atan2(dy, dx) / (Math.PI / 4)) * Math.PI / 4;
		var ux = Math.round(Math.cos(a));
		var uy = Math.round(Math.sin(a));

		// Length along the axis or both axes of the diagonal
		var d = snap((dx * ux + dy * uy) / (ux * ux + uy * uy));

		return new mxPoint(last.x + ux * d, last.y + uy * d);
	}
	else
	{
		return new mxPoint(snap(pt.x), snap(pt.y));
	}
};

/**
 * Returns true if a click at the given point in graph coordinates closes
 * the shape.
 */
PolygonTool.prototype.isClosing = function(x, y)
{
	if (this.points.length >= 3)
	{
		var first = this.getScreenPoint(this.points[0]);

		return this.getDistance(first, new mxPoint(x, y)) <= this.closeTolerance;
	}

	return false;
};

/**
 * Updates the end of the segment to the mouse.
 */
PolygonTool.prototype.updateCurrent = function()
{
	if (this.last != null && this.down == null)
	{
		this.closable = this.isClosing(this.last.x, this.last.y);
		this.current = (this.closable) ? this.points[0] : this.getPoint(
			this.last.x, this.last.y, this.last.shift, this.last.alt);
	}
};

/**
 * Adds the given corner unless it is within the tolerance of the last
 * point (eg. the second click of a double click).
 */
PolygonTool.prototype.addPoint = function(pt)
{
	var last = (this.points.length > 0) ? this.points[this.points.length - 1] : null;

	if (last == null || this.getDistance(this.getScreenPoint(last),
		this.getScreenPoint(pt)) > this.graph.tolerance)
	{
		this.points.push(pt);
	}
};

/**
 * Removes the last point.
 */
PolygonTool.prototype.removeLastPoint = function()
{
	if (this.down == null && this.points.length > 0)
	{
		this.points.pop();
		this.updateCurrent();
		this.updatePreview();
	}
};

/**
 * Handles a mouse down of the drawing.
 */
PolygonTool.prototype.mouseDown = function(me)
{
	if (!this.isEnabled())
	{
		this.cancel();
	}
	else
	{
		var evt = me.getEvent();
		var x = me.getGraphX();
		var y = me.getGraphY();

		this.last = {x: x, y: y, shift: mxEvent.isShiftDown(evt), alt: mxEvent.isAltDown(evt)};
		this.down = {x: x, y: y, closing: this.isClosing(x, y),
			point: this.getPoint(x, y, this.last.shift, this.last.alt)};
		this.stroke = null;
		this.updatePreview();

		// A corner or a stretch starts, unlike panning (Draw of Fusion collapses)
		this.graph.fireEvent(new mxEventObject('drawStrokeStarted'));
	}
};

/**
 * Handles a mouse move of the drawing. Moving the mouse further than the
 * tolerance with the button pressed starts a freehand stretch at the
 * corner of the mouse down.
 */
PolygonTool.prototype.mouseMove = function(me)
{
	var graph = this.graph;
	var evt = me.getEvent();
	var x = me.getGraphX();
	var y = me.getGraphY();

	if (graph.tooltipHandler != null)
	{
		graph.tooltipHandler.hide();
	}

	this.last = {x: x, y: y, shift: mxEvent.isShiftDown(evt), alt: mxEvent.isAltDown(evt)};

	if (this.down != null)
	{
		if (this.stroke == null && this.getDistance(new mxPoint(this.down.x, this.down.y),
			new mxPoint(x, y)) > graph.tolerance)
		{
			this.stroke = [this.down.point];
		}

		if (this.stroke != null)
		{
			var pt = this.getModelPoint(x, y);
			var prev = this.getScreenPoint(this.stroke[this.stroke.length - 1]);

			// Skips points closer than a pixel
			if (this.getDistance(prev, new mxPoint(x, y)) >= 1)
			{
				this.stroke.push(pt);
			}
		}
	}
	else
	{
		this.updateCurrent();
	}

	this.updatePreview();
};

/**
 * Handles a mouse up of the drawing: adds the corner of a click or the
 * simplified freehand stretch and closes the shape if it ends at the first
 * point.
 */
PolygonTool.prototype.mouseUp = function(me)
{
	if (this.down != null)
	{
		var down = this.down;
		var stroke = this.stroke;
		this.down = null;
		this.stroke = null;

		if (stroke != null)
		{
			stroke = this.simplify(stroke, this.simplifyTolerance / this.graph.view.scale);
			this.addPoint(stroke[0]);

			for (var i = 1; i < stroke.length; i++)
			{
				this.points.push(stroke[i]);
			}

			// A stretch that ends at the first point closes the shape
			var end = this.getScreenPoint(this.points[this.points.length - 1]);

			if (this.points.length > 3 && this.getDistance(end,
				this.getScreenPoint(this.points[0])) <= this.closeTolerance)
			{
				this.points.pop();

				if (this.finish(true))
				{
					return;
				}
			}
		}
		else if (down.closing)
		{
			if (this.finish(true))
			{
				return;
			}
		}
		else if (!this.isIgnoredClick(down))
		{
			this.addPoint(down.point);
		}
	}

	this.updateCurrent();
	this.updatePreview();
};

/**
 * Returns true if the given mouse down is the second click of a double
 * click on the first point of the shape that was just closed.
 */
PolygonTool.prototype.isIgnoredClick = function(down)
{
	return this.points.length == 0 && this.closedAt != null &&
		Date.now() < this.ignoreDblClickUntil && this.getDistance(
		this.getScreenPoint(this.closedAt), new mxPoint(down.x, down.y)) <=
		this.closeTolerance;
};

/**
 * Returns the given points simplified with the Ramer-Douglas-Peucker
 * algorithm for the given tolerance (iterative, as freehand stretches can
 * have many points).
 */
PolygonTool.prototype.simplify = function(pts, tolerance)
{
	if (pts.length < 3)
	{
		return pts.slice();
	}

	var keep = [];
	var stack = [[0, pts.length - 1]];
	var tol2 = tolerance * tolerance;
	keep[0] = true;
	keep[pts.length - 1] = true;

	while (stack.length > 0)
	{
		var range = stack.pop();
		var a = pts[range[0]];
		var b = pts[range[1]];
		var max = 0;
		var index = -1;

		for (var i = range[0] + 1; i < range[1]; i++)
		{
			var d = mxUtils.ptSegDistSq(a.x, a.y, b.x, b.y, pts[i].x, pts[i].y);

			if (d > max)
			{
				max = d;
				index = i;
			}
		}

		if (index >= 0 && max > tol2)
		{
			keep[index] = true;
			stack.push([range[0], index]);
			stack.push([index, range[1]]);
		}
	}

	var result = [];

	for (var i = 0; i < pts.length; i++)
	{
		if (keep[i])
		{
			result.push(pts[i]);
		}
	}

	return result;
};

/**
 * Inserts the shape and starts a new one. Returns false and keeps the shape
 * if there are not enough points (3 for a closed shape, 2 for an open
 * shape).
 */
PolygonTool.prototype.finish = function(closed)
{
	var pts = [];

	for (var i = 0; i < this.points.length; i++)
	{
		var p = this.points[i];

		if (pts.length == 0 || p.x != pts[pts.length - 1].x || p.y != pts[pts.length - 1].y)
		{
			pts.push(p);
		}
	}

	if (closed && pts.length > 1 && pts[0].x == pts[pts.length - 1].x &&
		pts[0].y == pts[pts.length - 1].y)
	{
		pts.pop();
	}

	this.down = null;
	this.stroke = null;

	if (pts.length < ((closed) ? 3 : 2))
	{
		this.updateCurrent();
		this.updatePreview();

		return false;
	}
	else
	{
		var cell = this.createCell(pts, closed);
		this.closedAt = (closed) ? pts[0] : null;
		this.reset();

		if (closed)
		{
			this.ignoreDblClickUntil = Date.now() + this.dblClickDelay;
		}

		if (this.isEnabled())
		{
			this.insertCell(cell);
		}

		return true;
	}
};

/**
 * Inserts the given shape in one undoable edit. The current style is
 * applied via cellsInserted as for freehand shapes, which are also not
 * selected.
 */
PolygonTool.prototype.insertCell = function(cell)
{
	var graph = this.graph;

	graph.model.beginUpdate();
	try
	{
		cell = graph.addCell(cell);
		graph.fireEvent(new mxEventObject('cellsInserted', 'cells', [cell]));
	}
	finally
	{
		graph.model.endUpdate();
	}
};

/**
 * Returns a new polygon for the given points in model units with the style
 * of PolygonDialog and the stroke color for new shapes: the coordinates are
 * normalized to the bounds of the points, which are the geometry relative
 * to the default parent.
 */
PolygonTool.prototype.createCell = function(pts, closed)
{
	var minX = pts[0].x;
	var minY = pts[0].y;
	var maxX = minX;
	var maxY = minY;

	for (var i = 1; i < pts.length; i++)
	{
		minX = Math.min(minX, pts[i].x);
		minY = Math.min(minY, pts[i].y);
		maxX = Math.max(maxX, pts[i].x);
		maxY = Math.max(maxY, pts[i].y);
	}

	var w = maxX - minX;
	var h = maxY - minY;

	var normalize = function(value, min, range)
	{
		return (range > 0) ? Math.round(((value - min) / range) * 100000) / 100000 : 0.5;
	};

	var coords = [];
	var curves = [];

	for (var i = 0; i < pts.length; i++)
	{
		coords.push([normalize(pts[i].x, minX, w), normalize(pts[i].y, minY, h)]);

		if (i > 0)
		{
			curves.push([]);
		}
	}

	// Straight lines get a size of 1 with the line in the middle
	var geo = new mxGeometry(minX - ((w > 0) ? 0 : 0.5), minY - ((h > 0) ? 0 : 0.5),
		Math.max(w, 1), Math.max(h, 1));
	var state = this.graph.view.getState(this.graph.getDefaultParent());

	if (state != null && state.origin != null)
	{
		geo.x -= state.origin.x;
		geo.y -= state.origin.y;
	}

	var style = 'shape=mxgraph.basic.polygon;polyCoords=' + JSON.stringify(coords) +
		';polyCurves=' + JSON.stringify(curves) + ';polyline=' +
		((closed) ? '0' : '1') + ';whiteSpace=wrap;html=1;';
	var color = this.getShapeStrokeColor();

	// Ignores values that would change other keys of the style
	if (color != null && /^[^;=]+$/.test(color))
	{
		style += 'strokeColor=' + color + ';';
	}

	var cell = new mxCell('', geo, style);
	cell.vertex = true;

	return cell;
};

/**
 * Returns the stroke color for new shapes, which may be default, or null
 * for the stroke color of the current style. This implementation returns
 * the color of the freehand tool (see FreehandWindow).
 */
PolygonTool.prototype.getShapeStrokeColor = function()
{
	return (this.graph.freehand != null) ?
		this.graph.freehand.getStrokeColor(true) : null;
};

/**
 * Returns the stroke color of the preview: the stroke color for new shapes
 * or of the current style, or the foreground color of the shapes.
 */
PolygonTool.prototype.getStrokeColor = function()
{
	var color = this.getShapeStrokeColor();

	if (color == null)
	{
		color = mxUtils.getValue(this.graph.currentVertexStyle,
			mxConstants.STYLE_STROKECOLOR, 'default');
	}

	return (color == 'default' || color == 'none' || color == 'inherit') ?
		this.graph.shapeForegroundColor : color;
};

/**
 * Paints the points, the stretch in progress and the segment to the mouse
 * in screen units in the overlay pane.
 */
PolygonTool.prototype.updatePreview = function()
{
	var graph = this.graph;

	if (this.active)
	{
		if (this.node == null)
		{
			this.node = document.createElementNS(mxConstants.NS_SVG, 'g');
			this.node.setAttribute('pointer-events', 'none');
			this.path = document.createElementNS(mxConstants.NS_SVG, 'path');
			this.path.setAttribute('fill', 'none');
			this.path.setAttribute('stroke-linejoin', 'round');
			this.path.setAttribute('stroke-linecap', 'round');
			this.node.appendChild(this.path);
			this.marker = document.createElementNS(mxConstants.NS_SVG, 'circle');
			this.marker.setAttribute('fill', mxConstants.HANDLE_FILLCOLOR);
			this.marker.setAttribute('stroke', mxConstants.HANDLE_STROKECOLOR);
			this.node.appendChild(this.marker);
		}

		if (this.node.parentNode != graph.view.getOverlayPane())
		{
			graph.view.getOverlayPane().appendChild(this.node);
		}

		var pts = this.points.slice();

		if (this.stroke != null)
		{
			pts = pts.concat(this.stroke);
		}
		else if (this.down != null)
		{
			pts.push((this.down.closing) ? this.points[0] : this.down.point);
		}
		else if (this.current != null)
		{
			pts.push(this.current);
		}

		var d = [];

		for (var i = 0; i < pts.length; i++)
		{
			var pt = this.getScreenPoint(pts[i]);
			d.push(((i == 0) ? 'M ' : 'L ') + Math.round(pt.x * 100) / 100 +
				' ' + Math.round(pt.y * 100) / 100);
		}

		var sw = parseFloat(mxUtils.getValue(graph.currentVertexStyle,
			mxConstants.STYLE_STROKEWIDTH, 1));

		this.path.setAttribute('d', (d.length > 1) ? d.join(' ') : 'M 0 0');
		this.path.setAttribute('visibility', (d.length > 1) ? 'visible' : 'hidden');
		this.path.style.stroke = this.getStrokeColor();
		this.path.setAttribute('stroke-width', Math.min(20, Math.max(1,
			((isNaN(sw)) ? 1 : sw) * graph.view.scale)));

		if (this.points.length > 0)
		{
			var first = this.getScreenPoint(this.points[0]);
			var closing = this.closable || (this.down != null && this.down.closing);
			this.marker.setAttribute('cx', Math.round(first.x * 100) / 100);
			this.marker.setAttribute('cy', Math.round(first.y * 100) / 100);
			this.marker.setAttribute('r', (closing) ? 6 : 4);
			this.marker.setAttribute('visibility', 'visible');
		}
		else
		{
			this.marker.setAttribute('visibility', 'hidden');
		}
	}
};

/**
 * Tie mode of the freehand window (see FreehandWindow) and Draw a tie of
 * Simple Modern (see start). Dragging a line across connectors ties them
 * where the line crosses them (see Graph.bundleEdgesAcross) and selects the
 * new tie. The tool keeps drawing until it is stopped. Changes of the
 * drawing state fire a tieToolStateChanged event on the graph.
 *
 * The line is painted in screen units in the overlay pane. The mouse events
 * of the drawing are consumed before the handlers of the graph see them,
 * except for panning gestures (space, right or middle button, pinch).
 */
var TieTool = function(editorUi)
{
	this.editorUi = editorUi;
	this.graph = editorUi.editor.graph;
	this.init();
};

/**
 * Specifies if the tool is drawing.
 */
TieTool.prototype.active = false;

/**
 * Color of the line and of the highlights of the connectors it crosses.
 */
TieTool.prototype.color = '#e0443e';

/**
 * Installs the listeners of the tool, which do nothing while it is not
 * drawing.
 */
TieTool.prototype.init = function()
{
	var graph = this.graph;
	var tool = this;

	graph.addListener(mxEvent.FIRE_MOUSE_EVENT, mxUtils.bind(this, function(sender, evt)
	{
		if (this.active)
		{
			var me = evt.getProperty('event');

			if (evt.getProperty('eventName') == mxEvent.MOUSE_DOWN)
			{
				this.panning = this.isPanningEvent(me);

				if (this.panning)
				{
					this.reset();
				}
			}

			if (!this.panning)
			{
				me.consume();
			}
		}
	}));

	graph.addMouseListener(
	{
		mouseDown: mxUtils.bind(this, function(sender, me)
		{
			if (this.active && !this.panning)
			{
				this.first = new mxPoint(me.getGraphX(), me.getGraphY());
				this.current = this.first;
				this.updatePreview();

				// A tie line starts, unlike panning (Draw of Fusion collapses)
				graph.fireEvent(new mxEventObject('drawStrokeStarted'));
			}
		}),
		mouseMove: mxUtils.bind(this, function(sender, me)
		{
			if (this.active && !this.panning && this.first != null)
			{
				this.current = new mxPoint(me.getGraphX(), me.getGraphY());
				this.updatePreview();
			}
		}),
		mouseUp: mxUtils.bind(this, function(sender, me)
		{
			if (this.active && !this.panning && this.first != null)
			{
				var p0 = this.first;
				var p1 = new mxPoint(me.getGraphX(), me.getGraphY());
				this.reset();

				if (graph.isEnabled() && !graph.isCellLocked(graph.getDefaultParent()))
				{
					var tie = graph.bundleEdgesAcross(p0, p1);

					if (tie != null)
					{
						graph.setSelectionCell(tie);

						// Draws one tie (see start)
						if (this.once)
						{
							this.cancel();
						}
					}
				}
			}

			this.panning = false;
		})
	});

	// Double clicks are ignored while drawing. Wraps the double click handler
	// as it inserts text or shows the shape picker before firing the double
	// click event.
	var graphDblClick = graph.dblClick;

	graph.dblClick = function(evt, cell)
	{
		if (tool.active)
		{
			mxEvent.consume(evt);
		}
		else
		{
			graphDblClick.apply(this, arguments);
		}
	};

	// A touch that rests before it moves draws (tap and hold would start a
	// rubberband or change the selection)
	var graphTapAndHold = graph.tapAndHold;

	graph.tapAndHold = function(me)
	{
		if (!tool.active)
		{
			graphTapAndHold.apply(this, arguments);
		}
	};

	graph.addListener(mxEvent.ESCAPE, mxUtils.bind(this, function()
	{
		this.cancel();
	}));

	graph.addListener('freehandStateChanged', mxUtils.bind(this, function()
	{
		if (graph.freehand != null && graph.freehand.isDrawing())
		{
			this.cancel();
		}
	}));

	graph.getModel().addListener(mxEvent.CHANGE, mxUtils.bind(this, function(sender, evt)
	{
		var changes = (this.active) ? evt.getProperty('edit').changes : [];

		for (var i = 0; i < changes.length; i++)
		{
			if (changes[i] instanceof mxRootChange)
			{
				this.cancel();
				break;
			}
		}
	}));

	// Hides the hover icons while drawing
	var hoverIcons = this.editorUi.hoverIcons;

	if (hoverIcons != null)
	{
		var hoverIconsIsResetEvent = hoverIcons.isResetEvent;

		hoverIcons.isResetEvent = function()
		{
			return tool.active || hoverIconsIsResetEvent.apply(this, arguments);
		};
	}
};

/**
 * Returns true if the tool is drawing.
 */
TieTool.prototype.isActive = function()
{
	return this.active;
};

/**
 * Returns true if the given mouse event starts a panning gesture.
 */
TieTool.prototype.isPanningEvent = PolygonTool.prototype.isPanningEvent;

/**
 * Specifies if the tool stops after the first tie (see start).
 */
TieTool.prototype.once = false;

/**
 * Starts drawing and stops the freehand and the polygon tool. If once is
 * true, the tool stops after the first line that ties connectors (a line
 * that ties none keeps it drawing).
 */
TieTool.prototype.start = function(once)
{
	var graph = this.graph;

	if (!this.active && graph.isEnabled())
	{
		this.once = once == true;

		if (graph.freehand != null && graph.freehand.isDrawing())
		{
			graph.freehand.stopDrawing();
		}

		if (this.editorUi.polygonTool != null)
		{
			this.editorUi.polygonTool.cancel();
		}

		graph.stopEditing(false);
		graph.clearSelection();

		if (this.editorUi.hoverIcons != null)
		{
			this.editorUi.hoverIcons.reset();
		}

		this.panning = false;
		this.active = true;
		graph.container.classList.add('geFreehandMode');
		graph.fireEvent(new mxEventObject('tieToolStateChanged'));
	}
};

/**
 * Removes the line of the current drawing.
 */
TieTool.prototype.reset = function()
{
	this.first = null;
	this.current = null;
	this.updatePreview();
};

/**
 * Stops drawing.
 */
TieTool.prototype.cancel = function()
{
	if (this.active)
	{
		this.active = false;
		this.reset();

		if (this.graph.container != null)
		{
			this.graph.container.classList.remove('geFreehandMode');
		}

		this.graph.fireEvent(new mxEventObject('tieToolStateChanged'));
	}
};

/**
 * Stops drawing when the editor is destroyed.
 */
TieTool.prototype.destroy = function()
{
	this.cancel();
};

/**
 * Paints the line from the first to the current point and highlights the
 * connectors that it crosses.
 */
TieTool.prototype.updatePreview = function()
{
	var graph = this.graph;

	this.highlights = graph.updateTieHighlights(this.highlights,
		this.first, this.current, this.color);

	if (this.first != null && this.current != null)
	{
		if (this.node == null)
		{
			this.node = document.createElementNS(mxConstants.NS_SVG, 'path');
			this.node.setAttribute('fill', 'none');
			this.node.setAttribute('stroke', this.color);
			this.node.setAttribute('stroke-width', '2');
			this.node.setAttribute('stroke-dasharray', '6 4');
			this.node.setAttribute('stroke-linecap', 'round');
			this.node.setAttribute('pointer-events', 'none');
		}

		if (this.node.parentNode != graph.view.getOverlayPane())
		{
			graph.view.getOverlayPane().appendChild(this.node);
		}

		this.node.setAttribute('d', 'M ' + Math.round(this.first.x * 100) / 100 + ' ' +
			Math.round(this.first.y * 100) / 100 + ' L ' + Math.round(this.current.x * 100) / 100 +
			' ' + Math.round(this.current.y * 100) / 100);
	}
	else if (this.node != null)
	{
		if (this.node.parentNode != null)
		{
			this.node.parentNode.removeChild(this.node);
		}

		this.node = null;
	}
};
