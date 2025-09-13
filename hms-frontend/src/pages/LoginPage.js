import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import API from '../api';
import toast from 'react-hot-toast';
import { useNavigate } from 'react-router-dom';
import {
  TextField, Button, MenuItem, InputLabel, FormControl, Select,
  CircularProgress, Typography, Avatar, InputAdornment, IconButton,
  Card, Box, Container
} from '@mui/material';
import { Email, Lock, Visibility, VisibilityOff } from '@mui/icons-material';
import { motion } from 'framer-motion';

const LoginPage = () => {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    email: '',
    password: '',
    role: 'PATIENT',
  });
  const [formErrors, setFormErrors] = useState({});
  const [loading, setLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const [showPassword, setShowPassword] = useState(false);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData({ ...formData, [name]: value });
    setFormErrors({ ...formErrors, [name]: '' });
  };

  const handleClickShowPassword = () => setShowPassword(!showPassword);

  const handleLogin = async (e) => {
    e.preventDefault();
    let errors = {};
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    const allowedRoles = ['PATIENT', 'ADMIN', 'DOCTOR', 'PHARMACY'];

    // Validation for email
    if (!formData.email.trim()) {
      errors.email = 'Email is required';
    } else if (!emailRegex.test(formData.email)) {
      errors.email = 'Please enter a valid email address';
    }

    // Validation for password/unique ID
    if (!formData.password) {
      errors.password = formData.role === 'DOCTOR' || formData.role === 'PHARMACY'
        ? 'Unique ID is required'
        : 'Password is required';
    } else if (formData.role === 'PATIENT' || formData.role === 'ADMIN') {
      if (formData.password.length < 6) {
        errors.password = 'Password must be at least 6 characters';
      }
      if (!/(?=.*[A-Z])(?=.*\d)(?=.*[!@#$%^&*])/.test(formData.password)) {
        errors.password = 'Password must contain uppercase, number, and special character';
      }
    }

    // Validation for role
    if (!formData.role || !allowedRoles.includes(formData.role)) {
      errors.role = 'Please select a role';
    }

    if (Object.keys(errors).length > 0) {
      setFormErrors(errors);
      setErrorMessage('');
      return;
    }

    setFormErrors({});
    setErrorMessage('');

    setLoading(true);
    try {
      let endpoint = '/auth/login';
      let payload = {
        email: formData.email,
        password: formData.password,
      };

      if (formData.role === 'DOCTOR') {
        endpoint = '/auth/login/doctor';
        payload = {
          email: formData.email,
          uniqueId: formData.password,
        };
      } else if (formData.role === 'PHARMACY') {
        endpoint = '/auth/login/pharmacy';
        payload = {
          email: formData.email,
          uniqueId: formData.password,
        };
      }

      const res = await API.post(endpoint, payload);
      const { accessToken, refreshToken } = res.data;

      localStorage.setItem('email', formData.email);

      await login(accessToken, refreshToken);
      toast.success('Login successful');

      switch (formData.role) {
        case 'PATIENT':
          navigate('/');
          break;
        case 'ADMIN':
          navigate('/admin-dashboard');
          break;
        case 'DOCTOR':
          navigate('/doctor-dashboard');
          break;
        case 'PHARMACY':
          navigate('/pharmacy-dashboard');
          break;
        default:
          toast.error('Unknown role');
      }
    } catch (err) {
      setErrorMessage(err.response?.data?.message || 'Login failed. Please check your credentials.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center relative" style={{ background: 'linear-gradient(135deg, #f5f7fa 0%, #e4e8f0 100%)' }}>
      {/* Quarter circles in corners */}
      <div className="absolute top-0 left-0 w-48 h-48 rounded-br-full" style={{ background: 'linear-gradient(135deg, #1a365d 0%, #2a4365 100%)' }} />
      <div className="absolute bottom-0 right-0 w-48 h-48 rounded-tl-full" style={{ background: 'linear-gradient(135deg, #1a365d 0%, #2a4365 100%)' }} />

      <Container maxWidth="xs">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7 }}
        >
          <Card
            elevation={6}
            sx={{
              p: 2,
              borderRadius: 3,
              background: 'white',
              transition: 'transform 0.3s, box-shadow 0.3s',
              '&:hover': {
                transform: 'translateY(-5px)',
                boxShadow: '0 10px 20px rgba(0,0,0,0.1)',
              },
            }}
          >
            <Box className="text-center mb-3">
              <Avatar sx={{ width: 32, height: 32, bgcolor: '#1a365d', mx: 'auto', mb: 1 }}>
                <Lock sx={{ fontSize: 20 }} />
              </Avatar>
              <Typography
                variant="h6"
                component="h1"
                className="font-bold"
                style={{ color: '#1a365d' }}
              >
                Sign In
              </Typography>
              <Typography variant="subtitle2" className="text-gray-600 mt-1">
                Sign In to Apollo HMS
              </Typography>
            </Box>

            <form onSubmit={handleLogin} className="flex flex-col gap-1.5">
              <TextField
                fullWidth
                label="Email"
                name="email"
                type="email"
                value={formData.email}
                onChange={handleChange}
                error={!!formErrors.email}
                helperText={formErrors.email}
                size="small"
                InputProps={{
                  startAdornment: (
                    <InputAdornment position="start">
                      <Email sx={{ fontSize: 16, color: '#1a365d' }} />
                    </InputAdornment>
                  ),
                  sx: { fontSize: '0.8rem', borderRadius: 2 },
                }}
                InputLabelProps={{ sx: { fontSize: '0.8rem', color: '#1a365d' } }}
                sx={{ mb: 1.5 }}
              />

              <TextField
                fullWidth
                label={formData.role === 'DOCTOR' || formData.role === 'PHARMACY' ? 'Unique ID' : 'Password'}
                name="password"
                type={showPassword ? 'text' : 'password'}
                value={formData.password}
                onChange={handleChange}
                error={!!formErrors.password}
                helperText={formErrors.password}
                size="small"
                InputProps={{
                  startAdornment: (
                    <InputAdornment position="start">
                      <Lock sx={{ fontSize: 16, color: '#1a365d' }} />
                    </InputAdornment>
                  ),
                  endAdornment: (
                    <InputAdornment position="end">
                      <IconButton onClick={handleClickShowPassword} edge="end">
                        {showPassword ? (
                          <VisibilityOff sx={{ fontSize: 16, color: '#1a365d' }} />
                        ) : (
                          <Visibility sx={{ fontSize: 16, color: '#1a365d' }} />
                        )}
                      </IconButton>
                    </InputAdornment>
                  ),
                  sx: { fontSize: '0.8rem', borderRadius: 2 },
                }}
                InputLabelProps={{ sx: { fontSize: '0.8rem', color: '#1a365d' } }}
                sx={{ mb: 1.5 }}
              />

              <FormControl fullWidth sx={{ mb: 1.5 }} error={!!formErrors.role}>
                <InputLabel sx={{ fontSize: '0.8rem', color: '#1a365d' }}>Role</InputLabel>
                <Select
                  name="role"
                  value={formData.role}
                  label="Role"
                  onChange={handleChange}
                  size="small"
                  sx={{ fontSize: '0.8rem', borderRadius: 2 }}
                >
                  <MenuItem value="PATIENT">Patient</MenuItem>
                  <MenuItem value="ADMIN">Admin</MenuItem>
                  <MenuItem value="DOCTOR">Doctor</MenuItem>
                  <MenuItem value="PHARMACY">Pharmacy</MenuItem>
                </Select>
                {formErrors.role && (
                  <Typography variant="caption" color="error" sx={{ ml: 2, mt: 0.5 }}>
                    {formErrors.role}
                  </Typography>
                )}
              </FormControl>

              <motion.div whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}>
                <Button
                  type="submit"
                  variant="contained"
                  fullWidth
                  disabled={loading}
                  sx={{
                    bgcolor: '#1a365d',
                    '&:hover': { bgcolor: '#2a4365' },
                    borderRadius: 50,
                    fontWeight: 'bold',
                    py: 0.8,
                    mb: 1,
                    fontSize: '0.8rem',
                  }}
                >
                  {loading ? <CircularProgress size={16} color="inherit" /> : 'Login'}
                </Button>
              </motion.div>

              {errorMessage && (
                <Typography color="error" className="text-center" variant="caption">
                  {errorMessage}
                </Typography>
              )}

              <Typography className="text-center" variant="body2" sx={{ fontSize: '0.8rem' }}>
                Don&apos;t have an account?{' '}
                <a href="/register" className="text-blue-600 hover:underline">
                  Register
                </a>
              </Typography>
            </form>
          </Card>
        </motion.div>
      </Container>
    </div>
  );
};

export default LoginPage;