import { Component } from '@angular/core';
import { FormsModule} from '@angular/forms';
import { Store } from '@ngrx/store';
import { Observable } from 'rxjs';
import { selectAllTasks } from '../../store/task/task.selectors';
import { addTask, removeTask } from '../../store/task/task.actions';
import { Task } from '../../core/models/task.model';
import { AsyncPipe } from '@angular/common';

@Component({
  selector: 'app-task-list-standard',
  imports: [AsyncPipe, FormsModule],
  templateUrl: './task-list.component.html',
  styleUrl: './task-list.component.scss'
})
export class TaskListComponent {

  tasks$!: Observable<Task[]>;

  constructor(private store:Store){
    this.tasks$ = this.store.select(selectAllTasks);
    this.store.dispatch({type: '[Tasks] load Tasks'});
  };
  
  addTask(title:string){
    if(!title.trim()) return;
    const task:Task = {
      id: Date.now(),
      title:title.trim(),
      completed: false
    }
    this.store.dispatch(addTask({task}));
  }

  deleteTask(id:number){
    this.store.dispatch(removeTask({id}));
  }
  
}
