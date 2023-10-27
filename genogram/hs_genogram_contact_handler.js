function onLoad(executionContext){
    console.debug("genogram version form onload");
    var formContext = executionContext.getFormContext();
   
   // formContext.ui.controls.get("WebResource_genogramFrame").addOnReadyStateComplete(iframeLoadHandler);

    //WebResource_new_1
    iframeLoadHandler(executionContext)
   
}

function onTabFocus(executionContext){
    console.debug("realtionships tab loaded");
    //alert("hey");
    var formContext = executionContext.getFormContext();
   
   // formContext.ui.controls.get("WebResource_genogramFrame").addOnReadyStateComplete(iframeLoadHandler);

    //WebResource_new_1
    iframeLoadHandler(executionContext)
   
}

function iframeLoadHandler(executionContext){
    console.debug("genogram iframeloaded " );
    var formContext = executionContext.getFormContext();
    var contactId = formContext.data.entity.getId().replace("{","").replace("}","");
  

     var dataValue = "cid:"+contactId+";";
     dataValue = dataValue + "ltype:"+2+";";
     dataValue = dataValue + "context:"+"PersonProfileView"+";";
     dataValue = dataValue + "mode:"+1+";";
      
     var urlParams = {
        "data": dataValue
      
    } 
    
    var IFrame = formContext.ui.controls.get("WebResource_genogramContactFrame");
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