export function getMimeType(fileName) {
  var extension = fileName.split(".").pop().toLowerCase();
  var mimeTypes = {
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
  return mimeTypes[extension] || "application/octet-stream";
}

export function setLoading(loading, message = "Loading") {
  const existingOverlay = document.getElementById("loading-overlay");

  if (loading) {
    if (!existingOverlay) {
      const overlay = document.createElement("div");
      overlay.id = "loading-overlay";
      overlay.style.position = "fixed";
      overlay.style.top = 0;
      overlay.style.left = 0;
      overlay.style.width = "100%";
      overlay.style.height = "100%";
      overlay.style.backgroundColor = "rgba(0, 0, 0, 0.3)";
      overlay.style.display = "flex";
      overlay.style.justifyContent = "center";
      overlay.style.alignItems = "center";
      overlay.style.zIndex = 1000;

      const container = document.createElement("div");
      container.style.width = "164px";
      container.style.height = "96px";
      container.style.display = "flex";
      container.style.flexDirection = "column";
      container.style.justifyContent = "center";
      container.style.alignItems = "center";
      container.style.gap = "8px";
      container.style.borderRadius = "8px";
      container.style.border = "1px solid #D9D9D9";
      container.style.backgroundColor = "#FFFFFF";

      const spinner = document.createElement("img");
      spinner.src = "./icons/Spinner.svg";
      spinner.className = "spinner";
      spinner.style.userSelect = "none";

      const label = document.createElement("span");
      label.style.fontSize = "13px";
      label.style.fontWeight = 600;
      label.style.color = "#333333";
      label.style.userSelect = "none";
      label.textContent = message + "..";

      container.appendChild(spinner);
      container.appendChild(label);
      overlay.appendChild(container);
      document.body.appendChild(overlay);
    }
  } else {
    if (existingOverlay) {
      document.body.removeChild(existingOverlay);
    }
  }
}

// Function to create tables based on filter criteria
export function createTables(events, filterCriteria) {
  let recordTypes = filterCriteria.recordTypes;

  // If 'All' is in the record types, include all unique record types found in events
  if (recordTypes.includes("All")) {
    recordTypes = [...new Set(events.map((event) => event.RecordType))];
  }

  // Dictionary to hold tables for each record type
  const tables = {};

  // Iterate through the events and add them to the corresponding table
  events.forEach((event) => {
    if (
      recordTypes.includes(event.RecordType) &&
      excludedTypes.includes(event.BarDescription)
    ) {
      if (!tables["Additional History"]) {
        tables["Additional History"] = [];
      }
      tables["Additional History"].push(event);
    } else if (recordTypes.includes(event.RecordType)) {
      if (!tables[event.RecordType]) {
        tables[event.RecordType] = [];
      }
      tables[event.RecordType].push(event);
    }
  });

  // Store the "Additional History" object
  const additionalHistory = tables["Additional History"];

  // Remove "Additional History" from its current position
  delete tables["Additional History"];

  // Add "Additional History" at the end of the object
  tables["Additional History"] = additionalHistory;

  return tables;
}

// Function to create HTML tables as a string
export function createHTMLTables(tables) {
  let html = "";

  // Generate tables
  Object.keys(tables).forEach((recordType) => {
    const tableData = tables[recordType];
    let tableTitle = "";

    switch (recordType) {
      case "Case":
        tableTitle = "Cases";
        break;
      case "Secondary":
        tableTitle = "Secondary Records";
        break;
      case "Order":
        tableTitle = "Court Orders";
        break;
      case "Alert":
        tableTitle = "Person Alerts";
        break;
      default:
        tableTitle = "Additional History";
        break;
    }

    // Start table and header
    html += `<div style="width: 100%; background-color: #ffffff; border-radius: 8px; box-shadow: 0 0 10px rgba(0,0,0,0.1); font-family: sans-serif !important;"><div style="height: 16px;"></div>`;
    html += `<h4 style="color: #333333; margin-bottom: 12px;">${tableTitle}</h4>`;
    html += `<table style="width: 100%; border-collapse: collapse; box-shadow: 0 4px 8px rgba(0,0,0,0.1);"><thead><tr>`;
    switch (recordType) {
      case "Case":
        html +=
          `<th style="background-color: #f2f2f2; font-weight: bold; text-transform: uppercase; font-size: 10px; color: #666666; padding: 8px 12px; text-align: left; border-bottom: 1px solid #dddddd;">ID</th>` +
          `<th style="background-color: #f2f2f2; font-weight: bold; text-transform: uppercase; font-size: 10px; color: #666666; padding: 8px 12px; text-align: left; border-bottom: 1px solid #dddddd;">Title</th>` +
          `<th style="background-color: #f2f2f2; font-weight: bold; text-transform: uppercase; font-size: 10px; color: #666666; padding: 8px 12px; text-align: left; border-bottom: 1px solid #dddddd;">Code</th>` +
          `<th style="background-color: #f2f2f2; font-weight: bold; text-transform: uppercase; font-size: 10px; color: #666666; padding: 8px 12px; text-align: left; border-bottom: 1px solid #dddddd;">Record Type</th>` +
          `<th style="background-color: #f2f2f2; font-weight: bold; text-transform: uppercase; font-size: 10px; color: #666666; padding: 8px 12px; text-align: left; border-bottom: 1px solid #dddddd;">Role</th>` +
          `<th style="background-color: #f2f2f2; font-weight: bold; text-transform: uppercase; font-size: 10px; color: #666666; padding: 8px 12px; text-align: left; border-bottom: 1px solid #dddddd;">Start Date</th>` +
          `<th style="background-color: #f2f2f2; font-weight: bold; text-transform: uppercase; font-size: 10px; color: #666666; padding: 8px 12px; text-align: left; border-bottom: 1px solid #dddddd;">End Date</th>` +
          `<th style="background-color: #f2f2f2; font-weight: bold; text-transform: uppercase; font-size: 10px; color: #666666; padding: 8px 12px; text-align: left; border-bottom: 1px solid #dddddd;">Outcome</th>` +
          `<th style="background-color: #f2f2f2; font-weight: bold; text-transform: uppercase; font-size: 10px; color: #666666; padding: 8px 12px; text-align: left; border-bottom: 1px solid #dddddd;">Status Reason</th>`;
        break;
      case "Secondary":
        html +=
          `<th style="background-color: #f2f2f2; font-weight: bold; text-transform: uppercase; font-size: 10px; color: #666666; padding: 8px 12px; text-align: left; border-bottom: 1px solid #dddddd;">ID</th>` +
          `<th style="background-color: #f2f2f2; font-weight: bold; text-transform: uppercase; font-size: 10px; color: #666666; padding: 8px 12px; text-align: left; border-bottom: 1px solid #dddddd;">Title</th>` +
          `<th style="background-color: #f2f2f2; font-weight: bold; text-transform: uppercase; font-size: 10px; color: #666666; padding: 8px 12px; text-align: left; border-bottom: 1px solid #dddddd;">Code</th>` +
          `<th style="background-color: #f2f2f2; font-weight: bold; text-transform: uppercase; font-size: 10px; color: #666666; padding: 8px 12px; text-align: left; border-bottom: 1px solid #dddddd;">Record Type</th>` +
          `<th style="background-color: #f2f2f2; font-weight: bold; text-transform: uppercase; font-size: 10px; color: #666666; padding: 8px 12px; text-align: left; border-bottom: 1px solid #dddddd;">Role</th>` +
          `<th style="background-color: #f2f2f2; font-weight: bold; text-transform: uppercase; font-size: 10px; color: #666666; padding: 8px 12px; text-align: left; border-bottom: 1px solid #dddddd;">Start Date</th>` +
          `<th style="background-color: #f2f2f2; font-weight: bold; text-transform: uppercase; font-size: 10px; color: #666666; padding: 8px 12px; text-align: left; border-bottom: 1px solid #dddddd;">End Date</th>` +
          `<th style="background-color: #f2f2f2; font-weight: bold; text-transform: uppercase; font-size: 10px; color: #666666; padding: 8px 12px; text-align: left; border-bottom: 1px solid #dddddd;">Outcome</th>` +
          `<th style="background-color: #f2f2f2; font-weight: bold; text-transform: uppercase; font-size: 10px; color: #666666; padding: 8px 12px; text-align: left; border-bottom: 1px solid #dddddd;">Status Reason</th>`;
        break;
      case "Order":
        html +=
          `<th style="background-color: #f2f2f2; font-weight: bold; text-transform: uppercase; font-size: 10px; color: #666666; padding: 8px 12px; text-align: left; border-bottom: 1px solid #dddddd;">ID</th>` +
          `<th style="background-color: #f2f2f2; font-weight: bold; text-transform: uppercase; font-size: 10px; color: #666666; padding: 8px 12px; text-align: left; border-bottom: 1px solid #dddddd;">Title</th>` +
          `<th style="background-color: #f2f2f2; font-weight: bold; text-transform: uppercase; font-size: 10px; color: #666666; padding: 8px 12px; text-align: left; border-bottom: 1px solid #dddddd;">Code</th>` +
          `<th style="background-color: #f2f2f2; font-weight: bold; text-transform: uppercase; font-size: 10px; color: #666666; padding: 8px 12px; text-align: left; border-bottom: 1px solid #dddddd;">Order Sub Type</th>` +
          `<th style="background-color: #f2f2f2; font-weight: bold; text-transform: uppercase; font-size: 10px; color: #666666; padding: 8px 12px; text-align: left; border-bottom: 1px solid #dddddd;">Start Date</th>` +
          `<th style="background-color: #f2f2f2; font-weight: bold; text-transform: uppercase; font-size: 10px; color: #666666; padding: 8px 12px; text-align: left; border-bottom: 1px solid #dddddd;">End Date</th>` +
          `<th style="background-color: #f2f2f2; font-weight: bold; text-transform: uppercase; font-size: 10px; color: #666666; padding: 8px 12px; text-align: left; border-bottom: 1px solid #dddddd;">Status Reason</th>`;
        break;
      case "Alert":
        html +=
          `<th style="background-color: #f2f2f2; font-weight: bold; text-transform: uppercase; font-size: 10px; color: #666666; padding: 8px 12px; text-align: left; border-bottom: 1px solid #dddddd;">ID</th>` +
          `<th style="background-color: #f2f2f2; font-weight: bold; text-transform: uppercase; font-size: 10px; color: #666666; padding: 8px 12px; text-align: left; border-bottom: 1px solid #dddddd;">Title</th>` +
          `<th style="background-color: #f2f2f2; font-weight: bold; text-transform: uppercase; font-size: 10px; color: #666666; padding: 8px 12px; text-align: left; border-bottom: 1px solid #dddddd;">Code</th>` +
          `<th style="background-color: #f2f2f2; font-weight: bold; text-transform: uppercase; font-size: 10px; color: #666666; padding: 8px 12px; text-align: left; border-bottom: 1px solid #dddddd;">Alert Type</th>` +
          `<th style="background-color: #f2f2f2; font-weight: bold; text-transform: uppercase; font-size: 10px; color: #666666; padding: 8px 12px; text-align: left; border-bottom: 1px solid #dddddd;">Start Date</th>` +
          `<th style="background-color: #f2f2f2; font-weight: bold; text-transform: uppercase; font-size: 10px; color: #666666; padding: 8px 12px; text-align: left; border-bottom: 1px solid #dddddd;">End Date</th>` +
          `<th style="background-color: #f2f2f2; font-weight: bold; text-transform: uppercase; font-size: 10px; color: #666666; padding: 8px 12px; text-align: left; border-bottom: 1px solid #dddddd;">Status Reason</th>`;
        break;
      default:
        html +=
          `<th style="background-color: #f2f2f2; font-weight: bold; text-transform: uppercase; font-size: 10px; color: #666666; padding: 8px 12px; text-align: left; border-bottom: 1px solid #dddddd;">ID</th>` +
          `<th style="background-color: #f2f2f2; font-weight: bold; text-transform: uppercase; font-size: 10px; color: #666666; padding: 8px 12px; text-align: left; border-bottom: 1px solid #dddddd;">Title</th>` +
          `<th style="background-color: #f2f2f2; font-weight: bold; text-transform: uppercase; font-size: 10px; color: #666666; padding: 8px 12px; text-align: left; border-bottom: 1px solid #dddddd;">Code</th>` +
          `<th style="background-color: #f2f2f2; font-weight: bold; text-transform: uppercase; font-size: 10px; color: #666666; padding: 8px 12px; text-align: left; border-bottom: 1px solid #dddddd;">Record Type</th>` +
          `<th style="background-color: #f2f2f2; font-weight: bold; text-transform: uppercase; font-size: 10px; color: #666666; padding: 8px 12px; text-align: left; border-bottom: 1px solid #dddddd;">Role</th>` +
          `<th style="background-color: #f2f2f2; font-weight: bold; text-transform: uppercase; font-size: 10px; color: #666666; padding: 8px 12px; text-align: left; border-bottom: 1px solid #dddddd;">Start Date</th>` +
          `<th style="background-color: #f2f2f2; font-weight: bold; text-transform: uppercase; font-size: 10px; color: #666666; padding: 8px 12px; text-align: left; border-bottom: 1px solid #dddddd;">End Date</th>` +
          `<th style="background-color: #f2f2f2; font-weight: bold; text-transform: uppercase; font-size: 10px; color: #666666; padding: 8px 12px; text-align: left; border-bottom: 1px solid #dddddd;">Outcome</th>` +
          `<th style="background-color: #f2f2f2; font-weight: bold; text-transform: uppercase; font-size: 10px; color: #666666; padding: 8px 12px; text-align: left; border-bottom: 1px solid #dddddd;">Status Reason</th>`;
        break;
    }

    html += `</thead><tbody>`;

    // Add rows
    tableData.forEach((event) => {
      html += `<tr>`;
      switch (recordType) {
        case "Case":
          html += `<td style="padding: 8px 12px; text-align: left; border-bottom: 1px solid #dddddd; font-size: 10.25px; color: #333333;">${event.RecordId}</td>`;
          html += `<td style="padding: 8px 12px; text-align: left; border-bottom: 1px solid #dddddd; font-size: 10.25px; color: #333333;">${event.Title}</td>`;
          html += `<td style="padding: 8px 12px; text-align: left; border-bottom: 1px solid #dddddd; font-size: 10.25px; color: #333333;">${event.BarDescription}</td>`;
          html += `<td style="padding: 8px 12px; text-align: left; border-bottom: 1px solid #dddddd; font-size: 10.25px; color: #333333;">${event.RecordType}</td>`;
          html += `<td style="padding: 8px 12px; text-align: left; border-bottom: 1px solid #dddddd; font-size: 10.25px; color: #333333;">${event.Roles}</td>`;
          html += `<td style="padding: 8px 12px; text-align: left; border-bottom: 1px solid #dddddd; font-size: 10.25px; color: #333333;">${
            event.StartDate ? formatDate(event.StartDate) : ""
          }</td>`; // Format date as dd/mm/yyyy
          html += `<td style="padding: 8px 12px; text-align: left; border-bottom: 1px solid #dddddd; font-size: 10.25px; color: #333333;">${
            event.EndDate ? formatDate(event.EndDate) : ""
          }</td>`; // Format date as dd/mm/yyyy
          html += `<td style="padding: 8px 12px; text-align: left; border-bottom: 1px solid #dddddd; font-size: 10.25px; color: #333333;">${event.Outcome}</td>`;
          html += `<td style="padding: 8px 12px; text-align: left; border-bottom: 1px solid #dddddd; font-size: 10.25px; color: #333333;">${event.EventStatusName}</td>`;
          break;
        case "Secondary":
          html += `<td style="padding: 8px 12px; text-align: left; border-bottom: 1px solid #dddddd; font-size: 10.25px; color: #333333;">${event.RecordId}</td>`;
          html += `<td style="padding: 8px 12px; text-align: left; border-bottom: 1px solid #dddddd; font-size: 10.25px; color: #333333;">${event.Title}</td>`;
          html += `<td style="padding: 8px 12px; text-align: left; border-bottom: 1px solid #dddddd; font-size: 10.25px; color: #333333;">${event.BarDescription}</td>`;
          html += `<td style="padding: 8px 12px; text-align: left; border-bottom: 1px solid #dddddd; font-size: 10.25px; color: #333333;">${event.RecordType}</td>`;
          html += `<td style="padding: 8px 12px; text-align: left; border-bottom: 1px solid #dddddd; font-size: 10.25px; color: #333333;">${event.Roles}</td>`;
          html += `<td style="padding: 8px 12px; text-align: left; border-bottom: 1px solid #dddddd; font-size: 10.25px; color: #333333;">${
            event.StartDate ? formatDate(event.StartDate) : ""
          }</td>`; // Format date as dd/mm/yyyy
          html += `<td style="padding: 8px 12px; text-align: left; border-bottom: 1px solid #dddddd; font-size: 10.25px; color: #333333;">${
            event.EndDate ? formatDate(event.EndDate) : ""
          }</td>`; // Format date as dd/mm/yyyy
          html += `<td style="padding: 8px 12px; text-align: left; border-bottom: 1px solid #dddddd; font-size: 10.25px; color: #333333;">${event.Outcome}</td>`;
          html += `<td style="padding: 8px 12px; text-align: left; border-bottom: 1px solid #dddddd; font-size: 10.25px; color: #333333;">${event.EventStatusName}</td>`;
          break;
        case "Order":
          html += `<td style="padding: 8px 12px; text-align: left; border-bottom: 1px solid #dddddd; font-size: 10.25px; color: #333333;">${event.RecordId}</td>`;
          html += `<td style="padding: 8px 12px; text-align: left; border-bottom: 1px solid #dddddd; font-size: 10.25px; color: #333333;">${event.Title}</td>`;
          html += `<td style="padding: 8px 12px; text-align: left; border-bottom: 1px solid #dddddd; font-size: 10.25px; color: #333333;">${event.BarDescription}</td>`;
          html += `<td style="padding: 8px 12px; text-align: left; border-bottom: 1px solid #dddddd; font-size: 10.25px; color: #333333;">${event.OrderType}</td>`;
          html += `<td style="padding: 8px 12px; text-align: left; border-bottom: 1px solid #dddddd; font-size: 10.25px; color: #333333;">${
            event.StartDate ? formatDate(event.StartDate) : ""
          }</td>`; // Format date as dd/mm/yyyy
          html += `<td style="padding: 8px 12px; text-align: left; border-bottom: 1px solid #dddddd; font-size: 10.25px; color: #333333;">${
            event.EndDate ? formatDate(event.EndDate) : ""
          }</td>`; // Format date as dd/mm/yyyy
          html += `<td style="padding: 8px 12px; text-align: left; border-bottom: 1px solid #dddddd; font-size: 10.25px; color: #333333;">${event.EventStatusName}</td>`;
          break;
        case "Alert":
          html += `<td style="padding: 8px 12px; text-align: left; border-bottom: 1px solid #dddddd; font-size: 10.25px; color: #333333;">${event.RecordId}</td>`;
          html += `<td style="padding: 8px 12px; text-align: left; border-bottom: 1px solid #dddddd; font-size: 10.25px; color: #333333;">${event.Title}</td>`;
          html += `<td style="padding: 8px 12px; text-align: left; border-bottom: 1px solid #dddddd; font-size: 10.25px; color: #333333;">${event.BarDescription}</td>`;
          html += `<td style="padding: 8px 12px; text-align: left; border-bottom: 1px solid #dddddd; font-size: 10.25px; color: #333333;">${event.EventType}</td>`;
          html += `<td style="padding: 8px 12px; text-align: left; border-bottom: 1px solid #dddddd; font-size: 10.25px; color: #333333;">${
            event.StartDate ? formatDate(event.StartDate) : ""
          }</td>`; // Format date as dd/mm/yyyy
          html += `<td style="padding: 8px 12px; text-align: left; border-bottom: 1px solid #dddddd; font-size: 10.25px; color: #333333;">${
            event.EndDate ? formatDate(event.EndDate) : ""
          }</td>`; // Format date as dd/mm/yyyy
          html += `<td style="padding: 8px 12px; text-align: left; border-bottom: 1px solid #dddddd; font-size: 10.25px; color: #333333;">${event.EventStatusName}</td>`;
          break;
        default:
          html += `<td style="padding: 8px 12px; text-align: left; border-bottom: 1px solid #dddddd; font-size: 10.25px; color: #333333;">${event.RecordId}</td>`;
          html += `<td style="padding: 8px 12px; text-align: left; border-bottom: 1px solid #dddddd; font-size: 10.25px; color: #333333;">${event.Title}</td>`;
          html += `<td style="padding: 8px 12px; text-align: left; border-bottom: 1px solid #dddddd; font-size: 10.25px; color: #333333;">${event.BarDescription}</td>`;
          html += `<td style="padding: 8px 12px; text-align: left; border-bottom: 1px solid #dddddd; font-size: 10.25px; color: #333333;">${event.RecordType}</td>`;
          html += `<td style="padding: 8px 12px; text-align: left; border-bottom: 1px solid #dddddd; font-size: 10.25px; color: #333333;">${event.Roles}</td>`;
          html += `<td style="padding: 8px 12px; text-align: left; border-bottom: 1px solid #dddddd; font-size: 10.25px; color: #333333;">${
            event.StartDate ? formatDate(event.StartDate) : ""
          }</td>`; // Format date as dd/mm/yyyy
          html += `<td style="padding: 8px 12px; text-align: left; border-bottom: 1px solid #dddddd; font-size: 10.25px; color: #333333;">${
            event.EndDate ? formatDate(event.EndDate) : ""
          }</td>`; // Format date as dd/mm/yyyy
          html += `<td style="padding: 8px 12px; text-align: left; border-bottom: 1px solid #dddddd; font-size: 10.25px; color: #333333;">${event.Outcome}</td>`;
          html += `<td style="padding: 8px 12px; text-align: left; border-bottom: 1px solid #dddddd; font-size: 10.25px; color: #333333;">${event.EventStatusName}</td>`;
          break;
      }
      html += `</tr>`;
    });

    // End table and container
    html += `</tbody></table>`;
    html += `</div>`;
  });

  return html;
}

// Function to format date as dd/mm/yyyy, handling null values
function formatDate(dateString) {
  if (!dateString) return ""; // Handle null or undefined dateString

  const date = new Date(dateString);
  if (isNaN(date.getTime())) return ""; // Handle invalid date strings

  const day = date.getDate().toString().padStart(2, "0");
  const month = (date.getMonth() + 1).toString().padStart(2, "0");
  const year = date.getFullYear();
  return `${day}/${month}/${year}`;
}

// Function to create and display a popup modal
export function showToast(type, message) {
  // Create modal container
  const modalContainer = document.createElement("div");
  modalContainer.className = "modal";

  // Modal content
  const modalContent = document.createElement("div");
  modalContent.className = "modal-content";

  // Icon and styling based on type
  let iconClass, iconColor;
  if (type === "success") {
    iconClass = "fas fa-check-circle";
    iconColor = "#4CAF50"; // Green color
  } else if (type === "error") {
    iconClass = "fas fa-times-circle";
    iconColor = "#F44336"; // Red color
  }

  // Icon element
  const iconElement = document.createElement("i");
  iconElement.className = iconClass;
  iconElement.style.color = iconColor;
  iconElement.style.fontSize = "48px";
  iconElement.style.marginBottom = "20px";

  // Message element
  const messageElement = document.createElement("p");
  messageElement.textContent = message;
  messageElement.style.fontSize = "18px";
  messageElement.style.marginBottom = "20px";

  // Append elements
  modalContent.appendChild(iconElement);
  modalContent.appendChild(messageElement);
  modalContainer.appendChild(modalContent);

  // Append modal to body
  document.body.appendChild(modalContainer);

  // Show modal
  modalContainer.style.display = "flex";
  modalContainer.style.alignItems = "center";
  modalContainer.style.justifyContent = "center";
  modalContainer.style.position = "fixed";
  modalContainer.style.left = "0";
  modalContainer.style.top = "0";
  modalContainer.style.width = "100%";
  modalContainer.style.height = "100%";
  modalContainer.style.backgroundColor = "rgba(0, 0, 0, 0.3)";
  modalContainer.style.zIndex = "1000";
  modalContainer.style.overflow = "auto";

  modalContent.style.backgroundColor = "#fefefe";
  modalContent.style.padding = "20px";
  modalContent.style.borderRadius = "8px";
  modalContent.style.boxShadow = "0 4px 8px rgba(0, 0, 0, 0.2)";
  modalContent.style.textAlign = "center";
  modalContent.style.maxWidth = "400px"; // Adjust width as needed

  messageElement.style.fontSize = "18px";
  messageElement.style.marginBottom = "20px";

  iconElement.style.fontSize = "48px";
  iconElement.style.marginBottom = "20px";

  // Close modal after 3 seconds (3000 milliseconds)
  setTimeout(function () {
    modalContainer.style.opacity = "0";
    modalContainer.style.transition = "opacity 0.5s ease";
    setTimeout(function () {
      document.body.removeChild(modalContainer);
    }, 500); // Remove modal from DOM after transition
  }, 3000); // Adjust time as needed
}

const excludedTypes = [
  "TAO",
  "CAO",
  "CPO",
  "ESC",
  "MOV",
  "LIFE",
  "TFR",
  "YJIN",
  "SUPP",
  "BAIL",
  "CPH",
  "TCO",
];

let meta = {
  domains: [],
  earliestStartDate: new Date(),
  latestEndDate: new Date(1900, 0, 1),
};

export function initializeEvents(events, exlusive = true) {
  let filteredEvents;

  if (exlusive) {
    filteredEvents = events.filter(
      (ev) => !excludedTypes.includes(ev.BarDescription)
    );
  } else {
    filteredEvents = events;
  }

  let initializedEvents = filteredEvents.map((event) => {
    const startDate = event.StartDate ? new Date(event.StartDate) : new Date();
    const endDate =
      !event.EndDate || event.EndDate === "9999-12-31T00:00:00.000Z"
        ? new Date()
        : new Date(event.EndDate);
    const renderEndDate =
      endDate - startDate < 604800000 // Set minimum render date to a week so bars are clickable
        ? new Date(
            new Date(startDate).setDate(new Date(startDate).getDate() + 7)
          )
        : endDate;
    const { barColor, barBorderColor, barLabelColor } = getMappings(
      event.RecordType,
      event.Domain,
      event.BarDescription
    );
    !meta.domains.includes(event.Domain)
      ? meta.domains.push(event.Domain)
      : null;
    if (startDate < meta.earliestStartDate) {
      meta.earliestStartDate = startDate;
    }
    if (endDate > meta.latestEndDate) {
      meta.latestEndDate = endDate;
    }
    let ChildEvents = event.ChildEvents;
    if (ChildEvents) {
      ChildEvents = initializeEvents(event.ChildEvents);
    }
    return {
      ...event,
      startDate,
      endDate,
      renderEndDate,
      barColor,
      barBorderColor,
      barLabelColor,
      ChildEvents,
    };
  });

  initializedEvents.sort((a, b) => {
    return (
      recordTypeOrder[a.RecordType] - recordTypeOrder[b.RecordType] ||
      a.startDate - b.startDate
    );
  });

  return { events: initializedEvents, meta };
}

const recordTypeOrder = { Case: 1, Secondary: 2, Order: 3, Alert: 4 };

const recordTypeMappings = {
  Case: {
    domain: {
      CS: {
        INT: {
          barColor: "#E2F8F4",
          barBorderColor: "#1F7A6A",
          barLabelColor: "#000000",
        },
        IAC: {
          barColor: "#99E5D8",
          barBorderColor: "#1F7A6A",
          barLabelColor: "#000000",
        },
        HRA: {
          barColor: "#99E5D8",
          barBorderColor: "#1F7A6A",
          barLabelColor: "#000000",
        },
        CAC: {
          barColor: "#5CD6C0",
          barBorderColor: "#1F7A6A",
          barLabelColor: "#000000",
        },
        SOC: {
          barColor: "#5CD6C0",
          barBorderColor: "#1F7A6A",
          barLabelColor: "#000000",
        },
        ROC: {
          barColor: "#5CD6C0",
          barBorderColor: "#1F7A6A",
          barLabelColor: "#000000",
        },
        OICAS: {
          barColor: "#2EB89F",
          barBorderColor: "#1F7A6A",
          barLabelColor: "#000000",
        },
        SCAN: {
          barColor: "#1F7A6A",
          barBorderColor: "#1F7A6A",
          barLabelColor: "#FFFFFF",
        },
      },
      YJ: {
        RJ: {
          barColor: "#A4E788",
          barBorderColor: "#418325",
          barLabelColor: "#000000",
        },
        CMG: {
          barColor: "#CDF1BC",
          barBorderColor: "#418325",
          barLabelColor: "#000000",
        },
      },
      UNIFY: {
        SNSSI: {
          barColor: "#FF949E",
          barBorderColor: "#62020C",
          barLabelColor: "#000000",
        },
      },
    },
  },
  Secondary: {
    domain: {
      CS: {
        barColor: "#FFFFFF",
        barBorderColor: "#2E7ABD",
        barLabelColor: "#000000",
      },
      YJ: {
        barColor: "#FFFFFF",
        barBorderColor: "#2E7ABD",
        barLabelColor: "#000000",
      },
    },
  },
  Order: {
    domain: {
      CS: {
        barColor: "#FFF8C7",
        barBorderColor: "#B89F00",
        barLabelColor: "#000000",
      },
      YJ: {
        barColor: "#FBCCA1",
        barBorderColor: "#582203",
        barLabelColor: "#000000",
      },
    },
  },
  Alert: {
    barColor: "#BE0316",
    barBorderColor: "#62020C",
    barLabelColor: "#FFFFFF",
  },
};

function getMappings(recordType, domain, barDescription) {
  const record = recordTypeMappings[recordType];

  // If the recordType doesn't exist, return default colors
  if (!record) {
    return {
      barColor: "#E2F8F4",
      barBorderColor: "#1F7A6A",
      barLabelColor: "#000000",
    };
  }

  // If the recordType doesn't have a domain, return its properties directly
  if (!record.domain) {
    const {
      barColor = "#E2F8F4",
      barBorderColor = "#1F7A6A",
      barLabelColor = "#000000",
    } = record;
    return { barColor, barBorderColor, barLabelColor };
  }

  // Retrieve the domain mappings
  const domainMappings = record.domain[domain];

  // If the domain doesn't exist, return default colors
  if (!domainMappings) {
    return {
      barColor: "#E2F8F4",
      barBorderColor: "#1F7A6A",
      barLabelColor: "#000000",
    };
  }

  // If barDescription is provided, return its properties
  if (barDescription) {
    const barMappings = domainMappings[barDescription];
    if (barMappings) {
      return {
        ...barMappings,
      };
    }
  }

  // If barDescription is not provided, return the domain properties
  const {
    barColor = "#E2F8F4",
    barBorderColor = "#1F7A6A",
    barLabelColor = "#000000",
  } = domainMappings;
  return {
    barColor,
    barBorderColor,
    barLabelColor,
  };
}

export function delay(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}
