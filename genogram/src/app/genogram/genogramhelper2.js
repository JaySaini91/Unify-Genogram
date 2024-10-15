import { reloadDiagram } from "../app";
import * as CONSTANTS from "../utils/constants.js";
import * as go from "gojs";
//import { createTemplate_M } from "./geno_template_M";
//import { createTemplate_F } from "./geno_template_F";
import { createTemplate_FOCUS } from "./geno_template_FOCUS";
//import { createTemplate_NB } from "./geno_template_NB";
import {createTemplate_G} from "./geno_template_G";

export let myDiagram = null;
var diagramLoadSettings = null;
var pathPrefix = "/webresources/";
//var pathPrefix = "./images/";
export function renderGenoDiagramData(transformedDataSet, focusElement) {
  setupDiagram(myDiagram, transformedDataSet, focusElement);
  // const $ = go.GraphObject.make;
  // var countString = "Node Count = " + myDiagram.model.nodeDataArray.length;
  // myDiagram.add(
  //   $(go.Part, { location: new go.Point(0, -40) },
  //     $(go.TextBlock,  countString, { font: "bold 24pt sans-serif", stroke: "green" })));
}

export function _setUpDebugMarkup(debugDataSet) {
  setupDiagram(myDiagram, debugDataSet, null);
}

export function refreshSetupDiagram() {
  setupDiagram(
    myDiagram,
    [
      {
        key: 1,
        n: "Jennifer Matrix",
        s: "PF",
        m: -1,
        f: -2,
        a: ["C", "F", "K"],
        pid: "9308043U",
        rel: "Self",
      },
      {
        key: 2,
        n: "Vincent Benedict",
        s: "M",
        m: -1,
        f: -2,
        a: ["B", "H", "K"],
        pid: "9308063E",
        rel: "Brother",
      },
      {
        key: 3,
        n: "John Connor",
        s: "M",
        m: -3,
        f: -4,
        a: ["B", "H", "K"],
        pid: "9308063E",
        rel: "Uncle",
      },
      {
        key: -1,
        n: "Helen Tasker",
        s: "F",
        m: -5,
        f: -6,
        vir: -2,
        a: ["A", "S"],
        pid: "9308062C",
        rel: "Mother",
      },
      {
        key: -2,
        n: "John Matrix",
        s: "M",
        m: -3,
        f: -4,
        ux: -1,
        a: ["E", "S"],
        pid: "9308044X",
        rel: "Father",
      },
      {
        key: -3,
        n: "Sarah Connor",
        s: "F",
        m: 0,
        f: 0,
        vir: -4,
        a: ["A", "S"],
        pid: "9308118D",
        rel: "Grand-Mother",
      },
      {
        key: -4,
        n: "Kyle Reese",
        s: "M",
        m: 0,
        f: 0,
        ux: -3,
        a: ["E", "S"],
        pid: "9308117A",
        rel: "Grand-Father",
      },
      // Helen Taskers's parents
      {
        key: -6,
        n: "John Tasker",
        s: "M",
        m: 0,
        f: 0,
        ux: -5,
        a: ["E", "S"],
        pid: "F308117A",
        rel: "Maternal Grand Father",
      },
      {
        key: -5,
        n: "Unknown",
        s: "UF",
        m: 0,
        f: 0,
        vir: -6,
        pid: "F208117A",
        rel: "Maternal Grand Mother",
      },
      {
        key: -7,
        n: "Unknown",
        s: "UF",
        m: 0,
        f: 0,
        pid: "F208118A",
        rel: "Partner",
      },
    ],
    1
  );

  return;
}

function changeColor(e, obj) {
  diagram.commit(function (d) {
    // get the context menu that holds the button that was clicked
    var contextmenu = obj.part;
    // get the node data to which the Node is data bound
    var nodedata = contextmenu.data;
    // compute the next color for the node
    var newcolor = "lightblue";
    switch (nodedata.color) {
      case "lightblue":
        newcolor = "lightgreen";
        break;
      case "lightgreen":
        newcolor = "lightyellow";
        break;
      case "lightyellow":
        newcolor = "orange";
        break;
      case "orange":
        newcolor = "lightblue";
        break;
    }
    // modify the node data
    // this evaluates data Bindings and records changes in the UndoManager
    d.model.set(nodedata, "color", newcolor);
  }, "changed color");
}

