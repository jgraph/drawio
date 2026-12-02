/**
 * Copyright (c) 2006-2022, JGraph Holdings Ltd
 */
package com.mxgraph.online;

import java.io.BufferedReader;
import java.io.DataOutputStream;
import java.io.IOException;
import java.io.InputStreamReader;
import java.io.OutputStream;
import java.io.PrintWriter;
import java.io.StringWriter;
import java.math.BigInteger;
import java.net.HttpURLConnection;
import java.net.URL;
import java.net.URI;
import java.net.URISyntaxException;
import java.security.SecureRandom;
import java.util.HashMap;
import java.util.logging.Level;
import java.util.logging.Logger;
import java.util.regex.Pattern;

import javax.cache.Cache;
import javax.cache.CacheException;
import javax.servlet.http.HttpServlet;
import javax.servlet.http.HttpServletResponse;

import com.google.gson.Gson;
import com.google.gson.JsonElement;
import com.google.gson.JsonObject;

@SuppressWarnings("serial")
abstract public class AbsAuth extends HttpServlet implements AbsComm
{
	private static final Logger log = Logger.getLogger(AbsAuth.class.getName());
	private static final boolean DEBUG = false;
	protected static final String SEPARATOR = "/:::/";
	public static final int X_WWW_FORM_URLENCODED = 1;
	public static final int JSON = 2;
	//The state cookies, auth-state-0 to auth-state-7 on the path of the service
	//(getNewStateCookie); auth-state alone is the one of before
	private static final String STATE_COOKIE = "auth-state";
	private static final String CODE_EXCHANGE_HEADER = "X-Auth-Code-Exchange";
	private static final String TOKEN_COOKIE = "auth-token";
	protected static final int STATE_COOKIE_AGE = 600; //10 min
	//The number of state cookies (getNewStateCookie), whose names don't depend
	//on the request: any site can load getState=1 (as an image, with third-party
	//cookies allowed), also many times at once, and a name of each state would
	//have added a cookie for each load, which would push the refresh tokens out
	//of the browser's cookies of the domain (about 150 to 180 per domain)
	protected static final int STATE_SLOTS = 8;
	protected static final int TOKEN_COOKIE_AGE = 31536000; //One year
	public static boolean IS_GAE = (System.getProperty("com.google.appengine.runtime.version") == null) ? false : true;
	public static boolean USE_HTTP = "1".equals(System.getenv("DRAWIO_USE_HTTP")); // Not secure, use at your own risk
	//Non-empty segments of unreserved characters that do not start with a dot
	private static final Pattern REDIRECT_PATH_PATTERN = Pattern.compile("(/[A-Za-z0-9_~-][A-Za-z0-9._~-]*)+");
	//A state from getState=1: its cache key and a random part, 256 bits in base 32 each
	private static final Pattern STATE_PATTERN = Pattern.compile("[0-9a-v]{1,52}\\.[0-9a-v]{1,52}");
	
	public static final SecureRandom random = new SecureRandom();
	protected static Cache tokenCache;
	
	static
	{
		try
		{
			tokenCache = CacheFacade.createCache();
		}
		catch (Exception e)
		{
			e.printStackTrace();
		}
	}
	
	protected int postType = X_WWW_FORM_URLENCODED; 
	protected String cookiePath = "/";
	protected boolean withRedirectUrl = true;
	protected boolean withRedirectUrlInRefresh = true;
	protected boolean withAcceptJsonHeader = false;
	
	static public class Config 
	{
		public String REDIRECT_PATH = null, AUTH_SERVICE_URL = null;

		protected HashMap<String, String> clientSecretMap = new HashMap<>();
		
		public Config(String clientIds, String clientSecrets)
		{
			try
			{
				String[] cIds = clientIds.split(SEPARATOR);
				String[] cSecrets = clientSecrets.split(SEPARATOR);
				
				for (int i = 0; i < cIds.length; i++)
				{
					clientSecretMap.put(cIds[i], cSecrets[i]);
				}
			}
			catch (Exception e) 
			{
				throw new RuntimeException("Invalid config. " + e.getMessage());
			}
		}
		
