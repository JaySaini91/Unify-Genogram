import * as CONSTANTS from "./app/utils/constants.js" ;
import "./main.scss";
import {genoapp_init} from "./app/app";
import {printDiagram} from "./app/genogram/genogramhelper2.js"
import {reloadDiagram } from "./app/app"
import {addPersonandExplorePersonIDToDiagram} from "./app/app"
import {createGenogramVersion} from "./app/app"
import {showCRMProfile} from "./app/app"

//alert("Hellow from webpack!" + CONSTANTS.REL_FATHER)
if(dataDepthInputID) dataDepthInputID.value = 1
genoapp_init()

export function printGenoDiagram(){
    printDiagram();
}

export function refreshDiagram(){
    reloadDiagram();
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
    createGenogramVersion()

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