export function initGenogram(loadSettings) {
  diagramLoadSettings = loadSettings;
  if (loadSettings.genogramDiagramInitialized) {
    console.debug("Diagram already initialized");
    return;
  }

  // Since 2.2 you can also author concise templates with method chaining instead of GraphObject.make
  // For details, see https://gojs.net/latest/intro/buildingObjects.html
  const $ = go.GraphObject.make;

  // myDiagram = $(go.Diagram, "myDiagramDiv", {
  //   initialAutoScale: go.Diagram.Uniform,
  //   "undoManager.isEnabled": true,
  //   "toolManager.mouseWheelBehavior": go.ToolManager.WheelZoom,
  //   // when a node is selected, draw a big yellow circle behind it
  //   nodeSelectionAdornmentTemplate: $(
  //     go.Adornment,
  //     "Auto",
  //     { layerName: "Grid" }, // the predefined layer that is behind everything else
  //     $(go.Shape, "Circle", { fill: "#c1cee3", stroke: null }),
  //     $(go.Placeholder, { margin: 2 })
  //   ),
  //   // use a custom layout, defined below
  //   layout: $(GenogramLayout, {
  //     direction: 90,
  //     layerSpacing: 30,
  //     columnSpacing: 10,
  //   }),
  // });
  go.Diagram.licenseKey = "288647e1b56743c702d90676423d6bbc5cf02d21de8616a05e5514a7ed5b3b16239ceb6a41d5de90d2f847af482d95dadac56a2192480732e43587d841e280ffb33575e1120c4fddf60173c4cdf279a9af7d78a296b027a78d7d88a1eabad39a09b8f5d41a9a0fa9397b07325361a955b2";
  myDiagram =
  new go.Diagram("myDiagramDiv",
    {
      "animationManager.isEnabled": false,
      initialAutoScale: go.AutoScale.Uniform,
      "toolManager.mouseWheelBehavior": go.WheelMode.Zoom,
      "undoManager.isEnabled": true,
      maxSelectionCount: 1,
      // when a node is selected, draw a big yellow circle behind it
      nodeSelectionAdornmentTemplate:
        $(go.Adornment, "Auto",
          { layerName: "Grid" },  // the predefined layer that is behind everything else
          $(go.Shape, "Circle", { fill: "#c1cee3", stroke: null }),
          $(go.Placeholder, { margin: 2 })
        ),
      layout:  // use a custom layout, defined above
        $(GenogramLayout, { direction: 90, layerSpacing: 30, columnSpacing: 10 })
    });

  function attrFill(a) {
    switch (a) {
      case "A":
        return "#00af54"; // green
      case "B":
        return "#e69aaf"; // pink Orange #f27935
      case "C":
        return "#d4071c"; // red
      case "D":
        return "#70bdc2"; // cyan
      case "E":
        return "#fcf384"; // gold
      case "F":
        return "#f27935"; // orange   pink #e69aaf
      case "G":
        return "#08488f"; // blue
      case "H":
        return "#866310"; // brown
      case "I":
        return "#9270c2"; // purple
      case "J":
        return "#a3cf62"; // chartreuse
      case "K":
        return "#91a4c2"; // lightgray bluish
      case "L":
        return "#af70c2"; // magenta
      case "S":
        return "#d4071c"; // red
      default:
        return "transparent";
    }
  }

  // determine the geometry for each attribute shape in a male;
  // except for the slash these are all squares at each of the four corners of the overall square
  const tlsq = go.Geometry.parse("F M1 1 l19 0 0 19 -19 0z");
  const trsq = go.Geometry.parse("F M20 1 l19 0 0 19 -19 0z");
  const brsq = go.Geometry.parse("F M20 20 l19 0 0 19 -19 0z");
  const blsq = go.Geometry.parse("F M1 20 l19 0 0 19 -19 0z");
  const slash = go.Geometry.parse("F M38 0 L40 0 40 2 2 40 0 40 0 38z");
  function maleGeometry(a) {
    switch (a) {
      case "A":
        return tlsq;
      case "B":
        return tlsq;
      case "C":
        return tlsq;
      case "D":
        return trsq;
      case "E":
        return trsq;
      case "F":
        return trsq;
      case "G":
        return brsq;
      case "H":
        return brsq;
      case "I":
        return brsq;
      case "J":
        return blsq;
      case "K":
        return blsq;
      case "L":
        return blsq;
      case "S":
        return slash;
      default:
        return tlsq;
    }
  }

  // determine the geometry for each attribute shape in a female;
  // except for the slash these are all pie shapes at each of the four quadrants of the overall circle
  const tlarc = go.Geometry.parse("F M20 20 B 180 90 20 20 19 19 z");
  const trarc = go.Geometry.parse("F M20 20 B 270 90 20 20 19 19 z");
  const brarc = go.Geometry.parse("F M20 20 B 0 90 20 20 19 19 z");
  const blarc = go.Geometry.parse("F M20 20 B 90 90 20 20 19 19 z");
  function femaleGeometry(a) {
    switch (a) {
      case "A":
        return tlarc;
      case "B":
        return tlarc;
      case "C":
        return tlarc;
      case "D":
        return trarc;
      case "E":
        return trarc;
      case "F":
        return trarc;
      case "G":
        return brarc;
      case "H":
        return brarc;
      case "I":
        return brarc;
      case "J":
        return blarc;
      case "K":
        return blarc;
      case "L":
        return blarc;
      case "S":
        return slash;
      default:
        return tlarc;
    }
  }

  function nonbinaryGeometry(a) {
    return tlarc;
  }

  function expandNode_old(e, nodeObj) {
    console.debug("request to load");
    var personId = nodeObj.part.data.pid;
  }

  var ageVerificationMap = {

    "VERIFIED" : "V",
    "REPORTED" : "R",
    "ESTIMATED": "E"
  };
  function ageVerificationCodeMap(age){
    if(age == null) return "";
    return (ageVerificationMap[age.toUpperCase()])? ageVerificationMap[age.toUpperCase()]:"";
  }

  function showMetalillness(hasMetalillness){
    var pathPrefix = "/webresources/";
        return pathPrefix+"hs_MC-Mental-illness.svg";
  }
  function showPhysicalillness(hasPhysicalillness){
    var pathPrefix = "/webresources/"
    return pathPrefix+"hs_MC-Physical-Illness.svg";
  }
  function showAlcoholabuse(hasAlcoholanddrugabuse){
    var pathPrefix = "/webresources/"
    return pathPrefix+"hs_MC-Alcohol-abuse.svg";
  }

  function showDrugabuse(hasAlcoholanddrugabuse){
    var pathPrefix = "/webresources/"
    return pathPrefix+"hs_MC-Drug-abuse.svg";
  }

  function showAdvancedPersonFields(val){
  // return false ;
    if(val && val.includes("Unknown")) return false ;
    if(diagramLoadSettings.showAdvancedPersonDetails){
      return true;
    }
    else return false ;
  }

  function showRelationships(data){
    if(data.rel_verified){
      return data.rel
    }
    else return "-----"

  }

  /**This function is used to bind source on the relationship links */
function getRelationshipImage(data){
  if (data && data.separated) return pathPrefix + "hs_Relationship-icon-separated.svg";
  else if (data && data.divorced) return pathPrefix + "hs_Relationship-icon-divorced.svg";
  else if (data && data.widowed) return pathPrefix + "hs_Relationship-icon-widowed.svg";
  else if (data && data.defacto) return pathPrefix + "hs_Relationship-icon-defacto.svg";
  else if (data && data.partnered) return pathPrefix + "hs_Relationship-icon-partnered.svg";
}

function showRelationStatus(data){
  return (data && (data.separated || data.divorced || data.widowed || data.defacto ))? true: false ;

}

function showRelationshipWithStokeColor(data){

  if(data && (data.defacto || data.partnered)){
    return "green";
  }  else if(data && (data.defacto || data.partnered || data.separated)){
    return "brown";
  }
  else return "#5d8cc1";
}

function showRelationshipWithStokeDash(data){

  if(data && (data.defacto || data.partnered)){
    return [4, 2];
  }  
  else return [];
}
 

  // two different node templates, one for each sex,
  // named by the category value in the node data object\

  var handlers = new Object();
  handlers.attrFill = attrFill;
  handlers.maleGeometry = maleGeometry;
  handlers.femaleGeometry = femaleGeometry;
  handlers.nonbinaryGeometry = nonbinaryGeometry;
  //handlers.onclickOfNode = onclickOfNode;
  handlers.reloadDiagram = reloadDiagram;
  handlers.ageVerificationCodeMap = ageVerificationCodeMap;
  handlers.showMetalillness = showMetalillness;
  handlers.showPhysicalillness = showPhysicalillness;
  handlers.showAlcoholabuse = showAlcoholabuse;
  handlers.showDrugabuse = showDrugabuse;
  handlers.showAdvancedPersonFields = showAdvancedPersonFields
  handlers.showRelationships = showRelationships
  //handlers.expandNode = expandNode;
  createTemplate_G(myDiagram, handlers,"M"); // Male
  createTemplate_G(myDiagram, handlers, "F"); // Female
  createTemplate_G(myDiagram, handlers, "G"); // Every one else other than Male and Female. G for Generic
  createTemplate_FOCUS(myDiagram, handlers); // Selected Person


  // the representation of each label node -- nothing shows on a Marriage Link
  myDiagram.nodeTemplateMap.add(
    "LinkLabel",
    $(go.Node, {
      selectable: false,
      width: 1,
      height: 1,
      fromEndSegmentLength: 20,
    })
  );

  myDiagram.linkTemplate = // for parent-child relationships
    $(
      go.Link,
      {
        routing: go.Link.Orthogonal,
        //curve: go.Curve.JumpOver, // Mohan
        corner: 5,
        layerName: "Background",
        selectable: true,
      },
      $(go.Shape, { stroke: "#424242", strokeWidth: 2 })
    );

  myDiagram.linkTemplateMap.add(
    "Marriage", // for marriage relationships
    $(
      go.Link,
      { selectable: true, layerName: "Background" },
      $(go.Shape, { strokeWidth: 2.5, /*stroke: "#5d8cc1" , strokeDashArray: [4, 2] */},
      new go.Binding("stroke", "", v => showRelationshipWithStokeColor(v)),
      new go.Binding("strokeDashArray", "", v => showRelationshipWithStokeDash(v))
      ),
      // $(go.Shape, "Line2",
      //     { position: new go.Point(40, 0), width: 12, height: 12, strokeWidth: 1, fill: "white", stroke: "black", portId: "" },
      //      new go.Binding("visible", "separated")),
      $(go.Picture, {
            width: 40, height: 40,
            margin: 2
          }, 
          new go.Binding("source", "", v => getRelationshipImage(v))
          ,new go.Binding("visible", "separated")),
      $(go.Picture, {
            width: 40, height: 40,
            margin: 2
          }, 
          new go.Binding("source", "", v => getRelationshipImage(v))
          ,new go.Binding("visible", "divorced")),
      $(go.Picture, {
            width: 40, height: 40,
            margin: 2
          }, 
          new go.Binding("source", "", v => getRelationshipImage(v))
          ,new go.Binding("visible", "widowed")),
      $(go.Picture, {
            width: 40, height: 40,
            margin: 2
          }, 
          new go.Binding("source", "", v => getRelationshipImage(v))
          ,new go.Binding("visible", "defacto")),
      // $(go.Picture, {
      //       width: 40, height: 40,
      //       margin: 2
      //     }, 
      //     new go.Binding("source", "", v => getRelationshipImage(v))
      //     ,new go.Binding("visible", "partnered")),
     
      // $(
      //   go.Panel,
      //   "Auto", // this whole Panel is a link label
      //   $(
      //     go.Shape,
      //     "XLine",
      //     { fill: "yellow", stroke: "blue" },
      //     new go.Binding("fill", "d", (k) => (k === 0 ? "" : 0)),
      //     new go.Binding("fill", "d", (k) => (k === 0 ? "" : 0)),
      //     new go.Binding("strokeWidth", "d", (k) => (k === 0 ? 0 : 0))
      //   )//,
      //   //$(go.TextBlock, { margin: 3 }, new go.Binding("text", "ds"))
      // )
    )
  );

  // myDiagram.linkTemplateMap.add("Marriage",  // for marriage relationships
  // $(go.Link,
  //   { selectable: false, layerName: "Background" },
  //   $(go.Shape, { strokeWidth: 2.5, stroke: "#5d8cc1" /* blue */ }),

  // ));

  loadSettings.genogramDiagramInitialized = true;
  return; // Initialization completed.

  // n: name, s: sex, m: mother, f: father, ux: wife, vir: husband, a: attributes/markers
  setupDiagram(
    myDiagram,
    [
      { key: 0, n: "Aaron", s: "M", m: -10, f: -11, ux: 1, a: ["C", "F", "K"] },
      { key: 1, n: "Alice", s: "F", m: -12, f: -13, a: ["B", "H", "K"] },
      { key: 2, n: "Bob", s: "M", m: 1, f: 0, ux: 3, a: ["C", "H", "L"] },
      { key: 3, n: "Barbara", s: "F", a: ["C"] },
      {
        key: 4,
        n: "Jennifer Matrix",
        s: "M",
        m: 1,
        f: 0,
        ux: 5,
        a: ["E", "H"],
      },
      { key: 5, n: "Brooke", s: "F", a: ["B", "H", "L"] },
      { key: 6, n: "Claire", s: "F", m: 1, f: 0, a: ["C"] },
      { key: 7, n: "Carol", s: "F", m: 1, f: 0, a: ["C", "I"] },
      { key: 8, n: "Chloe", s: "F", m: 1, f: 0, vir: 9, a: ["E"] },
      { key: 9, n: "Chris", s: "M", a: ["B", "H"] },
      { key: 10, n: "Ellie", s: "F", m: 3, f: 2, a: ["E", "G"] },
      { key: 11, n: "Dan", s: "M", m: 3, f: 2, a: ["B", "J"] },
      { key: "93333PM", n: "Elizabeth", s: "F", vir: 13, a: ["J"] },
      { key: 13, n: "David", s: "M", m: 5, f: 4, a: ["B", "H"] },
      { key: 14, n: "Emma", s: "F", m: 5, f: 4, a: ["E", "G"] },
      { key: 15, n: "Evan", s: "M", m: 8, f: 9, a: ["F", "H"] },
      { key: 16, n: "Ethan", s: "M", m: 8, f: 9, a: ["D", "K"] },
      { key: 17, n: "Eve", s: "F", vir: 16, a: ["B", "F", "L"] },
      { key: 18, n: "Emily", s: "F", m: 8, f: 9 },
      { key: 19, n: "Fred", s: "M", m: 17, f: 16, a: ["B"] },
      { key: 20, n: "Faith", s: "F", m: 17, f: 16, a: ["L"] },
      { key: 21, n: "Felicia", s: "F", m: "93333PM", f: 13, a: ["H"] },
      { key: 22, n: "Frank", s: "M", m: "93333PM", f: 13, a: ["B", "H"] },
      {
        key: 23,
        n: "Bill Guard P908976",
        s: "M",
        m: "93333PM",
        f: 13,
        a: ["B", "H"],
      },
      {
        key: "9308063E",
        n: "Mohan Jayanti",
        s: "M",
        m: "93333PM",
        f: 13,
        a: ["B", "H"],
      },

      // "Aaron"'s ancestors
      {
        key: -10,
        n: "Paternal Grandfather",
        s: "M",
        m: -33,
        f: -32,
        ux: -11,
        a: ["A", "S"],
      },
      { key: -11, n: "Paternal Grandmother", s: "F", a: ["E", "S"] },
      { key: -32, n: "Paternal Great", s: "M", ux: -33, a: ["F", "H", "S"] },
      { key: -33, n: "Paternal Great", s: "F", a: ["S"] },
      {
        key: -40,
        n: "Great Uncle",
        s: "M",
        m: -33,
        f: -32,
        a: ["F", "H", "S"],
      },
      { key: -41, n: "Great Aunt", s: "F", m: -33, f: -32, a: ["B", "I", "S"] },
      { key: -20, n: "Uncle", s: "M", m: -11, f: -10, a: ["A", "S"] },

      // "Alice"'s ancestors
      {
        key: -12,
        n: "Maternal Grandfather",
        s: "M",
        ux: -13,
        a: ["D", "L", "S"],
      },
      {
        key: -13,
        n: "Maternal Grandmother",
        s: "F",
        m: -31,
        f: -30,
        a: ["H", "S"],
      },
      { key: -21, n: "Aunt", s: "F", m: -13, f: -12, a: ["C", "I"] },
      { key: -22, n: "Uncle", s: "M", ux: -21 },
      { key: -23, n: "Cousin", s: "M", m: -21, f: -22 },
      { key: -30, n: "Maternal Great", s: "M", ux: -31, a: ["D", "J", "S"] },
      {
        key: -31,
        n: "Maternal Great",
        s: "F",
        m: -50,
        f: -51,
        a: ["B", "H", "L", "S"],
      },
      {
        key: -42,
        n: "Great Uncle",
        s: "M",
        m: -30,
        f: -31,
        a: ["C", "J", "S"],
      },
      { key: -43, n: "Great Aunt", s: "F", m: -30, f: -31, a: ["E", "G", "S"] },
      {
        key: -50,
        n: "Maternal Great Great",
        s: "F",
        vir: -51,
        a: ["D", "I", "S"],
      },
      { key: -51, n: "Maternal Great Great", s: "M", a: ["B", "H", "S"] },
    ],
    4 /* focus on this person */
  );
}

