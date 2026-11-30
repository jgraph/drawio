/**
 * Copyright (c) 2006-2015, JGraph Holdings Ltd
 * Copyright (c) 2006-2015, draw.io AG
 */
/**
 * Class: mxSwimlane
 *
 * Extends <mxShape> to implement a swimlane shape. This shape is registered
 * under <mxConstants.SHAPE_SWIMLANE> in <mxCellRenderer>. Use the
 * <mxConstants.STYLE_STYLE_STARTSIZE> to define the size of the title
 * region, <mxConstants.STYLE_SWIMLANE_FILLCOLOR> for the content area fill,
 * <mxConstants.STYLE_SEPARATORCOLOR> to draw an additional vertical separator
 * and <mxConstants.STYLE_SWIMLANE_LINE> to hide the line between the title
 * region and the content area. The <mxConstants.STYLE_HORIZONTAL> affects
 * the orientation of this shape, not only its label.
 * 
 * Constructor: mxSwimlane
 *
 * Constructs a new swimlane shape.
 * 
 * Parameters:
 * 
 * bounds - <mxRectangle> that defines the bounds. This is stored in
 * <mxShape.bounds>.
 * fill - String that defines the fill color. This is stored in <fill>.
 * stroke - String that defines the stroke color. This is stored in <stroke>.
 * strokewidth - Optional integer that defines the stroke width. Default is
 * 1. This is stored in <strokewidth>.
 */
function mxSwimlane(bounds, fill, stroke, strokewidth)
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
mxUtils.extend(mxSwimlane, mxShape);

/**
 * Variable: imageSize
 *
 * Default imagewidth and imageheight if an image but no imagewidth
 * and imageheight are defined in the style. Value is 16.
 */
mxSwimlane.prototype.imageSize = 16;

/**
 * Variable: fixedHeaderDefault
 *
 * Default value for the fixedHeader style. If true, the swimlane header is
 * always rendered even when startSize is 0. Subclasses may set this to false
 * so that startSize of 0 falls back to non-swimlane rendering. Default is true.
 */
mxSwimlane.prototype.fixedHeaderDefault = true;

/**
 * Variable: minArcTitleSize
 *
 * Smallest title size in px that relative arc sizes are measured on with
 * <isSwimlaneCorners> (see <getSwimlaneCornerSize>), so that the rounded
 * corners of a smaller title bar, or of none, keep the arc of a title bar of
 * this size. Default is 20.
 */
mxSwimlane.prototype.minArcTitleSize = 20;

/**
 * Function: apply
 * 
 * Extends mxShape to update the swimlane styles.
 *
 * Parameters:
 *
 * state - <mxCellState> of the corresponding cell.
 */
 mxSwimlane.prototype.apply = function(state)
{
	var old = this.spacing;
	mxShape.prototype.apply.apply(this, arguments);
	
	if (this.style != null)
	{
		this.laneFill = mxUtils.getValue(this.style,
			mxConstants.STYLE_SWIMLANE_FILLCOLOR,
			mxConstants.NONE);
	}
};

/**
 * Function: isRoundable
 * 
 * Adds roundable support.
 */
mxSwimlane.prototype.isRoundable = function()
{
	return true;
};

/**
 * Function: isGlassable
 *
 * Adds glass support for the title area.
 */
mxSwimlane.prototype.isGlassable = function()
{
	return true;
};

/**
 * Function: getTitleSize
 * 
 * Returns the title size.
 */
mxSwimlane.prototype.getTitleSize = function()
{
	return Math.max(0, mxUtils.getValue(this.style,
		mxConstants.STYLE_STARTSIZE,
		mxConstants.DEFAULT_STARTSIZE));
};

/**
 * Function: getFooterSize
 *
 * Returns the size of the footer, the filled and bordered region painted at the
 * end of the swimlane opposite the title. Default is 0 (no footer).
 */
mxSwimlane.prototype.getFooterSize = function()
{
	return Math.max(0, mxUtils.getValue(this.style,
		mxConstants.STYLE_FOOTER_SIZE, 0));
};

/**
 * Function: getLabelBounds
 * 
 * Returns the bounding box for the label.
 */