		public String getClientSecret(String cId)
		{
			return clientSecretMap.get(cId);
		}
		
		//Clients deployed under a sub-path send the path of their redirect URI
		//(eg. /drawio/google) since it must match the one used to authorize.
		//Only a same-origin path to this service with safe characters is used.
		public String getRedirectUrl(String domain, String path)
		{
			if (path == null)
			{
				path = REDIRECT_PATH;
			}
			else if (!REDIRECT_PATH_PATTERN.matcher(path).matches() || !path.endsWith(REDIRECT_PATH))
			{
				return null;
			}

			return (USE_HTTP? "http://" : "https://") + domain + path;
		}
	}
	
	protected Config getConfig()
	{
		return null;
	}

	protected String processAuthError(String errorCode)
	{
		//Usually sending null is enough as it is used as a value for auth info
		//If more processing is needed, override this method
		return processAuthResponse("null", false);
	}
	
	protected String processAuthResponse(String authRes, boolean jsonResponse)
	{
		return "";
	}
	
	@SuppressWarnings("unchecked")
	protected static void putCacheValue(String key, String val)
	{
		int trials = 0;
		boolean done = false;
		
		do
		{
			//Exponential? back-off
			if (trials > 0)
			{
				try 
				{
					Thread.sleep(200 * trials);
				}
				catch (InterruptedException e) { }
			}
			
			trials++;
			
			try
			{
				tokenCache.put(key, val);
				done = true;
			}
			catch(Exception e)
			{
				//delay in re-trial is above
				done = false;
			}
		}
		while(!done && trials < 3);
	}

	//The refresh token of a request: the token cookie's value, whose name is
	//tokenCookie (GoogleAuth reads a cookie of each account)
	protected String getTokenFromCookieVal(String tokenCookieVal, Object request, String tokenCookie)
	{
		return tokenCookieVal;
	}

	//Keeps the new refresh token of a sign-in or a renewal in the token cookie
	protected void keepRefreshToken(String tokenCookie, String tokenCookieVal, String refreshToken, String accessToken,
		Object request, Object response)
	{
		addCookie(tokenCookie, getRefreshTokenCookie(refreshToken, tokenCookieVal, accessToken), TOKEN_COOKIE_AGE, getCookiePath(request), response);
	}

	//Another refresh token in the cookies of the request, to try where the
	//provider refused refreshToken (GoogleAuth), else null
	protected String getOtherRefreshToken(String tokenCookie, String tokenCookieVal, String refreshToken, Object request)
	{
		return null;
	}
	
	//Browsers only return cookies to requests under the cookie path so it must
	//include the context path if deployed under a sub-path (eg. /draw/github2)
	protected String getCookiePath(Object request)
	{
		return getContextPath(request) + cookiePath;
	}

	protected void logout(String tokenCookieName, String tokenCookieVal, Object request, Object response)
	{
		deleteCookie(tokenCookieName, getCookiePath(request), response);
	}
	
	//https://stackoverflow.com/questions/4390800/determine-if-a-string-is-absolute-url-or-relative-url-in-java
	public static boolean isAbsolute(String url)
	{
		if (url.startsWith("//"))  // //www.domain.com/start
		{
			return true;
		}
	
		try 
		{
			URI uri = new URI(url);
			return uri.isAbsolute();
		}
		catch (URISyntaxException e) 
		{
			return true; // Block malformed URLs also
		}
	}

	//Returns true if getState=1 issued the given state and it was not used yet,
	//and removes it if remove is true. The state starts with its cache key, which
	//is checked since it comes from the URL (memcached keys are a text protocol).
	protected static boolean isCachedState(String state, boolean remove)
	{
		if (state != null && STATE_PATTERN.matcher(state).matches())
		{
			String key = state.substring(0, state.indexOf('.'));

			if (state.equals(tokenCache.get(key)))
			{
				if (remove)
				{
					tokenCache.remove(key);
				}

				return true;
			}
		}

		return false;
	}

