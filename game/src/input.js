// Keyboard and mouse input: edges for jumps and clicks, holds for running.
export class Input {
  constructor(canvas) {
    this.canvas = canvas;
    this.down = new Set();
    this.pressed = new Set();
    this.pointer = { x: 0, y: 0, clicked: false, down: false };
    this.anyKey = false;
    window.addEventListener('keydown', (event) => {
      if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Space'].includes(event.code)) {
        event.preventDefault();
      }
      if (!event.repeat) this.pressed.add(event.code);
      this.down.add(event.code);
      this.anyKey = true;
    });
    window.addEventListener('keyup', (event) => {
      this.down.delete(event.code);
    });
    window.addEventListener('blur', () => {
      this.down.clear();
    });
    canvas.addEventListener('pointerdown', (event) => {
      const rect = canvas.getBoundingClientRect();
      const scaleX = canvas.width / rect.width;
      const scaleY = canvas.height / rect.height;
      this.pointer.x = (event.clientX - rect.left) * scaleX;
      this.pointer.y = (event.clientY - rect.top) * scaleY;
      this.pointer.clicked = true;
      this.pointer.down = true;
    });
    window.addEventListener('pointerup', () => {
      this.pointer.down = false;
    });
  }

  held(...codes) {
    return codes.some((code) => this.down.has(code));
  }

  wasPressed(...codes) {
    return codes.some((code) => this.pressed.has(code));
  }

  clickInside(rect) {
    if (!this.pointer.clicked) return false;
    return (
      this.pointer.x >= rect.x &&
      this.pointer.x <= rect.x + rect.w &&
      this.pointer.y >= rect.y &&
      this.pointer.y <= rect.y + rect.h
    );
  }

  endFrame() {
    this.pressed.clear();
    this.pointer.clicked = false;
    this.anyKey = false;
  }
}
