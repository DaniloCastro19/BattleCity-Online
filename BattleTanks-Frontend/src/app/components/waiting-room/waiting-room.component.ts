import { Component, OnInit, signal } from '@angular/core';
import { GameSignalRService } from '../../core/services/signalR/game-signal-r.service';
import { FormsModule } from '@angular/forms';
import { AsyncPipe } from '@angular/common';
import { Router } from '@angular/router';

@Component({
  selector: 'app-waiting-room',
  imports: [FormsModule, AsyncPipe],
  templateUrl: './waiting-room.component.html',
  styleUrl: './waiting-room.component.scss'
})
export class WaitingRoomComponent implements OnInit{
  name = '';
  newMessage =  '';
  chatMessages: Array<{name:string, message: string }> = [];
  players: string[] = [];
  joined = signal(false);
  router:Router = new Router();

  constructor(public gameHub: GameSignalRService) {
  }

  ngOnInit(): void {
    this.gameHub.connect();
    this.gameHub.players$.subscribe(player => {
      this.players = player;
    });
    
    this.gameHub.chats$.subscribe(message => {
      if(this.joined()){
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
    this.gameHub.joinGame(this.name.trim());
    this.joined.set(true);
  }

  startGame(): void{
    if (this.players.length > 0){
      this.router.navigateByUrl('/game')

    }else{
        console.log("At least one player must join to session to start the game.");
    }
  }
}