mxSwimlane.prototype.getLabelBounds = function(rect)
{
	var start = this.getTitleSize();
	var fixedHeader = mxUtils.getValue(this.style,
		mxConstants.STYLE_FIXED_HEADER, this.fixedHeaderDefault);

	if (start == 0 && !fixedHeader)
	{
		return mxShape.prototype.getLabelBounds.apply(this, arguments);
	}

	var flipH = mxUtils.getValue(this.style, mxConstants.STYLE_FLIPH, 0) == 1;
	var flipV = mxUtils.getValue(this.style, mxConstants.STYLE_FLIPV, 0) == 1;
	var bounds = new mxRectangle(rect.x, rect.y, rect.width, rect.height);
	var horizontal = this.isHorizontal();

	// East is default
	var shapeVertical = (this.direction == mxConstants.DIRECTION_NORTH ||
			this.direction == mxConstants.DIRECTION_SOUTH);
	var realHorizontal = horizontal == !shapeVertical;
	var realFlipH = !realHorizontal && flipH !=
		(this.direction == mxConstants.DIRECTION_SOUTH ||
		this.direction == mxConstants.DIRECTION_WEST);
	var realFlipV = realHorizontal && flipV !=
		(this.direction == mxConstants.DIRECTION_SOUTH ||
		this.direction == mxConstants.DIRECTION_WEST);

	// Shape is horizontal
	if (!shapeVertical)
	{
		var tmp = Math.min(bounds.height, start * this.scale);

		if (realFlipH || realFlipV)
		{
			bounds.y += bounds.height - tmp;
		}

		bounds.height = tmp;
	}
	else
	{
		var tmp = Math.min(bounds.width, start * this.scale);
		
		if (realFlipH || realFlipV)
		{
			bounds.x += bounds.width - tmp;	
		}

		bounds.width = tmp;
	}
	
	return bounds;
};

/**
 * Function: getGradientBounds
 * 
 * Returns the bounding box for the gradient box for this shape.
 */
mxSwimlane.prototype.getGradientBounds = function(c, x, y, w, h)
{
	var start = this.getTitleSize();
	
	if (this.isHorizontal())
	{
		return new mxRectangle(x, y, w, Math.min(start, h));
	}
	else
	{
		return new mxRectangle(x, y, Math.min(start, w), h);
	}
};

/**
 * Function: getSwimlaneArcSize
 * 
 * Returns the arcsize for the swimlane.
 */
mxSwimlane.prototype.getSwimlaneArcSize = function(w, h, start)
{
	if (mxUtils.getValue(this.style, mxConstants.STYLE_ABSOLUTE_ARCSIZE, 0) == '1')
	{
		return Math.min(w / 2, Math.min(h / 2, mxUtils.getValue(this.style,
			mxConstants.STYLE_ARCSIZE, mxConstants.LINE_ARCSIZE) / 2));
	}
	else
	{
		var f = mxUtils.getValue(this.style, mxConstants.STYLE_ARCSIZE,
			mxConstants.RECTANGLE_ROUNDING_FACTOR * 100) / 100;

		return start * f * 3; 
	}
};

/**
 * Function: isSwimlaneCorners
 *
 * Returns true if the rounded corners keep their radius for every title size
 * (<mxConstants.STYLE_SWIMLANE_CORNERS> is 1, see <getSwimlaneCornerSize>).
 * Default is false, so swimlanes without the style paint as before.
 */
mxSwimlane.prototype.isSwimlaneCorners = function()
{
	return mxUtils.getValue(this.style, mxConstants.STYLE_SWIMLANE_CORNERS, '0') == '1';
};

/**
 * Function: getSwimlaneCornerSize
 *
 * Returns the radius of the rounded corners for the given size and title
 * size. Without <isSwimlaneCorners>, this is the arc of the title size
 * within the title and the body, as before. With it, the title does not
 * limit the radius: where the radius is larger, the corners cross the
 * divider (see <paintRoundedSwimlane>). Relative arc sizes are then measured
 * on the title size, but on at least <minArcTitleSize> or a third of the
 * shorter side, whichever is smaller (the arc of a rounded rectangle of that
 * size), so that small title bars and none keep their corners, and the
 * radius is at most half the size along the title axis and the size of the
 * body. This returns the radius of before wherever the title did not limit
 * it (absolute arc sizes up to twice the title size, relative ones up to
 * 33.3) and, for relative arc sizes, the title is at least <minArcTitleSize>
 * (or a third of the shorter side). Elsewhere the radius is larger where the
 * body allows it, eg. 34.5 instead of 23 for startSize=23 and arcSize=50, or
 * 9 instead of 4.5 for startSize=10 and the default arcSize.
 */
