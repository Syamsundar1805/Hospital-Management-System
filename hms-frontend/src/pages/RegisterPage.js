import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Typography, TextField, Button, Radio, RadioGroup, FormControlLabel,
  FormControl, FormLabel, Dialog, DialogTitle, DialogContent, DialogActions,
  IconButton, Avatar, InputAdornment, Card, Box, Container, CircularProgress
} from '@mui/material';
import { HowToReg, Person, Lock, Email, Phone, Visibility, VisibilityOff } from '@mui/icons-material';
import { motion } from 'framer-motion';

const RegisterPage = () => {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    contact: '',
    dob: '',
    gender: '',
  });
  const [formErrors, setFormErrors] = useState({});
  const [loading, setLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const [messageDialog, setMessageDialog] = useState({ open: false, title: '', content: '' });
  const [showPassword, setShowPassword] = useState(false);

  const handleRegister = async (e) => {
    e.preventDefault();
    let errors = {};
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    
    if (!formData.name.trim()) errors.name = 'Name is required';
    if (!formData.email.trim()) {
      errors.email = 'Email is required';
    } else if (!emailRegex.test(formData.email)) {
      errors.email = 'Please enter a valid email address';
    }
    if (!formData.password) {
      errors.password = 'Password is required';
    } else {
      if (formData.password.length < 6) {
        errors.password = 'Password must be at least 6 characters';
      }
      if (!/(?=.*[A-Z])(?=.*\d)(?=.*[!@#$%^&*])/.test(formData.password)) {
        errors.password = 'Password must contain uppercase, number, and special character';
      }
    }
    if (!formData.contact) {
      errors.contact = 'Contact is required';
    } else if (!/^\d{10}$/.test(formData.contact)) {
      errors.contact = 'Contact must be exactly 10 digits';
    }
    if (!formData.dob) {
      errors.dob = 'Date of birth is required';
    } else if (new Date(formData.dob) > new Date()) {
      errors.dob = 'Date of birth cannot be in the future';
    }
    if (!formData.gender) errors.gender = 'Gender is required';

    if (Object.keys(errors).length > 0) {
      setFormErrors(errors);
      return;
    }

    setFormErrors({});
    setErrorMessage('');
    setLoading(true);

    try {
      // Simulating API call for patient registration
      console.log("Simulating patient registration with data:", formData);

      setTimeout(() => {
        setLoading(false);
        setMessageDialog({
          open: true,
          title: 'Registration Successful!',
          content: 'You have been registered successfully. Please log in to continue.',
        });
      }, 1500);

    } catch (error) {
      setLoading(false);
      setErrorMessage('Registration failed. Please try again.');
    }
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
    setFormErrors(prev => ({ ...prev, [name]: '' }));
  };
  
  const handleDateChange = (e) => {
    const { value } = e.target;
    setFormData(prev => ({ ...prev, dob: value }));
    setFormErrors(prev => ({ ...prev, dob: '' }));
  };

  const handleClickShowPassword = () => setShowPassword(!showPassword);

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
                <HowToReg sx={{ fontSize: 20 }} />
              </Avatar>
              <Typography
                variant="h6"
                component="h1"
                className="font-bold"
                style={{ color: '#1a365d' }}
              >
                Create Your Account
              </Typography>
              <Typography variant="subtitle2" className="text-gray-600 mt-1">
                Join Apollo HMS as a Patient
              </Typography>
            </Box>

            <form onSubmit={handleRegister} className="flex flex-col gap-1.5">
              <TextField
                fullWidth
                label="Full Name"
                name="name"
                value={formData.name}
                onChange={handleChange}
                error={!!formErrors.name}
                helperText={formErrors.name}
                size="small"
                InputProps={{
                  startAdornment: (
                    <InputAdornment position="start">
                      <Person sx={{ fontSize: 16, color: '#1a365d' }} />
                    </InputAdornment>
                  ),
                  sx: { fontSize: '0.8rem', borderRadius: 2 },
                }}
                InputLabelProps={{ sx: { fontSize: '0.8rem', color: '#1a365d' } }}
                sx={{ mb: 1.5 }}
              />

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
                label="Password"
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

              <TextField
                fullWidth
                label="Contact"
                name="contact"
                value={formData.contact}
                onChange={handleChange}
                error={!!formErrors.contact}
                helperText={formErrors.contact}
                size="small"
                InputProps={{
                  startAdornment: (
                    <InputAdornment position="start">
                      <Phone sx={{ fontSize: 16, color: '#1a365d' }} />
                    </InputAdornment>
                  ),
                  sx: { fontSize: '0.8rem', borderRadius: 2 },
                }}
                InputLabelProps={{ sx: { fontSize: '0.8rem', color: '#1a365d' } }}
                sx={{ mb: 1.5 }}
              />

              <TextField
                fullWidth
                label="Date of Birth"
                type="date"
                name="dob"
                value={formData.dob}
                onChange={handleDateChange}
                error={!!formErrors.dob}
                helperText={formErrors.dob}
                size="small"
                InputLabelProps={{
                  shrink: true,
                  sx: { fontSize: '0.8rem', color: '#1a365d' }
                }}
                InputProps={{ sx: { fontSize: '0.8rem', borderRadius: 2 } }}
                sx={{ mb: 1.5 }}
              />

              <FormControl component="fieldset" error={!!formErrors.gender} sx={{ mb: 1.5 }}>
                <FormLabel sx={{ fontSize: '0.8rem', color: '#1a365d' }}>Gender</FormLabel>
                <RadioGroup row name="gender" value={formData.gender} onChange={handleChange}>
                  <FormControlLabel
                    value="MALE"
                    control={<Radio size="small" />}
                    label={<Typography variant="body2" sx={{ fontSize: '0.8rem' }}>Male</Typography>}
                  />
                  <FormControlLabel
                    value="FEMALE"
                    control={<Radio size="small" />}
                    label={<Typography variant="body2" sx={{ fontSize: '0.8rem' }}>Female</Typography>}
                  />
                  <FormControlLabel
                    value="OTHER"
                    control={<Radio size="small" />}
                    label={<Typography variant="body2" sx={{ fontSize: '0.8rem' }}>Other</Typography>}
                  />
                </RadioGroup>
                {formErrors.gender && (
                  <Typography variant="caption" color="error">
                    {formErrors.gender}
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
                  {loading ? <CircularProgress size={16} color="inherit" /> : 'Register'}
                </Button>
              </motion.div>

              {errorMessage && (
                <Typography color="error" className="text-center" variant="caption">
                  {errorMessage}
                </Typography>
              )}

              <Typography className="text-center" variant="body2" sx={{ fontSize: '0.8rem' }}>
                Already have an account?{' '}
                <a href="/login" className="text-blue-600 hover:underline">
                  Log In
                </a>
              </Typography>
            </form>
          </Card>
        </motion.div>
      </Container>

      <Dialog
        open={messageDialog.open}
        onClose={() => {
          setMessageDialog({ ...messageDialog, open: false });
          navigate('/login');
        }}
        PaperProps={{ sx: { borderRadius: 3, p: 1.5 } }}
      >
        <DialogTitle sx={{ fontSize: '0.9rem', color: '#1a365d' }}>{messageDialog.title}</DialogTitle>
        <DialogContent>
          <Typography variant="body2" sx={{ fontSize: '0.8rem' }}>{messageDialog.content}</Typography>
        </DialogContent>
        <DialogActions>
          <Button
            onClick={() => {
              setMessageDialog({ ...messageDialog, open: false });
              navigate('/login');
            }}
            sx={{ color: '#1a365d', borderRadius: 50, fontSize: '0.8rem' }}
          >
            OK
          </Button>
        </DialogActions>
      </Dialog>
    </div>
  );
};

export default RegisterPage;
