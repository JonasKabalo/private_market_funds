# Complete PostgreSQL User & Database Setup Guide

## Step 1: Connect to PostgreSQL as Superuser

```bash
psql -U postgres
```

Enter your postgres password when prompted.

---

## Step 2: Create User, Database, and Grant All Permissions

Once connected, run these SQL commands:

```sql
-- Create the user with password
CREATE USER jonas WITH PASSWORD 'azerty00';

-- Create the database with jonas as owner
CREATE DATABASE private_market_funds OWNER jonas;

-- Connect to the new database
\c private_market_funds

-- Grant all privileges on the database
GRANT ALL PRIVILEGES ON DATABASE private_market_funds TO jonas;

-- Grant usage and create on schema public
GRANT ALL ON SCHEMA public TO jonas;
GRANT CREATE ON SCHEMA public TO jonas;

-- Make jonas the owner of the public schema
ALTER SCHEMA public OWNER TO jonas;

-- Grant all privileges on all existing tables and sequences
GRANT ALL PRIVILEGES ON ALL TABLES IN SCHEMA public TO jonas;
GRANT ALL PRIVILEGES ON ALL SEQUENCES IN SCHEMA public TO jonas;

-- Set default privileges for future tables and sequences
ALTER DEFAULT PRIVILEGES IN SCHEMA public GRANT ALL ON TABLES TO jonas;
ALTER DEFAULT PRIVILEGES IN SCHEMA public GRANT ALL ON SEQUENCES TO jonas;

-- Exit PostgreSQL
\q
```

---

## Step 3: Test Connection String

Verify your connection string works:

```bash
psql postgresql://jonas:azerty00@localhost:5432/private_market_funds
```

If successful, you'll see:
```
private_market_funds=>
```

---

## Quick Reference Commands

```bash
# Connect as postgres superuser
psql -U postgres

# Connect to specific database with user
psql -U jonas -d private_market_funds

# Connect using connection string
psql postgresql://jonas:azerty00@localhost:5432/private_market_funds

# List all databases
psql -U postgres -c "\l"

# List all users
psql -U postgres -c "\du"

# Drop database (if needed)
psql -U postgres -c "DROP DATABASE private_market_funds;"

# Drop user (if needed)
psql -U postgres -c "DROP USER jonas;"
```

---

## Complete One-Time Setup Script

Copy and paste this entire block after connecting as postgres:

```sql
-- Create user
CREATE USER jonas WITH PASSWORD 'azerty00';

-- Create database
CREATE DATABASE private_market_funds OWNER jonas;

-- Connect to database
\c private_market_funds

-- Grant all privileges
GRANT ALL PRIVILEGES ON DATABASE private_market_funds TO jonas;
GRANT ALL ON SCHEMA public TO jonas;
GRANT CREATE ON SCHEMA public TO jonas;
ALTER SCHEMA public OWNER TO jonas;
GRANT ALL PRIVILEGES ON ALL TABLES IN SCHEMA public TO jonas;
GRANT ALL PRIVILEGES ON ALL SEQUENCES IN SCHEMA public TO jonas;
ALTER DEFAULT PRIVILEGES IN SCHEMA public GRANT ALL ON TABLES TO jonas;
ALTER DEFAULT PRIVILEGES IN SCHEMA public GRANT ALL ON SEQUENCES TO jonas;

-- Exit
\q
```

---

## Troubleshooting

**If user already exists:**
```sql
DROP USER jonas;
-- Then recreate
CREATE USER jonas WITH PASSWORD 'azerty00';
```

**If database already exists:**
```sql
DROP DATABASE private_market_funds;
-- Then recreate
CREATE DATABASE private_market_funds OWNER jonas;
```

**If you get "permission denied" errors:**
```sql
-- Connect as postgres
psql -U postgres -d private_market_funds

-- Re-run all GRANT commands
ALTER SCHEMA public OWNER TO jonas;
GRANT ALL ON SCHEMA public TO jonas;
GRANT CREATE ON SCHEMA public TO jonas;
```

---

## Environment Variables (.env)

After setup, use these in your API:

```env
NODE_ENV=development
PORT=3001
DATABASE_URL=postgresql://jonas:azerty00@localhost:5432/private_market_funds

POSTGRES_HOST=localhost
POSTGRES_PORT=5432
POSTGRES_USER=jonas
POSTGRES_PASSWORD=azerty00
POSTGRES_DB=private_market_funds
```

---

## Summary

✅ User created: `jonas`  
✅ Password: `azerty00`  
✅ Database created: `private_market_funds`  
✅ Full permissions granted  
✅ Schema ownership transferred  
✅ Ready for your API to use!