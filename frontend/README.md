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

The frontend communicates with the backend API at `http://localhost:3001/api`:

- `GET /api/funds` - Retrieve all funds
- `GET /api/funds/:id` - Get a specific fund by UUID
- `POST /api/funds` - Create a new fund
- `PUT /api/funds/:id` - Update an existing fund
- `DELETE /api/funds/:id` - Delete an existing fund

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
│   ├── FundForm.vue          # Form for creating new funds
│   ├── FundList.vue          # Display list of funds with edit/copy/delete functionality
│   ├── FundLookup.vue        # Search for funds by UUID
│   ├── FundEditModal.vue     # Modal for editing existing funds
│   └── FundDeleteModal.vue   # Confirmation modal for deleting funds
├── services/
│   └── fundService.ts      # API communication layer (CRUD operations)
├── types/
│   └── fund.ts             # TypeScript interfaces
├── App.vue                 # Main application component with state management
├── main.ts                 # Application entry point
└── style.css               # Tailwind CSS imports
```

## Customization

You can customize the application by:

1. **Styling**: Modify Tailwind CSS classes or add custom CSS
2. **Fund Types**: Update the dropdown options in `FundForm.vue`
3. **API Endpoint**: Change the API base URL in `fundService.ts`
4. **Validation**: Add custom form validation rules
5. **Fields**: Add or remove fund fields by updating the interfaces and components