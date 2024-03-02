function onLoad(executionContext){
    console.debug("genogram version form onload");
    var formContext = executionContext.getFormContext();
   
   // formContext.ui.controls.get("WebResource_genogramFrame").addOnReadyStateComplete(iframeLoadHandler);

    //WebResource_new_1
    iframeLoadHandler(executionContext)
   
}

function onTabFocus(executionContext){
    console.debug("intake genogram tab loaded");
    //alert("hey");
    var formContext = executionContext.getFormContext();
   
   // formContext.ui.controls.get("WebResource_genogramFrame").addOnReadyStateComplete(iframeLoadHandler);

    //WebResource_new_1
    iframeLoadHandler(executionContext)
   
}

function iframeLoadHandler(executionContext){
    console.debug("intake genogram iframeloaded " );
    var formContext = executionContext.getFormContext();
    var contactId = getSubjectChild(executionContext)
    //var contactId = formContext.data.entity.getId().replace("{","").replace("}","");
  

     var dataValue = "cid:"+contactId+";";
     dataValue = dataValue + "ltype:"+2+";";
     dataValue = dataValue + "context:"+"PersonProfileView"+";";
     dataValue = dataValue + "mode:"+1+";";
      
     var urlParams = {
        "data": dataValue
      
    } 
    
    var IFrame = formContext.ui.controls.get("WebResource_genogramIntakeFrame");
    loadGenogram(urlParams,IFrame);
    //alert ("iFrameloaded");
}

function getSubjectChild(executionContext){
    var formContext = executionContext.getFormContext();
    var subgrid = formContext.getControl("subgrid_relevant_people");
    if (subgrid && subgrid.getGrid) {
        var rows = subgrid.getGrid().getRows();

        for(var index=0; index<rows.getLength(); index++){
            var data = rows.get(index).getData();
            var entity = data.getEntity();
            var involvmentRole = entity.attributes.get("hs_involvementrole");
            if (involvmentRole && involvmentRole.getValue()){
                if(involvmentRole.getValue()[0].id == "{B86569DE-F3B6-ED11-A37F-00224892F893}")
                {
                    return entity.attributes.get("hs_relevantparty").getValue()[0].id.replace("{","").replace("}","");
                }
            }


            // formContext.getControl("subgrid_relevant_people").getGrid().getRows().get(0).getData().getEntity().attributes.get("hs_relevantparty").getValue()[0].id // {B86569DE-F3B6-ED11-A37F-00224892F893}
            //formContext.getControl("subgrid_relevant_people").getGrid().getRows().get(0).getData().getEntity().attributes.get("hs_involvementrole").getValue()[0].id  // {B86569DE-F3B6-ED11-A37F-00224892F893}
            //var estimatedRevenue = entity.attributes.get("estimatedvalue");


        }

    }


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