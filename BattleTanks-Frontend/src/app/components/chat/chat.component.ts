import { Component, inject, OnDestroy, OnInit } from '@angular/core';
import { ChatService } from '../../core/services/chat/chat.service';
import { Subscription } from 'rxjs';
import { FormsModule } from "@angular/forms";
import { ChatMessage } from '../../core/models/chat-message.model';

@Component({
  selector: 'app-chat',
  imports: [FormsModule],
  templateUrl: './chat.component.html',
  styleUrl: './chat.component.scss'
})
export class ChatComponent implements OnInit, OnDestroy{
  
  private subscriptions: Subscription[] = [];

  currentTopic = 'chat/general';
  newMessage = '';
  filteredMessages: ChatMessage[] = [];

  constructor(private chatService: ChatService){
    
  }


  ngOnInit(): void {
    this.subscriptions.push(
      this.chatService.getNewMessage().subscribe(message => {
        if (message.topic === this.currentTopic){
          this.filteredMessages = [...this.filteredMessages, message]
        }
      })
    );

    this.subscriptions.push(
      this.chatService.getHistory().subscribe(history => {
        this.filteredMessages = history.filter(msg => msg.topic === this.currentTopic);
      })
    );

    this.filteredMessages = this.chatService.getHistoryByTopic(this.currentTopic);
  }

  changeTopic(): void {
    this.filteredMessages = this.chatService.getHistoryByTopic(this.currentTopic);
  }

  send(): void {
    if (this.newMessage.trim()){
      this.chatService.sendMessage(this.currentTopic, this.newMessage);
      this.newMessage = '';
    }
  }

  clearHistory(): void {
    this.chatService.clearHistory();
  }

  ngOnDestroy(): void {
    this.subscriptions.forEach(sub => sub.unsubscribe());
  }

}
