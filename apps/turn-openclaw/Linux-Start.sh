#!/usr/bin/env bash
# ============================================================
# 吞玉AI · Turn-OpenClaw - Portable AI Agent (Linux)
# Run from terminal:  ./Linux-Start.sh
# ============================================================
set -u
UCLAW_DIR="$(cd "$(dirname "$0")" && pwd)"
APP_DIR="$UCLAW_DIR/app"
CORE_DIR="$APP_DIR/core"
DATA_DIR="$UCLAW_DIR/data"
STATE_DIR="$DATA_DIR/.openclaw"
CONFIG_FILE="$STATE_DIR/openclaw.json"
CONFIG_SERVER="$UCLAW_DIR/config-server"
PORT=18789

GREEN='\033[0;32m'; CYAN='\033[0;36m'; RED='\033[0;31m'; NC='\033[0m'

echo -e "${CYAN}"
echo "  ╔══════════════════════════════════════╗"
echo "  ║     🐢 吞玉AI · Turn-OpenClaw       ║"
echo "  ║     Portable AI Agent               ║"
echo "  ╚══════════════════════════════════════╝"
echo -e "${NC}"

# ---- Detect CPU & set runtime ----
ARCH=$(uname -m)
case "$ARCH" in
  aarch64|arm64) NODE_DIR="$APP_DIR/runtime/node-linux-arm64" ;;
  *)             NODE_DIR="$APP_DIR/runtime/node-linux-x64" ;;
esac
NODE_BIN="$NODE_DIR/bin/node"
export PATH="$NODE_DIR/bin:$PATH"

if [ ! -f "$NODE_BIN" ]; then
  echo -e "  ${RED}[ERROR] Linux Node.js runtime not found:${NC} $NODE_BIN"
  echo "  This release must ship with the node-linux-* runtime."
  read -p "  Press Enter to exit..."
  exit 1
fi
echo -e "  Node.js: ${GREEN}$("$NODE_BIN" --version)${NC}"

# ---- Init data dirs (portable, all under data/) ----
mkdir -p "$STATE_DIR" "$DATA_DIR/memory" "$DATA_DIR/backups" "$DATA_DIR/logs"

# ---- Portable env (same contract as Mac-Start.command) ----
export OPENCLAW_HOME="$DATA_DIR"
export OPENCLAW_STATE_DIR="$STATE_DIR"
export OPENCLAW_CONFIG_PATH="$CONFIG_FILE"

# ---- Bind device fingerprint + inject Xiapan Cloud apiKey ----
UCLAW_APP_ROOT="$UCLAW_DIR" "$NODE_BIN" "$UCLAW_DIR/lib/bootstrap-xiapan.mjs" "$CONFIG_FILE" || true

# ---- Start config server ----
"$NODE_BIN" "$CONFIG_SERVER/server.js" &
CONFIG_PID=$!

# ---- Start gateway ----
cd "$CORE_DIR"
OPENCLAW_MJS="$CORE_DIR/node_modules/openclaw/openclaw.mjs"
"$NODE_BIN" "$OPENCLAW_MJS" gateway run --allow-unconfigured --force --port "$PORT" &
GW_PID=$!

# ---- Wait for gateway, then open browser ----
sleep 3
xdg-open "http://127.0.0.1:$PORT" 2>/dev/null || true

echo -e "  ${GREEN}🐢 吞玉AI · Turn-OpenClaw is running!${NC}"
echo -e "  ${GREEN}   Dashboard: http://127.0.0.1:$PORT/#token=uclaw${NC}"
echo "  Press Ctrl+C to stop."

cleanup() {
    kill "$GW_PID" 2>/dev/null
    kill "$CONFIG_PID" 2>/dev/null
    echo ""
    echo -e "  🐢 吞玉AI · Turn-OpenClaw stopped."
    exit 0
}
trap cleanup INT TERM
wait "$GW_PID"