// create and initialize the Diagram.model given an array of node data representing people
function setupDiagram(diagram, array, focusId) {

  console.log("Setpu diagram called@@@@@@@@@@");
  diagram.model = new go.GraphLinksModel({
    // declare support for link label nodes
    linkLabelKeysProperty: "labelKeys",
    // this property determines which template is used
    //nodeCategoryProperty: "s",
    nodeCategoryProperty: "category",
    // if a node data object is copied, copy its data.a Array
    copiesArrays: true,
    // create all of the nodes for people
    nodeDataArray: array,
  });
  setupMarriages(diagram);
  setupParents(diagram);

  const node = diagram.findNodeForKey(focusId);
  //addTitle();
  if (node !== null) {
    diagram.select(node);
    node.elt(0).stroke = go.Brush.randomColor(); // Did not work
    node.elt(0).fill = go.Brush.randomColor(); // Did not work
  }

}

function setupDiagram2(diagram, array, focusId) {
  diagram.model =
    new go.GraphLinksModel(
      { // declare support for link label nodes
        linkLabelKeysProperty: "labelKeys",
        // this property determines which template is used
        // nodeCategoryProperty: "s",
        // if a node data object is copied, copy its data.a Array
        copiesArrays: true,
        // create all of the nodes for people
        nodeDataArray: array
      });
  setupMarriages(diagram);
  setupParents(diagram);

  const node = diagram.findNodeForKey(focusId);
  if (node !== null) node.isSelected = true;
}

