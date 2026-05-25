import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import Button from '../components/UI/Button';
import Input from '../components/UI/Input';
import apiClient from '../api/apiClient';
import './Login.css';

const Login = () => {
  const [credentials, setCredentials] = useState({
    email: '',
    password: ''
  });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const { login } = useAuth();
  const navigate = useNavigate();

  const handleChange = (e) => {
    setCredentials({
      ...credentials,
      [e.target.name]: e.target.value
    });
    setError('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    // MOCK AUTHENTICATION FOR TESTING
    // Remove this section when you have a real backend
    const mockUsers = {
      'student@test.com': {
        user: {
          id: '1',
          name: 'Rahul Sharma',
          email: 'student@test.com',
          role: 'student',
          department: 'Computer Science'
        },
        token: 'mock-student-token-123'
      },
      'faculty@test.com': {
        user: {
          id: '2',
          name: 'Prof. Padmashree Desai',
          email: 'faculty@test.com',
          role: 'faculty',
          department: 'Electronics'
        },
        token: 'mock-faculty-token-456'
      },

      'admin@test.com': {
        user: {
          id: '4',
          name: 'Dr. Vijayalaxmi (HOD CS)',
          email: 'admin@test.com',
          role: 'dept_admin',
          department: 'Computer Science'
        },
        token: 'mock-admin-token-101'
      },
      'superadmin@test.com': {
        user: {
          id: '5',
          name: 'Super Admin',
          email: 'superadmin@test.com',
          role: 'super_admin',
          department: null
        },
        token: 'mock-superadmin-token-112'
      },
      'dean@test.com': {
        user: {
          id: '6',
          name: 'Dr. Sanjay Kotabagi',
          email: 'dean@test.com',
          role: 'dean',
          department: null
        },
        token: 'mock-dean-token-113'
      }
    };

    // Simulate network delay
    setTimeout(() => {
      const mockUser = mockUsers[credentials.email];

      if (mockUser && credentials.password === 'password') {
        login(mockUser.user, mockUser.token);
        navigate('/dashboard');
      } else {
        setError('Invalid credentials. Use any test email with password: password');
      }
      setLoading(false);
    }, 800);


  };

  return (
    <div className="login-page">
      <div className="login-container">
        <div className="login-header">
          <img
            src="/assets/klelogo.png"
            alt="KLE Tech Logo"
            className="login-logo"
          />
          <h1>KLE Technological University</h1>
          <h2>Auditorium & Seminar Hall Booking System</h2>
        </div>

        <div className="login-card">
          <h3>Login to Your Account</h3>

          {error && <div className="error-message">{error}</div>}

          <form onSubmit={handleSubmit}>
            <Input
              label="Email"
              type="email"
              name="email"
              value={credentials.email}
              onChange={handleChange}
              required
            />

            <Input
              label="Password"
              type="password"
              name="password"
              value={credentials.password}
              onChange={handleChange}
              required
            />

            <Button
              type="submit"
              fullWidth
              disabled={loading}
            >
              {loading ? 'Logging in...' : 'Login'}
            </Button>
          </form>

          <div className="login-footer">
            <p>Welcome to KLE Tech Auditorium Booking</p>
          </div>
        </div>

        {/* Test Credentials Info */}

      </div>
    </div>
  );
};

export default Login;
