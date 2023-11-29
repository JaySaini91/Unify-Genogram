CREATE OR ALTER Procedure dbo.sp_getHierarchy (@PersonID Varchar(400))
AS
Begin
	WITH cte AS (
	SELECT 1 xlevel
			, p1.[Name] FromPerson 
			, p1.personid as FromPersonId
			,p1.CulturalStatus FromCulturalStatus
			,p1.PrimaryContactAddress FromContactAddress
			, P2.[Name] ToPerson, p2.PersonId as ToPersonID
			,p2.CulturalStatus ToCulturalStatus
			,p2.PrimaryContactAddress ToContactAddress
			,relativeOf.RelationshipType
			,relativeOf.EcoMapLevel
	FROM dbo.Person p1, dbo.Relationships relativeOf, dbo.Person p2
	WHERE MATCH ( p1-(relativeOf)->p2 )
	AND p1.Personid = Coalesce(@PersonID,'Not Available')

	UNION ALL

	SELECT c.xlevel + 1
			, p1.[Name] FromPerson 
			, p1.personid as FromPersonId
			,p1.CulturalStatus FromCulturalStatus
			,p1.PrimaryContactAddress FromContactAddress
			, P2.[Name] ToPerson, p2.PersonId as ToPersonID
			,p2.CulturalStatus ToCulturalStatus
			,p2.PrimaryContactAddress ToContactAddress
			,relativeOf.RelationshipType
			,relativeOf.EcoMapLevel
	FROM cte c, dbo.person p1, dbo.Relationships relativeOf, dbo.person p2
	WHERE c.ToPerson = p1.[Name]
	and c.xlevel < 5
	  AND MATCH ( p1-(relativeOf)->p2 )
	)
	SELECT Distinct xlevel
					, fromPerson
					,FromPersonId
					,FromCulturalStatus
					,FromContactAddress
					,ToPerson
					,ToPersonID
					,ToCulturalStatus
					ToContactAddress
					,RelationshipType
	FROM cte
	ORDER BY   xlevel ,FromPerson, ToPerson
END



              

              