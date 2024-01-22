import { execute, retrieveMultiple, WebApiConfig } from 'dataverse-webapi';
export class ProfileViewHandler {
    constructor(loadSettings){
       
        this.loadSettings = loadSettings;
    }
    //method to return the string
    showProfileInCRM(contactID){
        var pageInput = {
            pageType: "entityrecord",
            entityName: "contact",
            entityId: contactID
        };

        var navigationOptions = {
            target: 2,
            height: {value: 80, unit:"%"},
            width: {value: 70, unit:"%"},
            position: 1
        };
        window.parent.Xrm.Navigation.navigateTo(pageInput, navigationOptions).then(
            function success() {
                    // Run code on success
                    console.debug ("page opened");
            },
            function error() {
                    // Handle errors
                    console.debug ("error in opening page");
            }
        );

    }
}