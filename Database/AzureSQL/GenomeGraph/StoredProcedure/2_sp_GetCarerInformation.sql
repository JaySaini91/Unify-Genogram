CREATE OR ALTER Procedure dbo.sp_getCarerInformation(@PersonID Varchar(400))
AS
Begin
	 IF EXISTS ( 
			SELECT  p1.[Name] PersonName 
			, p1.personid as SubjectChildPersonId
			, P2.CarerName
			, p2.hs_carerentitytype
			,p2.hs_type
			,p2.hs_carerentitystatus
			, placedin.PlacementType
			, p3.personid householdpersonid
			,p3.personName householdpersonname
			,p3.persontype householdpersontype
			,p3.Address householdpersonaddress
		FROM dbo.Person p1, dbo.Placements placedin, dbo.carer p2, dbo.carerhouseholds, dbo.Household p3
		WHERE MATCH ( p1-(placedin)->p2-(carerhouseholds)->p3)
		And P1.Personid= @PersonID ) Then 
	BEGIN
				SELECT  p1.[Name] PersonName 
				, p1.personid as SubjectChildPersonId
				, P2.CarerName
				, p2.hs_carerentitytype
				,p2.hs_type
				,p2.hs_carerentitystatus
				, placedin.PlacementType
				, p3.personid householdpersonid
				,p3.personName householdpersonname
				,p3.persontype householdpersontype
				,p3.Address householdpersonaddress
			FROM dbo.Person p1, dbo.Placements placedin, dbo.carer p2, dbo.carerhouseholds, dbo.Household p3
			WHERE MATCH ( p1-(placedin)->p2-(carerhouseholds)->p3)
			And P1.Personid= @PersonID 
	END
	
	IF EXISTS (
		SELECT  p1.[Name] PersonName 
			, p1.personid as SubjectChildPersonId
			, P2.ServiceOutlet
			, p2.ServiceOutletAlternateName
			,p2.ServiceProvider
			,p2.ServiceoutletServiceType
			, placedin.PlacementType
			
		FROM dbo.Person p1, dbo.Placements placedin, dbo.serviceoutlet p2
		WHERE MATCH ( p1-(placedin)->p2		)
		AND p1.personid=@PersonID
		)
		BEGIN 
					SELECT  p1.[Name] PersonName 
					, p1.personid as SubjectChildPersonId
					, P2.ServiceOutlet
					, p2.ServiceOutletAlternateName
					,p2.ServiceProvider
					,p2.ServiceoutletServiceType
					, placedin.PlacementType
					
				FROM dbo.Person p1, dbo.Placements placedin, dbo.serviceoutlet p2
				WHERE MATCH ( p1-(placedin)->p2		)
				AND p1.personid=@PersonID
		END

END



              