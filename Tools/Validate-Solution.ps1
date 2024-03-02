param(   
	# Skip the pack+unpack step and validate directly with the source files. The webresource check is likely to fail because it relies on the pack to process the mapping.xml file.
	[switch]$Fast, # Defaults to false.	
	
	# Path to the solution's settings.xml file, e.g. "settings.xml", "settings-core.xml" and "settings-cfr-stage-2.xml". If "all" then applies all settings.xml files.
	[string]$SettingsXmlFile = $null # Defaults to the settings.xml file for Person Management.
)
<#
	Examples of usage:
		 .\Validate-Solution.ps1
		 .\Validate-Solution.ps1 -fast
		 .\Validate-Solution.ps1 settings-core.xml
		 .\Validate-Solution.ps1 -fast settings-core.xml	 
#>
$ErrorActionPreference  = "Stop";

<#
	 Get the file mappings from the mapping.xml file. 
	 The mappings are returned as an order hashtable and the paths are resolved relative to the solution folder. 
#> 
function GetFileToFileMappings {
	param(	[String] $MappingXmlFile,
			[String] $SolutionFolder) 
	# Read the xml file mapping.xml file.
	Write-Host "Reading $private:MappingXmlFile"
	[xml]$private:mappingXml = Get-Content -Path "$private:MappingXmlFile"

	# Get the file mappings.
	Write-Host "Resolving file mappings relative to the solution folder $SolutionFolder"
	$private:FileMappings = [ordered]@{};
	Select-Xml -Xml $private:mappingXml -XPath "/Mapping/FileToFile" |  # Get the file mappings. The mappings are relative to the solution folder, e.g. C:\Dev\Unify_Common\Solutions\UnifyPersonManagement\
		ForEach-Object { # e.g. "<FileToFile map="Webresources\hs_/js/person/summary/contactDetails.js" to ="..\..\Code\PersonManagement\WebResources\js\person\summary\contactDetails.js" />"
			$private:FileToFileTo = $_.Node.to 
			$private:FileToFileMap = $_.Node.map

			$private:MappingSrcPath = "$SolutionFolder\$private:FileToFileTo"  # e.g. "C:\Dev\Unify_Common\Solutions\UnifyPersonManagement\WebResources\js\person\summary\contactDetails.js" 
			$private:MappingTrgPath = "$SolutionFolder\$private:FileToFileMap" # e.g. "C:\Dev\Unify_Common\Solutions\UnifyPersonManagement\Webresources\hs_/js/person/summary/contactDetails.js"

			$private:FileMappings[$private:MappingSrcPath] = $private:MappingTrgPath;
		}
	Write-Host "Found $($private:FileMappings.Keys.Count) FileToFile items in mapping.xml file"
	return $private:FileMappings
}

<#
	Build any Visual Studio project that is referenced by the mappings. This usually includes the WebResource and plugin assembly projects. 
