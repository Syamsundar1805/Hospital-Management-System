import React, { useState, useEffect, useRef } from 'react';
import {
  Table, TableBody, TableCell, TableContainer, TableHead, TableRow,
  Paper, Button, Tabs, Tab, Dialog, DialogTitle, DialogContent, DialogActions,
  Grid, Drawer, Chip, Stack, TextField, IconButton, Tooltip, Backdrop, CircularProgress,
  Card, CardContent, CardHeader, CardActions, Typography, Box, Divider, 
  AppBar, Toolbar, Fab, Zoom, useScrollTrigger, Avatar, Container
} from '@mui/material';
import { useNavigate } from 'react-router-dom';
import { 
  Close, Schedule, Cancel, CheckCircle, Replay, ArrowUpward,
  Menu as MenuIcon, Person, CalendarToday, LocalHospital, Add
} from '@mui/icons-material';
import API from '../../api';
import moment from 'moment';
import Sidebar from '../../components/common/Sidebar';
import { motion } from 'framer-motion';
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

const PatientAppointments = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [tabValue, setTabValue] = useState(0);
  const [selectedAppointment, setSelectedAppointment] = useState(null);
  const [detailDialogOpen, setDetailDialogOpen] = useState(false);
  const [rescheduleDialogOpen, setRescheduleDialogOpen] = useState(false);
  const [newDateTime, setNewDateTime] = useState("");
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const sidebarRef = useRef(null);

  useEffect(() => {
    fetchAppointments();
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

  const normalize = (data) =>
    data.map(appt => {
      const t = moment(appt.appointmentDateTime);
      if (appt.status === 'BOOKED') return { ...appt, status: 'PENDING' };
      if (appt.status === 'PENDING' && t.isBefore(moment())) return { ...appt, status: 'CANCELLED' };
      if (appt.status === 'CONFIRMED' && t.isBefore(moment())) return { ...appt, status: 'COMPLETED' };
      return appt;
    });

  // Fetch doctor name by ID
const fetchDoctorName = async (doctorId) => {
  try {
    const res = await API.get(`/doctor/${doctorId}`);
    return res.data?.name || "Unknown";
  } catch (e) {
    console.error("❌ Error fetching doctor name:", e);
    return "Unknown";
  }
};

// Enhance appointments with doctorName
const enhanceAppointmentsWithDoctorNames = async (appointments) => {
  const enhanced = await Promise.all(
    appointments.map(async (appt) => {
      if (appt.doctorId) {
        const name = await fetchDoctorName(appt.doctorId);
        return { ...appt, doctorName: name };
      }
      return appt;
    })
  );
  return enhanced;
};

// Fetch appointments and enrich with doctorName
const fetchAppointments = async () => {
  setLoading(true);
  try {
    const email = user?.email;
    if (!email) {
      console.warn("No email found for user. Cannot fetch appointments.");
      setAppointments([]);
      return;
    }
    const response = await API.get(`/appointments/patient/email/${email}`);
    const normalized = normalize(response.data || []);
    const withDoctorNames = await enhanceAppointmentsWithDoctorNames(normalized);
    setAppointments(withDoctorNames);
  } catch (error) {
    console.error("❌ Error fetching appointments:", error);
  } finally {
    setLoading(false);
  }
};

  const handleBookAppointment = () => navigate('/');
  const openDetailDialog = (appt) => {
    setSelectedAppointment(appt);
    setDetailDialogOpen(true);
  };
  const closeDetailDialog = () => {
    setDetailDialogOpen(false);
    setSelectedAppointment(null);
  };
  const openReschedule = (appt) => {
    setSelectedAppointment(appt);
    setRescheduleDialogOpen(true);
    setNewDateTime("");
  };
  const closeReschedule = () => {
    setRescheduleDialogOpen(false);
    setSelectedAppointment(null);
    setNewDateTime("");
  };
  const cancelAppointment = async (id) => {
    try {
      await API.put(`/patient/appointment/${id}/cancel`);
      await fetchAppointments();
    } catch (e) {
      console.error("❌ Error cancelling appointment:", e);
    }
  };
  const rescheduleAppointment = async (id, isoDateTime) => {
    try {
      await API.put(`/appointments/${id}/reschedule`, null, {
        params: { newDateTime: isoDateTime },
      });
      await fetchAppointments();
    } catch (e) {
      console.error("❌ Error rescheduling appointment:", e);
    }
  };

  const filteredAppointments = () => {
    switch (tabValue) {
      case 0:
        return appointments.filter(a => a.status === 'PENDING');
      case 1:
        return appointments.filter(a => a.status === 'CONFIRMED' && moment(a.appointmentDateTime).isAfter(moment()));
      case 2:
        return appointments.filter(a => a.status === 'CANCELLED');
      case 3:
        return appointments.filter(a => a.status === 'COMPLETED');
      default:
        return [];
    }
  };

  const toggleSidebar = () => setSidebarOpen(!sidebarOpen);
  const handleSectionSelect = (section) => {
    if (section === 'home') navigate('/patient-dashboard');
    setSidebarOpen(false);
  };
  const username = user?.email ? user.email.split('@')[0] : user?.name || 'User';

  const getStatusColor = (status) => {
    switch (status) {
      case 'PENDING': return 'warning';
      case 'CONFIRMED': return 'info';
      case 'CANCELLED': return 'default';
      case 'COMPLETED': return 'success';
      default: return 'default';
    }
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
          <Sidebar userRole="PATIENT" onSelect={handleSectionSelect} />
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
              Welcome, {user?.name || username}
            </Typography>
            <Box display="flex" alignItems="center">
              <Button
                variant="contained"
                startIcon={<Add />}
                onClick={handleBookAppointment}
                sx={{ 
                  mr: 2,
                  bgcolor: 'rgba(255, 255, 255, 0.2)', 
                  '&:hover': { bgcolor: 'rgba(255, 255, 255, 0.3)' },
                  borderRadius: 50,
                  fontWeight: 'bold'
                }}
              >
                Book Appointment
              </Button>
              <Avatar sx={{ width: 32, height: 32, mr: 1, bgcolor: '#63b3ed' }}>
                {(user?.name || username).charAt(0).toUpperCase()}
              </Avatar>
            </Box>
          </Toolbar>
        </AppBar>
        
        {/* Main Content */}
        <Box id="back-to-top-anchor" className="py-8 px-4">
          <Container maxWidth="lg">
            <motion.div 
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5 }}
            >
              {/* Tabs */}
              <Card elevation={6} className="mb-8" sx={{ borderRadius: 3 }}>
                <CardContent sx={{ p: 0 }}>
                  <Tabs 
                    value={tabValue} 
                    onChange={(e, v) => setTabValue(v)}
                    variant="fullWidth"
                    sx={{ 
                      '& .MuiTab-root': { 
                        fontWeight: 'bold',
                        py: 3,
                        '&.Mui-selected': { color: '#1a365d' }
                      },
                      '& .MuiTabs-indicator': { 
                        backgroundColor: '#1a365d' 
                      }
                    }}
                  >
                    <Tab 
                      label={
                        <Box display="flex" alignItems="center">
                          <CalendarToday className="mr-2" />
                          Pending
                        </Box>
                      } 
                    />
                    <Tab 
                      label={
                        <Box display="flex" alignItems="center">
                          <Schedule className="mr-2" />
                          Upcoming
                        </Box>
                      } 
                    />
                    <Tab 
                      label={
                        <Box display="flex" alignItems="center">
                          <Cancel className="mr-2" />
                          Cancelled
                        </Box>
                      } 
                    />
                    <Tab 
                      label={
                        <Box display="flex" alignItems="center">
                          <CheckCircle className="mr-2" />
                          Completed
                        </Box>
                      } 
                    />
                  </Tabs>
                </CardContent>
              </Card>
              
              {/* Appointments List */}
              {loading ? (
                <Box display="flex" justifyContent="center" alignItems="center" minHeight="300px">
                  <CircularProgress />
                </Box>
              ) : filteredAppointments().length === 0 ? (
                <Card elevation={6} sx={{ borderRadius: 3, p: 6, textAlign: 'center' }}>
                  <Typography variant="h6" className="text-gray-600">
                    No appointments found in this category
                  </Typography>
                </Card>
              ) : (
                <Grid container spacing={3}>
                  {filteredAppointments().map((appt) => (
                    <Grid item xs={12} md={6} lg={4} key={appt.id}>
                      <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.3 }}
                        whileHover={{ y: -10 }}
                      >
                        <Card 
                          elevation={6} 
                          className="h-full"
                          sx={{ 
                            borderRadius: 3, 
                            overflow: 'hidden',
                            transition: 'transform 0.3s, box-shadow 0.3s',
                            '&:hover': {
                              transform: 'translateY(-5px)',
                              boxShadow: '0 10px 20px rgba(0,0,0,0.1)'
                            }
                          }}
                        >
                          <CardHeader
                            title={
                              <Typography variant="h6" className="font-bold" style={{ color: '#1a365d' }}>
                                {appt.purpose || "General Consultation"}
                              </Typography>
                            }
                            subheader={
                              <Box display="flex" alignItems="center" mt={1}>
                                <Chip 
                                  label={appt.status} 
                                  color={getStatusColor(appt.status)}
                                  size="small"
                                  sx={{ fontWeight: 'bold' }}
                                />
                              </Box>
                            }
                            action={
                              <Box display="flex">
                                <Tooltip title="Details">
                                  <IconButton onClick={() => openDetailDialog(appt)}>
                                    <Schedule />
                                  </IconButton>
                                </Tooltip>
                              </Box>
                            }
                          />
                          <Divider />
                          <CardContent>
                            <Box display="flex" alignItems="center" mb={2}>
                              <CalendarToday className="mr-2" style={{ color: '#1a365d' }} />
                              <Typography variant="body2">
                                {moment(appt.appointmentDateTime).format('YYYY-MM-DD HH:mm')}
                              </Typography>
                            </Box>
                            <Box display="flex" alignItems="center" mb={2}>
                              <Person className="mr-2" style={{ color: '#1a365d' }} />
                              <Typography variant="body2">
                                {appt.doctorName || "Dr. " + appt.doctorId || "N/A"}
                              </Typography>
                            </Box>
                            {appt.location && (
                              <Box display="flex" alignItems="center" mb={2}>
                                <LocalHospital className="mr-2" style={{ color: '#1a365d' }} />
                                <Typography variant="body2">
                                  {appt.location}
                                </Typography>
                              </Box>
                            )}
                          </CardContent>
                          <CardActions sx={{ p: 2, pt: 0 }}>
                            <Box display="flex" justifyContent="space-between">
                              {(appt.status === "PENDING" || (appt.status === "CONFIRMED" && moment(appt.appointmentDateTime).isAfter(moment()))) && (
                                <Tooltip title="Reschedule">
                                  <IconButton 
                                    onClick={() => openReschedule(appt)}
                                    className="text-blue-600 hover:text-blue-800"
                                  >
                                    <Replay />
                                  </IconButton>
                                </Tooltip>
                              )}
                              {(appt.status === "PENDING" || appt.status === "CONFIRMED") && (
                                <Tooltip title="Cancel">
                                  <IconButton 
                                    onClick={() => cancelAppointment(appt.id)}
                                    className="text-red-600 hover:text-red-800"
                                  >
                                    <Cancel />
                                  </IconButton>
                                </Tooltip>
                              )}
                              {appt.status === "COMPLETED" && (
                                <Chip 
                                  icon={<CheckCircle />} 
                                  label="Visited" 
                                  size="small" 
                                  color="success" 
                                />
                              )}
                            </Box>
                          </CardActions>
                        </Card>
                      </motion.div>
                    </Grid>
                  ))}
                </Grid>
              )}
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
            <ArrowUpward />
          </Fab>
        </ScrollTop>
        
        {/* Details Dialog */}
        <Dialog 
          open={detailDialogOpen} 
          onClose={closeDetailDialog} 
          maxWidth="md" 
          fullWidth
          PaperProps={{ sx: { borderRadius: 3 } }}
        >
          {selectedAppointment && (
            <>
              <DialogTitle className="bg-blue-600 text-white">
                Appointment Details
              </DialogTitle>
              <DialogContent dividers>
                <Grid container spacing={2}>
                  <Grid item xs={12} sm={6}>
                    <Box display="flex" alignItems="center" mb={2}>
                      <CalendarToday className="mr-2" style={{ color: '#1a365d' }} />
                      <Typography variant="body1" fontWeight="bold">
                        Date & Time
                      </Typography>
                    </Box>
                    <Typography variant="body2" className="ml-6">
                      {moment(selectedAppointment.appointmentDateTime).format('YYYY-MM-DD HH:mm')}
                    </Typography>
                  </Grid>
                  <Grid item xs={12} sm={6}>
                    <Box display="flex" alignItems="center" mb={2}>
                      <Person className="mr-2" style={{ color: '#1a365d' }} />
                      <Typography variant="body1" fontWeight="bold">
                        Doctor
                      </Typography>
                    </Box>
                    <Typography variant="body2" className="ml-6">
                      {selectedAppointment.doctorName || "Dr. " + selectedAppointment.doctorId || "N/A"}
                    </Typography>
                  </Grid>
                  <Grid item xs={12}>
                    <Box display="flex" alignItems="center" mb={2}>
                      <LocalHospital className="mr-2" style={{ color: '#1a365d' }} />
                      <Typography variant="body1" fontWeight="bold">
                        Location
                      </Typography>
                    </Box>
                    <Typography variant="body2" className="ml-6">
                      {selectedAppointment.location || "N/A"}
                    </Typography>
                  </Grid>
                  <Grid item xs={12}>
                    <Box display="flex" alignItems="center" mb={2}>
                      <Schedule className="mr-2" style={{ color: '#1a365d' }} />
                      <Typography variant="body1" fontWeight="bold">
                        Purpose
                      </Typography>
                    </Box>
                    <Typography variant="body2" className="ml-6">
                      {selectedAppointment.purpose || "General Consultation"}
                    </Typography>
                  </Grid>
                  {selectedAppointment.notes && (
                    <Grid item xs={12}>
                      <Box display="flex" alignItems="center" mb={2}>
                        <Schedule className="mr-2" style={{ color: '#1a365d' }} />
                        <Typography variant="body1" fontWeight="bold">
                          Notes
                        </Typography>
                      </Box>
                      <Typography variant="body2" className="ml-6">
                        {selectedAppointment.notes}
                      </Typography>
                    </Grid>
                  )}
                </Grid>
              </DialogContent>
              <DialogActions>
                <Button onClick={closeDetailDialog} startIcon={<Close />}>
                  Close
                </Button>
              </DialogActions>
            </>
          )}
        </Dialog>
        
        {/* Reschedule Dialog */}
        <Dialog 
          open={rescheduleDialogOpen} 
          onClose={closeReschedule} 
          maxWidth="sm" 
          fullWidth
          PaperProps={{ sx: { borderRadius: 3 } }}
        >
          <DialogTitle>Reschedule Appointment</DialogTitle>
          <DialogContent dividers>
            <TextField
              fullWidth
              label="New Date & Time"
              type="datetime-local"
              InputLabelProps={{ shrink: true }}
              value={newDateTime}
              onChange={(e) => setNewDateTime(e.target.value)}
              sx={{ mb: 1 }}
            />
            <Typography variant="caption" sx={{ color: "#757575" }}>
              Choose a future date/time
            </Typography>
          </DialogContent>
          <DialogActions>
            <Button onClick={closeReschedule}>Cancel</Button>
            <Button
              variant="contained"
              sx={{ 
                bgcolor: "#1a365d", 
                '&:hover': { bgcolor: "#2a4365" },
                borderRadius: 50,
                fontWeight: 'bold'
              }}
              onClick={() => {
                if (!newDateTime) return;
                const iso = moment(newDateTime).toISOString();
                rescheduleAppointment(selectedAppointment.id, iso).then(closeReschedule);
              }}
            >
              Confirm
            </Button>
          </DialogActions>
        </Dialog>
        
        {/* Backdrop */}
        <Backdrop open={loading}>
          <CircularProgress color="inherit" />
        </Backdrop>
      </div>
    </div>
  );
};

export default PatientAppointments;