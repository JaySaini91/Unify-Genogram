import * as CONSTANTS from "./utils/constants.js";
import { AppAuthenticator } from "./authenticator/appauthenticator.service";
import { StaticRelationshipLookup } from "./utils/staticrelationshiplookup.service";
import { GenogramRenderer } from "./genogram/genogramrender.service";
import { D3GraphRenderer } from "./graph/d3graphrenderer.service";
import { getImageData, initGenogram, myDiagram } from "./genogram/genogramhelper2.js"; 
import { getEcomapImageData, addCommentsBoxToEcomap } from "./ecomaps/ecomaphelper.js";
import { _setUpDebugMarkup, initFreeHand, ReenableFreeHand, addCommentsBoxToGenogram} from "./genogram/genogramhelper2.js"; 
import { UnifyCRMODataProvider } from "./dataprovider/unifycrmodataprovider.service";
import { ProfileViewHandler } from "./profile/profileviewhandler.service";
import { escapeJSON } from "./utils/util.js";
import * as go from 'gojs';
import * as graphlib from "@dagrejs/graphlib";
import * as goFigures from "./lib/Figures.js"
//import * as goRadialLayout from "./lib/RadialLayout.js"
import { Preview } from "./preview/preview.service.js";
import {GenogramRedactHandler} from "./actions/geno_redacthandler.service.js"
import { EcoMapRedactHandler } from "./actions/ecomap_redacthandler.service.js";
import { initEcomap } from "./ecomaps/ecomaphelper.js";
import { EcoMapRenderer } from "./ecomaps/ecomaprenderer.service.js";

//import * as d3 from "d3";

var loadSettings;
//let myDiagram;

export function genoapp_init(clientSettings) {
   if (dataDepthInputID) dataDepthInputID.value = 1
   loadSettings = getSettings(clientSettings);
   var g = new graphlib.Graph(); // TODO: how to import this
   let relationshipLookUp = new StaticRelationshipLookup(loadSettings);
   let authenticator = new AppAuthenticator(loadSettings);
   loadSettings.authenticator = authenticator;
   loadSettings.relationshipLookup = relationshipLookUp;
   loadSettings._person_rel_read_check = new Object();
   //loadSettings.personID = personID;
   loadSettings.graph = g;
   loadSettings.graphEdgeCollection = {"1":"default"};
   //initEcomap();
  // return ;
   //initGenogram();
   //Load data //
   let dataProvider = null;
   if (loadSettings.mode == CONSTANTS.SETTING_MODE_CRM)
      dataProvider = new UnifyCRMODataProvider(loadSettings);    // SIT11    
   loadSettings.DataProvider = dataProvider;
   /**Initialize redation handlers. */
   loadSettings.RedactHandler = new GenogramRedactHandler(loadSettings);
   loadSettings.EcoMapRedactHandler = new EcoMapRedactHandler(loadSettings);
   // One of data provider.
  
   var backendDataSet = dataProvider.readData(loadSettings).then(() => {
      console.debug("data red from CRM");
     
     initGenogram(loadSettings);
     
      
      let genogramRenderer = new GenogramRenderer(loadSettings);
      loadSettings.render = genogramRenderer;
      genogramRenderer.render(loadSettings);

      //let d3graphRederer = new D3GraphRenderer(loadSettings);
      loadSettings.graphRender = new D3GraphRenderer(loadSettings);

      loadSettings.graphRender.render(loadSettings);
      initEcomap(loadSettings);
      loadSettings.ecomapRender = new EcoMapRenderer(loadSettings);
      loadSettings.ecomapRender.render(loadSettings);
      




   })
      .catch((e) => {
         console.debug("Error adding person to graph" + e.message);
         console.debug(e.stack);

         console.debug("Initializing Blank Genogram");
         initGenogram(loadSettings);
         let genogramRenderer = new GenogramRenderer(loadSettings);
         loadSettings.render = genogramRenderer;
         loadSettings.graphRender = new D3GraphRenderer(loadSettings);
         initEcomap(loadSettings);
         loadSettings.ecomapRender = new EcoMapRenderer(loadSettings);
         loadSettings.ecomapRender.render(loadSettings);
         

      });
   console.debug("Am done--------------");


}

