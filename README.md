# NexFlow

An asynchronous CSV processing system built with FastAPI, Celery, RabbitMQ, Redis, React, Vite, Tailwind CSS, Docker, and Docker Compose.

The backend accepts a CSV upload, stores it immediately, and sends the job to a background worker. The frontend polls task status until processing finishes and then renders the aggregated result.

## Interface

![Dashboard Overview](docs/screenshots/1.png)
![Result Analysis](docs/screenshots/2.png)
![Result Analysis](docs/screenshots/3.png)

## What It Demonstrates

* Non-blocking API design for long-running work
* Background task execution with Celery
* Broker-backed queueing with RabbitMQ
* Result persistence with Redis
* Live status polling from the frontend
* Clean monorepo structure for backend and frontend code

## Architecture

```mermaid
flowchart LR
  UI[React Frontend] --> API[FastAPI API]
  API --> FS[Local Upload Storage]
  API --> MQ[RabbitMQ]
  MQ --> WK[Celery Worker]
  WK --> PROC[CSV Processor]
  WK --> REDIS[Redis Result Backend]
  UI -->|Poll status| API
  API --> REDIS
```

## Tech Stack

* Backend: FastAPI, Uvicorn, Celery, Pandas
* Broker: RabbitMQ
* Result backend: Redis
* Frontend: React, Vite, Tailwind CSS, Axios
* Infra: Docker, Docker Compose
* Testing: Pytest

## Local Setup

### Prerequisites

* Docker and Docker Compose
* Python 3.12+ (if running the backend outside Docker)
* Node.js 20+ (if running the frontend outside Docker)

### Run Everything With Docker

```bash
docker compose up --build
```

### Service URLs

* Frontend: http://localhost:5173
* FastAPI docs: http://localhost:8000/docs
* RabbitMQ management: http://localhost:15672
* Flower: http://localhost:5555
```
