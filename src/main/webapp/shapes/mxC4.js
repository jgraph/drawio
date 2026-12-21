/**
 * Copyright (c) 2006-2018, JGraph Holdings Ltd
 */
//**********************************************************************************************************************************************************
// Person
//**********************************************************************************************************************************************************
/**
* Extends mxShape.
*/
function mxShapeC4Person(bounds, fill, stroke, strokewidth)
{
	mxShape.call(this);
	this.bounds = bounds;
	this.fill = fill;
	this.stroke = stroke;
	this.strokewidth = (strokewidth != null) ? strokewidth : 1;
};

/**
* Extends mxShape.
*/
mxUtils.extend(mxShapeC4Person, mxShape);

mxShapeC4Person.prototype.cst = {PERSONSHAPE : 'mxgraph.c4.person'};

/**
* Function: paintVertexShape
* 
* Paints the vertex shape.
*/
mxShapeC4Person.prototype.paintVertexShape = function(c, x, y, w, h)
{
	c.translate(x, y);
	var headSize = Math.min(w / 2, h / 3);
	var r = headSize / 2;
	
	c.ellipse(w * 0.5 - headSize * 0.5, 0, headSize, headSize);
	c.fillAndStroke();
	
	c.begin();
	c.moveTo(0, headSize * 0.8 + r);
	c.arcTo(r, r, 0, 0, 1, r, headSize * 0.8);
	c.lineTo(w - r, headSize * 0.8);
	c.arcTo(r, r, 0, 0, 1, w, headSize * 0.8 + r);
	c.lineTo(w, h - r);
	c.arcTo(r, r, 0, 0, 1, w - r, h);
	c.lineTo(r, h);
	c.arcTo(r, r, 0, 0, 1, 0, h -r);
	c.close();
	c.fillAndStroke();

	c.setShadow(false);
	
	c.ellipse(w * 0.5 - headSize * 0.5, 0, headSize, headSize);
	c.fillAndStroke();

};

mxShapeC4Person.prototype.getLabelMargins = function(rect)
{
	var headSize = Math.min(rect.width / 2, rect.height / 3);
		
	return new mxRectangle(0, headSize * 0.8, 0, 0);
};

mxCellRenderer.registerShape(mxShapeC4Person.prototype.cst.PERSONSHAPE, mxShapeC4Person);

//**********************************************************************************************************************************************************
// Person
//**********************************************************************************************************************************************************
/**
* Extends mxShape.
*/
function mxShapeC4Person2(bounds, fill, stroke, strokewidth)
{
	mxShape.call(this);
	this.bounds = bounds;
	this.fill = fill;
	this.stroke = stroke;
	this.strokewidth = (strokewidth != null) ? strokewidth : 1;
};

/**
* Extends mxShape.
*/
mxUtils.extend(mxShapeC4Person2, mxShape);

mxShapeC4Person2.prototype.cst = {PERSONSHAPE : 'mxgraph.c4.person2'};

/**
* Function: paintVertexShape
* 
* Paints the vertex shape.
*/
mxShapeC4Person2.prototype.paintVertexShape = function(c, x, y, w, h)
{
	c.translate(x, y);
	var headSize = Math.min(w * 0.45, h * 0.45);
	var r = headSize / 2;
	
	c.ellipse(w * 0.5 - headSize * 0.5, 0, headSize, headSize);
	c.fillAndStroke();
	
	c.begin();
	c.moveTo(0, headSize * 0.8 + r);
	c.arcTo(r, r, 0, 0, 1, r, headSize * 0.8);
	c.lineTo(w - r, headSize * 0.8);
	c.arcTo(r, r, 0, 0, 1, w, headSize * 0.8 + r);
	c.lineTo(w, h - r);
	c.arcTo(r, r, 0, 0, 1, w - r, h);
	c.lineTo(r, h);
	c.arcTo(r, r, 0, 0, 1, 0, h -r);
	c.close();
	c.fillAndStroke();

	c.setShadow(false);
	
	c.ellipse(w * 0.5 - headSize * 0.5, 0, headSize, headSize);
	c.fillAndStroke();

};