	//The cookie for a new state: the first of the STATE_SLOTS cookies that the
	//browser doesn't have, from one that the state picks, so that states issued
	//at once (whose requests have the same cookies) mostly take different ones;
	//with all taken, the one the state picks, whose state the new one replaces,
	//as every state replaced the last before Nov 2026. With one cookie for all
	//states, the state of a renewal in one tab replaced the one of a renewal in
	//another tab of the same browser, whose refresh then got a 401.
	protected String getNewStateCookie(String state, Object request)
	{
		int first = Math.floorMod(state.hashCode(), STATE_SLOTS);

		for (int i = 0; i < STATE_SLOTS; i++)
		{
			String name = STATE_COOKIE + "-" + ((first + i) % STATE_SLOTS);

			if (getCookieValue(name, request) == null)
			{
				return name;
			}
		}

		return STATE_COOKIE + "-" + first;
	}

	//The cookie of a state: the one that holds its key, which the state starts
	//with, in a slot or in the one auth-state cookie that the servlet before set
	//for every state (until Nov 2026; for the states it issued, 10 min at most).
	//The key only finds the cookie: the cache must still give this very state.
	protected String getStateCookie(String state, Object request)
	{
		if (state != null && STATE_PATTERN.matcher(state).matches())
		{
			String key = state.substring(0, state.indexOf('.'));

			for (int i = 0; i <= STATE_SLOTS; i++)
			{
				String name = (i < STATE_SLOTS) ? STATE_COOKIE + "-" + i : STATE_COOKIE;

				if (key.equals(getCookieValue(name, request)))
				{
					return name;
				}
			}
		}

		return null;
	}

	//The app exchanging a code that its sign-in popup handed to it (see codeRelay):
	//a GET from a page on this origin with a header that only that exchange sends.
	//Never a navigation, an image or a URL from a diagram that the app loads, which
	//have no such header, nor a POST to an AI endpoint that a configuration can
	//point here with any headers, nor a HEAD (doHead calls doGet). Another site
	//cannot send the header (no CORS), so browsers without Sec-Fetch-Site are accepted.
	protected boolean isCodeExchange(Object request)
	{
		String site = getHeader("Sec-Fetch-Site", request);

		return "GET".equals(getMethod(request)) && "1".equals(getHeader(CODE_EXCHANGE_HEADER, request)) &&
			(site == null || site.equals("same-origin"));
	}

	//JSON for an inline script: Gson escapes <, >, &, =, ' and line terminators
	//so that no value can end the script
	protected static String toScriptJson(JsonElement value)
	{
		return new Gson().toJson(value);
	}

	//The page that passes the code of a state without its cookie to the opener
	protected String processCodeRelay(String relay)
	{
		return processAuthResponse(relay, false);
	}

