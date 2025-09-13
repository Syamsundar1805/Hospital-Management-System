import React, { useState, useEffect, useRef } from 'react';
import API from '../api';
import {
  Typography,
  Grid,
  Button,
  TextField,
  Paper,
  Box,
  Drawer,
  AppBar,
  Toolbar,
  IconButton,
  Container,
  Card,
  CardMedia,
  CardContent,
  Chip,
  useScrollTrigger,
  Fab,
  Zoom,
  Avatar,
  Divider,
  Dialog,
  Alert,
  AlertTitle,
  Select,
  MenuItem,
  InputLabel,
  FormControl,
  CircularProgress,
} from '@mui/material';
import { useNavigate } from 'react-router-dom';
import MenuIcon from '@mui/icons-material/Menu';
import PhoneIcon from '@mui/icons-material/Phone';
import KeyboardArrowUpIcon from '@mui/icons-material/KeyboardArrowUp';
import StarIcon from '@mui/icons-material/Star';
import LocalHospitalIcon from '@mui/icons-material/LocalHospital';
import EventAvailableIcon from '@mui/icons-material/EventAvailable';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import { motion } from 'framer-motion';
import { useAuth } from '../context/AuthContext';
import Sidebar from '../components/common/Sidebar';
import Footer from '../components/common/Footer';

// Centers of Excellence data
const centersData = [
  { id: 'cardiology', name: 'Cardiology', icon: '❤️', description: 'Expert heart care with advanced treatments' },
  { id: 'oncology', name: 'Oncology', icon: '🎗️', description: 'Comprehensive cancer care services' },
  { id: 'orthopedics', name: 'Orthopedics', icon: '🦴', description: 'Bone and joint specialists' },
  { id: 'gastroenterology', name: 'Gastroenterology', icon: '🌀', description: 'Digestive system specialists' },
  { id: 'nephrology', name: 'Nephrology', icon: '⚕️', description: 'Kidney and urinary system experts' },
];

// Specialization sections data
const specializationSections = [
  {
    id: 'cardiology',
    title: 'Cardiology',
    description: 'Cardiology is the medical specialty focused on diagnosing, treating, and preventing diseases of the heart.',
    image: 'https://upload.wikimedia.org/wikipedia/commons/6/67/Heart_diagram_blood_flow_en.svg',
    stats: '15,200+ Surgeries',
  },
  {
    id: 'oncology',
    title: 'Oncology',
    description: 'Cancer is difficult to detect and treat. Apollo Hospitals offers precision oncology',
    image: 'https://www.brindhavvanareionhospitals.com/assets/department-images/Oncology.png',
    stats: '95% Success Rate',
  },
  {
    id: 'orthopedics',
    title: 'Orthopedics',
    description: 'Apollo Institutes of Orthopaedics is a leading orthopedic hospital in India',
    image: 'https://www.stvincenthospital.com/images/librariesprovidersaintvincent/default-album/arthritis-arth1_0.jpg?sfvrsn=62735ca1_0',
    stats: '20,000+ Procedures',
  },
  {
    id: 'robotic-surgery',
    title: 'Robotic Surgery',
    description: 'Robotic surgery is a branch of medicine',
    image: 'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTBVTBA2WhaGHGEQPn3a8niNbaaOp6jl6tNdA&s',
    stats: 'Minimally Invasive',
  },
  {
    id: 'nephrology',
    title: 'Nephrology',
    description: 'Apollo Hospitals is a center of excellence in nephrology',
    image: 'https://generalhospitalernakulam.in/wp-content/uploads/2023/09/NEPHROLOGY.png',
    stats: '10,000+ Patients',
  },
  {
    id: 'gastroenterology',
    title: 'Gastroenterology',
    description: 'Our gastroenterology department specializes',
    image: 'https://smb.ibsrv.net/imageresizer/image/article_manager/1200x1200/15634/344257/heroimage0.060560001634239371.jpg',
    stats: 'Advanced Diagnostics',
  },
];

// Doctor specializations
const doctorSpecializations = [
  { id: 'all', name: 'All Doctors' },
  { id: 'cardiology', name: 'Cardiologists' },
  { id: 'oncology', name: 'Oncologists' },
  { id: 'orthopedics', name: 'Orthopedic Surgeons' },
  { id: 'neurology', name: 'Neurologists' },
  { id: 'gastroenterology', name: 'Gastroenterologists' },
];

