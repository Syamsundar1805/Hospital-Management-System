import React, { useState, useEffect, useCallback, useRef } from 'react';
import moment from 'moment-timezone';
import { 
  Typography, 
  Table, 
  TableBody, 
  TableCell, 
  TableContainer, 
  TableHead, 
  TableRow, 
  Paper, 
  Button, 
  Box, 
  Chip, 
  Tabs, 
  Tab, 
  Avatar, 
  Dialog, 
  DialogTitle, 
  DialogContent, 
  DialogActions, 
  Grid, 
  IconButton,
  Drawer,
  Card,
  CardContent,
  InputAdornment,
  TextField,
  CircularProgress,
  Tooltip,
  AppBar,
  Toolbar,
  Container,
  Fab,
  Zoom,
  useScrollTrigger
} from '@mui/material';
import { 
  Event, 
  CheckCircle, 
  Cancel, 
  Schedule, 
  Info, 
  CalendarToday, 
  Phone, 
  Email, 
  Menu as MenuIcon,
  Search,
  ArrowUpward,
  Done,
  Close as CloseIcon
} from '@mui/icons-material';
import API from '../../api';
import toast from 'react-hot-toast';
import Sidebar from '../../components/common/Sidebar';
import { useAuth } from '../../context/AuthContext';
import { motion } from 'framer-motion';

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

const currentDateTime = moment.tz('2025-09-05 17:14:00', 'Asia/Kolkata');

