/*
 * Copyright (c) 2006-2020, JGraph Holdings Ltd
 * 
 * This provides an indirection to make sure the mxClient.js
 * loads before the dependent classes below are loaded. This
 * is used for development mode where the JS is in separate
 * files and the mxClient.js loads other files.
 */
// CSP-POLICIES-BEGIN - this block is also evaluated on its own (with only
// mxIsElectron, urlParams, mxmeta and console defined) to deploy the CSP
// response headers, so it must stay self-contained.
if (!mxIsElectron)
{
	(function()
	{
		var hashes = 'default-src \'self\'; ' +
			'script-src %script-src% \'self\' https://viewer.diagrams.net https://apis.google.com; ';

		var directives = 'connect-src %connect-src% \'self\' https://*.draw.io https://*.diagrams.net ' +
			'https://*.googleapis.com wss://app.diagrams.net ' +
			'https://api.github.com https://raw.githubusercontent.com https://gitlab.com ' +
			'https://graph.microsoft.com https://my.microsoftpersonalcontent.com https://*.sharepoint.com https://*.sharepoint.de  ' +
			'https://*.1drv.com https://api.onedrive.com https://api.openai.com ' +
			'https://*.google.com https://fonts.gstatic.com https://fonts.googleapis.com https://api.anthropic.com; ' +
			'img-src * data: blob:; media-src * data:; font-src * data:; ' +
			// www.draw.io required for browser data migration to app.diagrams.net and
			// viewer.diagrams.net required for iframe embed preview
			'frame-src %frame-src% \'self\' https://viewer.diagrams.net https://www.draw.io https://*.google.com https://*.sharepoint.com https://login.microsoftonline.com; ' +
			'style-src %style-src% \'self\' https://fonts.googleapis.com \'unsafe-inline\'; ' +
			'base-uri \'none\'; ' +
			'child-src \'self\'; ' +
			'object-src \'none\';';
			
		var csp = hashes + directives;
		var devCsp = csp.
			// Adds script tags and loads shapes with eval
			replace(/%script-src%/g, 'https://api.trello.com \'unsafe-eval\'').
			// Adds Trello backend storage
			replace(/%connect-src%/g, 'https://trello.com https://api.trello.com https://my.microsoftpersonalcontent.com').
			// Loads common.css from mxgraph
			replace(/%style-src%/g, '').
			replace(/%frame-src%/g, '').
			replace(/  /g, ' ');

		mxmeta(null, devCsp, 'Content-Security-Policy');

		if (urlParams['print-csp'] == '1')
		{
			console.log('Content-Security-Policy');
			var app_diagrams_net = csp.replace(/%script-src%/g, 'https://api.trello.com').
				replace(/%connect-src%/g, 'https://api.trello.com').
				replace(/%frame-src%/g, '').
					replace(/%style-src%/g, '').
					replace(/  /g, ' ') + ' frame-ancestors \'self\' https://teams.microsoft.com https://*.cloud.microsoft https://*.sharepoint.com https://*.sharepoint.de;';
			console.log('app.diagrams.net:', app_diagrams_net);

			var viewer_diagrams_net = hashes.replace(/%script-src%/g, 'https://api.trello.com https://app.diagrams.net') +
				'connect-src *; ' +
				'img-src * data: blob:; ' +
				'media-src * data:; ' +
				'font-src * data:; ' +
				'style-src \'self\' https://fonts.googleapis.com \'unsafe-inline\'; ' +
				// Google Picker for Allow access in the lightbox of published links
				// (App.showDriveAccessDialog), as frames would fall back to default-src
				'frame-src \'self\' https://*.google.com; ' +
				'base-uri \'none\'; ' +
				'object-src \'none\'; ' +
				'worker-src https://viewer.diagrams.net/service-worker.js;'
			console.log('viewer.diagrams.net:', viewer_diagrams_net);

			var teams_diagrams_net = csp
				.replace(/%script-src%/g, '')
				.replace(/%connect-src%/g, 'https://res.cdn.office.net')
				.replace(/%frame-src%/g, '')
				.replace(/%style-src%/g, '')
				.replace(/  /g, ' ') +
				" frame-ancestors 'self' https://teams.microsoft.com https://*.cloud.microsoft;" +
				" worker-src https://app.diagrams.net/service-worker.js;";
				
			console.log('teams.diagrams.net:', teams_diagrams_net);

			// Teams app V2 tab pages (app.diagrams.net/connect/teamsV2/*) load the
			// TeamsJS SDK and Fabric CSS from the Office CDN. Scripts are limited
			// to the SDK's path: the CDN hosts much more than TeamsJS.
			var teamsV2_diagrams_net = csp
				.replace(/%script-src%/g, 'https://res.cdn.office.net/teams-js/')
				.replace(/%connect-src%/g, 'https://res.cdn.office.net')
				.replace(/%frame-src%/g, '')
				.replace(/%style-src%/g, 'https://res-1.cdn.office.net')
				.replace(/  /g, ' ') +
				" frame-ancestors 'self' https://teams.microsoft.com https://*.cloud.microsoft;";

			console.log('app.diagrams.net/connect/teamsV2/:', teamsV2_diagrams_net);

			// Teams app tab configuration pages (config1.2.0.html, which the
			// published manifest uses, and the older config.html) load Fabric
			// from SharePoint's CDN, which redirects to the Office CDN, and pick
			// files in OneDrive like the Teams editor
			var fabric = 'https://static2.sharepointonline.com/files/fabric/ https://res-1.cdn.office.net/files/fabric/';
			var teams_config = csp
				.replace(/%script-src%/g, fabric)
				.replace(/%connect-src%/g, 'https://res.cdn.office.net')
				.replace(/%frame-src%/g, '')
				.replace(/%style-src%/g, fabric)
				.replace(/  /g, ' ') +
				" frame-ancestors 'self' https://teams.microsoft.com https://*.cloud.microsoft;";

			console.log('app.diagrams.net/connect/teams/tabs/config.html:', teams_config);

			// embed.diagrams.net is framed by any embedder (the embed_gate snippet
			// decides which), and embedders name their own hosts for files,
			// libraries and fonts (cors URL parameter, configure): no
			// frame-ancestors, and any host for connections and stylesheets.
			// Scripts of api.trello.com: the editor of the Trello Power-Up
			// (connect/trello) runs here and loads Trello's client.js
			// (App.TRELLO_URL), as on app.diagrams.net. Also for
			// import.diagrams.net, whose editor only runs framed.
			var embed_diagrams_net = hashes.replace(/%script-src%/g, 'https://api.trello.com') +
				'connect-src *; img-src * data: blob:; media-src * data:; font-src * data:; ' +
				directives.match(/frame-src [^;]*;/)[0].replace(/%frame-src% /g, '') + ' ' +
				'style-src * \'unsafe-inline\'; base-uri \'none\'; child-src \'self\'; object-src \'none\';';

			console.log('embed.diagrams.net:', embed_diagrams_net);

			// export3.html renders untrusted diagrams for the export service
			// (viewer.diagrams.net/export3.html) with any image, font and font
			// stylesheet a diagram names, and the service adds an inline style
			// for its fonts. Only its own scripts run. 'unsafe-eval' is for the
			// JavaScript stencils (shapes/*.js) that Graph.getStencil evaluates
			// from this origin while mxStencilRegistry.allowEval is on (export.js
			// turns it off in Electron only).
			var export3 = 'default-src \'self\'; script-src \'self\' \'unsafe-eval\'; connect-src *; ' +
				'img-src * data: blob:; media-src * data: blob:; font-src * data: blob:; ' +
				'style-src * \'unsafe-inline\'; frame-src \'none\'; base-uri \'none\'; object-src \'none\'; ' +
				'form-action \'none\'; frame-ancestors \'none\';';

			console.log('export3.html:', export3);

			// The admin console (admin.html) loads only its own files; the
			// Configuration editor adds a style element. It is never framed,
			// so no page can make an admin click its buttons. Its own hosts
			// (account.diagrams.net, ws ADMIN_HOSTS) send the same policy from
			// the ws worker (ADMIN_CSP in site.js, whose tests compare them).
			var admin_console = 'default-src \'self\'; script-src \'self\'; connect-src \'self\'; ' +
				'img-src \'self\' data:; style-src \'self\' \'unsafe-inline\'; base-uri \'none\'; ' +
				'object-src \'none\'; form-action \'none\'; frame-ancestors \'none\';';

			console.log('app.diagrams.net/admin.html:', admin_console);

			var ac_draw_io = csp.replace(/%script-src%/g, 'https://aui-cdn.atlassian.com https://connect-cdn.atl-paas.net').
					replace(/%frame-src%/g, 'https://www.lucidchart.com https://app.lucidchart.com https://lucid.app blob:').
					replace(/%style-src%/g, 'https://aui-cdn.atlassian.com https://*.atlassian.net https://connect-cdn.atl-paas.net').
					replace(/%connect-src%/g, '').
					replace(/  /g, ' ') +
					'worker-src https://ac.draw.io/service-worker.js;';
			console.log('ac.draw.io:', ac_draw_io);

			var aj_draw_io = csp.replace(/%script-src%/g, 'https://aui-cdn.atlassian.com https://connect-cdn.atl-paas.net').
					replace(/%frame-src%/g, 'blob:').
					replace(/%style-src%/g, 'https://aui-cdn.atlassian.com https://*.atlassian.net https://connect-cdn.atl-paas.net').
					replace(/%connect-src%/g, 'https://api.atlassian.com https://api.media.atlassian.com').
					replace(/  /g, ' ') +
					'worker-src https://aj.draw.io/service-worker.js;';
			console.log('aj.draw.io:', aj_draw_io);

			// The Lucidchart importer, opened by the draw.io importer browser
			// extension (in a tab, or framed in the popup of older versions):
			// Lucid's documents page in a hidden frame, its previews, and a ZIP
			// built in the page
			console.log('app.diagrams.net/tools/lucid/import.html:', 'default-src \'self\'; worker-src blob:; img-src \'self\' blob: data: https://www.lucidchart.com ' +
					'https://app.lucidchart.com https://lucid.app; style-src \'self\' \'unsafe-inline\'; frame-src https://www.lucidchart.com https://app.lucidchart.com https://lucid.app; ' +
					'base-uri \'none\'; form-action \'none\'; frame-ancestors \'self\' chrome-extension://cnoplimhpndhhhnmoigbanpjeghjpohi;');

			// Paths with ';' or an escape: GAE cuts a path at ';' and decodes
			// %2F, so /;x, /index.html;x and /js/..%2Findex.html serve the pages
			// above, whose rules match exact paths. Nothing links to such a path,
			// so it only runs the page's own scripts and is never framed.
			console.log('ambiguous paths:', 'default-src \'self\'; script-src \'self\'; connect-src \'self\'; img-src \'self\' data:; ' +
					'style-src \'self\' \'unsafe-inline\'; base-uri \'none\'; object-src \'none\'; form-action \'none\'; frame-ancestors \'none\';');
			console.log('Development:', devCsp);

			console.log('Remember to add index.html new hashes to Desktop app (electron.js). In desktop, only newest hashes are needed.');
		}
	})();
}
// CSP-POLICIES-END

