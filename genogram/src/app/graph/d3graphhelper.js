import * as d3 from 'd3';
import * as Neo4jd3 from "../lib/neo4jd3/js/neo4jd3" 
import { ProfileViewHandler } from "../profile/profileviewhandler.service";

//var neo4jd3 = null

export function loadD3Graph(renderInput, personID, personFullName, loadSettings) {               
    //var neo4jData = neo4jd3;
    var neo4jData = null;
    if(renderInput)
     neo4jData = renderInput;
    console.log(JSON.stringify(renderInput))
    var neo4jd3Obj = new Neo4jd3('#neo4jd3', {
       highlight: [
          {
             class: personID,
             property: 'fullName',
             value: personFullName
          }
       ],
       icons: {
          //                        'Address': 'home',
          'Api': 'gear',
          //                        'BirthDate': 'birthday-cake',
          'Cookie': 'paw',
          //                        'CreditCard': 'credit-card',
          //                        'Device': 'laptop',
          'Email': 'at',
          'Git': 'git',
          'Github': 'github',
          'Google': 'google',
          //                        'icons': 'font-awesome',
          'Ip': 'map-marker',
          'Issues': 'exclamation-circle',
          'Language': 'language',
          'Options': 'sliders',
          'Password': 'lock',
          'Phone': 'phone',
          'Project': 'folder-open',
          'SecurityChallengeAnswer': 'commenting',
          'User': 'user',
          'zoomFit': 'arrows-alt',
          'zoomIn': 'search-plus',
          'zoomOut': 'search-minus'
       },
       images: {
          'Address': 'neo4jd3/img/twemoji/1f3e0.svg',
          //                        'Api': 'img/twemoji/1f527.svg',
          'BirthDate': 'neo4jd3/img/twemoji/1f382.svg',
          'Cookie': 'neo4jd3/img/twemoji/1f36a.svg',
          'CreditCard': 'neo4jd3/img/twemoji/1f4b3.svg',
          'Device': 'neo4jd3/img/twemoji/1f4bb.svg',
          'Email': 'neo4jd3/img/twemoji/2709.svg',
          'Git': 'neo4jd3/img/twemoji/1f5c3.svg',
          'Github': 'neo4jd3/img/twemoji/1f5c4.svg',
          'icons': 'neo4jd3/img/twemoji/1f38f.svg',
          'Ip': 'neo4jd3/img/twemoji/1f4cd.svg',
          'Issues': 'neo4jd3/img/twemoji/1f4a9.svg',
          'Language': 'neo4jd3/img/twemoji/1f1f1-1f1f7.svg',
          'Options': 'neo4jd3/img/twemoji/2699.svg',
          'Password': 'neo4jd3/img/twemoji/1f511.svg',
          //                        'Phone': 'img/twemoji/1f4de.svg',
          'Project': 'neo4jd3/img/twemoji/2198.svg',
          'Project|name|neo4jd3': 'neo4jd3/img/twemoji/2196.svg',
          //                        'SecurityChallengeAnswer': 'img/twemoji/1f4ac.svg',
          'User': 'neo4jd3/img/twemoji/1f600.svg'
          //                        'zoomFit': 'img/twemoji/2194.svg',
          //                        'zoomIn': 'img/twemoji/1f50d.svg',
          //                        'zoomOut': 'img/twemoji/1f50e.svg'
       },
       minCollision: 60,
       neo4jData: neo4jData,
      // neo4jDataUrl: 'https://eisman.github.io/neo4jd3/json/neo4jData.json',
       nodeRadius: 25,
       onNodeClick: function(node){
         onclickOfGraphNode2(node, loadSettings);
       },
       onNodeDoubleClick: function(node){
         onDoubleClickOfGraphNode(node, loadSettings);
       },
       // Add context menu https://gilfink.medium.com/adding-a-context-menu-to-d3-force-graph-def5f197f343#:~:text=Creating%20a%20D3%20Context%20Menu&text=The%20createContextMenu%20function%20will%20receive,prevent%20the%20browser%20regular%20behavior.
      //  onNodeDoubleClick2: function (node) {
      //     switch (node.id) {
      //        case '25':
      //           // Google
      //           window.open(node.properties.url, '_blank');
      //           break;
      //        default:
      //           var maxNodes = 5,
      //              data = neo4jd3.randomD3Data(node, maxNodes);
      //           neo4jd3.updateWithD3Data(data);
      //           break;
      //     }
      //  },
       onRelationshipDoubleClick: function (relationship) {
          console.log('double click on relationship: ' + JSON.stringify(relationship));
       },
       zoomFit: true
    });

    return neo4jd3Obj ;
 }

 function onDoubleClickOfGraphNode(node, loadSettings){
      var viewHandler = new ProfileViewHandler(loadSettings);
   var graphNodeData = loadSettings.DataProvider.getGraphDataAsJSON().nodes.find(p => { return p.v == node.id }).value;
   viewHandler.showProfileInCRM(graphNodeData.contactID)
 }

 function onclickOfGraphNode2(node, loadSettings) { 
   console.debug("On graph click node called");
   //alert(node.id);
   var graphNodeData = loadSettings.DataProvider.getGraphDataAsJSON().nodes.find(p => { return p.v == node.id }).value;
   fld_pid.value = (graphNodeData.personID)? graphNodeData.personID:null ;
   fld_cid.value = (graphNodeData.contactID)? graphNodeData.contactID:null ;
   fld_rel.value = (graphNodeData.relationshipName)? graphNodeData.relationshipName:null ;
   fld_name.value = (graphNodeData.fullName)? graphNodeData.fullName:null ;
   fld_address.value = (graphNodeData.address)? graphNodeData.address:null ;
   fld_gender.value = (graphNodeData.sexText)? graphNodeData.sexText:null ;
   fld_ethinicity.value = (graphNodeData.ethnicity)? graphNodeData.ethnicity:null ;
   fld_dob.value = (graphNodeData.dob)? graphNodeData.dob:null ;
   fld_cul_identity.value = (graphNodeData.culturalbackgroundText)? graphNodeData.culturalbackgroundText:null ;
   
   //alert(graphNodeData.fullName)
   return;
   //alert("Clicked on " + obj.part.data.pid);
   fld_pid.value =  (obj.part.data.pid)?obj.part.data.pid:null;
   //if(obj.part.data.pid) fld_pid.value = obj.part.data.pid; else 
   //if(obj.part.data.cid) fld_cid.value = obj.part.data.cid;
   fld_cid.value = (obj.part.data.cid)?obj.part.data.cid:null;
   //if(obj.part.data.rel) fld_rel.value = obj.part.data.rel;
   fld_rel.value =  (obj.part.data.rel)?obj.part.data.rel:null;
   //if(obj.part.data.n)fld_name.value = obj.part.data.n;
   fld_name.value = (obj.part.data.n)?obj.part.data.n:null;
   //if(obj.part.data.address) fld_address.value = obj.part.data.address;
   fld_address.value = (obj.part.data.address)?obj.part.data.address:null;
   //if(obj.part.data.sexText) fld_gender.value = obj.part.data.sexText;
   fld_gender.value = (obj.part.data.sexText)?obj.part.data.sexText: null;
   //if(obj.part.data.ethnicity) fld_ethinicity.value = obj.part.data.ethnicity;
   fld_ethinicity.value = (obj.part.data.ethnicity)? obj.part.data.ethnicity:null;
   //if(obj.part.data.dob) fld_dob.value = obj.part.data.dob;
   fld_dob.value = (obj.part.data.dob)?obj.part.data.dob:null;
   //if(obj.part.data.culturalbackgroundText) fld_cul_identity.value = obj.part.data.culturalbackgroundText;
   fld_cul_identity.value = (obj.part.data.culturalbackgroundText)?obj.part.data.culturalbackgroundText:null;
 
 } 