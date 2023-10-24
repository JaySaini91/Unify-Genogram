# Packs the D365 solution. 
# TODO: Consider using PackSolution.ps1 from DataverseCmdlets instead. 

param ($solutionName, $ArtifactStagingDirectory, $DefaultWorkingDirectory, $coreToolsPath, [switch]$usePac)
$ErrorActionPreference  = "Stop";

$solutionPackagerExe = "$coreToolsPath\SolutionPackager.exe"
$folder = "$DefaultWorkingDirectory\Solutions\$solutionName"
$mapFile = "$DefaultWorkingDirectory\Solutions\$solutionName\Mapping\mapping.xml"
$zipFile = "$ArtifactStagingDirectory/$solutionName.zip"
$logDir = "$ArtifactStagingDirectory"

# Pack the solution.
if ($usePac -eq $true) # Use pac.cmd
{
	# Prerequisite: The Power Platform Tool Installer pipeline task has already run.
	$private:PacCmd = (Resolve-Path "$env:POWERPLATFORMTOOLS_PACCLIPATH/pac/tools/pac.exe").Path

	Write-Host -ForegroundColor DarkGray ". $PacCmd `
		solution pack `
		--packagetype Both `
		--folder $folder `
		--map $mapFile `
		--zipfile $zipFile `
		--log $logDir `
		--errorlevel Verbose"

	. "$PacCmd" `
		solution pack `
		--packagetype Both `
		--folder "$folder" `
		--map "$mapFile" `
		--zipfile "$zipFile" `
		--log "$logDir" `
		--errorlevel Verbose
}
else # Use SolutionPackager.exe
{ 
	Write-Host -ForegroundColor DarkGray "& $solutionPackagerExe `
		/action:Pack `
		/packagetype:Both `
		/folder: $folder `
		/map: $mapFile `
		/zipfile: $zipFile `
		/log: $logDir `
		/errorlevel:Verbose"

	& $solutionPackagerExe `
		/action:Pack `
		/packagetype:Both `
		/folder: $folder `
		/map: $mapFile `
		/zipfile: $zipFile `
		/log: $logDir `
		/errorlevel:Verbose
}