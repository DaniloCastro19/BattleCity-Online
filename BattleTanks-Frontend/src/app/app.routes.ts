import { Routes } from '@angular/router';

export const routes: Routes = [
    {
        path: '',
        redirectTo: 'lobby',
        pathMatch: 'full'
    },
    {
        path: 'lobby',
        loadComponent: () => import('./components/waiting-room/waiting-room.component').then(c => c.WaitingRoomComponent)
    },
    {
        path: 'game',
        loadComponent: () => import('./components/game-canvas/game-canvas.component').then(c => c.GameCanvasComponent)
    }
];
