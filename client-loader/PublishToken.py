import tokenpublisherconfig

def writeTokenToFile(newToken):
    print('test')
    fileName = tokenpublisherconfig.PROPERTIES['DEV_WIN']['FILE_PATH']
    toFileName = tokenpublisherconfig.PROPERTIES['DEV_WIN']['TO_FILE_PATH']
    with open(fileName, 'r') as file:
        data = file.read()
        startString = '/*TS*/';
        endString = '/*TE*/';
        startIndex = data.index(startString)
        endIndex = data.index(endString)
        tokenInFile = ''
        for idx in range(startIndex + len(startString) , endIndex):
            tokenInFile = tokenInFile + data[idx]

        data = data.replace(tokenInFile,'\"'+newToken+'\"')
    with open(toFileName,'w') as file:
        file.write(data)
    print('text replaced')
