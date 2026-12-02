/**
 * Copyright (c) 2006-2015, JGraph Holdings Ltd
 * Copyright (c) 2006-2015, draw.io AG
 */
/**
 * Class: mxImageExport
 * 
 * Creates a new image export instance to be used with an export canvas. Here
 * is an example that uses this class to create an image via a backend using
 * <mxXmlExportCanvas>.
 * 
 * (code)
 * var xmlDoc = mxUtils.createXmlDocument();
 * var root = xmlDoc.createElement('output');
 * xmlDoc.appendChild(root);
 * 
 * var xmlCanvas = new mxXmlCanvas2D(root);
 * var imgExport = new mxImageExport();
 * imgExport.drawState(graph.getView().getState(graph.model.root), xmlCanvas);
 * 
 * var bounds = graph.getGraphBounds();
 * var w = Math.ceil(bounds.x + bounds.width);
 * var h = Math.ceil(bounds.y + bounds.height);
 * 
 * var xml = mxUtils.getXml(root);
 * new mxXmlRequest('export', 'format=png&w=' + w +
 * 		'&h=' + h + '&bg=#F9F7ED&xml=' + encodeURIComponent(xml))
 * 		.simulate(document, '_blank');
 * (end)
 * 
 * Constructor: mxImageExport
 * 
 * Constructs a new image export.
 */
function mxImageExport() { };

/**
 * Variable: includeOverlays
 * 
 * Specifies if overlays should be included in the export. Default is false.
 */
mxImageExport.prototype.includeOverlays = false;

/**
 * Variable: rasterScale
 *
 * Scale at which the output is drawn on a canvas, such as an SVG at scale 1
 * that is enlarged to the scale of a PNG export. The crisp offset of strokes
 * (see <getSvgShapeOffset>) is taken at this scale, so that it is at most
 * half a pixel in the final image. Default is 1.
 */
mxImageExport.prototype.rasterScale = 1;

/**
 * Function: drawState
 * 
 * Draws the given state and all its descendants to the given canvas.
 */
mxImageExport.prototype.drawState = function(state, canvas)
{
	if (state != null)
	{
		this.visitStatesRecursive(state, canvas, mxUtils.bind(this, function()
		{
			this.drawCellState.apply(this, arguments);
		}));
				
		// Paints the overlays
		if (this.includeOverlays)
		{
			this.visitStatesRecursive(state, canvas, mxUtils.bind(this, function()
			{
				this.drawOverlays.apply(this, arguments);
			}));
		}
	}
};

/**
 * Function: visitStatesRecursive
 * 
 * Visits the given state and all its descendants to the given canvas recursively.
 */
mxImageExport.prototype.visitStatesRecursive = function(state, canvas, visitor)
{
	if (state != null)
	{
		visitor(state, canvas);
		
		var graph = state.view.graph;
		var childCount = graph.model.getChildCount(state.cell);
		
		for (var i = 0; i < childCount; i++)
		{
			var childState = graph.view.getState(graph.model.getChildAt(state.cell, i));
			this.visitStatesRecursive(childState, canvas, visitor);
		}
	}
};

/**
 * Function: getTitleForCellState
 * 
 * Returns the title for the given cell state and canvas. This returns null.
 */
mxImageExport.prototype.getTitleForCellState = function(state, canvas)
{
	return null;
};

/**
 * Function: getLinkForCellState
 * 
 * Returns the link for the given cell state and canvas. This returns null.
 */
mxImageExport.prototype.getLinkForCellState = function(state, canvas)
{
	return null;
};

/**
 * Function: getLinkTargetForCellState
 * 
 * Returns the link target for the given cell state and canvas. This returns null.
 */
mxImageExport.prototype.getLinkTargetForCellState = function(state, canvas)
{
	return null;
};

/**
 * Function: drawCellState
 * 
 * Draws the given state to the given canvas.
 */
mxImageExport.prototype.drawCellState = function(state, canvas)
{
	// Experimental feature
	var link = this.getLinkForCellState(state, canvas);
	
	if (link != null)
	{
		canvas.setLink(link, this.getLinkTargetForCellState(state, canvas));
	}

	// Experimental feature
	var title = this.getTitleForCellState(state, canvas);
	var root = (title != null) ? canvas.root : null;
	var last = (root != null) ? root.lastChild : null;

	// Paints the shape and text
	this.drawShape(state, canvas);
	this.drawText(state, canvas);

	if (root != null)
	{
		this.addTitle(state, canvas, title, root, (last != null) ?
			last.nextSibling : root.firstChild, link != null);
	}

	if (link != null)
	{
		canvas.setLink(null);
	}
};

