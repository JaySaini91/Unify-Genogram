import * as CONSTANTS from "../utils/constants.js";
import { util_getMappedRelName, util_getActualRelName } from "../utils/util.js";
import { TransformationProvider } from "../transformationprovider.service.js"
import * as graphlib from "@dagrejs/graphlib";
var graphLocalCopy = null;
export class GenogramCRMTransformationProvider extends TransformationProvider {
    constructor(loadSettings) {
        super(loadSettings);
        this.loadSettings = loadSettings;
        this.pathPrefix = "/webresources/";
        //this.pathPrefix = "./images/";
    }
    //method to return the string
    transform(dataset) {

        /**
         * Key information representation
         * { key: 2, n: "Vincent Benedict", s: "M", m: -1, f: -2, a: ["B", "H", "K"], pid: "9308063E", rel:"Brother" },
         * key, the unique ID of the person
         * pid: personID
         * cid: CRM contactid
         * n: Person's full name
         * rel: relationship to the selected person.
         * ageverified: Verified/Unverified // hs_birthdateconfidence // _hs_birthdateconfidence_value@OData.Community.Display.V1.FormattedValue
         * dob: date of birth // hs_birthdate // hs_birthdate@OData.Community.Display.V1.FormattedValue
         * age: estimated age // hs_estimatedageyrs 
         * cultural_roles: none
         * address: //_hs_primarylinkedaddress_value@OData.Community.Display.V1.FormattedValue
         * cpo:true
         * ypo:false
         * casemanager: user // hs_casemanager // _hs_casemanager_value@OData.Community.Display.V1.FormattedValue
         * alerts:true
         * religion:hindu //hs_religion
         * ethnicity: //hs_ethnicitytext
         * relstartdate: // effectivestart@OData.Community.Display.V1.FormattedValue // effectivestart
         * relenddate: // effectiveend@OData.Community.Display.V1.FormattedValue // effectiveend
         * m: Mother's key from the array.
         * f: Father's key from the array.
         * s: represents that template type to be used for node visual.
         * a: Array of indicators that can represent the various visual characteristics on the genogram.
         * ux: Wife's ley from the array
         * vir: Husband's key from the array
         * 
         */

        var transformedData = [

            /*
             { key: 2, n: "Vincent Benedict", s: "M", m: -1, f: -2, a: ["B", "H", "K"], pid: "9308063E", rel:"Brother" },
            key, the unique ID of the person
            n, the person's name
            s, the person's sex
            m, the person's mother's key
            f, the person's father's key
            ux, the person's wife
            vir, the person's husband
            a, an Array of the attributes or markers that the person has
            */



            { key: 'Carer Household', isGroup: true, isSubGraphExpanded: false },
            { key: -5, n: "SMITH, John and Jane", s: "F", m: 0, f: 0, ux: 0, a: ["E", "S"], pid: "8308117A", rel: "Carer", group: 'Carer Household', loc: "0 0" },
            { key: -9, n: "Jennifer Matrix", c: -5, s: "PF", a: ["C", "F", "K"], pid: "9308043U", rel: "Self", group: 'Carer Household', loc: "10 20" },
            { key: -6, n: "Bob Smith", s: "M", c: -5, a: ["E", "S"], pid: "7308117A", rel: "Carer's Son", group: 'Carer Household', loc: "10 40" },
            { key: -7, n: "Dennis Menance", s: "M", c: -5, a: ["A", "S"], pid: "5308117A", rel: "Subject Child", group: 'Carer Household', loc: "10 60" },
            { key: -8, n: "Roger Rabbit", s: "M", c: -5, a: ["A", "S"], pid: "4308117A", rel: "Subject Child", group: 'Carer Household', loc: "10 80" },


        ]
        transformedData = []

        this.loadSettings.renderInput = transformedData;

        var g = this.loadSettings.graph;
        var allNodes = g.nodes();
        let k = 1;
        let otherIndex = 2
        // this.loadSettings.renderInput.push({ key: k, n: "Jennifer Matrix", s: "PF", m: -1, f: -2, a: ["C", "F", "K"], pid: "9308043U", rel:"Self" })
        // Handle Single Parents first as it updates the nodes
        allNodes.forEach(element => {
            this.findSingleFathers(element);
            this.findSingleMothers(element);
        })

        allNodes.forEach(element => {
            this.findFamily(element);
        })
        allNodes = g.nodes();
        allNodes.forEach(element => {
            console.log(element);
            console.log(g.node(element))

            var elementData = g.node(element)
            var gNode = { n: elementData.fullName, pid: elementData.personID, a: [], e: elementData.expanded };
            //this.isParentNotRecordedAtSource(element); // Debugging this statement
            //this.hasRelationship(element,CONSTANTS.REL_FATHER);

            //this.findFamily(element);
            if (!this.hasBiologicalRelationship(element)) {
                console.debug(element + "has no biological relationship");
                return; // Exist if this person has no biological relationships in the system. This will placed in a separate group.
            }
            if (element == this.loadSettings.personID) {
                //gNode = { key: 1, n: "Jennifer Matrix", s: "PF", m: -1, f: -2, a: ["C", "F", "K"], pid: "9308043U", rel:"Self" }
                gNode.rel = "self";
                gNode.key = 1;
                gNode.s = "O"
                this.setAllIndicatiors(gNode, elementData)
                gNode.m = 0;
                gNode.f = 0;
            }
            else {
                gNode.key = otherIndex;
                if (otherIndex == 13) {
                    console.debug("--------------------Problem-------------------");
                }
                otherIndex++;
                gNode.rel = elementData.relationshipName;
                //gNode.s = "M";
                gNode.s = this.getTemplateCode(elementData.sexText);
                this.setAllIndicatiors(gNode, elementData)
                gNode.m = 0;
                gNode.f = 0;
            }
            //let genogramNode = { key: k, n: elementData.fullName, s: "PF", m: 0, f: 0, a: ["C", "F", "K"], pid: elementData.personID, group: 'Relationship'};
            this.loadSettings.renderInput.push(gNode)
        });
        console.debug("After initial array creation");
        console.debug(this.loadSettings.renderInput); // TODO: Disable this
        // Find parents
        console.debug(JSON.stringify(graphlib.json.write(this.loadSettings.graph)))
        allNodes.forEach(element => {
            var elementData = g.node(element)
            var currentNode = this.loadSettings.renderInput.find(id => id.pid == element);
            if (currentNode == null) return;
            var currentNodeKey = currentNode.key;
            var outEdges = g.outEdges(element);
            var FatherKey = 0;
            var MotherKey = 0;
            outEdges.forEach(rel => {
                console.log("%%% = property of edge" + rel)
                var relationshipLabel = g.edge(rel);
                // if (relationshipLabel == "Father" || relationshipLabel == "Mother") { // TODO: Replace these to the util function
                if (util_getMappedRelName(relationshipLabel, false) == CONSTANTS.REL_FATHER || util_getMappedRelName(relationshipLabel, false) == CONSTANTS.REL_MOTHER) { // TODO: Replace these to the util function
                    var relativePersonID = rel.w;
                    var relativeNode = this.loadSettings.renderInput.find(id => id.pid == relativePersonID);
                    if (relativeNode == null) {
                        console.debug("Unexpected: Biological relationship should have return relationhip - " + relativePersonID)
                        return;
                    }
                    var relativeNodeKey = relativeNode.key;
                    if (util_getMappedRelName(relationshipLabel, true) == CONSTANTS.REL_FATHER) {
                        currentNode.f = relativeNodeKey;
                        FatherKey = relativeNodeKey;
                        //currentNode.s = "M" // Why is current node set as Male. This is wrong. 
                        //currentNode.a = ["E"];
                        if (MotherKey != 0) {
                            //Test relativeNode.ux = MotherKey; // Set mother has wife of father. Only represents biological parents not their separation status
                            //Test relativeNode.d = 0; // Set divorce status as 0 but if they are divorced or separated set it to 1 and set ds= D or S
                        }
                    }
                    if (util_getMappedRelName(relationshipLabel, true) == CONSTANTS.REL_MOTHER) {
                        currentNode.m = relativeNodeKey;
                        MotherKey = relativeNodeKey;
                        //currentNode.s = "F" // Why is current node sex setup?   
                        //currentNode.a = ["A", "S"];
                        if (FatherKey != 0) {
                            //Test relativeNode.vir = FatherKey; // Should this be vir
                            //Test relativeNode.d = 0; // Set divorce status as 0 but if they are divorced or separated set it to 1 and set ds= D or S
                        }
                    } else if (util_getMappedRelName(relationshipLabel, false) == CONSTANTS.REL_MOTHER) {
                        if (currentNode.m == 0) currentNode.m = relativeNodeKey;
                    }
                    // this.loadSettings.renderInput.push(currentNode);
                }


            })

            // Set parents
            var motherNode, fatherNode;
            if (MotherKey != 0) {
                motherNode = this.loadSettings.renderInput.find(id => id.key == MotherKey);
            }

            if (FatherKey != 0) {
                fatherNode = this.loadSettings.renderInput.find(id => id.key == FatherKey);
            }

            if (motherNode && fatherNode) {
                // if(!fatherNode.unknownParent){
                // motherNode.vir = fatherNode.key;
                // }
                this.addHusbandConnection(motherNode, fatherNode.key)
                motherNode.d = 0;  // Set divorce status as 0 but if they are divorced or separated set it to 1 and set ds= D or S               

                // if(!motherNode.unknownParent){
                // fatherNode.ux = motherNode.key;
                // }
                this.addWifeConnection(fatherNode, motherNode.key);
                fatherNode.d = 0; // Set divorce status as 0 but if they are divorced or separated set it to 1 and set ds= D or S
            }


        });

        allNodes.forEach(element => {
            this.findPartners(element);
        })

        this.loadSettings.renderInput.forEach(element => {
           element.category = element.s ;
        })

        this.updateRelationshipLabels(this.loadSettings.personID);
        this.eliminateNonFamilyRelationships()
        console.debug(this.loadSettings.renderInput);
        console.debug(JSON.stringify(this.loadSettings.renderInput));
        return null;
    }