mxSwimlane.prototype.getSwimlaneCornerSize = function(w, h, start)
{
	var size = (this.isHorizontal()) ? h : w;

	if (!this.isSwimlaneCorners())
	{
		return Math.min(size - start, Math.min(start,
			this.getSwimlaneArcSize(w, h, start)));
	}

	var base = start;

	if (mxUtils.getValue(this.style, mxConstants.STYLE_ABSOLUTE_ARCSIZE, 0) != '1')
	{
		base = Math.max(start, Math.min(this.minArcTitleSize, Math.min(w, h) / 3));
	}

	return Math.max(0, Math.min(size / 2, size - start,
		this.getSwimlaneArcSize(w, h, base)));
};

/**
 * Function: getCornerInset
 *
 * Returns the distance from the side of the rounded corner with the given
 * radius r along the title axis and rr across it to the point where the
 * corner crosses the line at the given distance d from the outer edge, for
 * d < r. The corner is the quadratic curve of <paintRoundedSwimlane>, which
 * crosses the line at t = 1 - sqrt(d / r) with the inset rr * t * t.
 */
mxSwimlane.prototype.getCornerInset = function(d, r, rr)
{
	var t = 1 - Math.sqrt(Math.max(0, d) / r);

	return rr * t * t;
};

/**
 * Function: isHorizontal
 *
 * Paints the swimlane vertex shape.
 */
mxSwimlane.prototype.isHorizontal = function()
{
	return mxUtils.getValue(this.style, mxConstants.STYLE_HORIZONTAL, 1) == 1;
};

/**
 * Function: paintVertexShape
 *
 * Paints the swimlane vertex shape.
 */
mxSwimlane.prototype.paintVertexShape = function(c, x, y, w, h)
{
	if (!this.outline)
	{
		var start = this.getTitleSize();
		var fixedHeader = mxUtils.getValue(this.style,
			mxConstants.STYLE_FIXED_HEADER, this.fixedHeaderDefault);

		if (start == 0 && !fixedHeader)
		{
			return;
		}

		var r = 0;
		
		if (this.isHorizontal())
		{
			start = Math.min(start, h);
		}
		else
		{
			start = Math.min(start, w);
		}
		
		c.translate(x, y);
		
		if (!this.isRounded)
		{
			this.paintSwimlane(c, x, y, w, h, start);
		}
		else
		{
			r = this.getSwimlaneCornerSize(w, h, start);
			this.paintRoundedSwimlane(c, x, y, w, h, start, r);
		}

		this.paintFooter(c, x, y, w, h, start, r);

		var sep = mxUtils.getValue(this.style, mxConstants.STYLE_SEPARATORCOLOR, mxConstants.NONE);
		this.paintSeparator(c, x, y, w, h, start, sep, r);

		if (this.image != null)
		{
			var bounds = this.getImageBounds(x, y, w, h);
			var clipPath = mxUtils.getValue(this.style, mxConstants.STYLE_CLIP_PATH, null);
			c.image(bounds.x - x, bounds.y - y, bounds.width, bounds.height,
					this.image, false, false, false, clipPath);
		}
		
		if (this.glass)
		{
			// Corners that cross the divider (see paintRoundedSwimlane) or are
			// larger than the arc of the title (relative arcs of small titles,
			// see getSwimlaneCornerSize) need a glass that follows them within
			// the title, others keep the glass of before
			var glass = (start < r || r > this.getSwimlaneArcSize(w, h, start)) ?
				this.paintSplitGlassEffect : null;
			c.setShadow(false);

			if (this.isHorizontal())
			{
				(glass || this.paintGlassEffect).call(this, c, 0, 0, w, start, r);
			}
			else
			{
				this.paintTitleGlassEffect(c, 0, 0, start, h, r,
					mxConstants.DIRECTION_WEST, glass);
			}
		}
	}
};

