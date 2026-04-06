import * as net from 'net';
import * as fs from 'fs';
import * as path from 'path';

const PORT = 3001;
const REPLICA_FILE = path.join(__dirname, '../data/acoes_replica.txt');

const replica = net.createServer((socket) => {
    console.log('[RÉPLICA] Novo cliente conectado (Servidor Principal).');

    socket.on('data', (data) => {
        const message = data.toString();
        
        if (message.startsWith('UPDATE')) {
            const content = message.replace('UPDATE\n', '');
            fs.writeFileSync(REPLICA_FILE, content, 'utf-8');
            console.log('[RÉPLICA] Atualização recebida e salva com sucesso!');
            socket.write('UPDATE_OK');
        } else if (message.startsWith('DOWNLOAD')) {
            console.log('[RÉPLICA] Requisição de leitura recebida (Server). Enviando dados...');
            const content = fs.readFileSync(REPLICA_FILE, 'utf-8');
            socket.write(`DATA\n${content}`);
        } else {
            console.log('[RÉPLICA] Comando não reconhecido:', message);
        }
    });

    socket.on('error', (err) => {
        console.error('[RÉPLICA] Erro no socket:', err.message);
    });
});

replica.listen(PORT, () => {
    console.log(`[RÉPLICA] Rodando na porta ${PORT}`);
});
