import { Injectable } from '@angular/core';
import { fromEvent, Subscription } from 'rxjs';
import { PlayerDirection } from '../../models/player.model';

@Injectable({
  providedIn: 'root'
})
export class InputHandlerService {
private keySub!: Subscription;
  private moveCallbacks: ((dx: number, dy: number, dir: PlayerDirection) => void)[] = [];
  private shootCallbacks: (() => void)[] = [];

  setupControls(): void {
    this.keySub = fromEvent<KeyboardEvent>(document, 'keydown').subscribe(e => {
      switch(e.key) {
        case 'ArrowUp':
        case 'w': this.triggerMove(0, -5, 'up'); break;
        case 'ArrowDown':
        case 's': this.triggerMove(0, 5, 'down'); break;
        case 'ArrowLeft':
        case 'a': this.triggerMove(-5, 0, 'left'); break;
        case 'ArrowRight':
        case 'd': this.triggerMove(5, 0, 'right'); break;
        case ' ': this.triggerShoot(); break;
      }
    });
  }

  onMove(callback: (dx: number, dy: number, dir: PlayerDirection) => void): void {
    this.moveCallbacks.push(callback);
  }

  onShoot(callback: () => void): void {
    this.shootCallbacks.push(callback);
  }

  private triggerMove(dx: number, dy: number, dir: PlayerDirection): void {
    this.moveCallbacks.forEach(callback => callback(dx, dy, dir));
  }

  private triggerShoot(): void {
    this.shootCallbacks.forEach(callback => callback());
  }

  destroy(): void {
    if (this.keySub) {
      this.keySub.unsubscribe();
    }
    this.moveCallbacks = [];
    this.shootCallbacks = [];
  }
}