mxShapeC4Person2.prototype.getLabelMargins = function(rect)
{
	var headSize = Math.min(rect.width * 0.45, rect.height * 0.45);
		
	return new mxRectangle(0, headSize * 0.8, 0, 0);
};

mxCellRenderer.registerShape(mxShapeC4Person2.prototype.cst.PERSONSHAPE	, mxShapeC4Person2);

//**********************************************************************************************************************************************************
// Web Browser Container
//**********************************************************************************************************************************************************
/**
* Extends mxShape.
*/
function mxShapeC4WebBrowserContainer(bounds, fill, stroke, strokewidth)
{
	mxShape.call(this);
	this.bounds = bounds;
	this.fill = fill;
	this.stroke = stroke;
	this.strokewidth = (strokewidth != null) ? strokewidth : 1;
};

/**
* Extends mxShape.
*/
mxUtils.extend(mxShapeC4WebBrowserContainer, mxShape);

mxShapeC4WebBrowserContainer.prototype.cst = {WEB_BROWSER_CONTAINER_SHAPE : 'mxgraph.c4.webBrowserContainer'};

/**
* Function: paintVertexShape
* 
* Paints the vertex shape.
*/
mxShapeC4WebBrowserContainer.prototype.paintVertexShape = function(c, x, y, w, h)
{
	c.translate(x, y);
	var r = 8;
	
	c.begin();
	c.moveTo(0, r);
	c.arcTo(r, r, 0, 0, 1, r, 0);
	c.lineTo(w - r, 0);
	c.arcTo(r, r, 0, 0, 1, w, r);
	c.lineTo(w, h - r);
	c.arcTo(r, r, 0, 0, 1, w - r, h);
	c.lineTo(r, h);
	c.arcTo(r, r, 0, 0, 1, 0, h - r);
	c.close();
	c.fillAndStroke();

	c.setShadow(false);
	
	var ins = 5;
	var r2 = 3;
	var h2 = 12;
	
	if (w > (ins * 5 + h2 * 3) && h > (2 * h2 + 3 * ins))
	{
		c.setFillColor('#23A2D9');
		
		c.begin();
		c.moveTo(ins, ins + r2);
		c.arcTo(r2, r2, 0, 0, 1, ins + r2, ins);
		c.lineTo(w - 3 * h2 - 4 * ins - r2, ins);
		c.arcTo(r2, r2, 0, 0, 1, w - 3 * h2 - 4 * ins, ins + r2);
		c.lineTo(w - 3 * h2 - 4 * ins, ins + h2 - r2);
		c.arcTo(r2, r2, 0, 0, 1, w - 3 * h2 - 4 * ins - r2, ins + h2);
		c.lineTo(ins + r2, ins + h2);
		c.arcTo(r2, r2, 0, 0, 1, ins, ins + h2 - r2);
		c.close();
	
		c.moveTo(w - 3 * h2 - 3 * ins, ins + r2);
		c.arcTo(r2, r2, 0, 0, 1, w - 3 * h2 - 3 * ins + r2, ins);
		c.lineTo(w - 2 * h2 - 3 * ins - r2, ins);
		c.arcTo(r2, r2, 0, 0, 1, w - 2 * h2 - 3 * ins, ins + r2);
		c.lineTo(w - 2 * h2 - 3 * ins, ins + h2 - r2);
		c.arcTo(r2, r2, 0, 0, 1, w - 2 * h2 - 3 * ins - r2, ins + h2);
		c.lineTo(w - 3 * h2 - 3 * ins + r2, ins + h2);
		c.arcTo(r2, r2, 0, 0, 1, w - 3 * h2 - 3 * ins, ins + h2 - r2);
		c.close();
	
		c.moveTo(w - 2 * h2 - 2 * ins, ins + r2);
		c.arcTo(r2, r2, 0, 0, 1, w - 2 * h2 - 2 * ins + r2, ins);
		c.lineTo(w - h2 - 2 * ins - r2, ins);
		c.arcTo(r2, r2, 0, 0, 1, w - h2 - 2 * ins, ins + r2);
		c.lineTo(w - h2 - 2 * ins, ins + h2 - r2);
		c.arcTo(r2, r2, 0, 0, 1, w - h2 - 2 * ins - r2, ins + h2);
		c.lineTo(w - 2 * h2 - 2 * ins + r2, ins + h2);
		c.arcTo(r2, r2, 0, 0, 1, w - 2 * h2 - 2 * ins, ins + h2 - r2);
		c.close();
	
		c.moveTo(w - h2 - ins, ins + r2);
		c.arcTo(r2, r2, 0, 0, 1, w - h2 - ins + r2, ins);
		c.lineTo(w - ins - r2, ins);
		c.arcTo(r2, r2, 0, 0, 1, w - ins, ins + r2);
		c.lineTo(w - ins, ins + h2 - r2);
		c.arcTo(r2, r2, 0, 0, 1, w - ins - r2, ins + h2);
		c.lineTo(w - h2 - ins + r2, ins + h2);
		c.arcTo(r2, r2, 0, 0, 1, w - h2 - ins, ins + h2 - r2);
		c.close();

		c.moveTo(ins, h2 + 2 * ins + r);
		c.arcTo(r, r, 0, 0, 1, ins + r, h2 + 2 * ins);
		c.lineTo(w - r - ins, h2 + 2 * ins);
		c.arcTo(r, r, 0, 0, 1, w - ins, h2 + 2 * ins + r);
		c.lineTo(w - ins, h - r - ins);
		c.arcTo(r, r, 0, 0, 1, w - r - ins, h - ins);
		c.lineTo(ins + r, h - ins);
		c.arcTo(r, r, 0, 0, 1, ins, h - r - ins);
		c.close();
		c.fill();
		
		c.fill();
	}
};

