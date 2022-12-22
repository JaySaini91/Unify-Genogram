


-- walk the tree ... CEO manages everyone ...
;WITH cte AS (
SELECT 1 xlevel, p1.[Name] FromPerson, P2.[Name] ToPerson, relativeOf.RelationshipType
FROM dbo.Person p1, dbo.Relationships relativeOf, dbo.Person p2
WHERE MATCH ( p1-(relativeOf)->p2 )
AND p1.ID = 'A52A1320-C95A-ED11-9562-00224893BB79'

UNION ALL

SELECT c.xlevel + 1, p1.[Name], p2.[Name], relativeOf.RelationshipType
FROM cte c, dbo.person p1, dbo.Relationships relativeOf, dbo.person p2
WHERE c.ToPerson = p1.[Name]
and c.xlevel < 5
  AND MATCH ( p1-(relativeOf)->p2 )
)
SELECT Distinct xlevel, fromPerson,ToPerson,RelationshipType
FROM cte
ORDER BY   xlevel ,FromPerson, ToPerson

