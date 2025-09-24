# Script para deploy com máxima performance

param(
    [int]$CPUs = 8,
    [string]$Memory = "4g"
)

Write-Host "🚀 Configurando container para alta performance..." -ForegroundColor Blue
Write-Host "💻 CPUs: $CPUs | RAM: $Memory" -ForegroundColor Cyan

# Para qualquer container existente
Write-Host "🛑 Parando containers existentes..." -ForegroundColor Yellow
docker stop consulta-copper-container 2>$null
docker rm consulta-copper-container 2>$null

Write-Host "🚀 Iniciando container com máxima performance..." -ForegroundColor Blue
docker run -d -p 3000:3000 --name consulta-copper-container `
    --cpus="$CPUs" `
    --memory="$Memory" `
    --memory-swap="$Memory" `
    --oom-kill-disable `
    --restart=unless-stopped `
    consulta-copper

if ($LASTEXITCODE -eq 0) {
    Write-Host "✅ Container de alta performance iniciado!" -ForegroundColor Green
    Write-Host "💻 Recursos alocados: $CPUs CPUs, $Memory RAM" -ForegroundColor Cyan
    Write-Host "📡 API disponível em: http://localhost:3000" -ForegroundColor Yellow
    
    # Verifica o status
    Start-Sleep -Seconds 3
    Write-Host "🔍 Verificando status..." -ForegroundColor Blue
    docker ps --filter name=consulta-copper-container --format "table {{.Names}}\t{{.Status}}\t{{.Ports}}"
    
    Write-Host ""
    Write-Host "Para monitorar performance:" -ForegroundColor Cyan
    Write-Host "docker stats consulta-copper-container"
} else {
    Write-Host "❌ Erro ao iniciar container de alta performance" -ForegroundColor Red
}