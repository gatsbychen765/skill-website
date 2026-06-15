#Requires -Version 5.1
<#
.SYNOPSIS
    Skill Hub Manager - Manage your personal skill website registry.

.DESCRIPTION
    Add, list, remove, and scan skills for the personal skill website.

.EXAMPLE
    .\scripts\skill-manager.ps1 add https://github.com/anthropics/claude-code/tree/main/skills/pptx
    .\scripts\skill-manager.ps1 add C:\path\to\my-skill -Category education
    .\scripts\skill-manager.ps1 list
    .\scripts\skill-manager.ps1 scan
    .\scripts\skill-manager.ps1 remove pptx
    .\scripts\skill-manager.ps1 build
#>

param(
    [Parameter(Position=0)]
    [ValidateSet("add", "list", "remove", "scan", "build", "help")]
    [string]$Command = "help",

    [Parameter(Position=1)]
    [string]$Source,

    [string]$Category = "development"
)

$ErrorActionPreference = "Stop"
$ScriptDir = Split-Path -Parent $MyInvocation.MyCommand.Path
$ProjectDir = Split-Path -Parent $ScriptDir
$RegistryFile = Join-Path $ProjectDir "data\skills.json"

function Write-Info($msg)  { Write-Host $msg -ForegroundColor Green }
function Write-Warn($msg)  { Write-Host "Warning: $msg" -ForegroundColor Yellow }
function Write-Err($msg)   { Write-Error $msg; exit 1 }
function Write-Header($msg) { Write-Host "`n=== $msg ===" -ForegroundColor Cyan }

function Ensure-Registry {
    if (-not (Test-Path $RegistryFile)) {
        $initial = @{
            version = 1
            lastUpdated = ""
            skills = @()
            categories = @(
                @{ id = "productivity"; name = "Productivity"; description = "Tools for enhancing productivity"; icon = "📊" }
                @{ id = "development"; name = "Development"; description = "Software development tools"; icon = "💻" }
                @{ id = "education"; name = "Education"; description = "Educational tools and resources"; icon = "📚" }
                @{ id = "design"; name = "Design"; description = "Design and creative tools"; icon = "🎨" }
                @{ id = "data"; name = "Data Processing"; description = "Data analysis and processing"; icon = "📈" }
            )
        }
        $json = $initial | ConvertTo-Json -Depth 10
        [System.IO.File]::WriteAllText($RegistryFile, $json, [System.Text.UTF8Encoding]::new($false))
    }
}

function Get-Registry {
    return (Get-Content $RegistryFile -Raw -Encoding UTF8 | ConvertFrom-Json)
}

function Save-Registry($registry) {
    $registry.lastUpdated = (Get-Date -Format "yyyy-MM-ddTHH:mm:ssZ")
    $json = $registry | ConvertTo-Json -Depth 10
    [System.IO.File]::WriteAllText($RegistryFile, $json, [System.Text.UTF8Encoding]::new($false))
}

function Parse-SkillMd($skillMdPath) {
    if (-not (Test-Path $skillMdPath)) {
        Write-Err "File not found: $skillMdPath"
    }
    $content = Get-Content $skillMdPath -Raw
    $result = @{}
    if ($content -match '(?s)^---\r?\n(.+?)\r?\n---') {
        $frontmatter = $Matches[1]
        foreach ($line in ($frontmatter -split "`n")) {
            if ($line -match '^(\w+):\s*"?([^"]*)"?$') {
                $result[$Matches[1]] = $Matches[2].Trim()
            }
        }
    }
    return $result
}

function Slugify($text) {
    return $text.ToLower() -replace '[^a-z0-9]', '-' -replace '-{2,}', '-' -replace '^-|-$', ''
}

