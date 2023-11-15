Create Table dbo.stg_carer(
               id UNIQUEIDENTIFIER primary key
				,carername varchar(3400)
	 			,RelationshiptoSubjectChild varchar(700)
				,hs_carerentitytype varchar(400)
				,hs_type varchar(400)
				,hs_carerentitystatus varchar(400)
				,carerentity_serviceoutletname varchar(640)
                )