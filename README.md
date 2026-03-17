# SkillSwap Platform

A web-based skill exchange platform where users can trade skills without money. Users can list skills they can teach and skills they want to learn, and the system matches users based on mutual skill requirements.

## Features

- 🔐 **User Authentication** - Secure JWT-based authentication with refresh tokens
- 👤 **User Profiles** - Manage your profile and showcase your skills
- 🎯 **Skill Matching** - Smart bidirectional matching algorithm
- 📨 **Request Management** - Send, accept, reject, and manage skill exchange requests
- ⭐ **Feedback System** - Rate and review completed skill exchanges
- 📱 **Responsive Design** - Works on desktop, tablet, and mobile

## Tech Stack

### Frontend
- React 18
- Vite (Build tool)
- React Router (Routing)
- Zustand (State management)
- Axios (HTTP client)

### Backend
- Node.js
- Express.js
- MongoDB + Mongoose
- JWT (Authentication)
- bcryptjs (Password hashing)

## Project Structure

```
skillswap/
├── client/          # React frontend
│   ├── src/
│   │   ├── components/
│   │   ├── pages/
│   │   ├── store/
│   │   ├── services/
│   │   └── utils/
│   └── package.json
├── server/          # Node.js backend
│   ├── src/
│   │   ├── config/
│   │   ├── models/
│   │   ├── controllers/
│   │   ├── services/
│   │   ├── middleware/
│   │   ├── routes/
│   │   └── utils/
│   └── package.json
└── package.json     # Root package for scripts
```

## Getting Started

### Prerequisites

- Node.js (v18 or higher)
- MongoDB (local installation or MongoDB Atlas account)
- npm or yarn

### Installation

1. **Clone the repository** (or navigate to the project folder)
   ```bash
   cd skillswap
   ```

2. **Install dependencies**
   ```bash
   npm run install-all
   ```

   Or manually:
   ```bash
   npm install
   cd server && npm install
   cd ../client && npm install
   ```

3. **Configure environment variables**

   Copy the example env file in the server folder:
   ```bash
   cd server
   cp .env.example .env
   ```

   Edit `server/.env` and update:
   - `MONGODB_URI` - Your MongoDB connection string
   - `JWT_SECRET` - A secure random string for JWT signing
   - `JWT_REFRESH_SECRET` - A secure random string for refresh tokens
   - Other configuration as needed

4. **Start MongoDB**

   If using local MongoDB:
   ```bash
   mongod
   ```

   Or use MongoDB Atlas (cloud) - update MONGODB_URI in .env

5. **Start the development servers**

   Option 1 - Start both servers concurrently (from root):
   ```bash
   npm run dev
   ```

   Option 2 - Start separately:
   ```bash
   # Terminal 1 - Backend
   npm run server

   # Terminal 2 - Frontend
   npm run client
   ```

6. **Access the application**
   - Frontend: http://localhost:5173
   - Backend API: http://localhost:5000
   - API Health Check: http://localhost:5000/health

## Available Scripts

### Root Directory
- `npm run dev` - Start both client and server concurrently
- `npm run server` - Start backend only
- `npm run client` - Start frontend only
- `npm run install-all` - Install all dependencies

### Server (/server)
- `npm run dev` - Start development server with nodemon
- `npm start` - Start production server
- `npm test` - Run tests
- `npm run seed:skills` - Seed the database with initial skills

### Client (/client)
- `npm run dev` - Start Vite development server
- `npm run build` - Build for production
- `npm run preview` - Preview production build

## Application Features

### User Flow

1. **Registration & Login**
   - Create an account with email and password
   - Secure authentication with JWT tokens
   - Automatic token refresh

2. **Profile Setup**
   - Add personal information (name, bio, location)
   - Add skills you can teach with proficiency levels
   - Add skills you want to learn with desired levels

3. **Find Matches**
   - Browse users who teach what you want to learn
   - See users who want to learn what you can teach
   - Filter by location (city, country)
   - View match scores based on skill compatibility

4. **Send Exchange Requests**
   - Send requests to matched users
   - Specify which skill you'll teach and which you want to learn
   - Include a personal message and proposed meeting date

