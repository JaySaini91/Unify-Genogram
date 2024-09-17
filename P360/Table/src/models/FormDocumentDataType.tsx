interface FormDocumentDataType {
  key: React.Key;
  documentLink: string;
  documentName: string;
  documentId: string;
  regarding: string;
  uploadedOn: Date;
  // dcpGenerated: boolean;
  team: string;
  calculatedDocumentName: string;
  formType: string;
}

export default FormDocumentDataType;
