import { execute, retrieveMultiple, WebApiConfig } from 'dataverse-webapi';
import * as CONSTANTS from "./utils/constants.js";

export class DataProvider {
    constructor(loadSettings) {

        this.loadSettings = loadSettings;
        this.apicalls = 0;
    }
    //method to return the string
    async readData(dataset) {
        return null;
    }

    async callAPI(urlString) {

        if (location.hostname.indexOf("crm6.dynamics.com") > 0) {
            console.debug("executing in dynamics")
            var entityLogicalName = (urlString.indexOf("connections") > 0) ? "connection" : "contact"; // Temporary fix.
            //var responseText = await  this.callXRMAPI(urlString, entityLogicalName) ;
            var queryString = urlString.split(entityLogicalName + "s").pop();
            console.debug("urlstring = " + urlString + " \n entityLogicalName = " + entityLogicalName + " \n querystring = " + queryString);
            const req = await window.parent.Xrm.WebApi.retrieveMultipleRecords(entityLogicalName, queryString);
            console.debug("Retrived successfully using CRM authentication");

            return JSON.stringify({ "value": req.entities });

        }
        else {
            console.debug("executing in local setup");
        }
        var req = new XMLHttpRequest();
        if (!urlString)
            urlString = "https://unify-genopoc.api.crm6.dynamics.com/api/data/v9.1/contacts?$filter=(hs_personid%20eq%20%279308043U%27)"

        this.apicalls++;
        req.open("GET", urlString, false); // true will make a sync call.
        console.debug("API Calls Count =" + this.apicalls);
        req.setRequestHeader("OData-MaxVersion", "4.0");
        req.setRequestHeader("OData-Version", "4.0");
        req.setRequestHeader("Accept", "application/json");
        req.setRequestHeader("Content-Type", "application/json; charset=utf-8");
        //req.setRequestHeader("Content-Type", "application/json; charset=utf-8");
        req.setRequestHeader("Prefer", 'odata.include-annotations="OData.Community.Display.V1.FormattedValue"');
        req.setRequestHeader("Authorization", this.loadSettings.authenticator.getToken());
        req.onreadystatechange = function () {
            if (this.readyState === 4) {
                req.onreadystatechange = null;
                if (this.status === 200) {
                    var a = 1;
                } else {

                }
            }
        };
        //req.send(JSON.stringify(entity));
        req.send();
        //alert(req.responseText) // Comment in prod
        return req.responseText;

    }

    /**
     * This is not used. Should ne removed.
     * 
     * @param {*} urlString 
     * @param {*} entityLogicalName 
     * @returns 
     */
    async callXRMAPI(urlString, entityLogicalName) {

        //if(!entityLogicalName)        entityLogicalName = "connections" ;
        var queryString = urlString.split(entityLogicalName).pop();
        console.debug("urlstring = " + urlString + " \n entityLogicalName = " + entityLogicalName + " \n querystring = " + queryString);
        //const config = new WebApiConfig('9.1');
        //const req = await retrieveMultiple(config, entityLogicalName,  queryString);

        const req = await window.parent.Xrm.WebApi.retrieveMultipleRecords(entityLogicalName, queryString);
        console.debug("Retrived successfully");
        return req.responseText;

    }

    /* Returns the personID from CRM
    */
    async getPersonID(contactID) {
        var apiResponse = ""

        if (this.loadSettings.clientSettings[CONSTANTS.CLIENT_SETTING_LOAD_TYPE] == CONSTANTS.LOAD_TYPE_STAND_ALONE) {
            var apiUrl = this.loadSettings.clientSettings.get(CONSTANTS.CLIENT_SETTING_API_BASE_URL) + "/contacts(" + contactID + ")?$select=hs_personid";
            var response = await this.callAPI(apiUrl);
            console.debug("Get person id response =" + response);
            // apiResponse = response.responseText;
            var jsonResponse = JSON.parse(response);

            return jsonResponse.hs_personid;
        }

        if (this.loadSettings.clientSettings[CONSTANTS.CLIENT_SETTING_LOAD_TYPE] != CONSTANTS.LOAD_TYPE_STAND_ALONE) {
            const req = await window.parent.Xrm.WebApi.retrieveRecord("contact", contactID);
            console.debug("Retrived successfully using CRM authentication");
            return req.hs_personid;
            //return JSON.stringify({"value":req.entities});
        }

        return null;

    }

