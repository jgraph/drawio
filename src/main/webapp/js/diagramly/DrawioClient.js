/**
 * Copyright (c) 2006-2017, JGraph Holdings Ltd
 * Copyright (c) 2006-2017, draw.io AG
 */
DrawioClient = function(editorUi, cookieName)
{
	mxEventSource.call(this);

	this.ui = editorUi;
	this.cookieName = cookieName;
	this.token = this.getPersistentToken();
};

// Extends mxEventSource
mxUtils.extend(DrawioClient, mxEventSource);

/**
 * Token for the current user.
 */
DrawioClient.prototype.token = null;

/**
 * Token for the current user.
 */
DrawioClient.prototype.user = null;

/**
 * Authorizes the client, gets the userId and calls <open>.
 */
DrawioClient.prototype.setUser = function(user)
{
	this.user = user;
	this.fireEvent(new mxEventObject('userChanged'));
};

/**
 * Authorizes the client, gets the userId and calls <open>.
 */
DrawioClient.prototype.getUser = function()
{
	return this.user;
};

/**
 * 
 */
DrawioClient.prototype.clearPersistentToken = function()
{
	if (isLocalStorage)
	{
		localStorage.removeItem('.' + this.cookieName);
		sessionStorage.removeItem('.' + this.cookieName);
	}
	else if (typeof(Storage) != 'undefined')
	{
		var expiration = new Date();
		expiration.setYear(expiration.getFullYear() - 1);
		document.cookie = this.cookieName + '=; expires=' + expiration.toUTCString();
	}
};

/**
 * Authorizes the client, gets the userId and calls <open>.
 */
DrawioClient.prototype.getPersistentToken = function(trySessionStorage)
{
	var token = null;
	
	if (isLocalStorage)
	{
		token = localStorage.getItem('.' + this.cookieName);
		
		if (token == null && trySessionStorage)
		{
			token = sessionStorage.getItem('.' + this.cookieName);
		}
	}
	
	if (token == null && typeof(Storage) != 'undefined')
	{
		var cookies = document.cookie;
		var name = this.cookieName + '=';
		var start = cookies.indexOf(name);
	
		if (start >= 0)
		{
			start += name.length;
			var end = cookies.indexOf(';', start);
		    
			if (end < 0)
			{
				end = cookies.length;
			}
	
			var value = cookies.substring(start, end);
			token = (value.length > 0) ? value : null;
			
			if (token != null && isLocalStorage)
			{
				// Moves to local storage
				var expiry = new Date();
				expiry.setYear(expiry.getFullYear() - 1);
				document.cookie = name + '; expires=' + expiry.toUTCString();
				localStorage.setItem('.' + this.cookieName, token);
			}
		}
	}
	
	return token;
};

/**
 * Authorizes the client, gets the userId and calls <open>.
 */
DrawioClient.prototype.setPersistentToken = function(token, sessionOnly)
{
	try
	{
		if (token != null)
		{
			if (isLocalStorage)
			{
				if (sessionOnly)
				{
					sessionStorage.setItem('.' + this.cookieName, token);
				}
				else 
				{
					localStorage.setItem('.' + this.cookieName, token);
				}
			}
			else if (typeof(Storage) != 'undefined')
			{
				var expiration = new Date();
				expiration.setYear(expiration.getFullYear() + 10);
				var cookie = this.cookieName + '=' + token + '; path=/' + (sessionOnly? '' : '; expires=' + expiration.toUTCString());
		
				if (document.location.protocol.toLowerCase() == 'https:')
				{
					cookie = cookie + ';secure';
				}
		
				document.cookie = cookie;
			}
		}
		else
		{
			this.clearPersistentToken();
		}
	}
	catch (e)
	{
		this.ui.handleError(e);
	}
};

/**
 * Returns the path of the redirect URI as an OAuth state parameter if the app
 * is deployed under a sub-path (eg. '&path=/drawio/google') so that the server
 * sends the same redirect URI when it exchanges the code. Returns an empty
 * string at the root, where the server uses the service path.
 */
