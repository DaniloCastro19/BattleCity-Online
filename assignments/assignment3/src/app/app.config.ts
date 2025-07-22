import { ApplicationConfig, provideZoneChangeDetection, provideExperimentalZonelessChangeDetection} from '@angular/core';
import { provideRouter } from '@angular/router';
import { routes } from './app.routes';
import { provideStore } from '@ngrx/store';
import { taskReducer } from './store/task/task.reducer';

export const appConfig: ApplicationConfig = {
  providers: [provideExperimentalZonelessChangeDetection(), 
    provideStore({tasks: taskReducer}),
    provideRouter(routes)
  ]
};
