export class HudController {
  constructor(network) {
    this.network = network;
    this.playerList = document.getElementById("playerList");
    this.players = [];
  }

  setPlayers(players) {
    this.players = players;
    this.render();
  }

  render() {
    this.playerList.innerHTML = this.players.map((player) => `
      <div class="player-row ${player.id === this.network.playerId ? "is-local" : ""}">
        <strong>${player.name || player.id}</strong>
        <span>${player.ready ? "Ready" : "Lobby"}</span>
      </div>
    `).join("");
  }
}
