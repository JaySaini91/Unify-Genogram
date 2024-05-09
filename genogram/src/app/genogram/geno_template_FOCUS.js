import * as go from 'gojs';
//import {attrFill} from "./genogramhelper2"
//import {maleGeometry} from "./genogramhelper2"
//import {onclickOfNode} from "./genogramhelper2"

/*
These are the rules for template population
 pathU: "./unknownperson.png" // Unknown
 pathT: "./images/person_status_torres_strait_islander.png" // Torresrait islander
 pathT: "./person_status_aboriginal.png" // Aboriginal
 a: []   // Unknown
 a: ["B", "H"] and  s: "M" // Male
 a: ["J"] and  and s: "F" // Female
 a: ["S"] // Passed Away
 s:"O" // Focus person


a: [] - Pass empty array
Add "S" - if passed away.
For unknown person set a=[] and pathU for the row in the data array.
 { key: 11, n: "Dan", s: "M", m: 3, f: 2, a: [] ,  pathU: "./unknownperson.png", pathT: "./person_status_torres_strait_islander.png"},

For Torrestrait islander set pathT
 { key: 11, n: "Dan", s: "M", m: 3, f: 2, a: [] ,  pathT: "./person_status_torres_strait_islander.png"},

For Aboriginal set pathA
 { key: 11, n: "Dan", s: "M", m: 3, f: 2, a: [] ,  pathA: "./unknownperson.png", pathT: "./person_status_aboriginal.png"},

 For Father a = ["B", "H"]

{ key: 11, n: "Dan", s: "M", m: 3, f: 2, a: ["B", "H"] },

 For Mother, set a = ["J"]

{ key: 11, n: "Dan", s: "M", m: 3, f: 2, a: ["J"] },


 If passed away, set a = ["S"]

*/

