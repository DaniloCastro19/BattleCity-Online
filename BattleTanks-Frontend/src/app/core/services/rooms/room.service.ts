import { Injectable } from '@angular/core';
import { environment } from '../../../../environments/environment.development';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { Room } from '../../models/room-model';
import { AuthUtilities } from '../../../shared/utilities/AuthUtilities';

@Injectable({
  providedIn: 'root'
})
export class RoomService {

  private baseUrl = `${environment.API_URL}/api/rooms`;

  constructor(private httpClient: HttpClient, private authUtilities: AuthUtilities) {
    
   }


  getRoomDetails(roomId: string): Observable<Room> {
    console.log(`On get room details`);

    return this.httpClient.get<Room>(`${this.baseUrl}/${roomId}`, {headers: this.authUtilities.getHeaders()});
  }

  leaveRoom(roomId: string): Observable<any> {
    console.log(`Token rescuted: ${this.authUtilities.getHeaders()}`);
    return this.httpClient.post(`${this.baseUrl}/${roomId}/leave`, {}, {headers: this.authUtilities.getHeaders()});
  }

  startGame(roomId: string | undefined): Observable<any> {
    return this.httpClient.post(`${this.baseUrl}/${roomId}/start`, {}, {headers: this.authUtilities.getHeaders()});
  }

}
