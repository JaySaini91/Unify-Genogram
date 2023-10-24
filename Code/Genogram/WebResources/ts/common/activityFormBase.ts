// eslint-disable-next-line @typescript-eslint/no-unused-vars
module Unify.Common {
    /**
     * Activity Form Base class to capture Owner (Team), Assigned To, Related Case and Case Type.
     */
    export class ActivityFormBase extends Unify.Common.CrmEntityForm {
        private assignedToFetchXml: string = '';
        protected regardingFieldName: string = 'regardingobjectid';
        protected headerOwnerFieldName: string = 'header_ownerid';
        protected ownerIdFieldName: string = 'ownerid';
        protected headerAssignedToFieldName: string = 'header_hs_assignedto';
        protected assignedToFieldName: string = 'hs_assignedto';
        protected activityStatusFieldName: string = 'statecode';
        protected relatedCaseFieldName: string = 'hs_relatedcaseid';
        protected caseTypeRefFieldName: string = 'hs_casetyperef';
        protected caseTypeEntityLogicalName: string = 'hs_casetype';
        private openStatusCode: number = 0;
        private scheduledStatusCode: number = 3;

        protected onFormLoaded(): void {
        }

        /**
         * To initialise OwnerId (Team), Assigned To, Related Case and Case Type from Regarding
         */
        protected onActivityFormBaseLoaded(): void {
            this.addOnChangeEventHandler(this.regardingFieldName, this.regardingChanged.bind(this));
            this.getControl(this.headerOwnerFieldName)?.setEntityTypes(['team']);
            this.getControl(this.ownerIdFieldName)?.setEntityTypes(['team']);
            this.addOnChangeEventHandler(this.ownerIdFieldName, this.initialiseUserIds.bind(this));
            this.assignedToFetchXml = '<filter type=\'or\'> <condition attribute=\'systemuserid\' operator=\'eq-userid\' /></filter>';
            this.attribute.getControl(this.assignedToFieldName)?.addPreSearch(this.addPreSearchToAssignedTo.bind(this));
            this.attribute.getControl(this.headerAssignedToFieldName)?.addPreSearch(this.addPreSearchToAssignedTo.bind(this));
            if (this.form.isCreate()) {
                this.regardingChanged();
                this.clearTeamDefaultValue();
                this.initialiseAssignedTo();
            }
            this.initialiseUserIds();
        }

        /** 
         *  Fetch OwnerId (Team), Related Case and Case Type from Regarding
         */
        private regardingChanged(): void {
            const regarding: any = this.attribute.getValue(this.regardingFieldName, null);
            const statecode: number = this.attribute.getValue(this.activityStatusFieldName, null);
            if (statecode === this.openStatusCode || (this.formContext.data.entity.getEntityName() === "appointment" && statecode === this.scheduledStatusCode)) {
                if (regarding !== null) {
                    const entityType: string = regarding.entityType;
                    const id: string = regarding.id;
                    this.fetchOwner(id, entityType);
                    this.attribute.fetchRelatedCase(id, entityType, this.relatedCaseFieldName, this.caseTypeRefFieldName, this.caseTypeEntityLogicalName);
                }
            }
        }

        private clearTeamDefaultValue() {
            this.attribute.clearValue(this.ownerIdFieldName);
        }

        private addPreSearchToAssignedTo(assignedTo : string): void {
            this.attribute.getControl(this.assignedToFieldName)?.addCustomFilter(this.assignedToFetchXml);
            this.attribute.getControl(this.headerAssignedToFieldName)?.addCustomFilter(this.assignedToFetchXml);
        }

        private initialiseAssignedTo(): void {
            this.attribute.setLookupValue(this.assignedToFieldName, this.userId, this.userName, 'systemuser');
        }

        /** 
         *  Prepare Assigned To fetch with team members (User Ids) of selected OwnerId (team)
         */
        private initialiseUserIds(): void {
            const ownerId: any = this.attribute.getValue(this.ownerIdFieldName, null);
            let fetchTeamUsers: string = '';
            if (ownerId?.entityType === 'team') {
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
                    if (processResult.hasError()) {
                        Ui.showError(processResult.errorMessage, null, null);
                    } else {
                        if (processResult?.result?.length > 0) {
                            this.assignedToFetchXml = '<filter type=\'or\'>';
                            for (var result of processResult.result) {
                                this.assignedToFetchXml += '<condition attribute=\'systemuserid\' operator=\'eq\' value=\'' + result.systemuserid + '\'/>';
                            }
                            this.assignedToFetchXml += `<condition attribute='systemuserid' operator='eq-userid'/>
                                                            </filter>`;
                        }
                    }
                });
            } else {
                this.assignedToFetchXml = `<filter type='or'>
                                           <condition attribute='systemuserid' operator='eq-userid'/>
                                           </filter>`;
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
                }, function (error) {
                    Unify.Common.Ui.showError(error);
                });
        }
    }

    // eslint-disable-next-line @typescript-eslint/naming-convention
    export const Activity = new ActivityFormBase();
}