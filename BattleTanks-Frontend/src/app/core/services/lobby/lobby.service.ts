import { inject, Injectable } from '@angular/core';
import { environment } from '../../../../environments/environment.development';
import { HttpClient, HttpHeaders, HttpParams, ɵHttpInterceptingHandler } from '@angular/common/http';
import { Observable, tap } from 'rxjs';
import { PaginatedRoomResponse } from '../../models/pagination.models';
import { CreateRoom, Room } from '../../models/room-model';
import { AuthUtilities } from '../../../shared/utilities/AuthUtilities';
import { LobbyStore } from '../../store/lobby/lobby.store';


@Injectable({
  providedIn: 'root'
})
export class LobbyService {
  
  private apiUrl = `${environment.API_URL}/api/rooms`;
  private lobbyStore = inject(LobbyStore);

  constructor(private httpClient: HttpClient, private authUtilities: AuthUtilities) { }


  getRooms(page: number = 1, pageSize: number = 10): Observable<PaginatedRoomResponse>{
    const startTime = performance.now();
    let params = new HttpParams()
    .set('page', page.toString())
    .set('pageSize', pageSize.toString());

    this.lobbyStore.setLoading(true);

    return this.httpClient.get<PaginatedRoomResponse>(`${this.apiUrl}`, {headers: this.authUtilities.getHeaders(),params: params})
    .pipe(
      tap({
          next: (response) => {
            const duration = performance.now() - startTime;
            this.lobbyStore.setRooms(response);
            this.lobbyStore.setPage(page);
            this.lobbyStore.setPageSize(pageSize);
            console.log("Rooms retrieved. Request duration: ", duration);
          },
          error: (error) => {
            this.lobbyStore.setLoading(false);
            console.error('Get Rooms error');
            throw error;
          }
        }
      )
    );
  }

  createRooms(body:CreateRoom): Observable<any>{
    const startTime = performance.now();
    return this.httpClient.post(`${this.apiUrl}`, body, {headers:this.authUtilities.getHeaders()})
    .pipe(
      tap({
        next: (response: any) => {
          const duration = performance.now() - startTime;
          console.log("Rooms created. Request duration: ", duration);
        },
          error: (error) => {
            console.error('Post Room error');
            throw error;
          }
      })
    )
  }

  joinRoom(roomId: string): Observable<any> {
    const startTime = performance.now();
    return this.httpClient.post(`${this.apiUrl}/${roomId}/join`, {}, { headers: this.authUtilities.getHeaders() }).pipe(
      tap({
        next: () => {
          const duration = performance.now() - startTime;
          console.log("Joined room Successfully. Request duration: ", duration);
        },
          error: (error) => {
            console.error('Post Join error');
            throw error;
          }
      })
    );
  }
}
