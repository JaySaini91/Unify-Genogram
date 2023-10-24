param(   
     [Parameter()] # Global named parameter for determining to pack all solutions or just the main solution (Genogram).
     [switch]$PackAllSolutions = $false,
	 
	 [Parameter()] # Off|Error|Warning|Info|Verbose. Default is Warning.
     [string]$LogLevel = "Warning" #  Default is Info for SolutionPackager.exe.
)

$ErrorActionPreference  = "Stop";
$PackSolutionScriptInvoke = ".\" + $MyInvocation.MyCommand.Name;  # e.g. ".\Test-Pack-Solution.ps1"

<# Packs a specific solution given it's path to locate it's given settings file. #>
function Pack-Solution {
    param([String] $Path) # The relative path to extract the specific solution
    $SettingsFile = Resolve-Path -Path "$Path"

	Write-Host ". $CmdletsDir\TestSettingsXml.ps1 -settingsXmlFile `"$SettingsFile`"" -ForegroundColor Magenta
	& "$CmdletsDir\TestSettingsXml.ps1" -settingsXmlFile "$SettingsFile"

	Write-Host ". $CmdletsDir\PackSolution.ps1 -settingsXmlFile $SettingsFile -usePac -logLevel $LogLevel" -ForegroundColor Magenta
	& "$CmdletsDir\PackSolution.ps1" -settingsXmlFile "$SettingsFile" -usePac -logLevel $LogLevel
}

Write-Host ". .\Install-Tools.ps1" -ForegroundColor Magenta
. "$PSScriptRoot\Install-Tools.ps1"

$CmdletsDir = Resolve-Path "packages\DataverseCmdlets.$($version)\tools"
$DefaultSettingsFile = Resolve-Path "$PSScriptRoot\settings.xml"

function InvokePackSolution {
	param ([string]$SolutionDir)
	Write-Host "Pack-Solution $SolutionDir" -ForegroundColor Magenta
	
	Pack-Solution $SolutionDir
	
	if ($LASTEXITCODE -ne 0) { throw; };
}

try {
	if ($PackAllSolutions) {
		foreach ($_ in Get-ChildItem settings*.xml) {
			InvokePackSolution $_	
			Write-Host "----------------------------------------------------------------------------------"
		}
	} else {
		InvokePackSolution $DefaultSettingsFile
	}
} catch {
	Write-Warning "Error packing the solution. Run the following for more details:"
	Write-Warning "    $PackSolutionScriptInvoke -LogLevel Verbose"
	Write-Error "$PSItem"
}