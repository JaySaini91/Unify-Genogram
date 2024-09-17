import ChildEventDataType from "./ChildEventDataType";
import DocumentsDataType from "./DocumentsDataType";
import PartyDataType from "./PartyDataType";

interface EventDataType {
    key: React.Key;
    id: string;
    name: string;
    type: string;
    barDescription: string;
    startDate: Date;
    endDate: Date;
    outcome: string;
    status: string;
    team: string;
    assignedTo: string;
    domain: string;
    source: string;
    eventId: string;
    unifyEntityName: string;
    unifyRecordUrl: string;
    childEvents: ChildEventDataType[];
    parties: PartyDataType[];
    documents: DocumentsDataType[];
  }

  export default EventDataType;