/**
 * Function: paintSplitGlassEffect
 *
 * Paints the glass effect for a title at the top of the given bounds with
 * rounded corners whose radius arc may be larger than its lower end at 0.4
 * of the height (see <paintRoundedSwimlane>). The glass follows the corners
 * down to that end, with the same outset of half the stroke width and the
 * same corners as <paintGlassEffect>, which paints the glass where the
 * corners end above it and traces the corners back up otherwise, outside
 * the outline.
 */
mxSwimlane.prototype.paintSplitGlassEffect = function(c, x, y, w, h, arc)
{
	var sw = Math.ceil(this.strokewidth / 2);
	var g = h * 0.4;
	var a = arc + 2 * sw;

	if (g + sw >= a)
	{
		this.paintGlassEffect(c, x, y, w, h, arc);
	}
	else if (g > 0)
	{
		// Corners of paintGlassEffect, split where they cross y + g
		var rr = Math.min(w / 2 + sw, a);
		var t = 1 - Math.sqrt((g + sw) / a);
		var px = this.getCornerInset(g + sw, a, rr) - sw;

		c.setGradient('#ffffff', '#ffffff', x, y, w, h * 0.6, 'south', 0.9, 0.1);
		c.begin();
		c.moveTo(x + px, y + g);
		c.quadTo(x - sw + rr * t, y - sw, x - sw + rr, y - sw);
		c.lineTo(x + w + sw - rr, y - sw);
		c.quadTo(x + w + sw - rr * t, y - sw, x + w - px, y + g);
		c.quadTo(x + w * 0.5, y + h * 0.7, x + px, y + g);
		c.close();
		c.fill();
	}
};

/**
 * Function: paintTitleGlassEffect
 *
 * Paints the glass effect for the title with the given bounds, where the
 * glass effect starts at the outer side of the title given by side
 * (<mxConstants.DIRECTION_NORTH>, <mxConstants.DIRECTION_EAST>,
 * <mxConstants.DIRECTION_SOUTH> or <mxConstants.DIRECTION_WEST>), as for a
 * rotated horizontal title.
 *
 * The glass effect is painted in a frame along the title (u along the title,
 * v inward from its outer side) and every point is mapped to the given side
 * instead of rotating the canvas, since some canvases (eg. <mxVsdxCanvas2D>)
 * can only rotate the whole shape. The optional paint is the function that
 * paints the glass in that frame with the arguments of <paintGlassEffect>,
 * which is the default.
 */
mxSwimlane.prototype.paintTitleGlassEffect = function(c, x, y, w, h, arc, side, paint)
{
	paint = (paint != null) ? paint : this.paintGlassEffect;

	var turns = (side == mxConstants.DIRECTION_EAST) ? 1 :
		((side == mxConstants.DIRECTION_SOUTH) ? 2 :
		((side == mxConstants.DIRECTION_WEST) ? 3 : 0));

	c.save();

	if (turns == 0)
	{
		paint.call(this, c, x, y, w, h, arc);
	}
	else
	{
		var vertical = turns != 2;
		var tw = (vertical) ? h : w;
		var th = (vertical) ? w : h;
		var dirs = [mxConstants.DIRECTION_NORTH, mxConstants.DIRECTION_EAST,
			mxConstants.DIRECTION_SOUTH, mxConstants.DIRECTION_WEST];

		// Same as rotating (u, v) by 90 degrees times turns around the center
		var mapX = function(u, v)
		{
			return (turns == 1) ? x + w - v : ((turns == 2) ? x + w - u : x + v);
		};

		var mapY = function(u, v)
		{
			return (turns == 1) ? y + u : ((turns == 2) ? y + h - v : y + h - u);
		};

		var mc = {handJiggle: c.handJiggle,
			setGradient: function(color1, color2, gx, gy, gw, gh, direction, alpha1, alpha2)
			{
				var x1 = mapX(gx, gy);
				var y1 = mapY(gx, gy);
				var x2 = mapX(gx + gw, gy + gh);
				var y2 = mapY(gx + gw, gy + gh);
				var index = mxUtils.indexOf(dirs, (direction != null) ?
					direction : mxConstants.DIRECTION_SOUTH);

				c.setGradient(color1, color2, Math.min(x1, x2), Math.min(y1, y2),
					Math.abs(x2 - x1), Math.abs(y2 - y1), (index >= 0) ?
					dirs[(index + turns) % 4] : direction, alpha1, alpha2);
			},
			begin: function()
			{
				c.begin();
			},
			moveTo: function(u, v)
			{
				c.moveTo(mapX(u, v), mapY(u, v));
			},
			lineTo: function(u, v)
			{
				c.lineTo(mapX(u, v), mapY(u, v));
			},
			quadTo: function(u1, v1, u2, v2)
			{
				c.quadTo(mapX(u1, v1), mapY(u1, v1), mapX(u2, v2), mapY(u2, v2));
			},
			curveTo: function(u1, v1, u2, v2, u3, v3)
			{
				c.curveTo(mapX(u1, v1), mapY(u1, v1), mapX(u2, v2),
					mapY(u2, v2), mapX(u3, v3), mapY(u3, v3));
			},
			close: function()
			{
				c.close();
			},
			fill: function()
			{
				c.fill();
			}
		};

		paint.call(this, mc, 0, 0, tw, th, arc);
	}

	c.restore();
};

