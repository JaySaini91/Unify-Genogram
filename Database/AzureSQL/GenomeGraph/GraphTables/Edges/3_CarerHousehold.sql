CREATE TABLE CarerHousehold (
                        RelationshipToCarer varchar(400)
                         ,CONSTRAINT EC_CarerHouseHold CONNECTION (Carer TO household) ON DELETE No Action
                        ) AS EDGE;