function Add-ToRegistry($id, $name, $displayName, $description, $category, $sourceType, $repo, $path, $branch, $readmeUrl, $installCmd) {
    $registry = Get-Registry
    $existing = $registry.skills | Where-Object { $_.id -eq $id }
    if ($existing) {
        Write-Warn "Skill '$id' already exists. Updating..."
        $registry.skills = @($registry.skills | Where-Object { $_.id -ne $id })
    }

    $now = (Get-Date -Format "yyyy-MM-ddTHH:mm:ssZ")

    if ($sourceType -eq "github") {
        $source = @{ type = "github"; repo = $repo; path = $path; branch = $branch }
    } else {
        $source = @{ type = "local"; path = $path; originalPath = $path }
    }

    $skill = [ordered]@{
        id = $id
        name = $name
        displayName = $displayName
        description = $description
        category = $category
        tags = @()
        source = $source
        metadata = @{
            author = "Unknown"
            license = "Unknown"
            version = "1.0.0"
            created = $now
            updated = $now
        }
        installCommand = $installCmd
        readmeUrl = if ($readmeUrl) { $readmeUrl } else { $null }
        screenshot = $null
        featured = $false
    }

    $registry.skills = @($registry.skills) + @($skill)
    Save-Registry $registry
}

function Cmd-Add {
    param([string]$Source, [string]$Category)

    Ensure-Registry

    if ($Source -match '^https?://') {
        Cmd-AddGitHub -Url $Source -Category $Category
    } else {
        Cmd-AddLocal -Path $Source -Category $Category
    }
}

function Cmd-AddGitHub {
    param([string]$Url, [string]$Category)

    Write-Header "Adding GitHub skill"

    if ($Url -match 'github\.com/([^/]+)/([^/]+)(/tree/([^/]+)(/(.+))?)?') {
        $owner = $Matches[1]
        $repo = $Matches[2]
        $branch = if ($Matches[4]) { $Matches[4] } else { "main" }
        $path = $Matches[6]

        Write-Info "Repository: $owner/$repo"
        Write-Info "Branch: $branch"
        Write-Info "Path: $(if ($path) { $path } else { '/' })"

        $skillFile = if ($path) { "$path/SKILL.md" } else { "SKILL.md" }
        $rawUrl = "https://raw.githubusercontent.com/$owner/$repo/$branch/$skillFile"

        try {
            $skillMd = (Invoke-WebRequest -Uri $rawUrl -UseBasicParsing).Content
        } catch {
            Write-Err "Failed to fetch SKILL.md from $rawUrl"
        }

        $tmpFile = [System.IO.Path]::GetTempFileName()
        Set-Content -Path $tmpFile -Value $skillMd -Encoding UTF8

        $meta = Parse-SkillMd $tmpFile
        Remove-Item $tmpFile

        $name = if ($meta["name"]) { $meta["name"] } else { if ($path) { Split-Path $path -Leaf } else { $repo } }
        $description = if ($meta["description"]) { $meta["description"] } else { "" }
        $id = Slugify $name

        $pathSuffix = if ($path) { "/$path" } else { "" }
        $installCmd = "claude skill add $owner/$repo$pathSuffix"
        $readmeUrl = $rawUrl

        Add-ToRegistry $id $name $name $description $category "github" "$owner/$repo" $path $branch $readmeUrl $installCmd
    } else {
        Write-Err "Invalid GitHub URL: $Url"
    }
}

function Cmd-AddLocal {
    param([string]$Path, [string]$Category)

    Write-Header "Adding local skill"

    if (-not (Test-Path $Path)) {
        Write-Err "Directory not found: $Path"
    }

    $absPath = (Resolve-Path $Path).Path
    $skillMd = Join-Path $absPath "SKILL.md"

    if (-not (Test-Path $skillMd)) {
        Write-Err "SKILL.md not found in: $absPath"
    }

    $meta = Parse-SkillMd $skillMd
    $name = if ($meta["name"]) { $meta["name"] } else { Split-Path $absPath -Leaf }
    $description = if ($meta["description"]) { $meta["description"] } else { "" }
    $id = Slugify $name

    $installCmd = "claude skill add $absPath"

    Add-ToRegistry $id $name $name $description $category "local" "" $absPath "" "" $installCmd
    Write-Info "Path: $absPath"
}

