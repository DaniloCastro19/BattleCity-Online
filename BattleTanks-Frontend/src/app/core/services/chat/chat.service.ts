import { Directive, inject, Injectable } from '@angular/core';
import { IMqttMessage, MqttService } from 'ngx-mqtt';
import { BehaviorSubject, Observable, Subject, Subscription, timestamp} from 'rxjs';
import { MqttClientService } from '../mqtt/mqtt-client.service';
import { ChatMessage } from '../../models/chat-message.model';

@Injectable({
  providedIn: 'root'
})
export class ChatService {
  private newMessageSubject = new Subject<any>();
  private subscriptions: {[topic: string]: boolean} = {};

  constructor(private mqttService: MqttClientService){
    this.subscribeToTopics();
  }

  subscribeToTopics(): void {
    this.subscribeToTopic("chat/general");
  }

  subscribeToTopic(topic: string): void {
    if (this.subscriptions[topic]) return;

    this.subscriptions[topic] = true;

    this.mqttService.listen(topic).subscribe({
      next: (message: IMqttMessage) => {
        try {
          const payload = message.payload.toString();
          const messageData = JSON.parse(payload);

          const newMessage: ChatMessage = {
            topic: message.topic,
            message: messageData.content,
            timestamp: new Date(messageData.timestamp),
            sender: messageData.sender,
            direction: 'Incoming'
          };

          this.newMessageSubject.next(newMessage);
        } catch (error) {
            const newMessage: ChatMessage = {
                topic: message.topic,
                message: message.payload.toString(),
                timestamp: new Date(),
                sender: 'Unknown',
                direction: 'Incoming'
            };
            this.newMessageSubject.next(newMessage);
        }

      },
      error: (error) => console.error(`Error en tópico ${topic}`, error)
    });
  }

  public sendMessage(topic: string, message: string, sender: string): void{
    if (!message.trim()) return;

    const structuredMessage = {
      content: message,
      sender: sender,
      timestamp: new Date().toISOString(),
      type: 'chat'
    }

    this.mqttService.publish(topic, JSON.stringify(structuredMessage));
  }

  getNewMessage(): Observable<any>{
    return this.newMessageSubject.asObservable();
  }
  
}