    updateRelationshipLabels(element) {

        var g = this.loadSettings.graph;
        var outEdges = g.outEdges(element);
        var currentNode = this.loadSettings.renderInput.find(id => id.pid == element);
        if (currentNode == null) return;
        var currentNodeKey = currentNode.key;
        outEdges.forEach(rel => {
            console.log("%%% = property of edge" + rel)
            var relativePersonID = rel.w;
            var relativeNode = this.loadSettings.renderInput.find(id => id.pid == relativePersonID);
            if (relativeNode == null) return;
            var relationshipLabel = g.edge(rel);
            console.debug("Relationship outledge =" + relationshipLabel + " on the node = " + relativeNode.rel)
            relationshipLabel = util_getActualRelName(relationshipLabel)
            if (relationshipLabel != relativeNode.rel)
                relativeNode.rel = relationshipLabel;
            relativeNode.rel_verified = true;

        })

    }

    eliminateNonFamilyRelationships() {
        var g = this.loadSettings.graph;
        var element = this.loadSettings.personID
        var selectedNode = this.loadSettings.renderInput.find(id => id.pid == element);
        var allNodes = g.nodes();
        graphLocalCopy = g;
        var weights = graphlib.alg.dijkstra(g, element, this.nonFamilyWeight);
        allNodes.forEach(gNode => {
            var targetPersonID = g.node(gNode).personID
            var score = weights[targetPersonID];
            if (score && score.distance > 500) {
                console.log("Node needs to be removed");
                var currentNode = this.loadSettings.renderInput.find(id => id.pid == targetPersonID);
                if (currentNode)
                    this.removeElementFromGenogramRenderInput(currentNode.pid)

            }
        })


    }

