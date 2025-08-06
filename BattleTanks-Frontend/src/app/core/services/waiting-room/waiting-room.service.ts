import { Injectable } from '@angular/core';
import { environment } from '../../../../environments/environment.development';
import { HttpClient, HttpHeaders, HttpParams, ɵHttpInterceptingHandler } from '@angular/common/http';
import { Observable, tap } from 'rxjs';
import { PaginatedRoomResponse } from '../../models/pagination.models';
import { CreateRoom, Room } from '../../models/room-model';


@Injectable({
  providedIn: 'root'
})
export class WaitingRoomService {
  private apiUrl = `${environment.API_URL}/api/rooms`;

  constructor(private httpClient: HttpClient) { }


  private getHeaders(): HttpHeaders {
    const token = localStorage.getItem("auth_token");
    return new HttpHeaders().set('Authorization', `Bearer ${token}`);
  }

  getRooms(page: number = 1, pageSize: number = 10): Observable<PaginatedRoomResponse>{
    const startTime = performance.now();
    let params = new HttpParams()
    .set('page', page.toString())
    .set('pageSize', pageSize.toString());

    return this.httpClient.get<PaginatedRoomResponse>(`${this.apiUrl}`, {params: params})
    .pipe(
      tap({
          next: (response) => {
            const duration = performance.now() - startTime;
            console.log("Rooms retrieved. Request duration: ", duration);
          },
          error: (error) => {
            console.error('Get Rooms error');
            throw error;
          }
        }
      )
    );
  }

  createRooms(body:CreateRoom): Observable<any>{
    const startTime = performance.now();
    return this.httpClient.post(`${this.apiUrl}`, body, {headers:this.getHeaders()})
    .pipe(
      tap({
        next: () => {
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
    return this.httpClient.post(`${this.apiUrl}/${roomId}/join`, {}, { headers: this.getHeaders() }).pipe(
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
