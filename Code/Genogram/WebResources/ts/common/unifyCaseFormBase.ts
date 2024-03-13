// eslint-disable-next-line @typescript-eslint/no-unused-vars
module Unify.Common {
    /**
     * Primary Entity Form Base class to capture Related Case and Case Type.
     */
    export class UnifyCaseFormBase extends Unify.Common.CrmEntityForm {
        private emptyGuidId: string = '00000000-0000-0000-0000-000000000000';
        protected activityStatusFieldName: string = 'statecode';
        protected headerOwnerFieldName: string = 'header_ownerid';
        protected ownerIdFieldName: string = 'ownerid';
        protected headerAssignedToFieldName: string = 'header_hs_assignedto';
        protected caseSupervisorFieldName: string = 'hs_casesupervisor';
        protected assignedToFieldName: string = 'hs_assignedto';
        protected centreFieldName: string = 'hs_centre';
        private assignedToFetchXml = '<filter type=\'or\'> <condition attribute=\'systemuserid\' operator=\'eq-userid\' /></filter>';
        private caseSupervisorFetchXml = '<filter type=\'or\'><condition attribute=\'systemuserid\' operator=\'eq\' value=\'' + this.emptyGuidId + '\'/></filter>';
        protected caseType: string = 'hs_casetyperef';
        private teamFetchXml: string = '<filter type=\'or\'><condition attribute=\'teamid\' operator=\'eq\' value=\'' + this.emptyGuidId + '\'/></filter>';
        private rolesToAdd: string = '';
        private superVisorRolesToAdd: string = '';
        private defaultTeam: string = '';
        private defaultTeamName: string = '';
        private defaultCentre: string = '';
        private defaultCentreName: string = '';
        private defaultSupervisor: string = '';
        private defaultSupervisorName: string = '';
        private caseTypesForResponsibilities: { key: string, value: string }[] = [
            { key: 'Intake', value: '07b4daaf-5ee2-ed11-8847-000d3a6ad3e8' },
            { key: 'Investigation & Assessment', value: '1519ebb2-5ee2-ed11-8847-000d3a6a9fe3' },
            { key: 'Standard of Care', value: '29539d00-4616-ee11-9cbe-000d3a6a9fe3' }
        ];

        static caseTypePcfConfigId = 'UnifyCase.CaseType.Lookup';

        protected onFormLoaded(): void {
        }

        /**
         * To initialise Related Case and Case Type from Regarding
         */
        protected async onUnifyCaseFormBaseLoaded(): Promise<void> {
            this.getControl(this.headerOwnerFieldName)?.setEntityTypes(['team']);
            this.getControl(this.ownerIdFieldName)?.setEntityTypes(['team']);
            Xrm.Utility.showProgressIndicator('loading...');
            await this.getTeamFetchXml();
            Xrm.Utility.closeProgressIndicator();
            this.addOnChangeEventHandler(this.ownerIdFieldName, this.teamChanged.bind(this, false));
            this.addOnChangeEventHandler(this.caseType, this.caseTypeChanged.bind(this));
            this.attribute.getControl(this.headerOwnerFieldName)?.addPreSearch(this.addPreSearchToOwner.bind(this));
            this.attribute.getControl(this.ownerIdFieldName)?.addPreSearch(this.addPreSearchToOwner.bind(this));
            const headerassignedTo = this.attribute.getControl(this.headerAssignedToFieldName);
            headerassignedTo?.addPreSearch(this.addPreSearchToassignedTo.bind(this));
            const assignedTo = this.attribute.getControl(this.assignedToFieldName);
            assignedTo?.addPreSearch(this.addPreSearchToassignedTo.bind(this));
            const caseSupervisor = this.attribute.getControl(this.caseSupervisorFieldName);
            caseSupervisor?.addPreSearch(this.addPreSearchToCaseSupervisor.bind(this));
            this.addOnChangeEventHandler(this.assignedToFieldName, this.formNotificationLogic.bind(this));
            this.attribute.readonly(this.caseSupervisorFieldName, true);
            if (this.form.isCreate()) {
                this.formContext.data.entity.addOnPostSave(this.onSave);
                this.clearTeamDefaultValue();
                this.initialiseFields();
            } else {
                this.attribute.setToRequired(this.headerAssignedToFieldName);
                this.attribute.setToRequired(this.assignedToFieldName);
                this.attribute.readonly(this.headerOwnerFieldName, true);
                this.attribute.readonly(this.centreFieldName, true);
                this.formNotificationLogic();
            }
            this.getUserFetchXml(true);
            await this.setCaseSuperVisorReadonly();
           
        }