	protected void doGetAbst(Object request, Object response) throws IOException
	{
		String stateOnly = getParameter("getState", request);
		
		if ("1".equals(stateOnly))
		{
			String key = new BigInteger(256, random).toString(32);
			//Starts with its key so that it can be checked without the cookie
			String state = key + "." + new BigInteger(256, random).toString(32);
			putCacheValue(key, state);
			setStatus(HttpServletResponse.SC_OK, response);
			//Chrome blocks this cookie when draw.io is running in an iframe. The cookie is added to parent frame. TODO FIXME
			addCookie(getNewStateCookie(state, request), key, STATE_COOKIE_AGE, getCookiePath(request), response); //10 min to finish auth
			setHeader("Content-Type", "text/plain", response);
			setBody(state, response);
			return;
		}
		
		String code = getParameter("code", request);
		String error = getParameter("error", request);
		HashMap<String, String> stateVars = new HashMap<>();
		String secret = null, client = null, redirectUri = null, domain = null, stateToken = null, cookieToken = null, version = null, successRedirect = null, redirectPath = null;
		boolean codeRelay = false, codeExchange = false;
		
		try
		{
			String state = getParameter("state", request);
			
			try 
			{
				if (state != null)
				{
					String[] parts = state.split("&");
					
					for (String part : parts)
					{
						String[] keyVal = part.split("=");
						stateVars.put(keyVal[0], keyVal[1]);
					}
				}
			
				domain = stateVars.get("domain");
				client = stateVars.get("cId");
				stateToken = stateVars.get("token");
				version = stateVars.get("ver");
				successRedirect = stateVars.get("redirect");
				redirectPath = stateVars.get("path");

				//Redirect to a page on the same domain only (relative path)
				if (successRedirect != null && isAbsolute(successRedirect))
				{
					successRedirect = null;
				}
				
				//Answered with JSON, also if the app's cookies have the state (Firefox)
				codeExchange = code != null && isCodeExchange(request);

				if (codeExchange)
				{
					successRedirect = null;
				}

				//Get the cached state based on the cookie key: the cookie of this
				//state only, so that the cookie of another state neither takes nor
				//deletes that state
				String stateCookie = getStateCookie(stateToken, request);

				if (stateCookie != null)
				{
					//Delete cookie & cache after being used since it is a single use, by
					//the request that used the state only: another one with the state
					//(a retry of the browser while the first waits for the provider)
					//would delete the cookie before the first is done, so that a state
					//issued in the meantime could take that name, and the answer of the
					//first would then delete the cookie of that state
					if (isCachedState(stateToken, true))
					{
						cookieToken = stateToken;
						deleteCookie(stateCookie, getCookiePath(request), response);
					}
				}

				if (cookieToken == null && stateToken != null && code != null)
				{
					//No cookie of this state: an app in a cross-site iframe calls getState=1 with
					//another cookie jar than its sign-in popup (Firefox partitions the
					//iframe's cookies, Safari and Chrome with third-party cookies blocked
					//drop them). Anyone can get a state from getState=1, so a state without
					//its cookie does not show that this browser started the sign-in (login
					//CSRF). The popup hands the code to the window that opened it, which
					//checks that the state is its own and exchanges the code itself, with
					//its own cookies.
					if (codeExchange)
					{
						if (isCachedState(stateToken, true))
						{
							cookieToken = stateToken;
						}
					}
					else if ("1".equals(stateVars.get("relay")))
					{
						codeRelay = isCachedState(stateToken, false);
					}
				}
			}
			catch(Exception e)
			{
				//Ignore, incorrect arguments
				e.printStackTrace();
			}

			Config CONFIG = getConfig();
			//Null for an invalid path, which is rejected as a bad request below
			redirectUri = CONFIG.getRedirectUrl(domain != null? domain : getServerName(request), redirectPath);
			
			secret = CONFIG.getClientSecret(client);
			
			String tokenCookie = TOKEN_COOKIE + client; //Such that we support multiple client ids
			
			//TODO This code should be removed when new code is propagated
			String refreshToken = getParameter("refresh_token", request), tokenCookieVal = null;
			
			if (refreshToken == null)
			{
				tokenCookieVal = getCookieValue(tokenCookie, request);
				refreshToken = getTokenFromCookieVal(tokenCookieVal, request, tokenCookie);
			}
			
			//Logout (delete refresh token)
			String logoutParam = getParameter("doLogout", request);
			
			if ("1".equals(logoutParam))
			{
				logout(tokenCookie, tokenCookieVal, request, response);
			}
			else if (error != null)
			{
				setStatus(HttpServletResponse.SC_UNAUTHORIZED, response);
				
				// Writes JavaScript code
				setBody(processAuthError(error), response);
			}
			else if ((code == null && refreshToken == null) || client == null || redirectUri == null || secret == null)
			{
				setStatus(HttpServletResponse.SC_BAD_REQUEST, response);
			}
			else if (codeRelay)
			{
				//Writes JavaScript code that only passes the code to the opener
				JsonObject relay = new JsonObject();
				relay.addProperty("authCode", code);
				relay.addProperty("state", state);
				relay.addProperty("token", stateToken);
				setStatus(HttpServletResponse.SC_OK, response);
				setHeader("Content-Type", "text/html", response);
				setBody(processCodeRelay(toScriptJson(relay)), response);
			}
			//Reject OAuth callbacks whose state token does not match the one
			//issued for this browser session (CSRF protection). Fail closed when
			//no state was cached - e.g. it expired or the state cookie was not
			//returned and this is not the app's code exchange (see above).
			else if (stateToken == null || cookieToken == null || !stateToken.equals(cookieToken))
			{
				setStatus(HttpServletResponse.SC_UNAUTHORIZED, response);
			}
			else
			{
				Response authResp = contactOAuthServer(CONFIG.AUTH_SERVICE_URL, code, refreshToken, secret, client, redirectUri, successRedirect != null || codeExchange, 1);

				//A refresh token that the provider refused, with another one in
				//the cookies of the request (GoogleAuth, after a rollback): the
				//answer is that one's, so a temporary failure of it is no
				//refusal. Google sends no refresh token for a renewal, so no
				//cookie is written either way
				if (code == null && authResp.providerStatus == HttpServletResponse.SC_BAD_REQUEST)
				{
					String other = getOtherRefreshToken(tokenCookie, tokenCookieVal, refreshToken, request);

					if (other != null)
					{
						authResp = contactOAuthServer(CONFIG.AUTH_SERVICE_URL, code, other, secret, client, redirectUri, successRedirect != null || codeExchange, 1);
					}
				}
				
				setStatus(authResp.status, response);
				
				if (authResp.refreshToken != null)
				{
					keepRefreshToken(tokenCookie, tokenCookieVal, authResp.refreshToken, authResp.accessToken, request, response);
				}
				
				if (authResp.content != null)
				{
					if (successRedirect != null)
					{
						//successRedirect is validated above
						sendRedirect(successRedirect + "#" + Utils.encodeURIComponent(authResp.content, "UTF-8"), response);
					}
					else
					{
						if (codeExchange)
						{
							setHeader("Content-Type", "application/json", response);
						}

						setBody(authResp.content, response);
					}
				}
			}
		}
		catch (Exception e) 
		{
			setStatus(HttpServletResponse.SC_INTERNAL_SERVER_ERROR, response);
			log.log(Level.SEVERE, "AUTH-SERVLET: [" + getRemoteAddr(request)+ "] ERROR: " + e.getMessage());
		}
	}

