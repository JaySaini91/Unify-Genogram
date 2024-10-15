import * as go from 'gojs';
//import { RadialLayout } from "../lib/RadialLayout.js"
import { createEcoMapTemplate_G } from './ecomap_template_G.js';
import { createEcoMapTemplate_R } from './ecomap_template_R.js';
import { createEcoMapTemplate_LIST } from './ecomap_template_LIST.js';

var layerThickness = 170;  // how thick each ring should be
export let myEcoMapDiagram = null;
var diagramLoadSettings = null;
var selectedNodePersonId = null ;
const level1_color = "#ABEBC6";
const level2_color = "#AED6F1";
const level3_color = "#FCF3CF";
const level4_color = "#FAE5D3";
/**
 * Todo:
 * - Control how the levels are represented on rings.
 * - Control the colors of the rings.
 * - Disable clickability.
 * - Include echomap levels in the data reads
 */
export function initEcomap(loadSettings) {
    diagramLoadSettings = loadSettings;
    // Since 2.2 you can also author concise templates with method chaining instead of GraphObject.make
    // For details, see https://gojs.net/latest/intro/buildingObjects.html
    const $$ = go.GraphObject.make;  // for conciseness in defining templates

    // myEcoMapDiagram =
    //     $$(go.Diagram, "ecoMapDiagramDiv", // must be the ID or reference to div
    //         {
    //             initialAutoScale: go.Diagram.Uniform,
    //             "toolManager.mouseWheelBehavior": go.ToolManager.WheelZoom,
    //             isReadOnly: true,
    //             maxSelectionCount: 1,
    //             layout: $$(RadialLayout, {
    //                 maxLayers: 5,
    //                 layerThickness: layerThickness,
    //                 rotateNode: function (node, angle, sweep, radius) { // override
    //                     // all nodes are centered at the origin
    //                     node.location = this.arrangementOrigin;
    //                     // because the Shape.geometry will be centered at the origin --
    //                     // see makeAnnularWedge, below
    //                     node.diagram.model.setDataProperty(node.data, "angle", angle);
    //                     node.diagram.model.setDataProperty(node.data, "sweep", sweep);
    //                     node.diagram.model.setDataProperty(node.data, "radius", radius);
    //                 }
    //             }),
    //             "animationManager.isEnabled": true
    //         });

    myEcoMapDiagram = new go.Diagram(
                'ecoMapDiagramDiv', // must be the ID or reference to div
                {
                  initialAutoScale: go.AutoScale.Uniform,
                  isReadOnly: false,
                  maxSelectionCount: 1,
                  "toolManager.mouseWheelBehavior": go.WheelMode.Zoom,
                  "undoManager.isEnabled": true,
                  layout: $$(RadialLayout, {
                    maxLayers: 5,
                    layerThickness: layerThickness,
                    rotateNode: function (node, angle, sweep, radius) {
                      // method override must be function, not =>
                      // all nodes are centered at the origin
                      node.location = this.arrangementOrigin;
                      // because the Shape.geometry will be centered at the origin --
                      // see makeAnnularWedge, below
                      node.diagram.model.setDataProperty(node.data, 'angle', angle);
                      node.diagram.model.setDataProperty(node.data, 'sweep', sweep);
                      node.diagram.model.setDataProperty(node.data, 'radius', radius);
                    },
                  }),
                  'animationManager.isEnabled': false,
                }
              );

    var commonToolTip =
        $$("ToolTip",
            $$(go.Panel, "Vertical",
                { margin: 3 },
                $$(go.TextBlock,  // bound to node data
                    { margin: 4, font: "bold 12pt sans-serif" },
                    new go.Binding("text")),
                $$(go.TextBlock,  // bound to node data
                    new go.Binding("text", "description")),
                //$$(go.TextBlock,  // bound to node data
                //    new go.Binding("text", "description", c => "Description: " + c)),
               // $$(go.TextBlock,  // bound to Adornment because of call to Binding.ofObject
               //     new go.Binding("text", "", ad => "Connections: " + ad.adornedPart.linksConnected.count).ofObject())
            )  // end Vertical Panel
        );  // end Adornment


    // define the Node template
    /*
    myEcoMapDiagram.nodeTemplate =
        $$(go.Node, "Spot",
            {
                locationSpot: go.Spot.Center,
                selectionAdorned: false,
                click: nodeClicked,
                toolTip: commonToolTip
            },
            $$(go.Shape, // this always occupies the full circle
                { fill: "lightgray", strokeWidth: 0 },
                new go.Binding("geometry", "", makeAnnularWedge),
                new go.Binding("fill", "color")),
            $$(go.TextBlock,
                { width: layerThickness, textAlign: "center" },
                new go.Binding("alignment", "", computeTextAlignment),
                new go.Binding("angle", "angle", ensureUpright),
                new go.Binding("text")),
            // $$(go.TextBlock,
            //     { width: layerThickness, textAlign: "center" },
            //     new go.Binding("alignment", "", computeTextAlignment2),
            //     new go.Binding("angle", "angle", ensureUpright),
            //     new go.Binding("text"))
        );
*/
    function makeAnnularWedge(data) {
        var angle = data.angle;
        var sweep = data.sweep;
        var radius = data.radius;  // the inner radius
        if (angle === undefined || sweep === undefined || radius === undefined) return null;

        // the Geometry will be centered about (0,0)
        var outer = radius + layerThickness;  // the outer radius
        var inner = radius;
        var p = new go.Point(outer, 0).rotate(angle - sweep / 2);
        var q = new go.Point(inner, 0).rotate(angle + sweep / 2);
        var geo = new go.Geometry()
            .add(new go.PathFigure(-outer, -outer))  // always make sure the Geometry includes the top left corner
            .add(new go.PathFigure(outer, outer))    // and the bottom right corner of the whole circular area
            .add(new go.PathFigure(p.x, p.y)  // start at outer corner, go clockwise
                .add(new go.PathSegment(go.PathSegment.Arc, angle - sweep / 2, sweep, 0, 0, outer, outer))
                .add(new go.PathSegment(go.PathSegment.Line, q.x, q.y))  // to opposite inner corner, then anticlockwise
                .add(new go.PathSegment(go.PathSegment.Arc, angle + sweep / 2, -sweep, 0, 0, inner, inner).close()));
        return geo;
    }

    function computeTextAlignment(data) {
        var angle = data.angle;
        var radius = data.radius;
        if (angle === undefined || radius === undefined) return go.Spot.Center;
        var p = new go.Point(radius + layerThickness / 2, 0).rotate(angle);
        return new go.Spot(0.5, 0.5, p.x, p.y);
    }

    function computeTextAlignment2(data) {
        var angle = data.angle;
        var radius = data.radius;
        if (angle === undefined || radius === undefined) return go.Spot.Center;
        var p = new go.Point(radius + layerThickness / 2, 0).rotate(angle + 10);
        return new go.Spot(0.5, 0.5, p.x, p.y);
    }

    function ensureUpright(angle) {
        if (angle > 90 && angle < 270) return angle + 180;
        return angle;
    }

    function showAdvancedPersonFields(val) {
        // return false ;
        if (val && val.includes("Unknown")) return false;
        if (diagramLoadSettings.showAdvancedPersonDetails) {
            return true;
        }
        else return false;
    }
    var ageVerificationMap = {

        "VERIFIED": "V",
        "REPORTED": "R",
        "ESTIMATED": "E"
    };
    function ageVerificationCodeMap(age) {
        if (age == null) return "";
        return (ageVerificationMap[age.toUpperCase()]) ? ageVerificationMap[age.toUpperCase()] : "";
    }

    var handlers = new Object();
    handlers.makeAnnularWedge = makeAnnularWedge;
    handlers.computeTextAlignment = computeTextAlignment;
    handlers.ensureUpright = ensureUpright;
    handlers.nodeClicked = nodeClicked;
    handlers.commonToolTip = commonToolTip;
    handlers.layerThickness = layerThickness;
    handlers.showAdvancedPersonFields = showAdvancedPersonFields;
    handlers.ageVerificationCodeMap = ageVerificationCodeMap;
    createEcoMapTemplate_G(myEcoMapDiagram, handlers)
    createEcoMapTemplate_R(myEcoMapDiagram, handlers)
    createEcoMapTemplate_LIST(myEcoMapDiagram, handlers)

    // this is the root node, at the center of the circular layers
    /*
    myEcoMapDiagram.nodeTemplateMap.add("Root",
        $$(go.Node, "Auto",
            {
                locationSpot: go.Spot.Center,
                selectionAdorned: false,
                toolTip: commonToolTip,
                width: layerThickness * 2,
                height: layerThickness * 2
            },
            $$(go.Shape, "Circle",
                { fill: "white", strokeWidth: 0.5, spot1: go.Spot.TopLeft, spot2: go.Spot.BottomRight }),
            $$(go.TextBlock,
                { font: "bold 14pt sans-serif", textAlign: "center" },
                new go.Binding("text")),
            $$(go.Panel, "Table",
                $$(go.Picture, {
                  row: 3, column: 0, width: 20, height: 20,
                  margin: 2
                }, new go.Binding("source", "pathT")),
                $$(go.Picture, {
                  row: 3, column: 1, width: 20, height: 20,
                  margin: 2
                }, new go.Binding("source", "pathA")
                )
               
              ),
  
        ));
        */

    // define the Link template -- don't show anything!
    myEcoMapDiagram.linkTemplate =
        $$(go.Link);

    //generateGraph();
}