    /** Gets the genogram version information */
    async getGenogramVersionInformation(genogramVersionID) {

        var apiResponse = ""

        if (this.loadSettings.clientSettings[CONSTANTS.CLIENT_SETTING_LOAD_TYPE] == CONSTANTS.LOAD_TYPE_STAND_ALONE) {
            var apiUrl = this.loadSettings.clientSettings.get(CONSTANTS.CLIENT_SETTING_API_BASE_URL) + "/hs_genogramversions(" + genogramVersionID + ")";
            var response = await this.callAPI(apiUrl);
            console.debug("Genogram Version Response =" + response);
            // apiResponse = response.responseText;
            var jsonResponse = JSON.parse(response);

            return jsonResponse;
        }

        if (this.loadSettings.clientSettings[CONSTANTS.CLIENT_SETTING_LOAD_TYPE] != CONSTANTS.LOAD_TYPE_STAND_ALONE) {
            const response = await window.parent.Xrm.WebApi.retrieveRecord("hs_genogramversion", genogramVersionID);
            console.debug("Retrived successfully using CRM authentication");
            return response;
            //return JSON.stringify({"value":req.entities});
        }

        return null;


    }

    /** Gets the genogram version information */
    async getAllGenogramVersionForContact(contactId) {



        if (this.loadSettings.clientSettings[CONSTANTS.CLIENT_SETTING_LOAD_TYPE] == CONSTANTS.LOAD_TYPE_STAND_ALONE) {
            var apiUrl = this.loadSettings.clientSettings.get(CONSTANTS.CLIENT_SETTING_API_BASE_URL) + "/hs_genogramversions?$filter=(hs_person/contactid eq " + contactId + ")&$select=hs_genogramversionid";
            var response = await this.callAPI(apiUrl);
            console.debug("Genogram Version Response =" + response);
            // apiResponse = response.responseText;
            var jsonResponse = JSON.parse(response);

            return jsonResponse;
        }

        if (this.loadSettings.clientSettings[CONSTANTS.CLIENT_SETTING_LOAD_TYPE] != CONSTANTS.LOAD_TYPE_STAND_ALONE) {
            var queryString = "?$filter=(hs_person/contactid eq " + contactId + ")&$select=hs_genogramversionid";
            console.debug("calling with CRM authentication queryString = " + queryString);
            const req = await window.parent.Xrm.WebApi.retrieveMultipleRecords("hs_genogramversion", queryString);
            return { "value": req.entities }

        }

        return null;


    }

    /**Gets the latest attached genogram for the person */
    async getLastestGenogram(personID) {

    }

