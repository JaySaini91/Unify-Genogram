import * as CONSTANTS from "../utils/constants.js";
import { DataProvider } from "../dataprovider.service"
import * as graphlib from "@dagrejs/graphlib";
const mentalCondition = (record) => record["hs_healthrecordtype@OData.Community.Display.V1.FormattedValue"] === "Mental Health Condition"
const medicalCondition = (record) => record["hs_healthrecordtype@OData.Community.Display.V1.FormattedValue"] === "Medical Condition" && !(record["hs_medicalconditiontype"] === 717710002)
const alcoholDrugAbuseCondition = (record) => record["hs_healthrecordtype@OData.Community.Display.V1.FormattedValue"] === "Medical Condition" && (record["hs_medicalconditiontype"] === 717710002)

export class UnifyCRMODataProvider extends DataProvider {

    constructor(loadSettings) {
        super(loadSettings)
        this.loadSettings = loadSettings;
    }

    getGraphDataAsJSON() {
        var graph_json = graphlib.json.write(this.loadSettings.graph);
        return graph_json;
    }
    //method to return the string
    async readData(personID) {

        if (!this.loadSettings.clientSettings.hasPersonId()) {
            this.loadSettings.personID = await this.getPersonID(this.loadSettings.clientSettings[CONSTANTS.CLIENT_SETTING_CONTACT_ID]);
            console.debug("Person ID retrived as=" + this.loadSettings.personID);
        }

        //var personEndpoint = "https://unify-sit11.api.crm6.dynamics.com/api/data/v9.1/contacts?$filter=(hs_personid%20eq%20%27"+this.loadSettings.personID+"%27)";
        var personEndpoint = this.loadSettings.clientSettings.get(CONSTANTS.CLIENT_SETTING_API_BASE_URL) + "/contacts?$filter=(hs_personid%20eq%20%27" + this.loadSettings.personID + "%27)&$expand=hs_contact_hs_healthrecord_Person($select=hs_medicalconditiontype,hs_healthrecordtype,hs_name,statuscode,hs_startdate,hs_enddate)";

        var dataset = await this.callAPI(personEndpoint);
        var personObj = this.getPersonDetailsFromResponse(dataset);
        this.addGraphNode(personObj);
        await this.getPersonRelationships(personObj, 0); // Current level is sent as 0
        console.debug(this.loadSettings.graph.nodes())
        console.debug(this.loadSettings.graph.edges())
        console.debug(JSON.stringify(graphlib.json.write(this.loadSettings.graph)))

        /// return null;
    }

    /* Moved to Data Provider Class*/
    addGraphNode_dep(personObj) {
        var graph = this.loadSettings.graph;
        graph.setNode(personObj.personID, personObj);
    }

    /* Moved to Data Provider Class*/
    addGraphEdge_dep(sourcePersonObj, targetPersonObj, rel) {

        var graph = this.loadSettings.graph;
        graph.setEdge(sourcePersonObj.personID, targetPersonObj.personID, rel);
    }

