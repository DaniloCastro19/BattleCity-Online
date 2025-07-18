import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { webSocket, WebSocketSubject } from 'rxjs/webSocket';

@Injectable({
  providedIn: 'root'
})
export class GameService {
  private socket$: WebSocketSubject<any>;

  constructor(){
    this.socket$ = webSocket('http://localhost:5074/game');
  }

  connect(): Observable<any>{
    return this.socket$.asObservable();
  }

  sendPlayerMove(position: {x:number; y:number}){
    this.socket$.next({type: 'playerMove', position})
  }

}
