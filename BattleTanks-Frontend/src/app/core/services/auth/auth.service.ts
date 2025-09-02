import { Injectable } from '@angular/core';
import { environment } from '../../../../environments/environment.development';
import { HttpClient } from '@angular/common/http';
import { Router } from '@angular/router';
import { Observable, tap } from 'rxjs';
import { Login, Register } from '../../models/auth.models';
import {jwtDecode} from 'jwt-decode';

@Injectable({
  providedIn: 'root'
})
export class AuthService {

  private apiUrl = `${environment.API_URL}/api/auth`;
  currentUserValue: any;

  constructor(private httpClient: HttpClient) { }

  register(body:Register): Observable<any>{
    return this.httpClient.post(`${this.apiUrl}/register`, body)
    .pipe(
      tap({
          next: () => {
            console.log("User created");
          },
          error: (error) => {
            console.error('Registration error');
            throw error;
          }
        }
      )
    );
  }

  login(body: Login): Observable<any> {
    return this.httpClient.post(`${this.apiUrl}/login`, body)
    .pipe(
      tap({
          next: (response: any) => {
            console.log(response);
            if (response.token){
              sessionStorage.setItem('auth_token', response.token);
              console.log("User logged succesfully");
            }
          },
          error: (error) => {
            console.error('Login error');
            throw error;
          }
        }
      )
    );
  }

  logout(): void {
    sessionStorage.removeItem('auth_token');
    // TODO: Redirection
  }

  getToken(): string | null {
    return sessionStorage.getItem('auth_token');
  }

  isLoggedIn(): boolean {
    const token = this.getToken();
    if (!token) return false;

    try {
      const decoded: any = jwtDecode(token);
      // Verify token expiration
      const currentTime = Date.now() / 1000;

      if (decoded.exp < currentTime) {
        this.logout();
        return false;
      }
      return true;
    } catch (e) {
      console.error('Error decoding token', e);
      return false;
    }
  }
  
  getUsername(): string {
    const token = this.getToken();
    
    if (!token) return 'Guest';
    
    try {
      const decoded: any = jwtDecode(token);
      
      return decoded.unique_name || 'Guest';
    } catch (e) {
      console.error('Error decoding token', e);
      return 'Guest';
    }
  }

  getUserId(): string | null {
    const token = this.getToken();
    
    if (!token) return null;
    
    try {
      const decoded: any = jwtDecode(token);
      
      return decoded.nameid || null;
    } catch (e) {
      console.error('Error decoding token', e);
      return null;
    }
  }
}
