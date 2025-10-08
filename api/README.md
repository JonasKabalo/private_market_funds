# Private Market Funds API

A RESTful API for managing private market funds built with TypeScript, Express, and PostgreSQL.

## Features

- **GET /api/funds** - Retrieve all funds
- **POST /api/funds** - Create a new fund
- TypeScript for type safety
- PostgreSQL database integration
- CORS enabled for frontend integration
- Automatic database migration

## Setup Instructions

### Prerequisites

- Node.js (v18 or higher)
- PostgreSQL database

### Installation

1. Navigate to the api directory:
```bash
cd api
```

2. Install dependencies:
```bash
npm install
```

3. Set up environment variables:
```bash
cp .env.example .env
```

4. Edit `.env` file with your PostgreSQL configuration:
```env
NODE_ENV=development
PORT=3001
DATABASE_URL=postgresql://username:password@localhost:5432/private_market_funds

POSTGRES_HOST=localhost
POSTGRES_PORT=5432
POSTGRES_USER=your_username
POSTGRES_PASSWORD=your_password
POSTGRES_DB=private_market_funds
```

### Database Setup

Create a PostgreSQL database:
```sql
CREATE DATABASE private_market_funds;
```

### Running the Application

Development mode with auto-reload:
```bash
npm run dev
```

Build and run production:
```bash
npm run build
npm start
```

The API will be available at `http://localhost:3001`

## API Endpoints

### GET /api/funds
Retrieve all funds.

**Response:**
```json
{
  "success": true,
  "data": [
    {
      "id": 1,
      "name": "Tech Growth Fund",
      "description": "Investment fund focused on technology companies",
      "target_amount": 100000000.00,
      "current_amount": 0.00,
      "fund_type": "Growth",
      "manager": "John Doe",
      "inception_date": "2024-01-01T00:00:00.000Z",
      "created_at": "2024-10-08T10:00:00.000Z",
      "updated_at": "2024-10-08T10:00:00.000Z"
    }
  ],
  "message": "Funds retrieved successfully"
}
```

### POST /api/funds
Create a new fund.

**Request Body:**
```json
{
  "name": "Tech Growth Fund",
  "description": "Investment fund focused on technology companies",
  "target_amount": 100000000,
  "fund_type": "Growth",
  "manager": "John Doe",
  "inception_date": "2024-01-01"
}
```

**Response:**
```json
{
  "success": true,
  "data": {
    "id": 1,
    "name": "Tech Growth Fund",
    "description": "Investment fund focused on technology companies",
    "target_amount": 100000000.00,
    "current_amount": 0.00,
    "fund_type": "Growth",
    "manager": "John Doe",
    "inception_date": "2024-01-01T00:00:00.000Z",
    "created_at": "2024-10-08T10:00:00.000Z",
    "updated_at": "2024-10-08T10:00:00.000Z"
  },
  "message": "Fund created successfully"
}
```

## Database Schema

### funds table
```sql
CREATE TABLE funds (
  id SERIAL PRIMARY KEY,
  name VARCHAR(255) NOT NULL,
  description TEXT,
  target_amount DECIMAL(15,2),
  current_amount DECIMAL(15,2) DEFAULT 0,
  fund_type VARCHAR(100),
  manager VARCHAR(255),
  inception_date DATE,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
```