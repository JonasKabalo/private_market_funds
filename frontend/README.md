# Private Market Funds Frontend

A Vue 3 frontend application for managing private market funds with a clean and modern UI built using Tailwind CSS.

## Features

- **Modern UI**: Clean and responsive design with Tailwind CSS
- **Fund Management**: Add new funds and view existing ones
- **Real-time API Status**: Shows connection status to the backend API
- **Responsive Design**: Works on desktop, tablet, and mobile devices
- **TypeScript**: Type-safe development experience

## Technology Stack

- Vue 3 with Composition API
- TypeScript for type safety
- Tailwind CSS for styling
- Vite for fast development and building
- Axios for API communication

## Setup Instructions

### Prerequisites

- Node.js (v18 or higher)
- The API backend running on `http://localhost:3001`

### Installation

1. Navigate to the frontend directory:
```bash
cd frontend
```

2. Install dependencies:
```bash
npm install
```

### Running the Application

Development mode with hot reload:
```bash
npm run dev
```

The application will be available at `http://localhost:3000`

Build for production:
```bash
npm run build
```

Preview production build:
```bash
npm run preview
```

## Features Overview

### Fund Creation Form
- **Name**: Required field for fund name
- **Manager**: Optional fund manager name
- **Fund Type**: Dropdown with predefined types (Growth, Value, Private Equity, etc.)
- **Target Amount**: Optional target investment amount
- **Inception Date**: Optional fund start date
- **Description**: Optional fund description

### Fund List Display
- **Card Layout**: Each fund displayed in an attractive card
- **Fund Information**: Shows all fund details in a clean format
- **Progress Bar**: Visual representation of fund progress (current vs target amount)
- **Responsive Grid**: Adapts to different screen sizes
- **Real-time Updates**: Automatically updates when new funds are created

### API Integration
- **Status Indicator**: Shows whether the API is connected
- **Error Handling**: User-friendly error messages
- **Loading States**: Visual feedback during operations
- **Auto-refresh**: Option to refresh fund data

## API Communication

The frontend communicates with the backend API at `http://localhost:3001/api`:

- `GET /api/funds` - Retrieve all funds
- `POST /api/funds` - Create a new fund

## Development

The application uses:
- Vue 3 Composition API for reactive state management
- TypeScript interfaces for type safety
- Tailwind CSS classes for styling
- Axios service layer for API calls

### Project Structure

```
src/
├── components/
│   ├── FundForm.vue      # Form for creating new funds
│   └── FundList.vue      # Display list of funds
├── services/
│   └── fundService.ts    # API communication layer
├── types/
│   └── fund.ts           # TypeScript interfaces
├── App.vue               # Main application component
├── main.ts               # Application entry point
└── style.css             # Tailwind CSS imports
```

## Customization

You can customize the application by:

1. **Styling**: Modify Tailwind CSS classes or add custom CSS
2. **Fund Types**: Update the dropdown options in `FundForm.vue`
3. **API Endpoint**: Change the API base URL in `fundService.ts`
4. **Validation**: Add custom form validation rules
5. **Fields**: Add or remove fund fields by updating the interfaces and components