# Quick Start Guide

## Prerequisites

- **Node.js 18+** - [Download](https://nodejs.org/)
- **PostgreSQL 12+** - [Download](https://www.postgresql.org/download/)
- **npm** - Comes with Node.js

## Setup Instructions

### Step 1: Navigate to Project Directory

```bash
cd "c:\Users\DELL\OneDrive\Documents\prototype"
```

### Step 2: Install Dependencies

If you encounter PowerShell execution policy errors, use one of these options:

**Option A: Use Command Prompt (Recommended for Windows)**
```cmd
npm install
```

**Option B: Bypass PowerShell Policy**
```powershell
Set-ExecutionPolicy -ExecutionPolicy RemoteSigned -Scope CurrentUser
npm install
```

**Option C: Use Git Bash or WSL**
```bash
npm install
```

### Step 3: Set Up Environment Variables

The `.env` file is already created with development defaults. You can customize it:

```env
DB_HOST=localhost
DB_PORT=5432
DB_USERNAME=postgres
DB_PASSWORD=postgres
DB_NAME=auth_db
PORT=3000
NODE_ENV=development
```

### Step 4: Create PostgreSQL Database

**Option A: Using PostgreSQL CLI**
```bash
psql -U postgres -c "CREATE DATABASE auth_db;"
```

**Option B: Using pgAdmin UI**
1. Open pgAdmin
2. Right-click Databases → Create → Database
3. Name: `auth_db`

**Option C: Using Docker (Recommended)**
```bash
docker-compose up
```

This automatically creates the database!

### Step 5: Run Database Migrations

```bash
npm run migration:run
```

### Step 6: Seed Initial Data

```bash
npm run seed
```

### Step 7: Start Development Server

```bash
npm run dev
```

Server will run on `http://localhost:3000`

## Verify Installation

Open your browser and visit:

```
http://localhost:3000/api/health
```

You should see:
```json
{
  "status": "OK",
  "timestamp": "2026-07-03T..."
}
```

## Next Steps

1. **Get API Docs**
   ```
   GET http://localhost:3000/api/docs
   ```

2. **Test Registration**
   ```bash
   curl -X POST http://localhost:3000/api/auth/register \
     -H "Content-Type: application/json" \
     -d '{
       "email": "test@example.com",
       "password": "SecurePass123!",
       "firstName": "John",
       "lastName": "Doe"
     }'
   ```

3. **Configure OAuth** (Optional)
   - Add Google Client ID and Secret to `.env`
   - Add GitHub Client ID and Secret to `.env`

4. **Configure Email** (Optional)
   - Set up SMTP credentials in `.env`
   - Test with: `npm test`

## Troubleshooting

### PowerShell Security Error
```powershell
# Option 1: Use Command Prompt instead
# Option 2: Temporarily bypass policy
Set-ExecutionPolicy -ExecutionPolicy Bypass -Scope Process
npm install
```

### Database Connection Error
```
Error: connect ECONNREFUSED
```

Make sure PostgreSQL is running:
- **Windows**: Open Services → Start PostgreSQL
- **Mac**: `brew services start postgresql`
- **Linux**: `sudo systemctl start postgresql`

### Port Already in Use
If port 3000 is already in use:
```env
# Change in .env file
PORT=3001
```

### Docker Setup Issues
```bash
# View logs
docker-compose logs -f

# Reset everything
docker-compose down -v
docker-compose up
```

## Available Commands

```bash
# Development
npm run dev              # Start dev server with hot reload
npm run build           # Build TypeScript to JavaScript
npm start               # Run production build

# Database
npm run migration:run   # Run pending migrations
npm run migration:revert # Revert last migration
npm run seed            # Seed initial data

# Testing
npm test                # Run all tests
npm run test:watch     # Run tests in watch mode
npm run test:coverage  # Generate coverage report

# Linting
npm run lint            # Check code style
npm run format          # Format code with Prettier

# Docker
docker-compose up       # Start all services
docker-compose down     # Stop all services
```

## Project Structure

```
.
├── src/
│   ├── config/       # Database, OAuth configuration
│   ├── entities/     # TypeORM entities (database models)
│   ├── controllers/  # Request handlers
│   ├── services/     # Business logic
│   ├── routes/       # API routes
│   ├── middlewares/  # Express middlewares
│   ├── utils/        # Utilities, validators
│   ├── seeds/        # Database seeding
│   └── app.ts        # Express app setup
├── tests/            # Test files
├── dist/             # Compiled JavaScript (after build)
├── .env              # Environment variables (local)
├── .env.example      # Environment template
├── docker-compose.yml # Docker configuration
└── package.json      # Dependencies
```

## Support

For issues:
1. Check the main README.md
2. Review error logs in console
3. Verify database connection
4. Check environment variables

---

**Need Help?** See [README.md](./README.md) for detailed documentation.
