import { Component, inject, OnDestroy, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ChatComponent } from '../chat/chat.component';
import { Room } from '../../core/models/room-model';
import { interval, Subscription } from 'rxjs';
import { ActivatedRoute, Router } from '@angular/router';
import { RoomService } from '../../core/services/rooms/room.service';
import { AuthService } from '../../core/services/auth/auth.service';
import { WaitingRoomStore } from '../../core/store/room/waiting-room.store';
import { RoomHubService } from '../../core/services/hubs/room-hub.service';
import { MatchCoordinationService } from '../../core/services/hubs/match-coordination.service';

@Component({
  selector: 'app-waiting-room',
  imports: [FormsModule, ChatComponent],
  templateUrl: './waiting-room.component.html',
  styleUrl: './waiting-room.component.scss'
})
export class WaitingRoomComponent implements OnInit, OnDestroy{

  room: Room | null = null;
  roomId!: string;
  currentUser: any;
  private waitingRoomStore = inject(WaitingRoomStore);
  private coordinationService = inject(MatchCoordinationService);
  roomDetails = this.waitingRoomStore.roomDetails;
  isHost = this.waitingRoomStore.isHost;
  private subscriptions: Subscription = new Subscription();

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private roomService: RoomService,
    private roomHubService: RoomHubService,
    // private coordinationService: MatchCoordinationService,
    private authService: AuthService,
  ) {
    this.roomId = this.route.snapshot.paramMap.get('id') || '';
    this.currentUser = {
      username: this.authService.getUsername(),
      userId: this.authService.getUserId()
    }
    this.waitingRoomStore.setUserId(this.currentUser.userId);
    console.log(`Host value on constructor: ${this.isHost}`);
  }

  ngOnInit(): void {
    // this.joinRoom();
    this.setupListeners();
    this.loadRoomDetails(this.roomId);

    this.subscriptions = interval(5000).subscribe(() => {
      this.loadRoomDetails(this.roomId);
    });
  }

  // private async joinRoom(): Promise<void> {
  //   try {
  //     await this.coordinationService.joinRoom(this.roomId);
  //   } catch (error) {
  //     console.error('Failed to join room:', error);
  //     this.router.navigate(['/lobby']);
  //   }
  // }

  private setupListeners(): void {
    this.subscriptions.add(
      this.roomHubService.playerJoined$.subscribe(connectionId => {
        console.log('Player joined:', connectionId);
      })
    );

    this.subscriptions.add(
      this.roomHubService.playerLeft$.subscribe(connectionId => {
          console.log("Player left", connectionId);
        })
      );
    
    this.subscriptions.add(
        this.roomHubService.gameStarted$.subscribe(async matchId => {
          try {
            await new Promise(resolve => setTimeout(resolve, 1000));
            this.coordinationService.setCurrentMatchId(matchId);
            this.router.navigate(['/game', matchId]);

          } catch (error) {
            console.error("Error transitionin to game: ", error);
          }
        })
      );
  }

  startGame(): void {
    this.coordinationService.startGame();
  }


  loadRoomDetails(roomId: string): void {
    this.roomService.getRoomDetails(roomId).subscribe({
      next: (details) => {
        this.waitingRoomStore.updateRoomDetails(details);
      },
      error: (error) => {
        console.error('Error loading room details:', error);
        this.router.navigate(['/lobby']);
      }
    });
  }

  leaveRoom(): void {
    if (this.roomId){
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
  }

  ngOnDestroy(): void {
    if (this.subscriptions) {
      this.subscriptions.unsubscribe();
    }
    this.coordinationService.leaveRoom();
  }

}
