/**
 * Copyright (c) 2006-2020, JGraph Holdings Ltd
 * Copyright (c) 2006-2020, draw.io AG
 *
 * Constructs the actions object for the given UI.
 */
function Actions(editorUi)
{
	this.editorUi = editorUi;
	this.actions = new Object();
	this.init();
};

/**
 * Adds the default actions.
 */
Actions.prototype.init = function()
{
	var ui = this.editorUi;
	var editor = ui.editor;
	var graph = editor.graph;
	var isGraphEnabled = function()
	{
		return Action.prototype.isEnabled.apply(this, arguments) && graph.isEnabled();
	};

	// File actions
	this.addAction('new...', function() { graph.openLink(ui.getUrl()); });
	this.addAction('open...', function()
	{
		window.openNew = true;
		window.openKey = 'open';
		
		ui.openFile();
	});

	var smartFitAction = new Action('smartFit', function()
	{
		if (ui.chromelessResize)
		{
			if (graph.isLightboxView())
			{
				if (graph.view.scale == 1)
				{
					ui.lightboxFit();
				}
				else
				{
					graph.zoomTo(1);
				}
				
				ui.chromelessResize(false);
			}
			else
			{
				ui.chromelessResize(true);
			}
		}
		else
		{
			graph.popupMenuHandler.hideMenu();

			var scale = graph.view.scale;
			var sx = graph.container.scrollLeft;
			var sy = graph.container.scrollTop;
			var tx = graph.view.translate.x;
			var ty = graph.view.translate.y;
			var thresh = 5;

			ui.actions.get('resetView').funct();
			
			// Toggle scale if nothing has changed
			if (Math.abs(scale - graph.view.scale) < 0.00001 &&
				Math.abs(sx - graph.container.scrollLeft) < thresh &&
				Math.abs(sy - graph.container.scrollTop) < thresh &&
				tx == graph.view.translate.x &&
				ty == graph.view.translate.y)
			{
				ui.actions.get('fitWindow').funct();
			}
		}
	}, null, null, 'Enter');

	smartFitAction.getTitle = function()
	{
		return mxResources.get('fitWindow') + ' / ' + mxResources.get('resetView');
	};

	this.put('smartFit', smartFitAction);

	this.addAction('keyPressEnter', function()
	{
		if (graph.isSelectionEmpty())
		{
			ui.actions.get('smartFit').funct();
		}
		else if (graph.isEnabled())
		{
			graph.startEditingAtCell();
		}
	});
	this.addAction('import...', function()
	{
		window.openNew = false;
		window.openKey = 'import';
		
		// Closes dialog after open
		window.openFile = new OpenFile(mxUtils.bind(this, function()
		{
			ui.hideDialog();
		}));
		
		window.openFile.setConsumer(mxUtils.bind(this, function(xml, filename)
		{
			try
			{
				var doc = mxUtils.parseXml(xml);
				editor.graph.setSelectionCells(editor.graph.importGraphModel(doc.documentElement));
			}
			catch (e)
			{
				mxUtils.alert(mxResources.get('invalidOrMissingFile') + ': ' + e.message);
			}
		}));

		// Removes openFile if dialog is closed
		ui.showDialog(new OpenDialog(this).container, 320, 220, true, true, function()
		{
			window.openFile = null;
		});
	}).isEnabled = isGraphEnabled;
	this.addAction('save', function() { ui.saveFile(false); }, null, null, Editor.ctrlKey + '+S').isEnabled = isGraphEnabled;
	this.addAction('saveAs...', function() { ui.saveFile(true); }, null, null, Editor.ctrlKey + '+' + Editor.shiftKey + '+S');
	this.addAction('export...', function() { ui.showDialog(new ExportDialog(ui).container, 360, 396, true, true); });
	this.addAction('editDiagram...', function()
	{
		var dlg = new EditDiagramDialog(ui);
		var size = ui.layoutEditDiagramDialog(dlg);
		ui.showDialog(dlg.container, size.width, size.height, true, false,
			null, null, null, size.minSize, null, size.key);
		dlg.init();
	}).isEnabled = isGraphEnabled;
	this.addAction('pageSetup...', function()
	{
		var dlg = new PageSetupDialog(ui);

		ui.showDialog(dlg.container, 420, null, true, true, function()
		{
			dlg.destroy();
		});
	}).isEnabled = isGraphEnabled;
	this.addAction('print...', function() { ui.showPrintDialog(); }, null, '', Editor.ctrlKey + '+P');
	this.addAction('preview', function() { mxUtils.show(graph, null, 10, 10); });
	
	// Edit actions
	this.addAction('undo', function() { ui.undo(); }, null, '', Editor.ctrlKey + '+Z');
	this.addAction('redo', function() { ui.redo(); }, null, '', (!mxClient.IS_WIN) ? Editor.ctrlKey + '+' + Editor.shiftKey + '+Z' : Editor.ctrlKey + '+Y');
	this.addAction('cut', function()
	{
		var cells = null;
		
		try
		{
			cells = ui.copyXml(true);

			if (cells != null)
			{
				// Fills the local clipboard as copy does, while the cells still have
				// their view states, for a system clipboard that refused the write
				mxClipboard.copy(graph, cells);
				graph.removeCells(cells, false);
			}
		}
		catch (e)
		{
			// ignore
		}
		
		try
		{
			if (cells == null)
			{
				mxClipboard.cut(graph);
			}
		}
		catch (e)
		{
			ui.handleError(e);
		}
	}, null, '', Editor.ctrlKey + '+X');
	this.addAction('copy', function()
	{
		try
		{
			ui.copyXml();
		}
		catch (e)
		{
			// ignore
		}
		
		try
		{
			mxClipboard.copy(graph);
		}
		catch (e)
		{
			ui.handleError(e);
		}
	}, null, '', Editor.ctrlKey + '+C');

	this.addAction('paste', function()
	{
		ui.pasteFromClipboard();
	}, false, '', Editor.ctrlKey + '+V');

	this.addAction('pasteHere', function(evt)
	{
		ui.pasteFromClipboard(graph.popupMenuHandler.getTriggerPoint());
	});
	
	this.addAction('swap', function()
	{
		var cells = graph.getSelectionCells();

		if (cells.length == 2)
		{
			graph.swapShapes(cells[0], cells[1]);
		}
	});

	this.addAction('copySize', function()
	{
		var cell = graph.getSelectionCell();
		
		if (graph.isEnabled() && cell != null && graph.getModel().isVertex(cell))
		{
			var geo = graph.getCellGeometry(cell);
			
			if (geo != null)
			{
				ui.copiedSize = new mxRectangle(geo.x, geo.y, geo.width, geo.height);
			}
		}
	}, null, null,  Editor.altKey + '+' + Editor.shiftKey + '+F');

	this.addAction('pasteSize', function()
	{
		if (graph.isEnabled() && !graph.isSelectionEmpty() && ui.copiedSize != null)
		{
			var arrange = graph.beginArrange();
			
			try
			{
				var cells = graph.getResizableCells(graph.getSelectionCells());
				
				for (var i = 0; i < cells.length; i++)
				{
					if (graph.getModel().isVertex(cells[i]))
					{
						var geo = graph.getCellGeometry(cells[i]);
						
						if (geo != null)
						{
							geo = geo.clone();
							geo.width = ui.copiedSize.width;
							geo.height = ui.copiedSize.height;
							
							graph.getModel().setGeometry(cells[i], geo);
						}
					}
				}
			}
			finally
			{
				graph.endArrange(arrange);
			}
		}
	}, null, null,  Editor.altKey + '+' + Editor.shiftKey + '+V');
		
	this.addAction('copyData', function()
	{
		var cell = graph.getSelectionCell() || graph.getModel().getRoot();
		
		if (graph.isEnabled() && cell != null)
		{
			var value = cell.cloneValue();
			
			if (value != null && !isNaN(value.nodeType))
			{
				ui.copiedValue = value;
			}
		}
	}, null, null,  Editor.altKey + '+' + Editor.shiftKey + '+B');
	
	this.addAction('copyAsText', function()
	{
		var cell = graph.getSelectionCell();
		
		if (graph.isEnabled() && cell != null)
		{
			try
			{
				if (graph.isHtmlLabel(cell))
				{
					ui.writeHtmlToClipboard(graph.getLabel(cell), mxUtils.bind(this, function(e)
					{
						ui.handleError(e);
					}));
				}
				else
				{
					ui.writeTextToClipboard(graph.getLabel(cell), mxUtils.bind(this, function(e)
					{
						ui.handleError(e);
					}));
				}
			}
			catch (e)
			{
				ui.handleError(e);
			}
		}
	});

	this.addAction('pasteData', function(evt, trigger)
	{
		// Context menu click uses trigger, toolbar menu click uses evt
		var evt = (trigger != null) ? trigger : evt;
		var model = graph.getModel();
		
		function applyValue(cell, value)
		{
			var old = model.getValue(cell);
			value = cell.cloneValue(value);
			value.removeAttribute('placeholders');
			
			// Carries over placeholders and label properties
			if (old != null && !isNaN(old.nodeType))
			{
				value.setAttribute('placeholders', old.getAttribute('placeholders'));
			}
			
			if (evt == null || !mxEvent.isShiftDown(evt))
			{
				value.setAttribute('label', graph.convertValueToString(cell));
			}
			
			model.setValue(cell, value);
		};
		
		if (graph.isEnabled() && !graph.isSelectionEmpty() && ui.copiedValue != null)
		{
			model.beginUpdate();
			
			try
			{
				var cells = graph.getEditableCells(graph.getSelectionCells());
				
				if (cells.length == 0)
				{
					applyValue(model.getRoot(), ui.copiedValue);
				}
				else
				{
					for (var i = 0; i < cells.length; i++)
					{
						applyValue(cells[i], ui.copiedValue);
					}
				}
			}
			finally
			{
				model.endUpdate();
			}
		}
	}, null, null,  Editor.altKey + '+' + Editor.shiftKey + '+E');
	
	// Delete, Delete All and Delete Labels change nothing while the graph is
	// disabled (eg. a locked diagram), also from a stale button or menu item:
	// a patch of the file locks it without updating the actions, and a
	// selection may start during the lock (jgraph/drawio#5865)
	function deleteCells(includeEdges)
	{
		if (graph.isEnabled())
		{
			// Cancels interactive operations
			graph.escape();
			var select = graph.deleteCells(graph.getDeletableCells(graph.getSelectionCells()), includeEdges);

			if (select != null)
			{
				graph.setSelectionCells(select);
			}
		}
	};

	function deleteLabels()
	{
		if (graph.isEnabled() && !graph.isSelectionEmpty())
		{
			graph.getModel().beginUpdate();
			try
			{
				var cells = graph.getSelectionCells();
				
				for (var i = 0; i < cells.length; i++)
				{
					graph.cellLabelChanged(cells[i], '');
				}
			}
			finally
			{
				graph.getModel().endUpdate();
			}
		}
	};
	
	this.addAction('delete', function(evt, trigger)
	{
		// Context menu click uses trigger, toolbar menu click uses evt
		var evt = (trigger != null) ? trigger : evt;

		if (evt != null && mxEvent.isShiftDown(evt))
		{
			deleteLabels();
		}
		else
		{
			deleteCells(evt != null && (mxEvent.isControlDown(evt) ||
				mxEvent.isMetaDown(evt) || mxEvent.isAltDown(evt)));
		}
	}, null, null, 'Delete');
	this.addAction('deleteAll', function()
	{
		deleteCells(true);
	});
	this.addAction('deleteLabels', function()
	{
		deleteLabels();
	}, null, null, Editor.ctrlKey + '+Delete');
	this.addAction('duplicate', function()
	{
		try
		{
			// The copies count for the recent shapes like an insert
			graph.setSelectionCells(ui.collectRecentShapesOfCopies(function()
			{
				return graph.duplicateCells();
			}));
			graph.scrollCellToVisible(graph.getSelectionCell());
		}
		catch (e)
		{
			ui.handleError(e);
		}
	}, null, null, Editor.ctrlKey + '+D');
	// Merge and Unmerge change nothing while the graph is disabled, also from
	// a stale Table button after a patch that locks the file (jgraph/drawio#5865)
	this.put('mergeCells', new Action('merge', function()
	{
		var ss = ui.getSelectionState();

		if (graph.isEnabled() && ss.mergeCell != null)
		{
			graph.getModel().beginUpdate();
			try
			{
				graph.setCellStyles('rowspan', ss.rowspan, [ss.mergeCell]);
				graph.setCellStyles('colspan', ss.colspan, [ss.mergeCell]);
			}
			finally
			{
				graph.getModel().endUpdate();
			}
		}
	}));
	this.put('unmergeCells', new Action('unmerge', function()
	{
		var ss = ui.getSelectionState();

		if (graph.isEnabled() && ss.cells.length > 0)
		{
			graph.getModel().beginUpdate();
			try
			{
				graph.setCellStyles('rowspan', null, ss.cells);
				graph.setCellStyles('colspan', null, ss.cells);
			}
			finally
			{
				graph.getModel().endUpdate();
			}
		}
	}));
	
	var turnAction = new Action('turn', function(evt, trigger)
	{
		// Context menu click uses trigger, toolbar menu click uses evt
		var evt = (trigger != null) ? trigger : evt;

		graph.turnShapes(graph.getResizableCells(graph.getSelectionCells()),
			(evt != null) ? mxEvent.isShiftDown(evt) : false);
	}, null, null, (mxClient.IS_SF) ? null : Editor.ctrlKey + '+R');

	turnAction.getTitle = function()
	{
		return mxResources.get('turn') + ' / ' + mxResources.get('reverse');
	};

	this.put('turn', turnAction);

	// Rotates fully unconnected edges by 90 degrees (separate from the edge
	// reverse provided by the turn action above, see issue #5076)
	var rotateEdgeAction = new Action('rotateEdge', function(evt, trigger)
	{
		var evt = (trigger != null) ? trigger : evt;

		graph.rotateEdges(graph.getSelectionCells(),
			(evt != null) ? mxEvent.isShiftDown(evt) : false);
	});

	rotateEdgeAction.getTitle = function()
	{
		return mxResources.get('turn');
	};

	this.put('rotateEdge', rotateEdgeAction);

	// One name per command in every theme, in sentence case (Kym, the driver,
	// 17 December 2026, docs/fusion-glossary.md): the action names stay, the
	// labels are the names (the old names are the keywords of the new keys)
	this.put('selectConnections', new Action('selectConnections', function(evt)
	{
		var cell = graph.getSelectionCell();
		
		if (graph.isEnabled() && cell != null)
		{
			graph.addSelectionCells(graph.getEdges(cell));
		}
	}));
	var selectVerticesAction = this.put('selectVertices', new Action('selectShapes',
		function() { graph.selectVertices(null, true); }, null, null,
		Editor.ctrlKey + '+' + Editor.shiftKey + '+I'));

	// The old key is in no resource file, so it has a resource only if a
	// configuration gives it a text (as in Menus.getMenuTitle)
	selectVerticesAction.getTitle = function()
	{
		return mxResources.get('selectVertices', null, mxResources.get(this.label));
	};

	this.put('selectEdges', new Action('selectConnectors', function() { graph.selectEdges(); },
		null, null, Editor.ctrlKey + '+' + Editor.shiftKey + '+E'));
	this.addAction('selectAll', function() { graph.selectAll(null, true); }, null, null, Editor.ctrlKey + '+A');
	this.addAction('selectNone', function() { graph.clearSelection(); }, null, null, Editor.ctrlKey + '+' + Editor.shiftKey + '+A');
	this.addAction('describeSelection', function()
	{
		// Says all about the selection again, also if nothing changed
		ui.announce(ui.getSelectionDetails(), true);
	}, null, null, Editor.altKey + '+' + Editor.shiftKey + '+D');
	this.addAction('lockUnlock', function()
	{
		if (!graph.isSelectionEmpty())
		{
			graph.getModel().beginUpdate();
			try
			{
				var cells = graph.getSelectionCells();
				var style = graph.getCurrentCellStyle(graph.getSelectionCell());
				var value = (mxUtils.getValue(style, mxConstants.STYLE_EDITABLE, 1)) == 1 ? 0 : 1;
				graph.setCellStyles(mxConstants.STYLE_MOVABLE, value, cells);
				graph.setCellStyles(mxConstants.STYLE_RESIZABLE, value, cells);
				graph.setCellStyles(mxConstants.STYLE_ROTATABLE, value, cells);
				graph.setCellStyles(mxConstants.STYLE_DELETABLE, value, cells);
				graph.setCellStyles(mxConstants.STYLE_EDITABLE, value, cells);
				graph.setCellStyles('locked', (value == 1) ? 0 : 1, cells);
				graph.setCellStyles('connectable', value, cells);
			}
			finally
			{
				graph.getModel().endUpdate();
			}
		}
	}, null, null, Editor.ctrlKey + '+L');
	
	this.addAction('explore', function()
	{
		var cell = graph.getSelectionCell();

		if (graph.model.isEdge(cell))
		{
			cell = graph.model.getTerminal(cell, true);
		}

		if (graph.model.isVertex(cell))
		{
			Graph.exploreFromCell(ui.editor.graph, cell);
		}
	});

	// Navigation actions
	this.addAction('home', function() { graph.home(); }, null, null, 'Shift+Home');
	this.addAction('exitGroup', function() { graph.exitGroup(); }, null, null, Editor.ctrlKey + '+' + Editor.shiftKey + '+Home');
	this.addAction('enterGroup', function() { graph.enterGroup(); }, null, null, Editor.ctrlKey + '+' + Editor.shiftKey + '+End');
	this.addAction('collapse', function() { graph.foldCells(true); }, null, null, Editor.ctrlKey + '+Home');
	this.addAction('expand', function() { graph.foldCells(false); }, null, null, Editor.ctrlKey + '+End');
	
	// Arrange actions
	this.addAction('toFront', function()
	{
		graph.orderCells(false);
	}, null, null, Editor.ctrlKey + '+' + Editor.shiftKey + '+F');
	this.addAction('toBack', function()
	{
		graph.orderCells(true);
	}, null, null, Editor.ctrlKey + '+' + Editor.shiftKey + '+B');
	this.addAction('bringForward', function(evt)
	{
		graph.orderCells(false, null, true);
	}, null, null, Editor.ctrlKey + '+Alt+Shift+F');
	this.addAction('sendBackward', function(evt)
	{
		graph.orderCells(true, null, true);
	}, null, null, Editor.ctrlKey + '+Alt+Shift+B');
	// Alignment and distribution as named actions so they are reachable via
	// the omnisearch (type "/", then eg. "align top") without a keyboard
	// shortcut. Mirrors the Arrange panel / Edit > Align and Distribute menus.
	this.addAction('alignCellsLeft', function()
	{
		if (graph.isEnabled())
		{
			graph.alignCells(mxConstants.ALIGN_LEFT);
		}
	});
	this.addAction('alignCellsCenter', function()
	{
		if (graph.isEnabled())
		{
			graph.alignCells(mxConstants.ALIGN_CENTER);
		}
	});
	this.addAction('alignCellsRight', function()
	{
		if (graph.isEnabled())
		{
			graph.alignCells(mxConstants.ALIGN_RIGHT);
		}
	});
	this.addAction('alignCellsTop', function()
	{
		if (graph.isEnabled())
		{
			graph.alignCells(mxConstants.ALIGN_TOP);
		}
	});
	this.addAction('alignCellsMiddle', function()
	{
		if (graph.isEnabled())
		{
			graph.alignCells(mxConstants.ALIGN_MIDDLE);
		}
	});
	this.addAction('alignCellsBottom', function()
	{
		if (graph.isEnabled())
		{
			graph.alignCells(mxConstants.ALIGN_BOTTOM);
		}
	});
	this.addAction('distributeHorizontal', function()
	{
		if (graph.isEnabled())
		{
			graph.distributeCells(true);
		}
	});
	this.addAction('distributeVertical', function()
	{
		if (graph.isEnabled())
		{
			graph.distributeCells(false);
		}
	});
	this.addAction('group', function()
	{
		if (graph.isEnabled())
		{
			var cells = mxUtils.sortCells(graph.getSelectionCells(), true);

			if (cells.length == 1 && !graph.isTable(cells[0]) && !graph.isTableRow(cells[0]))
			{
				graph.setCellStyles('container', '1');
			}
			else
			{
				cells = graph.getCellsForGroup(cells);
				
				if (cells.length > 1)
				{
					graph.setSelectionCell(graph.groupCells(null, 0, cells));
				}
			}
		}
	}, null, null, Editor.ctrlKey + '+G');
	this.addAction('ungroup', function()
	{
		if (graph.isEnabled())
		{
			var cells = graph.getEditableCells(graph.getSelectionCells());
			
	        graph.model.beginUpdate();
			try
			{
				var temp = graph.ungroupCells();
				
				// Clears container flag for remaining cells
				if (cells != null)
				{
					for (var i = 0; i < cells.length; i++)
			    	{
						if (graph.model.contains(cells[i]))
						{
							if (graph.model.getChildCount(cells[i]) == 0 &&
								graph.model.isVertex(cells[i]))
							{
								graph.setCellStyles('container', '0', [cells[i]]);
							}
							
							temp.push(cells[i]);
						}
			    	}
				}
		    }
			finally
			{
				graph.model.endUpdate();
			}
	
			if (temp.length > 0)
			{
				graph.setSelectionCells(temp);
			}
		}
	}, null, null, Editor.ctrlKey + '+' + Editor.shiftKey + '+U');
	this.addAction('removeFromGroup', function()
	{
		if (graph.isEnabled())
		{
			var cells = graph.getSelectionCells();
			
			// Removes table rows and cells
			if (cells != null)
			{
				var temp = [];
				
				for (var i = 0; i < cells.length; i++)
		    	{
					if (!graph.isTableRow(cells[i]) &&
						!graph.isTableCell(cells[i]))
					{
						temp.push(cells[i]);
					}
		    	}
				
				graph.removeCellsFromParent(temp);

				if (temp.length > 0)
				{
					graph.scrollCellToVisible(temp[0]);
				}
			}
		}
	});
	// Adds action
	this.put('edit', new Action('editText', function()
	{
		if (graph.isEnabled())
		{
			graph.startEditingAtCell();
		}
	}, null, null, 'F2/Enter'));
	this.addAction('editData...', function()
	{
		var cells = graph.getSelectionCells();
		ui.showDataDialog((cells.length > 0) ? cells :
			graph.getModel().getRoot());
	}, null, null, Editor.ctrlKey + '+M');
	this.addAction('editTooltip...', function()
	{
		var cell = graph.getSelectionCell();
		
		if (graph.isEnabled() && cell != null && graph.isCellEditable(cell))
		{
			var tooltip = '';
			
			if (mxUtils.isNode(cell.value))
			{
				var tmp = null;
				
				if (Graph.translateDiagram && Graph.diagramLanguage != null &&
					cell.value.hasAttribute('tooltip_' + Graph.diagramLanguage))
				{
					tmp = cell.value.getAttribute('tooltip_' + Graph.diagramLanguage);
				}
				
				if (tmp == null)
				{
					tmp = cell.value.getAttribute('tooltip');
				}
				
				if (tmp != null)
				{
					tooltip = tmp;
				}
			}
			
			ui.showMarkupDialog(cell, mxResources.get('editTooltip') + ':', tooltip, function(newValue)
			{
				graph.setTooltipForCell(cell, newValue);
			}, 'editTooltip');
		}
	}, null, null,  Editor.altKey + '+' + Editor.shiftKey + '+T');
	this.addAction('editNote...', function()
	{
		var cell = graph.getSelectionCell();

		if (graph.isEnabled() && cell != null && graph.isCellEditable(cell))
		{
			var note = graph.getNoteForCell(cell) || '';

			ui.showMarkupDialog(cell, mxResources.get('editNote') + ':', note, function(newValue)
			{
				graph.setNoteForCell(cell, newValue);
			}, 'editNote');
		}
	}, null, null,  Editor.altKey + '+' + Editor.shiftKey + '+N');
	this.addAction('openLink', function()
	{
		var link = graph.getLinkForCell(graph.getSelectionCell());
		
		if (link != null)
		{
			graph.openLink(link);
		}
	});
	this.addAction('editLink...', function()
	{
		// Writes the link to every editable cell in the selection, so the
		// same URL, page link or custom action can be attached to a group
		// of shapes in one go. The cells are captured here rather than
		// read back on save: the custom-action editor behind the Action
		// option is non-modal, so the canvas selection has usually moved
		// on by the time it calls back.
		var cells = graph.getEditableCells(graph.getSelectionCells());
		
		if (graph.isEnabled() && cells.length > 0)
		{
			// Prefills only what the whole selection agrees on. Values that
			// differ are shown as mixed and kept per cell unless the user
			// changes them: prefilling the first cell's value would spread
			// it on OK, and an empty field would remove all of them.
			var value = graph.getLinkForCell(cells[0], true) || '';
			var target = graph.getLinkTargetForCell(cells[0]);
			var mixed = {link: false, linkTarget: false};

			for (var i = 1; i < cells.length; i++)
			{
				mixed.link = mixed.link ||
					(graph.getLinkForCell(cells[i], true) || '') != value;
				mixed.linkTarget = mixed.linkTarget ||
					graph.getLinkTargetForCell(cells[i]) != target;
			}
			
			ui.showLinkDialog((mixed.link) ? '' : value, mxResources.get('ok'),
				function(link, docs, linkTarget, unchanged)
			{
				var newLink = (link.length > 0) ? link : null;
				var keepLink = unchanged != null && unchanged.link;
				var keepTarget = unchanged != null && unchanged.linkTarget;

				graph.getModel().beginUpdate();
				try
				{
					for (var i = 0; i < cells.length; i++)
					{
						// Skips cells that have neither value: writing
						// null through setAttributeForCell would turn a
						// plain label into a UserObject for nothing.
						if (!keepLink && (newLink != null ||
							graph.getLinkForCell(cells[i], true) != null))
						{
							graph.setLinkForCell(cells[i], newLink);
						}

						if (!keepTarget && (linkTarget != null ||
							graph.getLinkTargetForCell(cells[i]) != null))
						{
							graph.setAttributeForCell(cells[i],
								'linkTarget', linkTarget);
						}
					}
				}
				finally
				{
					graph.getModel().endUpdate();
				}
			}, true, (mixed.linkTarget) ? null : target, mixed);
		}
	}, null, null,  Editor.altKey + '+' + Editor.shiftKey + '+L');
	this.put('insertImage', new Action('image' + '...', function()
	{
		if (graph.isEnabled() && !graph.isCellLocked(graph.getDefaultParent()))
		{
			graph.clearSelection();
			ui.actions.get('image').funct();
		}
	})).isEnabled = isGraphEnabled;
	this.addAction('editImage...', function()
	{
		ui.actions.get('image').funct();
	});
	this.put('insertLink', new Action('link' + '...', function()
	{
		if (graph.isEnabled() && !graph.isCellLocked(graph.getDefaultParent()))
		{
			ui.showLinkDialog('', mxResources.get('ok'), function(link, docs, linkTarget)
			{
				link = mxUtils.trim(link);
				
				if (link.length > 0)
				{
					var icon = null;
					var title = graph.getLinkTitle(link);
					
					if (docs != null && docs.length > 0)
					{
						icon = docs[0].iconUrl;
						title = docs[0].name || docs[0].type;
						title = title.charAt(0).toUpperCase() + title.substring(1);
						
						if (title.length > 30)
						{
							title = title.substring(0, 30) + '...';
						}
					}
					
            		var linkCell = new mxCell(title, new mxGeometry(0, 0, 100, 40),
	            	    	'fontColor=#0000EE;fontStyle=4;rounded=1;overflow=hidden;' + ((icon != null) ?
	            	    	'shape=label;imageWidth=16;imageHeight=16;spacingLeft=26;align=left;image=' + icon :
	            	    	'spacing=10;'));
            	    linkCell.vertex = true;

            	    var pt = graph.getCenterInsertPoint(graph.getBoundingBoxFromGeometry([linkCell], true));
					linkCell.geometry.x = pt.x;
            	    linkCell.geometry.y = pt.y;
            	    
					graph.setAttributeForCell(linkCell, 'linkTarget', linkTarget);
            	    graph.setLinkForCell(linkCell, link);
            	    graph.cellSizeUpdated(linkCell, true);

            		graph.getModel().beginUpdate();
            		try
            		{
        	    		linkCell = graph.addCell(linkCell);
        	    		graph.fireEvent(new mxEventObject('cellsInserted', 'cells', [linkCell]));
            	    }
            		finally
            		{
            			graph.getModel().endUpdate();
            		}
            		
            	    graph.setSelectionCell(linkCell);
            	    graph.scrollCellToVisible(graph.getSelectionCell());
				}
			}, true);
		}
	}, null, null, 'L')).isEnabled = isGraphEnabled;
	this.addAction('link...', mxUtils.bind(this, function()
	{
		if (graph.isEnabled())
		{
			if (graph.cellEditor.isContentEditing())
			{
				var elt = graph.getSelectedElement();
				var link = graph.getParentByName(elt, 'A', graph.cellEditor.textarea);
				var oldValue = '';
				var oldTarget = null;
				
				// Workaround for FF returning the outermost selected element after double
				// click on a DOM hierarchy with a link inside (but not as topmost element)
				if (link == null && elt != null && elt.getElementsByTagName != null)
				{
					// Finds all links in the selected DOM and uses the link
					// where the selection text matches its text content
					var links = elt.getElementsByTagName('a');
					
					for (var i = 0; i < links.length && link == null; i++)
					{
						if (links[i].textContent == elt.textContent)
						{
							link = links[i];
						}
					}
				}

				if (link != null && link.nodeName == 'A')
				{
					oldValue = link.getAttribute('href') || '';
					oldTarget = (link.getAttribute('target') == '_blank') ? '_blank' : null;
					graph.selectNode(link);
				}
				
				var selState = graph.cellEditor.saveSelection();
				
				ui.showLinkDialog(oldValue, mxResources.get('ok'), mxUtils.bind(this, function(value, docs, linkTarget)
				{
		    		graph.cellEditor.restoreSelection(selState);

		    		if (value != null)
		    		{
		    			graph.insertLink(value, linkTarget);
					}
				}), true, oldTarget);
			}
			else if (graph.isSelectionEmpty())
			{
				this.get('insertLink').funct();
			}
			else
			{
				this.get('editLink').funct();
			}
		}
	})).isEnabled = isGraphEnabled;
	this.addAction('autosize', function()
	{
		var cells = graph.getSelectionCells();
		var model = graph.getModel();

		// Keeps the groupPadding style as the per-side gap
		// between the group bounds and its children
		function updateGroupBounds(cell)
		{
			var pad = graph.getTransparentBoundsPadding(cell);
			graph.updateGroupBounds([cell], 0, true,
				pad.n, pad.e, pad.s, pad.w);
		};

		// Shrinks nested containers bottom-up before their parent. Leaves keep
		// their size and containers whose bounds are not defined by their
		// children (tables, collapsed cells and child layouts) are skipped.
		// The bounds of transparentBounds cells are derived from their
		// children so only their descendants are updated.
		function updateNestedGroupBounds(parent)
		{
			var childCount = model.getChildCount(parent);

			for (var i = 0; i < childCount; i++)
			{
				var child = model.getChildAt(parent, i);

				if (model.isVertex(child) && model.getChildCount(child) > 0 &&
					!graph.isCellCollapsed(child) && !graph.isTable(child) &&
					!graph.isTableRow(child) && !graph.isTableCell(child) &&
					graph.getCurrentCellStyle(child)['childLayout'] == null)
				{
					updateNestedGroupBounds(child);

					if (!graph.isTransparentBounds(child))
					{
						updateGroupBounds(child);
					}
				}
			}
		};

		if (cells != null)
		{
			var arrange = graph.beginArrange();
			try
			{
				for (var i = 0; i < cells.length; i++)
				{
					var cell = cells[i];

					if (model.isVertex(cell))
					{
						if (graph.isAutosizeTextCell(cell))
						{
							graph.setCellStyles('autosizeText', null, [cell]);
						}

						if (model.getChildCount(cell) > 0)
						{
							if (!graph.isCellCollapsed(cell) && !graph.isTable(cell) &&
								graph.getCurrentCellStyle(cell)['childLayout'] == null)
							{
								updateNestedGroupBounds(cell);
							}

							updateGroupBounds(cell);
						}
						else
						{
							graph.updateCellSize(cell);
						}
					}
				}
			}
			finally
			{
				graph.endArrange(arrange);
			}
		}
	}, null, null, Editor.ctrlKey + '+' + Editor.shiftKey + '+Y');
	this.addAction('snapToGrid', function()
	{
		graph.snapCellsToGrid(graph.getSelectionCells(), graph.gridSize);
	});
	this.addAction('formattedText', function()
	{
    	graph.stopEditing();

		var style = graph.getCommonStyle(graph.getSelectionCells());
		var value = (mxUtils.getValue(style, 'html', '0') == '1') ? null : '1';
		
		graph.getModel().beginUpdate();
		try
		{
			var cells = graph.getEditableCells(graph.getSelectionCells());
			
			for (var i = 0; i < cells.length; i++)
			{
				var state = graph.getView().getState(cells[i]);
				
				if (state != null)
				{
					var html = mxUtils.getValue(state.style, 'html', '0');
					
					if (html == '1' && value == null)
			    	{
						graph.removeTextStyleForCell(state.cell);
						graph.setCellStyles('html', value, [cells[i]]);
			    	}
					else if (html == '0' && value == '1')
			    	{
			    		// Converts HTML tags to text
			    		var label = mxUtils.htmlEntities(graph.convertValueToString(state.cell), false);
			    		
			    		if (mxUtils.getValue(state.style, 'nl2Br', '1') != '0')
						{
							// Converts newlines in plain text to breaks in HTML
							// to match the plain text output
			    			label = label.replace(/\n/g, '<br/>');
						}
			    		
			    		graph.cellLabelChanged(state.cell, Graph.sanitizeHtml(label));
			    		graph.setCellStyles('html', value, [cells[i]]);
			    	}
				}
			}

			ui.fireEvent(new mxEventObject('styleChanged', 'keys', ['html'],
				'values', [(value != null) ? value : '0'], 'cells', cells));
		}
		finally
		{
			graph.getModel().endUpdate();
		}
	});
	this.addAction('wordWrap', function()
	{
    	var state = graph.getView().getState(graph.getSelectionCell());
    	var value = 'wrap';
    	
		graph.stopEditing();
    	
    	if (state != null && state.style[mxConstants.STYLE_WHITE_SPACE] == 'wrap')
    	{
    		value = null;
    	}

       	graph.setCellStyles(mxConstants.STYLE_WHITE_SPACE, value);
	});
	this.addAction('rotation', function()
	{
		var value = '0';
    	var state = graph.getView().getState(graph.getSelectionCell());
    	
    	if (state != null)
    	{
    		value = state.style[mxConstants.STYLE_ROTATION] || value;

			// A stored negative angle as the same turn between 0 and 360, and
			// one that is not a finite number (eg. Infinity) as it is
			if (isFinite(parseFloat(value)))
			{
				value = String(mxUtils.normalizeAngle(parseFloat(value)));
			}
    	}

		var dlg = new FilenameDialog(ui, value, mxResources.get('apply'), function(newValue)
		{
			// Only a finite angle is applied (as in Edit Geometry), so that a
			// rotation that is not one (eg. Infinity of a crafted file, shown as
			// it is) stays as it is and no other text gets into the style
			if (newValue != null && isFinite(parseFloat(newValue)))
			{
				// Stored between 0 and 360 by setCellRotation, which gets the
				// value as typed, so that the children of a group are turned
				// by -30 for -30 as before, not by 330 (see setCellRotation)
				var stored = mxUtils.normalizeAngle(parseFloat(newValue));

				// Rotates group children as a rigid body (see setCellRotation)
				var cells = graph.getSelectionCells();

				graph.getModel().beginUpdate();
				try
				{
					for (var i = 0; i < cells.length; i++)
					{
						graph.setCellRotation(cells[i], newValue);
					}

					// Same event as the rotation in the format panel
					ui.fireEvent(new mxEventObject('styleChanged', 'keys',
						[mxConstants.STYLE_ROTATION], 'values', [stored],
						'cells', cells));
				}
				finally
				{
					graph.getModel().endUpdate();
				}
			}
		}, mxResources.get('enterValue') + ' (' + mxResources.get('rotation') + ' 0-360)');
		
		ui.showDialog(dlg.container, 375, 80, true, true);
		dlg.init();
	});
	// View actions
	this.addAction('resetView', function()
	{
		ui.setFitWindowEnabled(false);
		graph.zoomTo(1);
		ui.resetScrollbars();
	}, null, null, 'Enter/Home');
	this.addAction('zoomIn', function(evt)
	{
		if (graph.isFastZoomEnabled())
		{
			graph.lazyZoom(true, true, ui.buttonZoomDelay);
		}
		else
		{
			graph.zoomIn();
		}
	}, null, null, Editor.ctrlKey + ' + / Ctrl+Mousewheel');
	this.addAction('zoomOut', function(evt)
	{
		if (graph.isFastZoomEnabled())
		{
			graph.lazyZoom(false, true, ui.buttonZoomDelay);
		}
		else
		{
			graph.zoomOut();
		}
	}, null, null, Editor.ctrlKey + ' - / Ctrl+Mousewheel');
	var fitWindowAction = this.addAction('fitWindow', function()
	{
		// Keeps the diagram or the pages fitted to the window if nothing
		// is selected, or stops fitting and keeps the zoom if it is already
		// fitted, and fits once otherwise or without fast rendering
		if (graph.isSelectionEmpty() && ui.isFitWindowSupported())
		{
			ui.setFitWindowEnabled(!ui.fitWindowEnabled);
		}
		else
		{
			ui.setFitWindowEnabled(false);
			ui.fitDiagramOrPages();
		}
	}, null, null, Editor.ctrlKey + '+' + Editor.shiftKey + '+H');
	fitWindowAction.setToggleAction(true);
	fitWindowAction.setSelectedCallback(function() { return ui.fitWindowEnabled; });
	this.addAction('fitPage', mxUtils.bind(this, function()
	{
		ui.setFitWindowEnabled(false);

		if (graph.pageVisible)
		{
			graph.fitPages(1);
		}
		else
		{
			this.get('pageView').funct();
		}
	}), null, null, Editor.ctrlKey + '+J');
	this.addAction('fitTwoPages', mxUtils.bind(this, function()
	{
		ui.setFitWindowEnabled(false);

		if (graph.pageVisible)
		{
			graph.fitPages(2);
		}
		else
		{
			this.get('pageView').funct();
		}
	}), null, null, Editor.ctrlKey + '+' + Editor.shiftKey + '+J');
	this.addAction('fitPageWidth', mxUtils.bind(this, function()
	{
		ui.setFitWindowEnabled(false);

		if (graph.pageVisible)
		{
			graph.fitPages(1, true);
		}
		else
		{
			this.get('pageView').funct();
		}
	}));
	this.put('customZoom', new Action('custom' + '...', mxUtils.bind(this, function()
	{
		var dlg = new FilenameDialog(this.editorUi, parseInt(graph.getView().getScale() * 100),
			mxResources.get('apply'), mxUtils.bind(this, function(newValue)
		{
			var val = parseInt(newValue);
			
			if (!isNaN(val) && val > 0)
			{
				graph.zoomTo(val / 100);
			}
		}), mxResources.get('zoom') + ' (%)');
		this.editorUi.showDialog(dlg.container, 300, 80, true, true);
		dlg.init();
	}), null, null, Editor.ctrlKey + '+0'));
	this.addAction('pageScale...', mxUtils.bind(this, function()
	{
		var dlg = new FilenameDialog(this.editorUi, parseInt(graph.pageScale * 100),
			mxResources.get('apply'), mxUtils.bind(this, function(newValue)
		{
			var val = parseInt(newValue);
			
			if (!isNaN(val) && val > 0)
			{
				var change = new ChangePageSetup(ui, null, null, null, val / 100);
				change.ignoreColor = true;
				change.ignoreImage = true;
				
				graph.model.execute(change);
			}
		}), mxResources.get('pageScale') + ' (%)');
		this.editorUi.showDialog(dlg.container, 300, 80, true, true);
		dlg.init();
	}));

	// Option actions
	var action = null;
	action = this.addAction('grid', function()
	{
		graph.setGridEnabled(!graph.isGridEnabled());
		graph.defaultGridEnabled = graph.isGridEnabled();
		ui.fireEvent(new mxEventObject('gridEnabledChanged'));
	}, null, null, Editor.ctrlKey + '+' + Editor.shiftKey + '+G');
	action.setToggleAction(true);
	action.setSelectedCallback(function() { return graph.isGridEnabled(); });
	action.setEnabled(false);
	
	action = this.addAction('guides', function()
	{
		graph.graphHandler.guidesEnabled = !graph.graphHandler.guidesEnabled;
		ui.fireEvent(new mxEventObject('guidesEnabledChanged'));
	});
	action.setToggleAction(true);
	action.setSelectedCallback(function() { return graph.graphHandler.guidesEnabled; });
	action.setEnabled(false);
	
	action = this.addAction('animations', function()
	{
		Editor.enableAnimations = !Editor.enableAnimations;
		ui.fireEvent(new mxEventObject('enableAnimationsChanged'));
	});
	action.setToggleAction(true);
	action.setSelectedCallback(function() { return Editor.enableAnimations; });
	
	action = this.addAction('tooltips', function()
	{
		graph.tooltipHandler.setEnabled(!graph.tooltipHandler.isEnabled());
		ui.fireEvent(new mxEventObject('tooltipsEnabledChanged'));
	});
	action.setToggleAction(true);
	action.setSelectedCallback(function() { return graph.tooltipHandler.isEnabled(); });
	
	action = this.addAction('zoomWheel', function()
	{
		Graph.zoomWheel = !Graph.zoomWheel;
		ui.fireEvent(new mxEventObject('zoomWheelChanged'));
	});
	action.setToggleAction(true);
	action.setSelectedCallback(function() { return Graph.zoomWheel; });

	// The Hand tool where it is offered (EditorUi.isHandToolEnabled, Simple
	// and Fusion): a drag pans and the mouse changes nothing (see
	// EditorUi.setPanMode; the app makes Fusion's Read-only of the window,
	// diagramly/EditorUi.js)
	action = this.addAction('handTool', function()
	{
		ui.setPanMode(!ui.isPanMode());
	}, null, null, 'H');
	action.setToggleAction(true);
	action.setSelectedCallback(function() { return ui.isPanMode(); });
	action.isEnabled = function() { return ui.isHandToolEnabled(); };

	// Select next to the Hand tool where it is offered: it leaves the Hand
	// tool and ends drawing, as Select of the tool pill of Fusion and of the
	// top bar of Simple do, with the key V of other editors (the driver, 25
	// November 2026: Interact showed H and Select no key; see
	// EditorUi.createKeyHandler). On while neither the Hand tool nor a tool
	// of Draw is on.
	action = this.put('selectTool', new Action('select', function()
	{
		ui.setPanMode(false);
		ui.stopDrawing();
	}, null, null, 'V'));
	action.setToggleAction(true);
	action.setSelectedCallback(function() { return !ui.isPanMode() && !ui.isDrawing(); });
	action.isEnabled = function() { return ui.isHandToolEnabled(); };

	action = this.addAction('collapseExpand', function()
	{
		var change = new ChangePageSetup(ui);
		change.ignoreColor = true;
		change.ignoreImage = true;
		change.foldingEnabled = !graph.foldingEnabled;
		
		graph.model.execute(change);
	});
	action.setToggleAction(true);
	action.setSelectedCallback(function() { return graph.foldingEnabled; });
	action.isEnabled = isGraphEnabled;
	action = this.addAction('pageView', mxUtils.bind(this, function()
	{
		var value = !graph.pageVisible;

		// Replaces the preserved original value so that an explicit toggle
		// is serialized even where a URL parameter or inline embed mode has
		// forced the loaded state (see Editor.setGraphXml/getGraphXml)
		if (ui.editor.savedGraphState != null &&
			ui.editor.savedGraphState.page != null)
		{
			ui.editor.savedGraphState.page = (value) ? '1' : '0';
		}

		// Page view is persisted with the file but does not go through the
		// model so the editor must be marked as modified explicitly (embed
		// mode only saves on exit if the editor is modified)
		ui.editor.setModified(true);
		ui.setPageVisible(value);
	}));
	action.setToggleAction(true);
	action.setSelectedCallback(function() { return graph.pageVisible; });
	action = this.addAction('connectionArrows', function()
	{
		graph.connectionArrowsEnabled = !graph.connectionArrowsEnabled;
		ui.fireEvent(new mxEventObject('connectionArrowsChanged'));
	}, null, null,  Editor.altKey + '+' + Editor.shiftKey + '+A');
	action.setToggleAction(true);
	action.setSelectedCallback(function() { return graph.connectionArrowsEnabled; });
	action = this.addAction('connectionPoints', function()
	{
		graph.setConnectable(!graph.connectionHandler.isEnabled());
		ui.fireEvent(new mxEventObject('connectionPointsChanged'));
	}, null, null,  Editor.altKey + '+' + Editor.shiftKey + '+O');
	action.setToggleAction(true);
	action.setSelectedCallback(function() { return graph.connectionHandler.isEnabled(); });
	action = this.addAction('autosave', function()
	{
		ui.editor.setAutosave(!ui.editor.autosave);
	});
	action.setToggleAction(true);
	action.setSelectedCallback(function() { return ui.editor.autosave; });
	action.isEnabled = isGraphEnabled;
	action.visible = false;
	
	// Help actions
	this.addAction('help', function()
	{
		var ext = '';
		
		if (mxResources.isLanguageSupported(mxClient.language))
		{
			ext = '_' + mxClient.language;
		}
		
		graph.openLink(RESOURCES_PATH + '/help' + ext + '.html');
	});
	
	var showingAbout = false;

	var aboutAction = new Action('about', function()
	{
		if (!showingAbout)
		{
			ui.showDialog(new AboutDialog(ui).container, 320, 280, true, true, function()
			{
				showingAbout = false;
			});
			
			showingAbout = true;
		}
	});

	aboutAction.getTitle = function()
	{
		return mxResources.get('about') + ' Graph Editor...';
	};
	
	this.put('about', aboutAction);

	// Font style actions
	var toggleFontStyle = mxUtils.bind(this, function(key, style, fn, shortcut)
	{
		return this.addAction(key, function()
		{
			if (fn != null && graph.cellEditor.isContentEditing())
			{
				fn();
			}
			else
			{
				graph.stopEditing(false);
				
				graph.getModel().beginUpdate();
				try
				{
					var cells = graph.getEditableCells(graph.getSelectionCells());
					graph.toggleCellStyleFlags(mxConstants.STYLE_FONTSTYLE, style, cells);
					
					// Removes bold and italic tags and CSS styles inside labels
					if ((style & mxConstants.FONT_BOLD) == mxConstants.FONT_BOLD)
					{
						graph.updateLabelElements(cells, function(elt)
						{
							elt.style.fontWeight = null;
							
							if (elt.nodeName == 'B')
							{
								graph.replaceElement(elt);
							}
						});
					}
					else if ((style & mxConstants.FONT_ITALIC) == mxConstants.FONT_ITALIC)
					{
						graph.updateLabelElements(cells, function(elt)
						{
							elt.style.fontStyle = null;
							
							if (elt.nodeName == 'I')
							{
								graph.replaceElement(elt);
							}
						});
					}
					else if ((style & mxConstants.FONT_UNDERLINE) == mxConstants.FONT_UNDERLINE)
					{
						graph.updateLabelElements(cells, function(elt)
						{
							elt.style.textDecoration = null;
							
							if (elt.nodeName == 'U')
							{
								graph.replaceElement(elt);
							}
						});
					}
					
					for (var i = 0; i < cells.length; i++)
					{
						if (graph.model.getChildCount(cells[i]) == 0)
						{
							graph.autoSizeCell(cells[i], false);
						}
					}
				}
				finally
				{
					graph.getModel().endUpdate();
				}
			}
		}, null, null, shortcut);
	});
	
	toggleFontStyle('bold', mxConstants.FONT_BOLD, function() { document.execCommand('bold', false, null); }, Editor.ctrlKey + '+B');
	toggleFontStyle('italic', mxConstants.FONT_ITALIC, function() { document.execCommand('italic', false, null); }, Editor.ctrlKey + '+I');
	toggleFontStyle('underline', mxConstants.FONT_UNDERLINE, function() { document.execCommand('underline', false, null); }, Editor.ctrlKey + '+U');
	
	// Color actions
	this.addAction('fontColor...', function()
	{
		ui.menus.pickColor(mxConstants.STYLE_FONTCOLOR,
			'forecolor', '000000', 'default',
			graph.shapeForegroundColor, undefined,
			mxResources.get('fontColor'));
	});
	this.addAction('strokeColor...', function()
	{
		ui.menus.pickColor(mxConstants.STYLE_STROKECOLOR, null,
			null, 'default', graph.shapeForegroundColor, undefined,
			mxResources.get('strokeColor'));
	});
	this.addAction('fillColor...', function()
	{
		ui.menus.pickColor(mxConstants.STYLE_FILLCOLOR, null,
			null, 'default', graph.shapeBackgroundColor, undefined,
			mxResources.get('fillColor'));
	});
	this.addAction('gradientColor...', function()
	{
		ui.menus.pickColor(mxConstants.STYLE_GRADIENTCOLOR, null,
			null, 'default', graph.shapeForegroundColor, undefined,
			mxResources.get('gradientColor'));
	});
	this.addAction('backgroundColor...', function()
	{
		ui.menus.pickColor(mxConstants.STYLE_LABEL_BACKGROUNDCOLOR,
			'backcolor', null, 'default', graph.shapeBackgroundColor, undefined,
			mxResources.get('backgroundColor'));
	});
	this.addAction('borderColor...', function()
	{
		ui.menus.pickColor(mxConstants.STYLE_LABEL_BORDERCOLOR,
			null, null, 'default', graph.shapeForegroundColor, undefined,
			mxResources.get('borderColor'));
	});
	
	// Format actions
	this.addAction('matchConnector', function()
	{
		if (graph.isEnabled() && !graph.isSelectionEmpty())
		{
			if (graph.isEditing())
			{
				graph.stopEditing(false);
			}

			// Reports the new styles like Paste Style (see Graph.beginArrange)
			var arrange = graph.beginArrange();
			try
			{
				graph.setLabelStyleInherited(graph.getSelectionCells());
			}
			finally
			{
				graph.endArrange(arrange);
			}
		}
	});
	this.addAction('removeFormat', function()
	{
		if (graph.isEnabled() && !graph.isSelectionEmpty() && !graph.isEditing())
		{
			graph.getModel().beginUpdate();
			try
			{
				var cells = graph.getSelectionCells();

				for (var i = 0; i < cells.length; i++)
				{
					graph.removeTextStyleForCell(cells[i], true);
				}
			}
			finally
			{
				graph.getModel().endUpdate();
			}
		}
	});
	this.addAction('vertical', function()
	{
		var cells = graph.getEditableCells(graph.getSelectionCells());

		if (cells.length > 0)
		{
			// Table rows and cells keep the side of their title region
			var value = (mxUtils.getValue(graph.getCurrentCellStyle(cells[0]),
				mxConstants.STYLE_HORIZONTAL, true)) ? 0 : 1;
			graph.setTitleTextHorizontal(cells, value == 1);
			ui.fireEvent(new mxEventObject('styleChanged', 'keys', [mxConstants.STYLE_HORIZONTAL],
				'values', [value], 'cells', graph.getSelectionCells()));
		}
	});
	this.addAction('shadow', function() { ui.menus.toggleStyle(mxConstants.STYLE_SHADOW); });
	this.addAction('solid', function()
	{
		graph.getModel().beginUpdate();
		try
		{
			graph.setCellStyles(mxConstants.STYLE_DASHED, null);
			graph.setCellStyles(mxConstants.STYLE_DASH_PATTERN, null);
			ui.fireEvent(new mxEventObject('styleChanged', 'keys', [mxConstants.STYLE_DASHED, mxConstants.STYLE_DASH_PATTERN],
				'values', [null, null], 'cells', graph.getSelectionCells()));
		}
		finally
		{
			graph.getModel().endUpdate();
		}
	});
	this.addAction('dashed', function()
	{
		graph.getModel().beginUpdate();
		try
		{
			graph.setCellStyles(mxConstants.STYLE_DASHED, '1');
			graph.setCellStyles(mxConstants.STYLE_DASH_PATTERN, null);
			ui.fireEvent(new mxEventObject('styleChanged', 'keys', [mxConstants.STYLE_DASHED, mxConstants.STYLE_DASH_PATTERN],
				'values', ['1', null], 'cells', graph.getSelectionCells()));
		}
		finally
		{
			graph.getModel().endUpdate();
		}
	});
	this.addAction('dotted', function()
	{
		graph.getModel().beginUpdate();
		try
		{
			graph.setCellStyles(mxConstants.STYLE_DASHED, '1');
			graph.setCellStyles(mxConstants.STYLE_DASH_PATTERN, '1 4');
			ui.fireEvent(new mxEventObject('styleChanged', 'keys', [mxConstants.STYLE_DASHED, mxConstants.STYLE_DASH_PATTERN],
				'values', ['1', '1 4'], 'cells', graph.getSelectionCells()));
		}
		finally
		{
			graph.getModel().endUpdate();
		}
	});
	this.addAction('sharp', function()
	{
		graph.getModel().beginUpdate();
		try
		{
			graph.setCellStyles(mxConstants.STYLE_ROUNDED, '0');
			graph.setCellStyles(mxConstants.STYLE_CURVED, '0');
			ui.fireEvent(new mxEventObject('styleChanged', 'keys', [mxConstants.STYLE_ROUNDED, mxConstants.STYLE_CURVED],
					'values', ['0', '0'], 'cells', graph.getSelectionCells()));
		}
		finally
		{
			graph.getModel().endUpdate();
		}
	});
	this.addAction('rounded', function()
	{
		graph.getModel().beginUpdate();
		try
		{
			graph.setCellStyles(mxConstants.STYLE_ROUNDED, '1');
			graph.setCellStyles(mxConstants.STYLE_CURVED, '0');
			ui.fireEvent(new mxEventObject('styleChanged', 'keys', [mxConstants.STYLE_ROUNDED, mxConstants.STYLE_CURVED],
					'values', ['1', '0'], 'cells', graph.getSelectionCells()));
		}
		finally
		{
			graph.getModel().endUpdate();
		}
	});
	this.addAction('toggleRounded', function()
	{
		if (!graph.isSelectionEmpty() && graph.isEnabled())
		{
			graph.getModel().beginUpdate();
			try
			{
				var cells = graph.getSelectionCells();
	    		var style = graph.getCurrentCellStyle(cells[0]);
	    		var value = (mxUtils.getValue(style, mxConstants.STYLE_ROUNDED, '0') == '1') ? '0' : '1';
	    		
				graph.setCellStyles(mxConstants.STYLE_ROUNDED, value);
				graph.setCellStyles(mxConstants.STYLE_CURVED, null);
				graph.setCellStyles('roundedPerimeter', (value == '1') ? '1' : null,
					graph.getModel().filterCells(cells, function(cell)
					{
						return graph.getModel().isVertex(cell);
					}));
				ui.fireEvent(new mxEventObject('styleChanged', 'keys', [mxConstants.STYLE_ROUNDED, mxConstants.STYLE_CURVED],
						'values', [value, '0'], 'cells', graph.getSelectionCells()));
			}
			finally
			{
				graph.getModel().endUpdate();
			}
		}
	});
	this.addAction('curved', function()
	{
		graph.getModel().beginUpdate();
		try
		{
			graph.setCellStyles(mxConstants.STYLE_ROUNDED, '0');
			graph.setCellStyles(mxConstants.STYLE_CURVED, '1');
			ui.fireEvent(new mxEventObject('styleChanged', 'keys', [mxConstants.STYLE_ROUNDED, mxConstants.STYLE_CURVED],
					'values', ['0', '1'], 'cells', graph.getSelectionCells()));
		}
		finally
		{
			graph.getModel().endUpdate();
		}
	});
	this.addAction('collapsible', function()
	{
		var state = graph.view.getState(graph.getSelectionCell());
		var value = '1';
		
		if (state != null && graph.getFoldingImage(state) != null)
		{
			value = '0';	
		}
		
		graph.setCellStyles('collapsible', value);
		ui.fireEvent(new mxEventObject('styleChanged', 'keys', ['collapsible'],
				'values', [value], 'cells', graph.getSelectionCells()));
	});
	this.addAction('editStyle...', mxUtils.bind(this, function()
	{
		var cells = graph.getEditableCells(graph.getSelectionCells());
		
		if (cells != null && cells.length > 0)
		{
			var model = graph.getModel();
			
	    	var dlg = new TextareaDialog(this.editorUi, mxResources.get('editStyle') + ':',
	    		model.getStyle(cells[0]) || '', function(newValue)
			{
	    		if (newValue != null)
				{
					// Reports the new styles like an arrange action (see
					// Graph.beginArrange), eg. a new rotation moves the
					// connection points of the shape
					var arrange = graph.beginArrange();
					try
					{
						graph.setCellStyle(mxUtils.trim(newValue), cells);
					}
					finally
					{
						graph.endArrange(arrange);
					}
				}
			}, null, null, 400, 220);
			var size = this.editorUi.layoutEditStyleDialog(dlg, cells);
			this.editorUi.showDialog(dlg.container, size.width, size.height, true, true, null, null, null,
				size.minSize, null, size.key);
			dlg.init();
		}
	}), null, null, Editor.ctrlKey + '+E');
	this.addAction('setAsDefaultStyle', function()
	{
		if (graph.isEnabled() && !graph.isSelectionEmpty())
		{
			ui.setDefaultStyle(graph.getSelectionCell());
		}
	}, null, null, Editor.ctrlKey + '+' + Editor.shiftKey + '+D');
	this.addAction('clearDefaultStyle', function()
	{
		if (graph.isEnabled())
		{
			ui.clearDefaultStyle();
		}
	}, null, null, Editor.ctrlKey + '+' + Editor.shiftKey + '+R');
	this.addAction('setAsDefaultForNewConnections', function()
	{
		var cell = graph.getSelectionCell();

		if (graph.isEnabled() && graph.getSelectionCount() == 1 &&
			graph.getNewEdgeStyleSource(cell) != null)
		{
			graph.setNewEdgeStyleFromEdge(cell);
		}
	});
	this.addAction('clearDefaultForNewConnections', function()
	{
		var cells = graph.getEditableCells(graph.getSelectionCells());

		if (graph.isEnabled() && cells.length > 0)
		{
			graph.setCellStyles('newEdgeStyle', null, cells);
		}
	});
	this.addAction('addWaypoint', function()
	{
		var cell = graph.getSelectionCell();
		
		if (cell != null && graph.getModel().isEdge(cell))
		{
			var handler = editor.graph.selectionCellsHandler.getHandler(cell);
			
			if (handler instanceof mxEdgeHandler)
			{
				var dx = 0;
				var dy = 0;
				
				var parent = graph.getModel().getParent(cell);
				var pgeo = graph.getCellGeometry(parent);
				
				while (graph.getModel().isVertex(parent) && pgeo != null)
				{
					dx += pgeo.x;
					dy += pgeo.y;
					
					parent = graph.getModel().getParent(parent);
					pgeo = graph.getCellGeometry(parent);
				}

				var pt = graph.popupMenuHandler.getTriggerPoint();
				var x = Math.round(graph.snap(pt.x - dx));
				var y = Math.round(graph.snap(pt.y - dy));
				handler.addPointAt(handler.state, x, y);
			}
		}
	});
	this.addAction('addConnectionPoint', function()
	{
		var cell = graph.getSelectionCell();

		if (cell != null && graph.isEnabled() && !graph.isCellLocked(cell))
		{
			var pt = graph.popupMenuHandler.getTriggerPoint();
			var constraint = graph.getConnectionConstraintForPoint(
				graph.view.getState(cell), pt.x, pt.y);

			if (constraint != null)
			{
				graph.addConnectionConstraint(cell, constraint);
			}
		}
	});
	this.addAction('removeWaypoint', function()
	{
		// TODO: Action should run with "this" set to action
		var rmWaypointAction = ui.actions.get('removeWaypoint');
		
		if (rmWaypointAction.handler != null)
		{
			// NOTE: Popupevent handled and action updated in Menus.createPopupMenu
			rmWaypointAction.handler.removePoint(rmWaypointAction.handler.state, rmWaypointAction.index);
		}
	});
	this.addAction('clearAnchors', function()
	{
		var cells = graph.getSelectionCells();

		if (cells != null)
		{
			cells = graph.getEditableCells(graph.addAllEdges(cells));
			
			graph.getModel().beginUpdate();
			try
			{
				for (var i = 0; i < cells.length; i++)
				{
					var cell = cells[i];
					
					if (graph.getModel().isEdge(cell))
					{
						graph.setCellStyles(mxConstants.STYLE_EXIT_X, null, [cell]);
						graph.setCellStyles(mxConstants.STYLE_EXIT_Y, null, [cell]);
						graph.setCellStyles(mxConstants.STYLE_ENTRY_X, null, [cell]);
						graph.setCellStyles(mxConstants.STYLE_ENTRY_Y, null, [cell]);
					}
				}
			}
			finally
			{
				graph.getModel().endUpdate();
			}
		}
	});
	this.addAction('clearWaypoints', function()
	{
		var cells = graph.getSelectionCells();

		if (cells != null)
		{
			cells = graph.getEditableCells(graph.addAllEdges(cells));
			
			graph.getModel().beginUpdate();
			try
			{
				for (var i = 0; i < cells.length; i++)
				{
					var cell = cells[i];
					
					if (graph.getModel().isEdge(cell))
					{
						var geo = graph.getCellGeometry(cell);

						// Keeps the labels where they are (see resetLabelPositions)
						if (geo != null && geo.points != null)
						{
							geo = geo.clone();
							geo.points = null;
							graph.getModel().setGeometry(cell, geo);
						}

						// Reverts a converted self-loop to its default routing
						graph.setCellStyles('innerLoopWaypoints', null, [cell]);
					}
				}
			}
			finally
			{
				graph.getModel().endUpdate();
			}
		}
	}, null, null,  Editor.altKey + '+' + Editor.shiftKey + '+R');
	// Bundle and Unbundle are enabled only for a selection they change, so the
	// menus and the search show them disabled otherwise (as in Fusion before
	// they came to every theme, the driver, 19 November 2026): Bundle for two
	// or more connectors that it ties
	action = this.addAction('bundle', function()
	{
		var tie = graph.bundleEdges(graph.getSelectionCells());

		if (tie != null)
		{
			graph.setSelectionCell(tie);
		}
	});
	action.isEnabled = function()
	{
		var cells = graph.getSelectionCells();
		var edges = 0;

		// The connectors that bundleEdges ties (not locked, with a route)
		for (var i = 0; i < cells.length && edges < 2; i++)
		{
			if (graph.canBundleEdge(cells[i]))
			{
				edges++;
			}
		}

		return Action.prototype.isEnabled.apply(this, arguments) &&
			graph.isEnabled() && edges > 1;
	};
	action = this.addAction('unbundle', function()
	{
		graph.unbundleCells(graph.getSelectionCells());
	});
	action.isEnabled = function()
	{
		return Action.prototype.isEnabled.apply(this, arguments) &&
			graph.isEnabled() && graph.hasTies(graph.getSelectionCells());
	};
	// Selects the connectors of the selected ties, like a double click on a tie
	action = this.addAction('selectTiedEdges', function()
	{
		var cells = graph.getSelectionCells();
		var seen = new mxDictionary();
		var result = [];

		for (var i = 0; i < cells.length; i++)
		{
			if (graph.isTie(cells[i]))
			{
				var members = graph.getTieMembers(cells[i].id);

				for (var j = 0; j < members.length; j++)
				{
					if (seen.get(members[j]) == null && graph.view.getState(members[j]) != null)
					{
						seen.put(members[j], true);
						result.push(members[j]);
					}
				}
			}
		}

		if (result.length > 0)
		{
			graph.setSelectionCells(result);
		}
	});
	action.isEnabled = function()
	{
		var cells = graph.getSelectionCells();
		var tie = false;

		for (var i = 0; i < cells.length && !tie; i++)
		{
			tie = graph.isTie(cells[i]);
		}

		return Action.prototype.isEnabled.apply(this, arguments) &&
			graph.isEnabled() && tie;
	};
	this.addAction('resetLabelPositions', function()
	{
		var cells = graph.getSelectionCells();

		if (cells != null)
		{
			var model = graph.getModel();
			cells = graph.getEditableCells(graph.addAllEdges(cells));

			// Moves the label of an edge to the center of the edge and the label
			// cells of an edge onto the edge at their position along it, which is
			// where new labels and the labels of the edge templates are placed.
			// Sized vertices in edges keep the offset that centers them.
			var resetLabel = function(cell, center)
			{
				var geo = model.getGeometry(cell);

				if (geo != null && (center || geo.relative) &&
					((center && geo.x != 0) || geo.y != 0 ||
					(geo.offset != null && (geo.offset.x != 0 ||
					geo.offset.y != 0))))
				{
					geo = geo.clone();
					geo.x = (center) ? 0 : geo.x;
					geo.y = 0;
					geo.offset = null;
					model.setGeometry(cell, geo);
				}
			};

			// Label cells are vertices (see Graph.beginArrange)
			var arrange = graph.beginArrange();
			try
			{
				for (var i = 0; i < cells.length; i++)
				{
					var cell = cells[i];

					if (model.isEdge(cell))
					{
						resetLabel(cell, true);

						for (var j = 0; j < model.getChildCount(cell); j++)
						{
							var child = model.getChildAt(cell, j);

							if (graph.isEdgeLabelCell(child) && graph.isCellEditable(child))
							{
								resetLabel(child, false);
							}
						}
					}
					else if (graph.isEdgeLabelCell(cell))
					{
						resetLabel(cell, false);
					}
				}
			}
			finally
			{
				graph.endArrange(arrange);
			}
		}
	});
	action = this.addAction('subscript', mxUtils.bind(this, function()
	{
	    if (graph.cellEditor.isContentEditing())
	    {
			document.execCommand('subscript', false, null);
		}
	}), null, null, Editor.ctrlKey + '+,');
	action = this.addAction('superscript', mxUtils.bind(this, function()
	{
	    if (graph.cellEditor.isContentEditing())
	    {
			document.execCommand('superscript', false, null);
		}
	}), null, null, Editor.ctrlKey + '+.');

	// Steps the font size of each selected cell and of the parts of its label
	function stepFontSize(delta)
	{
		if (!graph.isSelectionEmpty())
		{
			var arrange = graph.beginArrange();
			try
			{
				var cells = graph.getEditableCells(graph.getSelectionCells());

				graph.changeFontSize(cells, function(size)
				{
					return Math.min(999, Math.max(1, size + delta));
				});

				for (var i = 0; i < cells.length; i++)
				{
					if (graph.model.getChildCount(cells[i]) == 0)
					{
						graph.autoSizeCell(cells[i], false);
					}
				}
			}
			finally
			{
				graph.endArrange(arrange);
			}
		}
	};

	action = this.addAction('decreaseFontSize', function()
	{
		stepFontSize(-1);
	}, null, null, Editor.ctrlKey + '+' + Editor.shiftKey + ' - (Numpad)');
	action = this.addAction('increaseFontSize', function()
	{
		stepFontSize(1);
	}, null, null, Editor.ctrlKey + '+' + Editor.shiftKey + ' + (Numpad)');

	function applyClipPath(cell, clipPath, width, height, graph)
	{
		graph.getModel().beginUpdate();
		try
		{
			var geo = graph.getCellGeometry(cell);
				
			if (geo != null && width && height) //Comparing the ratio mostly will fail since it's float
			{
				var scale = width / height;
				geo = geo.clone();

				if (scale > 1)
				{
					geo.height = geo.width / scale;
				}
				else
				{
					geo.width = geo.height * scale;
				}

				graph.getModel().setGeometry(cell, geo);
			}

			graph.setCellStyles(mxConstants.STYLE_CLIP_PATH, clipPath, [cell]); //Set/unset clipPath
			graph.setCellStyles(mxConstants.STYLE_ASPECT, 'fixed', [cell]);
		}
		finally
		{
			graph.getModel().endUpdate();
		}
	};

	this.addAction('image...', function()
	{
		if (graph.isEnabled() && !graph.isCellLocked(graph.getDefaultParent()))
		{
			var title = mxResources.get('image') + ' (' + mxResources.get('url') + '):';
	    	var state = graph.getView().getState(graph.getSelectionCell());
	    	var value = '', clipPath = null;
	    	
	    	if (state != null)
	    	{
	    		value = graph.getStyleValueForEditing(state.cell, mxConstants.STYLE_IMAGE,
					state.style[mxConstants.STYLE_IMAGE]) || value;
				clipPath = state.style[mxConstants.STYLE_CLIP_PATH] || clipPath;
		    }
	    	
	    	var selectionState = graph.cellEditor.saveSelection();
	    	
	    	ui.showImageDialog(title, value, function(newValue, w, h, clipPath, cW, cH)
			{
	    		// Inserts image into HTML text
	    		if (graph.cellEditor.isContentEditing())
	    		{
	    			graph.cellEditor.restoreSelection(selectionState);
	    			graph.insertImage(newValue, w, h);
	    		}
	    		else
	    		{
					var cells = graph.getSelectionCells();
					
					if (newValue != null && (newValue.length > 0 || cells.length > 0))
					{
						var select = null;
						
						graph.getModel().beginUpdate();
			        	try
			        	{
			        		// Inserts new cell if no cell is selected
			    			if (cells.length == 0)
			    			{
			    				cells = [graph.insertVertex(graph.getDefaultParent(), null, '', 0, 0, w, h,
			    					'shape=image;imageAspect=0;aspect=fixed;verticalLabelPosition=bottom;verticalAlign=top;')];
			    				var pt = graph.getCenterInsertPoint(graph.getBoundingBoxFromGeometry(cells, true));
								cells[0].geometry.x = pt.x;
			            	    cells[0].geometry.y = pt.y;

								if (clipPath != null)
								{
			            	    	applyClipPath(cells[0], clipPath, cW, cH, graph);
								}
								
			    				select = cells;
		            	    	graph.fireEvent(new mxEventObject('cellsInserted', 'cells', select));
			    			}
			    			
			        		graph.setCellStyles(mxConstants.STYLE_IMAGE, (newValue.length > 0) ? newValue : null, cells);
							
			        		// Sets shape only if not already shape with image (label or image)
			        		var style = graph.getCurrentCellStyle(cells[0]);
			        		
			        		if (style[mxConstants.STYLE_SHAPE] != 'image' && style[mxConstants.STYLE_SHAPE] != 'label')
			        		{
			        			graph.setCellStyles(mxConstants.STYLE_SHAPE, 'image', cells);
			        		}
			        		else if (newValue.length == 0)
			        		{
			        			graph.setCellStyles(mxConstants.STYLE_SHAPE, null, cells);
			        		}

							if (clipPath == null)
							{
								graph.setCellStyles(mxConstants.STYLE_CLIP_PATH, null, cells); //Reset clip path
							}
				        	
							if (w != null && h != null)
							{
								for (var i = 0; i < cells.length; i++)
								{
									var cell = cells[i];

									if (graph.getCurrentCellStyle(cell)['expand'] != '0')
									{
										var geo = graph.getModel().getGeometry(cell);
										
										if (geo != null)
										{
											geo = geo.clone();
											geo.width = w;
											geo.height = h;
											graph.getModel().setGeometry(cell, geo);
										}
									}

									if (clipPath != null)
									{
										applyClipPath(cell, clipPath, cW, cH, graph);
									}
								}
							}
			        	}
			        	finally
			        	{
			        		graph.getModel().endUpdate();
			        	}
			        	
			        	if (select != null)
			        	{
			        		graph.setSelectionCells(select);
			        		graph.scrollCellToVisible(select[0]);
			        	}
					}
		    	}
			}, graph.cellEditor.isContentEditing(), !graph.cellEditor.isContentEditing(), true, clipPath);
		}
	}).isEnabled = isGraphEnabled;
	
	this.addAction('crop...', function()
	{
		var cell = graph.getSelectionCell();

		if (graph.isEnabled() && !graph.isCellLocked(graph.getDefaultParent()) && cell != null)
		{
			var style = graph.getCurrentCellStyle(cell);

	    	var value = style[mxConstants.STYLE_IMAGE], shape = style[mxConstants.STYLE_SHAPE];
	    	
			if (!value || shape != 'image')
			{
				return; //Can only process an existing image
			}
			
			var dlg = new CropImageDialog(ui, value, style[mxConstants.STYLE_CLIP_PATH], function(clipPath, width, height)
	    	{
				applyClipPath(cell, clipPath, width, height, graph);
	    	});
	    	
	    	// The dialog has its size (its layout can change it)
	    	ui.showDialog(dlg.container, (dlg.width !== undefined) ? dlg.width : 380,
				(dlg.height !== undefined) ? dlg.height : 390, true, true, null, null, null,
				(dlg.minSize !== undefined) ? dlg.minSize : new mxRectangle(0, 0, 440, 450));
		}
	}).isEnabled = isGraphEnabled;
	action = this.addAction('layers', mxUtils.bind(this, function()
	{
		if (this.layersWindow == null)
		{
			var saved = (ui.installWindowPersistence != null) ?
				mxSettings.getWindowState('layers') : null;
			var lx = (saved != null && saved.x != null) ? saved.x :
				document.body.offsetWidth - 280;
			var ly = (saved != null && saved.y != null) ? saved.y : 120;
			var lw = (saved != null && saved.w != null) ? saved.w : 212;
			var lh = (saved != null && saved.h != null) ? saved.h : 200;

			this.layersWindow = new LayersWindow(ui, lx, ly, lw, lh);
			this.layersWindow.window.addListener('show', mxUtils.bind(this, function()
			{
				ui.fireEvent(new mxEventObject('layers'));
			}));
			this.layersWindow.window.addListener('hide', function()
			{
				ui.fireEvent(new mxEventObject('layers'));
			});

			if (ui.installWindowPersistence != null)
			{
				ui.installWindowPersistence('layers', this.layersWindow);

				if (saved != null)
				{
					ui.restoreWindowState('layers', this.layersWindow);
				}
			}

			this.layersWindow.window.setVisible(true);

			ui.fireEvent(new mxEventObject('layers'));

			this.layersWindow.init();
		}
		else
		{
			this.layersWindow.window.setVisible(!this.layersWindow.window.isVisible());
		}
	}), null, null, Editor.ctrlKey + '+' + Editor.shiftKey + '+L');
	action.setToggleAction(true);
	action.setSelectedCallback(mxUtils.bind(this, function() { return this.layersWindow != null && this.layersWindow.window.isVisible(); }));
	action = this.addAction('format', mxUtils.bind(this, function()
	{
		ui.toggleFormatPanel();
	}), null, null, Editor.ctrlKey + '+' + Editor.shiftKey + '+P');
	action.setToggleAction(true);
	action.setSelectedCallback(mxUtils.bind(this, function() { return ui.isFormatPanelVisible(); }));
	this.addAction('searchActions', function()
	{
		if (ui.isOmniboxEnabled())
		{
			ui.showOmnibox();
		}
	}, null, null, Editor.ctrlKey + '+' + Editor.altKey + '+P').isEnabled = function()
	{
		return ui.isOmniboxEnabled();
	};
	action = this.addAction('outline', mxUtils.bind(this, function()
	{
		if (this.outlineWindow == null)
		{
			var saved = (ui.installWindowPersistence != null) ?
				mxSettings.getWindowState('outline') : null;
			var ox = (saved != null && saved.x != null) ? saved.x :
				document.body.offsetWidth - 260;
			var oy = (saved != null && saved.y != null) ? saved.y : 100;
			var ow = (saved != null && saved.w != null) ? saved.w : 180;
			var oh = (saved != null && saved.h != null) ? saved.h : 180;

			this.outlineWindow = new OutlineWindow(ui, ox, oy, ow, oh);
			this.outlineWindow.window.addListener('show', mxUtils.bind(this, function()
			{
				ui.fireEvent(new mxEventObject('outline'));
			}));
			this.outlineWindow.window.addListener('hide', function()
			{
				ui.fireEvent(new mxEventObject('outline'));
			});

			if (ui.installWindowPersistence != null)
			{
				ui.installWindowPersistence('outline', this.outlineWindow);

				if (saved != null)
				{
					ui.restoreWindowState('outline', this.outlineWindow);
				}
			}

			this.outlineWindow.window.setVisible(true);

			ui.fireEvent(new mxEventObject('outline'));
		}
		else
		{
			this.outlineWindow.window.setVisible(!this.outlineWindow.window.isVisible());
		}
	}), null, null, Editor.ctrlKey + '+' + Editor.shiftKey + '+O');

	action.setToggleAction(true);
	action.setSelectedCallback(mxUtils.bind(this, function() { return this.outlineWindow != null && this.outlineWindow.window.isVisible(); }));

	// Moves the focus into the text outline when it is shown
	action = this.addAction('textOutline', mxUtils.bind(this, function()
	{
		if (this.textOutlineWindow == null)
		{
			var saved = (ui.installWindowPersistence != null) ?
				mxSettings.getWindowState('textOutline') : null;
			var tw = (saved != null && saved.w != null) ? saved.w : 280;
			var th = (saved != null && saved.h != null) ? saved.h : 360;
			var tx = (saved != null && saved.x != null) ? saved.x :
				document.body.offsetWidth - tw - 40;
			var ty = (saved != null && saved.y != null) ? saved.y : 120;

			this.textOutlineWindow = new TextOutlineWindow(ui, tx, ty, tw, th);
			this.textOutlineWindow.window.addListener('show', mxUtils.bind(this, function()
			{
				ui.fireEvent(new mxEventObject('textOutline'));
			}));
			this.textOutlineWindow.window.addListener('hide', function()
			{
				ui.fireEvent(new mxEventObject('textOutline'));
			});

			if (ui.installWindowPersistence != null)
			{
				ui.installWindowPersistence('textOutline', this.textOutlineWindow);

				if (saved != null)
				{
					ui.restoreWindowState('textOutline', this.textOutlineWindow);
				}
			}

			this.textOutlineWindow.window.setVisible(true);
		}
		else
		{
			this.textOutlineWindow.window.setVisible(!this.textOutlineWindow.window.isVisible());
		}

		if (this.textOutlineWindow.window.isVisible())
		{
			this.textOutlineWindow.focus();
		}
	}), null, null, Editor.altKey + '+' + Editor.shiftKey + '+U');

	action.setToggleAction(true);
	action.setSelectedCallback(mxUtils.bind(this, function() { return this.textOutlineWindow != null && this.textOutlineWindow.window.isVisible(); }));
};