    removeElementFromGenogramRenderInput(personID) {

        for (var i = 0; this.loadSettings.renderInput && i < this.loadSettings.renderInput.length; i++) {
            if (this.loadSettings.renderInput[i].pid == personID) {
                this.loadSettings.renderInput.splice(i, 1);
            }
        }

    }

    nonFamilyWeight(edge) {
        var g = graphLocalCopy;
        var relationshipLabel = g.edge(edge);
        if (CONSTANTS.BIOLOGICAL_RELATIONSHIP_MAP2.includes(util_getActualRelName(relationshipLabel)))
            return 0;
        else
            return 1000;


    }

    findPartners(element) {
        var g = this.loadSettings.graph;
        var outEdges = g.outEdges(element);
        var currentNode = this.loadSettings.renderInput.find(id => id.pid == element);
        if (currentNode == null) return;
        var currentNodeKey = currentNode.key;
        outEdges.forEach(rel => {
            console.log("%%% = property of edge" + rel)
            var relativePersonID = rel.w;
            var relativeNode = this.loadSettings.renderInput.find(id => id.pid == relativePersonID);
            if (relativeNode == null) return; // exit
            var relativeNodeKey = relativeNode.key;
            var relationshipLabel = g.edge(rel);
            if (util_getMappedRelName(relationshipLabel, false) == CONSTANTS.REL_HUSBAND) {
                this.addHusbandConnection(currentNode, relativeNodeKey, relationshipLabel);

            } else if (util_getMappedRelName(relationshipLabel, false) == CONSTANTS.REL_WIFE) {
                this.addWifeConnection(currentNode, relativeNodeKey, relationshipLabel);

            }
        })

    }

    addPartnerRelationshipStatus(fromPartnerNode, toPartnerKey, relationshipLabel, relationshipType, relationshipListProperty){

        if (util_getActualRelName(relationshipLabel) == relationshipType) {
            if (fromPartnerNode[relationshipListProperty] == null) {
                fromPartnerNode[relationshipListProperty] = [];
            }

            if (!fromPartnerNode[relationshipListProperty].includes(toPartnerKey)) {
                fromPartnerNode[relationshipListProperty].push(toPartnerKey);
            }
        }
    }

    addWifeConnection(husbandNode, wifeKey, relationshipLabel) {

        if (husbandNode.ux == null) {
            husbandNode.ux = [];

        }
        else if (typeof husbandNode.ux === "number") {
            husbandNode.ux = [husbandNode.ux];
        }

        if (!husbandNode.ux.includes(wifeKey)) {
            husbandNode.ux.push(wifeKey);
        }
        if (relationshipLabel == null) return;

        /**Now set if this is a separation */
        this.addPartnerRelationshipStatus(husbandNode, wifeKey, relationshipLabel, CONSTANTS.RELATIONSHIP_EX_PARTNER, CONSTANTS.LINK_EXPARTNERLIST);
        this.addPartnerRelationshipStatus(husbandNode, wifeKey, relationshipLabel,CONSTANTS.RELATIONSHIP_DIVORCED, CONSTANTS.LINK_DIVORCEDLIST);
        this.addPartnerRelationshipStatus(husbandNode, wifeKey, relationshipLabel,CONSTANTS.RELATIONSHIP_WIDOWED, CONSTANTS.LINK_WIDOWEDLIST);
        this.addPartnerRelationshipStatus(husbandNode, wifeKey, relationshipLabel,CONSTANTS,CONSTANTS.RELATIONSHIP_DE_FACTO, CONSTANTS.LINK_DEFACTOLIST);
        this.addPartnerRelationshipStatus(husbandNode, wifeKey, relationshipLabel,CONSTANTS.RELATIONSHIP_PARTNER, CONSTANTS.LINK_PARTNEREDLIST);
        // if (util_getActualRelName(relationshipLabel) == CONSTANTS.RELATIONSHIP_EX_PARTNER) {
        //     if (husbandNode.sir == null) {
        //         husbandNode.sir = [];
        //     }

        //     if (!husbandNode.sir.includes(wifeKey)) {
        //         husbandNode.sir.push(wifeKey);
        //     }
        // }
    }

