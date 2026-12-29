param(
    [string]$ResultFile = "",
    [string]$StatusFile = "",
    [switch]$Elevate,
    [switch]$DryRun
)

$ErrorActionPreference = "Stop"

function Write-Utf8Json {
    param(
        [string]$FilePath,
        [hashtable]$Data
    )
    if ([string]::IsNullOrWhiteSpace($FilePath)) {
        return
    }
    $parent = Split-Path -Path $FilePath -Parent
    if (-not [string]::IsNullOrWhiteSpace($parent) -and -not (Test-Path -LiteralPath $parent)) {
        New-Item -ItemType Directory -Path $parent -Force | Out-Null
    }
    $json = $Data | ConvertTo-Json -Depth 5 -Compress
    $utf8NoBom = New-Object System.Text.UTF8Encoding($false)
    [System.IO.File]::WriteAllText($FilePath, $json, $utf8NoBom)
}

function Normalize-ExclusionPath {
    param([string]$P)
    if ([string]::IsNullOrWhiteSpace($P)) {
        return ""
    }
    return $P.Trim().TrimEnd('\').ToLowerInvariant()
}

$eAcute = [char]0x00e9
$eGrave = [char]0x00e8

if ($Elevate -and -not $DryRun) {
    $identity = [Security.Principal.WindowsIdentity]::GetCurrent()
    $principal = New-Object Security.Principal.WindowsPrincipal($identity)
    $isAdmin = $principal.IsInRole([Security.Principal.WindowsBuiltInRole]::Administrator)

    if (-not $isAdmin) {
        $argList = @(
            '-NoProfile',
            '-ExecutionPolicy', 'Bypass',
            '-WindowStyle', 'Hidden',
            '-File', "`"$PSCommandPath`""
        )
        if (-not [string]::IsNullOrWhiteSpace($ResultFile)) {
            $argList += @('-ResultFile', "`"$ResultFile`"")
        }
        if (-not [string]::IsNullOrWhiteSpace($StatusFile)) {
            $argList += @('-StatusFile', "`"$StatusFile`"")
        }

        $psExe = Join-Path $env:SystemRoot "System32\WindowsPowerShell\v1.0\powershell.exe"
        try {
            $proc = Start-Process -FilePath $psExe -ArgumentList $argList -Verb RunAs -Wait -PassThru -WindowStyle Hidden
            exit $proc.ExitCode
        } catch {
            $ex = $_.Exception
            $isCancelled = $false
            if ($ex -is [System.ComponentModel.Win32Exception] -and $ex.NativeErrorCode -eq 1223) {
                $isCancelled = $true
            } elseif ($ex.InnerException -is [System.ComponentModel.Win32Exception] -and $ex.InnerException.NativeErrorCode -eq 1223) {
                $isCancelled = $true
            }
            if ($isCancelled) {
                Write-Utf8Json -FilePath $ResultFile -Data @{
                    ok        = $false
                    cancelled = $true
                    error     = "Autorisation administrateur annul${eAcute}e."
                    updatedAt = [DateTime]::UtcNow.ToString("o")
                }
                exit 1223
            }
            Write-Utf8Json -FilePath $ResultFile -Data @{
                ok        = $false
                cancelled = $false
                error     = $ex.Message
                updatedAt = [DateTime]::UtcNow.ToString("o")
            }
            exit 1
        }
    }
}

$targets = New-Object System.Collections.Generic.List[string]
$seen = @{}

function Add-TargetPath {
    param([string]$Candidate)
    $norm = Normalize-ExclusionPath $Candidate
    if (-not [string]::IsNullOrWhiteSpace($norm) -and -not $seen.ContainsKey($norm)) {
        $seen[$norm] = $true
        $targets.Add($Candidate) | Out-Null
    }
}

try {
    $drives = [System.IO.DriveInfo]::GetDrives() | Where-Object { $_.DriveType -eq 'Fixed' -and $_.IsReady }
    foreach ($drive in $drives) {
        $root = $drive.RootDirectory.FullName
        if (-not $root.EndsWith('\')) {
            $root = "$root\"
        }
        Add-TargetPath "${root}sroff-crack-game"
        $pluralPath = "${root}sroff-crack-games"
        if (Test-Path -LiteralPath $pluralPath) {
            Add-TargetPath $pluralPath
        }
    }
} catch {}

if ($targets.Count -eq 0) {
    Add-TargetPath "C:\sroff-crack-game"
}

$updatedAt = [DateTime]::UtcNow.ToString("o")

if ($DryRun) {
    $dryResult = @{
        ok        = $true
        dryRun    = $true
        paths     = @($targets)
        updatedAt = $updatedAt
    }
    Write-Utf8Json -FilePath $ResultFile -Data $dryResult
    exit 0
}

$result = @{
    ok        = $false
    paths     = @($targets)
    added     = @()
    errors    = @()
    verified  = $false
    updatedAt = $updatedAt
}

if (-not (Get-Command Add-MpPreference -ErrorAction SilentlyContinue)) {
    $msg = "Windows Defender (Add-MpPreference) est introuvable sur ce syst${eGrave}me."
    $result.errors = @($msg)
    $result.error = $msg
    Write-Utf8Json -FilePath $ResultFile -Data $result
    exit 1
}

$addedList = New-Object System.Collections.Generic.List[string]
$errorList = New-Object System.Collections.Generic.List[string]

foreach ($p in $targets) {
    try {
        Add-MpPreference -ExclusionPath $p -ErrorAction Stop
        $addedList.Add($p) | Out-Null
    } catch {
        $errorList.Add("${p}: $($_.Exception.Message)") | Out-Null
    }
}

$result.added = @($addedList)
$result.errors = @($errorList)

try {
    $currentExclusions = @((Get-MpPreference -ErrorAction Stop).ExclusionPath | ForEach-Object { Normalize-ExclusionPath $_ })
    $allPresent = $true
    foreach ($p in $targets) {
        if (-not ($currentExclusions -contains (Normalize-ExclusionPath $p))) {
            $allPresent = $false
            break
        }
    }
    $result.verified = $allPresent
} catch {
    $result.verified = $false
}

$result.ok = (($addedList.Count -gt 0 -and $errorList.Count -eq 0) -or $result.verified)
if (-not $result.ok -and $errorList.Count -gt 0) {
    $result.error = $errorList[0]
}

Write-Utf8Json -FilePath $ResultFile -Data $result
if ($result.ok) {
    Write-Utf8Json -FilePath $StatusFile -Data $result
    exit 0
}
exit 1
