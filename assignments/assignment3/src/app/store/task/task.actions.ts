import {createAction, props} from '@ngrx/store';
import { Task } from '../../core/models/task.model';

export const loadTasks = createAction('[Tasks] Load Tasks');
export const loadTasksSuccess = createAction(
    '[Tasks] Load Tasks Success',
    props<{tasks: Task[]}>()
);
export const addTask = createAction(
    '[Tasks] Add Task',
    props<{task: Task}>()
)
export const removeTask = createAction(
    '[Tasks] Remove Task',
    props<{id:number}>()
)
