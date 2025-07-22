import { createReducer, on } from "@ngrx/store";
import * as TaskActions from './task.actions';
import { initialState } from "./task.state";

export const taskReducer = createReducer(
    initialState,
    on(TaskActions.loadTasksSuccess, (state, {tasks}) => ({
        ...state,
        tasks,
        loaded: true
    })),
    on(TaskActions.addTask, (state, {task}) => ({
        ...state,
        tasks: [...state.tasks, task],
    })),
    on(TaskActions.removeTask, (state, {id}) => ({
        ...state,
        tasks: state.tasks.filter(task => task.id !== id)
    })),
)