mxscript(drawDevUrl + 'js/cryptojs/aes.min.js');
mxscript(drawDevUrl + 'js/spin/spin.min.js');
mxscript(drawDevUrl + 'js/deflate/pako.min.js');
mxscript(drawDevUrl + 'js/deflate/base64.js');
mxscript(drawDevUrl + 'js/sanitizer/purify.min.js');
mxscript(drawDevUrl + 'js/rough/rough.min.js');
mxscript(drawDevUrl + 'js/freehand/perfect-freehand.js');

// Uses grapheditor from devhost
mxscript(geBasePath +'/Editor.js');
mxscript(geBasePath +'/EditorUi.js');
mxscript(geBasePath +'/Sidebar.js');
mxscript(geBasePath +'/Graph.js');
mxscript(geBasePath +'/InlineToolbar.js');
mxscript(geBasePath +'/InlineToolbarLook.js');
mxscript(geBasePath +'/Format.js');
mxscript(geBasePath +'/Shapes.js');
mxscript(geBasePath +'/Actions.js');
mxscript(geBasePath +'/Menus.js');
mxscript(geBasePath +'/Toolbar.js');
mxscript(geBasePath +'/Dialogs.js');
mxscript(geBasePath +'/Omnibox.js');
// Loads main classes
mxscript(drawDevUrl + 'js/diagramly/sidebar/Sidebar.js');
mxscript(drawDevUrl + 'js/diagramly/sidebar/Sidebar-ActiveDirectory.js');
mxscript(drawDevUrl + 'js/diagramly/sidebar/Sidebar-Advanced.js');
mxscript(drawDevUrl + 'js/diagramly/sidebar/Sidebar-AlibabaCloud.js');
mxscript(drawDevUrl + 'js/diagramly/sidebar/Sidebar-AlliedTelesis.js');
mxscript(drawDevUrl + 'js/diagramly/sidebar/Sidebar-Android.js');
mxscript(drawDevUrl + 'js/diagramly/sidebar/Sidebar-ArchiMate.js');
mxscript(drawDevUrl + 'js/diagramly/sidebar/Sidebar-ArchiMate3.js');
mxscript(drawDevUrl + 'js/diagramly/sidebar/Sidebar-ArchiMate4.js');
mxscript(drawDevUrl + 'js/diagramly/sidebar/Sidebar-Arrows2.js');
mxscript(drawDevUrl + 'js/diagramly/sidebar/Sidebar-Atlassian.js');
mxscript(drawDevUrl + 'js/diagramly/sidebar/Sidebar-Atlassian2.js');
mxscript(drawDevUrl + 'js/diagramly/sidebar/Sidebar-AWS.js');
mxscript(drawDevUrl + 'js/diagramly/sidebar/Sidebar-AWS3.js');
mxscript(drawDevUrl + 'js/diagramly/sidebar/Sidebar-AWS3D.js');
mxscript(drawDevUrl + 'js/diagramly/sidebar/Sidebar-AWS4.js');
mxscript(drawDevUrl + 'js/diagramly/sidebar/Sidebar-AWS4b.js');
mxscript(drawDevUrl + 'js/diagramly/sidebar/Sidebar-Azure.js');
mxscript(drawDevUrl + 'js/diagramly/sidebar/Sidebar-Azure2.js');
mxscript(drawDevUrl + 'js/diagramly/sidebar/Sidebar-Basic.js');
mxscript(drawDevUrl + 'js/diagramly/sidebar/Sidebar-Bootstrap.js');
mxscript(drawDevUrl + 'js/diagramly/sidebar/Sidebar-BPMN.js');
mxscript(drawDevUrl + 'js/diagramly/sidebar/Sidebar-C4.js');
mxscript(drawDevUrl + 'js/diagramly/sidebar/Sidebar-Cabinet.js');
mxscript(drawDevUrl + 'js/diagramly/sidebar/Sidebar-Cisco.js');
mxscript(drawDevUrl + 'js/diagramly/sidebar/Sidebar-Cisco19.js');
mxscript(drawDevUrl + 'js/diagramly/sidebar/Sidebar-CiscoSafe.js');
mxscript(drawDevUrl + 'js/diagramly/sidebar/Sidebar-Citrix.js');
mxscript(drawDevUrl + 'js/diagramly/sidebar/Sidebar-Citrix2.js');
mxscript(drawDevUrl + 'js/diagramly/sidebar/Sidebar-Cloudflare.js');
mxscript(drawDevUrl + 'js/diagramly/sidebar/Sidebar-Cumulus.js');
mxscript(drawDevUrl + 'js/diagramly/sidebar/Sidebar-DFD.js');
mxscript(drawDevUrl + 'js/diagramly/sidebar/Sidebar-Dynamics365.js');
mxscript(drawDevUrl + 'js/diagramly/sidebar/Sidebar-EIP.js');
mxscript(drawDevUrl + 'js/diagramly/sidebar/Sidebar-Electrical.js');
mxscript(drawDevUrl + 'js/diagramly/sidebar/Sidebar-ER.js');
mxscript(drawDevUrl + 'js/diagramly/sidebar/Sidebar-Floorplan.js');
mxscript(drawDevUrl + 'js/diagramly/sidebar/Sidebar-Flowchart.js');
mxscript(drawDevUrl + 'js/diagramly/sidebar/Sidebar-FluidPower.js');
mxscript(drawDevUrl + 'js/diagramly/sidebar/Sidebar-GCP.js');
mxscript(drawDevUrl + 'js/diagramly/sidebar/Sidebar-GCP2.js');
mxscript(drawDevUrl + 'js/diagramly/sidebar/Sidebar-GCP3.js');
mxscript(drawDevUrl + 'js/diagramly/sidebar/Sidebar-GCPIcons.js');
mxscript(drawDevUrl + 'js/diagramly/sidebar/Sidebar-Gmdl.js');
mxscript(drawDevUrl + 'js/diagramly/sidebar/Sidebar-IBM.js');
mxscript(drawDevUrl + 'js/diagramly/sidebar/Sidebar-IBMCloud.js');
mxscript(drawDevUrl + 'js/diagramly/sidebar/Sidebar-Infographic.js');
mxscript(drawDevUrl + 'js/diagramly/sidebar/Sidebar-Ios.js');
mxscript(drawDevUrl + 'js/diagramly/sidebar/Sidebar-Ios7.js');
mxscript(drawDevUrl + 'js/diagramly/sidebar/Sidebar-Kubernetes.js');
mxscript(drawDevUrl + 'js/diagramly/sidebar/Sidebar-LeanMapping.js');
mxscript(drawDevUrl + 'js/diagramly/sidebar/Sidebar-Mockup.js');
mxscript(drawDevUrl + 'js/diagramly/sidebar/Sidebar-MSCAE.js');
mxscript(drawDevUrl + 'js/diagramly/sidebar/Sidebar-Network.js');
mxscript(drawDevUrl + 'js/diagramly/sidebar/Sidebar-Network2.js');
mxscript(drawDevUrl + 'js/diagramly/sidebar/Sidebar-Office.js');
mxscript(drawDevUrl + 'js/diagramly/sidebar/Sidebar-OpenStack.js');
mxscript(drawDevUrl + 'js/diagramly/sidebar/Sidebar-PID.js');
mxscript(drawDevUrl + 'js/diagramly/sidebar/Sidebar-Rack.js');
mxscript(drawDevUrl + 'js/diagramly/sidebar/Sidebar-Salesforce.js');
mxscript(drawDevUrl + 'js/diagramly/sidebar/Sidebar-SAP.js');
mxscript(drawDevUrl + 'js/diagramly/sidebar/Sidebar-Signs.js');
mxscript(drawDevUrl + 'js/diagramly/sidebar/Sidebar-Sitemap.js');
mxscript(drawDevUrl + 'js/diagramly/sidebar/Sidebar-Sysml.js');
mxscript(drawDevUrl + 'js/diagramly/sidebar/Sidebar-ThreatModeling.js');
mxscript(drawDevUrl + 'js/diagramly/sidebar/Sidebar-UML25.js');
mxscript(drawDevUrl + 'js/diagramly/sidebar/Sidebar-Veeam.js');
mxscript(drawDevUrl + 'js/diagramly/sidebar/Sidebar-Veeam2.js');
mxscript(drawDevUrl + 'js/diagramly/sidebar/Sidebar-VVD.js');
mxscript(drawDevUrl + 'js/diagramly/sidebar/Sidebar-WebIcons.js');