function Cmd-List {
    Ensure-Registry
    Write-Header "All Skills"

    $registry = Get-Registry
    $count = $registry.skills.Count
    Write-Host "Total: $count skills`n"

    foreach ($skill in $registry.skills) {
        Write-Host "  [$($skill.id)] $($skill.displayName) ($($skill.source.type)) — $($skill.category)"
    }
}

function Cmd-Remove {
    param([string]$SkillId)
    if (-not $SkillId) { Write-Err "Usage: skill-manager.ps1 remove <skill-id>" }

    Ensure-Registry
    $registry = Get-Registry
    $registry.skills = @($registry.skills | Where-Object { $_.id -ne $SkillId })
    Save-Registry $registry
    Write-Info "Removed skill: $SkillId"
}

function Cmd-Scan {
    Ensure-Registry
    Write-Header "Scanning skill directories"

    $dirs = @(
        "$env:USERPROFILE\.codex\skills",
        "$env:USERPROFILE\.claude\skills",
        "$env:USERPROFILE\.agents\skills"
    )

    foreach ($dir in $dirs) {
        if (Test-Path $dir) {
            Write-Info "Scanning $dir..."
            Get-ChildItem -Directory $dir | ForEach-Object {
                $skillMd = Join-Path $_.FullName "SKILL.md"
                if (Test-Path $skillMd) {
                    $id = Slugify $_.Name
                    $registry = Get-Registry
                    $existing = $registry.skills | Where-Object { $_.id -eq $id }
                    if (-not $existing) {
                        Cmd-AddLocal -Path $_.FullName -Category "development"
                    } else {
                        Write-Warn "  Already in registry: $($_.Name)"
                    }
                }
            }
        }
    }
}

function Cmd-Build {
    Write-Header "Building website"
    Push-Location $ProjectDir
    npm run build
    Pop-Location
    Write-Info "Build complete! Output in out/"
}

function Show-Help {
    @"

Skill Hub Manager - Manage your personal skill website

Usage:
  .\scripts\skill-manager.ps1 <command> [options]

Commands:
  add <url|path> [-Category <cat>]    Add a skill from GitHub URL or local path
  quick <url|path>                    Quick add (auto-detect source type)
  list                                List all skills in registry
  remove <skill-id>                   Remove a skill from registry
  scan                                Scan local skill directories
  build                               Build the website
  help                                Show this help

Claude Code Integration:
  Give Claude Code this command template:
    .\scripts\skill-manager.ps1 add "<URL-or-PATH>" -Category <category>

  Or simply say:
    "帮我用 skill-manager 添加技能: <URL-or-PATH>"

Examples:
  .\scripts\skill-manager.ps1 add https://github.com/user/repo/tree/main/skills/my-skill
  .\scripts\skill-manager.ps1 add C:\path\to\my-skill -Category education
  .\scripts\skill-manager.ps1 quick https://github.com/user/repo/tree/main/skills/my-skill
  .\scripts\skill-manager.ps1 scan

Categories: productivity, development, education, design, data

"@
}

# Main
switch ($Command) {
    "add" {
        if (-not $Source) { Write-Err "Usage: skill-manager.ps1 add <github-url|local-path> [-Category <category>]" }
        Cmd-Add -Source $Source -Category $Category
    }
    "quick" {
        if (-not $Source) { Write-Err "Usage: skill-manager.ps1 quick <github-url|local-path>" }
        Cmd-Add -Source $Source -Category $Category
    }
    "list"    { Cmd-List }
    "remove"  { Cmd-Remove -SkillId $Source }
    "scan"    { Cmd-Scan }
    "build"   { Cmd-Build }
    default   { Show-Help }
}