// Fake doctors data for display purposes
const fakeDoctorsData = [
  { id: 1, name: 'Dr. Emily Carter', specialization: 'cardiology', image: 'https://www.medicarespots.com/wp-content/uploads/2020/04/1527143231Niranjan1.jpg', experience: '15 years', rating: 4.9 },
  { id: 2, name: 'Dr. Marcus Lee', specialization: 'cardiology', image: 'https://media.istockphoto.com/id/177373093/photo/indian-male-doctor.jpg?s=612x612&w=0&k=20&c=5FkfKdCYERkAg65cQtdqeO_D0JMv6vrEdPw3mX1Lkfg=', experience: '12 years', rating: 4.8 },
  { id: 3, name: 'Dr. Sara Ahmed', specialization: 'oncology', image: 'https://www.indicure.com/assets/img/best-surgeons/Gynecologist/Dr.-Veena-Bhat.webp', experience: '18 years', rating: 4.9 },
  { id: 4, name: 'Dr. James Wilson', specialization: 'oncology', image: 'https://www.medicarespots.com/wp-content/uploads/2020/03/Dr._Arvinder_Singh_Soin.jpg', experience: '14 years', rating: 4.7 },
  { id: 5, name: 'Dr. Robert Johnson', specialization: 'orthopedics', image: 'https://www.edhacare.com/storage/doctors/1726484309dr-naresh-trehan.webp', experience: '20 years', rating: 4.9 },
  { id: 6, name: 'Dr. Lisa Chen', specialization: 'orthopedics', image: 'https://framerusercontent.com/images/a9QH1QmLauVhga0bZ7gFrHb2UY.jpeg', experience: '16 years', rating: 4.8 },
  { id: 7, name: 'Dr. Michael Brown', specialization: 'neurology', image: 'https://www.edhacare.com/storage/doctors/1726484666dr-vikram-kalra.webp', experience: '22 years', rating: 4.9 },
  { id: 8, name: 'Dr. Jennifer Davis', specialization: 'neurology', image: 'https://png.pngtree.com/png-vector/20240528/ourmid/pngtree-indian-doctor-woman-smiling-at-camera-png-image_12531120.png', experience: '17 years', rating: 4.8 },
  { id: 9, name: 'Dr. David Miller', specialization: 'gastroenterology', image: 'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTW6fEuEzS8baz6INlni3LIVTFVsiXz541Y5w&s', experience: '19 years', rating: 4.7 },
  { id: 10, name: 'Dr. Sarah Taylor', specialization: 'gastroenterology', image: 'https://healthcareinyourhand.com/medical/public/uploads/hospital/bZfQXyOsoileF0dy2VciwzAPHYIUWw1708756339.webp', experience: '15 years', rating: 4.9 },
];

// Scroll to top component
function ScrollTop(props) {
  const { children, window } = props;
  const trigger = useScrollTrigger({
    target: window ? window() : undefined,
    disableHysteresis: true,
    threshold: 100,
  });
  const handleClick = (event) => {
    const anchor = (event.target.ownerDocument || document).querySelector('#back-to-top-anchor');
    if (anchor) {
      anchor.scrollIntoView({
        behavior: 'smooth',
        block: 'center',
      });
    }
  };
  return (
    <Zoom in={trigger}>
      <Box
        onClick={handleClick}
        role="presentation"
        sx={{ position: 'fixed', bottom: 16, right: 16 }}
      >
        {children}
      </Box>
    </Zoom>
  );
}

