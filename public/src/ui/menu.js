export class MenuController {
  constructor(network) {
    this.network = network;
    this.mainMenu = document.getElementById("mainMenu");
    this.connectButton = document.getElementById("connectButton");
    this.readyButton = document.getElementById("readyButton");
    this.playerNameInput = document.getElementById("playerNameInput");
    this.connectionStatus = document.getElementById("connectionStatus");
    this.networkStatus = document.getElementById("networkStatus");

    this.connectButton.addEventListener("click", () => this.network.connect());
    this.readyButton.addEventListener("click", () => {
      this.network.send("setReady", { ready: true });
      this.mainMenu.classList.remove("is-visible");
    });

    this.network.addEventListener("connected", () => {
      this.connectionStatus.textContent = "Connected to server";
      this.networkStatus.textContent = "Online";
      this.connectButton.disabled = true;
      this.readyButton.disabled = false;
      this.network.send("setName", { name: this.playerNameInput.value });
    });

    this.network.addEventListener("disconnected", () => {
      this.connectionStatus.textContent = "Disconnected";
      this.networkStatus.textContent = "Offline";
      this.connectButton.disabled = false;
      this.readyButton.disabled = true;
      this.mainMenu.classList.add("is-visible");
    });
  }
}