export function loadEcoMap(nodeDataArray, linkDataArray, selectedNodeKey, deltaNodes) {


    myEcoMapDiagram.model = new go.GraphLinksModel(nodeDataArray, linkDataArray);
    var selectedPersonIndex = nodeDataArray.findIndex(obj => obj.key == selectedNodeKey)
    selectedNodePersonId = selectedNodeKey;
    var selectedPerson = nodeDataArray[selectedPersonIndex]; // Find the index of the selected node.
    var selectedNode = myEcoMapDiagram.findNodeForData(selectedPerson);
    nodeClicked(null, selectedNode);
    //return ;
    const $$ = go.GraphObject.make;

    /** Show legends*/
    addLegendIfNotThere();
    
    /** This shows the connections with no levels */
    //addConnectionsWithNoLevels(deltaNodes);

}

/** This function is not called any more. Can be deleted once confirmed. Information is available in the right panel.*/
// function addConnectionsWithNoLevels_deprecated( deltaNodesArray){

//     const $$ = go.GraphObject.make;
//     var relationshipTable = findPartInDiagram("ecomapconnectionstable");
//     if(relationshipTable !== null) myEcoMapDiagram.remove(relationshipTable) ;
//      myEcoMapDiagram.add(
//         $$(go.Part, "Table",
//             { position: new go.Point(600, 100), selectable: false, name:"ecomapconnectionstable" },
//             $$(go.TextBlock, "Other Relationships:",
//                 { row: 0, font: "bold 14pt sans-serif" }),  // end row 0
       
