# Script para build e run do Docker no Windows

Write-Host "🔨 Fazendo build da imagem Docker..." -ForegroundColor Blue
docker build -t consulta-copper .

if ($LASTEXITCODE -eq 0) {
    Write-Host "✅ Build concluído com sucesso!" -ForegroundColor Green
    
    # Para qualquer container existente
    Write-Host "🛑 Parando containers existentes..." -ForegroundColor Yellow
    docker stop consulta-copper-container 2>$null
    docker rm consulta-copper-container 2>$null
    
    Write-Host "🚀 Iniciando container com mais recursos..." -ForegroundColor Blue
    docker run -d -p 3000:3000 --name consulta-copper-container --cpus="4.0" --memory="2g" consulta-copper
    
    if ($LASTEXITCODE -eq 0) {
        Write-Host "✅ Container iniciado com sucesso!" -ForegroundColor Green
        Write-Host "� Recursos alocados: 4 CPUs, 2GB RAM" -ForegroundColor Cyan
        Write-Host "�📡 API disponível em: http://localhost:3000" -ForegroundColor Yellow
        Write-Host ""
        Write-Host "Endpoints disponíveis:" -ForegroundColor Cyan
        Write-Host "  GET  / - Informações da API"
        Write-Host "  GET  /health - Status da API"
        Write-Host "  POST /execute - Executa código Copper"
        Write-Host ""
        Write-Host "Para testar:" -ForegroundColor Cyan
        Write-Host "Invoke-RestMethod -Uri http://localhost:3000/health"
        Write-Host ""
        Write-Host "Para ver logs em tempo real:" -ForegroundColor Cyan
        Write-Host "docker logs -f consulta-copper-container"
        Write-Host ""
        Write-Host "Para parar o container:" -ForegroundColor Cyan
        Write-Host "docker stop consulta-copper-container"
        Write-Host "docker rm consulta-copper-container"
    } else {
        Write-Host "❌ Erro ao iniciar container" -ForegroundColor Red
    }
} else {
    Write-Host "❌ Erro no build da imagem" -ForegroundColor Red
}