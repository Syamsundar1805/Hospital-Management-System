import React, { useState, useEffect, useRef } from 'react';
import { 
  Card, CardContent, Avatar, Grid, Box, Typography, Container, Paper, 
  Divider, IconButton, Tooltip, CircularProgress, Backdrop, Drawer, 
  AppBar, Toolbar, useScrollTrigger, Zoom, Fab, BottomNavigation, BottomNavigationAction
} from '@mui/material';
import CalendarToday from '@mui/icons-material/CalendarToday';
import Medication from '@mui/icons-material/Medication';
import People from '@mui/icons-material/People';
import Assignment from '@mui/icons-material/Assignment';
import Person from '@mui/icons-material/Person';
import Schedule from '@mui/icons-material/Schedule';
import MenuIcon from '@mui/icons-material/Menu';
import Logout from '@mui/icons-material/Logout';
import ArrowUpward from '@mui/icons-material/ArrowUpward';
import Sidebar from '../../components/common/Sidebar';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import API from '../../api';
import moment from 'moment';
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

const DoctorDashboard = () => {
  const [loading, setLoading] = useState(true);
  const [doctorStats, setDoctorStats] = useState({
    todayAppointments: 0,
    pendingAppointments: 0,
    confirmedAppointments: 0,
    completedAppointments: 0,
    totalPatients: 0,
  });
  const { user, logout } = useAuth();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const sidebarRef = useRef(null);
  const navigate = useNavigate();

  useEffect(() => {
    fetchDashboardStats();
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

  const fetchDashboardStats = async () => {
    try {
      setLoading(true);
      
      // Fetch today's appointments
      const today = moment().format('YYYY-MM-DD');
      const appointmentsRes = await API.get('/doctor/appointments', {
        params: {
          page: 0,
          size: 100,
          sortBy: 'appointmentDateTime',
          status: ''
        }
      });
      
      const appointments = appointmentsRes.data.content || [];
      const todayAppointments = appointments.filter(appt => 
        moment(appt.appointmentDateTime).format('YYYY-MM-DD') === today
      ).length;
      
      const pendingAppointments = appointments.filter(appt => appt.status === 'PENDING').length;
      const confirmedAppointments = appointments.filter(appt => appt.status === 'CONFIRMED').length;
      const completedAppointments = appointments.filter(appt => appt.status === 'COMPLETED').length;
      
      // Fetch total patients
      const patientsRes = await API.get('/doctor/patients');
      const totalPatients = patientsRes.data.totalElements || 0;
      
      setDoctorStats({
        todayAppointments,
        pendingAppointments,
        confirmedAppointments,
        completedAppointments,
        totalPatients,
      });
    } catch (error) {
      console.error('Error fetching dashboard stats:', error);
    } finally {
      setLoading(false);
    }
  };

  const toggleSidebar = () => {
    setSidebarOpen(!sidebarOpen);
  };

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const StatCard = ({ title, value, icon }) => (
    <Card sx={{ 
      height: '150px', 
      width: '250px',
      borderRadius: 2, 
      boxShadow: '0 4px 12px rgba(0,0,0,0.1)',
      transition: 'transform 0.3s, box-shadow 0.3s',
      '&:hover': {
        transform: 'translateY(-5px)',
        boxShadow: '0 8px 16px rgba(0,0,0,0.15)'
      }
    }}>
      <CardContent>
        <Box display="flex" justifyContent="space-between" alignItems="center">
          <Box>
            <Typography variant="body2" color="textSecondary">{title}</Typography>
            <Typography variant="h5" sx={{ fontWeight: 'bold' }}>{value}</Typography>
          </Box>
          <Avatar sx={{ bgcolor: '#1a365d' }}>
            {icon}
          </Avatar>
        </Box>
      </CardContent>
    </Card>
  );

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
            <Tooltip title="Logout">
              <IconButton onClick={handleLogout} sx={{ color: 'rgba(255, 255, 255, 0.8)' }}>
                <Logout />
              </IconButton>
            </Tooltip>
          </Toolbar>
        </AppBar>
        
        {/* Motivational Section */}
        <Box sx={{ 
          background: 'linear-gradient(90deg, #1a365d 0%, #2a4365 100%)',
          py: 6,
          px: 4,
          color: 'white',
          textAlign: 'center'
        }}>
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7 }}
          >
            <Typography variant="h4" sx={{ fontWeight: 'bold', mb: 2 }}>
              Welcome to Apollo Hospital
            </Typography>
            <Typography variant="h6" sx={{ maxWidth: '800px', mx: 'auto', lineHeight: 1.6 }}>
              Thank you for your dedication to patient care. Your expertise and compassion make a difference every day. 
              Together, we're building a healthier community.
            </Typography>
          </motion.div>
        </Box>
        
        {/* Main Content */}
        <Box id="back-to-top-anchor" className="py-8 px-4">
          <Container maxWidth="xl">
            <Backdrop sx={{ color: '#fff', zIndex: (theme) => theme.zIndex.drawer + 1 }} open={loading}>
              <CircularProgress color="inherit" />
            </Backdrop>
            
            <motion.div 
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5 }}
            >
              <Grid container spacing={3} sx={{ mb: 6 }}>
                <Grid item xs={12} sm={6} md={3}>
                  <StatCard title="Today's Appointments" value={doctorStats.todayAppointments} icon={<CalendarToday />} />
                </Grid>
                <Grid item xs={12} sm={6} md={3}>
                  <StatCard title="Pending Appointments" value={doctorStats.pendingAppointments} icon={<Schedule />} />
                </Grid>
                <Grid item xs={12} sm={6} md={3}>
                  <StatCard title="Confirmed Appointments" value={doctorStats.confirmedAppointments} icon={<Assignment />} />
                </Grid>
            
              </Grid>          
             
              
            </motion.div>
          </Container>
        </Box>
        
        {/* Footer with Quick Actions */}
        <Paper sx={{ position: 'fixed', bottom: 0, left: 0, right: 0 }} elevation={3}>
          <BottomNavigation
            sx={{ 
              background: 'linear-gradient(90deg, #1a365d 0%, #2a4365 100%)',
              display: 'flex',
              justifyContent: 'space-between',
              px: 2
            }}
          >
            <Box sx={{ display: 'flex', alignItems: 'center' }}>
              <Typography variant="h6" sx={{ color: 'white', fontWeight: 'bold' }}>
                Quick Actions
              </Typography>
            </Box>
            <Box sx={{ display: 'flex' }}>
              <Tooltip title="View Appointments">
                <BottomNavigationAction 
                  icon={<CalendarToday sx={{ color: 'white' }} />} 
                  onClick={() => navigate('/doctor-dashboard/appointments')}
                />
              </Tooltip>
              <Tooltip title="Prescribe Medication">
                <BottomNavigationAction 
                  icon={<Medication sx={{ color: 'white' }} />} 
                  onClick={() => navigate('/doctor-dashboard/prescribe')}
                />
              </Tooltip>
              <Tooltip title="My Profile">
                <BottomNavigationAction 
                  icon={<Person sx={{ color: 'white' }} />} 
                  onClick={() => navigate('/doctor-dashboard/profile')}
                />
              </Tooltip>
              <Tooltip title="Set Availability">
                <BottomNavigationAction 
                  icon={<Schedule sx={{ color: 'white' }} />} 
                  onClick={() => navigate('/doctor-dashboard/availability')}
                />
              </Tooltip>
            </Box>
          </BottomNavigation>
        </Paper>
        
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

export default DoctorDashboard;