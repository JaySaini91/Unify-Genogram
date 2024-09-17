import { useEffect, useState } from "react";
import Table from "./Table";
import { Card, Spin } from "antd";
import DummyData from "./models/dummyRecord";

function App() {
  const [data, setData] = useState<any>([]);
  const [loading, setLoading] = useState<boolean>(true);

  function maskName(givenName: string) {
    if (givenName.length === 0) {
      return givenName;
    }

    const firstLetter = givenName[0];
    const maskedPart = "*".repeat(givenName.length - 1);

    return firstLetter + maskedPart;
  }

  function removeGUID(str: any) {
    const guidPattern =
      /[a-f0-9]{8}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{12}/i;

    return str.replace(guidPattern, "");
  }

  useEffect(() => {
    const personId = window.parent.Xrm.Page.data.entity.getId().slice(1, -1);

    function parseResponse(response: any) {
      return response.Events.map((event: any, i: number) => {
        return {
          key: `${i} ${event.Title}`,
          id: event.RecordId,
          name: event.Title,
          type: event.EventType,
          barDescription: event.BarDescription,
          startDate: event.StartDate
            ? new Date(event.StartDate)
            : event.EventStatusName == "In Progress"
            ? ""
            : event.EventStatusName == "Cancelled"
            ? event.ReferralDate
            : "",
          endDate: event.EndDate
            ? new Date(event.EndDate)
            : event.EventStatusName == "In Progress"
            ? ""
            : event.EventStatusName == "Cancelled"
            ? event.CancelledDate
            : "",
          outcome: event.Outcome,
          status: event.EventStatusName,
          team: event.Team,
          assignedTo: event.AssignedTo,
          domain: event.Domain,
          source: event.Source,
          eventId: event.EventId,
          unifyEntityName: event.UnifyEntityName,
          unifyRecordUrl: event.UnifyRecordURL,
          childEvents: event.ChildEvents
            ? event.ChildEvents.map((childEvent: any) => {
                return {
                  key: `${i} ${childEvent.Title}`,
                  formId: childEvent.FormInstanceId,
                  title: childEvent.Title,
                  type: childEvent.EventType,
                  startDate: childEvent.StartDate
                    ? new Date(childEvent.StartDate)
                    : new Date(),
                  endDate: childEvent.EndDate
                    ? new Date(childEvent.EndDate)
                    : new Date(),
                  outcome: childEvent.Outcome,
                  status: childEvent.FormStatus,
                  team: childEvent.Team,
                  assignedTo: childEvent.AssignedTo,
                  source: childEvent.Source,
                  documents: childEvent.Documents
                    ? childEvent.Documents.map((document: any, i: number) => {
                        return {
                          key: `${i} ${document.DocumentName}`,
                          documentLink: document.DocumentLink,
                          documentName: document.DocumentName,
                          calculatedDocumentName: document.CalculatedDocName,
                          // dcpGenerated:
                          //   document.DCPGenerated == true ? "Yes" : "No",
                          documentId: document.DocumentID,
                          formType: document.FormType,
                          regarding: document.Regarding,
                          team: document.Team,
                          uploadedOn: document.UploadedOn,
                        };
                      })
                    : [],
                };
              })
            : [],
          parties: event.PartyDetails
            ? event.PartyDetails.map((party: any, i: number) => {
                return {
                  key: `${i} ${event.Id}`,
                  givenName: maskName(party.GivenName),
                  familyName: maskName(party.FamilyName),
                  role: party.Role,
                  status: party.Status || "Unknown",
                  startDate: event.StartDate
                    ? new Date(event.StartDate)
                    : new Date(),
                  endDate: event.EndDate ? new Date(event.EndDate) : new Date(),
                };
              })
            : [],
          documents: event.Documents
            ? event.Documents.map((document: any, i: number) => {
                return {
                  key: `${i} ${document.DocName}`,
                  name: document.CalculatedDocName
                    ? document.CalculatedDocName
                    : removeGUID(document.DocName),
                  extension: document.Extension,
                  source: document.Source,
                  docLink: document.DocLink,
                  dcpGenerated: document.DCPGenerated == true ? "Yes" : "No",
                  formType: document.FormType,
                  documentId: document.DocumentID,
                  regarding: document.Regarding,
                  team: document.Team,
                  uploadedOn: document.UploadedOn,
                };
              })
            : [],
        };
      });
    }

    async function fetchHistory(personId: string, isDummy = false) {
      var execute_hs_getpersonactivityhistory_Request = {
        Target: `{     "isDummyRecord": ${isDummy},     "PersonId": "${personId}" }`,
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

      return window.parent.Xrm.WebApi.online
        .execute(execute_hs_getpersonactivityhistory_Request)
        .then(function success(response: {
          ok: boolean;
          json: () => Promise<any>;
        }) {
          if (response.ok) {
            return response.json();
          }
        })
        .then(function (responseBody: any) {
          const response = JSON.parse(responseBody["response"]);
          response.Events.sort(
            (a: any, b: any) =>
              new Date(a.StartDate).getTime() - new Date(b.StartDate).getTime()
          );
          setData(parseResponse(response));
          setLoading(false);
        })
        .catch(function (reason: { message: string }) {
          console.log(reason.message);
          setLoading(false);
        });
    }
    fetchHistory(personId);
    // let dummy = new DummyData();
    // setData(parseResponse(dummy.getAllData()));
    // setLoading(false);
  }, []);

  return (
    <>
      {loading ? (
        <div
          style={{
            textAlign: "center",
          }}
        >
          <Spin style={{ marginTop: "32px" }} />
        </div>
      ) : (
        <Card>
          <Table data={data} />
        </Card>
      )}
    </>
  );
}

export default App;
