# Private Market Funds Management System

A comprehensive full-stack application for managing private market funds, investors, and investments with a robust RESTful API backend and modern Vue.js frontend. Features complete CRUD operations, USD standardization, comprehensive testing, and production-ready architecture.

## Project Structure

```
private_market_funds/
├── api/                  # TypeScript Express API with PostgreSQL
│   ├── src/
│   │   ├── controllers/  # API route controllers
│   │   ├── database/     # Database connection and migrations
│   │   ├── routes/       # API route definitions
│   │   ├── types/        # TypeScript type definitions
│   │   └── index.ts      # Main server file
│   ├── package.json
│   ├── tsconfig.json
│   └── README.md
│
└── frontend/             # Vue 3 frontend with Tailwind CSS
    ├── src/
    │   ├── components/   # Vue components
    │   ├── services/     # API communication
    │   ├── types/        # TypeScript interfaces
    │   └── App.vue       # Main application
    ├── package.json
    ├── vite.config.ts
    └── README.md
```

## Technology Stack

### Backend (API)
- **Runtime**: Node.js with TypeScript
- **Framework**: Express.js with comprehensive middleware
- **Database**: PostgreSQL with UUID primary keys
- **Database Driver**: Native pg driver with connection pooling
- **Testing**: Jest + Supertest with 51 comprehensive test cases
- **Validation**: Input validation and business rule enforcement
- **CORS**: Enabled for frontend communication
- **Migrations**: Idempotent database schema management

### Frontend
- **Framework**: Vue 3 with Composition API
- **Language**: TypeScript
- **Styling**: Tailwind CSS with responsive design
- **Build Tool**: Vite for fast development and optimized builds
- **HTTP Client**: Axios for API communication
- **Date Handling**: Comprehensive timezone and locale support
- **Currency**: USD standardization across all monetary values

## Features

### Complete Fund Management
- **CRUD Operations**: Create, read, update, and delete funds
- **Fund Details**: Name, vintage year, target size, status tracking
- **Status Management**: Fundraising, Investing, Closed status workflow
- **UUID Identification**: Secure, distributed-system-friendly identifiers

### Comprehensive Investor Management
- **Investor Types**: Individual, Institution, Family Office classification
- **Contact Management**: Email validation and unique constraint enforcement
- **Profile Management**: Complete CRUD operations for investor profiles

### Investment Tracking & Reporting
- **Investment Records**: Link investors to funds with amounts and dates
- **USD Standardization**: All monetary values normalized to USD
- **Date Consistency**: YYYY-MM-DD format across all date fields
- **Referential Integrity**: CASCADE delete maintains data consistency
- **Investment Queries**: By fund, by investor, or global views

### API Features
- **RESTful Design**: Consistent endpoint structure and HTTP methods
- **Robust Validation**: UUID format, email format, business rule validation
- **Error Handling**: Detailed error messages with appropriate HTTP status codes
- **Health Monitoring**: `/health` endpoint for system status checks
- **Comprehensive Testing**: 51 test cases covering all functionality

### Frontend Features
- **Modern UI**: Responsive design with Tailwind CSS
- **Real-time Updates**: Live API status and data synchronization
- **Form Validation**: Client-side validation with server-side verification
- **Error Handling**: User-friendly error messages and loading states
- **Data Visualization**: Progress indicators and structured data display

## Quick Start

### 1. Database Setup
Create a PostgreSQL database:
```sql
CREATE DATABASE private_market_funds;
```

### 2. API Setup
```bash
cd api
yarn install
cp .env.example .env
# Edit .env with your database credentials
# See DB_SETUP.md for complete database setup instructions
yarn migrate  # Creates database tables
yarn test     # Verify setup with comprehensive test suite
yarn dev      # Start development server
```
API will be available at `http://localhost:3001`

### 3. Frontend Setup
```bash
cd frontend
yarn install
yarn dev      # Start development server
```
Frontend will be available at `http://localhost:3000`

## Environment Configuration

### API (.env)
```env
NODE_ENV=development
PORT=3001
DATABASE_URL=postgresql://username:password@localhost:5432/private_market_funds

POSTGRES_HOST=localhost
POSTGRES_PORT=5432
POSTGRES_USER=your_username
POSTGRES_PASSWORD=your_password
POSTGRES_DB=private_market_funds

# Optional: Separate test database for running tests
TEST_DATABASE_URL=postgresql://username:password@localhost:5432/private_market_funds_test
```

