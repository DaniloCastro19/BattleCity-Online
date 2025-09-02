import { Component, inject, OnDestroy, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ChatComponent } from '../chat/chat.component';
import { Room } from '../../core/models/room-model';
import { interval, Subscription } from 'rxjs';
import { ActivatedRoute, Router } from '@angular/router';
import { RoomService } from '../../core/services/rooms/room.service';
import { AuthService } from '../../core/services/auth/auth.service';
import { WaitingRoomStore } from '../../core/store/room/waiting-room.store';
import { Player } from '../../core/models/player.model';

@Component({
  selector: 'app-waiting-room',
  imports: [FormsModule, ChatComponent],
  templateUrl: './waiting-room.component.html',
  styleUrl: './waiting-room.component.scss'
})
export class WaitingRoomComponent implements OnInit, OnDestroy{

  room: Room | null = null;
  currentUser: any;
  private roomSubscription: Subscription | null = null;
  private waitingRoomStore = inject(WaitingRoomStore);
  roomDetails = this.waitingRoomStore.roomDetails;
  isHost = this.waitingRoomStore.isHost;

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private roomService: RoomService,
    private authService: AuthService,
  ) {
    this.currentUser = {
      username: this.authService.getUsername(),
      userId: this.authService.getUserId()
    }
    this.waitingRoomStore.setUserId(this.currentUser.userId);
    console.log(`Host value on constructor: ${this.isHost}`);
  }

  ngOnInit(): void {
    const roomId = this.route.snapshot.paramMap.get('id') || '';
    if (!roomId){
      this.router.navigate(["/lobby"]);
      return;
    }
    this.loadRoomDetails(roomId);

    this.roomSubscription = interval(5000).subscribe(() => {
      this.loadRoomDetails(roomId);
    })
  }

  loadRoomDetails(roomId: string): void {
    this.roomService.getRoomDetails(roomId).subscribe({
      next: (details) => {
        console.log(details);
        this.waitingRoomStore.updateRoomDetails(details);
      },
      error: (error) => {
        console.error('Error loading room details:', error);
        this.router.navigate(['/lobby']);
      }
    });
  }

  leaveRoom(): void {
    const roomId = this.roomDetails()?.roomId;
    if (roomId){
      this.roomService.leaveRoom(roomId).subscribe({
        next: () => {
          console.log("room leaved");
          this.router.navigate(['/lobby']);
        },
        error: (error) => {
          console.error('Error leaving room:', error);
        }
      });
    }
  }

  startGame(): void {
    const roomId = this.roomDetails()?.roomId;
    this.roomService.startGame(roomId).subscribe({
      next: () => {
        // The real-time update will handle the navigation
      },
      error: (error) => {
        console.error('Error starting game:', error);
      }
    });
  }

  ngOnDestroy(): void {
    if (this.roomSubscription) {
      this.roomSubscription.unsubscribe();
    }
  }

}
