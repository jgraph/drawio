/**
 * Copyright (c) 2020-2025, JGraph Holdings Ltd
 * Copyright (c) 2020-2025, draw.io AG
 */
/**
 * Plugin for embed mode in Nextcloud
 */
Draw.loadPlugin(function(ui)
{
    var loadDescriptor = null;
    var ncUser = null;
    
    mxEvent.addListener(window, 'message', mxUtils.bind(this, function(evt)
    {
        // Only messages of the host, as in EditorUi.installMessageHandler
        if (evt.source != (ui.embedMessageSource || window.opener || window.parent))
        {
            return;
        }

        var data = evt.data;

        try
        {
            data = JSON.parse(data);
            
            if (data.action == 'load')
            {
                if (data.desc != null)
                {
                    loadDescriptor = data.desc;
                }

                if (data.disableAutoSave)
                {
                    ui.editor.setAutosave(false);
                }
            }
        }
        catch (e)
        {
            // Ignore
        }
    }));

    ui.getCurrentUser = function()
	{
		if (ncUser == null)
		{
			ui.remoteInvoke('getCurrentUser', null, null, function(user)
			{
				ncUser = user == null? new DrawioUser(Date.now(), null, 'Anonymous')
                                : new DrawioUser(user.uid, null, user.displayName);
			}, function()
			{
				//ignore such that next call we retry
			});
			
			//Return a dummy user until we have the actual user in order for UI to be populated
			return new DrawioUser(Date.now(), null, 'Anonymous');
		}
		
		return ncUser;
	};

    //======================== Revisions ========================
	
	ui.isRevisionHistoryEnabled = function()
	{
        var file = ui.getCurrentFile();
		return file && file.desc && (!file.desc.ver || file.desc.versionsEnabled);
	};
	
	ui.isRevisionHistorySupported = function()
	{
		return ui.isRevisionHistoryEnabled();
	};

	/**
	 * Get revisions of current file
	 */
	ui.getRevisions = function(success, error)
	{
        var desc = ui.getCurrentFile().desc;
        var id = desc.ver > 1? desc.id : desc.path;

		function getXml(success, error)
		{
			ui.remoteInvoke('loadFileVersion', [id, this.revId], null, success, error);
		};
		
		function restoreFn(xml)
		{
			if (ui.spinner.spin(document.body, mxResources.get('restoring')))
			{
                ui.tryAndHandle(function()
				{
                    ui.replaceFileData(xml);
                    ui.spinner.stop();
                    ui.hideDialog();
                });
			}
		};
		
		ui.remoteInvoke('getFileRevisions', [id], null, function(revisions)
		{
            revisions.sort(function(a, b)
            {
                return a.timestamp - b.timestamp;
            });

			//convert to editor format and add getXml function
			var revs = [];
			
			for (var i = 0; i < revisions.length; i++)
			{
				var rev = revisions[i];
                rev.modifiedDate = rev.timestamp * 1000;
				rev.getXml = mxUtils.bind(rev, getXml);
				revs.push(rev);
			}
			
			success(revs, restoreFn);
		}, error);
	};
	
    //============= Embed File with real-time collab support =================
    // Use optimistic sync since we cannot save file properties/metadata so far
    
    /**
     * Shorter autosave delay for optimistic sync.
     */
    EmbedFile.prototype.autosaveDelay = 500;

    /**
     * Delay for last save in ms.
     */
    EmbedFile.prototype.saveDelay = 0;
    
    /**
     * 
     */
    EmbedFile.prototype.isConflict = function(err)
    {
        return err != null && err.status == 409;
    };

    /**
     * Returns the current user.
     */
    EmbedFile.prototype.getCurrentUser = function()
    {
        return ui.getCurrentUser();
    };

    EmbedFile.prototype.isRealtimeSupported = function()
    {
        return true;
    };
    
    /**
     * 
     */
    EmbedFile.prototype.save = function(revision, success, error, unloading, overwrite)
    {
        this.saveStarted = true;
        
        // Without an error function, DrawioFile.save throws
        DrawioFile.prototype.save.apply(this, [revision, mxUtils.bind(this, function()
        {
            this.saveFile(null, revision, success, error, unloading, overwrite);
            this.saveStarted = false;
        }), (error != null) ? mxUtils.bind(this, function(err)
        {
            this.saveStarted = false;
            error(err);
        }) : null, unloading, overwrite]);
    };

    /**
     * 
     */
    EmbedFile.prototype.setModified = function(value)
    {
        DrawioFile.prototype.setModified.apply(this, arguments);
        
        //Set editor modified also to prevent accidental closure or exiting without saving  
        ui.editor.modified = value;
    };
    
    /**
     * 
     */
    EmbedFile.prototype.saveFile = function(title, revision, success, error, unloading, overwrite)
    {
        EditorUi.debug('EmbedFile.saveFile', [this], 'saving', this.savingFile);

        try
        {
            if (!this.isEditable())
            {
                if (success != null)
                {
                    success();
                }
            }
            else if (!this.savingFile)
            {
                this.beginSave();

                var saveError = mxUtils.bind(this, function(err)
                {
                    try
                    {
                        this.savingFile = false;

                        if (this.isConflict(err))
                        {
                            EditorUi.debug('EmbedFile.saveFile.conflict', [this],
                                'err', err, 'overwrite', overwrite);

                            // Overwrite was chosen against the other version: no
                            // catchup, the conflict dialog comes back instead
                            if (overwrite)
                            {
                                this.setConflict();

                                if (error != null)
                                {
                                    error(err);
                                }
                            }
                            else
                            {
                                this.handleSaveConflict(null, doSave, error);
                            }
                        }
                        else if (error != null)
                        {
                            error(err);
                        }
                    }
                    catch (e)
                    {
                        this.savingFile = false;

                        if (error != null)
                        {
                            error(e);
                        }
                        else
                        {
                            throw e;
                        }
                    }
                });

                // The app answers 409 for an etag that is not the one of the
                // stored file and 400 for none, so Overwrite sends the etag
                // that the stored file has now (jgraph/drawio#5862)
                var doSave = mxUtils.bind(this, function()
                {
                    if (overwrite)
                    {
                        this.loadDescriptor(mxUtils.bind(this, function(desc)
                        {
                            try
                            {
                                writeFile(this.getDescriptorEtag(desc));
                            }
                            catch (e)
                            {
                                saveError(e);
                            }
                        }), saveError);
                    }
                    else
                    {
                        writeFile(this.getCurrentEtag());
                    }
                });

                var writeFile = mxUtils.bind(this, function(etag)
                {
                    try
                    {
                        var lastDesc = this.desc;
                        var savedData = this.getData();

                        if (this.sync != null)
                        {
                            this.sync.fileSaving();
                        }

                        ui.remoteInvoke('saveFile', this.desc.ver > 1? [this.desc.id, this.desc.shareToken, savedData, etag] :
                                    [this.desc.path, savedData, etag], null, mxUtils.bind(this, function(resp)
                        {
                            try
                            {
                                this.endSave();
                                this.desc = Object.assign({}, this.desc); // Clone the object
                                Object.assign(this.desc, resp); // Assign the new values
            
                                this.fileSaved(savedData, lastDesc, mxUtils.bind(this, function()
                                {
                                    this.contentChanged();
                                    
                                    if (success != null)
                                    {
                                        success();
                                    }
                                }), error);
                            }
                            catch (e)
                            {
                                this.savingFile = false;
                                
                                if (error != null)
                                {
                                    error(e);
                                }
                                else
                                {
                                    throw e;
                                }
                            }
                        }), saveError);
                    }
                    catch (e)
                    {
                        this.savingFile = false;
                        
                        if (error != null)
                        {
                            error(e);
                        }
                        else
                        {
                            throw e;
                        }
                    }
                });
                
                doSave();
            }
        }
        catch (e)
        {
            if (error != null)
            {
                error(e);
            }
            else
            {
                throw e;
            }
        }
    };

    /**
     * 
     */
    EmbedFile.prototype.getTitle = function()
    {
        return this.desc.name;
    };

    /**
     * Overridden to enable the autosave option in the document properties dialog.
     */
    EmbedFile.prototype.isAutosaveOptional = function()
    {
        return true;
    };

    /**
     * 
     */
    EmbedFile.prototype.getId = function()
    {
        return this.desc.instanceId + '$$' + this.desc.id;
    };

    /**
     * 
     */
    EmbedFile.prototype.isSyncSupported = function()
	{
		return this.desc != null && this.desc.id != null && this.desc.instanceId != null;
	};

    /**
     * 
     */
    EmbedFile.prototype.isRevisionHistorySupported = function()
    {
        return true;
    };

    EmbedFile.prototype.isOptimisticSync = function()
    {
        return true;
    };
    EmbedFile.prototype.getSize = function()
    {
        return this.desc.size;
    };

    EmbedFile.prototype.isEditable = function()
	{
		return this.desc != null && this.desc.writeable;
	};

    /**
     * 
     */
    EmbedFile.prototype.getLatestVersion = function(success, error)
    {
        ui.remoteInvoke('loadFile', this.desc.ver > 1? [this.desc.id, this.desc.shareToken] : [this.desc.path],
                    null, mxUtils.bind(this, function(data)
        {
            var xml = data.xml;
            delete data.xml;
            success(new EmbedFile(ui, xml, data));
        }), error);
    };

    /**
     * Gets the channel ID from the given descriptor.
     */
    EmbedFile.prototype.getChannelId = function()
    {
        return 'C-' + DrawioFile.prototype.getChannelId.apply(this, arguments);
    };

    EmbedFile.prototype.getHash = function()
    {
        return 'C' + encodeURIComponent(this.getId());
    };

    /**
     * Returns the random key that the host stores in the descriptor, or the
     * legacy key for a file that has not been saved with one yet.
     */
    EmbedFile.prototype.getChannelKey = function()
    {
        return (this.desc != null && typeof this.desc.key === 'string' &&
            this.desc.key.length > 0) ? this.desc.key :
            this.getLegacyChannelKey();
    };

    /**
     * Using MD5 of the instance ID and the file ID as crypto key. Both can be
     * read from the channel ID, so anyone who knows the channel can derive
     * this key.
     */
    EmbedFile.prototype.getLegacyChannelKey = function()
    {
        if (typeof CryptoJS !== 'undefined' && this.desc != null)
        {
            var seed = this.desc.instanceId + this.desc.id;

            // Called for every activity event via DrawioFileSync.start
            if (this.legacyKey == null || this.legacyKeySeed !== seed)
            {
                this.legacyKeySeed = seed;
                this.legacyKey = CryptoJS.MD5(seed).toString();
            }

            return this.legacyKey;
        }

        return null;
    };

    /**
     * 
     */
    EmbedFile.prototype.getLastModifiedDate = function()
    {
        return new Date(this.desc.mtime * 1000);
    };

    /**
     *
     */
    EmbedFile.prototype.getDescriptorEtag = function(desc)
    {
        return desc.etag;
    };

    /**
     *
     */
    EmbedFile.prototype.setDescriptorEtag = function(desc, etag)
    {
        desc.etag = etag;
    };

    /**
     * 
     */
    EmbedFile.prototype.loadDescriptor = function(success, error)
    {
        ui.remoteInvoke('getFileInfo', this.desc.ver > 1? [this.desc.id, this.desc.shareToken] : [this.desc.path], null, success, error);
    };
    
    // The Save that waits for a save in progress, see below
    var waitingSave = null;

    //Ensure saving is via the file
    ui.actions.get('save').funct = function(exit)
    {
        if (ui.editor.graph.isEditing())
        {
            ui.editor.graph.stopEditing();
        }

        var curFile = ui.getCurrentFile();

        // A new file is created when its template is chosen
        if (curFile == null)
        {
            return;
        }

        // Ctrl+S passes its key event as exit
        var current = {file: curFile, exit: exit === true};

        // One Save waits for a save in progress, however often it is clicked
        if (waitingSave != null && waitingSave.file == curFile)
        {
            waitingSave.exit = waitingSave.exit || current.exit;
            return;
        }

        function doActions()
        {
            if (current.exit)
            {
                ui.actions.get('exit').funct();
            }
        };
        
        function doSave()
        {
            if (curFile.saveStarted || curFile.savingFile)
            {
                waitingSave = current;
                setTimeout(doSave, 100);
                return;
            }

            if (waitingSave == current)
            {
                waitingSave = null;
            }

            // A blank new file is not modified, but the stored one is empty
            if (!curFile.isModified() && curFile.isEditable() &&
                curFile.emptyEtag != null && curFile.emptyEtag == curFile.desc.etag)
            {
                curFile.fileChanged(false);
            }

            if (curFile.isModified())
            {
                ui.saveFile(null, doActions);
            }
            else
            {
                doActions();
            }
        };
        
        doSave();
    };

    //Add file opening here (or it should be for all in EditorUi?)
    var origInstallMessageHandler =  ui.installMessageHandler;
    
    ui.installMessageHandler = function(callback)
    {
        origInstallMessageHandler.call(this, function(xml, evt, modified)
        {
            var isTemplate = false;

            try
            {
                var data = JSON.parse(evt.data);

                // New empty files
                if (data.xml == ' ') return;

                isTemplate = data.action == 'template';
            }
            catch (e) {} // Ignore

            callback.apply(this, arguments);
            
            var file = ui.getCurrentFile();
            loadDescriptor = loadDescriptor || {};

            // New files call this twice, so we need to check if the file is loaded
            if (!loadDescriptor.isLoaded)
            {
                loadDescriptor.isLoaded = true;
                file.setDescriptor(loadDescriptor);
                ui.fileLoaded(file, true);

                // The stored file is empty in this version, so the cells of the
                // template are unsaved changes
                if (isTemplate && file.isEditable() && !ui.editor.isChromelessView() &&
                    ui.getCurrentFile() == file)
                {
                    file.emptyEtag = file.desc.etag;

                    if (modified)
                    {
                        file.fileChanged(false);
                    }
                }
            }
        });
    }
    
    ui.editor.setModified = function()
    {
        //Cancel set modified of the editor and use the file's one
    };

    //Prefetch current user 
	ui.getCurrentUser();
});