function findMarriage(diagram, a, b) {
  // A and B are node keys
  const nodeA = diagram.findNodeForKey(a);
  const nodeB = diagram.findNodeForKey(b);
  if (nodeA !== null && nodeB !== null) {
    const it = nodeA.findLinksBetween(nodeB); // in either direction
    while (it.next()) {
      const link = it.value;
      // Link.data.category === "Marriage" means it's a marriage relationship
      if (link.data !== null && link.data.category === "Marriage") return link;
    }
  }
  return null;
}

// now process the node data to determine marriages
function setupMarriages(diagram) {
  const model = diagram.model;
  const nodeDataArray = model.nodeDataArray;
  for (let i = 0; i < nodeDataArray.length; i++) {
    const data = nodeDataArray[i];
    const key = data.key;
    let uxs = data.ux;
    if (uxs !== undefined) {
      if (typeof uxs === "number") uxs = [uxs];
      for (let j = 0; j < uxs.length; j++) {
        const wife = uxs[j];
        const wdata = model.findNodeDataForKey(wife);
        //if (key === wife || !wdata || wdata.s !== "F") { // Mohan on Saturday
        if (key === wife || !wdata) {
          // Mohan on Saturday
          console.log(
            "cannot create Marriage relationship with self or unknown person " +
              wife
          );
          continue;
        }
        const link = findMarriage(diagram, key, wife);
        if (link === null) {
          // add a label node for the marriage link
          const mlab = { s: "LinkLabel", category: "LinkLabel" };
          
          model.addNodeData(mlab);
          // add the marriage link itself, also referring to the label node
          const mdata = {
            from: key,
            to: wife,
            labelKeys: [mlab.key],
            category: "Marriage",
            d: data.d,
            ds: data.ds,
            separated: (isPartnerRelationshipStatus(data, wife, CONSTANTS.LINK_EXPARTNERLIST))? true:false,
            divorced: (isPartnerRelationshipStatus(data, wife, CONSTANTS.LINK_DIVORCEDLIST))? true:false,
            widowed: (isPartnerRelationshipStatus(data, wife, CONSTANTS.LINK_WIDOWEDLIST))? true:false,
            defacto: (isPartnerRelationshipStatus(data, wife, CONSTANTS.LINK_DEFACTOLIST))? true:false,
            partnered: (isPartnerRelationshipStatus(data, wife, CONSTANTS.LINK_PARTNEREDLIST))? true:false,
          };
          model.addLinkData(mdata);
        }
      }
    }
    let virs = data.vir;
    if (virs !== undefined) {
      if (typeof virs === "number") virs = [virs];
      for (let j = 0; j < virs.length; j++) {
        const husband = virs[j];
        const hdata = model.findNodeDataForKey(husband);
        // if (key === husband || !hdata || hdata.s !== "M") { // Mohan on Saturday
        if (key === husband || !hdata) {
          // Mohan on Saturday
          console.log(
            "cannot create Marriage relationship with self or unknown person " +
              husband
          );
          continue;
        }
        const link = findMarriage(diagram, key, husband);
        if (link === null) {
          // add a label node for the marriage link
          const mlab = { s: "LinkLabel", category: "LinkLabel" };
          model.addNodeData(mlab);
          // add the marriage link itself, also referring to the label node
          const mdata = {
            from: key,
            to: husband,
            labelKeys: [mlab.key],
            category: "Marriage",
            d: data.d,
            ds: data.ds,
            separated: (isPartnerRelationshipStatus(data, husband, CONSTANTS.LINK_EXPARTNERLIST))? true:false,
            divorced: (isPartnerRelationshipStatus(data, husband, CONSTANTS.LINK_DIVORCEDLIST))? true:false,
            widowed: (isPartnerRelationshipStatus(data, husband, CONSTANTS.LINK_WIDOWEDLIST))? true:false,
            defacto: (isPartnerRelationshipStatus(data, husband, CONSTANTS.LINK_DEFACTOLIST))? true:false,
            partnered: (isPartnerRelationshipStatus(data, husband, CONSTANTS.LINK_PARTNEREDLIST))? true:false,
          };
          model.addLinkData(mdata);
        }
      }
    }
  }
}


function isPartnerRelationshipStatus(nodeData, partnerKey, relationshipType){

  if(nodeData && nodeData[relationshipType] && nodeData[relationshipType].includes(partnerKey)) return true;

}

// function isPartnerRelationshipStatusSeparated(nodeData, partnerKey){

//   if(nodeData && nodeData[CONSTANTS.LINK_EXPARTNERLIST] && nodeData[CONSTANTS.LINK_EXPARTNERLIST].includes(partnerKey)) return true;

// }

// function isPartnerRelationshipStatusDivorced(nodeData, partnerKey){

//   if(nodeData && nodeData[CONSTANTS.LINK_DIVORCEDLIST] && nodeData[CONSTANTS.LINK_DIVORCEDLIST].includes(partnerKey)) return true;

// }

// function isPartnerRelationshipStatusWidowed(nodeData, partnerKey){

//   if(nodeData && nodeData[CONSTANTS.LINK_WIDOWEDLIST]  && nodeData[CONSTANTS.LINK_WIDOWEDLIST].includes(partnerKey)) return true;

// }

// function isPartnerRelationshipStatusDefacto(nodeData, partnerKey){

//   if(nodeData && nodeData[CONSTANTS.LINK_DEFACTOLIST]  && nodeData[CONSTANTS.LINK_DEFACTOLIST].includes(partnerKey)) return true;

// }

// function isPartnerRelationshipStatusPartnered(nodeData, partnerKey){

//   if(nodeData && nodeData[CONSTANTS.LINK_PARTNEREDLIST] && nodeData[CONSTANTS.LINK_PARTNEREDLIST].includes(partnerKey)) return true;

// }



// process parent-child relationships once all marriages are known
function setupParents(diagram) {
  const model = diagram.model;
  const nodeDataArray = model.nodeDataArray;
  for (let i = 0; i < nodeDataArray.length; i++) {
    const data = nodeDataArray[i];
    const key = data.key;
    const mother = data.m;
    const father = data.f;
    if (mother !== undefined && father !== undefined) {
      const link = findMarriage(diagram, mother, father);
      if (link === null) {
        // or warn no known mother or no known father or no known marriage between them
        console.log("unknown marriage: " + mother + " & " + father);
        continue;
      }
      // If there is no marriage between mother and father how will the link show?
      const mdata = link.data;
      if (mdata.labelKeys === undefined || mdata.labelKeys[0] === undefined)
        continue;
      const mlabkey = mdata.labelKeys[0];
      const cdata = { from: mlabkey, to: key };
      myDiagram.model.addLinkData(cdata);
    }
  }
}

