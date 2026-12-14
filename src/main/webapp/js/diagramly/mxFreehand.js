/**
 * Copyright (c) 2020-2025, JGraph Holdings Ltd
 * Copyright (c) 2020-2025, draw.io AG
 */
function mxFreehand(graph)
{
	// Graph must have a container
	var svgElement = (graph.view != null && graph.view.canvas != null) ? graph.view.canvas.ownerSVGElement : null;
	
	if (graph.container == null || svgElement == null)
	{
		return;
	}
	
	// Stops drawing on escape
	graph.addListener(mxEvent.ESCAPE, mxUtils.bind(this, function()
	{
		this.stopDrawing();
	}));
	
	//Code inspired by https://stackoverflow.com/questions/40324313/svg-smooth-freehand-drawing
	var bufferSize = mxFreehand.prototype.MILD_SMOOTHING;
	var path = null;
	var partPathes = [];
	var strPath;
	var drawPoints = [];
	var lastPart;
	var closedPath = false; 
	var autoClose = true;
	var autoInsert = true;
	var autoScroll = true;
	var openFill = true;
	var buffer = []; // Contains the last positions of the mouse cursor
	var enabled = false;
	var stopClickEnabled = false;
	var selectInserted = false;
	var currentStrokeColor = 'default';
	var perfectFreehandOptions = {
		size: 5,
		thinning: 0.5,
		smoothing: 0.5,
		streamline: 0.5,
	//	easing: (t) => t,
		start: {
		  taper: 0,
	//	  easing: (t) => t,
		  cap: true
		},
		end: {
		  taper: 0,
	//	  easing: (t) => t,
		  cap: true
		}
	};

	var perfectFreehandMode = true;

	// Pen only and pen pressure (jgraph/drawio#5875). With pen only a pen
	// draws and the touches of the palm and the fingers do not: one finger
	// pans, two fingers pinch, a touch that is down when the pen comes down
	// or comes down while it draws is ignored until it is lifted, and the
	// mouse draws as before. With pen pressure the pressure of a pen sets the
	// width of its strokes in brush mode. Both are off by default, so mouse,
	// touch and pen draw as before.
	var penOnly = false;
	var penPressure = false;

	// True if the stroke has the pressure of its pen in its points (p)
	var strokePressure = false;
	var lastPressure = 0.5;

	// True once the stroke has a pressure of its pen: the points before
	// have the placeholder 0.5, which takes the first pressure of the stroke
	var pressureSeen = false;

	// The effect of pen pressure (setPressureEffect)
	var pressureEffect = mxFreehand.defaultPressureEffect;

	// The pointer of the pen that draws with pen only, the touches that are
	// down and the touches that are ignored until they are lifted (ids)
	var penPointer = null;
	var touches = {};
	var ignored = {};

	// True while the pen pans with pen only: a press of the pen that is
	// forced panning (eg. with Space held down, see EditorUi) goes on to the
	// graph, which pans as with the mouse, and on iOS the touches of the pen
	// too, until it is lifted (Codex's review of #2168)
	var penPan = false;

	// The tap and hold of the graph, which is off with pen only
	var tapAndHoldEnabled = null;
	var penListeners = false;

	// True while a stroke is inserted and drawing starts again, which keeps
	// the touches that are down (eg. a resting palm) for the next stroke
	var keepTouches = false;

	// The force of the touch of the Apple Pencil (Touch.force, touchType
	// stylus) while it presses, on iOS, where the pen draws by its pointer
	// events with pen only
	var stylusForce = null;

	// The value of pen only that applies once the stroke ends (setPenOnly)
	var pendingPenOnly = null;

	this.setClosedPath = function(isClosed)//TODO add closed settings
	{
		closedPath = isClosed;
	};
	
	this.setAutoClose = function(isAutoClose)//TODO add auto closed settings
	{
		autoClose = isAutoClose;
	};

	this.setAutoInsert = function(value)
	{
		autoInsert = value;
	};
	
	this.setAutoScroll = function(value)
	{
		autoScroll = value;
	};
		
	this.setOpenFill = function(value)
	{
		openFill = value;
	};
	
	this.setStopClickEnabled = function(enabled)
	{
		stopClickEnabled = enabled;
	};

	this.setSelectInserted = function(value)
	{
		selectInserted = value;
	};

	this.setSmoothing = function(smoothing)
	{
		bufferSize = smoothing;
	};

	this.getSmoothing = function()
	{
		return bufferSize;
	};
	
	this.setPerfectFreehandMode = function(value)
	{
		perfectFreehandMode = value;
	};

	this.isPerfectFreehandMode = function()
	{
		return perfectFreehandMode;
	};

	this.setBrushSize = function(value)
	{
		perfectFreehandOptions.size = value;
	};

	this.getBrushSize = function()
	{
		return perfectFreehandOptions.size;
	};

	/**
	 * Only a pen draws if the given value is true: the palm and the fingers
	 * pan and pinch, the mouse draws as before.
	 */
	this.setPenOnly = function(value)
	{
		// A stroke ends by the input that started it: with pen only the pen
		// draws by its own events, else by those of the graph, so a change
		// while a stroke is drawn (eg. a finger on the switch) applies once
		// it ends
		pendingPenOnly = (path != null) ? value : null;

		if (path == null && penOnly != value)
		{
			penOnly = value;
			updateGestures();
		}
	};

	// Applies a change of pen only that waited for the end of the stroke
	var applyPendingPenOnly = mxUtils.bind(this, function()
	{
		if (pendingPenOnly != null && path == null)
		{
			this.setPenOnly(pendingPenOnly);
		}
	});

	this.isPenOnly = function()
	{
		return penOnly;
	};

	/**
	 * The pressure of a pen sets the width of its strokes in brush mode if
	 * the given value is true.
	 */
	this.setPenPressure = function(value)
	{
		penPressure = value;
	};

	this.isPenPressure = function()
	{
		return penPressure;
	};

	/**
	 * Sets the effect of pen pressure on the width of strokes, from 0.1
	 * (almost no change) to 1 (strong), see mxFreehand.getPressureWidth.
	 * A value that is not a number sets the default.
	 */
	this.setPressureEffect = function(value)
	{
		pressureEffect = mxFreehand.clampPressureEffect(value);
	};

	this.getPressureEffect = function()
	{
		return pressureEffect;
	};

	/**
	 * Returns true if the device has a touch screen, which may have a pen,
	 * or if a pen was used.
	 */
	this.isPenAvailable = function()
	{
		return mxFreehand.penSeen || (window.PointerEvent != null &&
			navigator.maxTouchPoints > 0);
	};

	/**
	 * Returns true if a pinch of two fingers zooms while drawing, which is
	 * the case with pen only between the strokes, as long as no touch is
	 * ignored.
	 */
	this.isPinchEnabled = function()
	{
		return enabled && penOnly && path == null && penPointer == null && !hasKeys(ignored);
	};

	var hasKeys = function(obj)
	{
		for (var key in obj)
		{
			return true;
		}

		return false;
	};

	// Pinch and tap and hold of the graph while drawing
	var updateGestures = function()
	{
		var active = enabled && penOnly;
		graph.panningHandler.setPinchEnabled(!enabled || penOnly);

		if (active && tapAndHoldEnabled == null)
		{
			tapAndHoldEnabled = graph.tapAndHoldEnabled;
			graph.tapAndHoldEnabled = false;
		}
		else if (!active && tapAndHoldEnabled != null)
		{
			graph.tapAndHoldEnabled = tapAndHoldEnabled;
			tapAndHoldEnabled = null;
		}

		setPenListeners(enabled);
	};

	var setEnabled = function(isEnabled)
	{
		enabled = isEnabled;

		if (!isEnabled)
		{
			penPointer = null;
		}

		graph.getRubberband().setEnabled(!isEnabled);
		graph.graphHandler.setSelectEnabled(!isEnabled);
		graph.graphHandler.setMoveEnabled(!isEnabled);
		updateGestures();

		if (isEnabled)
		{
			graph.container.classList.add('geFreehandMode');
		}
		else
		{
			graph.container.classList.remove('geFreehandMode');
		}

		graph.fireEvent(new mxEventObject('freehandStateChanged'));
	};
	
	this.startDrawing = function()
	{
		setEnabled(true);
	}
	
	this.isDrawing = function()
	{
		return enabled;
	};

	this.isActive = function()
	{
		return path != null;
	};

	/**
	 * Returns true during a stroke and while strokes are drawn and not yet
	 * inserted (autoInsert off). Their points are in the coordinates of the
	 * screen, so the view must not change until they are inserted.
	 */
	this.hasStrokes = function()
	{
		return path != null || partPathes.length > 0;
	};
	
	var endPath = mxUtils.bind(this, function(e)
	{
	    if (path)
	    {
			var lastLength = lastPart.length;
		
	    	// Click stops drawing
	    	var doStop = stopClickEnabled && drawPoints.length > 0 &&
	    		lastPart != null && lastPart.length < 2;
			
			if (!doStop)
			{
				drawPoints.push.apply(drawPoints, lastPart);
			}
			
	        lastPart = [];
			drawPoints.push(null);
	        partPathes.push(path);
	        path = null;
			applyPendingPenOnly();
	        
			if (doStop || autoInsert)
			{
				var restart = autoInsert && (!doStop || lastLength >= 2);
				keepTouches = restart;

				try
				{
					this.stopDrawing();

					if (restart)
					{
						this.startDrawing();
					}
				}
				finally
				{
					keepTouches = false;
				}
			}
			
	        mxEvent.consume(e);
	    }
	});

	// Keeps the stroke so far if the system cancels the gesture
	graph.addListener(mxEvent.CANCEL_MOUSE_GESTURE, function(sender, evt)
	{
		endPath(evt.getProperty('event'));
	});

	// Used to retrieve default styles
	var edge = new mxCell();
	edge.edge = true;

	this.getStrokeColor = function(allowDefault)
	{
		var strokeColor = (currentStrokeColor != null) ? currentStrokeColor :
			mxUtils.getValue(graph.currentVertexStyle, mxConstants.STYLE_STROKECOLOR,
			mxUtils.getValue(graph.getCurrentCellStyle(edge),
			mxConstants.STYLE_STROKECOLOR, '#000'))

		if (strokeColor == 'default' && !allowDefault)
		{
			strokeColor = graph.shapeForegroundColor;
		}

		return strokeColor;
	};

	this.setStrokeColor = function(value)
	{
		currentStrokeColor = value;
	};

	this.createStyle = function(stencil)
	{
		var style = ';fillColor=none;';

		if (perfectFreehandMode)
		{
			style = ';lineShape=1;';
		}

		style += 'strokeColor=' + this.getStrokeColor(true) + ';';

		return mxConstants.STYLE_SHAPE + '=' + stencil + style;
	};
	
	this.stopDrawing = function() 
	{
		// Keeps the stroke of the pen so far, as the events of the pen end
		// with drawing (eg. Escape while the pen draws)
		if (path != null && penPointer != null)
		{
			drawPoints.push.apply(drawPoints, lastPart);
			lastPart = [];
			drawPoints.push(null);
			partPathes.push(path);
			path = null;
		}

	    if (partPathes.length > 0)
	    {
			if (perfectFreehandMode)
			{
				var pressure = true;

				for (var i = 0; i < drawPoints.length; i++)
				{
					if (drawPoints[i] != null)
					{
						pressure = pressure && drawPoints[i].p != null;
					}
				}

				var tmpPoints = getStrokePoints(drawPoints, pressure);
				var output = PerfectFreehand.getStroke(tmpPoints, getStrokeOptions(pressure));
				drawPoints = [];
				
				for (var i = 0; i < output.length; i++) 
				{
					drawPoints.push({x: output[i][0], y: output[i][1]});
				}
				
				drawPoints.push(null);
			}

	        var maxX = drawPoints[0].x, minX = drawPoints[0].x, maxY = drawPoints[0].y, minY = drawPoints[0].y;
	        
	        for (var i = 1; i < drawPoints.length; i++) 
	        {
	        	if (drawPoints[i] == null) continue;
	        	
	        	maxX = Math.max(maxX, drawPoints[i].x);
	        	minX = Math.min(minX, drawPoints[i].x);
	        	maxY = Math.max(maxY, drawPoints[i].y);
	        	minY = Math.min(minY, drawPoints[i].y);
	        }
	        
	        var w = maxX - minX, h = maxY - minY;

	        if (w > 0 && h > 0)
	        {
		        var xScale = 100 / w;
		        var yScale = 100 / h;
		        
		        drawPoints.map(function(p) 
		        {
		        	if (p == null) return p;
		        	
		        	p.x = (p.x - minX) * xScale;
		        	p.y = (p.y - minY) * yScale;
		        	return p;
		        });
		        
		        //toFixed(2) to reduce size of output
		        var drawShape = '<shape strokewidth="inherit"><foreground>';
		        
		        var start = 0;
		        
		        for (var i = 0; i < drawPoints.length; i++) 
		        {
		        	var p = drawPoints[i];

		        	if (p == null)
	        		{
		        		var tmpClosedPath = false;
				        var startP =  drawPoints[start], endP = drawPoints[i - 1];
				        
				        if (!closedPath && autoClose)
				        {
					        var xdiff = startP.x - endP.x, ydiff = startP.y - endP.y;
					        var startEndDist = Math.sqrt(xdiff * xdiff + ydiff * ydiff);
					        
					        tmpClosedPath = startEndDist <= graph.tolerance;
				        }
				        
				        if (closedPath || tmpClosedPath) 
			        	{
				        	drawShape += '<line x="'+ startP.x.toFixed(2) + '" y="' + startP.y.toFixed(2) + '"/>';
			        	}
				        
		        		drawShape += '</path>' + ((openFill || closedPath || tmpClosedPath)? '<fillstroke/>' : '<stroke/>');
		        		start = i + 1;
	        		}
		        	else if (i == start)
	        		{
		        		drawShape += '<path><move x="'+ p.x.toFixed(2) + '" y="' + p.y.toFixed(2) + '"/>'
	        		}
		        	else
		        	{
		        		drawShape += '<line x="'+ p.x.toFixed(2) + '" y="' + p.y.toFixed(2) + '"/>';
		        	}
		        }
		        
		        drawShape += '</foreground></shape>';

				if (graph.isEnabled() && !graph.isCellLocked(graph.getDefaultParent()))
				{
	                var style = this.createStyle('stencil(' + Graph.compress(drawShape) + ')');
	                var s = graph.view.scale;
	            	var tr = graph.view.translate;
	            	
	                var cell = new mxCell('', new mxGeometry(minX / s - tr.x, minY / s - tr.y, w / s, h / s), style);
	                cell.vertex = 1;
	                
	                graph.model.beginUpdate();
	                try
					{
	                	cell = graph.addCell(cell);
		                
		                graph.fireEvent(new mxEventObject('cellsInserted', 'cells', [cell]));
		                graph.fireEvent(new mxEventObject('freehandInserted', 'cell', cell));
					}
	                finally
					{
	                	graph.model.endUpdate();
					}
					
					if (selectInserted)
					{
						graph.setSelectionCells([cell]);
					}
				}
	        }

	        for (var i = 0; i < partPathes.length; i++)
	        {
	        	partPathes[i].parentNode.removeChild(partPathes[i]);
	        }
	        
	        path = null;
	        partPathes = [];
	        drawPoints = [];
	    }

		applyPendingPenOnly();
        setEnabled(false);
	};

	// Stops all shape interactions if freehand is enabled
	graph.addListener(mxEvent.FIRE_MOUSE_EVENT, mxUtils.bind(this, function(sender, evt)
	{
		if (enabled)
		{
			evt.getProperty('event').consume();
		}
	}));

	// Prevents pinch-zoom gestures while freehand drawing is active, except
	// between the strokes of pen only
	graph.addListener(mxEvent.GESTURE, mxUtils.bind(this, function(sender, evt)
	{
		if (enabled && (!penOnly || path != null))
		{
			mxEvent.consume(evt.getProperty('event'));
		}
	}));

	// One finger pans with pen only
	var panningHandlerIsForcePanningEvent = graph.panningHandler.isForcePanningEvent;

	graph.panningHandler.isForcePanningEvent = function(me)
	{
		return (enabled && penOnly && path == null && mxEvent.isTouchEvent(me.getEvent()) &&
			!isStylus(me.getEvent())) || panningHandlerIsForcePanningEvent.apply(this, arguments);
	};
	
	// Implements a listener for hover and click handling
	graph.addMouseListener(
	{
	    mouseDown: mxUtils.bind(this, function(sender, me)
	    {
			if (graph.isEnabled() && !graph.isCellLocked(graph.getDefaultParent()))
		    {
				var e = me.getEvent();
				
				// Ignores gestures that started forced panning (eg. space+drag),
				// touches with pen only (the pen draws by its own events) and
				// any press while the pen draws (eg. of the mouse), which
				// would replace its stroke
				if (!enabled || penPointer != null || mxEvent.isPopupTrigger(e) ||
					mxEvent.isMiddleMouseButton(e) ||
					mxEvent.isMultiTouchEvent(e) ||
					(penOnly && (mxEvent.isTouchEvent(e) || mxEvent.isPenEvent(e))) ||
					(graph.panningHandler != null &&
					graph.panningHandler.isActive()))
				{
					return;
				}

				startPath(e);
				me.consume();
			}
	    }),
	    mouseMove: mxUtils.bind(this, function(sender, me)
	    {
		    if (path != null && penPointer == null && graph.isEnabled() &&
				!graph.isCellLocked(graph.getDefaultParent()))
		    {
				addPoint(me.getEvent());
				me.consume();
		    }
	    }),
	    mouseUp: mxUtils.bind(this, function(sender, me)
	    {
			if (path != null && penPointer == null && graph.isEnabled() &&
				!graph.isCellLocked(graph.getDefaultParent())) 
			{
				endPath(me.getEvent());
				me.consume();
			}
	    })	
	});

	// Starts a stroke at the given event
	var startPath = mxUtils.bind(this, function(e)
	{
		// The points of the stroke are in the coordinates of the screen: a
		// pending zoom (eg. of the wheel just before or of a pinch whose
		// fingers are still down) is done before it starts
		if (graph.commitZoom != null)
		{
			graph.commitZoom();
		}

		strokePressure = penPressure && perfectFreehandMode && isPenInput(e);
		lastPressure = 0.5;
		pressureSeen = false;
		var strokeWidth = parseFloat(graph.currentVertexStyle[mxConstants.STYLE_STROKEWIDTH] || 1);
		strokeWidth = Math.max(1, strokeWidth * graph.view.scale);
		var strokeColor = this.getStrokeColor();

		path = document.createElementNS('http://www.w3.org/2000/svg', 'path');
		path.setAttribute('fill', perfectFreehandMode? strokeColor : 'none');
		path.setAttribute('pointer-events', 'none');
		path.setAttribute('stroke', strokeColor);
		path.setAttribute('stroke-width', strokeWidth);

		if (graph.currentVertexStyle[mxConstants.STYLE_DASHED] == '1')
		{
			var dashPattern = graph.currentVertexStyle[mxConstants.STYLE_DASH_PATTERN] || '3 3';

			dashPattern = dashPattern.split(' ').map(function(p)
			{
				return parseFloat(p) * strokeWidth;
			}).join(' ');
			path.setAttribute('stroke-dasharray', dashPattern);
		}

		buffer = [];
		var pt = getPoint(e);
		appendToBuffer(pt);
		strPath = 'M' + pt.x + ' ' + pt.y;
		drawPoints.push(pt);
		lastPart = [];
		path.setAttribute('d', perfectFreehandMode ?
			PerfectFreehand.getSvgPathFromStroke(getStrokePoints([pt], strokePressure),
				getStrokeOptions(strokePressure)) : strPath);
		svgElement.appendChild(path);

		// A stroke starts (of the mouse, a touch or the pen), unlike presses
		// that draw nothing, such as panning (Draw of Fusion collapses)
		graph.fireEvent(new mxEventObject('drawStrokeStarted'));
	});

	// Adds the point of the given event to the stroke
	var addPoint = function(e)
	{
		var pt = getPoint(e);
		appendToBuffer(pt);
		updateSvgPath();

		if (autoScroll)
		{
			var tr = graph.view.translate;
			graph.scrollRectToVisible(new mxRectangle(pt.x - tr.x, pt.y - tr.y).grow(20));
		}
	};

	var getMousePosition = function (e) 
	{
	    return mxUtils.convertPoint(graph.container, mxEvent.getClientX(e), mxEvent.getClientY(e));
	};

	// The position of the given event with the pressure of its pen (p) if
	// the stroke has pressure
	var getPoint = function(e)
	{
		var pt = getMousePosition(e);

		if (strokePressure)
		{
			pt.p = getPressure(e);
		}

		return pt;
	};

	// The touch of a pen (an Apple Pencil in Safari) of the given touch
	// event, else its first touch
	var getTouch = function(e)
	{
		var result = null;

		if (e.changedTouches != null)
		{
			for (var i = 0; i < e.changedTouches.length && result == null; i++)
			{
				if (e.changedTouches[i].touchType == 'stylus')
				{
					result = e.changedTouches[i];
				}
			}

			if (result == null && e.changedTouches.length > 0)
			{
				result = e.changedTouches[0];
			}
		}

		return result;
	};

	// True if the given event is a touch event of a pen (an Apple Pencil)
	var isStylus = function(e)
	{
		var touch = getTouch(e);

		return touch != null && touch.touchType == 'stylus';
	};

	var isPenInput = function(e)
	{
		return mxEvent.isPenEvent(e) || isStylus(e);
	};

	// The pressure of the pen of the given event between 0 and 1: the force
	// of a touch, for a pointer event of the pen on iOS the force of the
	// last touch of the Apple Pencil, else the pressure of a pointer event,
	// else the last pressure of the stroke (the pressure of a lifted pen is
	// 0). Where the pointer event of a move comes before its touch event, a
	// point on iOS takes the force of the move before it: the pressure lags
	// by at most one event of the Pencil (about 4 ms at 240 Hz), which the
	// smoothing of the stroke covers.
	var getPressure = function(e)
	{
		var touch = getTouch(e);
		var force = touch != null || (e.pointerType == 'pen' && stylusForce != null);
		var value = (touch != null) ? touch.force : ((force) ? stylusForce : e.pressure);

		if (typeof value === 'number' && isFinite(value) && value > 0)
		{
			lastPressure = Math.min(1, value);

			// 0.5 of a pointer event is also the pressure of pens without
			// pressure and of the pointer events of the Apple Pencil before
			// its first touch on iOS, so only another value or the force of
			// a touch (Touch.force, which has no placeholder) starts the
			// pressure of the stroke. Tolerance: a pen with pressure whose
			// pointer events start at exactly 0.5 draws its start with its
			// first other pressure, close to 0.5 where it changes smoothly.
			if (!pressureSeen && (force || lastPressure != 0.5))
			{
				pressureSeen = true;
				setStartPressure(lastPressure);
			}
		}

		return lastPressure;
	};

	// The points of the stroke before its first pressure have the
	// placeholder 0.5, which would draw a thick start with a light press,
	// so they take the given first pressure of the stroke (the buffer and
	// the points of the stroke after the last stroke, which ends in null)
	var setStartPressure = function(value)
	{
		for (var i = 0; i < buffer.length; i++)
		{
			if (buffer[i].p != null)
			{
				buffer[i].p = value;
			}
		}

		for (var i = drawPoints.length - 1; i >= 0 && drawPoints[i] != null; i--)
		{
			if (drawPoints[i].p != null)
			{
				drawPoints[i].p = value;
			}
		}
	};

	// The points of perfect freehand of the given points without null, with
	// the half of the width of their pressure (getPressureWidth) if pressure
	// is true, which is the pressure of perfect freehand with a thinning of
	// 1 (getStrokeOptions). A stroke of a pen without pressure, whose points
	// all have 0.5 (PointerEvent.pressure while a button is down), keeps 0.5,
	// which draws the brush size as before. Strokes end in null.
	var getStrokePoints = function(pts, pressure)
	{
		var result = [];
		var start = 0;

		while (start < pts.length)
		{
			var end = start;
			var constant = true;

			while (end < pts.length && pts[end] != null)
			{
				constant = constant && (pts[end].p == null || pts[end].p == 0.5);
				end++;
			}

			for (var i = start; i < end; i++)
			{
				var pt = pts[i];

				result.push((pressure && pt.p != null) ? [pt.x, pt.y, (constant) ? 0.5 :
					mxFreehand.getPressureWidth(pt.p, pressureEffect) / 2] : [pt.x, pt.y]);
			}

			start = end + 1;
		}

		return result;
	};

	// The options of perfect freehand with the pressure of the points
	// instead of the pressure that it simulates if pressure is true
	var getStrokeOptions = function(pressure)
	{
		var options = perfectFreehandOptions;

		if (pressure)
		{
			options = {};

			for (var key in perfectFreehandOptions)
			{
				options[key] = perfectFreehandOptions[key];
			}

			// The radius of perfect freehand is size * (0.5 - thinning *
			// (0.5 - pressure)), which is size * pressure with a thinning
			// of 1, so a stroke is the brush size times twice its pressure
			options.thinning = 1;
			options.simulatePressure = false;
		}

		return options;
	};

	// Pen only: a pen draws by its own pointer events, which the graph does
	// not see, as the graph follows only the first pointer of a gesture,
	// which may be the palm. A touch that is down when the pen comes down or
	// comes down while the pen draws is ignored until it is lifted: its
	// events do not reach the graph and the pinch of the window, but its end
	// does, which ends the gestures there.
	var stopEvent = function(evt)
	{
		if (evt.cancelable)
		{
			evt.preventDefault();
		}

		evt.stopPropagation();
	};

	// True if the given event is on the canvas of the graph, not on the
	// controls that some parts add to the container (eg. the marks of the
	// versions), which keep their events
	var isCanvasEvent = function(evt)
	{
		var src = mxEvent.getSource(evt);
		var svg = (graph.view.canvas != null) ? graph.view.canvas.ownerSVGElement : null;

		return src == graph.container || (svg != null && mxUtils.isAncestorNode(svg, src));
	};

	// A pointer that comes down on the canvas (capture phase of the container)
	var pointerDownHandler = function(evt)
	{
		if (enabled && penOnly)
		{
			if (evt.pointerType == 'pen')
			{
				if (!isCanvasEvent(evt))
				{
					return;
				}

				penPan = penPointer == null && path == null && graph.panningHandler != null &&
					graph.panningHandler.isForcePanningEvent(new mxMouseEvent(evt));

				if (penPan)
				{
					return;
				}

				if (evt.button == 0 && penPointer == null && path == null &&
					graph.isEnabled() && !graph.isCellLocked(graph.getDefaultParent()))
				{
					// Ends a pan of the palm or a finger, the view stays
					if (graph.isMouseDown || graph.panningHandler.isActive())
					{
						graph.cancelMouseGesture(evt);
					}

					ignored = {};

					for (var id in touches)
					{
						ignored[id] = true;
					}

					// startPath does a pending zoom (eg. of a pinch whose
					// fingers are still down) before the stroke starts
					penPointer = evt.pointerId;
					startPath(evt);
				}

				stopEvent(evt);
			}
			else if (evt.pointerType == 'touch' && mxClient.IS_POINTER)
			{
				// The touch is in touches (trackTouch)
				if (penPointer != null || path != null)
				{
					ignored[evt.pointerId] = true;
				}

				if (ignored[evt.pointerId])
				{
					stopEvent(evt);
				}
			}
		}
	};

	// The pointers that move or end anywhere (capture phase of the document)
	var pointerHandler = function(evt)
	{
		if (penPointer != null && evt.pointerId == penPointer && evt.pointerType == 'pen')
		{
			if (evt.type == 'pointermove' && (evt.buttons & 1) != 0)
			{
				if (path != null)
				{
					addPoint(evt);
				}
			}
			else
			{
				// Keeps the stroke so far if the system cancels the pen or
				// if the pen moves without pressing (its end was missed, eg.
				// outside of the window)
				penPointer = null;
				endPath(evt);
			}

			stopEvent(evt);
		}
		else if (penPan && evt.pointerType == 'pen')
		{
			// The graph that listens to touch events (iOS) gets the end of
			// the pan with the touches of the pen (see touchHandler)
			if (evt.type != 'pointermove' && mxClient.IS_POINTER)
			{
				penPan = false;
			}
		}
		else if (evt.pointerType == 'touch' && mxClient.IS_POINTER)
		{
			if (evt.type == 'pointermove')
			{
				if (enabled && penOnly && ignored[evt.pointerId])
				{
					stopEvent(evt);
				}
			}
			else
			{
				delete touches[evt.pointerId];
				delete ignored[evt.pointerId];
			}
		}
	};

	// The touch events of iOS, where the graph listens to touch events: the
	// touches of the pen (Apple Pencil, touchType stylus) do not reach the
	// graph, as the pen draws by its pointer events with the force of its
	// touches, and the ignored touches neither (capture phase of the
	// container)
	var touchHandler = function(evt)
	{
		// The force of the Apple Pencil for the pressure of its pointer events
		for (var i = 0; i < evt.changedTouches.length; i++)
		{
			var touch = evt.changedTouches[i];

			if (touch.touchType == 'stylus')
			{
				stylusForce = ((evt.type == 'touchstart' || evt.type == 'touchmove') &&
					typeof touch.force === 'number' && isFinite(touch.force) &&
					touch.force > 0) ? touch.force : null;
			}
		}

		touches = {};

		for (var i = 0; i < evt.touches.length; i++)
		{
			if (evt.touches[i].touchType != 'stylus')
			{
				touches[evt.touches[i].identifier] = true;
			}
		}

		for (var id in ignored)
		{
			if (!touches[id])
			{
				delete ignored[id];
			}
		}

		if (enabled && penOnly)
		{
			// Every touch that is down while the pen draws is ignored until it
			// is lifted, also one that was down before drawing started (eg. a
			// resting palm), which the touches of the pen list
			if (penPointer != null || path != null)
			{
				for (var id in touches)
				{
					ignored[id] = true;
				}
			}

			var stylus = false;
			var free = false;

			for (var i = 0; i < evt.changedTouches.length; i++)
			{
				var touch = evt.changedTouches[i];

				if (touch.touchType == 'stylus')
				{
					// The touches of a pen that pans go on to the graph
					if (penPan)
					{
						free = true;
					}
					else
					{
						stylus = stylus || isCanvasEvent(evt);
					}
				}
				else if (!ignored[touch.identifier])
				{
					free = true;
				}
			}

			if (stylus || (!free && (evt.type == 'touchstart' || evt.type == 'touchmove')))
			{
				stopEvent(evt);
			}
		}

		// The pan of the pen ends with its last touch
		if (penPan && (evt.type == 'touchend' || evt.type == 'touchcancel'))
		{
			var down = false;

			for (var i = 0; i < evt.touches.length; i++)
			{
				down = down || evt.touches[i].touchType == 'stylus';
			}

			penPan = down;
		}
	};

	// No pinch of Safari while the pen draws or a touch is ignored
	var gestureHandler = function(evt)
	{
		if (enabled && penOnly && (path != null || penPointer != null || hasKeys(ignored)))
		{
			stopEvent(evt);
		}
	};

	// The rows of the pen show once a pen was used on a device without a
	// touch screen
	var penSeenHandler = function(evt)
	{
		if (evt.pointerType == 'pen' && !mxFreehand.penSeen)
		{
			mxFreehand.penSeen = true;
			graph.fireEvent(new mxEventObject('freehandPenSeen'));
		}
	};

	// The touches that are down on the container with pointer events, also
	// while not drawing, so that a touch that is down when drawing starts
	// (eg. a palm that rests while Draw is chosen by the keyboard or the pen)
	// is ignored once the pen comes down. Three listeners on the container
	// of each graph (capture phase), which go with it.
	var trackTouch = function(evt)
	{
		if (evt.pointerType == 'touch')
		{
			if (evt.type == 'pointerdown')
			{
				// The first touch forgets the touches whose end was missed
				if (evt.isPrimary)
				{
					touches = {};
					ignored = {};
				}

				touches[evt.pointerId] = true;
			}
			else
			{
				delete touches[evt.pointerId];
				delete ignored[evt.pointerId];
			}
		}
	};

	if (mxClient.IS_POINTER)
	{
		graph.container.addEventListener('pointerdown', trackTouch, true);
		graph.container.addEventListener('pointerup', trackTouch, true);
		graph.container.addEventListener('pointercancel', trackTouch, true);
	}

	// Adds the listeners while drawing and removes them when drawing ends,
	// so that the graphs that never draw (previews, dialogs) and a graph
	// that does not draw do not listen to the document
	var setPenListeners = function(on)
	{
		if (on != penListeners && window.PointerEvent != null)
		{
			penListeners = on;
			var fn = (on) ? 'addEventListener' : 'removeEventListener';

			if (!keepTouches)
			{
				ignored = {};
				stylusForce = null;
				penPan = false;

				// The touches of pointer events are tracked always (trackTouch)
				if (!mxClient.IS_POINTER)
				{
					touches = {};
				}
			}
			graph.container[fn]('pointerdown', pointerDownHandler, true);
			document[fn]('pointermove', pointerHandler, true);
			document[fn]('pointerup', pointerHandler, true);
			document[fn]('pointercancel', pointerHandler, true);
			document[fn]('pointerover', penSeenHandler, true);
			document[fn]('pointerdown', penSeenHandler, true);

			if (!mxClient.IS_POINTER && mxClient.IS_TOUCH)
			{
				var names = ['touchstart', 'touchmove', 'touchend', 'touchcancel'];

				for (var i = 0; i < names.length; i++)
				{
					graph.container[fn](names[i], touchHandler, {capture: true, passive: false});
				}

				graph.container[fn]('gesturestart', gestureHandler, true);
				graph.container[fn]('gesturechange', gestureHandler, true);
			}
		}
	};

	var appendToBuffer = function (pt) 
	{
	    buffer.push(pt);
	    
	    while (buffer.length > bufferSize) 
	    {
	        buffer.shift();
	    }
	};

	// Calculate the average point, starting at offset in the buffer
	var getAveragePoint = function (offset) 
	{
	    var len = buffer.length;
	    
	    if (len % 2 === 1 || len >= bufferSize) 
	    {
	        var totalX = 0;
	        var totalY = 0;
	        var totalP = 0;
	        var pt, i;
	        var count = 0;
	        
	        for (i = offset; i < len; i++) 
	        {
	            count++;
	            pt = buffer[i];
	            totalX += pt.x;
	            totalY += pt.y;
	            totalP += (pt.p != null) ? pt.p : 0;
	        }
	        
	        var result = {
	            x: totalX / count,
	            y: totalY / count
	        };

	        if (strokePressure)
	        {
	            result.p = totalP / count;
	        }

	        return result;
	    }
	    
	    return null;
	};

	var updateSvgPath = function () 
	{
	    var pt = getAveragePoint(0);

	    if (pt) 
	    {
	        drawPoints.push(pt);

			if (perfectFreehandMode)
			{
				lastPart = [];
				
				for (var offset = 2; offset < buffer.length; offset += 2) 
				{
					lastPart.push(getAveragePoint(offset));
				}

				var tmpPoints = getStrokePoints(drawPoints.concat(lastPart), strokePressure);
				path.setAttribute('d', PerfectFreehand.getSvgPathFromStroke(tmpPoints,
					getStrokeOptions(strokePressure)));
			}
			else
			{
				// Get the smoothed part of the path that will not change
				strPath += ' L' + pt.x + ' ' + pt.y;
				// Get the last part of the path (close to the current mouse position)
				// This part will change if the mouse moves again
				var tmpPath = '';
				lastPart = [];
				
				for (var offset = 2; offset < buffer.length; offset += 2) 
				{
					pt = getAveragePoint(offset);
					tmpPath += ' L' + pt.x + ' ' + pt.y;
					lastPart.push(pt);
				}

				// Set the complete current path coordinates
				path.setAttribute('d', strPath + tmpPath);
			}
	    }
	};
};

