import { Component } from '../ecs/Component';
import { GameObject } from '../ecs/GameObject';

export class AudioSource extends Component {
  private audio: HTMLAudioElement;

  constructor(gameObject: GameObject) {
    super(gameObject);
    this.audio = new Audio();
  }

  public load(url: string) {
    this.audio.src = url;
  }

  public play() {
    this.audio.play().catch(e => console.error("Audio play failed:", e));
  }

  public stop() {
    this.audio.pause();
    this.audio.currentTime = 0;
  }
}