mxscript(drawDevUrl + 'js/diagramly/util/mxJsCanvas.js');
mxscript(drawDevUrl + 'js/diagramly/util/mxAsyncCanvas.js');

mxscript(drawDevUrl + 'js/diagramly/gif/GifEncoder.js');
mxscript(drawDevUrl + 'js/diagramly/gif/AnimatedExport.js');
mxscript(drawDevUrl + 'js/diagramly/gif/Mp4Encoder.js');
mxscript(drawDevUrl + 'js/diagramly/gif/AnimationExport.js');

mxscript(drawDevUrl + 'js/diagramly/DrawioFile.js');
mxscript(drawDevUrl + 'js/diagramly/LocalFile.js');
mxscript(drawDevUrl + 'js/diagramly/LocalLibrary.js');
mxscript(drawDevUrl + 'js/diagramly/StorageFile.js');
mxscript(drawDevUrl + 'js/diagramly/StorageLibrary.js');
mxscript(drawDevUrl + 'js/diagramly/RemoteFile.js');
mxscript(drawDevUrl + 'js/diagramly/RemoteLibrary.js');
mxscript(drawDevUrl + 'js/diagramly/EmbedFile.js');
mxscript(drawDevUrl + 'js/diagramly/Dialogs.js');
mxscript(drawDevUrl + 'js/diagramly/Editor.js');
mxscript(drawDevUrl + 'js/diagramly/EditorUi.js');
mxscript(drawDevUrl + 'js/diagramly/ConfigEditor.js');
mxscript(drawDevUrl + 'js/diagramly/DiffSync.js');
mxscript(drawDevUrl + 'js/diagramly/Settings.js');
mxscript(drawDevUrl + 'js/diagramly/DrawioFilePolling.js');
mxscript(drawDevUrl + 'js/diagramly/DrawioFileSync.js');

