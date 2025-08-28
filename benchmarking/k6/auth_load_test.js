import http from 'k6/http';
import { check, sleep } from 'k6';

export const options = {
    stages: [
        { duration: '0s', target: 100 },
        { duration: '1m', target: 100 },
    ],
};

const BASE_URL = 'http://localhost:5074/api/auth'

export default function () {

    const username = `user ${Math.random()}`;
    const payload = JSON.stringify({
        username: username,
        email: `${username}@test.com`,
        password: 'TestPassword1'
    });

    const params = {
        headers: {
            'Content-Type': 'application/json'
        }
    };
    
    let res = http.post(`${BASE_URL}/register`, payload, params);

    check(res, {
        'Registered successfully (201)': (r) => r.status === 201,
        'Error 4xx': (r) => r.status >= 400 && r.status < 500,
        'Error 5xx': (r) => r.status >= 500,
    });
    
    sleep(1);
}