/**
 * True if a pen was used while drawing (see isPenAvailable).
 */
mxFreehand.penSeen = false;

/**
 * The pressure of a normal press of a pen, which draws the brush size with
 * pen pressure (getPressureWidth). Safari's Touch.force of the Apple Pencil
 * is the force of the UITouch divided by its maximum force, where 1 of
 * about 4.17 is the force of an average touch, so a normal press is about
 * 0.24; PointerEvent.pressure of pens on Windows and Android is about 0.3
 * to 0.5 for normal strokes and 0.5 for pens without pressure, whose
 * strokes keep the brush size (jgraph/drawio#5875).
 */
mxFreehand.normalPressure = 0.25;

/**
 * The lowest pressure of getPressureWidth, below which the width does not
 * get thinner.
 */
mxFreehand.minPressure = 1 / 64;

/**
 * The effect of pen pressure (setPressureEffect): the exponent of the width
 * of a pressure relative to a normal press (getPressureWidth). The default
 * draws 0.25 to 2 times the brush size, the lowest almost no change and the
 * highest 1/16 to 4 times.
 */
mxFreehand.defaultPressureEffect = 0.5;
mxFreehand.minPressureEffect = 0.1;
mxFreehand.maxPressureEffect = 1;

/**
 * Returns the given effect of pen pressure in its range, or the default
 * for a value that is not a finite number.
 */
