# Consulta Copper API

API para execução de código Copper Lang via Docker.

## 🚀 Como usar

### Opção 1: Script automático (Windows)
```powershell
.\run.ps1
```

### Opção 2: Script automático (Linux/macOS)
```bash
./run.sh
```

### Opção 3: Manual
```bash
# Build da imagem
docker build -t consulta-copper .

# Executar container
docker run -d -p 3000:3000 --name consulta-copper-container consulta-copper
```

## 📡 Endpoints

- `GET /` - Informações da API
- `GET /health` - Status da API  
- `POST /execute` - Executa código Copper

### Exemplo de uso:
```bash
curl -X POST http://localhost:3000/execute \
  -H "Content-Type: application/json" \
  -d '{"codigo": "println!(\"Hello World!\");"}'
```

## 🛑 Parar o container

```bash
docker stop consulta-copper-container
docker rm consulta-copper-container
```

## 📁 Estrutura

- `Dockerfile` - Configuração do container (Rust + Node.js)
- `api/` - Código da API Node.js
- `copper-lang/` - Código fonte do Copper Lang
- `run.ps1` - Script para Windows
- `run.sh` - Script para Linux/macOS