    /* Moved to Data Provider Class*/
    getPersonDetailsFromResponse(dataset) {
        var personObj = new Object();
        var jsonResponse = JSON.parse(dataset);
        personObj.fullName = jsonResponse.value[0].fullname
        personObj.contactID = jsonResponse.value[0].contactid;
        this.loadSettings.contactID = jsonResponse.value[0].contactid;
        personObj.personID = jsonResponse.value[0].hs_personid;
        /*Add Sex* */
        personObj.sexType = jsonResponse.value[0].hs_sexassignedatbirth;
        personObj.sexText = jsonResponse.value[0]["hs_sexassignedatbirth@OData.Community.Display.V1.FormattedValue"];

        /* Add Gender Identities */
        personObj.genderIdentityTypes = (jsonResponse.value[0].hs_genderidentities) ? [jsonResponse.value[0].hs_genderidentities] : [];
        //        personObj.genderIdentities = (jsonResponse.value[0]["hs_genderidentities@OData.Community.Display.V1.FormattedValue"])?jsonResponse.value[0]["hs_genderidentities@OData.Community.Display.V1.FormattedValue"]:[] ;
        personObj.genderIdentities = (jsonResponse.value[0]["hs_genderref@OData.Community.Display.V1.FormattedValue"]) ? [jsonResponse.value[0]["hs_genderref@OData.Community.Display.V1.FormattedValue"]] : [];

        /*Add Death */
        personObj.passed = jsonResponse.value[0].hs_personpassed; // true false
        personObj.culturalbackground = jsonResponse.value[0].hs_culturalbackground; // 717710001 / 717710000 / 717710004 / 717710005
        personObj.culturalbackgroundText = jsonResponse.value[0]["hs_culturalbackground@OData.Community.Display.V1.FormattedValue"];
        personObj.ageverified = jsonResponse.value[0]["_hs_birthdateconfidence_value@OData.Community.Display.V1.FormattedValue"];
        personObj.dob = jsonResponse.value[0]["hs_birthdate@OData.Community.Display.V1.FormattedValue"];
        personObj.age = jsonResponse.value[0]["hs_ageyearscalculated"];
        personObj.address = jsonResponse.value[0]["_hs_primarylinkedaddress_value@OData.Community.Display.V1.FormattedValue"];
        personObj.casemanager = jsonResponse.value[0]["_hs_casemanager_value@OData.Community.Display.V1.FormattedValue"];
        personObj.religion = jsonResponse.value[0]["hs_religion"];
        personObj.ethnicity = jsonResponse.value[0]["hs_ethnicitytext"];
        personObj.religion = jsonResponse.value[0]["_hs_religionref_value@OData.Community.Display.V1.FormattedValue"];
        personObj.relationshipstatus = jsonResponse.value[0]["familystatuscode@OData.Community.Display.V1.FormattedValue"];

        personObj.unbornchilddetails = jsonResponse.value[0]["hs_unbornchilddetails"];
        /**Capture status only if the unborn child details toggle is enabled */
        if (personObj.unbornchilddetails) personObj.unbornchildstatus = jsonResponse.value[0]["hs_unbornchildstatus@OData.Community.Display.V1.FormattedValue"];

        /**Extract health conditions */
        personObj.medicalconditions = [];
        // const mentalCondition = (record) =>  record["hs_healthrecordtype@OData.Community.Display.V1.FormattedValue"] === "Mental Health Condition"
        // const medicalCondition = (record) =>  record["hs_healthrecordtype@OData.Community.Display.V1.FormattedValue"] === "Medical Condition" && !(record["hs_medicalconditiontype"] === 717710002)
        // const alcoholDrugAbuseCondition = (record) =>  record["hs_healthrecordtype@OData.Community.Display.V1.FormattedValue"] === "Medical Condition" && (record["hs_medicalconditiontype"] === 717710002)

        // 7177710002 = Alcohol/drug/substance dependence - medical intervention required

        if (jsonResponse.value[0].hs_contact_hs_healthrecord_Person) {

            if (jsonResponse.value[0].hs_contact_hs_healthrecord_Person.some(mentalCondition)) {
                personObj.mentalillness = true;
                personObj.medicalconditions.push("mentalcondition");
            }

            if
                (jsonResponse.value[0].hs_contact_hs_healthrecord_Person.some(medicalCondition)) {
                personObj.physicalillness = true
                personObj.medicalconditions.push("physicalcondition");
            }

            if (jsonResponse.value[0].hs_contact_hs_healthrecord_Person.some(alcoholDrugAbuseCondition)) {
                personObj.alcoholanddrugabuse = true;
                personObj.medicalconditions.push("alcoholdrugabusecondition");
            }


        }


        if (personObj.personID) personObj.personID = personObj.personID.trim();
        return personObj;
        // alert(jsonResponse.value)
    }


    

