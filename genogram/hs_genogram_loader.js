//Get the value of an option set attribute

function genoloader_loadGeogram(urlParams)
{
    var IFrame = formContext.ui.controls.get(iframe_reference);
    var Url = IFrame.getSrc();  
    console.debug("iFrame source ="+ Url);

    // var urlParams = {
    //     "contact_id": src_contact_id,
    //     "person_id": src_person_id,
    //     "target_iframe":iframe_reference,
    //     "load_mode": load_mode,
    //     "source_context": source_context
    // } 
    const genogramParams = new URLSearchParams(urlParams);
    var targetWebResourceName = "/webresources/hs_genogram";
    console.debug("loading the genogram form" + genogramParams.toString());
    var sourceUrl = targetWebResourceName + "?"+ genogramParams.toString();
    IFrame.setSrc(sourceUrl);
}

function sampleLoadScript (){
    var formContext = executionContext.getFormContext();
    var value = formContext.getAttribute("new_pagechooser").getValue();  
    var newTarget = "";  
    //Set the target based on the value of the option set  
    switch (value) {  
        case 100000001:  
            newTarget = "https://myServer/test/pageOne.aspx";  
            break;  
        default:  
            newTarget = "https://myServer/test/pageTwo.aspx";  
            break;  
    }  
    //Get the default URL for the IFRAME, which includes the   
    // query string parameters  
    var IFrame = formContext.ui.controls.get("IFRAME_test");  
    var Url = IFrame.getSrc();  
    // Capture the parameters  
    var params = Url.substr(Url.indexOf("?"));  
    //Append the parameters to the new page URL  
    newTarget = newTarget + params;  
    // Use the setSrc method so that the IFRAME uses the  
    // new page with the existing parameters  
    IFrame.setSrc(newTarget);
}
