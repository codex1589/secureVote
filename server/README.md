# SecureVote Backend Server

This is the Node.js Express server for the SecureVote application, using Prisma ORM with PostgreSQL.

## Prerequisites

Before setting up the server, ensure you have the following installed on your machine:

- **Node.js** (v18 or higher recommended)
- **npm** (usually comes with Node.js)
- **PostgreSQL** (v13 or higher)

## Setup Instructions

Follow these steps to get the server running on a new machine:

### 1. Clone/Navigate to the Server Directory
```bash
cd voter-app/server
```

### 2. Install Dependencies
```bash
npm install
```

### 3. Environment Configuration
Create a `.env` file in the `server` directory (you can copy the provided structure below):

```env
PORT=5000
DATABASE_URL="postgresql://postgres:YOUR_PASSWORD@localhost:5432/voter_db?schema=public"
JWT_SECRET="your_secure_jwt_secret"
DEMO_OTP="123456"
```

**Note:** Replace `YOUR_PASSWORD` with your actual PostgreSQL password. Ensure the database `voter_db` exists or will be created by Prisma.

### 4. Database Setup (Prisma)
To sync the database schema with your PostgreSQL instance, run:

```bash
# Push the schema to the database (creates tables)
npx prisma db push

# (Optional) Generate the Prisma Client
npx prisma generate
```

### 5. Running the Server

#### Development Mode (with hot-reload)
```bash
npm run dev
```

#### Production Mode
```bash
npm start
```

The server will be available at `http://localhost:5000`.

## API Routes

- **Auth:**
  - `POST /api/auth/register/citizen` - Citizen registration
  - `POST /api/auth/login/citizen` - Citizen login with OTP
  - `POST /api/auth/login/admin` - Admin login with password
- **Elections:**
  - `GET /api/elections` - List all elections
  - `POST /api/elections` - Create a new election (Admin)
- **Votes:**
  - `POST /api/votes` - Cast a vote
  - `GET /api/votes/results/:electionId` - Get election results

## Troubleshooting

- **Database Connection Error:** Ensure your PostgreSQL service is running and the credentials in `.env` are correct.
- **Prisma Issues:** If you make changes to `prisma/schema.prisma`, run `npx prisma db push` to update your database.


# folloe the steps to run my project 
C:\Miniproject\secureVote\server
npm start
2.C:\Miniproject\secureVote\blockchain
npx hardhat node
3.C:\Miniproject\secureVote\blockchain
npx hardhat run scripts/deploy.js --network localhost
4 C:\Miniproject\secureVote
npx expo start -c
5C:\Miniproject\secureVote\face_service
venv\Scripts\activate 
python -m uvicorn main:app --reload --port 8000