//         ));
//     var connectionsTablePart = findPartInDiagram("ecomapconnectionstable");
//     for (var i=0; i< deltaNodesArray.length; i++){
//         connectionsTablePart.add( new go.TextBlock(deltaNodesArray[i].text+" ("+deltaNodesArray[i].rel+")",{  row: i+1, column:0, font: "15px 'Helvetica Neue',Helvetica,Arial,sans-serif" }))
//         console.log("added  connection ecomap - "+ i + deltaNodesArray[i].text)
//     }
// }

function addLegendIfNotThere(){
    const $$ = go.GraphObject.make;
    var legend = findPartInDiagram("ecomaplegend");
    if(legend !== null) myEcoMapDiagram.remove(legend) ;
    myEcoMapDiagram.add(
        $$(go.Part, "Table",
            { position: new go.Point(1200, 100), selectable: true, name:"ecomaplegend" }, // Old cordinates were 400,300
            $$(go.TextBlock, "EcoMap Levels",
                { row: 0, font: "15px 'Helvetica Neue',Helvetica,Arial,sans-serif" }),  // end row 0
            $$(go.Panel, "Horizontal",
                { row: 1, alignment: go.Spot.Left },
                $$(go.Shape, "Rectangle",
                    { desiredSize: new go.Size(30, 30), fill: level1_color, margin: 5 }),
                $$(go.TextBlock, "Level 1: Strong",
                    { font: "15px 'Helvetica Neue',Helvetica,Arial,sans-serif" }),
                {
                    toolTip:  // define a tooltip for each node that displays the color as text
                        $$("ToolTip",
                        { "Border.fill": level1_color },
                        { background: "transparent" },
                     
                        $$(go.TextBlock, { margin: 4, font: "12pt sans-serif", width: 150 },
                            "Level 1: People who support the child the most/know about the child’s situation/the child is most connected to/have an important, strong and position relationship with the child.")
                        )  // end of Adornment
                    }
            ),  // end row 1
            $$(go.Panel, "Horizontal",
                { row: 2, alignment: go.Spot.Left },
                $$(go.Shape, "Rectangle",
                    { desiredSize: new go.Size(30, 30), fill: level2_color, margin: 5 }),
                $$(go.TextBlock, "Level 2: Moderate",
                    { font: "15px 'Helvetica Neue',Helvetica,Arial,sans-serif" }),
                {
                    toolTip:  // define a tooltip for each node that displays the color as text
                        $$("ToolTip",
                        { "Border.fill": level2_color },
                        $$(go.TextBlock, { margin: 4, font: "12pt sans-serif",  width: 150 },
                            "Level 2: Provide some support to the child/have some connection with the child/know a little bit about what the child is dealing with.")
                        )  // end of Adornment
                }
            ),  // end row 2
            $$(go.Panel, "Horizontal",
                { row: 3, alignment: go.Spot.Left },
                $$(go.Shape, "Rectangle",
                    { desiredSize: new go.Size(30, 30), fill: level3_color, margin: 5 }),
                $$(go.TextBlock, "Level 3: Weak",
                    { font: "15px 'Helvetica Neue',Helvetica,Arial,sans-serif" }),
                {
                    toolTip:  // define a tooltip for each node that displays the color as text
                        $$("ToolTip",
                        { "Border.fill": level3_color },
                        $$(go.TextBlock, { margin: 4, font: "12pt sans-serif",  width: 150 },
                            "Level 3: Have a tenuous or weak connection to the child/disconnected from the child/not supporting right now, but may in the future.")
                        )  // end of Adornment
                }
            ),  // end row 3
            $$(go.Panel, "Horizontal",
                { row: 4, alignment: go.Spot.Left },
                $$(go.Shape, "Rectangle",
                    { desiredSize: new go.Size(30, 30), fill: level4_color, margin: 5 }),
                $$(go.TextBlock, "Level 4: Stressful",
                    { font: "15px 'Helvetica Neue',Helvetica,Arial,sans-serif" }),
                {
                    toolTip:  // define a tooltip for each node that displays the color as text
                        $$("ToolTip",
                        { "Border.fill": level4_color },
                        $$(go.TextBlock, { margin: 4, font: "12pt sans-serif",  width: 150 },
                            "Level 4: Stressful, unhealthy, dysfunctional relationships/people who make things harder/may not be safe or appropriate to offer help or support to the child.")
                        )  // end of Adornment
                }
            )  // end row 4
        ));

}

