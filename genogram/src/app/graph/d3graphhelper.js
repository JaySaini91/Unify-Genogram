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
   var graphNodeData = loadSettings.DataProvider.getGraphDataAsJSON().nodes.find(p => { return p.v == node.id }).value;
   if(graphNodeData.personID){
      var viewHandler = new ProfileViewHandler(loadSettings);
      viewHandler.showPersonAttributes(graphNodeData.personID)
      console.debug("On graph click node called");
   }
   return ;

 
 } 