//Comments
mxscript(drawDevUrl + 'js/diagramly/DrawioComment.js');
mxscript(drawDevUrl + 'js/diagramly/DriveComment.js');

// Excluded in base.min.js
mxscript(drawDevUrl + 'js/diagramly/DrawioClient.js');
mxscript(drawDevUrl + 'js/diagramly/DrawioUser.js');
mxscript(drawDevUrl + 'js/diagramly/UrlLibrary.js');
mxscript(drawDevUrl + 'js/diagramly/DriveFile.js');
mxscript(drawDevUrl + 'js/diagramly/DriveLibrary.js');
mxscript(drawDevUrl + 'js/diagramly/DriveClient.js');
mxscript(drawDevUrl + 'js/diagramly/HomeDialog.js');

if (!window.DRAWIO_PUBLIC_BUILD)
{
	// Settings of the admin console (ws worker), not in the public repository
	mxscript(drawDevUrl + 'js/diagramly/OrgSettings.js');
}

mxscript(drawDevUrl + 'js/diagramly/GitHubFile.js');
mxscript(drawDevUrl + 'js/diagramly/GitHubLibrary.js');
mxscript(drawDevUrl + 'js/diagramly/GitHubClient.js');
mxscript(drawDevUrl + 'js/diagramly/OneDriveFile.js');
mxscript(drawDevUrl + 'js/diagramly/OneDriveLibrary.js');
mxscript(drawDevUrl + 'js/diagramly/OneDriveClient.js');
mxscript(drawDevUrl + 'js/onedrive/mxODPicker.js');
mxscript(drawDevUrl + 'js/diagramly/TrelloFile.js');
mxscript(drawDevUrl + 'js/diagramly/TrelloLibrary.js');
mxscript(drawDevUrl + 'js/diagramly/TrelloClient.js');
mxscript(drawDevUrl + 'js/diagramly/GitLabFile.js');
mxscript(drawDevUrl + 'js/diagramly/GitLabLibrary.js');
mxscript(drawDevUrl + 'js/diagramly/GitLabClient.js');

