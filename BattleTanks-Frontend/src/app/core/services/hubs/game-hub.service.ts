import { Injectable } from '@angular/core';
import { HubConnection, HubConnectionBuilder } from '@microsoft/signalr';
import { BehaviorSubject, Subject } from 'rxjs';
import { environment } from '../../../../environments/environment.development';
import { Player } from '../../models/player.model';

@Injectable({
  providedIn: 'root'
})
export class GameHubService {
  private hub: HubConnection;
  public playerRegistered$ = new Subject<Player>();
  public playerStateUpdated$ =new Subject<Player>();
  public bulletFired$ =  new Subject<{sessionId: string, bullet: any}>();
  public collisionOccurred$ = new Subject<{shooterId: string, targetId: string}>();
  public currentPlayers$ = new Subject<Player[]>();

  constructor() {
    this.hub = new HubConnectionBuilder()
      .withUrl(`${environment.API_URL}/gamehub`)
      .build();

      this.setupListeners();

  }
  setupListeners() {
    
    this.hub.on('PlayerRegistered', (player: Player) => {
      this.playerRegistered$.next(player);
    });
    
    this.hub.on('PlayerStateUpdated', (player: Player) => {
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
  }

  async connect(): Promise<void> {
    if (this.hub.state !== 'Connected'){
      try {
        await this.hub.start();
        console.log('GameHub connected');
      } catch (error) {
        console.error('SignalR connection error: ', error);
        throw error;
      }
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
}