/**
 * Function: configurePointerEvents
 *
 * Paints the swimlane vertex shape.
 */
mxSwimlane.prototype.configurePointerEvents = function(c)
{
	var events = true;
	var head = true;
	var body = true;
	
	if (this.style != null)
	{
		events = mxUtils.getValue(this.style, mxConstants.STYLE_POINTER_EVENTS, '1') == '1';
		head = mxUtils.getValue(this.style, mxConstants.STYLE_SWIMLANE_HEAD, 1) == 1;
		body = mxUtils.getValue(this.style, mxConstants.STYLE_SWIMLANE_BODY, 1) == 1;
	}
	if (events || head || body)
	{
		mxShape.prototype.configurePointerEvents.apply(this, arguments);
	}
};

/**
 * Function: paintSwimlane
 *
 * Paints the swimlane vertex shape.
 */
mxSwimlane.prototype.paintSwimlane = function(c, x, y, w, h, start)
{
	var fill = this.laneFill;
	var events = true;
	var line = true;
	var head = true;
	var body = true;
	
	if (this.style != null)
	{
		events = mxUtils.getValue(this.style, mxConstants.STYLE_POINTER_EVENTS, '1') == '1';
		line = mxUtils.getValue(this.style, mxConstants.STYLE_SWIMLANE_LINE, 1) == 1;
		head = mxUtils.getValue(this.style, mxConstants.STYLE_SWIMLANE_HEAD, 1) == 1;
		body = mxUtils.getValue(this.style, mxConstants.STYLE_SWIMLANE_BODY, 1) == 1;
	}

	if (this.isHorizontal())
	{
		c.begin();
		c.moveTo(0, start);
		c.lineTo(0, 0);
		c.lineTo(w, 0);
		c.lineTo(w, start);

		if (head)
		{
			c.fillAndStroke();
		}
		else
		{
			c.fill();
		}

		if (start < h)
		{
			if (fill == mxConstants.NONE || !events)
			{
				c.pointerEvents = false;
			}
			
			if (fill != mxConstants.NONE)
			{
				c.setFillColor(fill);
			}
			
			c.begin();
			c.moveTo(0, start);
			c.lineTo(0, h);
			c.lineTo(w, h);
			c.lineTo(w, start);

			if (body)
			{
				if (fill == mxConstants.NONE)
				{
					c.stroke();
				}
				else if (body)
				{
					c.fillAndStroke();
				}
			}
			else if (fill != mxConstants.NONE)
			{
				c.fill();
			}
		}
	}
	else
	{
		c.begin();
		c.moveTo(start, 0);
		c.lineTo(0, 0);
		c.lineTo(0, h);
		c.lineTo(start, h);

		if (head)
		{
			c.fillAndStroke();
		}
		else
		{
			c.fill();
		}

		if (start < w)
		{
			if (fill == mxConstants.NONE || !events)
			{
				c.pointerEvents = false;
			}
			
			if (fill != mxConstants.NONE)
			{
				c.setFillColor(fill);
			}
			
			c.begin();
			c.moveTo(start, 0);
			c.lineTo(w, 0);
			c.lineTo(w, h);
			c.lineTo(start, h);
			
			if (body)
			{
				if (fill == mxConstants.NONE)
				{
					c.stroke();
				}
				else if (body)
				{
					c.fillAndStroke();
				}
			}
			else if (fill != mxConstants.NONE)
			{
				c.fill();
			}
		}
	}
	
	if (line)
	{
		this.paintDivider(c, x, y, w, h, start, fill == mxConstants.NONE);
	}
};

