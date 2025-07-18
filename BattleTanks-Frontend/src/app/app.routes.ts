import { Routes } from '@angular/router';
import { WaitingRoomComponent } from './components/waiting-room/waiting-room.component';

export const routes: Routes = [
    {
        path: '',
        redirectTo: 'lobby',
        pathMatch: 'full'
    },
    {
        path: 'lobby',
        loadComponent: () => import('./components/waiting-room/waiting-room.component').then(c => c.WaitingRoomComponent)
    }
];