    addHusbandConnection(wifeNode, husbandKey, relationshipLabel) {

        if (wifeNode.vir == null) {
            wifeNode.vir = [];

        }
        else if (typeof wifeNode.vir === "number") {
            wifeNode.vir = [wifeNode.vir];
        }

        if (!wifeNode.vir.includes(husbandKey)) {
            wifeNode.vir.push(husbandKey);
        }
        if (relationshipLabel == null) return;
        /**Now set if this is a separation */

        this.addPartnerRelationshipStatus(wifeNode, husbandKey, relationshipLabel,CONSTANTS.RELATIONSHIP_EX_PARTNER, CONSTANTS.LINK_EXPARTNERLIST);
        this.addPartnerRelationshipStatus(wifeNode, husbandKey, relationshipLabel,CONSTANTS.RELATIONSHIP_DIVORCED, CONSTANTS.LINK_DIVORCEDLIST);
        this.addPartnerRelationshipStatus(wifeNode, husbandKey, relationshipLabel,CONSTANTS.RELATIONSHIP_WIDOWED, CONSTANTS.LINK_WIDOWEDLIST);
        this.addPartnerRelationshipStatus(wifeNode, husbandKey, relationshipLabel,CONSTANTS.RELATIONSHIP_DE_FACTO, CONSTANTS.LINK_DEFACTOLIST);
        this.addPartnerRelationshipStatus(wifeNode, husbandKey, relationshipLabel,CONSTANTS.RELATIONSHIP_PARTNER, CONSTANTS.LINK_PARTNEREDLIST);

        // if (util_getActualRelName(relationshipLabel) == CONSTANTS.RELATIONSHIP_EX_PARTNER) {
        //     if (wifeNode.sir == null) {
        //         wifeNode.sir = [];
        //     }

        //     if (!wifeNode.sir.includes(husbandKey)) {
        //         wifeNode.sir.push(husbandKey);
        //     }
        // }
    }

    setAllIndicatiors(nodeObj, nodeData) {
        if (nodeData.unknownParent) {
            this.setUnknownIndicators(nodeObj);
            nodeObj.unknownParent = nodeData.unknownParent;
            nodeObj.sexText = nodeData.sexText;
            this.setGenderShapes(nodeObj, nodeData.sexText, nodeData.genderIdentities, null, true); // This also needs to determine the unknown aspect of it.
            return;
        }

        if (nodeData.passed) {
            nodeObj.passed = true;
            this.setDeathIndicators(nodeObj);
        }
        else {
            nodeObj.passed = false;
        }

        //("M" == this.getSex(nodeData.sexText))?this.setMaleIndicators(nodeObj):this.setFemaleMaleIndicators(nodeObj);
        this.setRelationShipStatus(nodeObj, nodeData.relationshipstatus);
        this.setGenderShapes(nodeObj, nodeData.sexText, nodeData.genderIdentities, nodeData.unbornchildstatus, false); // This also needs to determine the unknown aspect of it.

        // This call is redundant remove it.
        // switch (this.getSex(nodeData.sexText)) {
        //     case "M": this.setMaleIndicators(nodeObj); break;
        //     case "F": this.setFemaleMaleIndicators(nodeObj); break;
        //     //case "NB": Then what?     
        // }

        switch (nodeData.culturalbackground) {
            case 717710001: this.setTorresstraitislanderIndicators(nodeObj); this.setAboriginalIndicators(nodeObj); if (nodeData.passed) nodeObj.atsi_passed = true; break; // "Both Aboriginal and Torres Strait Islander"
            case 717710004: this.setAboriginalIndicators(nodeObj); if (nodeData.passed) nodeObj.atsi_passed = true; break; // Aboriginal
            case 717710000: this.setTorresstraitislanderIndicators(nodeObj); if (nodeData.passed) nodeObj.atsi_passed = true; break; // "Torres Strait Islander" 
            default: nodeObj.atsi_passed = false;
        }

        nodeObj.culturalbackgroundText = nodeData.culturalbackgroundText;
        nodeObj.sexText = nodeData.sexText;
        nodeObj.cid = nodeData.contactID;
        nodeObj.ageverified = nodeData.ageverified;
        nodeObj.dob = nodeData.dob;
        nodeObj.age = nodeData.age;
        nodeObj.address = nodeData.address;
        nodeObj.casemanager = nodeData.casemanager;
        nodeObj.religion = nodeData.religion;
        nodeObj.ethnicity = nodeData.ethnicity;
        nodeObj.redacted = (nodeData.redacted) ? true : false;
        nodeObj.redacted_name = (nodeData.redacted) ? nodeData.redacted_name : nodeData.fullName;
        nodeObj.redacted_dob = (nodeData.redacted) ? nodeData.redacted_dob : nodeData.dob;
        nodeObj.relationshipstatus = nodeData.relationshipstatus;
        nodeObj.mentalillness = nodeData.mentalillness;
        nodeObj.physicalillness = nodeData.physicalillness;
        nodeObj.alcoholanddrugabuse = nodeData.alcoholanddrugabuse;
        nodeObj.unbornchildstatus = nodeData.unbornchildstatus;

    }