// /** Is this used. This should be deleted */
// export function genogram_init_pit(personId, graphData) {
//    loadSettings = getSettings();
//    //var g = new graphlib.Graph(); // TODO: how to import this
//    var g = graphlib.json.read(JSON.parse(graphData));
//    let relationshipLookUp = new StaticRelationshipLookup(loadSettings);
//    let authenticator = new AppAuthenticator(loadSettings);
//    loadSettings.authenticator = authenticator;
//    loadSettings.relationshipLookup = relationshipLookUp;
//    loadSettings._person_rel_read_check = new Object();
//    loadSettings.personID = personID;
//    loadSettings.graph = g;
//    //initGenogram();
//    //Load data //
//    let dataProvider = null;
//    if (loadSettings.mode == CONSTANTS.SETTING_MODE_CRM)
//       dataProvider = new UnifyCRMODataProvider(loadSettings);    // SIT11    
//    loadSettings.DataProvider = dataProvider;
//    console.debug("data red from CRM");
//    initGenogram();
//    let genogramRenderer = new GenogramRenderer(loadSettings);
//    loadSettings.render = genogramRenderer;
//    genogramRenderer.render(loadSettings);

//    //let d3graphRederer = new D3GraphRenderer(loadSettings);
//    loadSettings.graphRender = new D3GraphRenderer(loadSettings);

//    loadSettings.graphRender.render(loadSettings);
// }

export function appendPersonGraphToDiagram(personIdInput, depth) {

   var personID = personIdInput // Aaron Smith SIT11
   loadSettings.personID = personID;
   if(loadSettings.clientSettings != null){
      loadSettings.clientSettings.set(CONSTANTS.CLIENT_SETTING_PERSON_ID, personIdInput)
      loadSettings.clientSettings.set(CONSTANTS.CLIENT_SETTING_CONTACT_ID, null)  

   }
   loadSettings.level = depth; // ensure it is an integer less that 25
   loadSettings._person_rel_read_check = new Object(); // reseting the read array
   //loadSettings.DataProvider.
   loadSettings.DataProvider.readData(loadSettings).then(() => {
      console.debug("adding new person graph to diagram");
      //initGenogram(); already initialized.

      loadSettings.render.render(loadSettings);
      loadSettings.graphRender.render(loadSettings);
      loadSettings.ecomapRender.render(loadSettings);


   })
   .catch((e) => {

      console.debug("Error adding person to graph" + e.message);
      console.debug(e.stack);
      
      //initGenogram();
      //let genogramRenderer = new GenogramRenderer(loadSettings);
      //loadSettings.render = genogramRenderer;
      //loadSettings.graphRender = new D3GraphRenderer(loadSettings);

   });


}

function getAccessToken() { // This needs to be deleted

   var myHeaders = new Headers();
   myHeaders.append("Content-Type", "application/x-www-form-urlencoded");
   //myHeaders.append("Cookie", "esctx=XXX; fpc=XXX; stsservicecookie=estsfd; x-ms-gateway-slice=estsfd");

   var urlencoded = new URLSearchParams();
   urlencoded.append("grant_type", "client_credentials");
   urlencoded.append("client_id", "05ee53cb-5f96-480f-9b88-ef4397ac8571");
   urlencoded.append("client_secret", "***");
   urlencoded.append("resource", "https://unify-genopoc.api.crm6.dynamics.com");

   var requestOptions = {
      method: 'POST',
      headers: myHeaders,
      body: urlencoded,
      redirect: 'follow'
   };

   fetch("https://login.microsoftonline.com/95b907c2-752b-4850-88ad-86939ce522f0/oauth2/token", requestOptions)
      .then(response => response.text())
      .then(result => console.log(result))
      .catch(error => console.log('error', error));
}

export function reloadDiagram() {

   loadSettings.render.render(loadSettings);
   loadSettings.ecomapRender.render(loadSettings); // reload ecomaps as well
}

export function addPersonandExplorePersonIDToDiagram(personIdInput, depth) {
   appendPersonGraphToDiagram(personIdInput, depth);
}

export function showCRMProfile(contactId) {
   var viewHandler = new ProfileViewHandler(loadSettings);
   viewHandler.showProfileInCRM(contactId)
}

export function showPersonNetworkInGraph(contactId) {

   loadSettings.graphRender.showPerson(contactId)
}

export function showGenogramVersionImageInWindow(url){
   var previewHandler = new Preview(loadSettings);
   previewHandler.openDiagramInWindow(url);
}