mxscript(drawDevUrl + 'js/diagramly/App.js');
mxscript(drawDevUrl + 'js/diagramly/Menus.js');
mxscript(drawDevUrl + 'js/diagramly/LayoutPicker.js');
mxscript(drawDevUrl + 'js/diagramly/UsedShapes.js');
mxscript(drawDevUrl + 'js/diagramly/PanelHost.js');
mxscript(drawDevUrl + 'js/diagramly/TouchSupport.js');
mxscript(drawDevUrl + 'js/diagramly/PreviewDialog.js');
mxscript(drawDevUrl + 'js/diagramly/TemplateBrowser.js');
mxscript(drawDevUrl + 'js/diagramly/StartScreen.js');
mxscript(drawDevUrl + 'js/diagramly/EditStyle.js');
mxscript(drawDevUrl + 'js/diagramly/CodeField.js');
mxscript(drawDevUrl + 'js/diagramly/CodeDialogs.js');
mxscript(drawDevUrl + 'js/diagramly/EmbedLayout.js');
mxscript(drawDevUrl + 'js/diagramly/MessageTemplate.js');
mxscript(drawDevUrl + 'js/diagramly/AuthLayout.js');
mxscript(drawDevUrl + 'js/diagramly/FormTemplate.js');
mxscript(drawDevUrl + 'js/diagramly/DataSourcesLayout.js');
mxscript(drawDevUrl + 'js/diagramly/LayoutForms.js');
mxscript(drawDevUrl + 'js/diagramly/LayoutCode.js');
mxscript(drawDevUrl + 'js/diagramly/CodeExamples.js');
mxscript(drawDevUrl + 'js/diagramly/ShortcutsSheet.js');
mxscript(drawDevUrl + 'js/diagramly/DraftLayout.js');
mxscript(drawDevUrl + 'js/diagramly/StorageBrowser.js');
mxscript(drawDevUrl + 'js/diagramly/TextOutlineLayout.js');
mxscript(drawDevUrl + 'js/diagramly/LibraryLayout.js');
mxscript(drawDevUrl + 'js/diagramly/SettingsLayouts.js');
mxscript(drawDevUrl + 'js/diagramly/PropertiesLayout.js');
mxscript(drawDevUrl + 'js/diagramly/RulesLayout.js');
mxscript(drawDevUrl + 'js/diagramly/Pages.js');
mxscript(drawDevUrl + 'js/diagramly/PageOverview.js');
mxscript(drawDevUrl + 'js/diagramly/UndoToast.js');
mxscript(drawDevUrl + 'js/diagramly/Trees.js');
mxscript(drawDevUrl + 'js/diagramly/ForceExplorer.js');
mxscript(drawDevUrl + 'js/diagramly/SpringHandle.js');
// In extensions.min.js
mxscript(drawDevUrl + 'js/diagramly/SpringMove.js');
mxscript(drawDevUrl + 'js/diagramly/Minimal.js');
mxscript(drawDevUrl + 'js/diagramly/Omnibox.js');
mxscript(drawDevUrl + 'js/diagramly/OmniboxIndex.js');
mxscript(drawDevUrl + 'js/diagramly/mxRuler.js');
mxscript(drawDevUrl + 'js/diagramly/mxFreehand.js');
mxscript(drawDevUrl + 'js/diagramly/P2PCollab.js');
// The new Lightbox, behind viewer-ui=modern or enableModernLightbox (app.min.js)
mxscript(drawDevUrl + 'js/diagramly/LightboxModern.js');
mxscript(drawDevUrl + 'js/diagramly/DevTools.js');
mxscript(drawDevUrl + 'js/diagramly/SimpleClassic.js');
// The gate of the theme Fusion (app.min.js): its switches, its offer, the
// switch without a restart and the loader of its scripts (SimpleUi.scripts,
// which only sessions of the theme load, also in this mode: a start in the
// theme loads them in App.main, the first switch into it before it installs
// the theme)
mxscript(drawDevUrl + 'js/diagramly/FusionTheme.js');