// A custom layout that shows the two families related to a person's parents
// class GenogramLayout extends go.LayeredDigraphLayout {
//   constructor() {
//     super();
//     this.initializeOption = go.LayeredDigraphLayout.InitDepthFirstIn;
//     this.spouseSpacing = 30; // minimum space between spouses
//   }

//   makeNetwork(coll) {
//     // generate LayoutEdges for each parent-child Link
//     const net = this.createNetwork();
//     if (coll instanceof go.Diagram) {
//       this.add(net, coll.nodes, true);
//       this.add(net, coll.links, true);
//     } else if (coll instanceof go.Group) {
//       this.add(net, coll.memberParts, false);
//     } else if (coll.iterator) {
//       this.add(net, coll.iterator, false);
//     }
//     return net;
//   }

//   // internal method for creating LayeredDigraphNetwork where husband/wife pairs are represented
//   // by a single LayeredDigraphVertex corresponding to the label Node on the marriage Link
//   add(net, coll, nonmemberonly) {
//     const horiz = this.direction == 0.0 || this.direction == 180.0;
//     const multiSpousePeople = new go.Set();
//     // consider all Nodes in the given collection
//     const it = coll.iterator;
//     while (it.next()) {
//       const node = it.value;
//       if (!(node instanceof go.Node)) continue;
//       if (!node.isLayoutPositioned || !node.isVisible()) continue;
//       if (nonmemberonly && node.containingGroup !== null) continue;
//       // if it's an unmarried Node, or if it's a Link Label Node, create a LayoutVertex for it
//       if (node.isLinkLabel) {
//         // get marriage Link
//         const link = node.labeledLink;
//         const spouseA = link.fromNode;
//         const spouseB = link.toNode;
//         // create vertex representing both husband and wife
//         const vertex = net.addNode(node);
//         // now define the vertex size to be big enough to hold both spouses
//         if (horiz) {
//           vertex.height =
//             spouseA.actualBounds.height +
//             this.spouseSpacing +
//             spouseB.actualBounds.height;
//           vertex.width = Math.max(
//             spouseA.actualBounds.width,
//             spouseB.actualBounds.width
//           );
//           vertex.focus = new go.Point(
//             vertex.width / 2,
//             spouseA.actualBounds.height + this.spouseSpacing / 2
//           );
//         } else {
//           vertex.width =
//             spouseA.actualBounds.width +
//             this.spouseSpacing +
//             spouseB.actualBounds.width;
//           vertex.height = Math.max(
//             spouseA.actualBounds.height,
//             spouseB.actualBounds.height
//           );
//           vertex.focus = new go.Point(
//             spouseA.actualBounds.width + this.spouseSpacing / 2,
//             vertex.height / 2
//           );
//         }
//       } else {
//         // don't add a vertex for any married person!
//         // instead, code above adds label node for marriage link
//         // assume a marriage Link has a label Node
//         let marriages = 0;
//         node.linksConnected.each((l) => {
//           if (l.isLabeledLink) marriages++;
//         });
//         if (marriages === 0) {
//           net.addNode(node);
//         } else if (marriages > 1) {
//           multiSpousePeople.add(node);
//         }
//       }
//     }
//     // now do all Links
//     it.reset();
//     while (it.next()) {
//       const link = it.value;
//       if (!(link instanceof go.Link)) continue;
//       if (!link.isLayoutPositioned || !link.isVisible()) continue;
//       if (nonmemberonly && link.containingGroup !== null) continue;
//       // if it's a parent-child link, add a LayoutEdge for it
//       if (!link.isLabeledLink) {
//         const parent = net.findVertex(link.fromNode); // should be a label node
//         const child = net.findVertex(link.toNode);
//         if (child !== null) {
//           // an unmarried child
//           net.linkVertexes(parent, child, link);
//         } else {
//           // a married child
//           link.toNode.linksConnected.each((l) => {
//             if (!l.isLabeledLink) return; // if it has no label node, it's a parent-child link
//             // found the Marriage Link, now get its label Node
//             const mlab = l.labelNodes.first();
//             // parent-child link should connect with the label node,
//             // so the LayoutEdge should connect with the LayoutVertex representing the label node
//             const mlabvert = net.findVertex(mlab);
//             if (mlabvert !== null) {
//               net.linkVertexes(parent, mlabvert, link);
//             }
//           });
//         }
//       }
//     }

//     while (multiSpousePeople.count > 0) {
//       // find all collections of people that are indirectly married to each other
//       const node = multiSpousePeople.first();
//       const cohort = new go.Set();
//       this.extendCohort(cohort, node);
//       // then encourage them all to be the same generation by connecting them all with a common vertex
//       const dummyvert = net.createVertex();
//       net.addVertex(dummyvert);
//       const marriages = new go.Set();
//       cohort.each((n) => {
//         n.linksConnected.each((l) => {
//           marriages.add(l);
//         });
//       });
//       marriages.each((link) => {
//         // find the vertex for the marriage link (i.e. for the label node)
//         const mlab = link.labelNodes.first();
//         const v = net.findVertex(mlab);
//         if (v !== null) {
//           net.linkVertexes(dummyvert, v, null);
//         }
//       });
//       // done with these people, now see if there are any other multiple-married people
//       multiSpousePeople.removeAll(cohort);
//     }
//   }

//   // collect all of the people indirectly married with a person
//   extendCohort(coll, node) {
//     if (coll.has(node)) return;
//     coll.add(node);
//     node.linksConnected.each((l) => {
//       if (l.isLabeledLink) {
//         // if it's a marriage link, continue with both spouses
//         this.extendCohort(coll, l.fromNode);
//         this.extendCohort(coll, l.toNode);
//       }
//     });
//   }

//   assignLayers() {
//     super.assignLayers();
//     const horiz = this.direction == 0.0 || this.direction == 180.0;
//     // for every vertex, record the maximum vertex width or height for the vertex's layer
//     const maxsizes = [];
//     this.network.vertexes.each((v) => {
//       const lay = v.layer;
//       let max = maxsizes[lay];
//       if (max === undefined) max = 0;
//       const sz = horiz ? v.width : v.height;
//       if (sz > max) maxsizes[lay] = sz;
//     });
//     // now make sure every vertex has the maximum width or height according to which layer it is in,
//     // and aligned on the left (if horizontal) or the top (if vertical)
//     this.network.vertexes.each((v) => {
//       const lay = v.layer;
//       const max = maxsizes[lay];
//       if (horiz) {
//         v.focus = new go.Point(0, v.height / 2);
//         v.width = max;
//       } else {
//         v.focus = new go.Point(v.width / 2, 0);
//         v.height = max;
//       }
//     });
//     // from now on, the LayeredDigraphLayout will think that the Node is bigger than it really is
//     // (other than the ones that are the widest or tallest in their respective layer).
//   }