export function loadGenogramVersionImage(clientSettings) {

   loadSettings = getSettings(clientSettings);

   let authenticator = new AppAuthenticator(loadSettings);
   loadSettings.authenticator = authenticator;

   let dataProvider = null;
   if (loadSettings.mode == CONSTANTS.SETTING_MODE_CRM)
      dataProvider = new UnifyCRMODataProvider(loadSettings);    // SIT11    
   loadSettings.DataProvider = dataProvider;
   if (clientSettings.isPreviewMode()) {
      dataProvider.getGenogramVersionInformation(loadSettings.clientSettings.get(CONSTANTS.CLIENT_SETTING_SOURCE_ENTITY_ID)).then((data) => {
         console.debug("data red from CRM");
         var previewHandler = new Preview(loadSettings);
         previewHandler.renderSingleImage(data);
      })
         .catch((e) => {

            console.debug("Show error" + e.message);

         });
   }

   if (clientSettings.isMultiPreviewMode()) {
      dataProvider.getAllGenogramVersionForContact(loadSettings.clientSettings.get(CONSTANTS.CLIENT_SETTING_CONTACT_ID)).then((data) => {
         console.debug("data red from CRM");
         var previewHandler = new Preview(loadSettings);
         previewHandler.addToCarousel(data)
      })
         .catch((e) => {

            console.debug("Show error" + e.message);

         });
   }



   console.debug("Am done--------------");

}

export function createGenogramVersion(comments) {
   var imageData = getImageData();
   console.debug(imageData);
   //console.d

   var base64ContentOfImage = imageData.src.replace("data:image/png;base64,", "");//data:image/png;base64, 
   //base64ContentOfImage = imageData.src.replace("data:image/jpeg;base64,", ""); 
   //base64ContentOfImage = imageData.src.replace("data:image/gif;base64,", ""); 
   //base64ContentOfImage = imageData.src.replace("data:image/bmp;base64,", "");
   loadSettings.DataProvider.createGenogramVersion(loadSettings.personID, loadSettings.contactID, base64ContentOfImage, escapeJSON(JSON.stringify(graphlib.json.write(loadSettings.graph))), comments, CONSTANTS.GENO_VERSION_OBJECT_TYPE_GENOGRAM, null);
}

export function app_createEcomapVersion(comments) {
   var imageData = getEcomapImageData();  
   var base64ContentOfImage = imageData.src.replace("data:image/png;base64,", "");
   loadSettings.DataProvider.createGenogramVersion(loadSettings.personID, loadSettings.contactID, base64ContentOfImage, escapeJSON(JSON.stringify(graphlib.json.write(loadSettings.graph))), comments, CONSTANTS.GENO_VERSION_OBJECT_TYPE_ECOMAP, null);
}


function getSettings(clientSettings) {
   let settings = new Object();
   settings.clientSettings = clientSettings;
   settings.personID = clientSettings.get(CONSTANTS.CLIENT_SETTING_PERSON_ID);
   settings.mode = CONSTANTS.SETTING_MODE_CRM;
   settings.edit = "false";
   settings.canvasContainer = myDiagramDiv;
   settings.serviceURL = "";
   settings.level = 2;
   return settings

}

export function app_loadGenogramDebugWindow(){

   fld_genogrammarkup.value = JSON.stringify(loadSettings.renderInput_Original, undefined, 4);
}

export function app_applyGenogramDebugData(debugDataSet){
   _setUpDebugMarkup(JSON.parse(debugDataSet));
}

export function app_redactNode(nodeObj){

   //var redactHandler = new GenogramRedactHandler(loadSettings);
   loadSettings.RedactHandler.redactNodeOnCanvas(nodeObj)
   return ;

}

export function app_ecomap_redactNode(nodeObj){

   //var redactHandler = new GenogramRedactHandler(loadSettings);
   loadSettings.EcoMapRedactHandler.redactNodeOnCanvas(nodeObj)
   return ;

}

export function app_showAdvancedPersonDetails(toggleShowAdvanceFields){
loadSettings.showAdvancedPersonDetails = toggleShowAdvanceFields ;
}

export function app_showPersonAttributes(personId){

   var viewHandler = new ProfileViewHandler(loadSettings);
   viewHandler.showPersonAttributes(personId)

   return;
   

}

export function app_showEcoMap(personId){

   loadSettings.ecomapRender.render(loadSettings, personId); // reload ecomaps as well

}

export function app_enableFreeHand_Genogram(){

   initFreeHand();

}

export function app_ReenableFreeHand(flag){
   ReenableFreeHand(flag)
}

export function app_addCommentsBoxToGenogram(){
   addCommentsBoxToGenogram();
}


export function app_addCommentsBoxToEcomap(){
   addCommentsBoxToEcomap();
}