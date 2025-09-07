import { Component, OnDestroy } from '@angular/core';
import { AuthService } from '../../core/services/auth/auth.service';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { Title } from '@angular/platform-browser';
import { Subscription } from 'rxjs';
import { Router, RouterLink } from '@angular/router';
import { AlertType, Register } from '../../core/models/auth.models';
import { AlertComponent } from '../../shared/components/alert/alert.component';
import { CommonModule } from '@angular/common';
@Component({
  selector: 'app-register',
  imports: [ReactiveFormsModule, RouterLink, AlertComponent, CommonModule],
  templateUrl: './register.component.html',
  styleUrl: './register.component.scss'
})
export class RegisterComponent implements OnDestroy {

  registerForm!: FormGroup;
  username!: FormControl;
  email!: FormControl;
  password!: FormControl;

  register$!: Subscription; 
  alertMessage: string = '';
  alertType: AlertType = 'error';
  showAlert: boolean = false;
  
  constructor(private authService: AuthService, private router:Router){
    this.username= new FormControl('', [Validators.required, Validators.minLength(3), Validators.maxLength(20)]);
    this.email= new FormControl('',[Validators.required, Validators.email]);
    this.password= new FormControl('',[Validators.required, Validators.minLength(6)]);


    this.registerForm = new FormGroup({
      username: this.username,
      email: this.email,
      password: this.password,
    });

  }

  ngOnDestroy(): void {
    if(this.register$){
      this.register$.unsubscribe();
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


  submitRegister(): void{

    if (this.registerForm.invalid) {
      this.showError('Please fill all required fields correctly.');
      return;
    }

    const newRegister:Register = {
      username: this.registerForm.value.username,
      email: this.registerForm.value.email,
      password: this.registerForm.value.password,
    }

    this.register$ = this.authService.register(newRegister).subscribe({
      next: (response) => {
        this.registerForm.reset();
        this.router.navigateByUrl('/login');
        
      },
      error: (e:any) => {
        console.log(e);
        let errorMessage = "";
        if (e.statusText === "Unknown Error") {
          errorMessage = "Internal server error. Please, try later.";
        } else {
          errorMessage = 'An unexpected error occurred during registration. Please, try later.';
        }
        this.showError(errorMessage);
      }
    });
  }
}
