import * as joint from "../../build/package/joint-plus.js";
import * as d365 from "./utils/d365.js"; // Uncomment for prod
import * as h from "./utils/helpers.js";
import CustomMultiSelect from "./components/CustomMultiSelect.js";
import DummyData from "./components/dummyRecord.js";

h.setLoading(true, "Loading");
const data = await d365.fetchPersonHistory(); // Uncomment for prod
// let dummy = new DummyData(); // Uncomment for local
// const data = dummy.getAllData(); // Uncomment for local
h.setLoading(false);

if (!data || !data.Events) {
  if (window.Xrm) {
    window.Xrm.Navigation.openErrorDialog({
      message: "Failed to load person history. Please try again.",
    }).then(
      function (success) {},
      function (error) {
        console.log(error);
      }
    );
  }
  throw new Error("Failed to load person history. Please try again.");
}

data.Events.forEach((event) => {
  let endDate = new Date(event.EndDate);
  if (endDate.getUTCFullYear() > 2100) {
    event.EndDate = "";
  }
});

const { events, meta } = h.initializeEvents(data.Events);

(async function (joint, document) {
  const zoomLevels = [20, 10, 5, 3, 0.12, 0.6];
  let zoomLevel = 10; // Initial zoom level is 10 years

  let startDate = new Date(meta.latestEndDate);
  startDate.setMonth(startDate.getMonth() + 1); // 1 month buffer
  startDate.setDate(1); // Render the timeline dates according to the first of each month

  let endDate = getCutOffDate(zoomLevel);
  endDate.setMonth(endDate.getMonth() - 1);
  endDate.setDate(1); // Render the timeline dates according to the first of each month
  let timelineDuration = startDate - endDate; // duration in milliseconds

  const timelinePadding = 12;
  const aspectRatio = 16 / 9;

  let timelineHeight = calculateTimelineHeight();
  let paperWidth = timelineHeight * aspectRatio * 2; // Adjust the multiplier if needed

  function calculateTimelineHeight() {
    const vh = Math.max(
      document.documentElement.clientHeight || 0,
      window.innerHeight || 0
    );
    const header = document.getElementById("header");
    return vh - (header ? header.offsetHeight : 0);
  }

  function calculatePosition(date) {
    const durationFromEnd = startDate - date;
    const effectiveTimelineHeight = timelineHeight - timelinePadding * 2; // place padding on top and bottom
    const scale = effectiveTimelineHeight / timelineDuration; // pixels per millisecond
    return timelinePadding + durationFromEnd * scale; // position in pixels from the start of the timeline with top padding
  }

  const BAR_WIDTH = 30;
  const barBaseGap = 96;
  const barGap = 64;

  let filter = {
    dateRange: 10, // Show last 10 years initially
    recordTypes: ["All"], // Show cases initially
    domains: ["All"], // Show all domains initially
  };

  let filteredEvents = filterEvents(events, filter);

  // Create a proxy to detect changes on the filter object
  const filterProxy = new Proxy(filter, {
    set(target, property, value) {
      target[property] = value;
      onFilterChange(target); // Run the callback when a change is detected
      return true;
    },
  });

  function onFilterChange(newFilter) {
    filter = { ...filter, ...newFilter };
    filteredEvents = filterEvents(events, filter);
    drawTimeline();
  }

  // Initialize graph and paper
  const graph = new joint.dia.Graph({}, { cellNamespace: joint.shapes });

  const paper = new joint.dia.Paper({
    model: graph,
    cellViewNamespace: joint.shapes,
    width: paperWidth,
    height: timelineHeight,
    // gridSize: 10,
    // drawGrid: true,
    defaultLink: (elementView, magnet) => {
      return new joint.shapes.standard.Link({
        attrs: { line: { stroke: "white" } },
      });
    },
    background: { color: "#FFFFFF" },
    sorting: joint.dia.Paper.sorting.APPROX,
    interactive: {
      elementMove: false,
      vertexAdd: false,
      linkAdd: false,
      cellDrag: false,
      cellDblclick: false,
      cellContextmenu: false,
      vertexMove: false,
      linkMove: false,
      cellResize: false,
      magnetAdapt: false,
    },
    defaultConnectionPoint: { name: "boundary" },
    wheelZoom: true,
  });

  const scroller = new joint.ui.PaperScroller({
    paper,
    cursor: "grab",
    padding: 0,
  });

  document.getElementById("timeline").appendChild(scroller.el);

  // End graph and paper
  function getHoverTitle(event) {
    // Extract parent PersonNameID
    const parentPersonNameID = event.PersonNameID;
    
    let roleVaue = event.PartyDetails?.find(
      (person) => person.PersonNameID === parentPersonNameID
        )?.Role || 'N/A';
    
    const titleContent = event.EventType + " - " + event.BarDescription + " - " + (roleVaue == null ? 'N/A' : roleVaue);

    return titleContent;
  }

  function createInfoPanel(event, barX, barY, barHeight) {
    //get event role
    let parentPersonNameID = event.PersonNameID;
    let roleVaue = event.PartyDetails?.find(
        (person) => person.PersonNameID === parentPersonNameID
          )?.Role || 'N/A';
    let role = event.PersonNameID;
    const html = `
    <div class="infoPanel">
      <div class="panelHeader">
        <span class="panelTitle ${
          event.UnifyRecordURL ? "panelTitleLink" : ""
        }" ${event.UnifyRecordURL ? 'style="cursor: pointer;"' : ""}>
          ${event.Title}
        </span>
        <span>
          ${event.EventType} - ${event.BarDescription} - ${roleVaue == null? 'N/A': roleVaue}
        </span>
        <span>
            ${formatDate(new Date(event.startDate))} - ${
      event.endDate ? formatDate(new Date(event.endDate)) : "ongoing"
    }
        </span>        
        <span>${event.EventStatusName}</span>
      </div>
      ${
        event.Par && event.ChildEvents.length > 0
          ? `
          <div class="panelDivider"></div>
          <div class="panelBody">
            <ul id="child-event-list" class="panelList">
              ${event.Par.map(
                (childEvent, index) => `
                <li class="panelListItem" data-index="${index}">
                  <img src="./icons/Folder.svg" alt="Folder Icon" /> ${childEvent.Title}
                </li>
              `
              ).join("")}
            </ul>
          </div>
        `
          : ""
      }                                     
    </div>
    `;
    const { width, height } = getHTMLDimensions(html);
    const xPos = event.lane < 0 ? barX + BAR_WIDTH + 90 : barX - width - 90;
    const yPos = barY + barHeight / 2 - 40;
    const infoPanel = new joint.shapes.standard.TextBlock({ z: 6 });
    infoPanel.set("class", "infoPanel");
    infoPanel.resize(width, height);
    infoPanel.position(xPos, yPos);
    infoPanel.attr({
      root: { visibility: "hidden", cursor: "default" },
      body: {
        fill: "#FFFFFF",
        stroke: "#D9D9D9",
        strokeWidth: 1,
        filter: "drop-shadow(0px 2px 6px rgba(0, 0, 0, .225))",
      },
      label: {
        style: {
          textAlign: "left",
          padding: "0",
        },
        html,
      },
    });

    graph.addCell(infoPanel);

    paper.on("cell:pointerclick", async function (cellView, evt, x, y) {
      if (cellView.model === infoPanel) {
        const clickedElement = evt.target;
        
        const listItem = clickedElement.closest("li[data-index]");
        if (listItem) {
          var elements = paper.model.getElements();
          for (var i = 0, ii = elements.length; i < ii; i++) {
            var currentElement = elements[i];
            if (currentElement.attributes.class === "docPanel") {
              currentElement.attr("root/visibility", "hidden");
            }
            var links = paper.model.getLinks();
            for (var j = 0, jj = links.length; j < jj; j++) {
              var currentLink = links[j];
              if (currentLink.attributes.class === "docLink") {
                currentLink.attr("root/visibility", "hidden");
              }
            }
          }
          const index = listItem.getAttribute("data-index");
          let childEvent = event.ChildEvents[index];
          if (childEvent.Documents) {
            createDocPanel(childEvent, event.lane, infoPanel);
          }
        } else if (
          event.UnifyRecordURL &&
          clickedElement.className === "panelTitle panelTitleLink"
        ) {
          h.setLoading(true, "Opening record");
          if (window.Xrm) {
            await window.Xrm.Navigation.navigateTo(
              {
                pageType: "entityrecord",
                entityName: event.UnifyEntityName,
                entityId: event.EventId,
              },
              { target: 2 }
            );
          }
          h.setLoading(false);
        }
      }
    });

    return infoPanel;
  }

  function createLink(lane, barX, barY, barHeight, panelX, panelY, panelWidth) {
    const sourceX = lane < 0 ? barX + BAR_WIDTH : barX;
    const sourceY = barY + barHeight / 2;
    const targetX = lane < 0 ? panelX - 4 : panelX + panelWidth + 4;
    const targetY = panelY;
    const link = new joint.shapes.standard.Link({ z: 7 });
    link.set("class", "infoLink");
    link.source({ x: sourceX, y: sourceY });
    link.target({ x: targetX, y: targetY });
    link.attr({
      root: { visibility: "hidden" },
      line: {
        stroke: "#D9D9D9",
        targetMarker: {
          type: "path",
          stroke: "none",
          fill: "#D9D9D9",
          d: "M -4 -4 A 4 4 0 1 0 -3.9999 -4 Z",
        },
      },
    });
    link.insertVertex(0, {
      x: lane < 0 ? targetX - 40 : targetX + 40,
      y: targetY,
    });
    graph.addCell(link);
    return link;
  }

  function setupEventClickHandlers(rect, infoPanel, link, event) {
    paper.on("cell:pointerclick", async function (cellView) {
      if (cellView.model === rect) {
        if (infoPanel.attr("root/visibility") === "hidden") {
          await resetAll(paper);
          infoPanel.attr("root/visibility", "visible");
          link.attr("root/visibility", "visible");
        } else {
          infoPanel.attr("root/visibility", "hidden");
          link.attr("root/visibility", "hidden");
        }
      } else if (cellView.model === infoPanel && event.UnifyRecordURL) {
      }
    });
  }

  async function createDocPanel(childEvent, lane, infoPanel) {
    window.openDocument = async function (documentName) {
      const base64String = await d365.fetchDocument(documentName);
      var mimeType = getMimeType(documentName);
      var dataUrl = "data:" + mimeType + ";base64," + base64String;
      window.open(dataUrl, "_blank");
    };

    const html = `
      <div class="docPanel">
        <div class="panelHeader">
          <span>
            Documents for
          </span>
          <span class="docTitle">
            ${childEvent.Title}
          </span>
          </div>
        <div class="panelDivider"></div>
        <div class="panelBody">
          <ul class="panelList">
            ${childEvent.Documents.map(
              (document) => `
              <li class="docListItem">
                <img src="./icons/Document.svg" alt="Document Icon" /> <a href="#" onclick="openDocument('testpdf.pdf')" class="link docLink">${document.DocName}</a>
              </li>
              `
            )}
          </ul>
        </div>
      </div>
    `;
    const { width, height } = getHTMLDimensions(html);
    const infoPanelLeft = infoPanel.getBBox().topLeft();
    const xPos =
      lane < 0
        ? infoPanelLeft.x + infoPanel.attributes.size.width + 20
        : infoPanelLeft.x - 1.05 * width;
    const yPos = infoPanelLeft.y;
    const docPanel = new joint.shapes.standard.TextBlock({ z: 5 });
    docPanel.set("class", "docPanel");
    docPanel.resize(width, height);
    docPanel.position(xPos, yPos);
    docPanel.attr({
      root: { visibility: "visible", cursor: "default" },
      body: {
        fill: "#FFFFFF",
        stroke: "#D9D9D9",
        strokeWidth: 1,
        filter: "drop-shadow(0px 2px 6px rgba(0, 0, 0, .225))",
      },
      label: {
        style: {
          textAlign: "left",
          padding: "0",
        },
        html,
      },
    });

    const docLink = createDocLink(infoPanel, lane, docPanel);

    graph.addCell(docPanel);
    graph.addCell(docLink);

    return docPanel;
  }

  function getHTMLDimensions(html) {
    // Create a temporary div element
    const tempDiv = document.createElement("div");

    // Apply styles to ensure it doesn't affect the layout and stays hidden
    tempDiv.style.position = "absolute";
    tempDiv.style.visibility = "hidden";
    tempDiv.style.width = "auto";
    tempDiv.style.maxWidth = "320px"; // Maximum width
    tempDiv.style.padding = "12px 16px";

    // Set the HTML content
    tempDiv.innerHTML = html;

    // Append the temporary div to the body
    document.body.appendChild(tempDiv);

    // Get the width and height of the temporary div
    const width = Math.min(tempDiv.offsetWidth, 320);
    const height = tempDiv.offsetHeight;

    // Remove the temporary div from the DOM
    document.body.removeChild(tempDiv);

    return { width, height };
  }

  function createDocLink(infoPanel, lane, docPanel) {
    const panelX = infoPanel.attributes.position.x;
    const panelWidth = infoPanel.attributes.size.width;
    const sourceX = lane < 0 ? panelX + panelWidth : panelX;
    const sourceY = infoPanel.attributes.position.y;
    const docRight = docPanel.getBBox().topRight();
    const docLeft = docPanel.getBBox().topLeft();
    const targetX = lane < 0 ? docLeft.x - 4 : docRight.x + 4;
    const targetY = docLeft.y;
    const link = new joint.shapes.standard.Link({ z: 5 });
    link.set("class", "docLink");
    link.source({ x: sourceX, y: sourceY });
    link.target({ x: targetX, y: targetY });
    link.attr({
      // root: { visibility: "hidden" },
      line: {
        stroke: "#D9D9D9",
        targetMarker: {
          type: "path",
          stroke: "none",
          fill: "#D9D9D9",
          d: "M -4 -4 A 4 4 0 1 0 -3.9999 -4 Z",
        },
      },
    });
    return link;
  }

  async function resetAll(paper) {
    var elements = paper.model.getElements();
    for (var i = 0, ii = elements.length; i < ii; i++) {
      var currentElement = elements[i];
      if (
        currentElement.attributes.class === "infoPanel" ||
        currentElement.attributes.class === "docPanel"
      ) {
        currentElement.attr("root/visibility", "hidden");
      }
    }

    var links = paper.model.getLinks();
    for (var j = 0, jj = links.length; j < jj; j++) {
      var currentLink = links[j];
      if (
        currentLink.attributes.class === "infoLink" ||
        currentLink.attributes.class === "docLink"
      ) {
        currentLink.attr("root/visibility", "hidden");
      }
    }
  }

  function centerX(shapeWidth) {
    return paperWidth / 2 - shapeWidth / 2;
  }

  async function saveTimeline() {
    joint.format.toPNG(paper, async function (imageData) {
      let timelineSnapshot = "<div><img src='" + imageData + "' /></div>";
      const tables = h.createTables(filteredEvents, filter);
      const htmlTables = h.createHTMLTables(tables);
      const payload = timelineSnapshot + htmlTables;
      await d365.generateDocument(payload);
    });
  }

  window.addEventListener("resize", () => {
    scroller.render().center();
  });

  paper.on("blank:pointerdown", (evt) => {
    scroller.startPanning(evt);
  });

  paper.on("cell:pointerdown", (cellView, evt) => {
    scroller.startPanning(evt);
  });

  paper.on("blank:pointerclick", async function (cellView, evt, x, y) {
    await resetAll(paper);
  });

  let isDocumentLoading = false;
  const saveButton = document.getElementById("save");

  saveButton.addEventListener("click", async () => {
    if (isDocumentLoading) return;

    const saveButton = document.getElementById("save");
    const originalContent = saveButton.innerHTML;

    isDocumentLoading = true;

    saveButton.innerHTML =
      '<img src="./icons/Spinner.svg" alt="Spinner Icon" class="spinner" />Generating PDF';
    saveButton.style.cursor = "not-allowed";

    setTimeout(() => {
      saveButton.innerHTML = originalContent;
      isDocumentLoading = false;
      saveButton.style.cursor = "pointer";
    }, 45000); // Fixed 45s timer to allow document generation based on average flow duration

    await saveTimeline();
  });

  paper.on("blank:mousewheel", (evt, ox, oy, delta) => {
    evt.preventDefault();
    shiftTimeline(delta);
  });

  paper.on("cell:mousewheel", (cellView, evt, ox, oy, delta) => {
    evt.preventDefault();
    shiftTimeline(delta);
  });

  function shiftTimeline(delta) {
    if (zoomLevel < 1) {
      shiftDates(delta, "month");
    } else {
      shiftDates(delta, "year");
    }
  }

  function shiftDates(delta, unit) {
    if (unit === "month") {
      startDate = addMonths(startDate, delta);
      endDate = addMonths(endDate, delta);
    } else if (unit === "year") {
      startDate = addYears(startDate, delta);
      endDate = addYears(endDate, delta);
    }
    drawTimeline();
  }

  function addMonths(date, months) {
    const d = new Date(date);
    d.setMonth(d.getMonth() + months);
    return d;
  }

  function addYears(date, years) {
    const d = new Date(date);
    d.setFullYear(d.getFullYear() + years);
    return d;
  }

  const updateZoomDisplay = () => {
    const zoomOption = zoomOptions.find((o) => o.value === zoomLevel);
    if (zoomOption) {
      document.getElementById("yearDisplay").textContent = zoomOption.label;
    }
  };

  const changeZoomLevel = (direction) => {
    const currentZoomIndex = zoomLevels.indexOf(zoomLevel);
    const newZoomIndex =
      direction === "in" ? currentZoomIndex + 1 : currentZoomIndex - 1;

    if (newZoomIndex >= 0 && newZoomIndex < zoomLevels.length) {
      zoomLevel = zoomLevels[newZoomIndex];
      updateTimelineDates();
      updateZoomDisplay();
      filterProxy.dateRange = zoomLevel;
    }
  };

  document
    .getElementById("zoomIn")
    .addEventListener("click", () => changeZoomLevel("in"));
  document
    .getElementById("zoomOut")
    .addEventListener("click", () => changeZoomLevel("out"));

  function updateTimelineDates() {
    endDate = getCutOffDate(zoomLevel);
    endDate.setMonth(endDate.getMonth() - 1);
    endDate.setDate(1); // Render the timeline dates according to the first of each month

    timelineDuration = startDate - endDate; // duration in milliseconds
  }

  function drawTimeline() {
    graph.clear();
    renderTimeline();
    renderEvents();
  }

  function renderTimeline() {
    const currentDate = new Date(startDate);
    const spineHeight =
      calculatePosition(endDate) - calculatePosition(currentDate);

    const spine = new joint.shapes.standard.Polyline();
    spine.resize(0.8, spineHeight);
    spine.position(centerX(1), calculatePosition(currentDate));
    spine.attr({
      body: {
        stroke: "#DDDDDD",
        cursor: "grab",
      },
    });
    graph.addCell(spine);

    while (currentDate >= endDate) {
      const positionY = calculatePosition(currentDate);
      const currentYear = currentDate.getFullYear();
      const isEven = currentYear % 2;

      const positionX = centerX(paperWidth);
      const month = currentDate.getMonth();
      const quarter = Math.floor(month / 3) + 1;

      // Conditional rendering based on zoom level
      if (zoomLevel >= 10) {
        if (month === 0) {
          // New year
          renderYear(positionX, positionY, currentYear, isEven);
        } else if (zoomLevel >= 10 && month % 3 === 0) {
          // Quarter marks
          renderQuarter(positionX, positionY, currentYear, quarter, isEven);
        }
      } else if (zoomLevel >= 3) {
        if (month === 0) {
          // New year
          renderYear(positionX, positionY, currentYear, isEven);
        } else {
          // New month
          renderMonth(positionX, positionY, currentDate, isEven);
        }
      } else if (zoomLevel < 1) {
        if (month === 0) {
          // New year
          renderYear(positionX, positionY, currentYear, isEven);
        } else {
          // New month
          renderMonth(positionX, positionY, currentDate, isEven);
        }
        // Traverse weeks
        renderWeeks(positionX, currentDate, isEven);
      }
      currentDate.setMonth(currentDate.getMonth() - 1);
    }
  }

  function renderYear(positionX, positionY, currentYear, isEven) {
    let fontSize = "16px";
    let text = currentYear.toString();
    let labelOffset = 40;
    let labelWidth = 60;
    if (zoomLevel <= 5) {
      text = "Jan " + text;
      labelOffset = 50;
      labelWidth = 77;
    }
    const fullWidthLine = new joint.shapes.standard.Polyline({ z: 1 });
    fullWidthLine.resize(paperWidth, 0);
    fullWidthLine.position(positionX, positionY);
    fullWidthLine.attr({
      body: {
        stroke: "#D9D9D9",
        cursor: "grab",
      },
    });

    const yearMark = new joint.shapes.standard.Polyline({ z: 1 });
    yearMark.resize(12, 0);
    yearMark.position(isEven ? centerX(12) + 5 : centerX(12) - 5, positionY);
    yearMark.attr({
      body: {
        stroke: "#666666",
        cursor: "grab",
      },
    });

    const yearLabel = new joint.shapes.standard.Polyline({ z: 1 });
    yearLabel.resize(labelWidth, 20);
    yearLabel.position(
      centerX(labelWidth) + (isEven ? labelOffset : -labelOffset),
      positionY - 10
    );
    yearLabel.attr({
      body: {
        fill: "#FFFFFF",
        stroke: "none",
        cursor: "grab",
      },
      label: {
        text,
        fontSize,
        fontWeight: "600",
        fill: "#666666",
        cursor: "grab",
      },
    });

    graph.addCells([fullWidthLine, yearMark, yearLabel]);
  }

  function renderQuarter(positionX, positionY, currentYear, quarter, isEven) {
    const quarterMark = new joint.shapes.standard.Polyline({ z: 1 });
    quarterMark.resize(10, 0);
    quarterMark.position(centerX(10) + (isEven ? 5 : -5), positionY);
    quarterMark.attr({
      body: {
        stroke: "#D9D9D9",
        cursor: "grab",
      },
      label: {
        text: zoomLevel === 10 ? `${currentYear} Q${quarter}` : "",
        x: positionX + (isEven ? 46 : -35),
        fontSize: "12px",
        fontWeight: "600",
        fill: "#666666",
        cursor: "grab",
      },
    });
    const quarterHint = new joint.shapes.standard.Polyline({ z: 0 });
    quarterHint.resize(paperWidth, 0);
    quarterHint.position(centerX(paperWidth), positionY);
    quarterHint.attr({
      body: {
        stroke: "#F9FAFA",
        cursor: "grab",
      },
    });
    graph.addCells([quarterMark, quarterHint]);
  }

  function renderMonth(positionX, positionY, currentDate, isEven) {
    let text = "";
    let fontSize = "12px";
    let labelOffset = isEven ? 46 : -35;
    if (zoomLevel < 1 || currentDate.getMonth() % 3 === 0) {
      text = currentDate.toLocaleString("default", {
        month: "short",
        year: "numeric",
      });
    }
    const monthMark = new joint.shapes.standard.Polyline({ z: 2 });
    monthMark.resize(10, 0);
    monthMark.position(centerX(10) + (isEven ? 5 : -4), positionY);
    monthMark.attr({
      body: {
        stroke: "#DDDDDD",
        cursor: "grab",
      },
      label: {
        text,
        x: positionX + labelOffset,
        fontSize,
        fill: "#666666",
        fontWeight: "600",
        cursor: "grab",
      },
    });
    const monthHint = new joint.shapes.standard.Polyline({ z: 1 });
    monthHint.resize(paperWidth, 0);
    monthHint.position(centerX(paperWidth), positionY);
    monthHint.attr({
      body: {
        stroke: "#F9FAFA",
        cursor: "grab",
      },
    });
    graph.addCells([monthMark, monthHint]);
  }

  function renderWeeks(positionX, currentDate, isEven) {
    let weekDate = new Date(currentDate);
    weekDate.setDate(weekDate.getDate() + 5); // Move to the next week
    if (calculatePosition(weekDate) <= calculatePosition(startDate)) {
      return;
    }
    while (
      weekDate.getMonth() === currentDate.getMonth() &&
      weekDate.getDate() !== 31
    ) {
      const weekPositionY = calculatePosition(weekDate);
      renderWeek(positionX, weekPositionY, weekDate, isEven);
      weekDate.setDate(weekDate.getDate() + 5); // Move to the next week
    }
  }

  function renderWeek(positionX, positionY, currentDate, isEven) {
    const weekMark = new joint.shapes.standard.Polyline({ z: 2 });
    weekMark.resize(10, 0);
    weekMark.position(centerX(10) + (isEven ? 5 : -4), positionY);
    weekMark.attr({
      body: {
        stroke: "#DDDDDD",
        cursor: "grab",
      },
      label: {
        text: zoomLevel === 0.6 ? currentDate.getDate() : "",
        x: positionX + (isEven ? 20 : -10),
        textAnchor: isEven ? "start" : "end",
        fill: "#666666",
        fontWeight: "600",
        fontSize: "12px",
        cursor: "grab",
      },
    });
    const weekHint = new joint.shapes.standard.Polyline({ z: 1 });
    weekHint.resize(paperWidth, 0);
    weekHint.position(centerX(paperWidth), positionY);
    weekHint.attr({
      body: {
        stroke: "#F9FAFA",
        cursor: "grab",
      },
    });
    graph.addCells([weekMark, weekHint]);
  }

  //NEW LANE CODE

  function recalculateLaneNumbers(events) {
    // Reset lane numbers for all events
    function resetLaneNumbers(events) {
        events.forEach(event => {
            event.LaneNumber = null; // Reset LaneNumber field
            if (event.ChildEvents && event.ChildEvents.length > 0) {
                event.ChildEvents.forEach(childEvent => {
                    childEvent.LaneNumber = null; // Reset child event LaneNumber as well
                });
            }
        });
    }

    // Helper function to check if two events overlap
    function isOverlapping(event1, event2) {
        return !(new Date(event1.endDate) <= new Date(event2.startDate) || new Date(event1.startDate) >= new Date(event2.endDate));
    }

    // Step 1: Assign lane numbers to parent events that have child events, and ensure parent-child relationship
    function assignParentLaneNumbers(events) {
        const assignedEvents = [];

        events.forEach(event => {
            if (event.ChildEvents && event.ChildEvents.length > 0) {
                let laneNumber = initializeLane(event);
                
                // Check for overlaps with previously assigned events
                while (assignedEvents.some(assignedEvent => isOverlapping(assignedEvent, event) && assignedEvent.LaneNumber === laneNumber)) {
                    laneNumber += (event.RecordType === 'Case' || event.RecordType === 'Secondary') ? -1 : 1;
                }

                // Assign the lane number to the parent
                event.LaneNumber = laneNumber;

                // Assign the adjacent lane number to each child event, ensuring incremented adjacent number
                assignChildLaneNumbers(event, event.LaneNumber);

                // Store assigned event for future overlap checks
                assignedEvents.push(event);
                assignedEvents.push(...event.ChildEvents); // Also store child events
            }
        });
    }

    // Step 2: Assign lane numbers to child (Secondary) events, adjacent to parent with an increment
    function assignChildLaneNumbers(parentEvent, parentLaneNumber) {
        parentEvent.ChildEvents.forEach((childEvent, index) => {
            // Assign incremented adjacent lane number for each child event
            childEvent.LaneNumber = parentLaneNumber + ((parentEvent.RecordType === 'Case') ? -1 * (index + 1) : (index + 1));
        });
    }

    // Step 3: Assign lane numbers to other events that don't have child events and make sure they don't overlap
    function assignOtherLaneNumbers(events) {
        const assignedEvents = events.filter(event => event.LaneNumber !== null); // Get events already assigned lanes (including parent-child)

        // Filter out events that already have child events (these were assigned in previous steps)
        let otherEvents = events.filter(event => !event.ChildEvents || event.ChildEvents.length === 0);

        otherEvents.forEach(event => {
            let laneNumber = initializeLane(event);

            // Check for overlap with already assigned events
            while (assignedEvents.some(assignedEvent => isOverlapping(assignedEvent, event) && assignedEvent.LaneNumber === laneNumber)) {
                laneNumber += (event.RecordType === 'Case') ? -1 : 1;
            }

            // Assign the lane number to this event
            event.LaneNumber = laneNumber;

            // Store the event in assignedEvents to avoid future overlaps
            assignedEvents.push(event);
        });
    }

    // Initialize lane numbers based on RecordType
    function initializeLane(event) {
        if (event.RecordType === 'Case') {
            return -1;
        } else if (event.RecordType === 'Order' || event.RecordType === 'Alert') {
            return 1;
        } else if (event.RecordType === 'Secondary') {
            return null; // For secondary, we'll assign based on the parent
        }
    }

    // Sort events by start date
    events.sort((a, b) => new Date(a.startDate) - new Date(b.startDate));

    // Step 1: Reset all LaneNumber fields
    resetLaneNumbers(events);

    // Step 2: Assign LaneNumbers to parent events with child events
    assignParentLaneNumbers(events);

    // Step 3: Assign LaneNumbers to other events
    assignOtherLaneNumbers(events);

    return events;
  }
  //NEW LANE CODE ENDS

  function renderEvents() {
    let LHS = []; // LHS of timeline, Cases and Secondary records
    let RHS = []; // RHS of timeline, Orders and Alerts
    let alertStartLane = 1; // The lane in which alert events should start, 1 more than last order
    let secondaryStartLane = -1; // The lane in which secondary events should start, 1 less than last case
    
    //assignLaneNumbers(filteredEvents);
    //filteredEvents = events;
    // Insert secondary events after parent cases
    let newFilteredEvents = [];
    for (let i = events.length - 1; i >= 0; i--) {
      const currentEvent = events[i];
      if (currentEvent.RecordType === "Secondary") {
        const parentIdx = events.findIndex(
          (e) => e.EventId === currentEvent.ParentEventId
        );

        if (parentIdx !== -1) {
          const [secondaryEvent] = events.splice(i, 1);
          events.splice(parentIdx + 1, 0, secondaryEvent);
        }
      }
    }

    events.forEach((event) => {
      if (event.RecordType === "Case") {
        let placed = false;

        // Iterate through existing lanes to find a suitable lane
        for (let i = 0; i < LHS.length; i++) {
          const lane = LHS[i];
          
          if (lane.every((ev) => !isOverlap(event, ev))) {
            event.lane = -(i + 1); // Lanes are 1-indexed

            lane.push(event);
            placed = true;
            break;
          }
        }

        if (!placed) {
          event.lane = -1 * (LHS.length + 1); // New lane number
          LHS.push([event]);
          secondaryStartLane--;
        }
      } else if (event.RecordType === "Secondary") {
        let placed = false;
        if (event.RecordType === "Secondary" && event.ParentEventId) {
          // Place secondary event in a new lane near its parent case
          for (let i = 0; i < LHS.length; i++) {
            const lane = LHS[i];
            const parentIndex = lane.findIndex(
              (e) => e.EventId === event.ParentEventId
            );

            if (parentIndex !== -1) {
              // Create a new lane for the secondary event right after the parent case's lane
              const newLaneIndex = i + 1;
              event.lane = -1 * (newLaneIndex + 1); // Assign a new lane number, negative to signify LHS

              // Insert the new lane at the calculated position
              LHS.splice(newLaneIndex, 0, [event]);

              // Update lane numbers for all subsequent lanes
              for (let j = newLaneIndex + 1; j < LHS.length; j++) {
                LHS[j].forEach((e) => (e.lane = -1 * (j - 1)));
              }
              secondaryStartLane--;
              placed = true;
              break;
            }
          }
        }

        if (!placed) {
          // Find a suitable lane for standalone secondary events
          for (let i = LHS.length - 1; i >= Math.abs(secondaryStartLane); i--) {
            if (LHS[i].every((e) => !isOverlap(event, e))) {
              event.lane = -1 * (i + 1);
              LHS[i].push(event);
              placed = true;
              break;
            }
          }
          if (!placed) {
            // No non-overlapping lane found, start a new lane at the end
            event.lane = secondaryStartLane;
            LHS.push([event]);
            secondaryStartLane--;
          }
        }
      } else if (event.RecordType === "Order") {
        let placed = false;

        // Iterate through existing lanes to find a suitable lane
        for (let i = 0; i < RHS.length; i++) {
          const lane = RHS[i];
          const lastEventInLane = lane[lane.length - 1];

          // Check if the event can be placed in the current lane without overlap
          if (!isOverlap(event, lastEventInLane)) {
            event.lane = i + 1; // Lanes are 1-indexed
            lane.push(event);
            placed = true;
            break;
          }
        }

        // If no suitable lane was found, create a new lane
        if (!placed) {
          event.lane = RHS.length + 1; // New lane number
          RHS.push([event]);
          alertStartLane++;
        }
      } else if (event.RecordType === "Alert") {
        let placed = false;

        // Iterate through existing lanes to find a suitable lane
        for (let i = alertStartLane - 1; i < RHS.length; i++) {
          const lane = RHS[i];
          const lastEventInLane = lane[lane.length - 1];

          // Check if the event can be placed in the current lane without overlap
          if (!isOverlap(event, lastEventInLane)) {
            event.lane = i + 1; // Lanes are 1-indexed
            lane.push(event);
            placed = true;
            break;
          }
        }

        // If no suitable lane was found, create a new lane
        if (!placed) {
          event.lane = RHS.length + 1; // New lane number
          RHS.push([event]);
        }
      }
    });
    newFilteredEvents = filterEvents(events,filter)
    newFilteredEvents.forEach((event) => {
      renderBar(event);
    });
  }

  function pushByOverlap(placed, event) {
    if (!isOverlap(event, lastEventInLane)) {
      event.lane = i + 1; // Lanes are 1-indexed
      lane.push(event);
      placed = true;
    }
    return event;
  }

  // Function to check if two events overlap
  function isOverlap(event1, event2) {
    return !(
      new Date(event1.renderEndDate) < new Date(event2.startDate) ||
      new Date(event1.startDate) > new Date(event2.renderEndDate)
    );
  }

  function renderBar(event) {
    let barX;
    let roleValue = event.PartyDetails?.find(
      (person) => person?.PersonNameID === event.PersonNameID
        )?.Role || 'N/A';
    
    if (event.lane < 0) {
      barX = centerX(BAR_WIDTH) - barBaseGap + event.lane * barGap;
    } else {
      barX = centerX(BAR_WIDTH) + barBaseGap + event.lane * barGap;
    }
    let barY;
    if (event.renderEndDate > startDate) {
      // This event ended beyond the current cut off date so cut rendering at cut off date
      barY = calculatePosition(startDate);
    } else {
      barY = calculatePosition(event.renderEndDate);
    }
    let endY;
    if (event.startDate < endDate) {
      // This event started earlier than current cut off date so cut rendering at cut off date
      endY = calculatePosition(endDate);
    } else {
      endY = calculatePosition(event.startDate);
    }
    const barHeight = endY - barY;
    const bar = new joint.shapes.standard.Rectangle({ z: 4 });
    bar.position(barX, barY);
    bar.resize(BAR_WIDTH, barHeight);
    bar.attr({
      class: "event",
      root: {
        cursor: "pointer",
        title: `${event.BarDescription} - ${event.Domain} - ${roleValue == null ? 'N/A' : roleValue}`,
      },
      body: {
        fill: event.barColor,
        strokeWidth: 1,
        stroke: event.barBorderColor,
      },
      label: {
        text: event.BarDescription,
        fill: event.barLabelColor,
        fontWeight: "600",
        transform: `rotate(-90, ${BAR_WIDTH / 2}, ${barHeight / 2})`,
      },
    });
    if (event.Domain === "CS") {
      const radius = 5;
      const circleMark = new joint.shapes.standard.Ellipse({ z: 5 });
      circleMark.position(barX - radius, barY + barHeight / 2 - radius);
      circleMark.resize(radius * 2, radius * 2);
      circleMark.attr({
        body: {
          fill: "#FFFFFF",
          stroke: event.barBorderColor,
          strokeWidth: 1,
          cursor: "default",
        },
      });
      graph.addCell(circleMark);
    } else if (event.Domain === "YJ") {
      const width = 8;
      const diamondMark = new joint.shapes.standard.Rectangle({ z: 5 });
      diamondMark.position(barX - width / 2, barY + barHeight / 2 - width / 2);
      diamondMark.resize(width, width);
      diamondMark.attr({
        body: {
          fill: event.barBorderColor,
          stroke: event.barBorderColor,
          strokeWidth: 1,
          cursor: "default",
        },
      });
      diamondMark.rotate(45);
      graph.addCell(diamondMark);
    }
    graph.addCell(bar);
    const infoPanel = createInfoPanel(event, barX, barY, barHeight);
    const link = createLink(
      event.lane,
      barX,
      barY,
      barHeight,
      infoPanel.attributes.position.x,
      infoPanel.attributes.position.y,
      infoPanel.attributes.size.width
    );
    setupEventClickHandlers(bar, infoPanel, link, event);
  }

  function formatDate(date) {
    var day = date.getDate();
    var month = date.getMonth() + 1; // Adding 1 to convert zero-based index to human-readable format
    var year = date.getFullYear();

    // Ensure leading zeroes for day and month if needed
    if (day < 10) {
      day = "0" + day;
    }
    if (month < 10) {
      month = "0" + month;
    }

    return day + "/" + month + "/" + year;
  }

  function getLabelHeight(text) {
    // Create a cached measurement element if it doesn't exist
    if (!getLabelHeight._measurementElement) {
      var measurementElement = document.createElement("div");
      measurementElement.style.position = "fixed";
      measurementElement.style.visibility = "hidden";
      measurementElement.style.transform = "rotate(-90deg)";
      document.body.appendChild(measurementElement);
      getLabelHeight._measurementElement = measurementElement;
    }

    // Use the cached measurement element
    var measurementElement = getLabelHeight._measurementElement;
    measurementElement.textContent = text;

    // Measure the width (which is the height of the rotated text)
    var textWidth = measurementElement.offsetWidth;

    return textWidth;
  }

  const zoomOptions = [
    { value: 20, label: "20 Years" },
    { value: 10, label: "10 Years" },
    { value: 5, label: "5 Years" },
    { value: 3, label: "3 Years" },
    { value: 0.12, label: "12 Months" },
    { value: 0.6, label: "6 Months" },
  ];

  // Record Type filter
  const recordTypeOptions = [
    { value: "All", label: "All", default: true },
    { value: "Case", label: "Cases" },
    { value: "Secondary", label: "Secondary Records" },
    { value: "Order", label: "Orders" },
    { value: "Alert", label: "Person Alerts" },
  ];

  const recordTypeElement = document.getElementById("recordTypeSelect");
  //NEW CODE TEMP

  const badge = document.querySelector(".badge");
  const allCheckbox = document.getElementById("option-All");
  const checkboxes = document.querySelectorAll(
    '.custom-multiselect-dropdown input[type="checkbox"]'
  );
  const dropdown = document.querySelector(".custom-multiselect-dropdown");
  const dropdownButton = document.querySelector(".custom-multiselect-button");

  function setDefault() {
    allCheckbox.checked = true;
    checkAllCheckboxes();
  }

  function updateBadge() {
    const checkedCount = allCheckbox.checked ? 4 : filter.recordTypes.length;
    badge.textContent = checkedCount; // Update badge with the count
  }

  function checkAllCheckboxes() {
    checkboxes.forEach((checkbox) => {
      if (checkbox.value !== "All") {
        checkbox.checked = true;
        checkbox.disabled = true;
      }
      if (!filter.recordTypes.includes(checkbox.value)) {
        filter.recordTypes.push(checkbox.value);
      }
    });
    handleRecordTypeChange(filter.recordTypes);
  }

  // Function to reset checkboxes and enable them when "All" is unchecked
  function resetCheckboxes() {
    checkboxes.forEach((checkbox) => {
      if (checkbox.value !== "All") {
        checkbox.checked = false;
        checkbox.disabled = false;
      }
    });
    // Clear the filters array
    filter.recordTypes = [];
    handleRecordTypeChange(filter.recordTypes);
  }

  // Event listener for the "All" checkbox
  allCheckbox.addEventListener("change", (event) => {
    if (event.target.checked) {
      checkAllCheckboxes();
    } else {
      resetCheckboxes();
    }
    updateBadge();
  });

  // Event listeners for other checkboxes
  checkboxes.forEach((checkbox) => {
    if (checkbox.value !== "All") {
      checkbox.addEventListener("change", (event) => {
        const checkboxValue = event.target.value;

        if (event.target.checked) {
          if (!filter.recordTypes.includes(checkboxValue)) {
            filter.recordTypes.push(checkboxValue);
          }
        } else {
          filter.recordTypes = filter.recordTypes.filter(
            (item) => item !== checkboxValue
          );
          allCheckbox.checked = false;
        }
        handleRecordTypeChange(filter.recordTypes);
        updateBadge();
      });
    }
  });
  dropdownButton.addEventListener("click", () => {
    if (dropdown.style.display === "none") {
      dropdown.style.display = "block";
    } else {
      dropdown.style.display = "none";
    }
  });
  //NEW CODE TEMP ENDS
  const handleRecordTypeChange = (selectedValues) => {
    filterProxy.recordTypes = selectedValues;
  };

  // new CustomMultiSelect(
  //   recordTypeElement,
  //   recordTypeOptions,
  //   "Record Types",
  //   handleRecordTypeChange
  // );

  // Domain filter
  const domainOptions = [
    { value: "All", label: "All", default: true },
    ...meta.domains.map((domain) => {
      return { value: domain, label: domain };
    }),
  ];

  const domainElement = document.getElementById("domainSelect");

  const handleDomainChange = (selectedValues) => {
    filterProxy.domains = selectedValues;
  };

  setDefault();
  dropdown.style.display = "none";
  new CustomMultiSelect(
    domainElement,
    domainOptions,
    "Business Units",
    handleDomainChange
  );

  // Calculates cut off date based on start date and
  function getCutOffDate(zoomLevel) {
    const currentStartDate = new Date(startDate);
    const cutOffDate = new Date(currentStartDate);
    const adjustments = {
      20: { years: -20 },
      10: { years: -10 },
      5: { years: -5 },
      3: { years: -3 },
      0.12: { months: -12 },
      0.6: { months: -6 },
    };

    const adjustment = adjustments[zoomLevel];

    if (adjustment) {
      if (adjustment.years) {
        cutOffDate.setFullYear(
          currentStartDate.getFullYear() + adjustment.years
        );
      }
      if (adjustment.months) {
        cutOffDate.setMonth(currentStartDate.getMonth() + adjustment.months);
      }
    }

    return cutOffDate;
  }

  function filterEvents(events, filter) {
    const cutOffDate = getCutOffDate(filter.dateRange);

    return events.filter((event) => {
      return (
        (filter.domains.includes("All") ||
          filter.domains.includes(event.Domain)) &&
        (filter.recordTypes.includes("All") ||
          filter.recordTypes.includes(event.RecordType)) &&
        event.endDate >= cutOffDate
      );
    });
  }

  const legendPanel = document.getElementById("legendPanel");

  document.getElementById("closeLegend").addEventListener("click", (evt) => {
    evt.preventDefault();
    if (legendPanel.classList.contains("activeLegend")) {
      legendPanel.classList.remove("activeLegend");
    } else {
      legendPanel.classList.add("activeLegend");
    }
  });

  document.getElementById("legendButton").addEventListener("click", (evt) => {
    evt.preventDefault();
    legendPanel.classList.add("activeLegend");
  });

  scroller.render().center();
  drawTimeline();
})(joint, document);
