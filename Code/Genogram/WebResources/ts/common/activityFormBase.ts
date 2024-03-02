// eslint-disable-next-line @typescript-eslint/no-unused-vars
module Unify.Common {
    /**
     * Activity Form Base class to capture Owner (Team), Assigned To, Related Case and Case Type.
     */
    export class ActivityFormBase extends Unify.Common.CrmEntityForm {
        protected assignedToFetchXml: string = '';
        protected regardingFieldName: string = 'regardingobjectid';
        protected headerOwnerFieldName: string = 'header_ownerid';
        protected ownerIdFieldName: string = 'ownerid';
        protected headerAssignedToFieldName: string = 'header_hs_assignedto';
        protected assignedToFieldName: string = 'hs_assignedto';
        protected activityStatusFieldName: string = 'statecode';
        protected relatedCaseFieldName: string = 'hs_relatedcaseid';
        protected caseTypeRefFieldName: string = 'hs_casetyperef';
        protected caseTypeEntityLogicalName: string = 'hs_casetype';
        protected openStatusCode: number = 0;
        protected scheduledStatusCode: number = 3;
        protected defaultTeam: string = '';
        protected rolesToAdd: string = '';
        protected emptyGuidId: string = '00000000-0000-0000-0000-000000000000';
        protected teamFetchXml: string = '<filter type=\'or\'><condition attribute=\'teamid\' operator=\'eq\' value=\'' + this.emptyGuidId + '\'/></filter>';
        protected onFormLoaded(): void {
        }

        /**
         * To initialise OwnerId (Team), Assigned To, Related Case and Case Type from Regarding
         */
        protected async onActivityFormBaseLoaded(): Promise<void> {
            this.addOnChangeEventHandler(this.regardingFieldName, this.regardingChanged.bind(this));
            this.getControl(this.headerOwnerFieldName)?.setEntityTypes(['team']);
            this.getControl(this.ownerIdFieldName)?.setEntityTypes(['team']);
            await this.getTeamFetchXml();
            this.addOnChangeEventHandler(this.ownerIdFieldName, this.teamChanged.bind(this, false));
            this.assignedToFetchXml = '<filter type=\'or\'> <condition attribute=\'systemuserid\' operator=\'eq-userid\' /></filter>';
            this.attribute.getControl(this.assignedToFieldName)?.addPreSearch(this.addPreSearchToAssignedTo.bind(this));
            this.attribute.getControl(this.headerAssignedToFieldName)?.addPreSearch(this.addPreSearchToAssignedTo.bind(this));
            this.attribute.getControl(this.headerOwnerFieldName)?.addPreSearch(this.addPreSearchToOwner.bind(this));
            this.attribute.getControl(this.ownerIdFieldName)?.addPreSearch(this.addPreSearchToOwner.bind(this));
            this.addOnChangeEventHandler(this.assignedToFieldName, this.formNotificationLogic.bind(this));
            if (this.form.isCreate()) {
                this.clearTeamDefaultValue();
                this.regardingChanged();
                this.initialiseAssignedTo();
            } else {
                this.formNotificationLogic();
            }
            this.getUserFetchXml(true);
        }

        private async teamChanged(isOnload: boolean): Promise<void> {
            this.getUserFetchXml(isOnload);
            const ownerId: any = this.attribute.getValue(this.headerOwnerFieldName, this.attribute.getValue(this.ownerIdFieldName, null));
            if (ownerId != null) {
                this.formNotificationLogic();
            }
        }

        /**
         *  Fetch OwnerId (Team), Related Case and Case Type from Regarding
         */
        private regardingChanged(): void {
            const regarding: any = this.attribute.getValue(this.regardingFieldName, null);
            const statecode: number = this.attribute.getValue(this.activityStatusFieldName, null);
            if (statecode === this.openStatusCode || (this.formContext.data.entity.getEntityName() === 'appointment' && statecode === this.scheduledStatusCode)) {
                if (regarding !== null) {
                    const entityType: string = regarding.entityType;
                    const id: string = regarding.id;
                    this.resolveTeam(id, entityType);
                    this.attribute.fetchRelatedCase(id, entityType, this.relatedCaseFieldName, this.caseTypeRefFieldName, this.caseTypeEntityLogicalName);
                }
            }
        }