DrawioClient.prototype.getRedirectPathState = function()
{
	var path = new URL(this.redirectUri, window.location.href).pathname;

	// Same pattern as AbsAuth so that no other state parameters can be added
	return (path.lastIndexOf('/') > 0 && /^(\/[A-Za-z0-9_~-][A-Za-z0-9._~-]*)+$/.test(path)) ?
		'&path=' + path : '';
};

/**
 * Returns the function for the Authorize button of a sign-in dialog, which
 * calls fn with the state for the sign-in window, followed by the arguments
 * of the dialog. The auth server takes every state once, so the given state is
 * for the first window and each window after it gets a new one. Browsers only
 * open a window in the click, so it is opened before the request with the
 * given name and the features of the optional getFeatures, and fn loads its URL
 * by this name. isActive returns false if the dialog was closed.
 */
DrawioClient.prototype.createAuthorizeFn = function(state, name, getFeatures, isActive, fn)
{
	var pending = false;

	return mxUtils.bind(this, function(remember, authSuccess)
	{
		if (state != null)
		{
			var firstState = state;
			state = null;
			fn(firstState, remember, authSuccess);
		}
		else if (!pending)
		{
			pending = true;
			var win = window.open('about:blank', name, (getFeatures != null) ? getFeatures() : '');

			var closeWindow = function()
			{
				if (win != null)
				{
					win.close();
				}
			};

			var failed = mxUtils.bind(this, function()
			{
				pending = false;
				closeWindow();

				if (isActive())
				{
					this.ui.handleError({message: mxResources.get('serviceUnavailableOrBlocked')});
				}
			});

			var req = new mxXmlRequest(this.redirectUri + '?getState=1', null, 'GET');

			req.send(function(req)
			{
				if (req.getStatus() < 200 || req.getStatus() > 299)
				{
					failed();
				}
				else if (isActive())
				{
					pending = false;
					fn(req.getText(), remember, authSuccess);
				}
				else
				{
					closeWindow();
				}
			}, failed);
		}
	});
};

/**
 * Returns the function for the sign-in popup of the given state, which passes
 * the auth info and the popup to callback. If the browser did not keep the state
 * cookie (this window is in a cross-site iframe), the popup passes the code
 * instead if the state has relay=1, and this window exchanges it if the state
 * is its own. Anyone can get a state, so the auth worker only accepts a state
 * without its cookie from this request, which has the cookies of this window.
 * The auth info is null if the sign-in failed or was declined, and the state
 * of a declined sign-in without its cookie is passed in token.
 */
DrawioClient.prototype.createAuthCallback = function(state, callback)
{
	var fn = function(authInfo, authWindow)
	{
		// GitHub answers a code that it refuses with status 200 and an error
		callback((authInfo != null && authInfo.access_token != null) ? authInfo : null, authWindow);
	};

	return mxUtils.bind(this, function(authInfo, authWindow, token)
	{
		if (authInfo != null && authInfo.authCode != null)
		{
			if (authInfo.token === state)
			{
				var req = new mxXmlRequest(this.redirectUri + '?code=' + encodeURIComponent(authInfo.authCode) +
					'&state=' + encodeURIComponent(authInfo.state), null, 'GET');

				req.setRequestHeaders = function(request, params)
				{
					request.setRequestHeader('X-Auth-Code-Exchange', '1');
				};

				req.send(function(req)
				{
					var newAuthInfo = null;

					if (req.getStatus() >= 200 && req.getStatus() <= 299)
					{
						try
						{
							newAuthInfo = JSON.parse(req.getText());
						}
						catch (e)
						{
							// Handled below
						}
					}

					fn(newAuthInfo, authWindow);
				}, function()
				{
					fn(null, authWindow);
				});
			}
			else if (authWindow != null)
			{
				// A sign-in that this window did not start
				authWindow.close();
			}
		}
		else if (authInfo == null && token != null && token !== state)
		{
			// A declined sign-in that this window did not start
			if (authWindow != null)
			{
				authWindow.close();
			}
		}
		else if (authInfo != null && authInfo.stateByValue)
		{
			// Tokens for a state without relay=1, which this window did not start
			if (authWindow != null)
			{
				authWindow.close();
			}
		}
		else
		{
			fn(authInfo, authWindow);
		}
	});
};
