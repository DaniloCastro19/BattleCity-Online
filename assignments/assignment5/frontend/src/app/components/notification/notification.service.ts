import { Injectable } from '@angular/core';
import { Socket , io} from 'socket.io-client';
import { environment } from '../../../environments/environment.development';

@Injectable({
  providedIn: 'root'
})
export class NotificationService {

  private socket!: Socket;
  private notifications: any[] = [];
  constructor() {
    this.socket = io(environment.apiUrl);

    // Listen to nwe notifications
    this.socket.on('notification', (notification) => {
      console.log("New notification");
      this.notifications.unshift(notification);
      alert(notification.message);
    });

    // Get initial hsitory
    this.socket.on('history', (history) => {
      console.log("History received");
      this.notifications = history.reverse();
    });
  }

  getNotifications() {
    return this.notifications;
  }

}
