#!/bin/bash

echo "🔨 Fazendo build da imagem Docker..."
docker build -t consulta-copper .

if [ $? -eq 0 ]; then
    echo "✅ Build concluído com sucesso!"
    
    echo "🚀 Iniciando container..."
    docker run -d -p 3000:3000 --name consulta-copper-container consulta-copper
    
    if [ $? -eq 0 ]; then
        echo "✅ Container iniciado com sucesso!"
        echo "📡 API disponível em: http://localhost:3000"
        echo ""
        echo "Endpoints disponíveis:"
        echo "  GET  / - Informações da API"
        echo "  GET  /health - Status da API"
        echo "  POST /execute - Executa código Copper"
        echo ""
        echo "Para testar:"
        echo "curl http://localhost:3000/health"
        echo ""
        echo "Para parar o container:"
        echo "docker stop consulta-copper-container"
        echo "docker rm consulta-copper-container"
    else
        echo "❌ Erro ao iniciar container"
    fi
else
    echo "❌ Erro no build da imagem"
fi