/**
 * Function: addTitle
 * 
 * Adds the given title to the elements that were drawn for the given state,
 * which are the children of root from first. The title is added once as the
 * first child of root if root is the link of the cell, or else of a new group
 * that contains the elements, and not to each element (see
 * <mxSvgCanvas2D.setTitle>), so that the size of the output does not grow
 * with the number of elements times the length of the title. No title is
 * added if no element was painted.
 */
mxImageExport.prototype.addTitle = function(state, canvas, title, root, first, link)
{
	if (this.isPainted(first))
	{
		var node = root;

		if (!link)
		{
			node = canvas.createElement('g');
			root.insertBefore(node, first);

			while (node.nextSibling != null)
			{
				node.appendChild(node.nextSibling);
			}
		}

		var temp = canvas.createElement('title');
		mxUtils.write(temp, title);
		node.insertBefore(temp, node.firstChild);
	}
};

/**
 * Function: isPainted
 * 
 * Returns true if the given node or one of its next siblings is an element
 * other than a group or a group with such an element, ie. if an element was
 * painted and not only the empty group of a shape.
 */
mxImageExport.prototype.isPainted = function(node)
{
	while (node != null)
	{
		if (node.nodeType == mxConstants.NODETYPE_ELEMENT &&
			(node.nodeName != 'g' || this.isPainted(node.firstChild)))
		{
			return true;
		}

		node = node.nextSibling;
	}

	return false;
};

/**
 * Function: drawShape
 * 
 * Draws the shape of the given state.
 */
mxImageExport.prototype.drawShape = function(state, canvas)
{
	if (state.shape instanceof mxShape)
	{
		this.doDrawShape(state.shape, canvas);
	}
};

/**
 * Function: drawText
 * 
 * Draws the text of the given state.
 */
mxImageExport.prototype.drawText = function(state, canvas)
{
	this.doDrawShape(state.text, canvas);
};

/**
 * Function: doDrawShape
 * 
 * Draws the given shape on the given canvas.
 */
 mxImageExport.prototype.doDrawShape = function(shape, canvas)
 {
	 if (shape != null && shape.checkBounds())
	 {
		var root = canvas.root;
		var node = shape.node;
		
		canvas.root = shape.createSvg();
		root.appendChild(canvas.root);
		shape.node = canvas.root;
		canvas.save();

		var off = this.getSvgShapeOffset(shape, canvas);

		if (off != 0)
		{
			shape.node.setAttribute('transform', 'translate(' + off + ',' + off + ')');
		}
		else
		{
			shape.node.removeAttribute('transform');
		}

		shape.beforePaint(canvas);
		shape.paint(canvas);
		shape.afterPaint(canvas);
		
		canvas.restore();
		shape.node = node;
		canvas.root = root;
	 }
 };

/**
 * Function: getSvgShapeOffset
 *
 * Returns the crisp rendering offset for the given shape in the export.
 * The exported graph is cropped to bounds that grow by the raw strokewidth
 * (see mxShape.augmentBoundingBox), so the offset is only applied where a
 * stroke grew those bounds, with the parity taken from the stroke width at
 * the scale of the output rather than the screen. Otherwise the content
 * shifts against the crop, adding padding on one side of the exported
 * image and clipping content on the other. Strokes thinner than a pixel
 * at the output scale take the offset of a one pixel stroke, as on screen
 * (see mxShape.getSvgScreenOffset), so that they stay aligned with the
 * shapes around them. Shape-specific overrides of the screen offset (eg.
 * mxText, mxImageShape) are used unchanged. If the output is enlarged on a
 * canvas, the parity and the offset are taken at <rasterScale>, so the offset
 * is half a pixel of the final image and not half a unit of the output
 * [jgraph/drawio-desktop#2614].
 */
mxImageExport.prototype.getSvgShapeOffset = function(shape, canvas)
{
	if (shape.getSvgScreenOffset != mxShape.prototype.getSvgScreenOffset)
	{
		return shape.getSvgScreenOffset();
	}

	var sw = (shape.stencil != null && shape.stencil.strokewidth != 'inherit') ?
		Number(shape.stencil.strokewidth) : shape.strokewidth;
	var rs = (this.rasterScale > 0) ? this.rasterScale : 1;
	var scale = shape.scale * ((canvas.state != null) ? canvas.state.scale : 1) * rs;

	return (shape.stroke != null && sw > 0 && mxUtils.mod(Math.max(1,
		Math.round(sw * scale)), 2) == 1) ? 0.5 / rs : 0;
};

/**
 * Function: drawOverlays
 * 
 * Draws the overlays for the given state. This is called if <includeOverlays>
 * is true.
 */
mxImageExport.prototype.drawOverlays = function(state, canvas)
{
	if (state.overlays != null)
	{
		state.overlays.visit(function(id, shape)
		{
			if (shape instanceof mxShape)
			{
				shape.paint(canvas);
			}
		});
	}
};

