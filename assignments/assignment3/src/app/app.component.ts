import { Component } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { TaskListComponent } from './components/task-list-standard/task-list.component';

import { TaskListComponentSignals } from './components/task-list-signal-store/task-list.component';

@Component({
  selector: 'app-root',
  imports: [RouterOutlet, TaskListComponent, TaskListComponentSignals],
  templateUrl: './app.component.html',
  styleUrl: './app.component.scss'
})
export class AppComponent {
  title = 'assignment3';
}
