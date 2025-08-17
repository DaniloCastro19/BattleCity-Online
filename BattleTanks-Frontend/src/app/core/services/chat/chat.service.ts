import { Directive, inject, Injectable } from '@angular/core';
import { IMqttMessage, MqttService } from 'ngx-mqtt';
import { BehaviorSubject, Observable, Subject, Subscription, timestamp} from 'rxjs';
import { MqttClientService } from '../mqtt/mqtt-client.service';
import { ChatMessage } from '../../models/chat-message.model';

@Injectable({
  providedIn: 'root'
})
export class ChatService {
  private messageHistory: ChatMessage[] = []
  private historySubject = new BehaviorSubject<any[]>([]);
  private newMessageSubject = new Subject<ChatMessage>();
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
        const newMessage: ChatMessage = {
          topic: message.topic,
          message: payload,
          timestamp: new Date(),
          direction: 'Incoming'
        };

        this.addHistory(newMessage);
        this.newMessageSubject.next(newMessage);
      },
      error: (error) => console.error(`Error en tópico ${topic}`, error)
    });
  }

  public sendMessage(topic: string, message: string): void{
    if (!message.trim()) return;

    this.mqttService.publish(topic, message);

    const sentMessage:ChatMessage = {
      topic,
      message,
      timestamp: new Date(),
      direction: 'Outgoing'
    }
    this.addHistory(sentMessage);
  }

  addHistory(message:any):void{
    this.messageHistory.push(message);
    this.historySubject.next([...this.messageHistory]);
  }

  getHistory(): Observable<any[]>{
    return this.historySubject.asObservable();
  }

  getNewMessage(): Observable<ChatMessage>{
    return this.newMessageSubject.asObservable();
  }
  
  public getHistoryByTopic(topic: string): any[]{
    return this.messageHistory.filter(msg => msg.topic === topic);
  }

  clearHistory(): void{
    this.messageHistory = [];
    this.historySubject.next([]);
  }
}
