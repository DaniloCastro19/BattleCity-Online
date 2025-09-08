import {inject, Injectable } from '@angular/core';
import { HubConnection, HubConnectionBuilder } from '@microsoft/signalr';
import { BehaviorSubject, Subject, Subscription } from 'rxjs';
import { environment } from '../../../../environments/environment.development';
import { Player } from '../../models/player.model';
import { GameStore } from '../../store/game/game.store';
import { PlayerStore } from '../../store/player/player.state';

@Injectable({
  providedIn: 'root'
})
export class GameHubService {

  private hub: HubConnection;
  
  private gameStore = inject(GameStore);
  private playerStore = inject(PlayerStore);

  private subscriptions: Subscription[] = [];
  
  public playerRegistered$ = new Subject<Player>();
  public playerStateUpdated$ = new Subject<Player>();
  public bulletFired$ =  new Subject<{sessionId: string, bullet: any}>();
  public collisionOccurred$ = new Subject<{shooterId: string, targetId: string}>();
  public currentPlayers$ = new Subject<Player[]>();
  public joinedMatch$ = new Subject<string>();
  public matchEnded$ = new Subject<string>();
  public obstaclesReceived$ = new Subject<any[]>();
  public obstacleDestroyed$ = new Subject<{matchId: string, obstacleIndex: number, sessionId: string}>();
  public playerDisconnected$ = new Subject<string>();
  public connectionState$ = new BehaviorSubject<string>('Disconnected');
  public gameStateReceived$ = new Subject<any>();
  public playerConnected$ = new Subject<any>();

  constructor() {
    this.hub = new HubConnectionBuilder()
      .withUrl(`${environment.API_URL}/gamehub`)
      .build();

      this.setupHubListeners();
      this.setUpStoreListeners();
      this.monitorConection();
  }

  setupHubListeners() {
    

    this.hub.on('PlayerStateUpdated', (player: Player) => {
      console.log('PlayerStateUpdated received:', player.sessionId, player.position);
      this.playerStateUpdated$.next(player);
    });
    
    this.hub.on('BulletFired', (sessionId: string, bullet: any) => {
      this.bulletFired$ .next({sessionId, bullet});
    });
    
    this.hub.on('CollisionOccurred', (shooterId: string, targetId: string) => {
      this.collisionOccurred$.next({shooterId, targetId});
    });

    this.hub.on('CurrentPlayers', (players: Player[]) => {
      this.currentPlayers$.next(players);
    });

    this.hub.on('ReceiveObstacles', (obstacles: any[]) => {
      console.log('Received obstacles from hub:', obstacles);
      this.obstaclesReceived$.next(obstacles);
    });

   this.hub.on('ObstacleDestroyed',  (data: {matchId: string, obstacleIndex: number, sessionId: string}) => {
      this.obstacleDestroyed$.next(data);
    });

    this.hub.on('JoinedMatch', (matchId: string) => {
      this.joinedMatch$.next(matchId);
    });

    this.hub.on('MatchEnded', (matchId: string) => {
      this.matchEnded$.next(matchId);
    });

    this.hub.on('GameStateReceived', (players: Player[]) => {
      console.log('GameStateReceived with players:', players.length);
      this.gameStateReceived$.next(players);
    });

    this.hub.on('PlayerConnected', (player: Player) => {
      this.playerConnected$.next(player);
    });
    
    this.hub.on('PlayerRegistered', (player: Player) => {
      console.log('Hub received PlayerRegistered:', player);
      this.playerRegistered$.next(player);
    });

    this.hub.on('PlayerDisconnected', (sessionId: string) => {
      this.playerDisconnected$.next(sessionId);
    });

  }

