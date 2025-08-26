import { CommonModule } from '@angular/common';
import { Component, ElementRef, ViewChild, AfterViewInit, OnDestroy, inject, OnInit } from '@angular/core';
import { fromEvent, Observable, Subscription } from 'rxjs';

import { Player, PlayerDirection, PlayerStatus } from '../../core/models/player.model';
import { PlayerStore } from '../../core/store/player/player.state';
import { CollisionService } from '../../core/services/game-canvas/collision.service';
import { RenderingService } from '../../core/services/game-canvas/rendering.service';
import { GameStateService } from '../../core/services/game-canvas/game-state.service';
import { InputHandlerService } from '../../core/services/game-canvas/input-handler.service';
import { GameHubService } from '../../core/services/hubs/game-hub.service';
import { GameStore } from '../../core/store/game/game.store';
import { GameHubManagerService } from '../../core/services/hubs/game-hub-manager.service';
import { PlayerSyncService } from '../../core/services/player/player-sync.service';

@Component({
  selector: 'app-game',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './game-canvas.component.html',
  styleUrl: './game-canvas.component.scss'

})

export class GameCanvasComponent implements AfterViewInit, OnInit, OnDestroy {

  @ViewChild('canvas') canvasRef!: ElementRef<HTMLCanvasElement>;
  private ctx!: CanvasRenderingContext2D;
  private animationId!: number;

  // private gameLoopSubscription!: Subscription;

  playerStore = inject(PlayerStore);
  gameStore = inject(GameStore);
  gameHubManager = inject(GameHubManagerService);
  playerSyncService = inject(PlayerSyncService);

  private collisionService = inject(CollisionService);
  private renderingService = inject(RenderingService);
  private gameStateService = inject(GameStateService);
  private inputHandlerService = inject(InputHandlerService);
  
  // Signal store access
  players = this.gameStore.players;
  position = this.playerStore.position;
  direction = this.playerStore.direction;
  status = this.playerStore.status;
  hearts = this.playerStore.hearts;
  score = this.playerStore.score;
  ammo = this.playerStore.ammo;
  currentPlayer = this.playerStore.currentPlayer;

  async ngOnInit() {
    try {
      await this.gameHubManager.initialize();
      await this.registerPlayer()

    } catch (error){
      console.error('Error initializing game connection:', error);
    }
  }

  private async registerPlayer() {
    const playerSessionId = this.generateSessionId();
    this.playerStore.updatePlayer({
      sessionId: playerSessionId,
      username: `Guest${playerSessionId}`
    });

    // const currentPlayerData = {
    //     sessionId: playerSessionId,
    //     position: this.position(),
    //     direction: this.direction(),
    //     username: `Guest${playerSessionId}`,
    //     status: this.status(),
    //     hearts: this.hearts(),
    //     score: this.score(),
    //     ammo: this.ammo(),
    //     connectionId: ''
    // };
    await this.gameHubManager.registerPlayer(this.currentPlayer());
    this.gameStore.setCurrentPlayerId(playerSessionId);
  }

  ngAfterViewInit(): void {
    this.ctx = this.canvasRef.nativeElement.getContext('2d')!;
    this.setupControls();
    this.gameLoop();
  }

  ngOnDestroy(): void {
    cancelAnimationFrame(this.animationId);
    this.inputHandlerService.destroy();

  }

  private setupControls() {
    this.inputHandlerService.onMove((dx, dy, dir) => this.movePlayer(dx, dy, dir));
    this.inputHandlerService.onShoot(() => this.shoot());
    this.inputHandlerService.setupControls();
  }

  private async movePlayer(dx: number, dy: number, dir: PlayerDirection) {
    const currentPosition = this.position();
    const newX = Math.max(30, Math.min(770, currentPosition.x + dx));
    const newY = Math.max(30, Math.min(570, currentPosition.y+ dy));
    
    // Verify obstacles collisions
    if (!this.checkPlayerCollision(newX, newY)) {
      this.playerStore.updatePosition({x: newX, y: newY});
      this.playerStore.updateDirection(dir);
      await this.playerSyncService.syncPlayerPosition();
    }
  }

  private async shoot(){

    if (this.playerStore.shoot()) {
      const currentPosition = this.position();
      const bullet = this.gameStateService.addBullet(currentPosition.x, currentPosition.y, this.direction());
      await this.playerSyncService.syncPlayerState();
      
      this.gameHubManager.playerShoot(
        this.gameStore.currentPlayerId(),
        bullet
      );
    }
  }

  private checkPlayerCollision(x: number, y: number): boolean {
    const playerBox = { x, y, width: 30, height: 30 };
    return this.collisionService.checkCollision(
      playerBox,
      this.gameStateService.obstacles,
      this.gameStateService.enemies
    );
  }

  private gameLoop() {
    this.update();
    this.render();
    this.animationId = requestAnimationFrame(() => this.gameLoop());
  }

  private update() {
   // Update bullets position
    this.gameStateService.updateBulletsPosition();
    
    // Check bullet collisions
    for (let i = this.gameStateService.bullets.length - 1; i >= 0; i--) {
      const bullet = this.gameStateService.bullets[i];
      const bulletBox = { 
        x: bullet.x - 5, 
        y: bullet.y - 5, 
        width: 10, 
        height: 10 
      };
      
      if (this.checkBulletCollision(bulletBox, i)) {
        this.gameStateService.removeBullet(i);
      }
    }
  }

  private checkBulletCollision(
    bulletBox: {x: number; y: number; width: number; height: number}, 
    bulletIndex: number
  ): boolean {
    // Check collision with obstacles
    for (let i = this.gameStateService.obstacles.length - 1; i >= 0; i--) {
      const obstacle = this.gameStateService.obstacles[i];
      const obstacleBox = {x: obstacle.x, y: obstacle.y, width: 40, height: 40};
      
      if (this.collisionService.isColliding(bulletBox, obstacleBox)) {
        this.gameStateService.removeObstacle(i);
        this.playerStore.incrementScore(50);
        this.playerSyncService.syncPlayerState();
        return true;
      }
    }

    // Check collision with enemies
    for (let i = this.gameStateService.enemies.length - 1; i >= 0; i--) {
      const enemy = this.gameStateService.enemies[i];
      const enemyBox = {x: enemy.x, y: enemy.y, width: 40, height: 40};
      
      if (this.collisionService.isColliding(bulletBox, enemyBox)) {
        this.gameStateService.removeEnemy(i);
        this.playerStore.incrementScore(100);
        this.playerSyncService.syncPlayerState();
        return true;
      }
    }
    return false;
  }

  private render(): void {
    const canvas = this.canvasRef.nativeElement;
    const playerPosition = this.position();
    
    this.renderingService.clearCanvas(this.ctx, canvas);
    this.renderingService.drawBackground(this.ctx, canvas);
    this.renderingService.drawObstacles(this.ctx, this.gameStateService.obstacles);
    this.renderingService.drawEnemies(this.ctx, this.gameStateService.enemies);
    this.renderingService.drawBullets(this.ctx, this.gameStateService.bullets);
    this.renderingService.drawTank(this.ctx, playerPosition.x, playerPosition.y, this.direction());
  }

  getHearts(hearths: number): number[] {
    return Array(5).fill(0).map((_, i) => i < hearths ? 1:0); 
  }

  private generateSessionId(): string {
    return Math.random().toString(36).substring(2) + Date.now().toString(36);
  }
}