/**
 * Registers the given action under the given name.
 */
Actions.prototype.addAction = function(key, funct, enabled, iconCls, shortcut, visible)
{
	var realKey = key;

	if (realKey.substring(realKey.length - 3) == '...')
	{
		realKey = realKey.substring(0, realKey.length - 3);
	}

	return this.put(realKey, new Action(key, funct, enabled, iconCls, shortcut, visible));
};

/**
 * Registers the given action under the given name.
 */
Actions.prototype.put = function(name, action)
{
	this.actions[name] = action;
	
	return action;
};

/**
 * Returns the action for the given name or null if no such action exists.
 */
Actions.prototype.get = function(name)
{
	return this.actions[name];
};

/**
 * Constructs a new action for the given parameters.
 */
function Action(label, funct, enabled, iconCls, shortcut, visible)
{
	mxEventSource.call(this);
	this.label = label;
	this.funct = this.createFunction(funct);
	this.enabled = (enabled != null) ? enabled : true;
	this.iconCls = iconCls;
	this.shortcut = shortcut;
	this.visible = (visible != null) ? visible : true;
};

// Action inherits from mxEventSource
mxUtils.extend(Action, mxEventSource);

/**
 * Sets the enabled state of the action and fires a stateChanged event.
 */
Action.prototype.getTitle = function()
{
	var title = this.label;
	
	if (title.substring(title.length - 3) == '...')
	{
		title = title.substring(0, title.length - 3);
		title = mxResources.get(title) + '...';
	}
	else
	{
		title = mxResources.get(title);
	}
	
	return title;
};

