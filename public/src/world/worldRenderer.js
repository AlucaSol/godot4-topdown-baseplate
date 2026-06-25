export class WorldRenderer {
  constructor(canvas) {
    this.canvas = canvas;
    this.ctx = canvas.getContext("2d");
    this.players = [];
    this.localPlayerId = null;
    this.camera = { x: 0, z: 0, zoom: 42 };

    window.addEventListener("resize", () => this.resize());
    this.resize();
  }

  resize() {
    const dpr = window.devicePixelRatio || 1;
    this.canvas.width = Math.floor(this.canvas.clientWidth * dpr);
    this.canvas.height = Math.floor(this.canvas.clientHeight * dpr);
    this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  setWorldState(players, localPlayerId) {
    this.players = players;
    this.localPlayerId = localPlayerId;
    const local = players.find((player) => player.id === localPlayerId);
    if (local) {
      this.camera.x += (local.x - this.camera.x) * 0.08;
      this.camera.z += (local.z - this.camera.z) * 0.08;
    }
  }

  draw() {
    const width = this.canvas.clientWidth;
    const height = this.canvas.clientHeight;
    const ctx = this.ctx;

    ctx.clearRect(0, 0, width, height);
    this.drawGround(ctx, width, height);

    for (const player of this.players) {
      this.drawPlayer(ctx, player, width, height);
    }
  }

  worldToScreen(x, z, width, height) {
    return {
      x: width / 2 + (x - this.camera.x) * this.camera.zoom,
      y: height / 2 + (z - this.camera.z) * this.camera.zoom
    };
  }

  drawGround(ctx, width, height) {
    ctx.fillStyle = "#1b3440";
    ctx.fillRect(0, 0, width, height);

    ctx.strokeStyle = "rgba(255,255,255,0.05)";
    ctx.lineWidth = 1;
    const spacing = this.camera.zoom;

    for (let x = (width / 2 - this.camera.x * spacing) % spacing; x < width; x += spacing) {
      ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, height); ctx.stroke();
    }
    for (let y = (height / 2 - this.camera.z * spacing) % spacing; y < height; y += spacing) {
      ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(width, y); ctx.stroke();
    }
  }

  drawPlayer(ctx, player, width, height) {
    const screen = this.worldToScreen(player.x, player.z, width, height);
    const isLocal = player.id === this.localPlayerId;

    ctx.save();
    ctx.translate(screen.x, screen.y);
    ctx.rotate(-player.rotation);

    ctx.fillStyle = isLocal ? "#65d4d2" : "#f4f0e6";
    ctx.strokeStyle = "#10151b";
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(0, 0, 14, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = "#ef8f2f";
    ctx.fillRect(-4, -24, 8, 18);
    ctx.restore();

    ctx.fillStyle = "#f4f0e6";
    ctx.font = "12px sans-serif";
    ctx.textAlign = "center";
    ctx.fillText(player.name || player.id, screen.x, screen.y + 30);
  }
}
