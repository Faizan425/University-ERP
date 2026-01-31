import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import {
  Container,
  Box,
  TextField,
  Button,
  Typography,
  Paper,
  Alert,
  CircularProgress,
  InputAdornment,
  IconButton,
  Divider // Added Divider for visual separation
} from '@mui/material';
import { Visibility, VisibilityOff, Login as LoginIcon, AdminPanelSettings } from '@mui/icons-material'; // Added Admin Icon
import { loginStart, loginSuccess, loginFailure, clearError } from '../redux/slices/authSlice';
import authAPI from '../services/authAPI';

const Login = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);

  const navigate = useNavigate();
  const dispatch = useDispatch();
  const { loading, error, isAuthenticated } = useSelector((state) => state.auth);

  useEffect(() => {
    dispatch(clearError());
    if (isAuthenticated) {
      navigate('/mainStudentDashboard');
    }
  }, [isAuthenticated, navigate, dispatch]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    dispatch(clearError());

    if (!email || !password) {
      dispatch(loginFailure('Please enter both email and password'));
      return;
    }

    dispatch(loginStart());

    try {
      const data = await authAPI.login(email, password);
      
      // 1. SET BRIDGE COOKIE (Crucial for integration)
      document.cookie = `session_token=${data.token}; path=/; max-age=86400`;

      dispatch(loginSuccess(data));
      navigate('/mainStudentDashboard');
    } catch (err) {
      dispatch(loginFailure(err.response?.data?.message || 'Login failed'));
    }
  };

  return (
    <Container maxWidth="sm">
      <Box sx={{ marginTop: 8, display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
        <Paper elevation={3} sx={{ padding: 4, width: '100%' }}>
          
          {/* Header */}
          <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
            <LoginIcon sx={{ fontSize: 60, color: 'primary.main', mb: 2 }} />
            <Typography component="h1" variant="h4" fontWeight="bold" gutterBottom>
              ACMS Student Login
            </Typography>
            <Typography variant="body2" color="text.secondary" gutterBottom>
              Academic Counselling Management System
            </Typography>
          </Box>

          {error && (
            <Alert severity="error" sx={{ mt: 2 }} onClose={() => dispatch(clearError())}>
              {error}
            </Alert>
          )}

          {/* Student Form */}
          <Box component="form" onSubmit={handleSubmit} sx={{ mt: 3 }}>
            <TextField
              margin="normal"
              required
              fullWidth
              id="email"
              label="Student Email"
              name="email"
              autoComplete="email"
              autoFocus
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              disabled={loading}
            />
            <TextField
              margin="normal"
              required
              fullWidth
              name="password"
              label="Password"
              type={showPassword ? 'text' : 'password'}
              id="password"
              autoComplete="current-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              disabled={loading}
              InputProps={{
                endAdornment: (
                  <InputAdornment position="end">
                    <IconButton
                      onClick={() => setShowPassword(!showPassword)}
                      edge="end"
                    >
                      {showPassword ? <VisibilityOff /> : <Visibility />}
                    </IconButton>
                  </InputAdornment>
                ),
              }}
            />

            <Button
              type="submit"
              fullWidth
              variant="contained"
              sx={{ mt: 3, mb: 2, py: 1.5 }}
              disabled={loading}
            >
              {loading ? <CircularProgress size={24} /> : 'Login as Student'}
            </Button>
            {/* ======================================================= */}
            {/* NEW: ADMIN LOGIN SECTION                                */}
            {/* ======================================================= */}
            <Divider>OR</Divider>

            <Box sx={{ mt: 3, textAlign: 'center' }}>
                <Typography variant="body2" color="text.secondary" gutterBottom>
                    Are you a Faculty Member or Admin?
                </Typography>
                
                {/* This Button acts as a standard link (href) to your HTML file */}
                <Button
                    variant="outlined"
                    color="secondary"
                    startIcon={<AdminPanelSettings />}
                    href="/placement-portal/admin_login.html"  
                    fullWidth
                    sx={{ mt: 1 }}
                >
                    Go to Admin Portal
                </Button>
            </Box>

          </Box>
        </Paper>
      </Box>
    </Container>
  );
};

export default Login;