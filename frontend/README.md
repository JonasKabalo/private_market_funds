# Private Market Funds Frontend

A comprehensive Vue 3 frontend application for managing private market funds with a modern, responsive UI. Features complete fund management capabilities including creation, editing, lookup, and deletion with real-time API integration and robust error handling.

## Features

### Core Fund Management
- **Complete CRUD Operations**: Create, read, update, and delete funds
- **Fund Lookup by UUID**: Search and find specific funds instantly
- **Real-time Validation**: Form validation with immediate feedback
- **Status Management**: Fundraising, Investing, and Closed status workflow
- **USD Currency Display**: Properly formatted monetary values

### User Experience
- **Modern Responsive UI**: Clean design with Tailwind CSS that works on all devices
- **Real-time API Status**: Live connection indicator with color-coded status
- **Interactive Components**: Modals, dropdowns, and form controls with smooth animations
- **Copy-to-Clipboard**: One-click copying of fund UUIDs
- **Toast Notifications**: Success and error feedback throughout the application
- **Loading States**: Visual feedback during all API operations

### Technical Features
- **TypeScript Integration**: Full type safety across all components and services
- **Composition API**: Modern Vue 3 reactive state management
- **Error Boundaries**: Comprehensive error handling and user feedback
- **Date Handling**: Consistent date formatting and timezone support
- **Form Validation**: Client-side validation with server-side verification

## Technology Stack

- **Vue 3**: Latest Vue framework with Composition API and reactive state management
- **TypeScript**: Full type safety with interfaces for all data structures
- **Tailwind CSS**: Utility-first CSS framework for responsive, modern design
- **Vite**: Lightning-fast build tool with hot module replacement
- **Axios**: HTTP client for robust API communication with error handling
- **Modern Browser APIs**: Clipboard API, localStorage, and responsive design features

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
yarn install
```

### Running the Application

Development mode with hot reload:
```bash
yarn dev
```

The application will be available at `http://localhost:3000`

Build for production:
```bash
yarn build
```

Preview production build:
```bash
yarn preview
```

Lint and format code:
```bash
yarn lint    # Check code quality
yarn format  # Format code with Prettier
```

## Features Overview

### Fund Lookup
- **Search by ID**: Look up any fund by entering its UUID
- **Real-time Validation**: UUID format validation with helpful error messages
- **Fund Details Display**: Shows complete fund information when found
- **Quick Actions**: Edit found funds directly from the lookup results
- **Copy to Clipboard**: Copy fund IDs with a single click

### Fund Creation Form
- **Name**: Required field for fund name
- **Vintage Year**: Required year the fund was established (1900 - current year + 10)
- **Target Size USD**: Required target investment amount in USD
- **Status**: Required status selection (Fundraising, Investing, or Closed)
- **Real-time Validation**: Form validation with helpful error messages

### Fund List Display
- **Card Layout**: Each fund displayed in an attractive card with status badges
- **Fund Information**: Shows name, vintage year, target size, creation date, and UUID
- **Status Badges**: Color-coded status indicators (blue for Fundraising, green for Investing, gray for Closed)
- **Copy Fund ID**: Click the copy icon next to any fund ID to copy the full UUID
- **Edit Functionality**: Edit button on each card to modify fund details
- **Responsive Grid**: Adapts to different screen sizes
- **Real-time Updates**: Automatically updates when funds are created or modified

### Fund Editing
- **Modal Interface**: Clean modal overlay for editing fund details
- **Pre-populated Form**: All current fund values are loaded for editing
- **Partial Updates**: Only sends changed fields to the API for efficiency
- **Change Detection**: Submit button only enabled when changes are made
- **Real-time Validation**: Same validation as creation form
- **Success Feedback**: Visual confirmation when updates are successful

### Fund Deletion
- **Safe Deletion**: Confirmation modal with fund details display
- **Type to Confirm**: User must type "DELETE" to confirm the action
- **Complete Fund Info**: Shows all fund details before deletion
- **Visual Warning**: Red warning icons and colors indicate destructive action
- **Immediate UI Update**: Removes fund from list immediately after successful deletion
- **Success Feedback**: Toast notification confirms successful deletion