    async getPersonRelationships(personObj, currentLevel) {
        var contactID = personObj.contactID;
        if (currentLevel >= this.loadSettings.level) // Recursion exit
        {
            console.debug("Recursion level exit: Target=" + this.loadSettings.level + " Current= " + currentLevel);
            return;
        }
        if (this.loadSettings._person_rel_read_check[contactID]) {
            console.debug("Contact details for = " + contactID + "have already been retrived, hence exiting");
            return;
        }

        //var relationshipUrlString = "https://unify-sit11.api.crm6.dynamics.com/api/data/v9.1/hs_involvedpersons?$filter=(hs_Person/contactid%20eq%20"+contactID+")";
        //var relationshipUrlString = "https://unify-sit11.api.crm6.dynamics.com/api/data/v9.1/connections?$filter=((record1id_contact/contactid%20eq%20"+contactID+") and (record2objecttypecode eq 2) and (statecode eq 0))&$expand=record2id_contact($select=hs_personid,hs_age, fullname, hs_birthdate, hs_persontype, hs_culturalbackground, hs_ethnicitytext, hs_sexassignedatbirth,hs_personpassed, _hs_birthdateconfidence_value,hs_estimatedageyrs,_hs_primarylinkedaddress_value,_hs_casemanager_value,hs_religion)";

        var relationshipUrlString = this.loadSettings.clientSettings.get(CONSTANTS.CLIENT_SETTING_API_BASE_URL) + "/connections?$filter=((record1id_contact/contactid%20eq%20" + contactID + ") and ((record2objecttypecode eq 1) or (record2objecttypecode eq 2)) and (statecode eq 0))&$expand=record2id_contact($select=hs_personid,hs_age, fullname, hs_birthdate, hs_persontype, hs_culturalbackground, hs_ethnicitytext, hs_sexassignedatbirth,hs_genderidentities,hs_genderref,hs_personpassed, _hs_birthdateconfidence_value,hs_ageyearscalculated,_hs_primarylinkedaddress_value,_hs_casemanager_value,_hs_religionref_value, familystatuscode, hs_unbornchildstatus, hs_unbornchilddetails;$expand=hs_contact_hs_healthrecord_Person($select=hs_medicalconditiontype,hs_healthrecordtype,hs_name,statuscode,hs_startdate,hs_enddate))";

        var dataset = await this.callAPI(relationshipUrlString); // Move the lines below to .then function()
        // Check for API response
        this.loadSettings._person_rel_read_check[contactID] = true; // This is to mark that the relationship for this person have already been retrived.
        await this.parsePersonRelationshipsResponse2(personObj, dataset, currentLevel);
        return null;


    }


