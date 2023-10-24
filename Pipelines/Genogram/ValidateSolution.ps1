param ($solutionName, $ArtifactStagingDirectory, $DefaultWorkingDirectory, $coreToolsPath, $solutionZippedFile)
# Using same parameter names as PackSolution.ps1 for consistency. The last one is particular to this script.

$ErrorActionPreference  = "Stop"
<#  Script to validate a D365 solution.
    Designed to be run from a DevOps pipeline.
#>

$private:WorkingDir = (Resolve-Path "$DefaultWorkingDirectory").Path
$private:PackagesDir = (Resolve-Path "$coreToolsPath/../../../..").Path
$private:SolutionPackagerExe = (Resolve-Path "$coreToolsPath/SolutionPackager.exe").Path
$private:SolutionZipFile =  (Resolve-Path "$solutionZippedFile").Path
$private:SolutionExtractDir = ("$WorkingDir/$solutionName" + "_validate")
$private:MonoCecilDllFile = (Get-ChildItem "$PackagesDir/Mono.Cecil.*/lib/net40/Mono.Cecil.dll" | Sort-Object FullName -Desc |  Select-Object FullName -First 1).FullName
$private:ValidateSolutionScript = (Get-ChildItem "$PackagesDir/DataverseCmdlets.*/tools/ValidateSolution.ps1" | Sort-Object FullName -Desc |  Select-Object FullName -First 1).FullName
 
# Validate the solution.
Write-Host "$ValidateSolutionScript -MonoCecilDllFile $MonoCecilDllFile -SolutionExtractDir $SolutionExtractDir -SolutionZipFile $SolutionZipFile -SolutionPackagerExe $SolutionPackagerExe -OutVariable ValidationResults"
& "$ValidateSolutionScript" -MonoCecilDllFile "$MonoCecilDllFile" -SolutionExtractDir "$SolutionExtractDir" -SolutionZipFile "$SolutionZipFile" -SolutionPackagerExe "$SolutionPackagerExe" -OutVariable ValidationResults

# Get the stats.
[int]$ValidationErrorCnt = $ValidationResults.ValidationErrorCnt
[int]$ValidationWarningCnt = $ValidationResults.ValidationWarningCnt
Write-Host "ValidateSolution script completed: errors = $ValidationErrorCnt, warnings = $ValidationWarningCnt"

# Check if the validation was successful, i.e. completed and has no validation errors. Ignore validation warnings.
if ( ($null -eq $ValidationErrorCnt) -or ($ValidationErrorCnt -ne 0) ) {
    Write-Host "ValidateSolution script failed"
    exit 9
} else {
    Write-Host "ValidateSolution script was successful"
}