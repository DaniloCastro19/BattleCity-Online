import { inject, Injectable } from '@angular/core';
import { IMqttMessage, MqttService } from 'ngx-mqtt';
import { Observable, Subject} from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class ChatService {
  
  private mqttService = inject(MqttService);
  private messageHistory: any[] = []
  private historySubject = new Subject<any[]>();

  listen(topic: string): Observable<IMqttMessage>{
    return this.mqttService.observe(topic);
  }

  publish(topic: string, message: string): void{
    this.mqttService.publish(topic, message, {qos: 1, retain: false});
  }

  get connectionStatus(): Observable<boolean>{
    return new Observable<boolean>(subscriber => {
      const onConnect = () => subscriber.next(true);
      const onClose= () => subscriber.next(false);

      this.mqttService.onConnect.subscribe(onConnect);
      this.mqttService.onClose.subscribe(onClose);

      return () => {
        this.mqttService.onConnect.unsubscribe();
        this.mqttService.onClose.unsubscribe();
      };

    });
  }

  addHistory(message:any):void{
    this.messageHistory.push(message);
    this.historySubject.next([this.messageHistory]);
  }

  getHistory(): Observable<any[]>{
    return this.historySubject.asObservable();
  }
  
  clearHistory(): void{
    this.messageHistory = [];
    this.historySubject.next([]);
  }
  
  constructor() {
  }

}
