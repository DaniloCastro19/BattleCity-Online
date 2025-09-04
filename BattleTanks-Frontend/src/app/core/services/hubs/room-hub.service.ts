import { Injectable } from '@angular/core';
import { HubConnection, HubConnectionBuilder } from '@microsoft/signalr';
import { Subject } from 'rxjs';
import { environment } from '../../../../environments/environment.development';

@Injectable({
  providedIn: 'root'
})
export class RoomHubService {

  private hub: HubConnection;

  public gameStarted$ = new Subject<string>();
  public redirectToGame$ = new Subject<string>();
  public playerJoined$ = new Subject<string>();
  public playerLeft$ = new Subject<string>();

  constructor() { 
    this.hub = new HubConnectionBuilder()
      .withUrl(`${environment.API_URL}/roomHub`)
      .build();
    this.setUpListeners();
  }

  private setUpListeners() {
    this.hub.on('GameStarted', (matchId: string) => {
      this.gameStarted$.next(matchId);
    });

    this.hub.on('PlayerJoined', (connectionId: string) => {
      this.playerJoined$.next(connectionId);
    });

    this.hub.on('PlayerLeft', (connectionId: string) => {
      this.playerLeft$.next(connectionId);
    });
  }

  async connect(): Promise<void> {
    if (this.hub.state !== 'Connected'){
      try {
        await this.hub.start();
        console.log('Connected to RoomHub');
      } catch (error) {
        console.error('Roomhub connection error: ', error);
        throw error;
      }
    }
  }

  async joinRoom(roomId: string): Promise<void> {
    try {
      await this.hub.invoke('JoinRoom', roomId);     
    } catch (error) {
      console.error('Joining room error: ', error);
      throw error;
    }
  }


  async leaveRoom(roomId: string): Promise<void> {
    try {
      await this.hub.invoke('LeaveRoom', roomId);     
    } catch (error) {
      console.error('Leaving room error: ', error);
      throw error;
    }
  }

  async startGame(roomId: string): Promise<void> {
    try {
      await this.hub.invoke('StartGame', roomId);     
    } catch (error) {
      console.error('Starting Game error: ', error);
      throw error;
    }
  }

  disconnect(): void {
    if (this.hub.state === 'Connected'){
      this.hub.stop();
    }
  }

}