  setUpStoreListeners() {

    this.subscriptions.push(
      this.playerRegistered$.subscribe(player => {
        console.log("Player registered: ", player);
        const existingPlayer = this.gameStore.players().find(p => p.sessionId === player.sessionId);
        if (!existingPlayer) {
          this.gameStore.addPlayer(player);
        } else {
          console.log('Player already exists in store, updating instead');
          this.gameStore.updatePlayer(player);
        }
      }),

    this.playerStateUpdated$.subscribe(player => {
      console.log("Player updated: ", player);
      this.gameStore.updatePlayer(player);

      // If its the current player, update PlayerStore
      if (player.sessionId === this.gameStore.currentPlayerId()){
        this.playerStore.updatePlayer(player);
      }
    }),

    this.bulletFired$.subscribe(data => {
      console.log("Bullet fired ", data);
    }),
    
    this.collisionOccurred$.subscribe(({shooterId, targetId})=> {
      console.log("Collision occurred", shooterId, targetId);
      this.gameStore.processCollision(shooterId, targetId);
    }),

    this.currentPlayers$.subscribe(players => {
      console.log("Current players received", players);
      this.gameStore.setPlayers(players);
    }),

    this.playerDisconnected$.subscribe(sessionId =>{
      console.log("Player disconnected", sessionId);
      this.gameStore.removePlayer(sessionId);
    })
    );
  }

  async requestGameState(matchId: string) {
    try { 
      await this.hub.invoke('RequestGameState', matchId);
    } catch (error) {
      console.error('Error requesting game state', error);
      throw error;
    }
  }

  private monitorConection(): void {
    this.hub.onreconnecting(() => {
      this.connectionState$.next('Reconnecting');
    });

    this.hub.onreconnected(() => {
      this.connectionState$.next('Connected');
    });

    this.hub.onclose(() => {
      this.connectionState$.next('Disconnected');
    });
  }

  async connect(): Promise<void> {
    if (this.hub.state !== 'Connected'){
      try {
        await this.hub.start();
        this.connectionState$.next('Connected');
        console.log('GameHub connected');
      } catch (error) {
        console.error('SignalR connection error: ', error);
        this.connectionState$.next('Disconnected');
        throw error;
      }
    }
  }

  
  async joinMatch(matchId:string, sessionId: string | null): Promise<void> {
    try {
      await this.hub.invoke('JoinMatch', matchId, sessionId);
    } catch (error) {
      console.error('Error Joining Match', error);
      throw error;
    }
  }

  async getMatchPlayers(matchId: string): Promise<Player[]> {
    try {
      return await this.hub.invoke('GetMatchPlayers', matchId);
    } catch (error) {
      console.error('Error getting match players', error);
      throw error;
    }
  }

  async registerPlayer(player: Player): Promise<void> {
    try {
      await this.hub.invoke('RegisterPlayer', player);
    } catch (error) {
      console.error('Error registering player', error);
      throw error;
    }
  }

  async requestObstacles(matchId: string){
    try {
        console.log("Requesting obstacles to hub");
        await this.hub.invoke('RequestObstacles', matchId);
    } catch (error) {
        console.error('Error requesting obstacles', error);
        throw error;
    }
  }

  async updatePlayerState(player: Partial<Player>): Promise<void> {
    try {
      await this.hub.invoke('UpdatePlayerState', player);
    } catch (error) {
      console.error('Error sending player update', error);
      throw error;
    }
  }

  async playerShoot(sessionId: string, bullet:any): Promise<void> {
    try {
      await this.hub.invoke('PlayerShoot', sessionId, bullet );
    } catch (error) {
      console.error('Error sending shoot event ', error);
      throw error;
    }
  }

  async reportGameCollision(shooterSessionId: string, targetSessionId: string): Promise<void> {
    try {
      await this.hub.invoke('ReportCollision', shooterSessionId, targetSessionId);
    } catch (error) {
      console.error('Error reporting collision', error);
      throw error;
    }
  }

  async reportObstacleDestroyed(matchId: string, obstacleIndex: number, sessionId: string): Promise<void> {
    try {
      await this.hub.invoke('ReportObstacleDestroyed', matchId, obstacleIndex, sessionId);
    } catch (error) {
      console.error('Error reporting obstacle destruction:', error);
    }
  }

  disconnect(): void {
    if (this.hub.state === 'Connected'){
      this.hub.stop();
      this.connectionState$.next('Disconnected');
    }
  }
}
