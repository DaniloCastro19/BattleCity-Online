import { Component, OnDestroy, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ChatComponent } from '../chat/chat.component';
import { Room } from '../../core/models/room-model';
import { interval, Subscription } from 'rxjs';
import { ActivatedRoute, Router } from '@angular/router';
import { RoomService } from '../../core/services/rooms/room.service';
import { AuthService } from '../../core/services/auth/auth.service';

@Component({
  selector: 'app-waiting-room',
  imports: [FormsModule, ChatComponent],
  templateUrl: './waiting-room.component.html',
  styleUrl: './waiting-room.component.scss'
})
export class WaitingRoomComponent implements OnInit, OnDestroy{

  roomId: string = '';
  room: Room | null = null;
  currentUser: any;
  isHost: boolean = false;
  private roomSubscription: Subscription | null = null;
  // private realTimeSubscription: Subscription | null = null;

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private roomService: RoomService,
    private authService: AuthService,
    // private realTimeService: RealTimeService
  ) {}

  ngOnInit(): void {
    this.roomId = this.route.snapshot.paramMap.get('id') || '';
    this.currentUser = {
      username: this.authService.getUsername(),
      // userId: this.authService.getUserId()
    };

    this.loadRoomDetails();
    // this.setupRealTimeUpdates();
    
    // Poll for room updates every 5 seconds
    this.roomSubscription = interval(5000).subscribe(() => {
      this.loadRoomDetails();
    });
  }

  loadRoomDetails(): void {
    this.roomService.getRoomDetails(this.roomId).subscribe({
      next: (details) => {
        console.log("Room details loaded successfully");
        
        this.room = details;
        this.isHost = this.currentUser.username === details.hostName;
        
        // Redirect if game has started
        if (details.status === 'Started') {
          this.router.navigate(['/game']);
        }
      },
      error: (error) => {
        console.error('Error loading room details:', error);
        this.router.navigate(['/lobby']);
      }
    });
  }

  leaveRoom(): void {
    this.roomService.leaveRoom(this.roomId).subscribe({
      next: () => {
        console.log("room leaved");

        this.router.navigate(['/lobby']);
      },
      error: (error) => {
        console.error('Error leaving room:', error);
      }
    });
  }

  startGame(): void {
    this.roomService.startGame(this.roomId).subscribe({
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
    // if (this.realTimeSubscription) {
    //   this.realTimeSubscription.unsubscribe();
    // }
  }

}
