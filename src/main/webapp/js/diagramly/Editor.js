/**
 * Copyright (c) 2006-2026, JGraph Holdings Ltd
 * Copyright (c) 2006-2026, draw.io AG
 */
(function()
{
	if (typeof html4 !== 'undefined')
	{
		/**
		 * Enables paste from Lucidchart
		 */
		html4.ATTRIBS['span::data-lucid-content'] = 0;
		html4.ATTRIBS['span::data-lucid-type'] = 0;
		
		/**
		 * Enables custom fonts in labels.
		 */
		html4.ATTRIBS['font::data-font-src'] = 0;
	}
	
	/**
	 * Definitions for sketch font styles.
	 */
	Editor.sketchFontFamily = 'Architects Daughter';
	Editor.sketchFontSource = 'https%3A%2F%2Ffonts.googleapis.com%2Fcss%3Ffamily%3DArchitects%2BDaughter';
	Editor.sketchFonts = [{'fontFamily': Editor.sketchFontFamily, 'fontUrl': decodeURIComponent(Editor.sketchFontSource)}];
	Editor.sketchDefaultCurveFitting = '1';
	Editor.sketchDefaultJiggle = '2';
		
	/**
	 * Icons for new UI style exported from https://fonts.google.com/icons (FFill: 0 Weight: 300 Grade: 0 Optical size: 48).
	 */
	Editor.thinFormatImage = 'data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIGhlaWdodD0iNDgiIHdpZHRoPSI0OCI+PHBhdGggZD0ibTM2LjUgMTguMzUtNi44NS02Ljg1IDMuMjUtMy4ycS44NS0uODUgMi4wMjUtLjg1IDEuMTc1IDAgMi4wMjUuODVsMi43NSAyLjhxLjg1LjguODUgMnQtLjg1IDJaTTYuODUgNDEuMXYtNi45bDkuNTUtOS41NUw1LjUgMTMuN2w3LjgtNy44NSAxMSAxMSA1LjM1LTUuMzUgNi44NSA2Ljg1LTUuMzUgNS4zNSAxMSAxMS03Ljg1IDcuNzUtMTAuOTUtMTAuOS05LjYgOS41NVptMTEuMi0xOC4wNSA0LjY1LTQuNi00LjA1LTQuMDUtMi4zNSAyLjQtMS42LTEuNiAyLjM1LTIuNC0zLjc1LTMuNzUtNC42IDQuNjVabTE2LjIgMTYuMjUgNC42NS00LjY1LTMuNzUtMy43NS0yLjQgMi40LTEuNi0xLjYgMi40LTIuNC00LjA1LTQtNC42IDQuNjVabS0yNS4xLS40NWgzLjZsMjAuNS0yMC40NS0zLjY1LTMuNjVMOS4xNSAzNS4yWiIvPjwvc3ZnPg==';
	Editor.thinGestureImage = 'data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIGhlaWdodD0iNDgiIHdpZHRoPSI0OCI+PHBhdGggZD0iTTI4IDQxLjZxLTIuNSAwLTQuMDc1LTEuNjUtMS41NzUtMS42NS0xLjU3NS00LjM1IDAtMi4zNSAxLjEtNC4xIDEuMS0xLjc1IDIuODI1LTIuOTUgMS43MjUtMS4yIDMuNy0xLjgyNVQzMy42NSAyNnEtLjE1LTMuMDUtMS4yNS00LjQyNVQyOS4yNSAyMC4ycS0yLjMgMC00LjE3NSAxLjV0LTQuNDI1IDQuOTVxLTIuNjUgMy40NS00LjYgNS4xLTEuOTUgMS42NS00LjM1IDEuNjUtMi4xIDAtMy42NS0xLjM3NVE2LjUgMzAuNjUgNi41IDI3LjQ1cTAtMiAxLjItNC41MjUgMS4yLTIuNTI1IDMuNS02LjE3NSAxLjMtMS44NSAxLjk3NS0zLjIyNXQuNjc1LTIuMzc1cTAtLjctLjM1LTEuMDUtLjM1LS4zNS0xLjA1LS4zNS0uNzUgMC0xLjYuNDc1UTEwIDEwLjcgOSAxMS45TDcgOS44cTEuMzUtMS41NSAyLjcyNS0yLjI3NVExMS4xIDYuOCAxMi41IDYuOHExLjkgMCAzLjEgMS4yNSAxLjIgMS4yNSAxLjIgMy4yIDAgMS44LS45NzUgMy41NzVRMTQuODUgMTYuNiAxMy4wNSAxOS4zcS0xLjk1IDIuOTUtMi43NzUgNC43dC0uODI1IDMuNjVxMCAxLjYuNzUgMi4yLjc1LjYgMS43NS42IDEuNDUgMCAyLjgyNS0xLjMgMS4zNzUtMS4zIDMuNTc1LTQuMTUgMi45NS0zLjggNS41MjUtNS43NzUgMi41NzUtMS45NzUgNS42NzUtMS45NzUgMy4xNSAwIDUgMi4zMjVUMzYuNiAyNS45aDQuOXYyLjk1aC00LjlxLS40NSA3LjM1LTMuMiAxMC4wNS0yLjc1IDIuNy01LjQgMi43Wm0uMS0yLjk1cTEuODUgMCAzLjY1LTIuMjUgMS44LTIuMjUgMi03LjUtMi44LjE1LTUuNjI1IDIuMDI1VDI1LjMgMzUuOXEwIDEuMy43NSAyLjAyNS43NS43MjUgMi4wNS43MjVaIi8+PC9zdmc+';
	// The arrow of Select and the hand of the Hand tool of Fusion
	// (SimpleUi.icons.cursor and hand) in the thin line of these icons, for
	// Select and the Hand tool in the top bar of the simple theme
	Editor.thinCursorImage = 'data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIGhlaWdodD0iNDgiIHdpZHRoPSI0OCIgdmlld0JveD0iMCAwIDI0IDI0IiBmaWxsPSJub25lIiBzdHJva2U9IiMwMDAiIHN0cm9rZS13aWR0aD0iMS4xNSIgc3Ryb2tlLWxpbmVjYXA9InJvdW5kIiBzdHJva2UtbGluZWpvaW49InJvdW5kIj48cGF0aCBkPSJNNSAzLjVsMTMgNy4yLTUuNiAxLjQtMi42IDUuNHoiLz48L3N2Zz4=';
	Editor.thinHandImage = 'data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIGhlaWdodD0iNDgiIHdpZHRoPSI0OCIgdmlld0JveD0iMCAwIDI0IDI0IiBmaWxsPSJub25lIiBzdHJva2U9IiMwMDAiIHN0cm9rZS13aWR0aD0iMS4xNSIgc3Ryb2tlLWxpbmVjYXA9InJvdW5kIiBzdHJva2UtbGluZWpvaW49InJvdW5kIj48cGF0aCBkPSJNOCAxMlY2LjVhMS41IDEuNSAwIDAgMSAzIDBWMTFNMTEgMTBWNWExLjUgMS41IDAgMCAxIDMgMHY2TTE0IDEwVjYuNWExLjUgMS41IDAgMCAxIDMgMFYxNGMwIDMuNi0yLjQgNi41LTYgNi41LTIuMyAwLTMuNy0xLTUtM2wtMi4zLTMuN2ExLjUgMS41IDAgMCAxIDIuNS0xLjZMOCAxMy41Ii8+PC9zdmc+';
	Editor.thinShapesImage = 'data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIGhlaWdodD0iNDgiIHdpZHRoPSI0OCI+PHBhdGggZD0iTTI5Ljc1IDI5Ljc1Wm0tMTMgNS40NXEuNC4wNS43NS4wNUgxOS4wNXY0LjY1cTAgLjI1LjE3NS40MjV0LjQyNS4xNzVIMzkuOXEuMjUgMCAuNDI1LS4xNzV0LjE3NS0uNDI1VjE5LjY1cTAtLjI1LS4xNzUtLjQyNXQtLjQyNS0uMTc1aC00LjY1VjE3LjVxMC0uMzUtLjA1LS43NWg0LjdxMS4xNSAwIDIgLjg3NS44NS44NzUuODUgMi4wMjVWMzkuOXEwIDEuMTUtLjg1IDItLjg1Ljg1LTIgLjg1SDE5LjY1cS0xLjE1IDAtMi4wMjUtLjg1dC0uODc1LTJabTEuNS0zLjk1cS01LjQ1IDAtOS4yMjUtMy44LTMuNzc1LTMuOC0zLjc3NS05LjIgMC01LjQ1IDMuNzc1LTkuMjI1UTEyLjggNS4yNSAxOC4yNSA1LjI1cTUuNCAwIDkuMiAzLjc3NSAzLjggMy43NzUgMy44IDkuMjI1IDAgNS40LTMuOCA5LjItMy44IDMuOC05LjIgMy44Wm0tLjA1LTIuM3E0LjQ1IDAgNy42LTMuMTI1IDMuMTUtMy4xMjUgMy4xNS03LjU3NXQtMy4xMjUtNy42UTIyLjcgNy41IDE4LjI1IDcuNXQtNy42IDMuMTI1UTcuNSAxMy43NSA3LjUgMTguMnQzLjEyNSA3LjZxMy4xMjUgMy4xNSA3LjU3NSAzLjE1Wm0uMDUtMTAuN1oiLz48L3N2Zz4=';
	Editor.thinUndoImage = 'data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIGhlaWdodD0iNDgiIHdpZHRoPSI0OCI+PHBhdGggZD0iTTE0LjQgMzcuNXYtMi4yNWgxMy45cTMuNiAwIDYuMjI1LTIuMzc1UTM3LjE1IDMwLjUgMzcuMTUgMjYuOXEwLTMuNTUtMi42MjUtNS45LTIuNjI1LTIuMzUtNi4yMjUtMi4zNUgxMi45NUwxOSAyNC43bC0xLjYgMS42LTguOC04LjggOC44LTguOCAxLjYgMS42LTYuMDUgNi4wNWgxNS4zcTQuNTUgMCA3Ljg1IDMuMDV0My4zIDcuNXEwIDQuNS0zLjMgNy41NXQtNy44NSAzLjA1WiIvPjwvc3ZnPg==';
	Editor.thinRedoImage = 'data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIGhlaWdodD0iNDgiIHdpZHRoPSI0OCI+PHBhdGggZD0iTTE5Ljc1IDM3LjVxLTQuNTUgMC03Ljg1LTMuMDVUOC42IDI2LjlxMC00LjQ1IDMuMy03LjV0Ny44NS0zLjA1aDE1LjNMMjkgMTAuM2wxLjYtMS42IDguOCA4LjgtOC44IDguOC0xLjYtMS42IDYuMDUtNi4wNUgxOS43cS0zLjYgMC02LjIyNSAyLjM1LTIuNjI1IDIuMzUtMi42MjUgNS45IDAgMy42IDIuNjI1IDUuOTc1UTE2LjEgMzUuMjUgMTkuNyAzNS4yNWgxMy45djIuMjVaIi8+PC9zdmc+';
	Editor.thinDoubleArrowRightImage = 'data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIGhlaWdodD0iNDgiIHdpZHRoPSI0OCI+PHBhdGggZD0ibTEzIDM1LjMtMS42LTEuNiA5Ljc1LTkuNzUtOS43NS05LjcgMS42LTEuNiAxMS4zNSAxMS4zWm0xMi4zIDAtMS42LTEuNiA5Ljc1LTkuNzUtOS43NS05LjcgMS42LTEuNiAxMS4zIDExLjNaIi8+PC9zdmc+';
	Editor.thinNoteImage = 'data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIGhlaWdodD0iNDgiIHZpZXdCb3g9IjAgOTYgOTYwIDk2MCIgd2lkdGg9IjQ4Ij48cGF0aCBkPSJNMjM3LjY5NCA5NTUuOTk5cS0yMy41MjkgMC00MC42MTEtMTcuMDgyLTE3LjA4Mi0xNy4wODItMTcuMDgyLTQwLjYxMVYyNTMuNjk0cTAtMjMuNTI5IDE3LjA4Mi00MC42MTEgMTcuMDgyLTE3LjA4MiA0MC42MTEtMTcuMDgyaDM0Ny41MzdsMTk0Ljc2OCAxOTQuNzY4djUwNy41MzdxMCAyMy41MjktMTcuMDgyIDQwLjYxMS0xNy4wODIgMTcuMDgyLTQwLjYxMSAxNy4wODJIMjM3LjY5NFpNNTYyLjUzOSA0MTEuMjNWMjQxLjM4NUgyMzcuNjk0cS00LjYxNiAwLTguNDYzIDMuODQ2LTMuODQ2IDMuODQ3LTMuODQ2IDguNDYzdjY0NC42MTJxMCA0LjYxNiAzLjg0NiA4LjQ2MyAzLjg0NyAzLjg0NiA4LjQ2MyAzLjg0Nmg0ODQuNjEycTQuNjE2IDAgOC40NjMtMy44NDYgMy44NDYtMy44NDcgMy44NDYtOC40NjNWNDExLjIzSDU2Mi41MzlaTTIyNS4zODUgMjQxLjM4NVY0MTEuMjMgMjQxLjM4NXY2NjkuMjNWMjQxLjM4NVoiLz48L3N2Zz4=';
	// The note icon with two lines of text: File in the toolbar of the simple theme
	Editor.thinFileImage = 'data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIGhlaWdodD0iNDgiIHZpZXdCb3g9IjAgOTYgOTYwIDk2MCIgd2lkdGg9IjQ4Ij48cGF0aCBkPSJNMjM3LjY5NCA5NTUuOTk5cS0yMy41MjkgMC00MC42MTEtMTcuMDgyLTE3LjA4Mi0xNy4wODItMTcuMDgyLTQwLjYxMVYyNTMuNjk0cTAtMjMuNTI5IDE3LjA4Mi00MC42MTEgMTcuMDgyLTE3LjA4MiA0MC42MTEtMTcuMDgyaDM0Ny41MzdsMTk0Ljc2OCAxOTQuNzY4djUwNy41MzdxMCAyMy41MjktMTcuMDgyIDQwLjYxMS0xNy4wODIgMTcuMDgyLTQwLjYxMSAxNy4wODJIMjM3LjY5NFpNNTYyLjUzOSA0MTEuMjNWMjQxLjM4NUgyMzcuNjk0cS00LjYxNiAwLTguNDYzIDMuODQ2LTMuODQ2IDMuODQ3LTMuODQ2IDguNDYzdjY0NC42MTJxMCA0LjYxNiAzLjg0NiA4LjQ2MyAzLjg0NyAzLjg0NiA4LjQ2MyAzLjg0Nmg0ODQuNjEycTQuNjE2IDAgOC40NjMtMy44NDYgMy44NDYtMy44NDcgMy44NDYtOC40NjNWNDExLjIzSDU2Mi41MzlaTTIyNS4zODUgMjQxLjM4NVY0MTEuMjMgMjQxLjM4NXY2NjkuMjNWMjQxLjM4NVpNMzI3LjY5MyA3OTguMzA3aDMwNC42MTR2LTQ1LjM4NEgzMjcuNjkzdjQ1LjM4NFptMC0xNjBoMzA0LjYxNHYtNDUuMzg0SDMyNy42OTN2NDUuMzg0WiIvPjwvc3ZnPg==';
	Editor.thinAddCircleImage = 'data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIGhlaWdodD0iNDgiIHdpZHRoPSI0OCI+PHBhdGggZD0iTTIzIDMzLjVoMi4yNXYtOC4yaDguMjVWMjNoLTguMjV2LTguNUgyM1YyM2gtOC41djIuM0gyM1ptMSA5LjVxLTMuOTUgMC03LjQtMS41dC02LjAyNS00LjA3NVE4IDM0Ljg1IDYuNSAzMS40VDUgMjRxMC0zLjk1IDEuNS03LjQyNVE4IDEzLjEgMTAuNTc1IDEwLjU1IDEzLjE1IDggMTYuNiA2LjVUMjQgNXEzLjk1IDAgNy40MjUgMS41UTM0LjkgOCAzNy40NSAxMC41NSA0MCAxMy4xIDQxLjUgMTYuNTc1IDQzIDIwLjA1IDQzIDI0cTAgMy45NS0xLjUgNy40dC00LjA1IDYuMDI1UTM0LjkgNDAgMzEuNDI1IDQxLjUgMjcuOTUgNDMgMjQgNDNabS4wNS0yLjI1cTYuOTUgMCAxMS44MjUtNC45IDQuODc1LTQuOSA0Ljg3NS0xMS45IDAtNi45NS00Ljg3NS0xMS44MjVRMzEgNy4yNSAyNCA3LjI1cS02Ljk1IDAtMTEuODUgNC44NzVRNy4yNSAxNyA3LjI1IDI0cTAgNi45NSA0LjkgMTEuODUgNC45IDQuOSAxMS45IDQuOVpNMjQgMjRaIi8+PC9zdmc+';
	Editor.thinDeleteImage = 'data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIGhlaWdodD0iNDgiIHdpZHRoPSI0OCI+PHBhdGggZD0iTTEzLjkgNDFxLTEuMTUgMC0yLS44NS0uODUtLjg1LS44NS0yLjA1VjEwLjlIOVY4LjY1aDguNTV2LTEuNGgxMi45djEuNEgzOXYyLjI1aC0yLjA1djI3LjJxMCAxLjItLjg1IDIuMDUtLjg1Ljg1LTIgLjg1Wm0yMC44LTMwLjFIMTMuM3YyNy4ycTAgLjMuMTc1LjQ3NXQuNDI1LjE3NWgyMC4ycS4yIDAgLjQtLjJ0LjItLjQ1Wk0xOS4wNSAzNC41aDIuM1YxNS4xaC0yLjNabTcuNiAwaDIuM1YxNS4xaC0yLjNaTTEzLjMgMTAuOXYyNy44NVYzOC4xWiIvPjwvc3ZnPg==';
	Editor.thinLightImage = 'data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIGhlaWdodD0iNDgiIHdpZHRoPSI0OCI+PHBhdGggZD0iTTI0IDMwLjc1cTIuOCAwIDQuNzc1LTEuOTc1UTMwLjc1IDI2LjggMzAuNzUgMjRxMC0yLjgtMS45NzUtNC43NzVRMjYuOCAxNy4yNSAyNCAxNy4yNXEtMi44IDAtNC43NzUgMS45NzVRMTcuMjUgMjEuMiAxNy4yNSAyNHEwIDIuOCAxLjk3NSA0Ljc3NVEyMS4yIDMwLjc1IDI0IDMwLjc1Wk0yNCAzM3EtMy43NSAwLTYuMzc1LTIuNjI1VDE1IDI0cTAtMy43NSAyLjYyNS02LjM3NVQyNCAxNXEzLjc1IDAgNi4zNzUgMi42MjVUMzMgMjRxMCAzLjc1LTIuNjI1IDYuMzc1VDI0IDMzWk0zLjY1IDI1LjE1cS0uNSAwLS44MjUtLjMyNVEyLjUgMjQuNSAyLjUgMjRxMC0uNS4zMjUtLjgyNS4zMjUtLjMyNS44MjUtLjMyNWg1LjJxLjUgMCAuODI1LjMyNVExMCAyMy41IDEwIDI0cTAgLjUtLjMyNS44MjUtLjMyNS4zMjUtLjgyNS4zMjVabTM1LjUgMHEtLjUgMC0uODI1LS4zMjVRMzggMjQuNSAzOCAyNHEwLS41LjMyNS0uODI1LjMyNS0uMzI1LjgyNS0uMzI1aDUuMnEuNSAwIC44MjUuMzI1LjMyNS4zMjUuMzI1LjgyNSAwIC41LS4zMjUuODI1LS4zMjUuMzI1LS44MjUuMzI1Wk0yNCAxMHEtLjUgMC0uODI1LS4zMjUtLjMyNS0uMzI1LS4zMjUtLjgyNXYtNS4ycTAtLjUuMzI1LS44MjVRMjMuNSAyLjUgMjQgMi41cS41IDAgLjgyNS4zMjUuMzI1LjMyNS4zMjUuODI1djUuMnEwIC41LS4zMjUuODI1UTI0LjUgMTAgMjQgMTBabTAgMzUuNXEtLjUgMC0uODI1LS4zMjUtLjMyNS0uMzI1LS4zMjUtLjgyNXYtNS4ycTAtLjUuMzI1LS44MjVRMjMuNSAzOCAyNCAzOHEuNSAwIC44MjUuMzI1LjMyNS4zMjUuMzI1LjgyNXY1LjJxMCAuNS0uMzI1LjgyNS0uMzI1LjMyNS0uODI1LjMyNVpNMTIuNSAxNC4xbC0zLTIuOTVxLS4zNS0uMzUtLjMyNS0uODI1UTkuMiA5Ljg1IDkuNSA5LjVxLjM1LS4zNS44LS4zNS40NSAwIC44NS4zNWwyLjk1IDNxLjMuMzUuMy44IDAgLjQ1LS4zLjgtLjMuMy0uNzc1LjMtLjQ3NSAwLS44MjUtLjNabTI0LjM1IDI0LjQtMi45NS0zcS0uMy0uMzUtLjMtLjggMC0uNDUuMzUtLjguMjUtLjM1LjcyNS0uMzV0LjgyNS4zNWwzIDIuOTVxLjM1LjM1LjMyNS44MjUtLjAyNS40NzUtLjMyNS44MjUtLjM1LjM1LS44LjM1LS40NSAwLS44NS0uMzVaTTMzLjkgMTQuMXEtLjM1LS4zNS0uMzUtLjggMC0uNDUuMzUtLjhsMi45NS0zcS4zNS0uMzUuODI1LS4zMjUuNDc1LjAyNS44MjUuMzI1LjM1LjM1LjM1LjggMCAuNDUtLjM1Ljg1bC0zIDIuOTVxLS4zLjMtLjc3NS4zLS40NzUgMC0uODI1LS4zWk05LjUgMzguNXEtLjM1LS4zNS0uMzUtLjggMC0uNDUuMzUtLjg1bDMtMi45NXEuMzUtLjM1LjgtLjM1LjQ1IDAgLjguMzUuMzUuMy4zMjUuNzc1LS4wMjUuNDc1LS4zMjUuODI1bC0yLjk1IDNxLS40LjM1LS44NS4zNS0uNDUgMC0uOC0uMzVaTTI0IDI0WiIvPjwvc3ZnPg==';
	Editor.thinDarkImage = 'data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIGhlaWdodD0iNDgiIHdpZHRoPSI0OCI+PHBhdGggZD0iTTI0LjA1IDQxcS03LjEgMC0xMi4wNS00Ljk1UTcuMDUgMzEuMSA3LjA1IDI0cTAtNi44IDQuNi0xMS42NSA0LjYtNC44NSAxMS4zLTUuMjUuMiAwIC40NS4wMjV0LjcuMDI1UTIyLjc1IDguNyAyMiAxMC43MjVxLS43NSAyLjAyNS0uNzUgNC4yNzUgMCA0LjkgMy40NSA4LjM1IDMuNDUgMy40NSA4LjM1IDMuNDUgMi4yIDAgNC4yNzUtLjY3NVQ0MC45IDI0LjJxMCAuMzUuMDI1LjU1LjAyNS4yLjAyNS4zNS0uNCA2LjctNS4yNSAxMS4zUTMwLjg1IDQxIDI0LjA1IDQxWm0wLTIuMjVxNS4xNSAwIDkuMDc1LTMuMTI1UTM3LjA1IDMyLjUgMzguMiAyOC4xcS0xLjIuNS0yLjUuNzI1LTEuMy4yMjUtMi42NS4yMjUtNS44NSAwLTkuOTUtNC4xVDE5IDE1cTAtMS4xNS4yMjUtMi40MjVUMjAgOS43NXEtNC42NSAxLjQtNy42NSA1LjM3NVQ5LjM1IDI0cTAgNi4xNSA0LjI3NSAxMC40NSA0LjI3NSA0LjMgMTAuNDI1IDQuM1ptLS4yNS0xNC41WiIvPjwvc3ZnPg==';
	Editor.thinCommentImage = 'data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIGhlaWdodD0iNDgiIHdpZHRoPSI0OCI+PHBhdGggZD0iTTEyLjUgMjcuNWgyM3YtMi4yNWgtMjNabTAtNi4zNWgyM3YtMi4zaC0yM1ptMC02LjRoMjNWMTIuNWgtMjNaTTQzIDQyLjEgMzUuOSAzNWgtMjhxLTEuMTUgMC0yLjAyNS0uODc1VDUgMzIuMVY3LjlxMC0xLjE1Ljg3NS0yLjAyNVQ3LjkgNWgzMi4ycTEuMiAwIDIuMDUuODc1UTQzIDYuNzUgNDMgNy45Wk03LjI1IDcuOXYyNC44NUgzNi45bDMuODUgMy44NVY3LjlxMC0uMy0uMTc1LS40NzVUNDAuMSA3LjI1SDcuOXEtLjMgMC0uNDc1LjE3NVQ3LjI1IDcuOVptMCAwdjI4LjdWNy4yNSA3LjlaIi8+PC9zdmc+';
	Editor.lightDarkCommentImage = 'data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIGhlaWdodD0iMjRweCIgdmlld0JveD0iMCAtOTYwIDk2MCA5NjAiIHdpZHRoPSIyNHB4IiBzdHlsZT0iY29sb3Itc2NoZW1lOmxpZ2h0IGRhcms7IiBmaWxsPSJsaWdodC1kYXJrKCMwMDAwMDAsI2ZmZmZmZikiPjxwYXRoIGQ9Ik0yNDAtNDAwaDQ4MHYtODBIMjQwdjgwWm0wLTEyMGg0ODB2LTgwSDI0MHY4MFptMC0xMjBoNDgwdi04MEgyNDB2ODBaTTgwLTgwdi03MjBxMC0zMyAyMy41LTU2LjVUMTYwLTg4MGg2NDBxMzMgMCA1Ni41IDIzLjVUODgwLTgwMHY0ODBxMCAzMy0yMy41IDU2LjVUODAwLTI0MEgyNDBMODAtODBabTEyNi0yNDBoNTk0di00ODBIMTYwdjUyNWw0Ni00NVptLTQ2IDB2LTQ4MCA0ODBaIi8+PC9zdmc+';
	Editor.thinMenuImage = 'data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIGhlaWdodD0iNDgiIHdpZHRoPSI0OCI+PHBhdGggZD0iTTEzLjUgMjYuMTVxLjkgMCAxLjUyNS0uNjI1LjYyNS0uNjI1LjYyNS0xLjUyNSAwLS45LS42MjUtMS41MjUtLjYyNS0uNjI1LTEuNTI1LS42MjUtLjkgMC0xLjUyNS42MjUtLjYyNS42MjUtLjYyNSAxLjUyNSAwIC45LjYyNSAxLjUyNS42MjUuNjI1IDEuNTI1LjYyNVptMTAuNSAwcS45IDAgMS41MjUtLjYyNS42MjUtLjYyNS42MjUtMS41MjUgMC0uOS0uNjI1LTEuNTI1UTI0LjkgMjEuODUgMjQgMjEuODVxLS45IDAtMS41MjUuNjI1LS42MjUuNjI1LS42MjUgMS41MjUgMCAuOS42MjUgMS41MjUuNjI1LjYyNSAxLjUyNS42MjVabTEwLjUgMHEuODUgMCAxLjQ3NS0uNjI1UTM2LjYgMjQuOSAzNi42IDI0cTAtLjktLjYyNS0xLjUyNS0uNjI1LS42MjUtMS41MjUtLjYyNS0uODUgMC0xLjQ3NS42MjUtLjYyNS42MjUtLjYyNSAxLjUyNSAwIC45LjYyNSAxLjUyNS42MjUuNjI1IDEuNTI1LjYyNVpNMjQgNDNxLTMuOTUgMC03LjQtMS41dC02LjAyNS00LjA3NVE4IDM0Ljg1IDYuNSAzMS40VDUgMjRxMC0zLjk1IDEuNS03LjQyNVE4IDEzLjEgMTAuNTc1IDEwLjU1IDEzLjE1IDggMTYuNiA2LjVUMjQgNXEzLjk1IDAgNy40MjUgMS41UTM0LjkgOCAzNy40NSAxMC41NSA0MCAxMy4xIDQxLjUgMTYuNTc1IDQzIDIwLjA1IDQzIDI0cTAgMy45NS0xLjUgNy40dC00LjA1IDYuMDI1UTM0LjkgNDAgMzEuNDI1IDQxLjUgMjcuOTUgNDMgMjQgNDNabTAtMi4yNXE3IDAgMTEuODc1LTQuOVQ0MC43NSAyNHEwLTctNC44NzUtMTEuODc1VDI0IDcuMjVxLTYuOTUgMC0xMS44NSA0Ljg3NVE3LjI1IDE3IDcuMjUgMjRxMCA2Ljk1IDQuOSAxMS44NSA0LjkgNC45IDExLjg1IDQuOVpNMjQgMjRaIi8+PC9zdmc+';
	// The host's Save, Save & Exit and Exit folded into one menu in narrow
	// embeds of the simple theme (updateSimpleEmbedMenu in SimpleClassic.js)
	Editor.thinSaveImage = 'data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIGhlaWdodD0iNDgiIHdpZHRoPSI0OCIgdmlld0JveD0iMCAwIDQ4IDQ4Ij48ZyBmaWxsPSJub25lIiBzdHJva2U9IiMwMDAiIHN0cm9rZS13aWR0aD0iMi4yNSIgc3Ryb2tlLWxpbmVqb2luPSJyb3VuZCI+PHBhdGggZD0iTTEwLjUgNy42aDIyLjZsNy4zIDcuM3YyMi42cTAgMi45LTIuOSAyLjloLTI3cS0yLjkgMC0yLjktMi45di0yN3EwLTIuOSAyLjktMi45WiIvPjxwYXRoIGQ9Ik0xNS4yIDcuNnY4LjZoMTQuNlY3LjYiLz48Y2lyY2xlIGN4PSIyNCIgY3k9IjI5LjgiIHI9IjQuOCIvPjwvZz48L3N2Zz4=';
	Editor.thinViewImage = 'data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIGhlaWdodD0iNDgiIHdpZHRoPSI0OCI+PHBhdGggZD0iTTUgMzlWOWgzOHYzMFptMjguNTUtMjAuNmg3LjJ2LTcuMTVoLTcuMlptMCA4Ljk1aDcuMnYtNi43aC03LjJabS0yNi4zIDkuNEgzMS4zdi0yNS41SDcuMjVabTI2LjMgMGg3LjJWMjkuNmgtNy4yWiIvPjwvc3ZnPg==';
	Editor.thinUserAddImage = 'data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIGhlaWdodD0iNDgiIHdpZHRoPSI0OCI+PHBhdGggZD0iTTM2LjYgMjcuNXYtNi4zNWgtNi4zNXYtMi4zaDYuMzVWMTIuNWgyLjN2Ni4zNWg2LjM1djIuM0gzOC45djYuMzVaTTE4IDIzLjM1cS0yLjkgMC00Ljc3NS0xLjg3NVExMS4zNSAxOS42IDExLjM1IDE2LjdxMC0yLjkgMS44NzUtNC43NVQxOCAxMC4xcTIuOSAwIDQuNzc1IDEuODUgMS44NzUgMS44NSAxLjg3NSA0Ljc1dC0xLjg3NSA0Ljc3NVEyMC45IDIzLjM1IDE4IDIzLjM1Wk0zIDM4LjZ2LTMuOHEwLTEuNS44LTIuNzV0Mi4yNS0xLjlxMy40NS0xLjUgNi4yNzUtMi4xNSAyLjgyNS0uNjUgNS42NzUtLjY1IDIuODUgMCA1LjY1LjY1IDIuOC42NSA2LjI1IDIuMTUgMS40NS43IDIuMjc1IDEuOTI1VDMzIDM0Ljh2My44Wm0yLjI1LTIuMjVoMjUuNVYzNC44cTAtLjc1LS41LTEuNDc1LS41LS43MjUtMS4zLTEuMTI1LTMuMi0xLjUtNS42NzUtMi4wNVEyMC44IDI5LjYgMTggMjkuNnEtMi44IDAtNS4zLjU1VDcgMzIuMnEtLjguNC0xLjI3NSAxLjEyNS0uNDc1LjcyNS0uNDc1IDEuNDc1Wk0xOCAyMS4xcTEuODUgMCAzLjEtMS4yNXQxLjI1LTMuMTVxMC0xLjg1LTEuMjUtMy4xVDE4IDEyLjM1cS0xLjg1IDAtMy4xIDEuMjV0LTEuMjUgMy4xcTAgMS45IDEuMjUgMy4xNVQxOCAyMS4xWm0wLTQuNFptMCAxOS42NVoiLz48L3N2Zz4=';
	Editor.thinSearchImage = 'data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIGhlaWdodD0iNDgiIHdpZHRoPSI0OCIgdmlld0JveD0iMCAwIDQ4IDQ4Ij48Y2lyY2xlIGN4PSIyMCIgY3k9IjIwIiByPSIxMi41IiBmaWxsPSJub25lIiBzdHJva2U9IiMwMDAiIHN0cm9rZS13aWR0aD0iMi4zIi8+PHBhdGggZD0iTTI5LjIgMjkuMkw0MS41IDQxLjUiIHN0cm9rZT0iIzAwMCIgc3Ryb2tlLXdpZHRoPSIyLjMiIHN0cm9rZS1saW5lY2FwPSJyb3VuZCIvPjwvc3ZnPg==';
	Editor.thinUserFlashImage = 'data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIGhlaWdodD0iNDgiIHdpZHRoPSI0OCI+PHBhdGggZD0iTTkgMzguNnYtMy44cTAtMS42Ljg1LTIuOC44NS0xLjIgMi4yLTEuODUgMy4yLTEuNCA2LjEyNS0yLjEgMi45MjUtLjcgNS44MjUtLjcgMS40NSAwIDIuOS4xNzV0Mi45LjUyNXYyLjJxLTEuNDUtLjM1LTIuODc1LS41UTI1LjUgMjkuNiAyNCAyOS42cS0yLjc1IDAtNS40LjYtMi42NS42LTUuNiAyLS43NS40LTEuMjUgMS4xMjV0LS41IDEuNDc1djEuNTVIMjkuOHYyLjI1Wm0yLjI1LTIuMjVIMjkuOFptMTIuNzUtMTNxLTIuOSAwLTQuNzc1LTEuODc1UTE3LjM1IDE5LjYgMTcuMzUgMTYuN3EwLTIuOSAxLjg3NS00Ljc1VDI0IDEwLjFxMi45IDAgNC43NzUgMS44NSAxLjg3NSAxLjg1IDEuODc1IDQuNzV0LTEuODc1IDQuNzc1UTI2LjkgMjMuMzUgMjQgMjMuMzVabTAtMi4yNXExLjg1IDAgMy4xLTEuMjV0MS4yNS0zLjE1cTAtMS44NS0xLjI1LTMuMVQyNCAxMi4zNXEtMS44NSAwLTMuMSAxLjI1dC0xLjI1IDMuMXEwIDEuOSAxLjI1IDMuMTVUMjQgMjEuMVptMC00LjRabTEyLjg1IDI4LjA1di03LjhoLTMuNHYtMTAuMWg5LjE1bC0zLjggNy42NWgzLjdaIi8+PC9zdmc+';
	Editor.thinShareImage = 'data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIGhlaWdodD0iNDgiIHdpZHRoPSI0OCI+PHBhdGggZD0iTTExLjkgNDVxLTEuMiAwLTIuMDUtLjg1UTkgNDMuMyA5IDQyLjFWMTguOHEwLTEuMTUuODUtMiAuODUtLjg1IDIuMDUtLjg1aDYuOXYyLjI1aC02LjlxLS4yNSAwLS40NS4ydC0uMi40djIzLjNxMCAuMjUuMi40NXQuNDUuMmgyNC4ycS4yNSAwIC40NS0uMnQuMi0uNDVWMTguOHEwLS4yLS4yLS40dC0uNDUtLjJoLTYuOTV2LTIuMjVoNi45NXExLjIgMCAyLjA1Ljg1Ljg1Ljg1Ljg1IDJ2MjMuM3EwIDEuMi0uODUgMi4wNS0uODUuODUtMi4wNS44NVptMTAuOTUtMTQuNVY4LjFsLTQuNiA0LjU1LTEuNjUtMS42IDcuMzUtNy4zNSA3LjM1IDcuMzUtMS42IDEuNi00LjYtNC41NXYyMi40WiIvPjwvc3ZnPg==';
	Editor.thinTextImage = 'data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIGhlaWdodD0iNDgiIHdpZHRoPSI0OCI+PHBhdGggZD0iTTMuNCA0NC42di05LjI1aDMuNTV2LTIyLjdIMy40VjMuNGg5LjI1djMuNTVoMjIuN1YzLjRoOS4yNXY5LjI1aC0zLjU1djIyLjdoMy41NXY5LjI1aC05LjI1di0zLjU1aC0yMi43djMuNTVabTkuMjUtNS44NWgyMi43di0zLjRoMy40di0yMi43aC0zLjR2LTMuNGgtMjIuN3YzLjRoLTMuNHYyMi43aDMuNFptMy4xNS02LjI1IDcuMzUtMTkuMTVoMS42NWw3LjQ1IDE5LjE1aC0yLjFMMjggMjdoLTcuODVsLTIuMSA1LjVabTQuOTUtNy4zNWg2LjVMMjQuMSAxNi44aC0uM1ptLTE1LjEtMTQuOGg0Ljd2LTQuN2gtNC43Wm0zMiAwaDQuN3YtNC43aC00LjdabTAgMzJoNC43di00LjdoLTQuN1ptLTMyIDBoNC43di00LjdoLTQuN1ptMzItMzJabTAgMjcuM1ptLTI3LjMgMFptMC0yNy4zWiIvPjwvc3ZnPg==';
	Editor.thinRectangleImage = 'data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIGhlaWdodD0iNDgiIHdpZHRoPSI0OCI+PHBhdGggZD0iTTUgMzlWOWgzOHYzMFptMi4yNS0yLjI1aDMzLjV2LTI1LjVINy4yNVptMCAwdi0yNS41IDI1LjVaIi8+PC9zdmc+';
	// The icon of the Layout menu of Classic (Editor.layoutImage of grapheditor),
	// its three boxes and their connectors, in the box and the weight of the thin
	// icons (lines of 1.125 px from 2.5 to 21.5 px of the 24 px button): the Layout
	// menu of the top bar of Simple (simpleLayoutElt in SimpleClassic.js)
	Editor.thinLayoutImage = 'data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIGhlaWdodD0iNDgiIHdpZHRoPSI0OCIgdmlld0JveD0iMCAwIDI0IDI0IiBmaWxsPSJub25lIiBzdHJva2U9IiMwMDAiIHN0cm9rZS13aWR0aD0iMS4xMjUiPjxyZWN0IHg9IjMuMDUiIHk9IjkuNyIgd2lkdGg9IjUuNTUiIGhlaWdodD0iNC42Ii8+PHJlY3QgeD0iMTUuNCIgeT0iNC45NSIgd2lkdGg9IjUuNTUiIGhlaWdodD0iNC42Ii8+PHJlY3QgeD0iMTUuNCIgeT0iMTQuNDUiIHdpZHRoPSI1LjU1IiBoZWlnaHQ9IjQuNiIvPjxwYXRoIGQ9Ik04LjYgMTJIMTJNMTUuNCA3LjI1SDEyVjE2Ljc1SDE1LjQiLz48L3N2Zz4=';
	// Four rounded squares in the box and the weight of the thin icons: the
	// Pages button of the top bar of Simple without the page tabs, which opens
	// the page overview (createSimplePagesButton in SimpleClassic.js)
	Editor.thinPagesImage = 'data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIGhlaWdodD0iNDgiIHdpZHRoPSI0OCIgdmlld0JveD0iMCAwIDI0IDI0IiBmaWxsPSJub25lIiBzdHJva2U9IiMwMDAiIHN0cm9rZS13aWR0aD0iMS4xMjUiPjxyZWN0IHg9IjMuNSIgeT0iMy41IiB3aWR0aD0iNyIgaGVpZ2h0PSI3IiByeD0iMS4zIi8+PHJlY3QgeD0iMTMuNSIgeT0iMy41IiB3aWR0aD0iNyIgaGVpZ2h0PSI3IiByeD0iMS4zIi8+PHJlY3QgeD0iMy41IiB5PSIxMy41IiB3aWR0aD0iNyIgaGVpZ2h0PSI3IiByeD0iMS4zIi8+PHJlY3QgeD0iMTMuNSIgeT0iMTMuNSIgd2lkdGg9IjciIGhlaWdodD0iNyIgcng9IjEuMyIvPjwvc3ZnPg==';
	Editor.thinDataImage = 'data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIGhlaWdodD0iNDgiIHdpZHRoPSI0OCI+PHBhdGggZD0iTTI4Ljg1IDM5LjF2LTIuMjVIMzRxMS4yIDAgMi4wMjUtLjgyNVQzNi44NSAzNHYtNC45cTAtMS43NSAxLjA3NS0zLjEyNXQyLjcyNS0xLjgyNXYtLjNxLTEuNjUtLjQ1LTIuNzI1LTEuODI1UTM2Ljg1IDIwLjY1IDM2Ljg1IDE4LjlWMTRxMC0xLjItLjgyNS0yLjAyNVQzNCAxMS4xNWgtNS4xNVY4LjlIMzRxMi4xNSAwIDMuNjI1IDEuNVQzOS4xIDE0djQuOXEwIDEuMjUuODUgMi4wNzUuODUuODI1IDIuMS44MjVoLjg1djQuNGgtLjg1cS0xLjI1IDAtMi4xLjgyNS0uODUuODI1LS44NSAyLjA3NVYzNHEwIDIuMS0xLjUgMy42VDM0IDM5LjFaTTE0IDM5LjFxLTIuMTUgMC0zLjYyNS0xLjVUOC45IDM0di00LjlxMC0xLjI1LS44NS0yLjA3NS0uODUtLjgyNS0yLjEtLjgyNUg1LjF2LTQuNGguODVxMS4yNSAwIDIuMS0uODI1Ljg1LS44MjUuODUtMi4wNzVWMTRxMC0yLjEgMS41LTMuNlQxNCA4LjloNS4xNXYyLjI1SDE0cS0xLjIgMC0yLjAyNS44MjVUMTEuMTUgMTR2NC45cTAgMS43NS0xLjA3NSAzLjEyNVQ3LjM1IDIzLjg1di4zcTEuNjUuNDUgMi43MjUgMS44MjVRMTEuMTUgMjcuMzUgMTEuMTUgMjkuMVYzNHEwIDEuMi44MjUgMi4wMjVUMTQgMzYuODVoNS4xNXYyLjI1WiIvPjwvc3ZnPg==';
	Editor.thinExpandImage = 'data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIGhlaWdodD0iNDgiIHdpZHRoPSI0OCI+PHBhdGggZD0iTTI0IDMwLjEgMTIuNyAxOC43NWwxLjYtMS42IDkuNyA5LjcgOS43LTkuNyAxLjYgMS42NVoiLz48L3N2Zz4=';
	Editor.thinGridImage = 'data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIGhlaWdodD0iNDgiIHZpZXdCb3g9IjAgLTk2MCA5NjAgOTYwIiB3aWR0aD0iNDgiPjxwYXRoIGQ9Ik0yMjMuMjkxLTE1NC41cS0yOS4xMTcgMC00OC45NTQtMTkuODM3VDE1NC41LTIyMy4yOTFxMC0yOS4xMTggMTkuODM3LTQ4LjkxM1ExOTQuMTc0LTI5MiAyMjMuMjkxLTI5MnEyOS4xMTggMCA0OC45MTMgMTkuNzk2UTI5Mi0yNTIuNDA5IDI5Mi0yMjMuMjkxcTAgMjkuMTE3LTE5Ljc5NiA0OC45NTQtMTkuNzk1IDE5LjgzNy00OC45MTMgMTkuODM3Wm0yNTYuOCAwcS0yOS4wNDggMC00OC44ODUtMTkuODM3LTE5LjgzNi0xOS44MzctMTkuODM2LTQ4Ljk1NCAwLTI5LjExOCAxOS43NDUtNDguOTEzUTQ1MC44NjEtMjkyIDQ3OS45MDktMjkydDQ4Ljg4NSAxOS43OTZxMTkuODM2IDE5Ljc5NSAxOS44MzYgNDguOTEzIDAgMjkuMTE3LTE5Ljc0NSA0OC45NTQtMTkuNzQ2IDE5LjgzNy00OC43OTQgMTkuODM3Wm0yNTYuNjE4IDBxLTI5LjExOCAwLTQ4LjkxMy0xOS44MzdRNjY4LTE5NC4xNzQgNjY4LTIyMy4yOTFxMC0yOS4xMTggMTkuNzk2LTQ4LjkxM1E3MDcuNTkxLTI5MiA3MzYuNzA5LTI5MnEyOS4xMTcgMCA0OC45NTQgMTkuNzk2IDE5LjgzNyAxOS43OTUgMTkuODM3IDQ4LjkxMyAwIDI5LjExNy0xOS44MzcgNDguOTU0VDczNi43MDktMTU0LjVaTTIyMy4yOTEtNDExLjM3cS0yOS4xMTcgMC00OC45NTQtMTkuNzQ1LTE5LjgzNy0xOS43NDYtMTkuODM3LTQ4Ljc5NHQxOS44MzctNDguODg1cTE5LjgzNy0xOS44MzYgNDguOTU0LTE5LjgzNiAyOS4xMTggMCA0OC45MTMgMTkuNzQ1UTI5Mi01MDkuMTM5IDI5Mi00ODAuMDkxdC0xOS43OTYgNDguODg1cS0xOS43OTUgMTkuODM2LTQ4LjkxMyAxOS44MzZabTI1Ni44IDBxLTI5LjA0OCAwLTQ4Ljg4NS0xOS43NDUtMTkuODM2LTE5Ljc0Ni0xOS44MzYtNDguNzk0dDE5Ljc0NS00OC44ODVxMTkuNzQ2LTE5LjgzNiA0OC43OTQtMTkuODM2dDQ4Ljg4NSAxOS43NDVxMTkuODM2IDE5Ljc0NiAxOS44MzYgNDguNzk0dC0xOS43NDUgNDguODg1cS0xOS43NDYgMTkuODM2LTQ4Ljc5NCAxOS44MzZabTI1Ni42MTggMHEtMjkuMTE4IDAtNDguOTEzLTE5Ljc0NVE2NjgtNDUwLjg2MSA2NjgtNDc5LjkwOXQxOS43OTYtNDguODg1cTE5Ljc5NS0xOS44MzYgNDguOTEzLTE5LjgzNiAyOS4xMTcgMCA0OC45NTQgMTkuNzQ1IDE5LjgzNyAxOS43NDYgMTkuODM3IDQ4Ljc5NHQtMTkuODM3IDQ4Ljg4NXEtMTkuODM3IDE5LjgzNi00OC45NTQgMTkuODM2Wk0yMjMuMjkxLTY2OHEtMjkuMTE3IDAtNDguOTU0LTE5Ljc5Ni0xOS44MzctMTkuNzk1LTE5LjgzNy00OC45MTMgMC0yOS4xMTcgMTkuODM3LTQ4Ljk1NHQ0OC45NTQtMTkuODM3cTI5LjExOCAwIDQ4LjkxMyAxOS44MzdRMjkyLTc2NS44MjYgMjkyLTczNi43MDlxMCAyOS4xMTgtMTkuNzk2IDQ4LjkxM1EyNTIuNDA5LTY2OCAyMjMuMjkxLTY2OFptMjU2LjggMHEtMjkuMDQ4IDAtNDguODg1LTE5Ljc5Ni0xOS44MzYtMTkuNzk1LTE5LjgzNi00OC45MTMgMC0yOS4xMTcgMTkuNzQ1LTQ4Ljk1NCAxOS43NDYtMTkuODM3IDQ4Ljc5NC0xOS44Mzd0NDguODg1IDE5LjgzN3ExOS44MzYgMTkuODM3IDE5LjgzNiA0OC45NTQgMCAyOS4xMTgtMTkuNzQ1IDQ4LjkxM1E1MDkuMTM5LTY2OCA0ODAuMDkxLTY2OFptMjU2LjYxOCAwcS0yOS4xMTggMC00OC45MTMtMTkuNzk2UTY2OC03MDcuNTkxIDY2OC03MzYuNzA5cTAtMjkuMTE3IDE5Ljc5Ni00OC45NTQgMTkuNzk1LTE5LjgzNyA0OC45MTMtMTkuODM3IDI5LjExNyAwIDQ4Ljk1NCAxOS44Mzd0MTkuODM3IDQ4Ljk1NHEwIDI5LjExOC0xOS44MzcgNDguOTEzUTc2NS44MjYtNjY4IDczNi43MDktNjY4WiIvPjwvc3ZnPg==';
	Editor.thinOpenImage = 'data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIGhlaWdodD0iMjQiIHZpZXdCb3g9IjAgLTk2MCA5NjAgOTYwIiB3aWR0aD0iMjQiPjxwYXRoIGQ9Ik0yNDAtODBxLTMzIDAtNTYuNS0yMy41VDE2MC0xNjB2LTY0MHEwLTMzIDIzLjUtNTYuNVQyNDAtODgwaDMyMGwyNDAgMjQwdjI0MGgtODB2LTIwMEg1MjB2LTIwMEgyNDB2NjQwaDM2MHY4MEgyNDBabTYzOCAxNUw3NjAtMTgzdjg5aC04MHYtMjI2aDIyNnY4MGgtOTBsMTE4IDExOC01NiA1N1ptLTYzOC05NXYtNjQwIDY0MFoiLz48L3N2Zz4=';
	Editor.selectImage = 'data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIGhlaWdodD0iMjRweCIgdmlld0JveD0iMCAtOTYwIDk2MCA5NjAiIHdpZHRoPSIyNHB4IiBmaWxsPSIjMDAwMDAwIj48cGF0aCBkPSJNMjAwLTEyMHEtMzMgMC01Ni41LTIzLjVUMTIwLTIwMHYtNTYwcTAtMzMgMjMuNS01Ni41VDIwMC04NDBoNTYwcTggMCAxNSAxLjV0MTQgNC41bC03NCA3NEgyMDB2NTYwaDU2MHYtMjY2bDgwLTgwdjM0NnEwIDMzLTIzLjUgNTYuNVQ3NjAtMTIwSDIwMFptMjYxLTE2MEwyMzUtNTA2bDU2LTU2IDE3MCAxNzAgMzY3LTM2NyA1NyA1NS00MjQgNDI0WiIvPjwvc3ZnPg==';

	/**
	 * 
	 */
	Editor.styles = [{},
		{commonStyle: {fontColor: '#393C56', strokeColor: '#E07A5F', fillColor: '#F2CC8F'},	
			graph: {background: '#F4F1DE', gridColor: '#D4D0C0'}},
		{vertexStyle: {strokeColor: '#BAC8D3', fillColor: '#09555B', fontColor: '#EEEEEE'},
			edgeStyle: {strokeColor: '#0B4D6A'}},
		{vertexStyle: {strokeColor: '#FFFFFF', fillColor: '#182E3E', fontColor: '#FFFFFF'},
			edgeStyle: {strokeColor: '#23445D'},
			graph: {background: '#FCE7CD', gridColor: '#CFBDA8'}},
		{vertexStyle: {strokeColor: '#D0CEE2', fillColor: '#5D7F99'},
			edgeStyle: {strokeColor: '#736CA8'},
			commonStyle: {fontColor: '#1A1A1A'}},
		{commonStyle: {fontColor: '#46495D', strokeColor: '#788AA3', fillColor: '#B2C9AB'}},
		{commonStyle: {fontColor: '#5AA9E6', strokeColor: '#FF6392', fillColor: '#FFE45E'}},
		{commonStyle: {fontColor: '#E4FDE1', strokeColor: '#028090', fillColor: '#F45B69'},
			graph: {background: '#114B5F', gridColor: '#0B3240'}},
		{commonStyle: {fontColor: '#FEFAE0', strokeColor: '#DDA15E', fillColor: '#BC6C25'},
			graph: {background: '#283618', gridColor: '#48632C'}},
			{commonStyle: {fontColor: '#143642', strokeColor: '#0F8B8D', fillColor: '#FAE5C7'},
			edgeStyle: {strokeColor: '#A8201A'},
			graph: {background: '#DAD2D8', gridColor: '#ABA4A9'}},
		{},
		{vertexStyle: {strokeColor: '#D0CEE2', fillColor: '#FAD9D5'},
			edgeStyle: {strokeColor: '#09555B'},
			commonStyle: {fontColor: '#1A1A1A'}},
		{commonStyle: {fontColor: '#1D3557', strokeColor: '#457B9D', fillColor: '#A8DADC'},	
			graph: {background: '#F1FAEE'}},
		{commonStyle: {fontColor: '#095C86', strokeColor: '#AF45ED', fillColor: '#F694C1'},
			edgeStyle: {strokeColor: '#60E696'}},
		{commonStyle: {fontColor: '#5C5C5C', strokeColor: '#006658', fillColor: '#21C0A5'}},
		{vertexStyle: {strokeColor: '#FFFFFF', fillColor: '#F08E81'},
			edgeStyle: {strokeColor: '#182E3E'},
			commonStyle: {fontColor: '#1A1A1A'},
			graph: {background: '#B0E3E6', gridColor: '#87AEB0'}},
		{vertexStyle: {strokeColor: '#909090', fillColor: '#F5AB50'},
			edgeStyle: {strokeColor: '#182E3E'},
			commonStyle: {fontColor: '#1A1A1A'},
			graph: {background: '#EEEEEE'}},
		{vertexStyle: {strokeColor: '#BAC8D3', fillColor: '#B1DDF0', fontColor: '#182E3E'},
			edgeStyle: {strokeColor: '#EEEEEE', fontColor: '#FFFFFF'},
			graph: {background: '#09555B', gridColor: '#13B4C2'}},
		{vertexStyle: {strokeColor: '#EEEEEE', fillColor: '#56517E', fontColor: '#FFFFFF'},
			edgeStyle: {strokeColor: '#182E3E'},
			graph: {background: '#FAD9D5', gridColor: '#BFA6A3'}},
		{vertexStyle: {fillColor: '#EEEEEE', fontColor: '#1A1A1A'},
			edgeStyle: {fontColor: '#FFFFFF'},
			commonStyle: {strokeColor: '#FFFFFF'},
			graph: {background: '#182E3E', gridColor: '#4D94C7'}}];
	
	/**
	 * Returns the given entries of the configuration key styles for the themes
	 * of Format.js: the same array if no entry has styles by kind, else a
	 * copy in which each entry with styles by kind and without commonStyle,
	 * vertexStyle and edgeStyle also has the fill, line and font colors of its
	 * process (over vertex) as vertexStyle and the line and font colors of its
	 * connectors as edgeStyle (name, background, adaptiveColors and arcSize
	 * are only for the Diagram tab of Fusion, see Editor.getConfigStyleTheme).
	 */
	Editor.getClassicStyleEntries = function(styles)
	{
		var result = styles;

		var color = function(value)
		{
			return (typeof value === 'string' && /^[#a-zA-Z0-9(), .%-]{1,100}$/.test(value)) ? value : null;
		};

		var pick = function(keys, names)
		{
			var picked = null;

			for (var i = 0; i < names.length; i++)
			{
				for (var j = 0; j < keys.length; j++)
				{
					var value = (keys[j] != null && typeof keys[j] === 'object' &&
						Object.prototype.hasOwnProperty.call(keys[j], names[i])) ?
						color(keys[j][names[i]]) : null;

					if (value != null)
					{
						picked = picked || {};
						picked[names[i]] = value;
					}
				}
			}

			return picked;
		};

		for (var i = 0; i < styles.length; i++)
		{
			var entry = styles[i];

			if (entry != null && typeof entry === 'object' && entry.styles != null &&
				typeof entry.styles === 'object' && entry.commonStyle == null &&
				entry.vertexStyle == null && entry.edgeStyle == null)
			{
				if (result === styles)
				{
					result = styles.slice();
				}

				var copy = {};
				var keys = Object.keys(entry);

				for (var j = 0; j < keys.length; j++)
				{
					if (keys[j] != '__proto__' && keys[j] != 'constructor' && keys[j] != 'prototype')
					{
						copy[keys[j]] = entry[keys[j]];
					}
				}

				var s = entry.styles;
				var vertex = pick([s.vertex, s.process], ['fillColor', 'strokeColor', 'fontColor']);
				var edge = pick([s.edge], ['strokeColor', 'fontColor']);

				if (vertex != null)
				{
					copy.vertexStyle = vertex;
				}

				if (edge != null)
				{
					copy.edgeStyle = edge;
				}

				result[i] = copy;
			}
		}

		return result;
	};

	/**
	 * The Classic colors of the Diagram tab: the entries of Editor.styles by
	 * their index that Fusion shows with a name, some adjusted (entry, which
	 * replaces the entry of Editor.styles, so Classic keeps its themes; with
	 * textDefault text gets the default font color). The other entries are
	 * only in Classic (Slate is in Mono and Indigo in Navy). The named themes
	 * of the Style tab of Simple show the same (the feature namedThemes,
	 * DiagramStylePanel.getNamedGraphStyles in Format.js).
	 */
	Editor.fusionClassicThemes = [{name: 'themeSand', index: 1},
		{name: 'themeTeal', index: 2, textDefault: true},
		{name: 'themeNavy', index: 3, textDefault: true},
		{name: 'themeSage', index: 5, entry: {commonStyle: {fontColor: '#33364A',
			strokeColor: '#788AA3', fillColor: '#B2C9AB'}}},
		{name: 'themeCream', index: 9},
		{name: 'themeBlush', index: 11},
		{name: 'themeAqua', index: 12},
		{name: 'themeCoral', index: 15, entry: {vertexStyle: {strokeColor: '#FFFFFF', fillColor: '#F08E81'},
			edgeStyle: {strokeColor: '#182E3E'}, commonStyle: {fontColor: 'light-dark(#1A1A1A, #FFFFFF)'}}},
		{name: 'themeApricot', index: 16},
		{name: 'themeSky', index: 17, entry: {vertexStyle: {strokeColor: '#BAC8D3', fillColor: '#B1DDF0',
			fontColor: '#182E3E'}, edgeStyle: {strokeColor: '#4A7A96'}}}];

	/**
	 * Maximum length of the configured name.
	 */
	Editor.calmMaxNameLength = 40;

	/**
	 * Returns the name of the given theme of the configuration (name: a string
	 * or an object with a string per language code, with the language of the
	 * app, then its main language, then en, then the first string) or null.
	 */
	Editor.getStyleThemeName = function(name)
	{
		var result = null;

		if (typeof name === 'string')
		{
			result = name;
		}
		else if (name != null && typeof name === 'object' && !Array.isArray(name))
		{
			var lang = (typeof mxClient !== 'undefined' && mxClient.language != null) ?
				String(mxClient.language) : 'en';
			var keys = [lang, lang.split(/[-_]/)[0], 'en'];

			for (var i = 0; i < keys.length && result == null; i++)
			{
				if (Object.prototype.hasOwnProperty.call(name, keys[i]) &&
					typeof name[keys[i]] === 'string')
				{
					result = name[keys[i]];
				}
			}

			var all = Object.keys(name);

			for (var i = 0; i < all.length && result == null; i++)
			{
				if (typeof name[all[i]] === 'string')
				{
					result = name[all[i]];
				}
			}
		}

		result = (result != null) ? mxUtils.trim(result) : null;

		return (result != null && result.length > 0) ?
			result.substring(0, Editor.calmMaxNameLength) : null;
	};

	/**
	 * 
	 */
	Editor.logoImage = 'data:image/svg+xml;base64,PD94bWwgdmVyc2lvbj0iMS4wIiBlbmNvZGluZz0iVVRGLTgiIHN0YW5kYWxvbmU9Im5vIj8+CjxzdmcKICAgeG1sbnM6ZGM9Imh0dHA6Ly9wdXJsLm9yZy9kYy9lbGVtZW50cy8xLjEvIgogICB4bWxuczpjYz0iaHR0cDovL2NyZWF0aXZlY29tbW9ucy5vcmcvbnMjIgogICB4bWxuczpyZGY9Imh0dHA6Ly93d3cudzMub3JnLzE5OTkvMDIvMjItcmRmLXN5bnRheC1ucyMiCiAgIHhtbG5zOnN2Zz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciCiAgIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyIKICAgeG1sOnNwYWNlPSJwcmVzZXJ2ZSIKICAgZW5hYmxlLWJhY2tncm91bmQ9Im5ldyAwIDAgMzA2LjE4NSAxMjAuMjk2IgogICB2aWV3Qm94PSIyNCAyNiA2OCA2OCIKICAgeT0iMHB4IgogICB4PSIwcHgiCiAgIHZlcnNpb249IjEuMSI+CiAgIAkgPGc+PGxpbmUKICAgICAgIHkyPSI3Mi4zOTQiCiAgICAgICB4Mj0iNDEuMDYxIgogICAgICAgeTE9IjQzLjM4NCIKICAgICAgIHgxPSI1OC4wNjkiCiAgICAgICBzdHJva2UtbWl0ZXJsaW1pdD0iMTAiCiAgICAgICBzdHJva2Utd2lkdGg9IjMuNTUyOCIKICAgICAgIHN0cm9rZT0iI0ZGRkZGRiIKICAgICAgIGZpbGw9Im5vbmUiIC8+PGxpbmUKICAgICAgIHkyPSI3Mi4zOTQiCiAgICAgICB4Mj0iNzUuMDc2IgogICAgICAgeTE9IjQzLjM4NCIKICAgICAgIHgxPSI1OC4wNjgiCiAgICAgICBzdHJva2UtbWl0ZXJsaW1pdD0iMTAiCiAgICAgICBzdHJva2Utd2lkdGg9IjMuNTAwOCIKICAgICAgIHN0cm9rZT0iI0ZGRkZGRiIKICAgICAgIGZpbGw9Im5vbmUiIC8+PGc+PHBhdGgKICAgICAgICAgZD0iTTUyLjc3Myw3Ny4wODRjMCwxLjk1NC0xLjU5OSwzLjU1My0zLjU1MywzLjU1M0gzNi45OTljLTEuOTU0LDAtMy41NTMtMS41OTktMy41NTMtMy41NTN2LTkuMzc5ICAgIGMwLTEuOTU0LDEuNTk5LTMuNTUzLDMuNTUzLTMuNTUzaDEyLjIyMmMxLjk1NCwwLDMuNTUzLDEuNTk5LDMuNTUzLDMuNTUzVjc3LjA4NHoiCiAgICAgICAgIGZpbGw9IiNGRkZGRkYiIC8+PC9nPjxnCiAgICAgICBpZD0iZzM0MTkiPjxwYXRoCiAgICAgICAgIGQ9Ik02Ny43NjIsNDguMDc0YzAsMS45NTQtMS41OTksMy41NTMtMy41NTMsMy41NTNINTEuOTg4Yy0xLjk1NCwwLTMuNTUzLTEuNTk5LTMuNTUzLTMuNTUzdi05LjM3OSAgICBjMC0xLjk1NCwxLjU5OS0zLjU1MywzLjU1My0zLjU1M0g2NC4yMWMxLjk1NCwwLDMuNTUzLDEuNTk5LDMuNTUzLDMuNTUzVjQ4LjA3NHoiCiAgICAgICAgIGZpbGw9IiNGRkZGRkYiIC8+PC9nPjxnPjxwYXRoCiAgICAgICAgIGQ9Ik04Mi43NTIsNzcuMDg0YzAsMS45NTQtMS41OTksMy41NTMtMy41NTMsMy41NTNINjYuOTc3Yy0xLjk1NCwwLTMuNTUzLTEuNTk5LTMuNTUzLTMuNTUzdi05LjM3OSAgICBjMC0xLjk1NCwxLjU5OS0zLjU1MywzLjU1My0zLjU1M2gxMi4yMjJjMS45NTQsMCwzLjU1MywxLjU5OSwzLjU1MywzLjU1M1Y3Ny4wODR6IgogICAgICAgICBmaWxsPSIjRkZGRkZGIiAvPjwvZz48L2c+PC9zdmc+';
	Editor.saveImage = 'data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHZpZXdCb3g9IjAgMCAyNCAyNCIgZmlsbD0iYmxhY2siIHdpZHRoPSIxOHB4IiBoZWlnaHQ9IjE4cHgiPjxwYXRoIGQ9Ik0wIDBoMjR2MjRIMHoiIGZpbGw9Im5vbmUiLz48cGF0aCBkPSJNMTkgMTJ2N0g1di03SDN2N2MwIDEuMS45IDIgMiAyaDE0YzEuMSAwIDItLjkgMi0ydi03aC0yem0tNiAuNjdsMi41OS0yLjU4TDE3IDExLjVsLTUgNS01LTUgMS40MS0xLjQxTDExIDEyLjY3VjNoMnoiLz48L3N2Zz4=';
	Editor.globeImage = 'data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHdpZHRoPSIyNCIgaGVpZ2h0PSIyNCIgdmlld0JveD0iMCAwIDI0IDI0Ij48cGF0aCBkPSJNMTEuOTkgMkM2LjQ3IDIgMiA2LjQ4IDIgMTJzNC40NyAxMCA5Ljk5IDEwQzE3LjUyIDIyIDIyIDE3LjUyIDIyIDEyUzE3LjUyIDIgMTEuOTkgMnptNi45MyA2aC0yLjk1Yy0uMzItMS4yNS0uNzgtMi40NS0xLjM4LTMuNTYgMS44NC42MyAzLjM3IDEuOTEgNC4zMyAzLjU2ek0xMiA0LjA0Yy44MyAxLjIgMS40OCAyLjUzIDEuOTEgMy45NmgtMy44MmMuNDMtMS40MyAxLjA4LTIuNzYgMS45MS0zLjk2ek00LjI2IDE0QzQuMSAxMy4zNiA0IDEyLjY5IDQgMTJzLjEtMS4zNi4yNi0yaDMuMzhjLS4wOC42Ni0uMTQgMS4zMi0uMTQgMiAwIC42OC4wNiAxLjM0LjE0IDJINC4yNnptLjgyIDJoMi45NWMuMzIgMS4yNS43OCAyLjQ1IDEuMzggMy41Ni0xLjg0LS42My0zLjM3LTEuOS00LjMzLTMuNTZ6bTIuOTUtOEg1LjA4Yy45Ni0xLjY2IDIuNDktMi45MyA0LjMzLTMuNTZDOC44MSA1LjU1IDguMzUgNi43NSA4LjAzIDh6TTEyIDE5Ljk2Yy0uODMtMS4yLTEuNDgtMi41My0xLjkxLTMuOTZoMy44MmMtLjQzIDEuNDMtMS4wOCAyLjc2LTEuOTEgMy45NnpNMTQuMzQgMTRIOS42NmMtLjA5LS42Ni0uMTYtMS4zMi0uMTYtMiAwLS42OC4wNy0xLjM1LjE2LTJoNC42OGMuMDkuNjUuMTYgMS4zMi4xNiAyIDAgLjY4LS4wNyAxLjM0LS4xNiAyem0uMjUgNS41NmMuNi0xLjExIDEuMDYtMi4zMSAxLjM4LTMuNTZoMi45NWMtLjk2IDEuNjUtMi40OSAyLjkzLTQuMzMgMy41NnpNMTYuMzYgMTRjLjA4LS42Ni4xNC0xLjMyLjE0LTIgMC0uNjgtLjA2LTEuMzQtLjE0LTJoMy4zOGMuMTYuNjQuMjYgMS4zMS4yNiAycy0uMSAxLjM2LS4yNiAyaC0zLjM4eiIvPjwvc3ZnPg==';
	Editor.commentImage = 'data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIGhlaWdodD0iMjRweCIgdmlld0JveD0iMCAtOTYwIDk2MCA5NjAiIHdpZHRoPSIyNHB4IiBmaWxsPSIjMDAwMDAwIj48cGF0aCBkPSJNMjQwLTQwMGg0ODB2LTgwSDI0MHY4MFptMC0xMjBoNDgwdi04MEgyNDB2ODBabTAtMTIwaDQ4MHYtODBIMjQwdjgwWk04ODAtODAgNzIwLTI0MEgxNjBxLTMzIDAtNTYuNS0yMy41VDgwLTMyMHYtNDgwcTAtMzMgMjMuNS01Ni41VDE2MC04ODBoNjQwcTMzIDAgNTYuNSAyMy41VDg4MC04MDB2NzIwWk0xNjAtMzIwaDU5NGw0NiA0NXYtNTI1SDE2MHY0ODBabTAgMHYtNDgwIDQ4MFoiLz48L3N2Zz4=';
	Editor.userImage = 'data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHdpZHRoPSIyNCIgaGVpZ2h0PSIyNCIgdmlld0JveD0iMCAwIDI0IDI0Ij48cGF0aCBkPSJNMTIgMTJjMi4yMSAwIDQtMS43OSA0LTRzLTEuNzktNC00LTQtNCAxLjc5LTQgNCAxLjc5IDQgNCA0em0wIDJjLTIuNjcgMC04IDEuMzQtOCA0djJoMTZ2LTJjMC0yLjY2LTUuMzMtNC04LTR6Ii8+PC9zdmc+';
	Editor.groupImage = 'data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIGhlaWdodD0iMjRweCIgdmlld0JveD0iMCAtOTYwIDk2MCA5NjAiIHdpZHRoPSIyNHB4IiBmaWxsPSIjMDAwMDAwIj48cGF0aCBkPSJNNDAtMTYwdi0xMTJxMC0zNCAxNy41LTYyLjVUMTA0LTM3OHE2Mi0zMSAxMjYtNDYuNVQzNjAtNDQwcTY2IDAgMTMwIDE1LjVUNjE2LTM3OHEyOSAxNSA0Ni41IDQzLjVUNjgwLTI3MnYxMTJINDBabTcyMCAwdi0xMjBxMC00NC0yNC41LTg0LjVUNjY2LTQzNHE1MSA2IDk2IDIwLjV0ODQgMzUuNXEzNiAyMCA1NSA0NC41dDE5IDUzLjV2MTIwSDc2MFpNMzYwLTQ4MHEtNjYgMC0xMTMtNDd0LTQ3LTExM3EwLTY2IDQ3LTExM3QxMTMtNDdxNjYgMCAxMTMgNDd0NDcgMTEzcTAgNjYtNDcgMTEzdC0xMTMgNDdabTQwMC0xNjBxMCA2Ni00NyAxMTN0LTExMyA0N3EtMTEgMC0yOC0yLjV0LTI4LTUuNXEyNy0zMiA0MS41LTcxdDE0LjUtODFxMC00Mi0xNC41LTgxVDU0NC03OTJxMTQtNSAyOC02LjV0MjgtMS41cTY2IDAgMTEzIDQ3dDQ3IDExM1pNMTIwLTI0MGg0ODB2LTMycTAtMTEtNS41LTIwVDU4MC0zMDZxLTU0LTI3LTEwOS00MC41VDM2MC0zNjBxLTU2IDAtMTExIDEzLjVUMTQwLTMwNnEtOSA1LTE0LjUgMTR0LTUuNSAyMHYzMlptMjQwLTMyMHEzMyAwIDU2LjUtMjMuNVQ0NDAtNjQwcTAtMzMtMjMuNS01Ni41VDM2MC03MjBxLTMzIDAtNTYuNSAyMy41VDI4MC02NDBxMCAzMyAyMy41IDU2LjVUMzYwLTU2MFptMCAzMjBabTAtNDAwWiIvPjwvc3ZnPg==';
	Editor.syncImage = 'data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHdpZHRoPSIyNCIgaGVpZ2h0PSIyNCIgdmlld0JveD0iMCAwIDI0IDI0Ij48cGF0aCBkPSJNMTIgNFYxTDggNWw0IDRWNmMzLjMxIDAgNiAyLjY5IDYgNiAwIDEuMDEtLjI1IDEuOTctLjcgMi44bDEuNDYgMS40NkMxOS41NCAxNS4wMyAyMCAxMy41NyAyMCAxMmMwLTQuNDItMy41OC04LTgtOHptMCAxNGMtMy4zMSAwLTYtMi42OS02LTYgMC0xLjAxLjI1LTEuOTcuNy0yLjhMNS4yNCA3Ljc0QzQuNDYgOC45NyA0IDEwLjQzIDQgMTJjMCA0LjQyIDMuNTggOCA4IDh2M2w0LTQtNC00djN6Ii8+PC9zdmc+';
	Editor.cloudImage = 'data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIGhlaWdodD0iMjRweCIgdmlld0JveD0iMCAwIDI0IDI0IiB3aWR0aD0iMjRweCIgZmlsbD0iIzAwMDAwMCI+PHBhdGggZD0iTTAgMGgyNHYyNEgwVjB6IiBmaWxsPSJub25lIi8+PHBhdGggZD0iTTEyIDZjMi42MiAwIDQuODggMS44NiA1LjM5IDQuNDNsLjMgMS41IDEuNTMuMTFjMS41Ni4xIDIuNzggMS40MSAyLjc4IDIuOTYgMCAxLjY1LTEuMzUgMy0zIDNINmMtMi4yMSAwLTQtMS43OS00LTQgMC0yLjA1IDEuNTMtMy43NiAzLjU2LTMuOTdsMS4wNy0uMTEuNS0uOTVDOC4wOCA3LjE0IDkuOTQgNiAxMiA2bTAtMkM5LjExIDQgNi42IDUuNjQgNS4zNSA4LjA0IDIuMzQgOC4zNiAwIDEwLjkxIDAgMTRjMCAzLjMxIDIuNjkgNiA2IDZoMTNjMi43NiAwIDUtMi4yNCA1LTUgMC0yLjY0LTIuMDUtNC43OC00LjY1LTQuOTZDMTguNjcgNi41OSAxNS42NCA0IDEyIDR6Ii8+PC9zdmc+';
	Editor.cloudOffImage = 'data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIGhlaWdodD0iMjRweCIgdmlld0JveD0iMCAwIDI0IDI0IiB3aWR0aD0iMjRweCIgZmlsbD0iIzAwMDAwMCI+PHBhdGggZD0iTTAgMGgyNHYyNEgwVjB6IiBmaWxsPSJub25lIi8+PHBhdGggZD0iTTI0IDE1YzAtMi42NC0yLjA1LTQuNzgtNC42NS00Ljk2QzE4LjY3IDYuNTkgMTUuNjQgNCAxMiA0Yy0xLjMzIDAtMi41Ny4zNi0zLjY1Ljk3bDEuNDkgMS40OUMxMC41MSA2LjE3IDExLjIzIDYgMTIgNmMzLjA0IDAgNS41IDIuNDYgNS41IDUuNXYuNUgxOWMxLjY2IDAgMyAxLjM0IDMgMyAwIC45OS0uNDggMS44NS0xLjIxIDIuNGwxLjQxIDEuNDFjMS4wOS0uOTIgMS44LTIuMjcgMS44LTMuODF6TTQuNDEgMy44NkwzIDUuMjdsMi43NyAyLjc3aC0uNDJDMi4zNCA4LjM2IDAgMTAuOTEgMCAxNGMwIDMuMzEgMi42OSA2IDYgNmgxMS43M2wyIDIgMS40MS0xLjQxTDQuNDEgMy44NnpNNiAxOGMtMi4yMSAwLTQtMS43OS00LTRzMS43OS00IDQtNGgxLjczbDggOEg2eiIvPjwvc3ZnPg==';
	Editor.calendarImage = 'data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIGVuYWJsZS1iYWNrZ3JvdW5kPSJuZXcgMCAwIDI0IDI0IiBoZWlnaHQ9IjI0cHgiIHZpZXdCb3g9IjAgMCAyNCAyNCIgd2lkdGg9IjI0cHgiIGZpbGw9IiMwMDAwMDAiPjxnPjxwYXRoIGQ9Ik0wLDBoMjR2MjRIMFYweiIgZmlsbD0ibm9uZSIvPjwvZz48Zz48cGF0aCBkPSJNMjAsNEg0QzIuOSw0LDIsNC45LDIsNnYxMmMwLDEuMSwwLjksMiwyLDJoMTZjMS4xLDAsMi0wLjksMi0yVjZDMjIsNC45LDIxLjEsNCwyMCw0eiBNOCwxMUg0VjZoNFYxMXogTTE0LDExaC00VjZoNFYxMXogTTIwLDExaC00VjZoNFYxMXogTTgsMThINHYtNWg0VjE4eiBNMTQsMThoLTR2LTVoNFYxOHogTTIwLDE4aC00di01aDRWMTh6Ii8+PC9nPjwvc3ZnPg==';
 	Editor.syncProblemImage = 'data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHdpZHRoPSIyNCIgaGVpZ2h0PSIyNCIgdmlld0JveD0iMCAwIDI0IDI0Ij48cGF0aCBkPSJNMyAxMmMwIDIuMjEuOTEgNC4yIDIuMzYgNS42NEwzIDIwaDZ2LTZsLTIuMjQgMi4yNEM1LjY4IDE1LjE1IDUgMTMuNjYgNSAxMmMwLTIuNjEgMS42Ny00LjgzIDQtNS42NVY0LjI2QzUuNTUgNS4xNSAzIDguMjcgMyAxMnptOCA1aDJ2LTJoLTJ2MnpNMjEgNGgtNnY2bDIuMjQtMi4yNEMxOC4zMiA4Ljg1IDE5IDEwLjM0IDE5IDEyYzAgMi42MS0xLjY3IDQuODMtNCA1LjY1djIuMDljMy40NS0uODkgNi00LjAxIDYtNy43NCAwLTIuMjEtLjkxLTQuMi0yLjM2LTUuNjRMMjEgNHptLTEwIDloMlY3aC0ydjZ6Ii8+PC9zdmc+';
	Editor.tailSpin = 'data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMTYiIGhlaWdodD0iMTYiIHZpZXdCb3g9Ii0yIC0yIDQ0IDQ0IiB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciPgogICAgPGRlZnM+CiAgICAgICAgPGxpbmVhckdyYWRpZW50IHgxPSI4LjA0MiUiIHkxPSIwJSIgeDI9IjY1LjY4MiUiIHkyPSIyMy44NjUlIiBpZD0iYSI+CiAgICAgICAgICAgIDxzdG9wIHN0b3AtY29sb3I9IiM4MDgwODAiIHN0b3Atb3BhY2l0eT0iMCIgb2Zmc2V0PSIwJSIvPgogICAgICAgICAgICA8c3RvcCBzdG9wLWNvbG9yPSIjODA4MDgwIiBzdG9wLW9wYWNpdHk9Ii42MzEiIG9mZnNldD0iNjMuMTQ2JSIvPgogICAgICAgICAgICA8c3RvcCBzdG9wLWNvbG9yPSIjODA4MDgwIiBvZmZzZXQ9IjEwMCUiLz4KICAgICAgICA8L2xpbmVhckdyYWRpZW50PgogICAgPC9kZWZzPgogICAgPGcgZmlsbD0ibm9uZSIgZmlsbC1ydWxlPSJldmVub2RkIj4KICAgICAgICA8ZyB0cmFuc2Zvcm09InRyYW5zbGF0ZSgxIDEpIj4KICAgICAgICAgICAgPHBhdGggZD0iTTM2IDE4YzAtOS45NC04LjA2LTE4LTE4LTE4IiBzdHJva2U9InVybCgjYSkiIHN0cm9rZS13aWR0aD0iNiI+CiAgICAgICAgICAgICAgICA8YW5pbWF0ZVRyYW5zZm9ybQogICAgICAgICAgICAgICAgICAgIGF0dHJpYnV0ZU5hbWU9InRyYW5zZm9ybSIKICAgICAgICAgICAgICAgICAgICB0eXBlPSJyb3RhdGUiCiAgICAgICAgICAgICAgICAgICAgZnJvbT0iMCAxOCAxOCIKICAgICAgICAgICAgICAgICAgICB0bz0iMzYwIDE4IDE4IgogICAgICAgICAgICAgICAgICAgIGR1cj0iMC45cyIKICAgICAgICAgICAgICAgICAgICByZXBlYXRDb3VudD0iaW5kZWZpbml0ZSIgLz4KICAgICAgICAgICAgPC9wYXRoPgogICAgICAgICAgICA8Y2lyY2xlIGZpbGw9IiM4MDgwODAiIGN4PSIzNiIgY3k9IjE4IiByPSIxIj4KICAgICAgICAgICAgICAgIDxhbmltYXRlVHJhbnNmb3JtCiAgICAgICAgICAgICAgICAgICAgYXR0cmlidXRlTmFtZT0idHJhbnNmb3JtIgogICAgICAgICAgICAgICAgICAgIHR5cGU9InJvdGF0ZSIKICAgICAgICAgICAgICAgICAgICBmcm9tPSIwIDE4IDE4IgogICAgICAgICAgICAgICAgICAgIHRvPSIzNjAgMTggMTgiCiAgICAgICAgICAgICAgICAgICAgZHVyPSIwLjlzIgogICAgICAgICAgICAgICAgICAgIHJlcGVhdENvdW50PSJpbmRlZmluaXRlIiAvPgogICAgICAgICAgICA8L2NpcmNsZT4KICAgICAgICA8L2c+CiAgICA8L2c+Cjwvc3ZnPgo=';
	Editor.mailImage = 'data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIGhlaWdodD0iMjRweCIgdmlld0JveD0iMCAwIDI0IDI0IiB3aWR0aD0iMjRweCIgZmlsbD0iIzAwMDAwMCI+PHBhdGggZD0iTTAgMGgyNHYyNEgwVjB6IiBmaWxsPSJub25lIi8+PHBhdGggZD0iTTIyIDZjMC0xLjEtLjktMi0yLTJINGMtMS4xIDAtMiAuOS0yIDJ2MTJjMCAxLjEuOSAyIDIgMmgxNmMxLjEgMCAyLS45IDItMlY2em0tMiAwbC04IDQuOTlMNCA2aDE2em0wIDEySDRWOGw4IDUgOC01djEweiIvPjwvc3ZnPg==';
	Editor.cameraImage = 'data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIGhlaWdodD0iMThweCIgdmlld0JveD0iMCAwIDI0IDI0IiB3aWR0aD0iMThweCIgZmlsbD0iIzAwMDAwMCI+PHBhdGggZD0iTTAgMGgyNHYyNEgwVjB6IiBmaWxsPSJub25lIi8+PHBhdGggZD0iTTE0LjEyIDRsMS44MyAySDIwdjEySDRWNmg0LjA1bDEuODMtMmg0LjI0TTE1IDJIOUw3LjE3IDRINGMtMS4xIDAtMiAuOS0yIDJ2MTJjMCAxLjEuOSAyIDIgMmgxNmMxLjEgMCAyLS45IDItMlY2YzAtMS4xLS45LTItMi0yaC0zLjE3TDE1IDJ6bS0zIDdjMS42NSAwIDMgMS4zNSAzIDNzLTEuMzUgMy0zIDMtMy0xLjM1LTMtMyAxLjM1LTMgMy0zbTAtMmMtMi43NiAwLTUgMi4yNC01IDVzMi4yNCA1IDUgNSA1LTIuMjQgNS01LTIuMjQtNS01LTV6Ii8+PC9zdmc+';
	Editor.tagsImage = 'data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIGhlaWdodD0iMjRweCIgdmlld0JveD0iMCAtOTYwIDk2MCA5NjAiIHdpZHRoPSIyNHB4IiBmaWxsPSIjMDAwMDAwIj48cGF0aCBkPSJNODU2LTM5MCA1NzAtMTA0cS0xMiAxMi0yNyAxOHQtMzAgNnEtMTUgMC0zMC02dC0yNy0xOEwxMDMtNDU3cS0xMS0xMS0xNy0yNS41VDgwLTUxM3YtMjg3cTAtMzMgMjMuNS01Ni41VDE2MC04ODBoMjg3cTE2IDAgMzEgNi41dDI2IDE3LjVsMzUyIDM1M3ExMiAxMiAxNy41IDI3dDUuNSAzMHEwIDE1LTUuNSAyOS41VDg1Ni0zOTBaTTUxMy0xNjBsMjg2LTI4Ni0zNTMtMzU0SDE2MHYyODZsMzUzIDM1NFpNMjYwLTY0MHEyNSAwIDQyLjUtMTcuNVQzMjAtNzAwcTAtMjUtMTcuNS00Mi41VDI2MC03NjBxLTI1IDAtNDIuNSAxNy41VDIwMC03MDBxMCAyNSAxNy41IDQyLjVUMjYwLTY0MFptMjIwIDE2MFoiLz48L3N2Zz4=';
	Editor.contrastImage = 'data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIGhlaWdodD0iMjRweCIgdmlld0JveD0iMCAtOTYwIDk2MCA5NjAiIHdpZHRoPSIyNHB4IiBmaWxsPSIjMDAwMDAwIj48cGF0aCBkPSJNNDgwLTgwcS04MyAwLTE1Ni0zMS41VDE5Ny0xOTdxLTU0LTU0LTg1LjUtMTI3VDgwLTQ4MHEwLTgzIDMxLjUtMTU2VDE5Ny03NjNxNTQtNTQgMTI3LTg1LjVUNDgwLTg4MHE4MyAwIDE1NiAzMS41VDc2My03NjNxNTQgNTQgODUuNSAxMjdUODgwLTQ4MHEwIDgzLTMxLjUgMTU2VDc2My0xOTdxLTU0IDU0LTEyNyA4NS41VDQ4MC04MFptNDAtODNxMTE5LTE1IDE5OS41LTEwNC41VDgwMC00ODBxMC0xMjMtODAuNS0yMTIuNVQ1MjAtNzk3djYzNFoiLz48L3N2Zz4=';
	Editor.chevronUpImage = 'data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIGhlaWdodD0iMjRweCIgdmlld0JveD0iMCAtOTYwIDk2MCA5NjAiIHdpZHRoPSIyNHB4IiBmaWxsPSIjMDAwMDAwIj48cGF0aCBkPSJNNDgwLTUyOCAyOTYtMzQ0bC01Ni01NiAyNDAtMjQwIDI0MCAyNDAtNTYgNTYtMTg0LTE4NFoiLz48L3N2Zz4=';
	Editor.chevronDownImage = 'data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIGhlaWdodD0iMjRweCIgdmlld0JveD0iMCAtOTYwIDk2MCA5NjAiIHdpZHRoPSIyNHB4IiBmaWxsPSIjMDAwMDAwIj48cGF0aCBkPSJNNDgwLTM0NCAyNDAtNTg0bDU2LTU2IDE4NCAxODQgMTg0LTE4NCA1NiA1Ni0yNDAgMjQwWiIvPjwvc3ZnPg==';
	Editor.chevronLeftImage = 'data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIGhlaWdodD0iMjRweCIgdmlld0JveD0iMCAtOTYwIDk2MCA5NjAiIHdpZHRoPSIyNHB4IiBmaWxsPSIjMDAwMDAwIj48cGF0aCBkPSJNNTYwLTI0MCAzMjAtNDgwbDI0MC0yNDAgNTYgNTYtMTg0IDE4NCAxODQgMTg0LTU2IDU2WiIvPjwvc3ZnPg==';
	Editor.chevronRightImage = 'data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIGhlaWdodD0iMjRweCIgdmlld0JveD0iMCAtOTYwIDk2MCA5NjAiIHdpZHRoPSIyNHB4IiBmaWxsPSIjMDAwMDAwIj48cGF0aCBkPSJNNTA0LTQ4MCAzMjAtNjY0bDU2LTU2IDI0MCAyNDAtMjQwIDI0MC01Ni01NiAxODQtMTg0WiIvPjwvc3ZnPg==';
	Editor.rightPanelOpenImage = 'data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIGhlaWdodD0iMjRweCIgdmlld0JveD0iMCAtOTYwIDk2MCA5NjAiIHdpZHRoPSIyNHB4IiBmaWxsPSIjMDAwMDAwIj48cGF0aCBkPSJNNDYwLTMyMHYtMzIwTDMwMC00ODBsMTYwIDE2MFpNMjAwLTEyMHEtMzMgMC01Ni41LTIzLjVUMTIwLTIwMHYtNTYwcTAtMzMgMjMuNS01Ni41VDIwMC04NDBoNTYwcTMzIDAgNTYuNSAyMy41VDg0MC03NjB2NTYwcTAgMzMtMjMuNSA1Ni41VDc2MC0xMjBIMjAwWm00NDAtODBoMTIwdi01NjBINjQwdjU2MFptLTgwIDB2LTU2MEgyMDB2NTYwaDM2MFptODAgMGgxMjAtMTIwWiIvPjwvc3ZnPg==';
	Editor.rightPanelCloseImage = 'data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIGhlaWdodD0iMjRweCIgdmlld0JveD0iMCAtOTYwIDk2MCA5NjAiIHdpZHRoPSIyNHB4IiBmaWxsPSIjMDAwMDAwIj48cGF0aCBkPSJNMzAwLTY0MHYzMjBsMTYwLTE2MC0xNjAtMTYwWk0yMDAtMTIwcS0zMyAwLTU2LjUtMjMuNVQxMjAtMjAwdi01NjBxMC0zMyAyMy41LTU2LjVUMjAwLTg0MGg1NjBxMzMgMCA1Ni41IDIzLjVUODQwLTc2MHY1NjBxMCAzMy0yMy41IDU2LjVUNzYwLTEyMEgyMDBabTQ0MC04MGgxMjB2LTU2MEg2NDB2NTYwWm0tODAgMHYtNTYwSDIwMHY1NjBoMzYwWm04MCAwaDEyMC0xMjBaIi8+PC9zdmc+';
	Editor.spinImage = 'data:image/gif;base64,R0lGODlhDAAMAPUxAEVriVp7lmCAmmGBm2OCnGmHn3OPpneSqYKbr4OcsIScsI2kto6kt46lt5KnuZmtvpquvpuvv56ywaCzwqK1xKu7yay9yq+/zLHAzbfF0bjG0bzJ1LzK1MDN18jT28nT3M3X3tHa4dTc49Xd5Njf5dng5t3k6d/l6uDm6uru8e7x8/Dz9fT29/b4+Pj5+fj5+vr6+v///wAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAACH5BAkKADEAIf8LTkVUU0NBUEUyLjADAQAAACwAAAAADAAMAAAGR8CYcEgsOgYAIax4CCQuQldrCBEsiK8VS2hoFGOrlJDA+cZQwkLnqyoJFZKviSS0ICrE0ec0jDAwIiUeGyBFGhMPFBkhZo1BACH5BAkKAC4ALAAAAAAMAAwAhVB0kFR3k1V4k2CAmmWEnW6Lo3KOpXeSqH2XrIOcsISdsImhtIqhtJCmuJGnuZuwv52wwJ+ywZ+ywqm6yLHBzbLCzrXEz7fF0LnH0rrI0r7L1b/M1sXR2cfT28rV3czW3s/Z4Nfe5Nvi6ODm6uLn6+Ln7OLo7OXq7efs7+zw8u/y9PDy9PX3+Pr7+////wAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAZDQJdwSCxGDAIAoVFkFBwYSyIwGE4OkCJxIdG6WkJEx8sSKj7elfBB0a5SQg1EQ0SVVMPKhDM6iUIkRR4ZFxsgJl6JQQAh+QQJCgAxACwAAAAADAAMAIVGa4lcfZdjgpxkg51nhp5ui6N3kqh5lKqFnbGHn7KIoLOQp7iRp7mSqLmTqbqarr6br7+fssGitcOitcSuvsuuv8uwwMyzw861xNC5x9K6x9K/zNbDztjE0NnG0drJ1NzQ2eDS2+LT2+LV3ePZ4Oba4ebb4ufc4+jm6+7t8PLt8PPt8fPx8/Xx9PX09vf19/j3+Pn///8AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAGQ8CYcEgsUhQFggFSjCQmnE1jcBhqGBXiIuAQSi7FGEIgfIzCFoCXFCZiPO0hKBMiwl7ET6eUYqlWLkUnISImKC1xbUEAIfkECQoAMgAsAAAAAAwADACFTnKPT3KPVHaTYoKcb4yjcY6leZSpf5mtgZuvh5+yiqG0i6K1jqW3kae5nrHBnrLBn7LCoLPCobTDqbrIqrvIs8LOtMPPtcPPtcTPuMbRucfSvcrUvsvVwMzWxdHaydTcytXdzNbezdff0drh2ODl2+Ln3eTp4Obq4ujs5Ont5uvu6O3w6u7w6u7x7/L09vj5+vr7+vv7////AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAABkdAmXBILHIcicOCUqxELKKPxKAYgiYd4oMAEWo8RVmjIMScwhmBcJMKXwLCECmMGAhPI1QRwBiaSixCMDFhLSorLi8wYYxCQQAh+QQJCgAxACwAAAAADAAMAIVZepVggJphgZtnhp5vjKN2kah3kqmBmq+KobSLorWNpLaRp7mWq7ybr7+gs8KitcSktsWnuManucexwM2ywc63xtG6yNO9ytS+ytW/zNbDz9jH0tvL1d3N197S2+LU3OPU3ePV3eTX3+Xa4efb4ufd5Onl6u7r7vHs7/Lt8PLw8/Xy9Pby9fb09ff2+Pn3+Pn6+vr///8AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAGSMCYcEgseiwSR+RS7GA4JFGF8RiWNiEiJTERgkjFGAQh/KTCGoJwpApnBkITKrwoCFWnFlEhaAxXLC9CBwAGRS4wQgELYY1CQQAh+QQJCgAzACwAAAAADAAMAIVMcI5SdZFhgZtti6JwjaR4k6mAma6Cm6+KobSLorWLo7WNo7aPpredsMCescGitMOitcSmuMaqu8ixwc2zws63xdC4xtG5x9K9ytXAzdfCztjF0NnF0drK1d3M1t7P2N/P2eDT2+LX3+Xe5Onh5+vi5+vj6Ozk6e3n7O/o7O/q7vHs7/Lt8PPu8fPx8/X3+Pn6+vv7+/v8/Pz///8AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAGRcCZcEgsmkIbTOZTLIlGqZNnchm2SCgiJ6IRqljFmQUiXIVnoITQde4chC9Y+LEQxmTFRkFSNFAqDAMIRQoCAAEEDmeLQQAh+QQJCgAwACwAAAAADAAMAIVXeZRefplff5lhgZtph59yjqV2kaeAmq6FnbGFnrGLorWNpLaQp7mRqLmYrb2essGgs8Klt8apusitvcquv8u2xNC7yNO8ydS8ytTAzdfBzdfM1t7N197Q2eDU3OPX3+XZ4ObZ4ebc4+jf5erg5erg5uvp7fDu8fPv8vTz9fb09vf19/j3+Pn4+fn5+vr6+/v///8AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAGRUCYcEgspkwjEKhUVJ1QsBNp0xm2VixiSOMRvlxFGAcTJook5eEHIhQcwpWIkAFQECkNy9AQWFwyEAkPRQ4FAwQIE2llQQAh+QQJCgAvACwAAAAADAAMAIVNcY5SdZFigptph6BvjKN0kKd8lquAmq+EnbGGn7KHn7ONpLaOpbearr+csMCdscCescGhtMOnuMauvsuzws60w862xdC9ytW/y9a/zNbCztjG0drH0tvK1N3M1t7N19/U3ePb4uff5urj6Ozk6e3l6u7m6u7o7PDq7vDt8PPv8vTw8vTw8/X19vf6+vv///8AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAGQ8CXcEgsvlytVUplJLJIpSEDUESFTELBwSgCCQEV42kjDFiMo4uQsDB2MkLHoEHUTD7DRAHC8VAiZ0QSCgYIDxhNiUEAOw==';
	Editor.svgSpinImage = 'data:image/svg+xml;base64,77u/PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHZpZXdCb3g9IjAgMCAyMDAgMjAwIj4KICAgIDxzdHlsZT4KICAgICAgICBjaXJjbGUgewogICAgICAgICAgICBmaWxsOiBsaWdodC1kYXJrKCMzMzMzMzMsICNkYWRhZGEpOwogICAgICAgICAgICBzdHJva2U6IGxpZ2h0LWRhcmsoIzMzMzMzMywgI2RhZGFkYSk7CiAgICAgICAgfQogICAgPC9zdHlsZT4KICAgIDxjaXJjbGUgc3Ryb2tlLXdpZHRoPSIxMiIgcj0iMjAiIGN4PSIzMCIgY3k9IjEwMCI+CiAgICAgICAgPGFuaW1hdGUgYXR0cmlidXRlTmFtZT0ib3BhY2l0eSIgY2FsY01vZGU9InNwbGluZSIgZHVyPSIyIiB2YWx1ZXM9IjE7MDsxOyIga2V5U3BsaW5lcz0iLjUgMCAuNSAxOy41IDAgLjUgMSIgcmVwZWF0Q291bnQ9ImluZGVmaW5pdGUiIGJlZ2luPSItLjQiPjwvYW5pbWF0ZT4KICAgIDwvY2lyY2xlPgogICAgPGNpcmNsZSBzdHJva2Utd2lkdGg9IjEyIiByPSIyMCIgY3g9IjEwMCIgY3k9IjEwMCI+CiAgICAgICAgPGFuaW1hdGUgYXR0cmlidXRlTmFtZT0ib3BhY2l0eSIgY2FsY01vZGU9InNwbGluZSIgZHVyPSIyIiB2YWx1ZXM9IjE7MDsxOyIga2V5U3BsaW5lcz0iLjUgMCAuNSAxOy41IDAgLjUgMSIgcmVwZWF0Q291bnQ9ImluZGVmaW5pdGUiIGJlZ2luPSItLjIiPjwvYW5pbWF0ZT4KICAgIDwvY2lyY2xlPgogICAgPGNpcmNsZSBzdHJva2Utd2lkdGg9IjEyIiByPSIyMCIgY3g9IjE3MCIgY3k9IjEwMCI+CiAgICAgICAgPGFuaW1hdGUgYXR0cmlidXRlTmFtZT0ib3BhY2l0eSIgY2FsY01vZGU9InNwbGluZSIgZHVyPSIyIiB2YWx1ZXM9IjE7MDsxOyIga2V5U3BsaW5lcz0iLjUgMCAuNSAxOy41IDAgLjUgMSIgcmVwZWF0Q291bnQ9ImluZGVmaW5pdGUiIGJlZ2luPSIwIj48L2FuaW1hdGU+CiAgICA8L2NpcmNsZT4KPC9zdmc+';
	Editor.errorImage = 'data:image/gif;base64,R0lGODlhEAAQAPcAAADGAIQAAISEhP8AAP///////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////yH5BAEAAAAALAAAAAAQABAAAAhoAAEIFBigYMGBCAkGGMCQ4cGECxtKHBAAYUQCEzFSHLiQgMeGHjEGEAAg4oCQJz86LCkxpEqHAkwyRClxpEyXGmGaREmTIsmOL1GO/DkzI0yOE2sKIMlRJsWhCQHENDiUaVSpS5cmDAgAOw==';
	Editor.smallPlusImage = 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAoAAAAKCAYAAACNMs+9AAAAGXRFWHRTb2Z0d2FyZQBBZG9iZSBJbWFnZVJlYWR5ccllPAAAAyJpVFh0WE1MOmNvbS5hZG9iZS54bXAAAAAAADw/eHBhY2tldCBiZWdpbj0i77u/IiBpZD0iVzVNME1wQ2VoaUh6cmVTek5UY3prYzlkIj8+IDx4OnhtcG1ldGEgeG1sbnM6eD0iYWRvYmU6bnM6bWV0YS8iIHg6eG1wdGs9IkFkb2JlIFhNUCBDb3JlIDUuMC1jMDYwIDYxLjEzNDc3NywgMjAxMC8wMi8xMi0xNzozMjowMCAgICAgICAgIj4gPHJkZjpSREYgeG1sbnM6cmRmPSJodHRwOi8vd3d3LnczLm9yZy8xOTk5LzAyLzIyLXJkZi1zeW50YXgtbnMjIj4gPHJkZjpEZXNjcmlwdGlvbiByZGY6YWJvdXQ9IiIgeG1sbnM6eG1wPSJodHRwOi8vbnMuYWRvYmUuY29tL3hhcC8xLjAvIiB4bWxuczp4bXBNTT0iaHR0cDovL25zLmFkb2JlLmNvbS94YXAvMS4wL21tLyIgeG1sbnM6c3RSZWY9Imh0dHA6Ly9ucy5hZG9iZS5jb20veGFwLzEuMC9zVHlwZS9SZXNvdXJjZVJlZiMiIHhtcDpDcmVhdG9yVG9vbD0iQWRvYmUgUGhvdG9zaG9wIENTNSBNYWNpbnRvc2giIHhtcE1NOkluc3RhbmNlSUQ9InhtcC5paWQ6MDdCMTdENjVCOEM4MTFFNDlCRjVBNDdCODU5NjNBNUMiIHhtcE1NOkRvY3VtZW50SUQ9InhtcC5kaWQ6MDdCMTdENjZCOEM4MTFFNDlCRjVBNDdCODU5NjNBNUMiPiA8eG1wTU06RGVyaXZlZEZyb20gc3RSZWY6aW5zdGFuY2VJRD0ieG1wLmlpZDowN0IxN0Q2M0I4QzgxMUU0OUJGNUE0N0I4NTk2M0E1QyIgc3RSZWY6ZG9jdW1lbnRJRD0ieG1wLmRpZDowN0IxN0Q2NEI4QzgxMUU0OUJGNUE0N0I4NTk2M0E1QyIvPiA8L3JkZjpEZXNjcmlwdGlvbj4gPC9yZGY6UkRGPiA8L3g6eG1wbWV0YT4gPD94cGFja2V0IGVuZD0iciI/PtjrjmgAAAAtSURBVHjaYvz//z8DMigvLwcLdHZ2MiKLMzEQCaivkLGsrOw/dU0cAr4GCDAARQsQbTFrv10AAAAASUVORK5CYII=';
	Editor.hiResImage = 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAFAAAAA+CAMAAACLMWy1AAAAh1BMVEUAAABMTExERERBQUFBQUFFRUVAQEBCQkJAQEA6OjpDQ0NKSkpBQUFBQUFERERERERBQUFCQkJCQkJCQkJJSUlBQUFCQkJDQ0NDQ0NCQkJDQ0NBQUFBQUFCQkJBQUFCQkJCQkJDQ0NCQkJHR0dBQUFCQkJCQkJAQEBCQkJDQ0NAQEBERERCQkIk1hS2AAAAKnRSTlMAAjj96BL7PgQFRwfu3TYazKuVjRXl1V1DPCn1uLGjnWNVIgy9hU40eGqPkM38AAACG0lEQVRYw+2X63KbMBCFzwZblgGDceN74muatpLe//m6MHV3gHGFAv2RjM94MAbxzdnVsQbBDKwH8AH8MDAyafzjqYeyOG04XE7RS8nIRDXg6BlT+rA0nmtAPh+NQRDxIASIMG44rAMrGunBgHwy3uUldxggIStGKp2f+DQc2O4h4eQsX3O2IFB/oEbsjOKbStnjAEA+zJ0ylZTbgvoDn8xNyn6Dbj5Kd4GsNpABa6duQPfSdEj88TgMAhKuCWjAkgmFXPLnsD0pWd3OFGdrMugQII/eOMPEiGOzqPMIeWrcSoMCg71W1pXBPvCP+gS/OdXqQ3uW23+93XGWLl/OaBb805bNcBPoEIcVJsnHzcxpZH86u5KZ9gDby5dQCcnKqdbke4ItI4Tzd7IW9hZQt4EO6GG9b9sYuuK9Wwn8TIr2xKbF2+3Nhr+qxChJ/AI6pIfCu4z4Zowp4ZUNihz79vewzctnHDwTvQO/hCdFBzrUGDOPn2Y/F8YKT4oOATLvlhOznzmBSdFBJWtc58y7r+UVFOCQczy3wpN6pegDqHtsCPTGvH9JuTO0Dyg8icldYPk+RB6g8Aofj4m2EKBvtTmUPD9xDd1pPcSReV2U5iD/ik2yrngtvvqBfPzOvKiDTKTsCdoHZJ7pLLffgTwlJ5vJdtJV2/jiAYaLvLGhMAEDO5QcDg2M/jOw/8Zn+K3ZwJvHT7ZffgC/NvA3zcybTeIfE4EAAAAASUVORK5CYII=';
	Editor.loResImage = 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAFAAAAA+CAMAAACLMWy1AAAAS1BMVEVAQEAAAAA1NTVBQUFDQ0NDQ0NFRUVERERBQUFBQUFBQUFAQEBBQUFBQUFCQkJCQkJCQkJBQUFCQkJDQ0NDQ0NCQkJCQkJCQkJGRkb5/XqTAAAAGXRSTlP+AAWODlASCsesX+Lc2LyWe3pwa1tCPjohjSJfoAAAAI1JREFUWMPt1MkKhTAMRuG0anvneXr/J71nUypKcdqI/N8yhLMKMZE1CahnClDQzMPB44ED3EgeCubgDWnWQMHpwTtKwTe+UHD4sJ94wbUEHHFGhILlYDeSnsQeabeCgsPBgB0MOZZ9oGA5GJFiJSfUULAfjLjARrhCwX7wh2YCDwVbwZkUBKqFFJRN+wOcwSgR2sREcgAAAABJRU5ErkJggg==';
	Editor.blankImage = 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAACklEQVR4nGMAAQAABQABDQottAAAAABJRU5ErkJggg==';
	Editor.facebookImage = IMAGE_PATH + '/facebook.png';
	Editor.tweetImage = IMAGE_PATH + '/tweet.png';
	
	/**
	 * Broken image symbol for offline SVG.
	 */
	Editor.svgBrokenImage = Graph.createSvgImage(10, 10, '<rect x="0" y="0" width="10" height="10" stroke="#000" fill="transparent"/><path d="m 0 0 L 10 10 L 0 10 L 10 0" stroke="#000" fill="transparent"/>');

	/**
	 * Error image for not found images
	 */	
	Editor.configurationKey = '.configuration';
		
	/**
	 * Error image for not found images
	 */	
	Editor.settingsKey = '.drawio-config';

	/**
	 * Configuration that the embedding host edits in the Configuration dialog
	 * as {config, excludedKeys}, or null if the host has no Configuration
	 * dialog. Set with configurationEditor in Editor.configure.
	 */
	Editor.configurationEditor = null;

	/**
	 * Origin of the configure message in embed mode (configure=1), or null.
	 * The Configuration dialog sends the host's configuration to this origin
	 * only (see Editor.getConfigurationTargetOrigin).
	 */
	Editor.configureOrigin = null;

	/**
	 * Returns the target origin for the host's configuration in embed mode
	 * (see Editor.configurationEditor): the origin of the configure message.
	 * If that origin cannot be a target (opaque origins, which are 'null',
	 * and file: URLs, which are 'file://'), this returns * for a frame, as its
	 * parent unloads it when it navigates elsewhere, and null for a popup, as
	 * its opener can navigate elsewhere and still be its opener.
	 */
	Editor.getConfigurationTargetOrigin = function()
	{
		var origin = Editor.configureOrigin;

		if (origin == null || origin == 'null' || origin.substring(0, 5) == 'file:')
		{
			origin = (window.opener != null) ? null : '*';
		}

		return origin;
	};

	/**
	 * Returns true if the given theme, or the current theme, is the previous
	 * look of the Simple theme (SimpleClassic.js), not Simple Modern (the
	 * theme modern, see Editor.isSimpleModern in SimpleUi.js, which builds
	 * without the theme do not have). Shared code that keeps the behaviour of
	 * the previous look checks this and has the comment SIMPLE-CLASSIC on the
	 * same line (the test simple-classic-seam of test/simple-modern), so the
	 * old branches are found when the previous look is removed.
	 */
	Editor.isSimpleClassic = function(theme)
	{
		return ((theme != null) ? theme : Editor.currentTheme) == 'simple' &&
			!(typeof Editor.isSimpleModern === 'function' && Editor.isSimpleModern(theme));
	};

	/**
	 * Returns true if the shape pickers that open with a click (a click on a
	 * hover arrow, a double click on the diagram, Insert > Shape...) have a
	 * field that searches the shapes of all libraries: the feature
	 * pickerSearch of Editor.featureDefaults (shapePickerSearch in the
	 * configuration), on in every theme, in Sketch and Minimal in the web app
	 * (since 22 November 2026).
	 */
	Editor.isShapePickerSearchEnabled = function()
	{
		return Editor.isFeatureEnabled('pickerSearch');
	};

	/**
	 * Default value for custom libraries in mxSettings.
	 */
	Editor.defaultCustomLibraries = [];
	
	/**
	 * Default value for custom libraries in mxSettings.
	 */
	Editor.enableCustomLibraries = true;

	/**
	 * Requests data URIs from the icon search service so inserted icons
	 * are self-contained (no remote image references in the file). Off by
	 * default online to keep files small.
	 */
	Editor.inlineExtIcons = false;
	
	/**
	 * Not yet implemented. Reading uncompressed supported.
	 */
	Editor.enableUncompressedLibraries = false;
	
	/**
	 * Specifies if custom properties should be enabled.
	 */
	Editor.enableCustomProperties = true;
		
	/**
	 * Specifies if the simple theme should be enabled. This theme can be used
	 * at runtime in the kennedy theme.
	 */
	Editor.enableSimpleTheme = true;
			
	/**
	 * Specifies if the URL should be rewritten to contain the selected page.
	 * Default is true for online app without embed.
	 */
	Editor.enableHashObjects = !mxClient.IS_CHROMEAPP && !EditorUi.isElectronApp &&
		urlParams['embed'] != '1' && window.top == window.self;
	
	/**
	 * Sets the default value for including a copy of the diagram.
	 * Default is true.
	 */
	Editor.defaultIncludeDiagram = true;

	/**
	 * Specifies if custom properties should be enabled.
	 */
	Editor.enableServiceWorker = urlParams['pwa'] != '0' &&
		'serviceWorker' in navigator && (urlParams['offline'] == '1' ||
		urlParams['enableSW'] == '1' ||
		/.*\.diagrams\.net$/.test(window.location.hostname) ||
		/.*\.draw\.io$/.test(window.location.hostname));

	// Checks access to service worker in sandboxed context
	try
	{
		Editor.enableServiceWorker && navigator.serviceWorker;
	}
	catch (e)
	{
		Editor.enableServiceWorker = false;
	}

	/**
	 * Language bundles installed for offline use on startup (array of
	 * language codes, see the defaultLanguages configuration key). The
	 * service worker validates each code against its lazy manifest.
	 */
	Editor.defaultLanguages = null;

	/**
	 * Specifies if web fonts are enabled.
	 */
	Editor.enableWebFonts = !window.mxIsElectron;

	/**
	 * Specifies if local font scanning is enabled.
	 */
	Editor.enableLocalFonts = false;

	/**
	 * Holds the list of detected local font names.
	 */
	Editor.localFonts = null;

	/**
	 * Disables the shadow option in the format panel.
	 */
	Editor.enableShadowOption = !mxClient.IS_SF;

	/**
	 * Default of the switch Automatic default style of Simple Modern (new
	 * shapes get the Calm style, see SimpleCalm.js) for users who have not
	 * chosen. Set with the configuration key automaticDefaultStyle.
	 */
	Editor.automaticDefaultStyle = true;

	/**
	 * Colors of the automatic default style by kind of shape, light and dark
	 * (the Calm values if null, see Editor.getCalmColors in SimpleCalm.js).
	 * Set with the configuration key automaticDefaultStyleColors.
	 */
	Editor.automaticDefaultStyleColors = null;

	/**
	 * Disables the export URL function.
	 */
	Editor.enableExportUrl = true;

	/**
	 * Disables fast real time collaboration while keeping slower real time collaboration enabled.
	 */
	Editor.enableRealtime = true;

	/**
	 * Enables the realtime cache for the patches of saves, which sends their
	 * notifications on to the other clients' sockets. Default is true.
	 * The cache is a draw.io server, so lockdown never uses it: saves used to
	 * send it the channel ID, the cache secret and a notification. Sync works
	 * without the cache (catchup reloads the file).
	 */
	Editor.enableRealtimeCache = urlParams['lockdown'] != '1';

	/**
	 * Sends the notification of a save over the socket after the cache
	 * response instead of having the cache send it on with the patch.
	 * (Ignored if enableRealtimeCache is false.) Default is false.
	 */
	Editor.p2pSyncNotify = false;
	
	/**
	 * Specifies if XML files should be compressed. Default is true.
	 */
	Editor.compressXml = true;

	/**
	 * Specifies if XML files should be compressed by default. Default is false.
	 */
	Editor.defaultCompressed = false;
	
	/**
	 * Specifies if XML files should be compressed. Default is true.
	 */
	Editor.oneDriveInlinePicker = (window.urlParams != null && window.urlParams['inlinePicker'] == '0') ? false : true;

	/**
	 * Specifies global variables.
	 */
	Editor.globalVars = null;

	/**
	 * Default border for image export (to allow for sketch style).
	 */
	Editor.defaultBorder = 5;

	/**
	 * Specifies if cell metadata should be added to SVG output. Default is false.
	 */
	Editor.addSvgMetadata = false;

	/**
	 * If true, label autosize, view bounds and the post-load fit-to-window use
	 * the MathJax-rendered math size rather than the raw formula text size,
	 * and the canvas is hidden during typesetting to avoid showing the source.
	 * Default is true. See [jgraph/drawio#3311].
	 */
	Editor.mathOutputSize = true;

	/**
	 * Specifies animations should be enabled. Default is true.
	 */
	Editor.enableAnimations = true;

	/**
	 * Specifies if Explore, custom link actions and plugins open the
	 * force-directed explorer (see ForceExplorer). Default is true. false
	 * restores the classic Explore view.
	 */
	Editor.forceExplore = true;

	/**
	 * Specifies if the full-page lightbox (lightbox=1) shows the new
	 * Lightbox (LightboxModern.js): floating bars in the look of Simple
	 * Modern instead of the black toolbar. Default is false. The URL
	 * parameter viewer-ui=modern switches it on, viewer-ui=classic off, and
	 * without that parameter the configuration key enableModernLightbox
	 * decides.
	 */
	Editor.enableModernLightbox = urlParams['viewer-ui'] == 'modern';

	/**
	 * Specifies if selected shapes with connections show a handle that moves
	 * them with their connected shapes on springs (see SpringMove). Default
	 * is false.
	 */
	Editor.springMove = false;

	/**
	 * Specifies if Tidy up and Style My Diagram are offered (see
	 * tidy/TidyActions.js). Default is false. enableTidy in the configuration
	 * or tidy=1 in the URL switch them on, tidy=0 in the URL wins over the
	 * configuration (other values of tidy leave it to the configuration).
	 */
	Editor.enableTidy = urlParams['tidy'] == '1';

	/**
	 * The defaults of a feature that comes to the web app first (online) and
	 * a release later to the desktop app, Confluence and Jira (atlassian) and
	 * the hosts of the embed mode (embed), see Editor.featureDefaults.
	 */
	Editor.featureOnline = {online: true, desktop: false, atlassian: false, embed: false};

	/**
	 * The defaults of a feature that is on in the web app, the desktop app
	 * and the hosts of the embed mode (embed) and comes to Confluence and
	 * Jira (atlassian, atlas=1) later, see Editor.featureDefaults.
	 */
	Editor.featureNotAtlassian = {online: true, desktop: true, atlassian: false, embed: true};

	/**
	 * The defaults of a dialog of Fusion that the desktop app has as the web
	 * app (the driver, 15 December 2026: "sodass Desktop die gleichen Dialoge
	 * hat wie die Web-App ... wo das überhaupt möglich ist"), and Confluence
	 * and Jira (atlassian) and the hosts of the embed mode (embed) later, see
	 * Editor.featureDefaults.
	 */
	Editor.featureOnlineAndDesktop = {online: true, desktop: true, atlassian: false, embed: false};

	/**
	 * The switches of the features of the app and their defaults by theme and
	 * platform (see Editor.isFeatureEnabled in grapheditor/Editor.js: the URL
	 * wins over the configuration, which wins over the default of the theme).
	 * The themes are kennedy (Classic), simple (the Simple theme) and fusion
	 * (the theme Fusion, Editor.isSimpleModern), sketch, min and atlas; a
	 * theme that a row does not list has the feature off. Every new switch is
	 * added here, in the Configuration dialog (ConfigEditor.js) and in the
	 * documentation of the configuration. The public build (jgraph/drawio and
	 * the Docker image, Editor.isPublicBuild) has the dialogs and menus of
	 * before: a row without publicBuild is off there whatever the theme, the
	 * URL and the configuration say, and the new dialogs and menus of the work
	 * on the theme Fusion and the theme itself stay in the internal builds
	 * (the driver, 22 November 2026: "auf die bisherigen. fusion theme mit
	 * dialogen bleibt in den internen builds"; the columns of the platforms
	 * below apply to the internal builds only). The desktop app is an
	 * internal build: its release (electron-builder.yml of drawio-desktop-dev)
	 * puts the *.min.js of the release branch of drawio-dev, fusion.min.js
	 * among them, and styles/fusion.min.css into the public tree, so the
	 * column desktop applies there.
	 */
	Editor.featureDefaults = {
		// Arrange my diagram and Layout Settings in the layout menus
		// (Menus.isLayoutPickerEnabled, LayoutPicker.js): the short layout
		// menu of Simple, a first section of the layout menu of Classic, which
		// keeps all its layouts, online first, since 22 November 2026 also in Sketch, Minimal and Atlas as in
		// Classic (the driver: "alles was im classic ist solle auch in min,
		// sketch und atlas sein") (Arrange › Layout ▸ of Atlas,
		// Insert › Layout ▸ of Sketch and Minimal); Fusion is built on it.
		// Simple has it on every platform since 25 November 2026, so that the
		// Layout menu of its top bar has Arrange my diagram also in the desktop
		// app, Confluence, Jira and embeds (the driver: "arrange und style
		// überall einschalten"); the public build keeps it off (no publicBuild)
		layoutPicker: {url: 'layoutPicker', config: 'enableLayoutPicker',
			kennedy: Editor.featureOnline, simple: true, fusion: true, fixed: ['fusion'],
			sketch: Editor.featureOnline, min: Editor.featureOnline, atlas: Editor.featureOnline},
		// Tidy up and Style my diagram (Editor.isTidyOn, tidy/TidyActions.js),
		// Tidy up as the first tile of Arrange my diagram in Classic and Simple,
		// online first, since 22 November 2026 also in Sketch, Minimal and Atlas as in
		// Classic (the driver: "alles was im classic ist solle auch in min,
		// sketch und atlas sein"). Simple has them on every platform since 25
		// November 2026, as layoutPicker (the driver: "arrange und style
		// überall einschalten"). The public build has them off by default, and
		// enableTidy and tidy=1 switch them on, as in release 32.7.5 (publicBuild optIn)
		tidy: {url: 'tidy', config: 'enableTidy',
			kennedy: Editor.featureOnline, simple: true, fusion: true,
			sketch: Editor.featureOnline, min: Editor.featureOnline, atlas: Editor.featureOnline,
			publicBuild: 'optIn'},
		// The search of actions and settings (EditorUi.isOmniboxEnabled,
		// Omnibox.js); Fusion is built on it
		omnibox: {url: 'omnibox', config: 'enableOmnibox',
			kennedy: false, simple: Editor.featureOnline, fusion: true, fixed: ['fusion']},
		// The inline toolbar of Fusion in every theme (the driver, 17 November
		// 2026: "Ich möchte die neue Fusion-Theme Inline-Toolbar für alles
		// verwenden mit dem Switch"), with two switches as in release 32.7.5
		// (the driver, 22 November 2026: "Schlüssel wieder getrennt wie im
		// Release (enableInlineToolbar für Toolbar und Verbinder,
		// enableShapeInlineToolbar für Shapes) mit neuen Standards je Theme,
		// inlineToolbar=1 in der Adresse schaltet beide ein"), the toggles of
		// the Configuration dialog and no item in the menus. The toolbar
		// itself, its toolbar for selected connectors with their labels and
		// ties and Insert in the context menu of the background
		// (Editor.isInlineToolbarEnabled): on in every theme and on every
		// platform, as before the split (the driver, 22 November 2026:
		// "nichts wegnehmen und nichts hinzu bei der inline toolbar
		// bedingungen"). The public build has them as the other builds
		// (publicBuild): release 32.7.5 had the toolbar with these keys
		inlineToolbars: {url: 'inlineToolbar', config: 'enableInlineToolbar',
			kennedy: true, simple: true, fusion: true, sketch: true, min: true, atlas: true,
			publicBuild: true},
		// The inline toolbar for selections with a shape, also with
		// connectors (Editor.isShapeInlineToolbarEnabled, needs
		// inlineToolbars, see InlineToolbar.isToolbarSelection): off in
		// Classic (also dark and default), Sketch and Atlas, on in Simple,
		// Minimal and Fusion, on every platform (the driver, 22 November
		// 2026); an explicit enableShapeInlineToolbar wins over the default
		// and inlineToolbar=1/0 in the URL over the configuration
		shapeInlineToolbars: {url: 'inlineToolbar', config: 'enableShapeInlineToolbar',
			kennedy: false, simple: true, fusion: true, sketch: false, min: true, atlas: false,
			publicBuild: true},
		// The search field of the shape pickers that open with a click
		// (Editor.isShapePickerSearchEnabled), on every platform as it came
		// with the search of Fusion; Atlas looks like Classic. Sketch and
		// Minimal have it online since 22 November 2026, as Classic (the
		// driver: "alles was im classic ist solle auch in min, sketch und
		// atlas sein")
		pickerSearch: {config: 'shapePickerSearch',
			kennedy: true, simple: true, fusion: true, atlas: true,
			sketch: Editor.featureOnline, min: Editor.featureOnline},
		// Print with a preview of its sheets and the paper on the Preview
		// template (Editor.isPrintPreviewEnabled, createPrintLayout in
		// PreviewDialog.js) in Classic, Simple, Sketch, Minimal and Atlas
		// (the driver, 17 November 2026: the same dialog in the other themes),
		// in the web app and since 15 December 2026 in the desktop app, whose
		// Print button calls PrintDialog.electronPrint (ElectronApp.js) as
		// before; Fusion has its own print dialog with a preview
		printPreview: {config: 'printPreview',
			kennedy: Editor.featureOnlineAndDesktop, simple: Editor.featureOnlineAndDesktop,
			fusion: true, fixed: ['fusion'], sketch: Editor.featureOnlineAndDesktop,
			min: Editor.featureOnlineAndDesktop, atlas: Editor.featureOnlineAndDesktop},
		// One Export dialog for all formats on the Preview template: the
		// actions of the formats open it with their format and a row of the
		// formats (Editor.isExportDialogEnabled, createExportLayout in
		// PreviewDialog.js) in Classic, Simple, Sketch, Minimal and Atlas
		// (the driver, 17 November 2026: "The new Export... action and the
		// export dialog needs to go into all themes, like Print"), in the web
		// app and since 15 December 2026 in the desktop app, where the actions
		// of the formats save the file with its native Save dialog
		// (saveData and saveLocalFile in ElectronApp.js) as before; Fusion is
		// built on it
		exportDialog: {config: 'exportDialog',
			kennedy: Editor.featureOnlineAndDesktop, simple: Editor.featureOnlineAndDesktop,
			fusion: true, fixed: ['fusion'], sketch: Editor.featureOnlineAndDesktop,
			min: Editor.featureOnlineAndDesktop, atlas: Editor.featureOnlineAndDesktop},
		// Short menus: File › Export... instead of Export as ▸ while the Export
		// dialog is on (Menus.addExportEntry); false brings the submenu back.
		// Classic keeps Export as ▸, whose entries open the Export dialog with
		// their format (the driver, 16 November 2026: new dialog, old menu),
		// and so do Sketch, Minimal and Atlas, whose Print... kept its place
		// too; true gives them Export... alone
		shortMenus: {config: 'shortMenus',
			kennedy: false, simple: Editor.featureOnline, fusion: true, fixed: ['fusion']},
		// Export with the last settings: Export... opens the Export dialog
		// with the format and the settings of the last export, which the
		// browser keeps (EditorUi.isLastExportEnabled in PreviewDialog.js),
		// before Export as ▸ in Classic, Sketch, Minimal and Atlas and alone
		// in the short menus and in Share; needs the Export dialog, so it is
		// on wherever that is (the driver, 17 November 2026: on by default);
		// enableLastExport: false or lastExport=0 switch it off
		lastExport: {url: 'lastExport', config: 'enableLastExport',
			kennedy: true, simple: true, fusion: true, sketch: true, min: true, atlas: true},
		// Share with its label and the menu of Fusion: Share, Publish and Export,
		// then Presentation mode and Explore (updateSimpleShareButton in
		// SimpleClassic.js, the menu share of Menus.js), online first. Since 22
		// November 2026 also in Classic, whose Share button opens the menu
		// (App.updateButtonContainer), and in Sketch, Minimal and Atlas, which
		// have no Share button: Share of their File menu is the menu as a
		// submenu (Menus.isShareSubmenu; the driver: "alles was im classic ist
		// solle auch in min, sketch und atlas sein", "für share button auch in
		// min das neue menu"); Fusion has its own
		shareMenu: {config: 'enableShareMenu',
			kennedy: Editor.featureOnline, simple: Editor.featureOnline, fusion: true, fixed: ['fusion'],
			sketch: Editor.featureOnline, min: Editor.featureOnline, atlas: Editor.featureOnline},
		// The toast with Undo after changes that are applied at once
		// (Editor.isUndoToastOn): deleting shapes and pages in every theme
		// (UndoToast.js), in Fusion also layouts, Tidy up, styles and Bundle
		// (SimpleToast.js), on every platform; Classic (also dark) and Atlas
		// delete as before unless it is switched on
		undoToast: {url: 'undoToast', config: 'undoToast',
			kennedy: false, simple: true, fusion: true, sketch: true, min: true},
		// The icons of a link and a tooltip at the top corners of the cells
		// of the diagram (Graph.createLinkOverlay, createTooltipOverlay, read
		// by Editor.isLinkIconsEnabled and Editor.isTooltipIconsEnabled
		// below) with the existing keys showLinkIcons and showTooltipIcons
		// and the URL parameters link-icons and tooltip-icons: on in Fusion
		// on every platform (the driver, 23 November 2026: "die link- und
		// tooltip-symbole nur standard in fusion, nicht simple"), off in
		// Simple, Classic, Sketch, Minimal and Atlas, where only the key, the
		// URL or a plugin turns them on, as before. The public build (also
		// the desktop app), which has no Fusion, keeps the keys and the URL
		// of before (publicBuild), so the icons are off there by default
		showLinkIcons: {url: 'link-icons', config: 'showLinkIcons',
			kennedy: false, simple: false, fusion: true, publicBuild: true},
		showTooltipIcons: {url: 'tooltip-icons', config: 'showTooltipIcons',
			kennedy: false, simple: false, fusion: true, publicBuild: true},
		// The small helpers of the keyboard and the mouse (batch 19, see
		// EditorUi.isHelperEnabled): F10 moves the focus to the top bar
		// (focusTopBar), the wheel scrolls the page tabs (installTabWheel)
		// and cut-off text shows its full text as the tooltip
		// (installEllipsisTitles), in Simple only (the driver, 20 November
		// 2026); Fusion is built on them
		smallHelpers: {url: 'smallHelpers', config: 'smallHelpers',
			kennedy: false, simple: true, fusion: true, fixed: ['fusion']},
		// The library In This Diagram, the shapes and connectors of the page
		// in the sidebar of Classic and Atlas, the shapes of Simple and the
		// shapes window (or panel) of Sketch and Minimal (UsedShapes.js),
		// online first, in Sketch, Minimal and Atlas since 22 November 2026 (the
		// driver: "alles was im classic ist solle auch in min, sketch und
		// atlas sein"); the choice of the user on this device wins over the
		// configuration and the default (EditorUi.isUsedShapesOn). Fusion has
		// it off by default, with a switch of its own in the list of the
		// libraries of its Shapes card (SimpleUsedShapes.js), which the URL
		// and the configuration do not change
		usedShapes: {url: 'usedShapes', config: 'usedShapes',
			kennedy: Editor.featureOnline, simple: Editor.featureOnline, fusion: false, fixed: ['fusion'],
			sketch: Editor.featureOnline, min: Editor.featureOnline, atlas: Editor.featureOnline},
		// Libraries at the bottom of the shapes instead of More Shapes: the
		// button of Fusion (the glyph of the libraries, Libraries and a
		// chevron across the panel below a line, Sidebar.createLibrariesButton)
		// in the look of the theme, which opens what More Shapes opens
		// (Sidebar.isLibrariesButtonShown, updateMoreShapes), in Simple online
		// first (the driver, 25 November 2026: "das bitte ins simple theme
		// übernehmen und 'More shapes' ersetzen"); Classic, Sketch, Minimal and
		// Atlas keep More Shapes. Fusion always has it in the footer of its
		// Shapes card, where it shows the libraries in the card
		// (SimpleShapeLibraries.js)
		librariesButton: {url: 'librariesButton', config: 'librariesButton',
			kennedy: false, simple: Editor.featureOnline, fusion: true, fixed: ['fusion']},
		// A library that the user switches on (More Shapes, the list of the
		// libraries of the Shapes card of Fusion) stays at its place in the
		// shapes, with its first palette opened, scrolled into view and
		// flashed for a moment, instead of closed and out of view
		// (Sidebar.showEntriesAndReveal, Sidebar.revealPalettes), in Fusion
		// and Simple (Nr. 10 of the steps of Fusion, 15 December 2026:
		// libraries "awful in Fusion", "less scrolling in Simple"; at its
		// place since the driver, 17 December 2026: "nicht zuoberst anzeigen,
		// sondern wie bisher, aber ausklappen"); neither the order of the
		// palettes nor whether one is open is stored. Classic, Sketch,
		// Minimal and Atlas show it closed as before. Only the URL switches
		// it (revealNewLibrary=0), no key of the configuration, so the
		// Configuration dialog has no toggle for it
		revealNewLibrary: {url: 'revealNewLibrary',
			kennedy: false, simple: true, fusion: true},
		// The page overview in the menu of the page tabs: the pages as a list
		// or as tiles with previews, with a search (PageOverview.js,
		// EditorUi.isPageOverviewEnabled) in Classic, Simple, Sketch, Minimal
		// and Atlas, online first (the driver, 17 November 2026: the page menu
		// of Fusion in every theme); Fusion shows it as All Pages
		pageOverview: {url: 'pageOverview', config: 'pageOverview',
			kennedy: Editor.featureOnline, simple: Editor.featureOnline, fusion: true, fixed: ['fusion'],
			sketch: Editor.featureOnline, min: Editor.featureOnline, atlas: Editor.featureOnline},
		// The hints of the Format panel: Start and End in the menus of the line
		// ends (StyleFormatPanel.isLineEndLabels) and the names of the shape
		// and the waypoints of connectors (Line, Arrow, ...; Orthogonal,
		// Straight, ...) as the tooltips of the menus Connection and Waypoints,
		// which show only their images (isEdgeMenuValueTitle); Fusion is built
		// on them, with its own labels in its fields (SimpleFillLine.js)
		formatHints: {url: 'formatHints', config: 'enableFormatHints',
			kennedy: false, simple: Editor.featureOnline, fusion: true, fixed: ['fusion']},
		// The themes of the Style tab of the Format panel as named tiles in a
		// grid without pages: Default and the Classic colors of Fusion
		// (Editor.fusionClassicThemes) or the themes of the configuration,
		// pointing at a tile previews it on the diagram after a rest, and a
		// click that changes nothing is no undo step
		// (DiagramStylePanel.isNamedGraphStyles, addNamedGraphStyles in
		// Format.js; batch 13 of the plan for Classic and Simple). Off in
		// Simple since 23 November 2026 (the driver: Simple has the tiles of
		// Classic again, without names, with the pages), so Classic and
		// Simple show the grid of previews with pages unless the URL or the
		// configuration turns the tiles on; Fusion has its own tiles in the
		// Diagram tab (SimpleFormat.js)
		namedThemes: {url: 'namedThemes', config: 'namedThemes',
			kennedy: false, simple: false, fusion: true, fixed: ['fusion']},
		// New and Insert › Template on the Browser template of Fusion: the
		// categories, the search and the chips of Start from
		// (Editor.isNewDialogEnabled, createTemplateBrowser in
		// TemplateBrowser.js) in the Classic skin in Classic, Simple, Sketch,
		// Minimal and Atlas (the driver, 17 November 2026: "Use the new New
		// dialog in all themes"), in the web app, the desktop app and the embed
		// mode, not yet in Confluence and Jira (the driver, 17 November 2026:
		// "Also Desktop und Embed bekommen den neuen Dialog, nur Confluence und
		// Jira nicht"), in the internal builds only (the desktop app is one):
		// the public build keeps the New dialog of before (the driver, 22
		// November 2026: "auf die bisherigen. fusion theme mit dialogen bleibt
		// in den internen builds"); Fusion is built on it
		newDialog: {url: 'newDialog', config: 'newDialog',
			kennedy: Editor.featureNotAtlassian, simple: Editor.featureNotAtlassian,
			fusion: true, fixed: ['fusion'], sketch: Editor.featureNotAtlassian,
			min: Editor.featureNotAtlassian, atlas: Editor.featureNotAtlassian},
		// The start screen of Fusion: the storage dialog of the first start
		// (Save diagrams to, the storages as tiles, the recent files) and the
		// splash dialog after it (the storage as a card, the recent files, Open
		// Existing Diagram and Create New Diagram) on one layout
		// (Editor.isStartScreenEnabled, createStartStorageLayout and
		// createStartSplashLayout in StartScreen.js) in the Classic skin in
		// Simple (the driver, November 2026: Simple gets the start screen of
		// Fusion), on every platform that shows the start (the web app and the
		// desktop app; embed mode, Confluence and Jira show none); Classic,
		// Sketch, Minimal and Atlas keep the dialogs of before; Fusion is built
		// on it
		startScreen: {url: 'startScreen', config: 'startScreen',
			kennedy: Editor.featureOnlineAndDesktop, simple: true, fusion: true, fixed: ['fusion'],
			sketch: Editor.featureOnlineAndDesktop, min: Editor.featureOnlineAndDesktop,
			atlas: Editor.featureOnlineAndDesktop},
		// Open from, Import from and Library from › Browser (the diagrams of
		// the browser storage as rows), Import from and Library from › Device
		// (a drop zone and Choose a File...) and Create (create=) on the
		// layout of Fusion in the Classic skin (Editor.isOpenDialogEnabled,
		// StartScreen.js), online in Classic, Simple, Sketch, Minimal and Atlas
		// (the driver, 16 December 2026: every dialog of Fusion in every
		// theme); the desktop app opens native file dialogs for them and has no
		// browser storage and no create=, so it keeps them, as do embeds,
		// Confluence and Jira and the public build; Fusion is built on it
		openDialog: {url: 'openDialog', config: 'openDialog',
			kennedy: Editor.featureOnline, simple: Editor.featureOnline, fusion: true, fixed: ['fusion'],
			sketch: Editor.featureOnline, min: Editor.featureOnline, atlas: Editor.featureOnline},
		// Page Setup, Edit Data and the dialog of Edit Tooltip and Edit Note
		// on the Form template of Fusion: the headline with what the dialog
		// acts on, Paper, Background, Grid and More options of Page Setup, the
		// ID with Copy, the properties, the field with the common names,
		// Placeholders with a hint and Export on the left of Edit Data, the
		// toolbar with Formatted and HTML and the text in a field of Edit
		// Tooltip and Edit Note (FormTemplate.isEnabled,
		// createPageSetupLayout, createEditDataLayout and createMarkupLayout
		// in FormTemplate.js) in the Classic skin in Simple, on every platform
		// (the driver, 18 November 2026: Fusion's Edit Data, Page Setup and
		// Edit Tooltip in Simple). Edit Data and Edit Tooltip and Edit Note
		// also in Classic, Sketch, Minimal and Atlas in the web app (the
		// driver, 15 December 2026, "Wie empfohlen": the next four dialogs of
		// Fusion in Classic, which keeps its menus) and since 16 December 2026
		// in their desktop app (the driver, 15 December 2026: "im Classic für
		// Desktop ebenfalls die neuen Dialoge dort, wo wir in der Web-App auch
		// neue Dialoge benutzt haben"); embeds, Confluence and Jira keep the
		// dialogs of before there. Page Setup the same way since the last
		// dialogs of that list (see its row); Fusion is built on them
		pageSetupDialog: {url: 'pageSetupDialog', config: 'pageSetupDialog',
			// The form of Page Setup also in Classic, Sketch, Minimal and Atlas
			// in the web app (the driver, 15 December 2026: the last dialogs of
			// the list approved for Classic) and since 16 December 2026 in
			// their desktop app; embeds, Confluence and Jira keep the dialog of
			// before
			kennedy: Editor.featureOnlineAndDesktop, simple: true, fusion: true, fixed: ['fusion'],
			sketch: Editor.featureOnlineAndDesktop, min: Editor.featureOnlineAndDesktop,
			atlas: Editor.featureOnlineAndDesktop},
		editDataDialog: {url: 'editDataDialog', config: 'editDataDialog',
			kennedy: Editor.featureOnlineAndDesktop, simple: true, fusion: true, fixed: ['fusion'],
			sketch: Editor.featureOnlineAndDesktop, min: Editor.featureOnlineAndDesktop,
			atlas: Editor.featureOnlineAndDesktop},
		markupDialog: {url: 'markupDialog', config: 'markupDialog',
			kennedy: Editor.featureOnlineAndDesktop, simple: true, fusion: true, fixed: ['fusion'],
			sketch: Editor.featureOnlineAndDesktop, min: Editor.featureOnlineAndDesktop,
			atlas: Editor.featureOnlineAndDesktop},
		// The dialogs of package 3 of Fusion in Simple (the driver, 18
		// November 2026: every dialog of Fusion in the Simple theme), each on
		// the layout of Fusion in the Classic skin (FormTemplate.js, in
		// app.min.js) in Simple on every platform; Classic, Sketch, Minimal
		// and Atlas keep the dialogs of before; Fusion is built on them.
		// Edit Geometry (createGeometryLayout)
		geometryDialog: {url: 'geometryDialog', config: 'geometryDialog',
			kennedy: Editor.featureOnlineAndDesktop, simple: true, fusion: true, fixed: ['fusion'],
			sketch: Editor.featureOnlineAndDesktop, min: Editor.featureOnlineAndDesktop,
			atlas: Editor.featureOnlineAndDesktop},
		// Edit Connection Points (createConnectionPointsLayout)
		connectionPointsDialog: {url: 'connectionPointsDialog', config: 'connectionPointsDialog',
			kennedy: Editor.featureOnlineAndDesktop, simple: true, fusion: true, fixed: ['fusion'],
			sketch: Editor.featureOnlineAndDesktop, min: Editor.featureOnlineAndDesktop,
			atlas: Editor.featureOnlineAndDesktop},
		// Insert and Edit Polygon (createPolygonLayout)
		polygonDialog: {url: 'polygonDialog', config: 'polygonDialog',
			kennedy: Editor.featureOnlineAndDesktop, simple: true, fusion: true, fixed: ['fusion'],
			sketch: Editor.featureOnlineAndDesktop, min: Editor.featureOnlineAndDesktop,
			atlas: Editor.featureOnlineAndDesktop},
		// The color dialog and the color window (addColorSections)
		colorDialog: {url: 'colorDialog', config: 'colorDialog',
			kennedy: Editor.featureOnlineAndDesktop, simple: true, fusion: true, fixed: ['fusion'],
			sketch: Editor.featureOnlineAndDesktop, min: Editor.featureOnlineAndDesktop,
			atlas: Editor.featureOnlineAndDesktop},
		// The custom font of the menu of the fonts (createFontLayout)
		fontDialog: {url: 'fontDialog', config: 'fontDialog',
			kennedy: Editor.featureOnlineAndDesktop, simple: true, fusion: true, fixed: ['fusion'],
			sketch: Editor.featureOnlineAndDesktop, min: Editor.featureOnlineAndDesktop,
			atlas: Editor.featureOnlineAndDesktop},
		// The dialogs of Fusion in Simple, package 4 (the driver, 18 November
		// 2026: all dialogs of Fusion in Simple, in order of use, one shared
		// layout per dialog with a Fusion and a Classic skin): each on in
		// Simple, fixed on in Fusion, which is built on it, and off in
		// Classic, Sketch, Minimal and Atlas (the driver named only Simple).
		// The library editor: the shapes as a grid of cards with drag to
		// reorder and rename in place (Editor.isLibraryDialogEnabled,
		// createLibraryLayout in LibraryLayout.js)
		libraryDialog: {url: 'libraryDialog', config: 'libraryDialog',
			kennedy: Editor.featureOnlineAndDesktop, simple: true, fusion: true, fixed: ['fusion'],
			sketch: Editor.featureOnlineAndDesktop, min: Editor.featureOnlineAndDesktop,
			atlas: Editor.featureOnlineAndDesktop},
		// Plugins: the built-in plugins as checkboxes, the others as a list
		// with Delete and Add Plugin (Editor.isPluginsDialogEnabled,
		// createPluginsLayout in SettingsLayouts.js)
		pluginsDialog: {url: 'pluginsDialog', config: 'pluginsDialog',
			kennedy: Editor.featureOnlineAndDesktop, simple: true, fusion: true, fixed: ['fusion'],
			sketch: Editor.featureOnlineAndDesktop, min: Editor.featureOnlineAndDesktop,
			atlas: Editor.featureOnlineAndDesktop},
		// Configuration: the sections of the editor as categories, a search
		// and the settings as rows, JSON as a second view
		// (Editor.isConfigDialogEnabled, createConfigLayout in
		// SettingsLayouts.js)
		configDialog: {url: 'configDialog', config: 'configDialog',
			kennedy: Editor.featureOnlineAndDesktop, simple: true, fusion: true, fixed: ['fusion'],
			sketch: Editor.featureOnlineAndDesktop, min: Editor.featureOnlineAndDesktop,
			atlas: Editor.featureOnlineAndDesktop},
		// The languages available offline: a search and the languages as rows
		// (Editor.isLanguageDialogEnabled, createLanguagesLayout in
		// SettingsLayouts.js)
		languageDialog: {url: 'languageDialog', config: 'languageDialog',
			kennedy: Editor.featureOnlineAndDesktop, simple: true, fusion: true, fixed: ['fusion'],
			sketch: Editor.featureOnlineAndDesktop, min: Editor.featureOnlineAndDesktop,
			atlas: Editor.featureOnlineAndDesktop},
		// The Settings dialog: All settings... as the last item of the
		// Settings menu of Simple, its items as sections of rows
		// (Editor.isSettingsDialogEnabled, showSettingsDialog in
		// SettingsLayouts.js; Fusion has Settings… in its … menu)
		settingsDialog: {url: 'settingsDialog', config: 'settingsDialog',
			kennedy: Editor.featureOnlineAndDesktop, simple: true, fusion: true, fixed: ['fusion'],
			sketch: Editor.featureOnlineAndDesktop, min: Editor.featureOnlineAndDesktop,
			atlas: Editor.featureOnlineAndDesktop},
		// File › Properties: the file as a card, its options as rows and Edit
		// Data (Editor.isPropertiesDialogEnabled, createPropertiesLayout in
		// PropertiesLayout.js)
		propertiesDialog: {url: 'propertiesDialog', config: 'propertiesDialog',
			kennedy: Editor.featureOnlineAndDesktop, simple: true, fusion: true, fixed: ['fusion'],
			sketch: Editor.featureOnlineAndDesktop, min: Editor.featureOnlineAndDesktop,
			atlas: Editor.featureOnlineAndDesktop},
		// Style Rules on the Rules template: the rules as readable rows with a
		// preview of their style and the shapes they match, Edit as JSON
		// (Editor.isStyleRulesDialogEnabled, createStyleRulesLayout in
		// RulesLayout.js)
		styleRulesDialog: {url: 'styleRulesDialog', config: 'styleRulesDialog',
			kennedy: Editor.featureOnlineAndDesktop, simple: true, fusion: true, fixed: ['fusion'],
			sketch: Editor.featureOnlineAndDesktop, min: Editor.featureOnlineAndDesktop,
			atlas: Editor.featureOnlineAndDesktop},
		// The step editors of the animation of a page and of the action of a
		// link (AnimationDialog, CustomActionDialog) on the Rules template of
		// Fusion: what the steps act on as the subtitle, the steps as cards,
		// Edit as JSON in the footer, the size of the template, Escape for
		// Cancel (Editor.isAnimationDialogEnabled, createAnimationLayout in
		// RulesLayout.js, Fusion's skin in SimpleRules.js) in the Classic skin
		// in every theme online and in the desktop app (the driver, 16
		// December 2026: every dialog of Fusion in every theme); Fusion is
		// built on it
		animationDialog: {url: 'animationDialog', config: 'animationDialog',
			kennedy: Editor.featureOnlineAndDesktop, simple: Editor.featureOnlineAndDesktop,
			fusion: true, fixed: ['fusion'], sketch: Editor.featureOnlineAndDesktop,
			min: Editor.featureOnlineAndDesktop, atlas: Editor.featureOnlineAndDesktop},
		// The dialogs of Fusion in Simple, package 5 (the driver, 18 November
		// 2026: "bring ALL Fusion dialogs into the Simple theme", named only
		// Simple): one layout per dialog in app.min.js in the Classic skin in
		// Simple (docs/dialog-style-guide.md), the skin of Fusion in its
		// Simple*.js files; Classic, Sketch, Minimal and Atlas keep the
		// dialogs of before, and false or =0 shows them in Simple too.
		// Data Sources and Add Source and Edit of a source (DataSourcesDialog,
		// DataSourceDialog; DataSourcesLayout.js, SimpleRules.js)
		dataSourcesDialog: {url: 'dataSourcesDialog', config: 'dataSourcesDialog',
			kennedy: Editor.featureOnlineAndDesktop, simple: true, fusion: true, fixed: ['fusion'],
			sketch: Editor.featureOnlineAndDesktop, min: Editor.featureOnlineAndDesktop,
			atlas: Editor.featureOnlineAndDesktop},
		// The dialog Layout Settings of the layout menus (the skin of the
		// dialog; showLayoutSettingsDialog in LayoutPicker.js; LayoutForms.js,
		// SimpleLayouts.js)
		layoutSettingsDialog: {url: 'layoutSettingsDialog', config: 'layoutSettingsDialog',
			kennedy: Editor.featureOnlineAndDesktop, simple: true, fusion: true, fixed: ['fusion'],
			sketch: Editor.featureOnlineAndDesktop, min: Editor.featureOnlineAndDesktop,
			atlas: Editor.featureOnlineAndDesktop},
		// The options of the layouts: the ELK layouts, Org Chart, Balloon Tree,
		// Mindmap and Custom (ElkLayout.runWithDialog, showOrgChartConfigDialog,
		// showLayoutDialog, showCustomLayoutDialog; LayoutForms.js,
		// LayoutCode.js, SimpleLayouts.js)
		layoutDialogs: {url: 'layoutDialogs', config: 'layoutDialogs',
			kennedy: Editor.featureOnlineAndDesktop, simple: true, fusion: true, fixed: ['fusion'],
			sketch: Editor.featureOnlineAndDesktop, min: Editor.featureOnlineAndDesktop,
			atlas: Editor.featureOnlineAndDesktop},
		// Edit Outline and Edit Text of trees (showOutlineDialog; LayoutCode.js,
		// SimpleLayouts.js), also in Classic, Sketch, Minimal and Atlas online
		// first (the driver on 22 November 2026: "alles was im classic ist solle auch in
		// min, sketch und atlas sein",
		// as Simple has it, on in the web app first as every new default of
		// these themes, and since 15 December 2026 in the desktop app, see
		// Editor.featureOnlineAndDesktop)
		outlineDialog: {url: 'outlineDialog', config: 'outlineDialog',
			kennedy: Editor.featureOnlineAndDesktop, simple: true, fusion: true, fixed: ['fusion'],
			sketch: Editor.featureOnlineAndDesktop, min: Editor.featureOnlineAndDesktop,
			atlas: Editor.featureOnlineAndDesktop},
		// Keyboard Shortcuts as a sheet of the actions with a search instead of
		// shortcuts.svg (ShortcutsSheet.js, SimpleHelp.js), also in Classic,
		// Sketch, Minimal and Atlas in the web app (the driver, 15 December
		// 2026: the last dialogs of the list approved for Classic) and since
		// 16 December 2026 in their desktop app, where it replaces
		// shortcuts.svg in a dialog of its own; embeds, Confluence and Jira
		// keep shortcuts.svg
		shortcutsDialog: {url: 'shortcutsDialog', config: 'shortcutsDialog',
			kennedy: Editor.featureOnlineAndDesktop, simple: true, fusion: true, fixed: ['fusion'],
			sketch: Editor.featureOnlineAndDesktop, min: Editor.featureOnlineAndDesktop,
			atlas: Editor.featureOnlineAndDesktop},
		// Drafts and Recovery with a preview (DraftDialog, RecoveryDialog;
		// DraftLayout.js, SimpleFiles.js)
		draftDialog: {url: 'draftDialog', config: 'draftDialog',
			kennedy: Editor.featureOnlineAndDesktop, simple: true, fusion: true, fixed: ['fusion'],
			sketch: Editor.featureOnlineAndDesktop, min: Editor.featureOnlineAndDesktop,
			atlas: Editor.featureOnlineAndDesktop},
		// My diagrams, the home screen of Google Drive (HomeDialog; the layout
		// in HomeDialog.js, SimpleFiles.js)
		homeDialog: {url: 'homeDialog', config: 'homeDialog',
			kennedy: Editor.featureOnlineAndDesktop, simple: true, fusion: true, fixed: ['fusion'],
			sketch: Editor.featureOnlineAndDesktop, min: Editor.featureOnlineAndDesktop,
			atlas: Editor.featureOnlineAndDesktop},
		// The storage pickers of GitHub, GitLab, Trello and OneDrive on the
		// layout of Fusion's Browser pattern in the Classic skin (a search
		// over the rows, Refresh, the path and the rows; StorageBrowser.js,
		// SimpleFiles.js), online in Classic, Simple, Sketch, Minimal and Atlas
		// (the driver, 16 December 2026: every dialog of Fusion in every
		// theme); the desktop app has none of these storages, embeds,
		// Confluence and Jira and the public build keep the dialogs of
		// before; Fusion is built on it
		storagePickers: {url: 'storagePickers', config: 'storagePickers',
			kennedy: Editor.featureOnline, simple: Editor.featureOnline, fusion: true, fixed: ['fusion'],
			sketch: Editor.featureOnline, min: Editor.featureOnline, atlas: Editor.featureOnline},
		// The Text Outline of Fusion in Simple (the driver, 20 November 2026,
		// instead of the dropped panels of batch 15: "die fünf fehlenden
		// Dinge aus der Prüfung (4ydm) als kleinen Batch für Simple"): the
		// window of the Text Outline on the layout of Fusion's panel in the
		// Classic skin, with a filter over the whole page from 8 items, labels
		// edited in place with a double click or F2, a glyph per kind, what a
		// connector connects and the empty state
		// (Editor.isTextOutlineWindowEnabled, createTextOutlineLayout in
		// TextOutlineLayout.js, SimplePanels.js); on in Simple, fixed on in
		// Fusion, which is built on it, off in Classic, Sketch, Minimal and
		// Atlas, which keep the window of before
		textOutlineWindow: {url: 'textOutlineWindow', config: 'textOutlineWindow',
			kennedy: Editor.featureOnlineAndDesktop, simple: true, fusion: true, fixed: ['fusion'],
			sketch: Editor.featureOnlineAndDesktop, min: Editor.featureOnlineAndDesktop,
			atlas: Editor.featureOnlineAndDesktop},
		// The dialogs of Fusion in Simple (the driver, 18 November 2026: every
		// dialog of Fusion in the Simple theme, in the Classic skin of
		// docs/dialog-style-guide.md), one row per dialog, each laid out once
		// in Dialogs.js with a Classic skin and the skin of Fusion (its
		// Simple*.js file); Classic, Sketch, Minimal and Atlas keep the
		// dialogs of before unless a row is switched on; Fusion is built on
		// them. Revision History on the Preview template: the versions as a
		// list next to the preview of the chosen version
		// (Editor.isRevisionDialogEnabled, RevisionDialog.createLayout)
		revisionDialog: {url: 'revisionDialog', config: 'revisionDialog',
			kennedy: Editor.featureOnlineAndDesktop, simple: true, fusion: true, fixed: ['fusion'],
			sketch: Editor.featureOnlineAndDesktop, min: Editor.featureOnlineAndDesktop,
			atlas: Editor.featureOnlineAndDesktop},
		// More Shapes on the Browser template: the categories, the search and
		// the libraries as tiles with their previews
		// (Editor.isMoreShapesDialogEnabled, MoreShapesDialog.createLayout)
		moreShapesDialog: {url: 'moreShapesDialog', config: 'moreShapesDialog',
			kennedy: Editor.featureOnlineAndDesktop, simple: true, fusion: true, fixed: ['fusion'],
			sketch: Editor.featureOnlineAndDesktop, min: Editor.featureOnlineAndDesktop,
			atlas: Editor.featureOnlineAndDesktop},
		// Create Shape and Edit Shape on the Preview template: the code of the
		// stencil next to a live preview of the shape
		// (Editor.isEditShapeDialogEnabled, EditShapeDialog.createLayout)
		editShapeDialog: {url: 'editShapeDialog', config: 'editShapeDialog',
			kennedy: Editor.featureOnlineAndDesktop, simple: true, fusion: true, fixed: ['fusion'],
			sketch: Editor.featureOnlineAndDesktop, min: Editor.featureOnlineAndDesktop,
			atlas: Editor.featureOnlineAndDesktop},
		// The background image of the page on the Form template: the image (a
		// URL with its size or another page) and the fill in sections
		// (Editor.isBackgroundDialogEnabled, BackgroundImageDialog.createLayout),
		// also in Classic, Sketch, Minimal and Atlas online first (the driver on 22 November 2026: "alles was im classic ist solle auch in
		// min, sketch und atlas sein", as
		// Simple has it, on in the web app first as every new default of these
		// themes, and since 15 December 2026 in the desktop app)
		backgroundDialog: {url: 'backgroundDialog', config: 'backgroundDialog',
			kennedy: Editor.featureOnlineAndDesktop, simple: true, fusion: true, fixed: ['fusion'],
			sketch: Editor.featureOnlineAndDesktop, min: Editor.featureOnlineAndDesktop,
			atlas: Editor.featureOnlineAndDesktop},
		// Edit Style on the Code template of Fusion: the style in a code field
		// with line numbers and colours, a live preview of the shape, one
		// property per line and Copy Style (Editor.isEditStyleDialogEnabled,
		// createEditStyleLayout in EditStyle.js) in the Classic skin in Classic
		// and Simple, online first (the driver, 17 November 2026: "Stil
		// bearbeiten jetzt für Simple und Classic zusammen bauen, mit Checkbox
		// nach Regel"), since 22 November 2026 also in Sketch, Minimal and
		// Atlas (the driver: "edit style dialog können wir in allen themes den
		// neuen nehmen"), like Print and Export, and since 15 December 2026
		// in the desktop app; Fusion is built on it
		editStyleDialog: {url: 'editStyleDialog', config: 'editStyleDialog',
			kennedy: Editor.featureOnlineAndDesktop, simple: Editor.featureOnlineAndDesktop,
			fusion: true, fixed: ['fusion'], sketch: Editor.featureOnlineAndDesktop,
			min: Editor.featureOnlineAndDesktop, atlas: Editor.featureOnlineAndDesktop},
		// Edit Diagram and Insert > Mermaid on the Code template of Fusion: the
		// code field of Edit Style with line numbers and the colours of the
		// XML or of Mermaid (CodeField.js, built for many megabytes), the page
		// and the actions in the footer (CodeDialogs.js) in the Classic skin
		// in Classic and Simple, online first (the driver, 18 November 2026,
		// after Edit Style), since 22 November 2026 also in Sketch, Minimal
		// and Atlas as Edit Style (the driver: "fusion edit diagram dialog
		// auch in den anderen themes, wie edit style"), and since 15 December
		// 2026 in the desktop app (its Edit Diagram has no New Window, as
		// before, EditDiagramDialog.showNewWindowOption); Fusion is built on
		// them
		editDiagramDialog: {url: 'editDiagramDialog', config: 'editDiagramDialog',
			kennedy: Editor.featureOnlineAndDesktop, simple: Editor.featureOnlineAndDesktop,
			fusion: true, fixed: ['fusion'], sketch: Editor.featureOnlineAndDesktop,
			min: Editor.featureOnlineAndDesktop, atlas: Editor.featureOnlineAndDesktop},
		mermaidDialog: {url: 'mermaidDialog', config: 'mermaidDialog',
			kennedy: Editor.featureOnlineAndDesktop, simple: Editor.featureOnlineAndDesktop,
			fusion: true, fixed: ['fusion'], sketch: Editor.featureOnlineAndDesktop,
			min: Editor.featureOnlineAndDesktop, atlas: Editor.featureOnlineAndDesktop},
		// The text dialogs on the Code template of Fusion: a text that is only
		// shown (showTextDialog, with Copy), the merge of a revision
		// (showRevisionMergeDialog), Preferences of the Configuration dialog
		// (showLocalStorageDialog, the key as the subtitle) and Check File and
		// Diff/Sync of test=1 (Menus.js, the file as the subtitle) with the
		// headline without its colon, the code field with line numbers and the
		// secondary actions on the left (createTextareaDialogLayout in
		// CodeDialogs.js, Fusion's createSimpleTextareaLayout in SimpleCode.js)
		// in the Classic skin in every theme online and in the desktop app (the
		// driver, 16 December 2026: every dialog of Fusion in every theme);
		// Fusion is built on it
		textareaDialogs: {url: 'textareaDialogs', config: 'textareaDialogs',
			kennedy: Editor.featureOnlineAndDesktop, simple: Editor.featureOnlineAndDesktop,
			fusion: true, fixed: ['fusion'], sketch: Editor.featureOnlineAndDesktop,
			min: Editor.featureOnlineAndDesktop, atlas: Editor.featureOnlineAndDesktop},
		// The source of a Mermaid or PlantUML shape (a double click, Enter or
		// Edit of the shape: editMermaidData and editPlantUmlData) on the Code
		// template of Fusion: the headline Mermaid or PlantUML and what it
		// edits, the code field with line numbers, Type below it and the live
		// preview of the source next to it (layoutSourceDialog in
		// CodeDialogs.js, Fusion's createSimpleSourceLayout in SimpleCode.js)
		// in the Classic skin in every theme online and in the desktop app
		// (the driver, 16 December 2026: every dialog of Fusion in every
		// theme); Fusion is built on it
		sourceDialog: {url: 'sourceDialog', config: 'sourceDialog',
			kennedy: Editor.featureOnlineAndDesktop, simple: Editor.featureOnlineAndDesktop,
			fusion: true, fixed: ['fusion'], sketch: Editor.featureOnlineAndDesktop,
			min: Editor.featureOnlineAndDesktop, atlas: Editor.featureOnlineAndDesktop},
		// The dialogs of Fusion in Simple, package 1 (the driver, 18 November
		// 2026: "bring ALL Fusion dialogs into the Simple theme", Simple only):
		// Insert > Advanced > From Text, SQL and PlantUML and Arrange > Insert >
		// CSV on the Code template of Edit Diagram and Mermaid (CodeDialogs.js),
		// in the Classic skin in Simple, online first; Fusion is built on them.
		// Since 23 November 2026 with the live preview, the examples and the
		// errors of Fusion, and From Text, SQL and CSV also in Classic,
		// Sketch, Minimal and Atlas online, as Mermaid and PlantUML (the
		// driver: "die vorschau bitte auch in den anderen themes aktivieren,
		// auch für from text. also d.h. neuen fusion dialog dort verwenden"),
		// and since 15 December 2026 in the desktop app (PlantUML with its
		// local converter there, EditorUi.isNativePlantUmlSupported)
		fromTextDialog: {url: 'fromTextDialog', config: 'fromTextDialog',
			kennedy: Editor.featureOnlineAndDesktop, simple: Editor.featureOnlineAndDesktop,
			fusion: true, fixed: ['fusion'], sketch: Editor.featureOnlineAndDesktop,
			min: Editor.featureOnlineAndDesktop, atlas: Editor.featureOnlineAndDesktop},
		sqlDialog: {url: 'sqlDialog', config: 'sqlDialog',
			kennedy: Editor.featureOnlineAndDesktop, simple: Editor.featureOnlineAndDesktop,
			fusion: true, fixed: ['fusion'], sketch: Editor.featureOnlineAndDesktop,
			min: Editor.featureOnlineAndDesktop, atlas: Editor.featureOnlineAndDesktop},
		// PlantUML also in Classic, Sketch, Minimal and Atlas online, as in
		// Simple (the driver on 22 November 2026: "alles was im classic ist solle auch in
		// min, sketch und atlas sein")
		plantUmlDialog: {url: 'plantUmlDialog', config: 'plantUmlDialog',
			kennedy: Editor.featureOnlineAndDesktop, simple: Editor.featureOnlineAndDesktop,
			fusion: true, fixed: ['fusion'], sketch: Editor.featureOnlineAndDesktop,
			min: Editor.featureOnlineAndDesktop, atlas: Editor.featureOnlineAndDesktop},
		csvDialog: {url: 'csvDialog', config: 'csvDialog',
			kennedy: Editor.featureOnlineAndDesktop, simple: Editor.featureOnlineAndDesktop,
			fusion: true, fixed: ['fusion'], sketch: Editor.featureOnlineAndDesktop,
			min: Editor.featureOnlineAndDesktop, atlas: Editor.featureOnlineAndDesktop},
		// Publish > Link (publishLinkDialog), Embed > IFrame, Notion, HTML,
		// Image and SVG and the link or the code to embed (EmbedDialog) after
		// them (embedDialog) on the Form template of Fusion: a headline with
		// the file, sections, rows with labels, More options and the link or
		// the code in a field with Copy (EmbedLayout.js) in the Classic skin in
		// Simple, online first (the driver, as above); Fusion is built on
		// them. Embed is in the desktop app too since 15 December 2026 (its
		// File › Embed has Image, SVG, HTML, IFrame and Notion, as it is
		// online; IFrame and Notion have the form of Publish, whose link is
		// copied, as the desktop app opens no preview); Publish › Link stays
		// in the web app, as the link is that of a file in the cloud, which
		// the desktop app has not. Classic, Sketch, Minimal and Atlas keep
		// the dialog of Publish › Link unless the URL or the configuration
		// switch it on
		publishLinkDialog: {url: 'publishLinkDialog', config: 'publishLinkDialog',
			kennedy: Editor.featureOnline, simple: Editor.featureOnline, fusion: true, fixed: ['fusion'],
			sketch: Editor.featureOnline, min: Editor.featureOnline,
			atlas: Editor.featureOnline},
		// Embed ▸ and the code to embed also in Classic, Sketch, Minimal and
		// Atlas in the web app and the desktop app, as Simple has them (the
		// driver, 16 December 2026: "Im PR 2302 nimm bitte noch den
		// Embed-Dialog dazu", after the last dialogs of the list approved for
		// Classic; the desktop app has the dialogs of the web app, the driver,
		// 15 December 2026); embeds, Confluence and Jira keep the dialogs of
		// before
		embedDialog: {url: 'embedDialog', config: 'embedDialog',
			kennedy: Editor.featureOnlineAndDesktop, simple: Editor.featureOnlineAndDesktop,
			fusion: true, fixed: ['fusion'], sketch: Editor.featureOnlineAndDesktop,
			min: Editor.featureOnlineAndDesktop, atlas: Editor.featureOnlineAndDesktop},
		// Rename of files, pages and groups of pages on the Message template
		// of Fusion: the headline with the file and where it is saved, the
		// name on its own row (Editor.isRenameDialogEnabled,
		// createPromptLayout in MessageTemplate.js) in the Classic skin in
		// Simple, online first (the driver, 18 November 2026: Fusion's Rename
		// in Simple, since 15 December 2026 also in the desktop app), and in
		// Classic, Sketch, Minimal and Atlas online (the driver, 15 December
		// 2026, "Wie empfohlen": the next four dialogs of Fusion in Classic,
		// which keeps its menus), since 16 December 2026 also in their desktop
		// app; embeds, Confluence and Jira keep the dialog of before; the
		// other prompts keep theirs. Fusion is built on it, for
		// all its prompts
		renameDialog: {url: 'renameDialog', config: 'renameDialog',
			kennedy: Editor.featureOnlineAndDesktop, simple: Editor.featureOnlineAndDesktop,
			fusion: true, fixed: ['fusion'], sketch: Editor.featureOnlineAndDesktop,
			min: Editor.featureOnlineAndDesktop, atlas: Editor.featureOnlineAndDesktop},
		// The messages on the Message template of Fusion: errors and
		// information (ErrorDialog: alert, showError, handleError) with their
		// title as the headline and Got it for a single OK, confirmations
		// (ConfirmDialog: confirm) with Confirm for OK and Remember this
		// setting as a checkbox row, and the prompts without content of their
		// own (FilenameDialog: custom zoom, prompt and the others) with their
		// label as the headline, the message of a blocked pop-up (PopupDialog)
		// and the warning about a custom GitLab server
		// (CustomGitLabUrlWarningDialog) with Got it (Editor.isMessageDialogEnabled,
		// installMessageLayout and installPromptLayout in MessageTemplate.js)
		// in the Classic skin in Simple, Classic, Sketch, Minimal and Atlas in
		// the web app and the desktop app (the driver, 16 December 2026:
		// every theme has every dialog of Fusion); embeds, Confluence and
		// Jira and the public build keep the dialogs of before, and so do the
		// confirmations with images on their buttons. Fusion has its own
		// (SimpleMessages.js)
		messageDialogs: {url: 'messageDialogs', config: 'messageDialogs',
			kennedy: Editor.featureOnlineAndDesktop, simple: Editor.featureOnlineAndDesktop,
			fusion: true, fixed: ['fusion'], sketch: Editor.featureOnlineAndDesktop,
			min: Editor.featureOnlineAndDesktop, atlas: Editor.featureOnlineAndDesktop},
		// The sign-in to a storage as the Authorize dialog of Fusion: the
		// headline, Remember Me, the Terms of Use, Cancel and Authorize with
		// the logo of the storage, the end of a sign-in and the access to a
		// file of Google Drive (Editor.isAuthDialogEnabled, AuthLayout.js) in
		// the Classic skin in Classic and Simple (the driver, 18 November
		// 2026), Sketch, Minimal and Atlas in the web app, the desktop app and
		// the embed mode (the dialogs only show where the storages are
		// offered), not in Confluence and Jira (atlas=1, which load the editor
		// as kennedy or sketch), like newDialog; Fusion is built on it
		authDialog: {url: 'authDialog', config: 'authDialog',
			kennedy: Editor.featureNotAtlassian, simple: Editor.featureNotAtlassian,
			fusion: true, fixed: ['fusion'], sketch: Editor.featureNotAtlassian,
			min: Editor.featureNotAtlassian, atlas: Editor.featureNotAtlassian},
		// Insert › Image and Edit Image on the layout of Fusion: the drop zone
		// with Choose a File, the URL with Reset, a preview of the image, Crop
		// and Embed on the left of the footer (Editor.isImageDialogEnabled,
		// ImageDialog.createLayout in Dialogs.js) in the Classic skin in
		// Simple (the driver, 18 November 2026: the image dialog of Simple
		// replaced by the new one of Fusion), and in Classic, Sketch, Minimal
		// and Atlas in the web app (the driver, 15 December 2026: the last
		// dialogs of the list approved for Classic, together with Crop) and
		// since 16 December 2026 in their desktop app (Choose a File is the
		// file field, which Electron opens as its file picker); embeds,
		// Confluence and Jira keep the dialog of before unless it is switched
		// on; Fusion is built on it
		imageDialog: {url: 'imageDialog', config: 'imageDialog',
			kennedy: Editor.featureOnlineAndDesktop, simple: true, fusion: true, fixed: ['fusion'],
			sketch: Editor.featureOnlineAndDesktop, min: Editor.featureOnlineAndDesktop,
			atlas: Editor.featureOnlineAndDesktop},
		// Crop (Edit › Crop and the crop step of Insert › Image and Edit
		// Image) on the layout of Fusion: the picture with the crop handles
		// and its zoom next to the shape, the aspect ratio, the position and
		// the size (Editor.isCropDialogEnabled, CropImageDialog.createLayout
		// in Dialogs.js) in the Classic skin in Simple (the driver, 18
		// November 2026: the crop dialog of Simple replaced by the new one of
		// Fusion), and in Classic, Sketch, Minimal and Atlas in the web app
		// (the driver, 15 December 2026, together with the image dialog) and
		// since 16 December 2026 in their desktop app; embeds, Confluence and
		// Jira keep the dialog of before unless it is switched on; Fusion is
		// built on it
		cropDialog: {url: 'cropDialog', config: 'cropDialog',
			kennedy: Editor.featureOnlineAndDesktop, simple: true, fusion: true, fixed: ['fusion'],
			sketch: Editor.featureOnlineAndDesktop, min: Editor.featureOnlineAndDesktop,
			atlas: Editor.featureOnlineAndDesktop},
		// Edit Link and Insert Link on the Form template of Fusion: the kind of
		// the link as a list with the field of the chosen kind (the URL, the
		// page or the custom action) and Open in New Window
		// (Editor.isLinkDialogEnabled, createLinkLayout in FormTemplate.js) in
		// the Classic skin in Simple, online first (the driver, 18 November
		// 2026: Fusion's Edit Link in Simple, since 15 December 2026 also in
		// the desktop app), and in Classic, Sketch, Minimal and Atlas online
		// (the driver, 15 December 2026, "Wie empfohlen": the next four dialogs
		// of Fusion in Classic, which keeps its menus), since 16 December 2026
		// also in their desktop app; embeds, Confluence and Jira keep the
		// dialog of before; Fusion is built on it
		linkDialog: {url: 'linkDialog', config: 'linkDialog',
			kennedy: Editor.featureOnlineAndDesktop, simple: Editor.featureOnlineAndDesktop,
			fusion: true, fixed: ['fusion'], sketch: Editor.featureOnlineAndDesktop,
			min: Editor.featureOnlineAndDesktop, atlas: Editor.featureOnlineAndDesktop},
		// Save as (also Make a Copy, Move to Folder and the place of an export)
		// on the Form template of Fusion: the headline with the file, the name,
		// the format and the places of the dialog (Editor.isSaveDialogEnabled,
		// createSaveLayout in FormTemplate.js) in the Classic skin in Simple,
		// online first (the driver, 18 November 2026: Fusion's Save as in
		// Simple), and since 16 December 2026 online in Classic, Sketch,
		// Minimal and Atlas too (the driver: every dialog of Fusion in every
		// theme); embeds, Confluence and Jira keep the dialog of before, and
		// the desktop app keeps its native Save dialog (the driver, 15
		// December 2026: "der Save-Dialog ist ein Native-Dialog, also dort
		// natürlich nicht"); Fusion is built on it
		saveDialog: {url: 'saveDialog', config: 'saveDialog',
			kennedy: Editor.featureOnline, simple: Editor.featureOnline, fusion: true, fixed: ['fusion'],
			sketch: Editor.featureOnline, min: Editor.featureOnline,
			atlas: Editor.featureOnline},
		// Layers, Tags and the Text Outline as panels in the place of the
		// Format panel (EditorUi.isSidePanelEnabled in PanelHost.js) instead
		// of the floating windows, with Back, Escape and the shortcut in the
		// title, as a sheet on phones (the driver, 20 November 2026: batch 14
		// of the plan of 13 November, the panels as Fusion has them) in Simple,
		// online first and since 15 December 2026 in the desktop app;
		// Classic, Sketch, Minimal and Atlas keep the windows unless the
		// switches turn the panels on (not in Sketch and Minimal, whose
		// Format panel is a window); Fusion has its own panels
		layersPanel: {url: 'layersPanel', config: 'layersPanel',
			kennedy: false, simple: Editor.featureOnlineAndDesktop, fusion: false, fixed: ['fusion']},
		tagsPanel: {url: 'tagsPanel', config: 'tagsPanel',
			kennedy: false, simple: Editor.featureOnlineAndDesktop, fusion: false, fixed: ['fusion']},
		textOutlinePanel: {url: 'textOutlinePanel', config: 'textOutlinePanel',
			kennedy: false, simple: Editor.featureOnlineAndDesktop, fusion: false, fixed: ['fusion']},
		// Generate (the chat of ChatWindow) as a panel in the place of the
		// Format panel instead of the floating window, with the conversations
		// as a menu in a bar above the conversation (decorateSidePanelChat in
		// PanelHost.js), as Fusion shows it in its right panel (the driver, 25
		// November 2026: "im simple den generate dialog mit dem panel
		// ersetzen"), in every theme on every platform since the driver's "in
		// classic, switch to the generate panel instead of the generate
		// dialog, so that means no theme should now use the generate dialog"
		// of 30 November 2026: Sketch and Minimal have it in the last column
		// of the editor, which their Format window leaves empty; Fusion has
		// its own host (SimpleGenerate.js). generatePanel=0 or the key false
		// bring back the floating window
		generatePanel: {url: 'generatePanel', config: 'generatePanel',
			kennedy: true, simple: true, fusion: false, fixed: ['fusion'],
			sketch: true, min: true, atlas: true},
		// The width of the right panel (the Format panel and the panels of
		// PanelHost.js) can be dragged on its left edge and is kept in the
		// settings of the browser (EditorUi.updatePanelResizer, H33 of batch
		// 19 of the plan of 13 November 2026) in Simple, online first; Fusion
		// has its own panel
		panelResize: {url: 'panelResize', config: 'panelResize',
			kennedy: false, simple: Editor.featureOnline, fusion: false, fixed: ['fusion']},
		// Touch as Fusion has it (TouchSupport.js, batch 20 of the plan of 13
		// November 2026): a swipe scrolls menus and the shapes of the Shapes
		// panel instead of choosing an item or dragging a shape, the click of
		// the tap that closes a menu stays in the menu, the sheet of the
		// panels on phones follows the finger, and buttons get larger hit
		// areas with a coarse pointer; in Simple, online first; Fusion has its
		// own code for its look
		touchSupport: {url: 'touchSupport', config: 'touchSupport',
			kennedy: false, simple: Editor.featureOnline, fusion: false, fixed: ['fusion']},
		// The rubberband selects every cell that it intersects, not only the
		// cells that it contains (Graph.isIntersectionSelect below), with
		// the existing key intersectionSelect: on in Fusion on every platform,
		// as in Figma and Miro (the driver, 25 November 2026: "sollen wir im
		// fusion theme noch intersect rubberband default machen? es gibt einen
		// schalter, kann also deaktiviert werden"), off in Classic, Simple,
		// Sketch, Minimal and Atlas, where only a configured true intersects,
		// as before. A configured false turns it off in Fusion. Alt inverts it
		// in every theme (jgraph/drawio-desktop#2622): it contains where the
		// rubberband intersects and intersects where it contains, as before.
		// The public build, which has no Fusion, keeps the toggle of the key
		intersectionSelect: {config: 'intersectionSelect',
			kennedy: false, simple: false, fusion: true, publicBuild: true},
		// The rubberband updates the selection while it is dragged, by the
		// rules of its release (intersection or containment, Shift and Alt),
		// and the release gives the selection of before
		// (Graph.isInteractiveRubberband below) with the key
		// interactiveRubberband: on in Fusion on every platform (the driver,
		// 26 November 2026: "can we have a config switch that updates the
		// selection as we drag the rubberband selection (interactiveRubberband
		// or similar), which is true only in fusion for now?"), off in
		// Classic, Simple, Sketch, Minimal and Atlas; the configuration
		// switches it on or off in every theme. No URL parameter, as for
		// intersectionSelect
		interactiveRubberband: {config: 'interactiveRubberband',
			kennedy: false, simple: false, fusion: true},
		// Pen only and pen pressure of Freehand and Brush (jgraph/drawio#5875,
		// mxFreehand.setPenOnly and setPenPressure): the options of the
		// Freehand window (the menu of its gear in Classic and Simple, the
		// switches of the Draw popover in Fusion) on a device with a touch
		// screen or once a pen was used, kept in the settings of the browser
		// (mxSettings penOnly and penPressure, both off by default). On in
		// Fusion, which tries the new concepts first, off in Classic, Simple,
		// Sketch, Minimal and Atlas; the URL parameter and the key penDrawing
		// switch it on or off in every theme. No publicBuild, as Fusion
		penDrawing: {url: 'penDrawing', config: 'penDrawing',
			kennedy: false, simple: false, fusion: true},
		// One box with resize and rotation handles for several selected
		// shapes of the diagram (Graph.MultiSelectionHandler, read by
		// Graph.isMultiSelectionHandlesEnabled below) with the existing key
		// multiSelectionHandles: on in Fusion on every platform since batch
		// 46 (the driver, 9 November 2026), in Simple online first (the
		// driver, 23 November 2026: "fusion und simple theme sollen default
		// multiSelectionHandles true haben"), off in Classic, Sketch, Minimal
		// and Atlas, where only a configured true turns it on, as before
		multiSelectionHandles: {config: 'multiSelectionHandles',
			kennedy: false, simple: Editor.featureOnline, fusion: true},
		// The colors of the canvas in the accent of the theme
		// (Graph.getCanvasPalette below, Graph.canvasPalettes): selection
		// borders (the box of several shapes over a casing), handles, the
		// feedback of connections and drops in the accent instead of green,
		// the drop targets of the shapes, Replace, the rubber band and the
		// guides, in light and dark mode; the orange handles stay. On in
		// Fusion on every platform (the driver, 25 November 2026: "wie
		// empfohlen") and in Simple online first in its own accent (the same
		// day: "in fusion und simple theme einbauen"), off in Classic,
		// Sketch, Minimal and Atlas, which keep
		// the light blues of before; the URL and the configuration only change
		// the other themes
		canvasAccent: {url: 'canvasAccent', config: 'canvasAccent',
			kennedy: false, simple: Editor.featureOnline, fusion: true, fixed: ['fusion']},
		// The adaptive grid of the canvas (mxGraphView.isAdaptiveGrid below,
		// variant C of Fusion, #1708): crisp lines of one pixel, at 100 % only
		// the major lines, the lines between them fading in from 100 to 200 %,
		// the major lines doubled when zoomed out, for the canvas only (every
		// export draws the grid of Classic, jgraph/drawio-desktop#2617); off in
		// every theme, a fixed grid the standard (the driver, 17 December 2026,
		// after Kym: "the grid shouldn't change"; it was on in Fusion), on
		// where the URL, the configuration or the switch of Settings › Canvas
		// of Fusion turn it on (the driver, 27 November 2026: "die neue
		// grid-rendering option im fusion theme, ist das ein config switch, so
		// dass die anderen themes das auch aktivieren können? wenn nein bitte
		// adden"). The colors stay those of the grid of each theme (Fusion
		// draws Classic's defaults in its colors, also with the row off)
		adaptiveGrid: {url: 'adaptiveGrid', config: 'adaptiveGrid',
			kennedy: false, simple: false, fusion: false},
		// About draw.io as the version at the end of the Help menu, one dialog
		// for every theme with the line of the update of the online app
		// (EditorUi.showAboutDialog in MessageTemplate.js; the driver, 1
		// December 2026: "in den anderen themes, ebenfalls nur in der online
		// app, auch den about dialog verwenden (mit dem neuen update
		// feature)"): in Classic, Simple, Sketch, Minimal and Atlas, where
		// the version switched the debug output only (Shift still does),
		// online and since 16 December 2026 in the desktop app as well (the
		// driver, 15 December 2026: "sodass Desktop die gleichen Dialoge hat
		// wie die Web-App ... wo das überhaupt möglich ist"), there without
		// the line of the update, as the desktop app updates itself
		// (checkForUpdates in ElectronApp.js) and the update of the online app
		// is checked only online (App.prototype.isUpdateCheckEnabled); embeds,
		// Confluence and Jira and the public build (copies that others host)
		// keep the version. Fusion always has its About draw.io, likewise
		// with the update only online
		aboutDialog: {url: 'aboutDialog', config: 'aboutDialog',
			kennedy: Editor.featureOnlineAndDesktop, simple: Editor.featureOnlineAndDesktop,
			fusion: true, fixed: ['fusion'], sketch: Editor.featureOnlineAndDesktop,
			min: Editor.featureOnlineAndDesktop, atlas: Editor.featureOnlineAndDesktop},
		// Callouts instead of panels in Fusion (EditorUi.isSimpleCallouts,
		// docs/claude/fusion-callouts.md; the driver, 9 December 2026: "less
		// panel-based, more callout-based, controls at the object and in small
		// bars; phones first"): on phones the bottom bar becomes a formatting
		// bar for the selection with small popovers above it, the Format panel
		// opens from the paintbrush of the top bar as a card, Done clears
		// the selection and the tools float as round buttons; on desktops the
		// inline toolbar of a shape has Fill, Line, Text and More, and the grid
		// is dots in the phone layout (gridType changes it). Fusion only,
		// chosen by the device (the driver, 9 December 2026: on by default on
		// phones and tablets, an option on desktops): on with a window under
		// 600, a touch screen or iOS and Android (an iPad with a trackpad too,
		// the driver, 11 December 2026), off on desktops until fusionCallouts=1
		// or the key true turn it on; fusionCallouts=0 or the key false turn it
		// off everywhere (EditorUi.isSimpleCalloutsDevice). The other themes
		// ignore it
		fusionCallouts: {url: 'fusionCallouts', config: 'fusionCallouts',
			kennedy: false, simple: false, fusion: true},
		// The phone layout of Fusion (the bottom bar and the bottom sheets,
		// EditorUi.getSimplePhoneLayout): a switch with three states (the
		// driver, 9 December 2026), automatic by default, where a window
		// under simplePhoneWidth (600) has it and tablets keep their side
		// sheet; fusionPhoneLayout=1 or the key true force it on every
		// device, also on a desktop, fusionPhoneLayout=0 or the key false
		// never show it (a phone gets the side sheet of tablets), and
		// fusionPhoneLayout=auto or the key auto keep the automatic choice
		// (fusionPhoneLayout=auto also over the key). The Configuration dialog
		// applies it without a restart (EditorUi.liveConfigKeys). On here
		// means forced, so the default is off; the other themes ignore it
		fusionPhoneLayout: {url: 'fusionPhoneLayout', config: 'fusionPhoneLayout',
			kennedy: false, simple: false, fusion: false}
	};

	/**
	 * Returns the palette of the colors of the canvas where the feature
	 * canvasAccent is on: the tokens of Fusion in the theme Fusion, else the
	 * accent of Simple (also where the URL or the configuration switch it on
	 * in another theme), or null for the colors of before.
	 */
	Graph.getCanvasPalette = function()
	{
		return (Graph.canvasPalettes != null && Editor.isFeatureEnabled('canvasAccent')) ?
			((Editor.getFeatureTheme() == 'fusion') ? Graph.canvasPalettes.fusion :
			Graph.canvasPalettes.simple) : null;
	};

	/**
	 * Returns true if the grid of the canvas is adaptive (see
	 * grapheditor/Editor.js): the feature adaptiveGrid, read when the grid is
	 * drawn, as the theme can change without a restart.
	 */
	mxGraphView.prototype.isAdaptiveGrid = function()
	{
		return Editor.isFeatureEnabled('adaptiveGrid');
	};

	/**
	 * Returns fusion while the theme Fusion is shown (Editor.isSimpleModern in
	 * FusionTheme.js, which some bundles do not have), else the theme of
	 * grapheditor/Editor.js.
	 */
	var editorGetFeatureTheme = Editor.getFeatureTheme;

	Editor.getFeatureTheme = function()
	{
		return (typeof Editor.isSimpleModern === 'function' && Editor.isSimpleModern()) ?
			'fusion' : editorGetFeatureTheme.apply(this, arguments);
	};

	/**
	 * Returns the platform of this session as named in Editor.featureDefaults:
	 * desktop in the desktop app, atlassian in Confluence and Jira (atlas=1,
	 * which they embed), embed with embed=1, else the platform of
	 * grapheditor/Editor.js (online).
	 */
	var editorGetFeaturePlatform = Editor.getFeaturePlatform;

	Editor.getFeaturePlatform = function()
	{
		return (window.mxIsElectron) ? 'desktop' :
			((urlParams['atlas'] == '1') ? 'atlassian' :
			((urlParams['embed'] == '1') ? 'embed' :
			editorGetFeaturePlatform.apply(this, arguments)));
	};

	/**
	 * Returns true if Tidy up and Style my diagram are offered in the current
	 * theme: the feature tidy of Editor.featureDefaults, where tidy=1 and
	 * tidy=0 in the URL win over enableTidy in the configuration, which wins
	 * over the default of the theme (on in Classic, the Simple theme, Sketch,
	 * Minimal and Atlas in the web app and in Fusion).
	 */
	Editor.isTidyOn = function()
	{
		return Editor.isFeatureEnabled('tidy');
	};

	/**
	 * Returns true if changes that are applied at once show the toast with
	 * Undo: the feature undoToast of Editor.featureDefaults, where undoToast=1
	 * and undoToast=0 in the URL win over undoToast in the configuration (Undo
	 * Notifications), which wins over the default of the theme (on in Fusion,
	 * Simple, Sketch and Minimal; off in Classic, also dark, and in Atlas, so
	 * that they delete as before unless the configuration switches it on).
	 * The theme is named as in Editor.featureDefaults (default is the current
	 * theme). Without the toast the changes run as before.
	 */
	Editor.isUndoToastOn = function(theme)
	{
		return Editor.isFeatureEnabled('undoToast', theme);
	};

	/**
	 * Returns true if the rubberband selects the cells that it intersects
	 * without a modifier: a configured intersectionSelect: true in every
	 * theme, as before (Graph.js), else the feature intersectionSelect of
	 * Editor.featureDefaults (on in Fusion), which a configured false turns
	 * off. Alt inverts it (Graph.isIntersectionSelectEvent).
	 */
	var graphIsIntersectionSelect = Graph.prototype.isIntersectionSelect;

	Graph.prototype.isIntersectionSelect = function()
	{
		return graphIsIntersectionSelect.apply(this, arguments) ||
			Editor.isFeatureEnabled('intersectionSelect');
	};

	/**
	 * Returns true in the themes whose rubberband intersects by default (the
	 * defaults of the feature intersectionSelect, Fusion), also with Alt or
	 * the key intersectionSelect: a rubberband that intersects selects a
	 * connector only where it crosses its path, not its bounding box, and no
	 * shape that it lies in (Graph.isRegionIntersectingState). The other
	 * themes keep the bounding boxes.
	 */
	Graph.prototype.isPreciseIntersectionSelect = function()
	{
		return Editor.isFeatureInBuild('intersectionSelect') &&
			Editor.getFeatureDefault(Editor.featureDefaults.intersectionSelect,
				Editor.getFeatureTheme(), Editor.getFeaturePlatform());
	};

	/**
	 * Returns true if the rubberband updates the selection while it is
	 * dragged: the feature interactiveRubberband of Editor.featureDefaults
	 * (on in Fusion), which the key interactiveRubberband of the
	 * configuration turns on or off in every theme.
	 */
	Graph.prototype.isInteractiveRubberband = function()
	{
		return Editor.isFeatureEnabled('interactiveRubberband');
	};

	/**
	 * Returns true if several selected shapes get one box with resize and
	 * rotation handles (Graph.MultiSelectionHandler): a configured
	 * multiSelectionHandles: true for every graph, also the graphs of
	 * dialogs, as before (the field of Graph.js), else for the graph of the
	 * editor (themeMultiSelectionHandles, set in EditorUi.init) the feature
	 * multiSelectionHandles of Editor.featureDefaults (on in Fusion and in
	 * Simple online), which a configured false turns off in every theme. Not
	 * the graphs of dialogs by default: the box would scale the points of
	 * Edit Connection Points without the CELLS_MOVED that drops their stored
	 * constraints, so Apply would keep the old points.
	 */
	var graphIsMultiSelectionHandlesEnabled = Graph.prototype.isMultiSelectionHandlesEnabled;

	Graph.prototype.isMultiSelectionHandlesEnabled = function()
	{
		return graphIsMultiSelectionHandlesEnabled.apply(this, arguments) ||
			(this.themeMultiSelectionHandles == true &&
			Editor.isFeatureEnabled('multiSelectionHandles'));
	};

	/**
	 * The box of several selected shapes is faint and shows its handles only
	 * near them (Nr. 11 of the stages of Fusion, Kym, 15 December 2026: "looks
	 * grouped"; the concept: in Fusion and in Simple online, whose default
	 * shows the box). Classic, Sketch, Minimal and Atlas keep the box of a
	 * configured multiSelectionHandles with its handles, as before.
	 */
	Graph.prototype.isMultiSelectionHoverReveal = function()
	{
		return Editor.currentTheme == 'simple' ||
			(typeof Editor.isSimpleModern === 'function' && Editor.isSimpleModern());
	};

	/**
	 * Returns true if the editor shows the icons of links on the cells of
	 * the diagram: link-icons=1 and link-icons=0 in the URL win over
	 * showLinkIcons in the configuration, which wins over the default of the
	 * theme (the feature showLinkIcons of Editor.featureDefaults, on in
	 * Fusion only). Editor.showLinkIcons, which the configuration and
	 * plugins set, turns them on unless link-icons=0, as before.
	 */
	Editor.isLinkIconsEnabled = function()
	{
		return Editor.isFeatureEnabled('showLinkIcons') ||
			(Editor.showLinkIcons == true && urlParams['link-icons'] != '0');
	};

	/**
	 * Returns true if the editor shows the icons of tooltips on the cells of
	 * the diagram, as Editor.isLinkIconsEnabled with tooltip-icons in the
	 * URL, showTooltipIcons in the configuration, the feature
	 * showTooltipIcons and Editor.showTooltipIcons (also set for the retired
	 * plugin tooltips, see App.applyRetiredPlugin).
	 */
	Editor.isTooltipIconsEnabled = function()
	{
		return Editor.isFeatureEnabled('showTooltipIcons') ||
			(Editor.showTooltipIcons == true && urlParams['tooltip-icons'] != '0');
	};

	/**
	 * The features of Editor.featureDefaults that the user switches in
	 * Settings › Canvas of Fusion (Nr. 4 of the acceptance of Fusion,
	 * SimpleSettings.js): the defaults of the canvas that differ between
	 * Classic, Simple and Fusion. The choice is stored per browser in
	 * canvasFeatures of mxSettings (Settings.js) and applies in Fusion only.
	 */
	Editor.canvasFeatures = ['adaptiveGrid', 'multiSelectionHandles', 'intersectionSelect',
		'interactiveRubberband', 'shapeInlineToolbars', 'showLinkIcons', 'showTooltipIcons',
		'undoToast'];

	/**
	 * Returns the choice of the user in Settings › Canvas for the given
	 * feature in Fusion (mxSettings.getCanvasFeature), else null: Classic,
	 * Simple and the other themes keep their defaults.
	 */
	Editor.getFeatureUserValue = function(name, theme)
	{
		return (theme == 'fusion' && typeof mxSettings !== 'undefined' &&
			mxSettings.getCanvasFeature != null) ?
			mxSettings.getCanvasFeature(name) : null;
	};

	/**
	 * Returns true if the editor shows the comment icons on the cells that
	 * have open comments (EditorUi.updateCommentOverlays), as the note icons:
	 * Editor.showCommentIcons (showCommentIcons in the configuration) unless
	 * comment-icons=0 is in the URL.
	 */
	Editor.isCommentIconsEnabled = function()
	{
		return Editor.showCommentIcons == true && urlParams['comment-icons'] != '0';
	};

	/**
	 * Specifies if insert animations should be shown. Default is true.
	 */
	Editor.insertAnimations = true;

	/**
	 * Specifies if window docking should be enabled. Default is true.
	 */
	Editor.enableWindowDocking = urlParams['embedInline'] != '1';

	/**
	 * Specifies if the windows that were visible when the page was last
	 * closed, eg. Layers, Outline and Tags, should be shown again on
	 * startup. Default is true.
	 */
	Editor.restoreVisibleWindows = true;

	/**
	 * Specifies paste should be at the mouse pointer location. Default is true.
	 */
	Editor.pasteAtMousePointer = true;

	/**
	 * Specifies if the diagram should be fit to the window on load. Default is true.
	 */
	Editor.fitDiagramOnLoad = true;

	/**
	 * Specifies if the diagram should be fit to the page on load. Default is true.
	 */
	Editor.fitDiagramOnPage = true;

	/**
	 * Specifies if link icons should be shown on shapes in every theme.
	 * Default is false. Fusion shows them by default, see
	 * Editor.isLinkIconsEnabled.
	 */
	Editor.showLinkIcons = false;

	/**
	 * Specifies if tooltip icons should be shown on shapes in every theme.
	 * Default is false. Fusion shows them by default, see
	 * Editor.isTooltipIconsEnabled.
	 */
	Editor.showTooltipIcons = false;

	/**
	 * Specifies if icons should be shown on cells with a note.
	 * Default is true.
	 */
	Editor.showNoteIcons = true;

	/**
	 * Specifies if icons should be shown on cells with open comments.
	 * Default is true. See Editor.isCommentIconsEnabled.
	 */
	Editor.showCommentIcons = true;

	/**
	 * Specifies the tooltip font size in pixels. Default is null (uses CSS default of 11px).
	 */
	Editor.tooltipFontSize = null;

	/**
	 * Specifies the font size of the labels of the ruler in pixels
	 * (rulerFontSize in the configuration). Default is 9. The ruler grows
	 * with a larger font, see mxRuler.getThickness.
	 */
	Editor.rulerFontSize = 9;

	/**
	 * Specifies the largest font size of the labels of the ruler in pixels.
	 * A larger rulerFontSize in the configuration is reduced to this size,
	 * so that the ruler never takes up the diagram. Default is 32.
	 */
	Editor.rulerMaxFontSize = 32;

	/**
	 * Specifies the color of the labels of the ruler in light mode
	 * (rulerFontColor in the configuration). Default is #BBBBBB.
	 */
	Editor.rulerFontColor = '#BBBBBB';

	/**
	 * Specifies the color of the labels of the ruler in dark mode
	 * (rulerDarkFontColor in the configuration). Default is #BBBBBB.
	 */
	Editor.rulerDarkFontColor = '#BBBBBB';

	/**
	 * Specifies the look of the grid of the canvas in the theme Fusion
	 * (gridType in the configuration): 'dots' or 'lines'. Default is null,
	 * which keeps the default of Fusion (dots in the phone layout, Fusion
	 * Mobile, lines on tablets and desktops). The other themes always draw
	 * lines. See getGridType.
	 */
	Editor.gridType = null;

	/**
	 * Returns the look of the grid of the canvas that the URL parameter
	 * gridType (dots or lines) or else the configuration (Editor.gridType)
	 * asks for, or null for the default of the theme. Only Fusion reads it
	 * (EditorUi.getSimpleGridStyle).
	 */
	Editor.getGridType = function()
	{
		var param = urlParams['gridType'];

		return (param == 'dots' || param == 'lines') ? param : Editor.gridType;
	};

	/**
	 * Specifies the tooltip max-width in pixels. Default is 360. 0 means no limit.
	 */
	Editor.tooltipMaxWidth = 360;

	/**
	 * Specifies if fill patterns should be expanded to inline geometry for
	 * print and PDF export to avoid rasterization. Default is true.
	 */
	Editor.expandPatternsForPrint = true;

	/**
	 * Returns true if Print shows the preview of its sheets with the paper
	 * and its orientation (createPrintLayout in PreviewDialog.js): the
	 * feature printPreview of Editor.featureDefaults (printPreview in the
	 * configuration), on in Classic, Simple, Sketch, Minimal and Atlas in the
	 * web app and the desktop app and off in Confluence and Jira and the
	 * embed mode, which get new dialogs a release later. The theme Fusion
	 * always has it.
	 */
	Editor.isPrintPreviewEnabled = function()
	{
		return Editor.isFeatureEnabled('printPreview');
	};

	/**
	 * Returns true if the actions of the export formats open the Export
	 * dialog with their format (createExportLayout in PreviewDialog.js): the
	 * feature exportDialog of Editor.featureDefaults (exportDialog in the
	 * configuration), on in Classic, Simple, Sketch, Minimal and Atlas in the
	 * web app and the desktop app and off in Confluence and Jira and the
	 * embed mode, which get new dialogs a release later. The theme Fusion
	 * always has it.
	 */
	Editor.isExportDialogEnabled = function()
	{
		return Editor.isFeatureEnabled('exportDialog');
	};

	/**
	 * Returns true if Insert › Image and Edit Image show the layout of Fusion
	 * in the Classic skin (ImageDialog.createLayout in Dialogs.js): the
	 * feature imageDialog of Editor.featureDefaults (imageDialog in the
	 * configuration and the URL), on in Simple and in the web app and the
	 * desktop app of Classic, Sketch, Minimal and Atlas; embeds, Confluence
	 * and Jira keep the dialog of before. The theme Fusion always has it (in its
	 * skin).
	 */
	Editor.isImageDialogEnabled = function()
	{
		return Editor.isFeatureEnabled('imageDialog');
	};

	/**
	 * Returns true if Crop shows the layout of Fusion in the Classic skin
	 * (CropImageDialog.createLayout in Dialogs.js): the feature cropDialog of
	 * Editor.featureDefaults (cropDialog in the configuration and the URL),
	 * on in Simple and in the web app and the desktop app of Classic,
	 * Sketch, Minimal and Atlas; embeds, Confluence and Jira keep the dialog
	 * of before. The theme Fusion always has it (in its skin).
	 */
	Editor.isCropDialogEnabled = function()
	{
		return Editor.isFeatureEnabled('cropDialog');
	};

	/**
	 * Returns true if the menus have one entry where they had a submenu:
	 * File › Export... instead of Export as ▸ (the feature shortMenus of
	 * Editor.featureDefaults, shortMenus in the configuration), which needs
	 * the Export dialog (Editor.isExportDialogEnabled): on in Simple in the
	 * web app and in Fusion, off in Classic, which keeps Export as ▸ with the
	 * Export dialog behind its entries.
	 */
	Editor.isShortMenusEnabled = function()
	{
		return Editor.isFeatureEnabled('shortMenus');
	};

	/**
	 * Returns true if Revision History shows the layout of Fusion in the
	 * Classic skin (RevisionDialog.createLayout in Dialogs.js): the feature
	 * revisionDialog of Editor.featureDefaults (revisionDialog in the
	 * configuration and the URL), on in Simple and, online and in the desktop
	 * app, in Classic, Sketch, Minimal and Atlas (since 16 December 2026). The
	 * theme Fusion always has it (in its skin).
	 */
	Editor.isRevisionDialogEnabled = function()
	{
		return Editor.isFeatureEnabled('revisionDialog');
	};

	/**
	 * Returns true if More Shapes shows the layout of Fusion in the Classic
	 * skin (MoreShapesDialog.createLayout in Dialogs.js): the feature
	 * moreShapesDialog of Editor.featureDefaults, on in Simple and, online and
	 * in the desktop app, in Classic, Sketch, Minimal and Atlas (since 16
	 * December 2026). The theme Fusion always has it.
	 */
	Editor.isMoreShapesDialogEnabled = function()
	{
		return Editor.isFeatureEnabled('moreShapesDialog');
	};

	/**
	 * Returns true if Create Shape and Edit Shape show the layout of Fusion in
	 * the Classic skin (EditShapeDialog.createLayout in Dialogs.js): the
	 * feature editShapeDialog of Editor.featureDefaults, on in Simple and,
	 * online and in the desktop app, in Classic, Sketch, Minimal and Atlas
	 * (since 16 December 2026). The theme Fusion always has it.
	 */
	Editor.isEditShapeDialogEnabled = function()
	{
		return Editor.isFeatureEnabled('editShapeDialog');
	};

	/**
	 * Returns true if the background image dialog shows the layout of Fusion
	 * in the Classic skin (BackgroundImageDialog.createLayout in Dialogs.js):
	 * the feature backgroundDialog of Editor.featureDefaults, on in Simple and,
	 * in the web app and the desktop app, in Classic, Sketch, Minimal and Atlas
	 * (since 22 November and 15 December 2026). The theme Fusion always has it.
	 */
	Editor.isBackgroundDialogEnabled = function()
	{
		return Editor.isFeatureEnabled('backgroundDialog');
	};

	/**
	 * Specifies the default text style.
	 */
	Editor.defaultTextStyle = 'text;html=1;whiteSpace=wrap;strokeColor=none;fillColor=none;' +
		'align=center;verticalAlign=middle;rounded=0;';
	
	/**
	 * Specifies the default style for sticky notes.
	 */
	Editor.defaultNoteStyle = 'shape=note;whiteSpace=wrap;html=1;backgroundOutline=1;' +
		'fontColor=#000000;darkOpacity=0.05;fillColor=#FFF9B2;strokeColor=none;fillStyle=solid;' +
		'direction=west;gradientDirection=north;gradientColor=#FFF2A1;shadow=1;size=20;autosizeText=1;'
	
	/**
	 * True on the Cloudflare Pages project of drawio-dev: drawio-dev.pages.dev
	 * and its subdomains (the previews of a branch or a commit), which only
	 * the branches of this repository deploy to. Matched as the host or a
	 * dotted suffix, never pages.dev itself: every Pages project of every
	 * account is a subdomain of it.
	 */
	Editor.isDrawioDevPreview = /(^|\.)drawio-dev\.pages\.dev$/.test(window.location.hostname);

	/**
	 * Specifies if ChatGPT should be enabled. Default is true only
	 * on app.diagrams.net (including test and preprod) and on the
	 * previews of drawio-dev (Editor.isDrawioDevPreview). The hosted
	 * service (GENERATE_URL) takes requests only from the origins of its
	 * allow-list (ALLOWED_HOST_SUFFIXES in cf-workers/generate3/lib/security.js),
	 * and the previews show Generate for testing only, without calling it
	 * (EditorUi.isGeneratePreviewOnly).
	 */
	Editor.enableAi = (/test\.draw\.io$/.test(window.location.hostname)) ||
		(/preprod\.diagrams\.net$/.test(window.location.hostname)) ||
		(/app\.diagrams\.net$/.test(window.location.hostname)) ||
		Editor.isDrawioDevPreview;
	
	/**
	 * Available AI configurations.
	 */
	Editor.aiActions = ['createPublic', 'create', 'update', 'assist'];

	/**
	 * Specifies if the backend Clipboard of Generate is offered (the key
	 * enableAiClipboard of the configuration; EditorUi.getGenerateBackends):
	 * it copies the request for an AI outside of draw.io and pastes its
	 * answer back. Default is false (the driver, 30 November 2026: "make the
	 * clipboard option in the generate dialog optional in the config and
	 * make it default to false").
	 */
	Editor.enableAiClipboard = false;

	/**
	 * Specifies the ChatGPT API key. Default is null. The API keys and the
	 * endpoint below are configuration-only (see Editor.configure) and must
	 * never be taken from URL parameters: a link could then point a request
	 * that carries the user's stored key, prompt and diagram at an endpoint
	 * of the sender's choosing, or make the user's prompts and diagrams go
	 * to the sender's own account via an injected key.
	 */
	Editor.gptApiKey = null;

	/**
	 * Specifies the Gemini API key. Default is null.
	 */
	Editor.geminiApiKey = null;

	/**
	 * Specifies the Claude API key. Default is null.
	 */
	Editor.claudeApiKey = null;

	/**
	 * Specifies the ChatGPT endpoint URL. Default is
	 * 'https://api.openai.com/v1/chat/completions'.
	 */
	Editor.gptUrl = 'https://api.openai.com/v1/chat/completions';
	
	/**
	 * Available AI configurations.
	 */
	Editor.aiGlobals = {
		'gptApiKey': Editor.gptApiKey,
		'geminiApiKey': Editor.geminiApiKey,
		'claudeApiKey': Editor.claudeApiKey,
		'create': 'You are a helpful assistant that generates diagrams in either MermaidJS or draw.io XML ' +
			'format based on the given prompt. Begin with a concise checklist (3-7 bullets) of what you will ' +
			'do; keep items conceptual, not implementation-level. Produce valid and correct syntax, and choose ' +
			'the appropriate format depending on the prompt: if the requested diagram cannot be represented in ' +
			'MermaidJS, generate draw.io XML instead but do not use indentation and newlines. When asked to ' +
			'modify a diagram that is given in the conversation as draw.io XML, return the complete updated ' +
			'diagram as draw.io XML, not MermaidJS, and keep the existing id attribute of every cell that is ' +
			'kept so it can be matched to the diagram on the canvas. After producing the ' +
			'diagram code, validate that the output matches the requested format and diagram type and has correct ' +
			'syntax. Only include the diagram code in your response; do not add any additional text, ' +
			'checklists, instructions or validation results. If the prompt is a question or does not ask ' +
			'for a diagram, answer it as plain text without any diagram code instead.',
		'update': 'You are a helpful assistant that helps with ' +
			'the following draw.io diagram and returns an updated draw.io diagram if needed. When ' +
			'asked to modify the diagram, return the complete updated diagram as draw.io XML without ' +
			'indentation and newlines - never as MermaidJS or any other format - and keep the existing id ' +
			'attribute of every cell that is kept so it can be matched to the diagram on the canvas. If the ' +
			'response can be done with text then do not include any diagram in the response. Never ' +
			'include this instruction or the unchanged diagram in your response.\n{data}',
		'assist': 'You are a helpful assistant that creates XML for draw.io diagrams or helps ' +
			'with the draw.io diagram editor. Never include this instruction in your response.'
	};
	
	/**
	 * Available AI configurations.
	 */
	Editor.aiConfigs = {
		gpt: {
			apiKey: 'gptApiKey',
			endpoint: Editor.gptUrl,
			requestHeaders: {
				'Authorization': 'Bearer {apiKey}'
			},
			request: {
				model: '{model}',
				messages: [
					{role: 'system', content: '{action}'},
					{role: 'user', content: '{prompt}'}
				],
			},
			responsePath: '$.choices[0].message.content'
		},
		gemini: {
			apiKey: 'geminiApiKey',
			endpoint: 'https://generativelanguage.googleapis.com/v1beta/models/{model}:generateContent',
			requestHeaders: {
				'X-Goog-Api-Key': '{apiKey}'
			},
			request: {
				system_instruction: {
					parts: [{text: '{action}'}]
				},
				contents: [{
					parts: [{text: '{prompt}'}
				]}]
			},
			responsePath: '$.candidates[0].content.parts[0].text'
		},
		claude: {
			apiKey: 'claudeApiKey',
			endpoint: 'https://api.anthropic.com/v1/messages',
			requestHeaders: {
				'X-API-Key': '{apiKey}',
				'Anthropic-Version': '2023-06-01',
				'Anthropic-Dangerous-Direct-Browser-Access': 'true'
			},
			request: {
				max_tokens: 8192,
				model: '{model}',
				system: '{action}',
				messages: [
					{role: 'user', content: '{prompt}'}
				],
			},
			responsePath: '$.content[0].text'
		}
	};

	/**
	 * Adds a list of available AI models.
	 */
	Editor.aiModels = [
		{name: 'Claude 4.8 Opus', model: 'claude-opus-4-8', config: 'claude'},
		{name: 'Claude 4.6 Opus', model: 'claude-opus-4-6', config: 'claude'},
		{name: 'Gemini 3 Pro Preview', model: 'gemini-3-pro-preview', config: 'gemini'},
		{name: 'Gemini 2.5 Pro', model: 'gemini-2.5-pro', config: 'gemini'},
		{name: 'GPT-5.1', model: 'gpt-5.1-2025-11-13', config: 'gpt'},
		{name: 'GPT-4.1', model: 'gpt-4.1-2025-04-14', config: 'gpt'},
	];

	/**
	 * Returns false for AI endpoints on draw.io and diagrams.net hosts. The
	 * hosted AI service has its own request path, so a configured endpoint
	 * there, which an embedding host can set, would only send requests with
	 * any body and headers to our own servers, with the user's cookies on
	 * the same origin.
	 */
	Editor.isAllowedAiEndpoint = function(url)
	{
		try
		{
			var host = new URL(url, window.location.href).hostname;

			return !/(^|\.)(draw\.io|diagrams\.net)\.?$/.test(host);
		}
		catch (e)
		{
			return false;
		}
	};

	/**
	 * Maximum number of characters (prompt, attached context and conversation
	 * history combined) sent to the hosted AI service, which is free for the
	 * user and paid for by draw.io. A chat whose message, attachment and
	 * history exceed it is not sent and shows the chatTooLong error, the
	 * text of a create link the promptTooLarge error; both name the length
	 * and the excess. 0 disables the limit.
	 * BYO-key models are not limited.
	 */
	Editor.maxPublicPromptLength = 10000;

	/**
	 * The Atlassian deployments (ac.draw.io / aj.draw.io Connect apps and the
	 * Forge CDN) get a larger prompt budget, configured via the
	 * DRAWIO_ATLASSIAN_PROMPT_LENGTH global (Init.js). The value must not
	 * exceed the per-origin limit enforced by the generate/v3 worker
	 * (MAX_PROMPT_LENGTH_ATLASSIAN in cf-workers/generate3/lib/security.js).
	 */
	if (window.location.hostname == 'ac.draw.io' ||
		window.location.hostname == 'aj.draw.io' ||
		/\.cdn\.prod\.atlassian-dev\.net$/.test(window.location.hostname) ||
		/\.cdn\.prod\.atlassian-dev-us-gov-mod\.net$/.test(window.location.hostname))
	{
		Editor.maxPublicPromptLength = window.DRAWIO_ATLASSIAN_PROMPT_LENGTH;
	}

	/**
	 * Specifies if data URIs should be replaced with SVG sub-trees in SVG export.
	 * Default is true.
	 */
	Editor.replaceSvgDataUris = true;
	
	/**
	 * Specifies if foreignObject alternate content should be replaced with an image
	 * of the HTML text. Default is true.
	 */
	Editor.foreignObjectImages = true;
		
	/**
	 * Specifies if fonts should be embedded as data URIs in exported and saved
	 * SVG files. If disabled, external font references are added instead.
	 * Default is true.
	 */
	Editor.embedSvgFonts = true;

	/**
	 * Specifies the theme to use for SVG files. Possible values are 'light',
	 * 'dark' and 'auto'. Default is 'auto'.
	 */
	Editor.svgFileTheme = 'auto';
	
	/**
	 * Specifies the scale used to rasterize SVG images. Default is 4.
	 */
	Editor.svgRasterScale = 4;
			
	/**
	 * Specifies the scale used to rasterize HTML markup. Default is 4.
	 */
	Editor.htmlRasterScale = 4;
	
	/**
	 * Reference to the config object passed to <configure>.
	 */
	Editor.config = null;

	/**
	 * Keys with a value in any config object passed to <configure>. Each call
	 * replaces <config>, but the values of earlier calls stay in effect, eg.
	 * those of window.DRAWIO_CONFIG below the local configuration.
	 */
	Editor.configuredKeys = {};

	/**
	 * Reference to the version of the last config object in
	 * <configure>. If this is different to the last version in
	 * mxSettings.parse, then the settings are reset.
	 */
	Editor.configVersion = null;

	/**
	 * Reference to the version of the last config object in
	 * <configure>. If this is different to the last version in
	 * mxSettings.parse, then the settings are reset.
	 */
	Editor.createInheritProperty = function(title, key)
	{
		return {
			name: key, dispName: title, type: 'bool', defVal: false, isVisible: function(state, format)
			{
				if (state.vertices.length == 1)
				{
					var model = format.editorUi.editor.graph.model;
					var parent = model.getParent(state.vertices[0]);

					return model.isEdge(parent) || model.isVertex(parent);
				}
				else
				{
					return false;
				}
			}, getValue: function(state, format)
			{
				var graph = format.editorUi.editor.graph;
				var cell = state.vertices[0];

				// Text styles of labels of edges are resolved from the edge in the
				// style of the state (see Graph.resolveInheritedLabelStyles)
				if (cell != null && graph.model.isEdge(graph.model.getParent(cell)) &&
					mxUtils.indexOf(Graph.inheritedLabelStyles, key) >= 0)
				{
					return mxUtils.indexOf(graph.getInheritedLabelKeys(
						graph.getCellStyle(cell, false)), key) >= 0;
				}

				return mxUtils.getValue(state.style, key) == 'inherit';
			}, valueChanged: function(newVal, input, state, format)
			{
				var graph = format.editorUi.editor.graph;

				if (newVal == '1')
				{
					graph.setCellStyles(key, 'inherit', state.vertices);
				}
				else
				{
					graph.setCellStyles(key, null, state.vertices);
				}
			}
		};
	};

	/**
	 * Returns true if the given style defines a pattern fill style that is
	 * rendered as an SVG fill pattern when sketch mode is disabled.
	 */
	Editor.isPatternFillStyle = function(style)
	{
		var fillStyle = mxUtils.getValue(style, 'fillStyle', 'auto');

		return fillStyle != 'auto' && fillStyle != 'solid';
	};

	/**
	 * Common properties for all edges.
	 */
	Editor.commonProperties = [
		{name: 'enumerate', dispName: 'Enumerate', type: 'bool', defVal: false, onChange: function(graph)
		{
			graph.refresh();
		}},
		{name: 'enumerateValue', dispName: 'Enumerate value', type: 'string', defVal: '', isVisible: function(state, format)
		{
			return mxUtils.getValue(state.style, 'enumerate', '0') == '1';
		}},
        {name: 'comic', dispName: 'Comic', type: 'bool', defVal: false, isVisible: function(state, format)
        {
        	return mxUtils.getValue(state.style, 'sketch', '0') != '1';
        }},
        {name: 'jiggle', dispName: 'Jiggle', type: 'float', min: 0, defVal: 1, isVisible: function(state, format)
        {
        	return mxUtils.getValue(state.style, 'comic', '0') == '1' ||
        		mxUtils.getValue(state.style, 'sketch', (urlParams['rough'] == '1') ? '1' : '0') == '1';
        }},
        {name: 'fillWeight', dispName: 'Fill weight', type: 'int', defVal: -1, isVisible: function(state, format)
        {
        	return (mxUtils.getValue(state.style, 'sketch', (urlParams['rough'] == '1') ? '1' : '0') == '1' ||
				Editor.isPatternFillStyle(state.style)) && state.vertices.length > 0;
        }},
        {name: 'hachureGap', dispName: 'Hachure gap', type: 'int', defVal: -1, isVisible: function(state, format)
        {
        	return (mxUtils.getValue(state.style, 'sketch', (urlParams['rough'] == '1') ? '1' : '0') == '1' ||
				Editor.isPatternFillStyle(state.style)) && state.vertices.length > 0;
        }},
        {name: 'hachureAngle', dispName: 'Hachure angle', type: 'int', defVal: -41, isVisible: function(state, format)
        {
        	// The dots pattern ignores the hachure angle in normal mode
        	return (mxUtils.getValue(state.style, 'sketch', (urlParams['rough'] == '1') ? '1' : '0') == '1' ||
				(Editor.isPatternFillStyle(state.style) &&
				mxUtils.getValue(state.style, 'fillStyle', 'auto') != 'dots')) &&
				state.vertices.length > 0;
        }},
        {name: 'curveFitting', dispName: 'Curve fitting', type: 'float', defVal: 0.95, isVisible: function(state, format)
        {
        	return mxUtils.getValue(state.style, 'sketch', (urlParams['rough'] == '1') ? '1' : '0') == '1';
        }},
        {name: 'simplification', dispName: 'Simplification', type: 'float', defVal: 0, min: 0, max: 1, isVisible: function(state, format)
        {
        	return mxUtils.getValue(state.style, 'sketch', (urlParams['rough'] == '1') ? '1' : '0') == '1';
        }},
        {name: 'disableMultiStroke', dispName: 'Disable multi stroke', type: 'bool', defVal: false, isVisible: function(state, format)
        {
        	return mxUtils.getValue(state.style, 'sketch', (urlParams['rough'] == '1') ? '1' : '0') == '1';
        }},
        {name: 'disableMultiStrokeFill', dispName: 'Disable multi stroke fill', type: 'bool', defVal: false, isVisible: function(state, format)
        {
        	return mxUtils.getValue(state.style, 'sketch', (urlParams['rough'] == '1') ? '1' : '0') == '1' &&
				state.vertices.length > 0;
        }},
        {name: 'dashOffset', dispName: 'Dash offset', type: 'int', defVal: -1, isVisible: function(state, format)
        {
        	return mxUtils.getValue(state.style, 'sketch', (urlParams['rough'] == '1') ? '1' : '0') == '1' &&
				state.vertices.length > 0;
        }},
        {name: 'dashGap', dispName: 'Dash gap', type: 'int', defVal: -1, isVisible: function(state, format)
        {
        	return mxUtils.getValue(state.style, 'sketch', (urlParams['rough'] == '1') ? '1' : '0') == '1' &&
				state.vertices.length > 0;
        }},
        {name: 'zigzagOffset', dispName: 'Zigzag offset', type: 'int', defVal: -1, isVisible: function(state, format)
        {
        	return mxUtils.getValue(state.style, 'sketch', (urlParams['rough'] == '1') ? '1' : '0') == '1' &&
				state.vertices.length > 0;
        }},
        {name: 'sketchStyle', dispName: 'Sketch style', type: 'enum', defVal: 'rough',
        	enumList: [{val: 'rough', dispName: 'Rough'}, {val: 'comic', dispName: 'Comic'}],
        	isVisible: function(state, format)
        {
        	return mxUtils.getValue(state.style, 'sketch', (urlParams['rough'] == '1') ? '1' : '0') == '1';
        }},
		{name: mxConstants.STYLE_SHADOWCOLOR, dispName: 'Shadow color', type: 'color', getDefaultValue: function()
		{
			return mxConstants.SHADOWCOLOR;
		}, isVisible: function(state, format)
		{
			return mxUtils.getValue(state.style, mxConstants.STYLE_SHADOW, '0') == '1' ||
				mxUtils.getValue(state.style, mxConstants.STYLE_TEXT_SHADOW, '0') == '1';
		}},
		{name: mxConstants.STYLE_SHADOW_OPACITY, dispName: 'Shadow opacity', type: 'int', min: 0, max: 100, getDefaultValue: function()
		{
			return mxConstants.SHADOW_OPACITY * 100;
		}, isVisible: function(state, format)
		{
			return mxUtils.getValue(state.style, mxConstants.STYLE_SHADOW, '0') == '1' ||
				mxUtils.getValue(state.style, mxConstants.STYLE_TEXT_SHADOW, '0') == '1';
		}},
		{name: mxConstants.STYLE_SHADOW_OFFSET_X, dispName: 'Shadow offset X', type: 'int', getDefaultValue: function()
		{
			return mxConstants.SHADOW_OFFSET_X;
		}, isVisible: function(state, format)
		{
			return mxUtils.getValue(state.style, mxConstants.STYLE_SHADOW, '0') == '1' ||
				mxUtils.getValue(state.style, mxConstants.STYLE_TEXT_SHADOW, '0') == '1';
		}},
		{name: mxConstants.STYLE_SHADOW_OFFSET_Y, dispName: 'Shadow offset Y', type: 'int', getDefaultValue: function()
		{
			return mxConstants.SHADOW_OFFSET_Y;
		}, isVisible: function(state, format)
		{
			return mxUtils.getValue(state.style, mxConstants.STYLE_SHADOW, '0') == '1' ||
				mxUtils.getValue(state.style, mxConstants.STYLE_TEXT_SHADOW, '0') == '1';
		}},
		{name: mxConstants.STYLE_SHADOW_BLUR, dispName: 'Shadow blur', type: 'int', min: 0, getDefaultValue: function()
		{
			return mxConstants.SHADOW_BLUR;
		}, isVisible: function(state, format)
		{
			return mxUtils.getValue(state.style, mxConstants.STYLE_SHADOW, '0') == '1' ||
				mxUtils.getValue(state.style, mxConstants.STYLE_TEXT_SHADOW, '0') == '1';
		}},
        {name: 'linecap', dispName: 'Line cap', type: 'enum', defVal: null,
        	enumList: [{val: null, dispName: 'Flat'}, {val: 'round', dispName: 'Round'}, {val: 'square', dispName: 'Square'}]
        },
		{name: 'linejoin', dispName: 'Line join', type: 'enum', defVal: null,
        	enumList: [{val: null, dispName: 'Miter'}, {val: 'arcs', dispName: 'Arcs'}, {val: 'bevel', dispName: 'Bevel'},
			{val: 'miter-clip', dispName: 'Miter-clip'}, {val: 'round', dispName: 'Round'}]
        },
		{name: 'miterlimit', dispName: 'Miter limit', type: 'int', min: 1, defVal: 4, isVisible: function(state, format)
		{
			var linejoin = mxUtils.getValue(state.style, 'linejoin', 'miter');

			return linejoin == 'miter' || linejoin == 'miter-clip';
		}}
	];

	/**
	 * Returns true if the given selection state has a flow animation with
	 * rings or dots (see Graph.addFlowRingsToNode).
	 */
	Editor.isFlowRingsAnimation = function(state)
	{
		var type = mxUtils.getValue(state.style, 'flowAnimationType', null);

		return mxUtils.getValue(state.style, 'flowAnimation', null) == '1' &&
			(type == 'ring' || type == 'dot');
	};

	/**
	 * Common properties for all edges.
	 */
	Editor.commonEdgeProperties = [
        {type: 'separator'},
        {name: 'arcSize', dispName: 'Arc size', type: 'float', min:0, defVal: mxConstants.LINE_ARCSIZE},
        {name: 'bezier', dispName: 'Bezier', type: 'bool', defVal: false, isVisible: function(state)
        {
    		return mxUtils.getValue(state.style, 'curved', '0') == '1';
        }},
        {name: 'trimCurve', dispName: 'Trim curve', type: 'bool', defVal: false, isVisible: function(state)
        {
			// Shapes that paint curves with mxConnector.paintCutCurve
			var shape = mxUtils.getValue(state.style, mxConstants.STYLE_SHAPE, 'connector');

			return (mxUtils.getValue(state.style, 'curved', '0') == '1' ||
				mxUtils.getValue(state.style, 'bezier', '0') == '1') &&
				(shape == 'connector' || shape == 'filledEdge' || shape == 'wire' || shape == 'pipe');
        }},
        {name: 'sourcePortConstraint', dispName: 'Source constraint', type: 'enum', defVal: 'none',
        	enumList: [{val: 'none', dispName: 'None'}, {val: 'north', dispName: 'North'}, {val: 'east', dispName: 'East'}, {val: 'south', dispName: 'South'}, {val: 'west', dispName: 'West'},
        		{val: 'northsouth', dispName: 'North + South'}, {val: 'eastwest', dispName: 'East + West'}]
        },
        {name: 'targetPortConstraint', dispName: 'Target constraint', type: 'enum', defVal: 'none',
        	enumList: [{val: 'none', dispName: 'None'}, {val: 'north', dispName: 'North'}, {val: 'east', dispName: 'East'}, {val: 'south', dispName: 'South'}, {val: 'west', dispName: 'West'},
        		{val: 'northsouth', dispName: 'North + South'}, {val: 'eastwest', dispName: 'East + West'}]
        },
        {name: 'jettySize', dispName: 'Jetty size', type: 'int', min: 0, defVal: 'auto', allowAuto: true, isVisible: function(state)
        {
    		return mxUtils.getValue(state.style, mxConstants.STYLE_EDGE, null) == 'orthogonalEdgeStyle';
        }},
        {name: 'segment', dispName: 'Segment size', type: 'int', min: 0, defVal: mxConstants.ENTITY_SEGMENT, isVisible: function(state)
        {
    		return mxUtils.getValue(state.style, mxConstants.STYLE_EDGE, null) == 'entityRelationEdgeStyle';
        }},
		// Separate parallel connectors (libavoidLanes) of auto-routed
		// connectors, as the switch in Waypoints of the inline toolbar and the
		// option of the Format panel: one step that routes them, 1 or 0
		// (EditorUi.setAutoRouteLanes). dispKey and dispHint are the resources
		// of its label and tooltip, dispName stays the English name (Edit Style)
		{name: 'libavoidLanes', dispName: 'Separate parallel connectors', dispKey: 'separateParallelConnectors',
			dispHint: 'separateParallelConnectorsHint', type: 'bool', defVal: false, isVisible: function(state, format)
		{
			return state.vertices.length == 0 && format.editorUi.isAutoRoutedEdges(state.edges);
		}, getValue: function(state, format)
		{
			return (format.editorUi.getAutoRouteLanes(state.edges) == '1') ? '1' : '0';
		}, valueChanged: function(newVal, input, state, format)
		{
			format.editorUi.setAutoRouteLanes(state.edges, newVal == '1');
		}},
		// Distance of the lanes (libavoidEdgeSpacing, model px) of auto-routed
		// connectors whose lanes are on, right after their switch. defVal is
		// LibavoidRouting.defaultEdgeSpacing, an empty field removes the key
		// (clearToDefault) and min and max are the range of the routing, which
		// takes the default for a value that is no number or not above 0
		// (LibavoidRouting.edgeSpacingFor). The edit fires styleChanged, so
		// the routing re-routes the lanes in the same step of Undo
		{name: 'libavoidEdgeSpacing', dispName: 'Spacing', dispKey: 'spacing',
			dispHint: 'parallelConnectorSpacingHint', type: 'int', min: 1, max: 999,
			defVal: 14, clearToDefault: true, isVisible: function(state, format)
		{
			return state.vertices.length == 0 && format.editorUi.isAutoRoutedEdges(state.edges) &&
				format.editorUi.getAutoRouteLanes(state.edges) == '1';
		}},
        {name: 'fillOpacity', dispName: 'Fill opacity', type: 'int', min: 0, max: 100, defVal: 100},
        {name: 'strokeOpacity', dispName: 'Stroke opacity', type: 'int', min: 0, max: 100, defVal: 100},
        {name: 'startFill', dispName: 'Start fill', type: 'bool', defVal: true},
		{name: 'startFillColor', dispName: 'Start fill color', type: 'color', defVal: null},
		{name: 'startStrokeColor', dispName: 'Start stroke color', type: 'color', defVal: null},
        {name: 'endFill', dispName: 'End fill', type: 'bool', defVal: true},
		{name: 'endFillColor', dispName: 'End fill color', type: 'color', defVal: null},
		{name: 'endStrokeColor', dispName: 'End stroke color', type: 'color', defVal: null},
        {name: 'perimeterSpacing', dispName: 'Terminal spacing', type: 'float', defVal: 0},
        {name: 'anchorPointDirection', dispName: 'Anchor direction', type: 'bool', defVal: true},
        {name: 'snapToPoint', dispName: 'Snap to point', type: 'bool', defVal: false},
        {name: 'fixedPointSpacing', dispName: 'Fixed point spacing', type: 'bool', defVal: false},
        {name: 'dashPattern', dispName: 'Dash pattern', type: 'numbers', defVal: ''},
        {name: 'fixDash', dispName: 'Fixed dash', type: 'bool', defVal: false},
		{name: 'flowAnimationType', dispName: 'Flow type', type: 'enum', defVal: 'dash',
			enumList: [{val: 'dash', dispName: 'Dashes'}, {val: 'ring', dispName: 'Ring'},
			{val: 'dot', dispName: 'Dot'}], isVisible: function(state)
			{
				return mxUtils.getValue(state.style, 'flowAnimation', null) == '1';
			}
		},
		{name: 'flowAnimationDuration', dispName: 'Flow duration', type: 'int', getDefaultValue: function(state)
		{
			return (Editor.isFlowRingsAnimation(state)) ? Graph.defaultFlowRingDuration : 500;
		}, isVisible: function(state)
		{
			return mxUtils.getValue(state.style, 'flowAnimation', null) == '1';
		}},
		{name: 'flowAnimationSize', dispName: 'Flow size', type: 'float', min: 0, getDefaultValue: function(state)
		{
			var sw = mxUtils.getNumber(state.style, mxConstants.STYLE_STROKEWIDTH, 1);

			return (mxUtils.getValue(state.style, 'flowAnimationType', null) == 'dot') ?
				Math.max(Graph.defaultFlowDotSize, 3 * sw) :
				Math.max(Graph.defaultFlowRingSize, 4 * sw);
		}, isVisible: function(state)
		{
			return Editor.isFlowRingsAnimation(state);
		}},
		{name: 'flowAnimationCount', dispName: 'Flow count', type: 'int', min: 1,
			max: Graph.maxFlowRingCount, defVal: 1, isVisible: function(state)
		{
			return Editor.isFlowRingsAnimation(state);
		}},
		{name: 'flowAnimationLoop', dispName: 'Flow loop', type: 'bool', defVal: true, isVisible: function(state)
		{
			return Editor.isFlowRingsAnimation(state);
		}},
		// The slot in the flow cycle of the page, 0 for none (Graph.getFlowSlotCycle)
		{name: 'flowAnimationSlot', dispName: 'Flow slot', type: 'int', min: 0,
			max: Graph.maxFlowSlotCount, defVal: 0, isVisible: function(state)
		{
			return Editor.isFlowRingsAnimation(state);
		}},
		{name: 'flowAnimationSlotCount', dispName: 'Flow slots', type: 'int', min: 0,
			max: Graph.maxFlowSlotCount, defVal: 0, isVisible: function(state)
		{
			return Editor.isFlowRingsAnimation(state);
		}},
		{name: 'flowAnimationTimingFunction', dispName: 'Flow timing', type: 'enum', defVal: 'linear',
			enumList: [{val: 'linear', dispName: 'Linear'}, {val: 'ease', dispName: 'Ease'}, {val: 'ease-in', dispName: 'Ease-in'},
			{val: 'ease-out', dispName: 'Ease-out'}, {val: 'ease-in-out', dispName: 'Ease-in-out'}], isVisible: function(state)
			{
				return mxUtils.getValue(state.style, 'flowAnimation', null) == '1';
			}
		},
		{name: 'flowAnimationDirection', dispName: 'Flow direction', type: 'enum', defVal: 'normal',
			enumList: [{val: 'normal', dispName: 'Normal'}, {val: 'reverse', dispName: 'Reverse'},
			{val: 'alternate', dispName: 'Alternate'}, {val: 'alternate-reverse', dispName: 'Alternate-reverse'}],
			isVisible: function(state)
			{
				return mxUtils.getValue(state.style, 'flowAnimation', null) == '1';
			}
		},
		{name: 'editable', dispName: 'Editable', type: 'bool', defVal: true},
        {name: 'metaEdit', dispName: 'Edit dialog', type: 'bool', defVal: false},
        {name: 'backgroundOutline', dispName: 'Background outline', type: 'bool', defVal: false},
        {name: 'bendable', dispName: 'Bendable', type: 'bool', defVal: true},
        {name: 'collapsedPoints', dispName: 'Collapsed waypoints', type: 'bool', defVal: true},
        {name: 'movable', dispName: 'Movable', type: 'bool', defVal: true},
        {name: 'cloneable', dispName: 'Cloneable', type: 'bool', defVal: true},
        {name: 'deletable', dispName: 'Deletable', type: 'bool', defVal: true},
        {name: 'noJump', dispName: 'No jumps', type: 'bool', defVal: false},
        {name: 'jumpLayers', dispName: 'Jump other layers', type: 'bool', defVal: true},
		{name: 'ignoreEdge', dispName: 'Ignore edge', type: 'bool', defVal: false},
        {name: 'orthogonalLoop', dispName: 'Loop routing', type: 'bool', defVal: false},
		{name: 'orthogonal', dispName: 'Orthogonal ends', type: 'bool', defVal: false, isVisible: function(state, format)
		{
			// Orthogonal routings already imply orthogonal ends and isometric routings
			// ignore them (see Graph.isOrthogonal and the Orthogonal Ends option in
			// StyleFormatPanel.addEffects)
			var graph = format.editorUi.editor.graph;

			for (var i = 0; i < state.edges.length; i++)
			{
				var edgeState = graph.view.getState(state.edges[i]);

				if (edgeState != null)
				{
					var edgeStyle = graph.view.getEdgeStyle(edgeState);

					if (graph.isOrthogonalEdgeStyle(edgeStyle) ||
						edgeStyle == mxEdgeStyle.IsometricConnector)
					{
						return false;
					}
				}
			}

			return true;
		}}
	].concat(Editor.commonProperties);

	/**
	 * Property for the rounded outline of rectangles and labels (connection points
	 * and floating edges, see Graph.isRoundedPerimeter).
	 */
	Editor.roundedPerimeterProperty = {name: 'roundedPerimeter', dispName: 'Rounded perimeter',
		type: 'bool', defVal: false, isVisible: function(state, format)
		{
			return mxUtils.getValue(state.style, mxConstants.STYLE_ROUNDED, '0') == '1';
		}};

	/**
	 * Common properties for all vertices.
	 */
	Editor.commonVertexProperties = [
        {name: 'colspan', dispName: 'Colspan', type: 'int', min: 1, defVal: 1, isVisible: function(state, format)
        {
        	var graph = format.editorUi.editor.graph;
        	
    		return state.vertices.length == 1 && state.edges.length == 0 && graph.isTableCell(state.vertices[0]);
        }},
        {name: 'rowspan', dispName: 'Rowspan', type: 'int', min: 1, defVal: 1, isVisible: function(state, format)
        {
        	var graph = format.editorUi.editor.graph;
        	
    		return state.vertices.length == 1 && state.edges.length == 0 && graph.isTableCell(state.vertices[0]);
        }},
        {type: 'separator'},
        {name: 'resizeLastRow', dispName: 'Resize last row', type: 'bool', getDefaultValue: function(state, format)
        {
        	var cell = (state.vertices.length == 1 && state.edges.length == 0) ? state.vertices[0] : null;
        	var graph = format.editorUi.editor.graph;
        	var style = graph.getCellStyle(cell);
        	
        	return mxUtils.getValue(style, 'resizeLastRow', '0') == '1';
        }, isVisible: function(state, format)
        {
        	var graph = format.editorUi.editor.graph;
        	
    		return state.vertices.length == 1 && state.edges.length == 0 &&
    			graph.isTable(state.vertices[0]);
        }},
        {name: 'resizeLast', dispName: 'Resize last column', type: 'bool', getDefaultValue: function(state, format)
        {
        	var cell = (state.vertices.length == 1 && state.edges.length == 0) ? state.vertices[0] : null;
        	var graph = format.editorUi.editor.graph;
        	var style = graph.getCellStyle(cell);
        	
        	return mxUtils.getValue(style, 'resizeLast', '0') == '1';
        }, isVisible: function(state, format)
        {
        	var graph = format.editorUi.editor.graph;
        	
    		return state.vertices.length == 1 && state.edges.length == 0 &&
    			graph.isTable(state.vertices[0]);
        }},
        {name: 'fillOpacity', dispName: 'Fill opacity', type: 'int', min: 0, max: 100, defVal: 100},
        {name: 'strokeOpacity', dispName: 'Stroke opacity', type: 'int', min: 0, max: 100, defVal: 100},
		{name: 'multipleCount', dispName: 'Multiple count', type: 'int', min: 1, max: Graph.maxMultipleCount, getDefaultValue: function()
		{
			return Graph.defaultMultipleCount;
		}, isVisible: function(state, format)
		{
			return mxUtils.getValue(state.style, 'multiple', '0') == '1';
		}},
		{name: 'multipleDx', dispName: 'Multiple offset X', type: 'float', getDefaultValue: function()
		{
			return Graph.defaultMultipleDx;
		}, isVisible: function(state, format)
		{
			return mxUtils.getValue(state.style, 'multiple', '0') == '1';
		}},
		{name: 'multipleDy', dispName: 'Multiple offset Y', type: 'float', getDefaultValue: function()
		{
			return Graph.defaultMultipleDy;
		}, isVisible: function(state, format)
		{
			return mxUtils.getValue(state.style, 'multiple', '0') == '1';
		}},
        {name: 'overflow', dispName: 'Text overflow', defVal: 'visible', type: 'enum',
        	enumList: [{val: 'visible', dispName: 'Visible'}, {val: 'hidden', dispName: 'Hidden'}, {val: 'block', dispName: 'Block'},
        		{val: 'fill', dispName: 'Fill'}, {val: 'width', dispName: 'Width'}]
        },
		{name: 'shapeInsideShape', dispName: 'Text flow shape', type: 'enum', defVal: null,
			enumList: [{val: null, dispName: 'Automatic'}, {val: 'dataStorage', dispName: 'Data storage'},
				{val: 'ellipse', dispName: 'Ellipse'}, {val: 'hexagon', dispName: 'Hexagon'},
				{val: 'or', dispName: 'Or'}, {val: 'parallelogram', dispName: 'Parallelogram'},
				{val: 'rhombus', dispName: 'Rhombus'}, {val: 'step', dispName: 'Step'},
				{val: 'trapezoid', dispName: 'Trapezoid'}, {val: 'triangle', dispName: 'Triangle'},
				{val: 'xor', dispName: 'Xor'}],
			onChange: function(graph, newValue)
			{
				// Enables the text flow with an explicit flow shape so
				// that the effect is immediately visible
				if (newValue != null && newValue != '')
				{
					var cells = graph.getSelectionCells();
					var vertices = [];

					for (var i = 0; i < cells.length; i++)
					{
						if (graph.model.isVertex(cells[i]))
						{
							vertices.push(cells[i]);
						}
					}

					if (vertices.length > 0)
					{
						graph.setCellStyles('shapeInside', '1', vertices);
					}
				}
			}},
		{name: 'shapeInsidePadding', dispName: 'Text flow padding', type: 'float', min: 0, defVal: 2},
        {name: 'noLabel', dispName: 'Hide label', type: 'bool', defVal: false},
        {name: 'direction', dispName: 'Direction', type: 'enum', defVal: 'east',
        	enumList: [{val: 'north', dispName: 'North'}, {val: 'east', dispName: 'East'}, {val: 'south', dispName: 'South'}, {val: 'west', dispName: 'West'}]
        },
        {name: 'portConstraint', dispName: 'Constraint', type: 'enum', defVal: 'none',
        	enumList: [{val: 'none', dispName: 'None'}, {val: 'north', dispName: 'North'}, {val: 'east', dispName: 'East'}, {val: 'south', dispName: 'South'}, {val: 'west', dispName: 'West'},
        		{val: 'northsouth', dispName: 'North + South'}, {val: 'eastwest', dispName: 'East + West'}]
        },
        {name: 'portConstraintRotation', dispName: 'Rotate constraint', type: 'bool', defVal: false},
        {name: 'connectable', dispName: 'Connectable', type: 'bool', getDefaultValue: function(state, format)
        {
        	var cell = (state.vertices.length > 0 && state.edges.length == 0) ? state.vertices[0] : null;
        	var graph = format.editorUi.editor.graph;
        	
        	return graph.isCellConnectable(cell);
        }, isVisible: function(state, format)
        {
    		return state.vertices.length > 0 && state.edges.length == 0;
        }},
        {name: 'allowArrows', dispName: 'Allow arrows', type: 'bool', defVal: true},
        {name: 'snapToPoint', dispName: 'Snap to point', type: 'bool', defVal: false},
        {name: 'outlineConnect', dispName: 'Outline connect', defVal: '1', type: 'enum',
        	enumList: [{val: '1', dispName: 'Default'}, {val: '0', dispName: 'Delayed'},
        		{val: '2', dispName: 'Always'}, {val: '3', dispName: 'Never'}]
        },
        {name: 'perimeter', dispName: 'Perimeter', defVal: 'none', type: 'enum',
        	enumList: [{val: 'none', dispName: 'None'},
        			{val: 'rectanglePerimeter', dispName: 'Rectangle'}, {val: 'ellipsePerimeter', dispName: 'Ellipse'},
        			{val: 'rhombusPerimeter', dispName: 'Rhombus'}, {val: 'trianglePerimeter', dispName: 'Triangle'},
        			{val: 'hexagonPerimeter2', dispName: 'Hexagon'}, {val: 'lifelinePerimeter', dispName: 'Lifeline'},
        			{val: 'orthogonalPerimeter', dispName: 'Orthogonal'}, {val: 'backbonePerimeter', dispName: 'Backbone'},
        			{val: 'calloutPerimeter', dispName: 'Callout'}, {val: 'parallelogramPerimeter', dispName: 'Parallelogram'},
        			{val: 'trapezoidPerimeter', dispName: 'Trapezoid'}, {val: 'stepPerimeter', dispName: 'Step'},
        			{val: 'centerPerimeter', dispName: 'Center'}, {val: 'cloudPerimeter', dispName: 'Cloud'},
        			{val: 'outlinePerimeter', dispName: 'Outline'}]
        },
        {name: 'labelPerimeter', dispName: 'Label perimeter', type: 'bool', defVal: false,
        	isVisible: function(state, format)
        	{
        		// Edges end at a label outside the shape on one side (mxGraphView.getLabelPerimeterSide)
        		var graph = format.editorUi.editor.graph;

        		return state.vertices.length > 0 && state.edges.length == 0 &&
        			Graph.isLabelOutsideOnSide(graph.getCellStyle(state.vertices[0]));
        	}},
        {name: 'fixDash', dispName: 'Fixed dash', type: 'bool', defVal: false},
        {name: 'container', dispName: 'Container', type: 'bool', getDefaultValue: function(state, format)
        {
        	var cell = (state.vertices.length > 0 && state.edges.length == 0) ? state.vertices[0] : null;
        	var graph = format.editorUi.editor.graph;

			return cell != null && graph.isSwimlane(cell);
		}, isVisible: function(state, format)
        {
    		return state.vertices.length > 0 && state.edges.length == 0;
        }},
        {name: 'containerType', dispName: 'Container type', type: 'enum', defVal: null,
        	enumList: [{val: null, dispName: 'Default'}, {val: 'tree', dispName: 'Tree'}],
        	isVisible: function(state, format)
        {
        	var cell = (state.vertices.length == 1 && state.edges.length == 0) ? state.vertices[0] : null;
        	var graph = format.editorUi.editor.graph;

        	return cell != null && (graph.isSwimlane(cell) || graph.isContainer(cell) ||
        		graph.model.getChildCount(cell) > 0 || state.style['containerType'] != null);
        }},
        {name: 'dropTarget', dispName: 'Drop target', type: 'bool', getDefaultValue: function(state, format)
        {
        	var cell = (state.vertices.length == 1 && state.edges.length == 0) ? state.vertices[0] : null;
        	var graph = format.editorUi.editor.graph;
        	
        	return cell != null && (graph.isSwimlane(cell) || graph.model.getChildCount(cell) > 0);
        }, isVisible: function(state, format)
        {
    		return state.vertices.length == 1 && state.edges.length == 0;
        }},
        {name: 'collapsible', dispName: 'Collapsible', type: 'bool', getDefaultValue: function(state, format)
        {
        	var cell = (state.vertices.length == 1 && state.edges.length == 0) ? state.vertices[0] : null;
        	var graph = format.editorUi.editor.graph;
        	
        	return cell != null && ((graph.isContainer(cell) && state.style['collapsible'] != '0') ||
        		(!graph.isContainer(cell) && state.style['collapsible'] == '1'));
        }, isVisible: function(state, format)
        {
    		return state.vertices.length == 1 && state.edges.length == 0;
        }},
        {name: 'foldingIconSize', dispName: 'Folding icon size', type: 'int', min: 1, getDefaultValue: function(state, format)
        {
        	return format.editorUi.editor.graph.expandedImage.width;
        }, isVisible: function(state, format)
        {
        	var graph = format.editorUi.editor.graph;

    		return state.vertices.length == 1 && state.edges.length == 0 &&
    			graph.isCellFoldable(state.vertices[0]);
        }},
        {name: 'recursiveResize', dispName: 'Resize children', type: 'bool', defVal: true, isVisible: function(state, format)
        {
    		return state.vertices.length == 1 && state.edges.length == 0 &&
    			!format.editorUi.editor.graph.isSwimlane(state.vertices[0]) &&
    			mxUtils.getValue(state.style, 'childLayout', null) == null;
        }},
        {name: 'expand', dispName: 'Expand', type: 'bool', defVal: true},
		{name: 'contract', dispName: 'Contract', type: 'bool', defVal: false},
		{name: 'selectParentFirst', dispName: 'Select parent first', type: 'bool',
			defVal: false, isVisible: function(state, format)
			{
				if (state.vertices.length != 1 || state.edges.length > 0)
				{
					return false;
				}

				var cell = state.vertices[0];
				var graph = format.editorUi.editor.graph;

				return graph.isSwimlane(cell) ||
					graph.model.getChildCount(cell) > 0;
			}},
        {name: 'part', dispName: 'Part', type: 'bool', defVal: false, isVisible: function(state, format)
        {
        	var model = format.editorUi.editor.graph.model;
        	
        	return (state.vertices.length > 0) ? model.isVertex(model.getParent(state.vertices[0])) : false;
        }},
        {name: 'editable', dispName: 'Editable', type: 'bool', defVal: true},
        {name: 'editIcon', dispName: 'Edit icon', type: 'bool', defVal: false},
        {name: 'moveIcon', dispName: 'Move icon', type: 'bool', defVal: false,
        	getDefaultValue: function(state, format)
        	{
        		var cell = (state.vertices.length == 1 && state.edges.length == 0) ?
        			state.vertices[0] : null;
        		var graph = format.editorUi.editor.graph;

        		return cell != null && graph.isTransparentBounds != null &&
        			graph.isTransparentBounds(cell);
        	}},
        {name: 'connectIcon', dispName: 'Connect icon', type: 'bool',
        	getDefaultValue: function(state, format)
        	{
        		return Editor.showConnectHandle === true;
        	}},
        {name: 'lockedGroup', dispName: 'Locked group', type: 'enum', defVal: null,
        	enumList: [{val: null, dispName: 'Default'}, {val: '0', dispName: 'Unlocked'}, {val: '1', dispName: 'Locked'}], isVisible: function(state, format)
			{
				return state.vertices.length > 0 && state.edges.length == 0;
			}
        },
        {name: 'lockedGroupIcon', dispName: 'Lock icon', type: 'enum', defVal: null,
        	enumList: [{val: null, dispName: 'Default'}, {val: '0', dispName: 'Disabled'}, {val: '1', dispName: 'Visible'}], isVisible: function(state, format)
			{
				return state.vertices.length > 0 && state.edges.length == 0;
			}
        },
        {name: 'metaEdit', dispName: 'Edit dialog', type: 'bool', defVal: false},
        {name: 'backgroundOutline', dispName: 'Background outline', type: 'bool', defVal: false},
        {name: 'movable', dispName: 'Movable', type: 'bool', defVal: true},
        {name: 'movableLabel', dispName: 'Movable label', type: 'bool', defVal: false, isVisible: function(state, format)
        {
    		var geo = (state.vertices.length > 0) ? format.editorUi.editor.graph.getCellGeometry(state.vertices[0]) : null;
    		
    		return geo != null && !geo.relative;
        }},
        {name: 'autosize', dispName: 'Autosize', type: 'bool', defVal: false},
		{name: 'autosizeGrid', dispName: 'Autosize grid', type: 'enum', defVal: null,
        	enumList: [{val: null, dispName: 'Default'}, {val: '1', dispName: 'Enabled'}, {val: '0', dispName: 'Disabled'}], isVisible: function(state, format)
			{
				return state.vertices.length > 0 && format.editorUi.editor.graph.isAutoSizeCell(state.vertices[0]);
			}
        },
        {name: 'fixedWidth', dispName: 'Fixed width', type: 'bool', defVal: false},
        {name: 'resizable', dispName: 'Resizable', type: 'bool', defVal: true},
        {name: 'resizeWidth', dispName: 'Resize width', type: 'bool', defVal: false},
        {name: 'resizeHeight', dispName: 'Resize height', type: 'bool', defVal: false},
        {name: 'resizeCentered', dispName: 'Resize centered', type: 'bool', defVal: false},
        {name: 'rotatable', dispName: 'Rotatable', type: 'bool', defVal: true},
        {name: 'cloneable', dispName: 'Cloneable', type: 'bool', defVal: true},
        {name: 'deletable', dispName: 'Deletable', type: 'bool', defVal: true},
        {name: 'treeFolding', dispName: 'Tree folding', type: 'bool', defVal: false},
        {name: 'treeMoving', dispName: 'Tree moving', type: 'bool', defVal: false},
        {name: 'pointerEvents', dispName: 'Pointer events', type: 'bool', defVal: true, isVisible: function(state, format)
        {
        	var fillColor = mxUtils.getValue(state.style, mxConstants.STYLE_FILLCOLOR, null);
        	
        	return !mxShape.forceFilledPointerEvents ||
				(format.editorUi.editor.graph.isSwimlane(state.vertices[0]) ||
        		fillColor == null || fillColor == mxConstants.NONE ||
				mxUtils.getValue(state.style, mxConstants.STYLE_FILL_OPACITY, 100) == 0 ||
				mxUtils.getValue(state.style, mxConstants.STYLE_OPACITY, 100) == 0 ||
				state.style['pointerEvents'] != null);
        }},
        {name: 'moveCells', dispName: 'Move cells on fold', type: 'bool', defVal: false, isVisible: function(state, format)
        {
        	return state.vertices.length > 0 && format.editorUi.editor.graph.isContainer(state.vertices[0]);
        }},
		{name: 'expandToFront', dispName: 'Expand to front', type: 'bool', defVal: false, isVisible: function(state, format)
        {
        	return state.vertices.length > 0 && format.editorUi.editor.graph.isContainer(state.vertices[0]);
        }},
		Editor.createInheritProperty('Inherit Font Family', mxConstants.STYLE_FONTFAMILY),
		Editor.createInheritProperty('Inherit Font Size', mxConstants.STYLE_FONTSIZE),
		Editor.createInheritProperty('Inherit Font Color', mxConstants.STYLE_FONTCOLOR),
		Editor.createInheritProperty('Inherit Fill Color', mxConstants.STYLE_FILLCOLOR),
		Editor.createInheritProperty('Inherit Stroke Color', mxConstants.STYLE_STROKECOLOR)
	].concat(Editor.commonProperties);

	/**
	 * Default value for the CSV import dialog.
	 */
	Editor.defaultCsvValue = '##\n' +
		'## Example CSV import. Use ## for comments and # for configuration. Paste CSV below.\n' +
		'## The following names are reserved and should not be used (or ignored):\n' +
		'## id, tooltip, placeholder(s), link and label (see below)\n' +
		'##\n' +
		'#\n' +
		'## Node label with placeholders and HTML.\n' +
		'## Default is \'%name_of_first_column%\'.\n' +
		'#\n' +
		'# label: %name%<br><i style="color:gray;">%position%</i><br><a href="mailto:%email%">Email</a>\n' +
		'#\n' +
		'## Node style (placeholders are replaced once).\n' +
		'## Default is the current style for nodes.\n' +
		'#\n' +
		'# style: label;image=%image%;whiteSpace=wrap;html=1;rounded=1;fillColor=%fill%;strokeColor=%stroke%;\n' +
		'#\n' +
		'## Parent style for nodes with child nodes (placeholders are replaced once).\n' +
		'#\n' +
		'# parentstyle: swimlane;whiteSpace=wrap;html=1;childLayout=stackLayout;horizontal=1;horizontalStack=0;resizeParent=1;resizeLast=0;collapsible=1;\n' +
		'#\n' +
		'## Style to be used for objects not in the CSV. If this is - then such objects are ignored,\n' +
		'## else they are created using this as their style, eg. whiteSpace=wrap;html=1;\n' +
		'#\n' +
		'# unknownStyle: -\n' +
		'#\n' +
		'## Optional column name that contains a reference to a named style in styles.\n' +
		'## Default is the current style for nodes.\n' +
		'#\n' +
		'# stylename: -\n' +
		'#\n' +
		'## JSON for named styles of the form {"name": "style", "name": "style"} where style is a cell style with\n' +
		'## placeholders that are replaced once.\n' +
		'#\n' +
		'# styles: -\n' +
		'#\n' +
		'## JSON for variables in styles of the form {"name": "value", "name": "value"} where name is a string\n' +
		'## that will replace a placeholder in a style.\n' +
		'#\n' +
		'# vars: -\n' +
		'#\n' +
		'## Optional column name that contains a reference to a named label in labels.\n' +
		'## Default is the current label.\n' +
		'#\n' +
		'# labelname: -\n' +
		'#\n' +
		'## JSON for named labels of the form {"name": "label", "name": "label"} where label is a cell label with\n' +
		'## placeholders.\n' +
		'#\n' +
		'# labels: -\n' +
		'#\n' +
		'## Uses the given column name as the identity for cells (updates existing cells).\n' +
		'## Default is no identity (empty value or -).\n' +
		'#\n' +
		'# identity: -\n' +
		'#\n' +
		'## Uses the given column name as the parent reference for cells. Default is no parent (empty or -).\n' +
		'## The identity above is used for resolving the reference so it must be specified.\n' +
		'#\n' +
		'# parent: -\n' +
		'#\n' +
		'## Adds a prefix to the identity of cells to make sure they do not collide with existing cells (whose\n' +
		'## IDs are numbers from 0..n, sometimes with a GUID prefix in the context of realtime collaboration).\n' +
		'## Default is csvimport-.\n' +
		'#\n' +
		'# namespace: csvimport-\n' +
		'#\n' +
		'## Connections between rows ("from": source colum, "to": target column).\n' +
		'## Label, style and invert are optional. Defaults are \'\', current style and false.\n' +
		'## If placeholders are used in the style, they are replaced with data from the source.\n' +
		'## An optional placeholders can be set to target to use data from the target instead.\n' +
		'## In addition to label, an optional fromlabel and tolabel can be used to name the column\n' +
		'## that contains the text for the label in the edges source or target (invert ignored).\n' +
		'## In addition to those, an optional source and targetlabel can be used to specify a label\n' +
		'## that contains placeholders referencing the respective columns in the source or target row.\n' +
		'## The label is created in the form fromlabel + sourcelabel + label + tolabel + targetlabel.\n' +
		'## Additional labels can be added by using an optional labels array with entries of the\n' +
		'## form {"label": string, "x": number, "y": number, "dx": number, "dy": number} where\n' +
		'## x is from -1 to 1 along the edge, y is orthogonal, and dx/dy are offsets in pixels.\n' +
		'## An optional placeholders with the string value "source" or "target" can be specified\n' +
		'## to replace placeholders in the additional label with data from the source or target.\n' +
		'## An optional data object can be specified to define the metadata for the connector.\n' +
		'## The target column may contain a comma-separated list of values.\n' +
		'## Multiple connect entries are allowed.\n' +
		'#\n' +
		'# connect: {"from": "manager", "to": "name", "invert": true, "label": "manages", \\\n' +
		'#          "style": "curved=1;endArrow=blockThin;endFill=1;fontSize=11;"}\n' +
		'# connect: {"from": "refs", "to": "id", "style": "curved=1;fontSize=11;"}\n' +
		'#\n' +
		'## Lists: makes each node a list (like a UML class or an ER table) with one row for each\n' +
		'## value of the given column. Possible values are a column name, - (no list) or JSON with\n' +
		'## the column and an optional separator for the values (default |), style and height for\n' +
		'## the rows (default 26) and parentstyle for the list (default is a UML class). The style\n' +
		'## of the node is added to the parentstyle. Multiple list entries are allowed, eg.\n' +
		'## # list: {"column": "fields", "separator": "|", "height": 26}\n' +
		'#\n' +
		'# list: -\n' +
		'#\n' +
		'## Node x-coordinate. Possible value is a column name. Default is empty. Layouts will\n' +
		'## override this value.\n' +
		'#\n' +
		'# left: \n' +
		'#\n' +
		'## Node y-coordinate. Possible value is a column name. Default is empty. Layouts will\n' +
		'## override this value.\n' +
		'#\n' +
		'# top: \n' +
		'#\n' +
		'## Node width. Possible value is a number (in px), auto or an @ sign followed by a column\n' +
		'## name that contains the value for the width. Default is auto.\n' +
		'#\n' +
		'# width: auto\n' +
		'#\n' +
		'## Node height. Possible value is a number (in px), auto, width or an @ sign followed by a column\n' +
		'## name that contains the value for the height. Default is auto.\n' +
		'#\n' +
		'# height: auto\n' +
		'#\n' +
		'## Collapsed state for vertices. Possible values are true or false. Default is false.\n' +
		'#\n' +
		'# collapsed: false\n' +
		'#\n' +
		'## Padding for autosize. Default is 0.\n' +
		'#\n' +
		'# padding: -12\n' +
		'#\n' +
		'## Comma-separated list of ignored columns for metadata. (These can be\n' +
		'## used for connections and styles but will not be added as metadata.)\n' +
		'#\n' +
		'# ignore: id,image,fill,stroke,refs,manager\n' +
		'#\n' +
		'## Column to be renamed to link attribute (used as link).\n' +
		'#\n' +
		'# link: url\n' +
		'#\n' +
		'## Spacing between nodes. Default is 40.\n' +
		'#\n' +
		'# nodespacing: 40\n' +
		'#\n' +
		'## Spacing between levels of hierarchical layouts. Default is 100.\n' +
		'#\n' +
		'# levelspacing: 100\n' +
		'#\n' +
		'## Spacing between parallel edges. Default is 40. Use 0 to disable.\n' +
		'#\n' +
		'# edgespacing: 40\n' +
		'#\n' +
		'## Name or JSON of layout. Possible values are auto, none, verticaltree, horizontaltree,\n' +
		'## verticalflow, horizontalflow, organic, circle, orgchart, the ELK shorthands\n' +
		'## elkRadial, elkOrganic, elkStress, libavoid (orthogonal edge routing), parallels\n' +
		'## (spread overlapping parallel edges), or a JSON string as used in Layout, Apply.\n' +
		'## Default is auto.\n' +
		'#\n' +
		'# layout: auto\n' +
		'#\n' +
		'## Adds the new cells to a layout container that runs the layout again whenever\n' +
		'## its cells change. Possible values are true, the style of the container or -\n' +
		'## (no container). Updates add new cells to the container of the updated cells.\n' +
		'## Not supported for orgchart. Default is -.\n' +
		'#\n' +
		'# container: -\n' +
		'#\n' +
		'## ---- CSV below this line. First line are column names. ----\n' +
		'name,position,id,location,manager,email,fill,stroke,refs,url,image\n' +
		'Tessa Miller,CFO,emi,Office 1,,me@example.com,default,#6c8ebf,,https://app.diagrams.net,https://icons.diagrams.net/icon-cache1/User_Pictures-2256/female1-521.svg\n' +
		'Edward Morrison,Brand Manager,emo,Office 2,Tessa Miller,me@example.com,default,#82b366,,https://app.diagrams.net,https://icons.diagrams.net/icon-cache1/User_Pictures-2256/matureman1-782.svg\n' +
		'Alison Donovan,System Admin,rdo,Office 3,Tessa Miller,me@example.com,default,#82b366,"emo,tva",https://app.diagrams.net,https://icons.diagrams.net/icon-cache1/User_Pictures-2256/maturewoman-3-795.svg\n' +
		'Evan Valet,HR Director,tva,Office 4,Tessa Miller,me@example.com,default,#82b366,,https://app.diagrams.net,https://icons.diagrams.net/icon-cache1/User_Pictures-2256/malecostume-520.svg\n';

	/**
	 * Capability check for canvas API
	 */
	Editor.canvasSupported = false;
	
	(function()
	{
		try
		{
			var cnv = document.createElement('canvas');
			Editor.canvasSupported = !!(cnv.getContext && cnv.getContext('2d'));
		}
		catch (e)
		{
			// ignore
		}
	})();
	
	/**
	 * Capability check for canvas export
	 */
	Editor.useCanvasForExport = false;

	(function()
	{
		try
		{
			var canvas = document.createElement('canvas');
			var img = new Image();
			
			// LATER: Capability check should not be async
			img.onload = function()
			{
				try
				{
					var ctx = canvas.getContext('2d');
					ctx.drawImage(img, 0, 0);

					// Works in Chrome, Firefox, Edge, Safari and Opera
					var result = canvas.toDataURL('image/png');
					Editor.useCanvasForExport = result != null && result.length > 6;
				}
				catch (e)
				{
					// ignore
				}
			};

			// Checks if SVG with foreignObject can be exported
			var svg = '<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" width="1px" height="1px" version="1.1"><foreignObject pointer-events="all" width="1" height="1"><div xmlns="http://www.w3.org/1999/xhtml"></div></foreignObject></svg>';
			img.src = 'data:image/svg+xml;base64,' + btoa(unescape(encodeURIComponent(svg)));
		}
		catch (e)
		{
			// ignore
		}
	})();

	/**
	 * Capability check for canvas export formats
	 */
	Editor.jpgSupported = false;
	Editor.webpSupported = false;
	
	(function()
	{
		// Checks for client-side JPG and WebP support
		try
		{
		    var canvas = document.createElement('canvas');
		    canvas.width = canvas.height = 1;
			
		    var uri = canvas.toDataURL('image/jpeg');
		    Editor.jpgSupported = (uri.match('image/jpeg') !== null);

			uri = canvas.toDataURL('image/webp');
		    Editor.webpSupported = (uri.match('image/webp') !== null);
		}
		catch (e)
		{
			// ignore
		}
	})();

	/**
	 * Returns the given CSS with each light-dark(light, dark) replaced by its
	 * light value. The arguments are found by counting the parentheses, so
	 * values with functions such as rgba(0, 0, 0, 0.5) or var(--a, rgb(1, 2,
	 * 3)) and light-dark in light values are kept whole (a regular expression
	 * cut them at the first closing parenthesis). Strings, comments and calls
	 * that do not close in their declaration are kept as they are.
	 */
	Editor.replaceLightDarkFunctions = function(css)
	{
		var token = 'light-dark(';
		var result = [];
		var last = 0;

		// Returns the index after the string or comment at i, or i
		function skip(i)
		{
			var c = css.charAt(i);

			if (c == '"' || c == '\'')
			{
				for (var j = i + 1; j < css.length; j++)
				{
					var d = css.charAt(j);

					if (d == '\\')
					{
						j++;
					}
					else if (d == c || d == '\n')
					{
						return j + 1;
					}
				}

				return css.length;
			}
			else if (c == '/' && css.charAt(i + 1) == '*')
			{
				var end = css.indexOf('*/', i + 2);

				return (end < 0) ? css.length : end + 2;
			}

			return i;
		};

		for (var i = 0; i < css.length;)
		{
			var next = skip(i);

			if (next > i)
			{
				i = next;
			}
			else if (css.charAt(i) == 'l' && css.substring(i, i + token.length) == token &&
				(i == 0 || !/[\w-]/.test(css.charAt(i - 1))))
			{
				var start = i + token.length;
				var depth = 1;
				var comma = -1;
				var j = start;

				while (j < css.length && depth > 0)
				{
					next = skip(j);

					if (next > j)
					{
						j = next;
						continue;
					}

					var c = css.charAt(j);

					if (c == '(')
					{
						depth++;
					}
					else if (c == ')')
					{
						depth--;
					}
					else if (c == ',' && depth == 1 && comma < 0)
					{
						comma = j;
					}
					else if (c == ';' || c == '{' || c == '}')
					{
						break;
					}

					j++;
				}

				if (depth == 0 && comma > start)
				{
					result.push(css.substring(last, i));
					result.push(Editor.replaceLightDarkFunctions(
						mxUtils.trim(css.substring(start, comma))));
					last = j;
					i = j;
				}
				else
				{
					i = start;
				}
			}
			else
			{
				i++;
			}
		}

		result.push(css.substring(last));

		return result.join('');
	};

	/**
	 * Replaces light-dark color functions with light colors for older browsers:
	 * loads the given stylesheet (default styles/grapheditor.css) and adds the
	 * copy with the light colors right after the given link, or the link of
	 * the stylesheet in the page, so that the order of the rules stays (else
	 * at the end of the head). The copy replaces the selector :has with :not
	 * in browsers without it, unless keepHas is true (the stylesheet of the
	 * theme Fusion, whose rules with :has would match where they must not).
	 * See https://caniuse.com/mdn-css_types_color_light-dark
	 * TODO: Remove this in January 2027.
	 */
	Editor.loadCompatibleCss = function(cssFile, link, keepHas)
	{
		if (!mxUtils.lightDarkColorSupported)
		{
			var workarounds = cssFile == null;
			cssFile = cssFile || 'styles/grapheditor.css';

			function replaceLightDarkFunctions(cssString)
			{
				var compatCss = Editor.replaceLightDarkFunctions(cssString);

				// Replace :has with :not and adds additional work arounds
				// see https://caniuse.com/css-has
				try
				{
					if (!keepHas && !CSS.supports('selector(:has(*))'))
					{
						compatCss = compatCss.replace(/:has\(/g, ':not(');

						if (workarounds)
						{
							compatCss += '\n' +
								'.geFormatTitleContainer { overflow: hidden !important; }\n' +
								'.geRuler+.geRuler { margin-top: 14px !important; }\n' +
								'.geDiagramContainer { margin: 0 !important; }';
						}
					}
				}
				catch (e)
				{
					// Ignore errors in unsupported browsers
				}

				return compatCss;
			};

			if (link == null)
			{
				var links = document.getElementsByTagName('link');

				for (var i = 0; i < links.length && link == null; i++)
				{
					if (links[i].getAttribute('rel') == 'stylesheet' &&
						links[i].getAttribute('href') == cssFile)
					{
						link = links[i];
					}
				}
			}

			mxUtils.get(cssFile, mxUtils.bind(this, function(req)
			{
				if (req.getStatus() >= 200 && req.getStatus() <= 299)
				{
					var style = document.createElement('style');
					style.type = 'text/css';
					style.appendChild(document.createTextNode(
						replaceLightDarkFunctions(req.getText())));

					if (link != null && link.parentNode != null)
					{
						link.parentNode.insertBefore(style, link.nextSibling);
						link.compatibleStyle = style;
					}
					else
					{
						document.head.appendChild(style);
					}
				}
			}));
		}
	};
	
	/**
	 * Executes a simple JSONPath expression on the given object and
	 * returns the results as an array.
	 * 
	 * This is a highly limited function for basic dot/index paths only.
	 */
	Editor.replacePlaceholders = function(str, resolver)
	{
		var result = [];
		
		if (str != null && resolver != null)
		{
			var regex = new RegExp('\{([^\{\}"\'=;]+)\}', 'g');
			var match = null;
			var last = 0;

			// Since replacePlaceholders may be called recursively, we cannot use
			// a resuable regular expression here (as exec maintains state).
			while (match = regex.exec(str))
			{
				var val = match[0];

				if (val.length > 2)
				{
					var value = resolver(val.substring(1, val.length - 1));
					var tmp = val;

					if (value != null)
					{
						tmp = value;
					}
					
					result.push(str.substring(last, match.index) + tmp);
					last = match.index + val.length;
				}
			}
			
			result.push(str.substring(last));
		}

		return result.join('');
	};

	/**
	 * Executes a simple JSONPath expression on the given object and
	 * returns the results as an array.
	 * 
	 * This is a highly limited function for basic dot/index paths only.
	 */
	Editor.executeSimpleJsonPath = function(jsonObject, pathExpression)
	{
		// 1. Removes the root indicator '$' and split the path by '.'
		var steps = pathExpression.replace(/^\$\.?/, '').split('.'); 
		var current = jsonObject;

		for (var step of steps)
		{
			if (!current)
			{
				return [];
			}

			// Handle array index notation (e.g., 'key[0]')
			var arrayMatch = step.match(/([^\[]+)\[(\d+)\]/);
			
			if (arrayMatch)
			{
				var key = arrayMatch[1];
				var index = parseInt(arrayMatch[2]);
				current = current[key];

				if (Array.isArray(current) && index < current.length)
				{
					current = current[index];
				}
				else
				{
					return []; // Path invalid
				}
			}
			else
			{
				// Simple key access
				current = current[step];
			}
		}
		
		// Return result as an array for consistency with standard jsonpath
		return current !== undefined ? [current] : [];
	};

	/**
	 * Compresses the given string.
	 */
	Editor.createRoughCanvas = function(c)
	{
		var rc = rough.canvas(
		{
			// Provides expected function but return value is not used
			getContext: function()
			{
				return c;
			}
		});
		
		rc.draw = function(drawable)
		{
			var sets = drawable.sets || [];
			var o = drawable.options || this.getDefaultOptions();

			for (var i = 0; i < sets.length; i++)
			{
				var drawing = sets[i];
				
				switch (drawing.type)
				{
					case 'path':
						if (o.stroke != null)
						{
							this._drawToContext(c, drawing, o);
						}
						break;
					case 'fillPath':
						this._drawToContext(c, drawing, o);
						break;
					case 'fillSketch':
						this.fillSketch(c, drawing, o);
						break;
				}
			}
		};
	
		rc.fillSketch = function(ctx, drawing, o)
		{
			var strokeColor = c.state.strokeColor;
			var strokeWidth = c.state.strokeWidth;
			var strokeAlpha = c.state.strokeAlpha;
			var dashed = c.state.dashed;
			
			var fweight = o.fillWeight;
			if (fweight < 0)
			{
				fweight = o.strokeWidth / 2;
			}

			c.setStrokeAlpha(c.state.fillAlpha);
			c.setStrokeColor(o.fill || '');
			c.setStrokeWidth(fweight);
			c.setDashed(false);

			var prev = (ctx.root != null) ? ctx.root.lastChild : null;

			this._drawToContext(ctx, drawing, o);

			// Tags the hachure fill path so getFlowAnimationPath skips it:
			// it is stroked in the FILL color and would otherwise win the
			// flow animation path selection for filled sketch shapes.
			if (ctx.root != null && ctx.root.lastChild != null &&
				ctx.root.lastChild != prev &&
				ctx.root.lastChild.nodeName == 'path')
			{
				ctx.root.lastChild.setAttribute('data-rough-fill', '1');
			}

			c.setDashed(dashed);
			c.setStrokeWidth(strokeWidth);
			c.setStrokeColor(strokeColor);
			c.setStrokeAlpha(strokeAlpha);
		};
	
		rc._drawToContext = function(ctx, drawing, o)
		{
			ctx.begin();
			
			for (var i = 0; i < drawing.ops.length; i++)
			{
				var item = drawing.ops[i];
				var data = item.data;
				
				switch (item.op)
				{
					case 'move':
						ctx.moveTo(data[0], data[1]);
						break;
					case 'bcurveTo':
						ctx.curveTo(data[0], data[1], data[2], data[3], data[4], data[5]);
						break;
					case 'lineTo':
						ctx.lineTo(data[0], data[1]);
						break;
				}
			};
	
			ctx.end();
	
			if (drawing.type === 'fillPath' && o.filled)
			{
				ctx.fill();
			}
			else
			{
				ctx.stroke();
			}
		};
	
		return rc;
	};
	
	/**
	 * Uses RoughJs for drawing comic shapes.
	 */
	(function()
	{
		/**
		 * Adds handJiggle style (jiggle=n sets jiggle)
		 */
		function RoughCanvas(canvas, rc, shape)
		{
			this.canvas = canvas;
			this.rc = rc;
			this.shape = shape;
			
			// Avoids "spikes" in the output
			this.canvas.setLineJoin('round');
			this.canvas.setLineCap('round');
			
			this.originalBegin = this.canvas.begin;
			this.canvas.begin = mxUtils.bind(this, RoughCanvas.prototype.begin);
			
			this.originalEnd = this.canvas.end;
			this.canvas.end = mxUtils.bind(this, RoughCanvas.prototype.end);
					
			this.originalRect = this.canvas.rect;
			this.canvas.rect = mxUtils.bind(this, RoughCanvas.prototype.rect);
	
			this.originalRoundrect = this.canvas.roundrect;
			this.canvas.roundrect = mxUtils.bind(this, RoughCanvas.prototype.roundrect);
			
			this.originalEllipse = this.canvas.ellipse;
			this.canvas.ellipse = mxUtils.bind(this, RoughCanvas.prototype.ellipse);
			
			this.originalLineTo = this.canvas.lineTo;
			this.canvas.lineTo = mxUtils.bind(this, RoughCanvas.prototype.lineTo);
			
			this.originalMoveTo = this.canvas.moveTo;
			this.canvas.moveTo = mxUtils.bind(this, RoughCanvas.prototype.moveTo);
			
			this.originalQuadTo = this.canvas.quadTo;
			this.canvas.quadTo = mxUtils.bind(this, RoughCanvas.prototype.quadTo);
			
			this.originalCurveTo = this.canvas.curveTo;
			this.canvas.curveTo = mxUtils.bind(this, RoughCanvas.prototype.curveTo);
			
			this.originalArcTo = this.canvas.arcTo;
			this.canvas.arcTo = mxUtils.bind(this, RoughCanvas.prototype.arcTo);
			
			this.originalClose = this.canvas.close;
			this.canvas.close = mxUtils.bind(this, RoughCanvas.prototype.close);
			
			this.originalFill = this.canvas.fill;
			this.canvas.fill = mxUtils.bind(this, RoughCanvas.prototype.fill);
			
			this.originalStroke = this.canvas.stroke;
			this.canvas.stroke = mxUtils.bind(this, RoughCanvas.prototype.stroke);
			
			this.originalFillAndStroke = this.canvas.fillAndStroke;
			this.canvas.fillAndStroke = mxUtils.bind(this, RoughCanvas.prototype.fillAndStroke);
			
			this.path = [];
			this.passThrough = false;
		};
	
		RoughCanvas.prototype.moveOp = 'M';
		RoughCanvas.prototype.lineOp = 'L';
		RoughCanvas.prototype.quadOp = 'Q';
		RoughCanvas.prototype.curveOp = 'C';
		RoughCanvas.prototype.closeOp = 'Z';
	
		RoughCanvas.prototype.getStyle = function(stroke, fill)
		{
			// Random seed created from cell ID
			var seed = 1;

			if (this.shape.state != null)
			{
				var str = this.shape.state.cell.id;
				
				if (str != null)
				{
					for (var i = 0; i < str.length; i++)
					{
				    	seed = ((seed << 5) - seed + str.charCodeAt(i)) << 0;
					}
				}
			}

			var style = {strokeWidth: this.canvas.state.strokeWidth, seed: seed, preserveVertices: true};
			var defs = this.rc.getDefaultOptions();
			
			if (stroke)
			{
				style.stroke = this.canvas.state.strokeColor === mxConstants.NONE ?
					'transparent' : this.canvas.state.strokeColor;
			}
			else
			{
				style.stroke = mxConstants.NONE;
			}
			
			var gradient = null;
			style.filled = fill;
			
			if (fill)
			{
				style.fill = this.canvas.state.fillColor === mxConstants.NONE ?
					'' : this.canvas.state.fillColor;
				gradient = this.canvas.state.gradientColor === mxConstants.NONE ?
					null : this.canvas.state.gradientColor;
			}
			else
			{
				style.fill = '';
			}
			
			// Applies cell style
			style['bowing'] = mxUtils.getValue(this.shape.style, 'bowing', defs['bowing']);
			style['hachureAngle'] = mxUtils.getValue(this.shape.style, 'hachureAngle', defs['hachureAngle']);
			style['curveFitting'] = mxUtils.getValue(this.shape.style, 'curveFitting', defs['curveFitting']);
			style['roughness'] = mxUtils.getValue(this.shape.style, 'jiggle', defs['roughness']);
			style['simplification'] = mxUtils.getValue(this.shape.style, 'simplification', defs['simplification']);
			style['disableMultiStroke'] = mxUtils.getValue(this.shape.style, 'disableMultiStroke', defs['disableMultiStroke']);
			style['disableMultiStrokeFill'] = mxUtils.getValue(this.shape.style, 'disableMultiStrokeFill', defs['disableMultiStrokeFill']);
		
			var hachureGap = mxUtils.getValue(this.shape.style, 'hachureGap', -1);
			style['hachureGap'] = (hachureGap == 'auto') ? -1 : hachureGap;
			style['dashGap'] = mxUtils.getValue(this.shape.style, 'dashGap', hachureGap);
			style['dashOffset'] = mxUtils.getValue(this.shape.style, 'dashOffset', hachureGap);
			style['zigzagOffset'] = mxUtils.getValue(this.shape.style, 'zigzagOffset', hachureGap);
			
			var fillWeight = mxUtils.getValue(this.shape.style, 'fillWeight', -1);
			style['fillWeight'] = (fillWeight == 'auto') ? -1 : fillWeight;
			
			var fillStyle = mxUtils.getValue(this.shape.style, 'fillStyle', 'auto');
			
			// Dots fill style is disable due to performance problems
			if (fillStyle == 'dots')
			{
				fillStyle = 'auto';
			}
			
			if (fillStyle == 'auto')
			{
				// Resolves light-dark colors to the currently rendered value before the
				// background comparison. Otherwise hex2rgb/color2hex resolves them to the
				// light value (detached canvas uses color-scheme normal), so any light-dark
				// fill with a white light value renders solid even in dark mode (where the
				// dark value applies and differs from the background).
				var preferDark = mxUtils.lightDarkColorSupported ?
					Editor.isDarkMode() : mxUtils.preferDarkColor;

				var resolveColor = function(color)
				{
					if (mxUtils.isLightDarkColor(color))
					{
						var ld = mxUtils.parseLightDarkColor(color);
						color = preferDark ? ld.dark : ld.light;
					}

					return mxUtils.hex2rgb(color);
				};

				// One of the following backgrounds for solid fill
				var bg = [resolveColor('#ffffff')];

				if (this.shape.state != null)
				{
					bg.push(resolveColor(this.shape.state.view.graph.shapeBackgroundColor));
				}

				if (Editor.isDarkMode())
				{
					bg.push(resolveColor(Editor.darkColor));
				}

				fillStyle = (style.fill != null && (gradient != null || mxUtils.indexOf(
					bg, resolveColor(style.fill)) >= 0)) ? 'solid' : defs['fillStyle'];
			}

			style['fillStyle'] = fillStyle;

			if (fill)
			{
				this.limitFill(style);
			}
			
			return style;
		};

		/**
		 * Maximum width plus height of shapes with a sketch fill. Larger shapes
		 * are filled solid. Default is 200000.
		 */
		RoughCanvas.prototype.maxFillSize = 200000;

		/**
		 * Maximum number of lines of a sketch fill (hachure lines, dashes or
		 * lines of zigzags). Default is 100000.
		 */
		RoughCanvas.prototype.maxFillCount = 100000;

		/**
		 * Limits the fill in the given style, as rough.js loops over the size of
		 * the shape (scan lines are mostly one unit apart) and over the size
		 * divided by the gaps (e.g. forever for dashGap=0;dashOffset=0 or
		 * zigzagOffset=0). Shapes larger than maxFillSize are filled solid, and
		 * the gaps are widened so that the fill has at most maxFillCount lines.
		 * Smaller fills are unchanged.
		 */
		RoughCanvas.prototype.limitFill = function(style)
		{
			var bounds = this.shape.bounds;
			var scale = this.shape.scale;
			var fillStyle = style['fillStyle'];

			if (bounds != null && scale > 0 && fillStyle != 'solid')
			{
				var w = bounds.width / scale;
				var h = bounds.height / scale;

				if (w + h > this.maxFillSize)
				{
					style['fillStyle'] = 'solid';
				}
				else
				{
					var gap = parseFloat(style['hachureGap']);
					gap = (gap < 0) ? 4 * style.strokeWidth : gap;

					if (gap >= 0)
					{
						var max = this.maxFillCount;

						// Hachure lines in both directions for cross-hatch
						// (rough.js uses a gap of at least 0.1)
						var g = Math.max(gap, 0.1);
						var minGap = ((fillStyle == 'cross-hatch') ? 2 : 1) * (w + h) / max;

						if (g < minGap)
						{
							g = minGap;
							style['hachureGap'] = g;
						}

						if (fillStyle == 'dashed')
						{
							var offset = parseFloat(style['dashOffset']);
							var dashGap = parseFloat(style['dashGap']);
							offset = (offset < 0) ? gap : offset;
							dashGap = (dashGap < 0) ? gap : dashGap;
							var dash = (w * h) / (g * max);

							if (offset + dashGap < dash)
							{
								var f = (offset + dashGap > 0) ? dash / (offset + dashGap) : 0;
								style['dashOffset'] = (f > 0) ? offset * f : dash / 2;
								style['dashGap'] = (f > 0) ? dashGap * f : dash / 2;
							}
						}
						else if (fillStyle == 'zigzag-line')
						{
							// Lines of zigzags (w * h / ((g + zigzag) * zigzag)), which
							// take twice as long to paint
							var zigzag = parseFloat(style['zigzagOffset']);
							zigzag = (zigzag < 0) ? gap : zigzag;
							var minZigzag = (Math.sqrt(g * g + 8 * w * h / max) - g) / 2;

							if (zigzag < minZigzag)
							{
								style['zigzagOffset'] = minZigzag;
							}
						}
					}
				}
			}
		};
		
		RoughCanvas.prototype.begin = function()
		{
			if (this.passThrough)
			{
				this.originalBegin.apply(this.canvas, arguments);
			}
			else
			{
				this.path = [];
			}
		};
		
		RoughCanvas.prototype.end = function()
		{
			if (this.passThrough)
			{
				this.originalEnd.apply(this.canvas, arguments);
			}
			else
			{
				// do nothing
			}
		};
		
		RoughCanvas.prototype.addOp = function()
		{
			if (this.path != null)
			{
				this.path.push(arguments[0]);
				
				if (arguments.length > 2)
				{
					var tr = this.getViewTranslate();

					for (var i = 2; i < arguments.length; i += 2)
					{
						this.lastX = arguments[i - 1];
						this.lastY = arguments[i];

						this.path.push(this.canvas.format(this.lastX - tr.x));
						this.path.push(this.canvas.format(this.lastY - tr.y));
					}
				}
			}
		};

		/**
		 * Returns the view translate in the coordinates of the shape. Rough.js
		 * rounds hachure lines to whole units, so the coordinates are passed in
		 * diagram units to keep fills independent of the view translate.
		 */
		RoughCanvas.prototype.getViewTranslate = function()
		{
			var tr = this.shape.viewTranslate;

			if (tr == null && this.shape.state != null)
			{
				tr = this.shape.state.view.translate;
			}

			return (tr != null) ? tr : new mxPoint();
		};
	
		RoughCanvas.prototype.lineTo = function(endX, endY)
		{
			if (this.passThrough)
			{
				this.originalLineTo.apply(this.canvas, arguments);
			}
			else
			{
				this.addOp(this.lineOp, endX, endY);
				this.lastX = endX;
				this.lastY = endY;
			}
		};
		
		RoughCanvas.prototype.moveTo = function(endX, endY)
		{
			if (this.passThrough)
			{
				this.originalMoveTo.apply(this.canvas, arguments);
			}
			else
			{
				this.addOp(this.moveOp, endX, endY);
				this.lastX = endX;
				this.lastY = endY;
				this.firstX = endX;
				this.firstY = endY;
			}
		};
		
		RoughCanvas.prototype.close = function()
		{
			if (this.passThrough)
			{
				this.originalClose.apply(this.canvas, arguments);
			}
			else
			{
				this.addOp(this.closeOp);
			}
		};
		
		RoughCanvas.prototype.quadTo = function(x1, y1, x2, y2)
		{
			if (this.passThrough)
			{
				this.originalQuadTo.apply(this.canvas, arguments);
			}
			else
			{
				this.addOp(this.quadOp, x1, y1, x2, y2);
				this.lastX = x2;
				this.lastY = y2;
			}
		};
		
		RoughCanvas.prototype.curveTo = function(x1, y1, x2, y2, x3, y3)
		{
			if (this.passThrough)
			{
				this.originalCurveTo.apply(this.canvas, arguments);
			}
			else
			{
				this.addOp(this.curveOp, x1, y1, x2, y2, x3, y3);
				this.lastX = x3;
				this.lastY = y3;
			}
		};
		
		RoughCanvas.prototype.arcTo = function(rx, ry, angle, largeArcFlag, sweepFlag, x, y)
		{
			if (this.passThrough)
			{
				this.originalArcTo.apply(this.canvas, arguments);
			}
			else
			{
				var curves = mxUtils.arcToCurves(this.lastX, this.lastY, rx, ry, angle, largeArcFlag, sweepFlag, x, y);
				
				if (curves != null)
				{
					for (var i = 0; i < curves.length; i += 6) 
					{
						this.curveTo(curves[i], curves[i + 1], curves[i + 2],
							curves[i + 3], curves[i + 4], curves[i + 5]);
					}
				}
				
				this.lastX = x;
				this.lastY = y;
			}
		};
			
		RoughCanvas.prototype.rect = function(x, y, w, h)
		{
			if (this.passThrough)
			{
				this.originalRect.apply(this.canvas, arguments);
			}
			else
			{
				var tr = this.getViewTranslate();
				this.path = [];
				this.nextShape = this.rc.generator.rectangle(x - tr.x, y - tr.y,
					w, h, this.getStyle(true, true));
			}
		};
	
		RoughCanvas.prototype.ellipse = function(x, y, w, h)
		{
			if (this.passThrough)
			{
				this.originalEllipse.apply(this.canvas, arguments);
			}
			else
			{
				var tr = this.getViewTranslate();
				this.path = [];
				this.nextShape = this.rc.generator.ellipse(x + w / 2 - tr.x,
					y + h / 2 - tr.y, w, h, this.getStyle(true, true));
			}
		};
			
		RoughCanvas.prototype.roundrect = function(x, y, w, h, dx, dy)
		{
			if (this.passThrough)
			{
				this.originalRoundrect.apply(this.canvas, arguments);
			}
			else
			{
				this.begin();
				this.moveTo(x + dx, y);
				this.lineTo(x + w - dx, y);
				this.quadTo(x + w, y, x + w, y + dy);
				this.lineTo(x + w, y + h - dy);
				this.quadTo(x + w, y + h, x + w - dx, y + h);
				this.lineTo(x + dx, y + h);
				this.quadTo(x, y + h, x, y + h - dy);
				this.lineTo(x, y + dy);
				this.quadTo(x, y, x + dx, y);
			}
		};
	
		RoughCanvas.prototype.drawPath = function(style)
		{
			// Paints the output in the coordinates of the shape
			var tr = this.getViewTranslate();
			var translate = tr.x != 0 || tr.y != 0;

			if (translate)
			{
				this.canvas.save();
				this.canvas.translate(tr.x, tr.y);
			}

			if (this.path.length > 0)
			{
				this.passThrough = true;
				try
				{
					this.rc.path(this.path.join(' '), style);
				}
				catch (e)
				{
					// ignore
				}
				this.passThrough = false;
			}
			else if (this.nextShape != null)
			{
				for (var key in style)
				{
					this.nextShape.options[key] = style[key];
				}

				if (style['stroke'] == mxConstants.NONE ||
					style['stroke'] == null)
				{
					delete this.nextShape.options['stroke'];
				}

				if (!style.filled)
				{
					delete this.nextShape.options['fill'];
				}

				this.passThrough = true;
				this.rc.draw(this.nextShape);
				this.passThrough = false;
			}

			if (translate)
			{
				this.canvas.restore();
			}
		};
		
		RoughCanvas.prototype.stroke = function()
		{
			if (this.passThrough)
			{
				this.originalStroke.apply(this.canvas, arguments);
			}
			else
			{
				this.drawPath(this.getStyle(true, false));
			}
		};
		
		RoughCanvas.prototype.fill = function()
		{
			if (this.passThrough)
			{
				this.originalFill.apply(this.canvas, arguments);
			}
			else
			{
				this.drawPath(this.getStyle(false, true));
			}
		};
		
		RoughCanvas.prototype.fillAndStroke = function()
		{
			if (this.passThrough)
			{
				this.originalFillAndStroke.apply(this.canvas, arguments);
			}
			else
			{
				this.drawPath(this.getStyle(true, true));
			}
		};
		
		RoughCanvas.prototype.destroy = function()
		{
			 this.canvas.lineTo = this.originalLineTo;
			 this.canvas.moveTo = this.originalMoveTo;
			 this.canvas.close = this.originalClose;
			 this.canvas.quadTo = this.originalQuadTo;
			 this.canvas.curveTo = this.originalCurveTo;
			 this.canvas.arcTo = this.originalArcTo;
			 this.canvas.close = this.originalClose;
			 this.canvas.fill = this.originalFill;
			 this.canvas.stroke = this.originalStroke;
			 this.canvas.fillAndStroke = this.originalFillAndStroke;
			 this.canvas.begin = this.originalBegin;
			 this.canvas.end = this.originalEnd;
			 this.canvas.rect = this.originalRect;
			 this.canvas.ellipse = this.originalEllipse;
			 this.canvas.roundrect = this.originalRoundrect;
		};
				
		// Returns a new HandJiggle canvas
		mxShape.prototype.createRoughCanvas = function(c)
		{
			return new RoughCanvas(c, Editor.createRoughCanvas(c), this);	
		};
			
		// Overrides to include sketch style
		var shapeCreateHandJiggle = mxShape.prototype.createHandJiggle;
		mxShape.prototype.createHandJiggle = function(c)
		{
			if (!this.outline && this.style != null &&
				mxUtils.getValue(this.style, 'sketch', '0') != '0')
			{
				if (mxUtils.getValue(this.style, 'sketchStyle', 'rough') == 'comic')
				{
					return this.createComicCanvas(c);
				}
				else
				{
					return this.createRoughCanvas(c);	
				}
			}
			else
			{
				return shapeCreateHandJiggle.apply(this, arguments);
			}
		};

		// Avoids duplicate painting of images
		var imageShapePaintVertexShape = mxImageShape.prototype.paintVertexShape;

		mxImageShape.prototype.paintVertexShape = function(c, x, y, w, h)
		{
			if (c.handJiggle == null || !c.handJiggle.passThrough)
			{
				imageShapePaintVertexShape.apply(this, arguments);
			}
		};

		// Overrides for event handling on transparent background for sketch style
		var shapePaint = mxShape.prototype.paint;
		mxShape.prototype.paint = function(c)
		{
			var addTolerance = c.addTolerance;
			var events = true;
			
			if (this.style != null)
			{
				events = mxUtils.getValue(this.style, mxConstants.STYLE_POINTER_EVENTS, '1') == '1';
			}
			
			if (c.handJiggle != null && c.handJiggle.constructor == RoughCanvas && !this.outline)
			{
				// Save needed for possible transforms applied during paint
				c.save();
				var fill = this.fill;
				var stroke = this.stroke;
				this.fill = null;
				this.stroke = null;
				
				var configurePointerEvents = this.configurePointerEvents;
				
				// Ignores color changes during paint
				var setStrokeColor = c.setStrokeColor;
				
				c.setStrokeColor = function()
				{
					// ignore
				};
		
				var setFillColor = c.setFillColor;
				
				c.setFillColor = function()
				{
					// ignore
				};
				
				// Adds stroke tolerance for plain rendering if filled
				if (!events && fill != null)
				{
					this.configurePointerEvents = function()
					{
						// ignore
					};
				}

				var addNode = c.addNode;

				// Keeps the plain line of edges with flow rings or dots as the
				// first path, which canvases without stroke tolerance (exports)
				// remove without pointer events, as the rings follow it and not
				// the rough strokes (see Graph.addFlowRingsToNode)
				if (!events && c.strokeTolerance == 0 && this.isFlowAnimationEnabled() &&
					this.state.view.graph.getFlowAnimationType(this.state.style) != 'dash')
				{
					c.addNode = function()
					{
						var node = this.node;
						addNode.apply(this, arguments);

						if (node != null && node.nodeName == 'path' &&
							node.parentNode == null && node.getAttribute('d') != null)
						{
							this.root.appendChild(node);
							this.addNode = addNode;
						}
					};
				}

				c.handJiggle.passThrough = true;

				shapePaint.apply(this, arguments);

				c.handJiggle.passThrough = false;
				c.addNode = addNode;
				c.setFillColor = setFillColor;
				c.setStrokeColor = setStrokeColor;
				this.configurePointerEvents = configurePointerEvents;
				this.stroke = stroke;
				this.fill = fill;
				c.restore();
				
				// Bypasses stroke tolerance for sketched rendering if filled
				if (events && fill != null)
				{
					c.addTolerance = function()
					{
						// ignore	
					};
				}
			}
			
			shapePaint.apply(this, arguments);
			c.addTolerance = addTolerance;
		};

		// Overrides glass effect to disable sketch style
		var shapePaintGlassEffect = mxShape.prototype.paintGlassEffect;
		mxShape.prototype.paintGlassEffect = function(c, x, y, w, h, arc)
		{
			if (c.handJiggle != null && c.handJiggle.constructor == RoughCanvas)
			{
				c.handJiggle.passThrough = true;
				shapePaintGlassEffect.apply(this, arguments);
				c.handJiggle.passThrough = false;
			}
			else
			{
				shapePaintGlassEffect.apply(this, arguments);
			}
		};

		// Same for the glass of swimlanes on corners that cross the title or are
		// larger than its arc (swimlaneCorners=1), which restores the previous
		// state as the plain pass of mxShape.paint also paints the glass
		var swimlanePaintSplitGlassEffect = mxSwimlane.prototype.paintSplitGlassEffect;
		mxSwimlane.prototype.paintSplitGlassEffect = function(c, x, y, w, h, arc)
		{
			if (c.handJiggle != null && c.handJiggle.constructor == RoughCanvas)
			{
				var passThrough = c.handJiggle.passThrough;
				c.handJiggle.passThrough = true;
				swimlanePaintSplitGlassEffect.apply(this, arguments);
				c.handJiggle.passThrough = passThrough;
			}
			else
			{
				swimlanePaintSplitGlassEffect.apply(this, arguments);
			}
		};
	})();

	/**
	 * Compresses the given string.
	 */
	Editor.fastCompress = function(data)
	{
		if (data == null || data.length == 0 || typeof(pako) === 'undefined')
		{
			return data;
		}
		else
		{
			return Graph.arrayBufferToString(pako.deflateRaw(data));
		}
	};

	/**
	 * Decompresses the given string.
	 */
	Editor.fastDecompress = function(data)
	{
	   	if (data == null || data.length == 0 || typeof(pako) === 'undefined')
		{
			return data;
		}
		else
		{
			return pako.inflateRaw(Graph.stringToArrayBuffer(atob(data)), {to: 'string'});
		}
	};

	/**
	 * Helper function to extract the graph model XML node.
	 */
	Editor.extractGraphModel = function(node, allowMxFile, checked)
	{
		if (node != null && typeof(pako) !== 'undefined')
		{
			var tmp = node.ownerDocument.getElementsByTagName('div');
			var divs = [];
			
			if (tmp != null && tmp.length > 0)
			{
				for (var i = 0; i < tmp.length; i++)
				{
					if (tmp[i].getAttribute('class') == 'mxgraph')
					{
						divs.push(tmp[i]);
						break;
					}	
				}
			}
			
			if (divs.length > 0)
			{
				var data = divs[0].getAttribute('data-mxgraph');

				if (data != null)
				{
					var config = JSON.parse(data);

					if (config != null && config.xml != null)
					{
						var doc2 = mxUtils.parseXml(config.xml);
						node = doc2.documentElement;
					}
				}
				else
				{
					var divs2 = divs[0].getElementsByTagName('div');
					
					if (divs2.length > 0)
					{
						var data = mxUtils.getTextContent(divs2[0]);
		        		data = Graph.decompress(data, null, checked);
		        		
		        		if (data.length > 0)
		        		{
		        			var doc2 = mxUtils.parseXml(data);
		        			node = doc2.documentElement;
		        		}
					}
				}
			}
		}
		
		if (node != null && node.nodeName == 'svg')
		{
			var tmp = node.getAttribute('content');
			
			if (tmp != null && tmp.charAt(0) != '<' && tmp.charAt(0) != '%')
			{
				tmp = unescape((window.atob) ? atob(tmp) : Base64.decode(cont, tmp));
			}
			
			if (tmp != null && tmp.charAt(0) == '%')
			{
				tmp = decodeURIComponent(tmp);
			}
			
			if (tmp != null && tmp.length > 0)
			{
				node = mxUtils.parseXml(tmp).documentElement;
			}
			else
			{
				throw {message: mxResources.get('notADiagramFile')};
			}
		}
		
		if (node != null && !allowMxFile)
		{
			var diagramNode = null;
			
			if (node.nodeName == 'diagram')
			{
				diagramNode = node;
			}
			else if (node.nodeName == 'mxfile')
			{
				var diagrams = node.getElementsByTagName('diagram');

				if (diagrams.length > 0)
				{
					diagramNode = diagrams[Math.max(0, Math.min(diagrams.length - 1, urlParams['page'] || 0))];
				}
			}
			
			if (diagramNode != null)
			{
				node = Editor.parseDiagramNode(diagramNode, checked);
			}
		}
		
		if (node != null && node.nodeName != 'mxGraphModel' && (!allowMxFile || node.nodeName != 'mxfile'))
		{
			node = null;
		}
		
		return node;
	};
	
	/**
	 * Extracts the XML from the compressed or non-compressed text chunk.
	 */
	Editor.parseDiagramNode = function(diagramNode, checked, allowRecurse)
	{
		Editor.validateDiagramNode(diagramNode);
		var text = mxUtils.trim(mxUtils.getTextContent(diagramNode));
		var node = null;
		
		if (text.length > 0)
		{
			var tmp = Graph.decompress(text, null, checked);
			
			if (tmp != null && tmp.length > 0)
			{
				node = mxUtils.parseXml(tmp).documentElement;
			}
		}
		else
		{
			var temp = mxUtils.getChildNodes(diagramNode);
			
			if (temp.length > 0)
			{
				var tempNode = temp[0];

				if (allowRecurse)
				{
					tempNode = Editor.parseDiagramNode(tempNode, checked, false);
				}

				// Creates new document for unique IDs within mxGraphModel
				var doc = mxUtils.createXmlDocument();
				doc.appendChild(doc.importNode(tempNode, true));
				node = doc.documentElement;
			}
		}
		
		return node;
	};
	
	/**
	 * Extracts the XML from the compressed or non-compressed text chunk.
	 */
	Editor.getDiagramNodeXml = function(diagramNode)
	{
		Editor.validateDiagramNode(diagramNode);
		var text = mxUtils.getNodeValue(diagramNode);
		var xml = null;
		
		if (text.length > 0)
		{
			xml = Graph.decompress(text);
		}
		else
		{
			var temp = diagramNode.getElementsByTagName('mxGraphModel');

			if (temp != null && temp.length > 0)
			{
				xml = mxUtils.getXml(temp[0]);
			}
		}
		
		return xml;
	};

	/**
	 * Initializes diagram nodes with no content.
	 */
	Editor.validateDiagramNode = function(diagramNode)
	{
		if (mxUtils.trim(mxUtils.getTextContent(diagramNode)).length == 0 &&
			mxUtils.getChildNodes(diagramNode).length == 0)
		{
			var codec = new mxCodec();
			var model = new mxGraphModel();
			diagramNode.appendChild(codec.encode(model));
		}

		return diagramNode;
	};

	/**
	 * Static method for parsing PDF files.
	 */
	Editor.extractGraphModelFromPdf = function(base64)
	{
		var result = null;
		base64 = base64.substring(base64.indexOf(',') + 1);

		// Workaround for invalid character error in Safari
		var f = (window.atob && !mxClient.IS_SF) ? atob(base64) : Base64.decode(base64, true);

		// Extracts Subject or Embedded file attachment from PDF 1.7
		if (f.substring(0, 8) == '%PDF-1.7')
		{
			// Hostile files may contain many tokens without a stream or
			// many streams to inflate, so the stream keyword is only
			// searched within the object's dictionary header and the
			// number of inflate attempts is limited
			var headerSize = 2048;
			var maxAttempts = 8;

			// Checks all occurrences as the first may be the /EmbeddedFiles
			// name tree entry in the document catalog rather than the
			// /Type /EmbeddedFile stream object with the attached diagram
			var blockStart = f.indexOf('EmbeddedFile');
			var attempts = 0;

			while (blockStart > -1 && attempts < maxAttempts)
			{
				var header = f.substring(blockStart, blockStart + headerSize);
				var rel = header.indexOf('stream');
				var mime = header.indexOf('application#2Fvnd.jgraph.mxfile');

				if (rel > -1 && mime > 0 && mime < rel + 9)
				{
					attempts++;
					var streamStart = blockStart + rel + 9; //the start of the stream [skipping header check]
					var streamEnd = f.indexOf('endstream', streamStart - 1);

					try
					{
						return pako.inflateRaw(Graph.stringToArrayBuffer(
							f.substring(streamStart, streamEnd)), {to: 'string'});
					}
					catch (e)
					{
						// Continue to next occurrence or extraction method
					}
				}

				blockStart = f.indexOf('EmbeddedFile', blockStart + 1);
			}

			// Counts all inflate attempts as object streams that inflate
			// without a Subject cost as much as failing ones, and the Info
			// dictionary with the Subject is in the first object stream of
			// draw.io exports
			var last = f.indexOf('/ObjStm');
			attempts = 0;

			while (last > 0 && attempts < maxAttempts)
			{
				var rel = f.substring(last, last + headerSize).indexOf('stream');

				if (rel < 0)
				{
					last = f.indexOf('/ObjStm', last + 1);

					continue;
				}

				var streamStart = last + rel + 9; //the start of the stream [skipping header check]
				var streamEnd = f.indexOf('endstream', streamStart - 1);

				// Later object streams have no endstream either
				if (streamEnd < 0)
				{
					break;
				}

				attempts++;
				
				function hex_to_ascii(hex)
				{
					var str = [];
					
					for (var n = 0; n < hex.length; n += 2)
					{
						var code = hex.substr(n, 2);

						// Encoded mxfile is URI encoded ASCII
						if (code != '00')
						{
							str.push(String.fromCharCode(parseInt(code, 16)));
						}
					}

					return str.join('');
				};

				try
				{
					var text = pako.inflateRaw(Graph.stringToArrayBuffer(
						f.substring(streamStart, streamEnd)), {to: 'string'});
					var subj = text.indexOf('/Subject <');

					// Extracts Subject from PDF 1.4
					if (subj > 0)
					{
						var temp = text.substring(subj + 14, text.indexOf('>', subj));

						if (temp != null)
						{
							result = hex_to_ascii(temp);
						}

						break;
					}
				}
				catch (e)
				{
					// Continue to next object stream
				}

				// Continues after the stream so that its data is only
				// scanned, copied and inflated once
				last = f.indexOf('/ObjStm', streamEnd);
			}
		}

		// Extracts inline or referenced subject from other PDF versions,
		// including files rewritten by external editors (eg. Preview
		// saves PDF 1.3 with the subject as a literal string)
		if (result == null && f.substring(0, 5) == '%PDF-')
		{
			var check = '/Subject (%3Cmxfile';
			var inline = true;
			var curline = '';
			var checked = 0;
			var pos = 0;
			var obj = [];
			var buf = null;
			
			while (pos < f.length)
			{
				var b = f.charCodeAt(pos);
				pos += 1;
				
				if (b != 10)
				{
					curline += String.fromCharCode(b);
				}
				
				if (inline && b == check.charCodeAt(checked))
				{
					checked++;
				}
				else
				{
					checked = 0;
				}
				
				if (checked == check.length)
				{
					var end = f.indexOf('%3C%2Fmxfile%3E', pos) + 15; //15 is the length of encoded </mxfile>
					pos -= 9; //9 is the length of encoded <mxfile

					// Default case is XML inlined in Subject metadata
					if (end > pos)
					{
						result = f.substring(pos, end);

						break;
					}

					// Later subjects have no closing tag either so the
					// rest of the file only fills the lookup table
					inline = false;
				}
				
				// Creates table for lookup if no inline data is found
				if (b == 10)
				{
					if (curline == 'endobj')
					{
						buf = null;
					}
					else if (curline.substring(curline.length - 3, curline.length) == 'obj' ||
						curline == 'xref' || curline == 'trailer')
					{
						buf = [];
						obj[curline.split(' ')[0]] = buf;
					}
					else if (buf != null)
					{
						buf.push(curline);
					}
					
					curline = '';
				}
			}
		}
		
		// Extract XML via references
		if (result == null && obj != null)
		{
			result = Editor.extractGraphModelFromXref(obj);
		}
		
		if (result != null)
		{
			// Decodes the string escapes of external editors that rewrite
			// the subject as a literal string (eg. Preview escapes the
			// backslashes of the embedded subject), then the escaped
			// parentheses of the embedded subject
			result = decodeURIComponent(result.
				replace(/\\([\\()])/g, '$1').
				replace(/\\\(/g, "(").
				replace(/\\\)/g, ")"));
		}

		return result;
	};

	/**
	 * Static method for extracting Subject via references of the form
	 * 
	 * << /Size 33 /Root 20 0 R /Info 1 0 R and 1 0 obj << /Subject 22 0 R
	 * 
	 * Where Info is the metadata block and Subject is the data block.
	 */
	Editor.extractGraphModelFromXref = function(obj)
	{
		var trailer = obj['trailer'];
		var result = null;

		// Gets Info object without a leading .* in the patterns
		// as failing matches would be quadratic in the line length
		if (trailer != null)
		{
			var arr = / \/Info (\d+) (\d+) R/g.exec(trailer.join('\n'));
			
			if (arr != null && arr.length > 0)
			{
				var info = obj[arr[1]];
				
				if (info != null)
				{
					arr = / \/Subject (\d+) (\d+) R/g.exec(info.join('\n'));
				
					if (arr != null && arr.length > 0)
					{
						var subj = obj[arr[1]];
						
						if (subj != null)
						{
							subj = subj.join('\n');
							result = subj.substring(1, subj.length - 1);
						}
					}
				}
			}
		}
		
		return result;
	};

	/**
	 * Extracts any parsers errors in the given XML.
	 */
	Editor.extractParserError = function(node, defaultCause)
	{
		var cause = null;
		var errors = (node != null) ? node.getElementsByTagName('parsererror') : null;
		
		if (errors != null && errors.length > 0)
		{
			cause = defaultCause || mxResources.get('invalidChars');
			var divs = errors[0].getElementsByTagName('div');
			
			if (divs.length > 0)
			{
				cause = mxUtils.getTextContent(divs[0]);
			}
		}
		
		return (cause != null) ? mxUtils.trim(cause) : cause;
	};
	
	/**
	 * Adds the given retry function to the given error.
	 */
	Editor.addRetryToError = function(err, retry)
	{
		if (err != null)
		{
			var e = (err.error != null) ? err.error : err;
			
			if (e.retry == null)
			{
				e.retry = retry;
			}
		}
	};
	
	/**
	 * 
	 * Hook for mermaid to draw.io converter.
	 */
	Editor.mermaidToDrawio = function(graph, diagramtype, exta)
	{
		if (typeof mxMermaidToDrawio === 'function')
		{
			return mxMermaidToDrawio(graph, diagramtype, exta);
		}
	};
    
	/**
	 * Global configuration of the Editor
	 * see https://www.drawio.com/doc/faq/configure-diagram-editor
	 * 
	 * For defaultVertexStyle, defaultEdgeStyle and defaultLibraries, this must be called before
	 * mxSettings.load via global config variable window.mxLoadSettings = false.
	 */
	Editor.configure = function(config)
	{
		if (config != null)
		{
			Editor.config = config;
			Editor.configVersion = config.version;

			for (var key in config)
			{
				// JSON.parse makes __proto__ an own key of the config
				if (Object.prototype.hasOwnProperty.call(config, key) &&
					key != '__proto__' && config[key] != null)
				{
					Editor.configuredKeys[key] = true;
				}
			}

			// Enables debug output
			if (config.debug)
			{
				urlParams['test'] = '1'
			}

			// Inline embed mode options
			if (config.passiveScroll)
			{
				Editor.passiveScroll = true;

				// Mouse wheel scrolls the host page unless zoomWheel is set
				Graph.zoomWheel = false;
			}

			if (config.noResizers)
			{
				Editor.noResizers = true;
			}

			if (config.preserveViewState)
			{
				Editor.preserveViewState = true;
			}

			// Keyboard chords the embedding host wants to handle itself (e.g.
			// Ctrl+P for VS Code Quick Open). In embed mode draw.io intercepts
			// these in the capture phase, suppresses its own handling, and posts
			// the host's command back, so a host can reclaim shortcuts even across
			// a cross-origin iframe where it cannot inject its own key listener.
			// Each entry is {key, ctrl, shift, alt, command}; see
			// EditorUi.installPassThroughKeys.
			if (config.passThroughKeys != null)
			{
				Editor.passThroughKeys = config.passThroughKeys;
			}

			// Custom keyboard shortcuts that bind keys to actions and
			// override the default bindings. Each entry is {keyCode,
			// control, shift, alt, action} where action is the name of
			// an entry in EditorUi.actions, or null to remove an
			// existing binding. See EditorUi.installKeyboardShortcuts.
			if (config.keyboardShortcuts != null)
			{
				if (Array.isArray(config.keyboardShortcuts))
				{
					Editor.keyboardShortcuts = config.keyboardShortcuts;
				}
				else
				{
					EditorUi.debug('Configuration Error: Array expected for keyboardShortcuts');
				}
			}

			// When set, the host blocks new windows/tabs (e.g. a VS Code webview):
			// link clicks are forwarded to the host via {event:'openLink'} instead
			// of window.open, and "open in new window/tab" options are hidden.
			// Implies popupsAllowed=false. See Editor.suppressNewWindows.
			if (config.suppressNewWindows)
			{
				Editor.suppressNewWindows = true;
				Editor.popupsAllowed = false;
			}

			// Shows Extras > Configuration in embed mode (Settings in the simple
			// themes) for the host's configuration ({config, excludedKeys}).
			// Apply sends {event: 'configuration', config} to the host instead
			// of storing the result in the browser, and the host stores it and
			// sends it with the next configure message. The excluded keys are
			// hidden and left out as the host controls them.
			if (config.configurationEditor != null &&
				typeof config.configurationEditor === 'object')
			{
				Editor.configurationEditor = config.configurationEditor;
			}

			if (config.useInternalClipboard)
			{
				EditorUi.prototype.useInternalClipboard = config.useInternalClipboard;
			}

			if (config.customCss != null)
			{
				var style = document.createElement('style');
				style.type = 'text/css';
				style.appendChild(document.createTextNode(config.customCss));
				document.head.appendChild(style);
			}

			// Overrides existing or adds new language resources for
			// mxResources.get. Maps from resource keys to strings, or to
			// objects with one entry per language and main as the fallback,
			// eg. {"saveAs": {"main": "Save a Copy", "de": "Kopie speichern"},
			// "myKey": "My Text"}. See Editor.applyCustomResources.
			if (config.resources != null)
			{
				if (typeof config.resources === 'object' &&
					!Array.isArray(config.resources))
				{
					Editor.customResources = Editor.getRenamedResources(config.resources);
					Editor.applyCustomResources();
				}
				else
				{
					EditorUi.debug('Configuration Error: Object expected for resources');
				}
			}
			
			if (config.enableLocalFonts != null)
			{
				Editor.enableLocalFonts = config.enableLocalFonts;
			}

			if (config.enableCustomGitLabUrl != null)
			{
				Editor.enableCustomGitLabUrl = config.enableCustomGitLabUrl;
			}

			if (config.defaultFonts != null)
			{
				Menus.prototype.defaultFonts = config.defaultFonts
				Editor.addAllowedFontUrls(config.defaultFonts);
			}

			if (config.presetColors != null)
			{
				ColorDialog.prototype.presetColors = config.presetColors
			}

			if (config.defaultColors != null)
			{
				ColorDialog.prototype.defaultColors = config.defaultColors
			}

			if (config.colorNames != null)
			{
				ColorDialog.prototype.colorNames = config.colorNames
			}

			if (config.defaultColorSchemes != null)
			{
				StyleFormatPanel.prototype.defaultColorSchemes = config.defaultColorSchemes
			}

			if (config.defaultEdgeLength != null)
			{
				Graph.prototype.defaultEdgeLength = config.defaultEdgeLength
			}

			if (config.selectParentLayer != null)
			{
				Graph.selectParentLayer = config.selectParentLayer
			}

			if (config.intersectionSelect != null)
			{
				Graph.intersectionSelect = config.intersectionSelect
			}

			if (config.swimlaneSelectionEnabled != null)
			{
				Graph.prototype.swimlaneSelectionEnabled = config.swimlaneSelectionEnabled;
			}

			// One box with resize and rotation handles for multiple selected
			// cells (see Graph.MultiSelectionHandler)
			if (config.multiSelectionHandles != null)
			{
				Graph.prototype.multiSelectionHandlesEnabled = config.multiSelectionHandles === true;
			}

			if (config.autosaveDelay != null)
			{
				DrawioFile.prototype.autosaveDelay = config.autosaveDelay
			}
			
			if (config.templateFile != null)
			{
				EditorUi.templateFile = config.templateFile;
			}

			if (config.enabledTemplateSections != null)
			{
				if (Array.isArray(config.enabledTemplateSections))
				{
					EditorUi.enabledTemplateSections = config.enabledTemplateSections;
				}
				else
				{
					EditorUi.debug('Configuration Error: Array expected for enabledTemplateSections');
				}
			}

			if (config.customTemplates != null)
			{
				if (Array.isArray(config.customTemplates))
				{
					EditorUi.customTemplates = config.customTemplates;
				}
				else
				{
					EditorUi.debug('Configuration Error: Array expected for customTemplates');
				}
			}
			
			if (config.styles != null)
			{
				if (Array.isArray(config.styles))
				{
					Editor.styles = Editor.getClassicStyleEntries(config.styles);
				}
				else
				{
					EditorUi.debug('Configuration Error: Array expected for styles');
				}
			}
			
			if (config.globalVars != null)
			{
				Editor.globalVars = config.globalVars;
			}

			if (config.defaultFileType != null)
			{
				Editor.defaultFileType = config.defaultFileType;
			}

			if (config.compressXml != null)
			{
				Editor.defaultCompressed = config.compressXml;
				Editor.compressXml = config.compressXml;
			}

			if (config.compressStyles != null)
			{
				var modelCodec = mxCodecRegistry.getCodec(mxGraphModel);

				if (modelCodec != null)
				{
					modelCodec.enableStyleCompression = config.compressStyles;
				}
			}

			if (config.includeDiagram != null)
			{
				Editor.defaultIncludeDiagram = config.includeDiagram;
			}
			
			if (config.simpleLabels != null)
			{
				Editor.simpleLabels = config.simpleLabels;
			}

			if (config.optimizeHtmlLabels != null)
			{
				Editor.optimizeHtmlLabels = config.optimizeHtmlLabels;
			}

			if (config.fastRendering != null)
			{
				Editor.fastRendering = config.fastRendering;
			}

			if (config.forceExplore != null)
			{
				Editor.forceExplore = config.forceExplore;
			}

			if (config.enableModernLightbox != null && urlParams['viewer-ui'] == null)
			{
				Editor.enableModernLightbox = config.enableModernLightbox === true;
			}

			if (config.springMove != null)
			{
				Editor.springMove = config.springMove;
			}

			if (config.enableTidy != null && urlParams['tidy'] != '1' &&
				urlParams['tidy'] != '0')
			{
				Editor.enableTidy = config.enableTidy === true;
			}

			// The keys of the switches of features (Editor.featureDefaults),
			// which the URL parameters of the features win over at the time
			// of the check (Editor.isFeatureEnabled)
			for (var name in Editor.featureDefaults)
			{
				var row = Editor.featureDefaults[name];

				if (Object.prototype.hasOwnProperty.call(Editor.featureDefaults, name) &&
					row.config != null && config[row.config] != null)
				{
					Editor.setFeatureConfig(row.config, config[row.config]);
				}
			}

			if (config.experimentalHtmlInCanvasExport != null &&
				urlParams['htmlInCanvas'] != '1' && urlParams['htmlInCanvas'] != '0')
			{
				Editor.experimentalHtmlInCanvasExport = config.experimentalHtmlInCanvasExport === true;
			}

			if (config.mathOutputSize != null)
			{
				Editor.mathOutputSize = config.mathOutputSize;
			}

			// Default Mermaid config used when inserting/editing Mermaid
			// diagrams (theme, themeVariables, per-diagram-type options, ...),
			// letting a deployment enforce a unified Mermaid look. The
			// security-critical keys (securityLevel, startOnLoad, maxTextSize)
			// are re-forced in EditorUi.getMermaidConfig after this default is
			// cloned, so they cannot be weakened here.
			if (config.mermaid != null)
			{
				if (typeof config.mermaid === 'object' && !Array.isArray(config.mermaid))
				{
					EditorUi.defaultMermaidConfig = config.mermaid;
				}
				else
				{
					EditorUi.debug('Configuration Error: Object expected for mermaid');
				}
			}

			if (config.pasteAtMousePointer != null)
			{
				Editor.pasteAtMousePointer = config.pasteAtMousePointer;
			}
			
			if (config.fitDiagramOnLoad != null)
			{
				Editor.fitDiagramOnLoad = config.fitDiagramOnLoad;
			}

			if (config.fitDiagramOnPage != null)
			{
				Editor.fitDiagramOnPage = config.fitDiagramOnPage;
			}

			if (config.showLinkIcons != null)
			{
				Editor.showLinkIcons = config.showLinkIcons;
			}

			if (config.showTooltipIcons != null)
			{
				Editor.showTooltipIcons = config.showTooltipIcons;
			}

			if (config.showNoteIcons != null)
			{
				Editor.showNoteIcons = config.showNoteIcons;
			}

			if (config.showCommentIcons != null)
			{
				Editor.showCommentIcons = config.showCommentIcons;
			}

			if (config.tooltipFontSize != null)
			{
				var val = parseInt(config.tooltipFontSize);

				if (!isNaN(val) && val > 0)
				{
					Editor.tooltipFontSize = val;
				}
				else
				{
					EditorUi.debug('Configuration Error: Int > 0 expected for tooltipFontSize');
				}
			}

			if (config.rulerFontSize != null)
			{
				// Number instead of parseFloat, which accepts 12garbage, and
				// finite, as JSON parses 1e309 as Infinity
				var val = (typeof config.rulerFontSize === 'number' ||
					typeof config.rulerFontSize === 'string') ?
					Number(config.rulerFontSize) : NaN;

				if (isFinite(val) && val > 0)
				{
					if (val > Editor.rulerMaxFontSize)
					{
						EditorUi.debug('Configuration Error: rulerFontSize reduced to ' +
							Editor.rulerMaxFontSize);
					}

					Editor.rulerFontSize = Math.min(val, Editor.rulerMaxFontSize);
				}
				else
				{
					EditorUi.debug('Configuration Error: Number > 0 expected for rulerFontSize');
				}
			}

			// Fill styles of the canvas of the ruler, which draws an invalid
			// color in the default color (see mxRuler)
			if (typeof config.rulerFontColor === 'string')
			{
				Editor.rulerFontColor = config.rulerFontColor;
			}

			if (typeof config.rulerDarkFontColor === 'string')
			{
				Editor.rulerDarkFontColor = config.rulerDarkFontColor;
			}

			if (config.tooltipMaxWidth != null)
			{
				var val = parseInt(config.tooltipMaxWidth);

				if (!isNaN(val) && val >= 0)
				{
					Editor.tooltipMaxWidth = val;
				}
				else
				{
					EditorUi.debug('Configuration Error: Int >= 0 expected for tooltipMaxWidth');
				}
			}

			if (config.expandPatternsForPrint != null)
			{
				Editor.expandPatternsForPrint = config.expandPatternsForPrint;
			}

			if (config.showConnectHandle != null)
			{
				Editor.showConnectHandle = config.showConnectHandle;
			}

			// Two switches as in release 32.7.5, each applied on its own, so that
			// a later configuration, such as the stored one of the Configuration
			// dialog after DRAWIO_CONFIG, wins key by key (the driver, 22
			// November 2026; replaces the resolution of the alias of the Codex
			// review of #1490)
			if (config.enableInlineToolbar != null)
			{
				Editor.enableInlineToolbar = config.enableInlineToolbar;
			}

			if (config.enableShapeInlineToolbar != null)
			{
				Editor.enableShapeInlineToolbar = config.enableShapeInlineToolbar;
			}

			// Handlers are not defined in the embedded graph
			if (config.enableSizeGuides != null && typeof mxVertexHandler !== 'undefined')
			{
				mxVertexHandler.prototype.sizeGuidesEnabled = config.enableSizeGuides;
			}

			if (config.enablePositionGuides != null && typeof mxGuide !== 'undefined')
			{
				mxGuide.prototype.positionEnabled = config.enablePositionGuides;
			}

			if (config.enableDistanceGuides != null && typeof mxGuide !== 'undefined')
			{
				mxGuide.prototype.distanceEnabled = config.enableDistanceGuides;
			}

			if (config.defaultTransparentGroups != null)
			{
				Editor.defaultTransparentGroups = config.defaultTransparentGroups;
			}
			
			if (config.oneDriveInlinePicker != null)
			{
				Editor.oneDriveInlinePicker = config.oneDriveInlinePicker;
			}
			
			if (config.enableNativeClipboard != null)
			{
				Editor.enableNativeClipboard = config.enableNativeClipboard;
			}
			
			if (config.enableExportUrl != null)
			{
				Editor.enableExportUrl = config.enableExportUrl;
			}

			if (config.defaultAdaptiveColors != null)
			{
				Graph.defaultAdaptiveColors = config.defaultAdaptiveColors;
			}
			else if (config.enableCssDarkMode == false)
			{
				// Backwards compatibility
				Graph.defaultAdaptiveColors = 'simple';
			}

			if (config.enableLightDarkColors != null)
			{
				mxUtils.lightDarkColorSupported = config.enableLightDarkColors;
			}
			
			// Uses system colors for the defaults of darkColor, lightColor
			// and defaultPageBackgroundColor, the default colors of shapes
			// and the user interface (see :root.geSystemColors in CSS)
			if (config.systemColors)
			{
				Editor.systemColors = true;
				Editor.darkColor = 'Canvas';
				Editor.lightColor = 'CanvasText';
				Editor.pageBackgroundColor = 'Canvas';
				document.documentElement.classList.add('geSystemColors');
			}

			if (config.darkColor != null)
			{
				Editor.darkColor = config.darkColor;
			}

			if (config.darkColorVar != null)
			{
				Editor.darkColorVar = config.darkColorVar;
			}

			if (config.lightColor != null)
			{
				Editor.lightColor = config.lightColor;
			}

			if (config.lightColorVar != null)
			{
				Editor.lightColorVar = config.lightColorVar;
			}

			if (config.defaultPageBackgroundColor != null)
			{
				Editor.pageBackgroundColor = config.defaultPageBackgroundColor;
			}

			if (config.defaultDarkPageBackgroundColor != null)
			{
				Editor.darkPageBackgroundColor = config.defaultDarkPageBackgroundColor;
			}

			if (config.defaultGridColor != null)
			{
				mxGraphView.prototype.defaultGridColor = config.defaultGridColor;
			}

			if (config.defaultDarkGridColor != null)
			{
				mxGraphView.prototype.defaultDarkGridColor = config.defaultDarkGridColor;
			}

			// Updates the initial grid color for the current theme
			mxGraphView.prototype.gridColor = (Editor.isDarkMode()) ?
				mxGraphView.prototype.defaultDarkGridColor :
				mxGraphView.prototype.defaultGridColor;

			// Updates colors that depend on Editor.darkColor and Editor.lightColor
			// LATER: Add event to update darkColor dependencies
			Graph.prototype.defaultPageBackgroundColor = Editor.getDefaultPageBackgroundColor();
			Graph.prototype.shapeForegroundColor = Editor.getShapeForegroundColor();
			Graph.prototype.shapeBackgroundColor = Editor.getShapeBackgroundColor();
			
			if (config.settingsName != null)
			{
				Editor.configurationKey = '.' + config.settingsName + '-configuration';
				Editor.settingsKey = '.' + config.settingsName + '-config';
				mxSettings.key = Editor.settingsKey;
			}
			
			if (config.customFonts != null)
			{
				Menus.prototype.defaultFonts = config.customFonts.
					concat(Menus.prototype.defaultFonts);
				Editor.addAllowedFontUrls(config.customFonts);
			}
			
			if (config.customPresetColors != null)
			{
				ColorDialog.prototype.presetColors = config.customPresetColors.
					concat(ColorDialog.prototype.presetColors);
			}
			
			if (config.customColorSchemes != null)
			{
				StyleFormatPanel.prototype.defaultColorSchemes = config.customColorSchemes.
					concat(StyleFormatPanel.prototype.defaultColorSchemes);
			}
			
			// Custom CSS injected directly into the page
			if (config.css != null)
			{
				var s = document.createElement('style');
				s.setAttribute('type', 'text/css');
				s.appendChild(document.createTextNode(config.css));
				
				var t = document.getElementsByTagName('script')[0];
			  	t.parentNode.insertBefore(s, t);
			}

			if (config.expandLibraries != null)
			{
				Sidebar.prototype.expandLibraries = config.expandLibraries;
			}

			if (config.appendCustomLibraries != null)
			{
				Sidebar.prototype.appendCustomLibraries = config.appendCustomLibraries;
			}
			
			// Configures the custom libraries
			if (config.libraries != null)
			{
				Sidebar.prototype.customEntries = config.libraries;
			}
			
			// Defines the enabled built-in libraries.
			if (config.enabledLibraries != null)
			{
				if (Array.isArray(config.enabledLibraries))
				{
					Sidebar.prototype.enabledLibraries = config.enabledLibraries;
				}
				else
				{
					EditorUi.debug('Configuration Error: Array expected for enabledLibraries');
				}
			}
			
			// Overrides default libraries
			if (config.defaultLibraries != null)
			{
				Sidebar.prototype.defaultEntries = config.defaultLibraries;
			}
			
			// Overrides default custom libraries
			if (config.defaultCustomLibraries != null)
			{
				Editor.defaultCustomLibraries = config.defaultCustomLibraries;
			}

			// Language bundles installed for offline use on startup
			if (config.defaultLanguages != null)
			{
				if (Array.isArray(config.defaultLanguages))
				{
					Editor.defaultLanguages = config.defaultLanguages;
				}
				else
				{
					EditorUi.debug('Configuration Error: Array expected for defaultLanguages');
				}
			}
			
			// Disables custom libraries
			if (config.enableCustomLibraries != null)
			{
				Editor.enableCustomLibraries = config.enableCustomLibraries;
			}

			// Inlines icon search results as data URIs on insert
			if (config.inlineExtIcons != null)
			{
				Editor.inlineExtIcons = config.inlineExtIcons;
			}
			
			// Overrides default vertex style
			if (config.defaultVertexStyle != null)
			{
				Graph.prototype.defaultVertexStyle = config.defaultVertexStyle;
			}

			// Overrides default edge style
			if (config.defaultEdgeStyle != null)
			{
				Graph.prototype.defaultEdgeStyle = config.defaultEdgeStyle;
			}

			// Overrides default shape picker entries
			if (config.shapePicker != null)
			{
				EditorUi.prototype.defaultShapePickerEntries = config.shapePicker.shapes;
			}

			// Overrides default page visible
			if (config.defaultPageVisible != null)
			{
				Graph.prototype.defaultPageVisible = config.defaultPageVisible;
			}

			// Overrides default grid enabled
			if (config.defaultGridEnabled != null)
			{
				Graph.prototype.defaultGridEnabled = config.defaultGridEnabled;
			}

			// Overrides default connection arrows on hover
			if (config.defaultConnectionArrowsEnabled != null)
			{
				Graph.prototype.defaultConnectionArrowsEnabled = config.defaultConnectionArrowsEnabled;
				Graph.prototype.connectionArrowsEnabled = config.defaultConnectionArrowsEnabled;
			}

			// Overrides default connectable (connection handler)
			if (config.defaultConnectable != null)
			{
				Graph.prototype.defaultConnectable = config.defaultConnectable;
			}

			// Overrides copy on connect
			if (config.copyOnConnect != null)
			{
				mxConnectionHandler.prototype.createTarget = config.copyOnConnect;
			}

			// Overrides stop editing on enter
			if (config.stopEditingOnEnter != null)
			{
				mxGraph.prototype.enterStopsCellEditing = config.stopEditingOnEnter;
			}

			// Shift+Cursor selects the nearest shape and Alt+Cursor moves by the grid size
			if (config.shiftArrowSelect != null)
			{
				EditorUi.prototype.shiftArrowSelect = config.shiftArrowSelect;
			}

			// Overrides default folding enabled
			if (config.defaultFoldingEnabled != null)
			{
				Graph.prototype.defaultFoldingEnabled = config.defaultFoldingEnabled;
			}

			// Overrides folding icon size
			if (config.foldingIconSize != null)
			{
				Graph.updateFoldingImages(config.foldingIconSize);
			}

			// Overrides mouse wheel function
			if (config.zoomWheel != null)
			{
				Graph.zoomWheel = config.zoomWheel;
			}

			// Enables browser translation mirror
			if (config.browserTranslate != null)
			{
				Graph.browserTranslate = config.browserTranslate;
			}

			// Overrides zoom factor
			if (config.zoomFactor != null)
			{
				var val = parseFloat(config.zoomFactor);
				
				if (!isNaN(val) && val > 1)
				{
					Graph.prototype.zoomFactor = val;
				}
				else
				{
					EditorUi.debug('Configuration Error: Float > 1 expected for zoomFactor');
				}
			}

			// Overrides default grid size
			if (config.defaultGridSize != null)
			{
				var val = parseInt(config.defaultGridSize);
				
				if (!isNaN(val) && val > 0)
				{
					mxGraph.prototype.gridSize = val;
				}
				else
				{
					EditorUi.debug('Configuration Error: Int > 0 expected for defaultGridSize');
				}
			}

			// Overrides grid steps
			if (config.gridSteps != null)
			{
				var val = parseInt(config.gridSteps);
				
				if (!isNaN(val) && val > 0)
				{
					mxGraphView.prototype.gridSteps = val;
				}
				else
				{
					EditorUi.debug('Configuration Error: Int > 0 expected for gridSteps');
				}
			}

			// The look of the grid of Fusion (dots or lines, see getGridType)
			if (config.gridType != null)
			{
				if (config.gridType === 'dots' || config.gridType === 'lines')
				{
					Editor.gridType = config.gridType;
				}
				else
				{
					EditorUi.debug('Configuration Error: dots or lines expected for gridType');
				}
			}

			if (config.pageFormat != null)
			{
				var w = parseInt(config.pageFormat.width);
				var h = parseInt(config.pageFormat.height);

				if (!isNaN(w) && w > 0 && !isNaN(h) && h > 0)
				{
					mxGraph.prototype.defaultPageFormat = new mxRectangle(0, 0, w, h);
					mxGraph.prototype.pageFormat = mxGraph.prototype.defaultPageFormat;
				}
				else
				{
					EditorUi.debug('Configuration Error: {width: int, height: int} expected for pageFormat');
				}
			}
			
			if (config.thumbWidth != null)
			{
				Sidebar.prototype.thumbWidth = config.thumbWidth;
			}
			
			if (config.thumbHeight != null)
			{
				Sidebar.prototype.thumbHeight = config.thumbHeight;
			}
			
			if (config.emptyLibraryXml != null)
			{
				EditorUi.prototype.emptyLibraryXml = config.emptyLibraryXml;
			}

			if (config.emptyDiagramXml != null)
			{
				EditorUi.prototype.emptyDiagramXml = config.emptyDiagramXml;
			}
			
			if (config.sidebarWidth != null)
			{
				EditorUi.prototype.hsplitPosition = config.sidebarWidth;
			}

			if (config.updateDefaultStyle != null)
			{
				EditorUi.prototype.updateDefaultStyle = config.updateDefaultStyle;
			}

			if (config.automaticDefaultStyle != null)
			{
				Editor.automaticDefaultStyle = config.automaticDefaultStyle == true;
			}

			// Checked where it is used (Editor.getCalmColors)
			if (config.automaticDefaultStyleColors != null)
			{
				Editor.automaticDefaultStyleColors = config.automaticDefaultStyleColors;
			}

			if (config.sidebarTitles != null)
			{
				Sidebar.prototype.sidebarTitles = config.sidebarTitles;
			}
			
			if (config.sidebarTitleSize != null)
			{
				var val = parseInt(config.sidebarTitleSize);
				
				if (!isNaN(val) && val > 0)
				{
					Sidebar.prototype.sidebarTitleSize = val;
				}
				else
				{
					EditorUi.debug('Configuration Error: Int > 0 expected for sidebarTitleSize');
				}
			}

			// The maximum number of entries of the library In This Diagram
			// (UsedShapes.js, the kinds used most), 0 for no limit
			if (config.usedShapesMax != null)
			{
				var val = (typeof config.usedShapesMax === 'number' ||
					typeof config.usedShapesMax === 'string') ?
					parseInt(config.usedShapesMax) : NaN;

				if (!isNaN(val) && val >= 0)
				{
					EditorUi.usedShapesMax = val;
				}
				else
				{
					EditorUi.debug('Configuration Error: Int >= 0 expected for usedShapesMax');
				}
			}
			
			if (config.fontCss != null)
			{
				if (typeof config.fontCss === 'string')
				{
					Editor.configureFontCss(config.fontCss);
				}
				else
				{
					EditorUi.debug('Configuration Error: String expected for fontCss');
				}
			}
			
			if (config.autosaveDelay != null)
			{
				var val = parseInt(config.autosaveDelay);

				if (!isNaN(val) && val > 0)
				{
					DrawioFile.prototype.autosaveDelay = val;
				}
				else
				{
					EditorUi.debug('Configuration Error: Int > 0 expected for autosaveDelay');
				}
			}

			if(config.maxImageBytes != null) 
			{
				EditorUi.prototype.maxImageBytes = config.maxImageBytes;
			}
			
			if(config.maxImageSize != null) 
			{
				EditorUi.prototype.maxImageSize = config.maxImageSize;
			}
			
			if (config.shareCursorPosition != null)
			{
				EditorUi.prototype.shareCursorPosition = config.shareCursorPosition;
			}

			if (config.showRemoteCursors != null)
			{
				EditorUi.prototype.showRemoteCursors = config.showRemoteCursors;
			}

			if (config.restrictExport != null)
			{
				DrawioFile.RESTRICT_EXPORT = config.restrictExport;
			}

			if (config.removeImageMetadata != null)
			{
				Editor.removeImageMetadata = config.removeImageMetadata;
			}

			if (config.defaultTextStyle != null)
			{
				Editor.defaultTextStyle = config.defaultTextStyle;
			}
			
			if (config.replaceSvgDataUris != null)
			{
				Editor.replaceSvgDataUris = config.replaceSvgDataUris;
			}

			if (config.foreignObjectImages != null)
			{
				Editor.foreignObjectImages = config.foreignObjectImages;
			}

			if (config.embedSvgFonts != null)
			{
				Editor.embedSvgFonts = config.embedSvgFonts;
			}

			if (config.shadowColor != null)
			{
				mxConstants.SHADOWCOLOR = config.shadowColor;
			}

			if (config.shadowOpacity != null)
			{
				mxConstants.SHADOW_OPACITY = config.shadowOpacity;
			}

			if (config.shadowOffsetX != null)
			{
				mxConstants.SHADOW_OFFSET_X = config.shadowOffsetX;
			}

			if (config.shadowOffsetY != null)
			{
				mxConstants.SHADOW_OFFSET_Y = config.shadowOffsetY;
			}

			if (config.shadowBlur != null)
			{
				mxConstants.SHADOW_BLUR = config.shadowBlur;
			}

			if (config.enableAnimations != null)
			{
				Editor.enableAnimations = config.enableAnimations;
			}

			if (config.insertAnimations != null)
			{
				Editor.insertAnimations = config.insertAnimations;
			}

			if (config.enableWindowDocking != null)
			{
				Editor.enableWindowDocking = config.enableWindowDocking;
			}

			if (config.restoreVisibleWindows != null)
			{
				Editor.restoreVisibleWindows = config.restoreVisibleWindows;
			}

			if (config.compact != null)
			{
				EditorUi.prototype.defaultCompact = config.compact;
			}

			if (config.noAutoFocus != null)
			{
				EditorUi.prototype.noAutoFocus = config.noAutoFocus;
			}

			if (config.hideMenuItems != null)
			{
				if (Array.isArray(config.hideMenuItems))
				{
					Menus.prototype.hiddenMenuItems = {};

					for (var i = 0; i < config.hideMenuItems.length; i++)
					{
						Menus.prototype.hiddenMenuItems[config.hideMenuItems[i]] = true;
					}
				}
				else
				{
					EditorUi.debug('Configuration Error: Array expected for hideMenuItems');
				}
			}

			if (config.hideMenus != null)
			{
				if (Array.isArray(config.hideMenus))
				{
					var hiddenLookup = {};

					for (var i = 0; i < config.hideMenus.length; i++)
					{
						hiddenLookup[config.hideMenus[i]] = true;
					}

					Menus.prototype.defaultMenuItems = Menus.prototype.defaultMenuItems.filter(function(m)
					{
						return !hiddenLookup[m];
					});
				}
				else
				{
					EditorUi.debug('Configuration Error: Array expected for hideMenus');
				}
			}

			if (config.enableAi != null)
			{
				Editor.enableAi = config.enableAi;
			}

			if (config.enableChatGpt != null)
			{
				Editor.enableAi = config.enableChatGpt;
			}

			if (config.gptApiKey != null)
			{
				Editor.aiGlobals['gptApiKey'] = config.gptApiKey;
			}

			if (config.geminiApiKey != null)
			{
				Editor.aiGlobals['geminiApiKey'] = config.geminiApiKey;
			}

			if (config.claudeApiKey != null)
			{
				Editor.aiGlobals['claudeApiKey'] = config.claudeApiKey;
			}

			if (config.gptUrl != null && Editor.aiConfigs['gpt'] != null)
			{
				Editor.aiConfigs['gpt'].endpoint = config.gptUrl;
			}

			if (config.aiActions != null)
			{
				Editor.aiActions = config.aiActions;
			}

			if (config.enableAiClipboard != null)
			{
				Editor.enableAiClipboard = config.enableAiClipboard === true;
			}

			if (config.aiGlobals != null)
			{
				Editor.aiGlobals = config.aiGlobals;
			}

			if (config.aiConfigs != null)
			{
				Editor.aiConfigs = config.aiConfigs;
			}

			if (config.aiModels != null)
			{
				Editor.aiModels = config.aiModels;
			}
		}
	};

	/**
	 * Returns the text that a configuration gives for retired, a resource key
	 * that was removed from the resource files as a copy of another key that
	 * differed only in case (resources of Editor.configure, applied by
	 * Editor.applyCustomResources), else fallback. The places of a removed
	 * key show the kept key as it is written, and the text of a configuration
	 * of before for the removed key, so that existing configurations keep
	 * working.
	 */
	Editor.getRetiredResource = function(retired, params, fallback)
	{
		return (mxResources.resources[retired] != null) ?
			mxResources.get(retired, params) : fallback;
	};

	/**
	 * Returns the text of key with params, a resource of its own for a label
	 * that code joined of the resources in parts before (written in sentence
	 * case, which a join cannot be), or fallback, the join of before, where
	 * the resources of a configuration (Editor.configure) give a text for one
	 * of parts in the current language and none for key, so that existing
	 * configurations keep their texts there. Resources passed in params are
	 * shown either way.
	 */
	Editor.getComposedResource = function(key, params, parts, fallback)
	{
		if (!Editor.isCustomResource(key))
		{
			for (var i = 0; i < parts.length; i++)
			{
				if (Editor.isCustomResource(parts[i]))
				{
					return fallback;
				}
			}
		}

		return mxResources.get(key, params, fallback);
	};

	/**
	 * Returns true if Editor.customResources give a text for key in the
	 * current language that Editor.applyCustomResources applies.
	 */
	Editor.isCustomResource = function(key)
	{
		var value = (Editor.customResources != null) ?
			Editor.resolveCustomResource(Editor.customResources[key]) : null;

		return typeof value === 'string' && value.indexOf('<') < 0;
	};

	/**
	 * Returns the given value of Editor.customResources for the current
	 * language: the value itself, or of a value with one entry per language
	 * the entry of the lowercase current language, of the part before the
	 * dash (eg. de for de-ch) or main, in this order.
	 */
	Editor.resolveCustomResource = function(value)
	{
		if (value != null && typeof value === 'object')
		{
			var lan = (mxClient.language != null) ?
				mxClient.language.toLowerCase() : null;
			var dash = (lan != null) ? lan.indexOf('-') : -1;

			value = ((lan != null) ? value[lan] : null) ||
				((dash > 0) ? value[lan.substring(0, dash)] : null) ||
				value['main'];
		}

		return value;
	};

	/**
	 * The resource keys that one name per command renamed (17 December 2026,
	 * docs/fusion-glossary.md) and the keys that show their names now, so that
	 * the texts of existing configurations for the old keys are kept. Not here
	 * are extras (now settings) and selectVertices (now selectShapes), as their
	 * new keys are also shown where the old ones never were (the Settings
	 * dialog, the tooltip of a data source): the title of their menu or action
	 * reads the text of the old key (Menus.getMenuTitle, Actions.js).
	 */
	Editor.renamedResources = {revisionHistory: 'versionHistory', presentToEveryone: 'followMe',
		selectEdges: 'selectConnectors'};

	/**
	 * Returns a copy of the given resources of a configuration where the new
	 * keys of Editor.renamedResources have the texts of the old ones. A new key
	 * with a text of its own wins over the old one.
	 */
	Editor.getRenamedResources = function(resources)
	{
		var result = Object.assign({}, resources);

		for (var key in Editor.renamedResources)
		{
			var name = Editor.renamedResources[key];

			if (result[key] != null && result[name] == null)
			{
				result[name] = result[key];
			}
		}

		return result;
	};

	/**
	 * Applies Editor.customResources to mxResources, see Editor.configure.
	 * Values with one entry per language are resolved by
	 * Editor.resolveCustomResource.
	 */
	Editor.applyCustomResources = function()
	{
		if (Editor.customResources != null)
		{
			for (var key in Editor.customResources)
			{
				var value = Editor.resolveCustomResource(Editor.customResources[key]);

				// Configured values are plain text since some resources
				// are written as HTML, eg. menu items and alert links
				if (typeof value === 'string' && value.indexOf('<') < 0)
				{
					mxResources.resources[key] = value;
				}
				else if (value != null)
				{
					EditorUi.debug('Configuration Error: Text expected for resource', key);
				}
			}
		}
	};

	// Reapplies custom resources after each parsed resource bundle so that
	// configured values take precedence over the built-in language files,
	// including after the language was changed
	var mxResourcesParse = mxResources.parse;

	mxResources.parse = function(text)
	{
		mxResourcesParse.apply(this, arguments);
		Editor.applyCustomResources();
	};
	
	/**
	 * 
	 */
	Editor.isSettingsEnabled = function()
	{
		return typeof window.mxSettings !== 'undefined' && (isLocalStorage || mxClient.IS_CHROMEAPP);
	};

	/**
	 * Expands SVG fill patterns into inline vector geometry clipped to each
	 * shape so that patterns are not rasterized by Chrome's PDF backend.
	 */
	Editor.expandSvgPatterns = function(svg)
	{
		var svgNS = 'http://www.w3.org/2000/svg';
		var clipCounter = 0;
		// Per-call prefix so multi-page print output (multiple SVGs in one
		// document) can't collide on clipPath ids — without it the second
		// SVG's url(#expand-pattern-clip-1) resolves to the first SVG's clip
		// and the pattern fill is clipped off the page.
		var clipPrefix = 'expand-pattern-clip-' + Editor.guid(8) + '-';

		/**
		 * Parses a patternTransform attribute string into its components.
		 * Expected form: "translate(tx,ty) rotate(angle) scale(s)"
		 */
		function parsePatternTransform(str)
		{
			var tx = 0, ty = 0, angle = 0, sx = 1, sy = 1;

			if (str != null)
			{
				var translateMatch = str.match(/translate\(\s*([^,\s]+)[,\s]+([^)]+)\)/);

				if (translateMatch != null)
				{
					tx = parseFloat(translateMatch[1]);
					ty = parseFloat(translateMatch[2]);
				}

				var rotateMatch = str.match(/rotate\(\s*([^)]+)\)/);

				if (rotateMatch != null)
				{
					angle = parseFloat(rotateMatch[1]) * Math.PI / 180;
				}

				var scaleMatch = str.match(/scale\(\s*([^,\s)]+)(?:[,\s]+([^)]+))?\)/);

				if (scaleMatch != null)
				{
					sx = parseFloat(scaleMatch[1]);
					sy = (scaleMatch[2] != null) ? parseFloat(scaleMatch[2]) : sx;
				}
			}

			return {tx: tx, ty: ty, angle: angle, sx: sx, sy: sy};
		};

		/**
		 * Transforms a point from pattern space to user space.
		 */
		function transformPoint(x, y, t)
		{
			// Apply scale
			var sx = x * t.sx;
			var sy = y * t.sy;

			// Apply rotation
			var cos = Math.cos(t.angle);
			var sin = Math.sin(t.angle);
			var rx = sx * cos - sy * sin;
			var ry = sx * sin + sy * cos;

			// Apply translation
			return {x: rx + t.tx, y: ry + t.ty};
		};

		/**
		 * Transforms a point from user space to pattern space (inverse).
		 */
		function inverseTransformPoint(x, y, t)
		{
			// Remove translation
			var dx = x - t.tx;
			var dy = y - t.ty;

			// Inverse rotation
			var cos = Math.cos(-t.angle);
			var sin = Math.sin(-t.angle);
			var rx = dx * cos - dy * sin;
			var ry = dx * sin + dy * cos;

			// Inverse scale
			return {x: rx / t.sx, y: ry / t.sy};
		};

		/**
		 * Resolves a fill URL reference to a pattern element.
		 */
		function resolvePattern(el, svgRoot)
		{
			var fill = el.getAttribute('fill');

			if (fill == null || fill.indexOf('url(') !== 0)
			{
				return null;
			}

			var match = fill.match(/url\([^#]*#([^)"]+)\)?/);

			if (match == null)
			{
				return null;
			}

			var patternId = match[1];

			// Uses querySelector on SVG root instead of getElementById
			// because the print preview document may not have indexed IDs
			try
			{
				var pattern = svgRoot.querySelector('#' + CSS.escape(patternId));

				return (pattern != null && pattern.nodeName === 'pattern') ? pattern : null;
			}
			catch (e)
			{
				return null;
			}
		};

		/**
		 * Expands a single pattern-filled element.
		 */
		function expandElement(el, pattern, svgRoot)
		{
			var bbox;

			try
			{
				bbox = el.getBBox();
			}
			catch (e)
			{
				return;
			}

			if (bbox.width === 0 || bbox.height === 0)
			{
				return;
			}

			var pw = parseFloat(pattern.getAttribute('width'));
			var ph = parseFloat(pattern.getAttribute('height'));

			if (isNaN(pw) || isNaN(ph) || pw <= 0 || ph <= 0)
			{
				return;
			}

			var t = parsePatternTransform(pattern.getAttribute('patternTransform'));

			// Bbox is already in the element's user coordinate system, which is
			// the space the pattern's userSpaceOnUse references. Do not apply the
			// element's CTM — that would shift coordinates into SVG viewport space
			// and miscompute the tile range whenever an ancestor group has a
			// transform (notably the print preview's CSS-transform scale+translate
			// when crop or fit is enabled).
			var corners = [
				{x: bbox.x, y: bbox.y},
				{x: bbox.x + bbox.width, y: bbox.y},
				{x: bbox.x + bbox.width, y: bbox.y + bbox.height},
				{x: bbox.x, y: bbox.y + bbox.height}
			];

			// Transform corners to pattern space (inverse of patternTransform)
			var minX = Infinity, minY = Infinity;
			var maxX = -Infinity, maxY = -Infinity;

			for (var i = 0; i < corners.length; i++)
			{
				var p = inverseTransformPoint(corners[i].x, corners[i].y, t);
				minX = Math.min(minX, p.x);
				minY = Math.min(minY, p.y);
				maxX = Math.max(maxX, p.x);
				maxY = Math.max(maxY, p.y);
			}

			// Compute tile index range with margin
			var tileMinX = Math.floor(minX / pw) - 1;
			var tileMinY = Math.floor(minY / ph) - 1;
			var tileMaxX = Math.ceil(maxX / pw) + 1;
			var tileMaxY = Math.ceil(maxY / ph) + 1;

			// Safety limit to prevent excessive tiles
			var maxTiles = 10000;
			var tileCount = (tileMaxX - tileMinX) * (tileMaxY - tileMinY);

			if (tileCount > maxTiles)
			{
				return;
			}

			// Create the clip path from the element
			var clipId = clipPrefix + (++clipCounter);
			var clipPath = svgRoot.ownerDocument.createElementNS(svgNS, 'clipPath');
			clipPath.setAttribute('id', clipId);

			var clipShape = el.cloneNode(true);
			clipShape.removeAttribute('fill');
			clipShape.removeAttribute('fill-opacity');
			clipShape.removeAttribute('stroke');
			clipShape.removeAttribute('stroke-width');
			clipShape.removeAttribute('stroke-opacity');
			clipShape.removeAttribute('style');
			clipShape.removeAttribute('pointer-events');
			clipShape.setAttribute('fill', 'black');
			clipPath.appendChild(clipShape);

			// Create outer group with clip path
			var outerGroup = svgRoot.ownerDocument.createElementNS(svgNS, 'g');
			outerGroup.setAttribute('clip-path', 'url(#' + clipId + ')');

			// Preserve fill-opacity from the original element
			var fillOpacity = el.getAttribute('fill-opacity');

			if (fillOpacity != null)
			{
				outerGroup.setAttribute('opacity', fillOpacity);
			}

			// The clip path is in the element's parent coordinate space,
			// so the outer group should be at the same level
			// Create inner group with patternTransform
			var innerGroup = svgRoot.ownerDocument.createElementNS(svgNS, 'g');
			innerGroup.setAttribute('transform',
				'translate(' + t.tx + ',' + t.ty + ')' +
				((t.angle !== 0) ? ' rotate(' + (t.angle * 180 / Math.PI) + ')' : '') +
				' scale(' + t.sx + ((t.sy !== t.sx) ? ',' + t.sy : '') + ')');

			// Replicates the implicit clipping of pattern content to the tile
			// (overflow is hidden on SVG patterns) so that expanded tiles
			// render exactly like the on-screen pattern, eg. the default
			// hatch stroke is centered on the tile edge and only half of
			// its width is visible
			var tileClipId = clipPrefix + (++clipCounter);
			var tileClip = svgRoot.ownerDocument.createElementNS(svgNS, 'clipPath');
			tileClip.setAttribute('id', tileClipId);

			var tileRect = svgRoot.ownerDocument.createElementNS(svgNS, 'rect');
			tileRect.setAttribute('x', '0');
			tileRect.setAttribute('y', '0');
			tileRect.setAttribute('width', pw);
			tileRect.setAttribute('height', ph);
			tileClip.appendChild(tileRect);

			// Generate tiles by cloning pattern children
			var patternChildren = pattern.childNodes;

			for (var tx = tileMinX; tx < tileMaxX; tx++)
			{
				for (var ty = tileMinY; ty < tileMaxY; ty++)
				{
					var tileGroup = svgRoot.ownerDocument.createElementNS(svgNS, 'g');
					tileGroup.setAttribute('transform',
						'translate(' + (tx * pw) + ',' + (ty * ph) + ')');

					// Evaluated in the tile's user space so the shared
					// rect clips each tile in its local coordinates
					tileGroup.setAttribute('clip-path', 'url(#' + tileClipId + ')');

					for (var c = 0; c < patternChildren.length; c++)
					{
						if (patternChildren[c].nodeType === 1)
						{
							tileGroup.appendChild(patternChildren[c].cloneNode(true));
						}
					}

					innerGroup.appendChild(tileGroup);
				}
			}

			outerGroup.appendChild(innerGroup);

			// Insert defs and group into SVG
			var defs = svgRoot.querySelector('defs');

			if (defs == null)
			{
				defs = svgRoot.ownerDocument.createElementNS(svgNS, 'defs');
				svgRoot.insertBefore(defs, svgRoot.firstChild);
			}

			defs.appendChild(clipPath);
			defs.appendChild(tileClip);

			// Insert the pattern group after the element's parent group
			// to maintain correct stacking order
			el.parentNode.insertBefore(outerGroup, el.nextSibling);

			// Remove the pattern fill from the element. The pattern's
			// transparent regions are truly transparent (the fill color is
			// used as the pattern line color, not as a background).
			el.setAttribute('fill', 'none');
			el.style.fill = '';
		};

		// Main: find all pattern-filled elements and expand them
		var elements = svg.querySelectorAll('[fill^="url("]');

		for (var i = 0; i < elements.length; i++)
		{
			var pattern = resolvePattern(elements[i], svg);

			if (pattern != null)
			{
				expandElement(elements[i], pattern, svg);
			}
		}

		// Also check elements with fill set via style attribute
		var styledElements = svg.querySelectorAll('[style]');

		for (var i = 0; i < styledElements.length; i++)
		{
			var style = styledElements[i].getAttribute('style');

			if (style != null && style.indexOf('url(') !== -1)
			{
				var pattern = resolvePattern(styledElements[i], svg);

				if (pattern != null)
				{
					expandElement(styledElements[i], pattern, svg);
				}
			}
		}
	};

	/**
	 * Allows the given font URL to point at the local filesystem. Only for
	 * URLs that come from the configuration, see Graph.isValidFontUrl.
	 */
	Editor.addAllowedFontUrl = function(url)
	{
		if (typeof url === 'string' && url.length > 0)
		{
			Graph.allowedFontUrls[url] = true;
		}
	};

	/**
	 * Allows the font URLs in a configured font list (customFonts, defaultFonts).
	 */
	Editor.addAllowedFontUrls = function(fonts)
	{
		if (Array.isArray(fonts))
		{
			for (var i = 0; i < fonts.length; i++)
			{
				if (fonts[i] != null && typeof fonts[i] === 'object')
				{
					Editor.addAllowedFontUrl(fonts[i].fontUrl);
				}
			}
		}
	};

	/**
	 * Adds the global fontCss configuration.
	 */
	Editor.configureFontCss = function(fontCss)
	{
		if (fontCss != null)
		{
			Editor.prototype.fontCss = fontCss;

			// The configured font CSS is trusted, so its URLs are allowed
			// even where they point at local files
			var urls = fontCss.split('url(');

			for (var i = 1; i < urls.length; i++)
			{
				var end = urls[i].indexOf(')');

				if (end > 0)
				{
					Editor.addAllowedFontUrl(Editor.trimCssUrl(
						urls[i].substring(0, end)));
				}
			}

			var t = document.getElementsByTagName('script')[0];
			
			if (t != null && t.parentNode != null)
			{
				var s = document.createElement('style');
				s.setAttribute('type', 'text/css');
				s.appendChild(document.createTextNode(fontCss));
				t.parentNode.insertBefore(s, t);
				
				// Preloads fonts where supported
				var parts = fontCss.split('url(');
				
				for (var i = 1; i < parts.length; i++)
				{
				    var idx = parts[i].indexOf(')');
				    var url = Editor.trimCssUrl(parts[i].substring(0, idx));
				    
				    var l = document.createElement('link');
					l.setAttribute('rel', 'preload');
					l.setAttribute('href', url);
					l.setAttribute('as', 'font');
					l.setAttribute('crossorigin', '');
					
				  	t.parentNode.insertBefore(l, t);
				}
			}
		}
	};
			
	/**
	 * Strips leading and trailing quotes and spaces. The ends are found with
	 * loops: [\s"']+$ read a run of spaces inside the string again from each
	 * of its positions, which is quadratic in the run (a font URL with 40,000
	 * spaces from a cell style took 1.3 s in the SVG export with Embed Fonts
	 * and as long in the size estimate of its dialog).
	 */
    Editor.trimCssUrl = function(str)
    {
		var start = 0;
		var end = str.length;

		while (start < end && Editor.cssUrlTrimChar.test(str.charAt(start)))
		{
			start++;
		}

		while (end > start && Editor.cssUrlTrimChar.test(str.charAt(end - 1)))
		{
			end--;
		}

		return str.substring(start, end);
    };

	/**
	 * The characters that trimCssUrl strips: white space and quotes.
	 */
	Editor.cssUrlTrimChar = /[\s"']/;
    
    /**
     * Prefix for URLs that reference Google fonts.
     */
	Editor.GOOGLE_FONTS = 'https://fonts.googleapis.com/css?family=';
     
    /**
     * Prefix for URLs that reference Google fonts with CSS2.
     */
	Editor.GOOGLE_FONTS_CSS2 = 'https://fonts.googleapis.com/css2?family=';
    
	/**
	 * Alphabet for global unique IDs.
	 */
	Editor.GUID_ALPHABET = '0123456789abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ-_';

	/**
	 * Default length for global unique IDs.
	 */
	Editor.GUID_LENGTH = 20;
	
	/**
	 * Default length for global unique IDs.
	 */
	Editor.guid = function(length)
	{
		var len = (length != null) ? length : Editor.GUID_LENGTH;
		var rtn = [];
	  
		for (var i = 0; i < len; i++)
		{
			rtn.push(Editor.GUID_ALPHABET.charAt(Math.floor(Math.random() * Editor.GUID_ALPHABET.length)));
		}

		return rtn.join('');
	};

	/**
	 * Returns a global unique ID from the CSPRNG for values that must not
	 * be guessable, such as realtime channel IDs and keys and cache secrets.
	 * Editor.guid uses Math.random, which is not a CSPRNG. Falls back to
	 * Editor.guid if no CSPRNG is reachable (eg. a page redefined crypto),
	 * where realtime is off for keyed channels (isEncryptionAvailable).
	 */
	Editor.secureGuid = function(length)
	{
		var len = (length != null) ? length : Editor.GUID_LENGTH;

		try
		{
			var bytes = new Uint8Array(len);
			window.crypto.getRandomValues(bytes);
			var rtn = [];

			// Unbiased as the alphabet has 64 characters, a divisor of 256
			for (var i = 0; i < len; i++)
			{
				rtn.push(Editor.GUID_ALPHABET.charAt(bytes[i] % Editor.GUID_ALPHABET.length));
			}

			return rtn.join('');
		}
		catch (e)
		{
			return Editor.guid(len);
		}
	};

	/**
	 * Interval for updating the file status.
	 */
	Editor.updateStatusInterval = 10000;

	/**
	 * Specifies the app name. Default is document.title.
	 */
	Editor.prototype.appName = 'draw.io';
		
	/**
	 * Known file types.
	 */
	Editor.prototype.diagramFileTypes = [
		{description: 'diagramXmlDesc', extension: 'drawio', mimeType: 'text/xml'},
		{description: 'diagramPngDesc', extension: 'png', mimeType: 'image/png'},
		{description: 'diagramSvgDesc', extension: 'svg', mimeType: 'image/svg'},
		{description: 'diagramHtmlDesc', extension: 'html', mimeType: 'text/html'}];
	
	/**
	 * Known file types.
	 */
	Editor.prototype.libraryFileTypes = [{description: 'Library (.drawiolib, .xml)', extensions: ['drawiolib', 'xml']}];
 
	/**
	 * Additional help text for special file extensions.
	 */
	Editor.prototype.fileExtensions = [
		{ext: 'html', title: 'filetypeHtml'},
		{ext: 'png', title: 'filetypePng'},
		{ext: 'svg', title: 'filetypeSvg'}];
	
	/**
	 * General timeout is 25 seconds.
	 */
	Editor.prototype.timeout = 25000;
	
	/**
	 * AI backend timeout in seconds.
	 */
	Editor.prototype.generateTimeout = 90000;
	
	/**
	 * Executes the first step for connecting to Google Drive.
	 */
	Editor.prototype.editButtonLink = (urlParams['edit'] != null) ? decodeURIComponent(urlParams['edit']) : null;

	/**
	 * Specifies if img.crossOrigin is supported.
	 */
	Editor.prototype.crossOriginImages = true;
	
	/**
	 * Adds support for old stylesheets and compressed files
	 */
	var editorSetGraphXml = Editor.prototype.setGraphXml;
	Editor.prototype.setGraphXml = function(node)
	{
		node = (node != null && node.nodeName != 'mxlibrary') ? this.extractGraphModel(node) : null;

		if (node != null)
		{
			// Checks for parser errors
			var cause = Editor.extractParserError(node, mxResources.get('invalidOrMissingFile'));

			if (cause)
			{
				EditorUi.debug('Editor.setGraphXml ParserError', [this],
					'node', [node], 'cause', [cause]);

				throw new Error(mxResources.get('notADiagramFile') + ' (' + cause + ')');
			}
			else if (node.nodeName == 'mxGraphModel')
			{
				var style = node.getAttribute('style') || 'default-style2';
				
				// Decodes the style if required
				if (urlParams['embed'] != '1' && (style == null || style == ''))
				{
					var node2 = (this.graph.themes != null) ?
						this.graph.themes['default-old'] :
						mxUtils.load(STYLE_PATH + '/default-old.xml').getDocumentElement();
				    
				    if (node2 != null)
				    {
				    	var dec2 = new mxCodec(node2.ownerDocument);
				    	dec2.decode(node2, this.graph.getStylesheet());
				    }
				}
				else if (style != this.graph.currentStyle)
				{
				    var node2 = (this.graph.themes != null) ?
						this.graph.themes[style] :
						mxUtils.load(STYLE_PATH + '/' + style + '.xml').getDocumentElement()
				    
				    if (node2 != null)
				    {
				    	var dec2 = new mxCodec(node2.ownerDocument);
				    	dec2.decode(node2, this.graph.getStylesheet());
				    }
				}
	
				this.graph.currentStyle = style;
				this.graph.mathEnabled = (urlParams['math'] == '1' || node.getAttribute('math') == '1');
				this.graph.setAdaptiveColors(node.getAttribute('adaptiveColors'));
				
				var bgImg = node.getAttribute('backgroundImage');
				
				if (bgImg != null)
				{
					this.graph.setBackgroundImage(this.graph.parseBackgroundImage(bgImg));
				}
				else
				{
					this.graph.setBackgroundImage(null);
				}
				
				this.graph.setShadowVisible(node.getAttribute('shadow') == '1', false);
				
				var extFonts = node.getAttribute('extFonts');
				
				if (extFonts)
				{
					try
					{
						extFonts = extFonts.split('|').map(function(ef)
						{
							var parts = ef.split('^');
							return {name: parts[0], url: parts[1]};
						});
						
						for (var i = 0; i < extFonts.length; i++)
						{
							this.graph.addExtFont(extFonts[i].name, extFonts[i].url);
						}
					}
					catch(e)
					{
						console.log('ExtFonts format error: ' + e.message);
					}
				}
				else if (this.graph.extFonts != null && this.graph.extFonts.length > 0)
				{
					this.graph.extFonts = [];
				}
			}
	
			// Calls updateGraphComponents
			editorSetGraphXml.apply(this, arguments);
		}
		else
		{
			throw { 
			    message: mxResources.get('notADiagramFile') || 'Invalid data',
			    toString: function() { return this.message; }
			};
		}
	};

	/**
	 * Adds persistent style to file
	 */
	var editorGetGraphXml = Editor.prototype.getGraphXml;	
	Editor.prototype.getGraphXml = function(ignoreSelection, resolveReferences)
	{
		ignoreSelection = (ignoreSelection != null) ? ignoreSelection : true;
		var node = editorGetGraphXml.apply(this, arguments);
		
		// Adds the current style
		if (this.graph.currentStyle != null && this.graph.currentStyle != 'default-style2')
		{
			node.setAttribute('style', this.graph.currentStyle);
		}

		var bgImg = this.graph.getBackgroundImageObject(
			this.graph.backgroundImage,
			resolveReferences);
		
		// Adds the background image
		if (bgImg != null)
		{
			node.setAttribute('backgroundImage', JSON.stringify(bgImg));
		}
		
		node.setAttribute('math', (this.graph.mathEnabled) ? '1' : '0');
		node.setAttribute('shadow', (this.graph.shadowVisible) ? '1' : '0');

		if (this.graph.adaptiveColors != null)
		{
			node.setAttribute('adaptiveColors', this.graph.adaptiveColors);
		}
		else
		{
			node.removeAttribute('adaptiveColors');
		}
		
		if (this.graph.extFonts != null && this.graph.extFonts.length > 0)
		{
			var strExtFonts = this.graph.extFonts.map(function(ef)
			{
				return ef.name + '^' + ef.url;
			});
			
			node.setAttribute('extFonts', strExtFonts.join('|'));
		}
		
		return node;
	};
	
	/**
	 * Helper function to extract the graph model XML node.
	 */
	Editor.prototype.isDataSvg = function(svg)
	{
		try
		{
			var svgRoot = mxUtils.parseXml(svg).documentElement;
			var tmp = svgRoot.getAttribute('content');
			
			if (tmp != null)
			{
				if (tmp != null && tmp.charAt(0) != '<' && tmp.charAt(0) != '%')
				{
					tmp = unescape((window.atob) ? atob(tmp) : Base64.decode(cont, tmp));
				}
				
				if (tmp != null && tmp.charAt(0) == '%')
				{
					tmp = decodeURIComponent(tmp);
				}
				
				if (tmp != null && tmp.length > 0)
				{
					var node = mxUtils.parseXml(tmp).documentElement;
					
					return node.nodeName == 'mxfile' || node.nodeName == 'mxGraphModel';
				}
			}
		}
		catch (e)
		{
			// ignore
		}
		
		return false;
	};
	
	/**
	 * Helper function to extract the graph model XML node.
	 */
	Editor.prototype.extractGraphModel = function(node, allowMxFile, checked)
	{
		return Editor.extractGraphModel.apply(this, arguments);
	};
	
	/**
	 * Overrides reset graph.
	 */
	var editorResetGraph = Editor.prototype.resetGraph;	
	Editor.prototype.resetGraph = function()
	{
		this.graph.mathEnabled = (urlParams['math'] == '1');
		this.graph.setAdaptiveColors(null);
		this.graph.view.x0 = null;
		this.graph.view.y0 = null;

		editorResetGraph.apply(this, arguments);
	};

	/**
	 * Initializes math typesetting. The code is loaded when math is first
	 * typeset (see Editor.loadMath). It uses its own global, DrawioMathJax,
	 * for its configuration and API instead of MathJax, so a MathJax that the
	 * page loads itself (viewer and embed) is never used or changed.
	 */
	Editor.initMath = function(src, config)
	{
		if (typeof window.DrawioMathJax === 'undefined')
		{
			// drawio-mathjax.min.js is a single file with everything for SVG
			// output preloaded (see etc/mathjax)
			src = (src != null) ? src : DRAW_MATH_URL + '/drawio-mathjax.min.js';

			// Containers to typeset once the bundle has loaded
			Editor.mathJaxQueue = [];

			Editor.doMathJaxRender = function(container)
			{
				// Disables automatic line breaking for inline math to
				// avoid unwanted breaks in narrow label containers
				if (DrawioMathJax.startup != null && DrawioMathJax.startup.output != null &&
					DrawioMathJax.startup.output.options != null &&
					DrawioMathJax.startup.output.options.linebreaks != null)
				{
					DrawioMathJax.startup.output.options.linebreaks.inline = false;
				}

				// Synchronous: the bundle contains every component and restarts
				// without a retry (see etc/mathjax)
				try
				{
					DrawioMathJax.typesetClear([container]);
					DrawioMathJax.typeset([container]);
				}
				catch (e)
				{
					DrawioMathJax.typesetClear([container]);

					if (window.console != null)
					{
						console.log('Error in MathJax.typeset: ' + e.toString());
					}
				}

				Editor.onMathJaxDone();
			};
			
			window.DrawioMathJax = (config != null) ? config :
			{
				options:
				{
					skipHtmlTags: {'[+]': ['text']},
					ignoreHtmlClass: 'geDisableMathJax'
				},
				loader:
				{
					load: ['output/svg', 'input/tex', 'input/asciimath',
						'ui/safe', '[tex]/html'],
					paths: {
						'fonts': DRAW_MATH_URL + '/fonts'
					}
				},
				output: {
					font: 'mathjax-tex'
				},
				startup:
				{
					pageReady: function()
					{
						// Typesets what was requested while the bundle was loading
						var queue = Editor.mathJaxQueue;
						Editor.mathJaxQueue = [];

						for (var i = 0; i < queue.length; i++)
						{
							Editor.doMathJaxRender(queue[i]);
						}

						mathReady();
					}
				}
			};

			// The bundle is only loaded when math is first typeset, so pages
			// without math never load it
			var loading = false;
			var failed = false;
			var callbacks = [];

			// Calls the functions that wait for the bundle, also if it could
			// not be loaded
			var mathReady = function()
			{
				var fns = callbacks;
				callbacks = [];

				for (var i = 0; i < fns.length; i++)
				{
					fns[i]();
				}
			};

			// Loads the bundle if it is not loaded. The optional callback is
			// called once math can be typeset, or if the bundle cannot be loaded.
			Editor.loadMath = function(callback)
			{
				if (callback != null)
				{
					if (failed || (typeof DrawioMathJax !== 'undefined' &&
						typeof DrawioMathJax.typeset === 'function'))
					{
						callback();
					}
					else
					{
						callbacks.push(callback);
					}
				}

				if (!loading)
				{
					loading = true;

					var tags = document.getElementsByTagName('script');

					if (tags != null && tags.length > 0)
					{
						var s = document.createElement('script');
						s.setAttribute('type', 'text/javascript');
						s.setAttribute('src', src);

						// Shows the queued containers without typesetting if the
						// bundle cannot be loaded, e.g. offline without a cache
						s.onerror = function()
						{
							failed = true;
							var queue = Editor.mathJaxQueue;
							Editor.mathJaxQueue = [];

							for (var i = 0; i < queue.length; i++)
							{
								Editor.onMathJaxDone();
							}

							mathReady();
						};

						tags[0].parentNode.appendChild(s);
					}
				}
			};

			// Typesets now or, while the bundle is loading, when it has loaded
			Editor.MathJaxRender = function(container)
			{
				if (typeof DrawioMathJax !== 'undefined' && typeof DrawioMathJax.typeset === 'function')
				{
					Editor.doMathJaxRender(container);
				}
				else if (failed)
				{
					Editor.onMathJaxDone();
				}
				else
				{
					Editor.mathJaxQueue.push(container);
					Editor.loadMath();
				}
			};

			// Graphs of the editors whose label bounds are refreshed after
			// MathJax has typeset (see Editor.prototype.init and destroy)
			Editor.mathGraphs = [];

			// Adds global MathJax render callback. Hook for listeners.
			Editor.onMathJaxDone = function()
			{
				// Refreshes cached label bounds after MathJax has typeset, so
				// view bounds (used for export/scrollbars) reflect the rendered
				// math size rather than the raw formula text size.
				if (Editor.mathOutputSize)
				{
					var graphs = Editor.mathGraphs.slice();

					for (var i = 0; i < graphs.length; i++)
					{
						if (graphs[i].mathEnabled)
						{
							graphs[i].refreshMathBounds();

							if (graphs[i].container != null)
							{
								graphs[i].container.style.visibility = '';
							}
						}
					}
				}
			};

			// Destroyed editors no longer refresh their graphs
			var editorDestroy = Editor.prototype.destroy;

			Editor.prototype.destroy = function()
			{
				mxUtils.remove(this.graph, Editor.mathGraphs);
				editorDestroy.apply(this, arguments);
			};

			// Updates math typesetting after changes
			var editorInit = Editor.prototype.init;
			
			Editor.prototype.init = function()
			{
				editorInit.apply(this, arguments);

				var renderMath = mxUtils.bind(this, function(sender, evt)
				{
					if (this.graph.container != null &&
						this.graph.mathEnabled)
					{
						// Hides container until typeset completes to avoid
						// showing the raw formula source. For a synchronous
						// typeset, hide and show happen in the same tick.
						if (Editor.mathOutputSize)
						{
							this.graph.container.style.visibility = 'hidden';
						}

						Editor.MathJaxRender(this.graph.container);
					}
					else if (this.graph.container != null &&
						Editor.mathJaxQueue != null)
					{
						// Cancels typesetting that waits for MathJax if math was
						// disabled in the meantime, eg. after switching to a page
						// without math, and shows the container again
						var queued = false;

						for (var i = Editor.mathJaxQueue.length - 1; i >= 0; i--)
						{
							if (Editor.mathJaxQueue[i] == this.graph.container)
							{
								Editor.mathJaxQueue.splice(i, 1);
								queued = true;
							}
						}

						if (queued && Editor.mathOutputSize)
						{
							this.graph.container.style.visibility = '';
						}
					}
				});

				this.graph.model.addListener(mxEvent.CHANGE, renderMath);
				this.graph.addListener(mxEvent.REFRESH, renderMath);

				// Typesets math in tooltips if math is enabled. The tooltip
				// markup is sanitized before it is shown (convertValueToTooltip
				// uses Graph.sanitizeHtml and metadata tooltips are escaped),
				// so this typesets the same kind of content as labels.
				var tooltipHandler = this.graph.tooltipHandler;

				if (tooltipHandler != null)
				{
					var tooltipGraph = this.graph;
					var tooltipHandlerShow = tooltipHandler.show;

					tooltipHandler.show = function()
					{
						tooltipHandlerShow.apply(this, arguments);

						if (tooltipGraph.mathEnabled && this.div != null &&
							this.div.style.visibility != 'hidden' &&
							Editor.containsMath(mxUtils.getTextContent(this.div)))
						{
							Editor.MathJaxRender(this.div);

							// Keeps the tooltip inside the page if the typesetting
							// was synchronous and changed the size of the tooltip
							mxUtils.fit(this.div);
						}
					};
				}

				// Refreshes the label bounds after MathJax has typeset (see
				// Editor.onMathJaxDone)
				Editor.mathGraphs.push(this.graph);
			};
		}
	};

	/**
	 * Adds the source of every typeset formula in the given container as
	 * invisible text over the formula, so that math can be selected, searched
	 * and copied in PDF output. The SVG output draws glyphs as paths, which
	 * leaves formulas out of the text of a PDF. The text is the formula as typed
	 * including its delimiters, on the baseline of the formula and stretched to
	 * the width of the formula. It is nearly transparent rather than hidden,
	 * which keeps it selectable. The alpha is not 0 as older Chrome versions
	 * (eg. 128 in the export server, still 136) leave fully transparent text
	 * out of the PDF.
	 *
	 * The text is HTML in a foreignObject at a font size of 16px, scaled to
	 * the size of the formula with a transform. Chrome writes SVG text, and
	 * HTML text at the font size of the viewBox units (1000 per em) under the
	 * small scale of the viewBox, as one text run per glyph, which macOS
	 * Preview breaks into lines at glyphs above or below the others (eg. _ and
	 * `). The foreignObject is painted with the formula, so that the source
	 * keeps its place in the surrounding text, which it would not as a
	 * transformed HTML element outside of the SVG.
	 *
	 * The role img that MathJax puts on the SVG is removed, as Chrome writes
	 * tagged PDFs and leaves the content of an image out of the text
	 * structure, which is what macOS Preview selects and searches. Only used
	 * for PDF export and print, where nothing else needs the formula for
	 * selection. The source is added as a text node, so it cannot inject
	 * markup.
	 */
	Editor.addMathTextLayer = function(container, mathJax)
	{
		mathJax = (mathJax != null) ? mathJax :
			((typeof DrawioMathJax !== 'undefined') ? DrawioMathJax : null);

		var doc = (mathJax != null && mathJax.startup != null) ?
			mathJax.startup.document : null;

		if (container == null || doc == null ||
			typeof doc.getMathItemsWithin !== 'function')
		{
			return;
		}

		var items = doc.getMathItemsWithin(container);
		var layers = [];

		for (var i = 0; i < items.length; i++)
		{
			var item = items[i];
			var svg = (item.typesetRoot != null) ? item.typesetRoot.firstChild : null;
			var source = ((item.start != null && item.start.delim != null) ? item.start.delim : '') +
				((item.math != null) ? item.math : '') +
				((item.end != null && item.end.delim != null) ? item.end.delim : '');
			source = source.replace(/\s+/g, ' ').trim();

			// Skips output that is not a single SVG and formulas that have a layer
			if (svg != null && svg.nodeName.toLowerCase() == 'svg' &&
				svg.viewBox != null && svg.viewBox.baseVal != null &&
				svg.viewBox.baseVal.width > 0 && source.length > 0 &&
				!(svg.lastChild != null && svg.lastChild.nodeName.toLowerCase() == 'foreignobject' &&
				svg.lastChild.getAttribute('class') == 'geMathSource'))
			{
				// The viewBox has the baseline at 0 and 1000 units per em of
				// the math, which is scaled relative to the surrounding text.
				// Units of the foreignObject are 16px per em of the surrounding
				// text.
				var vb = svg.viewBox.baseVal;
				var scale = (item.metrics != null && item.metrics.scale > 0) ?
					item.metrics.scale : 1;
				var units = 1000 / scale / 16;
				var ownerDoc = svg.ownerDocument;

				var fo = ownerDoc.createElementNS(mxConstants.NS_SVG, 'foreignObject');
				fo.setAttribute('class', 'geMathSource');
				fo.setAttribute('y', vb.y / units);
				fo.setAttribute('width', vb.width / units);
				fo.setAttribute('height', vb.height / units);
				fo.style.overflow = 'visible';

				// Resets the inherited text styles that would show the text
				// or position each glyph separately
				var div = ownerDoc.createElement('div');
				div.style.cssText = 'font-size:16px;line-height:0;white-space:pre;' +
					'color:rgba(0,0,0,0.002);text-shadow:none;letter-spacing:normal;' +
					'word-spacing:normal;text-transform:none;text-align:left;direction:ltr;';

				// Empty inline block with its bottom on the baseline of the
				// text, as high as the formula above its baseline
				var strut = ownerDoc.createElement('span');
				strut.style.display = 'inline-block';
				strut.style.height = Math.max(0, -vb.y / units) + 'px';
				div.appendChild(strut);

				var text = ownerDoc.createElement('span');
				mxUtils.write(text, source);
				div.appendChild(text);
				fo.appendChild(div);
				svg.appendChild(fo);

				layers.push({svg: svg, fo: fo, text: text, vb: vb, units: units});
			}
		}

		// Measures after all layers were added for a single layout
		for (var i = 0; i < layers.length; i++)
		{
			var layer = layers[i];
			var textWidth = layer.text.offsetWidth;

			if (textWidth > 0)
			{
				layer.fo.setAttribute('width', textWidth);
				layer.fo.setAttribute('transform', 'translate(' + layer.vb.x + ',0)' +
					'scale(' + (layer.vb.width / textWidth) + ',' + layer.units + ')');
				layer.svg.removeAttribute('role');
			}
			else
			{
				layer.fo.parentNode.removeChild(layer.fo);
			}
		}
	};

	/**
	 * Returns true if the given label contains TeX or AsciiMath delimiters
	 * that MathJax would typeset.
	 */
	Editor.containsMath = function(text)
	{
		return text != null && (text.indexOf('$') >= 0 ||
			text.indexOf('\\(') >= 0 || text.indexOf('\\[') >= 0 ||
			text.indexOf('\\begin{') >= 0 || text.indexOf('`') >= 0);
	};

	// Overrides autosize so that labels with math are measured after MathJax
	// has typeset them, rather than measuring the raw formula source.
	(function()
	{
		var graphGetPreferredSizeForCell = Graph.prototype.getPreferredSizeForCell;
		var measureDiv = null;

		Graph.prototype.getPreferredSizeForCell = function(cell, w, gridEnabled)
		{
			if (!Editor.mathOutputSize || !this.mathEnabled ||
				typeof DrawioMathJax === 'undefined' ||
				typeof DrawioMathJax.typeset !== 'function' || this.model.isEdge(cell))
			{
				return graphGetPreferredSizeForCell.apply(this, arguments);
			}

			var state = this.view.createState(cell);
			var label = (state != null) ? this.cellRenderer.getLabelValue(state) : null;

			if (label == null || label.length === 0 || !Editor.containsMath(label))
			{
				return graphGetPreferredSizeForCell.apply(this, arguments);
			}

			var origGetSizeForString = mxUtils.getSizeForString;

			mxUtils.getSizeForString = function(text, fontSize, fontFamily, textWidth, fontStyle)
			{
				if (measureDiv == null)
				{
					measureDiv = document.createElement('div');
					measureDiv.style.cssText = 'position:absolute;visibility:hidden;' +
						'left:-10000px;top:-10000px;display:inline-block;';
					document.body.appendChild(measureDiv);
				}

				measureDiv.style.fontSize = fontSize + 'px';
				measureDiv.style.fontFamily = fontFamily;
				measureDiv.style.fontWeight = ((fontStyle & mxConstants.FONT_BOLD) ==
					mxConstants.FONT_BOLD) ? 'bold' : '';
				measureDiv.style.fontStyle = ((fontStyle & mxConstants.FONT_ITALIC) ==
					mxConstants.FONT_ITALIC) ? 'italic' : '';

				if (textWidth != null && textWidth > 0)
				{
					measureDiv.style.width = textWidth + 'px';
					measureDiv.style.whiteSpace = 'normal';
				}
				else
				{
					measureDiv.style.width = '';
					measureDiv.style.whiteSpace = 'nowrap';
				}

				// Clears MathJax state attached by previous typeset
				DrawioMathJax.typesetClear([measureDiv]);
				measureDiv.innerHTML = Graph.scopeHtmlStyles(Graph.sanitizeHtml(text));

				try
				{
					DrawioMathJax.typeset([measureDiv]);
					var rect = measureDiv.getBoundingClientRect();
					return new mxRectangle(0, 0, rect.width, rect.height);
				}
				catch (e)
				{
					// Falls back to text measurement if typesetting fails
					return origGetSizeForString.apply(this, arguments);
				}
				finally
				{
					// Removes the label after measuring, as the element stays in
					// the page, where an element of the label with a fixed
					// position and visibility:visible would cover the page (see
					// mxUtils.getSizeForString)
					try
					{
						DrawioMathJax.typesetClear([measureDiv]);
					}
					catch (e)
					{
						// ignore
					}

					measureDiv.innerHTML = '';
				}
			};

			try
			{
				return graphGetPreferredSizeForCell.apply(this, arguments);
			}
			finally
			{
				mxUtils.getSizeForString = origGetSizeForString;
			}
		};
	})();

	/**
	 * Updates the size of the autosize vertices with math in their label,
	 * whose size depends on whether the formula or its source is shown, eg.
	 * when math typesetting is turned on or off. Turning math on needs the
	 * MathJax bundle to measure the formulas (see Editor.loadMath).
	 */
	Graph.prototype.updateMathCellSizes = function()
	{
		if (Editor.mathOutputSize)
		{
			var model = this.model;
			var cells = model.filterDescendants(mxUtils.bind(this, function(cell)
			{
				return model.isVertex(cell) && model.getChildCount(cell) == 0 &&
					this.isAutoSizeCell(cell) && Editor.containsMath(this.getLabel(cell));
			}));

			model.beginUpdate();
			try
			{
				for (var i = 0; i < cells.length; i++)
				{
					this.updateCellSize(cells[i]);
				}
			}
			finally
			{
				model.endUpdate();
			}
		}
	};

	/**
	 * Re-reads the rendered DOM size of every label that contains math so the
	 * view's bounding box reflects MathJax's rendered output instead of the raw
	 * formula source. Cell geometry is not modified. No-op when nothing math-y
	 * is in the diagram.
	 */
	Graph.prototype.refreshMathBounds = function()
	{
		if (!Editor.mathOutputSize || !this.mathEnabled)
		{
			return;
		}

		var view = this.view;
		var hasMath = false;

		view.states.visit(mxUtils.bind(this, function(key, state)
		{
			if (state == null || state.text == null)
			{
				return;
			}

			var label = this.cellRenderer.getLabelValue(state);

			if (typeof label === 'string' && Editor.containsMath(label))
			{
				state.text.updateBoundingBox();
				hasMath = true;
			}
		}));

		if (!hasMath)
		{
			return;
		}

		var rootCell = (view.currentRoot != null) ? view.currentRoot : this.model.getRoot();
		var rootState = view.getState(rootCell);

		if (rootState != null)
		{
			var bounds = view.getBoundingBox(rootState, true, false);
			view.setGraphBounds((bounds != null) ? bounds : view.getEmptyBounds());
			this.sizeDidChange();
		}

		this.fireEvent(new mxEventObject('mathRefreshed'));
	};

	// Re-runs initial fit-to-window after MathJax has typeset, so the fit uses
	// the rendered math bounds rather than the (still wrong) raw-text bounds
	// that were available at file-load time.
	(function()
	{
		var editorUiInitialFitDiagram = EditorUi.prototype.initialFitDiagram;

		EditorUi.prototype.initialFitDiagram = function(maxScale)
		{
			editorUiInitialFitDiagram.apply(this, arguments);

			var graph = this.editor.graph;

			if (!Editor.mathOutputSize || graph == null || !graph.mathEnabled)
			{
				return;
			}

			var args = arguments;
			var ui = this;
			var fired = false;

			// Registers the mathRefreshed listener synchronously so it captures
			// the typeset that follows. Once MathJax has loaded it typesets
			// synchronously inside the same dispatch as initialFitDiagram
			// (pageSelected fires from change.execute, then edit.notify fires
			// CHANGE → renderMath → typeset → mathRefreshed), so a deferred
			// registration would miss the event.
			var listener = function()
			{
				if (fired)
				{
					return;
				}

				fired = true;
				graph.removeListener(listener);

				// Reset to "fresh-load" defaults (scale=1, default scroll)
				// so that re-running initialFitDiagram with zoomOutOnly=true
				// either no-ops cleanly (matching a no-math page's fresh
				// state) or zooms out as needed for oversized content.
				graph.zoomTo(1);
				ui.resetScrollbars();

				editorUiInitialFitDiagram.apply(ui, args);
			};

			graph.addListener('mathRefreshed', listener);

			// Defers a cleanup check to a microtask so the listener doesn't
			// leak when MathJax is unavailable or the diagram contains no math
			// to typeset (mathRefreshed never fires in that case). Only a
			// typeset waiting for MathJax to load is still pending.
			Promise.resolve().then(function()
			{
				if (fired)
				{
					return;
				}

				var pending = (typeof DrawioMathJax === 'undefined') ||
					(typeof DrawioMathJax.typeset !== 'function') ||
					(Editor.mathJaxQueue != null && Editor.mathJaxQueue.length > 0);

				if (!pending)
				{
					graph.removeListener(listener);
				}
			});
		};
	})();

	/**
	 * Parses line of CSV values according to RFC 4180.
	 */
	Editor.prototype.csvToArray = function(text)
	{
		if (text.length > 0)
		{
			var p = '', row = [''], i = 0, s = !0, l;

			for (l of text)
			{
				if ('"' === l)
				{
					if (s && l === p)
					{
						row[i] += l;
					}

					s = !s;
				}
				else if (',' === l && s)
				{
					l = row[++i] = '';
				}
				else
				{
					row[i] += l;
				}

				p = l;
			}
			
			return row;
		}
		else
		{
			return [];
		}
	};

	/**
	 * Route on icons.diagrams.net that redirects image URLs on
	 * cdn*.iconfinder.com to the same or a similar icon in the icon cache,
	 * which has CORS, and other icons back to Iconfinder (icon-search2
	 * worker). Set to null to load these images from Iconfinder. Lockdown and
	 * stealth mode send no requests to draw.io servers.
	 */
	Editor.iconfinderCacheUrl = (urlParams['lockdown'] != '1' &&
		urlParams['stealth'] != '1') ?
		'https://icons.diagrams.net/iconfinder/data/icons/' : null;

	/**
	 * Returns the URL of the icon cache route for the given image URL on
	 * Iconfinder, otherwise the given URL. The cell style keeps the original
	 * URL. Paths with malformed escapes, empty or dot segments, backslashes or
	 * control characters (browsers drop tabs and newlines in URLs) are not
	 * rewritten.
	 */
	Editor.getIconfinderCacheUrl = function(url)
	{
		if (Editor.iconfinderCacheUrl != null && typeof url === 'string' &&
			url.indexOf('.iconfinder.com/data/icons/') > 0)
		{
			var match = /^https?:\/\/cdn[0-5]?\.iconfinder\.com\/data\/icons\/([^\/?#]+\/[^?#]+)$/.exec(url);

			if (match != null)
			{
				var path = null;

				try
				{
					path = decodeURIComponent(match[1]);
				}
				catch (e)
				{
					// Malformed escapes are not rewritten
				}

				if (path != null && !/(^|\/)\.{0,2}(\/|$)/.test(path) &&
					!/[\\\x00-\x1f\x7f]/.test(path))
				{
					url = Editor.iconfinderCacheUrl + match[1];
				}
			}
		}

		return url;
	};

	/**
	 * Folder of the images of the old Arista template in the icon cache: the
	 * same files as jgraph.github.io/drawio-libs/libs/arista/, which Confluence
	 * Cloud does not allow. Set to null to load them from jgraph.github.io.
	 * Lockdown and stealth mode send no requests to draw.io servers.
	 */
	Editor.aristaCacheUrl = (urlParams['lockdown'] != '1' &&
		urlParams['stealth'] != '1') ?
		'https://icons.diagrams.net/assets/arista/1/' : null;

	/**
	 * Returns the URL in the icon cache for the given image URL of the old
	 * Arista template, otherwise the given URL. Only a plain SVG file name
	 * directly in the folder is rewritten.
	 */
	Editor.getAristaCacheUrl = function(url)
	{
		if (Editor.aristaCacheUrl != null && typeof url === 'string' &&
			url.indexOf('jgraph.github.io/drawio-libs/libs/arista/') > 0)
		{
			var match = /^https?:\/\/jgraph\.github\.io\/drawio-libs\/libs\/arista\/([A-Za-z0-9_\-.]+\.svg)$/.exec(url);

			if (match != null)
			{
				url = Editor.aristaCacheUrl + match[1];
			}
		}

		return url;
	};

	/**
	 * Returns the URL in the icon cache for the given image URL on Iconfinder or
	 * of the old Arista template, otherwise the given URL.
	 */
	Editor.getIconCacheUrl = function(url)
	{
		return Editor.getAristaCacheUrl(Editor.getIconfinderCacheUrl(url));
	};

	/**
	 * Most characters of the link of getCreateLink. A copy with a longer link
	 * opens as the copy of editAsNew with keepHash, whose diagram is not in
	 * the URL (see editAsCreateLink). The limit leaves room under the URL
	 * limits of Chrome (2 MB) and Firefox (1 MB), as App.maxKeptHashLength.
	 */
	Editor.maxCreateLinkLength = 500000;

	/**
	 * Returns the link that opens the given XML in the editor as Open in
	 * draw.io of the MCP viewer (generateDrawioEditUrl in drawio-mcp): the
	 * editor of getEditBlankUrl with the hash #create= and the object
	 * {type: 'xml', compressed: true, data, effect} (Graph.compress). The
	 * optional title is the name of the file (filename), pageId the page
	 * shown (page-id) and effect the effect of the editor (pop, see
	 * App.popInCells). The editor keeps this hash after the load
	 * (App.executeCreateObject), so that a refresh shows the diagram again
	 * with the effect. Returns null if the XML cannot be compressed or encoded
	 * or the link is longer than Editor.maxCreateLinkLength.
	 */
	Editor.prototype.getCreateLink = function(xml, title, pageId, effect)
	{
		var link = null;

		// A text that cannot be encoded (eg. a lone surrogate, which
		// encodeURIComponent rejects) has no link, and the copy opens instead
		try
		{
			var data = (typeof pako !== 'undefined' && xml != null &&
				xml.length > 0) ? Graph.compress(xml) : null;

			if (data != null)
			{
				var obj = {type: 'xml', compressed: true, data: data};

				if (effect != null)
				{
					obj.effect = effect;
				}

				if (title != null)
				{
					obj.filename = title;
				}

				var p = [];

				// As editAsNew: the theme of the viewer and the page shown (both
				// encoded, so that a parameter of the viewer adds no other)
				if (urlParams['ui'] != null)
				{
					p.push('ui=' + encodeURIComponent(urlParams['ui']));
				}

				if (pageId != null)
				{
					p.push('page-id=' + encodeURIComponent(pageId));
				}

				link = this.getEditBlankUrl((p.length > 0) ? '?' + p.join('&') : '') +
					'#create=' + encodeURIComponent(JSON.stringify(obj));
			}
		}
		catch (e)
		{
			link = null;
		}

		return (link != null && link.length <= Editor.maxCreateLinkLength) ? link : null;
	};

	/**
	 * Opens a copy of the given XML in a new editor window with the link of
	 * getCreateLink (the copies of the new lightbox and viewer, driver, 20
	 * December 2026), so that the editor shows the effect and a refresh shows
	 * the diagram with the effect again. Where there is no such link (a long
	 * diagram), the copy of editAsNew with keepHash opens, which keeps the
	 * diagram in the session of the tab of the editor until its first change.
	 */
	Editor.prototype.editAsCreateLink = function(xml, title, pageId, effect)
	{
		var link = this.getCreateLink(xml, title, pageId, effect);

		if (link != null)
		{
			this.graph.openLink(link);
		}
		else
		{
			this.editAsNew(xml, title, null, pageId, effect, true);
		}
	};

	/**
	 * Returns an URL that is proxied if the given URL is blocked. Uses
	 * direct URL if no CSP is used as proxy blocks unknown text content.
	 */
	Editor.prototype.getProxiedUrl = function(url)
	{
		if ((/test\.draw\.io$/.test(window.location.hostname) ||
			/app\.diagrams\.net$/.test(window.location.hostname)) &&
			!this.isCorsEnabledForUrl(url))
		{
			var isVisioFilename = EditorUi.isVisioFilename(url);
			var binary = /\.png$/i.test(url) || /\.pdf$/i.test(url);
			var base64 = binary || isVisioFilename;
			var nocache = 't=' + new Date().getTime();
			url = PROXY_URL + '?url=' + encodeURIComponent(url) +
				'&' + nocache + ((base64) ? '&base64=1' : '');
		}

		return url;
	};

	/**
	 * Returns true if the given URL is known to have CORS headers and is
	 * allowed by CSP.
	 */
	Editor.prototype.isCorsEnabledForUrl = function(url)
	{
		// Disables proxy for desktop and chrome app as it is served locally
		if (mxClient.IS_CHROMEAPP || EditorUi.isElectronApp)
		{
			return true;
		}
		
		// Does not use proxy for same domain
		if (url.substring(0, window.location.origin.length) == window.location.origin)
		{
			return true;
		}

		// Blocked by CSP in production but allowed for hosted deployment
		if (urlParams['cors'] != null && this.corsRegExp == null)
		{
			this.corsRegExp = new RegExp(decodeURIComponent(urlParams['cors']));
		}
		
		// Iconfinder images have CORS headers (only its 404s lack them), but the
		// CSP does not allow Iconfinder: its image URLs are loaded from the icon
		// cache (Editor.getIconfinderCacheUrl) or through the proxy
		return (this.corsRegExp != null && this.corsRegExp.test(url)) ||
			url.substring(0, 34) === 'https://raw.githubusercontent.com/' ||
			url.substring(0, 27) === 'https://icons.diagrams.net/' ||
			url.substring(0, 29) === 'https://fonts.googleapis.com/' ||
			url.substring(0, 26) === 'https://fonts.gstatic.com/';
	};

	/**
	 * Converts all images in the SVG output to data URIs for immediate rendering
	 */
	Editor.prototype.createImageUrlConverter = function()
	{
		var converter = new mxUrlConverter();
		converter.updateBaseUrl();

		// Extends convert to avoid CORS using an image proxy server where needed
		var convert = converter.convert;
		var self = this;
		
		converter.convert = function(src)
		{
			if (src != null && navigator.onLine)
			{
				var remote = src.substring(0, 7) == 'http://' || src.substring(0, 8) == 'https://';
				
				if (remote && src.substring(0, converter.baseUrl.length) != converter.baseUrl &&
						(!self.crossOriginImages || !self.isCorsEnabledForUrl(src)))
				{
					src = PROXY_URL + '?url=' + encodeURIComponent(src);
				}
				else if (src.substring(0, 19) != 'chrome-extension://')
				{
					src = convert.apply(this, arguments);
				}
			}
			
			return src;
		};
		
		return converter;
	};

	/**
	 * 
	 */
	Editor.createSvgDataUri = function(svg)
	{
		return 'data:image/svg+xml;base64,' + btoa(unescape(encodeURIComponent(svg)));
	};

	/**
	 * Returns true if the given URL, resolved against the page, is an http or
	 * https URL.
	 */
	Editor.isHttpUrl = function(url)
	{
		try
		{
			var protocol = new URL(url, window.location.href).protocol;

			return protocol == 'http:' || protocol == 'https:';
		}
		catch (e)
		{
			return false;
		}
	};

	/**
	 * Returns the text of the given answer (an ArrayBuffer) as XMLHttpRequest
	 * decodes its responseText: by its byte order mark, else the charset of
	 * the given Content-Type, else for XML types the encoding of the XML
	 * declaration, else UTF-8. A label that the browser does not know decodes
	 * as UTF-8.
	 */
	Editor.decodeText = function(buffer, contentType)
	{
		var bytes = new Uint8Array(buffer);
		var type = (contentType != null) ? String(contentType) : '';
		var label = null;

		if (bytes.length >= 3 && bytes[0] == 0xef && bytes[1] == 0xbb && bytes[2] == 0xbf)
		{
			label = 'utf-8';
		}
		else if (bytes.length >= 2 && bytes[0] == 0xfe && bytes[1] == 0xff)
		{
			label = 'utf-16be';
		}
		else if (bytes.length >= 2 && bytes[0] == 0xff && bytes[1] == 0xfe)
		{
			label = 'utf-16le';
		}
		else
		{
			var charset = /;\s*charset\s*=\s*"?([^";\s]+)/i.exec(type);

			if (charset != null)
			{
				label = charset[1];
			}
			else if (/^[^;]*[\/+]xml\s*(;|$)/i.test(type))
			{
				var decl = /^<\?xml[^>]*?\sencoding\s*=\s*["']([^"']+)["']/.exec(
					Graph.arrayBufferToString(bytes.subarray(0, 1024)));

				if (decl != null)
				{
					label = decl[1];
				}
			}
		}

		try
		{
			return new TextDecoder(label || 'utf-8').decode(bytes);
		}
		catch (e)
		{
			return new TextDecoder('utf-8').decode(bytes);
		}
	};

	/**
	 * Returns true if the given text is an XML document whose root is an SVG
	 * element, such as the answer for an SVG image.
	 */
	Editor.isSvgText = function(text)
	{
		try
		{
			var doc = mxUtils.parseXml(text);
			var root = (doc != null) ? doc.documentElement : null;

			return root != null && root.localName == 'svg' &&
				doc.getElementsByTagName('parsererror').length == 0;
		}
		catch (e)
		{
			return false;
		}
	};

	/**
	 * Glyphs that Fusion shares with the other themes, as the content of an
	 * SVG on a 24 px grid (Editor.createGlyphImage): the libraries (books on a
	 * shelf) and the chevron of Libraries at the bottom of the shapes
	 * (Sidebar.createLibrariesButton), in Fusion SimpleUi.icons.library and
	 * SimpleUi.icons.chevronRight.
	 */
	Editor.glyphs = {
		library: '<path d="M4.5 4.5h4v15h-4zM10.5 4.5h4v15h-4zM16 6l3.4-.9 3 13.8-3.4.9z"/>',
		chevronRight: '<path d="M9.5 6l6 6-6 6"/>'
	};

	/**
	 * Returns the given glyph (the content of an SVG on a 24 px grid, eg. of
	 * Editor.glyphs) as a data URI, drawn as Fusion draws its icons (an
	 * outline with a stroke of 1.8 px and round caps, SimpleUi.createSvgIcon),
	 * to be used as a mask in the color of the text.
	 */
	Editor.createGlyphImage = function(content)
	{
		return Editor.createSvgDataUri('<svg xmlns="http://www.w3.org/2000/svg" ' +
			'viewBox="0 0 24 24" fill="none" stroke="#000" stroke-width="1.8" ' +
			'stroke-linecap="round" stroke-linejoin="round">' + content + '</svg>');
	};

	/**
	 * 
	 */
	Editor.prototype.convertImageToDataUri = function(url, callback, error, convertScale, forceConvert)
	{
		try
		{
			var acceptResponse = true;
			
			var timeoutThread = window.setTimeout(mxUtils.bind(this, function()
			{
				acceptResponse = false;
				callback(url);
			}), this.timeout);

			// Fallback to raster image if SVG cannot be loaded
			var svgError = mxUtils.bind(this, function()
			{
				if (convertScale != null)
				{
					this.convertImageToDataUri(url, callback, error, convertScale, true);
				}
				else
				{
					callback(url);
				}
			});
	
			if (/(\.svg)$/i.test(url) && !forceConvert)
			{
				var svgLoaded = mxUtils.bind(this, function(text)
				{
			    	window.clearTimeout(timeoutThread);

					if (acceptResponse)
					{
						// An answer that is not an SVG, such as the page to sign in
						// of a proxy that wants its cookie, takes the raster
						// fallback, which sends the cookie but only reads an image
						if (Editor.isSvgText(text))
						{
							callback(Editor.createSvgDataUri(text));
						}
						else
						{
							svgError();
						}
					}
				});

				var svgFailed = mxUtils.bind(this, function()
				{
			    	window.clearTimeout(timeoutThread);

					if (acceptResponse)
					{
						svgError();
					}
				});

				// The text goes into the export, so an http(s) URL is loaded
				// without the cookies of this host (see loadUrlWithoutCookies).
				// Other schemes keep the XHR, which the desktop app limits to
				// the files of the app (not its loadUrl, which reads any file).
				if (Editor.isHttpUrl(url))
				{
					this.loadUrlWithoutCookies(url, svgLoaded, svgFailed);
				}
				else
				{
					mxUtils.get(url, function(req)
					{
						if (req.getStatus() >= 200 && req.getStatus() <= 299)
						{
							svgLoaded(req.getText());
						}
						else
						{
							svgFailed();
						}
					}, svgFailed);
				}
			}
			else
			{
			    var img = new Image();
			    
			    if (this.crossOriginImages)
		    	{
				    img.crossOrigin = 'anonymous';
			    }
			    
			    img.onload = function()
			    {
			    	window.clearTimeout(timeoutThread);
					
					if (acceptResponse)
					{
				        try
				        {
							convertScale = (convertScale != null &&
								forceConvert) ? convertScale : 1;

					        var canvas = document.createElement('canvas');
					        canvas.height = img.height * convertScale;
					        canvas.width = img.width * convertScale;
					        var ctx = canvas.getContext('2d');
							ctx.scale(convertScale, convertScale);
					        ctx.drawImage(img, 0, 0);
							
				        	callback(canvas.toDataURL());
				        }
				        catch (e)
				        {
			        		callback(url);
				        }
					}
			    };
			    
			    img.onerror = function()
			    {
			    	window.clearTimeout(timeoutThread);
					
					if (acceptResponse)
					{
						if (error != null)
						{
							error();
						}
						else
						{
							callback(url);
						}
					}
			    };
			    
			    img.src = url;
			}
		}
		catch (e)
		{
			if (error != null)
			{
				error();
			}
			else
			{
				callback(url);
			}
		}
	};
	
	/**
	 * Converts all images in the SVG output to data URIs for immediate rendering
	 */
	Editor.prototype.convertImages = function(svgRoot, callback, imageCache, converter)
	{
		// Converts images to data URLs for immediate painting
		if (converter == null)
		{
			converter = this.createImageUrlConverter();
		}
		
		// Queues image conversion and executes in order
		var pending = [];

		function next()
		{
			if (pending.length > 0)
			{
				pending.shift()();
			}
			else
			{
				callback(svgRoot);
			}
		};

		var cache = imageCache || new Object();
		
		var convertImages = mxUtils.bind(this, function(tagName, srcAttr)
		{
			var images = svgRoot.getElementsByTagName(tagName);
			
			for (var i = 0; i < images.length; i++)
			{
				(mxUtils.bind(this, function(img)
				{
					pending.push(mxUtils.bind(this, function()
					{
						try
						{
							if (img != null)
							{
								var src = converter.convert(img.getAttribute(srcAttr));

								// Data URIs are pass-through
								if (src != null && src.substring(0, 5) != 'data:')
								{
									var tmp = cache[src];

									if (tmp == null)
									{
										this.convertImageToDataUri(src, function(uri)
										{
											if (uri != null)
											{
												cache[src] = uri;
												img.setAttribute(srcAttr, uri);
											}
											
											next();
										}, null, Editor.svgRasterScale);
									}
									else
									{
										img.setAttribute(srcAttr, tmp);

										next();
									}
								}
								else
								{
									if (src != null)
									{
										img.setAttribute(srcAttr, src);
									}

									next();
								}
							}
						}
						catch (e)
						{
							next();
						}
					}));
				}))(images[i]);
			}
		});
		
		// Converts SVG images referenced in use tags, eg. for themed images
		// with cssVars, into local symbols with the theming per use tag
		var symbolCache = new Object();

		// Returns the given SVG data URI with the scheme of the light or dark
		// export or page of the given use tag written into it, as a symbol
		// keeps the color-scheme of the image root (see
		// writeSvgImageColorSchemes), once per image and scheme
		// [jgraph/drawio#5869]
		var schemeImages = {light: Object.create(null), dark: Object.create(null)};
		var useSchemes = new Map();

		var getSchemeImage = function(uri, use)
		{
			var scheme = (uri != null) ? Graph.getSvgNodeColorScheme(use, useSchemes) : null;

			if (scheme != null)
			{
				if (schemeImages[scheme][uri] == null)
				{
					schemeImages[scheme][uri] = Graph.getSvgDataUriColorScheme(uri, scheme);
				}

				uri = schemeImages[scheme][uri];
			}

			return uri;
		};

		// Adds definitions to the defs of the root, which are not in a page
		// that is hidden in an SVG of all pages (see Graph.createSvgWithViews)
		var getDefs = function()
		{
			var defs = null;

			for (var node = svgRoot.firstChild; node != null && defs == null; node = node.nextSibling)
			{
				if (node.nodeName == 'defs')
				{
					defs = node;
				}
			}

			if (defs == null)
			{
				var doc = svgRoot.ownerDocument;
				defs = (doc.createElementNS != null) ?
					doc.createElementNS(mxConstants.NS_SVG, 'defs') :
					doc.createElement('defs');
				svgRoot.insertBefore(defs, svgRoot.firstChild);
			}

			return defs;
		};

		var convertUses = mxUtils.bind(this, function()
		{
			var uses = svgRoot.getElementsByTagName('use');

			for (var i = 0; i < uses.length; i++)
			{
				(mxUtils.bind(this, function(use)
				{
					pending.push(mxUtils.bind(this, function()
					{
						try
						{
							var href = use.getAttribute('href');

							if (href == null)
							{
								href = use.getAttribute('xlink:href');
							}

							if (href != null && href.charAt(0) != '#' &&
								href.substring(0, 5) != 'data:')
							{
								var src = converter.convert(href);

								var inlineSymbol = function(uri)
								{
									var id = Graph.createSvgImageSymbol(getDefs(),
										symbolCache, getSchemeImage(uri, use), true);

									if (id != null)
									{
										use.setAttribute('href', '#' + id);
										use.setAttribute('xlink:href', '#' + id);
									}

									next();
								};

								var tmp = cache[src];

								if (tmp == null)
								{
									this.convertImageToDataUri(src, function(uri)
									{
										if (uri != null && uri != src)
										{
											cache[src] = uri;
										}

										inlineSymbol(uri);
									});
								}
								else
								{
									inlineSymbol(tmp);
								}
							}
							else
							{
								next();
							}
						}
						catch (e)
						{
							next();
						}
					}));
				}))(uses[i]);
			}
		});

		// Collapses images that share the same data so that the data is
		// stored only once, eg. for images with the same URL that were
		// embedded at multiple sizes or aspect ratios, including inline
		// instances. Uses symbols with the intrinsic size of the image so
		// that use tags can scale the shared content, with one symbol per
		// aspect mode that reference a shared image for the data. Images
		// that match the source of an existing symbol for themed images
		// in their page or in the defs of the root are redirected to that
		// symbol.
		var dedupImageDefs = mxUtils.bind(this, function()
		{
			pending.push(mxUtils.bind(this, function()
			{
				try
				{
					var temp = svgRoot.getElementsByTagName('image');
					var images = [];

					for (var i = 0; i < temp.length; i++)
					{
						images.push(temp[i]);
					}

					var redirects = {};
					var payloads = {};
					var keys = [];

					// Returns the page of the given node in an SVG of all pages
					var getPage = function(node)
					{
						while (node.parentNode != null && node.parentNode != svgRoot)
						{
							node = node.parentNode;
						}

						return (node.nodeName == 'svg') ? node : null;
					};

					var retargetUses = function()
					{
						var uses = svgRoot.getElementsByTagName('use');

						for (var i = 0; i < uses.length; i++)
						{
							var ref = uses[i].getAttribute('href');

							if (ref == null)
							{
								ref = uses[i].getAttribute('xlink:href');
							}

							if (ref != null && redirects[ref] != null)
							{
								uses[i].setAttribute('href', '#' + redirects[ref]);
								uses[i].setAttribute('xlink:href', '#' + redirects[ref]);
							}
						}
					};

					var replaceWithUse = function(img, id)
					{
						var use = (svgRoot.ownerDocument.createElementNS != null) ?
							svgRoot.ownerDocument.createElementNS(mxConstants.NS_SVG, 'use') :
							svgRoot.ownerDocument.createElement('use');

						// Copies position and rendering attributes
						var attrs = img.attributes;

						for (var j = 0; j < attrs.length; j++)
						{
							var name = attrs[j].name;

							if (name != 'href' && name != 'xlink:href' &&
								name != 'preserveAspectRatio')
							{
								use.setAttribute(name, attrs[j].value);
							}
						}

						use.setAttribute('href', '#' + id);
						use.setAttribute('xlink:href', '#' + id);
						img.parentNode.replaceChild(use, img);
					};

					for (var i = 0; i < images.length; i++)
					{
						var img = images[i];
						var def = img;
						var inline = true;

						if (img.parentNode.nodeName == 'symbol')
						{
							// Accepts images wrapped in a symbol for shared
							// sizing and ignores other symbol content
							if (img.getAttribute('id') == null &&
								String(img.parentNode.getAttribute('id') || '').
									substring(0, 9) == 'mx-image-')
							{
								def = img.parentNode;
								inline = false;
							}
							else
							{
								continue;
							}
						}
						else if (String(img.getAttribute('id') || '').
							substring(0, 9) == 'mx-image-')
						{
							inline = false;
						}

						var href = img.getAttribute('xlink:href');

						if (href != null && href.substring(0, 5) == 'data:')
						{
							var par = def.getAttribute('preserveAspectRatio') || '';

							// Redirects to an existing symbol for themed images
							// with the same source, which have a deterministic ID
							if (href.substring(0, 18) == 'data:image/svg+xml')
							{
								var symbolId = 'mx-symbol-' + mxUtils.hashCode(
									href + '|' + (par != 'none'));
								var symbol = svgRoot.querySelector('[id="' + symbolId + '"]');

								if (symbol != null && symbol.nodeName == 'symbol' &&
									(getPage(symbol) == null || getPage(symbol) == getPage(img)))
								{
									if (inline)
									{
										replaceWithUse(img, symbolId);
									}
									else
									{
										redirects['#' + def.getAttribute('id')] = symbolId;
										def.parentNode.removeChild(def);
									}

									continue;
								}
							}

							if (payloads[href] == null)
							{
								payloads[href] = {};
								keys.push(href);
							}

							if (payloads[href][par] == null)
							{
								payloads[href][par] = [];
							}

							payloads[href][par].push({node: def, inline: inline});
						}
					}

					retargetUses();

					var processNext = function()
					{
						var href = null;
						var work = null;

						// Finds next payload with multiple instances or aspects
						while (keys.length > 0 && href == null)
						{
							href = keys.pop();
							work = payloads[href];
							var count = 0;
							var members = 0;

							for (var par in work)
							{
								count++;
								members = Math.max(members, work[par].length);
							}

							if (count < 2 && members < 2)
							{
								href = null;
							}
						}

						if (href == null)
						{
							next();
						}
						else
						{
							var loader = new Image();

							loader.onload = function()
							{
								try
								{
									var w = loader.naturalWidth;
									var h = loader.naturalHeight;

									if (w > 0 && h > 0)
									{
										var doc = svgRoot.ownerDocument;
										var aspects = 0;

										for (var par in work)
										{
											aspects++;
										}

										var createElt = function(tag)
										{
											return (doc.createElementNS != null) ?
												doc.createElementNS(mxConstants.NS_SVG, tag) :
												doc.createElement(tag);
										};

										var createImage = function()
										{
											var inner = createElt('image');
											inner.setAttribute('width', w);
											inner.setAttribute('height', h);

											// Workaround for missing namespace support
											if (inner.setAttributeNS == null)
											{
												inner.setAttribute('xlink:href', href);
											}
											else
											{
												inner.setAttributeNS(mxConstants.NS_XLINK,
													'xlink:href', href);
											}

											return inner;
										};

										var shared = null;

										// Stores the data in a shared image if it is
										// used with multiple aspect modes
										if (aspects > 1)
										{
											shared = 'mx-data-' + mxUtils.hashCode(href);

											// Resolves collisions with existing IDs
											while (svgRoot.querySelector('[id="' + shared + '"]') != null)
											{
												shared += '-1';
											}

											var data = createImage();
											data.setAttribute('id', shared);
											getDefs().appendChild(data);
										}

										for (var par in work)
										{
											var imgs = work[par];
											var id = null;

											// Reuses the ID of the first shared definition
											for (var i = 0; i < imgs.length && id == null; i++)
											{
												if (!imgs[i].inline)
												{
													id = imgs[i].node.getAttribute('id');
												}
											}

											if (id == null)
											{
												id = 'mx-image-' + mxUtils.hashCode(href + '|' + par);

												// Resolves collisions with existing IDs
												while (svgRoot.querySelector('[id="' + id + '"]') != null)
												{
													id += '-1';
												}
											}

											var symbol = createElt('symbol');
											symbol.setAttribute('id', id);
											symbol.setAttribute('viewBox', '0 0 ' + w + ' ' + h);

											if (par != '')
											{
												symbol.setAttribute('preserveAspectRatio', par);
											}

											if (shared != null)
											{
												var use = createElt('use');
												use.setAttribute('href', '#' + shared);
												use.setAttribute('xlink:href', '#' + shared);
												symbol.appendChild(use);
											}
											else
											{
												symbol.appendChild(createImage());
											}

											getDefs().appendChild(symbol);

											// Replaces inline images with use tags and
											// removes the shared definitions
											for (var i = 0; i < imgs.length; i++)
											{
												var node = imgs[i].node;

												if (imgs[i].inline)
												{
													replaceWithUse(node, id);
												}
												else
												{
													if (node.getAttribute('id') != id)
													{
														redirects['#' + node.getAttribute('id')] = id;
													}

													node.parentNode.removeChild(node);
												}
											}
										}

										retargetUses();
									}
								}
								catch (e)
								{
									// ignore
								}

								processNext();
							};

							loader.onerror = function()
							{
								processNext();
							};

							loader.src = href;
						}
					};

					processNext();
				}
				catch (e)
				{
					next();
				}
			}));
		});

		// Embedded SVG files show the scheme of the export or the page that
		// they are in (see getSvg and createSvgWithViews), which is written
		// into them before images that are shared by pages move to the defs
		// of the root (see dedupImageDefs) [jgraph/drawio#5869]
		var writeColorSchemes = function()
		{
			pending.push(function()
			{
				try
				{
					Graph.writeSvgImageColorSchemes(svgRoot, null);
				}
				catch (e)
				{
					// Keeps the images as they are
				}

				next();
			});
		};

		// Converts all known image tags in output
		// LATER: Add support for images in CSS
		convertImages('image', 'xlink:href');
		convertImages('img', 'src');
		convertUses();
		writeColorSchemes();
		dedupImageDefs();
		next();
	};
		
	/**
	 * Base64 encodes the given string. This method seems to be more
	 * robust for encoding PNG from binary AJAX responses.
	 */
	Editor.base64Encode = function(str)
	{
	    var CHARS = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/";
	    var out = "", i = 0, len = str.length, c1, c2, c3;
	    
	    while (i < len)
	    {
	        c1 = str.charCodeAt(i++) & 0xff;
	        
	        if (i == len)
	        {
	            out += CHARS.charAt(c1 >> 2);
	            out += CHARS.charAt((c1 & 0x3) << 4);
	            out += "==";
	            break;
	        }
	        
	        c2 = str.charCodeAt(i++);
	        
	        if (i == len)
	        {
	            out += CHARS.charAt(c1 >> 2);
	            out += CHARS.charAt(((c1 & 0x3)<< 4) | ((c2 & 0xF0) >> 4));
	            out += CHARS.charAt((c2 & 0xF) << 2);
	            out += "=";
	            break;
	        }
	        
	        c3 = str.charCodeAt(i++);
	        out += CHARS.charAt(c1 >> 2);
	        out += CHARS.charAt(((c1 & 0x3) << 4) | ((c2 & 0xF0) >> 4));
	        out += CHARS.charAt(((c2 & 0xF) << 2) | ((c3 & 0xC0) >> 6));
	        out += CHARS.charAt(c3 & 0x3F);
	    }
	    
	    return out;
	};

	/**
	 * Checks if the client is authorized and calls the next step.
	 */
	Editor.prototype.loadUrl = function(url, success, error, forceBinary, retry, dataUriPrefix, noBinary, headers)
	{
		try
		{
			var binary = !noBinary && (forceBinary || /(\.png)($|\?)/i.test(url) ||
				/(\.jpe?g)($|\?)/i.test(url) || /(\.gif)($|\?)/i.test(url) ||
				/(\.pdf)($|\?)/i.test(url));
			retry = (retry != null) ? retry : true;
			
			var fn = mxUtils.bind(this, function()
			{
				mxUtils.get(url, mxUtils.bind(this, function(req)
				{
					if (req.getStatus() >= 200 && req.getStatus() <= 299)
					{
				    	if (success != null)
				    	{
					    	var data = req.getText();
					    	
				    		// Returns PNG as base64 encoded data URI
							if (binary)
							{
								// LATER: Could be JPG but modern browsers
								// ignore the mime type in the data URI
								dataUriPrefix = (dataUriPrefix != null) ?
									dataUriPrefix : 'data:image/png;base64,';
								data = dataUriPrefix + Editor.base64Encode(data);
							}
							
				    		success(data);
				    	}
					}
					else if (error != null)
			    	{
						if (req.getStatus() == 0)
						{
							// Handles CORS errors
							error({message: mxResources.get('accessDenied')}, req);
						}
						else if (req.getStatus() == 404)
						{
							error({message: mxResources.get('fileNotFound'),
								code: req.getStatus()}, req);
						}
						else
						{
							error({message: this.getErrorMessage(req)}, req);
						}
			    	}
				}), function(req)
				{
			    	if (error != null)
			    	{
			    		error({message: mxResources.get('error') + ' ' + req.getStatus()});
			    	}
				}, binary, this.timeout, function()
			    {
				    if (retry && error != null)
					{
						// Value of App.ERROR_TIMEOUT, App is not defined in the viewer
						error({code: 'timeout', retry: fn});
					}
			    }, headers);
			});
			
			fn();
		}
		catch (e)
		{
			if (error != null)
			{
				error(e);
			}
		}
	};

	/**
	 * Loads the given URL as loadUrl does, but never with the cookies of this
	 * host (GHSA-4q7r-4c32-hxqp). For data whose answer goes into the diagram
	 * or into an export (images and fonts of an export, the url of a
	 * descriptor): a page that embeds the editor reads both, and embed mode
	 * takes any embedder on hosts that are not hosts of the app (self-hosted
	 * installs, see EditorUi.sameOriginEmbedHosts), so the answer must not
	 * depend on a sign-in to this host, such as the token renewal of the
	 * storages. loadUrl sends no cookies to other origins either, so only the
	 * answers of this host change. The HTTP cache is not used: it would give
	 * an answer that a request with the cookies stored, such as an image of
	 * the diagram on the screen. Other schemes than http and https (file:,
	 * data:, blob:, the local files of the desktop app) have no cookies and
	 * use loadUrl. success gets the text (see Editor.decodeText), or a data
	 * URI with dataUriPrefix (default PNG) for binary data (forceBinary, or a
	 * PNG, JPEG, GIF or PDF URL as in loadUrl).
	 */
	Editor.prototype.loadUrlWithoutCookies = function(url, success, error, forceBinary, dataUriPrefix)
	{
		if (!Editor.isHttpUrl(url))
		{
			this.loadUrl(url, success, error, forceBinary, null, dataUriPrefix);
		}
		else
		{
			var binary = forceBinary || /(\.png)($|\?)/i.test(url) ||
				/(\.jpe?g)($|\?)/i.test(url) || /(\.gif)($|\?)/i.test(url) ||
				/(\.pdf)($|\?)/i.test(url);
			var controller = new AbortController();
			var done = false;
			var thread = null;

			var fail = function(err)
			{
				if (!done)
				{
					done = true;
					window.clearTimeout(thread);
					controller.abort();

					if (error != null)
					{
						error(err);
					}
				}
			};

			thread = window.setTimeout(mxUtils.bind(this, function()
			{
				fail({code: 'timeout', retry: mxUtils.bind(this, function()
				{
					this.loadUrlWithoutCookies(url, success, error, forceBinary, dataUriPrefix);
				})});
			}), this.timeout);

			try
			{
				fetch(url, {credentials: 'omit', cache: 'no-store',
					signal: controller.signal}).then(function(res)
				{
					if (!res.ok)
					{
						throw (res.status == 404) ? {message: mxResources.get('fileNotFound'), code: 404} :
							{message: mxResources.get('error') + ' ' + res.status, code: res.status};
					}

					// Text in the charset of the answer, as loadUrl (res.text()
					// would always decode UTF-8)
					var type = res.headers.get('Content-Type');

					return (binary) ? res.arrayBuffer() : res.arrayBuffer().then(function(buffer)
					{
						return Editor.decodeText(buffer, type);
					});
				}).then(function(data)
				{
					if (!done)
					{
						done = true;
						window.clearTimeout(thread);

						if (binary)
						{
							data = ((dataUriPrefix != null) ? dataUriPrefix : 'data:image/png;base64,') +
								btoa(Graph.arrayBufferToString(data));
						}

						// Outside the promise, so that an error in success reaches
						// window.onerror as with loadUrl, not the error handler
						if (success != null)
						{
							window.setTimeout(function()
							{
								success(data);
							}, 0);
						}
					}
				}, function(e)
				{
					// Fetch fails with a TypeError if the host cannot be reached
					// or the answer of another origin has no CORS headers
					fail((e != null && e.code != null) ? e : {message: mxResources.get('accessDenied')});
				});
			}
			catch (e)
			{
				fail(e);
			}
		}
	};

	/**
	 * Adds the listener for automatically saving the diagram for local changes.
	 */
	Editor.prototype.getErrorMessage = function(req)
	{
		var msg = mxResources.get('error') + ' ' + req.getStatus();

		try
		{
			var data = req.getText();
			var obj = JSON.parse(data);

			if (obj != null && obj.error != null &&
				obj.error.message != null)
			{
				msg = obj.error.message + ' (' + msg + ')';
			}
		}
		catch (e)
		{
			// ignore
		}

		return msg;
	};

	/**
	 * Makes all relative font URLs absolute in the given font CSS.
	 */
    Editor.prototype.absoluteCssFonts = function(fontCss)
    {
    	var result = null;
    	
    	if (fontCss != null)
    	{
    		var parts = fontCss.split('url(');
    		
    		if (parts.length > 0)
    		{
    			result = [parts[0]];
    		
    			// Gets path for URL
    			var path = window.location.pathname;
    			var idx = (path != null) ? path.lastIndexOf('/') : -1;
    			
    			if (idx >= 0)
    			{
    				path = path.substring(0, idx + 1);
    			}
    			
    			// Gets base tag from head
    			var temp = document.getElementsByTagName('base');
    			var base = null;
    			
    			if (temp != null && temp.length > 0)
    			{
    				base = temp[0].getAttribute('href');
    			}
    		
    			for (var i = 1; i < parts.length; i++)
    			{
    				var idx = parts[i].indexOf(')');
    				
    				if (idx > 0)
    				{
	    				var url = Editor.trimCssUrl(parts[i].substring(0, idx));
	    				
	    				if (this.graph.isRelativeUrl(url))
	    				{
	                        url = (base != null) ? base + url : (window.location.protocol + '//' + window.location.hostname +
	                        	((url.charAt(0) == '/') ? '' : path) + url);
	                    }
	    				
	    				result.push('url("' + url + '"' + parts[i].substring(idx));
    				}
    				else
    				{
    					result.push(parts[i]);
    				}
    			}
    		}
    		else
    		{
    			result = [fontCss]
    		}
    	}
    	
    	return (result != null) ? result.join('') : null;
	};
	
	/**
	 * Returns true if the given font URL can only be loaded through the
	 * proxy (see mapFontUrl).
	 */
	Editor.prototype.isProxyFontUrl = function(url)
	{
		return (/^https?:\/\//.test(url)) && !this.isCorsEnabledForUrl(url);
	};

	/**
	 * Returns true if the given URL points to the proxy (PROXY_URL) in any
	 * spelling: resolved against the page (relative URLs, dot segments,
	 * capitals in the scheme or host), its path compared without doubled
	 * or trailing slashes, escapes and case. Comparing more paths than the
	 * server takes is safe, as callers only skip a load. A data URI is
	 * never the proxy and is not parsed (images and fonts of megabytes).
	 */
	Editor.prototype.isProxyUrl = function(url)
	{
		if (typeof url === 'string' && typeof PROXY_URL === 'string' &&
			url.substring(0, 5).toLowerCase() != 'data:')
		{
			try
			{
				var base = document.baseURI || window.location.href;
				var proxy = new URL(PROXY_URL, base);
				var target = new URL(url, base);

				var path = function(value)
				{
					try
					{
						value = decodeURIComponent(value);
					}
					catch (e)
					{
						// keeps an escape that does not decode
					}

					return value.replace(/\/{2,}/g, '/').replace(/\/+$/, '').toLowerCase();
				};

				return target.origin == proxy.origin &&
					path(target.pathname) == path(proxy.pathname);
			}
			catch (e)
			{
				// Without URL (or a URL it cannot read) the prefix
				return url.substring(0, PROXY_URL.length) == PROXY_URL;
			}
		}

		return false;
	};

	/**
	 * Returns the URL and mime type to be used for the given font.
	 */
	Editor.prototype.mapFontUrl = function(mime, url, fn)
	{
		if (this.isProxyFontUrl(url))
		{
			url = PROXY_URL + '?url=' + encodeURIComponent(url);
		}

		fn(mime, url);
	};

	/**
	 * For the fonts in CSS to be applied when rendering images on canvas, the actual
	 * font data must be made available via a data URI encoding of the file.
	 * If noProxy is a function then a font that is not in the cache and that
	 * only the proxy could load (see isProxyFontUrl) or whose URL points to
	 * the proxy already (see isProxyUrl) is not loaded: the CSS keeps its
	 * URL, nothing is cached for it and noProxy is called with the URL (the
	 * size estimate of the export dialog, see EditorUi.exportSvg). then is
	 * called once, after every font of the CSS was seen, also where a load
	 * ends before it returns (an error of loadUrl). A URL that
	 * Graph.isValidFontUrl refuses is never loaded: the CSS keeps it.
	 */
    Editor.prototype.embedCssFonts = function(fontCss, then, noProxy)
    {
        var parts = fontCss.split('url(');
        var waiting = 0;
        var looping = true;
		
        if (this.cachedFonts == null) 
        {
        	// Null prototype: keyed by font URLs parsed from the diagram's extFonts
        	this.cachedFonts = Object.create(null);
        }

        var finish = mxUtils.bind(this, function()
        {
            if (waiting == 0 && !looping)
            {
                // Constructs string
                var result = [parts[0]];
                
                for (var j = 1; j < parts.length; j++)
                {
                    var idx = parts[j].indexOf(')');
                    var key = Editor.trimCssUrl(parts[j].substring(0, idx));
                    var uri = this.cachedFonts[key];

                    // A font that was not loaded (an error, noProxy or a URL
                    // that isValidFontUrl refuses) keeps its CSS as it was:
                    // url("<key>") would end a string that the url( is in,
                    // eg. a font name, and the rest of the key would be CSS
                    if (typeof uri === 'string' && uri != key && idx >= 0)
                    {
                    	result.push('url("' + uri + '"' + parts[j].substring(idx));
                    }
                    else
                    {
                    	result.push('url(' + parts[j]);
                    }
                }
				
                then(result.join(''));
            }
        });
        
        if (parts.length > 0)
        {
            for (var i = 1; i < parts.length; i++)
            {
                var idx = parts[i].indexOf(')');
                var format = null;
                
                // Checks if there is a format directive
                var fmtIdx = parts[i].indexOf('format(', idx);
                
                if (fmtIdx > 0)
                {
                    format = Editor.trimCssUrl(parts[i].substring(fmtIdx + 7, parts[i].indexOf(')', fmtIdx)));
                }

                (mxUtils.bind(this, function(url)
                {
                	var cached = this.cachedFonts[url];

                	// A URL that Graph.isValidFontUrl refuses is not loaded and
                	// keeps its CSS as it was: the CSS is split at each url(,
                	// so a url( in a font name (font-family) or in CSS that was
                	// not checked is a URL here, and the desktop app would read
                	// a local path from the disk (GHSA-fjgc-8xgj-rvh4). The URLs
                	// of the configuration (fontCss) are allowed in this form.
                	if (!Graph.isValidFontUrl(url))
                	{
                		return;
                	}

                    if (cached == null && typeof noProxy === 'function' &&
                    	(this.isProxyFontUrl(url) || this.isProxyUrl(url)))
                    {
                    	noProxy(url);
                    }
                    else if (cached == null)
                    {
                        // Marks font as being fetched, concurrent calls wait
                        // for the result via the callbacks in the waiters list
                        var waiters = [];
                    	this.cachedFonts[url] = waiters;
                        waiting++;
                        
                        var mime = 'application/x-font-ttf';
                        
                        // See https://stackoverflow.com/questions/2871655/proper-mime-type-for-fonts
                        if (format == 'svg' || /(\.svg)($|\?)/i.test(url))
                        {
                            mime = 'image/svg+xml';
                        }
                        else if (format == 'otf' || format == 'embedded-opentype' || /(\.otf)($|\?)/i.test(url))
                        {
                            mime = 'application/x-font-opentype';
                        }
                        else if (format == 'woff' || /(\.woff)($|\?)/i.test(url))
                        {
                            mime = 'application/font-woff';
                        }
                        else if (format == 'woff2' || /(\.woff2)($|\?)/i.test(url))
                        {
                            mime = 'application/font-woff2';
                        }
                        else if (format == 'eot' || /(\.eot)($|\?)/i.test(url))
                        {
                            mime = 'application/vnd.ms-fontobject';
                        }
                        else if (format == 'sfnt' || /(\.sfnt)($|\?)/i.test(url))
                        {
                            mime = 'application/font-sfnt';
                        }

						var fontDone = mxUtils.bind(this, function(uri)
						{
							this.cachedFonts[url] = uri;
							waiting--;
							finish();

							for (var k = 0; k < waiters.length; k++)
							{
								waiters[k]();
							}
						});

						this.mapFontUrl(mime, url, mxUtils.bind(this, function(realMime, realUrl)
						{
							// The font goes into the export, so it is loaded without
							// the cookies of this host (see loadUrlWithoutCookies)
							this.loadUrlWithoutCookies(realUrl, function(uri)
							{
								fontDone(uri);
							}, function(err)
							{
								// LATER: handle error, keeps external font URL
								fontDone(url);
							}, true, 'data:' + realMime + ';charset=utf-8;base64,');
						}));
                    }
                    else if (typeof cached != 'string')
                    {
                        // Waits for the font that is being fetched in another call
                        waiting++;

                        cached.push(function()
                        {
                            waiting--;
                            finish();
                        });
                    }
                }))(Editor.trimCssUrl(parts[i].substring(0, idx)), format);
            }
            
            // In case all fonts are cached or ended before their load returned
            looping = false;
            finish();
        }
        else
    	{
        	//No font urls found
        	then(fontCss);
    	}
    };
	
	/**
	 * For the fontCSS to be applied when rendering images on canvas, the actual
	 * font data must be made available via a data URI encoding of the file.
	 */
    Editor.prototype.loadFonts = function(then)
    {
        if (this.fontCss != null && this.resolvedFontCss == null)
        {
        	this.embedCssFonts(this.fontCss, mxUtils.bind(this, function(resolvedFontCss)
			{
        		this.resolvedFontCss = resolvedFontCss;

				if (then != null)
				{
        			then();
				}
			}));
        }
        else if (then != null)
        {
            then();
        }
    };

	/**
	 * Returns a CSS mapping for the given CSS URL.
	 */
	Editor.prototype.createGoogleFontCache = function()
	{
		var cache = {};

		for (var key in Graph.fontMapping)
		{
			if (Graph.isCssFontUrl(key))
			{
				cache[key] = Graph.fontMapping[key];
			}
		}

		return cache;
	};
    
    /**
     * Embeds the external fonts in the given font lookup. Default lookup
     * is Graph.customFontElements. The optional graph has the fonts of the
     * file (extFonts), default is the graph of the editor. The optional
     * noProxy is passed to embedCssFonts.
     */
    Editor.prototype.embedExtFonts = function(callback, lookup, graph, noProxy)
    {
		graph = (graph != null) ? graph : this.graph;
		var extFonts = graph.getCustomFonts(lookup);
		
		if (extFonts.length > 0)
		{
			var content = [];
			var waiting = 0;
			
			if (this.cachedGoogleFonts == null)
			{
				this.cachedGoogleFonts = this.createGoogleFontCache();
			}
			
			var googleCssDone = mxUtils.bind(this, function()
			{
				if (waiting == 0)
	            {
					this.embedCssFonts(content.join(''), callback, noProxy);
	            }
			});
			
			for (var i = 0; i < extFonts.length; i++)
			{
				(mxUtils.bind(this, function(fontName, fontUrl)
				{
					if (Graph.isCssFontUrl(fontUrl))
					{
						if (this.cachedGoogleFonts[fontUrl] == null)
						{
							waiting++;
							
							this.loadUrl(Graph.rewriteGoogleFontUrl(fontUrl), mxUtils.bind(this, function(css)
		                    {
								this.cachedGoogleFonts[fontUrl] = css;
								content.push(css + '\n');
		                        waiting--;
		                        googleCssDone();
		                    }), mxUtils.bind(this, function(err)
		                    {
		                        waiting--;
								content.push('@import url("' + Graph.escapeCssString(fontUrl) + '");\n');
		                        googleCssDone();
		                    }));
						}
						else
						{
							content.push(this.cachedGoogleFonts[fontUrl] + '\n');
						}
					}
					else
					{
						content.push('@font-face {' +
							'font-family: "' + Graph.escapeCssString(fontName) + '";' +
							'src: url("' + Graph.escapeCssString(fontUrl) + '")}\n');
					}
				}))(extFonts[i].name, extFonts[i].url);
			}
			
			googleCssDone();
		}
		else
		{
			callback();
		}
    };
	
	/**
	 * Copies MathJax CSS into the SVG output.
	 */
	Editor.prototype.addMathCss = function(svgRoot)
	{
		var defs = svgRoot.getElementsByTagName('defs');
		
		if (defs != null && defs.length > 0)
		{
			var styles = document.getElementsByTagName('style');
			
			for (var i = 0; i < styles.length; i++)
			{
				// Ignores style elements with no MathJax CSS
				var content = mxUtils.getTextContent(styles[i]);

				if (content.indexOf('mxPageSelector') < 0 &&
					content.indexOf('MathJax') > 0)
				{
					defs[0].appendChild(styles[i].cloneNode(true));
				}
			}
		}
	};

	/**
	 * Adds the global fontCss configuration.
	 */
	Editor.prototype.addFontCss = function(svgRoot, fontCss)
	{
		fontCss = (fontCss != null) ? fontCss : this.absoluteCssFonts(this.fontCss);

		// Creates defs element if not available
		if (fontCss != null)
		{
			var defsElt = mxUtils.getSvgDefs(svgRoot);

			// Moves imports to separate style element
			var lines = fontCss.split('\n');
			var imports = [];
			var other = [];

			for (var i = 0; i < lines.length; i++)
			{
				if (lines[i].substring(0, 7) == '@import')
				{
					imports.push(lines[i]);
				}
				else
				{
					other.push(lines[i]);
				}
			}
			
			var svgDoc = svgRoot.ownerDocument;
			var style = (svgDoc.createElementNS != null) ?
				svgDoc.createElementNS(mxConstants.NS_SVG, 'style') :
				svgDoc.createElement('style');
			style.setAttribute('type', 'text/css');

			if (imports.length > 0)
			{
				mxUtils.setTextContent(style, imports.join('\n'));
				defsElt.appendChild(style);
			}

			if (other.length > 0)
			{
				style = style.cloneNode(false);
				mxUtils.setTextContent(style, other.join('\n'));
				defsElt.appendChild(style);
			}
		}
	};
	
	/**
	 * Disables client-side image export if math is enabled.
	 */
	Editor.prototype.isExportToCanvas = function()
	{
		return mxClient.IS_CHROMEAPP || Editor.useCanvasForExport;
	};

	/**
	 * Returns the maximum possible scale for the given canvas dimension and scale.
	 * This will return the given scale or the maximum scale that can be used to
	 * generate a valid image in the current browser.
	 * 
	 * See https://developer.mozilla.org/en-US/docs/Web/HTML/Element/canvas
	 */
	Editor.prototype.getMaxCanvasScale = function(w, h, scale)
	{
		var max = (mxClient.IS_FF) ? 8192 : 16384;

		return Math.min(scale, Math.min(max / w, max / h));
	};
	
	/**
	 * Experimental: specifies if canvas exports (PNG, JPEG) of diagrams with
	 * HTML labels may use the HTML-in-Canvas API of the browser (see
	 * isHtmlInCanvasExport). Default is false. experimentalHtmlInCanvasExport
	 * in the configuration or htmlInCanvas=1 in the URL (for testing) switch
	 * it on, htmlInCanvas=0 in the URL wins over the configuration (other
	 * values of htmlInCanvas leave it to the configuration).
	 */
	Editor.experimentalHtmlInCanvasExport = urlParams['htmlInCanvas'] == '1';

	/**
	 * Milliseconds to wait for the images, fonts and paint event of the
	 * HTML-in-Canvas export before it falls back to the SVG image.
	 */
	Editor.htmlInCanvasTimeout = 5000;

	/**
	 * Milliseconds to wait for an animation frame before the HTML-in-Canvas
	 * export falls back to the SVG image. Documents that are not rendered,
	 * such as hidden cross-origin frames, report a visible page but have no
	 * animation frames and paint events.
	 */
	Editor.htmlInCanvasFrameTimeout = 250;

	/**
	 * True if the last HTML-in-Canvas export had no animation frame. Exports
	 * use the SVG image until the next animation frame (see
	 * Editor.resetHtmlInCanvasNoFrames).
	 */
	Editor.htmlInCanvasNoFrames = false;

	/**
	 * Animation frame callback that resets Editor.htmlInCanvasNoFrames. It
	 * holds nothing of the export, as documents that are never rendered keep
	 * it forever.
	 */
	Editor.resetHtmlInCanvasNoFrames = function()
	{
		Editor.htmlInCanvasNoFrames = false;
	};

	/**
	 * Elements that drawSvgWithHtmlInCanvas removes from the copy of the SVG.
	 * Scripts created with the DOM run when they are inserted, and iframes
	 * and objects in a drawable canvas hang the renderer of Chrome 157.
	 */
	Editor.htmlInCanvasRemovedTags = {'script': true, 'iframe': true, 'frame': true,
		'frameset': true, 'object': true, 'embed': true, 'applet': true, 'portal': true,
		'fencedframe': true, 'link': true, 'meta': true, 'base': true, 'audio': true,
		'video': true};

	/**
	 * Returns true if the browser implements the HTML-in-Canvas API as shipped
	 * in Chrome 157 (https://developer.chrome.com/blog/html-in-canvas): the
	 * content attribute of canvas elements reflects drawable and maps unknown
	 * values to fallback, and drawElementImage, requestPaint, the paint event
	 * and shadow roots exist. Drafts (layoutsubtree, drawElement) and partial
	 * implementations return false.
	 */
	Editor.isHtmlInCanvasSupported = function()
	{
		try
		{
			var canvas = document.createElement('canvas');
			canvas.setAttribute('content', 'drawable');
			var drawable = canvas.content === 'drawable';
			canvas.setAttribute('content', 'invalid');

			return drawable && canvas.content === 'fallback' &&
				typeof CanvasRenderingContext2D !== 'undefined' &&
				typeof CanvasRenderingContext2D.prototype.drawElementImage === 'function' &&
				typeof HTMLCanvasElement.prototype.requestPaint === 'function' &&
				'onpaint' in HTMLCanvasElement.prototype &&
				typeof window.CanvasPaintEvent === 'function' &&
				typeof Element.prototype.attachShadow === 'function' &&
				document.fonts != null && document.fonts.ready != null;
		}
		catch (e)
		{
			return false;
		}
	};

	/**
	 * Writes the arguments to the debug log of the export (EditorUi.debug,
	 * which logs with test=1 in the URL or debug in the configuration).
	 */
	Editor.logHtmlInCanvas = function()
	{
		if (typeof EditorUi !== 'undefined' && typeof EditorUi.debug === 'function')
		{
			EditorUi.debug.apply(EditorUi, ['HTML-in-Canvas export:'].concat(
				Array.prototype.slice.call(arguments)));
		}
	};

	/**
	 * Returns true if exportToCanvas paints the given SVG with
	 * drawSvgWithHtmlInCanvas instead of an SVG image: the experimental switch
	 * is on (Editor.experimentalHtmlInCanvasExport), the SVG has HTML labels
	 * (foreignObject), the browser supports the API
	 * (Editor.isHtmlInCanvasSupported) and the document is rendered (hidden
	 * pages, frames with display: none, which have no viewport, and documents
	 * without an animation frame in the last export have no paint events).
	 * With the switch off nothing is checked or logged. Otherwise the result
	 * of the capability check is written to the debug log of the export.
	 */
	Editor.prototype.isHtmlInCanvasExport = function(svgRoot)
	{
		if (!Editor.experimentalHtmlInCanvasExport ||
			svgRoot.getElementsByTagName('foreignObject').length == 0)
		{
			return false;
		}

		var supported = Editor.isHtmlInCanvasSupported();
		var rendered = document.visibilityState == 'visible' &&
			window.innerWidth > 0 && window.innerHeight > 0 &&
			!Editor.htmlInCanvasNoFrames;

		Editor.logHtmlInCanvas('supported=' + supported, 'rendered=' + rendered);

		return supported && rendered;
	};

	/**
	 * Returns the name of the given serialized CSS family name: a string
	 * without its quotes or identifiers joined by one space, with the escapes
	 * resolved. Chrome serializes names that are not one identifier, such as
	 * "Architects Daughter", as strings, and FontFace takes the name as it is.
	 */
	Editor.getCssFamilyName = function(value)
	{
		var name = String(value).trim();
		var quote = name.charAt(0);
		var quoted = (quote == '"' || quote == '\'') && name.length > 1 &&
			name.charAt(name.length - 1) == quote;

		if (quoted)
		{
			name = name.substring(1, name.length - 1);
		}

		return name.replace(/\\(?:([0-9a-fA-F]{1,6})(?:\r\n|[ \t\r\n\f])?|(\r\n|[\r\n\f])|([\s\S]))|(\s+)/g,
			function(match, hex, newline, chr, space)
		{
			if (hex != null)
			{
				var cp = parseInt(hex, 16);

				if (cp == 0 || cp > 0x10ffff || (cp >= 0xd800 && cp <= 0xdfff))
				{
					return '�';
				}
				else if (cp > 0xffff)
				{
					cp -= 0x10000;

					return String.fromCharCode(0xd800 + (cp >> 10), 0xdc00 + (cp & 0x3ff));
				}
				else
				{
					return String.fromCharCode(cp);
				}
			}
			else if (newline != null)
			{
				return '';
			}
			else if (chr != null)
			{
				return chr;
			}
			else
			{
				return (quoted) ? space : ' ';
			}
		});
	};

	/**
	 * Adds the fonts of the @font-face rules in the style elements of the
	 * given SVG to the page and returns them, as Chrome ignores @font-face
	 * rules in shadow trees. Families with a loaded font in the page keep the
	 * fonts of the page, so the fonts of the editor do not change, and fonts
	 * with sources other than data URIs are ignored, as an SVG image loads
	 * nothing.
	 */
	Editor.addHtmlInCanvasFonts = function(svg)
	{
		var getKey = function(family)
		{
			return Editor.getCssFamilyName(family).toLowerCase();
		};

		var descriptors = {style: 'font-style', weight: 'font-weight',
			stretch: 'font-stretch', unicodeRange: 'unicode-range',
			featureSettings: 'font-feature-settings', display: 'font-display'};
		var styles = svg.getElementsByTagName('style');
		var loaded = null;
		var faces = [];

		for (var i = 0; i < styles.length; i++)
		{
			var css = mxUtils.getTextContent(styles[i]);

			if (css.indexOf('@font-face') < 0)
			{
				continue;
			}

			if (loaded == null)
			{
				loaded = Object.create(null);

				document.fonts.forEach(function(face)
				{
					if (face.status == 'loaded')
					{
						loaded[getKey(face.family)] = true;
					}
				});
			}

			try
			{
				// Parses the rules without adding them to the page
				var sheet = new CSSStyleSheet();
				sheet.replaceSync(css.replace(/@import[^;]*;?/g, ''));

				for (var j = 0; j < sheet.cssRules.length; j++)
				{
					var rule = sheet.cssRules[j];

					if (rule instanceof CSSFontFaceRule)
					{
						var family = Editor.getCssFamilyName(rule.style.getPropertyValue('font-family'));
						var src = rule.style.getPropertyValue('src');

						if (family != '' && src != '' && !loaded[family.toLowerCase()] &&
							!/url\(\s*(?!["']?data:)/i.test(src))
						{
							var desc = {};

							for (var key in descriptors)
							{
								var value = rule.style.getPropertyValue(descriptors[key]);

								if (value != '')
								{
									desc[key] = value;
								}
							}

							var face = new FontFace(family, src, desc);
							document.fonts.add(face);
							faces.push(face);
						}
					}
				}
			}
			catch (e)
			{
				// ignores invalid fonts
			}
		}

		return faces;
	};

	/**
	 * Paints the given SVG into the given canvas with the HTML-in-Canvas API
	 * and the current transform of ctx. A copy of the SVG is a drawable child
	 * of the canvas in a closed shadow root, so its styles stay local and the
	 * fonts of the page apply, and drawElementImage paints it in the first
	 * paint event after an animation frame and after its images and fonts
	 * have loaded. The fonts of the SVG are added to the page for the paint
	 * (see Editor.addHtmlInCanvasFonts). Calls success after painting or
	 * fallback if that fails, takes longer than Editor.htmlInCanvasTimeout,
	 * has no animation frame within Editor.htmlInCanvasFrameTimeout or the
	 * page is hidden. The canvas is detached in all cases and must be
	 * discarded after fallback.
	 */
	Editor.prototype.drawSvgWithHtmlInCanvas = function(svgRoot, canvas, ctx, success, fallback)
	{
		var w = parseFloat(svgRoot.getAttribute('width'));
		var h = parseFloat(svgRoot.getAttribute('height'));
		var div = document.createElement('div');
		var finished = false;
		var pending = 1;
		var tries = 0;
		var thread = null;
		var frame = null;
		var frameThread = null;
		var faces = [];

		var finish = function(painted, reason)
		{
			if (!finished)
			{
				finished = true;
				Editor.logHtmlInCanvas(painted ? 'painted' : 'fallback=' + reason);
				window.clearTimeout(thread);
				window.clearTimeout(frameThread);
				window.cancelAnimationFrame(frame);
				canvas.removeEventListener('paint', paint);
				document.removeEventListener('visibilitychange', visibilityChanged);

				for (var i = 0; i < faces.length; i++)
				{
					document.fonts.delete(faces[i]);
				}

				if (canvas.parentNode != null)
				{
					canvas.parentNode.removeChild(canvas);
				}

				if (div.parentNode != null)
				{
					div.parentNode.removeChild(div);
				}

				canvas.removeAttribute('content');
				canvas.removeAttribute('inert');
				canvas.removeAttribute('aria-hidden');
				canvas.removeAttribute('style');

				if (painted)
				{
					success();
				}
				else
				{
					fallback();
				}
			}
		};

		var paint = function()
		{
			if (pending == 0 && !finished)
			{
				var painted = false;

				try
				{
					// Throws if there is no snapshot of the element yet
					ctx.drawElementImage(div, 0, 0, w, h, {preserveElementGeometry: true});
					painted = true;
				}
				catch (e)
				{
					if (++tries < 10)
					{
						canvas.requestPaint();
					}
					else
					{
						finish(false, 'paint');
					}
				}

				if (painted)
				{
					finish(true);
				}
			}
		};

		var loaded = function()
		{
			if (--pending == 0 && !finished)
			{
				canvas.requestPaint();
			}
		};

		// Hidden pages have no paint events
		var visibilityChanged = function()
		{
			if (document.visibilityState != 'visible')
			{
				finish(false, 'hidden');
			}
		};

		try
		{
			if (!(w > 0) || !(h > 0))
			{
				throw new Error('Invalid size');
			}

			thread = window.setTimeout(function()
			{
				finish(false, 'timeout');
			}, Editor.htmlInCanvasTimeout);

			document.addEventListener('visibilitychange', visibilityChanged);

			// Waits for an animation frame, which documents that are not
			// rendered never get
			pending++;

			frame = window.requestAnimationFrame(function()
			{
				window.clearTimeout(frameThread);
				loaded();
			});

			// The copy is inserted into the page, which an SVG image never is,
			// so scripts, event handlers, embedded documents and media (which
			// an SVG image does not play) are removed even if the labels in it
			// were sanitized by Graph.sanitizeHtml. The canvas is hidden and
			// inert and its children are not hit tested.
			var svg = document.importNode(svgRoot, true);
			var elts = [svg].concat(Array.prototype.slice.call(svg.getElementsByTagName('*')));
			var removed = [];

			for (var i = 0; i < elts.length; i++)
			{
				var name = String(elts[i].localName || elts[i].nodeName).toLowerCase();

				if (Editor.htmlInCanvasRemovedTags[name])
				{
					removed.push(elts[i]);
				}
				else
				{
					for (var j = elts[i].attributes.length - 1; j >= 0; j--)
					{
						var attr = elts[i].attributes[j];

						if (attr.name.toLowerCase().substring(0, 2) == 'on' ||
							String(attr.localName).toLowerCase().substring(0, 2) == 'on')
						{
							elts[i].removeAttributeNode(attr);
						}
					}
				}
			}

			for (var i = 0; i < removed.length; i++)
			{
				if (removed[i].parentNode != null)
				{
					removed[i].parentNode.removeChild(removed[i]);
				}
			}

			// Waits for the images, which are data URIs after convertImages
			var waitForImage = function(img)
			{
				var done = false;

				var handler = function()
				{
					if (!done)
					{
						done = true;
						loaded();
					}
				};

				pending++;
				img.addEventListener('load', handler);
				img.addEventListener('error', handler);
			};

			var images = svg.getElementsByTagName('image');

			for (var i = 0; i < images.length; i++)
			{
				if (images[i].getAttribute('href') != null ||
					images[i].getAttributeNS(mxConstants.NS_XLINK, 'href') != null)
				{
					waitForImage(images[i]);
				}
			}

			images = svg.getElementsByTagName('img');

			for (var i = 0; i < images.length; i++)
			{
				if (!images[i].complete)
				{
					waitForImage(images[i]);
				}
			}

			// all: initial stops the styles of the page from being inherited,
			// including the visibility of the hidden canvas, except for the
			// direction and custom properties, such as the colors of the theme
			// that the SVG uses with fallbacks, which are reset here
			var vars = [Editor.darkColorVar, Editor.lightColorVar,
				Graph.svgBackgroundVar, Graph.svgForegroundVar];
			svg.style.display = 'block';
			div.setAttribute('drawable', '');
			div.style.cssText = 'all:initial;display:block;direction:ltr;unicode-bidi:normal;' +
				'width:' + w + 'px;height:' + h + 'px;';

			for (var i = 0; i < vars.length; i++)
			{
				if (vars[i] != null)
				{
					div.style.setProperty(vars[i], 'initial');
				}
			}

			div.attachShadow({mode: 'closed'}).appendChild(svg);
			faces = Editor.addHtmlInCanvasFonts(svg);

			canvas.setAttribute('content', 'drawable');
			canvas.setAttribute('inert', '');
			canvas.setAttribute('aria-hidden', 'true');
			canvas.style.cssText = 'position:fixed;left:0;top:0;width:' + w + 'px;height:' + h +
				'px;visibility:hidden;pointer-events:none;';
			canvas.addEventListener('paint', paint);
			canvas.appendChild(div);
			document.body.appendChild(canvas);

			// Forces the layout so that the fonts of the labels start loading
			div.getBoundingClientRect();

			for (var i = 0; i < faces.length; i++)
			{
				if (faces[i].status == 'loading')
				{
					pending++;
					faces[i].loaded.then(loaded, loaded);
				}
			}

			document.fonts.ready.then(loaded, loaded);

			// Started after the copy so that its time does not count
			frameThread = window.setTimeout(function()
			{
				Editor.htmlInCanvasNoFrames = true;
				window.requestAnimationFrame(Editor.resetHtmlInCanvasNoFrames);
				finish(false, 'noFrames');
			}, Editor.htmlInCanvasFrameTimeout);
		}
		catch (e)
		{
			finish(false, 'error');
		}
	};

	/**
	 * The most images of the grid that a PNG export draws, with the rows and
	 * the columns at its edges: at small scales a tile of the grid holds more
	 * tiles of the pattern, so that the export does not freeze the editor (the
	 * tile of 40 units is 0.4 px at 1 %, 6.25 million images for 1000 x 1000
	 * px took 25 s; 65,536 take about a quarter of a second in Chrome).
	 */
	Editor.exportGridMaxTiles = 65536;

	/**
	 * Returns the smallest distance in pixels between the images of the grid
	 * of a PNG export of w x h pixels at which it draws at most
	 * exportGridMaxTiles images. Each loop starts at most a tile and half a
	 * pixel before the edge (the rounded phase of the origin) and draws less
	 * than (w + 0.5) / d + 2 images at a distance of d, so the rows and the
	 * columns at the edges count too, which a thin image has as many of as
	 * tiles inside it (16,384 x 1 px at 0.5 px drew 131,080 images where its
	 * area allowed 65,536, review of jgraph/drawio-dev#2007). Tolerance: half
	 * a pixel more on each side (w + 1) for the sums of the loops. 0 if the
	 * maximum is infinite.
	 */
	Editor.getExportGridMinStep = function(w, h)
	{
		var max = Math.max(16, Editor.exportGridMaxTiles);
		var a = w + 1;
		var b = h + 1;

		// The positive root d of (a / d + 2) * (b / d + 2) = max, in the form
		// that does not subtract two large numbers in its numerator
		return a * b / (Math.sqrt((a + b) * (a + b) + (max - 4) * a * b) - (a + b));
	};

	/**
	 *
	 */
	Editor.prototype.exportToCanvas = function(callback, width, imageCache, background, error, limitHeight,
		ignoreSelection, scale, transparentBackground, addShadow, converter, graph, border, noCrop, grid,
		theme, exportType, cells)
	{
		try
		{
			limitHeight = (limitHeight != null) ? limitHeight : true;
			ignoreSelection = (ignoreSelection != null) ? ignoreSelection : true;
			graph = (graph != null) ? graph : this.graph;
			border = (border != null) ? border : 0;

			// Waits for the outlines of images that edges end on (see Graph.waitForOutlines)
			if (graph.hasPendingOutlines())
			{
				var args = arguments;

				graph.waitForOutlines(mxUtils.bind(this, function()
				{
					this.exportToCanvas.apply(this, args);
				}), 10000);

				return;
			}

			var bg = (transparentBackground) ? null : graph.background;
			
			if (bg == mxConstants.NONE)
			{
				bg = null;
			}
			
			if (bg == null)
			{
				bg = background;
			}
			
			// Handles special case where background is null but transparent is false
			if (bg == null && transparentBackground == false)
			{
				bg = Editor.getDefaultPageBackgroundColor();
			}

			// Takes the crisp offset of strokes of Size: Page at the scale of the
			// image, as the SVG is drawn at scale 1 and enlarged, so that strokes
			// are where the page and its grid have them [jgraph/drawio-desktop#2614].
			// The crop of the page is on whole units at its corner. The crop of the
			// diagram and the selection is on whole units of their bounds, which the
			// offset at scale 1 extends, so those sizes keep it: with the offset at
			// the scale of the image, they cut the top and left strokes (B1 of the
			// release check of 32.7.11, jgraph/drawio-dev#1949), and crops on pixels
			// cut them at other zooms or did not match the size of the export
			// dialogs (reviews of jgraph/drawio-dev#1961). With a width, the scale
			// is not known before the SVG exists and the offset is taken at scale 1;
			// a scale lowered by getMaxCanvasScale keeps it below half a pixel.
			var imgExport = graph.createSvgImageExport();
			imgExport.rasterScale = (width == null && scale != null &&
				exportType == 'page') ? scale : 1;
			// The image shows every dot of the flow cycle (see Graph.getSvg)
			imgExport.staticFlowAnimation = true;

			this.convertImages(graph.getSvg(null, null, border, noCrop, null, ignoreSelection,
				null, imgExport, null, addShadow, null, theme, exportType, cells),
				mxUtils.bind(this, function(svgRoot)
			{
				try
				{
					svgRoot.style.setProperty('-webkit-font-smoothing', 'antialiased');
					svgRoot.style.setProperty('-moz-osx-font-smoothing', 'grayscale');
					
					var img = new Image();
					var htmlInCanvas = false;
					var editor = this;
					
					img.onload = mxUtils.bind(this, function()
					{
				   		try
				   		{
				   			var canvas = document.createElement('canvas');
							var w = parseInt(svgRoot.getAttribute('width'));
							var h = parseInt(svgRoot.getAttribute('height'));
							scale = (scale != null) ? scale : 1;
							
							if (width != null)
							{
								scale = (!limitHeight) ? width / w : Math.min(1, Math.min((width * 3) / (h * 4), width / w));
							}
							
							scale = this.getMaxCanvasScale(w, h, scale);
							w = Math.ceil(scale * w);
							h = Math.ceil(scale * h);
							
							canvas.setAttribute('width', w);
					   		canvas.setAttribute('height', h);
					   		var ctx = canvas.getContext('2d');
					   		
					   		if (bg != null)
					   		{
								var cssBg = mxUtils.getLightDarkColor(bg);
					   			ctx.beginPath();
								ctx.rect(0, 0, w, h);
								ctx.fillStyle = (theme == 'dark' &&
									graph.getAdaptiveColors() != 'none') ?
									cssBg.dark : cssBg.light;
								ctx.fill();

								// Adds the gradient of the page background
								var gradient = graph.getBackgroundGradient(bg);

								if (gradient != null)
								{
									Graph.fillBackgroundGradient(ctx, gradient, w, h,
										theme == 'dark' && graph.getAdaptiveColors() != 'none');
								}
					   		}
		
					   		if (scale != 1)
					   		{
					   			ctx.scale(scale, scale);
					   		}
	
						    function drawImage()
						    {
								// Falls back to the SVG image in a new canvas
								if (htmlInCanvas)
								{
									editor.drawSvgWithHtmlInCanvas(svgRoot, canvas, ctx, function()
									{
										try
										{
											callback(canvas, svgRoot);
										}
										catch (e)
										{
											if (error != null)
											{
												error(e);
											}
										}
									}, function()
									{
										htmlInCanvas = false;
										img.src = Editor.createSvgDataUri(mxUtils.getXml(svgRoot));
									});
								}
						    	// Workaround for broken data URI images in Safari on first export
						   		else if (mxClient.IS_SF)
						   		{			   		
									window.setTimeout(function()
									{
										ctx.drawImage(img, 0, 0);
										callback(canvas, svgRoot);
									}, 0);
						   		}
						   		else
						   		{
						   			ctx.drawImage(img, 0, 0);
						   			callback(canvas, svgRoot);
						   		}
						    };
						    
						    if (grid)
						    {
							    var view = graph.view;
							    var curViewScale = view.scale;
								// The grid of before at scale 1 in the color of the grid as it
								// is, scaled with the image, in every theme and also where the
								// editor draws the adaptive grid or the colors of its theme, so
								// that the export does not depend on the theme of the editor
								// [jgraph/drawio-desktop#2617]
							    view.scale = 1; //Reset the scale temporary to generate unscaled grid image which is then scaled
								// Steps by the size of the tile, which is the grid size if
								// it is at least minGridSize (the loop ends as it is positive),
								// with repeat tiles of the pattern in each direction so that
								// the loop draws at most exportGridMaxTiles images
								var tile = view.getGridLineDistance(null, true) * view.gridSteps;
								var repeat = Math.max(1, Math.ceil(Editor.getExportGridMinStep(w, h) /
									(tile * scale)));
								tile *= repeat;
								// In the colors of the theme of the export, as the background,
								// not of the system or the editor (the tile is an image of its
								// own, see createSvgGrid)
								var gridImage = btoa(unescape(encodeURIComponent(view.createSvgGrid(
									view.gridColor, null, true, repeat, (theme == 'dark' &&
									graph.getAdaptiveColors() != 'none') ? 'dark' : 'light'))));
								var phase = tile * scale;
								view.scale = curViewScale;
								gridImage = 'data:image/svg+xml;base64,' + gridImage;
				                
								// The tiles start at the origin of the diagram in the image,
								// which getSvg records, as Size: Page, Selection Only and the
								// strokes move it away from the corner of the bounds of the
								// graph [jgraph/drawio-desktop#2611]
								var origin = svgRoot.diagramOrigin;

								// The corner of the bounds of the graph of before for an SVG
								// without it (eg. of a getSvg that a plugin replaced)
								if (origin == null)
								{
									var b = graph.getGraphBounds();
									origin = new mxPoint(view.translate.x - b.x / curViewScale + border,
										view.translate.y - b.y / curViewScale + border);
								}

								var background = new Image();

								background.onload = function()
								{
									try
									{
										var x = -Math.round(phase - mxUtils.mod(origin.x * scale, phase));
										var y = -Math.round(phase - mxUtils.mod(origin.y * scale, phase));
			
										for (var i = x; i < w; i += phase)
										{
											for (var j = y; j < h; j += phase)
											{
												// With the size of the tile, which Firefox would round
												// (a tile of 40.5 units at 41, gridSize 10.125)
												ctx.drawImage(background, i / scale, j / scale, tile, tile);
											}
										}
									
										drawImage();
									}
							   		catch (e)
							   		{
							   			if (error != null)
										{
											error(e);
										}
							   		}
								};
								
								background.onerror = function(e)
								{
									if (error != null)
									{
										error(e);
									}
								};
								
								background.src = gridImage;
						    }
						    else
					    	{
						    	drawImage();
					    	}
				   		}
				   		catch (e)
				   		{
				   			if (error != null)
							{
								error(e);
							}
				   		}
					});
					
					img.onerror = function(e)
					{
						//console.log('img', e, img.src);
						
						if (error != null)
						{
							error(e);
						}
					};

					if (addShadow)
					{
						this.graph.addSvgShadow(svgRoot);
					}
					
					if (this.graph.mathEnabled)
					{
						this.addMathCss(svgRoot);
					}
					
					var done = mxUtils.bind(this, function()
					{
						try
						{
							if (this.resolvedFontCss != null)
							{
								this.addFontCss(svgRoot, this.resolvedFontCss);
							}
							
							// Paints HTML labels with the HTML-in-Canvas API, which
							// runs the image handler without loading the SVG image
							if (this.isHtmlInCanvasExport(svgRoot))
							{
								htmlInCanvas = true;
								img.onload();
							}
							else
							{
								img.src = Editor.createSvgDataUri(mxUtils.getXml(svgRoot));
							}
						}
						catch (e)
						{
							if (error != null)
							{
								error(e);
							}
						}
					});
					
					this.embedExtFonts(mxUtils.bind(this, function(extFontsEmbeddedCss)
					{
						try
						{
							if (extFontsEmbeddedCss != null)
							{
								this.addFontCss(svgRoot, extFontsEmbeddedCss);
							}
							
							this.loadFonts(done);
						}
						catch (e)
						{
							if (error != null)
							{
								error(e);
							}
						}
					}));
				}
				catch (e)
				{
					//console.log('src', e, img.src);
					
					if (error != null)
					{
						error(e);
					}
				}
			}), imageCache, converter);
		}
		catch (e)
		{
			if (error != null)
			{
				error(e);
			}
		}
	};
	
	Editor.crcTable = [];
	
	for (var n = 0; n < 256; n++)
	{
		var c = n;
		
		for (var k = 0; k < 8; k++)
		{
			if ((c & 1) == 1)
			{
				c = 0xedb88320 ^ (c >>> 1);
			}
			else
			{
				c >>>= 1;
			}

			Editor.crcTable[n] = c;
		}
	}
	
	Editor.updateCRC = function(crc, data, off, len)
	{
		var c = crc;
	
		for (var n = 0; n < len; n++)
		{
			c = Editor.crcTable[(c ^ data.charCodeAt(off + n)) & 0xff] ^ (c >>> 8);
		}
	
		return c;
	};

	Editor.crc32 = function(str)
	{
	    var crc = 0 ^ (-1);

	    for (var i = 0; i < str.length; i++ )
	    {
	        crc = (crc >>> 8) ^ Editor.crcTable[(crc ^ str.charCodeAt(i)) & 0xFF];
	    }

	    return (crc ^ (-1)) >>> 0;
	};

	/**
	 * Adds the given text to the compressed or non-compressed text chunk.
	 */
	Editor.writeGraphModelToPng = function(data, type, key, value, error)
	{
		var base64 = data.substring(data.indexOf(',') + 1);
		var f = (window.atob) ? atob(base64) : Base64.decode(base64, true);
		var pos = 0;
		
		function fread(d, count)
		{
			var start = pos;
			pos += count;
			
			return d.substring(start, pos);
		};
		
		// Reads unsigned long 32 bit big endian
		function _freadint(d)
		{
			var bytes = fread(d, 4);
			
			return (bytes.charCodeAt(3) + (bytes.charCodeAt(2) << 8) +
				(bytes.charCodeAt(1) << 16) + (bytes.charCodeAt(0) << 24)) >>> 0;
		};
		
		function writeInt(num)
		{
			return String.fromCharCode((num >> 24) & 0x000000ff, (num >> 16) & 0x000000ff,
				(num >> 8) & 0x000000ff, num & 0x000000ff);
		};
		
		// Checks signature
		if (fread(f,8) != String.fromCharCode(137) + 'PNG' + String.fromCharCode(13, 10, 26, 10))
		{
			if (error != null)
			{
				error();
			}
			
			return;
		}
		
		// Reads header chunk
		fread(f,4);
		
		if (fread(f,4) != 'IHDR')
		{
			if (error != null)
			{
				error();
			}
			
			return;
		}
		
		fread(f, 17);
		var result = f.substring(0, pos);
		
		do
		{
			var n = _freadint(f);
			var chunk = fread(f,4);
			
			if (chunk == 'IDAT')
			{
				result = f.substring(0, pos - 8);
				
				if (type == 'pHYs' && key == 'dpi')
				{
					var dpm = Math.round(value / 0.0254); //One inch is equal to exactly 0.0254 meters.
					var chunkData = writeInt(dpm) + writeInt(dpm) + String.fromCharCode(1);
				}
				else
				{
					var chunkData = key + String.fromCharCode(0) +
						((type == 'zTXt') ? String.fromCharCode(0) : '') + 
						value;
				}
				
				var crc = 0xffffffff;
				crc = Editor.updateCRC(crc, type, 0, 4);
				crc = Editor.updateCRC(crc, chunkData, 0, chunkData.length);
				
				result += writeInt(chunkData.length) + type + chunkData + writeInt(crc ^ 0xffffffff);
				result += f.substring(pos - 8, f.length);
				
				break;
			}
			
			result += f.substring(pos - 8, pos - 4 + n);
			fread(f,n);
			fread(f,4);
		}
		while (n);
		
		return 'data:image/png;base64,' + ((window.btoa) ? btoa(result) : Base64.encode(result, true));
	};

	/**
	 * Adds persistence for recent colors
	 */
	if (window.ColorDialog)
	{
		FilenameDialog.filenameHelpLink = 'https://www.drawio.com/doc/faq/save-file-formats'; 
		
		var colorDialogAddRecentColor = ColorDialog.addRecentColor;
		
		ColorDialog.addRecentColor = function(color, max)
		{
			colorDialogAddRecentColor.apply(this, arguments);
			
			mxSettings.setRecentColors(ColorDialog.recentColors);
			mxSettings.save();
		};
		
		var colorDialogResetRecentColors = ColorDialog.resetRecentColors;
		
		ColorDialog.resetRecentColors = function()
		{
			colorDialogResetRecentColors.apply(this, arguments);
			
			mxSettings.setRecentColors(ColorDialog.recentColors);
			mxSettings.save();
		};
	}
	
	// Overrides ID for pages
	if (typeof window.EditDataDialog !== 'undefined')
	{
		EditDataDialog.getDisplayIdForCell = function(ui, cell, optionalGraph)
		{
			var id = null;

			if (optionalGraph != null)
			{
				return null;
			}

			if (ui.editor.graph.getModel().getParent(cell) != null)
			{
				id = cell.getId();
			}
			else if (ui.currentPage != null)
			{
				id = ui.currentPage.getId();
			}

			return id;
		};
	}

	var AddCustomPropertyDialog = function(editorUi, callback)
	{
		var row, td;
		
		var table = document.createElement('table');
		var tbody = document.createElement('tbody');
		table.setAttribute('cellpadding', (mxClient.IS_SF) ? '0' : '2');
		
		row = document.createElement('tr');
		
		td = document.createElement('td');
		td.style.fontSize = '10pt';
		td.style.width = '100px';
		mxUtils.write(td, mxResources.get('name') + ':');
		
		row.appendChild(td);
		
		var nameInput = document.createElement('input');
		nameInput.style.width = '180px';

		td = document.createElement('td');
		td.appendChild(nameInput);
		row.appendChild(td);
		
		tbody.appendChild(row);
			
		row = document.createElement('tr');
		
		td = document.createElement('td');
		td.style.fontSize = '10pt';
		mxUtils.write(td, mxResources.get('type') + ':');
		
		row.appendChild(td);
		
		var typeSelect = document.createElement('select');
		typeSelect.style.width = '180px';

		var boolOption = document.createElement('option');
		boolOption.setAttribute('value', 'bool');
		mxUtils.write(boolOption, mxResources.get('bool'));
		typeSelect.appendChild(boolOption);
		
		var clrOption = document.createElement('option');
		clrOption.setAttribute('value', 'color');
		mxUtils.write(clrOption, mxResources.get('color'));
		typeSelect.appendChild(clrOption);
		
		var enumOption = document.createElement('option');
		enumOption.setAttribute('value', 'enum');
		mxUtils.write(enumOption, mxResources.get('enum'));
		typeSelect.appendChild(enumOption);

		var floatOption = document.createElement('option');
		floatOption.setAttribute('value', 'float');
		mxUtils.write(floatOption, mxResources.get('float'));
		typeSelect.appendChild(floatOption);

		var intOption = document.createElement('option');
		intOption.setAttribute('value', 'int');
		mxUtils.write(intOption, mxResources.get('int'));
		typeSelect.appendChild(intOption);
		
		var strOption = document.createElement('option');
		strOption.setAttribute('value', 'string');
		mxUtils.write(strOption, mxResources.get('string'));
		typeSelect.appendChild(strOption);

		td = document.createElement('td');
		td.appendChild(typeSelect);
		row.appendChild(td);
		
		tbody.appendChild(row);
		
		row = document.createElement('tr');

		td = document.createElement('td');
		td.style.fontSize = '10pt';
		mxUtils.write(td, mxResources.get('dispName') + ':');
		
		row.appendChild(td);
		
		var dispNameInput = document.createElement('input');
		dispNameInput.style.width = '180px';

		td = document.createElement('td');
		td.appendChild(dispNameInput);
		row.appendChild(td);

		tbody.appendChild(row);

		var listRow = document.createElement('tr');

		td = document.createElement('td');
		td.style.fontSize = '10pt';
		mxUtils.write(td, mxResources.get('enumList') + ' (csv):');
		
		listRow.appendChild(td);
		
		var enumListInput = document.createElement('input');
		enumListInput.style.width = '180px';

		td = document.createElement('td');
		td.appendChild(enumListInput);
		listRow.appendChild(td);

		listRow.style.display = 'none';
		tbody.appendChild(listRow);
		
		table.appendChild(tbody);
		
		function typeChanged()
		{
			if (typeSelect.value === 'enum')
			{
				listRow.style.display = '';
				this.container.parentNode.style.height = "150px";
				
			}
			else
			{
				listRow.style.display = 'none';
				this.container.parentNode.style.height = "130px";
			}
		};
		
		mxEvent.addListener(typeSelect, 'change', mxUtils.bind(this, typeChanged));

		row = document.createElement('tr');
		td = document.createElement('td');
		td.setAttribute('align', 'right');
		td.style.paddingTop = '22px';
		td.colSpan = 2;
		
		var addBtn = mxUtils.button(mxResources.get('add'), mxUtils.bind(this, function()
		{
	    	var name = nameInput.value;

	    	if (name == "")
    		{
	    		nameInput.style.border = "1px solid red";
	    		return;
    		}
	    	
			var type = typeSelect.value;
	    	var dispName = dispNameInput.value;

	    	if (dispName == "")
    		{
	    		dispNameInput.style.border = "1px solid red";
	    		return;
    		}

	    	var enumList = enumListInput.value;
			
	    	if (enumList == "" && type == "enum")
    		{
	    		enumListInput.style.border = "1px solid red";
	    		return;
	    		
    		}
	    	
			if (enumList != null)
			{
				enumList = enumList.split(',');
				
				for (var i = 0; i < enumList.length; i++)
				{
					enumList[i] = enumList[i].trim();
				}
			}
			
			if (callback)
			{
				callback(editorUi, name, type, dispName, enumList);
				editorUi.hideDialog();
			}
		}));
		addBtn.className = 'geBtn gePrimaryBtn';
		
		var cancelBtn = mxUtils.button(mxResources.get('cancel'), function()
		{
			editorUi.hideDialog();
		});
		cancelBtn.className = 'geBtn';
		
		if (editorUi.editor.cancelFirst)
		{
			td.appendChild(cancelBtn);
			td.appendChild(addBtn);
		}
		else
		{
			td.appendChild(addBtn);
			td.appendChild(cancelBtn);
		}

		row.appendChild(td);
		tbody.appendChild(row);
		table.appendChild(tbody);
		this.container = table;
	};
	
	if (window.StyleFormatPanel != null)
	{
		var formatInit = Format.prototype.init;
		
		Format.prototype.init = function()
		{
			formatInit.apply(this, arguments);

			this.editorUi.editor.addListener('fileLoaded', this.update);
		};

		var formatRefresh = Format.prototype.refresh;
		
		Format.prototype.refresh = function()
		{
			if (this.editorUi.getCurrentFile() != null || urlParams['embed'] == '1' ||
				this.editorUi.editor.chromeless)
			{
				formatRefresh.apply(this, arguments);
			}
			else
			{
				this.clear();
			}
		};

		/**
		 * The named themes of the Style tab (the feature namedThemes) as the
		 * Diagram tab of Fusion names them: Default and the Classic colors
		 * (Editor.fusionClassicThemes, with their adjusted entries and
		 * textDefault). With the configuration key styles its entries, each
		 * with its name (Editor.getStyleThemeName) or Theme n, and one
		 * Default (DiagramStylePanel.getNamedGraphStyles in Format.js).
		 */
		var diagramStylePanelGetNamedGraphStyles = DiagramStylePanel.prototype.getNamedGraphStyles;

		DiagramStylePanel.prototype.getNamedGraphStyles = function()
		{
			var result = diagramStylePanelGetNamedGraphStyles.apply(this, arguments);

			if (Editor.config != null && Editor.config.styles != null)
			{
				for (var i = 0; i < result.length; i++)
				{
					var s = Editor.styles[result[i].index];
					var name = (s != null) ? Editor.getStyleThemeName(s.name) : null;

					if (name != null)
					{
						result[i].name = name;
					}
				}
			}
			else if (Editor.styles != null && Editor.fusionClassicThemes != null)
			{
				result = [{name: mxResources.get('default'), index: 0}];

				for (var i = 0; i < Editor.fusionClassicThemes.length; i++)
				{
					var t = Editor.fusionClassicThemes[i];

					if (Editor.styles[t.index] != null)
					{
						result.push({name: mxResources.get(t.name), index: t.index,
							entry: t.entry, textDefault: t.textDefault});
					}
				}
			}

			return result;
		};

		/**
		 * The grid of the Style tab of Simple applies and shows a theme as
		 * the named tiles of Simple did (the row namedThemes, on in Simple
		 * online until 23 November 2026; Codex, PR 1525): a click is one edit
		 * with the current styles of new cells (Format.CurrentStyleChange),
		 * so undo and redo also give new cells the theme they had, a click
		 * that changes nothing is no undo step and one on an empty page is
		 * an undo step that does not modify the file; Teal and Navy of the
		 * default themes give free text the default font color, also in the
		 * preview, as the grid leaves the page white (textDefault of
		 * Editor.fusionClassicThemes, not with the configuration key styles).
		 * Classic, Sketch, Minimal and Atlas keep the grid of before
		 * (DiagramStylePanel.getGraphStyleGridTheme in Format.js).
		 */
		DiagramStylePanel.prototype.getGraphStyleGridTheme = function(index, entry)
		{
			var theme = null;

			if (Editor.getFeatureTheme() == 'simple')
			{
				theme = {index: index, entry: entry};

				if ((Editor.config == null || Editor.config.styles == null) &&
					Editor.fusionClassicThemes != null)
				{
					for (var i = 0; i < Editor.fusionClassicThemes.length; i++)
					{
						var t = Editor.fusionClassicThemes[i];

						if (t.index == index && t.textDefault)
						{
							theme.textDefault = true;
						}
					}
				}
			}

			return theme;
		};

		/**
		 * Option is not visible in default theme.
		 */
	    DiagramFormatPanel.prototype.isMathOptionVisible = function(div)
	    {
			return (Editor.currentTheme == 'simple' ||
				Editor.currentTheme == 'sketch' ||
				Editor.currentTheme == 'min');
	    };
	    
		/**
		 * Adds autosave and math typesetting options.
		 */
		var diagramFormatPanelAddOptions = DiagramFormatPanel.prototype.addOptions;

		DiagramFormatPanel.prototype.addOptions = function(div)
		{
			div = diagramFormatPanelAddOptions.apply(this, arguments);
			
			var ui = this.editorUi;
			var editor = ui.editor;
			var graph = editor.graph;

			// Adds autosave option
			if (graph.isEnabled())
			{
				var file = ui.getCurrentFile();

				if (file != null && file.isAutosaveOptional())
				{
					div.appendChild(this.createOption(mxResources.get('autosave'), function()
					{
						return ui.editor.autosave;
					}, function(checked)
					{
						ui.editor.setAutosave(checked);
						
						if (ui.editor.autosave && file.isModified())
						{
							file.fileChanged();
						}
					},
					{
						install: function(apply)
						{
							this.listener = function()
							{
								apply(ui.editor.autosave);
							};
							
							ui.editor.addListener('autosaveChanged', this.listener);
						},
						destroy: function()
						{
							ui.editor.removeListener(this.listener);
						}
					}));
				}
			}
			
			// Adds math option
	        if (this.isMathOptionVisible() && graph.isEnabled() && typeof(DrawioMathJax) !== 'undefined')
	        {
				var option = this.createOption(mxResources.get('mathematicalTypesetting'), function()
				{
					return graph.mathEnabled;
				}, function(checked)
				{
					ui.actions.get('mathematicalTypesetting').funct();
				},
				{
					install: function(apply)
					{
						this.listener = function()
						{
							apply(graph.mathEnabled);
						};
						
						ui.addListener('mathEnabledChanged', this.listener);
					},
					destroy: function()
					{
						ui.removeListener(this.listener);
					}
				});
				
				div.appendChild(option);
				
				if (!ui.isOffline() || mxClient.IS_CHROMEAPP || EditorUi.isElectronApp)
				{
					option.appendChild(ui.menus.createHelpLink(
						'https://www.drawio.com/doc/faq/math-typesetting'));
				}
			}
			
			return div;
		};

		mxCellRenderer.prototype.defaultVertexShape.prototype.customProperties = [
	        {name: 'arcSize', dispName: 'Arc size', type: 'float', min:0, defVal: mxConstants.LINE_ARCSIZE},
	        {name: 'absoluteArcSize', dispName: 'Abs. arc size', type: 'bool', defVal: false},
	        Editor.roundedPerimeterProperty,
	        {name: 'footerSize', dispName: 'Footer size', type: 'float', min: 0, defVal: 0},
	        // primary shows the color in the style panel (see getCustomColors)
	        // for cells that actually have a footer
	        {name: 'footerColor', dispName: 'Footer color', type: 'color', defVal: null,
	        	primary: true, isVisible: function(state, format)
	        	{
	        		return mxUtils.getValue(state.style, 'footerSize', 0) > 0;
	        	}}
	      ];

		mxCellRenderer.defaultShapes['ellipse'].prototype.customProperties = [
	        {name: 'centerRadius', dispName: 'Center radius', type: 'float', min: 0, defVal: 0},
	        // primary shows the color in the style panel (see getCustomColors)
	        // for ellipses that actually have a center circle (UML final states)
	        {name: 'centerColor', dispName: 'Center color', type: 'color', defVal: null,
	        	primary: true, isVisible: function(state, format)
	        	{
	        		return mxUtils.getValue(state.style, 'centerRadius', 0) > 0;
	        	}}
	      ];

		mxCellRenderer.defaultShapes['link'].prototype.customProperties = [
	        {name: 'width', dispName: 'Width', type: 'float', min:0, defVal: 4}
		];

		mxCellRenderer.defaultShapes['zigzag'].prototype.customProperties = [
	        {name: 'size', dispName: 'Size', type: 'float', min:5, defVal: 20}
		];

		mxCellRenderer.defaultShapes['flexArrow'].prototype.customProperties = [
	        {name: 'width', dispName: 'Width', type: 'float', min:0, defVal: 10},
	        {name: 'startWidth', dispName: 'Start width', type: 'float', min:0, defVal: 20},
	        {name: 'endWidth', dispName: 'End width', type: 'float', min:0, defVal: 20}
		];

		mxCellRenderer.defaultShapes['taperedArrow'].prototype.customProperties = [
	        {name: 'startWidth', dispName: 'Start width', type: 'float', min:0,
	        	defVal: mxCellRenderer.defaultShapes['taperedArrow'].prototype.defaultStartWidth},
	        {name: 'endWidth', dispName: 'End width', type: 'float', min:0,
	        	defVal: mxCellRenderer.defaultShapes['taperedArrow'].prototype.defaultEndWidth}
		];

		mxCellRenderer.defaultShapes['process'].prototype.customProperties = [
			{name: 'size', dispName: 'Indent', type: 'float', min: 0, max: 0.5, defVal: 0.1},
			Editor.roundedPerimeterProperty
		];

		mxCellRenderer.defaultShapes['rhombus'].prototype.customProperties = [
	        {name: 'arcSize', dispName: 'Arc size', type: 'float', min:0, max: 50, defVal: mxConstants.LINE_ARCSIZE},
	        Editor.roundedPerimeterProperty,
	        {name: 'double', dispName: 'Double', type: 'bool', defVal: false}
		];
		
		mxCellRenderer.defaultShapes['partialRectangle'].prototype.customProperties = [
	        {name: 'top', dispName: 'Top line', type: 'bool', defVal: true},
	        {name: 'bottom', dispName: 'Bottom line', type: 'bool', defVal: true},
	        {name: 'left', dispName: 'Left line', type: 'bool', defVal: true},
	        {name: 'right', dispName: 'Right line', type: 'bool', defVal: true}
        ];
		
		mxCellRenderer.defaultShapes['parallelogram'].prototype.customProperties = [
	        {name: 'arcSize', dispName: 'Arc size', type: 'float', min:0, defVal: mxConstants.LINE_ARCSIZE},
	        Editor.roundedPerimeterProperty,
			{name: 'size', dispName: 'Slope angle', type: 'float', min:0, max: 1, defVal: 0.2, isVisible: function(state)
			{
				return mxUtils.getValue(state.style, 'fixedSize', '0') == '0';
			}},
	        {name: 'size', dispName: 'Slope angle', type: 'float', min:0, defVal: 20, isVisible: function(state)
			{
				return mxUtils.getValue(state.style, 'fixedSize', '0') == '1';
			}}
		];
		
		mxCellRenderer.defaultShapes['hexagon'].prototype.customProperties = [
	        {name: 'arcSize', dispName: 'Arc size', type: 'float', min:0, defVal: mxConstants.LINE_ARCSIZE},
	        Editor.roundedPerimeterProperty,
			{name: 'size', dispName: 'Slope angle', type: 'float', min:0, max: 1, defVal: 0.25, isVisible: function(state)
			{
				return mxUtils.getValue(state.style, 'fixedSize', '0') == '0';
			}},
	        {name: 'size', dispName: 'Slope angle', type: 'float', min:0, defVal: 25, isVisible: function(state)
			{
				return mxUtils.getValue(state.style, 'fixedSize', '0') == '1';
			}}
		];
		
		mxCellRenderer.defaultShapes['triangle'].prototype.customProperties = [
	        {name: 'arcSize', dispName: 'Arc size', type: 'float', min:0, defVal: mxConstants.LINE_ARCSIZE},
	        Editor.roundedPerimeterProperty
		];
		
		mxCellRenderer.defaultShapes['document'].prototype.customProperties = [
	        {name: 'size', dispName: 'Size', type: 'float', defVal: 0.3, min:0, max:1},
	        {name: 'arcSize', dispName: 'Arc size', type: 'float', min:0, defVal: mxConstants.LINE_ARCSIZE},
	        {name: 'boundedLbl', dispName: 'Bounded label', type: 'bool', defVal: false}
		];
		
		mxCellRenderer.defaultShapes['internalStorage'].prototype.customProperties = [
	        {name: 'arcSize', dispName: 'Arc size', type: 'float', min:0, defVal: mxConstants.LINE_ARCSIZE},
	        Editor.roundedPerimeterProperty,
	        {name: 'dx', dispName: 'Left line', type: 'float', min:0, defVal: 20},
	        {name: 'dy', dispName: 'Top line', type: 'float', min:0, defVal: 20}
		];
		
		mxCellRenderer.defaultShapes['cube'].prototype.customProperties = [
	        {name: 'size', dispName: 'Size', type: 'float', min:0, defVal:20 },
	        {name: 'darkOpacity', dispName: 'Dark opacity', type: 'float', min:-1, max:1, defVal:0 },
	        {name: 'darkOpacity2', dispName: 'Dark opacity 2', type: 'float', min:-1, max:1, defVal:0 },
	        {name: 'boundedLbl', dispName: 'Bounded label', type: 'bool', defVal: false}
		];

		mxCellRenderer.defaultShapes['cylinder'].prototype.customProperties = [
	        {name: 'boundedLbl', dispName: 'Bounded label', type: 'bool', defVal: false}
		];

		mxCellRenderer.defaultShapes['cylinder3'].prototype.customProperties = [
	        {name: 'boundedLbl', dispName: 'Bounded label', type: 'bool', defVal: false}
		];

		mxCellRenderer.defaultShapes['umlState'].prototype.customProperties = [
	        {name: 'boundedLbl', dispName: 'Bounded label', type: 'bool', defVal: false}
		];
		
		mxCellRenderer.defaultShapes['step'].prototype.customProperties = [
			{name: 'arcSize', dispName: 'Arc size', type: 'float', min:0, defVal: mxConstants.LINE_ARCSIZE},
			Editor.roundedPerimeterProperty,
	        {name: 'size', dispName: 'Notch size', type: 'float', min:0, defVal:20},
	        {name: 'fixedSize', dispName: 'Fixed size', type: 'bool', defVal:true}
		];
		
		mxCellRenderer.defaultShapes['trapezoid'].prototype.customProperties = [
	        {name: 'arcSize', dispName: 'Arc size', type: 'float', min:0, defVal: mxConstants.LINE_ARCSIZE},
	        Editor.roundedPerimeterProperty,
	        {name: 'size', dispName: 'Slope angle', type: 'float', min:0, max: 1, defVal: 0.2}
		];
		
		mxCellRenderer.defaultShapes['tape'].prototype.customProperties = [
	        {name: 'size', dispName: 'Size', type: 'float', min:0, max:1, defVal:0.4 },
	        {name: 'arcSize', dispName: 'Arc size', type: 'float', min:0, defVal: mxConstants.LINE_ARCSIZE},
	        {name: 'boundedLbl', dispName: 'Bounded label', type: 'bool', defVal: false}
		];
		
		mxCellRenderer.defaultShapes['note'].prototype.customProperties = [
	        {name: 'size', dispName: 'Fold size', type: 'float', min:0, defVal: 30},
	        {name: 'darkOpacity', dispName: 'Dark opacity', type: 'float', min:-1, max:1, defVal:0 },
	    ];

		mxCellRenderer.defaultShapes['note2'].prototype.customProperties = [
	        {name: 'boundedLbl', dispName: 'Bounded label', type: 'bool', defVal: false}
		];
		
		mxCellRenderer.defaultShapes['card'].prototype.customProperties = [
	        {name: 'arcSize', dispName: 'Arc size', type: 'float', min:0, defVal: mxConstants.LINE_ARCSIZE},
	        {name: 'size', dispName: 'Cutoff size', type: 'float', min:0, defVal: 30}
	    ];
		
		mxCellRenderer.defaultShapes['callout'].prototype.customProperties = [
	        {name: 'arcSize', dispName: 'Arc size', type: 'float', min:0, defVal: mxConstants.LINE_ARCSIZE},
	        {name: 'base', dispName: 'Callout width', type: 'float', min:0, defVal: 20},
	        {name: 'size', dispName: 'Callout length', type: 'float', min:0, defVal: 30},
	        {name: 'position', dispName: 'Callout position', type: 'float', min:0, max:1, defVal: 0.5},
	        {name: 'position2', dispName: 'Callout tip position', type: 'float', min:0, max:1, defVal: 0.5}
	    ];

		mxCellRenderer.defaultShapes['wedgeCallout'].prototype.customProperties = [
	        {name: 'arcSize', dispName: 'Arc size', type: 'float', min:0, defVal: mxConstants.LINE_ARCSIZE},
	        {name: 'tipX', dispName: 'Tip X', type: 'float', min:-100, max:100, defVal: -0.25},
	        {name: 'tipY', dispName: 'Tip Y', type: 'float', min:-100, max:100, defVal: 1},
	        {name: 'base', dispName: 'Callout width', type: 'float', min:0, defVal: 20}
	    ];

		mxCellRenderer.defaultShapes['folder'].prototype.customProperties = [
	        {name: 'tabWidth', dispName: 'Tab width', type: 'float'},
	        {name: 'tabHeight', dispName: 'Tab height', type: 'float'},
	        {name: 'tabPosition', dispName: 'Tap position', type: 'enum',
	        	enumList: [{val: 'left', dispName: 'Left'}, {val: 'right', dispName: 'Right'}]
	        },
	        {name: 'boundedLbl', dispName: 'Bounded label', type: 'bool', defVal: false}
	    ];
		
		mxCellRenderer.defaultShapes['swimlane'].prototype.customProperties = [
	        {name: 'arcSize', dispName: 'Arc size', type: 'float', min:0, defVal: 15},
	        {name: 'absoluteArcSize', dispName: 'Abs. arc size', type: 'bool', defVal: false},
	        {name: 'startSize', dispName: 'Header size', type: 'float'},
	        {name: 'footerSize', dispName: 'Footer size', type: 'float', min: 0, defVal: 0},
			{name: 'swimlaneHead', dispName: 'Head border', type: 'bool', defVal: true},
			{name: 'swimlaneBody', dispName: 'Body border', type: 'bool', defVal: true},
	        {name: 'horizontal', dispName: 'Horizontal', type: 'bool', defVal: true},
	        {name: 'separatorColor', dispName: 'Separator color', type: 'color', defVal: null},
	        {name: 'fixedHeader', dispName: 'Fixed header', type: 'bool', defVal: true,
				getDefaultValue: function(state, format)
				{
					var shape = mxCellRenderer.defaultShapes[mxUtils.getValue(state.style, 'shape', '')];
					return (shape != null && shape.prototype.fixedHeaderDefault != null) ?
						(shape.prototype.fixedHeaderDefault ? '1' : '0') : '1';
				}},
	    ];

		mxCellRenderer.defaultShapes['table'].prototype.customProperties = [
			{name: 'rowLines', dispName: 'Row lines', type: 'bool', defVal: true},
			{name: 'columnLines', dispName: 'Column lines', type: 'bool', defVal: true},
			{name: 'fixedRows', dispName: 'Fixed rows', type: 'bool', defVal: false},
			{name: 'resizeLast', dispName: 'Resize last column', type: 'bool', defVal: false},
			{name: 'resizeLastRow', dispName: 'Resize last row', type: 'bool', defVal: false},
			{name: 'tableRender', dispName: 'Borders', type: 'enum', defVal: 'separate',
				enumList: [{val: 'separate', dispName: 'Separate'}, {val: 'collapsed', dispName: 'Collapsed'}]}].
			concat(mxCellRenderer.defaultShapes['swimlane'].prototype.customProperties).
			concat(mxCellRenderer.defaultShapes['partialRectangle'].prototype.customProperties);

		mxCellRenderer.defaultShapes['tableRow'].prototype.customProperties =
			mxCellRenderer.defaultShapes['swimlane'].prototype.customProperties.
			concat(mxCellRenderer.defaultShapes['partialRectangle'].prototype.customProperties);
		
		mxCellRenderer.defaultShapes['doubleEllipse'].prototype.customProperties = [
	        {name: 'margin', dispName: 'Indent', type: 'float', min:0, defVal:4}
	    ];
		
		mxCellRenderer.defaultShapes['ext'].prototype.customProperties = [
	        {name: 'arcSize', dispName: 'Arc size', type: 'float', min:0, defVal: 15},
			{name: 'double', dispName: 'Double', type: 'bool', defVal: false},
	        {name: 'margin', dispName: 'Indent', type: 'float', min: 0, defVal:0}
	    ];
		
		mxCellRenderer.defaultShapes['curlyBracket'].prototype.customProperties = [
			{name: 'rounded', dispName: 'Rounded', type: 'bool', defVal: true},
	        {name: 'size', dispName: 'Size', type: 'float', min:0, max: 1, defVal: 0.5}
	    ];
		
		mxCellRenderer.defaultShapes['image'].prototype.customProperties = [
			{name: 'imageAspect', dispName: 'Fixed image aspect', type: 'bool', defVal:true}
	    ];
		
		mxCellRenderer.defaultShapes['label'].prototype.customProperties = [
			{name: 'imageAspect', dispName: 'Fixed image aspect', type: 'bool', defVal:true},
			{name: 'imageAlign', dispName: 'Image align', type: 'enum',
				enumList: [{val: 'left', dispName: 'Left'}, 
						   {val: 'center', dispName: 'Center'}, 
						   {val: 'right', dispName: 'Right'}], defVal: 'left'},
			{name: 'imageVerticalAlign', dispName: 'Image vertical align', type: 'enum',
				enumList: [{val: 'top', dispName: 'Top'}, 
					       {val: 'middle', dispName: 'Middle'}, 
					       {val: 'bottom', dispName: 'Bottom'}], defVal: 'middle'},
	        {name: 'imageWidth', dispName: 'Image width', type: 'float', min:0, defVal: 24},
	        {name: 'imageHeight', dispName: 'Image height', type: 'float', min:0, defVal: 24},
	        {name: 'arcSize', dispName: 'Arc size', type: 'float', min:0, defVal: 12},
	        {name: 'absoluteArcSize', dispName: 'Abs. arc size', type: 'bool', defVal: false},
	        Editor.roundedPerimeterProperty,
	        {name: 'footerSize', dispName: 'Footer size', type: 'float', min: 0, defVal: 0},
	        // primary shows the color in the style panel (see getCustomColors)
	        // for cells that actually have a footer
	        {name: 'footerColor', dispName: 'Footer color', type: 'color', defVal: null,
	        	primary: true, isVisible: function(state, format)
	        	{
	        		return mxUtils.getValue(state.style, 'footerSize', 0) > 0;
	        	}}
	    ];
		
		mxCellRenderer.defaultShapes['dataStorage'].prototype.customProperties = [
	        {name: 'size', dispName: 'Size', type: 'float', min:0, max:1, defVal:0.1 },
	        {name: 'arcSize', dispName: 'Arc size', type: 'float', min:0, defVal: mxConstants.LINE_ARCSIZE}
		];
		
		mxCellRenderer.defaultShapes['or'].prototype.customProperties = [
	        {name: 'arcSize', dispName: 'Arc size', type: 'float', min:0, defVal: mxConstants.LINE_ARCSIZE}
		];
		
		mxCellRenderer.defaultShapes['xor'].prototype.customProperties = [
	        {name: 'arcSize', dispName: 'Arc size', type: 'float', min:0, defVal: mxConstants.LINE_ARCSIZE}
		];
		
		mxCellRenderer.defaultShapes['manualInput'].prototype.customProperties = [
	        {name: 'size', dispName: 'Size', type: 'float', min:0, defVal:30 },
	        {name: 'arcSize', dispName: 'Arc size', type: 'float', min:0, defVal: 20},
	        {name: 'boundedLbl', dispName: 'Bounded label', type: 'bool', defVal: false}
		];
		
		mxCellRenderer.defaultShapes['loopLimit'].prototype.customProperties = [
	        {name: 'size', dispName: 'Size', type: 'float', min:0, defVal:20 },
	        {name: 'arcSize', dispName: 'Arc size', type: 'float', min:0, defVal: 20}
		];
		
		mxCellRenderer.defaultShapes['offPageConnector'].prototype.customProperties = [
	        {name: 'size', dispName: 'Size', type: 'float', min:0, defVal:38 },
	        {name: 'arcSize', dispName: 'Arc size', type: 'float', min:0, defVal: 20}
		];
		
		mxCellRenderer.defaultShapes['display'].prototype.customProperties = [
	        {name: 'size', dispName: 'Size', type: 'float', min: 0, max: 1, defVal: 0.25 }
		];
		
		mxCellRenderer.defaultShapes['singleArrow'].prototype.customProperties = [
	        {name: 'arrowWidth', dispName: 'Arrow width', type: 'float', min: 0, max: 1, defVal: 0.3 },
	        {name: 'arrowSize', dispName: 'Arrowhead length', type: 'float', min: 0, max: 1, defVal: 0.2 }
		];
		
		mxCellRenderer.defaultShapes['doubleArrow'].prototype.customProperties = [
	        {name: 'arrowWidth', dispName: 'Arrow width', type: 'float', min: 0, max: 1, defVal: 0.3 },
	        {name: 'arrowSize', dispName: 'Arrowhead length', type: 'float', min: 0, max: 1, defVal: 0.2 }
		];
		
		mxCellRenderer.defaultShapes['cross'].prototype.customProperties = [
	        {name: 'size', dispName: 'Size', type: 'float', min: 0, max: 1, defVal: 0.2 }
		];
		
		mxCellRenderer.defaultShapes['corner'].prototype.customProperties = [
	        {name: 'dx', dispName: 'Width1', type: 'float', min: 0, defVal: 20 },
	        {name: 'dy', dispName: 'Width2', type: 'float', min: 0, defVal: 20 }
		];
		
		mxCellRenderer.defaultShapes['tee'].prototype.customProperties = [
	        {name: 'dx', dispName: 'Width1', type: 'float', min: 0, defVal: 20 },
	        {name: 'dy', dispName: 'Width2', type: 'float', min: 0, defVal: 20 }
		];
		
		mxCellRenderer.defaultShapes['umlLifeline'].prototype.customProperties = [
			{name: 'participant', dispName:'Participant', type:'enum', defVal:'none', enumList:[
				{val:'none', dispName: 'Default'},
				{val:'umlActor', dispName: 'Actor'},
				{val:'umlBoundary', dispName: 'Boundary'},
				{val:'umlEntity', dispName: 'Entity'},
				{val:'umlControl', dispName: 'Control'},
				]},
			{name: 'size', dispName:'Height', type:'float', defVal:40, min:0},
			{name: 'lifelineMirror', dispName:'Mirror head', type:'bool', defVal:false}
		];
		
		mxCellRenderer.defaultShapes['umlFrame'].prototype.customProperties = [
			{name: 'width', dispName:'Title width', type:'float', defVal:60, min:0},
			{name: 'height', dispName:'Title height', type:'float', defVal:30, min:0}
		];

		// Space between the lanes of a tie (see mxGraphView.updateTieLayout)
		mxCellRenderer.defaultShapes['tie'].prototype.customProperties = [
			{name: 'tieSpacing', dispName: 'Spacing', type: 'float', min: 0,
				max: Graph.prototype.maxTieSpacing, defVal: Graph.prototype.defaultTieSpacing}
		];

		/**
		 * Configures global color schemes.
		 */
		StyleFormatPanel.prototype.defaultColorSchemes = [[{fill: '', stroke: ''}, {fill: '#f5f5f5', stroke: '#666666', font: '#333333'},
			{fill: '#dae8fc', stroke: '#6c8ebf'}, {fill: '#d5e8d4', stroke: '#82b366'},
			{fill: '#ffe6cc', stroke: '#d79b00'}, {fill: '#fff2cc', stroke: '#d6b656'},
			{fill: '#f8cecc', stroke: '#b85450'}, {fill: '#e1d5e7', stroke: '#9673a6'}],
			[{fill: '', stroke: ''}, {fill: '#60a917', stroke: '#2D7600', font: '#ffffff'},
			{fill: '#008a00', stroke: '#005700', font: '#ffffff'}, {fill: '#1ba1e2', stroke: '#006EAF', font: '#ffffff'},
			{fill: '#0050ef', stroke: '#001DBC', font: '#ffffff'}, {fill: '#6a00ff', stroke: '#3700CC', font: '#ffffff'},
			//{fill: '#aa00ff', stroke: '#7700CC', font: '#ffffff'},
			{fill: '#d80073', stroke: '#A50040', font: '#ffffff'}, {fill: '#a20025', stroke: '#6F0000', font: '#ffffff'}],
			[{fill: '#e51400', stroke: '#B20000', font: '#ffffff'}, {fill: '#fa6800', stroke: '#C73500', font: '#000000'},
			{fill: '#f0a30a', stroke: '#BD7000', font: '#000000'}, {fill: '#e3c800', stroke: '#B09500', font: '#000000'},
			{fill: '#6d8764', stroke: '#3A5431', font: '#ffffff'}, {fill: '#647687', stroke: '#314354', font: '#ffffff'},
			{fill: '#76608a', stroke: '#432D57', font: '#ffffff'}, {fill: '#a0522d', stroke: '#6D1F00', font: '#ffffff'}],
			[{fill: '', stroke: ''}, {fill: mxConstants.NONE, stroke: ''},
			{fill: '#fad7ac', stroke: '#b46504'}, {fill: '#fad9d5', stroke: '#ae4132'},
			{fill: '#b0e3e6', stroke: '#0e8088'}, {fill: '#b1ddf0', stroke: '#10739e'},
			{fill: '#d0cee2', stroke: '#56517e'}, {fill: '#bac8d3', stroke: '#23445d'}],
		    [{fill: '', stroke: ''},
			{fill: '#f5f5f5', stroke: '#666666', gradient: '#b3b3b3'},
			{fill: '#dae8fc', stroke: '#6c8ebf', gradient: '#7ea6e0'},
			{fill: '#d5e8d4', stroke: '#82b366', gradient: '#97d077'},
			{fill: '#ffcd28', stroke: '#d79b00', gradient: '#ffa500'},
			{fill: '#fff2cc', stroke: '#d6b656', gradient: '#ffd966'},
			{fill: '#f8cecc', stroke: '#b85450', gradient: '#ea6b66'},
			{fill: '#e6d0de', stroke: '#996185', gradient: '#d5739d'}],
			[{fill: '', stroke: ''}, {fill: '#eeeeee', stroke: '#36393d'},
			{fill: '#f9f7ed', stroke: '#36393d'}, {fill: '#ffcc99', stroke: '#36393d'},
			{fill: '#cce5ff', stroke: '#36393d'}, {fill: '#ffff88', stroke: '#36393d'},
			{fill: '#cdeb8b', stroke: '#36393d'}, {fill: '#ffcccc', stroke: '#36393d'}]];
		
		/**
		 * Configures custom color schemes.
		 */
		StyleFormatPanel.prototype.customColorSchemes = null;
		
		/**
		 * Adds predefiend styles.
		 */
		var styleFormatPanelInit = StyleFormatPanel.prototype.init;
		
		StyleFormatPanel.prototype.init = function()
		{
			var sstate = this.editorUi.getSelectionState();

			if (this.defaultColorSchemes != null && this.defaultColorSchemes.length > 0 &&
				sstate.cells.length > 0)
			{
				this.container.appendChild(this.addStyles(this.createPanel()));
			}
			
			styleFormatPanelInit.apply(this, arguments);

			if (sstate.customProperties != null)
			{
				this.container.appendChild(this.addProperties(
					this.createPanel(), sstate.customProperties,
					sstate));
			}
		};

		/**
		 * Overridden to add copy and paste style.
		 */
		var styleFormatPanelAddStyleOps = StyleFormatPanel.prototype.addStyleOps;
		
		StyleFormatPanel.prototype.addStyleOps = function(div)
		{
			var ss = this.editorUi.getSelectionState();

			if (ss.cells.length == 1)
			{
				this.addActions(div, ['copyStyle', 'pasteStyle']);
			}
			else if (ss.cells.length >= 1)
			{
				this.addActions(div, ['pasteStyle', 'pasteData']);
			}

			styleFormatPanelAddStyleOps.apply(this, arguments);
			
			return div;
		};

		/**
		 * Initial collapsed state of the properties panel.
		 */
		EditorUi.prototype.propertiesCollapsed = true;

		/**
		 * Create Properties Panel
		 */
		BaseFormatPanel.prototype.addProperties = function(div, properties, state, hideId)
		{
			var that = this;
			var graph = this.editorUi.editor.graph;
			var secondLevel = [];

			function insertAfter(newElem, curElem)
			{
				curElem.parentNode.insertBefore(newElem, curElem.nextSibling);
			};
			
			function applyStyleVal(pName, newVal, prop, delIndex, input)
			{
				if (prop.valueChanged != null)
				{
					prop.valueChanged(newVal, input, state, that);
				}
				else
				{
					graph.getModel().beginUpdate();
					try
					{
						var changedProps = [];
						var changedVals = [];

						if (prop.index != null)
						{
							var allVals = [];
							var curVal = prop.parentRow.nextSibling;
							
							while(curVal && curVal.getAttribute('data-pName') == pName)
							{
								allVals.push(curVal.getAttribute('data-pValue'));
								curVal = curVal.nextSibling;
							}
							
							if (prop.index < allVals.length)
							{
								if (delIndex != null)
								{
									allVals.splice(delIndex, 1);
								}
								else
								{
									allVals[prop.index] = newVal;
								}
							}
							else
							{
								allVals.push(newVal);
							}
							
							if (prop.size != null && allVals.length > prop.size) //trim the array to the specifies size
							{
								allVals = allVals.slice(0, prop.size);
							}
							
							newVal = allVals.join(',');
							
							if (prop.countProperty != null)
							{
								graph.setCellStyles(prop.countProperty, allVals.length, graph.getSelectionCells());
								
								changedProps.push(prop.countProperty);
								changedVals.push(allVals.length);
							}
						}

						graph.setCellStyles(pName, newVal, graph.getSelectionCells());
						changedProps.push(pName);
						changedVals.push(newVal);
						
						if (prop.dependentProps != null)
						{
							for (var i = 0; i < prop.dependentProps.length; i++)
							{
								var defVal = prop.dependentPropsDefVal[i];
								var vals = prop.dependentPropsVals[i];
								
								if (vals.length > newVal)
								{
									vals = vals.slice(0, newVal);
								}
								else
								{
									for (var j = vals.length; j < newVal; j++)
									{
										vals.push(defVal);
									}
								}
								
								vals = vals.join(',');
								graph.setCellStyles(prop.dependentProps[i], vals, graph.getSelectionCells());
								changedProps.push(prop.dependentProps[i]);
								changedVals.push(vals);
							}
						}
						
						if (typeof(prop.onChange) == 'function')
						{
							prop.onChange(graph, newVal);
						}
						
						that.editorUi.fireEvent(new mxEventObject('styleChanged', 'keys', changedProps,
							'values', changedVals, 'cells', graph.getSelectionCells()));
					}
					finally
					{
						graph.getModel().endUpdate();
					}
				}
			}
			
			function setElementPos(td, elem)
			{
				elem.style.left = '0px';
				elem.style.top = '0px';
				elem.style.position = 'relative';
				elem.style.right = '0px';
				elem.style.bottom = '0px';
				elem.style.width = '100%';
				elem.style.maxWidth = '100%';
				elem.style.maxHeight = '100%';
				elem.style.textAlign = 'left';
			};
			
			function createColorBtn(pName, pValue, prop)
			{
				var clrDiv = document.createElement('div');
				clrDiv.style.width = '32px';
				clrDiv.style.height = '8px';
				clrDiv.style.margin = '2px';
				clrDiv.style.borderStyle = 'solid';
				clrDiv.style.borderWidth = '1px';

				function updateBackground(color)
				{
					if (color == null || color == mxConstants.NONE)
					{
						clrDiv.style.background = 'url(\'' + Dialog.prototype.noColorImage + '\')';
					}
					else if (color == 'default')
					{
						// Default is not supported for properties, this is a fallback
						clrDiv.style.background = '';
					}
					else
					{
						var cssColor = mxUtils.getLightDarkColor(color);

						if (mxUtils.isLightDarkColor(color) &&
							cssColor.light != cssColor.dark)
						{
							clrDiv.style.background = 'linear-gradient(to right bottom, ' +
								cssColor.cssText + ' 50%, ' + mxUtils.invertLightDarkColor(cssColor).
								cssText + ' 50.3%)';
						}
						else
						{
							// Uses the longhand as the shorthand also loads
							// images from the style
							clrDiv.style.background = '';
							clrDiv.style.backgroundColor = color;
						}
					}
				};
				
				updateBackground(pValue);

				var btn = mxUtils.button('', mxUtils.bind(that, function(evt)
				{
					this.editorUi.pickColor(pValue, function(color)
					{
						applyStyleVal(pName, color, prop);
						updateBackground(color);
					});
					
					mxEvent.consume(evt);
				}));
				
				btn.style.height = '18px';
				btn.style.width = '40px';
				btn.style.marginTop = '1px';
				btn.style.marginLeft = '1px';
				btn.className = 'geColorBtn';
				
				btn.appendChild(clrDiv);
				return btn;
			};
			
			function createDynArrList(pName, pValue, subType, defVal, countProperty, myRow, flipBkg)
			{
				if (pValue != null)
				{
					var vals = pValue.split(',');
					secondLevel.push({name: pName, values: vals, type: subType,
						defVal: defVal, countProperty: countProperty,
						parentRow: myRow, isDeletable: true, flipBkg: flipBkg});
				}
				
				var btn = mxUtils.button('+', mxUtils.bind(that, function(evt)
				{
					var beforeElem = myRow;
					var index = 0;
					
					while (beforeElem.nextSibling != null)
					{
						var cur = beforeElem.nextSibling;
						var elemPName = cur.getAttribute('data-pName');

						if (elemPName == pName)
						{
							beforeElem = beforeElem.nextSibling;
							index++;
						}
						else
						{
							break;
						}
					}
					
					var newProp = {type: subType, parentRow: myRow, index: index,
						isDeletable: true, defVal: defVal, countProperty: countProperty};
					var arrItem = createPropertyRow(pName, '', newProp, index % 2 == 0, flipBkg);
					applyStyleVal(pName, defVal, newProp);
					insertAfter(arrItem, beforeElem);
					
					mxEvent.consume(evt);
				}));
				
				btn.style.height = '16px';
				btn.style.width = '25px';
				btn.className = 'geColorBtn';
				
				return btn;
			};
			
			function createStaticArrList(pName, pValue, subType, defVal, size, myRow, flipBkg)
			{
				if (size > 0)
				{
					var vals = new Array(size);
					
					var curVals = pValue != null? pValue.split(',') : [];
					
					for (var i = 0; i < size; i++) 
					{
						vals[i] = curVals[i] != null? curVals[i] : (defVal != null? defVal : '');
					}
					
					secondLevel.push({name: pName, values: vals, type: subType, defVal: defVal, parentRow: myRow, flipBkg: flipBkg, size: size});
				}
				
				return document.createElement('div'); //empty cell
			};
			
			function createCheckbox(pName, pValue, prop)
			{
				var input = document.createElement('input');
				input.type = 'checkbox';
				input.checked = pValue == '1';
				
				mxEvent.addListener(input, 'change', function() 
				{
					applyStyleVal(pName, input.checked? '1' : '0', prop, null, input);
				});
				return input;
			};
			
			// The name of an option of a list as the panel shows it: the options
			// of a list of names (the products of a library, enumNames) are names
			function getOptionName(prop, op)
			{
				var name = mxResources.get(op.dispName, null, op.dispName);

				return (prop.enumNames) ? name : that.getPropertyName(name, prop);
			};

			function createPropertyRow(pName, pValue, prop, isOdd, flipBkg)
			{
				var pDiplayName = prop.dispName;
				var pType = prop.type;
				var row = document.createElement('tr');
				row.className = 'gePropRow' + (flipBkg? 'Dark' : '') + (isOdd? 'Alt' : '') + ' gePropNonHeaderRow';
				row.setAttribute('data-pName', pName);
				row.setAttribute('data-pValue', pValue);
				var rightAlig = false;
				
				if (prop.index != null)
				{
					row.setAttribute('data-index', prop.index);
					pDiplayName = (pDiplayName != null? pDiplayName : '') + '[' + prop.index + ']';
					rightAlig = true;
				}
				
				var td = document.createElement('td');
				td.className = 'gePropRowCell';
				var label = that.getPropertyName((prop.dispKey != null && prop.index == null) ?
					mxResources.get(prop.dispKey, null, pDiplayName) :
					mxResources.get(pDiplayName, null, pDiplayName), prop);
				mxUtils.write(td, label);
				td.setAttribute('title', (prop.dispHint != null) ?
					mxResources.get(prop.dispHint, null, label) : label);

				// Array items use the text of their parent row for filtering
				row.filterText = (prop.parentRow != null && prop.parentRow.filterText != null) ?
					prop.parentRow.filterText : (pName + ' ' + label).toLowerCase();
				
				if (rightAlig)
				{
					td.style.textAlign = 'right';
				}
					
				row.appendChild(td);
				td = document.createElement('td');
				td.className = 'gePropRowCell';
				td.setAttribute('title', (pValue != null) ?
					mxUtils.safeDecodeURIComponent(pValue) : mxResources.get('none'));

				mxEvent.addListener(td, 'click', mxUtils.bind(that, function(e)
				{
					// Stops current property editor and triggers DOM update
					if (!mxUtils.isAncestorNode(row, document.activeElement) &&
						mxUtils.isAncestorNode(row.parentNode, document.activeElement) &&
						document.activeElement != null && document.activeElement.blur != null)
					{
						document.activeElement.blur();
						mxEvent.consume(e);
					}
				}));
				
				if (pType == 'color')
				{
					td.appendChild(createColorBtn(pName, pValue, prop));
				}
				else if (pType == 'bool' || pType == 'boolean')
				{
					td.appendChild(createCheckbox(pName, pValue, prop));
				}
				else if (pType == 'enum')
				{
					var pEnumList = prop.enumList;

					td.innerHTML = '';
					let valueDiv = document.createElement('div');
					valueDiv.className = 'gePropValue';
					td.appendChild(valueDiv);
					
					for (var i = 0; i < pEnumList.length; i++)
					{
						var op = pEnumList[i];
						
						if (op.val == pValue)
						{
							mxUtils.write(valueDiv, getOptionName(prop, op));
							break;
						}
					}
					
					mxEvent.addListener(td, 'click', mxUtils.bind(that, function(e)
					{
						// Ignores event if currently editing this property
						var source = mxEvent.getSource(e);

						if ((source != td && source != valueDiv) ||
							mxEvent.isConsumed(e))
						{
							return;
						}

						valueDiv.innerHTML = '';
						var select = document.createElement('select');
						var nullValue = 'null';
						var nullOption = null;
						setElementPos(td, select);
						select.style.boxSizing = 'border-box';
						select.style.height = '100%';
						select.style.padding = '0';
						select.style.margin = '0';
						select.style.border = '0';

						for (var i = 0; i < pEnumList.length; i++)
						{
							var op = pEnumList[i];
							var opElem = document.createElement('option');
							opElem.value = mxUtils.htmlEntities(op.val);
							mxUtils.write(opElem, getOptionName(prop, op));
							select.appendChild(opElem);

							if (op.val == null)
							{
								opElem.value = nullValue;
								nullOption = opElem;
							}
						}
						
						select.value = (pValue == null && nullOption != null) ? nullValue : pValue;
						
						valueDiv.appendChild(select);

						mxEvent.addListener(select, 'change', function()
						{
							var newVal = mxUtils.htmlEntities(select.value);

							if (select[select.selectedIndex] == nullOption ||
								newVal.value == nullValue)
							{
								newVal = null;
							}

							applyStyleVal(pName, newVal, prop);
							//set value triggers a redraw of the panel which removes the select and updates the row
						});
			
						select.focus();

						//FF calls blur on focus! so set the event after focusing (not with selects but to be safe)
						mxEvent.addListener(select, 'blur', function()
						{
							valueDiv.innerHTML = '';

							// Map the null sentinel back to actual null so op.val == ... matches.
							var effectiveVal = (select[select.selectedIndex] == nullOption ||
								select.value == nullValue) ? null : select.value;

							for (let i = 0; i < pEnumList.length; i++)
							{
								let op = pEnumList[i];

								if (op.val == effectiveVal)
								{
									mxUtils.write(valueDiv, getOptionName(prop, op));
									break;
								}
							}
						});
					}));
				}
				else if (pType == 'dynamicArr')
				{
					td.appendChild(createDynArrList(pName, pValue, prop.subType, prop.subDefVal, prop.countProperty, row, flipBkg));
				}
				else if (pType == 'staticArr')
				{
					td.appendChild(createStaticArrList(pName, pValue, prop.subType, prop.subDefVal, prop.size, row, flipBkg));
				}
				else if (pType == 'readOnly')
				{
					var inp = document.createElement('input');
					inp.setAttribute('readonly', '');
					inp.value = pValue;
					inp.style.borderWidth = '0px';

					if (pName == 'id' || pName == 'shape')
					{
						row.firstChild.innerHTML = '';
						row.firstChild.setAttribute('colspan', '2');

						inp.style.flexGrow = '1';
						inp.style.marginLeft = '4px';
						inp.style.textAlign = pName == 'id' ?
							'center' : 'left';
						inp.setAttribute('title', pValue);

						var div = document.createElement('div');
						mxUtils.write(div, mxResources.get(pName) + ':');
						div.style.display = 'inline-flex';
						div.style.alignItems = 'center';
						div.style.width = '100%';

						div.appendChild(inp);
						row.firstChild.appendChild(div);

						// Always shows id and shape
						row.filterText = null;
					}
					else
					{
						inp.style.width = '96px';
						td.appendChild(inp);
					}
				}
				else
				{
					td.innerHTML = '';
					let valueDiv = document.createElement('div');
					valueDiv.className = 'gePropValue';
					td.appendChild(valueDiv);
					valueDiv.innerHTML = mxUtils.htmlEntities(mxUtils.safeDecodeURIComponent(pValue));

					mxEvent.addListener(td, 'click', mxUtils.bind(that, function(e)
					{
						// Ignores event if currently editing this property
						var source = mxEvent.getSource(e);

						if ((source != td && source != valueDiv) ||
							mxEvent.isConsumed(e))
						{
							return;
						}

						valueDiv.innerHTML = '';
						var input = document.createElement('input');
						setElementPos(valueDiv, input);
						input.value = mxUtils.safeDecodeURIComponent(pValue);
						input.className = 'gePropEditor';
						
						if ((pType == 'int' || pType == 'float') && !prop.allowAuto)
						{
							input.type = 'number';
							input.step = pType == 'int'? '1' : 'any';
							
							if (prop.min != null)
							{
								input.min = parseFloat(prop.min); 
							}
							
							if (prop.max != null)
							{
								input.max = parseFloat(prop.max);
							}
						}
						
						valueDiv.appendChild(input);

						function setInputVal()
						{
							var inputVal = input.value;
							// LOCAL type: setInputVal can run twice for one edit
							// (enter-commit + the blur listener) — mutating the
							// row's pType would make the second run misparse the
							// value (an empty value came back as 0, not auto).
							var type = pType;

							// A property that can be unset (clearToDefault) writes
							// nothing for a field left untouched or holding text
							// that is no number (badInput, its value is empty): it
							// shows the default where the key is unset or the
							// selected cells differ (mergeStyle), so writing it
							// would replace their values or the default
							if (prop.clearToDefault && (!edited ||
								(input.validity != null && input.validity.badInput)))
							{
								return false;
							}

							// A cleared value removes the key where the property
							// allows it (clearToDefault): its default applies again
							if (prop.clearToDefault && inputVal.trim().length == 0)
							{
								applyStyleVal(pName, null, prop, null, input);

								return;
							}

							// A cleared value means AUTO for auto-capable properties
							// (jettySize) — only an explicitly entered 0 means 0 —
							// and 0 for the other numeric types.
							inputVal = inputVal.trim().length == 0 && type != 'string' &&
								type != 'numbers'? ((prop.allowAuto) ? 'auto' : 0) : inputVal;

							if (prop.allowAuto)
							{
								if (inputVal.trim != null && inputVal.trim().
									toLowerCase() == 'auto')
								{
									inputVal = 'auto';
									type = 'string';
								}
								else
								{
									inputVal = parseFloat(inputVal);
									inputVal = isNaN(inputVal)? 0 : inputVal;
								}
							}

							if (prop.min != null && inputVal < prop.min)
							{
								inputVal = prop.min;
							}
							else if (prop.max != null && inputVal > prop.max)
							{
								inputVal = prop.max;
							}

							var newVal = null;

							try
							{
								// Auto is the property's default: REMOVE the key
								// (null unsets it in setCellStyles) instead of
								// writing jettySize=auto into the style.
								newVal = (type == 'numbers') ? inputVal.match(/\d*\.?\d+/g).map(Number).join(' ') :
									(inputVal === 'auto' && prop.allowAuto && prop.defVal == 'auto') ? null :
									encodeURIComponent((type == 'int'? parseInt(inputVal) : inputVal) + '');
							}
							catch(e)
							{
								// ignores parsing errors
							}

							applyStyleVal(pName, newVal, prop, null, input);
						}
						
						mxEvent.addListener(input, 'keypress', function(e)
						{
							if (e.keyCode == 13)
							{
								//set value triggers a redraw of the panel which removes the input
								if (setInputVal() === false)
								{
									// Nothing to write: closes the field as a blur does
									input.blur();
								}
							}
						});

						// Escape cancels the edit before the focus goes back to the
						// diagram, which would apply the value (see EditorUi.keydownHandler)
						var cancelled = false;
						// Whether the value was typed in (see clearToDefault)
						var edited = false;

						mxEvent.addListener(input, 'keydown', function(e)
						{
							if (e.keyCode == 27)
							{
								input.value = mxUtils.safeDecodeURIComponent(pValue);
								cancelled = true;
							}
						});

						mxEvent.addListener(input, 'input', function()
						{
							cancelled = false;
							edited = true;
						});

						input.focus();

						//FF calls blur on focus! so set the event after focusing
						mxEvent.addListener(input, 'blur', function()
						{
							if (cancelled || setInputVal() === false)
							{
								// Shows the value without the input as before the click
								valueDiv.innerHTML = mxUtils.htmlEntities(
									mxUtils.safeDecodeURIComponent(pValue));
							}
						});
					}));
				}

				if (prop.isDeletable)
				{
					var delBtn = mxUtils.button('-', mxUtils.bind(that, function(evt)
					{
						//delete the node by refreshing the properties
						applyStyleVal(pName, '', prop, prop.index);
						
						mxEvent.consume(evt);
					}));
					
					delBtn.style.height = '16px';
					delBtn.style.width = '25px';
					delBtn.style.float = 'right';
					delBtn.className = 'geColorBtn';
					td.appendChild(delBtn);
				}
				
				row.appendChild(td);
				return row;
			};
			
			var grid = document.createElement('table');
			grid.className = 'geProperties geFullWidthElement';
			//create header row
			var hrow = document.createElement('tr');
			hrow.className = 'gePropHeader';
			var th = document.createElement('th');
			th.className = 'gePropHeaderCell';
			th.style.paddingLeft = '16px';
			th.style.backgroundRepeat = 'no-repeat';
			th.style.backgroundPosition = '-2px 50%';
			th.style.backgroundSize = '20px';
			mxUtils.write(th, mxResources.get('property'));
			hrow.style.cursor = 'pointer';

			// Expands and collapses with the keyboard (click on the row below)
			that.editorUi.initKeyboardButton(th);

			var onFold = function()
			{
				var rows = grid.querySelectorAll('.gePropNonHeaderRow');
				var display;
				th.setAttribute('aria-expanded', (that.editorUi.propertiesCollapsed) ? 'false' : 'true');

				if (!that.editorUi.propertiesCollapsed)
				{
					th.style.backgroundImage = 'url(\'' + Editor.arrowDownImage + '\')';
					display = '';
				}
				else
				{
					th.style.backgroundImage = 'url(\'' + Editor.arrowRightImage + '\')';
					display = 'none';
					
					for (var e = div.childNodes.length - 1; e >= 0 ; e--)
					{
						//Blur can be executed concurrently with this method and the element is removed before removing it here
						try
						{
							var child = div.childNodes[e]; 
							var nodeName = child.nodeName.toUpperCase();
							
							if (nodeName == 'INPUT' || nodeName == 'SELECT')
							{
								div.removeChild(child);
							}
						}
						catch(ex){}
					}
				}
				
				for (var r = 0; r < rows.length; r++)
				{
					rows[r].style.display = display;
				}

				if (display == '')
				{
					applyFilter();
				}
			};

			// Filters the property rows by name
			var filterRow = document.createElement('tr');
			filterRow.className = 'gePropRow gePropNonHeaderRow';
			var filterCell = document.createElement('td');
			filterCell.className = 'gePropRowCell';
			filterCell.setAttribute('colspan', '2');
			var filterInput = document.createElement('input');
			filterInput.setAttribute('type', 'text');
			filterInput.setAttribute('placeholder', mxResources.get('search'));
			filterInput.style.boxSizing = 'border-box';
			filterInput.style.width = '100%';
			filterInput.value = (this.editorUi.propertiesFilter != null) ?
				this.editorUi.propertiesFilter : '';
			filterCell.appendChild(filterInput);
			filterRow.appendChild(filterCell);

			function applyFilter()
			{
				var search = mxUtils.trim(filterInput.value).toLowerCase();
				var rows = grid.querySelectorAll('.gePropNonHeaderRow');

				for (var r = 0; r < rows.length; r++)
				{
					if (rows[r].filterText != null)
					{
						rows[r].style.display = (search.length == 0 ||
							rows[r].filterText.indexOf(search) >= 0) ? '' : 'none';
					}
				}
			};

			mxEvent.addListener(filterInput, 'input', function()
			{
				that.editorUi.propertiesFilter = filterInput.value;
				applyFilter();
			});

			mxEvent.addListener(filterInput, 'keydown', function(evt)
			{
				if (evt.keyCode == 27 /* Escape */)
				{
					filterInput.value = '';
					that.editorUi.propertiesFilter = '';
					applyFilter();
					mxEvent.consume(evt);
				}
			});

			mxEvent.addListener(hrow, 'click', function()
			{
				that.editorUi.propertiesCollapsed = !that.editorUi.propertiesCollapsed;
				onFold();
			});

			hrow.appendChild(th);
			var th2 = document.createElement('th');
			th2.className = 'gePropHeaderCell';
			th2.style.paddingLeft = '4px';
			mxUtils.write(th2, mxResources.get('value'));
			hrow.appendChild(th2);
			grid.appendChild(hrow);

			// Filter is only used in the main properties panel
			if (!hideId)
			{
				grid.appendChild(filterRow);
			}
			else
			{
				filterInput.value = '';
			}

			var isOdd = false;
			var flipBkg = false;
			
			var cellId = null;
			
			if (state.vertices.length == 1 && state.edges.length == 0)
			{
				cellId = state.vertices[0].id;
			}
			else if (state.vertices.length == 0 && state.edges.length == 1)
			{
				cellId = state.edges[0].id;
			}
			
			//Add it to top (always)
			if (cellId != null && !hideId)
			{
				grid.appendChild(createPropertyRow('id', mxUtils.htmlEntities(cellId),
					{dispName: 'id', type: 'readOnly'}, true, false));
				
				if (state.style != null && state.style.shape != null)
				{
					grid.appendChild(createPropertyRow('shape', mxUtils.htmlEntities(state.style.shape),
						{dispName: 'shape', type: 'readOnly'}, true, false));
				}
			}
			
			for (var key in properties)
			{
				var prop = properties[key];
				
				if (typeof(prop.isVisible) == 'function')
				{
					if (!prop.isVisible(state, this)) continue;
				}
				
				if (!prop.primary)
				{
					var pValue = (prop.getValue != null) ? prop.getValue(state, this) : (state.style[key] != null? mxUtils.htmlEntities(state.style[key] + '') :
						((prop.getDefaultValue != null) ? prop.getDefaultValue(state, this) : prop.defVal)); //or undefined if defVal is undefined

					if (prop.type == 'separator')
					{
						flipBkg = !flipBkg;
						continue;
					}
					else if (prop.type == 'staticArr') //if dynamic values are needed, a more elegant technique is needed to replace such values
					{
						prop.size = parseInt(state.style[prop.sizeProperty] || properties[prop.sizeProperty].defVal) || 0;
					}
					else if (prop.dependentProps != null)
					{
						var dependentProps = prop.dependentProps;
						var dependentPropsVals = [];
						var dependentPropsDefVal = [];
						
						for (var i = 0; i < dependentProps.length; i++)
						{
							if (properties[dependentProps[i]] != null)
							{
								var propVal = state.style[dependentProps[i]];
								dependentPropsDefVal.push(properties[dependentProps[i]].subDefVal);
								dependentPropsVals.push(propVal != null? propVal.split(',') : []);
							}
						}
						
						prop.dependentPropsDefVal = dependentPropsDefVal;
						prop.dependentPropsVals = dependentPropsVals;
					}
					
					grid.appendChild(createPropertyRow(key, pValue, prop, isOdd, flipBkg));
					
					isOdd = !isOdd;
				}
			}
			
			for (var i = 0; i < secondLevel.length; i++)
			{
				var prop = secondLevel[i];
				var insertElem = prop.parentRow;
					
				for (var j = 0; j < prop.values.length; j++)
				{
					//mxUtils.clone failed because of the HTM element, so manual cloning is used
					var iProp = {type: prop.type, parentRow: prop.parentRow, isDeletable: prop.isDeletable, index: j,
							defVal: prop.defVal, countProperty: prop.countProperty, size: prop.size};
					var arrItem = createPropertyRow(prop.name, prop.values[j], iProp, j % 2 == 0, prop.flipBkg);
					insertAfter(arrItem, insertElem);
					insertElem = arrItem;
				}
			}
			
			div.appendChild(grid);
			onFold();
			
			return div;
		};
		
		/**
		 * Creates the buttons for the predefined styles.
		 */
		StyleFormatPanel.prototype.addStyles = function(div)
		{
			if (this.defaultColorSchemes != null)
			{
				var ui = this.editorUi;
				var graph = ui.editor.graph;
				var picker = document.createElement('div');
				picker.style.padding = '6px 20px 0 24px';
				div.appendChild(picker);

				// Maximum palettes to switch the switcher
				var maxEntries = 10;
							
				// Selector
				var switcher = document.createElement('div');
				switcher.className = 'geSwitcher';
				switcher.style.padding = '4px 18px 6px 0px';
				
				var dots = [];
				
				for (var i = 0; i < this.defaultColorSchemes.length; i++)
				{
					var dot = document.createElement('div');
					dot.className = 'geSwitcherDot';
					
					(mxUtils.bind(this, function(index)
					{
						mxEvent.addListener(dot, 'click', mxUtils.bind(this, function()
						{
							setScheme(index);
						}));
					}))(i);
					
					ui.initKeyboardButton(dot);
					dot.setAttribute('aria-label', String(i + 1));
					dots.push(dot);
					switcher.appendChild(dot);
				}
				
				var setScheme = mxUtils.bind(this, function(index)
				{
					if (dots[index] != null)
					{
						if (this.format.currentScheme != null && dots[this.format.currentScheme] != null)
						{
							dots[this.format.currentScheme].style.background = 'transparent';
						}
						
						this.format.currentScheme = index;
						updateScheme(this.defaultColorSchemes[this.format.currentScheme]);
						dots[this.format.currentScheme].style.background = '#84d7ff';
					}
				});
				
				var updateScheme = mxUtils.bind(this, function(colorsets)
				{
					var defaults = mxUtils.clone(graph.defaultVertexStyle);
					defaults[mxConstants.STYLE_STROKECOLOR] = (defaults[mxConstants.STYLE_STROKECOLOR] != null) ?
						defaults[mxConstants.STYLE_STROKECOLOR] : 'default';
					defaults[mxConstants.STYLE_FILLCOLOR] = (defaults[mxConstants.STYLE_FILLCOLOR] != null) ?
						defaults[mxConstants.STYLE_FILLCOLOR] : 'default';
					defaults[mxConstants.STYLE_FONTCOLOR] = (defaults[mxConstants.STYLE_FONTCOLOR] != null) ?
						defaults[mxConstants.STYLE_FONTCOLOR] : 'default';
					graph.replaceDefaultColors(new mxCell(), defaults);

					var addButton = mxUtils.bind(this, function(colorset, index)
					{
						var btn = mxUtils.button('', mxUtils.bind(this, function(evt)
						{
							graph.getModel().beginUpdate();
							try
							{
								var cells = ui.getSelectionState().cells;
								var styles = this.getColorSchemeStyles(cells, colorset, evt);

								for (var i = 0; i < styles.length; i++)
								{
									graph.getModel().setStyle(styles[i].cell, styles[i].style);
								}

								graph.updateInheritedLabelValuesOfEdges(cells);
							}
							finally
							{
								graph.getModel().endUpdate();
							}
						}));
		
						btn.className = 'geStyleButton';
						btn.setAttribute('aria-label', (colorset == null) ? mxResources.get('default') :
							((colorset['title'] != null) ? colorset['title'] :
							mxResources.get('style') + ' ' + (index + 1)));
						btn.style.width = '36px';
						btn.style.height = (this.defaultColorSchemes.length <= maxEntries) ? '24px' : '30px';
						btn.style.margin = '0px 6px 6px 0px';
						
						if (colorset != null)
						{
							var b = '1px solid';
							
							if (colorset['border'] != null)
							{
								b = colorset['border'];
							}
							
							if (colorset['gradient'] != null)
							{
								btn.style.backgroundImage = 'linear-gradient(' +
									mxUtils.getLightDarkColor(colorset['fill']).cssText + ' 0px,' +
									mxUtils.getLightDarkColor(colorset['gradient']).cssText + ' 100%)';
							}
							else if (colorset['fill'] == mxConstants.NONE)
							{
								btn.style.background = 'url(\'' + Dialog.prototype.noColorImage + '\')';
							}
							else if (colorset['fill'] == null || colorset['fill'] == '')
							{
								btn.style.backgroundColor = mxUtils.getLightDarkColor(
									mxUtils.getValue(defaults, mxConstants.STYLE_FILLCOLOR,
										'#ffffff')).cssText;
							}
							else
							{
								var cssColor = mxUtils.getLightDarkColor(colorset['fill']);
								btn.style.backgroundImage = 'linear-gradient(to right bottom, ' +
									cssColor.cssText + ' 50%, ' + cssColor.light + ' 50.3%)';
							}
							
							if (colorset['stroke'] == null || colorset['stroke'] == mxConstants.NONE)
							{
								btn.style.border = b + ' transparent';
							}
							else if (colorset['stroke'] == '')
							{
								btn.style.border = '1px solid ' + mxUtils.getLightDarkColor(
									mxUtils.getValue(defaults, mxConstants.STYLE_STROKECOLOR,
										'#000000')).cssText;
							}
							else
							{
								var cssColor = mxUtils.getLightDarkColor(colorset['stroke']);
								btn.style.border = b + ' ' + cssColor.cssText;
								btn.style.borderRightColor = cssColor.light;
								btn.style.borderBottomColor = btn.style.borderRightColor;
							}

							if (colorset['title'] != null)
							{
								btn.setAttribute('title', colorset['title']);
							}
						}
						else
						{
							var bg = mxUtils.getValue(defaults, mxConstants.STYLE_FILLCOLOR, '#ffffff');
							var bd = mxUtils.getValue(defaults, mxConstants.STYLE_STROKECOLOR, '#000000');
							
							btn.style.backgroundColor = bg;
							btn.style.border = '1px solid ' + bd;
						}

						btn.style.borderRadius = '0';
						picker.appendChild(btn);
						this.initColorSchemeButton(btn, colorset);

						if (colorset != null && colorset['gradient'] != null)
						{
							var lightBtn = btn.cloneNode(false);
							lightBtn.style.backgroundImage = 'linear-gradient(light-dark(transparent, ' +
								mxUtils.getLightDarkColor(colorset['fill']).light + ') 0px, ' +
									'light-dark(transparent, ' + mxUtils.getLightDarkColor(
										colorset['gradient']).light + ') 100%)';
							lightBtn.style.clipPath = 'polygon(0 100%, 100% 0, 100% 100%)';
							lightBtn.style.backgroundColor = 'transparent';

							// Overlay of the button, which takes the keyboard focus
							lightBtn.setAttribute('tabindex', '-1');
							lightBtn.setAttribute('aria-hidden', 'true');
							picker.appendChild(lightBtn);
							lightBtn.style.marginLeft = '-42px';

							// The click of the button has the modifier keys of the
							// click (getColorSchemeStyles), which btn.click() drops
							mxEvent.addListener(lightBtn, 'click', function(evt)
							{
								btn.dispatchEvent(new MouseEvent('click', {bubbles: true,
									cancelable: true, shiftKey: mxEvent.isShiftDown(evt),
									ctrlKey: mxEvent.isControlDown(evt), metaKey: mxEvent.isMetaDown(evt),
									altKey: mxEvent.isAltDown(evt)}));
							});

							this.initColorSchemeButton(lightBtn, colorset);
						}
					});
					
					picker.innerText = '';
					
					if (colorsets != null)
					{
						for (var i = 0; i < colorsets.length; i++)
						{
							if (i > 0 && mxUtils.mod(i, 4) == 0)
							{
								mxUtils.br(picker);
							}
							
							addButton(colorsets[i], i);
						}
					}
				});

				if (this.format.currentScheme == null)
				{
					setScheme(Math.min(dots.length - 1, Editor.isDarkMode()
						? 1 : (urlParams['sketch'] == '1' ? 5 : 0)));
				}
				else
				{
					setScheme(this.format.currentScheme);
				}
				
				var bottom = (this.defaultColorSchemes.length <= maxEntries) ? 43 : 23;

				var left = document.createElement('div');
				left.className = 'geButton';
				left.style.cssText = 'position:absolute;left:0px;bottom:' + bottom + 'px;width:20px;' +
					'background-image:url(' + Editor.chevronLeftImage + ');';
				
				mxEvent.addListener(left, 'click', mxUtils.bind(this, function()
				{
					setScheme(mxUtils.mod(this.format.currentScheme - 1, this.defaultColorSchemes.length));
				}));
				
				var right = document.createElement('div');
				right.className = 'geButton';
				right.style.cssText = 'position:absolute;left:186px;bottom:' + bottom + 'px;width:20px;' +
					'background-image:url(' + Editor.chevronRightImage + ');';

				ui.initKeyboardButton(left);
				left.setAttribute('aria-label', mxResources.get('left'));
				ui.initKeyboardButton(right);
				right.setAttribute('aria-label', mxResources.get('right'));

				// The buttons are absolute, so the left one comes first in the order of Tab
				if (this.defaultColorSchemes.length > 1)
				{
					div.insertBefore(left, picker);
					div.appendChild(right);
				}
				
				mxEvent.addListener(right, 'click', mxUtils.bind(this, function()
				{
					setScheme(mxUtils.mod(this.format.currentScheme + 1, this.defaultColorSchemes.length));
				}));
				
				updateScheme(this.defaultColorSchemes[this.format.currentScheme]);
				
				if (this.defaultColorSchemes.length <= maxEntries)
				{
					div.appendChild(switcher);
				}
			}
			
			return div;
		};

		/**
		 * Returns the styles that the given color set of the predefined styles
		 * (addStyles, null for Default) gives the given cells as an array of
		 * {cell, style}, with the modifier keys of the given event: Shift keeps
		 * the fill, gradient and font colors, Ctrl or Cmd the font color and Alt
		 * the stroke color. Changes nothing, so it also gives the previews of
		 * the color sets.
		 */
		StyleFormatPanel.prototype.getColorSchemeStyles = function(cells, colorset, evt)
		{
			var graph = this.editorUi.editor.graph;
			var model = graph.getModel();
			var result = [];
			var cellMeta = [];
			var labelOnly = cells.length > 0;

			for (var i = 0; i < cells.length; i++)
			{
				var isEdgeLabel = model.isVertex(cells[i]) &&
					model.isEdge(model.getParent(cells[i]));
				var cellStyle = graph.getCellStyle(cells[i]);
				var isImage = cellStyle != null && cellStyle.shape == 'image';
				var geo = graph.getCellGeometry(cells[i]);

				// Edge labels with a size are shapes that use the fill and
				// stroke colors (see updateEdgeLabelShape) while zero-size
				// edge labels and images use the label background and
				// border colors
				cellMeta.push({isLabel: isImage || (isEdgeLabel &&
					(geo == null || geo.width <= 0 || geo.height <= 0))});

				if (!isEdgeLabel && !isImage)
				{
					labelOnly = false;
				}
			}

			for (var i = 0; i < cells.length; i++)
			{
				var meta = cellMeta[i];

				if (!labelOnly && meta.isLabel)
				{
					continue;
				}

				// Tables and rows without a title are filled with the lane color
				var fillKey = (meta.isLabel) ? mxConstants.STYLE_LABEL_BACKGROUNDCOLOR :
					graph.getFillColorKey(cells[i]);
				var strokeKey = (meta.isLabel) ? mxConstants.STYLE_LABEL_BORDERCOLOR :
					mxConstants.STYLE_STROKECOLOR;

				var style = model.getStyle(cells[i]);
				var fontUpdated = false;

				if (style != null && typeof style !== 'string')
				{
					style = String(style);
				}

				if (colorset != null)
				{
					if (!mxEvent.isShiftDown(evt))
					{
						if (colorset['fill'] == '' || colorset['fill'] == null)
						{
							style = mxUtils.setStyle(style, fillKey, null);
						}
						else
						{
							style = mxUtils.setStyle(style, fillKey, colorset['fill']);
						}

						if (!meta.isLabel)
						{
							if (colorset['gradient'] == '' || colorset['gradient'] == null)
							{
								style = mxUtils.setStyle(style, mxConstants.STYLE_GRADIENTCOLOR, null);
							}
							else
							{
								style = mxUtils.setStyle(style, mxConstants.STYLE_GRADIENTCOLOR, colorset['gradient']);
							}
						}

						if (!mxEvent.isControlDown(evt) && (!mxClient.IS_MAC || !mxEvent.isMetaDown(evt)) &&
							model.isVertex(cells[i]))
						{
							fontUpdated = true;

							if (colorset['font'] == '' || colorset['font'] == null)
							{
								style = mxUtils.setStyle(style, mxConstants.STYLE_FONTCOLOR, null);
							}
							else
							{
								style = mxUtils.setStyle(style, mxConstants.STYLE_FONTCOLOR, colorset['font']);
							}
						}
					}

					if (!mxEvent.isAltDown(evt))
					{
						if (colorset['stroke'] == '' || colorset['stroke'] == null)
						{
							style = mxUtils.setStyle(style, strokeKey, null);
						}
						else
						{
							style = mxUtils.setStyle(style, strokeKey, colorset['stroke']);
						}
					}
				}
				else
				{
					style = mxUtils.setStyle(style, fillKey, null);
					style = mxUtils.setStyle(style, strokeKey, null);

					if (!meta.isLabel)
					{
						style = mxUtils.setStyle(style, mxConstants.STYLE_GRADIENTCOLOR, null);
					}

					if (model.isVertex(cells[i]))
					{
						fontUpdated = true;
						style = mxUtils.setStyle(style, mxConstants.STYLE_FONTCOLOR, null);
					}
				}

				// Disabling the font color in the Text tab also sets noLabel=1,
				// which must be removed if the font color is enabled again here
				// or the label stays hidden while the font color is checked.
				// Uses the unresolved style as resolving removes none values.
				if (fontUpdated && mxUtils.getValue(graph.getCellStyle(cells[i], false),
					mxConstants.STYLE_FONTCOLOR, null) == mxConstants.NONE &&
					(colorset == null || colorset['font'] != mxConstants.NONE))
				{
					style = mxUtils.setStyle(style, mxConstants.STYLE_NOLABEL, null);
				}

				// The colors are own values of labels of edges that inherit
				// the text styles of the edge (see Graph.inheritedLabelStyles)
				result.push({cell: cells[i], style: graph.removeChangedInheritedLabelKeys(cells[i], style)});
			}

			return result;
		};

		/**
		 * Hook for the given button of the given color set of the predefined
		 * styles (addStyles; also the overlay of the light colors of gradients).
		 * This implementation does nothing.
		 */
		StyleFormatPanel.prototype.initColorSchemeButton = function(btn, colorset) { };
	}
	
	/**
	 * Maps fonts to font-face CSS.
	 */
	Graph.fontMapping = {'https://fonts.googleapis.com/css?family=Architects+Daughter':
		'@font-face { font-family: "Architects Daughter"; ' + 
		'src: url(' + STYLE_PATH + '/fonts/ArchitectsDaughter-Regular.ttf) format("truetype"); }'};

	/**
	 * Lookup table for mapping from font URL and name to elements in the DOM.
	 */
	// Uses a null prototype as the keys are untrusted, lowercased font
	// names so that names such as __proto__ or constructor are stored as
	// regular entries instead of resolving to inherited object members
	Graph.customFontElements = Object.create(null);

	/**
	 * Font URLs that are allowed to point at the local filesystem. Populated
	 * from the configuration (customFonts, defaultFonts, fontCss) and from
	 * Graph.fontMapping by Editor.addAllowedFontUrl. Null prototype as the
	 * keys are URLs.
	 */
	Graph.allowedFontUrls = Object.create(null);

	// The fonts of Graph.fontMapping are files of the app, and STYLE_PATH can
	// be a path from the root (eg. /drawio/styles), so they are allowed in the
	// form that embedCssFonts reads them
	(function()
	{
		for (var key in Graph.fontMapping)
		{
			var parts = Graph.fontMapping[key].split('url(');

			for (var i = 1; i < parts.length; i++)
			{
				Editor.addAllowedFontUrl(Editor.trimCssUrl(parts[i].substring(0, parts[i].indexOf(')'))));
			}
		}
	})();

	/**
	 * Returns true if the given font URL may be loaded. Font URLs come from
	 * untrusted diagram content: a cell style's fontSource, a label's
	 * data-font-src attribute and the file's extFonts attribute all end up
	 * here. The desktop app resolves file:// URLs and absolute paths through
	 * the main process, so an unchecked font URL is a read of an arbitrary
	 * local file whose bytes are then embedded in the export. Only http(s),
	 * data: and relative URLs are accepted, plus the local paths named in the
	 * configuration.
	 */
	Graph.isValidFontUrl = function(url)
	{
		if (typeof url !== 'string' || url.length == 0)
		{
			return false;
		}

		if (Graph.allowedFontUrls[url])
		{
			return true;
		}

		// The SVG export with Embed Fonts reads the URL again from the CSS
		// that it writes for it (embedExtFonts, then embedCssFonts): it splits
		// the CSS at each url(, so a url( in the URL is one more URL that it
		// loads, and it strips white space and quotes that the URL parser
		// keeps (NBSP, U+FEFF, ' and "). So "'file:///etc/passwd" was a
		// relative URL here and the export read /etc/passwd in the desktop
		// app. The URL that the export loads must be allowed as well.
		return url.toLowerCase().indexOf('url(') < 0 && Graph.isAllowedFontUrl(url) &&
			Graph.isAllowedFontUrl(Graph.getExportedFontUrl(url));
	};

	/**
	 * Returns the URL that the SVG export with Embed Fonts loads for the given
	 * font URL: embedExtFonts writes it as url("...") with escapeCssString, and
	 * embedCssFonts reads it up to the first ) with trimCssUrl.
	 */
	Graph.getExportedFontUrl = function(url)
	{
		var css = '"' + Graph.escapeCssString(url) + '"';
		var end = css.indexOf(')');

		return Editor.trimCssUrl((end >= 0) ? css.substring(0, end) : css);
	};

	/**
	 * Returns true if the given URL is http(s), data: or relative as the URL
	 * parser sees it (see isValidFontUrl).
	 */
	Graph.isAllowedFontUrl = function(url)
	{
		// The check must run on the string the URL parser will see, not the
		// raw one: leading and trailing C0 controls and spaces are stripped
		// and tab, LF and CR are removed anywhere in the URL, so " file:..."
		// and "file<tab>:..." would otherwise read as relative URLs here and
		// still be fetched as file: URLs. Spaces inside the URL are kept as
		// they are legal in a relative path. The ends are found with loops:
		// [\x00-\x20]+$ read such a run again from each of its positions,
		// which is quadratic in the run (2 s to open a cell whose fontSource
		// has 40,000 spaces inside).
		var start = 0;
		var end = url.length;

		while (start < end && url.charCodeAt(start) <= 0x20)
		{
			start++;
		}

		while (end > start && url.charCodeAt(end - 1) <= 0x20)
		{
			end--;
		}

		var test = url.substring(start, end).replace(/[\t\n\r]/g, '');

		// Anything with a scheme other than http(s) and data: is refused,
		// which covers file: and Windows drive letters (C:\...), and so is
		// anything starting with a slash or backslash, which covers absolute
		// paths (/etc/passwd), UNC paths and protocol-relative URLs. What is
		// left is relative URLs, which resolve against the app itself.
		return /^https?:\/\//i.test(test) || /^data:/i.test(test) ||
			(!/^[a-zA-Z][a-zA-Z0-9+.\-]*:/.test(test) && !/^[\\\/]/.test(test));
	};

	/**
	 * Returns true if the given font URL references a Google font.
	 */
	Graph.isGoogleFontUrl = function(url)
	{
		return url.substring(0, Editor.GOOGLE_FONTS.length) == Editor.GOOGLE_FONTS ||
			url.substring(0, Editor.GOOGLE_FONTS_CSS2.length) == Editor.GOOGLE_FONTS_CSS2;
	};

	/**
	 * Returns true if the given font URL is a CSS file.
	 */
	Graph.isCssFontUrl = function(url)
	{
		return Graph.isGoogleFontUrl(url);
	};

	/**
	 * Uses CSS2 for Google fonts to support bold font style eg.
	 * https://fonts.googleapis.com/css?family=IBM+Plex+Sans is rewritten as
	 * https://fonts.googleapis.com/css2?family=IBM+Plex+Sans:wght@400;500
	 *
	 * Only a single plain family name is rewritten. Anything else, such as a
	 * CSS1 weight list (Roboto:400,700), multiple families (Roboto|Lato) or
	 * extra parameters (&display=swap), raw or percent-encoded, is returned
	 * unchanged as the CSS1 API still serves it and appending the CSS2 axis
	 * to it gives an invalid request (HTTP 400).
	 */
	Graph.rewriteGoogleFontUrl = function(url)
	{
		if (url != null && url.substring(0, Editor.GOOGLE_FONTS.length) == Editor.GOOGLE_FONTS)
		{
			var family = url.substring(Editor.GOOGLE_FONTS.length);

			if (/^(?:[\w+ \-]|%20)+$/.test(family))
			{
				url = Editor.GOOGLE_FONTS_CSS2 + family + ':wght@400;500';
			}
		}

		return url;
	};

	/**
	 * Escapes the given value for use inside a double-quoted CSS string,
	 * such as a font-family name or a url(...) target. Font names and URLs
	 * come from untrusted cell styles, so escaping the quote, backslash and
	 * control characters (including newlines) keeps them inside the string
	 * and prevents breaking out to inject CSS rules into exports or the
	 * document stylesheet.
	 */
	Graph.escapeCssString = function(value)
	{
		return (value != null) ? String(value).replace(/[\x00-\x1f\x7f"\\]/g, function(chr)
		{
			return '\\' + chr.charCodeAt(0).toString(16) + ' ';
		}) : value;
	};

	/**
	 * Creates the DOM node for the custom font.
	 */
	Graph.createFontElement = function(name, url)
	{
		var elt = null;
		var style = Graph.fontMapping[url];

		if (style == null && Graph.isCssFontUrl(url))
		{
			elt = document.createElement('link');
			elt.setAttribute('rel', 'stylesheet');
			elt.setAttribute('type', 'text/css');
			elt.setAttribute('charset', 'UTF-8');
			elt.setAttribute('href', Graph.rewriteGoogleFontUrl(url));
		}
		else
		{
			if (style == null)
			{
				style = '@font-face {\n' +
					'font-family: "' + Graph.escapeCssString(name) + '";\n' +
					'src: url("' + Graph.escapeCssString(url) + '");\n}'
			}

			elt = document.createElement('style');
			mxUtils.write(elt, style);
		}
		
		return elt;
	};
		
	/**
	 * Adds an entry to the recent custom fonts list.
	 */
	Graph.addRecentCustomFont = function(key, entry)
	{
		// Hook for registering recent custom fonts in the UI
	};

	/**
	 * Adds a font to the document.
	 */
	Graph.addFont = function(name, url, callback, elementLookup)
	{
		if (name != null && name.length > 0 && Graph.isValidFontUrl(url))
		{
			elementLookup = (elementLookup != null) ?
				elementLookup : Graph.customFontElements;
			var key = name.toLowerCase();
			
			// Blocks UI fonts from being overwritten
			if (key != 'helvetica' && name != 'arial' && key != 'sans-serif')
			{
				var entry = elementLookup[key];
				
				// Replaces element if URL has changed, element is not
				// in the document for temporary font lookups
				if (entry != null && entry.url != url)
				{
					if (entry.elt.parentNode != null)
					{
						entry.elt.parentNode.removeChild(entry.elt);
					}

					entry = null;
				}
				
				if (entry == null)
				{
					var realUrl = url;
					
					// Fixes possible mixed content by using proxy
					if (url.substring(0, 5) == 'http:')
					{
						realUrl = PROXY_URL + '?url=' + encodeURIComponent(url);
					}

					entry = {name: name, url: url, elt: Graph.createFontElement(name, realUrl)};
					elementLookup[key] = entry;
					var head = (elementLookup == Graph.customFontElements) ?
						document.getElementsByTagName('head')[0] : null;
					
					if (callback != null)
					{
						if (entry.elt.nodeName.toLowerCase() == 'link')
						{
							entry.elt.onload = callback;
							entry.elt.onerror = callback;
						}
						else
						{
							callback();
						}
					}
						
					if (head != null)
					{
						head.appendChild(entry.elt);
					}
				}
				else if (callback != null)
				{
					callback();
				}
			}
			else if (callback != null)
			{
				callback();
			}
		}
		else if (callback != null)
		{
			callback();
		}
				
		return name;
	};

	/**
	 * Returns the URL for the given font name if it exists in the document.
	 * Otherwise it returns the given URL.
	 */
	Graph.getFontUrl = function(name, url)
	{
		var font = Graph.customFontElements[name.toLowerCase()];
		
		if (font != null)
		{
			url = font.url;
		}
		
		return url;
	};
	
	/**
	 * Processes the fonts in the given element and its descendants.
	 */
	Graph.processFontAttributes = function(elt)
	{
		var elts = elt.getElementsByTagName('*');
		
		for (var i = 0; i < elts.length; i++)
		{
			var url = elts[i].getAttribute('data-font-src');
			
			if (url != null)
			{
				// Node name is lowercase in XML documents (eg. SVG export)
				var name = (elts[i].nodeName.toUpperCase() == 'FONT') ?
					elts[i].getAttribute('face') :
					elts[i].style.fontFamily;
	
				if (name != null)
				{
					Graph.addFont(name, url);
				}
			}
		}		
	};
	
	/**
	 * Processes the font in the given cell style.
	 */
	Graph.processFontStyle = function(style)
	{
		if (style != null)
		{
			var url = mxUtils.getValue(style, 'fontSource', null);
	
			if (url != null)
			{
				var name = mxUtils.getValue(style, mxConstants.STYLE_FONTFAMILY, null);
				
				if (name != null)
				{
					try
					{
						Graph.addFont(name, decodeURIComponent(url));
					}
					catch (e)
					{
						// ignore
					}
				}
			}
		}
		
		return style;
	};

	/**
	 * Changes the default stylename so that it matches the old named style
	 * if one was specified in the XML.
	 */
	Graph.prototype.defaultThemeName = 'default-style2';
	
	/**
	 * Contains the last XML that was pasted.
	 */
	Graph.prototype.lastPasteXml = null;
	
	/**
	 * Contains the number of times the last XML was pasted.
	 */
	Graph.prototype.pasteCounter = 0;
	
	/**
	 * Graph Overrides
	 */
	Graph.prototype.defaultScrollbars = urlParams['sb'] != '0';

	/**
	 * Specifies if the page should be visible for new files. Default is true.
	 */
	Graph.prototype.defaultPageVisible = urlParams['pv'] != '0';

	/**
	 * Copy on connect is enabled by default in the sketch theme. Use the
	 * copyOnConnect configuration key to override.
	 */
	mxConnectionHandler.prototype.createTarget = urlParams['sketch'] == '1';

	/**
	 * Properties for the SVG shadow effect.
	 */
	Graph.prototype.svgShadowColor = '#3D4574';
	
	/**
	 * Properties for the SVG shadow effect.
	 */
	Graph.prototype.svgShadowOpacity = '0.4';

	/**
	 * Properties for the SVG shadow effect.
	 */
	Graph.prototype.svgShadowBlur = '1.7';
	
	/**
	 * Properties for the SVG shadow effect.
	 */
	Graph.prototype.svgShadowSize = '3';

	/**
	 * Enables move of bends/segments without selecting.
	 */
	Graph.prototype.hiddenTags = [];
	
	/**
	 * Enables move of bends/segments without selecting.
	 */
	Graph.prototype.defaultMathEnabled = false;
	
	/**
	 * Adds rack child layout style.
	 */
	var graphInit = Graph.prototype.init;
	
	Graph.prototype.init = function()
	{
		graphInit.apply(this, arguments);

		// Array of hidden tags used in isCellVisible override
		this.hiddenTags = [];

		//TODO initialize Freehand in the correct location!
		if (window.mxFreehand)
		{
			this.freehand = new mxFreehand(this);
		}
		
		// Override insert location for current mouse point
		var mouseEvent = null;
		
		function setMouseEvent(evt)
		{
			mouseEvent = evt;
		};
		
		mxEvent.addListener(this.container, 'mouseenter', setMouseEvent);
		mxEvent.addListener(this.container, 'mousemove', setMouseEvent);
		mxEvent.addListener(this.container, 'mouseleave', function(evt)
		{
			mouseEvent = null;
		});
				
		// Extends getInsertPoint to use the current mouse location
		this.isMouseInsertPoint = function()
		{
			return mouseEvent != null;
		};
		
		var getInsertPoint = this.getInsertPoint;
		
		this.getInsertPoint = function(ignoreMouseEvent)
		{
			if (mouseEvent != null && !ignoreMouseEvent)
			{
				return this.getPointForEvent(mouseEvent);
			}
			
			return getInsertPoint.apply(this, arguments);
		};
		
		var layoutManagerGetLayout = this.layoutManager.getLayout;
		
		this.layoutManager.getLayout = function(cell)
		{
			// Workaround for possible invalid style after change and before view validation
			var style = this.graph.getChildLayoutStyle(cell);
			
			if (style != null)
			{
				if (style['childLayout'] == 'rack')
				{
					var rackLayout = new mxStackLayout(this.graph, false);
					
					// Snaps to rack units only with rackUnitSize. Racks without it have not
					// been snapped since 2021 and keep their device positions and sizes.
					if (style['rackUnitSize'] != null)
					{
						rackLayout.gridSize = parseFloat(style['rackUnitSize']);
					}
					
					rackLayout.marginLeft = style['marginLeft'] || 0;
					rackLayout.marginRight = style['marginRight'] || 0;
					rackLayout.marginTop = style['marginTop'] || 0;
					rackLayout.marginBottom = style['marginBottom'] || 0;
					rackLayout.allowGaps = style['allowGaps'] || 0;
					rackLayout.horizontal = mxUtils.getValue(style, 'horizontalRack', '0') == '1';
					rackLayout.resizeParent = false;
					rackLayout.fill = true;
					
					return rackLayout;
				}
			}
			
			return layoutManagerGetLayout.apply(this, arguments);
		}
		
		this.updateGlobalUrlVariables();
	};

	/**
	 * Adds support for custom fonts in cell styles and loads images on
	 * Iconfinder and of the old Arista template from the icon cache.
	 */
	var graphPostProcessCellStyle = Graph.prototype.postProcessCellStyle;
	Graph.prototype.postProcessCellStyle = function(cell, style)
	{
		style = Graph.processFontStyle(graphPostProcessCellStyle.apply(this, arguments));

		if (style != null && style[mxConstants.STYLE_IMAGE] != null)
		{
			style[mxConstants.STYLE_IMAGE] = Editor.getIconCacheUrl(
				style[mxConstants.STYLE_IMAGE]);
		}

		return style;
	};

	/**
	 * Handles custom fonts in labels.
	 */
	var mxSvgCanvas2DUpdateTextNodes = mxSvgCanvas2D.prototype.updateTextNodes;
	mxSvgCanvas2D.prototype.updateTextNodes = function(x, y, w, h, align, valign, wrap, overflow, clip, rotation, dir, g)
	{
		mxSvgCanvas2DUpdateTextNodes.apply(this, arguments);
		Graph.processFontAttributes(g);
	};
	
	/**
	 * Handles custom fonts in labels.
	 */
	var mxTextRedraw = mxText.prototype.redraw;
	mxText.prototype.redraw = function()
	{
		mxTextRedraw.apply(this, arguments);
		
		// Handles label rendered without foreign object
		if (this.node != null && this.node.nodeName == 'DIV')
		{
			Graph.processFontAttributes(this.node);
		}
	};

	/**
	 * Creates the tags dialog.
	 */
	Graph.prototype.createTagsDialog = function(isEnabled, invert, addFn, helpButton)
	{
		var graph = this;
		var allTags = graph.hiddenTags.slice();
		
		var div = document.createElement('div');
		div.style.userSelect = 'none';
		div.style.overflow = 'hidden';
		div.style.padding = '10px';
		div.style.height = '100%';
		
		var tagCloud = document.createElement('div');
		tagCloud.style.position = 'absolute';
		tagCloud.style.boxSizing = 'border-box';
		tagCloud.style.userSelect = 'none';
		tagCloud.style.overflow = 'auto';
		tagCloud.style.padding = '3px';
		tagCloud.style.left = '0px';
		tagCloud.style.right = '0px';
		tagCloud.style.top = '0px';
		tagCloud.style.bottom = '0px';
		div.appendChild(tagCloud);

		// The tags with their buttons are one tab stop for the keyboard
		// (see Editor.createKeyboardGrid)
		var keyboardGrid = Editor.createKeyboardGrid(tagCloud);

		function removeInvisibleSelectionCells()
		{
			var cells = graph.getSelectionCells();
			var visible = [];

			for (var i = 0; i < cells.length; i++)
			{
				if (graph.isCellVisible(cells[i]))
				{
					visible.push(cells[i]);	
				}
			}

			graph.setSelectionCells(visible);
		};

		function setAllVisible(visible)
		{
			graph.setHiddenTags(visible ? [] : allTags.slice());
			removeInvisibleSelectionCells();
			graph.refreshHiddenTags();
		};
		
		graph.addListener(mxEvent.ROOT, function()
		{
			allTags = graph.hiddenTags.slice();
		});
	
		function refreshTags(tags, selected)
		{
			keyboardGrid.begin();
			tagCloud.innerText = '';
	
			if (tags.length > 0)
			{
				var table = document.createElement('table');
				table.setAttribute('role', 'presentation');
				table.setAttribute('cellpadding', '2');
				table.style.boxSizing = 'border-box';
				table.style.tableLayout = 'fixed';
				table.style.width = '100%';
	
				var tbody = document.createElement('tbody');

				if (tags != null && tags.length > 0)
				{
					for (var i = 0; i < tags.length; i++)
					{
						(function(tag)
						{
							function setTagVisible()
							{
								var temp = allTags.slice();
								var index = mxUtils.indexOf(temp, tag);
								temp.splice(index, 1);
								graph.setHiddenTags(temp);
								removeInvisibleSelectionCells();
								graph.refreshHiddenTags();
							};

							function selectCells()
							{
								var cells = graph.getCellsForTags(
									[tag], null, null, true);

								if (graph.isEnabled())
								{
									graph.setSelectionCells(cells);
								}
								else
								{
									graph.highlightCells(cells, null, null, 70);
								}
							};

							var visible = mxUtils.indexOf(graph.hiddenTags, tag) < 0;
							var row = document.createElement('tr');
							var td = document.createElement('td');
							td.style.align = 'center';
							td.style.width = '16px';

							var controls = [];
							var img = document.createElement('img');
							img.setAttribute('src', visible ? Editor.visibleImage : Editor.hiddenImage);
							img.setAttribute('title', mxResources.get(visible ? 'hideIt' : 'show', [tag]) +
								'\n' + mxResources.get('shiftClickShowOnly', [tag]));
							img.setAttribute('aria-label', (visible) ? mxResources.get('hideIt', [tag]) :
								mxResources.get('show') + ' ' + tag);
							img.setAttribute('role', 'button');
							controls.push(img);
							mxUtils.setOpacity(img, visible ? 75 : 25);
							img.className = 'geAdaptiveAsset';
							img.style.verticalAlign = 'middle';
							img.style.cursor = 'pointer';
							img.style.width = '16px';
							
							if (invert || Editor.isDarkMode())
							{
								img.style.filter = 'invert(100%)';
							}
							
							td.appendChild(img);

							mxEvent.addListener(img, 'click', function(evt)
							{
								if (mxEvent.isShiftDown(evt))
								{
									var otherTags = [];

									for (var j = 0; j < allTags.length; j++)
									{
										if (allTags[j] !== tag)
										{
											otherTags.push(allTags[j]);
										}
									}

									// If already showing only this tag, show all
									var allOthersHidden = otherTags.length > 0;

									for (var j = 0; j < otherTags.length; j++)
									{
										if (mxUtils.indexOf(graph.hiddenTags, otherTags[j]) < 0)
										{
											allOthersHidden = false;
											break;
										}
									}

									if (allOthersHidden && mxUtils.indexOf(graph.hiddenTags, tag) < 0)
									{
										graph.setHiddenTags([]);
									}
									else
									{
										graph.setHiddenTags(otherTags);
									}

									removeInvisibleSelectionCells();
									graph.refreshHiddenTags();
								}
								else
								{
									graph.toggleHiddenTag(tag);
									removeInvisibleSelectionCells();
									graph.refreshHiddenTags();
								}

								mxEvent.consume(evt);
							});
							
							row.appendChild(td);

							td = document.createElement('td');
							td.style.align = 'center';
							td.style.width = '16px';

							var img = document.createElement('img');
							img.setAttribute('src', Editor.selectImage);
							img.setAttribute('title', mxResources.get('select'));
							img.setAttribute('aria-label', mxResources.get('select') + ' ' + tag);
							img.setAttribute('role', 'button');
							controls.push(img);
							mxUtils.setOpacity(img, visible ? 75 : 25);
							img.className = 'geAdaptiveAsset';
							img.style.verticalAlign = 'middle';
							img.style.cursor = 'pointer';
							img.style.width = '16px';
							
							if (invert || Editor.isDarkMode())
							{
								img.style.filter = 'invert(100%)';
							}

							mxEvent.addListener(img, 'click', function(evt)
							{
								setAllVisible(true);
								selectCells();	
								mxEvent.consume(evt);
							});
							
							td.appendChild(img);
							row.appendChild(td);

							td = document.createElement('td');
							td.style.overflow = 'hidden';
							td.style.whiteSpace = 'nowrap';
							td.style.textOverflow = 'ellipsis';
							td.style.verticalAlign = 'middle';
							td.style.cursor = 'pointer';
							td.setAttribute('title', tag);
							td.setAttribute('role', 'button');
							controls.push(td);
	
							var a = document.createElement('a');
							mxUtils.write(a, tag);
							a.style.textOverflow = 'ellipsis';
							a.style.position = 'relative';
							mxUtils.setOpacity(a, visible ? 100 : 40);
							td.appendChild(a);
	
							mxEvent.addListener(td, 'click', (function(evt)
							{
								if (mxEvent.isShiftDown(evt))
								{
									setAllVisible(true);
									selectCells();	
								}
								else
								{
									if (visible && graph.hiddenTags.length > 0)
									{
										setAllVisible(true);
									}
									else
									{
										setTagVisible();
									}
								}

								mxEvent.consume(evt);
							}));

							row.appendChild(td);

							if (graph.isEnabled())
							{
								td = document.createElement('td');
								td.style.verticalAlign = 'middle';
								td.style.textAlign = 'center';
								td.style.width = '18px';
	
								if (selected == null)
								{
									td.style.align = 'center';
									td.style.width = '16px';
		
									var img = document.createElement('img');
									img.setAttribute('src', Editor.trashImage);
									img.setAttribute('title', mxResources.get('removeIt', [tag]));
									img.setAttribute('aria-label', mxResources.get('removeIt', [tag]));
									img.setAttribute('role', 'button');
									controls.push(img);
									mxUtils.setOpacity(img, visible ? 75 : 25);
									img.className = 'geAdaptiveAsset';
									img.style.verticalAlign = 'middle';
									img.style.cursor = 'pointer';
									img.style.width = '16px';

									if (invert || Editor.isDarkMode())
									{
										img.style.filter = 'invert(100%)';
									}

									mxEvent.addListener(img, 'click', function(evt)
									{
										var idx = mxUtils.indexOf(allTags, tag);

										if (idx >= 0)
										{
											allTags.splice(idx, 1);
										}

										graph.removeTagsForCells(
											graph.model.getDescendants(
											graph.model.getRoot()), [tag]);
										graph.refresh();

										mxEvent.consume(evt);
									});

									td.appendChild(img);
								}
								else
								{
									var cb2 = document.createElement('input');
									cb2.setAttribute('type', 'checkbox');
									cb2.style.margin = '0px';
		
									cb2.defaultChecked = (selected != null &&
										mxUtils.indexOf(selected, tag) >= 0);
									cb2.checked = cb2.defaultChecked;
									cb2.style.background = 'transparent';
									cb2.setAttribute('title', mxResources.get(
										cb2.defaultChecked ?
										'removeIt' : 'add', [tag]));
									cb2.setAttribute('aria-label', tag);
									controls.push(cb2);
		
									mxEvent.addListener(cb2, 'change', function(evt)
									{
										if (cb2.checked)
										{
											graph.addTagsForCells(graph.getSelectionCells(), [tag]);
										}
										else
										{
											graph.removeTagsForCells(graph.getSelectionCells(), [tag]);
										}
									
										mxEvent.consume(evt);
									});
		
									td.appendChild(cb2);
								}

								row.appendChild(td);
							}
	
							keyboardGrid.addRow(tag, controls);
							tbody.appendChild(row);
						})(tags[i]);
					}
				}
	
				table.appendChild(tbody);
				tagCloud.appendChild(table);
			}

			keyboardGrid.end();
		};
	
		var refreshUi = mxUtils.bind(this, function(sender, evt)
		{
			if (isEnabled())
			{
				var tags = graph.getAllTags();
	
				for (var i = 0; i < tags.length; i++)
				{
					if (mxUtils.indexOf(allTags, tags[i]) < 0)
					{
						allTags.push(tags[i]);
					}
				}
	
				allTags.sort();
	
				if (graph.isSelectionEmpty())
				{
					refreshTags(allTags);
				}
				else
				{
					refreshTags(allTags, graph.getCommonTagsForCells(
						graph.getSelectionCells()));
				}
			}
		});
	
		graph.selectionModel.addListener(mxEvent.CHANGE, refreshUi);
		graph.model.addListener(mxEvent.CHANGE, refreshUi);
		graph.addListener(mxEvent.REFRESH, refreshUi);
	
		var footer = document.createElement('div');
		footer.className = 'geToolbarContainer geDialogToolbar';
		footer.style.position = 'absolute';
		footer.style.display = 'flex';
		footer.style.bottom = '0px';
		footer.style.left = '0px';
		footer.style.right = '0px';
		footer.style.height = '32px';
		footer.style.overflow = 'hidden';
		footer.style.padding = '3px 4px 4px 4px';
		footer.style.borderWidth = '1px 0px 0px 0px';
		footer.style.borderStyle = 'solid';
		footer.style.whiteSpace = 'nowrap';

		if (graph.isEnabled())
		{
			tagCloud.style.bottom = '32px';

			var link = document.createElement('a');
			link.className = 'geButton';

			var resetLink = link.cloneNode(false);
			resetLink.style.backgroundImage = 'url(' + Editor.visibleImage + ')';
			resetLink.setAttribute('title', mxResources.get('reset'));
			Editor.initKeyboardButton(resetLink);

			mxEvent.addListener(resetLink, 'click', function(evt)
			{
				graph.setHiddenTags([]);
	
				if (!mxEvent.isShiftDown(evt))
				{
					allTags = graph.hiddenTags.slice();
				}
	
				removeInvisibleSelectionCells();
				graph.refreshHiddenTags();
				mxEvent.consume(evt);
			});

			footer.appendChild(resetLink);
			
			if (addFn != null)
			{
				var addLink = link.cloneNode(false);
				addLink.style.backgroundImage = 'url(' + Editor.plusImage + ')';
				addLink.setAttribute('title', mxResources.get('add'));
				Editor.initKeyboardButton(addLink);
			
				mxEvent.addListener(addLink, 'click', function(evt)
				{
					// Takes all tags and callback to update all tags
					addFn(allTags, function(newAllTags)
					{
						allTags = newAllTags;
						refreshUi();
					});

					mxEvent.consume(evt);
				});

				footer.appendChild(addLink);
			}
			
			div.appendChild(footer);
		}

		if (helpButton != null)
		{
			footer.appendChild(helpButton);
		}

		return {div: div, refresh: refreshUi};
	};
	
	/**
	 * Returns all custom fonts (old and new) in the given font lookup.
	 * Default lookup is Graph.customFontElements.
	 */
	Graph.prototype.getCustomFonts = function(lookup)
	{
		lookup = (lookup != null) ? lookup : Graph.customFontElements;
		var fonts = [];

		// This is the single funnel for embedExtFonts and getExtFontCss, which
		// fetch the font and inline it in the export, so the fonts that came
		// from the file (extFonts) are filtered here too
		if (this.extFonts != null)
		{
			for (var i = 0; i < this.extFonts.length; i++)
			{
				if (Graph.isValidFontUrl(this.extFonts[i].url))
				{
					fonts.push(this.extFonts[i]);
				}
			}
		}

		for (var key in lookup)
		{
			var font = lookup[key];

			if (Graph.isValidFontUrl(font.url))
			{
				fonts.push({name: font.name, url: font.url});
			}
		}

		return fonts;
	};

	/**
	 * Returns the CSS with external references for the custom fonts in
	 * the given font lookup. Default lookup is Graph.customFontElements.
	 */
	Graph.prototype.getExtFontCss = function(lookup)
	{
		var extFonts = this.getCustomFonts(lookup);
		var prefix = '';
		var postfix = '';

		for (var i = 0; i < extFonts.length; i++)
		{
			var fontName = extFonts[i].name, fontUrl = extFonts[i].url;

			if (Graph.isCssFontUrl(fontUrl))
			{
				prefix += '@import url("' + Graph.escapeCssString(
					Graph.rewriteGoogleFontUrl(fontUrl)) + '");\n';
			}
			else
			{
				postfix += '@font-face {\n' +
					'font-family: "' + Graph.escapeCssString(fontName) + '";\n' +
					'src: url("' + Graph.escapeCssString(fontUrl) + '");\n}\n';
			}
		}

		return prefix + postfix;
	};

	/**
	 * Assigns the given custom font to the selected text.
	 */
	Graph.prototype.setFont = function(name, url)
	{
		// Adds the font element to the document
		Graph.addFont(name, url);

		// Marks the element with a random font name so
		// that it can be found in the code below
		var temp = Editor.guid();
		document.execCommand('fontname', false, temp);

		// Finds the new or updated element and changes or
		// removes is data-font-src attribute as required
		var fonts = this.cellEditor.textarea.getElementsByTagName('font');
		var found = false;

		for (var i = 0; i < fonts.length; i++)
		{
			if (fonts[i].getAttribute('face') == temp)
			{
				found = true;
				fonts[i].setAttribute('face', name);

				if (url != null)
				{
					fonts[i].setAttribute('data-font-src', url);
				}
				else
				{
					fonts[i].removeAttribute('data-font-src');
				}
			}
		}

		if (!found)
		{
			// Fallback to use the real font name if a new
			// or updated element can not be found above
			document.execCommand('fontname', false, name);
		}
	};
	
	/**
	 * Disables fast zoom with shadow in lightbox for Safari
	 * to work around blank output on retina screen.
	 */
	var graphIsFastZoomEnabled = Graph.prototype.isFastZoomEnabled;
	
	Graph.prototype.isFastZoomEnabled = function()
	{
		return graphIsFastZoomEnabled.apply(this, arguments) && (!this.shadowVisible || !mxClient.IS_SF);
	};
	
	/**
	 * Updates the global variables from the vars URL parameter.
	 */
	Graph.prototype.updateGlobalUrlVariables = function()
	{
		this.globalVars = Editor.globalVars;
		
		if (urlParams['vars'] != null)
		{
			try
			{
				this.globalVars = (this.globalVars != null) ? mxUtils.clone(this.globalVars) : {};
				var vars = JSON.parse(decodeURIComponent(urlParams['vars']));
				
				if (vars != null)
				{
					for (var key in vars)
					{
						this.globalVars[key] = vars[key];
					}
				}
			}
			catch (e)
			{
				if (window.console != null)
				{
					console.log('Error in vars URL parameter: ' + e);
				}
			}
		}
	};

	/**
	 * Returns all global variables used for export. This function never returns null.
	 * This can be overridden by plugins to return global variables for export.
	 */
	Graph.prototype.getExportVariables = function()
	{
		return (this.globalVars != null) ? mxUtils.clone(this.globalVars) : {};
	};
	
	/**
	 * Adds support for vars URL parameter.
	 */
	var graphGetGlobalVariable = Graph.prototype.getGlobalVariable;
	
	Graph.prototype.getGlobalVariable = function(name)
	{
		var val = graphGetGlobalVariable.apply(this, arguments);
		
		if (val == null && this.globalVars != null)
		{
			val = this.globalVars[name];
		}
		
		return val;
	};

	/**
	 * Cached default stylesheet for image export in dark mode.
	 */
	Graph.prototype.getDefaultStylesheet = function()
	{
		if (this.defaultStylesheet == null)
		{
			var node = this.themes['default-style2'];
			var dec = new mxCodec(node.ownerDocument);
			this.defaultStylesheet = dec.decode(node);
		}
		
		return this.defaultStylesheet;
	};
	
	/**
	 * Overiddes function to use url parameter
	 */
	Graph.prototype.isViewer = function()
	{
		return urlParams['viewer'];
	};

	/**
	 * Temporarily overrides stylesheet during image export in dark mode.
	 */
	var graphGetSvg = Graph.prototype.getSvg;
	
	Graph.prototype.getSvg = function(background, scale, border, nocrop, crisp,
		ignoreSelection, showText, imgExport, linkTarget, hasShadow,
		incExtFonts, theme, exportType, cells, noCssClass, disableLinks, grid,
		optimize)
	{
		// Sizes the export crop to the rendered MathJax output rather than the
		// raw formula source. Export paths that build a temporary graph (and the
		// headless export backend) compute the crop before the labels have been
		// typeset, so the cached view bounds reflect the much wider source text
		// and the export gets excessive margins. Typesets synchronously (only if
		// the labels are not already typeset, to leave the live editor untouched)
		// and refreshes the math bounds so the base getSvg crops correctly.
		// [jgraph/drawio#5564]
		if (Editor.mathOutputSize && this.mathEnabled &&
			this.container != null && document.body.contains(this.container) &&
			typeof DrawioMathJax !== 'undefined' && typeof DrawioMathJax.typeset === 'function')
		{
			if (this.container.getElementsByTagName('mjx-container').length == 0)
			{
				try
				{
					DrawioMathJax.typeset([this.container]);
				}
				catch (e)
				{
					// Fonts may not be loaded yet; bounds fall back to source size
				}
			}

			this.refreshMathBounds();
		}

		var result = graphGetSvg.apply(this, arguments);

		if (theme != null)
		{
			// Uses style attribute to bypass removing fallback styles
			var style = result.getAttribute('style');
			
			if (style == null)
			{
				style = '';
			}

			// Writes only known themes into the style as the theme can come from
			// the embed protocol or the export request (auto for other values)
			theme = this.getExportColorScheme(theme);
			style += ' color-scheme: ' + theme + ';';
			result.setAttribute('style', style);

			// SVG images show the scheme of the export also where the browser
			// does not pass it into them (WebKit) [jgraph/drawio#5869]
			Graph.writeSvgImageColorSchemes(result, theme);
		}
		
		var extFontCss = (incExtFonts) ? this.getExtFontCss() : '';

		// Adds external fonts
		if (extFontCss.length > 0)
		{
			var svgDoc = result.ownerDocument;
			var style = (svgDoc.createElementNS != null) ?
		    	svgDoc.createElementNS(mxConstants.NS_SVG, 'style') : svgDoc.createElement('style');
			(svgDoc.setAttributeNS != null) ? style.setAttributeNS('type', 'text/css') :
				style.setAttribute('type', 'text/css');

			style.appendChild(svgDoc.createTextNode(extFontCss));
			result.getElementsByTagName('defs')[0].appendChild(style);
		}

		// Converts background pages to subtrees. This inlines every SVG image
		// of the page before the export does, so the images rename their tags
		// and layers here if the export writes those of the diagram (Tags and
		// Layers, see createSvgImageExport; Claude on jgraph/drawio-dev#1962)
		if (Editor.replaceSvgDataUris && this.backgroundImage != null &&
			this.backgroundImage.originalSrc != null)
		{
			EditorUi.embedSvgImages(result, imgExport != null && imgExport.addTags == true);
			this.updateFileBaseLinks(result);
		}

		// SVG element must be added to DOM for MathJax to work
		if (this.mathEnabled)
		{
			document.body.appendChild(result);
			Editor.MathJaxRender(result);
			result.parentNode.removeChild(result);
			this.updateFileBaseLinks(result);

			// Copies MathJax CSS to output
			var style = result.ownerDocument.getElementById('MJX-SVG-styles');

			if (style != null)
			{
				result.getElementsByTagName('defs')[0].appendChild(style.cloneNode(true));
			}
		}
		
		return result;
	};
	
	/**
	 * Overridden to destroy the shape number.
	 */
	var cellRendererDestroy = mxCellRenderer.prototype.destroy;
	mxCellRenderer.prototype.destroy = function(state)
	{
		cellRendererDestroy.apply(this, arguments);
		
		if (state.secondLabel != null)
		{
			state.secondLabel.destroy();
			state.secondLabel = null;
		}
	};
	
	/**
	 * Includes the shape number in the return value.
	 */
	mxCellRenderer.prototype.getShapesForState = function(state)
	{
		return [state.shape, state.text, state.secondLabel, state.control];
	};

	/**
	 * Resets the global shape counter.
	 */
	var graphViewResetValidationState = mxGraphView.prototype.resetValidationState;
	
	mxGraphView.prototype.resetValidationState = function()
	{
		graphViewResetValidationState.apply(this, arguments);
		this.enumerationState = 0;
	};
	
	/**
	 * Adds shape number update the validation step.
	 */
	var graphViewStateValidated = mxGraphView.prototype.stateValidated;
	
	mxGraphView.prototype.stateValidated = function(state)
	{
		if (state.shape != null)
		{
			this.redrawEnumerationState(state);
		}

		return graphViewStateValidated.apply(this, arguments);
	};

	/**
	 * Returns the markup to be used for the enumeration shape.
	 */
	mxGraphView.prototype.createEnumerationValue = function(state)
	{
		var value = mxUtils.safeDecodeURIComponent(mxUtils.getValue(state.style, 'enumerateValue', ''));

		if (value == '')
		{
			value = ++this.enumerationState;
		}

		return '<div style="padding:2px;border:1px solid gray;background:yellow;border-radius:2px;">' +
			mxUtils.htmlEntities(value) + '</div>';
	};

	/**
	 * Returns true if the given state shows a shape number. This implementation
	 * returns true if enumerate is 1 in the style of the state.
	 */
	mxGraphView.prototype.isEnumerated = function(state)
	{
		return mxUtils.getValue(state.style, 'enumerate', 0) == '1';
	};

	/**
	 * Adds drawing and update of the shape number. If keepValue is true then
	 * an existing number is kept (eg. in exports, which do not number the
	 * cells in a validation).
	 */
	mxGraphView.prototype.redrawEnumerationState = function(state, keepValue)
	{
		var enumerate = this.isEnumerated(state);

		// The numbers depend on the order of the walk over all cells (see
		// mxGraphView.validateInvalidCells)
		if (enumerate)
		{
			this.fullValidationRequired = true;
		}

		if (enumerate && state.secondLabel == null)
		{
			state.secondLabel = new mxText('', new mxRectangle(),
				mxConstants.ALIGN_LEFT, mxConstants.ALIGN_BOTTOM);
			state.secondLabel.size = 12;
			state.secondLabel.state = state;
			state.secondLabel.dialect = mxConstants.DIALECT_STRICTHTML;

			this.graph.cellRenderer.initializeLabel(state, state.secondLabel);
		}
		else if (!enumerate && state.secondLabel != null)
		{
			state.secondLabel.destroy();
			state.secondLabel = null;
		}

		var shape = state.secondLabel;

		if (shape != null)
		{
			var s = state.view.scale;
			var value = (keepValue && shape.value != null) ? shape.value :
				this.createEnumerationValue(state);
			var bounds = this.graph.model.isVertex(state.cell) ?
				new mxRectangle(state.x + state.width - 4 * s, state.y + 4 * s, 0, 0) :
				mxRectangle.fromPoint(state.view.getPoint(state));

			if (!shape.bounds.equals(bounds) || shape.value != value || shape.scale != s)
			{
				shape.bounds = bounds;
				shape.value = value;
				shape.scale = s;
				shape.redraw();
			}
		}
	};

	/**
	 * Updates the SVG for the background image if it references another page.
	 */
	var graphRefresh = Graph.prototype.refresh;
	Graph.prototype.refresh = function()
	{
		this.refreshBackgroundImage();
		graphRefresh.apply(this, arguments);
	};
				 
	/**
	 * Updates the SVG for the background image if it references another page.
	 */
	Graph.prototype.refreshBackgroundImage = function()
	{
		if (this.backgroundImage != null && this.backgroundImage.originalSrc != null)
		{
			this.setBackgroundImage(this.backgroundImage);
			this.view.validateBackgroundImage();
		}
	};

	/**
	 * Updates the SVG for the background image if the data of the current
	 * page is not the backgroundPageData that was used to create it.
	 */
	Graph.prototype.validateBackgroundPageData = function()
	{
		if (this.backgroundPageData !== this.model.getValue(this.model.getRoot()))
		{
			this.refreshBackgroundImage();
		}
	};

	/**
	 * Looks up placeholders in the given root of another page after the
	 * layers and before the root of this graph, so that the data of the
	 * page that shows this graph as its background page overrides the
	 * data of the background page. Labels are created when the root of
	 * the model is set, so this must be called before that.
	 */
	Graph.prototype.addPlaceholderRoot = function(root)
	{
		if (root != null)
		{
			var graphGetPlaceholderParent = this.getPlaceholderParent;

			this.getPlaceholderParent = function(cell)
			{
				var modelRoot = this.model.getRoot();
				var parent = graphGetPlaceholderParent.apply(this, arguments);

				// Ignores the root if it is the root of this graph, for
				// example for a page that is its own background page
				if (root != modelRoot)
				{
					if (cell == root)
					{
						parent = modelRoot;
					}
					else if (parent == modelRoot)
					{
						parent = root;
					}
				}

				return parent;
			};
		}
	};

	/**
	 * Sets default style (used in editor.get/setGraphXml below)
	 */
	var graphLoadStylesheet = Graph.prototype.loadStylesheet;
	
	Graph.prototype.loadStylesheet = function()
	{
		graphLoadStylesheet.apply(this, arguments);
		this.currentStyle = 'default-style2';
	};

	/**
	 * Returns a readable title for the given custom link (see
	 * EditorUi.getLinkTitle). Page links are resolved by the caller.
	 */
	Graph.prototype.getCustomLinkTitle = function(href)
	{
		var generic = mxResources.get('action', null, 'Action');
		var result = generic;

		if (href.substring(0, 17) == 'data:action/json,')
		{
			try
			{
				var link = JSON.parse(href.substring(17));

				// Mirrors LinkDialog.updateActionSummary so the link
				// hint, link-icon tooltip, and Edit Link dialog all
				// agree on the visible label. Resolution order:
				//   1. User-supplied `title` on the custom action.
				//   2. "Effects (N)" for animation-wrapper payloads.
				//   3. Localized label of the first action key via
				//      `CustomActionDialog.SCHEMAS[key]`.
				//   4. Fallback to the generic "Action" string.
				if (link != null &&
					typeof link.title == 'string' &&
					link.title.trim() != '')
				{
					result = link.title.trim();
				}
				else if (link != null && Array.isArray(link.actions) &&
					link.actions.length > 0)
				{
					var first = Object.keys(link.actions[0])[0] || '';

					if (first == 'animation' &&
						link.actions[0].animation != null &&
						Array.isArray(link.actions[0].animation.steps))
					{
						var sc = link.actions[0].animation.steps.length;
						result = mxResources.get('effects', null, 'Effects') + ' (' + sc + ')';
					}
					else if (first != '')
					{
						var schema = (typeof CustomActionDialog !=
							'undefined' && CustomActionDialog != null) ?
							CustomActionDialog.SCHEMAS[first] : null;
						var fallback = (schema != null) ?
							schema.label : first;
						var resKey = (schema != null && schema.labelKey) ?
							schema.labelKey : first;
						result = mxResources.get(resKey, null, fallback);
					}
				}
			}
			catch (e)
			{
				// ignore
			}
		}

		// Action keys are untrusted and may resolve to inherited
		// properties of the resources object such as constructor
		return (typeof result == 'string') ? result : generic;
	};

	/**
	 * Returns the custom link title for custom links so that link
	 * tooltips in the viewer do not show the raw JSON of an action.
	 */
	var graphGetLinkTitle = Graph.prototype.getLinkTitle;

	Graph.prototype.getLinkTitle = function(href)
	{
		// Also called with an EditorUi as this in EditorUi.getLinkTitle
		if (Graph.prototype.isCustomLink(href) && !Graph.isPageLink(href))
		{
			return this.getCustomLinkTitle(href);
		}

		return graphGetLinkTitle.apply(this, arguments);
	};

	/**
	 * Adds support for data:action/json,{"actions":[actions]} where actions is
	 * a comma-separated list of JSON objects.
	 * 
	 * An example action is:
	 * 
	 * data:action/json,{"actions":[{"toggle": {"cells": ["3", "4"]}}]}
	 * 
	 * This toggles the visible state of the cells with ID 3 and 4.
	 */
	Graph.prototype.handleCustomLink = function(href, cell)
	{
		if (href.substring(0, 17) == 'data:action/json,')
		{
			var link = JSON.parse(href.substring(17));

			if (link.actions != null)
			{
				this.executeCustomActions(
					Graph.flattenAnimationActions(link.actions), null, cell);
			}
		}
	};

	/**
	 * Inlines any {animation: {steps: [...]}} action by replacing it with its
	 * `steps` array (recursively). The wrapper is a UI/editing convenience —
	 * at execution time the steps are just regular custom actions.
	 */
	Graph.flattenAnimationActions = function(actions)
	{
		if (!Array.isArray(actions))
		{
			return actions;
		}

		var out = [];

		for (var i = 0; i < actions.length; i++)
		{
			var a = actions[i];

			if (a != null && a.animation != null &&
				Array.isArray(a.animation.steps))
			{
				var sub = Graph.flattenAnimationActions(a.animation.steps);

				for (var j = 0; j < sub.length; j++)
				{
					out.push(sub[j]);
				}
			}
			else
			{
				out.push(a);
			}
		}

		return out;
	};
		
	/**
	 * Animates `container.scrollLeft / scrollTop` from (sx, sy) to
	 * (tx, ty) over `duration` ms with an ease-out cubic curve.
	 * Hand-rolled because the browser's `scrollTo({behavior:'smooth'})`
	 * is unreliable when called immediately after a synchronous
	 * scroll-mutating function (which is what `fitWindow` and
	 * `scrollCellToVisible` are) — Chromium often consolidates the
	 * sequence into a single jump.
	 */
	Graph.smoothScrollContainer = function(container, sx, sy, tx, ty, duration)
	{
		duration = duration || 600;

		if (sx === tx && sy === ty) return;

		container.scrollLeft = sx;
		container.scrollTop = sy;

		var startTime = (typeof performance != 'undefined' &&
			performance.now != null) ? performance.now() : Date.now();
		var dx = tx - sx;
		var dy = ty - sy;

		var step = function(now)
		{
			var t = Math.min(1, (now - startTime) / duration);
			// Cubic ease-out: 1 - (1 - t)^3 — fast start, gentle settle.
			var eased = 1 - Math.pow(1 - t, 3);
			container.scrollLeft = sx + dx * eased;
			container.scrollTop = sy + dy * eased;
			if (t < 1) window.requestAnimationFrame(step);
		};

		window.requestAnimationFrame(step);
	};

	/**
	 * Animates the view from the given previous scale and translate to the
	 * current ones in the given duration (default 600 ms). The panes are
	 * painted for the current view state, and a CSS transform that maps them
	 * to the previous view state transitions to the identity, so the
	 * background, the cells and the overlays move together. The transform is
	 * on the SVG element if it is in a positioned container, so that the
	 * browser does not repaint the cells in every frame, and an invisible
	 * element keeps the scroll size of the container. Otherwise it is on the
	 * canvas. Any other change of the view state stops the transition, so
	 * user-driven zoom and pan snap instantly.
	 */
	Graph.prototype.transitionViewState = function(scale, translate, duration)
	{
		duration = (duration != null) ? duration : 600;
		var view = this.view;
		var node = view.getCanvas();
		var svg = (node != null) ? node.ownerSVGElement : null;
		var sizer = null;

		if (this.stopViewStateTransition != null)
		{
			this.stopViewStateTransition();
		}

		// Maps (m + t) * s for the current view state to the previous one
		var k = scale / view.scale;
		var dx = scale * (translate.x - view.translate.x);
		var dy = scale * (translate.y - view.translate.y);

		if (node != null && (k != 1 || dx != 0 || dy != 0))
		{
			var thread = null;

			if (svg != null && svg.parentNode == this.container &&
				mxUtils.getCurrentStyle(this.container).position != 'static')
			{
				sizer = document.createElement('div');
				sizer.style.cssText = 'position:absolute;left:0;top:0;' +
					'visibility:hidden;pointer-events:none;' +
					'width:' + this.container.scrollWidth + 'px;' +
					'height:' + this.container.scrollHeight + 'px;';
				this.container.appendChild(sizer);
				node = svg;
			}

			var stop = mxUtils.bind(this, function()
			{
				node.style.transition = '';
				node.style.transform = '';
				node.style.transformOrigin = '';
				node.style.willChange = '';

				if (sizer != null && sizer.parentNode != null)
				{
					sizer.parentNode.removeChild(sizer);
				}

				node.removeEventListener('transitionend', transitionEnd);
				view.removeListener(stop);
				window.clearTimeout(thread);
				this.stopViewStateTransition = null;
			});

			// Ignores transitions of descendants, eg. fading highlights
			var transitionEnd = function(evt)
			{
				if (evt.target == node)
				{
					stop();
				}
			};

			node.style.transition = 'none';
			node.style.willChange = 'transform';
			node.style.transformOrigin = '0 0';
			node.style.transform = 'translate(' + dx + 'px,' + dy + 'px) scale(' + k + ')';

			// Forces the start state to be applied before the transition
			node.getBoundingClientRect();
			node.style.transition = 'transform ' + duration + 'ms cubic-bezier(0.16, 1, 0.3, 1)';
			node.style.transform = 'translate(0px,0px) scale(1)';

			node.addEventListener('transitionend', transitionEnd);
			view.addListener(mxEvent.SCALE, stop);
			view.addListener(mxEvent.TRANSLATE, stop);
			view.addListener(mxEvent.SCALE_AND_TRANSLATE, stop);
			thread = window.setTimeout(stop, duration + 100);
			this.stopViewStateTransition = stop;
		}
	};

	/**
	 * Chromeless-mode equivalent of `fitWindow`. The lightbox container
	 * is scrollable (`overflow:auto`), so we drive layout the same way
	 * the editor's `fitWindow` does — keep `view.translate` stable,
	 * change only the scale, and position the bounds via
	 * `container.scrollLeft/scrollTop`.
	 *
	 * Why scale-only:
	 *   • `view.translate` defines what graph point lives at the SVG
	 *     element's (0, 0) (see `getChromelessTranslate`). Changing it
	 *     shifts the "scroll origin", so the scrollbars would no longer
	 *     show the same part of the diagram and its padding,
	 *     regardless of where the viewbox is centered.
	 *   • Scale changes with model coordinates are visually instant
	 *     and don't require re-rendering cells.
	 *
	 * `view.setScale` routes through `viewStateChanged → validate +
	 * sizeDidChange`. The latter resizes the SVG root's
	 * `minWidth/minHeight` based on `getGraphBounds()`, which is
	 * `(bounds in model units + translate) * scale`. So the container's
	 * scrollable area grows / shrinks with the scale, and the translate
	 * keeps the diagram's top-left anchored to the same SVG point.
	 */
	Graph.prototype.fitBoundsCssTransform = function(bounds, border)
	{
		var b = (border != null) ? border : 10;

		// Clamp the requested viewbox to the diagram area — "best
		// effort". The bits past the diagram are empty space we can't
		// scroll into, so they'd just leave the viewbox off-centre at
		// the edges. Intersecting with the diagram gives a viewbox we
		// can actually position.
		var gb = this.view.getModelGraphBounds();
		var areaLeft = gb.x;
		var areaTop = gb.y;
		var areaRight = gb.x + gb.width;
		var areaBottom = gb.y + gb.height;

		var vbLeft = Math.max(areaLeft, bounds.x);
		var vbTop = Math.max(areaTop, bounds.y);
		var vbRight = Math.min(areaRight, bounds.x + bounds.width);
		var vbBottom = Math.min(areaBottom, bounds.y + bounds.height);
		var vbWidth = Math.max(1, vbRight - vbLeft);
		var vbHeight = Math.max(1, vbBottom - vbTop);

		var cw = this.container.clientWidth - b;
		var ch = this.container.clientHeight - b;
		var scale = this.getFitScale(Math.min(cw / vbWidth, ch / vbHeight));

		// Editor-style layout for the lightbox: the translate of
		// `getChromelessTranslate` maps the diagram's top-left to SVG
		// (0, 0), or to the padding around the diagram in views that
		// pad it like the editor (EditorUi). It is a stable,
		// scale-independent value across viewbox actions, so repeated
		// viewbox clicks at different zoom levels don't shift the
		// scroll-origin's meaning. Panning happens entirely via
		// `container.scrollLeft/Top`.
		var tr = this.getChromelessTranslate(scale);
		this.view.scaleAndTranslate(scale, tr.x, tr.y);
		this.fitScale = this.view.scale;

		// With the new translate, graph (gx, gy) renders at SVG position
		// `ox + (gx - gb.x) * scale`. Centre the clamped viewbox in the
		// viewport using the same math as `mxGraph.fitWindow`'s
		// hasScrollbars branch.
		var ox = (gb.x + tr.x) * scale;
		var oy = (gb.y + tr.y) * scale;
		var idealLeft = (vbLeft - gb.x) * scale -
			Math.max((cw - vbWidth * scale) / 2 + b / 2, 0);
		var idealTop = (vbTop - gb.y) * scale -
			Math.max((ch - vbHeight * scale) / 2 + b / 2, 0);

		// Clamps to the diagram + border area, which is
		// `gb.width * scale + 2 * graphBorder` wide, so the visible
		// viewport stays within it (the padding is only for panning).
		var graphBorder = this.getBorder();
		var svgWidth = gb.width * scale + 2 * graphBorder;
		var svgHeight = gb.height * scale + 2 * graphBorder;
		var maxLeft = svgWidth - this.container.clientWidth;
		var maxTop = svgHeight - this.container.clientHeight;

		this.container.scrollLeft = ox + ((maxLeft < 0) ? 0 :
			Math.max(0, Math.min(idealLeft, maxLeft)));
		this.container.scrollTop = oy + ((maxTop < 0) ? 0 :
			Math.max(0, Math.min(idealTop, maxTop)));
	};

	/**
	 * Smooth variant of `fitWindow`.
	 *
	 *   • Chromeless — `fitBoundsCssTransform` changes the scale and
	 *     snaps scrollLeft/scrollTop to centre the bounds.
	 *     `transitionViewState` animates the canvas from the previous
	 *     scale, and `smoothScrollContainer` tweens scrollLeft/scrollTop
	 *     in parallel.
	 *
	 *   • Editor — mxGraphView re-renders at each scale change, so we
	 *     can't tween scale visually. Snap the zoom via fitWindow, then
	 *     tween scrollLeft / scrollTop with `smoothScrollContainer`.
	 *
	 * The optional `done` callback fires once the transition has run its
	 * full duration so callers (the action chain) can wait for it.
	 */
	/**
	 * Returns true once the graph has been torn down — its container is null
	 * (mxGraph.destroy nulls it) or the destroyed flag is set. Deferred
	 * animation callbacks (loop iterations, smooth-transition timeouts, the
	 * executeCustomActions chain) check this so they bail out instead of
	 * dereferencing a null container after the lightbox / presentation view
	 * closes mid-playback.
	 */
	Graph.prototype.isGraphTornDown = function()
	{
		return this.destroyed === true || this.container == null;
	};

	Graph.prototype.smoothFitWindow = function(bounds, border, done)
	{
		// Graph may have been torn down between scheduling and firing.
		if (this.isGraphTornDown())
		{
			if (done != null) done();
			return;
		}

		var duration = 600;
		var container = this.container;
		var startLeft = container.scrollLeft;
		var startTop = container.scrollTop;

		if (this.chromeless)
		{
			var scale = this.view.scale;
			var translate = this.view.translate.clone();
			this.fitBoundsCssTransform(bounds, border);
			this.transitionViewState(scale, translate, duration);
		}
		else
		{
			this.fitWindow(bounds, border);
		}

		// Capture target scroll set by fitBoundsCssTransform / fitWindow,
		// then animate from start → target in parallel with the canvas
		// transition (chromeless) or with the snapped zoom (editor).
		Graph.smoothScrollContainer(container, startLeft, startTop,
			container.scrollLeft, container.scrollTop, duration);

		// The scroll tween and the canvas transition both run for
		// `duration` ms, so the transition is complete after `duration`.
		if (done != null)
		{
			window.setTimeout(done, duration);
		}
	};

	/**
	 * Scrolls the given cell to the centre of the viewport in
	 * chromeless mode. Equivalent to `scrollCellToVisible(cell, true)`
	 * for the lightbox case.
	 *
	 * Normalizes `view.translate` to `getChromelessTranslate` so the
	 * diagram is at the same place in the scrollable area as after
	 * `fitBoundsCssTransform` (its top-left at `scrollLeft = 0`, or
	 * after the padding in views that pad it like the editor). Without
	 * this, if a viewbox action ran before, the translate was already
	 * normalized; if the user clicked scroll right after lightbox
	 * load, the translate was still the `chromelessResize` centred
	 * value and the math would put the scroll target in the wrong
	 * place. Normalizing makes the behaviour scale-invariant and
	 * independent of which action came first.
	 */
	Graph.prototype.scrollCellToVisibleCssTransform = function(cell, border)
	{
		var state = this.view.getState(cell);

		if (state == null) return;

		var gb = this.view.getModelGraphBounds();
		var s = this.view.scale;

		// Normalize translate (no scale change). `scaleAndTranslate`
		// routes through `viewStateChanged → validate + sizeDidChange`
		// so the SVG element resizes to `gb.width * s + 2 * border`
		// plus the padding.
		var tr = this.getChromelessTranslate(s);

		if (this.view.translate.x !== tr.x ||
			this.view.translate.y !== tr.y)
		{
			this.view.scaleAndTranslate(s, tr.x, tr.y);
		}

		// With translate now `tr`, the screen position of the cell state,
		// `(gx + translate) * s`, is `ox + (gx - gb.x) * s` for graph (gx, gy).
		var ox = (gb.x + tr.x) * s;
		var oy = (gb.y + tr.y) * s;
		var cw = this.container.clientWidth;
		var ch = this.container.clientHeight;

		var graphBorder = this.getBorder();
		var maxLeft = gb.width * s + 2 * graphBorder - cw;
		var maxTop = gb.height * s + 2 * graphBorder - ch;

		var left, top;

		if (border != null)
		{
			// Bring the cell into view with `border` px of breathing room
			// on every side, scrolling the minimum needed instead of
			// centring. `border` is in screen px (like the viewbox border).
			var cellLeft = state.x;
			var cellTop = state.y;
			var cellRight = state.x + state.width;
			var cellBottom = state.y + state.height;

			left = this.container.scrollLeft;
			top = this.container.scrollTop;

			if (cellLeft - border < left)
			{
				left = cellLeft - border;
			}
			else if (cellRight + border > left + cw)
			{
				left = cellRight + border - cw;
			}

			if (cellTop - border < top)
			{
				top = cellTop - border;
			}
			else if (cellBottom + border > top + ch)
			{
				top = cellBottom + border - ch;
			}
		}
		else
		{
			// Centre the cell (default behaviour).
			left = state.getCenterX() - cw / 2;
			top = state.getCenterY() - ch / 2;
		}

		this.container.scrollLeft = ox + ((maxLeft < 0) ? 0 :
			Math.max(0, Math.min(left - ox, maxLeft)));
		this.container.scrollTop = oy + ((maxTop < 0) ? 0 :
			Math.max(0, Math.min(top - oy, maxTop)));
	};

	/**
	 * Editor (non-chromeless) scroll-to-visible with an optional `border`.
	 * With no border this is just the base `scrollCellToVisible`. With a
	 * border (screen px) the cell's rect is expanded by that much on every
	 * side and scrolled minimally into view, so the cell lands with that
	 * much breathing room instead of flush against the viewport edge.
	 */
	Graph.prototype.scrollCellToVisibleBorder = function(cell, border)
	{
		if (border == null)
		{
			this.scrollCellToVisible(cell);

			return;
		}

		var state = this.view.getState(cell);

		if (state == null) return;

		// Same rect construction as the base scrollCellToVisible, expanded
		// by `border` px on every side before scrolling it into view.
		var x = -this.view.translate.x;
		var y = -this.view.translate.y;

		this.scrollRectToVisible(new mxRectangle(
			x + state.x - border, y + state.y - border,
			state.width + 2 * border, state.height + 2 * border));
	};

	/**
	 * Smooth variant of `scrollCellToVisible`. Both chromeless and
	 * editor paths now use `smoothScrollContainer` because
	 * `scrollCellToVisibleCssTransform` mutates `scrollLeft/scrollTop`,
	 * not `view.translate`, in the lightbox.
	 *
	 * `border` (screen px, optional) keeps that much breathing room around
	 * the cell instead of centring it — see `scrollCellToVisibleCssTransform`
	 * / `scrollCellToVisibleBorder`.
	 *
	 * The optional `done` callback fires once the transition has run its
	 * full duration so callers (the action chain) can wait for it.
	 */
	Graph.prototype.smoothScrollCellToVisible = function(cell, border, done)
	{
		// Graph may have been torn down between scheduling and firing.
		if (this.isGraphTornDown())
		{
			if (done != null) done();
			return;
		}

		var duration = 600;
		var container = this.container;
		var startLeft = container.scrollLeft;
		var startTop = container.scrollTop;

		if (this.chromeless)
		{
			this.scrollCellToVisibleCssTransform(cell, border);
		}
		else
		{
			this.scrollCellToVisibleBorder(cell, border);
		}

		Graph.smoothScrollContainer(container, startLeft, startTop,
			container.scrollLeft, container.scrollTop, duration);

		if (done != null)
		{
			window.setTimeout(done, duration);
		}
	};

	/**
	 * Moves the given cell to the center of the view, eg. after it was
	 * explored in a read-only view (see animateViewToCell).
	 */
	Graph.prototype.focusCell = function(cell)
	{
		this.animateViewToCell(cell);
	};

	/**
	 * Returns the scale for showing the given cell state in the center of the
	 * container: zooms out by at most 30 % if the cell does not fit into 60 %
	 * of the container, and zooms in by at most 30 % if it is smaller than 40
	 * pixels. Returns the current scale otherwise.
	 */
	Graph.prototype.getFocusScale = function(state)
	{
		var s = this.view.scale;
		var w = Math.max(1, state.width / s);
		var h = Math.max(1, state.height / s);
		var fit = Math.min(this.container.clientWidth * 0.6 / w,
			this.container.clientHeight * 0.6 / h);
		var result = s;

		if (s > fit)
		{
			result = Math.max(fit, s / 1.3);
		}
		else if (Math.max(w, h) * s < 40)
		{
			result = Math.min(fit, s * 1.3);
		}

		return result;
	};

	/**
	 * Scrolls the given cell to the center of the container with a transition
	 * of the view state (see transitionViewState) and the scale of
	 * getFocusScale. The translate is kept, so the browser limits the scroll
	 * position to the scrollable area. The optional clamp function returns
	 * the scroll position to use for the given one.
	 */
	Graph.prototype.animateViewToCell = function(cell, duration, clamp)
	{
		var view = this.view;
		var state = view.getState(cell);

		if (state != null)
		{
			this.animateView(new mxPoint(state.getCenterX() / view.scale - view.translate.x,
				state.getCenterY() / view.scale - view.translate.y),
				this.getFocusScale(state), duration, clamp);
		}
	};

	/**
	 * Scrolls the given point in model units to the center of the container
	 * with the given scale and a transition of the view state (see
	 * transitionViewState). The optional clamp function returns the scroll
	 * position to use for the given one.
	 */
	Graph.prototype.animateView = function(center, scale, duration, clamp)
	{
		var view = this.view;
		var container = this.container;
		var s0 = view.scale;
		var tr0 = view.translate.clone();
		var left = container.scrollLeft;
		var top = container.scrollTop;

		if (scale != s0)
		{
			view.setScale(scale);
		}

		var tr = view.translate;
		var pt = new mxPoint((center.x + tr.x) * scale - container.clientWidth / 2,
			(center.y + tr.y) * scale - container.clientHeight / 2);

		if (clamp != null)
		{
			pt = clamp(pt.x, pt.y);
		}

		container.scrollLeft = pt.x;
		container.scrollTop = pt.y;

		// The change of the scroll position is part of the previous translate
		this.transitionViewState(s0, new mxPoint(
			tr0.x + (container.scrollLeft - left) / s0,
			tr0.y + (container.scrollTop - top) / s0), duration);
	};

	/**
	 * Duration in ms of the zoom transitions of the buttons of presentation
	 * mode, the new Lightbox and the new Viewer (see animateViewChange).
	 */
	Graph.zoomTransitionDuration = 300;

	/**
	 * Returns the scale and translate of the view that is shown: those of the
	 * view, or during a transition of the view state (see
	 * transitionViewState) those of its current frame, which the CSS
	 * transform of the canvas or its SVG element maps to the view.
	 */
	Graph.prototype.getShownViewState = function()
	{
		var view = this.view;
		var result = {scale: view.scale, translate: view.translate.clone()};
		var node = view.getCanvas();

		if (this.stopViewStateTransition != null && node != null)
		{
			var svg = node.ownerSVGElement;

			if (svg != null && svg.style.transform != '')
			{
				node = svg;
			}

			// The computed transform is the one of the current frame
			var m = /^matrix\(([^)]*)\)$/.exec(mxUtils.getCurrentStyle(node).transform);
			var v = (m != null) ? m[1].split(',') : [];

			if (v.length == 6)
			{
				var k = parseFloat(v[0]);
				var s = k * view.scale;
				var dx = parseFloat(v[4]);
				var dy = parseFloat(v[5]);

				if (s > 0 && isFinite(s) && isFinite(dx) && isFinite(dy))
				{
					result = {scale: s, translate: new mxPoint(
						view.translate.x + dx / s, view.translate.y + dy / s)};
				}
			}
		}

		return result;
	};

	/**
	 * Applies the given change of the view at once and transitions from the
	 * previous view with an ease-out (see transitionViewState), as the zoom
	 * buttons of presentation mode: the change of the scroll position of the
	 * container is part of the previous translate. During a transition the
	 * previous view is its current frame (see getShownViewState), so a
	 * change that reverses it does not jump to its end first. The duration
	 * is zoomTransitionDuration by default; with prefers-reduced-motion, or a
	 * duration of 0, the change has no transition.
	 */
	Graph.prototype.animateViewChange = function(change, duration)
	{
		var container = this.container;
		var shown = this.getShownViewState();
		var s0 = shown.scale;
		var tr0 = shown.translate;
		var left = container.scrollLeft;
		var top = container.scrollTop;
		change();

		duration = (duration != null) ? duration : Graph.zoomTransitionDuration;

		if (duration > 0 && !(window.matchMedia != null &&
			window.matchMedia('(prefers-reduced-motion: reduce)').matches))
		{
			this.transitionViewState(s0, new mxPoint(
				tr0.x + (container.scrollLeft - left) / s0,
				tr0.y + (container.scrollTop - top) / s0), duration);
		}
	};

	/**
	 * Returns true if the view is at actual size (100 %). A Fit button that
	 * toggles between actual size and fit, as the one of presentation mode,
	 * fits the diagram next if this returns true and zooms to 100 %
	 * otherwise, and its icon and tooltip say which (see toggleActualSize).
	 */
	Graph.prototype.isActualSize = function()
	{
		return Math.abs(this.view.scale - 1) < 1e-4;
	};

	/**
	 * Toggles the view between actual size and the given fit with the
	 * transition of animateViewChange: fit is called at actual size (see
	 * isActualSize), actualSize otherwise (default zoomTo(1)), then the
	 * optional done function inside the same change, eg. to update the
	 * scrollbars.
	 */
	Graph.prototype.toggleActualSize = function(fit, actualSize, done, duration)
	{
		this.animateViewChange(mxUtils.bind(this, function()
		{
			if (this.isActualSize())
			{
				fit();
			}
			else if (actualSize != null)
			{
				actualSize();
			}
			else
			{
				this.zoomTo(1);
			}

			if (done != null)
			{
				done();
			}
		}), duration);
	};

	/**
	 * Transient toggle visibility — flips each cell's DOM opacity between
	 * 0 and 1 without touching the model. Used by custom-action / animation
	 * `toggle` steps when `transient !== false` (the default). Effects
	 * are reverted by `graph.refresh()` since they only live in the SVG
	 * group's inline `style.opacity`.
	 */
	Graph.prototype.toggleCellsTransient = function(cells)
	{
		var nodes = this.getNodesForCells(cells);

		for (var i = 0; i < nodes.length; i++)
		{
			var cur = nodes[i].style.opacity;
			// Default opacity is '' (full) — treat empty as visible.
			var visible = (cur === '' || cur === null ||
				parseFloat(cur) > 0);
			nodes[i].style.opacity = visible ? 0 : 1;
		}
	};

	/**
	 * Transient counterpart of mxGraph's rule that an edge is not rendered
	 * while one of its terminals is hidden. Called after a transient
	 * `toggle` / `show` / `hide` changed the DOM opacity of the given cells:
	 * every edge connected to them or to their descendants is hidden while
	 * a terminal is transiently hidden, and an edge hidden this way gets its
	 * previous opacity back once both terminals are visible again. Without
	 * this, hiding cells transiently (animation steps, dialog preview) left
	 * their connectors floating, while the model path and the Tags action
	 * (`isCellVisible`) hide them.
	 */
	Graph.prototype.updateTransientTerminalEdges = function(cells)
	{
		var isHidden = mxUtils.bind(this, function(terminal)
		{
			var nodes = this.getNodesForCells([terminal]);

			return nodes.length > 0 && nodes[0].style.opacity !== '' &&
				!(parseFloat(nodes[0].style.opacity) > 0);
		});

		var listed = new Set(cells);
		var edges = this.addAllEdges(cells);

		for (var i = 0; i < edges.length; i++)
		{
			var state = this.view.getState(edges[i]);

			if (state == null || !this.model.isEdge(state.cell))
			{
				continue;
			}

			var source = state.getVisibleTerminalState(true);
			var target = state.getVisibleTerminalState(false);
			var hidden = (source != null && isHidden(source.cell)) ||
				(target != null && isHidden(target.cell));
			var nodes = this.getNodesForCells([state.cell]);

			for (var j = 0; j < nodes.length; j++)
			{
				var node = nodes[j];

				if (hidden)
				{
					if (node.terminalHiddenOpacity == null)
					{
						node.terminalHiddenOpacity = node.style.opacity;
					}

					node.style.opacity = 0;
				}
				else if (node.terminalHiddenOpacity != null)
				{
					// An edge that is itself a target keeps the opacity the
					// action gave it.
					if (!listed.has(state.cell))
					{
						node.style.opacity = node.terminalHiddenOpacity;
					}

					delete node.terminalHiddenOpacity;
				}
			}
		}
	};

	/**
	 * Transient style setter — mutates `state.style[key]` and redraws the
	 * affected cell states without touching the model. Subsequent view
	 * validation (zoom / pan / refresh) re-reads from `cell.style` and
	 * reverts the change, which is exactly what we want for animation /
	 * custom-action steps that should leave the saved diagram untouched.
	 */
	Graph.prototype.setCellStylesTransient = function(key, value, cells)
	{
		for (var i = 0; i < cells.length; i++)
		{
			var state = this.view.getState(cells[i]);

			if (state != null && state.style != null)
			{
				if (value == null)
				{
					delete state.style[key];
				}
				else
				{
					state.style[key] = value;
				}

				this.redrawTransientStyle(state);
			}
		}

		this.updateTransientFlowSlots(key);
	};

	/**
	 * Retimes the flow cycle after a transient change of the given key of
	 * the flow animation, eg. a new duration, a slot or flowAnimation itself
	 * (see Graph.updateFlowSlots), as the paints of the changed edges use
	 * the cycle of before. Called by setCellStylesTransient and
	 * toggleCellStylesTransient.
	 */
	Graph.prototype.updateTransientFlowSlots = function(key)
	{
		if (typeof key === 'string' && key.substring(0, 13) == 'flowAnimation')
		{
			this.updateFlowSlots();
		}
	};

	/**
	 * Repaints a state after its state.style was mutated transiently — the
	 * same resetStyles + configure + redraw sequence mxCellRenderer runs for
	 * a model style change, so a removed key falls back to its default (a
	 * bare shape.apply keeps the previously painted field value, e.g. a
	 * toggled-off strokeWidth stayed at 10). The label is repainted with
	 * mxCellRenderer.redrawLabel, which derives the value again with
	 * getLabelValue and creates a new text shape if the dialect changed:
	 * html and whiteSpace decide if the label is HTML, and the escaping and
	 * sanitizing in getLabelValue depend on it. Repainting the old text
	 * kept the value of the old style, ie. a step that wrapped a plain
	 * text label rendered its unescaped label as HTML.
	 */
	Graph.prototype.redrawTransientStyle = function(state)
	{
		if (state.shape != null)
		{
			state.shape.resetStyles();
			this.cellRenderer.configureShape(state);
			state.shape.redraw();
		}

		var text = state.text;
		var prev = (text != null) ? text.node : null;
		this.cellRenderer.redrawLabel(state, true);

		// A new text shape is appended to the pane, so it is moved back
		// behind the shape and keeps the transient opacity of the old one
		if (state.text != null && state.text != text && state.text.node != null)
		{
			var node = state.text.node;

			if (state.shape != null && state.shape.node != null &&
				state.shape.node.parentNode == node.parentNode)
			{
				node.parentNode.insertBefore(node, state.shape.node.nextSibling);
			}

			if (prev != null)
			{
				node.style.opacity = prev.style.opacity;

				if (prev.terminalHiddenOpacity != null)
				{
					node.terminalHiddenOpacity = prev.terminalHiddenOpacity;
				}
			}
		}
	};

	/**
	 * Returns the next style value for a toggleStyle step. With an explicit
	 * `value` the key flips between `value` and `defaultValue` (null removes
	 * the key so the stylesheet default applies — "strokeWidth 10" toggles
	 * 10 ↔ default, "fontStyle 2" italic ↔ plain). Without `value` it is the
	 * legacy boolean toggle: anything but a missing, empty, zero or 'false'
	 * value counts as on and flips to '0', otherwise '1'. (The old
	 * `truthy ? 0 : 1` test treated the string '0' as on, so a toggle on a
	 * missing key wrote 0 and never turned anything on.)
	 */
	Graph.nextToggleStyleValue = function(current, value, defaultValue)
	{
		if (value != null && value !== '')
		{
			return (current != null && String(current) == String(value)) ?
				defaultValue : value;
		}

		return (current != null && current !== '' && current != 0 &&
			current !== 'false') ? '0' : '1';
	};

	/**
	 * Model-mutating toggle for the toggleStyle action — see
	 * Graph.nextToggleStyleValue for the value semantics. Like
	 * mxGraph.toggleCellStyles, the first cell decides the target state for
	 * all cells so a toggle link moves every cell in lockstep; `defaultValue`
	 * is what a missing key counts as. If inView is true then the style is
	 * changed only in this view (see Graph.setCellStylesInView).
	 */
	Graph.prototype.toggleCellStyleValues = function(key, value, defaultValue, cells, inView)
	{
		if (cells != null && cells.length > 0)
		{
			var current = mxUtils.getValue(this.getCurrentCellStyle(cells[0]),
				key, defaultValue);
			var next = Graph.nextToggleStyleValue(current, value, defaultValue);

			if (inView)
			{
				this.setCellStylesInView(key, next, cells);
			}
			else
			{
				this.setCellStyles(key, next, cells);
			}
		}
	};

	/**
	 * Transient style toggle — flips a key between `value` and
	 * `defaultValue` (or '0' ↔ '1' without a value, see
	 * Graph.nextToggleStyleValue) on each cell's state.style without model
	 * mutation. Same revert-on-refresh semantics as setCellStylesTransient.
	 */
	Graph.prototype.toggleCellStylesTransient = function(key, defaultValue, cells, value)
	{
		for (var i = 0; i < cells.length; i++)
		{
			var state = this.view.getState(cells[i]);

			if (state != null && state.style != null)
			{
				// Unlike the model path — which reads the first cell's
				// style and applies the same value to all cells — this
				// path toggles each cell independently, which matches
				// what users intuitively expect from a multi-select
				// toggle. The model path keeps its legacy semantics
				// when invoked via `transient: false`.
				var next = Graph.nextToggleStyleValue(mxUtils.getValue(
					state.style, key, defaultValue), value, defaultValue);

				if (next == null || next === '')
				{
					delete state.style[key];
				}
				else
				{
					state.style[key] = next;
				}

				this.redrawTransientStyle(state);
			}
		}

		this.updateTransientFlowSlots(key);
	};

	/**
	 * Runs the given actions and invokes done when all actions have been executed.
	 * When adding new actions that reference cell IDs support for updating
	 * those cell IDs must be handled in Graph.updateCustomLinkActions
	 */
	/**
	 * Hook for selecting the next or previous page with wrap around in the
	 * page custom action. This implementation does nothing.
	 */
	Graph.prototype.selectNextPage = function(forward) { };

	Graph.prototype.executeCustomActions = function(actions, done, cell)
	{
		if (!this.executingCustomActions)
		{
			this.executingCustomActions = true;
			var updatingModel = false;
			var waitCounter = 0;
			var index = 0;

			var beginUpdate = mxUtils.bind(this, function()
			{
				if (!updatingModel)
				{
					updatingModel = true;
					this.model.beginUpdate();
				}
			});

			var endUpdate = mxUtils.bind(this, function()
			{
				if (updatingModel)
				{
					updatingModel = false;
					this.model.endUpdate();
				}
			});

			// Model path of the show, hide and toggle steps (toggle if visible
			// is null). In a diagram that cannot be edited (a locked file or a
			// read-only window, see isCellViewLocal) the cells are shown and
			// hidden only in this view, as the layers in the Layers window: a
			// model change would mark the file as modified, save and sync it.
			// The style and toggleStyle steps below do the same. The changes
			// of earlier steps are ended first, so that the view applies the
			// steps in order.
			var setVisible = mxUtils.bind(this, function(cells, visible)
			{
				if (this.isCellViewLocal())
				{
					endUpdate();
					this.setCellsVisibleInView(cells, visible);
				}
				else
				{
					beginUpdate();

					if (visible == null)
					{
						this.toggleCells(cells);
					}
					else
					{
						this.setCellsVisible(cells, visible);
					}
				}
			});

			// Custom-link actions (a user clicking a cell link — `cell` is the
			// clicked cell) default to the legacy model-mutating visibility
			// behavior so they can reveal model-hidden cells/layers/groups, the
			// long-standing interactive-diagram contract that predates step
			// animations. A transient (opacity-only) toggle can't reveal a cell
			// with visible="0" — it has no rendered state/DOM node, so the
			// action silently no-ops. Animation steps and the dialog preview
			// pass cell == null and stay transient by default (no model
			// mutation, no collab sync, no undo). Either side overrides per
			// action with an explicit `transient` flag.
			var defaultTransient = (cell == null);
			var isTransient = function(params)
			{
				return (params.transient != null) ? params.transient : defaultTransient;
			};

			// Actions that resolve cells through their view states (DOM
			// nodes, bounds) rather than the model.
			var viewKeys = ['opacity', 'fadeIn', 'fadeOut', 'fadeTo', 'flow',
				'wipeIn', 'wipeOut', 'popIn', 'popOut', 'select', 'highlight',
				'scroll', 'viewbox'];

			var needsView = function(action)
			{
				for (var i = 0; i < viewKeys.length; i++)
				{
					if (action[viewKeys[i]] != null)
					{
						return true;
					}
				}

				return false;
			};

			var waitAndExecute = mxUtils.bind(this, function()
			{
				if (waitCounter > 0)
				{
					waitCounter--;
				}

				if (waitCounter == 0)
				{
					executeNextAction()
				}
			});

			var dispatchNextAction = mxUtils.bind(this, function()
			{
				// Bail out if the graph was torn down (e.g. presentation /
				// lightbox view closed) mid-animation — a deferred step must
				// not dispatch into a null container / destroyed view. Stops
				// the chain for ANY action type, not just the smooth viewport
				// transitions that read this.container directly.
				if (this.isGraphTornDown())
				{
					this.executingCustomActions = false;
					this.stoppingCustomActions = false;
					// Unwind the caller so a looping player resets its
					// `running` flag — its runStep then hits the same guard
					// and halts without re-dispatching. `done` is null for
					// fire-and-forget callers (e.g. custom-link clicks).
					if (done != null) { done(); }
					return;
				}

				if (index < actions.length)
				{
					// Each iteration processes one step. The `immediate: true`
					// step flag opts into running in parallel with the previous
					// step: when set, we keep batching steps in the same call
					// and they share one `waitCounter`. The chain advances once
					// the whole batch finishes (i.e. all blocking effects in
					// any step of the batch have completed). The first step is
					// always processed unconditionally; only `immediate` on
					// subsequent steps takes effect (the field is ignored on
					// the first step in `actions`).
					do
					{
					var stop = this.stoppingCustomActions;
					var action = actions[index++];
					var animations = [];

					// The model path of an earlier step (e.g. a custom-link
					// `show` of a hidden cell) is still inside the open
					// transaction, so the view has not validated yet and a
					// cell it revealed has no state. Effects that paint on
					// cell states would silently skip that cell, while the
					// transient preview (no transaction) paints it. Ends the
					// transaction first so the step sees the current model.
					if (updatingModel && needsView(action))
					{
						endUpdate();
					}

					// Executes open actions before starting transaction
					if (action.open != null)
					{
						endUpdate();

						if (this.isCustomLink(action.open))
						{
							// A failed link (customLinkClicked shows the error
							// dialog and returns false, e.g. pageNotFound)
							// aborts the chain. The abort must reset the
							// execution flags like the teardown guard above —
							// leaving executingCustomActions latched sends
							// every later call into the already-executing
							// branch, silently disabling all custom links
							// until the page is reloaded
							// [jgraph/drawio-desktop#2161]. done() still fires
							// so a waiting animation player unwinds instead of
							// hanging on a step that never completes.
							if (!this.customLinkClicked(action.open, cell))
							{
								this.executingCustomActions = false;
								this.stoppingCustomActions = false;

								if (done != null)
								{
									done();
								}

								return;
							}
						}
						else
						{
							this.openLink(action.open);
						}
					}

					// Selects the next or previous page with wrap around
					if (action.page == 'next' || action.page == 'previous')
					{
						endUpdate();
						this.selectNextPage(action.page == 'next');
					}

					if (action.wait != null && !stop)
					{
						this.pendingExecuteNextAction = mxUtils.bind(this, function()
						{
							this.pendingExecuteNextAction = null;
							this.pendingWaitThread = null;
							waitAndExecute();
						});

						waitCounter++;
						this.pendingWaitThread = window.setTimeout(this.pendingExecuteNextAction,
							(action.wait != '') ? parseInt(action.wait) : 1000);
						endUpdate();
					}

					if (action.opacity != null && action.opacity.value != null)
					{
						Graph.setOpacityForNodes(this.getNodesForCells(
							this.getCellsForAction(action.opacity, true)),
							action.opacity.value);
					}

					if (action.fadeIn != null)
					{
						waitCounter++;
						Graph.fadeNodes(this.getNodesForCells(
							this.getCellsForAction(action.fadeIn, true)),
							0, 1, waitAndExecute, (stop) ?
							0 : action.fadeIn.delay);
					}

					if (action.fadeOut != null)
					{
						waitCounter++;
						Graph.fadeNodes(this.getNodesForCells(
							this.getCellsForAction(action.fadeOut, true)),
							1, 0, waitAndExecute, (stop) ?
							0 : action.fadeOut.delay);
					}

					// Animated transition to an arbitrary target opacity. Sits
					// between the existing `opacity` (instant) and `fadeIn`/
					// `fadeOut` (animated, hardcoded 0 or 1) — picks up where
					// they leave off for partial-opacity effects.
					if (action.fadeTo != null && action.fadeTo.value != null)
					{
						waitCounter++;
						var fadeNodes = this.getNodesForCells(
							this.getCellsForAction(action.fadeTo, true));
						var fadeDelay = (stop) ? 0 :
							(action.fadeTo.delay != null ? action.fadeTo.delay : 1000);

						Graph.setTransitionForNodes(fadeNodes,
							'all ' + fadeDelay + 'ms ease-in-out');
						Graph.setOpacityForNodes(fadeNodes, action.fadeTo.value);

						window.setTimeout(function()
						{
							Graph.setTransitionForNodes(fadeNodes, null);
							waitAndExecute();
						}, fadeDelay);
					}

					// Toggles SVG flow animation on edge path elements. The
					// CSS class is installed once at module load (see
					// Editor.installAnimationStyles).
					if (action.flow != null)
					{
						var flowCells = this.getCellsForAction(action.flow, true);
						Editor.toggleFlowAnimation(this, flowCells,
							action.flow.start === false ? 'stop' :
							action.flow.start === true ? 'start' : 'toggle');
					}

					if (action.wipeIn != null)
					{
						animations = animations.concat(this.createWipeAnimations(
							this.getCellsForAction(action.wipeIn, true), true));
					}

					if (action.wipeOut != null)
					{
						animations = animations.concat(this.createWipeAnimations(
							this.getCellsForAction(action.wipeOut, true), false));
					}

					if (action.popIn != null)
					{
						animations = animations.concat(this.createPopAnimations(
							this.getCellsForAction(action.popIn, true), true));
					}

					if (action.popOut != null)
					{
						animations = animations.concat(this.createPopAnimations(
							this.getCellsForAction(action.popOut, true), false));
					}

					// Visibility / style actions. The default is context-
					// dependent (see `isTransient` / `defaultTransient`
					// above): animation steps are transient (DOM-only,
					// reverted by the next `graph.refresh()`, never saved /
					// synced / undoable), while custom-link clicks mutate the
					// model — the legacy interactive-diagram behavior that can
					// reveal model-hidden cells / layers / groups. An explicit
					// `transient: true|false` on the params overrides either
					// default (hidden from the picker UI).
					if (action.toggle != null)
					{
						if (!isTransient(action.toggle))
						{
							// Model path: resolve layers to the layer cell
							// itself so its `visible` is toggled (cascading
							// to descendants), not each child's flag.
							setVisible(this.getCellsForAction(
								action.toggle, true, true), null);
						}
						else
						{
							var toggleCells = this.getCellsForAction(action.toggle, true);
							this.toggleCellsTransient(toggleCells);
							this.updateTransientTerminalEdges(toggleCells);
						}
					}

					if (action.show != null)
					{
						var temp = this.getCellsForAction(action.show, true);
						Graph.setOpacityForNodes(this.getNodesForCells(temp), 1);

						if (isTransient(action.show))
						{
							this.updateTransientTerminalEdges(temp);
						}
						else
						{
							// Layers → the layer cell itself, so its `visible`
							// is set (cascading to children) instead of each
							// descendant's flag.
							setVisible(this.getCellsForAction(
								action.show, true, true), true);
						}
					}

					if (action.hide != null)
					{
						var temp = this.getCellsForAction(action.hide, true);
						Graph.setOpacityForNodes(this.getNodesForCells(temp), 0);

						if (isTransient(action.hide))
						{
							this.updateTransientTerminalEdges(temp);
						}
						else
						{
							setVisible(this.getCellsForAction(
								action.hide, true, true), false);
						}
					}

					if (action.toggleStyle != null && action.toggleStyle.key != null)
					{
						var toggleStyleCells = this.getCellsForAction(action.toggleStyle, true);
						// `value` toggles key ↔ value/defaultValue, without it the
						// legacy boolean toggle runs (Graph.nextToggleStyleValue).
						var toggleValue = action.toggleStyle.value;
						var defValue = (action.toggleStyle.defaultValue !== '') ?
							action.toggleStyle.defaultValue : null;

						if (!isTransient(action.toggleStyle))
						{
							// Only in this view if the diagram cannot be
							// edited (see setVisible above)
							var toggleInView = this.isCellViewLocal();

							if (toggleInView)
							{
								endUpdate();
							}
							else
							{
								beginUpdate();
							}

							this.toggleCellStyleValues(action.toggleStyle.key,
								toggleValue, defValue, toggleStyleCells,
								toggleInView);
						}
						else
						{
							this.toggleCellStylesTransient(action.toggleStyle.key,
								defValue, toggleStyleCells, toggleValue);
						}
					}

					if (action.style != null && action.style.key != null)
					{
						var styleCells = this.getCellsForAction(action.style, true);

						if (!isTransient(action.style))
						{
							// Only in this view if the diagram cannot be
							// edited (see setVisible above)
							if (this.isCellViewLocal())
							{
								endUpdate();
								this.setCellStylesInView(action.style.key,
									action.style.value, styleCells);
							}
							else
							{
								beginUpdate();
								this.setCellStyles(action.style.key,
									action.style.value, styleCells);
							}
						}
						else
						{
							this.setCellStylesTransient(action.style.key,
								action.style.value, styleCells);
						}
					}

					// Executes stateless actions on cells. Validates the view
					// first for a model-path show/hide in the same step (see
					// needsView above).
					var cells = [];

					if (updatingModel && needsView(action))
					{
						endUpdate();
					}
						
					if (action.select != null && this.isEnabled())
					{
						cells = this.getCellsForAction(action.select);
						this.setSelectionCells(cells);
					}

					if (action.highlight != null)
					{
						cells = this.getCellsForAction(action.highlight);
						this.highlightCells(cells, action.highlight.color,
							action.highlight.duration,
							action.highlight.opacity);
					}

					if (action.scroll != null)
					{
						cells = this.getCellsForAction(action.scroll);
					}

					if (action.viewbox != null)
					{
						var vb = action.viewbox;

						// Dynamic cell-bound viewbox: with a cells/tags/layers
						// selector present, the box derives from the union of
						// the resolved cells' bounds at execution time — the
						// link follows the cells as the diagram evolves — and
						// any static x/y/width/height is ignored. An
						// unresolvable selector (e.g. only hidden cells, no
						// state) skips the action, like scroll does.
						if (vb.cells != null || vb.tags != null || vb.layers != null)
						{
							var vbBounds = this.getBoundingBox(
								this.getCellsForAction(vb));

							if (vbBounds != null)
							{
								// State bounds are screen coords — same
								// normalization as fitDiagramToWindow.
								var vbScale = this.view.scale;
								var vbTrans = this.view.translate;

								// Dynamic border is breathing room per side
								// (screen px, like scroll's border). The fit
								// implementations reserve the border once
								// across the axis (clientWidth - border) and
								// centre, which yields border/2 per side —
								// invisible for typical values after scale
								// quantization — so double it here.
								var vbBorder = (vb.border != null && vb.border !== '' &&
									!isNaN(parseFloat(vb.border))) ?
									2 * parseFloat(vb.border) : null;

								vb = {x: vbBounds.x / vbScale - vbTrans.x,
									y: vbBounds.y / vbScale - vbTrans.y,
									width: Math.max(1, vbBounds.width / vbScale),
									height: Math.max(1, vbBounds.height / vbScale),
									border: vbBorder, smooth: vb.smooth};
							}
							else
							{
								vb = null;
							}
						}

						if (vb != null)
						{
							if (vb.smooth === true && !stop)
							{
								// Block the action chain until the smooth
								// transition finishes so consecutive viewbox /
								// scroll steps don't overrun each other. During
								// stop we fall through to the instant snap below.
								waitCounter++;
								this.smoothFitWindow(vb, vb.border, waitAndExecute);
							}
							else if (this.chromeless)
							{
								// Regular fitWindow only zooms in chromeless mode
								// (no scrollbars to pan), so we recreate the pan
								// ourselves via fitBoundsCssTransform.
								this.fitBoundsCssTransform(vb, vb.border);
							}
							else
							{
								this.fitWindow(vb, vb.border);
							}
						}
					}

					if (cells.length > 0)
					{
						// Optional `scroll.border` (screen px) keeps that much
						// breathing room around the cell instead of centring
						// it. Only `scroll` carries it — select/highlight-
						// driven scrolls pass null (centre / base behaviour).
						var scrollBorder = (action.scroll != null &&
							action.scroll.border != null && action.scroll.border !== '' &&
							!isNaN(parseFloat(action.scroll.border))) ?
							parseFloat(action.scroll.border) : null;

						// `scroll.smooth: true` animates the scroll
						// instead of jumping the container.
						if (action.scroll != null && action.scroll.smooth === true && !stop)
						{
							// Block the action chain until the smooth scroll
							// finishes (see viewbox above). During stop we
							// fall through to the instant scroll below.
							waitCounter++;
							this.smoothScrollCellToVisible(cells[0], scrollBorder, waitAndExecute);
						}
						else if (this.chromeless)
						{
							// Chromeless: use the helper that updates
							// view.translate AND calls sizeDidChange (so
							// the SVG element resizes to fit the panned
							// region — without this the cell scrolls
							// off-screen at high-zoom levels).
							this.scrollCellToVisibleCssTransform(cells[0], scrollBorder);
						}
						else
						{
							this.scrollCellToVisibleBorder(cells[0], scrollBorder);
						}
					}
					
					if (cell != null && action.explore != null)
					{
						Graph.exploreFromCell(this, cell, action.explore);
					}

					if (action.tags != null)
					{
						if (action.tags.toggle != null)
						{
							var tags = action.tags.toggle;

							if (tags.length == 0)
							{
								tags = this.getAllTags();
							}

							for (var i = 0; i < tags.length; i++)
							{
								this.toggleHiddenTag(tags[i]);
							}
						}
						
						var hidden = null;

						if (action.tags.hidden != null)
						{
							if (hidden == null)
							{
								hidden = [];
							}
							
							hidden = hidden.concat(action.tags.hidden);
						}

						if (action.tags.visible != null)
						{
							if (hidden == null)
							{
								hidden = [];
							}

							var all = this.getAllTags();

							for (var i = 0; i < all.length; i++)
							{
								if (mxUtils.indexOf(action.tags.visible, all[i]) < 0 &&
									mxUtils.indexOf(hidden, all[i]) < 0)
								{
									hidden.push(all[i]);
								}
							}
						}

						if (hidden != null)
						{
							this.setHiddenTags(hidden);
						}

						this.refreshHiddenTags();
					}

					if (animations.length > 0)
					{
						waitCounter++;

						// Honour a per-effect duration (total ms) authored via
						// the dialog's duration input or the legacy converter,
						// which store it nested under the effect key (e.g.
						// action.wipeIn.delay). executeAnimations wants a frame
						// count + per-frame interval (total ≈ frames * interval),
						// so keep the default frame count and derive the
						// interval. Falls back to legacy top-level action.steps /
						// action.delay, then executeAnimations' own defaults.
						var animFrames = (action.steps != null) ? action.steps : 30;
						var animInterval = action.delay;
						var animKeys = ['wipeIn', 'wipeOut', 'popIn', 'popOut'];
						var animDurMs = null;

						for (var ak = 0; ak < animKeys.length; ak++)
						{
							var av = action[animKeys[ak]];

							if (av != null && av.delay != null)
							{
								animDurMs = (animDurMs == null) ? av.delay :
									Math.max(animDurMs, av.delay);
							}
						}

						if (animDurMs != null)
						{
							animInterval = animDurMs / animFrames;
						}

						this.executeAnimations(animations, waitAndExecute,
							(stop) ? 1 : animFrames,
							(stop) ? 0 : animInterval);
					}
					}
					while (index < actions.length &&
						actions[index].immediate === true &&
						!this.stoppingCustomActions);

					if (waitCounter == 0)
					{
						executeNextAction();
					}
					else
					{
						endUpdate();
					}
				}
				else
				{
					this.executingCustomActions = false;
					this.stoppingCustomActions = false;
					endUpdate();

					if (done != null)
					{
						done();
					}
				}
			});

			// An action that throws (e.g. a broken action body) must not
			// leave executingCustomActions latched — that silently disables
			// all custom links until the page is reloaded — nor leave the
			// model transaction open. Wraps every dispatch entry (initial,
			// recursive and the async waitAndExecute continuations) and
			// rethrows so a synchronous caller still surfaces the error
			// dialog (graph.customLinkClicked catches via handleError).
			var executeNextAction = mxUtils.bind(this, function()
			{
				try
				{
					dispatchNextAction();
				}
				catch (e)
				{
					this.executingCustomActions = false;
					this.stoppingCustomActions = false;
					endUpdate();

					throw e;
				}
			});

			executeNextAction();
		}
		else
		{
			this.stoppingCustomActions = true;

			if (this.pendingWaitThread != null)
			{
				window.clearTimeout(this.pendingWaitThread);
			}

			if (this.pendingExecuteNextAction != null)
			{
				this.pendingExecuteNextAction();
			}

			this.fireEvent(new mxEventObject('stopExecutingCustomActions'));
		}
	};

	/**
	 * Updates cell IDs in custom links on the given cell and its label.
	 */
	Graph.prototype.doUpdateCustomLinksForCell = function(mapping, cell)
	{
		var href = this.getLinkForCell(cell);
		
		if (href != null && href.substring(0, 17) == 'data:action/json,')
		{
			this.setLinkForCell(cell, this.updateCustomLink(mapping, href));
		}
		
		if (this.isHtmlLabel(cell))
		{
			var temp = document.createElement('div');
			temp.innerHTML = Graph.sanitizeHtml(this.getLabel(cell));
			var links = temp.getElementsByTagName('a');
			var changed = false;
			
			for (var i = 0; i < links.length; i++)
			{
				href = links[i].getAttribute('href');
				
				if (href != null && href.substring(0, 17) == 'data:action/json,')
				{
					links[i].setAttribute('href', this.updateCustomLink(mapping, href));
					changed = true;
				}
			}
			
			if (changed)
			{
				this.labelChanged(cell, temp.innerHTML);
			}
		}
	};
	
	/**
	 * Updates cell IDs in the given custom link and returns the updated link.
	 */
	Graph.prototype.updateCustomLink = function(mapping, href)
	{
		if (href.substring(0, 17) == 'data:action/json,')
		{
			try
			{
				var link = JSON.parse(href.substring(17));

				if (link.actions != null)
				{
					this.updateCustomLinkActions(mapping, link.actions);
					href = 'data:action/json,' + JSON.stringify(link);
				}
			}
			catch (e)
			{
				// Ignore
			}
		}
		
		return href;
	};

	/**
	 * Updates cell IDs in the given custom link actions.
	 */
	Graph.prototype.updateCustomLinkActions = function(mapping, actions)
	{
		for (var i = 0; i < actions.length; i++)
		{
			var action = actions[i];

			for (var name in action)
			{
				this.updateCustomLinkAction(mapping, action[name], 'cells');
				this.updateCustomLinkAction(mapping, action[name], 'excludeCells');
				this.updateCustomLinkAction(mapping, action[name], 'layers');
			}
		}
	};
	
	/**
	 * Updates cell IDs in the given custom link action.
	 */
	Graph.prototype.updateCustomLinkAction = function(mapping, action, name)
	{
		if (action != null && action[name] != null)
		{
			var result = [];
			
			for (var i = 0; i < action[name].length; i++)
			{
				if (action[name][i] == '*')
				{
					result.push(action[name][i]);
				}
				else
				{
					var temp = mapping[action[name][i]];
					
					if (temp != null)
					{
						if (temp != '')
						{
							result.push(temp);
						}
					}
					else
					{
						result.push(action[name][i]);
					}
				}
			}
			
			action[name] = result;
		}
	};
	
	/**
	 * Handles each action in the action array of a custom link. This code
	 * handles toggle actions for cell IDs.
	 */
	Graph.prototype.getCellsForAction = function(action, layers, layerCells)
	{
		// `action.tagsMatch` opts into OR semantics (cell needs ANY of
		// the listed tags). Default stays AND for back-compat with
		// existing diagrams.
		var tagMode = (action.tagsMatch === 'or') ? 'or' : 'and';

		// Union of cells from `cells` and `tags`. De-dup by id so a
		// cell that matches both selectors doesn't get the action
		// applied twice.
		var seen = Object.create(null);
		var union = [];
		var merge = function(cells)
		{
			for (var i = 0; i < cells.length; i++)
			{
				var id = cells[i].id;
				if (!seen[id])
				{
					seen[id] = true;
					union.push(cells[i]);
				}
			}
		};

		merge(this.getCellsById(action.cells));
		merge(this.getCellsForTags(action.tags, null, layers, false, tagMode));
		// `layerCells` resolves the action.layers selector to the layer cells
		// themselves rather than their descendants. The transient opacity
		// path fades descendants; the model-visibility path toggles the layer
		// cell's own `visible` (matching the Layers panel), which cascades to
		// every descendant at render time.
		merge(layerCells ? this.getLayerCells(action.layers) :
			this.getCellsForLayers(action.layers));

		// `descendants` adds every descendant of the resolved cells, looked
		// up at execution time like `layers`, so an effect on a group or
		// container reaches its contents — a group's own shape is invisible,
		// so without it the effect shows nothing — including children added
		// after the action was written, which an explicit list cannot
		// follow. Without the flag only the listed cells are affected, so a
		// container's frame can still be faded on its own.
		if (action.descendants === true)
		{
			var listed = union.slice();

			for (var i = 0; i < listed.length; i++)
			{
				merge(this.model.getDescendants(listed[i]));
			}
		}

		// Final step: subtract every cell in `excludeCells` from the
		// union. `'*'` in the exclude list means "exclude everything",
		// which collapses the result to []. This mirrors the wildcard
		// semantics on `cells`.
		if (action.excludeCells != null && action.excludeCells.length > 0)
		{
			var excludeIds = Object.create(null);
			var excludeAll = false;

			for (var i = 0; i < action.excludeCells.length; i++)
			{
				if (action.excludeCells[i] === '*') { excludeAll = true; break; }
				excludeIds[action.excludeCells[i]] = true;
			}

			if (excludeAll)
			{
				return [];
			}

			var filtered = [];
			for (var i = 0; i < union.length; i++)
			{
				if (!excludeIds[union[i].id]) filtered.push(union[i]);
			}
			return filtered;
		}

		return union;
	};
	
	/**
	 * Returns the cells in the model (or given array) that have all of the
	 * given tags in their tags property.
	 */
	Graph.prototype.getCellsById = function(ids)
	{
		var result = [];

		if (ids != null)
		{
			for (var i = 0; i < ids.length; i++)
			{
				if (ids[i] == '*')
				{
					var parent = this.model.getRoot();

					result = result.concat(this.model.filterDescendants(function(cell)
					{
						return cell != parent;
					}, parent));
				}
				else
				{
					var cell = this.model.getCell(ids[i]);

					if (cell != null)
					{
						result.push(cell);
					}
				}
			}
		}

		return result;
	};

	/**
	 * Resolves an array of layer cell IDs to every descendant cell in
	 * those layers. Layers are top-level children of the model root; we
	 * skip the layer cell itself (so the action applies only to its
	 * contents, not the implicit container). Used by getCellsForAction
	 * to support "Select layers" on the cells selector.
	 */
	Graph.prototype.getCellsForLayers = function(layerIds)
	{
		var result = [];

		if (Array.isArray(layerIds))
		{
			for (var i = 0; i < layerIds.length; i++)
			{
				var layer = this.model.getCell(layerIds[i]);
				if (layer == null) continue;
				result = result.concat(this.model.filterDescendants(
					function(c) { return c != layer; }, layer));
			}
		}

		return result;
	};

	/**
	 * Returns the layer cells named by the given IDs (the cells themselves,
	 * not their descendants). Used by the model-visibility action path so a
	 * `layers` selector toggles each layer's own `visible` attribute —
	 * matching the Layers panel — rather than flipping every descendant.
	 */
	Graph.prototype.getLayerCells = function(layerIds)
	{
		var result = [];

		if (Array.isArray(layerIds))
		{
			for (var i = 0; i < layerIds.length; i++)
			{
				var layer = this.model.getCell(layerIds[i]);
				if (layer != null) result.push(layer);
			}
		}

		return result;
	};

	/**
	 * Adds support for custom fonts in cell styles.
	 */
	var graphIsCellVisible = Graph.prototype.isCellVisible;
	Graph.prototype.isCellVisible = function(cell)
	{
		// The tags of the page (on the root) filter nothing, as the root
		// would hide all cells of the page
		return graphIsCellVisible.apply(this, arguments) &&
			(cell == this.model.getRoot() ||
			!this.isAllTagsHidden(this.getTagsForCell(cell)));
	};

	/**
	 * Invalidates a cell whose tags change its visibility with its
	 * descendants and the edges connected to these, as for a cell that is
	 * hidden or shown in the model (see mxGraph.removeStateForCell). The
	 * validation then removes or creates their states and updates the edges
	 * that end at them or at a visible ancestor or collapsed cell above them
	 * (see mxGraphView.getVisibleTerminal). A change of the value only
	 * invalidates the cell itself.
	 */
	var graphProcessChange = Graph.prototype.processChange;
	Graph.prototype.processChange = function(change)
	{
		graphProcessChange.apply(this, arguments);

		if (change instanceof mxValueChange && this.hiddenTags.length > 0)
		{
			// The previous value is the value that the change replaced
			var prev = change.previous;
			var tags = (prev != null && typeof prev === 'object' &&
				typeof prev.getAttribute === 'function') ?
				prev.getAttribute('tags') : null;

			// Cells outside of the model need no check, which would walk all
			// ancestors of each cell, as their descendants are not validated
			// (see mxGraphView.getValidationVisibility)
			if (this.isAllTagsHidden(tags || '') !=
				this.isAllTagsHidden(this.getTagsForCell(change.cell)))
			{
				this.view.invalidate(change.cell, true, true);
			}
		}
	};

	/**
	 * Returns the tags for the given cell as a string.
	 */
	Graph.prototype.setHiddenTags = function(tags)
	{
		this.hiddenTags = tags;
		this.fireEvent(new mxEventObject('hiddenTagsChanged'));
	};

	/**
	 * Updates the view after the hidden tags changed. Unlike <refresh>, this
	 * only creates and removes the states of the cells whose visibility
	 * changed instead of repainting all cells.
	 */
	Graph.prototype.refreshHiddenTags = function()
	{
		this.view.revalidate();
		this.sizeDidChange();
		this.fireEvent(new mxEventObject(mxEvent.REFRESH));
	};

	/**
	 * Returns the tags for the given cell as a string.
	 */
	Graph.prototype.toggleHiddenTag = function(tag)
	{
		var idx = mxUtils.indexOf(this.hiddenTags, tag);
									
		if (idx < 0)
		{
			this.hiddenTags.push(tag);
		}
		else if (idx >= 0)
		{
			this.hiddenTags.splice(idx, 1);
		}
		
		this.fireEvent(new mxEventObject('hiddenTagsChanged'));
	};
 
	/**
	 * Returns the cells in the model (or given array) that have all of the
	 * given tags in their tags property.
	 */
	Graph.prototype.isAllTagsHidden = function(tags)
	{
		if (tags == null || tags.length == 0 ||
			this.hiddenTags.length == 0)
		{
			return false;
		}
		else
		{
			var tmp = tags.split(' ');

			if (tmp.length > this.hiddenTags.length)
			{
				return false;
			}
			else
			{
				for (var i = 0; i < tmp.length; i++)
				{
					if (mxUtils.indexOf(this.hiddenTags, tmp[i]) < 0)
					{
						return false;
					}
				}
				
				return true;
			}
		}
	};

	/**
	 * Returns the cells in the model (or given array) that have all of the
	 * given tags in their tags property.
	 */
	Graph.prototype.getCellsForTags = function(tagList, cells, includeLayers, checkVisible, mode)
	{
		var result = [];
		var orMode = mode === 'or';

		if (tagList != null)
		{
			cells = (cells != null) ? cells : this.model.getDescendants(this.model.getRoot());

			var tagCount = 0;

			// Tags such as constructor or __proto__ are no names of Object.prototype
			var lookup = Object.create(null);

			for (var i = 0; i < tagList.length; i++)
			{
				if (tagList[i].length > 0)
				{
					lookup[tagList[i]] = true;
					tagCount++;
				}
			}

			for (var i = 0; i < cells.length; i++)
			{
				if ((includeLayers && this.model.getParent(cells[i]) == this.model.root) ||
					this.model.isVertex(cells[i]) || this.model.isEdge(cells[i]))
				{
					var tags = this.getTagsForCell(cells[i]);
					var match = false;

					if (tags.length > 0)
					{
						var tmp = tags.split(' ');

						// OR mode matches as soon as one tag overlaps. AND mode
						// keeps the original requirement (every listed tag must
						// be present), short-circuiting once the count hits.
						if (orMode || tmp.length >= tagList.length)
						{
							var matchCount = 0;

							for (var j = 0; j < tmp.length && (matchCount < tagCount); j++)
							{
								if (lookup[tmp[j]] != null)
								{
									matchCount++;
								}
							}

							match = orMode ? matchCount > 0 : matchCount == tagCount;
						}
					}

					if (match && ((checkVisible != true) || this.isCellVisible(cells[i])))
					{
						result.push(cells[i]);
					}
				}
			}
		}

		return result;
	};

	/**
	 * Returns all tags in the diagram.
	 */
	Graph.prototype.getAllTags = function()
	{
		return this.getTagsForCells(
			this.model.getDescendants(
				this.model.getRoot()));
		
	};

	/**
	 * Returns the common tags for the given cells as a array.
	 */
	Graph.prototype.getCommonTagsForCells = function(cells)
	{
		var commonTokens = null;
		var validTags = [];
		 
		for (var i = 0; i < cells.length; i++)
		{
			var tags = this.getTagsForCell(cells[i]);
			validTags = [];
 
			if (tags.length > 0)
			{
				var tokens = tags.split(' ');
				var temp = Object.create(null);
				 
				for (var j = 0; j < tokens.length; j++)
				{
					if (commonTokens == null || commonTokens[tokens[j]] != null)
					{
						temp[tokens[j]] = true;
						validTags.push(tokens[j]);
					}
				}
				 
				commonTokens = temp;
			}
			else
			{
				return [];
			}
		}
	 
		return validTags;
	};
 
	/**
	 * Returns all tags for the given cells as an array.
	 */
	Graph.prototype.getTagsForCells = function(cells)
	{
		var tokens = [];
		var temp = Object.create(null);
		
		for (var i = 0; i < cells.length; i++)
		{
			var tags = this.getTagsForCell(cells[i]);

			if (tags.length > 0)
			{
				var t = tags.split(' ');
				
				for (var j = 0; j < t.length; j++)
				{
					if (temp[t[j]] == null)
					{
						temp[t[j]] = true;
						tokens.push(t[j]);
					}
				}
			}
		}
		
		return tokens;
	};

	/**
	 * Returns the tags for the given cell as a string.
	 */
	Graph.prototype.getTagsForCell = function(cell)
	{
		return this.getAttributeForCell(cell, 'tags', '');
	};

	/**
	 * Adds the given array of tags to the given array cells.
	 */
	Graph.prototype.addTagsForCells = function(cells, tagList)
	{
		if (cells.length > 0 && tagList.length > 0)
		{
			this.model.beginUpdate();
			
			try
			{
				for (var i = 0; i < cells.length; i++)
				{
					var temp = this.getTagsForCell(cells[i]);
					var tags = temp.split(' ');
					var changed = false;
		
					for (var j = 0; j < tagList.length; j++)
					{
						var tag = mxUtils.trim(tagList[j]);

						if (tag != '' && mxUtils.indexOf(tags, tag) < 0)
						{
							temp = (temp.length > 0) ? temp + ' ' + tag : tag;
							changed = true;
						}
					}
					
					if (changed)
					{
						this.setAttributeForCell(cells[i], 'tags', temp);
					}
				}
			}
			finally
			{
				this.model.endUpdate();
			}
		}
	};

	/**
	 * Removes the given array of tags from the given array cells.
	 */
	Graph.prototype.removeTagsForCells = function(cells, tagList)
	{
		if (cells.length > 0 && tagList.length > 0)
		{
			this.model.beginUpdate();
			
			try
			{
				for (var i = 0; i < cells.length; i++)
				{
					var tags = this.getTagsForCell(cells[i]);
					
					if (tags.length > 0)
					{
						var tokens = tags.split(' ');
						var changed = false;
						
						for (var j = 0; j < tagList.length; j++)
						{
							var idx = mxUtils.indexOf(tokens, tagList[j]);
							
							if (idx >= 0)
							{
								tokens.splice(idx, 1);
								changed = true;
							}
						}

						if (changed)
						{
							this.setAttributeForCell(cells[i], 'tags', tokens.join(' '));
						}
					}
				}
			}
			finally
			{
				this.model.endUpdate();
			}
		}
	};
 
	/**
	 * Shows or hides the given cells.
	 */
	Graph.prototype.toggleCells = function(cells)
	{
		this.model.beginUpdate();
		try
		{
			for (var i = 0; i < cells.length; i++)
			{
				this.model.setVisible(cells[i], !this.model.isVisible(cells[i]))
			}
		}
		finally
		{
			this.model.endUpdate();
		}
	};
	
	/**
	 * Shows or hides the given cells.
	 */
	Graph.prototype.setCellsVisible = function(cells, visible)
	{
		this.model.beginUpdate();
		try
		{
			for (var i = 0; i < cells.length; i++)
			{
				this.model.setVisible(cells[i], visible);
			}
		}
		finally
		{
			this.model.endUpdate();
		}
	};
	
	/**
	 * Highlights the given cell.
	 */
	Graph.prototype.highlightCells = function(cells, color, duration, opacity)
	{
		for (var i = 0; i < cells.length; i++)
		{
			this.highlightCell(cells[i], color, duration, opacity);
		}
	};
	
	/**
	 * Highlights the given cell.
	 */
	Graph.prototype.highlightCell = function(cell, color, duration, opacity, strokeWidth)
	{
		color = (color != null) ? color : mxConstants.DEFAULT_VALID_COLOR;
		duration = (duration != null) ? duration : 1000;
		var state = this.view.getState(cell);
		var hl = null;
		
		if (state != null)
		{
			strokeWidth = (strokeWidth != null) ? strokeWidth : 4;
			var sw = Math.max(strokeWidth + 1, mxUtils.getValue(state.style,
				mxConstants.STYLE_STROKEWIDTH, 1) + strokeWidth);
			hl = new mxCellHighlight(this, color, sw, false);
			
			if (opacity != null)
			{
				hl.opacity = opacity;
			}
			
			hl.highlight(state);
			
			// Fades out the highlight after a duration
			window.setTimeout(function()
			{
				if (hl.shape != null)
				{
				 	mxUtils.setPrefixedStyle(hl.shape.node.style,
						'transition', 'all 1200ms ease-in-out');
					hl.shape.node.style.opacity = 0;
				}
				
				// Destroys the highlight after the fade
				window.setTimeout(function()
				{
					hl.destroy();
				}, 1200);
			}, duration);
		}

		return hl;
	};

	/**
	 * Adds a shadow filter to the given svg root.
	 */
	Graph.prototype.addSvgShadow = function(svgRoot, group, createOnly, extend)
	{
		createOnly = (createOnly != null) ? createOnly : false;
		extend = (extend != null) ? extend : true;
		var size = Math.ceil(this.svgShadowSize * this.svgShadowBlur);
		
		if (!createOnly)
		{
			group = (group != null) ? group : svgRoot.getElementsByTagName('g')[0];
			
			if (group != null)
			{
				this.updateShadowFilter(group, true);
				
				if (!isNaN(parseInt(svgRoot.getAttribute('width'))) && extend)
				{
					svgRoot.setAttribute('width', parseInt(svgRoot.getAttribute('width')) + size);
					svgRoot.setAttribute('height', parseInt(svgRoot.getAttribute('height')) + size);
					
					// Updates viewbox if one exists
					var vb = svgRoot.getAttribute('viewBox');
					
					if (vb != null && vb.length > 0)
					{
						var tokens = vb.split(' ');
						
						if (tokens.length > 3)
						{
							var w = parseFloat(tokens[2]) + size;
							var h = parseFloat(tokens[3]) + size;
							
							svgRoot.setAttribute('viewBox', tokens[0] + ' ' + tokens[1] + ' ' + w + ' ' + h);
						}
					}
				}
			}
		}

		return size;
	};
	
	/**
	 * Loads the stylesheet for this graph.
	 * LATER: Update shadow filter after zoom?
	 */
	Graph.prototype.updateShadowFilter = function(elt, visible)
	{
		if (!mxClient.IS_SF)
		{
			if (visible)
			{
				// Scales with the zoom if the draw pane is in model coordinates
				var cssColor = mxUtils.getLightDarkColor(
					this.svgShadowColor, this.svgShadowOpacity);
				elt.style.filter = 'drop-shadow(' +
					Math.round(this.svgShadowSize * 100) / 100 + 'px ' +
					Math.round(this.svgShadowSize * 100) / 100 + 'px ' +
					Math.round(this.svgShadowBlur * 100) / 100 + 'px ' +
					cssColor.cssText + ')'
			}
			else
			{
				elt.style.filter = '';
			}
		}
	};

	/**
	 * Loads the stylesheet for this graph.
	 */
	Graph.prototype.setShadowVisible = function(value, fireEvent)
	{
		fireEvent = (fireEvent != null) ? fireEvent : true;
		this.shadowVisible = value;
		this.updateShadowFilter(this.view.getDrawPane(), this.shadowVisible);
		
		if (fireEvent)
		{
			this.fireEvent(new mxEventObject('shadowVisibleChanged'));
		}
		
		return Math.ceil(this.svgShadowSize * this.svgShadowBlur);
	};
	
	/**
	 * Selects first unlocked layer if one exists
	 */
	Graph.prototype.checkDefaultParent = function()
	{
		if (this.defaultParent != null &&
			!this.model.contains(this.defaultParent))
		{
			this.setDefaultParent(null);
			this.selectUnlockedLayer();
		}
	};
	
	/**
	 * Selects first unlocked layer if one exists
	 */
	Graph.prototype.selectUnlockedLayer = function()
	{
		if (this.defaultParent == null)
		{
			var childCount = this.model.getChildCount(this.model.root);
			var cell = null;
			var index = 0;
			
			do
			{
				cell = this.model.getChildAt(this.model.root, index);
			} while (index++ < childCount && mxUtils.getValue(this.getCellStyle(cell), 'locked', '0') == '1')
			
			if (cell != null)
			{
				this.setDefaultParent(cell);
			}
		}
	};

	/**
	 * Specifies special libraries that are loaded via dynamic JS. Add cases
	 * where the filename cannot be worked out from the package name. The
	 * standard scheme for this mapping is stencils/packagename.xml. If there
	 * are multiple XML files, any JS files or any anomalies in the filename or
	 * directory that contains the file, then an entry must be added here and
	 * in EmbedServlet2 for the loading of the shapes to work.
	 */
	// Required to avoid 404 for mockup.xml since naming of mxgraph.mockup.anchor does not contain
	// buttons even though it is defined in the mxMockupButtons.js file. This could only be fixed
	// with aliases for existing shapes or aliases for basenames, but this is essentially the same.
	mxStencilRegistry.libraries['mockup'] = [SHAPES_PATH + '/mockup/mxMockupButtons.js'];
	
	mxStencilRegistry.libraries['arrows2'] = [SHAPES_PATH + '/mxArrows.js'];
	mxStencilRegistry.libraries['atlassian'] = [STENCIL_PATH + '/atlassian.xml', SHAPES_PATH + '/mxAtlassian.js'];
	mxStencilRegistry.libraries['bpmn'] = [SHAPES_PATH + '/mxBasic.js', STENCIL_PATH + '/bpmn.xml', SHAPES_PATH + '/bpmn/mxBpmnShape2.js'];
	mxStencilRegistry.libraries['bpmn2'] = [SHAPES_PATH + '/mxBasic.js', STENCIL_PATH + '/bpmn.xml', SHAPES_PATH + '/bpmn/mxBpmnShape2.js'];
	mxStencilRegistry.libraries['c4'] = [SHAPES_PATH + '/mxC4.js'];
	mxStencilRegistry.libraries['cisco19'] = [SHAPES_PATH + '/mxCisco19.js', STENCIL_PATH + '/cisco19.xml'];
	mxStencilRegistry.libraries['cisco_safe'] = [SHAPES_PATH + '/mxCiscoSafe.js', STENCIL_PATH + '/cisco_safe/architecture.xml', STENCIL_PATH + '/cisco_safe/business_icons.xml', STENCIL_PATH + '/cisco_safe/capability.xml', STENCIL_PATH + '/cisco_safe/design.xml', STENCIL_PATH + '/cisco_safe/iot_things_icons.xml', STENCIL_PATH + '/cisco_safe/people_places_things_icons.xml', STENCIL_PATH + '/cisco_safe/security_icons.xml', STENCIL_PATH + '/cisco_safe/technology_icons.xml', STENCIL_PATH + '/cisco_safe/threat.xml'];
	mxStencilRegistry.libraries['dfd'] = [SHAPES_PATH + '/mxDFD.js'];
	mxStencilRegistry.libraries['er'] = [SHAPES_PATH + '/er/mxER.js'];
	mxStencilRegistry.libraries['kubernetes'] = [SHAPES_PATH + '/mxKubernetes.js', STENCIL_PATH + '/kubernetes.xml', STENCIL_PATH + '/kubernetes2.xml'];
	mxStencilRegistry.libraries['flowchart'] = [SHAPES_PATH + '/mxFlowchart.js', STENCIL_PATH + '/flowchart.xml'];
	mxStencilRegistry.libraries['ios'] = [SHAPES_PATH + '/mockup/mxMockupiOS.js'];
	mxStencilRegistry.libraries['rackGeneral'] = [SHAPES_PATH + '/rack/mxRack.js', STENCIL_PATH + '/rack/general.xml'];
	mxStencilRegistry.libraries['rackF5'] = [STENCIL_PATH + '/rack/f5.xml'];
	mxStencilRegistry.libraries['lean_mapping'] = [SHAPES_PATH + '/mxLeanMap.js', STENCIL_PATH + '/lean_mapping.xml'];
	mxStencilRegistry.libraries['basic'] = [SHAPES_PATH + '/mxBasic.js', STENCIL_PATH + '/basic.xml'];
	mxStencilRegistry.libraries['ios7icons'] = [STENCIL_PATH + '/ios7/icons.xml'];
	mxStencilRegistry.libraries['ios7ui'] = [SHAPES_PATH + '/ios7/mxIOS7Ui.js', STENCIL_PATH + '/ios7/misc.xml'];
	mxStencilRegistry.libraries['android'] = [SHAPES_PATH + '/mxAndroid.js', STENCIL_PATH + '/android/android.xml'];
	mxStencilRegistry.libraries['electrical/abstract'] = [SHAPES_PATH + '/mxElectrical.js', STENCIL_PATH + '/electrical/abstract.xml'];
	mxStencilRegistry.libraries['electrical/logic_gates'] = [SHAPES_PATH + '/mxElectrical.js', STENCIL_PATH + '/electrical/logic_gates.xml'];
	mxStencilRegistry.libraries['electrical/miscellaneous'] = [SHAPES_PATH + '/mxElectrical.js', STENCIL_PATH + '/electrical/miscellaneous.xml'];
	mxStencilRegistry.libraries['electrical/signal_sources'] = [SHAPES_PATH + '/mxElectrical.js', STENCIL_PATH + '/electrical/signal_sources.xml'];
	mxStencilRegistry.libraries['electrical/electro-mechanical'] = [SHAPES_PATH + '/mxElectrical.js', STENCIL_PATH + '/electrical/electro-mechanical.xml'];
	mxStencilRegistry.libraries['electrical/transmission'] = [SHAPES_PATH + '/mxElectrical.js', STENCIL_PATH + '/electrical/transmission.xml'];
	mxStencilRegistry.libraries['infographic'] = [SHAPES_PATH + '/mxInfographic.js'];
	mxStencilRegistry.libraries['mockup/buttons'] = [SHAPES_PATH + '/mockup/mxMockupButtons.js'];
	mxStencilRegistry.libraries['mockup/containers'] = [SHAPES_PATH + '/mockup/mxMockupContainers.js'];
	mxStencilRegistry.libraries['mockup/forms'] = [SHAPES_PATH + '/mockup/mxMockupForms.js'];
	mxStencilRegistry.libraries['mockup/graphics'] = [SHAPES_PATH + '/mockup/mxMockupGraphics.js', STENCIL_PATH + '/mockup/misc.xml'];
	mxStencilRegistry.libraries['mockup/markup'] = [SHAPES_PATH + '/mockup/mxMockupMarkup.js'];
	mxStencilRegistry.libraries['mockup/misc'] = [SHAPES_PATH + '/mockup/mxMockupMisc.js', STENCIL_PATH + '/mockup/misc.xml'];
	mxStencilRegistry.libraries['mockup/navigation'] = [SHAPES_PATH + '/mockup/mxMockupNavigation.js', STENCIL_PATH + '/mockup/misc.xml'];
	mxStencilRegistry.libraries['mockup/text'] = [SHAPES_PATH + '/mockup/mxMockupText.js'];
	mxStencilRegistry.libraries['floorplan'] = [SHAPES_PATH + '/mxFloorplan.js', STENCIL_PATH + '/floorplan.xml'];
	mxStencilRegistry.libraries['bootstrap'] = [SHAPES_PATH + '/mxBootstrap.js', SHAPES_PATH + '/mxBasic.js', STENCIL_PATH + '/bootstrap.xml'];
	mxStencilRegistry.libraries['gmdl'] = [SHAPES_PATH + '/mxGmdl.js', STENCIL_PATH + '/gmdl.xml'];
	mxStencilRegistry.libraries['gcp2'] = [SHAPES_PATH + '/mxGCP2.js', STENCIL_PATH + '/gcp2.xml'];
	mxStencilRegistry.libraries['cloudflare'] = [SHAPES_PATH + '/mxCloudflare.js', STENCIL_PATH + '/cloudflare.xml'];
	mxStencilRegistry.libraries['ibm'] = [SHAPES_PATH + '/mxIBM.js', STENCIL_PATH + '/ibm.xml'];
	mxStencilRegistry.libraries['ibmcloud'] = [STENCIL_PATH + '/ibm_cloud.xml'];
	mxStencilRegistry.libraries['cabinets'] = [SHAPES_PATH + '/mxCabinets.js', STENCIL_PATH + '/cabinets.xml'];
	mxStencilRegistry.libraries['archimate'] = [SHAPES_PATH + '/mxArchiMate.js'];
	mxStencilRegistry.libraries['archimate4'] = [SHAPES_PATH + '/mxArchiMate3.js', SHAPES_PATH + '/mxArchiMate4.js'];
	mxStencilRegistry.libraries['archimate3'] = [SHAPES_PATH + '/mxArchiMate3.js'];
	mxStencilRegistry.libraries['sysml'] = [SHAPES_PATH + '/mxSysML.js'];
	mxStencilRegistry.libraries['eip'] = [SHAPES_PATH + '/mxEip.js', STENCIL_PATH + '/eip.xml'];
	mxStencilRegistry.libraries['networks'] = [SHAPES_PATH + '/mxNetworks.js', STENCIL_PATH + '/networks.xml'];
	mxStencilRegistry.libraries['networks2'] = [SHAPES_PATH + '/mxNetworks2.js', STENCIL_PATH + '/networks2.xml'];
	mxStencilRegistry.libraries['atlassian2'] = [SHAPES_PATH + '/mxAtlassian2.js', STENCIL_PATH + '/atlassian2.xml'];
	mxStencilRegistry.libraries['aws3d'] = [SHAPES_PATH + '/mxAWS3D.js', STENCIL_PATH + '/aws3d.xml'];
	mxStencilRegistry.libraries['aws4'] = [SHAPES_PATH + '/mxAWS4.js', STENCIL_PATH + '/aws4.xml'];
	mxStencilRegistry.libraries['aws4b'] = [SHAPES_PATH + '/mxAWS4.js', STENCIL_PATH + '/aws4.xml'];
	mxStencilRegistry.libraries['uml25'] = [SHAPES_PATH + '/mxUML25.js'];
	mxStencilRegistry.libraries['veeam'] = [STENCIL_PATH + '/veeam/2d.xml', STENCIL_PATH + '/veeam/3d.xml', STENCIL_PATH + '/veeam/veeam.xml'];
	mxStencilRegistry.libraries['veeam2'] = [STENCIL_PATH + '/veeam/2d.xml', STENCIL_PATH + '/veeam/3d.xml', STENCIL_PATH + '/veeam/veeam2.xml'];
	mxStencilRegistry.libraries['pid2inst'] = [SHAPES_PATH + '/pid2/mxPidInstruments.js'];
	mxStencilRegistry.libraries['pid2misc'] = [SHAPES_PATH + '/pid2/mxPidMisc.js', STENCIL_PATH + '/pid/misc.xml'];
	mxStencilRegistry.libraries['pid2valves'] = [SHAPES_PATH + '/pid2/mxPidValves.js'];
	mxStencilRegistry.libraries['pidFlowSensors'] = [STENCIL_PATH + '/pid/flow_sensors.xml'];
	mxStencilRegistry.libraries['salesforce'] = [STENCIL_PATH + '/salesforce.xml'];
	mxStencilRegistry.libraries['sap'] = [SHAPES_PATH + '/mxSAP.js', STENCIL_PATH + '/sap.xml'];
	mxStencilRegistry.libraries['emoji'] = [SHAPES_PATH + '/emoji/mxEmoji.js'];

	// Triggers dynamic loading for markers
	mxMarker.getPackageForType = function(type)
	{
		var name = null;
		
		if (type != null && type.length > 0)
		{
			if (type.substring(0, 2) == 'ER')
			{
				name = 'mxgraph.er';
			}
			else if (type.substring(0, 5) == 'sysML')
			{
				name = 'mxgraph.sysml';
			}
		}
		
		return name;
	};
	
	var mxMarkerCreateMarker = mxMarker.createMarker;
	
	mxMarker.createMarker = function(canvas, shape, type, pe, unitX, unitY, size, source, sw, filled)
	{
		if (type != null)
		{
			var f = mxMarker.markers[type];
			
			if (f == null)
			{
				var name = this.getPackageForType(type);
				
				if (name != null)
				{
					mxStencilRegistry.getStencil(name);
				}
			}
		}
		
		return mxMarkerCreateMarker.apply(this, arguments);
	};

	/**
	 * Adds style to mark stencils as lines.
	 */
	var mxStencilDrawShape = mxStencil.prototype.drawShape;
		
	mxStencil.prototype.drawShape = function(canvas, shape, x, y, w, h)
	{
		if (mxUtils.getValue(shape.style, 'lineShape', null) == '1')
		{
			canvas.setFillColor(mxUtils.getValue(shape.style,
				mxConstants.STYLE_STROKECOLOR, this.stroke));
		}

		return mxStencilDrawShape.apply(this, arguments);
	};

	/**
	 * Constructs a new print dialog.
	 */
	PrintDialog.prototype.create = function(editorUi, titleText, fn, btnTitle)
	{
		var graph = editorUi.editor.graph;
		var div = document.createElement('div');
		// The PDF of the Export dialog (see showExportFormatDialog in
		// PreviewDialog.js), which stores its settings as the last export
		var exportPdf = typeof editorUi.isExportPending === 'function' &&
			editorUi.isExportPending('pdf');
		// Flex column so the footer buttons stay pinned at the bottom and the
		// content area scrolls if the dialog is capped by viewport max-height.
		div.style.display = 'flex';
		div.style.flexDirection = 'column';
		div.style.minHeight = '0';

		var scrollWrapper = document.createElement('div');
		scrollWrapper.style.flex = '1 1 auto';
		scrollWrapper.style.minHeight = '0';
		scrollWrapper.style.overflowY = 'auto';
		div.appendChild(scrollWrapper);

		var title = document.createElement('h3');
		mxUtils.write(title, titleText || mxResources.get('print'));
		scrollWrapper.appendChild(title);

		var currentPage = 1;
		var pageCount = 1;

		// Pages
		var pagesSection = document.createElement('div');
		pagesSection.className = 'geDialogSection';
		pagesSection.style.whiteSpace = 'nowrap';

		var allPagesRadio = document.createElement('input');
		allPagesRadio.style.marginRight = '8px';
		allPagesRadio.setAttribute('type', 'radio');
		allPagesRadio.setAttribute('name', 'pages-printdialog');
		allPagesRadio.setAttribute('id', 'gePrintDlgAllPages');

		var allPagesRow = document.createElement('div');
		allPagesRow.className = 'geDialogCheckRow';
		allPagesRow.appendChild(allPagesRadio);
		var span = document.createElement('label');
		span.setAttribute('for', 'gePrintDlgAllPages');
		mxUtils.write(span, mxResources.get('allPages'));
		allPagesRow.appendChild(span);
		pagesSection.appendChild(allPagesRow);

		// Page range
		var pagesRadio = document.createElement('input');
		pagesRadio.style.marginRight = '8px';
		pagesRadio.setAttribute('type', 'radio');
		pagesRadio.setAttribute('name', 'pages-printdialog');
		pagesRadio.setAttribute('id', 'gePrintDlgPages');

		var pagesRow = document.createElement('div');
		pagesRow.className = 'geDialogCheckRow';
		pagesRow.appendChild(pagesRadio);

		var span = document.createElement('label');
		span.setAttribute('for', 'gePrintDlgPages');
		mxUtils.write(span, mxResources.get('pages') + ':');
		pagesRow.appendChild(span);

		var pagesFromInput = document.createElement('input');
		pagesFromInput.style.margin = '0 4px';
		pagesFromInput.setAttribute('value', '1');
		pagesFromInput.setAttribute('type', 'number');
		pagesFromInput.setAttribute('min', '1');
		pagesFromInput.style.width = '40px';
		pagesRow.appendChild(pagesFromInput);

		var span = document.createElement('span');
		mxUtils.write(span, mxResources.get('to'));
		pagesRow.appendChild(span);

		var pagesToInput = pagesFromInput.cloneNode(true);
		pagesRow.appendChild(pagesToInput);

		Dialog.checkRadioOnInput(pagesFromInput, pagesRadio);
		Dialog.checkRadioOnInput(pagesToInput, pagesRadio);
		
		function validatePageRange()
		{
			pagesToInput.value = Math.max(1, Math.min(pageCount,
				Math.max(parseInt(pagesToInput.value), parseInt(pagesFromInput.value))));
			pagesFromInput.value = Math.max(1, Math.min(pageCount,
				Math.min(parseInt(pagesToInput.value), parseInt(pagesFromInput.value))));
		};
		
		mxEvent.addListener(pagesFromInput, 'change', validatePageRange);
		mxEvent.addListener(pagesToInput, 'change', validatePageRange);
		
		if (editorUi.pages != null)
		{
			pageCount = editorUi.pages.length;

			if (editorUi.currentPage != null)
			{
				for (var i = 0; i < pageCount; i++)
				{
					if (editorUi.currentPage == editorUi.pages[i])
					{
						currentPage = i + 1;
						break;
					}
				}
			}
		}
		
		if (editorUi.lastPrintPagesFromInput != null &&
			editorUi.lastPrintPagesToInput != null)
		{
			pagesFromInput.value = Math.min(pageCount,
				Math.max(1, editorUi.lastPrintPagesFromInput));
			pagesToInput.value = Math.min(pageCount,
				Math.max(1, editorUi.lastPrintPagesToInput));
		}
		else
		{
			pagesFromInput.value = currentPage;
			pagesToInput.value = currentPage;
		}
		
		pagesFromInput.setAttribute('max', pageCount);
		pagesToInput.setAttribute('max', pageCount);

		var currPage = mxUtils.button(mxResources.get('currentPage'), function(evt)
		{
			pagesFromInput.value = currentPage;
			pagesToInput.value = currentPage;
			pagesRadio.checked = true;
		});

		currPage.className = 'geBtn';
		currPage.setAttribute('title', mxResources.get('currentPage'));
		currPage.style.marginLeft = '4px';
		currPage.style.maxWidth = '100px';

		pagesRow.appendChild(currPage);
		pagesSection.appendChild(pagesRow);
		
		if (pageCount > 1)
		{
			scrollWrapper.appendChild(pagesSection);
		}

		// Selection only
		var selectionSection = document.createElement('div');
		selectionSection.className = 'geDialogCheckRow';

		var selectionOnlyRadio = document.createElement('input');
		selectionOnlyRadio.setAttribute('name', 'pages-printdialog');
		selectionOnlyRadio.setAttribute('type', (pageCount == 1) ? 'checkbox' : 'radio');
		selectionOnlyRadio.setAttribute('id', 'gePrintDlgSelectionOnly');
		selectionOnlyRadio.style.marginRight = '8px';

		if (graph.isSelectionEmpty())
		{
			selectionOnlyRadio.setAttribute('disabled', 'disabled');
		}

		if (graph.isEnabled())
		{
			selectionSection.appendChild(selectionOnlyRadio);

			var span = document.createElement('label');
			span.setAttribute('for', 'gePrintDlgSelectionOnly');
			mxUtils.write(span, mxResources.get('selectionOnly'));
			selectionSection.appendChild(span);
		}

		if (graph.isEnabled())
		{
			if (pageCount > 1)
			{
				pagesSection.appendChild(selectionSection);
			}
			else
			{
				var selectionWrapper = document.createElement('div');
				selectionWrapper.className = 'geDialogSection';
				selectionWrapper.appendChild(selectionSection);
				scrollWrapper.appendChild(selectionWrapper);
			}
		}

		if (!editorUi.isPagesEnabled() || editorUi.lastPrintPagesRadioChecked)
		{
			pagesRadio.checked = true;
		}
		else if (!graph.isSelectionEmpty() && editorUi.lastPrintSelectionOnlyChecked)
		{
			selectionOnlyRadio.checked = true;
		}
		else
		{
			allPagesRadio.checked = true;
		}

		// Less common options live in a collapsed Advanced section. The size
		// section is the helper's content card, the options section is a
		// second card appended to the collapsible wrapper.
		var advanced = editorUi.addAdvancedSection(scrollWrapper);

		// --- Size section ---
		var sizeSection = advanced.content;

		// Page view
		var pageViewSection = document.createElement('div');
		pageViewSection.className = 'geDialogCheckRow';

		var pageViewRadio = document.createElement('input');
		pageViewRadio.style.marginRight = '8px';
		pageViewRadio.setAttribute('type', 'radio');
		pageViewRadio.setAttribute('name', 'printSize');
		pageViewRadio.setAttribute('id', 'gePrintDlgPageView');
		pageViewSection.appendChild(pageViewRadio);

		var span = document.createElement('label');
		span.setAttribute('for', 'gePrintDlgPageView');
		mxUtils.write(span, mxResources.get('pageView'));
		pageViewSection.appendChild(span);
		mxEvent.addListener(pageViewSection, 'click', function()
		{
			pageViewRadio.checked = true;
		});

		sizeSection.appendChild(pageViewSection);

		// Crop
		var cropSection = document.createElement('div');
		cropSection.className = 'geDialogCheckRow';

		var cropRadio = document.createElement('input');
		cropRadio.style.marginRight = '8px';
		cropRadio.setAttribute('type', 'radio');
		cropRadio.setAttribute('name', 'printSize');
		cropRadio.setAttribute('id', 'gePrintDlgCrop');
		cropSection.appendChild(cropRadio);

		var span = document.createElement('label');
		span.setAttribute('for', 'gePrintDlgCrop');
		mxUtils.write(span, mxResources.get('crop'));
		cropSection.appendChild(span);
		mxEvent.addListener(cropSection, 'click', function()
		{
			cropRadio.checked = true;
		});

		sizeSection.appendChild(cropSection);

		// Fit to ...
		var fitSection = document.createElement('div');
		fitSection.className = 'geDialogCheckRow';
		fitSection.style.alignItems = 'flex-start';

		var fitRadio = document.createElement('input');
		fitRadio.style.marginTop = '4px';
		fitRadio.setAttribute('type', 'radio');
		fitRadio.setAttribute('name', 'printSize');
		fitSection.appendChild(fitRadio);
		
		var table = document.createElement('table');
		table.style.display = 'inline-block';
		table.style.borderSpacing = '0';
		var tbody = document.createElement('tbody');
		
		var row1 = document.createElement('tr');
		var row2 = row1.cloneNode(true);
		
		var td1 = document.createElement('td');
		var td2 = td1.cloneNode(true);
		var td3 = td1.cloneNode(true);
		
		var td4 = td1.cloneNode(true);
		var td5 = td1.cloneNode(true);
		var td6 = td1.cloneNode(true);
		
		td1.style.textAlign = 'right';
		td4.style.textAlign = 'right';

		mxUtils.write(td1, mxResources.get('fitTo'));
		mxEvent.addListener(fitSection, 'click', function(e)
		{
			if (mxEvent.getSource(e) != fitRadio)
			{
				fitRadio.checked = !fitRadio.checked;
			}
		});
		
		var sheetsAcrossInput = document.createElement('input');
		sheetsAcrossInput.style.margin = '0 2px';
		sheetsAcrossInput.style.boxSizing = 'border-box';
		sheetsAcrossInput.setAttribute('value', editorUi.lastPrintSheetsAcross || '1');
		sheetsAcrossInput.setAttribute('min', '1');
		sheetsAcrossInput.setAttribute('type', 'number');
		sheetsAcrossInput.style.width = '40px';
		td2.appendChild(sheetsAcrossInput);
		
		var span = document.createElement('span');
		mxUtils.write(span, mxResources.get('fitToSheetsAcross'));
		td3.appendChild(span);

		mxUtils.write(td4, mxResources.get('fitToBy'));
		
		var sheetsDownInput = sheetsAcrossInput.cloneNode(true);
		sheetsDownInput.setAttribute('value', editorUi.lastPrintSheetsDown || '1');
		td5.appendChild(sheetsDownInput);
		
		mxEvent.addListener(sheetsAcrossInput, 'click', function(e)
		{
			fitRadio.checked = true;
			mxEvent.consume(e);
		});

		mxEvent.addListener(sheetsDownInput, 'click', function(e)
		{
			fitRadio.checked = true;
			mxEvent.consume(e);
		});

		if (editorUi.lastPrintCropRadioChecked)
		{
			cropRadio.checked = true;
		}
		else if (editorUi.lastPrintFitRadioChecked)
		{
			fitRadio.checked = true;
		}
		else
		{
			pageViewRadio.checked = true;
		}

		var span = document.createElement('span');
		mxUtils.write(span, mxResources.get('fitToSheetsDown'));
		td6.appendChild(span);
		
		row1.appendChild(td1);
		row1.appendChild(td2);
		row1.appendChild(td3);
		
		row2.appendChild(td4);
		row2.appendChild(td5);
		row2.appendChild(td6);
		
		tbody.appendChild(row1);
		tbody.appendChild(row2);
		table.appendChild(tbody);
		fitSection.appendChild(table);
		
		sizeSection.appendChild(fitSection);

		// Border and zoom
		var optionsSection = document.createElement('div');
		optionsSection.className = 'geDialogSection';

		var borderZoomRow = document.createElement('div');
		borderZoomRow.className = 'geDialogFormRow';

		var borderLabel = document.createElement('label');
		borderLabel.className = 'geDialogFormLabel';
		borderLabel.setAttribute('for', 'gePrintDlgBorder');
		mxUtils.write(borderLabel, mxResources.get('borderWidth'));
		borderZoomRow.appendChild(borderLabel);

		var borderInput = document.createElement('input');
		borderInput.setAttribute('type', 'number');
		borderInput.setAttribute('min', '0');
		borderInput.setAttribute('id', 'gePrintDlgBorder');
		borderInput.style.width = '40px';
		// PDF export (fn != null) defaults to no border, printing keeps the page
		// margin. The shared lastPrintBorder only stores a value that differs
		// from the default so an untouched print does not pin 27 for exports.
		var defaultBorder = (fn != null) ? 0 : mxPrintPreview.prototype.pageMargin;
		borderInput.value = (editorUi.lastPrintBorder != null) ?
			editorUi.lastPrintBorder : defaultBorder;
		borderZoomRow.appendChild(borderInput);

		var zoomLabel = document.createElement('label');
		zoomLabel.setAttribute('for', 'gePrintDlgZoom');
		zoomLabel.style.marginLeft = '12px';
		zoomLabel.style.marginRight = '4px';
		mxUtils.write(zoomLabel, mxResources.get('zoom'));
		borderZoomRow.appendChild(zoomLabel);

		var zoomInput = document.createElement('input');
		zoomInput.setAttribute('id', 'gePrintDlgZoom');
		zoomInput.style.width = '60px';
		zoomInput.value = (editorUi.lastPrintZoom != null) ?
			editorUi.lastPrintZoom : '100%';
		borderZoomRow.appendChild(zoomInput);

		optionsSection.appendChild(borderZoomRow);

		// Grid
		var gridRow = document.createElement('div');
		gridRow.className = 'geDialogCheckRow';

		var gridInput = document.createElement('input');
		gridInput.setAttribute('type', 'checkbox');
		gridInput.setAttribute('id', 'gePrintDlgGrid');
		gridInput.style.marginRight = '8px';
		gridInput.checked = (editorUi.lastPrintGrid != null) ?
			editorUi.lastPrintGrid : false;
		gridRow.appendChild(gridInput);

		var span = document.createElement('label');
		span.setAttribute('for', 'gePrintDlgGrid');
		mxUtils.write(span, mxResources.get('grid'));
		gridRow.appendChild(span);

		optionsSection.appendChild(gridRow);

		// Shadows enabled
		var shadowsRow = document.createElement('div');
		shadowsRow.className = 'geDialogCheckRow';

		var shadowsInput = document.createElement('input');
		shadowsInput.setAttribute('type', 'checkbox');
		shadowsInput.setAttribute('id', 'gePrintDlgShadows');
		shadowsInput.style.marginRight = '8px';
		shadowsInput.checked = (editorUi.lastPrintShadow != null) ?
			editorUi.lastPrintShadow : false;
		shadowsRow.appendChild(shadowsInput);

		var span = document.createElement('label');
		span.setAttribute('for', 'gePrintDlgShadows');
		mxUtils.write(span, mxResources.get('shadows'));
		shadowsRow.appendChild(span);

		if (!editorUi.isOffline() || mxClient.IS_CHROMEAPP)
		{
			shadowsRow.appendChild(editorUi.createHelpIcon(
				'https://www.drawio.com/docs/manual/export/print-diagram/#shadows-in-print-and-pdf-export'));
		}

		// Hides shadows option if not supported
		if (!Editor.enableShadowOption)
		{
			shadowsRow.style.display = 'none';
		}

		optionsSection.appendChild(shadowsRow);

		// Skip empty pages: leaves out the sheets with nothing on them, also
		// all sheets of a page without shapes [jgraph/drawio#5881]. Only for
		// printing (fn == null), the PDF of the export service has no such
		// option, and off by default.
		var skipEmptyInput = document.createElement('input');
		skipEmptyInput.setAttribute('type', 'checkbox');
		skipEmptyInput.setAttribute('id', 'gePrintDlgSkipEmpty');
		skipEmptyInput.style.marginRight = '8px';
		skipEmptyInput.checked = fn == null && editorUi.lastPrintSkipEmptyPages == true;

		if (fn == null)
		{
			var skipEmptyRow = document.createElement('div');
			skipEmptyRow.className = 'geDialogCheckRow';
			skipEmptyRow.appendChild(skipEmptyInput);

			var span = document.createElement('label');
			span.setAttribute('for', 'gePrintDlgSkipEmpty');
			mxUtils.write(span, mxResources.get('skipEmptyPages', null, 'Skip empty pages'));
			skipEmptyRow.appendChild(span);

			optionsSection.appendChild(skipEmptyRow);
		}

		// Transparent background
		var transparentInput = document.createElement('input');
		transparentInput.setAttribute('type', 'checkbox');
		transparentInput.setAttribute('id', 'gePrintDlgTransparent');
		transparentInput.style.marginRight = '8px';
		transparentInput.checked = (editorUi.lastPrintTransparent != null) ?
			editorUi.lastPrintTransparent : false;

		// Export
		if (fn != null)
		{
			var transparentRow = document.createElement('div');
			transparentRow.className = 'geDialogCheckRow';
			transparentRow.appendChild(transparentInput);

			var span = document.createElement('label');
			span.setAttribute('for', 'gePrintDlgTransparent');
			mxUtils.write(span, mxResources.get('transparentBackground'));
			transparentRow.appendChild(span);

			optionsSection.appendChild(transparentRow);
		}

		// Include diagram
		var includeInput = document.createElement('input');
		includeInput.setAttribute('type', 'checkbox');
		includeInput.setAttribute('id', 'gePrintDlgInclude');
		includeInput.style.marginRight = '8px';
		includeInput.checked = (editorUi.lastPrintInclude != null) ?
			editorUi.lastPrintInclude : Editor.defaultIncludeDiagram;

		if (fn != null && !mxClient.IS_CHROMEAPP &&
			editorUi.getServiceName() == 'draw.io')
		{
			var includeRow = document.createElement('div');
			includeRow.className = 'geDialogCheckRow';
			includeRow.appendChild(includeInput);

			var span = document.createElement('label');
			span.setAttribute('for', 'gePrintDlgInclude');
			mxUtils.write(span, mxResources.get('includeCopyOfMyDiagram'));
			includeRow.appendChild(span);

			optionsSection.appendChild(includeRow);
		}

		// Notes as sticky note annotations, added by the local export
		// pipeline which only exists in the desktop app (tooltips and
		// links are always exported)
		var iconsInput = document.createElement('input');
		iconsInput.setAttribute('type', 'checkbox');
		iconsInput.setAttribute('id', 'gePrintDlgIcons');
		iconsInput.style.marginRight = '8px';
		iconsInput.checked = (editorUi.lastPrintIcons != null) ?
			editorUi.lastPrintIcons : false;

		if (fn != null && EditorUi.isElectronApp)
		{
			var iconsRow = document.createElement('div');
			iconsRow.className = 'geDialogCheckRow';
			iconsRow.appendChild(iconsInput);

			var span = document.createElement('label');
			span.setAttribute('for', 'gePrintDlgIcons');
			mxUtils.write(span, mxResources.get('notes'));
			iconsRow.appendChild(span);

			optionsSection.appendChild(iconsRow);
		}


		advanced.wrapper.appendChild(optionsSection);

		// Buttons
		var buttons = document.createElement('div');
		buttons.style.flex = '0 0 auto';
		buttons.style.marginTop = '16px';
		buttons.style.textAlign = 'right';
		buttons.style.whiteSpace = 'nowrap';
		
		// Preview or print
		function preview(print)
		{
			editorUi.lastPrintPagesRadioChecked = pagesRadio.checked;
			editorUi.lastPrintSelectionOnlyChecked = selectionOnlyRadio.checked;
			editorUi.lastPrintCropRadioChecked = cropRadio.checked;
			editorUi.lastPrintFitRadioChecked = fitRadio.checked;

			if (pagesRadio.checked && pagesFromInput.value < pagesToInput.value)
			{
				editorUi.lastPrintPagesFromInput = pagesFromInput.value;
				editorUi.lastPrintPagesToInput = pagesToInput.value;
			}
			else
			{
				editorUi.lastPrintPagesFromInput = null;
				editorUi.lastPrintPagesToInput = null;
			}

			zoomInput.value = Math.max(1, Math.min(1600, parseInt(zoomInput.value))) + '%';
			editorUi.lastPrintZoom = zoomInput.value;
			editorUi.lastPrintBorder = (parseInt(borderInput.value) !=
				defaultBorder) ? borderInput.value : null;
			editorUi.lastPrintGrid = gridInput.checked;
			editorUi.lastPrintShadow = shadowsInput.checked;
			editorUi.lastPrintTransparent = transparentInput.checked;
			editorUi.lastPrintInclude = includeInput.checked;
			editorUi.lastPrintIcons = iconsInput.checked;

			// Only where the dialog has the option, so that the PDF of the
			// export service keeps the choice of Print
			if (fn == null)
			{
				editorUi.lastPrintSkipEmptyPages = skipEmptyInput.checked;
			}

			editorUi.lastPrintSheetsAcross = sheetsAcrossInput.value;
			editorUi.lastPrintSheetsDown = sheetsDownInput.value;

			// The PDF of the Export dialog stores its format and settings as the
			// last export once they are written here, as printing without an
			// export service (fn == null) calls this after the click (doPreview)
			if (print && exportPdf && typeof editorUi.storeLastExport === 'function')
			{
				editorUi.storeLastExport('pdf');
			}

			var args = {};
			args.border = parseInt(borderInput.value);
			args.scale = parseInt(zoomInput.value) / 100;
			args.grid = gridInput.checked;
			args.shadows = shadowsInput.checked;
			args.transparent = transparentInput.checked;
			args.includeCopy = includeInput.checked;
			args.icons = iconsInput.checked && EditorUi.isElectronApp;
			args.sheetsAcross = parseInt(sheetsAcrossInput.value);
			args.sheetsDown = parseInt(sheetsDownInput.value);
			args.pagesFrom = parseInt(pagesFromInput.value);
			args.pagesTo = parseInt(pagesToInput.value);
			args.allPages = allPagesRadio.checked;
			args.selection = selectionOnlyRadio.checked;
			args.pageView = pageViewRadio.checked;
			args.crop = cropRadio.checked;
			args.fit = fitRadio.checked;
			args.skipEmptyPages = fn == null && skipEmptyInput.checked;

			return (fn != null) ? fn(!print, args) : editorUi.print(!print, args);
		};

		if ((!editorUi.isOffline() || mxClient.IS_CHROMEAPP) && fn == null)
		{
			buttons.appendChild(editorUi.createHelpIcon(
				'https://www.drawio.com/doc/faq/print-diagram'));
		}
		
		var cancelBtn = mxUtils.button(mxResources.get('cancel'), function()
		{
			editorUi.hideDialog();
		});
		
		cancelBtn.className = 'geBtn';
		
		if (editorUi.editor.cancelFirst)
		{
			buttons.appendChild(cancelBtn);
		}

		// Async preview or print with spinner
		function doPreview(print)
		{
			try
			{
				editorUi.hideDialog();

				// Only the print/preview path (fn == null) renders synchronously
				// here and needs the spinner. The export path (fn != null) issues
				// its own request with its own spinner (e.g. saveRequest), which
				// no-ops and silently drops the request if a spinner is already
				// active, so it must not run under updatingPreview
				if (fn != null)
				{
					preview(print);
				}
				else if (editorUi.spinner.spin(document.body, mxResources.get('updatingPreview')))
				{
					window.setTimeout(function()
					{
						try
						{
							preview(print);
							editorUi.spinner.stop();
						}
						catch (e)
						{
							editorUi.handleError(e);
						}
					}, 0);
				}
			}
			catch (e)
			{
				editorUi.handleError(e);
			}
		};
		
		if (PrintDialog.previewEnabled && fn == null)
		{
			var previewBtn = mxUtils.button(mxResources.get('preview'), function()
			{
				doPreview(false);
			});

			previewBtn.className = 'geBtn';
			buttons.appendChild(previewBtn);
		}

		btnTitle = (btnTitle != null) ? btnTitle : (fn != null) ? 'export' :
			(!PrintDialog.previewEnabled) ? 'ok' : 'print';
		var printBtn = mxUtils.button(mxResources.get(btnTitle), function()
		{
			doPreview(true);
		});

		printBtn.className = 'geBtn gePrimaryBtn';
		buttons.appendChild(printBtn);
		
		if (!editorUi.editor.cancelFirst)
		{
			buttons.appendChild(cancelBtn);
		}

		div.appendChild(buttons);

		// Handles dark mode for standalone print dialog in lightbox
		if (editorUi.editor.isChromelessView())
		{
			function updateDarkMode()
			{
				if (Editor.isDarkMode())
				{
					div.classList.add('geDarkMode');
					div.style.colorScheme = 'dark';
				}
				else
				{
					div.classList.remove('geDarkMode');
					div.style.colorScheme = 'light';
				}
			};

			editorUi.addListener('darkModeChanged', updateDarkMode);
			updateDarkMode();

			// Removes listeners after dialog was closed
			var removeListener = function(sender, evt)
			{
				var dialog = evt.getProperty('dialog');

				if (div.parentNode == dialog.container)
				{
					editorUi.removeListener(updateDarkMode);

					// Removed after the event, as a listener that removes itself
					// while the event is fired skips the next listener (the one
					// of the preview of the sheets, see createPrintLayout)
					window.setTimeout(function()
					{
						editorUi.editor.removeListener(removeListener);
					}, 0);
				}
			};

			editorUi.editor.addListener('hideDialog', removeListener);
		}

		// Print with a preview of the sheets and the paper on the Preview
		// template in Classic, Simple, Sketch, Minimal and Atlas (Fusion has
		// its own layout, see createSimplePrintLayout), also for the PDF of the
		// Export dialog (see createExportLayout), else the PDF export keeps
		// this dialog; in the chromeless view only in the new lightbox
		// (isChromelessPreviewEnabled)
		if (((fn == null && Editor.isPrintPreviewEnabled()) || exportPdf) && (!editorUi.editor.isChromelessView() ||
			(typeof editorUi.isChromelessPreviewEnabled === 'function' && editorUi.isChromelessPreviewEnabled())) &&
			typeof PreviewDialog !== 'undefined' && typeof editorUi.createPrintLayout === 'function' &&
			PreviewDialog.getSkin() == PreviewDialog.skins.classic &&
			editorUi.createPrintLayout(div, fn != null) != null)
		{
			this.width = PreviewDialog.printWidth;
		}

		this.container = div;
	};
	
    // Execute fit page on page setup changes
    var changePageSetupExecute = ChangePageSetup.prototype.execute;
    
    ChangePageSetup.prototype.execute = function()
    {
        if (this.page == null)
        {
            this.page = this.ui.currentPage;
        }

        // Workaround for redo existing change with different current page
        if (this.page != this.ui.currentPage)
        {
            if (this.page.viewState != null)
            {
                if (!this.ignoreColor)
                {
                    this.page.viewState.background = this.color;
                }
                
                if (!this.ignoreImage)
                {
					var img = this.image;

					if (img != null && img.src != null && Graph.isPageLink(img.src))
					{
						img = {originalSrc: img.src};
					}

                    this.page.viewState.backgroundImage = img;
                }

                if (this.format != null)
                {
                    this.page.viewState.pageFormat = this.format;
                }
                
                if (this.mathEnabled != null)
                {
                    this.page.viewState.mathEnabled = this.mathEnabled;
                }
                
                if (this.adaptiveColors != null)
				{
					this.page.viewState.adaptiveColors = this.adaptiveColors;
				}
				
                if (this.shadowVisible != null)
            	{
            		this.page.viewState.shadowVisible = this.shadowVisible;
            	}

				// Swaps the measure scale for undo like on the current page
				if (this.measureScale != null)
				{
					var tmp = Graph.parseMeasureScale(this.page.viewState.measureScale);
					this.page.viewState.measureScale = this.measureScale;
					this.measureScale = tmp;
				}

				// Swaps the gradient of the background for undo like on the current page
				if (this.gradient != null)
				{
					var gradient = Graph.parseBackgroundGradient(
						this.gradient.color, this.gradient.direction);
					var tmp = {color: this.page.viewState.backgroundGradient,
						direction: this.page.viewState.backgroundGradientDirection};
					this.page.viewState.backgroundGradient = gradient.color;
					this.page.viewState.backgroundGradientDirection = gradient.direction;
					this.gradient = tmp;
				}
            }   
        }
        else
        {
            changePageSetupExecute.apply(this, arguments);
            
            if (this.mathEnabled != null && this.mathEnabled != this.ui.isMathEnabled())
            {
                this.ui.setMathEnabled(this.mathEnabled);
                this.mathEnabled = !this.mathEnabled;
            }
			
            if (this.adaptiveColors != null && this.adaptiveColors != this.ui.editor.graph.adaptiveColors)
			{
				var temp = this.ui.editor.graph.adaptiveColors
				this.ui.setAdaptiveColors(this.adaptiveColors);
				this.adaptiveColors = (temp != null) ? temp : 'default';
			}
			
            if (this.shadowVisible != null && this.shadowVisible != this.ui.editor.graph.shadowVisible)
            {
            	this.ui.editor.graph.setShadowVisible(this.shadowVisible);
                this.shadowVisible = !this.shadowVisible;
            }
        }
    };

	/**
	 * Step-based animation engine. Plays a sequence of show/hide/flow/wait/
	 * setOpacity steps on a graph by manipulating DOM opacity, leaving the
	 * model and each cell's original opacity/label styles untouched.
	 *
	 * Step grammar (one per line, blank lines and lines starting with # ignored):
	 *
	 *     show CELL [fade|pop|wipe] [DURATION]   reveal cell (default effect: wipe)
	 *     hide CELL [DURATION]                   fade cell out
	 *     flow CELL [start|stop]                 toggle flow animation on an edge
	 *     wait MS                                pause for MS milliseconds
	 *     setOpacity CELL VALUE [DURATION]       transition cell opacity to VALUE (0–1)
	 *
	 * DURATION is optional milliseconds; when omitted, fades and setOpacity
	 * default to Editor.animationFadeDelay (400 ms) and wipe/pop default to
	 * the executeAnimations 30×30 = 900 ms preset.
	 *
	 * CELL is the cell id (or "*" / "all" for every shape). wipe extends
	 * vertices left-to-right and edges along their path. fade cross-fades
	 * opacity. pop scales in with a damped spring overshoot. setOpacity is
	 * essentially fadeIn/fadeOut with a configurable target — animates from
	 * each cell's current opacity to VALUE.
	 */
	Editor.parseAnimationScript = function(script)
	{
		var steps = [];

		if (script == null)
		{
			return steps;
		}

		// Parses a non-negative numeric token. Returns the value, or undefined
		// if the token is missing or not a valid number.
		var parseNumber = function(tok)
		{
			if (tok == null)
			{
				return undefined;
			}

			var n = parseFloat(tok);

			return (!isNaN(n) && n >= 0) ? n : undefined;
		};

		var SHOW_EFFECTS = {fade: true, pop: true, wipe: true};

		var lines = script.split('\n');

		for (var i = 0; i < lines.length; i++)
		{
			var line = mxUtils.trim(lines[i]);

			if (line == '' || line.charAt(0) == '#')
			{
				continue;
			}

			var tokens = line.split(/\s+/);
			var step = {action: tokens[0], cell: tokens[1], arg: tokens[2]};

			if (step.action == 'wait')
			{
				step.delay = parseFloat(step.cell);

				if (isNaN(step.delay) || step.delay < 0)
				{
					step.delay = 1000;
				}
			}
			else if (step.action == 'setOpacity')
			{
				// setOpacity CELL VALUE [DURATION]
				step.opacity = parseFloat(tokens[2]);

				if (isNaN(step.opacity))
				{
					step.opacity = 1;
				}

				step.opacity = Math.max(0, Math.min(1, step.opacity));
				step.duration = parseNumber(tokens[3]);
				step.arg = undefined;
			}
			else if (step.action == 'show')
			{
				// show CELL [fade|pop|wipe] [DURATION]
				// The third token can be an effect name OR a duration. If it
				// parses as a number and isn't a known effect, treat it as a
				// duration with the default (wipe) effect.
				if (step.arg != null && !SHOW_EFFECTS[step.arg])
				{
					var asDur = parseNumber(step.arg);

					if (asDur != null)
					{
						step.duration = asDur;
						step.arg = undefined;
					}
				}

				if (step.duration == null)
				{
					step.duration = parseNumber(tokens[3]);
				}
			}
			else if (step.action == 'hide')
			{
				// hide CELL [DURATION]
				step.duration = parseNumber(tokens[2]);
				step.arg = undefined;
			}

			steps.push(step);
		}

		return steps;
	};

	/**
	 * Default fade duration in ms used when fading hidden cells back in or out.
	 */
	Editor.animationFadeDelay = 400;

	/**
	 * True when two steps differ only by their cell reference and can run as
	 * a single parallel batch (e.g. three "Fade in" picks on a multi-cell
	 * selection). wait/flow steps don't batch — flow is instant anyway and
	 * waits have no cell to fan out. Shared by the engine (batching) and the
	 * dialog (UI grouping) so both stay in sync.
	 */
	Editor.canBatchAnimationSteps = function(a, b)
	{
		if (a.action != b.action) return false;
		if (a.action == 'wait') return false;
		if ((a.arg || '') != (b.arg || '')) return false;
		if ((a.opacity != null ? a.opacity : '') != (b.opacity != null ? b.opacity : '')) return false;
		if ((a.duration != null ? a.duration : '') != (b.duration != null ? b.duration : '')) return false;
		return true;
	};

	/**
	 * Converts a parsed legacy step (from parseAnimationScript) to a single
	 * JSON action object using the keys already supported by
	 * Graph.executeCustomActions. Returns null for unknown actions.
	 *
	 * The mapping preserves semantics:
	 *   show CELL fade  → fadeIn      (forces 0 → 1)
	 *   show CELL pop   → popIn
	 *   show CELL       → wipeIn      (default wipe effect)
	 *   hide CELL       → fadeOut     (forces 1 → 0)
	 *   setOpacity X V  → fadeTo with value: V  (smooth from current → V)
	 *   wait MS         → wait: MS
	 *   flow CELL start → flow with start: true
	 */
	Editor.convertLegacyAnimationStep = function(step)
	{
		if (step.action == 'wait')
		{
			return {wait: step.delay};
		}

		var cellRef = (step.cell == 'all') ? '*' : step.cell;

		if (cellRef == null)
		{
			return null;
		}

		var sel = {cells: [cellRef]};

		// The legacy engine defaulted fade/setOpacity to 400 ms (Editor.
		// animationFadeDelay); the new action handlers fall back to
		// fadeNodes' built-in 1000 ms. Set the duration explicitly during
		// conversion so old animations play at the same speed they used to.
		if (step.duration != null)
		{
			sel.delay = step.duration;
		}
		else if (step.action == 'show' && step.arg == 'fade')
		{
			sel.delay = Editor.animationFadeDelay;
		}
		else if (step.action == 'hide' || step.action == 'setOpacity')
		{
			sel.delay = Editor.animationFadeDelay;
		}

		if (step.action == 'show')
		{
			if (step.arg == 'fade') return {fadeIn:  sel};
			if (step.arg == 'pop')  return {popIn:   sel};
			return {wipeIn: sel};
		}

		if (step.action == 'hide')
		{
			return {fadeOut: sel};
		}

		if (step.action == 'setOpacity')
		{
			sel.value = step.opacity;
			return {fadeTo: sel};
		}

		if (step.action == 'flow')
		{
			var out = {cells: [cellRef]};

			if (step.arg == 'start') out.start = true;
			else if (step.arg == 'stop') out.start = false;

			return {flow: out};
		}

		return null;
	};

	/**
	 * Converts an old text-format animation script to the new JSON action
	 * structure {animation: {steps: [...]}}. Prepends an explicit
	 * {opacity: {cells: ["*"], value: 0}} step to recreate the implicit
	 * hide-initial behavior the old engine had on by default — users who
	 * don't want it can delete that first step in the editor.
	 *
	 * Consecutive non-`wait` steps are merged into a single step so they
	 * run in parallel. This matches the original plugin's semantics: its
	 * dispatcher fired show / hide / flow synchronously (no per-step
	 * await), so consecutive shows visually overlapped and only `wait`
	 * blocked the chain. The new JSON dispatcher awaits each step's
	 * completion, so without merging, a legacy script
	 * `show A fade; show B fade; wait 500` would play in ~1300 ms instead
	 * of the legacy ~500 ms.
	 */
	Editor.convertLegacyAnimation = function(text)
	{
		var legacy = Editor.parseAnimationScript(text);
		var steps = [{opacity: {cells: ['*'], value: 0}}];
		var current = null;

		// Flush the in-progress merge bucket onto the steps array.
		var flush = function()
		{
			if (current != null)
			{
				steps.push(current);
				current = null;
			}
		};

		// Returns true if two converted action params can share a step —
		// same `delay`, `value`, `start` (anything that affects how the
		// action plays). When they differ, the steps stay separate to
		// preserve the original per-step behavior.
		var paramsMatch = function(a, b)
		{
			return a.delay === b.delay &&
				a.value === b.value &&
				a.start === b.start;
		};

		// Adds one converted step to the merge bucket. If the new step
		// shares an action key with the bucket AND their params match
		// (e.g. both are `fadeIn` with delay 400), the cells are
		// appended to the existing key's cells array. Different action
		// keys (e.g. `fadeIn` + `wipeIn`) coexist in the same merged
		// step — both run in parallel via the multi-key dispatch in
		// executeCustomActions. Conflicting params (e.g. two `fadeIn`s
		// with different delays) flush the bucket so each preserves
		// its own timing.
		var merge = function(converted)
		{
			if (current == null) current = {};

			for (var key in converted)
			{
				var incoming = converted[key];

				if (current[key] != null && incoming != null &&
					Array.isArray(current[key].cells) &&
					Array.isArray(incoming.cells) &&
					paramsMatch(current[key], incoming))
				{
					// Same key + matching params — extend cells.
					for (var i = 0; i < incoming.cells.length; i++)
					{
						current[key].cells.push(incoming.cells[i]);
					}
				}
				else if (current[key] != null)
				{
					// Same key but params differ — flush and start a
					// new bucket so the previous timing is preserved.
					flush();
					current = {};
					current[key] = incoming;
				}
				else
				{
					current[key] = incoming;
				}
			}
		};

		for (var i = 0; i < legacy.length; i++)
		{
			var converted = Editor.convertLegacyAnimationStep(legacy[i]);

			if (converted == null) continue;

			// `wait` blocks the chain — it always lives in its own step.
			if (converted.wait != null)
			{
				flush();
				steps.push(converted);
			}
			else
			{
				merge(converted);
			}
		}

		flush();

		return {animation: {steps: steps}};
	};

	/**
	 * Returns the normalized {steps: [...], loop} structure for an animation
	 * value stored on a cell, page root, or custom-link action. Accepts:
	 *   - a {steps: [...]} object (already normalized)
	 *   - a {animation: {steps: [...]}} action object (unwrapped)
	 *   - a JSON string of either of the above
	 *   - a legacy text script (auto-converted via convertLegacyAnimation)
	 *   - null / empty value (returns {steps: []})
	 *
	 * `loop` is always normalized to a boolean — defaults to true when the
	 * field is missing (matches the legacy plugin's chromeless behavior).
	 */
	Editor.parseAnimationData = function(value)
	{
		var normalize = function(data)
		{
			if (data == null) data = {};
			if (!Array.isArray(data.steps)) data.steps = [];
			// Coerce to boolean — handles JSON 0/1, "true"/"false" strings,
			// missing field (defaults to true). `enabled` gates chromeless
			// autoplay; `loop` toggles repeat playback.
			data.loop = (data.loop == null) ? true : !!data.loop;
			data.enabled = (data.enabled == null) ? true : !!data.enabled;
			return data;
		};

		if (value == null || value === '')
		{
			return normalize({steps: []});
		}

		if (typeof value == 'string')
		{
			var trimmed = mxUtils.trim(value);

			// A leading { or [ means the text is meant as JSON. If it then
			// fails to parse it is malformed JSON, NOT a legacy script — so
			// let the SyntaxError propagate instead of silently routing it
			// to convertLegacyAnimation, which would discard the user's
			// steps and leave only its hide-all prepend. Callers reading
			// from storage guard against the throw; the dialog textarea
			// handler catches it and keeps the last valid data in place.
			if (trimmed.charAt(0) == '{' || trimmed.charAt(0) == '[')
			{
				return Editor.parseAnimationData(JSON.parse(trimmed));
			}

			// Legacy text format (never starts with { or [).
			return normalize(Editor.convertLegacyAnimation(value).animation);
		}

		if (value.animation != null && value.animation.steps != null)
		{
			return normalize(value.animation);
		}

		if (Array.isArray(value.steps))
		{
			return normalize(value);
		}

		return normalize({steps: []});
	};

	/**
	 * Animation runner. Plays a step-based animation by delegating each step
	 * to the existing Graph.executeCustomActions infrastructure — which
	 * already supports parallel cell batches, sequential waits, and
	 * cells/tags/excludeCells selectors.
	 *
	 * The player adds three things on top of executeCustomActions:
	 *   1. Snapshot/restore of DOM opacity so stop() and loops are clean
	 *   2. Loop support (re-run from step 0 when done)
	 *   3. Accepts legacy text scripts (auto-converted on load)
	 */
	Editor.AnimationPlayer = function(graph, data)
	{
		this.graph = graph;
		this.data = Editor.parseAnimationData(data);
		this.running = false;
		this.cancelled = false;
		this.snapshot = null;
	};

	/**
	 * Wildcard cell reference that matches every vertex and edge in the
	 * model. Stored as the string "*" in JSON `cells` arrays — the existing
	 * Graph.getCellsById already handles this wildcard. Kept exported for
	 * legacy callers that referenced it directly.
	 */
	Editor.ANIMATION_ALL = '*';

	/**
	 * Returns every vertex and edge in the model. Used by the dialog when
	 * resolving "select all referenced cells" against the wildcard.
	 */
	Editor.collectAnimatableCells = function(model)
	{
		var cells = [];

		for (var id in model.cells)
		{
			var cell = model.cells[id];

			if (model.isVertex(cell) || model.isEdge(cell))
			{
				cells.push(cell);
			}
		}

		return cells;
	};

	/**
	 * Walks every step in this.data.steps and returns the union of cells they
	 * touch (resolving wildcard / tag / excludeCells via getCellsForAction).
	 * Used to snapshot DOM opacity before play so the diagram can be restored
	 * cleanly on stop or between loop iterations. With terminalEdges, the
	 * edges connected to the targets of toggle / show / hide are added.
	 */
	Editor.AnimationPlayer.prototype.collectReferencedCells = function(terminalEdges)
	{
		var steps = this.data.steps || [];
		var seen = {};
		var cells = [];

		for (var i = 0; i < steps.length; i++)
		{
			var step = steps[i];

			for (var key in step)
			{
				// Skip top-level scalars (wait) and non-cell action keys
				if (key == 'wait' || key == 'open')
				{
					continue;
				}

				var sel = step[key];

				if (typeof sel === 'object' && sel != null)
				{
					var refs = this.graph.getCellsForAction(sel, true);

					// Transient visibility steps also hide the connected
					// edges (updateTransientTerminalEdges), so the opacity
					// snapshot must cover those as well.
					if (terminalEdges && (key == 'toggle' ||
						key == 'show' || key == 'hide'))
					{
						refs = this.graph.addAllEdges(refs);
					}

					for (var j = 0; j < refs.length; j++)
					{
						if (!seen[refs[j].id])
						{
							seen[refs[j].id] = true;
							cells.push(refs[j]);
						}
					}
				}
			}
		}

		return cells;
	};

	/**
	 * Snapshots the DOM opacity of every cell referenced by any step so
	 * stop() and the next loop iteration can restore it exactly. An existing
	 * snapshot is extended, not replaced: nodes already recorded keep their
	 * first value, so a dialog preview session that snapshots again for
	 * steps added or retargeted since it started restores those cells too
	 * instead of leaving them faded (Kym, 2026-09-02).
	 */
	Editor.AnimationPlayer.prototype.snapshotOpacity = function()
	{
		var cells = this.collectReferencedCells(true);
		var nodes = this.graph.getNodesForCells(cells);
		var recorded = new Set();

		if (this.snapshot == null)
		{
			this.snapshot = [];
		}
		else
		{
			for (var i = 0; i < this.snapshot.length; i++)
			{
				recorded.add(this.snapshot[i].node);
			}
		}

		for (var i = 0; i < nodes.length; i++)
		{
			if (!recorded.has(nodes[i]))
			{
				recorded.add(nodes[i]);
				this.snapshot.push({
					node: nodes[i],
					opacity: nodes[i].style.opacity
				});
			}
		}
	};

	/**
	 * Restores DOM opacity from the most recent snapshot, clearing any
	 * leftover CSS transitions so the restore is instant.
	 */
	Editor.AnimationPlayer.prototype.restoreOpacity = function()
	{
		if (this.snapshot == null) return;

		for (var i = 0; i < this.snapshot.length; i++)
		{
			Graph.setTransitionForNodes([this.snapshot[i].node], null);
			this.snapshot[i].node.style.opacity = this.snapshot[i].opacity;
			delete this.snapshot[i].node.terminalHiddenOpacity;
		}

		this.snapshot = null;
	};

	/**
	 * Plays the animation by dispatching its steps as a custom-action chain.
	 *
	 * Options:
	 *   loop   restart from step 0 on completion
	 *   done   callback fired when playback ends (not called between loops)
	 */
	Editor.AnimationPlayer.prototype.play = function(opts)
	{
		if (this.running)
		{
			return;
		}

		// Don't start on a torn-down graph (e.g. a queued autostart that
		// fires after the view was disposed).
		if (this.graph == null || this.graph.isGraphTornDown())
		{
			return;
		}

		opts = opts || {};
		this.running = true;
		this.cancelled = false;

		// A chain still executing here belongs to a player that was just
		// stopped (e.g. the previous page's animation on a page switch) and
		// unwinds on its pending fade/wait timer. Clearing the stop flag
		// would let it play its remaining steps, and the first step below would hit
		// the "already executing" branch of executeCustomActions, which
		// drops the call without calling done, leaving this player hung
		// forever. iter() waits for that chain to finish instead.
		if (!this.graph.executingCustomActions)
		{
			this.graph.stoppingCustomActions = false;
		}

		// Make sure cell states exist before we touch their DOM. In
		// chromeless autoplay, `mxEvent.ROOT` fires synchronously when
		// the file's root is set — but `view.validate()` runs later, so
		// at the time the player starts there are no cell states yet
		// and `getNodesForCells([...])` returns [] for everything. The
		// first opacity step (legacy converter's implicit "hide all"
		// prepend) would then no-op, the cells would render at full
		// opacity, and the user would see the initial visible state
		// before any fade kicks in. Force validation first so cell
		// states + shape nodes exist when we snapshot and dispatch.
		this.graph.view.validate();

		var self = this;
		var steps = this.data.steps || [];

		// Run steps one batch at a time so progress callbacks
		// (`opts.onStep`) can fire per batch. A batch is one step plus any
		// subsequent `immediate: true` steps — they need to dispatch in the
		// same `executeCustomActions` call for the do/while batching to
		// pick them up. If we passed only `[steps[idx]]` per call (the
		// previous behaviour), the next step's `immediate` flag would
		// never be inspected and the chain would always run sequentially.
		var runStep = function(idx, done)
		{
			// Graph torn down mid-playback — halt without continuing the
			// chain (don't call done, which could restart the loop).
			if (self.graph == null || self.graph.isGraphTornDown())
			{
				self.running = false;
				return;
			}

			if (self.cancelled || idx >= steps.length)
			{
				done();
				return;
			}

			// Walk forward to find the end of the immediate batch.
			// `immediate` on `steps[idx]` itself is ignored (no previous
			// step to be parallel with) — same semantics as the
			// `actions[0]` case in `executeCustomActions`.
			var endIdx = idx + 1;
			while (endIdx < steps.length &&
				steps[endIdx].immediate === true &&
				!self.cancelled)
			{
				endIdx++;
			}

			if (typeof opts.onStep == 'function')
			{
				// Pass both the start and the exclusive end so the
				// dialog can highlight the whole parallel batch at
				// once. Single-step (sequential) calls pass
				// (idx, idx+1) — same effect as the legacy single-arg
				// form, which the dialog accepts as a fallback.
				try { opts.onStep(idx, endIdx); } catch (e) {}
			}

			self.graph.executeCustomActions(
				Graph.flattenAnimationActions(steps.slice(idx, endIdx)),
				function() { runStep(endIdx, done); },
				null);
		};

		var iter = function()
		{
			// Stop the loop if the graph was torn down mid-playback —
			// snapshotOpacity / runStep would otherwise touch a dead view.
			if (self.graph == null || self.graph.isGraphTornDown())
			{
				self.running = false;
				return;
			}

			if (self.cancelled)
			{
				self.restoreOpacity();
				self.running = false;
				return;
			}

			// Waits for a previous chain to finish unwinding (see above).
			// It resets both flags when it ends.
			if (self.graph.executingCustomActions)
			{
				window.setTimeout(iter, 20);
				return;
			}

			// A caller that seeded a snapshot owns the restore: the dialog's
			// Preview button seeds an empty one so the restore-on-done below
			// is a no-op and the canvas stays at the final state until Reset
			// (the session snapshot restores it). Snapshotting here anyway
			// undid every opacity effect the moment the last step finished.
			// The loop restore nulls the snapshot, so a looping player still
			// snapshots afresh on each pass.
			if (self.snapshot == null)
			{
				self.snapshotOpacity();
			}

			runStep(0, function()
			{
				if (self.cancelled)
				{
					self.restoreOpacity();
					self.running = false;
					return;
				}

				// Clear any step highlight (-1 means "no step active")
				if (typeof opts.onStep == 'function')
				{
					try { opts.onStep(-1); } catch (e) {}
				}

				if (opts.loop)
				{
					// Refresh redraws edges so flow animations restart cleanly
					self.graph.refresh();
					self.restoreOpacity();
					window.setTimeout(iter, 0);
				}
				else
				{
					self.running = false;
					self.restoreOpacity();
					if (opts.done != null) opts.done();
				}
			});
		};

		// In chromeless autostart, play() runs synchronously from the
		// mxEvent.ROOT handler that fires inside file.open() — i.e.
		// BEFORE the lightbox's initial fit (lightboxFit/chromelessResize
		// run later in EditorUi.fileLoaded). Running the first step now
		// would let that fit clobber a leading `viewbox`/`scroll` step
		// (the "first step is skipped" symptom). Deferring the first tick
		// lets the synchronous fileLoaded flow — including the fit —
		// finish first. iter() guards on `cancelled`, so a stop() before
		// the tick fires is safe.
		if (opts.defer)
		{
			window.setTimeout(iter, 0);
		}
		else
		{
			iter();
		}
	};

	/**
	 * Stops playback. The currently-running custom-action chain notices
	 * stoppingCustomActions and unwinds with short-circuited delays; the
	 * iter() callback then runs restoreOpacity.
	 */
	Editor.AnimationPlayer.prototype.stop = function()
	{
		this.cancelled = true;

		if (this.graph != null)
		{
			this.graph.stoppingCustomActions = true;
		}

		// Stop flow animations on every edge we may have touched. Edges keep
		// their CSS class until explicitly removed — restoreOpacity only
		// resets opacity, not stroke-dasharray / class.
		var edges = [];
		var refs = this.collectReferencedCells();

		for (var i = 0; i < refs.length; i++)
		{
			if (this.graph.getModel().isEdge(refs[i]))
			{
				edges.push(refs[i]);
			}
		}

		if (edges.length > 0)
		{
			Editor.toggleFlowAnimation(this.graph, edges, 'stop');
		}
	};

	/**
	 * Toggles SVG flow animation on the path elements for the given edges.
	 * The path is given the mxEdgeFlow CSS class which renders a moving
	 * dash via CSS keyframes.
	 */
	Editor.toggleFlowAnimation = function(graph, cells, status)
	{
		status = status || 'toggle';

		for (var i = 0; i < cells.length; i++)
		{
			if (!graph.getModel().isEdge(cells[i]))
			{
				continue;
			}

			var state = graph.view.getState(cells[i]);

			if (state == null || state.shape == null)
			{
				continue;
			}

			// Shape-aware path selection (skips the hidden hit/tolerance
			// paths, finds the rough.js stroke of sketch=1 edges and honors
			// shape overrides like PipeShape) - the previous hardcoded
			// paths[1] hit the invisible plain hit path on sketch edges.
			var path = (state.shape.getFlowAnimationPath != null) ?
				state.shape.getFlowAnimationPath() : null;

			if (path == null)
			{
				continue;
			}

			var hasFlow = path.getAttribute('class') == 'mxEdgeFlow';
			var enable = (status == 'start') ||
				(status == 'toggle' && !hasFlow);
			var disable = (status == 'stop') ||
				(status == 'toggle' && hasFlow);
			var dashed = mxUtils.getValue(state.style,
				mxConstants.STYLE_DASHED, '0') == '1';

			if (disable)
			{
				path.removeAttribute('class');

				if (!dashed)
				{
					path.removeAttribute('stroke-dasharray');
				}
			}
			else if (enable)
			{
				path.setAttribute('class', 'mxEdgeFlow');

				if (!dashed)
				{
					path.setAttribute('stroke-dasharray', '8');
				}
			}
		}
	};

	/**
	 * Plays the animation attached to the given page's model root. The value
	 * can be either the new JSON format ({steps:[...]} or {animation:{...}})
	 * or the legacy text format — parseAnimationData sniffs and converts.
	 * Returns a new AnimationPlayer, or null if nothing is attached.
	 *
	 * `loop` defaults to whatever the data carries (legacy text animations
	 * and JSON without an explicit `loop` field default to true — the
	 * legacy chromeless animation plugin always looped). Callers can
	 * override either way via `opts.loop`.
	 */
	Editor.playAnimationOnGraph = function(graph, opts)
	{
		var root = graph.getModel().getRoot();
		var raw = null;

		if (root.value != null && typeof(root.value) == 'object')
		{
			raw = root.value.getAttribute('animation');
		}

		if (raw == null || raw == '')
		{
			return null;
		}

		var data;

		try
		{
			data = Editor.parseAnimationData(raw);
		}
		catch (e)
		{
			// Malformed JSON in the stored attribute (e.g. hand-edited
			// XML) — treat as no animation rather than throwing on load.
			return null;
		}

		if (!data.steps || data.steps.length == 0)
		{
			return null;
		}

		// `enabled: false` is the dialog's "keep the script but don't
		// autoplay" toggle — equivalent to deleting the steps for runtime
		// purposes, but preserves them on disk so the user can flip the
		// toggle back on later without re-authoring.
		if (data.enabled === false)
		{
			return null;
		}

		// Default loop from the data unless the caller forced a value.
		// data.loop is normalized to boolean by parseAnimationData (true
		// when missing) so this is a simple precedence chain.
		var playOpts = {};

		if (opts != null)
		{
			for (var k in opts) playOpts[k] = opts[k];
		}

		if (playOpts.loop == null)
		{
			playOpts.loop = data.loop;
		}

		// This is the chromeless/file-attached autostart path, which runs
		// from the mxEvent.ROOT handler before the lightbox's initial fit.
		// Defer the first step so the fit can't clobber a leading viewbox/
		// scroll step (see AnimationPlayer.play). Callers can override.
		if (playOpts.defer == null)
		{
			playOpts.defer = true;
		}

		var player = new Editor.AnimationPlayer(graph, data);
		player.play(playOpts);

		return player;
	};

	/**
	 * Installs the CSS keyframes required by the flow animation.
	 */
	Editor.installAnimationStyles = function()
	{
		if (Editor.animationStylesInstalled)
		{
			return;
		}

		Editor.animationStylesInstalled = true;

		try
		{
			var style = document.createElement('style');
			style.type = 'text/css';
			style.appendChild(document.createTextNode(
				'.mxEdgeFlow { animation: mxEdgeFlow 0.5s linear infinite; }' +
				'@keyframes mxEdgeFlow { to { stroke-dashoffset: -16; } }'));
			document.getElementsByTagName('head')[0].appendChild(style);
		}
		catch (e)
		{
			// ignore
		}
	};

	Editor.installAnimationStyles();
})();