const fs = require('fs');
const express = require('express');
const { exec } = require('child_process');
const path = require('path');
const app = express();

app.use(express.json());

app.use((req, res, next) => {
    res.header('Access-Control-Allow-Origin', '*');
    res.header('Access-Control-Allow-Headers', 'Content-Type');
    res.header('Access-Control-Allow-Methods', 'POST, GET, OPTIONS');
    next();
});

async function executar(code) {
    return new Promise((resolve, reject) => {
        const mainFile = path.join('/app/copper-lang', 'main.crs');
        
        try {
            let originalMainContent = null;
            if (fs.existsSync(mainFile)) {
                originalMainContent = fs.readFileSync(mainFile, 'utf8');
                console.log('Backup do main.crs original criado');
            }
            
            fs.writeFileSync(mainFile, code);
            console.log('Código escrito em:', mainFile);
            
            const command = 'cforge run main.crs';
            console.log('Executando comando:', command);
            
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
                try {
                    if (originalMainContent !== null) {
                        fs.writeFileSync(mainFile, originalMainContent);
                    } else {
                        if (fs.existsSync(mainFile)) {
                            fs.unlinkSync(mainFile);
                        }
                    }
                } catch (cleanupError) {
                    console.warn('Erro ao restaurar main.crs:', cleanupError.message);
                }
                
                if (error) {
                    const errorInfo = {
                        command: command,
                        exitCode: error.code,
                        signal: error.signal,
                        stdout: stdout || '',
                        stderr: stderr || '',
                        message: error.message
                    };
                    reject(errorInfo);
                } else {
                    resolve(stdout || 'Execução concluída');
                }
            });
        } catch (err) {
            reject({
                type: 'setup_error',
                message: 'Erro ao preparar execução: ' + err.message
            });
        }
    });
}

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
    let { codigo } = req.body;
    
    if (!codigo) {
        return res.status(400).json({ 
            sucesso: false, 
            erro: 'Campo codigo é obrigatório' 
        });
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
            res.status(500).json({ 
                sucesso: false, 
                erro: error.message || error 
            });
        }
    }
});

app.listen(3000, '0.0.0.0', () => {
    console.log('API rodando na porta 3000');
});