5. **Manage Requests**
   - View received requests (awaiting your response)
   - View sent requests (awaiting their response)
   - Accept, reject, or cancel requests
   - Mark completed exchanges

6. **Rate & Review**
   - After completing an exchange, rate your experience (1-5 stars)
   - Write a review about the teaching quality
   - Build your reputation through positive ratings

### Pages

- **Dashboard** (`/dashboard`) - Overview of your account, stats, and quick actions
- **Profile** (`/profile`) - Manage your profile and skills
- **Matches** (`/matches`) - Find compatible skill exchange partners
- **Requests** (`/requests`) - Manage sent and received exchange requests
- **Rate Exchange** (`/rate/:requestId`) - Submit ratings for completed exchanges

## API Endpoints

### Authentication
- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - Login user
- `POST /api/auth/logout` - Logout user
- `POST /api/auth/refresh` - Refresh access token
- `GET /api/auth/me` - Get current user

### Users
- `GET /api/users/:id` - Get user profile
- `PUT /api/users/profile` - Update own profile
- `GET /api/users/:id/ratings` - Get user ratings

### Skills
- `GET /api/skills` - List all skills
- `POST /api/users/skills/teach` - Add skill to teach
- `DELETE /api/users/skills/teach/:id` - Remove skill to teach
- `POST /api/users/skills/learn` - Add skill to learn
- `DELETE /api/users/skills/learn/:id` - Remove skill to learn

### Matches
- `GET /api/matches` - Get matched users
- `GET /api/matches/:userId` - Get match details

### Requests
- `POST /api/requests` - Create exchange request
- `GET /api/requests/sent` - Get sent requests
- `GET /api/requests/received` - Get received requests
- `PUT /api/requests/:id/accept` - Accept request
- `PUT /api/requests/:id/reject` - Reject request
- `PUT /api/requests/:id/complete` - Mark as completed
- `PUT /api/requests/:id/cancel` - Cancel request

### Ratings
- `POST /api/ratings` - Submit rating
- `GET /api/ratings/request/:id` - Get ratings for request

## Development Roadmap

### Phase 1: Foundation ✅
- [x] Project setup
- [x] Basic server and client configuration
- [x] MongoDB connection
- [x] Environment setup

### Phase 2: Authentication ✅
- [x] User model
- [x] JWT authentication with refresh tokens
- [x] Login/Register forms
- [x] Protected routes
- [x] Secure cookie-based token management

### Phase 3: Profiles & Skills ✅
- [x] Skill model with categories
- [x] User profile management
- [x] Add/remove/update skills to teach
- [x] Add/remove/update skills to learn
- [x] Proficiency levels and experience tracking

### Phase 4: Matching Algorithm ✅
- [x] Bidirectional matching logic
- [x] Match scoring system
- [x] Location-based filtering
- [x] Match display interface with detailed user info

### Phase 5: Exchange Requests ✅
- [x] Request model with status tracking
- [x] Create exchange requests
- [x] Accept/Reject requests
- [x] Complete/Cancel requests
- [x] Request management interface
- [x] Sent and received request tabs

### Phase 6: Ratings & Feedback ✅
- [x] Rating model (1-5 stars)
- [x] Submit ratings for completed exchanges
- [x] View user ratings and reviews
- [x] Automatic user reputation calculation
- [x] Rating interface with review text

### Phase 7: UI/UX Polish ✅
- [x] Responsive dashboard
- [x] Comprehensive navigation
- [x] Loading states and error handling
- [x] Styled components
- [x] Toast notifications
- [x] Empty states and user guidance

### Phase 8: Testing & Security 🔄 (In Progress)
- [ ] Unit tests for controllers
- [ ] Integration tests for API endpoints
- [ ] Component tests
- [ ] E2E tests
- [ ] Rate limiting implementation
- [ ] Input validation enhancement
- [ ] Security audit
- [ ] Performance optimization

## Contributing

This is a learning project. Feel free to fork and experiment!

## License

ISC

## Contact

For questions or feedback, please open an issue in the repository.

## Author

**Mehwish Azhar**
BS Computer Science — Institute of Space Technology

---

**Built with ❤️ for the learning community**
