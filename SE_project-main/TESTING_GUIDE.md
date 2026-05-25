# 🧪 Testing Guide - KLE Tech Auditorium Booking System

## 🔐 Test Login Credentials

The application is currently running in **MOCK MODE** for testing without a backend.

Use these credentials to test different user roles:

| Role | Email | Password | What You'll See |
|------|-------|----------|-----------------|
| **Student** | `student@test.com` | `password` | Can book halls, needs HOD letter for seminar halls |
| **Faculty** | `faculty@test.com` | `password` | Can book all halls without HOD letter |
| **External User** | `external@test.com` | `password` | Can ONLY see & book Main Auditorium |
| **Dept Admin** | `admin@test.com` | `password` | Can approve bookings, see pending approvals |
| **Super Admin** | `superadmin@test.com` | `password` | Full access to everything |

### Password for ALL accounts: `password`

---

## 🎯 What to Test for Each Role

### 1. Student Login (`student@test.com`)

**What you should see:**
- ✅ Dashboard with booking stats
- ✅ All halls (Main Auditorium + 3 Seminar Halls)
- ✅ Can browse and view hall details
- ✅ Booking form appears when clicking "Book Now"
- ✅ **HOD letter upload required** for seminar halls
- ❌ No admin menu items in navbar
- ❌ Cannot access `/admin/pending` or `/admin/audit`

**Test Flow:**
1. Login as student
2. Go to "Halls" page
3. Click on "Computer Science Seminar Hall"
4. Click "Book This Hall"
5. Fill the form - notice HOD letter upload field appears
6. Try to book Main Auditorium - no HOD letter required

---

### 2. Faculty Login (`faculty@test.com`)

**What you should see:**
- ✅ Dashboard with booking stats
- ✅ All halls visible
- ✅ Can book any hall
- ✅ **No HOD letter required** for seminar halls
- ❌ No admin features

**Test Flow:**
1. Login as faculty
2. Try booking a seminar hall
3. Notice no HOD letter upload field

---

### 3. External User Login (`external@test.com`)

**What you should see:**
- ✅ Dashboard
- ✅ **ONLY "KLE Tech Main Auditorium"** visible
- ✅ No "Seminar Halls" filter button
- ❌ Cannot see any seminar halls
- ❌ No admin features

**Test Flow:**
1. Login as external user
2. Go to "Halls" - see only 1 hall
3. Notice no "Seminar Halls" button in filters
4. Can only book the main auditorium

---

### 4. Department Admin Login (`admin@test.com`)

**What you should see:**
- ✅ "Approvals" link in navbar
- ✅ Dashboard has "Pending Approvals" card
- ✅ Can view `/admin/pending` page
- ✅ See pending bookings with Approve/Reject buttons
- ✅ Audit logs for own department
- ❌ Cannot access super admin features

**Test Flow:**
1. Login as dept admin
2. Click "Approvals" in navbar
3. See pending bookings
4. Try approving/rejecting a booking

---

### 5. Super Admin Login (`superadmin@test.com`)

**What you should see:**
- ✅ Full navbar with "Audit Logs" and "Reports"
- ✅ Access to all admin pages
- ✅ Can approve ANY booking
- ✅ View complete audit logs
- ✅ Generate INFOCELL reports

**Test Flow:**
1. Login as super admin
2. Navigate through all pages
3. Access `/admin/audit`
4. Access `/admin/reports`
5. See all system features

---

## 🎨 UI Features to Test

### Calendar View
1. Go to any hall details page
2. See the calendar with month navigation
3. Click on dates with events (colored dots)
4. Event popup should show booking details

### Booking Form
1. Try booking within 48 hours - should show error
2. Try exceeding hall capacity - should show error
3. Upload a file for HOD letter (students only)
4. Fill all required fields

### Dashboard
1. See stats cards (Total, Pending, Approved, Rejected)
2. See recent bookings list
3. Quick action cards
4. Role-specific options

### Responsive Design
1. Resize browser window
2. Test on mobile view (toggle device toolbar in browser)
3. Check navbar collapse on mobile

---

## 🔧 Developer Console

Open browser console (F12) to see:
- "Using mock data for..." messages
- API call logs
- Any errors or warnings

---

## 📝 Mock Data Included

### Halls (4 total)
1. KLE Tech Main Auditorium (500 capacity)
2. Computer Science Seminar Hall (100 capacity)
3. Electronics Seminar Hall (80 capacity)
4. Mechanical Seminar Hall (120 capacity)

### Sample Bookings (3 total)
1. Tech Fest 2024 - Pending
2. AI Workshop - Approved
3. Cultural Night - Rejected

---

## 🚀 When You're Ready for Production

To connect to a real backend:

1. **Remove mock authentication** from `src/pages/Login.jsx` (lines 33-112)
2. **Uncomment real API calls** in Login.jsx (lines 102-111)
3. **Remove mock data fallbacks** from:
   - `src/api/auditoriumService.js`
   - `src/api/bookingService.js`
4. **Set up `.env` file** with real backend URL:
   ```
   VITE_API_URL=http://your-backend-url/api
   ```

---

## ⚠️ Important Notes

- Mock data is **simulated in the browser** only
- Data **does NOT persist** after page refresh
- File uploads are **simulated** (not actually uploaded)
- Some features require backend to be fully functional:
  - Real file storage
  - Email notifications
  - INFOCELL report generation
  - Actual database persistence

---

**Enjoy testing the KLE Tech Auditorium Booking System! 🎉**