function findPartInDiagram(name) {
    var it = myEcoMapDiagram.parts;
    while (it.next()) {
      if (it.value.name === name) return it.value;
    }
    return null;
  }

export function generateGraph() {


    var names = [
        "Jennifer Matrix", "Level 1", "Level 2", "Level 3", "Vincent Benedict (Brother)", "John Matrix (Father)", "Biryani", "Helen Tasker (Mother)", "John Cornor (Uncle)",
        "John Tasker(Maternal Grandfather)", "Malhem", "Sarah Cornor(Paternal Grandmother)", "Christien Anderson (Neighbour)", "Mary Robinson (Friend)"

    ];

    var nodeDataArray = [];
    for (var i = 0; i < names.length; i++) {
        //nodeDataArray.push({ key: i, text: names[i], color: go.Brush.randomColor(128, 240) });
        nodeDataArray.push({ key: i, text: names[i], color: '#D3D3D3' });
    }

    var linkDataArray = [];
    var num = nodeDataArray.length;
    linkDataArray.push({ from: 0, to: 1, color: '#FFD700' });
    linkDataArray.push({ from: 1, to: 2, color: '#FFD700' });
    linkDataArray.push({ from: 2, to: 3, color: '#FFD700' });
    linkDataArray.push({ from: 0, to: 4, color: '#FFD700' });
    linkDataArray.push({ from: 0, to: 5, color: '#FFD700' });
    linkDataArray.push({ from: 1, to: 6, color: '#FFD700' });
    linkDataArray.push({ from: 1, to: 7, color: '#FFD700' });
    linkDataArray.push({ from: 2, to: 8, color: '#FFD700' });
    linkDataArray.push({ from: 2, to: 9, color: '#FFD700' });

    // linkDataArray.push({ from: 0, to: 2, color: '#240000'});
    // linkDataArray.push({ from: 1, to: 3, color: 200 });
    // linkDataArray.push({ from: 1, to: 4, color: 200 });
    // linkDataArray.push({ from: 4, to: 5, color: 200 });
    //linkDataArray.push({ from: 0, to: 5, color: 200});
    /*
    for (var i = 10; i < num * 2; i++) {
      var a = Math.floor(Math.random() * num);
      var b = Math.floor(Math.random() * num / 4) + 1;
      //linkDataArray.push({ from: a, to: (a + b) % num, color: go.Brush.randomColor(0, 127) });
      //linkDataArray.push({ from: a, to: (a + b) % num, color: 0});
      if(i % 2 == 0)
      linkDataArray.push({ from: 0, to: 2, color: 0});
      else
      linkDataArray.push({ from: 0, to: 3, color: 0});
    }
    */

    myEcoMapDiagram.model = new go.GraphLinksModel(nodeDataArray, linkDataArray);

    // layout based on a random person
    //var someone = nodeDataArray[Math.floor(Math.random() * nodeDataArray.length)];
    var someone = nodeDataArray[0];

    var somenode = myEcoMapDiagram.findNodeForData(someone);
    nodeClicked(null, somenode);
}

