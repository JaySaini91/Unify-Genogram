CREATE or ALTER VIEW [dbo].[vw_raw_unify_hs_carearrangementhistory_current] AS 

	 
		SELECT * FROM (
        SELECT  *
            , IsCurrent = CASE WHEN ROW_NUMBER() OVER (PARTITION BY Id ORDER BY VersionNumber DESC) = 1 THEN 1 ELSE 0 END
          FROM [dataverse_unifycommonp_unqb02a9d9c11ce4e8b9a61e896f6022].[dbo].[hs_carearrangementhistory]
		  
        ) T
WHERE IsCurrent = 1
AND COALESCE(IsDelete, 'False') = 'False'
 