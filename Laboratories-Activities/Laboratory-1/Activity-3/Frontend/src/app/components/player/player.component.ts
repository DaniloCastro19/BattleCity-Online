import { Component, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Store } from '@ngrx/store';
import { AppState } from '../../core/store/app.state';
import {
  connectSignalR,
  sendplayerStatus,
} from '../../core/store/player.actions';
import { selectAllPlayers } from '../../core/store/player.selector';
import { Observable } from 'rxjs';
import { Player } from '../../core/models/player.model';
import { AsyncPipe } from '@angular/common';

@Component({
  selector: 'app-player',
  imports: [FormsModule, AsyncPipe],
  templateUrl: './player.component.html',
  styleUrl: './player.component.scss'
})

export class PlayerComponent implements OnInit{

  name:string = '';
  health:number = 100;
  x:number= 100;
  y:number = 100; 
  players$!: Observable<Player[]>;

  constructor(private store: Store<AppState>) {
    this.players$ = this.store.select(selectAllPlayers);
  }

  ngOnInit(): void {
    this.store.dispatch(connectSignalR());
  }

  sendPlayerStatusToServer(): void{
    this.store.dispatch(sendplayerStatus({
      name: this.name,
      health: this.health,
      x: this.x,
      y: this.y,
    }));
  }
}
