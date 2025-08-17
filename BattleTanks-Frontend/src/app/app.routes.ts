import { Routes } from '@angular/router';
import { GameCanvasComponent } from './components/game-canvas/game-canvas.component';
import { RegisterComponent } from './components/register/register.component';
import { LoginComponent } from './components/login/login.component';
import { ChatComponent } from './components/chat/chat.component';

export const routes: Routes = [
    {
        path: '',
        redirectTo: 'register',
        pathMatch: 'full'
    },
    {
        path: 'lobby',
        loadComponent: () => import('./components/waiting-room/waiting-room.component').then(c => c.WaitingRoomComponent)
    },
    {
        path: 'game',
        component: GameCanvasComponent
    },
    {
        path: 'register',
        component: RegisterComponent
    },
    {
        path: 'login',
        component: LoginComponent
    },
    {
        path: 'chat',
        component: ChatComponent
    }
];
