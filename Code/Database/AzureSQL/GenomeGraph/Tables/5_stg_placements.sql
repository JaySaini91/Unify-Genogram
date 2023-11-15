CREATE TABLE stg_Placements (
                                 id UNIQUEIDENTIFIER
                                ,hs_carerorcareservicename varchar(400)
                                ,hs_person UNIQUEIDENTIFIER
                                ,PersonName varchar(640)
                                ,hs_startdate DATETIME2(7)
                                ,hs_enddate datetime2(7)
                                ,hs_locationtype bigint
                                ,Eventtype varchar(700)
                                )