	protected String getRefreshTokenCookie(String refreshToken, String tokenCookieVal, String accessToken) 
	{
		return refreshToken;
	}

	protected int getExpiresIn(JsonObject json)
	{
		try
		{
			return json.get("expires_in").getAsInt();
		}
		catch(Exception e)
		{
			return -1;
		}
	}
	
	protected  String getAccessToken(JsonObject json)
	{
		return json.get("access_token").getAsString();
	}
	
	protected  String getRefreshToken(JsonObject json)
	{
		try
		{
			return json.get("refresh_token").getAsString();
		}
		catch(Exception e)
		{
			return null;
		}
	}
	
	class Response
	{
		public int status = HttpServletResponse.SC_INTERNAL_SERVER_ERROR;
		//The status of the provider's answer, -1 without one
		public int providerStatus = -1;
		public String content = null;
		public String refreshToken = null;
		public String accessToken = null;
	}
	
	private Response contactOAuthServer(String authSrvUrl, String code, String refreshToken, String secret,
			String client, String redirectUri,boolean directResp, int retryCount)
	{
		HttpURLConnection con = null;
		Response response = new Response();
		
		try
		{
			URL obj = new URL(authSrvUrl);
			con = (HttpURLConnection) obj.openConnection();

			Utils.setTimeouts(con);

			con.setRequestMethod("POST");
			
			boolean jsonResponse = false;
			StringBuilder urlParameters = new StringBuilder();

			if (postType == X_WWW_FORM_URLENCODED)
			{
				con.setRequestProperty("Content-Type", "application/x-www-form-urlencoded");
				
				if (withAcceptJsonHeader)
				{
					con.setRequestProperty("Accept", "application/json");
				}
				
				urlParameters.append("client_id=");
				urlParameters.append(Utils.encodeURIComponent(client, "UTF-8"));
				urlParameters.append("&client_secret=");
				urlParameters.append(Utils.encodeURIComponent(secret, "UTF-8"));
			
				if (code != null)
				{
					if (withRedirectUrl)
					{
						urlParameters.append("&redirect_uri=");
						urlParameters.append(Utils.encodeURIComponent(redirectUri, "UTF-8"));
					}

					urlParameters.append("&code=");
					urlParameters.append(Utils.encodeURIComponent(code, "UTF-8"));
					urlParameters.append("&grant_type=authorization_code");
				}
				else
				{
					if (withRedirectUrlInRefresh)
					{
						urlParameters.append("&redirect_uri=");
						urlParameters.append(Utils.encodeURIComponent(redirectUri, "UTF-8"));
					}
					
					urlParameters.append("&refresh_token=");
					urlParameters.append(Utils.encodeURIComponent(refreshToken, "UTF-8"));
					urlParameters.append("&grant_type=refresh_token");
					jsonResponse = true;
				}
			}
			else if (postType == JSON)
			{
				con.setRequestProperty("Content-Type", "application/json");
				
				JsonObject urlParamsObj = new JsonObject();

				urlParamsObj.addProperty("client_id", client);
				urlParamsObj.addProperty("redirect_uri", redirectUri);
				urlParamsObj.addProperty("client_secret", secret);
			
				if (code != null)
				{
					urlParamsObj.addProperty("code", code);
					urlParamsObj.addProperty("grant_type", "authorization_code");
				}
				else
				{
					urlParamsObj.addProperty("refresh_token", refreshToken);
					urlParamsObj.addProperty("grant_type", "refresh_token");
					jsonResponse = true;
				}

				urlParameters.append(urlParamsObj.toString());
			}
			
			// Send post request
			con.setDoOutput(true);
			DataOutputStream wr = new DataOutputStream(con.getOutputStream());
			wr.writeBytes(urlParameters.toString());
			wr.flush();
			wr.close();

			BufferedReader in = new BufferedReader(
					new InputStreamReader(con.getInputStream()));
			String inputLine;
			StringBuffer authRes = new StringBuffer();

			while ((inputLine = in.readLine()) != null)
			{
				authRes.append(inputLine);
			}
			in.close();

			response.status = con.getResponseCode();
			
			Gson gson = new Gson();
		    
			JsonObject json = gson.fromJson(authRes.toString(), JsonElement.class).getAsJsonObject();
			String accessToken = getAccessToken(json);
			int expiresIn = getExpiresIn(json);
			response.refreshToken = getRefreshToken(json);
			response.accessToken = accessToken;
			
			JsonObject respObj = new JsonObject();
			respObj.addProperty("access_token", accessToken);
			
			if (expiresIn > -1)
			{
				respObj.addProperty("expires_in", expiresIn);
			}
			
			if (directResp)
			{
				response.content = respObj.toString();
			}
			else
			{
				// Writes JavaScript code
				response.content = processAuthResponse(toScriptJson(respObj), jsonResponse);
			}
		}
		catch(IOException e)
		{
			StringBuilder details = new StringBuilder("");
			
			if (con != null)
			{
				try
				{
					response.providerStatus = con.getResponseCode();
				}
				catch (Exception e2)
				{
					//No answer
				}

				try 
				{
					BufferedReader in = new BufferedReader(
							new InputStreamReader(con.getErrorStream()));
					
					String inputLine;

					while ((inputLine = in.readLine()) != null)
					{
						System.err.println(inputLine);
						details.append(inputLine);
						details.append("\n");
					}
					in.close();
				}
				catch (Exception e2) 
				{
					// Ignore
				}
			}
			
			if (e.getMessage() != null && e.getMessage().contains("401"))
			{
				response.status = HttpServletResponse.SC_UNAUTHORIZED;
			}
			else if (retryCount > 0 && e.getMessage() != null && e.getMessage().contains("Connection timed out"))
		    {
				return contactOAuthServer(authSrvUrl, code, refreshToken, secret,
						client, redirectUri, directResp, --retryCount);
		    }
			else
			{
				response.status = HttpServletResponse.SC_INTERNAL_SERVER_ERROR;
				e.printStackTrace();
				log.log(Level.SEVERE, "AUTH-SERVLET: [" + authSrvUrl+ "] ERROR: " + e.getMessage() + " -> " + details.toString());
			}
			
			if (DEBUG)
			{
				StringWriter sw = new StringWriter();
				PrintWriter pw = new PrintWriter(sw);
				e.printStackTrace(pw);
				pw.println(details.toString());
				pw.flush();
				response.content = sw.toString();
			}
		}
		
		return response;
	}

}
