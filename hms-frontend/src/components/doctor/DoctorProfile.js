import React, { useState, useEffect, useRef } from 'react';
import {
  Grid,
  TextField,
  Button,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Drawer,
  Paper,
  Typography,
  Box,
  Avatar,
  IconButton,
  Tooltip,
  Divider,
  Card,
  CardContent,
  CardHeader,
  AppBar,
  Toolbar,
  Container,
  Fab,
  Zoom,
  useScrollTrigger,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  InputAdornment
} from '@mui/material';
import { 
  Edit, 
  Save, 
  Cancel, 
  Person, 
  Email, 
  Phone, 
  MedicalServices, 
  Schedule, 
  Menu as MenuIcon,
  ArrowUpward,
  Work,
  CalendarToday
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

const DoctorProfile = () => {
  const { user } = useAuth();
  const [profile, setProfile] = useState({});
  const [tempProfile, setTempProfile] = useState({});
  const [isEditing, setIsEditing] = useState(false);
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [editModalOpen, setEditModalOpen] = useState(false);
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
      setProfile(response.data);
      setTempProfile(response.data);
    } catch (error) {
      toast.error('Failed to fetch profile.');
    } finally {
      setLoading(false);
    }
  };

  const handleUpdateProfile = async () => {
    setSaving(true);
    try {
      await API.put('/doctor/profile', tempProfile);
      setProfile(tempProfile);
      toast.success('Profile updated successfully!');
      setIsEditing(false);
      setEditModalOpen(false);
    } catch (error) {
      toast.error('Failed to update profile.');
    } finally {
      setSaving(false);
    }
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setTempProfile({ ...tempProfile, [name]: value });
  };

  const handleCancel = () => {
    setTempProfile(profile);
    setIsEditing(false);
    setEditModalOpen(false);
  };

  const toggleSidebar = () => {
    setSidebarOpen(!sidebarOpen);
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
              <Avatar sx={{ bgcolor: 'rgba(255, 255, 255, 0.2)', mr: 2 }}>
                {doctorName.charAt(0).toUpperCase()}
              </Avatar>
            </Box>
          </Toolbar>
        </AppBar>
        
        {/* Profile Content */}
        <Box id="back-to-top-anchor" className="py-8 px-4">
          <Container maxWidth="lg">
            <motion.div 
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5 }}
            >
              <Grid container spacing={3}>
                {/* Profile Card */}
                <Grid item xs={12} md={4}>
                  <Card elevation={6} sx={{ 
                    borderRadius: 3, 
                    height: 500, // Fixed height
                    width: '100%', // Fixed width
                    display: 'flex',
                    flexDirection: 'column'
                  }}>
                    <CardContent sx={{ textAlign: 'center', p: 4, flexGrow: 1, display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
                      <Box>
                        <Avatar sx={{ width: 120, height: 120, mx: 'auto', mb: 3, bgcolor: '#1a365d', fontSize: '48px' }}>
                          {profile.name?.charAt(0).toUpperCase() || 'D'}
                        </Avatar>
                        <Typography variant="h5" sx={{ fontWeight: 'bold', mb: 1 }}>
                          Dr. {profile.name || 'Doctor'}
                        </Typography>
                        <Typography variant="body1" color="text.secondary" sx={{ mb: 2 }}>
                          {profile.specialization || 'Specialist'}
                        </Typography>
                        
                        <Divider sx={{ my: 3 }} />
                        
                        <Box sx={{ textAlign: 'left' }}>
                          <Box display="flex" alignItems="center" mb={2}>
                            <Email fontSize="small" sx={{ mr: 2, color: '#1a365d' }} />
                            <Typography variant="body2">
                              {profile.email || 'Not provided'}
                            </Typography>
                          </Box>
                          <Box display="flex" alignItems="center" mb={2}>
                            <Phone fontSize="small" sx={{ mr: 2, color: '#1a365d' }} />
                            <Typography variant="body2">
                              {profile.contact || 'Not provided'}
                            </Typography>
                          </Box>
                          <Box display="flex" alignItems="center" mb={2}>
                            <MedicalServices fontSize="small" sx={{ mr: 2, color: '#1a365d' }} />
                            <Typography variant="body2">
                              {profile.specialization || 'Not specified'}
                            </Typography>
                          </Box>
                          <Box display="flex" alignItems="center">
                            <Work fontSize="small" sx={{ mr: 2, color: '#1a365d' }} />
                            <Typography variant="body2">
                              {profile.experience ? `${profile.experience} years` : 'Experience not specified'}
                            </Typography>
                          </Box>
                        </Box>
                      </Box>
                    </CardContent>
                  </Card>
                </Grid>
                
                {/* Personal Information Card */}
                <Grid item xs={12} md={8}>
                  <Card elevation={6} sx={{ 
                    borderRadius: 3, 
                    height: 500, // Match height with profile card
                    width: '100%', // Full width
                    display: 'flex',
                    flexDirection: 'column'
                  }}>
                    <CardHeader 
                      title="Personal Information" 
                      titleTypographyProps={{ variant: 'h6', fontWeight: 'bold', color: '#1a365d' }}
                      action={
                        <Button 
                          startIcon={<Edit />} 
                          onClick={() => setEditModalOpen(true)}
                          variant="contained" 
                          sx={{ 
                            bgcolor: '#1a365d', 
                            '&:hover': { bgcolor: '#2a4365' },
                            borderRadius: 2
                          }}
                        >
                          Edit Profile
                        </Button>
                      }
                    />
                    <Divider />
                    <CardContent sx={{ p: 4, flexGrow: 1, display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
                      <Box>
                        <Box display="flex" alignItems="center" mb={3}>
                          <Person fontSize="small" sx={{ mr: 2, color: '#1a365d' }} />
                          <Typography variant="subtitle1" fontWeight="bold" color="#1a365d" sx={{ width: 180 }}>
                            Full Name:
                          </Typography>
                          <Typography variant="body1">
                            {profile.name || "Not provided"}
                          </Typography>
                        </Box>
                        
                        <Box display="flex" alignItems="center" mb={3}>
                          <Email fontSize="small" sx={{ mr: 2, color: '#1a365d' }} />
                          <Typography variant="subtitle1" fontWeight="bold" color="#1a365d" sx={{ width: 180 }}>
                            Email Address:
                          </Typography>
                          <Typography variant="body1">
                            {profile.email || "Not provided"}
                          </Typography>
                        </Box>
                        
                        <Box display="flex" alignItems="center" mb={3}>
                          <Phone fontSize="small" sx={{ mr: 2, color: '#1a365d' }} />
                          <Typography variant="subtitle1" fontWeight="bold" color="#1a365d" sx={{ width: 180 }}>
                            Contact Number:
                          </Typography>
                          <Typography variant="body1">
                            {profile.contact || "Not provided"}
                          </Typography>
                        </Box>
                        
                        <Box display="flex" alignItems="center" mb={3}>
                          <MedicalServices fontSize="small" sx={{ mr: 2, color: '#1a365d' }} />
                          <Typography variant="subtitle1" fontWeight="bold" color="#1a365d" sx={{ width: 180 }}>
                            Specialization:
                          </Typography>
                          <Typography variant="body1">
                            {profile.specialization || "Not specified"}
                          </Typography>
                        </Box>
                        
                        <Box display="flex" alignItems="center" mb={3}>
                          <Work fontSize="small" sx={{ mr: 2, color: '#1a365d' }} />
                          <Typography variant="subtitle1" fontWeight="bold" color="#1a365d" sx={{ width: 180 }}>
                            Experience:
                          </Typography>
                          <Typography variant="body1">
                            {profile.experience ? `${profile.experience} years` : "Not specified"}
                          </Typography>
                        </Box>
                        
                        <Box display="flex" alignItems="center">
                          <Person fontSize="small" sx={{ mr: 2, color: '#1a365d' }} />
                          <Typography variant="subtitle1" fontWeight="bold" color="#1a365d" sx={{ width: 180 }}>
                            Gender:
                          </Typography>
                          <Typography variant="body1">
                            {profile.gender || "Not specified"}
                          </Typography>
                        </Box>
                      </Box>
                    </CardContent>
                  </Card>
                </Grid>
              </Grid>
            </motion.div>
          </Container>
        </Box>
        
        {/* Edit Profile Modal */}
        <Dialog
          open={editModalOpen}
          onClose={handleCancel}
          fullWidth
          maxWidth="md"
        >
          <DialogTitle>Edit Profile</DialogTitle>
          <DialogContent>
            <Grid container spacing={3} sx={{ mt: 1 }}>
              <Grid item xs={12} md={6}>
                <Box display="flex" alignItems="center" mb={2}>
                  <Person fontSize="small" sx={{ mr: 2, color: '#1a365d' }} />
                  <Typography variant="subtitle1" fontWeight="bold" color="#1a365d">
                    Full Name
                  </Typography>
                </Box>
                <TextField 
                  fullWidth 
                  name="name" 
                  value={tempProfile.name || ""} 
                  onChange={handleChange} 
                  variant="outlined"
                  size="small"
                  sx={{ 
                    '& .MuiOutlinedInput-root': { 
                      borderRadius: 2,
                      '& fieldset': { borderColor: '#e2e8f0' }
                    }
                  }}
                />
              </Grid>
              
              <Grid item xs={12} md={6}>
                <Box display="flex" alignItems="center" mb={2}>
                  <Email fontSize="small" sx={{ mr: 2, color: '#1a365d' }} />
                  <Typography variant="subtitle1" fontWeight="bold" color="#1a365d">
                    Email Address
                  </Typography>
                </Box>
                <TextField 
                  fullWidth 
                  name="email" 
                  value={tempProfile.email || ""} 
                  disabled
                  variant="outlined"
                  size="small"
                  sx={{ 
                    '& .MuiOutlinedInput-root': { 
                      borderRadius: 2,
                      '& fieldset': { borderColor: '#e2e8f0' }
                    }
                  }}
                />
              </Grid>
              
              <Grid item xs={12} md={6}>
                <Box display="flex" alignItems="center" mb={2}>
                  <Phone fontSize="small" sx={{ mr: 2, color: '#1a365d' }} />
                  <Typography variant="subtitle1" fontWeight="bold" color="#1a365d">
                    Contact Number
                  </Typography>
                </Box>
                <TextField 
                  fullWidth 
                  name="contact" 
                  value={tempProfile.contact || ""} 
                  onChange={handleChange} 
                  variant="outlined"
                  size="small"
                  sx={{ 
                    '& .MuiOutlinedInput-root': { 
                      borderRadius: 2,
                      '& fieldset': { borderColor: '#e2e8f0' }
                    }
                  }}
                />
              </Grid>
              
              <Grid item xs={12} md={6}>
                <Box display="flex" alignItems="center" mb={2}>
                  <MedicalServices fontSize="small" sx={{ mr: 2, color: '#1a365d' }} />
                  <Typography variant="subtitle1" fontWeight="bold" color="#1a365d">
                    Specialization
                  </Typography>
                </Box>
                <TextField 
                  fullWidth 
                  name="specialization" 
                  value={tempProfile.specialization || ""} 
                  onChange={handleChange} 
                  variant="outlined"
                  size="small"
                  sx={{ 
                    '& .MuiOutlinedInput-root': { 
                      borderRadius: 2,
                      '& fieldset': { borderColor: '#e2e8f0' }
                    }
                  }}
                />
              </Grid>
              
              <Grid item xs={12} md={6}>
                <Box display="flex" alignItems="center" mb={2}>
                  <Work fontSize="small" sx={{ mr: 2, color: '#1a365d' }} />
                  <Typography variant="subtitle1" fontWeight="bold" color="#1a365d">
                    Experience (years)
                  </Typography>
                </Box>
                <TextField 
                  fullWidth 
                  name="experience" 
                  value={tempProfile.experience || ""} 
                  onChange={handleChange} 
                  variant="outlined"
                  size="small"
                  type="number"
                  sx={{ 
                    '& .MuiOutlinedInput-root': { 
                      borderRadius: 2,
                      '& fieldset': { borderColor: '#e2e8f0' }
                    }
                  }}
                />
              </Grid>
              
              <Grid item xs={12} md={6}>
                <Box display="flex" alignItems="center" mb={2}>
                  <Person fontSize="small" sx={{ mr: 2, color: '#1a365d' }} />
                  <Typography variant="subtitle1" fontWeight="bold" color="#1a365d">
                    Gender
                  </Typography>
                </Box>
                <FormControl fullWidth size="small">
                  <InputLabel>Gender</InputLabel>
                  <Select
                    name="gender"
                    value={tempProfile.gender || ""}
                    onChange={handleChange}
                    label="Gender"
                    sx={{ borderRadius: 2 }}
                  >
                    <MenuItem value="MALE">Male</MenuItem>
                    <MenuItem value="FEMALE">Female</MenuItem>
                    <MenuItem value="OTHER">Other</MenuItem>
                  </Select>
                </FormControl>
              </Grid>
            </Grid>
          </DialogContent>
          <DialogActions>
            <Button onClick={handleCancel} color="inherit">Cancel</Button>
            <Button 
              onClick={handleUpdateProfile}
              variant="contained" 
              sx={{ 
                bgcolor: '#1a365d', 
                '&:hover': { bgcolor: '#2a4365' },
                borderRadius: 2
              }}
            >
              Save Changes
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

export default DoctorProfile;