        private clearTeamDefaultValue() {
            this.attribute.clearValue(this.ownerIdFieldName);
        }

        private addPreSearchToOwner(): void {
            this.attribute.getControl(this.headerOwnerFieldName)?.addCustomFilter(this.teamFetchXml, 'team');
            this.attribute.getControl(this.ownerIdFieldName)?.addCustomFilter(this.teamFetchXml, 'team');
        }

        private addPreSearchToAssignedTo(): void {
            this.attribute.getControl(this.assignedToFieldName)?.addCustomFilter(this.assignedToFetchXml);
            this.attribute.getControl(this.headerAssignedToFieldName)?.addCustomFilter(this.assignedToFetchXml);
        }

        private initialiseAssignedTo(): void {
            this.attribute.setLookupValue(this.assignedToFieldName, this.userId, this.userName, 'systemuser');
        }

        /**
        *  Prepare Assigned To fetch with team members (User Ids) of selected OwnerId (team)
        */
        private async getUserFetchXml(isOnload: boolean): Promise<void> {
            const owner: any = this.attribute.getValue(this.headerOwnerFieldName, this.attribute.getValue(this.ownerIdFieldName, null));
            const user: any = this.attribute.getValue(this.headerAssignedToFieldName, this.attribute.getValue(this.assignedToFieldName, null));

            if (!isOnload) {
                if (owner?.id != null && user?.id != null) {
                    const isInTeam = await this.isUserInTeam(owner.id, user.id);
                    if (!isInTeam) {
                        this.attribute.clearValue(this.headerAssignedToFieldName);
                        this.attribute.clearValue(this.assignedToFieldName);
                        this.formNotificationLogic();
                    }
                }
            }

            this.assignedToFetchXml = '<filter type=\'or\'><condition attribute=\'systemuserid\' operator=\'eq\' value=\'' + this.emptyGuidId + '\'/></filter>';
            let fetchTeamUsers: string = '';
            if (owner?.entityType === 'team' && this.entityName != null) {
                const result = await Xrm.WebApi.retrieveMultipleRecords('hs_recordfetchconfiguration', '?$select=hs_fetchxml&$filter=hs_name eq \'fetchusersbyteam\'');
                if (result?.entities.length > 0) {
                    const fetchXML: string = result.entities[0].hs_fetchxml;
                    if (fetchXML.includes('__teamid__')) {
                        fetchTeamUsers = fetchXML.replace('__teamid__', owner.id);
                    }
                }

                const xrmDataService = new Unify.Common.XrmDataService();
                xrmDataService.fetchEntities('systemusers', fetchTeamUsers, processResult => {
                    if (processResult.hasError()) {
                        Ui.showError(processResult.errorMessage, null, null);
                    } else {
                        if (processResult?.result?.length > 0) {
                            this.assignedToFetchXml = '<filter type=\'or\'>';
                            for (const user of processResult.result) {
                                this.assignedToFetchXml += '<condition attribute=\'systemuserid\' operator=\'eq\' value=\'' + user.systemuserid + '\'/>';
                            }
                            this.assignedToFetchXml += '</filter>';
                        }
                    }
                });
            }
        }

        private async resolveTeam(entityId: string, entityType: string):Promise<void> {
            if (this.defaultTeam != null) {
                const resultTeam = await Xrm.WebApi.online.retrieveRecord('team', this.defaultTeam, '?$select=name,hs_setasdefaultteamforrecordcreation');
                if (!this.isNullOrEmpty(resultTeam)) {
                    const setasdefaultteamforrecordcreation = resultTeam.hs_setasdefaultteamforrecordcreation;
                    if (setasdefaultteamforrecordcreation === true) {
                        this.attribute.setLookupValue(this.ownerIdFieldName, this.defaultTeam, resultTeam.name, 'team');
                        this.attribute.fireOnChange(this.ownerIdFieldName);
                    } else {
                        this.fetchOwner(entityId, entityType);
                    }
                } else {
                    this.fetchOwner(entityId, entityType);
                }
            } else {
                this.fetchOwner(entityId, entityType);
            }
        }

