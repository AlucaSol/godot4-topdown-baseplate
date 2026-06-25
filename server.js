const http = require("http");
const fs = require("fs");
const path = require("path");
const WebSocket = require("ws");

const PORT = process.env.PORT || 8001;
const HOST = process.env.HOST || "0.0.0.0"; // LAN-accessible. Use 127.0.0.1 for this PC only.
const PUBLIC_DIR = path.join(__dirname, "public");
const TICK_RATE = 20;
const PLAYER_SPEED = 5;

const MIME_TYPES = {
  ".html": "text/html; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".svg": "image/svg+xml",
  ".glb": "model/gltf-binary"
};

const server = http.createServer((req, res) => {
  const safeUrl = decodeURIComponent(req.url.split("?")[0]);
  const filePath = path.join(PUBLIC_DIR, safeUrl === "/" ? "index.html" : safeUrl);

  if (!filePath.startsWith(PUBLIC_DIR)) {
    res.writeHead(403);
    res.end("Forbidden");
    return;
  }

  fs.readFile(filePath, (err, data) => {
    if (err) {
      res.writeHead(404);
      res.end("Not found");
      return;
    }

    const ext = path.extname(filePath).toLowerCase();
    res.writeHead(200, { "Content-Type": MIME_TYPES[ext] || "application/octet-stream" });
    res.end(data);
  });
});

const wss = new WebSocket.Server({ server });
const players = new Map();
let nextPlayerId = 1;

function makePlayer() {
  const id = `P${nextPlayerId++}`;
  return {
    id,
    name: id,
    x: Math.random() * 8 - 4,
    z: Math.random() * 8 - 4,
    rotation: 0,
    health: 100,
    ready: false,
    input: { up: false, down: false, left: false, right: false, shoot: false }
  };
}

function send(socket, type, payload = {}) {
  if (socket.readyState === WebSocket.OPEN) {
    socket.send(JSON.stringify({ type, ...payload }));
  }
}

function broadcast(type, payload = {}) {
  const message = JSON.stringify({ type, ...payload });
  for (const client of wss.clients) {
    if (client.readyState === WebSocket.OPEN) {
      client.send(message);
    }
  }
}

wss.on("connection", (socket, req) => {
  const player = makePlayer();
  players.set(player.id, player);
  socket.playerId = player.id;

  send(socket, "welcome", {
    playerId: player.id,
    players: Array.from(players.values())
  });

  broadcast("playerJoined", { player });

  socket.on("message", (raw) => {
    let message;
    try {
      message = JSON.parse(raw.toString());
    } catch {
      return;
    }

    const currentPlayer = players.get(socket.playerId);
    if (!currentPlayer) return;

    if (message.type === "setName") {
      currentPlayer.name = String(message.name || currentPlayer.id).slice(0, 18);
      broadcast("playerUpdated", { player: currentPlayer });
    }

    if (message.type === "setReady") {
      currentPlayer.ready = Boolean(message.ready);
      broadcast("playerUpdated", { player: currentPlayer });
    }

    if (message.type === "input") {
      currentPlayer.input = {
        up: Boolean(message.input?.up),
        down: Boolean(message.input?.down),
        left: Boolean(message.input?.left),
        right: Boolean(message.input?.right),
        shoot: Boolean(message.input?.shoot)
      };
    }
  });

  socket.on("close", () => {
    players.delete(socket.playerId);
    broadcast("playerLeft", { playerId: socket.playerId });
  });
});

function updateWorld(deltaSeconds) {
  for (const player of players.values()) {
    let dx = 0;
    let dz = 0;

    if (player.input.left) dx -= 1;
    if (player.input.right) dx += 1;
    if (player.input.up) dz -= 1;
    if (player.input.down) dz += 1;

    const length = Math.hypot(dx, dz) || 1;
    player.x += (dx / length) * PLAYER_SPEED * deltaSeconds;
    player.z += (dz / length) * PLAYER_SPEED * deltaSeconds;

    if (dx || dz) {
      player.rotation = Math.atan2(dx, dz);
    }
  }
}

setInterval(() => {
  updateWorld(1 / TICK_RATE);
  broadcast("worldState", {
    serverTime: Date.now(),
    players: Array.from(players.values()).map(({ input, ...publicPlayer }) => publicPlayer)
  });
}, 1000 / TICK_RATE);

server.listen(PORT, HOST, () => {
  console.log(`Server running at http://${HOST}:${PORT}`);
  console.log("For another computer on your LAN, use this PC's local IP address, e.g. http://192.168.x.x:8001");
});
