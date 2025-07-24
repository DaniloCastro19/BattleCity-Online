import { Injectable } from '@angular/core';
import { HubConnection, HubConnectionBuilder } from '@microsoft/signalr';
import { BehaviorSubject, Subject } from 'rxjs';
import { environment } from '../../../../environments/environment.development';
import { Player } from '../../models/player.model';

@Injectable({
  providedIn: 'root'
})
export class GameSignalRService {
  private hub: HubConnection;
  private playerRegisteredSubject = new Subject<Player>();
  private playerStateUpdatedSubject = new Subject<Player>();
  private bulletFiredSubject = new Subject<{sessionId: string, bullet: any}>();
  private collisionSubject = new Subject<{shooterId: string, targetId: string}>();
  private playerDisconnectedSubject = new Subject<string>();
  private currentPlayersSubject = new BehaviorSubject<Player[]>([]);

  
  public playerRegistered$ = this.playerRegisteredSubject.asObservable();
  public playerStateUpdated$ = this.playerStateUpdatedSubject.asObservable();
  public bulletFired$ = this.bulletFiredSubject.asObservable();
  public collisionOccurred$ = this.collisionSubject.asObservable();
  public playerDisconnected$ = this.playerDisconnectedSubject.asObservable();
  public currentPlayers$ = this.currentPlayersSubject.asObservable();

  constructor() {
    this.hub = new HubConnectionBuilder()
      .withUrl(`${environment.API_URL}/gamehub`)
      .build();

    this.hub.on('PlayerRegistered', (player: Player) => {
      this.playerRegisteredSubject.next(player);
    });
    
    this.hub.on('PlayerStateUpdated', (player: Player) => {
      this.playerStateUpdatedSubject.next(player);
    });
    
    this.hub.on('BulletFired', (sessionId: string, bullet: any) => {
      this.bulletFiredSubject.next({sessionId, bullet});
    });
    this.hub.on('CollisionOccurred', (shooterId: string, targetId: string) => {
      this.collisionSubject.next({shooterId, targetId});
    });
    this.hub.on('PlayerDisconnected', (sessionId: string) => {
      this.playerDisconnectedSubject.next(sessionId);
    });
    this.hub.on('CurrentPlayers', (players: Player[]) => {
      this.currentPlayersSubject.next(players);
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

  async updatePlayerState(player: Player): Promise<void> {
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