//   commitNodes() {
//     super.commitNodes();
//     const horiz = this.direction == 0.0 || this.direction == 180.0;
//     // position regular nodes
//     this.network.vertexes.each((v) => {
//       if (v.node !== null && !v.node.isLinkLabel) {
//         v.node.moveTo(v.x, v.y);
//       }
//     });
//     // position the spouses of each marriage vertex
//     this.network.vertexes.each((v) => {
//       if (v.node === null) return;
//       if (!v.node.isLinkLabel) return;
//       const labnode = v.node;
//       const lablink = labnode.labeledLink;
//       // In case the spouses are not actually moved, we need to have the marriage link
//       // position the label node, because LayoutVertex.commit() was called above on these vertexes.
//       // Alternatively we could override LayoutVetex.commit to be a no-op for label node vertexes.
//       lablink.invalidateRoute();
//       let spouseA = lablink.fromNode;
//       let spouseB = lablink.toNode;
//       if (spouseA.opacity > 0 && spouseB.opacity > 0) {
//         // prefer fathers on the left, mothers on the right
//         if (spouseA.data.s === "F") {
//           // sex is female
//           const temp = spouseA;
//           spouseA = spouseB;
//           spouseB = temp;
//         }
//         // see if the parents are on the desired sides, to avoid a link crossing
//         const aParentsNode = this.findParentsMarriageLabelNode(spouseA);
//         const bParentsNode = this.findParentsMarriageLabelNode(spouseB);
//         if (
//           aParentsNode !== null &&
//           bParentsNode !== null &&
//           (horiz
//             ? aParentsNode.position.x > bParentsNode.position.x
//             : aParentsNode.position.y > bParentsNode.position.y)
//         ) {
//           // swap the spouses
//           const temp = spouseA;
//           spouseA = spouseB;
//           spouseB = temp;
//         }
//         spouseA.moveTo(v.x, v.y);
//         if (horiz) {
//           spouseB.moveTo(
//             v.x,
//             v.y + spouseA.actualBounds.height + this.spouseSpacing
//           );
//         } else {
//           spouseB.moveTo(
//             v.x + spouseA.actualBounds.width + this.spouseSpacing,
//             v.y
//           );
//         }
//       } else if (spouseA.opacity === 0) {
//         const pos = horiz
//           ? new go.Point(v.x, v.centerY - spouseB.actualBounds.height / 2)
//           : new go.Point(v.centerX - spouseB.actualBounds.width / 2, v.y);
//         spouseB.move(pos);
//         if (horiz) pos.y++;
//         else pos.x++;
//         spouseA.move(pos);
//       } else if (spouseB.opacity === 0) {
//         const pos = horiz
//           ? new go.Point(v.x, v.centerY - spouseA.actualBounds.height / 2)
//           : new go.Point(v.centerX - spouseA.actualBounds.width / 2, v.y);
//         spouseA.move(pos);
//         if (horiz) pos.y++;
//         else pos.x++;
//         spouseB.move(pos);
//       }
//       lablink.ensureBounds();
//     });
//     // position only-child nodes to be under the marriage label node
//     this.network.vertexes.each((v) => {
//       if (v.node === null || v.node.linksConnected.count > 1) return;
//       const mnode = this.findParentsMarriageLabelNode(v.node);
//       if (mnode !== null && mnode.linksConnected.count === 1) {
//         // if only one child
//         const mvert = this.network.findVertex(mnode);
//         const newbnds = v.node.actualBounds.copy();
//         if (horiz) {
//           newbnds.y = mvert.centerY - v.node.actualBounds.height / 2;
//         } else {
//           newbnds.x = mvert.centerX - v.node.actualBounds.width / 2;
//         }
//         // see if there's any empty space at the horizontal mid-point in that layer
//         const overlaps = this.diagram.findObjectsIn(
//           newbnds,
//           (x) => x.part,
//           (p) => p !== v.node,
//           true
//         );
//         if (overlaps.count === 0) {
//           v.node.move(newbnds.position);
//         }
//       }
//     });
//   }

//   findParentsMarriageLabelNode(node) {
//     const it = node.findNodesInto();
//     while (it.next()) {
//       const n = it.value;
//       if (n.isLinkLabel) return n;
//     }
//     return null;
//   }
// }

class GenogramLayout extends go.LayeredDigraphLayout {
  constructor() {
    super();
    this.initializeOption = go.LayeredDigraphInit.DepthFirstIn;
    this.spouseSpacing = 30;  // minimum space between spouses
    this.isRouting = false;
  }

  makeNetwork(coll) {
    // generate LayoutEdges for each parent-child Link
    const net = this.createNetwork();
    if (coll instanceof go.Diagram) {
      this.add(net, coll.nodes, true);
      this.add(net, coll.links, true);
    } else if (coll instanceof go.Group) {
      this.add(net, coll.memberParts, false);
    } else if (coll.iterator) {
      this.add(net, coll.iterator, false);
    }
    return net;
  }

  // internal method for creating LayeredDigraphNetwork where husband/wife pairs are represented
  // by a single LayeredDigraphVertex corresponding to the label Node on the marriage Link
  add(net, coll, nonmemberonly) {
    const horiz = this.direction == 0.0 || this.direction == 180.0;
    const multiSpousePeople = new go.Set();
    // consider all Nodes in the given collection
    const it = coll.iterator;
    while (it.next()) {
      const node = it.value;
      if (!(node instanceof go.Node) || !node.data) continue;
      if (!node.isLayoutPositioned || !node.isVisible()) continue;
      if (nonmemberonly && node.containingGroup !== null) continue;
      // if it's an unmarried Node, or if it's a Link Label Node, create a LayoutVertex for it
      if (node.isLinkLabel) {
        // get marriage Link
        const link = node.labeledLink;
        if (link.category === "Marriage") {
          const spouseA = link.fromNode;
          const spouseB = link.toNode;
          // create vertex representing both husband and wife
          const vertex = net.addNode(node);
          // now define the vertex size to be big enough to hold both spouses
          if (horiz) {
            vertex.height = spouseA.actualBounds.height + this.spouseSpacing + spouseB.actualBounds.height;
            vertex.width = Math.max(spouseA.actualBounds.width, spouseB.actualBounds.width);
            vertex.focus = new go.Point(vertex.width / 2, spouseA.actualBounds.height + this.spouseSpacing / 2);
          } else {
            vertex.width = spouseA.actualBounds.width + this.spouseSpacing + spouseB.actualBounds.width;
            vertex.height = Math.max(spouseA.actualBounds.height, spouseB.actualBounds.height);
            vertex.focus = new go.Point(spouseA.actualBounds.width + this.spouseSpacing / 2, vertex.height / 2);
          }
        }
      } else {
        // don't add a vertex for any married person!
        // instead, code above adds label node for marriage link
        // assume a marriage Link has a label Node
        let marriages = 0;
        node.linksConnected.each(l => {
          if (l.category === "Marriage") marriages++;
        });
        if (marriages === 0) {
          net.addNode(node);
        } else if (marriages > 1) {
          multiSpousePeople.add(node);
        }
      }
    }
    // now do all Links
    it.reset();
    while (it.next()) {
      const link = it.value;
      if (!(link instanceof go.Link)) continue;
      if (!link.isLayoutPositioned || !link.isVisible()) continue;
      if (nonmemberonly && link.containingGroup !== null) continue;
      // if it's a parent-child link, add a LayoutEdge for it
      if (link.category === "" && link.data) {
        const parent = net.findVertex(link.fromNode);  // should be a label node
        const child = net.findVertex(link.toNode);
        if (child !== null) {  // an unmarried child
          net.linkVertexes(parent, child, link);
        } else {  // a married child
          link.toNode.linksConnected.each(l => {
            if (l.category !== "Marriage" || !l.data) return;  // if it has no label node, it's a parent-child link
            // found the Marriage Link, now get its label Node
            const mlab = l.labelNodes.first();
            // parent-child link should connect with the label node,
            // so the LayoutEdge should connect with the LayoutVertex representing the label node
            const mlabvert = net.findVertex(mlab);
            if (mlabvert !== null) {
              net.linkVertexes(parent, mlabvert, link);
            }
          });
        }
      }
    }

    while (multiSpousePeople.count > 0) {
      // find all collections of people that are indirectly married to each other
      const node = multiSpousePeople.first();
      const cohort = new go.Set();
      this.extendCohort(cohort, node);
      // then encourage them all to be the same generation by connecting them all with a common vertex
      const dummyvert = net.createVertex();
      net.addVertex(dummyvert);
      const marriages = new go.Set();
      cohort.each(n => {
        n.linksConnected.each(l => {
          marriages.add(l);
        })
      });
      marriages.each(link => {
        // find the vertex for the marriage link (i.e. for the label node)
        const mlab = link.labelNodes.first()
        const v = net.findVertex(mlab);
        if (v !== null) {
          net.linkVertexes(dummyvert, v, null);
        }
      });
      // done with these people, now see if there are any other multiple-married people
      multiSpousePeople.removeAll(cohort);
    }
  }