    createGenogramVersion(personId, contactId, imageData, sourceData, comments, objectType, uiCallback) {

        var Sdk = window.Sdk || {};
        Sdk.CreateGenogramVersionRequest = function (personId, contactId, imageData, sourceData, comments, objectType) {
            this.personId = personId;
            this.contactId = contactId;
            this.imageData = imageData;
            this.sourceData = sourceData;
            this.comments = comments;
            this.type = objectType;
        }

        Sdk.CreateGenogramVersionRequest.prototype.getMetadata = function () {
            return {
                boundParameter: null,

                parameterTypes: {
                    "personId": {
                        "typeName": "Edm.String",
                        "structuralProperty": 1
                    },
                    "contactId": {
                        "typeName": "Edm.String",
                        "structuralProperty": 1
                    },
                    "imageData": {
                        "typeName": "Edm.String",
                        "structuralProperty": 1
                    },
                    "sourceData": {
                        "typeName": "Edm.String",
                        "structuralProperty": 1
                    },
                    "comments": {
                        "typeName": "Edm.String",
                        "structuralProperty": 1
                    },
                    "type": {
                        "typeName": "Edm.String",
                        "structuralProperty": 1
                    },

                },
                operationType: 0,
                operationName: "hs_creategenogramversionapi",
            }
        }

        var requestObject = new Sdk.CreateGenogramVersionRequest(personId, contactId, imageData, sourceData, comments, objectType);

        window.parent.Xrm.WebApi.online.execute(requestObject).then(function (response) {
            if (response.ok) {
                console.log("Status: %s %s", response.status, response.statusText);
                if (objectType == CONSTANTS.GENO_VERSION_OBJECT_TYPE_GENOGRAM) {
                    $('.saveGenogramStatusMsg').html('<span style="color:green;">Genogram version saved successfully.</p>');
                    $('#saveGenogramModal').modal('hide');
                } else if (objectType == CONSTANTS.GENO_VERSION_OBJECT_TYPE_ECOMAP) {
                    $('.saveEcomapStatusMsg').html('<span style="color:green;">EcoMap version saved successfully.</p>');
                    $('#saveEchomapModal').modal('hide');
                }

            }
        })
            .catch(function (error) {

                if (objectType == CONSTANTS.GENO_VERSION_OBJECT_TYPE_GENOGRAM) {
                    $('.saveGenogramStatusMsg').html('<span style="color:green;">Error saving Genogram version</p>');
                }
                else if (objectType == CONSTANTS.GENO_VERSION_OBJECT_TYPE_ECOMAP){
                    $('.saveEcomapStatusMsg').html('<span style="color:green;">Error saving EchoMap version</p>');
                }

                console.log(error.message);
                // handle error conditions
            });


    }

    addGraphNode(personObj) {
        var graph = this.loadSettings.graph;
        // check if node exists, incase it does then merge it.
        if (graph.hasNode(personObj.personID)) {
            var checkNode = graph.node(personObj.personID);
            if (checkNode.expanded) {
                personObj.expanded = checkNode.expanded;
            }

            if (checkNode.redacted) {
                personObj.redacted = checkNode.redacted; // retain the redacted flag and the data in genogram
                personObj.redacted_name = personObj.fullName;
                personObj.redacted_dob = personObj.dob;
                personObj.fullName = this.loadSettings.RedactHandler.generateRedactionString(personObj.fullName);
                personObj.dob = this.loadSettings.RedactHandler.generateRedactionString(personObj.dob);
            }
        }

        graph.setNode(personObj.personID, personObj);
    }

    addGraphEdge(sourcePersonObj, targetPersonObj, rel, ecomaplevel, description) {

        var graph = this.loadSettings.graph;

        //graph.setEdge({"v":sourcePersonObj.personID, "w":targetPersonObj.personID, "a":"apple"}, rel);
        graph.setEdge({ "v": sourcePersonObj.personID, "w": targetPersonObj.personID, "a": "apple" }, this.createRelationshipString(targetPersonObj.mappedRelationshipName, rel));
        console.log("%%% input label" + rel)
        var edge = graph.edge({ "v": sourcePersonObj.personID, "w": targetPersonObj.personID });
        this.loadSettings.graphEdgeCollection[sourcePersonObj.personID + ":" + targetPersonObj.personID + ":" + rel] = { "ecomaplevel": ecomaplevel, "description": description, "mappedRelationshipName": targetPersonObj.mappedRelationshipName };
        console.log("%%%=output label" + rel);

    }

    createRelationshipString(mappedRelationshipName, ActualRelationshipName) {
        return mappedRelationshipName + ":" + ActualRelationshipName;
    }


    authenticate() {

    }
}