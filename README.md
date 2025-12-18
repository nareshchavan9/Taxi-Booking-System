# Corporate Taxi Booking System

## Overview
Enterprise-grade Corporate Taxi Booking System using Spring Boot Microservices and React.

## Architecture
- **Frontend**: React + Vite + Material UI
- **Backend**: Spring Boot Microservices
- **Discovery**: Netflix Eureka
- **Gateway**: Spring Cloud Gateway
- **Databases**: MySQL (One per service)

## Services
| Service | Port | Description |
|---------|------|-------------|
| Eureka Server | 8761 | Service Registry |
| API Gateway | 9090 | Entry point for all requests |
| Employee Service | 8081 | Auth & User Management |
| Cab Service | 8082 | Cab inventory & availability |
| Booking Service | 8083 | Ride booking logic |
| Billing Service | 8084 | Cost calculation & reports |
| Frontend | 3000 | User Interface |

## Prerequisites
- Java 17+
- Node.js 18+
- Docker & Docker Compose
- Maven

## Setup & Run

### 1. Build Backend
Navigate to each service folder and run:
```bash
mvn clean package -DskipTests
```
Or use the parent pom if set up as a multi-module project.

### 2. Build Frontend
```bash
cd frontend
npm install
npm run build
```

### 3. Run with Docker Compose
From the root directory:
```bash
docker-compose up --build
```

### 4. Verify
- **Eureka**: http://localhost:8761
- **Frontend**: http://localhost:3000
- **API Gateway**: http://localhost:9090

## API Endpoints (Quick Reference)
- **Login**: `POST /employees/login`
- **Register**: `POST /employees/register`
- **Get Available Cabs**: `GET /cabs/available`
- **Book Ride**: `POST /bookings`

## Project Structure
```
/
├── backend/
│   ├── discovery-service/
│   ├── api-gateway/
│   ├── employee-service/
│   ├── cab-service/
│   ├── booking-service/
│   └── billing-service/
├── frontend/
└── docker-compose.yml
```