  // collect all of the people indirectly married with a person
  extendCohort(coll, node) {
    if (coll.has(node)) return;
    coll.add(node);
    node.linksConnected.each(l => {
      if (l.category === "Marriage") {  // if it's a marriage link, continue with both spouses
        this.extendCohort(coll, l.fromNode);
        this.extendCohort(coll, l.toNode);
      }
    });
  }

  assignLayers() {
    super.assignLayers();
    const horiz = this.direction == 0.0 || this.direction == 180.0;
    // for every vertex, record the maximum vertex width or height for the vertex's layer
    const maxsizes = [];
    this.network.vertexes.each(v => {
      const lay = v.layer;
      let max = maxsizes[lay];
      if (max === undefined) max = 0;
      const sz = (horiz ? v.width : v.height);
      if (sz > max) maxsizes[lay] = sz;
    });
    // now make sure every vertex has the maximum width or height according to which layer it is in,
    // and aligned on the left (if horizontal) or the top (if vertical)
    this.network.vertexes.each(v => {
      const lay = v.layer;
      const max = maxsizes[lay];
      if (horiz) {
        v.focus = new go.Point(0, v.height / 2);
        v.width = max;
      } else {
        v.focus = new go.Point(v.width / 2, 0);
        v.height = max;
      }
    });
    // from now on, the LayeredDigraphLayout will think that the Node is bigger than it really is
    // (other than the ones that are the widest or tallest in their respective layer).
  }

  initializeIndices() {
    super.initializeIndices();
    const vertical = this.direction === 90 || this.direction === 270;
    this.network.edges.each(e => {
      if (e.fromVertex.node && e.fromVertex.node.isLinkLabel) {
        e.portFromPos = vertical ? e.fromVertex.focusX : e.fromVertex.focusY;
      }
      if (e.toVertex.node && e.toVertex.node.isLinkLabel) {
        e.portToPos = vertical ? e.toVertex.focusX : e.toVertex.focusY;
      }
    })
  }

  commitNodes() {
    super.commitNodes();
    // position regular nodes
    this.network.vertexes.each(v => {
      if (v.node !== null && !v.node.isLinkLabel) {
        v.node.position = new go.Point(v.x, v.y);
      }
    });

    const horiz = this.direction == 0.0 || this.direction == 180.0;
    // position the spouses of each marriage vertex
    this.network.vertexes.each(v => {
      if (v.node === null) return;
      if (!v.node.isLinkLabel) return;
      const labnode = v.node;
      const lablink = labnode.labeledLink;
      // In case the spouses are not actually moved, we need to have the marriage link
      // position the label node, because LayoutVertex.commit() was called above on these vertexes.
      // Alternatively we could override LayoutVetex.commit to be a no-op for label node vertexes.
      lablink.invalidateRoute();
      let spouseA = lablink.fromNode;
      let spouseB = lablink.toNode;
      if (spouseA.opacity > 0 && spouseB.opacity > 0) {
        // prefer fathers on the left, mothers on the right
        if (spouseA.category === "F") {  // sex is female
          const temp = spouseA;
          spouseA = spouseB;
          spouseB = temp;
        }
        // see if the parents are on the desired sides, to avoid a link crossing
        const aParentsNode = this.findParentsMarriageLabelNode(spouseA);
        const bParentsNode = this.findParentsMarriageLabelNode(spouseB);
        if (aParentsNode !== null && bParentsNode !== null &&
          (horiz
            ? aParentsNode.position.x > bParentsNode.position.x
            : aParentsNode.position.y > bParentsNode.position.y)) {
          // swap the spouses
          const temp = spouseA;
          spouseA = spouseB;
          spouseB = temp;
        }
        spouseA.moveTo(v.x, v.y);
        if (horiz) {
          spouseB.moveTo(v.x, v.y + spouseA.actualBounds.height + this.spouseSpacing);
        } else {
          spouseB.moveTo(v.x + spouseA.actualBounds.width + this.spouseSpacing, v.y);
        }
      } else if (spouseA.opacity === 0) {
        const pos = horiz
          ? new go.Point(v.x, v.centerY - spouseB.actualBounds.height / 2)
          : new go.Point(v.centerX - spouseB.actualBounds.width / 2, v.y);
        spouseB.move(pos);
        if (horiz) pos.y++; else pos.x++;
        spouseA.move(pos);
      } else if (spouseB.opacity === 0) {
        const pos = horiz
          ? new go.Point(v.x, v.centerY - spouseA.actualBounds.height / 2)
          : new go.Point(v.centerX - spouseA.actualBounds.width / 2, v.y);
        spouseA.move(pos);
        if (horiz) pos.y++; else pos.x++;
        spouseB.move(pos);
      }
      lablink.ensureBounds();
    });
  }

  findParentsMarriageLabelNode(node) {
    const it = node.findNodesInto();
    while (it.next()) {
      const n = it.value;
      if (n.isLinkLabel) return n;
    }
    return null;
  }
} // end GenogramLayout class

/* Free hand starts*/
export function initFreeHand() {
  console.log("init freehand called");
  var $ = go.GraphObject.make;

 // myDiagram = new go.Diagram('myDiagramDiv');

  myDiagram.toolManager.mouseDownTools.insertAt(3, new GeometryReshapingTool());

  myDiagram.nodeTemplateMap.add(
    'FreehandDrawing',
    $(go.Part,
      { locationSpot: go.Spot.Center, isLayoutPositioned: false },
      new go.Binding('location', 'loc', go.Point.parse).makeTwoWay(go.Point.stringify),
      {
        selectionAdorned: true,
        selectionObjectName: 'SHAPE',
        // custom selection adornment: a blue rectangle
        selectionAdornmentTemplate: $(go.Adornment, 'Auto', $(go.Shape, { stroke: 'dodgerblue', fill: null }), $(go.Placeholder, { margin: -1 })),
      },
      { resizable: true, resizeObjectName: 'SHAPE' },
      { rotatable: true, rotateObjectName: 'SHAPE' },
      { reshapable: true }, // GeometryReshapingTool assumes nonexistent Part.reshapeObjectName would be "SHAPE"
      $(go.Shape,
        { name: 'SHAPE', fill: null, strokeWidth: 1.5, strokeDashArray: [4, 2], stroke: 'red' },
        new go.Binding('desiredSize', 'size', go.Size.parse).makeTwoWay(go.Size.stringify),
        new go.Binding('angle').makeTwoWay(),
        new go.Binding('geometryString', 'geo').makeTwoWay(),
        new go.Binding('fill'),
        //new go.Binding('stroke'),
        new go.Binding('strokeWidth')
      )
    )
  );

  // create drawing tool for myDiagram, defined in FreehandDrawingTool.js
  var tool = new FreehandDrawingTool();
  // provide the default JavaScript object for a new polygon in the model
  tool.archetypePartData = { stroke: 'green', strokeWidth: 3, category: 'FreehandDrawing' };
  // allow the tool to start on top of an existing Part
  tool.isBackgroundOnly = false;
  // install as first mouse-move-tool
  isFreeHandRegistered = true ;
  myDiagram.toolManager.mouseMoveTools.insertAt(0, tool);

  //load(); // load a simple diagram from the textarea
}

