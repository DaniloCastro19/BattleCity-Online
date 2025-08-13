import express from 'express';
import http from 'http';
import {Server} from 'socket.io';
import cors from 'cors';
import { error, log, timeStamp } from 'console';

const app = express();
const server = http.createServer(app);
const io = new Server(server, {
    cors:{
        origin: "http://localhost:4200",
        methods: ["GET", "POST"]
    }
});

app.use(cors());
app.use(express.json());

const notificationHistory = [];

app.post('/notify', (req,res) => {
    const {message} = req.body;
    if (!message) {
        return res.status(400).json({error: "Message is required"});
    }
    const notification = {
    id: Date.now(),
    message,
    timestamp: new Date().toISOString()
    }

    notificationHistory.push(notification);

    io.emit('notification', notification);

    res.status(200).json({ success: true });
});

io.on('connection', (socket) => {
    console.log(`Client connected: ${socket.id}`);
    socket.emit('history', notificationHistory);

    socket.on('disconnect', () => {
        console.log(`Client disconnected: ${socket.id}`);
    });
});

const PORT = 3000;

server.listen(PORT, () => {
    console.log(`Server running on http://localhost:${PORT}`);
});
