import { sleep } from 'k6';
import ws from 'k6/ws';

export const options = {
  stages: [
    { duration: '10s', target: 20 },
    { duration: '2m', target: 20 },
  ],
};

function generatePlayerState(sessionId) {
  return {
    SessionId: sessionId,
    PlayerName: `Player-${sessionId}`,
    Position: {
      X: Math.random() * 100,
      Y: Math.random() * 100
    },
    Direction: ['up', 'down', 'left', 'right'][Math.floor(Math.random() * 4)],
    Hearts: 5,
    Score: 0,
    Ammo: 10,
    Status: 'alive'
  };
}

export default function () {
    const SIGNALR_URL = 'ws://localhost:5074/gamehub';
    const sessionId = `${__VU}-${__ITER}`;
    let lastUpdateTime = Date.now();

    ws.connect(SIGNALR_URL, {}, function (socket) {
        socket.on('open', () => console.log('PING!'));
        sleep(1);
        // Register player
        const playerState = generatePlayerState(sessionId);
        const registerMessage = {
            type: 1,
            invocationId: 'register',
            target: 'RegisterPlayer',
            arguments: [playerState]
        };
        socket.send(JSON.stringify(registerMessage) + '\u001E');
        console.log('Player registered!');
        sleep(1)
        // Send updates constantly
        for (let i = 0; i < 30; i++) {
            lastUpdateTime = Date.now();
            const updateState = generatePlayerState(sessionId);
            const updateMessage = {
            type: 1,
            invocationId: `update-${i}`,
            target: 'UpdatePlayerState',
            arguments: [updateState]
            };
            socket.send(JSON.stringify(updateMessage) + '\u001E');
            console.log('Player registered!');
            sleep(1);
        }
    });
}
