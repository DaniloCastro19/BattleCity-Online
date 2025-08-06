import { Component, OnDestroy, OnInit, signal } from '@angular/core';
import { FormControl, FormGroup, FormsModule, ReactiveFormsModule, Validators } from '@angular/forms';
import { AsyncPipe } from '@angular/common';
import { Router } from '@angular/router';
import { AppState } from '../../core/store/app.state';
import { Store } from '@ngrx/store';
import { connectToGameHub, sendChatMessage, joinGame} from '../../core/store/game/game.actions';
import { selectAllGamePlayers, selectGameJoined } from '../../core/store/game/game.selectors';
import { map, Observable, Subscription, take } from 'rxjs';
import { Player } from '../../core/models/player.model';
import { ChatMessage } from '../../core/models/chat-message.model';
import { CreateRoom, Room } from '../../core/models/room-model';
import { WaitingRoomService } from '../../core/services/waiting-room/waiting-room.service';
import { HttpErrorResponse } from '@angular/common/http';
import { AuthService } from '../../core/services/auth/auth.service';

@Component({
  selector: 'app-waiting-room',
  imports: [FormsModule, AsyncPipe, ReactiveFormsModule],
  templateUrl: './waiting-room.component.html',
  styleUrl: './waiting-room.component.scss'
})
export class WaitingRoomComponent implements OnInit{

  rooms$!:Observable<any[]>;
  newRoomName: string = '';
  maxPlayers: number = 4;
  errorMessage: string = '';

  // Pagination variables
  currentPage: number = 1;
  pageSize: number = 10;
  totalCount: number = 0;
  totalPages: number = 0;

  constructor(private roomService: WaitingRoomService, private router: Router, private authService: AuthService) {

  }

  ngOnInit(): void {
    this.loadRooms();
    console.log(this.rooms$);
  }



  loadRooms(): void {
    this.rooms$ = this.roomService.getRooms(this.currentPage, this.pageSize).pipe(
      map( response => {
        this.totalCount = response.totalCount;
        this.totalPages = response.totalPages
        console.log(response.rooms);
        
        return response.rooms;
      })
    );
  }

  goToPage(page: number): void {
    if (page < 1 || page > this.totalPages) return;
    this.currentPage = page;
    this.loadRooms();
  }

  nextPage(): void {
    if (this.currentPage < this.totalPages){
      this.currentPage++;
      this.loadRooms();
    }
  }

  prevPage(): void {
    if (this.currentPage > 1){
      this.currentPage--;
      this.loadRooms();
    }
  }

  createRoom(): void {
    if (!this.newRoomName.trim()) return;
    
    const newRoom:CreateRoom = {
      name:this.newRoomName,
      maxPlayers: this.maxPlayers
    };

    this.roomService.createRooms(newRoom).subscribe({
      next: () => {
        this.loadRooms();
        this.newRoomName = '';
      },
      error: (error) => {
        this.handleError(error);
      }
    });
  }

  joinRoom(roomId: string): void {

    console.log(roomId);
    this.roomService.joinRoom(roomId).subscribe({
      next: () => {
        this.router.navigateByUrl("/game");
      },
      error: (error) => {
        this.handleError(error);
      }
    });
  }


  private handleError(error: HttpErrorResponse): void {
    if (error.status === 409) {
      if (error.error === 'Room is full') {
        this.errorMessage = 'Room is full';
      } else if (error.error === 'User Already exist') {
        this.errorMessage = 'User Already exist';
      } else {
        this.errorMessage = 'Conflict: ' + error.error;
      }
    } else if (error.status === 401) {
      this.errorMessage = 'Not Authorized. Please log in.';
      this.authService.logout();
    } 
    // Hidde message
    setTimeout(() => this.errorMessage = '', 5000);
  }
}
