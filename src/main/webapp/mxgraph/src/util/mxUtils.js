/**
 * Copyright (c) 2006-2015, JGraph Holdings Ltd
 * Copyright (c) 2006-2015, draw.io AG
 */
var mxUtils =
{
	/**
	 * Class: mxUtils
	 * 
	 * A singleton class that provides cross-browser helper methods.
	 * This is a global functionality. To access the functions in this
	 * class, use the global classname appended by the functionname.
	 * You may have to load chrome://global/content/contentAreaUtils.js
	 * to disable certain security restrictions in Mozilla for the <open>,
	 * <save>, <saveAs> and <copy> function.
	 * 
	 * For example, the following code displays an error message:
	 * 
	 * (code)
	 * mxUtils.error('Browser is not supported!', 200, false);
	 * (end)
	 * 
	 * Variable: errorResource
	 * 
	 * Specifies the resource key for the title of the error window. If the
	 * resource for this key does not exist then the value is used as
	 * the title. Default is 'error'.
	 */
	errorResource: (mxClient.language != 'none') ? 'error' : '',
	
	/**
	 * Variable: closeResource
	 * 
	 * Specifies the resource key for the label of the close button. If the
	 * resource for this key does not exist then the value is used as
	 * the label. Default is 'close'.
	 */
	closeResource: (mxClient.language != 'none') ? 'close' : '',

	/**
	 * Variable: errorImage
	 * 
	 * Defines the image used for error dialogs.
	 */
	errorImage: mxClient.imageBasePath + '/error.gif',

	/**
	 * Variable: lightDarkColorSupported
	 * 
	 * Specifies if light-dark color values are supported by the browser. If
	 * not supported, then getLightDarkColor returns the light or dark color
	 * in the cssText property, depending on the value of preferDarkColor.
	 */
	lightDarkColorSupported: function()
	{
		var colorValue = 'light-dark(white, black)';
		var element = document.createElement('div');
		element.style.color = colorValue;

		// Handles generic-light-dark color function in Firefox 140+
		var temp = element.style.color;

		// Replaces generic-light-dark with ligh-dark
		if (temp != null && temp.substring(0, 19) === 'generic-light-dark(')
		{
			temp = temp.replace('generic-light-dark', 'light-dark');
		}
		
		return temp === colorValue;
	}(),
	
	/**
	 * Variable: preferDarkColor
	 * 
	 * Specifies if the dark color should be preferred if light-dark colors
	 * values are not supported.
	 */
	preferDarkColor: false,

	/**
	 * Variable: lightDarkColorRegex
	 * 
	 * Regular expression for parsing light-dark CSS values. The arguments of
	 * rgb, rgba and var may contain up to 8 functions without functions in them
	 * (eg. var(--a, rgb(0, 0, 0)) or rgb(0 0 0 / var(--a))), so that the search
	 * is linear in the length of the value and the backtracking of the regular
	 * expression is limited (millions of functions overflowed its stack).
	 * Arguments up to an unmatched closing parenthesis searched the rest of the
	 * value at each light-dark in it.
	 */
	lightDarkColorRegex: /light-dark\(\s*(#[0-9a-fA-F]{3,8}|rgba?\([^()]+(?:\([^()]*\)[^()]*){0,8}\)|var\([^()]+(?:\([^()]*\)[^()]*){0,8}\)|[a-zA-Z]+)\s*,\s*(#[0-9a-fA-F]{3,8}|rgba?\([^()]+(?:\([^()]*\)[^()]*){0,8}\)|var\([^()]+(?:\([^()]*\)[^()]*){0,8}\)|[a-zA-Z]+)\s*\)/,

	/**
	 * Variable: varColorRegex
	 * 
	 * Regular expression for parsing CSS var function colors.
	 */
	varColorRegex: /^var\([^)]+\)/,

	/**
	 * Variable: systemColorRegex
	 *
	 * Regular expression for CSS system colors, eg. Canvas and CanvasText.
	 */
	systemColorRegex: /^\s*(AccentColor|AccentColorText|ActiveText|ButtonBorder|ButtonFace|ButtonText|Canvas|CanvasText|Field|FieldText|GrayText|Highlight|HighlightText|LinkText|Mark|MarkText|SelectedItem|SelectedItemText|VisitedText)\s*$/i,

	/**
	 * Variable: hexColorRegex
	 * 
	 * Regular expression for parsing hex color values.
	 */
	hexColorRegex: /(^#[a-zA-Z0-9]*$)/,

	/**
	 * Variable: rgbaColorRegex
	 * 
	 * Regular expression for parsing rgba CSS values.
	 */
	rgbaColorRegex: /^rgba?[\s+]?\([\s+]?(\d+)[\s+]?,[\s+]?(\d+)[\s+]?,[\s+]?(\d+)[\s+]?/i,

	/**
	 * Canvas context for resolving named colors.
	 */
	canvasContext: function()
	{
		var result = null;

		try
		{
			result = document.createElement('canvas').getContext('2d');
		}
		catch (e)
		{
			// ignore
		}

		return result;
	}(),

	/**
	 * Variable: validInvalidColor
	 * 
	 * Used for checking if a given color is a valid color. Default is rgba(0, 0, 0, 0).
	 */
	validInvalidColor: 'rgba(0, 0, 0, 0)',

	/**
	 * Variable: normalizedValidInvalidColor
	 * 
	 * ValidInvalidColor with no spaces and in lowercase, ie. rgba(0,0,0,0).
	 */
	normalizedValidInvalidColor: 'rgba(0,0,0,0)',

	/**
	 * Function: removeCursors
	 * 
	 * Removes the cursors from the style of the given DOM node and its
	 * descendants.
	 * 
	 * Parameters:
	 * 
	 * element - DOM node to remove the cursor style from.
	 */
	removeCursors: function(element)
	{
		if (element.style != null)
		{
			element.style.cursor = '';
		}
		
		var children = element.childNodes;
		
		if (children != null)
		{
	        var childCount = children.length;
	        
	        for (var i = 0; i < childCount; i += 1)
	        {
	            mxUtils.removeCursors(children[i]);
	        }
	    }
	},

	/**
	 * Function: getCurrentStyle
	 * 
	 * Returns the current style of the specified element.
	 * 
	 * Parameters:
	 * 
	 * element - DOM node whose current style should be returned.
	 */
	getCurrentStyle: function(element)
	{
		return (element != null) ?
			window.getComputedStyle(element, '') :
			null;
	},
		
	/**
	 * Function: getCssFontFamily
	 * 
	 * Gets the CSS font family or families without quotes.
	 */
	getCssFontFamily: function(fontFamily)
	{
		if (typeof fontFamily === 'string')
		{
			var tokens = fontFamily.split(',');

			for (var i = 0; i < tokens.length; i++)
			{
				tokens[i] = mxUtils.trim(tokens[i]);

				if (tokens[i].charAt(0) == '"' && tokens[i].charAt(tokens[i].length - 1) == '"')
				{
					tokens[i] = tokens[i].substring(1, tokens[i].length - 1);
				}
			}

			fontFamily = tokens.join(', ');
		}

		return fontFamily;
	},

	/**
	 * Function: parseCssFontFamily
	 * 
	 * Parses the given CSS font family or families and returns a properly
	 * quoted and escaped font family list for use in CSS.
	 */
	parseCssFontFamily: function(fontFamily, htmlEntities)
	{
		if (typeof fontFamily === 'string')
		{
			var tokens = fontFamily.split(',');

			for (var i = 0; i < tokens.length; i++)
			{
				tokens[i] = mxUtils.trim(tokens[i]);
				var hasQuotes = tokens[i].length > 2 &&
					((tokens[i].charAt(tokens[i].length - 1) == '"' &&
					tokens[i].charAt(0) == '"') ||
					(tokens[i].charAt(tokens[i].length - 1) == '\'' &&
					tokens[i].charAt(0) == '\''));

				if (hasQuotes)
				{
					tokens[i] = tokens[i].substring(1, tokens[i].length - 1);
				}

				// Quotes are required if the family is not a valid unquoted CSS
				// identifier, eg. if it contains a space or a special character
				// such as * (see github.com/jgraph/drawio-desktop/issues/1604)
				var needsQuotes = hasQuotes ||
					!/^-?[A-Za-z_\u00A0-\uFFFF][\w\u00A0-\uFFFF-]*$/.test(tokens[i]);

				if (htmlEntities)
				{
					tokens[i] = mxUtils.htmlEntities(tokens[i]);
				}

				if (needsQuotes)
				{
					// Keeps escapes and escapes quotes, line ends and a backslash
					// that would escape the closing quote, so that the family ends
					// at the closing quote
					tokens[i] = "'" + tokens[i].replace(/\\[^\n\r\f]|\\|['\n\r\f]/g, function(match)
					{
						return (match.length == 2) ? match : ((match == '\\') ? '\\\\' :
							((match == '\'') ? '\\\'' : '\\' + match.charCodeAt(0).toString(16) + ' '));
					}) + "'";
				}
			}

			fontFamily = tokens.join(', ');
		}
		
		return fontFamily;
	},
	
	/**
	 * Function: parseCssNumber
	 * 
	 * Parses the given CSS numeric value adding handling for the values thin,
	 * medium and thick (2, 4 and 6).
	 */
	parseCssNumber: function(value)
	{
		if (value == 'thin')
		{
			value = '2';
		}
		else if (value == 'medium')
		{
			value = '4';
		}
		else if (value == 'thick')
		{
			value = '6';
		}
		
		value = parseFloat(value);
		
		if (isNaN(value))
		{
			value = 0;
		}

		return value;
	},

	/**
	 * Function: parseCssSpacing
	 *
	 * Parses the given CSS-style spacing shorthand of 1-4 space-separated
	 * numbers (top, right, bottom, left with the usual CSS shorthand
	 * expansion) and returns an object with top, right, bottom and left
	 * set to the resolved non-negative numbers, or null if the value is
	 * null, cannot be parsed or resolves to zero on all sides.
	 */
	parseCssSpacing: function(value)
	{
		var result = null;

		if (value != null && value !== '')
		{
			var tokens = String(value).split(/\s+/);
			var values = [];

			for (var i = 0; i < tokens.length && values.length < 4; i++)
			{
				if (tokens[i].length > 0)
				{
					var v = parseFloat(tokens[i]);
					values.push((isFinite(v)) ? Math.max(0, v) : 0);
				}
			}

			if (values.length > 0)
			{
				var top = values[0];
				var right = (values.length > 1) ? values[1] : top;
				var bottom = (values.length > 2) ? values[2] : top;
				var left = (values.length > 3) ? values[3] : right;

				if (top > 0 || right > 0 || bottom > 0 || left > 0)
				{
					result = {top: top, right: right, bottom: bottom, left: left};
				}
			}
		}

		return result;
	},

	/**
	 * Function: setPrefixedStyle
	 * 
	 * Adds the given style with the standard name and an optional vendor prefix for the current
	 * browser.
	 * 
	 * (code)
	 * mxUtils.setPrefixedStyle(node.style, 'transformOrigin', '0% 0%');
	 * (end)
	 */
	setPrefixedStyle: function()
	{
		var prefix = null;
		
		if (mxClient.IS_OT)
		{
			prefix = 'O';
		}
		else if (mxClient.IS_SF || mxClient.IS_GC)
		{
			prefix = 'Webkit';
		}
		else if (mxClient.IS_MT)
		{
			prefix = 'Moz';
		}
		return function(style, name, value)
		{
			style[name] = value;
			
			if (prefix != null && name.length > 0)
			{
				name = prefix + name.substring(0, 1).toUpperCase() + name.substring(1);
				style[name] = value;
			}
		};
	}(),
	
	/**
	 * Function: hasScrollbars
	 * 
	 * Returns true if the overflow CSS property of the given node is either
	 * scroll or auto.
	 * 
	 * Parameters:
	 * 
	 * node - DOM node whose style should be checked for scrollbars.
	 */
	hasScrollbars: function(node)
	{
		var style = mxUtils.getCurrentStyle(node);

		return style != null && (style.overflow == 'scroll' || style.overflow == 'auto');
	},
	
	/**
	 * Function: bind
	 * 
	 * Returns a wrapper function that locks the execution scope of the given
	 * function to the specified scope. Inside funct, the "this" keyword
	 * becomes a reference to that scope.
	 */
	bind: function(scope, funct)
	{
		return function()
		{
			return funct.apply(scope, arguments);
		};
	},
	
	/**
	 * Function: eval
	 * 
	 * Evaluates the given expression using eval and returns the JavaScript
	 * object that represents the expression result. Supports evaluation of
	 * expressions that define functions and returns the function object for
	 * these expressions.
	 * 
	 * Parameters:
	 * 
	 * expr - A string that represents a JavaScript expression.
	 */
	eval: function(expr)
	{
		var result = null;

		if (expr.indexOf('function') >= 0)
		{
			try
			{
				eval('var _mxJavaScriptExpression='+expr);
				result = _mxJavaScriptExpression;
				// TODO: Use delete here?
				_mxJavaScriptExpression = null;
			}
			catch (e)
			{
				mxLog.warn(e.message + ' while evaluating ' + expr);
			}
		}
		else
		{
			try
			{
				result = eval(expr);
			}
			catch (e)
			{
				mxLog.warn(e.message + ' while evaluating ' + expr);
			}
		}
		
		return result;
	},
	
	/**
	 * Function: findNode
	 * 
	 * Returns the first node where attr equals value.
	 * This implementation does not use XPath.
	 */
	findNode: function(node, attr, value)
	{
		if (node.nodeType == mxConstants.NODETYPE_ELEMENT)
		{
			var tmp = node.getAttribute(attr);
	
			if (tmp != null && tmp == value)
			{
				return node;
			}
		}
		
		node = node.firstChild;
		
		while (node != null)
		{
			var result = mxUtils.findNode(node, attr, value);
			
			if (result != null)
			{
				return result;
			}
			
			node = node.nextSibling;
		}
		
		return null;
	},

	/**
	 * Function: getFunctionName
	 * 
	 * Returns the name for the given function.
	 * 
	 * Parameters:
	 * 
	 * f - JavaScript object that represents a function.
	 */
	getFunctionName: function(f)
	{
		var str = null;

		if (f != null)
		{
			if (f.name != null)
			{
				str = f.name;
			}
			else
			{
				str = mxUtils.trim(f.toString());
				
				if (/^function\s/.test(str))
				{
					str = mxUtils.ltrim(str.substring(9));
					var idx2 = str.indexOf('(');
					
					if (idx2 > 0)
					{
						str = str.substring(0, idx2);
					}
				}
			}
		}
		
		return str;
	},

	/**
	 * Function: indexOf
	 * 
	 * Returns the index of obj in array or -1 if the array does not contain
	 * the given object.
	 * 
	 * Parameters:
	 * 
	 * array - Array to check for the given obj.
	 * obj - Object to find in the given array.
	 */
	indexOf: function(array, obj)
	{
		if (array != null && obj != null)
		{
			for (var i = 0; i < array.length; i++)
			{
				if (array[i] == obj)
				{
					return i;
				}
			}
		}
		
		return -1;
	},

	/**
	 * Function: lastIndexOf
	 * 
	 * Returns the last index of obj in array or -1 if the array does not contain
	 * the given object.
	 * 
	 * Parameters:
	 * 
	 * array - Array to check for the given obj.
	 * obj - Object to find in the given array.
	 */
	lastIndexOf: function(array, obj)
	{
		if (array != null && obj != null)
		{
			for (var i = array.length - 1; i >= 0; i--)
			{
				if (array[i] == obj)
				{
					return i;
				}
			}
		}
		
		return -1;
	},

	/**
	 * Function: forEach
	 * 
	 * Calls the given function for each element of the given array and returns
	 * the array.
	 * 
	 * Parameters:
	 * 
	 * array - Array that contains the elements.
	 * fn - Function to be called for each object.
	 */
	forEach: function(array, fn)
	{
		if (array != null && fn != null)
		{
			for (var i = 0; i < array.length; i++)
			{
				fn(array[i]);
			}
		}
		
		return array;
	},

	/**
	 * Function: remove
	 * 
	 * Removes all occurrences of the given object in the given array or
	 * object. If there are multiple occurrences of the object, be they
	 * associative or as an array entry, all occurrences are removed from
	 * the array or deleted from the object. By removing the object from
	 * the array, all elements following the removed element are shifted
	 * by one step towards the beginning of the array.
	 * 
	 * The length of arrays is not modified inside this function.
	 * 
	 * Parameters:
	 * 
	 * obj - Object to find in the given array.
	 * array - Array to check for the given obj.
	 */
	remove: function(obj, array)
	{
		var result = null;
		
		if (typeof(array) == 'object')
		{
			var index = mxUtils.indexOf(array, obj);
			
			while (index >= 0)
			{
				array.splice(index, 1);
				result = obj;
				index = mxUtils.indexOf(array, obj);
			}
		}

		for (var key in array)
		{
			if (array[key] == obj)
			{
				delete array[key];
				result = obj;
			}
		}
		
		return result;
	},
	
	/**
	 * Function: addItems
	 * 
	 * Adds all items from the given array to the given array.
	 * If an item is an array, then its members are added.
	 * 
	 * Parameters:
	 * 
	 * to - Array to add the items to.
	 * from - Array to add the items from.
	 */
	addItems: function(to, from)
	{
		for (var i = 0; i < from.length; i++)
		{
			if (from[i] != null)
			{
				if (from[i].constructor == Array)
				{
					mxUtils.addItems(to, from[i]);
				}
				else if (mxUtils.indexOf(to, from[i]) < 0)
				{
					to.push(from[i]);
				}
			}
		}
		
		return to;
	},
	
	/**
	 * Function: isNode
	 * 
	 * Returns true if the given value is an XML node with the node name
	 * and if the optional attribute has the specified value.
	 * 
	 * This implementation assumes that the given value is a DOM node if the
	 * nodeType property is numeric, that is, if isNaN returns false for
	 * value.nodeType.
	 * 
	 * Parameters:
	 * 
	 * value - Object that should be examined as a node.
	 * nodeName - String that specifies the node name.
	 * attributeName - Optional attribute name to check.
	 * attributeValue - Optional attribute value to check.
	 */
	isNode: function(value, nodeName, attributeName, attributeValue)
	{
		if (value != null && value.constructor === Element && (nodeName == null ||
			value.nodeName.toLowerCase() == nodeName.toLowerCase()))
		{
			return attributeName == null ||
				value.getAttribute(attributeName) == attributeValue;
		}
		
		return false;
	},
	
	/**
	 * Function: isAncestorNode
	 * 
	 * Returns true if the given ancestor is an ancestor of the
	 * given DOM node in the DOM. This also returns true if the
	 * child is the ancestor.
	 * 
	 * Parameters:
	 * 
	 * ancestor - DOM node that represents the ancestor.
	 * child - DOM node that represents the child.
	 */
	isAncestorNode: function(ancestor, child)
	{
		var parent = child;
		
		while (parent != null)
		{
			if (parent == ancestor)
			{
				return true;
			}

			parent = parent.parentNode;
		}
		
		return false;
	},

	/**
	 * Function: visitNodes
	 * 
	 * Calls visitor for each child of the given node, recursively.
	 * 
	 * Parameters:
	 * 
	 * node - Parent DOM node to visit the children of.
	 * visitor - Function to be called for each child node.
	 */
	visitNodes: function(node, visitor)
	{
		if (node.nodeType == mxConstants.NODETYPE_ELEMENT)
		{
			visitor(node);
			node = node.firstChild;
			
			while (node != null)
			{
				mxUtils.visitNodes(node, visitor);
				node = node.nextSibling;
			}
		}
	},

	/**
	 * Function: getChildNodes
	 * 
	 * Returns an array of child nodes that are of the given node type.
	 * 
	 * Parameters:
	 * 
	 * node - Parent DOM node to return the children from.
	 * nodeType - Optional node type to return. Default is
	 * <mxConstants.NODETYPE_ELEMENT>.
	 */
	getChildNodes: function(node, nodeType)
	{
		nodeType = nodeType || mxConstants.NODETYPE_ELEMENT;
		
		var children = [];
		var tmp = node.firstChild;
		
		while (tmp != null)
		{
			if (tmp.nodeType == nodeType)
			{
				children.push(tmp);
			}
			
			tmp = tmp.nextSibling;
		}
		
		return children;
	},

	/**
	 * Function: getChildNodes
	 * 
	 * Removes all child nodes of the given node.
	 * 
	 * Parameters:
	 * 
	 * node - Parent DOM node to remove the children from.
	 */
	removeChildNodes: function(node)
	{
		while (node.lastChild != null)
		{
			node.removeChild(node.lastChild);
		}
	},

	/**
	 * Function: importNode
	 * 
	 * Cross browser implementation for document.importNode. Uses document.importNode
	 * in all browsers but IE, where the node is cloned by creating a new node and
	 * copying all attributes and children into it using importNode, recursively.
	 * 
	 * Parameters:
	 * 
	 * doc - Document to import the node into.
	 * node - Node to be imported.
	 * allChildren - If all children should be imported.
	 */
	importNode: function(doc, node, allChildren)
	{
		return doc.importNode(node, allChildren);
	},

	/**
	 * Function: importNodeImplementation
	 * 
	 * Full DOM API implementation for importNode without using importNode API call.
	 * 
	 * Parameters:
	 * 
	 * doc - Document to import the node into.
	 * node - Node to be imported.
	 * allChildren - If all children should be imported.
	 */
	importNodeImplementation: function(doc, node, allChildren)
	{
		switch (node.nodeType)
		{
			case 1: /* element */
			{
				var newNode = doc.createElement(node.nodeName);
				
				if (node.attributes && node.attributes.length > 0)
				{
					for (var i = 0; i < node.attributes.length; i++)
					{
						newNode.setAttribute(node.attributes[i].nodeName,
							node.getAttribute(node.attributes[i].nodeName));
					}	
				}
				
				if (allChildren && node.childNodes && node.childNodes.length > 0)
				{
					for (var i = 0; i < node.childNodes.length; i++)
					{
						newNode.appendChild(mxUtils.importNodeImplementation(doc, node.childNodes[i], allChildren));
					}
				}
				
				return newNode;
			}
			case 3: /* text */
		    case 4: /* cdata-section */
		    case 8: /* comment */
		    {
		    	return doc.createTextNode((node.nodeValue != null) ? node.nodeValue : node.value);
		    }
		};
	},

	/**
	 * Function: createXmlDocument
	 * 
	 * Returns a new, empty XML document.
	 */
	createXmlDocument: function()
	{
		var doc = null;
		
		if (document.implementation && document.implementation.createDocument)
		{
			doc = document.implementation.createDocument('', '', null);
		}
	 	
	 	return doc;
	},

	/**
	 * Function: parseXml
	 * 
	 * Parses the specified XML string into a new XML document and returns the
	 * new document.
	 * 
	 * Example:
	 * 
	 * (code)
	 * var doc = mxUtils.parseXml(
	 *   '<mxGraphModel><root><MyDiagram id="0"><mxCell/></MyDiagram>'+
	 *   '<MyLayer id="1"><mxCell parent="0" /></MyLayer><MyObject id="2">'+
	 *   '<mxCell style="strokeColor=blue;fillColor=red" parent="1" vertex="1">'+
	 *   '<mxGeometry x="10" y="10" width="80" height="30" as="geometry"/>'+
	 *   '</mxCell></MyObject></root></mxGraphModel>');
	 * (end)
	 * 
	 * Parameters:
	 * 
	 * xml - String that contains the XML data.
	 */
	parseXml: function(xml)
	{
		var parser = new DOMParser();

		var node = parser.parseFromString(xml, 'text/xml');

		var errors = (node != null) ? node.getElementsByTagName('parsererror') : null;

		if (errors != null && errors.length > 0)
		{
			// Retries with common encoding errors repaired
			node = parser.parseFromString(mxUtils.repairXml(xml), 'text/xml');
		}

		return node;
	},

	/**
	 * Variable: htmlEntityCodes
	 *
	 * Maps the names of all HTML 4 character entities, except the predefined
	 * XML entities, to their character codes. Used in <repairXml> to convert
	 * named HTML entities to character references.
	 */
	htmlEntityCodes: {'nbsp': 160, 'iexcl': 161, 'cent': 162, 'pound': 163,
		'curren': 164, 'yen': 165, 'brvbar': 166, 'sect': 167, 'uml': 168,
		'copy': 169, 'ordf': 170, 'laquo': 171, 'not': 172, 'shy': 173,
		'reg': 174, 'macr': 175, 'deg': 176, 'plusmn': 177, 'sup2': 178,
		'sup3': 179, 'acute': 180, 'micro': 181, 'para': 182, 'middot': 183,
		'cedil': 184, 'sup1': 185, 'ordm': 186, 'raquo': 187, 'frac14': 188,
		'frac12': 189, 'frac34': 190, 'iquest': 191, 'Agrave': 192,
		'Aacute': 193, 'Acirc': 194, 'Atilde': 195, 'Auml': 196, 'Aring': 197,
		'AElig': 198, 'Ccedil': 199, 'Egrave': 200, 'Eacute': 201,
		'Ecirc': 202, 'Euml': 203, 'Igrave': 204, 'Iacute': 205, 'Icirc': 206,
		'Iuml': 207, 'ETH': 208, 'Ntilde': 209, 'Ograve': 210, 'Oacute': 211,
		'Ocirc': 212, 'Otilde': 213, 'Ouml': 214, 'times': 215, 'Oslash': 216,
		'Ugrave': 217, 'Uacute': 218, 'Ucirc': 219, 'Uuml': 220, 'Yacute': 221,
		'THORN': 222, 'szlig': 223, 'agrave': 224, 'aacute': 225, 'acirc': 226,
		'atilde': 227, 'auml': 228, 'aring': 229, 'aelig': 230, 'ccedil': 231,
		'egrave': 232, 'eacute': 233, 'ecirc': 234, 'euml': 235, 'igrave': 236,
		'iacute': 237, 'icirc': 238, 'iuml': 239, 'eth': 240, 'ntilde': 241,
		'ograve': 242, 'oacute': 243, 'ocirc': 244, 'otilde': 245, 'ouml': 246,
		'divide': 247, 'oslash': 248, 'ugrave': 249, 'uacute': 250,
		'ucirc': 251, 'uuml': 252, 'yacute': 253, 'thorn': 254, 'yuml': 255,
		'OElig': 338, 'oelig': 339, 'Scaron': 352, 'scaron': 353, 'Yuml': 376,
		'fnof': 402, 'circ': 710, 'tilde': 732, 'Alpha': 913, 'Beta': 914,
		'Gamma': 915, 'Delta': 916, 'Epsilon': 917, 'Zeta': 918, 'Eta': 919,
		'Theta': 920, 'Iota': 921, 'Kappa': 922, 'Lambda': 923, 'Mu': 924,
		'Nu': 925, 'Xi': 926, 'Omicron': 927, 'Pi': 928, 'Rho': 929,
		'Sigma': 931, 'Tau': 932, 'Upsilon': 933, 'Phi': 934, 'Chi': 935,
		'Psi': 936, 'Omega': 937, 'alpha': 945, 'beta': 946, 'gamma': 947,
		'delta': 948, 'epsilon': 949, 'zeta': 950, 'eta': 951, 'theta': 952,
		'iota': 953, 'kappa': 954, 'lambda': 955, 'mu': 956, 'nu': 957,
		'xi': 958, 'omicron': 959, 'pi': 960, 'rho': 961, 'sigmaf': 962,
		'sigma': 963, 'tau': 964, 'upsilon': 965, 'phi': 966, 'chi': 967,
		'psi': 968, 'omega': 969, 'thetasym': 977, 'upsih': 978, 'piv': 982,
		'ensp': 8194, 'emsp': 8195, 'thinsp': 8201, 'zwnj': 8204, 'zwj': 8205,
		'lrm': 8206, 'rlm': 8207, 'ndash': 8211, 'mdash': 8212, 'lsquo': 8216,
		'rsquo': 8217, 'sbquo': 8218, 'ldquo': 8220, 'rdquo': 8221,
		'bdquo': 8222, 'dagger': 8224, 'Dagger': 8225, 'bull': 8226,
		'hellip': 8230, 'permil': 8240, 'prime': 8242, 'Prime': 8243,
		'lsaquo': 8249, 'rsaquo': 8250, 'oline': 8254, 'frasl': 8260,
		'euro': 8364, 'image': 8465, 'weierp': 8472, 'real': 8476,
		'trade': 8482, 'alefsym': 8501, 'larr': 8592, 'uarr': 8593,
		'rarr': 8594, 'darr': 8595, 'harr': 8596, 'crarr': 8629, 'lArr': 8656,
		'uArr': 8657, 'rArr': 8658, 'dArr': 8659, 'hArr': 8660, 'forall': 8704,
		'part': 8706, 'exist': 8707, 'empty': 8709, 'nabla': 8711,
		'isin': 8712, 'notin': 8713, 'ni': 8715, 'prod': 8719, 'sum': 8721,
		'minus': 8722, 'lowast': 8727, 'radic': 8730, 'prop': 8733,
		'infin': 8734, 'ang': 8736, 'and': 8743, 'or': 8744, 'cap': 8745,
		'cup': 8746, 'int': 8747, 'there4': 8756, 'sim': 8764, 'cong': 8773,
		'asymp': 8776, 'ne': 8800, 'equiv': 8801, 'le': 8804, 'ge': 8805,
		'sub': 8834, 'sup': 8835, 'nsub': 8836, 'sube': 8838, 'supe': 8839,
		'oplus': 8853, 'otimes': 8855, 'perp': 8869, 'sdot': 8901,
		'lceil': 8968, 'rceil': 8969, 'lfloor': 8970, 'rfloor': 8971,
		'lang': 9001, 'rang': 9002, 'loz': 9674, 'spades': 9824, 'clubs': 9827,
		'hearts': 9829, 'diams': 9830},

	/**
	 * Function: repairXml
	 *
	 * Repairs common encoding errors in the given XML string for parsing in
	 * <parseXml>: Removes characters that are not allowed in XML, removes
	 * character references to such characters, converts named HTML entities
	 * (eg. &nbsp;) to character references and escapes ampersands that are
	 * not part of an entity or character reference. Character data in valid
	 * parts of the input, including CDATA sections, is not modified, so the
	 * result is identical to the input after parsing if the input contains
	 * no errors.
	 *
	 * Parameters:
	 *
	 * text - String that contains the XML data.
	 */
	repairXml: function(text)
	{
		text = mxUtils.zapGremlins(text);

		// Ignores the content of CDATA sections at odd indices
		var parts = text.split(/(<!\[CDATA\[[\s\S]*?\]\]>)/);

		for (var i = 0; i < parts.length; i += 2)
		{
			parts[i] = parts[i].replace(
				/&(?:#([0-9]+);|#[xX]([0-9a-fA-F]+);|([a-zA-Z][a-zA-Z0-9]*);)?/g,
				function(match, dec, hex, name)
			{
				if (dec != null || hex != null)
				{
					var code = (dec != null) ? parseInt(dec, 10) : parseInt(hex, 16);

					// Removes references to characters that are not allowed in XML
					return ((code >= 32 || code == 9 || code == 10 || code == 13) &&
						(code < 0xD800 || code > 0xDFFF) && code != 0xFFFE &&
						code != 0xFFFF && code <= 0x10FFFF) ? match : '';
				}
				else if (name != null)
				{
					// Keeps predefined XML entities
					if (name == 'amp' || name == 'lt' || name == 'gt' ||
						name == 'quot' || name == 'apos')
					{
						return match;
					}

					var code = mxUtils.htmlEntityCodes[name];

					// Converts known HTML entities to character references and
					// escapes unknown entities to appear as literal text
					return (code != null) ? '&#' + code + ';' : '&amp;' + name + ';';
				}

				// Escapes ampersands that are not part of an entity
				return '&amp;';
			});
		}

		return parts.join('');
	},

	/**
	 * Function: getSvgDefs
	 * 
	 * Get or create the defs section in the given SVG element.
	 */
	getSvgDefs: function(svgRoot)
	{
		var doc = svgRoot.ownerDocument;
		var defs = svgRoot.getElementsByTagName('defs');
		var defsElt = null;
		
		if (defs.length == 0 || defs[0].parentNode != svgRoot)
		{
			defsElt = (doc.createElementNS != null) ?
				doc.createElementNS(mxConstants.NS_SVG, 'defs') :
				doc.createElement('defs');
			
			if (svgRoot.firstChild != null)
			{
				svgRoot.insertBefore(defsElt, svgRoot.firstChild);
			}
			else
			{
				svgRoot.appendChild(defsElt);
			}
		}
		else
		{
			defsElt = defs[0];
		}
	
		return defsElt;
	},

	/**
	 * Function: clearSelection
	 * 
	 * Clears the current selection in the page.
	 */
	clearSelection: function()
	{
		if (document.selection)
		{
			return function()
			{
				document.selection.empty();
			};
		}
		else if (window.getSelection)
		{
			return function()
			{
				if (window.getSelection().empty)
				{
					window.getSelection().empty();
				}
				else if (window.getSelection().removeAllRanges)
				{
					window.getSelection().removeAllRanges();
				}
			};
		}
		else
		{
			return function() { };
		}
	}(),

	/**
	 * Function: removeWhitespace
	 * 
	 * Removes the sibling text nodes for the given node that only consists
	 * of tabs, newlines and spaces.
	 * 
	 * Parameters:
	 * 
	 * node - DOM node whose siblings should be removed.
	 * before - Optional boolean that specifies the direction of the traversal.
	 */
	removeWhitespace: function(node, before)
	{
		var tmp = (before) ? node.previousSibling : node.nextSibling;
		
		while (tmp != null && tmp.nodeType == mxConstants.NODETYPE_TEXT)
		{
			var next = (before) ? tmp.previousSibling : tmp.nextSibling;
			var text = mxUtils.getTextContent(tmp);
			
			if (mxUtils.trim(text).length == 0)
			{
				tmp.parentNode.removeChild(tmp);
			}
			
			tmp = next;
		}
	},
	
	/**
	 * Function: htmlEntities
	 * 
	 * Replaces characters (less than, greater than, newlines and quotes) with
	 * their HTML entities in the given string and returns the result.
	 * 
	 * Parameters:
	 * 
	 * s - String that contains the characters to be converted.
	 * newline - If newlines should be replaced. Default is true.
	 * quotes - If single and double quotes should be replaced.
	 * Default is true.
	 * tab - If tabs should be replaced with &#x9;. Default is true.
	 */
	htmlEntities: function(s, newline, quotes, tab)
	{
		s = String((s != null) ? s : '');
		
		s = s.replace(/&/g,'&amp;'); // 38 26
		s = s.replace(/</g,'&lt;'); // 60 3C
		s = s.replace(/>/g,'&gt;'); // 62 3E

		if (quotes == null || quotes)
		{
			s = s.replace(/"/g,'&quot;'); // 34 22
			s = s.replace(/\'/g,'&#39;'); // 39 27
		}

		if (newline == null || newline)
		{
			s = s.replace(/\n/g, '&#xa;');
		}

		if (tab == null || tab)
		{
			s = s.replace(/\t/g, '&#x9;');
		}
		
		return s;
	},
	
	/**
	 * Function: decodeHtml
	 * 
	 * Replaces HTML entities with the corresponding characters in the given html string.
	 * 
	 * Parameters:
	 * html - String that contains the HTML entities to be decoded.
	 */
	decodeHtml: function(html)
	{
		var txt = document.createElement("textarea");
		txt.innerHTML = html;
		return txt.value;
	},

	/**
	 * Function: safeDecodeURIComponent
	 *
	 * Returns the given URI component decoded via decodeURIComponent, or
	 * unchanged if it is not a valid encoding, eg. if it contains a raw
	 * percent sign. Used for values that are stored URI encoded but may
	 * have been edited directly or predate the encoding.
	 *
	 * Parameters:
	 *
	 * value - String that contains the URI component to be decoded.
	 */
	safeDecodeURIComponent: function(value)
	{
		try
		{
			return decodeURIComponent(value);
		}
		catch (e)
		{
			return value;
		}
	},

	/**
	 * Function: getXml
	 * 
	 * Returns the XML content of the specified node. For Internet Explorer,
	 * all \r\n\t[\t]* are removed from the XML string and the remaining \r\n
	 * are replaced by \n. All \n are then replaced with linefeed, or &#xa; if
	 * no linefeed is defined.
	 * 
	 * Parameters:
	 * 
	 * node - DOM node to return the XML for.
	 * linefeed - Optional string that linefeeds are converted into. Default is
	 * &#xa;
	 */
	getXml: function(node, linefeed)
	{
		// Removes characters that are not allowed in XML but are
		// serialized without escaping and would break parsing
		var xml = mxUtils.zapGremlins(new XMLSerializer().serializeToString(node));

		// Replaces linefeeds with HTML Entities.
		linefeed = linefeed || '&#xa;';
		xml = xml.replace(/\n/g, linefeed);

		return xml;
	},
	
	/**
	 * Function: getPrettyXML
	 * 
	 * Returns a pretty printed string that represents the XML tree for the
	 * given node. This method should only be used to print XML for reading,
	 * use <getXml> instead to obtain a string for processing.
	 * 
	 * A prefix of the name of an element or of an attribute that is not
	 * declared on the element or on an ancestor that is written, eg. as it
	 * was declared on an ancestor of the given node, is declared on the
	 * element, as the result would not parse.
	 * 
	 * Parameters:
	 * 
	 * node - DOM node to return the XML for.
	 * tab - Optional string that specifies the indentation for one level.
	 * Default is two spaces.
	 * indent - Optional string that represents the current indentation.
	 * Default is an empty string.
	 * newline - Option string that represents a linefeed. Default is '\n'.
	 * ns - Optional default namespace of the parent. Used in recursive calls.
	 * prefixes - Optional object that maps the prefixes that are declared on
	 * the ancestors that are written to their namespaces. Used in recursive
	 * calls.
	 */
	getPrettyXml: function(node, tab, indent, newline, ns, prefixes)
	{
		var result = [];
		
		if (node != null)
		{
			tab = (tab != null) ? tab : '  ';
			indent = (indent != null) ? indent : '';
			newline = (newline != null) ? newline : '\n';
			
			if (node.nodeType == mxConstants.NODETYPE_ELEMENT)
			{
				// Declares the namespace of an element without a prefix that
				// differs from the default namespace of the parent. The
				// namespace of a prefixed element is declared with its prefix
				// below, as a default namespace would put its children without
				// a prefix into the namespace.
				if (node.prefix == null && node.namespaceURI != null &&
					node.namespaceURI != ns && node.getAttribute('xmlns') == null)
				{
					node.setAttribute('xmlns', node.namespaceURI);
				}

				// Default namespace of the children (getAttribute, as the light
				// elements of the stencil bundle have no hasAttribute)
				if (node.getAttribute('xmlns') != null)
				{
					ns = node.getAttribute('xmlns');
				}
			}
			
			if (node.nodeType == mxConstants.NODETYPE_DOCUMENT)
			{
				result.push(mxUtils.getPrettyXml(node.documentElement, tab, indent, newline, ns, prefixes));
			}
			else if (node.nodeType == mxConstants.NODETYPE_DOCUMENT_FRAGMENT)
			{
				var tmp = node.firstChild;
				
				if (tmp != null)
				{
					while (tmp != null)
					{
						result.push(mxUtils.getPrettyXml(tmp, tab, indent, newline, ns, prefixes));
						tmp = tmp.nextSibling;
					}
				}
			}
			else if (node.nodeType == mxConstants.NODETYPE_COMMENT)
			{
				var value = mxUtils.zapGremlins(mxUtils.getTextContent(node));

				if (value.length > 0)
				{
					result.push(indent + '<!--' + value + '-->' + newline);
				}
			}
			else if (node.nodeType == mxConstants.NODETYPE_TEXT)
			{
				var value = mxUtils.zapGremlins(mxUtils.trim(mxUtils.getTextContent(node)));

				if (value.length > 0)
				{
					result.push(indent + mxUtils.htmlEntities(value, false, false) + newline);
				}
			}
			else if (node.nodeType == mxConstants.NODETYPE_CDATA)
			{
				var value = mxUtils.zapGremlins(mxUtils.getTextContent(node));

				if (value.length > 0)
				{
					result.push(indent + '<![CDATA[' + value + ']]>' + newline);
				}
			}
			else
			{
				result.push(indent + '<' + node.nodeName);

				// Creates the string with the node attributes
				// and converts all HTML entities in the values
				var attrs = node.attributes;

				// Prefixes declared on this node and on the ancestors that are
				// written, and the node and attributes with other prefixes
				var scope = prefixes;
				var prefixed = (node.prefix != null) ? [node] : null;

				if (attrs != null)
				{
					for (var i = 0; i < attrs.length; i++)
					{
						var val = mxUtils.htmlEntities(mxUtils.zapGremlins(
							attrs[i].value)).replace(/\r/g, '&#xd;');
						result.push(' ' + attrs[i].nodeName + '="' + val + '"');

						if (attrs[i].prefix == 'xmlns')
						{
							// Prototype-free so that prefixes such as __proto__
							// or constructor are plain keys
							scope = (scope !== prefixes) ? scope : Object.create(prefixes || null);
							scope[attrs[i].localName] = attrs[i].value;
						}
						else if (attrs[i].prefix != null)
						{
							prefixed = prefixed || [];
							prefixed.push(attrs[i]);
						}
					}
				}

				// Declares the prefixes that are not declared on this node or on
				// an ancestor that is written, eg. as they were declared on an
				// ancestor of the given node, as the result would not parse. A
				// prefix that this node declares for another namespace, which
				// the DOM allows, is not declared again.
				if (prefixed != null)
				{
					for (var i = 0; i < prefixed.length; i++)
					{
						var prefix = prefixed[i].prefix;
						var uri = prefixed[i].namespaceURI;

						if (prefix != 'xml' && prefix != 'xmlns' && uri != null &&
							(scope == null || scope[prefix] != uri) &&
							!node.hasAttribute('xmlns:' + prefix))
						{
							scope = (scope !== prefixes) ? scope : Object.create(prefixes || null);
							scope[prefix] = uri;
							result.push(' xmlns:' + prefix + '="' + mxUtils.htmlEntities(
								mxUtils.zapGremlins(uri)).replace(/\r/g, '&#xd;') + '"');
						}
					}
				}

				// Recursively creates the XML string for each child
				// node and appends it here with an indentation
				var tmp = node.firstChild;
				
				if (tmp != null)
				{
					result.push('>' + newline);
					
					while (tmp != null)
					{
						result.push(mxUtils.getPrettyXml(tmp, tab, indent + tab, newline, ns, scope));
						tmp = tmp.nextSibling;
					}
					
					result.push(indent + '</'+ node.nodeName + '>' + newline);
				}
				else
				{
					result.push(' />' + newline);
				}
			}
		}
		
		return result.join('');
	},
	
	/**
	 * Function: extractTextWithWhitespace
	 * 
	 * Returns the text content of the specified node.
	 * 
	 * Parameters:
	 * 
	 * elems - DOM nodes to return the text for.
	 */
	extractTextWithWhitespace: function(elems)
	{
	    // Known block elements for handling linefeeds (list is not complete)
		var blocks = ['BLOCKQUOTE', 'DIV', 'H1', 'H2', 'H3', 'H4', 'H5', 'H6', 'OL', 'P', 'PRE', 'TABLE', 'UL'];
		var ret = [];
		
		function doExtract(elts)
		{
			// Single break should be ignored
			if (elts.length == 1 && (elts[0].nodeName == 'BR' ||
				elts[0].innerHTML == '\n'))
			{
				return;
			}
			
		    for (var i = 0; i < elts.length; i++)
		    {
		        var elem = elts[i];

				// DIV with a br or linefeed forces a linefeed
				if (elem.nodeName == 'BR' || elem.innerHTML == '\n' ||
					((elts.length == 1 || i == 0) && (elem.nodeName == 'DIV' &&
					elem.innerHTML.toLowerCase() == '<br>')))
		    	{
	    			ret.push('\n');
		    	}
				else
				{
			        if (elem.nodeType === 3 || elem.nodeType === 4)
			        {
			        	if (elem.nodeValue.length > 0)
			        	{
			        		ret.push(elem.nodeValue);
			        	}
			        }
			        else if (elem.nodeType !== 8 && elem.childNodes.length > 0)
					{
						doExtract(elem.childNodes);
					}
			        
	        		if (i < elts.length - 1 && mxUtils.indexOf(blocks, elts[i + 1].nodeName) >= 0)
	        		{
	        			ret.push('\n');		
	        		}
				}
		    }
		};
		
		doExtract(elems);
	    
	    return ret.join('');
	},

	/**
	 * Function: replaceTrailingNewlines
	 * 
	 * Replaces each trailing newline with the given pattern.
	 */
	replaceTrailingNewlines: function(str, pattern)
	{
		// LATER: Check is this can be done with a regular expression
		var postfix = '';
		
		while (str.length > 0 && str.charAt(str.length - 1) == '\n')
		{
			str = str.substring(0, str.length - 1);
			postfix += pattern;
		}
		
		return str + postfix;
	},

	/**
	 * Function: getNodeValue
	 * 
	 * Returns the node value of the specified node and its
	 * text and cdata children as a string. The node values
	 * are trimmed and concatenated. Returns null if no value
	 * was found.
	 * 
	 * Parameters:
	 * 
	 * node - DOM node to return the node value for.
	 */
	getNodeValue: function(node)
	{
		node = node.firstChild;
		var result = [];

		while (node != null)
		{
			if ((node.nodeType == mxConstants.NODETYPE_TEXT ||
				node.nodeType == mxConstants.NODETYPE_CDATA) &&
				node.nodeValue != null)
			{
				result.push(mxUtils.trim(node.nodeValue));
			}

			node = node.nextSibling;
		}

		return (result.length > 0) ? result.join('') : '';
	},
	
	/**
	 * Function: getTextContent
	 * 
	 * Returns the text content of the specified node.
	 * 
	 * Parameters:
	 * 
	 * node - DOM node to return the text content for.
	 */
	getTextContent: function(node)
	{
		return (node != null) ? node[(node.textContent === undefined) ? 'text' : 'textContent'] : '';
	},
	
	/**
	 * Function: setTextContent
	 * 
	 * Sets the text content of the specified node.
	 * 
	 * Parameters:
	 * 
	 * node - DOM node to set the text content for.
	 * text - String that represents the text content.
	 */
	setTextContent: function(node, text)
	{
		if (node.innerText !== undefined)
		{
			node.innerText = text;
		}
		else
		{
			node[(node.textContent === undefined) ? 'text' : 'textContent'] = text;
		}
	},
	
	/**
	 * Function: getInnerHtml
	 * 
	 * Returns the inner HTML for the given node as a string or an empty string
	 * if no node was specified. The inner HTML is the text representing all
	 * children of the node, but not the node itself.
	 * 
	 * Parameters:
	 * 
	 * node - DOM node to return the inner HTML for.
	 */
	getInnerHtml: function(node)
	{
		if (node != null)
		{
			var serializer = new XMLSerializer();
			return serializer.serializeToString(node);
		}

		return '';
	},

	/**
	 * Function: getOuterHtml
	 * 
	 * Returns the outer HTML for the given node as a string or an empty
	 * string if no node was specified. The outer HTML is the text representing
	 * all children of the node including the node itself.
	 * 
	 * Parameters:
	 * 
	 * node - DOM node to return the outer HTML for.
	 */
	getOuterHtml: function(node)
	{
		if (node != null)
		{
			var serializer = new XMLSerializer();
			return serializer.serializeToString(node);
		}

		return '';
	},
	
	/**
	 * Function: write
	 * 
	 * Creates a text node for the given string and appends it to the given
	 * parent. Returns the text node.
	 * 
	 * Parameters:
	 * 
	 * parent - DOM node to append the text node to.
	 * text - String representing the text to be added.
	 */
	write: function(parent, text)
	{
		var doc = parent.ownerDocument;
		var node = doc.createTextNode(text);
		
		if (parent != null)
		{
			parent.appendChild(node);
		}
		
		return node;
	},
	
	/**
	 * Function: writeln
	 * 
	 * Creates a text node for the given string and appends it to the given
	 * parent with an additional linefeed. Returns the text node.
	 * 
	 * Parameters:
	 * 
	 * parent - DOM node to append the text node to.
	 * text - String representing the text to be added.
	 */
	writeln: function(parent, text)
	{
		var doc = parent.ownerDocument;
		var node = doc.createTextNode(text);
		
		if (parent != null)
		{
			parent.appendChild(node);
			parent.appendChild(document.createElement('br'));
		}
		
		return node;
	},
	
	/**
	 * Function: br
	 * 
	 * Appends a linebreak to the given parent and returns the linebreak.
	 * 
	 * Parameters:
	 * 
	 * parent - DOM node to append the linebreak to.
	 */
	br: function(parent, count)
	{
		count = count || 1;
		var br = null;
		
		for (var i = 0; i < count; i++)
		{
			if (parent != null)
			{
				br = parent.ownerDocument.createElement('br');
				parent.appendChild(br);
			}
		}
		
		return br;
	},
		
	/**
	 * Function: button
	 * 
	 * Returns a new button with the given level and function as an onclick
	 * event handler.
	 * 
	 * (code)
	 * document.body.appendChild(mxUtils.button('Test', function(evt)
	 * {
	 *   alert('Hello, World!');
	 * }));
	 * (end)
	 * 
	 * Parameters:
	 * 
	 * label - String that represents the label of the button.
	 * funct - Function to be called if the button is pressed.
	 * doc - Optional document to be used for creating the button. Default is the
	 * current document.
	 */
	button: function(label, funct, doc, className)
	{
		doc = (doc != null) ? doc : document;
		
		var button = doc.createElement('button');
		mxUtils.write(button, label);

		mxEvent.addListener(button, 'click', function(evt)
		{
			funct(evt);
		});

		if (className != null)
		{
			button.className = className;
		}
		
		return button;
	},
	
	/**
	 * Function: para
	 * 
	 * Appends a new paragraph with the given text to the specified parent and
	 * returns the paragraph.
	 * 
	 * Parameters:
	 * 
	 * parent - DOM node to append the text node to.
	 * text - String representing the text for the new paragraph.
	 */
	para: function(parent, text)
	{
		var p = document.createElement('p');
		mxUtils.write(p, text);

		if (parent != null)
		{
			parent.appendChild(p);
		}
		
		return p;
	},

	/**
	 * Function: addTransparentBackgroundFilter
	 * 
	 * Adds a transparent background to the filter of the given node. This
	 * background can be used in IE8 standards mode (native IE8 only) to pass
	 * events through the node.
	 */
	addTransparentBackgroundFilter: function(node)
	{
		node.style.filter += 'progid:DXImageTransform.Microsoft.AlphaImageLoader(src=\'' +
			mxClient.imageBasePath + '/transparent.gif\', sizingMethod=\'scale\')';
	},

	/**
	 * Function: linkAction
	 * 
	 * Adds a hyperlink to the specified parent that invokes action on the
	 * specified editor.
	 * 
	 * Parameters:
	 * 
	 * parent - DOM node to contain the new link.
	 * text - String that is used as the link label.
	 * editor - <mxEditor> that will execute the action.
	 * action - String that defines the name of the action to be executed.
	 * pad - Optional left-padding for the link. Default is 0.
	 */
	linkAction: function(parent, text, editor, action, pad)
	{
		return mxUtils.link(parent, text, function()
		{
			editor.execute(action);
		}, pad);
	},

	/**
	 * Function: linkInvoke
	 * 
	 * Adds a hyperlink to the specified parent that invokes the specified
	 * function on the editor passing along the specified argument. The
	 * function name is the name of a function of the editor instance,
	 * not an action name.
	 * 
	 * Parameters:
	 * 
	 * parent - DOM node to contain the new link.
	 * text - String that is used as the link label.
	 * editor - <mxEditor> instance to execute the function on.
	 * functName - String that represents the name of the function.
	 * arg - Object that represents the argument to the function.
	 * pad - Optional left-padding for the link. Default is 0.
	 */
	linkInvoke: function(parent, text, editor, functName, arg, pad)
	{
		return mxUtils.link(parent, text, function()
		{
			editor[functName](arg);
		}, pad);
	},
	
	/**
	 * Function: link
	 * 
	 * Adds a hyperlink to the specified parent and invokes the given function
	 * when the link is clicked.
	 * 
	 * Parameters:
	 * 
	 * parent - DOM node to contain the new link.
	 * text - String that is used as the link label.
	 * funct - Function to execute when the link is clicked.
	 * pad - Optional left-padding for the link. Default is 0.
	 */
	link: function(parent, text, funct, pad)
	{
		var a = document.createElement('span');
		
		a.style.color = 'blue';
		a.style.textDecoration = 'underline';
		a.style.cursor = 'pointer';
		
		if (pad != null)
		{
			a.style.paddingLeft = pad+'px';
		}
		
		mxEvent.addListener(a, 'click', funct);
		mxUtils.write(a, text);
		
		if (parent != null)
		{
			parent.appendChild(a);
		}
		
		return a;
	},

	/**
	 * Function: getDocumentSize
	 * 
	 * Returns the client size for the current document as an <mxRectangle>.
	 */
	getDocumentSize: function()
	{
		var b = document.body;
		var d = document.documentElement;
		
		try
		{
			return new mxRectangle(0, 0, b.clientWidth || d.clientWidth, Math.max(b.clientHeight || 0, d.clientHeight));
		}
		catch (e)
		{
			return new mxRectangle();
		}
	},
	
	/**
	 * Function: fit
	 * 
	 * Makes sure the given node is inside the visible area of the window. This
	 * is done by setting the left and top in the style. 
	 */
	fit: function(node, margin)
	{
		margin = margin || 0;
		var ds = mxUtils.getDocumentSize();
		var left = parseInt(node.offsetLeft);
		var width = parseInt(node.offsetWidth);
			
		var offset = mxUtils.getDocumentScrollOrigin(node.ownerDocument);
		var sl = offset.x;
		var st = offset.y;
		var right = sl + ds.width - margin;
		
		if (left + width > right)
		{
			node.style.left = Math.max(sl + margin, right - width) + 'px';
		}
		
		var top = parseInt(node.offsetTop);
		var height = parseInt(node.offsetHeight);
		var bottom = st + ds.height - margin;
		
		if (top + height > bottom)
		{
			node.style.top = Math.max(st + margin, bottom - height) + 'px';
		}
	},

	/**
	 * Function: load
	 * 
	 * Loads the specified URL *synchronously* and returns the <mxXmlRequest>.
	 * Throws an exception if the file cannot be loaded. See <mxUtils.get> for
	 * an asynchronous implementation.
	 *
	 * Example:
	 * 
	 * (code)
	 * try
	 * {
	 *   var req = mxUtils.load(filename);
	 *   var root = req.getDocumentElement();
	 *   // Process XML DOM...
	 * }
	 * catch (ex)
	 * {
	 *   mxUtils.alert('Cannot load '+filename+': '+ex);
	 * }
	 * (end)
	 * 
	 * Parameters:
	 * 
	 * url - URL to get the data from.
	 */
	load: function(url)
	{
		var req = new mxXmlRequest(url, null, 'GET', false);
		req.send();
		
		return req;
	},

	/**
	 * Function: get
	 * 
	 * Loads the specified URL *asynchronously* and invokes the given functions
	 * depending on the request status. Returns the <mxXmlRequest> in use. Both
	 * functions take the <mxXmlRequest> as the only parameter. See
	 * <mxUtils.load> for a synchronous implementation.
	 *
	 * Example:
	 * 
	 * (code)
	 * mxUtils.get(url, function(req)
	 * {
	 *    var node = req.getDocumentElement();
	 *    // Process XML DOM...
	 * });
	 * (end)
	 * 
	 * So for example, to load a diagram into an existing graph model, the
	 * following code is used.
	 * 
	 * (code)
	 * mxUtils.get(url, function(req)
	 * {
	 *   var node = req.getDocumentElement();
	 *   var dec = new mxCodec(node.ownerDocument);
	 *   dec.decode(node, graph.getModel());
	 * });
	 * (end)
	 * 
	 * Parameters:
	 * 
	 * url - URL to get the data from.
	 * onload - Optional function to execute for a successful response.
	 * onerror - Optional function to execute on error.
	 * binary - Optional boolean parameter that specifies if the request is
	 * binary.
	 * timeout - Optional timeout in ms before calling ontimeout.
	 * ontimeout - Optional function to execute on timeout.
	 * headers - Optional with headers, eg. {'Authorization': 'token xyz'}
	 */
	get: function(url, onload, onerror, binary, timeout, ontimeout, headers)
	{
		var req = new mxXmlRequest(url, null, 'GET');
		var setRequestHeaders = req.setRequestHeaders;
		
		if (headers)
		{
			req.setRequestHeaders = function(request, params)
			{
				setRequestHeaders.apply(this, arguments);
				
				for (var key in headers)
				{
					request.setRequestHeader(key, headers[key]);
				}
			};
		}
		
		if (binary != null)
		{
			req.setBinary(binary);
		}
		
		req.send(onload, onerror, timeout, ontimeout);
		
		return req;
	},

	/**
	 * Function: getAll
	 * 
	 * Loads the URLs in the given array *asynchronously* and invokes the given function
	 * if all requests returned with a valid 2xx status. The error handler is invoked
	 * once on the first error or invalid response.
	 *
	 * Parameters:
	 * 
	 * urls - Array of URLs to be loaded.
	 * onload - Callback with array of <mxXmlRequests>.
	 * onerror - Optional function to execute on error.
	 */
	getAll: function(urls, onload, onerror)
	{
		var remain = urls.length;
		var result = [];
		var errors = 0;
		var err = function()
		{
			if (errors == 0 && onerror != null)
			{
				onerror();
			}

			errors++;
		};
		
		for (var i = 0; i < urls.length; i++)
		{
			(function(url, index)
			{
				mxUtils.get(url, function(req)
				{
					var status = req.getStatus();
					
					if (status < 200 || status > 299)
					{
						err();
					}
					else
					{
						result[index] = req;
						remain--;
						
						if (remain == 0)
						{
							onload(result);
						}
					}
				}, err);
			})(urls[i], i);
		}
		
		if (remain == 0)
		{
			onload(result);			
		}
	},
	
	/**
	 * Function: post
	 * 
	 * Posts the specified params to the given URL *asynchronously* and invokes
	 * the given functions depending on the request status. Returns the
	 * <mxXmlRequest> in use. Both functions take the <mxXmlRequest> as the
	 * only parameter. Make sure to use encodeURIComponent for the parameter
	 * values.
	 *
	 * Example:
	 * 
	 * (code)
	 * mxUtils.post(url, 'key=value', function(req)
	 * {
	 * 	mxUtils.alert('Ready: '+req.isReady()+' Status: '+req.getStatus());
	 *  // Process req.getDocumentElement() using DOM API if OK...
	 * });
	 * (end)
	 * 
	 * Parameters:
	 * 
	 * url - URL to get the data from.
	 * params - Parameters for the post request.
	 * onload - Optional function to execute for a successful response.
	 * onerror - Optional function to execute on error.
	 */
	post: function(url, params, onload, onerror)
	{
		return new mxXmlRequest(url, params).send(onload, onerror);
	},
	
	/**
	 * Function: submit
	 * 
	 * Submits the given parameters to the specified URL using
	 * <mxXmlRequest.simulate> and returns the <mxXmlRequest>.
	 * Make sure to use encodeURIComponent for the parameter
	 * values.
	 * 
	 * Parameters:
	 * 
	 * url - URL to get the data from.
	 * params - Parameters for the form.
	 * doc - Document to create the form in.
	 * target - Target to send the form result to.
	 */
	submit: function(url, params, doc, target)
	{
		return new mxXmlRequest(url, params).simulate(doc, target);
	},
	
	/**
	 * Function: loadInto
	 * 
	 * Loads the specified URL *asynchronously* into the specified document,
	 * invoking onload after the document has been loaded. This implementation
	 * does not use <mxXmlRequest>, but the document.load method.
	 * 
	 * Parameters:
	 * 
	 * url - URL to get the data from.
	 * doc - The document to load the URL into.
	 * onload - Function to execute when the URL has been loaded.
	 */
	loadInto: function(url, doc, onload)
	{
		doc.addEventListener('load', onload, false);
		doc.load(url);
	},
	
	/**
	 * Function: getValue
	 * 
	 * Returns the value for the given key in the given associative array or
	 * the given default value if the value is null.
	 * 
	 * Parameters:
	 * 
	 * array - Associative array that contains the value for the key.
	 * key - Key whose value should be returned.
	 * defaultValue - Value to be returned if the value for the given
	 * key is null.
	 */
	getValue: function(array, key, defaultValue)
	{
		var value = (array != null) ? array[key] : null;

		if (value == null)
		{
			value = defaultValue;			
		}
		
		return value;
	},

	/**
	 * Function: getColorValue
	 * 
	 * Returns the color value for the given key in the given associative array or
	 * the given default value if the value is null or 'default'.
	 * 
	 * Parameters:
	 * 
	 * array - Associative array that contains the value for the key.
	 * key - Key whose value should be returned.
	 * defaultValue - Value to be returned if the value for the given
	 * key is null.
	 */
	getColorValue: function(array, key, defaultValue)
	{
		var value = (array != null) ? array[key] : null;

		if (value == null || value == 'default')
		{
			value = defaultValue;
		}
		
		return value;
	},
	
	/**
	 * Function: getNumber
	 * 
	 * Returns the numeric value for the given key in the given associative
	 * array or the given default value (or 0) if the value is null. The value
	 * is converted to a numeric value using the Number function.
	 * 
	 * Parameters:
	 * 
	 * array - Associative array that contains the value for the key.
	 * key - Key whose value should be returned.
	 * defaultValue - Value to be returned if the value for the given
	 * key is null. Default is 0.
	 */
	getNumber: function(array, key, defaultValue)
	{
		var value = (array != null) ? array[key] : null;

		if (value == null)
		{
			value = defaultValue || 0;
		}
		
		return Number(value);
	},

	/**
	 * Function: compareNumbers
	 *
	 * Compares the given values as numbers, like a - b in a comparator of a
	 * sort, but consistently: values that are no numbers (NaN, also after the
	 * conversion of a string) are after all numbers and equal to each other,
	 * and equal infinities are equal. A comparator that returns NaN (a - b for
	 * these) makes the order of a sort depend on the engine, eg. Chrome sorts
	 * differently once the code is optimized.
	 *
	 * Parameters:
	 *
	 * a - First value to compare.
	 * b - Second value to compare.
	 */
	compareNumbers: function(a, b)
	{
		var x = Number(a), y = Number(b);
		var nx = isNaN(x), ny = isNaN(y);

		if (nx || ny)
		{
			return (nx ? 1 : 0) - (ny ? 1 : 0);
		}

		return (x < y) ? -1 : ((x > y) ? 1 : 0);
	},

	/**
	 * Function: parsePadding
	 *
	 * Parses a CSS-style padding value (1-4 space-separated numbers) into an
	 * object with n, e, s and w (top, right, bottom, left) number properties.
	 * Like CSS, one value applies to all four sides, two are vertical and
	 * horizontal, three are top, horizontal and bottom, and four are top,
	 * right, bottom and left (TRBL order, clockwise). The value is
	 * URI-decoded first: style values are URI-encoded when written from the
	 * properties panel, which turns the space separators into %20.
	 *
	 * Parameters:
	 *
	 * value - String or number containing 1-4 space-separated values.
	 */
	parsePadding: function(value)
	{
		var str = (value != null) ? String(value) : '';

		try
		{
			str = decodeURIComponent(str);
		}
		catch (e)
		{
			// keep str as-is
		}

		var parts = str.trim().split(/\s+/);
		var nums = parts.map(function(p)
		{
			var n = parseFloat(p);
			return isNaN(n) ? 0 : n;
		});

		if (nums.length === 1)
		{
			return {n: nums[0], e: nums[0], s: nums[0], w: nums[0]};
		}

		if (nums.length === 2)
		{
			return {n: nums[0], e: nums[1], s: nums[0], w: nums[1]};
		}

		if (nums.length === 3)
		{
			return {n: nums[0], e: nums[1], s: nums[2], w: nums[1]};
		}

		return {n: nums[0], e: nums[1], s: nums[2], w: nums[3]};
	},

	/**
	 * Function: isLightDarkColor
	 * 
	 * Returns true if the given color is a light-dark color.
	 */
	isLightDarkColor: function(color)
	{
		return typeof color === 'string' && mxUtils.ltrim(color).substring(0, 10) == 'light-dark';
	},

	/**
	 * Function: isVarColor
	 * 
	 * Returns true if the given color is a CSS var function.
	 */
	isVarColor: function(color)
	{
		return mxUtils.varColorRegex.test(color);
	},

	/**
	 * Function: isSystemColor
	 *
	 * Returns true if the given color is a CSS system color, eg. Canvas. The
	 * browser resolves these for the color scheme where they are used.
	 */
	isSystemColor: function(color)
	{
		return typeof color === 'string' && mxUtils.systemColorRegex.test(color);
	},

	/**
	 * Function: isVarOrSystemColor
	 *
	 * Returns true if the given color is a CSS var function or a system
	 * color. These are resolved by the browser, so they are not converted
	 * to hex values and are used as they are in both color schemes.
	 */
	isVarOrSystemColor: function(color)
	{
		return mxUtils.isVarColor(color) || mxUtils.isSystemColor(color);
	},

	/**
	 * Function: getInverseSystemColor
	 *
	 * Returns the inverse of the given system color or null if the color
	 * has no inverse system color. Canvas and CanvasText are the inverse of
	 * each other.
	 */
	getInverseSystemColor: function(color)
	{
		var name = (typeof color === 'string') ? mxUtils.trim(color).toLowerCase() : null;

		return (name == 'canvas') ? 'CanvasText' :
			((name == 'canvastext') ? 'Canvas' : null);
	},

	/**
	 * Function: hasResourceReference
	 *
	 * Returns true if the given color contains url() or src(), which load
	 * paint servers in fill and stroke and filters in drop-shadow(), or a
	 * backslash, which can escape these in CSS. Colors come from styles,
	 * which may be untrusted, and are used in SVG attributes and CSS.
	 */
	hasResourceReference: function(color)
	{
		return typeof color === 'string' && /url\(|src\(|\\/i.test(color);
	},

	/**
	 * Function: isHexColor
	 * 
	 * Returns true if the given color is a hex color.
	 */
	isHexColor: function(color)
	{
		return mxUtils.hexColorRegex.test(color);
	},

	/**
	 * Function: isRgbColor
	 * 
	 * Returns true if the given color is a RGB color.
	 */
	isRgbColor: function(color)
	{
		return mxUtils.rgbaColorRegex.test(color);
	},

	/**
	 * Function: isValidColor
	 * 
	 * Returns true if the given color is a RGB, hex or valid named color.
	 */
	isValidColor: function(color)
	{
		if (color == null)
		{
			return false;
		}
		else
		{
			color = String(color).replace(/\s/g, '');

			if (color.toLowerCase() == mxUtils.normalizedValidInvalidColor)
			{
				return true;
			}
			else if (mxUtils.canvasContext == null)
			{
				// Uses the CSS parser if the browser provides no 2D context,
				// without the keywords and functions that the canvas rejects
				return /^(#[0-9a-f]+|(rgb|hsl)a?\([\w.,%\/+-]*\)|[a-z]+)$/i.test(color) &&
					!/^(transparent|inherit|initial|unset|revert)$/i.test(color) &&
					window.CSS != null && typeof CSS.supports === 'function' &&
					CSS.supports('color', color);
			}
			else
			{
				mxUtils.canvasContext.fillStyle = mxUtils.validInvalidColor;
				mxUtils.canvasContext.fillStyle = color;

				return mxUtils.canvasContext.fillStyle != mxUtils.validInvalidColor;
			}
		}
	},

	/**
	 * Function: isDarkColor
	 * 
	 * Returns true if the given color is a dark color, eg. to determine if a
	 * light foreground improves visibility.
	 */
	isDarkColor: function(color)
	{
		var rgb = mxUtils.parseColor(color);
			
		if (rgb != null)
		{
			return rgb.a > 0.3 &&
				(0.213 * rgb.r +
				0.715 * rgb.g +
				0.072 * rgb.b < 128);
		}

		return false;
	},

	/**
	 * Function: parseLightDarkColor
	 * 
	 * Returns true if the given value is a valid color style string, that is,
	 * if it is of the form #XXXXXX, #XXX, rgb(X, Y, Z) or a light-dark color.
	 */
	parseLightDarkColor: function(color, defaultDarkColor, useLightColor)
	{
		var light = color;
		var dark = null;

		if (color != null)
		{
			var match = color.match(mxUtils.lightDarkColorRegex);
			
			if (match && match.length === 3)
			{
				light = mxUtils.trim(match[1]);
				dark = mxUtils.trim(match[2]);
			}
		}

		if (dark == null && (useLightColor ||
			mxUtils.isVarOrSystemColor(light)))
		{
			dark = light;
		}

		dark = (dark != null) ? dark : ((defaultDarkColor != null) ?
			defaultDarkColor : mxUtils.getInverseColor(light));
		
		return {light: light, dark: dark};
	},

	/**
	 * Function: getInverseColor
	 * 
	 * Creates the inverse color of the given color by inverting the RGB values
	 * and rotating the hue 180 degrees.
	 */
	getInverseColor: function(color, percentage, angle)
	{
		angle = (angle != null) ? angle : 180;
		percentage = (percentage != null) ? percentage : 93;
		
		var r = 0;
		var g = 0;
		var b = 0;
		var a = 1;

		if (color.toLowerCase() == 'transparent')
		{
			return color;
		}

		var inverse = mxUtils.getInverseSystemColor(color);

		if (inverse != null)
		{
			return inverse;
		}

		// Parses hex or rgb color
		var rgb = mxUtils.parseColor(color);

		if (rgb == null)
		{
			return color;
		}

		r = rgb.r;
		g = rgb.g;
		b = rgb.b;
		a = rgb.a;

		// Inverts colors
		function invert(num)
		{
			return Math.round((255 - num) * (percentage / 100) + num * (1 - percentage / 100));
		};

		r = invert(r);
		g = invert(g);
		b = invert(b);

		var matrix = [ // Just remember this is the identity matrix for
			1, 0, 0,   // Reds
			0, 1, 0,   // Greens
			0, 0, 1    // Blues
		];
		
		// Luminance coefficients
		var lumR = 0.2126;
		var lumG = 0.7152;
		var lumB = 0.0722;
		
		// Hue rotate coefficients
		var hueRotateR = 0.143;
		var hueRotateG = 0.140;
		var hueRotateB = 0.283;
		
		var cos = Math.cos(angle * Math.PI / 180);
		var sin = Math.sin(angle * Math.PI / 180);
		
		matrix[0] = lumR + (1 - lumR) * cos - lumR * sin;
		matrix[1] = lumG - lumG * cos - lumG * sin;
		matrix[2] = lumB - lumB * cos + (1 - lumB) * sin;
		
		matrix[3] = lumR - lumR * cos + hueRotateR * sin;
		matrix[4] = lumG + (1 - lumG) * cos + hueRotateG * sin;
		matrix[5] = lumB - lumB * cos - hueRotateB * sin;
		
		matrix[6] = lumR - lumR * cos - (1 - lumR) * sin;
		matrix[7] = lumG - lumG * cos + lumG * sin;
		matrix[8] = lumB + (1 - lumB) * cos + lumB * sin;
		
		function clamp(num)
		{
			return Math.round(Math.max(0, Math.min(255, num)));
		}
		
		var R = clamp(matrix[0] * r + matrix[1] * g + matrix[2] * b);
		var G = clamp(matrix[3] * r + matrix[4] * g + matrix[5] * b);
		var B = clamp(matrix[6] * r + matrix[7] * g + matrix[8] * b);

		return '#' + (1 << 24 | R << 16 | G << 8 | B).toString(16).slice(1) +
			(a < 1 ? ('0' + Math.round(a * 255).toString(16)).slice(-2) : '');
	},
	
	/**
	 * Function: addAlphaToColor
	 * 
	 * Adds the given transparency to the given color and returns the new color
	 * as an rgba string.
	 */
	addAlphaToColor: function(color, alpha, replaceExisting)
	{
		if (alpha != null && color != null &&
			color != 'transparent')
		{
			var rgb = mxUtils.parseColor(color);
			rgb.a = (replaceExisting) ? alpha : (rgb.a * alpha);
			color = 'rgba(' + rgb.r + ',' + rgb.g + ',' +
				rgb.b + ',' + rgb.a + ')';
		}

		return color;
	},

	/**
	 * Function: isNestedDeeper
	 *
	 * Returns true if the functions and blocks in the given string are nested
	 * deeper than the given depth. Like in CSS, a block ends only at its own
	 * closing character outside of strings, comments and escapes. Unquoted URLs
	 * are read like other values, which counts at least the levels of CSS.
	 */
	isNestedDeeper: function(value, depth)
	{
		var closing = [];
		var quote = null;

		for (var i = 0; i < value.length; i++)
		{
			var c = value.charAt(i);

			if (c == '\\')
			{
				// Skips the escaped character, also in strings
				i++;
			}
			else if (quote != null)
			{
				// A newline ends a bad string
				if (c == quote || c == '\n' || c == '\r' || c == '\f')
				{
					quote = null;
				}
			}
			else if (c == '"' || c == '\'')
			{
				quote = c;
			}
			else if (c == '/' && value.charAt(i + 1) == '*')
			{
				var end = value.indexOf('*/', i + 2);
				i = (end < 0) ? value.length : end + 1;
			}
			else if (c == '(' || c == '[' || c == '{')
			{
				closing.push((c == '(') ? ')' : ((c == '[') ? ']' : '}'));

				if (closing.length > depth)
				{
					return true;
				}
			}
			else if (closing.length > 0 && c == closing[closing.length - 1])
			{
				closing.pop();
			}
		}

		return false;
	},

	/**
	 * Function: getLightDarkColor
	 * 
	 * Returns an object with light, dark and cssText properties for the
	 * given color. If the color is a single color value, the returned
	 * value will have an inverted color for the dark property.
	 */
	getLightDarkColor: function(color, alpha, defaultDarkColor, useLightColor)
	{
		var result = {light: 'transparent', dark: 'transparent', cssText: 'transparent'};

		if (color != null && color != mxConstants.NONE)
		{
			if (typeof color === 'string')
			{
				var ld = mxUtils.parseLightDarkColor(color, defaultDarkColor, useLightColor);
				result.light = mxUtils.addAlphaToColor(ld.light, alpha);
				result.dark = mxUtils.addAlphaToColor(ld.dark, alpha);

				if (!mxUtils.lightDarkColorSupported)
				{
					result.cssText = (!mxUtils.preferDarkColor) ? result.light : result.dark;
				}
				else
				{
					result.cssText = (result.light == result.dark) ? result.light :
						'light-dark(' + result.light + ', ' + result.dark + ')';
				}
			}
			else
			{
				result.light = color;
				result.dark = color;
				result.cssText = color;
			}
		}
		
		return result;
	},
	
	/**
	 * Function: getOtherSchemeColor
	 *
	 * Returns the given color of one side of a light-dark color for use on
	 * the other side. System colors are resolved in the color scheme where
	 * they are used, so Canvas and CanvasText are replaced with their
	 * inverse, also as the fallback of a CSS var function.
	 */
	getOtherSchemeColor: function(color)
	{
		var inverse = mxUtils.getInverseSystemColor(color);

		if (inverse != null)
		{
			return inverse;
		}

		var match = (typeof color === 'string') ?
			/^(var\([^,()]+,\s*)([a-zA-Z]+)(\s*\))$/.exec(color) : null;
		inverse = (match != null) ? mxUtils.getInverseSystemColor(match[2]) : null;

		return (inverse != null) ? match[1] + inverse + match[3] : color;
	},

	/**
	 * Function: invertLightDarkColor
	 *
	 * Inverts the given light dark color by swapping the light and dark
	 * colors (see getOtherSchemeColor).
	 */
	invertLightDarkColor: function(lightDarkColor)
	{
		var result = {};

		result.light = mxUtils.getOtherSchemeColor(lightDarkColor.dark);
		result.dark = mxUtils.getOtherSchemeColor(lightDarkColor.light);
		result.cssText = (result.light == result.dark) ? result.light :
			'light-dark(' + result.light + ', ' + result.dark + ')';

		return result;
	},
	
	/**
	 * Function: getColor
	 * 
	 * Returns the color value for the given key in the given associative
	 * array or the given default value if the value is null. If the value
	 * is <mxConstants.NONE> then null is returned.
	 * 
	 * Parameters:
	 * 
	 * array - Associative array that contains the value for the key.
	 * key - Key whose value should be returned.
	 * defaultValue - Value to be returned if the value for the given
	 * key is null. Default is null.
	 */
	getColor: function(array, key, defaultValue)
	{
		var value = (array != null) ? array[key] : null;

		if (value == null)
		{
			value = defaultValue;
		}
		else if (value == mxConstants.NONE)
		{
			value = null;
		}
		
		return value;
	},

	/**
	 * Function: isEmptyObject
	 * 
	 * Returns true if the given object has no properties.
	 * 
	 * Parameters:
	 * 
	 * obj - Object to be checked.
	 */
	isEmptyObject: function(obj)
	{
		for (var key in obj)
		{
			return false;
		}

		return true;
	},
	
	/**
	 * Function: clone
	 * 
	 * Recursively clones the specified object ignoring all fieldnames in the
	 * given array of transient fields. <mxObjectIdentity.FIELD_NAME> is always
	 * ignored by this function.
	 * 
	 * Parameters:
	 * 
	 * obj - Object to be cloned.
	 * transients - Optional array of strings representing the fieldname to be
	 * ignored.
	 * shallow - Optional boolean argument to specify if a shallow clone should
	 * be created, that is, one where all object references are not cloned or,
	 * in other words, one where only atomic (strings, numbers) values are
	 * cloned. Default is false.
	 */
	clone: function(obj, transients, shallow)
	{
		shallow = (shallow != null) ? shallow : false;
		var clone = null;
		
		if (obj != null && typeof(obj.constructor) == 'function')
		{
			if (obj.constructor === Element)
			{
				clone = obj.cloneNode((shallow != null) ? !shallow : false);
			}
			else
			{
				clone = new obj.constructor();
				
				for (var i in obj)
				{
					if (i != mxObjectIdentity.FIELD_NAME && (transients == null ||
						mxUtils.indexOf(transients, i) < 0))
					{
						if (!shallow && typeof(obj[i]) == 'object')
						{
							clone[i] = mxUtils.clone(obj[i]);
						}
						else
						{
							clone[i] = obj[i];
						}
					}
				}
			}
		}
		
	    return clone;
	},

	/**
	 * Function: equalPoints
	 * 
	 * Compares all mxPoints in the given lists.
	 * 
	 * Parameters:
	 * 
	 * a - Array of <mxPoints> to be compared.
	 * b - Array of <mxPoints> to be compared.
	 */
	equalPoints: function(a, b)
	{
		if ((a == null && b != null) || (a != null && b == null) ||
			(a != null && b != null && a.length != b.length))
		{
			return false;
		}
		else if (a != null && b != null)
		{
			for (var i = 0; i < a.length; i++)
			{
				if ((a[i] != null && b[i] == null) ||
					(a[i] == null && b[i] != null) ||
					(a[i] != null && b[i] != null &&
					(a[i].x != b[i].x || a[i].y != b[i].y)))
				{
					return false;
				}
			}
		}
		
		return true;
	},

	/**
	 * Function: equalEntries
	 * 
	 * Returns true if all properties of the given objects are equal. Values
	 * with NaN are equal to NaN and unequal to any other value.
	 * 
	 * Parameters:
	 * 
	 * a - First object to be compared.
	 * b - Second object to be compared.
	 */
	equalEntries: function(a, b)
	{
		// Counts keys in b to check if all values have been compared
		var count = 0;

		if ((a == null && b != null) || (a != null && b == null) ||
			(a != null && b != null && a.length != b.length))
		{
			return false;
		}
		else if (a != null && b != null)
		{
			for (var key in b)
			{
				count++;
			}
			
			for (var key in a)
			{
				count--
				
				if ((!mxUtils.isNaN(a[key]) || !mxUtils.isNaN(b[key])) && a[key] != b[key])
				{
					return false;
				}
			}
		}
		
		return count == 0;
	},
	
	/**
	 * Function: removeDuplicates
	 * 
	 * Removes all duplicates from the given array.
	 */
	removeDuplicates: function(arr)
	{
		var dict = new mxDictionary();
		var result = [];
		
		for (var i = 0; i < arr.length; i++)
		{
			if (!dict.get(arr[i]))
			{
				result.push(arr[i]);
				dict.put(arr[i], true);
			}
		}

		return result;
	},
	
	/**
	 * Function: isNaN
	 *
	 * Returns true if the given value is of type number and isNaN returns true.
	 */
	isNaN: function(value)
	{
		return typeof(value) == 'number' && isNaN(value);
	},
	
	/**
	 * Function: extend
	 *
	 * Assigns a copy of the superclass prototype to the subclass prototype.
	 * Note that this does not call the constructor of the superclass at this
	 * point, the superclass constructor should be called explicitely in the
	 * subclass constructor. Below is an example.
	 * 
	 * (code)
	 * MyGraph = function(container, model, renderHint, stylesheet)
	 * {
	 *   mxGraph.call(this, container, model, renderHint, stylesheet);
	 * }
	 * 
	 * mxUtils.extend(MyGraph, mxGraph);
	 * (end)
	 * 
	 * Parameters:
	 * 
	 * ctor - Constructor of the subclass.
	 * superCtor - Constructor of the superclass.
	 */
	extend: function(ctor, superCtor)
	{
		var f = function() {};
		f.prototype = superCtor.prototype;
		
		ctor.prototype = new f();
		ctor.prototype.constructor = ctor;
	},

	/**
	 * Function: toString
	 * 
	 * Returns a textual representation of the specified object.
	 * 
	 * Parameters:
	 * 
	 * obj - Object to return the string representation for.
	 */
	toString: function(obj)
	{
	    var output = '';
	    
	    for (var i in obj)
	    {
	    	try
	    	{
			    if (obj[i] == null)
			    {
		            output += i + ' = [null]\n';
			    }
			    else if (typeof(obj[i]) == 'function')
			    {
		            output += i + ' => [Function]\n';
		        }
		        else if (typeof(obj[i]) == 'object')
		        {
		        	var ctor = mxUtils.getFunctionName(obj[i].constructor); 
		            output += i + ' => [' + ctor + ']\n';
		        }
		        else
		        {
		            output += i + ' = ' + obj[i] + '\n';
		        }
	    	}
	    	catch (e)
	    	{
	    		output += i + '=' + e.message;
	    	}
	    }
	    
	    return output;
	},

	/**
	 * Function: toRadians
	 * 
	 * Converts the given degree to radians.
	 */
	toRadians: function(deg)
	{
		return Math.PI * deg / 180;
	},

	/**
	 * Function: toDegree
	 * 
	 * Converts the given radians to degree.
	 */
	toDegree: function(rad)
	{
		return rad * 180 / Math.PI;
	},
	
	/**
	 * Function: arcToCurves
	 * 
	 * Converts the given arc to a series of curves and returns their control
	 * and end points, 6 numbers per curve. As in SVG, an arc with identical
	 * end points is omitted and an arc with a zero radius is a straight line.
	 */
	arcToCurves: function(x0, y0, r1, r2, angle, largeArcFlag, sweepFlag, x, y)
	{
		x -= x0;
		y -= y0;

		if (x == 0 && y == 0)
		{
			return [];
		}
		else if (r1 == 0 || r2 == 0)
		{
			return [x0, y0, x + x0, y + y0, x + x0, y + y0];
		}
        
        var fS = sweepFlag;
        var psai = angle;
        r1 = Math.abs(r1);
        r2 = Math.abs(r2);
        var ctx = -x / 2;
        var cty = -y / 2;
        var cpsi = Math.cos(psai * Math.PI / 180);
        var spsi = Math.sin(psai * Math.PI / 180);
        var rxd = cpsi * ctx + spsi * cty;
        var ryd = -1 * spsi * ctx + cpsi * cty;
        var rxdd = rxd * rxd;
        var rydd = ryd * ryd;
        var r1x = r1 * r1;
        var r2y = r2 * r2;
        var lamda = rxdd / r1x + rydd / r2y;
        var sds;
        
        if (lamda > 1) 
        {
        	r1 = Math.sqrt(lamda) * r1;
        	r2 = Math.sqrt(lamda) * r2;
        	sds = 0;
        }  
        else
        {
        	var seif = 1;
            
        	if (largeArcFlag === fS) 
        	{
        		seif = -1;
        	}
            
        	// Clamps radicand to zero for radii that only just span the chord
        	// (eg. semicircles), where rounding errors can make it negative and
        	// the NaN would otherwise silently drop the arc (SVG spec F.6.6.2)
        	sds = seif * Math.sqrt(Math.max(0, (r1x * r2y - r1x * rydd - r2y * rxdd) / (r1x * rydd + r2y * rxdd)));
        }
        
        var txd = sds * r1 * ryd / r2;
        var tyd = -1 * sds * r2 * rxd / r1;
        var tx = cpsi * txd - spsi * tyd + x / 2;
        var ty = spsi * txd + cpsi * tyd + y / 2;
        var rad = Math.atan2((ryd - tyd) / r2, (rxd - txd) / r1) - Math.atan2(0, 1);
        var s1 = (rad >= 0) ? rad : 2 * Math.PI + rad;
        rad = Math.atan2((-ryd - tyd) / r2, (-rxd - txd) / r1) - Math.atan2((ryd - tyd) / r2, (rxd - txd) / r1);
        var dr = (rad >= 0) ? rad : 2 * Math.PI + rad;
        
        if (fS == 0 && dr > 0) 
        {
        	dr -= 2 * Math.PI;
        }
        else if (fS != 0 && dr < 0) 
        {
        	dr += 2 * Math.PI;
        }
        
        var sse = dr * 2 / Math.PI;
        var seg = Math.ceil(sse < 0 ? -1 * sse : sse);
        var segr = dr / seg;
        var t = 8/3 * Math.sin(segr / 4) * Math.sin(segr / 4) / Math.sin(segr / 2);
        var cpsir1 = cpsi * r1;
        var cpsir2 = cpsi * r2;
        var spsir1 = spsi * r1;
        var spsir2 = spsi * r2;
        var mc = Math.cos(s1);
        var ms = Math.sin(s1);
        var x2 = -t * (cpsir1 * ms + spsir2 * mc);
        var y2 = -t * (spsir1 * ms - cpsir2 * mc);
        var x3 = 0;
        var y3 = 0;

		var result = [];
        
        for (var n = 0; n < seg; ++n) 
        {
            s1 += segr;
            mc = Math.cos(s1);
            ms = Math.sin(s1);
            
            x3 = cpsir1 * mc - spsir2 * ms + tx;
            y3 = spsir1 * mc + cpsir2 * ms + ty;
            var dx = -t * (cpsir1 * ms + spsir2 * mc);
            var dy = -t * (spsir1 * ms - cpsir2 * mc);
            
            // CurveTo updates x0, y0 so need to restore it
            var index = n * 6;
            result[index] = Number(x2 + x0);
            result[index + 1] = Number(y2 + y0);
            result[index + 2] = Number(x3 - dx + x0);
            result[index + 3] = Number(y3 - dy + y0);
            result[index + 4] = Number(x3 + x0);
            result[index + 5] = Number(y3 + y0);
            
			x2 = x3 + dx;
            y2 = y3 + dy;
        }
        
        return result;
	},

	/**
	 * Function: getBoundingBox
	 * 
	 * Returns the bounding box for the rotated rectangle.
	 * 
	 * Parameters:
	 * 
	 * rect - <mxRectangle> to be rotated.
	 * angle - Number that represents the angle (in degrees).
	 * cx - Optional <mxPoint> that represents the rotation center. If no
	 * rotation center is given then the center of rect is used.
	 */
	getBoundingBox: function(rect, rotation, cx)
	{
        var result = null;

        if (rect != null && rotation != null && rotation != 0)
        {
            var rad = mxUtils.toRadians(rotation);
            var cos = Math.cos(rad);
            var sin = Math.sin(rad);

            cx = (cx != null) ? cx : new mxPoint(rect.x + rect.width / 2, rect.y + rect.height / 2);

            var p1 = new mxPoint(rect.x, rect.y);
            var p2 = new mxPoint(rect.x + rect.width, rect.y);
            var p3 = new mxPoint(p2.x, rect.y + rect.height);
            var p4 = new mxPoint(rect.x, p3.y);

            p1 = mxUtils.getRotatedPoint(p1, cos, sin, cx);
            p2 = mxUtils.getRotatedPoint(p2, cos, sin, cx);
            p3 = mxUtils.getRotatedPoint(p3, cos, sin, cx);
            p4 = mxUtils.getRotatedPoint(p4, cos, sin, cx);

            result = new mxRectangle(p1.x, p1.y, 0, 0);
            result.add(new mxRectangle(p2.x, p2.y, 0, 0));
            result.add(new mxRectangle(p3.x, p3.y, 0, 0));
            result.add(new mxRectangle(p4.x, p4.y, 0, 0));
        }

        return result;
	},

	/**
	 * Function: getRotatedPoint
	 * 
	 * Rotates the given point by the given cos and sin.
	 */
	getRotatedPoint: function(pt, cos, sin, c)
	{
		c = (c != null) ? c : new mxPoint();
		var x = pt.x - c.x;
		var y = pt.y - c.y;

		var x1 = x * cos - y * sin;
		var y1 = y * cos + x * sin;

		return new mxPoint(x1 + c.x, y1 + c.y);
	},
	
	/**
	 * Returns an integer mask of the port constraints of the given map
	 * @param dict the style map to determine the port constraints for
	 * @param defaultValue Default value to return if the key is undefined.
	 * @return the mask of port constraint directions
	 * 
	 * Parameters:
	 * 
	 * terminal - <mxCelState> that represents the terminal.
	 * edge - <mxCellState> that represents the edge.
	 * source - Boolean that specifies if the terminal is the source terminal.
	 * defaultValue - Default value to be returned.
	 */
	getPortConstraints: function(terminal, edge, source, defaultValue)
	{
		var value = mxUtils.getValue(terminal.style, mxConstants.STYLE_PORT_CONSTRAINT,
			mxUtils.getValue(edge.style, (source) ? mxConstants.STYLE_SOURCE_PORT_CONSTRAINT :
				mxConstants.STYLE_TARGET_PORT_CONSTRAINT, null));
		
		if (value == null)
		{
			return defaultValue;
		}
		else
		{
			var directions = value.toString();
			var returnValue = mxConstants.DIRECTION_MASK_NONE;
			var constraintRotationEnabled = mxUtils.getValue(terminal.style, mxConstants.STYLE_PORT_CONSTRAINT_ROTATION, 0);
			var rotation = 0;
			
			if (constraintRotationEnabled == 1)
			{
				rotation = mxUtils.getValue(terminal.style, mxConstants.STYLE_ROTATION, 0);

				// The same turn between -180 (exclusive) and 180, so that eg. 270
				// (stored by the rotation handle) gives the side of -90: unchanged
				// for every angle in that range, as the quadrants below expect.
				// Exact: % has no rounding error, and nor has adding or
				// subtracting 360 for a remainder of more than 180 (mxUtils.mod
				// adds 360 to every angle, which rounded 45.000000000000014
				// to 45 and so changed its side).
				rotation = rotation % 360;

				if (rotation > 180)
				{
					rotation -= 360;
				}
				else if (rotation <= -180)
				{
					rotation += 360;
				}
			}

			var quad = 0;

			if (rotation > 45)
			{
				quad = 1;
				
				if (rotation >= 135)
				{
					quad = 2;
				}
			}
			else if (rotation < -45)
			{
				quad = 3;
				
				if (rotation <= -135)
				{
					quad = 2;
				}
			}

			if (directions.indexOf(mxConstants.DIRECTION_NORTH) >= 0)
			{
				switch (quad)
				{
					case 0:
						returnValue |= mxConstants.DIRECTION_MASK_NORTH;
						break;
					case 1:
						returnValue |= mxConstants.DIRECTION_MASK_EAST;
						break;
					case 2:
						returnValue |= mxConstants.DIRECTION_MASK_SOUTH;
						break;
					case 3:
						returnValue |= mxConstants.DIRECTION_MASK_WEST;
						break;
				}
			}
			if (directions.indexOf(mxConstants.DIRECTION_WEST) >= 0)
			{
				switch (quad)
				{
					case 0:
						returnValue |= mxConstants.DIRECTION_MASK_WEST;
						break;
					case 1:
						returnValue |= mxConstants.DIRECTION_MASK_NORTH;
						break;
					case 2:
						returnValue |= mxConstants.DIRECTION_MASK_EAST;
						break;
					case 3:
						returnValue |= mxConstants.DIRECTION_MASK_SOUTH;
						break;
				}
			}
			if (directions.indexOf(mxConstants.DIRECTION_SOUTH) >= 0)
			{
				switch (quad)
				{
					case 0:
						returnValue |= mxConstants.DIRECTION_MASK_SOUTH;
						break;
					case 1:
						returnValue |= mxConstants.DIRECTION_MASK_WEST;
						break;
					case 2:
						returnValue |= mxConstants.DIRECTION_MASK_NORTH;
						break;
					case 3:
						returnValue |= mxConstants.DIRECTION_MASK_EAST;
						break;
				}
			}
			if (directions.indexOf(mxConstants.DIRECTION_EAST) >= 0)
			{
				switch (quad)
				{
					case 0:
						returnValue |= mxConstants.DIRECTION_MASK_EAST;
						break;
					case 1:
						returnValue |= mxConstants.DIRECTION_MASK_SOUTH;
						break;
					case 2:
						returnValue |= mxConstants.DIRECTION_MASK_WEST;
						break;
					case 3:
						returnValue |= mxConstants.DIRECTION_MASK_NORTH;
						break;
				}
			}

			return returnValue;
		}
	},
	
	/**
	 * Function: reversePortConstraints
	 * 
	 * Reverse the port constraint bitmask. For example, north | east
	 * becomes south | west
	 */
	reversePortConstraints: function(constraint)
	{
		var result = 0;
		
		result = (constraint & mxConstants.DIRECTION_MASK_WEST) << 3;
		result |= (constraint & mxConstants.DIRECTION_MASK_NORTH) << 1;
		result |= (constraint & mxConstants.DIRECTION_MASK_SOUTH) >> 1;
		result |= (constraint & mxConstants.DIRECTION_MASK_EAST) >> 3;
		
		return result;
	},
	
	/**
	 * Function: findNearestSegment
	 * 
	 * Finds the index of the nearest segment on the given cell state for
	 * the specified coordinate pair.
	 */
	findNearestSegment: function(state, x, y)
	{
		var index = -1;
		
		if (state.absolutePoints.length > 0)
		{
			var last = state.absolutePoints[0];
			var min = null;
			
			for (var i = 1; i < state.absolutePoints.length; i++)
			{
				var current = state.absolutePoints[i];
				var dist = mxUtils.ptSegDistSq(last.x, last.y,
					current.x, current.y, x, y);
				
				if (min == null || dist < min)
				{
					min = dist;
					index = i - 1;
				}

				last = current;
			}
		}
		
		return index;
	},

	/**
	 * Function: getDirectedBounds
	 * 
	 * Adds the given margins to the given rectangle and rotates and flips the
	 * rectangle according to the respective styles in style.
	 */
	getDirectedBounds: function (rect, m, style, flipH, flipV)
	{
		var d = mxUtils.getValue(style, mxConstants.STYLE_DIRECTION, mxConstants.DIRECTION_EAST);
		flipH = (flipH != null) ? flipH : mxUtils.getValue(style, mxConstants.STYLE_FLIPH, false);
		flipV = (flipV != null) ? flipV : mxUtils.getValue(style, mxConstants.STYLE_FLIPV, false);

		m.x = Math.round(Math.max(0, Math.min(rect.width, m.x)));
		m.y = Math.round(Math.max(0, Math.min(rect.height, m.y)));
		m.width = Math.round(Math.max(0, Math.min(rect.width, m.width)));
		m.height = Math.round(Math.max(0, Math.min(rect.height, m.height)));
		
		if ((flipV && (d == mxConstants.DIRECTION_SOUTH || d == mxConstants.DIRECTION_NORTH)) ||
			(flipH && (d == mxConstants.DIRECTION_EAST || d == mxConstants.DIRECTION_WEST)))
		{
			var tmp = m.x;
			m.x = m.width;
			m.width = tmp;
		}
			
		if ((flipH && (d == mxConstants.DIRECTION_SOUTH || d == mxConstants.DIRECTION_NORTH)) ||
			(flipV && (d == mxConstants.DIRECTION_EAST || d == mxConstants.DIRECTION_WEST)))
		{
			var tmp = m.y;
			m.y = m.height;
			m.height = tmp;
		}
		
		var m2 = mxRectangle.fromRectangle(m);
		
		if (d == mxConstants.DIRECTION_SOUTH)
		{
			m2.y = m.x;
			m2.x = m.height;
			m2.width = m.y;
			m2.height = m.width;
		}
		else if (d == mxConstants.DIRECTION_WEST)
		{
			m2.y = m.height;
			m2.x = m.width;
			m2.width = m.x;
			m2.height = m.y;
		}
		else if (d == mxConstants.DIRECTION_NORTH)
		{
			m2.y = m.width;
			m2.x = m.y;
			m2.width = m.height;
			m2.height = m.x;
		}
		
		return new mxRectangle(rect.x + m2.x, rect.y + m2.y, rect.width - m2.width - m2.x, rect.height - m2.height - m2.y);
	},

	/**
	 * Function: getPerimeterPoint
	 * 
	 * Returns the intersection between the polygon defined by the array of
	 * points and the line between center and point.
	 */
	getPerimeterPoint: function (pts, center, point)
	{
		var min = null;
		
		for (var i = 0; i < pts.length - 1; i++)
		{
			var pt = mxUtils.intersection(pts[i].x, pts[i].y, pts[i + 1].x, pts[i + 1].y,
				center.x, center.y, point.x, point.y);
			
			if (pt != null)
			{
				var dx = point.x - pt.x;
				var dy = point.y - pt.y;
				var ip = {p: pt, distSq: dy * dy + dx * dx};
				
				if (ip != null && (min == null || min.distSq > ip.distSq))
				{
					min = ip;
				}
			}
		}
		
		return (min != null) ? min.p : null;
	},

	/**
	 * Function: intersectsPoints
	 * 
	 * Returns true if the given rectangle intersects the given points.
	 * 
	 * Parameters:
	 * 
	 * bounds - <mxRectangle> that represents the rectangle.
	 * pts - Array of <mxPoints> that represents the points.
	 */
	intersectsPoints: function(bounds, pts)
	{
		for (var i = 0; i < pts.length - 1; i++)
		{
			if (mxUtils.rectangleIntersectsSegment(bounds, pts[i], pts[i + 1]))
			{
				return true;
			}
		}

		return false;
	},
	
	/**
	 * Function: rectangleIntersectsSegment
	 * 
	 * Returns true if the given rectangle intersects the given segment.
	 * 
	 * Parameters:
	 * 
	 * bounds - <mxRectangle> that represents the rectangle.
	 * p1 - <mxPoint> that represents the first point of the segment.
	 * p2 - <mxPoint> that represents the second point of the segment.
	 */
	rectangleIntersectsSegment: function(bounds, p1, p2)
	{
		var top = bounds.y;
		var left = bounds.x;
		var bottom = top + bounds.height;
		var right = left + bounds.width;
			
		// Find min and max X for the segment
		var minX = p1.x;
		var maxX = p2.x;
		
		if (p1.x > p2.x)
		{
		  minX = p2.x;
		  maxX = p1.x;
		}
		
		// Find the intersection of the segment's and rectangle's x-projections
		if (maxX > right)
		{
		  maxX = right;
		}
		
		if (minX < left)
		{
		  minX = left;
		}
		
		if (minX > maxX) // If their projections do not intersect return false
		{
		  return false;
		}
		
		// Find corresponding min and max Y for min and max X we found before
		var minY = p1.y;
		var maxY = p2.y;
		var dx = p2.x - p1.x;
		
		if (Math.abs(dx) > 0.0000001)
		{
		  var a = (p2.y - p1.y) / dx;
		  var b = p1.y - a * p1.x;
		  minY = a * minX + b;
		  maxY = a * maxX + b;
		}
		
		if (minY > maxY)
		{
		  var tmp = maxY;
		  maxY = minY;
		  minY = tmp;
		}
		
		// Find the intersection of the segment's and rectangle's y-projections
		if (maxY > bottom)
		{
		  maxY = bottom;
		}
		
		if (minY < top)
		{
		  minY = top;
		}
		
		if (minY > maxY) // If Y-projections do not intersect return false
		{
		  return false;
		}
		
		return true;
	},
	
	/**
	 * Function: contains
	 * 
	 * Returns true if the specified point (x, y) is contained in the given rectangle.
	 * 
	 * Parameters:
	 * 
	 * bounds - <mxRectangle> that represents the area.
	 * x - X-coordinate of the point.
	 * y - Y-coordinate of the point.
	 */
	contains: function(bounds, x, y)
	{
		return (bounds.x <= x && bounds.x + bounds.width >= x &&
				bounds.y <= y && bounds.y + bounds.height >= y);
	},

	/**
	 * Function: intersects
	 * 
	 * Returns true if the two rectangles intersect.
	 * 
	 * Parameters:
	 * 
	 * a - <mxRectangle> to be checked for intersection.
	 * b - <mxRectangle> to be checked for intersection.
	 * ignoreSize - Boolean to allow width/height of 0.
	 */
	intersects: function(a, b, ignoreSize)
	{
		var tw = a.width;
		var th = a.height;
		var rw = b.width;
		var rh = b.height;
		
		if (!ignoreSize &&
			(rw <= 0 || rh <= 0 ||
			tw <= 0 || th <= 0))
		{
		    return false;
		}
		
		var tx = a.x;
		var ty = a.y;
		var rx = b.x;
		var ry = b.y;
		
		rw += rx;
		rh += ry;
		tw += tx;
		th += ty;

		return ((rw < rx || rw > tx) &&
			(rh < ry || rh > ty) &&
			(tw < tx || tw > rx) &&
			(th < ty || th > ry));
	},

	/**
	 * Function: intersectsHotspot
	 * 
	 * Returns true if the state and the hotspot intersect.
	 * 
	 * Parameters:
	 * 
	 * state - <mxCellState>
	 * x - X-coordinate.
	 * y - Y-coordinate.
	 * hotspot - Optional size of the hostpot.
	 * min - Optional min size of the hostpot.
	 * max - Optional max size of the hostpot.
	 */
	intersectsHotspot: function(state, x, y, hotspot, min, max)
	{
		hotspot = (hotspot != null) ? hotspot : 1;
		min = (min != null) ? min : 0;
		max = (max != null) ? max : 0;
		
		if (hotspot > 0)
		{
			var cx = state.getCenterX();
			var cy = state.getCenterY();
			var w = state.width;
			var h = state.height;
			
			var start = mxUtils.getValue(state.style, mxConstants.STYLE_STARTSIZE) * state.view.scale;

			if (start > 0)
			{
				if (mxUtils.getValue(state.style, mxConstants.STYLE_HORIZONTAL, true))
				{
					cy = state.y + start / 2;
					h = start;
				}
				else
				{
					cx = state.x + start / 2;
					w = start;
				}
			}

			w = Math.max(min, w * hotspot);
			h = Math.max(min, h * hotspot);
			
			if (max > 0)
			{
				w = Math.min(w, max);
				h = Math.min(h, max);
			}
			
			var rect = new mxRectangle(cx - w / 2, cy - h / 2, w, h);
			var alpha = mxUtils.toRadians(mxUtils.getValue(state.style, mxConstants.STYLE_ROTATION) || 0);
			
			if (alpha != 0)
			{
				var cos = Math.cos(-alpha);
				var sin = Math.sin(-alpha);
				var cx = new mxPoint(state.getCenterX(), state.getCenterY());
				var pt = mxUtils.getRotatedPoint(new mxPoint(x, y), cos, sin, cx);
				x = pt.x;
				y = pt.y;
			}
			
			return mxUtils.contains(rect, x, y);			
		}
		
		return true;
	},

	/**
	 * Function: getOffset
	 * 
	 * Returns the offset for the specified container as an <mxPoint>. The
	 * offset is the distance from the top left corner of the container to the
	 * top left corner of the document.
	 * 
	 * Parameters:
	 * 
	 * container - DOM node to return the offset for.
	 * scollOffset - Optional boolean to add the scroll offset of the document.
	 * Default is false.
	 */
	getOffset: function(container, scrollOffset)
	{
		var offsetLeft = 0;
		var offsetTop = 0;

		if (!scrollOffset)
		{
			var offset = mxUtils.getDocumentScrollOrigin(container.ownerDocument);

			// Ignores document scroll origin for fixed elements. The styles
			// are only computed if the document is scrolled.
			if (offset.x != 0 || offset.y != 0)
			{
				var fixed = false;
				var node = container;
				var b = document.body;
				var d = document.documentElement;

				while (node != null && node != b && node != d && !fixed)
				{
					var style = mxUtils.getCurrentStyle(node);

					if (style != null)
					{
						fixed = style.position == 'fixed';
					}

					node = node.parentNode;
				}

				if (!fixed)
				{
					offsetLeft += offset.x;
					offsetTop += offset.y;
				}
			}
		}
		
		var r = container.getBoundingClientRect();
		
		if (r != null)
		{
			offsetLeft += r.left;
			offsetTop += r.top;
		}
		
		return new mxPoint(offsetLeft, offsetTop);
	},

	/**
	 * Function: getDocumentScrollOrigin
	 * 
	 * Returns the scroll origin of the given document or the current document
	 * if no document is given.
	 */
	getDocumentScrollOrigin: function(doc)
	{
		var wnd = doc.defaultView || doc.parentWindow;
			
		var x = (wnd != null && window.pageXOffset !== undefined) ? window.pageXOffset : (document.documentElement || document.body.parentNode || document.body).scrollLeft;
		var y = (wnd != null && window.pageYOffset !== undefined) ? window.pageYOffset : (document.documentElement || document.body.parentNode || document.body).scrollTop;
		
		return new mxPoint(x, y);
	},
	
	/**
	 * Function: getScrollOrigin
	 * 
	 * Returns the top, left corner of the viewrect as an <mxPoint>.
	 * 
	 * Parameters:
	 * 
	 * node - DOM node whose scroll origin should be returned.
	 * includeAncestors - Whether the scroll origin of the ancestors should be
	 * included. Default is false.
	 * includeDocument - Whether the scroll origin of the document should be
	 * included. Default is true.
	 */
	getScrollOrigin: function(node, includeAncestors, includeDocument)
	{
		includeAncestors = (includeAncestors != null) ? includeAncestors : false;
		includeDocument = (includeDocument != null) ? includeDocument : true;
		
		var doc = (node != null) ? node.ownerDocument : document;
		var b = doc.body;
		var d = doc.documentElement;
		var result = new mxPoint();
		var origin = (includeDocument) ? mxUtils.getDocumentScrollOrigin(doc) : null;

		// The styles are only needed to ignore the scroll origin of the
		// document for fixed nodes, so they are only computed if it is added
		var scrolled = origin != null && (origin.x != 0 || origin.y != 0);
		var fixed = false;

		while (node != null && node != b && node != d)
		{
			if (!isNaN(node.scrollLeft) && !isNaN(node.scrollTop))
			{
				result.x += node.scrollLeft;
				result.y += node.scrollTop;
			}

			if (scrolled && !fixed)
			{
				var style = mxUtils.getCurrentStyle(node);
				fixed = style != null && style.position == 'fixed';
			}

			node = (includeAncestors) ? node.parentNode : null;
		}

		if (scrolled && !fixed)
		{
			result.x += origin.x;
			result.y += origin.y;
		}

		return result;
	},

	/**
	 * Function: convertPoint
	 * 
	 * Converts the specified point (x, y) using the offset of the specified
	 * container and returns a new <mxPoint> with the result.
	 * 
	 * (code)
	 * var pt = mxUtils.convertPoint(graph.container,
	 *   mxEvent.getClientX(evt), mxEvent.getClientY(evt));
	 * (end)
	 * 
	 * Parameters:
	 * 
	 * container - DOM node to use for the offset.
	 * x - X-coordinate of the point to be converted.
	 * y - Y-coordinate of the point to be converted.
	 */
	convertPoint: function(container, x, y)
	{
		// The point and the bounding client rectangle are both relative to
		// the viewport, so the scroll origin of the document and fixed
		// ancestors do not matter and no styles are computed (this runs for
		// every mouse event). Adding the scroll origin of the document for
		// the container only if no ancestor was fixed moved the point by the
		// scroll origin of the document if an ancestor was fixed.
		var r = container.getBoundingClientRect();

		return new mxPoint(x - r.left + container.scrollLeft,
			y - r.top + container.scrollTop);
	},
	
	/**
	 * Function: removeJavascriptProtocol
	 * 
	 * Removes leading javascript: protocol from the given link. TAB, LF and CR
	 * are removed from the whole link before the check as the URL parser drops
	 * them before parsing, so java<TAB>script: is read as javascript: by the
	 * browser but is not matched by the check. They are kept by zapGremlins as
	 * that is used for general text where they are legitimate content, and no
	 * real URL can carry them through a parser that removes them.
	 * 
	 * Parameters:
	 * 
	 * link - String that represents the link.
	 */
	removeJavascriptProtocol: function(link)
	{
		link = (link != null) ? mxUtils.zapGremlins(link).replace(/[\t\n\r]/g, '') : null;

		while (link != null && mxUtils.ltrim(link.toLowerCase()).substring(0, 11) === 'javascript:')
		{
			link = link.substring(link.toLowerCase().indexOf(':') + 1);
		}

		return link;
	},
	
	/**
	 * Function: zapGremlins
	 *
	 * Removes all illegal control characters with ASCII code <32 except TAB, LF
	 * and CR, and all unpaired surrogates.
	 *
	 * Parameters:
	 *
	 * text - String that represents the text.
	 */
	zapGremlins: function(text)
	{
		var lastIndex = 0;
		var checked = [];

		for (var i = 0; i < text.length; i++)
		{
			var code = text.charCodeAt(i);
			var valid = (code >= 32 || code == 9 || code == 10 || code == 13) &&
				code != 0xFFFF && code != 0xFFFE;

			// Removes unpaired surrogates
			if (valid && code >= 0xD800 && code <= 0xDFFF)
			{
				if (code <= 0xDBFF)
				{
					var next = (i + 1 < text.length) ? text.charCodeAt(i + 1) : 0;
					valid = next >= 0xDC00 && next <= 0xDFFF;
				}
				else
				{
					var prev = (i > 0) ? text.charCodeAt(i - 1) : 0;
					valid = prev >= 0xD800 && prev <= 0xDBFF;
				}
			}

			if (!valid)
			{
				checked.push(text.substring(lastIndex, i));
				lastIndex = i + 1;
			}
		}

		if (lastIndex > 0 && lastIndex < text.length)
		{
			checked.push(text.substring(lastIndex));
		}

		return (checked.length == 0) ? text : checked.join('');
	},

	/**
	 * Function: ltrim
	 * 
	 * Strips all whitespaces from the beginning of the string. Without the
	 * second parameter, this will trim these characters:
	 * 
	 * - " " (ASCII 32 (0x20)), an ordinary space
	 * - "\t" (ASCII 9 (0x09)), a tab
	 * - "\n" (ASCII 10 (0x0A)), a new line (line feed)
	 * - "\r" (ASCII 13 (0x0D)), a carriage return
	 * - "\0" (ASCII 0 (0x00)), the NUL-byte
	 * - "\x0B" (ASCII 11 (0x0B)), a vertical tab
	 */
	ltrim: function(str, chars)
	{
		// Precompiled expression for the default characters
		var exp = (!chars) ? mxUtils.ltrimExpression :
			new RegExp("^[" + chars + "]+", "g");

		return (str != null) ? str.replace(exp, "") : null;
	},

	/**
	 * Variable: ltrimExpression
	 *
	 * Expression for <ltrim> with the default characters.
	 */
	ltrimExpression: new RegExp("^[\\s|\\0]+", "g"),

	/**
	 * Variable: rtrimExpression
	 *
	 * Expression for <rtrim> with the default characters.
	 */
	rtrimExpression: new RegExp("[\\s|\\0]"),
	
	/**
	 * Function: rtrim
	 * 
	 * Strips all whitespaces from the end of the string. Without the second
	 * parameter, this will trim these characters:
	 * 
	 * - " " (ASCII 32 (0x20)), an ordinary space
	 * - "\t" (ASCII 9 (0x09)), a tab
	 * - "\n" (ASCII 10 (0x0A)), a new line (line feed)
	 * - "\r" (ASCII 13 (0x0D)), a carriage return
	 * - "\0" (ASCII 0 (0x00)), the NUL-byte
	 * - "\x0B" (ASCII 11 (0x0B)), a vertical tab
	 */
	rtrim: function(str, chars)
	{
		if (str != null)
		{
			// Scans backwards as [chars]+$ takes quadratic time on a long run
			// of these characters that is not at the end of the string
			var exp = (!chars) ? mxUtils.rtrimExpression :
				new RegExp("[" + chars + "]");
			var end = str.length;

			while (end > 0 && exp.test(str.charAt(end - 1)))
			{
				end--;
			}

			return str.substring(0, end);
		}
		else
		{
			return null;
		}
	},
	
	/**
	 * Function: trim
	 * 
	 * Strips all whitespaces from both end of the string.
	 * Without the second parameter, Javascript function will trim these
	 * characters:
	 * 
	 * - " " (ASCII 32 (0x20)), an ordinary space
	 * - "\t" (ASCII 9 (0x09)), a tab
	 * - "\n" (ASCII 10 (0x0A)), a new line (line feed)
	 * - "\r" (ASCII 13 (0x0D)), a carriage return
	 * - "\0" (ASCII 0 (0x00)), the NUL-byte
	 * - "\x0B" (ASCII 11 (0x0B)), a vertical tab
	 */
	trim: function(str, chars)
	{
		return mxUtils.ltrim(mxUtils.rtrim(str, chars), chars);
	},

	/**
	 * Function: hashCode
	 *
	 * Returns a 32-bit hash of the given string as an unsigned
	 * base36 string.
	 *
	 * Parameters:
	 *
	 * str - String to be hashed.
	 */
	hashCode: function(str)
	{
		var h = 5381;

		for (var i = 0; i < str.length; i++)
		{
			h = ((h << 5) + h + str.charCodeAt(i)) | 0;
		}

		return (h >>> 0).toString(36);
	},
	
	/**
	 * Function: isNumeric
	 * 
	 * Returns true if the specified value is numeric, that is, if it is not
	 * null, not an empty string, not a HEX number and isNaN returns false.
	 * 
	 * Parameters:
	 * 
	 * n - String representing the possibly numeric value.
	 */
	isNumeric: function(n)
	{
		return !isNaN(parseFloat(n)) && isFinite(n) && (typeof(n) != 'string' || n.toLowerCase().indexOf('0x') < 0);
	},

	/**
	 * Function: isInteger
	 * 
	 * Returns true if the given value is an valid integer number.
	 * 
	 * Parameters:
	 * 
	 * n - String representing the possibly numeric value.
	 */
	isInteger: function(n)
	{
		return String(parseInt(n)) === String(n);
	},

	/**
	 * Function: mod
	 * 
	 * Returns the remainder of division of n by m. You should use this instead
	 * of the built-in operation as the built-in operation does not properly
	 * handle negative numbers.
	 */
	mod: function(n, m)
	{
		return ((n % m) + m) % m;
	},

	/**
	 * Function: normalizeAngle
	 *
	 * Returns the given angle in degrees as the same turn between 0
	 * (inclusive) and 360 (exclusive), eg. 145 for -215 and 0 for 360. The
	 * result is rounded to 10 decimals, which removes the error of the
	 * floating point sum (-241.3 + 360 is 118.69999999999999) and keeps
	 * every angle that a gesture or a field gives. Returns NaN for NaN.
	 *
	 * Parameters:
	 *
	 * angle - Number that specifies the angle in degrees.
	 */
	normalizeAngle: function(angle)
	{
		var result = Math.round(mxUtils.mod(angle, 360) * 1e10) / 1e10;

		// Rounding can give 360 (eg. for -1e-12) and -0 (for -0)
		return (result >= 360 || result == 0) ? 0 : result;
	},

	/**
	 * Function: unscale
	 *
	 * Returns the given scaled coordinate in model units, that is, divided by
	 * scale minus the optional translate, without the floating point noise of
	 * the conversion so that rounding the result does not depend on the scale
	 * or translate of the view.
	 *
	 * Parameters:
	 *
	 * value - Scaled coordinate to be converted.
	 * scale - Scale of the view.
	 * translate - Optional translate along the axis of the coordinate. Default
	 * is 0.
	 */
	unscale: function(value, scale, translate)
	{
		translate = (translate != null) ? translate : 0;

		return Math.round((value / scale - translate) * 1e6) / 1e6;
	},

	/**
	 * Function: intersection
	 * 
	 * Returns the intersection of two lines as an <mxPoint>.
	 * 
	 * Parameters:
	 * 
	 * x0 - X-coordinate of the first line's startpoint.
	 * y0 - X-coordinate of the first line's startpoint.
	 * x1 - X-coordinate of the first line's endpoint.
	 * y1 - Y-coordinate of the first line's endpoint.
	 * x2 - X-coordinate of the second line's startpoint.
	 * y2 - Y-coordinate of the second line's startpoint.
	 * x3 - X-coordinate of the second line's endpoint.
	 * y3 - Y-coordinate of the second line's endpoint.
	 */
	intersection: function (x0, y0, x1, y1, x2, y2, x3, y3)
	{
		var denom = ((y3 - y2) * (x1 - x0)) - ((x3 - x2) * (y1 - y0));
		var nume_a = ((x3 - x2) * (y0 - y2)) - ((y3 - y2) * (x0 - x2));
		var nume_b = ((x1 - x0) * (y0 - y2)) - ((y1 - y0) * (x0 - x2));

		var ua = nume_a / denom;
		var ub = nume_b / denom;

		// Makes more robust against rounding errors
		var eps = 0.000001;

		if (ua >= -eps && ua <= 1.0 + eps && ub >= -eps && ub <= 1.0 + eps)
		{
			// Get the intersection point
			var x = x0 + ua * (x1 - x0);
			var y = y0 + ua * (y1 - y0);
			
			return new mxPoint(x, y);
		}
		
		// No intersection
		return null;
	},
	
	/**
	 * Function: ptSegDistSq
	 * 
	 * Returns the square distance between a segment and a point. To get the
	 * distance between a point and a line (with infinite length) use
	 * <mxUtils.ptLineDist>.
	 * 
	 * Parameters:
	 * 
	 * x1 - X-coordinate of the startpoint of the segment.
	 * y1 - Y-coordinate of the startpoint of the segment.
	 * x2 - X-coordinate of the endpoint of the segment.
	 * y2 - Y-coordinate of the endpoint of the segment.
	 * px - X-coordinate of the point.
	 * py - Y-coordinate of the point.
	 */
	ptSegDistSq: function(x1, y1, x2, y2, px, py)
    {
		x2 -= x1;
		y2 -= y1;

		px -= x1;
		py -= y1;

		var dotprod = px * x2 + py * y2;
		var projlenSq;

		if (dotprod <= 0.0)
		{
		    projlenSq = 0.0;
		}
		else
		{
		    px = x2 - px;
		    py = y2 - py;
		    dotprod = px * x2 + py * y2;

		    if (dotprod <= 0.0)
		    {
				projlenSq = 0.0;
		    }
		    else
		    {
				projlenSq = dotprod * dotprod / (x2 * x2 + y2 * y2);
		    }
		}

		var lenSq = px * px + py * py - projlenSq;
		
		if (lenSq < 0)
		{
		    lenSq = 0;
		}
		
		return lenSq;
    },
	
	/**
	 * Function: ptLineDist
	 * 
	 * Returns the distance between a line defined by two points and a point.
	 * To get the distance between a point and a segment (with a specific
	 * length) use <mxUtils.ptSegDistSq>.
	 * 
	 * Parameters:
	 * 
	 * x1 - X-coordinate of point 1 of the line.
	 * y1 - Y-coordinate of point 1 of the line.
	 * x2 - X-coordinate of point 1 of the line.
	 * y2 - Y-coordinate of point 1 of the line.
	 * px - X-coordinate of the point.
	 * py - Y-coordinate of the point.
	 */
    ptLineDist: function(x1, y1, x2, y2, px, py)
    {
		return Math.abs((y2 - y1) * px - (x2 - x1) * py + x2 * y1 - y2 * x1) /
			Math.sqrt((y2 - y1) * (y2 - y1) + (x2 - x1) * (x2 - x1));
    },
    	
	/**
	 * Function: relativeCcw
	 * 
	 * Returns 1 if the given point on the right side of the segment, 0 if its
	 * on the segment, and -1 if the point is on the left side of the segment.
	 * 
	 * Parameters:
	 * 
	 * x1 - X-coordinate of the startpoint of the segment.
	 * y1 - Y-coordinate of the startpoint of the segment.
	 * x2 - X-coordinate of the endpoint of the segment.
	 * y2 - Y-coordinate of the endpoint of the segment.
	 * px - X-coordinate of the point.
	 * py - Y-coordinate of the point.
	 */
	relativeCcw: function(x1, y1, x2, y2, px, py)
    {
		x2 -= x1;
		y2 -= y1;
		px -= x1;
		py -= y1;
		var ccw = px * y2 - py * x2;
		
		if (ccw == 0.0)
		{
		    ccw = px * x2 + py * y2;
		    
		    if (ccw > 0.0)
		    {
				px -= x2;
				py -= y2;
				ccw = px * x2 + py * y2;
				
				if (ccw < 0.0)
				{
				    ccw = 0.0;
				}
		    }
		}
		
		return (ccw < 0.0) ? -1 : ((ccw > 0.0) ? 1 : 0);
    },
    
	/**
	 * Function: animateChanges
	 * 
	 * See <mxEffects.animateChanges>. This is for backwards compatibility and
	 * will be removed later.
	 */
	animateChanges: function(graph, changes)
	{
		// LATER: Deprecated, remove this function
    	mxEffects.animateChanges.apply(this, arguments);
	},
    
	/**
	 * Function: cascadeOpacity
	 * 
	 * See <mxEffects.cascadeOpacity>. This is for backwards compatibility and
	 * will be removed later.
	 */
    cascadeOpacity: function(graph, cell, opacity)
	{
		mxEffects.cascadeOpacity.apply(this, arguments);
	},

	/**
	 * Function: fadeOut
	 * 
	 * See <mxEffects.fadeOut>. This is for backwards compatibility and
	 * will be removed later.
	 */
	fadeOut: function(node, from, remove, step, delay, isEnabled)
	{
		mxEffects.fadeOut.apply(this, arguments);
	},
	
	/**
	 * Function: setOpacity
	 * 
	 * Sets the opacity of the specified DOM node to the given value in %.
	 * 
	 * Parameters:
	 * 
	 * node - DOM node to set the opacity for.
	 * value - Opacity in %. Possible values are between 0 and 100.
	 */
	setOpacity: function(node, value)
	{
		node.style.opacity = (value / 100);
	},

	/**
	 * Function: createElementNs
	 * 
	 * Helper function for creating an element in a namespace.
	 * 
	 * Parameters:
	 * 
	 * doc - Owner document of the new element.
	 * ns - Namespace for the element.
	 * tagName - Qualified name of the element.
	 */
	createElementNs: function(doc, ns, tagName)
	{
		if (doc.createElementNS != null)
		{
			return doc.createElementNS(ns, tagName);
		}
		else
		{
			var elt = doc.createElement(tagName);
			
			if (namespace != null)
			{
				elt.setAttribute('xmlns', ns);
			}
			
			return elt;
		}
	},
	
	/**
	 * Function: createImage
	 * 
	 * Creates and returns an image (IMG node).
	 * 
	 * Parameters:
	 * 
	 * src - URL that points to the image to be displayed.
	 */
	createImage: function(src)
	{
        var imageNode = null;
		imageNode = document.createElement('img');
		imageNode.setAttribute('src', src);
		imageNode.setAttribute('border', '0');
		
		return imageNode;
	},

	/**
	 * Function: sortCells
	 * 
	 * Sorts the given cells according to the order in the cell hierarchy.
	 * Ascending is optional and defaults to true.
	 */
	sortCells: function(cells, ascending)
	{
		ascending = (ascending != null) ? ascending : true;

		if (cells.length > 1)
		{
			// Ranks the cells in the order of their paths (see mxCellPath.compare)
			// in a tree of the paths, where the paths of the ancestors are created
			// once. Creating and comparing the path of each cell is quadratic in
			// the depth of the hierarchy. As in mxCellPath, cells without a parent
			// have the empty path and the paths of cells in different trees are
			// compared as if they were in the same tree.
			var root = {children: null};
			var nodes = new mxDictionary();
			var indices = new mxDictionary();

			// Returns the index of the child in the parent. Creates a lookup for
			// the children of a parent that is used often as mxCell.getIndex is
			// linear in the number of children.
			var getIndex = function(parent, child)
			{
				var entry = indices.get(parent);

				if (entry == null)
				{
					entry = {count: 0, lookup: null};
					indices.put(parent, entry);
				}

				if (entry.lookup == null && ++entry.count > 8)
				{
					entry.lookup = new mxDictionary();

					for (var i = parent.getChildCount() - 1; i >= 0; i--)
					{
						entry.lookup.put(parent.getChildAt(i), i);
					}
				}

				var index = (entry.lookup != null) ? entry.lookup.get(child) :
					parent.getIndex(child);

				return (index != null) ? index : -1;
			};

			var getNode = function(cell)
			{
				var node = (cell != null) ? nodes.get(cell) : root;
				var path = [];

				while (node == null)
				{
					var parent = cell.getParent();

					if (parent == null)
					{
						node = root;
					}
					else
					{
						path.push(cell);
						cell = parent;
						node = nodes.get(cell);
					}
				}

				if (cell != null)
				{
					nodes.put(cell, node);
				}

				for (var i = path.length - 1; i >= 0; i--)
				{
					var index = getIndex(path[i].getParent(), path[i]);

					if (node.children == null)
					{
						node.children = {};
					}

					var child = node.children[index];

					if (child == null)
					{
						child = {index: index, children: null};
						node.children[index] = child;
					}

					node = child;
					nodes.put(path[i], node);
				}

				return node;
			};

			for (var i = 0; i < cells.length; i++)
			{
				getNode(cells[i]);
			}

			// Ranks the paths in preorder with the children ordered by index
			var stack = [root];
			var rank = 0;

			while (stack.length > 0)
			{
				var node = stack.pop();
				node.rank = rank++;

				if (node.children != null)
				{
					var children = [];

					for (var key in node.children)
					{
						children.push(node.children[key]);
					}

					// Pushes the first child last so that it is visited first
					children.sort(function(c1, c2)
					{
						return c2.index - c1.index;
					});

					for (var i = 0; i < children.length; i++)
					{
						stack.push(children[i]);
					}
				}
			}

			cells.sort(function(o1, o2)
			{
				var comp = getNode(o1).rank - getNode(o2).rank;

				return (comp == 0) ? 0 : (((comp > 0) == ascending) ? 1 : -1);
			});
		}

		return cells;
	},

	/**
	 * Function: getStylename
	 * 
	 * Returns the stylename in a style of the form [(stylename|key=value);] or
	 * an empty string if the given style does not contain a stylename.
	 * 
	 * Parameters:
	 * 
	 * style - String of the form [(stylename|key=value);].
	 */
	getStylename: function(style)
	{
		if (style != null)
		{
			var pairs = style.split(';');
			var stylename = pairs[0];
			
			if (stylename.indexOf('=') < 0)
			{
				return stylename;
			}
		}
				
		return '';
	},

	/**
	 * Function: getStylenames
	 * 
	 * Returns the stylenames in a style of the form [(stylename|key=value);]
	 * or an empty array if the given style does not contain any stylenames.
	 * 
	 * Parameters:
	 * 
	 * style - String of the form [(stylename|key=value);].
	 */
	getStylenames: function(style)
	{
		var result = [];
		
		if (style != null)
		{
			var pairs = style.split(';');
			
			for (var i = 0; i < pairs.length; i++)
			{
				if (pairs[i].indexOf('=') < 0)
				{
					result.push(pairs[i]);
				}
			}
		}
				
		return result;
	},

	/**
	 * Function: indexOfStylename
	 * 
	 * Returns the index of the given stylename in the given style. This
	 * returns -1 if the given stylename does not occur (as a stylename) in the
	 * given style, otherwise it returns the index of the first character.
	 */
	indexOfStylename: function(style, stylename)
	{
		if (style != null && stylename != null)
		{
			var tokens = style.split(';');
			var pos = 0;
			
			for (var i = 0; i < tokens.length; i++)
			{
				if (tokens[i] == stylename)
				{
					return pos;
				}
				
				pos += tokens[i].length + 1;
			}
		}

		return -1;
	},
	
	/**
	 * Function: addStylename
	 * 
	 * Adds the specified stylename to the given style if it does not already
	 * contain the stylename.
	 */
	addStylename: function(style, stylename)
	{
		if (mxUtils.indexOfStylename(style, stylename) < 0)
		{
			if (style == null)
			{
				style = '';
			}
			else if (style.length > 0 && style.charAt(style.length - 1) != ';')
			{
				style += ';';
			}
			
			style += stylename;
		}
		
		return style;
	},
	
	/**
	 * Function: removeStylename
	 * 
	 * Removes all occurrences of the specified stylename in the given style
	 * and returns the updated style. Trailing semicolons are not preserved.
	 */
	removeStylename: function(style, stylename)
	{
		var result = [];
		
		if (style != null)
		{
			var tokens = style.split(';');
			
			for (var i = 0; i < tokens.length; i++)
			{
				if (tokens[i] != stylename)
				{
					result.push(tokens[i]);
				}
			}
		}
		
		return result.join(';');
	},
	
	/**
	 * Function: removeAllStylenames
	 * 
	 * Removes all stylenames from the given style and returns the updated
	 * style.
	 */
	removeAllStylenames: function(style)
	{
		var result = [];
		
		if (style != null)
		{
			var tokens = style.split(';');
			
			for (var i = 0; i < tokens.length; i++)
			{
				// Keeps the key, value assignments
				if (tokens[i].indexOf('=') >= 0)
				{
					result.push(tokens[i]);
				}
			}
		}
		
		return result.join(';');
	},

	/**
	 * Function: setCellStyles
	 * 
	 * Assigns the value for the given key in the styles of the given cells, or
	 * removes the key from the styles if the value is null.
	 * 
	 * Parameters:
	 * 
	 * model - <mxGraphModel> to execute the transaction in.
	 * cells - Array of <mxCells> to be updated.
	 * key - Key of the style to be changed.
	 * value - New value for the given key.
	 */
	setCellStyles: function(model, cells, key, value)
	{
		if (cells != null && cells.length > 0)
		{
			model.beginUpdate();
			try
			{
				for (var i = 0; i < cells.length; i++)
				{
					if (cells[i] != null)
					{
						var style = mxUtils.setStyle(model.getStyle(cells[i]), key, value);
						model.setStyle(cells[i], style);
					}
				}
			}
			finally
			{
				model.endUpdate();
			}
		}
	},

	/**
	 * Parses a comma-separated list of CSS color values, including hex, named colors,
	 * rgb(a), var() with fallbacks, and light-dark() functions.
	 */
	parseColorList: function(colorString)
	{
		var colors = [];

		// Tokenize the string to handle nested functions correctly.
		var tokenizer = /var\([^)]+\)|light-dark\([^)]+\)|(?:rgba?|hsla?|hwb|lab|lch|color)\([^)]+\)|#[0-9a-f]{3,8}|[a-z-]+/gi;
		var matches = colorString.match(tokenizer);

		if (!matches)
		{
			// Handle cases where the string might not contain any recognized color formats.
			if (colorString.trim() !== '')
			{
				colors.push(colorString.trim());
			}

			return colors;
		}
		else
		{
			return matches;
		}
	},

	/**
	 * Function: parseColor
	 * 
	 * Returns an object with r, g, b and a properties in the range 0-255, or
	 * 0-1 for a with 1 being the default if alpha was not specified. Hex colors
	 * may have 3, 4, 6 or 8 digits as in CSS (#RGB, #RGBA, #RRGGBB or #RRGGBBAA),
	 * so parseColor('#333') is parseColor('#333333').
	 */
	parseColor: function(color, alpha)
	{
		var a = (alpha != null) ? alpha : 1;
		var result = null;

		if (color != null && color != mxConstants.NONE)
		{
			if (mxUtils.isRgbColor(color))
			{
				var rgb = color.replace(/[^\d,.]/g, '').split(',');
				var r = parseInt(rgb[0]);
				var g = parseInt(rgb[1]);
				var b = parseInt(rgb[2]);

				if (rgb.length == 4)
				{
					a = parseFloat(rgb[3]);
				}

				result = {r: r, g: g, b: b, a: a};
			}
			else
			{
				// Converts HTML color names to hex codes
				if (!mxUtils.isHexColor(color))
				{
					color = mxUtils.color2hex(color);
				}

				color = color.substring(1);

				// Expands the short forms #RGB and #RGBA as in CSS
				if (color.length == 3 || color.length == 4)
				{
					var digits = color;
					color = '';

					for (var i = 0; i < digits.length; i++)
					{
						color += digits.charAt(i) + digits.charAt(i);
					}
				}

				var r = parseInt(color.substr(0, 2), 16);
				var g = parseInt(color.substr(2, 2), 16);
				var b = parseInt(color.substr(4, 2), 16);

				if (color.length > 6)
				{
					a = (parseInt(color.substr(6, 2), 16) / 255).toFixed(3);
				}

				result = {r: r, g: g, b: b, a: a};
			}
		}

		return result;
	},
	
	/**
	 * Function: hex2rgb
	 * 
	 * Converts the given hexadecimal color value to an RGB string.
	 */
	hex2rgb: function(value)
	{
		var rgb = mxUtils.parseColor(value);

		if (rgb != null)
		{
			value = 'rgb(' + rgb.r + ', ' + rgb.g + ', ' + rgb.b + ')';
		}

		return value;
	},
	
	/**
	 * Function: hex2rgba
	 * 
	 * Converts the given hexadecimal color value to an RGBA string.
	 */
	hex2rgba: function(value, alpha)
	{
		var rgba = mxUtils.parseColor(value, alpha);

		if (rgba != null)
		{
			value = 'rgba(' + rgba.r + ', ' + rgba.g + ', ' +
				rgba.b + ', ' + rgba.a + ')';
		}
		
		return value;
	},
	
	/**
	 * 	Function: rgba2hex
	 * 
	 *  Converts the given RGBA color value to a hexadecimal string (or return the original input if it's not rgb).
	 */
	rgba2hex: function (color)
	{
		var rgb = mxUtils.parseColor(color);
		
		return (rgb != null) ? '#' +
			('0' + rgb.r.toString(16)).slice(-2) +
			('0' + rgb.g.toString(16)).slice(-2) +
			('0' + rgb.b.toString(16)).slice(-2) +
			(rgb.a < 1 ?
				('0' + Math.round(rgb.a * 255).toString(16)).slice(-2) : '') :
				color;
	},
	
	/**
	 * 	Function: color2hex
	 * 
	 * Converts any given rgb, hex or named color to a hexadecimal string or returns
	 * the defaultColor if the given color is not valid. If the defaultColor is not
	 * specified then it returns #000000. This returns the defaultColor for
	 * rgba(0,0,0,0).
	 */
	color2hex: function (color, defaultColor)
	{
		var result = (defaultColor != null) ? defaultColor : '#000000';

		try
		{
			if (color != null)
			{
				color = String(color).replace(/\s/g, '');
	
				if (color.toLowerCase() == mxUtils.normalizedValidInvalidColor)
				{
					result = '#000000';
				}
				else
				{
					mxUtils.canvasContext.fillStyle = mxUtils.validInvalidColor;
					mxUtils.canvasContext.fillStyle = color;
					
					if (mxUtils.canvasContext.fillStyle != mxUtils.validInvalidColor)
					{
						result = mxUtils.canvasContext.fillStyle;

						if (mxUtils.isRgbColor(result))
						{
							result = mxUtils.rgba2hex(result);
						}
					}
					else if (color.length > 1 && color.charAt(0) == '#')
					{
						// Tries resolving as named color
						mxUtils.canvasContext.fillStyle = color.substring(1);

						if (mxUtils.canvasContext.fillStyle != mxUtils.validInvalidColor)
						{
							result = mxUtils.canvasContext.fillStyle;
						}
					}
				}
			}
		}
		catch (e)
		{
			// ignore
		}

		return result;
	},
	
	/**
	 * Function: setStyle
	 * 
	 * Adds or removes the given key, value pair to the style and returns the
	 * new style. If value is null or zero length then the key is removed from
	 * the style. This is for cell styles, not for CSS styles.
	 * 
	 * Parameters:
	 * 
	 * style - String of the form [(stylename|key=value);].
	 * key - Key of the style to be changed.
	 * value - New value for the given key.
	 */
	setStyle: function(style, key, value)
	{
		var isValue = value != null && (typeof(value.length) == 'undefined' || value.length > 0);

		if (style != null && typeof style !== 'string')
		{
			style = '' + style;
		}

		if (style == null || style.length == 0)
		{
			if (isValue)
			{
				style = key + '=' + value + ';';
			}
		}
		else
		{
			if (style.substring(0, key.length + 1) == key + '=')
			{
				var next = style.indexOf(';');
				
				if (isValue)
				{
					style = key + '=' + value + ((next < 0) ? ';' : style.substring(next));
				}
				else
				{
					// Skips empty entries after the removed key so that the
					// remaining style does not start with a semicolon, which
					// would ignore the default style of the cell
					while (next >= 0 && style.charAt(next + 1) == ';')
					{
						next++;
					}

					style = (next < 0 || next == style.length - 1) ? '' : style.substring(next + 1);
				}
			}
			else
			{
				var index = style.indexOf(';' + key + '=');
				
				if (index < 0)
				{
					if (isValue)
					{
						var sep = (style.charAt(style.length - 1) == ';') ? '' : ';';
						style = style + sep + key + '=' + value + ';';
					}
				}
				else
				{
					var next = style.indexOf(';', index + 1);
					
					if (isValue)
					{
						style = style.substring(0, index + 1) + key + '=' + value + ((next < 0) ? ';' : style.substring(next));
					}
					else
					{
						style = style.substring(0, index) + ((next < 0) ? ';' : style.substring(next));
					}
				}
			}
		}
		
		return style;
	},

	/**
	 * Function: setCellStyleFlags
	 * 
	 * Sets or toggles the flag bit for the given key in the cell's styles.
	 * If value is null then the flag is toggled.
	 * 
	 * Example:
	 * 
	 * (code)
	 * var cells = graph.getSelectionCells();
	 * mxUtils.setCellStyleFlags(graph.model,
	 * 			cells,
	 * 			mxConstants.STYLE_FONTSTYLE,
	 * 			mxConstants.FONT_BOLD);
	 * (end)
	 * 
	 * Toggles the bold font style.
	 * 
	 * Parameters:
	 * 
	 * model - <mxGraphModel> that contains the cells.
	 * cells - Array of <mxCells> to change the style for.
	 * key - Key of the style to be changed.
	 * flag - Integer for the bit to be changed.
	 * value - Optional boolean value for the flag.
	 */
	setCellStyleFlags: function(model, cells, key, flag, value)
	{
		if (cells != null && cells.length > 0)
		{
			model.beginUpdate();
			try
			{
				for (var i = 0; i < cells.length; i++)
				{
					if (cells[i] != null)
					{
						var style = mxUtils.setStyleFlag(
							model.getStyle(cells[i]),
							key, flag, value);
						model.setStyle(cells[i], style);
					}
				}
			}
			finally
			{
				model.endUpdate();
			}
		}
	},
	
	/**
	 * Function: setStyleFlag
	 * 
	 * Sets or removes the given key from the specified style and returns the
	 * new style. If value is null then the flag is toggled.
	 * 
	 * Parameters:
	 * 
	 * style - String of the form [(stylename|key=value);].
	 * key - Key of the style to be changed.
	 * flag - Integer for the bit to be changed.
	 * value - Optional boolean value for the given flag.
	 */
	setStyleFlag: function(style, key, flag, value)
	{
		if (style == null || typeof style !== 'string' || style.length == 0)
		{
			if (value || value == null)
			{
				style = key+'='+flag;
			}
			else
			{
				style = key+'=0';
			}
		}
		else
		{
			var index = style.indexOf(key+'=');
			
			if (index < 0)
			{
				var sep = (style.charAt(style.length-1) == ';') ? '' : ';';

				if (value || value == null)
				{
					style = style + sep + key + '=' + flag;
				}
				else
				{
					style = style + sep + key + '=0';
				}
			}
			else
			{
				var cont = style.indexOf(';', index);
				var tmp = '';
				
				if (cont < 0)
				{
					tmp  = style.substring(index+key.length+1);
				}
				else
				{
					tmp = style.substring(index+key.length+1, cont);
				}
				
				if (value == null)
				{
					tmp = parseInt(tmp) ^ flag;
				}
				else if (value)
				{
					tmp = parseInt(tmp) | flag;
				}
				else
				{
					tmp = parseInt(tmp) & ~flag;
				}
				
				style = style.substring(0, index) + key + '=' + tmp +
					((cont >= 0) ? style.substring(cont) : '');
			}
		}
		
		return style;
	},
	
	/**
	 * Function: getAlignmentAsPoint
	 * 
	 * Returns an <mxPoint> that represents the horizontal and vertical alignment
	 * for numeric computations. X is -0.5 for center, -1 for right and 0 for
	 * left alignment. Y is -0.5 for middle, -1 for bottom and 0 for top
	 * alignment. Default values for missing arguments is top, left.
	 */
	getAlignmentAsPoint: function(align, valign)
	{
		var dx = -0.5;
		var dy = -0.5;
		
		// Horizontal alignment
		if (align == mxConstants.ALIGN_LEFT)
		{
			dx = 0;
		}
		else if (align == mxConstants.ALIGN_RIGHT)
		{
			dx = -1;
		}

		// Vertical alignment
		if (valign == mxConstants.ALIGN_TOP)
		{
			dy = 0;
		}
		else if (valign == mxConstants.ALIGN_BOTTOM)
		{
			dy = -1;
		}
		
		return new mxPoint(dx, dy);
	},
	
	/**
	 * Function: getSizeForString
	 * 
	 * Returns an <mxRectangle> with the size (width and height in pixels) of
	 * the given string. The string may contain HTML markup. Newlines should be
	 * converted to <br> before calling this method. The caller is responsible
	 * for sanitizing the HTML markup.
	 * 
	 * Example:
	 * 
	 * (code)
	 * var label = graph.getLabel(cell).replace(/\n/g, "<br>");
	 * var size = graph.getSizeForString(label);
	 * (end)
	 * 
	 * Parameters:
	 * 
	 * text - String whose size should be returned.
	 * fontSize - Integer that specifies the font size in pixels. Default is
	 * <mxConstants.DEFAULT_FONTSIZE>.
	 * fontFamily - String that specifies the name of the font family. Default
	 * is <mxConstants.DEFAULT_FONTFAMILY>.
	 * textWidth - Optional width for text wrapping.
	 * fontStyle - Optional font style.
	 */
	/**
	 * Persistent div and state for getSizeForString. Lazy-initialized
	 * on first call. Property values are tracked to skip DOM mutations
	 * when inputs haven't changed, avoiding unnecessary reflows.
	 */
	_measureDiv: null,
	_measureCache: null,

	getSizeForString: function(text, fontSize, fontFamily, textWidth, fontStyle)
	{
		fontSize = (fontSize != null) ? fontSize : mxConstants.DEFAULT_FONTSIZE;
		fontFamily = (fontFamily != null) ? fontFamily : mxConstants.DEFAULT_FONTFAMILY;
		fontStyle = (fontStyle != null) ? fontStyle : 0;

		// Lazy-initialize persistent measurement div
		if (mxUtils._measureDiv == null)
		{
			var div = document.createElement('div');
			div.style.position = 'absolute';
			div.style.visibility = 'hidden';
			div.style.display = 'inline-block';
			div.style.zoom = '1';
			document.body.appendChild(div);
			mxUtils._measureDiv = div;
			mxUtils._measureCache = {};
		}

		var div = mxUtils._measureDiv;
		var cache = mxUtils._measureCache;

		// Compute derived values
		var fontSizePx = Math.round(fontSize) + 'px';
		var lineHeight = (mxConstants.ABSOLUTE_LINE_HEIGHT) ?
			(fontSize * mxConstants.LINE_HEIGHT) + 'px' :
			(mxConstants.LINE_HEIGHT * mxSvgCanvas2D.prototype.lineHeightCorrection);
		var fontWeight = ((fontStyle & mxConstants.FONT_BOLD) == mxConstants.FONT_BOLD) ? 'bold' : '';
		var fontStyleCss = ((fontStyle & mxConstants.FONT_ITALIC) == mxConstants.FONT_ITALIC) ? 'italic' : '';

		var txtDecor = '';

		if ((fontStyle & mxConstants.FONT_UNDERLINE) == mxConstants.FONT_UNDERLINE)
		{
			txtDecor = 'underline';
		}

		if ((fontStyle & mxConstants.FONT_STRIKETHROUGH) == mxConstants.FONT_STRIKETHROUGH)
		{
			txtDecor = (txtDecor.length > 0) ? txtDecor + ' line-through' : 'line-through';
		}

		var whiteSpace = (textWidth != null) ? 'normal' : 'nowrap';
		var widthPx = (textWidth != null) ? textWidth + 'px' : '';

		// Only mutate DOM properties that have changed
		if (cache.fontFamily !== fontFamily)
		{
			div.style.fontFamily = fontFamily;
			cache.fontFamily = fontFamily;
		}

		if (cache.fontSizePx !== fontSizePx)
		{
			div.style.fontSize = fontSizePx;
			cache.fontSizePx = fontSizePx;
		}

		if (cache.lineHeight !== lineHeight)
		{
			div.style.lineHeight = lineHeight;
			cache.lineHeight = lineHeight;
		}

		if (cache.fontWeight !== fontWeight)
		{
			div.style.fontWeight = fontWeight;
			cache.fontWeight = fontWeight;
		}

		if (cache.fontStyleCss !== fontStyleCss)
		{
			div.style.fontStyle = fontStyleCss;
			cache.fontStyleCss = fontStyleCss;
		}

		if (cache.txtDecor !== txtDecor)
		{
			div.style.textDecoration = txtDecor;
			cache.txtDecor = txtDecor;
		}

		if (cache.whiteSpace !== whiteSpace)
		{
			div.style.whiteSpace = whiteSpace;
			cache.whiteSpace = whiteSpace;
		}

		if (cache.widthPx !== widthPx)
		{
			div.style.width = widthPx;
			cache.widthPx = widthPx;
		}

		// innerHTML assignment always dirties the element, so compare first
		if (cache.text !== text)
		{
			div.innerHTML = text;
			cache.text = text;
		}

		var size = new mxRectangle(0, 0, div.offsetWidth, div.offsetHeight);

		// Removes markup after measuring, as the element stays in the page,
		// where a style element of the markup would apply and an element with
		// a fixed position and visibility:visible would cover the page
		if (typeof text === 'string' && text.indexOf('<') >= 0)
		{
			div.innerHTML = '';
			cache.text = null;
		}

		return size;
	},
	
	/**
	 * Function: deprecated
	 *
	 * Writes a warning to the console the first time the deprecated function
	 * with the given name is called. Deprecated functions are removed in a
	 * later release.
	 */
	deprecated: function(name)
	{
		if (mxUtils.deprecatedCalls == null)
		{
			mxUtils.deprecatedCalls = {};
		}

		if (!mxUtils.deprecatedCalls[name] && typeof console !== 'undefined')
		{
			mxUtils.deprecatedCalls[name] = true;
			console.warn(name + ' is deprecated and will be removed in a later release');
		}
	},

	/**
	 * Function: getViewXml
	 *
	 * Deprecated. Returns the XML of the view of the given graph (see
	 * <mxGraphViewCodec>).
	 */
	getViewXml: function(graph, scale, cells, x0, y0)
	{
		mxUtils.deprecated('mxUtils.getViewXml');
		x0 = (x0 != null) ? x0 : 0;
		y0 = (y0 != null) ? y0 : 0;
		scale = (scale != null) ? scale : 1;

		if (cells == null)
		{
			var model = graph.getModel();
			cells = [model.getRoot()];
		}
		
		var view = graph.getView();
		var result = null;

		// Disables events on the view
		var eventsEnabled = view.isEventsEnabled();
		view.setEventsEnabled(false);

		// Workaround for label bounds not taken into account for image export.
		// Creates a temporary draw pane which is used for rendering the text.
		// Text rendering is required for finding the bounds of the labels.
		var drawPane = view.drawPane;
		var overlayPane = view.overlayPane;

		if (graph.dialect == mxConstants.DIALECT_SVG)
		{
			view.drawPane = document.createElementNS(mxConstants.NS_SVG, 'g');
			view.canvas.appendChild(view.drawPane);

			// Redirects cell overlays into temporary container
			view.overlayPane = document.createElementNS(mxConstants.NS_SVG, 'g');
			view.canvas.appendChild(view.overlayPane);
		}
		else
		{
			view.drawPane = view.drawPane.cloneNode(false);
			view.canvas.appendChild(view.drawPane);
			
			// Redirects cell overlays into temporary container
			view.overlayPane = view.overlayPane.cloneNode(false);
			view.canvas.appendChild(view.overlayPane);
		}

		// Resets the translation
		var translate = view.getTranslate();
		view.translate = new mxPoint(x0, y0);

		// Creates the temporary cell states in the view
		var temp = new mxTemporaryCellStates(graph.getView(), scale, cells);

		try
		{
			var enc = new mxCodec();
			result = enc.encode(graph.getView());
		}
		finally
		{
			temp.destroy();
			view.translate = translate;
			view.canvas.removeChild(view.drawPane);
			view.canvas.removeChild(view.overlayPane);
			view.drawPane = drawPane;
			view.overlayPane = overlayPane;
			view.setEventsEnabled(eventsEnabled);
		}

		return result;
	},
	
	/**
	 * Function: getScaleForPageCount
	 * 
	 * Returns the scale to be used for printing the graph with the given
	 * bounds across the specifies number of pages with the given format. The
	 * scale is always computed such that it given the given amount or fewer
	 * pages in the print output. See <mxPrintPreview> for an example.
	 * 
	 * Parameters:
	 * 
	 * pageCount - Specifies the number of pages in the print output.
	 * graph - <mxGraph> that should be printed.
	 * pageFormat - Optional <mxRectangle> that specifies the page format.
	 * Default is <mxConstants.PAGE_FORMAT_A4_PORTRAIT>.
	 * border - The border along each side of every page.
	 */
	getScaleForPageCount: function(pageCount, graph, pageFormat, border)
	{
		if (pageCount < 1)
		{
			// We can't work with less than 1 page, return no scale
			// change
			return 1;
		}
		
		pageFormat = (pageFormat != null) ? pageFormat : mxConstants.PAGE_FORMAT_A4_PORTRAIT;
		border = (border != null) ? border : 0;
		
		var availablePageWidth = pageFormat.width - (border * 2);
		var availablePageHeight = pageFormat.height - (border * 2);

		// Work out the number of pages required if the
		// graph is not scaled.
		var graphBounds = mxRectangle.fromRectangle(graph.getGraphBounds());
		var sc = graph.getView().getScale();
		graphBounds.width /= sc;
		graphBounds.height /= sc;
		var graphWidth = graphBounds.width;
		var graphHeight = graphBounds.height;
		var scale = 1;
		
		// The ratio of the width/height for each printer page
		var pageFormatAspectRatio = availablePageWidth / availablePageHeight;
		// The ratio of the width/height for the graph to be printer
		var graphAspectRatio = graphWidth / graphHeight;
		
		// The ratio of horizontal pages / vertical pages for this 
		// graph to maintain its aspect ratio on this page format
		var pagesAspectRatio = graphAspectRatio / pageFormatAspectRatio;
		
		// Factor the square root of the page count up and down 
		// by the pages aspect ratio to obtain a horizontal and 
		// vertical page count that adds up to the page count
		// and has the correct aspect ratio
		var pageRoot = Math.sqrt(pageCount);
		var pagesAspectRatioSqrt = Math.sqrt(pagesAspectRatio);
		var numRowPages = pageRoot * pagesAspectRatioSqrt;
		var numColumnPages = pageRoot / pagesAspectRatioSqrt;

		// These value are rarely more than 2 rounding downs away from
		// a total that meets the page count. In cases of one being less 
		// than 1 page, the other value can be too high and take more iterations 
		// In this case, just change that value to be the page count, since 
		// we know the other value is 1
		if (numRowPages < 1 && numColumnPages > pageCount)
		{
			var scaleChange = numColumnPages / pageCount;
			numColumnPages = pageCount;
			numRowPages /= scaleChange;
		}
		
		if (numColumnPages < 1 && numRowPages > pageCount)
		{
			var scaleChange = numRowPages / pageCount;
			numRowPages = pageCount;
			numColumnPages /= scaleChange;
		}		

		var currentTotalPages = Math.ceil(numRowPages) * Math.ceil(numColumnPages);

		var numLoops = 0;
		
		// Iterate through while the rounded up number of pages comes to
		// a total greater than the required number
		while (currentTotalPages > pageCount)
		{
			// Round down the page count (rows or columns) that is
			// closest to its next integer down in percentage terms.
			// i.e. Reduce the page total by reducing the total
			// page area by the least possible amount

			var roundRowDownProportion = Math.floor(numRowPages) / numRowPages;
			var roundColumnDownProportion = Math.floor(numColumnPages) / numColumnPages;
			
			// If the round down proportion is, work out the proportion to
			// round down to 1 page less
			if (roundRowDownProportion == 1)
			{
				roundRowDownProportion = Math.floor(numRowPages-1) / numRowPages;
			}
			if (roundColumnDownProportion == 1)
			{
				roundColumnDownProportion = Math.floor(numColumnPages-1) / numColumnPages;
			}
			
			// Check which rounding down is smaller, but in the case of very small roundings
			// try the other dimension instead
			var scaleChange = 1;
			
			// Use the higher of the two values
			if (roundRowDownProportion > roundColumnDownProportion)
			{
				scaleChange = roundRowDownProportion;
			}
			else
			{
				scaleChange = roundColumnDownProportion;
			}

			numRowPages = numRowPages * scaleChange;
			numColumnPages = numColumnPages * scaleChange;
			currentTotalPages = Math.ceil(numRowPages) * Math.ceil(numColumnPages);
			
			numLoops++;
			
			if (numLoops > 10)
			{
				break;
			}
		}

		// Work out the scale from the number of row pages required
		// The column pages will give the same value
		var posterWidth = availablePageWidth * numRowPages;
		scale = posterWidth / graphWidth;
		
		// Allow for rounding errors
		return scale * 0.99999;
	},
	
	/**
	 * Function: show
	 * 
	 * Copies the styles and the markup from the graph's container into the
	 * given document and removes all cursor styles. The document is returned.
	 * 
	 * This function should be called from within the document with the graph.
	 * If you experience problems with missing stylesheets in IE then try adding
	 * the domain to the trusted sites.
	 * 
	 * Parameters:
	 * 
	 * graph - <mxGraph> to be copied.
	 * doc - Document where the new graph is created.
	 * x0 - X-coordinate of the graph view origin. Default is 0.
	 * y0 - Y-coordinate of the graph view origin. Default is 0.
	 * w - Optional width of the graph view.
	 * h - Optional height of the graph view.
	 */
	show: function(graph, doc, x0, y0, w, h)
	{
		x0 = (x0 != null) ? x0 : 0;
		y0 = (y0 != null) ? y0 : 0;
		
		if (doc == null)
		{
			var wnd = window.open();
			doc = wnd.document;
		}
		else
		{
			doc.open();
		}

		var bounds = graph.getGraphBounds();
		var dx = Math.ceil(x0 - bounds.x);
		var dy = Math.ceil(y0 - bounds.y);
		
		if (w == null)
		{
			w = Math.ceil(bounds.width + x0) + Math.ceil(Math.ceil(bounds.x) - bounds.x);
		}
		
		if (h == null)
		{
			h = Math.ceil(bounds.height + y0) + Math.ceil(Math.ceil(bounds.y) - bounds.y);
		}
		
		doc.writeln('<html><head>');

		var base = document.getElementsByTagName('base');

		for (var i = 0; i < base.length; i++)
		{
			doc.writeln(mxUtils.getOuterHtml(base[i]));
		}

		var links = document.getElementsByTagName('link');

		for (var i = 0; i < links.length; i++)
		{
			doc.writeln(mxUtils.getOuterHtml(links[i]));
		}

		var styles = document.getElementsByTagName('style');

		for (var i = 0; i < styles.length; i++)
		{
			doc.writeln(mxUtils.getOuterHtml(styles[i]));
		}

		doc.writeln('</head><body style="margin:0px;"></body></html>');
		doc.close();

		var outer = doc.createElement('div');
		outer.position = 'absolute';
		outer.overflow = 'hidden';
		outer.style.width = w + 'px';
		outer.style.height = h + 'px';

		// Required for HTML labels if foreignObjects are disabled
		var div = doc.createElement('div');
		div.style.position = 'absolute';
		div.style.left = dx + 'px';
		div.style.top = dy + 'px';

		var node = graph.container.firstChild;
		var svg = null;

		while (node != null)
		{
			var clone = node.cloneNode(true);

			if (node == graph.view.drawPane.ownerSVGElement)
			{
				outer.appendChild(clone);
				svg = clone;
			}
			else
			{
				div.appendChild(clone);
			}

			node = node.nextSibling;
		}

		doc.body.appendChild(outer);

		if (div.firstChild != null)
		{
			doc.body.appendChild(div);
		}

		if (svg != null)
		{
			svg.style.minWidth = '';
			svg.style.minHeight = '';
			svg.firstChild.setAttribute('transform', 'translate(' + dx + ',' + dy + ')');
		}
		
		mxUtils.removeCursors(doc.body);
	
		return doc;
	},
	
	/**
	 * Function: printScreen
	 * 
	 * Prints the specified graph using a new window and the built-in print
	 * dialog.
	 * 
	 * This function should be called from within the document with the graph.
	 * 
	 * Parameters:
	 * 
	 * graph - <mxGraph> to be printed.
	 */
	printScreen: function(graph)
	{
		var wnd = window.open();
		mxUtils.show(graph, wnd.document);
		
		var print = function()
		{
			wnd.focus();
			wnd.print();
			wnd.close();
		};
		
		// Workaround for Google Chrome which needs a bit of a
		// delay in order to render the SVG contents
		if (mxClient.IS_GC)
		{
			wnd.setTimeout(print, 500);
		}
		else
		{
			print();
		}
	},
	
	/**
	 * Function: popup
	 * 
	 * Shows the specified text content in a new <mxWindow> or a new browser
	 * window if isInternalWindow is false.
	 * 
	 * Parameters:
	 * 
	 * content - String that specifies the text to be displayed.
	 * isInternalWindow - Optional boolean indicating if an mxWindow should be
	 * used instead of a new browser window. Default is false.
	 */
	popup: function(content, isInternalWindow)
	{
	   	if (isInternalWindow)
	   	{
			var div = document.createElement('div');
			
			div.style.overflow = 'scroll';
			div.style.width = '636px';
			div.style.height = '460px';
			
			var pre = document.createElement('pre');
		    pre.innerHTML = mxUtils.htmlEntities(content, false).
		    	replace(/\n/g,'<br>').replace(/ /g, '&nbsp;');
			
			div.appendChild(pre);
			
			var w = document.body.clientWidth;
			var h = Math.max(document.body.clientHeight || 0, document.documentElement.clientHeight)
			var wnd = new mxWindow('Popup Window', div,
				w/2-320, h/2-240, 640, 480, false, true);

			wnd.setClosable(true);
			wnd.setVisible(true);
		}
		else
		{
			// Wraps up the XML content in a textarea
			if (mxClient.IS_NS)
			{
			    var wnd = window.open();
				wnd.document.writeln('<pre>'+mxUtils.htmlEntities(content)+'</pre');
			   	wnd.document.close();
			}
			else
			{
			    var wnd = window.open();
			    var pre = wnd.document.createElement('pre');
			    pre.innerHTML = mxUtils.htmlEntities(content, false).
			    	replace(/\n/g,'<br>').replace(/ /g, '&nbsp;');
			   	wnd.document.body.appendChild(pre);
			}
	   	}
	},
	
	/**
	 * Function: alert
	 * 
	 * Displayss the given alert in a new dialog. This implementation uses the
	 * built-in alert function. This is used to display validation errors when
	 * connections cannot be changed or created.
	 * 
	 * Parameters:
	 * 
	 * message - String specifying the message to be displayed.
	 */
	alert: function(message)
	{
		alert(message);
	},
	
	/**
	 * Function: prompt
	 * 
	 * Displays the given message in a prompt dialog. This implementation uses
	 * the built-in prompt function.
	 * 
	 * Parameters:
	 * 
	 * message - String specifying the message to be displayed.
	 * defaultValue - Optional string specifying the default value.
	 */
	prompt: function(message, defaultValue)
	{
		return prompt(message, (defaultValue != null) ? defaultValue : '');
	},
	
	/**
	 * Function: confirm
	 * 
	 * Displays the given message in a confirm dialog. This implementation uses
	 * the built-in confirm function.
	 * 
	 * Parameters:
	 * 
	 * message - String specifying the message to be displayed.
	 */
	confirm: function(message)
	{
		return confirm(message);
	},

	/**
	 * Function: error
	 * 
	 * Displays the given error message in a new <mxWindow> of the given width.
	 * If close is true then an additional close button is added to the window.
	 * The optional icon specifies the icon to be used for the window. Default
	 * is <mxUtils.errorImage>.
	 * 
	 * Parameters:
	 * 
	 * message - String specifying the message to be displayed.
	 * width - Integer specifying the width of the window.
	 * close - Optional boolean indicating whether to add a close button.
	 * icon - Optional icon for the window decoration.
	 */
	error: function(message, width, close, icon)
	{
		var div = document.createElement('div');
		div.style.padding = '20px';

		var img = document.createElement('img');
		img.setAttribute('src', icon || mxUtils.errorImage);
		img.setAttribute('valign', 'bottom');
		img.style.verticalAlign = 'middle';
		div.appendChild(img);

		div.appendChild(document.createTextNode('\u00a0')); // &nbsp;
		div.appendChild(document.createTextNode('\u00a0')); // &nbsp;
		div.appendChild(document.createTextNode('\u00a0')); // &nbsp;
		mxUtils.write(div, message);

		var w = document.body.clientWidth;
		var h = (document.body.clientHeight || document.documentElement.clientHeight);
		var warn = new mxWindow(mxResources.get(mxUtils.errorResource) ||
			mxUtils.errorResource, div, (w-width)/2, h/4, width, null,
			false, true);

		if (close)
		{
			mxUtils.br(div);
			
			var tmp = document.createElement('p');
			var button = document.createElement('button');

			button.setAttribute('style', 'float:right');

			mxEvent.addListener(button, 'click', function(evt)
			{
				warn.destroy();
			});

			mxUtils.write(button, mxResources.get(mxUtils.closeResource) ||
				mxUtils.closeResource);
			
			tmp.appendChild(button);
			div.appendChild(tmp);
			
			mxUtils.br(div);
			
			warn.setClosable(true);
		}
		
		warn.setVisible(true);
		
		return warn;
	},

	/**
	 * Function: makeDraggable
	 * 
	 * Configures the given DOM element to act as a drag source for the
	 * specified graph. Returns a a new <mxDragSource>. If
	 * <mxDragSource.guideEnabled> is enabled then the x and y arguments must
	 * be used in funct to match the preview location.
	 * 
	 * Example:
	 * 
	 * (code)
	 * var funct = function(graph, evt, cell, x, y)
	 * {
	 *   if (graph.canImportCell(cell))
	 *   {
	 *     var parent = graph.getDefaultParent();
	 *     var vertex = null;
	 *     
	 *     graph.getModel().beginUpdate();
	 *     try
	 *     {
	 * 	     vertex = graph.insertVertex(parent, null, 'Hello', x, y, 80, 30);
	 *     }
	 *     finally
	 *     {
	 *       graph.getModel().endUpdate();
	 *     }
	 *
	 *     graph.setSelectionCell(vertex);
	 *   }
	 * }
	 * 
	 * var img = document.createElement('img');
	 * img.setAttribute('src', 'editors/images/rectangle.gif');
	 * img.style.position = 'absolute';
	 * img.style.left = '0px';
	 * img.style.top = '0px';
	 * img.style.width = '16px';
	 * img.style.height = '16px';
	 * 
	 * var dragImage = img.cloneNode(true);
	 * dragImage.style.width = '32px';
	 * dragImage.style.height = '32px';
	 * mxUtils.makeDraggable(img, graph, funct, dragImage);
	 * document.body.appendChild(img);
	 * (end)
	 * 
	 * Parameters:
	 * 
	 * element - DOM element to make draggable.
	 * graphF - <mxGraph> that acts as the drop target or a function that takes a
	 * mouse event and returns the current <mxGraph>.
	 * funct - Function to execute on a successful drop.
	 * dragElement - Optional DOM node to be used for the drag preview.
	 * dx - Optional horizontal offset between the cursor and the drag
	 * preview.
	 * dy - Optional vertical offset between the cursor and the drag
	 * preview.
	 * autoscroll - Optional boolean that specifies if autoscroll should be
	 * used. Default is mxGraph.autoscroll.
	 * scalePreview - Optional boolean that specifies if the preview element
	 * should be scaled according to the graph scale. If this is true, then
	 * the offsets will also be scaled. Default is false.
	 * highlightDropTargets - Optional boolean that specifies if dropTargets
	 * should be highlighted. Default is true.
	 * getDropTarget - Optional function to return the drop target for a given
	 * location (x, y). Default is mxGraph.getCellAt.
	 */
	makeDraggable: function(element, graphF, funct, dragElement, dx, dy, autoscroll,
			scalePreview, highlightDropTargets, getDropTarget)
	{
		var dragSource = new mxDragSource(element, funct);
		dragSource.dragOffset = new mxPoint((dx != null) ? dx : 0,
			(dy != null) ? dy : mxConstants.TOOLTIP_VERTICAL_OFFSET);
		dragSource.autoscroll = autoscroll;
		
		// Cannot enable this by default. This needs to be enabled in the caller
		// if the funct argument uses the new x- and y-arguments.
		dragSource.setGuidesEnabled(false);
		
		if (highlightDropTargets != null)
		{
			dragSource.highlightDropTargets = highlightDropTargets;
		}
		
		// Overrides function to find drop target cell
		if (getDropTarget != null)
		{
			dragSource.getDropTarget = getDropTarget;
		}
		
		// Overrides function to get current graph
		dragSource.getGraphForEvent = function(evt)
		{
			return (typeof(graphF) == 'function') ? graphF(evt) : graphF;
		};
		
		// Translates switches into dragSource customizations
		if (dragElement != null)
		{
			dragSource.createDragElement = function()
			{
				return dragElement.cloneNode(true);
			};
			
			if (scalePreview)
			{
				dragSource.createPreviewElement = function(graph)
				{
					var elt = dragElement.cloneNode(true);

					var w = parseInt(elt.style.width);
					var h = parseInt(elt.style.height);
					elt.style.width = Math.round(w * graph.view.scale) + 'px';
					elt.style.height = Math.round(h * graph.view.scale) + 'px';
					
					return elt;
				};
			}
		}
		
		return dragSource;
	},

	/**
	 * Function: isVerticalTextDirection
	 *
	 * Returns true if the given text direction is a vertical writing mode,
	 * ie. starts with 'vertical-'.
	 *
	 * Parameters:
	 *
	 * dir - Text direction to check.
	 */
	isVerticalTextDirection: function(dir)
	{
		return dir != null && typeof dir === 'string' && dir.substring(0, 9) == 'vertical-';
	},

	/**
	 * Function: canConvertHtmlToSvg
	 *
	 * Returns true if the given HTML label can be converted to native SVG
	 * text elements. This is a dry-run of <convertHtmlToSvg> on the parsed
	 * value where the output is discarded, so this check cannot diverge
	 * from the actual conversion.
	 *
	 * Parameters:
	 *
	 * value - String that contains the HTML markup of the label.
	 * opts - Optional settings, see <convertHtmlToSvg>.
	 */
	canConvertHtmlToSvg: function(value, opts)
	{
		var div = document.createElement('div');
		div.innerHTML = (value != null) ? value : '';

		return mxUtils.convertHtmlToSvg(div, null, null, opts);
	},

	/**
	 * Function: convertHtmlToSvg
	 *
	 * Converts the child nodes of the given HTML element to SVG text and
	 * tspan elements and returns true if the conversion was possible. This
	 * is used by <mxSvgCanvas2D.text> to render HTML labels as native SVG
	 * (where false means the caller should fall back to foreignObject) and
	 * by the format panel to check if the conversion is possible. If text
	 * or offset are null then throwaway nodes are used, ie. the function
	 * performs a dry-run that checks if the content can be converted.
	 *
	 * Parameters:
	 *
	 * elt - HTML element whose child nodes are converted.
	 * text - Optional SVG text element to add the result to. For block
	 * content the resulting text elements are added as children and should
	 * be moved to a group element by the caller (see offset.textHeight).
	 * offset - Optional <mxPoint> that receives the resulting offsets,
	 * where offset.textHeight is set for multiline (block) content.
	 * opts - Optional object with the following settings:
	 *
	 * dir - Text direction of the label. Vertical writing modes are not
	 * supported by the SVG text conversion (see mxText.js) so this function
	 * returns false for those and the caller should fall back to
	 * foreignObject, which does support them.
	 * fontSize - Base font size. Default is <mxConstants.DEFAULT_FONTSIZE>.
	 * fontScale - Optional scale for explicit font sizes.
	 * createElement - Optional function that returns a new SVG element for
	 * the given tag name. Default uses the current document. Canvases pass
	 * their own implementation so that elements are created in the document
	 * that owns the canvas root (eg. for exports).
	 */
	convertHtmlToSvg: function(elt, text, offset, opts)
	{
		opts = {
			dir: (opts != null) ? opts.dir : null,
			fontScale: (opts != null) ? opts.fontScale : null,
			fontSize: (opts != null && opts.fontSize != null) ?
				opts.fontSize : mxConstants.DEFAULT_FONTSIZE,
			// Characters of the styles checked (see maxCheckedStyleLength)
			checkedLength: 0,
			createElement: (opts != null && opts.createElement != null) ?
				opts.createElement : function(tagName)
				{
					return document.createElementNS(mxConstants.NS_SVG, tagName);
				}
		};

		// Vertical writing-mode is not supported by the SVG text conversion
		// (see mxText.js), callers fall back to foreignObject which does
		if (mxUtils.isVerticalTextDirection(opts.dir))
		{
			return false;
		}

		// Uses throwaway nodes for dry-runs
		text = (text != null) ? text : opts.createElement('text');
		offset = (offset != null) ? offset : new mxPoint(0, 0);
		var result = true;

		if (elt != null)
		{
			// Checks if any child is a block element
			if (mxUtils.containsBlockChild(elt))
			{
				result = mxUtils.convertHtmlBlocksToSvg(elt, text, offset, opts);
			}
			else if (mxUtils.containsBrElement(elt))
			{
				result = mxUtils.convertHtmlWithBreaksToSvg(elt, text, offset,
					opts.fontScale, opts);
			}
			else
			{
				result = mxUtils.convertHtmlInlineToSvg(elt, text, offset,
					opts.fontScale, null, opts);
			}
		}

		return result;
	},

	/**
	 * Function: getBlockElementStyle
	 *
	 * Returns default style properties for HTML block elements.
	 */
	getBlockElementStyle: function(nodeName)
	{
		switch (nodeName)
		{
			case 'H1': return {sizeFactor: 2.0, weight: 'bold', family: null, marginTop: 0.67, marginBottom: 0.67, indent: 0};
			case 'H2': return {sizeFactor: 1.5, weight: 'bold', family: null, marginTop: 0.83, marginBottom: 0.83, indent: 0};
			case 'H3': return {sizeFactor: 1.17, weight: 'bold', family: null, marginTop: 1.0, marginBottom: 1.0, indent: 0};
			case 'H4': return {sizeFactor: 1.0, weight: 'bold', family: null, marginTop: 1.33, marginBottom: 1.33, indent: 0};
			case 'H5': return {sizeFactor: 0.83, weight: 'bold', family: null, marginTop: 1.67, marginBottom: 1.67, indent: 0};
			case 'H6': return {sizeFactor: 0.67, weight: 'bold', family: null, marginTop: 2.33, marginBottom: 2.33, indent: 0};
			case 'P': return {sizeFactor: 1.0, weight: null, family: null, marginTop: 1.0, marginBottom: 1.0, indent: 0};
			case 'PRE': return {sizeFactor: 1.0, weight: null, family: 'monospace', marginTop: 1.0, marginBottom: 1.0, indent: 0};
			case 'BLOCKQUOTE': return {sizeFactor: 1.0, weight: null, family: null, marginTop: 1.0, marginBottom: 1.0, indent: 40};
			case 'DIV': return {sizeFactor: 1.0, weight: null, family: null, marginTop: 0, marginBottom: 0, indent: 0};
			default: return null;
		}
	},

	/**
	 * Function: getMaxInlineFontSize
	 *
	 * Recursively finds the maximum font size (in px) among inline children of
	 * the given element. Returns the block font size if no larger inline font
	 * is found.
	 */
	getMaxInlineFontSize: function(elt, blockFontSize)
	{
		var maxSize = blockFontSize;

		for (var i = 0; i < elt.childNodes.length; i++)
		{
			var child = elt.childNodes[i];

			if (child.nodeType == mxConstants.NODETYPE_ELEMENT && child.style != null)
			{
				var fs = child.style.fontSize;

				if (fs != null && fs != '')
				{
					if (fs.slice(-2) == 'px')
					{
						var px = parseFloat(fs);

						if (!isNaN(px))
						{
							maxSize = Math.max(maxSize, px);
						}
					}
					else if (fs.slice(-2) == 'pt')
					{
						var pt = parseFloat(fs);

						if (!isNaN(pt))
						{
							maxSize = Math.max(maxSize, pt * 4 / 3);
						}
					}
					else if (fs.slice(-2) == 'em')
					{
						var em = parseFloat(fs);

						if (!isNaN(em))
						{
							maxSize = Math.max(maxSize, em * blockFontSize);
						}
					}
					else if (fs.slice(-1) == '%')
					{
						var pct = parseFloat(fs);

						if (!isNaN(pct))
						{
							maxSize = Math.max(maxSize, pct / 100 * blockFontSize);
						}
					}
				}

				// Recurse into inline children
				var childMax = mxUtils.getMaxInlineFontSize(child, blockFontSize);
				maxSize = Math.max(maxSize, childMax);
			}
		}

		return maxSize;
	},

	/**
	 * Function: containsBlockChild
	 *
	 * Returns true if the element contains any direct block-level children.
	 */
	containsBlockChild: function(elt)
	{
		for (var i = 0; i < elt.childNodes.length; i++)
		{
			if (mxUtils.getBlockElementStyle(elt.childNodes[i].nodeName) != null)
			{
				return true;
			}
		}

		return false;
	},

	/**
	 * Function: getTextFill
	 *
	 * Returns the fill of SVG text (see <getLightDarkColor>) for the given text
	 * color of an HTML element, or null if the text inherits its fill. This is
	 * the case for no color and for colors with references, which are valid as
	 * a fill (see <hasResourceReference>), or with strings, as the part of a
	 * string that looks like a light-dark color would be used.
	 */
	getTextFill: function(color)
	{
		return (color != null && color != '' && !/["']/.test(color) &&
			!mxUtils.hasResourceReference(color)) ?
			mxUtils.getLightDarkColor(color) : null;
	},

	/**
	 * Function: convertHtmlBlocksToSvg
	 *
	 * Converts HTML with block elements to SVG text elements inside a group.
	 * Handles nested block elements (e.g. DIV containing DIV) by flattening
	 * them into the block flow, and treats non-whitespace text nodes between
	 * blocks as anonymous inline lines. See <convertHtmlToSvg> for opts.
	 */
	convertHtmlBlocksToSvg: function(elt, container, offset, opts)
	{
		var baseFontSize = opts.fontSize;
		var cursorY = 0;
		var prevMarginBottom = 0;
		var isFirst = true;
		var result = true;

		function processBlockInlineContent(child, blockStyle, blockFontSize, fillColor)
		{
			var marginTop = blockStyle.marginTop;
			var marginBottom = blockStyle.marginBottom;

			if (child.style != null)
			{
				if (child.style.marginTop != '')
				{
					var mt = parseFloat(child.style.marginTop);

					if (!isNaN(mt))
					{
						if (child.style.marginTop.indexOf('px') >= 0)
						{
							marginTop = mt / blockFontSize;
						}
						else if (child.style.marginTop.indexOf('em') >= 0)
						{
							marginTop = mt;
						}
					}
				}

				if (child.style.marginBottom != '')
				{
					var mb = parseFloat(child.style.marginBottom);

					if (!isNaN(mb))
					{
						if (child.style.marginBottom.indexOf('px') >= 0)
						{
							marginBottom = mb / blockFontSize;
						}
						else if (child.style.marginBottom.indexOf('em') >= 0)
						{
							marginBottom = mb;
						}
					}
				}
			}

			// Collapses margins between adjacent blocks
			var effectiveMarginTop = marginTop * blockFontSize;

			if (isFirst)
			{
				cursorY += effectiveMarginTop;
			}
			else
			{
				var collapsed = Math.max(prevMarginBottom, effectiveMarginTop);
				cursorY += collapsed;
			}

			if (mxUtils.containsBrElement(child))
			{
				var brLines = mxUtils.splitAtBr(child);

				for (var li = 0; li < brLines.length && result; li++)
				{
					var lineNodes = brLines[li];
					var tempContainer = document.createElement('span');

					for (var ln = 0; ln < lineNodes.length; ln++)
					{
						tempContainer.appendChild(lineNodes[ln]);
					}

					var lineFontSize = mxUtils.getMaxInlineFontSize(tempContainer, blockFontSize);
					cursorY += lineFontSize;

					var textEl = opts.createElement('text');
					textEl.setAttribute('y', mxUtils.format(cursorY));
					textEl.setAttribute('data-line-font-size', lineFontSize);

					if (blockStyle.sizeFactor != 1.0)
					{
						textEl.setAttribute('font-size', blockFontSize + 'px');
					}

					if (blockStyle.weight != null)
					{
						textEl.setAttribute('font-weight', blockStyle.weight);
					}

					if (blockStyle.family != null)
					{
						textEl.setAttribute('font-family', blockStyle.family);
					}

					if (blockStyle.indent > 0)
					{
						textEl.setAttribute('dx', blockStyle.indent);
					}

					if (fillColor != null)
					{
						textEl.setAttribute('fill', fillColor.light);
						textEl.style.fill = fillColor.cssText;
					}

					var inlineOffset = new mxPoint(0, 0);

					if (lineNodes.length > 0)
					{
						result = mxUtils.convertHtmlInlineToSvg(tempContainer, textEl,
							inlineOffset, 1, blockFontSize, opts);
					}

					container.appendChild(textEl);

					var lineDescender = lineFontSize * (mxConstants.LINE_HEIGHT - 1);
					lineDescender += mxUtils.getSupSubLineExpansion(lineFontSize,
						inlineOffset.supDyPx, inlineOffset.subDyPx);
					cursorY += lineDescender;
				}
			}
			else
			{
				var lineFontSize = mxUtils.getMaxInlineFontSize(child, blockFontSize);
				cursorY += lineFontSize;

				var textEl = opts.createElement('text');
				textEl.setAttribute('y', mxUtils.format(cursorY));
				textEl.setAttribute('data-line-font-size', lineFontSize);

				if (blockStyle.sizeFactor != 1.0)
				{
					textEl.setAttribute('font-size', blockFontSize + 'px');
				}

				if (blockStyle.weight != null)
				{
					textEl.setAttribute('font-weight', blockStyle.weight);
				}

				if (blockStyle.family != null)
				{
					textEl.setAttribute('font-family', blockStyle.family);
				}

				if (blockStyle.indent > 0)
				{
					textEl.setAttribute('dx', blockStyle.indent);
				}

				if (fillColor != null)
				{
					textEl.setAttribute('fill', fillColor.light);
					textEl.style.fill = fillColor.cssText;
				}

				var inlineOffset = new mxPoint(0, 0);
				result = mxUtils.convertHtmlInlineToSvg(child, textEl,
					inlineOffset, 1, blockFontSize, opts);

				container.appendChild(textEl);

				var lineDescender = lineFontSize * (mxConstants.LINE_HEIGHT - 1);
				lineDescender += mxUtils.getSupSubLineExpansion(lineFontSize,
					inlineOffset.supDyPx, inlineOffset.subDyPx,
					inlineOffset.supFontSize, inlineOffset.subFontSize);
				cursorY += lineDescender;
			}

			prevMarginBottom = marginBottom * blockFontSize;
			isFirst = false;
		}

		function isInlineNode(node)
		{
			// Non-element nodes are part of the inline flow, where comments
			// and other non-rendered node types are ignored downstream
			return node.nodeType != mxConstants.NODETYPE_ELEMENT ||
				mxUtils.getBlockElementStyle(node.nodeName) == null;
		}

		function processAnonymousInlineRun(nodes, fillColor)
		{
			// Creates a temporary span container for the inline nodes
			var tempContainer = document.createElement('span');

			for (var k = 0; k < nodes.length; k++)
			{
				tempContainer.appendChild(nodes[k].cloneNode(true));
			}

			// Checks if any non-whitespace content exists
			var hasContent = false;

			for (var k = 0; k < tempContainer.childNodes.length; k++)
			{
				var n = tempContainer.childNodes[k];

				if (n.nodeType == mxConstants.NODETYPE_ELEMENT ||
					(n.nodeType == mxConstants.NODETYPE_TEXT &&
					mxUtils.trim(n.nodeValue).length > 0))
				{
					hasContent = true;
					break;
				}
			}

			if (!hasContent)
			{
				return;
			}

			// Handles BR elements within the anonymous inline run
			if (mxUtils.containsBrElement(tempContainer))
			{
				var brLines = mxUtils.splitAtBr(tempContainer);

				for (var li = 0; li < brLines.length && result; li++)
				{
					var lineNodes = brLines[li];
					var lineContainer = document.createElement('span');

					for (var ln = 0; ln < lineNodes.length; ln++)
					{
						lineContainer.appendChild(lineNodes[ln]);
					}

					var lineFontSize = mxUtils.getMaxInlineFontSize(lineContainer, baseFontSize);
					cursorY += lineFontSize;

					var textEl = opts.createElement('text');
					textEl.setAttribute('y', mxUtils.format(cursorY));
					textEl.setAttribute('data-line-font-size', lineFontSize);

					if (fillColor != null)
					{
						textEl.setAttribute('fill', fillColor.light);
						textEl.style.fill = fillColor.cssText;
					}

					var inlineOffset = new mxPoint(0, 0);

					if (lineNodes.length > 0)
					{
						result = mxUtils.convertHtmlInlineToSvg(lineContainer, textEl,
							inlineOffset, 1, baseFontSize, opts);
					}

					container.appendChild(textEl);

					var lineDescender = lineFontSize * (mxConstants.LINE_HEIGHT - 1);
					lineDescender += mxUtils.getSupSubLineExpansion(lineFontSize,
						inlineOffset.supDyPx, inlineOffset.subDyPx);
					cursorY += lineDescender;
				}
			}
			else
			{
				var lineFontSize = mxUtils.getMaxInlineFontSize(tempContainer, baseFontSize);
				cursorY += lineFontSize;

				var textEl = opts.createElement('text');
				textEl.setAttribute('y', mxUtils.format(cursorY));
				textEl.setAttribute('data-line-font-size', lineFontSize);

				if (fillColor != null)
				{
					textEl.setAttribute('fill', fillColor.light);
					textEl.style.fill = fillColor.cssText;
				}

				var inlineOffset = new mxPoint(0, 0);
				result = mxUtils.convertHtmlInlineToSvg(tempContainer, textEl,
					inlineOffset, 1, baseFontSize, opts);

				container.appendChild(textEl);

				var lineDescender = lineFontSize * (mxConstants.LINE_HEIGHT - 1);
				lineDescender += mxUtils.getSupSubLineExpansion(lineFontSize,
					inlineOffset.supDyPx, inlineOffset.subDyPx,
					inlineOffset.supFontSize, inlineOffset.subFontSize);
				cursorY += lineDescender;
			}

			prevMarginBottom = 0;
			isFirst = false;
		}

		function processChildren(parentElt, inheritedFill)
		{
			for (var i = 0; i < parentElt.childNodes.length && result; i++)
			{
				var child = parentElt.childNodes[i];

				// Collects consecutive inline nodes into anonymous block runs
				if (isInlineNode(child))
				{
					var inlineRun = [];

					while (i < parentElt.childNodes.length &&
						isInlineNode(parentElt.childNodes[i]))
					{
						inlineRun.push(parentElt.childNodes[i]);
						i++;
					}

					i--; // Adjust for the for-loop increment
					processAnonymousInlineRun(inlineRun, inheritedFill);
					continue;
				}

				var blockStyle = mxUtils.getBlockElementStyle(child.nodeName);

				if (blockStyle == null)
				{
					result = false;
					continue;
				}

				// Background color on block elements is not supported by the
				// conversion, so callers fall back to foreignObject
				if (child.style != null && child.style.backgroundColor != '')
				{
					result = false;
					continue;
				}

				// CSS color is fill in SVG, inherited from the parent block
				var fillColor = ((child.style != null) ?
					mxUtils.getTextFill(child.style.color) : null) || inheritedFill;

				// DIV with nested block children: flatten into current block flow
				if (child.nodeName == 'DIV' && mxUtils.containsBlockChild(child))
				{
					processChildren(child, fillColor);
				}
				else
				{
					processBlockInlineContent(child, blockStyle,
						baseFontSize * blockStyle.sizeFactor, fillColor);
				}
			}
		}

		processChildren(elt, null);

		// Stores total text height for alignment computation
		cursorY += prevMarginBottom;
		offset.textHeight = cursorY;

		return result;
	},

	/**
	 * Variable: maxCheckedStyleLength
	 *
	 * Maximum number of characters of the styles that <convertHtmlToSvg>
	 * checks for one label (see <checkSharedStyle>). A label that needs more
	 * is not converted and the caller falls back to foreignObject, as the
	 * checks take time with the number of elements times the length of their
	 * styles, which can be much more than the label itself, eg. for an element
	 * with a long style that is not closed before many blocks: the HTML parser
	 * opens it again in each block. The word wrap of a label that is converted
	 * checks as many characters of the styles that it writes, and the blocks
	 * after that are not wrapped (see <mxSvgCanvas2D.wrapSvgTextElement>).
	 * Default is 1000000.
	 */
	maxCheckedStyleLength: 1000000,

	/**
	 * Function: checkWrittenStyle
	 *
	 * Hook that is called after the style property of the given element from
	 * a label was changed, with the value of the style attribute before that
	 * (null if there was none). Returns true if the change was undone. This
	 * implementation returns false.
	 */
	checkWrittenStyle: function(elt, style)
	{
		return false;
	},

	/**
	 * Function: checkSharedStyle
	 *
	 * Calls <checkWrittenStyle> for the given element, which had no style
	 * before. The clones of an element (see <splitAtBr>) share a record, which
	 * the given source holds if it is such a clone or an element that was
	 * checked for one. The record keeps the last style that was checked for
	 * them and whether it was removed: an element with the same style gets
	 * that result without a check, so that a style around many lines is
	 * checked once and not for each line. Only a check that kept or removed
	 * the style is shared (see <getSharedStyle> for the record). The length
	 * of each style that is checked here is added to opts.checkedLength if
	 * opts is given (see <convertHtmlToSvg>). Returns false if that is more
	 * than <maxCheckedStyleLength>.
	 */
	checkSharedStyle: function(elt, source, opts)
	{
		var checked = mxUtils.getSharedStyle(source);
		var value = elt.getAttribute('style');

		if (checked == null || value == null || checked.value !== value)
		{
			mxUtils.checkWrittenStyle(elt, null);

			if (opts != null && value != null)
			{
				opts.checkedLength += value.length;
			}

			if (checked != null)
			{
				var style = elt.getAttribute('style');
				checked.value = (style == null || style === value) ? value : null;
				checked.removed = style == null;
			}
		}
		else if (checked.removed)
		{
			elt.removeAttribute('style');
		}

		if (checked != null)
		{
			elt.mxCheckedStyle = checked;
		}

		return opts == null || !(opts.checkedLength > mxUtils.maxCheckedStyleLength);
	},

	/**
	 * Function: getSharedStyle
	 *
	 * Returns the record that the clones of an element share (see <splitAtBr>
	 * and <checkSharedStyle>) if the given element holds one, or null. Only a
	 * plain record that the element holds itself is returned, not a property
	 * that it inherits or an element with that name in a form.
	 */
	getSharedStyle: function(source)
	{
		var shared = (source != null && Object.prototype.hasOwnProperty.call(
			source, 'mxCheckedStyle')) ? source.mxCheckedStyle : null;

		return (shared != null && Object.getPrototypeOf(shared) ===
			Object.prototype) ? shared : null;
	},

	/**
	 * Function: convertHtmlInlineToSvg
	 *
	 * Converts inline HTML elements to SVG tspan elements.
	 * effectiveFontSize tracks the current computed font size through nesting,
	 * used for SUP/SUB dy computation relative to the parent font size.
	 * offset.supDyPx / offset.subDyPx track the maximum SUP/SUB shift on
	 * this line for line box expansion computation.
	 * See <convertHtmlToSvg> for opts.
	 */
	convertHtmlInlineToSvg: function(elt, text, offset, fontScale, effectiveFontSize, opts)
	{
		var result = true;

		if (elt != null)
		{
			fontScale = (fontScale != null) ? fontScale : 1;
			var baseFontSize = opts.fontSize;
			effectiveFontSize = (effectiveFontSize != null) ? effectiveFontSize : baseFontSize;
			var currentDyPx = 0;

			function setCurrentDy(tspan, targetDyPx)
			{
				// Tracks absolute dy position so that shifts into and
				// out of superscript/subscript cancel exactly.
				// Uses unitless values (SVG user units) so dy scales
				// correctly with the SVG viewBox when zooming.
				if (currentDyPx != 0 || targetDyPx != 0)
				{
					tspan.setAttribute('dy', Math.round((targetDyPx - currentDyPx) * 100) / 100);
				}

				currentDyPx = targetDyPx;
			};

			for (var i = 0; i < elt.childNodes.length && result; i++)
			{
				var child = elt.childNodes[i];

				// Ignores comments and other node types not rendered in HTML
				if (child.nodeType != mxConstants.NODETYPE_TEXT &&
					child.nodeType != mxConstants.NODETYPE_ELEMENT)
				{
					continue;
				}

				var tspan = opts.createElement('tspan');
				var dyPx = 0;

				if (child.nodeType == mxConstants.NODETYPE_TEXT)
				{
					mxUtils.write(tspan, child.nodeValue);
				}
				else if (child.style.backgroundColor == '' &&
					(child.nodeName == 'SUP' || child.nodeName == 'SUB' ||
					child.nodeName == 'B' || child.nodeName == 'I' ||
					child.nodeName == 'SPAN' || child.nodeName == 'FONT' ||
					child.nodeName == 'STRIKE' || child.nodeName == 'U'))
				{
					// Uses original CSS style, not cssText as some values are
					// written in a form that is parsed to something else
					if (child.style.cssText != '')
					{
						tspan.setAttribute('style', child.getAttribute('style'));
					}

					if (child.getAttribute('face') != null)
					{
						tspan.style.fontFamily = mxUtils.parseCssFontFamily(
							child.getAttribute('face'));
					}

					// CSS color is fill in SVG, color attribute (eg. on font
					// elements created by the cell editor) as fallback
					var cssColor = mxUtils.getTextFill((child.style.color != '') ?
						child.style.color : child.getAttribute('color'));

					if (cssColor != null)
					{
						tspan.setAttribute('fill', cssColor.light);
						tspan.style.fill = cssColor.cssText;
						tspan.style.color = '';
					}

					var fontSize = tspan.style.fontSize || '';

					var childFontScale = fontScale;
					var childEffectiveFontSize = effectiveFontSize;

					if (child.nodeName == 'SUP' || child.nodeName == 'SUB')
					{
						if (fontSize == '')
						{
							tspan.style.fontSize = 'smaller';
							childFontScale = fontScale * 1.2;
							childEffectiveFontSize = effectiveFontSize / 1.2;
						}

						if (child.nodeName == 'SUP' && offset.y == 0)
						{
							offset.y = -0.2;
						}
						else if (child.nodeName == 'SUB')
						{
							offset.y = Math.max(offset.y, 0.15);
						}

						// Uses parent's effective font size for dy
						dyPx = (child.nodeName == 'SUP' ? -0.35 : 0.15) * effectiveFontSize;

						// Tracks extreme dy and corresponding font size for line box expansion
						if (child.nodeName == 'SUP')
						{
							if (offset.supDyPx == null || dyPx < offset.supDyPx)
							{
								offset.supDyPx = dyPx;
								offset.supFontSize = childEffectiveFontSize;
							}
						}
						else
						{
							if (offset.subDyPx == null || dyPx > offset.subDyPx)
							{
								offset.subDyPx = dyPx;
								offset.subFontSize = childEffectiveFontSize;
							}
						}
					}
					else
					{
						if (child.nodeName == 'I')
						{
							tspan.setAttribute('font-style', 'italic');
						}
						else if (child.nodeName == 'B')
						{
							tspan.setAttribute('font-weight', 'bold');
						}
						else if (child.nodeName == 'STRIKE')
						{
							tspan.setAttribute('text-decoration', 'line-through');
						}
						else if (child.nodeName == 'U')
						{
							tspan.setAttribute('text-decoration', 'underline');
						}
					}

					// Computes child effective font size from explicit font-size
					if (fontSize != '' && fontSize != 'smaller')
					{
						if (fontSize.slice(-2) == 'px')
						{
							childEffectiveFontSize = parseFloat(fontSize);
						}
						else if (fontSize.slice(-2) == 'em')
						{
							childEffectiveFontSize = parseFloat(fontSize) * effectiveFontSize;
						}
						else if (fontSize.slice(-1) == '%')
						{
							childEffectiveFontSize = parseFloat(fontSize) / 100 * effectiveFontSize;
						}
					}

					if (fontSize.slice(-2) == 'px')
					{
						tspan.style.fontSize = (parseFloat(fontSize) *
							childFontScale / baseFontSize) + 'em';
					}

					// The clones of an element share the check (see splitAtBr),
					// and a label with too many styles to check is not converted
					result = mxUtils.checkSharedStyle(tspan, child, opts) &&
						mxUtils.convertHtmlInlineToSvg(child, tspan, offset,
						childFontScale, childEffectiveFontSize, opts);
				}
				else
				{
					result = false;
				}

				setCurrentDy(tspan, dyPx);
				text.appendChild(tspan);
			}
		}

		return result;
	},

	/**
	 * Function: getSupSubLineExpansion
	 *
	 * Computes how much a line box expands when it contains superscript or
	 * subscript elements. In CSS, vertical-align: super/sub shifts the inline
	 * box, which can extend beyond the normal line box boundaries.
	 *
	 * supDyPx/subDyPx are the extreme dy values (negative for sup, positive for sub).
	 * supFontSize/subFontSize are the effective font sizes of those elements.
	 *
	 * Returns the additional height to add to the line's descender.
	 */
	getSupSubLineExpansion: function(lineFontSize, supDyPx, subDyPx, supFontSize, subFontSize)
	{
		var expansion = 0;

		if (supDyPx != null && supDyPx < 0)
		{
			// The sup's inline box extends above the normal line box.
			// Sup inline top relative to baseline = dy - supFontSize
			// Normal inline top relative to baseline = -lineFontSize
			// In CSS, half the leading is distributed above the baseline,
			// providing extra space for superscripts without expanding the line.
			// Expansion above = max(0, normalTop - supTop - halfLeading)
			var sfz = supFontSize || (lineFontSize / 1.2);
			var halfLeading = lineFontSize * (mxConstants.LINE_HEIGHT - 1) / 2;
			expansion = Math.max(0, sfz - lineFontSize - supDyPx - halfLeading);
		}

		if (subDyPx != null && subDyPx > 0)
		{
			// The sub's inline box extends below the normal line box.
			// Sub inline bottom relative to baseline = dy + subFontSize * (LINE_HEIGHT - 1)
			// Normal inline bottom = lineFontSize * (LINE_HEIGHT - 1)
			var sfz = subFontSize || (lineFontSize / 1.2);
			var subBottom = subDyPx + sfz * (mxConstants.LINE_HEIGHT - 1);
			var normalBottom = lineFontSize * (mxConstants.LINE_HEIGHT - 1);
			expansion = Math.max(expansion, subBottom - normalBottom);
		}

		return expansion;
	},

	/**
	 * Function: containsBrElement
	 *
	 * Returns true if the element contains any BR elements at any depth.
	 */
	containsBrElement: function(elt)
	{
		for (var i = 0; i < elt.childNodes.length; i++)
		{
			var child = elt.childNodes[i];

			if (child.nodeName == 'BR')
			{
				return true;
			}

			if (child.nodeType == mxConstants.NODETYPE_ELEMENT &&
				mxUtils.containsBrElement(child))
			{
				return true;
			}
		}

		return false;
	},

	/**
	 * Function: splitAtBr
	 *
	 * Splits the children of the given element at BR boundaries. Returns an
	 * array of arrays, where each inner array contains cloned DOM nodes
	 * forming one line. Handles BR elements nested inside inline formatting
	 * elements by cloning the parent wrapper for each sub-line.
	 */
	splitAtBr: function(elt)
	{
		var lines = [[]];

		for (var i = 0; i < elt.childNodes.length; i++)
		{
			var child = elt.childNodes[i];

			if (child.nodeName == 'BR')
			{
				lines.push([]);
			}
			else if (child.nodeType == mxConstants.NODETYPE_TEXT)
			{
				lines[lines.length - 1].push(child.cloneNode(true));
			}
			else if (child.nodeType == mxConstants.NODETYPE_ELEMENT)
			{
				if (mxUtils.containsBrElement(child))
				{
					var subLines = mxUtils.splitAtBr(child);

					// The clones have the same style, which is checked once
					// (see checkSharedStyle) and counted once as CSS of the
					// label when it is wrapped (see mxSvgCanvas2D)
					var checked = {value: null, removed: false, counted: false,
						wrapped: false};

					for (var j = 0; j < subLines.length; j++)
					{
						if (j > 0)
						{
							lines.push([]);
						}

						if (subLines[j].length > 0)
						{
							var wrapper = child.cloneNode(false);
							wrapper.mxCheckedStyle = checked;

							for (var k = 0; k < subLines[j].length; k++)
							{
								wrapper.appendChild(subLines[j][k]);
							}

							lines[lines.length - 1].push(wrapper);
						}
					}
				}
				else
				{
					lines[lines.length - 1].push(child.cloneNode(true));
				}
			}
		}

		return lines;
	},

	/**
	 * Function: convertHtmlWithBreaksToSvg
	 *
	 * Converts inline HTML content containing BR elements to multiple SVG
	 * text elements, one per line. Sets offset.textHeight for alignment.
	 * See <convertHtmlToSvg> for opts.
	 */
	convertHtmlWithBreaksToSvg: function(elt, container, offset, fontScale, opts)
	{
		var result = true;
		var baseFontSize = opts.fontSize;
		var lines = mxUtils.splitAtBr(elt);
		var cursorY = 0;

		for (var i = 0; i < lines.length && result; i++)
		{
			var lineNodes = lines[i];
			var tempContainer = document.createElement('span');

			for (var j = 0; j < lineNodes.length; j++)
			{
				tempContainer.appendChild(lineNodes[j]);
			}

			var lineFontSize = mxUtils.getMaxInlineFontSize(tempContainer, baseFontSize);
			cursorY += lineFontSize;

			var textEl = opts.createElement('text');
			textEl.setAttribute('y', mxUtils.format(cursorY));
			textEl.setAttribute('data-line-font-size', lineFontSize);

			var inlineOffset = new mxPoint(0, 0);

			if (lineNodes.length > 0)
			{
				result = mxUtils.convertHtmlInlineToSvg(tempContainer, textEl,
					inlineOffset, fontScale || 1, null, opts);
			}

			container.appendChild(textEl);

			var lineDescender = lineFontSize * (mxConstants.LINE_HEIGHT - 1);
			lineDescender += mxUtils.getSupSubLineExpansion(lineFontSize,
				inlineOffset.supDyPx, inlineOffset.subDyPx);
			cursorY += lineDescender;
		}

		offset.textHeight = cursorY;

		return result;
	},

	/**
	 * Function: format
	 *
	 * Rounds all numbers to 2 decimal points.
	 */
	format: function(value)
	{
		return parseFloat(parseFloat(value).toFixed(2));
	}
};
