import { Injectable } from '@angular/core';
import { HubConnection, HubConnectionBuilder } from '@microsoft/signalr';
import { BehaviorSubject, Subject } from 'rxjs';
import { environment } from '../../../../environments/environment.development';

@Injectable({
  providedIn: 'root'
})
export class GameSignalRService {
  private hub: HubConnection;
  private moveSubject = new Subject<{name:string; x:number; y:number}>
  private chatSubject = new Subject<{name:string; message:string}>
  private playersSubject = new BehaviorSubject<string[]>([]);
  
  public players$ = this.playersSubject.asObservable();
  public moves$ = this.moveSubject.asObservable();
  public chats$ = this.chatSubject.asObservable();

  constructor() {
    this.hub = new HubConnectionBuilder()
      .withUrl(`${environment.API_URL}/gamehub`)
      .build();

    this.hub.on('PlayersUpdated', (players:string[]) => {
      console.log('Players connected: ', players);
      this.playersSubject.next(players);
    });
    
    this.hub.on('PlayerMoved', (name, x, y) => {
      console.log('Moved received', {name, x, y});
      this.moveSubject.next({name, x, y});
    });
    
    this.hub.on('ChatMessageReceived', (name,message) => {
      console.log('Chat received', {name, message});
      this.chatSubject.next({name, message});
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


  async sendPlayerMove(name:string, x:number, y:number): Promise<void> {
    try {
      await this.hub.invoke('PlayerMove', name, x, y);
    } catch (error) {
      console.error('Error sending player move', error);
      throw error;
    }
  }

  async sendChatMessage(name:string, message:string): Promise<void> {
    try {
      await this.hub.invoke('SendChatMessage', name, message );
    } catch (error) {
      console.error('Error sending chat message ', error);
      throw error;
    }
  }

  async joinGame(name:string) {
    try {
      await this.hub.invoke('JoinGame', name);
    } catch (error) {
      console.error('Error joining player', error);
      throw error;
    }
  }
}
