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
import { PlayerSyncService } from '../../core/services/player/player-sync.service';
import { MatchCoordinationService } from '../../core/services/hubs/match-coordination.service';
import { AuthService } from '../../core/services/auth/auth.service';
import { toObservable } from '@angular/core/rxjs-interop';

@Component({
  selector: 'app-game',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './game-canvas.component.html',
  styleUrl: './game-canvas.component.scss'

})

export class GameCanvasComponent implements AfterViewInit, OnDestroy {

  @ViewChild('canvas') canvasRef!: ElementRef<HTMLCanvasElement>;
  private ctx!: CanvasRenderingContext2D;
  private animationId!: number;

  // Services 
  private gameHubService = inject(GameHubService);
  private matchCoordinationService = inject(MatchCoordinationService);
  private playerSyncService = inject(PlayerSyncService);
  private collisionService = inject(CollisionService);
  private renderingService = inject(RenderingService);
  private gameStateService = inject(GameStateService);
  private inputHandlerService = inject(InputHandlerService);
  
  // Stores
  playerStore = inject(PlayerStore);
  gameStore = inject(GameStore);
  
  // Signal store access
  players = this.gameStore.players;
  position = this.playerStore.position;
  direction = this.playerStore.direction;
  status = this.playerStore.status;
  hearts = this.playerStore.hearts;
  score = this.playerStore.score;
  ammo = this.playerStore.ammo;
  currentPlayer = this.playerStore.currentPlayer;

  private sessionId = this.matchCoordinationService.getCurrentSessionId();
  private subscription: Subscription = new Subscription();
  private position$ = toObservable(this.playerStore.position);
  private direction$ = toObservable(this.playerStore.direction);

  constructor(private authService: AuthService){

  }

  ngAfterViewInit(): void {
    // this.initializeGameState();
    this.ctx = this.canvasRef.nativeElement.getContext('2d')!;
    this.setupControls();
    this.setupGameListeners();
    this.gameLoop();
  }

// THERE IS NO FUCKING DIFFERENCE

  // async initializeGameState() {
  //   try {
  //     await this.gameHubService.connect();

  //     const matchId = this.matchCoordinationService.getCurrentMatchId();
  //     const sessionId = this.matchCoordinationService.getCurrentSessionId();

  //     if (matchId && sessionId) {
  //         await this.gameHubService.joinMatch(matchId, sessionId);
          
  //         // Esperar a recibir el estado del juego
  //         await new Promise<void>((resolve) => {
  //             const subscription = this.gameHubService.gameStateReceived$.subscribe((players) => {
  //                 console.log('Received initial game state:', players);
  //                 this.gameStore.setPlayers(players);
                  
  //                 // Actualizar PlayerStore para el jugador actual
  //                 const currentPlayer = players.find((p: { sessionId: string; }) => p.sessionId === sessionId);
  //                 if (currentPlayer) {
  //                     this.playerStore.updatePlayer(currentPlayer);
  //                 }
                  
  //                 subscription.unsubscribe();
  //                 resolve();
  //             });
              
  //             // Timeout de seguridad
  //             setTimeout(() => resolve(), 5000);
  //         });
  //       }
  //   } catch (error) {
  //       console.error('Failed to initialize game state: ', error);
  //   }

  // }

  ngOnDestroy(): void {
    cancelAnimationFrame(this.animationId);
    this.inputHandlerService.destroy();
    this.subscription.unsubscribe();
  }

