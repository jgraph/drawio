/**
 * Copyright (c) 2006-2012, JGraph Holdings Ltd
 */
Format = function(editorUi, container)
{
	this.editorUi = editorUi;
	this.container = container;
	this.collapsedSections = editorUi.getCollapsedSections();
};

/**
 * Icons for markers (24x16).
 */
Format.noMarkerImage = Graph.createSvgImage(20, 22, '<path transform="translate(4,2)" stroke-width="2.5" d="M 0 8 L 24 8" stroke="black" fill="black"/>', 32, 20);
Format.classicFilledMarkerImage = Graph.createSvgImage(20, 22, '<path transform="translate(4,2)" stroke-width="2.5" d="M 0 8 L 10 2 L 5 8 L 10 14 Z M 0 8 L 24 8" stroke="black" fill="black"/>', 32, 20);
Format.classicThinFilledMarkerImage = Graph.createSvgImage(20, 22, '<path transform="translate(4,2)" stroke-width="2.5" d="M 0 8 L 8 4 L 3 8 L 8 12 Z M 0 8 L 24 8" stroke="black" fill="black"/>', 32, 20);
Format.openFilledMarkerImage = Graph.createSvgImage(20, 22, '<path transform="translate(4,2)" stroke-width="2.5" d="M 8 0 L 0 8 L 8 16 M 0 8 L 24 8" stroke="black" fill="transparent"/>', 32, 20);
Format.openThinFilledMarkerImage = Graph.createSvgImage(20, 22, '<path transform="translate(4,2)" stroke-width="2.5" d="M 8 4 L 0 8 L 8 12 M 0 8 L 24 8" stroke="black" fill="transparent"/>', 32, 20);
Format.openAsyncFilledMarkerImage = Graph.createSvgImage(20, 22, '<path transform="translate(4,2)" stroke-width="2.5" d="M 8 4 L 0 8 L 24 8" stroke="black" fill="transparent"/>', 32, 20);
Format.blockFilledMarkerImage = Graph.createSvgImage(20, 22, '<path transform="translate(4,2)" stroke-width="2.5" d="M 0 8 L 8 2 L 8 14 Z M 0 8 L 24 8" stroke="black" fill="black"/>', 32, 20);
Format.blockThinFilledMarkerImage = Graph.createSvgImage(20, 22, '<path transform="translate(4,2)" stroke-width="2.5" d="M 0 8 L 8 4 L 8 12 Z M 0 8 L 24 8" stroke="black" fill="black"/>', 32, 20);
Format.asyncFilledMarkerImage = Graph.createSvgImage(20, 22, '<path transform="translate(4,2)" stroke-width="2.5" d="M 6 8 L 6 4 L 0 8 L 24 8" stroke="black" fill="black"/>', 32, 20);
Format.ovalFilledMarkerImage = Graph.createSvgImage(20, 22, '<path transform="translate(4,2)" stroke-width="2.5" d="M 0 8 A 5 5 0 0 1 5 3 A 5 5 0 0 1 11 8 A 5 5 0 0 1 5 13 A 5 5 0 0 1 0 8 Z M 10 8 L 24 8" stroke="black" fill="black"/>', 32, 20);
Format.diamondFilledMarkerImage = Graph.createSvgImage(20, 22, '<path transform="translate(4,2)" stroke-width="2.5" d="M 0 8 L 6 2 L 12 8 L 6 14 Z M 0 8 L 24 8" stroke="black" fill="black"/>', 32, 20);
Format.diamondThinFilledMarkerImage = Graph.createSvgImage(20, 22, '<path transform="translate(4,2)" stroke-width="2.5" d="M 0 8 L 8 3 L 16 8 L 8 13 Z M 0 8 L 24 8" stroke="black" fill="black"/>', 32, 20);
Format.classicMarkerImage = Graph.createSvgImage(20, 22, '<path transform="translate(4,2)" stroke-width="2.5" d="M 0 8 L 10 2 L 5 8 L 10 14 Z M 5 8 L 24 8" stroke="black" fill="transparent"/>', 32, 20);
Format.classicThinMarkerImage = Graph.createSvgImage(20, 22, '<path transform="translate(4,2)" stroke-width="2.5" d="M 0 8 L 8 4 L 5 8 L 8 12 Z M 5 8 L 24 8" stroke="black" fill="transparent"/>', 32, 20);
Format.blockMarkerImage = Graph.createSvgImage(20, 22, '<path transform="translate(4,2)" stroke-width="2.5" d="M 0 8 L 8 2 L 8 14 Z M 8 8 L 24 8" stroke="black" fill="transparent"/>', 32, 20);
Format.blockThinMarkerImage = Graph.createSvgImage(20, 22, '<path transform="translate(4,2)" stroke-width="2.5" d="M 0 8 L 8 4 L 8 12 Z M 8 8 L 24 8" stroke="black" fill="transparent"/>', 32, 20);
Format.asyncMarkerImage = Graph.createSvgImage(20, 22, '<path transform="translate(4,2)" stroke-width="2.5" d="M 6 8 L 6 4 L 0 8 L 24 8" stroke="black" fill="transparent"/>', 32, 20);
Format.ovalMarkerImage = Graph.createSvgImage(20, 22, '<path transform="translate(4,2)" stroke-width="2.5" d="M 0 8 A 5 5 0 0 1 5 3 A 5 5 0 0 1 11 8 A 5 5 0 0 1 5 13 A 5 5 0 0 1 0 8 Z M 10 8 L 24 8" stroke="black" fill="transparent"/>', 32, 20);
Format.diamondMarkerImage = Graph.createSvgImage(20, 22, '<path transform="translate(4,2)" stroke-width="2.5" d="M 0 8 L 6 2 L 12 8 L 6 14 Z M 12 8 L 24 8" stroke="black" fill="transparent"/>', 32, 20);
Format.diamondThinMarkerImage = Graph.createSvgImage(20, 22, '<path transform="translate(4,2)" stroke-width="2.5" d="M 0 8 L 8 3 L 16 8 L 8 13 Z M 16 8 L 24 8" stroke="black" fill="transparent"/>', 32, 20);
Format.boxMarkerImage = Graph.createSvgImage(20, 22, '<path transform="translate(4,2)" stroke-width="2.5" d="M 0 3 L 10 3 L 10 13 L 0 13 Z M 10 8 L 24 8" stroke="black" fill="transparent"/>', 32, 20);
Format.halfCircleMarkerImage = Graph.createSvgImage(20, 22, '<path transform="translate(4,2)" stroke-width="2.5" d="M 0 3 A 5 5 0 0 1 5 8 A 5 5 0 0 1 0 13 M 5 8 L 24 8" stroke="black" fill="transparent"/>', 32, 20);
Format.dashMarkerImage = Graph.createSvgImage(20, 22, '<path transform="translate(4,2)" stroke-width="2.5" d="M 0 2 L 12 14 M 0 8 L 24 8" stroke="black" fill="transparent"/>', 32, 20);
Format.crossMarkerImage = Graph.createSvgImage(20, 22, '<path transform="translate(4,2)" stroke-width="2.5" d="M 0 2 L 12 14 M 12 2 L 0 14 M 0 8 L 24 8" stroke="black" fill="transparent"/>', 32, 20);
Format.circlePlusMarkerImage = Graph.createSvgImage(20, 22, '<path transform="translate(4,2)" stroke-width="2.5" d="M 0 8 A 6 6 0 0 1 6 2 A 6 6 0 0 1 12 8 A 6 6 0 0 1 6 14 A 6 6 0 0 1 0 8 Z M 6 2 L 6 14 M 0 8 L 24 8" stroke="black" fill="transparent"/>', 32, 20);
Format.circleMarkerImage = Graph.createSvgImage(20, 22, '<path transform="translate(4,2)" stroke-width="2.5" d="M 0 8 A 6 6 0 0 1 6 2 A 6 6 0 0 1 12 8 A 6 6 0 0 1 6 14 A 6 6 0 0 1 0 8 Z M 12 8 L 24 8" stroke="black" fill="transparent"/>', 32, 20);
Format.ERmandOneMarkerImage = Graph.createSvgImage(20, 22, '<path transform="translate(4,2)" stroke-width="2.5" d="M 6 2 L 6 14 M 9 2 L 9 14 M 0 8 L 24 8" stroke="black" fill="transparent"/>', 32, 20);
Format.ERmanyMarkerImage = Graph.createSvgImage(20, 22, '<path transform="translate(4,2)" stroke-width="2.5" d="M 0 2 L 12 8 L 0 14 M 0 8 L 24 8" stroke="black" fill="transparent"/>', 32, 20);
Format.ERoneToManyMarkerImage = Graph.createSvgImage(20, 22, '<path transform="translate(4,2)" stroke-width="2.5" d="M 0 2 L 12 8 L 0 14 M 15 2 L 15 14 M 0 8 L 24 8" stroke="black" fill="transparent"/>', 32, 20);
Format.ERzeroToOneMarkerImage = Graph.createSvgImage(20, 22, '<path transform="translate(4,2)" stroke-width="2.5" d="M 8 8 A 5 5 0 0 1 13 3 A 5 5 0 0 1 18 8 A 5 5 0 0 1 13 13 A 5 5 0 0 1 8 8 Z M 0 8 L 8 8 M 18 8 L 24 8 M 4 3 L 4 13" stroke="black" fill="transparent"/>', 32, 20);
Format.ERzeroToManyMarkerImage = Graph.createSvgImage(20, 22, '<path transform="translate(4,2)" stroke-width="2.5" d="M 8 8 A 5 5 0 0 1 13 3 A 5 5 0 0 1 18 8 A 5 5 0 0 1 13 13 A 5 5 0 0 1 8 8 Z M 0 8 L 8 8 M 18 8 L 24 8 M 0 3 L 8 8 L 0 13" stroke="black" fill="transparent"/>', 32, 20);
Format.EROneMarkerImage = Graph.createSvgImage(20, 22, '<path transform="translate(4,2)" stroke-width="2.5" d="M 5 2 L 5 14 M 0 8 L 24 8" stroke="black" fill="transparent"/>', 32, 20);
Format.baseDashMarkerImage = Graph.createSvgImage(20, 22, '<path transform="translate(4,2)" stroke-width="2.5" d="M 0 2 L 0 14 M 0 8 L 24 8" stroke="black" fill="transparent"/>', 32, 20);
Format.doubleBlockMarkerImage = Graph.createSvgImage(20, 22, '<path transform="translate(4,2)" stroke-width="2.5" d="M 0 8 L 8 2 L 8 14 Z M 8 8 L 16 2 L 16 14 Z M 16 8 L 24 8" stroke="black" fill="transparent"/>', 32, 20);
Format.doubleBlockFilledMarkerImage = Graph.createSvgImage(20, 22, '<path transform="translate(4,2)" stroke-width="2.5" d="M 0 8 L 8 2 L 8 14 Z M 8 8 L 16 2 L 16 14 Z M 16 8 L 24 8" stroke="black" fill="black"/>', 32, 20);
Format.connectionImage = Graph.createSvgImage(20, 22, '<path transform="translate(4,3)" stroke-width="2.5" d="M 0 8 L 26 8 L 26 4 L 32 8 L 26 12 L 26 8 Z" stroke="black" fill="black"/>', 42, 20);
Format.linkEdgeImage = Graph.createSvgImage(20, 22, '<path transform="translate(4,3)" stroke-width="2.5" d="M 0 6 L 32 6 M 0 10 L 32 10" stroke="black" fill="black"/>', 42, 20);
Format.pipeEdgeImage = Graph.createSvgImage(20, 22, '<path transform="translate(4,0)" stroke-width="10.5" d="M 0 10 L 34 10" stroke="black" fill="black"/>' +
	'<path transform="translate(4,0)" stroke-width="4.5" d="M 0 10 L 34 10" stroke="lightblue" fill="black"/>', 42, 20);
Format.filledEdgeImage = Graph.createSvgImage(20, 22, '<path transform="translate(4,0)" stroke-width="8.5" d="M 0 10 L 34 10" stroke="black" fill="black"/>' +
	'<path transform="translate(4,0)" stroke-width="4.5" d="M 0 10 L 34 10" stroke="white" fill="black"/>', 42, 20);
Format.wireEdgeImage = Graph.createSvgImage(20, 22, '<path transform="translate(4,0)" stroke-dasharray="8 8" stroke-width="3.5" d="M 0 10 L 34 10" stroke="red" fill="black"/>' +
	'<path transform="translate(4,0)" stroke-dashoffset="8" stroke-dasharray="8 8" stroke-width="3.5" d="M 0 10 L 34 10" stroke="green" fill="black"/>', 42, 20);
Format.arrowImage = Graph.createSvgImage(20, 22, '<path transform="translate(4,3)" stroke-width="2.5" d="M 0 6 L 24 6 L 24 2 L 32 8 L 24 14 L 24 10 L 0 10 Z" stroke="black" fill="none"/>', 42, 20);
Format.taperedArrowImage = Graph.createSvgImage(20, 22, '<path transform="translate(4,3)" stroke-width="2" stroke-linejoin="round" d="M 0 3 L 23 7 L 23 3 L 32 8 L 23 13 L 23 9 L 0 13 Z" stroke="black" fill="none"/>', 42, 20);
Format.simpleArrowImage = Graph.createSvgImage(20, 22, '<path transform="translate(4,3)" stroke-width="2.5" d="M 0 6 L 4 6 L 4 10 L 0 10 Z M 7 6 L 18 6 L 18 2 L 25 8 L 18 14 L 18 10 L 7 10 Z M 28 6 L 28 6 L 32 6 L 32 10 L 28 10 Z" stroke="black" fill="none"/>', 42, 20);
Format.straightImage = Graph.createSvgImage(16, 18, '<path transform="translate(3,4)" stroke-width="2.5" d="M 0 26 L 4 26 L 4 30 L 0 30 Z M 4 26 L 26 4 M 26 0 L 30 0 L 30 4 L 26 4 Z" stroke="black" fill="none"/>', 36, 36);
Format.orthogonalImage = Graph.createSvgImage(16, 18, '<path transform="translate(3,4)" stroke-width="2.5" d="M 0 26 L 4 26 L 4 30 L 0 30 Z M 2 26 L 2 14 L 28 14 L 28 4 M 26 0 L 30 0 L 30 4 L 26 4 Z" stroke="black" fill="none"/>', 36, 36);
Format.horizontalElbowImage = Graph.createSvgImage(16, 18, '<path transform="translate(3,4)" stroke-width="2.5" d="M 13 0 L 17 0 L 17 4 L 13 4 Z M 15 4 L 15 26 M 13 26 L 17 26 L 17 30 L 13 30 Z M 12 15 L 6 15 M 4 15 L 6 13 L 6 17 Z M 18 15 L 24 15 M 26 15 L 24 13 L 24 17 Z" stroke="black" fill="none"/>', 36, 36);
Format.verticalElbowImage = Graph.createSvgImage(16, 18, '<path transform="translate(3,4)" stroke-width="2.5" d="M 0 13 L 4 13 L 4 17 L 0 17 Z M 4 15 L 26 15 M 26 13 L 30 13 L 30 17 L 26 17 Z M 15 12 L 15 6 M 15 4 L 17 6 L 13 6 Z M 15 18 L 15 24 M 15 26 L 17 24 L 13 24 Z" stroke="black" fill="none"/>', 36, 36);
Format.horizontalIsometricImage = Graph.createSvgImage(16, 18, '<path transform="translate(3,4)" stroke-width="2.5" d="M 0 26 L 4 26 L 4 30 L 0 30 Z M 4 26 L 19 17 L 10 12 L 26 4 M 26 0 L 30 0 L 30 4 L 26 4 Z" stroke="black" fill="none"/>', 36, 36);
Format.verticalIsometricImage = Graph.createSvgImage(16, 18, '<path transform="translate(32,4)scale(-1,1)" stroke-width="2.5" d="M 0 26 L 4 26 L 4 30 L 0 30 Z M 4 26 L 19 17 L 10 12 L 26 4 M 26 0 L 30 0 L 30 4 L 26 4 Z" stroke="black" fill="none"/>', 36, 36);
Format.curvedImage = Graph.createSvgImage(16, 18, '<path transform="translate(3,4)" stroke-width="2.5" d="M 0 26 L 4 26 L 4 30 L 0 30 Z M 2 26 Q 2 14 14 14 Q 28 14 28 4 M 26 0 L 30 0 L 30 4 L 26 4 Z" stroke="black" fill="none"/>', 36, 36);
Format.entityImage = Graph.createSvgImage(16, 18, '<path transform="translate(3,4)" stroke-width="2.5" d="M 0 26 L 4 26 L 4 30 L 0 30 Z M 4 28 L 10 28 L 20 2 L 26 2 M 26 0 L 30 0 L 30 4 L 26 4 Z" stroke="black" fill="none"/>', 36, 36);
// UML sequence message: a horizontal message between two lifelines.
Format.sequenceImage = Graph.createSvgImage(16, 18, '<path transform="translate(3,4)" stroke-width="2.5" d="M 0 0 L 8 0 L 8 5 L 0 5 Z M 22 0 L 30 0 L 30 5 L 22 5 Z M 4 5 L 4 30 M 26 5 L 26 30 M 4 17 L 25 17 M 21 13 L 25 17 L 21 21" stroke="black" fill="none"/>', 36, 36);
// libavoid obstacle-avoiding routing: an orthogonal connector that detours
// around an outlined obstacle box (source bottom-left, target top-right).
Format.libavoidImage = Graph.createSvgImage(16, 18, '<path transform="translate(3,4)" stroke-width="2.5" d="M 0 26 L 4 26 L 4 30 L 0 30 Z M 2 26 L 8 26 L 8 7 L 28 7 L 28 4 M 26 0 L 30 0 L 30 4 L 26 4 Z M 12 11 L 20 11 L 20 19 L 12 19 Z" stroke="black" fill="none"/>', 36, 36);
Format.sharpBendImage = Graph.createSvgImage(16, 18, '<path transform="translate(3,4)" stroke-width="2.5" d="M 6 2 L 6 22 L 26 22" stroke="black" fill="none"/>', 36, 36);
Format.roundedBendImage = Graph.createSvgImage(16, 18, '<path transform="translate(3,4)" stroke-width="2.5" d="M 6 2 L 6 12 Q 6 22 16 22 L 26 22" stroke="black" fill="none"/>', 36, 36);
Format.curvedBendImage = Graph.createSvgImage(16, 18, '<path transform="translate(3,4)" stroke-width="2.5" d="M 6 2 Q 6 22 26 22" stroke="black" fill="none"/>', 36, 36);

/**
 * Adds a style change item to the given menu.
 */
Format.processMenuIcon = function(elt, transform)
{
	var imgs = elt.getElementsByTagName('img');

	if (imgs.length > 0)
	{
		imgs[0].className = 'geAdaptiveAsset geStyleMenuItem';

		if (transform != null)
		{
			mxUtils.setPrefixedStyle(imgs[0].style, 'transform', transform);
		}
	}

	return elt;
};

/**
 * Adds the items for the line start (start is true) or line end markers of an
 * edge with the given style to the given menu. The items change the markers
 * of the selected edges.
 */
Format.addLineMarkerItems = function(ui, menu, style, start)
{
	var shape = style.shape;

	if (shape == 'connector' || shape == 'flexArrow' || shape == 'filledEdge' ||
		shape == 'wire' || shape == 'pipe' || shape == 'mxgraph.basic.arc' ||
		shape == 'taperedArrow')
	{
		var prefix = (start) ? 'start' : 'end';
		var other = (start) ? 'end' : 'start';
		var key = (start) ? mxConstants.STYLE_STARTARROW : mxConstants.STYLE_ENDARROW;
		var otherKey = (start) ? mxConstants.STYLE_ENDARROW : mxConstants.STYLE_STARTARROW;
		var transform = (start) ? null : 'scaleX(-1)';

		// Copies other marker
		var otherMarker = mxUtils.getValue(style, otherKey, mxConstants.NONE);
		var otherFill = mxUtils.getValue(style, other + 'Fill', '1');

		if (otherMarker != mxConstants.NONE &&
			(mxUtils.getValue(style, key, mxConstants.NONE) != otherMarker ||
			mxUtils.getValue(style, prefix + 'Size', '1') != mxUtils.getValue(style, other + 'Size', '1') ||
			mxUtils.getValue(style, prefix + 'Fill', '1') != otherFill))
		{
			Format.processMenuIcon(ui.menus.edgeStyleChange(menu, '',
				[key, prefix + 'Fill', prefix + 'Size'],
				[otherMarker, otherFill, mxUtils.getValue(style, other + 'Size')], null, null, false,
					ui.getImageForMarker(otherMarker, otherFill, shape, shape)),
						transform).setAttribute('title', mxResources.get('copy'));
		}
		
		Format.processMenuIcon(ui.menus.edgeStyleChange(menu, '', [key, prefix + 'Fill'],
			[mxConstants.NONE, 0], null, null, false, Format.noMarkerImage.src)).setAttribute('title', mxResources.get('none'));
		
		if (shape == 'connector' || shape == 'filledEdge' ||
			shape == 'wire' || shape == 'pipe' ||
			shape == 'mxgraph.basic.arc' || shape == 'taperedArrow')
		{
			var markers = [[mxConstants.ARROW_CLASSIC, 1, Format.classicFilledMarkerImage],
				[mxConstants.ARROW_CLASSIC_THIN, 1, Format.classicThinFilledMarkerImage],
				[mxConstants.ARROW_OPEN, 0, Format.openFilledMarkerImage],
				[mxConstants.ARROW_OPEN_THIN, 0, Format.openThinFilledMarkerImage],
				['openAsync', 0, Format.openAsyncFilledMarkerImage],
				[mxConstants.ARROW_BLOCK, 1, Format.blockFilledMarkerImage],
				[mxConstants.ARROW_BLOCK_THIN, 1, Format.blockThinFilledMarkerImage],
				['async', 1, Format.asyncFilledMarkerImage],
				[mxConstants.ARROW_OVAL, 1, Format.ovalFilledMarkerImage],
				[mxConstants.ARROW_DIAMOND, 1, Format.diamondFilledMarkerImage],
				[mxConstants.ARROW_DIAMOND_THIN, 1, Format.diamondThinFilledMarkerImage],
				[mxConstants.ARROW_CLASSIC, 0, Format.classicMarkerImage],
				[mxConstants.ARROW_CLASSIC_THIN, 0, Format.classicThinMarkerImage],
				[mxConstants.ARROW_BLOCK, 0, Format.blockMarkerImage],
				[mxConstants.ARROW_BLOCK_THIN, 0, Format.blockThinMarkerImage],
				['async', 0, Format.asyncMarkerImage],
				[mxConstants.ARROW_OVAL, 0, Format.ovalMarkerImage],
				[mxConstants.ARROW_DIAMOND, 0, Format.diamondMarkerImage],
				[mxConstants.ARROW_DIAMOND_THIN, 0, Format.diamondThinMarkerImage],
				['box', 0, Format.boxMarkerImage],
				['halfCircle', 0, Format.halfCircleMarkerImage],
				['dash', 0, Format.dashMarkerImage],
				['cross', 0, Format.crossMarkerImage],
				['circlePlus', 0, Format.circlePlusMarkerImage],
				['circle', (start) ? 1 : 0, Format.circleMarkerImage],
				['baseDash', 0, Format.baseDashMarkerImage],
				['ERone', 0, Format.EROneMarkerImage],
				['ERmandOne', 0, Format.ERmandOneMarkerImage],
				['ERmany', 0, Format.ERmanyMarkerImage],
				['ERoneToMany', 0, Format.ERoneToManyMarkerImage],
				['ERzeroToOne', 0, Format.ERzeroToOneMarkerImage],
				['ERzeroToMany', 0, Format.ERzeroToManyMarkerImage],
				['doubleBlock', 0, Format.doubleBlockMarkerImage],
				['doubleBlock', 1, Format.doubleBlockFilledMarkerImage]];

			for (var i = 0; i < markers.length; i++)
			{
				Format.processMenuIcon(ui.menus.edgeStyleChange(menu, '', [key, prefix + 'Fill'],
					[markers[i][0], markers[i][1]], null, null, false, markers[i][2].src), transform);
			}
		}
		else
		{
			Format.processMenuIcon(ui.menus.edgeStyleChange(menu, '', [key],
				[mxConstants.ARROW_BLOCK], null, null, false, Format.blockMarkerImage.src), transform).
					setAttribute('title', mxResources.get('block'));
		}

		menu.div.style.width = '40px';

		window.setTimeout(function()
		{
			if (menu.div != null)
			{
				mxUtils.fit(menu.div);
			}
		}, 0);
	}
};

/**
 * Returns information about the current selection.
 */
Format.prototype.labelIndex = 0;

/**
 * Returns information about the current selection.
 */
Format.prototype.diagramIndex = 0;

/**
 * Returns information about the current selection.
 */
Format.prototype.currentIndex = 0;

/**
 * Returns information about the current selection.
 */
Format.prototype.rounded = false;

/**
 * Returns information about the current selection.
 */
Format.prototype.curved = false;

/**
 * Adds the label menu items to the given menu and parent.
 */
Format.prototype.init = function()
{
	var ui = this.editorUi;
	var editor = ui.editor;
	var graph = editor.graph;
	
	this.update = mxUtils.bind(this, function(sender, evt)
	{
		this.refresh();
	});
	
	graph.getSelectionModel().addListener(mxEvent.CHANGE, this.update);
	graph.getModel().addListener(mxEvent.CHANGE, this.update);
	graph.addListener(mxEvent.EDITING_STARTED, this.update);
	graph.addListener(mxEvent.EDITING_STOPPED, this.update);
	graph.getView().addListener('unitChanged', this.update);
	editor.addListener('autosaveChanged', this.update);
	graph.addListener(mxEvent.ROOT, this.update);
	ui.addListener('styleChanged', this.update);
	ui.addListener('lockedChanged', this.update);
	ui.addListener('languageChanged', this.update);
	ui.addListener('formatWidthChanged', this.update);
	
	this.refresh();
};

/**
 * Adds the label menu items to the given menu and parent.
 */
Format.prototype.clear = function()
{
	this.container.innerText = '';
	
	// Destroy existing panels
	if (this.panels != null)
	{
		for (var i = 0; i < this.panels.length; i++)
		{
			this.panels[i].destroy();
		}
	}
	
	this.panels = [];
};

/**
 * Adds the label menu items to the given menu and parent.
 */
Format.prototype.refresh = function()
{
	if (this.pendingRefresh != null)
	{
		window.clearTimeout(this.pendingRefresh);
		this.pendingRefresh = null;
	}

	this.pendingRefresh = window.setTimeout(mxUtils.bind(this, function()
	{
		this.pendingRefresh = null;
		this.immediateRefresh();
	}));
};

/**
 * Runs a pending refresh now, eg. before the panel is searched.
 */
Format.prototype.flushRefresh = function()
{
	if (this.pendingRefresh != null)
	{
		window.clearTimeout(this.pendingRefresh);
		this.pendingRefresh = null;
		this.immediateRefresh();
	}
};

/**
 * Adds the label menu items to the given menu and parent.
 */
Format.prototype.immediateRefresh = function()
{
	// Skips refresh if not visible
	if (this.container.offsetWidth == 0)
	{
		return;
	}

	// Snapshots the focused input so it can be restored after the
	// rebuild (eg. while tabbing through inputs, see issue #5368)
	var focusState = this.captureFocus();
	var scrollState = this.getScrollState();
	this.clear();
	var ui = this.editorUi;
	var graph = ui.editor.graph;
	
	var div = document.createElement('div');
	div.className = 'geFormatContent';
	var label = document.createElement('div');
	label.className = 'geFormatTitle';
	this.container.appendChild(div);
	
	var ss = ui.getSelectionState();
	// transparentBounds cells store 0x0 geometry (their bounds are derived from
	// the children), which flags the selection as a label. For tab selection
	// they behave like regular cells, so they keep the current tab (e.g. Arrange)
	// instead of switching to the separate label tab memory (defaults to Style).
	var containsLabel = ss.containsLabel && !ss.transparentBounds;
	var currentLabel = null;
	var currentPanel = null;
	
	var addClickHandler = mxUtils.bind(this, function(elt, panel, index, lastEntry)
	{
		var clickHandler = mxUtils.bind(this, function(evt, skipIndex)
		{
			if (currentLabel != elt)
			{
				if (!skipIndex)
				{
					if (containsLabel)
					{
						this.labelIndex = index;
					}
					else if (graph.isSelectionEmpty())
					{
						this.diagramIndex = index;
					}
					else
					{
						this.currentIndex = index;
					}
				}
				
				if (currentLabel != null)
				{
					currentLabel.classList.remove('geActiveFormatTitle');
					currentLabel.setAttribute('aria-selected', 'false');
				}

				currentLabel = elt;
				currentLabel.classList.add('geActiveFormatTitle');
				currentLabel.setAttribute('aria-selected', 'true');

				if (currentPanel != panel)
				{
					if (currentPanel != null)
					{
						currentPanel.style.display = 'none';
					}
					
					currentPanel = panel;
					currentPanel.style.display = '';
				}
			}
		});
		
		mxEvent.addListener(elt, 'click', clickHandler);
		ui.initKeyboardButton(elt);
		elt.setAttribute('role', 'tab');
		elt.setAttribute('aria-selected', 'false');

		var currentIndex = (containsLabel) ? this.labelIndex :
			((graph.isSelectionEmpty()) ? this.diagramIndex :
				this.currentIndex);
		
		if ((lastEntry && currentLabel == null) ||
			index == currentIndex)
		{
			clickHandler(null, lastEntry && currentLabel == null);
		}
	});
	
	var idx = 0;

	if (graph.isSelectionEmpty())
	{
		var title = document.createElement('div');
		mxUtils.write(title, mxResources.get('diagram'));
		label.appendChild(title);
		label.setAttribute('title', mxResources.get('diagram'));
		div.appendChild(label);
		var diagramPanel = div.cloneNode(false);
		this.panels.push(new DiagramFormatPanel(this, ui, diagramPanel));
		this.container.appendChild(diagramPanel);
		diagramPanel.style.display = 'none';
		
		var label2 = label.cloneNode(false);
		addClickHandler(label, diagramPanel, idx++);
		
		var stylePanel = div.cloneNode(false);
		stylePanel.style.display = 'none';
		var title = document.createElement('div');
		mxUtils.write(title, mxResources.get('style'));
		label2.appendChild(title);
		label2.setAttribute('title', mxResources.get('style'));
		div.appendChild(label2);
		this.panels.push(new DiagramStylePanel(this, ui, stylePanel));
		this.container.appendChild(stylePanel);
		
		addClickHandler(label2, stylePanel, idx++, true);
	}
	else if (graph.isEditing())
	{
		// Text Editing
		var title = document.createElement('div');
		mxUtils.write(title, mxResources.get('text'));
		label.appendChild(title);
		label.setAttribute('title', mxResources.get('text'));
		div.appendChild(label);

		var textPanel = div.cloneNode(false);
		textPanel.style.display = 'none';
		this.panels.push(new TextFormatPanel(this, ui, textPanel));
		this.container.appendChild(textPanel);

		addClickHandler(label, textPanel, idx++, true);
	}
	else
	{
		var label2 = label.cloneNode(false);
		var label3 = label2.cloneNode(false);
		
		// Style
		if (ss.cells.length > 0)
		{
			var title = document.createElement('div');
			mxUtils.write(title, mxResources.get('style'));
			label.appendChild(title);
			label.setAttribute('title', mxResources.get('style'));
			div.appendChild(label);
			
			var stylePanel = div.cloneNode(false);
			stylePanel.style.display = 'none';
			this.panels.push(new StyleFormatPanel(this, ui, stylePanel));
			this.container.appendChild(stylePanel);

			addClickHandler(label, stylePanel, idx++);
		}
		
		// Text
		var title = document.createElement('div');
		mxUtils.write(title, mxResources.get('text'));
		label2.appendChild(title);
		label2.setAttribute('title', mxResources.get('text'));
		div.appendChild(label2);

		var textPanel = div.cloneNode(false);
		textPanel.style.display = 'none';
		this.panels.push(new TextFormatPanel(this, ui, textPanel));
		this.container.appendChild(textPanel);
		
		// Arrange
		var title = document.createElement('div');
		mxUtils.write(title, mxResources.get('arrange'));
		label3.appendChild(title);
		label3.setAttribute('title', mxResources.get('arrange'));
		div.appendChild(label3);

		var arrangePanel = div.cloneNode(false);
		arrangePanel.style.display = 'none';
		this.panels.push(new ArrangePanel(this, ui, arrangePanel));
		this.container.appendChild(arrangePanel);

		if (ss.cells.length > 0)
		{
			addClickHandler(label2, textPanel, idx++);
		}
		else
		{
			label2.style.display = 'none';
		}
		
		addClickHandler(label3, arrangePanel, idx++, true);
	}
	
	div.className = 'geFormatTitleContainer';
	div.setAttribute('role', 'tablist');

	// Searches the controls in the omnibox, after the panels to keep their order
	if (ui.isFormatSearchVisible())
	{
		div.classList.add('geFormatTitleContainerWithSearch');
		this.container.appendChild(this.createSearchButton());
	}

	// Restores focus and selection on the rebuilt input
	this.restoreFocus(focusState);

	// Keeps the scroll position for the same selection (see getScrollState)
	this.restoreScroll(scrollState);
	this.scrollSelection = this.getSelectionIds();
};

/**
 * Creates the button that searches the controls of the panel in the omnibox
 * (see EditorUi.showOmnibox).
 */
Format.prototype.createSearchButton = function()
{
	var ui = this.editorUi;
	var title = mxResources.get('searchFormat');
	var btn = document.createElement('div');
	btn.className = 'geFormatSearchButton';
	btn.setAttribute('title', title);
	btn.setAttribute('aria-label', title);
	btn.setAttribute('role', 'button');

	var img = document.createElement('img');
	img.className = 'geAdaptiveAsset';
	img.setAttribute('src', Editor.magnifyImage);
	img.setAttribute('alt', '');
	btn.appendChild(img);

	mxEvent.addListener(btn, 'click', function(evt)
	{
		ui.showOmnibox('format');
		mxEvent.consume(evt);
	});

	ui.initKeyboardButton(btn);

	return btn;
};

/**
 * Records the currently focused format input so it can be restored
 * after the panel DOM is rebuilt in immediateRefresh. A field is recorded
 * by its name (aria-label or title) and its index among the visible fields
 * with that name, as a change may show or hide rows above it (Tab from Width
 * is restored on Height, the Position of the Text tab after a change of its
 * value with the keyboard), and by its index among the focusable controls in
 * the panel for fields without a name. Other controls that were focused with
 * the keyboard, eg. To Front or the tabs of the panel, are identified by their
 * index among the visible controls, a segment of a toggle group (role radio
 * in a radiogroup with an aria-label) also by the name of its group and the
 * index among the groups with that name. Returns null if focus is not on a
 * panel control, in which case restoreFocus is a no-op (eg. focus is in the
 * canvas).
 */
Format.prototype.captureFocus = function()
{
	var active = document.activeElement;

	if (active == null || !this.container.contains(active))
	{
		return null;
	}
	else if (active.nodeName != 'INPUT' && active.nodeName != 'SELECT' &&
		active.nodeName != 'TEXTAREA')
	{
		var state = null;

		try
		{
			var index = mxUtils.indexOf(Dialog.getTabStops(this.container), active);

			if (index >= 0 && active.matches(':focus-visible'))
			{
				state = {stop: index, nodeName: active.nodeName,
					role: active.getAttribute('role')};
				var group = (state.role == 'radio') ?
					active.closest('[role="radiogroup"][aria-label]') : null;

				if (group != null)
				{
					state.group = group.getAttribute('aria-label');
					state.groupIndex = mxUtils.indexOf(this.getToggleGroups(state.group), group);
				}
			}
		}
		catch (e)
		{
			// ignores unsupported :focus-visible
		}

		return state;
	}

	var focusables = this.container.querySelectorAll('input, select, textarea');
	var index = Array.prototype.indexOf.call(focusables, active);

	if (index < 0)
	{
		return null;
	}

	var state = {index: index, nodeName: active.nodeName, type: active.type};
	var name = Format.getFieldName(active);

	if (name != null)
	{
		state.field = name;
		state.fieldIndex = mxUtils.indexOf(this.getFields(name), active);
	}

	// Caret/selection is only available on text inputs (number, select,
	// color throw on access, so this is guarded)
	try
	{
		state.selectionStart = active.selectionStart;
		state.selectionEnd = active.selectionEnd;
		state.selectionDirection = active.selectionDirection;
	}
	catch (e)
	{
		// ignore
	}

	return state;
};

/**
 * Returns the name of the given field of the panel (aria-label or title).
 */
Format.getFieldName = function(elt)
{
	var name = (elt != null) ? (elt.getAttribute('aria-label') || elt.getAttribute('title')) : null;

	return (name != null && name.length > 0) ? name : null;
};

/**
 * Returns the visible fields of the panel with the given name.
 */
Format.prototype.getFields = function(name)
{
	return Array.prototype.filter.call(this.container.querySelectorAll('input, select, textarea'), function(elt)
	{
		return Format.getFieldName(elt) == name && elt.getClientRects().length > 0;
	});
};

/**
 * Returns the toggle groups in the panel with the given name.
 */
Format.prototype.getToggleGroups = function(name)
{
	return Array.prototype.filter.call(this.container.querySelectorAll(
		'[role="radiogroup"][aria-label]'), function(group)
	{
		return group.getAttribute('aria-label') == name;
	});
};

/**
 * Restores focus and selection captured by captureFocus on the rebuilt
 * panel: a segment of a toggle group on the checked segment of the same
 * group, a field on the field with the same name and index among the
 * visible fields with that name, else the control at the recorded index.
 * Skips if that control no longer matches (eg. a conditional field changed
 * the layout) or is not visible.
 */
Format.prototype.restoreFocus = function(state)
{
	if (state == null)
	{
		return;
	}
	else if (state.stop != null)
	{
		var group = (state.group != null) ? this.getToggleGroups(state.group)[state.groupIndex] : null;
		var btn = (group != null) ? (group.querySelector('[role="radio"][aria-checked="true"]') ||
			group.querySelector('[role="radio"][tabindex="0"]')) : null;

		if (btn != null && btn.getClientRects().length > 0)
		{
			btn.focus({preventScroll: true});
		}
		else
		{
			var stop = Dialog.getTabStops(this.container)[state.stop];

			if (stop != null && stop.nodeName == state.nodeName &&
				stop.getAttribute('role') == state.role)
			{
				stop.focus({preventScroll: true});
			}
		}

		return;
	}

	var el = (state.field != null && state.fieldIndex >= 0) ?
		this.getFields(state.field)[state.fieldIndex] : null;

	if (el == null || el.nodeName != state.nodeName || el.type != state.type)
	{
		el = this.container.querySelectorAll('input, select, textarea')[state.index];
	}

	if (el == null || el.nodeName != state.nodeName || el.type != state.type ||
		el.offsetParent == null)
	{
		return;
	}

	el.focus({preventScroll: true});

	if (state.selectionStart != null)
	{
		try
		{
			el.setSelectionRange(
				Math.min(state.selectionStart, el.value.length),
				Math.min(state.selectionEnd, el.value.length),
				state.selectionDirection);
		}
		catch (e)
		{
			// ignore
		}
	}
};

/**
 * The selection of the last build of the panel (see getSelectionIds and
 * getScrollState), null before the first build.
 */
Format.prototype.scrollSelection = null;

/**
 * Returns the IDs of the selected cells and their count (see isSelection).
 */
Format.prototype.getSelectionIds = function()
{
	var cells = this.editorUi.editor.graph.getSelectionCells();
	var ids = Object.create(null);

	for (var i = 0; i < cells.length; i++)
	{
		ids[cells[i].id] = true;
	}

	return {ids: ids, count: cells.length};
};

/**
 * Returns true if the given result of getSelectionIds has the selected
 * cells of now. Linear in the number of selected cells.
 */
Format.prototype.isSelection = function(sel)
{
	var cells = this.editorUi.editor.graph.getSelectionCells();

	if (sel == null || sel.count != cells.length)
	{
		return false;
	}

	for (var i = 0; i < cells.length; i++)
	{
		if (sel.ids[cells[i].id] !== true)
		{
			return false;
		}
	}

	return true;
};

/**
 * Returns the index of the active tab of the panel or -1.
 */
Format.prototype.getActiveTabIndex = function()
{
	var tabs = this.container.querySelector('.geFormatTitleContainer');
	var titles = (tabs != null) ? tabs.querySelectorAll('.geFormatTitle') : [];

	for (var i = 0; i < titles.length; i++)
	{
		if (titles[i].classList.contains('geActiveFormatTitle'))
		{
			return i;
		}
	}

	return -1;
};

/**
 * Returns the scroll position of the panel and its active tab if the panel
 * shows the selection of now, or null (see restoreScroll). The selection of
 * the last build is compared, as the selection has changed already when the
 * panel is built again (Format.refresh runs in a timeout).
 */
Format.prototype.getScrollState = function()
{
	return (this.isSelection(this.scrollSelection)) ? {top: this.container.scrollTop,
		tab: this.getActiveTabIndex()} : null;
};

/**
 * Keeps the scroll position of the panel when it is built again for the
 * same selection and tab, as after each change of a value: the panel is
 * emptied and built again, and the position could be clamped to the
 * shorter content in between or moved by the scroll anchoring of the
 * browser. Another selection or tab keeps the position of the browser as
 * before. Returns true if the position was changed.
 */
Format.prototype.restoreScroll = function(state)
{
	if (state != null && state.top > 0 && state.tab == this.getActiveTabIndex() &&
		this.container.scrollTop != state.top)
	{
		this.container.scrollTop = state.top;

		return true;
	}

	return false;
};

/**
 * Base class for format panels.
 */
BaseFormatPanel = function(format, editorUi, container)
{
	this.format = format;
	this.editorUi = editorUi;
	this.container = container;
	this.listeners = [];
};

/**
 * 
 */
BaseFormatPanel.prototype.buttonBackgroundColor = 'transparent';

/**
 * Returns the given name of a property of a shape (the dispName of its
 * customProperties, or the resource of it) as the panel shows it: as it is
 * here. A look may override it, but not for the names that the diagram
 * gives, whose property has userName (see EditorUi.findCommonProperties).
 * The optional prop is the property of the name.
 */
BaseFormatPanel.prototype.getPropertyName = function(name, prop)
{
	return name;
};

/**
 * Install input handler. The returned update function takes an optional
 * stepped argument which is true if the value was changed by a stepper.
 */
BaseFormatPanel.prototype.installInputHandler = function(input, key, defaultValue, min, max, unit, textEditFallback, isFloat, useUnits)
{
	unit = (unit != null) ? unit : '';
	isFloat = (isFloat != null) ? isFloat : false;
	
	var ui = this.editorUi;
	var graph = ui.editor.graph;
	
	min = (min != null) ? min : 1;
	max = (max != null) ? max : 999;
	
	var selState = null;
	var updating = false;
	var lastValue = null;
	
	var update = mxUtils.bind(this, function(evt, stepped)
	{
		// The focus leaving a field that the user did not change writes
		// nothing, as its value may be older than that of the cells
		if (Format.isUntouchedBlur(input, evt))
		{
			mxEvent.consume(evt);

			return;
		}

		var value = (isFloat) ? parseFloat(input.value) : parseInt(input.value);

		if (useUnits)
		{
			value = this.fromUnit(value);
		}

		// A field of different values (Mixed, see Format.addMixedValue)
		// without a number is not set to the default, and a typed or stepped
		// value applies to all cells of different values, also if it is the
		// last or the default (a stepped value has ended Mixed in the setter)
		if (isNaN(value) && input.formatMixed)
		{
			mxEvent.consume(evt);

			return;
		}

		var mixed = this.isMixedStyleValue(ui.getSelectionState(), key, defaultValue);

		if (mixed || value != lastValue)
		{
			lastValue = value;

			// Special case: angle mod 360
			if (!isNaN(value) && key == mxConstants.STYLE_ROTATION)
			{
				// Workaround for decimal rounding errors in floats is to
				// use integer and round all numbers to two decimal point
				value = mxUtils.mod(Math.round(value * 100), 36000) / 100;
			}
			
			value = Math.min(max, Math.max(min, (isNaN(value)) ? defaultValue : value));
			
			if (graph.cellEditor.isContentEditing() && textEditFallback)
			{
				if (!updating)
				{
					updating = true;
					
					if (selState != null)
					{
						graph.cellEditor.restoreSelection(selState);
						selState = null;
					}
					
					textEditFallback(value);
					input.value = (useUnits? this.inUnit(value) : value) + unit;
		
					// Restore focus and selection in input
					updating = false;
				}
			}
			else if (mixed || value != mxUtils.getValue(ui.getSelectionState().style, key, defaultValue))
			{
				if (graph.isEditing())
				{
					graph.stopEditing(true);
				}
				
				graph.getModel().beginUpdate();
				try
				{
					var cells = ui.getSelectionState().cells;

					// Rotating a group must rotate its children as a rigid body (like the
					// rotation handle) instead of only spinning the group's own shape
					if (key == mxConstants.STYLE_ROTATION)
					{
						for (var i = 0; i < cells.length; i++)
						{
							graph.setCellRotation(cells[i], value);
						}
					}
					// Steps keep the size of parts of HTML labels relative to the label
					else if (key == mxConstants.STYLE_FONTSIZE && stepped)
					{
						graph.changeFontSize(cells, function()
						{
							return value;
						});
					}
					else
					{
						graph.setCellStyles(key, value, cells);
					}

					var keys = [key];
					var values = [value];

					// Line start/end spacing also applies to fixed connection points
					if (key == mxConstants.STYLE_SOURCE_PERIMETER_SPACING ||
						key == mxConstants.STYLE_TARGET_PERIMETER_SPACING)
					{
						var edges = [];

						for (var i = 0; i < cells.length; i++)
						{
							if (graph.model.isEdge(cells[i]))
							{
								edges.push(cells[i]);
							}
						}

						if (edges.length > 0)
						{
							graph.setCellStyles(mxConstants.STYLE_FIXED_POINT_SPACING, '1', edges);
							keys.push(mxConstants.STYLE_FIXED_POINT_SPACING);
							values.push('1');
						}
					}

					// Handles special case for fontSize where HTML labels are parsed and updated
					if (key == mxConstants.STYLE_FONTSIZE && !stepped)
					{
						graph.updateLabelElements(cells, function(elt)
						{
							elt.removeAttribute('size');
							elt.style.fontSize = '';
							
							if (elt.getAttribute('style') == '')
							{
								elt.removeAttribute('style');
							}
						});
					}
					
					for (var i = 0; i < cells.length; i++)
					{
						if (graph.model.getChildCount(cells[i]) == 0)
						{
							graph.autoSizeCell(cells[i], false);
						}

						if (key != mxConstants.STYLE_FONTSIZE &&
							graph.isAutosizeTextCell(cells[i]) &&
							graph.model.isVertex(cells[i]))
						{
							graph.updateAutosizeTextFontSize(cells[i],
								graph.getCurrentCellStyle(cells[i], true));
						}
					}
					
					ui.fireEvent(new mxEventObject('styleChanged', 'keys', keys,
							'values', values, 'cells', cells));
				}
				finally
				{
					graph.getModel().endUpdate();
				}
			}
			
			input.value = (useUnits? this.inUnit(value) : value) + unit;
		}

		mxEvent.consume(evt);
	});

	if (textEditFallback && graph.cellEditor.isContentEditing())
	{
		mxEvent.addGestureListeners(input, mxUtils.bind(this, function(evt)
		{
			if (document.activeElement == graph.cellEditor.textarea)
			{
				selState = graph.cellEditor.saveSelection();
			}
		}));
	}
	
	Format.trackFieldEdits(input);
	mxEvent.addListener(input, 'change', update);
	mxEvent.addListener(input, 'blur', update);

	return update;
};

/**
 * Adds the given option.
 */
BaseFormatPanel.prototype.createPanel = function()
{
	var div = document.createElement('div');
	div.className = 'geFormatSection';
	
	return div;
};

/**
 * Adds the given option.
 */
BaseFormatPanel.prototype.createTitle = function(title)
{
	var div = document.createElement('div');
	div.className = 'geFormatSectionTitle';
	div.setAttribute('title', title);
	mxUtils.write(div, title);

	return div;
};

/**
 * Resource keys of the labels of the style keys that rules can set (see
 * Graph.dataStyleKeys).
 */
Format.styleRuleKeyLabels = {fillColor: 'fillColor', gradientColor: 'gradient',
	strokeColor: 'strokeColor', fontColor: 'fontColor',
	labelBackgroundColor: 'backgroundColor', labelBorderColor: 'borderColor',
	swimlaneFillColor: 'laneColor', opacity: 'opacity', fillOpacity: 'fillOpacity',
	strokeOpacity: 'lineOpacity', textOpacity: 'textOpacity', strokeWidth: 'linewidth',
	fontSize: 'fontSize', fontStyle: 'fontStyle', rotation: 'rotation',
	dashed: 'dashed', rounded: 'rounded', shadow: 'shadow', image: 'image'};

/**
 * Returns the label of the given style key that rules can set.
 */
Format.getStyleRuleKeyLabel = function(key)
{
	var name = (Object.prototype.hasOwnProperty.call(Format.styleRuleKeyLabels, key)) ?
		Format.styleRuleKeyLabels[key] : null;

	return (name != null) ? mxResources.get(name, null, key) : key;
};

/**
 * Returns the given style keys that a rule of the page sets for a selected
 * cell (see Graph.getStyleRuleKeys).
 */
BaseFormatPanel.prototype.getStyleRuleKeys = function(keys)
{
	var graph = this.editorUi.editor.graph;
	var result = [];

	if (graph.getStyleRules().length > 0)
	{
		// The keys are kept for all panels of the selection
		var ss = this.editorUi.getSelectionState();

		if (ss.styleRuleKeys == null)
		{
			ss.styleRuleKeys = Object.create(null);

			for (var i = 0; i < ss.cells.length; i++)
			{
				var tmp = graph.getStyleRuleKeys(ss.cells[i]);

				for (var j = 0; j < tmp.length; j++)
				{
					ss.styleRuleKeys[tmp[j]] = true;
				}
			}
		}

		for (var i = 0; i < keys.length; i++)
		{
			if (keys[i] != null && ss.styleRuleKeys[keys[i]])
			{
				result.push(keys[i]);
			}
		}
	}

	return result;
};

/**
 * Adds an icon to the given row or title if a rule of the page sets one of
 * the given style keys for a selected cell, as changes of these values in
 * the panel have no effect. Its tooltip names the values. The icon is added
 * after the label and opens the rules when clicked.
 */
BaseFormatPanel.prototype.addStyleRuleHint = function(row, keys)
{
	var ruleKeys = (row != null && row.getElementsByClassName('geStyleRuleHint').length == 0) ?
		this.getStyleRuleKeys(keys) : [];

	if (ruleKeys.length > 0)
	{
		var labels = [];

		for (var i = 0; i < ruleKeys.length; i++)
		{
			labels.push(Format.getStyleRuleKeyLabel(ruleKeys[i]));
		}

		var title = mxResources.get('setByRule', null, 'Set by a style rule') +
			': ' + labels.join(', ');
		var hint = document.createElement('span');
		hint.className = 'geStyleRuleHint';
		hint.setAttribute('title', title);
		hint.setAttribute('aria-label', title);
		hint.setAttribute('role', 'img');

		// Funnel, as rules apply to the cells whose data matches
		var svg = document.createElementNS(mxConstants.NS_SVG, 'svg');
		svg.setAttribute('viewBox', '0 0 16 16');
		svg.setAttribute('width', '12');
		svg.setAttribute('height', '12');
		svg.setAttribute('aria-hidden', 'true');
		var path = document.createElementNS(mxConstants.NS_SVG, 'path');
		path.setAttribute('d', 'M1 2h14l-5.5 6.5V14l-3-1.5v-4z');
		path.setAttribute('fill', 'currentColor');
		svg.appendChild(path);
		hint.appendChild(svg);

		var action = this.editorUi.actions.get('styleRules');

		if (action != null && action.isEnabled())
		{
			hint.style.cursor = 'pointer';
			hint.setAttribute('role', 'button');
			hint.setAttribute('tabindex', '0');

			mxEvent.addListener(hint, 'click', function(evt)
			{
				action.funct();
				mxEvent.consume(evt);
			});

			mxEvent.addListener(hint, 'keydown', function(evt)
			{
				if (evt.key == 'Enter' || evt.key == ' ')
				{
					action.funct();
					mxEvent.consume(evt);
				}
			});
		}

		var after = row.firstChild;

		while (after != null && !(after.nodeType == mxConstants.NODETYPE_TEXT &&
			mxUtils.trim(after.nodeValue).length > 0) && after.nodeName != 'SPAN')
		{
			after = after.nextSibling;
		}

		row.insertBefore(hint, (after != null) ? after.nextSibling : null);
	}

	return row;
};

/**
 * Creates a collapsible section with a toggle chevron.
 * Returns {wrapper, contentDiv} where contentDiv is the
 * container for section content.
 */
BaseFormatPanel.prototype.createCollapsibleSection = function(title, defaultCollapsed)
{
	var state = this.format.collapsedSections;

	// Use stored state if available, otherwise use default
	var collapsed = (state[title] != null) ? state[title] : defaultCollapsed;

	var wrapper = document.createElement('div');
	wrapper.className = 'geFormatSection';

	var titleDiv = document.createElement('div');
	titleDiv.className = 'geCollapsibleTitle' + (collapsed ? '' : ' geExpanded');
	titleDiv.setAttribute('title', title);
	mxUtils.write(titleDiv, title);
	wrapper.appendChild(titleDiv);

	var contentDiv = document.createElement('div');
	contentDiv.className = 'geCollapsibleContent' + (collapsed ? ' geCollapsed' : '');
	wrapper.appendChild(contentDiv);

	var ui = this.format.editorUi;
	ui.initKeyboardButton(titleDiv);
	titleDiv.setAttribute('aria-expanded', (collapsed) ? 'false' : 'true');

	mxEvent.addListener(titleDiv, 'click', function()
	{
		titleDiv.classList.toggle('geExpanded');
		contentDiv.classList.toggle('geCollapsed');
		state[title] = !titleDiv.classList.contains('geExpanded');
		titleDiv.setAttribute('aria-expanded', (state[title]) ? 'false' : 'true');
		ui.fireEvent(new mxEventObject('collapsedSectionsChanged'));
	});

	return {wrapper: wrapper, contentDiv: contentDiv};
};

/**
 * Hides the collapsible wrapper if inner panel is hidden (display none)
 * or has no visible children. Also observes style changes to keep in sync.
 */
BaseFormatPanel.prototype.syncCollapsibleVisibility = function(wrapper, innerPanel)
{
	var update = function()
	{
		wrapper.style.display = (innerPanel.style.display == 'none') ? 'none' : '';
	};

	// Initial check
	update();

	// Observe attribute changes on inner panel for dynamic display toggling
	if (typeof MutationObserver !== 'undefined')
	{
		var observer = new MutationObserver(update);
		observer.observe(innerPanel, {attributes: true, attributeFilter: ['style']});
		this.listeners.push({destroy: function() { observer.disconnect(); }});
	}
};

/**
 *
 */
BaseFormatPanel.prototype.addAction = function(div, name)
{
	var action = this.editorUi.actions.get(name);
	var btn = null;

	if (action != null && action.isEnabled())
	{
		btn = mxUtils.button(action.getTitle(), mxUtils.bind(this, function(evt)
		{
			try
			{
				action.funct(evt, evt);
			}
			catch (e)
			{
				this.editorUi.handleError(e);
			}
		}));
		
		var short = (action.shortcut != null) ? ' (' + action.shortcut + ')' : '';
		btn.setAttribute('title', action.getTitle() + short);
		btn.style.marginBottom = '2px';
		btn.className = 'geFullWidthElement';
		btn.omniboxAction = name;
		div.appendChild(btn);
	}

	return btn;
};

/**
 * 
 */
BaseFormatPanel.prototype.addActions = function(div, names)
{
	var lastBr = null;
	var last = null;
	var count = 0;

	for (var i = 0; i < names.length; i++)
	{
		var btn = this.addAction(div, names[i]);

		if (btn != null)
		{
			count++;

			if (mxUtils.mod(count, 2) == 0)
			{
				last.style.marginRight = '4px';
				last.style.width = '104px';
				btn.style.width = '104px';
				lastBr.parentNode.removeChild(lastBr);
			}

			lastBr = mxUtils.br(div);
			last = btn;
		}
	}

	return count;
};

/**
 * 
 */
BaseFormatPanel.prototype.createStepper = function(input, update, step, disableFocus, defaultValue, isFloat, changeFn)
{
	step = (step != null) ? step : 1;
	var bigStep = 10 * step;

	var stepper = document.createElement('div');
	stepper.className = 'geBtnStepper';
	stepper.style.position = 'absolute';
	stepper.style.left = '200px';

	var up = document.createElement('div');
	up.style.height = '9px';
	up.style.backgroundImage = 'url(' + Editor.arrowUpImage + ')';
	up.style.width = '10px';
	stepper.appendChild(up);

	var down = up.cloneNode(false);
	down.style.backgroundImage = 'url(' + Editor.arrowDownImage + ')';
	stepper.appendChild(down);

	// A field of different values (Format.setFieldMixed) without a number
	// (empty, a space or a letter), which the given function would step
	// from 0 and set every selected cell to the same value
	function isMixedWithoutNumber()
	{
		return input.formatMixed && !/\d/.test(input.value);
	};

	function changeValue(increment, localDefaultValue, evt)
	{
		// Values that are not a single number (eg. CSS-style shorthands)
		// are stepped by the given function instead, but not in a field
		// of different values without a number
		if (changeFn != null)
		{
			if (isMixedWithoutNumber())
			{
				return;
			}

			changeFn(increment);

			if (update != null)
			{
				update(evt);
			}

			return;
		}

		if (input.value == '')
		{
			// A field of different values (Mixed, see Format.addMixedValue)
			// that was emptied is not stepped from the default, which set
			// every selected cell to the same value
			if (input.formatMixed)
			{
				return;
			}

			input.value = (defaultValue != null) ? defaultValue : localDefaultValue;
		}

		var val = isFloat? parseFloat(input.value) : parseInt(input.value);

		if (!isNaN(val))
		{
			// Rounds to avoid IEEE754 artifacts (eg. 0.2 + 0.1) in the input
			input.value = Math.round((val + increment) * 1000000) / 1000000;

			if (update != null)
			{
				update(evt);
			}
		}
	};
	
	mxEvent.addGestureListeners(up, function(evt)
	{
		// Stops text selection on shift+click
		mxEvent.consume(evt);
	}, null, function(evt)
	{
		changeValue(mxEvent.isShiftDown(evt) ? bigStep : step, '0', evt);
		mxEvent.consume(evt);
	});
	
	mxEvent.addGestureListeners(down, function(evt)
	{
		// Stops text selection on shift+click
		mxEvent.consume(evt);
	}, null, function(evt)
	{
		changeValue(-(mxEvent.isShiftDown(evt) ? bigStep : step), '2', evt);
		mxEvent.consume(evt);
	});

	// Arrow Up and Down in the input step the value like the stepper for the
	// keyboard (Shift+arrow keys move the focus, see EditorUi.isArrowKeyEvent)
	mxEvent.addListener(input, 'keydown', function(evt)
	{
		if ((evt.keyCode == 38 /* Up */ || evt.keyCode == 40 /* Down */) &&
			!mxEvent.isShiftDown(evt) && !mxEvent.isAltDown(evt) &&
			!mxEvent.isControlDown(evt) && !mxEvent.isMetaDown(evt))
		{
			changeValue((evt.keyCode == 38) ? step : -step,
				(evt.keyCode == 38) ? '0' : '2', evt);
			mxEvent.consume(evt);
		}
	});

	// The mouse wheel over the input with the focus (or over its stepper, which
	// lies over the end of the input in Simple) steps the value like the
	// stepper, with Shift by ten steps like Shift and a click on the stepper
	this.addStepperWheelHandler(input, function()
	{
		// The values that changeValue steps: any with a function unless it
		// has different values and no number, an empty field from the
		// default unless it has different values (Mixed), else a number
		// (Mixed returns the unit without a number)
		if (changeFn != null)
		{
			return !isMixedWithoutNumber();
		}
		else if (input.value == '')
		{
			return !input.formatMixed;
		}
		else
		{
			return !isNaN((isFloat) ? parseFloat(input.value) : parseInt(input.value));
		}
	}, function(up, shift, evt)
	{
		var increment = (shift) ? bigStep : step;
		changeValue((up) ? increment : -increment, (up) ? '0' : '2', evt);
	}, stepper);

	// Disables transfer of focus to DIV but also :active CSS
	// so it's only used for fontSize where the focus should
	// stay on the selected text, but not for any other input.
	if (disableFocus)
	{
		var currentSelection = null;
		
		mxEvent.addGestureListeners(stepper,
			function(evt)
			{
				mxEvent.consume(evt);
			},
			null,
			function(evt)
			{
				// Workaround for lost current selection in page because of focus in IE
				if (currentSelection != null)
				{
					try
					{
						currentSelection.select();
					}
					catch (e)
					{
						// ignore
					}
					
					currentSelection = null;
					mxEvent.consume(evt);
				}
			}
		);
	}
	else
	{
		// Stops propagation on checkbox labels
		mxEvent.addListener(stepper, 'click', function(evt)
		{
			mxEvent.consume(evt);
		});
	}
	
	return stepper;
};

/**
 * Distance in pixels of the small deltas of a wheel gesture (trackpads, the
 * accelerated mouse wheels of macOS) for one step of a number field in
 * addStepperWheelHandler, after the step at the start of the gesture. A
 * notch of a mouse wheel is 40 (Chromium and Safari on macOS) to 120 pixels
 * or a line, which counts as this distance, so it steps once. Default is 40.
 */
BaseFormatPanel.prototype.wheelStepDistance = 40;

/**
 * Time in milliseconds without wheel events after which the next wheel event
 * over a number field starts a new gesture, which steps at once (as
 * Graph.prototype.wheelGestureDelay). Default is 250.
 */
BaseFormatPanel.prototype.wheelStepDelay = 250;

/**
 * The wheel gesture over the number fields of the panels: the time of its
 * last event, the sum of the deltas since its last step, its field and the
 * identity of the field (getWheelFieldKey). It is shared, as a step can build
 * the panel again with a new field under the pointer.
 */
BaseFormatPanel.wheelGesture = {time: null, sum: 0, input: null, key: null};

/**
 * Returns the identity of the given number field for a wheel gesture that
 * goes on in the panel that a step builds again: its name and its index among
 * the visible fields of the panel with that name, as Format.captureFocus and
 * Format.restoreFocus identify a field, or null for a field without a name or
 * outside of the panel.
 */
BaseFormatPanel.prototype.getWheelFieldKey = function(input)
{
	var name = Format.getFieldName(input);
	var format = this.format;

	return (name != null && format != null && format.container != null &&
		format.container.contains(input)) ? name + '\n' +
		mxUtils.indexOf(format.getFields(name), input) : null;
};

/**
 * Steps the value of the given number field with the mouse wheel while the
 * field has the focus (jgraph/drawio-desktop#2624): up for the wheel up,
 * down for the wheel down, by ten steps with Shift. stepFn(up, shift, evt)
 * applies a step as the stepper does. A notch of a mouse wheel and a line
 * step once (at most one step per event). The small deltas of trackpads add
 * up: the first event of a gesture steps, then one step per
 * wheelStepDistance pixels in the same direction, the rest after a step
 * counts for the next one (an approximation, as browsers do not tell mouse
 * wheels and trackpads apart, see Graph.trackpadDetection; slow notches with
 * small deltas step once each as they start a gesture). A gesture goes on in
 * the field that a step builds again (getWheelFieldKey); another field
 * starts a new one. The wheel over the given stepper (optional), which
 * lies over the end of the field in Simple, does the same as over the field.
 * With Shift a wheel event without a vertical delta
 * uses its horizontal delta, as macOS and some browsers turn the wheel into
 * a horizontal one with Shift. Without the focus, in a field that cannot
 * step (canStep returns false, eg. for different values), in a disabled or
 * read-only field, for horizontal deltas without Shift and with Ctrl
 * (the pinch of trackpads), Alt or Meta the event is not handled and the
 * wheel scrolls the panel or zooms as before.
 */
BaseFormatPanel.prototype.addStepperWheelHandler = function(input, canStep, stepFn, stepper)
{
	var gesture = BaseFormatPanel.wheelGesture;
	var panel = this;
	var distance = this.wheelStepDistance;
	var delay = this.wheelStepDelay;

	var handler = function(evt)
	{
		if (document.activeElement == input && !input.disabled && !input.readOnly &&
			!mxEvent.isControlDown(evt) && !mxEvent.isAltDown(evt) &&
			!mxEvent.isMetaDown(evt) && canStep())
		{
			// Reads deltaMode before the deltas, as Firefox converts the
			// lines of mouse wheels to pixels otherwise
			var mode = evt.deltaMode;
			var dx = evt.deltaX || 0;
			var delta = evt.deltaY || 0;
			var shift = mxEvent.isShiftDown(evt);

			if (delta == 0 && shift)
			{
				delta = dx;
			}
			else if (Math.abs(dx) > Math.abs(delta))
			{
				// Sideways (eg. the swipe of a trackpad between pages)
				delta = 0;
			}

			if (delta != 0 && isFinite(delta))
			{
				// Lines and pages count as one step
				var px = (mode == 1 || mode == 2) ? delta * distance : delta;
				var time = evt.timeStamp;

				var start = gesture.time == null || !(time >= gesture.time) ||
					time - gesture.time > delay;

				if (gesture.input != input)
				{
					// The same field built again by a step (the field of the
					// gesture is no longer in the page, and the new one has its
					// name and index) goes on with the gesture, another field
					// starts a new one
					var key = panel.getWheelFieldKey(input);
					start = start || gesture.input == null || key == null || key != gesture.key ||
						document.body.contains(gesture.input);
					gesture.input = input;
					gesture.key = key;
				}

				gesture.time = time;

				// A change of the direction starts the sum again
				gesture.sum = (!start && (gesture.sum < 0) == (px < 0)) ? gesture.sum + px : px;

				if (start || Math.abs(gesture.sum) >= distance)
				{
					// The rest below one step counts for the next one (at most
					// one step per event, the step at the start keeps nothing)
					gesture.sum = (start) ? 0 : gesture.sum % distance;
					stepFn(delta < 0, shift, evt);
				}

				mxEvent.consume(evt);
			}
		}
	};

	mxEvent.addListener(input, 'wheel', handler);

	if (stepper != null)
	{
		mxEvent.addListener(stepper, 'wheel', handler);
	}
};

/**
 * Adds the given option.
 */
BaseFormatPanel.prototype.createOption = function(label, isCheckedFn, setCheckedFn, listener, fn)
{
	var div = document.createElement('div');
	div.className = 'geFormatEntry';
	
	var cb = document.createElement('input');
	cb.setAttribute('type', 'checkbox');
	cb.setAttribute('title', label);
	div.appendChild(cb);

	var elt = document.createElement('span');
	elt.className = 'geStyleLabel';
	elt.setAttribute('title', label);
	mxUtils.write(elt, label);
	div.appendChild(elt);

	var applying = false;
	var value = isCheckedFn();
	
	var apply = function(newValue, evt)
	{
		if (!applying)
		{
			applying = true;
			
			if (newValue)
			{
				cb.setAttribute('checked', 'checked');
				cb.defaultChecked = true;
				cb.checked = true;
			}
			else
			{
				cb.removeAttribute('checked');
				cb.defaultChecked = false;
				cb.checked = false;
			}
			
			if (value != newValue)
			{
				value = newValue;
				
				// Checks if the color value needs to be updated in the model
				if (isCheckedFn() != value)
				{
					setCheckedFn(value, evt);
				}
			}
			
			applying = false;
		}
	};

	mxEvent.addListener(div, 'click', function(evt)
	{
		if (cb.getAttribute('disabled') != 'disabled')
		{
			// Toggles checkbox state for click on label
			var source = mxEvent.getSource(evt);
			
			if (source == div || source == elt)
			{
				cb.checked = !cb.checked;
			}
			
			apply(cb.checked, evt);
		}
	});
	
	apply(value);
	
	if (listener != null)
	{
		listener.install(apply);
		this.listeners.push(listener);
	}
	
	if (fn != null)
	{
		fn(div);
	}

	return div;
};

/**
 * The string 'null' means use null in values.
 */
BaseFormatPanel.prototype.createCellOption = function(label, key, defaultValue, enabledValue, disabledValue, fn, action, stopEditing, cells)
{	
	var ui = this.editorUi;
	var editor = ui.editor;
	var graph = editor.graph;
	
	enabledValue = (enabledValue != null) ? ((enabledValue == 'null') ? null : enabledValue) : 1;
	disabledValue = (disabledValue != null) ? ((disabledValue == 'null') ? null : disabledValue) : 0;

	var style = (cells != null) ? graph.getCommonStyle(cells) : ui.getSelectionState().style;

	return this.createOption(label, function()
	{
		return mxUtils.getValue(style, key, defaultValue) != disabledValue;
	}, function(checked)
	{
		if (stopEditing)
		{
			graph.stopEditing();
		}
		
		if (action != null)
		{
			action.funct();
		}
		else
		{
			graph.getModel().beginUpdate();
			try
			{
				var temp = (cells != null) ? cells : ui.getSelectionState().cells;
				var value = (checked) ? enabledValue : disabledValue;
				graph.setCellStyles(key, value, temp);

				if (fn != null)
				{
					fn(temp, value);
				}
				
				ui.fireEvent(new mxEventObject('styleChanged', 'keys',
					[key], 'values', [value], 'cells', temp));
			}
			finally
			{
				graph.getModel().endUpdate();
			}
		}
	},
	{
		install: function(apply)
		{
			this.listener = function()
			{
				apply(mxUtils.getValue(style, key, defaultValue) != disabledValue);
			};
			
			graph.getModel().addListener(mxEvent.CHANGE, this.listener);
		},
		destroy: function()
		{
			graph.getModel().removeListener(this.listener);
		}
	});
};

/**
 * Adds the given color option. The defaultColorValue, which the default color
 * shows, may be a function that returns it.
 */
BaseFormatPanel.prototype.createColorOption = function(label, getColorFn, setColorFn, defaultColor,
	listener, callbackFn, hideCheckbox, defaultColorValue, singleColorMode, isDarkModeFn, title, inheritInfo)
{
	function getDefaultColorValue()
	{
		return (typeof defaultColorValue === 'function') ?
			defaultColorValue() : defaultColorValue;
	};

	// Resolves the color an 'inherit' value currently renders as, for previewing
	// in the swatch and seeding the picker. Falls back to the default color.
	function getInheritedColorValue()
	{
		var col = (inheritInfo != null && inheritInfo.getColor != null) ?
			inheritInfo.getColor() : null;

		return (col != null && col != 'inherit') ? col : getDefaultColorValue();
	};
	var darkModeOverridden = isDarkModeFn != null;
	isDarkModeFn = (isDarkModeFn != null) ? isDarkModeFn : Editor.isDarkMode;

	var graph = this.editorUi.editor.graph;
	var div = document.createElement('div');
	div.className = 'geFormatEntry';
	
	var cb = document.createElement('input');
	cb.setAttribute('type', 'checkbox');
	cb.setAttribute('title', label);

	if (!hideCheckbox)
	{
		div.appendChild(cb);
	}

	var span = document.createElement('span');
	mxUtils.write(span, label);
	span.setAttribute('title', label);
	div.appendChild(span);

	var value = getColorFn();
	var applying = false;
	var dropper = null;
	var btn = null;

	var clrInput = document.createElement('input');
	clrInput.setAttribute('type', 'color');
	clrInput.style.position = 'relative';
	clrInput.style.visibility = 'hidden';
	clrInput.style.top = '10px';
	clrInput.style.width = '0px';
	clrInput.style.height = '0px';
	clrInput.style.border = 'none';

	// Extracts single color value from light-dark color
	function getActualColorValue(color, allowDefault)
	{
		if (color == 'default' && !allowDefault)
		{
			color = getDefaultColorValue();
		}

		if (color != 'default' && singleColorMode)
		{
			var temp = mxUtils.getLightDarkColor(color);
			color = (isDarkModeFn()) ? temp.dark : temp.light;
		}

		return color;
	};

	// Adds native color dialog
	if (!mxClient.IS_TOUCH)
	{
		dropper = document.createElement('img');
		dropper.setAttribute('alt', '');
		dropper.src = Editor.colorDropperImage;
		dropper.className = 'geColorDropper geAdaptiveAsset';

		mxEvent.addListener(dropper, 'click', function(evt)
		{
			clrInput.value = getActualColorValue(value);
			clrInput.click();
			mxEvent.consume(evt);
		});
	}
	
	var selState = null;
	
	var apply = function(color, disableUpdate)
	{
		if (!applying)
		{
			applying = true;

			if (callbackFn != null)
			{
				callbackFn(color);
			}
			
			if (!disableUpdate)
			{
				if (selState != null)
				{
					graph.cellEditor.restoreSelection(selState);
					selState = null;
				}

				setColorFn(color);
			}

			value = getColorFn();
			// Previews the resolved color for an inherited value in the swatch
			var swatchValue = (value == 'inherit' && inheritInfo != null) ?
				getInheritedColorValue() : value;
			var cssColor = mxUtils.getLightDarkColor(
				(swatchValue != 'default') ? swatchValue :
					getDefaultColorValue());

			var div = document.createElement('div');
			div.style.width = '21px';
			div.style.height = '12px';
			div.style.margin = '2px 18px 2px 3px';
			div.style.borderWidth = '1px';
			div.style.borderStyle = 'solid';
			div.style.backgroundColor = cssColor.cssText;
			btn.innerText = '';
			btn.appendChild(div);
			
			if (!singleColorMode && mxUtils.isLightDarkColor(swatchValue) &&
				cssColor.light != cssColor.dark)
			{
				div.style.background = 'linear-gradient(to right bottom, ' +
					cssColor.cssText + ' 50%, ' + mxUtils.invertLightDarkColor(cssColor).
					cssText + ' 50.3%)';
			}
			else if (singleColorMode && darkModeOverridden)
			{
				// Handles special case of fixed color
				div.style.backgroundColor = (isDarkModeFn()) ?
					cssColor.dark : cssColor.light;
			}

			if (dropper != null)
			{
				div.style.width = '21px';
				div.style.margin = '2px 18px 2px 3px';
				div.appendChild(dropper);
			}
			else
			{
				div.style.width = '36px';
				div.style.margin = '3px';
			}

			// Adds tooltip to color button
			if (value != null && value != mxConstants.NONE &&
				value.length > 1 && typeof value === 'string')
			{
				var clr = (value.charAt(0) == '#') ?
				value.substring(1).toUpperCase() : value;
				var name = ColorDialog.prototype.colorNames[clr];

				if (name != null)
				{
					btn.setAttribute('title', name);
				}
				else if (value == 'default')
				{
					btn.setAttribute('title', mxResources.get('useBlackAndWhite'));
				}
				else
				{
					btn.setAttribute('title', value);
				}
			}

			// 'inherit' is the no-own-color state (eg. a table cell using its
			// table's line/fill color), not a contextual reference like the
			// other special colors. Keep the checkbox visible but unchecked so
			// the color can be re-enabled, instead of hiding it.
			if (graph.isSpecialColor(value) && value != 'inherit')
			{
				cb.style.display = 'none';
			}
			else
			{
				cb.style.display = '';

				if (value != null && value != mxConstants.NONE && value != 'inherit')
				{
					cb.setAttribute('checked', 'checked');
					cb.defaultChecked = true;
					cb.checked = true;
				}
				else
				{
					cb.removeAttribute('checked');
					cb.defaultChecked = false;
					cb.checked = false;
				}
			}
	
			btn.style.display = (cb.checked || hideCheckbox ||
				(value == 'inherit' && inheritInfo != null)) ? '' : 'none';
			applying = false;
		}
	};
	
	div.appendChild(clrInput);

	mxEvent.addListener(clrInput, 'change', function()
	{
		var color = clrInput.value;

		// Adds selected color to light-dark color
		if (!singleColorMode)
		{
			var cssColor = mxUtils.getLightDarkColor(value);

			if (isDarkModeFn())
			{
				cssColor.dark = color;
			}
			else
			{
				cssColor.light = color;
			}

			color = 'light-dark(' + cssColor.light +
				', ' + cssColor.dark + ')';
		}

		apply(color);
	});

	btn = mxUtils.button('', mxUtils.bind(this, function(evt)
	{
		var getActualDefaultValue = function()
		{
			var result = getDefaultColorValue();

			if (singleColorMode && isDarkModeFn() &&
				mxUtils.isLightDarkColor(result))
			{
				result = mxUtils.getLightDarkColor(result).dark;
			}

			return result;
		};

		// Seeds the picker with the resolved color for an inherited value so it
		// shows the inherited color rather than the literal 'inherit' token.
		var pickerColor = (value == 'inherit' && inheritInfo != null) ?
			getInheritedColorValue() : getActualColorValue(value, true);

		this.editorUi.pickColor(pickerColor, function(newColor)
		{
			apply(newColor);
		}, (defaultColor == 'default') ? 'default' : null,
			// The color window updates a default color function
			(typeof defaultColorValue === 'function') ? getActualDefaultValue :
			getActualDefaultValue(), singleColorMode, title || label, function()
		{
			// Returns NONE rather than null when the new selection has no value
			// for this key, so the open (non-modal) color window updates to
			// "none" instead of keeping the previous selection's color, e.g.
			// switching to a shape with no gradient or one that has no fill.
			// ColorWindow.refreshColor ignores null, so null would be stale.
			var current = getColorFn();
			var refreshValue = (current == 'inherit' && inheritInfo != null) ?
				getInheritedColorValue() : getActualColorValue(current, true);

			return (refreshValue != null) ? refreshValue : mxConstants.NONE;
		}, (inheritInfo != null) ? inheritInfo.allow : null);

		mxEvent.consume(evt);
	}));
	
	btn.className = 'geColorBtn';
	btn.style.display = (cb.checked || hideCheckbox ||
		(value == 'inherit' && inheritInfo != null)) ? '' : 'none';
	div.appendChild(btn);

	var clr = (value != null && typeof value === 'string' &&value.charAt(0) == '#') ?
		value.substring(1).toUpperCase() : value;
	var name = ColorDialog.prototype.colorNames[clr];

	if (name != null)
	{
		btn.setAttribute('title', name);
	}

	if (!hideCheckbox)
	{
		mxEvent.addListener(div, 'click', function(evt)
		{
			var source = mxEvent.getSource(evt);
			
			if (source == cb || source.nodeName != 'INPUT')
			{		
				// Toggles checkbox state for click on label
				if (source != cb)
				{
					cb.checked = !cb.checked;
				}
		
				// Overrides default value with current value to make it easier
				// to restore previous value if the checkbox is clicked twice
				if (!cb.checked && value != null && value != mxConstants.NONE &&
					defaultColor != mxConstants.NONE)
				{
					defaultColor = getActualColorValue(value);
				}
				
				apply((cb.checked) ? defaultColor : mxConstants.NONE);
			}
		});

		mxEvent.addGestureListeners(cb, mxUtils.bind(this, function(evt)
		{
			if (document.activeElement == graph.cellEditor.textarea)
			{
				selState = graph.cellEditor.saveSelection();
			}
		}));
	
		mxEvent.addGestureListeners(div, mxUtils.bind(this, function(evt)
		{
			if (document.activeElement == graph.cellEditor.textarea)
			{
				selState = graph.cellEditor.saveSelection();
			}
		}));
	}
	
	apply(value, true);
	
	if (listener != null)
	{
		listener.install(function()
		{
			apply(value, true);
		}, this.listeners.push(listener));
	}

	return div;
};

/**
 * 
 */
BaseFormatPanel.prototype.createArrayCellColorOption = function(label, colorKey, defaultColor,
	callbackFn, setStyleFn, defaultColorValue, undefinedValue)
{
	var ui = this.editorUi;
	var editor = ui.editor;
	var graph = editor.graph;
	var style = graph.getCellStyle(graph.getSelectionCell(), false);
	var value = (style != null) ? ((style[colorKey] != null) ?
		style[colorKey] : undefinedValue) : null;
	var values = (value != null) ? mxUtils.parseColorList(value) : [];
	var div = document.createElement('div');

	for (var i = 0; i < values.length; i++)
	{
		(mxUtils.bind(this, function(index)
		{
			div.appendChild(this.createColorOption(label + ' (' + (index + 1) + ')', function()
			{
				return values[i];
			}, function(color)
			{
				graph.getModel().beginUpdate();
				try
				{
					var cells = ui.getSelectionState().cells;
					values[index] = color;
					var temp = values.join(',');
					graph.setCellStyles(colorKey, temp, cells);

					if (setStyleFn != null)
					{
						setStyleFn(color);
					}
					
					ui.fireEvent(new mxEventObject('styleChanged', 'keys', [colorKey],
						'values', [temp], 'cells', cells));
				}
				finally
				{
					graph.getModel().endUpdate();
				}
			}, defaultColor || mxConstants.NONE,
			{
				install: function(apply)
				{
					this.listener = function()
					{
						var style = graph.getCellStyle(graph.getSelectionCell(), false);

						if (style != null)
						{
							var value = (style != null) ? ((style[colorKey] != null) ?
								style[colorKey] : undefinedValue) : null;
							values = (value != null) ?
								mxUtils.parseColorList(value) : [];
							apply(values[i], true);
						}
					};
					
					graph.getModel().addListener(mxEvent.CHANGE, this.listener);
				},
				destroy: function()
				{
					graph.getModel().removeListener(this.listener);
				}
			}, callbackFn, null, defaultColorValue));
		}))(i);
	}

	return div;
};

/**
 * Adds a color option for the given key of the selection cells. With
 * hideCheckbox there is no checkbox and the color button is always shown.
 */
BaseFormatPanel.prototype.createCellColorOption = function(label, colorKey, defaultColor,
	callbackFn, setStyleFn, defaultColorValue, undefinedValue, allowArrays, title, hideCheckbox)
{
	var ui = this.editorUi;
	var editor = ui.editor;
	var graph = editor.graph;

	// colorKey may be a function that returns the key for a given cell
	function getKey(cell)
	{
		return (typeof colorKey === 'function') ? colorKey(cell) : colorKey;
	};

	function getValue()
	{
		var key = getKey(graph.getSelectionCell());
		var style = graph.resolveInheritedLabelStyles(graph.getSelectionCell(),
			graph.getCellStyle(graph.getSelectionCell(), false));
		var returnValue = (style != null) ? style[key] : null;

		// Handles special case for inherited colors
		if (returnValue == 'inherit')
		{
			var parent = graph.getModel().getParent(graph.getSelectionCell());
			var pstyle = graph.getCellStyle(parent, false);

			if (pstyle != null && pstyle[key] != null)
			{
				returnValue = pstyle[key];
			}
		}

		return (style != null) ? ((returnValue != null) ?
			returnValue : undefinedValue) : null;
	};

	var value = getValue();

	// Drives the "Inherit" affordance for colorKey. allow() reports whether the
	// current selection can inherit (it lives inside another shape such as a
	// table, swimlane or container); getColor() resolves the color it currently
	// inherits, for the swatch preview. Both read the live selection so the
	// reused (non-modal) color window tracks selection changes while open.
	var inheritInfo = {
		allow: function()
		{
			var cell = graph.getSelectionCell();
			var parent = (cell != null) ? graph.getModel().getParent(cell) : null;

			return parent != null && graph.getModel().isVertex(parent);
		},
		getColor: function()
		{
			var key = getKey(graph.getSelectionCell());
			var curr = graph.getModel().getParent(graph.getSelectionCell());

			while (curr != null && graph.getModel().isVertex(curr))
			{
				var style = graph.getCellStyle(curr, false);
				var col = (style != null) ? style[key] : null;

				if (col != null && col != 'inherit')
				{
					return col;
				}

				curr = graph.getModel().getParent(curr);
			}

			return null;
		}
	};

	if (value != null && allowArrays && mxUtils.parseColorList(value).length > 1)
	{
		return this.createArrayCellColorOption(label, getKey(graph.getSelectionCell()), defaultColor,
			callbackFn, setStyleFn, defaultColorValue, undefinedValue);
	}
	else
	{
		return this.createColorOption(label, getValue, function(color)
		{
			graph.getModel().beginUpdate();
			try
			{
				var cells = ui.getSelectionState().cells;
				var keys = [];
				var groups = {};

				for (var i = 0; i < cells.length; i++)
				{
					var key = getKey(cells[i]);

					if (groups[key] == null)
					{
						groups[key] = [];
						keys.push(key);
					}

					groups[key].push(cells[i]);
				}

				for (var i = 0; i < keys.length; i++)
				{
					graph.setCellStyles(keys[i], color, groups[keys[i]]);
				}

				if (setStyleFn != null)
				{
					setStyleFn(color);
				}
				
				for (var i = 0; i < keys.length; i++)
				{
					ui.fireEvent(new mxEventObject('styleChanged', 'keys', [keys[i]],
						'values', [color], 'cells', groups[keys[i]]));
				}
			}
			finally
			{
				graph.getModel().endUpdate();
			}
		}, defaultColor || mxConstants.NONE,
		{
			install: function(apply)
			{
				this.listener = function()
				{
					var key = getKey(graph.getSelectionCell());
					var style = graph.getCellStyle(graph.getSelectionCell(), false);

					if (style != null)
					{
						apply((style[key] != null) ? style[key] :
							undefinedValue, true);
					}
				};
				
				graph.getModel().addListener(mxEvent.CHANGE, this.listener);
			},
			destroy: function()
			{
				graph.getModel().removeListener(this.listener);
			}
		}, callbackFn, hideCheckbox, defaultColorValue, null, null, title, inheritInfo);
	}
};

/**
 *
 */
BaseFormatPanel.prototype.addArrow = function(elt)
{
	var arrow = document.createElement('div');
	arrow.className = 'geAdaptiveAsset geArrow';
	arrow.style.backgroundImage = 'url(' + Editor.thinExpandImage + ')';
	elt.className = 'geStyleBtn';
	elt.appendChild(arrow);

	return arrow;
};

/**
 * Adds the given label first in the given menu button of the panel (see
 * StyleFormatPanel.addStroke, where the button has the class
 * geLabelledMenu for the layout of the label) and returns it. The label is a bdi, neither a
 * div nor a span, as the panel finds the image of the value by the first div
 * and the text of the value by the first span of the button, and a space
 * separates it from the value, so the name of the button starts with the
 * visible label (Start None) as speech input expects.
 */
BaseFormatPanel.prototype.addMenuLabel = function(menu, text)
{
	var label = document.createElement('bdi');
	label.className = 'geMenuLabel';
	mxUtils.write(label, (text != null) ? text : '');
	menu.insertBefore(document.createTextNode(' '), menu.firstChild);
	menu.insertBefore(label, menu.firstChild);

	return label;
};

/**
 * 
 */
BaseFormatPanel.prototype.addUnitInput = function(container, unit, right, width, update, step, marginTop, disableFocus, isFloat)
{
	marginTop = (marginTop != null) ? marginTop : 0;
	
	var input = document.createElement('input');
	input.style.position = 'absolute';
	input.style.left = (216 - right - width) + 'px';

	input.style.width = width + 'px';
	container.appendChild(input);
	
	var stepper = this.createStepper(input, update, step, disableFocus, null, isFloat);
	stepper.style.left = (216 - right) + 'px';
	container.appendChild(stepper);
	Format.addMixedValue(input, unit);

	return input;
};

/**
 * Returns true if the given value of a field of the given unit has the
 * unit without a number (different values; NaN and null where the handlers
 * restore such a value).
 */
Format.isMixedValue = function(value, unit)
{
	var text = mxUtils.trim((value != null) ? String(value) : '');
	unit = mxUtils.trim((unit != null) ? String(unit) : '');

	if (unit.length > 0 && text.length >= unit.length &&
		text.substring(text.length - unit.length) == unit)
	{
		text = mxUtils.trim(text.substring(0, text.length - unit.length));

		return text == '' || text == 'NaN' || text == 'null';
	}

	return false;
};

/**
 * The fields of a unit (sizes, positions, spacings) say Mixed as their
 * placeholder where the selected cells have different values: the panel
 * writes the unit without a number then (the selection state has an empty
 * value), which showed a bare "pt". The field is empty, and a value typed
 * into it applies to all cells as before. Until the user edits the field,
 * its value is still the unit without a number for the handlers of the
 * panel, so they do what they did with the bare "pt": the arrow keys and the
 * stepper change nothing (an empty value would be stepped from 0, which set
 * every cell to 1) and a typed 0 differs from the value on focus. The
 * listeners of the panel set the value on changes of the model and on
 * Escape, without a refresh of the panel, so the setter of the value of the
 * field does it. A field that was mixed when it got the focus stays mixed
 * when a handler empties it, as Tab restores a field without a number with
 * an empty value (ArrangePanel.addGeometryHandler). The field has
 * formatMixed while it is mixed.
 */
Format.addMixedValue = function(input, unit)
{
	var desc = (typeof HTMLInputElement !== 'undefined' && Object.getOwnPropertyDescriptor != null) ?
		Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value') : null;

	if (desc != null && typeof desc.get === 'function' && typeof desc.set === 'function')
	{
		// The value that the panel set while the field is mixed and the user
		// has not edited it, which the getter returns for the empty field
		var mixedValue = null;

		// The last value of the panel that was mixed, and if the field was
		// mixed when it got the focus: Tab, Enter and Escape restore a field
		// that had no number with an empty value, which keeps it mixed until
		// the focus has left it
		var lastMixedValue = null;
		var focusedMixed = false;

		mxEvent.addListener(input, 'input', function()
		{
			mixedValue = null;
		});

		mxEvent.addListener(input, 'focus', function()
		{
			focusedMixed = input.formatMixed == true;
		});

		// After the blur listeners of the panel, which are added later
		mxEvent.addListener(input, 'blur', function()
		{
			window.setTimeout(function()
			{
				if (document.activeElement != input)
				{
					focusedMixed = false;
				}
			}, 0);
		});

		Object.defineProperty(input, 'value', {configurable: true, enumerable: true,
			get: function()
			{
				var value = desc.get.call(this);

				return (value == '' && mixedValue != null) ? mixedValue : value;
			},
			set: function(value)
			{
				var restore = focusedMixed && this.formatMixed && lastMixedValue != null &&
					(value == null || String(value) == '');
				var mixed = restore || Format.isMixedValue(value, unit);
				mixedValue = (restore) ? lastMixedValue : ((mixed) ? String(value) : null);
				lastMixedValue = (mixed) ? mixedValue : lastMixedValue;
				desc.set.call(this, (mixed) ? '' : value);
				Format.setFieldMixed(this, mixed);
			}
		});
	}
};

/**
 * Shows the placeholder Mixed in the given field if mixed is true (the
 * selected cells have different values) and its placeholder of before
 * otherwise. The field has formatMixed while it is mixed. The fields of a
 * unit get it from their value (Format.addMixedValue); a field without a
 * unit (eg. the label padding) is set to an empty value and mixed by its
 * panel, which ends it when it writes a value, and its handlers change
 * nothing while it is mixed and empty.
 */
Format.setFieldMixed = function(input, mixed)
{
	if (mixed && !input.formatMixed)
	{
		input.formatPlaceholder = input.getAttribute('placeholder');
		var text = mxResources.get('mixed');

		if (text != null)
		{
			input.setAttribute('placeholder', text);
		}

		input.formatMixed = true;
	}
	else if (!mixed && input.formatMixed)
	{
		if (input.formatPlaceholder != null)
		{
			input.setAttribute('placeholder', input.formatPlaceholder);
		}
		else
		{
			input.removeAttribute('placeholder');
		}

		input.formatPlaceholder = null;
		input.formatMixed = false;
	}
};

/**
 * Keeps in formatEdited of the given field if the user changed its text
 * (typing, pasting, cutting) since it got the focus or since a handler of
 * the panel took its value (see Format.isUntouchedBlur).
 */
Format.trackFieldEdits = function(input)
{
	mxEvent.addListener(input, 'focus', function()
	{
		input.formatEdited = false;
	});

	mxEvent.addListener(input, 'input', function()
	{
		input.formatEdited = true;
	});
};

/**
 * Returns true if the given event is the focus leaving the given field (see
 * Format.trackFieldEdits) that the user did not change since it got the
 * focus or since a handler took its value. Its handler writes nothing then,
 * as the value of the field may be older than that of the cells: a change
 * of the model while the field has the focus (eg. by another user, another
 * control or Undo) does not show in the field and builds the panel again,
 * which removes the field and runs its blur, and the value of before would
 * apply to all cells, which may have different values now (Mixed). Any
 * other event takes the value (a typed value on change, a step of the
 * wheel, the stepper or the arrow keys), and the next blur is untouched.
 */
Format.isUntouchedBlur = function(input, evt)
{
	if (evt != null && evt.type == 'blur' && !input.formatEdited)
	{
		return true;
	}
	else
	{
		input.formatEdited = false;

		return false;
	}
};

/**
 * 
 */
BaseFormatPanel.prototype.addGenericInput = function(container, unit, left, width, readFn, writeFn)
{
	var graph = this.editorUi.editor.graph;
	var shown = null;

	// Text that is still the shown value is not written, as Tab or Escape
	// would add an undo step that changes nothing or round the value
	var update = function()
	{
		if (input.value != shown)
		{
			writeFn(input.value);
		}
	};

	var input = this.addUnitInput(container, unit, left, width, update);

	var listener = mxUtils.bind(this, function(sender, evt, force)
	{
		if (force || input != document.activeElement)
		{
			input.value = readFn() + unit;
			shown = input.value;
		}
	});
	
	mxEvent.addListener(input, 'keydown', function(e)
	{
		if (e.keyCode == 13)
		{
			graph.container.focus();
			mxEvent.consume(e);
		}
		else if (e.keyCode == 27)
		{
			listener(null, null, true);
			graph.container.focus();
			mxEvent.consume(e);
		}
	});
	
	graph.getModel().addListener(mxEvent.CHANGE, listener);
	this.listeners.push({destroy: function() { graph.getModel().removeListener(listener); }});
	listener();

	mxEvent.addListener(input, 'blur', update);
	mxEvent.addListener(input, 'change', update);

	return input;
};

/**
 * Returns true if the cells of the given selection state have different
 * values of the given key in their styles (the given default for none). The
 * merged style of the selection state has no value then.
 */
BaseFormatPanel.prototype.isMixedStyleValue = function(ss, key, defaultValue)
{
	if (ss.style == null || ss.style[key] == null)
	{
		var graph = this.editorUi.editor.graph;
		var first = null;

		for (var i = 0; i < ss.cells.length; i++)
		{
			var state = graph.view.getState(ss.cells[i]);
			var style = (state != null) ? state.style : graph.getCellStyle(ss.cells[i]);
			var value = String(mxUtils.getValue(style, key, defaultValue));

			if (i == 0)
			{
				first = value;
			}
			else if (value != first)
			{
				return true;
			}
		}
	}

	return false;
};

/**
 * Returns the value of the given key of the selection state for a field of
 * the unit of the panel (Format.addMixedValue): the unit without a number
 * (Mixed) for cells of different values (the given default for none), an
 * empty value for one that is not a number.
 */
BaseFormatPanel.prototype.getUnitFieldValue = function(ss, key, defaultValue)
{
	if (this.isMixedStyleValue(ss, key, defaultValue))
	{
		return ' ' + this.getUnit();
	}
	else
	{
		var tmp = parseFloat(mxUtils.getValue(ss.style, key, defaultValue));

		return (isNaN(tmp)) ? '' : this.inUnit(tmp) + ' ' + this.getUnit();
	}
};

/**
 * 
 */
BaseFormatPanel.prototype.createRelativeOption = function(label, key, width, handler, init)
{
	width = (width != null) ? width : 52;
	
	var ui = this.editorUi;
	var graph = ui.editor.graph;
	var div = this.createPanel();
	div.className = 'geFormatEntry';
	mxUtils.write(div, label);
	div.setAttribute('title', label);
	div.style.fontWeight = 'bold';

	// If the user changed the text of the field since it got the focus or
	// was last shown again (typing, pasting, cutting)
	var editedSinceShown = false;

	var update = mxUtils.bind(this, function(evt)
	{
		if (handler != null)
		{
			handler(input);
		}
		else if (evt != null && evt.type == 'blur' && !editedSinceShown)
		{
			// The focus leaving a field that the user did not change writes
			// nothing, as its value may be older than that of the cells: a
			// change of the model while the field has the focus (eg. by
			// another user, another control or Undo) does not show in it
			// and builds the panel again, which removes the field and runs
			// its blur. The field shows the cells again.
			if (listener != null)
			{
				listener(null, null, true);
			}
		}
		else
		{
			editedSinceShown = false;
			var value = parseInt(input.value);

			// A field of different values (Mixed, see the listener below)
			// that the user did not change changes nothing, and text that
			// is no number typed into it shows Mixed again
			if (isNaN(value) && input.formatMixed)
			{
				if (listener != null)
				{
					listener(null, null, true);
				}

				mxEvent.consume(evt);

				return;
			}

			value = Math.min(100, Math.max(0, (isNaN(value)) ? 100 : value));
			var cells = ui.getSelectionState().cells;
			var changed = false;

			// A value that any of the cells does not have applies to all of
			// them: the first one may have it where the cells have different
			// values, also after a step of the wheel, the stepper or the
			// arrow keys over a number typed into the Mixed field, which
			// shows the value of the step and is no longer Mixed
			for (var i = 0; i < cells.length && !changed; i++)
			{
				var state = graph.view.getState(cells[i]);
				var style = (state != null) ? state.style : graph.getCellStyle(cells[i]);
				changed = value != mxUtils.getValue(style, key, 100);
			}

			if (changed)
			{
				// Removes entry in style (assumes 100 is default for relative values)
				if (value == 100)
				{
					value = null;
				}
				
				var keys = [key];
				var values = [value];

				graph.getModel().beginUpdate();
				try
				{
					graph.setCellStyles(key, value, cells);

					// Applies the opacity to each shape as a whole so that its
					// overlapping parts do not get darker (see mxShape.isOpacityGroup)
					if (key == mxConstants.STYLE_OPACITY)
					{
						var group = (value != null) ? '1' : null;
						graph.setCellStyles(mxConstants.STYLE_OPACITY_GROUP, group, cells);
						keys.push(mxConstants.STYLE_OPACITY_GROUP);
						values.push(group);
					}

					this.editorUi.fireEvent(new mxEventObject('styleChanged', 'keys', keys,
						'values', values, 'cells', cells));
				}
				finally
				{
					graph.getModel().endUpdate();
				}
			}

			input.value = ((value != null) ? value : '100') + ' %';
		}
		
		mxEvent.consume(evt);
	});

	var input = this.addUnitInput(div, '%', 16,
		width, update, 10, 0, handler != null);
	input.setAttribute('title', label);

	if (key != null)
	{
		var listener = mxUtils.bind(this, function(sender, evt, force)
		{
			if (force || input != document.activeElement)
			{
				var ss = ui.getSelectionState();
				var tmp = parseInt(mxUtils.getValue(ss.style, key, 100));
				editedSinceShown = false;

				// Cells with different values say Mixed (the unit without a
				// number, see Format.addMixedValue), so that the stepper, the
				// arrow keys and the wheel do not set them all to one value
				input.value = (this.isMixedStyleValue(ss, key, 100)) ? ' %' :
					((isNaN(tmp)) ? '' : tmp + ' %');
			}
		});
		
		mxEvent.addListener(input, 'keydown', function(e)
		{
			if (e.keyCode == 13)
			{
				graph.container.focus();
				mxEvent.consume(e);
			}
			else if (e.keyCode == 27)
			{
				listener(null, null, true);
				graph.container.focus();
				mxEvent.consume(e);
			}
		});
		
		graph.getModel().addListener(mxEvent.CHANGE, listener);
		this.listeners.push({destroy: function() { graph.getModel().removeListener(listener); }});
		listener();
	}

	mxEvent.addListener(input, 'input', function()
	{
		editedSinceShown = true;
	});

	mxEvent.addListener(input, 'blur', update);
	mxEvent.addListener(input, 'change', update);
	
	if (init != null)
	{
		init(input);
	}

	return this.addStyleRuleHint(div, [key]);
};

/**
 * 
 */
BaseFormatPanel.prototype.addLabel = function(div, title, right, width)
{
	width = (width != null) ? width : 61;

	var label = document.createElement('div');
	mxUtils.write(label, title);
	label.setAttribute('title', title);
	label.style.position = 'absolute';
	label.style.left = (226 - right - width) + 'px';
	label.style.width = width + 'px';
	label.style.marginTop = '10px';
	label.style.display = 'flex';
	label.style.justifyContent = 'center';
	div.appendChild(label);

	return label;
};

/**
 * 
 */
BaseFormatPanel.prototype.addKeyHandler = function(input, listener)
{
	mxEvent.addListener(input, 'keydown', mxUtils.bind(this, function(e)
	{
		if (e.keyCode == 13)
		{
			this.editorUi.editor.graph.container.focus();
			mxEvent.consume(e);
		}
		else if (e.keyCode == 27)
		{
			if (listener != null)
			{
				listener(null, null, true);				
			}

			this.editorUi.editor.graph.container.focus();
			mxEvent.consume(e);
		}
	}));
};

/**
 * Adds the label menu items to the given menu and parent.
 */
BaseFormatPanel.prototype.destroy = function()
{
	if (this.listeners != null)
	{
		for (var i = 0; i < this.listeners.length; i++)
		{
			this.listeners[i].destroy();
		}
		
		this.listeners = null;
	}
};

/**
 * Adds the label menu items to the given menu and parent.
 */
ArrangePanel = function(format, editorUi, container)
{
	BaseFormatPanel.call(this, format, editorUi, container);
	this.init();
};

mxUtils.extend(ArrangePanel, BaseFormatPanel);

/**
 * Adds the label menu items to the given menu and parent.
 */
ArrangePanel.prototype.init = function()
{
	var ss = this.editorUi.getSelectionState();

	if (ss.cells.length > 0)
	{
		this.container.appendChild(this.addLayerOps(this.createPanel()));

		// Special case that adds two panels
		var geoSec = this.createCollapsibleSection(mxResources.get('size') +
			' / ' + mxResources.get('position'), false);
		this.addGeometry(geoSec.contentDiv);

		if (geoSec.contentDiv.childNodes.length > 0)
		{
			this.container.appendChild(geoSec.wrapper);
		}

		if (this.isGroupPaddingVisible(ss))
		{
			var paddingSec = this.createCollapsibleSection(mxResources.get('groupPadding'), false);
			this.addGroupPadding(paddingSec.contentDiv);
			this.container.appendChild(paddingSec.wrapper);
		}

		if (ss.edges.length > 0 && (ss.style.shape == 'link' || ss.style.shape == 'flexArrow' ||
			ss.style.shape == 'taperedArrow'))
		{
			var arrowSec = this.createCollapsibleSection(mxResources.get('arrow'), false);

			if (ss.style.shape == 'taperedArrow')
			{
				this.addTaperedArrowGeometry(arrowSec.contentDiv);
			}
			else
			{
				this.addArrowGeometry(arrowSec.contentDiv);
			}

			this.container.appendChild(arrowSec.wrapper);
		}

		if (ss.edges.length == 1)
		{
			var edge = ss.edges[0];
			var graph = this.editorUi.editor.graph;
			var title = '';

			if (graph.model.getTerminal(edge, true) == null)
			{
				title = mxResources.get('linestart');
			}

			if (graph.model.getTerminal(edge, false) == null)
			{
				title += ((title.length > 0) ? ' / ' : '') +
					mxResources.get('lineend');
			}

			// Only when the edge is selected on its own: with a shape also
			// selected the line start/end inputs are blanked (see addEdgeGeometry),
			// which would leave just an empty section title
			if (title.length > 0 && ss.cells.length == 1)
			{
				var edgeGeoSec = this.createCollapsibleSection(title, false);
				edgeGeoSec.contentDiv.style.paddingBottom = '10px';
				this.addEdgeGeometry(edgeGeoSec.contentDiv);
				this.container.appendChild(edgeGeoSec.wrapper);
			}

			var edgeGeo = graph.getCellGeometry(edge);

			if (ss.cells.length == 1 && edgeGeo != null &&
				edgeGeo.points != null && edgeGeo.points.length > 0)
			{
				var waypointsSec = this.createCollapsibleSection(mxResources.get('waypoints'), true);
				this.addEdgeWaypoints(waypointsSec.contentDiv, edge);
				this.container.appendChild(waypointsSec.wrapper);
			}
		}

		// Direction of an edge: which side a self-loop sits on (dropdown) plus the
		// reverse/turn button that inverts the edge direction. Not collapsible as
		// it mostly has a single row (like Flip and Align).
		if (ss.vertices.length == 0 && ss.edges.length > 0 && !ss.containsLabel)
		{
			var dirSec = this.createPanel();
			dirSec.appendChild(this.createTitle(mxResources.get('direction')));
			var dirPanel = document.createElement('div');

			// Reverse/turn button on top, then the loop direction dropdown
			this.addEdgeTurn(dirPanel);

			if (ss.edges.length == 1)
			{
				var loopEdge = ss.edges[0];
				var loopModel = this.editorUi.editor.graph.model;

				if (loopModel.getTerminal(loopEdge, true) != null &&
					loopModel.getTerminal(loopEdge, true) == loopModel.getTerminal(loopEdge, false))
				{
					this.addLoopDirection(dirPanel);
				}
			}

			dirSec.appendChild(dirPanel);
			this.container.appendChild(dirSec);
		}

		// Rotation (vertices); the edge reverse/turn lives in the direction section
		// above, so this is hidden when addAngle would leave it empty
		if (!ss.containsLabel || ss.edges.length == 0)
		{
			var angleSec = this.createCollapsibleSection(mxResources.get('rotation'), true);
			this.addStyleRuleHint(angleSec.wrapper.firstChild, [mxConstants.STYLE_ROTATION]);
			var anglePanel = this.addAngle(this.createPanel());
			angleSec.contentDiv.appendChild(anglePanel);

			if (anglePanel.childNodes.length > 0)
			{
				this.container.appendChild(angleSec.wrapper);
			}
		}

		if (!ss.containsLabel)
		{
			this.container.appendChild(this.addFlip(this.createPanel()));
		}

		this.container.appendChild(this.addAlign(this.createPanel()));

		if (ss.vertices.length > 1 && !ss.cell && !ss.row)
		{
			this.container.appendChild(this.addDistribute(this.createPanel()));
		}

		var tablePanel = this.addTable(this.createPanel());
		var tableSec = this.createCollapsibleSection(mxResources.get('table'), true);
		tableSec.contentDiv.appendChild(tablePanel);
		this.container.appendChild(tableSec.wrapper);
		this.syncCollapsibleVisibility(tableSec.wrapper, tablePanel);
	}

	// Allows to lock/unload button to be added
	this.container.appendChild(this.addGroupOps(this.createPanel()));
};

/**
 * 
 */
ArrangePanel.prototype.addTable = function(div)
{
	var ui = this.editorUi;
	var editor = ui.editor;
	var graph = editor.graph;
	var ss = ui.getSelectionState();
	var panel = document.createElement('div');
	panel.style.position = 'relative';
	panel.style.paddingLeft = '0px';
	panel.style.borderWidth = '0px';
	panel.style.width = '220px';
	panel.className = 'geToolbarContainer';

	var cell = ss.vertices[0];

	if (graph.getSelectionCount() > 1)
	{
		if (graph.isTableCell(cell))
		{
			cell = graph.model.getParent(cell);
		}

		if (graph.isTableRow(cell))
		{
			cell = graph.model.getParent(cell);
		}
	}

	var isTable = ss.table || ss.row || ss.cell;
	var isStack = graph.isStack(cell) ||
		graph.isStackChild(cell);

	var tableForCheck = cell;

	if (tableForCheck != null && graph.isTableCell(tableForCheck))
	{
		tableForCheck = graph.model.getParent(tableForCheck);
	}

	if (tableForCheck != null && graph.isTableRow(tableForCheck))
	{
		tableForCheck = graph.model.getParent(tableForCheck);
	}

	var emptyTable = !isStack && tableForCheck != null &&
		graph.model.getChildCount(tableForCheck) === 0;

	var showCols = isTable;
	var showRows = isTable;

	if (isStack)
	{
		var style = (graph.isStack(cell)) ? ss.style :
			graph.getCellStyle(graph.model.getParent(cell));

		showRows = style['horizontalStack'] == '0';
		showCols = !showRows;
	}

	var btns = [];

	if (showCols)
	{
		btns = btns.concat([
			ui.addButton(Editor.addColumnLeftImage, mxResources.get('insertColumnBefore'),
			mxUtils.bind(this, function()
			{
				try
				{
					if (isStack)
					{
						graph.insertLane(cell, true);
					}
					else
					{
						graph.insertTableColumn(cell, true);
					}
				}
				catch (e)
				{
					ui.handleError(e);
				}
			}), panel),
			ui.addButton(Editor.addColumnRightImage, mxResources.get('insertColumnAfter'),
			mxUtils.bind(this, function()
			{
				try
				{
					if (isStack)
					{
						graph.insertLane(cell, false);
					}
					else
					{
						graph.insertTableColumn(cell, false);
					}
				}
				catch (e)
				{
					ui.handleError(e);
				}
			}), panel),
			ui.addButton(Editor.removeColumnImage, mxResources.get('deleteColumn'),
			mxUtils.bind(this, function()
			{
				try
				{
					if (isStack)
					{
						graph.deleteLane(cell);
					}
					else
					{
						graph.deleteTableColumn(cell);
					}
				}
				catch (e)
				{
					ui.handleError(e);
				}
			}), panel)]);

		if (emptyTable)
		{
			btns[btns.length - 3].setAttribute('disabled', 'disabled');
			btns[btns.length - 2].setAttribute('disabled', 'disabled');
		}
	}

	if (showRows)
	{
		btns = btns.concat([ui.addButton(Editor.addRowAboveImage, mxResources.get('insertRowBefore'),
			mxUtils.bind(this, function()
			{
				try
				{
					if (isStack)
					{
						graph.insertLane(cell, true);
					}
					else
					{
						graph.insertTableRow(cell, true);
					}
				}
				catch (e)
				{
					ui.handleError(e);
				}
			}), panel),
			ui.addButton(Editor.addRowBelowImage, mxResources.get('insertRowAfter'),
			mxUtils.bind(this, function()
			{
				try
				{
					if (isStack)
					{
						graph.insertLane(cell, false);
					}
					else
					{
						graph.insertTableRow(cell, false);
					}
				}
				catch (e)
				{
					ui.handleError(e);
				}
			}), panel),
			ui.addButton(Editor.removeRowImage, mxResources.get('deleteRow'),
			mxUtils.bind(this, function()
			{
				try
				{
					if (isStack)
					{
						graph.deleteLane(cell);
					}
					else
					{
						graph.deleteTableRow(cell);
					}
				}
				catch (e)
				{
					ui.handleError(e);
				}
			}), panel)]);
	}

	if (btns.length > 0)
	{
		div.appendChild(panel);

		if (btns.length > 3)
		{
			btns[2].style.marginRight = '10px';
		}

		var count = 0;

		if (ss.mergeCell != null)
		{
			count += this.addActions(div, ['mergeCells']);
		}
		else if (ss.style['colspan'] > 1 || ss.style['rowspan'] > 1)
		{
			count += this.addActions(div, ['unmergeCells']);
		}

		if (count > 0)
		{
			panel.style.paddingBottom = '2px';
		}

		// Collapsed borders for the tables of the selected cells
		var tables = (isStack) ? [] : this.getSelectedTables();

		if (tables.length > 0)
		{
			div.appendChild(this.createCellOption(mxResources.get('collapsedBorders'),
				'tableRender', null, 'collapsed', 'null', null, null, null, tables));
			div.appendChild(this.createTableStripesOption(mxResources.get('rowStripes'),
				'evenRowColor', tables));
			div.appendChild(this.createTableStripesOption(mxResources.get('columnStripes'),
				'evenColumnColor', tables));
		}
	}
	else
	{
		div.style.display = 'none';
	}
	
	return div;
};

/**
 * Default color for new table stripes.
 */
ArrangePanel.prototype.defaultStripeColor = 'light-dark(#F5F5F5, #2A2A2A)';

/**
 * Returns a color option for the given striping key (evenRowColor or
 * evenColumnColor) of the given tables. The striping is painted by the
 * table shape below the fills of the rows and cells (see TableShape).
 */
ArrangePanel.prototype.createTableStripesOption = function(label, key, tables)
{
	var ui = this.editorUi;
	var graph = ui.editor.graph;

	return this.createColorOption(label, function()
	{
		return mxUtils.getValue(graph.getCurrentCellStyle(tables[0]),
			key, mxConstants.NONE);
	}, function(color)
	{
		graph.getModel().beginUpdate();
		try
		{
			graph.setCellStyles(key, color, tables);
			ui.fireEvent(new mxEventObject('styleChanged', 'keys', [key],
				'values', [color], 'cells', tables));
		}
		finally
		{
			graph.getModel().endUpdate();
		}
	}, this.defaultStripeColor,
	{
		install: function(apply)
		{
			this.listener = function()
			{
				apply();
			};

			graph.getModel().addListener(mxEvent.CHANGE, this.listener);
		},
		destroy: function()
		{
			graph.getModel().removeListener(this.listener);
		}
	}, null, null, this.defaultStripeColor);
};

/**
 * Returns the table shapes of the selected tables, rows and cells.
 */
ArrangePanel.prototype.getSelectedTables = function()
{
	var graph = this.editorUi.editor.graph;
	var cells = this.editorUi.getSelectionState().cells;
	var tables = [];

	for (var i = 0; i < cells.length; i++)
	{
		var cell = cells[i];

		if (graph.isTableCell(cell))
		{
			cell = graph.model.getParent(cell);
		}

		if (graph.isTableRow(cell))
		{
			cell = graph.model.getParent(cell);
		}

		if (graph.isTable(cell) && mxUtils.indexOf(tables, cell) < 0 &&
			graph.getCurrentCellStyle(cell)[mxConstants.STYLE_SHAPE] == 'table')
		{
			tables.push(cell);
		}
	}

	return tables;
};

/**
 *
 */
ArrangePanel.prototype.addLayerOps = function(div)
{
	this.addActions(div, ['toFront', 'toBack']);
	this.addActions(div, ['bringForward', 'sendBackward']);
	
	return div;
};

/**
 * 
 */
ArrangePanel.prototype.addGroupOps = function(div)
{
	var ui = this.editorUi;
	var graph = ui.editor.graph;
	var ss = ui.getSelectionState();

	var count = this.addActions(div, ['group', 'ungroup']) +
		this.addActions(div, ['removeFromGroup']) +
		this.addActions(div, ['editLayout', 'editOutline']);

	if (!ss.cell && !ss.row)
	{
		count += this.addActions(div, ['copySize', 'pasteSize', 'swap']);
	}

	var resetSelect = document.createElement('select');
	resetSelect.style.position = 'relative';
	resetSelect.className = 'geFullWidthElement';
	resetSelect.style.marginBottom = '2px';

	var ops = [{label: mxResources.get('reset') + '...', action: 'reset'},
		{label: mxResources.get('waypoints'), action: 'clearWaypoints'},
		{label: mxResources.get('labelPositions'), action: 'resetLabelPositions'},
		{label: mxResources.get('connectionPoints'), action: 'clearAnchors'}];

	for (var i = 0; i < ops.length; i++)
	{
		var action = this.editorUi.actions.get(ops[i].action);

		if (action == null || action.enabled)
		{
			var option = document.createElement('option');
			option.setAttribute('value', ops[i].action);
			option.setAttribute('title', ops[i].label +
				((action != null && action.shortcut != null) ?
					' (' + action.shortcut + ')' : ''));
			mxUtils.write(option, ops[i].label);
			resetSelect.appendChild(option);
		}
	}

	if (resetSelect.children.length > 1)
	{
		resetSelect.value = 'reset';
		div.appendChild(resetSelect);
		mxUtils.br(div);
		count++;

		mxEvent.addListener(resetSelect, 'change', mxUtils.bind(this, function(evt)
		{
			var action = this.editorUi.actions.get(resetSelect.value);
			resetSelect.value = 'reset';

			if (action != null)
			{
				action.funct();
			}
		}));
	}

	count += this.addActions(div, ['lockUnlock']);

	if (ss.vertices.length == 1 && ss.edges.length == 0)
	{
		if (graph.getOpposites(graph.getEdges(ss.vertices[0]),
			ss.vertices[0]).length > 0)
		{
			count += this.addActions(div, ['explore']);
		}
	}

	if (count == 0)
	{
		div.style.display = 'none';
	}
	
	return div;
};

/**
 * 
 */
ArrangePanel.prototype.addAlign = function(div)
{
	var ui = this.editorUi;
	var ss = ui.getSelectionState();
	var graph = ui.editor.graph;
	div.appendChild(this.createTitle(mxResources.get('align')));
	
	if (ss.vertices.length > 1)
	{
		var stylePanel = document.createElement('div');
		stylePanel.className = 'geToolbarContainer';

		// The omnibox offers the action of a button once, as the action
		// (see Menus.setItemAction)
		var addAlign = function(image, key, align, action)
		{
			var elt = ui.addButton(image, mxResources.get(key),
				function() { graph.alignCells(align); }, stylePanel);
			elt.omniboxAction = action;

			return elt;
		};

		addAlign(Editor.alignHorizontalLeftImage, 'left', mxConstants.ALIGN_LEFT,
			'alignCellsLeft').style.marginLeft = '6px';
		addAlign(Editor.alignHorizontalCenterImage, 'center', mxConstants.ALIGN_CENTER,
			'alignCellsCenter');
		addAlign(Editor.alignHorizontalRightImage, 'right', mxConstants.ALIGN_RIGHT,
			'alignCellsRight');
		
		addAlign(Editor.alignVerticalTopImage, 'top', mxConstants.ALIGN_TOP,
			'alignCellsTop').style.marginLeft = '12px';
		addAlign(Editor.alignVerticalMiddleImage, 'middle', mxConstants.ALIGN_MIDDLE,
			'alignCellsMiddle');
		addAlign(Editor.alignVerticalBottomImage, 'bottom', mxConstants.ALIGN_BOTTOM,
			'alignCellsBottom');
		div.appendChild(stylePanel);
	}

	this.addActions(div, ['snapToGrid']);
	
	return div;
};

/**
 * 
 */
ArrangePanel.prototype.addFlip = function(div)
{
	var ui = this.editorUi;
	var editor = ui.editor;
	var graph = editor.graph;
	var ss = this.editorUi.getSelectionState();
	div.appendChild(this.createTitle(mxResources.get('flip')));

	var btn = mxUtils.button(mxResources.get('horizontal'), function(evt)
	{
		graph.flipCells(ss.cells, true);
	})
	
	btn.setAttribute('title', mxResources.get('horizontal'));
	btn.style.width = '104px';
	btn.style.marginRight = '2px';
	div.appendChild(btn);
	
	var btn = mxUtils.button(mxResources.get('vertical'), function(evt)
	{
		graph.flipCells(ss.cells, false);
	})

	btn.setAttribute('title', mxResources.get('vertical'));
	btn.style.width = '104px';
	div.appendChild(btn);

	return div;
};

/**
 * Adds a direction selector for self-loops, choosing which side of the vertex
 * the loop sits on. It drives the loop geometry directly - re-routing the loop
 * to the chosen side via getLoopAroundPoints - rather than STYLE_DIRECTION,
 * which is ignored once a loop carries inner waypoints; the displayed value is
 * read back from the loop's actual position. For fixed-anchor shapes (lifeline
 * spine / horizontal backbone) only the two sides perpendicular to the line are
 * offered, since the others are not meaningful there.
 */
ArrangePanel.prototype.addLoopDirection = function(div)
{
	var ui = this.editorUi;
	var graph = ui.editor.graph;
	var ss = ui.getSelectionState();
	var edge = ss.edges[0];
	var state = graph.view.getState(edge);

	if (state == null)
	{
		return div;
	}

	var select = document.createElement('select');
	select.className = 'geFullWidthElement';
	select.style.boxSizing = 'border-box';
	// Overrides the absolute positioning of .geFormatSection select so the
	// dropdown keeps flow height and the next section divider is pushed down
	select.style.position = 'relative';
	select.setAttribute('title', mxResources.get('direction'));

	// A fixed-anchor perimeter only supports the two sides perpendicular to its
	// line (vertical spine -> east/west, horizontal backbone -> north/south)
	var axis = graph.getLoopFixedAxis(state);
	var dirs = (axis == 'x') ? [mxConstants.DIRECTION_EAST, mxConstants.DIRECTION_WEST] :
		(axis == 'y') ? [mxConstants.DIRECTION_NORTH, mxConstants.DIRECTION_SOUTH] :
		[mxConstants.DIRECTION_NORTH, mxConstants.DIRECTION_EAST,
			mxConstants.DIRECTION_SOUTH, mxConstants.DIRECTION_WEST];

	for (var i = 0; i < dirs.length; i++)
	{
		var option = document.createElement('option');
		option.setAttribute('value', dirs[i]);
		mxUtils.write(option, mxResources.get(dirs[i]));
		select.appendChild(option);
	}

	// Reads the current side back from the loop's actual geometry so the value
	// matches the visible position (STYLE_DIRECTION is dead/inverted for the
	// inner-waypoint loops this control routes)
	var cur = this.getLoopDirection(state);
	select.value = (mxUtils.indexOf(dirs, cur) >= 0) ? cur : dirs[0];

	mxEvent.addListener(select, 'change', mxUtils.bind(this, function()
	{
		this.setLoopDirection(edge, select.value);
		ui.fireEvent(new mxEventObject('styleChanged', 'keys', [mxConstants.STYLE_DIRECTION],
			'values', [select.value], 'cells', ss.cells));
	}));

	// Drops the dropdown onto its own line below the button, matching the
	// spacing between the two edge buttons (white-space: nowrap needs the break)
	if (div.firstChild != null)
	{
		mxUtils.br(div);
		select.style.marginTop = '2px';
	}

	div.appendChild(select);

	return div;
};

/**
 * Returns the side a self-loop currently sits on (a mxConstants.DIRECTION_*),
 * derived from the loop body's position relative to the source centre, or null.
 */
ArrangePanel.prototype.getLoopDirection = function(state)
{
	var source = (state != null) ? state.getVisibleTerminalState(true) : null;
	var pts = (state != null) ? state.absolutePoints : null;

	if (source == null || pts == null || pts.length < 3)
	{
		return null;
	}

	// Mean of the inner (non-terminal) points = the loop body's far side
	var mx = 0, my = 0, n = 0;

	for (var i = 1; i < pts.length - 1; i++)
	{
		if (pts[i] != null)
		{
			mx += pts[i].x;
			my += pts[i].y;
			n++;
		}
	}

	if (n == 0)
	{
		return null;
	}

	var dx = (mx / n) - source.getCenterX();
	var dy = (my / n) - source.getCenterY();

	return (Math.abs(dx) >= Math.abs(dy)) ?
		((dx >= 0) ? mxConstants.DIRECTION_EAST : mxConstants.DIRECTION_WEST) :
		((dy >= 0) ? mxConstants.DIRECTION_SOUTH : mxConstants.DIRECTION_NORTH);
};

/**
 * Re-routes the given self-loop so it sits on the chosen side, by feeding a
 * point just outside that side to the perimeter-aware getLoopAroundPoints and
 * committing the result as inner waypoints.
 */
ArrangePanel.prototype.setLoopDirection = function(edge, dir)
{
	var graph = this.editorUi.editor.graph;
	var state = graph.view.getState(edge);
	var source = (state != null) ? state.getVisibleTerminalState(true) : null;

	if (source == null)
	{
		return;
	}

	// A point just outside the chosen side (in scaled coordinates) drives the
	// perimeter-aware loop placement
	var off = 2 * graph.gridSize * graph.view.scale;
	var cx = source.getCenterX();
	var cy = source.getCenterY();
	var p = (dir == mxConstants.DIRECTION_EAST) ? new mxPoint(source.x + source.width + off, cy) :
		(dir == mxConstants.DIRECTION_WEST) ? new mxPoint(source.x - off, cy) :
		(dir == mxConstants.DIRECTION_NORTH) ? new mxPoint(cx, source.y - off) :
		new mxPoint(cx, source.y + source.height + off);

	var loop = graph.getLoopAroundPoints(state, p);

	if (loop != null)
	{
		loop = graph.keepLoopOutsideShape(state, loop);

		graph.getModel().beginUpdate();
		try
		{
			var geo = graph.getCellGeometry(edge);

			if (geo != null)
			{
				geo = geo.clone();
				geo.points = loop;
				graph.getModel().setGeometry(edge, geo);
			}

			graph.setCellStyles(mxConstants.STYLE_EDGE, 'orthogonalEdgeStyle', [edge]);
			graph.setCellStyles('innerLoopWaypoints', '1', [edge]);
		}
		finally
		{
			graph.getModel().endUpdate();
		}
	}
};

/**
 * Adds the reverse/turn button for an edge selection (and a rotate-by-90
 * button for fully unconnected edges, issue #5076).
 */
ArrangePanel.prototype.addEdgeTurn = function(div)
{
	var ui = this.editorUi;
	var ss = ui.getSelectionState();
	var turnAction = ui.actions.get('turn');

	var btn = mxUtils.button(mxResources.get('reverse'), function(evt)
	{
		turnAction.funct(evt);
	});
	btn.setAttribute('title', mxResources.get('reverse') +
		((turnAction.shortcut != null) ? ' (' + turnAction.shortcut + ')' : ''));
	btn.className = 'geFullWidthElement';

	// Each control sits on its own line (the section uses white-space: nowrap,
	// so inline elements would otherwise sit side by side and overflow off-panel)
	if (div.firstChild != null)
	{
		mxUtils.br(div);
		btn.style.marginTop = '2px';
	}

	div.appendChild(btn);

	// Separate rotate-by-90 button for fully unconnected edges (issue #5076)
	if (!ss.connectedEdges)
	{
		mxUtils.br(div);

		var rotateBtn = mxUtils.button(mxResources.get('turn'), function(evt)
		{
			ui.actions.get('rotateEdge').funct(evt);
		});
		rotateBtn.setAttribute('title', mxResources.get('turn'));
		rotateBtn.className = 'geFullWidthElement';
		rotateBtn.style.marginTop = '2px';
		div.appendChild(rotateBtn);
	}

	return div;
};

/**
 * 
 */
ArrangePanel.prototype.addDistribute = function(div)
{
	var ui = this.editorUi;
	var editor = ui.editor;
	var graph = editor.graph;
	
	div.appendChild(this.createTitle(mxResources.get('distribute')));

	var btn = mxUtils.button(mxResources.get('horizontal'), function(evt)
	{
		graph.distributeCells(true, null, cb.checked);
	})
	
	btn.setAttribute('title', mxResources.get('horizontal'));
	btn.style.width = '104px';
	btn.style.marginRight = '2px';
	div.appendChild(btn);
	
	var btn = mxUtils.button(mxResources.get('vertical'), function(evt)
	{
		graph.distributeCells(false, null, cb.checked);
	})
	
	btn.setAttribute('title', mxResources.get('vertical'));
	btn.style.width = '104px';
	div.appendChild(btn);
	
	mxUtils.br(div);

	var panel = document.createElement('div');
	panel.style.margin = '6px 0 0 0';
	panel.style.display = 'flex';
	panel.style.justifyContent = 'center';
	panel.style.alignItems = 'center';

	var cb = document.createElement('input');
	cb.setAttribute('type', 'checkbox');
	cb.setAttribute('id', 'spacingCheckbox');
	cb.setAttribute('title', mxResources.get('spacing'));
	cb.style.margin = '0 6px 0 0';
	panel.appendChild(cb);

	var label = document.createElement('label');
	label.style.verticalAlign = 'top';
	label.setAttribute('for', 'spacingCheckbox');
	label.setAttribute('title', mxResources.get('spacing'));
	label.style.userSelect = 'none';
	mxUtils.write(label, mxResources.get('spacing'));
	panel.appendChild(label);
	div.appendChild(panel);

	return div;
};

/**
 * 
 */
ArrangePanel.prototype.addAngle = function(div)
{
	var ui = this.editorUi;
	var editor = ui.editor;
	var graph = editor.graph;
	var ss = ui.getSelectionState();

	var span = document.createElement('div');
	span.style.position = 'absolute';
	span.style.marginTop = '4px';
	span.style.width = '70px';
	span.style.fontWeight = 'bold';
	div.style.minHeight = '20px';
	
	var input = null;
	var update = null;
	var btn = null;
	
	if (ss.rotatable && !ss.table && !ss.row && !ss.cell)
	{
		mxUtils.write(span, mxResources.get('angle'));
		span.setAttribute('title', mxResources.get('angle'));
		div.appendChild(span);
		
		input = this.addUnitInput(div, '°', 16, 52, function()
		{
			update.apply(this, arguments);
		});
		input.setAttribute('title', mxResources.get('angle'));

		mxUtils.br(div);
	}

	// The edge reverse/turn button is rendered in the direction section
	// (addEdgeTurn); here it is only for selections that include a vertex.
	if (!ss.containsLabel && ss.vertices.length > 0)
	{
		var label = (ss.edges.length > 0) ?
			mxResources.get('turn') + ' / ' + mxResources.get('reverse') :
			mxResources.get('turn');

		btn = mxUtils.button(label, function(evt)
		{
			ui.actions.get('turn').funct(evt);
		})

		btn.setAttribute('title', label + ' (' + this.editorUi.actions.get('turn').shortcut + ')');
		btn.className = 'geFullWidthElement';
		div.appendChild(btn);

		if (input != null)
		{
			btn.style.marginTop = '10px';
		}
	}
	
	if (input != null)
	{
		var listener = mxUtils.bind(this, function(sender, evt, force)
		{
			if (force || document.activeElement != input)
			{
				ss = ui.getSelectionState();
				var tmp = parseFloat(mxUtils.getValue(ss.style, mxConstants.STYLE_ROTATION, 0));

				// A stored negative angle (eg. of an older file) as the same
				// turn between 0 and 360, as the field stores it, and none for
				// one that is not a finite number (eg. Infinity), and Mixed for
				// cells of different angles
				input.value = (this.isMixedStyleValue(ss, mxConstants.STYLE_ROTATION, 0)) ? '°' :
					((isFinite(tmp)) ? mxUtils.normalizeAngle(tmp)  + '°' : '');
			}
		});
	
		update = this.installInputHandler(input, mxConstants.STYLE_ROTATION, 0, 0, 360, '°', null, true);
		this.addKeyHandler(input, listener);
	
		graph.getModel().addListener(mxEvent.CHANGE, listener);
		this.listeners.push({destroy: function() { graph.getModel().removeListener(listener); }});
		listener();
	}

	return div;
};

/**
 *
 */
BaseFormatPanel.prototype.getUnit = function(prefix)
{
	var unit = this.editorUi.editor.graph.view.unit;
	var retUnit = '';
	
	switch(unit)
	{
		case mxConstants.POINTS:
			retUnit = 'pt';
			break;
		case mxConstants.INCHES:
			retUnit = '"';
			break;
		case mxConstants.MILLIMETERS:
			retUnit = 'mm';
			break;
		case mxConstants.METERS:
			retUnit = 'm';
			break;
		case mxConstants.CENTIMETERS:
			retUnit = 'cm';
	}

	return (prefix? prefix : '') + retUnit;
};

/**
 * 
 */
BaseFormatPanel.prototype.inUnit = function(pixels)
{
	return this.editorUi.editor.graph.view.formatUnitText(pixels);
};

/**
 * 
 */
BaseFormatPanel.prototype.fromUnit = function(value)
{
	var unit = this.editorUi.editor.graph.view.unit;
	
	switch(unit)
	{
		case mxConstants.POINTS:
			return value;
		case mxConstants.INCHES:
			return value * mxConstants.PIXELS_PER_INCH;
		case mxConstants.MILLIMETERS:
			return value * mxConstants.PIXELS_PER_MM;
		case mxConstants.METERS:
			return value * mxConstants.PIXELS_PER_MM * 1000;
		case mxConstants.CENTIMETERS:
			return value * mxConstants.PIXELS_PER_MM * 10;
	}
};

BaseFormatPanel.prototype.isFloatUnit = function()
{
	// Points are 0.1px-precision too, so all units parse as float
	return true;
};

/**
 * 
 */
BaseFormatPanel.prototype.getUnitStep = function()
{
	var unit = this.editorUi.editor.graph.view.unit;
	
	switch(unit)
	{
		case mxConstants.POINTS:
			return 1;
		case mxConstants.INCHES:
			return 0.1;
		case mxConstants.MILLIMETERS:
			return 0.5;
		case mxConstants.METERS:
			return 0.001;
		case mxConstants.CENTIMETERS:
			return 0.1;
	}
};

/**
 * 
 */
ArrangePanel.prototype.addGeometry = function(container)
{
	var panel = this;
	var ui = this.editorUi;
	var graph = ui.editor.graph;
	var model = graph.getModel();
	var rect = ui.getSelectionState();

	// transparentBounds cells store their geometry pinned at (0,0,0,0) and derive
	// their visible box from their children, so position and size are shown
	// read-only using the derived bounds rather than the stored geometry.
	var transparent = rect.vertices.length == 1 && rect.edges.length == 0 &&
		graph.isTransparentBounds(rect.vertices[0]);

	// Visible bounds of the selected transparentBounds cell in parent coordinates
	// (matching the position/size convention of the editable inputs).
	var getTransparentRect = function()
	{
		var cell = rect.vertices[0];
		var local = graph.getTransparentBounds(cell);
		var cellGeo = graph.getCellGeometry(cell);

		return (local != null && cellGeo != null) ? new mxRectangle(
			cellGeo.x + local.x, cellGeo.y + local.y,
			local.width, local.height) : null;
	};

	var div = this.createPanel();
	div.style.height = '60px';
		
	var span = document.createElement('div');
	span.className = 'geStyleLabel';
	span.style.position = 'absolute';
	span.style.fontWeight = 'bold';
	span.style.marginTop = '4px';
	span.style.maxWidth = '50px';
	mxUtils.write(span, mxResources.get('size'));
	span.setAttribute('title', mxResources.get('size'));
	div.appendChild(span);

	var widthUpdate, heightUpdate, leftUpdate, topUpdate;
	var width = this.addUnitInput(div, this.getUnit(), 87, 52, function()
	{
		widthUpdate.apply(this, arguments);
	}, this.getUnitStep(), null, null, this.isFloatUnit());
	width.setAttribute('title', mxResources.get('width'));
	var height = this.addUnitInput(div, this.getUnit(), 16, 52, function()
	{
		heightUpdate.apply(this, arguments);
	}, this.getUnitStep(), null, null, this.isFloatUnit());
	height.setAttribute('title', mxResources.get('height'));
	
	var autosizeBtn = document.createElement('div');
	autosizeBtn.style.backgroundImage = 'url(' + Editor.autosizeImage + ')';
	autosizeBtn.className = 'geButton';
	autosizeBtn.style.margin = '0';
	autosizeBtn.style.width = '21px';
	autosizeBtn.style.height = '21px';
	autosizeBtn.style.left = '52px';
	autosizeBtn.setAttribute('title', mxResources.get('autosize'));

	mxEvent.addListener(autosizeBtn, 'click', function()
	{
		ui.actions.get('autosize').funct();
	});

	ui.initKeyboardButton(autosizeBtn);
	div.appendChild(autosizeBtn);
	
	if (rect.row)
	{
		width.style.visibility = 'hidden';
		width.nextSibling.style.visibility = 'hidden';
	}
	else
	{
		this.addLabel(div, mxResources.get('width'), 87, 64).style.marginTop = '0px';
	}
	
	this.addLabel(div, mxResources.get('height'), 16, 64).style.marginTop = '0px';
	mxUtils.br(div);

	var wrapper = document.createElement('div');
	wrapper.className = 'geFormatEntry';
	wrapper.style.marginTop = '14px';
	var opt = this.createCellOption(mxResources.get('constrainProportions'),
		mxConstants.STYLE_ASPECT, null, 'fixed', 'null');
	opt.className = 'geFullWidthElement';
	wrapper.appendChild(opt);
		
	if (!rect.cell && !rect.row)
	{
		div.appendChild(wrapper);
	}
	else
	{
		autosizeBtn.style.visibility = 'hidden';
	}
	
	var constrainCheckbox = opt.getElementsByTagName('input')[0];
	this.addKeyHandler(width, listener);
	this.addKeyHandler(height, listener);
	
	widthUpdate = this.addGeometryHandler(width, function(geo, value, cell)
	{
		value = Math.max(1, panel.fromUnit(value));
		
		if (graph.isTableCell(cell))
		{
			graph.setTableColumnWidth(cell, value - geo.width, true);
			
			// Blocks processing in caller
			return true;
		}
		else if (geo.width > 0)
		{
			if (constrainCheckbox.checked)
			{
				geo.height = Math.round((geo.height * value * 100) / geo.width) / 100;
			}
			
			geo.width = value;
		}
	});
	heightUpdate = this.addGeometryHandler(height, function(geo, value, cell)
	{
		value = Math.max(1, panel.fromUnit(value));
		
		if (graph.isTableCell(cell))
		{
			cell = model.getParent(cell);
		}
		
		if (graph.isTableRow(cell))
		{
			graph.setTableRowHeight(cell, value - geo.height);
			
			// Blocks processing in caller
			return true;
		}
		else if (geo.height > 0)
		{
			if (constrainCheckbox.checked)
			{
				geo.width = Math.round((geo.width  * value * 100) / geo.height) / 100;
			}
			
			geo.height = value;
		}
	});
	
	if (rect.resizable || rect.row || rect.cell || transparent)
	{
		container.appendChild(div);
	}

	var div2 = this.createPanel();
	div2.style.paddingBottom = '30px';

	// Size and position read as a single block, so the divider between them
	// (the position section's top border) is removed.
	div2.style.borderTop = 'none';

	var span = document.createElement('div');
	span.style.position = 'absolute';
	span.style.width = '70px';
	span.style.marginTop = '0px';
	span.style.fontWeight = 'bold';
	mxUtils.write(span, mxResources.get('position'));
	span.setAttribute('title', mxResources.get('position'));
	div2.appendChild(span);

	var left = this.addUnitInput(div2, this.getUnit(), 87, 52, function()
	{
		leftUpdate.apply(this, arguments);
	}, this.getUnitStep(), null, null, this.isFloatUnit());
	var top = this.addUnitInput(div2, this.getUnit(), 16, 52, function()
	{
		topUpdate.apply(this, arguments);
	}, this.getUnitStep(), null, null, this.isFloatUnit());

	mxUtils.br(div2);

	// Position and size are derived from the children for transparentBounds cells,
	// so the inputs are read-only and the steppers, autosize and constrain
	// proportions options are hidden. The border around the children is set in
	// the group padding section (addGroupPadding).
	if (transparent)
	{
		var roInputs = [width, height, left, top];

		for (var i = 0; i < roInputs.length; i++)
		{
			roInputs[i].setAttribute('readonly', 'readonly');
			mxUtils.setOpacity(roInputs[i], 60);

			if (roInputs[i].nextSibling != null)
			{
				roInputs[i].nextSibling.style.visibility = 'hidden';
			}
		}

		autosizeBtn.style.visibility = 'hidden';
		wrapper.style.display = 'none';

		// Drops the now-empty space left by the hidden constrain-proportions row.
		div.style.height = '42px';
	}

	var coordinateLabels = true;
	var dx = null;
	var dy = null;

	if (rect.movable)
	{
		if (rect.edges.length == 0 && rect.vertices.length == 1)
		{
			var geo = graph.getCellGeometry(rect.vertices[0]);

			if (geo != null && geo.relative)
			{
				mxUtils.br(div2);

				var span = document.createElement('div');
				span.style.position = 'absolute';
				span.style.width = '70px';
				span.style.marginTop = '0px';
				mxUtils.write(span, mxResources.get('relative'));
				span.setAttribute('title', mxResources.get('relative'));
				div2.appendChild(span);

				dx = this.addGenericInput(div2, ' %', 87, 52, function()
				{
					return (Math.round(geo.x * 1000) / 10);
				}, function(value)
				{
					value = parseFloat(value) / 100;
					var current = graph.getCellGeometry(rect.vertices[0]);

					// The same value adds no undo step, eg. on blur after change
					if (!isNaN(value) && current != null && value != current.x)
					{
						var arrange = graph.beginArrange();
						try
						{
							geo = current.clone();
							geo.x = value;
							model.setGeometry(rect.vertices[0], geo);
						}
						finally
						{
							graph.endArrange(arrange);
						}
					}
				});
				dx.setAttribute('title', mxResources.get('relative'));

				if (model.isEdge(model.getParent(rect.vertices[0])))
				{
					coordinateLabels = false;
					var dyUpdate = null;

					dy = this.addUnitInput(div2, this.getUnit(), 16, 52, function()
					{
						dyUpdate.apply(this, arguments);
					});
					dy.setAttribute('title', mxResources.get('orthogonal'));

					dyUpdate = this.addGeometryHandler(dy, function(geo, value)
					{
						geo.y = panel.fromUnit(value);
					});
				}
				else
				{
					dy = this.addGenericInput(div2, ' %', 16, 52, function()
					{
						return (Math.round(geo.y * 1000) / 10);
					}, function(value)
					{
						value = parseFloat(value) / 100;
						var current = graph.getCellGeometry(rect.vertices[0]);

						// The same value adds no undo step, eg. on blur after change
						if (!isNaN(value) && current != null && value != current.y)
						{
							var arrange = graph.beginArrange();
							try
							{
								geo = current.clone();
								geo.y = value;
								model.setGeometry(rect.vertices[0], geo);
							}
							finally
							{
								graph.endArrange(arrange);
							}
						}
					});
				}

				mxUtils.br(div2);
			}
		}
		container.appendChild(div2);
	}

	this.addLabel(div2, mxResources.get(coordinateLabels ? 'left' : 'line'), 87, 64);
	this.addLabel(div2, mxResources.get(coordinateLabels ? 'top' : 'orthogonal'), 16, 64);
	left.setAttribute('title', mxResources.get(coordinateLabels ? 'left' : 'line'));
	top.setAttribute('title', mxResources.get(coordinateLabels ? 'top' : 'orthogonal'));

	var listener = mxUtils.bind(this, function(sender, evt, force)
	{
		rect = ui.getSelectionState();

		if (transparent)
		{
			var tb = getTransparentRect();

			if (tb != null)
			{
				div.style.display = '';
				div2.style.display = '';
				width.value = this.inUnit(tb.width) + ' ' + this.getUnit();
				height.value = this.inUnit(tb.height) + ' ' + this.getUnit();
				left.value = this.inUnit(tb.x) + ' ' + this.getUnit();
				top.value = this.inUnit(tb.y) + ' ' + this.getUnit();

				return;
			}
		}

		if (!rect.containsLabel && rect.vertices.length == graph.getSelectionCount() &&
			rect.width != null && rect.height != null)
		{
			div.style.display = '';
			
			if (force || document.activeElement != width)
			{
				width.value = this.inUnit(rect.width) + ' ' + this.getUnit();
			}
			
			if (force || document.activeElement != height)
			{
				height.value = this.inUnit(rect.height) + ' ' + this.getUnit();
			}
		}
		else
		{
			div.style.display = 'none';
		}
		
		if (rect.vertices.length == graph.getSelectionCount() &&
			rect.vertices.length > 0 && rect.x != null &&
			rect.y != null)
		{
			var geo = graph.getCellGeometry(rect.vertices[0]);
			div2.style.display = '';
			
			if (force || document.activeElement != left)
			{
				left.value = this.inUnit(rect.x) + ' ' + this.getUnit();
			}
			
			if (force || document.activeElement != top)
			{
				top.value = this.inUnit(rect.y) + ' ' + this.getUnit();
			}

			if (geo != null && geo.relative)
			{
				if (dx != null && (force || document.activeElement != dx))
				{
					dx.value = (Math.round(geo.x * 1000) / 10) + ' %';
				}

				if (dy != null && (force || document.activeElement != dy))
				{
					if (model.isEdge(model.getParent(rect.vertices[0])))
					{
						dy.value = this.inUnit(geo.y) + ' ' + this.getUnit();
					}
					else
					{
						dy.value = (Math.round(geo.y * 1000) / 10) + ' %';
					}
				}
			}
		}
		else
		{
			div2.style.display = 'none';
		}
	});

	this.listeners.push({destroy: function() { model.removeListener(listener); }});
	model.addListener(mxEvent.CHANGE, listener);
	this.addKeyHandler(left, listener);
	this.addKeyHandler(top, listener);
	listener();
	
	leftUpdate = this.addGeometryHandler(left, function(geo, value)
	{
		value = panel.fromUnit(value);
		
		if (geo.relative)
		{
			geo.offset = (geo.offset != null) ? geo.offset : new mxPoint();
			geo.offset.x = value;
		}
		else
		{
			geo.x = value;
		}
	});
	topUpdate = this.addGeometryHandler(top, function(geo, value)
	{
		value = panel.fromUnit(value);
		
		if (geo.relative)
		{
			geo.offset = (geo.offset != null) ? geo.offset : new mxPoint();
			geo.offset.y = value;
		}
		else
		{
			geo.y = value;
		}
	});

	if (rect.movable)
	{
		if (rect.edges.length == 0 && rect.vertices.length == 1 &&
			model.isEdge(model.getParent(rect.vertices[0])))
		{
			var geo = graph.getCellGeometry(rect.vertices[0]);
			
			if (geo != null && geo.relative)
			{
				// Adds move drop down with center, start and end options
				var moveSelect = document.createElement('select');
				moveSelect.setAttribute('title', mxResources.get('move'));
				moveSelect.style.position = 'absolute';
				moveSelect.style.width = '134px';
				moveSelect.style.left = '77px';

				var titleOption = document.createElement('option');
				titleOption.setAttribute('value', 'none');
				titleOption.setAttribute('title', mxResources.get('move'));
				mxUtils.write(titleOption, mxResources.get('move') + '...');
				moveSelect.appendChild(titleOption);

				var startOption = document.createElement('option');
				startOption.setAttribute('value', 'start');
				startOption.setAttribute('title', mxResources.get('linestart'));
				mxUtils.write(startOption, mxResources.get('linestart'));
				moveSelect.appendChild(startOption);

				var centerOption = document.createElement('option');
				centerOption.setAttribute('value', 'center');
				centerOption.setAttribute('title', mxResources.get('center'));
				mxUtils.write(centerOption, mxResources.get('center'));
				moveSelect.appendChild(centerOption);

				var endOption = document.createElement('option');
				endOption.setAttribute('value', 'end');
				endOption.setAttribute('title', mxResources.get('lineend'));
				mxUtils.write(endOption, mxResources.get('lineend'));
				moveSelect.appendChild(endOption);

				mxEvent.addListener(moveSelect, 'change', function(evt)
				{
					if (moveSelect.value != 'none')
					{
						model.beginUpdate();
						try
						{
							geo = geo.clone();

							if (moveSelect.value == 'start')
							{
								geo.x = -1;
							}
							else if (moveSelect.value == 'end')
							{
								geo.x = 1;
							}
							else
							{
								geo.x = 0;
							}

							geo.y = 0;
							geo.offset = new mxPoint();
							model.setGeometry(rect.vertices[0], geo);
						}
						finally
						{
							model.endUpdate();
						}	
					}

					moveSelect.value = 'none';
				});
				
				mxUtils.br(div2);
				mxUtils.br(div2);
				div2.appendChild(moveSelect);
			}
		}
		container.appendChild(div2);
	}

	// Adds the "automatic" checkbox at the bottom of the section for a single
	// selected vertex. The automatic checkbox toggles transparentBounds, which
	// derives the group's position and size from its children instead of
	// storing them, so it only applies when there are children to derive from
	// (an empty group or swimlane would collapse to wrong bounds). The group
	// padding is in its own section (addGroupPadding).
	var groupCell = (rect.vertices.length == 1 && rect.edges.length == 0) ?
		rect.vertices[0] : null;
	var showAuto = groupCell != null && model.getChildCount(groupCell) > 0;

	if (showAuto)
	{
		div2.style.paddingBottom = '6px';

		// Appends to the option's geFormatEntry class (flex, vertically
		// centered) rather than replacing it, so the checkbox stays
		// middle-aligned with its label. The top margin clears the absolutely
		// positioned position labels above.
		var autoOpt = this.createCellOption(mxResources.get('automatic'),
			'transparentBounds', null, '1', 'null');
		autoOpt.className += ' geFullWidthElement';
		autoOpt.style.marginTop = '26px';
		div2.appendChild(autoOpt);
	}
};

/**
 * Returns true if the group padding section should be shown for the given
 * selection state: a single vertex that has transparentBounds, is a
 * container, has children or carries a groupPadding style (eg. Mermaid and
 * PlantUML image cells, where it is the image margin).
 */
ArrangePanel.prototype.isGroupPaddingVisible = function(ss)
{
	var graph = this.editorUi.editor.graph;
	var cell = (ss.vertices.length == 1 && ss.edges.length == 0) ?
		ss.vertices[0] : null;

	return cell != null && (graph.isTransparentBounds(cell) ||
		graph.isContainer(cell) || graph.getModel().getChildCount(cell) > 0 ||
		mxUtils.getValue(ss.style, mxConstants.STYLE_GROUP_PADDING, null) != null);
};

/**
 * Returns the shortest CSS-style form (1-4 values in TRBL order) of the
 * given padding with n, e, s and w properties.
 */
ArrangePanel.prototype.formatGroupPadding = function(p)
{
	if (p.n == p.e && p.n == p.s && p.n == p.w)
	{
		return String(p.n);
	}
	else if (p.n == p.s && p.e == p.w)
	{
		return p.n + ' ' + p.e;
	}
	else if (p.e == p.w)
	{
		return p.n + ' ' + p.e + ' ' + p.s;
	}
	else
	{
		return p.n + ' ' + p.e + ' ' + p.s + ' ' + p.w;
	}
};

/**
 * Adds the left, top, bottom and right inputs for the groupPadding style, the
 * gap layouts keep between a container and its children and, for
 * transparentBounds cells, the border added around the child-derived bounds.
 */
ArrangePanel.prototype.addGroupPadding = function(container)
{
	var ui = this.editorUi;
	var graph = ui.editor.graph;
	var model = graph.getModel();
	var div = this.createPanel();
	div.style.height = '86px';

	// Same layout as the spacing in the text panel. The global input sets all
	// sides and shows a value if all sides are equal. The last side of each
	// row is marked with eol.
	var sides = [{key: 'w', res: 'left', right: 87},
		{key: 'n', res: 'top', right: 16, eol: true},
		{key: 'all', res: 'global', right: 158},
		{key: 's', res: 'bottom', right: 87},
		{key: 'e', res: 'right', right: 16, eol: true}];

	var isUniform = function(p)
	{
		return p.n == p.e && p.n == p.s && p.n == p.w;
	};

	var getPadding = function()
	{
		return graph.parsePadding(mxUtils.getValue(ui.getSelectionState().style,
			mxConstants.STYLE_GROUP_PADDING, 0));
	};

	var listener = mxUtils.bind(this, function(sender, evt, force)
	{
		var p = getPadding();

		for (var i = 0; i < sides.length; i++)
		{
			if (force || document.activeElement != sides[i].input)
			{
				if (sides[i].key == 'all')
				{
					sides[i].input.value = (isUniform(p)) ?
						this.inUnit(p.n) + ' ' + this.getUnit() : '';
				}
				else
				{
					sides[i].input.value = this.inUnit(p[sides[i].key]) + ' ' + this.getUnit();
				}
			}
		}
	});

	var createUpdate = mxUtils.bind(this, function(side)
	{
		return mxUtils.bind(this, function(evt)
		{
			var p = getPadding();
			var value = parseFloat(side.input.value);
			var all = side.key == 'all';

			// Ignores unchanged values in the displayed unit so that a focus and
			// blur does not write rounded values back
			if (!isNaN(value) && ((all) ? !isUniform(p) || value != parseFloat(this.inUnit(p.n)) :
				value != parseFloat(this.inUnit(p[side.key]))))
			{
				value = Math.min(999, Math.max(0, Math.round(this.fromUnit(value) * 100) / 100));

				if (all)
				{
					p.n = value;
					p.e = value;
					p.s = value;
					p.w = value;
				}
				else
				{
					p[side.key] = value;
				}

				var style = this.formatGroupPadding(p);

				if (graph.isEditing())
				{
					graph.stopEditing(true);
				}

				var cells = ui.getSelectionState().cells;
				var arrange = graph.beginArrange();

				try
				{
					graph.setCellStyles(mxConstants.STYLE_GROUP_PADDING, style, cells);

					// Groups without transparent bounds are resized to the new
					// padding, as when transparent bounds are switched on and off
					for (var i = 0; i < cells.length; i++)
					{
						if (model.getChildCount(cells[i]) > 0)
						{
							graph.fitGroupToChildren(cells[i]);
						}
					}

					ui.fireEvent(new mxEventObject('styleChanged',
						'keys', [mxConstants.STYLE_GROUP_PADDING],
						'values', [style], 'cells', cells));
				}
				finally
				{
					graph.endArrange(arrange);
				}
			}

			// Normalizes the display, or reverts it for invalid input
			listener(null, null, true);
			mxEvent.consume(evt);
		});
	});

	for (var i = 0; i < sides.length; i++)
	{
		var update = createUpdate(sides[i]);
		var input = this.addUnitInput(div, this.getUnit(), sides[i].right, 52,
			update, this.getUnitStep(), null, null, this.isFloatUnit());
		input.setAttribute('title', mxResources.get(sides[i].res));
		sides[i].input = input;
		mxEvent.addListener(input, 'blur', update);
		mxEvent.addListener(input, 'change', update);
		this.addKeyHandler(input, listener);

		// Labels below each row
		if (sides[i].eol)
		{
			mxUtils.br(div);

			for (var j = i; j >= 0 && (j == i || !sides[j].eol); j--)
			{
				this.addLabel(div, mxResources.get(sides[j].res), sides[j].right, 64);
			}

			if (i < sides.length - 1)
			{
				mxUtils.br(div);
				mxUtils.br(div);
			}
		}
	}

	container.appendChild(div);

	model.addListener(mxEvent.CHANGE, listener);
	this.listeners.push({destroy: function() { model.removeListener(listener); }});
	listener();
};

/**
 * 
 */
ArrangePanel.prototype.addGeometryHandler = function(input, fn)
{
	var ui = this.editorUi;
	var graph = ui.editor.graph;
	var initialValue = null;
	var panel = this;
	
	function update(evt)
	{
		// Read-only inputs (e.g. the derived position/size of a transparentBounds
		// group) must never write back: their displayed value already includes the
		// derived offset, so writing it into the stored geometry corrupts it. A
		// blur fired while the panel is rebuilt would otherwise do exactly that.
		if (input.readOnly)
		{
			return;
		}

		if (input.value != '')
		{
			var value = parseFloat(input.value);

			if (isNaN(value))
			{
				// Empty if it was empty, eg. for different values
				input.value = (initialValue == null || isNaN(initialValue)) ? '' :
					initialValue + ' ' + panel.getUnit();
			}
			else if (value != initialValue)
			{
				var arrange = graph.beginArrange();
				try
				{
					var cells = ui.getSelectionState().cells;
					
					for (var i = 0; i < cells.length; i++)
					{
						if (graph.getModel().isVertex(cells[i]))
						{
							var geo = graph.getCellGeometry(cells[i]);
							
							if (geo != null)
							{
								geo = geo.clone();
								
								if (!fn(geo, value, cells[i]))
								{
									graph.keepResizeCenter(cells[i], geo);
									var state = graph.view.getState(cells[i]);
									
									if (state != null && graph.isRecursiveVertexResize(state))
									{
										graph.resizeChildCells(cells[i], geo);
									}
									
									graph.getModel().setGeometry(cells[i], geo);
									graph.constrainChildCells(cells[i]);
								}
							}
						}
					}
				}
				finally
				{
					graph.endArrange(arrange);
				}
				
				initialValue = value;
				input.value = value + ' ' + panel.getUnit();
			}
		}
		
		mxEvent.consume(evt);
	};

	mxEvent.addListener(input, 'blur', update);
	mxEvent.addListener(input, 'change', update);
	mxEvent.addListener(input, 'focus', function()
	{
		// The number, not the string with the unit, so that update sees an
		// unchanged value (see addEdgeGeometryHandler). A string was always
		// a change: Tab out of Width wrote the same geometry up to 44 times,
		// as each write refreshed the panel and the blur of the removed
		// input ran update again.
		initialValue = parseFloat(input.value);
	});

	return update;
};

ArrangePanel.prototype.addEdgeGeometryHandler = function(input, fn)
{
    var panel = this;
    var ui = this.editorUi;
    var graph = ui.editor.graph;
    var initialValue = null;

    function update(evt)
    {
        if (input.value != '')
        {
            var value = parseFloat(input.value);

            if (isNaN(value))
            {
                input.value = initialValue + ' ' + panel.getUnit();
            }
            else if (value != initialValue)
            {
                graph.getModel().beginUpdate();
                try
                {
                    var cells = ui.getSelectionState().cells;

                    for (var i = 0; i < cells.length; i++)
                    {
                        if (graph.getModel().isEdge(cells[i]))
                        {
                            var geo = graph.getCellGeometry(cells[i]);

                            if (geo != null)
                            {
                                geo = geo.clone();
                                fn(geo, value);

                                graph.getModel().setGeometry(cells[i], geo);
                            }
                        }
                    }
                }
                finally
                {
                    graph.getModel().endUpdate();
                }

                initialValue = value;
                input.value = value + ' ' + panel.getUnit();
            }
        }

        mxEvent.consume(evt);
    };

    mxEvent.addListener(input, 'blur', update);
    mxEvent.addListener(input, 'change', update);
    mxEvent.addListener(input, 'focus', function()
    {
        // Stores the parsed number (not the "360 pt" string) so the
        // value != initialValue guard in update can detect an unchanged
        // value. Comparing a number against the formatted string always
        // reported a change, firing a spurious setGeometry on every blur;
        // combined with the focus restore in immediateRefresh that turned
        // tabbing out of these inputs into an infinite refresh loop.
        initialValue = parseFloat(input.value);
    });

    return update;
};

/**
 *
 */
ArrangePanel.prototype.addArrowGeometry = function(container)
{
	var ui = this.editorUi;
	var graph = ui.editor.graph;
	var rect = ui.getSelectionState();
	var div = this.createPanel();
	div.style.display = 'flex';
	div.style.alignItems = 'center';

	var span = document.createElement('div');
	span.style.position = 'absolute';
	span.style.width = '70px';
	span.style.marginTop = '0px';
	span.style.fontWeight = 'bold';

	mxUtils.write(span, mxResources.get('width'));
	span.setAttribute('title', mxResources.get('width'));
	div.appendChild(span);

	var widthUpdate;
	var width = this.addUnitInput(div, 'pt', 12, 44, function()
	{
		widthUpdate.apply(this, arguments);
	});
	width.setAttribute('title', mxResources.get('width'));

	mxUtils.br(div);
	container.appendChild(div);

	widthUpdate = mxUtils.bind(this, function(evt)
	{
		// The focus leaving the untouched field writes nothing
		if (Format.isUntouchedBlur(width, evt))
		{
			mxEvent.consume(evt);

			return;
		}

		// Maximum stroke width is 999
		var value = parseInt(width.value);

		// Mixed without a number changes nothing, a typed value applies to all
		if (isNaN(value) && width.formatMixed)
		{
			mxEvent.consume(evt);

			return;
		}

		value = Math.min(999, Math.max(1, (isNaN(value)) ? 1 : value));

		var defaultWidth = mxCellRenderer.defaultShapes['flexArrow'].prototype.defaultWidth;

		// Arrows of different widths take a typed or stepped value
		if (this.isMixedStyleValue(rect, 'width', defaultWidth) ||
			value != mxUtils.getValue(rect.style, 'width', defaultWidth))
		{
			var cells = ui.getSelectionState().cells;
			graph.setCellStyles('width', value, cells);
			ui.fireEvent(new mxEventObject('styleChanged', 'keys', ['width'],
					'values', [value], 'cells', cells));
		}

		width.value = value + ' pt';
		mxEvent.consume(evt);
	});

	Format.trackFieldEdits(width);
	mxEvent.addListener(width, 'blur', widthUpdate);
	mxEvent.addListener(width, 'change', widthUpdate);

	var listener = mxUtils.bind(this, function(sender, evt, force)
	{
		rect = ui.getSelectionState();

		if (force || document.activeElement != width)
		{
			var defaultWidth = mxCellRenderer.defaultShapes['flexArrow'].prototype.defaultWidth;

			// Mixed for arrows of different widths
			width.value = ((this.isMixedStyleValue(rect, 'width', defaultWidth)) ? '' :
				mxUtils.getValue(rect.style, 'width', defaultWidth)) + ' pt';
		}
	});

	this.addKeyHandler(width, listener);
	graph.getModel().addListener(mxEvent.CHANGE, listener);
	this.listeners.push({destroy: function() { graph.getModel().removeListener(listener); }});
	listener();
};

/**
 * Adds the start and end width of the taperedArrow edge shape.
 */
ArrangePanel.prototype.addTaperedArrowGeometry = function(container)
{
	var ui = this.editorUi;
	var graph = ui.editor.graph;
	var proto = mxCellRenderer.defaultShapes['taperedArrow'].prototype;
	var div = this.createPanel();
	div.style.height = '46px';

	var span = document.createElement('div');
	span.className = 'geStyleLabel';
	span.style.position = 'absolute';
	span.style.fontWeight = 'bold';
	span.style.marginTop = '4px';
	span.style.maxWidth = '50px';
	mxUtils.write(span, mxResources.get('width'));
	span.setAttribute('title', mxResources.get('width'));
	div.appendChild(span);

	var keys = ['startWidth', 'endWidth'];
	var defaults = [proto.defaultStartWidth, proto.defaultEndWidth];
	var titles = [mxResources.get('linestart'), mxResources.get('lineend')];
	var inputs = [];

	var listener = mxUtils.bind(this, function(sender, evt, force)
	{
		var ss = ui.getSelectionState();

		for (var i = 0; i < inputs.length; i++)
		{
			if (force || document.activeElement != inputs[i])
			{
				// Mixed for arrows of different widths
				var tmp = parseFloat(mxUtils.getValue(ss.style, keys[i], defaults[i]));
				inputs[i].value = (this.isMixedStyleValue(ss, keys[i], defaults[i])) ? ' pt' :
					((isNaN(tmp)) ? '' : tmp + ' pt');
			}
		}
	});

	var createUpdate = mxUtils.bind(this, function(index)
	{
		return mxUtils.bind(this, function(evt)
		{
			var ss = ui.getSelectionState();
			var input = inputs[index];
			var value = parseFloat(input.value);

			// The focus leaving the untouched field writes nothing
			if (!Format.isUntouchedBlur(input, evt) && !isNaN(value))
			{
				value = Math.min(999, Math.max(0, value));

				// A typed or stepped value applies to all arrows of different
				// widths (Mixed)
				if (this.isMixedStyleValue(ss, keys[index], defaults[index]) ||
					value != parseFloat(mxUtils.getValue(ss.style, keys[index], defaults[index])))
				{
					graph.setCellStyles(keys[index], value, ss.cells);
					ui.fireEvent(new mxEventObject('styleChanged', 'keys', [keys[index]],
						'values', [value], 'cells', ss.cells));
				}
			}

			listener(null, null, true);
			mxEvent.consume(evt);
		});
	});

	for (var i = 0; i < keys.length; i++)
	{
		var update = createUpdate(i);
		var input = this.addUnitInput(div, 'pt', (i == 0) ? 87 : 16, 52, update, 1, null, null, true);
		input.setAttribute('title', titles[i]);
		inputs.push(input);
		this.addLabel(div, titles[i], (i == 0) ? 87 : 16, 64).style.marginTop = '26px';
		Format.trackFieldEdits(input);
		mxEvent.addListener(input, 'blur', update);
		mxEvent.addListener(input, 'change', update);
		this.addKeyHandler(input, listener);
	}

	mxUtils.br(div);
	container.appendChild(div);

	graph.getModel().addListener(mxEvent.CHANGE, listener);
	this.listeners.push({destroy: function() { graph.getModel().removeListener(listener); }});
	listener();
};

/**
 *
 */
ArrangePanel.prototype.addEdgeGeometry = function(container)
{
	var panel = this;
	var ui = this.editorUi;
	var graph = ui.editor.graph;
	var rect = ui.getSelectionState();
	var xtUpdate, ytUpdate, xsUpdate, ysUpdate;

	container.style.paddingBottom = '22px';
	var divs = this.createPanel();
	divs.style.paddingBottom = '16px';

	var span = document.createElement('div');
	span.style.position = 'absolute';
	span.style.width = '70px';
	span.style.marginTop = '4px';
	mxUtils.write(span, mxResources.get('linestart'));
	span.setAttribute('title', mxResources.get('linestart'));
	divs.appendChild(span);

	var xs = this.addUnitInput(divs, this.getUnit(), 87, 52, function()
	{
		xsUpdate.apply(this, arguments);
	}, this.getUnitStep(), null, null, this.isFloatUnit());
	xs.setAttribute('title', mxResources.get('left'));
	var ys = this.addUnitInput(divs, this.getUnit(), 16, 52, function()
	{
		ysUpdate.apply(this, arguments);
	}, this.getUnitStep(), null, null, this.isFloatUnit());
	ys.setAttribute('title', mxResources.get('top'));

	container.appendChild(divs);

	var divt = this.createPanel();
	divt.style.borderTop = 'none';
	divt.style.paddingTop = '8px';
	divt.style.paddingBottom = '16px';

	var span = document.createElement('div');
	span.style.position = 'absolute';
	span.style.width = '70px';
	span.style.marginTop = '4px';
	mxUtils.write(span, mxResources.get('lineend'));
	span.setAttribute('title', mxResources.get('lineend'));
	divt.appendChild(span);

	var xt = this.addUnitInput(divt, this.getUnit(), 87, 52, function()
	{
		xtUpdate.apply(this, arguments);
	}, this.getUnitStep(), null, null, this.isFloatUnit());
	xt.setAttribute('title', mxResources.get('left'));
	var yt = this.addUnitInput(divt, this.getUnit(), 16, 52, function()
	{
		ytUpdate.apply(this, arguments);
	}, this.getUnitStep(), null, null, this.isFloatUnit());
	yt.setAttribute('title', mxResources.get('top'));

	container.appendChild(divt);

	this.addLabel(container, mxResources.get('left'), 87, 62).style.fontSize = '10px';
	this.addLabel(container, mxResources.get('top'), 16, 62).style.fontSize = '10px';

	var listener = mxUtils.bind(this, function(sender, evt, force)
	{
		rect = ui.getSelectionState();
		var cell = rect.cells[0];

		if (rect.cells.length == 1 && graph.model.isEdge(cell))
		{
			var geo = graph.model.getGeometry(cell);

			if (geo != null && geo.sourcePoint != null &&
				graph.model.getTerminal(cell, true) == null)
			{
				xs.value = this.inUnit(geo.sourcePoint.x) + ' ' + this.getUnit();
				ys.value = this.inUnit(geo.sourcePoint.y) + ' ' + this.getUnit();
			}
			else
			{
				divs.style.display = 'none';
			}

			if (geo != null && geo.targetPoint != null &&
				graph.model.getTerminal(cell, false) == null)
			{
				xt.value = this.inUnit(geo.targetPoint.x) + ' ' + this.getUnit();
				yt.value = this.inUnit(geo.targetPoint.y) + ' ' + this.getUnit();
			}
			else
			{
				divt.style.display = 'none';
			}
		}
		else
		{
			divs.style.display = 'none';
			divt.style.display = 'none';
		}
	});

	this.addKeyHandler(xs, listener);
	this.addKeyHandler(ys, listener);
	this.addKeyHandler(xt, listener);
	this.addKeyHandler(yt, listener);

	xsUpdate = this.addEdgeGeometryHandler(xs, function(geo, value)
	{
		if (geo.sourcePoint != null)
		{
			geo.sourcePoint.x = panel.fromUnit(value);
		}
	});

	ysUpdate = this.addEdgeGeometryHandler(ys, function(geo, value)
	{
		if (geo.sourcePoint != null)
		{
			geo.sourcePoint.y = panel.fromUnit(value);
		}
	});

	xtUpdate = this.addEdgeGeometryHandler(xt, function(geo, value)
	{
		if (geo.targetPoint != null)
		{
			geo.targetPoint.x = panel.fromUnit(value);
		}
	});

	ytUpdate = this.addEdgeGeometryHandler(yt, function(geo, value)
	{
		if (geo.targetPoint != null)
		{
			geo.targetPoint.y = panel.fromUnit(value);
		}
	});

	graph.getModel().addListener(mxEvent.CHANGE, listener);
	this.listeners.push({destroy: function() { graph.getModel().removeListener(listener); }});
	listener();
};

/**
 * Maximum number of waypoints that are shown without scrolling.
 */
ArrangePanel.prototype.maxVisibleWaypoints = 5;

/**
 * Adds the x and y inputs for the waypoints of the given edge.
 */
ArrangePanel.prototype.addEdgeWaypoints = function(container, edge)
{
	var panel = this;
	var graph = this.editorUi.editor.graph;
	var model = graph.getModel();
	var geo = model.getGeometry(edge);
	var count = geo.points.length;
	var inputs = [];

	container.style.paddingBottom = '22px';
	var list = document.createElement('div');

	if (count > this.maxVisibleWaypoints)
	{
		list.style.maxHeight = (this.maxVisibleWaypoints * 24 + 4) + 'px';
		list.style.overflowX = 'hidden';
		list.style.overflowY = 'auto';

		// Restores the scroll position after the panel is refreshed
		mxEvent.addListener(list, 'scroll', function()
		{
			panel.format.waypointsScroll = {cell: edge, top: list.scrollTop};
		});
	}

	container.appendChild(list);

	// Writes the coordinate of the given waypoint
	function addUpdate(input, index, dim)
	{
		var initialValue = null;

		var update = function(evt)
		{
			var value = parseFloat(input.value);
			var current = model.getGeometry(edge);

			if (!isNaN(value) && value != initialValue && current != null &&
				current.points != null && current.points[index] != null)
			{
				graph.keepEdgeLabelPositions([edge], function()
				{
					var g = current.clone();
					g.points[index][dim] = panel.fromUnit(value);
					model.setGeometry(edge, g);

					// Manual waypoints take the edge off auto-routing
					// (see mxEdgeHandler.changePoints in Graph.js)
					if (mxUtils.getValue(graph.getCellStyle(edge),
						'libavoidRouting', null) == '1')
					{
						graph.setCellStyles('libavoidRouting', null, [edge]);
					}
				});

				initialValue = value;
			}
			else if (current != null && current.points != null &&
				current.points[index] != null)
			{
				input.value = panel.inUnit(current.points[index][dim]) +
					' ' + panel.getUnit();
			}

			mxEvent.consume(evt);
		};

		mxEvent.addListener(input, 'blur', update);
		mxEvent.addListener(input, 'change', update);
		mxEvent.addListener(input, 'focus', function()
		{
			initialValue = parseFloat(input.value);
		});

		return update;
	};

	for (var i = 0; i < count; i++)
	{
		(mxUtils.bind(this, function(index)
		{
			var row = this.createPanel();
			row.style.borderTop = 'none';
			row.style.paddingTop = (index == 0) ? '' : '8px';
			row.style.paddingBottom = '16px';

			var span = document.createElement('div');
			span.style.position = 'absolute';
			span.style.width = '70px';
			span.style.marginTop = '4px';
			var title = mxResources.get('point') + ' ' + (index + 1);
			mxUtils.write(span, title);
			span.setAttribute('title', title);
			row.appendChild(span);

			var xUpdate = null;
			var yUpdate = null;

			var x = this.addUnitInput(row, this.getUnit(), 87, 52, function()
			{
				xUpdate.apply(this, arguments);
			}, this.getUnitStep(), null, null, this.isFloatUnit());
			x.setAttribute('title', title + ' ' + mxResources.get('left'));

			var y = this.addUnitInput(row, this.getUnit(), 16, 52, function()
			{
				yUpdate.apply(this, arguments);
			}, this.getUnitStep(), null, null, this.isFloatUnit());
			y.setAttribute('title', title + ' ' + mxResources.get('top'));

			xUpdate = addUpdate(x, index, 'x');
			yUpdate = addUpdate(y, index, 'y');
			inputs.push([x, y]);
			list.appendChild(row);
		}))(i);
	}

	this.addLabel(container, mxResources.get('left'), 87, 62).style.fontSize = '10px';
	this.addLabel(container, mxResources.get('top'), 16, 62).style.fontSize = '10px';

	var listener = mxUtils.bind(this, function()
	{
		var current = model.getGeometry(edge);

		for (var i = 0; i < inputs.length; i++)
		{
			var pt = (current != null && current.points != null) ?
				current.points[i] : null;

			if (pt != null)
			{
				inputs[i][0].value = this.inUnit(pt.x) + ' ' + this.getUnit();
				inputs[i][1].value = this.inUnit(pt.y) + ' ' + this.getUnit();
			}
		}
	});

	for (var i = 0; i < inputs.length; i++)
	{
		this.addKeyHandler(inputs[i][0], listener);
		this.addKeyHandler(inputs[i][1], listener);
	}

	model.addListener(mxEvent.CHANGE, listener);
	this.listeners.push({destroy: function() { model.removeListener(listener); }});
	listener();

	var scroll = this.format.waypointsScroll;

	if (scroll != null && scroll.cell == edge && count > this.maxVisibleWaypoints)
	{
		window.setTimeout(function()
		{
			list.scrollTop = scroll.top;
		}, 0);
	}
};

/**
 * Adds the label menu items to the given menu and parent.
 */
TextFormatPanel = function(format, editorUi, container)
{
	BaseFormatPanel.call(this, format, editorUi, container);
	this.init();
};

mxUtils.extend(TextFormatPanel, BaseFormatPanel);

/**
 * Adds the label menu items to the given menu and parent.
 */
TextFormatPanel.prototype.init = function()
{
	this.container.appendChild(this.addFont(this.createPanel()));
	this.container.appendChild(this.addFontOps(this.createPanel()));
};


/**
 * 
 */
TextFormatPanel.prototype.addFontOps = function(div)
{
	var copyBtn = this.addAction(div, 'copyTextStyle');
	var pasteBtn = this.addAction(div, 'pasteTextStyle');

	if (copyBtn != null && pasteBtn != null)
	{
		copyBtn.style.marginRight = '4px';
		copyBtn.style.width = '104px';
		pasteBtn.style.width = '104px';

		// Remove br between copy and paste
		if (copyBtn.nextSibling != null && copyBtn.nextSibling.nodeName == 'BR')
		{
			copyBtn.nextSibling.parentNode.removeChild(copyBtn.nextSibling);
		}
	}

	if (copyBtn != null || pasteBtn != null)
	{
		mxUtils.br(div);
	}

	var count = this.addActions(div, ['removeFormat']);

	// Only enabled for label cells of edges with own text styles, in its own
	// row as the labels do not fit next to each other
	var matchBtn = this.addAction(div, 'matchConnector');

	if (matchBtn != null)
	{
		// Lists the text styles that the button changes in the tooltip
		var changes = this.getMatchConnectorChanges(
			this.editorUi.editor.graph.getSelectionCells());

		if (changes.length > 0)
		{
			matchBtn.setAttribute('title', this.editorUi.actions.get(
				'matchConnector').getTitle() + ': ' + changes.join(', '));
		}

		mxUtils.br(div);
		count++;
	}

	if (count == 0 && copyBtn == null && pasteBtn == null)
	{
		div.style.display = 'none';
	}

	return div;
};

/**
 * Returns the Background row of the Text tab: a list with None, Solid and,
 * for labels of edges, Transparent, followed by the color of Solid. Solid
 * paints the label background color, Transparent uses the page as the
 * background, which paints no background and cuts the label out of the edge
 * (labelBackgroundColor=default;defaultLabelBackgroundColor=page, the value
 * gap of earlier releases is shown as Transparent as it is resolved as page,
 * see Graph.replaceLabelGap). Labels of shapes only show Transparent to
 * change the value, as their box is often the whole shape, which it would
 * cut out. The list has the position of the other lists of the Text tab and
 * moves to the left for Solid to make room for the color.
 */
TextFormatPanel.prototype.createLabelBackgroundOption = function()
{
	var ui = this.editorUi;
	var graph = ui.editor.graph;
	var ss = ui.getSelectionState();
	var key = mxConstants.STYLE_LABEL_BACKGROUNDCOLOR;
	var cell = graph.getSelectionCell();
	var style = graph.resolveInheritedLabelStyles(cell, graph.getCellStyle(cell, false));
	var color = mxUtils.getValue(style, key, mxConstants.NONE);
	var page = mxUtils.getValue(style, 'defaultLabelBackgroundColor', null);
	page = page == 'page' || page == 'gap';
	var value = (color == mxConstants.NONE) ? 'none' :
		((color == 'default' && page) ? 'transparent' : 'solid');

	// Removes the page from solid colors, which would otherwise use it if the
	// color is changed to the default color
	var div = this.createCellColorOption(mxResources.get('background'), key, 'default',
		null, function(color)
	{
		var cells = ui.getSelectionState().cells;
		graph.setCellStyles('defaultLabelBackgroundColor', null, cells);
		graph.updateLabelElements(cells, function(elt)
		{
			elt.style.backgroundColor = null;
		});

		ui.fireEvent(new mxEventObject('styleChanged',
			'keys', ['defaultLabelBackgroundColor'],
			'values', [null], 'cells', cells));
	}, graph.shapeBackgroundColor, null, null, mxResources.get('backgroundColor'), true);

	var edgeLabels = ss.cells.length > 0 && ss.cells.every(function(cell)
	{
		return graph.model.isEdge(cell) || graph.isEdgeLabelCell(cell);
	});

	var values = ['none', 'solid'];

	if (edgeLabels || value == 'transparent')
	{
		values.push('transparent');
	}

	var select = document.createElement('select');
	select.setAttribute('title', mxResources.get('background'));

	for (var i = 0; i < values.length; i++)
	{
		var option = document.createElement('option');
		option.setAttribute('value', values[i]);
		mxUtils.write(option, mxResources.get(values[i]));
		select.appendChild(option);
	}

	select.value = value;
	select.style.left = (value == 'solid') ? '76px' : '114px';
	select.style.width = (value == 'solid') ? '86px' : '98px';

	var btn = div.getElementsByClassName('geColorBtn')[0];
	div.insertBefore(select, btn);

	if (value != 'solid' && btn != null)
	{
		btn.style.visibility = 'hidden';
	}

	mxEvent.addListener(select, 'change', function(evt)
	{
		var cells = ui.getSelectionState().cells;
		var bg = (select.value == 'none') ? mxConstants.NONE :
			((select.value == 'solid' && color != mxConstants.NONE) ? color : 'default');
		var pg = (select.value == 'transparent') ? 'page' : null;

		graph.getModel().beginUpdate();
		try
		{
			graph.setCellStyles(key, bg, cells);
			graph.setCellStyles('defaultLabelBackgroundColor', pg, cells);
			graph.updateLabelElements(cells, function(elt)
			{
				elt.style.backgroundColor = null;
			});

			ui.fireEvent(new mxEventObject('styleChanged',
				'keys', [key, 'defaultLabelBackgroundColor'],
				'values', [bg, pg], 'cells', cells));
		}
		finally
		{
			graph.getModel().endUpdate();
		}

		mxEvent.consume(evt);
	});

	return div;
};

/**
 * Returns the names of the text styles that Use Connector Style changes in the
 * given cells: the text styles in Graph.inheritedLabelStyles that label cells
 * of edges do not inherit from their edge and whose value is not the value
 * of the edge, with the flags of fontStyle that differ. Own values that are
 * the same as the values of the edge are not listed as they do not change.
 */
TextFormatPanel.prototype.getMatchConnectorChanges = function(cells)
{
	var graph = this.editorUi.editor.graph;
	var names = {fontFamily: 'fontFamily', fontSize: 'fontSize', fontColor: 'fontColor',
		textOpacity: 'textOpacity', labelBorderColor: 'borderColor',
		labelBorderWidth: 'borderWidth', labelBackgroundColor: 'backgroundColor',
		defaultLabelBackgroundColor: 'backgroundColor', labelPadding: 'labelPadding'};
	var flags = [[mxConstants.FONT_BOLD, 'bold'], [mxConstants.FONT_ITALIC, 'italic'],
		[mxConstants.FONT_UNDERLINE, 'underline'],
		[mxConstants.FONT_STRIKETHROUGH, 'strikethrough']];
	var changed = {};

	// The value none paints the same as no value
	var normalize = function(value)
	{
		return (value == null || value == mxConstants.NONE) ? null : String(value);
	};

	for (var i = 0; cells != null && i < cells.length; i++)
	{
		if (graph.isEdgeLabelCell(cells[i]))
		{
			var style = graph.getCellStyle(cells[i], false);
			var inherited = graph.getInheritedLabelKeys(style);
			var pstyle = graph.getInheritedLabelParentStyle(
				graph.model.getParent(cells[i]));

			for (var j = 0; j < Graph.inheritedLabelStyles.length; j++)
			{
				var key = Graph.inheritedLabelStyles[j];

				if (mxUtils.indexOf(inherited, key) < 0)
				{
					if (key == mxConstants.STYLE_FONTSTYLE)
					{
						var diff = (parseInt(style[key]) || 0) ^ (parseInt(pstyle[key]) || 0);

						for (var k = 0; k < flags.length; k++)
						{
							if ((diff & flags[k][0]) == flags[k][0])
							{
								changed[flags[k][1]] = true;
							}
						}
					}
					else if (normalize(style[key]) != normalize(pstyle[key]))
					{
						changed[names[key] || key] = true;
					}
				}
			}
		}
	}

	// In the order of Graph.inheritedLabelStyles
	var result = [];

	for (var i = 0; i < Graph.inheritedLabelStyles.length; i++)
	{
		var key = Graph.inheritedLabelStyles[i];
		var tmp = (key == mxConstants.STYLE_FONTSTYLE) ? flags.map(function(flag)
		{
			return flag[1];
		}) : [names[key] || key];

		for (var j = 0; j < tmp.length; j++)
		{
			if (changed[tmp[j]])
			{
				result.push(mxResources.get(tmp[j]) || tmp[j]);
				delete changed[tmp[j]];
			}
		}
	}

	return result;
};

/**
 * Adds the label menu items to the given menu and parent.
 */
TextFormatPanel.prototype.addFont = function(container)
{
	var ui = this.editorUi;
	var editor = ui.editor;
	var graph = editor.graph;
	var ss = ui.getSelectionState();
	
	var title = this.createTitle(mxResources.get('font'));
	this.addStyleRuleHint(title, [mxConstants.STYLE_FONTCOLOR, mxConstants.STYLE_FONTSIZE,
		mxConstants.STYLE_FONTSTYLE, mxConstants.STYLE_LABEL_BACKGROUNDCOLOR,
		mxConstants.STYLE_LABEL_BORDERCOLOR]);
	container.appendChild(title);

	var stylePanel = this.createPanel();
	stylePanel.className = 'geFormatEntry';
	
	if (graph.cellEditor.isContentEditing())
	{
		var cssPanel = stylePanel.cloneNode();
		
		var cssMenu = ui.toolbar.addMenu(
			ui.menus.get('formatBlock'),
			mxResources.get('style'), null, cssPanel);
		this.addArrow(cssMenu);
		cssMenu.style.margin = '0px';
		cssMenu.style.position = 'relative';
		cssMenu.classList.add('geFullWidthElement');
		container.appendChild(cssPanel);
	}
	
	var fontFamilyPanel = stylePanel.cloneNode(false);
	container.appendChild(fontFamilyPanel);
	
	var colorPanel = this.createPanel();
	var fontMenu = ui.toolbar.addMenu(
		ui.menus.get('fontFamily'),
		'Helvetica', null, fontFamilyPanel);
	this.addArrow(fontMenu);
	fontMenu.setAttribute('title', mxResources.get('fontFamily'));
	fontMenu.style.margin = '0px';
	fontMenu.style.position = 'relative';
	fontMenu.classList.add('geFullWidthElement');

	if (ss.style[mxConstants.STYLE_FONTFAMILY] == 'inherit')
	{
		fontFamilyPanel.style.display = 'none';
	}
	
	var stylePanel2 = stylePanel.cloneNode(false);
	var fontStyleItems = ui.toolbar.addItems(['bold', 'italic', 'underline'], stylePanel2, true,
		[Editor.boldImage, Editor.italicImage, Editor.underlineImage]);
	fontStyleItems[0].setAttribute('title', mxResources.get('bold') + ' (' + ui.actions.get('bold').shortcut + ')');
	fontStyleItems[1].setAttribute('title', mxResources.get('italic') + ' (' + ui.actions.get('italic').shortcut + ')');
	fontStyleItems[2].setAttribute('title', mxResources.get('underline') + ' (' + ui.actions.get('underline').shortcut + ')');
	
	var verticalItem = ui.toolbar.addItems(['vertical'], stylePanel2, true, [Editor.verticalTextImage])[0];
	container.appendChild(stylePanel2);

	var stylePanel3 = stylePanel.cloneNode(false);
	
	// Helper function to return a wrapper function does not pass any arguments
	var callFn = function(fn)
	{
		return function()
		{
			return fn();
		};
	};
	
	var left = ui.addButton(Editor.alignLeftImage, mxResources.get('left'),
		(graph.cellEditor.isContentEditing()) ?
		function(evt)
		{
			graph.cellEditor.alignText(mxConstants.ALIGN_LEFT, evt);
			ui.fireEvent(new mxEventObject('styleChanged',
				'keys', [mxConstants.STYLE_ALIGN],
				'values', [mxConstants.ALIGN_LEFT],
				'cells', ss.cells));
		} : callFn(ui.menus.createStyleChangeFunction([mxConstants.STYLE_ALIGN], [mxConstants.ALIGN_LEFT])), stylePanel3);
	var center = ui.addButton(Editor.alignCenterImage, mxResources.get('center'),
		(graph.cellEditor.isContentEditing()) ?
		function(evt)
		{
			graph.cellEditor.alignText(mxConstants.ALIGN_CENTER, evt);
			ui.fireEvent(new mxEventObject('styleChanged',
				'keys', [mxConstants.STYLE_ALIGN],
				'values', [mxConstants.ALIGN_CENTER],
				'cells', ss.cells));
		} : callFn(ui.menus.createStyleChangeFunction([mxConstants.STYLE_ALIGN], [mxConstants.ALIGN_CENTER])), stylePanel3);
	var right = ui.addButton(Editor.alignRightImage, mxResources.get('right'),
		(graph.cellEditor.isContentEditing()) ?
		function(evt)
		{
			graph.cellEditor.alignText(mxConstants.ALIGN_RIGHT, evt);
			ui.fireEvent(new mxEventObject('styleChanged',
				'keys', [mxConstants.STYLE_ALIGN],
				'values', [mxConstants.ALIGN_RIGHT],
				'cells', ss.cells));
		} : callFn(ui.menus.createStyleChangeFunction([mxConstants.STYLE_ALIGN], [mxConstants.ALIGN_RIGHT])), stylePanel3);
	
	// Returns the absolute font size for the given computed style
	function getAbsoluteFontSize(css)
	{
		var fontSize = (css != null) ? css.fontSize : null;
			
		if (fontSize != null && fontSize.substring(fontSize.length - 2) == 'px')
		{
			return parseFloat(fontSize);
		}
		else
		{
			return mxConstants.DEFAULT_FONTSIZE;
		}
	};

	// Sets or removes the line height on the given element. Elements of other
	// namespaces in the label have no style and are skipped.
	function setLineHeight(elt, value)
	{
		if (elt != null && elt.style != null && elt.textContent != '')
		{
			elt.style.lineHeight = '';
			var css = mxUtils.getCurrentStyle(elt);
			var lh = parseFloat(css.fontSize) * value / 100;

			if (lh != parseFloat(css.lineHeight))
			{
				elt.style.lineHeight = value + '%';
			}
			else if (elt.getAttribute('style') == '')
			{
				elt.removeAttribute('style');
			}
		}
	};
	
	// Quick hack for strikethrough
	// TODO: Add translations and toggle state
	if (graph.cellEditor.isContentEditing())
	{
		strike = ui.addButton(Editor.strikethroughImage, mxResources.get('strikethrough'),
			function()
			{
				document.execCommand('strikeThrough', false, null);
			}, stylePanel2);
	}
	
	var top = ui.addButton(Editor.alignTopImage, mxResources.get('top'),
		callFn(ui.menus.createStyleChangeFunction([mxConstants.STYLE_VERTICAL_ALIGN],
			[mxConstants.ALIGN_TOP])), stylePanel3);
	var middle = ui.addButton(Editor.alignMiddleImage, mxResources.get('middle'),
		callFn(ui.menus.createStyleChangeFunction([mxConstants.STYLE_VERTICAL_ALIGN],
			[mxConstants.ALIGN_MIDDLE])), stylePanel3);
	var bottom = ui.addButton(Editor.alignBottomImage, mxResources.get('bottom'),
		callFn(ui.menus.createStyleChangeFunction([mxConstants.STYLE_VERTICAL_ALIGN],
			[mxConstants.ALIGN_BOTTOM])), stylePanel3);
	
	container.appendChild(stylePanel3);
	
	// Hack for updating UI state below based on current text selection
	// currentTable is the current selected DOM table updated below
	var sub, sup, strike, full, tableWrapper, currentTable, tableCell, tableRow;
	
	if (graph.cellEditor.isContentEditing())
	{
		top.style.display = 'none';
		middle.style.display = 'none';
		bottom.style.display = 'none';
		verticalItem.style.display = 'none';
		
		full = ui.addButton(Editor.alignJustifyImage, mxResources.get('block'),
			function()
			{
				document.execCommand('justifyfull', false, null);
			}, stylePanel3);
		full.style.marginRight = '9px';

		sub = ui.addButton(Editor.subscriptImage,
			mxResources.get('subscript') + ' (' + Editor.ctrlKey + '+,)',
			function()
			{
				document.execCommand('subscript', false, null);
			}, stylePanel3)
		sub.style.marginLeft = '10px';	

		sup = ui.addButton(Editor.superscriptImage,
			mxResources.get('superscript') + ' (' + Editor.ctrlKey + '+.)',
		function()
		{
			document.execCommand('superscript', false, null);
		}, stylePanel3)
		sub.style.marginLeft = '10px';
		
		var tmp = stylePanel3.cloneNode(false);
		tmp.style.paddingTop = '4px';
		var btns = [ui.addButton(Editor.orderedListImage, mxResources.get('numberedList'),
				function()
				{
					document.execCommand('insertorderedlist', false, null);
				}, tmp),
			ui.addButton(Editor.unorderedListImage, mxResources.get('bulletedList'),
				function()
				{
					document.execCommand('insertunorderedlist', false, null);
				}, tmp),
			ui.addButton(Editor.indentImage, mxResources.get('increaseIndent'),
				function()
				{
					document.execCommand('indent', false, null);
				}, tmp),
			ui.addButton(Editor.outdentImage, mxResources.get('decreaseIndent'),
				function()
				{
					document.execCommand('outdent', false, null);
				}, tmp),
			ui.addButton(Editor.removeFormatImage, mxResources.get('removeFormat'),
				function()
				{
					document.execCommand('removeformat', false, null);
				}, tmp),
			ui.addButton(Editor.codeImage, mxResources.get('html'),
				function()
				{
					graph.cellEditor.toggleViewMode();
				}, tmp)];
		btns[btns.length - 2].style.marginLeft = '10px';
		
		container.appendChild(tmp);
	}
	else
	{
		fontStyleItems[2].style.marginRight = '12px';
		right.style.marginRight = '12px';
	}
	
	// Label position
	var stylePanel4 = stylePanel.cloneNode(false);
	mxUtils.write(stylePanel4, mxResources.get('position'));
	stylePanel4.setAttribute('title', mxResources.get('position'));

	// Adds label position options
	var positionSelect = document.createElement('select');
	positionSelect.setAttribute('title', mxResources.get('position'));
	positionSelect.style.left = '114px';
	positionSelect.style.width = '98px';
	
	var directions = ['topLeft', 'top', 'topRight', 'left', 'center', 'right', 'bottomLeft', 'bottom', 'bottomRight'];
	var lset = {'topLeft': [mxConstants.ALIGN_LEFT, mxConstants.ALIGN_TOP, mxConstants.ALIGN_RIGHT, mxConstants.ALIGN_BOTTOM],
		'top': [mxConstants.ALIGN_CENTER, mxConstants.ALIGN_TOP, mxConstants.ALIGN_CENTER, mxConstants.ALIGN_BOTTOM],
		'topRight': [mxConstants.ALIGN_RIGHT, mxConstants.ALIGN_TOP, mxConstants.ALIGN_LEFT, mxConstants.ALIGN_BOTTOM],
		'left': [mxConstants.ALIGN_LEFT, mxConstants.ALIGN_MIDDLE, mxConstants.ALIGN_RIGHT, mxConstants.ALIGN_MIDDLE],
		'center': [mxConstants.ALIGN_CENTER, mxConstants.ALIGN_MIDDLE, mxConstants.ALIGN_CENTER, mxConstants.ALIGN_MIDDLE],
		'right': [mxConstants.ALIGN_RIGHT, mxConstants.ALIGN_MIDDLE, mxConstants.ALIGN_LEFT, mxConstants.ALIGN_MIDDLE],
		'bottomLeft': [mxConstants.ALIGN_LEFT, mxConstants.ALIGN_BOTTOM, mxConstants.ALIGN_RIGHT, mxConstants.ALIGN_TOP],
		'bottom': [mxConstants.ALIGN_CENTER, mxConstants.ALIGN_BOTTOM, mxConstants.ALIGN_CENTER, mxConstants.ALIGN_TOP],
		'bottomRight': [mxConstants.ALIGN_RIGHT, mxConstants.ALIGN_BOTTOM, mxConstants.ALIGN_LEFT, mxConstants.ALIGN_TOP]};

	for (var i = 0; i < directions.length; i++)
	{
		var positionOption = document.createElement('option');
		positionOption.setAttribute('value', directions[i]);
		mxUtils.write(positionOption, mxResources.get(directions[i]));
		positionSelect.appendChild(positionOption);
	}

	stylePanel4.appendChild(positionSelect);
	
	// Writing direction
	var stylePanel5 = stylePanel4.cloneNode(false);
	mxUtils.write(stylePanel5, mxResources.get('writingDirection'));
	stylePanel5.setAttribute('title', mxResources.get('writingDirection'));

	// This is the last borderless dropdown row before the color section divider.
	// geFormatEntry rows have no vertical padding, so without a nudge the divider
	// hugs the dropdown. Add a small bottom margin so the gap below the dropdown
	// matches the gap above it (the spacing between the two dropdown rows).
	stylePanel5.style.marginBottom = '2px';

	// Adds writing direction options
	// LATER: Handle reselect of same option in all selects (change event
	// is not fired for same option so have opened state on click) and
	// handle multiple different styles for current selection
	var dirSelect = positionSelect.cloneNode(false);
	dirSelect.setAttribute('title', mxResources.get('writingDirection'));

	// NOTE: For automatic we use the value null since automatic
	// requires the text to be non formatted and non-wrapped
	var dirs = ['automatic', 'leftToRight', 'rightToLeft'];

	if (ss.html)
	{
		dirs.push('vertical-leftToRight');
		dirs.push('vertical-rightToLeft');
	}

	var dirSet = {'automatic': null,
		'leftToRight': mxConstants.TEXT_DIRECTION_LTR,
		'rightToLeft': mxConstants.TEXT_DIRECTION_RTL,
		'vertical-leftToRight': mxConstants.TEXT_DIRECTION_VERTICAL_LR,
		'vertical-rightToLeft': mxConstants.TEXT_DIRECTION_VERTICAL_RL};

	for (var i = 0; i < dirs.length; i++)
	{
		var dirOption = document.createElement('option');
		dirOption.setAttribute('value', dirs[i]);

		// Vertical (left to right) is a resource of its own (verticalLeftToRight)
		mxUtils.write(dirOption, mxResources.get(dirs[i].replace(/-(\w)/, function(m, c)
		{
			return c.toUpperCase();
		})));

		dirSelect.appendChild(dirOption);
	}

	stylePanel5.appendChild(dirSelect);
	
	if (!graph.isEditing())
	{
		container.appendChild(stylePanel4);
		
		mxEvent.addListener(positionSelect, 'change', function(evt)
		{
			// Arranged: edges routed around the vertices follow their labels
			var arrange = graph.beginArrange();

			try
			{
				var vals = lset[positionSelect.value];
				
				if (vals != null)
				{
					graph.setCellStyles(mxConstants.STYLE_LABEL_POSITION, vals[0], ss.cells);
					graph.setCellStyles(mxConstants.STYLE_VERTICAL_LABEL_POSITION, vals[1], ss.cells);
					graph.setCellStyles(mxConstants.STYLE_ALIGN, vals[2], ss.cells);
					graph.setCellStyles(mxConstants.STYLE_VERTICAL_ALIGN, vals[3], ss.cells);

					// Edges end at a label outside the shape on one side, except
					// where Label Perimeter was switched off in the properties
					var outside = Graph.isLabelOutsideOnSide({labelPosition: vals[0],
						verticalLabelPosition: vals[1]});
					var perimeters = [];

					for (var i = 0; i < ss.vertices.length; i++)
					{
						var lp = mxUtils.getValue(graph.getCellStyle(ss.vertices[i]),
							mxConstants.STYLE_LABEL_PERIMETER, null);

						if ((outside) ? lp != '0' && lp != 0 : lp == '1' || lp == 1)
						{
							perimeters.push(ss.vertices[i]);
						}
					}

					graph.setCellStyles(mxConstants.STYLE_LABEL_PERIMETER,
						(outside) ? '1' : null, perimeters);
				}
			}
			finally
			{
				graph.endArrange(arrange);
			}
			
			mxEvent.consume(evt);
		});

		// LATER: Update dir in text editor while editing and update style with label
		// NOTE: The tricky part is handling and passing on the auto value
		container.appendChild(stylePanel5);
		
		mxEvent.addListener(dirSelect, 'change', function(evt)
		{
			graph.setCellStyles(mxConstants.STYLE_TEXT_DIRECTION, dirSet[dirSelect.value], ss.cells);
			mxEvent.consume(evt);
		});
	}

	// Fontsize
	var input = document.createElement('input');
	input.style.position = 'absolute';
	input.style.left = '146px';
	input.style.width = '52px';
	input.setAttribute('title', mxResources.get('fontSize'));
	stylePanel2.appendChild(input);

	// Mixed for cells of different font sizes (see installInputHandler)
	Format.addMixedValue(input, Editor.fontSizeUnit);
	
	var inputUpdate = this.installInputHandler(input, mxConstants.STYLE_FONTSIZE,
		Menus.prototype.defaultFontSize, 1, 999, ' ' + Editor.fontSizeUnit, function(fontSize)
	{
		var node = graph.getSelectedEditingElement();

		if (node != null)
		{
			input.value = fontSize + ' ' + Editor.fontSizeUnit;
			document.execCommand('fontSize', false, '1');

			// Finds the new or updated element and sets the actual font size
			var fonts = graph.cellEditor.textarea.getElementsByTagName('font');

			for (var i = 0; i < fonts.length; i++)
			{
				if (fonts[i].getAttribute('size') == '1')
				{
					fonts[i].removeAttribute('size');
					fonts[i].style.fontSize = '';
					var css = mxUtils.getCurrentStyle(fonts[i]);
					
					if (fontSize != getAbsoluteFontSize(css))
					{
						fonts[i].style.fontSize = fontSize + 'px';
					}
					else if (fonts[i].getAttribute('style') == '')
					{
						fonts[i].removeAttribute('style');
					}
				}
			}
		}
	}, true);
	
	var stepper = this.createStepper(input, function(evt)
	{
		inputUpdate(evt, true);
	}, 1, true, Menus.prototype.defaultFontSize);
	stepper.style.display = input.style.display;
	stepper.style.left = '198px';

	if (ss.style[mxConstants.STYLE_FONTSIZE] == 'inherit')
	{
		input.style.display = 'none';
		stepper.style.display = 'none';
	}
	
	stylePanel2.appendChild(stepper);
	var bgColorApply = null;
	var currentBgColor = graph.shapeBackgroundColor;
	var fontColorApply = null;
	var currentFontColor = graph.shapeForegroundColor;

	// Used for RBG and HEX default background color matching
	var temp = mxUtils.getLightDarkColor(graph.shapeBackgroundColor);
	var rgbBgColor = 'light-dark(' +
		mxUtils.hex2rgb(temp.light) + ', ' +
		mxUtils.hex2rgb(temp.dark) + ')';

	var bgPanel = (graph.cellEditor.isContentEditing()) ?
		// Font background color option for selection text
		this.createColorOption(mxResources.get('backgroundColor'), function()
		{
			return (currentBgColor == graph.shapeBackgroundColor ||
				currentBgColor == rgbBgColor) ? 'default' : currentBgColor;
		}, function(color)
		{
			if (graph.cellEditor.textarea != null)
			{
				if (color == 'default')
				{
					color = graph.shapeBackgroundColor;
				}

				Graph.setTextColor(graph.cellEditor.textarea, color, false);

				// Updates the cached color so the synchronous re-read of the
				// checkbox state in apply reflects the color set above, the
				// async update via updateCssHandler runs after this
				currentBgColor = color;
				ui.fireEvent(new mxEventObject('styleChanged',
					'keys', [mxConstants.STYLE_LABEL_BACKGROUNDCOLOR],
					'values', [color], 'cells', ss.cells));
			}
		}, 'default',
		{
			install: function(apply) { bgColorApply = apply; },
			destroy: function() { bgColorApply = null; }
		}, null, null, graph.shapeBackgroundColor) :
		// Label background option for shape
		this.createLabelBackgroundOption();

	var borderPanel = this.createCellColorOption(mxResources.get('borderColor'),
		mxConstants.STYLE_LABEL_BORDERCOLOR, 'default', null, null,
		graph.shapeForegroundColor);

	// Gets default colors for selection
	var defs = (ss.vertices.length >= 1) ?
		graph.stylesheet.getDefaultVertexStyle() :
		graph.stylesheet.getDefaultEdgeStyle();
	var defaultFontColor = (defs[mxConstants.STYLE_FONTCOLOR] != null &&
		defs[mxConstants.STYLE_FONTCOLOR] != 'default') ?
		defs[mxConstants.STYLE_FONTCOLOR] : graph.shapeForegroundColor;

	var panel = (graph.cellEditor.isContentEditing()) ?
		// Font color option for selection text, which shows the font color
		// of the label for text without a color of its own. Default sets the
		// default color for the label if all text is selected, and otherwise
		// the font color of the label for the selected text.
		this.createColorOption(mxResources.get('fontColor'), function()
		{
			return (currentFontColor == 'default') ?
				graph.getEditingLabelFontColor() : currentFontColor;
		}, function(color)
		{
			if (graph.cellEditor.textarea != null)
			{
				var cell = graph.setEditingFontColor(color);

				ui.fireEvent(new mxEventObject('styleChanged',
					'keys', [mxConstants.STYLE_FONTCOLOR],
					'values', [(cell == null && color == 'default') ?
						mxConstants.NONE : color],
					'cells', (cell != null) ? [cell] : ss.cells));
			}
		}, 'default',
		{
			install: function(apply) { fontColorApply = apply; },
			destroy: function() { fontColorApply = null; }
		}, null, true, function()
		{
			var color = graph.getEditingLabelFontColor();

			return (color == 'default' || graph.cellEditor.isAllTextSelected()) ?
				defaultFontColor : color;
		}) :
		// Font color option for shape
		this.createCellColorOption(mxResources.get('fontColor'),
			mxConstants.STYLE_FONTCOLOR, 'default', function(color)
		{
			if (color == mxConstants.NONE)
			{
				bgPanel.style.display = 'none';
			}
			else
			{
				bgPanel.style.display = '';
			}
			
			borderPanel.style.display = bgPanel.style.display;
		}, function(color)
		{
			// createCellColorOption already applied the color to the current
			// selection via setCellStyles. Avoid a second setCellStyles call
			// against the stale ss.cells closure (which leaked font color
			// changes onto cells the user no longer had selected). The label
			// visibility and element updates use the fresh selection too.
			var cells = ui.getSelectionState().cells;

			if (color == mxConstants.NONE)
			{
				graph.setCellStyles(mxConstants.STYLE_NOLABEL, '1', cells);
			}
			else
			{
				graph.setCellStyles(mxConstants.STYLE_NOLABEL, null, cells);
			}

			graph.updateLabelElements(cells, function(elt)
			{
				elt.removeAttribute('color');
				elt.style.color = null;
			});
		}, graph.shapeForegroundColor);

	if (ss.style[mxConstants.STYLE_FONTCOLOR] == 'inherit')
	{
		panel.style.display = 'none';
	}

	colorPanel.appendChild(panel);
	// Hide label background/border options for curvedText shapes
	// (SVG textPath does not support label backgrounds)
	if (ss.style[mxConstants.STYLE_SHAPE] == 'curvedText')
	{
		bgPanel.style.display = 'none';
		borderPanel.style.display = 'none';
	}

	if (graph.cellEditor.isContentEditing())
	{
		colorPanel.appendChild(bgPanel);
	}
	else
	{
		// The label background is a list like the position and the writing
		// direction, so it is the last row before the color section and
		// takes the bottom margin of the writing direction
		container.appendChild(bgPanel);

		if (bgPanel.style.display != 'none')
		{
			bgPanel.style.marginBottom = stylePanel5.style.marginBottom;
			stylePanel5.style.marginBottom = '';
		}
	}

	var textShadow = this.createCellOption(mxResources.get('shadow'),
		mxConstants.STYLE_TEXT_SHADOW, 0);
	textShadow.style.width = '100%';

	if (!Editor.enableShadowOption)
	{
		textShadow.getElementsByTagName('input')[0].setAttribute('disabled', 'disabled');
		mxUtils.setOpacity(textShadow, 60);
	}

	if (!graph.cellEditor.isContentEditing())
	{
		colorPanel.appendChild(borderPanel);
		colorPanel.appendChild(textShadow);
	}

	container.appendChild(colorPanel);

	var extraPanel = this.createPanel();
	extraPanel.style.paddingTop = '2px';
	extraPanel.style.paddingBottom = '4px';
	
	var wwCells = graph.filterSelectionCells(mxUtils.bind(this, function(cell)
	{
		var state = graph.view.getState(cell);

		return state == null ||
			graph.getModel().isEdge(cell) ||
			graph.isAutoSizeState(state);
	}));

	var state = graph.view.getState(graph.getSelectionCell());
	var formatted = mxUtils.getValue(ss.style, 'html', 0) == '1';

	// Uses svgWhiteSpace when convertToSvg is active, whiteSpace otherwise
	// (vertical text always uses foreignObject, see mxUtils.convertHtmlToSvg)
	var isSvgMode = formatted && !mxUtils.isVerticalTextDirection(ss.style[mxConstants.STYLE_TEXT_DIRECTION]) &&
		((graph.getSelectionCount() > 1 && ss.style['convertToSvg'] == '1') ||
		(graph.getSelectionCount() == 1 && state != null && state.text != null &&
		state.text.node != null && state.text.node.getElementsByTagName('foreignObject').length == 0));

	var wwStyleKey = isSvgMode ? 'svgWhiteSpace' : mxConstants.STYLE_WHITE_SPACE;
	var wwOpt = this.createCellOption(mxResources.get('wordWrap'), wwStyleKey,
		null, 'wrap', 'null', null, null, true, wwCells);

	// Word wrap in edge labels only supported via labelWidth style
	if (wwCells.length > 0)
	{
		extraPanel.appendChild(wwOpt);
	}

	// Delegates switch of style to formattedText action as it also convertes newlines
	var htmlOpt = this.createCellOption(mxResources.get('formattedText'), 'html', 0,
		null, null, null, ui.actions.get('formattedText'));
	extraPanel.appendChild(htmlOpt);

	var convertToSvg = this.createCellOption(mxResources.get('lblToSvg'), 'convertToSvg', '0',
		null, null, function(cells, value)
	{
		// Syncs word wrap style when toggling convertToSvg
		for (var i = 0; i < cells.length; i++)
		{
			var cellStyle = graph.getCurrentCellStyle(cells[i]);

			if (value)
			{
				// Toggled ON: copy whiteSpace to svgWhiteSpace
				if (cellStyle[mxConstants.STYLE_WHITE_SPACE] == 'wrap')
				{
					graph.setCellStyles('svgWhiteSpace', 'wrap', [cells[i]]);
				}
			}
			else
			{
				// Toggled OFF: copy svgWhiteSpace to whiteSpace
				if (cellStyle['svgWhiteSpace'] == 'wrap')
				{
					graph.setCellStyles(mxConstants.STYLE_WHITE_SPACE, 'wrap', [cells[i]]);
				}
			}
		}
	});
	extraPanel.appendChild(convertToSvg);

	// Aligns the label tangentially to its connector (edges and edge labels
	// only). Overrides the manual angle in the Arrange tab while active.
	if (Editor.enableAutoRotateLabels &&
		((ss.edges.length == 1 && ss.vertices.length == 0) ||
		(ss.containsLabel && ss.edges.length == 0)))
	{
		var autoRotate = this.createCellOption(mxResources.get('autoRotateLabel'),
			'labelAutoRotate', '0', '1', '0');
		extraPanel.appendChild(autoRotate);
	}

	var convertInput = convertToSvg.getElementsByTagName('input')[0];

	// Wrapped plain text (whiteSpace=wrap) renders via foreignObject like html=1,
	// so it can be converted to SVG; only unwrapped plain text renders as native
	// SVG already and has nothing to convert. Mirrors graph.isHtmlLabel.
	var htmlLabel = formatted || ss.style[mxConstants.STYLE_WHITE_SPACE] == 'wrap';

	if (!htmlLabel)
	{
		// Keeps a checked option enabled so that it can be unchecked
		if (!convertInput.checked)
		{
			convertToSvg.style.opacity = '0.5';
			convertInput.setAttribute('disabled', 'disabled');
			ui.addFormatDisabledReason(convertToSvg, 'requiresFormattedTextOrWordWrap');
		}
	}
	else
	{
		// Disables option if the conversion is not possible for any selected
		// cell's label, using a dry-run of the same code that the renderer
		// uses for the actual conversion (see mxUtils.canConvertHtmlToSvg)
		var hasUnsupported = false;
		var cells = graph.getSelectionCells();

		for (var i = 0; i < cells.length && !hasUnsupported; i++)
		{
			var cellState = graph.view.getState(cells[i]);

			// Only labels with HTML markup (html=1) can contain tags or vertical
			// writing modes that have no native SVG equivalent; plain-text labels
			// have nothing to convert and stay enabled, including whiteSpace=wrap
			// (which renders via foreignObject but holds no HTML). Gating on html=1
			// also keeps unsanitized labels out of canConvertHtmlToSvg (which
			// assigns to innerHTML): getLabelValue runs DOMPurify only for html=1,
			// so an editable=0 plain-text sibling can no longer smuggle a raw label
			// into the dry-run conversion below (stored XSS on file open).
			if (cellState != null && mxUtils.getValue(cellState.style, 'html', '0') == '1')
			{
				var label = graph.cellRenderer.getLabelValue(cellState);

				if (label != null && label.length > 0 && !mxUtils.canConvertHtmlToSvg(label, {
					dir: cellState.style[mxConstants.STYLE_TEXT_DIRECTION],
					fontSize: mxUtils.getValue(cellState.style, mxConstants.STYLE_FONTSIZE,
						mxConstants.DEFAULT_FONTSIZE)}))
				{
					hasUnsupported = true;
				}
			}
		}

		if (hasUnsupported)
		{
			// Keeps a checked option enabled so that it can be unchecked
			if (!convertInput.checked)
			{
				convertToSvg.style.opacity = '0.5';
				convertInput.setAttribute('disabled', 'disabled');
				convertToSvg.setAttribute('title',
					'Label contains unsupported HTML or vertical text for SVG conversion. ' +
					'Supported: H1-H6, P, PRE, BLOCKQUOTE, DIV, B, I, U, STRIKE, ' +
					'SUP, SUB, SPAN, FONT, BR (without background color).');
			}
			else
			{
				// Visible warning as tooltips are not available on touch devices
				var warning = document.createElement('span');
				warning.style.marginLeft = '4px';
				warning.style.cursor = 'default';
				mxUtils.write(warning, '⚠︎');
				convertToSvg.appendChild(warning);
				convertToSvg.setAttribute('title',
					'Label cannot be converted to SVG and falls back to HTML rendering. ' +
					'Uncheck to remove the style.');
			}
		}
	}

	var autosizeOpt = this.createCellOption(mxResources.get('autosizeText'),
		'autosizeText', '0', null, null, mxUtils.bind(this, function(cells, value)
	{
		if (value)
		{
			for (var i = 0; i < cells.length; i++)
			{
				if (graph.model.isVertex(cells[i]))
				{
					graph.updateAutosizeTextFontSize(cells[i]);
				}
			}
		}
	}));

	// Automatic font size scales the font to the cell bounds, so it is only
	// meaningful when the cell can be resized (hidden for fixed-size labels
	// such as edge labels with resizable=0)
	if (ss.vertices.length > 0 && ss.resizable)
	{
		extraPanel.appendChild(autosizeOpt);
	}

	// Flows wrapped label text along the shape outline, only shown for
	// shapes with a supported outline (see Graph.shapeInsideOutlines)
	var shapeInsideSupported = ss.vertices.length > 0 &&
		ss.vertices.length == ss.cells.length;

	for (var i = 0; i < ss.vertices.length && shapeInsideSupported; i++)
	{
		var geo = graph.getCellGeometry(ss.vertices[i]);
		shapeInsideSupported = geo != null && graph.getShapeInsideOutline(
			graph.getCurrentCellStyle(ss.vertices[i]),
			geo.width, geo.height) != null;
	}

	if (shapeInsideSupported)
	{
		var fitOpt = this.createCellOption(mxResources.get('fitTextToShape'),
			'shapeInside', '0', null, null, mxUtils.bind(this, function(cells, value)
		{
			// Forces a repaint of the text flow
			for (var i = 0; i < cells.length; i++)
			{
				graph.refresh(cells[i]);
			}
		}));

		// Requires word wrap
		if (mxUtils.getValue(ss.style, mxConstants.STYLE_WHITE_SPACE, null) != 'wrap')
		{
			fitOpt.getElementsByTagName('input')[0].setAttribute('disabled', 'disabled');
			fitOpt.style.opacity = '0.5';
			ui.addFormatDisabledReason(fitOpt, 'requiresWordWrap');
		}

		extraPanel.appendChild(fitOpt);
	}

	if (!ui.isOffline() || mxClient.IS_CHROMEAPP || EditorUi.isElectronApp)
	{
		convertToSvg.getElementsByTagName('span')[0].style.maxWidth = '172px';
		convertToSvg.appendChild(ui.menus.createHelpLink(
			'https://www.drawio.com/docs/manual/text/svg-labels/'));
	}

	var spacingPanel = this.createPanel();
	spacingPanel.style.height = '86px';

	// Same layout as the group padding with the global spacing on the left
	var topUpdate, globalUpdate, leftUpdate, bottomUpdate, rightUpdate;
	var leftSpacing = this.addUnitInput(spacingPanel, this.getUnit(), 87, 52, function()
	{
		leftUpdate.apply(this, arguments);
	}, this.getUnitStep(), null, null, this.isFloatUnit());
	leftSpacing.setAttribute('title', mxResources.get('left'));
	var topSpacing = this.addUnitInput(spacingPanel, this.getUnit(), 16, 52, function()
	{
		topUpdate.apply(this, arguments);
	}, this.getUnitStep(), null, null, this.isFloatUnit());
	topSpacing.setAttribute('title', mxResources.get('top'));

	mxUtils.br(spacingPanel);
	this.addLabel(spacingPanel, mxResources.get('left'), 87, 64);
	this.addLabel(spacingPanel, mxResources.get('top'), 16, 64);
	mxUtils.br(spacingPanel);
	mxUtils.br(spacingPanel);

	var globalSpacing = this.addUnitInput(spacingPanel, this.getUnit(), 158, 52, function()
	{
		globalUpdate.apply(this, arguments);
	}, this.getUnitStep(), null, null, this.isFloatUnit());
	globalSpacing.setAttribute('title', mxResources.get('global'));
	var bottomSpacing = this.addUnitInput(spacingPanel, this.getUnit(), 87, 52, function()
	{
		bottomUpdate.apply(this, arguments);
	}, this.getUnitStep(), null, null, this.isFloatUnit());
	bottomSpacing.setAttribute('title', mxResources.get('bottom'));
	var rightSpacing = this.addUnitInput(spacingPanel, this.getUnit(), 16, 52, function()
	{
		rightUpdate.apply(this, arguments);
	}, this.getUnitStep(), null, null, this.isFloatUnit());
	rightSpacing.setAttribute('title', mxResources.get('right'));

	mxUtils.br(spacingPanel);
	this.addLabel(spacingPanel, mxResources.get('global'), 158, 64);
	this.addLabel(spacingPanel, mxResources.get('bottom'), 87, 64);
	this.addLabel(spacingPanel, mxResources.get('right'), 16, 64);

	// Label width controls the wrapping width of the label independent of the
	// shape size (the labelWidth style). An empty value removes the style so the
	// label falls back to wrapping at the cell width.
	var labelWidthPanel = this.createPanel();
	labelWidthPanel.className = 'geFormatEntry';
	mxUtils.write(labelWidthPanel, mxResources.get('labelWidth'));
	labelWidthPanel.setAttribute('title', mxResources.get('labelWidth'));

	var labelWidthUpdate = mxUtils.bind(this, function(evt)
	{
		// The focus leaving the untouched field writes nothing
		if (Format.isUntouchedBlur(labelWidth, evt))
		{
			mxEvent.consume(evt);

			return;
		}

		var value = (this.isFloatUnit()) ? parseFloat(labelWidth.value) : parseInt(labelWidth.value);

		// Mixed without a number changes nothing, a typed value applies to all
		if (isNaN(value) && labelWidth.formatMixed)
		{
			mxEvent.consume(evt);

			return;
		}

		value = (isNaN(value)) ? null : Math.max(1, this.fromUnit(value));

		if (this.isMixedStyleValue(ui.getSelectionState(), mxConstants.STYLE_LABEL_WIDTH, '') ||
			value != mxUtils.getValue(ui.getSelectionState().style, mxConstants.STYLE_LABEL_WIDTH, null))
		{
			if (graph.isEditing())
			{
				graph.stopEditing(true);
			}

			var cells = ui.getSelectionState().cells;

			graph.getModel().beginUpdate();
			try
			{
				graph.setCellStyles(mxConstants.STYLE_LABEL_WIDTH, value, cells);
				ui.fireEvent(new mxEventObject('styleChanged', 'keys', [mxConstants.STYLE_LABEL_WIDTH],
					'values', [value], 'cells', cells));
			}
			finally
			{
				graph.getModel().endUpdate();
			}
		}

		labelWidth.value = (value == null) ? '' : this.inUnit(value) + ' ' + this.getUnit();
		mxEvent.consume(evt);
	});

	var labelWidth = this.addUnitInput(labelWidthPanel, this.getUnit(), 16, 52, function()
	{
		labelWidthUpdate.apply(this, arguments);
	}, this.getUnitStep(), null, null, this.isFloatUnit());
	labelWidth.setAttribute('title', mxResources.get('labelWidth'));

	Format.trackFieldEdits(labelWidth);
	mxEvent.addListener(labelWidth, 'change', labelWidthUpdate);
	mxEvent.addListener(labelWidth, 'blur', labelWidthUpdate);

	// Label padding controls the space between the label text and its
	// background box (the labelPadding style, 1-4 CSS-style shorthand
	// values). The panel is only visible while a label background or
	// border color or a gap is set as the padding is not used otherwise
	// (see mxCellRenderer.getLabelGap).
	var labelPaddingPanel = this.createPanel();
	labelPaddingPanel.className = 'geFormatEntry';
	labelPaddingPanel.setAttribute('title', mxResources.get('labelPadding'));

	var labelPaddingTitle = document.createElement('span');
	labelPaddingTitle.className = 'geStyleLabel';
	labelPaddingTitle.style.maxWidth = '140px';
	mxUtils.write(labelPaddingTitle, mxResources.get('labelPadding'));
	labelPaddingPanel.appendChild(labelPaddingTitle);

	var labelPaddingUpdate = mxUtils.bind(this, function(evt)
	{
		// The focus leaving the untouched field writes nothing
		if (Format.isUntouchedBlur(labelPadding, evt))
		{
			mxEvent.consume(evt);

			return;
		}

		var tokens = labelPadding.value.match(/\d*\.?\d+/g);
		var value = (tokens != null) ? tokens.slice(0, 4).map(Number).join(' ') : null;

		// Mixed without a number changes nothing and shows Mixed again (eg.
		// for a space), a typed value applies to all
		if (tokens == null && labelPadding.formatMixed)
		{
			labelPadding.value = '';
			mxEvent.consume(evt);

			return;
		}

		// An all-zero value is the default and removes the style
		if (mxUtils.parseCssSpacing(value) == null)
		{
			value = null;
		}

		if (this.isMixedStyleValue(ui.getSelectionState(), mxConstants.STYLE_LABEL_PADDING, '') ||
			value != mxUtils.getValue(ui.getSelectionState().style, mxConstants.STYLE_LABEL_PADDING, null))
		{
			if (graph.isEditing())
			{
				graph.stopEditing(true);
			}

			var cells = ui.getSelectionState().cells;

			graph.getModel().beginUpdate();
			try
			{
				graph.setCellStyles(mxConstants.STYLE_LABEL_PADDING, value, cells);
				ui.fireEvent(new mxEventObject('styleChanged', 'keys', [mxConstants.STYLE_LABEL_PADDING],
					'values', [value], 'cells', cells));
			}
			finally
			{
				graph.getModel().endUpdate();
			}
		}

		labelPadding.value = (value == null) ? '' : value;
		Format.setFieldMixed(labelPadding, false);
		mxEvent.consume(evt);
	});

	var labelPadding = document.createElement('input');
	labelPadding.style.position = 'absolute';
	labelPadding.style.left = (216 - 16 - 52) + 'px';
	labelPadding.style.width = '52px';
	labelPadding.setAttribute('title', mxResources.get('labelPadding'));
	labelPaddingPanel.appendChild(labelPadding);

	// Steps all values of the CSS-style shorthand
	var labelPaddingStepper = this.createStepper(labelPadding, labelPaddingUpdate, 1, null, null, null,
		function(increment)
	{
		var tokens = labelPadding.value.match(/\d*\.?\d+/g);
		tokens = (tokens != null) ? tokens.slice(0, 4).map(Number) : [0];

		for (var i = 0; i < tokens.length; i++)
		{
			tokens[i] = Math.max(0, tokens[i] + increment);
		}

		labelPadding.value = tokens.join(' ');
	});
	labelPaddingStepper.style.left = (216 - 16) + 'px';
	labelPaddingPanel.appendChild(labelPaddingStepper);

	Format.trackFieldEdits(labelPadding);
	mxEvent.addListener(labelPadding, 'change', labelPaddingUpdate);
	mxEvent.addListener(labelPadding, 'blur', labelPaddingUpdate);

	// Width of the label border (the labelBorderWidth style), only visible
	// while a label border color is set
	var labelBorderWidthPanel = this.createPanel();
	labelBorderWidthPanel.className = 'geFormatEntry';
	mxUtils.write(labelBorderWidthPanel, mxResources.get('borderWidth'));
	labelBorderWidthPanel.setAttribute('title', mxResources.get('borderWidth'));
	var labelBorderWidthUpdate = null;

	var labelBorderWidth = this.addUnitInput(labelBorderWidthPanel, this.getUnit(), 16, 52, function()
	{
		labelBorderWidthUpdate.apply(this, arguments);
	}, this.getUnitStep(), null, null, this.isFloatUnit());
	labelBorderWidth.setAttribute('title', mxResources.get('borderWidth'));

	if (!graph.cellEditor.isContentEditing())
	{
		var advancedSec = this.createCollapsibleSection(mxResources.get('moreOptions'), true);
		advancedSec.contentDiv.appendChild(extraPanel);
		advancedSec.contentDiv.appendChild(labelWidthPanel);
		advancedSec.contentDiv.appendChild(labelPaddingPanel);
		advancedSec.contentDiv.appendChild(labelBorderWidthPanel);
		container.appendChild(advancedSec.wrapper);
		var opacityPanel = this.createRelativeOption(mxResources.get('opacity'), mxConstants.STYLE_TEXT_OPACITY);
		opacityPanel.style.borderTopStyle = 'solid';
		opacityPanel.style.borderTopWidth = '1px';
		opacityPanel.style.padding = '6px 0';
		container.appendChild(opacityPanel);

		var spacingSec = this.createCollapsibleSection(mxResources.get('spacing'), true);
		spacingSec.contentDiv.appendChild(spacingPanel);
		container.appendChild(spacingSec.wrapper);
	}
	else
	{
		var selState = null;
		var lineHeightInput = null;
		
		container.appendChild(this.createRelativeOption(mxResources.get('lineheight'), null, null, function(input)
		{
			var value = (input.value == '') ? 120 : parseInt(input.value);
			value = Math.max(0, (isNaN(value)) ? 120 : value);

			if (window.getSelection)
			{
				if (selState != null)
				{
					graph.cellEditor.restoreSelection(selState);
					selState = null;
				}

				// Updates line height of selected element and all selected child elements
				var node = graph.getSelectedEditingElement();

				// Wraps all text in a div to set line height
				if (graph.cellEditor.textarea != null && node == graph.cellEditor.textarea)
				{
					var sel = window.getSelection();
					
					if (sel.getRangeAt && sel.rangeCount > 0)
					{
						// Wraps the selection in a new div
						var range = sel.getRangeAt(0);
						node = document.createElement('div');
						node.appendChild(range.extractContents());
						graph.cellEditor.textarea.innerHTML = '';
						graph.cellEditor.textarea.appendChild(node);
						sel.removeAllRanges();

						// Selects the new div
						var range = new Range();
						range.selectNodeContents(node);
						sel.addRange(range);
					}
				}

				// Only changes the line height if the selection is inside the cell
				// editor (eg. ignores a Ctrl+A selection outside the canvas)
				if (graph.cellEditor.textarea != null &&
					graph.cellEditor.textarea.contains(node))
				{
					if (node != graph.cellEditor.textarea)
					{
						setLineHeight(node, value);
					}

					// Sets line height on all selected elements
					// as the resulting line height depends on
					// the font size of the element
					var elts = node.getElementsByTagName('*');
					var selection = window.getSelection();

					for (var i = 0; i < elts.length; i++)
					{
						if (selection.containsNode(elts[i], true))
						{
							setLineHeight(elts[i], value);
						}
					}
				}
			}

			input.value = value + ' %';
		}, function(input)
		{
			// Used in CSS handler to update current value
			lineHeightInput = input;

			mxEvent.addGestureListeners(input, mxUtils.bind(this, function(evt)
			{
				if (document.activeElement == graph.cellEditor.textarea)
				{
					selState = graph.cellEditor.saveSelection();
				}
			}));
			
			mxEvent.addListener(input, 'touchstart', function()
			{
				if (document.activeElement == graph.cellEditor.textarea)
				{
					selState = graph.cellEditor.saveSelection();
				}
			});
			
			// Default value for lineHeight is 1.2
			input.value = '120 %';
		}));
		
		var insertPanel = stylePanel.cloneNode(false);
		ui.toolbar.addItems(['link', 'image'], insertPanel, true, [Editor.linkImage, Editor.imageImage]);

		var btns = [
			ui.addButton(Editor.horizontalRuleImage, mxResources.get('insertHorizontalRule'),
			function()
			{
				document.execCommand('inserthorizontalrule', false);
			}, insertPanel),
			ui.toolbar.addMenu(new Menu(mxUtils.bind(this, function(menu)
			{
				ui.menus.addInsertTableItem(menu, null, null, false);
			})), null, Editor.tableImage, insertPanel)];

		// Names the table menu for screen readers as it shows only an image
		btns[1].setAttribute('title', mxResources.get('table'));

		var wrapper2 = this.createPanel();
		wrapper2.appendChild(this.createTitle(mxResources.get('insert')));
		wrapper2.appendChild(insertPanel);
		container.appendChild(wrapper2);
		
		var tablePanel = stylePanel.cloneNode(false);
		
		var btns = [
			ui.addButton(Editor.addColumnLeftImage, mxResources.get('insertColumnBefore'),
			mxUtils.bind(this, function()
			{
				try
				{
					if (currentTable != null)
					{
						graph.insertColumn(currentTable, (tableCell != null) ? tableCell.cellIndex : 0);
					}
				}
				catch (e)
				{
					ui.handleError(e);
				}
			}), tablePanel),
			ui.addButton(Editor.addColumnRightImage, mxResources.get('insertColumnAfter'),
			mxUtils.bind(this, function()
			{
				try
				{
					if (currentTable != null)
					{
						graph.insertColumn(currentTable, (tableCell != null) ? tableCell.cellIndex + 1 : -1);
					}
				}
				catch (e)
				{
					ui.handleError(e);
				}
			}), tablePanel),
			ui.addButton(Editor.removeColumnImage, mxResources.get('deleteColumn'),
			mxUtils.bind(this, function()
			{
				try
				{
					if (currentTable != null && tableCell != null)
					{
						graph.deleteColumn(currentTable, tableCell.cellIndex);
					}
				}
				catch (e)
				{
					ui.handleError(e);
				}
			}), tablePanel),
			ui.addButton(Editor.addRowAboveImage, mxResources.get('insertRowBefore'),
			mxUtils.bind(this, function()
			{
				try
				{
					if (currentTable != null && tableRow != null)
					{
						graph.insertRow(currentTable, tableRow.sectionRowIndex);
					}
				}
				catch (e)
				{
					ui.handleError(e);
				}
			}), tablePanel),
			ui.addButton(Editor.addRowBelowImage, mxResources.get('insertRowAfter'),
			mxUtils.bind(this, function()
			{
				try
				{
					if (currentTable != null && tableRow != null)
					{
						graph.insertRow(currentTable, tableRow.sectionRowIndex + 1);
					}
				}
				catch (e)
				{
					ui.handleError(e);
				}
			}), tablePanel),
			ui.addButton(Editor.removeRowImage, mxResources.get('deleteRow'),
			mxUtils.bind(this, function()
			{
				try
				{
					if (currentTable != null && tableRow != null)
					{
						graph.deleteRow(currentTable, tableRow.sectionRowIndex);
					}
				}
				catch (e)
				{
					ui.handleError(e);
				}
			}), tablePanel)];
	btns[2].style.marginRight = '10px';
	
	var wrapper3 = this.createPanel();
	wrapper3.appendChild(this.createTitle(mxResources.get('table')));
	wrapper3.appendChild(tablePanel);

	var tablePanel2 = stylePanel.cloneNode(false);
	
	var btns = [
		ui.addButton(Editor.strokeColorImage, mxResources.get('borderColor'),
		mxUtils.bind(this, function(evt)
		{
			if (currentTable != null)
			{
				// Converts rgb(r,g,b) values
				var color = currentTable.style.borderColor.replace(
						/\brgb\s*\(\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)\s*\)/g,
						function($0, $1, $2, $3) {
							return "#" + ("0"+Number($1).toString(16)).substr(-2) + ("0"+Number($2).toString(16)).substr(-2) + ("0"+Number($3).toString(16)).substr(-2);
						});
				ui.pickColor(color, function(newColor)
				{
					var targetElt = (tableCell != null && (evt == null || !mxEvent.isShiftDown(evt))) ? tableCell : currentTable;

					if (targetElt != null)
					{
						graph.processElements(targetElt, function(elt)
						{
							elt.style.border = null;
						});

						if (newColor == null || newColor == mxConstants.NONE)
						{
							targetElt.removeAttribute('border');
							targetElt.style.border = '';
							targetElt.style.borderCollapse = '';
						}
						else
						{
							targetElt.setAttribute('border', '1');
							targetElt.style.border = '1px solid ' + newColor;
							targetElt.style.borderCollapse = 'collapse';
						}
					}
				}, null, null, null, mxResources.get('borderColor'));
			}
		}), tablePanel2),
		ui.addButton(Editor.fillColorImage, mxResources.get('backgroundColor'),
		mxUtils.bind(this, function(evt)
		{
			// Converts rgb(r,g,b) values
			if (currentTable != null)
			{
				var color = currentTable.style.backgroundColor.replace(
						/\brgb\s*\(\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)\s*\)/g,
						function($0, $1, $2, $3) {
							return "#" + ("0"+Number($1).toString(16)).substr(-2) + ("0"+Number($2).toString(16)).substr(-2) + ("0"+Number($3).toString(16)).substr(-2);
						});
				ui.pickColor(color, function(newColor)
				{
					var targetElt = (tableCell != null && (evt == null || !mxEvent.isShiftDown(evt))) ? tableCell : currentTable;

					if (targetElt != null)
					{
						graph.processElements(targetElt, function(elt)
						{
							elt.style.backgroundColor = null;
						});

						if (newColor == null || newColor == mxConstants.NONE)
						{
							targetElt.style.backgroundColor = '';
						}
						else
						{
							targetElt.style.backgroundColor = newColor;
						}
					}
				}, null, null, null, mxResources.get('backgroundColor'));
			}
		}), tablePanel2),
		ui.addButton(Editor.spacingImage, mxResources.get('spacing'),
		function()
		{
			if (currentTable != null)
			{
				// The dialog takes the focus, which resets currentTable
				var table = currentTable;
				var value = table.getAttribute('cellPadding') || 0;
				
				var dlg = new FilenameDialog(ui, value, mxResources.get('apply'),
					mxUtils.bind(this, function(newValue)
				{
					if (newValue != null && newValue.length > 0)
					{
						table.setAttribute('cellPadding', newValue);
					}
					else
					{
						table.removeAttribute('cellPadding');
					}
				}), mxResources.get('spacing'));
				ui.showDialog(dlg.container, 300, 80, true, true);
				dlg.init();
			}
		}, tablePanel2),
		ui.addButton(Editor.alignLeftImage, mxResources.get('left'),
		function()
		{
			if (currentTable != null)
			{
				currentTable.setAttribute('align', 'left');
			}
		}, tablePanel2),
		ui.addButton(Editor.alignCenterImage, mxResources.get('center'),
		function()
		{
			if (currentTable != null)
			{
				currentTable.setAttribute('align', 'center');
			}
		}, tablePanel2),
		ui.addButton(Editor.alignRightImage, mxResources.get('right'),
		function()
		{
			if (currentTable != null)
			{
				currentTable.setAttribute('align', 'right');
			}
		}, tablePanel2)];
		btns[2].style.marginRight = '10px';
		
		wrapper3.appendChild(tablePanel2);
		container.appendChild(wrapper3);
		
		tableWrapper = wrapper3;
	}
	
	function setSelected(elt, selected)
	{
		if (selected)
		{
			elt.classList.add('geActiveItem');
		}
		else
		{
			elt.classList.remove('geActiveItem');
		}
	};

	// Updates font style state before typing
	for (var i = 0; i < 3; i++)
	{
		(function(index)
		{
			mxEvent.addListener(fontStyleItems[index], 'click', function()
			{
				setSelected(fontStyleItems[index], fontStyleItems[index].style.backgroundImage == '');
			});
		})(i);
	}

	var listener = mxUtils.bind(this, function(sender, evt, force)
	{
		ss = ui.getSelectionState();
		var fontStyle = mxUtils.getValue(ss.style, mxConstants.STYLE_FONTSTYLE, 0);
		setSelected(fontStyleItems[0], (fontStyle & mxConstants.FONT_BOLD) == mxConstants.FONT_BOLD);
		setSelected(fontStyleItems[1], (fontStyle & mxConstants.FONT_ITALIC) == mxConstants.FONT_ITALIC);
		setSelected(fontStyleItems[2], (fontStyle & mxConstants.FONT_UNDERLINE) == mxConstants.FONT_UNDERLINE);
		ui.toolbar.setMenuText(fontMenu, mxUtils.getValue(ss.style, mxConstants.STYLE_FONTFAMILY,
			Menus.prototype.defaultFont));

		setSelected(verticalItem, mxUtils.getValue(ss.style, mxConstants.STYLE_HORIZONTAL, '1') == '0');
		
		if (force || document.activeElement != input)
		{
			var tmp = parseFloat(mxUtils.getValue(ss.style, mxConstants.STYLE_FONTSIZE, Menus.prototype.defaultFontSize));
			input.value = (this.isMixedStyleValue(ss, mxConstants.STYLE_FONTSIZE, Menus.prototype.defaultFontSize)) ?
				' ' + Editor.fontSizeUnit : ((isNaN(tmp)) ? '' : tmp + ' ' + Editor.fontSizeUnit);
		}
		
		var align = mxUtils.getValue(ss.style, mxConstants.STYLE_ALIGN, mxConstants.ALIGN_CENTER);
		setSelected(left, align == mxConstants.ALIGN_LEFT);
		setSelected(center, align == mxConstants.ALIGN_CENTER);
		setSelected(right, align == mxConstants.ALIGN_RIGHT);
		
		var valign = mxUtils.getValue(ss.style, mxConstants.STYLE_VERTICAL_ALIGN, mxConstants.ALIGN_MIDDLE);
		setSelected(top, valign == mxConstants.ALIGN_TOP);
		setSelected(middle, valign == mxConstants.ALIGN_MIDDLE);
		setSelected(bottom, valign == mxConstants.ALIGN_BOTTOM);
		
		var pos = mxUtils.getValue(ss.style, mxConstants.STYLE_LABEL_POSITION, mxConstants.ALIGN_CENTER);
		var vpos = mxUtils.getValue(ss.style, mxConstants.STYLE_VERTICAL_LABEL_POSITION, mxConstants.ALIGN_MIDDLE);
		
		if (pos == mxConstants.ALIGN_LEFT && vpos == mxConstants.ALIGN_TOP)
		{
			positionSelect.value = 'topLeft';
		}
		else if (pos == mxConstants.ALIGN_CENTER && vpos == mxConstants.ALIGN_TOP)
		{
			positionSelect.value = 'top';
		}
		else if (pos == mxConstants.ALIGN_RIGHT && vpos == mxConstants.ALIGN_TOP)
		{
			positionSelect.value = 'topRight';
		}
		else if (pos == mxConstants.ALIGN_LEFT && vpos == mxConstants.ALIGN_BOTTOM)
		{
			positionSelect.value = 'bottomLeft';
		}
		else if (pos == mxConstants.ALIGN_CENTER && vpos == mxConstants.ALIGN_BOTTOM)
		{
			positionSelect.value = 'bottom';
		}
		else if (pos == mxConstants.ALIGN_RIGHT && vpos == mxConstants.ALIGN_BOTTOM)
		{
			positionSelect.value = 'bottomRight';
		}
		else if (pos == mxConstants.ALIGN_LEFT)
		{
			positionSelect.value = 'left';
		}
		else if (pos == mxConstants.ALIGN_RIGHT)
		{
			positionSelect.value = 'right';
		}
		else
		{
			positionSelect.value = 'center';
		}
		
		var dir = mxUtils.getValue(ss.style, mxConstants.STYLE_TEXT_DIRECTION, mxConstants.DEFAULT_TEXT_DIRECTION);
		
		if (dir == mxConstants.TEXT_DIRECTION_RTL)
		{
			dirSelect.value = 'rightToLeft';
		}
		else if (dir == mxConstants.TEXT_DIRECTION_LTR)
		{
			dirSelect.value = 'leftToRight';
		}
		else if (dir == mxConstants.TEXT_DIRECTION_AUTO || !ss.html)
		{
			dirSelect.value = 'automatic';
		}
		else if (dir == mxConstants.TEXT_DIRECTION_VERTICAL_LR)
		{
			dirSelect.value = 'vertical-leftToRight';
		}
		else if (dir == mxConstants.TEXT_DIRECTION_VERTICAL_RL)
		{
			dirSelect.value = 'vertical-rightToLeft';
		}
		
		// Mixed for cells of different values (see getUnitFieldValue)
		if (force || document.activeElement != globalSpacing)
		{
			globalSpacing.value = this.getUnitFieldValue(ss, mxConstants.STYLE_SPACING, 2);
		}

		if (force || document.activeElement != topSpacing)
		{
			topSpacing.value = this.getUnitFieldValue(ss, mxConstants.STYLE_SPACING_TOP, 0);
		}
		
		if (force || document.activeElement != rightSpacing)
		{
			rightSpacing.value = this.getUnitFieldValue(ss, mxConstants.STYLE_SPACING_RIGHT, 0);
		}
		
		if (force || document.activeElement != bottomSpacing)
		{
			bottomSpacing.value = this.getUnitFieldValue(ss, mxConstants.STYLE_SPACING_BOTTOM, 0);
		}
		
		if (force || document.activeElement != leftSpacing)
		{
			leftSpacing.value = this.getUnitFieldValue(ss, mxConstants.STYLE_SPACING_LEFT, 0);
		}

		if (force || document.activeElement != labelWidth)
		{
			labelWidth.value = this.getUnitFieldValue(ss, mxConstants.STYLE_LABEL_WIDTH, '');
		}

		if (force || document.activeElement != labelPadding)
		{
			var mixedPadding = this.isMixedStyleValue(ss, mxConstants.STYLE_LABEL_PADDING, '');
			labelPadding.value = (mixedPadding) ? '' : mxUtils.getValue(ss.style, mxConstants.STYLE_LABEL_PADDING, '');
			Format.setFieldMixed(labelPadding, mixedPadding);
		}

		labelPaddingPanel.style.display = (mxUtils.getValue(ss.style, mxConstants.STYLE_LABEL_BACKGROUNDCOLOR,
			mxConstants.NONE) != mxConstants.NONE || mxUtils.getValue(ss.style, mxConstants.STYLE_LABEL_BORDERCOLOR,
			mxConstants.NONE) != mxConstants.NONE || ss.style['defaultLabelBackgroundColor'] == 'page') ? '' : 'none';

		if (force || document.activeElement != labelBorderWidth)
		{
			labelBorderWidth.value = this.getUnitFieldValue(ss, mxConstants.STYLE_LABEL_BORDER_WIDTH, 1);
		}

		labelBorderWidthPanel.style.display = (mxUtils.getValue(ss.style,
			mxConstants.STYLE_LABEL_BORDERCOLOR, mxConstants.NONE) != mxConstants.NONE) ? '' : 'none';
	});

	labelBorderWidthUpdate = this.installInputHandler(labelBorderWidth, mxConstants.STYLE_LABEL_BORDER_WIDTH,
		1, 0, 999, this.getUnit(' '), null, this.isFloatUnit(), true);
	globalUpdate = this.installInputHandler(globalSpacing, mxConstants.STYLE_SPACING, 2, -999, 999, 
			this.getUnit(' '), null, this.isFloatUnit(), true);
	topUpdate = this.installInputHandler(topSpacing, mxConstants.STYLE_SPACING_TOP, 0, -999, 999, 
			this.getUnit(' '), null, this.isFloatUnit(), true);
	rightUpdate = this.installInputHandler(rightSpacing, mxConstants.STYLE_SPACING_RIGHT, 0, -999, 999, 
			this.getUnit(' '), null, this.isFloatUnit(), true);
	bottomUpdate = this.installInputHandler(bottomSpacing, mxConstants.STYLE_SPACING_BOTTOM, 0, -999, 999, 
			this.getUnit(' '), null, this.isFloatUnit(), true);
	leftUpdate = this.installInputHandler(leftSpacing, mxConstants.STYLE_SPACING_LEFT, 0, -999, 999, 
			this.getUnit(' '), null, this.isFloatUnit(), true);

	this.addKeyHandler(input, listener);
	this.addKeyHandler(globalSpacing, listener);
	this.addKeyHandler(topSpacing, listener);
	this.addKeyHandler(rightSpacing, listener);
	this.addKeyHandler(bottomSpacing, listener);
	this.addKeyHandler(leftSpacing, listener);
	this.addKeyHandler(labelWidth, listener);
	this.addKeyHandler(labelPadding, listener);

	graph.getModel().addListener(mxEvent.CHANGE, listener);
	this.listeners.push({destroy: function() { graph.getModel().removeListener(listener); }});
	listener();
	
	if (graph.cellEditor.isContentEditing())
	{
		var propertiesPanel = null;
		var updating = false;
		
		var updateCssHandler = mxUtils.bind(this, function()
		{
			if (!updating)
			{
				updating = true;
			
				window.setTimeout(mxUtils.bind(this, function()
				{
					var node = graph.getSelectedEditingElement();

					if (node != null && graph.cellEditor.textarea != null)
					{
						var css = mxUtils.getCurrentStyle(node);
						// Elements of other namespaces in the label have no style
						var lineHeight = (node == graph.cellEditor.textarea || node.style == null ||
							node.style.lineHeight == '') ? null : node.style.lineHeight;
						var fontSize = (node == graph.cellEditor.textarea || node.style == null ||
							node.style.fontSize == '') ? null : getAbsoluteFontSize(css)

						// Finds first selected child element
						if (window.getSelection)
						{
							var elts = node.getElementsByTagName('*');
							var selection = window.getSelection();

							for (var i = 0; i < elts.length; i++)
							{
								if (selection.containsNode(elts[i], true) &&
									elts[i].style != null)
								{
									if (fontSize == null && elts[i].style.fontSize != '')
									{
										fontSize = parseFloat(elts[i].style.fontSize);
									}

									if (lineHeight == null && elts[i].style.lineHeight != '')
									{
										lineHeight = elts[i].style.lineHeight;
									}

									if (fontSize != null && lineHeight != null)
									{
										break;
									}
								}
							}
						}

						if (fontSize == null)
						{
							fontSize = getAbsoluteFontSize(css);
						}

						if (lineHeight == null)
						{
							var temp = node;

							while (temp != null && temp != graph.cellEditor.textarea.parentNode)
							{
								if (temp.style != null && temp.style.lineHeight != '')
								{
									lineHeight = temp.style.lineHeight;
									break;
								}

								temp = temp.parentNode;
							}
						}
						
						function getParentBlock(elt)
						{
							// Ends at a document or fragment, which have no style, if
							// the node is no longer in the textarea
							while (elt != null && elt != graph.cellEditor.textarea &&
								elt.nodeType == mxConstants.NODETYPE_ELEMENT)
							{
								var css = mxUtils.getCurrentStyle(elt);

								if (css.display == 'block')
								{
									return elt;
								}

								elt = elt.parentNode;
							}

							return null;
						};
						
						function hasParentOrOnlyChild(name)
						{
							if (graph.getParentByName(node, name, graph.cellEditor.textarea) != null)
							{
								return true;
							}
							else
							{
								var child = node;
								
								while (child != null && child.childNodes.length == 1)
								{
									child = child.childNodes[0];
									
									if (child.nodeName == name)
									{
										return true;
									}
								}
							}
							
							return false;
						};
						
						function isEqualOrPrefixed(str, value)
						{
							if (str != null && value != null)
							{
								if (str == value)
								{
									return true;
								}
								else if (str.length > value.length + 1)
								{
									return str.substring(str.length - value.length - 1,
										str.length) == '-' + value;
								}
							}
							
							return false;
						};
						
						if (css != null)
						{
							setSelected(fontStyleItems[0], css.fontWeight == 'bold' ||
								css.fontWeight > 400 || hasParentOrOnlyChild('B') ||
								hasParentOrOnlyChild('STRONG'));
							setSelected(fontStyleItems[1], css.fontStyle == 'italic' ||
								hasParentOrOnlyChild('I') || hasParentOrOnlyChild('EM'));
							setSelected(fontStyleItems[2], css.textDecorationLine == 'underline' ||
								hasParentOrOnlyChild('U'));
							setSelected(strike, css.textDecorationLine == 'line-through' ||
								hasParentOrOnlyChild('STRIKE'));
							setSelected(sup, hasParentOrOnlyChild('SUP'));
							setSelected(sub, hasParentOrOnlyChild('SUB'));

							// Adds editing for block CSS styles
							var block = getParentBlock(node);
							
							if (block != null)
							{
								var blockCss = mxUtils.getCurrentStyle(block);

								function checkUnit(value, unit, input, defaultValue)
								{
									if (parseInt(value) == value)
									{
										value += unit;

										if (input != null)
										{
											input.value = value;
										}
									}

									return value;
								};

								var cssProps = [];
								
								function addLengthProperty(name, dispName)
								{
									cssProps.push({name: name, dispName: dispName, type: 'string',
										getValue: function()
										{
											return blockCss[name];
										}, valueChanged: function(newValue, input)
										{
											block.style[name] = checkUnit(newValue, 'px', input);
											
											if (newValue == '' && input != null)
											{
												input.value = blockCss[name];
											}
										}});
								};

								addLengthProperty('paddingTop', 'Padding top');
								addLengthProperty('paddingRight', 'Padding right');
								addLengthProperty('paddingLeft', 'Padding left');
								addLengthProperty('paddingBottom', 'Padding bottom');
								addLengthProperty('marginTop', 'Margin top');
								addLengthProperty('marginRight', 'Margin right');
								addLengthProperty('marginLeft', 'Margin left');
								addLengthProperty('marginBottom', 'Margin bottom');

								var newPropertiesPanel = this.createPanel();
								this.addProperties(newPropertiesPanel, cssProps, ss, true)

								if (propertiesPanel != null)
								{
									propertiesPanel.parentNode.replaceChild(newPropertiesPanel, propertiesPanel);
								}
								else
								{
									container.appendChild(newPropertiesPanel);
								}

								propertiesPanel = newPropertiesPanel;
							}
							
							if (!graph.cellEditor.isTableSelected())
							{
								var align = graph.cellEditor.align || mxUtils.getValue(ss.style, mxConstants.STYLE_ALIGN, mxConstants.ALIGN_CENTER);

								if (isEqualOrPrefixed(css.textAlign, 'justify'))
								{
									setSelected(full, isEqualOrPrefixed(css.textAlign, 'justify'));
									setSelected(left, false);
									setSelected(center, false);
									setSelected(right, false);
								}
								else
								{
									setSelected(full, false);
									setSelected(left, align == mxConstants.ALIGN_LEFT);
									setSelected(center, align == mxConstants.ALIGN_CENTER);
									setSelected(right, align == mxConstants.ALIGN_RIGHT);
								}
							}
							else
							{
								setSelected(full, isEqualOrPrefixed(css.textAlign, 'justify'));
								setSelected(left, isEqualOrPrefixed(css.textAlign, 'left'));
								setSelected(center, isEqualOrPrefixed(css.textAlign, 'center'));
								setSelected(right, isEqualOrPrefixed(css.textAlign, 'right'));
							}
							
							currentTable = graph.getParentByName(node, 'TABLE', graph.cellEditor.textarea);
							tableRow = (currentTable == null) ? null : graph.getParentByName(node, 'TR', currentTable);
							tableCell = (currentTable == null) ? null : graph.getParentByNames(node, ['TD', 'TH'], currentTable);
							tableWrapper.style.display = (currentTable != null) ? '' : 'none';
							
							if (document.activeElement != input)
							{
								input.value = (isNaN(fontSize)) ? '' : fontSize + ' ' + Editor.fontSizeUnit;

								if (typeof lineHeight === 'string' && lineHeight.indexOf('%') > 0)
								{
									lineHeightInput.value = lineHeight.replace('%', ' %');
								}
								else
								{
									var lh = parseFloat(lineHeight);
									
									if (!isNaN(lh))
									{
										lineHeightInput.value = Math.round(lh * 100) + ' %';
									}
									else
									{
										lineHeightInput.value = '120 %';
									}
								}
							}
							
							if (fontColorApply != null)
							{
								currentFontColor = graph.getTextColor(node, true);
								fontColorApply(currentFontColor, true);
							}
							
							if (bgColorApply != null)
							{
								currentBgColor = graph.getTextColor(node, false);
								bgColorApply(currentBgColor, true);
							}

							ui.toolbar.setMenuText(fontMenu,
								mxUtils.getCssFontFamily(css.fontFamily));
						}
					}
					
					updating = false;
				}), 0);
			}
		});
		
		mxEvent.addListener(graph.cellEditor.textarea, 'input', updateCssHandler);
		mxEvent.addListener(graph.cellEditor.textarea, 'touchend', updateCssHandler);
		mxEvent.addListener(graph.cellEditor.textarea, 'mouseup', updateCssHandler);
		mxEvent.addListener(graph.cellEditor.textarea, 'keyup', updateCssHandler);
		this.listeners.push({destroy: function()
		{
			// No need to remove listener since textarea is destroyed after edit
		}});
		updateCssHandler();
	}

	return container;
};

/**
 * Adds the label menu items to the given menu and parent.
 */
StyleFormatPanel = function(format, editorUi, container)
{
	BaseFormatPanel.call(this, format, editorUi, container);
	this.init();
};

mxUtils.extend(StyleFormatPanel, BaseFormatPanel);

/**
 * Adds the label menu items to the given menu and parent.
 */
StyleFormatPanel.prototype.init = function()
{
	var ui = this.editorUi;
	var ss = ui.getSelectionState();

	// transparentBounds cells store 0x0 geometry, which flags the selection
	// as a label, but they paint their own shape (see Format.refresh)
	if ((!ss.containsLabel || ss.transparentBounds) && ss.cells.length > 0)
	{
		if (ss.containsImage && ss.vertices.length == 1 && ss.style.shape == 'image' &&
			ss.style.image != null)
		{
			if (String(ss.style.image).substring(0, 19) == 'data:image/svg+xml;')
			{
				this.container.appendChild(this.addSvgStyles(this.createPanel()));
			}

			if (ss.style.cssVars != null)
			{
				this.container.appendChild(this.addSvgVars(this.createPanel()));
			}
		}

		if (ss.fill)
		{
			var fillSec = this.createCollapsibleSection(mxResources.get('fill'), false);
			this.addStyleRuleHint(fillSec.wrapper.firstChild, [mxConstants.STYLE_FILLCOLOR,
				mxConstants.STYLE_GRADIENTCOLOR, mxConstants.STYLE_FILL_OPACITY,
				mxConstants.STYLE_SWIMLANE_FILLCOLOR]);
			fillSec.contentDiv.appendChild(this.addFill(this.createPanel()));
			this.container.appendChild(fillSec.wrapper);
		}

		var strokeSec = this.createCollapsibleSection(mxResources.get('line'), false);
		this.addStyleRuleHint(strokeSec.wrapper.firstChild, [mxConstants.STYLE_STROKECOLOR,
			mxConstants.STYLE_STROKEWIDTH, mxConstants.STYLE_STROKE_OPACITY, mxConstants.STYLE_DASHED]);
		var strokePanel = this.addStroke(this.createPanel());
		var lineJumpsPanel = this.addLineJumps(this.createPanel());
		lineJumpsPanel.style.borderTop = 'none';
		lineJumpsPanel.style.paddingBottom = '2px';
		strokePanel.appendChild(lineJumpsPanel);

		// Follows the line jumps as close as the rows above
		var routingPanel = this.addRoutingSpacing(this.createPanel());
		routingPanel.style.borderTop = 'none';
		routingPanel.style.paddingBottom = '2px';

		if (lineJumpsPanel.style.display != 'none')
		{
			routingPanel.style.paddingTop = '0';
		}

		strokePanel.appendChild(routingPanel);
		strokeSec.contentDiv.appendChild(strokePanel);
		this.container.appendChild(strokeSec.wrapper);

		// The 28px row is 2px taller than the title of a section, so 5px
		// puts the label where the titles are
		var opacityPanel = this.createRelativeOption(mxResources.get('opacity'), mxConstants.STYLE_OPACITY);
		opacityPanel.style.borderTopStyle = 'solid';
		opacityPanel.style.borderTopWidth = '1px';
		opacityPanel.style.padding = '5px 0';
		this.container.appendChild(opacityPanel);

		var effectsSec = this.createCollapsibleSection(mxResources.get('effects'), true);
		this.addStyleRuleHint(effectsSec.wrapper.firstChild, [mxConstants.STYLE_SHADOW,
			mxConstants.STYLE_ROUNDED]);
		effectsSec.contentDiv.appendChild(this.addEffects(this.createPanel()));
		this.container.appendChild(effectsSec.wrapper);
	}
	else if (ss.cells.length > 0 && this.isEdgeLabelSelection(ss.cells))
	{
		// Label cells of edges count as labels (see containsLabel)
		var labelEffectsSec = this.createCollapsibleSection(mxResources.get('effects'), true);
		labelEffectsSec.contentDiv.appendChild(this.addEffects(this.createPanel()));
		this.container.appendChild(labelEffectsSec.wrapper);
	}

	var opsPanel = this.createPanel();

	if (ss.cells.length == 1)
	{
		this.addEditOps(opsPanel);

		if (opsPanel.firstChild != null)
		{
			mxUtils.br(opsPanel);
		}
	}

	if (ss.cells.length >= 1)
	{
		this.addStyleOps(opsPanel);
	}

	if (opsPanel.firstChild != null)
	{
		this.container.appendChild(opsPanel);
	}
};

/**
 * Use browser for parsing CSS.
 */
StyleFormatPanel.prototype.getCssRules = function(css)
{
	return Graph.getCssRules(css);
};

/**
 * Adds the label menu items to the given menu and parent.
 */
StyleFormatPanel.prototype.addSvgStyles = function(container)
{
	var ui = this.editorUi;
	var ss = ui.getSelectionState();
	container.style.paddingTop = '6px';
	container.style.paddingBottom = '6px';
	container.style.fontWeight = 'bold';
	container.style.display = 'none';

	try
	{
		var exp = ss.style.editableCssRules;
		var matches = (exp != null) ? Graph.createCssRuleMatcher(exp) : null;

		if (matches != null)
		{
			var data = ss.style.image.substring(ss.style.image.indexOf(',') + 1);
			var xml = (window.atob) ? decodeURIComponent(escape(atob((data)))) :
				Base64.decode(data, true);
			var svg = mxUtils.parseXml(xml);

			if (svg != null)
			{
				var singleColorMode = svg.documentElement.style.colorScheme == 'light' ||
					mxUtils.getValue(ss.style, 'darkMode', null) == '0';
				var setColorScheme = svg.documentElement.style.colorScheme == '';
				var styles = svg.getElementsByTagName('style');

				for (var i = 0; i < styles.length; i++)
				{
					var rules = this.getCssRules(mxUtils.getTextContent(styles[i]));
					
					for (var j = 0; j < rules.length; j++)
					{
						this.addSvgRule(container, rules[j], svg, styles[i],
							rules, j, matches, singleColorMode, setColorScheme);
					}
				}
			}
		}
	}
	catch (e)
	{
		// ignore
	}
	
	return container;
};

/**
 * Returns the color scheme defined in the given CSS string.
 */
StyleFormatPanel.prototype.getColorSchemeFromCss = function(cssString)
{
    var colorSchemeMatch = cssString.match(/color-scheme\s*:\s*([^;]+)/i);

    return colorSchemeMatch ? colorSchemeMatch[1].trim() : null;
};

/**
 * Adds the label menu items to the given menu and parent.
 */
StyleFormatPanel.prototype.addSvgRule = function(container, rule, svg, styleElem, rules,
	ruleIndex, matches, singleColorMode, setColorScheme)
{
	var ui = this.editorUi;
	var graph = ui.editor.graph;

	if (matches(rule.selectorText))
	{
		var addStyleRule = mxUtils.bind(this, function(rule, key, label, tempSingleColorMode)
		{
			var value = mxUtils.trim(rule.style.getPropertyValue(key));

			if (value != '' && value.substring(0, 4) != 'url(')
			{
				var colorValue = value;
				
				if (colorValue == 'transparent')
				{
					colorValue = mxConstants.NONE;
				}
				else
				{
					var lightDark = mxUtils.isLightDarkColor(colorValue);

					if (lightDark && tempSingleColorMode)
					{
						tempSingleColorMode = false;
					}
					else if (!lightDark && !tempSingleColorMode)
					{
						colorValue = 'light-dark(' + colorValue +
							', ' + colorValue + ')';
					}
				}
				
				var option = this.createColorOption(label + ' ' + rule.selectorText, function()
				{
					return colorValue;
				}, mxUtils.bind(this, function(color)
				{
					// The rules are those of a style sheet in a document of
					// their own (Graph.getCssRules), and Firefox can refuse
					// to change them (NS_ERROR_NOT_AVAILABLE): the error is
					// shown and the image is left as it was
					try
					{
						rules[ruleIndex].style.setProperty(key, (color == mxConstants.NONE) ?
							'transparent' : mxUtils.getLightDarkColor(color).cssText);
						var cssTxt = '';

						if (setColorScheme && mxUtils.isLightDarkColor(rules[ruleIndex].style[key]))
						{
							svg.documentElement.style.colorScheme = 'light dark';
						}

						for (var i = 0; i < rules.length; i++)
						{
							cssTxt += rules[i].cssText + ' ';
						}

						styleElem.textContent = cssTxt;
						var xml = mxUtils.getXml(svg.documentElement);

						graph.setCellStyles(mxConstants.STYLE_IMAGE, 'data:image/svg+xml,' +
							((window.btoa) ? btoa(unescape(encodeURIComponent(xml))) :
								Base64.encode(xml, true)),
							ui.getSelectionState().cells);
					}
					catch (e)
					{
						ui.handleError(e);
					}
				}), '#ffffff',
				{
					install: function(apply)
					{
						// ignore
					},
					destroy: function()
					{
						// ignore
					}
				}, null, null, null, tempSingleColorMode);
				
				container.appendChild(option);
				container.style.display = '';
			}
		});
		
		addStyleRule(rule, 'fill', mxResources.get('fill'), singleColorMode);
		addStyleRule(rule, 'stroke', mxResources.get('line'), singleColorMode);
		addStyleRule(rule, 'stop-color', mxResources.get('gradient'), singleColorMode);
	}
};

/**
 * Adds color options for the CSS variables defined in the cssVars style.
 * The value for each variable is stored in the style key of the same
 * name with a -- prefix.
 */
StyleFormatPanel.prototype.addSvgVars = function(container)
{
	var ui = this.editorUi;
	var graph = ui.editor.graph;
	var ss = ui.getSelectionState();
	container.style.paddingTop = '6px';
	container.style.paddingBottom = '6px';
	container.style.fontWeight = 'bold';
	container.style.display = 'none';

	var singleColorMode = mxUtils.getValue(ss.style, 'darkMode', null) == '0';

	// Respects an explicit light color scheme in embedded SVG images
	if (!singleColorMode && String(ss.style.image).substring(0, 19) == 'data:image/svg+xml;')
	{
		try
		{
			var data = ss.style.image.substring(ss.style.image.indexOf(',') + 1);
			var xml = (window.atob) ? decodeURIComponent(escape(atob((data)))) :
				Base64.decode(data, true);
			var svg = mxUtils.parseXml(xml);

			if (svg != null)
			{
				singleColorMode = svg.documentElement.style.colorScheme == 'light';
			}
		}
		catch (e)
		{
			// ignore
		}
	}

	// Sets the given CSS variable style on the given cells. A linked image
	// is first converted to a data URI and the variable is set with the
	// image in one atomic change, so that themed images are always
	// self-contained, eg. for synchronous exports. The original URL is
	// kept in the imageUrl style. If the conversion fails, then the
	// variable is not set and an error is shown.
	var setCssVar = function(name, value, cells)
	{
		var src = String(mxUtils.getValue(ui.getSelectionState().style,
			mxConstants.STYLE_IMAGE, ''));

		if (value != null && src != '' && src.substring(0, 5) != 'data:' &&
			typeof ui.editor.convertImageToDataUri === 'function')
		{
			ui.editor.convertImageToDataUri(src, function(uri)
			{
				if (uri != null && uri != src &&
					uri.substring(0, 26) == 'data:image/svg+xml;base64,')
				{
					graph.getModel().beginUpdate();
					try
					{
						graph.setCellStyles(mxConstants.STYLE_IMAGE,
							'data:image/svg+xml,' + uri.substring(26), cells);
						graph.setCellStyles('imageUrl', src, cells);
						graph.setCellStyles(name, value, cells);
					}
					finally
					{
						graph.getModel().endUpdate();
					}
				}
				else
				{
					ui.handleError({message: mxResources.get('errorLoadingFile')});
				}
			});
		}
		else
		{
			graph.setCellStyles(name, value, cells);
		}
	};

	var addVarOption = mxUtils.bind(this, function(name)
	{
		var option = this.createColorOption(name, function()
		{
			return mxUtils.getValue(ui.getSelectionState().style, '--' + name, null);
		}, function(color)
		{
			setCssVar('--' + name, (color == mxConstants.NONE) ? null :
				mxUtils.getLightDarkColor(color).cssText,
				ui.getSelectionState().cells);
		}, '#ffffff',
		{
			install: function(apply)
			{
				// ignore
			},
			destroy: function()
			{
				// ignore
			}
		}, null, null, null, singleColorMode);

		container.appendChild(option);
		container.style.display = '';
	});

	var tokens = String(mxUtils.getValue(ss.style, 'cssVars', '')).split(',');

	for (var i = 0; i < tokens.length; i++)
	{
		var name = mxUtils.trim(tokens[i]);

		// Tolerates the -- prefix in declared names
		if (name.substring(0, 2) == '--')
		{
			name = name.substring(2);
		}

		if (name != '')
		{
			addVarOption(name);
		}
	}

	return container;
};

/**
 * Adds the label menu items to the given menu and parent.
 */
StyleFormatPanel.prototype.addEditOps = function(div)
{
	var ss = this.editorUi.getSelectionState();

	if (ss.cells.length == 1)
	{
		var editSelect = document.createElement('select');
		editSelect.setAttribute('aria-label', mxResources.get('edit'));
		editSelect.style.position = 'relative';
		editSelect.style.marginBottom = '2px';
		editSelect.className = 'geFullWidthElement';
		
		var ops = ['edit', 'copyAsText', 'editLink', 'editShape', 'editImage',
			'editData', 'copyData', 'pasteData',
			'editConnectionPoints', 'editGeometry', 'editPolygon', 'editTooltip', 'editNote', 'editStyle'];
		var libs = null;

		if (this.editorUi.sidebar != null)
		{
			var sidebar = this.editorUi.sidebar;
			var keyStyle = sidebar.getKeyStyle(ss.cells[0].style);
			libs = sidebar.getLibsForStyle(keyStyle);

			// Adds open library action and completes the lookup data when
			// invoked if no libs were found but the shape name is likely to
			// be known (the style to libraries map is built in idle time)
			if (libs == null && (!sidebar.isSearchIndexLoaded() ||
				!sidebar.isStyleToLibsLoaded()) && ss.style.shape != null &&
				String(ss.style.shape).substring(0, 8) == 'mxgraph.')
			{
				libs = [];
			}
		}

		if (libs != null)
		{
			ops.push('openLibrary');
		}

		for (var i = 0; i < ops.length; i++)
		{
			var action = this.editorUi.actions.get(ops[i]);

			if (action == null || action.enabled)
			{
				var editOption = document.createElement('option');
				editOption.setAttribute('value', ops[i]);
				var title = mxResources.get(ops[i]);
				mxUtils.write(editOption, title);

				if (action != null && action.shortcut != null)
				{
					title += ' (' + action.shortcut + ')';
				}

				editOption.setAttribute('title', title);
				editSelect.appendChild(editOption);
			}
		}

		if (editSelect.children.length > 1)
		{
			div.appendChild(editSelect);

			mxEvent.addListener(editSelect, 'change', mxUtils.bind(this, function(evt)
			{
				if (editSelect.value == 'openLibrary')
				{
					var sidebar = this.editorUi.sidebar;
					var keyStyle = sidebar.getKeyStyle(ss.cells[0].style);

					// Completes the style to libraries map and tries again
					if (!sidebar.isStyleToLibsLoaded())
					{
						sidebar.updateStyleToLibs();
						libs = sidebar.getLibsForStyle(keyStyle) || [];
					}

					if (libs.length == 0)
					{
						// Updates search index and tries again
						sidebar.updateSearchIndex();
						libs = sidebar.getLibsForStyle(keyStyle);
					}

					if (libs != null && libs.length > 0)
					{
						this.editorUi.sidebar.openLibraries(libs);
					}
					else
					{
						this.editorUi.handleError({message: mxResources.get('objectNotFound')});
					}

					editSelect.value = 'edit';
				}
				else
				{
					var action = this.editorUi.actions.get(editSelect.value);
					editSelect.value = 'edit';

					if (action != null)
					{
						action.funct();
					}
				}
			}));
			
			if (ss.image)
			{
				var graph = this.editorUi.editor.graph;
				var state = graph.view.getState(graph.getSelectionCell());

				if (state != null && mxUtils.getValue(state.style, mxConstants.STYLE_IMAGE, null) != null)
				{
					var btn = mxUtils.button(mxResources.get('crop') + '...',
						mxUtils.bind(this, function(evt)
					{
						this.editorUi.actions.get('crop').funct();
					}));

					btn.setAttribute('title', mxResources.get('crop'));
					editSelect.style.width = '104px';
					btn.style.width = '104px';
					btn.style.position = 'relative';
					btn.style.top = '-1px';
					btn.style.marginLeft = '2px';
					btn.style.marginBottom = '1px';

					div.appendChild(btn);
				}
			}
		}
	}

	return div;
};

/**
 * Adds the label menu items to the given menu and parent.
 */
StyleFormatPanel.prototype.addFill = function(container)
{
	var ui = this.editorUi;
	var graph = ui.editor.graph;
	var ss = ui.getSelectionState();

	// Adds gradient direction option
	var gradientSelect = document.createElement('select');
	gradientSelect.setAttribute('title', mxResources.get('gradient'));
	gradientSelect.style.position = 'absolute';
	gradientSelect.style.left = '76px';
	gradientSelect.style.width = '86px';

	var fillStyleSelect = gradientSelect.cloneNode(false);
	fillStyleSelect.setAttribute('title', mxResources.get('fill'));
	
	// Stops events from bubbling to color option event handler
	mxEvent.addListener(gradientSelect, 'click', function(evt)
	{
		mxEvent.consume(evt);
	});
	mxEvent.addListener(fillStyleSelect, 'click', function(evt)
	{
		mxEvent.consume(evt);
	});
	
	var gradientPanel = this.createCellColorOption(mxResources.get('gradient'),
		mxConstants.STYLE_GRADIENTCOLOR, 'default', function(color)
	{
		if (color == null || color == mxConstants.NONE)
		{
			gradientSelect.style.display = 'none';
		}
		else
		{
			gradientSelect.style.display = '';
		}
	}, function(color)
	{
		graph.updateCellStyles({'gradientColor': color}, graph.getSelectionCells());
	}, graph.getDefaultColor(ss.style, mxConstants.STYLE_GRADIENTCOLOR,
		graph.shapeForegroundColor, graph.shapeBackgroundColor),
		null, null, mxResources.get('gradientColor'));
	
	gradientPanel.style.fontWeight = 'bold';

	var fillKey = (ss.style.shape == 'image') ? mxConstants.STYLE_IMAGE_BACKGROUND : mxConstants.STYLE_FILLCOLOR;

	// createCellColorOption already calls setCellStyles internally with the
	// current selection. Passing setStyleFn that called setCellStyles again
	// with the closure-captured ss.cells caused color changes to leak onto
	// the cells the format panel was originally built for, when the user's
	// selection had moved on between panel build and color change.
	// Tables and rows without a title are filled with the lane color
	var fillPanel = this.createCellColorOption(mxResources.get('fill'),
		(fillKey == mxConstants.STYLE_FILLCOLOR) ? function(cell)
		{
			return graph.getFillColorKey(cell);
		} : fillKey, 'default', null, null,
		graph.getDefaultColor(ss.style, fillKey, graph.shapeBackgroundColor,
		graph.shapeForegroundColor), null, null, mxResources.get('fillColor'));

	fillPanel.style.fontWeight = 'bold';
	var tmpColor = mxUtils.getValue(ss.style, fillKey, null);
	gradientPanel.style.display = (tmpColor != null && tmpColor != mxConstants.NONE &&
		ss.fill && ss.style.shape != 'image') ? '' : 'none';

	var directions = [mxConstants.DIRECTION_NORTH, mxConstants.DIRECTION_EAST,
	                  mxConstants.DIRECTION_SOUTH, mxConstants.DIRECTION_WEST,
					  mxConstants.DIRECTION_RADIAL];

	for (var i = 0; i < directions.length; i++)
	{
		var gradientOption = document.createElement('option');
		gradientOption.setAttribute('value', directions[i]);
		mxUtils.write(gradientOption, mxResources.get(directions[i]));
		gradientSelect.appendChild(gradientOption);
	}
	
	gradientPanel.appendChild(gradientSelect);
	
	var curFillStyle;

	function populateFillStyle()
	{
		fillStyleSelect.innerHTML = '';
		curFillStyle = 1;
		
		for (var i = 0; i < Editor.fillStyles.length; i++)
		{
			var fillStyleOption = document.createElement('option');
			fillStyleOption.setAttribute('value', Editor.fillStyles[i].val);
			mxUtils.write(fillStyleOption, mxResources.get(Editor.fillStyles[i].res,
				null, Editor.fillStyles[i].dispName));
			fillStyleSelect.appendChild(fillStyleOption);
		}
	};

	function populateRoughFillStyle()
	{
		fillStyleSelect.innerHTML = '';
		curFillStyle = 2;

		for (var i = 0; i < Editor.roughFillStyles.length; i++)
		{
			var fillStyleOption = document.createElement('option');
			fillStyleOption.setAttribute('value', Editor.roughFillStyles[i].val);
			mxUtils.write(fillStyleOption, mxResources.get(Editor.roughFillStyles[i].res,
				null, Editor.roughFillStyles[i].dispName));
			fillStyleSelect.appendChild(fillStyleOption);
		}

		fillStyleSelect.value = 'auto';
	};

	populateFillStyle();

	if (ss.gradient)
	{
		fillPanel.appendChild(fillStyleSelect);
	}

	var listener = mxUtils.bind(this, function()
	{
		ss = ui.getSelectionState();
		var value = mxUtils.getValue(ss.style, mxConstants.STYLE_GRADIENT_DIRECTION,
			mxConstants.DIRECTION_SOUTH);
		var fillStyle = mxUtils.getValue(ss.style, 'fillStyle', 'auto');
		
		// Handles empty string which is not allowed as a value
		if (value == '')
		{
			value = mxConstants.DIRECTION_SOUTH;
		}
		
		gradientSelect.value = value;
		container.style.display = (ss.fill) ? '' : 'none';
		
		var fillColor = mxUtils.getValue(ss.style, fillKey, null);
		
		if (!ss.fill || fillColor == null || fillColor == mxConstants.NONE ||
			ss.style.shape == 'filledEdge')
		{
			fillStyleSelect.style.display = 'none';
			gradientPanel.style.display = 'none';
		}
		else
		{
			if (ss.style.sketch == '1')
			{
				if (curFillStyle != 2)
				{
					populateRoughFillStyle()
				}
			}
			else if (curFillStyle != 1)
			{
				populateFillStyle();
			}
			
			fillStyleSelect.value = fillStyle;

			//In case of switching from sketch to regular and fill type is not there
			if (!fillStyleSelect.value)
			{
				fillStyle = 'auto';
				fillStyleSelect.value = fillStyle;
			}

			fillStyleSelect.style.display = ss.style.sketch == '1' ||
				gradientSelect.style.display == 'none'? '' : 'none';
			gradientPanel.style.display = (ss.gradient &&
				!ss.containsImage && (ss.style.sketch != '1' ||
				fillStyle == 'solid' || fillStyle == 'auto')) ?
				'' : 'none';
		}
	});
	
	graph.getModel().addListener(mxEvent.CHANGE, listener);
	this.listeners.push({destroy: function() { graph.getModel().removeListener(listener); }});
	listener();

	mxEvent.addListener(gradientSelect, 'change', function(evt)
	{
		graph.setCellStyles(mxConstants.STYLE_GRADIENT_DIRECTION, gradientSelect.value, ss.cells);
		ui.fireEvent(new mxEventObject('styleChanged', 'keys', [mxConstants.STYLE_GRADIENT_DIRECTION],
			'values', [gradientSelect.value], 'cells', ss.cells));
		mxEvent.consume(evt);
	});
	
	mxEvent.addListener(fillStyleSelect, 'change', function(evt)
	{
		graph.setCellStyles('fillStyle', fillStyleSelect.value, ss.cells);
		ui.fireEvent(new mxEventObject('styleChanged', 'keys', ['fillStyle'],
			'values', [fillStyleSelect.value], 'cells', ss.cells));
		mxEvent.consume(evt);
	});
	
	container.appendChild(fillPanel);
	container.appendChild(gradientPanel);

	// Makes sure every color key appeary only once
	var ignoredColors = {};

	// Adds custom colors
	var custom = this.getCustomColors();
	
	for (var i = 0; i < custom.length; i++)
	{
		if (!ignoredColors[custom[i].key])
		{
			ignoredColors[custom[i].key] = true;
			container.appendChild(this.createCellColorOption(custom[i].title,
				custom[i].key, custom[i].defaultValue, null, null,
				custom[i].defaultColorValue, custom[i].undefinedColor,
				true));
		}
	}

	// Adds custom colors from fill-/strokeColorStyles
	var addColorStyles = mxUtils.bind(this, function(colorStyles, defaultValues, defaultColor)
	{
		if (colorStyles != null)
		{
			var tokens = colorStyles.split(',');
			var defaultTokens = (defaultValues != null) ?
				defaultValues.split(',') : null;
			
			for (var i = 0; i < tokens.length; i++)
			{
				if (!ignoredColors[tokens[i]])
				{
					ignoredColors[tokens[i]] = true;
					var defaultValue = (defaultTokens != null) ?
						defaultTokens[mxUtils.mod(i,
							defaultTokens.length)] : null;
					var actualDefault = (defaultValue != null) ?
						defaultValue : 'default';
					container.appendChild(this.createCellColorOption(
						Editor.getLabelForStylename(tokens[i]),
						tokens[i], actualDefault, null, null,
						defaultColor, defaultValue, true));
				}
			}
		}
	});
	
	addColorStyles(ss.style.fillColorStyles, ss.style.defaultFillColors,
		graph.shapeBackgroundColor);
	addColorStyles(ss.style.strokeColorStyles, ss.style.defaultStrokeColors,
		graph.shapeForegroundColor);

	return container;
};

/**
 * Adds the label menu items to the given menu and parent.
 */
StyleFormatPanel.prototype.getCustomColors = function()
{
	var ui = this.editorUi;
	var graph = ui.editor.graph;
	var ss = ui.getSelectionState();
	var result = [];

	if (ss.customProperties != null)
	{
		for (var key in ss.customProperties)
		{
			var prop = ss.customProperties[key];

			if (prop != null && prop.primary &&
				(prop.type == 'color' || prop.subType == 'color') &&
				(typeof(prop.isVisible) !== 'function' ||
				prop.isVisible(ss, this)))
			{
				var defaultColor = (prop.subType == 'color') ?
					prop.subDefVal : prop.defVal;
				defaultColor = (defaultColor != null) ?
					defaultColor : graph.shapeBackgroundColor;
				result.push({title: this.getPropertyName(prop.dispName, prop),
					defaultValue: defaultColor,
					defaultColorValue: (prop.defaultColor != null) ?
						prop.defaultColor : defaultColor,
					undefinedColor: prop.undefinedColor,
					key: prop.name});
			}
		}
	}

	if (ss.swimlane)
	{
		var graph = this.editorUi.editor.graph;
		result.push({title: mxResources.get('laneColor'),
			key: 'swimlaneFillColor', defaultValue: 'default',
			defaultColorValue: graph.shapeBackgroundColor});
	}
	
	return result;
};

/**
 * Adds the label menu items to the given menu and parent.
 */
StyleFormatPanel.prototype.addDashPattern = function(elt, pattern)
{
	var tokens = pattern.split(' ');

	if (tokens.length >= 2)
	{
		var sum = 0;

		for (var i = 0; i < tokens.length; i++)
		{
			sum += parseInt(tokens[i]);
		}
		
		var img = Graph.createSvgImage(sum, 1, '<line transform="translate(0,1)" x1="0" y1="0" x2="' + sum +
			'" y2="0" stroke-dasharray="' + pattern + '" stroke-width="2" stroke="black"/>', sum, 1);
		elt.style.backgroundImage = 'url(' + img.src + ')';
		elt.style.backgroundSize = sum + 'px 1px';
		elt.style.backgroundRepeat = 'repeat-x';
	}
	else
	{
		elt.style.borderBottomStyle = pattern;
	}
};

/**
 * Returns true if the menus of the line ends of addStroke start with their
 * label (Start, End): the feature formatHints of Editor.featureDefaults.
 */
StyleFormatPanel.prototype.isLineEndLabels = function()
{
	return Editor.isFeatureEnabled('formatHints');
};

/**
 * Returns true if the tooltips of the menus Connection and Waypoints of
 * addStroke name the value of the connectors that they show (Line, Arrow,
 * ...; Orthogonal, Straight, ...), as their images alone do not say it,
 * instead of the names of the menus: the feature formatHints of
 * Editor.featureDefaults.
 */
StyleFormatPanel.prototype.isEdgeMenuValueTitle = function()
{
	return Editor.isFeatureEnabled('formatHints');
};

/**
 * Sets the tooltip of the given menu of addStroke to the name of the value
 * of the selected connectors that getValue returns for a style, with the
 * name of the menu and the value for screen readers and the name for the
 * search of the panel (Omnibox.getFormatControl). The value is read from
 * the style of each connector, as the style of the selection drops the keys
 * that differ (which named them by the default): connectors with different
 * values keep the name of the menu, as Multiple values of Fusion
 * (addSimpleImageMenus in SimpleFillLine.js).
 */
StyleFormatPanel.prototype.setEdgeMenuValueTitle = function(menu, name, getValue)
{
	var graph = this.editorUi.editor.graph;
	var ss = this.editorUi.getSelectionState();
	var value = (ss.edges.length > 0) ? null : getValue(ss.style);

	for (var i = 0; i < ss.edges.length; i++)
	{
		var edgeValue = getValue(graph.getCurrentCellStyle(ss.edges[i]));

		if (i > 0 && edgeValue != value)
		{
			value = null;
			break;
		}

		value = edgeValue;
	}

	if (value != null)
	{
		menu.setAttribute('title', value);
		menu.setAttribute('aria-label', name + ', ' + value);
		menu.setAttribute('data-control-name', name);
	}
	else
	{
		menu.setAttribute('title', name);
		menu.removeAttribute('aria-label');
		menu.removeAttribute('data-control-name');
	}
};

/**
 * Adds the label menu items to the given menu and parent.
 */
StyleFormatPanel.prototype.addStroke = function(container)
{
	var panel = this;
	var ui = this.editorUi;
	var graph = ui.editor.graph;
	var ss = ui.getSelectionState();
	
	var colorPanel = document.createElement('div');
	colorPanel.className = 'geFormatEntry';
	
	if (!ss.stroke)
	{
		colorPanel.style.display = 'none';
	}
	
	// Adds path style option
	var styleSelect = document.createElement('select');
	styleSelect.setAttribute('title', mxResources.get('style'));
	styleSelect.style.position = 'absolute';
	styleSelect.style.left = '72px';
	styleSelect.style.width = '90px';

	var styles = ['sharp', 'rounded', 'curved'];

	for (var i = 0; i < styles.length; i++)
	{
		var styleOption = document.createElement('option');
		styleOption.setAttribute('value', styles[i]);
		mxUtils.write(styleOption, mxResources.get(styles[i]));
		styleSelect.appendChild(styleOption);
	}
	
	mxEvent.addListener(styleSelect, 'change', function(evt)
	{
		graph.getModel().beginUpdate();
		try
		{
			var keys = [mxConstants.STYLE_ROUNDED, mxConstants.STYLE_CURVED];
			var values = ['0', '0'];
			
			if (styleSelect.value == 'rounded')
			{
				values = ['1', '0'];
			}
			else if (styleSelect.value == 'curved')
			{
				values = ['0', '1'];
			}
			
			for (var i = 0; i < keys.length; i++)
			{
				graph.setCellStyles(keys[i], values[i], ss.cells);
			}
			
			ui.fireEvent(new mxEventObject('styleChanged', 'keys', keys,
				'values', values, 'cells', ss.cells));
		}
		finally
		{
			graph.getModel().endUpdate();
		}
		
		mxEvent.consume(evt);
	});
	
	// Stops events from bubbling to color option event handler
	mxEvent.addListener(styleSelect, 'click', function(evt)
	{
		mxEvent.consume(evt);
	});

	var strokeKey = (ss.style.shape == 'image') ? mxConstants.STYLE_IMAGE_BORDER : mxConstants.STYLE_STROKECOLOR;
	var label = (ss.style.shape == 'image') ? mxResources.get('border') : mxResources.get('line');
	var strokeTitle = (ss.style.shape == 'image') ? mxResources.get('borderColor') : mxResources.get('strokeColor');

	var lineColor = this.createCellColorOption(label, strokeKey, 'default', null, mxUtils.bind(this, function(color)
	{
		// createCellColorOption already applied the color to the current
		// selection via setCellStyles. Avoid a second setCellStyles call
		// against the stale ss.cells closure (which leaked color changes
		// onto cells the user no longer had selected). The table-cell
		// inherit-fix below intentionally uses the fresh selection.
		if (color == null || color == mxConstants.NONE)
		{
			var freshCells = ui.getSelectionState().cells;
			var tableCells = [];

			for (var i = 0; i < freshCells.length; i++)
			{
				if (graph.isTableCell(freshCells[i]) ||
					graph.isTableRow(freshCells[i]))
				{
					tableCells.push(freshCells[i]);
				}
			}

			if (tableCells.length > 0)
			{
				graph.setCellStyles(strokeKey, 'inherit', tableCells);
			}
		}
	}), graph.shapeForegroundColor, null, null, strokeTitle);
	
	lineColor.style.fontWeight = 'bold';
	lineColor.appendChild(styleSelect);

	// Used if only edges selected
	var stylePanel = colorPanel.cloneNode(false);
	stylePanel.style.position = 'relative';

	var addItem = mxUtils.bind(this, function(menu, width, pattern, keys, values)
	{
		var item = this.editorUi.menus.styleChange(menu, '', keys, values, '');
		var pat = document.createElement('div');
		this.addDashPattern(pat, pattern);
		item.firstChild.firstChild.className = 'geStyleMenuItem';
		item.firstChild.firstChild.style.width = width + 'px';
		item.firstChild.firstChild.appendChild(pat);

		return item;
	});

	var dashKeys = [mxConstants.STYLE_DASHED, mxConstants.STYLE_DASH_PATTERN];

	function createCustomDiv(width)
	{
		var customDiv = document.createElement('div');
		mxUtils.write(customDiv, mxResources.get('custom'));
		customDiv.setAttribute('title', mxResources.get('custom'));
		customDiv.className = 'geStyleMenuItem';
		customDiv.style.textAlign = 'center';
		customDiv.style.display = 'block';
		customDiv.style.textOverflow = 'ellipsis';
		customDiv.style.overflow = 'hidden';
		customDiv.style.maxWidth = width + 'px';
		customDiv.style.fontSize = '12px';

		return customDiv;
	};
	
	var pattern = ui.toolbar.addMenu(new Menu(mxUtils.bind(this, function(menu)
	{
		addItem(menu, 110, 'solid', dashKeys, [null, null]).setAttribute('title', mxResources.get('solid'));
		addItem(menu, 110, 'dashed', dashKeys, ['1', null]).setAttribute('title', mxResources.get('dashed') + ' (1)');
		addItem(menu, 110, '8 8', dashKeys, ['1', '8 8']).setAttribute('title', mxResources.get('dashed') + ' (2)');
		addItem(menu, 110, '12 12', dashKeys, ['1', '12 12']).setAttribute('title', mxResources.get('dashed') + ' (3)');
		addItem(menu, 110, '8 4 1 4', dashKeys, ['1', '8 4 1 4']).setAttribute('title', mxResources.get('dashed') + ' (4)');
		addItem(menu, 110, 'dotted', dashKeys, ['1', '1 1']).setAttribute('title', mxResources.get('dotted') + ' (1)');
		addItem(menu, 110, '1 2', dashKeys, ['1', '1 2']).setAttribute('title', mxResources.get('dotted') + ' (2)');
		addItem(menu, 110, '1 4', dashKeys, ['1', '1 4']).setAttribute('title', mxResources.get('dotted') + ' (3)');

		menu.addItem('', null, mxUtils.bind(this, function()
		{
			ui.prompt(mxResources.get('pattern'), mxUtils.getValue(ss.style, mxConstants.STYLE_DASH_PATTERN, '8 4 1 4'),
				mxUtils.bind(this, function(newValue)
				{
					ui.menus.createStyleChangeFunction(dashKeys, ['1', newValue])();
				}), true);
		})).firstChild.appendChild(createCustomDiv(110));
	})), '', null, stylePanel);

	// Used for mixed selection (vertices and edges)
	var altStylePanel = stylePanel.cloneNode(false);

	var edgeShape = ui.toolbar.addMenu(new Menu(mxUtils.bind(this, function(menu)
	{
		var keys = [mxConstants.STYLE_SHAPE, mxConstants.STYLE_STARTSIZE, mxConstants.STYLE_ENDSIZE, mxConstants.STYLE_DASHED, 'width',
			'startWidth', 'endWidth', 'defaultFillColor', 'defaultGradientColor'];
		Format.processMenuIcon(this.editorUi.menus.styleChange(menu, '', keys, [null, null, null, null, null, null, null, null, null], '',
			null, null, null, true, Format.connectionImage.src)).setAttribute('title', mxResources.get('line'));
		Format.processMenuIcon(this.editorUi.menus.styleChange(menu, '', keys, ['link', null, null, null, null, null, null, null, null], '',
			null, null, null, true, Format.linkEdgeImage.src)).setAttribute('title', mxResources.get('link'));
		Format.processMenuIcon(this.editorUi.menus.styleChange(menu, '', keys, ['flexArrow', null, null, null, null, null, null, null, null], '',
			null, null, null, true, Format.arrowImage.src)).setAttribute('title', mxResources.get('arrow'));
		Format.processMenuIcon(this.editorUi.menus.styleChange(menu, '', keys, ['arrow', null, null, null, null, null, null, null, null], '',
			null, null, null, true, Format.simpleArrowImage.src)).setAttribute('title', mxResources.get('simpleArrow'));
		Format.processMenuIcon(this.editorUi.menus.styleChange(menu, '', keys, ['taperedArrow', null, null, null, null, null, null, null, null],
			'', null, null, null, true, Format.taperedArrowImage.src)).setAttribute('title', mxResources.get('taperedArrow'));
		Format.processMenuIcon(this.editorUi.menus.styleChange(menu, '', keys, ['filledEdge', null, null, null, null, null, null, null, null], '',
			null, null, null, true, Format.filledEdgeImage.src)).setAttribute('title', mxResources.get('filledEdge'));
		Format.processMenuIcon(this.editorUi.menus.styleChange(menu, '', keys, ['pipe', null, null, null, null, null, null, null, null], '',
			null, null, null, true, Format.pipeEdgeImage.src)).setAttribute('title', mxResources.get('pipe'));
		Format.processMenuIcon(this.editorUi.menus.styleChange(menu, '', keys, ['wire', null, null, '1', null, null, null, null, null], '',
			null, null, null, true, Format.wireEdgeImage.src)).setAttribute('title', mxResources.get('wire'));
	})), '', null, altStylePanel);

	edgeShape.setAttribute('title', mxResources.get('connection'));

	var altPattern = ui.toolbar.addMenu(new Menu(mxUtils.bind(this, function(menu)
	{
		addItem(menu, 44, 'solid', dashKeys, [null, null]).setAttribute('title', mxResources.get('solid'));
		addItem(menu, 44, 'dashed', dashKeys, ['1', null]).setAttribute('title', mxResources.get('dashed') + ' (1)');
		addItem(menu, 44, '8 8', dashKeys, ['1', '8 8']).setAttribute('title', mxResources.get('dashed') + ' (2)');
		addItem(menu, 44, '12 12', dashKeys, ['1', '12 12']).setAttribute('title', mxResources.get('dashed') + ' (3)');
		addItem(menu, 44, '8 4 1 4', dashKeys, ['1', '8 4 1 4']).setAttribute('title', mxResources.get('dashed') + ' (4)');
		addItem(menu, 44, 'dotted', dashKeys, ['1', '1 1']).setAttribute('title', mxResources.get('dotted') + ' (1)');
		addItem(menu, 44, '1 2', dashKeys, ['1', '1 2']).setAttribute('title', mxResources.get('dotted') + ' (2)');
		addItem(menu, 44, '1 4', dashKeys, ['1', '1 4']).setAttribute('title', mxResources.get('dotted') + ' (3)');
		
		menu.addItem('', null, mxUtils.bind(this, function()
		{
			ui.prompt(mxResources.get('pattern'), mxUtils.getValue(ss.style, mxConstants.STYLE_DASH_PATTERN, '8 4 1 4'),
				mxUtils.bind(this, function(newValue)
				{
					ui.menus.createStyleChangeFunction(dashKeys, ['1', newValue])();
				}), true);
		})).firstChild.appendChild(createCustomDiv(44));
	})), '', null, altStylePanel);
	
	var stylePanel2 = stylePanel.cloneNode(false);

	// Stroke width
	var input = document.createElement('input');
	input.style.position = 'absolute';
	input.style.width = '52px';
	input.style.left = '148px';
	input.setAttribute('title', mxResources.get('linewidth'));
	
	stylePanel.appendChild(input);
	
	var altInput = input.cloneNode(true);
	altInput.style.width = '56px';
	altInput.style.left = '144px';
	altStylePanel.appendChild(altInput);

	// Mixed for cells of different widths, which the wheel, the stepper, the
	// arrow keys and the focus leaving the field do not change
	Format.addMixedValue(input, this.getUnit());
	Format.addMixedValue(altInput, this.getUnit());

	function update(evt)
	{
		// The focus leaving the untouched field writes nothing
		if (Format.isUntouchedBlur(input, evt))
		{
			mxEvent.consume(evt);

			return;
		}

		// Maximum stroke width is 999
		var value = panel.fromUnit(parseFloat(input.value));

		if (isNaN(value) && input.formatMixed)
		{
			mxEvent.consume(evt);

			return;
		}

		value = Math.min(999, Math.max(0, (isNaN(value)) ? 1 : value));
		
		// Cells of different widths take a typed or stepped value (Mixed)
		if (panel.isMixedStyleValue(ss, mxConstants.STYLE_STROKEWIDTH, 1) ||
			value != mxUtils.getValue(ss.style, mxConstants.STYLE_STROKEWIDTH, 1))
		{
			graph.setCellStyles(mxConstants.STYLE_STROKEWIDTH, value, ss.cells);
			ui.fireEvent(new mxEventObject('styleChanged', 'keys', [mxConstants.STYLE_STROKEWIDTH],
					'values', [value], 'cells', ss.cells));
		}

		input.value = panel.inUnit(value) + ' ' + panel.getUnit();
		mxEvent.consume(evt);
	};

	function altUpdate(evt)
	{
		// The focus leaving the untouched field writes nothing
		if (Format.isUntouchedBlur(altInput, evt))
		{
			mxEvent.consume(evt);

			return;
		}

		// Maximum stroke width is 999
		var value = panel.fromUnit(parseFloat(altInput.value));

		if (isNaN(value) && altInput.formatMixed)
		{
			mxEvent.consume(evt);

			return;
		}

		value = Math.min(999, Math.max(0, (isNaN(value)) ? 1 : value));
		
		if (panel.isMixedStyleValue(ss, mxConstants.STYLE_STROKEWIDTH, 1) ||
			value != mxUtils.getValue(ss.style, mxConstants.STYLE_STROKEWIDTH, 1))
		{
			graph.setCellStyles(mxConstants.STYLE_STROKEWIDTH, value, ss.cells);
			ui.fireEvent(new mxEventObject('styleChanged', 'keys', [mxConstants.STYLE_STROKEWIDTH],
					'values', [value], 'cells', ss.cells));
		}

		altInput.value = panel.inUnit(value) + ' ' + panel.getUnit();
		mxEvent.consume(evt);
	};

	var stepper = this.createStepper(input, update, this.getUnitStep(), null, null, this.isFloatUnit());
	stepper.style.display = input.style.display;
	stylePanel.appendChild(stepper);

	var altStepper = this.createStepper(altInput, altUpdate, this.getUnitStep(), null, null, this.isFloatUnit());
	altStepper.style.display = altInput.style.display;
	altStylePanel.appendChild(altStepper);
	
	Format.trackFieldEdits(input);
	Format.trackFieldEdits(altInput);
	mxEvent.addListener(input, 'blur', update);
	mxEvent.addListener(input, 'change', update);

	mxEvent.addListener(altInput, 'blur', altUpdate);
	mxEvent.addListener(altInput, 'change', altUpdate);
	
	var edgeStyle = ui.toolbar.addMenu(new Menu(mxUtils.bind(this, function(menu)
	{
		if (ss.style.shape != 'arrow')
		{
			// Each routing entry also CLEARS libavoidRouting so the choices stay
			// mutually exclusive (picking any plain routing turns auto-routing off).
			// Straight keeps curved, which the Line style (sharp/rounded/curved)
			// controls independently for straight routing.
			Format.processMenuIcon(this.editorUi.menus.edgeStyleChange(menu, '', [mxConstants.STYLE_EDGE, mxConstants.STYLE_NOEDGESTYLE, 'libavoidRouting'],
				[null, null, null], null, null, true, Format.straightImage.src)).setAttribute('title', mxResources.get('straight'));
			Format.processMenuIcon(this.editorUi.menus.edgeStyleChange(menu, '', [mxConstants.STYLE_EDGE, mxConstants.STYLE_CURVED, mxConstants.STYLE_NOEDGESTYLE, 'libavoidRouting'],
				['orthogonalEdgeStyle', null, null, null], null, null, true, Format.orthogonalImage.src)).setAttribute('title', mxResources.get('orthogonal'));

			// libavoid obstacle-avoiding routing: orthogonal edge + the flag, routed
			// immediately (postFn) and re-routed thereafter on move/reconnect. Only
			// shown when the extensions bundle (libavoid) is loaded (a no-op in
			// viewers / configs without extensions.min.js).
			if (typeof LibavoidRouting !== 'undefined')
			{
				Format.processMenuIcon(this.editorUi.menus.edgeStyleChange(menu, '', [mxConstants.STYLE_EDGE, mxConstants.STYLE_CURVED, mxConstants.STYLE_NOEDGESTYLE, 'libavoidRouting'],
					['orthogonalEdgeStyle', null, null, '1'], null, null, true, Format.libavoidImage.src, function(graph, edges)
					{
						// In lanes (Separate parallel connectors, every theme) in the
						// same step, the new connectors too where the pick set their
						// style (the sticky default style)
						ui.addAutoRouteLanes(edges);
						ui.addAutoRouteLanesToCurrentStyle(edges.length == 0);

						LibavoidRouting.autoReroute(graph, edges);
					})).setAttribute('title', mxResources.get('libavoidAutoRoute'));
			}

			Format.processMenuIcon(this.editorUi.menus.edgeStyleChange(menu, '', [mxConstants.STYLE_EDGE, mxConstants.STYLE_ELBOW, mxConstants.STYLE_CURVED, mxConstants.STYLE_NOEDGESTYLE, 'libavoidRouting'],
				['elbowEdgeStyle', 'vertical', null, null, null], null, null, true, Format.verticalElbowImage.src)).setAttribute('title', mxResources.get('horizontal'));
			Format.processMenuIcon(this.editorUi.menus.edgeStyleChange(menu, '', [mxConstants.STYLE_EDGE, mxConstants.STYLE_ELBOW, mxConstants.STYLE_CURVED, mxConstants.STYLE_NOEDGESTYLE, 'libavoidRouting'],
				['elbowEdgeStyle', null, null, null, null], null, null, true, Format.horizontalElbowImage.src)).setAttribute('title', mxResources.get('vertical'));
			Format.processMenuIcon(this.editorUi.menus.edgeStyleChange(menu, '', [mxConstants.STYLE_EDGE, mxConstants.STYLE_ELBOW, mxConstants.STYLE_CURVED, mxConstants.STYLE_NOEDGESTYLE, 'libavoidRouting'],
				['isometricEdgeStyle', null, null, null, null], null, null, true, Format.horizontalIsometricImage.src)).setAttribute('title', mxResources.get('isometric'));
			Format.processMenuIcon(this.editorUi.menus.edgeStyleChange(menu, '', [mxConstants.STYLE_EDGE, mxConstants.STYLE_ELBOW, mxConstants.STYLE_CURVED, mxConstants.STYLE_NOEDGESTYLE, 'libavoidRouting'],
				['isometricEdgeStyle', 'vertical', null, null, null], null, null, true, Format.verticalIsometricImage.src)).setAttribute('title', mxResources.get('isometric'));

			if (Graph.edgeSupportsCurved(ss.style))
			{
				Format.processMenuIcon(this.editorUi.menus.edgeStyleChange(menu, '', [mxConstants.STYLE_EDGE, mxConstants.STYLE_CURVED, mxConstants.STYLE_NOEDGESTYLE, 'libavoidRouting'],
					['orthogonalEdgeStyle', '1', null, null], null, null, true, Format.curvedImage.src)).setAttribute('title', mxResources.get('curved'));
			}

			Format.processMenuIcon(this.editorUi.menus.edgeStyleChange(menu, '', [mxConstants.STYLE_EDGE, mxConstants.STYLE_CURVED, mxConstants.STYLE_NOEDGESTYLE, 'libavoidRouting'],
				['entityRelationEdgeStyle', null, null, null], null, null, true, Format.entityImage.src)).setAttribute('title', mxResources.get('entityRelation'));
			this.editorUi.menus.addSequenceEdgeStyleItem(menu, null);
		}
	})), '', null, stylePanel2);

	edgeStyle.setAttribute('title', mxResources.get('waypoints'));

	var lineStart = ui.toolbar.addMenu(new Menu(mxUtils.bind(this, function(menu)
	{
		Format.addLineMarkerItems(ui, menu, ss.style, true);
	})), '', null, stylePanel2);

	var lineEnd = ui.toolbar.addMenu(new Menu(mxUtils.bind(this, function(menu)
	{
		Format.addLineMarkerItems(ui, menu, ss.style, false);
	})), '', null, stylePanel2);

	pattern.setAttribute('title', mxResources.get('pattern'));
	altPattern.setAttribute('title', mxResources.get('pattern'));
	lineStart.setAttribute('title', mxResources.get('linestart'));
	lineEnd.setAttribute('title', mxResources.get('lineend'));

	edgeShape.style.width = '67px';
	edgeShape.style.marginRight = '2px';
	altPattern.style.width = '67px';
	altPattern.style.marginRight = '2px';
	edgeStyle.style.width = '67px';
	edgeStyle.style.marginRight = '2px';
	lineStart.style.width = '67px';
	lineStart.style.marginRight = '2px';
	lineEnd.style.width = '67px';
	lineEnd.style.marginRight = '2px';

	this.addArrow(edgeShape).appendChild(document.createElement('div'));
	this.addArrow(edgeStyle).appendChild(document.createElement('div'));
	this.addArrow(lineStart);
	this.addArrow(lineEnd);

	// The menus of the line ends start with their label (Start, End), so the
	// two menus are told apart without their tooltips; Waypoints, which shows
	// only an image, gives them some of its width (see isLineEndLabels)
	if (this.isLineEndLabels())
	{
		edgeStyle.style.width = '41px';
		lineStart.style.width = '80px';
		lineEnd.style.width = '80px';
		lineStart.classList.add('geLabelledMenu');
		lineEnd.classList.add('geLabelledMenu');
		this.addMenuLabel(lineStart, mxResources.get('lineStartShort'));
		this.addMenuLabel(lineEnd, mxResources.get('lineEndShort'));
	}
	
	pattern.style.width = '142px';
	var symbol = this.addArrow(pattern);
	var altSymbol = this.addArrow(altPattern);
	
	var solid = document.createElement('div');
	solid.className = 'gePatternPreview';
	solid.style.width = '100px';
	solid.style.borderBottomStyle = 'solid';
	symbol.appendChild(solid);
	
	var altSolid = document.createElement('div');
	altSolid.className = 'gePatternPreview';
	altSolid.style.width = '36px';
	altSolid.style.borderBottomStyle = 'solid';
	altSymbol.appendChild(altSolid);

	container.appendChild(lineColor);
	container.appendChild(altStylePanel);
	container.appendChild(stylePanel);

	var arrowPanel = stylePanel.cloneNode(false);
	arrowPanel.style.display = 'block';
	arrowPanel.style.height = '60px';
	arrowPanel.style.paddingTop = '2px';
	arrowPanel.style.paddingBottom = '10px';
	arrowPanel.style.overflow = 'visible';
	
	var span = document.createElement('div');
	span.style.position = 'absolute';
	span.style.maxWidth = '78px';
	span.style.overflow = 'hidden';
	span.style.textOverflow = 'ellipsis';
	span.style.marginTop = '4px';
	span.style.fontWeight = 'normal';
	
	mxUtils.write(span, mxResources.get('size'));
	span.setAttribute('title', mxResources.get('size'));
	arrowPanel.appendChild(span);

	var startSpacingUpdate, startSizeUpdate, endSpacingUpdate, endSizeUpdate;

	var startSize = this.addUnitInput(arrowPanel, this.getUnit(), 82, 52, function()
	{
		startSizeUpdate.apply(this, arguments);
	}, this.getUnitStep(), null, null, this.isFloatUnit());
	startSize.setAttribute('title', mxResources.get('linestart'));

	var endSize = this.addUnitInput(arrowPanel, this.getUnit(), 16, 52, function()
	{
		endSizeUpdate.apply(this, arguments);
	}, this.getUnitStep(), null, null, this.isFloatUnit());
	endSize.setAttribute('title', mxResources.get('lineend'));

	mxUtils.br(arrowPanel);
	
	var spacer = document.createElement('div');
	spacer.style.height = '12px';
	arrowPanel.appendChild(spacer);
	
	var spacingLabel = span.cloneNode(false);
	span = spacingLabel;
	mxUtils.write(span, mxResources.get('offset', null, 'Offset'));
	span.setAttribute('title', mxResources.get('offset', null, 'Offset'));
	arrowPanel.appendChild(span);

	var startSpacing = this.addUnitInput(arrowPanel, this.getUnit(), 82, 52, function()
	{
		startSpacingUpdate.apply(this, arguments);
	}, this.getUnitStep(), null, null, this.isFloatUnit());
	startSpacing.setAttribute('title', mxResources.get('linestart'));

	var endSpacing = this.addUnitInput(arrowPanel, this.getUnit(), 16, 52, function()
	{
		endSpacingUpdate.apply(this, arguments);
	}, this.getUnitStep(), null, null, this.isFloatUnit());
	endSpacing.setAttribute('title', mxResources.get('lineend'));

	var spacer = document.createElement('div');
	spacer.style.height = '20px';
	arrowPanel.appendChild(spacer);
	this.addLabel(arrowPanel, mxResources.get('linestart'), 82, 62).style.fontSize = '10px';
	this.addLabel(arrowPanel, mxResources.get('lineend'), 16, 62).style.fontSize = '10px';
	mxUtils.br(arrowPanel);
	
	var perimeterPanel = colorPanel.cloneNode(false);
	perimeterPanel.className = 'geFormatEntry';
	
	var span = document.createElement('div');
	mxUtils.write(span, mxResources.get('perimeter'));
	span.setAttribute('title', mxResources.get('perimeter'));
	perimeterPanel.appendChild(span);

	var perimeterUpdate;
	var perimeterSpacing = this.addUnitInput(perimeterPanel, this.getUnit(), 16, 52, function()
	{
		perimeterUpdate.apply(this, arguments);
	}, this.getUnitStep(), null, null, this.isFloatUnit());
	perimeterSpacing.setAttribute('title', mxResources.get('perimeter'));

	if (ss.edges.length == ss.cells.length)
	{
		container.appendChild(stylePanel2);
		this.addAutoRouteLanesOption(container, ss.edges);
		container.appendChild(arrowPanel);
	}
	else if (ss.vertices.length == ss.cells.length)
	{
		if (ss.style.shape == 'mxgraph.basic.arc')
		{
			edgeStyle.style.visibility = 'hidden';
			container.appendChild(stylePanel2);
			spacer.style.display = 'none';
			spacingLabel.style.display = 'none';
			startSpacing.style.display = 'none';
			startSpacing.nextSibling.style.display = 'none';
			endSpacing.style.display = 'none';
			endSpacing.nextSibling.style.display = 'none';
			container.appendChild(arrowPanel);
		}

		container.appendChild(perimeterPanel);
	}
	
	var listener = mxUtils.bind(this, function(sender, evt, force)
	{
		ss = ui.getSelectionState();
		var mixedWidth = this.isMixedStyleValue(ss, mxConstants.STYLE_STROKEWIDTH, 1);

		if (force || document.activeElement != input)
		{
			var tmp = parseFloat(mxUtils.getValue(ss.style, mxConstants.STYLE_STROKEWIDTH, 1));
			input.value = (mixedWidth) ? ' ' + this.getUnit() : ((isNaN(tmp)) ? '' :
				this.inUnit(tmp) + ' ' + this.getUnit());
		}
		
		if (force || document.activeElement != altInput)
		{
			var tmp = parseFloat(mxUtils.getValue(ss.style, mxConstants.STYLE_STROKEWIDTH, 1));
			altInput.value = (mixedWidth) ? ' ' + this.getUnit() : ((isNaN(tmp)) ? '' :
				this.inUnit(tmp) + ' ' + this.getUnit());
		}
		
		styleSelect.style.visibility = (ss.edges.length > 0 &&
			Graph.edgeSupportsCurved(ss.style)) ? '' : 'hidden';
		
		if (mxUtils.getValue(ss.style, mxConstants.STYLE_CURVED, null) == '1')
		{
			styleSelect.value = 'curved';
		}
		else if (mxUtils.getValue(ss.style, mxConstants.STYLE_ROUNDED, null) == '1')
		{
			styleSelect.value = 'rounded';
		}

		solid.style.borderBottom = '1px solid black';
		
		if (mxUtils.getValue(ss.style, mxConstants.STYLE_DASHED, null) == '1')
		{
			var pat = mxUtils.getValue(ss.style, mxConstants.STYLE_DASH_PATTERN, '');
			var tokens = String(pat).split(' ');

			if (tokens.length >= 2)
			{
				solid.style.borderBottom = '1px solid transparent';
				this.addDashPattern(solid, pat);
			}
			else
			{
				solid.style.borderBottom = '1px dashed black';
			}
		}

		altSolid.style.backgroundImage = solid.style.backgroundImage;
		altSolid.style.backgroundPosition = solid.style.backgroundPosition;
		altSolid.style.backgroundSize = solid.style.backgroundSize;
		altSolid.style.backgroundRepeat = solid.style.backgroundRepeat;
		altSolid.style.borderBottom = solid.style.borderBottom;
		
		// Updates toolbar icon for edge style
		var edgeStyleDiv = edgeStyle.getElementsByTagName('div')[1];
		
		if (edgeStyleDiv != null)
		{
			edgeStyleDiv.style.backgroundImage = 'url(' + ui.getImageForEdgeStyle(ss.style) + ')';
		}
		
		// Updates icon for edge shape
		var edgeShapeDiv = edgeShape.getElementsByTagName('div')[1];
		
		if (edgeShapeDiv != null)
		{
			edgeShapeDiv.style.backgroundImage = 'url(' + ui.getImageForEdgeShape(ss.style) + ')';
		}

		// The tooltips name the values of the images (Kym, 25 November 2026:
		// "Tooltip on Line (Connector style) says Connection"; the driver:
		// "Waypoints-Tooltip wie die Linienart behandeln"), see
		// isEdgeMenuValueTitle; the names of the menus stay Connection and
		// Waypoints (with the value) for screen readers and the search of the
		// panel (Omnibox.getFormatControl)
		if (this.isEdgeMenuValueTitle())
		{
			this.setEdgeMenuValueTitle(edgeShape, mxResources.get('connection'),
				mxUtils.bind(ui, ui.getNameForEdgeShape));
			this.setEdgeMenuValueTitle(edgeStyle, mxResources.get('waypoints'),
				mxUtils.bind(ui, ui.getNameForEdgeStyle));
		}

		if (ss.edges.length == ss.cells.length)
		{
			altStylePanel.style.display = '';
			stylePanel.style.display = 'none';
		}
		else
		{
			altStylePanel.style.display = 'none';
			stylePanel.style.display = '';
		}

		if (Graph.lineJumpsEnabled && ss.edges.length > 0 &&
			ss.vertices.length == 0 && ss.lineJumps)
		{
			container.style.borderBottomStyle = 'none';
		}

		function updateArrow(marker, fill, elt, prefix)
		{
			var markerDiv = elt.getElementsByTagName('div')[0];
			
			if (markerDiv != null)
			{
				// Writes None to the label of the button so that it looks like
				// the text of the selects, not like the dimmed marker images;
				// the buttons with a label (Start, End, see isLineEndLabels)
				// show the image of None in the menu, the line without a
				// marker, as the label takes the width of the text
				ui.updateCssForMarker(markerDiv, prefix, ss.style.shape, marker, fill,
					elt.getElementsByTagName('span')[0], elt.classList.contains('geLabelledMenu'));
			}
			
			return markerDiv;
		};
		
		updateArrow(mxUtils.getValue(ss.style, mxConstants.STYLE_STARTARROW, null),
				mxUtils.getValue(ss.style, 'startFill', '1'), lineStart, 'start');
		updateArrow(mxUtils.getValue(ss.style, mxConstants.STYLE_ENDARROW, null),
				mxUtils.getValue(ss.style, 'endFill', '1'), lineEnd, 'end');

		mxUtils.setOpacity(edgeStyle, (ss.style.shape == 'arrow') ? 30 : 100);			
		
		if (ss.style.shape != 'connector' && ss.style.shape != 'flexArrow' &&
			ss.style.shape != 'filledEdge' && ss.style.shape != 'wire' &&
			ss.style.shape != 'pipe' && ss.style.shape != 'mxgraph.basic.arc' &&
			ss.style.shape != 'taperedArrow')
		{
			mxUtils.setOpacity(lineStart, 30);
			mxUtils.setOpacity(lineEnd, 30);
		}

		// Mixed for cells of different values (see getUnitFieldValue)
		if (force || document.activeElement != startSize)
		{
			startSize.value = this.getUnitFieldValue(ss, mxConstants.STYLE_STARTSIZE, mxConstants.DEFAULT_MARKERSIZE);
		}
		
		if (force || document.activeElement != startSpacing)
		{
			startSpacing.value = this.getUnitFieldValue(ss, mxConstants.STYLE_SOURCE_PERIMETER_SPACING, 0);
		}

		if (force || document.activeElement != endSize)
		{
			endSize.value = this.getUnitFieldValue(ss, mxConstants.STYLE_ENDSIZE, mxConstants.DEFAULT_MARKERSIZE);
		}
		
		if (force || document.activeElement != endSpacing)
		{
			endSpacing.value = this.getUnitFieldValue(ss, mxConstants.STYLE_TARGET_PERIMETER_SPACING, 0);
		}
		
		if (force || document.activeElement != perimeterSpacing)
		{
			perimeterSpacing.value = this.getUnitFieldValue(ss, mxConstants.STYLE_PERIMETER_SPACING, 0);
		}
	});
	
	startSizeUpdate = this.installInputHandler(startSize, mxConstants.STYLE_STARTSIZE, mxConstants.DEFAULT_MARKERSIZE, 0, 999, 
		this.getUnit(' '), null, this.isFloatUnit(), true);
	startSpacingUpdate = this.installInputHandler(startSpacing, mxConstants.STYLE_SOURCE_PERIMETER_SPACING, 0, -999, 999, 
		this.getUnit(' '), null, this.isFloatUnit(), true);
	endSizeUpdate = this.installInputHandler(endSize, mxConstants.STYLE_ENDSIZE, mxConstants.DEFAULT_MARKERSIZE, 0, 999, 
		this.getUnit(' '), null, this.isFloatUnit(), true);
	endSpacingUpdate = this.installInputHandler(endSpacing, mxConstants.STYLE_TARGET_PERIMETER_SPACING, 0, -999, 999, 
		this.getUnit(' '), null, this.isFloatUnit(), true);
	perimeterUpdate = this.installInputHandler(perimeterSpacing, mxConstants.STYLE_PERIMETER_SPACING, 0, 0, 999, 
		this.getUnit(' '), null, this.isFloatUnit(), true);

	this.addKeyHandler(input, listener);
	this.addKeyHandler(startSize, listener);
	this.addKeyHandler(startSpacing, listener);
	this.addKeyHandler(endSize, listener);
	this.addKeyHandler(endSpacing, listener);
	this.addKeyHandler(perimeterSpacing, listener);

	graph.getModel().addListener(mxEvent.CHANGE, listener);
	this.listeners.push({destroy: function() { graph.getModel().removeListener(listener); }});
	listener();

	return container;
};

/**
 * Adds UI for configuring line jumps.
 */
StyleFormatPanel.prototype.addLineJumps = function(container)
{
	var ui = this.editorUi;
	var editor = ui.editor;
	var graph = editor.graph;
	var ss = ui.getSelectionState();
	container.style.height = '24px';
	
	if (Graph.lineJumpsEnabled && ss.edges.length > 0 &&
		ss.vertices.length == 0 && ss.lineJumps)
	{
		container.style.display = 'flex';
		container.style.alignItems = 'center';
		
		var span = document.createElement('div');
		span.style.position = 'absolute';
		span.style.maxWidth = '72px';
		span.style.overflow = 'hidden';
		span.style.textOverflow = 'ellipsis';
		
		mxUtils.write(span, mxResources.get('lineJumps'));
		span.setAttribute('title', mxResources.get('lineJumps'));
		container.appendChild(span);

		var styleSelect = document.createElement('select');
		styleSelect.setAttribute('title', mxResources.get('lineJumps'));
		styleSelect.style.font = 'inherit';
		styleSelect.style.left = '72px';
		styleSelect.style.width = '72px';

		var styles = ['none', 'arc', 'gap', 'sharp', 'line'];

		for (var i = 0; i < styles.length; i++)
		{
			var styleOption = document.createElement('option');
			styleOption.setAttribute('value', styles[i]);
			mxUtils.write(styleOption, mxResources.get(styles[i]));
			styleSelect.appendChild(styleOption);
		}
		
		mxEvent.addListener(styleSelect, 'change', function(evt)
		{
			graph.getModel().beginUpdate();
			try
			{
				graph.setCellStyles('jumpStyle', styleSelect.value, ss.cells);
				ui.fireEvent(new mxEventObject('styleChanged', 'keys', ['jumpStyle'],
					'values', [styleSelect.value], 'cells', ss.cells));
			}
			finally
			{
				graph.getModel().endUpdate();
			}
			
			mxEvent.consume(evt);
		});
		
		// Stops events from bubbling to color option event handler
		mxEvent.addListener(styleSelect, 'click', function(evt)
		{
			mxEvent.consume(evt);
		});
		
		container.appendChild(styleSelect);
		
		var jumpSizeUpdate;
		
		var jumpSize = this.addUnitInput(container, this.getUnit(), 16, 52, function()
		{
			jumpSizeUpdate.apply(this, arguments);
		}, this.getUnitStep(), null, null, this.isFloatUnit());
		jumpSize.setAttribute('title', mxResources.get('size'));

		jumpSizeUpdate = this.installInputHandler(jumpSize, 'jumpSize', Graph.defaultJumpSize,
				0, 999, this.getUnit(' '), null, this.isFloatUnit(), true);
		
		var listener = mxUtils.bind(this, function(sender, evt, force)
		{
			ss = ui.getSelectionState();
			styleSelect.value = mxUtils.getValue(ss.style, 'jumpStyle', 'none');

			if (force || document.activeElement != jumpSize)
			{
				jumpSize.value = this.getUnitFieldValue(ss, 'jumpSize', Graph.defaultJumpSize);
			}
		});

		this.addKeyHandler(jumpSize, listener);

		graph.getModel().addListener(mxEvent.CHANGE, listener);
		this.listeners.push({destroy: function() { graph.getModel().removeListener(listener); }});
		listener();
	}
	else
	{
		container.style.display = 'none';
	}
	
	return container;
};

/**
 * Adds Separate parallel connectors, the option of libavoidLanes, under the
 * menu Waypoints if the given connectors are auto-routed
 * (EditorUi.isAutoRoutedEdges): it writes 1 or 0 in one step that routes them
 * (EditorUi.setAutoRouteLanes), as the switch in Waypoints of the popover of
 * the inline toolbar and Properties do. Its tooltip says what it does.
 */
StyleFormatPanel.prototype.addAutoRouteLanesOption = function(container, edges)
{
	var ui = this.editorUi;
	var graph = ui.editor.graph;

	if (ui.isAutoRoutedEdges(edges))
	{
		var hint = mxResources.get('separateParallelConnectorsHint');

		var isChecked = function()
		{
			return ui.isAutoRoutedEdges(edges) && ui.getAutoRouteLanes(edges) == '1';
		};

		var option = this.createOption(mxResources.get('separateParallelConnectors'), isChecked,
			function(checked)
			{
				if (ui.isAutoRoutedEdges(edges))
				{
					ui.setAutoRouteLanes(edges, checked);
				}
			},
			{
				install: function(apply)
				{
					this.listener = function()
					{
						apply(isChecked());
					};

					graph.getModel().addListener(mxEvent.CHANGE, this.listener);
				},
				destroy: function()
				{
					graph.getModel().removeListener(this.listener);
				}
			});

		// The tooltip of the row and its label says what it does, the checkbox
		// keeps its name (its aria-label in Fusion)
		option.classList.add('geAutoRouteLanesOption');
		option.setAttribute('title', hint);
		option.querySelector('.geStyleLabel').setAttribute('title', hint);
		option.querySelector('input[type="checkbox"]').setAttribute('aria-description', hint);
		container.appendChild(option);
	}
};

/**
 * Adds UI for the spacing of auto-routed edges (libavoidSpacing). Only shown
 * if the routing is loaded and all selected cells are auto-routed edges.
 */
StyleFormatPanel.prototype.addRoutingSpacing = function(container)
{
	var ui = this.editorUi;
	var graph = ui.editor.graph;
	var ss = ui.getSelectionState();
	var routed = typeof LibavoidRouting !== 'undefined' &&
		ss.edges.length > 0 && ss.vertices.length == 0;

	for (var i = 0; i < ss.edges.length && routed; i++)
	{
		routed = mxUtils.getValue(graph.getCurrentCellStyle(ss.edges[i]),
			'libavoidRouting', '0') == '1';
	}

	container.style.height = '24px';

	if (routed)
	{
		container.style.display = 'flex';
		container.style.alignItems = 'center';

		var span = document.createElement('div');
		span.style.position = 'absolute';
		span.style.maxWidth = '72px';
		span.style.overflow = 'hidden';
		span.style.textOverflow = 'ellipsis';
		mxUtils.write(span, mxResources.get('spacing'));
		span.setAttribute('title', mxResources.get('spacing'));
		container.appendChild(span);

		var spacingUpdate;

		var spacing = this.addUnitInput(container, this.getUnit(), 16, 52, function()
		{
			spacingUpdate.apply(this, arguments);
		}, this.getUnitStep(), null, null, this.isFloatUnit());
		spacing.setAttribute('title', mxResources.get('spacing'));

		spacingUpdate = this.installInputHandler(spacing, 'libavoidSpacing',
			LibavoidRouting.shapeBufferDistance, 2, 999, this.getUnit(' '),
			null, this.isFloatUnit(), true);

		var listener = mxUtils.bind(this, function(sender, evt, force)
		{
			ss = ui.getSelectionState();

			if (force || document.activeElement != spacing)
			{
				// Shows the spacing that routing uses, which is limited to the
				// range of this input (eg. 999 for 1e300, the default for Infinity),
				// and Mixed for connectors of different spacings
				var tmp = parseFloat(mxUtils.getValue(ss.style, 'libavoidSpacing', null));
				tmp = (isFinite(tmp)) ? Math.min(999, Math.max(2, tmp)) :
					LibavoidRouting.shapeBufferDistance;
				spacing.value = (this.isMixedStyleValue(ss, 'libavoidSpacing',
					LibavoidRouting.shapeBufferDistance)) ? ' ' + this.getUnit() :
					this.inUnit(tmp) + ' ' + this.getUnit();
			}
		});

		this.addKeyHandler(spacing, listener);

		graph.getModel().addListener(mxEvent.CHANGE, listener);
		this.listeners.push({destroy: function() { graph.getModel().removeListener(listener); }});
		listener();
	}
	else
	{
		container.style.display = 'none';
	}

	return container;
};

/**
 * Adds the label menu items to the given menu and parent.
 */
StyleFormatPanel.prototype.addEffects = function(div)
{
	var ui = this.editorUi;
	var editor = ui.editor;
	var graph = editor.graph;
	var ss = ui.getSelectionState();

	var table = document.createElement('table');
	table.className = 'geFullWidthElement';
	table.style.tableLayout = 'fixed';
	var tbody = document.createElement('tbody');
	var row = document.createElement('tr');
	row.style.padding = '0px';
	var left = document.createElement('td');
	left.style.padding = '0px';
	left.style.width = '50%';
	left.style.verticalAlign = 'top';
	
	var right = left.cloneNode(true);
	right.style.paddingLeft = '8px';
	row.appendChild(left);
	row.appendChild(right);
	tbody.appendChild(row);
	table.appendChild(tbody);
	div.appendChild(table);

	var current = left;
	
	// Options that do not apply to the selection are disabled, with the
	// resource key of the reason in their tooltip (see
	// StyleFormatPanel.addEdgeRoutingEffects)
	var addOption = mxUtils.bind(this, function(label, key, defaultValue, fn, enabledValue, disabledValue, disabled, reason)
	{
		var opt = this.createCellOption(label, key, defaultValue, enabledValue, disabledValue, fn);
		opt.style.alignItems = 'top';
		current.appendChild(opt);
		current = (current == left) ? right : left;

		if (disabled)
		{
			opt.getElementsByTagName('input')[0].setAttribute('disabled', 'disabled');
			mxUtils.setOpacity(opt, 60);

			if (reason != null)
			{
				ui.addFormatDisabledReason(opt, reason);
			}
		}

		return opt;
	});

	var listener = mxUtils.bind(this, function(sender, evt, force)
	{
		ss = ui.getSelectionState();
		
		left.innerText = '';
		right.innerText = '';
		current = left;

		// Label cells of edges only have the placement of their labels
		if (this.isEdgeLabelSelection(ss.cells) && ss.edges.length == 0)
		{
			this.addAutoLabelPlacementOption(addOption);

			return;
		}
		
		if (ss.rounded)
		{
			addOption(mxResources.get('rounded'), mxConstants.STYLE_ROUNDED, 0, function(cells, value)
			{
				// Connection points follow the rounded outline of vertices
				graph.setCellStyles('roundedPerimeter', (value == 1) ? '1' : null,
					graph.getModel().filterCells(cells, function(cell)
					{
						return graph.getModel().isVertex(cell);
					}));
			});
		}
		
		if (ss.swimlane)
		{
			addOption(mxResources.get('divider'), 'swimlaneLine', 1);
		}
		
		addOption(mxResources.get('sketch'), 'sketch', 0, function(cells, enabled)
		{
			graph.updateCellStyles({'sketch': (enabled) ? '1' : null,
				'curveFitting': (enabled) ? Editor.sketchDefaultCurveFitting : null,
				'jiggle': (enabled) ? Editor.sketchDefaultJiggle : null}, cells);
		});

		if (ss.glass)
		{
			addOption(mxResources.get('glass'), mxConstants.STYLE_GLASS, 0);
		}
		
		var option = addOption(mxResources.get('shadow'), mxConstants.STYLE_SHADOW, 0);

		if (!Editor.enableShadowOption)
		{
			option.getElementsByTagName('input')[0].setAttribute('disabled', 'disabled');
			mxUtils.setOpacity(option, 60);
		}

		// Paints copies behind the vertices (see mxShape.getMultipleCopies)
		if (ss.vertices.length > 0 && ss.edges.length == 0)
		{
			addOption(mxResources.get('multiple', null, 'Multiple'), 'multiple', 0);
		}

		if (ss.edges.length > 0 && ss.vertices.length == 0)
		{
			addOption(mxResources.get('flowAnimation'), 'flowAnimation', 0);
			StyleFormatPanel.addEdgeRoutingEffects(graph, ss.edges, addOption);
		}

		if (ss.edges.length > 0 && this.isEdgeLabelSelection(ss.cells))
		{
			this.addAutoLabelPlacementOption(addOption);
		}
		
		// Adds primary custom shape options
		if (ss.customProperties != null)
		{
			for (var key in ss.customProperties)
			{
				var prop = ss.customProperties[key];

				if (prop != null && prop.type == 'bool' && prop.primary &&
					(typeof(prop.isVisible) !== 'function' ||
					prop.isVisible(ss, this)))
				{
					addOption(this.getPropertyName(prop.dispName, prop), key, prop.defVal ? '1' : '0');
				}
			}
		}
	});
	
	graph.getModel().addListener(mxEvent.CHANGE, listener);
	this.listeners.push({destroy: function() { graph.getModel().removeListener(listener); }});
	listener();

	this.addFlowAnimationRows(div);

	return div;
}

/**
 * Adds the fine-tuning rows of the flow animation of the selected connectors
 * under the effects in the given panel and returns them, or null if the
 * selection has none: Type (Off, Dashes, Dots and Rings), Speed (Slow to
 * Fast), Direction and for dots and rings Repeat, their count, Size, their
 * Slot in the flow cycle of the page and the number of Slots of the cycle
 * (Repeat and the count hide while each connector has a slot), with
 * the style keys and the rules of the flow rows of Fusion
 * (EditorUi.createFlowAnimationModel; the driver, 25 November 2026: "diese
 * optionen fehlen im simple UI. die müssen in allen themes sichtbar sein.").
 * The rows have the controls of this panel (lists, a slider and a field
 * with a stepper) and show while all selected cells are connectors with the
 * animation (EditorUi.isFlowAnimationCells), so Off and the option Flow
 * Animation hide them. Fusion has the rows of its own look.
 */
StyleFormatPanel.prototype.addFlowAnimationRows = function(div)
{
	var ui = this.editorUi;
	var graph = ui.editor.graph;
	var cells = ui.getSelectionState().cells;

	if (!ui.isFlowAnimationCells(cells) || graph.isEditing() || !graph.isEnabled())
	{
		return null;
	}

	var model = ui.createFlowAnimationModel(cells);
	var elt = document.createElement('div');
	elt.className = 'geFlowAnimationRows';
	elt.style.display = 'grid';
	elt.style.gridTemplateColumns = 'fit-content(50%) minmax(0, 1fr)';
	elt.style.gridAutoRows = 'minmax(28px, auto)';
	elt.style.alignItems = 'center';
	elt.style.columnGap = '8px';
	elt.style.paddingTop = '4px';
	elt.style.maxWidth = '210px';
	div.appendChild(elt);

	// A row of the label (cut with its text as the tooltip) and the control
	var addRow = function(label, control)
	{
		var text = document.createElement('div');
		text.style.overflow = 'hidden';
		text.style.textOverflow = 'ellipsis';
		text.setAttribute('title', label);
		mxUtils.write(text, label);
		elt.appendChild(text);
		elt.appendChild(control);
		var display = control.style.display;

		return {label: text, control: control, setVisible: function(visible)
		{
			text.style.display = (visible) ? '' : 'none';
			control.style.display = (visible) ? display : 'none';
		}};
	};

	var createSelect = function(label, items, fn)
	{
		var select = document.createElement('select');
		select.setAttribute('title', label);
		select.style.position = 'relative';
		select.style.width = '100%';
		select.style.font = 'inherit';

		for (var i = 0; i < items.length; i++)
		{
			var option = document.createElement('option');
			option.setAttribute('value', items[i].value);
			mxUtils.write(option, items[i].label);
			select.appendChild(option);
		}

		mxEvent.addListener(select, 'change', function(evt)
		{
			fn(select.value);
			mxEvent.consume(evt);
		});

		// Stops events from bubbling to the handlers of the panel
		mxEvent.addListener(select, 'click', function(evt)
		{
			mxEvent.consume(evt);
		});

		return select;
	};

	// A value that is not in the list (connectors with different values or
	// a value of Edit Style) selects nothing
	var setSelectValue = function(select, value)
	{
		select.value = (value != null) ? value : '';

		if (value == null || select.value != value)
		{
			select.selectedIndex = -1;
		}
	};

	var typeSelect = createSelect(mxResources.get('type'), [
		{value: 'off', label: mxResources.get('off')},
		{value: 'dash', label: mxResources.get('dashes')},
		{value: 'dot', label: mxResources.get('dots')},
		{value: 'ring', label: mxResources.get('rings')}], model.setType);
	addRow(mxResources.get('type'), typeSelect);

	// Speed of the first connector with Slow and Fast under the slider; a
	// change sets the duration of each connector from the default of its type
	var speed = document.createElement('div');
	speed.style.display = 'flex';
	speed.style.flexDirection = 'column';
	speed.style.minWidth = '0';
	var range = document.createElement('input');
	range.setAttribute('type', 'range');
	range.setAttribute('min', '-2');
	range.setAttribute('max', '2');
	range.setAttribute('step', '0.25');
	range.setAttribute('title', mxResources.get('speed'));
	range.setAttribute('aria-label', mxResources.get('speed'));
	range.style.width = '100%';
	range.style.height = '16px';
	range.style.margin = '0';
	range.style.padding = '0';
	range.style.border = 'none';
	range.style.background = 'transparent';
	speed.appendChild(range);

	mxEvent.addListener(range, 'change', function()
	{
		model.setSpeed(parseFloat(range.value));
	});

	var ends = document.createElement('div');
	ends.style.display = 'flex';
	ends.style.justifyContent = 'space-between';
	ends.style.gap = '4px';
	ends.style.fontSize = '10px';
	ends.style.opacity = '0.7';
	var slow = document.createElement('span');
	mxUtils.write(slow, mxResources.get('slow'));
	ends.appendChild(slow);
	var fast = document.createElement('span');
	mxUtils.write(fast, mxResources.get('fast'));
	ends.appendChild(fast);
	speed.appendChild(ends);
	addRow(mxResources.get('speed'), speed);

	var directionSelect = createSelect(mxResources.get('direction'), [
		{value: 'normal', label: mxResources.get('forward')},
		{value: 'reverse', label: mxResources.get('reverse')},
		{value: 'alternate', label: mxResources.get('bothWays')}], model.setDirection);
	addRow(mxResources.get('direction'), directionSelect);

	// The options of dots and rings
	var loopSelect = createSelect(mxResources.get('repeat'), [
		{value: '1', label: mxResources.get('loop')},
		{value: '0', label: mxResources.get('once')}], model.setLoop);
	var loopRow = addRow(mxResources.get('repeat'), loopSelect);

	// The counts of Fusion and the count of the connectors if it differs
	var counts = ['1', '2', '3', '5'];
	var countSelect = createSelect(mxResources.get('count'), [], function(value)
	{
		model.setCount(parseInt(value));
	});
	var countRow = addRow(mxResources.get('count'), countSelect);

	var sizeField = document.createElement('div');
	sizeField.style.display = 'flex';
	sizeField.style.alignItems = 'center';
	sizeField.style.gap = '2px';
	var sizeInput = document.createElement('input');
	sizeInput.setAttribute('title', mxResources.get('size'));
	sizeInput.style.width = '52px';
	sizeField.appendChild(sizeInput);

	// Mixed for connectors of different sizes, which the wheel, the stepper
	// and the arrow keys do not change
	Format.addMixedValue(sizeInput, this.getUnit());

	var showSize = mxUtils.bind(this, function()
	{
		var value = model.getSize();
		sizeInput.value = (value != null) ? ((!model.hasSize(value)) ? '' :
			this.inUnit(Math.round(value * 100) / 100)) + ' ' + this.getUnit() : '';
	});

	var applySize = mxUtils.bind(this, function(evt)
	{
		var value = this.fromUnit(parseFloat(sizeInput.value));

		// Connectors of different sizes show Mixed, and a value that the
		// first one already has still applies to the others
		if (isFinite(value) && !model.hasSize(value))
		{
			model.setSize(value);
		}

		showSize();

		if (evt != null)
		{
			mxEvent.consume(evt);
		}
	});

	var stepper = this.createStepper(sizeInput, applySize, this.getUnitStep(),
		null, null, this.isFloatUnit());
	stepper.style.position = 'relative';
	stepper.style.left = '0';
	sizeField.appendChild(stepper);
	mxEvent.addListener(sizeInput, 'change', applySize);
	var sizeRow = addRow(mxResources.get('size'), sizeField);

	// The slot of the connectors in the flow cycle of the page (empty for
	// none) and the number of slots of the cycle (see Graph.getFlowSlotCycle)
	var createSlotField = mxUtils.bind(this, function(label, apply)
	{
		var field = document.createElement('div');
		field.style.display = 'flex';
		field.style.alignItems = 'center';
		field.style.gap = '2px';
		var input = document.createElement('input');
		input.setAttribute('title', label);
		input.setAttribute('aria-label', label);
		input.setAttribute('inputmode', 'numeric');
		input.style.width = '52px';
		field.appendChild(input);

		var change = function(evt)
		{
			var value = parseInt(input.value);

			// The empty field of connectors in different slots (Mixed)
			// changes nothing, a typed value applies to all
			if (isNaN(value) && input.formatMixed)
			{
				if (evt != null)
				{
					mxEvent.consume(evt);
				}

				return;
			}

			apply((isFinite(value) && value > 0) ? value : 0);
			update(null, null, true);

			if (evt != null)
			{
				mxEvent.consume(evt);
			}
		};

		var stepper = this.createStepper(input, change, 1);
		stepper.style.position = 'relative';
		stepper.style.left = '0';
		field.appendChild(stepper);
		mxEvent.addListener(input, 'change', change);

		// Escape shows the value of the connectors again (update is defined
		// after the fields)
		this.addKeyHandler(input, function(sender, evt, force)
		{
			update(sender, evt, force);
		});

		field.input = input;

		return field;
	});

	var slotField = createSlotField(mxResources.get('flowSlot'), model.setSlot);
	var slotRow = addRow(mxResources.get('flowSlot'), slotField);
	var slotCountField = createSlotField(mxResources.get('flowSlots'), model.setSlotCount);
	var slotCountRow = addRow(mxResources.get('flowSlots'), slotCountField);

	var update = mxUtils.bind(this, function(sender, evt, force)
	{
		if (!ui.isFlowAnimationCells(cells))
		{
			elt.style.display = 'none';
		}
		else
		{
			var type = model.getType();
			var rings = type == 'dot' || type == 'ring';
			elt.style.display = 'grid';
			setSelectValue(typeSelect, type);

			if (document.activeElement != range)
			{
				range.value = Math.max(-2, Math.min(2, model.getSpeed()));
			}

			setSelectValue(directionSelect, model.getDirection());
			setSelectValue(loopSelect, model.getLoop());

			var count = model.getCount();
			var items = (count != null && mxUtils.indexOf(counts, count) < 0 &&
				!isNaN(parseInt(count))) ? counts.concat([count]).sort(function(a, b)
				{
					return parseInt(a) - parseInt(b);
				}) : counts;
			countSelect.innerText = '';

			for (var i = 0; i < items.length; i++)
			{
				var option = document.createElement('option');
				option.setAttribute('value', items[i]);
				mxUtils.write(option, items[i]);
				countSelect.appendChild(option);
			}

			setSelectValue(countSelect, count);

			if (force || document.activeElement != sizeInput)
			{
				showSize();
			}

			var slot = model.getSlot();

			if (force || document.activeElement != slotField.input)
			{
				// Mixed for connectors in different slots (getSlot is null)
				slotField.input.value = (slot > 0) ? slot : '';
				Format.setFieldMixed(slotField.input, slot == null);
			}

			if (force || document.activeElement != slotCountField.input)
			{
				slotCountField.input.value = (slot != 0) ? model.getCycleCount() : '';
			}

			// Repeat and the count do not apply to connectors in the cycle
			var slotted = rings && model.hasSlot();
			loopRow.setVisible(rings && !slotted);
			countRow.setVisible(rings && !slotted);
			sizeRow.setVisible(rings);
			slotRow.setVisible(rings);
			slotCountRow.setVisible(rings && slot != 0);

			var countLabel = (type == 'dot') ? mxResources.get('dots') :
				((type == 'ring') ? mxResources.get('rings') : mxResources.get('count'));
			countRow.label.textContent = countLabel;
			countRow.label.setAttribute('title', countLabel);
			countSelect.setAttribute('title', countLabel);
		}
	});

	this.addKeyHandler(sizeInput, update);
	graph.getModel().addListener(mxEvent.CHANGE, update);
	this.listeners.push({destroy: function() { graph.getModel().removeListener(update); }});
	update();

	return elt;
};

/**
 * Adds Orthogonal ends and Follow terminals for the given edges with the given
 * function, which takes the arguments of addOption in addEffects: the label,
 * the style key, its default value, a function after the change, the values
 * when on and off (null for 1 and 0), true if the option is disabled and the
 * resource key of the reason why it is disabled. The inline toolbar can offer
 * the effects of edges with this function, so it offers them for the same
 * edges as the Format panel.
 */
StyleFormatPanel.addEdgeRoutingEffects = function(graph, edges, addOption)
{
	// Orthogonal routings already imply orthogonal ends, isometric
	// routings ignore them (see Graph.isOrthogonal) and libavoid
	// re-routes its edges when a terminal moves
	var implied = false;
	var routed = false;
	var fixed = true;

	for (var i = 0; i < edges.length; i++)
	{
		var state = graph.view.getState(edges[i]);

		if (state != null)
		{
			var edgeStyle = graph.view.getEdgeStyle(state);
			implied = implied || graph.isOrthogonalEdgeStyle(edgeStyle) ||
				edgeStyle == mxEdgeStyle.IsometricConnector;
			routed = routed || mxUtils.getValue(state.style,
				'libavoidRouting', null) == '1';
			fixed = fixed && graph.isFixedTerminalPoint(state, true) &&
				graph.isFixedTerminalPoint(state, false);
		}
	}

	// Ends with a fixed connection point ignore orthogonal ends
	if (!implied)
	{
		addOption(mxResources.get('orthogonalEnds'), mxConstants.STYLE_ORTHOGONAL,
			0, null, null, null, fixed, (fixed) ? 'notUsedWithFixedPoints' : null);
	}

	// Moves the waypoints along with the terminals (see Graph.initFollowTerminals)
	if (!routed)
	{
		addOption(mxResources.get('followTerminals', null, 'Follow terminals'),
			'followTerminals', 0);
	}
};

/**
 * Returns true if the given cells are edges or label cells of edges (see
 * Graph.isEdgeLabelCell), at least one of them.
 */
StyleFormatPanel.prototype.isEdgeLabelSelection = function(cells)
{
	var graph = this.editorUi.editor.graph;

	if (cells == null || cells.length == 0)
	{
		return false;
	}

	for (var i = 0; i < cells.length; i++)
	{
		if (!graph.model.isEdge(cells[i]) && !graph.isEdgeLabelCell(cells[i]))
		{
			return false;
		}
	}

	return true;
};

/**
 * Adds the option for labels above horizontal segments and on all others
 * (labelPlacement=auto, see Graph.isAutoLabelPlacement).
 */
StyleFormatPanel.prototype.addAutoLabelPlacementOption = function(addOption)
{
	return addOption(mxResources.get('autoLabelPlacement', null, 'Auto label placement'),
		'labelPlacement', null, null, 'auto', 'null');
};

/**
 * Adds the label menu items to the given menu and parent.
 */
StyleFormatPanel.prototype.addStyleOps = function(div)
{
	var ss = this.editorUi.getSelectionState();

	if (ss.cells.length == 1)
	{
		this.addActions(div, ['setAsDefaultStyle']);
	}

	var actions = this.editorUi.menus.getNewEdgeStyleActions();

	if (actions.length > 0)
	{
		this.addActions(div, actions);
	}

	return div;
};

/**
 * Adds the label menu items to the given menu and parent.
 */
DiagramStylePanel = function(format, editorUi, container)
{
	BaseFormatPanel.call(this, format, editorUi, container);
	this.init();
};

mxUtils.extend(DiagramStylePanel, BaseFormatPanel);

/**
 * Adds the label menu items to the given menu and parent.
 */
DiagramStylePanel.prototype.init = function()
{
	this.container.appendChild(this.addView(this.createPanel()));
};

/**
 * Adds the label menu items to the given menu and parent.
 */
DiagramStylePanel.prototype.getGlobalStyleButtons = function()
{
	var ui = this.editorUi;
	var editor = ui.editor;
	var graph = editor.graph;

	var sketchDiv = document.createElement('div');
	sketchDiv.className = 'geFormatEntry';

	var sketchInput = document.createElement('input');
	sketchInput.setAttribute('type', 'checkbox');
	sketchInput.setAttribute('title', mxResources.get('sketch'));
	sketchInput.checked = Editor.sketchMode;
	sketchDiv.appendChild(sketchInput);
	mxUtils.write(sketchDiv, mxResources.get('sketch'));
	sketchDiv.setAttribute('title', mxResources.get('sketch'));

	mxEvent.addListener(sketchDiv, 'click', function(evt)
	{
		if (graph.isEnabled())
		{
			var value = !Editor.sketchMode;
			
			graph.updateCellStyles({'sketch': (value) ? '1' : null,
				'curveFitting': (value) ? Editor.sketchDefaultCurveFitting : null,
				'jiggle': (value) ? Editor.sketchDefaultJiggle : null},
				graph.getVerticesAndEdges());
			ui.setSketchMode(value);
			mxEvent.consume(evt);
		}
	});

	var isAllRounded = function()
	{
		var cells = graph.getVerticesAndEdges();
		var rounded = cells.length > 0;

		for (var i = 0; i < cells.length; i++)
		{
			var style = graph.getCellStyle(cells[i]);

			if (mxUtils.getValue(style, mxConstants.STYLE_ROUNDED, 0) == 0)
			{
				rounded = false;
				break;
			}
		}

		return rounded;
	};

	var roundedDiv = document.createElement('div');
	roundedDiv.className = 'geFormatEntry';

	var roundedInput = document.createElement('input');
	roundedInput.setAttribute('type', 'checkbox');
	roundedInput.setAttribute('title', mxResources.get('rounded'));
	roundedInput.checked = isAllRounded();
	roundedDiv.appendChild(roundedInput);
	mxUtils.write(roundedDiv, mxResources.get('rounded'));
	roundedDiv.setAttribute('title', mxResources.get('rounded'));

	mxEvent.addListener(roundedDiv, 'click', function(evt)
	{
		if (graph.isEnabled())
		{
			var rounded = !isAllRounded();
			graph.getModel().beginUpdate();
			try
			{
				graph.updateCellStyles({'rounded': (rounded) ? '1' : '0'},
					graph.getVerticesAndEdges());
				graph.updateCellStyles({'roundedPerimeter': (rounded) ? '1' : null},
					graph.getVerticesAndEdges(true, false));
			}
			finally
			{
				graph.getModel().endUpdate();
			}

			if (rounded)
			{
				graph.currentEdgeStyle['rounded'] = '1';
				graph.currentVertexStyle['rounded'] = '1';
				graph.currentVertexStyle['roundedPerimeter'] = '1';
			}
			else
			{
				delete graph.currentEdgeStyle['rounded'];
				delete graph.currentVertexStyle['rounded'];
				delete graph.currentVertexStyle['roundedPerimeter'];
			}

			mxEvent.consume(evt);
		}
	});

	var buttons = [roundedDiv, sketchDiv];

	if (!graph.isEnabled())
	{
		for (var i = 0; i < buttons.length; i++)
		{
			if (buttons[i].nodeName == 'BUTTON')
			{
				buttons[i].setAttribute('disabled', 'disabled');
			}
			else
			{
				var inp = buttons[i].getElementsByTagName('input');

				if (inp.length > 0)
				{
					inp[0].setAttribute('disabled', 'disabled');
				}
			}

			ui.addFormatDisabledReason(buttons[i], null);
		}
	}

	return buttons;
};

/**
 * Adds the label menu items to the given menu and parent.
 */
DiagramStylePanel.prototype.addView = function(div)
{
	var ui = this.editorUi;
	var editor = ui.editor;
	var graph = editor.graph;
	
	if (graph.isEnabled())
	{
		var createRow = function()
		{
			var opts = document.createElement('div');
			opts.className = 'geFormatEntry';

			var row = document.createElement('div');
			row.style.display = 'flex';
			row.style.alignItems = 'center';
			row.style.justifyContent = 'center';
			row.style.gap = '8px';
			row.style.width = '204px';
			opts.appendChild(row);
			div.appendChild(opts);

			return row;
		};

		var row = createRow();
		var buttons = this.getGlobalStyleButtons();

		// Natural-width slots clustered in the center; shrink with ellipsis
		// only when labels are too long to fit.
		for (var i = 0; i < buttons.length; i++)
		{
			var btn = buttons[i];
			btn.style.flex = '0 1 auto';
			btn.style.minWidth = '0';

			// geFormatEntry is display:flex, so wrap the trailing text node
			// in a span so text-overflow ellipsis can apply to the label.
			var textNode = btn.lastChild;

			if (textNode != null && textNode.nodeType == 3)
			{
				var span = document.createElement('span');
				span.style.overflow = 'hidden';
				span.style.textOverflow = 'ellipsis';
				span.style.whiteSpace = 'nowrap';
				span.style.minWidth = '0';
				span.appendChild(textNode);
				btn.appendChild(span);
			}

			row.appendChild(btn);
		}

		// Global shadow and light/dark toggle on a second line
		var row2 = createRow();

		var shadow = this.createOption(mxResources.get('shadow'), function()
		{
			return graph.shadowVisible;
		}, function(checked)
		{
			var change = new ChangePageSetup(ui);
			change.ignoreColor = true;
			change.ignoreImage = true;
			change.shadowVisible = checked;

			graph.model.execute(change);
		},
		{
			install: function(apply)
			{
				this.listener = function()
				{
					apply(graph.shadowVisible);
				};

				graph.addListener('shadowVisibleChanged', this.listener);
			},
			destroy: function()
			{
				graph.removeListener(this.listener);
			}
		});

		shadow.style.flex = '0 1 auto';
		shadow.style.minWidth = '0';

		if (!Editor.enableShadowOption)
		{
			shadow.getElementsByTagName('input')[0].setAttribute('disabled', 'disabled');
			mxUtils.setOpacity(shadow, 60);
		}

		row2.appendChild(shadow);

		if (mxUtils.lightDarkColorSupported)
		{
			var img = document.createElement('img');
			img.setAttribute('title', mxResources.get('lightDark'));
			img.setAttribute('src', Editor.contrastImage);
			img.className = 'geButton';
			img.style.width = '18px';
			img.style.height = '18px';
			img.style.flex = '0 0 auto';

			mxEvent.addListener(img, 'click', function()
			{
				if (graph.isEnabled())
				{
					ui.setDarkMode(!Editor.isDarkMode());
				}
			});

			ui.initKeyboardButton(img);
			row2.appendChild(img);
		}

		if (Editor.styles != null)
		{
			this.addGraphStyles(div);
		}
	}

	return div;
};


/**
 * Returns true if the themes of Editor.styles are shown as the grid of
 * previews with pages (see addGraphStyles). Default is true.
 */
DiagramStylePanel.prototype.isGraphStyleGrid = function()
{
	return true;
};

/**
 * Adds the label menu items to the given menu and parent.
 */
DiagramStylePanel.prototype.addGraphStyles = function(div)
{
	var ui = this.editorUi;
	var editor = ui.editor;
	var graph = editor.graph;
	var model = graph.getModel();
	var gridColor = graph.view.gridColor;
	var defaultStyles = ['fillColor', 'strokeColor', 'fontColor', 'gradientColor'];
	div.style.whiteSpace = 'normal';

	// Tables and rows without a title are filled with the lane color
	var getKey = function(style, key)
	{
		return (key == mxConstants.STYLE_FILLCOLOR && graph.isTableLaneFillStyle(style)) ?
			mxConstants.STYLE_SWIMLANE_FILLCOLOR : key;
	};
	
	var updateCells = mxUtils.bind(this, function(styles, graphStyle)
	{
		var cells = graph.getVerticesAndEdges();
		
		model.beginUpdate();
		try
		{
			for (var i = 0; i < cells.length; i++)
			{
				var style = graph.getCellStyle(cells[i]);
				
				// Handles special label background color and keeps label gaps
				// (see Graph.replaceLabelGap)
				if (style['defaultLabelBackgroundColor'] != 'page')
				{
					if (!ignoreGraphStyle && style['labelBackgroundColor'] != null)
					{
						graph.updateCellStyles({'labelBackgroundColor': (graphStyle != null) ?
							graphStyle.background : null}, [cells[i]]);
					}
					else if (ignoreGraphStyle)
					{
						graph.updateCellStyles({'labelBackgroundColor': mxConstants.NONE}, [cells[i]]);
					}
				}
				
				var edge = model.isEdge(cells[i]);
				var newStyle = model.getStyle(cells[i]);
				var current = (edge) ? graph.currentEdgeStyle : graph.currentVertexStyle;

				for (var j = 0; j < styles.length; j++)
				{
					var key = getKey(style, styles[j]);

					if ((style[key] != null && style[key] != mxConstants.NONE) ||
						(styles[j] != mxConstants.STYLE_FILLCOLOR &&
						styles[j] != mxConstants.STYLE_STROKECOLOR))
					{
						if (ignoreGraphStyle && edge && styles[j] == mxConstants.STYLE_FONTCOLOR)
						{
							newStyle = mxUtils.setStyle(newStyle, key, 'default');
						}
						else
						{
							newStyle = mxUtils.setStyle(newStyle, key, current[styles[j]]);
						}
					}
				}

				// Disabling the font color in the Text tab also sets noLabel=1,
				// which must be removed if the font color is enabled again here.
				// Uses the unresolved style as resolving removes none values.
				if (mxUtils.getValue(graph.getCellStyle(cells[i], false),
					mxConstants.STYLE_FONTCOLOR, null) == mxConstants.NONE &&
					((ignoreGraphStyle && edge) ? 'default' :
					current[mxConstants.STYLE_FONTCOLOR]) != mxConstants.NONE)
				{
					newStyle = mxUtils.setStyle(newStyle, mxConstants.STYLE_NOLABEL, null);
				}

				model.setStyle(cells[i], newStyle);
			}
		}
		finally
		{
			model.endUpdate();
		}
	});
			
	var removeStyles = mxUtils.bind(this, function(style, styles, defaultStyle)
	{
		if (style != null)
		{
			var lane = graph.isTableLaneFillStyle(style);

			for (var j = 0; j < styles.length; j++)
			{
				var key = (lane) ? getKey(style, styles[j]) : styles[j];

				if (((style[key] != null &&
					style[key] != mxConstants.NONE) ||
					(styles[j] != mxConstants.STYLE_FILLCOLOR &&
					styles[j] != mxConstants.STYLE_STROKECOLOR)))
				{
					style[key] = defaultStyle[styles[j]];
				}
			}
		}
	});

	var ignoreGraphStyle = true;

	// Returns true if the given unresolved style has a label gap, which is
	// kept (see Graph.replaceLabelGap)
	var isLabelGap = function(style)
	{
		var value = style['defaultLabelBackgroundColor'];

		return style['labelBackgroundColor'] == 'default' &&
			(value == 'page' || value == 'gap');
	};

	var applyStyle = mxUtils.bind(this, function(style, result, cell, graphStyle, theGraph)
	{
		if (style != null)
		{
			if (cell != null && !isLabelGap(result))
			{
				// Handles special label background color
				if (!ignoreGraphStyle && result['labelBackgroundColor'] != null)
				{
					var bg = (graphStyle != null) ? graphStyle.background : null;
					theGraph = (theGraph != null) ? theGraph : graph;
					
					if (bg == null)
					{
						bg = theGraph.background;
					}
					
					if (bg == null)
					{
						bg = theGraph.defaultPageBackgroundColor;
					}
					
					result['labelBackgroundColor'] = bg;
				}
				else if (ignoreGraphStyle)
				{
					result['labelBackgroundColor'] = mxConstants.NONE;
				}
			}
			
			var lane = cell != null && graph.isTableLaneFillStyle(result);

			for (var key in style)
			{
				var target = (lane) ? getKey(result, key) : key;

				if (cell == null || ((result[target] != null &&
					result[target] != mxConstants.NONE) ||
					(key != mxConstants.STYLE_FILLCOLOR &&
					key != mxConstants.STYLE_STROKECOLOR)))
				{
					if (ignoreGraphStyle && model.isEdge(cell) &&
						key == mxConstants.STYLE_FONTCOLOR)
					{
						result[target] = 'default';
					}
					else
					{
						result[target] = style[key];
					}
				}
			}
		}
	});

	var createPreview = mxUtils.bind(this, function(commonStyle, vertexStyle, edgeStyle, graphStyle, container)
	{
		// Wrapper needed to catch events
		var div = document.createElement('div');
		div.style.position = 'relative';
		div.style.pointerEvents = 'none';
		div.style.width = '60px';
		div.style.height = '60px';
		container.appendChild(div);
		
		var graph2 = new Graph(div, null, null, graph.getStylesheet());
		graph2.shapeForegroundColor = 'light-dark(#000000, #c0c0c0)';
		graph2.shapeBackgroundColor = 'light-dark(var(--ge-panel-color), var(--ge-dark-panel-color))';
		graph2.resetViewOnRootChange = false;
		graph2.foldingEnabled = false;
		graph2.gridEnabled = false;
		graph2.autoScroll = false;
		graph2.setTooltips(false);
		graph2.setConnectable(false);
		graph2.setPanning(false);
		graph2.setEnabled(false);

		graph2.getCellStyle = function(cell, resolve)
		{
			resolve = (resolve != null) ? resolve : true;
			var result = mxUtils.clone(graph.getCellStyle.apply(this, arguments));
			var defaultStyle = graph.stylesheet.getDefaultVertexStyle();
			var appliedStyle = vertexStyle;
			
			if (model.isEdge(cell))
			{
				defaultStyle = graph.stylesheet.getDefaultEdgeStyle();
				appliedStyle = edgeStyle;	
			}
			
			removeStyles(result, defaultStyles, defaultStyle);
			applyStyle(commonStyle, result, cell, graphStyle, graph2);
			applyStyle(appliedStyle, result, cell, graphStyle, graph2);
			
			if (resolve)
			{
				result = graph.postProcessCellStyle(cell, result);
			}

			return result;
		};
		
		// Avoid HTML labels to capture events in bubble phase
		graph2.model.beginUpdate();
		try
		{
			// Scales down the font for translations wider than the preview
			var shapeLabel = mxResources.get('shape');
			var connectorLabel = mxResources.get('connector');
			var fontSize = mxUtils.getValue(graph.stylesheet.getDefaultVertexStyle(),
				mxConstants.STYLE_FONTSIZE, mxConstants.DEFAULT_FONTSIZE);
			var labelWidth = Math.max(mxUtils.getSizeForString(shapeLabel, fontSize,
				mxConstants.DEFAULT_FONTFAMILY).width, mxUtils.getSizeForString(
				connectorLabel, fontSize, mxConstants.DEFAULT_FONTFAMILY).width);
			var fontStyle = (labelWidth > 56) ? 'fontSize=' +
				Math.max(9, Math.floor(fontSize * 56 / labelWidth)) + ';' : '';

			var v1 = graph2.insertVertex(graph2.getDefaultParent(), null,
				shapeLabel, 2, 2, 56, 30, 'strokeWidth=2;' + fontStyle);
			var e1 = graph2.insertEdge(graph2.getDefaultParent(), null,
				connectorLabel, v1, v1, 'edgeStyle=orthogonalEdgeStyle;rounded=0;' +
				'orthogonalLoop=1;jettySize=auto;endSize=3;strokeWidth=2;' + fontStyle)
			e1.geometry.points = [new mxPoint(28, 46)];
			e1.geometry.offset = new mxPoint(0, 8);
		}
		finally
		{
			graph2.model.endUpdate();
		}

		// Adds dark and light mode preview
		var root = graph2.view.getDrawPane().ownerSVGElement;
			
		if (root != null)
		{
			var clone = root.cloneNode(true);
			clone.style.position = 'absolute';
			clone.style.clipPath = 'rect(0 52% 100% 0)';
			root.style.clipPath = 'rect(0 100% 100% 51%)';
			root.style.colorScheme = 'light';
			root.parentNode.appendChild(clone);
		}
	});
	
	// Applies the given styles to all cells and as the current styles
	var applyGraphStyle = mxUtils.bind(this, function(commonStyle, vertexStyle, edgeStyle, graphStyle)
	{
		graph.currentVertexStyle = mxUtils.clone(graph.defaultVertexStyle);
		graph.currentEdgeStyle = mxUtils.clone(graph.defaultEdgeStyle);

		applyStyle(commonStyle, graph.currentVertexStyle);
		applyStyle(commonStyle, graph.currentEdgeStyle);
		applyStyle(vertexStyle, graph.currentVertexStyle);
		applyStyle(edgeStyle, graph.currentEdgeStyle);

		model.beginUpdate();
		try
		{
			updateCells(addKeys(commonStyle, defaultStyles.slice()), graphStyle);

			if (!ignoreGraphStyle)
			{
				var change = new ChangePageSetup(ui, (graphStyle != null) ? graphStyle.background : null);
				change.ignoreImage = true;
				model.execute(change);

				model.execute(new ChangeGridColor(ui,
					(graphStyle != null && graphStyle.gridColor != null) ?
					graphStyle.gridColor : gridColor));
			}
		}
		finally
		{
			model.endUpdate();
		}
	});

	// Shows the diagram with the given styles until the next refresh
	var previewGraphStyle = mxUtils.bind(this, function(commonStyle, vertexStyle, edgeStyle, graphStyle)
	{
		var prev = graph.getCellStyle;
		var prevBg = graph.background;
		var prevGrid = graph.view.gridColor;

		if (!ignoreGraphStyle)
		{
			graph.background = (graphStyle != null) ? graphStyle.background : null;
			graph.view.gridColor = (graphStyle != null && graphStyle.gridColor != null) ?
				graphStyle.gridColor : gridColor;
		}

		graph.getCellStyle = function(cell, resolve)
		{
			resolve = (resolve != null) ? resolve : true;
			var result = mxUtils.clone(prev.apply(this, arguments));

			// Label gaps of resolved styles are unresolved for applyStyle
			// and resolved again below (see Graph.replaceLabelGap)
			if (resolve && result['defaultLabelBackgroundColor'] == 'page')
			{
				result['labelBackgroundColor'] = 'default';
			}

			var defaultStyle = graph.stylesheet.getDefaultVertexStyle();
			var appliedStyle = vertexStyle;

			if (model.isEdge(cell))
			{
				defaultStyle = graph.stylesheet.getDefaultEdgeStyle();
				appliedStyle = edgeStyle;
			}

			removeStyles(result, defaultStyles, defaultStyle);
			applyStyle(commonStyle, result, cell, graphStyle);
			applyStyle(appliedStyle, result, cell, graphStyle);

			if (resolve)
			{
				result = this.postProcessCellStyle(cell, result);
			}

			return result;
		};

		graph.refresh();
		graph.getCellStyle = prev;
		graph.background = prevBg;
		graph.view.gridColor = prevGrid;
	});

	// The entry of Editor.styles with the given index (or the given entry),
	// applied or previewed (also by other presentations of the themes, see
	// isGraphStyleGrid)
	this.applyGraphStyle = function(index, entry)
	{
		var s = (entry != null) ? entry : Editor.styles[index];

		if (s != null)
		{
			applyGraphStyle(s.commonStyle, s.vertexStyle, s.edgeStyle, s.graph);
		}
	};

	this.previewGraphStyle = function(index, entry)
	{
		var s = (entry != null) ? entry : Editor.styles[index];

		if (s != null)
		{
			previewGraphStyle(s.commonStyle, s.vertexStyle, s.edgeStyle, s.graph);
		}
	};

	// The given resolved style of a cell of a picture of the entry with the
	// given index (or the given entry) in the given graph, as the previews of
	// the grid show it
	this.getGraphStylePreviewStyle = function(index, cell, result, previewGraph, entry)
	{
		var s = (entry != null) ? entry : Editor.styles[index];

		if (s != null && result != null)
		{
			var edge = cell != null && cell.edge;
			removeStyles(result, defaultStyles, (edge) ? graph.stylesheet.getDefaultEdgeStyle() :
				graph.stylesheet.getDefaultVertexStyle());
			applyStyle(s.commonStyle, result, cell, s.graph, previewGraph);
			applyStyle((edge) ? s.edgeStyle : s.vertexStyle, result, cell, s.graph, previewGraph);
		}

		return result;
	};

	// Adds the picture of the entry with the given index (or the given
	// entry) to the given container as the grid draws it
	this.createGraphStylePreview = function(index, container, entry)
	{
		var s = (entry != null) ? entry : Editor.styles[index];

		if (s != null)
		{
			createPreview(s.commonStyle, s.vertexStyle, s.edgeStyle, s.graph, container);
		}
	};

	if (!this.isGraphStyleGrid())
	{
		return div;
	}

	// Named tiles without pages instead of the grid (Simple)
	if (this.isNamedGraphStyles())
	{
		this.addNamedGraphStyles(div);

		return div;
	}

	// Entries
	var entries = document.createElement('div');
	entries.style.whiteSpace = 'normal';
	div.appendChild(entries);
	
	// Cached entries
	if (this.format.cachedStyleEntries == null)
	{
		this.format.cachedStyleEntries = [];
	}

	function addKeys(style, result)
	{
		for (var key in style)
		{
			result.push(key);
		}

		return result;
	};

	var addEntry = mxUtils.bind(this, function(commonStyle, vertexStyle, edgeStyle, graphStyle, index, entry)
	{
		var panel = this.format.cachedStyleEntries[index];
		
		if (panel == null)
		{
			panel = document.createElement('div');
			panel.className = 'geGraphStylePreview';
	
			if (!ignoreGraphStyle && graphStyle != null && graphStyle.background != null)
			{
				panel.style.backgroundColor = graphStyle.background;
			}
			
			createPreview(commonStyle, vertexStyle, edgeStyle, graphStyle, panel);

			// A theme of getGraphStyleGridTheme is applied in one edit with
			// the current styles of new cells (applyNamedGraphStyle)
			var applyEntry = mxUtils.bind(this, function()
			{
				var theme = this.getGraphStyleGridTheme(index, entry);

				if (theme != null)
				{
					this.applyNamedGraphStyle(theme);
				}
				else
				{
					applyGraphStyle(commonStyle, vertexStyle, edgeStyle, graphStyle);
				}
			});

			mxEvent.addGestureListeners(panel, mxUtils.bind(this, function(evt)
			{
				panel.style.opacity = 0.6;
			}), null, mxUtils.bind(this, function(evt)
			{
				panel.style.opacity = '';
				applyEntry();
			}));
			
			Editor.initKeyboardButton(panel, applyEntry);
			panel.setAttribute('aria-label', mxResources.get('style') + ' ' + (index + 1));

			if (!mxClient.IS_TOUCH)
			{
				mxEvent.addListener(panel, 'mouseenter', mxUtils.bind(this, function(evt)
				{
					var theme = this.getGraphStyleGridTheme(index, entry);

					if (theme != null)
					{
						this.previewNamedGraphStyle(theme);
					}
					else
					{
						previewGraphStyle(commonStyle, vertexStyle, edgeStyle, graphStyle);
					}
				}));
				
				mxEvent.addListener(panel, 'mouseleave', mxUtils.bind(this, function(evt)
				{
					graph.refresh();
				}));
			}
			
			this.format.cachedStyleEntries[index] = panel;
		}
		
		entries.appendChild(panel);
	});
		
	// Maximum palettes to switch the switcher
	var maxEntries = 10;
	var pageCount = Math.ceil(Editor.styles.length / maxEntries);
	this.format.currentStylePage = (this.format.currentStylePage != null) ? this.format.currentStylePage : 0;
	var dots = [];
	
	var addEntries = mxUtils.bind(this, function()
	{
		if (dots.length > 0)
		{
			dots[this.format.currentStylePage].style.background = '#84d7ff';
		}
		
		for (var i = this.format.currentStylePage * maxEntries;
			i < Math.min((this.format.currentStylePage + 1) * maxEntries,
			Editor.styles.length); i++)
		{
			// An entry of the configuration that is null is empty (Default)
			var s = Editor.styles[i] || {};
			addEntry(s.commonStyle, s.vertexStyle, s.edgeStyle, s.graph, i, s);
		}
	});
	
	var selectPage = mxUtils.bind(this, function(index)
	{
		if (index >= 0 && index < pageCount)
		{
			dots[this.format.currentStylePage].style.background = 'transparent';
			entries.innerText = '';
			this.format.currentStylePage = index;
			addEntries();
		}
	});
	
	if (pageCount > 1)
	{
		// Selector
		var switcher = document.createElement('div');
		switcher.className = 'geSwitcher';
		switcher.style.width = '200px';
		
		for (var i = 0; i < pageCount; i++)
		{
			var dot = document.createElement('div');
			dot.className = 'geSwitcherDot';
			
			(mxUtils.bind(this, function(index, elt)
			{
				mxEvent.addListener(dot, 'click', mxUtils.bind(this, function()
				{
					selectPage(index);
				}));
			}))(i, dot);
			
			ui.initKeyboardButton(dot);
			dot.setAttribute('aria-label', String(i + 1));
			switcher.appendChild(dot);
			dots.push(dot);
		}
		
		div.appendChild(switcher);
		addEntries();
		
		if (pageCount < 15 && dots.length > 0)
		{
			var left = document.createElement('div');
			left.className = 'geButton';
			left.style.backgroundImage = 'url(' + Editor.chevronLeftImage + ')';
			
			var right = left.cloneNode(false);
			right.style.backgroundImage = 'url(' + Editor.chevronRightImage + ')';

			switcher.insertBefore(left, dots[0]);
			switcher.appendChild(right);
			
			mxEvent.addListener(left, 'click', mxUtils.bind(this, function()
			{
				selectPage(mxUtils.mod(this.format.currentStylePage - 1, pageCount));
			}));
			
			mxEvent.addListener(right, 'click', mxUtils.bind(this, function()
			{
				selectPage(mxUtils.mod(this.format.currentStylePage + 1, pageCount));
			}));

			ui.initKeyboardButton(left);
			left.setAttribute('aria-label', mxResources.get('left'));
			ui.initKeyboardButton(right);
			right.setAttribute('aria-label', mxResources.get('right'));
		}
	}
	else
	{
		addEntries();
	}

	return div;
};

/**
 * Returns the theme ({index, entry, textDefault}, as getNamedGraphStyles
 * returns them) that a click on the preview of the given entry of the grid
 * applies with applyNamedGraphStyle, in one edit with the current styles of
 * new cells, and that the pointer on the preview shows on the diagram with
 * previewNamedGraphStyle; null if the grid applies the entry with the current
 * styles outside the edit and shows it as before (index is the entry of
 * Editor.styles, entry the entry itself). This implementation returns null,
 * the application returns a theme in Simple (see diagramly/Editor.js).
 */
DiagramStylePanel.prototype.getGraphStyleGridTheme = function(index, entry)
{
	return null;
};

/**
 * Returns true if the themes of Editor.styles are shown as named tiles in a
 * grid of two columns without pages (addNamedGraphStyles) instead of the
 * grid of previews with pages: the feature namedThemes of
 * Editor.featureDefaults, off by default in Classic and Simple (the URL or
 * the configuration turns it on). Fusion has its own tiles in the Diagram
 * tab, where isGraphStyleGrid is false.
 */
DiagramStylePanel.prototype.isNamedGraphStyles = function()
{
	return Editor.isFeatureEnabled('namedThemes');
};

/**
 * Returns the themes of the named tiles as {name, index, entry,
 * textDefault}: index is the entry of Editor.styles, the optional entry
 * replaces it and textDefault gives free text the default font color. This
 * implementation returns one Default and the other entries of Editor.styles
 * as Theme n, where n counts the entries but Default (the application adds
 * the names, see diagramly/Editor.js).
 */
DiagramStylePanel.prototype.getNamedGraphStyles = function()
{
	var result = [];
	var hasDefault = false;
	var n = 1;

	for (var i = 0; Editor.styles != null && i < Editor.styles.length; i++)
	{
		var s = Editor.styles[i] || {};
		var empty = s.commonStyle == null && s.vertexStyle == null && s.edgeStyle == null;

		// The grid starts its second page with Default again
		if (!empty || !hasDefault)
		{
			hasDefault = hasDefault || empty;
			result.push({name: (empty) ? mxResources.get('default') :
				mxResources.get('theme') + ' ' + (n++), index: i});
		}
	}

	return result;
};

/**
 * Adds the themes of getNamedGraphStyles as named tiles in a grid of two
 * columns that scrolls with the panel. A click applies a theme in one edit
 * (applyNamedGraphStyle), resting the pointer on a tile shows it on the
 * diagram (previewNamedGraphStyle, Format.HoverPreview), which ends when the
 * panel is taken out, as a tile removed under the pointer gets no
 * mouseleave. The pictures are drawn when first in view and kept for the
 * next refresh of the panel (addNamedGraphStylePreview).
 */
DiagramStylePanel.prototype.addNamedGraphStyles = function(div)
{
	var themes = this.getNamedGraphStyles();
	var preview = new Format.HoverPreview(this.editorUi);
	var grid = document.createElement('div');
	grid.className = 'geGraphStyleGrid';
	grid.setAttribute('role', 'group');
	grid.setAttribute('aria-label', mxResources.get('style'));
	div.appendChild(grid);

	for (var i = 0; i < themes.length; i++)
	{
		grid.appendChild(this.createNamedGraphStyleTile(themes[i], preview));
	}

	this.listeners.push({destroy: mxUtils.bind(this, function()
	{
		preview.destroy();

		if (this.namedStyleObserver != null)
		{
			this.namedStyleObserver.disconnect();
			this.namedStyleObserver = null;
		}
	})});
};

/**
 * Returns the tile of the given theme of getNamedGraphStyles: its picture
 * and its name in a button. The given Format.HoverPreview shows the theme
 * on the diagram while the pointer rests on the tile (not on touch devices).
 */
DiagramStylePanel.prototype.createNamedGraphStyleTile = function(theme, preview)
{
	var graph = this.editorUi.editor.graph;
	var tile = document.createElement('button');
	tile.setAttribute('type', 'button');
	tile.className = 'geGraphStyleTile';

	var thumb = document.createElement('span');
	thumb.className = 'geGraphStyleThumb';
	thumb.setAttribute('aria-hidden', 'true');
	tile.appendChild(thumb);
	this.addNamedGraphStylePreview(theme, thumb);

	// Names of the configuration are text
	var name = document.createElement('span');
	name.className = 'geGraphStyleName';
	mxUtils.write(name, theme.name);
	tile.appendChild(name);

	mxEvent.addListener(tile, 'click', mxUtils.bind(this, function()
	{
		if (graph.isEnabled())
		{
			this.applyNamedGraphStyle(theme);

			// A click that changes nothing fires no change of the model, which
			// ends the preview of another tile (Enter on a tile with the focus)
			preview.end();
		}
	}));

	if (!mxClient.IS_TOUCH)
	{
		mxEvent.addListener(tile, 'mouseenter', mxUtils.bind(this, function()
		{
			if (graph.isEnabled())
			{
				preview.enter('index ' + theme.index, mxUtils.bind(this, function()
				{
					this.previewNamedGraphStyle(theme);
				}));
			}
		}));

		mxEvent.addListener(tile, 'mouseleave', function()
		{
			preview.leave();
		});
	}

	return tile;
};

/**
 * Adds the picture of the given theme to the given thumb of its tile when
 * the thumb is first in view (the Style tab may be hidden and the grid
 * scrolls): the pictures are graphs, so they are drawn on demand and kept in
 * the Format panel by the entry and the default styles.
 */
DiagramStylePanel.prototype.addNamedGraphStylePreview = function(theme, thumb)
{
	var graph = this.editorUi.editor.graph;
	var format = this.format;
	var key = theme.index + ' ' + JSON.stringify((theme.entry != null) ? theme.entry :
		Editor.styles[theme.index]) + ' ' + JSON.stringify([graph.stylesheet.getDefaultVertexStyle(),
		graph.stylesheet.getDefaultEdgeStyle()]);

	if (format.namedStylePreviews == null)
	{
		format.namedStylePreviews = Object.create(null);
	}

	var add = mxUtils.bind(this, function()
	{
		var picture = format.namedStylePreviews[key];

		if (picture == null)
		{
			picture = document.createElement('span');
			picture.className = 'geGraphStylePicture';
			this.createGraphStylePreview(theme.index, picture, theme.entry);
			format.namedStylePreviews[key] = picture;
		}

		thumb.appendChild(picture);
	});

	if (format.namedStylePreviews[key] != null || typeof window.IntersectionObserver !== 'function')
	{
		add();
	}
	else
	{
		// One observer for the tiles of this panel
		if (this.namedStyleObserver == null)
		{
			var pending = new Map();

			this.namedStyleObserver = new IntersectionObserver(function(entries, observer)
			{
				for (var i = 0; i < entries.length; i++)
				{
					var fn = pending.get(entries[i].target);

					if (entries[i].isIntersecting && fn != null)
					{
						pending['delete'](entries[i].target);
						observer.unobserve(entries[i].target);
						fn();
					}
				}
			});
			this.namedStyleObserver.pending = pending;
		}

		this.namedStyleObserver.pending.set(thumb, add);
		this.namedStyleObserver.observe(thumb);
	}
};

/**
 * Applies the given theme of getNamedGraphStyles in one edit
 * (applyGraphStyle). With textDefault free text gets the default font color,
 * also new free text while the current vertex style is the one of the theme
 * (graph.textDefaultVertexStyle, see EditorUi.pasteNewCellStyles). The
 * current styles of new cells are in the edit (Format.CurrentStyleChange),
 * so undo and redo also give new cells the theme they had. A click that
 * changes no cell and not the current styles leaves an empty edit, which is
 * no undo step (Format.removeUnchangedStyles), and one that changes only
 * the current styles (an empty page) is an undo step that does not modify
 * the file, as in Fusion.
 */
DiagramStylePanel.prototype.applyNamedGraphStyle = function(theme)
{
	var graph = this.editorUi.editor.graph;
	var model = graph.getModel();
	var before = Format.getCurrentStyles(graph);

	model.beginUpdate();
	try
	{
		this.applyGraphStyle(theme.index, theme.entry);

		if (theme.textDefault)
		{
			var cells = graph.getVerticesAndEdges();

			for (var i = 0; i < cells.length; i++)
			{
				if (graph.isFreeTextCell(cells[i]) && graph.getCellStyle(cells[i])
					[mxConstants.STYLE_FONTCOLOR] != mxConstants.NONE)
				{
					model.setStyle(cells[i], mxUtils.setStyle(model.getStyle(cells[i]),
						mxConstants.STYLE_FONTCOLOR, 'default'));
				}
			}
		}

		// Kept by identity: a new current style ends it, and so does another
		// font color in it (updateDefaultStyle changes it in place, see
		// Graph.copyCellStyles) or a font color picked since, also the one of
		// the theme (the listener of styleChanged in EditorUi). The current
		// styles that applyGraphStyle set go into the edit.
		graph.textDefaultVertexStyle = (theme.textDefault) ? graph.currentVertexStyle : null;
		graph.textDefaultFontColor = (theme.textDefault && graph.currentVertexStyle != null) ?
			graph.currentVertexStyle[mxConstants.STYLE_FONTCOLOR] : null;
		var current = Format.getCurrentStyles(graph);
		Format.setCurrentStyles(graph, before);
		Format.removeUnchangedStyles(model);

		if (!Format.isSameCurrentStyles(before, current))
		{
			model.execute(new Format.CurrentStyleChange(graph, current));
		}

		// An edit of its own with only the current styles does not modify the file
		var edit = model.currentEdit;
		var only = model.updateLevel == 1 && edit != null && edit.changes.length > 0;

		for (var i = 0; only && i < edit.changes.length; i++)
		{
			only = edit.changes[i] instanceof Format.CurrentStyleChange;
		}

		if (only)
		{
			edit.ignoreEdit = true;
		}
	}
	finally
	{
		model.endUpdate();
	}
};

/**
 * Returns the current styles of new cells of the given graph:
 * currentVertexStyle, currentEdgeStyle, textDefaultVertexStyle and
 * textDefaultFontColor (see DiagramStylePanel.applyNamedGraphStyle).
 */
Format.getCurrentStyles = function(graph)
{
	return {vertex: graph.currentVertexStyle, edge: graph.currentEdgeStyle,
		text: graph.textDefaultVertexStyle, textFontColor: graph.textDefaultFontColor};
};

/**
 * Sets the current styles of Format.getCurrentStyles.
 */
Format.setCurrentStyles = function(graph, current)
{
	graph.currentVertexStyle = current.vertex;
	graph.currentEdgeStyle = current.edge;
	graph.textDefaultVertexStyle = current.text;
	graph.textDefaultFontColor = current.textFontColor;
};

/**
 * Returns true if new free text of the given current styles
 * (Format.getCurrentStyles) gets the default font color: the vertex style is
 * still the one of a named theme with textDefault and has its font color (see
 * EditorUi.pasteTextDefaultFontColor).
 */
Format.isTextDefault = function(current)
{
	return current.vertex != null && current.text === current.vertex &&
		current.vertex[mxConstants.STYLE_FONTCOLOR] != null &&
		current.vertex[mxConstants.STYLE_FONTCOLOR] == current.textFontColor;
};

/**
 * Returns true if the given current styles (Format.getCurrentStyles) give
 * new cells the same: the same values, the marker of text in both or in
 * neither and new text the default font color in both or in neither
 * (Format.isTextDefault). The marker counts even if the font color changed
 * since, so a theme without it replaces the marker, which the font color of
 * the theme written in place again would make active.
 */
Format.isSameCurrentStyles = function(a, b)
{
	var marked = function(current)
	{
		return current.text != null && current.text === current.vertex;
	};

	return mxUtils.equalEntries(a.vertex, b.vertex) && mxUtils.equalEntries(a.edge, b.edge) &&
		marked(a) == marked(b) && Format.isTextDefault(a) == Format.isTextDefault(b);
};

/**
 * Undoable change of the current styles of new cells of the given graph
 * (Format.getCurrentStyles), in the edit of a named theme
 * (DiagramStylePanel.applyNamedGraphStyle): undo and redo give new cells the
 * theme they had, unless the current styles were set since the last execute
 * (Set as Default Style): those stay, and the next execute sets the current
 * styles of the change again. Fusion has its own (StyleThemeChange in
 * SimpleCalm.js).
 */
Format.CurrentStyleChange = function(graph, current)
{
	this.graph = graph;
	this.current = current;
	this.applied = null;
};

/**
 * Swaps the current styles of the change with those of the graph.
 */
Format.CurrentStyleChange.prototype.execute = function()
{
	var graph = this.graph;

	if (this.applied == null || (graph.currentVertexStyle === this.applied.vertex &&
		graph.currentEdgeStyle === this.applied.edge))
	{
		var tmp = Format.getCurrentStyles(graph);
		Format.setCurrentStyles(graph, this.current);
		this.applied = this.current;
		this.current = tmp;
	}
	else
	{
		this.current = this.applied;
		this.applied = null;
	}
};

/**
 * Shows the given theme of getNamedGraphStyles on the diagram as
 * applyNamedGraphStyle gives it (with textDefault free text in the default
 * font color) until the next refresh of the graph. The model is unchanged.
 */
DiagramStylePanel.prototype.previewNamedGraphStyle = function(theme)
{
	var graph = this.editorUi.editor.graph;
	var own = Object.prototype.hasOwnProperty.call(graph, 'postProcessCellStyle');
	var prev = graph.postProcessCellStyle;

	// The styles of previewGraphStyle are resolved after the keys of the
	// entry, so free text gets the default font color there
	if (theme.textDefault)
	{
		graph.postProcessCellStyle = function(cell, style)
		{
			if (style != null && style[mxConstants.STYLE_FONTCOLOR] != mxConstants.NONE &&
				graph.isFreeTextCell(cell))
			{
				style[mxConstants.STYLE_FONTCOLOR] = 'default';
			}

			return prev.apply(this, arguments);
		};
	}

	try
	{
		this.previewGraphStyle(theme.index, theme.entry);
	}
	finally
	{
		if (own)
		{
			graph.postProcessCellStyle = prev;
		}
		else
		{
			delete graph.postProcessCellStyle;
		}
	}
};

/**
 * Removes the style changes of the current edit of an update of its own (not
 * inside another) from the cells that end with the style they had before
 * the edit (textDefault writes the font color of a theme and then default
 * on text that has it already), so a click that changes nothing leaves an
 * empty edit. The changes are executed, so only those that give a cell its
 * style back may go. Fusion has its own in SimpleCalm.js.
 */
Format.removeUnchangedStyles = function(model)
{
	var edit = model.currentEdit;

	if (model.updateLevel == 1 && edit != null && edit.changes.length > 0)
	{
		var first = new Map();

		for (var i = 0; i < edit.changes.length; i++)
		{
			var change = edit.changes[i];

			// The style of the cell before the edit (execute swaps them)
			if (change instanceof mxStyleChange && !first.has(change.cell))
			{
				first.set(change.cell, change.previous);
			}
		}

		edit.changes = edit.changes.filter(function(change)
		{
			return !(change instanceof mxStyleChange) ||
				model.getStyle(change.cell) != first.get(change.cell);
		});
	}
};

/**
 * Time in ms that the pointer rests on an option before the diagram shows
 * its preview, and after it left the options before the diagram is shown
 * again (Format.HoverPreview).
 */
Format.hoverPreviewDelay = 100;

/**
 * Duration in ms of the crossfade of Format.HoverPreview.
 */
Format.hoverPreviewDuration = 150;

/**
 * Diagrams whose SVG has more elements change without the crossfade, as
 * their copy would take longer than the reaction may.
 */
Format.hoverPreviewMaxElements = 5000;

/**
 * Shows the previews on the diagram of the options under the pointer (the
 * named themes of the Style tab, see DiagramStylePanel.addNamedGraphStyles)
 * after the pointer rested on an option for Format.hoverPreviewDelay, and
 * the diagram again the same time after it left the options, so passing
 * over options does not flicker and the next option shows its preview
 * without the diagram in between; both with a crossfade (isAnimated). A
 * change of the model or the selection, a change of the width of the panel
 * and destroy end a preview at once. Fusion has its own with its motion
 * tokens (SimpleUi.HoverPreview).
 */
Format.HoverPreview = function(ui)
{
	this.ui = ui;
	this.graph = ui.editor.graph;
	this.key = null;
	this.thread = null;
	this.copies = [];
	this.fades = [];

	this.endHandler = mxUtils.bind(this, function()
	{
		this.end();
	});

	this.graph.getModel().addListener(mxEvent.CHANGE, this.endHandler);
	this.graph.getSelectionModel().addListener(mxEvent.CHANGE, this.endHandler);
	ui.addListener('formatWidthChanged', this.endHandler);
};

/**
 * Shows the preview of the option with the given key after the rest (fn
 * shows it on the diagram until the next refresh of the graph).
 */
Format.HoverPreview.prototype.enter = function(key, fn)
{
	window.clearTimeout(this.thread);
	this.thread = null;

	if (key != this.key)
	{
		this.thread = window.setTimeout(mxUtils.bind(this, function()
		{
			this.thread = null;
			this.key = key;
			this.crossfade(fn);
		}), Format.hoverPreviewDelay);
	}
};

/**
 * Shows the diagram again after the rest unless the pointer enters an
 * option.
 */
Format.HoverPreview.prototype.leave = function()
{
	window.clearTimeout(this.thread);
	this.thread = null;

	if (this.key != null)
	{
		this.thread = window.setTimeout(mxUtils.bind(this, function()
		{
			this.thread = null;
			this.key = null;
			this.crossfade(mxUtils.bind(this, this.restore));
		}), Format.hoverPreviewDelay);
	}
};

/**
 * Ends the preview at once, also the copies of a crossfade that are still
 * fading out (removeCopies).
 */
Format.HoverPreview.prototype.end = function()
{
	window.clearTimeout(this.thread);
	this.thread = null;
	this.removeCopies();

	if (this.key != null)
	{
		this.key = null;
		this.restore();
	}
};

/**
 * Removes the copies of the diagram that crossfade fades out and shows the
 * diagram at once where it still fades in under a copy (fadeIn).
 */
Format.HoverPreview.prototype.removeCopies = function()
{
	var copies = this.copies;
	var fades = this.fades;
	this.copies = [];
	this.fades = [];

	for (var i = 0; i < fades.length; i++)
	{
		fades[i].cancel();
	}

	for (var i = 0; i < copies.length; i++)
	{
		if (copies[i].parentNode != null)
		{
			copies[i].parentNode.removeChild(copies[i]);
		}
	}
};

/**
 * Shows the diagram as it is.
 */
Format.HoverPreview.prototype.restore = function()
{
	this.graph.refresh();
};

/**
 * Ends the preview and removes the listeners.
 */
Format.HoverPreview.prototype.destroy = function()
{
	this.end();

	if (this.endHandler != null)
	{
		this.graph.getModel().removeListener(this.endHandler);
		this.graph.getSelectionModel().removeListener(this.endHandler);
		this.ui.removeListener(this.endHandler);
		this.endHandler = null;
	}
};

/**
 * Returns true if the previews change with a crossfade: animations are
 * allowed and the user does not prefer reduced motion.
 */
Format.HoverPreview.prototype.isAnimated = function()
{
	return this.ui.allowAnimation && !(typeof window.matchMedia === 'function' &&
		window.matchMedia('(prefers-reduced-motion: reduce)').matches);
};

/**
 * Runs fn, which changes the diagram, and fades out a copy of the diagram
 * of before over it if isAnimated and the diagram is small enough. The copy
 * goes over what fn added to the container and covers the canvas, so the
 * diagram after the change stays opaque under it: a true crossfade, where
 * what fn does not change keeps its color and the diagrams before and after
 * are never both seen. An SVG without an opaque background (the page view
 * paints the page under the SVG, or a transparent page) is copied with what
 * is seen under it (createCanvasCopy). Without an opaque ground under the
 * diagram the diagram after the change fades in under the copy instead
 * (fadeIn with what fn added), as in the crossfades of Fusion.
 */
Format.HoverPreview.prototype.crossfade = function(fn)
{
	var graph = this.graph;
	var svg = (graph.view.canvas != null) ? graph.view.canvas.ownerSVGElement : null;
	var c = graph.container;
	var copy = null;
	var cover = false;
	var children = null;

	if (svg != null && svg.parentNode == c && typeof svg.animate === 'function' &&
		this.isAnimated() && svg.getElementsByTagName('*').length <= Format.hoverPreviewMaxElements)
	{
		var cr = c.getBoundingClientRect();
		var sr = svg.getBoundingClientRect();
		children = Array.prototype.slice.call(c.children);
		copy = svg.cloneNode(true);
		copy.removeAttribute('id');
		copy.style.position = 'absolute';
		copy.style.left = (sr.left - cr.left - c.clientLeft + c.scrollLeft) + 'px';
		copy.style.top = (sr.top - cr.top - c.clientTop + c.scrollTop) + 'px';
		copy.style.width = sr.width + 'px';
		copy.style.height = sr.height + 'px';
		cover = this.isOpaqueCanvas();

		if (!cover)
		{
			var ground = this.getGroundColor();

			if (ground != null)
			{
				copy = this.createCanvasCopy(copy, ground);
				cover = true;
			}
		}

		copy.setAttribute('aria-hidden', 'true');
		copy.style.pointerEvents = 'none';
	}

	try
	{
		fn();
	}
	finally
	{
		if (copy != null)
		{
			var added = Array.prototype.filter.call(c.children, function(elt)
			{
				return mxUtils.indexOf(children, elt) < 0;
			});

			// The copy goes over what fn added and is removed when it has faded
			// out or at once by end
			c.appendChild(copy);
			this.copies.push(copy);

			var remove = mxUtils.bind(this, function()
			{
				var index = mxUtils.indexOf(this.copies, copy);

				if (index >= 0)
				{
					this.copies.splice(index, 1);
				}

				if (copy.parentNode != null)
				{
					copy.parentNode.removeChild(copy);
				}
			});

			var anim = copy.animate([{opacity: 1}, {opacity: 0}],
				{duration: Format.hoverPreviewDuration, easing: 'ease-out', fill: 'forwards'});
			anim.onfinish = remove;
			anim.oncancel = remove;
			window.setTimeout(remove, Format.hoverPreviewDuration + 250);

			if (!cover)
			{
				this.fadeIn(added);
			}
		}
	}
};

/**
 * Returns true if the SVG of the diagram has an opaque background, so a copy
 * of it covers the canvas: not in the page view, where the page is an
 * element under the SVG, and not with a transparent page.
 */
Format.HoverPreview.prototype.isOpaqueCanvas = function()
{
	var graph = this.graph;
	var svg = (graph.view.canvas != null) ? graph.view.canvas.ownerSVGElement : null;

	// Computed colors with alpha are rgba(...) or color(...), opaque ones rgb(...)
	return svg != null && graph.view.backgroundPageShape == null &&
		/^rgb\(/.test(window.getComputedStyle(svg).backgroundColor);
};

/**
 * Returns the opaque background color that is seen under the page and a
 * transparent SVG of the diagram: the first one of the container of the
 * graph or of its parents. Returns null if there is none or if one of them
 * has a background image or a translucent color on the way (a copy could
 * not show the same, as in an embedded frame without a background).
 */
Format.HoverPreview.prototype.getGroundColor = function()
{
	var elt = this.graph.container;

	while (elt != null && elt.nodeType == mxConstants.NODETYPE_ELEMENT)
	{
		var style = window.getComputedStyle(elt);
		var color = style.backgroundColor;

		if (style.backgroundImage != null && style.backgroundImage != 'none')
		{
			return null;
		}
		else if (/^rgb\(/.test(color))
		{
			return color;
		}
		// Transparent is rgba(0, 0, 0, 0), other colors with alpha are rgba(...)
		// or color(...)
		else if (color != null && color != '' && !/^rgba\(.*,\s*0\)$/.test(color) &&
			color != 'transparent')
		{
			return null;
		}

		elt = elt.parentNode;
	}

	return null;
};

/**
 * Returns a copy of the canvas as it is seen for the given copy of the SVG
 * of the diagram: the visible part of the container with the given opaque
 * ground color (getGroundColor), a copy of the page in the page view and
 * the given copy, each where its original is. As the copy is opaque, the
 * diagram after the change stays opaque under it while it fades out.
 */
Format.HoverPreview.prototype.createCanvasCopy = function(svgCopy, ground)
{
	var graph = this.graph;
	var c = graph.container;
	var cr = c.getBoundingClientRect();
	var dx = cr.left + c.clientLeft;
	var dy = cr.top + c.clientTop;
	var copy = document.createElement('div');
	copy.style.position = 'absolute';
	copy.style.left = c.scrollLeft + 'px';
	copy.style.top = c.scrollTop + 'px';
	copy.style.width = c.clientWidth + 'px';
	copy.style.height = c.clientHeight + 'px';
	copy.style.overflow = 'hidden';
	copy.style.backgroundColor = ground;

	var page = (graph.view.backgroundPageShape != null) ?
		graph.view.backgroundPageShape.node : null;

	if (page != null && page.parentNode == c)
	{
		var pr = page.getBoundingClientRect();
		var pageCopy = page.cloneNode(true);
		pageCopy.removeAttribute('id');
		pageCopy.style.position = 'absolute';
		pageCopy.style.margin = '0px';
		pageCopy.style.left = (pr.left - dx) + 'px';
		pageCopy.style.top = (pr.top - dy) + 'px';
		copy.appendChild(pageCopy);
	}

	// Moves the copy of the SVG from the content of the container to the
	// visible part of it that the copy of the canvas covers
	svgCopy.style.left = (parseFloat(svgCopy.style.left) - c.scrollLeft) + 'px';
	svgCopy.style.top = (parseFloat(svgCopy.style.top) - c.scrollTop) + 'px';
	copy.appendChild(svgCopy);

	return copy;
};

/**
 * Fades the diagram in (its shapes, connectors and handles, not the page,
 * the grid and the background image under them) and the given elements
 * over Format.hoverPreviewDuration: the other half of a crossfade from a
 * copy that does not cover the canvas (without an opaque ground, see
 * getGroundColor). removeCopies ends these fades.
 */
Format.HoverPreview.prototype.fadeIn = function(elts)
{
	var view = this.graph.view;
	var nodes = [view.getDrawPane(), view.getOverlayPane(), view.getDecoratorPane()].concat(elts || []);

	var track = mxUtils.bind(this, function(anim)
	{
		var remove = mxUtils.bind(this, function()
		{
			var index = mxUtils.indexOf(this.fades, anim);

			if (index >= 0)
			{
				this.fades.splice(index, 1);
			}
		});

		anim.onfinish = remove;
		anim.oncancel = remove;
		this.fades.push(anim);
	});

	for (var i = 0; i < nodes.length; i++)
	{
		if (nodes[i] != null && typeof nodes[i].animate === 'function')
		{
			track(nodes[i].animate([{opacity: 0}, {opacity: 1}],
				{duration: Format.hoverPreviewDuration, easing: 'ease-out'}));
		}
	}
};

/**
 * Adds the label menu items to the given menu and parent.
 */
DiagramFormatPanel = function(format, editorUi, container)
{
	BaseFormatPanel.call(this, format, editorUi, container);
	this.init();
};

mxUtils.extend(DiagramFormatPanel, BaseFormatPanel);

/**
 * Switch to disable page view.
 */
DiagramFormatPanel.showPageView = true;

/**
 * Specifies if the background image option should be shown. Default is true.
 */
DiagramFormatPanel.prototype.showBackgroundImageOption = true;

/**
 * Adds the label menu items to the given menu and parent.
 */
DiagramFormatPanel.prototype.init = function()
{
	var ui = this.editorUi;
	var editor = ui.editor;
	var graph = editor.graph;

	var viewSec = this.createCollapsibleSection(mxResources.get('view'), false);
	viewSec.contentDiv.appendChild(this.addView(this.createPanel()));
	this.container.appendChild(viewSec.wrapper);

	if (graph.isEnabled())
	{
		var optSec = this.createCollapsibleSection(mxResources.get('options'), false);
		optSec.contentDiv.appendChild(this.addOptions(this.createPanel()));
		this.container.appendChild(optSec.wrapper);

		var paperSec = this.createCollapsibleSection(mxResources.get('paperSize'), true);
		paperSec.contentDiv.appendChild(this.addPaperSize(this.createPanel()));
		this.container.appendChild(paperSec.wrapper);

		this.container.appendChild(this.addStyleOps(this.createPanel()));
	}
};

/**
 * Adds the label menu items to the given menu and parent.
 */
DiagramFormatPanel.prototype.addView = function(div)
{
	var ui = this.editorUi;
	var editor = ui.editor;
	var graph = editor.graph;

	// Grid
	this.addGridOption(div);
	
	// Page View
	if (DiagramFormatPanel.showPageView)
	{
		div.appendChild(this.createOption(mxResources.get('pageView'), function()
		{
			return graph.pageVisible;
		}, function(checked)
		{
			ui.actions.get('pageView').funct();
		},
		{
			install: function(apply)
			{
				this.listener = function()
				{
					apply(graph.pageVisible);
				};
				
				ui.addListener('pageViewChanged', this.listener);
			},
			destroy: function()
			{
				ui.removeListener(this.listener);
			}
		}));
	}
	
	if (graph.isEnabled())
	{
		if (this.showBackgroundImageOption)
		{
			var hasBackground = function()
			{
				return graph.backgroundImage != null || (graph.background != null &&
					graph.background != mxConstants.NONE);
			};

			var bg = this.createOption(mxResources.get('background'), hasBackground,
				function(checked)
			{
				if (checked)
				{
					var change = new ChangePageSetup(ui, graph.defaultPageBackgroundColor);
					change.ignoreImage = true;

					graph.model.execute(change);
				}
				else
				{
					// Also removes the gradient of the background color
					var change = new ChangePageSetup(ui, null, null);
					change.gradient = {color: null, direction: null};

					graph.model.execute(change);
				}
			},
			{
				install: function(apply)
				{
					this.listener = function()
					{
						apply(hasBackground());
					};

					ui.addListener('backgroundColorChanged', this.listener);
					ui.addListener('backgroundImageChanged', this.listener);
				},
				destroy: function()
				{
					ui.removeListener(this.listener);
				}
			});

			var label = bg.getElementsByTagName('span')[0];

			if (label != null)
			{
				label.style.maxWidth = '80px';
			}

			var btn = mxUtils.button(mxResources.get('change') + '...', function(evt)
			{
				ui.showBackgroundImageDialog(null,
					ui.editor.graph.backgroundImage,
					ui.editor.graph.background, true);
				mxEvent.consume(evt);
			})

			btn.style.position = 'absolute';
			btn.style.height = '22px';
			btn.style.left = '102px';
			btn.style.width = '110px';
			btn.style.maxWidth = btn.style.width;

			bg.appendChild(btn);
			div.appendChild(bg);
		}
	}
	
	return div;
};

/**
 * Adds the label menu items to the given menu and parent.
 */
DiagramFormatPanel.prototype.addOptions = function(div)
{
	var ui = this.editorUi;
	var editor = ui.editor;
	var graph = editor.graph;
	
	if (graph.isEnabled())
	{
		// Connection arrows
		div.appendChild(this.createOption(mxResources.get('connectionArrows'), function()
		{
			return graph.connectionArrowsEnabled;
		}, function(checked)
		{
			ui.actions.get('connectionArrows').funct();
		},
		{
			install: function(apply)
			{
				this.listener = function()
				{
					apply(graph.connectionArrowsEnabled);
				};
				
				ui.addListener('connectionArrowsChanged', this.listener);
			},
			destroy: function()
			{
				ui.removeListener(this.listener);
			}
		}));
		
		// Connection points
		div.appendChild(this.createOption(mxResources.get('connectionPoints'), function()
		{
			return graph.connectionHandler.isEnabled();
		}, function(checked)
		{
			ui.actions.get('connectionPoints').funct();
		},
		{
			install: function(apply)
			{
				this.listener = function()
				{
					apply(graph.connectionHandler.isEnabled());
				};
				
				ui.addListener('connectionPointsChanged', this.listener);
			},
			destroy: function()
			{
				ui.removeListener(this.listener);
			}
		}));

		// Guides
		div.appendChild(this.createOption(mxResources.get('guides'), function()
		{
			return graph.graphHandler.guidesEnabled;
		}, function(checked)
		{
			ui.actions.get('guides').funct();
		},
		{
			install: function(apply)
			{
				this.listener = function()
				{
					apply(graph.graphHandler.guidesEnabled);
				};
				
				ui.addListener('guidesEnabledChanged', this.listener);
			},
			destroy: function()
			{
				ui.removeListener(this.listener);
			}
		}));
	}

	return div;
};

/**
 * 
 */
DiagramFormatPanel.prototype.addGridOption = function(container)
{
	var fPanel = this;
	var ui = this.editorUi;
	var graph = ui.editor.graph;
	
	var input = document.createElement('input');
	input.style.position = 'absolute';
	input.style.width = '50px';
	input.setAttribute('title', mxResources.get('gridSize'));
	input.value = this.inUnit(graph.getGridSize()) + ' ' + this.getUnit();

	var stepper = this.createStepper(input, update, this.getUnitStep(), null, null, this.isFloatUnit());
	input.style.display = (graph.isGridEnabled()) ? '' : 'none';
	stepper.style.display = input.style.display;

	mxEvent.addListener(input, 'keydown', function(e)
	{
		if (e.keyCode == 13)
		{
			graph.container.focus();
			mxEvent.consume(e);
		}
		else if (e.keyCode == 27)
		{
			input.value = fPanel.inUnit(graph.getGridSize()) + ' ' + fPanel.getUnit();
			graph.container.focus();
			mxEvent.consume(e);
		}
	});
	
	function update(evt)
	{
		var value = parseFloat(input.value);
		value = fPanel.fromUnit(Math.max(fPanel.inUnit(1), (isNaN(value)) ? fPanel.inUnit(10) : value));
		
		if (value != graph.getGridSize())
		{
			mxGraph.prototype.gridSize = value;
			graph.setGridSize(value)
		}

		input.value = fPanel.inUnit(value) + ' ' + fPanel.getUnit();
		mxEvent.consume(evt);
	};

	mxEvent.addListener(input, 'blur', update);
	mxEvent.addListener(input, 'change', update);

	input.style.left = '100px';
	stepper.style.left = '150px';

	// Grid dark mode must take into account adaptive colors state
	var isDarkModeFn = function()
	{
		return graph.getAdaptiveColors() != 'none' &&
			Editor.isDarkMode();
	};

	var defaultGridColor = 'light-dark(' +
		mxGraphView.prototype.defaultGridColor + ',' +
			mxGraphView.prototype.defaultDarkGridColor + ')';

	var panel = this.createColorOption(mxResources.get('grid'), function()
	{
		return (graph.isGridEnabled()) ? graph.view.gridColor : null;
	}, function(color)
	{
		var enabled = graph.isGridEnabled();
		
		if (color == mxConstants.NONE)
		{
			graph.setGridEnabled(false);
		}
		else
		{
			graph.setGridEnabled(true);
			ui.setGridColor(color, isDarkModeFn());
		}
		
		input.style.display = (graph.isGridEnabled()) ? '' : 'none';
		stepper.style.display = input.style.display;
		
		if (enabled != graph.isGridEnabled())
		{
			graph.defaultGridEnabled = graph.isGridEnabled();
			ui.fireEvent(new mxEventObject('gridEnabledChanged'));
		}
	}, graph.view.gridColor,
	{
		install: function(apply)
		{
			this.listener = function()
			{
				apply((graph.isGridEnabled()) ?
					graph.view.gridColor :
					mxConstants.NONE);
			};
			
			ui.addListener('darkModeChanged', this.listener);
			ui.addListener('gridColorChanged', this.listener);
			ui.addListener('gridEnabledChanged', this.listener);
		},
		destroy: function()
		{
			ui.removeListener(this.listener);
		}
	}, null, null, defaultGridColor, true, isDarkModeFn,
		mxResources.get('gridColor'));

	panel.appendChild(input);
	panel.appendChild(stepper);
	container.appendChild(panel);
};

/**
 * Adds the label menu items to the given menu and parent.
 */
DiagramFormatPanel.prototype.addDocumentProperties = function(div)
{
	div.appendChild(this.createTitle(mxResources.get('options')));

	return div;
};

/**
 * Adds the label menu items to the given menu and parent.
 */
DiagramFormatPanel.prototype.addPaperSize = function(div)
{
	var ui = this.editorUi;
	var editor = ui.editor;
	var graph = editor.graph;
	
	var accessor = PageSetupDialog.addPageFormatPanel(div, 'formatpanel', graph.pageFormat, function(pageFormat)
	{
		if (graph.pageFormat == null || graph.pageFormat.width != pageFormat.width ||
			graph.pageFormat.height != pageFormat.height)
		{
			var change = new ChangePageSetup(ui, null, null, pageFormat);
			change.ignoreColor = true;
			change.ignoreImage = true;
			
			graph.model.execute(change);
		}
	});
	
	this.addKeyHandler(accessor.widthInput, function()
	{
		accessor.set(graph.pageFormat);
	});

	this.addKeyHandler(accessor.heightInput, function()
	{
		accessor.set(graph.pageFormat);	
	});
	
	var listener = function()
	{
		accessor.set(graph.pageFormat);
	};
	
	ui.addListener('pageFormatChanged', listener);
	this.listeners.push({destroy: function() { ui.removeListener(listener); }});
	
	graph.getModel().addListener(mxEvent.CHANGE, listener);
	this.listeners.push({destroy: function() { graph.getModel().removeListener(listener); }});
	
	return div;
};

/**
 * Adds the label menu items to the given menu and parent.
 */
DiagramFormatPanel.prototype.addStyleOps = function(div)
{
	this.addActions(div, ['editData']);
	this.addActions(div, ['clearDefaultStyle']);

	return div;
};

/**
 * Adds the label menu items to the given menu and parent.
 */
DiagramFormatPanel.prototype.destroy = function()
{
	BaseFormatPanel.prototype.destroy.apply(this, arguments);
	
	if (this.gridEnabledListener)
	{
		this.editorUi.removeListener(this.gridEnabledListener);
		this.gridEnabledListener = null;
	}
};
