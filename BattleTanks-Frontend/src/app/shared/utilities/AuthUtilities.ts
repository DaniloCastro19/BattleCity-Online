import { HttpHeaders } from "@angular/common/http";
import { Injectable } from "@angular/core";

@Injectable({
  providedIn: 'root'
})
export class AuthUtilities{
    
  getHeaders(): HttpHeaders {
    const token = sessionStorage.getItem("auth_token");
    return new HttpHeaders().set('Authorization', `Bearer ${token}`);
  }
}
 