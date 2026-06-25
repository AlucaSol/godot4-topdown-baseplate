export class InputController {
  constructor() {
    this.keys = new Set();
    this.input = { up: false, down: false, left: false, right: false, shoot: false };

    window.addEventListener("keydown", (event) => this.keys.add(event.code));
    window.addEventListener("keyup", (event) => this.keys.delete(event.code));
    window.addEventListener("mousedown", () => { this.input.shoot = true; });
    window.addEventListener("mouseup", () => { this.input.shoot = false; });
  }

  update() {
    this.input.up = this.keys.has("KeyW") || this.keys.has("ArrowUp");
    this.input.down = this.keys.has("KeyS") || this.keys.has("ArrowDown");
    this.input.left = this.keys.has("KeyA") || this.keys.has("ArrowLeft");
    this.input.right = this.keys.has("KeyD") || this.keys.has("ArrowRight");
    return { ...this.input };
  }
}