export function createTemplate_FOCUS(myDiagram, handlers) {
  const $ = go.GraphObject.make;
  myDiagram.nodeTemplateMap.add("O",  // Female
    $(go.Node, "Vertical",
      {
        locationSpot: go.Spot.Center, locationObjectName: "ICON",
        selectionObjectName: "ICON"

      },
      new go.Binding("opacity", "hide", h => h ? 0 : 1),
      new go.Binding("pickable", "hide", h => !h),
      $(go.Panel,
        { name: "ICON" },
        $(go.Shape, "PlusLine",
        { width: 8, height: 8, strokeWidth: 2, fill: "white", stroke: "#919191" }, new go.Binding("visible", "e",function(expanded) { return !expanded; })),
        $(go.Shape, "BpmnTaskUser",
          { width: 35, height: 35, strokeWidth: 2, fill: "white", stroke: "#919191", portId: "" }),
      
      ),

    
    
    $(go.Panel,
      { // for each attribute show a Shape at a particular place in the overall square
        itemTemplate:
          $(go.Panel,
            $(go.Shape,
              { stroke: null, strokeWidth: 0 },
              new go.Binding("fill", "", handlers.attrFill),
              new go.Binding("geometry", "", handlers.maleGeometry))
          ),
        margin: 1
      },
      new go.Binding("itemArray", "a")
    ),
    $(go.Panel, "Table",
        $(go.Picture, "Horizontal", {
          row: 0, column: 1, columnSpan: 2,
          margin: 2
        }, new go.Binding("source", "pathRelationship")
        ),
        $(go.TextBlock, "stretch: Horizontal",
          { row: 1, column: 0, columnSpan: 8, stretch: go.GraphObject.Horizontal, textAlign: "left", maxSize: new go.Size(150, NaN), font: "15px 'Helvetica Neue',Helvetica,Arial,sans-serif", stroke: "#444444" },
          new go.Binding("text", "n"), new go.Binding("visible", "n", function (n) { return (n.includes('Unknown')) ? false : true })),
        $(go.TextBlock,
          { row: 2, column: 0, columnSpan: 4, stretch: go.GraphObject.Horizontal, textAlign: "left", maxSize: new go.Size(150, NaN), font: "15px 'Helvetica Neue',Helvetica,Arial,sans-serif", stroke: "#444444" },
          new go.Binding("text", "rel")),
        // $(go.TextBlock,
        //   { row: 1, column: 0, margin:2,  columnSpan: 4, stretch: go.GraphObject.Horizontal, textAlign: "center", maxSize: new go.Size(80, NaN), background: "rgba(255,255,255,0.5)", font: "small-caps bold 12px Georgia, Serif" },
        //   new go.Binding("text", "dob")),
        $(go.Panel, "Horizontal", { row: 3, column: 0, columnSpan: 4, stretch: go.GraphObject.Horizontal },
          $(go.TextBlock,
            { textAlign: "center", maxSize: new go.Size(80, NaN), font: "15px 'Helvetica Neue',Helvetica,Arial,sans-serif", stroke: "#444444" },
            new go.Binding("text", "dob")),

          $(go.TextBlock,
            { textAlign: "center", maxSize: new go.Size(80, NaN), font: "15px 'Helvetica Neue',Helvetica,Arial,sans-serif", stroke: "#444444" },
            new go.Binding("text", "ageverified", v => " (" + handlers.ageVerificationCodeMap(v) + ")"), new go.Binding("stroke", "ageverified", h => h == "Verified" ? "green" : "red"),),
          $(go.TextBlock,
            { textAlign: "left", maxSize: new go.Size(80, NaN), font: "15px 'Helvetica Neue',Helvetica,Arial,sans-serif", stroke: "#444444" },
            new go.Binding("text", "age", v => " Age: " + v)),
        ),

      ),

      $(go.Panel, "Table",


        $(go.Picture, {
          row: 3, column: 0, width: 20, height: 20,
          margin: 2
        }, new go.Binding("source", "pathT")),
        $(go.Picture, {
          row: 3, column: 1, width: 20, height: 20,
          margin: 2
        }, new go.Binding("source", "pathA")
        ),
        $(go.Picture, {
          row: 3, column: 3, width: 20, height: 20,
          margin: 2
        }, new go.Binding("source", "mentalillness", v => handlers.showMetalillness(v))),
        $(go.Picture, {
          row: 3, column: 4, width: 20, height: 20,
          margin: 2
        }, new go.Binding("source", "physicalillness", v => handlers.showPhysicalillness(v))),

        $(go.Picture, {
          row: 3, column: 5, width: 20, height: 20,
          margin: 2
        }, new go.Binding("source", "alcoholanddrugabuse", v => handlers.showAlcoholabuse(v))),

        $(go.Picture, {
          row: 3, column: 6, width: 20, height: 20,
          margin: 2
        }, new go.Binding("source", "alcoholanddrugabuse", v => handlers.showDrugabuse(v))),
      ),

      $(go.Panel, "Table",
        
        $(go.TextBlock, "Religion: ",
          { row: 0, column: 0, columnSpan: 2, stretch: go.GraphObject.Horizontal, textAlign: "left", maxSize: new go.Size(150, NaN), font: "12px 'Helvetica Neue',Helvetica,Arial,sans-serif", stroke: "#444444" },
          new go.Binding("text", "religion"), new go.Binding("visible", "n", function (n) { return handlers.showAdvancedPersonFields(n)})),
        $(go.TextBlock,
          { row: 0, column: 3, columnSpan: 6, stretch: go.GraphObject.Horizontal, textAlign: "left", maxSize: new go.Size(150, NaN), font: "10px 'Helvetica Neue',Helvetica,Arial,sans-serif", stroke: "#444444" },
          new go.Binding("text", "religion"), new go.Binding("visible", "n", function (n) { return handlers.showAdvancedPersonFields(n)})),
        $(go.TextBlock, "Case Manager: ",
          { row: 1, column: 0, columnSpan: 2, stretch: go.GraphObject.Horizontal, textAlign: "left", maxSize: new go.Size(150, NaN), font: "12px 'Helvetica Neue',Helvetica,Arial,sans-serif", stroke: "#444444" },
          new go.Binding("visible", "n", function (n) { return handlers.showAdvancedPersonFields(n)})),
        $(go.TextBlock,
          { row: 1, column: 3, columnSpan: 6, stretch: go.GraphObject.Horizontal, textAlign: "left", maxSize: new go.Size(150, NaN), font: "10px 'Helvetica Neue',Helvetica,Arial,sans-serif", stroke: "#444444" },
          new go.Binding("text", "casemanager"), new go.Binding("visible", "n", function (n) { return handlers.showAdvancedPersonFields(n)})),
        $(go.TextBlock, "Address: ",
          { row: 2, column: 0, columnSpan: 2, stretch: go.GraphObject.Horizontal, textAlign: "left", maxSize: new go.Size(150, NaN), font: "12px 'Helvetica Neue',Helvetica,Arial,sans-serif", stroke: "#444444" },
          new go.Binding("visible", "n", function (n) { return handlers.showAdvancedPersonFields(n)})),
        $(go.TextBlock,
          { row: 2, column: 3, columnSpan: 6, stretch: go.GraphObject.Horizontal, textAlign: "left", maxSize: new go.Size(150, NaN), font: "10px 'Helvetica Neue',Helvetica,Arial,sans-serif", stroke: "#444444" },
          new go.Binding("text", "address"), new go.Binding("visible", "n", function (n) { return handlers.showAdvancedPersonFields(n)})),
   
      ),
      //$(go.TextBlock,
      //  { textAlign: "center", maxSize: new go.Size(80, NaN), background: "rgba(255,255,255,0.5)", font: "Italic small-caps bold 10px Georgia, Serif" },
      //  new go.Binding("text", "sexText", v => "Gender: " + v)),
    //$(go.TextBlock,
    //  { textAlign: "center", editable: true, maxSize: new go.Size(80, NaN), background: "rgba(255,255,255,0.5)", font: "Italic small-caps bold 6px Georgia, Serif" },
    //  new go.Binding("text", "address")),
    //$(go.TextBlock,
    //  { textAlign: "center", maxSize: new go.Size(80, NaN), background: "rgba(255,255,255,0.5)", font: "Italic small-caps bold 10px Georgia, Serif" },
    //  new go.Binding("text", "casemanager", v => "Case Manager: " + v)),
    { click: EntryPoint.showPersonAttributes },
    { mouseHover: EntryPoint.showPersonAttributes },
    {
      contextMenu:     // define a context menu for each node
        $("ContextMenu",  // that has one button
          $("ContextMenuButton",
            {
              "ButtonBorder.fill": "rgb(92, 214, 192)",
              "_buttonFillOver": "skyblue"
            },
            $(go.TextBlock, "Expand 1 +"),
            { click: EntryPoint.expandNode1 }),
          $("ContextMenuButton",
            {
              "ButtonBorder.fill": "white",
              "_buttonFillOver": "skyblue"
            },
            $(go.TextBlock, "Expand 2 +"),
            { click: EntryPoint.expandNode2 }),
          $("ContextMenuButton",
            {
              "ButtonBorder.fill": "rgb(92, 214, 192)",
              "_buttonFillOver": "skyblue"
            },
            $(go.TextBlock, "Expand 3 +"),
            { click: EntryPoint.expandNode3 }),
          $("ContextMenuButton",
            {
              "ButtonBorder.fill": "white",
              "_buttonFillOver": "skyblue"
            },
            $(go.TextBlock, "Show Profile"),
            { click: EntryPoint.showProfile }),
          $("ContextMenuButton",
            {
              "ButtonBorder.fill": "rgb(92, 214, 192)",
              "_buttonFillOver": "skyblue"
            },
            $(go.TextBlock, "Show Graph"),
            { click: EntryPoint.showPersonNetwork }),
          $("ContextMenuButton",
            {
              "ButtonBorder.fill": "white",
              "_buttonFillOver": "skyblue"
            },
            $(go.TextBlock, new go.Binding("text", "redacted", h => (h) ? "Undo Redact" : "Redact")),
            { click:  EntryPoint.redactNode })
          // more ContextMenuButtons would go here
        )  // end Adornment
    }
  ));
}