        private onSave(context: any) {
            var isSucess = context.getEventArgs().getIsSaveSuccess();
            if (isSucess == true) {
                const formContext = context.getFormContext();
                const owner: any = formContext.getControl('header_ownerid');
                const centre: any = formContext.getControl('hs_centre');
                const assignedTo: any = formContext.getAttribute('hs_assignedto');
                owner?.setDisabled(true);
                centre?.setDisabled(true);
                assignedTo?.setRequiredLevel('required');
            }
        }

        private clearTeamDefaultValue() {
            this.attribute.clearValue(this.ownerIdFieldName);
            this.attribute.clearValue(this.headerOwnerFieldName);
        }

        private async setCaseSuperVisorReadonly() {
           
            if (this.hasAdminRole() || await this.hasRolesById(this.cfrRoleIdCaseSuperVisor)) {
                this.attribute.readonly(this.caseSupervisorFieldName, false);
            } 
        }

        /**
         *  Fetch  Team and apply assign to filter based on related case
         */

        private addPreSearchToassignedTo(): void {
            this.attribute.getControl(this.headerAssignedToFieldName)?.addCustomFilter(this.assignedToFetchXml);
            this.attribute.getControl(this.assignedToFieldName)?.addCustomFilter(this.assignedToFetchXml);
        }

        private addPreSearchToCaseSupervisor(): void {
            this.attribute.getControl(this.caseSupervisorFieldName)?.addCustomFilter(this.caseSupervisorFetchXml);
        }

        /**
         * Triggers only for the new forms when the case type is changed
         * This function changes the subgrid of the Relevant Parties with Responsibility Column if the Case Type is Intake, I & A or SOC
         */
        private caseTypeChanged(): void {
            if (this.form.isCreate) {
                const caseTypeSelected = this.attribute.getLookupId(this.caseType);
                if (caseTypeSelected) {
                    this.showHideSubgirdViewForResponsibility(caseTypeSelected);
                }
                this.attribute.fireOnChange(this.ownerIdFieldName);
            }
        }

        private async teamChanged(isOnload: boolean): Promise<void> {
            if (this.form.isCreate) {
                const owner: any = this.attribute.getValue(this.headerOwnerFieldName, this.attribute.getValue(this.ownerIdFieldName, null));
                if (owner != null) {
                    await this.fetchTeamDetail(owner.id);
                    this.attribute.clearValue(this.centreFieldName);
                    this.attribute.clearValue(this.caseSupervisorFieldName);
                    if (!Utils.isNullOrEmpty(this.defaultCentre)) {
                        this.attribute.setLookupValue(this.centreFieldName, this.defaultCentre, this.defaultCentreName, 'hs_centre');
                    }
                    if (!Utils.isNullOrEmpty(this.caseSupervisorFieldName)) {
                        this.attribute.setLookupValue(this.caseSupervisorFieldName, this.defaultSupervisor, this.defaultSupervisorName, 'systemuser');
                    }
                }
                this.getUserFetchXml(isOnload);
            }
        }

        private initialiseFields(): void {
            this.attribute.setLookupValue(this.assignedToFieldName, this.userId, this.userName, 'systemuser');
            if (!Utils.isNullOrEmpty(this.defaultTeam)) {
                this.attribute.setLookupValue(this.ownerIdFieldName, this.defaultTeam, this.defaultTeamName, 'team');
            } if (!Utils.isNullOrEmpty(this.defaultCentre)) {
                this.attribute.setLookupValue(this.centreFieldName, this.defaultCentre, this.defaultCentreName, 'hs_centre');
            } if (!Utils.isNullOrEmpty(this.defaultSupervisor)) {
                this.attribute.setLookupValue(this.caseSupervisorFieldName, this.defaultSupervisor, this.defaultSupervisorName, 'systemuser');
            }
            this.attribute.fireOnChange(this.ownerIdFieldName);
        }

        /**
         * This function changes the subgrid of the Relevant Parties with Responsibility Column if the Case Type is Intake, I & A or SOC
         * @param caseType - The selected Case Type
         */
        public showHideSubgirdViewForResponsibility(caseType: string): void {
            if (caseType) {
                for (const ct of this.caseTypesForResponsibilities) {
                    if (ct.value === caseType) {
                        this.showHideSubgridView('subgrid_relevant_people', 'c5456543-ae13-ee11-9cbe-000d3a6ad3e8', 'Active Relevant Parties with Responsibility');
                    }
                }
            }
        }

        private addPreSearchToOwner(): void {
            this.attribute.getControl(this.headerOwnerFieldName)?.addCustomFilter(this.teamFetchXml, 'team');
        }