    setRelationShipStatus(nodeObj, relationshipstatus) {

        //var pathPrefix =   (this.loadSettings.clientSettings[CONSTANTS.CLIENT_SETTING_LOAD_TYPE] == CONSTANTS.LOAD_TYPE_STAND_ALONE)?"./images/":"/webresources/";
        //this.pathPrefix = "/webresources/"
        switch (relationshipstatus) {
            case "Single": break;
            case "Married": nodeObj.pathRelationship = this.pathPrefix + "hs_Relationship-icon-married.svg"; break;
            case "De Facto": nodeObj.pathRelationship = this.pathPrefix + "hs_Relationship-icon-defacto.svg"; break;
            case "Separated": nodeObj.pathRelationship = this.pathPrefix + "hs_Relationship-icon-separated.svg"; break;
            case "Divorced": nodeObj.pathRelationship = this.pathPrefix + "hs_Relationship-icon-divorced.svg"; break;
            case "Widowed": nodeObj.pathRelationship = this.pathPrefix + "hs_Relationship-icon-widowed.svg"; break;
            case "Partnered": nodeObj.pathRelationship = this.pathPrefix + "hs_Relationship-icon-partnered.svg"; break;
            case "Prefer not to say": break;
        }

    }

    setGenderShapes(nodeObj, sexType, genderType, Unborn, Unknown) {
        var derivedGenderCode = "G-U"; // unknown gender is the fallback to everything

        if (Unborn != null) derivedGenderCode = "UBORN";
        else if (Unknown) derivedGenderCode = "U-P";
        else if (sexType == CONSTANTS.SEX_ASSIGNED_AT_BIRTH.MALE) {
            if (this.isGenderIdentitySelectedAsUnknown(genderType)) derivedGenderCode = "G-U-M";
            if (genderType.includes(CONSTANTS.GENDER_IDENTITY.MALE)) derivedGenderCode = "M";
            if (genderType.includes(CONSTANTS.GENDER_IDENTITY.GENDER_NON_CONFORMING)) derivedGenderCode = "NC-M";
            if (genderType.includes(CONSTANTS.GENDER_IDENTITY.BROTHERBOY)) derivedGenderCode = "T-M";
            if (genderType.includes(CONSTANTS.GENDER_IDENTITY.NON_BINARY)) derivedGenderCode = "NB";


        }
        else if (sexType == CONSTANTS.SEX_ASSIGNED_AT_BIRTH.FEMALE) {
            if (this.isGenderIdentitySelectedAsUnknown(genderType)) derivedGenderCode = "G-U-F";
            if (genderType.includes(CONSTANTS.GENDER_IDENTITY.FEMALE)) derivedGenderCode = "F";
            if (genderType.includes(CONSTANTS.GENDER_IDENTITY.GENDER_NON_CONFORMING)) derivedGenderCode = "NC-F";
            if (genderType.includes(CONSTANTS.GENDER_IDENTITY.SISTERGIRL)) derivedGenderCode = "T-F";
            if (genderType.includes(CONSTANTS.GENDER_IDENTITY.NON_BINARY)) derivedGenderCode = "NB";

        }
        else if (sexType == CONSTANTS.SEX_ASSIGNED_AT_BIRTH.INTERSEX) {
            derivedGenderCode = "I";

        }
        else if (this.isSexSelectedAsUnknown(sexType)) {
            if (this.isGenderIdentitySelectedAsUnknown(genderType)) derivedGenderCode = "G-U";
            if (genderType.includes(CONSTANTS.GENDER_IDENTITY.MALE)) derivedGenderCode = "M";
            if (genderType.includes(CONSTANTS.GENDER_IDENTITY.GENDER_NON_CONFORMING)) derivedGenderCode = "NC-M";
            if (genderType.includes(CONSTANTS.GENDER_IDENTITY.BROTHERBOY)) derivedGenderCode = "T-M";
            if (genderType.includes(CONSTANTS.GENDER_IDENTITY.FEMALE)) derivedGenderCode = "F";
            if (genderType.includes(CONSTANTS.GENDER_IDENTITY.SISTERGIRL)) derivedGenderCode = "T-F";
            if (genderType.includes(CONSTANTS.GENDER_IDENTITY.NON_BINARY)) derivedGenderCode = "NB";

        }



        // Gender Queer is not mapped.

        //var pathPrefix =   (this.loadSettings.clientSettings[CONSTANTS.CLIENT_SETTING_LOAD_TYPE] == CONSTANTS.LOAD_TYPE_STAND_ALONE)?"./images/":"/webresources/";
        //pathPrefix = "/webresources/";


        switch (derivedGenderCode) {
            case "M": nodeObj.svgpath = this.pathPrefix + "hs_Gender-Male-BW.svg"; break; // mapped
            case "F": nodeObj.svgpath = this.pathPrefix + "hs_Gender-Female-BW.svg"; break; // mapped
            case "GF": nodeObj.svgpath = this.pathPrefix + "hs_Gender-Genderfluid-BW.svg"; break; // not - mapped
            case "I": nodeObj.svgpath = this.pathPrefix + "hs_Gender-Intersex-BW.svg"; break; // mapped
            case "NB": nodeObj.svgpath = this.pathPrefix + "hs_Gender-Non-binary-BW.svg"; break; // mapped
            case "NC-F": nodeObj.svgpath = this.pathPrefix + "hs_Gender-Non-conforming-Female-BW.svg"; break; // mapped
            case "NC-M": nodeObj.svgpath = this.pathPrefix + "hs_Gender-Non-conforming-Male-BW.svg"; break; // mapped
            case "T-F": nodeObj.svgpath = this.pathPrefix + "hs_Gender-Transgender-female-BW.svg"; break; // mapped
            case "T-M": nodeObj.svgpath = this.pathPrefix + "hs_Gender-Transgender-male-BW.svg"; break; // mapped
            case "G-U-F": nodeObj.svgpath = this.pathPrefix + "hs_Gender-Unknown-Female-BW.svg"; break; // mapped
            case "G-U-M": nodeObj.svgpath = this.pathPrefix + "hs_Gender-Unknown-Male-BW.svg"; break; // mapped
            case "UBORN": nodeObj.svgpath = this.pathPrefix + "hs_Pregnancy-Unborn-BW.svg"; break; // mapped
            case "G-U": nodeObj.svgpath = this.pathPrefix + "hs_Unknown-gender-BW.svg"; break;  // not mapped
            case "U-P": nodeObj.svgpath = this.pathPrefix + "hs_Unknown-person-colour-BW.svg"; break; // not mapped 
        }

        nodeObj.genderCodeInternal = derivedGenderCode;
        nodeObj.genderIdentity = genderType;
    }

