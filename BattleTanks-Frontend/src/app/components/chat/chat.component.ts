import { Component, inject, OnInit } from '@angular/core';
import { ChatService } from '../../core/services/chat/chat.service';
import { Subscription } from 'rxjs';

@Component({
  selector: 'app-chat',
  imports: [],
  templateUrl: './chat.component.html',
  styleUrl: './chat.component.scss'
})
export class ChatComponent implements OnInit {
  private chatService = inject(ChatService);
  message = '';
  messages: any[] = [];
  isConnected = false;
  history$ = this.chatService.getHistory();

  private subscriptions: Subscription[] = [];

  ngOnInit(): void {
    this.subscriptions.push(
      this.chatService.connectionStatus.subscribe(connected => {
        this.isConnected = connected;
        console.log('Estado de conexión: ', connected);
      })
    );
  }

}
