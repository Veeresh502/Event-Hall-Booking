# KLE Technological University - Auditorium & Seminar Hall Booking System

A complete React.js web application for managing auditorium and seminar hall bookings at KLE Technological University, Hubli.

## 🎯 Features

### Authentication & Authorization
- **Login-first architecture** - No access without authentication
- **5 User Roles**: Student, Faculty, External User, Department Admin, Super Admin
- **Role-based access control** (RBAC) for all features
- Persistent login sessions with localStorage

### Booking System
- Browse auditoriums and seminar halls
- **Interactive calendar view** with event popups
- **Smart validation**:
  - 48-hour advance booking requirement
  - Capacity checks
  - No overlapping bookings
- **HOD letter requirement** for students booking seminar halls
- File upload support (PDF, JPG, PNG)

### Admin Features
- Approve/Reject pending bookings
- Department-based access for dept admins
- Super admin override capabilities
- Full audit trail of all actions

### Digital Records & Reporting
- **Complete audit logging**:
  - Booking history
  - User activity logs
  - Admin actions
- **INFOCELL reporting**:
  - Manual report generation
  - Automatic daily/weekly reports
  - Export as CSV/PDF

### UI/UX
- **Red & Black theme** with KLE branding
- Responsive design for all devices
- Modern, intuitive interface
- Loading states and error handling

## 📁 Project Structure

```
SE_project/
├── public/
│   └── assets/
│       └── klelogo.png          # Place KLE logo here
├── src/
│   ├── api/
│   │   ├── apiClient.js         # Axios instance with interceptors
│   │   ├── auditoriumService.js # Hall API calls
│   │   ├── bookingService.js    # Booking API calls
│   │   └── reportService.js     # Report & audit API calls
│   ├── components/
│   │   ├── auth/
│   │   │   ├── LoginCard.jsx
│   │   │   └── ProtectedRoute.jsx
│   │   ├── auditoriums/
│   │   │   └── AuditoriumCard.jsx
│   │   ├── layout/
│   │   │   ├── Navbar.jsx
│   │   │   └── Navbar.css
│   │   └── UI/
│   │       ├── Button.jsx & Button.css
│   │       ├── Input.jsx & Input.css
│   │       ├── Select.jsx & Select.css
│   │       └── Modal.jsx & Modal.css
│   ├── context/
│   │   └── AuthContext.jsx      # Global auth state
│   ├── pages/
│   │   ├── Login.jsx & .css
│   │   ├── Dashboard.jsx & .css
│   │   ├── Auditoriums.jsx & .css
│   │   ├── AuditoriumDetails.jsx & .css
│   │   ├── BookingForm.jsx & .css
│   │   ├── BookingDetails.jsx
│   │   ├── AdminPending.jsx
│   │   ├── AdminAudit.jsx
│   │   └── AdminReports.jsx
│   ├── utils/
│   │   ├── validators.js        # Form validation utilities
│   │   └── rbac.js             # Role-based access control helpers
│   ├── App.jsx                  # Main app with routing
│   ├── index.jsx               # React entry point
│   └── index.css               # Global styles with red/black theme
├── index.html
├── vite.config.js
├── package.json
└── README.md
```

## 🚀 Getting Started

### Prerequisites

- Node.js 16+ and npm
- A backend API server (see Backend Requirements below)

### Installation

1. **Clone or download this project**

2. **Install dependencies**:
   ```bash
   npm install
   ```

3. **Add KLE logo**:
   - Place the KLE Technological University logo in `public/assets/klelogo.png`

4. **Configure environment variables**:
   - Create a `.env` file in the root directory:
     ```
     VITE_API_URL=http://localhost:5000/api
     ```
   - Update the API URL to match your backend server

5. **Start the development server**:
   ```bash
   npm run dev
   ```
   The app will open at `http://localhost:3000`

### Build for Production

```bash
npm run build
```

The optimized files will be in the `dist/` directory.

## 🔌 Backend Requirements

The frontend expects the following API endpoints:

### Authentication
- `POST /auth/login` - User login
  - Body: `{ email, password }`
  - Returns: `{ user: {...}, token: "..." }`

### Auditoriums/Halls
- `GET /auditoriums` - List all halls (filtered by user role)
- `GET /auditoriums/:id` - Get hall details
- `GET /auditoriums/:id/events` - Get bookings/events for a hall
  - Query params: `startDate`, `endDate`

