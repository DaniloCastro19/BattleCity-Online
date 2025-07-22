import { Task } from "../../core/models/task.model";

export interface TaskState {
    tasks: Task[];
    loaded: boolean;
}

export const initialState: TaskState = {
    tasks: [],
    loaded: false
}

