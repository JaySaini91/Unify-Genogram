import { execute, retrieveMultiple, WebApiConfig } from 'dataverse-webapi';
import { util_getMappedRelName, util_getActualRelName } from "../utils/util.js";
export class ProfileViewHandler {
    constructor(loadSettings){
       
        this.loadSettings = loadSettings;
    }
    //method to return the string
    showProfileInCRM(contactID){
        var pageInput = {
            pageType: "entityrecord",
            entityName: "contact",
            entityId: contactID
        };

        var navigationOptions = {
            target: 2,
            height: {value: 80, unit:"%"},
            width: {value: 70, unit:"%"},
            position: 1
        };
        window.parent.Xrm.Navigation.navigateTo(pageInput, navigationOptions).then(
            function success() {
                    // Run code on success
                    console.debug ("page opened");
            },
            function error() {
                    // Handle errors
                    console.debug ("error in opening page");
            }
        );

    }

    showPersonAttributes(personId){
        var graphNode = this.loadSettings.graph.node(personId);
        fld_pid.value = graphNode.personID ? graphNode.personID : null;
        fld_cid.value = graphNode.contactID ? graphNode.contactID : null;
        fld_rel_status.value = graphNode.relationshipstatus ? graphNode.relationshipstatus : null;
        //if(graphNode.n)fld_name.value = graphNode.n;
        fld_name.value = graphNode.fullName ? graphNode.fullName : null;
        //if(graphNode.address) fld_address.value = graphNode.address;
        fld_address.value = graphNode.address ? graphNode.address : null;
        //if(graphNode.sexText) fld_gender.value = graphNode.sexText;
        fld_gender.value = graphNode.sexText ? graphNode.sexText : null;
        //if(graphNode.ethnicity) fld_ethinicity.value = graphNode.ethnicity;
        fld_gender_identity.value = graphNode.genderIdentities ? graphNode.genderIdentities : null;
        //if(graphNode.ethnicity) fld_ethinicity.value = graphNode.ethnicity;
        fld_ethinicity.value = graphNode.ethnicity
           ? graphNode.ethnicity
           : null;
        fld_religion.value = graphNode.religion ? graphNode.religion : null;
        //if(graphNode.dob) fld_dob.value = graphNode.dob;
        fld_dob.value = graphNode.dob ? graphNode.dob : null;
     
           //if(graphNode.dob) fld_dob.value = graphNode.dob;
           fld_age.value = graphNode.age ? graphNode.age : null;
     
        //if(graphNode.culturalbackgroundText) fld_cul_identity.value = graphNode.culturalbackgroundText;
        fld_cul_identity.value = graphNode.culturalbackgroundText
           ? graphNode.culturalbackgroundText
           : null;
        this.showRelationships(personId);
     
     }

     showRelationships(personId){
        var g = this.loadSettings.graph;
        //var element = g.node(personId);
        var outEdges = g.outEdges(personId);
        let relationshipList = document.getElementById("tbl_relationshiplist");
        /**Purge the list */
        while (relationshipList.firstChild) {
            relationshipList.removeChild(relationshipList.firstChild);
            }
        /**Populate the list */
        outEdges.forEach(rel => {
            console.log("%%% = property of edge" + rel)
            var relationshipLabel = g.edge(rel);
            var relationshipName = util_getMappedRelName(relationshipLabel, true); // add util to the imports.
            var relativePersonID = rel.w;
            var relativeGraphNode = g.node(relativePersonID);
            var relName = relativeGraphNode.fullName ? relativeGraphNode.fullName : null;
            //var relativeDisplayStr = relName + " ("+relationshipName+")";
            var relativeDisplayStr = relationshipName+" : "+relName;
            let li = document.createElement('li');
            li.classList.add("list-group-item");
           //li.classList.add("list-group-item-info");
           //li.classList.add("p-1");
           
            li.innerText = relativeDisplayStr;
            relationshipList.appendChild(li);

        })

     }
}