        /**
         * A common function which shows a view in a subgrid view collection
         * @param subgridName
         * @param viewId
         * @param viewName
         */
        public showHideSubgridView(subgridName: string, viewId: string, viewName: string): void {
            const viewSelector = this.getControl(subgridName).getViewSelector();
            const projectTemplateView = {
                entityType: 1039,
                id: viewId,
                name: viewName
            };
            viewSelector.setCurrentView(projectTemplateView);
        }

        /**
         *  Prepare Assigned To fetch with team members (User Ids) of selected OwnerId (team)
         */
        private async getUserFetchXml(isOnload: boolean): Promise<void> {
            const owner: any = this.attribute.getValue(this.headerOwnerFieldName, this.attribute.getValue(this.ownerIdFieldName, null));
            const user: any = this.attribute.getValue(this.headerAssignedToFieldName, this.attribute.getValue(this.assignedToFieldName, null));

            if (!isOnload) {
                if (owner?.id != null && user?.id != null) {
                    const isInTeam = await this.userInTeam(owner.id, user.id);
                    if (!isInTeam) {
                        this.attribute.clearValue(this.headerAssignedToFieldName);
                        this.attribute.clearValue(this.assignedToFieldName);
                        this.formNotificationLogic();
                    }
                }
            }

            this.assignedToFetchXml = '<filter type=\'or\'><condition attribute=\'systemuserid\' operator=\'eq\' value=\'' + this.emptyGuidId + '\'/></filter>';
            let fetchTeamUsers: string = '';
            if (owner?.entityType === 'team') {
                const result = await Xrm.WebApi.retrieveMultipleRecords('hs_recordfetchconfiguration', '?$select=hs_fetchxml&$filter=hs_name eq \'fetchusersbyteam\'');
                if (result?.entities?.length > 0) {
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
                            if (processResult.hasError()) {
                                Ui.showError(processResult.errorMessage, null, null);
                            } else {
                                this.assignedToFetchXml = '<filter type=\'or\'>';
                                if (processResult?.result?.length > 0) {
                                    for (const user of processResult.result) {
                                        this.assignedToFetchXml += '<condition attribute=\'systemuserid\' operator=\'eq\' value=\'' + user.systemuserid + '\'/>';
                                    }
                                    this.assignedToFetchXml += '</filter>';
                                }
                            }
                        }
                    }
                });

