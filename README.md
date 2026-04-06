# Seminário 01 - Sistemas Distribuídos (IFBA)

Este projeto implementa o **Tema 12: Consistência contínua em termos do login do usuário**, utilizando a arquitetura Cliente-Servidor clássica com Sockets TCP em Node.js (TypeScript).

## 📋 Descrição do Problema
O objetivo é simular um sistema de cotações de mercado de ações onde a consistência entre o servidor principal e sua réplica é garantida no momento do **Login**.

- **Consistência Contínua**: O cliente não deve baixar versões inconsistentes. No nosso caso, a sincronização da réplica ocorre IMEDIATAMENTE após o login bem-sucedido no servidor.
- **Transparência de Localização**: O servidor decide, de forma automática, se enviará o arquivo localmente ou se buscará o conteúdo na réplica.

## 🛠️ Tecnologias
- **Linguagem**: TypeScript
- **Runtime**: Node.js
- **Comunicação**: Sockets TCP nativos (módulo `net`)

---

## 🚀 Como Rodar (Laboratório IFBA)

Para rodar em duas máquinas diferentes na rede interna do IFBA, siga os passos abaixo:

### 1. Preparar a Máquina de RÉPLICA (Porta 3001)
Identifique o IP desta máquina (ex: `192.168.1.10`).
```bash
npm install
npm run replica
```

### 2. Preparar a Máquina de SERVIDOR (Porta 3000)
Identifique o IP desta máquina (ex: `192.168.1.11`). Inicie o servidor passando o IP da Réplica como argumento:
```bash
npm run server 192.168.1.10
```

### 3. Rodar o CLIENTE
O cliente pode rodar em qualquer máquina. Inicie passando o IP do Servidor Principal:
```bash
npm run client 192.168.1.11
```

---

## 📞 Protocolo de Mensagens (Semântica)
O sistema utiliza mensagens baseadas em texto via TCP:

1.  **LOGIN [username]**: Servidor recebe -> Dispara UPDATE para Réplica -> Aguarda UPDATE_OK -> Responde OK_LOGIN.
2.  **DOWNLOAD**: Servidor recebe -> Escolhe Fonte (Random) -> Se Réplica: solicita arq via socket -> Se Local: lê disco -> Envia FILE [conteúdo] ao Cliente.

## 📁 Estrutura de Arquivos
- `src/server.ts`: Lógica central, gerencia login e sincronização.
- `src/replica.ts`: Escuta requisições de sync e download do servidor.
- `src/client.ts`: Interface de teste do usuário final.
- `data/`: Contém os arquivos `.txt` (base de dados simulada).

---
**Curso**: Sistemas Distribuídos  
**Instituição**: IFBA  
**Tema**: Consistência e Replicação
