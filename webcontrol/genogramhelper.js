/**
 * 1. define diagram object
 * 2. set properties of the diagram object.
 * 3. define node template 
 * 4. define binding object for node template. Now run
 * 5. define link templates.
 * 6. define binding object for link template. Now run.
 * 7. Add Markup to take person ID. On click.
 * 8. Read relationships from CRM.
 * 9. Transform relationships to the expected GOJS format.
 * 10.Bind the data with the daigram.
 * 10.a Add a button to generate the image of the diagram.
 * 10.b. Call API to upload the diagram as an attachment to the CRM.
 * 11.Add HTML markup to capture the client details.
 * 12.Add listener on click to populate the client details.
 * 13.On clik add listerner to update the data to CRM.
 * 14.Embed the webpage on the Person Profile Screen.
 * 
 * How to setup the link lable?
 * How is the data array defined and who consumes it? We need to debug the code.
 * 
 */
var roundedRectangleParams = {
    parameter1: 2,  // set the rounded corner
    spot1: go.Spot.TopLeft, spot2: go.Spot.BottomRight  // make content go all the way to inside edges of rounded corners
};

function initGenogram() {
    //getGenogramData(null);
    const myDiagram = new go.Diagram("myDiagramDiv", {
        "animationManager.initialAnimationStyle": go.AnimationManager.None,
        "InitialAnimationStarting": e => {
            var animation = e.subject.defaultAnimation;
            animation.easing = go.Animation.EaseOutExpo;
            animation.duration = 900;
            animation.add(e.diagram, 'scale', 0.1, 1);
            animation.add(e.diagram, 'opacity', 0, 1);
        },

        // have mouse wheel events zoom in and out instead of scroll up and down
        "toolManager.mouseWheelBehavior": go.ToolManager.WheelZoom,
        positionComputation: function (diagram, pt) {
            return new go.Point(Math.floor(pt.x), Math.floor(pt.y));
        }
    });

    //** Template definitions start */
    // some constants that will be reused within templates


    //**Define node template */
    defineNodeTemplate(myDiagram)

    /** */
}

function defineNodeTemplate(myDiagram) {
    console.log("define node template called")

    // define the Node template
    myDiagram.nodeTemplate =
        new go.Node("Auto",
            {
                locationSpot: go.Spot.Top,
                isShadowed: true, shadowBlur: 1,
                shadowOffset: new go.Point(0, 1),
                shadowColor: "rgba(0, 0, 0, .14)"
            })
            .add(new go.Shape("RoundedRectangle", roundedRectangleParams,
                {
                    name: "SHAPE", fill: "#ffffff", strokeWidth: 0,
                    stroke: null,
                    portId: "",  // this Shape is the Node's port, not the whole Node
                    fromLinkable: true, fromLinkableSelfNode: true, fromLinkableDuplicates: true,
                    toLinkable: true, toLinkableSelfNode: true, toLinkableDuplicates: true,
                    cursor: "pointer"
                }))
            .add(new go.TextBlock("Default Text", {
                font: "bold small-caps 11pt helvetica, bold arial, sans-serif", margin: 7, stroke: "rgba(0, 0, 0, .87)",
                editable: true  // editing the text automatically updates the model data
            }).bind("text"))
            .bind("location", "loc", go.Point.parse)

}

function getNodeData(){

}


//**Data APIS */

function getGenogramData(personID) {
    alert("load api called")
}