### Bookings
- `POST /bookings` - Create new booking (multipart/form-data for file upload)
- `GET /bookings/my` - Get current user's bookings
- `GET /bookings/:id` - Get booking details
- `POST /bookings/:id/approve` - Approve booking (admin)
- `POST /bookings/:id/reject` - Reject booking (admin)
  - Body: `{ comment: "..." }`

### Admin
- `GET /admin/pending` - Get pending approvals

### Audit & Reports
- `GET /audit/bookings` - Get booking history
- `GET /audit/activity` - Get user activity logs
- `GET /audit/export` - Export audit logs
  - Query params: `format` (csv/pdf), filters
- `POST /infocell/reports` - Generate and send report
  - Body: `{ type, start_date, end_date }`
- `GET /infocell/reports` - List all reports

### Expected Data Models

**User**:
```json
{
  "id": 1,
  "name": "John Doe",
  "email": "john@kletech.ac.in",
  "role": "student|faculty|external|dept_admin|super_admin",
  "department": "Computer Science" // optional, for dept_admin
}
```

**Hall**:
```json
{
  "id": 1,
  "name": "Main Auditorium",
  "type": "auditorium|seminar_hall",
  "capacity": 500,
  "location": "Block A, Ground Floor",
  "department": "Computer Science", // for seminar halls
  "equipment": ["Projector", "Microphone", "Whiteboard"],
  "image_url": "/uploads/hall1.jpg"
}
```

**Booking**:
```json
{
  "id": 1,
  "hall_id": 1,
  "hall_name": "Main Auditorium",
  "event_name": "Tech Symposium 2024",
  "organizer_name": "John Doe",
  "start_time": "2024-12-01T09:00:00Z",
  "end_time": "2024-12-01T17:00:00Z",
  "expected_audience": 450,
  "booking_reason": "Annual technical event",
  "equipment_needed": "Projector, Sound System",
  "status": "pending|approved|rejected|cancelled",
  "contact_number": "9876543210",
  "contact_email": "john@example.com",
  "hod_letter_url": "/uploads/hod_letter.pdf", // if applicable
  "admin_comment": "Approved for full day"
}
```

## 👥 User Roles & Permissions

| Role | Book Auditorium | Book Seminar Hall | Needs HOD Letter | Approve Bookings | Access Audit Logs |
|------|----------------|-------------------|------------------|------------------|-------------------|
| Student | ✅ | ✅ | ✅ (for seminar halls) | ❌ | ❌ |
| Faculty | ✅ | ✅ | ❌ | ❌ | ❌ |
| External | ✅ | ❌ | ❌ | ❌ | ❌ |
| Dept Admin | ✅ | ✅ | ❌ | ✅ (own dept) | ✅ (own dept) |
| Super Admin | ✅ | ✅ | ❌ | ✅ (all) | ✅ (all) |

## 🎨 Theming

The application uses a consistent red and black color scheme:

- **Primary Red**: `#FF2D2D` to `#B00000` (gradients)
- **Background**: Black `#000000` / Dark Gray `#111111`
- **Text**: White `#FFFFFF` / Gray `#CCCCCC`
- **Cards**: `#1a1a1a`

Customizations can be made in `src/index.css` by modifying CSS variables.

## 🔐 Security Features

- Token-based authentication with automatic logout on 401
- Protected routes prevent unauthorized access
- Role-based component rendering
- File type and size validation
- 48-hour advance booking to prevent abuse
- Audit logging of all sensitive operations

## 📱 Responsive Design

The application is fully responsive and works on:
- Desktop (1200px+)
- Tablets (768px - 1199px)
- Mobile (320px - 767px)

## 🧪 Testing

To test the application without a backend, you can:

1. Use mock data in API service files
2. Set up a mock server like JSON Server
3. Build a quick Express backend following the API requirements above

## 🐛 Troubleshooting

**Login fails with network error**:
- Check that `VITE_API_URL` is set correctly in `.env`
- Ensure backend server is running
- Check CORS configuration on backend

**Images not loading**:
- Ensure logo is placed in `public/assets/klelogo.png`
- Check image URLs returned from backend API

**Calendar not showing events**:
- Verify date format in API response (ISO 8601)
- Check console for errors

## 📄 License

This project is built for KLE Technological University, Hubli.

## 📞 Support

For issues or questions:
- Check console logs for detailed errors
- Verify API endpoint responses match expected format
- Ensure backend is properly configured

---

**Built with React 18, Vite, React Router, and Axios**

MVP developed according to specifications for KLE Technological University Auditorium & Seminar Hall Booking System.
