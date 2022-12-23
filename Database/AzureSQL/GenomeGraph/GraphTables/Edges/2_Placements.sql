CREATE TABLE Placement (
                        PlacementType varchar(200)
                        ,RelationshiptoSubjectChild varchar(700)
                         ,CONSTRAINT EC_Placements CONNECTION (Person TO ServiceOutlet, Person TO Carer) ON DELETE No Action
                        ) AS EDGE;