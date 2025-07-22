import { Injectable } from '@angular/core';
import { HubConnection, HubConnectionBuilder} from '@microsoft/signalr';
import {environment} from '../../../../environments/environment.development'


@Injectable({
  providedIn: 'root'
})
export class PlayerSignalrService {
  private readonly hubConnection: HubConnection;

  constructor() {
    this.hubConnection = new HubConnectionBuilder()
      .withUrl(`${environment.API_URL}/playerhub`)
      .build();

  }
  
  getHubConnection(): HubConnection {
    return this.hubConnection;
  }
  
 async connect(): Promise<void> {
    if (this.hubConnection.state !== 'Connected'){
      try {
        await this.hubConnection.start();
        console.log('Connected to SignalR');
      } catch (error) {
        console.error('SignalR connection error: ', error);
        throw error;
      }
    }
  }

  async sendPlayerStatus(name:string, health:number, x:number, y:number): Promise<void> {
    try {
      await this.hubConnection.invoke('SendPlayerStatus', name, health, x, y);
    } catch (error) {
      console.error('Error sending player status', error);
      throw error;
    }
  }
}
