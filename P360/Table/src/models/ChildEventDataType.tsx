import FormDocumentDataType from "./FormDocumentDataType";

interface ChildEventDataType {
  eventId: any;
  key: React.Key;
  id: string;
  formId: string;
  title: string;
  type: string;
  code: string;
  startDate: Date;
  endDate: Date;
  outcome: string;
  status: string;
  team: string;
  assignedTo: string;
  source: string;
  documents: FormDocumentDataType[];
}

export default ChildEventDataType;
