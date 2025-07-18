import { Component, OnInit, signal } from '@angular/core';
import { GameSignalRService } from '../../core/services/signalR/game-signal-r.service';
import { FormsModule } from '@angular/forms';
import { AsyncPipe } from '@angular/common';

@Component({
  selector: 'app-waiting-room',
  imports: [FormsModule, AsyncPipe],
  templateUrl: './waiting-room.component.html',
  styleUrl: './waiting-room.component.scss'
})
export class WaitingRoomComponent implements OnInit{
  name = '';
  chatMessages: Array<{name:string, message: string }> = [];
  newMessage =  '';
  joined = false;
  players$!: any;

  constructor(public gameHub: GameSignalRService) {
    this.players$ = this.gameHub.players$;
  }

  ngOnInit(): void {
    this.gameHub.connect();
    
    this.gameHub.chats$.subscribe(message => {
      if(this.joined){
        this.chatMessages.push(message);
      }
    });
  }

  sendChat(){
    if (!this.joined) return;
    this.gameHub.sendChatMessage(this.name, this.newMessage.trim());
    this.newMessage = "";
  }
  
  joinGame(): void{
    this.gameHub.joinGame(this.name.trim()).then(() => {
      this.joined = true;
    }).catch(err => console.error(err));
  }
}
