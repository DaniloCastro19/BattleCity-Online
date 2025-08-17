import { NgModule } from '@angular/core';
import {MqttModule, IMqttServiceOptions} from 'ngx-mqtt';
import { environment } from '../environments/environment.development';

export const MQTT_SERVICE_SETTINGS: IMqttServiceOptions = {
    hostname: environment.MQTT_BROKER_HOST,
    port: environment.MQTT_BROKER_PORT,
    path: "/mqtt",
    protocol: 'wss',
    username: environment.MQTT_BROKER_USERNAME,
    password: environment.MQTT_BROKER_PASSWORD,
    clientId: `Battlecity-US-${Math.random().toString(16).substring(2,8)}`,
    clean: true
};

@NgModule({
    imports: [
        MqttModule.forRoot(MQTT_SERVICE_SETTINGS)
    ],
    exports: [MqttModule]
})
export class AppMqttModule {}
