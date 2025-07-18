import { Routes } from '@angular/router';
export const routes: Routes = [
    {
        path: '',
        redirectTo: 'login',
        pathMatch: 'full'
    },
    {
        path: 'login',
        loadComponent: () => import ('./components/login/login.component').then(c => c.LoginComponent)
    },
    {
        path: 'dashboard',
        loadComponent: () => import ('./components/dashboard/dashboard.component').then(c => c.DashboardComponent)
    },
    {
        path: 'settings',
        loadComponent: () => import ('./components/settings/settings.component').then(c => c.SettingsComponent)
    },
    {
        path:'**', 
        redirectTo: 'login'
    },
];
