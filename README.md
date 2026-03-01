# HeartGuard - Local Setup Guide

Follow these steps to run HeartGuard on your local machine using VS Code.

## Prerequisites

- **Node.js:** Version 20 or higher
- **PostgreSQL:** A running PostgreSQL instance
- **VS Code:** Recommended editor

## Getting Started

1. **Clone/Download the Project:**
   Ensure all files from the Replit project are in your local folder.

2. **Install Dependencies:**
   Open your terminal in the project root and run:
   ```bash
   npm install
   ```

3. **Environment Variables:**
   Create a `.env` file in the root directory and add your PostgreSQL connection string:
   ```env
   DATABASE_URL=postgresql://username:password@localhost:5432/heartguard
   SESSION_SECRET=your_random_secret_here
   ```

4. **Database Setup:**
   Push the schema to your local database:
   ```bash
   npm run db:push
   ```

5. **Start the Application:**
   Run the development server:
   ```bash
   npm run dev
   ```
   The application will be available at `http://localhost:5000`.

## Scripts

- `npm run dev`: Starts the backend and frontend in development mode.
- `npm run build`: Builds the project for production.
- `npm run start`: Starts the production server.
- `npm run check`: Runs type checking.
