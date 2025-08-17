import { Component, inject, input, OnDestroy, OnInit, signal } from '@angular/core';
import { ChatService } from '../../core/services/chat/chat.service';
import { Subscription } from 'rxjs';
import { FormsModule } from "@angular/forms";
import { ChatMessage } from '../../core/models/chat-message.model';
import { ChatStore } from '../../core/store/chat/chat.store';
import { AuthService } from '../../core/services/auth/auth.service';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-chat',
  imports: [FormsModule, CommonModule],
  templateUrl: './chat.component.html',
  styleUrl: './chat.component.scss'
})
export class ChatComponent implements OnInit, OnDestroy{
  private chatStore = inject(ChatStore);
  private subscriptions: Subscription[] = [];

  currentTopic = this.chatStore.currentTopic;
  availableTopics = this.chatStore.availableTopics;
  filteredMessages = this.chatStore.filteredMessages;
  
  newMessage = '';
  currentUser!:string;

  constructor(private chatService: ChatService, private authService: AuthService){
    this.currentUser = this.authService.currentUserValue?.username || 'Guest';  
  }

  ngOnInit(): void {
    this.subscriptions.push(
      this.chatService.getNewMessage().subscribe(message => {
        this.chatStore.addMessage(message);
      })
    );
  }

  send(): void {
    if(this.newMessage.trim()){
      
      const outgoingMessage: ChatMessage = {
        topic: this.currentTopic(),
        message: this.newMessage,
        timestamp: new Date(),
        direction: 'Outgoing',
        sender: this.currentUser
      };
      this.chatStore.addMessage(outgoingMessage);
      
      this.chatService.sendMessage(this.currentTopic(), this.newMessage);
      
      this.newMessage = '';
    }

  }

  clearHistory(): void {
    this.chatStore.clearMessages();
  }

  ngOnDestroy(): void {
    this.subscriptions.forEach(sub => sub.unsubscribe());
  }
}