                this.fetchCaseSupervisorXml(owner.id);
            } else {
                this.assignedToFetchXml = `<filter type='or'>
                                           <condition attribute='systemuserid' operator='eq-userid'/>
                                           </filter>`;
            }
        }

        /**
         *  Prepare fetch XML to get the teams
         */
        private async getTeamFetchXml(): Promise<void> {
            let fetchXML = '';
            let tempTeamFetchXML = '';
            const userId = Xrm.Utility.getGlobalContext().userSettings.userId.replace('{', '').replace('}', '');
            let businessunitid: any = null;

            const casetypeId: any = this.attribute.getValue(this.caseType, null);
            if (casetypeId != null) {
                const caseTypeResult = await Xrm.WebApi.retrieveRecord('hs_casetype', casetypeId.id, '?$select=hs_caseassignableuserroles,hs_casesupervisorsecurityrole,hs_caseentityschemaname');

                if (caseTypeResult != null) {
                    const rolesName = caseTypeResult.hs_caseassignableuserroles;
                    if (!this.isNullOrEmpty(rolesName)) {
                        const rolesArray = rolesName.split(';');
                        this.rolesToAdd = rolesArray.map(role => `<value>${role}</value>`).join('\n');
                    }
                }
            }
            if (this.isNullOrEmpty(this.rolesToAdd)) {
                const rolesName = 'CFR - Case Manager';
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
                this.defaultTeamName = resultuser['_hs_defaultteam_value@OData.Community.Display.V1.FormattedValue'];
                businessunitid = resultuser._businessunitid_value;
            }
            await this.fetchTeamDetail(this.defaultTeam);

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
                    });
                } catch (e) {
                    console.error(e);
                }
            }
        }

        private async fetchCaseSupervisorXml(teamId: any) {
            let fetchCaseSupervisorUsers: string = '';
            let teamAdmin = '';
            const resultTeam = await Xrm.WebApi.retrieveRecord('team', teamId, '?$select=_hs_centre_value,_administratorid_value');
            if (!this.isNullOrEmpty(resultTeam)) {
                teamAdmin = resultTeam._administratorid_value; // Lookup
            }
            const fetchcasesupervisorbyteam = await Xrm.WebApi.retrieveMultipleRecords('hs_recordfetchconfiguration', '?$select=hs_fetchxml&$filter=hs_name eq \'fetchcasesupervisorbyteam\'');
            if (fetchcasesupervisorbyteam?.entities?.length > 0) {
                const fetchXML: string = fetchcasesupervisorbyteam.entities[0].hs_fetchxml;
                if (!this.isNullOrEmpty(fetchXML)) {
                    try {
                        if (fetchXML.includes('__teamid__') && !this.isNullOrEmpty(this.superVisorRolesToAdd)) {
                            fetchCaseSupervisorUsers = fetchXML.replace('__teamid__', teamId).replace('__roles__', this.superVisorRolesToAdd);
                        } else {
                            fetchCaseSupervisorUsers = fetchXML.replace('__teamid__', teamId);
                        }

                        const xrmDataService = new Unify.Common.XrmDataService();
                        xrmDataService.fetchEntities('systemusers', fetchCaseSupervisorUsers, processResult => {
                            if (processResult.hasError()) {
                                Ui.showError(processResult.errorMessage, null, null);
                            } else {
                                if (processResult?.result?.length > 0) {
                                    if (processResult.hasError()) {
                                        Ui.showError(processResult.errorMessage, null, null);
                                    } else {
                                        this.caseSupervisorFetchXml = '<filter type=\'or\'>';
                                        if (processResult?.result?.length > 0) {
                                            for (const user of processResult.result) {
                                                this.caseSupervisorFetchXml += '<condition attribute=\'systemuserid\' operator=\'eq\' value=\'' + user.systemuserid + '\'/>';
                                            }
                                        }
                                        if (!this.isNullOrEmpty(teamAdmin)) {
                                            this.caseSupervisorFetchXml += '<condition attribute=\'systemuserid\' operator=\'eq\' value=\'' + teamAdmin + '\'/>';
                                        } this.caseSupervisorFetchXml += '</filter>';
                                    }
                                } else {
                                    this.caseSupervisorFetchXml = '<filter type=\'or\'>';
                                    this.caseSupervisorFetchXml += '<condition attribute=\'systemuserid\' operator=\'eq\' value=\'' + teamAdmin + '\'/>';
                                    this.caseSupervisorFetchXml += '</filter>';
                                }
                            }
                        });
                    } catch (e) {
                        console.error(e);
                    }
                }
            }
        }

        private async fetchTeamDetail(ownerId: string) {
            if (!this.isNullOrEmpty(ownerId)) {
                const resultTeam = await Xrm.WebApi.retrieveRecord('team', ownerId, '?$select=_hs_centre_value,_administratorid_value');
                if (!this.isNullOrEmpty(resultTeam)) {
                    this.defaultCentre = resultTeam._hs_centre_value; // Lookup
                    this.defaultCentreName = resultTeam['_hs_centre_value@OData.Community.Display.V1.FormattedValue'];
                    this.defaultSupervisor = resultTeam._administratorid_value; // Lookup
                    this.defaultSupervisorName = resultTeam['_administratorid_value@OData.Community.Display.V1.FormattedValue'];
                }
            }
        }

        private async formNotificationLogic(): Promise<void> {
            const owner: any = this.attribute.getValue(this.headerOwnerFieldName, this.attribute.getValue(this.ownerIdFieldName, null));
            const centre: any = this.attribute.getValue(this.centreFieldName, null);
            const user: any = this.attribute.getValue(this.headerAssignedToFieldName, this.attribute.getValue(this.assignedToFieldName, null));
            if (owner != null) {
                const resultTeam = await Xrm.WebApi.retrieveRecord('team', owner.id, '?$select=_hs_centre_value,hs_enddate');
                if (!this.isNullOrEmpty(resultTeam) && !this.isNullOrEmpty(resultTeam.hs_enddate)) {
                    this.form.setNotification('The Assigned Team is inactive. Please ensure the correct details have been entered before saving', XrmEnum.FormNotificationLevel.Warning, 'inactiveTeam');
                } else {
                    this.form.clearNotification('inactiveTeam');
                }
                if (user != null) {
                    const isAssignedToInTeam = await this.userInTeam(owner.id, user.id);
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

            if (centre != null) {
                const resultcentre = await Xrm.WebApi.retrieveRecord('hs_centre', centre.id, '?$select=statecode');
                if (!this.isNullOrEmpty(resultcentre) && resultcentre.statecode === 1) {
                    this.form.setNotification('The Assigned Team is in an Inactive Centre. Please ensure the correct details have been entered before saving', XrmEnum.FormNotificationLevel.Warning, 'inactiveCentre');
                } else {
                    this.form.clearNotification('inactiveCentre');
                }
            }
        }
    }

    // eslint-disable-next-line @typescript-eslint/naming-convention
    export const UnifyCaseBase = new UnifyCaseFormBase();
}