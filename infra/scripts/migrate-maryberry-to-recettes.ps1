# Migre la base PostgreSQL maryberry -> recettes SANS ressaisir les données Strapi.
# Prérequis : Docker Desktop démarré (pas en pause).
#
# Usage (PowerShell) :
#   cd C:\xampp\htdocs\app\infra\scripts
#   .\migrate-maryberry-to-recettes.ps1

$ErrorActionPreference = "Stop"

function Test-DockerReady {
    $out = docker info 2>&1 | Out-String
    if ($LASTEXITCODE -ne 0) {
        if ($out -match "manually paused") {
            Write-Host ""
            Write-Host "Docker Desktop est EN PAUSE." -ForegroundColor Yellow
            Write-Host "  1. Cliquez sur l'icone baleine (barre des taches)"
            Write-Host "  2. Choisissez Resume / Reprendre (pas Quit)"
            Write-Host "  3. Attendez que Docker affiche Running"
            Write-Host "  4. Relancez : .\migrate-maryberry-to-recettes.ps1"
            Write-Host ""
            exit 1
        }
        Write-Host "Docker n'est pas disponible : $out" -ForegroundColor Red
        exit 1
    }
}

function Invoke-Psql {
    param(
        [string]$Container,
        [string]$User,
        [string]$Database,
        [string]$Sql
    )
    docker exec $Container psql -U $User -d $Database -v ON_ERROR_STOP=1 -c $Sql
}

Write-Host "=== Migration PostgreSQL : maryberry -> recettes ===" -ForegroundColor Cyan
Test-DockerReady

# 1) Trouver un conteneur Postgres du projet
$candidates = @("recettes_postgres", "maryberry_postgres")
$container = $null
foreach ($name in $candidates) {
    $id = docker ps -a --filter "name=$name" --format "{{.Names}}" 2>$null
    if ($id -eq $name) {
        $container = $name
        break
    }
}

if (-not $container) {
    Write-Host "Aucun conteneur recettes_postgres / maryberry_postgres trouvé." -ForegroundColor Red
    Write-Host "Lancez d'abord : cd ..\.. ; docker compose --env-file .env up -d"
    exit 1
}

$status = docker inspect -f "{{.State.Status}}" $container 2>$null
if ($status -ne "running") {
    Write-Host "Démarrage du conteneur $container ..."
    docker start $container | Out-Null
    Start-Sleep -Seconds 4
}

# 2) Utilisateur superuser (souvent = POSTGRES_USER du premier démarrage)
$superUser = "maryberry"
$checkMary = docker exec $container psql -U $superUser -d postgres -tAc "SELECT 1 FROM pg_database WHERE datname='maryberry'" 2>$null
if ($LASTEXITCODE -ne 0) {
    $superUser = "recettes"
    $checkMary = docker exec $container psql -U $superUser -d postgres -tAc "SELECT 1 FROM pg_database WHERE datname='maryberry'" 2>$null
}

if ($checkMary -ne "1") {
    $hasRecettes = docker exec $container psql -U $superUser -d postgres -tAc "SELECT 1 FROM pg_database WHERE datname='recettes'" 2>$null
    if ($hasRecettes -eq "1") {
        Write-Host "La base 'recettes' existe déjà. Rien à migrer (ou migration déjà faite)." -ForegroundColor Green
        exit 0
    }
    Write-Host "Base 'maryberry' introuvable dans le conteneur $container." -ForegroundColor Red
    Write-Host "Vérifiez le volume Docker ou contactez le support du dépôt."
    exit 1
}

Write-Host "Conteneur : $container | superuser : $superUser | base source : maryberry"

# 3) Couper les connexions actives sur maryberry
Write-Host "Fermeture des connexions sur maryberry ..."
Invoke-Psql -Container $container -User $superUser -Database "postgres" -Sql @"
SELECT pg_terminate_backend(pid)
FROM pg_stat_activity
WHERE datname = 'maryberry' AND pid <> pg_backend_pid();
"@ | Out-Null

# 4) Renommer la base
$recettesExists = docker exec $container psql -U $superUser -d postgres -tAc "SELECT 1 FROM pg_database WHERE datname='recettes'"
if ($recettesExists -eq "1") {
    Write-Host "La base 'recettes' existe déjà : copie maryberry -> recettes via pg_dump ..."
    docker exec $container pg_dump -U $superUser -d maryberry --no-owner --no-acl | docker exec -i $container psql -U $superUser -d recettes -v ON_ERROR_STOP=1 | Out-Null
    if ($LASTEXITCODE -ne 0) { throw "Échec pg_dump vers recettes" }
    Write-Host "Copie terminée. Vous pouvez supprimer maryberry manuellement si tout est OK dans Strapi."
} else {
    Write-Host "Renommage ALTER DATABASE maryberry -> recettes ..."
    Invoke-Psql -Container $container -User $superUser -Database "postgres" -Sql "ALTER DATABASE maryberry RENAME TO recettes;"
}

# 5) Renommer le rôle utilisateur si besoin
$roleMary = docker exec $container psql -U $superUser -d postgres -tAc "SELECT 1 FROM pg_roles WHERE rolname='maryberry'"
$roleRecettes = docker exec $container psql -U $superUser -d postgres -tAc "SELECT 1 FROM pg_roles WHERE rolname='recettes'"

if ($roleMary -eq "1" -and $roleRecettes -ne "1") {
    Write-Host "Renommage rôle maryberry -> recettes ..."
    Invoke-Psql -Container $container -User $superUser -Database "postgres" -Sql "ALTER ROLE maryberry RENAME TO recettes;"
} elseif ($roleMary -eq "1" -and $roleRecettes -eq "1") {
    Write-Host "Les rôles maryberry et recettes existent : droits sur la base recettes ..."
    Invoke-Psql -Container $container -User $superUser -Database "postgres" -Sql "GRANT ALL PRIVILEGES ON DATABASE recettes TO recettes;"
}

Write-Host ""
Write-Host "Migration terminée." -ForegroundColor Green
Write-Host "Vérifiez backend/.env : DATABASE_NAME=recettes, DATABASE_USERNAME=recettes"
Write-Host "Puis : cd backend ; npm run develop"
Write-Host "Vos recettes Strapi doivent réapparaître sans ressaisie."