const HomePage = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [selectedSpecialization, setSelectedSpecialization] = useState('all');
  const [appointment, setAppointment] = useState({
    fullName: user?.name || '',
    email: user?.email || '',
    date: '',
    time: '',
    purpose: '',
    doctorId: '',
  });
  const [errors, setErrors] = useState({});
  const [showSuccessPopup, setShowSuccessPopup] = useState(false);
  const [selectedCenter, setSelectedCenter] = useState(null);
  
  // Doctor data state for booking form (real doctors from API)
  const [realDoctors, setRealDoctors] = useState([]);
  const [loadingDoctors, setLoadingDoctors] = useState(true);
  const [doctorFetchError, setDoctorFetchError] = useState('');
  
  // Refs for scrolling and sidebar
  const bookingFormRef = useRef(null);
  const centersRef = useRef(null);
  const doctorsRef = useRef(null);
  const accreditationsRef = useRef(null);
  const contactRef = useRef(null);
  const sidebarRef = useRef(null);

  // Fetch real doctors from backend for booking form only if user is logged in
  useEffect(() => {
    if (user && user.role === 'PATIENT') {
      let isMounted = true;
      setLoadingDoctors(true);
      setDoctorFetchError('');
      
      API.get('/doctor/all')
        .then((res) => {
          if (isMounted) {
            setRealDoctors(res.data || []);
            setLoadingDoctors(false);
          }
        })
        .catch((err) => {
          setDoctorFetchError('Failed to load doctors. Please try again.');
          setLoadingDoctors(false);
        });
      
      return () => { isMounted = false; };
    }
  }, [user]);

  // Redirect based on user role
  useEffect(() => {
    if (user?.role === 'ADMIN') {
      navigate('/admin-dashboard');
    } else if (user?.role === 'DOCTOR') {
      navigate('/doctor-dashboard');
    }
  }, [user, navigate]);

  // Handle clicks outside the sidebar to close it
  useEffect(() => {
    const handleOutsideClick = (event) => {
      if (sidebarOpen && sidebarRef.current && !sidebarRef.current.contains(event.target)) {
        setSidebarOpen(false);
      }
    };

    document.addEventListener('mousedown', handleOutsideClick);
    return () => {
      document.removeEventListener('mousedown', handleOutsideClick);
    };
  }, [sidebarOpen]);

  // Form validation function
  const validateForm = () => {
    const newErrors = {};
    const nameRegex = /^[a-zA-Z\s]{2,}$/;
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const selectedDate = new Date(appointment.date);
    const selectedTime = appointment.time ? appointment.time.split(':') : [];
    const hours = selectedTime[0] ? parseInt(selectedTime[0], 10) : null;

    if (!appointment.fullName || !nameRegex.test(appointment.fullName)) {
      newErrors.fullName = 'Full name must contain only letters and spaces, minimum 2 characters';
    }

    if (!appointment.email || !emailRegex.test(appointment.email)) {
      newErrors.email = 'Please enter a valid email address';
    }

    if (!appointment.doctorId) {
      newErrors.doctorId = 'Please select a doctor';
    }

    if (!appointment.date || selectedDate <= today) {
      newErrors.date = 'Please select a future date';
    }

    if (!appointment.time || hours < 8 || hours >= 20) {
      newErrors.time = 'Please select a time between 8:00 AM and 8:00 PM';
    }

    if (!appointment.purpose || appointment.purpose.length < 5) {
      newErrors.purpose = 'Purpose must be at least 5 characters long';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleBookAppointment = async (e) => {
    e.preventDefault();
    if (!user) {
      navigate('/login');
      return;
    }
    if (user.role !== 'PATIENT') {
      setErrors({ form: 'Only patients can book appointments' });
      return;
    }

    if (!validateForm()) {
      return;
    }

    const dt = new Date(`${appointment.date}T${appointment.time}`);
    if (isNaN(dt.getTime())) {
      setErrors({ form: 'Invalid date or time format' });
      return;
    }

    const istDateTime = new Intl.DateTimeFormat('en-IN', {
      timeZone: 'Asia/Kolkata',
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
      hour12: false,
    }).format(dt);
    const [datePart, timePart] = istDateTime.split(', ');
    const [day, month, year] = datePart.split('/');
    const [hour, minute, second] = timePart.split(':');
    const zonedDateTime = `${year}-${month}-${day}T${hour}:${minute}:${second}+05:30`;
    const appointmentDTO = {
      doctorId: appointment.doctorId,
      appointmentDateTime: zonedDateTime,
      purpose: appointment.purpose,
    };

    try {
      await API.post(`/appointments/book?patientEmail=${encodeURIComponent(user.email)}`, appointmentDTO);
      setAppointment({
        fullName: user?.name || '',
        email: user?.email || '',
        date: '',
        time: '',
        purpose: '',
        doctorId: '',
      });
      setErrors({});
      setShowSuccessPopup(true);
      setTimeout(() => setShowSuccessPopup(false), 3000);
    } catch (err) {
      console.error('Booking failed', err.response ? err.response.data : err.message);
      const errorMessage = err.response?.data?.message || 'Booking failed. Please try again.';
      if (errorMessage.includes('Doctor already has an appointment')) {
        setErrors({ form: 'The selected doctor is already booked at this time. Please choose a different time.' });
      } else if (errorMessage.includes('Patient not found')) {
        setErrors({ form: 'Patient not found. Please ensure you are logged in with a valid patient account.' });
      } else if (errorMessage.includes('Doctor not found')) {
        setErrors({ form: 'Selected doctor not found. Please select a valid doctor.' });
      } else {
        setErrors({ form: errorMessage });
      }
    }
  };

  const scrollToSection = (ref) => {
    ref.current.scrollIntoView({ behavior: 'smooth' });
  };

  const toggleSidebar = () => {
    setSidebarOpen(!sidebarOpen);
  };

  const handleCenterClick = (id) => {
    setSelectedCenter(id);
  };

  const handleBackToCenters = () => {
    setSelectedCenter(null);
  };

  const filteredFakeDoctors = selectedSpecialization === 'all'
    ? fakeDoctorsData
    : fakeDoctorsData.filter((doctor) => doctor.specialization === selectedSpecialization);

  const username = user?.email ? user.email.split('@')[0] : '';

  const selectedSpecializationData = selectedCenter
    ? specializationSections.find((section) => section.id === selectedCenter)
    : null;

  const getSpecializationName = (specId) => {
    const found = doctorSpecializations.find((s) => s.id === (specId?.toLowerCase?.() || specId));
    return found ? found.name : specId;
  };

  return (
    <div className="flex min-h-screen flex-col" style={{ background: 'linear-gradient(135deg, #f5f7fa 0%, #e4e8f0 100%)' }}>
      {/* Sidebar */}
      <Drawer
        anchor="left"
        open={sidebarOpen}
        variant="persistent"
        onClose={toggleSidebar}
        sx={{ '& .MuiDrawer-paper': { width: 256, background: 'linear-gradient(180deg, #2c3e50 0%, #34495e 100%)', color: 'white' } }}
      >
        <div ref={sidebarRef}>
          <Sidebar
            userRole={user ? user.role : 'GUEST'}
            onSelect={(section) => {
              if (section === 'home') {
                window.scrollTo({ top: 0, behavior: 'smooth' });
              } else if (section === 'booking') {
                scrollToSection(bookingFormRef);
              } else if (section === 'centers') {
                scrollToSection(centersRef);
              } else if (section === 'doctors') {
                scrollToSection(doctorsRef);
              } else if (section === 'accreditations') {
                scrollToSection(accreditationsRef);
              } else if (section === 'contact') {
                scrollToSection(contactRef);
              }
              setSidebarOpen(false);
            }}
            closeSidebar={() => setSidebarOpen(false)}
          />
        </div>
      </Drawer>

      {/* Main Content */}
      <div
        className={`flex-1 transition-all duration-300 ${sidebarOpen ? 'ml-64' : 'ml-0'}`}
        onClick={() => sidebarOpen && setSidebarOpen(false)}
      >
        {/* Header with Sidebar Toggle */}
        <AppBar position="static" className="shadow-lg" style={{ background: 'linear-gradient(90deg, #1a365d 0%, #2a4365 100%)' }}>
          <Toolbar>
            <IconButton
              edge="start"
              color="inherit"
              aria-label="menu"
              onClick={toggleSidebar}
              className="mr-2"
            >
              <MenuIcon />
            </IconButton>
            <Typography variant="h6" component="div" sx={{ flexGrow: 1, fontWeight: 'bold' }}>
              Apollo Hospitals
            </Typography>
            {user ? (
              <Box display="flex" alignItems="center">
                <Avatar sx={{ width: 32, height: 32, mr: 1, bgcolor: '#63b3ed' }}>
                  {username.charAt(0).toUpperCase()}
                </Avatar>
                <Typography variant="body1">Welcome, {username}</Typography>
              </Box>
            ) : (
              <Button
                variant="outlined"
                color="inherit"
                onClick={() => navigate('/login')}
                sx={{ borderRadius: 20, borderColor: 'white', '&:hover': { borderColor: '#90cdf4' } }}
              >
                Login
              </Button>
            )}
          </Toolbar>
        </AppBar>

        {/* Hero Section with Booking Form */}
        <Box
          ref={bookingFormRef}
          id="back-to-top-anchor"
          className="py-16"
          style={{
            background: 'linear-gradient(135deg, #2c3e50 0%, #3498db 100%)',
            position: 'relative',
            overflow: 'hidden',
          }}
        >
          <Box className="absolute top-0 right-0 w-64 h-64 rounded-full bg-blue-400 opacity-10 transform translate-x-32 -translate-y-32"></Box>
          <Box className="absolute bottom-0 left-0 w-96 h-96 rounded-full bg-blue-300 opacity-10 transform -translate-x-48 translate-y-48"></Box>
          <Container maxWidth="lg" className="relative z-10">
            <Grid container spacing={8} alignItems="center">
              <Grid item xs={12} md={6}>
                <motion.div initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.7 }}>
                  <Typography
                    variant="h3"
                    component="h1"
                    className="text-white font-bold mb-4"
                    sx={{ fontSize: { xs: '2rem', md: '3rem' } }}
                  >
                    World-Class Healthcare Apollo
                  </Typography><br />
                  <Typography variant="h6" className="text-blue-100 mb-6">
                    Our OPDs are open 24/7
                  </Typography><br />
                  <Box className="flex items-center mb-8">
                    <Button
                      variant="contained"
                      startIcon={<PhoneIcon />}
                      className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-3 rounded-full shadow-lg flex items-center"
                      sx={{ borderRadius: 50, fontWeight: 'bold' }}
                    >
                      8919004890
                    </Button>
                  </Box>
                  <Box className="space-y-6">
                    <Box display="flex" alignItems="center">
                      <Box className="bg-white bg-opacity-20 p-3 rounded-full mr-4">
                        <LocalHospitalIcon className="text-white text-2xl" />
                      </Box>
                      <Box>
                        <Typography variant="h6" className="text-white font-bold">
                          Best Hospital across India
                        </Typography>
                        <Typography variant="body2" className="text-blue-100">
                          Nationwide presence for accessible care
                        </Typography>
                      </Box>
                    </Box>
                    <Box display="flex" alignItems="center">
                      <Box className="bg-white bg-opacity-20 p-3 rounded-full mr-4">
                        <StarIcon className="text-white text-2xl" />
                      </Box>
                      <Box>
                        <Typography variant="h6" className="text-white font-bold">
                          10,000+ Beds with state-of-the-art facilities
                        </Typography>
                        <Typography variant="body2" className="text-blue-100">
                          Advanced medical infrastructure
                        </Typography>
                      </Box>
                    </Box>
                    <Box display="flex" alignItems="center">
                      <Box className="bg-white bg-opacity-20 p-3 rounded-full mr-4">
                        <EventAvailableIcon className="text-white text-2xl" />
                      </Box>
                      <Box>
                        <Typography variant="h6" className="text-white font-bold">
                          Online appointment booking
                        </Typography>
                        <Typography variant="body2" className="text-blue-100">
                          Schedule your visit with ease
                        </Typography>
                      </Box>
                    </Box>
                  </Box>
                </motion.div>
              </Grid>

              <Grid item xs={12} md={6}>
                {user && user.role === 'PATIENT' ? (
                  <motion.div initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.7, delay: 0.2 }}>
                    <Paper
                      elevation={10}
                      className="p-4 rounded-2xl"
                      sx={{
                        background: 'rgba(255, 255, 255, 0.95)',
                        backdropFilter: 'blur(10px)',
                        maxWidth: '350px',
                        margin: '0 auto',
                      }}
                    >
                      <Typography variant="h5" className="text-gray-800 font-bold mb-2 text-center" sx={{ fontSize: '1.5rem' }}>
                        BOOK APPOINTMENT
                      </Typography><br></br>
                      <Divider className="mb-2" />
                      <form onSubmit={handleBookAppointment}>
                        <Grid container spacing={1.5} direction="column">
                          <Grid item xs={12}>
                            <TextField
                              fullWidth
                              label="Full Name"
                              variant="outlined"
                              value={appointment.fullName}
                              onChange={(e) => setAppointment({ ...appointment, fullName: e.target.value })}
                              required
                              sx={{ borderRadius: 2 }}
                              error={!!errors.fullName}
                              helperText={errors.fullName}
                            />
                          </Grid>
                          <Grid item xs={12}>
                            <TextField
                              fullWidth
                              label="Email"
                              type="email"
                              variant="outlined"
                              value={appointment.email}
                              onChange={(e) => setAppointment({ ...appointment, email: e.target.value })}
                              required
                              sx={{ borderRadius: 2 }}
                              error={!!errors.email}
                              helperText={errors.email}
                            />
                          </Grid>
                          <Grid item xs={12}>
                            <FormControl fullWidth variant="outlined" required sx={{ borderRadius: 2 }} error={!!errors.doctorId}>
                              <InputLabel id="doctor-select-label">Select Doctor</InputLabel>
                              {loadingDoctors ? (
                                <Box display="flex" alignItems="center" justifyContent="center" py={1}>
                                  <CircularProgress size={20} />
                                </Box>
                              ) : doctorFetchError ? (
                                <Alert severity="error" sx={{ py: 0.5 }}>{doctorFetchError}</Alert>
                              ) : (
                                <Select
                                  labelId="doctor-select-label"
                                  label="Select Doctor"
                                  value={appointment.doctorId}
                                  onChange={(e) => setAppointment({ ...appointment, doctorId: e.target.value })}
                                  sx={{ borderRadius: 2 }}
                                >
                                  {realDoctors.length === 0 ? (
                                    <MenuItem value="" disabled>No doctors available</MenuItem>
                                  ) : (
                                    realDoctors.map((doctor) => (
                                      <MenuItem key={doctor.id} value={doctor.id}>
                                        {doctor.name} ({getSpecializationName(doctor.specialization)})
                                      </MenuItem>
                                    ))
                                  )}
                                </Select>
                              )}
                              {errors.doctorId && (
                                <Typography variant="caption" color="error" sx={{ mt: 1 }}>
                                  {errors.doctorId}
                                </Typography>
                              )}
                            </FormControl>
                          </Grid>
                          <Grid container spacing={1}>
                            <Grid item xs={6}>
                              <TextField
                                fullWidth
                                label="Date"
                                type="date"
                                variant="outlined"
                                value={appointment.date}
                                onChange={(e) => setAppointment({ ...appointment, date: e.target.value })}
                                InputLabelProps={{ shrink: true }}
                                required
                                sx={{ borderRadius: 2 }}
                                error={!!errors.date}
                                helperText={errors.date}
                              />
                            </Grid>
                            <Grid item xs={6}>
                              <TextField
                                fullWidth
                                label="Time"
                                type="time"
                                variant="outlined"
                                value={appointment.time}
                                onChange={(e) => setAppointment({ ...appointment, time: e.target.value })}
                                InputLabelProps={{ shrink: true }}
                                required
                                sx={{ borderRadius: 2 }}
                                error={!!errors.time}
                                helperText={errors.time}
                              />
                            </Grid>
                          </Grid>
                          <Grid item xs={12}>
                            <TextField
                              fullWidth
                              label="Purpose of Appointment"
                              variant="outlined"
                              multiline
                              rows={2}
                              value={appointment.purpose}
                              onChange={(e) => setAppointment({ ...appointment, purpose: e.target.value })}
                              required
                              sx={{ borderRadius: 2 }}
                              error={!!errors.purpose}
                              helperText={errors.purpose}
                            />
                          </Grid>
                          <Grid item xs={12}>
                            <Button
                              type="submit"
                              variant="contained"
                              fullWidth
                              className="bg-blue-600 hover:bg-blue-700 py-1.5 text-white rounded-full shadow-lg"
                              sx={{ borderRadius: 50, fontWeight: 'bold', py: 0.5 }}
                              disabled={loadingDoctors || doctorFetchError || realDoctors.length === 0}
                            >
                              BOOK NOW
                            </Button>
                          </Grid>
                          {errors.form && (
                            <Grid item xs={12}>
                              <Box sx={{ mt: 2 }}>
                                <Typography variant="body2" color="error" align="center">
                                  {errors.form}
                                </Typography>
                              </Box>
                            </Grid>
                          )}
                        </Grid>
                      </form>
                    </Paper>
                  </motion.div>
                ) : (
                  <motion.div initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.7, delay: 0.2 }}>
                    <Paper
                      elevation={10}
                      className="p-6 rounded-2xl"
                      sx={{
                        background: 'rgba(255, 255, 255, 0.95)',
                        backdropFilter: 'blur(10px)',
                        maxWidth: '350px',
                        margin: '0 auto',
                        textAlign: 'center'
                      }}
                    >
                      <Typography variant="h5" className="text-gray-800 font-bold mb-4" sx={{ fontSize: '1.5rem' }}>
                        Patient Login Required
                      </Typography>
                      <Divider className="mb-4" />
                      <Typography variant="body1" className="text-gray-600 mb-6">
                        Please log in as a patient to book an appointment with our doctors.
                      </Typography>
                      <Button
                        variant="contained"
                        fullWidth
                        className="bg-blue-600 hover:bg-blue-700 text-white py-2 rounded-full shadow-lg"
                        sx={{ borderRadius: 50, fontWeight: 'bold' }}
                        onClick={() => navigate('/login')}
                      >
                        Login as Patient
                      </Button>
                    </Paper>
                  </motion.div>
                )}
              </Grid>
            </Grid>
          </Container>
        </Box>

        {/* Merged Centers and Specializations Section */}
        <Box ref={centersRef} className="py-16" style={{ background: 'white' }}>
          <Container maxWidth="lg">
            {selectedCenter ? (
              <Box>
                <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.5 }}>
                  <Box display="flex" alignItems="center" mb={4}>
                    <Button
                      startIcon={<ArrowBackIcon />}
                      onClick={handleBackToCenters}
                      className="mr-4"
                      sx={{ color: '#1a365d' }}
                    >
                    </Button>
                    <Typography variant="h3" component="h2" className="font-bold" style={{ color: '#1a365d' }}>
                      {selectedSpecializationData.title}
                    </Typography>
                  </Box>
                </motion.div>
                <Grid container spacing={8} alignItems="center">
                  <Grid item xs={12} md={6}>
                    <motion.div
                      initial={{ opacity: 0, x: -50 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ duration: 0.7 }}
                      whileHover={{ scale: 1.02 }}
                      className="h-full"
                    >
                      <Card className="h-full overflow-hidden shadow-xl" sx={{ borderRadius: 3 }}>
                        <CardMedia
                          component="img"
                          height="100%"
                          image={selectedSpecializationData.image}
                          alt={selectedSpecializationData.title}
                          style={{ objectFit: 'cover', height: '350px' }}
                        />
                      </Card>
                    </motion.div>
                  </Grid>
                  <Grid item xs={12} md={6}>
                    <motion.div initial={{ opacity: 0, x: 50 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.7 }}>
                      <Typography variant="body1" className="text-gray-700 mb-6" style={{ lineHeight: 1.7 }}>
                        {selectedSpecializationData.description}
                      </Typography>
                      <Box className="flex items-center">
                        <Chip
                          label={selectedSpecializationData.stats}
                          color="primary"
                          sx={{
                            bgcolor: '#1a365d',
                            borderRadius: 2,
                            fontWeight: 'bold',
                            px: 2,
                            py: 1,
                          }}
                        />
                      </Box>
                    </motion.div>
                  </Grid>
                </Grid>
              </Box>
            ) : (
              <Box>
                <motion.div initial={{ opacity: 0 }} whileInView={{ opacity: 1 }} viewport={{ once: true }} transition={{ duration: 0.5 }}>
                  <Typography variant="h3" component="h2" className="text-center font-bold mb-4" style={{ color: '#1a365d' }}>
                    Centres of Excellence
                  </Typography>
                  <Typography variant="h6" className="text-center text-gray-600 mb-12">
                    Click on a center to learn more about our specializations
                  </Typography>
                </motion.div>
                <Grid container spacing={4} justifyContent="center">
                  {centersData.map((center, index) => (
                    <Grid item key={center.id} xs={6} sm={4} md={2}>
                      <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        whileInView={{ opacity: 1, y: 0 }}
                        viewport={{ once: true }}
                        transition={{ duration: 0.3, delay: index * 0.1 }}
                        whileHover={{ scale: 1.05 }}
                        whileTap={{ scale: 0.95 }}
                        className="cursor-pointer h-full"
                        onClick={() => handleCenterClick(center.id)}
                      >
                        <Box
                          className="h-full flex flex-col items-center justify-center p-4 transition-all duration-300"
                          sx={{
                            borderRadius: 3,
                            '&:hover': { bgcolor: 'rgba(26, 54, 93, 0.05)' },
                          }}
                        >
                          <motion.div className="text-5xl mb-3" whileHover={{ rotate: 10, scale: 1.2 }} transition={{ type: 'spring', stiffness: 300 }}>
                            {center.icon}
                          </motion.div>
                          <Typography variant="h6" component="h3" className="text-center font-semibold" style={{ color: '#2d3748' }}>
                            {center.name}
                          </Typography>
                        </Box>
                      </motion.div>
                    </Grid>
                  ))}
                </Grid>
              </Box>
            )}
          </Container>
        </Box>

        {/* Doctor Specializations - Using Fake Doctors Data */}
        <Box ref={doctorsRef} className="py-16" style={{ background: 'white' }}>
          <Container maxWidth="lg">
            <motion.div initial={{ opacity: 0 }} whileInView={{ opacity: 1 }} viewport={{ once: true }} transition={{ duration: 0.5 }}>
              <Typography variant="h3" component="h2" className="text-center font-bold mb-4" style={{ color: '#1a365d' }}>
                Our Specialized Doctors
              </Typography>
              <Typography variant="h6" className="text-center text-gray-600 mb-12">
                Meet our team of expert medical professionals
              </Typography>
            </motion.div>

            <Box className="flex justify-center mb-12 flex-wrap gap-2">
              {doctorSpecializations.map((spec) => (
                <motion.div key={spec.id} whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}>
                  <Chip
                    label={spec.name}
                    clickable
                    color={selectedSpecialization === spec.id ? 'primary' : 'default'}
                    onClick={() => setSelectedSpecialization(spec.id)}
                    className={`m-1 ${selectedSpecialization === spec.id ? 'bg-blue-700 text-white' : 'bg-gray-100'}`}
                    sx={{
                      borderRadius: 2,
                      px: 3,
                      py: 1.5,
                      fontWeight: 'bold',
                      fontSize: '0.9rem',
                    }}
                  />
                </motion.div>
              ))}
            </Box>

            {filteredFakeDoctors.length === 0 ? (
              <Typography align="center" color="text.secondary" sx={{ mt: 4 }}>
                No doctors found for the selected specialization.
              </Typography>
            ) : selectedSpecialization === 'all' ? (
              <Box className="overflow-hidden py-4">
                <motion.div
                  className="flex"
                  animate={{ x: [0, -1320] }}
                  transition={{
                    repeat: Infinity,
                    repeatType: 'loop',
                    duration: 20,
                    ease: 'linear',
                  }}
                  style={{ width: `calc(264px * ${filteredFakeDoctors.length * 2})` }}
                >
                  {[...filteredFakeDoctors, ...filteredFakeDoctors].map((doctor, index) => (
                    <motion.div
                      key={`${doctor.id}-${index}`}
                      className="w-64 flex-shrink-0 mx-3"
                      whileHover={{ y: -10 }}
                      transition={{ type: 'spring', stiffness: 300 }}
                    >
                      <Card className="h-full shadow-lg hover:shadow-xl transition-shadow duration-300 overflow-hidden" sx={{ borderRadius: 3 }}>
                        <CardMedia component="img" height="250" image={doctor.image} alt={doctor.name} />
                        <CardContent className="p-4">
                          <Typography variant="h6" component="h3" className="font-bold mb-1" style={{ color: '#1a365d' }}>
                            {doctor.name}
                          </Typography>
                          <Typography variant="body2" color="text.secondary" className="mb-2">
                            {getSpecializationName(doctor.specialization)}
                          </Typography>
                          <Box display="flex" justifyContent="space-between" alignItems="center">
                            <Typography variant="body2" color="text.secondary">
                              {doctor.experience}
                            </Typography>
                            <Box display="flex" alignItems="center">
                              <StarIcon fontSize="small" style={{ color: '#f6ad55' }} />
                              <Typography variant="body2" className="ml-1 font-bold">
                                {doctor.rating}
                              </Typography>
                            </Box>
                          </Box>
                        </CardContent>
                      </Card>
                    </motion.div>
                  ))}
                </motion.div>
              </Box>
            ) : (
              <Box className="overflow-x-auto pb-4">
                <Box className="flex space-x-6 px-4" style={{ minWidth: 'max-content' }}>
                  {filteredFakeDoctors.map((doctor, index) => (
                    <motion.div
                      key={doctor.id}
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ duration: 0.3, delay: index * 0.1 }}
                      whileHover={{ y: -10 }}
                      className="w-64 flex-shrink-0"
                    >
                      <Card className="h-full shadow-lg hover:shadow-xl transition-shadow duration-300 overflow-hidden" sx={{ borderRadius: 3 }}>
                        <CardMedia component="img" height="250" image={doctor.image} alt={doctor.name} />
                        <CardContent className="p-4">
                          <Typography variant="h6" component="h3" className="font-bold mb-1" style={{ color: '#1a365d' }}>
                            {doctor.name}
                          </Typography>
                          <Typography variant="body2" color="text.secondary" className="mb-2">
                            {getSpecializationName(doctor.specialization)}
                          </Typography>
                          <Box display="flex" justifyContent="space-between" alignItems="center">
                            <Typography variant="body2" color="text.secondary">
                              {doctor.experience}
                            </Typography>
                            <Box display="flex" alignItems="center">
                              <StarIcon fontSize="small" style={{ color: '#f6ad55' }} />
                              <Typography variant="body2" className="ml-1 font-bold">
                                {doctor.rating}
                              </Typography>
                            </Box>
                          </Box>
                        </CardContent>
                      </Card>
                    </motion.div>
                  ))}
                </Box>
              </Box>
            )}
          </Container>
        </Box>

        {/* Accreditations Section */}
        <Box ref={accreditationsRef} className="py-16" style={{ background: 'white' }}>
          <Container maxWidth="lg">
            <motion.div initial={{ opacity: 0 }} whileInView={{ opacity: 1 }} viewport={{ once: true }} transition={{ duration: 0.5 }}>
              <Typography variant="h3" component="h2" className="text-center font-bold mb-4" style={{ color: '#1a365d' }}>
                Accreditations
              </Typography>
              <Typography variant="h6" className="text-center text-gray-600 mb-12">
                Our commitment to quality healthcare standards
              </Typography>
            </motion.div>
            <Grid container spacing={4} justifyContent="center">
              <Grid item xs={12} md={6}>
                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.5 }}
                  whileHover={{ scale: 1.02 }}
                >
                  <Paper
                    elevation={8}
                    sx={{
                      p: 4,
                      borderRadius: 3,
                      background: 'linear-gradient(135deg, #1a365d 0%, #2a4365 100%)',
                      color: 'white',
                      height: '100%',
                      display: 'flex',
                      flexDirection: 'column',
                      alignItems: 'center',
                      textAlign: 'center',
                    }}
                  >
                    <Box
                      component="img"
                      src="https://www.babajiayurveda.in/images/about-nabh.png"
                      alt="NABH Accreditation"
                      sx={{ width: 120, height: 120, mb: 3, borderRadius: '50%' }}
                    />
                    <Typography variant="h4" component="h3" className="font-bold mb-3">
                      NABH Accredited
                    </Typography>
                    <Typography variant="body1" className="mb-4">
                      Appollo Hospitals is proud to be accredited by the National Accreditation Board for Hospitals & Healthcare Providers (NABH).
                    </Typography>
                    <Typography variant="body1">
                      This accreditation ensures our commitment to patient safety, quality care, and adherence to the highest medical protocols and world-class hygiene standards.
                    </Typography>
                  </Paper>
                </motion.div>
              </Grid>
            </Grid>
          </Container>
        </Box>

        {/* Bottom Book Appointment Bar */}
        <Box className="fixed bottom-0 left-0 right-0 py-4 shadow-xl z-10" style={{ background: 'linear-gradient(90deg, #1a365d 0%, #2a4365 100%)' }}>
          <Container maxWidth="lg" className="flex justify-center">
            <motion.div whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}>
              <Button
                variant="contained"
                className="bg-white text-blue-800 px-8 py-3 rounded-full shadow-lg font-bold"
                onClick={() => {
                  if (user && user.role === 'PATIENT') {
                    scrollToSection(bookingFormRef);
                  } else {
                    navigate('/login');
                  }
                }}
                sx={{ borderRadius: 50, fontWeight: 'bold' }}
              >
                {user && user.role === 'PATIENT' ? 'Book Appointment' : 'Login to Book'}
              </Button>
            </motion.div>
          </Container>
        </Box>

        {/* Scroll to Top Button */}
        <ScrollTop>
          <Fab
            sx={{
              bgcolor: '#1a365d',
              '&:hover': { bgcolor: '#2a4365' },
              boxShadow: '0 4px 20px rgba(0,0,0,0.2)',
            }}
            size="medium"
            aria-label="scroll back to top"
          >
            <KeyboardArrowUpIcon />
          </Fab>
        </ScrollTop>

        {/* Success Popup */}
        <Dialog
          open={showSuccessPopup}
          maxWidth="sm"
          fullWidth
          PaperProps={{
            sx: { borderRadius: 3, overflow: 'hidden' },
          }}
        >
          <Box sx={{ p: 4, textAlign: 'center' }}>
            <motion.div initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ type: 'spring', stiffness: 300, damping: 15 }}>
              <Box sx={{ display: 'flex', justifyContent: 'center', mb: 3 }}>
                <CheckCircleIcon sx={{ fontSize: 80, color: '#4caf50' }} />
              </Box>
              <Typography variant="h4" component="h2" sx={{ fontWeight: 'bold', mb: 2, color: '#1a365d' }}>
                Appointment Booked Successfully!
              </Typography>
              <Typography variant="body1" sx={{ mb: 3, color: '#4a5568' }}>
                Your appointment has been confirmed. You will receive a confirmation email shortly.
              </Typography>
              <Alert severity="success" sx={{ mb: 3, borderRadius: 2 }}>
                <AlertTitle>Thank you for choosing Apollo Hospitals</AlertTitle>
                We look forward to providing you with world-class healthcare.
              </Alert>
            </motion.div>
          </Box>
        </Dialog>
      </div>

      <Footer />
    </div>
  );
};

export default HomePage;