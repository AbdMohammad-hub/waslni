# Waselni - University Transportation Application

A comprehensive mobile application designed to connect university students and employees with verified taxi drivers, providing real-time ride availability, safety verification, and digital payment options.

## 🚀 Project Structure

```
waselni2/
├── backend/                 # Spring Boot REST API
├── frontend/               # React Native (Expo) Mobile App
├── admin-dashboard/        # React Web Admin Dashboard
└── README.md
```

## 🛠️ Technology Stack

### Backend
- **Framework**: Java Spring Boot 3.x
- **Database**: MongoDB
- **Authentication**: JWT + OTP
- **Real-time**: WebSocket (STOMP)
- **Build Tool**: Maven

### Mobile Frontend
- **Framework**: React Native with Expo
- **Navigation**: Expo Router
- **State Management**: Zustand
- **HTTP Client**: Axios
- **Maps**: React Native Maps

### Admin Dashboard
- **Framework**: React 18 with Vite
- **Styling**: Tailwind CSS
- **Data Fetching**: TanStack Query
- **Routing**: React Router

## 📋 Features

### Passenger Features
- ✅ OTP-based registration & login
- ✅ Search available trips by location, time, and fare
- ✅ Book seats on scheduled trips
- ✅ Real-time driver tracking
- ✅ Multiple payment methods (Cash, Card, E-wallet)
- ✅ Rate and review drivers
- ✅ Push notifications

### Driver Features
- ✅ Account created by Company Admin
- ✅ Create, edit, and manage trips
- ✅ View and manage bookings
- ✅ Start/complete trips with live tracking
- ✅ Receive payments

### Company Admin Features
- ✅ Create and manage drivers
- ✅ Approve/reject driver applications
- ✅ View company trips and analytics
- ✅ Monitor driver ratings

### System Admin Features
- ✅ Manage all companies and users
- ✅ Override Company Admin decisions
- ✅ View global system statistics
- ✅ Create new system admins

## 🏃‍♂️ Getting Started

### Prerequisites
- Java 17+
- Node.js 18+
- MongoDB 6+
- Android Studio / Xcode (for mobile development)

### Backend Setup

1. **Navigate to backend directory**
   ```bash
   cd backend
   ```

2. **Configure MongoDB**
   Edit `src/main/resources/application.properties`:
   ```properties
   spring.data.mongodb.uri=mongodb://localhost:27017/waselni
   ```

3. **Run the backend**
   ```bash
   ./mvnw spring-boot:run
   ```
   The API will be available at `http://localhost:8080`

4. **Create System Admin** (first time setup)
   ```bash
   # Use MongoDB shell or Compass to insert a system admin user
   # Or create via API once backend is running
   ```

### Mobile App Setup

1. **Navigate to frontend directory**
   ```bash
   cd frontend
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Configure API URL**
   Edit `constants/api.ts`:
   ```typescript
   // For Android Emulator
   export const API_BASE_URL = 'http://10.0.2.2:8080/api';
   
   // For iOS Simulator
   export const API_BASE_URL = 'http://localhost:8080/api';
   
   // For Physical Device (replace with your IP)
   export const API_BASE_URL = 'http://192.168.1.x:8080/api';
   ```

4. **Start the development server**
   ```bash
   npm start
   ```

5. **Run on device/emulator**
   - Press `a` for Android
   - Press `i` for iOS
   - Scan QR code with Expo Go app

### Admin Dashboard Setup

1. **Navigate to admin-dashboard directory**
   ```bash
   cd admin-dashboard
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Start the development server**
   ```bash
   npm run dev
   ```
   The dashboard will be available at `http://localhost:3000`

## 📡 API Endpoints

### Authentication
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/auth/otp/send` | Send OTP to phone |
| POST | `/api/auth/otp/verify` | Verify OTP and login |
| POST | `/api/auth/login` | Login with password |
| POST | `/api/auth/passenger/signup` | Register as passenger |
| POST | `/api/auth/change-password` | Change password |

### Trips
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/trips/search` | Search available trips |
| GET | `/api/trips/{id}` | Get trip details |
| POST | `/api/driver/trips` | Create trip (driver) |
| PUT | `/api/driver/trips/{id}` | Update trip |
| POST | `/api/driver/trips/{id}/start` | Start trip |
| POST | `/api/driver/trips/{id}/complete` | Complete trip |
| POST | `/api/driver/trips/{id}/cancel` | Cancel trip |

### Bookings
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/bookings` | Create booking |
| GET | `/api/bookings` | Get my bookings |
| POST | `/api/bookings/{id}/cancel` | Cancel booking |

### Payments
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/payments` | Create payment |
| GET | `/api/payments` | Get my payments |
| POST | `/api/driver/payments/booking/{id}/confirm-cash` | Confirm cash payment |

### Ratings
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/ratings` | Create rating |
| GET | `/api/drivers/{id}/ratings` | Get driver ratings |
| GET | `/api/drivers/{id}/rating-average` | Get driver average |

### Admin (System Admin)
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/admin/stats` | Get system statistics |
| GET | `/api/admin/users` | Get all users |
| GET | `/api/admin/companies` | Get all companies |
| POST | `/api/admin/companies` | Create company |
| GET | `/api/admin/drivers` | Get all drivers |
| POST | `/api/admin/drivers/{id}/approve` | Approve driver |

### Company Admin
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/company/drivers` | Get company drivers |
| POST | `/api/company/drivers` | Create driver |
| POST | `/api/company/drivers/{id}/approve` | Approve driver |
| GET | `/api/company/trips` | Get company trips |
| GET | `/api/company/ratings` | Get company ratings |

## 🔐 Security

- All API endpoints (except auth) require JWT authentication
- Passwords are hashed using BCrypt
- HTTPS required for production
- Role-based access control (PASSENGER, DRIVER, COMPANY_ADMIN, SYSTEM_ADMIN)

## 📱 User Flows

### Passenger Registration Flow
1. Enter phone number → Receive OTP
2. Enter OTP + name + password → Account created
3. Redirected to home screen

### Driver Onboarding Flow
1. Company Admin creates driver account
2. Driver receives temporary password via SMS
3. Driver logs in and changes password
4. Verification status: PENDING → APPROVED/REJECTED by Company Admin

### Trip Booking Flow
1. Passenger searches trips by location/time
2. Selects trip and number of seats
3. Confirms booking
4. Chooses payment method
5. Receives confirmation notification

### Trip Execution Flow
1. Driver creates scheduled trip
2. Passengers book seats
3. Driver starts trip → Live tracking activated
4. Driver completes trip → Bookings marked complete
5. Passengers can rate the driver

## 🎨 Theming

The application supports both light and dark themes with automatic system detection.

**Theme Colors:**
- Primary: Sky Blue (#0ea5e9)
- Secondary: Orange (#f97316)
- Success: Green (#22c55e)
- Error: Red (#ef4444)
- Warning: Yellow (#f59e0b)

## 📄 License

This project is developed for university transportation purposes.

## 👥 Contributors

- Development Team - Waselni Project