### API Integration
- **Status Indicator**: Shows whether the API is connected with color-coded indicator
- **Error Handling**: User-friendly error messages for all operations
- **Loading States**: Visual feedback during all operations (create, update, lookup)
- **Auto-refresh**: Option to refresh fund data
- **Toast Notifications**: Success messages for copy operations

## API Communication

The frontend communicates with the comprehensive backend API at `http://localhost:3001/api`:

### Fund Endpoints
- `GET /api/funds` - Retrieve all funds with status indicators
- `GET /api/funds/:id` - Get specific fund details by UUID
- `POST /api/funds` - Create new fund with validation
- `PUT /api/funds/:id` - Update existing fund (partial updates supported)
- `DELETE /api/funds/:id` - Delete fund and associated investments
- `GET /health` - API health check for connection status

### Response Format
All API responses follow a consistent structure:
```json
{
  "success": boolean,
  "data": object | array | null,
  "message": string,
  "error": string (only when success: false)
}
```

### Error Handling
The frontend handles various error scenarios:
- **Network Errors**: Connection issues with retry mechanisms
- **Validation Errors**: 400 responses with detailed field validation
- **Not Found Errors**: 404 responses for invalid UUIDs
- **Server Errors**: 500 responses with user-friendly messages
- **Timeout Handling**: Request timeouts with appropriate feedback

## Development

### Architecture & Design Patterns

The application uses modern Vue 3 patterns and best practices:
- **Composition API**: Reactive state management with ref, reactive, and computed
- **TypeScript Interfaces**: Strongly typed components and services
- **Service Layer Pattern**: Centralized API communication with error handling
- **Component Composition**: Reusable, focused components with clear responsibilities
- **Reactive State**: Global state management without external dependencies

### Project Structure

```
src/
├── components/
│   ├── FundForm.vue          # Creation form with validation
│   ├── FundList.vue          # Responsive grid display with actions
│   ├── FundLookup.vue        # UUID-based search functionality
│   ├── FundEditModal.vue     # Modal editing with change detection
│   └── FundDeleteModal.vue   # Safe deletion with confirmation
├── services/
│   └── fundService.ts        # Axios-based API layer with error handling
├── types/
│   └── fund.ts               # TypeScript interfaces and types
├── App.vue                   # Main app with state and API status
├── main.ts                   # Application bootstrap
└── style.css                 # Tailwind configuration and custom styles
```

### Key Development Features
- **Hot Module Replacement**: Instant updates during development
- **TypeScript Compilation**: Real-time type checking and error detection  
- **ESLint Integration**: Code quality enforcement
- **Prettier Formatting**: Consistent code style
- **Vite Dev Server**: Fast builds and optimized development experience

## Customization & Extension

### Styling Customization
1. **Tailwind Configuration**: Modify `tailwind.config.js` for theme customization
2. **Component Styling**: Update Tailwind classes in Vue components
3. **Custom CSS**: Add custom styles in `src/style.css` for specific requirements
4. **Color Scheme**: Customize status colors and brand colors in components

### Functional Extensions
1. **Additional Fields**: 
   - Update `Fund` interface in `types/fund.ts`
   - Modify form components to include new fields
   - Update API service calls accordingly

2. **New Features**:
   - Add investor management components
   - Implement investment tracking interfaces
   - Create reporting and analytics views
   - Add user authentication components

3. **API Integration**:
   - Extend `fundService.ts` for additional endpoints
   - Add new service files for investors and investments
   - Implement pagination and filtering

### Configuration Options
1. **API Endpoint**: Change base URL in `fundService.ts`
2. **Validation Rules**: Modify form validation in components  
3. **Status Options**: Update fund status dropdown options
4. **Date Formatting**: Customize date display formats
5. **Currency Display**: Modify USD formatting and locale settings

### Performance Optimization
1. **Code Splitting**: Implement route-based code splitting
2. **Lazy Loading**: Add lazy loading for large datasets
3. **Caching**: Implement API response caching
4. **Bundle Optimization**: Configure Vite for production builds