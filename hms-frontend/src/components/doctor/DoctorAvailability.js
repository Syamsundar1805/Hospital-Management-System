import React, { useState, useEffect, useRef } from 'react';
import {
  Typography,
  TextField,
  Button,
  Paper,
  Grid,
  Card,
  CardContent,
  Drawer,
  Box,
  IconButton,
  CircularProgress,
  Chip,
  AppBar,
  Toolbar,
  Container,
  Fab,
  Zoom,
  useScrollTrigger,
  Avatar,
  Divider
} from '@mui/material';
import { 
  Save, Menu as MenuIcon, ArrowUpward, Schedule, TipsAndUpdates,
  CheckCircle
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

const DoctorAvailability = () => {
  const { user } = useAuth();
  const [availability, setAvailability] = useState('');
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const sidebarRef = useRef(null);

  useEffect(() => {
    fetchProfile();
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

  const fetchProfile = async () => {
    setLoading(true);
    try {
      const response = await API.get('/doctor/profile');
      setAvailability(response.data.schedule || '');
    } catch (error) {
      toast.error('Failed to fetch profile.');
    } finally {
      setLoading(false);
    }
  };

  const handleSetAvailability = async () => {
    if (!availability.trim()) {
      toast.error('Please enter availability schedule');
      return;
    }
    
    setSaving(true);
    try {
      await API.put('/doctor/availability', availability);
      toast.success('Availability updated successfully!');
    } catch (error) {
      toast.error('Failed to update availability.');
    } finally {
      setSaving(false);
    }
  };

  const toggleSidebar = () => setSidebarOpen(!sidebarOpen);
  
  const doctorName = user?.name || 'Doctor';

  const presetSchedules = [
    "Monday-Friday: 9AM-5PM",
    "Monday-Friday: 9AM-5PM, Saturday: 10AM-2PM",
    "Monday-Saturday: 9AM-6PM",
    "Monday-Friday: 8AM-4PM, Saturday-Sunday: 10AM-1PM"
  ];

  const applyPreset = (schedule) => {
    setAvailability(schedule);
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
              <Avatar sx={{ bgcolor: 'rgba(255, 255, 255, 0.2)', mr: 2 }}>
                {doctorName.charAt(0).toUpperCase()}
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
              <Typography variant="h4" sx={{ fontWeight: 'bold', color: '#424242', mb: 4, textAlign: 'center' }}>
                Set Your Availability
              </Typography>
              
              {loading ? (
                <Box sx={{ display: 'flex', justifyContent: 'center', py: 8 }}>
                  <CircularProgress />
                </Box>
              ) : (
                <Grid container spacing={3}>
                  {/* Main Availability Form */}
                  <Grid item xs={12} lg={8}>
                    <Card sx={{ borderRadius: 2, boxShadow: '0 4px 12px rgba(0,0,0,0.1)', p: 3 }}>
                      <CardContent sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
                        <Box display="flex" alignItems="center">
                          <Avatar sx={{ bgcolor: '#1a365d', mr: 2 }}>
                            <Schedule />
                          </Avatar>
                          <Typography variant="h5" sx={{ fontWeight: 'bold' }}>
                            Your Availability Schedule
                          </Typography>
                        </Box>
                        <Divider sx={{ my: 2 }} />
                        <TextField
                          label="Schedule / Availability"
                          value={availability}
                          onChange={(e) => setAvailability(e.target.value)}
                          fullWidth
                          variant="outlined"
                          multiline
                          rows={8}
                          placeholder="e.g., Monday-Friday: 9AM-5PM, Saturday: 10AM-2PM"
                        />
                        <Button 
                          onClick={handleSetAvailability}
                          variant="contained"
                          disabled={saving}
                          sx={{ 
                            borderRadius: 2,
                            bgcolor: '#1a365d', 
                            '&:hover': { bgcolor: '#2a4365' },
                            py: 1.5
                          }}
                          startIcon={saving ? <CircularProgress size={20} /> : <Save />}
                        >
                          {saving ? 'Saving...' : 'Update Availability'}
                        </Button>
                      </CardContent>
                    </Card>
                  </Grid>
                  
                  {/* Sidebar with Presets and Tips */}
                  <Grid item xs={12} lg={4}>
                    {/* Quick Presets */}
                    <Card sx={{ borderRadius: 2, boxShadow: '0 4px 12px rgba(0,0,0,0.1)', p: 3, mb: 3 }}>
                      <CardContent sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
                        <Box display="flex" alignItems="center">
                          <Avatar sx={{ bgcolor: '#1a365d', mr: 2 }}>
                            <CheckCircle />
                          </Avatar>
                          <Typography variant="h6" sx={{ fontWeight: 'bold' }}>
                            Quick Presets
                          </Typography>
                        </Box>
                        <Divider sx={{ my: 2 }} />
                        {presetSchedules.map((schedule, index) => (
                          <Chip
                            key={index}
                            label={schedule}
                            onClick={() => applyPreset(schedule)}
                            sx={{ 
                              justifyContent: 'flex-start', 
                              p: 2,
                              height: 'auto',
                              '& .MuiChip-label': {
                                display: 'block',
                                whiteSpace: 'normal'
                              }
                            }}
                            clickable
                            color="primary"
                            variant="outlined"
                          />
                        ))}
                      </CardContent>
                    </Card>
                    
                    {/* Tips */}
                    <Card sx={{ borderRadius: 2, boxShadow: '0 4px 12px rgba(0,0,0,0.1)', p: 3 }}>
                      <CardContent sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
                        <Box display="flex" alignItems="center">
                          <Avatar sx={{ bgcolor: '#1a365d', mr: 2 }}>
                            <TipsAndUpdates />
                          </Avatar>
                          <Typography variant="h6" sx={{ fontWeight: 'bold' }}>
                            Tips for Setting Availability
                          </Typography>
                        </Box>
                        <Divider sx={{ my: 2 }} />
                        <Typography variant="body2" color="text.secondary">
                          Be specific about days and times (e.g., "Monday: 9AM-1PM, 2PM-5PM")
                        </Typography>
                        <Typography variant="body2" color="text.secondary">
                          Include break times if applicable
                        </Typography>
                        <Typography variant="body2" color="text.secondary">
                          Specify different schedules for different days if needed
                        </Typography>
                        <Typography variant="body2" color="text.secondary">
                          Update your availability regularly to reflect any changes
                        </Typography>
                      </CardContent>
                    </Card>
                  </Grid>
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
      </div>
    </div>
  );
};

export default DoctorAvailability;