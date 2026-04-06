#!/bin/bash
npx ts-node src/replica.ts > replica.log 2>&1 &
REPLICA_PID=$!
sleep 3

npx ts-node src/server.ts > server.log 2>&1 &
SERVER_PID=$!
sleep 3

npx ts-node src/client.ts > client.log 2>&1

kill $SERVER_PID
kill $REPLICA_PID
