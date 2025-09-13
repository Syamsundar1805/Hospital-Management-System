import React, { useState, useEffect, useRef, useCallback } from 'react';
import {
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  Button,
  Select,
  MenuItem,
  FormControl,
  InputLabel,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  CircularProgress,
  IconButton,
  Card,
  CardContent,
  Typography,
  Box,
  Chip,
  InputAdornment,
  Tooltip,
  Grid,
  TextField,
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
  Search, LocationOn, Cancel, AssignmentTurnedIn, Menu as MenuIcon, 
  ArrowUpward, Person
} from '@mui/icons-material';
import API from '../../api';
import toast from 'react-hot-toast';
import moment from 'moment';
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

const AppointmentManagement = () => {
  const { user } = useAuth();
  const [appointments, setAppointments] = useState([]);
  const [doctors, setDoctors] = useState([]);
  const [loading, setLoading] = useState(true);
  const [openDialog, setOpenDialog] = useState(false);
  const [selectedAppointment, setSelectedAppointment] = useState(null);
  const [selectedDoctorId, setSelectedDoctorId] = useState('');
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const sidebarRef = useRef(null);

  const fetchData = useCallback(async () => {
    setLoading(true);
    try {
      const [apptRes, docRes] = await Promise.all([
        API.get('/admin/appointments', {
          params: {
            search: searchTerm,
            status: statusFilter
          }
        }),
        API.get('/admin/doctors', {
          params: {
            page: 0,
            size: 100,
            sortBy: 'name'
          }
        }),
      ]);
      setAppointments(apptRes.data.content || []);
      setDoctors(docRes.data.content || []);
    } catch (error) {
      toast.error('Failed to fetch data');
    } finally {
      setLoading(false);
    }
  }, [searchTerm, statusFilter]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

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

  const handleOpenDialog = (appointment) => {
    setSelectedAppointment(appointment);
    setSelectedDoctorId(appointment.doctorId || '');
    setOpenDialog(true);
  };

  const handleAssignDoctor = async () => {
    if (!selectedDoctorId) return toast.error('Select a doctor');
    try {
      await API.put(`/admin/appointment/${selectedAppointment.id}/assign?doctorId=${selectedDoctorId}`);
      toast.success('Doctor assigned successfully');
      setAppointments((prev) =>
        prev.map((appt) =>
          appt.id === selectedAppointment.id
            ? { ...appt, doctorId: selectedDoctorId, status: 'CONFIRMED' }
            : appt
        )
      );
      setOpenDialog(false);
      setSelectedDoctorId('');
    } catch (error) {
      toast.error('Failed to assign doctor');
    }
  };

  const handleCancelAppointment = async (id) => {
    if (!window.confirm('Cancel this appointment?')) return;
    try {
      await API.put(`/admin/appointment/${id}/cancel`);
      toast.success('Appointment cancelled');
      setAppointments((prev) =>
        prev.map((appt) =>
          appt.id === id ? { ...appt, status: 'CANCELLED', doctorId: null } : appt
        )
      );
    } catch (error) {
      toast.error('Failed to cancel appointment');
    }
  };

  const handleSearchChange = (e) => {
    setSearchTerm(e.target.value);
  };

  const handleSearchKeyPress = (e) => {
    if (e.key === 'Enter') {
      fetchData();
    }
  };

  const handleStatusFilterChange = (e) => {
    setStatusFilter(e.target.value);
  };

  const handleApplyFilters = () => {
    fetchData();
  };

  const toggleSidebar = () => {
    setSidebarOpen(!sidebarOpen);
  };

  const handleSectionSelect = (section) => {
    // This would typically navigate to different sections
    setSidebarOpen(false);
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'CONFIRMED': return 'success';
      case 'PENDING': return 'warning';
      case 'CANCELLED': return 'error';
      case 'COMPLETED': return 'info';
      default: return 'default';
    }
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
              Appointment Management
            </Typography>
            <Box display="flex" alignItems="center">
              <TextField
                placeholder="Search appointments..."
                value={searchTerm}
                onChange={handleSearchChange}
                onKeyPress={handleSearchKeyPress}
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
              <FormControl size="small" sx={{ mr: 2, minWidth: 120 }}>
                <InputLabel id="status-filter-label" sx={{ color: 'rgba(255, 255, 255, 0.7)' }}>Status</InputLabel>
                <Select
                  labelId="status-filter-label"
                  value={statusFilter}
                  label="Status"
                  onChange={handleStatusFilterChange}
                  sx={{ 
                    color: 'white',
                    '& .MuiOutlinedInput-notchedOutline': {
                      borderColor: 'rgba(255, 255, 255, 0.3)'
                    },
                    '& .MuiSvgIcon-root': {
                      color: 'rgba(255, 255, 255, 0.7)'
                    },
                    '&:hover .MuiOutlinedInput-notchedOutline': {
                      borderColor: 'rgba(255, 255, 255, 0.5)'
                    }
                  }}
                >
                  <MenuItem value="">All</MenuItem>
                  <MenuItem value="PENDING">Pending</MenuItem>
                  <MenuItem value="CONFIRMED">Confirmed</MenuItem>
                  <MenuItem value="CANCELLED">Cancelled</MenuItem>
                  <MenuItem value="COMPLETED">Completed</MenuItem>
                </Select>
              </FormControl>
              <Button 
                variant="outlined" 
                onClick={handleApplyFilters}
                sx={{ 
                  borderRadius: 50,
                  color: 'white',
                  borderColor: 'rgba(255, 255, 255, 0.3)',
                  '&:hover': { 
                    borderColor: 'rgba(255, 255, 255, 0.5)',
                    backgroundColor: 'rgba(255, 255, 255, 0.1)'
                  }
                }}
              >
                Apply Filters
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
                        <TableCell>Patient</TableCell>
                        <TableCell>Purpose</TableCell>
                        <TableCell>Date & Time</TableCell>
                        <TableCell>Status</TableCell>
                        <TableCell>Doctor</TableCell>
                        <TableCell>Actions</TableCell>
                      </TableRow>
                    </TableHead>
                    <TableBody>
                      {appointments.length > 0 ? (
                        appointments.map((appt) => (
                          <TableRow key={appt.id} hover>
                            <TableCell>
                              <Typography variant="body1" sx={{ fontWeight: 'bold' }}>
                                {appt.patientName || 'Syam'}
                              </Typography>
                            </TableCell>
                            <TableCell>
                              <Typography variant="body1">
                                {appt.purpose}
                              </Typography>
                              {appt.location && (
                                <Typography variant="body2" color="text.secondary" sx={{ display: 'flex', alignItems: 'center' }}>
                                  <LocationOn fontSize="small" sx={{ mr: 0.5 }} />
                                  {appt.location}
                                </Typography>
                              )}
                            </TableCell>
                            <TableCell>
                              <Typography variant="body1">
                                {moment(appt.appointmentDateTime).format('MMM DD, YYYY')}
                              </Typography>
                              <Typography variant="body2" color="text.secondary">
                                {moment(appt.appointmentDateTime).format('hh:mm A')}
                              </Typography>
                            </TableCell>
                            <TableCell>
                              <Chip 
                                label={appt.status} 
                                size="small" 
                                color={getStatusColor(appt.status)}
                              />
                            </TableCell>
                            <TableCell>
                              {appt.doctorName ? (
                                <Typography variant="body1">
                                  Dr. {appt.doctorName}
                                </Typography>
                              ) : (
                                <Typography variant="body2" color="text.secondary">
                                  Not Assigned
                                </Typography>
                              )}
                            </TableCell>
                            <TableCell>
                              <Box sx={{ display: 'flex' }}>
                                {!appt.doctorName && appt.status !== 'CANCELLED' && (
                                  <Tooltip title="Assign Doctor">
                                    <IconButton
                                      size="small"
                                      onClick={() => handleOpenDialog(appt)}
                                      sx={{ color: '#2196f3' }}
                                    >
                                      <AssignmentTurnedIn />
                                    </IconButton>
                                  </Tooltip>
                                )}
                                {appt.status !== 'CANCELLED' && (
                                  <Tooltip title="Cancel Appointment">
                                    <IconButton
                                      size="small"
                                      color="error"
                                      onClick={() => handleCancelAppointment(appt.id)}
                                    >
                                      <Cancel />
                                    </IconButton>
                                  </Tooltip>
                                )}
                              </Box>
                            </TableCell>
                          </TableRow>
                        ))
                      ) : (
                        <TableRow>
                          <TableCell colSpan={6} align="center">
                            <Typography variant="body2" color="text.secondary">
                              No appointments found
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
        
        {/* Assign Doctor Dialog */}
        <Dialog open={openDialog} onClose={() => setOpenDialog(false)} fullWidth maxWidth="sm">
          <DialogTitle sx={{ bgcolor: '#f5f5f5', color: '#424242' }}>
            Assign Doctor
          </DialogTitle>
          <DialogContent>
            <Typography variant="body1" sx={{ mb: 2 }}>
              Assign a doctor to this appointment:
            </Typography>
            <Typography variant="subtitle1" sx={{ fontWeight: 'bold', mb: 1 }}>
              {selectedAppointment?.purpose} - {moment(selectedAppointment?.appointmentDateTime).format('MMM DD, YYYY - hh:mm A')}
            </Typography>
            <FormControl fullWidth>
              <InputLabel>Select Doctor</InputLabel>
              <Select
                value={selectedDoctorId}
                onChange={(e) => setSelectedDoctorId(e.target.value)}
              >
                {doctors.map((doc) => (
                  <MenuItem key={doc.id} value={doc.id}>
                    Dr. {doc.name} ({doc.specialization})
                  </MenuItem>
                ))}
              </Select>
            </FormControl>
          </DialogContent>
          <DialogActions sx={{ p: 3 }}>
            <Button onClick={() => setOpenDialog(false)} sx={{ borderRadius: 2 }}>
              Cancel
            </Button>
            <Button 
              variant="contained" 
              onClick={handleAssignDoctor}
              sx={{ 
                borderRadius: 2,
                bgcolor: '#1a365d', 
                '&:hover': { bgcolor: '#2a4365' }
              }}
            >
              Assign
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

export default AppointmentManagement;