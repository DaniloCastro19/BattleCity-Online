import { Injectable } from '@angular/core';
import { environment } from '../../../../environments/environment.development';
import { HttpClient, HttpHeaders, HttpParams, ɵHttpInterceptingHandler } from '@angular/common/http';
import { Observable, tap } from 'rxjs';
import { PaginatedRoomResponse } from '../../models/pagination.models';
import { Room } from '../../models/room-model';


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
    let params = new HttpParams()
    .set('page', page.toString())
    .set('pageSize', pageSize.toString());

    return this.httpClient.get<PaginatedRoomResponse>(`${this.apiUrl}`, {params: params})
    .pipe(
      tap({
          next: (response) => {
            console.log("Rooms retrieved");
          },
          error: (error) => {
            console.error('Get Rooms error');
            throw error;
          }
        }
      )
    );
  }

}
