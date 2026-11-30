/**
 * Copyright (c) 2006-2015, JGraph Holdings Ltd
 */

/**
 * Registers shapes.
 */
(function()
{
	// Adds support for conditional label bounds in stencils. A stencil may
	// contain labelBounds nodes with an if attribute that contains the name
	// of a style key and x, y, w and h attributes in stencil coordinates,
	// eg. <labelBounds if="boundedLbl" x="0" y="10" w="78" h="47"/>. The
	// first node whose style key is 1 in the current cell style defines
	// the label bounds for the shape. Direction and flip styles are
	// handled in mxShape.getLabelBounds via mxUtils.getDirectedBounds.
	var shapeGetLabelMargins = mxShape.prototype.getLabelMargins;
	mxShape.prototype.getLabelMargins = function(rect)
	{
		if (this.stencil != null && this.stencil.desc != null &&
			this.style != null)
		{
			if (this.stencil.labelBounds == null)
			{
				var nodes = this.stencil.desc.getElementsByTagName('labelBounds');
				var temp = [];

				for (var i = 0; i < nodes.length; i++)
				{
					temp.push({condition: nodes[i].getAttribute('if'),
						x: Number(nodes[i].getAttribute('x') || 0),
						y: Number(nodes[i].getAttribute('y') || 0),
						w: Number(nodes[i].getAttribute('w') || this.stencil.w0),
						h: Number(nodes[i].getAttribute('h') || this.stencil.h0)});
				}

				this.stencil.labelBounds = temp;
			}

			for (var i = 0; i < this.stencil.labelBounds.length; i++)
			{
				var lb = this.stencil.labelBounds[i];

				if (lb.condition == null ||
					mxUtils.getValue(this.style, lb.condition, '0') == '1')
				{
					var aspect = this.stencil.computeAspect(this.style,
						rect.x, rect.y, rect.width, rect.height);
					var x0 = aspect.x - rect.x + lb.x * aspect.width;
					var y0 = aspect.y - rect.y + lb.y * aspect.height;

					return new mxRectangle(x0, y0,
						rect.width - x0 - lb.w * aspect.width,
						rect.height - y0 - lb.h * aspect.height);
				}
			}
		}

		return shapeGetLabelMargins.apply(this, arguments);
	};

	function TableLineShape(line, stroke, strokewidth)
	{
		mxShape.call(this);
		this.line = line;
		this.stroke = stroke;
		this.strokewidth = (strokewidth != null) ? strokewidth : 1;
		this.updateBoundsFromLine();
	};

	/**
	 * Extends mxShape.
	 */
	mxUtils.extend(TableLineShape, mxShape);

	/**
	 * Function: paintVertexShape
	 * 
	 * Redirects to redrawPath for subclasses to work.
	 */
	TableLineShape.prototype.updateBoundsFromLine = function()
	{
		var box = null;

		if (this.line != null)
		{
			for (var i = 0; i < this.line.length; i++)
			{
				var curr = this.line[i];

				if (curr != null)
				{
					var temp = new mxRectangle(curr.x, curr.y,
						this.strokewidth, this.strokewidth);

					if (box == null)
					{
						box = temp;
					}
					else
					{
						box.add(temp);
					}
				}
			}
		}

		this.bounds = (box != null) ? box : new mxRectangle();
	};

	/**
	 * Function: paintVertexShape
	 * 
	 * Redirects to redrawPath for subclasses to work.
	 */
	TableLineShape.prototype.paintVertexShape = function(c, x, y, w, h)
	{
		this.paintTableLine(c, this.line, 0, 0);
	};

	/**
	 * Function: paintTableLine
	 * 
	 * Redirects to redrawPath for subclasses to work.
	 */
	TableLineShape.prototype.paintTableLine = function(c, line, dx, dy)
	{
		if (line != null)
		{
			var last = null;
			c.begin();

			for (var i = 0; i < line.length; i++)
			{
				var curr = line[i];

				if (curr != null)
				{
					if (last == null)
					{
						c.moveTo(curr.x + dx, curr.y + dy);
					}
					else if (last != null)
					{
						c.lineTo(curr.x + dx, curr.y + dy);
					}
				}

				last = curr;
			}

			c.end();
			c.stroke();
		}
	};

	/**
	 * Function: intersectsRectangle
	 * 
	 * Returns true if the shape intersects the given rectangle.
	 */
	TableLineShape.prototype.intersectsRectangle = function(rect)
	{
		var result = false;

		if (mxShape.prototype.intersectsRectangle.apply(this, arguments))
		{
			if (this.line != null)
			{
				var last = null;
	
				for (var i = 0; i < this.line.length && !result; i++)
				{
					var curr = this.line[i];
	
					if (curr != null && last != null)
					{
						result = mxUtils.rectangleIntersectsSegment(rect, last, curr);
					}
	
					last = curr;
				}
			}
		}

		return result;
	};

	mxCellRenderer.registerShape('tableLine', TableLineShape);

	// Table Shape
	function TableShape()
	{
		mxSwimlane.call(this);
	};
	
	mxUtils.extend(TableShape, mxSwimlane);

	TableShape.prototype.fixedHeaderDefault = false;

	// Paints the glass effect on the title (see paintCollapsedTable)
	TableShape.prototype.isGlassable = function()
	{
		return this.getTitleSize() > 0;
	};

	TableShape.prototype.paintVertexShape = function(c, x, y, w, h)
	{
		var collapsed = (this.state != null) ? this.state.view.graph.
			isCellCollapsed(this.state.cell) : false;

		if (!collapsed && this.isCollapsedRender())
		{
			this.paintCollapsedTable(c);

			return;
		}

		var horizontal = this.isHorizontal();
		var start = this.getTitleSize();
		var fixedHeader = mxUtils.getValue(this.style,
			mxConstants.STYLE_FIXED_HEADER, this.fixedHeaderDefault);

		if (start == 0 && this.isRounded && !this.outline)
		{
			// Headerless rounded table: PartialRectangleShape has no arc
			// support and the swimlane path derives its arc from the title
			// size (0 here), so both paint square corners. Paint the
			// rounded background directly with the rectangle arc.
			var r = mxShape.prototype.getArcSize.call(this, w, h);
			c.begin();
			c.roundrect(x, y, w, h, r, r);
			c.fillAndStroke();
		}
		else if ((start == 0 && !fixedHeader) || this.outline)
		{
			PartialRectangleShape.prototype.paintVertexShape.apply(this, arguments);
		}
		else
		{
			mxSwimlane.prototype.paintVertexShape.apply(this, arguments);
			c.translate(-x, -y);
		}

		if (!collapsed && !this.outline &&
			((horizontal && start < h) ||
			(!horizontal && start < w)))
		{
			this.paintForeground(c, x, y, w, h);
		}
	};

	TableShape.prototype.paintForeground = function(c, x, y, w, h)
	{
		if (this.state != null)
		{
			var flipH = this.flipH;
			var flipV = this.flipV;
			
			if (this.direction == mxConstants.DIRECTION_NORTH || this.direction == mxConstants.DIRECTION_SOUTH)
			{
				var tmp = flipH;
				flipH = flipV;
				flipV = tmp;
			}
			
			// Negative transform to avoid save/restore
			c.rotate(-this.getShapeRotation(), flipH, flipV, x + w / 2, y + h / 2);
			
			var s = this.scale;
			x = this.bounds.x / s;
			y = this.bounds.y / s;
			w = this.bounds.width / s;
			h = this.bounds.height / s;

			if (this.hasStripes())
			{
				var graph = this.state.view.graph;
				var start = graph.getActualStartSize(this.state.cell, true);
				var body = graph.getCollapsedTableBands(0, 0, w, h, start).body;
				var r = (this.isRounded) ? this.getCollapsedArcSize(w, h, start) : 0;
				var pointerEvents = c.pointerEvents;
				c.pointerEvents = false;
				c.setShadow(false);
				this.paintStripes(c, x, y, w, h, r, body);
				c.pointerEvents = pointerEvents;
			}

			this.paintTableForeground(c, x, y, w, h);
		}
	};

	/**
	 * Returns true if the table has a color for the odd or even rows or
	 * columns (evenRowColor, oddRowColor, evenColumnColor, oddColumnColor).
	 */
	TableShape.prototype.hasStripes = function()
	{
		var keys = ['evenRowColor', 'oddRowColor', 'evenColumnColor', 'oddColumnColor'];

		for (var i = 0; i < keys.length; i++)
		{
			if (mxUtils.getValue(this.style, keys[i], mxConstants.NONE) != mxConstants.NONE)
			{
				return true;
			}
		}

		return false;
	};

	/**
	 * Paints the column and row striping of the table in the given body
	 * (the area below the table title in table coordinates), below the rows
	 * and cells so that their own fills cover the striping. Odd and even are
	 * counted from 1 for the visible rows and the columns of the first visible
	 * row, so evenRowColor is the color of every second row. Columns use the
	 * width of a single column for merged cells (alternateBounds).
	 */
	TableShape.prototype.paintStripes = function(c, x, y, w, h, r, body)
	{
		var graph = this.state.view.graph;
		var model = graph.model;
		var evenRowColor = mxUtils.getValue(this.style, 'evenRowColor', mxConstants.NONE);
		var oddRowColor = mxUtils.getValue(this.style, 'oddRowColor', mxConstants.NONE);
		var evenColColor = mxUtils.getValue(this.style, 'evenColumnColor', mxConstants.NONE);
		var oddColColor = mxUtils.getValue(this.style, 'oddColumnColor', mxConstants.NONE);
		var rows = model.getChildCells(this.state.cell, true);
		var visible = [];

		for (var i = 0; i < rows.length; i++)
		{
			if (model.isVisible(rows[i]) && graph.getCellGeometry(rows[i]) != null)
			{
				visible.push(rows[i]);
			}
		}

		var fill = mxUtils.bind(this, function(clr, rect)
		{
			if (clr != mxConstants.NONE && rect.width > 0 && rect.height > 0)
			{
				c.setFillColor(clr);
				this.addCollapsedRegionPath(c, x, y, w, h, r, rect);
				c.fill();
			}
		});

		if ((evenColColor != mxConstants.NONE || oddColColor != mxConstants.NONE) &&
			visible.length > 0)
		{
			var rowGeo = graph.getCellGeometry(visible[0]);
			var cols = model.getChildCells(visible[0], true);

			for (var i = 0; i < cols.length; i++)
			{
				var geo = graph.getCellGeometry(cols[i]);

				if (geo != null)
				{
					var gw = (geo.alternateBounds != null) ?
						geo.alternateBounds.width : geo.width;
					fill((mxUtils.mod(i, 2) == 1) ? evenColColor : oddColColor,
						new mxRectangle(rowGeo.x + geo.x, body.y, gw, body.height));
				}
			}
		}

		if (evenRowColor != mxConstants.NONE || oddRowColor != mxConstants.NONE)
		{
			for (var i = 0; i < visible.length; i++)
			{
				var geo = graph.getCellGeometry(visible[i]);
				fill((mxUtils.mod(i, 2) == 1) ? evenRowColor : oddRowColor,
					new mxRectangle(body.x, geo.y, body.width, geo.height));
			}
		}
	};

	TableShape.prototype.paintTableForeground = function(c, x, y, w, h)
	{
		var lines = this.state.view.graph.getTableLines(this.state.cell,
			mxUtils.getValue(this.state.style, 'rowLines', '1') != '0',
			mxUtils.getValue(this.state.style, 'columnLines', '1') != '0');

		for (var i = 0; i < lines.length; i++)
		{
			TableLineShape.prototype.paintTableLine(c, lines[i], x, y);
		}
	}
	
	/**
	 * Returns true if this table paints its rows and cells with collapsed
	 * borders (tableRender=collapsed, see Graph.isCollapsedTable).
	 */
	TableShape.prototype.isCollapsedRender = function()
	{
		return this.state != null && !this.outline && this.style != null &&
			this.style['tableRender'] == 'collapsed' &&
			this.state.view.graph.isCollapsedTable != null &&
			this.state.view.graph.isCollapsedTable(this.state.cell);
	};

	/**
	 * Disables the shadow filter on the shape node of a collapsed table, which
	 * would add shadows to all fills and borders of the rows and cells. The
	 * shadow is added to the table background in paintCollapsedTable.
	 */
	TableShape.prototype.isShadowEnabled = function()
	{
		return mxSwimlane.prototype.isShadowEnabled.apply(this, arguments) &&
			(!this.isCollapsedRender() || this.state.view.graph.isCellCollapsed(this.state.cell));
	};

	/**
	 * Tables ignore swimlaneCorners and keep the corners within the title, as
	 * the stripes and the collapsed render do (see getCollapsedArcSize).
	 */
	TableShape.prototype.isSwimlaneCorners = function()
	{
		return false;
	};

	/**
	 * Returns the arc size for the outline of a collapsed table.
	 */
	TableShape.prototype.getCollapsedArcSize = function(w, h, start)
	{
		var r = 0;

		if (this.isRounded)
		{
			var size = Math.max(start.x, start.y, start.width, start.height);

			if (size == 0)
			{
				r = mxShape.prototype.getArcSize.call(this, w, h);
			}
			else
			{
				r = this.getSwimlaneArcSize(w, h, size);
				r = Math.min(((start.y > 0 || start.height > 0) ? h : w) - size,
					Math.min(size, r));
			}
		}

		return Math.max(0, Math.min(r, w / 2, h / 2));
	};

	/**
	 * Adds the path for the given rectangle to the canvas, where the corners
	 * that are corners of the table with the given size follow the arc of the
	 * table outline. The canvas has no clipping, so the fills of corner cells
	 * must be shaped like the outline.
	 */
	TableShape.prototype.addCollapsedRegionPath = function(c, x, y, w, h, r, rect)
	{
		var eps = 0.01;
		var x0 = rect.x, y0 = rect.y, x1 = rect.x + rect.width, y1 = rect.y + rect.height;
		var top = Math.abs(y0) < eps, left = Math.abs(x0) < eps;
		var bottom = Math.abs(y1 - h) < eps, right = Math.abs(x1 - w) < eps;
		var tl = r > 0 && top && left, tr = r > 0 && top && right;
		var br = r > 0 && bottom && right, bl = r > 0 && bottom && left;
		var rr = Math.min(r, rect.width / (((tl && tr) || (bl && br)) ? 2 : 1),
			rect.height / (((tl && bl) || (tr && br)) ? 2 : 1));
		x0 += x;
		x1 += x;
		y0 += y;
		y1 += y;

		c.begin();

		if (tl)
		{
			c.moveTo(x0, y0 + rr);
			c.arcTo(rr, rr, 0, 0, 1, x0 + rr, y0);
		}
		else
		{
			c.moveTo(x0, y0);
		}

		if (tr)
		{
			c.lineTo(x1 - rr, y0);
			c.arcTo(rr, rr, 0, 0, 1, x1, y0 + rr);
		}
		else
		{
			c.lineTo(x1, y0);
		}

		if (br)
		{
			c.lineTo(x1, y1 - rr);
			c.arcTo(rr, rr, 0, 0, 1, x1 - rr, y1);
		}
		else
		{
			c.lineTo(x1, y1);
		}

		if (bl)
		{
			c.lineTo(x0 + rr, y1);
			c.arcTo(rr, rr, 0, 0, 1, x0, y1 - rr);
		}
		else
		{
			c.lineTo(x0, y1);
		}

		c.close();
	};

	/**
	 * Fills the given region of a row or cell with the given fill info (see
	 * Graph.getCollapsedTableShapeInfo).
	 */
	TableShape.prototype.fillCollapsedRegion = function(c, x, y, w, h, r, rect, fill, info, gradientBounds)
	{
		if (fill != null && fill != mxConstants.NONE && rect.width > 0 && rect.height > 0)
		{
			c.save();
			c.setAlpha(info.opacity / 100);
			c.setFillAlpha(info.fillOpacity / 100);

			if (info.gradient != null && info.gradient != mxConstants.NONE &&
				gradientBounds != null)
			{
				c.setGradient(fill, info.gradient, x + gradientBounds.x,
					y + gradientBounds.y, gradientBounds.width,
					gradientBounds.height, info.gradientDirection);
			}
			else
			{
				c.setFillColor(fill);
			}

			this.addCollapsedRegionPath(c, x, y, w, h, r, rect);
			c.fill();
			c.restore();
		}
	};

	/**
	 * Fills the given row or cell (see Graph.getCollapsedTableRegions).
	 */
	TableShape.prototype.fillCollapsedChild = function(c, x, y, w, h, r, child)
	{
		if (child.takeover && child.info != null)
		{
			if (child.mode == 'full')
			{
				this.fillCollapsedRegion(c, x, y, w, h, r, child,
					child.info.fill, child.info, child);
			}
			else if (child.mode == 'lane')
			{
				var bands = child.split.bands;

				for (var i = 0; i < bands.length; i++)
				{
					this.fillCollapsedRegion(c, x, y, w, h, r, bands[i],
						child.info.fill, child.info, bands[i]);
				}

				this.fillCollapsedRegion(c, x, y, w, h, r, child.split.body,
					child.info.laneFill, child.info, null);
			}
		}
	};

	/**
	 * Sets the given border (see Graph.createCollapsedTableBorder) as the
	 * stroke of the canvas.
	 */
	TableShape.prototype.setCollapsedBorder = function(c, border)
	{
		c.setAlpha(border.opacity / 100);
		c.setStrokeAlpha(border.strokeOpacity / 100);
		c.setStrokeColor(border.color);
		c.setStrokeWidth(border.width);
		c.setDashed(border.dashed, border.fixDash);

		if (border.dashed)
		{
			c.setDashPattern((border.dashPattern != null) ?
				border.dashPattern : '3 3');
		}
	};

	/**
	 * Paints the table, its rows and cells with collapsed borders. The table
	 * is painted below its rows and cells, which only paint their labels and
	 * a transparent area for events (see Graph.isCollapsedTableChildShape).
	 * The fills are painted in the order table, column and row striping,
	 * rows and cells, so that the fill of a cell covers the fill of its row,
	 * which covers the striping and the table fill. All borders are then
	 * painted on top so that fills never hide them. Each piece of the grid
	 * is painted once with the stroke of its owner (see
	 * Graph.getCollapsedTableBorders).
	 */
	TableShape.prototype.paintCollapsedTable = function(c)
	{
		var graph = this.state.view.graph;
		var cell = this.state.cell;
		var flipH = this.flipH;
		var flipV = this.flipV;

		if (this.direction == mxConstants.DIRECTION_NORTH ||
			this.direction == mxConstants.DIRECTION_SOUTH)
		{
			var tmp = flipH;
			flipH = flipV;
			flipV = tmp;
		}

		var s = this.scale;
		var x = this.bounds.x / s;
		var y = this.bounds.y / s;
		var w = this.bounds.width / s;
		var h = this.bounds.height / s;

		// Uses unrotated coordinates as rows and cells are not rotated
		c.rotate(-this.getShapeRotation(), flipH, flipV, x + w / 2, y + h / 2);

		var pointerEvents = c.pointerEvents;
		var tableBorder = graph.createCollapsedTableBorder(this.stroke, this);
		var data = graph.getCollapsedTableRegions(cell, w, h);
		var borders = graph.getCollapsedTableBorders(cell, w, h, tableBorder, data);
		var r = this.getCollapsedArcSize(w, h, data.start);
		var full = new mxRectangle(0, 0, w, h);
		var events = mxUtils.getValue(this.style, mxConstants.STYLE_POINTER_EVENTS, '1') == '1';

		// Table background with shadow in a separate group as the shadow
		// filter of the shape node is disabled (see isShadowEnabled)
		var root = c.root;
		var group = null;

		if (this.isShadow && root != null && c instanceof mxSvgCanvas2D)
		{
			group = c.createElement('g');
			group.style.filter = this.createDropShadow(this.getShadowStyle(), c.state.scale);
			root.appendChild(group);
			c.root = group;
		}

		if (graph.getCollapsedTableFillMode(this.style, data.start) == 'full')
		{
			this.addCollapsedRegionPath(c, x, y, w, h, r, full);
			c.fill();
		}
		else
		{
			for (var i = 0; i < data.title.bands.length; i++)
			{
				this.addCollapsedRegionPath(c, x, y, w, h, r, data.title.bands[i]);
				c.fill();
			}

			if (this.laneFill != null && this.laneFill != mxConstants.NONE)
			{
				c.pointerEvents = pointerEvents && events;
				c.setFillColor(this.laneFill);
				this.addCollapsedRegionPath(c, x, y, w, h, r, data.title.body);
				c.fill();
				c.pointerEvents = pointerEvents;
			}
		}

		if (this.isShadow && graph.getCollapsedTableBorderKey(tableBorder) != null)
		{
			this.addCollapsedRegionPath(c, x, y, w, h, r, full);
			c.stroke();
		}

		if (group != null)
		{
			c.root = root;
		}

		c.setShadow(false);
		c.pointerEvents = false;

		// Striping
		this.paintStripes(c, x, y, w, h, r, data.title.body);

		// Row and cell fills
		for (var i = 0; i < data.rows.length; i++)
		{
			this.fillCollapsedChild(c, x, y, w, h, r, data.rows[i]);
		}

		for (var i = 0; i < data.cells.length; i++)
		{
			this.fillCollapsedChild(c, x, y, w, h, r, data.cells[i]);
		}

		// Inner borders grouped by style, thicker borders on top
		var groups = {};
		var keys = [];

		for (var i = 0; i < borders.lines.length; i++)
		{
			var line = borders.lines[i];

			if (groups[line.key] == null)
			{
				groups[line.key] = [];
				keys.push(line.key);
			}

			groups[line.key].push(line);
		}

		// Widths that are no numbers (eg. strokeWidth=abc) paint as thin lines
		keys.sort(function(k1, k2)
		{
			return mxUtils.compareNumbers(groups[k1][0].border.width || 0,
				groups[k2][0].border.width || 0);
		});

		c.setLineCap('square');

		for (var i = 0; i < keys.length; i++)
		{
			var lines = groups[keys[i]];
			c.save();
			this.setCollapsedBorder(c, lines[0].border);
			c.begin();

			for (var j = 0; j < lines.length; j++)
			{
				c.moveTo(x + lines[j].x1, y + lines[j].y1);
				c.lineTo(x + lines[j].x2, y + lines[j].y2);
			}

			c.stroke();
			c.restore();
		}

		c.setLineCap('flat');
		c.pointerEvents = pointerEvents;
		this.paintCollapsedOutline(c, x, y, w, h, r, borders.outline);

		if (this.glass && this.fill != null && this.fill != mxConstants.NONE)
		{
			for (var i = 0; i < data.title.bands.length; i++)
			{
				var band = data.title.bands[i];
				this.paintTitleGlassEffect(c, x + band.x, y + band.y, band.width,
					band.height, r, data.title.sides[i]);
			}
		}
	};

	/**
	 * Paints the outline of a collapsed table with the given outline pieces
	 * (see Graph.getCollapsedTableBorders). Consecutive pieces with the same
	 * border are painted as one path, including the corner arcs.
	 */
	TableShape.prototype.paintCollapsedOutline = function(c, x, y, w, h, r, outline)
	{
		var graph = this.state.view.graph;
		var eps = 0.01;
		var ops = [];
		var corners = [];

		// Sides in clockwise order with start point and direction
		var sides = [{pieces: outline.top, x0: 0, y0: 0, dx: 1, dy: 0, len: w, rev: false},
			{pieces: outline.right, x0: w, y0: 0, dx: 0, dy: 1, len: h, rev: false},
			{pieces: outline.bottom, x0: w, y0: h, dx: -1, dy: 0, len: w, rev: true},
			{pieces: outline.left, x0: 0, y0: h, dx: 0, dy: -1, len: h, rev: true}];

		function getPoint(side, t)
		{
			return new mxPoint(side.x0 + side.dx * t, side.y0 + side.dy * t);
		};

		for (var i = 0; i < sides.length; i++)
		{
			var side = sides[i];
			var pieces = side.pieces.slice();

			if (side.rev)
			{
				pieces.reverse();
			}

			side.first = (pieces.length > 0) ? pieces[0].border : null;
			side.last = (pieces.length > 0) ? pieces[pieces.length - 1].border : null;

			for (var j = 0; j < pieces.length; j++)
			{
				var t0 = Math.max(r, (side.rev) ? side.len - pieces[j].b : pieces[j].a);
				var t1 = Math.min(side.len - r, (side.rev) ? side.len - pieces[j].a : pieces[j].b);

				if (t1 - t0 > eps)
				{
					ops.push({arc: false, from: getPoint(side, t0), to: getPoint(side, t1),
						border: pieces[j].border});
				}
			}

			if (r > 0)
			{
				var corner = {arc: true, side: i, from: getPoint(side, side.len - r)};
				corners.push(corner);
				ops.push(corner);
			}
		}

		// Corner arcs use the border of the incoming or else the outgoing side
		for (var i = 0; i < corners.length; i++)
		{
			var side = sides[corners[i].side];
			var next = sides[(corners[i].side + 1) % sides.length];
			var border = side.last;

			if (graph.getCollapsedTableBorderKey(border) == null)
			{
				border = next.first;
			}

			corners[i].to = getPoint(next, r);
			corners[i].border = border;
		}

		for (var i = 0; i < ops.length; i++)
		{
			ops[i].key = graph.getCollapsedTableBorderKey(ops[i].border);
		}

		function isJoined(op1, op2)
		{
			return op1.key == op2.key && Math.abs(op1.to.x - op2.from.x) < eps &&
				Math.abs(op1.to.y - op2.from.y) < eps;
		};

		var paintRun = mxUtils.bind(this, function(run, close)
		{
			c.save();
			this.setCollapsedBorder(c, run[0].border);
			c.begin();
			c.moveTo(x + run[0].from.x, y + run[0].from.y);

			for (var k = 0; k < run.length; k++)
			{
				if (run[k].arc)
				{
					c.arcTo(r, r, 0, 0, 1, x + run[k].to.x, y + run[k].to.y);
				}
				else
				{
					c.lineTo(x + run[k].to.x, y + run[k].to.y);
				}
			}

			if (close)
			{
				c.close();
			}

			c.stroke();
			c.restore();
		});

		// Starts at the first break in the outline
		var start = -1;

		for (var i = 0; i < ops.length && start < 0; i++)
		{
			if (!isJoined(ops[(i + ops.length - 1) % ops.length], ops[i]))
			{
				start = i;
			}
		}

		if (start < 0)
		{
			if (ops.length > 0 && ops[0].key != null)
			{
				paintRun(ops, true);
			}
		}
		else
		{
			var run = null;

			for (var i = 0; i < ops.length; i++)
			{
				var op = ops[(start + i) % ops.length];

				if (run != null && !isJoined(run[run.length - 1], op))
				{
					paintRun(run, false);
					run = null;
				}

				if (op.key != null)
				{
					run = (run != null) ? run : [];
					run.push(op);
				}
			}

			if (run != null)
			{
				paintRun(run, false);
			}
		}
	};

	TableShape.prototype.configurePointerEvents = function(c)
	{
		var start = this.getTitleSize();

		if (start == 0)
		{
			c.pointerEvents = false;
		}
		else
		{
			mxSwimlane.prototype.configurePointerEvents.apply(this, arguments);
		}
	};

	mxCellRenderer.registerShape('table', TableShape);

	// Table Row Shape
	function TableRowShape()
	{
		TableShape.call(this);
	};
	
	mxUtils.extend(TableRowShape, TableShape);

	TableRowShape.prototype.isGlassable = function()
	{
		return false;
	};

	TableRowShape.prototype.paintForeground = function()
	{
		// overridden to do nothing
	};
	
	mxCellRenderer.registerShape('tableRow', TableRowShape);

	// Places the title of a table cell or row whose title region is pulled to
	// 0 (startSize=0) in the cell instead of on the border of the empty title
	// region: a cell's title in the middle of the cell and a row's title in the
	// middle of the first cell of the row (or of the row if it has no cells).
	// Tables and other swimlanes keep their title in the title region.
	var mxSwimlaneGetLabelBounds = mxSwimlane.prototype.getLabelBounds;
	mxSwimlane.prototype.getLabelBounds = function(rect)
	{
		var graph = (this.state != null) ? this.state.view.graph : null;

		if (graph != null && graph.isTableCell != null && this.getTitleSize() == 0 &&
			mxUtils.getValue(this.style, 'childLayout', null) != 'tableLayout')
		{
			var cell = this.state.cell;

			if (graph.isTableCell(cell))
			{
				return mxShape.prototype.getLabelBounds.apply(this, arguments);
			}
			else if (graph.isTableRow(cell))
			{
				var bounds = this.getTableRowTitleBounds(rect);

				return (bounds != null) ? bounds :
					mxShape.prototype.getLabelBounds.apply(this, arguments);
			}
		}

		return mxSwimlaneGetLabelBounds.apply(this, arguments);
	};

	/**
	 * Returns the label bounds for the middle of the first cell of the table
	 * row of this shape (see Graph.getTableRowFirstCellBounds) for the given
	 * label bounds of the row, or null if the row has no cells. The bounds of
	 * a vertical label are the bounds of the horizontal label rotated by 90
	 * degrees around the center of the row (see mxCellRenderer.getLabelBounds).
	 */
	mxSwimlane.prototype.getTableRowTitleBounds = function(rect)
	{
		var cell = this.state.view.graph.getTableRowFirstCellBounds(this.state.cell);
		var result = null;

		if (cell != null)
		{
			var inverted = this.state.text != null &&
				this.state.text.isPaintBoundsInverted();
			var w = (inverted) ? rect.height : rect.width;
			var h = (inverted) ? rect.width : rect.height;
			var x = Math.max(0, Math.min(w, cell.x * this.scale));
			var y = Math.max(0, Math.min(h, cell.y * this.scale));
			var cw = Math.max(0, Math.min(w - x, cell.width * this.scale));
			var ch = Math.max(0, Math.min(h - y, cell.height * this.scale));

			// Center of the cell relative to the center of the row
			var dx = x + (cw - w) / 2;
			var dy = y + (ch - h) / 2;
			var cx = rect.getCenterX();
			var cy = rect.getCenterY();

			result = (inverted) ? new mxRectangle(cx - dy - ch / 2, cy + dx - cw / 2, ch, cw) :
				new mxRectangle(cx + dx - cw / 2, cy + dy - ch / 2, cw, ch);
		}

		return result;
	};

	// Repaints the grid lines a filled swimlane-shaped table cell (table, table
	// row or lane) would otherwise hide with its fill. The table draws the lines
	// centered on the cell boundaries and below its child cells, so the fill
	// covers its half of them (see Graph.paintTableCellLines). mxSwimlane has
	// translated the canvas to the shape origin, so the cell bounds are 0, 0,
	// w, h here. TableShape/TableRowShape reach this via the super call. The
	// canvas of a shape with a direction (eg. a row title with horizontal text,
	// direction=north) is rotated, so the lines are mapped to the canvas.
	var mxSwimlanePaintVertexShape = mxSwimlane.prototype.paintVertexShape;
	mxSwimlane.prototype.paintVertexShape = function(c, x, y, w, h)
	{
		mxSwimlanePaintVertexShape.apply(this, arguments);

		if (this.state != null && !this.outline)
		{
			var graph = this.state.view.graph;
			var filled = (this.fill != null && this.fill != mxConstants.NONE) ||
				(this.laneFill != null && this.laneFill != mxConstants.NONE);

			if (filled && graph.paintTableCellLines != null)
			{
				var cell = this.state.cell;
				var directed = this.getDirectionMap(w, h);

				// A table row only fills its title strip, so the separators are
				// only covered there. Restricting the repaint to the strip leaves
				// the body lines to the lane cells and avoids drawing across
				// rowspan gaps the table left in the body.
				if (graph.isTableRow != null && graph.isTableRow(cell))
				{
					var start = this.getTitleSize();

					if (directed != null)
					{
						var dir = graph.getSwimlaneDirection(this.style);
						var cw = directed.width;
						var ch = directed.height;
						var sw = (dir == mxConstants.DIRECTION_WEST ||
							dir == mxConstants.DIRECTION_EAST) ? Math.min(start, cw) : cw;
						var sh = (dir == mxConstants.DIRECTION_NORTH ||
							dir == mxConstants.DIRECTION_SOUTH) ? Math.min(start, ch) : ch;

						graph.paintTableCellLines(c, cell,
							(dir == mxConstants.DIRECTION_EAST) ? cw - sw : 0,
							(dir == mxConstants.DIRECTION_SOUTH) ? ch - sh : 0,
							sw, sh, this.stroke, this.strokewidth, directed.map);
					}
					else if (this.isHorizontal())
					{
						graph.paintTableCellLines(c, cell, 0, 0, w,
							Math.min(start, h), this.stroke, this.strokewidth);
					}
					else
					{
						graph.paintTableCellLines(c, cell, 0, 0,
							Math.min(start, w), h, this.stroke, this.strokewidth);
					}
				}
				else if (directed != null)
				{
					graph.paintTableCellLines(c, cell, 0, 0, directed.width,
						directed.height, this.stroke, this.strokewidth, directed.map);
				}
				else
				{
					graph.paintTableCellLines(c, cell, 0, 0, w, h,
						this.stroke, this.strokewidth);
				}
			}
		}
	};

	/**
	 * Returns the size of this swimlane in the coordinates of its cell and a
	 * function that maps a point of the cell to the canvas in paintVertexShape,
	 * or null if the shape has no direction. In paintVertexShape the canvas is
	 * translated to the origin of the paint bounds, which have the given size,
	 * and rotated for the direction (see mxShape.paint and updateTransform).
	 * The map inverts the rotation of the direction with the flips of the
	 * shape (see mxSvgCanvas2D.rotate), so the points keep the rotation of the
	 * cell.
	 */
	mxSwimlane.prototype.getDirectionMap = function(w, h)
	{
		var theta = (this.direction == mxConstants.DIRECTION_NORTH) ? 270 :
			((this.direction == mxConstants.DIRECTION_WEST) ? 180 :
			((this.direction == mxConstants.DIRECTION_SOUTH) ? 90 : 0));
		var result = null;

		if (theta != 0)
		{
			var flipH = this.flipH;
			var flipV = this.flipV;
			var cw = (theta != 180) ? h : w;
			var ch = (theta != 180) ? w : h;
			var center = new mxPoint(w / 2, h / 2);

			// The canvas is rotated by theta + 180 for two flips and reflected
			// after a rotation by -theta for one flip, which is its own inverse
			var rad = ((flipH && flipV) ? -theta - 180 : -theta) * Math.PI / 180;
			var cos = Math.cos(rad);
			var sin = Math.sin(rad);

			result = {width: cw, height: ch, map: function(px, py)
			{
				var pt = mxUtils.getRotatedPoint(new mxPoint(center.x - cw / 2 + px,
					center.y - ch / 2 + py), cos, sin, center);

				if (flipH && !flipV)
				{
					pt.x = 2 * center.x - pt.x;
				}
				else if (flipV && !flipH)
				{
					pt.y = 2 * center.y - pt.y;
				}

				return pt;
			}};
		}

		return result;
	};

	// Cube Shape, supports size style
	function CubeShape()
	{
		mxCylinder.call(this);
	};

	mxUtils.extend(CubeShape, mxCylinder);

	CubeShape.prototype.size = 20;

	CubeShape.prototype.darkOpacity = 0;

	CubeShape.prototype.darkOpacity2 = 0;
	
	CubeShape.prototype.paintVertexShape = function(c, x, y, w, h)
	{
		var s = Math.max(0, Math.min(w, Math.min(h, parseFloat(mxUtils.getValue(this.style, 'size', this.size)))));
		var op = Math.max(-1, Math.min(1, parseFloat(mxUtils.getValue(this.style, 'darkOpacity', this.darkOpacity))));
		var op2 = Math.max(-1, Math.min(1, parseFloat(mxUtils.getValue(this.style, 'darkOpacity2', this.darkOpacity2))));
		c.translate(x, y);
		
		c.begin();
		c.moveTo(0, 0);
		c.lineTo(w - s, 0);
		c.lineTo(w, s);
		c.lineTo(w, h);
		c.lineTo(s, h);
		c.lineTo(0, h - s);
		c.lineTo(0, 0);
		c.close();
		c.end();
		c.fillAndStroke();
		
		if (!this.outline)
		{
			c.setShadow(false);
	
			if (op != 0)
			{
				c.setFillAlpha(Math.abs(op));
				c.setFillColor((op < 0) ? '#FFFFFF' : '#000000');
				c.begin();
				c.moveTo(0, 0);
				c.lineTo(w - s, 0);
				c.lineTo(w, s);
				c.lineTo(s, s);
				c.close();
				c.fill();
			}

			if (op2 != 0)
			{
				c.setFillAlpha(Math.abs(op2));
				c.setFillColor((op2 < 0) ? '#FFFFFF' : '#000000');
				c.begin();
				c.moveTo(0, 0);
				c.lineTo(s, s);
				c.lineTo(s, h);
				c.lineTo(0, h - s);
				c.close();
				c.fill();
			}
			
			c.begin();
			c.moveTo(s, h);
			c.lineTo(s, s);
			c.lineTo(0, 0);
			c.moveTo(s, s);
			c.lineTo(w, s);
			c.end();
			c.stroke();
		}
	};

	CubeShape.prototype.getLabelMargins = function(rect)
	{
		if (mxUtils.getValue(this.style, 'boundedLbl', false))
		{
			var s = parseFloat(mxUtils.getValue(this.style, 'size', this.size)) * this.scale;
			
			return new mxRectangle(s, s, 0, 0);
		}
		
		return null;
	};
	
	mxCellRenderer.registerShape('cube', CubeShape);
	
	var tan30 = Math.tan(mxUtils.toRadians(30));

	var tan30Dx = (0.5 - tan30) / 2;

	mxCellRenderer.registerShape('isoRectangle', IsoRectangleShape);
	
	// Wire Shape
	function WireShape()
	{
		mxConnector.call(this);
	};

	mxUtils.extend(WireShape, mxConnector);

	/**
	 * The wire draws a line along its path, as wide as its stroke, so the
	 * rubberband of Fusion selects it where it crosses that line
	 * (Graph.getRegionIntersectionPath).
	 */
	WireShape.prototype.pathIsLine = true;

	WireShape.prototype.paintEdgeShape = function(c, pts)
	{
		// The indirection via functions for markers is needed in
		// order to apply the offsets before painting the line and
		// paint the markers after painting the line.
		var sourceMarker = this.createMarker(c, pts, true);
		var targetMarker = this.createMarker(c, pts, false);

		// Paints base line without dash pattern
		c.setDashed(false);
		mxPolyline.prototype.paintEdgeShape.apply(this, arguments);
		
		// Paints dashed line with dash pattern and fill color
		if (this.isDashed != null)
		{
			c.setDashed(this.isDashed, (this.style != null) ?
				mxUtils.getValue(this.style, mxConstants.STYLE_FIX_DASH, false) == 1 : false);
		}

		c.setShadow(false);
		c.setStrokeColor(this.fill);
		mxPolyline.prototype.paintEdgeShape.apply(this, arguments);

		// Paints markers with stroke color
		c.setStrokeColor(this.stroke);
		c.setFillColor(this.stroke);
		c.setDashed(false);
		
		if (sourceMarker != null)
		{
			sourceMarker();
		}
		
		if (targetMarker != null)
		{
			targetMarker();
		}
	};

	mxCellRenderer.registerShape('wire', WireShape);
	
	// Cube Shape, supports size style
	function WaypointShape()
	{
		mxCylinder.call(this);
	};

	mxUtils.extend(WaypointShape, mxCylinder);

	WaypointShape.prototype.size = 6;
	
	WaypointShape.prototype.paintVertexShape = function(c, x, y, w, h)
	{
		c.setFillColor(this.stroke);
		var s = Math.max(0, parseFloat(mxUtils.getValue(this.style, 'size', this.size)) - 2) + 2 * this.strokewidth;
		c.ellipse(x + (w - s) * 0.5, y + (h - s) * 0.5, s, s);
		c.fill();
		
		c.setFillColor(mxConstants.NONE);
		c.rect(x, y, w, h);
		c.fill();
	};

	mxCellRenderer.registerShape('waypoint', WaypointShape);

	// Tie Shape, paints a line across the lanes of the tie (see
	// mxGraphView.updateTieLayout) with the stroke of the tie and a head at
	// one end that scales with the stroke width
	function TieShape()
	{
		mxShape.call(this);
	};

	mxUtils.extend(TieShape, mxShape);

	TieShape.prototype.paintVertexShape = function(c, x, y, w, h)
	{
		var layout = (this.state != null) ? this.state.tieLayout : null;
		var length = (layout != null) ? layout.length : 12;
		var sw = Math.max(0, Math.min(100, this.strokewidth));
		var cx = x + w / 2;
		var cy = y + h / 2;

		if (layout != null)
		{
			c.rotate(Math.atan2(layout.direction.y, layout.direction.x) * 180 / Math.PI,
				false, false, cx, cy);
		}

		c.setLineCap('round');
		c.begin();
		c.moveTo(cx, cy - length / 2);
		c.lineTo(cx, cy + length / 2);
		c.stroke();

		c.setFillColor(this.stroke);
		c.rect(cx - sw, cy + length / 2, 2 * sw, 1.5 * sw);
		c.fill();
	};

	mxCellRenderer.registerShape('tie', TieShape);
	
	// Cube Shape, supports size style
	function IsoRectangleShape()
	{
		mxActor.call(this);
	};

	mxUtils.extend(IsoRectangleShape, mxActor);

	IsoRectangleShape.prototype.size = 20;

	IsoRectangleShape.prototype.redrawPath = function(path, x, y, w, h)
	{
		var m = Math.min(w, h / tan30);

		path.translate((w - m) / 2, (h - m) / 2 + m / 4);
		path.moveTo(0, 0.25 * m);
		path.lineTo(0.5 * m, m * tan30Dx);
		path.lineTo(m, 0.25 * m);
		path.lineTo(0.5 * m, (0.5 - tan30Dx) * m);
		path.lineTo(0, 0.25 * m);
		path.close();
		path.end();
	};

	mxCellRenderer.registerShape('isoRectangle', IsoRectangleShape);

	// Cube Shape, supports size style
	function IsoCubeShape()
	{
		mxCylinder.call(this);
	};

	mxUtils.extend(IsoCubeShape, mxCylinder);

	IsoCubeShape.prototype.size = 20;

	IsoCubeShape.prototype.redrawPath = function(path, x, y, w, h, isForeground)
	{
		var m = Math.min(w, h / (0.5 + tan30));

		if (isForeground)
		{
			path.moveTo(0, 0.25 * m);
			path.lineTo(0.5 * m, (0.5 - tan30Dx) * m);
			path.lineTo(m, 0.25 * m);
			path.moveTo(0.5 * m, (0.5 - tan30Dx) * m);
			path.lineTo(0.5 * m, (1 - tan30Dx) * m);
			path.end();
		}
		else
		{
			path.translate((w - m) / 2, (h - m) / 2);
			path.moveTo(0, 0.25 * m);
			path.lineTo(0.5 * m, m * tan30Dx);
			path.lineTo(m, 0.25 * m);
			path.lineTo(m, 0.75 * m);
			path.lineTo(0.5 * m, (1 - tan30Dx) * m);
			path.lineTo(0, 0.75 * m);
			path.close();
			path.end();
		}
	};

	mxCellRenderer.registerShape('isoCube', IsoCubeShape);

	// DataStore Shape, supports size style
	function DataStoreShape()
	{
		mxCylinder.call(this);
	};

	mxUtils.extend(DataStoreShape, mxCylinder);

	DataStoreShape.prototype.redrawPath = function(c, x, y, w, h, isForeground)
	{
		var dy = Math.min(h / 2, Math.round(h / 8) + this.strokewidth - 1);
		
		if ((isForeground && this.fill != null) || (!isForeground && this.fill == null))
		{
			c.moveTo(0, dy);
			c.curveTo(0, 2 * dy, w, 2 * dy, w, dy);
			
			// Needs separate shapes for correct hit-detection
			if (!isForeground)
			{
				c.stroke();
				c.begin();
			}
			
			c.translate(0, dy / 2);
			c.moveTo(0, dy);
			c.curveTo(0, 2 * dy, w, 2 * dy, w, dy);
			
			// Needs separate shapes for correct hit-detection
			if (!isForeground)
			{
				c.stroke();
				c.begin();
			}
			
			c.translate(0, dy / 2);
			c.moveTo(0, dy);
			c.curveTo(0, 2 * dy, w, 2 * dy, w, dy);
			
			// Needs separate shapes for correct hit-detection
			if (!isForeground)
			{
				c.stroke();
				c.begin();
			}
			
			c.translate(0, -dy);
		}
		
		if (!isForeground)
		{
			c.moveTo(0, dy);
			c.curveTo(0, -dy / 3, w, -dy / 3, w, dy);
			c.lineTo(w, h - dy);
			c.curveTo(w, h + dy / 3, 0, h + dy / 3, 0, h - dy);
			c.close();
		}
	};

	DataStoreShape.prototype.getLabelMargins = function(rect)
	{
		return new mxRectangle(0, 2.5 * Math.min(rect.height / 2,
			Math.round(rect.height / 8) + this.strokewidth - 1), 0, 0);
	}

	mxCellRenderer.registerShape('datastore', DataStoreShape);

	// Note Shape, supports size style
	function NoteShape()
	{
		mxCylinder.call(this);
	};

	mxUtils.extend(NoteShape, mxCylinder);

	NoteShape.prototype.size = 30;

	NoteShape.prototype.darkOpacity = 0;
	
	NoteShape.prototype.paintVertexShape = function(c, x, y, w, h)
	{
		var s = Math.max(0, Math.min(w, Math.min(h, parseFloat(mxUtils.getValue(this.style, 'size', this.size)))));
		var op = Math.max(-1, Math.min(1, parseFloat(mxUtils.getValue(this.style, 'darkOpacity', this.darkOpacity))));
		c.translate(x, y);
		
		c.begin();
		c.moveTo(0, 0);
		c.lineTo(w - s, 0);
		c.lineTo(w, s);
		c.lineTo(w, h);
		c.lineTo(0, h);
		c.lineTo(0, 0);
		c.close();
		c.end();
		c.fillAndStroke();
		
		if (!this.outline)
		{
			c.setShadow(false);
	
			if (op != 0)
			{
				c.setFillAlpha(Math.abs(op));
				c.setFillColor((op < 0) ? '#FFFFFF' : '#000000');
				c.begin();
				c.moveTo(w - s, 0);
				c.lineTo(w - s, s);
				c.lineTo(w, s);
				c.close();
				c.fill();
			}
			
			c.begin();
			c.moveTo(w - s, 0);
			c.lineTo(w - s, s);
			c.lineTo(w, s);
			c.end();
			c.stroke();
		}
	};

	mxCellRenderer.registerShape('note', NoteShape);

	// Note Shape, supports size style
	function NoteShape2()
	{
		NoteShape.call(this);
	};
	mxUtils.extend(NoteShape2, NoteShape);
	
	mxCellRenderer.registerShape('note2', NoteShape2);

	NoteShape2.prototype.getLabelMargins = function(rect)
	{
		if (mxUtils.getValue(this.style, 'boundedLbl', false))
		{
			var size = mxUtils.getValue(this.style, 'size', 15);
			
			return new mxRectangle(0, Math.min(rect.height * this.scale, size * this.scale), 0, 0);
		}
		
		return null;
	};

	// Flexible cube Shape
	function IsoCubeShape2()
	{
		mxShape.call(this);
	};

	mxUtils.extend(IsoCubeShape2, mxShape);

	IsoCubeShape2.prototype.isoAngle = 15;
	
	IsoCubeShape2.prototype.paintVertexShape = function(c, x, y, w, h)
	{
		var isoAngle = Math.max(0.01, Math.min(94, parseFloat(mxUtils.getValue(this.style, 'isoAngle', this.isoAngle)))) * Math.PI / 200 ;
		var isoH = Math.min(w * Math.tan(isoAngle), h * 0.5);

		c.translate(x,y);
		
		c.begin();
		c.moveTo(w * 0.5, 0);
		c.lineTo(w, isoH);
		c.lineTo(w, h - isoH);
		c.lineTo(w * 0.5, h);
		c.lineTo(0, h - isoH);
		c.lineTo(0, isoH);
		c.close();
		c.fillAndStroke();
		
		c.setShadow(false);
		
		c.begin();
		c.moveTo(0, isoH);
		c.lineTo(w * 0.5, 2 * isoH);
		c.lineTo(w, isoH);
		c.moveTo(w * 0.5, 2 * isoH);
		c.lineTo(w * 0.5, h);
		c.stroke();
	};
	
	mxCellRenderer.registerShape('isoCube2', IsoCubeShape2);
	
	// (LEGACY) Flexible cylinder Shape
	function CylinderShape()
	{
		mxShape.call(this);
	};
	
	mxUtils.extend(CylinderShape, mxShape);
	
	CylinderShape.prototype.size = 15;
	
	CylinderShape.prototype.paintVertexShape = function(c, x, y, w, h)
	{
		var size = Math.max(0, Math.min(h * 0.5, parseFloat(mxUtils.getValue(this.style, 'size', this.size))));

		c.translate(x,y);

		if (size == 0)
		{
			c.rect(0, 0, w, h);
			c.fillAndStroke();
		}
		else
		{
			c.begin();
			c.moveTo(0, size);
			c.arcTo(w * 0.5, size, 0, 0, 1, w * 0.5, 0);
			c.arcTo(w * 0.5, size, 0, 0, 1, w, size);
			c.lineTo(w, h - size);
			c.arcTo(w * 0.5, size, 0, 0, 1, w * 0.5, h);
			c.arcTo(w * 0.5, size, 0, 0, 1, 0, h - size);
			c.close();
			c.fillAndStroke();
			
			c.setShadow(false);
			
			c.begin();
			c.moveTo(w, size);
			c.arcTo(w * 0.5, size, 0, 0, 1, w * 0.5, 2 * size);
			c.arcTo(w * 0.5, size, 0, 0, 1, 0, size);
			c.stroke();
		}
	};
	
	mxCellRenderer.registerShape('cylinder2', CylinderShape);
	
	// Flexible cylinder3 Shape with offset label
	function CylinderShape3(bounds, fill, stroke, strokewidth)
	{
		mxShape.call(this);
		this.bounds = bounds;
		this.fill = fill;
		this.stroke = stroke;
		this.strokewidth = (strokewidth != null) ? strokewidth : 1;
	};
	
	mxUtils.extend(CylinderShape3, mxCylinder);

	CylinderShape3.prototype.size = 15;
	
	CylinderShape3.prototype.paintVertexShape = function(c, x, y, w, h)
	{
		var size = Math.max(0, Math.min(h * 0.5, parseFloat(mxUtils.getValue(this.style, 'size', this.size))));
		var lid = mxUtils.getValue(this.style, 'lid', true);

		c.translate(x,y);

		if (size == 0)
		{
			c.rect(0, 0, w, h);
			c.fillAndStroke();
		}
		else
		{
			c.begin();
			
			if (lid)
			{
				c.moveTo(0, size);
				c.arcTo(w * 0.5, size, 0, 0, 1, w * 0.5, 0);
				c.arcTo(w * 0.5, size, 0, 0, 1, w, size);
			}
			else
			{
				c.moveTo(0, 0);
				c.arcTo(w * 0.5, size, 0, 0, 0, w * 0.5, size);
				c.arcTo(w * 0.5, size, 0, 0, 0, w, 0);
			}

			c.lineTo(w, h - size);
			c.arcTo(w * 0.5, size, 0, 0, 1, w * 0.5, h);
			c.arcTo(w * 0.5, size, 0, 0, 1, 0, h - size);
			c.close();
			c.fillAndStroke();
			
			c.setShadow(false);
			
			if (lid)
			{
				c.begin();
				c.moveTo(w, size);
				c.arcTo(w * 0.5, size, 0, 0, 1, w * 0.5, 2 * size);
				c.arcTo(w * 0.5, size, 0, 0, 1, 0, size);
				c.stroke();
			}
		}
	};

	mxCellRenderer.registerShape('cylinder3', CylinderShape3);
	
	// Switch Shape, supports size style
	function SwitchShape()
	{
		mxActor.call(this);
	};

	mxUtils.extend(SwitchShape, mxActor);

	SwitchShape.prototype.redrawPath = function(c, x, y, w, h)
	{
		var curve = 0.5;
		c.moveTo(0, 0);
		c.quadTo(w / 2, h * curve,  w, 0);
		c.quadTo(w * (1 - curve), h / 2, w, h);
		c.quadTo(w / 2, h * (1 - curve), 0, h);
		c.quadTo(w * curve, h / 2, 0, 0);
		c.end();
	};

	mxCellRenderer.registerShape('switch', SwitchShape);

	// Folder Shape, supports tabWidth, tabHeight styles
	function FolderShape()
	{
		mxCylinder.call(this);
	};

	mxUtils.extend(FolderShape, mxCylinder);

	FolderShape.prototype.tabWidth = 60;

	FolderShape.prototype.tabHeight = 20;

	FolderShape.prototype.tabPosition = 'right';

	FolderShape.prototype.arcSize = 0.1;
	
	FolderShape.prototype.isRoundable = function()
	{
		return true;
	};
	
	FolderShape.prototype.paintVertexShape = function(c, x, y, w, h)
	{
		c.translate(x, y);
		
		var dx = Math.max(0, Math.min(w, parseFloat(mxUtils.getValue(this.style, 'tabWidth', this.tabWidth))));
		var dy = Math.max(0, Math.min(h, parseFloat(mxUtils.getValue(this.style, 'tabHeight', this.tabHeight))));
		var tp = mxUtils.getValue(this.style, 'tabPosition', this.tabPosition);
		var rounded = mxUtils.getValue(this.style, 'rounded', false);
		var absArcSize = mxUtils.getValue(this.style, 'absoluteArcSize', false);
		var arcSize = parseFloat(mxUtils.getValue(this.style, 'arcSize', this.arcSize));
		
		if (!absArcSize)
		{
			arcSize = Math.min(w, h) * arcSize;
		}
		
		arcSize = Math.min(arcSize, w * 0.5, (h - dy) * 0.5);
		
		dx = Math.max(dx, arcSize);
		dx = Math.min(w - arcSize, dx);
			
		if (!rounded)
		{
			arcSize = 0;
		}
		
		c.begin();
		
		if (tp == 'left')
		{
			c.moveTo(Math.max(arcSize, 0), dy);
			c.lineTo(Math.max(arcSize, 0), 0);
			c.lineTo(dx, 0);
			c.lineTo(dx, dy);
		}
		// Right is default
		else
		{
			c.moveTo(w - dx, dy);
			c.lineTo(w - dx, 0);
			c.lineTo(w - Math.max(arcSize, 0), 0);
			c.lineTo(w - Math.max(arcSize, 0), dy);
		}
		
		if (rounded)
		{
			c.moveTo(0, arcSize + dy);
			c.arcTo(arcSize, arcSize, 0, 0, 1, arcSize, dy);
			c.lineTo(w - arcSize, dy);
			c.arcTo(arcSize, arcSize, 0, 0, 1, w, arcSize + dy);
			c.lineTo(w, h - arcSize);
			c.arcTo(arcSize, arcSize, 0, 0, 1, w - arcSize, h);
			c.lineTo(arcSize, h);
			c.arcTo(arcSize, arcSize, 0, 0, 1, 0, h - arcSize);
		}
		else
		{
			c.moveTo(0, dy);
			c.lineTo(w, dy);
			c.lineTo(w, h);
			c.lineTo(0, h);
		}
		
		c.close();
		c.fillAndStroke();
		
		c.setShadow(false);
	
		var sym = mxUtils.getValue(this.style, 'folderSymbol', null);
		
		if (sym == 'triangle')
		{
			c.begin();
			c.moveTo(w - 30, dy + 20);
			c.lineTo(w - 20, dy + 10);
			c.lineTo(w - 10, dy + 20);
			c.close();
			c.stroke();
		}
	};

	mxCellRenderer.registerShape('folder', FolderShape);

	//**********************************************************************************************************************************************************
	//UML State shape
	//**********************************************************************************************************************************************************
	function UMLStateShape()
	{
		mxCylinder.call(this);
	};

	mxUtils.extend(UMLStateShape, mxCylinder);

	UMLStateShape.prototype.arcSize = 0.1;

	UMLStateShape.prototype.paintVertexShape = function(c, x, y, w, h)
	{
		c.translate(x, y);
		
		var rounded = mxUtils.getValue(this.style, 'rounded', false);
		var absArcSize = mxUtils.getValue(this.style, 'absoluteArcSize', false);
		var arcSize = parseFloat(mxUtils.getValue(this.style, 'arcSize', this.arcSize));
		var connPoint = mxUtils.getValue(this.style, 'umlStateConnection', null);
		
		if (!absArcSize)
		{
			arcSize = Math.min(w, h) * arcSize;
		}
		
		arcSize = Math.min(arcSize, w * 0.5, h * 0.5);
		
		if (!rounded)
		{
			arcSize = 0;
		}
		
		var dx = 0;
		
		if (connPoint != null)
		{
			dx = 10;
		}
		
		c.begin();
		c.moveTo(dx, arcSize);
		c.arcTo(arcSize, arcSize, 0, 0, 1, dx + arcSize, 0);
		c.lineTo(w - arcSize, 0);
		c.arcTo(arcSize, arcSize, 0, 0, 1, w, arcSize);
		c.lineTo(w, h - arcSize);
		c.arcTo(arcSize, arcSize, 0, 0, 1, w - arcSize, h);
		c.lineTo(dx + arcSize, h);
		c.arcTo(arcSize, arcSize, 0, 0, 1, dx, h - arcSize);
		c.close();
		c.fillAndStroke();
		
		c.setShadow(false);

		var sym = mxUtils.getValue(this.style, 'umlStateSymbol', null);
		
		if (sym == 'collapseState')
		{
			c.roundrect(w - 40, h - 20, 10, 10, 3, 3);
			c.stroke();
			c.roundrect(w - 20, h - 20, 10, 10, 3, 3);
			c.stroke();
			c.begin();
			c.moveTo(w - 30, h - 15);
			c.lineTo(w - 20, h - 15);
			c.stroke();
		}

		if (connPoint == 'connPointRefEntry')
		{
			c.ellipse(0, h * 0.5 - 10, 20, 20);
			c.fillAndStroke();
		}
		else if (connPoint == 'connPointRefExit')
		{
			c.ellipse(0, h * 0.5 - 10, 20, 20);
			c.fillAndStroke();
			
			c.begin();
			c.moveTo(5, h * 0.5 - 5);
			c.lineTo(15, h * 0.5 + 5);
			c.moveTo(15, h * 0.5 - 5);
			c.lineTo(5, h * 0.5 + 5);
			c.stroke();
		}
	};

	UMLStateShape.prototype.getLabelMargins = function(rect)
	{
		if (mxUtils.getValue(this.style, 'boundedLbl', false))
		{
			var connPoint = mxUtils.getValue(this.style, 'umlStateConnection', null);
			
			if (connPoint != null)
			{
				return new mxRectangle(10 * this.scale, 0, 0, 0);
			}
		}
		
		return null;
	};

	mxCellRenderer.registerShape('umlState', UMLStateShape);

	// Smiley face shape used by the mermaid journey renderer.
	// Supports smileyType=happy (default), neutral, sad.
	function SmileyFaceShape()
	{
		mxShape.call(this);
	};

	mxUtils.extend(SmileyFaceShape, mxShape);

	SmileyFaceShape.prototype.featureColor = '#666666';

	SmileyFaceShape.prototype.paintVertexShape = function(c, x, y, w, h)
	{
		var smileyType = mxUtils.getValue(this.style, 'smileyType', 'happy');
		var featureColor = mxUtils.getValue(this.style, 'smileyFeatureColor',
			SmileyFaceShape.prototype.featureColor);

		c.translate(x, y);

		// Face circle uses cell's own fill/stroke + strokeWidth
		var r = Math.min(w, h) / 2;
		c.ellipse(w / 2 - r, h / 2 - r, r * 2, r * 2);
		c.fillAndStroke();

		var s = Math.min(w, h) / 30;
		var cx = w / 2;
		var cy = h / 2;

		// Eyes: r=1.5 circles at (cx±5, cy-5) with fill & stroke = featureColor,
		// stroke-width=2 to match mermaid's stroke-width="2" on the eye circles
		c.setFillColor(featureColor);
		c.setStrokeColor(featureColor);
		c.setStrokeWidth(2 * s);

		var eyeR = 1.5 * s;
		var eyeXOffset = 5 * s;
		var eyeYOffset = 5 * s;

		c.ellipse(cx - eyeXOffset - eyeR, cy - eyeYOffset - eyeR, eyeR * 2, eyeR * 2);
		c.fillAndStroke();
		c.ellipse(cx + eyeXOffset - eyeR, cy - eyeYOffset - eyeR, eyeR * 2, eyeR * 2);
		c.fillAndStroke();

		// Mouth: happy/sad are filled crescents (default mermaid fill = black,
		// stroke = #666 from .mouth CSS), neutral is a grey line
		c.setStrokeWidth(1 * s);
		c.setFillColor('#000000');

		if (smileyType == 'happy')
		{
			var mcx = cx;
			var mcy = cy + 2 * s;

			c.begin();
			c.moveTo(mcx + 7.5 * s, mcy);
			c.arcTo(7.5 * s, 7.5 * s, 0, 1, 1, mcx - 7.5 * s, mcy);
			c.lineTo(mcx - 6.818 * s, mcy);
			c.arcTo(6.818 * s, 6.818 * s, 0, 1, 0, mcx + 6.818 * s, mcy);
			c.close();
			c.fillAndStroke();
		}
		else if (smileyType == 'sad')
		{
			var mcx = cx;
			var mcy = cy + 7 * s;

			c.begin();
			c.moveTo(mcx - 7.5 * s, mcy);
			c.arcTo(7.5 * s, 7.5 * s, 0, 1, 1, mcx + 7.5 * s, mcy);
			c.lineTo(mcx + 6.818 * s, mcy);
			c.arcTo(6.818 * s, 6.818 * s, 0, 1, 0, mcx - 6.818 * s, mcy);
			c.close();
			c.fillAndStroke();
		}
		else
		{
			c.begin();
			c.moveTo(cx - 5 * s, cy + 7 * s);
			c.lineTo(cx + 5 * s, cy + 7 * s);
			c.stroke();
		}
	};

	mxCellRenderer.registerShape('smileyFace', SmileyFaceShape);

	// Card shape
	function CardShape()
	{
		mxActor.call(this);
	};

	mxUtils.extend(CardShape, mxActor);

	CardShape.prototype.size = 30;

	CardShape.prototype.isRoundable = function()
	{
		return true;
	};

	CardShape.prototype.redrawPath = function(c, x, y, w, h)
	{
		var s = Math.max(0, Math.min(w, Math.min(h, parseFloat(mxUtils.getValue(this.style, 'size', this.size)))));
		var arcSize = mxUtils.getValue(this.style, mxConstants.STYLE_ARCSIZE, mxConstants.LINE_ARCSIZE) / 2;
		this.addPoints(c, [new mxPoint(s, 0), new mxPoint(w, 0), new mxPoint(w, h), new mxPoint(0, h), new mxPoint(0, s)],
				this.isRounded, arcSize, true);
		c.end();
	};

	mxCellRenderer.registerShape('card', CardShape);

	/**
	 * Returns the polar form of the given quadratic curve, which is the point
	 * at t for u = v = t and the control point of the part of the curve
	 * between u and v otherwise.
	 */
	function getQuadPolar(q, u, v)
	{
		var a = (1 - u) * (1 - v);
		var b = u * (1 - v) + v * (1 - u);

		return new mxPoint(a * q.p0.x + b * q.c.x + u * v * q.p1.x,
			a * q.p0.y + b * q.c.y + u * v * q.p1.y);
	};

	/**
	 * Adds a closed path that starts at x0, y0 to the given canvas. Each
	 * segment is [x, y] for a line or [cx, cy, x, y] for a quadratic curve to
	 * x, y, and a line back to x0, y0 closes the path. If rounded is true and
	 * arcSize is greater than 0 then the corners between segments whose
	 * tangents are not parallel are rounded with curves that keep the
	 * tangents of the segments. The arc size is reduced to half of a line
	 * and to half of the parameter range of a curve.
	 */
	function addCurvedPath(c, x0, y0, segs, rounded, arcSize)
	{
		if (!rounded || !(arcSize > 0))
		{
			c.moveTo(x0, y0);

			for (var i = 0; i < segs.length; i++)
			{
				var s = segs[i];

				if (s.length == 2)
				{
					c.lineTo(s[0], s[1]);
				}
				else
				{
					c.quadTo(s[0], s[1], s[2], s[3]);
				}
			}

			c.close();
		}
		else
		{
			var last = segs[segs.length - 1];

			if (last[last.length - 2] != x0 || last[last.length - 1] != y0)
			{
				segs = segs.concat([[x0, y0]]);
			}

			// Quadratic curves where lines have the control point in the middle
			var curves = [];
			var p = new mxPoint(x0, y0);

			for (var i = 0; i < segs.length; i++)
			{
				var s = segs[i];
				var pe = new mxPoint(s[s.length - 2], s[s.length - 1]);
				var line = s.length == 2;

				curves.push({p0: p, p1: pe, line: line, corner: false, t0: 0, t1: 0, c: (line) ?
					new mxPoint((p.x + pe.x) / 2, (p.y + pe.y) / 2) :
					new mxPoint(s[0], s[1])});
				p = pe;
			}

			// Finds the corners and the parameters where they are cut off
			for (var i = 0; i < curves.length; i++)
			{
				var q0 = curves[i];
				var q1 = curves[(i + 1) % curves.length];
				var dx0 = q0.p1.x - q0.c.x;
				var dy0 = q0.p1.y - q0.c.y;
				var dx1 = q1.c.x - q1.p0.x;
				var dy1 = q1.c.y - q1.p0.y;
				var d0 = Math.sqrt(dx0 * dx0 + dy0 * dy0);
				var d1 = Math.sqrt(dx1 * dx1 + dy1 * dy1);

				if (Math.abs(dx0 * dy1 - dy0 * dx1) > 1e-6 * d0 * d1)
				{
					q0.corner = true;
					q0.t1 = Math.min(0.5, arcSize / Math.max(1, 2 * d0));
					q1.t0 = Math.min(0.5, arcSize / Math.max(1, 2 * d1));
				}
			}

			p = getQuadPolar(curves[0], curves[0].t0, curves[0].t0);
			c.moveTo(p.x, p.y);

			for (var i = 0; i < curves.length; i++)
			{
				var q0 = curves[i];
				var t = 1 - q0.t1;
				var pe = getQuadPolar(q0, t, t);

				if (q0.line)
				{
					c.lineTo(pe.x, pe.y);
				}
				else
				{
					var pc = getQuadPolar(q0, q0.t0, t);
					c.quadTo(pc.x, pc.y, pe.x, pe.y);
				}

				// Replaces the parts that were cut off with a cubic curve
				// along the tangents of the remaining parts, which is the
				// quadratic curve to the corner point for two lines
				if (q0.corner)
				{
					var q1 = curves[(i + 1) % curves.length];
					var pn = getQuadPolar(q1, q1.t0, q1.t0);
					var c0 = getQuadPolar(q0, t, 1);
					var c1 = getQuadPolar(q1, 0, q1.t0);

					c.curveTo(pe.x + (c0.x - pe.x) * 4 / 3, pe.y + (c0.y - pe.y) * 4 / 3,
						pn.x + (c1.x - pn.x) * 4 / 3, pn.y + (c1.y - pn.y) * 4 / 3, pn.x, pn.y);
				}
			}

			c.close();
		}
	};

	// Tape shape
	function TapeShape()
	{
		mxActor.call(this);
	};

	mxUtils.extend(TapeShape, mxActor);

	TapeShape.prototype.size = 0.4;

	TapeShape.prototype.isRoundable = function()
	{
		return true;
	};

	TapeShape.prototype.redrawPath = function(c, x, y, w, h)
	{
		var dy = h * Math.max(0, Math.min(1, parseFloat(mxUtils.getValue(this.style, 'size', this.size))));
		var fy = 1.4;
		var arcSize = mxUtils.getValue(this.style, mxConstants.STYLE_ARCSIZE, mxConstants.LINE_ARCSIZE) / 2;

		addCurvedPath(c, 0, dy / 2, [[w / 4, dy * fy, w / 2, dy / 2],
			[w * 3 / 4, dy * (1 - fy), w, dy / 2], [w, h - dy / 2],
			[w * 3 / 4, h - dy * fy, w / 2, h - dy / 2],
			[w / 4, h - dy * (1 - fy), 0, h - dy / 2], [0, dy / 2]],
			this.isRounded, arcSize);
		c.end();
	};
	
	TapeShape.prototype.getLabelBounds = function(rect)
	{
		if (mxUtils.getValue(this.style, 'boundedLbl', false))
		{
			var size = mxUtils.getValue(this.style, 'size', this.size);			
			var w = rect.width;
			var h = rect.height;
			
			if (this.direction == null ||
					this.direction == mxConstants.DIRECTION_EAST ||
					this.direction == mxConstants.DIRECTION_WEST)
			{
				var dy = h * size;
				
				return new mxRectangle(rect.x, rect.y + dy, w, h - 2 * dy);
			}
			else
			{
				var dx = w * size;
				
				return new mxRectangle(rect.x + dx, rect.y, w - 2 * dx, h);
			}
		}
		
		return rect;
	};
	
	mxCellRenderer.registerShape('tape', TapeShape);

	// Document shape
	function DocumentShape()
	{
		mxActor.call(this);
	};

	mxUtils.extend(DocumentShape, mxActor);

	DocumentShape.prototype.size = 0.3;

	DocumentShape.prototype.isRoundable = function()
	{
		return true;
	};

	DocumentShape.prototype.getLabelMargins = function(rect)
	{
		if (mxUtils.getValue(this.style, 'boundedLbl', false))
		{
			return new mxRectangle(0, 0, 0, parseFloat(mxUtils.getValue(
				this.style, 'size', this.size)) * rect.height);
		}
		
		return null;
	};

	DocumentShape.prototype.redrawPath = function(c, x, y, w, h)
	{
		var dy = h * Math.max(0, Math.min(1, parseFloat(mxUtils.getValue(this.style, 'size', this.size))));
		var fy = 1.4;
		var arcSize = mxUtils.getValue(this.style, mxConstants.STYLE_ARCSIZE, mxConstants.LINE_ARCSIZE) / 2;

		// Left side ends at the corner if rounded and at dy / 2 as before otherwise
		addCurvedPath(c, 0, 0, [[w, 0], [w, h - dy / 2],
			[w * 3 / 4, h - dy * fy, w / 2, h - dy / 2],
			[w / 4, h - dy * (1 - fy), 0, h - dy / 2],
			[0, (this.isRounded) ? 0 : dy / 2]],
			this.isRounded, arcSize);
		c.end();
	};

	mxCellRenderer.registerShape('document', DocumentShape);

	var cylinderGetCylinderSize = mxCylinder.prototype.getCylinderSize;
	
	mxCylinder.prototype.getCylinderSize = function(x, y, w, h)
	{
		var size = mxUtils.getValue(this.style, 'size');
		
		if (size != null)
		{
			return h * Math.max(0, Math.min(1, size));
		}
		else
		{
			return cylinderGetCylinderSize.apply(this, arguments);
		}
	};
	
	mxCylinder.prototype.getLabelMargins = function(rect)
	{
		if (mxUtils.getValue(this.style, 'boundedLbl', false))
		{
			var size = mxUtils.getValue(this.style, 'size', 0.15) * 2;
			
			return new mxRectangle(0, Math.min(this.maxHeight * this.scale, rect.height * size), 0, 0);
		}
		
		return null;
	};

	CylinderShape3.prototype.getLabelMargins = function(rect)
	{
		if (mxUtils.getValue(this.style, 'boundedLbl', false))
		{
			var size = mxUtils.getValue(this.style, 'size', 15);
			
			if (!mxUtils.getValue(this.style, 'lid', true))
			{
				size /= 2;
			}
			
			return new mxRectangle(0, Math.min(rect.height * this.scale, size * 2 * this.scale), 0, Math.max(0, size * 0.3 * this.scale));
		}
		
		return null;
	};

	FolderShape.prototype.getLabelMargins = function(rect)
	{
		if (mxUtils.getValue(this.style, 'boundedLbl', false))
		{
			var sizeY = mxUtils.getValue(this.style, 'tabHeight', 15) * this.scale;

			if (mxUtils.getValue(this.style, 'labelInHeader', false))
			{
				var sizeX = mxUtils.getValue(this.style, 'tabWidth', 15) * this.scale;
				var sizeY = mxUtils.getValue(this.style, 'tabHeight', 15) * this.scale;
				var rounded = mxUtils.getValue(this.style, 'rounded', false);
				var absArcSize = mxUtils.getValue(this.style, 'absoluteArcSize', false);
				var arcSize = parseFloat(mxUtils.getValue(this.style, 'arcSize', this.arcSize));
				
				if (!absArcSize)
				{
					arcSize = Math.min(rect.width, rect.height) * arcSize;
				}
				
				arcSize = Math.min(arcSize, rect.width * 0.5, (rect.height - sizeY) * 0.5);
					
				if (!rounded)
				{
					arcSize = 0;
				}
	
				if (mxUtils.getValue(this.style, 'tabPosition', this.tabPosition) == 'left')
				{
					return new mxRectangle(arcSize, 0, Math.min(rect.width, rect.width - sizeX), Math.min(rect.height, rect.height - sizeY));
				}
				else
				{
					return new mxRectangle(Math.min(rect.width, rect.width - sizeX), 0, arcSize, Math.min(rect.height, rect.height - sizeY));
				}
			}
			else
			{
				return new mxRectangle(0, Math.min(rect.height, sizeY), 0, 0);
			}
		}
		
		return null;
	};

	UMLStateShape.prototype.getLabelMargins = function(rect)
	{
		if (mxUtils.getValue(this.style, 'boundedLbl', false))
		{
			var connPoint = mxUtils.getValue(this.style, 'umlStateConnection', null);
			
			if (connPoint != null)
			{
				return new mxRectangle(10 * this.scale, 0, 0, 0);
			}
		}
		
		return null;
	};

	NoteShape2.prototype.getLabelMargins = function(rect)
	{
		if (mxUtils.getValue(this.style, 'boundedLbl', false))
		{
			var size = mxUtils.getValue(this.style, 'size', 15);
			
			return new mxRectangle(0, Math.min(rect.height * this.scale, size * this.scale), 0, Math.max(0, size * this.scale));
		}
		
		return null;
	};

	// Parallelogram shape
	function ParallelogramShape()
	{
		mxActor.call(this);
	};

	mxUtils.extend(ParallelogramShape, mxActor);

	ParallelogramShape.prototype.size = 0.2;

	ParallelogramShape.prototype.fixedSize = 20;

	ParallelogramShape.prototype.isRoundable = function()
	{
		return true;
	};

	ParallelogramShape.prototype.redrawPath = function(c, x, y, w, h)
	{
		var fixed = mxUtils.getValue(this.style, 'fixedSize', '0') != '0';

		var dx = (fixed) ? Math.max(0, Math.min(w, parseFloat(mxUtils.getValue(this.style, 'size', this.fixedSize)))) : w * Math.max(0, Math.min(1, parseFloat(mxUtils.getValue(this.style, 'size', this.size))));
		var arcSize = mxUtils.getValue(this.style, mxConstants.STYLE_ARCSIZE, mxConstants.LINE_ARCSIZE) / 2;
		this.addPoints(c, [new mxPoint(0, h), new mxPoint(dx, 0), new mxPoint(w, 0), new mxPoint(w - dx, h)],
				this.isRounded, arcSize, true);
		c.end();
	};

	mxCellRenderer.registerShape('parallelogram', ParallelogramShape);

	// Trapezoid shape
	function TrapezoidShape()
	{
		mxActor.call(this);
	};

	mxUtils.extend(TrapezoidShape, mxActor);

	TrapezoidShape.prototype.size = 0.2;

	TrapezoidShape.prototype.fixedSize = 20;

	TrapezoidShape.prototype.isRoundable = function()
	{
		return true;
	};

	TrapezoidShape.prototype.redrawPath = function(c, x, y, w, h)
	{
		
		var fixed = mxUtils.getValue(this.style, 'fixedSize', '0') != '0';

		var dx = (fixed) ? Math.max(0, Math.min(w * 0.5, parseFloat(mxUtils.getValue(this.style, 'size', this.fixedSize)))) : w * Math.max(0, Math.min(0.5, parseFloat(mxUtils.getValue(this.style, 'size', this.size))));
		var arcSize = mxUtils.getValue(this.style, mxConstants.STYLE_ARCSIZE, mxConstants.LINE_ARCSIZE) / 2;
		this.addPoints(c, [new mxPoint(0, h), new mxPoint(dx, 0), new mxPoint(w - dx, 0), new mxPoint(w, h)],
				this.isRounded, arcSize, true);
	};

	mxCellRenderer.registerShape('trapezoid', TrapezoidShape);

	// Curly Bracket shape
	function CurlyBracketShape()
	{
		mxActor.call(this);
	};

	mxUtils.extend(CurlyBracketShape, mxActor);

	CurlyBracketShape.prototype.size = 0.5;

	CurlyBracketShape.prototype.redrawPath = function(c, x, y, w, h)
	{
		c.setFillColor(null);
		var s = w * Math.max(0, Math.min(1, parseFloat(mxUtils.getValue(this.style, 'size', this.size))));
		var arcSize = mxUtils.getValue(this.style, mxConstants.STYLE_ARCSIZE, mxConstants.LINE_ARCSIZE) / 2;
		this.addPoints(c, [new mxPoint(w, 0), new mxPoint(s, 0), new mxPoint(s, h / 2),
		                   new mxPoint(0, h / 2), new mxPoint(s, h / 2), new mxPoint(s, h),
		                   new mxPoint(w, h)], this.isRounded, arcSize, false);
		c.end();
	};

	mxCellRenderer.registerShape('curlyBracket', CurlyBracketShape);

	// Parallel marker shape
	function ParallelMarkerShape()
	{
		mxActor.call(this);
	};
	mxUtils.extend(ParallelMarkerShape, mxActor);
	ParallelMarkerShape.prototype.redrawPath = function(c, x, y, w, h)
	{
		c.setStrokeWidth(1);
		c.setFillColor(this.stroke);
		var w2 = w / 5;
		c.rect(0, 0, w2, h);
		c.fillAndStroke();
		c.rect(2 * w2, 0, w2, h);
		c.fillAndStroke();
		c.rect(4 * w2, 0, w2, h);
		c.fillAndStroke();
	};

	mxCellRenderer.registerShape('parallelMarker', ParallelMarkerShape);

	/**
	 * Adds handJiggle style (jiggle=n sets jiggle)
	 */
	function HandJiggle(canvas, defaultVariation)
	{
		this.canvas = canvas;
		
		// Avoids "spikes" in the output
		this.canvas.setLineJoin('round');
		this.canvas.setLineCap('round');
		
		this.defaultVariation = defaultVariation;
		
		this.originalLineTo = this.canvas.lineTo;
		this.canvas.lineTo = mxUtils.bind(this, HandJiggle.prototype.lineTo);
		
		this.originalMoveTo = this.canvas.moveTo;
		this.canvas.moveTo = mxUtils.bind(this, HandJiggle.prototype.moveTo);
		
		this.originalClose = this.canvas.close;
		this.canvas.close = mxUtils.bind(this, HandJiggle.prototype.close);
		
		this.originalQuadTo = this.canvas.quadTo;
		this.canvas.quadTo = mxUtils.bind(this, HandJiggle.prototype.quadTo);
		
		this.originalCurveTo = this.canvas.curveTo;
		this.canvas.curveTo = mxUtils.bind(this, HandJiggle.prototype.curveTo);
		
		this.originalArcTo = this.canvas.arcTo;
		this.canvas.arcTo = mxUtils.bind(this, HandJiggle.prototype.arcTo);
	};
	
	// Maximum number of segments per line
	HandJiggle.prototype.maxSegments = 10000;

	HandJiggle.prototype.moveTo = function(endX, endY)
	{
		this.originalMoveTo.apply(this.canvas, arguments);
		this.lastX = endX;
		this.lastY = endY;
		this.firstX = endX;
		this.firstY = endY;
	};
	
	HandJiggle.prototype.close = function()
	{
		if (this.firstX != null && this.firstY != null)
		{
			this.lineTo(this.firstX, this.firstY);
			this.originalClose.apply(this.canvas, arguments);
		}
		
		this.originalClose.apply(this.canvas, arguments);
	};
	
	HandJiggle.prototype.quadTo = function(x1, y1, x2, y2)
	{
		this.originalQuadTo.apply(this.canvas, arguments);
		this.lastX = x2;
		this.lastY = y2;
	};
	
	HandJiggle.prototype.curveTo = function(x1, y1, x2, y2, x3, y3)
	{
		this.originalCurveTo.apply(this.canvas, arguments);
		this.lastX = x3;
		this.lastY = y3;
	};
	
	HandJiggle.prototype.arcTo = function(rx, ry, angle, largeArcFlag, sweepFlag, x, y)
	{
		this.originalArcTo.apply(this.canvas, arguments);
		this.lastX = x;
		this.lastY = y;
	};

	HandJiggle.prototype.lineTo = function(endX, endY)
	{
		// LATER: Check why this.canvas.lastX cannot be used
		if (this.lastX != null && this.lastY != null)
		{
			var dx = Math.abs(endX - this.lastX);
			var dy = Math.abs(endY - this.lastY);
			var dist = Math.sqrt(dx * dx + dy * dy);
			
			if (dist < 2)
			{
				this.originalLineTo.apply(this.canvas, arguments);
				this.lastX = endX;
				this.lastY = endY;
				
				return;
			}
	
			// Limits the number of segments for huge sizes
			var segs = Math.min(Math.round(dist / 10), this.maxSegments);
			var variation = this.defaultVariation;
			
			if (segs < 5)
			{
				segs = 5;
				variation /= 3;
			}
			
			function sign(x)
			{
			    return typeof x === 'number' ? x ? x < 0 ? -1 : 1 : x === x ? 0 : NaN : NaN;
			}
	
			var stepX = sign(endX - this.lastX) * dx / segs;
			var stepY = sign(endY - this.lastY) * dy / segs;
	
			var fx = dx / dist;
			var fy = dy / dist;
	
			for (var s = 0; s < segs; s++)
			{
				var x = stepX * s + this.lastX;
				var y = stepY * s + this.lastY;
	
				var offset = (Math.random() - 0.5) * variation;
				this.originalLineTo.call(this.canvas, x - offset * fy, y - offset * fx);
			}
			
			this.originalLineTo.call(this.canvas, endX, endY);
			this.lastX = endX;
			this.lastY = endY;
		}
		else
		{
			this.originalLineTo.apply(this.canvas, arguments);
			this.lastX = endX;
			this.lastY = endY;
		}
	};
	
	HandJiggle.prototype.destroy = function()
	{
		 this.canvas.lineTo = this.originalLineTo;
		 this.canvas.moveTo = this.originalMoveTo;
		 this.canvas.close = this.originalClose;
		 this.canvas.quadTo = this.originalQuadTo;
		 this.canvas.curveTo = this.originalCurveTo;
		 this.canvas.arcTo = this.originalArcTo;
	};
	
	// Installs hand jiggle for comic and sketch style
	var shapeBeforePaint = mxShape.prototype.beforePaint;
	mxShape.prototype.beforePaint = function(c)
	{
		shapeBeforePaint.apply(this, arguments);
		
		if (c.handJiggle == null)
		{
			c.handJiggle = this.createHandJiggle(c);
		}
	};
	
	var shapeAfterPaint = mxShape.prototype.afterPaint;
	mxShape.prototype.afterPaint = function(c)
	{
		shapeAfterPaint.apply(this, arguments);

		if (c.handJiggle != null)
		{
			c.handJiggle.destroy();
			delete c.handJiggle;
		}
	};

	// Adds the painted bounds to the bounding box for hand-drawn styles as
	// the jiggle overshoots the shape bounds, which would otherwise clip
	// the shape in image exports and fit [jgraph/drawio#5450]
	var shapeUpdateBoundingBox = mxShape.prototype.updateBoundingBox;
	mxShape.prototype.updateBoundingBox = function()
	{
		shapeUpdateBoundingBox.apply(this, arguments);

		if (!this.useSvgBoundingBox && this.boundingBox != null && !this.outline &&
			this.style != null && (mxUtils.getValue(this.style, 'sketch', '0') != '0' ||
			mxUtils.getValue(this.style, 'comic', '0') != '0'))
		{
			var bbox = this.getSvgBoundingBox();

			if (bbox != null)
			{
				// Shadows are CSS filters and not part of the measured
				// bounds (see mxShape.augmentBoundingBox)
				this.augmentShadowBoundingBox(bbox);
				this.boundingBox.add(bbox);
			}
		}
	};

	// Returns a new HandJiggle canvas
	mxShape.prototype.createComicCanvas = function(c)
	{
		return new HandJiggle(c, mxUtils.getValue(this.style, 'jiggle', Editor.sketchDefaultJiggle));
	};
	
	// Overrides to avoid call to rect
	mxShape.prototype.createHandJiggle = function(c)
	{
		if (!this.outline && this.style != null && mxUtils.getValue(this.style, 'comic', '0') != '0')
		{
			return this.createComicCanvas(c);
		}
		
		return null;
	};
	
	// Overrides to avoid call to rect
	var mxRectangleShapeIsHtmlAllowed0 = mxRectangleShape.prototype.isHtmlAllowed;
	mxRectangleShape.prototype.isHtmlAllowed = function()
	{
		return !this.outline && (this.style == null || (mxUtils.getValue(this.style, 'comic', '0') == '0' &&
			mxUtils.getValue(this.style, 'sketch', (urlParams['rough'] == '1') ? '1' : '0') == '0')) &&
			mxRectangleShapeIsHtmlAllowed0.apply(this, arguments);
	};
	
	var mxRectangleShapePaintBackground0 = mxRectangleShape.prototype.paintBackground;
	mxRectangleShape.prototype.paintBackground = function(c, x, y, w, h)
	{
		if (c.handJiggle == null || c.handJiggle.constructor != HandJiggle)
		{
			mxRectangleShapePaintBackground0.apply(this, arguments);
		}
		else
		{
			var events = true;

			if (this.style != null)
			{
				events = mxUtils.getValue(this.style, mxConstants.STYLE_POINTER_EVENTS, '1') == '1';		
			}

			if (events || (this.fill != null && this.fill != mxConstants.NONE) ||
				(this.stroke != null && this.stroke != mxConstants.NONE))
			{
				if (!events && (this.fill == null || this.fill == mxConstants.NONE))
				{
					c.pointerEvents = false;
				}

				c.begin();

				if (this.isRounded)
				{
					var r = 0;

					if (mxUtils.getValue(this.style, mxConstants.STYLE_ABSOLUTE_ARCSIZE, 0) == '1')
					{
						r = Math.min(w / 2, Math.min(h / 2, mxUtils.getValue(this.style,
							mxConstants.STYLE_ARCSIZE, mxConstants.LINE_ARCSIZE) / 2));
					}
					else
					{
						var f = mxUtils.getValue(this.style, mxConstants.STYLE_ARCSIZE,
							mxConstants.RECTANGLE_ROUNDING_FACTOR * 100) / 100;
						r = Math.min(w * f, h * f);
					}

					c.moveTo(x + r, y);
					c.lineTo(x + w - r, y);
					c.quadTo(x + w, y, x + w, y + r);
					c.lineTo(x + w, y + h - r);
					c.quadTo(x + w, y + h, x + w - r, y + h);
					c.lineTo(x + r, y + h);
					c.quadTo(x, y + h, x, y + h - r);
					c.lineTo(x, y + r);
					c.quadTo(x, y, x + r, y);
				}
				else
				{
					c.moveTo(x, y);
					c.lineTo(x + w, y);
					c.lineTo(x + w, y + h);
					c.lineTo(x, y + h);
					c.lineTo(x, y);
				}

				// LATER: Check if close is needed here
				c.close();
				c.end();

				c.fillAndStroke();
			}			
		}
	};
	// End of hand jiggle integration
	
	// Process Shape
	function ProcessShape()
	{
		mxRectangleShape.call(this);
	};

	mxUtils.extend(ProcessShape, mxRectangleShape);

	ProcessShape.prototype.size = 0.1;

	ProcessShape.prototype.fixedSize = false;
	
	ProcessShape.prototype.isHtmlAllowed = function()
	{
		return false;
	};
	ProcessShape.prototype.getLabelBounds = function(rect)
	{
		if (mxUtils.getValue(this.state.style, mxConstants.STYLE_HORIZONTAL, true) ==
			(this.direction == null ||
			this.direction == mxConstants.DIRECTION_EAST ||
			this.direction == mxConstants.DIRECTION_WEST))
		{
			var w = rect.width;
			var h = rect.height;
			var r = new mxRectangle(rect.x, rect.y, w, h);

			var isFixedSize = mxUtils.getValue(this.style, 'fixedSize', this.fixedSize);
			var inset = parseFloat(mxUtils.getValue(this.style, 'size', this.size));
			
			if (isFixedSize)
			{
				inset = Math.max(0, Math.min(w, inset * this.scale));
			}
			else
			{
				inset = w * Math.max(0, Math.min(1, inset));

				if (this.isRounded)
				{
					var f = mxUtils.getValue(this.style, mxConstants.STYLE_ARCSIZE,
						mxConstants.RECTANGLE_ROUNDING_FACTOR * 100) / 100;
					inset = Math.max(inset, Math.min(w * f, h * f));
				}
			}
			
			r.x += Math.round(inset);
			r.width -= Math.round(2 * inset);
			
			return r;
		}
		
		return rect;
	};

	ProcessShape.prototype.paintForeground = function(c, x, y, w, h)
	{
		var isFixedSize = mxUtils.getValue(this.style, 'fixedSize', this.fixedSize);
		var inset = parseFloat(mxUtils.getValue(this.style, 'size', this.size));
		
		if (isFixedSize)
		{
			inset = Math.max(0, Math.min(w, inset));
		}
		else
		{
			inset = w * Math.max(0, Math.min(1, inset));
		}
	
		if (this.isRounded)
		{
			var f = mxUtils.getValue(this.style, mxConstants.STYLE_ARCSIZE,
				mxConstants.RECTANGLE_ROUNDING_FACTOR * 100) / 100;
			inset = Math.max(inset, Math.min(w * f, h * f));
		}
		
		// Crisp rendering of inner lines
		inset = Math.round(inset);
		
		c.begin();
		c.moveTo(x + inset, y);
		c.lineTo(x + inset, y + h);
		c.moveTo(x + w - inset, y);
		c.lineTo(x + w - inset, y + h);
		c.end();
		c.stroke();
		mxRectangleShape.prototype.paintForeground.apply(this, arguments);
	};

	mxCellRenderer.registerShape('process', ProcessShape);
	//Register the same shape with another name for backwards compatibility
	mxCellRenderer.registerShape('process2', ProcessShape);
	
	// Transparent Shape
	function TransparentShape()
	{
		mxRectangleShape.call(this);
	};

	mxUtils.extend(TransparentShape, mxRectangleShape);

	TransparentShape.prototype.paintBackground = function(c, x, y, w, h)
	{
		c.setFillColor(mxConstants.NONE);
		c.rect(x, y, w, h);
		c.fill();
	};

	TransparentShape.prototype.paintForeground = function(c, x, y, w, h) 	{ };

	TransparentShape.prototype.isGlassable = function()
	{
		return false;
	};

	mxCellRenderer.registerShape('transparent', TransparentShape);

	// Callout shape
	function CalloutShape()
	{
		mxActor.call(this);
	};

	mxUtils.extend(CalloutShape, mxHexagon);

	CalloutShape.prototype.size = 30;

	CalloutShape.prototype.position = 0.5;

	CalloutShape.prototype.position2 = 0.5;

	CalloutShape.prototype.base = 20;

	CalloutShape.prototype.getLabelMargins = function()
	{
		return new mxRectangle(0, 0, 0, parseFloat(mxUtils.getValue(
			this.style, 'size', this.size)) * this.scale);
	};

	CalloutShape.prototype.isRoundable = function()
	{
		return true;
	};

	CalloutShape.prototype.redrawPath = function(c, x, y, w, h)
	{
		var arcSize = mxUtils.getValue(this.style, mxConstants.STYLE_ARCSIZE, mxConstants.LINE_ARCSIZE) / 2;
		var s = Math.max(0, Math.min(h, parseFloat(mxUtils.getValue(this.style, 'size', this.size))));
		var dx = w * Math.max(0, Math.min(1, parseFloat(mxUtils.getValue(this.style, 'position', this.position))));
		var dx2 = w * Math.max(0, Math.min(1, parseFloat(mxUtils.getValue(this.style, 'position2', this.position2))));
		var base = Math.max(0, Math.min(w, parseFloat(mxUtils.getValue(this.style, 'base', this.base))));
		
		this.addPoints(c, [new mxPoint(0, 0), new mxPoint(w, 0), new mxPoint(w, h - s),
			new mxPoint(Math.min(w, dx + base), h - s), new mxPoint(dx2, h),
			new mxPoint(Math.max(0, dx), h - s), new mxPoint(0, h - s)],
			this.isRounded, arcSize, true, [4]);
	};

	mxCellRenderer.registerShape('callout', CalloutShape);

	// Wedge callout shape with a freely movable tip
	function WedgeCalloutShape()
	{
		mxActor.call(this);
	};

	mxUtils.extend(WedgeCalloutShape, mxActor);

	WedgeCalloutShape.prototype.tipX = -0.25;

	WedgeCalloutShape.prototype.tipY = 1;

	WedgeCalloutShape.prototype.base = 20;

	// Limits the tip offset relative to width and height to keep
	// bounding boxes finite for untrusted styles
	WedgeCalloutShape.prototype.maxTipOffset = 100;

	WedgeCalloutShape.prototype.isRoundable = function()
	{
		return true;
	};

	// Returns the clamped tip offset relative to width and height
	// as seen from the center of the bubble
	WedgeCalloutShape.prototype.getTipOffset = function()
	{
		var max = this.maxTipOffset;
		var tx = parseFloat(mxUtils.getValue(this.style, 'tipX', this.tipX));
		var ty = parseFloat(mxUtils.getValue(this.style, 'tipY', this.tipY));

		return new mxPoint(Math.max(-max, Math.min(max, (isFinite(tx)) ? tx : this.tipX)),
			Math.max(-max, Math.min(max, (isFinite(ty)) ? ty : this.tipY)));
	};

	// Returns the tail as {points: [base1, tip, base2], index: insertion
	// index in the clockwise bubble path} in local coordinates, or null
	// if the tip is inside of the bubble
	WedgeCalloutShape.prototype.getTailPoints = function(w, h)
	{
		var tip = this.getTipOffset();
		var dx = tip.x * w;
		var dy = tip.y * h;

		if (Math.abs(dx) <= w / 2 && Math.abs(dy) <= h / 2)
		{
			return null;
		}

		var arcSize = mxUtils.getValue(this.style, mxConstants.STYLE_ARCSIZE, mxConstants.LINE_ARCSIZE) / 2;
		var base = parseFloat(mxUtils.getValue(this.style, 'base', this.base));
		base = (isFinite(base)) ? Math.max(0, base) : this.base;
		var inset = (this.isRounded) ? arcSize : 0;
		var tp = new mxPoint(w / 2 + dx, h / 2 + dy);

		if (Math.abs(dx) * h >= Math.abs(dy) * w && dx != 0)
		{
			// Tail exits through the left or right side
			inset = Math.min(inset, h / 2);
			var hb = Math.max(0, Math.min(base, h - 2 * inset)) / 2;
			var ey = h / 2 + dy * (w / 2) / Math.abs(dx);
			ey = Math.max(inset + hb, Math.min(h - inset - hb, ey));

			return (dx > 0) ?
				{points: [new mxPoint(w, ey - hb), tp, new mxPoint(w, ey + hb)], index: 2} :
				{points: [new mxPoint(0, ey + hb), tp, new mxPoint(0, ey - hb)], index: 4};
		}
		else
		{
			// Tail exits through the top or bottom side
			inset = Math.min(inset, w / 2);
			var hb = Math.max(0, Math.min(base, w - 2 * inset)) / 2;
			var ex = w / 2 + dx * (h / 2) / Math.abs(dy);
			ex = Math.max(inset + hb, Math.min(w - inset - hb, ex));

			return (dy > 0) ?
				{points: [new mxPoint(ex + hb, h), tp, new mxPoint(ex - hb, h)], index: 3} :
				{points: [new mxPoint(ex - hb, 0), tp, new mxPoint(ex + hb, 0)], index: 1};
		}
	};

	WedgeCalloutShape.prototype.redrawPath = function(c, x, y, w, h)
	{
		var arcSize = mxUtils.getValue(this.style, mxConstants.STYLE_ARCSIZE, mxConstants.LINE_ARCSIZE) / 2;
		var pts = [new mxPoint(0, 0), new mxPoint(w, 0), new mxPoint(w, h), new mxPoint(0, h)];
		var tail = this.getTailPoints(w, h);
		var exclude = null;

		if (tail != null)
		{
			pts.splice.apply(pts, [tail.index, 0].concat(tail.points));
			exclude = [tail.index, tail.index + 1, tail.index + 2];
		}

		this.addPoints(c, pts, this.isRounded, arcSize, true, exclude);
	};

	// Adds the tail tip to the bounding box so that exports and fit
	// include the tail. Must apply the same transform as
	// mxShape.updateTransform: mirror at the center of the unrotated
	// paint bounds, then rotation by getShapeRotation around that center.
	WedgeCalloutShape.prototype.getShapeBoundingBox = function()
	{
		var bbox = mxShape.prototype.getShapeBoundingBox.apply(this, arguments);

		if (bbox != null && this.bounds != null)
		{
			// Tail points use unscaled coordinates like in redrawPath
			var b = this.createBoundingBox();
			var s = this.scale;
			var w = b.width / s;
			var h = b.height / s;
			var tail = this.getTailPoints(w, h);

			if (tail != null)
			{
				var tp = tail.points[1];
				var cx = b.x + b.width / 2;
				var cy = b.y + b.height / 2;
				var rect = new mxRectangle(
					cx + (tp.x - w / 2) * s * ((this.flipH) ? -1 : 1),
					cy + (tp.y - h / 2) * s * ((this.flipV) ? -1 : 1), 0, 0);
				this.augmentBoundingBox(rect);

				// The miter join at an acute tip extends up to
				// min(miterlimit, 1 / sin(a / 2)) * strokewidth / 2
				// beyond the tip where a is the tip angle (the canvas
				// miterlimit is 10, see mxAbstractCanvas2D.createState)
				var v1x = tail.points[0].x - tp.x;
				var v1y = tail.points[0].y - tp.y;
				var v2x = tail.points[2].x - tp.x;
				var v2y = tail.points[2].y - tp.y;
				var n1 = Math.sqrt(v1x * v1x + v1y * v1y);
				var n2 = Math.sqrt(v2x * v2x + v2y * v2y);

				if (n1 > 0 && n2 > 0)
				{
					var cos = Math.max(-1, Math.min(1, (v1x * v2x + v1y * v2y) / (n1 * n2)));
					var sinHalf = Math.sqrt((1 - cos) / 2);
					var miter = (sinHalf > 0) ? Math.min(10, 1 / sinHalf) : 10;
					rect.grow((miter - 1) * this.strokewidth * this.scale / 2);
				}

				var rot = this.getShapeRotation();

				if (rot != 0)
				{
					rect = mxUtils.getBoundingBox(rect, rot, new mxPoint(cx, cy));
				}

				bbox.add(rect);
			}
		}

		return bbox;
	};

	mxCellRenderer.registerShape('wedgeCallout', WedgeCalloutShape);

	// Step shape
	function StepShape()
	{
		mxActor.call(this);
	};

	mxUtils.extend(StepShape, mxActor);

	StepShape.prototype.size = 0.2;

	StepShape.prototype.fixedSize = 20;

	StepShape.prototype.isRoundable = function()
	{
		return true;
	};

	StepShape.prototype.redrawPath = function(c, x, y, w, h)
	{
		var fixed = mxUtils.getValue(this.style, 'fixedSize', '0') != '0';
		var s = (fixed) ? Math.max(0, Math.min(w, parseFloat(mxUtils.getValue(this.style, 'size', this.fixedSize)))) :
			w * Math.max(0, Math.min(1, parseFloat(mxUtils.getValue(this.style, 'size', this.size))));
		var arcSize = mxUtils.getValue(this.style, mxConstants.STYLE_ARCSIZE, mxConstants.LINE_ARCSIZE) / 2;
		this.addPoints(c, [new mxPoint(0, 0), new mxPoint(w - s, 0), new mxPoint(w, h / 2), new mxPoint(w - s, h),
		                   new mxPoint(0, h), new mxPoint(s, h / 2)], this.isRounded, arcSize, true);
		c.end();
	};

	mxCellRenderer.registerShape('step', StepShape);

	// Hexagon shape
	function HexagonShape()
	{
		mxActor.call(this);
	};

	mxUtils.extend(HexagonShape, mxHexagon);

	HexagonShape.prototype.size = 0.25;

	HexagonShape.prototype.fixedSize = 20;

	HexagonShape.prototype.isRoundable = function()
	{
		return true;
	};
	HexagonShape.prototype.redrawPath = function(c, x, y, w, h)
	{
		var fixed = mxUtils.getValue(this.style, 'fixedSize', '0') != '0';
		var s = (fixed) ? Math.max(0, Math.min(w * 0.5, parseFloat(mxUtils.getValue(this.style, 'size', this.fixedSize)))) :
			w * Math.max(0, Math.min(1, parseFloat(mxUtils.getValue(this.style, 'size', this.size))));
		var arcSize = mxUtils.getValue(this.style, mxConstants.STYLE_ARCSIZE, mxConstants.LINE_ARCSIZE) / 2;
		this.addPoints(c, [new mxPoint(s, 0), new mxPoint(w - s, 0), new mxPoint(w, 0.5 * h), new mxPoint(w - s, h),
		                   new mxPoint(s, h), new mxPoint(0, 0.5 * h)], this.isRounded, arcSize, true);
	};

	mxCellRenderer.registerShape('hexagon', HexagonShape);

	// Plus Shape
	function PlusShape()
	{
		mxRectangleShape.call(this);
	};

	mxUtils.extend(PlusShape, mxRectangleShape);

	PlusShape.prototype.isHtmlAllowed = function()
	{
		return false;
	};

	PlusShape.prototype.paintForeground = function(c, x, y, w, h)
	{
		var border = Math.min(w / 5, h / 5) + 1;
		
		c.begin();
		c.moveTo(x + w / 2, y + border);
		c.lineTo(x + w / 2, y + h - border);
		c.moveTo(x + border, y + h / 2);
		c.lineTo(x + w - border, y + h / 2);
		c.end();
		c.stroke();
		mxRectangleShape.prototype.paintForeground.apply(this, arguments);
	};

	mxCellRenderer.registerShape('plus', PlusShape);
	
	// Overrides painting of rhombus shape to allow for double style
	var mxRhombusPaintVertexShape = mxRhombus.prototype.paintVertexShape;
	mxRhombus.prototype.getLabelBounds = function(rect)
	{
		if (this.style != null && this.style['double'] == 1)
		{
			var margin = (Math.max(2, this.strokewidth + 1) * 2 + parseFloat(
				this.style[mxConstants.STYLE_MARGIN] || 0)) * this.scale;

			return new mxRectangle(rect.x + margin, rect.y + margin,
				rect.width - 2 * margin, rect.height - 2 * margin);
		}

		return rect;
	};
	mxRhombus.prototype.paintVertexShape = function(c, x, y, w, h)
	{
		mxRhombusPaintVertexShape.apply(this, arguments);

		// Stash original bounds; double-handling below mutates x, y, w, h.
		// Indicator shapes of labels have no style.
		var gx = x, gy = y, gw = w, gh = h;

		if (!this.outline && this.style != null && this.style['double'] == 1)
		{
			var margin = Math.max(2, this.strokewidth + 1) * 2 +
				parseFloat(this.style[mxConstants.STYLE_MARGIN] || 0);
			x += margin;
			y += margin;
			w -= 2 * margin;
			h -= 2 * margin;

			if (w > 0 && h > 0)
			{
				c.setShadow(false);

				// Workaround for closure compiler bug where the lines with x and y above
				// are removed if arguments is used as second argument in call below.
				mxRhombusPaintVertexShape.apply(this, [c, x, y, w, h]);
			}
		}

		if (this.glass && !this.outline && this.fill != null && this.fill != mxConstants.NONE)
		{
			this.paintGlassEffect(c, gx, gy, gw, gh, 0);
		}
	};

	// Refactors paintGlassEffect to delegate path drawing to a paintGlassEffectPath hook,
	// allowing non-rectangular shapes (ellipse, rhombus) to provide silhouette-matching paths.
	mxShape.prototype.paintGlassEffect = function(c, x, y, w, h, arc)
	{
		var sw = Math.ceil(this.strokewidth / 2);
		c.setGradient('#ffffff', '#ffffff', x, y, w, h * 0.6, 'south', 0.9, 0.1);
		c.begin();
		this.paintGlassEffectPath(c, x, y, w, h, sw, arc);
		c.close();
		c.fill();
	};

	mxShape.prototype.paintGlassEffectPath = function(c, x, y, w, h, sw, arc)
	{
		arc += 2 * sw;

		if (this.isRounded)
		{
			c.moveTo(x - sw + arc, y - sw);
			c.quadTo(x - sw, y - sw, x - sw, y - sw + arc);
			c.lineTo(x - sw, y + h * 0.4);
			c.quadTo(x + w * 0.5, y + h * 0.7, x + w + sw, y + h * 0.4);
			c.lineTo(x + w + sw, y - sw + arc);
			c.quadTo(x + w + sw, y - sw, x + w + sw - arc, y - sw);
		}
		else
		{
			c.moveTo(x - sw, y - sw);
			c.lineTo(x - sw, y + h * 0.4);
			c.quadTo(x + w * 0.5, y + h * 0.7, x + w + sw, y + h * 0.4);
			c.lineTo(x + w + sw, y - sw);
		}
	};

	// Cubic bezier approximation of the top half of the ellipse, then a wave back through
	// the middle to close the highlight (matches the dip in the rectangular variant).
	mxEllipse.prototype.paintGlassEffectPath = function(c, x, y, w, h, sw, arc)
	{
		var kappa = 0.5522847498;
		var rx = w / 2 + sw;
		var ry = h / 2 + sw;
		var cx = x + w / 2;
		var cy = y + h / 2;

		c.moveTo(cx - rx, cy);
		c.curveTo(cx - rx, cy - ry * kappa, cx - rx * kappa, cy - ry, cx, cy - ry);
		c.curveTo(cx + rx * kappa, cy - ry, cx + rx, cy - ry * kappa, cx + rx, cy);
		c.quadTo(cx, cy + h * 0.2, cx - rx, cy);
	};

	mxRhombus.prototype.paintGlassEffectPath = function(c, x, y, w, h, sw, arc)
	{
		var hw = w / 2;
		var hh = h / 2;
		var arcSize = mxUtils.getValue(this.style, mxConstants.STYLE_ARCSIZE, mxConstants.LINE_ARCSIZE) / 2;

		this.addPoints(c, [new mxPoint(x, y + hh), new mxPoint(x + hw, y), new mxPoint(x + w, y + hh)],
			this.isRounded, arcSize, false);

		c.quadTo(x + hw, y + h * 0.7, x, y + hh);
	};

	var mxEllipsePaintVertexShape = mxEllipse.prototype.paintVertexShape;
	mxEllipse.prototype.paintVertexShape = function(c, x, y, w, h)
	{
		mxEllipsePaintVertexShape.apply(this, arguments);

		if (this.glass && !this.outline && this.fill != null && this.fill != mxConstants.NONE)
		{
			this.paintGlassEffect(c, x, y, w, h, 0);
		}
	};

	// Adds glass support for the paintVertexShape overrides above
	mxEllipse.prototype.isGlassable = function()
	{
		return true;
	};

	mxRhombus.prototype.isGlassable = function()
	{
		return true;
	};

	// CompositeShape
	function ExtendedShape()
	{
		mxRectangleShape.call(this);
	};

	mxUtils.extend(ExtendedShape, mxRectangleShape);

	ExtendedShape.prototype.isHtmlAllowed = function()
	{
		return false;
	};
	ExtendedShape.prototype.getLabelBounds = function(rect)
	{
		if (this.style['double'] == 1)
		{
			var margin = (Math.max(2, this.strokewidth + 1) + parseFloat(
				this.style[mxConstants.STYLE_MARGIN] || 0)) * this.scale;
		
			return new mxRectangle(rect.x + margin, rect.y + margin,
				rect.width - 2 * margin, rect.height - 2 * margin);
		}
		
		return rect;
	};
	
	ExtendedShape.prototype.paintForeground = function(c, x, y, w, h)
	{
		if (this.style != null)
		{
			if (!this.outline && this.style['double'] == 1)
			{
				var margin = Math.max(2, this.strokewidth + 1) + parseFloat(this.style[mxConstants.STYLE_MARGIN] || 0);
				x += margin;
				y += margin;
				w -= 2 * margin;
				h -= 2 * margin;
				
				if (w > 0 && h > 0)
				{
					mxRectangleShape.prototype.paintBackground.apply(this, arguments);
				}
			}
			
			c.setDashed(false);
			
			// Draws the symbols defined in the style. The symbols are
			// numbered from 1...n. Possible postfixes are align,
			// verticalAlign, spacing, arcSpacing, width, height
			var counter = 0;
			var shape = null;
			
			do
			{
				shape = mxCellRenderer.defaultShapes[this.style['symbol' + counter]];
				
				if (shape != null)
				{
					var align = this.style['symbol' + counter + 'Align'];
					var valign = this.style['symbol' + counter + 'VerticalAlign'];
					var width = this.style['symbol' + counter + 'Width'];
					var height = this.style['symbol' + counter + 'Height'];
					var spacing = this.style['symbol' + counter + 'Spacing'] || 0;
					var vspacing = this.style['symbol' + counter + 'VSpacing'] || spacing;
					var arcspacing = this.style['symbol' + counter + 'ArcSpacing'];
					
					if (arcspacing != null)
					{
						var arcSize = this.getArcSize(w + this.strokewidth, h + this.strokewidth) * arcspacing;
						spacing += arcSize;
						vspacing += arcSize;
					}
					
					var x2 = x;
					var y2 = y;
					
					if (align == mxConstants.ALIGN_CENTER)
					{
						x2 += (w - width) / 2;
					}
					else if (align == mxConstants.ALIGN_RIGHT)
					{
						x2 += w - width - spacing;
					}
					else
					{
						x2 += spacing;
					}
					
					if (valign == mxConstants.ALIGN_MIDDLE)
					{
						y2 += (h - height) / 2;
					}
					else if (valign == mxConstants.ALIGN_BOTTOM)
					{
						y2 += h - height - vspacing;
					}
					else
					{
						y2 += vspacing;
					}
					
					c.save();
					
					// Small hack to pass style along into subshape
					var tmp = new shape();
					// TODO: Clone style and override settings (eg. strokewidth)
					tmp.style = this.style;
					shape.prototype.paintVertexShape.call(tmp, c, x2, y2, width, height);
					c.restore();
				}
				
				counter++;
			}
			while (shape != null);
		}
		
		// Paints glass effect
		mxRectangleShape.prototype.paintForeground.apply(this, arguments);
	};

	mxCellRenderer.registerShape('ext', ExtendedShape);
	
	// Tape Shape, supports size style
	function MessageShape()
	{
		mxCylinder.call(this);
	};

	mxUtils.extend(MessageShape, mxCylinder);

	MessageShape.prototype.redrawPath = function(path, x, y, w, h, isForeground)
	{
		if (isForeground)
		{
			path.moveTo(0, 0);
			path.lineTo(w / 2, h / 2);
			path.lineTo(w, 0);
			path.end();
		}
		else
		{
			path.moveTo(0, 0);
			path.lineTo(w, 0);
			path.lineTo(w, h);
			path.lineTo(0, h);
			path.close();
		}
	};

	mxCellRenderer.registerShape('message', MessageShape);
	
	// UML Actor Shape
	function UmlActorShape()
	{
		mxShape.call(this);
	};

	mxUtils.extend(UmlActorShape, mxShape);

	UmlActorShape.prototype.paintBackground = function(c, x, y, w, h)
	{
		c.translate(x, y);

		// Head
		c.ellipse(w / 4, 0, w / 2, h / 4);
		c.fillAndStroke();

		c.begin();
		c.moveTo(w / 2, h / 4);
		c.lineTo(w / 2, 2 * h / 3);
		
		// Arms
		c.moveTo(w / 2, h / 3);
		c.lineTo(0, h / 3);
		c.moveTo(w / 2, h / 3);
		c.lineTo(w, h / 3);
		
		// Legs
		c.moveTo(w / 2, 2 * h / 3);
		c.lineTo(0, h);
		c.moveTo(w / 2, 2 * h / 3);
		c.lineTo(w, h);
		c.end();
		
		c.stroke();
	};

	// Replaces existing actor shape
	mxCellRenderer.registerShape('umlActor', UmlActorShape);
	
	////////////// UML Boundary Shape ///////////////
	function UmlBoundaryShape()
	{
		mxShape.call(this);
	};
	mxUtils.extend(UmlBoundaryShape, mxShape);

	UmlBoundaryShape.prototype.getLabelMargins = function(rect)
	{
		return new mxRectangle(rect.width / 6, 0, 0, 0);
	};

	UmlBoundaryShape.prototype.paintBackground = function(c, x, y, w, h)
	{
		c.translate(x, y);
		
		// Base line
		c.begin();
		c.moveTo(0, h / 4);
		c.lineTo(0, h * 3 / 4);
		c.end();
		c.stroke();
		
		// Horizontal line
		c.begin();
		c.moveTo(0, h / 2);
		c.lineTo(w / 6, h / 2);
		c.end();
		c.stroke();
		
		// Circle
		c.ellipse(w / 6, 0, w * 5 / 6, h);
		c.fillAndStroke();
	};

	mxCellRenderer.registerShape('umlBoundary', UmlBoundaryShape);

	// UML Entity Shape
	function UmlEntityShape()
	{
		mxEllipse.call(this);
	};

	mxUtils.extend(UmlEntityShape, mxEllipse);

	UmlEntityShape.prototype.paintVertexShape = function(c, x, y, w, h)
	{
		mxEllipse.prototype.paintVertexShape.apply(this, arguments);
		
		c.begin();
		c.moveTo(x + w / 8, y + h);
		c.lineTo(x + w * 7 / 8, y + h);
		c.end();
		c.stroke();
	};

	mxCellRenderer.registerShape('umlEntity', UmlEntityShape);

	// UML Destroy Shape
	function UmlDestroyShape()
	{
		mxShape.call(this);
	};

	mxUtils.extend(UmlDestroyShape, mxShape);

	UmlDestroyShape.prototype.paintVertexShape = function(c, x, y, w, h)
	{
		c.translate(x, y);

		c.begin();
		c.moveTo(w, 0);
		c.lineTo(0, h);
		c.moveTo(0, 0);
		c.lineTo(w, h);
		c.end();
		c.stroke();
	};

	mxCellRenderer.registerShape('umlDestroy', UmlDestroyShape);
	
	// UML Control Shape
	function UmlControlShape()
	{
		mxShape.call(this);
	};

	mxUtils.extend(UmlControlShape, mxShape);

	UmlControlShape.prototype.getLabelBounds = function(rect)
	{
		return new mxRectangle(rect.x, rect.y + rect.height / 8, rect.width, rect.height * 7 / 8);
	};

	UmlControlShape.prototype.paintBackground = function(c, x, y, w, h)
	{
		c.translate(x, y);

		// Upper line
		c.begin();
		c.moveTo(w * 3 / 8, h / 8 * 1.1);
		c.lineTo(w * 5 / 8, 0);
		c.end();
		c.stroke();
		
		// Circle
		c.ellipse(0, h / 8, w, h * 7 / 8);
		c.fillAndStroke();
	};
	UmlControlShape.prototype.paintForeground = function(c, x, y, w, h)
	{
		// Lower line
		c.begin();
		c.moveTo(w * 3 / 8, h / 8 * 1.1);
		c.lineTo(w * 5 / 8, h / 4);
		c.end();
		c.stroke();
	};

	// Replaces existing actor shape
	mxCellRenderer.registerShape('umlControl', UmlControlShape);

	// Sequence-diagram participant icon shapes (mermaid `participant Foo
	// @{"type":"boundary"}` etc.). The standalone umlBoundary/umlControl/
	// umlEntity shapes stretch to fill their bounding box, which inside a
	// 150px-wide lifeline header produces a giant ellipse. The seq*
	// variants paint the existing icon at a fixed pixel size centered
	// horizontally so it reads as a small circle (~44 px) above the
	// participant label, matching mermaid v11's drawActorTypeBoundary /
	// drawActorTypeControl / drawActorTypeEntity output.
	function makeSeqIcon(IconCtor, iconSize)
	{
		function S() { mxShape.call(this); };
		mxUtils.extend(S, mxShape);
		S.prototype.iconSize = iconSize;
		S.prototype.paintBackground = function(c, x, y, w, h)
		{
			var size = Math.min(this.iconSize, w, h);
			var cx = x + (w - size) / 2;
			// Some icon shapes override paintVertexShape directly (e.g.
			// UmlEntityShape extends mxEllipse and adds the bottom line
			// in paintVertexShape — it has no paintBackground). Prefer
			// the override when present, fall back to the
			// paintBackground/paintForeground pair otherwise.
			if (IconCtor.prototype.hasOwnProperty('paintVertexShape'))
			{
				IconCtor.prototype.paintVertexShape.call(this, c, cx, y, size, size);
			}
			else
			{
				IconCtor.prototype.paintBackground.call(this, c, cx, y, size, size);
				if (typeof IconCtor.prototype.paintForeground === 'function')
				{
					IconCtor.prototype.paintForeground.call(this, c, cx, y, size, size);
				}
			}
		};
		return S;
	};

	// Mermaid's drawActorTypeBoundary renders a wider non-square icon:
	// a 20-px-tall vertical bar with a 40-px horizontal handler joining
	// it to a 44-px-diameter circle on the right. Total width ≈ 84,
	// total height = circle diameter = 44 (centered vertically). The
	// generic UmlBoundaryShape is a single square cell that bakes the
	// handler at w/6, which collapses the visible handler to ~7 px when
	// hosted inside makeSeqIcon's 44×44 square — visibly different from
	// the ref. The custom shape below mirrors mermaid's proportions.
	function SeqBoundaryShape() { mxShape.call(this); };
	mxUtils.extend(SeqBoundaryShape, mxShape);
	SeqBoundaryShape.prototype.iconSize = 44;
	SeqBoundaryShape.prototype.paintBackground = function(c, x, y, w, h)
	{
		var size = Math.min(this.iconSize, w, h);
		var circleR = size / 2;
		// Handler ~ size*0.9 — close to mermaid's 40 px on a 44 px icon.
		var handlerW = size * 0.9;
		// Bar ~ size*0.45 (mermaid: 20 on 44).
		var barH = size * 0.45;
		// Mermaid centers the CIRCLE on the lifeline (cx = actor.centerX).
		// The bar+handler extend to the LEFT of the circle. Anchor the
		// circle's center on the cell's horizontal center so the lifeline
		// — drawn at x+w/2 by UmlLifeline — passes through the circle's
		// midpoint. Previously the whole shape (bar+handler+circle) was
		// centered on the cell, putting the circle ~handlerW/2 right of
		// the lifeline, which read as misaligned.
		var circleCx = x + w / 2;
		var circleX = circleCx - circleR;
		var cy = y + size / 2;
		// Handler ends just inside the circle's left edge so the line
		// visually meets the circle (mermaid: handler 40 wide, circle r=22,
		// handler-end is ~7 px past circle's left edge).
		var handlerEndX = circleX + handlerW * 0.175;
		var leftX = handlerEndX - handlerW;

		// Vertical bar at the left
		c.begin();
		c.moveTo(leftX, cy - barH / 2);
		c.lineTo(leftX, cy + barH / 2);
		c.end();
		c.stroke();

		// Horizontal handler from bar to circle
		c.begin();
		c.moveTo(leftX, cy);
		c.lineTo(handlerEndX, cy);
		c.end();
		c.stroke();

		// Circle centered on the cell's horizontal center
		c.ellipse(circleX, y, size, size);
		c.fillAndStroke();
	};
	mxCellRenderer.registerShape('seqBoundary', SeqBoundaryShape);
	mxCellRenderer.registerShape('seqControl', makeSeqIcon(UmlControlShape, 44));
	mxCellRenderer.registerShape('seqEntity', makeSeqIcon(UmlEntityShape, 44));

	// Mermaid sequence-diagram queue actor type — horizontal cylinder
	// rendered as a stadium pill with an inner arc on the right showing
	// depth. Mirrors drawActorTypeQueue in mermaid.js: rx = ry/(2.5+h/50)
	// where ry = h/2.
	function SeqQueueShape() { mxShape.call(this); };
	mxUtils.extend(SeqQueueShape, mxShape);
	SeqQueueShape.prototype.paintBackground = function(c, x, y, w, h)
	{
		var ry = h / 2;
		var rx = ry / (2.5 + h / 50);
		c.save();
		c.translate(x, y);

		c.begin();
		c.moveTo(rx, 0);
		c.lineTo(w - rx, 0);
		c.arcTo(rx, ry, 0, 0, 1, w - rx, h);
		c.lineTo(rx, h);
		c.arcTo(rx, ry, 0, 0, 1, rx, 0);
		c.close();
		c.fillAndStroke();
		c.restore();
	};
	SeqQueueShape.prototype.paintForeground = function(c, x, y, w, h)
	{
		// Wrap in save/restore: paintBackground already accumulated a
		// translate(x, y) on the canvas and mxShape.paintVertexShape does
		// NOT save/restore between bg/fg, so without this guard the
		// foreground curve was committed at (2x, 2y) — visible in
		// docs-sequence-32 where the bottom queue's depth indicator
		// landed at y≈355 instead of inside the y=182–247 bottom box.
		var ry = h / 2;
		var rx = ry / (2.5 + h / 50);
		c.save();
		c.translate(x, y);

		c.begin();
		c.moveTo(w - rx, 0);
		c.arcTo(rx, ry, 0, 0, 0, w - rx, h);
		c.stroke();
		c.restore();
	};
	mxCellRenderer.registerShape('seqQueue', SeqQueueShape);

	// Mermaid sequence-diagram collections actor type — two stacked
	// rectangles with the back rect offset by (+6, -6) px (top-right)
	// so the "stack of papers" look extends up-and-to-the-right of the
	// labelled front rect.
	function SeqCollectionsShape() { mxShape.call(this); };
	mxUtils.extend(SeqCollectionsShape, mxShape);
	SeqCollectionsShape.prototype.paintBackground = function(c, x, y, w, h)
	{
		var off = 6;
		c.rect(x + off, y - off, w, h);
		c.fillAndStroke();
		c.rect(x, y, w, h);
		c.fillAndStroke();
	};
	mxCellRenderer.registerShape('seqCollections', SeqCollectionsShape);

	// Mermaid sequence-diagram database actor type — vertical cylinder
	// painted at w/3 size (mirrors mermaid drawActorTypeDatabase: w4 = h3
	// = w/3, rx = w4/2, ry = rx/(2.5+w4/50)). Cylinder centered horizontally;
	// label sits below in the remaining height.
	function SeqDatabaseShape() { mxShape.call(this); };
	mxUtils.extend(SeqDatabaseShape, mxShape);
	SeqDatabaseShape.prototype.paintBackground = function(c, x, y, w, h)
	{
		var iconW = w / 3;
		var iconH = w / 3;
		var rx = iconW / 2;
		var ry = rx / (2.5 + iconW / 50);
		var cx = x + (w - iconW) / 2;

		// Mermaid path: M(0,ry) a(rx,ry,...,w,0) a(rx,ry,...,-w,0) l(0,h-2ry)
		// a(rx,ry,...,w,0) l(0,-(h-2ry)). First two arcs draw the top "lid"
		// (full ellipse), sides + bottom arc complete the cylinder.
		c.translate(cx, y);

		c.begin();
		c.moveTo(0, ry);
		c.arcTo(rx, ry, 0, 0, 0, iconW, ry);
		c.arcTo(rx, ry, 0, 0, 0, 0, ry);
		c.lineTo(0, iconH - ry);
		c.arcTo(rx, ry, 0, 0, 0, iconW, iconH - ry);
		c.lineTo(iconW, ry);
		c.fillAndStroke();
	};
	mxCellRenderer.registerShape('seqDatabase', SeqDatabaseShape);

	// Mermaid sequence-diagram actor (`actor Foo` — stick figure). The
	// stock umlActor stretches with the cell, producing a 75-px-wide
	// head + arms in a 150 px lifeline header. Mermaid renders a fixed
	// ~50 x 60 px stick figure: head circle r=15 at the top, torso 20 px,
	// arms 36 px wide at mid-torso, legs splaying to 17 px below torso.
	function SeqActorStickShape() { mxShape.call(this); };
	mxUtils.extend(SeqActorStickShape, mxShape);
	SeqActorStickShape.prototype.paintBackground = function(c, x, y, w, h)
	{
		var headR = 15;
		var torsoH = 20;
		var armsW = 36;
		var legsH = 15;
		var legsW = 32;
		var iconH = headR * 2 + torsoH + legsH;
		var cx = x + w / 2;
		// Mermaid's stick figure starts ~5 px above the actor cell top
		// (head overflows upward) and ends well above the cell bottom,
		// leaving the bottom band free for the label. Anchor to the top
		// of the cell so callers can size cell.height = iconH + labelH
		// and put the label in the empty bottom — this matches the ref
		// instead of centering the figure (which makes the label
		// overlap the legs when cell.h == iconH).
		var topY = y;
		var headCY = topY + headR;
		var torsoTop = headCY + headR;
		var torsoBot = torsoTop + torsoH;
		var armsY = torsoTop + torsoH / 2;
		var legsBot = torsoBot + legsH;

		c.ellipse(cx - headR, headCY - headR, headR * 2, headR * 2);
		c.fillAndStroke();

		c.begin();
		c.moveTo(cx, torsoTop);
		c.lineTo(cx, torsoBot);
		c.moveTo(cx - armsW / 2, armsY);
		c.lineTo(cx + armsW / 2, armsY);
		c.moveTo(cx, torsoBot);
		c.lineTo(cx - legsW / 2, legsBot);
		c.moveTo(cx, torsoBot);
		c.lineTo(cx + legsW / 2, legsBot);
		c.stroke();
	};
	mxCellRenderer.registerShape('seqActorStick', SeqActorStickShape);

	// UML Lifeline Shape
	function UmlLifeline()
	{
		mxRectangleShape.call(this);
	};

	mxUtils.extend(UmlLifeline, mxRectangleShape);

	UmlLifeline.prototype.size = 40;

	UmlLifeline.prototype.isHtmlAllowed = function()
	{
		return false;
	};

	// lifelineMirror=1 repeats the head (participant box or icon plus a
	// painted copy of the label) at the foot of the cell, so a single
	// lifeline cell renders both participant ends of a UML sequence
	// column. Off by default for backward compatibility.
	UmlLifeline.prototype.isMirrored = function()
	{
		return mxUtils.getValue(this.style, 'lifelineMirror', '0') == '1';
	};

	// Head (and mirrored foot) height. With lifelineMirror=1 the head is
	// clamped to half the cell height so head and foot never overlap.
	UmlLifeline.prototype.getHeadSize = function(h)
	{
		return Math.max(0, Math.min(this.isMirrored() ? h / 2 : h,
			parseFloat(mxUtils.getValue(this.style, 'size', this.size))));
	};

	UmlLifeline.prototype.getLabelBounds = function(rect)
	{
		var size = Math.max(0, Math.min(this.isMirrored() ? rect.height / 2 : rect.height,
			parseFloat(mxUtils.getValue(this.style, 'size', this.size)) * this.scale));

		return new mxRectangle(rect.x, rect.y, rect.width, size);
	};

	UmlLifeline.prototype.paintBackground = function(c, x, y, w, h)
	{
		var size = this.getHeadSize(h);
		var mirror = this.isMirrored();
		var participant = mxUtils.getValue(this.style, 'participant');

		if (participant == null || this.state == null)
		{
			mxRectangleShape.prototype.paintBackground.call(this, c, x, y, w, size);

			if (mirror)
			{
				mxRectangleShape.prototype.paintBackground.call(this, c, x, y + h - size, w, size);
			}
		}
		else
		{
			var ctor = this.state.view.graph.cellRenderer.getShape(participant);

			if (ctor != null && ctor != UmlLifeline)
			{
				var shape = new ctor();
				shape.apply(this.state);
				c.save();
				shape.paintVertexShape(c, x, y, w, size);
				c.restore();

				if (mirror)
				{
					c.save();
					shape.paintVertexShape(c, x, y + h - size, w, size);
					c.restore();
				}
			}
		}

		var lineEnd = mirror ? h - size : h;

		if (size < lineEnd)
		{
			c.setDashed(mxUtils.getValue(this.style, 'lifelineDashed', '1') == '1');

			// Optional color of the line, eg. Mermaid 12's redux themes draw a
			// palette-colored head over a line in the ink color
			var lifelineColor = mxUtils.getValue(this.style, 'lifelineColor', null);

			if (lifelineColor != null)
			{
				c.setStrokeColor(lifelineColor);
			}

			c.begin();
			c.moveTo(x + w / 2, y + size);
			c.lineTo(x + w / 2, y + lineEnd);
			c.end();
			c.stroke();
		}
	};
	UmlLifeline.prototype.paintForeground = function(c, x, y, w, h)
	{
		// When a custom participant shape (seqQueue, seqCollections,
		// seqDatabase, …) is rendering inside the head area, IT owns
		// the outline — overlaying the default rectangle stroke leaves
		// a stray rect around the icon (visible on docs-sequence-32's
		// queue-typed Alice top vs the matching bottom box).
		var participant = mxUtils.getValue(this.style, 'participant');
		var size = this.getHeadSize(h);
		var mirror = this.isMirrored();

		if (participant == null)
		{
			mxRectangleShape.prototype.paintForeground.call(this, c, x, y, w, Math.min(h, size));

			if (mirror)
			{
				mxRectangleShape.prototype.paintForeground.call(this, c, x, y + h - size, w, size);
			}
		}

		if (mirror)
		{
			this.paintMirrorLabel(c, x, y + h - size, w, size);
		}
	};

	// Paints a copy of the cell's label into the mirrored foot box. The
	// regular (editable) label stays in the head via getLabelBounds; the
	// copy follows the style's align/verticalAlign/spacing keys so the
	// foot text lands exactly like the head text (e.g. typed sequence
	// actors use verticalAlign=bottom;spacingBottom=4 to sit below the
	// icon, capsule types center it).
	UmlLifeline.prototype.paintMirrorLabel = function(c, x, y, w, h)
	{
		var label = (this.state != null) ?
			this.state.view.graph.getLabel(this.state.cell) : null;

		// Remember what was painted so the renderer invalidates the shape
		// when only the value changes (see isShapeInvalid override below).
		this.mirrorLabelValue = label;

		if (label == null || label == '')
		{
			return;
		}

		c.setFontColor(mxUtils.getValue(this.style, mxConstants.STYLE_FONTCOLOR, 'black'));
		c.setFontBackgroundColor(mxUtils.getValue(this.style, mxConstants.STYLE_LABEL_BACKGROUNDCOLOR, null));
		var borderWidth = parseFloat(mxUtils.getValue(this.style, mxConstants.STYLE_LABEL_BORDER_WIDTH, 1));
		c.setFontBorderColor((isNaN(borderWidth) || borderWidth > 0) ? mxUtils.getValue(this.style,
			mxConstants.STYLE_LABEL_BORDERCOLOR, null) : null);
		c.setFontBorderWidth(borderWidth);
		c.setFontFamily(mxUtils.getValue(this.style, mxConstants.STYLE_FONTFAMILY, mxConstants.DEFAULT_FONTFAMILY));
		c.setFontSize(parseFloat(mxUtils.getValue(this.style, mxConstants.STYLE_FONTSIZE, mxConstants.DEFAULT_FONTSIZE)));
		c.setFontStyle(parseInt(mxUtils.getValue(this.style, mxConstants.STYLE_FONTSTYLE, 0)));

		var align = mxUtils.getValue(this.style, mxConstants.STYLE_ALIGN, mxConstants.ALIGN_CENTER);
		var valign = mxUtils.getValue(this.style, mxConstants.STYLE_VERTICAL_ALIGN, mxConstants.ALIGN_MIDDLE);
		var spacing = parseInt(mxUtils.getValue(this.style, mxConstants.STYLE_SPACING, 2));
		var spacingTop = parseFloat(mxUtils.getValue(this.style, mxConstants.STYLE_SPACING_TOP, 0)) + spacing;
		var spacingBottom = parseFloat(mxUtils.getValue(this.style, mxConstants.STYLE_SPACING_BOTTOM, 0)) + spacing;
		var spacingLeft = parseFloat(mxUtils.getValue(this.style, mxConstants.STYLE_SPACING_LEFT, 0)) + spacing;
		var spacingRight = parseFloat(mxUtils.getValue(this.style, mxConstants.STYLE_SPACING_RIGHT, 0)) + spacing;

		// Top/bottom anchors carry the same 1 px inset mxText applies to
		// its label bounds, so the copy lines up with a real cell label.
		var tx = (align == mxConstants.ALIGN_LEFT) ? x + spacingLeft :
			((align == mxConstants.ALIGN_RIGHT) ? x + w - spacingRight : x + w / 2);
		var ty = (valign == mxConstants.ALIGN_TOP) ? y + spacingTop + 1 :
			((valign == mxConstants.ALIGN_BOTTOM) ? y + h - spacingBottom - 1 : y + h / 2);

		var wrap = mxUtils.getValue(this.style, mxConstants.STYLE_WHITE_SPACE, null) == 'wrap';
		var format = mxUtils.getValue(this.style, 'html', '0') == '1' ? 'html' : '';

		// Painting the raw label straight onto the canvas bypasses the HTML
		// sanitization the normal label path applies in getLabelValue, so a
		// crafted html=1 label would inject script into the foot copy (XSS).
		// Sanitize here to match the head label; plain text is escaped by
		// the canvas and needs no extra handling. Style elements are scoped
		// as in getLabelValue, as they would apply to the whole document.
		if (format == 'html')
		{
			label = Graph.scopeHtmlStyles(Graph.sanitizeHtml(label));
		}

		c.text(tx, ty, wrap ? w - spacingLeft - spacingRight : 0, 0, label,
			align, valign, wrap, format, null, false, 0, null);
	};

	mxCellRenderer.registerShape('umlLifeline', UmlLifeline);

	// Shape repaints are skipped when only the cell value changes, which
	// would leave the painted foot copy of a lifelineMirror label stale
	// after in-place edits. Only shapes that painted a mirror label carry
	// mirrorLabelValue, so the extra check is a no-op everywhere else.
	var cellRendererIsShapeInvalid = mxCellRenderer.prototype.isShapeInvalid;
	mxCellRenderer.prototype.isShapeInvalid = function(state, shape)
	{
		return cellRendererIsShapeInvalid.apply(this, arguments) ||
			(shape.mirrorLabelValue !== undefined && shape.mirrorLabelValue !=
				state.view.graph.getLabel(state.cell));
	};
	
	// UML Frame Shape
	function UmlFrame()
	{
		mxShape.call(this);
	};

	mxUtils.extend(UmlFrame, mxShape);
	
	UmlFrame.prototype.width = 60;

	UmlFrame.prototype.height = 30;

	UmlFrame.prototype.corner = 10;

	UmlFrame.prototype.configurePointerEvents = function(c)
	{
		var bg = mxUtils.getValue(this.style, mxConstants.STYLE_SWIMLANE_FILLCOLOR, mxConstants.NONE);

		if (this.style != null && (bg == null ||
			bg == mxConstants.NONE || this.opacity == 0 ||
			this.fillOpacity == 0) && mxUtils.getValue(this.style,
			mxConstants.STYLE_POINTER_EVENTS, '1') == '0')
		{
			c.pointerEvents = false;
		}
	};

	UmlFrame.prototype.getLabelMargins = function(rect)
	{
		return new mxRectangle(0, 0,
			rect.width - (parseFloat(mxUtils.getValue(this.style, 'width', this.width) * this.scale)),
			rect.height - (parseFloat(mxUtils.getValue(this.style, 'height', this.height) * this.scale)));
	};

	UmlFrame.prototype.paintBackground = function(c, x, y, w, h)
	{
		var co = this.corner;
		var w0 = Math.min(w, Math.max(co, parseFloat(mxUtils.getValue(this.style, 'width', this.width))));
		var h0 = Math.min(h, Math.max(co * 1.5, parseFloat(mxUtils.getValue(this.style, 'height', this.height))));
		var bg = mxUtils.getValue(this.style, mxConstants.STYLE_SWIMLANE_FILLCOLOR, mxConstants.NONE);
		
		if (bg != mxConstants.NONE)
		{
			c.setFillColor(bg);
			c.rect(x, y, w, h);
			c.fill();
		}
		
		if (this.fill != null && this.fill != mxConstants.NONE && this.gradient && this.gradient != mxConstants.NONE)
		{
			var b = this.getGradientBounds(c, x, y, w, h);
			c.setGradient(this.fill, this.gradient, x, y, w, h, this.gradientDirection);
		}
		else
		{
			c.setFillColor(this.fill);
		}

		// Label part handles events
		c.pointerEvents = true;

		c.begin();
		c.moveTo(x, y);
		c.lineTo(x + w0, y);
		c.lineTo(x + w0, y + Math.max(0, h0 - co * 1.5));
		c.lineTo(x + Math.max(0, w0 - co), y + h0);
		c.lineTo(x, y + h0);
		c.close();
		c.fillAndStroke();

		this.configurePointerEvents(c);
		
		c.begin();
		c.moveTo(x + w0, y);
		c.lineTo(x + w, y);
		c.lineTo(x + w, y + h);
		c.lineTo(x, y + h);
		c.lineTo(x, y + h0);
		c.stroke();
	};

	mxCellRenderer.registerShape('umlFrame', UmlFrame);
		
	mxPerimeter.CenterPerimeter = function (bounds, vertex, next, orthogonal)
	{
		return new mxPoint(bounds.getCenterX(), bounds.getCenterY());
	};
	
	mxStyleRegistry.putValue('centerPerimeter', mxPerimeter.CenterPerimeter);
	
	mxPerimeter.LifelinePerimeter = function (bounds, vertex, next, orthogonal)
	{
		var size = UmlLifeline.prototype.size;
		var max = bounds.y + bounds.height;

		if (vertex != null)
		{
			size = mxUtils.getValue(vertex.style, 'size', size) * vertex.view.scale;

			// Connections stay on the body line, off the mirrored foot box
			if (mxUtils.getValue(vertex.style, 'lifelineMirror', '0') == '1')
			{
				max -= size;
			}
		}

		var px = vertex.view.getPixelSize();
		var sw = (parseFloat(vertex.style[mxConstants.STYLE_STROKEWIDTH] || 1) * vertex.view.scale / 2) - px;

		if (next.x < bounds.getCenterX())
		{
			sw += px;
			sw *= -1;
		}

		return new mxPoint(bounds.getCenterX() + sw, Math.min(max,
				Math.max(bounds.y + size, next.y)));
	};
	
	mxStyleRegistry.putValue('lifelinePerimeter', mxPerimeter.LifelinePerimeter);
	
	mxPerimeter.OrthogonalPerimeter = function (bounds, vertex, next, orthogonal)
	{
		orthogonal = true;
		
		return mxPerimeter.RectanglePerimeter.apply(this, arguments);
	};
	
	mxStyleRegistry.putValue('orthogonalPerimeter', mxPerimeter.OrthogonalPerimeter);

	/**
	 * Returns the topmost (top is true) or bottommost y at which the given
	 * terminal state anchors a connection, by probing its perimeter far above
	 * or below the shape. Works for any perimeter (lifelinePerimeter clamps to
	 * the body below the head, orthogonalPerimeter to the shape bounds) and
	 * returns the shape center for a shape with no perimeter.
	 */
	var getSequenceAnchorY = function(view, terminal, top)
	{
		var far = terminal.getCenterY() + ((top) ? -1e5 : 1e5);
		var pt = view.getPerimeterPoint(terminal, new mxPoint(
			terminal.getCenterX(), far), false);

		return (pt != null) ? pt.y : ((top) ? terminal.y : terminal.y + terminal.height);
	};

	/**
	 * Returns the x for the routed point of a sequence message: the middle
	 * between the two terminals, pushed out of both. A point inside a terminal
	 * that uses an orthogonal perimeter (the activation bar is only 10px wide,
	 * so the middle can land inside it) is projected onto that terminal's top
	 * or bottom edge instead of its side, which would tilt the message.
	 */
	var getSequenceMessageX = function(source, target)
	{
		var x = (source.getCenterX() + target.getCenterX()) / 2;
		var dir = (source.getCenterX() <= target.getCenterX()) ? 1 : -1;

		var clear = function(terminal, side)
		{
			if (x > terminal.x && x < terminal.x + terminal.width)
			{
				var px = terminal.view.getPixelSize();
				x = (side > 0) ? terminal.x + terminal.width + px : terminal.x - px;
			}
		};

		clear(source, dir);
		clear(target, -dir);

		return x;
	};

	/**
	 * Routes a UML sequence message as a horizontal line at the message's own y.
	 *
	 * A message between two floating terminals has no y of its own: the
	 * floating endpoints are resolved against the opposite terminal's center
	 * (see mxGraphView.getNextPoint), so both ends collapse onto that center
	 * line and the message jumps to the vertical center of its terminals on
	 * every connect, reconnect and re-route. This style gives the message a y
	 * and emits it as the single routed point, which both floating endpoints
	 * then resolve against (lifelinePerimeter and orthogonalPerimeter both keep
	 * the y of the next point), so the message stays where it was put.
	 *
	 * The y is taken from, in order of precedence:
	 *
	 * 1. a pinned endpoint (exitX/entryX or a dangling terminal point), since
	 *    the routed point cannot move it and the message would kink,
	 * 2. the single waypoint, where Graph.setSequenceMessageY stores the
	 *    message y (the encoding the mermaid sequence renderer emits),
	 * 3. the middle between the two terminal centers, so a message with no
	 *    stored y (older diagram, cleared waypoints) is at least horizontal.
	 *
	 * For 2. and 3. the y is clamped to the vertical range both terminals can
	 * anchor in, so moving or shortening an activation bar keeps the message
	 * horizontal instead of tilting it towards the clamped end.
	 */
	mxEdgeStyle.SequenceMessage = function(state, source, target, points, result)
	{
		var view = state.view;
		var graph = view.graph;
		var pts = state.absolutePoints;
		var p0 = pts[0];
		var pe = pts[pts.length - 1];

		// A self-call (both ends on one lifeline) is a loop that leaves at the
		// y of the first waypoint (or pinned source) and returns at the y of the
		// last waypoint (or pinned target), at the x of the first waypoint. A
		// loop with more waypoints (eg. a curve) keeps them (see below).
		if (source != null && target != null && graph != null && graph.getSequenceLifeline != null &&
			(points == null || points.length <= 2) &&
			graph.getSequenceLifeline(source.cell) == graph.getSequenceLifeline(target.cell))
		{
			var size = graph.sequenceSelfCallSize * view.scale;
			var first = (points != null && points.length > 0 && points[0] != null) ?
				view.transformControlPoint(state, points[0]) : null;
			var last = (points != null && points.length > 1 && points[points.length - 1] != null) ?
				view.transformControlPoint(state, points[points.length - 1]) : null;
			var y1 = (p0 != null) ? p0.y : ((first != null) ? first.y : source.getCenterY());
			var y2 = (pe != null) ? pe.y : ((last != null) ? last.y : y1 + size);
			var x = (first != null) ? first.x : graph.getSequenceSelfCallPoints(source, y1, y2)[0].x;

			if (isFinite(x) && isFinite(y1) && isFinite(y2))
			{
				result.push(new mxPoint(x, y1));
				result.push(new mxPoint(x, y2));
			}

			return;
		}

		// Hand-routed message (more than one waypoint) or a self-message keeps
		// its waypoints, which are not used at all for a routed edge style
		if ((points != null && points.length > 1) ||
			source == null || target == null || source == target)
		{
			if (points != null)
			{
				for (var i = 0; i < points.length; i++)
				{
					if (points[i] != null)
					{
						result.push(view.transformControlPoint(state, points[i]));
					}
				}
			}

			return;
		}

		// Both ends pinned: the endpoints define the message, nothing to align
		if (p0 != null && pe != null)
		{
			return;
		}

		var y = null;

		if (p0 != null || pe != null)
		{
			var floating = (p0 != null) ? target : source;
			y = (p0 != null) ? p0.y : pe.y;

			// A pinned y out of reach of the floating end gives a straight line
			// (the floating end is clamped towards the pin) instead of a kink
			if (y < getSequenceAnchorY(view, floating, true) ||
				y > getSequenceAnchorY(view, floating, false))
			{
				return;
			}
		}
		else
		{
			var pt = (points != null && points.length > 0 && points[0] != null) ?
				view.transformControlPoint(state, points[0]) : null;

			// Ignores a stored y that is not a number (invalid input)
			y = (pt != null && isFinite(pt.y)) ? pt.y :
				(source.getCenterY() + target.getCenterY()) / 2;

			var top = Math.max(getSequenceAnchorY(view, source, true),
				getSequenceAnchorY(view, target, true));
			var bottom = Math.min(getSequenceAnchorY(view, source, false),
				getSequenceAnchorY(view, target, false));

			// Terminals with no common range give a straight line between them
			if (!(top <= bottom))
			{
				return;
			}

			y = Math.min(bottom, Math.max(top, y));
		}

		if (isFinite(y))
		{
			result.push(new mxPoint(getSequenceMessageX(source, target), y));
		}
	};

	mxStyleRegistry.putValue('sequenceEdgeStyle', mxEdgeStyle.SequenceMessage);

	// The middle handle of a sequence message moves its y, so there are no
	// virtual bends that would add a second waypoint and bend the message
	// (the edge style is set in mxEdgeHandler.refresh before this is called)
	if (typeof mxEdgeHandler !== 'undefined')
	{
		var sequenceCreateVirtualBends = mxEdgeHandler.prototype.createVirtualBends;

		mxEdgeHandler.prototype.createVirtualBends = function()
		{
			return (this.edgeStyle == mxEdgeStyle.SequenceMessage) ? [] :
				sequenceCreateVirtualBends.apply(this, arguments);
		};

		// A message is always straight, so its middle handle is never removed
		// for straightening it (see straightRemoveEnabled), and both corners of
		// a self-call take the x of the dragged corner (the loop is drawn at the
		// x of the first waypoint)
		var sequenceGetPreviewPoints = mxEdgeHandler.prototype.getPreviewPoints;

		mxEdgeHandler.prototype.getPreviewPoints = function(pt, me)
		{
			var straightRemoveEnabled = this.straightRemoveEnabled;
			var result = null;

			if (this.edgeStyle == mxEdgeStyle.SequenceMessage)
			{
				this.straightRemoveEnabled = false;
			}

			try
			{
				result = sequenceGetPreviewPoints.apply(this, arguments);
			}
			finally
			{
				this.straightRemoveEnabled = straightRemoveEnabled;
			}

			if (this.edgeStyle == mxEdgeStyle.SequenceMessage && !this.isSource &&
				!this.isTarget && result != null && result.length == 2 &&
				this.index > 0 && result[this.index - 1] != null &&
				this.graph.isSequenceSelfCall(this.state.cell))
			{
				var x = result[this.index - 1].x;

				// Copies the points, the unchanged one belongs to the geometry
				result = result.map(function(p)
				{
					return (p != null) ? new mxPoint(x, p.y) : p;
				});
			}

			return result;
		};
	}

	mxPerimeter.BackbonePerimeter = function (bounds, vertex, next, orthogonal)
	{
		var px = vertex.view.getPixelSize();
		var sw = (parseFloat(vertex.style[mxConstants.STYLE_STROKEWIDTH] || 1) * vertex.view.scale / 2) - px;
		
		if (vertex.style['backboneSize'] != null)
		{
			sw += (parseFloat(vertex.style['backboneSize']) * vertex.view.scale / 2) - px;
		}
		
		if (vertex.style[mxConstants.STYLE_DIRECTION] == 'south' ||
			vertex.style[mxConstants.STYLE_DIRECTION] == 'north')
		{
			if (next.x < bounds.getCenterX())
			{
				sw += px;
				sw *= -1;
			}
			
			return new mxPoint(bounds.getCenterX() + sw, Math.min(bounds.y + bounds.height,
					Math.max(bounds.y, next.y)));
		}
		else
		{
			if (next.y < bounds.getCenterY())
			{
				sw += px;
				sw *= -1;
			}
			
			return new mxPoint(Math.min(bounds.x + bounds.width, Math.max(bounds.x, next.x)),
				bounds.getCenterY() + sw);
		}
	};
	
	mxStyleRegistry.putValue('backbonePerimeter', mxPerimeter.BackbonePerimeter);

	/**
	 * Returns the outline of the given callout in the given bounds with sharp
	 * corners and the pointer, as painted in CalloutShape.redrawPath and turned
	 * for the direction of the shape.
	 */
	function getCalloutOutline(vertex, bounds)
	{
		var s = vertex.view.scale;
		var direction = mxUtils.getValue(vertex.style, mxConstants.STYLE_DIRECTION, mxConstants.DIRECTION_EAST);
		var vertical = direction == mxConstants.DIRECTION_NORTH || direction == mxConstants.DIRECTION_SOUTH;
		var w = (vertical) ? bounds.height : bounds.width;
		var h = (vertical) ? bounds.width : bounds.height;
		var size = Math.max(0, Math.min(h, parseFloat(mxUtils.getValue(vertex.style, 'size',
			CalloutShape.prototype.size)) * s));
		var dx = w * Math.max(0, Math.min(1, parseFloat(mxUtils.getValue(vertex.style, 'position',
			CalloutShape.prototype.position))));
		var dx2 = w * Math.max(0, Math.min(1, parseFloat(mxUtils.getValue(vertex.style, 'position2',
			CalloutShape.prototype.position2))));
		var base = Math.max(0, Math.min(w, parseFloat(mxUtils.getValue(vertex.style, 'base',
			CalloutShape.prototype.base)) * s));
		var pts = [new mxPoint(0, 0), new mxPoint(w, 0), new mxPoint(w, h - size),
			new mxPoint(Math.min(w, dx + base), h - size), new mxPoint(dx2, h),
			new mxPoint(Math.max(0, dx), h - size), new mxPoint(0, h - size), new mxPoint(0, 0)];
		var rot = (direction == mxConstants.DIRECTION_NORTH) ? 270 :
			((direction == mxConstants.DIRECTION_WEST) ? 180 :
			((direction == mxConstants.DIRECTION_SOUTH) ? 90 : 0));
		var cos = Math.cos(mxUtils.toRadians(rot));
		var sin = Math.sin(mxUtils.toRadians(rot));
		var center = new mxPoint(bounds.getCenterX(), bounds.getCenterY());

		for (var i = 0; i < pts.length; i++)
		{
			pts[i] = mxUtils.getRotatedPoint(new mxPoint(center.x + pts[i].x - w / 2,
				center.y + pts[i].y - h / 2), cos, sin, center);
		}

		return pts;
	};

	// Callout Perimeter
	mxPerimeter.CalloutPerimeter = function (bounds, vertex, next, orthogonal)
	{
		var outline = bounds;
		var s = vertex.view.scale;
		var size = Math.max(0, Math.min(bounds.height, parseFloat(mxUtils.getValue(vertex.style, 'size',
			CalloutShape.prototype.size)) * s));

		// Routes are kept in model units in model coordinates, so the margin,
		// which getDirectedBounds rounds, is rounded in model units instead
		// of screen pixels to not depend on the scale of the validation
		if (vertex.view.modelCoordinates)
		{
			var b = mxUtils.getDirectedBounds(new mxRectangle(0, 0, mxUtils.unscale(bounds.width, s),
				mxUtils.unscale(bounds.height, s)), new mxRectangle(0, 0, 0, mxUtils.unscale(size, s)),
				vertex.style);
			bounds = new mxRectangle(bounds.x + b.x * s, bounds.y + b.y * s, b.width * s, b.height * s);
		}
		else
		{
			bounds = mxUtils.getDirectedBounds(bounds, new mxRectangle(0, 0, 0, size), vertex.style);
		}

		var pt = mxPerimeter.RectanglePerimeter(bounds, vertex, next, orthogonal);

		// Orthogonal ends that are not horizontal or vertical on the body (eg.
		// level with the pointer) or that end in the base of the pointer use the
		// outline with the pointer. Other ends keep the point on the body. Callouts
		// whose body getDirectedBounds moves for a flip are not changed, as the next
		// point is already flipped (see mxGraphView.getPerimeterPoint).
		var direction = mxUtils.getValue(vertex.style, mxConstants.STYLE_DIRECTION, mxConstants.DIRECTION_EAST);
		var flipped = mxUtils.getValue(vertex.style, (direction == mxConstants.DIRECTION_NORTH ||
			direction == mxConstants.DIRECTION_SOUTH) ? mxConstants.STYLE_FLIPH : mxConstants.STYLE_FLIPV, 0) == 1;

		if (orthogonal && pt != null && !flipped)
		{
			var p = getOutlinePerimeterPoint(outline, getCalloutOutline(vertex, outline), next, orthogonal);

			if (p != null && Math.min(Math.abs(p.x - next.x), Math.abs(p.y - next.y)) < 0.01 &&
				Math.max(Math.abs(p.x - pt.x), Math.abs(p.y - pt.y)) > 0.5)
			{
				pt = p;
			}
		}

		return pt;
	};
	
	mxStyleRegistry.putValue('calloutPerimeter', mxPerimeter.CalloutPerimeter);
	
	/**
	 * Returns the point where an edge to the given next point leaves the given
	 * outline in the given bounds. For orthogonal edges, the point is on the
	 * vertical or horizontal line through the next point. If that line does not
	 * reach the outline between the center and the next point (eg. beside the
	 * slanted side of a parallelogram), the point of the outline on the line
	 * that is nearest to the next point is used, and if the line misses the
	 * outline, the point towards the center (the center was used before, which
	 * started the edge inside the shape). The optional range is the extent in
	 * which the vertical and horizontal lines are used (default is the bounds).
	 */
	function getOutlinePerimeterPoint(bounds, points, next, orthogonal, range)
	{
		range = (range != null) ? range : bounds;
		var x = range.x;
		var y = range.y;
		var w = range.width;
		var h = range.height;
		var center = new mxPoint(bounds.getCenterX(), bounds.getCenterY());
		var result = null;

		if (orthogonal)
		{
			var p1 = center.clone();

			if (next.x < x || next.x > x + w)
			{
				p1.y = next.y;
				result = mxUtils.getPerimeterPoint(points, p1, next);

				if (result == null)
				{
					p1.x = (next.x > p1.x) ? x - 1 : x + w + 1;
					result = mxUtils.getPerimeterPoint(points, p1, next);
				}
			}
			else
			{
				p1.x = next.x;
				result = mxUtils.getPerimeterPoint(points, p1, next);

				if (result == null && (next.y < y || next.y > y + h))
				{
					p1.y = (next.y > p1.y) ? y - 1 : y + h + 1;
					result = mxUtils.getPerimeterPoint(points, p1, next);
				}
			}
		}

		return (result != null) ? result : mxUtils.getPerimeterPoint(points, center, next);
	};

	// Parallelogram Perimeter
	mxPerimeter.ParallelogramPerimeter = function (bounds, vertex, next, orthogonal)
	{
		var fixed = mxUtils.getValue(vertex.style, 'fixedSize', '0') != '0';
		var size = (fixed) ? ParallelogramShape.prototype.fixedSize : ParallelogramShape.prototype.size;
		
		if (vertex != null)
		{
			size = mxUtils.getValue(vertex.style, 'size', size);
		}
		
		if (fixed)
		{
			size *= vertex.view.scale;
		}
		
		var x = bounds.x;
		var y = bounds.y;
		var w = bounds.width;
		var h = bounds.height;

		var direction = (vertex != null) ? mxUtils.getValue(
			vertex.style, mxConstants.STYLE_DIRECTION,
			mxConstants.DIRECTION_EAST) : mxConstants.DIRECTION_EAST;
		var vertical = direction == mxConstants.DIRECTION_NORTH ||
			direction == mxConstants.DIRECTION_SOUTH;
		var points;
		
		if (vertical)
		{
			var dy = (fixed) ? Math.max(0, Math.min(h, size)) : h * Math.max(0, Math.min(1, size));
			points = [new mxPoint(x, y), new mxPoint(x + w, y + dy),
						new mxPoint(x + w, y + h), new mxPoint(x, y + h - dy), new mxPoint(x, y)];
		}
		else
		{
			var dx = (fixed) ? Math.max(0, Math.min(w * 0.5, size)) : w * Math.max(0, Math.min(1, size));
			points = [new mxPoint(x + dx, y), new mxPoint(x + w, y),
							new mxPoint(x + w - dx, y + h), new mxPoint(x, y + h), new mxPoint(x + dx, y)];
		}	
		
		return getOutlinePerimeterPoint(bounds, points, next, orthogonal);
	};
	
	mxStyleRegistry.putValue('parallelogramPerimeter', mxPerimeter.ParallelogramPerimeter);
	
	// Trapezoid Perimeter
	mxPerimeter.TrapezoidPerimeter = function (bounds, vertex, next, orthogonal)
	{
		var fixed = mxUtils.getValue(vertex.style, 'fixedSize', '0') != '0';
		var size = (fixed) ? TrapezoidShape.prototype.fixedSize : TrapezoidShape.prototype.size;
		
		if (vertex != null)
		{
			size = mxUtils.getValue(vertex.style, 'size', size);
		}
		
		if (fixed)
		{
			size *= vertex.view.scale;
		}
		
		var x = bounds.x;
		var y = bounds.y;
		var w = bounds.width;
		var h = bounds.height;

		var direction = (vertex != null) ? mxUtils.getValue(
				vertex.style, mxConstants.STYLE_DIRECTION,
				mxConstants.DIRECTION_EAST) : mxConstants.DIRECTION_EAST;
		var points = [];
		
		if (direction == mxConstants.DIRECTION_EAST)
		{
			var dx = (fixed) ? Math.max(0, Math.min(w * 0.5, size)) : w * Math.max(0, Math.min(1, size));
			points = [new mxPoint(x + dx, y), new mxPoint(x + w - dx, y),
						new mxPoint(x + w, y + h), new mxPoint(x, y + h), new mxPoint(x + dx, y)];
		}
		else if (direction == mxConstants.DIRECTION_WEST)
		{
			var dx = (fixed) ? Math.max(0, Math.min(w, size)) : w * Math.max(0, Math.min(1, size));
			points = [new mxPoint(x, y), new mxPoint(x + w, y),
						new mxPoint(x + w - dx, y + h), new mxPoint(x + dx, y + h), new mxPoint(x, y)];
		}
		else if (direction == mxConstants.DIRECTION_NORTH)
		{
			var dy = (fixed) ? Math.max(0, Math.min(h, size)) : h * Math.max(0, Math.min(1, size));
			points = [new mxPoint(x, y + dy), new mxPoint(x + w, y),
						new mxPoint(x + w, y + h), new mxPoint(x, y + h - dy), new mxPoint(x, y + dy)];
		}
		else
		{
			var dy = (fixed) ? Math.max(0, Math.min(h, size)) : h * Math.max(0, Math.min(1, size));
			points = [new mxPoint(x, y), new mxPoint(x + w, y + dy),
						new mxPoint(x + w, y + h - dy), new mxPoint(x, y + h), new mxPoint(x, y)];
		}		

		return getOutlinePerimeterPoint(bounds, points, next, orthogonal);
	};
	
	mxStyleRegistry.putValue('trapezoidPerimeter', mxPerimeter.TrapezoidPerimeter);
	
	// Step Perimeter
	mxPerimeter.StepPerimeter = function (bounds, vertex, next, orthogonal)
	{
		var fixed = mxUtils.getValue(vertex.style, 'fixedSize', '0') != '0';
		var size = (fixed) ? StepShape.prototype.fixedSize : StepShape.prototype.size;
		
		if (vertex != null)
		{
			size = mxUtils.getValue(vertex.style, 'size', size);
		}
		
		if (fixed)
		{
			size *= vertex.view.scale;
		}
		
		var x = bounds.x;
		var y = bounds.y;
		var w = bounds.width;
		var h = bounds.height;

		var cx = bounds.getCenterX();
		var cy = bounds.getCenterY();
		
		var direction = (vertex != null) ? mxUtils.getValue(
				vertex.style, mxConstants.STYLE_DIRECTION,
				mxConstants.DIRECTION_EAST) : mxConstants.DIRECTION_EAST;
		var points;
		
		if (direction == mxConstants.DIRECTION_EAST)
		{
			var dx = (fixed) ? Math.max(0, Math.min(w, size)) : w * Math.max(0, Math.min(1, size));
			points = [new mxPoint(x, y), new mxPoint(x + w - dx, y), new mxPoint(x + w, cy),
							new mxPoint(x + w - dx, y + h), new mxPoint(x, y + h),
							new mxPoint(x + dx, cy), new mxPoint(x, y)];
		}
		else if (direction == mxConstants.DIRECTION_WEST)
		{
			var dx = (fixed) ? Math.max(0, Math.min(w, size)) : w * Math.max(0, Math.min(1, size));
			points = [new mxPoint(x + dx, y), new mxPoint(x + w, y), new mxPoint(x + w - dx, cy),
							new mxPoint(x + w, y + h), new mxPoint(x + dx, y + h),
							new mxPoint(x, cy), new mxPoint(x + dx, y)];
		}
		else if (direction == mxConstants.DIRECTION_NORTH)
		{
			var dy = (fixed) ? Math.max(0, Math.min(h, size)) : h * Math.max(0, Math.min(1, size));
			points = [new mxPoint(x, y + dy), new mxPoint(cx, y), new mxPoint(x + w, y + dy),
							new mxPoint(x + w, y + h), new mxPoint(cx, y + h - dy),
							new mxPoint(x, y + h), new mxPoint(x, y + dy)];
		}
		else
		{
			var dy = (fixed) ? Math.max(0, Math.min(h, size)) : h * Math.max(0, Math.min(1, size));
			points = [new mxPoint(x, y), new mxPoint(cx, y + dy), new mxPoint(x + w, y),
							new mxPoint(x + w, y + h - dy), new mxPoint(cx, y + h),
							new mxPoint(x, y + h - dy), new mxPoint(x, y)];
		}		
		
		return getOutlinePerimeterPoint(bounds, points, next, orthogonal);
	};
	
	mxStyleRegistry.putValue('stepPerimeter', mxPerimeter.StepPerimeter);
	
	// Hexagon Perimeter 2 (keep existing one)
	mxPerimeter.HexagonPerimeter2 = function (bounds, vertex, next, orthogonal)
	{
		var fixed = mxUtils.getValue(vertex.style, 'fixedSize', '0') != '0';
		var size = (fixed) ? HexagonShape.prototype.fixedSize : HexagonShape.prototype.size;
		
		if (vertex != null)
		{
			size = mxUtils.getValue(vertex.style, 'size', size);
		}
		
		if (fixed)
		{
			size *= vertex.view.scale;
		}
		
		var x = bounds.x;
		var y = bounds.y;
		var w = bounds.width;
		var h = bounds.height;

		var cx = bounds.getCenterX();
		var cy = bounds.getCenterY();
		
		var direction = (vertex != null) ? mxUtils.getValue(
			vertex.style, mxConstants.STYLE_DIRECTION,
			mxConstants.DIRECTION_EAST) : mxConstants.DIRECTION_EAST;
		var vertical = direction == mxConstants.DIRECTION_NORTH ||
			direction == mxConstants.DIRECTION_SOUTH;
		var points;
		
		if (vertical)
		{
			var dy = (fixed) ? Math.max(0, Math.min(h, size)) : h * Math.max(0, Math.min(1, size));
			points = [new mxPoint(cx, y), new mxPoint(x + w, y + dy), new mxPoint(x + w, y + h - dy),
							new mxPoint(cx, y + h), new mxPoint(x, y + h - dy),
							new mxPoint(x, y + dy), new mxPoint(cx, y)];
		}
		else
		{
			var dx = (fixed) ? Math.max(0, Math.min(w, size)) : w * Math.max(0, Math.min(1, size));
			points = [new mxPoint(x + dx, y), new mxPoint(x + w - dx, y), new mxPoint(x + w, cy),
						new mxPoint(x + w - dx, y + h), new mxPoint(x + dx, y + h),
						new mxPoint(x, cy), new mxPoint(x + dx, y)];
		}		

		return getOutlinePerimeterPoint(bounds, points, next, orthogonal);
	};
	
	mxStyleRegistry.putValue('hexagonPerimeter2', mxPerimeter.HexagonPerimeter2);

	// Cloud Perimeter
	mxPerimeter.CloudPerimeter = function (bounds, vertex, next, orthogonal)
	{
		// Ends on the outline as painted (perimeter=cloudPerimeter), as the ellipse
		// of ellipse;shape=cloud is far from the bumps of the cloud near its bounds.
		// The orthogonal ranges are the extent of the bumps (see getChannelBounds).
		var points = (vertex != null && vertex.shape != null &&
			vertex.view.graph.getRoundedPolygonOutline != null) ?
			vertex.view.graph.getRoundedPolygonOutline(vertex, bounds) : null;
		var pt = (points != null) ? getOutlinePerimeterPoint(bounds, points, next, orthogonal,
			vertex.view.graph.getOutlineBounds(points)) : null;

		return (pt != null) ? pt : mxPerimeter.EllipsePerimeter.apply(this, arguments);
	};

	mxStyleRegistry.putValue('cloudPerimeter', mxPerimeter.CloudPerimeter);

	// Outline Perimeter
	mxPerimeter.OutlinePerimeter = function (bounds, vertex, next, orthogonal)
	{
		// Ends on the convex hull of what the shape paints (perimeter=outlinePerimeter,
		// see Graph.getPerimeterOutline), or on the bounds if it paints nothing
		var pts = (vertex != null && vertex.view.graph.getPerimeterOutline != null) ?
			vertex.view.graph.getPerimeterOutline(vertex, bounds) : null;
		var pt = null;

		if (pts != null)
		{
			var c = new mxPoint(bounds.getCenterX(), bounds.getCenterY());
			var b = vertex.view.graph.getOutlineBounds(pts);

			if (orthogonal)
			{
				// Uses the extent of the outline as it may not reach the bounds
				// (see getChannelBounds), and the axis from beyond the far side
				// of the outline as the centre may not be inside it on the axis
				var p1 = null;

				if (next.x < b.x || next.x > b.x + b.width)
				{
					p1 = new mxPoint((next.x < c.x) ? b.x + b.width + 1 : b.x - 1, next.y);
				}
				else
				{
					p1 = new mxPoint(next.x, (next.y < c.y) ? b.y + b.height + 1 : b.y - 1);
				}

				pt = mxUtils.getPerimeterPoint(pts, p1, next);
			}

			// Probes with a point on the ray from the centre beyond the outline,
			// which may reach far beyond the bounds (eg. the tail of a callout),
			// as the next point may be on or inside the outline
			var dx = next.x - c.x;
			var dy = next.y - c.y;
			var d = Math.sqrt(dx * dx + dy * dy);

			if (pt == null && d > 0)
			{
				var f = Math.max(2 * (bounds.width + bounds.height),
					Math.max(Math.abs(b.x - c.x), Math.abs(b.x + b.width - c.x)) +
					Math.max(Math.abs(b.y - c.y), Math.abs(b.y + b.height - c.y)) + 1) / d;
				pt = mxUtils.getPerimeterPoint(pts, c, new mxPoint(c.x + dx * f, c.y + dy * f));
			}
		}

		return (pt != null) ? pt : mxPerimeter.RectanglePerimeter.apply(this, arguments);
	};

	mxStyleRegistry.putValue('outlinePerimeter', mxPerimeter.OutlinePerimeter);

	// Provided Interface Shape (aka Lollipop)
	function LollipopShape()
	{
		mxShape.call(this);
	};

	mxUtils.extend(LollipopShape, mxShape);

	LollipopShape.prototype.size = 10;

	LollipopShape.prototype.paintBackground = function(c, x, y, w, h)
	{
		var sz = parseFloat(mxUtils.getValue(this.style, 'size', this.size));
		c.translate(x, y);
		
		c.ellipse((w - sz) / 2, 0, sz, sz);
		c.fillAndStroke();

		c.begin();
		c.moveTo(w / 2, sz);
		c.lineTo(w / 2, h);
		c.end();
		c.stroke();
	};

	mxCellRenderer.registerShape('lollipop', LollipopShape);

	// Required Interface Shape
	function RequiresShape()
	{
		mxShape.call(this);
	};

	mxUtils.extend(RequiresShape, mxShape);

	RequiresShape.prototype.size = 10;

	RequiresShape.prototype.inset = 2;

	RequiresShape.prototype.paintBackground = function(c, x, y, w, h)
	{
		var sz = parseFloat(mxUtils.getValue(this.style, 'size', this.size));
		var inset = parseFloat(mxUtils.getValue(this.style, 'inset', this.inset)) + this.strokewidth;
		c.translate(x, y);

		c.begin();
		c.moveTo(w / 2, sz + inset);
		c.lineTo(w / 2, h);
		c.end();
		c.stroke();
		
		c.begin();
		c.moveTo((w - sz) / 2 - inset, sz / 2);
		c.quadTo((w - sz) / 2 - inset, sz + inset, w / 2, sz + inset);
		c.quadTo((w + sz) / 2 + inset, sz + inset, (w + sz) / 2 + inset, sz / 2);
		c.end();
		c.stroke();
	};

	mxCellRenderer.registerShape('requires', RequiresShape);

	// Required Interface Shape
	function RequiredInterfaceShape()
	{
		mxShape.call(this);
	};

	mxUtils.extend(RequiredInterfaceShape, mxShape);
	
	RequiredInterfaceShape.prototype.paintBackground = function(c, x, y, w, h)
	{
		c.translate(x, y);

		c.begin();
		c.moveTo(0, 0);
		c.quadTo(w, 0, w, h / 2);
		c.quadTo(w, h, 0, h);
		c.end();
		c.stroke();
	};

	mxCellRenderer.registerShape('requiredInterface', RequiredInterfaceShape);

	// Provided and Required Interface Shape
	function ProvidedRequiredInterfaceShape()
	{
		mxShape.call(this);
	};

	mxUtils.extend(ProvidedRequiredInterfaceShape, mxShape);

	ProvidedRequiredInterfaceShape.prototype.inset = 2;

	ProvidedRequiredInterfaceShape.prototype.paintBackground = function(c, x, y, w, h)
	{
		var inset = parseFloat(mxUtils.getValue(this.style, 'inset', this.inset)) + this.strokewidth;
		c.translate(x, y);

		c.ellipse(0, inset, w - 2 * inset, h - 2 * inset);
		c.fillAndStroke();
		
		c.begin();
		c.moveTo(w / 2, 0);
		c.quadTo(w, 0, w, h / 2);
		c.quadTo(w, h, w / 2, h);
		c.end();
		c.stroke();
	};

	mxCellRenderer.registerShape('providedRequiredInterface', ProvidedRequiredInterfaceShape);
		
	// Module shape
	function ModuleShape()
	{
		mxCylinder.call(this);
	};

	mxUtils.extend(ModuleShape, mxCylinder);

	ModuleShape.prototype.jettyWidth = 20;

	ModuleShape.prototype.jettyHeight = 10;

	ModuleShape.prototype.redrawPath = function(path, x, y, w, h, isForeground)
	{
		var dx = parseFloat(mxUtils.getValue(this.style, 'jettyWidth', this.jettyWidth));
		var dy = parseFloat(mxUtils.getValue(this.style, 'jettyHeight', this.jettyHeight));
		var x0 = dx / 2;
		var x1 = x0 + dx / 2;
		var y0 = Math.min(dy, h - dy);
		var y1 = Math.min(y0 + 2 * dy, h - dy);

		if (isForeground)
		{
			path.moveTo(x0, y0);
			path.lineTo(x1, y0);
			path.lineTo(x1, y0 + dy);
			path.lineTo(x0, y0 + dy);
			path.moveTo(x0, y1);
			path.lineTo(x1, y1);
			path.lineTo(x1, y1 + dy);
			path.lineTo(x0, y1 + dy);
			path.end();
		}
		else
		{
			path.moveTo(x0, 0);
			path.lineTo(w, 0);
			path.lineTo(w, h);
			path.lineTo(x0, h);
			path.lineTo(x0, y1 + dy);
			path.lineTo(0, y1 + dy);
			path.lineTo(0, y1);
			path.lineTo(x0, y1);
			path.lineTo(x0, y0 + dy);
			path.lineTo(0, y0 + dy);
			path.lineTo(0, y0);
			path.lineTo(x0, y0);
			path.close();
			path.end();
		}
	};

	mxCellRenderer.registerShape('module', ModuleShape);
	
	// Component shape
	function ComponentShape()
	{
		mxCylinder.call(this);
	};

	mxUtils.extend(ComponentShape, mxCylinder);

	ComponentShape.prototype.jettyWidth = 32;

	ComponentShape.prototype.jettyHeight = 12;

	ComponentShape.prototype.redrawPath = function(path, x, y, w, h, isForeground)
	{
		var dx = parseFloat(mxUtils.getValue(this.style, 'jettyWidth', this.jettyWidth));
		var dy = parseFloat(mxUtils.getValue(this.style, 'jettyHeight', this.jettyHeight));
		var x0 = dx / 2;
		var x1 = x0 + dx / 2;
		var y0 = 0.3 * h - dy / 2;
		var y1 = 0.7 * h - dy / 2;

		if (isForeground)
		{
			path.moveTo(x0, y0);
			path.lineTo(x1, y0);
			path.lineTo(x1, y0 + dy);
			path.lineTo(x0, y0 + dy);
			path.moveTo(x0, y1);
			path.lineTo(x1, y1);
			path.lineTo(x1, y1 + dy);
			path.lineTo(x0, y1 + dy);
			path.end();
		}
		else
		{
			path.moveTo(x0, 0);
			path.lineTo(w, 0);
			path.lineTo(w, h);
			path.lineTo(x0, h);
			path.lineTo(x0, y1 + dy);
			path.lineTo(0, y1 + dy);
			path.lineTo(0, y1);
			path.lineTo(x0, y1);
			path.lineTo(x0, y0 + dy);
			path.lineTo(0, y0 + dy);
			path.lineTo(0, y0);
			path.lineTo(x0, y0);
			path.close();
			path.end();
		}
	};

	mxCellRenderer.registerShape('component', ComponentShape);
	
	// Associative entity derived from rectangle shape
	function AssociativeEntity()
	{
		mxRectangleShape.call(this);
	};

	mxUtils.extend(AssociativeEntity, mxRectangleShape);

	AssociativeEntity.prototype.paintForeground = function(c, x, y, w, h)
	{
		var hw = w / 2;
		var hh = h / 2;
		
		var arcSize = mxUtils.getValue(this.style, mxConstants.STYLE_ARCSIZE, mxConstants.LINE_ARCSIZE) / 2;
		c.begin();
		this.addPoints(c, [new mxPoint(x + hw, y), new mxPoint(x + w, y + hh), new mxPoint(x + hw, y + h),
		     new mxPoint(x, y + hh)], this.isRounded, arcSize, true);
		c.stroke();

		mxRectangleShape.prototype.paintForeground.apply(this, arguments);
	};

	mxCellRenderer.registerShape('associativeEntity', AssociativeEntity);

	// State Shapes derives from double ellipse
	function StateShape()
	{
		mxDoubleEllipse.call(this);
	};

	mxUtils.extend(StateShape, mxDoubleEllipse);

	StateShape.prototype.outerStroke = true;

	StateShape.prototype.paintVertexShape = function(c, x, y, w, h)
	{
		var inset = Math.min(4, Math.min(w / 5, h / 5));
		
		if (w > 0 && h > 0)
		{
			c.ellipse(x + inset, y + inset, w - 2 * inset, h - 2 * inset);
			c.fillAndStroke();
		}
		
		c.setShadow(false);

		if (this.outerStroke)
		{
			c.ellipse(x, y, w, h);
			c.stroke();			
		}
	};

	mxCellRenderer.registerShape('endState', StateShape);

	function StartStateShape()
	{
		StateShape.call(this);
	};

	mxUtils.extend(StartStateShape, StateShape);

	StartStateShape.prototype.outerStroke = false;
	
	mxCellRenderer.registerShape('startState', StartStateShape);

	// Link shape
	function LinkShape()
	{
		mxArrowConnector.call(this);
		this.spacing = 0;
	};

	mxUtils.extend(LinkShape, mxArrowConnector);

	LinkShape.prototype.defaultWidth = 4;
	
	LinkShape.prototype.isOpenEnded = function()
	{
		return true;
	};

	LinkShape.prototype.getEdgeWidth = function()
	{
		return mxUtils.getNumber(this.style, 'width', this.defaultWidth) + Math.max(0, this.strokewidth - 1);
	};
	
	LinkShape.prototype.isArrowRounded = function()
	{
		return this.isRounded;
	};

	// Registers the link shape
	mxCellRenderer.registerShape('link', LinkShape);
	
	// Generic arrow
	function FlexArrowShape()
	{
		mxArrowConnector.call(this);
		this.spacing = 0;
	};

	mxUtils.extend(FlexArrowShape, mxArrowConnector);

	FlexArrowShape.prototype.defaultWidth = 10;

	FlexArrowShape.prototype.defaultArrowWidth = 20;

	FlexArrowShape.prototype.getStartArrowWidth = function()
	{
		return this.getEdgeWidth() + mxUtils.getNumber(this.style, 'startWidth', this.defaultArrowWidth);
	};

	FlexArrowShape.prototype.getEndArrowWidth = function()
	{
		return this.getEdgeWidth() + mxUtils.getNumber(this.style, 'endWidth', this.defaultArrowWidth);;
	};

	FlexArrowShape.prototype.getEdgeWidth = function()
	{
		return mxUtils.getNumber(this.style, 'width', this.defaultWidth) + Math.max(0, this.strokewidth - 1);
	};
	
	// Registers the link shape
	mxCellRenderer.registerShape('flexArrow', FlexArrowShape);
	
	// Manual Input shape
	function ManualInputShape()
	{
		mxActor.call(this);
	};

	mxUtils.extend(ManualInputShape, mxActor);

	ManualInputShape.prototype.size = 30;

	ManualInputShape.prototype.isRoundable = function()
	{
		return true;
	};

	ManualInputShape.prototype.getLabelMargins = function(rect)
	{
		if (mxUtils.getValue(this.style, 'boundedLbl', false))
		{
			var s = parseFloat(mxUtils.getValue(this.style, 'size', this.size)) * this.scale;
			
			return new mxRectangle(0, s, 0, 0);
		}
		
		return null;
	};

	ManualInputShape.prototype.redrawPath = function(c, x, y, w, h)
	{
		var s = Math.min(h, parseFloat(mxUtils.getValue(this.style, 'size', this.size)));
		var arcSize = mxUtils.getValue(this.style, mxConstants.STYLE_ARCSIZE, mxConstants.LINE_ARCSIZE) / 2;
		this.addPoints(c, [new mxPoint(0, h), new mxPoint(0, s), new mxPoint(w, 0), new mxPoint(w, h)],
				this.isRounded, arcSize, true);
		c.end();
	};

	mxCellRenderer.registerShape('manualInput', ManualInputShape);

	// Internal storage
	function InternalStorageShape()
	{
		mxRectangleShape.call(this);
	};

	mxUtils.extend(InternalStorageShape, mxRectangleShape);

	InternalStorageShape.prototype.dx = 20;

	InternalStorageShape.prototype.dy = 20;

	InternalStorageShape.prototype.isHtmlAllowed = function()
	{
		return false;
	};

	InternalStorageShape.prototype.paintForeground = function(c, x, y, w, h)
	{
		mxRectangleShape.prototype.paintForeground.apply(this, arguments);
		var inset = 0;
		
		if (this.isRounded)
		{
			var f = mxUtils.getValue(this.style, mxConstants.STYLE_ARCSIZE,
				mxConstants.RECTANGLE_ROUNDING_FACTOR * 100) / 100;
			inset = Math.max(inset, Math.min(w * f, h * f));
		}
		
		var dx = Math.max(inset, Math.min(w, parseFloat(mxUtils.getValue(this.style, 'dx', this.dx))));
		var dy = Math.max(inset, Math.min(h, parseFloat(mxUtils.getValue(this.style, 'dy', this.dy))));
		
		c.begin();
		c.moveTo(x, y + dy);
		c.lineTo(x + w, y + dy);
		c.end();
		c.stroke();
		
		c.begin();
		c.moveTo(x + dx, y);
		c.lineTo(x + dx, y + h);
		c.end();
		c.stroke();
	};

	mxCellRenderer.registerShape('internalStorage', InternalStorageShape);

	// Internal storage
	function CornerShape()
	{
		mxActor.call(this);
	};

	mxUtils.extend(CornerShape, mxActor);

	CornerShape.prototype.dx = 20;

	CornerShape.prototype.dy = 20;
	
	CornerShape.prototype.isRoundable = function()
	{
		return true;
	};
	
	// Corner
	CornerShape.prototype.redrawPath = function(c, x, y, w, h)
	{
		var dx = Math.max(0, Math.min(w, parseFloat(mxUtils.getValue(this.style, 'dx', this.dx))));
		var dy = Math.max(0, Math.min(h, parseFloat(mxUtils.getValue(this.style, 'dy', this.dy))));
		
		var s = Math.min(w / 2, Math.min(h, parseFloat(mxUtils.getValue(this.style, 'size', this.size))));
		var arcSize = mxUtils.getValue(this.style, mxConstants.STYLE_ARCSIZE, mxConstants.LINE_ARCSIZE) / 2;
		this.addPoints(c, [new mxPoint(0, 0), new mxPoint(w, 0), new mxPoint(w, dy), new mxPoint(dx, dy),
		                   new mxPoint(dx, h), new mxPoint(0, h)], this.isRounded, arcSize, true);
		c.end();
	};

	mxCellRenderer.registerShape('corner', CornerShape);

	// Crossbar shape
	function CrossbarShape()
	{
		mxActor.call(this);
	};

	mxUtils.extend(CrossbarShape, mxActor);
	
	CrossbarShape.prototype.redrawPath = function(c, x, y, w, h)
	{
		c.moveTo(0, 0);
		c.lineTo(0, h);
		c.end();
		
		c.moveTo(w, 0);
		c.lineTo(w, h);
		c.end();
		
		c.moveTo(0, h / 2);
		c.lineTo(w, h / 2);
		c.end();
	};

	mxCellRenderer.registerShape('crossbar', CrossbarShape);

	// Internal storage
	function TeeShape()
	{
		mxActor.call(this);
	};

	mxUtils.extend(TeeShape, mxActor);

	TeeShape.prototype.dx = 20;

	TeeShape.prototype.dy = 20;
	
	TeeShape.prototype.isRoundable = function()
	{
		return true;
	};
	
	// Corner
	TeeShape.prototype.redrawPath = function(c, x, y, w, h)
	{
		var dx = Math.max(0, Math.min(w, parseFloat(mxUtils.getValue(this.style, 'dx', this.dx))));
		var dy = Math.max(0, Math.min(h, parseFloat(mxUtils.getValue(this.style, 'dy', this.dy))));
		var w2 = Math.abs(w - dx) / 2;
		
		var s = Math.min(w / 2, Math.min(h, parseFloat(mxUtils.getValue(this.style, 'size', this.size))));
		var arcSize = mxUtils.getValue(this.style, mxConstants.STYLE_ARCSIZE, mxConstants.LINE_ARCSIZE) / 2;
		this.addPoints(c, [new mxPoint(0, 0), new mxPoint(w, 0), new mxPoint(w, dy), new mxPoint((w + dx) / 2, dy),
		                   new mxPoint((w + dx) / 2, h), new mxPoint((w - dx) / 2, h), new mxPoint((w - dx) / 2, dy),
		                   new mxPoint(0, dy)], this.isRounded, arcSize, true);
		c.end();
	};

	mxCellRenderer.registerShape('tee', TeeShape);

	// Arrow
	function SingleArrowShape()
	{
		mxActor.call(this);
	};

	mxUtils.extend(SingleArrowShape, mxActor);

	SingleArrowShape.prototype.arrowWidth = 0.3;

	SingleArrowShape.prototype.arrowSize = 0.2;

	SingleArrowShape.prototype.isRoundable = function()
	{
		return true;
	};
	
	SingleArrowShape.prototype.redrawPath = function(c, x, y, w, h)
	{
		var aw = h * Math.max(0, Math.min(1, parseFloat(mxUtils.getValue(this.style, 'arrowWidth', this.arrowWidth))));
		var as = w * Math.max(0, Math.min(1, parseFloat(mxUtils.getValue(this.style, 'arrowSize', this.arrowSize))));
		var at = (h - aw) / 2;
		var ab = at + aw;
		
		var arcSize = mxUtils.getValue(this.style, mxConstants.STYLE_ARCSIZE, mxConstants.LINE_ARCSIZE) / 2;
		this.addPoints(c, [new mxPoint(0, at), new mxPoint(w - as, at), new mxPoint(w - as, 0), new mxPoint(w, h / 2),
		                   new mxPoint(w - as, h), new mxPoint(w - as, ab), new mxPoint(0, ab)],
		                   this.isRounded, arcSize, true);
		c.end();
	};

	mxCellRenderer.registerShape('singleArrow', SingleArrowShape);

	// Arrow
	function DoubleArrowShape()
	{
		mxActor.call(this);
	};

	mxUtils.extend(DoubleArrowShape, mxActor);

	DoubleArrowShape.prototype.isRoundable = function()
	{
		return true;
	};
	
	DoubleArrowShape.prototype.redrawPath = function(c, x, y, w, h)
	{
		var aw = h * Math.max(0, Math.min(1, parseFloat(mxUtils.getValue(this.style, 'arrowWidth', SingleArrowShape.prototype.arrowWidth))));
		var as = w * Math.max(0, Math.min(1, parseFloat(mxUtils.getValue(this.style, 'arrowSize', SingleArrowShape.prototype.arrowSize))));
		var at = (h - aw) / 2;
		var ab = at + aw;
		
		var arcSize = mxUtils.getValue(this.style, mxConstants.STYLE_ARCSIZE, mxConstants.LINE_ARCSIZE) / 2;
		this.addPoints(c, [new mxPoint(0, h / 2), new mxPoint(as, 0), new mxPoint(as, at), new mxPoint(w - as, at),
		                   new mxPoint(w - as, 0), new mxPoint(w, h / 2), new mxPoint(w - as, h),
		                   new mxPoint(w - as, ab), new mxPoint(as, ab), new mxPoint(as, h)],
		                   this.isRounded, arcSize, true);
		c.end();
	};

	mxCellRenderer.registerShape('doubleArrow', DoubleArrowShape);

	// Data storage
	function DataStorageShape()
	{
		mxActor.call(this);
	};

	mxUtils.extend(DataStorageShape, mxActor);

	DataStorageShape.prototype.size = 0.1;

	DataStorageShape.prototype.fixedSize = 20;

	DataStorageShape.prototype.isRoundable = function()
	{
		return true;
	};

	DataStorageShape.prototype.redrawPath = function(c, x, y, w, h)
	{
		var fixed = mxUtils.getValue(this.style, 'fixedSize', '0') != '0';
		var s = (fixed) ? Math.max(0, Math.min(w, parseFloat(mxUtils.getValue(this.style, 'size', this.fixedSize)))) :
			w * Math.max(0, Math.min(1, parseFloat(mxUtils.getValue(this.style, 'size', this.size))));
		var arcSize = mxUtils.getValue(this.style, mxConstants.STYLE_ARCSIZE, mxConstants.LINE_ARCSIZE) / 2;

		addCurvedPath(c, s, 0, [[w, 0], [w - s * 2, h / 2, w, h], [s, h],
			[s - s * 2, h / 2, s, 0]], this.isRounded, arcSize);
		c.end();
	};

	mxCellRenderer.registerShape('dataStorage', DataStorageShape);

	// Or
	function OrShape()
	{
		mxActor.call(this);
	};

	mxUtils.extend(OrShape, mxActor);

	OrShape.prototype.isRoundable = function()
	{
		return true;
	};

	OrShape.prototype.redrawPath = function(c, x, y, w, h)
	{
		var arcSize = mxUtils.getValue(this.style, mxConstants.STYLE_ARCSIZE, mxConstants.LINE_ARCSIZE) / 2;

		addCurvedPath(c, 0, 0, [[w, 0, w, h / 2], [w, h, 0, h]],
			this.isRounded, arcSize);
		c.end();
	};

	mxCellRenderer.registerShape('or', OrShape);

	// Xor
	function XorShape()
	{
		mxActor.call(this);
	};

	mxUtils.extend(XorShape, mxActor);

	XorShape.prototype.isRoundable = function()
	{
		return true;
	};

	XorShape.prototype.redrawPath = function(c, x, y, w, h)
	{
		var arcSize = mxUtils.getValue(this.style, mxConstants.STYLE_ARCSIZE, mxConstants.LINE_ARCSIZE) / 2;

		addCurvedPath(c, 0, 0, [[w, 0, w, h / 2], [w, h, 0, h],
			[w / 2, h / 2, 0, 0]], this.isRounded, arcSize);
		c.end();
	};

	mxCellRenderer.registerShape('xor', XorShape);

	// Loop limit
	function LoopLimitShape()
	{
		mxActor.call(this);
	};

	mxUtils.extend(LoopLimitShape, mxActor);

	LoopLimitShape.prototype.size = 20;

	LoopLimitShape.prototype.isRoundable = function()
	{
		return true;
	};

	LoopLimitShape.prototype.redrawPath = function(c, x, y, w, h)
	{
		var s = Math.min(w / 2, Math.min(h, parseFloat(mxUtils.getValue(this.style, 'size', this.size))));
		var arcSize = mxUtils.getValue(this.style, mxConstants.STYLE_ARCSIZE, mxConstants.LINE_ARCSIZE) / 2;
		this.addPoints(c, [new mxPoint(s, 0), new mxPoint(w - s, 0), new mxPoint(w, s * 0.8), new mxPoint(w, h),
		                   new mxPoint(0, h), new mxPoint(0, s * 0.8)], this.isRounded, arcSize, true);
		c.end();
	};

	mxCellRenderer.registerShape('loopLimit', LoopLimitShape);

	// Off page connector
	function OffPageConnectorShape()
	{
		mxActor.call(this);
	};

	mxUtils.extend(OffPageConnectorShape, mxActor);

	OffPageConnectorShape.prototype.size = 3 / 8;

	OffPageConnectorShape.prototype.isRoundable = function()
	{
		return true;
	};
	OffPageConnectorShape.prototype.redrawPath = function(c, x, y, w, h)
	{
		var s = h * Math.max(0, Math.min(1, parseFloat(mxUtils.getValue(this.style, 'size', this.size))));
		var arcSize = mxUtils.getValue(this.style, mxConstants.STYLE_ARCSIZE, mxConstants.LINE_ARCSIZE) / 2;
		this.addPoints(c, [new mxPoint(0, 0), new mxPoint(w, 0), new mxPoint(w, h - s), new mxPoint(w / 2, h),
		                   new mxPoint(0, h - s)], this.isRounded, arcSize, true);
		c.end();
	};

	mxCellRenderer.registerShape('offPageConnector', OffPageConnectorShape);

	// Internal storage
	function TapeDataShape()
	{
		mxEllipse.call(this);
	};

	mxUtils.extend(TapeDataShape, mxEllipse);

	TapeDataShape.prototype.paintVertexShape = function(c, x, y, w, h)
	{
		mxEllipse.prototype.paintVertexShape.apply(this, arguments);
		
		c.begin();
		c.moveTo(x + w / 2, y + h);
		c.lineTo(x + w, y + h);
		c.end();
		c.stroke();
	};

	mxCellRenderer.registerShape('tapeData', TapeDataShape);

	// OrEllipseShape
	function OrEllipseShape()
	{
		mxEllipse.call(this);
	};

	mxUtils.extend(OrEllipseShape, mxEllipse);

	OrEllipseShape.prototype.paintVertexShape = function(c, x, y, w, h)
	{
		mxEllipse.prototype.paintVertexShape.apply(this, arguments);
		
		c.setShadow(false);
		c.begin();
		c.moveTo(x, y + h / 2);
		c.lineTo(x + w, y + h / 2);
		c.end();
		c.stroke();
		
		c.begin();
		c.moveTo(x + w / 2, y);
		c.lineTo(x + w / 2, y + h);
		c.end();
		c.stroke();
	};

	mxCellRenderer.registerShape('orEllipse', OrEllipseShape);

	// SumEllipseShape
	function SumEllipseShape()
	{
		mxEllipse.call(this);
	};

	mxUtils.extend(SumEllipseShape, mxEllipse);

	SumEllipseShape.prototype.paintVertexShape = function(c, x, y, w, h)
	{
		mxEllipse.prototype.paintVertexShape.apply(this, arguments);
		var s2 = 0.145;
		
		c.setShadow(false);
		c.begin();
		c.moveTo(x + w * s2, y + h * s2);
		c.lineTo(x + w * (1 - s2), y + h * (1 - s2));
		c.end();
		c.stroke();
		
		c.begin();
		c.moveTo(x + w * (1 - s2), y + h * s2);
		c.lineTo(x + w * s2, y + h * (1 - s2));
		c.end();
		c.stroke();
	};

	mxCellRenderer.registerShape('sumEllipse', SumEllipseShape);

	// SortShape
	function SortShape()
	{
		mxRhombus.call(this);
	};

	mxUtils.extend(SortShape, mxRhombus);

	SortShape.prototype.paintVertexShape = function(c, x, y, w, h)
	{
		mxRhombus.prototype.paintVertexShape.apply(this, arguments);
		
		c.setShadow(false);
		c.begin();
		c.moveTo(x, y + h / 2);
		c.lineTo(x + w, y + h / 2);
		c.end();
		c.stroke();
	};

	mxCellRenderer.registerShape('sortShape', SortShape);

	// CollateShape
	function CollateShape()
	{
		mxEllipse.call(this);
	};

	mxUtils.extend(CollateShape, mxEllipse);

	CollateShape.prototype.paintVertexShape = function(c, x, y, w, h)
	{
		c.begin();
		c.moveTo(x, y);
		c.lineTo(x + w, y);
		c.lineTo(x + w / 2, y + h / 2);
		c.close();
		c.fillAndStroke();
		
		c.begin();
		c.moveTo(x, y + h);
		c.lineTo(x + w, y + h);
		c.lineTo(x + w / 2, y + h / 2);
		c.close();
		c.fillAndStroke();
	};

	CollateShape.prototype.isGlassable = function()
	{
		return false;
	};

	mxCellRenderer.registerShape('collate', CollateShape);

	// DimensionShape
	function DimensionShape()
	{
		mxEllipse.call(this);
	};

	mxUtils.extend(DimensionShape, mxEllipse);

	DimensionShape.prototype.paintVertexShape = function(c, x, y, w, h)
	{
		var sw = c.state.strokeWidth / 2;
		// Arrow size
		var al = 10 + 2 * sw;
		var cy = y + h - al / 2;
		
		c.begin();
		c.moveTo(x, y);
		c.lineTo(x, y + h);
		c.moveTo(x + sw, cy);
		c.lineTo(x + sw + al, cy - al / 2);
		c.moveTo(x + sw, cy);
		c.lineTo(x + sw + al, cy + al / 2);
		c.moveTo(x + sw, cy);
		c.lineTo(x + w - sw, cy);

		// Opposite side
		c.moveTo(x + w, y);
		c.lineTo(x + w, y + h);
		c.moveTo(x + w - sw, cy);
		c.lineTo(x + w - al - sw, cy - al / 2);
		c.moveTo(x + w - sw, cy);
		c.lineTo(x + w - al - sw, cy + al / 2);
		c.end();
		c.stroke();
	};

	DimensionShape.prototype.isGlassable = function()
	{
		return false;
	};

	mxCellRenderer.registerShape('dimension', DimensionShape);

	// PartialRectangleShape
	function PartialRectangleShape()
	{
		mxEllipse.call(this);
	};

	mxUtils.extend(PartialRectangleShape, mxEllipse);

	PartialRectangleShape.prototype.drawHidden = true;

	PartialRectangleShape.prototype.isGlassable = function()
	{
		return false;
	};

	PartialRectangleShape.prototype.paintVertexShape = function(c, x, y, w, h)
	{
		if (!this.outline)
		{
			c.setStrokeColor(null);
		}

		if (this.style != null)
		{
			var pointerEvents = c.pointerEvents;
			var filled = this.fill != null && this.fill != mxConstants.NONE;
			var events = mxUtils.getValue(this.style, mxConstants.STYLE_POINTER_EVENTS, '1') == '1';
			
			if (!events && !filled)
			{
				c.pointerEvents = false;
			}

			var top = mxUtils.getValue(this.style, 'top', '1') == '1';
			var left = mxUtils.getValue(this.style, 'left', '1') == '1';
			var right = mxUtils.getValue(this.style, 'right', '1') == '1';
			var bottom = mxUtils.getValue(this.style, 'bottom', '1') == '1';

			if (this.drawHidden || filled || this.outline || top || right || bottom || left)
			{
				c.rect(x, y, w, h);
				c.fill();

				c.pointerEvents = pointerEvents;
				c.setStrokeColor(this.stroke);
				c.setLineCap('square');
				c.begin();
				c.moveTo(x, y);
				
				if (this.outline || top)
				{
					c.lineTo(x + w, y);
				}
				else
				{
					c.moveTo(x + w, y);
				}
				
				if (this.outline || right)
				{
					c.lineTo(x + w, y + h);
				}
				else
				{
					c.moveTo(x + w, y + h);
				}
				
				if (this.outline || bottom)
				{
					c.lineTo(x, y + h);
				}
				else
				{
					c.moveTo(x, y + h);
				}
				
				if (this.outline || left)
				{
					c.lineTo(x, y);
				}
				
				c.end();
				c.stroke();
				c.setLineCap('flat');
			}
			else
			{
				c.setStrokeColor(this.stroke);
			}
		}

		// Repaints the table grid lines hidden by the cell fill (see
		// Graph.paintTableCellLines). No-op unless this is a filled table cell.
		if (this.state != null && !this.outline &&
			this.fill != null && this.fill != mxConstants.NONE)
		{
			var graph = this.state.view.graph;

			if (graph.paintTableCellLines != null)
			{
				graph.paintTableCellLines(c, this.state.cell, x, y, w, h,
					this.stroke, this.strokewidth);
			}
		}
	};

	mxCellRenderer.registerShape('partialRectangle', PartialRectangleShape);

	// LineEllipseShape
	function LineEllipseShape()
	{
		mxEllipse.call(this);
	};

	mxUtils.extend(LineEllipseShape, mxEllipse);

	LineEllipseShape.prototype.paintVertexShape = function(c, x, y, w, h)
	{
		mxEllipse.prototype.paintVertexShape.apply(this, arguments);
		
		c.setShadow(false);
		c.begin();
		
		if (mxUtils.getValue(this.style, 'line') == 'vertical')
		{
			c.moveTo(x + w / 2, y);
			c.lineTo(x + w / 2, y + h);
		}
		else
		{
			c.moveTo(x, y + h / 2);
			c.lineTo(x + w, y + h / 2);
		}

		c.end();			
		c.stroke();
	};

	mxCellRenderer.registerShape('lineEllipse', LineEllipseShape);

	// Delay
	function DelayShape()
	{
		mxActor.call(this);
	};

	mxUtils.extend(DelayShape, mxActor);

	DelayShape.prototype.redrawPath = function(c, x, y, w, h)
	{
		var dx = Math.min(w, h / 2);
		c.moveTo(0, 0);
		c.lineTo(w - dx, 0);
		c.quadTo(w, 0, w, h / 2);
		c.quadTo(w, h, w - dx, h);
		c.lineTo(0, h);
		c.close();
		c.end();
	};

	mxCellRenderer.registerShape('delay', DelayShape);

	// Cross Shape
	function CrossShape()
	{
		mxActor.call(this);
	};

	mxUtils.extend(CrossShape, mxActor);

	CrossShape.prototype.size = 0.2;

	CrossShape.prototype.redrawPath = function(c, x, y, w, h)
	{
		var m = Math.min(h, w);
		var size = Math.max(0, Math.min(m, m * parseFloat(mxUtils.getValue(this.style, 'size', this.size))));
		var t = (h - size) / 2;
		var b = t + size;
		var l = (w - size) / 2;
		var r = l + size;
		
		c.moveTo(0, t);
		c.lineTo(l, t);
		c.lineTo(l, 0);
		c.lineTo(r, 0);
		c.lineTo(r, t);
		c.lineTo(w, t);
		c.lineTo(w, b);
		c.lineTo(r, b);
		c.lineTo(r, h);
		c.lineTo(l, h);
		c.lineTo(l, b);
		c.lineTo(0, b);
		c.close();
		c.end();
	};

	mxCellRenderer.registerShape('cross', CrossShape);

	// Display
	function DisplayShape()
	{
		mxActor.call(this);
	};

	mxUtils.extend(DisplayShape, mxActor);

	DisplayShape.prototype.size = 0.25;

	DisplayShape.prototype.redrawPath = function(c, x, y, w, h)
	{
		var dx = Math.min(w, h / 2);
		var s = Math.min(w - dx, Math.max(0, parseFloat(mxUtils.getValue(this.style, 'size', this.size))) * w);
		
		c.moveTo(0, h / 2);
		c.lineTo(s, 0);
		c.lineTo(w - dx, 0);
		c.quadTo(w, 0, w, h / 2);
		c.quadTo(w, h, w - dx, h);
		c.lineTo(s, h);
		c.close();
		c.end();
	};

	mxCellRenderer.registerShape('display', DisplayShape);

	//**********************************************************************************************************************************************************
	//Rectangle v2
	//**********************************************************************************************************************************************************
	/**
	* Extends mxShape.
	*/
	function mxShapeBasicRect2(bounds, fill, stroke, strokewidth)
	{
		mxShape.call(this);
		this.bounds = bounds;
		this.fill = fill;
		this.stroke = stroke;
		this.strokewidth = (strokewidth != null) ? strokewidth : 1;
		this.rectStyle = 'square';
		this.size = 10;
		this.absoluteCornerSize = true;
		this.indent = 2;
		this.rectOutline = 'single';
	};

	/**
	* Extends mxShape.
	*/
	mxUtils.extend(mxShapeBasicRect2, mxActor);

	mxShapeBasicRect2.prototype.cst = {RECT2 : 'mxgraph.basic.rect'};

	mxShapeBasicRect2.prototype.customProperties = [
		{name: 'rectStyle', dispName: 'Style', type: 'enum', defVal:'square',
			enumList:[
				{val:'square', dispName:'Square'},
				{val:'rounded', dispName:'Round'},
				{val:'snip', dispName:'Snip'},
				{val:'invRound', dispName:'Inv. Round'},
				{val:'fold', dispName:'Fold'}
			]},
		{name: 'size', dispName: 'Corner Size', type: 'float', defVal:10},
		{name: 'absoluteCornerSize', dispName: 'Abs. Corner Size', type: 'bool', defVal:true},
		{name: 'indent', dispName:'Indent', type:'float', defVal:2},
		{name: 'rectOutline', dispName: 'Outline', type: 'enum', defVal:'single',
			enumList:[
				{val:'single', dispName:'Single'},
				{val:'double', dispName:'Double'},
				{val:'frame', dispName:'Frame'}
			]},
		{name: 'fillColor2', dispName:'Inside Fill Color', type:'color', defVal:'none'},
		{name: 'gradientColor2', dispName:'Inside Gradient Color', type:'color', defVal:'none'},
		{name: 'gradientDirection2', dispName: 'Inside Gradient Direction', type: 'enum', defVal:'south',
			enumList:[
				{val:'south', dispName:'South'},
				{val:'west', dispName:'West'},
				{val:'north', dispName:'North'},
				{val:'east', dispName:'East'}
		]},
		{name: 'top', dispName:'Top Line', type:'bool', defVal:true},
		{name: 'right', dispName:'Right', type:'bool', defVal:true},
		{name: 'bottom', dispName:'Bottom Line', type:'bool', defVal:true},
		{name: 'left', dispName:'Left ', type:'bool', defVal:true},
		{name: 'topLeftStyle', dispName: 'Top Left Style', type: 'enum', defVal:'default',
		enumList:[
			{val:'default', dispName:'Default'},
			{val:'square', dispName:'Square'},
			{val:'rounded', dispName:'Round'},
			{val:'snip', dispName:'Snip'},
			{val:'invRound', dispName:'Inv. Round'},
			{val:'fold', dispName:'Fold'}
		]},
		{name: 'topRightStyle', dispName: 'Top Right Style', type: 'enum', defVal:'default',
			enumList:[
				{val:'default', dispName:'Default'},
				{val:'square', dispName:'Square'},
				{val:'rounded', dispName:'Round'},
				{val:'snip', dispName:'Snip'},
				{val:'invRound', dispName:'Inv. Round'},
				{val:'fold', dispName:'Fold'}
		]},
		{name: 'bottomRightStyle', dispName: 'Bottom Right Style', type: 'enum', defVal:'default',
			enumList:[
				{val:'default', dispName:'Default'},
				{val:'square', dispName:'Square'},
				{val:'rounded', dispName:'Round'},
				{val:'snip', dispName:'Snip'},
				{val:'invRound', dispName:'Inv. Round'},
				{val:'fold', dispName:'Fold'}
		]},
		{name: 'bottomLeftStyle', dispName: 'Bottom Left Style', type: 'enum', defVal:'default',
			enumList:[
				{val:'default', dispName:'Default'},
				{val:'square', dispName:'Square'},
				{val:'rounded', dispName:'Round'},
				{val:'snip', dispName:'Snip'},
				{val:'invRound', dispName:'Inv. Round'},
				{val:'fold', dispName:'Fold'}
		]},
	];

	/**
	* Function: paintVertexShape
	* 
	* Paints the vertex shape.
	*/
	mxShapeBasicRect2.prototype.paintVertexShape = function(c, x, y, w, h)
	{
		c.translate(x, y);
		this.strictDrawShape(c, 0, 0, w, h);
	}

	//
	mxShapeBasicRect2.prototype.strictDrawShape = function(c, x, y, w, h, os)
	{
		// read styles or optionally override them externally via "os" variable
		var rectStyle =	(os && os.rectStyle) ? os.rectStyle : mxUtils.getValue(this.style, 'rectStyle', this.rectStyle);
		var absoluteCornerSize = (os && os.absoluteCornerSize) ? os.absoluteCornerSize : mxUtils.getValue(this.style, 'absoluteCornerSize', this.absoluteCornerSize);
		var size =	(os && os.size) ? os.size : Math.max(0, Math.min(w, parseFloat(mxUtils.getValue(this.style, 'size', this.size))));
		var rectOutline = (os && os.rectOutline) ? os.rectOutline : mxUtils.getValue(this.style, 'rectOutline', this.rectOutline);
		var indent = (os && os.indent) ? os.indent : Math.max(0, Math.min(w, parseFloat(mxUtils.getValue(this.style, 'indent', this.indent))));
		var dashed = (os && os.dashed) ? os.dashed : mxUtils.getValue(this.style, 'dashed', false);
		var dashPattern = (os && os.dashPattern) ? os.dashPattern : mxUtils.getValue(this.style, 'dashPattern', null);
		var relIndent = (os && os.relIndent) ? os.relIndent : Math.max(0, Math.min(50, indent));
		var top = (os && os.top) ? os.top : mxUtils.getValue(this.style, 'top', true);
		var right = (os && os.right) ? os.right : mxUtils.getValue(this.style, 'right', true);
		var bottom = (os && os.bottom) ? os.bottom : mxUtils.getValue(this.style, 'bottom', true);
		var left = (os && os.left) ? os.left : mxUtils.getValue(this.style, 'left', true);
		var topLeftStyle = (os && os.topLeftStyle) ? os.topLeftStyle : mxUtils.getValue(this.style, 'topLeftStyle', 'default');
		var topRightStyle = (os && os.topRightStyle) ? os.topRightStyle : mxUtils.getValue(this.style, 'topRightStyle', 'default');
		var bottomRightStyle = (os && os.bottomRightStyle) ? os.bottomRightStyle : mxUtils.getValue(this.style, 'bottomRightStyle', 'default');
		var bottomLeftStyle = (os && os.bottomLeftStyle) ? os.bottomLeftStyle : mxUtils.getValue(this.style, 'bottomLeftStyle', 'default');
		var fillColor = (os && os.fillColor) ? os.fillColor : mxUtils.getValue(this.style, 'fillColor', '#ffffff');
		var strokeColor = (os && os.strokeColor) ? os.strokeColor : mxUtils.getValue(this.style, 'strokeColor', '#000000');
		var strokeWidth = (os && os.strokeWidth) ? os.strokeWidth : mxUtils.getValue(this.style, 'strokeWidth', '1');
		var fillColor2 = (os && os.fillColor2) ? os.fillColor2 : mxUtils.getValue(this.style, 'fillColor2', 'none');
		var gradientColor2 = (os && os.gradientColor2) ? os.gradientColor2 : mxUtils.getValue(this.style, 'gradientColor2', 'none');
		var gdir2 = (os && os.gradientDirection2) ? os.gradientDirection2 : mxUtils.getValue(this.style, 'gradientDirection2', 'south');
		var opacity = (os && os.opacity) ? os.opacity : mxUtils.getValue(this.style, 'opacity', '100');
		
		var relSize = Math.max(0, Math.min(50, size));
		var sc = mxShapeBasicRect2.prototype;
		
		c.setDashed(dashed);
		
		if (dashPattern && dashPattern != '')
		{
			c.setDashPattern(dashPattern);
		}
		
		c.setStrokeWidth(strokeWidth);
		
		size = Math.min(h * 0.5, w * 0.5, size);
		
		if (!absoluteCornerSize)
		{
			size = relSize * Math.min(w, h) / 100;
		}
		
		size = Math.min(size, Math.min(w, h) * 0.5);
		
		if (!absoluteCornerSize)
		{
			indent = Math.min(relIndent * Math.min(w, h) / 100);
		}

		indent = Math.min(indent, Math.min(w, h) * 0.5 - size);
		
		if ((top || right || bottom || left) && rectOutline != 'frame')
		{
			
			//outline fill
			c.begin();
			if (!top)
			{
				c.moveTo(0,0);
			}
			else
			{
				sc.moveNW(c, x, y, w, h, rectStyle, topLeftStyle, size, left);
			}
			
			if (top)
			{
				sc.paintNW(c, x, y, w, h, rectStyle, topLeftStyle, size, left);
			}

			sc.paintTop(c, x, y, w, h, rectStyle, topRightStyle, size, right);
			
			if (right)
			{
				sc.paintNE(c, x, y, w, h, rectStyle, topRightStyle, size, top);
			}

			sc.paintRight(c, x, y, w, h, rectStyle, bottomRightStyle, size, bottom);
			
			if (bottom)
			{
				sc.paintSE(c, x, y, w, h, rectStyle, bottomRightStyle, size, right);
			}
			
			sc.paintBottom(c, x, y, w, h, rectStyle, bottomLeftStyle, size, left);
			
			if (left)
			{
				sc.paintSW(c, x, y, w, h, rectStyle, bottomLeftStyle, size, bottom);
			}

			sc.paintLeft(c, x, y, w, h, rectStyle, topLeftStyle, size, top);
			c.close();
			c.fill();

			c.setShadow(false);

			//inner fill
			c.setFillColor(fillColor2);
			var op1 = opacity;
			var op2 = opacity;
			
			if (fillColor2 == 'none')
			{
				op1 = 0;
			}
			
			if (gradientColor2 == 'none')
			{
				op2 = 0;
			}
			
			c.setGradient(fillColor2, gradientColor2, 0, 0, w, h, gdir2, op1, op2);
			
			c.begin();

			if (!top)
			{
				c.moveTo(indent,0);
			}
			else
			{
				sc.moveNWInner(c, x, y, w, h, rectStyle, topLeftStyle, size, indent, top, left);
			}

			sc.paintLeftInner(c, x, y, w, h, rectStyle, bottomLeftStyle, size, indent, bottom, left);
			
			if (left && bottom)
			{
				sc.paintSWInner(c, x, y, w, h, rectStyle, bottomLeftStyle, size, indent, bottom);
			}

			sc.paintBottomInner(c, x, y, w, h, rectStyle, bottomRightStyle, size, indent, right, bottom);
			
			if (bottom && right)
			{
				sc.paintSEInner(c, x, y, w, h, rectStyle, bottomRightStyle, size, indent);
			}
			
			sc.paintRightInner(c, x, y, w, h, rectStyle, topRightStyle, size, indent, top, right);
			
			if (right && top)
			{
				sc.paintNEInner(c, x, y, w, h, rectStyle, topRightStyle, size, indent);
			}

			sc.paintTopInner(c, x, y, w, h, rectStyle, topLeftStyle, size, indent, left, top);
			
			if (top && left)
			{
				sc.paintNWInner(c, x, y, w, h, rectStyle, topLeftStyle, size, indent);
			}

			c.fill();

			if (fillColor == 'none')
			{
				c.begin();
				sc.paintFolds(c, x, y, w, h, rectStyle, topLeftStyle, topRightStyle, bottomRightStyle, bottomLeftStyle, size, top, right, bottom, left);
				c.stroke();
			}
		}

		//draw all the combinations
		if (!top && !right && !bottom && left)
		{
			
			if (rectOutline != 'frame')
			{
				c.begin();
				sc.moveSW(c, x, y, w, h, rectStyle, topLeftStyle, size, bottom);
				sc.paintLeft(c, x, y, w, h, rectStyle, topLeftStyle, size, top);

				if (rectOutline == 'double')
				{
					sc.moveNWInner(c, x, y, w, h, rectStyle, topLeftStyle, size, indent, top, left);
					sc.paintLeftInner(c, x, y, w, h, rectStyle, bottomLeftStyle, size, indent, bottom, left);
				}
				
				c.stroke();
			}
			else
			{
				c.begin();
				sc.moveSW(c, x, y, w, h, rectStyle, topLeftStyle, size, bottom);
				sc.paintLeft(c, x, y, w, h, rectStyle, topLeftStyle, size, top);
				sc.lineNWInner(c, x, y, w, h, rectStyle, topLeftStyle, size, indent, top, left);
				sc.paintLeftInner(c, x, y, w, h, rectStyle, bottomLeftStyle, size, indent, bottom, left);
				c.close();
				c.fillAndStroke();
			}
		}
		else if (!top && !right && bottom && !left)
		{
			if (rectOutline != 'frame')
			{
				c.begin();
				sc.moveSE(c, x, y, w, h, rectStyle, bottomRightStyle, size, right);
				sc.paintBottom(c, x, y, w, h, rectStyle, bottomLeftStyle, size, left);
		
				if (rectOutline == 'double')
				{
					sc.moveSWInner(c, x, y, w, h, rectStyle, bottomLeftStyle, size, indent, left);
					sc.paintBottomInner(c, x, y, w, h, rectStyle, bottomRightStyle, size, indent, right, bottom);
				}
				
				c.stroke();
			}
			else
			{
				c.begin();
				sc.moveSE(c, x, y, w, h, rectStyle, bottomRightStyle, size, right);
				sc.paintBottom(c, x, y, w, h, rectStyle, bottomLeftStyle, size, left);
				sc.lineSWInner(c, x, y, w, h, rectStyle, bottomLeftStyle, size, indent, left);
				sc.paintBottomInner(c, x, y, w, h, rectStyle, bottomRightStyle, size, indent, right, bottom);
				c.close();
				c.fillAndStroke();
			}
		}
		else if (!top && !right && bottom && left)
		{
			if (rectOutline != 'frame')
			{
				c.begin();
				sc.moveSE(c, x, y, w, h, rectStyle, bottomRightStyle, size, right);
				sc.paintBottom(c, x, y, w, h, rectStyle, bottomLeftStyle, size, left);
				sc.paintSW(c, x, y, w, h, rectStyle, bottomLeftStyle, size, bottom);
				sc.paintLeft(c, x, y, w, h, rectStyle, topLeftStyle, size, top);
		
				if (rectOutline == 'double')
				{
					sc.moveNWInner(c, x, y, w, h, rectStyle, topLeftStyle, size, indent, top, left);
					sc.paintLeftInner(c, x, y, w, h, rectStyle, bottomLeftStyle, size, indent, bottom, left);
					sc.paintSWInner(c, x, y, w, h, rectStyle, bottomLeftStyle, size, indent, bottom);
					sc.paintBottomInner(c, x, y, w, h, rectStyle, bottomRightStyle, size, indent, right, bottom);
				}
				
				c.stroke();
			}
			else
			{
				c.begin();
				sc.moveSE(c, x, y, w, h, rectStyle, bottomRightStyle, size, right);
				sc.paintBottom(c, x, y, w, h, rectStyle, bottomLeftStyle, size, left);
				sc.paintSW(c, x, y, w, h, rectStyle, bottomLeftStyle, size, bottom);
				sc.paintLeft(c, x, y, w, h, rectStyle, topLeftStyle, size, top);
				sc.lineNWInner(c, x, y, w, h, rectStyle, topLeftStyle, size, indent, top, left);
				sc.paintLeftInner(c, x, y, w, h, rectStyle, bottomLeftStyle, size, indent, bottom, left);
				sc.paintSWInner(c, x, y, w, h, rectStyle, bottomLeftStyle, size, indent, bottom);
				sc.paintBottomInner(c, x, y, w, h, rectStyle, bottomRightStyle, size, indent, right, bottom);
				c.close();
				c.fillAndStroke();
			}
		}
		else if (!top && right && !bottom && !left)
		{
			if (rectOutline != 'frame')
			{
				c.begin();
				sc.moveNE(c, x, y, w, h, rectStyle, topRightStyle, size, top);
				sc.paintRight(c, x, y, w, h, rectStyle, bottomRightStyle, size, bottom);
		
				if (rectOutline == 'double')
				{
					sc.moveSEInner(c, x, y, w, h, rectStyle, bottomRightStyle, size, indent, bottom);
					sc.paintRightInner(c, x, y, w, h, rectStyle, topRightStyle, size, indent, top, right);
				}
				
				c.stroke();
			}
			else
			{
				c.begin();
				sc.moveNE(c, x, y, w, h, rectStyle, topRightStyle, size, top);
				sc.paintRight(c, x, y, w, h, rectStyle, bottomRightStyle, size, bottom);
				sc.lineSEInner(c, x, y, w, h, rectStyle, bottomRightStyle, size, indent, bottom);
				sc.paintRightInner(c, x, y, w, h, rectStyle, topRightStyle, size, indent, top, right);
				c.close();
				c.fillAndStroke();
			}
		}
		else if (!top && right && !bottom && left)
		{
			if (rectOutline != 'frame')
			{
				c.begin();
				sc.moveSW(c, x, y, w, h, rectStyle, topLeftStyle, size, bottom);
				sc.paintLeft(c, x, y, w, h, rectStyle, topLeftStyle, size, top);
		
				if (rectOutline == 'double')
				{
					sc.moveNWInner(c, x, y, w, h, rectStyle, topLeftStyle, size, indent, top, left);
					sc.paintLeftInner(c, x, y, w, h, rectStyle, bottomLeftStyle, size, indent, bottom, left);
				}
				
				c.stroke();
				
				c.begin();
				sc.moveNE(c, x, y, w, h, rectStyle, topRightStyle, size, top);
				sc.paintRight(c, x, y, w, h, rectStyle, bottomRightStyle, size, bottom);
		
				if (rectOutline == 'double')
				{
					sc.moveSEInner(c, x, y, w, h, rectStyle, bottomRightStyle, size, indent, bottom);
					sc.paintRightInner(c, x, y, w, h, rectStyle, topRightStyle, size, indent, top, right);
				}
				
				c.stroke();
			}
			else
			{
				c.begin();
				sc.moveSW(c, x, y, w, h, rectStyle, topLeftStyle, size, bottom);
				sc.paintLeft(c, x, y, w, h, rectStyle, topLeftStyle, size, top);
				sc.lineNWInner(c, x, y, w, h, rectStyle, topLeftStyle, size, indent, top, left);
				sc.paintLeftInner(c, x, y, w, h, rectStyle, bottomLeftStyle, size, indent, bottom, left);
				c.close();
				c.fillAndStroke();
				
				c.begin();
				sc.moveNE(c, x, y, w, h, rectStyle, topRightStyle, size, top);
				sc.paintRight(c, x, y, w, h, rectStyle, bottomRightStyle, size, bottom);
				sc.lineSEInner(c, x, y, w, h, rectStyle, bottomRightStyle, size, indent, bottom);
				sc.paintRightInner(c, x, y, w, h, rectStyle, topRightStyle, size, indent, top, right);
				c.close();
				c.fillAndStroke();
			}
		}
		else if (!top && right && bottom && !left)
		{
			if (rectOutline != 'frame')
			{
				c.begin();
				sc.moveNE(c, x, y, w, h, rectStyle, topRightStyle, size, top);
				sc.paintRight(c, x, y, w, h, rectStyle, bottomRightStyle, size, bottom);
				sc.paintSE(c, x, y, w, h, rectStyle, bottomRightStyle, size, right);
				sc.paintBottom(c, x, y, w, h, rectStyle, bottomLeftStyle, size, left);

				if (rectOutline == 'double')
				{
					sc.moveSWInner(c, x, y, w, h, rectStyle, bottomLeftStyle, size, indent, left);
					sc.paintBottomInner(c, x, y, w, h, rectStyle, bottomRightStyle, size, indent, right, bottom);
					sc.paintSEInner(c, x, y, w, h, rectStyle, bottomRightStyle, size, indent);
					sc.paintRightInner(c, x, y, w, h, rectStyle, topRightStyle, size, indent, top, right);
				}
				
				c.stroke();
			}
			else
			{
				c.begin();
				sc.moveNE(c, x, y, w, h, rectStyle, topRightStyle, size, top);
				sc.paintRight(c, x, y, w, h, rectStyle, bottomRightStyle, size, bottom);
				sc.paintSE(c, x, y, w, h, rectStyle, bottomRightStyle, size, right);
				sc.paintBottom(c, x, y, w, h, rectStyle, bottomLeftStyle, size, left);
				sc.lineSWInner(c, x, y, w, h, rectStyle, bottomLeftStyle, size, indent, left);
				sc.paintBottomInner(c, x, y, w, h, rectStyle, bottomRightStyle, size, indent, right, bottom);
				sc.paintSEInner(c, x, y, w, h, rectStyle, bottomRightStyle, size, indent);
				sc.paintRightInner(c, x, y, w, h, rectStyle, topRightStyle, size, indent, top, right);
				c.close();
				c.fillAndStroke();
			}
		}
		else if (!top && right && bottom && left)
		{
			if (rectOutline != 'frame')
			{
				c.begin();
				sc.moveNE(c, x, y, w, h, rectStyle, topRightStyle, size, top);
				sc.paintRight(c, x, y, w, h, rectStyle, bottomRightStyle, size, bottom);
				sc.paintSE(c, x, y, w, h, rectStyle, bottomRightStyle, size, right);
				sc.paintBottom(c, x, y, w, h, rectStyle, bottomLeftStyle, size, left);
				sc.paintSW(c, x, y, w, h, rectStyle, bottomLeftStyle, size, bottom);
				sc.paintLeft(c, x, y, w, h, rectStyle, topLeftStyle, size, top);
		
				if (rectOutline == 'double')
				{
					sc.moveNWInner(c, x, y, w, h, rectStyle, topLeftStyle, size, indent, top, left);
					sc.paintLeftInner(c, x, y, w, h, rectStyle, bottomLeftStyle, size, indent, bottom, left);
					sc.paintSWInner(c, x, y, w, h, rectStyle, bottomLeftStyle, size, indent, bottom);
					sc.paintBottomInner(c, x, y, w, h, rectStyle, bottomRightStyle, size, indent, right, bottom);
					sc.paintSEInner(c, x, y, w, h, rectStyle, bottomRightStyle, size, indent);
					sc.paintRightInner(c, x, y, w, h, rectStyle, topRightStyle, size, indent, top, right);
				}
				
				c.stroke();
			}
			else
			{
				c.begin();
				sc.moveNE(c, x, y, w, h, rectStyle, topRightStyle, size, top);
				sc.paintRight(c, x, y, w, h, rectStyle, bottomRightStyle, size, bottom);
				sc.paintSE(c, x, y, w, h, rectStyle, bottomRightStyle, size, right);
				sc.paintBottom(c, x, y, w, h, rectStyle, bottomLeftStyle, size, left);
				sc.paintSW(c, x, y, w, h, rectStyle, bottomLeftStyle, size, bottom);
				sc.paintLeft(c, x, y, w, h, rectStyle, topLeftStyle, size, top);
				sc.lineNWInner(c, x, y, w, h, rectStyle, topLeftStyle, size, indent, top, left);
				sc.paintLeftInner(c, x, y, w, h, rectStyle, bottomLeftStyle, size, indent, bottom, left);
				sc.paintSWInner(c, x, y, w, h, rectStyle, bottomLeftStyle, size, indent, bottom);
				sc.paintBottomInner(c, x, y, w, h, rectStyle, bottomRightStyle, size, indent, right, bottom);
				sc.paintSEInner(c, x, y, w, h, rectStyle, bottomRightStyle, size, indent);
				sc.paintRightInner(c, x, y, w, h, rectStyle, topRightStyle, size, indent, top, right);
				c.close();
				c.fillAndStroke();
			}
		}
		else if (top && !right && !bottom && !left)
		{
			if (rectOutline != 'frame')
			{
				c.begin();
				sc.moveNW(c, x, y, w, h, rectStyle, topLeftStyle, size, left);
				sc.paintTop(c, x, y, w, h, rectStyle, topRightStyle, size, right);
		
				if (rectOutline == 'double')
				{
					sc.moveNEInner(c, x, y, w, h, rectStyle, topRightStyle, size, indent, right);
					sc.paintTopInner(c, x, y, w, h, rectStyle, topLeftStyle, size, indent, left, top);
				}
				
				c.stroke();
			}
			else
			{
				c.begin();
				sc.moveNW(c, x, y, w, h, rectStyle, topLeftStyle, size, left);
				sc.paintTop(c, x, y, w, h, rectStyle, topRightStyle, size, right);
				sc.lineNEInner(c, x, y, w, h, rectStyle, topRightStyle, size, indent, right);
				sc.paintTopInner(c, x, y, w, h, rectStyle, topLeftStyle, size, indent, left, top);
				c.close();
				c.fillAndStroke();
			}
		}
		else if (top && !right && !bottom && left)
		{
			if (rectOutline != 'frame')
			{
				c.begin();
				sc.moveSW(c, x, y, w, h, rectStyle, bottomLeftStyle, size, bottom);
				sc.paintLeft(c, x, y, w, h, rectStyle, topLeftStyle, size, top);
				sc.paintNW(c, x, y, w, h, rectStyle, topLeftStyle, size, left);
				sc.paintTop(c, x, y, w, h, rectStyle, topRightStyle, size, right);
		
				if (rectOutline == 'double')
				{
					sc.moveNEInner(c, x, y, w, h, rectStyle, topRightStyle, size, indent, right);
					sc.paintTopInner(c, x, y, w, h, rectStyle, topLeftStyle, size, indent, left, top);
					sc.paintNWInner(c, x, y, w, h, rectStyle, topLeftStyle, size, indent);
					sc.paintLeftInner(c, x, y, w, h, rectStyle, bottomLeftStyle, size, indent, bottom, left);
				}
				
				c.stroke();
			}
			else
			{
				c.begin();
				sc.moveSW(c, x, y, w, h, rectStyle, bottomLeftStyle, size, bottom);
				sc.paintLeft(c, x, y, w, h, rectStyle, topLeftStyle, size, top);
				sc.paintNW(c, x, y, w, h, rectStyle, topLeftStyle, size, left);
				sc.paintTop(c, x, y, w, h, rectStyle, topRightStyle, size, right);
				sc.lineNEInner(c, x, y, w, h, rectStyle, topRightStyle, size, indent, right);
				sc.paintTopInner(c, x, y, w, h, rectStyle, topLeftStyle, size, indent, left, top);
				sc.paintNWInner(c, x, y, w, h, rectStyle, topLeftStyle, size, indent);
				sc.paintLeftInner(c, x, y, w, h, rectStyle, bottomLeftStyle, size, indent, bottom, left);
				c.close();
				c.fillAndStroke();
			}
		}
		else if (top && !right && bottom && !left)
		{
			if (rectOutline != 'frame')
			{
				c.begin();
				sc.moveNW(c, x, y, w, h, rectStyle, topLeftStyle, size, left);
				sc.paintTop(c, x, y, w, h, rectStyle, topRightStyle, size, right);
		
				if (rectOutline == 'double')
				{
					sc.moveNEInner(c, x, y, w, h, rectStyle, topRightStyle, size, indent, right);
					sc.paintTopInner(c, x, y, w, h, rectStyle, topLeftStyle, size, indent, left, top);
				}
				
				c.stroke();
		
				c.begin();
				sc.moveSE(c, x, y, w, h, rectStyle, bottomRightStyle, size, right);
				sc.paintBottom(c, x, y, w, h, rectStyle, bottomLeftStyle, size, left);
		
				if (rectOutline == 'double')
				{
					sc.moveSWInner(c, x, y, w, h, rectStyle, bottomLeftStyle, size, indent, left);
					sc.paintBottomInner(c, x, y, w, h, rectStyle, bottomRightStyle, size, indent, right, bottom);
				}
				
				c.stroke();
			}
			else
			{
				c.begin();
				sc.moveNW(c, x, y, w, h, rectStyle, topLeftStyle, size, left);
				sc.paintTop(c, x, y, w, h, rectStyle, topRightStyle, size, right);
				sc.lineNEInner(c, x, y, w, h, rectStyle, topRightStyle, size, indent, right);
				sc.paintTopInner(c, x, y, w, h, rectStyle, topLeftStyle, size, indent, left, top);
				c.close();
				c.fillAndStroke();
		
				c.begin();
				sc.moveSE(c, x, y, w, h, rectStyle, bottomRightStyle, size, right);
				sc.paintBottom(c, x, y, w, h, rectStyle, bottomLeftStyle, size, left);
				sc.lineSWInner(c, x, y, w, h, rectStyle, bottomLeftStyle, size, indent, left);
				sc.paintBottomInner(c, x, y, w, h, rectStyle, bottomRightStyle, size, indent, right, bottom);
				c.close();
				c.fillAndStroke();
			}
		}
		else if (top && !right && bottom && left)
		{
			if (rectOutline != 'frame')
			{
				c.begin();
				sc.moveSE(c, x, y, w, h, rectStyle, bottomRightStyle, size, right);
				sc.paintBottom(c, x, y, w, h, rectStyle, bottomLeftStyle, size, left);
				sc.paintSW(c, x, y, w, h, rectStyle, bottomLeftStyle, size, bottom);
				sc.paintLeft(c, x, y, w, h, rectStyle, topLeftStyle, size, top);
				sc.paintNW(c, x, y, w, h, rectStyle, topLeftStyle, size, left);
				sc.paintTop(c, x, y, w, h, rectStyle, topRightStyle, size, right);
		
				if (rectOutline == 'double')
				{
					sc.moveNEInner(c, x, y, w, h, rectStyle, topRightStyle, size, indent, right);
					sc.paintTopInner(c, x, y, w, h, rectStyle, topLeftStyle, size, indent, left, top);
					sc.paintNWInner(c, x, y, w, h, rectStyle, topLeftStyle, size, indent);
					sc.paintLeftInner(c, x, y, w, h, rectStyle, bottomLeftStyle, size, indent, bottom, left);
					sc.paintSWInner(c, x, y, w, h, rectStyle, bottomLeftStyle, size, indent, bottom);
					sc.paintBottomInner(c, x, y, w, h, rectStyle, bottomRightStyle, size, indent, right, bottom);
				}
				
				c.stroke();
			}
			else
			{
				c.begin();
				sc.moveSE(c, x, y, w, h, rectStyle, bottomRightStyle, size, right);
				sc.paintBottom(c, x, y, w, h, rectStyle, bottomLeftStyle, size, left);
				sc.paintSW(c, x, y, w, h, rectStyle, bottomLeftStyle, size, bottom);
				sc.paintLeft(c, x, y, w, h, rectStyle, topLeftStyle, size, top);
				sc.paintNW(c, x, y, w, h, rectStyle, topLeftStyle, size, left);
				sc.paintTop(c, x, y, w, h, rectStyle, topRightStyle, size, right);
				sc.lineNEInner(c, x, y, w, h, rectStyle, topRightStyle, size, indent, right);
				sc.paintTopInner(c, x, y, w, h, rectStyle, topLeftStyle, size, indent, left, top);
				sc.paintNWInner(c, x, y, w, h, rectStyle, topLeftStyle, size, indent);
				sc.paintLeftInner(c, x, y, w, h, rectStyle, bottomLeftStyle, size, indent, bottom, left);
				sc.paintSWInner(c, x, y, w, h, rectStyle, bottomLeftStyle, size, indent, bottom);
				sc.paintBottomInner(c, x, y, w, h, rectStyle, bottomRightStyle, size, indent, right, bottom);
				c.close();
				c.fillAndStroke();
			}
		}
		else if (top && right && !bottom && !left)
		{
			if (rectOutline != 'frame')
			{
				c.begin();
				sc.moveNW(c, x, y, w, h, rectStyle, topLeftStyle, size, left);
				sc.paintTop(c, x, y, w, h, rectStyle, topRightStyle, size, right);
				sc.paintNE(c, x, y, w, h, rectStyle, topRightStyle, size, top);
				sc.paintRight(c, x, y, w, h, rectStyle, bottomRightStyle, size, bottom);
		
				if (rectOutline == 'double')
				{
					sc.moveSEInner(c, x, y, w, h, rectStyle, bottomRightStyle, size, indent, bottom);
					sc.paintRightInner(c, x, y, w, h, rectStyle, topRightStyle, size, indent, top, right);
					sc.paintNEInner(c, x, y, w, h, rectStyle, topRightStyle, size, indent);
					sc.paintTopInner(c, x, y, w, h, rectStyle, topLeftStyle, size, indent, left, top);
				}
				
				c.stroke();
			}
			else
			{
				c.begin();
				sc.moveNW(c, x, y, w, h, rectStyle, topLeftStyle, size, left);
				sc.paintTop(c, x, y, w, h, rectStyle, topRightStyle, size, right);
				sc.paintNE(c, x, y, w, h, rectStyle, topRightStyle, size, top);
				sc.paintRight(c, x, y, w, h, rectStyle, bottomRightStyle, size, bottom);
				sc.lineSEInner(c, x, y, w, h, rectStyle, bottomRightStyle, size, indent, bottom);
				sc.paintRightInner(c, x, y, w, h, rectStyle, topRightStyle, size, indent, top, right);
				sc.paintNEInner(c, x, y, w, h, rectStyle, topRightStyle, size, indent);
				sc.paintTopInner(c, x, y, w, h, rectStyle, topLeftStyle, size, indent, left, top);
				c.close();
				c.fillAndStroke();
			}
		}
		else if (top && right && !bottom && left)
		{
			if (rectOutline != 'frame')
			{
				c.begin();
				sc.moveSW(c, x, y, w, h, rectStyle, bottomLeftStyle, size, bottom);
				sc.paintLeft(c, x, y, w, h, rectStyle, topLeftStyle, size, top);
				sc.paintNW(c, x, y, w, h, rectStyle, topLeftStyle, size, left);
				sc.paintTop(c, x, y, w, h, rectStyle, topRightStyle, size, right);
				sc.paintNE(c, x, y, w, h, rectStyle, topRightStyle, size, top);
				sc.paintRight(c, x, y, w, h, rectStyle, bottomRightStyle, size, bottom);
		
				if (rectOutline == 'double')
				{
					sc.moveSEInner(c, x, y, w, h, rectStyle, bottomRightStyle, size, indent, bottom);
					sc.paintRightInner(c, x, y, w, h, rectStyle, topRightStyle, size, indent, top, right);
					sc.paintNEInner(c, x, y, w, h, rectStyle, topRightStyle, size, indent);
					sc.paintTopInner(c, x, y, w, h, rectStyle, topLeftStyle, size, indent, left, top);
					sc.paintNWInner(c, x, y, w, h, rectStyle, topLeftStyle, size, indent);
					sc.paintLeftInner(c, x, y, w, h, rectStyle, bottomLeftStyle, size, indent, bottom, left);
				}
				
				c.stroke();
			}
			else
			{
				c.begin();
				sc.moveSW(c, x, y, w, h, rectStyle, bottomLeftStyle, size, bottom);
				sc.paintLeft(c, x, y, w, h, rectStyle, topLeftStyle, size, top);
				sc.paintNW(c, x, y, w, h, rectStyle, topLeftStyle, size, left);
				sc.paintTop(c, x, y, w, h, rectStyle, topRightStyle, size, right);
				sc.paintNE(c, x, y, w, h, rectStyle, topRightStyle, size, top);
				sc.paintRight(c, x, y, w, h, rectStyle, bottomRightStyle, size, bottom);
				sc.lineSEInner(c, x, y, w, h, rectStyle, bottomRightStyle, size, indent, bottom);
				sc.paintRightInner(c, x, y, w, h, rectStyle, topRightStyle, size, indent, top, right);
				sc.paintNEInner(c, x, y, w, h, rectStyle, topRightStyle, size, indent);
				sc.paintTopInner(c, x, y, w, h, rectStyle, topLeftStyle, size, indent, left, top);
				sc.paintNWInner(c, x, y, w, h, rectStyle, topLeftStyle, size, indent);
				sc.paintLeftInner(c, x, y, w, h, rectStyle, bottomLeftStyle, size, indent, bottom, left);
				c.close();
				c.fillAndStroke();
			}
		}
		else if (top && right && bottom && !left)
		{
			if (rectOutline != 'frame')
			{
				c.begin();
				sc.moveNW(c, x, y, w, h, rectStyle, topLeftStyle, size, left);
				sc.paintTop(c, x, y, w, h, rectStyle, topRightStyle, size, right);
				sc.paintNE(c, x, y, w, h, rectStyle, topRightStyle, size, top);
				sc.paintRight(c, x, y, w, h, rectStyle, bottomRightStyle, size, bottom);
				sc.paintSE(c, x, y, w, h, rectStyle, bottomRightStyle, size, right);
				sc.paintBottom(c, x, y, w, h, rectStyle, bottomLeftStyle, size, left);
		
				if (rectOutline == 'double')
				{
					sc.moveSWInner(c, x, y, w, h, rectStyle, bottomLeftStyle, size, indent, left);
					sc.paintBottomInner(c, x, y, w, h, rectStyle, bottomRightStyle, size, indent, right, bottom);
					sc.paintSEInner(c, x, y, w, h, rectStyle, bottomRightStyle, size, indent);
					sc.paintRightInner(c, x, y, w, h, rectStyle, topRightStyle, size, indent, top, right);
					sc.paintNEInner(c, x, y, w, h, rectStyle, topRightStyle, size, indent);
					sc.paintTopInner(c, x, y, w, h, rectStyle, topLeftStyle, size, indent, left, top);
				}
				
				c.stroke();
			}
			else
			{
				c.begin();
				sc.moveNW(c, x, y, w, h, rectStyle, topLeftStyle, size, left);
				sc.paintTop(c, x, y, w, h, rectStyle, topRightStyle, size, right);
				sc.paintNE(c, x, y, w, h, rectStyle, topRightStyle, size, top);
				sc.paintRight(c, x, y, w, h, rectStyle, bottomRightStyle, size, bottom);
				sc.paintSE(c, x, y, w, h, rectStyle, bottomRightStyle, size, right);
				sc.paintBottom(c, x, y, w, h, rectStyle, bottomLeftStyle, size, left);
				sc.lineSWInner(c, x, y, w, h, rectStyle, bottomLeftStyle, size, indent, left);
				sc.paintBottomInner(c, x, y, w, h, rectStyle, bottomRightStyle, size, indent, right, bottom);
				sc.paintSEInner(c, x, y, w, h, rectStyle, bottomRightStyle, size, indent);
				sc.paintRightInner(c, x, y, w, h, rectStyle, topRightStyle, size, indent, top, right);
				sc.paintNEInner(c, x, y, w, h, rectStyle, topRightStyle, size, indent);
				sc.paintTopInner(c, x, y, w, h, rectStyle, topLeftStyle, size, indent, left, top);
				c.close();
				c.fillAndStroke();
			}
		}
		else if (top && right && bottom && left)
		{
			if (rectOutline != 'frame')
			{
				c.begin();
				sc.moveNW(c, x, y, w, h, rectStyle, topLeftStyle, size, left);
				sc.paintNW(c, x, y, w, h, rectStyle, topLeftStyle, size, left);
				sc.paintTop(c, x, y, w, h, rectStyle, topRightStyle, size, right);
				sc.paintNE(c, x, y, w, h, rectStyle, topRightStyle, size, top);
				sc.paintRight(c, x, y, w, h, rectStyle, bottomRightStyle, size, bottom);
				sc.paintSE(c, x, y, w, h, rectStyle, bottomRightStyle, size, right);
				sc.paintBottom(c, x, y, w, h, rectStyle, bottomLeftStyle, size, left);
				sc.paintSW(c, x, y, w, h, rectStyle, bottomLeftStyle, size, bottom);
				sc.paintLeft(c, x, y, w, h, rectStyle, topLeftStyle, size, top);
				c.close();
				
				if (rectOutline == 'double')
				{
					sc.moveSWInner(c, x, y, w, h, rectStyle, bottomLeftStyle, size, indent, left);
					sc.paintSWInner(c, x, y, w, h, rectStyle, bottomLeftStyle, size, indent, bottom);
					sc.paintBottomInner(c, x, y, w, h, rectStyle, bottomRightStyle, size, indent, right, bottom);
					sc.paintSEInner(c, x, y, w, h, rectStyle, bottomRightStyle, size, indent);
					sc.paintRightInner(c, x, y, w, h, rectStyle, topRightStyle, size, indent, top, right);
					sc.paintNEInner(c, x, y, w, h, rectStyle, topRightStyle, size, indent);
					sc.paintTopInner(c, x, y, w, h, rectStyle, topLeftStyle, size, indent, left, top);
					sc.paintNWInner(c, x, y, w, h, rectStyle, topLeftStyle, size, indent);
					sc.paintLeftInner(c, x, y, w, h, rectStyle, bottomLeftStyle, size, indent, bottom, left);
					c.close();
				}
				
				c.stroke();
			}
			else
			{
				c.begin();
				sc.moveNW(c, x, y, w, h, rectStyle, topLeftStyle, size, left);
				sc.paintNW(c, x, y, w, h, rectStyle, topLeftStyle, size, left);
				sc.paintTop(c, x, y, w, h, rectStyle, topRightStyle, size, right);
				sc.paintNE(c, x, y, w, h, rectStyle, topRightStyle, size, top);
				sc.paintRight(c, x, y, w, h, rectStyle, bottomRightStyle, size, bottom);
				sc.paintSE(c, x, y, w, h, rectStyle, bottomRightStyle, size, right);
				sc.paintBottom(c, x, y, w, h, rectStyle, bottomLeftStyle, size, left);
				sc.paintSW(c, x, y, w, h, rectStyle, bottomLeftStyle, size, bottom);
				sc.paintLeft(c, x, y, w, h, rectStyle, topLeftStyle, size, top);
				c.close();
				sc.moveSWInner(c, x, y, w, h, rectStyle, bottomLeftStyle, size, indent, left);
				sc.paintSWInner(c, x, y, w, h, rectStyle, bottomLeftStyle, size, indent, bottom);
				sc.paintBottomInner(c, x, y, w, h, rectStyle, bottomRightStyle, size, indent, right, bottom);
				sc.paintSEInner(c, x, y, w, h, rectStyle, bottomRightStyle, size, indent);
				sc.paintRightInner(c, x, y, w, h, rectStyle, topRightStyle, size, indent, top, right);
				sc.paintNEInner(c, x, y, w, h, rectStyle, topRightStyle, size, indent);
				sc.paintTopInner(c, x, y, w, h, rectStyle, topLeftStyle, size, indent, left, top);
				sc.paintNWInner(c, x, y, w, h, rectStyle, topLeftStyle, size, indent);
				sc.paintLeftInner(c, x, y, w, h, rectStyle, bottomLeftStyle, size, indent, bottom, left);
				c.close();
				c.fillAndStroke();
			}
		}

		c.begin();
		sc.paintFolds(c, x, y, w, h, rectStyle, topLeftStyle, topRightStyle, bottomRightStyle, bottomLeftStyle, size, top, right, bottom, left);
		c.stroke();
	};

	mxShapeBasicRect2.prototype.moveNW = function(c, x, y, w, h, rectStyle, topLeftStyle, size, left)
	{
		if((topLeftStyle == 'square' || (topLeftStyle == 'default' && rectStyle == 'square' )) || !left)
		{
			c.moveTo(0, 0);
		}
		else
		{
			c.moveTo(0, size);
		}
	};

	mxShapeBasicRect2.prototype.moveNE = function(c, x, y, w, h, rectStyle, topRightStyle, size, top)
	{
		if((topRightStyle == 'square' || (topRightStyle == 'default' && rectStyle == 'square' )) || !top)
		{
			c.moveTo(w, 0);
		}
		else
		{
			c.moveTo(w - size, 0);
		}
	};

	mxShapeBasicRect2.prototype.moveSE = function(c, x, y, w, h, rectStyle, bottomRightStyle, size, right)
	{
		if((bottomRightStyle == 'square' || (bottomRightStyle == 'default' && rectStyle == 'square' )) || !right)
		{
			c.moveTo(w, h);
		}
		else
		{
			c.moveTo(w, h - size);
		}
	};

	mxShapeBasicRect2.prototype.moveSW = function(c, x, y, w, h, rectStyle, bottomLeftStyle, size, bottom)
	{
		if((bottomLeftStyle == 'square' || (bottomLeftStyle == 'default' && rectStyle == 'square' )) || !bottom)
		{
			c.moveTo(0, h);
		}
		else
		{
			c.moveTo(size, h);
		}
	};

	mxShapeBasicRect2.prototype.paintNW = function(c, x, y, w, h, rectStyle, topLeftStyle, size, left)
	{
		if (!left)
		{
			c.lineTo(0, 0);
		}
		else if((topLeftStyle == 'rounded' || (topLeftStyle == 'default' && rectStyle == 'rounded' )) ||
				(topLeftStyle == 'invRound' || (topLeftStyle == 'default' && rectStyle == 'invRound' )) )
		{
			var inv = 0;
			
			if (topLeftStyle == 'rounded' || (topLeftStyle == 'default' && rectStyle == 'rounded' ))
			{
				inv = 1;
			}
			
			c.arcTo(size, size, 0, 0, inv, size, 0);
		}
		else if((topLeftStyle == 'snip' || (topLeftStyle == 'default' && rectStyle == 'snip' )) ||
				(topLeftStyle == 'fold' || (topLeftStyle == 'default' && rectStyle == 'fold' )))
		{
			c.lineTo(size, 0);
		}
	};

	mxShapeBasicRect2.prototype.paintTop = function(c, x, y, w, h, rectStyle, topRightStyle, size, right)
	{
		if((topRightStyle == 'square' || (topRightStyle == 'default' && rectStyle == 'square' )) || !right)
		{
			c.lineTo(w, 0);
		}
		else
		{
			c.lineTo(w - size, 0);
		}
	};

	mxShapeBasicRect2.prototype.paintNE = function(c, x, y, w, h, rectStyle, topRightStyle, size, top)
	{
		if (!top)
		{
			c.lineTo(w, 0);
		}
		else if((topRightStyle == 'rounded' || (topRightStyle == 'default' && rectStyle == 'rounded' )) ||
				(topRightStyle == 'invRound' || (topRightStyle == 'default' && rectStyle == 'invRound' )) )
		{
			var inv = 0;
			
			if (topRightStyle == 'rounded' || (topRightStyle == 'default' && rectStyle == 'rounded' ))
			{
				inv = 1;
			}
			
			c.arcTo(size, size, 0, 0, inv, w, size);
		}
		else if((topRightStyle == 'snip' || (topRightStyle == 'default' && rectStyle == 'snip' )) ||
				(topRightStyle == 'fold' || (topRightStyle == 'default' && rectStyle == 'fold' )))
		{
			c.lineTo(w, size);
		}
	};

	mxShapeBasicRect2.prototype.paintRight = function(c, x, y, w, h, rectStyle, bottomRightStyle, size, bottom)
	{
		if((bottomRightStyle == 'square' || (bottomRightStyle == 'default' && rectStyle == 'square' )) || !bottom)
		{
			c.lineTo(w, h);
		}
		else
		{
			c.lineTo(w, h - size);
		}
	};

	mxShapeBasicRect2.prototype.paintLeft = function(c, x, y, w, h, rectStyle, topLeftStyle, size, top)
	{
		if((topLeftStyle == 'square' || (topLeftStyle == 'default' && rectStyle == 'square' )) || !top)
		{
			c.lineTo(0, 0);
		}
		else
		{
			c.lineTo(0, size);
		}
	};

	mxShapeBasicRect2.prototype.paintSE = function(c, x, y, w, h, rectStyle, bottomRightStyle, size, right)
	{
		if (!right)
		{
			c.lineTo(w, h);
		}
		else if((bottomRightStyle == 'rounded' || (bottomRightStyle == 'default' && rectStyle == 'rounded' )) ||
				(bottomRightStyle == 'invRound' || (bottomRightStyle == 'default' && rectStyle == 'invRound' )) )
		{
			var inv = 0;
			
			if (bottomRightStyle == 'rounded' || (bottomRightStyle == 'default' && rectStyle == 'rounded' ))
			{
				inv = 1;
			}
			
			c.arcTo(size, size, 0, 0, inv, w - size, h);
		}
		else if((bottomRightStyle == 'snip' || (bottomRightStyle == 'default' && rectStyle == 'snip' )) ||
				(bottomRightStyle == 'fold' || (bottomRightStyle == 'default' && rectStyle == 'fold' )))
		{
			c.lineTo(w - size, h);
		}
	};

	mxShapeBasicRect2.prototype.paintBottom = function(c, x, y, w, h, rectStyle, bottomLeftStyle, size, left)
	{
		if((bottomLeftStyle == 'square' || (bottomLeftStyle == 'default' && rectStyle == 'square' )) || !left)
		{
			c.lineTo(0, h);
		}
		else
		{
			c.lineTo(size, h);
		}
	};

	mxShapeBasicRect2.prototype.paintSW = function(c, x, y, w, h, rectStyle, bottomLeftStyle, size, bottom)
	{
		if (!bottom)
		{
			c.lineTo(0, h);
		}
		else if((bottomLeftStyle == 'rounded' || (bottomLeftStyle == 'default' && rectStyle == 'rounded' )) ||
				(bottomLeftStyle == 'invRound' || (bottomLeftStyle == 'default' && rectStyle == 'invRound' )) )
		{
			var inv = 0;
			
			if (bottomLeftStyle == 'rounded' || (bottomLeftStyle == 'default' && rectStyle == 'rounded' ))
			{
				inv = 1;
			}
			
			c.arcTo(size, size, 0, 0, inv, 0, h - size);
		}
		else if((bottomLeftStyle == 'snip' || (bottomLeftStyle == 'default' && rectStyle == 'snip' )) ||
				(bottomLeftStyle == 'fold' || (bottomLeftStyle == 'default' && rectStyle == 'fold' )))
		{
			c.lineTo(0, h - size);
		}
	};

	mxShapeBasicRect2.prototype.paintNWInner = function(c, x, y, w, h, rectStyle, topLeftStyle, size, indent)
	{
		if(topLeftStyle == 'rounded' || (topLeftStyle == 'default' && rectStyle == 'rounded' ))
		{
			c.arcTo(size - indent * 0.5, size - indent * 0.5, 0, 0, 0, indent, indent * 0.5 + size);
		}
		else if(topLeftStyle == 'invRound' || (topLeftStyle == 'default' && rectStyle == 'invRound' ))
		{
			c.arcTo(size + indent, size + indent, 0, 0, 1, indent, indent + size);
		}
		else if(topLeftStyle == 'snip' || (topLeftStyle == 'default' && rectStyle == 'snip' ))
		{
			c.lineTo(indent, indent * 0.5 + size);
		}
		else if(topLeftStyle == 'fold' || (topLeftStyle == 'default' && rectStyle == 'fold' ))
		{
			c.lineTo(indent + size, indent + size);
			c.lineTo(indent, indent + size);
		}
	};

	mxShapeBasicRect2.prototype.paintTopInner = function(c, x, y, w, h, rectStyle, topLeftStyle, size, indent, left, top)
	{
		if (!left && !top)
		{
			c.lineTo(0, 0);
		}
		else if (!left && top)
		{
			c.lineTo(0, indent);
		}
		else if (left && !top)
		{
			c.lineTo(indent, 0);
		}
		else if (!left)
		{
			c.lineTo(0, indent);
		}
		else if(topLeftStyle == 'square' || (topLeftStyle == 'default' && rectStyle == 'square' ))
		{
			c.lineTo(indent, indent);
		}
		else if((topLeftStyle == 'rounded' || (topLeftStyle == 'default' && rectStyle == 'rounded' )) ||
				(topLeftStyle == 'snip' || (topLeftStyle == 'default' && rectStyle == 'snip' )))
		{
			c.lineTo(size + indent * 0.5, indent);
		}
		else
		{
			c.lineTo(size + indent, indent);
		}
	};

	mxShapeBasicRect2.prototype.paintNEInner = function(c, x, y, w, h, rectStyle, topRightStyle, size, indent)
	{
		if(topRightStyle == 'rounded' || (topRightStyle == 'default' && rectStyle == 'rounded' ))
		{
			c.arcTo(size - indent * 0.5, size - indent * 0.5, 0, 0, 0, w - size - indent * 0.5, indent);
		}
		else if(topRightStyle == 'invRound' || (topRightStyle == 'default' && rectStyle == 'invRound' ))
		{
			c.arcTo(size + indent, size + indent, 0, 0, 1, w - size - indent, indent);
		}
		else if(topRightStyle == 'snip' || (topRightStyle == 'default' && rectStyle == 'snip' ))
		{
			c.lineTo(w - size - indent * 0.5, indent);
		}
		else if(topRightStyle == 'fold' || (topRightStyle == 'default' && rectStyle == 'fold' ))
		{
			c.lineTo(w - size - indent, size + indent);
			c.lineTo(w - size - indent, indent);
		}
	};

	mxShapeBasicRect2.prototype.paintRightInner = function(c, x, y, w, h, rectStyle, topRightStyle, size, indent, top, right)
	{
		if (!top && !right)
		{
			c.lineTo(w, 0);
		}
		else if (!top && right)
		{
			c.lineTo(w - indent, 0);
		}
		else if (top && !right)
		{
			c.lineTo(w, indent);
		}
		else if (!top)
		{
			c.lineTo(w - indent, 0);
		}
		else if(topRightStyle == 'square' || (topRightStyle == 'default' && rectStyle == 'square' ))
		{
			c.lineTo(w - indent, indent);
		}
		else if((topRightStyle == 'rounded' || (topRightStyle == 'default' && rectStyle == 'rounded' )) ||
				(topRightStyle == 'snip' || (topRightStyle == 'default' && rectStyle == 'snip' )))
		{
			c.lineTo(w - indent, size + indent * 0.5);
		}
		else
		{
			c.lineTo(w - indent, size + indent);
		}
	};

	mxShapeBasicRect2.prototype.paintLeftInner = function(c, x, y, w, h, rectStyle, bottomLeftStyle, size, indent, bottom, left)
	{
		if (!bottom && !left)
		{
			c.lineTo(0, h);
		}
		else if (!bottom && left)
		{
			c.lineTo(indent, h);
		}
		else if (bottom && !left)
		{
			c.lineTo(0, h - indent);
		}
		else if (!bottom)
		{
			c.lineTo(indent, h);
		}
		else if(bottomLeftStyle == 'square' || (bottomLeftStyle == 'default' && rectStyle == 'square' ))
		{
			c.lineTo(indent, h - indent);
		}
		else if((bottomLeftStyle == 'rounded' || (bottomLeftStyle == 'default' && rectStyle == 'rounded' )) ||
				(bottomLeftStyle == 'snip' || (bottomLeftStyle == 'default' && rectStyle == 'snip' )))
		{
			c.lineTo(indent, h - size - indent * 0.5);
		}
		else
		{
			c.lineTo(indent, h - size - indent);
		}
	};

	mxShapeBasicRect2.prototype.paintSEInner = function(c, x, y, w, h, rectStyle, bottomRightStyle, size, indent)
	{
		if(bottomRightStyle == 'rounded' || (bottomRightStyle == 'default' && rectStyle == 'rounded' ))
		{
			c.arcTo(size - indent * 0.5, size - indent * 0.5, 0, 0, 0, w - indent, h - size - indent * 0.5);
		}
		else if(bottomRightStyle == 'invRound' || (bottomRightStyle == 'default' && rectStyle == 'invRound' ))
		{
			c.arcTo(size + indent, size + indent, 0, 0, 1, w - indent, h - size - indent);
		}
		else if(bottomRightStyle == 'snip' || (bottomRightStyle == 'default' && rectStyle == 'snip' ))
		{
			c.lineTo(w - indent, h - size - indent * 0.5);
		}
		else if(bottomRightStyle == 'fold' || (bottomRightStyle == 'default' && rectStyle == 'fold' ))
		{
			c.lineTo(w - size - indent, h - size - indent);
			c.lineTo(w - indent, h - size - indent);
		}
	};

	mxShapeBasicRect2.prototype.paintBottomInner = function(c, x, y, w, h, rectStyle, bottomRightStyle, size, indent, right, bottom)
	{
		if (!right && !bottom)
		{
			c.lineTo(w, h);
		}
		else if (!right && bottom)
		{
			c.lineTo(w, h - indent);
		}
		else if (right && !bottom)
		{
			c.lineTo(w - indent, h);
		}
		else if((bottomRightStyle == 'square' || (bottomRightStyle == 'default' && rectStyle == 'square' )) || !right)
		{
			c.lineTo(w - indent, h - indent);
		}
		else if((bottomRightStyle == 'rounded' || (bottomRightStyle == 'default' && rectStyle == 'rounded' )) ||
				(bottomRightStyle == 'snip' || (bottomRightStyle == 'default' && rectStyle == 'snip' )))
		{
			c.lineTo(w - size - indent * 0.5, h - indent);
		}
		else
		{
			c.lineTo(w - size - indent, h - indent);
		}
	};

	mxShapeBasicRect2.prototype.paintSWInner = function(c, x, y, w, h, rectStyle, bottomLeftStyle, size, indent, bottom)
	{
		if (!bottom)
		{
			c.lineTo(indent, h);
		}
		else if(bottomLeftStyle == 'square' || (bottomLeftStyle == 'default' && rectStyle == 'square' ))
		{
			c.lineTo(indent, h - indent);
		}
		else if(bottomLeftStyle == 'rounded' || (bottomLeftStyle == 'default' && rectStyle == 'rounded' ))
		{
			c.arcTo(size - indent * 0.5, size - indent * 0.5, 0, 0, 0, size + indent * 0.5, h - indent);
		}
		else if(bottomLeftStyle == 'invRound' || (bottomLeftStyle == 'default' && rectStyle == 'invRound' ))
		{
			c.arcTo(size + indent, size + indent, 0, 0, 1, size + indent, h - indent);
		}
		else if(bottomLeftStyle == 'snip' || (bottomLeftStyle == 'default' && rectStyle == 'snip' ))
		{
			c.lineTo(size + indent * 0.5, h - indent);
		}
		else if(bottomLeftStyle == 'fold' || (bottomLeftStyle == 'default' && rectStyle == 'fold' ))
		{
			c.lineTo(indent + size, h - size - indent);
			c.lineTo(indent + size, h - indent);
		}
	};

	mxShapeBasicRect2.prototype.moveSWInner = function(c, x, y, w, h, rectStyle, bottomLeftStyle, size, indent, left)
	{
		if (!left)
		{
			c.moveTo(0, h - indent);
		}
		else if(bottomLeftStyle == 'square' || (bottomLeftStyle == 'default' && rectStyle == 'square' ))
		{
			c.moveTo(indent, h - indent);
		}
		else if((bottomLeftStyle == 'rounded' || (bottomLeftStyle == 'default' && rectStyle == 'rounded' )) ||
				(bottomLeftStyle == 'snip' || (bottomLeftStyle == 'default' && rectStyle == 'snip' )))
		{
			c.moveTo(indent, h - size - indent * 0.5);
		}
		else if((bottomLeftStyle == 'invRound' || (bottomLeftStyle == 'default' && rectStyle == 'invRound' )) ||
				(bottomLeftStyle == 'fold' || (bottomLeftStyle == 'default' && rectStyle == 'fold' )))
		{
			c.moveTo(indent, h - size - indent);
		}
	};

	mxShapeBasicRect2.prototype.lineSWInner = function(c, x, y, w, h, rectStyle, bottomLeftStyle, size, indent, left)
	{
		if (!left)
		{
			c.lineTo(0, h - indent);
		}
		else if(bottomLeftStyle == 'square' || (bottomLeftStyle == 'default' && rectStyle == 'square' ))
		{
			c.lineTo(indent, h - indent);
		}
		else if((bottomLeftStyle == 'rounded' || (bottomLeftStyle == 'default' && rectStyle == 'rounded' )) ||
				(bottomLeftStyle == 'snip' || (bottomLeftStyle == 'default' && rectStyle == 'snip' )))
		{
			c.lineTo(indent, h - size - indent * 0.5);
		}
		else if((bottomLeftStyle == 'invRound' || (bottomLeftStyle == 'default' && rectStyle == 'invRound' )) ||
				(bottomLeftStyle == 'fold' || (bottomLeftStyle == 'default' && rectStyle == 'fold' )))
		{
				c.lineTo(indent, h - size - indent);
		}
	};

	mxShapeBasicRect2.prototype.moveSEInner = function(c, x, y, w, h, rectStyle, bottomRightStyle, size, indent, bottom)
	{
		if (!bottom)
		{
			c.moveTo(w - indent, h);
		}
		else if(bottomRightStyle == 'square' || (bottomRightStyle == 'default' && rectStyle == 'square' ))
		{
			c.moveTo(w - indent, h - indent);
		}
		else if((bottomRightStyle == 'rounded' || (bottomRightStyle == 'default' && rectStyle == 'rounded' )) ||
				(bottomRightStyle == 'snip' || (bottomRightStyle == 'default' && rectStyle == 'snip' )))
		{
			c.moveTo(w - indent, h - size - indent * 0.5);
		}
		else if((bottomRightStyle == 'invRound' || (bottomRightStyle == 'default' && rectStyle == 'invRound' )) ||
				(bottomRightStyle == 'fold' || (bottomRightStyle == 'default' && rectStyle == 'fold' )))
		{
			c.moveTo(w - indent, h - size - indent);
		}
	};

	mxShapeBasicRect2.prototype.lineSEInner = function(c, x, y, w, h, rectStyle, bottomRightStyle, size, indent, bottom)
	{
		if (!bottom)
		{
			c.lineTo(w - indent, h);
		}
		else if(bottomRightStyle == 'square' || (bottomRightStyle == 'default' && rectStyle == 'square' ))
		{
			c.lineTo(w - indent, h - indent);
		}
		else if((bottomRightStyle == 'rounded' || (bottomRightStyle == 'default' && rectStyle == 'rounded' )) ||
				(bottomRightStyle == 'snip' || (bottomRightStyle == 'default' && rectStyle == 'snip' )))
		{
			c.lineTo(w - indent, h - size - indent * 0.5);
		}
		else if((bottomRightStyle == 'invRound' || (bottomRightStyle == 'default' && rectStyle == 'invRound' )) ||
				(bottomRightStyle == 'fold' || (bottomRightStyle == 'default' && rectStyle == 'fold' )))
		{
			c.lineTo(w - indent, h - size - indent);
		}
	};

	mxShapeBasicRect2.prototype.moveNEInner = function(c, x, y, w, h, rectStyle, topRightStyle, size, indent, right)
	{
		if (!right)
		{
			c.moveTo(w, indent);
		}
		else if((topRightStyle == 'square' || (topRightStyle == 'default' && rectStyle == 'square' )) || right)
		{
			c.moveTo(w - indent, indent);
		}
		else if((topRightStyle == 'rounded' || (topRightStyle == 'default' && rectStyle == 'rounded' )) ||
				(topRightStyle == 'snip' || (topRightStyle == 'default' && rectStyle == 'snip' )))
		{
			c.moveTo(w - indent, size + indent * 0.5);
		}
		else if((topRightStyle == 'invRound' || (topRightStyle == 'default' && rectStyle == 'invRound' )) ||
				(topRightStyle == 'fold' || (topRightStyle == 'default' && rectStyle == 'fold' )))
		{
			c.moveTo(w - indent, size + indent);
		}
	};

	mxShapeBasicRect2.prototype.lineNEInner = function(c, x, y, w, h, rectStyle, topRightStyle, size, indent, right)
	{
		if (!right)
		{
			c.lineTo(w, indent);
		}
		else if((topRightStyle == 'square' || (topRightStyle == 'default' && rectStyle == 'square' )) || right)
		{
			c.lineTo(w - indent, indent);
		}
		else if((topRightStyle == 'rounded' || (topRightStyle == 'default' && rectStyle == 'rounded' )) ||
				(topRightStyle == 'snip' || (topRightStyle == 'default' && rectStyle == 'snip' )))
		{
			c.lineTo(w - indent, size + indent * 0.5);
		}
		else if((topRightStyle == 'invRound' || (topRightStyle == 'default' && rectStyle == 'invRound' )) ||
				(topRightStyle == 'fold' || (topRightStyle == 'default' && rectStyle == 'fold' )))
		{
			c.lineTo(w - indent, size + indent);
		}
	};

	mxShapeBasicRect2.prototype.moveNWInner = function(c, x, y, w, h, rectStyle, topLeftStyle, size, indent, top, left)
	{
		if (!top && !left)
		{
			c.moveTo(0, 0);
		}
		else if (!top && left)
		{
			c.moveTo(indent, 0);
		}
		else if (top && !left)
		{
			c.moveTo(0, indent);
		}
		else if(topLeftStyle == 'square' || (topLeftStyle == 'default' && rectStyle == 'square' ))
		{
			c.moveTo(indent, indent);
		}
		else if((topLeftStyle == 'rounded' || (topLeftStyle == 'default' && rectStyle == 'rounded' )) ||
				(topLeftStyle == 'snip' || (topLeftStyle == 'default' && rectStyle == 'snip' )))
		{
			c.moveTo(indent, size + indent * 0.5);
		}
		else if((topLeftStyle == 'invRound' || (topLeftStyle == 'default' && rectStyle == 'invRound' )) ||
				(topLeftStyle == 'fold' || (topLeftStyle == 'default' && rectStyle == 'fold' )))
		{
			c.moveTo(indent, size + indent);
		}
	};

	mxShapeBasicRect2.prototype.lineNWInner = function(c, x, y, w, h, rectStyle, topLeftStyle, size, indent, top, left)
	{
		if (!top && !left)
		{
			c.lineTo(0, 0);
		}
		else if (!top && left)
		{
			c.lineTo(indent, 0);
		}
		else if (top && !left)
		{
			c.lineTo(0, indent);
		}
		else if(topLeftStyle == 'square' || (topLeftStyle == 'default' && rectStyle == 'square' ))
		{
			c.lineTo(indent, indent);
		}
		else if((topLeftStyle == 'rounded' || (topLeftStyle == 'default' && rectStyle == 'rounded' )) ||
				(topLeftStyle == 'snip' || (topLeftStyle == 'default' && rectStyle == 'snip' )))
		{
			c.lineTo(indent, size + indent * 0.5);
		}
		else if((topLeftStyle == 'invRound' || (topLeftStyle == 'default' && rectStyle == 'invRound' )) ||
				(topLeftStyle == 'fold' || (topLeftStyle == 'default' && rectStyle == 'fold' )))
		{
			c.lineTo(indent, size + indent);
		}
	};

	mxShapeBasicRect2.prototype.paintFolds = function(c, x, y, w, h, rectStyle, topLeftStyle, topRightStyle, bottomRightStyle, bottomLeftStyle, size, top, right, bottom, left)
	{
		if (rectStyle == 'fold' || topLeftStyle == 'fold' || topRightStyle == 'fold' || bottomRightStyle == 'fold' || bottomLeftStyle == 'fold')
		{
			if ((topLeftStyle == 'fold' || (topLeftStyle == 'default' && rectStyle == 'fold' )) && (top && left))
			{
				c.moveTo(0, size);
				c.lineTo(size, size);
				c.lineTo(size, 0);
			}
			
			if ((topRightStyle == 'fold' || (topRightStyle == 'default' && rectStyle == 'fold' )) && (top && right))
			{
				c.moveTo(w - size, 0);
				c.lineTo(w - size, size);
				c.lineTo(w, size);
			}
			
			if ((bottomRightStyle == 'fold' || (bottomRightStyle == 'default' && rectStyle == 'fold' )) && (bottom && right))
			{
				c.moveTo(w - size, h);
				c.lineTo(w - size, h - size);
				c.lineTo(w, h - size);
			}
			
			if ((bottomLeftStyle == 'fold' || (bottomLeftStyle == 'default' && rectStyle == 'fold' )) && (bottom && left))
			{
				c.moveTo(0, h - size);
				c.lineTo(size, h - size);
				c.lineTo(size, h);
			}
		}
	};

	mxCellRenderer.registerShape(mxShapeBasicRect2.prototype.cst.RECT2, mxShapeBasicRect2);

	mxShapeBasicRect2.prototype.constraints = null;

	// FilledEdge shape
	function FilledEdge()
	{
		mxConnector.call(this);
	};
	mxUtils.extend(FilledEdge, mxConnector);

	/**
	 * The filled edge draws a line along its path, as wide as its stroke, so
	 * the rubberband of Fusion selects it where it crosses that line
	 * (Graph.getRegionIntersectionPath).
	 */
	FilledEdge.prototype.pathIsLine = true;
	
	FilledEdge.prototype.origPaintEdgeShape = FilledEdge.prototype.paintEdgeShape;
	FilledEdge.prototype.paintEdgeShape = function(c, pts)
	{
		// Markers modify incoming points array
		var temp = [];
		
		for (var i = 0; i < pts.length; i++)
		{
			temp.push(mxUtils.clone(pts[i]));
		}
		
		// paintEdgeShape resets dashed to false
		var dashed = c.state.dashed;
		var fixDash = c.state.fixDash;
		FilledEdge.prototype.origPaintEdgeShape.apply(this, [c, temp]);

		if (c.state.strokeWidth >= 3)
		{
			var fillClr = mxUtils.getValue(this.style, 'fillColor', null);
			
			if (fillClr != null)
			{
				c.setStrokeColor(fillClr);
				c.setStrokeWidth(c.state.strokeWidth - 2);
				c.setDashed(dashed, fixDash);
				
				FilledEdge.prototype.origPaintEdgeShape.apply(this, [c, pts]);
			}
		}
	};

	// Registers the filledEdge shape
	mxCellRenderer.registerShape('filledEdge', FilledEdge);

	// Tapered arrow shape: a band whose width changes linearly from startWidth
	// at the source to endWidth at the target (before the marker), filled with
	// fillColor (and gradientColor) and outlined with strokeColor
	function TaperedArrowShape()
	{
		mxConnector.call(this);
	};

	mxUtils.extend(TaperedArrowShape, mxConnector);

	TaperedArrowShape.prototype.defaultStartWidth = 12;

	TaperedArrowShape.prototype.defaultEndWidth = 2;

	TaperedArrowShape.prototype.getStartWidth = function()
	{
		return Math.max(0, mxUtils.getNumber(this.style, 'startWidth', this.defaultStartWidth));
	};

	TaperedArrowShape.prototype.getEndWidth = function()
	{
		return Math.max(0, mxUtils.getNumber(this.style, 'endWidth', this.defaultEndWidth));
	};

	TaperedArrowShape.prototype.augmentBoundingBox = function(bbox)
	{
		mxConnector.prototype.augmentBoundingBox.apply(this, arguments);

		// Allows for the band and the markers that are scaled with the width
		bbox.grow(Math.max(this.getStartWidth(), this.getEndWidth()) * this.scale);
	};

	TaperedArrowShape.prototype.paintLine = function(c, pts, rounded)
	{
		if (rounded)
		{
			var arcSize = mxUtils.getValue(this.style, mxConstants.STYLE_ARCSIZE,
				mxConstants.LINE_ARCSIZE) / 2;
			pts = this.getRoundedPoints(pts, arcSize);
		}

		this.paintTaperedLine(c, pts);
	};

	TaperedArrowShape.prototype.paintCurvedLine = function(c, pts)
	{
		this.paintTaperedLine(c, Graph.getCurvePoints(pts, false));
	};

	TaperedArrowShape.prototype.paintBezierLine = function(c, pts)
	{
		this.paintTaperedLine(c, Graph.getCurvePoints(pts, true));
	};

	/**
	 * Returns a fine polyline for the rounded corners that mxShape.addPoints
	 * paints for rounded connectors (quadratic curve through each waypoint,
	 * starting and ending arcSize away from it).
	 */
	TaperedArrowShape.prototype.getRoundedPoints = function(pts, arcSize)
	{
		var n = pts.length;

		if (n < 3 || pts.indexOf(null) >= 0)
		{
			return pts;
		}

		var steps = 8;
		var result = [pts[0]];
		var pt = pts[0];

		for (var i = 1; i < n - 1; i++)
		{
			var tmp = pts[i];
			var dx = pt.x - tmp.x;
			var dy = pt.y - tmp.y;

			if (dx == 0 && dy == 0)
			{
				continue;
			}

			var dist = Math.sqrt(dx * dx + dy * dy);
			var p1 = new mxPoint(tmp.x + dx * Math.min(arcSize, dist / 2) / dist,
				tmp.y + dy * Math.min(arcSize, dist / 2) / dist);
			result.push(p1);

			// Uses next non-overlapping point
			var next = pts[i + 1];

			while (i < n - 2 && Math.round(next.x - tmp.x) == 0 &&
				Math.round(next.y - tmp.y) == 0)
			{
				next = pts[i + 2];
				i++;
			}

			dx = next.x - tmp.x;
			dy = next.y - tmp.y;
			dist = Math.max(1, Math.sqrt(dx * dx + dy * dy));
			var p2 = new mxPoint(tmp.x + dx * Math.min(arcSize, dist / 2) / dist,
				tmp.y + dy * Math.min(arcSize, dist / 2) / dist);

			for (var t = 1; t <= steps; t++)
			{
				var u = t / steps, iu = 1 - u;
				result.push(new mxPoint(
					iu * iu * p1.x + 2 * iu * u * tmp.x + u * u * p2.x,
					iu * iu * p1.y + 2 * iu * u * tmp.y + u * u * p2.y));
			}

			pt = p2;
		}

		result.push(pts[n - 1]);

		return result;
	};

	/**
	 * Returns the point, the unit normal (screen coordinates) and the relative
	 * position (0 at the start, 1 at the end) of the painted center line at a
	 * short distance from its start or end, where the width handles are placed.
	 * Returns null if the shape has not been painted.
	 */
	TaperedArrowShape.prototype.getWidthHandleFrame = function(start)
	{
		var p = this.centerLine;

		if (p == null || p.length < 2 || this.centerLength == null ||
			!(this.centerLength > 0))
		{
			return null;
		}

		var s = this.scale;
		var tr = (this.state != null) ? this.state.view.translate : new mxPoint();
		var total = this.centerLength;
		var a = Math.min(total / 4, 24 / s);
		var n = p.length;
		var remaining = a;
		var q = null;
		var tx = 0, ty = 0;

		for (var i = 0; i < n - 1 && q == null; i++)
		{
			var p0 = (start) ? p[i] : p[n - 1 - i];
			var p1 = (start) ? p[i + 1] : p[n - 2 - i];
			var dx = p1.x - p0.x;
			var dy = p1.y - p0.y;
			var dist = Math.sqrt(dx * dx + dy * dy);

			if (dist > 0 && (dist >= remaining || i == n - 2))
			{
				var f = Math.min(1, remaining / dist);
				q = new mxPoint(p0.x + dx * f, p0.y + dy * f);

				// Tangent in the direction of the edge
				tx = ((start) ? dx : -dx) / dist;
				ty = ((start) ? dy : -dy) / dist;
			}
			else
			{
				remaining -= dist;
			}
		}

		if (q == null)
		{
			return null;
		}

		return {x: (q.x + tr.x) * s, y: (q.y + tr.y) * s, nx: -ty, ny: tx,
			t: (start) ? a / total : 1 - a / total};
	};

	TaperedArrowShape.prototype.paintTaperedLine = function(c, pts)
	{
		this.centerLine = null;
		this.centerLength = null;

		// Removes duplicate points
		var p = [];

		for (var i = 0; i < pts.length; i++)
		{
			if (pts[i] != null && (p.length == 0 ||
				pts[i].x != p[p.length - 1].x ||
				pts[i].y != p[p.length - 1].y))
			{
				p.push(pts[i]);
			}
		}

		if (p.length < 2)
		{
			return;
		}

		// Normals and lengths of the segments
		var normals = [];
		var lengths = [0];

		for (var i = 1; i < p.length; i++)
		{
			var dx = p[i].x - p[i - 1].x;
			var dy = p[i].y - p[i - 1].y;
			var dist = Math.sqrt(dx * dx + dy * dy);
			normals.push(new mxPoint(-dy / dist, dx / dist));
			lengths.push(lengths[i - 1] + dist);
		}

		var total = lengths[lengths.length - 1];

		// Painted center line for the width handles in model units. The
		// coordinates of the canvas include the view translate unless the
		// shape is painted in model units, where viewTranslate is 0.
		var tr = (this.viewTranslate != null) ? this.viewTranslate :
			((this.state != null) ? this.state.view.translate : new mxPoint());
		this.centerLine = [];

		for (var i = 0; i < p.length; i++)
		{
			this.centerLine.push(new mxPoint(p[i].x - tr.x, p[i].y - tr.y));
		}

		this.centerLength = total;

		var sw = this.getStartWidth();
		var ew = this.getEndWidth();
		var left = [];
		var right = [];

		for (var i = 0; i < p.length; i++)
		{
			var w = (sw + (ew - sw) * lengths[i] / total) / 2;
			var n0 = normals[Math.max(0, i - 1)];
			var n1 = normals[Math.min(normals.length - 1, i)];
			var nx = n0.x + n1.x;
			var ny = n0.y + n1.y;
			var nl = Math.sqrt(nx * nx + ny * ny);

			// Mitered offset limited to twice the width for sharp angles
			var cos = (nl == 0) ? 0 : nl / 2;
			var f = w / Math.max(0.5, cos);
			nx = (nl == 0) ? n1.x : nx / nl;
			ny = (nl == 0) ? n1.y : ny / nl;

			left.push(new mxPoint(p[i].x + nx * f, p[i].y + ny * f));
			right.push(new mxPoint(p[i].x - nx * f, p[i].y - ny * f));
		}

		// The inner side of corners and curves with a radius below the
		// half width loops back on itself
		var span = 2 * Math.max(sw, ew);
		left = this.removeLoops(left, lengths, span);
		right = this.removeLoops(right, lengths, span);

		// Adds the band to the current path, which is filled and stroked in
		// paintEdgeShape together with the filled markers
		c.begin();
		c.moveTo(left[0].x, left[0].y);

		for (var i = 1; i < left.length; i++)
		{
			c.lineTo(left[i].x, left[i].y);
		}

		// Heads that are part of the outline are added between the sides
		var endHead = (this.heads != null) ? this.heads[1] : null;
		var startHead = (this.heads != null) ? this.heads[0] : null;

		if (endHead != null)
		{
			c.lineTo(endHead.cl.x, endHead.cl.y);
			c.lineTo(endHead.tip.x, endHead.tip.y);
			c.lineTo(endHead.cr.x, endHead.cr.y);
		}

		for (var i = right.length - 1; i >= 0; i--)
		{
			c.lineTo(right[i].x, right[i].y);
		}

		if (startHead != null)
		{
			c.lineTo(startHead.cr.x, startHead.cr.y);
			c.lineTo(startHead.tip.x, startHead.tip.y);
			c.lineTo(startHead.cl.x, startHead.cl.y);
		}

		c.close();
		this.bandPainted = true;
	};

	/**
	 * Width factors of the heads that are painted as part of the outline of
	 * the band (see mxMarker.createArrow).
	 */
	TaperedArrowShape.prototype.outlineHeads = {'classic': 2, 'block': 2,
		'classicThin': 3, 'blockThin': 3};

	/**
	 * Markers are scaled with the width of the band at their end so that they
	 * are always wider than the band. Filled classic and block heads are
	 * stored in heads and painted as part of the outline of the band, like
	 * the head of flexArrow, and null is returned for them.
	 */
	TaperedArrowShape.prototype.createMarker = function(c, pts, source)
	{
		var result = null;
		var n = pts.length;
		var type = mxUtils.getValue(this.style, (source) ?
			mxConstants.STYLE_STARTARROW : mxConstants.STYLE_ENDARROW);
		var p0 = (source) ? pts[1] : pts[n - 2];
		var pe = (source) ? pts[0] : pts[n - 1];

		if (type != null && p0 != null && pe != null)
		{
			var dx = pe.x - p0.x;
			var dy = pe.y - p0.y;
			var dist = Math.sqrt(dx * dx + dy * dy);

			if (dist > 0)
			{
				var ux = dx / dist;
				var uy = dy / dist;
				var w = (source) ? this.getStartWidth() : this.getEndWidth();
				var wf = (this.isMergedMarker(source)) ? this.outlineHeads[type] : null;
				var size = mxUtils.getNumber(this.style, (source) ? mxConstants.STYLE_STARTSIZE :
					mxConstants.STYLE_ENDSIZE, mxConstants.DEFAULT_MARKERSIZE);

				if (wf != null)
				{
					// Same geometry as mxMarker.createArrow with the half width of
					// the head larger than the half width of the band
					size += w * wf / 2;
					var sw = this.strokewidth;
					var endOffsetX = ux * sw * 1.118;
					var endOffsetY = uy * sw * 1.118;
					var unitX = ux * (size + sw);
					var unitY = uy * (size + sw);
					var tip = new mxPoint(pe.x - endOffsetX, pe.y - endOffsetY);
					var f = (type == mxConstants.ARROW_CLASSIC ||
						type == mxConstants.ARROW_CLASSIC_THIN) ? 3 / 4 : 1;
					pe.x += -unitX * f - endOffsetX;
					pe.y += -unitY * f - endOffsetY;

					var c1 = new mxPoint(tip.x - unitX - unitY / wf, tip.y - unitY + unitX / wf);
					var c2 = new mxPoint(tip.x + unitY / wf - unitX, tip.y - unitY - unitX / wf);

					// Corners on the left and right side of the band (whose direction
					// is reversed at the start)
					this.heads[(source) ? 0 : 1] = (source) ? {cl: c2, tip: tip, cr: c1} :
						{cl: c1, tip: tip, cr: c2};
				}
				else
				{
					var filled = this.style[(source) ? mxConstants.STYLE_STARTFILL :
						mxConstants.STYLE_ENDFILL] != 0;
					result = mxMarker.createMarker(c, this, type, pe, ux, uy,
						size + w, source, this.strokewidth, filled);
				}
			}
		}

		return result;
	};

	/**
	 * Removes the local loops of the given offset polyline by cutting it at
	 * the self-intersections whose distance along the center line (lengths
	 * of the corresponding center points) is at most span, so that crossings
	 * of the edge itself are kept. Loops of at most maxLoopPoints points are
	 * cut, which limits the time for huge widths and many points.
	 */
	TaperedArrowShape.prototype.maxLoopPoints = 1000;

	TaperedArrowShape.prototype.removeLoops = function(pts, lengths, span)
	{
		var n = pts.length;
		var cur = pts[0];
		var result = [cur];
		var i = 0;

		while (i < n - 1)
		{
			var ip = null;
			var j = i + 2;

			while (j < n - 1 && j < i + 2 + this.maxLoopPoints &&
				lengths[j] - lengths[i + 1] <= span)
			{
				j++;
			}

			// Uses the last intersection to remove nested loops
			for (j--; j >= i + 2 && ip == null; j--)
			{
				ip = mxUtils.intersection(cur.x, cur.y, pts[i + 1].x, pts[i + 1].y,
					pts[j].x, pts[j].y, pts[j + 1].x, pts[j + 1].y);
			}

			if (ip != null)
			{
				cur = ip;
				i = j + 1;
			}
			else
			{
				cur = pts[i + 1];
				i++;
			}

			result.push(cur);
		}

		return result;
	};

	/**
	 * Markers that are painted as a single closed path and can be added to
	 * the path of the band.
	 */
	TaperedArrowShape.prototype.mergedMarkers = ['classic', 'classicThin', 'block',
		'blockThin', 'diamond', 'diamondThin', 'doubleBlock', 'box'];

	/**
	 * Returns true if the given marker is added to the path of the band so it
	 * is filled and stroked like the band (including gradients, fill styles
	 * and opacity), as the head of flexArrow.
	 */
	TaperedArrowShape.prototype.isMergedMarker = function(source)
	{
		return mxUtils.indexOf(this.mergedMarkers, mxUtils.getValue(this.style, (source) ?
				mxConstants.STYLE_STARTARROW : mxConstants.STYLE_ENDARROW, null)) >= 0 &&
			mxUtils.getValue(this.style, (source) ? mxConstants.STYLE_STARTFILL :
				mxConstants.STYLE_ENDFILL, 1) != 0 &&
			mxUtils.getValue(this.style, (source) ? mxConstants.STYLE_STARTFILLCOLOR :
				mxConstants.STYLE_ENDFILLCOLOR, null) == null;
	};

	/**
	 * Fills the band with the fill color (or gradient) and strokes its outline
	 * with the stroke color. Filled markers are part of the same path so that
	 * gradients and fill styles continue into the marker.
	 */
	TaperedArrowShape.prototype.paintEdgeShape = function(c, pts)
	{
		this.heads = [null, null];
		var sourceMarker = this.createMarker(c, pts, true);
		var targetMarker = this.createMarker(c, pts, false);
		var merged = [];
		var separate = [];

		if (sourceMarker != null)
		{
			((this.isMergedMarker(true)) ? merged : separate).push(
				{paint: sourceMarker, source: true});
		}

		if (targetMarker != null)
		{
			((this.isMergedMarker(false)) ? merged : separate).push(
				{paint: targetMarker, source: false});
		}

		// Makes the filled area clickable
		var prev = c.pointerEventsValue;
		c.pointerEventsValue = 'all';
		this.bandPainted = false;
		mxPolyline.prototype.paintEdgeShape.apply(this, arguments);
		c.pointerEventsValue = 'all';

		if (merged.length > 0)
		{
			if (!this.bandPainted)
			{
				c.begin();
				this.bandPainted = true;
			}

			// Collects the paths of the markers in the current path
			var begin = c.begin;
			var fill = c.fill;
			var stroke = c.stroke;
			var fillAndStroke = c.fillAndStroke;
			var nop = function() {};
			c.begin = nop;
			c.fill = nop;
			c.stroke = nop;
			c.fillAndStroke = nop;

			try
			{
				for (var i = 0; i < merged.length; i++)
				{
					merged[i].paint();
				}
			}
			finally
			{
				c.begin = begin;
				c.fill = fill;
				c.stroke = stroke;
				c.fillAndStroke = fillAndStroke;
			}
		}

		// Outlines (selection border and the preview of the edge handler)
		// replace fillAndStroke with stroke
		if (this.bandPainted)
		{
			c.fillAndStroke();
		}

		c.pointerEventsValue = prev;

		// Other markers use the fill color of the band without gradient
		if (separate.length > 0)
		{
			c.setShadow(false);
			c.setDashed(false);

			for (var i = 0; i < separate.length; i++)
			{
				c.setFillColor(mxUtils.getValue(this.style, (separate[i].source) ?
					mxConstants.STYLE_STARTFILLCOLOR : mxConstants.STYLE_ENDFILLCOLOR,
					this.fill));
				separate[i].paint();
			}
		}
	};

	// Registers the tapered arrow shape
	mxCellRenderer.registerShape('taperedArrow', TaperedArrowShape);

	// Pipe shape
	function PipeShape()
	{
		mxConnector.call(this);
	};
	
	mxUtils.extend(PipeShape, mxConnector);
	
	PipeShape.prototype.defaultWidth = 4;

	PipeShape.prototype.getEdgeWidth = function()
	{
		return  Math.max(0, mxUtils.getNumber(this.style, 'width', this.defaultWidth));
	};

	PipeShape.prototype.getFlowAnimationPath = function()
	{
		// The second line stroke (inner pipe) only exists when a fillColor
		// is set - fall back to the casing stroke for hollow pipes.
		return mxShape.prototype.getFlowAnimationPath.call(this, 2) ||
			mxShape.prototype.getFlowAnimationPath.call(this);
	};

	PipeShape.prototype.origPaintEdgeShape = PipeShape.prototype.paintEdgeShape;
	PipeShape.prototype.paintEdgeShape = function(c, pts)
	{
		// Markers modify incoming points array
		var temp = [];
		
		for (var i = 0; i < pts.length; i++)
		{
			temp.push(mxUtils.clone(pts[i]));
		}
		
		// paintEdgeShape resets dashed to false
		var dashed = c.state.dashed;
		var fixDash = c.state.fixDash;
		var width = this.getEdgeWidth();
		c.setStrokeWidth(width + 2 * this.strokewidth);
		c.setDashed(false);

		PipeShape.prototype.origPaintEdgeShape.apply(this, [c, temp]);

		var fillClr = mxUtils.getValue(this.style, 'fillColor', null);
		
		if (fillClr != null)
		{
			c.setStrokeWidth(width);
			c.setStrokeColor(fillClr);
			c.setDashed(dashed, fixDash);
			
			PipeShape.prototype.origPaintEdgeShape.apply(this, [c, pts]);
		}
	};
	
	// Registers the pipe shape
	mxCellRenderer.registerShape('pipe', PipeShape);

	// Zigzag/Wave vertex shape
	// size = half-wavelength in absolute graph units (controls tooth spacing)
	// Height of shape sets amplitude. Rounded toggle switches zigzag/wave.
	// Width adds/removes teeth without changing tooth size.
	function ZigzagShape()
	{
		mxActor.call(this);
	};

	mxUtils.extend(ZigzagShape, mxRectangleShape);

	ZigzagShape.prototype.size = 10;

	// Maximum number of full segments
	ZigzagShape.prototype.maxSegments = 10000;

	ZigzagShape.prototype.isRoundable = function()
	{
		return true;
	};

	ZigzagShape.prototype.paintVertexShape = function(c, x, y, w, h)
	{
		c.translate(x, y);

		// Background fill
		var fillClr = mxUtils.getValue(this.style, mxConstants.STYLE_FILLCOLOR, null);

		if (fillClr != null && fillClr != mxConstants.NONE)
		{
			c.setStrokeColor('none');
			c.begin();
			c.rect(0, 0, w, h);
			c.fillAndStroke();
			c.setStrokeColor(this.stroke);
		}

		var size = Math.max(5, parseFloat(
			mxUtils.getValue(this.style, 'size', this.size)));
		var centerY = h / 2;

		// Inset peaks so stroke stays within bounds
		// Zigzag needs more margin due to miter joins at sharp peaks
		var sw = this.strokewidth;
		var inset = this.isRounded ? sw / 2 : sw;
		var topY = inset;
		var bottomY = h - inset;

		// Number of full peak-to-peak segments, adjusted to fit width and limited for huge widths
		var numFull = Math.min(Math.max(1, Math.round(w / size) - 1), this.maxSegments);
		var halfWave = w / (numFull + 1);
		// End segments are half-width so angle matches middle segments
		var halfEnd = halfWave / 2;

		c.begin();
		c.moveTo(0, centerY);

		if (this.isRounded)
		{
			var k = 0.4;

			// Start half-segment: (0, centerY) to (halfEnd, topY)
			c.curveTo(
				k * halfEnd, centerY - (centerY - topY) * k,
				(1 - k) * halfEnd, topY,
				halfEnd, topY);

			// Full peak-to-peak segments
			for (var j = 0; j < numFull; j++)
			{
				var sx = halfEnd + j * halfWave;
				var ex = sx + halfWave;
				var sy = (j % 2 == 0) ? topY : bottomY;
				var ey = (j % 2 == 0) ? bottomY : topY;

				c.curveTo(
					sx + k * halfWave, sy,
					ex - k * halfWave, ey,
					ex, ey);
			}

			// End half-segment: last peak to (w, centerY)
			var lastX = halfEnd + numFull * halfWave;
			var lastY = (numFull % 2 == 0) ? topY : bottomY;
			var dirSign = (lastY == topY) ? 1 : -1;

			c.curveTo(
				lastX + k * halfEnd, lastY,
				w - k * halfEnd, centerY - dirSign * (centerY - topY) * k,
				w, centerY);
		}
		else
		{
			// Start half-segment
			c.lineTo(halfEnd, topY);

			// Full peak-to-peak segments
			for (var j = 0; j < numFull; j++)
			{
				var ex = halfEnd + (j + 1) * halfWave;
				var ey = (j % 2 == 0) ? bottomY : topY;
				c.lineTo(ex, ey);
			}

			// End half-segment
			c.lineTo(w, centerY);
		}

		c.stroke();

		if (this.glass && !this.outline && this.fill != null && this.fill != mxConstants.NONE)
		{
			c.setShadow(false);
			this.paintGlassEffect(c, 0, 0, w, h, 0);
		}
	};

	mxCellRenderer.registerShape('zigzag', ZigzagShape);

	// Implements custom colors for shapes
	if (typeof StyleFormatPanel !== 'undefined')
	{
		(function()
		{
			var styleFormatPanelGetCustomColors = StyleFormatPanel.prototype.getCustomColors;
			
			StyleFormatPanel.prototype.getCustomColors = function()
			{
				var ss = this.editorUi.getSelectionState();
				var result = styleFormatPanelGetCustomColors.apply(this, arguments);
				
				if (ss.style.shape == 'umlFrame')
				{
					result.push({title: mxResources.get('laneColor'),
						key: 'swimlaneFillColor',
						defaultValue: 'default'});
				}
				
				return result;
			};
		})();
	}
	
	// Registers and defines the custom marker
	mxMarker.addMarker('dash', function(c, shape, type, pe, unitX, unitY, size, source, sw, filled)
	{
		var nx = unitX * (size + sw + 1);
		var ny = unitY * (size + sw + 1);

		return function()
		{
			c.begin();
			c.moveTo(pe.x - nx / 2 - ny / 2, pe.y - ny / 2 + nx / 2);
			c.lineTo(pe.x + ny / 2 - 3 * nx / 2, pe.y - 3 * ny / 2 - nx / 2);
			c.stroke();
		};
	});

	// Registers and defines the custom marker
	mxMarker.addMarker('box', function(c, shape, type, pe, unitX, unitY, size, source, sw, filled)
	{
		var nx = unitX * (size + sw + 1);
		var ny = unitY * (size + sw + 1);
		var px = pe.x + nx / 2;
		var py = pe.y + ny / 2;
		
		pe.x -= nx;
		pe.y -= ny;

		return function()
		{
			c.begin();
			c.moveTo(px - nx / 2 - ny / 2, py - ny / 2 + nx / 2);
			c.lineTo(px - nx / 2 + ny / 2, py - ny / 2 - nx / 2);
			c.lineTo(px + ny / 2 - 3 * nx / 2, py - 3 * ny / 2 - nx / 2);
			c.lineTo(px - ny / 2 - 3 * nx / 2, py - 3 * ny / 2 + nx / 2);
			c.close();
			
			if (filled)
			{
				c.fillAndStroke();
			}
			else
			{
				c.stroke();
			}
		};
	});
	
	// Registers and defines the custom marker
	mxMarker.addMarker('cross', function(c, shape, type, pe, unitX, unitY, size, source, sw, filled)
	{
		var nx = unitX * (size + sw + 1);
		var ny = unitY * (size + sw + 1);

		return function()
		{
			c.begin();
			c.moveTo(pe.x - nx / 2 - ny / 2, pe.y - ny / 2 + nx / 2);
			c.lineTo(pe.x + ny / 2 - 3 * nx / 2, pe.y - 3 * ny / 2 - nx / 2);
			c.moveTo(pe.x - nx / 2 + ny / 2, pe.y - ny / 2 - nx / 2);
			c.lineTo(pe.x - ny / 2 - 3 * nx / 2, pe.y - 3 * ny / 2 + nx / 2);
			c.stroke();
		};
	});
	
	function circleMarker(c, shape, type, pe, unitX, unitY, size, source, sw, filled)
	{
		var a = size / 2;
		var size = size + sw;

		var pt = pe.clone();
		
		pe.x -= unitX * (2 * size + sw);
		pe.y -= unitY * (2 * size + sw);
		
		unitX = unitX * (size + sw);
		unitY = unitY * (size + sw);

		return function()
		{
			c.ellipse(pt.x - unitX - size, pt.y - unitY - size, 2 * size, 2 * size);
			
			if (filled)
			{
				c.fillAndStroke();
			}
			else
			{
				c.stroke();
			}
		};
	};
	
	mxMarker.addMarker('circle', circleMarker);
	mxMarker.addMarker('circlePlus', function(c, shape, type, pe, unitX, unitY, size, source, sw, filled)
	{
		var pt = pe.clone();
		var fn = circleMarker.apply(this, arguments);
		var nx = unitX * (size + 2 * sw); // (size + sw + 1);
		var ny = unitY * (size + 2 * sw); //(size + sw + 1);

		return function()
		{
			fn.apply(this, arguments);

			c.begin();
			c.moveTo(pt.x - unitX * (sw), pt.y - unitY * (sw));
			c.lineTo(pt.x - 2 * nx + unitX * (sw), pt.y - 2 * ny + unitY * (sw));
			c.moveTo(pt.x - nx - ny + unitY * sw, pt.y - ny + nx - unitX * sw);
			c.lineTo(pt.x + ny - nx - unitY * sw, pt.y - ny - nx + unitX * sw);
			c.stroke();
		};
	});
	
	// Registers and defines the custom marker
	mxMarker.addMarker('halfCircle', function(c, shape, type, pe, unitX, unitY, size, source, sw, filled)
	{
		var nx = unitX * (size + sw + 1);
		var ny = unitY * (size + sw + 1);
		var pt = pe.clone();
		
		pe.x -= nx;
		pe.y -= ny;

		return function()
		{
			c.begin();
			c.moveTo(pt.x - ny, pt.y + nx);
			c.quadTo(pe.x - ny, pe.y + nx, pe.x, pe.y);
			c.quadTo(pe.x + ny, pe.y - nx, pt.x + ny, pt.y - nx);
			c.stroke();
		};
	});

	mxMarker.addMarker('async', function(c, shape, type, pe, unitX, unitY, size, source, sw, filled)
	{
		// The angle of the forward facing arrow sides against the x axis is
		// 26.565 degrees, 1/sin(26.565) = 2.236 / 2 = 1.118 ( / 2 allows for
		// only half the strokewidth is processed ).
		var endOffsetX = unitX * sw * 1.118;
		var endOffsetY = unitY * sw * 1.118;
		
		unitX = unitX * (size + sw);
		unitY = unitY * (size + sw);

		var pt = pe.clone();
		pt.x -= endOffsetX;
		pt.y -= endOffsetY;
		
		var f = 1;
		pe.x += -unitX * f - endOffsetX;
		pe.y += -unitY * f - endOffsetY;
		
		return function()
		{
			c.begin();
			c.moveTo(pt.x, pt.y);
			
			if (source)
			{
				c.lineTo(pt.x - unitX - unitY / 2, pt.y - unitY + unitX / 2);
			}
			else
			{
				c.lineTo(pt.x + unitY / 2 - unitX, pt.y - unitY - unitX / 2);
			}
			
			c.lineTo(pt.x - unitX, pt.y - unitY);
			c.close();

			if (filled)
			{
				c.fillAndStroke();
			}
			else
			{
				c.stroke();
			}
		};
	});
	
	function createOpenAsyncArrow(widthFactor)
	{
		widthFactor = (widthFactor != null) ? widthFactor : 2;
		
		return function(c, shape, type, pe, unitX, unitY, size, source, sw, filled)
		{
			unitX = unitX * (size + sw);
			unitY = unitY * (size + sw);
			
			var pt = pe.clone();

			return function()
			{
				c.begin();
				c.moveTo(pt.x, pt.y);
				
				if (source)
				{
					c.lineTo(pt.x - unitX - unitY / widthFactor, pt.y - unitY + unitX / widthFactor);
				}
				else
				{
					c.lineTo(pt.x + unitY / widthFactor - unitX, pt.y - unitY - unitX / widthFactor);
				}
				
				c.stroke();
			};
		}
	};
	
	mxMarker.addMarker('openAsync', createOpenAsyncArrow(2));

	// Mermaid class-diagram relation markers. The upstream mermaid markers
	// are 17 units long and 12 wide (extension triangle path
	// `M 1,7 L18,13 V 1`, composition/aggregation diamond
	// `M 18,7 L9,13 L1,7 L9,1`) — a 17:6 length to half-width ratio that
	// no stock marker matches (block/diamond are 1:1, diamondThin 1.7:1).
	// Both scale with Size, so endSize=17 reproduces mermaid's dimensions
	// exactly. The tip sits on the raw edge endpoint (no strokewidth
	// pull-back) so the marker touches the node border like mermaid's
	// refX=1 marker anchoring does.
	function createMermaidTriangle()
	{
		var wf = 17 / 6;

		return function(c, shape, type, pe, unitX, unitY, size, source, sw, filled)
		{
			unitX = unitX * (size + sw);
			unitY = unitY * (size + sw);

			var pt = pe.clone();
			pe.x -= unitX;
			pe.y -= unitY;

			return function()
			{
				c.begin();
				c.moveTo(pt.x, pt.y);
				c.lineTo(pt.x - unitX - unitY / wf, pt.y - unitY + unitX / wf);
				c.lineTo(pt.x - unitX + unitY / wf, pt.y - unitY - unitX / wf);
				c.close();

				if (filled)
				{
					c.fillAndStroke();
				}
				else
				{
					c.stroke();
				}
			};
		};
	};

	mxMarker.addMarker('mermaidExtension', createMermaidTriangle());

	mxMarker.addMarker('mermaidDiamond', function(c, shape, type, pe, unitX, unitY, size, source, sw, filled)
	{
		var wf = 17 / 6;

		unitX = unitX * (size + sw);
		unitY = unitY * (size + sw);

		var pt = pe.clone();
		pe.x -= unitX;
		pe.y -= unitY;

		return function()
		{
			c.begin();
			c.moveTo(pt.x, pt.y);
			c.lineTo(pt.x - unitX / 2 - unitY / wf, pt.y - unitY / 2 + unitX / wf);
			c.lineTo(pt.x - unitX, pt.y - unitY);
			c.lineTo(pt.x - unitX / 2 + unitY / wf, pt.y - unitY / 2 - unitX / wf);
			c.close();

			if (filled)
			{
				c.fillAndStroke();
			}
			else
			{
				c.stroke();
			}
		};
	});

	function arrow(canvas, shape, type, pe, unitX, unitY, size, source, sw, filled)
	{
		// The angle of the forward facing arrow sides against the x axis is
		// 26.565 degrees, 1/sin(26.565) = 2.236 / 2 = 1.118 ( / 2 allows for
		// only half the strokewidth is processed ).
		var endOffsetX = unitX * sw * 1.118;
		var endOffsetY = unitY * sw * 1.118;
		
		unitX = unitX * (size + sw);
		unitY = unitY * (size + sw);

		var pt = pe.clone();
		pt.x -= endOffsetX;
		pt.y -= endOffsetY;
		
		var f = (type != mxConstants.ARROW_CLASSIC && type != mxConstants.ARROW_CLASSIC_THIN) ? 1 : 3 / 4;
		pe.x += -unitX * f - endOffsetX;
		pe.y += -unitY * f - endOffsetY;
		
		return function()
		{
			canvas.begin();
			canvas.moveTo(pt.x, pt.y);
			canvas.lineTo(pt.x - unitX - unitY / widthFactor, pt.y - unitY + unitX / widthFactor);
		
			if (type == mxConstants.ARROW_CLASSIC || type == mxConstants.ARROW_CLASSIC_THIN)
			{
				canvas.lineTo(pt.x - unitX * 3 / 4, pt.y - unitY * 3 / 4);
			}
		
			canvas.lineTo(pt.x + unitY / widthFactor - unitX, pt.y - unitY - unitX / widthFactor);
			canvas.close();

			if (filled)
			{
				canvas.fillAndStroke();
			}
			else
			{
				canvas.stroke();
			}
		};
	}
	
	// CurvedTextShape - renders cell label along a curved path
	function CurvedTextShape()
	{
		mxRectangleShape.call(this);
	};

	mxUtils.extend(CurvedTextShape, mxRectangleShape);

	CurvedTextShape.prototype.arcStartY = 25;
	CurvedTextShape.prototype.arcMidY = -25;
	CurvedTextShape.prototype.arcEndY = 25;

	CurvedTextShape.prototype.paintForeground = function(c, x, y, w, h)
	{
		mxRectangleShape.prototype.paintForeground.apply(this, arguments);

		if (this.state == null)
		{
			return;
		}

		var graph = this.state.view.graph;

		// Hide curved text while editing
		if (graph.cellEditor != null &&
			graph.cellEditor.editingCell == this.state.cell)
		{
			return;
		}

		var label = graph.convertValueToString(this.state.cell);

		if (label == null || label.length == 0)
		{
			return;
		}

		var startY = parseFloat(mxUtils.getValue(this.style,
			'arcStartY', this.arcStartY));
		var midYOffset = parseFloat(mxUtils.getValue(this.style,
			'arcMidY', this.arcMidY));
		var endY = parseFloat(mxUtils.getValue(this.style,
			'arcEndY', this.arcEndY));
		var curveType = mxUtils.getValue(this.style, 'curveType', 'round');

		// SVG textPath rendering (requires mxSvgCanvas2D)
		if (c.root != null && typeof c.getBaseUrl === 'function')
		{
			// Remove previous custom group from prior repaint
			if (this._curvedTextGroup != null && this._curvedTextGroup.parentNode != null)
			{
				this._curvedTextGroup.parentNode.removeChild(this._curvedTextGroup);
			}

			this._curvedTextGroup = null;

			c.translate(x, y);
			var s = c.state;

			var fontSize = parseFloat(mxUtils.getValue(this.style,
				mxConstants.STYLE_FONTSIZE, mxConstants.DEFAULT_FONTSIZE));

			// Inset path by half font size to keep text inside bounds
			var inset = fontSize / 2;

			// Natural curve geometry (independent of cell height)
			var chordMidY = (startY + endY) / 2;

			// Clamp mid symmetrically: at least the default range,
			// minor increase when height allows in both directions
			var defaultMid = Math.abs(CurvedTextShape.prototype.arcMidY);
			var maxMid = Math.max(defaultMid,
				Math.min(chordMidY, h - chordMidY));
			midYOffset = Math.max(-maxMid, Math.min(maxMid, midYOffset));

			var naturalMidY = chordMidY + midYOffset;

			// Curve's natural bounding box
			var curveTopY = Math.min(startY, endY, naturalMidY);
			var curveBottomY = Math.max(startY, endY, naturalMidY);
			var curveNaturalHeight = curveBottomY - curveTopY;

			// Vertical alignment positions curve within cell
			var verticalAlign = mxUtils.getValue(this.style,
				mxConstants.STYLE_VERTICAL_ALIGN, mxConstants.ALIGN_MIDDLE);
			var padding = inset;
			var yOffset;

			if (verticalAlign == mxConstants.ALIGN_TOP)
			{
				yOffset = padding - curveTopY;
			}
			else if (verticalAlign == mxConstants.ALIGN_BOTTOM)
			{
				yOffset = (h - padding) - curveBottomY;
			}
			else // middle
			{
				yOffset = (h - curveNaturalHeight) / 2 - curveTopY;
			}

			// Store for handle synchronization
			this._curveYOffset = yOffset;

			// Control points with vertical offset (NOT clamped - curve
			// shape is independent of cell height)
			var lx0 = inset;
			var ly0 = startY + yOffset;
			var lx2 = w - inset;
			var ly2 = endY + yOffset;
			var lx1 = (lx0 + lx2) / 2;
			var ly1 = naturalMidY + yOffset;



			// Convert to screen coordinates
			var sx0 = (lx0 + s.dx) * s.scale;
			var sy0 = (ly0 + s.dy) * s.scale;
			var sx1 = (lx1 + s.dx) * s.scale;
			var sy1 = (ly1 + s.dy) * s.scale;
			var sx2 = (lx2 + s.dx) * s.scale;
			var sy2 = (ly2 + s.dy) * s.scale;

			var pathD;
			var pathLen;

			if (curveType == 'round')
			{
				// Circular arc mode
				var chord = Math.sqrt((sx2 - sx0) * (sx2 - sx0) + (sy2 - sy0) * (sy2 - sy0));
				// Sagitta: perpendicular distance from chord midpoint to arc
				var chordMidX = (sx0 + sx2) / 2;
				var chordMidY = (sy0 + sy2) / 2;
				var sag = Math.sqrt((sx1 - chordMidX) * (sx1 - chordMidX) +
					(sy1 - chordMidY) * (sy1 - chordMidY));

				if (sag < 0.5)
				{
					// Nearly straight - use a line
					pathD = 'M ' + c.format(sx0) + ' ' + c.format(sy0) +
						' L ' + c.format(sx2) + ' ' + c.format(sy2);
					pathLen = chord;
				}
				else
				{
					var halfChord = chord / 2;
					var radius = (halfChord * halfChord) / (2 * sag) + sag / 2;

					// Sweep direction: arc must curve toward the control point
					// Use cross product of chord vector and control offset to determine side
					var cdx = sx2 - sx0, cdy = sy2 - sy0;
					var pdx = sx1 - sx0, pdy = sy1 - sy0;
					var cross = cdx * pdy - cdy * pdx;
					var sweep = (cross > 0) ? 0 : 1;

					// When sagitta exceeds half-chord, the arc spans > 180°
					// and we need the major arc (large-arc-flag=1)
					var largeArc = (sag > halfChord) ? 1 : 0;

					pathD = 'M ' + c.format(sx0) + ' ' + c.format(sy0) +
						' A ' + c.format(radius) + ' ' + c.format(radius) +
						' 0 ' + largeArc + ' ' + sweep +
						' ' + c.format(sx2) + ' ' + c.format(sy2);

					// Arc length: R * theta
					var sinVal = Math.min(1, halfChord / radius);
					var theta = 2 * Math.asin(sinVal);

					if (largeArc)
					{
						theta = 2 * Math.PI - theta;
					}

					pathLen = radius * theta;
				}
			}
			else
			{
				// Quadratic Bezier mode
				pathD = 'M ' + c.format(sx0) + ' ' + c.format(sy0) +
					' Q ' + c.format(sx1) + ' ' + c.format(sy1) +
					' ' + c.format(sx2) + ' ' + c.format(sy2);

				var dx01 = sx1 - sx0, dy01 = sy1 - sy0;
				var dx12 = sx2 - sx1, dy12 = sy2 - sy1;
				var dx02 = sx2 - sx0, dy02 = sy2 - sy0;
				pathLen = (Math.sqrt(dx01 * dx01 + dy01 * dy01) +
					Math.sqrt(dx12 * dx12 + dy12 * dy12) +
					Math.sqrt(dx02 * dx02 + dy02 * dy02)) / 2;
			}

			// Unique path ID (use object identity to avoid collisions across graphs)
			var pathId = (c.idPrefix || '') + 'ctp-' + mxObjectIdentity.get(this);
			var useBaseUrl = !mxClient.IS_CHROMEAPP && c.root.ownerDocument == document;
			var base = useBaseUrl ? c.getBaseUrl().replace(/([\(\)])/g, '\\$1') : '';

			// Create group with rotation/flip transform
			var group = c.createElement('g');
			var tr = s.transform || '';

			if (tr.length > 0)
			{
				group.setAttribute('transform', tr);
			}

			if (s.alpha < 1)
			{
				group.setAttribute('opacity', s.alpha);
			}

			// Path definition in local defs
			var defs = c.createElement('defs');
			var path = c.createElement('path');
			path.setAttribute('id', pathId);
			path.setAttribute('d', pathD);
			defs.appendChild(path);
			group.appendChild(defs);

			// Text element
			var text = c.createElement('text');
			var fontFamily = mxUtils.getValue(this.style,
				mxConstants.STYLE_FONTFAMILY, mxConstants.DEFAULT_FONTFAMILY);
			var fontColor = mxUtils.getValue(this.style,
				mxConstants.STYLE_FONTCOLOR, '#000000');
			var fontStyle = mxUtils.getValue(this.style,
				mxConstants.STYLE_FONTSTYLE, 0);

			text.setAttribute('font-size', (fontSize * s.scale) + 'px');
			text.setAttribute('font-family', mxUtils.parseCssFontFamily(fontFamily));

			// Ignores colors that load resources (see mxAbstractCanvas2D.setFontColor)
			text.setAttribute('fill', (mxUtils.hasResourceReference(fontColor)) ?
				'#000000' : fontColor);

			if ((fontStyle & mxConstants.FONT_BOLD) == mxConstants.FONT_BOLD)
			{
				text.setAttribute('font-weight', 'bold');
			}

			if ((fontStyle & mxConstants.FONT_ITALIC) == mxConstants.FONT_ITALIC)
			{
				text.setAttribute('font-style', 'italic');
			}

			var txtDecor = [];

			if ((fontStyle & mxConstants.FONT_UNDERLINE) == mxConstants.FONT_UNDERLINE)
			{
				txtDecor.push('underline');
			}

			if ((fontStyle & mxConstants.FONT_STRIKETHROUGH) == mxConstants.FONT_STRIKETHROUGH)
			{
				txtDecor.push('line-through');
			}

			if (txtDecor.length > 0)
			{
				text.setAttribute('text-decoration', txtDecor.join(' '));

				if ((fontStyle & mxConstants.FONT_UNDERLINE_DOTTED) == mxConstants.FONT_UNDERLINE_DOTTED)
				{
					text.style.textDecorationStyle = 'dotted';
				}
			}

			// Alignment
			var align = mxUtils.getValue(this.style,
				mxConstants.STYLE_ALIGN, mxConstants.ALIGN_CENTER);
			var anchor = 'middle';
			var offset = '50%';

			if (align == mxConstants.ALIGN_LEFT)
			{
				anchor = 'start';
				offset = '0%';
			}
			else if (align == mxConstants.ALIGN_RIGHT)
			{
				anchor = 'end';
				offset = '100%';
			}

			text.setAttribute('text-anchor', anchor);
			text.setAttribute('dominant-baseline', 'central');

			// textPath element
			var textPath = c.createElement('textPath');
			textPath.setAttribute('startOffset', offset);

			var hrefVal = (useBaseUrl ? base : '') + '#' + pathId;
			textPath.setAttribute('href', hrefVal);

			if (useBaseUrl)
			{
				textPath.setAttributeNS('http://www.w3.org/1999/xlink',
					'xlink:href', hrefVal);
			}

			// Always set textLength so spacing adjusts smoothly with path length
			textPath.setAttribute('textLength', pathLen);
			textPath.setAttribute('lengthAdjust', 'spacing');

			mxUtils.write(textPath, label);
			text.appendChild(textPath);
			group.appendChild(text);
			c.root.appendChild(group);
			this._curvedTextGroup = group;
		}
		else
		{
			// Fallback for non-SVG canvas: render as plain centered text
			c.text(x + w / 2, y + h / 2, 0, 0, label, mxConstants.ALIGN_CENTER,
				mxConstants.ALIGN_MIDDLE, false, '', null, false, 0);
		}
	};

	CurvedTextShape.prototype.destroy = function()
	{
		if (this._curvedTextGroup != null && this._curvedTextGroup.parentNode != null)
		{
			this._curvedTextGroup.parentNode.removeChild(this._curvedTextGroup);
		}

		this._curvedTextGroup = null;
		mxRectangleShape.prototype.destroy.apply(this, arguments);
	};

	mxCellRenderer.registerShape('curvedText', CurvedTextShape);

	// Gitgraph commit tag shape — a paper-tag silhouette with a pointed
	// left tab and a pierce-hole circle, matching upstream mermaid's
	// tag-label-bkg polygon. Params:
	//   tabSize    — horizontal extent of the pointed tab (default 8)
	//   tabInset   — height of the flat tip of the tab (default 4)
	//   holeSize   — radius of the pierce hole (default 1.5)
	//   holeColor  — fill color of the pierce hole (default #333)
	function GitTagShape()
	{
		mxActor.call(this);
	};

	mxUtils.extend(GitTagShape, mxActor);

	GitTagShape.prototype.tabSize = 8;
	GitTagShape.prototype.tabInset = 4;
	GitTagShape.prototype.holeSize = 1.0;

	GitTagShape.prototype.isRoundable = function()
	{
		return false;
	};

	GitTagShape.prototype.redrawPath = function(c, x, y, w, h)
	{
		var tabSize = Math.max(0, Math.min(w,
			parseFloat(mxUtils.getValue(this.style, 'tabSize', this.tabSize))));
		var tabInset = Math.max(0, Math.min(h,
			parseFloat(mxUtils.getValue(this.style, 'tabInset', this.tabInset))));
		var tabY1 = (h - tabInset) / 2;
		var tabY2 = tabY1 + tabInset;

		c.moveTo(0, tabY1);
		c.lineTo(0, tabY2);
		c.lineTo(tabSize, h);
		c.lineTo(w, h);
		c.lineTo(w, 0);
		c.lineTo(tabSize, 0);
		c.close();
		c.end();
	};

	// mxActor's paintVertexShape applies c.translate(x, y) then calls
	// redrawPath + fillAndStroke, and does not invoke paintForeground. So
	// we override paintVertexShape to call super and then draw the hole in
	// the same translated frame (local coords starting at 0, 0).
	GitTagShape.prototype.paintVertexShape = function(c, x, y, w, h)
	{
		mxActor.prototype.paintVertexShape.apply(this, arguments);

		var holeSize = Math.max(0,
			parseFloat(mxUtils.getValue(this.style, 'holeSize', this.holeSize)));

		if (holeSize <= 0)
		{
			return;
		}

		var tabSize = parseFloat(mxUtils.getValue(this.style, 'tabSize', this.tabSize));
		var holeColor = mxUtils.getValue(this.style, 'holeColor',
			mxUtils.getValue(this.style, mxConstants.STYLE_FONTCOLOR, '#333333'));

		c.setFillColor(holeColor);
		c.setStrokeColor(holeColor);
		c.begin();
		c.ellipse(tabSize / 2 - holeSize, h / 2 - holeSize, holeSize * 2, holeSize * 2);
		c.fillAndStroke();
	};

	GitTagShape.prototype.getLabelBounds = function(rect)
	{
		// Label lives in the body (to the right of the tab), not the tab.
		var tabSize = parseFloat(mxUtils.getValue(this.style, 'tabSize', this.tabSize)) * this.scale;
		return new mxRectangle(rect.x + tabSize, rect.y, rect.width - tabSize, rect.height);
	};

	mxCellRenderer.registerShape('gitTag', GitTagShape);

	// Gitgraph merge-commit shape — outer branch-colored circle with an
	// inner lavender circle, rendered as a single cell (no group/children).
	function GitMergeCommitShape()
	{
		mxShape.call(this);
	};

	mxUtils.extend(GitMergeCommitShape, mxShape);

	GitMergeCommitShape.prototype.paintVertexShape = function(c, x, y, w, h)
	{
		var innerColor = mxUtils.getValue(this.style, 'innerColor', '#ECECFF');

		c.translate(x, y);

		c.ellipse(0, 0, w, h);
		c.fillAndStroke();

		var innerD = Math.min(w, h) * 0.6;
		var ix = (w - innerD) / 2;
		var iy = (h - innerD) / 2;

		c.setFillColor(innerColor);
		c.setStrokeColor(innerColor);
		c.ellipse(ix, iy, innerD, innerD);
		c.fillAndStroke();
	};

	mxCellRenderer.registerShape('gitMergeCommit', GitMergeCommitShape);

	// Gitgraph cherry-pick shape — dark circle with two white "eye"
	// circles and two white stem lines forming an inverted V, matching
	// upstream mermaid's cherry-pick bullet.
	function GitCherryPickShape()
	{
		mxShape.call(this);
	};

	mxUtils.extend(GitCherryPickShape, mxShape);

	GitCherryPickShape.prototype.paintVertexShape = function(c, x, y, w, h)
	{
		var featureColor = mxUtils.getValue(this.style, 'featureColor', '#fff');

		c.translate(x, y);

		var cx = w / 2;
		var cy = h / 2;
		var s = Math.min(w, h) / 20;

		c.ellipse(0, 0, w, h);
		c.fillAndStroke();

		c.setFillColor(featureColor);
		c.setStrokeColor(featureColor);
		c.setStrokeWidth(0);

		var eyeR = 2.75 * s;

		c.ellipse(cx - 3 * s - eyeR, cy + 2 * s - eyeR, eyeR * 2, eyeR * 2);
		c.fillAndStroke();
		c.ellipse(cx + 3 * s - eyeR, cy + 2 * s - eyeR, eyeR * 2, eyeR * 2);
		c.fillAndStroke();

		c.setStrokeWidth(1 * s);
		c.begin();
		c.moveTo(cx + 3 * s, cy + 1 * s);
		c.lineTo(cx, cy - 5 * s);
		c.stroke();
		c.begin();
		c.moveTo(cx - 3 * s, cy + 1 * s);
		c.lineTo(cx, cy - 5 * s);
		c.stroke();
	};

	mxCellRenderer.registerShape('gitCherryPick', GitCherryPickShape);

	// Mermaid mindmap bang shape: starburst silhouette used for `id))label((`
	// nodes. Drawn as a sequence of elliptical arcs forming 4 scallops on
	// top, 3 on each side and 4 on bottom — direct port of mermaid's
	// `bang.ts` shape (chunk-C7LX3TON.mjs). Mermaid's path occupies
	// `1.25*W x ~1.30*H` outside its design (W,H), so we scale the
	// drawio cell down to 80% and offset M to leave room for the
	// outermost spike tips against the cell bounds.
	function MindmapBangShape()
	{
		mxActor.call(this);
	};

	mxUtils.extend(MindmapBangShape, mxActor);

	MindmapBangShape.prototype.isRoundable = function()
	{
		return false;
	};

	MindmapBangShape.prototype.redrawPath = function(c, x, y, w, h)
	{
		// Path natural bbox = 1.25*W wide × 1.25*H tall (corner spikes
		// extend 0.10–0.15 in each direction). To fit the cell rect,
		// cap design dims at 0.8 of cell and offset M by `0.10*W` /
		// `0.10*H` so the outermost spike tips touch the cell edges
		// without clipping.
		var W = w * 0.8;
		var H = h * 0.8;
		var r = W * 0.15;
		var r80 = r * 0.8;
		var ox = W * 0.10;
		var oy = H * 0.10;

		// Start point — top-left of the design rectangle.
		var px = ox;
		var py = oy;
		c.moveTo(px, py);

		// Top: 4 arcs left→right; corners spike up by 0.1*H.
		px += W * 0.25; py += -H * 0.10; c.arcTo(r, r, 0, 0, 0, px, py);
		px += W * 0.25; py += 0;          c.arcTo(r, r, 0, 0, 0, px, py);
		px += W * 0.25; py += 0;          c.arcTo(r, r, 0, 0, 0, px, py);
		px += W * 0.25; py += H * 0.10;   c.arcTo(r, r, 0, 0, 0, px, py);

		// Right: 3 arcs top→bottom; middle spike protrudes right.
		px += W * 0.15; py += H * 0.33; c.arcTo(r, r, 0, 0, 0, px, py);
		px += 0;         py += H * 0.34; c.arcTo(r80, r80, 0, 0, 0, px, py);
		px += -W * 0.15; py += H * 0.33; c.arcTo(r, r, 0, 0, 0, px, py);

		// Bottom: 4 arcs right→left; corners spike down by 0.15*H.
		px += -W * 0.25; py += H * 0.15;  c.arcTo(r, r, 0, 0, 0, px, py);
		px += -W * 0.25; py += 0;          c.arcTo(r, r, 0, 0, 0, px, py);
		px += -W * 0.25; py += 0;          c.arcTo(r, r, 0, 0, 0, px, py);
		px += -W * 0.25; py += -H * 0.15; c.arcTo(r, r, 0, 0, 0, px, py);

		// Left: 3 arcs bottom→top; middle spike protrudes left.
		px += -W * 0.10; py += -H * 0.33; c.arcTo(r, r, 0, 0, 0, px, py);
		px += 0;          py += -H * 0.34; c.arcTo(r80, r80, 0, 0, 0, px, py);
		px += W * 0.10;  py += -H * 0.33; c.arcTo(r, r, 0, 0, 0, px, py);

		c.close();
		c.end();
	};

	MindmapBangShape.prototype.getLabelBounds = function(rect)
	{
		// Constrain the label to the inner design rectangle (80%) so
		// text doesn't spill onto the spike tips.
		var insetX = rect.width * 0.10;
		var insetY = rect.height * 0.10;
		return new mxRectangle(rect.x + insetX, rect.y + insetY,
			rect.width - insetX * 2, rect.height - insetY * 2);
	};

	mxCellRenderer.registerShape('mindmapBang', MindmapBangShape);

	// Ishikawa fish-head shape — flat left edge with a quadratic-curve
	// right side forming a pointed teardrop, matching upstream mermaid's
	// ishikawa-head path: M 0 -h/2 L 0 h/2 Q 2w 0 0 -h/2 Z
	function IshikawaHeadShape()
	{
		mxActor.call(this);
	};

	mxUtils.extend(IshikawaHeadShape, mxActor);

	IshikawaHeadShape.prototype.isRoundable = function()
	{
		return false;
	};

	IshikawaHeadShape.prototype.redrawPath = function(c, x, y, w, h)
	{
		c.moveTo(0, 0);
		c.lineTo(0, h);
		c.quadTo(2 * w, h / 2, 0, 0);
		c.close();
		c.end();
	};

	mxCellRenderer.registerShape('ishikawaHead', IshikawaHeadShape);

	// Mermaid "odd" / rect_left_inv_arrow shape: a rectangle with a
	// left-pointing chevron on the left side.
	function OddShape()
	{
		mxActor.call(this);
	};

	mxUtils.extend(OddShape, mxActor);

	OddShape.prototype.isRoundable = function()
	{
		return false;
	};

	OddShape.prototype.redrawPath = function(c, x, y, w, h)
	{
		var notch = h / 4;

		c.moveTo(0, 0);
		c.lineTo(notch, h / 2);
		c.lineTo(0, h);
		c.lineTo(w, h);
		c.lineTo(w, 0);
		c.close();
		c.end();
	};

	OddShape.prototype.getLabelBounds = function(rect)
	{
		var notch = rect.height / 4;
		return new mxRectangle(rect.x + notch, rect.y,
			rect.width - notch, rect.height);
	};

	mxCellRenderer.registerShape('mermaidOdd', OddShape);

	// Person shape of mermaid's C4 diagrams and flowchart `@{shape: person}`
	// (mermaid 11.17, rendering-elements/shapes/person.ts): a circular head
	// drawn over a rounded body with the c4model.com proportions. The head
	// radius is 0.23 of the width, clamped to 16..56 so that a wide body keeps
	// a person-sized head, the head overlaps the body by 0.27 of its radius,
	// and the body corners are 0.177 of the width (at most 0.45 of the body
	// height). The label sits on the body, and edges end on the silhouette
	// with perimeter=mermaidPersonPerimeter.
	function MermaidPersonShape()
	{
		mxShape.call(this);
	};

	mxUtils.extend(MermaidPersonShape, mxShape);

	/**
	 * Returns the head radius, the top and height of the body and the body
	 * corner radius for the given size.
	 */
	MermaidPersonShape.getGeometry = function(w, h)
	{
		var headRadius = Math.min(Math.max(w * 0.23, 16), 56);
		var bodyTop = Math.min(h, 2 * headRadius - headRadius * 0.27);
		var bodyHeight = h - bodyTop;

		return {headRadius: headRadius, bodyTop: bodyTop, bodyHeight: bodyHeight,
			bodyRadius: Math.max(0, Math.min(w * 0.177, bodyHeight * 0.45))};
	};

	MermaidPersonShape.prototype.paintVertexShape = function(c, x, y, w, h)
	{
		var g = MermaidPersonShape.getGeometry(w, h);
		var r = g.headRadius;

		var head = function()
		{
			c.ellipse(x + w / 2 - r, y, 2 * r, 2 * r);
			c.fillAndStroke();
		};

		// The head is drawn over the body so the full circle stays visible.
		// With a shadow, the head is painted first as well so its shadow
		// falls behind the body instead of onto it.
		if (this.isShadow)
		{
			head();
		}

		c.roundrect(x, y + g.bodyTop, w, g.bodyHeight, g.bodyRadius, g.bodyRadius);
		c.fillAndStroke();
		c.setShadow(false);
		head();
	};

	MermaidPersonShape.prototype.getLabelBounds = function(rect)
	{
		var g = MermaidPersonShape.getGeometry(rect.width / this.scale,
			rect.height / this.scale);

		return new mxRectangle(rect.x, rect.y + g.bodyTop * this.scale,
			rect.width, g.bodyHeight * this.scale);
	};

	mxCellRenderer.registerShape('mermaidPerson', MermaidPersonShape);

	// Actor of Mermaid's use case diagrams (Mermaid 12, shapes/usecaseActor.ts,
	// usecaseActorHollow.ts and usecaseActorAwesome.ts): the paths of the 56 x 72
	// figure, scaled to the cell. actorType selects the figure: normal (stick
	// figure with a filled head), hollow (unfilled head over a block outline
	// body) or awesome (filled bust). business=1 adds the slash through the
	// head of a business actor.
	function MermaidUsecaseActorShape()
	{
		mxShape.call(this);
	};

	mxUtils.extend(MermaidUsecaseActorShape, mxShape);

	/**
	 * Width and height of the figure the paths are defined in, centered at 0,0.
	 */
	MermaidUsecaseActorShape.prototype.figureWidth = 56;

	MermaidUsecaseActorShape.prototype.figureHeight = 72;

	/**
	 * Head circle (center y and radius) of each figure. The business slash is
	 * a chord through it.
	 */
	MermaidUsecaseActorShape.prototype.heads = {normal: [-24, 12], hollow: [-23, 9], awesome: [-21, 13]};

	MermaidUsecaseActorShape.prototype.paintVertexShape = function(c, x, y, w, h)
	{
		var type = mxUtils.getValue(this.style, 'actorType', 'normal');
		type = (this.heads[type] != null) ? type : 'normal';
		var sx = w / this.figureWidth;
		var sy = h / this.figureHeight;
		var cx = x + w / 2;
		var cy = y + h / 2;

		var px = function(value)
		{
			return cx + value * sx;
		};

		var py = function(value)
		{
			return cy + value * sy;
		};

		// Closed circle of four cubic arcs, as Mermaid draws the heads
		var circle = function(ccy, r)
		{
			var k = r * 0.55228;
			c.moveTo(px(0), py(ccy + r));
			c.curveTo(px(k), py(ccy + r), px(r), py(ccy + k), px(r), py(ccy));
			c.curveTo(px(r), py(ccy - k), px(k), py(ccy - r), px(0), py(ccy - r));
			c.curveTo(px(-k), py(ccy - r), px(-r), py(ccy - k), px(-r), py(ccy));
			c.curveTo(px(-r), py(ccy + k), px(-k), py(ccy + r), px(0), py(ccy + r));
			c.close();
		};

		c.begin();

		if (type == 'hollow')
		{
			circle(-23, 9);
			c.moveTo(px(-22), py(-10));
			c.lineTo(px(22), py(-10));
			c.lineTo(px(22), py(0));
			c.lineTo(px(6), py(0));
			c.lineTo(px(22), py(17));
			c.lineTo(px(13), py(28));
			c.lineTo(px(0), py(13));
			c.lineTo(px(-13), py(28));
			c.lineTo(px(-22), py(17));
			c.lineTo(px(-6), py(0));
			c.lineTo(px(-22), py(0));
			c.close();
			c.stroke();
		}
		else if (type == 'awesome')
		{
			circle(-21, 13);
			c.moveTo(px(-24), py(25));
			c.curveTo(px(-24), py(7), px(-14), py(-3), px(0), py(-3));
			c.curveTo(px(14), py(-3), px(24), py(7), px(24), py(25));
			c.curveTo(px(24), py(28), px(21), py(30), px(18), py(30));
			c.lineTo(px(-18), py(30));
			c.curveTo(px(-21), py(30), px(-24), py(28), px(-24), py(25));
			c.close();
			c.fillAndStroke();
		}
		else
		{
			// The lines enclose no area, so only the head is filled
			circle(-24, 12);
			c.moveTo(px(0), py(-12));
			c.lineTo(px(0), py(8));
			c.moveTo(px(-17), py(-5));
			c.lineTo(px(17), py(-5));
			c.moveTo(px(0), py(8));
			c.lineTo(px(-15), py(28));
			c.moveTo(px(0), py(8));
			c.lineTo(px(15), py(28));
			c.fillAndStroke();
		}

		if (mxUtils.getValue(this.style, 'business', '0') == '1')
		{
			// Mermaid's businessMarkerPathForCircle: a chord at 60 degrees,
			// offset from the center of the head by 0.6 of its radius
			var head = this.heads[type];
			var r = head[1];
			var offset = r * 0.6;
			var half = r * Math.sqrt(1 - 0.36);
			var dx = Math.cos(Math.PI / 3);
			var dy = -Math.sin(Math.PI / 3);
			var mx = offset * -dy;
			var my = head[0] + offset * dx;

			c.setShadow(false);
			c.begin();
			c.moveTo(px(mx - half * dx), py(my - half * dy));
			c.lineTo(px(mx + half * dx), py(my + half * dy));
			c.stroke();
		}
	};

	mxCellRenderer.registerShape('mermaidUsecaseActor', MermaidUsecaseActorShape);

	// Person perimeter: the head's exposed arc joined to the body's rounded
	// outline, like the intersection outline of mermaid's person shape
	mxPerimeter.MermaidPersonPerimeter = function (bounds, vertex, next, orthogonal)
	{
		var s = (vertex != null) ? vertex.view.scale : 1;
		var g = MermaidPersonShape.getGeometry(bounds.width / s, bounds.height / s);
		var x = bounds.x;
		var y = bounds.y;
		var w = bounds.width;
		var h = bounds.height;
		var r = g.headRadius * s;
		var top = y + g.bodyTop * s;
		var br = g.bodyRadius * s;
		var cx = x + w / 2;
		var cy = y + r;
		var points = [];

		// Angles in degrees, clockwise from the positive x-axis as y points down
		var arc = function(acx, acy, ar, from, to, n)
		{
			for (var i = 0; i <= n; i++)
			{
				var a = (from + (to - from) * i / n) * Math.PI / 180;
				points.push(new mxPoint(acx + ar * Math.cos(a), acy + ar * Math.sin(a)));
			}
		};

		// Where the head meets the top of the body
		var join = Math.asin(Math.max(-1, Math.min(1, (top - cy) / r))) * 180 / Math.PI;

		arc(cx, cy, r, 180 - join, 360 + join, 24);
		arc(x + w - br, top + br, br, 270, 360, 6);
		arc(x + w - br, y + h - br, br, 0, 90, 6);
		arc(x + br, y + h - br, br, 90, 180, 6);
		arc(x + br, top + br, br, 180, 270, 6);
		points.push(points[0]);

		return getOutlinePerimeterPoint(bounds, points, next, orthogonal);
	};

	mxStyleRegistry.putValue('mermaidPersonPerimeter', mxPerimeter.MermaidPersonPerimeter);

	// Block-arrow shape used by the mermaid block diagram. Verbatim port
	// of mermaid's blockArrowHelper getArrowPoints — every direction
	// combination renders as one closed polygon.
	function MermaidBlockArrowShape()
	{
		mxActor.call(this);
	};

	mxUtils.extend(MermaidBlockArrowShape, mxActor);

	MermaidBlockArrowShape.prototype.isRoundable = function()
	{
		return false;
	};

	MermaidBlockArrowShape.prototype.paintVertexShape = function(c, x, y, w, h)
	{
		if (c.setLineJoin) c.setLineJoin('round');
		mxActor.prototype.paintVertexShape.apply(this, arguments);
	};

	MermaidBlockArrowShape.prototype.redrawPath = function(c, x, y, w, h)
	{
		var dirsStr = mxUtils.getValue(this.style, 'dirs', 'right');
		var directions = {};
		dirsStr.split(/[,| ]+/).forEach(function (d)
		{
			d = d.trim().toLowerCase();
			if (d === 'x') { directions.right = true; directions.left = true; }
			else if (d === 'y') { directions.up = true; directions.down = true; }
			else if (d) { directions[d] = true; }
		});

		var nodePad = parseFloat(mxUtils.getValue(this.style, 'nodePadding', '8'));
		var midpoint = h / 2;
		var pad = nodePad / 2;
		var pts;

		if (directions.right && directions.left && directions.up && directions.down)
		{
			pts = [
				[0, 0], [midpoint, 0],
				[w / 2, 2 * pad],
				[w - midpoint, 0], [w, 0],
				[w, -h / 3], [w + 2 * pad, -h / 2], [w, -2 * h / 3], [w, -h],
				[w - midpoint, -h], [w / 2, -h - 2 * pad], [midpoint, -h],
				[0, -h], [0, -2 * h / 3], [-2 * pad, -h / 2], [0, -h / 3]
			];
		}
		else if (directions.right && directions.left && directions.up)
		{
			pts = [
				[midpoint, 0], [w - midpoint, 0],
				[w, -h / 2],
				[w - midpoint, -h], [midpoint, -h],
				[0, -h / 2]
			];
		}
		else if (directions.right && directions.left && directions.down)
		{
			pts = [
				[0, 0], [midpoint, -h], [w - midpoint, -h], [w, 0]
			];
		}
		else if (directions.right && directions.up && directions.down)
		{
			pts = [
				[0, 0], [w, -midpoint], [w, -h + midpoint], [0, -h]
			];
		}
		else if (directions.left && directions.up && directions.down)
		{
			pts = [
				[w, 0], [0, -midpoint], [0, -h + midpoint], [w, -h]
			];
		}
		else if (directions.right && directions.left)
		{
			pts = [
				[midpoint, 0], [midpoint, -pad],
				[w - midpoint, -pad], [w - midpoint, 0],
				[w, -h / 2],
				[w - midpoint, -h], [w - midpoint, -h + pad],
				[midpoint, -h + pad], [midpoint, -h],
				[0, -h / 2]
			];
		}
		else if (directions.up && directions.down)
		{
			pts = [
				[w / 2, 0],
				[0, -pad], [midpoint, -pad],
				[midpoint, -h + pad], [0, -h + pad],
				[w / 2, -h],
				[w, -h + pad],
				[w - midpoint, -h + pad], [w - midpoint, -pad],
				[w, -pad]
			];
		}
		else if (directions.right && directions.up)
		{
			pts = [[0, 0], [w, -midpoint], [0, -h]];
		}
		else if (directions.right && directions.down)
		{
			pts = [[0, 0], [w, 0], [0, -h]];
		}
		else if (directions.left && directions.up)
		{
			pts = [[w, 0], [0, -midpoint], [w, -h]];
		}
		else if (directions.left && directions.down)
		{
			pts = [[w, 0], [0, 0], [w, -h]];
		}
		else if (directions.right)
		{
			pts = [
				[midpoint, -pad], [w - midpoint, -pad], [w - midpoint, 0],
				[w, -h / 2],
				[w - midpoint, -h], [w - midpoint, -h + pad],
				[midpoint, -h + pad]
			];
		}
		else if (directions.left)
		{
			pts = [
				[midpoint, 0], [midpoint, -pad],
				[w - midpoint, -pad], [w - midpoint, -h + pad],
				[midpoint, -h + pad], [midpoint, -h],
				[0, -h / 2]
			];
		}
		else if (directions.up)
		{
			pts = [
				[midpoint, -pad],
				[midpoint, -h + pad], [0, -h + pad],
				[w / 2, -h],
				[w, -h + pad],
				[w - midpoint, -h + pad], [w - midpoint, -pad]
			];
		}
		else if (directions.down)
		{
			pts = [
				[w / 2, 0],
				[0, -pad], [midpoint, -pad],
				[midpoint, -h + pad],
				[w - midpoint, -h + pad], [w - midpoint, -pad],
				[w, -pad]
			];
		}
		else
		{
			pts = [[0, 0], [w, 0], [w, -h], [0, -h]];
		}

		c.moveTo(pts[0][0], h + pts[0][1]);

		for (var i = 1; i < pts.length; i++)
		{
			c.lineTo(pts[i][0], h + pts[i][1]);
		}

		c.close();
		c.end();
	};

	mxCellRenderer.registerShape('mermaidBlockArrow', MermaidBlockArrowShape);

	// Sankey flow band used by the mermaid sankey renderer. d3-sankey
	// draws each link as the cubic `M x0,y0 C mx,y0 mx,y1 x1,y1`
	// (mx = horizontal midpoint between the terminals) stroked at the
	// band thickness. mxGraph cannot put a fill gradient on an edge
	// stroke, so this shape paints the equivalent ribbon outline
	// instead: the curve is sampled and offset perpendicular to its
	// tangent by ±width/2 (matching SVG stroke geometry), closed with
	// the butt caps at the ends, and filled — fillColor/gradientColor
	// with gradientDirection=east reproduce mermaid's source→target
	// link gradient. Style `width` is the band thickness.
	function MermaidSankeyLinkShape()
	{
		mxConnector.call(this);
	};

	mxUtils.extend(MermaidSankeyLinkShape, mxConnector);

	MermaidSankeyLinkShape.prototype.defaultWidth = 10;

	MermaidSankeyLinkShape.prototype.getEdgeWidth = function()
	{
		return Math.max(1, mxUtils.getNumber(this.style, 'width', this.defaultWidth));
	};

	// The band is a pure fill — skip the half-pixel crisp-stroke offset
	// so it lands on exact model coordinates.
	MermaidSankeyLinkShape.prototype.getSvgScreenOffset = function()
	{
		return 0;
	};

	MermaidSankeyLinkShape.prototype.augmentBoundingBox = function(bbox)
	{
		mxShape.prototype.augmentBoundingBox.apply(this, arguments);

		// The band's x-extent ends exactly at the terminals (the end
		// tangents are horizontal), so only grow vertically.
		var grow = (this.getEdgeWidth() / 2 + this.strokewidth) * this.scale;
		bbox.y -= grow;
		bbox.height += 2 * grow;
	};

	MermaidSankeyLinkShape.prototype.paintEdgeShape = function(c, pts)
	{
		var p0 = pts[0];
		var pe = pts[pts.length - 1];

		if (p0 == null || pe == null)
		{
			return;
		}

		var x0 = p0.x, y0 = p0.y;
		var x1 = pe.x, y1 = pe.y;
		var mx = (x0 + x1) / 2;
		var hw = this.getEdgeWidth() / 2;

		// Control points are (mx, y0) and (mx, y1), so the derivative
		// reduces to x'(t) = 3u²(mx-x0) + 3t²(x1-mx), y'(t) = 6ut(y1-y0).
		var n = 32;
		var side1 = [];
		var side2 = [];

		for (var i = 0; i <= n; i++)
		{
			var t = i / n;
			var u = 1 - t;
			var x = u * u * u * x0 + 3 * u * u * t * mx + 3 * u * t * t * mx + t * t * t * x1;
			var y = u * u * u * y0 + 3 * u * u * t * y0 + 3 * u * t * t * y1 + t * t * t * y1;
			var dx = 3 * u * u * (mx - x0) + 3 * t * t * (x1 - mx);
			var dy = 6 * u * t * (y1 - y0);
			var len = Math.sqrt(dx * dx + dy * dy);

			if (len == 0)
			{
				dx = 1;
				dy = 0;
				len = 1;
			}

			var nx = -dy / len * hw;
			var ny = dx / len * hw;

			side1.push(new mxPoint(x + nx, y + ny));
			side2.push(new mxPoint(x - nx, y - ny));
		}

		c.begin();
		c.moveTo(side1[0].x, side1[0].y);

		for (var i = 1; i <= n; i++)
		{
			c.lineTo(side1[i].x, side1[i].y);
		}

		for (var i = n; i >= 0; i--)
		{
			c.lineTo(side2[i].x, side2[i].y);
		}

		c.close();

		// fillAndStroke nulls c.node, so grab the emitted <path> first.
		var bandNode = c.node;
		c.fillAndStroke();

		// Mermaid composites overlapping bands with multiply so
		// crossings darken. Only SVG canvases expose the emitted
		// element; canvas2d/XML exports render without the blend.
		if (bandNode != null && bandNode.setAttribute != null &&
			bandNode.parentNode != null)
		{
			var prevStyle = bandNode.getAttribute('style');
			bandNode.setAttribute('style', (prevStyle != null && prevStyle != '' ?
				prevStyle + ';' : '') + 'mix-blend-mode:multiply');

			// Multiply also blends the band with the page behind the
			// diagram, which turns it black on a dark background (dark
			// mode, dark exports). Isolating the group of all cells keeps
			// the page out of the blend, so overlapping bands and the cells
			// below them still darken. In the editor the canvas writes into
			// the shape's own node, whose parent is the view's draw pane;
			// exports write into the group of all cells.
			var cellsNode = (c.root == this.node) ? ((this.node != null) ?
				this.node.parentNode : null) : c.root;

			if (cellsNode != null && cellsNode.style != null &&
				cellsNode.style.isolation != 'isolate')
			{
				cellsNode.style.isolation = 'isolate';
			}
		}
	};

	mxCellRenderer.registerShape('mermaidSankeyLink', MermaidSankeyLinkShape);

	// Handlers are only added if mxVertexHandler is defined (ie. not in embedded graph)
	if (typeof mxVertexHandler !== 'undefined')
	{
		function createHandle(state, keys, getPositionFn, setPositionFn, ignoreGrid, redrawEdges, executeFn)
		{
			var handle = new mxHandle(state, null, mxVertexHandler.prototype.secondaryHandleImage);
			
			handle.execute = function(me)
			{
				for (var i = 0; i < keys.length; i++)
				{	
					this.copyStyle(keys[i]);
				}
				
				if (executeFn)
				{
					executeFn(me);
				}
			};
			
			handle.getPosition = getPositionFn;
			handle.setPosition = setPositionFn;
			handle.ignoreGrid = (ignoreGrid != null) ? ignoreGrid : true;
			
			// Overridden to update connected edges
			if (redrawEdges)
			{
				var positionChanged = handle.positionChanged;
				
				handle.positionChanged = function()
				{
					positionChanged.apply(this, arguments);
					
					// Redraws connected edges TODO: Include child edges
					state.view.invalidate(this.state.cell);
					state.view.validate();
				};
			}
			
			return handle;
		};
		
		function createArcHandle(state, yOffset)
		{
			return createHandle(state, [mxConstants.STYLE_ARCSIZE], function(bounds)
			{
				var tmp = (yOffset != null) ? yOffset : bounds.height / 8;
				
				if (mxUtils.getValue(state.style, mxConstants.STYLE_ABSOLUTE_ARCSIZE, 0) == '1')
				{
					var arcSize = mxUtils.getValue(state.style, mxConstants.STYLE_ARCSIZE, mxConstants.LINE_ARCSIZE) / 2;
					
					return new mxPoint(bounds.x + bounds.width - Math.min(bounds.width / 2, arcSize), bounds.y + tmp);
				}
				else
				{
					var arcSize = Math.max(0, parseFloat(mxUtils.getValue(state.style,
						mxConstants.STYLE_ARCSIZE, mxConstants.RECTANGLE_ROUNDING_FACTOR * 100))) / 100;
					
					return new mxPoint(bounds.x + bounds.width - Math.min(Math.max(bounds.width / 2, bounds.height / 2),
						Math.min(bounds.width, bounds.height) * arcSize), bounds.y + tmp);
				}
			}, function(bounds, pt, me)
			{
				if (mxUtils.getValue(state.style, mxConstants.STYLE_ABSOLUTE_ARCSIZE, 0) == '1')
				{
					this.state.style[mxConstants.STYLE_ARCSIZE] = Math.round(Math.max(0, Math.min(bounds.width,
						(bounds.x + bounds.width - pt.x) * 2)));
				}
				else
				{
					var f = Math.min(50, Math.max(0, (bounds.width - pt.x + bounds.x) * 100 /
						Math.min(bounds.width, bounds.height)));
					this.state.style[mxConstants.STYLE_ARCSIZE] = Math.round(f);
				}
			});
		}

		function createArcHandleFunction()
		{
			return function(state)
			{
				var handles = [];
				
				if (mxUtils.getValue(state.style, mxConstants.STYLE_ROUNDED, false))
				{
					handles.push(createArcHandle(state));
				}
				
				return handles;
			};
		};
		
		function createTrapezoidHandleFunction(max, defaultValue, fixedDefaultValue)
		{
			max = (max != null) ? max : 0.5;
			
			return function(state)
			{
				var handles = [createHandle(state, ['size'], function(bounds)
				{
					var fixed = (fixedDefaultValue != null) ? mxUtils.getValue(this.state.style, 'fixedSize', '0') != '0' : null;
					var size = Math.max(0, parseFloat(mxUtils.getValue(this.state.style, 'size', (fixed) ? fixedDefaultValue : defaultValue)));
					
					return new mxPoint(bounds.x + Math.min(bounds.width * 0.75 * max, size * ((fixed) ? 0.75 : bounds.width * 0.75)), bounds.y + bounds.height / 4);
				}, function(bounds, pt)
				{
					var fixed = (fixedDefaultValue != null) ? mxUtils.getValue(this.state.style, 'fixedSize', '0') != '0' : null;
					var size = (fixed) ? (pt.x - bounds.x) : Math.max(0, Math.min(max, (pt.x - bounds.x) / bounds.width * 0.75));
					
					this.state.style['size'] = size;
				}, false, true)];
				
				if (mxUtils.getValue(state.style, mxConstants.STYLE_ROUNDED, false))
				{
					handles.push(createArcHandle(state));
				}
				
				return handles;
			};
		};
		
		function createDisplayHandleFunction(defaultValue, allowArcHandle, max, redrawEdges, fixedDefaultValue)
		{
			max = (max != null) ? max : 0.5;
			
			return function(state)
			{
				var handles = [createHandle(state, ['size'], function(bounds)
				{
					var fixed = (fixedDefaultValue != null) ? mxUtils.getValue(this.state.style, 'fixedSize', '0') != '0' : null;
					var size = parseFloat(mxUtils.getValue(this.state.style, 'size', (fixed) ? fixedDefaultValue : defaultValue));
	
					return new mxPoint(bounds.x + Math.max(0, Math.min(bounds.width * 0.5, size * ((fixed) ? 1 : bounds.width))), bounds.getCenterY());
				}, function(bounds, pt, me)
				{
					var fixed = (fixedDefaultValue != null) ? mxUtils.getValue(this.state.style, 'fixedSize', '0') != '0' : null;
					var size = (fixed) ? (pt.x - bounds.x) : Math.max(0, Math.min(max, (pt.x - bounds.x) / bounds.width));
					
					this.state.style['size'] = size;
				}, false, redrawEdges)];
				
				if (allowArcHandle && mxUtils.getValue(state.style, mxConstants.STYLE_ROUNDED, false))
				{
					handles.push(createArcHandle(state));
				}
				
				return handles;
			};
		};
		
		function createCubeHandleFunction(factor, defaultValue, allowArcHandle)
		{
			return function(state)
			{
				var handles = [createHandle(state, ['size'], function(bounds)
				{
					var size = Math.max(0, Math.min(bounds.width, Math.min(bounds.height, parseFloat(
						mxUtils.getValue(this.state.style, 'size', defaultValue))))) * factor;
					
					return new mxPoint(bounds.x + size, bounds.y + size);
				}, function(bounds, pt)
				{
					this.state.style['size'] = Math.round(Math.max(0, Math.min(Math.min(bounds.width, pt.x - bounds.x),
							Math.min(bounds.height, pt.y - bounds.y))) / factor);
				}, false)];
				
				if (allowArcHandle && mxUtils.getValue(state.style, mxConstants.STYLE_ROUNDED, false))
				{
					handles.push(createArcHandle(state));
				}
				
				return handles;
			};
		};
		
		function createCylinderHandleFunction(defaultValue)
		{
			return function(state)
			{
				return [createHandle(state, ['size'], function(bounds)
				{
					var size = Math.max(0, Math.min(bounds.height * 0.5, parseFloat(mxUtils.getValue(this.state.style, 'size', defaultValue))));

					return new mxPoint(bounds.x, bounds.y + size);
				}, function(bounds, pt)
				{
					this.state.style['size'] = Math.max(0, pt.y - bounds.y);
				}, true)];
			}
		};
		
		function createArrowHandleFunction(maxSize)
		{
			return function(state)
			{
				return [createHandle(state, ['arrowWidth', 'arrowSize'], function(bounds)
				{
					var aw = Math.max(0, Math.min(1, mxUtils.getValue(this.state.style, 'arrowWidth', SingleArrowShape.prototype.arrowWidth)));
					var as = Math.max(0, Math.min(maxSize, mxUtils.getValue(this.state.style, 'arrowSize', SingleArrowShape.prototype.arrowSize)));
					
					return new mxPoint(bounds.x + (1 - as) * bounds.width, bounds.y + (1 - aw) * bounds.height / 2);
				}, function(bounds, pt)
				{
					this.state.style['arrowWidth'] = Math.max(0, Math.min(1, Math.abs(bounds.y + bounds.height / 2 - pt.y) / bounds.height * 2));
					this.state.style['arrowSize'] = Math.max(0, Math.min(maxSize, (bounds.x + bounds.width - pt.x) / (bounds.width)));
				})];
			};
		};
		
		function createWedgeHandleFunction(defaultValue, spacing)
		{
			return function(state)
			{
				return [createEdgeHandle(state, ['startWidth'], true, function(dist, nx, ny, p0, p1)
				{
					var w = mxUtils.getNumber(state.style, 'startWidth', defaultValue) * state.view.scale + spacing;
	
					return new mxPoint(p0.x + nx * dist / 4 + ny * w / 2, p0.y + ny * dist / 4 - nx * w / 2);
				}, function(dist, nx, ny, p0, p1, pt)
				{
					var w = Math.sqrt(mxUtils.ptSegDistSq(p0.x, p0.y, p1.x, p1.y, pt.x, pt.y));					
					state.style['startWidth'] = Math.round(w * 2) / state.view.scale - spacing;
				})];
			};
		};

		function createEdgeHandle(state, keys, start, getPosition, setPosition)
		{
			return createHandle(state, keys, function(bounds)
			{
				var pts = state.absolutePoints;

				if (pts != null && pts.length > 0)
				{
					var n = pts.length - 1;
					
					var tr = state.view.translate;
					var s = state.view.scale;
					
					var p0 = (start) ? pts[0] : pts[n];
					var p1 = (start) ? pts[1] : pts[n - 1];
					var dx = (start) ? p1.x - p0.x : p1.x - p0.x;
					var dy = (start) ? p1.y - p0.y : p1.y - p0.y;

					var dist = Math.sqrt(dx * dx + dy * dy);
					
					var pt = getPosition.call(this, dist, dx / dist, dy / dist, p0, p1);
					
					return new mxPoint(pt.x / s - tr.x, pt.y / s - tr.y);
				}
				else
				{
					return null;
				}
			}, function(bounds, pt, me)
			{
				var pts = state.absolutePoints;
				var n = pts.length - 1;
				
				var tr = state.view.translate;
				var s = state.view.scale;
				
				var p0 = (start) ? pts[0] : pts[n];
				var p1 = (start) ? pts[1] : pts[n - 1];
				var dx = (start) ? p1.x - p0.x : p1.x - p0.x;
				var dy = (start) ? p1.y - p0.y : p1.y - p0.y;

				var dist = Math.sqrt(dx * dx + dy * dy);
				pt.x = (pt.x + tr.x) * s;
				pt.y = (pt.y + tr.y) * s;

				setPosition.call(this, dist, dx / dist, dy / dist, p0, p1, pt, me);
			});
		};
		
		function createEdgeWidthHandle(state, start, spacing)
		{
			return createEdgeHandle(state, ['width'], start, function(dist, nx, ny, p0, p1)
			{
				var w = state.shape.getEdgeWidth() * state.view.scale + spacing;

				return new mxPoint(p0.x + nx * dist / 4 + ny * w / 2, p0.y + ny * dist / 4 - nx * w / 2);
			}, function(dist, nx, ny, p0, p1, pt)
			{
				var w = Math.sqrt(mxUtils.ptSegDistSq(p0.x, p0.y, p1.x, p1.y, pt.x, pt.y));
				state.style['width'] = Math.round(Math.round(w * 2) / state.view.scale - spacing);
			});
		};
		
		function ptLineDistance(x1, y1, x2, y2, x0, y0)
		{
			return Math.abs((y2 - y1) * x0 - (x2 - x1) * y0 + x2 * y1 - y2 * x1) / Math.sqrt((y2 - y1) * (y2 - y1) + (x2 - x1) * (x2 - x1));
		}

		// Width handles of the tapered arrow at the painted start and end of the band
		function createTaperedWidthHandle(state, start, spacing)
		{
			var key = (start) ? 'startWidth' : 'endWidth';
			var getFrame = function()
			{
				return (state.shape != null && state.shape.getWidthHandleFrame != null) ?
					state.shape.getWidthHandleFrame(start) : null;
			};

			return createHandle(state, [key], function(bounds)
			{
				var f = getFrame();

				if (f != null)
				{
					var s = state.view.scale;
					var tr = state.view.translate;
					var sw = state.shape.getStartWidth();
					var ew = state.shape.getEndWidth();
					var w = (sw + (ew - sw) * f.t) * s / 2 + spacing;

					return new mxPoint((f.x + f.nx * w) / s - tr.x,
						(f.y + f.ny * w) / s - tr.y);
				}

				return null;
			}, function(bounds, pt)
			{
				var f = getFrame();

				if (f != null)
				{
					var s = state.view.scale;
					var tr = state.view.translate;
					var d = ((pt.x + tr.x) * s - f.x) * f.nx + ((pt.y + tr.y) * s - f.y) * f.ny;

					// Local width at the handle and the width at the end it controls
					var w = 2 * Math.max(0, d - spacing) / s;
					var value = (start) ? (w - state.shape.getEndWidth() * f.t) / (1 - f.t) :
						(w - state.shape.getStartWidth() * (1 - f.t)) / f.t;

					state.style[key] = Math.min(999, Math.max(0, Math.round(value)));
				}
			});
		};

		var handleFactory = {
			'taperedArrow': function(state)
			{
				var spacing = 5;

				return [createTaperedWidthHandle(state, true, spacing),
					createTaperedWidthHandle(state, false, spacing)];
			},
			'link': function(state)
			{
				var spacing = 10;

				return [createEdgeWidthHandle(state, true, spacing), createEdgeWidthHandle(state, false, spacing)];
			},
			'pipe': function(state)
			{
				var spacing = 10;

				return [createEdgeWidthHandle(state, true, spacing), createEdgeWidthHandle(state, false, spacing)];
			},
			'flexArrow': function(state)
			{
				// Do not use state.shape.startSize/endSize since it is cached
				var tol = state.view.graph.gridSize / state.view.scale;
				var handles = [];
				
				if (mxUtils.getValue(state.style, mxConstants.STYLE_STARTARROW, mxConstants.NONE) != mxConstants.NONE)
				{
					handles.push(createEdgeHandle(state, ['width', mxConstants.STYLE_STARTSIZE, mxConstants.STYLE_ENDSIZE], true, function(dist, nx, ny, p0, p1)
					{
						var w = (state.shape.getEdgeWidth() - state.shape.strokewidth) * state.view.scale;
						var l = mxUtils.getNumber(state.style, mxConstants.STYLE_STARTSIZE, mxConstants.ARROW_SIZE / 5) * 3 * state.view.scale;
						
						return new mxPoint(p0.x + nx * (l + state.shape.strokewidth * state.view.scale) + ny * w / 2,
							p0.y + ny * (l + state.shape.strokewidth * state.view.scale) - nx * w / 2);
					}, function(dist, nx, ny, p0, p1, pt, me)
					{
						var w = Math.sqrt(mxUtils.ptSegDistSq(p0.x, p0.y, p1.x, p1.y, pt.x, pt.y));
						var l = mxUtils.ptLineDist(p0.x, p0.y, p0.x + ny, p0.y - nx, pt.x, pt.y);

						state.style[mxConstants.STYLE_STARTSIZE] = Math.round((l - state.shape.strokewidth) / 3 / state.view.scale);
						state.style['width'] = Math.round(w * 2 / state.view.scale);

						// Applies to opposite side
						if (mxEvent.isShiftDown(me.getEvent()) || mxEvent.isControlDown(me.getEvent()))
						{
							state.style[mxConstants.STYLE_ENDSIZE] = state.style[mxConstants.STYLE_STARTSIZE];
						}

						// Snaps to end geometry
						if (!mxEvent.isAltDown(me.getEvent()))
						{
							if (Math.abs(parseFloat(state.style[mxConstants.STYLE_STARTSIZE]) - parseFloat(state.style[mxConstants.STYLE_ENDSIZE])) < tol / 6)
							{
								state.style[mxConstants.STYLE_STARTSIZE] = state.style[mxConstants.STYLE_ENDSIZE];
							}
						}
					}));
					
					handles.push(createEdgeHandle(state, ['startWidth', 'endWidth', mxConstants.STYLE_STARTSIZE, mxConstants.STYLE_ENDSIZE], true, function(dist, nx, ny, p0, p1)
					{
						var w = (state.shape.getStartArrowWidth() - state.shape.strokewidth) * state.view.scale;
						var l = mxUtils.getNumber(state.style, mxConstants.STYLE_STARTSIZE, mxConstants.ARROW_SIZE / 5) * 3 * state.view.scale;
						
						return new mxPoint(p0.x + nx * (l + state.shape.strokewidth * state.view.scale) + ny * w / 2,
							p0.y + ny * (l + state.shape.strokewidth * state.view.scale) - nx * w / 2);
					}, function(dist, nx, ny, p0, p1, pt, me)
					{
						var w = Math.sqrt(mxUtils.ptSegDistSq(p0.x, p0.y, p1.x, p1.y, pt.x, pt.y));
						var l = mxUtils.ptLineDist(p0.x, p0.y, p0.x + ny, p0.y - nx, pt.x, pt.y);

						state.style[mxConstants.STYLE_STARTSIZE] = Math.round((l - state.shape.strokewidth) / 3 / state.view.scale);
						state.style['startWidth'] = Math.round(Math.max(0, Math.round(w * 2) - state.shape.getEdgeWidth()) / state.view.scale);

						// Applies to opposite side
						if (mxEvent.isShiftDown(me.getEvent()) || mxEvent.isControlDown(me.getEvent()))
						{
							state.style[mxConstants.STYLE_ENDSIZE] = state.style[mxConstants.STYLE_STARTSIZE];
							state.style['endWidth'] = state.style['startWidth'];
						}
						
						// Snaps to endWidth
						if (!mxEvent.isAltDown(me.getEvent()))
						{
							if (Math.abs(parseFloat(state.style[mxConstants.STYLE_STARTSIZE]) - parseFloat(state.style[mxConstants.STYLE_ENDSIZE])) < tol / 6)
							{
								state.style[mxConstants.STYLE_STARTSIZE] = state.style[mxConstants.STYLE_ENDSIZE];
							}
							
							if (Math.abs(parseFloat(state.style['startWidth']) - parseFloat(state.style['endWidth'])) < tol)
							{
								state.style['startWidth'] = state.style['endWidth'];
							}
						}
					}));
				}
				
				if (mxUtils.getValue(state.style, mxConstants.STYLE_ENDARROW, mxConstants.NONE) != mxConstants.NONE)
				{
					handles.push(createEdgeHandle(state, ['width', mxConstants.STYLE_STARTSIZE, mxConstants.STYLE_ENDSIZE], false, function(dist, nx, ny, p0, p1)
					{
						var w = (state.shape.getEdgeWidth() - state.shape.strokewidth) * state.view.scale;
						var l = mxUtils.getNumber(state.style, mxConstants.STYLE_ENDSIZE, mxConstants.ARROW_SIZE / 5) * 3 * state.view.scale;
						
						return new mxPoint(p0.x + nx * (l + state.shape.strokewidth * state.view.scale) - ny * w / 2,
							p0.y + ny * (l + state.shape.strokewidth * state.view.scale) + nx * w / 2);
					}, function(dist, nx, ny, p0, p1, pt, me)
					{
						var w = Math.sqrt(mxUtils.ptSegDistSq(p0.x, p0.y, p1.x, p1.y, pt.x, pt.y));
						var l = mxUtils.ptLineDist(p0.x, p0.y, p0.x + ny, p0.y - nx, pt.x, pt.y);

						state.style[mxConstants.STYLE_ENDSIZE] = Math.round((l - state.shape.strokewidth) / 3 / state.view.scale);
						state.style['width'] = Math.round(w * 2 / state.view.scale);

						// Applies to opposite side
						if (mxEvent.isShiftDown(me.getEvent()) || mxEvent.isControlDown(me.getEvent()))
						{
							state.style[mxConstants.STYLE_STARTSIZE] = state.style[mxConstants.STYLE_ENDSIZE];
						}

						// Snaps to start geometry
						if (!mxEvent.isAltDown(me.getEvent()))
						{
							if (Math.abs(parseFloat(state.style[mxConstants.STYLE_ENDSIZE]) - parseFloat(state.style[mxConstants.STYLE_STARTSIZE])) < tol / 6)
							{
								state.style[mxConstants.STYLE_ENDSIZE] = state.style[mxConstants.STYLE_STARTSIZE];
							}
						}
					}));
					
					handles.push(createEdgeHandle(state, ['startWidth', 'endWidth', mxConstants.STYLE_STARTSIZE, mxConstants.STYLE_ENDSIZE], false, function(dist, nx, ny, p0, p1)
					{
						var w = (state.shape.getEndArrowWidth() - state.shape.strokewidth) * state.view.scale;
						var l = mxUtils.getNumber(state.style, mxConstants.STYLE_ENDSIZE, mxConstants.ARROW_SIZE / 5) * 3 * state.view.scale;
						
						return new mxPoint(p0.x + nx * (l + state.shape.strokewidth * state.view.scale) - ny * w / 2,
							p0.y + ny * (l + state.shape.strokewidth * state.view.scale) + nx * w / 2);
					}, function(dist, nx, ny, p0, p1, pt, me)
					{
						var w = Math.sqrt(mxUtils.ptSegDistSq(p0.x, p0.y, p1.x, p1.y, pt.x, pt.y));
						var l = mxUtils.ptLineDist(p0.x, p0.y, p0.x + ny, p0.y - nx, pt.x, pt.y);

						state.style[mxConstants.STYLE_ENDSIZE] = Math.round((l - state.shape.strokewidth) / 3 / state.view.scale);
						state.style['endWidth'] = Math.round(Math.max(0, Math.round(w * 2) - state.shape.getEdgeWidth()) / state.view.scale);

						// Applies to opposite side
						if (mxEvent.isShiftDown(me.getEvent()) || mxEvent.isControlDown(me.getEvent()))
						{
							state.style[mxConstants.STYLE_STARTSIZE] = state.style[mxConstants.STYLE_ENDSIZE];
							state.style['startWidth'] = state.style['endWidth'];
						}
					
						// Snaps to start geometry
						if (!mxEvent.isAltDown(me.getEvent()))
						{
							if (Math.abs(parseFloat(state.style[mxConstants.STYLE_ENDSIZE]) - parseFloat(state.style[mxConstants.STYLE_STARTSIZE])) < tol / 6)
							{
								state.style[mxConstants.STYLE_ENDSIZE] = state.style[mxConstants.STYLE_STARTSIZE];
							}
							
							if (Math.abs(parseFloat(state.style['endWidth']) - parseFloat(state.style['startWidth'])) < tol)
							{
								state.style['endWidth'] = state.style['startWidth'];
							}
						}
					}));
				}
				
				return handles;
			},
			'swimlane': function(state)
			{
				var handles = [];
				
				if (mxUtils.getValue(state.style, mxConstants.STYLE_ROUNDED))
				{
					var size = parseFloat(mxUtils.getValue(state.style, mxConstants.STYLE_STARTSIZE, mxConstants.DEFAULT_STARTSIZE));
					handles.push(createArcHandle(state, size / 2));
				}

				// Start size handle must be last item in handles for hover to work in tables (see mouse event handler in Graph)
				handles.push(createHandle(state, [mxConstants.STYLE_STARTSIZE], function(bounds)
				{
					var size = parseFloat(mxUtils.getValue(state.style, mxConstants.STYLE_STARTSIZE, mxConstants.DEFAULT_STARTSIZE));
					
					if (mxUtils.getValue(state.style, mxConstants.STYLE_HORIZONTAL, 1) == 1)
					{
						return new mxPoint(bounds.getCenterX(), bounds.y + Math.max(0, Math.min(bounds.height, size)));
					}
					else
					{
						return new mxPoint(bounds.x + Math.max(0, Math.min(bounds.width, size)), bounds.getCenterY());
					}
				}, function(bounds, pt)
				{	
					state.style[mxConstants.STYLE_STARTSIZE] =
						(mxUtils.getValue(this.state.style, mxConstants.STYLE_HORIZONTAL, 1) == 1) ?
							Math.round(Math.max(0, Math.min(bounds.height, pt.y - bounds.y))) :
							Math.round(Math.max(0, Math.min(bounds.width, pt.x - bounds.x)));
				}, false, null, function(me)
				{
					var graph = state.view.graph;
					
					if (!mxEvent.isShiftDown(me.getEvent()) && !mxEvent.isControlDown(me.getEvent()) &&
						(graph.isTableRow(state.cell) || graph.isTableCell(state.cell)))
					{
						var dir = graph.getSwimlaneDirection(state.style);
						var parent = graph.model.getParent(state.cell);
						var cells = graph.model.getChildCells(parent, true);
						var temp = [];
						
						for (var i = 0; i < cells.length; i++)
						{
							// Finds siblings with the same direction and to set start size
							if (cells[i] != state.cell && graph.isSwimlane(cells[i]) &&
								graph.getSwimlaneDirection(graph.getCurrentCellStyle(
								cells[i])) == dir)
							{
								temp.push(cells[i]);
							}
						}
						
						graph.setCellStyles(mxConstants.STYLE_STARTSIZE,
							state.style[mxConstants.STYLE_STARTSIZE], temp);
					}					
				}));
				
				return handles;
			},
			'label': createArcHandleFunction(),
			'ext': createArcHandleFunction(),
			'rectangle': createArcHandleFunction(),
			'triangle': createArcHandleFunction(),
			'rhombus': createArcHandleFunction(),
			'umlLifeline': function(state)
			{
				return [createHandle(state, ['size'], function(bounds)
				{
					var size = Math.max(0, Math.min(bounds.height, parseFloat(mxUtils.getValue(this.state.style, 'size', UmlLifeline.prototype.size))));
					
					return new mxPoint(bounds.getCenterX(), bounds.y + size);
				}, function(bounds, pt)
				{	
					this.state.style['size'] = Math.round(Math.max(0, Math.min(bounds.height, pt.y - bounds.y)));
				}, false)];
			},
			'umlFrame': function(state)
			{
				var handles = [createHandle(state, ['width', 'height'], function(bounds)
				{
					var w0 = Math.max(UmlFrame.prototype.corner, Math.min(bounds.width, mxUtils.getValue(this.state.style, 'width', UmlFrame.prototype.width)));
					var h0 = Math.max(UmlFrame.prototype.corner * 1.5, Math.min(bounds.height, mxUtils.getValue(this.state.style, 'height', UmlFrame.prototype.height)));

					return new mxPoint(bounds.x + w0, bounds.y + h0);
				}, function(bounds, pt)
				{
					this.state.style['width'] = Math.round(Math.max(UmlFrame.prototype.corner, Math.min(bounds.width, pt.x - bounds.x)));
					this.state.style['height'] = Math.round(Math.max(UmlFrame.prototype.corner * 1.5, Math.min(bounds.height, pt.y - bounds.y)));
				}, false)];
				
				return handles;
			},
			'process': function(state)
			{
				var handles = [createHandle(state, ['size'], function(bounds)
				{
					
					var fixed = mxUtils.getValue(this.state.style, 'fixedSize', '0') != '0';
					var size = parseFloat(mxUtils.getValue(this.state.style, 'size', ProcessShape.prototype.size));
					
					return (fixed) ? new mxPoint(bounds.x + size, bounds.y + bounds.height / 4) : new mxPoint(bounds.x + bounds.width * size, bounds.y + bounds.height / 4);
				}, function(bounds, pt)
				{
					var fixed = mxUtils.getValue(this.state.style, 'fixedSize', '0') != '0';
					var size = (fixed) ? Math.max(0, Math.min(bounds.width * 0.5, (pt.x - bounds.x))) : Math.max(0, Math.min(0.5, (pt.x - bounds.x) / bounds.width));
					this.state.style['size'] = size;
				}, false)];
				
				if (mxUtils.getValue(state.style, mxConstants.STYLE_ROUNDED, false))
				{
					handles.push(createArcHandle(state));
				}
				
				return handles;
			},
			'cross': function(state)
			{
				return [createHandle(state, ['size'], function(bounds)
				{
					var m = Math.min(bounds.width, bounds.height);
					var size = Math.max(0, Math.min(1, mxUtils.getValue(this.state.style, 'size', CrossShape.prototype.size))) * m / 2;

					return new mxPoint(bounds.getCenterX() - size, bounds.getCenterY() - size);
				}, function(bounds, pt)
				{
					var m = Math.min(bounds.width, bounds.height);
					this.state.style['size'] = Math.max(0, Math.min(1, Math.min((Math.max(0, bounds.getCenterY() - pt.y) / m) * 2,
							(Math.max(0, bounds.getCenterX() - pt.x) / m) * 2)));
				})];
			},
			'note': function(state)
			{
				return [createHandle(state, ['size'], function(bounds)
				{
					var size = Math.max(0, Math.min(bounds.width, Math.min(bounds.height, parseFloat(
						mxUtils.getValue(this.state.style, 'size', NoteShape.prototype.size)))));
					
					return new mxPoint(bounds.x + bounds.width - size, bounds.y + size);
				}, function(bounds, pt)
				{
					this.state.style['size'] = Math.round(Math.max(0, Math.min(Math.min(bounds.width, bounds.x + bounds.width - pt.x),
							Math.min(bounds.height, pt.y - bounds.y))));
				})];
			},
			'note2': function(state)
			{
				return [createHandle(state, ['size'], function(bounds)
				{
					var size = Math.max(0, Math.min(bounds.width, Math.min(bounds.height, parseFloat(
						mxUtils.getValue(this.state.style, 'size', NoteShape2.prototype.size)))));
					
					return new mxPoint(bounds.x + bounds.width - size, bounds.y + size);
				}, function(bounds, pt)
				{
					this.state.style['size'] = Math.round(Math.max(0, Math.min(Math.min(bounds.width, bounds.x + bounds.width - pt.x),
							Math.min(bounds.height, pt.y - bounds.y))));
				})];
			},
			'manualInput': function(state)
			{
				var handles = [createHandle(state, ['size'], function(bounds)
				{
					var size = Math.max(0, Math.min(bounds.height, mxUtils.getValue(this.state.style, 'size', ManualInputShape.prototype.size)));
					
					return new mxPoint(bounds.x + bounds.width / 4, bounds.y + size * 3 / 4);
				}, function(bounds, pt)
				{
					this.state.style['size'] = Math.round(Math.max(0, Math.min(bounds.height, (pt.y - bounds.y) * 4 / 3)));
				}, false)];
				
				if (mxUtils.getValue(state.style, mxConstants.STYLE_ROUNDED, false))
				{
					handles.push(createArcHandle(state));
				}
				
				return handles;
			},
			'dataStorage': function(state)
			{
				var handles = [createHandle(state, ['size'], function(bounds)
				{
					var fixed = mxUtils.getValue(this.state.style, 'fixedSize', '0') != '0';
					var size = parseFloat(mxUtils.getValue(this.state.style, 'size', (fixed) ? DataStorageShape.prototype.fixedSize : DataStorageShape.prototype.size));

					return new mxPoint(bounds.x + bounds.width - size * ((fixed) ? 1 : bounds.width), bounds.getCenterY());
				}, function(bounds, pt)
				{
					var fixed = mxUtils.getValue(this.state.style, 'fixedSize', '0') != '0';
					var size = (fixed) ? Math.max(0, Math.min(bounds.width, (bounds.x + bounds.width - pt.x))) : Math.max(0, Math.min(1, (bounds.x + bounds.width - pt.x) / bounds.width));
					
					this.state.style['size'] = size;
				}, false)];

				if (mxUtils.getValue(state.style, mxConstants.STYLE_ROUNDED, false))
				{
					handles.push(createArcHandle(state));
				}

				return handles;
			},
			'callout': function(state)
			{
				var handles = [createHandle(state, ['size', 'position'], function(bounds)
				{
					var size = Math.max(0, Math.min(bounds.height, mxUtils.getValue(this.state.style, 'size', CalloutShape.prototype.size)));
					var position = Math.max(0, Math.min(1, mxUtils.getValue(this.state.style, 'position', CalloutShape.prototype.position)));
					var base = Math.max(0, Math.min(bounds.width, mxUtils.getValue(this.state.style, 'base', CalloutShape.prototype.base)));
					
					return new mxPoint(bounds.x + position * bounds.width, bounds.y + bounds.height - size);
				}, function(bounds, pt)
				{
					var base = Math.max(0, Math.min(bounds.width, mxUtils.getValue(this.state.style, 'base', CalloutShape.prototype.base)));
					this.state.style['size'] = Math.round(Math.max(0, Math.min(bounds.height, bounds.y + bounds.height - pt.y)));
					this.state.style['position'] = Math.round(Math.max(0, Math.min(1, (pt.x - bounds.x) / bounds.width)) * 100) / 100;
				}, false), createHandle(state, ['position2'], function(bounds)
				{
					var position2 = Math.max(0, Math.min(1, mxUtils.getValue(this.state.style, 'position2', CalloutShape.prototype.position2)));

					return new mxPoint(bounds.x + position2 * bounds.width, bounds.y + bounds.height);
				}, function(bounds, pt)
				{
					this.state.style['position2'] = Math.round(Math.max(0, Math.min(1, (pt.x - bounds.x) / bounds.width)) * 100) / 100;
				}, false), createHandle(state, ['base'], function(bounds)
				{
					var size = Math.max(0, Math.min(bounds.height, mxUtils.getValue(this.state.style, 'size', CalloutShape.prototype.size)));
					var position = Math.max(0, Math.min(1, mxUtils.getValue(this.state.style, 'position', CalloutShape.prototype.position)));
					var base = Math.max(0, Math.min(bounds.width, mxUtils.getValue(this.state.style, 'base', CalloutShape.prototype.base)));
					
					return new mxPoint(bounds.x + Math.min(bounds.width, position * bounds.width + base), bounds.y + bounds.height - size);
				}, function(bounds, pt)
				{
					var position = Math.max(0, Math.min(1, mxUtils.getValue(this.state.style, 'position', CalloutShape.prototype.position)));

					this.state.style['base'] = Math.round(Math.max(0, Math.min(bounds.width, pt.x - bounds.x - position * bounds.width)));
				}, false)];
				
				if (mxUtils.getValue(state.style, mxConstants.STYLE_ROUNDED, false))
				{
					handles.push(createArcHandle(state));
				}

				return handles;
			},
			'wedgeCallout': function(state)
			{
				var handles = [createHandle(state, ['tipX', 'tipY'], function(bounds)
				{
					var tip = (this.state.shape != null) ? this.state.shape.getTipOffset() :
						new mxPoint(WedgeCalloutShape.prototype.tipX, WedgeCalloutShape.prototype.tipY);

					return new mxPoint(bounds.getCenterX() + tip.x * bounds.width,
						bounds.getCenterY() + tip.y * bounds.height);
				}, function(bounds, pt)
				{
					var max = WedgeCalloutShape.prototype.maxTipOffset;
					this.state.style['tipX'] = Math.round(1000 * Math.max(-max, Math.min(max,
						(pt.x - bounds.getCenterX()) / Math.max(1, bounds.width)))) / 1000;
					this.state.style['tipY'] = Math.round(1000 * Math.max(-max, Math.min(max,
						(pt.y - bounds.getCenterY()) / Math.max(1, bounds.height)))) / 1000;
				}, false)];

				if (mxUtils.getValue(state.style, mxConstants.STYLE_ROUNDED, false))
				{
					handles.push(createArcHandle(state));
				}

				return handles;
			},
			'internalStorage': function(state)
			{
				var handles = [createHandle(state, ['dx', 'dy'], function(bounds)
				{
					var dx = Math.max(0, Math.min(bounds.width, mxUtils.getValue(this.state.style, 'dx', InternalStorageShape.prototype.dx)));
					var dy = Math.max(0, Math.min(bounds.height, mxUtils.getValue(this.state.style, 'dy', InternalStorageShape.prototype.dy)));

					return new mxPoint(bounds.x + dx, bounds.y + dy);
				}, function(bounds, pt)
				{
					this.state.style['dx'] = Math.round(Math.max(0, Math.min(bounds.width, pt.x - bounds.x)));
					this.state.style['dy'] = Math.round(Math.max(0, Math.min(bounds.height, pt.y - bounds.y)));
				}, false)];
				
				if (mxUtils.getValue(state.style, mxConstants.STYLE_ROUNDED, false))
				{
					handles.push(createArcHandle(state));
				}
				
				return handles;
			},
			'module': function(state)
			{
				var handles = [createHandle(state, ['jettyWidth', 'jettyHeight'], function(bounds)
				{
					var dx = Math.max(0, Math.min(bounds.width, mxUtils.getValue(this.state.style, 'jettyWidth', ModuleShape.prototype.jettyWidth)));
					var dy = Math.max(0, Math.min(bounds.height, mxUtils.getValue(this.state.style, 'jettyHeight', ModuleShape.prototype.jettyHeight)));

					return new mxPoint(bounds.x + dx / 2, bounds.y + dy * 2);
				}, function(bounds, pt)
				{
					this.state.style['jettyWidth'] = Math.round(Math.max(0, Math.min(bounds.width, pt.x - bounds.x)) * 2);
					this.state.style['jettyHeight'] = Math.round(Math.max(0, Math.min(bounds.height, pt.y - bounds.y)) / 2);
				})];
				
				return handles;
			},
			'corner': function(state)
			{
				return [createHandle(state, ['dx', 'dy'], function(bounds)
				{
					var dx = Math.max(0, Math.min(bounds.width, mxUtils.getValue(this.state.style, 'dx', CornerShape.prototype.dx)));
					var dy = Math.max(0, Math.min(bounds.height, mxUtils.getValue(this.state.style, 'dy', CornerShape.prototype.dy)));

					return new mxPoint(bounds.x + dx, bounds.y + dy);
				}, function(bounds, pt)
				{
					this.state.style['dx'] = Math.round(Math.max(0, Math.min(bounds.width, pt.x - bounds.x)));
					this.state.style['dy'] = Math.round(Math.max(0, Math.min(bounds.height, pt.y - bounds.y)));
				}, false)];
			},
			'tee': function(state)
			{
				return [createHandle(state, ['dx', 'dy'], function(bounds)
				{
					var dx = Math.max(0, Math.min(bounds.width, mxUtils.getValue(this.state.style, 'dx', TeeShape.prototype.dx)));
					var dy = Math.max(0, Math.min(bounds.height, mxUtils.getValue(this.state.style, 'dy', TeeShape.prototype.dy)));

					return new mxPoint(bounds.x + (bounds.width + dx) / 2, bounds.y + dy);
				}, function(bounds, pt)
				{
					this.state.style['dx'] = Math.round(Math.max(0, Math.min(bounds.width / 2, (pt.x - bounds.x - bounds.width / 2)) * 2));
					this.state.style['dy'] = Math.round(Math.max(0, Math.min(bounds.height, pt.y - bounds.y)));
				}, false)];
			},
			'singleArrow': createArrowHandleFunction(1),
			'doubleArrow': createArrowHandleFunction(0.5),
			'mxgraph.arrows2.wedgeArrow': createWedgeHandleFunction(20, 20),
			'mxgraph.arrows2.wedgeArrowDashed': createWedgeHandleFunction(20, 20),
			'mxgraph.arrows2.wedgeArrowDashed2': createWedgeHandleFunction(20, 20),
			'folder': function(state)
			{
				return [createHandle(state, ['tabWidth', 'tabHeight'], function(bounds)
				{
					var tw = Math.max(0, Math.min(bounds.width, mxUtils.getValue(this.state.style, 'tabWidth', FolderShape.prototype.tabWidth)));
					var th = Math.max(0, Math.min(bounds.height, mxUtils.getValue(this.state.style, 'tabHeight', FolderShape.prototype.tabHeight)));
					
					if (mxUtils.getValue(this.state.style, 'tabPosition', FolderShape.prototype.tabPosition) == mxConstants.ALIGN_RIGHT)
					{
						tw = bounds.width - tw;
					}
					
					return new mxPoint(bounds.x + tw, bounds.y + th);
				}, function(bounds, pt)
				{
					var tw = Math.max(0, Math.min(bounds.width, pt.x - bounds.x));
					
					if (mxUtils.getValue(this.state.style, 'tabPosition', FolderShape.prototype.tabPosition) == mxConstants.ALIGN_RIGHT)
					{
						tw = bounds.width - tw;
					}
					
					this.state.style['tabWidth'] = Math.round(tw);
					this.state.style['tabHeight'] = Math.round(Math.max(0, Math.min(bounds.height, pt.y - bounds.y)));
				}, false)];
			},
			'document': function(state)
			{
				var handles = [createHandle(state, ['size'], function(bounds)
				{
					var size = Math.max(0, Math.min(1, parseFloat(mxUtils.getValue(this.state.style, 'size', DocumentShape.prototype.size))));

					return new mxPoint(bounds.x + 3 * bounds.width / 4, bounds.y + (1 - size) * bounds.height);
				}, function(bounds, pt)
				{
					this.state.style['size'] = Math.max(0, Math.min(1, (bounds.y + bounds.height - pt.y) / bounds.height));
				}, false)];

				if (mxUtils.getValue(state.style, mxConstants.STYLE_ROUNDED, false))
				{
					handles.push(createArcHandle(state));
				}

				return handles;
			},
			'tape': function(state)
			{
				var handles = [createHandle(state, ['size'], function(bounds)
				{
					var size = Math.max(0, Math.min(1, parseFloat(mxUtils.getValue(this.state.style, 'size', TapeShape.prototype.size))));

					return new mxPoint(bounds.getCenterX(), bounds.y + size * bounds.height / 2);
				}, function(bounds, pt)
				{
					this.state.style['size'] = Math.max(0, Math.min(1, ((pt.y - bounds.y) / bounds.height) * 2));
				}, false)];

				if (mxUtils.getValue(state.style, mxConstants.STYLE_ROUNDED, false))
				{
					handles.push(createArcHandle(state));
				}

				return handles;
			},
			'isoCube2' : function(state)
			{
				return [createHandle(state, ['isoAngle'], function(bounds)
				{
					var isoAngle = Math.max(0.01, Math.min(94, parseFloat(mxUtils.getValue(this.state.style, 'isoAngle', IsoCubeShape2.isoAngle)))) * Math.PI / 200 ;
					var isoH = Math.min(bounds.width * Math.tan(isoAngle), bounds.height * 0.5);

					return new mxPoint(bounds.x, bounds.y + isoH);
				}, function(bounds, pt)
				{
					this.state.style['isoAngle'] = Math.max(0, (pt.y - bounds.y) * 50 / bounds.height);
				}, true)];
			},
			'cylinder2' : createCylinderHandleFunction(CylinderShape.prototype.size),
			'cylinder3' : createCylinderHandleFunction(CylinderShape3.prototype.size),
			'offPageConnector': function(state)
			{
				return [createHandle(state, ['size'], function(bounds)
				{
					var size = Math.max(0, Math.min(1, parseFloat(mxUtils.getValue(this.state.style, 'size', OffPageConnectorShape.prototype.size))));

					return new mxPoint(bounds.getCenterX(), bounds.y + (1 - size) * bounds.height);
				}, function(bounds, pt)
				{
					this.state.style['size'] = Math.max(0, Math.min(1, (bounds.y + bounds.height - pt.y) / bounds.height));
				}, false)];
			},
			'mxgraph.basic.rect': function(state)
			{
				var handles = [Graph.createHandle(state, ['size'], function(bounds)
				{
					var size = Math.max(0, Math.min(bounds.width / 2, bounds.height / 2, parseFloat(mxUtils.getValue(this.state.style, 'size', this.size))));
		
					return new mxPoint(bounds.x + size, bounds.y + size);
				}, function(bounds, pt)
				{
					this.state.style['size'] = Math.round(100 * Math.max(0, Math.min(bounds.height / 2, bounds.width / 2, pt.x - bounds.x))) / 100;
				})];
						
				var handle2 = Graph.createHandle(state, ['indent'], function(bounds)
				{
					var dx2 = Math.max(0, Math.min(100, parseFloat(mxUtils.getValue(this.state.style, 'indent', this.dx2))));
		
					return new mxPoint(bounds.x + bounds.width * 0.75, bounds.y + dx2 * bounds.height / 200);
				}, function(bounds, pt)
				{
					this.state.style['indent'] = Math.round(100 * Math.max(0, Math.min(100, 200 * (pt.y - bounds.y) / bounds.height))) / 100;
				});
				
				handles.push(handle2);
				
				return handles;
			},
			'curvedText': function(state)
			{
				var inset = 10;

				var getYOffset = function(st)
				{
					return (st.shape != null ? st.shape._curveYOffset : 0) || 0;
				};

				return [
					createHandle(state, ['arcStartY'], function(bounds)
					{
						var val = parseFloat(mxUtils.getValue(this.state.style,
							'arcStartY', CurvedTextShape.prototype.arcStartY));
						var yOff = getYOffset(this.state);

						return new mxPoint(bounds.x + inset,
							bounds.y + Math.max(0, Math.min(bounds.height,
							val + yOff)));
					}, function(bounds, pt)
					{
						var yOff = getYOffset(this.state);
						this.state.style['arcStartY'] = Math.round(
							Math.max(0, Math.min(bounds.height,
							pt.y - bounds.y)) - yOff);
					}, false),
					createHandle(state, ['arcMidY'], function(bounds)
					{
						var startVal = parseFloat(mxUtils.getValue(this.state.style,
							'arcStartY', CurvedTextShape.prototype.arcStartY));
						var endVal = parseFloat(mxUtils.getValue(this.state.style,
							'arcEndY', CurvedTextShape.prototype.arcEndY));
						var midOffset = parseFloat(mxUtils.getValue(this.state.style,
							'arcMidY', CurvedTextShape.prototype.arcMidY));
						var chordMidY = (startVal + endVal) / 2;
						var yOff = getYOffset(this.state);

						return new mxPoint(bounds.x + bounds.width / 2 + 10,
							bounds.y + Math.max(0, Math.min(bounds.height,
							chordMidY + midOffset + yOff)));
					}, function(bounds, pt)
					{
						var startVal = parseFloat(mxUtils.getValue(this.state.style,
							'arcStartY', CurvedTextShape.prototype.arcStartY));
						var endVal = parseFloat(mxUtils.getValue(this.state.style,
							'arcEndY', CurvedTextShape.prototype.arcEndY));
						var chordMidY = (startVal + endVal) / 2;
						var yOff = getYOffset(this.state);
						var defaultMid = Math.abs(CurvedTextShape.prototype.arcMidY);
						var maxMid = Math.max(defaultMid,
							Math.min(chordMidY, bounds.height - chordMidY));
						this.state.style['arcMidY'] = Math.round(Math.max(
							-maxMid, Math.min(maxMid,
							pt.y - bounds.y - yOff - chordMidY)));
					}, false),
					createHandle(state, ['arcEndY'], function(bounds)
					{
						var val = parseFloat(mxUtils.getValue(this.state.style,
							'arcEndY', CurvedTextShape.prototype.arcEndY));
						var yOff = getYOffset(this.state);

						return new mxPoint(bounds.x + bounds.width - inset,
							bounds.y + Math.max(0, Math.min(bounds.height,
							val + yOff)));
					}, function(bounds, pt)
					{
						var yOff = getYOffset(this.state);
						this.state.style['arcEndY'] = Math.round(
							Math.max(0, Math.min(bounds.height,
							pt.y - bounds.y)) - yOff);
					}, false)
				];
			},
			'step': createDisplayHandleFunction(StepShape.prototype.size, true, null, true, StepShape.prototype.fixedSize),
			'hexagon': createDisplayHandleFunction(HexagonShape.prototype.size, true, 0.5, true, HexagonShape.prototype.fixedSize),
			'curlyBracket': createDisplayHandleFunction(CurlyBracketShape.prototype.size, false),
			'display': createDisplayHandleFunction(DisplayShape.prototype.size, false),
			'cube': createCubeHandleFunction(1, CubeShape.prototype.size, false),
			'card': createCubeHandleFunction(0.5, CardShape.prototype.size, true),
			'loopLimit': createCubeHandleFunction(0.5, LoopLimitShape.prototype.size, true),
			'trapezoid': createTrapezoidHandleFunction(0.5, TrapezoidShape.prototype.size, TrapezoidShape.prototype.fixedSize),
			'parallelogram': createTrapezoidHandleFunction(1, ParallelogramShape.prototype.size, ParallelogramShape.prototype.fixedSize),
			'zigzag': function(state)
			{
				// Handle at 2nd peak, half sensitivity (factor 3 = 1.5 for 2nd peak * 2 for half)
				return [createHandle(state, ['size'], function(bounds)
				{
					var size = Math.max(5, parseFloat(
						mxUtils.getValue(this.state.style, 'size', ZigzagShape.prototype.size)));

					return new mxPoint(bounds.x + 3 * size, bounds.y);
				}, function(bounds, pt)
				{
					this.state.style['size'] = Math.max(5,
						Math.round((pt.x - bounds.x) / 3));
				}, false)];
			}
		};

		// Exposes custom handles
		Graph.createHandle = createHandle;
		Graph.handleFactory = handleFactory;

		var vertexHandlerCreateCustomHandles = mxVertexHandler.prototype.createCustomHandles;

		mxVertexHandler.prototype.createCustomHandles = function()
		{
			var handles = vertexHandlerCreateCustomHandles.apply(this, arguments);
			
			// Vertices without a geometry have no paint bounds to place the handles
			if (this.graph.isCellRotatable(this.state.cell) &&
				this.state.getPaintBounds() != null)
			// LATER: Make locked state independent of rotatable flag, fix toggle if default is false
			//if (this.graph.isCellResizable(this.state.cell) || this.graph.isCellMovable(this.state.cell))
			{
				var name = this.state.style['shape'];

				if (mxCellRenderer.defaultShapes[name] == null &&
					mxStencilRegistry.getStencil(name) == null)
				{
					name = mxConstants.SHAPE_RECTANGLE;
				}
				else if (this.state.view.graph.isSwimlane(this.state.cell))
				{
					name = mxConstants.SHAPE_SWIMLANE;
				}
				
				var fn = handleFactory[name];
				
				if (fn == null && this.state.shape != null && this.state.shape.isRoundable())
				{
					fn = handleFactory[mxConstants.SHAPE_RECTANGLE];
				}
			
				if (fn != null)
				{
					var temp = fn(this.state);
					
					if (temp != null)
					{
						if (handles == null)
						{
							handles = temp;
						}
						else
						{
							handles = handles.concat(temp);
						}
					}
				}
			}
			
			return handles;
		};

		mxEdgeHandler.prototype.createCustomHandles = function()
		{
			var name = this.state.style['shape'];
			
			if (mxCellRenderer.defaultShapes[name] == null &&
				mxStencilRegistry.getStencil(name) == null)
			{
				name = mxConstants.SHAPE_CONNECTOR;
			}
			
			var fn = handleFactory[name];
			
			if (fn != null)
			{
				return fn(this.state);
			}
			
			return null;
		}
	}
	else
	{
		// Dummy entries to avoid NPE in embed mode
		Graph.createHandle = function() {};
		Graph.handleFactory = {};
	}

	// Autosize for curvedText: measure straight text width and reduce
	// by a portion to account for the arc being longer than its chord
	var origGetPreferredSize = Graph.prototype.getPreferredSizeForCell;

	Graph.prototype.getPreferredSizeForCell = function(cell, textWidth, gridEnabled)
	{
		var style = this.getCellStyle(cell);

		if (style != null && style[mxConstants.STYLE_SHAPE] == 'curvedText')
		{
			var label = this.convertValueToString(cell);

			if (label != null && label.length > 0)
			{
				var fontSize = parseFloat(mxUtils.getValue(style,
					mxConstants.STYLE_FONTSIZE, mxConstants.DEFAULT_FONTSIZE));
				var fontFamily = mxUtils.getValue(style,
					mxConstants.STYLE_FONTFAMILY, mxConstants.DEFAULT_FONTFAMILY);
				var fontStyle = mxUtils.getValue(style,
					mxConstants.STYLE_FONTSTYLE, 0);

				// The label is painted as plain text but getSizeForString
				// measures HTML (innerHTML of an element in the document)
				var size = mxUtils.getSizeForString(mxUtils.htmlEntities(label, false),
					fontSize, fontFamily, null, fontStyle);
				var width = size.width * 0.85;
				var geo = this.model.getGeometry(cell);
				var h = (geo != null) ? geo.height : 60;
				gridEnabled = (gridEnabled != null) ? gridEnabled : this.gridEnabled;

				if (gridEnabled)
				{
					width = this.snap(width + this.gridSize / 2);
				}

				return new mxRectangle(0, 0, Math.max(width,
					2 * fontSize) + 10, h);
			}

			return null;
		}

		return origGetPreferredSize.apply(this, arguments);
	};

	// Forces repaint of curvedText shapes when cell value changes
	var origCheckPlaceholder = mxCellRenderer.prototype.checkPlaceholderStyles;

	mxCellRenderer.prototype.checkPlaceholderStyles = function(state)
	{
		if (state.style != null && state.style[mxConstants.STYLE_SHAPE] == 'curvedText')
		{
			return true;
		}

		return origCheckPlaceholder.apply(this, arguments);
	};

	// Redraws curvedText shape when editing starts/stops
	if (typeof mxCellEditor !== 'undefined')
	{
		var origStartEditing = mxCellEditor.prototype.startEditing;

		mxCellEditor.prototype.startEditing = function(cell, trigger)
		{
			origStartEditing.apply(this, arguments);

			var state = this.graph.view.getState(cell);

			if (state != null && state.style != null &&
				state.style[mxConstants.STYLE_SHAPE] == 'curvedText' &&
				state.shape != null)
			{
				state.shape.redraw();
			}
		};

		var origStopEditing = mxCellEditor.prototype.stopEditing;

		mxCellEditor.prototype.stopEditing = function(cancel)
		{
			var cell = this.editingCell;
			origStopEditing.apply(this, arguments);

			if (cell != null)
			{
				var state = this.graph.view.getState(cell);

				if (state != null && state.style != null &&
					state.style[mxConstants.STYLE_SHAPE] == 'curvedText' &&
					state.shape != null)
				{
					state.shape.redraw();
				}
			}
		};
	}

	 var isoHVector = new mxPoint(1, 0);
	 var isoVVector = new mxPoint(1, 0);
		
	 var alpha1 = mxUtils.toRadians(-30);
		
	 var cos1 = Math.cos(alpha1);
	 var sin1 = Math.sin(alpha1);

	 isoHVector = mxUtils.getRotatedPoint(isoHVector, cos1, sin1);

	 var alpha2 = mxUtils.toRadians(-150);
	 
	 var cos2 = Math.cos(alpha2);
	 var sin2 = Math.sin(alpha2);

	 isoVVector = mxUtils.getRotatedPoint(isoVVector, cos2, sin2);
	
	 mxEdgeStyle.IsometricConnector = function (state, source, target, points, result)
	 {
		var view = state.view;
		var pt = (points != null && points.length > 0) ? points[0] : null;
		var pts = state.absolutePoints;
		var p0 = pts[0];
		var pe = pts[pts.length-1];
		
		if (pt != null)
		{
			pt = view.transformControlPoint(state, pt);
		}
		
		if (p0 == null)
		{
			if (source != null)
			{
				p0 = new mxPoint(source.getCenterX(), source.getCenterY());
			}
		}
		
		if (pe == null)
		{
			if (target != null)
			{
				pe = new mxPoint(target.getCenterX(), target.getCenterY());
			}
		}		
		
		var a1 = isoHVector.x;
		var a2 = isoHVector.y;
		
		var b1 = isoVVector.x;
		var b2 = isoVVector.y;
		
		var elbow = mxUtils.getValue(state.style, 'elbow', 'horizontal') == 'horizontal';
		
		if (pe != null && p0 != null)
		{
			var last = p0;
			
			function isoLineTo(x, y, ignoreFirst)
			{
				var c1 = x - last.x;
				var c2 = y - last.y;

				// Solves for isometric base vectors
				var h = (b2 * c1 - b1 * c2) / (a1 * b2 - a2 * b1);
				var v = (a2 * c1 - a1 * c2) / (a2 * b1 - a1 * b2);
				
				if (elbow)
				{
					if (ignoreFirst)
					{
						last = new mxPoint(last.x + a1 * h, last.y + a2 * h);
						result.push(last);
					}
	
					last = new mxPoint(last.x + b1 * v, last.y + b2 * v);
					result.push(last);
				}
				else
				{
					if (ignoreFirst)
					{
						last = new mxPoint(last.x + b1 * v, last.y + b2 * v);
						result.push(last);
					}

					last = new mxPoint(last.x + a1 * h, last.y + a2 * h);
					result.push(last);
				}
			};

			if (pt == null)
			{
				pt = new mxPoint(p0.x + (pe.x - p0.x) / 2, p0.y + (pe.y - p0.y) / 2);
			}
			
			isoLineTo(pt.x, pt.y, true);
			isoLineTo(pe.x, pe.y, false);
		}
	 };

	 mxStyleRegistry.putValue('isometricEdgeStyle', mxEdgeStyle.IsometricConnector);
	
	 var graphCreateEdgeHandler = Graph.prototype.createEdgeHandler;
	 Graph.prototype.createEdgeHandler = function(state, edgeStyle)
	 {
	 	if (edgeStyle == mxEdgeStyle.IsometricConnector)
	 	{
	 		var handler = new mxElbowEdgeHandler(state);
	 		handler.snapToTerminals = false;
	 		
	 		return handler;
	 	}
	 	
	 	return graphCreateEdgeHandler.apply(this, arguments);
	 };

	 // Isometric routes keep the angle of their segments at the ends, so the
	 // orthogonal style does not apply to them (see StyleFormatPanel.addEffects)
	 var graphIsOrthogonal = Graph.prototype.isOrthogonal;
	 Graph.prototype.isOrthogonal = function(edge)
	 {
	 	return graphIsOrthogonal.apply(this, arguments) &&
	 		this.view.getEdgeStyle(edge) != mxEdgeStyle.IsometricConnector;
	 };

	 // Removes duplicate waypoints of isometric routes as they are computed
	 var mxGraphViewIsDuplicatePointsRemoved = mxGraphView.prototype.isDuplicatePointsRemoved;
	 mxGraphView.prototype.isDuplicatePointsRemoved = function(state, edgeStyle, points)
	 {
	 	return edgeStyle == mxEdgeStyle.IsometricConnector ||
	 		mxGraphViewIsDuplicatePointsRemoved.apply(this, arguments);
	 };

	// Defines connection points for all shapes
	IsoRectangleShape.prototype.constraints = [];
	
	IsoCubeShape.prototype.getConstraints = function(style, w, h)
	{
		var constr = [];
		var tan30 = Math.tan(mxUtils.toRadians(30));
		var tan30Dx = (0.5 - tan30) / 2;
		var m = Math.min(w, h / (0.5 + tan30));
		// The cube is centred and sized from the width, or from the height if it
		// is less than 1.08 times the width: anchored to the middle with offsets
		// from its size, so edges follow a resize that keeps the side it is
		// sized from
		constr.push(new mxConnectionConstraint(new mxPoint(0.5, 0.5), false, null, -0.5 * m, -0.25 * m));
		constr.push(new mxConnectionConstraint(new mxPoint(0.5, 0.5), false, null, 0, (tan30Dx - 0.5) * m));
		constr.push(new mxConnectionConstraint(new mxPoint(0.5, 0.5), false, null, 0.5 * m, -0.25 * m));
		constr.push(new mxConnectionConstraint(new mxPoint(0.5, 0.5), false, null, 0.5 * m, 0.25 * m));
		constr.push(new mxConnectionConstraint(new mxPoint(0.5, 0.5), false, null, 0, (0.5 - tan30Dx) * m));
		constr.push(new mxConnectionConstraint(new mxPoint(0.5, 0.5), false, null, -0.5 * m, 0.25 * m));

		return (constr);
	};

	IsoCubeShape2.prototype.getConstraints = function(style, w, h)
	{
		var constr = [];
		var isoAngle = Math.max(0.01, Math.min(94, parseFloat(mxUtils.getValue(this.style, 'isoAngle', this.isoAngle)))) * Math.PI / 200 ;
		var isoH = Math.min(w * Math.tan(isoAngle), h * 0.5);
		// The iso height is drawn from the width: anchored to the nearest side with
		// the iso height as offset, so edges follow a resize that keeps the width
		// (eg. a taller cube). An iso height that is cut off at half the height
		// puts the corners in the middle, where they stay while it is cut off.
		var fy = (isoH == h * 0.5) ? 0.5 : 0;
		var dy = (isoH == h * 0.5) ? 0 : isoH;
		constr.push(new mxConnectionConstraint(new mxPoint(0.5, 0), false));
		constr.push(new mxConnectionConstraint(new mxPoint(1, fy), false, null, 0, dy));
		constr.push(new mxConnectionConstraint(new mxPoint(1, 0.5), false));
		constr.push(new mxConnectionConstraint(new mxPoint(1, 1 - fy), false, null, 0, -dy));
		constr.push(new mxConnectionConstraint(new mxPoint(0.5, 1), false));
		constr.push(new mxConnectionConstraint(new mxPoint(0, 1 - fy), false, null, 0, -dy));
		constr.push(new mxConnectionConstraint(new mxPoint(0, 0.5), false));
		constr.push(new mxConnectionConstraint(new mxPoint(0, fy), false, null, 0, dy));

		return (constr);
	}
	
	CalloutShape.prototype.getConstraints = function(style, w, h)
	{
		var constr = [];
		var s = Math.max(0, Math.min(h, parseFloat(mxUtils.getValue(this.style, 'size', this.size))));
		var p2 = Math.max(0, Math.min(1, parseFloat(mxUtils.getValue(this.style, 'position2', this.position2))));
		p2 = isNaN(p2) ? this.position2 : p2;
		
		// Relative points with the fixed pointer size as offset, so edges follow
		// a resize
		constr.push(new mxConnectionConstraint(new mxPoint(0, 0), false));
		constr.push(new mxConnectionConstraint(new mxPoint(0.25, 0), false));
		constr.push(new mxConnectionConstraint(new mxPoint(0.5, 0), false));
		constr.push(new mxConnectionConstraint(new mxPoint(0.75, 0), false));
		constr.push(new mxConnectionConstraint(new mxPoint(1, 0), false));
		constr.push(new mxConnectionConstraint(new mxPoint(1, 0.5), false, null, 0, -s * 0.5));
		constr.push(new mxConnectionConstraint(new mxPoint(1, 1), false, null, 0, -s));
		constr.push(new mxConnectionConstraint(new mxPoint(p2, 1), false));
		constr.push(new mxConnectionConstraint(new mxPoint(0, 1), false, null, 0, -s));
		constr.push(new mxConnectionConstraint(new mxPoint(0, 0.5), false, null, 0, -s * 0.5));

		return (constr);
	};
	
	mxRectangleShape.prototype.constraints = [new mxConnectionConstraint(new mxPoint(0, 0), true),
											  new mxConnectionConstraint(new mxPoint(0.25, 0), true),
	                                          new mxConnectionConstraint(new mxPoint(0.5, 0), true),
	                                          new mxConnectionConstraint(new mxPoint(0.75, 0), true),
	                                          new mxConnectionConstraint(new mxPoint(1, 0), true),
	        	              		 new mxConnectionConstraint(new mxPoint(0, 0.25), true),
	        	              		 new mxConnectionConstraint(new mxPoint(0, 0.5), true),
	        	              		 new mxConnectionConstraint(new mxPoint(0, 0.75), true),
	        	            		 new mxConnectionConstraint(new mxPoint(1, 0.25), true),
	        	            		 new mxConnectionConstraint(new mxPoint(1, 0.5), true),
	        	            		 new mxConnectionConstraint(new mxPoint(1, 0.75), true),
	        	            		 new mxConnectionConstraint(new mxPoint(0, 1), true),
	        	            		 new mxConnectionConstraint(new mxPoint(0.25, 1), true),
	        	            		 new mxConnectionConstraint(new mxPoint(0.5, 1), true),
	        	            		 new mxConnectionConstraint(new mxPoint(0.75, 1), true),
	        	            		 new mxConnectionConstraint(new mxPoint(1, 1), true)];
	mxEllipse.prototype.constraints = [new mxConnectionConstraint(new mxPoint(0, 0), true), new mxConnectionConstraint(new mxPoint(1, 0), true),
	                                   new mxConnectionConstraint(new mxPoint(0, 1), true), new mxConnectionConstraint(new mxPoint(1, 1), true),
	                                   new mxConnectionConstraint(new mxPoint(0.5, 0), true), new mxConnectionConstraint(new mxPoint(0.5, 1), true),
	          	              		   new mxConnectionConstraint(new mxPoint(0, 0.5), true), new mxConnectionConstraint(new mxPoint(1, 0.5))];
	mxImageShape.prototype.constraints = mxRectangleShape.prototype.constraints;
	mxSwimlane.prototype.constraints = mxRectangleShape.prototype.constraints;
	PlusShape.prototype.constraints = mxRectangleShape.prototype.constraints;
	mxLabel.prototype.constraints = mxRectangleShape.prototype.constraints;
	WedgeCalloutShape.prototype.constraints = mxRectangleShape.prototype.constraints;
	MindmapBangShape.prototype.constraints = mxEllipse.prototype.constraints;
	OddShape.prototype.constraints = mxEllipse.prototype.constraints;
	SmileyFaceShape.prototype.constraints = mxEllipse.prototype.constraints;
	
	NoteShape.prototype.getConstraints = function(style, w, h)
	{
		var constr = [];
		var s = Math.max(0, Math.min(w, Math.min(h, parseFloat(mxUtils.getValue(this.style, 'size', this.size)))));
		
		// Relative points with the fixed fold size as offset, so edges follow a
		// resize
		constr.push(new mxConnectionConstraint(new mxPoint(0, 0), false));
		constr.push(new mxConnectionConstraint(new mxPoint(0.5, 0), false, null, -s * 0.5, 0));
		constr.push(new mxConnectionConstraint(new mxPoint(1, 0), false, null, -s, 0));
		constr.push(new mxConnectionConstraint(new mxPoint(1, 0), false, null, -s * 0.5, s * 0.5));
		constr.push(new mxConnectionConstraint(new mxPoint(1, 0), false, null, 0, s));
		constr.push(new mxConnectionConstraint(new mxPoint(1, 0.5), false, null, 0, s * 0.5));
		constr.push(new mxConnectionConstraint(new mxPoint(1, 1), false));
		constr.push(new mxConnectionConstraint(new mxPoint(0.5, 1), false));
		constr.push(new mxConnectionConstraint(new mxPoint(0, 1), false));
		constr.push(new mxConnectionConstraint(new mxPoint(0, 0.5), false));
		
		if (w >= s * 2)
		{
			constr.push(new mxConnectionConstraint(new mxPoint(0.5, 0), false));
		}

		return (constr);
	};
	
	CardShape.prototype.getConstraints = function(style, w, h)
	{
		var constr = [];
		var s = Math.max(0, Math.min(w, Math.min(h, parseFloat(mxUtils.getValue(this.style, 'size', this.size)))));
		
		// Relative points with the fixed corner size as offset, so edges follow a
		// resize
		constr.push(new mxConnectionConstraint(new mxPoint(1, 0), false));
		constr.push(new mxConnectionConstraint(new mxPoint(0.5, 0), false, null, s * 0.5, 0));
		constr.push(new mxConnectionConstraint(new mxPoint(0, 0), false, null, s, 0));
		constr.push(new mxConnectionConstraint(new mxPoint(0, 0), false, null, s * 0.5, s * 0.5));
		constr.push(new mxConnectionConstraint(new mxPoint(0, 0), false, null, 0, s));
		constr.push(new mxConnectionConstraint(new mxPoint(0, 0.5), false, null, 0, s * 0.5));
		constr.push(new mxConnectionConstraint(new mxPoint(0, 1), false));
		constr.push(new mxConnectionConstraint(new mxPoint(0.5, 1), false));
		constr.push(new mxConnectionConstraint(new mxPoint(1, 1), false));
		constr.push(new mxConnectionConstraint(new mxPoint(1, 0.5), false));
		
		if (w >= s * 2)
		{
			constr.push(new mxConnectionConstraint(new mxPoint(0.5, 0), false));
		}

		return (constr);
	};
	
	CubeShape.prototype.getConstraints = function(style, w, h)
	{
		var constr = [];
		var s = Math.max(0, Math.min(w, Math.min(h, parseFloat(mxUtils.getValue(this.style, 'size', this.size)))));
		
		// Relative points with the fixed depth as offset, so edges follow a resize
		constr.push(new mxConnectionConstraint(new mxPoint(0, 0), false));
		constr.push(new mxConnectionConstraint(new mxPoint(0.5, 0), false, null, -s * 0.5, 0));
		constr.push(new mxConnectionConstraint(new mxPoint(1, 0), false, null, -s, 0));
		constr.push(new mxConnectionConstraint(new mxPoint(1, 0), false, null, -s * 0.5, s * 0.5));
		constr.push(new mxConnectionConstraint(new mxPoint(1, 0), false, null, 0, s));
		constr.push(new mxConnectionConstraint(new mxPoint(1, 0.5), false, null, 0, s * 0.5));
		constr.push(new mxConnectionConstraint(new mxPoint(1, 1), false));
		constr.push(new mxConnectionConstraint(new mxPoint(0.5, 1), false, null, s * 0.5, 0));
		constr.push(new mxConnectionConstraint(new mxPoint(0, 1), false, null, s, 0));
		constr.push(new mxConnectionConstraint(new mxPoint(0, 1), false, null, s * 0.5, -s * 0.5));
		constr.push(new mxConnectionConstraint(new mxPoint(0, 1), false, null, 0, -s));
		constr.push(new mxConnectionConstraint(new mxPoint(0, 0.5), false, null, 0, -s * 0.5));
		
		return (constr);
	};
	
	CylinderShape3.prototype.getConstraints = function(style, w, h)
	{
		// The painter limits the size to half the height
		var s = Math.max(0, Math.min(h * 0.5, parseFloat(mxUtils.getValue(style, 'size', this.size))));

		return this.createConstraints(s, mxUtils.getValue(style, 'lid', true));
	};

	/**
	 * The points that the cylinder had before its points followed the lid and
	 * the limit of the painter (the size limited to the height, with a lid), so
	 * the ends of edges in existing diagrams stay where they are.
	 */
	CylinderShape3.prototype.getSnapConstraints = function(style, w, h)
	{
		var s = Math.max(0, Math.min(h, parseFloat(mxUtils.getValue(style, 'size', this.size))));

		return this.createConstraints(s, true);
	};

	/**
	 * Returns the points of a cylinder with the given size and lid.
	 */
	CylinderShape3.prototype.createConstraints = function(s, lid)
	{
		var constr = [];

		// Without a lid, the top is the lower arc of the top ellipse and the sides
		// start at the top (as painted), else they start in the middle of the lid
		var t = (lid) ? s : 0;

		constr.push(new mxConnectionConstraint(new mxPoint(0.5, 0), false, null, 0, (lid) ? 0 : s));
		constr.push(new mxConnectionConstraint(new mxPoint(0, 0.5), false, null, 0, (t - s) * 0.5));
		constr.push(new mxConnectionConstraint(new mxPoint(0.5, 1), false));
		constr.push(new mxConnectionConstraint(new mxPoint(1, 0.5), false, null, 0, (t - s) * 0.5));
		
		constr.push(new mxConnectionConstraint(new mxPoint(0, 0), false, null, 0, t));
		constr.push(new mxConnectionConstraint(new mxPoint(1, 0), false, null, 0, t));
		constr.push(new mxConnectionConstraint(new mxPoint(1, 1), false, null, 0, -s));
		constr.push(new mxConnectionConstraint(new mxPoint(0, 1), false, null, 0, -s));
		
		// Relative points with the fixed size as offset, so edges follow a resize
		// (quarters of the sides from t to h - s)
		constr.push(new mxConnectionConstraint(new mxPoint(0, 0.25), false, null, 0, t * 0.75 - s * 0.25));
		constr.push(new mxConnectionConstraint(new mxPoint(1, 0.25), false, null, 0, t * 0.75 - s * 0.25));
		constr.push(new mxConnectionConstraint(new mxPoint(1, 0.75), false, null, 0, t * 0.25 - s * 0.75));
		constr.push(new mxConnectionConstraint(new mxPoint(0, 0.75), false, null, 0, t * 0.25 - s * 0.75));

		constr.push(new mxConnectionConstraint(new mxPoint(0.145, 0), false, null, 0, s * ((lid) ? 0.29 : 0.704)));
		constr.push(new mxConnectionConstraint(new mxPoint(0.855, 0), false, null, 0, s * ((lid) ? 0.29 : 0.704)));
		constr.push(new mxConnectionConstraint(new mxPoint(0.855, 1), false, null, 0, -s * 0.29));
		constr.push(new mxConnectionConstraint(new mxPoint(0.145, 1), false, null, 0, -s * 0.29));
		
		return (constr);
	};
	
	FolderShape.prototype.getConstraints = function(style, w, h)
	{
		var constr = [];
		var dx = Math.max(0, Math.min(w, parseFloat(mxUtils.getValue(this.style, 'tabWidth', this.tabWidth))));
		var dy = Math.max(0, Math.min(h, parseFloat(mxUtils.getValue(this.style, 'tabHeight', this.tabHeight))));
		var tp = mxUtils.getValue(this.style, 'tabPosition', this.tabPosition);

		if (tp == 'left')
		{
			constr.push(new mxConnectionConstraint(new mxPoint(0, 0), false));
			constr.push(new mxConnectionConstraint(new mxPoint(0, 0), false, null, dx * 0.5, 0));
			constr.push(new mxConnectionConstraint(new mxPoint(0, 0), false, null, dx, 0));
			constr.push(new mxConnectionConstraint(new mxPoint(0, 0), false, null, dx, dy));
			constr.push(new mxConnectionConstraint(new mxPoint(0.5, 0), false, null, dx * 0.5, dy));
		}
		else
		{
			// Relative points with the fixed tab size as offsets, so edges follow
			// a resize
			constr.push(new mxConnectionConstraint(new mxPoint(1, 0), false));
			constr.push(new mxConnectionConstraint(new mxPoint(1, 0), false, null, -dx * 0.5, 0));
			constr.push(new mxConnectionConstraint(new mxPoint(1, 0), false, null, -dx, 0));
			constr.push(new mxConnectionConstraint(new mxPoint(1, 0), false, null, -dx, dy));
			constr.push(new mxConnectionConstraint(new mxPoint(0.5, 0), false, null, -dx * 0.5, dy));
		}
		
		constr.push(new mxConnectionConstraint(new mxPoint(1, 0), false, null, 0, dy));
		constr.push(new mxConnectionConstraint(new mxPoint(1, 0.25), false, null, 0, dy * 0.75));
		constr.push(new mxConnectionConstraint(new mxPoint(1, 0.5), false, null, 0, dy * 0.5));
		constr.push(new mxConnectionConstraint(new mxPoint(1, 0.75), false, null, 0, dy * 0.25));
		constr.push(new mxConnectionConstraint(new mxPoint(1, 1), false));
		constr.push(new mxConnectionConstraint(new mxPoint(0, 0), false, null, 0, dy));
		constr.push(new mxConnectionConstraint(new mxPoint(0, 0.25), false, null, 0, dy * 0.75));
		constr.push(new mxConnectionConstraint(new mxPoint(0, 0.5), false, null, 0, dy * 0.5));
		constr.push(new mxConnectionConstraint(new mxPoint(0, 0.75), false, null, 0, dy * 0.25));
		constr.push(new mxConnectionConstraint(new mxPoint(0, 1), false));
		constr.push(new mxConnectionConstraint(new mxPoint(0.25, 1), false));
		constr.push(new mxConnectionConstraint(new mxPoint(0.5, 1), false));
		constr.push(new mxConnectionConstraint(new mxPoint(0.75, 1), false));

		return (constr);
	}

	/**
	 * The points of a rectangle (mxRectangleShape.prototype.constraints) without
	 * the perimeter flag.
	 */
	var rectanglePoints = null;

	/**
	 * Returns the points of a rectangle (mxRectangleShape.prototype.constraints) with
	 * the given replacements: the key is the index of the point in that list, the
	 * value a constraint, or null to leave the point out. The points that are kept
	 * are returned without the perimeter flag, like the replacements: points with
	 * the flag are not mirrored in flipped shapes (Graph.getLegacyConnectionPoint),
	 * so the points that were moved or left out would be on the other side than the
	 * points that were kept. On the bounds they are in the same place.
	 */
	function replaceRectangleConstraints(replace)
	{
		if (rectanglePoints == null)
		{
			rectanglePoints = mxRectangleShape.prototype.constraints.map(function(c)
			{
				return new mxConnectionConstraint(c.point, false, c.name, c.dx, c.dy);
			});
		}

		var rect = rectanglePoints;
		var constr = [];

		for (var i = 0; i < rect.length; i++)
		{
			if (replace[i] === undefined)
			{
				constr.push(rect[i]);
			}
			else if (replace[i] != null)
			{
				constr.push(replace[i]);
			}
		}

		return constr;
	};

	/**
	 * Returns the middles of the curves that replace the corners of a rounded
	 * path ({points, tolerance}), or null if the given style is not rounded. The
	 * given function paints the rounded path into the given canvas with the given
	 * arc size, with the code that paints the shape, so the points are on what it
	 * paints: mxShape.addPoints replaces a corner with a quadratic curve via the
	 * corner, and addCurvedPath, whose quadratic curves are sides of the path,
	 * with a cubic curve (cubic is true).
	 */
	function getRoundedCorners(style, paint, cubic)
	{
		if (mxUtils.getValue(style, mxConstants.STYLE_ROUNDED, 0) != 1)
		{
			return null;
		}

		var arcSize = mxUtils.getValue(style, mxConstants.STYLE_ARCSIZE, mxConstants.LINE_ARCSIZE) / 2;
		var points = [];
		var x0 = 0;
		var y0 = 0;

		var add = function(x, y)
		{
			if (isFinite(x) && isFinite(y))
			{
				points.push(new mxPoint(x, y));
			}
		};

		paint({
			moveTo: function(x, y)
			{
				x0 = x;
				y0 = y;
			},
			lineTo: function(x, y)
			{
				x0 = x;
				y0 = y;
			},
			quadTo: function(x1, y1, x2, y2)
			{
				if (!cubic)
				{
					add(x0 / 4 + x1 / 2 + x2 / 4, y0 / 4 + y1 / 2 + y2 / 4);
				}

				x0 = x2;
				y0 = y2;
			},
			curveTo: function(x1, y1, x2, y2, x3, y3)
			{
				add((x0 + 3 * x1 + 3 * x2 + x3) / 8, (y0 + 3 * y1 + 3 * y2 + y3) / 8);
				x0 = x3;
				y0 = y3;
			},
			close: function() {}
		}, arcSize);

		// The middle of a curve is at most half the arc size away from its corner
		return {points: points, tolerance: Math.max(1, Math.abs(arcSize))};
	};

	/**
	 * Returns the constraint for a corner of the path of a shape with the given
	 * size, at the relative point x, y with the offset dx, dy. If the path is
	 * rounded (see getRoundedCorners), the constraint is on the middle of the
	 * curve that replaces the corner. The way from the corner to it is added to
	 * the offset: it is fixed while the sides of the corner are longer than three
	 * arcs and keep their direction, so the point follows such resizes, and it is
	 * on the curve at the given size otherwise.
	 */
	function createCornerConstraint(rounded, w, h, x, y, dx, dy)
	{
		dx = (dx != null) ? dx : 0;
		dy = (dy != null) ? dy : 0;

		if (rounded != null)
		{
			var px = x * w + dx;
			var py = y * h + dy;
			var nearest = null;
			var min = rounded.tolerance;

			for (var i = 0; i < rounded.points.length; i++)
			{
				var pt = rounded.points[i];
				var d = Math.sqrt((pt.x - px) * (pt.x - px) + (pt.y - py) * (pt.y - py));

				if (d <= min)
				{
					nearest = pt;
					min = d;
				}
			}

			if (nearest != null)
			{
				dx += nearest.x - px;
				dy += nearest.y - py;
			}
		}

		return new mxConnectionConstraint(new mxPoint(x, y), false, null, dx, dy);
	};

	/**
	 * Returns the numeric value of the given key of the style, or the default.
	 */
	function getConstraintNumber(style, key, defaultValue)
	{
		var value = parseFloat(mxUtils.getValue(style, key, defaultValue));

		return (isNaN(value)) ? defaultValue : value;
	};

	/**
	 * Returns true if the given style has an outline perimeter (as
	 * Graph.isOutlinePerimeter for a state).
	 */
	function isOutlinePerimeterStyle(style)
	{
		var perimeter = (style != null) ? style[mxConstants.STYLE_PERIMETER] : null;

		return perimeter === 'outlinePerimeter' || perimeter === mxPerimeter.OutlinePerimeter;
	};

	/**
	 * Returns true if the given style has a fill color (as the painters read it).
	 */
	function isFilledStyle(style)
	{
		var fill = mxUtils.getValue(style, mxConstants.STYLE_FILLCOLOR, null);

		return fill != null && fill != mxConstants.NONE;
	};

	/**
	 * The top points on the slanted top, with the fixed size as offset, and the
	 * points of the left side only below it. The corners are on their curves if
	 * the shape is rounded.
	 */
	ManualInputShape.prototype.getConstraints = function(style, w, h)
	{
		var s = Math.max(0, Math.min(h, getConstraintNumber(style, 'size', this.size)));
		var rounded = getRoundedCorners(style, function(c, arcSize)
		{
			mxShape.prototype.addPoints(c, [new mxPoint(0, h), new mxPoint(0, s), new mxPoint(w, 0),
				new mxPoint(w, h)], true, arcSize, true);
		});
		var replace = {0: createCornerConstraint(rounded, w, h, 0, 0, 0, s)};

		for (var i = 1; i < 4; i++)
		{
			replace[i] = new mxConnectionConstraint(new mxPoint(i * 0.25, 0), false, null, 0, s * (1 - i * 0.25));
		}

		if (rounded != null)
		{
			replace[4] = createCornerConstraint(rounded, w, h, 1, 0);
			replace[11] = createCornerConstraint(rounded, w, h, 0, 1);
			replace[15] = createCornerConstraint(rounded, w, h, 1, 1);
		}

		for (var i = 1; i <= 3; i++)
		{
			if (h * i * 0.25 < s)
			{
				replace[4 + i] = null;
			}
		}

		return replaceRectangleConstraints(replace);
	};

	/**
	 * The corner points in the middle of the cut corners, the points of the top and
	 * the sides only beside them (the size is fixed). The bottom corners are on
	 * their curves if the shape is rounded.
	 */
	LoopLimitShape.prototype.getConstraints = function(style, w, h)
	{
		var s = Math.max(0, Math.min(w / 2, Math.min(h, getConstraintNumber(style, 'size', this.size))));
		var rounded = getRoundedCorners(style, function(c, arcSize)
		{
			mxShape.prototype.addPoints(c, [new mxPoint(s, 0), new mxPoint(w - s, 0), new mxPoint(w, s * 0.8),
				new mxPoint(w, h), new mxPoint(0, h), new mxPoint(0, s * 0.8)], true, arcSize, true);
		});
		var replace = {0: new mxConnectionConstraint(new mxPoint(0, 0), false, null, s * 0.5, s * 0.4),
			4: new mxConnectionConstraint(new mxPoint(1, 0), false, null, -s * 0.5, s * 0.4)};

		if (rounded != null)
		{
			replace[11] = createCornerConstraint(rounded, w, h, 0, 1);
			replace[15] = createCornerConstraint(rounded, w, h, 1, 1);
		}

		if (w * 0.25 < s)
		{
			replace[1] = null;
			replace[3] = null;
		}

		for (var i = 1; i <= 3; i++)
		{
			if (h * i * 0.25 < s * 0.8)
			{
				replace[4 + i] = null;
				replace[7 + i] = null;
			}
		}

		return replaceRectangleConstraints(replace);
	};

	/**
	 * The bottom points on the pointed bottom (the size is a fraction of the height),
	 * the points of the sides only above it. The corners and the tip are on their
	 * curves if the shape is rounded.
	 */
	OffPageConnectorShape.prototype.getConstraints = function(style, w, h)
	{
		var s = Math.max(0, Math.min(1, getConstraintNumber(style, 'size', this.size)));
		var rounded = getRoundedCorners(style, function(c, arcSize)
		{
			mxShape.prototype.addPoints(c, [new mxPoint(0, 0), new mxPoint(w, 0), new mxPoint(w, h - s * h),
				new mxPoint(w / 2, h), new mxPoint(0, h - s * h)], true, arcSize, true);
		});
		var replace = {11: createCornerConstraint(rounded, w, h, 0, 1 - s),
			12: new mxConnectionConstraint(new mxPoint(0.25, 1 - s * 0.5), false),
			14: new mxConnectionConstraint(new mxPoint(0.75, 1 - s * 0.5), false),
			15: createCornerConstraint(rounded, w, h, 1, 1 - s)};

		if (rounded != null)
		{
			replace[0] = createCornerConstraint(rounded, w, h, 0, 0);
			replace[4] = createCornerConstraint(rounded, w, h, 1, 0);
			replace[13] = createCornerConstraint(rounded, w, h, 0.5, 1);
		}

		for (var i = 1; i <= 3; i++)
		{
			if (i * 0.25 >= 1 - s)
			{
				replace[4 + i] = null;
				replace[7 + i] = null;
			}
		}

		return replaceRectangleConstraints(replace);
	};

	/**
	 * No points on the right corners, as the right end is round (min(w, h / 2)
	 * wide), the points of the right side on it and the points of the top and
	 * bottom only on the straight part. The round end is drawn from the height, so
	 * the points follow resizes that keep the height.
	 */
	DelayShape.prototype.getConstraints = function(style, w, h)
	{
		var dx = Math.min(w, h / 2);

		// The quadratic curve at a quarter of the height: x = w - dx * (1 - sqrt(0.5))^2
		var c = -dx * Math.pow(1 - Math.SQRT1_2, 2);
		var replace = {4: null, 15: null,
			8: new mxConnectionConstraint(new mxPoint(1, 0.25), false, null, c, 0),
			10: new mxConnectionConstraint(new mxPoint(1, 0.75), false, null, c, 0)};

		for (var i = 1; i <= 3; i++)
		{
			if (w * i * 0.25 > w - dx)
			{
				replace[i] = null;
				replace[11 + i] = null;
			}
		}

		return replaceRectangleConstraints(replace);
	};

	/**
	 * The ends of the curved left side and the points of both sides on the curves,
	 * with the size as offset if it is fixed, else as a fraction of the width. The
	 * points of the top and bottom only right of the left side.
	 */
	DataStorageShape.prototype.getConstraints = function(style, w, h)
	{
		var fixed = mxUtils.getValue(style, 'fixedSize', '0') != '0';
		var size = getConstraintNumber(style, 'size', (fixed) ? this.fixedSize : this.size);
		var s = (fixed) ? Math.max(0, Math.min(w, size)) : 0;
		var f = (fixed) ? 0 : Math.max(0, Math.min(1, size));
		var point = function(x, y, dx)
		{
			return new mxConnectionConstraint(new mxPoint(x, y), false, null, dx, 0);
		};

		// The corners are on their curves if the shape is rounded
		var sx = s + f * w;
		var rounded = getRoundedCorners(style, function(c, arcSize)
		{
			addCurvedPath(c, sx, 0, [[w, 0], [w - sx * 2, h / 2, w, h], [sx, h],
				[sx - sx * 2, h / 2, sx, 0]], true, arcSize);
		}, true);

		var replace = {0: createCornerConstraint(rounded, w, h, f, 0, s, 0),
			11: createCornerConstraint(rounded, w, h, f, 1, s, 0),
			5: point(f * 0.25, 0.25, s * 0.25),
			7: point(f * 0.25, 0.75, s * 0.25),
			8: point(1 - f * 0.75, 0.25, -s * 0.75),
			9: point(1 - f, 0.5, -s),
			10: point(1 - f * 0.75, 0.75, -s * 0.75)};

		if (rounded != null)
		{
			replace[4] = createCornerConstraint(rounded, w, h, 1, 0);
			replace[15] = createCornerConstraint(rounded, w, h, 1, 1);
		}

		for (var i = 1; i <= 3; i++)
		{
			if (i * 0.25 * w < s + f * w)
			{
				replace[i] = null;
				replace[11 + i] = null;
			}
		}

		return replaceRectangleConstraints(replace);
	};

	/**
	 * The ends, the corners and the tip of the bracket and the middles of its halves.
	 * The corners and the tip are on their curves if the bracket is rounded.
	 */
	CurlyBracketShape.prototype.getConstraints = function(style, w, h)
	{
		var s = Math.max(0, Math.min(1, getConstraintNumber(style, 'size', this.size)));
		var rounded = getRoundedCorners(style, function(c, arcSize)
		{
			mxShape.prototype.addPoints(c, [new mxPoint(w, 0), new mxPoint(s * w, 0), new mxPoint(s * w, h / 2),
				new mxPoint(0, h / 2), new mxPoint(s * w, h / 2), new mxPoint(s * w, h),
				new mxPoint(w, h)], true, arcSize, false);
		});

		return [new mxConnectionConstraint(new mxPoint(1, 0), false),
			createCornerConstraint(rounded, w, h, s, 0),
			new mxConnectionConstraint(new mxPoint(s, 0.25), false),
			createCornerConstraint(rounded, w, h, 0, 0.5),
			new mxConnectionConstraint(new mxPoint(s, 0.75), false),
			createCornerConstraint(rounded, w, h, s, 1),
			new mxConnectionConstraint(new mxPoint(1, 1), false)];
	};

	/**
	 * Only the points on the sides that are drawn. Filled shapes, outlines and the
	 * cells of tables (the table paints their sides) keep all points, and so do
	 * shapes without a cell (eg. a shape that the routing creates for a style),
	 * as they can be the cells of tables, and shapes without a side, which are
	 * invisible boxes with a label, like text. The fill comes from the given
	 * style, as shapes that are not painted have none.
	 */
	PartialRectangleShape.prototype.getConstraints = function(style, w, h)
	{
		var graph = (this.state != null) ? this.state.view.graph : null;

		if (isFilledStyle(style) || this.outline || graph == null ||
			(graph.isTableCell != null && graph.isTableCell(this.state.cell)))
		{
			return mxRectangleShape.prototype.constraints;
		}

		var top = mxUtils.getValue(style, 'top', '1') == '1';
		var left = mxUtils.getValue(style, 'left', '1') == '1';
		var right = mxUtils.getValue(style, 'right', '1') == '1';
		var bottom = mxUtils.getValue(style, 'bottom', '1') == '1';

		if (!top && !left && !right && !bottom)
		{
			return mxRectangleShape.prototype.constraints;
		}

		// Sides of the points in the order of the rectangle
		var drawn = [top || left, top, top, top, top || right, left, left, left,
			right, right, right, bottom || left, bottom, bottom, bottom, bottom || right];
		var replace = {};

		for (var i = 0; i < drawn.length; i++)
		{
			if (!drawn[i])
			{
				replace[i] = null;
			}
		}

		return replaceRectangleConstraints(replace);
	};

	/**
	 * The left corners on the corners of the tab and the points of the left side on
	 * the middles of its slopes, the points of the top and bottom only right of it
	 * (the tab size and inset are fixed).
	 */
	GitTagShape.prototype.getConstraints = function(style, w, h)
	{
		var tab = Math.max(0, Math.min(w, getConstraintNumber(style, 'tabSize', this.tabSize)));
		var inset = Math.max(0, Math.min(h, getConstraintNumber(style, 'tabInset', this.tabInset)));
		var replace = {0: new mxConnectionConstraint(new mxPoint(0, 0), false, null, tab, 0),
			5: new mxConnectionConstraint(new mxPoint(0, 0.25), false, null, tab * 0.5, -inset * 0.25),
			7: new mxConnectionConstraint(new mxPoint(0, 0.75), false, null, tab * 0.5, inset * 0.25),
			11: new mxConnectionConstraint(new mxPoint(0, 1), false, null, tab, 0)};

		for (var i = 1; i <= 3; i++)
		{
			if (w * i * 0.25 < tab)
			{
				replace[i] = null;
				replace[11 + i] = null;
			}
		}

		return replaceRectangleConstraints(replace);
	};

	/**
	 * The points of the ellipse on the circle, which is drawn inside the bounds
	 * (StateShape, a fixed inset of 4 while the circle is at least 20 wide and high).
	 */
	StartStateShape.prototype.getConstraints = function(style, w, h)
	{
		var inset = Math.max(0, Math.min(4, Math.min(w / 5, h / 5)));
		var d = inset * Math.SQRT1_2;
		var e = 0.5 - 0.5 * Math.SQRT1_2;

		return [new mxConnectionConstraint(new mxPoint(e, e), false, null, d, d),
			new mxConnectionConstraint(new mxPoint(1 - e, e), false, null, -d, d),
			new mxConnectionConstraint(new mxPoint(e, 1 - e), false, null, d, -d),
			new mxConnectionConstraint(new mxPoint(1 - e, 1 - e), false, null, -d, -d),
			new mxConnectionConstraint(new mxPoint(0.5, 0), false, null, 0, inset),
			new mxConnectionConstraint(new mxPoint(0.5, 1), false, null, 0, -inset),
			new mxConnectionConstraint(new mxPoint(0, 0.5), false, null, inset, 0),
			new mxConnectionConstraint(new mxPoint(1, 0.5), false, null, -inset, 0)];
	};

	// The waist instead of the empty middles of the sides
	CollateShape.prototype.constraints = mxEllipse.prototype.constraints.slice(0, 6).concat(
		[new mxConnectionConstraint(new mxPoint(0.5, 0.5), false)]);

	/**
	 * The line starts and ends in the middle of the sides, so the corners and the
	 * other points of the sides are not on it, unless the shape is filled (the
	 * painter fills the bounds).
	 */
	ZigzagShape.prototype.lineConstraints = replaceRectangleConstraints({0: null, 4: null, 5: null,
		7: null, 8: null, 10: null, 11: null, 15: null});

	ZigzagShape.prototype.getConstraints = function(style, w, h)
	{
		return (isFilledStyle(style)) ? mxRectangleShape.prototype.constraints : this.lineConstraints;
	};

	// The points along the outline replace the points of these shapes under an
	// outline perimeter, as for rectangles (Graph.getAllConnectionConstraints
	// replaces the constraints of rectangles, which is why getConstraints must
	// return null there)
	[ManualInputShape, LoopLimitShape, OffPageConnectorShape, DelayShape,
		DataStorageShape, PartialRectangleShape, GitTagShape, ZigzagShape].forEach(function(shape)
	{
		var getConstraints = shape.prototype.getConstraints;
		shape.prototype.constraints = mxRectangleShape.prototype.constraints;

		shape.prototype.getConstraints = function(style, w, h)
		{
			return (isOutlinePerimeterStyle(style)) ? null : getConstraints.apply(this, arguments);
		};

		// Floating ends with snapToPoint=1 snap to the points of a rectangle, which
		// these shapes had before, so the ends of edges in existing diagrams stay
		// where they are (see mxShape.getSnapConstraints in Graph.js)
		shape.prototype.getSnapConstraints = function(style, w, h)
		{
			return mxRectangleShape.prototype.constraints;
		};
	});

	// As above: the curly bracket had the points of an actor, the start state and
	// the collate shape the points of an ellipse
	CurlyBracketShape.prototype.getSnapConstraints = function(style, w, h)
	{
		return mxActor.prototype.constraints;
	};

	StartStateShape.prototype.getSnapConstraints = function(style, w, h)
	{
		return mxEllipse.prototype.constraints;
	};

	CollateShape.prototype.getSnapConstraints = function(style, w, h)
	{
		return mxEllipse.prototype.constraints;
	};

	InternalStorageShape.prototype.constraints = mxRectangleShape.prototype.constraints;
	TapeDataShape.prototype.constraints = mxEllipse.prototype.constraints;
	OrEllipseShape.prototype.constraints = mxEllipse.prototype.constraints;
	SumEllipseShape.prototype.constraints = mxEllipse.prototype.constraints;
	LineEllipseShape.prototype.constraints = mxEllipse.prototype.constraints;

	DisplayShape.prototype.getConstraints = function(style, w, h)
	{
		var constr = [];
		var dx = Math.min(w, h / 2);
		var size = parseFloat(mxUtils.getValue(this.style, 'size', this.size));
		var s = Math.min(w - dx, Math.max(0, (isNaN(size)) ? this.size : size) * w);
		// The left end is a fraction of the width, the curved right end follows
		// the height: anchored to the right side, so edges follow a resize that
		// keeps the height (eg. a longer label). Ends that are cut off stay
		// where they are cut off while they are: a curve as wide as the shape
		// starts at the left side and a left end at the start of the curve.
		var cx = (dx < w) ? 1 : 0;
		var cdx = (dx < w) ? -dx : 0;
		var sx = (s < w - dx) ? s / w : cx;
		var ox = (s < w - dx) ? 0 : cdx;
		
		constr.push(new mxConnectionConstraint(new mxPoint(0, 0.5), false, null));
		constr.push(new mxConnectionConstraint(new mxPoint(sx, 0), false, null, ox, 0));
		constr.push(new mxConnectionConstraint(new mxPoint((sx + cx) * 0.5, 0), false, null, (ox + cdx) * 0.5, 0));
		constr.push(new mxConnectionConstraint(new mxPoint(cx, 0), false, null, cdx, 0));
		constr.push(new mxConnectionConstraint(new mxPoint(1, 0.5), false, null));
		constr.push(new mxConnectionConstraint(new mxPoint(cx, 1), false, null, cdx, 0));
		constr.push(new mxConnectionConstraint(new mxPoint((sx + cx) * 0.5, 1), false, null, (ox + cdx) * 0.5, 0));
		constr.push(new mxConnectionConstraint(new mxPoint(sx, 1), false, null, ox, 0));
		
		return (constr);
	};
	
	ModuleShape.prototype.getConstraints = function(style, w, h)
	{
		var x0 = parseFloat(mxUtils.getValue(style, 'jettyWidth', ModuleShape.prototype.jettyWidth)) / 2;
		var dy = parseFloat(mxUtils.getValue(style, 'jettyHeight', ModuleShape.prototype.jettyHeight));
		var constr = [new mxConnectionConstraint(new mxPoint(0, 0), false, null, x0),
			new mxConnectionConstraint(new mxPoint(0.25, 0), true),
			new mxConnectionConstraint(new mxPoint(0.5, 0), true),
			new mxConnectionConstraint(new mxPoint(0.75, 0), true),
			new mxConnectionConstraint(new mxPoint(1, 0), true),
			new mxConnectionConstraint(new mxPoint(1, 0.25), true),
			new mxConnectionConstraint(new mxPoint(1, 0.5), true),
			new mxConnectionConstraint(new mxPoint(1, 0.75), true),
			new mxConnectionConstraint(new mxPoint(0, 1), false, null, x0),
			new mxConnectionConstraint(new mxPoint(0.25, 1), true),
			new mxConnectionConstraint(new mxPoint(0.5, 1), true),
			new mxConnectionConstraint(new mxPoint(0.75, 1), true),
			new mxConnectionConstraint(new mxPoint(1, 1), true),
			new mxConnectionConstraint(new mxPoint(0, 0), false, null, 0, Math.min(h - 0.5 * dy, 1.5 * dy)),
			new mxConnectionConstraint(new mxPoint(0, 0), false, null, 0, Math.min(h - 0.5 * dy, 3.5 * dy))];
		
		if (h > 5 * dy)
		{
			constr.push(new mxConnectionConstraint(new mxPoint(0, 0.75), false, null, x0));
		}
		
		if (h > 8 * dy)
		{
			constr.push(new mxConnectionConstraint(new mxPoint(0, 0.5), false, null, x0));
		}
		
		if (h > 15 * dy)
		{
			constr.push(new mxConnectionConstraint(new mxPoint(0, 0.25), false, null, x0));
		}
		
		return constr;
	};
	
	mxCylinder.prototype.constraints = [new mxConnectionConstraint(new mxPoint(0.15, 0.05), false),
                                        new mxConnectionConstraint(new mxPoint(0.5, 0), true),
                                        new mxConnectionConstraint(new mxPoint(0.85, 0.05), false),
      	              		 new mxConnectionConstraint(new mxPoint(0, 0.3), true),
      	              		 new mxConnectionConstraint(new mxPoint(0, 0.5), true),
      	              		 new mxConnectionConstraint(new mxPoint(0, 0.7), true),
      	            		 new mxConnectionConstraint(new mxPoint(1, 0.3), true),
      	            		 new mxConnectionConstraint(new mxPoint(1, 0.5), true),
      	            		 new mxConnectionConstraint(new mxPoint(1, 0.7), true),
      	            		 new mxConnectionConstraint(new mxPoint(0.15, 0.95), false),
      	            		 new mxConnectionConstraint(new mxPoint(0.5, 1), true),
      	            		 new mxConnectionConstraint(new mxPoint(0.85, 0.95), false)];
	UmlActorShape.prototype.constraints = [new mxConnectionConstraint(new mxPoint(0.25, 0.1), false),
	                                          new mxConnectionConstraint(new mxPoint(0.5, 0), false),
	                                          new mxConnectionConstraint(new mxPoint(0.75, 0.1), false),
	        	              		 new mxConnectionConstraint(new mxPoint(0, 1/3), false),
	        	              		 new mxConnectionConstraint(new mxPoint(0, 1), false),
	        	            		 new mxConnectionConstraint(new mxPoint(1, 1/3), false),
	        	            		 new mxConnectionConstraint(new mxPoint(1, 1), false),
	        	            		 new mxConnectionConstraint(new mxPoint(0.5, 0.5), false)];
	ComponentShape.prototype.constraints = [new mxConnectionConstraint(new mxPoint(0.25, 0), true),
	                                          new mxConnectionConstraint(new mxPoint(0.5, 0), true),
	                                          new mxConnectionConstraint(new mxPoint(0.75, 0), true),
	        	              		 new mxConnectionConstraint(new mxPoint(0, 0.3), true),
	        	              		 new mxConnectionConstraint(new mxPoint(0, 0.7), true),
	        	            		 new mxConnectionConstraint(new mxPoint(1, 0.25), true),
	        	            		 new mxConnectionConstraint(new mxPoint(1, 0.5), true),
	        	            		 new mxConnectionConstraint(new mxPoint(1, 0.75), true),
	        	            		 new mxConnectionConstraint(new mxPoint(0.25, 1), true),
	        	            		 new mxConnectionConstraint(new mxPoint(0.5, 1), true),
	        	            		 new mxConnectionConstraint(new mxPoint(0.75, 1), true)];
	mxActor.prototype.constraints = [new mxConnectionConstraint(new mxPoint(0.5, 0), true),
   	              		 new mxConnectionConstraint(new mxPoint(0.25, 0.2), false),
   	              		 new mxConnectionConstraint(new mxPoint(0.1, 0.5), false),
   	              		 new mxConnectionConstraint(new mxPoint(0, 0.75), true),
   	            		 new mxConnectionConstraint(new mxPoint(0.75, 0.25), false),
   	            		 new mxConnectionConstraint(new mxPoint(0.9, 0.5), false),
   	            		 new mxConnectionConstraint(new mxPoint(1, 0.75), true),
   	            		 new mxConnectionConstraint(new mxPoint(0.25, 1), true),
   	            		 new mxConnectionConstraint(new mxPoint(0.5, 1), true),
   	            		 new mxConnectionConstraint(new mxPoint(0.75, 1), true)];
	SwitchShape.prototype.constraints = [new mxConnectionConstraint(new mxPoint(0, 0), false),
                                         new mxConnectionConstraint(new mxPoint(0.5, 0.25), false),
                                         new mxConnectionConstraint(new mxPoint(1, 0), false),
			       	              		 new mxConnectionConstraint(new mxPoint(0.25, 0.5), false),
			       	              		 new mxConnectionConstraint(new mxPoint(0.75, 0.5), false),
			       	              		 new mxConnectionConstraint(new mxPoint(0, 1), false),
			       	            		 new mxConnectionConstraint(new mxPoint(0.5, 0.75), false),
			       	            		 new mxConnectionConstraint(new mxPoint(1, 1), false)];
	TapeShape.prototype.constraints = [new mxConnectionConstraint(new mxPoint(0, 0.35), false),
	                                   new mxConnectionConstraint(new mxPoint(0, 0.5), false),
	                                   new mxConnectionConstraint(new mxPoint(0, 0.65), false),
	                                   new mxConnectionConstraint(new mxPoint(1, 0.35), false),
		                                new mxConnectionConstraint(new mxPoint(1, 0.5), false),
		                                new mxConnectionConstraint(new mxPoint(1, 0.65), false),
										new mxConnectionConstraint(new mxPoint(0.25, 1), false),
										new mxConnectionConstraint(new mxPoint(0.75, 0), false)];
	StepShape.prototype.constraints = [new mxConnectionConstraint(new mxPoint(0.25, 0), true),
									new mxConnectionConstraint(new mxPoint(0.5, 0), true),
									new mxConnectionConstraint(new mxPoint(0.75, 0), true),
									new mxConnectionConstraint(new mxPoint(0.25, 1), true),
									new mxConnectionConstraint(new mxPoint(0.5, 1), true),
									new mxConnectionConstraint(new mxPoint(0.75, 1), true),
									new mxConnectionConstraint(new mxPoint(0, 0.25), true),
									new mxConnectionConstraint(new mxPoint(0, 0.5), true),
									new mxConnectionConstraint(new mxPoint(0, 0.75), true),
									new mxConnectionConstraint(new mxPoint(1, 0.25), true),
									new mxConnectionConstraint(new mxPoint(1, 0.5), true),
									new mxConnectionConstraint(new mxPoint(1, 0.75), true)];
	mxLine.prototype.constraints = [new mxConnectionConstraint(new mxPoint(0, 0.5), false),
	                                new mxConnectionConstraint(new mxPoint(0.25, 0.5), false),
	                                new mxConnectionConstraint(new mxPoint(0.75, 0.5), false),
									new mxConnectionConstraint(new mxPoint(1, 0.5), false)];
	LollipopShape.prototype.constraints = [new mxConnectionConstraint(new mxPoint(0.5, 0), false),
										new mxConnectionConstraint(new mxPoint(0.5, 1), false)];
	mxDoubleEllipse.prototype.constraints = mxEllipse.prototype.constraints;
	mxRhombus.prototype.constraints = mxEllipse.prototype.constraints;
	mxTriangle.prototype.constraints = [new mxConnectionConstraint(new mxPoint(0, 0.25), true),
	                                    new mxConnectionConstraint(new mxPoint(0, 0.5), true),
	                                   new mxConnectionConstraint(new mxPoint(0, 0.75), true),
	                                   new mxConnectionConstraint(new mxPoint(0.5, 0), true),
	                                   new mxConnectionConstraint(new mxPoint(0.5, 1), true),
	                                   new mxConnectionConstraint(new mxPoint(1, 0.5), true)];
	mxHexagon.prototype.constraints = [new mxConnectionConstraint(new mxPoint(0.375, 0), true),
	                                    new mxConnectionConstraint(new mxPoint(0.5, 0), true),
	                                   new mxConnectionConstraint(new mxPoint(0.625, 0), true),
	                                   new mxConnectionConstraint(new mxPoint(0, 0.25), true),
	                                   new mxConnectionConstraint(new mxPoint(0, 0.5), true),
	                                   new mxConnectionConstraint(new mxPoint(0, 0.75), true),
	                                   new mxConnectionConstraint(new mxPoint(1, 0.25), true),
	                                   new mxConnectionConstraint(new mxPoint(1, 0.5), true),
	                                   new mxConnectionConstraint(new mxPoint(1, 0.75), true),
	                                   new mxConnectionConstraint(new mxPoint(0.375, 1), true),
	                                    new mxConnectionConstraint(new mxPoint(0.5, 1), true),
	                                   new mxConnectionConstraint(new mxPoint(0.625, 1), true)];
	mxCloud.prototype.constraints = [new mxConnectionConstraint(new mxPoint(0.25, 0.25), false),
	                                 new mxConnectionConstraint(new mxPoint(0.4, 0.1), false),
	                                 new mxConnectionConstraint(new mxPoint(0.16, 0.55), false),
	                                 new mxConnectionConstraint(new mxPoint(0.07, 0.4), false),
	                                 new mxConnectionConstraint(new mxPoint(0.31, 0.8), false),
	                                 new mxConnectionConstraint(new mxPoint(0.13, 0.77), false),
	                                 new mxConnectionConstraint(new mxPoint(0.8, 0.8), false),
	                                 new mxConnectionConstraint(new mxPoint(0.55, 0.95), false),
	                                 new mxConnectionConstraint(new mxPoint(0.875, 0.5), false),
	                                 new mxConnectionConstraint(new mxPoint(0.96, 0.7), false),
	                                 new mxConnectionConstraint(new mxPoint(0.625, 0.2), false),
	                                 new mxConnectionConstraint(new mxPoint(0.88, 0.25), false)];
	ParallelogramShape.prototype.constraints = mxRectangleShape.prototype.constraints;
	TrapezoidShape.prototype.constraints = mxRectangleShape.prototype.constraints;
	DocumentShape.prototype.constraints = [new mxConnectionConstraint(new mxPoint(0.25, 0), true),
	                                          new mxConnectionConstraint(new mxPoint(0.5, 0), true),
	                                          new mxConnectionConstraint(new mxPoint(0.75, 0), true),
	        	              		 new mxConnectionConstraint(new mxPoint(0, 0.25), true),
	        	              		 new mxConnectionConstraint(new mxPoint(0, 0.5), true),
	        	              		 new mxConnectionConstraint(new mxPoint(0, 0.75), true),
	        	            		 new mxConnectionConstraint(new mxPoint(1, 0.25), true),
	        	            		 new mxConnectionConstraint(new mxPoint(1, 0.5), true),
	        	            		 new mxConnectionConstraint(new mxPoint(1, 0.75), true)];
	mxArrow.prototype.constraints = null;

	TeeShape.prototype.getConstraints = function(style, w, h)
	{
		var constr = [];
		var dx = Math.max(0, Math.min(w, parseFloat(mxUtils.getValue(this.style, 'dx', this.dx))));
		var dy = Math.max(0, Math.min(h, parseFloat(mxUtils.getValue(this.style, 'dy', this.dy))));
		
		// Relative points with the fixed bar sizes as offsets, so edges follow a
		// resize
		constr.push(new mxConnectionConstraint(new mxPoint(0, 0), false));
		constr.push(new mxConnectionConstraint(new mxPoint(0.5, 0), false));
		constr.push(new mxConnectionConstraint(new mxPoint(1, 0), false));
		constr.push(new mxConnectionConstraint(new mxPoint(1, 0), false, null, 0, dy * 0.5));
		constr.push(new mxConnectionConstraint(new mxPoint(1, 0), false, null, 0, dy));
		constr.push(new mxConnectionConstraint(new mxPoint(0.75, 0), false, null, dx * 0.25, dy));
		constr.push(new mxConnectionConstraint(new mxPoint(0.5, 0), false, null, dx * 0.5, dy));
		constr.push(new mxConnectionConstraint(new mxPoint(0.5, 0.5), false, null, dx * 0.5, dy * 0.5));
		constr.push(new mxConnectionConstraint(new mxPoint(0.5, 1), false, null, dx * 0.5, 0));
		constr.push(new mxConnectionConstraint(new mxPoint(0.5, 1), false));
		constr.push(new mxConnectionConstraint(new mxPoint(0.5, 1), false, null, -dx * 0.5, 0));
		constr.push(new mxConnectionConstraint(new mxPoint(0.5, 0.5), false, null, -dx * 0.5, dy * 0.5));
		constr.push(new mxConnectionConstraint(new mxPoint(0.5, 0), false, null, -dx * 0.5, dy));
		constr.push(new mxConnectionConstraint(new mxPoint(0.25, 0), false, null, -dx * 0.25, dy));
		constr.push(new mxConnectionConstraint(new mxPoint(0, 0), false, null, 0, dy));
		constr.push(new mxConnectionConstraint(new mxPoint(0, 0), false, null, 0, dy * 0.5));
		
		return (constr);
	};

	CornerShape.prototype.getConstraints = function(style, w, h)
	{
		var constr = [];
		var dx = Math.max(0, Math.min(w, parseFloat(mxUtils.getValue(this.style, 'dx', this.dx))));
		var dy = Math.max(0, Math.min(h, parseFloat(mxUtils.getValue(this.style, 'dy', this.dy))));
		
		constr.push(new mxConnectionConstraint(new mxPoint(0, 0), false));
		constr.push(new mxConnectionConstraint(new mxPoint(0.5, 0), false));
		// Relative points with the fixed bar sizes as offsets, so edges follow a
		// resize
		constr.push(new mxConnectionConstraint(new mxPoint(1, 0), false));
		constr.push(new mxConnectionConstraint(new mxPoint(1, 0), false, null, 0, dy * 0.5));
		constr.push(new mxConnectionConstraint(new mxPoint(1, 0), false, null, 0, dy));
		constr.push(new mxConnectionConstraint(new mxPoint(0.5, 0), false, null, dx * 0.5, dy));
		constr.push(new mxConnectionConstraint(new mxPoint(0, 0), false, null, dx, dy));
		constr.push(new mxConnectionConstraint(new mxPoint(0, 0.5), false, null, dx, dy * 0.5));
		constr.push(new mxConnectionConstraint(new mxPoint(0, 1), false, null, dx, 0));
		constr.push(new mxConnectionConstraint(new mxPoint(0, 1), false, null, dx * 0.5, 0));
		constr.push(new mxConnectionConstraint(new mxPoint(0, 0.5), false));
		constr.push(new mxConnectionConstraint(new mxPoint(0, 1), false));
		
		return (constr);
	};

	CrossbarShape.prototype.constraints = [new mxConnectionConstraint(new mxPoint(0, 0), false),
        new mxConnectionConstraint(new mxPoint(0, 0.5), false),
        new mxConnectionConstraint(new mxPoint(0, 1), false),
        new mxConnectionConstraint(new mxPoint(0.25, 0.5), false),
        new mxConnectionConstraint(new mxPoint(0.5, 0.5), false),
        new mxConnectionConstraint(new mxPoint(0.75, 0.5), false),
        new mxConnectionConstraint(new mxPoint(1, 0), false),
        new mxConnectionConstraint(new mxPoint(1, 0.5), false),
        new mxConnectionConstraint(new mxPoint(1, 1), false)];

	SingleArrowShape.prototype.getConstraints = function(style, w, h)
	{
		var constr = [];
		// Arrow width and size are fractions of the size: relative points, so
		// edges follow a resize
		var fw = Math.max(0, Math.min(1, parseFloat(mxUtils.getValue(this.style, 'arrowWidth', this.arrowWidth))));
		var fs = Math.max(0, Math.min(1, parseFloat(mxUtils.getValue(this.style, 'arrowSize', this.arrowSize))));
		fw = isNaN(fw) ? this.arrowWidth : fw;
		fs = isNaN(fs) ? this.arrowSize : fs;
		var at = (1 - fw) / 2;
		
		constr.push(new mxConnectionConstraint(new mxPoint(0, 0.5), false));
		constr.push(new mxConnectionConstraint(new mxPoint(0, at), false));
		constr.push(new mxConnectionConstraint(new mxPoint((1 - fs) * 0.5, at), false));
		constr.push(new mxConnectionConstraint(new mxPoint(1 - fs, 0), false));
		constr.push(new mxConnectionConstraint(new mxPoint(1, 0.5), false));
		constr.push(new mxConnectionConstraint(new mxPoint(1 - fs, 1), false));
		constr.push(new mxConnectionConstraint(new mxPoint((1 - fs) * 0.5, 1 - at), false));
		constr.push(new mxConnectionConstraint(new mxPoint(0, 1 - at), false));
		
		return (constr);
	};
	
	DoubleArrowShape.prototype.getConstraints = function(style, w, h)
	{
		var constr = [];
		// Arrow width and size are fractions of the size: relative points, so
		// edges follow a resize
		var fw = Math.max(0, Math.min(1, parseFloat(mxUtils.getValue(this.style, 'arrowWidth', SingleArrowShape.prototype.arrowWidth))));
		var fs = Math.max(0, Math.min(1, parseFloat(mxUtils.getValue(this.style, 'arrowSize', SingleArrowShape.prototype.arrowSize))));
		fw = isNaN(fw) ? SingleArrowShape.prototype.arrowWidth : fw;
		fs = isNaN(fs) ? SingleArrowShape.prototype.arrowSize : fs;
		var at = (1 - fw) / 2;
		
		constr.push(new mxConnectionConstraint(new mxPoint(0, 0.5), false));
		constr.push(new mxConnectionConstraint(new mxPoint(fs, 0), false));
		constr.push(new mxConnectionConstraint(new mxPoint(0.5, at), false));
		constr.push(new mxConnectionConstraint(new mxPoint(1 - fs, 0), false));
		constr.push(new mxConnectionConstraint(new mxPoint(1, 0.5), false));
		constr.push(new mxConnectionConstraint(new mxPoint(1 - fs, 1), false));
		constr.push(new mxConnectionConstraint(new mxPoint(0.5, 1 - at), false));
		constr.push(new mxConnectionConstraint(new mxPoint(fs, 1), false));
		
		return (constr);
	};
	
	CrossShape.prototype.getConstraints = function(style, w, h)
	{
		var constr = [];
		var m = Math.min(h, w);
		var size = Math.max(0, Math.min(m, m * parseFloat(mxUtils.getValue(this.style, 'size', this.size))));
		// The arms are centred and as thick as a fraction of the smaller side:
		// anchored to the middle lines with offsets from the thickness, so edges
		// follow a resize that keeps the smaller side (eg. longer arms)
		var s = size * 0.5;
		
		constr.push(new mxConnectionConstraint(new mxPoint(0.5, 0.25), false, null, -s, -s * 0.5));
		constr.push(new mxConnectionConstraint(new mxPoint(0.5, 0), false, null, -s, 0));
		constr.push(new mxConnectionConstraint(new mxPoint(0.5, 0), false));
		constr.push(new mxConnectionConstraint(new mxPoint(0.5, 0), false, null, s, 0));
		constr.push(new mxConnectionConstraint(new mxPoint(0.5, 0.25), false, null, s, -s * 0.5));
		constr.push(new mxConnectionConstraint(new mxPoint(0.5, 0.5), false, null, s, -s));
		constr.push(new mxConnectionConstraint(new mxPoint(0.5, 0.75), false, null, -s, s * 0.5));
		constr.push(new mxConnectionConstraint(new mxPoint(0.5, 1), false, null, -s, 0));
		constr.push(new mxConnectionConstraint(new mxPoint(0.5, 1), false));
		constr.push(new mxConnectionConstraint(new mxPoint(0.5, 1), false, null, s, 0));
		constr.push(new mxConnectionConstraint(new mxPoint(0.5, 0.75), false, null, s, s * 0.5));
		constr.push(new mxConnectionConstraint(new mxPoint(0.5, 0.5), false, null, s, s));
		constr.push(new mxConnectionConstraint(new mxPoint(0.75, 0.5), false, null, s * 0.5, -s));
		constr.push(new mxConnectionConstraint(new mxPoint(1, 0.5), false, null, 0, -s));
		constr.push(new mxConnectionConstraint(new mxPoint(1, 0.5), false));
		constr.push(new mxConnectionConstraint(new mxPoint(1, 0.5), false, null, 0, s));
		constr.push(new mxConnectionConstraint(new mxPoint(0.75, 0.5), false, null, s * 0.5, s));
		constr.push(new mxConnectionConstraint(new mxPoint(0.5, 0.5), false, null, -s, s));
		constr.push(new mxConnectionConstraint(new mxPoint(0.25, 0.5), false, null, -s * 0.5, -s));
		constr.push(new mxConnectionConstraint(new mxPoint(0, 0.5), false, null, 0, -s));
		constr.push(new mxConnectionConstraint(new mxPoint(0, 0.5), false));
		constr.push(new mxConnectionConstraint(new mxPoint(0, 0.5), false, null, 0, s));
		constr.push(new mxConnectionConstraint(new mxPoint(0.25, 0.5), false, null, -s * 0.5, s));
		constr.push(new mxConnectionConstraint(new mxPoint(0.5, 0.5), false, null, -s, -s));

		return (constr);
	};
	
	UmlLifeline.prototype.constraints = null;
	OrShape.prototype.constraints = [new mxConnectionConstraint(new mxPoint(0, 0.25), false),
	  	                             new mxConnectionConstraint(new mxPoint(0, 0.5), false),
	  	                             new mxConnectionConstraint(new mxPoint(0, 0.75), false),
	  	                             new mxConnectionConstraint(new mxPoint(1, 0.5), false),
	  	                             new mxConnectionConstraint(new mxPoint(0.7, 0.1), false),
	  	                             new mxConnectionConstraint(new mxPoint(0.7, 0.9), false)];
	XorShape.prototype.constraints = [new mxConnectionConstraint(new mxPoint(0.175, 0.25), false),
	  	                             new mxConnectionConstraint(new mxPoint(0.25, 0.5), false),
	  	                             new mxConnectionConstraint(new mxPoint(0.175, 0.75), false),
	  	                             new mxConnectionConstraint(new mxPoint(1, 0.5), false),
	  	                             new mxConnectionConstraint(new mxPoint(0.7, 0.1), false),
	  	                             new mxConnectionConstraint(new mxPoint(0.7, 0.9), false)];
	RequiredInterfaceShape.prototype.constraints = [new mxConnectionConstraint(new mxPoint(0, 0.5), false),
          new mxConnectionConstraint(new mxPoint(1, 0.5), false)];
	ProvidedRequiredInterfaceShape.prototype.constraints = [new mxConnectionConstraint(new mxPoint(0, 0.5), false),
        new mxConnectionConstraint(new mxPoint(1, 0.5), false)];
})();