mxCellRenderer.registerShape(mxShapeC4WebBrowserContainer.prototype.cst.WEB_BROWSER_CONTAINER_SHAPE, mxShapeC4WebBrowserContainer);

//**********************************************************************************************************************************************************
// Web Browser Container v2
//**********************************************************************************************************************************************************
/**
* Extends mxShape.
*/
function mxShapeC4WebBrowserContainer2(bounds, fill, stroke, strokewidth)
{
	mxShape.call(this);
	this.bounds = bounds;
	this.fill = fill;
	this.stroke = stroke;
	this.strokewidth = (strokewidth != null) ? strokewidth : 1;
};

/**
* Extends mxShape.
*/
mxUtils.extend(mxShapeC4WebBrowserContainer2, mxShape);

mxShapeC4WebBrowserContainer2.prototype.cst = {WEB_BROWSER_CONTAINER2_SHAPE : 'mxgraph.c4.webBrowserContainer2'};

mxShapeC4WebBrowserContainer2.prototype.customProperties = [
	{name: 'strokeColor2', dispName: 'Outline color', type: 'color', defVal: '#0E7DAD'}
];

/**
* Function: paintVertexShape
* 
* Paints the vertex shape.
*/
mxShapeC4WebBrowserContainer2.prototype.paintVertexShape = function(c, x, y, w, h)
{
	c.translate(x, y);
	var r = 8;
	var fillColor = mxUtils.getValue(this.state.style, 'fillColor', '#ffffff');
	var strokeColor = mxUtils.getValue(this.state.style, 'strokeColor', '#000000');
	var strokeColor2 = mxUtils.getValue(this.state.style, 'strokeColor2', '#0E7DAD');

	c.setStrokeColor(strokeColor2);
	c.setFillColor(strokeColor);
	
	c.begin();
	c.moveTo(0, r);
	c.arcTo(r, r, 0, 0, 1, r, 0);
	c.lineTo(w - r, 0);
	c.arcTo(r, r, 0, 0, 1, w, r);
	c.lineTo(w, h - r);
	c.arcTo(r, r, 0, 0, 1, w - r, h);
	c.lineTo(r, h);
	c.arcTo(r, r, 0, 0, 1, 0, h - r);
	c.close();
	c.fillAndStroke();

	c.setShadow(false);
	
	var ins = 5;
	var r2 = 3;
	var h2 = 12;
	
	if (w > (ins * 5 + h2 * 3) && h > (2 * h2 + 3 * ins))
	{
		//set fill color to fill color
		c.setFillColor(fillColor);
		
		c.begin();
		c.moveTo(ins, ins + r2);
		c.arcTo(r2, r2, 0, 0, 1, ins + r2, ins);
		c.lineTo(w - 3 * h2 - 4 * ins - r2, ins);
		c.arcTo(r2, r2, 0, 0, 1, w - 3 * h2 - 4 * ins, ins + r2);
		c.lineTo(w - 3 * h2 - 4 * ins, ins + h2 - r2);
		c.arcTo(r2, r2, 0, 0, 1, w - 3 * h2 - 4 * ins - r2, ins + h2);
		c.lineTo(ins + r2, ins + h2);
		c.arcTo(r2, r2, 0, 0, 1, ins, ins + h2 - r2);
		c.close();
	
		c.moveTo(w - 3 * h2 - 3 * ins, ins + r2);
		c.arcTo(r2, r2, 0, 0, 1, w - 3 * h2 - 3 * ins + r2, ins);
		c.lineTo(w - 2 * h2 - 3 * ins - r2, ins);
		c.arcTo(r2, r2, 0, 0, 1, w - 2 * h2 - 3 * ins, ins + r2);
		c.lineTo(w - 2 * h2 - 3 * ins, ins + h2 - r2);
		c.arcTo(r2, r2, 0, 0, 1, w - 2 * h2 - 3 * ins - r2, ins + h2);
		c.lineTo(w - 3 * h2 - 3 * ins + r2, ins + h2);
		c.arcTo(r2, r2, 0, 0, 1, w - 3 * h2 - 3 * ins, ins + h2 - r2);
		c.close();
	
		c.moveTo(w - 2 * h2 - 2 * ins, ins + r2);
		c.arcTo(r2, r2, 0, 0, 1, w - 2 * h2 - 2 * ins + r2, ins);
		c.lineTo(w - h2 - 2 * ins - r2, ins);
		c.arcTo(r2, r2, 0, 0, 1, w - h2 - 2 * ins, ins + r2);
		c.lineTo(w - h2 - 2 * ins, ins + h2 - r2);
		c.arcTo(r2, r2, 0, 0, 1, w - h2 - 2 * ins - r2, ins + h2);
		c.lineTo(w - 2 * h2 - 2 * ins + r2, ins + h2);
		c.arcTo(r2, r2, 0, 0, 1, w - 2 * h2 - 2 * ins, ins + h2 - r2);
		c.close();
	
		c.moveTo(w - h2 - ins, ins + r2);
		c.arcTo(r2, r2, 0, 0, 1, w - h2 - ins + r2, ins);
		c.lineTo(w - ins - r2, ins);
		c.arcTo(r2, r2, 0, 0, 1, w - ins, ins + r2);
		c.lineTo(w - ins, ins + h2 - r2);
		c.arcTo(r2, r2, 0, 0, 1, w - ins - r2, ins + h2);
		c.lineTo(w - h2 - ins + r2, ins + h2);
		c.arcTo(r2, r2, 0, 0, 1, w - h2 - ins, ins + h2 - r2);
		c.close();

		c.moveTo(ins, h2 + 2 * ins + r);
		c.arcTo(r, r, 0, 0, 1, ins + r, h2 + 2 * ins);
		c.lineTo(w - r - ins, h2 + 2 * ins);
		c.arcTo(r, r, 0, 0, 1, w - ins, h2 + 2 * ins + r);
		c.lineTo(w - ins, h - r - ins);
		c.arcTo(r, r, 0, 0, 1, w - r - ins, h - ins);
		c.lineTo(ins + r, h - ins);
		c.arcTo(r, r, 0, 0, 1, ins, h - r - ins);
		c.close();
		c.fill();
		
		c.fill();
	}
};

