
# BattleCity Web

A real-time multiplayer tank battle game built with ASP.NET Core and Angular.

## Prerequisites

- .NET 8.0 SDK
- Node.js 18+
- Docker & Docker Compose
- SQL Server (or use Docker)

## Backend Setup (BattleTanks-Backend)

1. Navigate to the backend directory:
```bash
cd BattleTanks-Backend
```

2. Install dependencies:
```bash
dotnet restore
```

3. Configure the database in `appsettings.Development.json`

4. Apply migrations:
```bash
dotnet ef database update
```

5. Run the backend:
```bash
dotnet run
```

The API will be available at `https://localhost:5001`

## Frontend Setup (BattleTanks-Frontend)

1. Navigate to the frontend directory:
```bash
cd BattleTanks-Frontend
```

2. Install dependencies:
```bash
npm install
```

3. Start the development server:
```bash
npm start
```

The application will be available at `http://localhost:4200`

## Docker Setup

Run both services with Docker Compose:

```bash
docker-compose up
```

## Project Structure

- **Backend**: ASP.NET Core with SignalR hubs, MQTT integration, and Entity Framework
- **Frontend**: Angular with real-time game canvas and WebSocket communication
