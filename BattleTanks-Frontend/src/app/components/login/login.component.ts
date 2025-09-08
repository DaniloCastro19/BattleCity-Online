import { Component, OnDestroy } from '@angular/core';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { Subscription } from 'rxjs';
import { AuthService } from '../../core/services/auth/auth.service';
import { AlertType, Login } from '../../core/models/auth.models';
import { Router, RouterLink } from '@angular/router';
import { AlertComponent } from '../../shared/components/alert/alert.component';

@Component({
  selector: 'app-login',
  imports: [ReactiveFormsModule, RouterLink, AlertComponent],
  templateUrl: './login.component.html',
  styleUrl: './login.component.scss'
})
export class LoginComponent implements OnDestroy{
  
  loginForm!: FormGroup;
  email!: FormControl;
  password!: FormControl;
  login$!: Subscription;
  alertMessage: string = '';
  alertType: AlertType = 'error';
  showAlert: boolean = false;
    
  constructor(private authService: AuthService, private router:Router){
    this.email= new FormControl('',[Validators.required, Validators.email]);
    this.password= new FormControl('',Validators.required);

    this.loginForm = new FormGroup({
      email: this.email,
      password: this.password
    });
  }

  ngOnDestroy(): void {
    if(this.login$){
      this.login$.unsubscribe();
    }
  }

  showError(message: string): void {
    this.alertMessage = message;
    this.alertType = 'error';
    this.showAlert = true;
  }

  hideAlert(): void {
    this.showAlert = false;
  }


  submitLogin(): void{
    if (this.loginForm.invalid) {
      this.showError('Please fill all required fields correctly.');
      return;
    };

    const newLogin: Login ={
          email: this.loginForm.value.email,
          password: this.loginForm.value.password,
    }

    this.login$ = this.authService.login(newLogin).subscribe({
      next: (response) => {
        console.log("User Logged succesfully");
        this.loginForm.reset();
        this.router.navigateByUrl("/lobby")
      },
      error: (e:any) => {
        console.log(e);
        let errorMessage = "";
        if (e.statusText === "Unknown Error") {
          errorMessage = "Internal server error. Please, try later.";
        } else if (e.statusText === "Unauthorized"){
          errorMessage = "Email or password are incorrect. Please, check it out and try again.";
        } else {
          errorMessage = 'An unexpected error occurred during registration. Please, try later.';
        }
        this.showError(errorMessage);
      }
    });
  }
}
