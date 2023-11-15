


Create or Alter View dbo.StateMetadata
as
select 

[EntityName], 
	
	[State] ,
	[IsUserLocalizedLabel] ,
	[LocalizedLabelLanguageCode],
	[LocalizedLabel]
	
From  OPENROWSET (
	BULK 'Microsoft.Athena.TrickleFeedService/*-EntityMetadata.json',
	 FORMAT = 'csv',
        FIELDTERMINATOR ='0x0b',
        FIELDQUOTE = '0x0b',
        ROWTERMINATOR = '0x0b',
	DATA_SOURCE = 'datasource_lakedatabase'
	) WITH (doc nvarchar(max)) as rows
	CROSS APPLY OPENJSON(doc,'$.StateMetadata')
 WITH (
	[EntityName] [varchar](128) '$.EntityName',
	
	[State] [bigint] '$.State',
	[IsUserLocalizedLabel] [varchar](6) '$.IsUserLocalizedLabel',
	[LocalizedLabelLanguageCode] [bigint] '$.LocalizedLabelLanguageCode',
	[LocalizedLabel] [varchar](700) '$.LocalizedLabel'
	
	


	)

