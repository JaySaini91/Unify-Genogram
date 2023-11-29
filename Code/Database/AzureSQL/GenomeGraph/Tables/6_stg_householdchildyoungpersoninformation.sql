CREATE TABLE stg_householdchildyoungpersoninformation
                         (
                                id UNIQUEIDENTIFIER primary key
                                ,personid UNIQUEIDENTIFIER
                                ,PersonName varchar(640)
                                ,PersonType varchar(700)
                                ,carerid UNIQUEIDENTIFIER
                                ,CarerName varchar(3400)
                                ,hs_relationshiptocarer varchar(400)
                                ,[Address] varchar(2600)
                                ,hs_carerorcareservicename varchar(400)
                                )