    isGenderIdentitySelectedAsUnknown(genderType) {

        if (!genderType || genderType.length <= 0 || genderType.includes(CONSTANTS.GENDER_IDENTITY.NOT_LISTED) || genderType.includes(CONSTANTS.GENDER_IDENTITY.NOT_YET_ASKED) || genderType.includes(CONSTANTS.GENDER_IDENTITY.PREFER_NOT_TO_SAY)) {
            return true;
        }

    }

    isSexSelectedAsUnknown(sexType) {

        if (!sexType || sexType.includes(CONSTANTS.SEX_ASSIGNED_AT_BIRTH.PURPOSELY_LEFT_BLANK) || sexType.includes(CONSTANTS.SEX_ASSIGNED_AT_BIRTH.NOT_YET_ASKED) || sexType.includes(CONSTANTS.SEX_ASSIGNED_AT_BIRTH.PREFER_NOT_TO_SAY)) {
            return true;
        }

    }

    setMaleIndicators(nodeObj) {

        // nodeObj.a.push("F");

    }

    setFemaleMaleIndicators(nodeObj) {

        // nodeObj.a.push("B");

    }

    setDeathIndicators(nodeObj) {
        nodeObj.passed = true;
        nodeObj.a.push("S");
    }

    setTorresstraitislanderIndicators(nodeObj) {

        //nodeObj.pathT = pathPrefix+"hs_person_status_torres_strait_islander.png";
        //var  pathPrefix = "/webresources/";
        nodeObj.pathT = this.pathPrefix + "hs_Ethnicity-Torres-Strait-Islander.svg";
    }

    setAboriginalIndicators(nodeObj) {

        //nodeObj.pathA = "./images/hs_person_status_aboriginal.png";
        //var  pathPrefix = "/webresources/";
        nodeObj.pathA = this.pathPrefix + "hs_Ethnicity-Aboriginal.svg";
    }

    setUnknownIndicators(nodeObj) {

        nodeObj.pathU = "./images/hs_unknownperson.png";
    }

    getSvgPathByGender(genderIdentity) {

        switch (genderIdentity) {
            case "M": return "images/hs_Gender-Male-B&W.svg"; break;
            case "F": return "images/hs_Gender-Female-B&W.svg"; break;
        }

    }