        /**
         * Initialise OnwerId (Team) from Regarding
         */
        private fetchOwner(entityId: string, entityType: string): void {
            const api = new XrmDataService();
            Xrm.Utility.getEntityMetadata(entityType)
                .then((result) => {
                    const entitySetName: string = result.EntitySetName;
                    const query = entitySetName + '?$select=ownerid&$filter=(' + entityType + 'id eq \'' + entityId + '\')&$expand=owningteam($select=teamid,name)';
                    api.queryEntities(query, processResult => {
                        if (processResult.hasError()) {
                            Ui.showError(processResult.errorMessage, null, null);
                        } else {
                            if (processResult.result.entities != null && processResult.result.entities.length > 0) {
                                const ownerTeam: any = processResult.result.entities[0].owningteam;
                                if (ownerTeam != null) {
                                    const teamId: string = ownerTeam.teamid;
                                    const teamName: string = ownerTeam.name;
                                    this.attribute.setLookupValue(this.ownerIdFieldName, teamId, teamName, 'team');
                                    this.attribute.fireOnChange(this.ownerIdFieldName);
                                }
                            }
                        }
                    });
                }, function(error) {
                    Unify.Common.Ui.showError(error);
                });
        }

        /**
        *  Prepare fetch XMl to retrive all teams based on cuser's current BU'
        */
        private async getTeamFetchXml(): Promise<void> {
            let fetchXML = '';
            let tempTeamFetchXML = '';
            const userId = Xrm.Utility.getGlobalContext().userSettings.userId.replace('{', '').replace('}', '');
            let businessunitid: any = null;

            if (this.entityName != null) {
                const results = await Xrm.WebApi.retrieveMultipleRecords('hs_primaryentity', '?$select=hs_caseassignableuserroles&$filter=hs_logicalname eq \'' + this.entityName + '\'');

                if (results?.entities.length > 0) {
                    const rolesName = results.entities[0].hs_caseassignableuserroles;
                    if (!this.isNullOrEmpty(rolesName)) {
                        const rolesArray = rolesName.split(';');
                        this.rolesToAdd = rolesArray.map(role => `<value>${role}</value>`).join('\n');
                    }
                }
            }
            if (this.isNullOrEmpty(this.rolesToAdd)) {
                const rolesName = 'CFR - Basic User';
                const rolesArray = rolesName.split(';');
                this.rolesToAdd = this.rolesToAdd = rolesArray.map(role => `<value>${role}</value>`).join('\n');
            }
            const fetchteamsbybusinessUnitforForm = await Xrm.WebApi.retrieveMultipleRecords('hs_recordfetchconfiguration', '?$select=hs_fetchxml&$filter=hs_name eq \'fetchteamsbybusinessunitswithspecificroles\'');
            if (fetchteamsbybusinessUnitforForm?.entities.length > 0) {
                fetchXML = fetchteamsbybusinessUnitforForm.entities[0].hs_fetchxml;
            }
            const resultuser = await Xrm.WebApi.online.retrieveRecord('systemuser', userId, '?$select=fullname,_hs_defaultteam_value,_businessunitid_value');
            if (!this.isNullOrEmpty(resultuser)) {
                this.defaultTeam = resultuser._hs_defaultteam_value; // defaultteam
                businessunitid = resultuser._businessunitid_value;
            }

            if (!this.isNullOrEmpty(fetchXML)) {
                try {
                    const requestParameter: any = {};
                    const request = {
                        BusinessUnitId: businessunitid,
                        Depth: '5'
                    };
                    const api = new XrmDataService();
                    requestParameter.Target = JSON.stringify(request);
                    api.triggerGlobalAction('hs_gethierarchicalbusinessunits', requestParameter, (triggerGlobalActionResult: ProcessResult<any>) => {
                        if (triggerGlobalActionResult.hasError()) {
                            Unify.Common.Ui.showError('Failed to retrive businessunits.', (_confirmed, _paramValues) => undefined, null);
                        }
                        if (triggerGlobalActionResult?.result.response != null && triggerGlobalActionResult?.result?.response !== '') {
                            if (fetchXML.includes('__roles__') && !this.isNullOrEmpty(this.rolesToAdd)) {
                                tempTeamFetchXML = fetchXML.replace('__businessunitIds__', triggerGlobalActionResult.result.response).replace('__roles__', this.rolesToAdd);
                            } else {
                                tempTeamFetchXML = fetchXML.replace('__businessunitIds__', triggerGlobalActionResult.result.response);
                            }
                           
                            api.fetchEntities('teams', tempTeamFetchXML, processResult => {
                                if (processResult.hasError()) {
                                    Ui.showError(processResult.errorMessage, null, null);
                                } else {
                                    if (processResult?.result?.length > 0) {
                                        if (processResult.hasError()) {
                                            Ui.showError(processResult.errorMessage, null, null);
                                        } else {
                                            this.teamFetchXml = '<filter type=\'or\'>';
                                            if (processResult?.result?.length > 0) {
                                                for (const team of processResult.result) {
                                                    this.teamFetchXml += '<condition attribute=\'teamid\' operator=\'eq\' value=\'' + team.teamid + '\'/>';
                                                }
                                            }
                                            if (!this.isNullOrEmpty(this.defaultTeam)) {
                                                this.teamFetchXml += '<condition attribute=\'teamid\' operator=\'eq\' value=\'' + this.defaultTeam + '\'/>';
                                            } this.teamFetchXml += '</filter>';
                                        }
                                    } else if (!this.isNullOrEmpty(this.defaultTeam)) {
                                        this.teamFetchXml = '<filter type=\'or\'>';
                                        this.teamFetchXml += '<condition attribute=\'teamid\' operator=\'eq\' value=\'' + this.defaultTeam + '\'/>';
                                        this.teamFetchXml += '</filter>';
                                    }
                                }
                            });
                        }
                    });
                } catch (e) {
                    console.error(e);
                }
            }
        }