/**
 * Function: paintRoundedSwimlane
 *
 * Paints the swimlane vertex shape with rounded corners of radius r. For a
 * title that is smaller than r, the corners at the title cross the divider:
 * they are split where they cross it, the part on the side of the title goes
 * into the title and the rest into the body, so that the outline is the same
 * rounded rectangle as for a title that is not smaller than r.
 */
mxSwimlane.prototype.paintRoundedSwimlane = function(c, x, y, w, h, start, r)
{
	var fill = this.laneFill;
	var events = true;
	var line = true;
	var head = true;
	var body = true;
	
	if (this.style != null)
	{
		events = mxUtils.getValue(this.style, mxConstants.STYLE_POINTER_EVENTS, '1') == '1';
		line = mxUtils.getValue(this.style, mxConstants.STYLE_SWIMLANE_LINE, 1) == 1;
		head = mxUtils.getValue(this.style, mxConstants.STYLE_SWIMLANE_HEAD, 1) == 1;
		body = mxUtils.getValue(this.style, mxConstants.STYLE_SWIMLANE_BODY, 1) == 1;
	}

	// Corners that cross the divider are split at t (see getCornerInset):
	// the point on the divider is inset by ins across the title axis, the
	// control point of the part in the title by ctl across the title axis
	// and the control point of the part in the body by cb along it. rr is
	// the size of the corners across the title axis.
	var horizontal = this.isHorizontal();
	var rr = Math.min(((horizontal) ? w : h) / 2, r);
	var split = start < r;
	var ins = 0;
	var ctl = 0;
	var cb = 0;

	if (split)
	{
		ins = this.getCornerInset(start, r, rr);
		ctl = rr * (1 - Math.sqrt(start / r));
		cb = Math.sqrt(start * r);
	}

	if (horizontal)
	{
		c.begin();

		if (split)
		{
			c.moveTo(w - ins, start);
			c.quadTo(w - ctl, 0, w - rr, 0);
			c.lineTo(rr, 0);
			c.quadTo(ctl, 0, ins, start);
		}
		else
		{
			c.moveTo(w, start);
			c.lineTo(w, r);
			c.quadTo(w, 0, w - Math.min(w / 2, r), 0);
			c.lineTo(Math.min(w / 2, r), 0);
			c.quadTo(0, 0, 0, r);
			c.lineTo(0, start);
		}

		if (head)
		{
			c.fillAndStroke();
		}
		else
		{
			c.fill();
		}

		if (start < h)
		{
			if (fill == mxConstants.NONE || !events)
			{
				c.pointerEvents = false;
			}
			
			if (fill != mxConstants.NONE)
			{
				c.setFillColor(fill);
			}
			
			c.begin();

			if (split)
			{
				c.moveTo(ins, start);
				c.quadTo(0, cb, 0, r);
			}
			else
			{
				c.moveTo(0, start);
			}

			c.lineTo(0, h - r);
			c.quadTo(0, h, Math.min(w / 2, r), h);
			c.lineTo(w - Math.min(w / 2, r), h);
			c.quadTo(w, h, w, h - r);

			if (split)
			{
				c.lineTo(w, r);
				c.quadTo(w, cb, w - ins, start);
			}
			else
			{
				c.lineTo(w, start);
			}
			
			if (body)
			{
				if (fill == mxConstants.NONE)
				{
					c.stroke();
				}
				else if (body)
				{
					c.fillAndStroke();
				}
			}
			else if (fill != mxConstants.NONE)
			{
				c.fill();
			}
		}
	}
	else
	{
		c.begin();

		if (split)
		{
			c.moveTo(start, ins);
			c.quadTo(0, ctl, 0, rr);
			c.lineTo(0, h - rr);
			c.quadTo(0, h - ctl, start, h - ins);
		}
		else
		{
			c.moveTo(start, 0);
			c.lineTo(r, 0);
			c.quadTo(0, 0, 0, Math.min(h / 2, r));
			c.lineTo(0, h - Math.min(h / 2, r));
			c.quadTo(0, h, r, h);
			c.lineTo(start, h);
		}

		if (head)
		{
			c.fillAndStroke();
		}
		else
		{
			c.fill();
		}

		if (start < w)
		{
			if (fill == mxConstants.NONE || !events)
			{
				c.pointerEvents = false;
			}
			
			if (fill != mxConstants.NONE)
			{
				c.setFillColor(fill);
			}
			
			c.begin();

			if (split)
			{
				c.moveTo(start, h - ins);
				c.quadTo(cb, h, r, h);
			}
			else
			{
				c.moveTo(start, h);
			}

			c.lineTo(w - r, h);
			c.quadTo(w, h, w, h - Math.min(h / 2, r));
			c.lineTo(w, Math.min(h / 2, r));
			c.quadTo(w, 0, w - r, 0);

			if (split)
			{
				c.lineTo(r, 0);
				c.quadTo(cb, 0, start, ins);
			}
			else
			{
				c.lineTo(start, 0);
			}

			if (body)
			{
				if (fill == mxConstants.NONE)
				{
					c.stroke();
				}
				else if (body)
				{
					c.fillAndStroke();
				}
			}
			else if (fill != mxConstants.NONE)
			{
				c.fill();
			}
		}
	}

	if (line)
	{
		this.paintDivider(c, x, y, w, h, start, fill == mxConstants.NONE, r);
	}
};

