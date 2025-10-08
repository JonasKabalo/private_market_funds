# Private Market Funds Management System

A full-stack application for managing private market funds with a RESTful API backend and modern Vue.js frontend.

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
- **Framework**: Express.js
- **Database**: PostgreSQL
- **ORM**: Native pg driver
- **CORS**: Enabled for frontend communication

### Frontend
- **Framework**: Vue 3 with Composition API
- **Language**: TypeScript
- **Styling**: Tailwind CSS
- **Build Tool**: Vite
- **HTTP Client**: Axios

## Features

### API Endpoints
- `GET /api/funds` - Retrieve all funds
- `POST /api/funds` - Create a new fund
- `GET /health` - API health check

### Frontend Features
- Modern, responsive UI with Tailwind CSS
- Fund creation form with validation
- Fund list with card-based layout
- Real-time API status indicator
- Progress bars for fund targets
- Error handling and loading states

## Quick Start

### 1. Database Setup
Create a PostgreSQL database:
```sql
CREATE DATABASE private_market_funds;
```

### 2. API Setup
```bash
cd api
npm install
cp .env.example .env
# Edit .env with your database credentials
npm run dev
```
API will be available at `http://localhost:3001`

### 3. Frontend Setup
```bash
cd frontend
npm install
npm run dev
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
```

## Data Model

### Fund Schema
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
cd api && npm run dev
```

**Frontend:**
```bash
cd frontend && npm run dev
```

### Building for Production

**API:**
```bash
cd api
npm run build
npm start
```

**Frontend:**
```bash
cd frontend
npm run build
npm run preview
```

## Testing the Application

1. Start the API server
2. Start the frontend development server
3. Open `http://localhost:3000` in your browser
4. Create a new fund using the form
5. View the fund in the list below

The application includes:
- Form validation
- Error handling
- Loading states
- Responsive design
- Real-time API status

## Next Steps

This is a basic implementation. You can extend it with:
- User authentication
- Fund editing and deletion
- Investment tracking
- Financial reporting
- File uploads
- Advanced search and filtering
- Data visualization
- Email notifications

## License

MIT License - feel free to use this project as a starting point for your own applications.