/**
 * Sets the enabled state of the action and fires a stateChanged event.
 */
Action.prototype.createFunction = function(funct)
{
	return funct;
};

/**
 * Sets the enabled state of the action and fires a stateChanged event.
 */
Action.prototype.setEnabled = function(value)
{
	if (this.enabled != value)
	{
		this.enabled = value;
		this.fireEvent(new mxEventObject('stateChanged',
			'attribute', 'enabled'));
	}
};

/**
 * Sets the enabled state of the action and fires a stateChanged event.
 */
Action.prototype.isEnabled = function()
{
	return this.enabled;
};

/**
 * Sets the visible state of the action and fires a stateChanged event.
 */
Action.prototype.setVisible = function(value)
{
	if (this.visible != value)
	{
		this.visible = value;
		this.fireEvent(new mxEventObject('stateChanged',
			'attribute', 'visible'));
	}
};

/**
 * Sets the enabled state of the action and fires a stateChanged event.
 */
Action.prototype.isVisible = function()
{
	return this.visible;
};

/**
 * Sets the enabled state of the action and fires a stateChanged event.
 */
Action.prototype.setToggleAction = function(value)
{
	this.toggleAction = value;
};

/**
 * Sets the enabled state of the action and fires a stateChanged event.
 */
Action.prototype.setSelectedCallback = function(funct)
{
	this.selectedCallback = funct;
};

/**
 * Sets the enabled state of the action and fires a stateChanged event.
 */
Action.prototype.isSelected = function()
{
	return this.selectedCallback();
};
