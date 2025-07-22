import {signalStore, withState, withMethods, patchState} from '@ngrx/signals'

import { Task } from '../../core/models/task.model'
import { computed } from '@angular/core'
import { initialState } from './task.state'


const TaskSignalStore = signalStore(
    {providedIn: 'root'},
    withState(initialState)
);