mxCellRenderer.registerShape(mxShapeC4WebBrowserContainer2.prototype.cst.WEB_BROWSER_CONTAINER2_SHAPE, mxShapeC4WebBrowserContainer2);

//**********************************************************************************************************************************************************
// Mobile Device Container
//**********************************************************************************************************************************************************
/**
* Extends mxShape.
*/
function mxShapeC4MobileDeviceContainer(bounds, fill, stroke, strokewidth)
{
	mxShape.call(this);
	this.bounds = bounds;
	this.fill = fill;
	this.stroke = stroke;
	this.strokewidth = (strokewidth != null) ? strokewidth : 1;
};

/**
* Extends mxShape.
*/
mxUtils.extend(mxShapeC4MobileDeviceContainer, mxShape);

mxShapeC4MobileDeviceContainer.prototype.cst = {MOBILE_DEVICE_CONTAINER_SHAPE : 'mxgraph.c4.mobileDeviceContainer'};

mxShapeC4MobileDeviceContainer.prototype.customProperties = [
	{name: 'strokeColor2', dispName: 'Outline color', type: 'color', defVal: '#0E7DAD'}
];

/**
* Bezel sizes: short sides and long sides (speaker and button side).
*/
mxShapeC4MobileDeviceContainer.prototype.bezel = 8;
mxShapeC4MobileDeviceContainer.prototype.bezel2 = 24;

