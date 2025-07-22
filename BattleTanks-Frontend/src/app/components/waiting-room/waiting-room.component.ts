import { Component, OnInit, signal } from '@angular/core';
import { FormControl, FormGroup, FormsModule, ReactiveFormsModule, Validators } from '@angular/forms';
import { AsyncPipe } from '@angular/common';
import { Router } from '@angular/router';
import { AppState } from '../../core/store/app.state';
import { Store } from '@ngrx/store';
import { connectToGameHub, sendChatMessage, joinGame} from '../../core/store/game/game.actions';
import { selectAllGamePlayers, selectGameJoined } from '../../core/store/game/game.selectors';
import { Observable, take } from 'rxjs';
import { Player } from '../../core/models/player.model';
import { ChatMessage } from '../../core/models/chat-message.model';

@Component({
  selector: 'app-waiting-room',
  imports: [FormsModule, AsyncPipe,ReactiveFormsModule],
  templateUrl: './waiting-room.component.html',
  styleUrl: './waiting-room.component.scss'
})
export class WaitingRoomComponent implements OnInit{
  playerForm: FormGroup;
  chatForm: FormGroup;
  name: FormControl;
  newMessage: FormControl;
  chatMessages$!: Observable<ChatMessage[]>;
  players$!: Observable<Player[]>;
  joined$!: Observable<any>;
  
  constructor(private store: Store<AppState>, private router: Router) {
    this.players$ = this.store.select(selectAllGamePlayers);
    this.chatMessages$ = this.store.select(state => state.game.chatMessages);
    this.joined$ = this.store.select(selectGameJoined);

    this.name = new FormControl('', Validators.required)
    this.playerForm = new FormGroup({
      name: this.name,
    });
    this.newMessage = new FormControl('', Validators.required)
    this.chatForm = new FormGroup({
      newMessage: this.newMessage,
    });


  }

  ngOnInit(): void {
    this.store.dispatch(connectToGameHub());
  }

  sendChat(){
    if (!this.joined$) return;
    this.store.dispatch(sendChatMessage({name: this.name.value, message: this.newMessage.value}));
    this.newMessage.setValue('');
  }
  
  joinGame(): void{
    this.store.dispatch(joinGame({name: this.name.value}));
  }

  startGame(): void{
    this.players$.pipe(take(1)).subscribe(players =>{
    if (players.length){
      this.router.navigateByUrl('/game')
    }else{
      console.warn("At least one player must join.");
    }
    })
  }
}
