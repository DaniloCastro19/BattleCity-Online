import { Component, EventEmitter, Input } from '@angular/core';
import { AlertType } from '../../../core/models/auth.models';

@Component({
  selector: 'app-alert',
  imports: [],
  templateUrl: './alert.component.html',
  styleUrl: './alert.component.scss'
})
export class AlertComponent {
  @Input() message: string = '';
  @Input() type: AlertType = 'error';
  @Input() dismissible: boolean = true;
  @Input() dissmissed= new EventEmitter<void>();

  dismiss(){
    this.dissmissed.emit();
  }

  get alertClass(): string{
    return `alert alert-${this.type}`;
  }

  get iconClass(): string{
    switch(this.type){
      case 'error':
        return 'icon-error';
      case 'success':
        return 'icon-success';
      case 'warning':
        return 'icon-warning';
      case 'info':
        return 'icon-info';
      default:
        return 'icon-info';
    }
  }


}

