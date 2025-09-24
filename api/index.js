const fs = require('fs');
const express = require('express');
const { exec } = require('child_process');
const path = require('path');
const app = express();

// Middleware para receber JSON
app.use(express.json());

// Middleware CORS – permite requisições do seu front-end
app.use((req, res, next) => {
    res.header('Access-Control-Allow-Origin', '*');
    res.header('Access-Control-Allow-Headers', 'Content-Type');
    res.header('Access-Control-Allow-Methods', 'POST, GET, OPTIONS');
    next();
});

// Função para executar o código Copper
async function executar(code) {
    return new Promise((resolve, reject) => {
        const mainFile = path.join('/app/copper-lang', 'main.crs');

        try {
            // Faz backup do main.crs original, se existir
            let originalMainContent = null;
            if (fs.existsSync(mainFile)) {
                originalMainContent = fs.readFileSync(mainFile, 'utf8');
            }

            fs.writeFileSync(mainFile, code);

            const command = 'cforge run main.crs';
            exec(command, { 
                timeout: 120000,
                cwd: '/app/copper-lang',
                env: { 
                    ...process.env, 
                    RUST_BACKTRACE: 'full',
                    PATH: process.env.PATH + ':/usr/local/bin'
                },
                maxBuffer: 2048 * 1024
            }, (error, stdout, stderr) => {
                // Restaura main.crs original
                try {
                    if (originalMainContent !== null) {
                        fs.writeFileSync(mainFile, originalMainContent);
                    } else if (fs.existsSync(mainFile)) {
                        fs.unlinkSync(mainFile);
                    }
                } catch (cleanupError) {
                    console.warn('Erro ao restaurar main.crs:', cleanupError.message);
                }

                if (error) {
                    reject({
                        command,
                        exitCode: error.code,
                        signal: error.signal,
                        stdout: stdout || '',
                        stderr: stderr || '',
                        message: error.message
                    });
                } else {
                    resolve(stdout || 'Execução concluída');
                }
            });
        } catch (err) {
            reject({ type: 'setup_error', message: 'Erro ao preparar execução: ' + err.message });
        }
    });
}

// Rotas da API
app.get('/', (req, res) => {
    res.json({ 
        message: 'API Consulta Copper',
        endpoints: {
            'POST /execute': 'Executa código Copper',
            'GET /health': 'Verifica status da API'
        }
    });
});

app.get('/health', (req, res) => {
    res.json({ status: 'OK', timestamp: new Date().toISOString() });
});

app.post('/execute', async (req, res) => {
    const { codigo } = req.body;

    if (!codigo) {
        return res.status(400).json({ sucesso: false, erro: 'Campo codigo é obrigatório' });
    }

    try {
        const result = await executar(codigo);
        res.json({ sucesso: true, resultado: result });
    } catch (error) {
        console.error('Erro na execução:', error);

        if (typeof error === 'object' && error.command) {
            res.status(500).json({ 
                sucesso: false, 
                erro: {
                    message: error.message || 'Erro na execução do comando',
                    command: error.command,
                    exitCode: error.exitCode,
                    stdout: error.stdout,
                    stderr: error.stderr,
                    signal: error.signal
                }
            });
        } else {
            res.status(500).json({ sucesso: false, erro: error.message || error });
        }
    }
});

// Porta dinâmica para Render
const PORT = process.env.PORT || 3000;
app.listen(PORT, '0.0.0.0', () => {
    console.log(`API rodando na porta ${PORT}`);
});
