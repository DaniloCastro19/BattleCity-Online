import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable, Subject } from 'rxjs';
import { IMqttMessage, MqttService } from 'ngx-mqtt';
@Injectable({
  providedIn: 'root'
})

export class MqttClientService {

  constructor(private mqttService: MqttService) {
    this.checkConnection();
  }

  checkConnection() {
    this.mqttService.state.subscribe((state) => {
      switch (state) {
        case 0:
          console.log("Broker Connection status: Not connected to broker");
          break;
        case 1:
          console.log("Broker Connection status: Connecting to broker");
          break;
        case 2:
          console.log("Broker Connection status: Successfully connected to broker!");
          break;
        }
    });
  }


  listen(topic: string): Observable<IMqttMessage>{
    return this.mqttService.observe(topic);
  }

  publish(topic: string, message: string): void{
    this.mqttService.unsafePublish(topic, message, {qos: 1, retain: false});
  }
  
}
