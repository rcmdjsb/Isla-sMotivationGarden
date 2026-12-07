#!/bin/bash
cd "$(dirname "$0")"
PORT=8742
URL="http://127.0.0.1:${PORT}/"

# Open browser shortly after server starts
(sleep 1 && open "$URL") &

echo "Starting Isla's Cat Clearing at $URL ..."
python3 server.py