function nodeClicked(e, root) {
    //RETURN ;
    var diagram = root.diagram;
    if (diagram === null) return;
    // all other nodes should be visible and use the default category
    diagram.nodes.each(n => {
        n.visible = true;
        //if (n !== root) n.category = ""; MOHAN
        if (n !== root && n.category !== "LIST") n.category = "";
        console.log("diagram node is = " + n.category);
    });
    // make this Node the root
    root.category = "Root";
    // the root node always gets a full circle for itself, just in case the "Root"
    // template has any bindings using these properties
    diagram.model.setDataProperty(root.data, "angle", 0);
    diagram.model.setDataProperty(root.data, "sweep", 360);
    diagram.model.setDataProperty(root.data, "radius", 0);
    // tell the RadialLayout what the root node should be
    // setting this property will automatically invalidate the layout and then perform it again
    diagram.layout.root = root;
}

export function ecomapherlper_printEcomapDiagram() {
    //alert("click called")
    addTitle()
    var db = myEcoMapDiagram.documentBounds.copy();
    var boundswidth = db.width;
    var boundsheight = db.height;
    console.log("boundswidth = " + boundswidth + " boundsheight = " + boundsheight);
    var svg = myEcoMapDiagram.makeImage({
        scale: NaN,
        maxSize: new go.Size(boundswidth, boundsheight),
        //maxSize: new go.Size(3000, 3000),
        //size: new go.Size(boundswidth, boundsheight),
    });
    var newTab = window.open();
    newTab.document.body.appendChild(svg);
    removeTitle();
    return;
}

export function getEcomapImageData() {
    //alert("click called")
    var db = myEcoMapDiagram.documentBounds.copy();
    var boundswidth = db.width;
    var boundsheight = db.height;
    console.log("boundswidth = " + boundswidth + " boundsheight = " + boundsheight);
    var svg = myEcoMapDiagram.makeImage({
        scale: NaN,
        maxSize: new go.Size(boundswidth, boundsheight),
        //maxSize: new go.Size(3000, 3000),
        //size: new go.Size(boundswidth, boundsheight),
    });

    return svg;
}


function addTitle(){
    var clientName = "--";
    var currentChild = diagramLoadSettings.renderInput.find(id => id.pid == selectedNodePersonId);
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
    if(legend !== null) myEcoMapDiagram.remove(legend) ;
    myEcoMapDiagram.add(
        $(go.Part, "Table",
            { position: new go.Point(-800, -800), selectable: false, name:"genogramTemplate", 
             //defaultRowSeparatorStroke: "gray",
            // defaultColumnSeparatorStroke: "gray"
          }, 
          $(go.RowColumnDefinition, { column: 1 , separatorStroke: "#3c599b"}),
  
          $(go.TextBlock, "E",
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
  export function addCommentsBoxToEcomap(){
    const $ = go.GraphObject.make;
    var commentsBoxLable = "userComments"+commentsBoxIndex++;
    myEcoMapDiagram.add(
      $(go.Part, { location: new go.Point(-400, -400) , name:commentsBoxLable, background:"lightgrey" },
        $(go.TextBlock, "Add comments here", {  editable: true,  font: "14pt sans-serif", stroke: "brown" })));
  
  }
  
  function removeTitle(){
    const $ = go.GraphObject.make;
    var legend = findPartInDiagram("genogramTemplate");
    if(legend !== null) myEcoMapDiagram.remove(legend) ;
  }