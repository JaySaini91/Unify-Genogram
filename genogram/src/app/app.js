import * as CONSTANTS from "./utils/constants.js" ;
import { AppAuthenticator } from "./authenticator/appauthenticator.service";
import { StaticRelationshipLookup } from "./utils/staticrelationshiplookup.service";
import { GenogramRenderer } from "./genogram/genogramrender.service";
import { D3GraphRenderer } from "./graph/d3graphrenderer.service";
import { initGenogram } from "./genogram/genogramhelper2.js";
import {UnifyCRMODataProvider} from "./dataprovider/unifycrmodataprovider.service";
import * as go from 'gojs';
import * as graphlib  from "@dagrejs/graphlib";
//import * as d3 from "d3";

var loadSettings;
let myDiagram;

export function genoapp_init() {
    //getAccessToken(); This needs to be deleted
    //var personID = "9308043U"
    var personID = "9500348H" // Aaron Smith SIT11
    
    personID = (location.hostname.indexOf("crm6.dynamics.com") > 0)?"9312169N":"9500348H";
    loadSettings = getSettings();
    var g = new graphlib.Graph(); // TODO: how to import this
    let relationshipLookUp = new StaticRelationshipLookup(loadSettings);
    let authenticator = new AppAuthenticator(loadSettings);
    loadSettings.authenticator = authenticator;
    loadSettings.relationshipLookup = relationshipLookUp;
    loadSettings._person_rel_read_check = new Object();
    loadSettings.personID = personID;
    loadSettings.graph = g;
    //initGenogram();
    //Load data //
    let dataProvider = null;
   if (loadSettings.mode == CONSTANTS.SETTING_MODE_CRM)
      dataProvider = new UnifyCRMODataProvider(loadSettings);    // SIT11    
      loadSettings.DataProvider = dataProvider;
   // One of data provider.
   var backendDataSet = dataProvider.readData(loadSettings).then(() => {
      console.debug("data red from CRM");
      initGenogram();
      let genogramRenderer = new GenogramRenderer(loadSettings);
      loadSettings.render = genogramRenderer;
      genogramRenderer.render(loadSettings);
   
      let d3graphRederer = new D3GraphRenderer(loadSettings);
       
      d3graphRederer.render(loadSettings);
   

    }); 
    console.debug("Am done--------------");

   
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

    loadSettings.render.render(loadSettings)
 }

 function getSettings() {
    let settings = new Object();
    settings.mode = CONSTANTS.SETTING_MODE_CRM;
    settings.edit = "false";
    settings.canvasContainer = myDiagramDiv;
    settings.serviceURL = "";
    settings.level = 3;
    return settings

 }