/**
 * Copyright (c) 2020-2025, JGraph Holdings Ltd
 * Copyright (c) 2020-2025, draw.io AG
 */
(function()
{
	// Adds containers
	var sidebarCreateAdvancedShapes = Sidebar.prototype.createAdvancedShapes;
	
	Sidebar.prototype.createAdvancedShapes = function()
	{
		this.setCurrentSearchEntryLibrary('general', 'advanced');
		
		var fns = sidebarCreateAdvancedShapes.apply(this, arguments);
		
		// Avoids having to bind all functions to "this"
		var sb = this;

		// Live layout containers — configs shared with Insert > Layout via
		// Menus.layoutContainers (the sidebar uses the titled transparent
		// swimlane variant, sidebarStyle). The seed cells are authored at
		// the positions the ELK layout computes: the layout can't run for
		// the thumbnail, and dropping the template then converges without
		// moving anything (the run anchors at the content's top-left, so
		// only the relative positions must match the ELK output).
		// nodes = [label, x, y]; edges = index pairs.
		var layoutEdgeStyle = Menus.layoutContainerEdgeStyle +
			'edgeStyle=orthogonalEdgeStyle;';

		var createLayoutContainer = function(name, title, nodes, edges)
		{
			var def = Menus.layoutContainers[name];

			// transparentBounds swimlane: the stored geometry stays pinned at
			// (0,0,0,0) — the visible box is derived from the children plus
			// groupPadding and the title bar (see Graph.getTransparentBounds).
			// The label names the container, not its layout: a layout run
			// with the container selected replaces the live layout (see
			// EditorUi.applyLayoutToSelectedContainers), so a layout-specific
			// title would go stale.
			var container = new mxCell('Layout Container',
				new mxGeometry(0, 0, 0, 0), def.sidebarStyle);
			container.vertex = true;

			var vertices = [];

			for (var i = 0; i < nodes.length; i++)
			{
				var v = new mxCell(nodes[i][0], new mxGeometry(nodes[i][1],
					nodes[i][2], 100, 40), def.vertexStyle);
				v.vertex = true;
				vertices.push(container.insert(v));
			}

			for (var i = 0; i < edges.length; i++)
			{
				var e = new mxCell('', new mxGeometry(), (def.edgeStyle != null) ?
					def.edgeStyle : layoutEdgeStyle);
				e.geometry.relative = true;
				e.edge = true;
				vertices[edges[i][0]].insertEdge(e, true);
				vertices[edges[i][1]].insertEdge(e, false);
				container.insert(e);
			}

			return container;
		};

		var addLayoutContainerEntry = function(tags, title, name, nodes, edges)
		{
			return sb.addEntry(tags, function()
			{
				var def = Menus.layoutContainers[name];
				var container = createLayoutContainer(name, title, nodes, edges);

				return sb.createVertexTemplateFromCells([container],
					def.width, def.height, title, true);
			});
		};

		fns = fns.concat(
		[
			this.addDataEntry('container swimlane pool horizontal', 480, 380, 'Horizontal Pool 1',
				'1ZTLbsMgEEW/hj0Pt+o6bptNIkXKF6B4FFDBREAaO1/fsYFGaeO+1FbtAmnm3rnGHCGIqG0393Knlq4BQ8QdEbV3LqbKdjUYQzjVDRG3hHOKi/D7CZeNLt1JD238SICnwKM0e0jKyjmTxBB7k8Vw0NbIFrtZKWvnW/ABfYbqRmnTLGTv9sO2IcrNQ+lmHoI+wqr8E3shLWWHKkVVOa+Pro3S5DH8jo9rnMSen0+shy1KLtqSyMcBH6GbRDJKmcccnIXoexw56CaqNFHdJGxUgd6qHBNFlCEJ2+fsiTAWGfJl4OIV8MXAlVP2eehv4PkiGX6ZTJ/dfP73QDH+DaCqKVD874Ni1W+SupoiJf7Blbr+QVLYnl7S0Tt7aJ8A'),
			this.addDataEntry('container swimlane pool horizontal', 480, 360, 'Horizontal Pool 2',
				'1ZTRasIwFIafJvfpiZNd223eKAg+QbAHE5Y2kkRtffqdNumkrh3b2AZeFHK+c/6k/ShhIi/rpZMHtbYFGiaemcidtSGuyjpHYxhwXTDxxAA4PQxeJrpZ1+UH6bAKXwlADJykOWIkG2tNhD40JkF/1qWRFVWLfplbV6Hz1M+I7pQ2xUo29tge64PcvfbVwqHXF9z075TdoLWsiXKiyjp9sVWQJgHax4UtTVINw4lte0SfC6VJG6fPQRewnlTSoeRjibbE4BoaOesiqDgxe4zauEK9Vykm5glKH8H+PXs1TIskeVy4+CB81XoFnn1f+id6fmgGxs2kQPqXBqLmI6Iy+AVRsylRcD+imhsf/yLuYUqcuDtxMPtDcVRe79muN7iG3wA='),
			this.addDataEntry('container swimlane pool horizontal', 360, 480, 'Vertical Pool 1',
				'zZTfTsMgFIefhksN/9r1elV3syVLfAKyngwiLQsw1/r00kJd3NpEo9FdNOF8P84pfBcgVtbtyoqD3JgKNGKPiJXWGB9XdVuC1ohiVSH2gCjF4UP0aSYlQ4oPwkLjv9JAY8Or0EeIZGuMjtD5TifoTqrWognVclyWxjZgXchJoDupdLUWnTn2v3Ve7F7GamnBqTfYjmciF2gj2kBxP9oL659DEGraA+lrnTrSOcF6aGfvOqB00RWYGrztwpbUwO8zvuALluGiyHnOCdwRFoecVOVl3MXyaAxLUHuZBvMiQeEi2H9MP8sNi+R32jW7cr3ulVJMvu/7x6rotKoupfjKC6FTXvJf8MLnvNDb8dJeSPgPT9mcJ3Zznij/O0+hPL+XQ/bpOX0H'),
			this.addDataEntry('container swimlane pool vertical', 380, 480, 'Vertical Pool 2',
				'zZTNbsIwDICfJvf8dGhnuo0LSEg8QUQtEi1tkBNGy9OTNCndBpXYgYlDJftznNSfohBR1u0C5V6tbAWGiHciSrTWp6huSzCGcKorIt4I5zR8hH9MVFlfpXuJ0Ph7Gnhq+JLmAImsrTUJOt+ZDN1R10Y2IZsPYWmxAXShzgLdKm2qpezsIR7rvNx+DtkcwekTrId/Yr/QSraB0ri1l+g3oRByHoGyqE+28dLkFSPYxCPybnkGQA/tpIceZQkLsDV47MKSo668SivEa3JFFeidym3FAKVLYHfpHbWGIJu9bVlcWV5GmZyyv5u+knTX9Pz29LkhX5LvMhh/lIxiSgZ/Dhms+E8bL1M2xJNcjdkDbYR0fOr62o+X8Aw='),
			addLayoutContainerEntry('vertical tree layout', 'Vertical Tree Layout',
				'verticalTree',
				[['Root', 90, 40], ['Child 1', 20, 120], ['Child 2', 160, 120]],
				[[0, 1], [0, 2]]),
			addLayoutContainerEntry('horizontal tree layout', 'Horizontal Tree Layout',
				'horizontalTree',
				[['Root', 40, 60], ['Child 1', 180, 20], ['Child 2', 180, 100]],
				[[0, 1], [0, 2]]),
			addLayoutContainerEntry('balloon tree layout radial', 'Balloon Tree Layout',
				'balloonTree',
				[['Root', 272, 242], ['Child 1', 392, 173], ['Child 2', 272, 380],
					['Child 3', 153, 173], ['Child 1.1', 427, 40], ['Child 1.2', 525, 209],
					['Child 2.1', 370, 477], ['Child 2.2', 175, 477], ['Child 3.1', 20, 209],
					['Child 3.2', 117, 40]],
				[[0, 1], [0, 2], [0, 3], [1, 4], [1, 5], [2, 6], [2, 7], [3, 8], [3, 9]]),
			// Flow seeds list the tied siblings in the order ELK's model-order
			// tie-break places them (first Task on top / left) so a drop
			// converges without moving anything.
			addLayoutContainerEntry('vertical flow layout', 'Vertical Flow Layout',
				'verticalFlow',
				[['Start', 36.67, 40], ['Task', 20, 130], ['Task', 150, 130],
					['End', 36.67, 220]],
				[[0, 1], [0, 2], [1, 3], [2, 3]]),
			addLayoutContainerEntry('horizontal flow layout', 'Horizontal Flow Layout',
				'horizontalFlow',
				[['Start', 40, 26.67], ['Task', 190, 20], ['Task', 190, 90],
					['End', 340, 26.67]],
				[[0, 1], [0, 2], [1, 3], [2, 3]])
		]);
		
		this.setCurrentSearchEntryLibrary();

		return fns;
	};
})();