/**
* Function: paintVertexShape
*
* Paints the vertex shape. The speaker and button are placed on the short
* sides, so the device is portrait if h > w and landscape otherwise.
*/
mxShapeC4MobileDeviceContainer.prototype.paintVertexShape = function(c, x, y, w, h)
{
	c.translate(x, y);
	var r = 12;
	var fillColor = mxUtils.getValue(this.state.style, 'fillColor', '#ffffff');
	var strokeColor = mxUtils.getValue(this.state.style, 'strokeColor', '#000000');
	var strokeColor2 = mxUtils.getValue(this.state.style, 'strokeColor2', '#0E7DAD');

	c.setStrokeColor(strokeColor2);
	c.setFillColor(strokeColor);
	c.roundrect(0, 0, w, h, r, r);
	c.fillAndStroke();

	c.setShadow(false);

	var b = this.bezel;
	var b2 = this.bezel2;
	var portrait = h > w;
	var bx = (portrait) ? b : b2;
	var by = (portrait) ? b2 : b;

	if (w > 2 * bx + 2 * r && h > 2 * by + 2 * r)
	{
		c.setFillColor(fillColor);

		// Screen
		c.roundrect(bx, by, w - 2 * bx, h - 2 * by, 4, 4);
		c.fill();

		// Speaker and button
		var sl = 24;
		var sw = 4;
		var d = 10;

		if (portrait)
		{
			c.roundrect((w - sl) / 2, (b2 - sw) / 2, sl, sw, sw / 2, sw / 2);
			c.fill();
			c.ellipse((w - d) / 2, h - (b2 + d) / 2, d, d);
			c.fill();
		}
		else
		{
			c.roundrect((b2 - sw) / 2, (h - sl) / 2, sw, sl, sw / 2, sw / 2);
			c.fill();
			c.ellipse(w - (b2 + d) / 2, (h - d) / 2, d, d);
			c.fill();
		}
	}
};

mxShapeC4MobileDeviceContainer.prototype.getLabelMargins = function(rect)
{
	if (mxUtils.getValue(this.style, 'boundedLbl', false))
	{
		var b = this.bezel * this.scale;
		var b2 = this.bezel2 * this.scale;

		return (rect.height > rect.width) ? new mxRectangle(b, b2, b, b2) :
			new mxRectangle(b2, b, b2, b);
	}

	return null;
};

mxCellRenderer.registerShape(mxShapeC4MobileDeviceContainer.prototype.cst.MOBILE_DEVICE_CONTAINER_SHAPE, mxShapeC4MobileDeviceContainer);

//**********************************************************************************************************************************************************
// Desktop App Container
//**********************************************************************************************************************************************************
/**
* Extends mxShape.
*/
function mxShapeC4DesktopAppContainer(bounds, fill, stroke, strokewidth)
{
	mxShape.call(this);
	this.bounds = bounds;
	this.fill = fill;
	this.stroke = stroke;
	this.strokewidth = (strokewidth != null) ? strokewidth : 1;
};

/**
* Extends mxShape.
*/
mxUtils.extend(mxShapeC4DesktopAppContainer, mxShape);

mxShapeC4DesktopAppContainer.prototype.cst = {DESKTOP_APP_CONTAINER_SHAPE : 'mxgraph.c4.desktopAppContainer'};

