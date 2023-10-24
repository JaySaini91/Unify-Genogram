var Unify;
(function (Unify) {
    var Common;
    (function (Common) {
        class ActivityFormBase extends Unify.Common.CrmEntityForm {
            constructor() {
                super(...arguments);
                this.assignedToFetchXml = '';
                this.regardingFieldName = 'regardingobjectid';
                this.headerOwnerFieldName = 'header_ownerid';
                this.ownerIdFieldName = 'ownerid';
                this.headerAssignedToFieldName = 'header_hs_assignedto';
                this.assignedToFieldName = 'hs_assignedto';
                this.activityStatusFieldName = 'statecode';
                this.relatedCaseFieldName = 'hs_relatedcaseid';
                this.caseTypeRefFieldName = 'hs_casetyperef';
                this.caseTypeEntityLogicalName = 'hs_casetype';
                this.openStatusCode = 0;
                this.scheduledStatusCode = 3;
            }
            onFormLoaded() {
            }
            onActivityFormBaseLoaded() {
                var _a, _b, _c, _d;
                this.addOnChangeEventHandler(this.regardingFieldName, this.regardingChanged.bind(this));
                (_a = this.getControl(this.headerOwnerFieldName)) === null || _a === void 0 ? void 0 : _a.setEntityTypes(['team']);
                (_b = this.getControl(this.ownerIdFieldName)) === null || _b === void 0 ? void 0 : _b.setEntityTypes(['team']);
                this.addOnChangeEventHandler(this.ownerIdFieldName, this.initialiseUserIds.bind(this));
                this.assignedToFetchXml = '<filter type=\'or\'> <condition attribute=\'systemuserid\' operator=\'eq-userid\' /></filter>';
                (_c = this.attribute.getControl(this.assignedToFieldName)) === null || _c === void 0 ? void 0 : _c.addPreSearch(this.addPreSearchToAssignedTo.bind(this));
                (_d = this.attribute.getControl(this.headerAssignedToFieldName)) === null || _d === void 0 ? void 0 : _d.addPreSearch(this.addPreSearchToAssignedTo.bind(this));
                if (this.form.isCreate()) {
                    this.regardingChanged();
                    this.clearTeamDefaultValue();
                    this.initialiseAssignedTo();
                }
                this.initialiseUserIds();
            }
            regardingChanged() {
                const regarding = this.attribute.getValue(this.regardingFieldName, null);
                const statecode = this.attribute.getValue(this.activityStatusFieldName, null);
                if (statecode === this.openStatusCode || (this.formContext.data.entity.getEntityName() === "appointment" && statecode === this.scheduledStatusCode)) {
                    if (regarding !== null) {
                        const entityType = regarding.entityType;
                        const id = regarding.id;
                        this.fetchOwner(id, entityType);
                        this.attribute.fetchRelatedCase(id, entityType, this.relatedCaseFieldName, this.caseTypeRefFieldName, this.caseTypeEntityLogicalName);
                    }
                }
            }
            clearTeamDefaultValue() {
                this.attribute.clearValue(this.ownerIdFieldName);
            }
            addPreSearchToAssignedTo(assignedTo) {
                var _a, _b;
                (_a = this.attribute.getControl(this.assignedToFieldName)) === null || _a === void 0 ? void 0 : _a.addCustomFilter(this.assignedToFetchXml);
                (_b = this.attribute.getControl(this.headerAssignedToFieldName)) === null || _b === void 0 ? void 0 : _b.addCustomFilter(this.assignedToFetchXml);
            }
            initialiseAssignedTo() {
                this.attribute.setLookupValue(this.assignedToFieldName, this.userId, this.userName, 'systemuser');
            }
            initialiseUserIds() {
                const ownerId = this.attribute.getValue(this.ownerIdFieldName, null);
                let fetchTeamUsers = '';
                if ((ownerId === null || ownerId === void 0 ? void 0 : ownerId.entityType) === 'team') {
                    fetchTeamUsers = `<fetch>
                                    <entity name="systemuser">
                                    <attribute name="fullname" />
                                    <attribute name="systemuserid" />
                                    <filter />
                                    <filter>
                                        <condition entityname="teammembership" attribute="teamid" operator="eq" value="` + ownerId.id + `" />
                                    </filter>
                                    <link-entity name="teammembership" from="systemuserid" to="systemuserid" />
                                    </entity>
                                </fetch>`;
                    const xrmDataService = new Unify.Common.XrmDataService();
                    xrmDataService.fetchEntities('systemusers', fetchTeamUsers, processResult => {
                        var _a;
                        if (processResult.hasError()) {
                            Common.Ui.showError(processResult.errorMessage, null, null);
                        }
                        else {
                            if (((_a = processResult === null || processResult === void 0 ? void 0 : processResult.result) === null || _a === void 0 ? void 0 : _a.length) > 0) {
                                this.assignedToFetchXml = '<filter type=\'or\'>';
                                for (var result of processResult.result) {
                                    this.assignedToFetchXml += '<condition attribute=\'systemuserid\' operator=\'eq\' value=\'' + result.systemuserid + '\'/>';
                                }
                                this.assignedToFetchXml += `<condition attribute='systemuserid' operator='eq-userid'/>
                                                            </filter>`;
                            }
                        }
                    });
                }
                else {
                    this.assignedToFetchXml = `<filter type='or'>
                                           <condition attribute='systemuserid' operator='eq-userid'/>
                                           </filter>`;
                }
            }
            fetchOwner(entityId, entityType) {
                const api = new Common.XrmDataService();
                Xrm.Utility.getEntityMetadata(entityType)
                    .then((result) => {
                    const entitySetName = result.EntitySetName;
                    const query = entitySetName + '?$select=ownerid&$filter=(' + entityType + 'id eq \'' + entityId + '\')&$expand=owningteam($select=teamid,name)';
                    api.queryEntities(query, processResult => {
                        if (processResult.hasError()) {
                            Common.Ui.showError(processResult.errorMessage, null, null);
                        }
                        else {
                            if (processResult.result.entities != null && processResult.result.entities.length > 0) {
                                const ownerTeam = processResult.result.entities[0].owningteam;
                                if (ownerTeam != null) {
                                    const teamId = ownerTeam.teamid;
                                    const teamName = ownerTeam.name;
                                    this.attribute.setLookupValue(this.ownerIdFieldName, teamId, teamName, 'team');
                                    this.attribute.fireOnChange(this.ownerIdFieldName);
                                }
                            }
                        }
                    });
                }, function (error) {
                    Unify.Common.Ui.showError(error);
                });
            }
        }
        Common.ActivityFormBase = ActivityFormBase;
        Common.Activity = new ActivityFormBase();
    })(Common = Unify.Common || (Unify.Common = {}));
})(Unify || (Unify = {}));
