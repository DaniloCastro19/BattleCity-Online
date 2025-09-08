export interface ChatMessage{
    topic: string
    message: string;
    timestamp: Date;
    direction: direction
    sender: string
}


type direction = 'Incoming' | 'Outgoing'; // incoming = received message; outgoing = sent message