    /* Now deprecated.
    */
    async parsePersonRelationshipsResponse_deprecated(fromPersonObj, dataset, currentLevel) {
        var jsonResponse = JSON.parse(dataset);
        //jsonResponse.value.forEach(rel => 
        fromPersonObj.expanded = true;
        for (var i = 0; i < jsonResponse.value.length; i++) { // Loop  through relationships
            var rel = jsonResponse.value[i];
            var ecomaplevel = rel["hs_ecomaplevel"]; // Deprecated
            var ecomaplevelfrom = rel["hs_ecomaplevelfrom@OData.Community.Display.V1.FormattedValue"]; // hs_ecomaplevelfrom@OData.Community.Display.V1.FormattedValue = "Level 2"
            var ecomapleveltocomments = rel["hs_ecomapleveltocomments"];
            var ecomaplevelto = rel["hs_ecomaplevelto@OData.Community.Display.V1.FormattedValue"];
            var relationshipDescription = rel["description"];            
            console.log(rel._hs_involvementrole_value, rel.hs_name);
            var toPersonObj = new Object();
            toPersonObj.fullName = rel.record2id_contact.fullname;
            toPersonObj.relationship_id = rel["_record2roleid_value"];
            toPersonObj.relationshipName = rel["_record2roleid_value@OData.Community.Display.V1.FormattedValue"]
            toPersonObj.contactID = rel.record2id_contact.contactid;
            toPersonObj.personID = rel.record2id_contact.hs_personid;
            toPersonObj.sexType = rel.record2id_contact.hs_sexassignedatbirth;
            toPersonObj.sexText = rel.record2id_contact["hs_sexassignedatbirth@OData.Community.Display.V1.FormattedValue"];
            toPersonObj.passed = rel.record2id_contact.hs_personpassed;
            toPersonObj.genderIdentityTypes = (rel.record2id_contact.hs_genderidentities) ? [rel.record2id_contact.hs_genderidentities] : [];
            toPersonObj.genderIdentities = (rel.record2id_contact["hs_genderref@OData.Community.Display.V1.FormattedValue"]) ? [rel.record2id_contact["hs_genderref@OData.Community.Display.V1.FormattedValue"]] : [];
            toPersonObj.culturalbackground = rel.record2id_contact.hs_culturalbackground; // 717710001 / 717710000 / 717710004 / 717710005
            toPersonObj.culturalbackgroundText = rel.record2id_contact["hs_culturalbackground@OData.Community.Display.V1.FormattedValue"];
            toPersonObj.ageverified = rel.record2id_contact["_hs_birthdateconfidence_value@OData.Community.Display.V1.FormattedValue"];
            toPersonObj.dob = rel.record2id_contact["hs_birthdate@OData.Community.Display.V1.FormattedValue"];
            toPersonObj.age = rel.record2id_contact["hs_ageyearscalculated"];
            toPersonObj.address = rel.record2id_contact["_hs_primarylinkedaddress_value@OData.Community.Display.V1.FormattedValue"];
            toPersonObj.casemanager = rel.record2id_contact["_hs_casemanager_value@OData.Community.Display.V1.FormattedValue"];
            toPersonObj.religion = rel.record2id_contact["hs_religion"];
            toPersonObj.ethnicity = rel.record2id_contact["hs_ethnicitytext"];
            toPersonObj.religion = rel.record2id_contact["_hs_religionref_value@OData.Community.Display.V1.FormattedValue"];
            toPersonObj.relationshipstatus = rel.record2id_contact["familystatuscode@OData.Community.Display.V1.FormattedValue"];
            toPersonObj.medicalconditions = [];
            if (rel.record2id_contact.hs_contact_hs_healthrecord_Person) {

                if (rel.record2id_contact.hs_contact_hs_healthrecord_Person.some(mentalCondition)) {
                    toPersonObj.mentalillness = true;
                    toPersonObj.medicalconditions.push("mentalcondition");
                }

                if
                    (rel.record2id_contact.hs_contact_hs_healthrecord_Person.some(medicalCondition)) {
                    toPersonObj.physicalillness = true
                    toPersonObj.medicalconditions.push("physicalcondition");
                }

                if (rel.record2id_contact.hs_contact_hs_healthrecord_Person.some(alcoholDrugAbuseCondition)) {
                    toPersonObj.alcoholanddrugabuse = true;
                    toPersonObj.medicalconditions.push("alcoholdrugabusecondition");
                }


            }

            /**
             * Unborn child details
             *  "hs_unbornchildstatus@OData.Community.Display.V1.FormattedValue": "Unborn",
                "hs_unbornchildstatus": 717710000,
             */
            toPersonObj.unbornchilddetails = rel.record2id_contact["hs_unbornchilddetails"];
            /**Capture status only if the unborn child details toggle is enabled */
            if (toPersonObj.unbornchilddetails) toPersonObj.unbornchildstatus = rel.record2id_contact["hs_unbornchildstatus@OData.Community.Display.V1.FormattedValue"];


            if (toPersonObj.personID) toPersonObj.personID = toPersonObj.personID.trim();
            this.addGraphNode(toPersonObj);
            console.log("Add graph node = " + toPersonObj.personID)
            this.addGraphEdge(fromPersonObj, toPersonObj, toPersonObj.relationshipName, ecomaplevel)
            console.log("add edge " + fromPersonObj.personID + " " + toPersonObj.personID)
            // Now put this object in the graphlib instance
            await this.getPersonRelationships(toPersonObj, currentLevel + 1) // Recursion trigger

        }
        //);

    }