mxShapeC4DesktopAppContainer.prototype.customProperties = [
	{name: 'strokeColor2', dispName: 'Outline color', type: 'color', defVal: '#0E7DAD'}
];

/**
* Inset of the window and height of its title bar.
*/
mxShapeC4DesktopAppContainer.prototype.inset = 5;
mxShapeC4DesktopAppContainer.prototype.titleHeight = 12;

/**
* Function: paintVertexShape
*
* Paints a window: a frame with a title bar with three buttons on the left
* and the content area below it.
*/
mxShapeC4DesktopAppContainer.prototype.paintVertexShape = function(c, x, y, w, h)
{
	c.translate(x, y);
	var r = 8;
	var fillColor = mxUtils.getValue(this.state.style, 'fillColor', '#ffffff');
	var strokeColor = mxUtils.getValue(this.state.style, 'strokeColor', '#000000');
	var strokeColor2 = mxUtils.getValue(this.state.style, 'strokeColor2', '#0E7DAD');

	c.setStrokeColor(strokeColor2);
	c.setFillColor(strokeColor);
	c.roundrect(0, 0, w, h, Math.min(r, w / 2, h / 2), Math.min(r, w / 2, h / 2));
	c.fillAndStroke();

	c.setShadow(false);

	var ins = this.inset;
	var th = this.titleHeight;
	var d = 8;

	if (w > 2 * ins + 3 * d + 2 * ins + 2 * r && h > th + 3 * ins + 2 * r)
	{
		c.setFillColor(fillColor);

		// Buttons of the title bar
		for (var i = 0; i < 3; i++)
		{
			c.ellipse(ins + i * (d + ins), ins + (th - d) / 2, d, d);
			c.fill();
		}

		// Content area
		c.roundrect(ins, th + 2 * ins, w - 2 * ins, h - th - 3 * ins, r, r);
		c.fill();
	}
};

mxShapeC4DesktopAppContainer.prototype.getLabelMargins = function(rect)
{
	if (mxUtils.getValue(this.style, 'boundedLbl', false))
	{
		var ins = this.inset * this.scale;

		return new mxRectangle(ins, ins + Math.min(rect.height,
			(this.titleHeight + this.inset) * this.scale), ins, ins);
	}

	return null;
};

mxCellRenderer.registerShape(mxShapeC4DesktopAppContainer.prototype.cst.DESKTOP_APP_CONTAINER_SHAPE, mxShapeC4DesktopAppContainer);

//**********************************************************************************************************************************************************
// Console App Container
//**********************************************************************************************************************************************************
/**
* Extends mxShape.
*/
function mxShapeC4ConsoleAppContainer(bounds, fill, stroke, strokewidth)
{
	mxShape.call(this);
	this.bounds = bounds;
	this.fill = fill;
	this.stroke = stroke;
	this.strokewidth = (strokewidth != null) ? strokewidth : 1;
};

/**
* Extends mxShape.
*/
mxUtils.extend(mxShapeC4ConsoleAppContainer, mxShape);

mxShapeC4ConsoleAppContainer.prototype.cst = {CONSOLE_APP_CONTAINER_SHAPE : 'mxgraph.c4.consoleAppContainer'};

mxShapeC4ConsoleAppContainer.prototype.customProperties = [
	{name: 'strokeColor2', dispName: 'Prompt color', type: 'color', defVal: '#ffffff'}
];

/**
* Size of the prompt in the top, left corner.
*/
mxShapeC4ConsoleAppContainer.prototype.promptSize = 14;

/**
* Function: paintVertexShape
*
* Paints a terminal: a rounded box with a prompt (>_) in the top, left
* corner.
*/
mxShapeC4ConsoleAppContainer.prototype.paintVertexShape = function(c, x, y, w, h)
{
	c.translate(x, y);
	var r = 12;
	var strokeColor2 = mxUtils.getValue(this.state.style, 'strokeColor2', '#ffffff');
	var ps = this.promptSize;
	var ins = 8;

	c.roundrect(0, 0, w, h, Math.min(r, w / 2, h / 2), Math.min(r, w / 2, h / 2));
	c.fillAndStroke();

	c.setShadow(false);

	if (w > 2 * ins + 2 * ps && h > 2 * ins + ps)
	{
		c.setStrokeColor(strokeColor2);
		c.setStrokeWidth(2);
		c.begin();
		c.moveTo(ins, ins);
		c.lineTo(ins + ps * 0.4, ins + ps * 0.35);
		c.lineTo(ins, ins + ps * 0.7);
		c.moveTo(ins + ps * 0.55, ins + ps);
		c.lineTo(ins + ps * 1.2, ins + ps);
		c.stroke();
	}
};

