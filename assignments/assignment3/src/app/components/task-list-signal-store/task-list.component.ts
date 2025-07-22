import { AsyncPipe, CommonModule } from '@angular/common';
import { Component, inject } from '@angular/core';
import { TaskSignalStore } from '../../store/task/task.signal.store';

@Component({
  selector: 'app-task-list-signals',
  standalone:true,
  imports: [CommonModule, AsyncPipe],
  template: `
  <h1>Task list with Signal Store</h1>
  <div class="task-list" *ngFor="let task of store.tasks()">
      <p>{{ task.title }}</p>
  </div>

  <div>Completed count: {{store.completedCount()}}</div>
  <div>Pending count: {{store.pendingCount()}}</div>

  <button (click)="store.loadTasks()">Load tasks</button>
  `,
})
export class TaskListComponentSignals {
  store = inject(TaskSignalStore);
}
