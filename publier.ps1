<#
    Toujours Belle - publier le site.

    Le site vit a deux endroits, et chacun veut un chemin de base different :
      GitHub Pages  ->  https://fddtnn.github.io/toujours-belle/   (base /toujours-belle/)
      Hostinger     ->  https://www.toujourbelle.com/              (base /)

    Une seule commande construit les deux, pour qu'aucune des deux ne soit oubliee.

        .\publier.ps1                 les deux : pousse GitHub Pages, prepare le ZIP Hostinger
        .\publier.ps1 -Pages          GitHub Pages seulement
        .\publier.ps1 -Hostinger      ZIP Hostinger seulement
        .\publier.ps1 -SansPoussee    construit tout, ne pousse rien (pour verifier avant)

    A executer depuis PowerShell, jamais depuis Git Bash : Git Bash reecrit
    l'argument --base en chemin Windows et casse le site en production.
#>

[CmdletBinding()]
param(
    [switch]$Pages,
    [switch]$Hostinger,
    [switch]$SansPoussee
)

$ErrorActionPreference = 'Stop'

$Racine   = $PSScriptRoot
$App      = Join-Path $Racine 'app'
$Pages    = $Pages.IsPresent
$Hostin   = $Hostinger.IsPresent
if (-not $Pages -and -not $Hostin) { $Pages = $true; $Hostin = $true }

$DistPages = Join-Path $App 'dist\public'
$DistHost  = Join-Path $App 'dist\hostinger'
$Worktree  = 'C:\Users\fddtn\AppData\Local\Temp\tb-pages'
$Zip       = 'C:\Users\fddtn\Documents\toujourbelle-hostinger.zip'
$Htaccess  = Join-Path $Racine 'tools\hostinger.htaccess'

function Etape($texte) { Write-Host "`n=== $texte" -ForegroundColor Cyan }
function Bien($texte)  { Write-Host "    $texte" -ForegroundColor Green }
function Mauvais($texte) { Write-Host "    $texte" -ForegroundColor Red }

# Le bundle ne doit JAMAIS contenir la cle service_role : elle contourne toute
# la securite de la base. Le depot est public, donc on verifie a chaque fois.
function Verifier-Secrets($dossier) {
    $n = (Select-String -Path (Join-Path $dossier 'assets\*.js') `
                        -Pattern 'service_role' -SimpleMatch -ErrorAction SilentlyContinue |
          Measure-Object).Count
    if ($n -gt 0) {
        Mauvais "ARRET : service_role apparait $n fois dans le bundle."
        throw 'service_role dans le bundle'
    }
    Bien 'service_role : 0'
}

function Construire($base, $sortie, $nom) {
    Etape "Construction $nom (base $base)"
    Push-Location $App
    try {
        $relatif = $sortie.Substring($App.Length).TrimStart('\')
        & npx vite build --base=$base --outDir $relatif --emptyOutDir 2>&1 |
            Select-String 'built in|error|Error' | ForEach-Object { "    $_" }
        if ($LASTEXITCODE -ne 0) { throw "la construction $nom a echoue" }
    } finally { Pop-Location }
}

# ---------------------------------------------------------------- GitHub Pages
if ($Pages) {
    Construire '/toujours-belle/' $DistPages 'GitHub Pages'

    Etape 'Correction des chemins absolus'
    & node (Join-Path $Racine 'tools\rewrite-base.cjs') $DistPages '/toujours-belle' |
        ForEach-Object { "    $_" }
    if ($LASTEXITCODE -ne 0) { throw 'des chemins /images sont restes bruts' }

    # Un vrai fichier HTML par adresse. Sans cela, un robot qui n'execute
    # pas de JavaScript - la plupart de ceux qui alimentent les reponses
    # des IA - ne recevrait qu'un <div> vide pour toute la boutique.
    Etape 'Pre-rendu des pages'
    & node (Join-Path $Racine 'tools\prerender.mjs') $DistPages '/toujours-belle/'
    if ($LASTEXITCODE -ne 0) { throw 'le pre-rendu a echoue' }

    Etape 'Controle de securite'
    Verifier-Secrets $DistPages

    if ($SansPoussee) {
        Bien "Construit dans $DistPages (non pousse)"
    } else {
        Etape 'Envoi vers la branche gh-pages'
        if (-not (Test-Path (Join-Path $Worktree '.git'))) {
            Mauvais "Copie de travail gh-pages introuvable : $Worktree"
            throw 'worktree gh-pages manquant'
        }
        robocopy $DistPages $Worktree /MIR /XF '.git' '404.html' 'WhatsApp Image*' `
                 /XD (Join-Path $Worktree '.git') /NFL /NDL /NJH /NJS | Out-Null
        if ($LASTEXITCODE -ge 8) { throw 'robocopy a echoue' }

        Push-Location $Worktree
        try {
            & git add -A
            if ((& git status --porcelain)) {
                & git commit -q -m "Publication du site - $(Get-Date -Format 'yyyy-MM-dd HH:mm')"
                Write-Host '    envoi en cours (les photos sont lourdes, patienter)...'
                & git push origin gh-pages 2>&1 | Select-Object -Last 1 | ForEach-Object { "    $_" }
                Bien "gh-pages : $(& git rev-parse --short HEAD)"
            } else { Bien 'gh-pages : rien de nouveau' }
        } finally { Pop-Location }

        Etape 'Envoi de la source vers main'
        Push-Location $Racine
        try {
            & git add -A
            if ((& git status --porcelain)) {
                & git commit -q -m "Publication du site - $(Get-Date -Format 'yyyy-MM-dd HH:mm')"
            }

            # L'envoi ne depend plus de la presence de modifications non
            # enregistrees. Enregistrer avant de publier laissait l'arbre
            # propre, l'envoi etait saute, et la ligne ci-dessous affichait
            # quand meme le HEAD local : quatre jours de travail sont restes
            # sur cette machine en paraissant publies.
            & git push origin main 2>&1 | Select-Object -Last 1 | ForEach-Object { "    $_" }

            # Et l'on ne dit plus ce que l'on croit avoir envoye : on relit
            # ce que le depot distant porte vraiment.
            & git fetch origin --quiet 2>&1 | Out-Null
            $local = & git rev-parse --short HEAD
            $distant = & git rev-parse --short origin/main
            if ($local -eq $distant) {
                Bien "main : $distant"
            } else {
                Mauvais "ATTENTION : main n'est PAS a jour. Ici $local, sur GitHub $distant."
                Mauvais "          Le site en ligne n'est pas touche, mais la source n'est pas sauvegardee."
            }
        } finally { Pop-Location }
    }
}