var isFreeHandRegistered = false ;
export function ReenableFreeHand(draw) {
  if(draw && !isFreeHandRegistered ){
    initFreeHand(); 
    return ;
  }
  var tool = myDiagram.toolManager.findTool('FreehandDrawing');
  tool.isEnabled = draw;
}



export function printDiagram() {
  //alert("click called")
  addTitle("--"); //TODO
  var db = myDiagram.documentBounds.copy();
  var boundswidth = db.width;
  var boundsheight = db.height;
  console.log("width: " + boundswidth + " height: " + boundsheight);
  var svg = myDiagram.makeImage({
    scale: NaN,
    maxSize: new go.Size(boundswidth, boundsheight),
    //size: new go.Size(boundswidth, boundsheight),
  });
  var newTab = window.open();
  newTab.document.body.appendChild(svg);
  removeTitle();
  return;
}

export function getImageData() {
  //alert("click called")
  addTitle("--"); //TODO
  var db = myDiagram.documentBounds.copy();
  var boundswidth = db.width;
  var boundsheight = db.height;
  console.log("width: " + boundswidth + " height: " + boundsheight);
  var svg = myDiagram.makeImage({
    scale: NaN,
    maxSize: new go.Size(boundswidth, boundsheight),
    //size: new go.Size(boundswidth, boundsheight),
  });
  removeTitle();
  return svg;
}


function appendChildrenLegend() {
  console.log(myDiagram.model.Tc);
  let i = 0;
  let element = document.getElementById("legend_items");
  while (i < myDiagram.model.Tc.length) {
    let gender = "";
    //if(myDiagram.model.Tc[i].s == "LinkLabel"){continue;}
    switch (myDiagram.model.Tc[i].s) {
      case "F": {
        gender = "Female";
        break;
      }
      case "M": {
        gender = "Male";
        break;
      }
      default:
        gender = myDiagram.model.Tc[i].s;
        break;
    }
    console.log(myDiagram.model.Tc[i]);
    element.append(
      stringToHTML(
        "<div class='list-group'><a href='#' class='list-group-item active' id><p class='list-group-item-text'>" +
          myDiagram.model.Tc[i].n +
          " - " +
          gender +
          "</p></a></div>"
      )
    );
    i++;
  }
}

function stringToHTML(str) {
  var parser = new DOMParser();
  var doc = parser.parseFromString(str, "text/html");
  return doc.body;
}


/** Add title to Genogram */

function addTitle2(clientName){

  var currentdate = new Date(); 
  var datetime = currentdate.getDate() + "/"
                + (currentdate.getMonth()+1)  + "/" 
                + currentdate.getFullYear() + " @ "  
                + currentdate.getHours() + ":"  
                + currentdate.getMinutes() + ":" 
                + currentdate.getSeconds();

  const $ = go.GraphObject.make;
  var legend = findPartInDiagram("genogramTemplate");
  if(legend !== null) myDiagram.remove(legend) ;
  myDiagram.add(new go.Part("genogramTemplate").add(
    new go.Shape({ fill: "white" }),
    new go.Panel("Table", { stretch: go.Stretch.Fill, margin: 0.5 })
      .addColumnDefinition(0, { sizing: go.Sizing.None, background: "white", coversSeparators: true })
      .addColumnDefinition(1, { minimum: 100, background: "white", separatorStroke: "black" })
      .addRowDefinition(0, { sizing: go.Sizing.None })
      .addRowDefinition(1, { separatorStroke: "black" })
      .add(
        new go.Picture({ row: 0, column: 0,
            rowSpan: 2, width: 48, height: 48, margin: 6 })
          .bind("source", "pic"),
        new go.TextBlock({ row: 0, column: 1,
            stretch: go.Stretch.Horizontal, margin: 2, textAlign: "center" })
          .bind("text", "text1"),
        new go.TextBlock({ row: 1, column: 1,
            stretch: go.Stretch.Fill, margin: 2, textAlign: "center" })
          .bind("text", "text2")
      )
  ));

}

function addTitle(){
  var clientName = "--";
  var currentChild = diagramLoadSettings.renderInput.find(id => id.pid == diagramLoadSettings.personID);
  if(currentChild)
    clientName = currentChild.n;

  var currentdate = new Date(); 
  var datetime = currentdate.getDate() + "/"
                + (currentdate.getMonth()+1)  + "/" 
                + currentdate.getFullYear() + "T"  
                + currentdate.getHours() + ":"  
                + currentdate.getMinutes() + ":" 
                + currentdate.getSeconds();

  const $ = go.GraphObject.make;
  var legend = findPartInDiagram("genogramTemplate");
  if(legend !== null) myDiagram.remove(legend) ;
  myDiagram.add(
      $(go.Part, "Table",
          { position: new go.Point(-100, -100), selectable: false, name:"genogramTemplate", 
           //defaultRowSeparatorStroke: "gray",
          // defaultColumnSeparatorStroke: "gray"
        }, 
        $(go.RowColumnDefinition, { column: 1 , separatorStroke: "#3c599b"}),

        $(go.TextBlock, "G",
        { row: 0, column:0, rowSpan: 3, textAlign: "left",  font: "60px 'Helvetica Neue',Helvetica,Arial,sans-serif" }),
           $(go.TextBlock, "Name: ",
          { row: 0, column:1,  alignment: go.Spot.Left, font: "15px 'Helvetica Neue',Helvetica,Arial,sans-serif" }),
          $(go.TextBlock, clientName,
          { row: 0, column:2, alignment: go.Spot.Left, font: "15px 'Helvetica Neue',Helvetica,Arial,sans-serif" }),
          $(go.TextBlock, "Date: ",
          { row: 1, column:1, alignment: go.Spot.Left, font: "15px 'Helvetica Neue',Helvetica,Arial,sans-serif" }),
          $(go.TextBlock, datetime,
          { row: 1, column:2, alignment: go.Spot.Left, font: "15px 'Helvetica Neue',Helvetica,Arial,sans-serif" }),
          $(go.TextBlock, "Comments: ",
          { row: 2, column:1, alignment: go.Spot.Left, font: "15px 'Helvetica Neue',Helvetica,Arial,sans-serif" }),
          $(go.TextBlock, fld_comments_genogram.value,
          { row: 2, column:2, alignment: go.Spot.Left, font: "15px 'Helvetica Neue',Helvetica,Arial,sans-serif" }),
       
      ));

}

var commentsBoxIndex = 0;
export function addCommentsBoxToGenogram(){
  const $ = go.GraphObject.make;
  var commentsBoxLable = "userComments"+commentsBoxIndex++;
  myDiagram.add(
    $(go.Part, { location: new go.Point(100, -40) , name:commentsBoxLable, background:"lightgrey" },
      $(go.TextBlock, "Add comments here", {  editable: true,  font: "14pt sans-serif", stroke: "brown" })));

}

function removeTitle(){
  const $ = go.GraphObject.make;
  var legend = findPartInDiagram("genogramTemplate");
  if(legend !== null) myDiagram.remove(legend) ;
}

function findPartInDiagram(name) {
  var it = myDiagram.parts;
  while (it.next()) {
    if (it.value.name === name) return it.value;
  }
  return null;
}