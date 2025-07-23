import { ActionReducerMap } from "@ngrx/store";
import { taskReducer } from "./task/task.reducer";
import { TaskState } from "./task/task.state";

export interface AppState {
    tasks: TaskState;
}

export const reducers: ActionReducerMap<AppState> = {
    tasks: taskReducer
}