        private async formNotificationLogic(): Promise<void> {
            const owner: any = this.attribute.getValue(this.headerOwnerFieldName, this.attribute.getValue(this.ownerIdFieldName, null));
            const user: any = this.attribute.getValue(this.headerAssignedToFieldName, this.attribute.getValue(this.assignedToFieldName, null));
            if (owner != null) {
                const resultTeam = await Xrm.WebApi.retrieveRecord('team', owner.id, '?$select=_hs_centre_value,hs_enddate');
                if (!this.isNullOrEmpty(resultTeam) && !this.isNullOrEmpty(resultTeam.hs_enddate)) {
                    this.form.setNotification('The Assigned Team is inactive. Please ensure the correct details have been entered before saving', XrmEnum.FormNotificationLevel.Warning, 'inactiveTeam');
                } else {
                    this.form.clearNotification('inactiveTeam');
                }
                if (user != null) {
                    const isAssignedToInTeam = await this.isUserInTeam(owner.id, user.id);
                    if (!isAssignedToInTeam) {
                        this.form.setNotification('The Assigned To user is not a member of the Assigned Team. Please update before these details before saving', XrmEnum.FormNotificationLevel.Error, 'isAssignedToInTeam');
                        this.getControl(this.headerAssignedToFieldName)?.addNotification({
                            messages: ['User is not a member of the assigned team'],
                            notificationLevel: 'ERROR',
                            uniqueId: 'isAssignedToInTeam'
                        });
                    } else {
                        this.form.clearNotification('isAssignedToInTeam');
                        this.getControl(this.headerAssignedToFieldName)?.clearNotification('isAssignedToInTeam');
                    }
                }
            }
        }

        private async isUserInTeam(teamId: string, userId: string): Promise<boolean> {
            const teamMembershipQuery = `?$select=systemuserid&$filter=(teamid eq ${teamId} and systemuserid eq ${userId})`;
            const result = await Xrm.WebApi.retrieveMultipleRecords('teammembership', teamMembershipQuery);
            if (result?.entities?.length > 0) return true;
            else return false;
        }
    }

    // eslint-disable-next-line @typescript-eslint/naming-convention
    export const Activity = new ActivityFormBase();
}