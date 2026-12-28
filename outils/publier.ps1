# Publie le jeu et toute sa documentation sur https://github.com/julienverstraet/ma-ferme (GitHub Pages).
# Les sauvegardes et les fichiers de travail restent sur le PC (voir .gitignore). Usage, depuis le dossier Farm :
#   powershell -ExecutionPolicy Bypass -File outils\publier.ps1 "Ce qui change"
param([string]$Message = 'Nouvelle version du jeu')
$ErrorActionPreference = 'Stop'
$jeu = Split-Path $PSScriptRoot -Parent
$copie = Join-Path $env:TEMP 'ma-ferme-publication'
$depot = 'https://github.com/julienverstraet/ma-ferme.git'
function Verifier($quoi) { if ($LASTEXITCODE -ne 0) { throw "$quoi : échec (code $LASTEXITCODE)" } }

if (Test-Path (Join-Path $copie '.git')) { git -C $copie pull --ff-only; if ($LASTEXITCODE -ne 0) { Write-Host 'Dépôt encore vide, on continue.' } }
else { git clone $depot $copie; Verifier 'Copie du dépôt' }

git -C $copie config core.autocrlf false
git -C $copie rev-parse --verify -q HEAD | Out-Null
if ($LASTEXITCODE -ne 0) { git -C $copie symbolic-ref HEAD refs/heads/main }      # dépôt encore vide

foreach ($d in 'css', 'images', 'js', 'polices') {
  robocopy (Join-Path $jeu $d) (Join-Path $copie $d) /MIR /XF *.jpg /NJH /NJS /NDL /NFL | Out-Null
  if ($LASTEXITCODE -ge 8) { throw "Copie de $d : échec" }
}
foreach ($d in 'docs', 'tests', 'outils') {      # ici, les .jpg servent : captures et planches
  robocopy (Join-Path $jeu $d) (Join-Path $copie $d) /MIR /XD versions __pycache__ node_modules /XF *.pyc *.tmp *.log /NJH /NJS /NDL /NFL | Out-Null
  if ($LASTEXITCODE -ge 8) { throw "Copie de $d : échec" }
}
foreach ($f in 'index.html', 'manifest.webmanifest', 'sw.js', 'fichiers.js', '.nojekyll', 'README.md', 'LICENSE', 'AGENTS.md', 'CLAUDE.md', '.gitignore') { Copy-Item (Join-Path $jeu $f) $copie -Force }

git -C $copie add -A; Verifier 'Préparation'
git -C $copie diff --cached --quiet
if ($LASTEXITCODE -eq 0) { Write-Host 'Rien de nouveau à publier.'; exit 0 }
# Le dépôt est public : l'adresse masquée de GitHub évite d'y montrer une adresse personnelle.
git -C $copie -c user.name=julienverstraet -c user.email=julienverstraet@users.noreply.github.com commit -m $Message; Verifier 'Enregistrement'
git -C $copie push -u origin HEAD; Verifier 'Envoi'
Write-Host 'Publié : https://julienverstraet.github.io/ma-ferme/'
