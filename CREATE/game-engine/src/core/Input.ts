export class Input {
  private static instance: Input;
  public keys: { [key: string]: boolean } = {};
  public mouse: { x: number; y: number; isDown: boolean } = { x: 0, y: 0, isDown: false };

  private constructor() {
    window.addEventListener('keydown', this.onKeyDown);
    window.addEventListener('keyup', this.onKeyUp);
    window.addEventListener('mousemove', this.onMouseMove);
    window.addEventListener('mousedown', this.onMouseDown);
    window.addEventListener('mouseup', this.onMouseUp);
  }

  public static getInstance(): Input {
    if (!Input.instance) {
      Input.instance = new Input();
    }
    return Input.instance;
  }

  private onKeyDown = (e: KeyboardEvent) => {
    this.keys[e.code] = true;
  };

  private onKeyUp = (e: KeyboardEvent) => {
    this.keys[e.code] = false;
  };

  private onMouseMove = (e: MouseEvent) => {
    this.mouse.x = e.clientX;
    this.mouse.y = e.clientY;
  };

  private onMouseDown = () => {
    this.mouse.isDown = true;
  };

  private onMouseUp = () => {
    this.mouse.isDown = false;
  };

  public isKeyDown(key: string): boolean {
    return !!this.keys[key];
  }
}
