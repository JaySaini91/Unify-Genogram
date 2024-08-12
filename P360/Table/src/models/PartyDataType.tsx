interface PartyDataType {
    key: React.Key;
    givenName: string;
    familyName: string;
    role: string;
    status: string | null;
    startDate: Date;
    endDate: Date;
  }

  export default PartyDataType;