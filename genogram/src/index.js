import * as CONSTANTS from "./app/utils/constants.js" ;
import "./main.scss";
import {genoapp_init} from "./app/app";
import {printDiagram} from "./app/genogram/genogramhelper2.js"
import {ecomapherlper_printEcomapDiagram } from "./app/ecomaps/ecomaphelper.js"
import {reloadDiagram } from "./app/app"
import {addPersonandExplorePersonIDToDiagram} from "./app/app"
import {createGenogramVersion, app_createEcomapVersion, app_showEcoMap, app_ecomap_redactNode} from "./app/app"
import {app_addCommentsBoxToEcomap,app_addCommentsBoxToGenogram, app_ReenableFreeHand, app_enableFreeHand_Genogram, app_showAdvancedPersonDetails, app_redactNode, showCRMProfile, loadGenogramVersionImage, showGenogramVersionImageInWindow, showPersonNetworkInGraph, app_showPersonAttributes} from "./app/app"
import {app_loadGenogramDebugWindow, app_applyGenogramDebugData} from "./app/app"
import {ClientSettings} from "./app/clientsettings.service";

//alert("Hellow from webpack!" + CONSTANTS.REL_FATHER)

export const GENOCONSTANTS = CONSTANTS;

//genoapp_init()

export function initializeGenogram(uiSettings){
    var clientSettings = new ClientSettings(uiSettings.QUERY_STRING);
    if(clientSettings.isPreviewMode() || clientSettings.isMultiPreviewMode() ){
        loadGenogramVersionImage(clientSettings)
    } else {
    genoapp_init(clientSettings)
    }
}

export function showDocumentInModal(url){
    console.debug("hey" + url);
    showGenogramVersionImageInWindow(url)

}

export function printGenoDiagram(){
    printDiagram();
}

export function printEcomapDiagram(){
    ecomapherlper_printEcomapDiagram();
}

export function refreshDiagram(){
    reloadDiagram();
}

export function loadGenogramDebugWindow(){
    app_loadGenogramDebugWindow();
}

export function applyGenogramDebugData(){
    app_applyGenogramDebugData(fld_genogrammarkup.value)
}



export function searchAndLoadPersonGraph(event){
    //console.debug("Person graph to be loaded" + pref-search.value());
   // alert("yey");
    event.preventDefault();
    

    addPersonandExplorePersonIDToDiagram(inputPersonID.value, dataDepthInputID.value);
}

export function saveGenogramVersion(){

    //alert("create version called")
    console.debug("save Genogram called");

    //createGenogramVersion
    //var personId = fld_personId.value;
    //var contactId = fld_cid.value; // load the contactID into the load settings.
    //var imageData = fld_cid.value;
    var comments = fld_comments_genogram.value;




    createGenogramVersion(comments)

}

export function saveEcomapVersion(){

    //alert("create version called")
    console.debug("save Ecomap called");

    //createGenogramVersion
    //var personId = fld_personId.value;
    //var contactId = fld_cid.value; // load the contactID into the load settings.
    //var imageData = fld_cid.value;
    var comments = fld_comments_ecomap.value;




    app_createEcomapVersion(comments)

}




export function expandNode(event, nodeObj){

 var personId = nodeObj.part.data.pid ;
 addPersonandExplorePersonIDToDiagram(personId, dataDepthInputID.value);

}

export function expandNode1(event, nodeObj){
    var personId = nodeObj.part.data.pid ;
    addPersonandExplorePersonIDToDiagram(personId, 1);
    
}

export function expandNode2(event, nodeObj){
    var personId = nodeObj.part.data.pid ;
    addPersonandExplorePersonIDToDiagram(personId, 2);
    
}

export function expandNode3(event, nodeObj){
    var personId = nodeObj.part.data.pid ;
    addPersonandExplorePersonIDToDiagram(personId, 3);
    
}

export function showProfile(event, nodeObj){
    var contactId  = nodeObj.part.data.cid ;
    console.debug("contact id ="+ contactId);
    showCRMProfile(contactId);

}

export function showPersonAttributes(event, nodeObj){
    var personId  = nodeObj.part.data.pid ;
    console.debug("personID ="+ personId);
    app_showPersonAttributes(personId);

}

export function showPersonNetwork(event, nodeObj){

    var contactId  = nodeObj.part.data.cid ;
    console.debug("contact id to be shown in network view="+ contactId);
    showPersonNetworkInGraph(contactId);

}

export function redactNode(event, nodeObj){
    var personId = nodeObj.part.data.pid ;
    app_redactNode(nodeObj);
    
}

export function redactEcomapNode(event, nodeObj){
    var personId = nodeObj.part.data.pid ;
    app_ecomap_redactNode(nodeObj);
    
}

export function showAdvancedPersonDetails(selectVal){
   // console.log("showAdvancedPersonDetails called" )
    app_showAdvancedPersonDetails(personDetailsSwitch.checked);
    reloadDiagram();
   
}

export function showEcoMap(event, nodeObj){
    var personId = nodeObj.part.data.pid ;
    if(personId == null) return ;
    app_showEcoMap(personId);

}

export function enableFreeHand_Genogram(){
    app_enableFreeHand_Genogram();

}

export function toggleFreeHand(flag){
    app_ReenableFreeHand(flag)
}

export function addCommentsBoxToGenogram(){
    app_addCommentsBoxToGenogram();
}

export function addCommentsBoxToEcomap(){
    app_addCommentsBoxToEcomap();
}