mxShapeC4ConsoleAppContainer.prototype.getLabelMargins = function(rect)
{
	if (mxUtils.getValue(this.style, 'boundedLbl', false))
	{
		return new mxRectangle(0, Math.min(rect.height, (this.promptSize + 8) * this.scale), 0, 0);
	}

	return null;
};

mxCellRenderer.registerShape(mxShapeC4ConsoleAppContainer.prototype.cst.CONSOLE_APP_CONTAINER_SHAPE, mxShapeC4ConsoleAppContainer);

//**********************************************************************************************************************************************************
// Blob Store Container
//**********************************************************************************************************************************************************
/**
* Extends mxShape.
*/
function mxShapeC4BlobStoreContainer(bounds, fill, stroke, strokewidth)
{
	mxShape.call(this);
	this.bounds = bounds;
	this.fill = fill;
	this.stroke = stroke;
	this.strokewidth = (strokewidth != null) ? strokewidth : 1;
};

/**
* Extends mxShape.
*/
mxUtils.extend(mxShapeC4BlobStoreContainer, mxShape);

mxShapeC4BlobStoreContainer.prototype.cst = {BLOB_STORE_CONTAINER_SHAPE : 'mxgraph.c4.blobStoreContainer'};

mxShapeC4BlobStoreContainer.prototype.customProperties = [
	{name: 'size', dispName: 'Rim height', type: 'float', min: 0, defVal: 10},
	{name: 'taper', dispName: 'Taper', type: 'float', min: 0, max: 0.4, defVal: 0.1}
];

/**
* Returns the half height of the rim and the inset of each side at the
* bottom, limited to the size of the shape.
*/
mxShapeC4BlobStoreContainer.prototype.getSizes = function(w, h)
{
	var s = parseFloat(mxUtils.getValue(this.style, 'size', 10));
	var t = parseFloat(mxUtils.getValue(this.style, 'taper', 0.1));
	s = (isFinite(s)) ? Math.max(0, Math.min(s, h / 4)) : 0;
	t = (isFinite(t)) ? Math.max(0, Math.min(t, 0.4)) * w : 0;

	return {s: s, t: t};
};

/**
* Function: paintVertexShape
*
* Paints a bucket: an open rim on top and sides that taper towards the
* rounded bottom.
*/
mxShapeC4BlobStoreContainer.prototype.paintVertexShape = function(c, x, y, w, h)
{
	c.translate(x, y);
	var sizes = this.getSizes(w, h);
	var s = sizes.s;
	var t = sizes.t;

	c.begin();
	c.moveTo(0, s);
	c.lineTo(t, h - s);
	c.arcTo(w / 2 - t, s, 0, 0, 0, w - t, h - s);
	c.lineTo(w, s);
	c.arcTo(w / 2, s, 0, 0, 0, 0, s);
	c.close();
	c.fillAndStroke();

	c.setShadow(false);

	// Front of the rim
	c.begin();
	c.moveTo(0, s);
	c.arcTo(w / 2, s, 0, 0, 0, w, s);
	c.stroke();
};

mxShapeC4BlobStoreContainer.prototype.getLabelMargins = function(rect)
{
	if (mxUtils.getValue(this.style, 'boundedLbl', false))
	{
		var sizes = this.getSizes(rect.width / this.scale, rect.height / this.scale);
		var s = sizes.s * this.scale;
		var t = sizes.t * this.scale;

		return new mxRectangle(t, 2 * s, t, s);
	}

	return null;
};

mxCellRenderer.registerShape(mxShapeC4BlobStoreContainer.prototype.cst.BLOB_STORE_CONTAINER_SHAPE, mxShapeC4BlobStoreContainer);