const DoctorAppointments = () => {
  const { user } = useAuth();
  const [appointments, setAppointments] = useState([]);
  const [tabValue, setTabValue] = useState(0);
  const [filteredAppointments, setFilteredAppointments] = useState([]);
  const [selectedAppointment, setSelectedAppointment] = useState(null);
  const [detailDialogOpen, setDetailDialogOpen] = useState(false);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [loading, setLoading] = useState(true);
  const sidebarRef = useRef(null);

  const fetchAppointments = useCallback(async () => {
    setLoading(true);
    try {
      const params = {
        sortBy: 'appointmentDateTime',
        search: searchTerm,
        status: ''
      };
      
      const response = await API.get('/doctor/appointments', { params });
      let updatedAppointments = response.data.content.map(appt => {
  const apptTime = moment.tz(appt.appointmentDateTime, 'Asia/Kolkata');
  const baseData = {
    ...appt,
    id: appt.id || appt._id || appt.appointmentId, // 👈 Ensure ID is always set
    patientName: appt.patient?.fullName || 'Unknown Patient',
    patientEmail: appt.patient?.email || '',
    patientPhone: appt.patient?.phone || ''
  };

  if (appt.status === 'CONFIRMED' && apptTime.isBefore(currentDateTime)) {
    return { ...baseData, status: 'COMPLETED' };
  }
  return baseData;
});

      
      setAppointments(updatedAppointments);
    } catch (error) {
      toast.error('Failed to fetch appointments.');
    } finally {
      setLoading(false);
    }
  }, [searchTerm]);

  const filterAppointments = useCallback(() => {
    let result = appointments;
    
    // Apply search filter
    if (searchTerm) {
      const searchLower = searchTerm.toLowerCase();
      result = result.filter(appt => 
        (appt.patientName && appt.patientName.toLowerCase().includes(searchLower)) ||
        (appt.purpose && appt.purpose.toLowerCase().includes(searchLower))
      );
    }
    
    // Apply status filter based on tab
    if (tabValue === 0) {
      result = result.filter(appt => appt.status === 'PENDING');
    } else if (tabValue === 1) {
      result = result.filter(appt => appt.status === 'CONFIRMED');
    } else if (tabValue === 2) {
      result = result.filter(appt => appt.status === 'COMPLETED');
    } else if (tabValue === 3) {
      result = result.filter(appt => appt.status === 'REJECTED');
    }
    
    setFilteredAppointments(result);
  }, [appointments, tabValue, searchTerm]);

  useEffect(() => {
    fetchAppointments();
  }, [fetchAppointments]);

  useEffect(() => {
    filterAppointments();
  }, [filterAppointments]);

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

  const handleUpdateStatus = async (id, status) => {
    try {
      const endpoint = status === 'accept' 
        ? `/doctor/appointment/${id}/accept` 
        : `/doctor/appointment/${id}/reject`;
      await API.put(endpoint);
      toast.success(`Appointment ${status}ed`);
      fetchAppointments();
    } catch (error) {
      toast.error(`Failed to ${status} appointment`);
    }
  };

  const getStatusColor = (status) => {
    return status === 'PENDING' ? 'warning' 
         : status === 'CONFIRMED' ? 'success' 
         : status === 'COMPLETED' ? 'info' 
         : status === 'REJECTED' ? 'error'
         : 'default';
  };

  const getStatusIcon = (status) => {
    return status === 'PENDING' ? <Schedule /> 
         : status === 'CONFIRMED' ? <CheckCircle /> 
         : status === 'COMPLETED' ? <Event /> 
         : status === 'REJECTED' ? <Cancel />
         : <Schedule />;
  };

  const handleOpenDetails = (appointment) => {
    setSelectedAppointment(appointment);
    setDetailDialogOpen(true);
  };

  const handleCloseDetails = () => {
    setDetailDialogOpen(false);
    setSelectedAppointment(null);
  };

  const toggleSidebar = () => setSidebarOpen(!sidebarOpen);
  
  const handleSearchChange = (e) => {
    setSearchTerm(e.target.value);
  };

  const handleTabChange = (event, newValue) => {
    setTabValue(newValue);
  };

  const doctorName = user?.name || 'Doctor';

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
            userRole="DOCTOR"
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
              Dr. {doctorName}
            </Typography>
            <Box display="flex" alignItems="center">
              <TextField
                placeholder="Search appointments..."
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
              <Avatar sx={{ bgcolor: 'rgba(255, 255, 255, 0.2)', mr: 2 }}>
                {doctorName.charAt(0).toUpperCase()}
              </Avatar>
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
              <Card sx={{ mb: 3, borderRadius: 2, boxShadow: '0 4px 12px rgba(0,0,0,0.1)' }}>
                <CardContent>
                  <Tabs 
                    value={tabValue} 
                    onChange={handleTabChange} 
                    variant="fullWidth"
                    sx={{ 
                      '& .MuiTab-root': { 
                        minWidth: 'auto',
                        px: 1,
                        '&.Mui-selected': { color: '#1a365d' }
                      },
                      '& .MuiTabs-indicator': { 
                        backgroundColor: '#1a365d' 
                      }
                    }}
                  >
                    <Tab 
                      label={
                        <Box display="flex" flexDirection="column" alignItems="center">
                          <Schedule />
                          <Typography variant="caption">
                            Pending ({appointments.filter(appt => appt.status === 'PENDING').length})
                          </Typography>
                        </Box>
                      } 
                    />
                    <Tab 
                      label={
                        <Box display="flex" flexDirection="column" alignItems="center">
                          <CheckCircle />
                          <Typography variant="caption">
                            Confirmed ({appointments.filter(appt => appt.status === 'CONFIRMED').length})
                          </Typography>
                        </Box>
                      } 
                    />
                    <Tab 
                      label={
                        <Box display="flex" flexDirection="column" alignItems="center">
                          <Event />
                          <Typography variant="caption">
                            Completed ({appointments.filter(appt => appt.status === 'COMPLETED').length})
                          </Typography>
                        </Box>
                      } 
                    />
                    <Tab 
                      label={
                        <Box display="flex" flexDirection="column" alignItems="center">
                          <Cancel />
                          <Typography variant="caption">
                            Rejected ({appointments.filter(appt => appt.status === 'REJECTED').length})
                          </Typography>
                        </Box>
                      } 
                    />
                  </Tabs>
                </CardContent>
              </Card>
              
              {loading ? (
                <Box sx={{ display: 'flex', justifyContent: 'center', py: 4 }}>
                  <CircularProgress />
                </Box>
              ) : (
                <>
                  {filteredAppointments.length > 0 ? (
                    <TableContainer component={Paper} sx={{ borderRadius: 2, boxShadow: '0 4px 12px rgba(0,0,0,0.1)' }}>
                      <Table>
                        <TableHead sx={{ bgcolor: '#f5f5f5' }}>
                          <TableRow>
                            <TableCell>Patient</TableCell>
                            <TableCell>Purpose</TableCell>
                            <TableCell>Date & Time</TableCell>
                            <TableCell>Status</TableCell>
                            <TableCell>Actions</TableCell>
                          </TableRow>
                        </TableHead>
                        <TableBody>
                          {filteredAppointments.map(appt => (
                            <TableRow key={appt.id} hover>
                              <TableCell>
                                <Box sx={{ display: 'flex', alignItems: 'center' }}>
                                  <Avatar sx={{ mr: 2, bgcolor: '#1a365d' }}>
                                    {appt.patientName?.charAt(0).toUpperCase() || 'P'}
                                  </Avatar>
                                  <div>
                                    <Typography variant="subtitle1" sx={{ fontWeight: 'bold' }}>
                                      {appt.patientName}
                                    </Typography>
                                  </div>
                                </Box>
                              </TableCell>
                              <TableCell>
                                <Typography variant="body1">
                                  {appt.purpose}
                                </Typography>
                                {appt.location && (
                                  <Typography variant="body2" color="text.secondary">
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
                                  icon={getStatusIcon(appt.status)} 
                                  label={appt.status} 
                                  color={getStatusColor(appt.status)} 
                                  size="small"
                                />
                              </TableCell>
                              <TableCell>
                                <Box sx={{ display: 'flex' }}>
                                  <Tooltip title="View Details">
                                    <IconButton onClick={() => handleOpenDetails(appt)} sx={{ color: '#1a365d' }}>
                                      <Info />
                                    </IconButton>
                                  </Tooltip>
                                  
                                  {appt.status === 'PENDING' && (
                                    <>
                                      <Tooltip title="Accept">
                                        <IconButton 
                                          onClick={() => handleUpdateStatus(appt.id, 'accept')} 
                                          color="success"
                                        >
                                          <Done />
                                        </IconButton>
                                      </Tooltip>
                                      <Tooltip title="Reject">
                                        <IconButton 
                                          onClick={() => handleUpdateStatus(appt.id, 'reject')} 
                                          color="error"
                                        >
                                          <CloseIcon />
                                        </IconButton>
                                      </Tooltip>
                                    </>
                                  )}
                                </Box>
                              </TableCell>
                            </TableRow>
                          ))}
                        </TableBody>
                      </Table>
                    </TableContainer>
                  ) : (
                    <Paper sx={{ p: 4, textAlign: 'center', borderRadius: 2 }}>
                      <Typography variant="h6" color="text.secondary">
                        No appointments found
                      </Typography>
                    </Paper>
                  )}
                </>
              )}
            </motion.div>
          </Container>
        </Box>
        
        {/* Appointment Details Dialog */}
        <Dialog open={detailDialogOpen} onClose={handleCloseDetails} maxWidth="md" fullWidth>
          {selectedAppointment && (
            <>
              <DialogTitle sx={{ bgcolor: '#f5f5f5', color: '#424242' }}>
                Appointment Details
              </DialogTitle>
              <DialogContent>
                <Grid container spacing={2} sx={{ mt: 1 }}>
                  <Grid item xs={12} md={6}>
                    <Typography variant="subtitle1" sx={{ fontWeight: 'bold', mb: 1 }}>
                      Patient Information
                    </Typography>
                    <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
                      <Avatar sx={{ mr: 2, bgcolor: '#1a365d' }}>
                        {selectedAppointment.patientName?.charAt(0).toUpperCase() || 'P'}
                      </Avatar>
                      <div>
                        <Typography variant="h6">
                          {selectedAppointment.patientName}
                        </Typography>
                      </div>
                    </Box>
                    <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
                      <Email sx={{ mr: 1, color: '#757575' }} />
                      <Typography>
                        {selectedAppointment.patientEmail || 'No email provided'}
                      </Typography>
                    </Box>
                    <Box sx={{ display: 'flex', alignItems: 'center' }}>
                      <Phone sx={{ mr: 1, color: '#757575' }} />
                      <Typography>
                        {selectedAppointment.patientPhone || 'No phone provided'}
                      </Typography>
                    </Box>
                  </Grid>
                  
                  <Grid item xs={12} md={6}>
                    <Typography variant="subtitle1" sx={{ fontWeight: 'bold', mb: 1 }}>
                      Appointment Information
                    </Typography>
                    <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
                      <CalendarToday sx={{ mr: 1, color: '#757575' }} />
                      <Typography>
                        {moment(selectedAppointment.appointmentDateTime).format('dddd, MMMM DD, YYYY')}
                      </Typography>
                    </Box>
                    <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
                      <Schedule sx={{ mr: 1, color: '#757575' }} />
                      <Typography>
                        {moment(selectedAppointment.appointmentDateTime).format('hh:mm A')}
                      </Typography>
                    </Box>
                    <Box sx={{ display: 'flex', alignItems: 'center' }}>
                      <Event sx={{ mr: 1, color: '#757575' }} />
                      <Chip 
                        icon={getStatusIcon(selectedAppointment.status)} 
                        label={selectedAppointment.status} 
                        color={getStatusColor(selectedAppointment.status)} 
                        size="small"
                      />
                    </Box>
                  </Grid>
                  
                  <Grid item xs={12}>
                    <Typography variant="subtitle1" sx={{ fontWeight: 'bold', mb: 1 }}>
                      Purpose for Visit
                    </Typography>
                    <Paper variant="outlined" sx={{ p: 2, bgcolor: '#fafafa' }}>
                      <Typography>
                        {selectedAppointment.purpose || 'No purpose specified'}
                      </Typography>
                    </Paper>
                  </Grid>
                  
                  {selectedAppointment.notes && (
                    <Grid item xs={12}>
                      <Typography variant="subtitle1" sx={{ fontWeight: 'bold', mb: 1 }}>
                        Additional Notes
                      </Typography>
                      <Paper variant="outlined" sx={{ p: 2, bgcolor: '#fafafa' }}>
                        <Typography>
                          {selectedAppointment.notes}
                        </Typography>
                      </Paper>
                    </Grid>
                  )}
                </Grid>
              </DialogContent>
              <DialogActions sx={{ p: 3 }}>
                {selectedAppointment.status === 'PENDING' && (
                  <>
                    <Tooltip title="Accept">
                      <IconButton 
                        onClick={() => { 
                          handleUpdateStatus(selectedAppointment.id, 'accept'); 
                          handleCloseDetails(); 
                        }} 
                        color="success"
                        size="large"
                        sx={{ 
                          bgcolor: 'rgba(76, 175, 80, 0.1)',
                          '&:hover': { bgcolor: 'rgba(76, 175, 80, 0.2)' }
                        }}
                      >
                        <Done fontSize="large" />
                      </IconButton>
                    </Tooltip>
                    <Tooltip title="Reject">
                      <IconButton 
                        onClick={() => { 
                          handleUpdateStatus(selectedAppointment.id, 'reject'); 
                          handleCloseDetails(); 
                        }} 
                        color="error"
                        size="large"
                        sx={{ 
                          bgcolor: 'rgba(244, 67, 54, 0.1)',
                          '&:hover': { bgcolor: 'rgba(244, 67, 54, 0.2)' }
                        }}
                      >
                        <CloseIcon fontSize="large" />
                      </IconButton>
                    </Tooltip>
                  </>
                )}
                <Button onClick={handleCloseDetails} variant="outlined" sx={{ borderRadius: 2 }}>
                  Close
                </Button>
              </DialogActions>
            </>
          )}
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

export default DoctorAppointments;