Create Table dbo.stg_carer(
               id UNIQUEIDENTIFIER primary key
				,carername varchar(200)
	 			,RelationshiptoSubjectChild varchar(200)
				,hs_carerentitytype varchar(200)
				,hs_type varchar(200)
				,hs_carerentitystatus varchar(200)
				,carerentity_serviceoutletname varchar(200)
                )