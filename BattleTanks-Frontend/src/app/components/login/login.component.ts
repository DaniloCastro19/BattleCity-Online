import { Component, OnDestroy } from '@angular/core';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { Subscription } from 'rxjs';
import { AuthService } from '../../core/services/auth/auth.service';
import { Login } from '../../core/models/auth.models';
import { Router, RouterLink } from '@angular/router';

@Component({
  selector: 'app-login',
  imports: [ReactiveFormsModule, RouterLink],
  templateUrl: './login.component.html',
  styleUrl: './login.component.scss'
})
export class LoginComponent implements OnDestroy{
  
  loginForm!: FormGroup;
  email!: FormControl;
  password!: FormControl;
  login$!: Subscription; 
    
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

  submitLogin(): void{
    if (this.loginForm.invalid) return;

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
      error: (e:any) => console.log(e)
    });
  }
}