  setupGameListeners() {
    this.subscription.add(
      this.gameHubService.playerStateUpdated$.subscribe(player => {
        console.log("Players updated: ", player);
      })
    );

    this.subscription.add(
      this.gameHubService.obstaclesReceived$.subscribe(obstacles => {
        console.log("Obstacles received: ", obstacles);
      })
    );

    this.subscription.add(
      this.gameHubService.bulletFired$.subscribe(({ sessionId, bullet }) => {
        if (sessionId !== this.sessionId) {
        // Add bullet from another player
          this.gameStateService.addBullet(bullet.x, bullet.y, bullet.dir, sessionId);
        }
      })
    );

    this.subscription.add(
      this.gameHubService.gameStateReceived$.subscribe(players => {
        console.log("Received initial game state with players:", players);
        this.gameStore.setPlayers(players);
         this.syncLocalPlayerToGameStore();
      })
    );
    
    this.subscription.add(
      this.gameHubService.playerConnected$.subscribe(player => {
        console.log("New player connected:", player);
        this.gameStore.addPlayer(player);
      })
    );

    this.subscription.add(
      this.gameHubService.collisionOccurred$.subscribe(({ shooterId, targetId }) => {
        if (targetId === this.sessionId) {
          this.playerStore.takeDamage();
          this.syncLocalPlayerToGameStore()
          this.playerSyncService.syncPlayerState();
        }
      }))
      

      this.subscription.add(
        this.gameHubService.playerDisconnected$.subscribe(sessionId => {
          console.log("Player disconnected");
        })
      )

      this.subscription.add(
        this.position$.subscribe(() => {
          this.syncLocalPlayerToGameStore()
        })
      )
      this.subscription.add(
        this.direction$.subscribe(() => {
          this.syncLocalPlayerToGameStore()
        })
      )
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
        const newPosition = {x: newX, y: newY};
        this.playerStore.updatePosition(newPosition);
        this.playerStore.updateDirection(dir);
        await this.playerSyncService.syncPlayerPosition();

    }
  }

  private async shoot(){

    if (this.playerStore.shoot() && this.sessionId) {
      const currentPosition = this.position();
      const bullet = this.gameStateService.addBullet(
        currentPosition.x,
        currentPosition.y, 
        this.direction(),
        this.sessionId
      );
      this.syncLocalPlayerToGameStore()
      await this.playerSyncService.syncPlayerState();
      this.gameHubService.playerShoot(this.sessionId,bullet);
    }
  }

  private checkPlayerCollision(x: number, y: number): boolean {
    const playerBox = { x, y, width: 30, height: 30 };

    const obstacleCollision  = this.collisionService.checkCollisionWithObstacles(
      playerBox,
      this.gameStateService.obstacles,
    );
    
    const playerCollision = this.checkPlayerToPlayerCollision(playerBox);
    
    return obstacleCollision || playerCollision;
  }

  checkPlayerToPlayerCollision(playerBox: { x: number; y: number; width: number; height: number; }) {
    const allPlayers = this.gameStore.players();
    
    return allPlayers.some(otherPlayer => {
      if (otherPlayer.sessionId === this.sessionId) return false;
      
      const otherPlayerBox = {
        x: otherPlayer.position.x - 15,
        y: otherPlayer.position.y - 15,
        width: 30,
        height: 30
      };
      
      return this.collisionService.isColliding(playerBox, otherPlayerBox);
    });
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
      
      if (this.checkBulletCollision(bulletBox, i, bullet.sessionId )) {
        this.gameStateService.removeBullet(i);
      }
    }
  }

  private checkBulletCollision(
    bulletBox: {x: number; y: number; width: number; height: number}, 
    bulletIndex: number, shooterSessionId: string | undefined
  ): boolean {
    // Check collision with obstacles
    for (let i = this.gameStateService.obstacles.length - 1; i >= 0; i--) {
      const obstacle = this.gameStateService.obstacles[i];
      const obstacleBox = {x: obstacle.x, y: obstacle.y, width: obstacle.width, height: obstacle.height};
      
      if (this.collisionService.isColliding(bulletBox, obstacleBox)) {
        if (shooterSessionId === this.sessionId) {
          const matchId = this.matchCoordinationService.getCurrentMatchId();
          if (matchId) {
            this.gameHubService.reportObstacleDestroyed(matchId, i, this.sessionId!);

            this.playerStore.incrementScore(50);
            this.syncLocalPlayerToGameStore()
            this.playerSyncService.syncPlayerState(); 
          }
        }
        
        this.gameStateService.removeObstacle(i);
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
        this.syncLocalPlayerToGameStore()
        this.playerSyncService.syncPlayerState();
        return true;
      }
    }

    const allPlayers = this.gameStore.players();
    for (const player of allPlayers) {
      if (player.sessionId === shooterSessionId) continue; // To don't colide itself
      
      const playerBox = {
        x: player.position.x - 15,
        y: player.position.y - 15,
        width: 30,
        height: 30
      };
      
      if (this.collisionService.isColliding(bulletBox, playerBox)) {
        // Report to server
        if (shooterSessionId && player.sessionId) {
          this.gameHubService.reportGameCollision(shooterSessionId, player.sessionId);
        }
        return true;
      }
    }
    return false;
  }

  private syncLocalPlayerToGameStore(): void {
    if (!this.sessionId) return;

    const localPlayerState = {
      sessionId: this.sessionId,
      userId: this.authService.getUserId(),
      username: this.authService.getUsername(),
      matchId: this.matchCoordinationService.getCurrentMatchId(),
      position: this.position(),
      direction: this.direction(),
      hearts: this.hearts(),
      score: this.score(),
      ammo: this.ammo(),
      status: this.status()
    };

    console.log('Syncing local player to GameStore:', localPlayerState);
    this.gameStore.updatePlayer(localPlayerState);
  }

  private render(): void {
    const canvas = this.canvasRef.nativeElement;
    
    this.renderingService.clearCanvas(this.ctx, canvas);
    this.renderingService.drawBackground(this.ctx, canvas);
    this.renderingService.drawObstacles(this.ctx, this.gameStateService.obstacles);
    this.renderingService.drawBullets(this.ctx, this.gameStateService.bullets);
    
    const allPlayers = this.gameStore.players();
    console.log('=== RENDER DEBUG ===');
    console.log('Players to render:', allPlayers.length);
    // allPlayers.forEach(player =>{
    //   console.log("Player attemting to render: ", player);
    // })
    this.renderingService.drawAllPlayers(this.ctx, allPlayers, this.sessionId!);
  }

  getHearts(hearths: number): number[] {
    return Array(5).fill(0).map((_, i) => i < hearths ? 1:0); 
  }

}
