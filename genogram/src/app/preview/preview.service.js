import * as CONSTANTS from "../utils/constants.js" ;

export class Preview {
    constructor(loadSettings){
        
        this.loadSettings = loadSettings;
    }
    //method to return the string
    renderSingleImage(genogramVersionData){

        var imageData = genogramVersionData.hs_picture ;
        //this.loadSettings.clientSettings.get
        var directLink = "/Image/download.aspx?Entity=hs_genogramversion&Attribute=hs_picture&Id="+genogramVersionData.hs_genogramversionid+"&Full=true";
        if(this.loadSettings.clientSettings.isStandAlone())
            directLink  = "https://unify-dev17.crm6.dynamics.com"+ directLink;
        //genogram_preview_id.src = "data:image/png;base64,"+imageData;
        genogram_preview_id.src = directLink;
    }

    renderAllVersions(allGenogramsVersionData){
       
        for(val in allGenogramsVersionData.value){
            var versionObj = allGenogramsVersionData[val];
            var directLink = "/Image/download.aspx?Entity=hs_genogramversion&Attribute=hs_picture&Id="+versionObj.hs_genogramversionid+"&Full=true";
            if(this.loadSettings.clientSettings.isStandAlone())
                directLink  = "https://unify-dev17.crm6.dynamics.com"+ directLink;
        }

    }


    addToCarousel(allGenogramsVersionData){
      var itemHtmlStrings = [];
        for(var val in allGenogramsVersionData.value) {
            var versionObj = allGenogramsVersionData.value[val];
            var directLink = "/Image/download.aspx?Entity=hs_genogramversion&Attribute=hs_picture&Id="+versionObj.hs_genogramversionid+"&Full=true";
            if(this.loadSettings.clientSettings.isStandAlone())
                directLink  = "https://unify-dev17.crm6.dynamics.com"+ directLink;
            var itemHtmlString = ''
                +'<div class="item">'
                + `<img onclick="EntryPoint.showDocumentInModal('${directLink}')" style="height: 300px;" class="img" `
                +       ` src="${directLink}" >`
                +  `<div class="carousel-caption">`
                +    `<h3>test</h3>`
                +    `<p>${val}</p>`
                +  '</div>'
                +'</div>'
            itemHtmlStrings.push(itemHtmlString);
        }
        var myCarouselEl = document.getElementById("myCarousel");
        var carouselInnerEl = myCarouselEl.getElementsByClassName("carousel-inner")[0];
        carouselInnerEl.innerHTML = itemHtmlStrings.join("\n");
        carouselInnerEl.firstElementChild.className += " active";
        $(myCarouselEl).carousel({slide : false, ride : true });
    }

    openDiagramInWindow(url){
        window.parent.Xrm.Navigation.openUrl(url);
    }
}