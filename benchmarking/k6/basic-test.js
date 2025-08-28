import http from 'k6/http';
import { check, sleep } from 'k6';

// Test config
export const options = {
    stages: [
    // Ramp Phase: 0 to 10 virtual users in 30 seconds
    { duration: '30s', target: 10 },
    // Stability Phase: 10  users for 30 seconds more
    { duration: '30s', target: 10 },
    // Down Ramp Phase: 10 to 0 users in 30 seconds
    { duration: '30s', target: 0 },
    ],
    thresholds: {
    http_req_failed: ['rate<0.01'],   // less than  1% of errors
    http_req_duration: ['p(95)<500'], // 95% request must be faster than 500ms
    },
};

export default function () {
    const url = 'http://localhost:5074/api/rooms';

    const res = http.get(url);

    // Verify response is 200 and have body
    check(res, {
    'status is 200': (r) => r.status === 200,
    'response body exists': (r) => r.body.length > 0,
    });
    
    // 1 second delay 
    sleep(1);
}