# ------------------------------------------------------------------ Hostinger
if ($Hostin) {
    Construire '/' $DistHost 'Hostinger'

    Etape 'Pre-rendu des pages'
    & node (Join-Path $Racine 'tools\prerender.mjs') $DistHost '/'
    if ($LASTEXITCODE -ne 0) { throw 'le pre-rendu a echoue' }

    Etape 'Controles'
    Verifier-Secrets $DistHost
    $fuite = (Select-String -Path (Join-Path $DistHost 'assets\*.js'), (Join-Path $DistHost 'index.html') `
                            -Pattern '/toujours-belle/' -SimpleMatch -ErrorAction SilentlyContinue |
              Measure-Object).Count
    if ($fuite -gt 0) { Mauvais "ARRET : $fuite chemins /toujours-belle/ dans la version racine."; throw 'mauvaise base' }
    Bien 'chemins /toujours-belle/ : 0'

    if (-not (Test-Path $Htaccess)) { throw "fichier .htaccess introuvable : $Htaccess" }
    Copy-Item $Htaccess (Join-Path $DistHost '.htaccess') -Force
    Bien '.htaccess ajoute'

    Etape 'Creation du ZIP'
    if (Test-Path $Zip) { Remove-Item $Zip -Force }
    Compress-Archive -Path (Join-Path $DistHost '*') -DestinationPath $Zip -CompressionLevel Optimal

    # Compress-Archive saute parfois les fichiers commencant par un point.
    Add-Type -AssemblyName System.IO.Compression.FileSystem
    $z = [System.IO.Compression.ZipFile]::OpenRead($Zip)
    $aHtaccess = @($z.Entries | Where-Object { $_.FullName -eq '.htaccess' }).Count
    $nbr = $z.Entries.Count
    $z.Dispose()
    if ($aHtaccess -eq 0) {
        Mauvais 'ATTENTION : .htaccess absent du ZIP, a televerser a la main.'
    } else { Bien '.htaccess present dans le ZIP' }

    Bien ("{0} fichiers, {1:N1} Mo" -f $nbr, ((Get-Item $Zip).Length / 1MB))
    Bien $Zip
    Write-Host '    A decompresser directement dans public_html (pas dans un sous-dossier).' -ForegroundColor DarkGray
}

Write-Host "`nTermine.`n" -ForegroundColor Green