#> 
function BuildProjects {
	param([hashtable] $FileMappings) 
	Write-Host "Looking for mapped plugin assembly dll files"

	# Build each project that has a mapped plugin assembly dll.
	$private:FileMappings.Keys | Where-Object { $_.EndsWith('.dll') } | ForEach-Object { # Find mapped files ending with ".dll", e.g. "C:\Dev\Unify_Common\Solutions\UnifyPersonManagement\..\..\Code\PersonManagement\CSYW.Unify.Common.Workflows\bin\**\CSYW.Unify.Common.Workflows.dll"
		# Find the latest dll file that matches the pattern. In a devops build pipeline there will only be one match
		# but in a developer's PC then could be both a Debug and a Release one. 
		# For example, if it finds two dll files like below,then it picks the one with latest timestamp:
		# 	C:\Dev\Unify_Common\Code\PersonManagement\CSYW.Unify.Common.Workflows\bin\Debug\CSYW.Unify.Common.Workflows.dll
		# 	C:\Dev\Unify_Common\Code\PersonManagement\CSYW.Unify.Common.Workflows\bin\Release\CSYW.Unify.Common.Workflows.dll
		$private:DllSrcFilePath = (Resolve-Path $_ | Sort-Object -Descending -Property LastWriteTime | Select-Object -First 1).Path 		

		$private:ProjectSrcFolder = (Resolve-Path "$private:DllSrcFilePath\..\..\..").Path # e.g. C:\Dev\Unify_Common\Code\PersonManagement\CSYW.Unify.Common.Plugins
		$private:ProjectSrcFolderName = (Split-Path -Path $private:ProjectSrcFolder -Leaf) # e.g. CSYW.Unify.Common.Plugins
		$private:ProjectCsProjFile = (Resolve-Path "$private:ProjectSrcFolder\$private:ProjectSrcFolderName.csproj").Path # e.g. C:\Dev\Unify_Common\Code\PersonManagement\CSYW.Unify.Common.Plugins\CSYW.Unify.Common.Plugins.csproj
		
		# Build the project.
		Write-Host "Building project $private:ProjectSrcFolderName"
		Write-Host ". `"$script:MSBuild_ExePath`" `"$private:ProjectCsProjFile`"" -ForegroundColor DarkGray
		. "$script:MSBuild_ExePath" "$private:ProjectCsProjFile" /verbosity:minimal | Out-Null # Cannot stop msbuild generating lots of logging so hiding it.
	}

	# Build the webresources project. This is required to generated js files from ts files.
	# The project's folder is derived from the first mapping with "\WebResources\" in its path. Below is an example of a mapping in the mapping.xml file:
	# 	<FileToFile map="Webresources\hs_/js/healthrecord/healthRecordForm.js" to ="..\..\Code\PersonManagement\WebResources\js\healthrecord\healthRecordForm.js" />
	$private:FileMappings.Keys | Where-Object { $_.Contains('\WebResources\') } | Select-Object -First 1 | ForEach-Object { # Get first mapped file with "\WebResources\" in its path.
		$private:WebresourseSrcFilePath = $_ # e.g. "..\..\Code\PersonManagement\WebResources\js\healthrecord\healthRecordForm.js"
		$private:WebresourseProjectSrcFolder = (Resolve-Path ($private:WebresourseSrcFilePath.Substring(0, ($private:WebresourseSrcFilePath.LastIndexOf('\WebResources\') + 13)))).Path # e.g. C:\Dev\Unify_Common\Code\PersonManagement\WebResources
		$private:WebresourseProjectSrcFolderName = (Split-Path -Path $private:WebresourseProjectSrcFolder -Leaf) # e.g. WebResources
		$private:WebresourseProjectCsProjFile = (Resolve-Path "$private:WebresourseProjectSrcFolder\$private:WebresourseProjectSrcFolderName.csproj").Path # e.g. C:\Dev\Unify_Common\Code\PersonManagement\WebResources\WebResources.csproj
		
		# Build the project.
		Write-Host "Building project $private:WebresourseProjectSrcFolderName"
		Write-Host ". `"$script:MSBuild_ExePath`" `"$private:WebresourseProjectCsProjFile`"" -ForegroundColor DarkGray
		. "$script:MSBuild_ExePath" "$private:WebresourseProjectCsProjFile" /verbosity:minimal | Out-Null # Cannot stop msbuild generating lots of logging so hiding it.
	}

	Write-Host "Finished building projects"
}

<#
	Copy the files listed in mapping.xml to the solution folder. 
	This mimics what SolutionPackager extract (aka unpack) does. 
	Typically copies webresource files like js, html & png and copies plugin assembly dll files.
#> 
function CopyMappedFiles {
	param([hashtable] $FileMappings) 
	Write-Host "Copying mapped files"
	
	$private:NumberMapped = 0
	$private:FileMappings.Keys | ForEach-Object {
		$private:MappingSrcPath = "$_"
		$private:MappingTrgPath = $private:FileMappings[$_]

		#Write-Host "copy -Force $private:MappingSrcPath $private:MappingTrgPath" -ForegroundColor DarkGray
		Copy-Item -Force "$private:MappingSrcPath" "$private:MappingTrgPath"
		$private:NumberMapped++;
	}

	Write-Host "Finished copying $private:NumberMapped files"
}

<# Packs a specific solution given it's path to locate it's given settings file. #>
function RunValidateSolution {
    param([String] $SettingsPath) # Path to the solution's setttings.xml file.
	# Using local variables in this function to avoid variables leaking to called scripts.

    $private:SettingsFile = Resolve-Path -Path "$SettingsPath"

	Write-Host "Validating solution referenced by $SettingsFile" -ForegroundColor Magenta

	Write-Host ". $CmdletsDir\TestSettingsXml.ps1 -settingsXmlFile `"$SettingsFile`"" -ForegroundColor DarkGray
	& "$CmdletsDir\TestSettingsXml.ps1" -settingsXmlFile "$SettingsFile"

	if (-not $Fast) {
		Write-Host ". $CmdletsDir\PackSolution.ps1 -settingsXmlFile `"$SettingsFile`"  -usePac -logLevel Warning" -ForegroundColor DarkGray
		& "$CmdletsDir\PackSolution.ps1" -settingsXmlFile "$SettingsFile" -usePac -logLevel Warning
		if ($LASTEXITCODE -ne 0) {
			Write-Warning "Error packing the solution. Run the following for more details:"
			Write-Warning "    .\Test-Pack-Solution.ps1 -LogLevel Verbose"
			Write-Error "Failed to pack solution"
			exit $LASTEXITCODE;
		}
	}
	
	[xml]$private:settingsXml = 	Get-Content -Path "$SettingsFile"
	#$private:slnName = 			$settingsXml.settings.solution.solutionName
	$private:solutionExtractPath = 	$settingsXml.settings.solution.solutionExtractPath # e.g. "..\Solutions\UnifyCore"
	$private:solutionSrcFolder = 	(Resolve-Path "$ToolsDir\$private:solutionExtractPath").Path
	$private:tmpRelativeFolder = 	$settingsXml.settings.solution.tempFolderForSolutionExtracts # e.g. "temp\UnifyCFR"
	$private:tempFolder = 			(Resolve-Path "$ToolsDir\$private:tmpRelativeFolder").Path
	$private:mappingXmlFolder =		(Resolve-Path "$private:solutionSrcFolder\Mapping\mapping.xml").Path

	# Get the file mappings from the mapping.xml file. The paths are resolved.
	$private:FileToFileMappings = GetFileToFileMappings $private:mappingXmlFolder $private:solutionSrcFolder

	Write-Host "Building projects" 
	BuildProjects $private:FileToFileMappings

	if (-not $Fast) {
		$private:slnZipFile = 			(Resolve-Path "$private:tempFolder\unmanaged.zip").Path
		$private:slnExtractDir = 		"$private:tempFolder\SolutionToValidate"
		
		Write-Host "$CmdletsDir\ValidateSolution.ps1 -MonoCecilDllFile $MonoCecilDllFile -SolutionExtractDir $private:slnExtractDir -SolutionZipFile $private:slnZipFile -SolutionPackagerExe $solutionPackagerExePath" -ForegroundColor DarkGray
		$ValidateSolutionStats = (& "$CmdletsDir\ValidateSolution.ps1" -MonoCecilDllFile $MonoCecilDllFile -SolutionExtractDir "$private:slnExtractDir" -SolutionZipFile "$private:slnZipFile" -SolutionPackagerExe "$solutionPackagerExePath")	
	} else { # Fast mode. The validation is pointed directly at the source files. The pack+unpack step is placed by a custom script to copy the files in the mapping.xml.  
		
		Write-Host "Copying files listed in mapping.xml to the solution folder. This is similar to what the unpack does." 
		CopyMappedFiles $private:FileToFileMappings 

		$private:slnZipFile = 			$null
		$private:slnExtractDir = 		"$private:solutionSrcFolder"
	
		Write-Host "$CmdletsDir\ValidateSolution.ps1 -MonoCecilDllFile $MonoCecilDllFile -SolutionExtractDir $private:slnExtractDir -SolutionPackagerExe $solutionPackagerExePath" -ForegroundColor DarkGray
		$ValidateSolutionStats = (& "$CmdletsDir\ValidateSolution.ps1" -MonoCecilDllFile $MonoCecilDllFile -SolutionExtractDir "$private:slnExtractDir" -SolutionPackagerExe "$solutionPackagerExePath")			
	}
}

#############################################################################################

Write-Host ". .\Install-Tools.ps1" -ForegroundColor DarkGray
. "$PSScriptRoot\Install-Tools.ps1"

$ToolsDir = Resolve-Path "$PSScriptRoot"
$CmdletsDir = Resolve-Path "$PSScriptRoot\packages\DataverseCmdlets.$($version)\tools"
$MicrosoftCrmSdkCoreToolsDir = (gci "$ToolsDir\packages\Microsoft.CrmSdk.CoreTools.*" | sort $_.FullName -Desc | select $_.FullName) # Find latest.
$solutionPackagerExePath = Resolve-Path "$MicrosoftCrmSdkCoreToolsDir\content\bin\coretools\SolutionPackager.exe";
$MonoCecilDllDir = (gci "$PSScriptRoot\packages\Mono.Cecil.*" | sort $_.FullName -Desc | select $_.FullName)  # Find latest.
$MonoCecilDllFile = Resolve-Path "$MonoCecilDllDir\lib\net40\Mono.Cecil.dll" 
$DefaultSettingsFile = Resolve-Path "$ToolsDir\settings.xml"

# Find the latest MSBuild on the PC.
$private:VsWhere_ExePath = (Resolve-Path "${Env:ProgramFiles(x86)}\Microsoft Visual Studio\Installer\vswhere.exe").Path
$script:MSBuild_ExePath = (. "$private:VsWhere_ExePath" -latest -requires Microsoft.Component.MSBuild -find MSBuild\**\Bin\MSBuild.exe) | select-object -first 1
Write-Host "Current msbuild is $script:MSBuild_ExePath"

if ([string]::IsNullOrWhiteSpace($SettingsXmlFile)) {  # Run validation for the default solution.
	RunValidateSolution $DefaultSettingsFile
}
elseif ($SettingsXmlFile.ToLower() -eq "all") {  # Run validation for all solutions.
    foreach ($_ in Get-ChildItem "$PSScriptRoot\settings*.xml") {
        RunValidateSolution $_
		Write-Host "----------------------------------------------------------------------------------"
	}
} 
else {  # Run validation for a specific solution.
	RunValidateSolution $SettingsXmlFile
}