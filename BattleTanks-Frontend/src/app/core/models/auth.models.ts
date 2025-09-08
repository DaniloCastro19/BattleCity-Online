export interface Register {
    username:string,
    email:string,
    password:string
}

export interface Login {
    email:string,
    password:string
}

export type AlertType = 'error' | 'success' | 'warning' | 'info';
