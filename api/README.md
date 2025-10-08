# Private Market Funds API

A RESTful API for managing private market funds built with TypeScript, Express, and PostgreSQL.

## Features

- **GET /api/funds** - Retrieve all funds
- **GET /api/funds/:id** - Get a fund by ID
- **POST /api/funds** - Create a new fund
- **PUT /api/funds/:id** - Update a fund
- **DELETE /api/funds/:id** - Delete a fund
- TypeScript for type safety
- PostgreSQL database integration with UUID support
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
      "id": "550e8400-e29b-41d4-a716-446655440000",
      "name": "Tech Growth Fund I",
      "vintage_year": 2024,
      "target_size_usd": 100000000.00,
      "status": "Fundraising",
      "created_at": "2024-10-08T10:00:00.000Z"
    }
  ],
  "message": "Funds retrieved successfully"
}
```

### GET /api/funds/:id
Get a fund by its UUID.

**Response:**
```json
{
  "success": true,
  "data": {
    "id": "550e8400-e29b-41d4-a716-446655440000",
    "name": "Tech Growth Fund I",
    "vintage_year": 2024,
    "target_size_usd": 100000000.00,
    "status": "Fundraising",
    "created_at": "2024-10-08T10:00:00.000Z"
  },
  "message": "Fund retrieved successfully"
}
```

### POST /api/funds
Create a new fund.

**Request Body:**
```json
{
  "name": "Tech Growth Fund I",
  "vintage_year": 2024,
  "target_size_usd": 100000000,
  "status": "Fundraising"
}
```

**Response:**
```json
{
  "success": true,
  "data": {
    "id": "550e8400-e29b-41d4-a716-446655440000",
    "name": "Tech Growth Fund I",
    "vintage_year": 2024,
    "target_size_usd": 100000000.00,
    "status": "Fundraising",
    "created_at": "2024-10-08T10:00:00.000Z"
  },
  "message": "Fund created successfully"
}
```

### PUT /api/funds/:id
Update an existing fund.

**Request Body (all fields optional):**
```json
{
  "name": "Updated Fund Name",
  "vintage_year": 2025,
  "target_size_usd": 150000000,
  "status": "Investing"
}
```

**Response:**
```json
{
  "success": true,
  "data": {
    "id": "550e8400-e29b-41d4-a716-446655440000",
    "name": "Updated Fund Name",
    "vintage_year": 2025,
    "target_size_usd": 150000000.00,
    "status": "Investing",
    "created_at": "2024-10-08T10:00:00.000Z"
  },
  "message": "Fund updated successfully"
}
```

### DELETE /api/funds/:id
Delete an existing fund.

**Response:**
```json
{
  "success": true,
  "data": {
    "id": "550e8400-e29b-41d4-a716-446655440000",
    "name": "Tech Growth Fund I"
  },
  "message": "Fund deleted successfully"
}
```

## Database Schema

### funds table
```sql
CREATE TABLE funds (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name VARCHAR(255) NOT NULL,
  vintage_year INTEGER NOT NULL,
  target_size_usd DECIMAL(15,2) NOT NULL,
  status VARCHAR(50) NOT NULL CHECK (status IN ('Fundraising', 'Investing', 'Closed')),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
```

### Field Descriptions
- **id**: Unique UUID identifier for the fund
- **name**: Name of the fund
- **vintage_year**: Year the fund was established (1900 - current year + 10)
- **target_size_usd**: Target size of the fund in USD
- **status**: Fund status (Fundraising, Investing, or Closed)
- **created_at**: Timestamp when the fund was created