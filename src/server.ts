import * as net from 'net';
import * as fs from 'fs';
import * as path from 'path';

const PORT = 3000;
const REPLICA_PORT = 3001;
// Permite passar o IP da réplica via argumento: npx ts-node src/server.ts 192.168.x.x
const REPLICA_HOST = process.argv[2] || 'localhost'; 
const SERVER_FILE = path.join(__dirname, '../data/acoes.txt');

function syncWithReplica(): Promise<void> {
    return new Promise((resolve, reject) => {
        const replicaSocket = new net.Socket();
        const timeout = setTimeout(() => {
            replicaSocket.destroy();
            reject(new Error('Timeout na sincroniza\u00e7\u00e3o com a r\u00e9plica'));
        }, 5000); // 5 segundos de espera

        replicaSocket.connect(REPLICA_PORT, REPLICA_HOST, () => {
            console.log('[SERVER] Conectado \u00e0 r\u00e9plica. Enviando atualiza\u00e7\u00e3o...');
            const localContent = fs.readFileSync(SERVER_FILE, 'utf-8');
            replicaSocket.write(`UPDATE\n${localContent}`);
        });

        replicaSocket.on('data', (data) => {
            if (data.toString() === 'UPDATE_OK') {
                console.log('[SERVER] Confirma\u00e7\u00e3o da r\u00e9plica: UPDATE_OK');
                clearTimeout(timeout);
                replicaSocket.destroy();
                resolve();
            }
        });

        replicaSocket.on('error', (err) => {
            console.error('[SERVER] Falha ao contatar a r\u00e9plica:', err.message);
            clearTimeout(timeout);
            reject(err);
        });
    });
}

function fetchFromReplica(): Promise<string> {
    return new Promise((resolve, reject) => {
        const replicaSocket = new net.Socket();
        const timeout = setTimeout(() => {
            replicaSocket.destroy();
            reject(new Error('Timeout no download da r\u00e9plica'));
        }, 5000);

        replicaSocket.connect(REPLICA_PORT, REPLICA_HOST, () => {
             replicaSocket.write('DOWNLOAD');
        });

        replicaSocket.on('data', (data) => {
            const message = data.toString();
            if (message.startsWith('DATA\n')) {
                clearTimeout(timeout);
                replicaSocket.destroy();
                resolve(message.replace('DATA\n', ''));
            }
        });

        replicaSocket.on('error', (err) => {
             clearTimeout(timeout);
             reject(err);
        });
    });
}

const server = net.createServer((socket) => {
    console.log(`[SERVER] Cliente conectado: ${socket.remoteAddress}:${socket.remotePort}`);
    let isLoggedIn = false;

    socket.on('data', async (data) => {
        const command = data.toString().trim();

        if (command.startsWith('LOGIN')) {
            const user = command.split(' ')[1] || 'Unknown';
            console.log(`[SERVER] Requisi\u00e7\u00e3o de Login recebida do cliente: ${user}. Iniciando Consist\u00eancia Cont\u00ednua...`);
            
            try {
                // Ao ocorrer o login, a sincroniza\u00e7\u00e3o \u00e9 IMEDIATA
                await syncWithReplica();
                isLoggedIn = true;
                console.log(`[SERVER] Sincroniza\u00e7\u00e3o conclu\u00edda. Login liberado para ${user}.`);
                socket.write('OK_LOGIN');
            } catch (e) {
                socket.write('ERROR_SYNC');
            }
        } else if (command === 'DOWNLOAD') {
            if (!isLoggedIn) {
                socket.write('ERROR_UNAUTHORIZED\nVoc\u00ea precisa fazer login primeiro.');
                return;
            }

            console.log('[SERVER] Requisi\u00e7\u00e3o de Download recebida.');
            // O servidor decide, com base de simula\u00e7\u00e3o aleat\u00f3ria (50%),
            // qual a fonte prim\u00e1ria do arquivo a fim de demonstrar a consist\u00eancia do sistema.
            const fetchFromReplicaCoin = Math.random() > 0.5;

            if (fetchFromReplicaCoin) {
                console.log('[SERVER] Decis\u00e3o: Buscar arquivo descentralizado na REPLICA.');
                try {
                    const replicaData = await fetchFromReplica();
                    socket.write(`FILE\n[Fonte: Servidor R\u00e9plica]\n${replicaData}`);
                } catch (e) {
                    console.log('[SERVER] R\u00e9plica indispon\u00edvel no momento do download.');
                    socket.write('ERROR_DOWNLOAD');
                }
            } else {
                console.log('[SERVER] Decis\u00e3o: Entregar arquivo LOCAL no SERVER principal.');
                const localData = fs.readFileSync(SERVER_FILE, 'utf-8');
                socket.write(`FILE\n[Fonte: Servidor Principal]\n${localData}`);
            }
        } else {
             socket.write('UNKNOWN_COMMAND');
        }
    });

    socket.on('error', (err) => {
        console.error('[SERVER] Erro na conex\u00e3o cliente:', err.message);
    });
    
    socket.on('end', () => {
         console.log('[SERVER] Cliente desconectado.');
    });
});

server.listen(PORT, () => {
    console.log(`[SERVER] Servidor Principal rodando na porta ${PORT}`);
});
