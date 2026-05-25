const sqlite3 = require('sqlite3').verbose();
const bcrypt = require('bcryptjs');
const path = require('path');

const dbPath = path.join(__dirname, '..', 'database.sqlite');
const db = new sqlite3.Database(dbPath);

console.log('🔧 Initializing database...');

db.serialize(() => {
  // Enable foreign keys
  db.run('PRAGMA foreign_keys = ON');

  // Users table
  db.run(`
    CREATE TABLE IF NOT EXISTS users (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      email TEXT UNIQUE NOT NULL,
      password TEXT NOT NULL,
      role TEXT NOT NULL CHECK(role IN ('student', 'faculty', 'external', 'dept_admin', 'super_admin', 'infocell')),
      department TEXT,
      phone TEXT,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )
  `);

  // Halls table
  db.run(`
    CREATE TABLE IF NOT EXISTS halls (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      type TEXT NOT NULL CHECK(type IN ('auditorium', 'seminar_hall')),
      capacity INTEGER NOT NULL,
      location TEXT,
      department TEXT,
      equipment TEXT,
      image_url TEXT,
      external_bookable BOOLEAN DEFAULT 0,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )
  `);

  // Bookings table
  db.run(`
    CREATE TABLE IF NOT EXISTS bookings (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      hall_id INTEGER NOT NULL,
      user_id INTEGER NOT NULL,
      event_name TEXT NOT NULL,
      start_time DATETIME NOT NULL,
      end_time DATETIME NOT NULL,
      expected_audience INTEGER NOT NULL,
      booking_reason TEXT NOT NULL,
      equipment_needed TEXT,
      contact_number TEXT NOT NULL,
      contact_email TEXT NOT NULL,
      hod_letter_url TEXT,
      status TEXT DEFAULT 'pending' CHECK(status IN ('pending', 'approved', 'rejected', 'cancelled')),
      admin_comment TEXT,
      approved_by INTEGER,
      approved_at DATETIME,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (hall_id) REFERENCES halls(id),
      FOREIGN KEY (user_id) REFERENCES users(id),
      FOREIGN KEY (approved_by) REFERENCES users(id)
    )
  `);

  // Booking history/audit table
  db.run(`
    CREATE TABLE IF NOT EXISTS booking_history (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      booking_id INTEGER NOT NULL,
      user_id INTEGER NOT NULL,
      action TEXT NOT NULL,
      old_values TEXT,
      new_values TEXT,
      comment TEXT,
      timestamp DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (booking_id) REFERENCES bookings(id),
      FOREIGN KEY (user_id) REFERENCES users(id)
    )
  `);

  // Activity logs table
  db.run(`
    CREATE TABLE IF NOT EXISTS activity_logs (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER NOT NULL,
      action TEXT NOT NULL,
      details TEXT,
      ip_address TEXT,
      timestamp DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (user_id) REFERENCES users(id)
    )
  `);

  // INFOCELL reports table
  db.run(`
    CREATE TABLE IF NOT EXISTS infocell_reports (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      type TEXT NOT NULL,
      period TEXT NOT NULL,
      start_date DATE,
      end_date DATE,
      file_url TEXT,
      status TEXT DEFAULT 'generated' CHECK(status IN ('queued', 'generated', 'sent', 'failed')),
      generated_by INTEGER,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      sent_at DATETIME,
      FOREIGN KEY (generated_by) REFERENCES users(id)
    )
  `);

  console.log('✅ Tables created');

  // Insert sample users
  const password = bcrypt.hashSync('password', 10);

  const users = [
    ['Rahul Sharma', 'student@test.com', password, 'student', 'Computer Science', '9876543210'],
    ['Prof. Priya Desai', 'faculty@test.com', password, 'faculty', 'Electronics', '9876543211'],
    ['Event Organizer', 'external@test.com', password, 'external', null, '9876543212'],
    ['Dr. Rajesh Patil', 'admin@test.com', password, 'dept_admin', 'Computer Science', '9876543213'],
    ['Super Admin', 'superadmin@test.com', password, 'super_admin', null, '9876543214'],
    ['InfoCell User', 'infocell@test.com', password, 'infocell', null, '9876543215']
  ];

  const insertUser = db.prepare('INSERT OR IGNORE INTO users (name, email, password, role, department, phone) VALUES (?, ?, ?, ?, ?, ?)');
  users.forEach(user => insertUser.run(user));
  insertUser.finalize();

  console.log('✅ Sample users created');

  // Insert sample halls
  const halls = [
    ['KLE Tech Main Auditorium', 'auditorium', 485, 'Main Block, Ground Floor', null, JSON.stringify(['Projector', 'Sound System', 'Microphone', 'Stage Lighting']), '/uploads/placeholder.jpg', 1],
    ['Architecture Seminar Hall', 'seminar_hall', 167, 'Architecture Block', 'Architecture', JSON.stringify(['Projector', 'Whiteboard']), '/uploads/placeholder.jpg', 0],
    ['Civil Seminar Hall (old Energy)', 'seminar_hall', 80, 'Civil Block', 'Civil Engineering', JSON.stringify(['Projector', 'Whiteboard']), '/uploads/placeholder.jpg', 0],
    ['MBA Seminar Hall', 'seminar_hall', 150, 'MBA Block', 'MBA', JSON.stringify(['Projector', 'Audio System']), '/uploads/placeholder.jpg', 0],
    ['Mechanical Seminar Hall', 'seminar_hall', 120, 'Mechanical Block', 'Mechanical', JSON.stringify(['Projector', 'Whiteboard']), '/uploads/placeholder.jpg', 0],
    ['Electronic and Comunication Seminar Hall', 'seminar_hall', 150, 'EC Block', 'Electronics & Communication', JSON.stringify(['Projector', 'Audio System']), '/uploads/placeholder.jpg', 0]
  ];

  const insertHall = db.prepare('INSERT OR IGNORE INTO halls (name, type, capacity, location, department, equipment, image_url, external_bookable) VALUES (?, ?, ?, ?, ?, ?, ?, ?)');
  halls.forEach(hall => insertHall.run(hall));
  insertHall.finalize();

  console.log('✅ Sample halls created');

  // Insert sample bookings
  const futureDate1 = new Date(Date.now() + 10 * 24 * 60 * 60 * 1000).toISOString();
  const futureDate2 = new Date(Date.now() + 5 * 24 * 60 * 60 * 1000).toISOString();

  const bookings = [
    [1, 1, 'Tech Fest 2024', futureDate1, new Date(new Date(futureDate1).getTime() + 6 * 60 * 60 * 1000).toISOString(), 450, 'Annual technical festival', 'Projector, Sound System', '9876543210', 'student@test.com', null, 'pending'],
    [2, 2, 'AI Workshop', futureDate2, new Date(new Date(futureDate2).getTime() + 3 * 60 * 60 * 1000).toISOString(), 80, 'AI and ML Workshop', 'Projector, Whiteboard', '9876543211', 'cs@kletech.ac.in', null, 'approved']
  ];

  const insertBooking = db.prepare('INSERT OR IGNORE INTO bookings (hall_id, user_id, event_name, start_time, end_time, expected_audience, booking_reason, equipment_needed, contact_number, contact_email, hod_letter_url, status) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)');
  bookings.forEach(booking => insertBooking.run(booking));
  insertBooking.finalize();

  console.log('✅ Sample bookings created');
  console.log('\n🎉 Database initialized successfully!');
  console.log('\n📝 Test Credentials:');
  console.log('   Student: student@test.com / password');
  console.log('   Faculty: faculty@test.com / password');
  console.log('   External: external@test.com / password');
  console.log('   Dept Admin: admin@test.com / password');
  console.log('   Super Admin: superadmin@test.com / password');
  console.log('   InfoCell: infocell@test.com / password\n');
});

db.close();