**For complete database setup instructions, see `api/DB_SETUP.md`**

## Data Model

### Complete Database Schema

#### Funds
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

#### Investors
```sql
CREATE TABLE investors (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name VARCHAR(255) NOT NULL,
  investor_type VARCHAR(50) NOT NULL CHECK (investor_type IN ('Individual', 'Institution', 'Family Office')),
  email VARCHAR(255) NOT NULL UNIQUE,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
```

#### Investments
```sql
CREATE TABLE investments (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  investor_id UUID NOT NULL REFERENCES investors(id) ON DELETE CASCADE,
  fund_id UUID NOT NULL REFERENCES funds(id) ON DELETE CASCADE,
  amount_usd DECIMAL(15,2) NOT NULL CHECK (amount_usd > 0),
  investment_date DATE NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
```

### Key Design Features
- **UUID Primary Keys**: Better for distributed systems and security
- **Referential Integrity**: Foreign keys with CASCADE DELETE
- **Data Validation**: CHECK constraints and NOT NULL enforcement
- **Email Uniqueness**: Prevents duplicate investor registrations
- **USD Standardization**: All monetary values in USD for consistency

## API Response Format

All API responses follow this structure:
```json
{
  "success": boolean,
  "data": any,
  "error": string,
  "message": string
}
```

## Development

### Running in Development
Both applications support hot reloading:

**API:**
```bash
cd api && yarn dev
```

**Frontend:**
```bash
cd frontend && yarn dev
```

### Testing

**API Testing:**
```bash
cd api
yarn test                    # Run all 51 tests
yarn test --detectOpenHandles # Debug test issues
```

The test suite includes:
- Unit tests for all controllers
- Integration tests for complete workflows
- Database cleanup and isolation
- Input validation and error handling
- Date normalization and timezone handling

### Building for Production

**API:**
```bash
cd api
yarn build
yarn start
```

**Frontend:**
```bash
cd frontend
yarn build
yarn preview
```

## Testing the Application

### Quick Verification
1. Start the API server: `cd api && yarn dev`
2. Run tests: `cd api && yarn test` (should show 51 passing tests)
3. Check health: `curl http://localhost:3001/health`
4. Start frontend: `cd frontend && yarn dev`
5. Open `http://localhost:3000` in your browser

### Full Feature Testing
1. **Fund Management**: Create, view, edit, and delete funds
2. **Investor Management**: Add investors with different types
3. **Investment Tracking**: Record investments between investors and funds
4. **Data Consistency**: Verify USD amounts and date formatting
5. **Error Handling**: Test validation and error responses

The application includes:
- Comprehensive form validation
- Robust error handling and user feedback
- Loading states and progress indicators
- Responsive design for all screen sizes
- Real-time API status monitoring
- Data consistency and integrity checks

## Current Implementation Status

### ✅ Completed Features
- **Complete Fund Management**: Full CRUD operations with validation
- **Comprehensive Investor Management**: All investor types and operations
- **Investment Tracking**: Full investment lifecycle management
- **USD Standardization**: All monetary values normalized
- **Date Consistency**: Timezone-safe YYYY-MM-DD formatting
- **Robust Testing**: 51 test cases with full coverage
- **Database Integrity**: UUID keys, foreign keys, CASCADE delete
- **Input Validation**: Email, UUID, business rule validation
- **Error Handling**: Comprehensive error responses
- **Documentation**: Complete API and setup documentation

### 🚀 Future Enhancements
- **User Authentication & Authorization**: Role-based access control
- **Advanced Reporting**: Financial dashboards and analytics
- **File Management**: Document uploads and attachments
- **Search & Filtering**: Advanced query capabilities
- **Data Export**: CSV, PDF, Excel export functionality
- **Email Notifications**: Investment alerts and reporting
- **Audit Trail**: Change tracking and history
- **API Rate Limiting**: Security and performance controls
- **Multi-currency Support**: Beyond USD standardization

## License

MIT License - feel free to use this project as a starting point for your own applications.