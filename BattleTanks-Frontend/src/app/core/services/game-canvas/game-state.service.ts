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
  private remotePlayers: Map<string, Player> = new Map();
  gameStore = inject(GameStore);

  constructor(private gameHubService: GameHubService) {
    // this.generateInitialState();
    this.setupPlayerUpdates();
    this.setupObstaclesUpdates();
  }
  
  private setupObstaclesUpdates(): void {
    this.gameHubService.obstaclesReceived$.subscribe(obstacles => {
      this.obstacles = obstacles;
    });
  }

  private setupPlayerUpdates(): void {
    this.gameHubService.playerStateUpdated$.subscribe(player => {
      if (player.sessionId !== this.gameStore.currentPlayerId()) {
        this.remotePlayers.set(player.sessionId, player);
      }
    });
    
    this.gameHubService.playerDisconnected$.subscribe(sessionId => {
      this.remotePlayers.delete(sessionId);
    });

  }

  getRemotePlayers(): Player[] {
    return Array.from(this.remotePlayers.values());
  }

  getAllPlayers(): Player[] {

    const localPlayer = this.gameStore.players().find(p => 
      p.sessionId === this.gameStore.currentPlayerId());

      const remotePlayers = this.getRemotePlayers();
    
    return localPlayer ? 
      [localPlayer, ...remotePlayers] : 
      remotePlayers;
  }

  // private generateInitialState(): void {

    
  //   // Generate enemies
  //   for (let i = 0; i < 4; i++) {
  //     this.enemies.push({
  //       x: Math.floor(Math.random() * 740),
  //       y: Math.floor(Math.random() * 540)
  //     });
  //   }
  // }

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
