# Notification App

## Structure & Architecture

Monolith app with a Client server design in which clients applications listen to notification of backend via Sockets.

    frontend
    |- Components
        |- NotificationComponent

    backend
        |- app.js

## How to run

### Backend

`npm install`

`npm run dev`

### Frontend
`ng s`

### Flow

* Backend initialize a socket server & post notification endpoint 
* Frontend subscribes to backend events.
* A HTTP client send a notification to the backend.
* Backend spreads notification to subscribers
* Frontend client shows notification

![result-img](public/image.png)

## Reflexión técnica: WebSockets y HTTP

HTTP sigue siendo un modelo **request-response** stateless, donde cada solicitud requere una nueva conexión TCP, generando overhead en aplicaciones real-time. Websockets, en cambio, establece una **conexión bidireccional persistente** (full-duplex) sobre TCP, permitiendo comunicación en tiempo real con baja latencia. Mientras HTTP es ideal para solicitudes esporádicas (APIs REST), Web Sockets optimizan escenarios de alta interactividad (como chats, trading, juegos).

### ¿Cuáles son los retos con WebSockets?
* Gestión de conexiones persitentes consumiendo recursos significativos (memoria, CPU) frente a conexiones HTTP efímeras.
* Balanceo de carga complejo requiriendo sessiones *sticky* para mantener rutas consistentes entre cliente-servidor, ya que cada conexión es stateful.
* Sincronización entre instancias para mantener coherencia.
* Resistencia a fallos al manejar estados intermedios sin pérdida de datos.

### Ventaja de Socket.IO frente a WebSockets Puros
* **Degradación elegante:** Usa fallback a HTTP *long-polling* cuando firewalls/proxies bloquean WebSockets.
* **Capas de abstracción:** Ofrece rooms, namespaces y midedlewares para gestionar clientes, evitando desarrollar lógicas complejas desde cero.
* **Recuperación automática:** Reconecta tras desconexiones con gestión de *buffers* para eventos perdidos.
* **Ecosistema integrado:** Incluye ACKs, serialización binaria y herramientas de depuración
* **Comunidad y compatibilidad:** Unifica implementaciones de WebSockets en navegadores y maneja diferencias entre versiones.

## Conclusiones
Socket.IO mitiga los desafíos de WebSockets puros mediante abstracciones que simplifican el desarrollo real-time, aunque introduce dependencias adicionales. Para escalar, es crucial compbinar balanceadores WebSocket-aware (HAProxy) con backends stateless y brokers de mensajería. La elección depende del trade-off entre control (WebSockets Puros) y velocidad de desarrollo (Socket.IO).
