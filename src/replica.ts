import * as net from 'net';
import * as fs from 'fs';
import * as path from 'path';

const PORT = 3001;
const REPLICA_FILE = path.join(__dirname, '../data/acoes_replica.txt');

const replica = net.createServer((socket) => {
    console.log('[R\u00c9PLICA] Novo cliente conectado (Servidor Principal).');

    socket.on('data', (data) => {
        const message = data.toString();
        
        if (message.startsWith('UPDATE')) {
            const content = message.replace('UPDATE\n', '');
            fs.writeFileSync(REPLICA_FILE, content, 'utf-8');
            console.log('[R\u00c9PLICA] Atualiza\u00e7\u00e3o recebida e salva com sucesso!');
            socket.write('UPDATE_OK');
        } else if (message.startsWith('DOWNLOAD')) {
            console.log('[R\u00c9PLICA] Requisi\u00e7\u00e3o de leitura recebida (Server). Enviando dados...');
            const content = fs.readFileSync(REPLICA_FILE, 'utf-8');
            socket.write(`DATA\n${content}`);
        } else {
            console.log('[R\u00c9PLICA] Comando n\u00e3o reconhecido:', message);
        }
    });

    socket.on('error', (err) => {
        console.error('[R\u00c9PLICA] Erro no socket:', err.message);
    });
});

replica.listen(PORT, () => {
    console.log(`[R\u00c9PLICA] Rodando na porta ${PORT}`);
});