// The board of the states of Fusion (developer mode only, never in
// app.min.js): index.html?dev=1&ui=fusion&smStates=1. The public repository
// has no files of the theme but FusionTheme.js and SimpleClassic.js
if (urlParams['smStates'] == '1' && !window.DRAWIO_PUBLIC_BUILD)
{
	mxscript(drawDevUrl + 'js/diagramly/SimpleStatesBoard.js');
}
// Actions and menu items of Tidy up and Style (app.min.js, see EditorUi.loadTidy)
mxscript(drawDevUrl + 'js/diagramly/tidy/TidyActions.js');

if (!window.DRAWIO_PUBLIC_BUILD)
{
	// VSDX export (with mxVsdxCanvas2D.js below) is not in the public repository
	mxscript(drawDevUrl + 'js/diagramly/vsdx/VsdxExport.js');
}
else
{
	// The public repository ships the stencil bundle without the stencil XML
	mxscript(drawDevUrl + 'js/stencils.min.js');
}

// ELK layout engine + mxGraph bridge (prebuilt bundle). Exposes
// window.ELK (engine), window.ElkLayout (facade extending mxGraphLayout),
// window.ElkAdapter, window.ElkApplier.
// Must load BEFORE ElkLayout.js (whose statics decorate ElkLayout) and
// BEFORE drawio-mermaid (which picks ELK up via globalThis.ELK).
mxscript(drawDevUrl + 'js/elk/drawio-elk.min.js');

