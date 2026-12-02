/**
 * Copyright (c) 2006-2022, JGraph Holdings Ltd
 */
package com.mxgraph.online;

import java.io.BufferedReader;
import java.io.IOException;
import java.io.InputStreamReader;
import java.net.HttpURLConnection;
import java.net.URL;
import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.security.NoSuchAlgorithmException;
import java.util.ArrayList;
import java.util.LinkedHashSet;
import java.util.List;

import com.google.gson.Gson;
import com.google.gson.JsonElement;

@SuppressWarnings("serial")
abstract public class GoogleAuth extends AbsAuth
{
	public static String CLIENT_SECRET_FILE_PATH = "google_client_secret";
	public static String CLIENT_ID_FILE_PATH = "google_client_id";
	
	private static Config CONFIG = null;
	
	protected Config getConfig()
	{
		if (CONFIG == null)
		{
			String clientSerets = SecretFacade.getSecret(CLIENT_SECRET_FILE_PATH, getServletContext()), 
				clientIds = SecretFacade.getSecret(CLIENT_ID_FILE_PATH, getServletContext());
			
			CONFIG = new Config(clientIds, clientSerets);
			CONFIG.REDIRECT_PATH = "/google";
			CONFIG.AUTH_SERVICE_URL = "https://www.googleapis.com/oauth2/v4/token";
		}
		
		return CONFIG;
	}

	public GoogleAuth()
	{
		super();
		cookiePath = "/google";
	}
	
	//The token cookie of one Google account (since Nov 2026), <tokenCookie>_<userId>
	//(tokenCookie is auth-token<client>), with the refresh token of the account.
	//Until then the one cookie auth-token<client> held the tokens of all Google
	//accounts of the browser (<userId>:<token>, joined by SEPARATOR), and each
	//sign-in wrote all of it: of two sign-ins whose answers overlapped the later
	//one dropped the new token of the earlier one, and above the 4096 bytes that
	//browsers keep of a cookie (about 30 accounts) the browser ignored it. That
	//cookie is still read for an account without a cookie of its own, and
	//nothing writes it any more: a logout marks the account's entry there
	//(getLogoutMark), and deletes that cookie once all of its entries are
	//marked. Only a sign-in writes a token, and only its own account's: a
	//renewal reads cookies only, so an answer that comes after a logout or a
	//newer sign-in can't bring back or replace a token, and no answer deletes
	//a mark while that cookie stays (as the auth worker, its README). Only
	//letters, digits, '.', '_' and '-' go
	//into a name: the user ID of a renewal or a logout comes from the URL, and so
	//does the client ID of a logout.
	protected String getAccountCookie(String tokenCookie, String userId)
	{
		return (userId != null && tokenCookie.matches("[A-Za-z0-9.-]+") && userId.matches("[A-Za-z0-9._-]{1,255}")) ?
			tokenCookie + "_" + userId : null;
	}

	//The refresh token of the account in the cookie of before, else null
	protected String getEntry(String tokenCookieVal, String userId)
	{
		if (tokenCookieVal != null && userId != null)
		{
			String[] tokens = tokenCookieVal.split(SEPARATOR);
			
			for (int i = 0; i < tokens.length; i++)
			{
				if (tokens[i].startsWith(userId + ":"))
				{
					return tokens[i].substring(userId.length() + 1);
				}
			}
		}

		return null;
	}

	//The mark of a logout of an entry of the cookie of before (<userId>:<token>):
	//auth-out_ and the first 16 hex digits of the SHA-256 of that cookie's name
	//(auth-token<client>) and the entry, =1, 27 bytes for a year. Nothing
	//writes that cookie any more, so a logout can't take its account out of it
	//(writing it again from the cookies of a request brought back the account
	//of another logout at the same time): it marks the entry instead, and no
	//renewal takes a marked entry. The mark has a name of its own, which no
	//sign-in and no logout of another account deletes while that cookie is
	//there, and is of that entry only: a new token of the account in that
	//cookie (a sign-in with the servlet before, after a rollback) is another
	//entry, with another mark. It holds a hash, never a token (as the auth
	//worker, its README)
	public static final String LOGOUT_MARK = "auth-out_";

	protected static String getLogoutMark(String tokenCookie, String entry)
	{
		try
		{
			byte[] hash = MessageDigest.getInstance("SHA-256").digest((tokenCookie + " " + entry).getBytes(StandardCharsets.UTF_8));
			StringBuilder mark = new StringBuilder(LOGOUT_MARK);

			for (int i = 0; i < 8; i++)
			{
				mark.append(String.format("%02x", hash[i] & 0xff));
			}

			return mark.toString();
		}
		catch (NoSuchAlgorithmException e)
		{
			throw new IllegalStateException(e);
		}
	}

