import { Component, OnDestroy } from '@angular/core';
import { AuthService } from '../../core/services/auth/auth.service';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { Title } from '@angular/platform-browser';
import { Subscription } from 'rxjs';
import { Router, RouterLink } from '@angular/router';
import { Register } from '../../core/models/auth.models';
@Component({
  selector: 'app-register',
  imports: [ReactiveFormsModule, RouterLink],
  templateUrl: './register.component.html',
  styleUrl: './register.component.scss'
})
export class RegisterComponent implements OnDestroy {

  registerForm!: FormGroup;
  username!: FormControl;
  email!: FormControl;
  password!: FormControl;

  register$!: Subscription; 
  
  constructor(private authService: AuthService, private router:Router){
    this.username= new FormControl('', Validators.required);
    this.email= new FormControl('',[Validators.required, Validators.email]);
    this.password= new FormControl('',Validators.required);
    

    this.registerForm = new FormGroup({
      username: this.username,
      email: this.email,
      password: this.password
    });

  }

  ngOnDestroy(): void {
    if(this.register$){
      this.register$.unsubscribe();
    }
  }

  submitRegister(): void{
    if (this.registerForm.invalid) return;

    const newRegister:Register ={
          username: this.registerForm.value.username,
          email: this.registerForm.value.email,
          password: this.registerForm.value.password,
    }

    this.register$ = this.authService.register(newRegister).subscribe({
      next: (response) => {
        console.log("User created succesfully");
        this.registerForm.reset();
          this.router.navigateByUrl("/login");
      },
      error: (e:any) => console.log(e)
    });
  }
}
