import { Component, effect, Inject } from '@angular/core';
import { FormControl, FormGroup, ReactiveFormsModule, Validators, FormBuilder } from '@angular/forms';
import { isLoggedIn, userRole } from '../../core/store/auth.state';

@Component({
  selector: 'app-login',
  imports: [ReactiveFormsModule],
  templateUrl: './login.component.html',
  styleUrl: './login.component.scss'
})
export class LoginComponent {
  form: FormGroup; 
  email: FormControl;
  password: FormControl;

  submit(){
    if (this.form.valid) {
      const {email} = this.form.value;
      isLoggedIn.set(true);
      userRole.set(email === 'admin@admin.com' ? 'admin': 'user');
    }
  }

  constructor(){
    this.email = new FormControl('', [Validators.required, Validators.email])
    this.password = new FormControl('', Validators.required)
    this.form = new FormGroup({
      email: this.email,
      password: this.password
    });

    effect(() => {
      console.log('Login status', isLoggedIn());
    });
  }

}
