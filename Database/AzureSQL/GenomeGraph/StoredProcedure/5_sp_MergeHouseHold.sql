CREATE OR ALTER Procedure dbo.sp_MergeHouseHold
AS
BEGIN

	SET NOCOUNT ON;

	Merge dbo.HouseHold as Tgt
	USING ( Select id
					,personid
					,PersonName
					,PersonType
					,[Address]
			From dbo.stg_householdchildyoungpersoninformation) as Src
    ON (tgt.Id = src.ID)
	WHEN MATCHED THEN
		Update SET tgt.personid = src.personid

		,tgt.PersonName = Src.PersonName
		,tgt.PersonType = Src.PersonType
		,tgt.[Address] = Src.[Address]
	WHEN NOT MATCHED BY TARGET THEN
	 INSERT ( id
			  ,personid
			  ,PersonName
			  ,PersonType
			  ,[Address])
	Values( src.id
			,src.personid
			,src.PersonName
			,src.PersonType
			,src.[Address])
	WHEN NOT MATCHED BY SOURCE THEN
	 DELETE;
END;