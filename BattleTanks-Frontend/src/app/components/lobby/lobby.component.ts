import { Component, inject, OnDestroy, OnInit } from '@angular/core';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { AsyncPipe } from '@angular/common';
import { Router } from '@angular/router';
import { interval, map, Observable, Subscription} from 'rxjs';
import { CreateRoom } from '../../core/models/room-model';
import { LobbyService } from '../../core/services/lobby/lobby.service';
import { HttpErrorResponse } from '@angular/common/http';
import { AuthService } from '../../core/services/auth/auth.service';
import { MatchCoordinationService } from '../../core/services/hubs/match-coordination.service';
import { LobbyStore } from '../../core/store/lobby/lobby.store';

@Component({
  selector: 'app-waiting-room',
  imports: [FormsModule, AsyncPipe, ReactiveFormsModule],
  templateUrl: './lobby.component.html',
  styleUrl: './lobby.component.scss'
})
export class LobbyComponent implements OnInit, OnDestroy{

  newRoomName: string = '';
  maxPlayers: number = 4;
  errorMessage: string = '';

  private subscriptions: Subscription = new Subscription();
  private lobbyStore = inject(LobbyStore);
  private lobbyService = inject(LobbyService);

  // Pagination reactve variables
  rooms = this.lobbyStore.rooms; 
  currentPage = this.lobbyStore.currentPage;
  pageSize = this.lobbyStore.pageSize;
  totalCount = this.lobbyStore.totalCount;
  totalPages = this.lobbyStore.totalPages;
  loading = this.lobbyStore.loading;
  hasNextPage = this.lobbyStore.hasNextPage;
  hasPrevPage = this.lobbyStore.hasPrevPage;
  paginationInfo = this.lobbyStore.paginationInfo;

  

  constructor(
    private router: Router, 
    public authService: AuthService,
    private matchCoordinationService: MatchCoordinationService
  ) {

  }

  ngOnInit(): void {
    this.subscriptions.add(
      interval(5000).subscribe(() => {
        this.loadRooms();
    }));
  }

  ngOnDestroy(): void {
    if (this.subscriptions) {
      this.subscriptions.unsubscribe();
    }
  }

  loadRooms(): void {
    this.subscriptions.add(
      this.lobbyService.getRooms(this.currentPage(), this.pageSize()).subscribe()
    );
  }

  goToPage(page: number): void {
    if (page < 1 || page > this.totalPages()) return;
    this.lobbyStore.setPage(page);
    this.loadRooms();
  }

  nextPage(): void {
    if (this.currentPage() < this.totalPages()){
      this.goToPage(this.currentPage() + 1);
    }
  }

  prevPage(): void {
    if (this.currentPage() > 1){
      this.goToPage(this.currentPage() - 1)
    }
  }

  onPageSizeChange(newSize: number): void {
  this.lobbyStore.setPageSize(newSize);
  this.lobbyStore.setPage(1);
  this.loadRooms();
}

  createRoom(): void {
    if (!this.newRoomName.trim()) return;
    
    const newRoom:CreateRoom = {
      name:this.newRoomName,
      maxPlayers: this.maxPlayers
    };

    this.lobbyService.createRooms(newRoom).subscribe({
      next: (response) => {
        this.matchCoordinationService.joinRoom(response.roomId);
        this.router.navigate(["/room", response.roomId])
        this.loadRooms();
      },
      error: (error) => {
        this.handleError(error);
      }
    });
  }

  joinRoom(roomId: string): void {

    console.log(roomId);
    this.lobbyService.joinRoom(roomId).subscribe({
      next: () => {
        this.matchCoordinationService.joinRoom(roomId);
        this.router.navigate(["/room", roomId]);
      },
      error: (error) => {
        this.handleError(error);
        console.error('Failed to join room:', error);
        return;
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