export function createDebugTemplate_FOCUS(myDiagram, handlers) {
  const $ = go.GraphObject.make;
  myDiagram.nodeTemplateMap.add("O",  // Female
    $(go.Node, "Vertical",
      {
        locationSpot: go.Spot.Center, locationObjectName: "ICON",
        selectionObjectName: "ICON"

      },
      new go.Binding("opacity", "hide", h => h ? 0 : 1),
      new go.Binding("pickable", "hide", h => !h),
      $(go.Panel,
        { name: "ICON" },
        $(go.Shape, "BpmnTaskUser",
          { width: 40, height: 40, strokeWidth: 2, fill: "white", stroke: "#919191", portId: "" }),
        $(go.Picture, {
          column: 0, width: 30, height: 30,
          margin: 0, imageStretch: go.GraphObject.UniformToFill
        }, new go.Binding("source", "pathU")),
        $(go.Panel,
          { // for each attribute show a Shape at a particular place in the overall square
            itemTemplate:
              $(go.Panel,
                $(go.Shape,
                  { stroke: null, strokeWidth: 0 },
                  new go.Binding("fill", "", handlers.attrFill),
                  new go.Binding("geometry", "", handlers.maleGeometry))
              ),
            margin: 1
          },
          new go.Binding("itemArray", "a")
        )
      ),
      $(go.Panel, "Table",
        $(go.Picture, {
          column: 0,
          margin: 2
        }, new go.Binding("source", "pathT")),
        $(go.Picture, {
          column: 1,
          margin: 2
        }, new go.Binding("source", "pathA")
        )),
      $(go.Panel, "Vertical",
        $(go.TextBlock,
          { textAlign: "center", maxSize: new go.Size(80, NaN), background: "rgba(255,255,255,0.5)", font: "small-caps bold 12px Georgia, Serif" },
          new go.Binding("text", "key", v => " key = " + v)),
        $(go.TextBlock,
          { textAlign: "center", maxSize: new go.Size(80, NaN), background: "rgba(255,255,255,0.5)", font: "small-caps bold 10px Georgia, Serif" },
          new go.Binding("text", "s", v => " Template = " + v)),

        $(go.TextBlock,
          { textAlign: "center", maxSize: new go.Size(80, NaN), background: "rgba(255,255,255,0.5)", font: "Italic small-caps bold 12px Georgia, Serif" },
          new go.Binding("text", "m", v => " mother = " + v), new go.Binding("stroke", "ageverified", h => h == "Verified" ? "green" : "green"),),
        $(go.TextBlock,
          { textAlign: "center", maxSize: new go.Size(80, NaN), background: "rgba(255,255,255,0.5)", font: "Italic small-caps bold 12px Georgia, Serif" },
          new go.Binding("text", "f", v => " father = " + v), new go.Binding("stroke", "ageverified", h => h == "Verified" ? "red" : "red"),),
        $(go.TextBlock,
          { textAlign: "center", maxSize: new go.Size(80, NaN), background: "rgba(255,255,255,0.5)", font: "Italic small-caps bold 12px Georgia, Serif" },
          new go.Binding("text", "ux", v => " wife = " + v), new go.Binding("stroke", "ageverified", h => h == "Verified" ? "brown" : "brown"),),
        $(go.TextBlock,
          { textAlign: "center", maxSize: new go.Size(80, NaN), background: "rgba(255,255,255,0.5)", font: "Italic small-caps bold 12px Georgia, Serif" },
          new go.Binding("text", "vir", v => " husband = " + v), new go.Binding("stroke", "ageverified", h => h == "Verified" ? "blue" : "blue"),),
      ),
      $(go.TextBlock,
        { textAlign: "center", maxSize: new go.Size(80, NaN), background: "rgba(255,255,255,0.5)", font: "Italic small-caps bold 12px Georgia, Serif" },
        new go.Binding("text", "n")),
      $(go.TextBlock,
        { textAlign: "center", maxSize: new go.Size(80, NaN), background: "rgba(255,255,255,0.5)" },
        new go.Binding("text", "rel")),
      $(go.TextBlock,
        { textAlign: "center", maxSize: new go.Size(80, NaN), background: "rgba(255,255,255,0.5)" },
        new go.Binding("text", "pid")),

      $(go.Panel, "Horizontal",
        $(go.TextBlock,
          { textAlign: "center", maxSize: new go.Size(80, NaN), background: "rgba(255,255,255,0.5)", font: "small-caps bold 12px Georgia, Serif" },
          new go.Binding("text", "dob")),

        $(go.TextBlock,
          { textAlign: "center", maxSize: new go.Size(80, NaN), background: "rgba(255,255,255,0.5)", font: "Italic small-caps bold 12px Georgia, Serif" },
          new go.Binding("text", "ageverified", v => " (" + v + ")"), new go.Binding("stroke", "ageverified", h => h == "Verified" ? "green" : "red"),),
      ),
      $(go.TextBlock,
        { textAlign: "center", editable: true, maxSize: new go.Size(80, NaN), background: "rgba(255,255,255,0.5)", font: "Italic small-caps bold 6px Georgia, Serif" },
        new go.Binding("text", "address")),
      { click: handlers.onclickOfNode },
      { mouseHover: handlers.onclickOfNode },
      {
        contextMenu:     // define a context menu for each node
          $("ContextMenu",  // that has one button
            $("ContextMenuButton",
              {
                "ButtonBorder.fill": "rgb(92, 214, 192)",
                "_buttonFillOver": "skyblue"
              },
              $(go.TextBlock, "Expand 1 +"),
              { click: EntryPoint.expandNode1 }),
            $("ContextMenuButton",
              {
                "ButtonBorder.fill": "white",
                "_buttonFillOver": "skyblue"
              },
              $(go.TextBlock, "Expand 2 +"),
              { click: EntryPoint.expandNode2 }),
            $("ContextMenuButton",
              {
                "ButtonBorder.fill": "rgb(92, 214, 192)",
                "_buttonFillOver": "skyblue"
              },
              $(go.TextBlock, "Expand 3 +"),
              { click: EntryPoint.expandNode3 }),
            $("ContextMenuButton",
              {
                "ButtonBorder.fill": "white",
                "_buttonFillOver": "skyblue"
              },
              $(go.TextBlock, "Show Profile"),
              { click: EntryPoint.showProfile }),
            $("ContextMenuButton",
              {
                "ButtonBorder.fill": "rgb(92, 214, 192)",
                "_buttonFillOver": "skyblue"
              },
              $(go.TextBlock, "Show Graph"),
              { click: EntryPoint.showPersonNetwork }),
            $("ContextMenuButton",
              {
                "ButtonBorder.fill": "white",
                "_buttonFillOver": "skyblue"
              },
              $(go.TextBlock, "Redact"),
              { click: EntryPoint.showPersonNetwork })
            // more ContextMenuButtons would go here
          )  // end Adornment
      }
    ));
}