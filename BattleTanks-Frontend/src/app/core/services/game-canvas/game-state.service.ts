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
  private obstaclesInitialized = false;

  constructor(private gameHubService: GameHubService) {
    this.setupObstaclesUpdates();
  }

  private setupObstaclesUpdates(): void {
    this.gameHubService.obstaclesReceived$.subscribe(obstacles => {
      console.log('Obstacles received in service:', obstacles);
      this.obstacles = obstacles || [];
      this.obstaclesInitialized = true;
      console.log('GameStateServices: Obstacles set:', this.obstacles.length, " obstacles");

    });

  this.gameHubService.obstacleDestroyed$.subscribe(data => {
    const { obstacleIndex } = data;
    if (obstacleIndex >= 0 && obstacleIndex < this.obstacles.length) {
      console.log(`GameStateService: Removing obstacle at index ${obstacleIndex}`);
      this.obstacles.splice(obstacleIndex, 1);
    } else {
      console.warn(`GameStateService: Invalid obstacle index: ${obstacleIndex}, current obstacles: ${this.obstacles.length}`);
    }
  });
  }

  async requestObstacles(matchId: string): Promise<void> {
    try {
      console.log('GameStateService: Requesting obstacles for match:', matchId);
      await this.gameHubService.requestObstacles(matchId);
    } catch (error) {
      console.error('GameStateService: Error requesting obstacles:', error);
    }
  }

  areObstaclesReady(): boolean {
    return this.obstaclesInitialized;
  }

  resetObstacles(): void {
    this.obstacles = [];
    this.obstaclesInitialized = false;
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

  debugObstacles(): void {
    console.log('=== OBSTACLES DEBUG ===');
    console.log('Obstacles initialized:', this.obstaclesInitialized);
    console.log('Obstacles count:', this.obstacles.length);
    console.log('Obstacles:', this.obstacles);
  }
}
