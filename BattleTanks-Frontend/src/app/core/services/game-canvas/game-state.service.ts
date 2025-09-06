import { inject, Injectable } from '@angular/core';
import { Player, PlayerDirection } from '../../models/player.model';
import { GameHubService } from '../hubs/game-hub.service';
import { GameStore } from '../../store/game/game.store';

@Injectable({
  providedIn: 'root'
})
export class GameStateService {
  obstacles: { x: number; y: number, width: number, height: number}[] = [];
  enemies: { x: number; y: number }[] = [];
  bullets: { x: number; y: number; dir: PlayerDirection, sessionId?: string}[] = [];
  
  gameStore = inject(GameStore);

  constructor(private gameHubService: GameHubService) {
    this.setupObstaclesUpdates();
  }

  private setupObstaclesUpdates(): void {
    this.gameHubService.obstaclesReceived$.subscribe(obstacles => {
      this.obstacles = obstacles;
    });

    this.gameHubService.obstacleDestroyed$.subscribe(obstacleIndex => {
      if (obstacleIndex >= 0 && obstacleIndex < this.obstacles.length) {
        this.obstacles.splice(obstacleIndex, 1);
      }
    });
  }

  getAllPlayers(): Player[] {
    return this.gameStore.players();
  }
  
  getCurrentPlayer(): Player | undefined {
    return this.gameStore.currentPlayer();
  }

  getRemotePlayers(): Player[] {
    return this.gameStore.players().filter(player => 
      player.sessionId !== this.gameStore.currentPlayerId()
    );
  }


  addBullet(x: number, y: number, dir: PlayerDirection, sessionId?: string): any {
    const bullet:any = { x, y, dir, sessionId }
    this.bullets.push(bullet);
    return bullet;
  }

  removeBullet(index: number): void {
    this.bullets.splice(index, 1);
  }

  removeObstacle(index: number): void {
    this.obstacles.splice(index, 1);
  }

  removeEnemy(index: number): void {
    this.enemies.splice(index, 1);
  }

  updateBulletsPosition(): void {
    this.bullets.forEach(bullet => {
      switch(bullet.dir) {
        case 'up': bullet.y -= 10; break;
        case 'down': bullet.y += 10; break;
        case 'left': bullet.x -= 10; break;
        case 'right': bullet.x += 10; break;
      }
    });
    
    // Delete bullets that are out of canvas
    this.bullets = this.bullets.filter(b => 
      b.x > 0 && b.x < 800 && b.y > 0 && b.y < 600
    );
  }
}
