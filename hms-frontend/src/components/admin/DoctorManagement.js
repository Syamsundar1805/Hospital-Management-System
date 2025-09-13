import React, { useState, useEffect, useRef } from 'react';
import {
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  Button,
  TextField,
  Grid,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  CircularProgress,
  IconButton,
  Card,
  CardContent,
  Typography,
  Box,
  InputAdornment,
  Tooltip,
  AppBar,
  Toolbar,
  Container,
  Drawer,
  Divider,
  Fab,
  Zoom,
  useScrollTrigger
} from '@mui/material';
import { 
  Add, Edit, Delete, Search, Person, Email, Phone, MedicalServices, 
  Menu as MenuIcon, ArrowUpward, VpnKey
} from '@mui/icons-material';
import API from '../../api';
import toast from 'react-hot-toast';
import { motion } from 'framer-motion';
import Sidebar from '../common/Sidebar';
import { useAuth } from '../../context/AuthContext';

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

const DoctorManagement = () => {
  const { user } = useAuth();
  const [doctors, setDoctors] = useState([]);
  const [specializations, setSpecializations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [selectedDoctor, setSelectedDoctor] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [errors, setErrors] = useState({});
  const sidebarRef = useRef(null);
  
  const [newDoctor, setNewDoctor] = useState({
    name: '',
    specialization: '',
    contact: '',
    email: '',
    gender: 'MALE',
    department: '',
    experience: '',
    education: '',
    about: '',
    uniqueId: ''
  });

  useEffect(() => {
    fetchDoctors();
    fetchSpecializations();
  }, []);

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

  const fetchDoctors = async () => {
    setLoading(true);
    try {
      const params = {
        page: 0,
        size: 100,
        sortBy: 'id',
        search: searchTerm
      };
      
      const response = await API.get('/admin/doctors', { params });
      setDoctors(response.data.content || []);
    } catch (error) {
      toast.error('Failed to fetch doctors');
    } finally {
      setLoading(false);
    }
  };

  const fetchSpecializations = async () => {
    try {
      const response = await API.get('/admin/specializations');
      setSpecializations(response.data || []);
    } catch (error) {
      console.error('Failed to fetch specializations:', error);
    }
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setNewDoctor({ ...newDoctor, [name]: value });
    setErrors({ ...errors, [name]: '' }); // Clear error on change
  };

  const validateForm = () => {
    let tempErrors = {};
    if (!newDoctor.name.trim()) tempErrors.name = 'Name is required';
    if (!newDoctor.specialization) tempErrors.specialization = 'Specialization is required';
    if (!newDoctor.contact.trim()) tempErrors.contact = 'Contact is required';
    else if (!/^\+?\d{10,15}$/.test(newDoctor.contact.trim())) tempErrors.contact = 'Invalid contact number';
    if (!newDoctor.email.trim()) tempErrors.email = 'Email is required';
    else if (!/\S+@\S+\.\S+/.test(newDoctor.email)) tempErrors.email = 'Invalid email format';
    if (!newDoctor.gender) tempErrors.gender = 'Gender is required';
    // Optional fields (not required for validation)
    if (newDoctor.experience && !/^\d+$/.test(newDoctor.experience)) tempErrors.experience = 'Experience must be a number';
    
    setErrors(tempErrors);
    return Object.keys(tempErrors).length === 0;
  };

  const handleOpenDialog = (doctor = null) => {
    if (doctor) {
      setSelectedDoctor(doctor);
      setNewDoctor({ 
        ...doctor, 
        uniqueId: doctor.uniqueId || ''
      });
    } else {
      setSelectedDoctor(null);
      setNewDoctor({
        name: '',
        specialization: '',
        contact: '',
        email: '',
        gender: 'MALE',
        department: '',
        experience: '',
        education: '',
        about: '',
        uniqueId: ''
      });
    }
    setErrors({});
    setDialogOpen(true);
  };

  const handleCloseDialog = () => {
    setDialogOpen(false);
    setErrors({});
  };

  const handleSaveDoctor = async () => {
    if (!validateForm()) return;
    setSubmitting(true);
    try {
      if (selectedDoctor) {
        await API.put(`/admin/doctor/${selectedDoctor.id}`, {
          ...newDoctor,
          uniqueId: selectedDoctor.uniqueId // Ensure uniqueId is not updated
        });
        toast.success('Doctor updated successfully');
      } else {
        // Don't send uniqueId during creation as it's generated by backend
        const { uniqueId, ...doctorData } = newDoctor;
        const response = await API.post('/admin/doctor/create', doctorData);
        toast.success(response.data); // Displays "Doctor created successfully. Unique ID: xxx"
      }
      fetchDoctors();
      handleCloseDialog();
    } catch (error) {
      const errorMessage = error.response?.data?.message || 'Failed to save doctor';
      toast.error(errorMessage);
    } finally {
      setSubmitting(false);
    }
  };

  const handleOpenDeleteDialog = (doctor) => {
    setSelectedDoctor(doctor);
    setDeleteDialogOpen(true);
  };

  const handleCloseDeleteDialog = () => {
    setDeleteDialogOpen(false);
  };

  const handleDeleteDoctor = async () => {
    setSubmitting(true);
    try {
      await API.delete(`/admin/doctor/${selectedDoctor.id}`);
      toast.success('Doctor deleted successfully');
      fetchDoctors();
      handleCloseDeleteDialog();
    } catch (error) {
      toast.error('Failed to delete doctor');
    } finally {
      setSubmitting(false);
    }
  };

  const handleSearchChange = (e) => {
    setSearchTerm(e.target.value);
  };

  const handleSearch = () => {
    fetchDoctors();
  };

  const toggleSidebar = () => {
    setSidebarOpen(!sidebarOpen);
  };

  const handleSectionSelect = (section) => {
    setSidebarOpen(false);
  };

  const username = user?.name || 'Admin';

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
            userRole="ADMIN"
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
              Doctor Management
            </Typography>
            <Box display="flex" alignItems="center">
              <TextField
                placeholder="Search doctors..."
                value={searchTerm}
                onChange={handleSearchChange}
                variant="outlined"
                size="small"
                sx={{ 
                  mr: 2,
                  '& .MuiOutlinedInput-root': {
                    borderRadius: 50,
                    '& fieldset': { borderColor: 'rgba(255, 255, 255, 0.3)' }
                  },
                  '& .MuiInputBase-input': {
                    color: 'white',
                    pl: 2,
                    pr: 1
                  }
                }}
                InputProps={{
                  startAdornment: (
                    <InputAdornment position="start">
                      <Search sx={{ color: 'rgba(255, 255, 255, 0.7)' }} />
                    </InputAdornment>
                  ),
                }}
              />
              <Button
                variant="contained"
                startIcon={<Add />}
                onClick={() => handleOpenDialog()}
                sx={{ 
                  borderRadius: 50,
                  fontWeight: 'bold',
                  bgcolor: 'rgba(255, 255, 255, 0.2)', 
                  '&:hover': { bgcolor: 'rgba(255, 255, 255, 0.3)' }
                }}
              >
                Add Doctor
              </Button>
            </Box>
          </Toolbar>
        </AppBar>
        
        {/* Main Content */}
        <Box id="back-to-top-anchor" className="py-8 px-4">
          <Container maxWidth="xl">
            <motion.div 
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5 }}
            >
              {loading ? (
                <Box sx={{ display: 'flex', justifyContent: 'center', py: 4 }}>
                  <CircularProgress />
                </Box>
              ) : (
                <TableContainer component={Paper} sx={{ borderRadius: 3, boxShadow: '0 4px 12px rgba(0,0,0,0.1)' }}>
                  <Table>
                    <TableHead sx={{ bgcolor: '#f5f5f5' }}>
                      <TableRow>
                        <TableCell>Name</TableCell>
                        <TableCell>Specialization</TableCell>
                        <TableCell>Contact</TableCell>
                        <TableCell>Email</TableCell>
                        <TableCell>Actions</TableCell>
                      </TableRow>
                    </TableHead>
                    <TableBody>
                      {doctors.length > 0 ? (
                        doctors.map((doctor) => (
                          <TableRow key={doctor.id} hover>
                            <TableCell>
                              <Typography variant="body1" sx={{ fontWeight: 'bold' }}>
                                Dr. {doctor.name}
                              </Typography>
                            </TableCell>
                            <TableCell>{doctor.specialization}</TableCell>
                            <TableCell>{doctor.contact}</TableCell>
                            <TableCell>{doctor.email}</TableCell>
                            <TableCell>
                              <Tooltip title="Edit">
                                <IconButton onClick={() => handleOpenDialog(doctor)}>
                                  <Edit />
                                </IconButton>
                              </Tooltip>
                              <Tooltip title="Delete">
                                <IconButton onClick={() => handleOpenDeleteDialog(doctor)} color="error">
                                  <Delete />
                                </IconButton>
                              </Tooltip>
                            </TableCell>
                          </TableRow>
                        ))
                      ) : (
                        <TableRow>
                          <TableCell colSpan={5} align="center">
                            <Typography variant="body2" color="text.secondary">
                              No doctors found
                            </Typography>
                          </TableCell>
                        </TableRow>
                      )}
                    </TableBody>
                  </Table>
                </TableContainer>
              )}
            </motion.div>
          </Container>
        </Box>
        
        {/* Add/Edit Dialog */}
        <Dialog 
          open={dialogOpen} 
          onClose={handleCloseDialog} 
          fullWidth 
          maxWidth="xs"
          PaperProps={{
            sx: {
              maxHeight: '80vh',
              borderRadius: 3,
              boxShadow: '0 4px 20px rgba(0,0,0,0.2)'
            }
          }}
        >
          <DialogTitle sx={{ bgcolor: '#f5f5f5', color: '#424242' }}>
            {selectedDoctor ? 'Edit Doctor' : 'Add Doctor'}
          </DialogTitle>
          <DialogContent sx={{ padding: 2 }}>
            <Grid container direction="column" spacing={1.5} sx={{ mt: 1 }}>
              {(!selectedDoctor || selectedDoctor) && (
                <Grid item>
                  <Box display="flex" alignItems="center" mb={1} sx={{ width: '80%' }}>
                    <VpnKey className="mr-2" style={{ color: '#1a365d' }} />
                    <Typography variant="subtitle1" fontWeight="bold" color="#1a365d" sx={{ width: 120 }}>
                      Unique ID:
                    </Typography>
                    <TextField
                      name="uniqueId"
                      value={newDoctor.uniqueId}
                      onChange={handleChange}
                      variant="outlined"
                      size="small"
                      fullWidth
                      disabled={!!selectedDoctor}
                      error={!!errors.uniqueId}
                      helperText={errors.uniqueId}
                      sx={{ 
                        '& .MuiOutlinedInput-root': { 
                          borderRadius: 2,
                          '& fieldset': { borderColor: '#e2e8f0' }
                        }
                      }}
                    />
                  </Box>
                </Grid>
              )}
              <Grid item>
                <Box display="flex" alignItems="center" mb={1} sx={{ width: '80%' }}>
                  <Person className="mr-2" style={{ color: '#1a365d' }} />
                  <Typography variant="subtitle1" fontWeight="bold" color="#1a365d" sx={{ width: 120 }}>
                    Full Name:
                  </Typography>
                  <TextField
                    name="name"
                    value={newDoctor.name}
                    onChange={handleChange}
                    variant="outlined"
                    size="small"
                    fullWidth
                    error={!!errors.name}
                    helperText={errors.name}
                    sx={{ 
                      '& .MuiOutlinedInput-root': { 
                        borderRadius: 2,
                        '& fieldset': { borderColor: '#e2e8f0' }
                      }
                    }}
                  />
                </Box>
              </Grid>
              <Grid item>
                <Box display="flex" alignItems="center" mb={1} sx={{ width: '80%' }}>
                  <MedicalServices className="mr-2" style={{ color: '#1a365d' }} />
                  <Typography variant="subtitle1" fontWeight="bold" color="#1a365d" sx={{ width: 120 }}>
                    Specialization:
                  </Typography>
                  <FormControl fullWidth size="small" error={!!errors.specialization}>
                    <InputLabel>Specialization</InputLabel>
                    <Select
                      name="specialization"
                      value={newDoctor.specialization}
                      onChange={handleChange}
                      label="Specialization"
                      sx={{ borderRadius: 2 }}
                    >
                      {specializations.map((spec) => (
                        <MenuItem key={spec} value={spec}>
                          {spec}
                        </MenuItem>
                      ))}
                    </Select>
                    {errors.specialization && <Typography variant="caption" color="error">{errors.specialization}</Typography>}
                  </FormControl>
                </Box>
              </Grid>
              <Grid item>
                <Box display="flex" alignItems="center" mb={1} sx={{ width: '80%' }}>
                  <Email className="mr-2" style={{ color: '#1a365d' }} />
                  <Typography variant="subtitle1" fontWeight="bold" color="#1a365d" sx={{ width: 120 }}>
                    Email:
                  </Typography>
                  <TextField
                    name="email"
                    value={newDoctor.email}
                    onChange={handleChange}
                    variant="outlined"
                    size="small"
                    fullWidth
                    error={!!errors.email}
                    helperText={errors.email}
                    sx={{ 
                      '& .MuiOutlinedInput-root': { 
                        borderRadius: 2,
                        '& fieldset': { borderColor: '#e2e8f0' }
                      }
                    }}
                  />
                </Box>
              </Grid>
              <Grid item>
                <Box display="flex" alignItems="center" mb={1} sx={{ width: '80%' }}>
                  <Phone className="mr-2" style={{ color: '#1a365d' }} />
                  <Typography variant="subtitle1" fontWeight="bold" color="#1a365d" sx={{ width: 120 }}>
                    Contact:
                  </Typography>
                  <TextField
                    name="contact"
                    value={newDoctor.contact}
                    onChange={handleChange}
                    variant="outlined"
                    size="small"
                    fullWidth
                    error={!!errors.contact}
                    helperText={errors.contact}
                    sx={{ 
                      '& .MuiOutlinedInput-root': { 
                        borderRadius: 2,
                        '& fieldset': { borderColor: '#e2e8f0' }
                      }
                    }}
                  />
                </Box>
              </Grid>
              <Grid item>
                <Box display="flex" alignItems="center" mb={1} sx={{ width: '80%' }}>
                  <Person className="mr-2" style={{ color: '#1a365d' }} />
                  <Typography variant="subtitle1" fontWeight="bold" color="#1a365d" sx={{ width: 120 }}>
                    Gender:
                  </Typography>
                  <FormControl fullWidth size="small" error={!!errors.gender}>
                    <InputLabel>Gender</InputLabel>
                    <Select
                      name="gender"
                      value={newDoctor.gender}
                      onChange={handleChange}
                      label="Gender"
                      sx={{ borderRadius: 2 }}
                    >
                      <MenuItem value="MALE">Male</MenuItem>
                      <MenuItem value="FEMALE">Female</MenuItem>
                      <MenuItem value="OTHER">Other</MenuItem>
                    </Select>
                    {errors.gender && <Typography variant="caption" color="error">{errors.gender}</Typography>}
                  </FormControl>
                </Box>
              </Grid>
            </Grid>
          </DialogContent>
          <DialogActions sx={{ p: 2 }}>
            <Button onClick={handleCloseDialog} sx={{ borderRadius: 2 }}>
              Cancel
            </Button>
            <Button 
              onClick={handleSaveDoctor} 
              disabled={submitting}
              variant="contained"
              sx={{ 
                borderRadius: 2,
                bgcolor: '#1a365d', 
                '&:hover': { bgcolor: '#2a4365' }
              }}
            >
              {submitting ? <CircularProgress size={20} /> : 'Save'}
            </Button>
          </DialogActions>
        </Dialog>
        
        {/* Delete Dialog */}
        <Dialog open={deleteDialogOpen} onClose={handleCloseDeleteDialog}>
          <DialogTitle>Delete Doctor</DialogTitle>
          <DialogContent>
            Are you sure you want to delete Dr. {selectedDoctor?.name}?
          </DialogContent>
          <DialogActions sx={{ p: 3 }}>
            <Button onClick={handleCloseDeleteDialog} sx={{ borderRadius: 2 }}>
              Cancel
            </Button>
            <Button
              onClick={handleDeleteDoctor}
              color="error"
              variant="contained"
              disabled={submitting}
              sx={{ borderRadius: 2 }}
            >
              {submitting ? <CircularProgress size={20} /> : 'Delete'}
            </Button>
          </DialogActions>
        </Dialog>
        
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
            <ArrowUpward />
          </Fab>
        </ScrollTop>
      </div>
    </div>
  );
};

export default DoctorManagement;