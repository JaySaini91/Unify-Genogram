CREATE OR ALTER Procedure dbo.sp_MergePerson
AS
BEGIN

	SET NOCOUNT ON;

	Merge dbo.Person as Tgt
	USING ( Select ID
				   ,PersonID
				   ,Name
				   ,Gender
				   ,Age
				   ,CulturalStatus
				   ,PrimaryContactAddress
			From dbo.stg_person) as Src
    ON (tgt.Id = src.ID)
	WHEN MATCHED THEN
		Update SET tgt.PersonID = src.PersonID
		,tgt.Name = Src.Name
		,tgt.Age = Src.Age
		,tgt.Gender = Src.Gender
		,tgt.CulturalStatus = Src.CulturalStatus
		,tgt.PrimaryContactAddress = Src.PrimaryContactAddress
	WHEN NOT MATCHED BY TARGET THEN
	 INSERT (ID
			,PersonID
			,Name
			,Gender
			,Age
			,CulturalStatus
			,PrimaryContactAddress)
	Values(src.ID
		  ,src.PersonID
		  ,src.Name
		  ,src.Gender
		  ,src.Age
		  ,src.CulturalStatus
		  ,src.PrimaryContactAddress)
	WHEN NOT MATCHED BY SOURCE THEN
	 DELETE;
END;