/**
 * Function: paintFooter
 *
 * Paints the footer, a filled and bordered region at the end of the swimlane
 * opposite the title. The footer follows the rounded corners of the swimlane
 * when rounded (passing r = 0 for the non-rounded case), tracing the lane wall
 * exactly even when the footer is shorter than the arc radius, or reaches
 * into the corners at the title, which cross the divider of a title that is
 * smaller than the radius (see <paintRoundedSwimlane>). Supports both
 * horizontal and vertical orientations.
 */
mxSwimlane.prototype.paintFooter = function(c, x, y, w, h, start, r)
{
	var footer = this.getFooterSize();
	var horizontal = this.isHorizontal();
	var size = (horizontal) ? h : w;

	// Keeps the footer within the body so it never overlaps the title
	footer = Math.min(footer, size - start);

	if (footer <= 0)
	{
		return;
	}

	var fill = this.fill;

	// Reuses the title fill (the body may have switched to the lane fill) and
	// disables the shadow so the inner border does not cast one onto the body
	if (fill != null && fill != mxConstants.NONE)
	{
		c.setFillColor(fill);
	}

	c.setShadow(false);
	c.begin();

	if (horizontal)
	{
		var rr = Math.min(w / 2, r);

		if (h - footer < r)
		{
			// Divider falls inside the corners at the title: trace the lane
			// wall from where they cross y = h - footer around the bottom
			var yf = h - footer;
			var px = this.getCornerInset(yf, r, rr);
			var by = Math.sqrt(yf * r);
			c.moveTo(px, yf);
			c.quadTo(0, by, 0, r);
			c.lineTo(0, h - r);
			c.quadTo(0, h, rr, h);
			c.lineTo(w - rr, h);
			c.quadTo(w, h, w, h - r);
			c.lineTo(w, r);
			c.quadTo(w, by, w - px, yf);
		}
		else if (footer >= r)
		{
			// Divider clears the corners: straight sides plus the full rounding
			c.moveTo(0, h - footer);
			c.lineTo(0, h - r);
			c.quadTo(0, h, rr, h);
			c.lineTo(w - rr, h);
			c.quadTo(w, h, w, h - r);
			c.lineTo(w, h - footer);
		}
		else
		{
			// Divider falls inside the corners: trace the lane wall (radius r)
			// from where its quadratic crosses y = h - footer (split at t)
			var t = 1 - Math.sqrt(footer / r);
			var px = rr * t * t;
			var bx = rr * t;
			c.moveTo(px, h - footer);
			c.quadTo(bx, h, rr, h);
			c.lineTo(w - rr, h);
			c.quadTo(w - bx, h, w - px, h - footer);
		}
	}
	else
	{
		var rr = Math.min(h / 2, r);

		if (w - footer < r)
		{
			var xf = w - footer;
			var py = this.getCornerInset(xf, r, rr);
			var bx = Math.sqrt(xf * r);
			c.moveTo(xf, py);
			c.quadTo(bx, 0, r, 0);
			c.lineTo(w - r, 0);
			c.quadTo(w, 0, w, rr);
			c.lineTo(w, h - rr);
			c.quadTo(w, h, w - r, h);
			c.lineTo(r, h);
			c.quadTo(bx, h, xf, h - py);
		}
		else if (footer >= r)
		{
			c.moveTo(w - footer, 0);
			c.lineTo(w - r, 0);
			c.quadTo(w, 0, w, rr);
			c.lineTo(w, h - rr);
			c.quadTo(w, h, w - r, h);
			c.lineTo(w - footer, h);
		}
		else
		{
			var t = 1 - Math.sqrt(footer / r);
			var py = rr * t * t;
			var by = rr * t;
			c.moveTo(w - footer, py);
			c.quadTo(w, by, w, rr);
			c.lineTo(w, h - rr);
			c.quadTo(w, h - by, w - footer, h - py);
		}
	}

	c.close();

	if (fill != null && fill != mxConstants.NONE)
	{
		c.fillAndStroke();
	}
	else
	{
		c.stroke();
	}
};