mxFreehand.clampPressureEffect = function(effect)
{
	return (typeof effect === 'number' && isFinite(effect)) ?
		Math.max(mxFreehand.minPressureEffect, Math.min(
			mxFreehand.maxPressureEffect, effect)) :
		mxFreehand.defaultPressureEffect;
};

/**
 * Returns the width of a stroke for the given pressure of a pen (0 to 1) as
 * a factor of the brush size: (pressure / normalPressure) ^ effect, so a
 * normal press draws the brush size, lighter presses thinner and firmer
 * presses thicker strokes, which grow slower the firmer the press is. With
 * the default effect a pressure of 0.0625 draws half, 0.25 the brush size
 * and 1 twice the brush size.
 */
mxFreehand.getPressureWidth = function(pressure, effect)
{
	var p = Math.max(mxFreehand.minPressure, Math.min(1, pressure));

	return Math.pow(p / mxFreehand.normalPressure,
		mxFreehand.clampPressureEffect(effect));
};

mxFreehand.prototype.NO_SMOOTHING = 1;
mxFreehand.prototype.MILD_SMOOTHING = 4;
mxFreehand.prototype.NORMAL_SMOOTHING = 8;
mxFreehand.prototype.VERY_SMOOTH_SMOOTHING = 12;
mxFreehand.prototype.SUPER_SMOOTH_SMOOTHING = 16;
mxFreehand.prototype.HYPER_SMOOTH_SMOOTHING = 20;
