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
        protected headerCaseManagerFieldName: string = 'header_hs_casemanager';
        protected caseManagerFieldName: string = 'hs_casemanager';
        private caseManagerFetchXml = '<filter type=\'or\'><condition attribute=\'systemuserid\' operator=\'eq\' value=\'' + this.emptyGuidId + '\'/></filter>';
        protected caseType: string = 'hs_casetyperef';
        private teamFetchXml: string = '';
        private rolesToAdd: string = '';
        private defaultTeam: string = '';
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
            this.addOnChangeEventHandler(this.ownerIdFieldName, this.getUserFetchXml.bind(this, false));
            this.addOnChangeEventHandler(this.caseType, this.caseTypeChanged.bind(this));
            this.attribute.getControl(this.headerOwnerFieldName)?.addPreSearch(this.addPreSearchToOwner.bind(this));
            this.attribute.getControl(this.ownerIdFieldName)?.addPreSearch(this.addPreSearchToOwner.bind(this));
            const headerCaseManager = this.attribute.getControl(this.headerCaseManagerFieldName);
            headerCaseManager?.addPreSearch(this.addPreSearchToCaseManager.bind(this));
            const caseManager = this.attribute.getControl(this.caseManagerFieldName);
            caseManager?.addPreSearch(this.addPreSearchToCaseManager.bind(this));
            if (this.form.isCreate()) {
                this.clearTeamDefaultValue();
            }
            this.getUserFetchXml(true);
        }

        /**
         *  Fetch  Team and apply assign to filter based on related case
         */

        private addPreSearchToCaseManager(): void {
            this.attribute.getControl(this.headerCaseManagerFieldName)?.addCustomFilter(this.caseManagerFetchXml);
            this.attribute.getControl(this.caseManagerFieldName)?.addCustomFilter(this.caseManagerFetchXml);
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
            }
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

        private clearTeamDefaultValue() {
            this.attribute.clearValue(this.ownerIdFieldName);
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
            const ownerId: any = this.attribute.getValue(this.headerOwnerFieldName, this.attribute.getValue(this.ownerIdFieldName, null));
            const userId: any = this.attribute.getValue(this.headerCaseManagerFieldName, this.attribute.getValue(this.caseManagerFieldName, null));

            if (!isOnload) {
                if (ownerId?.id != null && userId?.id != null) {
                    const isInTeam = await this.isUserInTeam(ownerId.id, userId.id);
                    if (!isInTeam) {
                        this.attribute.clearValue(this.headerCaseManagerFieldName);
                        this.attribute.clearValue(this.caseManagerFieldName);
                    }
                }
            }
           
            this.caseManagerFetchXml = '<filter type=\'or\'><condition attribute=\'systemuserid\' operator=\'eq\' value=\'' + this.emptyGuidId + '\'/></filter>';
            const casetypeId: any = this.attribute.getValue(this.caseType, null);
            let fetchTeamUsers: string = '';
            if (ownerId?.entityType === 'team' && casetypeId != null) {
                const caseTypeResult = await Xrm.WebApi.retrieveRecord('hs_casetype', casetypeId.id, '?$select=hs_caseassignableuserroles,hs_caseentityschemaname');

                if (caseTypeResult != null) {
                    const rolesName = caseTypeResult.hs_caseassignableuserroles;
                    if (!this.isNullOrEmpty(rolesName)) {
                        const rolesArray = rolesName.split(';');
                        this.rolesToAdd = rolesArray.map(role => `<value>${role}</value>`).join('\n');
                    }
                }

                const result = await Xrm.WebApi.retrieveMultipleRecords('hs_recordfetchconfiguration', '?$select=hs_fetchxml&$filter=hs_name eq \'fetchusersbyteamwithspecificroles\'');
                if (result?.entities?.length > 0) {
                    const fetchXML: string = result.entities[0].hs_fetchxml;
                    if (!this.isNullOrEmpty(this.rolesToAdd) && fetchXML.includes('__roles__')) {
                        fetchTeamUsers = fetchXML.replace('__teamid__', ownerId.id).replace('__roles__', this.rolesToAdd);
                    } else {
                        fetchTeamUsers = fetchXML.replace('__teamid__', ownerId.id);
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
                                this.caseManagerFetchXml = '<filter type=\'or\'>';
                                if (processResult?.result?.length > 0) {
                                    for (const user of processResult.result) {
                                        this.caseManagerFetchXml += '<condition attribute=\'systemuserid\' operator=\'eq\' value=\'' + user.systemuserid + '\'/>';
                                    }
                                }
                                this.caseManagerFetchXml += '</filter>';
                            }
                        }
                    }
                });
            }
        }

        /**
         *  Prepare fetch XML to get the teams
         */
        private async getTeamFetchXml(): Promise<void> {
            let fetchXML = '';
            const userId = Xrm.Utility.getGlobalContext().userSettings.userId.replace('{', '').replace('}', '');
            let businessunitid: any = null;
            
            const casetypeId: any = this.attribute.getValue(this.caseType, null);
            if (casetypeId != null) {
                const caseTypeResult = await Xrm.WebApi.retrieveRecord('hs_casetype', casetypeId.id, '?$select=hs_caseassignableuserroles,hs_caseentityschemaname');
                
                if (caseTypeResult != null) {
                    const rolesName = caseTypeResult.hs_caseassignableuserroles;
                    if (!this.isNullOrEmpty(rolesName)) {
                        const rolesArray = rolesName.split(';');
                        this.rolesToAdd = rolesArray.map(role => `<value>${role}</value>`).join('\n');
                    }
                }
            }
            const result = await Xrm.WebApi.retrieveMultipleRecords('hs_recordfetchconfiguration', '?$select=hs_fetchxml&$filter=hs_name eq \'fetchteamsbybusinessUnitforForm\'');
            if (result?.entities.length > 0) {
                fetchXML = result.entities[0].hs_fetchxml;
            }
            const resultuser = await Xrm.WebApi.online.retrieveRecord('systemuser', userId, '?$select=fullname,_hs_defaultteam_value,_businessunitid_value');
            if (resultuser != null) {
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
                                this.teamFetchXml = fetchXML.replace('__businessunitIds__', triggerGlobalActionResult.result.response).replace('__roles__', this.rolesToAdd);
                            } else {
                                this.teamFetchXml = fetchXML.replace('__businessunitIds__', triggerGlobalActionResult.result.response);
                            }
                        }
                    });
                } catch (e) {
                    console.error(e);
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
    export const UnifyCaseBase = new UnifyCaseFormBase();
}