	//Whether a logout marked the entry of the account in the cookie of before
	//(token is the entry's)
	protected boolean isMarked(String tokenCookie, String userId, String token, Object request)
	{
		return getCookieValue(getLogoutMark(tokenCookie, userId + ":" + token), request) != null;
	}

	//The refresh token of the account: its own cookie, else its entry in the
	//cookie of before unless a logout marked it, else that cookie's whole value
	//as before. A marked entry gives no token, so the renewal is a bad request
	//before any request to Google, and the fallback for a refused token of its
	//own (getOtherRefreshToken) skips it too
	protected String getTokenFromCookieVal(String tokenCookieVal, Object request, String tokenCookie)
	{
		String userId = getParameter("userId", request);
		String name = getAccountCookie(tokenCookie, userId);
		String own = (name != null) ? getCookieValue(name, request) : null;

		if (own != null && own.length() > 0)
		{
			return own;
		}
		
		String entry = getEntry(tokenCookieVal, userId);

		return (entry != null) ? (isMarked(tokenCookie, userId, entry, request) ? null : entry) : tokenCookieVal;
	}

	//A token of its own that Google refused, of an account with another token
	//in the cookie of before that no logout marked: after a rollback the
	//servlet before signs it in again there, and the own one can have been
	//revoked since. The renewal then answers with the entry's answer and writes
	//no cookie, so the own cookie stays until a sign-in or a logout, and a late
	//answer changes nothing
	protected String getOtherRefreshToken(String tokenCookie, String tokenCookieVal, String refreshToken, Object request)
	{
		String userId = getParameter("userId", request);
		String entry = getEntry(tokenCookieVal, userId);

		return (entry != null && entry.length() > 0 && !entry.equals(refreshToken) && !isMarked(tokenCookie, userId, entry, request)) ?
			entry : null;
	}


	//The account of an access token (Google's user info), or null
	protected String getUserId(String accessToken)
	{
		HttpURLConnection con = null;
		String userId = null;
		
		try
		{
			URL obj = new URL("https://www.googleapis.com/oauth2/v2/userinfo?alt=json");
			con = (HttpURLConnection) obj.openConnection();

			Utils.setTimeouts(con);

			con.setRequestProperty("Authorization", "Bearer " + accessToken);
			con.setRequestProperty("User-Agent", "draw.io");
			int status = con.getResponseCode();
			
			if (status >= 200 && status <= 299)
			{
				BufferedReader in = new BufferedReader(
						new InputStreamReader(con.getInputStream()));
				String inputLine;
				StringBuffer strRes = new StringBuffer();
				
				while ((inputLine = in.readLine()) != null)
				{
					strRes.append(inputLine);
				}
				in.close();
				
				userId = new Gson().fromJson(strRes.toString(), JsonElement.class).getAsJsonObject().get("id").getAsString();
			}
		}
		catch(Exception e)
		{
			e.printStackTrace();
		}

		return userId;
	}

	//The new refresh token of a sign-in in the cookie of its account (the cookie
	//of before stays as it is: the own cookie wins). Without the account nothing
	//is written, so the tokens of the other accounts stay (until Nov 2026 the one
	//cookie was written again as it was)
	protected void keepRefreshToken(String tokenCookie, String tokenCookieVal, String refreshToken, String accessToken,
		Object request, Object response)
	{
		String userId = getUserId(accessToken);
		String name = getAccountCookie(tokenCookie, userId);

		if (name != null)
		{
			deleteOldestAccounts(tokenCookie, name, refreshToken, request, response);
			addCookie(name, refreshToken, TOKEN_COOKIE_AGE, getCookiePath(request), response);
		}
	}

	//The most bytes of the token cookies of a client, the cookie of before and
	//the marks of logouts included: as many as the cookie of before could take
	//(browsers keep 4096 bytes of a cookie), so a request to /google is about as
	//large as before Nov 2026, far below the 8 KB of headers of Tomcat and
	//Apache. With a client ID of 72 characters, user IDs of 21 digits and
	//tokens of about 100 characters a cookie of an account is about 230 bytes:
	//17 accounts, fewer next to the cookie of before (as the auth worker's
	//GOOGLE_TOKEN_BYTES)
	public static final int TOKEN_BYTES = 4096;

