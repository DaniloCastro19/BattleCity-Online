import { Component, OnInit } from '@angular/core';
import { GameSignalRService } from '../../core/services/signalR/game-signal-r.service';
import { FormsModule } from '@angular/forms';

@Component({
  selector: 'app-waiting-room',
  imports: [FormsModule],
  templateUrl: './waiting-room.component.html',
  styleUrl: './waiting-room.component.scss'
})
export class WaitingRoomComponent implements OnInit{
  chatMessages: Array<{name:string, message: string }> = [];
  newMessage = '';
  playerName = 'Player1';

  constructor(private gameHub: GameSignalRService) {}

  ngOnInit(): void {
    this.gameHub.connect();
    
    this.gameHub.chats$.subscribe(message => {
      this.chatMessages.push(message)
    });
  }

  sendChat(){
    this.gameHub.sendChatMessage(this.playerName, this.newMessage);
    this.newMessage
  }
  
}
