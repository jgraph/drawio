/**
 * Copyright (c) 2006-2024, JGraph Holdings Ltd
 * Copyright (c) 2006-2024, draw.io AG
 */

//Add a closure to hide the class private variables without changing the code a lot
(function()
{

var _token = null;
var _idToken = null;
var pickers = {};

window.DriveClient = function(editorUi, isExtAuth)
{
	if (isExtAuth == null && window.urlParams != null && window.urlParams['extAuth'] == '1')
	{
		isExtAuth = true;
	}
	
	mxEventSource.call(this);
	
	DrawioClient.call(this, editorUi, 'gDriveAuthInfo');

	this.isExtAuth = isExtAuth;
	/**
	 * Holds a reference to the UI. Needed for the sharing client.
	 */
	this.ui = editorUi;
	
	// New mime type for XML files
	this.xmlMimeType = 'application/vnd.jgraph.mxfile';
	this.mimeType = 'application/vnd.jgraph.mxfile.realtime';
	
	// Reading files now possible with no initial click in drive
	//TODO In teams we do auth using editor app, we need to support viewer only app also
	if (this.ui.editor.chromeless && !this.ui.editor.editable && urlParams['rt'] != '1' && urlParams['extAuth'] != '1')
	{
		// Uses separate name for the viewer auth tokens
		this.cookieName = 'gDriveViewerAuthInfo';
		this.token = this.getPersistentToken();
	}

	this.appId = window.DRAWIO_GOOGLE_APP_ID || '671128082532';
	this.clientId = window.DRAWIO_GOOGLE_CLIENT_ID || '671128082532-jhphbq6d0e1gnsus9mn7vf8a6fjn10mp.apps.googleusercontent.com';
	
	// Also lists .drawio files uploaded as octet-stream or XML, .drawio.png and
	// .drawio.svg files and Visio files, which getFile opens or converts
	this.mimeTypes = this.xmlMimeType + ',application/mxe,application/mxr,' +
		'application/vnd.jgraph.mxfile.realtime,application/vnd.jgraph.mxfile.rtlegacy,' +
		'application/octet-stream,application/xml,text/xml,image/png,image/svg+xml,' +
		'application/vnd.visio,application/vnd.visio2013,application/vnd.ms-visio.drawing';
	
	var authInfo = JSON.parse(this.token);
	
	if (authInfo != null && authInfo.current != null)
	{
		this.userId = authInfo.current.userId;
		this.authCalled = false;
	}
};

// Extends mxEventSource
mxUtils.extend(DriveClient, mxEventSource);

// Extends DrawioClient
mxUtils.extend(DriveClient, DrawioClient);

DriveClient.prototype.redirectUri = window.DRAWIO_SERVER_URL + 'google';
DriveClient.prototype.licenseUrl = '/ws/license';

/**
 * Endpoint of the ws worker that answers the settings of the user's
 * organization (getOrgSettings).
 */
DriveClient.prototype.orgSettingsUrl = '/ws/settings';
DriveClient.prototype.GDriveBaseUrl = 'https://www.googleapis.com/drive/v2';
DriveClient.prototype.GDriveV3BaseUrl = 'https://www.googleapis.com/drive/v3';

/**
 * OAuth 2.0 scopes for installing Drive Apps. With userinfo.email, Google
 * puts the verified email address into the ID token, whose domain the licence
 * endpoint counts users under (App.reportDriveUse). drive.appdata is draw.io's
 * hidden folder in the user's Drive, where the usage marker remembers that
 * the user was counted this month (getUsageMarker). Sign-ins from before
 * these scopes don't have them until the user grants them.
 */
DriveClient.prototype.scopes = ['https://www.googleapis.com/auth/drive.file',
								'https://www.googleapis.com/auth/drive.install',
								'https://www.googleapis.com/auth/userinfo.profile',
								'https://www.googleapis.com/auth/userinfo.email',
								'https://www.googleapis.com/auth/drive.appdata'];

/**
 * Name of the usage marker in the user's app data folder (getUsageMarker).
 */
DriveClient.prototype.usageMarkerName = 'drawio-usage';

/**
 * Contains the hostname of the old app.
 */
DriveClient.prototype.allFields = 'kind,id,parents,headRevisionId,etag,title,mimeType,modifiedDate,' +
	'editable,copyable,canComment,labels,properties,downloadUrl,webContentLink,userPermission,fileSize';

/**
 * Fields required for catchin up.
 * 
 * TODO: Limit to etag and ekey property only
 */
DriveClient.prototype.catchupFields = 'etag,headRevisionId,modifiedDate,properties(key,value)';

/**
 * Specifies if thumbnails should be enabled. Default is true.
 * LATER: If thumbnails are disabled, make sure to replace the
 * existing thumbnail with the placeholder only once.
 */
DriveClient.prototype.enableThumbnails = true;

/**
 * Specifies the width for thumbnails. Default is 1000. This value
 * must be between 220 and 1600.
 */
DriveClient.prototype.thumbnailWidth = 1000;

/**
 * The maximum number of bytes per thumbnail. Default is 2000000.
 */
DriveClient.prototype.maxThumbnailSize = 2000000;

/**
 * Defines the base64url PNG to be used if no thumbnail was generated
 * (including the case where thumbnails are disabled).
 */
DriveClient.prototype.placeholderThumbnail = 'iVBORw0KGgoAAAANSUhEUgAAAJYAAACWCAMAAAAL34HQAAACN1BMVEXwhwXvhgX4iwXzhwXgbQzvhgXhbAzocgzqcwzldAoAAADhbgvjcQnmdgrlbgDwhgXsfwXufgjwhgXwgQfziAXxgADibgz4iwX4jAX3iwTpcwr1igXoewjsfgj3igX4iwXqcQv4jAX3iwXtfQnndQrvhAbibArwhwXgbQz//////v39jwX6jQX+/v7fagHfawzdVQDwhADgbhPgbhXwhwPocQ3uvKvwiA/faQDscgzxiAT97+XgciTgcSP6jAXgbQ3gcCHwiRfpcQzwhwfeXQD77ef74NLvhgTvegD66uPgbAf66+TvfADwjCzgcCfwiSD67ObhcjjwiBHhczvwiyrgbxj///777ujgcSHgcB/xiRzgbhveWgDeVwDhdEDgbRDqfgffYgDfXwD97+bvfQDxiz7//vvwiRr118rrcgztggbfZgDfZAD++PT98+3gbBPsgAb99vD33tPgcB7icAvuhAX//Pn66N/00sTyy7vuuqbjekLwhwzkcgr88er449n++vfutp/kh1vgcBvhbwvmdwnwgwDwgADeWQD87eLxxrTssJjqpIf0roHmjWTkhFP759n63czvvanomnjnlHDhczD22cr4y6/wwa/3xKX2wJ3rqpH0tY7qp4vpnoDymlbjf0vxjjntcwzldAroegj/kgX12s7518PzqnnnkWfynmLieUjpewjrdAD40Lj1uZTzpm3idTbiciLydQzzfwnyiQTsfgD3xqnzp3TxlkzgbCrdTwDdSwBLKUlNAAAAJ3RSTlP8/b2X/YH8wb+FAIuIggJbQin5opAM9+a/ubaubyD78NjSyr2WgRp4sjN4AAAI70lEQVR42u2cZ38SQRDGT8WGvfde4E4BxVMRRaKiUURRlJhQRDCCSgQVO/bee++9994+nMt5ywoezFJd/fm8uITi3p9n5mbYkcCpO6rVnVu2YEXd+3dRIySuo7pLv4GjGNKg7j3UHTl1l14PajmG9OFBnx7Ird4PumpYEtf1QXc112l0M7OGKXEfeg3guo3iNIyJG92Jaz61mYYxcaNacs1H/8f6j6X5j1WI/mMVIsawRFEzI49SjwOqAJa43emclk8Rp2c7AFZ+LDGyvXE2kmO2Q1Lq17RSd6ND48QIwFVuLNHTOPbEpTOz8ujMpccHGz0AV5mxIo4TpwUeUPj0YwfAVVYs0Tn7VZjnBUA8v+n6CyfERY8FR/DEJj7MQ6oL85vOvfDUAsuVC8s19s5yXuAppOPnvPk4EeSCsehCeBVTwVzHfE6RcFUQa4an8Qw91kpbw2oz4aoc1sSxniO0WAI/J24wriabmEpizZtM79bc+fr4/tUarEpiLabGElJYRsOGjbJfjGDpJCxtmosRLOEnVpqLESzZLYlLg65H1rAkLo2GESwcROwXI1jELcS1Y6OGQSzEVaupZQJLDiLhYtCtFBcbbslYhOueqKllDwtzwVhTq4RFuBh0C3EdEBl0C3OBWNUrEISLvSD+5GLQLYmLoSqfwcUiFuaqzhYDxiJc981lxqqdVsCGbHPcQLBgrtK3rwLt9tWqhblKxxI9hW3267U5ZHhuBrCKzXl4NIJTS5FrmbmMWGIEDZIouOp0/O6boYQ2jxBXWcdu13fzRILuF/2Ku+aGr96uBbhALHo5Z38+XcfXyVRZVx/+Ed513ldDCCCu0rFE0Xlo2mu5TAj8ki0XV0q6ePHilhi+d/15b9ACQGGusg3AFzc+XSMBCPzu89+CNlnB7zfD8t1z4iaLXUvDVT6sGdMOnv5pi47f6r9Qk9YF3xZ0l8S11UfMArlgLMpZM6bamYy6rWnta9q7TrZrzZPgPgoqg3atubY8WK6D8lQXHfb4p/wSK7vFfxmxSsAPQ96AlZ4LxoLNeompdkUDGQVznL5mLr4ar5ESD3PBWHA9fbpbjlT4pq1Bm6H6w9dwfOd69ePouNDYt3S3ULPGZ96S3YqtAW/Tepz1E8bgAANc+xEXhAX36ut1cslcd6rJq81SIvgEe7lmL3kY5iqxVYvOI9isswp22KeMOcrriJlWai5giwHl+yec73Ma9Mbfz+qOJndKz6hLpR5V1uPxavFuTTt0K1XfpbNeO0wKeUaR2IPBN5sMRlqu1eY8bsFmPeIFUpi0CjIGTLvSZY2EGeYSi3VL9Dgeb0I+SQl9MlcZT4TObZKzfmfS5NZSx1GsLQ5r+8Sxp7ERR/1TtDlUn2qNuGXCrZGM5URlLDiEVzDVkje5fdjXdDsm27XpXChBz4XG0UpYcDOMYaxjGc3wtyJxFtu1PohaI71f2K2imqEONcN4nrMZ9TWbMf81wg9z3VNwC26Gr3enY4ObobLqbccFefuz5AKONpVfzQp2y3NoVvrN32GLNl9orA22lTiM+Nqg5CJY1DueOjkwsdtNgAP7gidR2SWVhFqt3o9QwoKHIuiwDcwX+xT/UWztSlvCaqXGmtQBY1GadQmfh6anuE0XlkhhRFs3tGGkd+tuIVhiJN0M+brj0mlAu46lX0bcbizVLbgZrgwl4JhYA+NQa9TJQUetsSJYHscJvAVct7eJKoUbQudxPYmdirqzsYsIojhjoitD01yadH287J+vpZF1/uGt2K4ttinjshQo2C2XMzI2U64X6WY4tyZq99a7wZS3eA3BpNyrUPn1x00Z0uM1ACzilOfg7EN3VmRo8dN16WYYerYw6G9qCOSDCjQ0jQkufRbalt65LVyapaA/2mClxhK3Rxy3rsyavDxDR/DL5sMLFiyYu/7sXps7z8VldPv2Xl6PnjlTwOOuJQuytH7CXpvXCOQWoZrYeHWd4nw2Q+v22OLGnFSG0Nk1PCi0xjgjpVvTGi8hht9F+ARBGq8dtXmtOSLoDm1FhUSHnihkTecESalHkPAaWVhtFbA8jqvQGBmbt8fWkKtNn0Xw9GvAWK6DX9bBVHjzqtyvvcG9a+jXyC5oKoKV/a4YFG7Yij2ofszlgtaA3ZoRwW+pIOH3w0qZFURNh3oNtKsDsAr9LNvMC0pj93H6hTPpX9ocg8FIgTVvcgFYC03jFLBMi6ix0MDAoi8/lh7Cgt2q0VfNrSX0ayhjTa2IW0tKdotNrMq4NbPkILKZW+xdiSoGgshogfh7Ul7FcIEoFevfrPLC3+XWf6y/CEvHZoFQqlts9sQigqjLxFpQCJauakFcsqhKPXH79rGb6bE2B5Qmu0b91zn0WJtN8Wys9tgtIqfjEf2SWw7XKI8gHuKQ0X0eDsQSI44TaGBN6dYN5dlI/eFj9I7f8GWtoUJYOIgkiq6Ds/gw5T7dZDUqTrfscbLbB9eIB7JmEKsUgiii/4uO8ToBfJlhfif5tEGWEsGTMT4Mr6HDa0BBlP5Y88lcnkdkCtLhnyjMM0+Gcn2WzW6xnd/J8zn+LZq4SUeEvUBaA8LCs6Tk1p1AetXt3JoMWexWZSyr3RK6vSUGrRHbmkRUVgCLpP1HW/L4tgl5tO140mdKKFFhrkTUdxta4xleA8DCXC6n/vCYvPJFa9zAWL4m6qNaA8IiqjW73lreWnJrSj0AJYFZpvwq6RZRzjVUGEtB5tX7DdoqCXaL+PXHuEjdYsuvVqva4Sqv6NdabdW4YLeIKsoFYzHGhYPIGBd2izGuVpPaSVgAV7VEsOQgsuUXdosxLuwWxLVMW0WRK5ExLiiIpN4vq2YYVTiIbPmFgii5xRiXimCBqmIcVSS3WMqvdMqz5VcKqzdKeca4UrnVT/ryR6bi2Opuf64TwYJlfl4FLqu2Zxeux5BRXZnisvZ8103NqTtzoziuGa24+wZVRdVK9W7wyNSX1nYeOmrU6JSmjp6KhH5BR+kGvk++Ld0c/X66rPH4SEQeGl+kpq8a33eAumPqK347durWpzm9hrWhUevi1Hd4ZzVC+gGMHY0TYnDOYwAAAABJRU5ErkJggg=='.replace(/\+/g, '-').replace(/\//g, '_');

/**
 * Mime type for the paceholder thumbnail.
 */
DriveClient.prototype.placeholderMimeType = 'image/png';

/**
 * Executes the first step for connecting to Google Drive.
 */
DriveClient.prototype.libraryMimeType = 'application/vnd.jgraph.mxlibrary';

/**
 * Contains the hostname of the new app.
 */
DriveClient.prototype.newAppHostname = 'app.diagrams.net';

/**
 * Executes the first step for connecting to Google Drive.
 */
DriveClient.prototype.extension = '.drawio';

/**
 * Interval for updating the access token.
 */
DriveClient.prototype.tokenRefreshInterval = 0;

/**
 * Interval for updating the access token.
 */
DriveClient.prototype.lastTokenRefresh = 0;

/**
 * Part of the lifetime of an access token after which it is renewed: by the
 * timer, and when the tab is shown or gets the focus. Default is 0.9.
 */
DriveClient.prototype.tokenRenewalRatio = 0.9;

/**
 * Delay in ms of the first retry after a silent renewal that failed without
 * a definite answer (see isRefreshTokenRejected). Each further failure
 * doubles it up to tokenRenewalMaxDelay, with a jitter of +/-25 % so that the
 * tabs spread out. Default is 15 s.
 */
DriveClient.prototype.tokenRenewalBackoff = 15000;

/**
 * Longest delay in ms between the retries of a silent renewal. Default is 15 min.
 */
DriveClient.prototype.tokenRenewalMaxDelay = 900000;

/**
 * Number of retries of a silent renewal by the timer, after which only the
 * focus, the visibility, another tab or a request renew. Default is 10
 * (about 1.5 h with the defaults above).
 */
DriveClient.prototype.tokenRenewalMaxRetries = 10;

/**
 * Time in ms after which a silent renewal without an answer counts as
 * failed, and that a renewal waits for or holds the lock of the state cookie
 * (see withTokenLock). Default is 30 s.
 */
DriveClient.prototype.tokenRenewalTimeout = 30000;

/**
 * Number of silent renewals that failed in a row.
 */
DriveClient.prototype.tokenRenewalFailures = 0;

/**
 * Name of the BroadcastChannel on which the tabs of this origin say that they
 * got a new token, so that the others renew theirs with the refresh token in
 * the cookie. The token itself is never sent.
 */
DriveClient.prototype.tokenChannelName = 'drawio-drive-auth';

/**
 * Name of the Web Lock that a silent renewal holds from its state to the
 * answer, and a sign-in while it gets its state. Until Nov 2026 the auth
 * worker kept the state of a sign-in in one cookie for all tabs
 * (__Host-auth-state-google), so the state of a second renewal replaced that
 * of the first one, whose refresh got a 401. The worker and AbsAuth.java keep
 * a cookie for each pending state now (the worker 3 for Google, see
 * PROVIDERS in src/main/server/workers/auth/core.mjs, AbsAuth.java 8 for each
 * service); the lock stays for the servers before that (a self-hosted servlet
 * that is not updated, a rollback of the worker).
 */
DriveClient.prototype.tokenLockName = 'drawio-auth-state-google';

/**
 * Longest wait in ms of a sign-in for the lock (tokenLockName) before it
 * gets its state without it, so that its window still opens within the time
 * that browsers allow after the click.
 */
DriveClient.prototype.tokenSignInWait = 2000;

/**
 * Counts the tokens of this client (updateAuthInfo), so that the answer of
 * a refresh knows if a newer token arrived meanwhile.
 */
DriveClient.prototype.tokenGeneration = 0;

/**
 * Counts the sign-ins to the account of this tab in other tabs
 * (tokenChannelName), each of which may have put a new refresh token in the
 * cookie, so that the rejection of a refresh that was sent before does not
 * sign out (see authorizeStep2).
 */
DriveClient.prototype.tokenSignInsElsewhere = 0;

/**
 * Time of the last failed silent renewal (Date.now), 0 for none.
 */
DriveClient.prototype.tokenRenewalFailed = 0;

/**
 * Start of the text of the auth worker's 400 for a refresh without a refresh
 * token for the account in its cookie (auth.mjs).
 */
DriveClient.prototype.refreshTokenMissing = 'Error: Third-party cookies may be blocked';

/**
 * Executes the first step for connecting to Google Drive.
 */
DriveClient.prototype.maxRetries = 5;

/**
 * Executes the first step for connecting to Google Drive.
 */
DriveClient.prototype.staleEtagMaxRetries = 4;

/**
 * Executes the first step for connecting to Google Drive.
 */
DriveClient.prototype.coolOff = 1000;

/**
 * Executes the first step for connecting to Google Drive.
 */
DriveClient.prototype.mimeTypeCheckCoolOff = 60000;

/**
 * Executes the first step for connecting to Google Drive.
 */
DriveClient.prototype.user = null;


/**
 * Authorizes the client, gets the userId and calls <open>.
 */
DriveClient.prototype.setUser = function(user)
{
	this.user = user;
	
	if (this.user == null)
	{
		this.userId = null;
		this.tokenRenewalFailures = 0;
		
		if (this.tokenRefreshThread != null)
		{
			window.clearTimeout(this.tokenRefreshThread);
			this.tokenRefreshThread = null;
		}
	}
	else
	{
		this.userId = user.id;
	}
	
	this.fireEvent(new mxEventObject('userChanged'));
};

DriveClient.prototype.setUserId = function(userId)
{
	this.userId = userId;
	
	if (this.user != null && this.user.id != this.userId)
	{
		this.user = null;
	}
};
/**
 * Authorizes the client, gets the userId and calls <open>.
 */
DriveClient.prototype.getUser = function()
{
	return this.user;
};

DriveClient.prototype.getUsersList = function()
{
	var users = [];
	var authInfo = JSON.parse(this.getPersistentToken(true));
	var curUserId = null;
	
	if (authInfo != null)
	{
		if (authInfo.current != null)
		{
			curUserId = authInfo.current.userId;
			users.push(authInfo[curUserId].user);
			users[0].isCurrent = true;
			
		}
		
		for (var id in authInfo)
		{
			if (id == 'current' || id == curUserId) continue;
			
			users.push(authInfo[id].user);
		}
	}
	return users;
};

/**
 * The stores of the Google accounts of the app on an origin: the editor's and
 * the read-only viewer's (the constructor). Both have the same client ID, so
 * their accounts share the token cookies of the auth worker and servlet.
 */
DriveClient.authStoreNames = ['gDriveAuthInfo', 'gDriveViewerAuthInfo'];

/**
 * Whether the app has no Google account but the given one: the logout of that
 * account then says so (the header X-Auth-Last-Account), and the auth worker
 * and servlet delete the token cookie of all accounts of before (until Nov
 * 2026) and the marks of its logouts, also where it has the entry of an
 * account the app no longer has, which never logs out (review of #1880). Only
 * this flag goes to the server, never the other accounts' IDs. The accounts
 * of the app are those of every store of authStoreNames, as all of them share
 * the token cookies (until Codex on #1881 only the store of the logout). False
 * where the stored accounts can't be read.
 */
DriveClient.prototype.isLastAccount = function(userId)
{
	try
	{
		var names = DriveClient.authStoreNames;

		for (var i = 0; i < names.length; i++)
		{
			// The store as its client reads it: localStorage, else the
			// sessionStorage of the tab (a sign-in without Remember), else
			// its cookie where there is no localStorage. Never both storages:
			// a logout writes the accounts that are left to localStorage
			// (clearPersistentToken), so sessionStorage keeps the accounts of
			// before next to a remembered one (pre-review of this fix)
			var authInfo = JSON.parse(DrawioClient.prototype.getPersistentToken.call(
				{cookieName: names[i]}, true)) || {};

			for (var id in authInfo)
			{
				if (id != 'current' && id != userId)
				{
					return false;
				}
			}
		}

		return true;
	}
	catch (e)
	{
		return false;
	}
};

DriveClient.prototype.logout = function()
{
	//Send to server to clear refresh token cookie. The flag of the last account
	//is a header, never in the URL: any page can load that URL from this
	//browser (as an image, or as the URL of a diagram) with a user ID that it
	//knows, and it would delete the tokens of the other accounts of the cookie
	//of before (review of #1871). Another site can't send the header with
	//cookies, and the servers take it only from a GET of this origin
	this.ui.editor.loadUrl(this.redirectUri + '?doLogout=1&userId=' + this.userId +
		'&state=' + encodeURIComponent('cId=' + this.clientId + '&domain=' + window.location.host),
		null, null, null, null, null, null, (this.isLastAccount(this.userId)) ?
		{'X-Auth-Last-Account': '1'} : null);
	this.clearPersistentToken();
	this.setUser(null);
	_token = null;
	_idToken = null;
	// Ends the renewals on focus and the messages of the other tabs, which the
	// first token started (startTokenSync); the next token starts them again
	this.stopTokenSync();
	// Drops the Home screen listings (file names) of the account
	this.ui.homeCache = null;

	// The next user of this browser must not get this account's org settings
	if (typeof OrgSettings !== 'undefined' && isLocalStorage)
	{
		try
		{
			localStorage.removeItem(OrgSettings.cacheKey);
		}
		catch (e)
		{
			// ignore
		}
	}
};

/**
 * Authorizes the client, gets the userId and calls <open>. The optional
 * cancelFn is called if the sign-in dialog closes without a sign-in, and
 * a sign-in that completes after that only keeps the token. The optional
 * fileLoad is the load of a file that the sign-in is for (see
 * App.showAuthDialog), null for none.
 */
DriveClient.prototype.execute = function(fn, cancelFn, fileLoad)
{
	// Handles error in immediate authorize call via callback that shows a
	// UI with a button that executes the second non-immediate authorize
	var fallback = mxUtils.bind(this, function(resp)
	{
		var authorized = false;
		var cancelled = false;

		// Remember is an argument for the callback that executes
		// when the user clicks the authorize button in the UI and
		// success executes after successful authorization.
		this.ui.showAuthDialog(this, true, mxUtils.bind(this, function(remember, success)
		{
			this.authorize(false, mxUtils.bind(this, function()
			{
				if (!cancelled)
				{
					authorized = true;

					if (success != null)
					{
						success();
					}

					fn();
				}
			}), mxUtils.bind(this, function(resp)
			{
				var msg = (resp.message != null) ? resp.message : mxResources.get('cannotLogin');
				
				// Handles special domain policy errors
				if (resp != null && resp.error != null)
				{
					if (resp.error.code == 403 &&
						resp.error.data != null && resp.error.data.length > 0 &&
						resp.error.data[0].reason == 'domainPolicy')
					{
						msg = resp.error.message;
					}
				}
				
				// A sign-in that was declined or failed in its window leaves
				// the accounts as they are
				if (resp == null || !resp.declined)
				{
					this.logout();
				}
				
				this.ui.showError(mxResources.get('error'), msg, mxResources.get('help'), mxUtils.bind(this, function()
				{
					this.ui.openLink('https://www.drawio.com/doc/faq/gsuite-authorisation-troubleshoot');
				}), null, mxResources.get('ok'));
			}), remember);
		}), (cancelFn != null) ? function()
		{
			if (!authorized)
			{
				cancelled = true;
				cancelFn();
			}
		} : null, null, fileLoad);
	});
	
	// First immediate authorize attempt
	this.authorize(true, fn, fallback);
};

/**
 * Executes the given request. The optional reqObj.fileLoad is the load of a
 * file that the sign-in of this request is for (see execute), null for none
 * (eg. a request in the background, which must not end an unrelated load).
 * Default is the load that is current as this request starts.
 */
DriveClient.prototype.executeRequest = function(reqObj, success, error)
{
	try
	{
		var acceptResponse = true;
		var timeoutThread = null;
		var retryCount = 0;
		// True after this request got a new token, so the next authentication
		// error is final. It belongs to the request as requests overlap, and
		// the success or failure of another one says nothing about this token
		var retryAuth = false;
		// Parallel requests (listings) run beside the others: they don't
		// cancel or replace the pending retry of the current request, and
		// closing the sign-in dialog calls error instead of leaving them
		var parallel = reqObj.parallel == true;
		var authCancelled = (parallel && error != null) ? function()
		{
			error({code: 401, message: mxResources.get('cancel')});
		} : null;
		// The load of a file that is current as this request starts (eg. the
		// request of App.loadFile): a sign-in that it asks for once a newer
		// load has started is not the one of that load (App.showAuthDialog)
		var fileLoad = (reqObj.fileLoad !== undefined) ? reqObj.fileLoad :
			((this.ui.currentFileLoad != null) ? this.ui.currentFileLoad : null);
		
		// Cancels any pending requests
		if (!parallel && this.requestThread != null)
		{
			window.clearTimeout(this.requestThread);
		}
		
		var fn = mxUtils.bind(this, function()
		{
			try
			{
				if (!parallel)
				{
					this.requestThread = null;
					this.currentRequest = reqObj;
				}
		
				if (timeoutThread != null)
				{
					window.clearTimeout(timeoutThread);
				}
				
				timeoutThread = window.setTimeout(mxUtils.bind(this, function()
				{
					acceptResponse = false;
					
					if (error != null)
					{
						error({code: App.ERROR_TIMEOUT, message: mxResources.get('timeout'), retry: fn});
					}
				}), this.ui.timeout);
				
				var params = null;
				var isJSON = false;
				
				if (typeof reqObj.params === 'string')
				{ 
					params = reqObj.params; 
				}
				else if (reqObj.params != null)
				{
					params = JSON.stringify(reqObj.params);
					isJSON = true;
				}
				
				var url = reqObj.fullUrl || (this.GDriveBaseUrl + reqObj.url);
				
				if (isJSON)
				{
					url += (url.indexOf('?') > 0 ? '&' : '?') + 'alt=json';					
				}
						
				var req = new mxXmlRequest(url, params, reqObj.method || 'GET');
				
				req.setRequestHeaders = mxUtils.bind(this, function(request, params)
				{
					if (reqObj.headers != null)
					{
						for (var key in reqObj.headers)
						{
							request.setRequestHeader(key, reqObj.headers[key]);
						}
					}
					else if (reqObj.contentType != null)
					{
						request.setRequestHeader('Content-Type', reqObj.contentType);
					}
					else if (isJSON)
					{
						request.setRequestHeader('Content-Type', 'application/json');
					}
					
					request.setRequestHeader('Authorization', 'Bearer ' + _token);
				});
				
				req.send(mxUtils.bind(this, function(req)
				{
					try
					{
						window.clearTimeout(timeoutThread);
						
						if (acceptResponse)
						{
							var resp;
							
							try
							{
								resp = JSON.parse(req.getText());
							}
							catch(e) 
							{
								resp = null;
							}
							
							if (req.getStatus() >= 200 && req.getStatus() <= 299)
							{
								if (success != null)
								{
									success(resp);
								}
							}
							else
							{
								// Errors for put request are in data instead of errors
								var data = (resp != null && resp.error != null) ? ((resp.error.data != null) ?
									resp.error.data : resp.error.errors) : null;
								var reason = (data != null && data.length > 0) ? data[0].reason : null; 
								var rateLimit = /ratelimit/i.test(reason);
								
								// Handles special error for saving old file where mime was changed to new
								// LATER: Check if 403 is never auth error, for now we check the message for a specific
								// case where the old app mime type was overridden by the new app
								if (error != null && resp != null && resp.error != null && (resp.error.code == -1 ||
									(resp.error.code == 403 && (reason == 'domainPolicy' || resp.error.message ==
									'The requested mime type change is forbidden.'))))
								{
									error(resp);
								}
								// Handles authentication error
								else if (resp != null && resp.error != null && (resp.error.code == 401 ||
									(resp.error.code == 403 && !rateLimit)))
								{
									// Shows an error if re-authenticated but the server still doesn't allow it
									if (retryAuth)
									{
										if (error != null)
										{
											error(resp);
										}
									}
									else
									{
										retryAuth = true;
										this.execute(fn, authCancelled, fileLoad);
									}
								}
								// Schedules a retry if no new request was executed
								else if (resp != null && resp.error != null && resp.error.code != 412 && resp.error.code != 404 &&
									resp.error.code != 400 && (parallel || this.currentRequest == reqObj) &&
									retryCount < this.maxRetries)
								{
									retryCount++;
									var jitter = 1 + 0.1 * (Math.random() - 0.5);
									var delay = Math.round(Math.pow(2, retryCount) * jitter * this.coolOff);

									// A new request cancels the retry in requestThread without calling
									// back, so a request with a rate limit runs beside the others from here on
									parallel = parallel || rateLimit;

									if (parallel)
									{
										window.setTimeout(fn, delay);
									}
									else
									{
										this.requestThread = window.setTimeout(fn, delay);
									}
								}
								else if (error != null)
								{
									error(resp);
								}
							}
						}
					}
					catch (e)
					{
						if (error != null)
						{
							error(e);
						}
						else
						{
							throw e;
						}
					}
				}));
			}
			catch (e)
			{
				if (error != null)
				{
					error(e);
				}
				else
				{
					throw e;
				}
			}
		});
		
		// Must get token before first request in this case
		if (_token == null || !this.authCalled)
		{
			this.execute(fn, authCancelled, fileLoad);
		}
		else
		{
			fn();
		}
	}
	catch (e)
	{
		if (error != null)
		{
			error(e);
		}
		else
		{
			throw e;
		}
	}
};

/**
 * Executes the given request.
 */
DriveClient.prototype.createAuthWin = function(url)
{
	var width = 525,
	height = 525,
	screenX = window.screenX,
	screenY = window.screenY,
	outerWidth = window.outerWidth,
	outerHeight = window.outerHeight;

	var left = screenX + Math.max(outerWidth - width, 0) / 2;
	var top = screenY + Math.max(outerHeight - height, 0) / 2;
	
	var features = ['width=' + width, 'height=' + height,
	                'top=' + top, 'left=' + left,
	                'status=no', 'resizable=yes',
	                'toolbar=no', 'menubar=no',
	                'scrollbars=yes'];
	return window.open(url? url : 'about:blank', 'gdauth', features.join(','));	
};

/**
 * Authorizes the client, gets the userId and calls <open>.
 */
DriveClient.prototype.authorize = function(immediate, success, error, remember, popup)
{
	if (this.isExtAuth && !immediate)
	{
		window.parent.driveAuth(mxUtils.bind(this, function(newAuthInfo)
		{
			this.updateAuthInfo(newAuthInfo, true, true, success, error);
		}), error);
		return;
	}

	// A silent renewal belongs to the account of its start: while it waits
	// for the lock, the tab may sign out (which makes another remembered
	// account the current one) or choose another account
	var userId = this.userId;

	var changed = mxUtils.bind(this, function()
	{
		return immediate && userId != null && this.userId != userId;
	});

	// The window of a sign-in opens now, in the click, and gets the page of
	// Google once the state is there (authorizeStep2): browsers allow a window
	// only shortly after a click (WebKit about 1 s across asynchronous
	// callbacks), and the wait for the lock of another tab's renewal (up to
	// tokenSignInWait) and the request of the state can take longer (Claude
	// on jgraph/drawio-dev#1962). A window that is blocked here opens with the
	// page, as before. The window of this call closes if the sign-in fails.
	var win = (!immediate && popup == null) ? this.createAuthWin() : null;
	popup = (win != null) ? win : popup;

	// One state at a time in all tabs, as the state cookie is one: a silent
	// renewal holds the lock until the worker answers its refresh, a sign-in
	// until it has its state (it then waits for the user)
	this.withTokenLock(mxUtils.bind(this, function(release)
	{
		var done = function(fn)
		{
			return function()
			{
				release();

				if (fn != null)
				{
					fn.apply(this, arguments);
				}
			};
		};

		var fail = function()
		{
			if (win != null && !win.closed)
			{
				try
				{
					win.close();
				}
				catch (e)
				{
					// ignore
				}
			}

			done(error).apply(this, arguments);
		};

		try
		{
			if (changed())
			{
				fail({message: mxResources.get('cannotLogin')});
			}
			else
			{
				var req = new mxXmlRequest(this.redirectUri + '?getState=1', null, 'GET');

				req.send(mxUtils.bind(this, function(req)
				{
					if (changed())
					{
						fail({message: mxResources.get('cannotLogin')});
					}
					// The user closed the window of this call while it was blank,
					// which would never answer: the sign-in ends as declined, which
					// leaves the accounts as they are (Claude on jgraph/drawio-dev#1967)
					else if (win != null && win.closed)
					{
						fail({message: mxResources.get('accessDenied'), declined: true});
					}
					else if (req.getStatus() >= 200 && req.getStatus() <= 299)
					{
						if (!immediate)
						{
							release();
						}

						this.authorizeStep2(this.getStateOf(req), immediate, done(success), fail,
							remember, popup, release);
					}
					else
					{
						fail(req);
					}
				}), fail);
			}
		}
		catch (e)
		{
			fail(e);
		}
	}), (immediate) ? null : this.tokenSignInWait);
};

/**
 * Runs fn with the Web Lock of the state cookie (tokenLockName), so that
 * the states of all tabs of this origin take turns. fn gets a function that
 * releases the lock, which may be called more than once. Without Web Locks
 * (eg. no secure context), or if the lock is not granted in wait ms (default
 * tokenRenewalTimeout, eg. its tab was frozen), fn runs without it, and the
 * lock is released after tokenRenewalTimeout ms if fn does not release it.
 */
DriveClient.prototype.withTokenLock = function(fn, wait)
{
	var started = false;
	var timeout = this.tokenRenewalTimeout;
	wait = (wait != null) ? wait : timeout;

	var run = function(release)
	{
		if (!started)
		{
			started = true;
			fn(release);
		}
		else
		{
			release();
		}
	};

	var locks = (typeof navigator !== 'undefined') ? navigator.locks : null;

	if (locks == null || typeof locks.request !== 'function' || typeof AbortController === 'undefined' ||
		typeof Promise === 'undefined')
	{
		run(function() {});
	}
	else
	{
		var controller = new AbortController();
		var waiting = window.setTimeout(function()
		{
			controller.abort();
		}, wait);

		var fallback = function()
		{
			window.clearTimeout(waiting);
			run(function() {});
		};

		try
		{
			locks.request(this.tokenLockName, {signal: controller.signal}, function()
			{
				window.clearTimeout(waiting);

				return new Promise(function(resolve)
				{
					var holding = window.setTimeout(resolve, timeout);

					run(function()
					{
						window.clearTimeout(holding);
						resolve();
					});
				});
			})['catch'](fallback);
		}
		catch (e)
		{
			fallback();
		}
	}
};

/**
 * Executes the given request.
 */
DriveClient.prototype.updateAuthInfo = function (newAuthInfo, remember, forceUserUpdate, success, error)
{
	_token = newAuthInfo.access_token;
	delete newAuthInfo.access_token; //Don't store access token
	// Only proves who the user is to the licence endpoint (checkLicense)
	_idToken = (typeof newAuthInfo.id_token === 'string') ? newAuthInfo.id_token : null;
	delete newAuthInfo.id_token; //Don't store ID token
	newAuthInfo.expires = Date.now() + parseInt(newAuthInfo.expires_in) * 1000;
	newAuthInfo.remember = remember;
	
	this.tokenGeneration++;
	this.resetTokenRefresh(newAuthInfo);
	this.authCalled = true;
	this.startTokenSync();
	var type = (forceUserUpdate) ? 'signedIn' : 'renewed';

	// A sign-in ends the failures and the pending renewal of before at once:
	// until its lookup sets the account, userId is the one of before, whose
	// renewal (on focus, or the retry of a renewal that times out) would put
	// a token of that account in this tab for the account of the sign-in.
	// The answer of the pending renewal is dropped (tokenGeneration)
	if (forceUserUpdate)
	{
		this.tokenRenewalFailures = 0;
		this.tokenRenewing = false;
	}

	// The failures of the silent renewal end once the token and the account
	// are both there, so a renewal whose lookup of the account fails counts
	// as failed (scheduleTokenRenewal stops after tokenRenewalMaxRetries)
	if (forceUserUpdate || this.user == null)
	{
		//IE/Edge security doesn't allow access to newAuthInfo in a callback function (outside this function scope)
		//So, stringify the object and restore it (parse) in the callback
		var strAuthInfo = JSON.stringify(newAuthInfo);

		this.updateUser(mxUtils.bind(this, function()
		{
			//Restore the auth info object to bypass IE/Edge security
			var resAuthInfo = JSON.parse(strAuthInfo);
			//Save user and new token
			this.tokenRenewalFailures = 0;
			this.setPersistentToken(resAuthInfo, !remember);
			this.postTokenMessage(type);
			
			if (success != null)
			{
				success();
			}											
		}), error, (forceUserUpdate) ? null : this.userId);
	}
	else
	{
		this.tokenRenewalFailures = 0;

		if (success != null)
		{
			this.setPersistentToken(newAuthInfo, !remember);
			this.postTokenMessage(type);
			success();
		}
	}
};

/**
 * Returns true if Google sent an ID token for the current user, which the
 * ws worker's endpoints need (checkLicense, getOrgSettings).
 */
DriveClient.prototype.hasIdToken = function()
{
	return _idToken != null;
};

/**
 * Posts {view: true} and/or {edit: true} (as set in usage), else {}, to the
 * licence endpoint of the ws worker with the Google ID token of the current
 * user, which adds the user to the viewers and/or editors of their domain
 * this month, and passes the parsed answer to success. The ID token proves
 * who the user is but can't read their Drive. Returns false without a
 * request if Google sent no ID token.
 */
DriveClient.prototype.checkLicense = function(usage, success, error)
{
	if (_idToken == null)
	{
		return false;
	}

	var idToken = _idToken;
	var body = {};

	if (usage != null && usage.view === true)
	{
		body.view = true;
	}

	if (usage != null && usage.edit === true)
	{
		body.edit = true;
	}

	var req = new mxXmlRequest(this.licenseUrl, JSON.stringify(body), 'POST');

	req.setRequestHeaders = function(request, params)
	{
		request.setRequestHeader('Content-Type', 'application/json');
		request.setRequestHeader('Authorization', 'Bearer ' + idToken);
	};

	req.send(function(req)
	{
		var lic = null;

		if (req.getStatus() >= 200 && req.getStatus() <= 299)
		{
			try
			{
				lic = JSON.parse(req.getText());
			}
			catch (e)
			{
				// Handled below
			}
		}

		if (lic != null)
		{
			success(lic);
		}
		else if (error != null)
		{
			error({status: req.getStatus()});
		}
	}, error);

	return true;
};

/**
 * Sends a request to the Drive API v3 with the current access token, without
 * the sign-in, retries and error dialogs of executeRequest: for background
 * requests that must never interrupt the user. Passes the parsed answer to
 * success, else {status} to error.
 */
DriveClient.prototype.quietRequest = function(method, path, body, success, error)
{
	if (_token == null)
	{
		error({status: 401});

		return;
	}

	var token = _token;
	var req = new mxXmlRequest(this.GDriveV3BaseUrl + path, (body != null) ?
		JSON.stringify(body) : null, method);

	req.setRequestHeaders = function(request, params)
	{
		if (body != null)
		{
			request.setRequestHeader('Content-Type', 'application/json');
		}

		request.setRequestHeader('Authorization', 'Bearer ' + token);
	};

	req.send(function(req)
	{
		var resp = null;

		if (req.getStatus() >= 200 && req.getStatus() <= 299)
		{
			try
			{
				resp = JSON.parse(req.getText());
			}
			catch (e)
			{
				// Handled below
			}
		}

		if (resp != null)
		{
			success(resp);
		}
		else
		{
			error({status: req.getStatus()});
		}
	}, function()
	{
		error({status: 0});
	});
};

/**
 * Reads the usage marker: a file in draw.io's hidden app data folder of the
 * user's Drive (drive.appdata) whose appProperties hold the last month
 * (YYYY-MM) the licence endpoint counted the user as a viewer (view) and as
 * an editor (edit). It lets the endpoint count users per domain without
 * storing anything about them: the user's own Drive remembers that they
 * were counted, on every device. Passes {id, view, edit} to success (id is
 * null without a marker, view and edit are null if never counted), or
 * {status} to error, eg. 403 without the drive.appdata scope.
 */
DriveClient.prototype.getUsageMarker = function(success, error)
{
	var month = /^\d{4}-\d{2}$/;
	var keys = ['view', 'edit'];

	this.quietRequest('GET', '/files?spaces=appDataFolder&pageSize=10&q=' +
		encodeURIComponent('name = \'' + this.usageMarkerName + '\' and trashed = false') +
		'&fields=' + encodeURIComponent('files(id,appProperties)'), null, function(resp)
	{
		var marker = {id: null, view: null, edit: null};
		var files = (Array.isArray(resp.files)) ? resp.files : [];

		// Two devices can create a marker at the same time: merges them
		for (var i = 0; i < files.length; i++)
		{
			var props = (files[i] != null) ? files[i].appProperties : null;

			if (files[i] != null && DriveClient.isFileId(files[i].id) && marker.id == null)
			{
				marker.id = files[i].id;
			}

			for (var j = 0; j < keys.length && props != null; j++)
			{
				var value = props[keys[j]];

				if (typeof value === 'string' && month.test(value) &&
					(marker[keys[j]] == null || value > marker[keys[j]]))
				{
					marker[keys[j]] = value;
				}
			}
		}

		success(marker);
	}, error);
};

/**
 * Writes the view and edit months of the usage marker (getUsageMarker),
 * creating it if marker.id is null. Passes the marker with its id to
 * success.
 */
DriveClient.prototype.setUsageMarker = function(marker, success, error)
{
	var props = {view: marker.view, edit: marker.edit};
	var done = function(resp)
	{
		success({id: (DriveClient.isFileId(resp.id)) ? resp.id : marker.id,
			view: marker.view, edit: marker.edit});
	};

	if (DriveClient.isFileId(marker.id))
	{
		this.quietRequest('PATCH', '/files/' + marker.id + '?fields=id',
			{appProperties: props}, done, error);
	}
	else
	{
		this.quietRequest('POST', '/files?fields=id', {name: this.usageMarkerName,
			parents: ['appDataFolder'], mimeType: 'application/json',
			appProperties: props}, done, error);
	}
};

/**
 * Name of the record of the Terms of Use the user accepted, in their app data
 * folder (getTermsRecord).
 */
DriveClient.prototype.termsRecordName = 'drawio-terms';

/**
 * Reads the record of the Terms of Use the user accepted from draw.io's app
 * data folder of their own Drive (App.prototype.recordTermsInDrive), which only
 * draw.io in their browser sees, never draw.io's servers. Passes {id,
 * version, accepted} to success (id is null without a record; the given
 * version if a record has it), or {status} to error, eg. 403 without the
 * drive.appdata scope.
 */
DriveClient.prototype.getTermsRecord = function(version, success, error)
{
	this.quietRequest('GET', '/files?spaces=appDataFolder&pageSize=10&q=' +
		encodeURIComponent('name = \'' + this.termsRecordName + '\' and trashed = false') +
		'&fields=' + encodeURIComponent('files(id,appProperties)'), null, function(resp)
	{
		var record = {id: null, version: null, accepted: null};
		var files = (Array.isArray(resp.files)) ? resp.files : [];

		// Two devices can create a record at the same time
		for (var i = 0; i < files.length; i++)
		{
			var props = (files[i] != null) ? files[i].appProperties : null;

			if (files[i] != null && DriveClient.isFileId(files[i].id) && record.id == null)
			{
				record.id = files[i].id;
			}

			if (props != null && typeof props.version === 'string' && record.version !== version)
			{
				record.version = props.version;
				record.accepted = (typeof props.accepted === 'string') ? props.accepted : null;
			}
		}

		success(record);
	}, error);
};

/**
 * Writes the version and date of the record of the Terms of Use
 * (getTermsRecord), creating it if record.id is null.
 */
DriveClient.prototype.setTermsRecord = function(record, success, error)
{
	var props = {version: record.version, accepted: record.accepted};

	if (DriveClient.isFileId(record.id))
	{
		this.quietRequest('PATCH', '/files/' + record.id + '?fields=id',
			{appProperties: props}, success, error);
	}
	else
	{
		this.quietRequest('POST', '/files?fields=id', {name: this.termsRecordName,
			parents: ['appDataFolder'], mimeType: 'application/json',
			appProperties: props}, success, error);
	}
};

/**
 * Gets the settings an organization sets for its users (admin.html) from the
 * ws worker with the Google ID token of the current user, which picks the
 * organization by the user's domain, and passes {settings, rev} to success
 * (rev is 0 without settings). Returns false without a request if Google
 * sent no ID token.
 */
DriveClient.prototype.getOrgSettings = function(success, error)
{
	if (_idToken == null)
	{
		return false;
	}

	var idToken = _idToken;
	var req = new mxXmlRequest(this.orgSettingsUrl, null, 'GET');

	req.setRequestHeaders = function(request, params)
	{
		request.setRequestHeader('Authorization', 'Bearer ' + idToken);
	};

	req.send(function(req)
	{
		var result = null;

		if (req.getStatus() >= 200 && req.getStatus() <= 299)
		{
			try
			{
				result = JSON.parse(req.getText());
			}
			catch (e)
			{
				// Handled below
			}
		}

		if (result != null && typeof result === 'object' && typeof result.rev === 'number')
		{
			success(result);
		}
		else if (error != null)
		{
			error({status: req.getStatus()});
		}
	}, error);

	return true;
};

/**
 * Executes the given request. The optional release is called once the auth
 * worker answers the refresh of a silent renewal (withTokenLock).
 */
DriveClient.prototype.authorizeStep2 = function(state, immediate, success, error, remember, popup, release)
{
	try
	{
		// Takes userId from state URL parameter
		if (this.ui.stateArg != null && this.ui.stateArg.userId != null)
		{
			this.userId = this.ui.stateArg.userId;
			
			if (this.user != null && this.user.id != this.userId)
			{
				this.user = null;
			}
		}
		
		if (this.userId == null)
		{
			var authInfo = JSON.parse(this.getPersistentToken(true));
			
			if (authInfo && authInfo.current != null)
			{
				this.userId = authInfo.current.userId;
			}
		}
		
		// Immediate only possible with a refresh token (there is a userId)
		if (immediate && this.userId == null)
		{
			if (error != null)
			{
				error();
			}
		}
		else
		{
			//Retry request with refreshed token (in the cookie)
			if (immediate) //Note, we checked refresh token is not null above
			{
				//state is used to identify which app/domain is used
				var userId = this.userId;
				var generation = this.tokenGeneration;
				var signIns = this.tokenSignInsElsewhere;
				var req = new mxXmlRequest(this.redirectUri + '?state=' + encodeURIComponent('cId=' + this.clientId +
					'&domain=' + window.location.host + '&token=' + state + this.getRedirectPathState()) + '&userId=' + this.userId, null, 'GET');

				// The state is used up once the worker answers, so the next
				// renewal can go on while this one updates the user
				var answered = function()
				{
					if (release != null)
					{
						release();
					}
				};
				
				req.send(mxUtils.bind(this, function(req)
				{
					answered();

					try
					{
						// An answer for an account that this tab no longer has (it
						// signed out or chose another account meanwhile) is dropped
						if (this.userId != userId)
						{
							if (error != null)
							{
								error({message: mxResources.get('cannotLogin')});
							}
						}
						// A newer token arrived meanwhile (eg. a sign-in of this tab, which
						// may be for this session only): the answer is dropped, and the
						// renewal ends in its success as the tab has a token
						else if (this.tokenGeneration != generation)
						{
							if (success != null)
							{
								success();
							}
						}
						else if (req.getStatus() >= 200 && req.getStatus() <= 299)
						{
							var newAuthInfo = JSON.parse(req.getText());
							this.updateAuthInfo(newAuthInfo, true, false, success, error); //We set remember to true since we can only have a refresh token if user initially selected remember
						}
						else 
						{
							// Only a definite answer that the refresh token is invalid or
							// revoked signs out, which takes it out of the cookie of every
							// tab. Status 0 (a sleep, offline), a server error and a 401
							// (the state of another tab, jgraph/drawio#5515) are not, nor
							// is a late answer once another tab signed in to the account,
							// which may have put a new refresh token in the cookie
							if (this.isRefreshTokenRejected(req) && this.tokenSignInsElsewhere == signIns)
							{
								this.logout();
							}

							if (error != null)
							{
								error(req); //TODO review this code path and how error is handled
							}
						}
					}
					catch (e)
					{
						if (window.console != null)
						{
							console.log('DriveClient.authorizeStep2', e);
						}

						if (error != null)
						{
							error(e);
						}
						else
						{
							throw e;
						}
					}
				}), function()
				{
					answered();

					if (error != null)
					{
						error.apply(this, arguments);
					}
				});
			}
			else
			{
				var url = 'https://accounts.google.com/o/oauth2/v2/auth?client_id=' + this.clientId +
						'&redirect_uri=' + encodeURIComponent(this.redirectUri) + 
						'&response_type=code&include_granted_scopes=true' +
						(remember? '&access_type=offline&prompt=consent%20select_account' : '') + //Ask for consent again to get a new refresh token
						'&scope=' + encodeURIComponent(this.scopes.join(' ')) + this.getPkceParams(state) +
						'&state=' + encodeURIComponent('cId=' + this.clientId + '&domain=' + window.location.host + '&token=' + state + //To identify which app/domain is used
						'&relay=1' + this.getPkceState(state) + this.getRedirectPathState());
				
				if (popup == null)
				{
					popup = this.createAuthWin(url);
				}
				else
				{
					popup.location = url;
				}
				
				if (popup != null)
				{
					window.onGoogleDriveCallback = this.createAuthCallback(state, mxUtils.bind(this, function(newAuthInfo, authWindow)
					{
						window.onGoogleDriveCallback = null;
						
						try
						{
							if (newAuthInfo == null)
							{
								if (error != null)
								{
									error({message: mxResources.get('accessDenied'), declined: true}); //TODO Check this error handling is correct
								}
							}
							else
							{
								this.updateAuthInfo(newAuthInfo, remember, true, success, error);
							}
						}
						catch (e)
						{
							if (error != null)
							{
								error(e);
							}
						}
						finally
						{
							if (authWindow != null)
							{
								authWindow.close();
							}
						}
					}));
				
					popup.focus();
				}
				else if (error != null)
				{
					error({message: mxResources.get('allowPopups')});
				}
			}
		}
	}
	catch (e)
	{
		if (error != null)
		{
			error(e);
		}
		else
		{
			throw e;
		}
	}
};

/**
 * Returns true if the given answer of the auth worker to a refresh says that
 * the refresh token is invalid or revoked: Google's invalid_grant, which the
 * worker passes on with its status (400) and body, or the worker's 400 for a
 * cookie without a refresh token for the account (signed out in another tab,
 * or blocked cookies), whose text is refreshTokenMissing, or the 400 without
 * a body of the Java servlet (AbsAuth.java, self-hosted) for the same, which
 * the worker never sends. Every other failure, eg. status 0, a server error
 * or the 401 of a state that another tab replaced, says nothing about the
 * refresh token.
 */
DriveClient.prototype.isRefreshTokenRejected = function(req)
{
	var status = req.getStatus();

	if (status == 400 || status == 401)
	{
		var text = req.getText();

		if (status == 400 && (text == null || text === '' || (typeof text === 'string' &&
			text.indexOf(this.refreshTokenMissing) == 0)))
		{
			return true;
		}

		try
		{
			var resp = JSON.parse(text);

			return resp != null && resp.error === 'invalid_grant';
		}
		catch (e)
		{
			// Not JSON
		}
	}

	return false;
};

/**
 * Checks if the client is authorized and calls the next step.
 */
DriveClient.prototype.resetTokenRefresh = function(resp)
{
	if (this.tokenRefreshThread != null)
	{
		window.clearTimeout(this.tokenRefreshThread);
		this.tokenRefreshThread = null;
	}

	// Starts timer to refresh token before it expires
	if (resp != null && resp.error == null && resp.expires_in > 0)
	{
		this.tokenRefreshInterval = parseInt(resp.expires_in) * 1000;
		this.lastTokenRefresh = Date.now();
		
		this.tokenRefreshThread = window.setTimeout(mxUtils.bind(this, function()
		{
			this.renewToken();
		}), resp.expires_in * 1000 * this.tokenRenewalRatio);
	}
};

/**
 * Returns true if this tab has had an access token and is signed in, so it
 * can renew its token with the refresh token in the cookie.
 */
DriveClient.prototype.isTokenRenewable = function()
{
	return this.userId != null && this.lastTokenRefresh > 0;
};

/**
 * Returns true if the access token is past tokenRenewalRatio of its
 * lifetime, or expired.
 */
DriveClient.prototype.isTokenStale = function()
{
	return _token == null || Date.now() - this.lastTokenRefresh >=
		this.tokenRefreshInterval * this.tokenRenewalRatio;
};

/**
 * Renews the access token silently if it is stale or if the last silent
 * renewal failed: when the tab is shown, gets the focus or another tab got a
 * token.
 */
DriveClient.prototype.renewTokenIfStale = function()
{
	if (this.isTokenRenewable() && (this.tokenRenewalFailures > 0 || this.isTokenStale()))
	{
		this.renewToken();
	}
};

/**
 * Returns true if the retries of the silent renewal are used up and the last
 * one failed less than tokenRenewalMaxDelay ago, so that focus and
 * visibility renew at most once per tokenRenewalMaxDelay then.
 */
DriveClient.prototype.isTokenRenewalPaused = function()
{
	return this.tokenRenewalFailures >= this.tokenRenewalMaxRetries &&
		Date.now() - this.tokenRenewalFailed < this.tokenRenewalMaxDelay;
};

/**
 * Renews the access token silently with the refresh token in the cookie,
 * one renewal at a time. A renewal that fails or gets no answer in
 * tokenRenewalTimeout ms tries again later (scheduleTokenRenewal), unless the
 * tab has signed out.
 */
DriveClient.prototype.renewToken = function()
{
	if (!this.tokenRenewing && this.userId != null)
	{
		this.tokenRenewing = true;
		var id = this.tokenRenewalId = (this.tokenRenewalId || 0) + 1;
		var timeout = null;

		var done = mxUtils.bind(this, function(ok)
		{
			if (this.tokenRenewing && id == this.tokenRenewalId)
			{
				this.tokenRenewing = false;
				window.clearTimeout(timeout);

				if (!ok)
				{
					this.tokenRenewalFailed = Date.now();
					this.scheduleTokenRenewal();
				}
			}
		});

		timeout = window.setTimeout(function()
		{
			done(false);
		}, this.tokenRenewalTimeout);

		this.authorize(true, function()
		{
			done(true);
		}, function()
		{
			done(false);
		});
	}
};

/**
 * Schedules the next silent renewal after a failed one, with a delay that
 * doubles with each failure (tokenRenewalBackoff, tokenRenewalMaxDelay,
 * +/-25 % jitter), up to tokenRenewalMaxRetries times. Nothing after a
 * sign-out.
 */
DriveClient.prototype.scheduleTokenRenewal = function()
{
	if (this.tokenRefreshThread != null)
	{
		window.clearTimeout(this.tokenRefreshThread);
		this.tokenRefreshThread = null;
	}

	if (this.userId != null && this.tokenRenewalFailures < this.tokenRenewalMaxRetries)
	{
		this.tokenRenewalFailures++;
		var delay = Math.min(this.tokenRenewalMaxDelay, this.tokenRenewalBackoff *
			Math.pow(2, this.tokenRenewalFailures - 1));

		// Keeps tokenRefreshThread when it runs, as checkToken reads it
		this.tokenRefreshThread = window.setTimeout(mxUtils.bind(this, function()
		{
			this.renewToken();
		}), Math.round(delay * (0.75 + 0.5 * Math.random())));
	}
};

/**
 * Renews the token when the tab is shown or gets the focus and when another
 * tab got a token (tokenChannelName). Called with the first token.
 */
DriveClient.prototype.startTokenSync = function()
{
	if (this.tokenSyncListener == null)
	{
		this.tokenSyncListener = mxUtils.bind(this, function()
		{
			if (document.visibilityState !== 'hidden' && !this.isTokenRenewalPaused())
			{
				this.renewTokenIfStale();
			}
		});

		mxEvent.addListener(document, 'visibilitychange', this.tokenSyncListener);
		mxEvent.addListener(window, 'focus', this.tokenSyncListener);

		if (typeof BroadcastChannel !== 'undefined')
		{
			try
			{
				this.tokenChannel = new BroadcastChannel(this.tokenChannelName);

				this.tokenChannel.onmessage = mxUtils.bind(this, function(evt)
				{
					var data = evt.data;

					// Only a new token of the same app and account in another tab
					if (data != null && (data.type === 'renewed' || data.type === 'signedIn') &&
						data.clientId === this.clientId && data.userId != null &&
						data.userId === this.userId)
					{
						if (data.type === 'signedIn')
						{
							this.tokenSignInsElsewhere++;
						}

						this.renewTokenIfStale();
					}
				});
			}
			catch (e)
			{
				this.tokenChannel = null;
			}
		}
	}
};

/**
 * Removes the listeners and the channel of startTokenSync.
 */
DriveClient.prototype.stopTokenSync = function()
{
	if (this.tokenSyncListener != null)
	{
		mxEvent.removeListener(document, 'visibilitychange', this.tokenSyncListener);
		mxEvent.removeListener(window, 'focus', this.tokenSyncListener);
		this.tokenSyncListener = null;
	}

	if (this.tokenChannel != null)
	{
		this.tokenChannel.close();
		this.tokenChannel = null;
	}
};

/**
 * Tells the other tabs that this tab got a token (type is renewed or
 * signedIn), so that they renew theirs with the refresh token in the cookie.
 * Only the account and the app are sent, never the token.
 */
DriveClient.prototype.postTokenMessage = function(type)
{
	if (this.tokenChannel != null && this.userId != null)
	{
		try
		{
			this.tokenChannel.postMessage({type: type, userId: this.userId, clientId: this.clientId});
		}
		catch (e)
		{
			// Ignores a closed channel
		}
	}
};

/**
 * Checks if the client is authorized and calls the next step.
 */
DriveClient.prototype.checkToken = function(fn)
{
	var connected = this.lastTokenRefresh > 0;
	var delta = Date.now() - this.lastTokenRefresh;

	if (delta > this.tokenRefreshInterval || this.tokenRefreshThread == null)
	{
		// Uses execute instead of authorize to allow a fallback authorization if cookie was lost
		this.execute(mxUtils.bind(this, function()
		{
			fn();
			
			if (connected)
			{
				this.fireEvent(new mxEventObject('disconnected'));
			}
		}));
	}
	else
	{
		fn();
	}
};

/**
 * Loads the information about the current user and sets the user of this
 * client. The optional userId is the account of a renewal: if the tab signed
 * out or chose another account before the answer, the lookup ends in error
 * and sets no user.
 */
DriveClient.prototype.updateUser = function(success, error, userId)
{
	var changed = mxUtils.bind(this, function()
	{
		if (userId != null && this.userId != userId)
		{
			if (error != null)
			{
				error({message: mxResources.get('cannotLogin')});
			}

			return true;
		}

		return false;
	});

	try
	{
		var url = 'https://www.googleapis.com/oauth2/v2/userinfo?alt=json';
		var headers = {'Authorization': 'Bearer ' + _token};
		
		this.ui.editor.loadUrl(url, mxUtils.bind(this, function(data)
		{
			try
			{
				var info = JSON.parse(data);

				if (changed())
				{
					return;
				}

				// Requests more information about the user (email address is sometimes not in info)
				this.executeRequest({url: '/about'}, mxUtils.bind(this, function(resp)
				{
					if (changed())
					{
						return;
					}

					var email = mxResources.get('notAvailable');
					var name = email;
					var pic = null;
					
					if (resp != null && resp.user != null)
					{
						email = resp.user.emailAddress;
						name = resp.user.displayName;
						pic = (resp.user.picture != null) ? resp.user.picture.url : null;
					}
					
					this.setUser(new DrawioUser(info.id, email, name, pic, info.locale));
					this.userId = info.id;
		
					if (success != null)
					{
						success();
					}
				}), error);
			}
			catch (e)
			{
				if (error != null)
				{
					error(e);
				}
			}
		}), error, null, null, null, null, headers);
	}
	catch (e)
	{
		if (error != null)
		{
			error(e);
		}
		else
		{
			throw e;
		}
	}
};

/**
 * Copies the file with the given ID to a new file with the given title and
 * passes the descriptor of the copy to success. The copy gets a new sync
 * channel ID.
 */
DriveClient.prototype.copyFile = function(id, title, success, error)
{
	if (id != null && title != null)
	{
		this.executeRequest({url: '/files/' + id + '/copy?fields=' + encodeURIComponent(this.allFields)
				+ '&supportsAllDrives=true&enforceSingleParent=true', //&alt=json
				method: 'POST',
				params: {'title': title, 'properties':
					[{'key': 'channel', 'value': Editor.secureGuid()}]}
			}, success, error);
	}
};

/**
 * Renames the file with the given ID to the given title.
 */
DriveClient.prototype.renameFile = function(id, title, success, error)
{
	if (id != null && title != null)
	{
		this.executeRequest(this.createDriveRequest(
			id, {'title' : title}), success, error);
	}
};

/**
 * Moves the file with the given ID to the folder with the given ID.
 */
DriveClient.prototype.moveFile = function(id, folderId, success, error)
{
	if (id != null && folderId != null)
	{
		this.executeRequest(this.createDriveRequest(id, {'parents': [{'kind':
			'drive#fileLink', 'id': folderId}]}), success, error);
	}
};

/**
 * Returns a request for updating the metadata of the file with the given ID
 * with the given body.
 */
DriveClient.prototype.createDriveRequest = function(id, body)
{
	return {
		'url': '/files/' + id + '?uploadType=multipart&supportsAllDrives=true',
		'method': 'PUT',
		'contentType': 'application/json; charset=UTF-8',
		'params': body
	};
};

/**
 * Loads the given file as a library file. This is no load of a file (eg. the
 * libraries of the settings), so its sign-in ends no load (see getFile).
 */
DriveClient.prototype.getLibrary = function(id, success, error)
{
	return this.getFile(id, success, error, true, true, null);
};

/**
 * Loads the descriptorf for the given file ID. The optional fileLoad is the
 * load of a file that the sign-in of the request is for (see
 * executeRequest), null for none. Default is the load that is current.
 */
DriveClient.prototype.loadDescriptor = function(id, success, error, fields, fileLoad)
{
	this.executeRequest({
		url: '/files/' + encodeURIComponent(id) + '?supportsAllDrives=true&fields=' + (fields != null ? fields : this.allFields),
		fileLoad: fileLoad
	}, success, error);
};

DriveClient.prototype.listFiles = function(searchStr, afterDate, mineOnly, success, error)
{
	this.executeRequest({
		url: '/files?supportsAllDrives=true&includeItemsFromAllDrives=true&q=' + encodeURIComponent('(mimeType contains \'' + this.xmlMimeType + '\') ' +
		(searchStr? ' and (title contains \'' + searchStr + '\')' : '') +
		(afterDate? ' and (modifiedDate > \'' + afterDate.toISOString() + '\')' : '') +
		(mineOnly? ' and (\'me\' in owners)' : '')) +
		'&orderBy=modifiedDate desc,title'
	}, success, error);
};

/**
 * MIME types of the diagrams on the Home screen. Files named *.drawio*
 * (.drawio.png, .drawio.svg) are listed too.
 */
DriveClient.prototype.homeMimeTypes = ['application/vnd.jgraph.mxfile',
	'application/vnd.jgraph.mxfile.realtime', 'application/vnd.jgraph.mxfile.rtlegacy',
	'application/mxe', 'application/mxr'];

/**
 * Number of diagrams per page on the Home screen.
 */
DriveClient.prototype.homePageSize = 48;

/**
 * Maximum length of a Home screen search.
 */
DriveClient.prototype.maxSearchLength = 100;

/**
 * Returns true if the given value looks like a Drive file ID. IDs from links,
 * pickers and responses are checked before they go into URLs or requests.
 */
DriveClient.isFileId = function(id)
{
	return typeof id === 'string' && /^[A-Za-z0-9_-]{10,256}$/.test(id);
};

/**
 * Returns the given search text cut to maxSearchLength characters,
 * without splitting a surrogate pair (encodeURIComponent throws on half).
 */
DriveClient.prototype.getSearchText = function(value)
{
	var text = String(value).substring(0, this.maxSearchLength);

	return (/[\uD800-\uDBFF]$/.test(text)) ? text.substring(0, text.length - 1) : text;
};

/**
 * Escapes a string for a quoted value in a Drive query (q parameter).
 */
DriveClient.escapeQueryValue = function(value)
{
	return String(value).replace(/\\/g, '\\\\').replace(/'/g, '\\\'');
};

/**
 * Returns the Drive query for listDiagrams: draw.io diagrams that aren't
 * trashed, filtered by options.filter (recent, starred or shared) and
 * options.search (part of the name, at most maxSearchLength characters).
 */
DriveClient.prototype.getDiagramsQuery = function(options)
{
	options = (options != null) ? options : {};
	var types = [];

	for (var i = 0; i < this.homeMimeTypes.length; i++)
	{
		types.push('mimeType = \'' + this.homeMimeTypes[i] + '\'');
	}

	var q = '(' + types.join(' or ') + ' or name contains \'.drawio\') and trashed = false';

	if (options.filter == 'starred')
	{
		q += ' and starred = true';
	}
	else if (options.filter == 'shared')
	{
		q += ' and sharedWithMe = true';
	}

	if (typeof options.search === 'string' && options.search.length > 0)
	{
		q += ' and name contains \'' + DriveClient.escapeQueryValue(
			this.getSearchText(options.search)) + '\'';
	}

	return q;
};

/**
 * Lists the diagrams draw.io can open for the Home screen, newest first.
 * With drive.file these are only the files the user created or opened with
 * draw.io, including ones in shared drives. Only the fields the Home screen
 * shows are requested (no emails). options: see getDiagramsQuery, plus
 * pageToken to continue a listing. success gets {files, nextPageToken}.
 * Listings run beside other requests, such as saves, and closing the
 * sign-in dialog calls error.
 */
DriveClient.prototype.listDiagrams = function(options, success, error)
{
	options = (options != null) ? options : {};
	var url = null;

	try
	{
		url = this.GDriveV3BaseUrl + '/files?supportsAllDrives=true&includeItemsFromAllDrives=true' +
			'&corpora=allDrives&orderBy=' + encodeURIComponent('recency desc') +
			'&pageSize=' + this.homePageSize + '&q=' + encodeURIComponent(this.getDiagramsQuery(options)) +
			'&fields=' + encodeURIComponent('nextPageToken,files(id,name,mimeType,modifiedTime,' +
				'starred,ownedByMe,owners(displayName,me),thumbnailLink,capabilities(canEdit))');

		if (typeof options.pageToken === 'string' && options.pageToken.length > 0)
		{
			url += '&pageToken=' + encodeURIComponent(options.pageToken);
		}
	}
	catch (e)
	{
		error(e);

		return;
	}

	this.executeRequest({fullUrl: url, parallel: true}, mxUtils.bind(this, function(resp)
	{
		var files = [];

		if (resp != null && Array.isArray(resp.files))
		{
			for (var i = 0; i < resp.files.length; i++)
			{
				if (resp.files[i] != null && DriveClient.isFileId(resp.files[i].id))
				{
					files.push(resp.files[i]);
				}
			}
		}

		success({files: files, nextPageToken: (resp != null &&
			typeof resp.nextPageToken === 'string') ? resp.nextPageToken : null});
	}), error);
};

/**
 * Returns a Picker view of My Drive that starts in the root folder and can
 * navigate into subfolders. It uses ViewId.DOCS because the Picker ignores
 * setMimeTypes in ViewId.FOLDERS, which listed Google Docs, zips, etc.
 */
DriveClient.prototype.createMyDriveView = function()
{
	var view = new google.picker.DocsView(google.picker.ViewId.DOCS)
		.setParent('root')
		.setIncludeFolders(true);

	// Deprecated but still works, else the tab reads Google Drive like the
	// flat view next to it
	if (typeof view.setLabel === 'function')
	{
		view.setLabel(mxResources.get('myDrive'));
	}

	return view;
};

/**
 * Returns the My Drive, Google Drive and shared drives views of the Picker
 * for the given MIME types (all files if mimeTypes is null). Folders can be
 * picked if selectFolder is true.
 */
DriveClient.prototype.createPickerViews = function(mimeTypes, selectFolder)
{
	var views = [this.createMyDriveView(),
		new google.picker.DocsView()
			.setIncludeFolders(true),
		new google.picker.DocsView()
			.setEnableDrives(true)
			.setIncludeFolders(true)];

	for (var i = 0; i < views.length; i++)
	{
		if (mimeTypes != null)
		{
			views[i].setMimeTypes(mimeTypes);
		}

		if (selectFolder)
		{
			views[i].setSelectFolderEnabled(true);
		}
	}

	return views;
};

/**
 * Returns a Picker builder with the given views, the token, the locale and
 * the app ID of this client, shared drives and the size and origin of the
 * Picker from the URL.
 */
DriveClient.prototype.createPickerBuilder = function(views)
{
	var builder = new google.picker.PickerBuilder()
		.setOAuthToken(_token)
		.setLocale(mxLanguage)
		.setAppId(this.appId)
		.enableFeature(google.picker.Feature.SUPPORT_DRIVES);

	for (var i = 0; i < views.length; i++)
	{
		builder.addView(views[i]);
	}

	if (urlParams['gPickerSize'])
	{
		var size = urlParams['gPickerSize'].split(',');
		builder.setSize(size[0], size[1]);
	}

	if (urlParams['topBaseUrl'])
	{
		builder.setOrigin(decodeURIComponent(urlParams['topBaseUrl']));
	}

	return builder;
};

/**
 * Shows the Picker with the given name and passes its events to fn. The
 * Picker is built from the builder that createBuilder returns and reused as
 * long as the token does not change. A click on the background closes the
 * Picker and calls cancelFn, as a workaround for states such as a 401 where
 * the Picker cannot be closed and blocks the page.
 */
DriveClient.prototype.showPicker = function(name, createBuilder, fn, cancelFn)
{
	var exit = function(evt)
	{
		// Workaround for click from appIcon on second call
		if (mxEvent.getSource(evt).className == 'picker modal-dialog-bg picker-dialog-bg')
		{
			mxEvent.removeListener(document, 'click', exit);
			pickers[name].setVisible(false);

			if (cancelFn != null)
			{
				cancelFn();
			}
		}
	};

	// A reused Picker calls the handler of the last call
	pickers[name + 'Handler'] = function(data)
	{
		if (data.action == google.picker.Action.PICKED ||
			data.action == google.picker.Action.CANCEL)
		{
			mxEvent.removeListener(document, 'click', exit);
		}

		fn(data);
	};

	if (pickers[name] == null || pickers[name + 'Token'] != _token)
	{
		pickers[name + 'Token'] = _token;
		pickers[name] = createBuilder().setCallback(function(data)
		{
			pickers[name + 'Handler'](data);
		}).build();
	}

	mxEvent.addListener(document, 'click', exit);
	pickers[name].setVisible(true);
};

/**
 * Shows the Google Picker for diagrams and passes the picked files to fn.
 * Every pick is granted to this app (setAppId), which is how drive.file
 * gets access to a file draw.io didn't create. options.fileIds limits the
 * Picker to those files (one-click access for a known file), options.shared
 * starts on the files shared with the user, options.search starts with a
 * search, options.multiple allows several files and options.title sets the
 * title.
 */
DriveClient.prototype.pickDiagrams = function(options, fn, cancelFn)
{
	options = (options != null) ? options : {};

	if (typeof google === 'undefined' || google.picker == null)
	{
		this.ui.handleError({message: mxResources.get('unknownError')});

		return;
	}

	if (this.ui.spinner.spin(document.body, mxResources.get('authorizing')))
	{
		this.execute(mxUtils.bind(this, function()
		{
			this.ui.spinner.stop();

			try
			{
				var view = new google.picker.DocsView(google.picker.ViewId.DOCS);
				var views = [];
				var ids = [];

				if (Array.isArray(options.fileIds))
				{
					for (var i = 0; i < options.fileIds.length; i++)
					{
						if (DriveClient.isFileId(options.fileIds[i]))
						{
							ids.push(options.fileIds[i]);
						}
					}

					// An empty list would show the whole Drive
					if (ids.length == 0)
					{
						if (cancelFn != null)
						{
							cancelFn();
						}

						return;
					}

					view.setFileIds(ids.join(','));
					view.setMode(google.picker.DocsViewMode.LIST);
					views.push(view);
				}
				else
				{
					// My Drive, shared with me and shared drives, as in pickFile
					// (setEnableDrives shows only the shared drives)
					var mine = this.createMyDriveView()
						.setMimeTypes(this.mimeTypes);
					var shared = new google.picker.DocsView()
						.setOwnedByMe(false)
						.setMimeTypes(this.mimeTypes);
					var drives = new google.picker.DocsView()
						.setEnableDrives(true)
						.setIncludeFolders(true)
						.setMimeTypes(this.mimeTypes);

					if (typeof options.search === 'string' && options.search.length > 0)
					{
						// Search results come first
						view.setMimeTypes(this.mimeTypes);
						view.setQuery(this.getSearchText(options.search));
						views.push(view);
					}

					views = views.concat((options.shared) ? [shared, mine, drives] : [mine, shared, drives]);
				}

				var builder = this.createPickerBuilder(views);

				if (options.multiple)
				{
					builder.enableFeature(google.picker.Feature.MULTISELECT_ENABLED);
				}

				if (typeof options.title === 'string')
				{
					builder.setTitle(options.title);
				}

				// The Picker can block the page, e.g. after a 401, so a click
				// on its background closes it (same as pickFile)
				var picker = null;
				var exit = function(evt)
				{
					if (mxEvent.getSource(evt).className == 'picker modal-dialog-bg picker-dialog-bg')
					{
						mxEvent.removeListener(document, 'click', exit);
						picker.setVisible(false);

						if (cancelFn != null)
						{
							cancelFn();
						}
					}
				};

				picker = builder.setCallback(mxUtils.bind(this, function(data)
				{
					if (data.action == google.picker.Action.PICKED)
					{
						mxEvent.removeListener(document, 'click', exit);
						var docs = [];

						for (var i = 0; i < data.docs.length; i++)
						{
							if (data.docs[i] != null && DriveClient.isFileId(data.docs[i].id))
							{
								docs.push(data.docs[i]);
							}
						}

						fn(docs);
					}
					else if (data.action == google.picker.Action.CANCEL)
					{
						mxEvent.removeListener(document, 'click', exit);

						if (cancelFn != null)
						{
							cancelFn();
						}
					}
				})).build();

				mxEvent.addListener(document, 'click', exit);
				picker.setVisible(true);
			}
			catch (e)
			{
				this.ui.handleError(e, null, cancelFn);
			}
		}), cancelFn);
	}
};

/**
 * Gets the channel ID from the given descriptor.
 */
DriveClient.prototype.getCustomProperty = function(desc, key)
{
	var props = desc.properties;
	var result = null;
	
	if (props != null)
	{
		for (var i = 0; i < props.length; i++)
		{
			if (props[i].key == key)
			{
				result = props[i].value;

				break;
			}
		}
	}
	
	return result;
};

/**
 * Checks if the client is authorized and calls the next step. The optional
 * readXml argument is used for import. Default is false. The optional
 * readLibrary argument is used for reading libraries. Default is false. The
 * optional fileLoad is the load of a file that the sign-in of the requests
 * is for (see executeRequest), null for none (eg. DriveFile.getLatestVersion
 * or getLibrary, whose sign-in must not end an unrelated load). Default is
 * the load that is current as this starts (eg. App.loadFile).
 */
DriveClient.prototype.getFile = function(id, success, error, readXml, readLibrary, fileLoad)
{
	readXml = (readXml != null) ? readXml : false;
	readLibrary = (readLibrary != null) ? readLibrary : false;

	// Is encoded in ?rev= and decoded in #P links
	var rev = (urlParams['rev'] != null) ? mxUtils.safeDecodeURIComponent(urlParams['rev']) : null;
	var dots = /^\.{0,2}$/;

	// The load of a file that is current as this starts (eg. App.loadFile),
	// for the sign-in of the download that follows the descriptor once a
	// newer load may have started (see executeRequest)
	fileLoad = (fileLoad !== undefined) ? fileLoad :
		((this.ui.currentFileLoad != null) ? this.ui.currentFileLoad : null);

	// A 2xx answer that is not JSON (eg. the page of a network filter) is null.
	// Both callers below pass what is thrown to error.
	var checkAnswer = function(resp)
	{
		if (resp == null)
		{
			throw new Error(mxResources.get('serviceUnavailableOrBlocked'));
		}
	};

	// The URL parser removes dot segments from paths, even if they are encoded,
	// so these would request something else. No file or revision has such an ID.
	if (dots.test(id) || (rev != null && dots.test(rev)))
	{
		error({code: 404});
	}
	else if (rev != null)
	{
		this.executeRequest({
				url: '/files/' + encodeURIComponent(id) + '/revisions/' + encodeURIComponent(rev) + '?supportsAllDrives=true',
				fileLoad: fileLoad
			},
			mxUtils.bind(this, function(resp)
			{
				checkAnswer(resp);

				// Redirects title to originalFilename to
				// match expected descriptor interface
				resp.title = resp.originalFilename;
				
				// Uses ID of file instead of revision ID in descriptor
				// to avoid a change of the document hash property
				resp.headRevisionId = resp.id;
				resp.id = id;

   				this.getXmlFile(resp, success, error, null, null, fileLoad);
			}), error);
	}
	else
	{
		this.loadDescriptor(id, mxUtils.bind(this, function(resp)
		{
			try
			{
				if (this.user != null)
				{
					checkAnswer(resp);
					var binary = /\.png$/i.test(resp.title);
					
					// Handles .vsdx, .vsd, .vdx, Gliffy and PNG+XML files by creating a temporary file
					if (/\.v(dx|sdx?)$/i.test(resp.title) || /\.gliffy$/i.test(resp.title) ||
						(!Editor.useCanvasForExport && binary))
					{
						var url = resp.downloadUrl;
						var headers = {'Authorization': 'Bearer ' + _token};
						
						this.ui.convertFile(url, resp.title, resp.mimeType, this.extension, success, error, null, headers);
					}
					else
					{
						// Handles converted realtime files as XML files
						if (readXml || readLibrary || resp.mimeType == this.libraryMimeType ||
							resp.mimeType == this.xmlMimeType)
						{
							this.getXmlFile(resp, success, error, true, readLibrary, fileLoad);
						}
						else
						{
							this.getXmlFile(resp, success, error, null, null, fileLoad);
						}
					}
				}
				else
				{
					error({message: mxResources.get('loggedOut')});
				}
			}
			catch (e)
			{
				if (error != null)
				{
					error(e);
				}
				else
				{
					throw e;
				}
			}
		}), error, null, fileLoad);
	}
};

/**
 * Returns true if the given mime type is for Google Realtime files.
 */
DriveClient.prototype.isGoogleRealtimeMimeType = function(mimeType)
{
	return mimeType != null && mimeType.substring(0, 30) == 'application/vnd.jgraph.mxfile.';
};

/**
 * Returns the reason of the Drive API error in the response body of the
 * given request, or null if the body carries no such error.
 */
DriveClient.prototype.getErrorReason = function(req)
{
	var reason = null;

	try
	{
		var obj = JSON.parse(req.getText());
		var data = (obj != null && obj.error != null) ? ((obj.error.errors != null) ?
			obj.error.errors : obj.error.data) : null;

		if (data != null && data.length > 0 && data[0] != null &&
			typeof data[0].reason == 'string')
		{
			reason = data[0].reason;
		}
	}
	catch (e)
	{
		// ignore
	}

	return reason;
};

/**
 * Downloads the data of the file with the given descriptor and passes a
 * DriveFile, DriveLibrary or LocalFile for imports to success. The
 * ignoreMime argument is used for import via getFile. Default is false. The
 * optional readLibrary argument is used for reading libraries. Default is
 * false. A 401 gets a new access token and one more attempt, and each attempt
 * sends the current token. The optional fileLoad is the load of a file that
 * the sign-in of that token is for (see execute), null or omitted for none.
 */
DriveClient.prototype.getXmlFile = function(resp, success, error, ignoreMime, readLibrary, fileLoad)
{
	try
	{
		var url = resp.downloadUrl;
		
		// Download URL is null if no option to download for viewers
		if (url == null)
		{
			if (error != null)
			{
				error({message: mxResources.get('exportOptionsDisabledDetails')});
			}
		}
		else
		{
			var retryCount = 0;
			var authRetried = false;

			var fn = mxUtils.bind(this, function()
			{
				// Loads XML to initialize realtime document if realtime is empty
				this.ui.editor.loadUrl(url, mxUtils.bind(this, function(data)
				{
					try
					{
						if (data == null)
						{
							// TODO: Optional redirect to legacy if link is for old file
							error({message: mxResources.get('invalidOrMissingFile')});
						}
						else if (resp.mimeType == this.libraryMimeType || readLibrary)
						{
							if (resp.mimeType == this.libraryMimeType && !readLibrary)
							{
								error({message: mxResources.get('notADiagramFile')});
							}
							else
							{
								success(new DriveLibrary(this.ui, data, resp));
							}
						}
						else
						{
							var importFile = false;
							
							if (/\.png$/i.test(resp.title))
							{
								var index = data.lastIndexOf(',');
								
								if (index > 0)
								{
									var xml = this.ui.extractGraphModelFromPng(data);
									
									if (xml != null && xml.length > 0)
									{
										data = xml;
									}
									else
									{
										// Checks if the file contains XML data which can happen when we insert
										// the file and then don't post-process it when loaded into the UI which
										// is required for creating the images for .PNG and .SVG files.
										try
										{
											var xml = data.substring(index + 1);
											var temp = (window.atob) ?
												atob(xml) : Base64.decode(xml);
											var node = this.ui.editor.extractGraphModel(
												mxUtils.parseXml(temp).documentElement, true);
											
											if (node == null || node.getElementsByTagName('parsererror').length > 0)
											{
												importFile = true;
											}
											else
											{
												data = temp;
											}
										}
										catch (e)
										{
											importFile = true;
										}
									}
								}
							}
							else if (/\.pdf$/i.test(resp.title))
							{
								var xml = Editor.extractGraphModelFromPdf(data);
								
								if (xml != null && xml.length > 0)
								{
									importFile = true;
									data = xml;
								}
							}
							// Checks for base64 encoded mxfile
							else if (data.substring(0, 32) == 'data:image/png;base64,PG14ZmlsZS')
							{
								var temp = data.substring(22);
								data = (window.atob && !mxClient.IS_SF) ? atob(temp) : Base64.decode(temp);
							}
							
							if (Graph.fileSupport && this.ui.isGliffyData(data, url))
							{
								this.ui.importGliffy(data, mxUtils.bind(this, function(xml)
								{
									try
									{
										success(new LocalFile(this.ui, xml, resp.title + this.extension, true));
									}
									catch (e)
									{
										if (error != null)
										{
											error(e);
										}
										else
										{
											throw e;
										}
									}
								}), mxUtils.bind(this, function(err)
								{
									if (error != null)
									{
										error({message: mxResources.get('errorLoadingFile')});
									}
								}), resp.title);
							}
							else
							{
								success((importFile) ? new LocalFile(this.ui, data, resp.title, true) : new DriveFile(this.ui, data, resp));
							}
						}
					}
					catch (e)
					{
						if (error != null)
						{
							error(e);
						}
						else
						{
							throw e;
						}
					}
				}), mxUtils.bind(this, function(e, req)
				{
					var fail = function()
					{
						if (error != null)
						{
							error(e);
						}
						else
						{
							throw e;
						}
					};

					// A 403 is retried for rate limits only. One that names
					// another reason (eg. cannotDownloadRevision for a revision
					// the user may not download) is final and reaches the
					// caller at once instead of after five backoff rounds; a
					// body without a reason keeps the retry
					var reason = (req != null && req.getStatus() == 403) ?
						this.getErrorReason(req) : null;

					// A 401 gets a new token and one more attempt, so a second
					// 401 is final. This uses execute and not checkToken as the
					// server rejected the token whatever its age says, and
					// closing the sign-in dialog must end the download. A
					// download without a load (eg. of a revision, see
					// DriveFile.getRevisions) passes null and not undefined,
					// which would give the sign-in the load that is current
					// then, and its Cancel would end that load
					if (!authRetried && req != null && req.getStatus() == 401)
					{
						authRetried = true;
						this.execute(fn, fail, (fileLoad != null) ? fileLoad : null);
					}
					else if (retryCount < this.maxRetries && req != null && req.getStatus() == 403 &&
						(reason == null || /ratelimit/i.test(reason)))
					{
						retryCount++;
						var jitter = 1 + 0.1 * (Math.random() - 0.5);
						var delay = retryCount * 2 * this.coolOff * jitter;

						window.setTimeout(fn, delay);
					}
					else
					{
						fail();
					}
				}), ((resp.mimeType != null && resp.mimeType.substring(0, 6) == 'image/' &&
					resp.mimeType.substring(0, 9) != 'image/svg')) || /\.png$/i.test(resp.title) ||
					/\.jpe?g$/i.test(resp.title) || /\.pdf$/i.test(resp.title),
					null, null, null, {'Authorization': 'Bearer ' + _token});
			});

			fn();
		}
	}
	catch (e)
	{
		if (error != null)
		{
			error(e);
		}
		else
		{
			throw e;
		}
	}
};

/**
 * Saves the data of the given file to Google Drive, including a thumbnail,
 * and passes the new descriptor to success. The etag of the file is used to
 * detect conflicts unless overwrite is true. Stale etags are retried.
 */
DriveClient.prototype.saveFile = function(file, revision, success, errFn, noCheck, unloading, overwrite, properties, secret)
{
	try
	{
		var retryCount = 0;
		file.saveLevel = 1;
		
		var error = mxUtils.bind(this, function(e)
		{
			if (errFn != null)
			{
				errFn(e);
			}
			else
			{
				throw e;
			}
			
			// Logs failed save
			// try
			// {
			// 	if (!file.isConflict(e))
			// 	{
			// 		var err = 'sl_' + file.saveLevel + '-error_' +
			// 			(file.getErrorMessage(e) || 'unknown');
	
			// 		if (e != null && e.error != null && e.error.code != null)
			// 		{
			// 			err += '-code_' + e.error.code;
			// 		}
					
			// 		EditorUi.logEvent({category: 'ERROR-SAVE-FILE-' + file.getHash() + '-rev_' +
			// 			file.desc.headRevisionId + '-mod_' + file.desc.modifiedDate +
			// 				'-size_' + file.getSize() + '-mime_' + file.desc.mimeType +
			// 			((this.ui.editor.autosave) ? '' : '-nosave') +
			// 			((file.isAutosave()) ? '' : '-noauto') +
			// 			((file.changeListenerEnabled) ? '' : '-nolisten') +
			// 			((file.inConflictState) ? '-conflict' : '') +
			// 			((file.invalidChecksum) ? '-invalid' : ''),
			// 			action: err, label: ((this.user != null) ? ('user_' + this.user.id) : 'nouser') +
			// 			((file.sync != null) ? ('-client_' + file.sync.clientId) : '-nosync')});
			// 	}
			// }
			// catch (ex)
			// {
			// 	// ignore
			// }
		});
		
		var criticalError = mxUtils.bind(this, function(e)
		{
			error(e);
	
			try
			{
				EditorUi.logError(e.message, null, null, null, e);
				
//				EditorUi.sendReport('Critical error in DriveClient.saveFile ' +
//					new Date().toISOString() + ':' +
//					'\n\nUserAgent=' + navigator.userAgent +
//					'\nAppVersion=' + navigator.appVersion +
//					'\nAppName=' + navigator.appName +
//					'\nPlatform=' + navigator.platform +
//					'\nFile=' + file.desc.id + '.' + file.desc.headRevisionId +
//					'\nMime=' + file.desc.mimeType +
//					'\nSize=' + file.getSize() +
//					'\nUser=' + ((this.user != null) ? this.user.id : 'nouser') +
//					 	((file.sync != null) ? '-client_' + file.sync.clientId : '-nosync') +
//					'\nSaveLevel=' + file.saveLevel +
//					'\nSaveAsPng=' + (Editor.useCanvasForExport && /(\.png)$/i.test(file.getTitle())) +
//					'\nRetryCount=' + retryCount +
//					'\nError=' + e +
//					'\nMessage=' + e.message +
//					'\n\nStack:\n' + e.stack);
			}
			catch (e)
			{
				// ignore
			}
		});

		if (file.isEditable() && file.desc != null)
		{
			var t0 = Date.now();
			var etag0 = file.desc.etag;
			var mod0 = file.desc.modifiedDate;
			var head0 = file.desc.headRevisionId;
			var saveAsPng = Editor.useCanvasForExport && /(\.png)$/i.test(file.getTitle());
			noCheck = (noCheck != null) ? noCheck : urlParams['ignoremime'] == '1';
			
			// NOTE: Unloading arg is currently ignored, saving during unload/beforeUnload is not possible using
			// asynchronous code, which is needed to create the thumbnail, or asynchronous requests which is the only
			// way to execute the gapi request below.
			// If no thumbnail is created and noCheck is true (which is always true if unloading is true) in which case
			// this code is synchronous, the executeRequest call is reached but the request is still not sent. This is
			// true for both, calls from beforeUnload and unload handlers. Note sure how to make the call synchronous
			// which is said to fix this when called from beforeUnload.
			// However, this would result in a missing thumbnail in most cases so a better solution might be to reduce
			// the autosave interval in DriveRealtime, but that would increase the number of requests.
			unloading = (unloading != null) ? unloading : false;
			var prevDesc = null;
			var pinned = false;
			var meta =
			{
				'mimeType': file.desc.mimeType,
				'title': file.getTitle()
			};
			
			// Overrides old mime type and creates a revision
			if (this.isGoogleRealtimeMimeType(meta.mimeType))
			{
				meta.mimeType = this.xmlMimeType;
				prevDesc = file.desc;
				revision = true;
				pinned = true;
			}
			// Overrides mime type for unknown file type uploads
			else if (meta.mimeType == 'application/octet-stream' ||
				(urlParams['override-mime'] == '1' &&
				meta.mimeType != this.xmlMimeType))
			{
				meta.mimeType = this.xmlMimeType;
			}
					
			// Adds optional thumbnail to upload request
			var doSave = mxUtils.bind(this, function(thumb, thumbMime, keepExisting)
			{
				try
				{
					file.saveLevel = 3;

					var savedData = file.getData();
					var checksum = null;
					var pages = null;
					
					if (file.constructor == DriveFile)
					{
						if (properties == null)
						{
							properties = [];
						}
		
						// Channel ID appended to file ID for comms
						if (file.getChannelId() == null)
						{
							properties.push({'key': 'channel', 'value': Editor.secureGuid(32)});
						}
		
						// Key for encryption of comms
						if (file.getChannelKey() == null)
						{
							properties.push({'key': 'key', 'value': Editor.secureGuid(32)});
						}
						
						// Pass to access cache for each etag
						secret = (secret != null) ? secret : Editor.secureGuid(32);
						properties.push({'key': 'secret', 'value': secret});

						pages = this.ui.getPagesForXml(savedData, true)
						checksum = this.ui.getHashValueForPages(pages);

						// Writes checksum with secret to file properties
						// The secret is required to check if the checksum is updated
						// with the last write as old clients keep existing entries
						properties.push({'key': 'checksum', 'value': secret + ':' + checksum});
					}
					
					// Specifies that no thumbnail should be uploaded in which case the existing thumbnail is used
					if (!keepExisting)
					{
						// Uses placeholder thumbnail to replace existing one except when unloading
						// in which case the XML is updated but the existing thumbnail is not in order
						// to avoid executing asynchronous code and get the XML to the server instead
						if (thumb == null && !unloading)
						{
							thumb = this.placeholderThumbnail;
							thumbMime = this.placeholderMimeType;
						}
						
						// Adds metadata for thumbnail
						if (thumb != null && thumbMime != null)
						{
							meta.thumbnail =
							{
								'image': thumb,
								'mimeType': thumbMime
							};
						}
					}
					
					// Updates saveDelay on drive file
					var wrapper = mxUtils.bind(this, function(resp)
					{
						try
						{
							file.saveDelay = Date.now() - t0;
							file.saveLevel = null;
							success(resp, savedData, pages, checksum);
	
							if (prevDesc != null)
							{
								// Pins previous revision
								this.executeRequest({
									url: '/files/' + prevDesc.id + '/revisions/' + prevDesc.headRevisionId + '?supportsAllDrives=true'
								}, mxUtils.bind(this, mxUtils.bind(this, function(resp)
								{
									resp.pinned = true;
									
									this.executeRequest({
										url: '/files/' + prevDesc.id + '/revisions/' + prevDesc.headRevisionId,
										method: 'PUT',
										params: resp
									});
								})));
								
								// Logs conversion
								try
								{
									// Hashed like sendErrorReport: no raw user or file ids in logs
									EditorUi.logEvent({category: file.convertedFrom + '-CONVERT-FILE-' +
										EditorUi.getLogHash(file.getHash()),
										action: 'from_' + this.ui.hashValue(prevDesc.id) + '.' + prevDesc.headRevisionId +
										'-to_' + this.ui.hashValue(file.desc.id) + '.' + file.desc.headRevisionId,
										label: (this.user != null) ? ('user_' + this.ui.hashValue(this.user.id)) : 'nouser' +
										((file.sync != null) ? '-client_' + file.sync.clientId : 'nosync')});
								}
								catch (e)
								{
									// ignore
								}
							}
							
							// Logs successful save
							// try
							// {
							// 	EditorUi.logEvent({category: 'SUCCESS-SAVE-FILE-' + file.getHash() +
							// 		'-rev0_' + head0 + '-mod0_' + mod0,
							// 		action: 'rev-' + resp.headRevisionId +
							// 		'-mod_' + resp.modifiedDate + '-size_' + file.getSize() +
							// 		'-mime_' + file.desc.mimeType +
							// 		((this.ui.editor.autosave) ? '' : '-nosave') +
							// 		((file.isAutosave()) ? '' : '-noauto') +
							// 		((file.changeListenerEnabled) ? '' : '-nolisten') +
							// 		((file.inConflictState) ? '-conflict' : '') +
							// 		((file.invalidChecksum) ? '-invalid' : ''),
							// 		label: ((this.user != null) ? ('user_' + this.user.id) : 'nouser') +
							// 		((file.sync != null) ? ('-client_' + file.sync.clientId) : '-nosync')});
							// }
							// catch (e)
							// {
							// 	// ignore
							// }
						}
						catch (e)
						{
							criticalError(e);
						}
					});

					var doExecuteRequest = mxUtils.bind(this, function(data, binary)
					{
						file.saveLevel = 4;
						
						try
						{
							if (properties != null)
							{
								meta.properties = properties;
							}
			
							// Used to check if file was changed externally
							var etag = (!overwrite && file.constructor == DriveFile &&
								(DrawioFile.SYNC == 'manual' || DrawioFile.SYNC == 'auto')) ?
								file.getCurrentEtag() : null;
							
							var doExecuteSave = mxUtils.bind(this, function(realOverwrite)
							{
								file.saveLevel = 5;
								
								try
								{
									var unknown = file.desc.mimeType != this.xmlMimeType && file.desc.mimeType != this.mimeType &&
										file.desc.mimeType != this.libraryMimeType;
									var acceptResponse = true;
									var timeoutThread = null;
									
									// Allow for re-auth flow with 5x timeout
									try
									{
										timeoutThread = window.setTimeout(mxUtils.bind(this, function()
										{
											acceptResponse = false;
											error({code: App.ERROR_TIMEOUT});
										}), 5 * this.ui.timeout);
									}
									catch (e)
									{
										// Ignore window closed
									}
									
									this.executeRequest(this.createUploadRequest(file.getId(), meta,
										data, revision || realOverwrite || unknown, binary,
										(realOverwrite) ? null : etag, pinned), mxUtils.bind(this, function(resp)
									{
										window.clearTimeout(timeoutThread);
										
										if (acceptResponse)
										{
											// Checks if modified time is in the future and etag and head revision have changed
											var delta = (resp != null) ? new Date(resp.modifiedDate).getTime() - new Date(mod0).getTime() : 0;
											
											if (delta <= 0 || etag0 == resp.etag || (revision && head0 == resp.headRevisionId))
											{
												var reasons = [];

												if (resp == null)
												{
													reasons.push('Empty response');
												}
												else
												{
													if (delta <= 0)
													{
														reasons.push('Invalid modified time');
													}
													
													if (etag0 == resp.etag)
													{
														reasons.push('Stale etag');
													}
													
													if (revision && head0 == resp.headRevisionId)
													{
														reasons.push('Stale revision');
													}

													// Updates etag for retry
													etag = resp.etag;
												}

												if (reasons.length == 0)
												{
													reasons.push(mxResources.get('unknownError'));
												}

												var temp = reasons.join(', ');

												if (retryCount < this.staleEtagMaxRetries)
												{
													retryCount++;
													var jitter = 1 + 0.1 * (Math.random() - 0.5);
													var delay = Math.round(Math.pow(2, retryCount) * this.coolOff * jitter);
													window.setTimeout(doExecuteSave, delay);

													if (urlParams['test'] == '1')
													{
														EditorUi.debug('DriveClient: Invalid response',
															'retry', retryCount, 'delay', delay, 'rev',
															(resp != null) ? resp.headRevisionId : 'null',
															'errors', temp);
													}
												}
												else
												{
													file.saveLevel = 12;
													error({message: mxResources.get('error') + ': ' + temp}, resp);

													// Logs failed save
													try
													{
														// Hashed like sendErrorReport: no raw user or file ids in logs
														EditorUi.logError('Saving to Google Drive failed',
															null, 'id-' + this.ui.hashValue(file.desc.id) +
															'-from-' + head0 + '.' + mod0 + '-' + this.ui.hashValue(etag0) +
															'-to-' + resp.headRevisionId + '.' + resp.modifiedDate + '-' +
															this.ui.hashValue(resp.etag) + ((temp.length > 0) ? '-errors-' + temp : ''),
															'user-' + ((this.user != null) ? this.ui.hashValue(this.user.id) : 'nouser') +
															((file.sync != null) ? '-client_' + file.sync.clientId : '-nosync') +
															'-retries-' + retryCount + '-delay-' + (Date.now() - t0));
													}
													catch (e)
													{
														// ignore
													}
												}
											}
											else
											{
												wrapper(resp);
											}
										}
									}), mxUtils.bind(this, function(err)
									{
										window.clearTimeout(timeoutThread);
										
										if (acceptResponse)
										{
											file.saveLevel = 6;
											
											try
											{
												if (!file.isConflict(err))
												{
													error(err);
												}
												else
												{
													// Workaround for correct etag and Google always returns 412 conflict error (stale etag)
													this.executeRequest({
														url: '/files/' + file.getId() + '?supportsAllDrives=true&fields=' + this.catchupFields
													}, 
													mxUtils.bind(this, function(resp)
													{
														file.saveLevel = 7;
														
														try
														{
															// Stale etag detected, retry with delay
															if (resp != null && resp.etag == etag)
															{
																if (retryCount < this.staleEtagMaxRetries)
																{
																	retryCount++;
																	var jitter = 1 + 0.1 * (Math.random() - 0.5);
																	var delay = Math.round(retryCount * 2 * this.coolOff * jitter);
																	window.setTimeout(executeSave, delay);
																	
																	if (urlParams['test'] == '1')
																	{
																		EditorUi.debug('DriveClient: Stale Etag Detected',
																			'retry', retryCount, 'delay', delay);
																	}
																}
																else
																{
																	executeSave(true);
																	
																	// Logs overwrite
																	try
																	{
																		// Hashed like sendErrorReport: no raw user or file ids in logs
																		EditorUi.logEvent({category: 'STALE-ETAG-SAVE-FILE-' +
																			EditorUi.getLogHash(file.getHash()),
																			action: 'rev_' + file.desc.headRevisionId + '-mod_' + file.desc.modifiedDate +
																				'-size_' + file.getSize() + '-mime_' + file.desc.mimeType +
																			((this.ui.editor.autosave) ? '' : '-nosave') +
																			((file.isAutosave()) ? '' : '-noauto') +
																			((file.changeListenerEnabled) ? '' : '-nolisten') +
																			((file.inConflictState) ? '-conflict' : '') +
																			((file.invalidChecksum) ? '-invalid' : ''),
																			label: ((this.user != null) ? ('user_' + this.ui.hashValue(this.user.id)) : 'nouser') +
																			((file.sync != null) ? ('-client_' + file.sync.clientId) : '-nosync')});
																	}
																	catch (e)
																	{
																		// ignore
																	}
																}
															}
															else
															{

																if (urlParams['test'] == '1' && resp.headRevisionId == head0)
																{
																	EditorUi.debug('DriveClient: Remote Etag Changed',
																		'local', etag, 'remote', resp.etag,
																		'rev', file.desc.headRevisionId,
																		'response', [resp], 'file', [file]);
																}
																
																error(err, resp);
															}
														}
														catch (e)
														{
															criticalError(e);
														}
													}), mxUtils.bind(this, function()
													{
														error(err);
													}));
												}
											}
											catch (e)
											{
												criticalError(e);
											}
										}
									}));
								}
								catch (e)
								{
									criticalError(e);
								}
							});

							// Workaround for Google returning the wrong etag after file save is to
							// update the etag before save and check if the headRevisionId changed
							var executeSave = mxUtils.bind(this, function(realOverwrite)
							{
								file.saveLevel = 9;
								
								if (realOverwrite || etag == null)
								{
									doExecuteSave(realOverwrite);
								}
								else
								{
									var acceptResponse = true;
									var timeoutThread = null;
									
									// Allow for re-auth flow with 3x timeout
									try
									{
										timeoutThread = window.setTimeout(mxUtils.bind(this, function()
										{
											acceptResponse = false;
											error({code: App.ERROR_TIMEOUT});
										}), 3 * this.ui.timeout);
									}
									catch (e)
									{
										// Ignore window closed
									}
									
									this.executeRequest({
										url: '/files/' + file.getId() + '?supportsAllDrives=true&fields=' + this.catchupFields
									},
									mxUtils.bind(this, function(desc2)
									{
										window.clearTimeout(timeoutThread);
										
										if (acceptResponse)
										{
											file.saveLevel = 10;
											
											try
											{
												// Checks head revision ID and updates etag or returns conflict
												if (desc2 != null && desc2.headRevisionId == head0)
												{
													if (urlParams['test'] == '1' && etag != desc2.etag)
													{
														EditorUi.debug('DriveClient: Preflight Etag Update',
															'from', etag, 'to', desc2.etag,
															'rev', file.desc.headRevisionId,
															'response', [desc2], 'file', [file]);
													}
													
													etag = desc2.etag;
													doExecuteSave(realOverwrite);
												}
												else
												{
													error({error: {code: 412}}, desc2);
												}
											}
											catch (e)
											{
												criticalError(e);
											}
										}
									}), mxUtils.bind(this, function(err)
									{
										// Simulated 
										window.clearTimeout(timeoutThread);
										
										if (acceptResponse)
										{
											file.saveLevel = 11;
											error(err);
										}
									}));
								}
							});
							
							// Uses saved PNG data for thumbnail
							if (saveAsPng && thumb == null)
							{
								file.saveLevel = 8;
								var img = new Image();
								
								img.onload = mxUtils.bind(this, function()
								{
							    	try
							    	{
										var s = this.thumbnailWidth / img.width;
										
										var canvas = document.createElement('canvas');
									    canvas.width = this.thumbnailWidth;
									    canvas.height = Math.floor(img.height * s);
						
									    var ctx = canvas.getContext('2d');
									    ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
									    
									    var temp = canvas.toDataURL();
									    temp = temp.substring(temp.indexOf(',') + 1).replace(/\+/g, '-').replace(/\//g, '_');
									    
									    meta.thumbnail =
										{
											'image': temp,
											'mimeType': 'image/png'
										};
									    
									    executeSave(false);
							    	}
							    	catch (e)
							    	{
							    		try
							    		{
							    			executeSave(false)
							    		}
										catch (e2)
										{
											criticalError(e2);
										}
							    	}
								});
								
								img.src = 'data:image/png;base64,' + data;
							}
							else
							{
								executeSave(false);
							}
						}
						catch (e)
						{
							criticalError(e);
						}
					});
		
					if (saveAsPng)
					{
						var p = this.ui.getPngFileProperties(this.ui.fileNode);
						
						this.ui.getEmbeddedPng(mxUtils.bind(this, function(data)
						{
							doExecuteRequest(data, true);
						}), error, (this.ui.getCurrentFile() != file) ?
							savedData : null, p.scale, p.border);
					}
					else
					{
						doExecuteRequest(savedData, false);
					}
				}
				catch (e)
				{
					criticalError(e);
				}
			});
			
			// Indirection to generate thumbnails if enabled and supported
			// (required because generation of thumbnails is asynchronous)
			try
			{
				file.saveLevel = 2;

				// NOTE: getThumbnail is asynchronous and returns false if no thumbnails can be created
				if (unloading || saveAsPng || file.constructor == DriveLibrary || !this.enableThumbnails || urlParams['thumb'] == '0' ||
					(meta.mimeType != null && meta.mimeType.substring(0, 29) != 'application/vnd.jgraph.mxfile') ||
					!this.ui.getThumbnail(this.thumbnailWidth, mxUtils.bind(this, function(canvas)
					{
						// Callback for getThumbnail
						try
						{
							var thumb = null;

							try
							{
								if (canvas != null)
								{
									// Security errors are possible
									thumb = canvas.toDataURL('image/png');
								}
								
								// Maximum thumbnail size is 2MB
								if (thumb != null)
								{
									if (thumb.length > this.maxThumbnailSize)
									{
										thumb = null;
									}
									else
									{
										// Converts base64 data into required format for Drive (base64url with no prefix)
										thumb = thumb.substring(thumb.indexOf(',') + 1).replace(/\+/g, '-').replace(/\//g, '_');
									}
								}
							}
							catch (e)
							{
								thumb = null;
							}
							
							doSave(thumb, 'image/png');
						}
						catch (e)
						{
							criticalError(e);
						}
					}), 20))
				{
					// If-branch
					doSave(null, null, file.constructor != DriveLibrary);
				}
			}
			catch (e)
			{
				criticalError(e);
			}
		}
		else
		{
			this.ui.editor.graph.reset();
			error({message: mxResources.get('readOnly')});
		}
	}
	catch (e)
	{
		criticalError(e);
	}
};

/**
 * Creates a new file with the given title, data and optional MIME type in
 * the given folder and passes a DriveFile, or a DriveLibrary for the library
 * MIME type, to success.
 */
DriveClient.prototype.insertFile = function(title, data, folderId, success, error, mimeType, binary)
{
	mimeType = (mimeType != null) ? mimeType : this.xmlMimeType;
	
	var metadata =
	{
		'mimeType': mimeType,
		'title': title
	};
	
	if (folderId != null)
	{
		metadata.parents = [{'kind': 'drive#fileLink', 'id': folderId}];
	}
	
	// NOTE: Cannot create thumbnail on insert since no ui has no current file
	this.executeRequest(this.createUploadRequest(null, metadata, data, false, binary), mxUtils.bind(this, function(resp)
	{
		if (mimeType == this.libraryMimeType)
		{
			success(new DriveLibrary(this.ui, data, resp));
		}
		else if (resp == false)
		{
			if (error != null)
			{
				error({message: mxResources.get('errorSavingFile')});
			}
		}
		else
		{
			success(new DriveFile(this.ui, data, resp));
		}
	}), error);
};

/**
 * Returns a multipart upload request for the given metadata and data, which
 * creates a new file if id is null. No new revision is created if revision
 * is false. The optional etag is sent in an If-Match header.
 */
DriveClient.prototype.createUploadRequest = function(id, metadata, data, revision, binary, etag, pinned)
{
	binary = (binary != null) ? binary : false;
	var bd = '-------314159265358979323846';
	var delim = '\r\n--' + bd + '\r\n';
	var close = '\r\n--' + bd + '--';
	var ctype = 'application/octet-stream';
	
	var headers = {'Content-Type' : 'multipart/mixed; boundary="' + bd + '"'};
	
	if (etag != null)
	{
		headers['If-Match'] = etag;
	}

	var reqObj = 
	{
		'fullUrl': 'https://content.googleapis.com/upload/drive/v2/files' + (id != null ? '/' + id : '') +
			'?uploadType=multipart&supportsAllDrives=true&enforceSingleParent=true&fields=' + this.allFields,
		'method': (id != null) ? 'PUT' : 'POST',
		'headers': headers,
		'params': delim + 'Content-Type: application/json\r\n\r\n' + JSON.stringify(metadata) + delim +
			'Content-Type: ' + ctype + '\r\n' + 'Content-Transfer-Encoding: base64\r\n' + '\r\n' +
			((data != null) ? ((binary) ? data : ((window.btoa) ?
				Graph.base64EncodeUnicode(data) : Base64.encode(data))) : '') + close
	}

	if (!revision)
	{
		reqObj.fullUrl += '&newRevision=false';
	}
	
	if (pinned)
	{
		reqObj.fullUrl += '&pinned=true';
	}
	
	return reqObj;
};

/**
 * Returns a Google Picker builder for selecting files and folders to link
 * to.
 */
DriveClient.prototype.createLinkPicker = function()
{
	// Links need no file type filter, so My Drive is a folders view
	return this.createPickerBuilder([
		new google.picker.DocsView(google.picker.ViewId.FOLDERS)
			.setParent('root')
			.setIncludeFolders(true)
			.setSelectFolderEnabled(true),
		new google.picker.DocsView()
			.setIncludeFolders(true)
			.setSelectFolderEnabled(true),
		new google.picker.DocsView()
			.setIncludeFolders(true)
			.setEnableDrives(true)
			.setSelectFolderEnabled(true),
		google.picker.ViewId.RECENTLY_PICKED]);
};

/**
 * Shows the Google Picker for selecting a file and passes the ID and the
 * document of the picked file to fn. By default, the picked file is loaded.
 * If acceptAllFiles is true, all file types can be picked.
 */
DriveClient.prototype.pickFile = function(fn, acceptAllFiles, cancelFn)
{
	fn = (fn != null) ? fn : mxUtils.bind(this, function(id)
	{
		this.ui.loadFile('G' + id);
	});

	if (this.ui.spinner.spin(document.body, mxResources.get('authorizing')))
	{
		this.execute(mxUtils.bind(this, function()
		{
			try
			{
				this.ui.spinner.stop();

				this.showPicker((acceptAllFiles) ? 'genericPicker' : 'filePicker', mxUtils.bind(this, function()
				{
					// No filter lists all files ('*/*' matches no files)
					var views = this.createPickerViews((acceptAllFiles) ? null : this.mimeTypes);
					views.push(google.picker.ViewId.RECENTLY_PICKED,
						new google.picker.DocsUploadView().setIncludeFolders(true));

					return this.createPickerBuilder(views);
				}), function(data)
				{
					if (data.action == google.picker.Action.PICKED)
					{
						fn(data.docs[0].id, data.docs[0]);
					}
					else if (data.action == google.picker.Action.CANCEL && cancelFn != null)
					{
						cancelFn();
					}
				}, cancelFn);
			}
			catch (e)
			{
				this.ui.spinner.stop();
				this.ui.handleError(e);
			}
		}));
	}
};

/**
 * The MIME type of Google Sheets (see pickSheet).
 */
DriveClient.prototype.sheetMimeType = 'application/vnd.google-apps.spreadsheet';

/**
 * Shows the Google Picker for Google Sheets (Google Sheets of From a sheet
 * of New, see EditorUi.pickNewDialogSheet) and passes the picked sheet to fn as
 * {id, name}. cancelFn is called if the pick or the sign-in is cancelled.
 * Only Google Sheets can be picked (setSelectableMimeTypes, as Recently
 * picked has no filter of its own); another file that is picked anyway
 * shows Invalid or missing file and calls cancelFn. Every pick is granted
 * to this app (setAppId), which is how drive.file reads a sheet that
 * draw.io did not create (see getSheetCsv).
 */
DriveClient.prototype.pickSheet = function(fn, cancelFn)
{
	var cancel = mxUtils.bind(this, function()
	{
		this.ui.spinner.stop();

		if (cancelFn != null)
		{
			cancelFn();
		}
	});

	if (this.ui.spinner.spin(document.body, mxResources.get('authorizing')))
	{
		this.execute(mxUtils.bind(this, function()
		{
			try
			{
				this.ui.spinner.stop();

				if (typeof google === 'undefined' || google.picker == null)
				{
					throw new Error(mxResources.get('unknownError'));
				}

				this.showPicker('sheetPicker', mxUtils.bind(this, function()
				{
					var views = this.createPickerViews(this.sheetMimeType);
					views.push(google.picker.ViewId.RECENTLY_PICKED);

					return this.createPickerBuilder(views)
						.setSelectableMimeTypes(this.sheetMimeType);
				}), mxUtils.bind(this, function(data)
				{
					if (data.action == google.picker.Action.PICKED && data.docs != null &&
						data.docs.length > 0 && DriveClient.isFileId(data.docs[0].id))
					{
						// Only a Google Sheet has the CSV export of getSheetCsv
						if (data.docs[0].mimeType == this.sheetMimeType)
						{
							fn({id: data.docs[0].id, name: String((data.docs[0].name != null) ?
								data.docs[0].name : '')});
						}
						else
						{
							if (cancelFn != null)
							{
								cancelFn();
							}

							this.ui.handleError({message: mxResources.get('invalidOrMissingFile')});
						}
					}
					else if (data.action == google.picker.Action.CANCEL && cancelFn != null)
					{
						cancelFn();
					}
				}), cancelFn);
			}
			catch (e)
			{
				cancel();
				this.ui.handleError(e);
			}
		}), cancel);
	}
	else if (cancelFn != null)
	{
		cancelFn();
	}
};

/**
 * Loads the Google Sheet with the given ID as CSV and passes the text to
 * success: the export of Google Drive, which has the first tab of the sheet.
 * It uses the current token (eg. of the sign-in of pickSheet) and signs in
 * only without one, as executeRequest: a sign-in without Remember has no
 * refresh token, so another sign-in would show the dialog again. Errors go
 * to error, also a sign-in that is cancelled. A 401 gets a new token and
 * one more attempt, so a second 401 is final.
 */
DriveClient.prototype.getSheetCsv = function(id, success, error)
{
	var authRetried = false;

	var cancelled = function()
	{
		error({message: mxResources.get('cancel'), code: 401});
	};

	var fn = mxUtils.bind(this, function()
	{
		this.ui.editor.loadUrl(this.GDriveV3BaseUrl + '/files/' + encodeURIComponent(id) +
			'/export?mimeType=' + encodeURIComponent('text/csv'), success,
			mxUtils.bind(this, function(e, req)
		{
			if (!authRetried && req != null && req.getStatus() == 401)
			{
				authRetried = true;
				this.execute(fn, cancelled);
			}
			else
			{
				error(e);
			}
		}), false, null, null, true, {'Authorization': 'Bearer ' + _token});
	});

	if (!DriveClient.isFileId(id))
	{
		error({message: mxResources.get('fileNotFound')});
	}
	else if (_token == null || !this.authCalled)
	{
		this.execute(fn, cancelled);
	}
	else
	{
		fn();
	}
};

/**
 * Asks the user to use the root folder or to pick a folder with the Google
 * Picker and passes the picker data to fn. If force is true, the picker is
 * shown directly.
 */
DriveClient.prototype.pickFolder = function(fn, force)
{
	var showPicker = mxUtils.bind(this, function()
	{
		try
		{
			if (this.ui.spinner.spin(document.body, mxResources.get('authorizing')))
			{
				this.execute(mxUtils.bind(this, function()
				{
					try
					{
						this.ui.spinner.stop();

						this.showPicker('folderPicker', mxUtils.bind(this, function()
						{
							var views = this.createPickerViews('application/vnd.google-apps.folder', true);
							views.push(google.picker.ViewId.RECENTLY_PICKED);

							return this.createPickerBuilder(views)
								.setSelectableMimeTypes('application/vnd.google-apps.folder')
								.setTitle(mxResources.get('pickFolder'));
						}), fn);
					}
					catch (e)
					{
						this.ui.spinner.stop();
						this.ui.handleError(e);
					}
				}));
			}
		}
		catch (e)
		{
			this.ui.handleError(e);
		}
	});
	
	if (force)
	{
		showPicker();
	}
	else if (this.ui.spinner.spin(document.body, mxResources.get('authorizing')))
	{
		this.execute(mxUtils.bind(this, function()
		{
			try
			{
				this.ui.spinner.stop();

				this.ui.confirm(mxResources.get('useRootFolder'), mxUtils.bind(this, function()
				{
					// Value of google.picker.Action.PICKED, the root folder
					// needs no Picker and its API may not be loaded
					fn({action: 'picked',
						docs: [{type: 'folder', id: 'root'}]});
				}), mxUtils.bind(this, function()
				{
					showPicker();
				}), mxResources.get('yes'), mxResources.get('noPickFolder') + '...', true);
			}
			catch (e)
			{
				this.ui.handleError(e);
			}
		}));
	}
};

/**
 * Shows the Google Picker for selecting a library and passes the ID of the
 * picked file to fn.
 */
DriveClient.prototype.pickLibrary = function(fn)
{
	if (this.ui.spinner.spin(document.body, mxResources.get('authorizing')))
	{
		this.execute(mxUtils.bind(this, function()
		{
			try
			{
				this.ui.spinner.stop();

				this.showPicker('libraryPicker', mxUtils.bind(this, function()
				{
					var views = this.createPickerViews(this.libraryMimeType +
						',application/xml,text/xml,text/plain,application/octet-stream');
					views.push(google.picker.ViewId.RECENTLY_PICKED,
						new google.picker.DocsUploadView().setIncludeFolders(true));

					return this.createPickerBuilder(views);
				}), function(data)
				{
					if (data.action == google.picker.Action.PICKED)
					{
						fn(data.docs[0].id);
					}
				});
			}
			catch (e)
			{
				this.ui.spinner.stop();
				this.ui.handleError(e);
			}
		}));
	}
};

/**
 * Shows the Google Drive sharing dialog for the file with the given ID. If
 * sharing is not available, a dialog offers to open the folder of the file
 * in Google Drive instead.
 */
DriveClient.prototype.showPermissions = function(id, file)
{
	var fallback = mxUtils.bind(this, function()
	{
		var dlg = new ConfirmDialog(this.ui, mxResources.get('googleSharingNotAvailable'), mxUtils.bind(this, function()
		{
			var url = (file != null) ? file.getFolderUrl() : 'https://drive.google.com/open?id=' + id;
			this.ui.editor.graph.openLink(url);
		}), null, mxResources.get('open'), null, null, null, null, IMAGE_PATH + '/google-share.png');
		this.ui.showDialog(dlg.container, 400, 150, true, true);
		dlg.init();
	});
	
	if (this.sharingFailed)
	{
		fallback();
	}
	else
	{
		this.checkToken(mxUtils.bind(this, function()
		{
			try
			{
				var shareClient = new gapi.drive.share.ShareClient(this.appId);
				shareClient.setOAuthToken(_token);
				shareClient.setItemIds([id]);
				shareClient.showSettingsDialog();
				
				// Workaround for https://stackoverflow.com/questions/54753169 is to check
				// if "sharing is unavailable" is showing and invoke a fallback dialog
				if ('MutationObserver' in window)
				{
					if (this.sharingObserver != null)
					{
						this.sharingObserver.disconnect();
						this.sharingObserver = null;
					}
	
					// Tries again even if observer was still around as the user may have
					// closed the dialog while waiting. TODO: Find condition to disconnect
					// observer when dialog is closed (use removedNodes?).
					this.sharingObserver = new MutationObserver(mxUtils.bind(this, function(mutations)
					{
						var done = false;
						
						for (var i = 0; i < mutations.length; i++)
						{
							for (var j = 0; j < mutations[i].addedNodes.length; j++)
							{
								var child = mutations[i].addedNodes[j];
	
								if (child.nodeName == 'BUTTON' && child.getAttribute('name') == 'ok' &&
					        		child.parentNode != null && child.parentNode.parentNode != null &&
					        		child.parentNode.parentNode.getAttribute('role') == 'dialog')
					        	{
				        			this.sharingFailed = true;
					        		child.click();
				        			fallback();
				        			done = true;
					        	}
					        	else if (child.nodeName == 'DIV' && child.className == 'shr-q-shr-r-shr-xb')
					        	{
					        		done = true;
					        	}
					        }
					    }
						
						if (done)
						{
			        		this.sharingObserver.disconnect();
		        			this.sharingObserver = null;
						}
						
					}));
					
					this.sharingObserver.observe(document, {childList: true, subtree: true});
				}
			}
			catch (e)
			{
				this.ui.handleError(e);
			}
		}));
	}
};

DriveClient.prototype.clearPersistentToken = function()
{
	//Since we have multiple accounts now, full deletion is not possible
	var authInfo = JSON.parse(this.getPersistentToken(true)) || {};
	
	//Delete current user info
	delete authInfo.current;
	delete authInfo[this.userId];
	
	//Set the next user as current
	for (var id in authInfo)
	{
		authInfo.current = {userId: id, expires: 0}; //An expired token
		break;
	}
	
	DrawioClient.prototype.setPersistentToken.call(this, JSON.stringify(authInfo));
};

DriveClient.prototype.setPersistentToken = function(userAuthInfo, sessionOnly)
{
	var authInfo = JSON.parse(this.getPersistentToken(true)) || {};
	
	userAuthInfo.userId = this.userId;
	authInfo.current = userAuthInfo;
	authInfo[this.userId] = {
		user: this.user
	};
	
	DrawioClient.prototype.setPersistentToken.call(this, JSON.stringify(authInfo), sessionOnly);
};

})();
