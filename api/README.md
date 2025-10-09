# Private Market Funds API

A comprehensive RESTful API for managing private market funds, investors, and investments built with TypeScript, Express, and PostgreSQL.

## Features

### Core Functionality
- **Fund Management** - Complete CRUD operations for private market funds
- **Investor Management** - Manage individual, institutional, and family office investors  
- **Investment Tracking** - Track investments between investors and funds with USD standardization
- **Comprehensive Testing** - 51 test cases covering unit, integration, and API endpoints

### Technical Features
- **TypeScript** for full type safety and better developer experience
- **PostgreSQL** database with UUID primary keys and referential integrity
- **Automatic Migrations** - Database schema setup with idempotent table creation
- **CORS Support** - Configured for frontend integration
- **Robust Error Handling** - Consistent API responses with proper HTTP status codes
- **Input Validation** - UUID format validation, email validation, and business rule enforcement
- **Currency Standardization** - All monetary values normalized to USD
- **Date Normalization** - Consistent YYYY-MM-DD date formatting across all endpoints

## Setup Instructions

### Prerequisites

- Node.js (v18 or higher)
- PostgreSQL (v12 or higher)
- Yarn package manager

### Installation

1. Navigate to the api directory:
```bash
cd api
```

2. Install dependencies:
```bash
yarn install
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

# Optional: Test database for running tests
TEST_DATABASE_URL=postgresql://username:password@localhost:5432/private_market_funds_test
```

### Database Setup

**For complete database setup instructions, see `DB_SETUP.md`**

Quick setup:
```sql
CREATE DATABASE private_market_funds;
-- Optionally create a test database:
CREATE DATABASE private_market_funds_test;
```

### Running the Application

Development mode with auto-reload:
```bash
yarn dev
```

Build and run production:
```bash
yarn build
yarn start
```

Run database migrations (creates tables if they don't exist):
```bash
yarn migrate
```

Run tests:
```bash
yarn test
```

The API will be available at `http://localhost:3001`

### Health Check

Verify the API is running:
```bash
curl http://localhost:3001/health
```

Response:
```json
{
  "status": "OK",
  "message": "Private Market Funds API is running", 
  "timestamp": "2024-10-09T15:30:00.000Z"
}
```

## API Endpoints

All API responses follow a consistent format:
```json
{
  "success": boolean,
  "data": object | array | null,
  "message": string,
  "error": string (only when success: false)
}
```

### Fund Management

#### GET /api/funds
Retrieve all funds.

#### GET /api/funds/:id  
Get a specific fund by UUID.

#### POST /api/funds
Create a new fund.
```json
{
  "name": "Tech Growth Fund I",
  "vintage_year": 2024,
  "target_size_usd": 100000000,
  "status": "Fundraising"
}
```

#### PUT /api/funds/:id
Update a fund (partial updates supported).

#### DELETE /api/funds/:id
Delete a fund and all associated investments.

### Investor Management

#### GET /api/investors
Retrieve all investors.

#### GET /api/investors/:id
Get a specific investor by UUID.

#### POST /api/investors
Create a new investor.
```json
{
  "name": "John Doe",
  "investor_type": "Individual",
  "email": "john@example.com"
}
```
**Investor types:** Individual, Institution, Family Office

#### PUT /api/investors/:id
Update investor information.

#### DELETE /api/investors/:id
Delete an investor and all associated investments.

### Investment Management

#### GET /api/investments
Retrieve all investments across all funds.

#### GET /api/funds/:fund_id/investments
Get all investments for a specific fund.

#### GET /api/investments/:id
Get a specific investment by UUID.

#### POST /api/funds/:fund_id/investments
Create a new investment.
```json
{
  "investor_id": "550e8400-e29b-41d4-a716-446655440000",
  "amount_usd": 5000000,
  "investment_date": "2024-10-09"
}
```

#### PUT /api/investments/:id
Update investment details.

#### DELETE /api/investments/:id
Delete an investment record.

## Database Schema

### Tables

#### funds
- **id**: UUID (Primary Key)
- **name**: VARCHAR(255) - Fund name
- **vintage_year**: INTEGER - Year established (1900 to current year + 10)
- **target_size_usd**: DECIMAL(15,2) - Target fund size in USD  
- **status**: VARCHAR(50) - Fund status (Fundraising, Investing, Closed)
- **created_at**: TIMESTAMP - Creation timestamp

#### investors
- **id**: UUID (Primary Key)
- **name**: VARCHAR(255) - Investor name
- **investor_type**: VARCHAR(50) - Type (Individual, Institution, Family Office)
- **email**: VARCHAR(255) - Email address (unique, validated)
- **created_at**: TIMESTAMP - Creation timestamp

#### investments
- **id**: UUID (Primary Key)
- **investor_id**: UUID (Foreign Key → investors.id)
- **fund_id**: UUID (Foreign Key → funds.id)
- **amount_usd**: DECIMAL(15,2) - Investment amount in USD
- **investment_date**: DATE - Date of investment
- **created_at**: TIMESTAMP - Creation timestamp

All tables use CASCADE DELETE for referential integrity.

## Testing

The API includes comprehensive test coverage:

```bash
# Run all tests
yarn test

# Tests include:
# - 51 test cases covering all endpoints
# - Unit tests for controllers
# - Integration tests for complete workflows
# - Database cleanup and isolation
# - Input validation and error handling
```

## Architecture

### Key Components
- **Controllers** (`src/controllers/`) - Request handling and business logic
- **Routes** (`src/routes/`) - Express route definitions
- **Database** (`src/database/`) - PostgreSQL connection and migrations
- **Types** (`src/types/`) - TypeScript interfaces and type definitions
- **Tests** (`src/__tests__/`) - Comprehensive test suite with `testApp.ts` for consistent testing

### Design Decisions
- **UUID Primary Keys** - Better for distributed systems and security
- **USD Standardization** - All monetary values converted to USD for consistency
- **Date Normalization** - All dates returned as YYYY-MM-DD strings
- **Comprehensive Validation** - Input validation at API and database levels
- **Referential Integrity** - CASCADE DELETE ensures data consistency