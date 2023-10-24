# Installing the tools

Run `Install-Tools.ps1` from the Tools directory in a powershell window.  

This installs all the packages defined in the packages.config from nuget.

The script also downloads a copy of nuget.exe if it isn't found.  This file can stay in the Tools directory, but as it is part of the gitignore it should never be committed to the repo.

# Exporting and unpacking the solution
Run `Export-Solution.ps1` from a powershell window.  You will be prompted to enter your username and password to authenticate to the Dataverse environment.  You may also get further MFA prompts.

The unmanaged solution zip is added to the `temp` folder in the Tools directory.

When this script completes, it will have exported and unpacked the solution to the Solutions folder.  Accept what you want and discarded anything that was not part of the changes.

The script `Export-Solutions.ps1` by default will extract the main solution (Person Management), if you pass in an optional named parameter `ExportAllSolutions` you may choose to extract all listed solutions at a single go 

`Export-Solutions.ps1 -ExportAllSolutions $false`

For extracting the secondary solutions you may run the follow
- CFR Stage 2 Test Model Driven App (`Export-Solution-Cfr-Stage-2.ps1`)

# Test that your unpacked solution can be packed

Running this script is optional as your PR will determine if your changes to the solution can be packed, but running this before creating your PR will give you earlier feedback of any issues.

Once you're ready to commit your changes, you can run `Test-Pack-Solution.ps1` which will attempt to create managed and unmanaged solution zip from the unpacked files in your local repository.  This lets you verify you have not broken anything in the solution XMLs.

If successful, a managed and unmanaged solution zip file is created in the `temp` folder in Tools directory.   Logs are also output into here with results of the packing operation.

# The `temp` folder

This folder is part of the gitignore and so should never end up in the repository. 

The `temp` folder gets deleted and recreated with each run of any scripts that need to write to it.

# Problems running the scripts

If running from a work PC, you may first need to disable to internet proxy on your computer (don't worry, group policy will activate it again later). Search for Proxy Settings in windows start and go from there.

To execute the powershell scripts you may need to change the execution policy:

`PS .\> Set-ExecutionPolicy -RemoteSigned`

# Mapping XML files

The mapping XML file should not change frequently (unless a new Plugin DLL is introduced, or a new Web Resource is registered to be copied to the Solution folder) and shall not be deleted, therefore during Code Review please make note of this fact.