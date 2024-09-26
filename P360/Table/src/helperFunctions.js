function getMimeType(fileName) {
  const mimeTypes = {
    pdf: "application/pdf",
    txt: "text/plain",
    html: "text/html",
    htm: "text/html",
    jpg: "image/jpeg",
    jpeg: "image/jpeg",
    png: "image/png",
    gif: "image/gif",
    bmp: "image/bmp",
    webp: "image/webp",
    svg: "image/svg+xml",
    json: "application/json",
    xml: "application/xml",
    csv: "text/csv",
    doc: "application/msword",
    docx: "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
    xls: "application/vnd.ms-excel",
    xlsx: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
    ppt: "application/vnd.ms-powerpoint",
    pptx: "application/vnd.openxmlformats-officedocument.presentationml.presentation",
    zip: "application/zip",
    rar: "application/vnd.rar",
    "7z": "application/x-7z-compressed",
  };

  const extension = fileName?.split(".").pop()?.toLowerCase() ?? "";
  return mimeTypes[extension] || "application/octet-stream";
}

async function fetchDocument2(documentName) {
  var execute_hs_getpersoneventdocument_Request = {
    // Parameters
    Target: documentName, // Edm.String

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

  window.parent.Xrm.WebApi.execute(execute_hs_getpersoneventdocument_Request)
    .then(function success(response) {
      if (response.ok) {
        return response.json();
      }
    })
    .then(function (responseBody) {
      var result = responseBody;
      // Return Type: mscrm.hs_getpersoneventdocumentResponse
      // Output Parameters
      var response = result["response"]; // Edm.String
    })
    .catch(function (error) {
      console.log(error.message);
    });
}

async function fetchDocument(documentName) {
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

  try {
    const response = await window.parent.Xrm.WebApi.execute(
      getPersonEventDocument
    );

    if (response.ok) {
      const responseBody = await response.json();
      const documentResponse = responseBody["response"];

      if (documentResponse) {
        return documentResponse;
      } else {
        console.error("Document response is null or undefined");
      }
    } else {
      console.error("API request failed with status:", response.status);
    }
  } catch (error) {
    console.error("Error during API call:", error.message);
  }
}

export async function openDocument(documentName) {
  const base64String = await fetchDocument(documentName);
  var mimeType = getMimeType(documentName);

  // Convert the base64 string to binary data
  const byteCharacters = atob(base64String);
  const byteNumbers = new Array(byteCharacters.length);
  for (let i = 0; i < byteCharacters.length; i++) {
    byteNumbers[i] = byteCharacters.charCodeAt(i);
  }
  const byteArray = new Uint8Array(byteNumbers);

  // Create a Blob from the binary data
  const blob = new Blob([byteArray], { type: mimeType });
  const blobURL = URL.createObjectURL(blob);

  const newWindow = window.open();
  if (newWindow) {
    newWindow.document.write(`
    <!DOCTYPE html>
    <html>
    <head>
      <title>Document</title>
      <style>
        html, body {
          margin: 0;
          padding: 0;
          width: 100%;
          height: 100%;
          overflow: hidden;
        }
        iframe {
          border: none;
          width: 100%;
          height: 100%;
        }
      </style>
    </head>
    <body>
      <iframe src="${blobURL}"></iframe>
    </body>
    </html>
  `);
  } else {
    console.error("Failed to open new window");
  }
}

export async function openRecord(entityName, eventId) {
  if (window.Xrm && window.Xrm.Navigation) {
    console.log("Opening record in modal dialog");

    const pageInput = {
      pageType: "entityrecord",
      entityName: entityName,
      entityId: eventId, // No need for GUID formatting
    };

    const navigationOptions = {
      target: 2, // Opens as a modal
      position: 1, // Opens in the center
      height: { value: 80, unit: "%" }, // Optional: Set the height of the modal
      width: { value: 70, unit: "%" }, // Optional: Set the width of the modal
    };

    try {
      await window.Xrm.Navigation.navigateTo(pageInput, navigationOptions);
      console.log("Record opened successfully in modal");
    } catch (error) {
      console.error("Error opening record in modal:", error);
    }
  } else {
    console.error("Xrm.Navigation is not available");
  }
}
