import { NetworkClient } from "./net/networkClient.js";
import { InputController } from "./core/input.js";
import { WorldRenderer } from "./world/worldRenderer.js";
import { MenuController } from "./ui/menu.js";
import { HudController } from "./ui/hud.js";

const canvas = document.getElementById("gameCanvas");
const network = new NetworkClient();
const input = new InputController();
const renderer = new WorldRenderer(canvas);
const menu = new MenuController(network);
const hud = new HudController(network);

let players = [];
let lastSentInput = "";

function updatePlayers(nextPlayers) {
  players = nextPlayers;
  hud.setPlayers(players);
  renderer.setWorldState(players, network.playerId);
}

network.addEventListener("welcome", (event) => updatePlayers(event.detail.players));
network.addEventListener("worldState", (event) => updatePlayers(event.detail.players));
network.addEventListener("playerJoined", (event) => updatePlayers([...players.filter(p => p.id !== event.detail.player.id), event.detail.player]));
network.addEventListener("playerUpdated", (event) => updatePlayers(players.map(p => p.id === event.detail.player.id ? event.detail.player : p)));
network.addEventListener("playerLeft", (event) => updatePlayers(players.filter(p => p.id !== event.detail.playerId)));

function frame() {
  const currentInput = input.update();
  const serialized = JSON.stringify(currentInput);

  if (network.connected && serialized !== lastSentInput) {
    network.send("input", { input: currentInput });
    lastSentInput = serialized;
  }

  renderer.draw();
  requestAnimationFrame(frame);
}

frame();
