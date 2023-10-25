function onLoad(executionContext){
    console.debug("genogram version form onload");
    var formContext = executionContext.getFormContext();
   
   // formContext.ui.controls.get("WebResource_genogramFrame").addOnReadyStateComplete(iframeLoadHandler);

    //WebResource_new_1
    iframeLoadHandler(executionContext)
   
}

function iframeLoadHandler(executionContext){
    console.debug("genogram iframeloaded " );
    var formContext = executionContext.getFormContext();
    var contactId = formContext.getAttribute("hs_person").getValue()[0].id;
    contactId = contactId.substring(
        contactId.indexOf("{") + 1, 
        contactId.lastIndexOf("}")
    );

     var dataValue = "cid:"+contactId+";";
     dataValue = dataValue + "ltype:"+3+";";
     dataValue = dataValue + "context:"+"Genogram_version_view"+";";
      
     var urlParams = {
        "data": dataValue
        //"person_id": src_person_id, // PersonID is not there
        //"target_iframe":"WebResource_genogramFrame", // Name of the webresource
        //"load_mode": 3,
        //"source_context": "GenogramVersionView"
    } 
    
    var IFrame = formContext.ui.controls.get("WebResource_genogramFrame");
    loadGenogram(urlParams,IFrame);
    //alert ("iFrameloaded");
}

function loadGenogram(urlParams, IFrame )
{
    var Url = IFrame.getSrc();  
    console.debug("iFrame source ="+ Url);     
    const genogramParams = new URLSearchParams(urlParams);
    //var targetWebResourceName = "/webresources/hs_genogram";
    var targetWebResourceName = Url.substring(0,Url.indexOf("?"));
    
    console.debug("targetWebResourceName = " + targetWebResourceName);
    var sourceUrl = targetWebResourceName + "?"+ genogramParams.toString();
    //targetWebResourceName = Url+ "&"+ genogramParams.toString();
    console.debug("New iFrame source ="+ sourceUrl);  
    IFrame.setSrc(sourceUrl);
}