    async parsePersonRelationshipsResponse2(fromPersonObj, dataset, currentLevel) {
        var jsonResponse = JSON.parse(dataset);
        //jsonResponse.value.forEach(rel => 
        fromPersonObj.expanded = true;
        for (var i = 0; i < jsonResponse.value.length; i++) { // Loop  through relationships
            var rel = jsonResponse.value[i];
            var ecomaplevel = rel["hs_ecomaplevel"];
            var ecomaplevelfrom = rel["hs_ecomaplevelfrom"]; // hs_ecomaplevelfrom@OData.Community.Display.V1.FormattedValue = "Level 2"
            var ecomapleveltocomments = rel["hs_ecomapleveltocomments"];
            var ecomaplevelto = rel["hs_ecomaplevelto"];
            var relationshipDescription = rel["description"];          
            console.log(rel._hs_involvementrole_value, rel.hs_name);
            var toPersonObj = new Object();

            var connectionObjectType = rel["record2objecttypecode"];
            if(connectionObjectType == CONSTANTS.CONNECTION_OBJECT_TYPE.PERSON){
                var toPersonObj = this.createTargetPersonObjectFromRelationship(rel)
                this.addGraphNode(toPersonObj);
                console.log("Add graph node = " + toPersonObj.personID)
                this.addGraphEdge(fromPersonObj, toPersonObj, toPersonObj.relationshipName, ecomaplevelto, ecomapleveltocomments)
                console.log("add edge " + fromPersonObj.personID + " " + toPersonObj.personID)
                // Now put this object in the graphlib instance
                await this.getPersonRelationships(toPersonObj, currentLevel + 1) // Recursion trigger
            }
            else if(connectionObjectType == CONSTANTS.CONNECTION_OBJECT_TYPE.ORGANIZATION){
                var toOrganizationObj = this.createTargetOrganizationObjectFromRelationship(rel);
                this.addGraphNode(toOrganizationObj);
                console.log("Added Organization as graph node" + toOrganizationObj.fullName);
                this.addGraphEdge(fromPersonObj,toOrganizationObj,toOrganizationObj.relationshipName,ecomaplevelto, ecomapleveltocomments);

            }
            
           
          
        }
        //);

    }
    
