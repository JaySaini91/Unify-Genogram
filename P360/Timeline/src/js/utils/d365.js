import { delay, showToast } from "./helpers";

const PERSON_ID = window.Xrm.Page.data.entity.getId().slice(1, -1);
const PERSON_NAME = window.Xrm.Page.data.entity.getPrimaryAttributeValue();

async function fetchHistory(
  PERSON_ID,
  isDummy = false,
  cachingEnabled = false
) {
  var execute_hs_getpersonactivityhistory_Request = {
    Target: `{     "isDummyRecord": ${isDummy},     "PersonId": "${PERSON_ID}", "CachingEnabled": ${cachingEnabled} }`,
    getMetadata: function () {
      return {
        boundParameter: null,
        parameterTypes: {
          Target: { typeName: "Edm.String", structuralProperty: 1 },
        },
        operationType: 1,
        operationName: "hs_getpersonactivityhistory",
      };
    },
  };

  return window.Xrm.WebApi.execute(execute_hs_getpersonactivityhistory_Request)
    .then(function success(response) {
      if (response.ok) {
        return response.json();
      }
    })
    .then(function (responseBody) {
      var response = responseBody["response"];

      return JSON.parse(response);
    })
    .catch(function (error) {
      console.log(error.message);
      if (window.Xrm) {
        window.Xrm.Navigation.openErrorDialog({
          details: error,
          message: "Failed to load person history. Please try again.",
        }).then(
          function (success) {},
          function (error) {
            console.log(error);
          }
        );
      }
    });
}

export async function fetchDocument(documentName) {
  const getPersonEventDocument = {
    Target: documentName,
    getMetadata: function () {
      return {
        boundParameter: null,
        parameterTypes: {
          Target: { typeName: "Edm.String", structuralProperty: 1 },
        },
        operationType: 0,
        operationName: "hs_getpersoneventdocument",
      };
    },
  };
  return window.Xrm.WebApi.execute(getPersonEventDocument)
    .then(function success(response) {
      if (response.ok) {
        return response.json();
      }
    })
    .then(function (responseBody) {
      var response = responseBody["response"];
      return response;
    })
    .catch(function (error) {
      console.log(error.message);
      if (window.Xrm) {
        window.Xrm.Navigation.openErrorDialog({
          details: error,
          message: "Failed to feth document. Please try again.",
        }).then(
          function (success) {},
          function (error) {
            console.log(error);
          }
        );
      }
    });
}

export async function fetchPersonHistory() {
  return await fetchHistory(PERSON_ID);
}
export async function generateDocument(html) {
  const url = await getEnvironmentVariableValue(
    "hs_TimelineDocumentGenerationFlowLink"
  ).then((value) => {
    if (value) {
      return value;
    } else {
      console.log("Environment Variable not found or no value set.");
      if (window.Xrm) {
        window.Xrm.Navigation.openErrorDialog({
          message: "Environment Variable not found or no value set.",
        }).then(
          function (success) {},
          function (error) {
            console.log(error);
          }
        );
      }
    }
  });
  const payload = {
    personId: PERSON_ID,
    personName: PERSON_NAME,
    image: html,
  };
  await fetch(url, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(payload),
  })
    .then((response) => true)
    .then((data) => {
      if (window.Xrm) {
        var alertStrings = {
          confirmButtonLabel: "Ok",
          text: "The PDF may take 30-60 seconds to generate. Once ready, it will be available in the Documents tab of the Person Profile.",
          title: "PDF Generation",
        };
        var alertOptions = { width: 260 };
        window.Xrm.Navigation.openAlertDialog(alertStrings, alertOptions);
      }
    })
    .catch((error) => {
      console.log(error);
      if (window.Xrm) {
        window.Xrm.Navigation.openErrorDialog({
          details: error,
          message: "Failed to generate document. Please try again.",
        }).then(
          function (success) {},
          function (error) {
            console.log(error);
          }
        );
      }
    });
}

async function getEnvironmentVariableDefinitionId(variableSchemaName) {
  const query = `?$select=environmentvariabledefinitionid&$filter=schemaname eq '${variableSchemaName}'`;

  try {
    const result = await Xrm.WebApi.retrieveMultipleRecords(
      "environmentvariabledefinition",
      query
    );
    if (result.entities.length > 0) {
      return result.entities[0].environmentvariabledefinitionid;
    } else {
      throw new Error(
        `Environment variable definition '${variableSchemaName}' not found.`
      );
    }
  } catch (error) {
    console.error(error.message);
    if (window.Xrm) {
      window.Xrm.Navigation.openErrorDialog({
        details: error,
        message: error.message,
      }).then(
        function (success) {},
        function (error) {
          console.log(error);
        }
      );
    }
    return null;
  }
}

async function getEnvironmentVariableValue(variableSchemaName) {
  try {
    const definitionId = await getEnvironmentVariableDefinitionId(
      variableSchemaName
    );
    if (definitionId) {
      const query = `?$select=value&$filter=_environmentvariabledefinitionid_value eq ${definitionId}`;
      const result = await Xrm.WebApi.retrieveMultipleRecords(
        "environmentvariablevalue",
        query
      );

      if (result.entities.length > 0) {
        return result.entities[0].value;
      } else {
        throw new Error(
          `Environment variable value for '${variableSchemaName}' not found.`
        );
      }
    } else {
      throw new Error(`Definition ID for '${variableSchemaName}' not found.`);
    }
  } catch (error) {
    console.error(error.message);
    if (window.Xrm) {
      window.Xrm.Navigation.openErrorDialog({
        details: error,
        message: error.message,
      }).then(
        function (success) {},
        function (error) {
          console.log(error);
        }
      );
    }
    return null;
  }
}