	//The names of the token cookies of the client's accounts in the request, in
	//their order
	protected List<String> getAccountCookies(String tokenCookie, Object request)
	{
		List<String> names = new ArrayList<>();

		for (String cName : new LinkedHashSet<>(getCookieNames(request)))
		{
			if (cName.startsWith(tokenCookie + "_") && cName.equals(getAccountCookie(tokenCookie, cName.substring(tokenCookie.length() + 1))))
			{
				names.add(cName);
			}
		}

		return names;
	}

	//The bytes of a cookie of the request (name=value), 0 without it
	protected int getCookieBytes(String name, Object request)
	{
		String value = getCookieValue(name, request);

		return (value != null) ? name.length() + 1 + value.length() : 0;
	}

	//Before a sign-in writes the cookie of its account (name=value), deletes the
	//cookies of the client's other accounts that signed in first until the token
	//cookies, the cookie of before, the marks of logouts and the new one take
	//TOKEN_BYTES at most: the first in the Cookie header, which browsers list in
	//the order in which they were created (RFC 6265 5.4; an overwrite keeps that
	//time). Only cookies of accounts go, never the sign-in's own (it is always
	//written), the cookie of before or a mark (that would give its account back
	//its entry): next to a full cookie of before the marks can take about 850
	//bytes more, 27 for each of its entries. The marks of every client count,
	//as all of them go to /google. A delete by name can only take a token,
	//never bring one back: two sign-ins at once can leave a cookie more each,
	//and a late one can delete the cookie of an account that logged out and
	//signed in again meanwhile if that one was the oldest
	protected void deleteOldestAccounts(String tokenCookie, String name, String value, Object request, Object response)
	{
		List<String> others = new ArrayList<>();
		int bytes = name.length() + 1 + value.length() + getCookieBytes(tokenCookie, request);

		for (String cName : new LinkedHashSet<>(getCookieNames(request)))
		{
			if (cName.startsWith(LOGOUT_MARK))
			{
				bytes += getCookieBytes(cName, request);
			}
		}

		for (String cName : getAccountCookies(tokenCookie, request))
		{
			if (!cName.equals(name))
			{
				bytes += getCookieBytes(cName, request);
				others.add(cName);
			}
		}

		for (int i = 0; i < others.size() && bytes > TOKEN_BYTES; i++)
		{
			deleteCookie(others.get(i), getCookiePath(request), response);
			bytes -= getCookieBytes(others.get(i), request);
		}
	}
	
	//The header of the logout of the app's last Google account (isLastAccount)
	private static final String LAST_ACCOUNT_HEADER = "X-Auth-Last-Account";

	//The logout of the app's last Google account (DriveClient.logout), which
	//deletes the cookie of before with the tokens of all its accounts: a GET
	//from a page on this origin with a header that only that logout sends, as
	//for the code exchange (AbsAuth.isCodeExchange). Never a flag in the URL
	//(lastAccount=1 until a review of #1871): the logout is a GET and the token
	//cookies are SameSite=none, so any page can load it from the visitor's
	//browser (as an image or a link), and so can a URL of a diagram that the
	//app loads (#U, the images of an export), with a user ID that it knows (no
	//secret), and it took the tokens of all the visitor's other accounts of
	//that cookie. Nor a POST (an AI endpoint that a configuration points here
	//with any headers). Another site cannot send the header (no CORS), so
	//browsers without Sec-Fetch-Site are accepted (as the auth worker)
	protected boolean isLastAccount(Object request)
	{
		String site = getHeader("Sec-Fetch-Site", request);

		return "GET".equals(getMethod(request)) && "1".equals(getHeader(LAST_ACCOUNT_HEADER, request)) &&
			(site == null || site.equals("same-origin"));
	}

