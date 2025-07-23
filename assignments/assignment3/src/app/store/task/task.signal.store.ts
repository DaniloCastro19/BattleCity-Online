import {signalStore, withState, withMethods, patchState, withComputed} from '@ngrx/signals'

import { Task } from '../../core/models/task.model'
import { computed } from '@angular/core'
import { initialState } from './task.state'
import { filter } from 'rxjs';
import { addTask, loadTasks, removeTask } from './task.actions';


export const TaskSignalStore = signalStore(
    {providedIn: 'root'},
    withState(initialState),
    withComputed(({tasks}) => ({
        completedCount: computed(() => tasks().filter(t => t.completed).length),
        pendingCount: computed(() => tasks().filter(t => !t.completed).length)
    })),
    withMethods(store => ({
        loadTasks() {
            // Simulación de API
            setTimeout(() => {
                patchState(store, {
                    tasks: [
                        {id: 1, title: 'Learn Angular 19', completed: true},
                        {id: 2, title: 'Try NgRx signal store', completed: false},
                    ],
                    loaded: true
                });
            }, 1000);
        },
        addTask(title: string){
            const newTask: Task = {
                id: Date.now(),
                title,
                completed: false
            };
            patchState(store, (state) => ({
                tasks: [...state.tasks, newTask]
            }));
        },

        removeTask(id: number){
            patchState(store, (state) => ({
                tasks: state.tasks.filter(task => task.id !== id)
            }));
        }
    })),
);