    deriveGenogramFriendlyRelationshipName(relationshipName, sexType){
        const FATHER_MAP = ['Father',
            'Father - Aboriginal kin & Torres Strait Islander custom',
            'Father - Aboriginal kinship',
            'Father - Torres Strait Islander custom',
            'Father/Mother',
            'Father/Mother - Aboriginal kin & Torres Strait Islander custom',
            'Father/Mother - Aboriginal kinship',
            'Father/Mother - Torres Strait Islander custom',
            'Parent',
            //'Stepfather',
            //'Stepfather/Stepmother'
        ];

        const MOTHER_MAP = ['Mother',
            'Mother - Aboriginal kin & Torres Strait Islander custom',
            'Mother - Aboriginal kinship',
            'Mother - Torres Strait Islander custom',
            'Father/Mother',
            'Father/Mother - Aboriginal kin & Torres Strait Islander custom',
            'Father/Mother - Aboriginal kinship',
            'Father/Mother - Torres Strait Islander custom',
            'Parent',
            //'Stepmother',
            //'Stepfather/Stepmother'
           
            
        ];

        const SON_MAP = ['Son',
            'Son - Aboriginal kin & Torres Strait Islander custom',
            'Son - Aboriginal kinship',
            'Son - Torres Strait Islander custom',
            'Daughter/Son',
            'Daughter/Son - Aboriginal kin & Torres Strait Islander custom',
            'Daughter/Son - Aboriginal kinship',
            'Daughter/Son - Torres Strait Islander custom',
            //'Stepson',
            'Child'
            
        ];

        const DAUGHTER_MAP = ['Daughter',
            'Daughter - Aboriginal kin & Torres Strait Islander custom',
            'Daughter - Aboriginal kinship',
            'Daughter - Torres Strait Islander custom',
            'Daughter/Son',
            'Daughter/Son - Aboriginal kin & Torres Strait Islander custom',
            'Daughter/Son - Aboriginal kinship',
            'Daughter/Son - Torres Strait Islander custom',
            //'Stepdaughter',
            'Child'
        ];

        const HUSBAND_MAP = ['Husband',
            'De facto',
            'Partner',
            'Spouse/Partner',
            'Ex-partner'
           
        ];

        const WIFE_MAP = ['Wife',
            'De facto',
            'Partner',
            'Spouse/Partner',
            'Sibling'
        ];

        const BROTHER_MAP = ['Brother',
            'Brother/Sister',
            //'Stepbrother/Stepsister',
            'Half-brother',
            'Half-brother/Half-sister'
           
        ];

        const SISTER_MAP = ['Sister',
            'Brother/Sister',
            //'Stepbrother/Stepsister',
            'Half-sister',
            'Half-brother/Half-sister'
        ];


        var genogramFriendlyRelationShipName = relationshipName;
      
        if(FATHER_MAP.includes(relationshipName)) {
            genogramFriendlyRelationShipName = 'Father'
        } else if(MOTHER_MAP.includes(relationshipName)){
            genogramFriendlyRelationShipName = 'Mother'
        } else if(SON_MAP.includes(relationshipName)){
            genogramFriendlyRelationShipName = 'Son'
        } else if(DAUGHTER_MAP.includes(relationshipName)){
            genogramFriendlyRelationShipName = 'Daughter'
        } else if(HUSBAND_MAP.includes(relationshipName)){
            genogramFriendlyRelationShipName = 'Husband'
        } else if(WIFE_MAP.includes(relationshipName)){
            genogramFriendlyRelationShipName = 'Wife'
        } else if(BROTHER_MAP.includes(relationshipName)){
            genogramFriendlyRelationShipName = 'Brother'
        } else if(SISTER_MAP.includes(relationshipName)){
            genogramFriendlyRelationShipName = 'Sister'
        }

        console.debug (`Mapped relationship for ${relationshipName} is ${genogramFriendlyRelationShipName}`);
        return genogramFriendlyRelationShipName;


    }