/**
 * Function: paintDivider
 *
 * Paints the divider between swimlane title and content area. The optional
 * radius r of rounded corners ends the divider on the corners that cross it
 * (see <paintRoundedSwimlane>).
 */
mxSwimlane.prototype.paintDivider = function(c, x, y, w, h, start, shadow, r)
{
	if (start != 0)
	{
		var horizontal = this.isHorizontal();
		var ins = (r != null && start < r) ? this.getCornerInset(start, r,
			Math.min(((horizontal) ? w : h) / 2, r)) : 0;

		if (!shadow)
		{
			c.setShadow(false);
		}

		c.begin();
		
		if (horizontal)
		{
			c.moveTo(ins, start);
			c.lineTo(w - ins, start);
		}
		else
		{
			c.moveTo(start, ins);
			c.lineTo(start, h - ins);
		}

		c.stroke();
	}
};

/**
 * Function: paintSeparator
 *
 * Paints the vertical or horizontal separator line between swimlanes. The
 * optional radius r of rounded corners starts the line at the end of the
 * divider on the corner that crosses it and follows that corner (see
 * <paintRoundedSwimlane>).
 */
mxSwimlane.prototype.paintSeparator = function(c, x, y, w, h, start, color, r)
{
	if (color != mxConstants.NONE)
	{
		var horizontal = this.isHorizontal();
		var split = r != null && start < r;
		var rr = (split) ? Math.min(((horizontal) ? w : h) / 2, r) : 0;
		var ins = (split) ? this.getCornerInset(start, r, rr) : 0;
		var cb = (split) ? Math.sqrt(start * r) : 0;

		c.setStrokeColor(color);
		c.setDashed(true);
		c.begin();
		
		if (horizontal)
		{
			if (split)
			{
				c.moveTo(w - ins, start);
				c.quadTo(w, cb, w, r);
			}
			else
			{
				c.moveTo(w, start);
			}

			c.lineTo(w, h);
		}
		else
		{
			if (split)
			{
				c.moveTo(start, ins);
				c.quadTo(cb, 0, r, 0);
			}
			else
			{
				c.moveTo(start, 0);
			}

			c.lineTo(w, 0);
		}
		
		c.stroke();
		c.setDashed(false);
	}
};

/**
 * Function: getImageBounds
 *
 * Paints the swimlane vertex shape.
 */
mxSwimlane.prototype.getImageBounds = function(x, y, w, h)
{
	if (this.isHorizontal())
	{
		return new mxRectangle(x + w - this.imageSize, y, this.imageSize, this.imageSize);
	}
	else
	{
		return new mxRectangle(x, y, this.imageSize, this.imageSize);
	}
};