    findSingleFathers(pNode) {
        var father = this.hasRelationship(pNode, CONSTANTS.REL_FATHER);
        var mother = this.hasRelationship(pNode, CONSTANTS.REL_MOTHER);
        var gender = "Male";
        if ((father.length > 0 && mother.length <= 0)) {
            var parentName = "Unknown" + "Parent" + pNode;
            var parentPersonID = Math.random() + "";
            //  personObj.fullName = jsonResponse.value[0].fullname
            //  personObj.contactID = jsonResponse.value[0].contactid
            //  personObj.personID = jsonResponse.value[0].hs_personid; 
            // "sexType": 717710002,
            //"sexText": "Male",
            var newParent = { 'fullName': parentName, 'contactID': "na", 'personID': parentPersonID, 'sexType': 717710001, 'sexText': "Female", "unknownParent": true, "expanded": true, mappedRelationshipName: CONSTANTS.REL_MOTHER };
            this.loadSettings.DataProvider.addGraphNode(newParent);
            this.loadSettings.DataProvider.addGraphEdge({ 'personID': pNode }, newParent, CONSTANTS.REL_MOTHER);
            this.loadSettings.DataProvider.addGraphEdge(newParent, { 'personID': pNode, 'mappedRelationshipName': CONSTANTS.REL_SON }, CONSTANTS.REL_SON);
            // TODO Should the system setup a relationship between parents.
        }

    }

    findSingleMothers(pNode) {
        var father = this.hasRelationship(pNode, CONSTANTS.REL_FATHER);
        var mother = this.hasRelationship(pNode, CONSTANTS.REL_MOTHER); // Strict match is false
        var gender = "Male";
        if ((father.length <= 0 && mother.length > 0)) {
            var parentName = "Unknown" + "Parent" + pNode;
            var parentPersonID = Math.random() + "";
            //  personObj.fullName = jsonResponse.value[0].fullname
            //  personObj.contactID = jsonResponse.value[0].contactid
            //  personObj.personID = jsonResponse.value[0].hs_personid; 
            // "sexType": 717710002,
            //"sexText": "Male",
            var newParent = { 'fullName': parentName, 'contactID': "na", 'personID': parentPersonID, 'sexType': 717710001, 'sexText': "Male", "unknownParent": true, "expanded": true, mappedRelationshipName: CONSTANTS.REL_FATHER };
            this.loadSettings.DataProvider.addGraphNode(newParent);
            this.loadSettings.DataProvider.addGraphEdge({ 'personID': pNode }, newParent, CONSTANTS.REL_FATHER);
            this.loadSettings.DataProvider.addGraphEdge(newParent, { 'personID': pNode, 'mappedRelationshipName': CONSTANTS.REL_SON }, CONSTANTS.REL_SON);
            // TODO Should the system setup a relationship between parents.
        }

    }



    /** Check if a person  needs parental relationship to be derived */
    findFamily(pNode) {

        var father = this.hasRelationship(pNode, CONSTANTS.REL_FATHER);
        var mother = this.hasRelationship(pNode, CONSTANTS.REL_MOTHER);
        var brother = this.hasRelationship(pNode, CONSTANTS.REL_BROTHER);
        var sister = this.hasRelationship(pNode, CONSTANTS.REL_SISTER);
        //var gender = "Male";
        var siblingLink = null;
        if ((father.length <= 0 && mother.length <= 0) && (brother.length > 0 || sister.length > 0)) {
            /** Has no parents on record */
            var siblingLink = null;
            var siblingFather = null;
            var siblingMother = null;
            if (brother.length > 0) {
                siblingLink = brother[0];// TODO: This is only working with first in the sibling group. It should ideally loop
            } else if (sister.length > 0) {
                siblingLink = sister[0];
            }

            //siblingFather = this.hasRelationship(pNode, CONSTANTS.REL_FATHER); // Should this be looking for siblink Link
            siblingFather = this.hasRelationship(siblingLink.w, CONSTANTS.REL_FATHER); // Should this be looking for siblink Link
            siblingMother = this.hasRelationship(siblingLink.w, CONSTANTS.REL_MOTHER);
            if (siblingMother.length > 0 && siblingFather.length > 0) {
                console.debug("pNode =" + pNode + "Father =" + siblingFather.w);
                //toPersonObj.mappedRelationshipName = this.deriveGenogramFriendlyRelationshipName(toPersonObj.relationshipName, toPersonObj.sexText )
                this.loadSettings.DataProvider.addGraphEdge({ 'personID': pNode }, { 'personID': siblingFather[0].w, 'mappedRelationshipName': CONSTANTS.REL_FATHER}, CONSTANTS.REL_FATHER)
                this.loadSettings.DataProvider.addGraphEdge({ 'personID': siblingFather[0].w }, { 'personID': pNode, 'mappedRelationshipName': CONSTANTS.REL_SON }, CONSTANTS.REL_SON)

                //this.loadSettings.DataProvider.addGraphEdge(pNode,siblingFather, CONSTANTS.REL_SON )
                //this.loadSettings.DataProvider.addGraphEdge(siblingFather,pNode, CONSTANTS.REL_FATHER )
                console.debug("pNode =" + pNode + "Father =" + siblingMother.w);
                this.loadSettings.DataProvider.addGraphEdge({ 'personID': pNode }, { 'personID': siblingMother[0].w, 'mappedRelationshipName': CONSTANTS.REL_MOTHER  }, CONSTANTS.REL_MOTHER)
                this.loadSettings.DataProvider.addGraphEdge({ 'personID': siblingMother[0].w }, { 'personID': pNode, 'mappedRelationshipName': CONSTANTS.REL_SON  }, CONSTANTS.REL_SON)

                //this.loadSettings.DataProvider.addGraphEdge(pNode,siblingMother, CONSTANTS.REL_SON )
                //this.loadSettings.DataProvider.addGraphEdge(siblingMother,pNode, CONSTANTS.REL_MOTHER )
            }

        }

    }