// ElkLayout editor bindings (run / runWithDialog / DIALOG_FIELDS /
// localStorage settings). Decorates the bundled ElkLayout above with
// the Arrange > Layout menu integration. The ELK bundle doesn't ship these
// because they're editor-only.
mxscript(drawDevUrl + 'js/diagramly/ElkLayout.js');

// Mermaid custom parser + cell factory + layout (prebuilt bundle). Uses
// window.ELK from drawio-elk above.
mxscript(drawDevUrl + 'js/mermaid/drawio-mermaid.min.js');

// PlantUML clean-room parser + cell factory (prebuilt bundle). Exposes
// window.PlantUml and window.mxPlantUmlToDrawio for the native "Diagram"
// output (the default) of the PlantUML insert dialog.
mxscript(drawDevUrl + 'js/plantuml/drawio-plantuml.min.js');

// libavoid obstacle-avoiding orthogonal edge router (prebuilt pure-JS bundle,
// see js/libavoid-js/README.md). The bundle is self-contained and
// self-publishing (like drawio-mermaid): it defines window.Avoid
// synchronously on load — no separate loader. Fixed order: the
// bundle → the shared routing core (defines AvoidRouting; canonical, vendored
// verbatim by drawio-mcp) → the LibavoidRouting editor binding (Arrange >
// Layout > Orthogonal Routing).
mxscript(drawDevUrl + 'js/libavoid-js/libavoid.min.js');
mxscript(drawDevUrl + 'js/libavoid-js/libavoid-routing.js');
mxscript(drawDevUrl + 'js/diagramly/LibavoidRouting.js');

