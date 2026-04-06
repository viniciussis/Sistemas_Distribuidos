# Semin\u00e1rio 01 - Sistemas Distribu\u00eddos (IFBA)

Este projeto implementa o **Tema 12: Consist\u00eancia cont\u00ednua em termos do login do usu\u00e1rio**, utilizando a arquitetura Cliente-Servidor cl\u00e1ssica com Sockets TCP em Node.js (TypeScript).

## \ud83d\udccb Descri\u00e7\u00e3o do Problema
O objetivo \u00e9 simular um sistema de cota\u00e7\u00f5es de mercado de a\u00e7\u00f5es onde a consist\u00eancia entre o servidor principal e sua r\u00e9plica \u00e9 garantida no momento do **Login**.

- **Consist\u00eancia Cont\u00ednua**: O cliente n\u00e3o deve baixar vers\u00f5es inconsistentes. No nosso caso, a sincroniza\u00e7\u00e3o da r\u00e9plica ocorre IMEDIATAMENTE ap\u00f3s o login bem-sucedido no servidor.
- **Transpar\u00eancia de Localiza\u00e7\u00e3o**: O servidor decide, de forma autom\u00e1tica, se enviar\u00e1 o arquivo localmente ou se buscar\u00e1 o conte\u00fado na r\u00e9plica.

## \ud83d\udee0\ufe0f Tecnologias
- **Linguagem**: TypeScript
- **Runtime**: Node.js
- **Comunica\u00e7\u00e3o**: Sockets TCP nativos (m\u00f3dulo `net`)

---

## \ud83d\ude80 Como Rodar (Laborat\u00f3rio IFBA)

Para rodar em duas m\u00e1quinas diferentes na rede interna do IFBA, siga os passos abaixo:

### 1. Preparar a M\u00e1quina de R\u00c9PLICA (Porta 3001)
Identifique o IP desta m\u00e1quina (ex: `192.168.1.10`).
```bash
npm install
npm run replica
```

### 2. Preparar a M\u00e1quina de SERVIDOR (Porta 3000)
Identifique o IP desta m\u00e1quina (ex: `192.168.1.11`). Inicie o servidor passando o IP da R\u00e9plica como argumento:
```bash
npm run server 192.168.1.10
```

### 3. Rodar o CLIENTE
O cliente pode rodar em qualquer m\u00e1quina. Inicie passando o IP do Servidor Principal:
```bash
npm run client 192.168.1.11
```

---

## \ud83d\udcde Protocolo de Mensagens (Sem\u00e2ntica)
O sistema utiliza mensagens baseadas em texto via TCP:

1.  **LOGIN [username]**: Servidor recebe -> Dispara UPDATE para R\u00e9plica -> Aguarda UPDATE_OK -> Responde OK_LOGIN.
2.  **DOWNLOAD**: Servidor recebe -> Escolhe Fonte (Random) -> Se R\u00e9plica: solicita arq via socket -> Se Local: l\u00ea disco -> Envia FILE [conte\u00fado] ao Cliente.

## \ud83d\udcc2 Estrutura de Arquivos
- `src/server.ts`: L\u00f3gica central, gerencia login e sincroniza\u00e7\u00e3o.
- `src/replica.ts`: Escuta requisi\u00e7\u00f5es de sync e download do servidor.
- `src/client.ts`: Interface de teste do usu\u00e1rio final.
- `data/`: Cont\u00e9m os arquivos `.txt` (base de dados simulada).

---
**Curso**: Sistemas Distribu\u00eddos  
**Institui\u00e7\u00e3o**: IFBA  
**Tema**: Consist\u00eancia e Replica\u00e7\u00e3o