    /*
    This method is deprecated.
    */
    hasBiologicalRelationship_deprecated(pNode) {



        return (this.hasRelationshipAnyway(pNode, CONSTANTS.REL_FATHER).length > 0 ||
            this.hasRelationshipAnyway(pNode, CONSTANTS.REL_MOTHER).length > 0 ||
            this.hasRelationshipAnyway(pNode, CONSTANTS.REL_BROTHER).length > 0 ||
            this.hasRelationshipAnyway(pNode, CONSTANTS.REL_SISTER).length > 0 ||
            this.hasRelationshipAnyway(pNode, CONSTANTS.REL_SON).length > 0 ||
            this.hasRelationshipAnyway(pNode, CONSTANTS.REL_DAUGHTER).length > 0 ||
            this.hasRelationshipAnyway(pNode, CONSTANTS.REL_HUSBAND).length > 0 ||
            this.hasRelationshipAnyway(pNode, CONSTANTS.REL_WIFE).length > 0);

    }

    /**Looks up into an long list of relationships that should be displayed on Genogram */
    hasBiologicalRelationship(pNode) {

        for (var relIndex = 0; relIndex < CONSTANTS.BIOLOGICAL_RELATIONSHIP_MAP2.length; relIndex++) {
            /** Check if this is a biological relationship using actual map */
            if (this.hasRelationshipAnyway(pNode, CONSTANTS.BIOLOGICAL_RELATIONSHIP_MAP2[relIndex], true).length > 0) return true;
        }

        return false; // If no match return false; This is likely a support network relationship.

    }



    /**Does this person has no listed parent? */
    hasRelationship(pNode, relationshipName, strictMatch = false) {
        var g = this.loadSettings.graph;

        console.debug("Has  >> " + g.outEdges(pNode).filter(edge => g.edge(edge) === relationshipName).length + " " + relationshipName);
        if (strictMatch) {
            return g.outEdges(pNode).filter(edge => util_getActualRelName(g.edge(edge)) === relationshipName);
        } else {
            return g.outEdges(pNode).filter(edge => util_getMappedRelName(g.edge(edge)) === relationshipName);
        }


    }

    /**Does this person has no listed parent? */
    hasRelationshipAnyway(pNode, relationshipName, strictMatch = false) {
        var g = this.loadSettings.graph;

        //console.debug("Has << >>" + [g.outEdges(pNode).filter(edge => g.edge(edge) === relationshipName),g.inEdges(pNode).filter(edge => g.edge(edge) === relationshipName)].length + " " + relationshipName);
        console.debug("Has << >>" + g.outEdges(pNode).filter(edge => g.edge(edge) === relationshipName).concat(g.inEdges(pNode).filter(edge => g.edge(edge) === relationshipName)).length + " " + relationshipName);

        // return g.outEdges(pNode).filter(edge => g.edge(edge) === relationshipName).concat(g.inEdges(pNode).filter(edge => g.edge(edge) === relationshipName));
        if (strictMatch) {
            return g.outEdges(pNode).filter(edge => util_getActualRelName(g.edge(edge)) === relationshipName).concat(g.inEdges(pNode).filter(edge => util_getActualRelName(g.edge(edge)) === relationshipName));
        } else {
            return g.outEdges(pNode).filter(edge => util_getMappedRelName(g.edge(edge)) === relationshipName).concat(g.inEdges(pNode).filter(edge => util_getMappedRelName(g.edge(edge)) === relationshipName));
        }

    }

    /*Determine gender code for genogram*/

    getSex(sexText) {


        switch (sexText) {
            case "Male": return "M";
            case "Female": return "F";
            case "Non-binary": return "NB";
            default: return "M";
        }
    }

    getTemplateCode(sexText) {


        switch (sexText) {
            case CONSTANTS.SEX_ASSIGNED_AT_BIRTH.MALE: return "M";
            case CONSTANTS.SEX_ASSIGNED_AT_BIRTH.FEMALE: return "F";
            case CONSTANTS.SEX_ASSIGNED_AT_BIRTH.INTERSEX: return "G";
            case CONSTANTS.SEX_ASSIGNED_AT_BIRTH.NOT_LISTED: return "G";
            case CONSTANTS.SEX_ASSIGNED_AT_BIRTH.NOT_YET_ASKED: return "G";
            case CONSTANTS.SEX_ASSIGNED_AT_BIRTH.PREFER_NOT_TO_SAY: return "G";
            default: return "G";
        }
    }
}