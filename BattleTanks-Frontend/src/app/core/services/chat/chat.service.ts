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
        const payload = message.payload.toString();
        const newMessage = {
          topic: message.topic,
          message: payload,
          timestamp: new Date(),
          direction: 'Incoming'
        };

        this.newMessageSubject.next(newMessage);
      },
      error: (error) => console.error(`Error en tópico ${topic}`, error)
    });
  }

  public sendMessage(topic: string, message: string): void{
    if (!message.trim()) return;

    this.mqttService.publish(topic, message);
  }

  getNewMessage(): Observable<any>{
    return this.newMessageSubject.asObservable();
  }
  
}
