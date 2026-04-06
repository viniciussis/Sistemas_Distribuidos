import * as net from 'net';

// Permite passar o IP do servidor via argumento: npx ts-node src/client.ts 192.168.x.y
const HOST = process.argv[2] || 'localhost'; 
const PORT = 3000;

const client = new net.Socket();

client.connect(PORT, HOST, () => {
    console.log('[CLIENT] Conectado ao Servidor Principal.');
    
    // Simula a etapa 1: Fazer login
    console.log('[CLIENT] Enviando comando de LOGIN...');
    client.write('LOGIN vinicius');
});

client.on('data', (data) => {
    const message = data.toString();
    
    if (message === 'OK_LOGIN') {
        console.log('[CLIENT] Login Autorizado!');
        // Se autorizado, requisita de forma síncrona o arquivo com cotações
        console.log('[CLIENT] Solicitando DOWNLOAD do arquivo de cotações...');
        client.write('DOWNLOAD');
    } else if (message.startsWith('FILE\n')) {
        console.log('\n==================================');
        console.log('[CLIENT] ARQUIVO RECEBIDO COM SUCESSO:');
        console.log('----------------------------------');
        console.log(message.replace('FILE\n', ''));
        console.log('==================================\n');
        
        // Finaliza sess\u00e3o
        client.destroy();
    } else {
        console.log('[CLIENT] Resposta inesperada:', message);
        client.destroy();
    }
});

client.on('close', () => {
    console.log('[CLIENT] Conexão encerrada.');
});

client.on('error', (err) => {
    console.error('[CLIENT] Erro detectado:', err.message);
});