// Tidy up and Style My Diagram (in extensions.min.js): the features and the
// generated forest, the engine, the styles and the window of the results
mxscript(drawDevUrl + 'js/diagramly/tidy/TidyFeatures.js');
mxscript(drawDevUrl + 'js/diagramly/tidy/TidyForest.js');
mxscript(drawDevUrl + 'js/diagramly/tidy/Tidy.js');
mxscript(drawDevUrl + 'js/diagramly/tidy/TidyStyle.js');
mxscript(drawDevUrl + 'js/diagramly/tidy/TidyWindow.js');

// Vsdx/vssx support
mxscript(drawDevUrl + 'js/diagramly/emf/emf-svg.js');

if (!window.DRAWIO_PUBLIC_BUILD)
{
	mxscript(drawDevUrl + 'js/diagramly/vsdx/mxVsdxCanvas2D.js');
}

mxscript(drawDevUrl + 'js/diagramly/vsdx/bmpDecoder.js');
mxscript(drawDevUrl + 'js/diagramly/vsdx/importer.js');
mxscript(drawDevUrl + 'js/jszip/jszip.min.js');

// Binary Visio (.vsd/.vss/.vst) to Visio XML converter (prebuilt bundle).
// Exposes window.DrawioVsd; importVisio converts binary files in the
// browser before the VSDX importer reads them.
mxscript(drawDevUrl + 'js/vsd/drawio-vsd.min.js');

// GraphMl Import
mxscript(drawDevUrl + 'js/diagramly/graphml/mxGraphMlCodec.js');

// Org Chart Layout
if (urlParams['orgChartDev'] == '1')
{
	mxscript(drawDevUrl + 'js/orgchart/bridge.min.js');
	mxscript(drawDevUrl + 'js/orgchart/bridge.collections.min.js');
	mxscript(drawDevUrl + 'js/orgchart/OrgChart.Layout.min.js');
	mxscript(drawDevUrl + 'js/orgchart/mxOrgChartLayout.js');
}

// Miro Import
mxscript(drawDevUrl + 'js/diagramly/miro/MiroImporter.js');