    createTargetPersonObjectFromRelationship(rel){

            var toPersonObj = new Object();
            toPersonObj.fullName = rel.record2id_contact.fullname;
            toPersonObj.sexType = rel.record2id_contact.hs_sexassignedatbirth;
            toPersonObj.sexText = rel.record2id_contact["hs_sexassignedatbirth@OData.Community.Display.V1.FormattedValue"];
            toPersonObj.relationship_id = rel["_record2roleid_value"];
            toPersonObj.relationshipName = rel["_record2roleid_value@OData.Community.Display.V1.FormattedValue"];
            toPersonObj.mappedRelationshipName = this.deriveGenogramFriendlyRelationshipName(toPersonObj.relationshipName, toPersonObj.sexText )
            //var ecomaplevel = rel["hs_ecomaplevel"];
            toPersonObj.contactID = rel.record2id_contact.contactid;
            toPersonObj.personID = rel.record2id_contact.hs_personid;
           
            toPersonObj.passed = rel.record2id_contact.hs_personpassed;
            toPersonObj.genderIdentityTypes = (rel.record2id_contact.hs_genderidentities) ? [rel.record2id_contact.hs_genderidentities] : [];
            toPersonObj.genderIdentities = (rel.record2id_contact["hs_genderref@OData.Community.Display.V1.FormattedValue"]) ? [rel.record2id_contact["hs_genderref@OData.Community.Display.V1.FormattedValue"]] : [];
            toPersonObj.culturalbackground = rel.record2id_contact.hs_culturalbackground; // 717710001 / 717710000 / 717710004 / 717710005
            toPersonObj.culturalbackgroundText = rel.record2id_contact["hs_culturalbackground@OData.Community.Display.V1.FormattedValue"];
            toPersonObj.ageverified = rel.record2id_contact["_hs_birthdateconfidence_value@OData.Community.Display.V1.FormattedValue"];
            toPersonObj.dob = rel.record2id_contact["hs_birthdate@OData.Community.Display.V1.FormattedValue"];
            toPersonObj.age = rel.record2id_contact["hs_ageyearscalculated"];
            toPersonObj.address = rel.record2id_contact["_hs_primarylinkedaddress_value@OData.Community.Display.V1.FormattedValue"];
            toPersonObj.casemanager = rel.record2id_contact["_hs_casemanager_value@OData.Community.Display.V1.FormattedValue"];
            toPersonObj.religion = rel.record2id_contact["hs_religion"];
            toPersonObj.ethnicity = rel.record2id_contact["hs_ethnicitytext"];
            toPersonObj.religion = rel.record2id_contact["_hs_religionref_value@OData.Community.Display.V1.FormattedValue"];
            toPersonObj.relationshipstatus = rel.record2id_contact["familystatuscode@OData.Community.Display.V1.FormattedValue"];
            toPersonObj.medicalconditions = [];
            if (rel.record2id_contact.hs_contact_hs_healthrecord_Person) {

                if (rel.record2id_contact.hs_contact_hs_healthrecord_Person.some(mentalCondition)) {
                    toPersonObj.mentalillness = true;
                    toPersonObj.medicalconditions.push("mentalcondition");
                }

                if
                    (rel.record2id_contact.hs_contact_hs_healthrecord_Person.some(medicalCondition)) {
                    toPersonObj.physicalillness = true
                    toPersonObj.medicalconditions.push("physicalcondition");
                }

                if (rel.record2id_contact.hs_contact_hs_healthrecord_Person.some(alcoholDrugAbuseCondition)) {
                    toPersonObj.alcoholanddrugabuse = true;
                    toPersonObj.medicalconditions.push("alcoholdrugabusecondition");
                }


            }

            /**
             * Unborn child details
             *  "hs_unbornchildstatus@OData.Community.Display.V1.FormattedValue": "Unborn",
                "hs_unbornchildstatus": 717710000,
             */
            toPersonObj.unbornchilddetails = rel.record2id_contact["hs_unbornchilddetails"];
            /**Capture status only if the unborn child details toggle is enabled */
            if (toPersonObj.unbornchilddetails) toPersonObj.unbornchildstatus = rel.record2id_contact["hs_unbornchildstatus@OData.Community.Display.V1.FormattedValue"];


            if (toPersonObj.personID) toPersonObj.personID = toPersonObj.personID.trim();
            return toPersonObj;

    }

    createTargetOrganizationObjectFromRelationship(rel){

        var toOrganizationObj = new Object();
        toOrganizationObj.objectType = CONSTANTS.CONNECTION_OBJECT_TYPE.ORGANIZATION; // 1 = Organization
        toOrganizationObj.fullName = rel["_record2id_value@OData.Community.Display.V1.FormattedValue"];
        toOrganizationObj.relationship_id = rel["_record2roleid_value"];
        toOrganizationObj.relationshipName = rel["_record2roleid_value@OData.Community.Display.V1.FormattedValue"]
        var ecomaplevel = rel["hs_ecomaplevel"];
        toOrganizationObj.orgID = rel["_record2id_value"];
        toOrganizationObj.personID = rel["_record2id_value"]; // Temporary solution needs to be corrected.
        toOrganizationObj.genderIdentityTypes = []
        toOrganizationObj.genderIdentities = []
        if (toOrganizationObj.personID) toOrganizationObj.personID = toOrganizationObj.personID.trim();
        return toOrganizationObj ;

    }

    


}