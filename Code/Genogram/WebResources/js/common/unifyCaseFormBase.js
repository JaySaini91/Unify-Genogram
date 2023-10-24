var Unify;
(function (Unify) {
    var Common;
    (function (Common) {
        class UnifyCaseFormBase extends Unify.Common.CrmEntityForm {
            constructor() {
                super(...arguments);
                this.emptyGuidId = '00000000-0000-0000-0000-000000000000';
                this.activityStatusFieldName = 'statecode';
                this.headerOwnerFieldName = 'header_ownerid';
                this.ownerIdFieldName = 'ownerid';
                this.headerCaseManagerFieldName = 'header_hs_casemanager';
                this.caseManagerFieldName = 'hs_casemanager';
                this.caseManagerFetchXml = '<filter type=\'or\'><condition attribute=\'systemuserid\' operator=\'eq\' value=\'' + this.emptyGuidId + '\'/></filter>';
                this.caseType = 'hs_casetyperef';
                this.teamFetchXml = '';
                this.rolesToAdd = '';
                this.defaultTeam = '';
                this.caseTypesForResponsibilities = [
                    { key: 'Intake', value: '07b4daaf-5ee2-ed11-8847-000d3a6ad3e8' },
                    { key: 'Investigation & Assessment', value: '1519ebb2-5ee2-ed11-8847-000d3a6a9fe3' },
                    { key: 'Standard of Care', value: '29539d00-4616-ee11-9cbe-000d3a6a9fe3' }
                ];
            }
            onFormLoaded() {
            }
            async onUnifyCaseFormBaseLoaded() {
                var _a, _b, _c, _d;
                (_a = this.getControl(this.headerOwnerFieldName)) === null || _a === void 0 ? void 0 : _a.setEntityTypes(['team']);
                (_b = this.getControl(this.ownerIdFieldName)) === null || _b === void 0 ? void 0 : _b.setEntityTypes(['team']);
                Xrm.Utility.showProgressIndicator('loading...');
                await this.getTeamFetchXml();
                Xrm.Utility.closeProgressIndicator();
                this.addOnChangeEventHandler(this.ownerIdFieldName, this.getUserFetchXml.bind(this, false));
                this.addOnChangeEventHandler(this.caseType, this.caseTypeChanged.bind(this));
                (_c = this.attribute.getControl(this.headerOwnerFieldName)) === null || _c === void 0 ? void 0 : _c.addPreSearch(this.addPreSearchToOwner.bind(this));
                (_d = this.attribute.getControl(this.ownerIdFieldName)) === null || _d === void 0 ? void 0 : _d.addPreSearch(this.addPreSearchToOwner.bind(this));
                const headerCaseManager = this.attribute.getControl(this.headerCaseManagerFieldName);
                headerCaseManager === null || headerCaseManager === void 0 ? void 0 : headerCaseManager.addPreSearch(this.addPreSearchToCaseManager.bind(this));
                const caseManager = this.attribute.getControl(this.caseManagerFieldName);
                caseManager === null || caseManager === void 0 ? void 0 : caseManager.addPreSearch(this.addPreSearchToCaseManager.bind(this));
                if (this.form.isCreate()) {
                    this.clearTeamDefaultValue();
                }
                this.getUserFetchXml(true);
            }
            addPreSearchToCaseManager() {
                var _a, _b;
                (_a = this.attribute.getControl(this.headerCaseManagerFieldName)) === null || _a === void 0 ? void 0 : _a.addCustomFilter(this.caseManagerFetchXml);
                (_b = this.attribute.getControl(this.caseManagerFieldName)) === null || _b === void 0 ? void 0 : _b.addCustomFilter(this.caseManagerFetchXml);
            }
            caseTypeChanged() {
                if (this.form.isCreate) {
                    const caseTypeSelected = this.attribute.getLookupId(this.caseType);
                    if (caseTypeSelected) {
                        this.showHideSubgirdViewForResponsibility(caseTypeSelected);
                    }
                }
            }
            showHideSubgirdViewForResponsibility(caseType) {
                if (caseType) {
                    for (const ct of this.caseTypesForResponsibilities) {
                        if (ct.value === caseType) {
                            this.showHideSubgridView('subgrid_relevant_people', 'c5456543-ae13-ee11-9cbe-000d3a6ad3e8', 'Active Relevant Parties with Responsibility');
                        }
                    }
                }
            }
            addPreSearchToOwner() {
                var _a;
                (_a = this.attribute.getControl(this.headerOwnerFieldName)) === null || _a === void 0 ? void 0 : _a.addCustomFilter(this.teamFetchXml, 'team');
            }
            clearTeamDefaultValue() {
                this.attribute.clearValue(this.ownerIdFieldName);
            }
            showHideSubgridView(subgridName, viewId, viewName) {
                const viewSelector = this.getControl(subgridName).getViewSelector();
                const projectTemplateView = {
                    entityType: 1039,
                    id: viewId,
                    name: viewName
                };
                viewSelector.setCurrentView(projectTemplateView);
            }
            async getUserFetchXml(isOnload) {
                var _a;
                const ownerId = this.attribute.getValue(this.headerOwnerFieldName, this.attribute.getValue(this.ownerIdFieldName, null));
                const userId = this.attribute.getValue(this.headerCaseManagerFieldName, this.attribute.getValue(this.caseManagerFieldName, null));
                if (!isOnload) {
                    if ((ownerId === null || ownerId === void 0 ? void 0 : ownerId.id) != null && (userId === null || userId === void 0 ? void 0 : userId.id) != null) {
                        const isInTeam = await this.isUserInTeam(ownerId.id, userId.id);
                        if (!isInTeam) {
                            this.attribute.clearValue(this.headerCaseManagerFieldName);
                            this.attribute.clearValue(this.caseManagerFieldName);
                        }
                    }
                }
                this.caseManagerFetchXml = '<filter type=\'or\'><condition attribute=\'systemuserid\' operator=\'eq\' value=\'' + this.emptyGuidId + '\'/></filter>';
                const casetypeId = this.attribute.getValue(this.caseType, null);
                let fetchTeamUsers = '';
                if ((ownerId === null || ownerId === void 0 ? void 0 : ownerId.entityType) === 'team' && casetypeId != null) {
                    const caseTypeResult = await Xrm.WebApi.retrieveRecord('hs_casetype', casetypeId.id, '?$select=hs_caseassignableuserroles,hs_caseentityschemaname');
                    if (caseTypeResult != null) {
                        const rolesName = caseTypeResult.hs_caseassignableuserroles;
                        if (!this.isNullOrEmpty(rolesName)) {
                            const rolesArray = rolesName.split(';');
                            this.rolesToAdd = rolesArray.map(role => `<value>${role}</value>`).join('\n');
                        }
                    }
                    const result = await Xrm.WebApi.retrieveMultipleRecords('hs_recordfetchconfiguration', '?$select=hs_fetchxml&$filter=hs_name eq \'fetchusersbyteamwithspecificroles\'');
                    if (((_a = result === null || result === void 0 ? void 0 : result.entities) === null || _a === void 0 ? void 0 : _a.length) > 0) {
                        const fetchXML = result.entities[0].hs_fetchxml;
                        if (!this.isNullOrEmpty(this.rolesToAdd) && fetchXML.includes('__roles__')) {
                            fetchTeamUsers = fetchXML.replace('__teamid__', ownerId.id).replace('__roles__', this.rolesToAdd);
                        }
                        else {
                            fetchTeamUsers = fetchXML.replace('__teamid__', ownerId.id);
                        }
                    }
                    const xrmDataService = new Unify.Common.XrmDataService();
                    xrmDataService.fetchEntities('systemusers', fetchTeamUsers, processResult => {
                        var _a, _b;
                        if (processResult.hasError()) {
                            Common.Ui.showError(processResult.errorMessage, null, null);
                        }
                        else {
                            if (((_a = processResult === null || processResult === void 0 ? void 0 : processResult.result) === null || _a === void 0 ? void 0 : _a.length) > 0) {
                                if (processResult.hasError()) {
                                    Common.Ui.showError(processResult.errorMessage, null, null);
                                }
                                else {
                                    this.caseManagerFetchXml = '<filter type=\'or\'>';
                                    if (((_b = processResult === null || processResult === void 0 ? void 0 : processResult.result) === null || _b === void 0 ? void 0 : _b.length) > 0) {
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
            async getTeamFetchXml() {
                let fetchXML = '';
                const userId = Xrm.Utility.getGlobalContext().userSettings.userId.replace('{', '').replace('}', '');
                let businessunitid = null;
                const casetypeId = this.attribute.getValue(this.caseType, null);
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
                if ((result === null || result === void 0 ? void 0 : result.entities.length) > 0) {
                    fetchXML = result.entities[0].hs_fetchxml;
                }
                const resultuser = await Xrm.WebApi.online.retrieveRecord('systemuser', userId, '?$select=fullname,_hs_defaultteam_value,_businessunitid_value');
                if (resultuser != null) {
                    this.defaultTeam = resultuser._hs_defaultteam_value;
                    businessunitid = resultuser._businessunitid_value;
                }
                if (!this.isNullOrEmpty(fetchXML)) {
                    try {
                        const requestParameter = {};
                        const request = {
                            BusinessUnitId: businessunitid,
                            Depth: '5'
                        };
                        const api = new Common.XrmDataService();
                        requestParameter.Target = JSON.stringify(request);
                        api.triggerGlobalAction('hs_gethierarchicalbusinessunits', requestParameter, (triggerGlobalActionResult) => {
                            var _a;
                            if (triggerGlobalActionResult.hasError()) {
                                Unify.Common.Ui.showError('Failed to retrive businessunits.', (_confirmed, _paramValues) => undefined, null);
                            }
                            if ((triggerGlobalActionResult === null || triggerGlobalActionResult === void 0 ? void 0 : triggerGlobalActionResult.result.response) != null && ((_a = triggerGlobalActionResult === null || triggerGlobalActionResult === void 0 ? void 0 : triggerGlobalActionResult.result) === null || _a === void 0 ? void 0 : _a.response) !== '') {
                                if (fetchXML.includes('__roles__') && !this.isNullOrEmpty(this.rolesToAdd)) {
                                    this.teamFetchXml = fetchXML.replace('__businessunitIds__', triggerGlobalActionResult.result.response).replace('__roles__', this.rolesToAdd);
                                }
                                else {
                                    this.teamFetchXml = fetchXML.replace('__businessunitIds__', triggerGlobalActionResult.result.response);
                                }
                            }
                        });
                    }
                    catch (e) {
                        console.error(e);
                    }
                }
            }
            async isUserInTeam(teamId, userId) {
                var _a;
                const teamMembershipQuery = `?$select=systemuserid&$filter=(teamid eq ${teamId} and systemuserid eq ${userId})`;
                const result = await Xrm.WebApi.retrieveMultipleRecords('teammembership', teamMembershipQuery);
                if (((_a = result === null || result === void 0 ? void 0 : result.entities) === null || _a === void 0 ? void 0 : _a.length) > 0)
                    return true;
                else
                    return false;
            }
        }
        UnifyCaseFormBase.caseTypePcfConfigId = 'UnifyCase.CaseType.Lookup';
        Common.UnifyCaseFormBase = UnifyCaseFormBase;
        Common.UnifyCaseBase = new UnifyCaseFormBase();
    })(Common = Unify.Common || (Unify.Common = {}));
})(Unify || (Unify = {}));