	//A logout ends one account (without a user ID nothing is deleted, as
	//before): it deletes the account's own cookie, and if the account has an
	//entry in the cookie of before that no logout marked yet, marks it
	//(getLogoutMark). Where that leaves every entry of that cookie marked, it
	//deletes that cookie and the marks of its entries instead, so logging out
	//of every account leaves no token cookie. An entry counts as unmarked also
	//where its account has a cookie of its own, as the renewal falls back to
	//the entry where Google refuses that one (getOtherRefreshToken). So a logout
	//never deletes a token cookie of another account, or a mark while the
	//cookie of before stays, and never writes that cookie. Two logouts at once
	//of the last two unmarked entries each mark their own, and that cookie
	//stays, its entries marked, until it expires (as the auth worker, its
	//README). The logout of the app's last Google account (isLastAccount,
	//DriveClient.isLastAccount) deletes that cookie and the marks of its
	//entries in any case: that cookie can have the entry of an account that
	//the app no longer has, which never logs out and so stays unmarked, and
	//that cookie with all its tokens stayed after the logout of every account
	//(until a review of #1880). Cookies of accounts with a token stay, as the
	//app may not have stored a sign-in of another tab yet. Only the app can
	//send the flag (isLastAccount: until a review of #1871 a page of another
	//site that knew one user ID of the cookie of before sent it in the URL
	//and took the tokens of all its accounts), and it counts only for an
	//account with a token cookie or an entry, so that not even the app can
	//delete that cookie with a made-up user ID
	protected void logout(String tokenCookieName, String tokenCookieVal, Object request, Object response)
	{
		String userId = getParameter("userId", request);
		String name = getAccountCookie(tokenCookieName, userId);

		if (name != null)
		{
			String own = getEntry(tokenCookieVal, userId);
			boolean last = isLastAccount(request) && (getCookieValue(name, request) != null || own != null);
			deleteCookie(name, getCookiePath(request), response);

			if (last && tokenCookieVal != null)
			{
				deleteCookie(tokenCookieName, getCookiePath(request), response);

				for (String entry : tokenCookieVal.split(SEPARATOR))
				{
					if (entry.indexOf(':') > 0 && getCookieValue(getLogoutMark(tokenCookieName, entry), request) != null)
					{
						deleteCookie(getLogoutMark(tokenCookieName, entry), getCookiePath(request), response);
					}
				}
			}
			else if (own != null && !isMarked(tokenCookieName, userId, own, request))
			{
				List<String> marks = new ArrayList<>();
				boolean unmarked = false;

				for (String entry : tokenCookieVal.split(SEPARATOR))
				{
					if (entry.indexOf(':') > 0 && !entry.equals(userId + ":" + own))
					{
						String mark = getLogoutMark(tokenCookieName, entry);

						if (getCookieValue(mark, request) != null)
						{
							marks.add(mark);
						}
						else
						{
							unmarked = true;
						}
					}
				}

				if (unmarked)
				{
					addCookie(getLogoutMark(tokenCookieName, userId + ":" + own), "1", TOKEN_COOKIE_AGE, getCookiePath(request), response);
				}
				else
				{
					deleteCookie(tokenCookieName, getCookiePath(request), response);

					for (String mark : marks)
					{
						deleteCookie(mark, getCookiePath(request), response);
					}
				}
			}
		}
	}

	
	protected String processAuthResponse(String authRes, boolean jsonResponse)
	{
		return processAuthResponse(authRes, jsonResponse, false);
	}

	//The same-window sign-in gets its state in this window, so its cookie is
	//always here and the code relay never needs driveLoader.js
	protected String processCodeRelay(String relay)
	{
		return processAuthResponse(relay, false, true);
	}

	private String processAuthResponse(String authRes, boolean jsonResponse, boolean openerOnly)
	{
		StringBuffer res = new StringBuffer();
		
		//In Office Add-in, we don't have access to opened window to attach a function to it, 
		//	also with the redirect (since we had to open google auth in the same window) we lost Office Messaging.
		//	This is due to using Google own file picker instead of creating our own picker 
		//	(as we did with OneDrive since its picker only support popup windows which is not supported in Office)
		//	This is why we load driveLoader.js which define onGDriveCallback and redirects automatically to the page including the picker
		//	For other scenarios, we use another function name (onGoogleDriveCallback)
		if (!jsonResponse)
		{
			res.append("<!DOCTYPE html><html><head>");

			if (!openerOnly)
			{
				res.append("<script src=\"/connect/office365/js/driveLoader.js\" type=\"text/javascript\"></script>");
			}

			res.append("<script type=\"text/javascript\">");
			res.append("(function() { var authInfo = ");  //The following is a json containing access_token
		}
		
		res.append(authRes);
		
		if (!jsonResponse)
		{
			res.append(";");
			res.append("if (window.opener != null && window.opener.onGoogleDriveCallback != null)"); 
			res.append("{");
			res.append("	window.opener.onGoogleDriveCallback(authInfo, window);");

			if (!openerOnly)
			{
				res.append("} else {");
				res.append("	onGDriveCallback(authInfo);");
			}

			res.append("}");
			res.append("})();</script>");
			res.append("</head><body></body></html>");
		}

		return res.toString();
	}
}
