export class NetworkClient extends EventTarget {
  constructor() {
    super();
    this.socket = null;
    this.playerId = null;
    this.connected = false;
  }

  connect() {
    const protocol = window.location.protocol === "https:" ? "wss" : "ws";
    const url = `${protocol}://${window.location.host}`;
    this.socket = new WebSocket(url);

    this.socket.addEventListener("open", () => {
      this.connected = true;
      this.emit("connected");
    });

    this.socket.addEventListener("close", () => {
      this.connected = false;
      this.emit("disconnected");
    });

    this.socket.addEventListener("message", (event) => {
      let message;
      try {
        message = JSON.parse(event.data);
      } catch {
        return;
      }

      if (message.type === "welcome") {
        this.playerId = message.playerId;
      }

      this.emit(message.type, message);
    });
  }

  send(type, payload = {}) {
    if (!this.socket || this.socket.readyState !== WebSocket.OPEN) return;
    this.socket.send(JSON.stringify({ type, ...payload }));
  }

  emit(type, detail = {}) {
    this.dispatchEvent(new CustomEvent(type, { detail }));
  }
}
