import { Component, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Store } from '@ngrx/store';
import { AppState } from '../../core/store/app.state';

import { Observable } from 'rxjs';
import { Player } from '../../core/models/player.model';

@Component({
  selector: 'app-player',
  imports: [FormsModule],
  templateUrl: './player.component.html',
  styleUrl: './player.component.scss'
})

export class PlayerComponent implements OnInit{

  name:string = '';
  health:number = 100;
  x:number= 100;
  y:number = 100; 

  constructor(private store: Store<AppState>) {
  }

  ngOnInit(): void {
  }

  sendPlayerStatusToServer(): void{

  }
}
