// src/components/patient/PatientProfile.js
import React, { useState, useEffect, useRef } from "react";
import { 
  TextField, 
  Button, 
  Grid, 
  Paper, 
  Stack, 
  Avatar, 
  Typography,
  Box,
  Divider,
  IconButton,
  Drawer,
  AppBar,
  Toolbar,
  Card,
  CardContent,
  CardHeader,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  useScrollTrigger,
  Fab,
  Zoom,
  Container,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions
} from "@mui/material";
import { 
  Edit, 
  Save, 
  Cancel, 
  Person, 
  Email, 
  Phone, 
  CalendarToday,
  LocalHospital,
  ArrowUpward,
  Menu as MenuIcon
} from "@mui/icons-material";
import API from "../../api";
import toast from "react-hot-toast";
import { useAuth } from "../../context/AuthContext";
import { motion } from "framer-motion";
import Sidebar from "../common/Sidebar";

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

const PatientProfile = () => {
  const { user } = useAuth();
  const [profile, setProfile] = useState({});
  const [tempProfile, setTempProfile] = useState({});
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
    try {
      const response = await API.get("/patient/profile");
      setProfile(response.data);
      setTempProfile(response.data);
    } catch (error) {
      console.error("Error fetching profile:", error);
      toast.error("Failed to fetch profile.");
    }
  };
  
  const handleUpdate = async () => {
    try {
      await API.put("/patient/profile", tempProfile);
      setProfile(tempProfile);
      toast.success("Profile updated successfully!");
      setEditModalOpen(false);
    } catch (error) {
      console.error("Error updating profile:", error);
      toast.error("Failed to update profile.");
    }
  };
  
  const handleChange = (e) => {
    const { name, value } = e.target;
    setTempProfile({ ...tempProfile, [name]: value });
  };
  
  const handleCancel = () => { 
    setTempProfile(profile); 
    setEditModalOpen(false); 
  };
  
  const toggleSidebar = () => {
    setSidebarOpen(!sidebarOpen);
  };
  
  const displayName = user?.name || (user?.email ? user.email.split('@')[0] : '');
  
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
              Welcome, {displayName}
            </Typography>
            <Box display="flex" alignItems="center">
              <Avatar sx={{ width: 32, height: 32, mr: 1, bgcolor: '#63b3ed' }}>
                {displayName.charAt(0).toUpperCase()}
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
              {/* Profile Details Card */}
              <Card elevation={6} className="mb-8" sx={{ borderRadius: 3 }}>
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
                <CardContent sx={{ p: 4 }}>
                  <Box display="flex" alignItems="center" mb={3}>
                    <Person className="mr-2" style={{ color: '#1a365d' }} />
                    <Typography variant="subtitle1" fontWeight="bold" color="#1a365d" sx={{ width: 180 }}>
                      Full Name:
                    </Typography>
                    <Typography variant="body1">
                      {profile.name || "Not provided"}
                    </Typography>
                  </Box>
                  
                  <Box display="flex" alignItems="center" mb={3}>
                    <Email className="mr-2" style={{ color: '#1a365d' }} />
                    <Typography variant="subtitle1" fontWeight="bold" color="#1a365d" sx={{ width: 180 }}>
                      Email Address:
                    </Typography>
                    <Typography variant="body1">
                      {profile.email || "Not provided"}
                    </Typography>
                  </Box>
                  
                  <Box display="flex" alignItems="center" mb={3}>
                    <CalendarToday className="mr-2" style={{ color: '#1a365d' }} />
                    <Typography variant="subtitle1" fontWeight="bold" color="#1a365d" sx={{ width: 180 }}>
                      Date of Birth:
                    </Typography>
                    <Typography variant="body1">
                      {profile.dob ? new Date(profile.dob).toLocaleDateString() : "Not provided"}
                    </Typography>
                  </Box>
                  
                  <Box display="flex" alignItems="center" mb={3}>
                    <Phone className="mr-2" style={{ color: '#1a365d' }} />
                    <Typography variant="subtitle1" fontWeight="bold" color="#1a365d" sx={{ width: 180 }}>
                      Contact Number:
                    </Typography>
                    <Typography variant="body1">
                      {profile.contact || "Not provided"}
                    </Typography>
                  </Box>
                  
                  <Box display="flex" alignItems="center" mb={3}>
                    <Person className="mr-2" style={{ color: '#1a365d' }} />
                    <Typography variant="subtitle1" fontWeight="bold" color="#1a365d" sx={{ width: 180 }}>
                      Gender:
                    </Typography>
                    <Typography variant="body1">
                      {profile.gender || "Not provided"}
                    </Typography>
                  </Box>
                  
                  <Box display="flex" alignItems="center" mb={3}>
                    <Person className="mr-2" style={{ color: '#1a365d' }} />
                    <Typography variant="subtitle1" fontWeight="bold" color="#1a365d" sx={{ width: 180 }}>
                      Emergency Contact Name:
                    </Typography>
                    <Typography variant="body1">
                      {profile.emergencyContactName || "Not provided"}
                    </Typography>
                  </Box>
                  
                  <Box display="flex" alignItems="center" mb={3}>
                    <Phone className="mr-2" style={{ color: '#1a365d' }} />
                    <Typography variant="subtitle1" fontWeight="bold" color="#1a365d" sx={{ width: 180 }}>
                      Emergency Contact Phone:
                    </Typography>
                    <Typography variant="body1">
                      {profile.emergencyContactPhone || "Not provided"}
                    </Typography>
                  </Box>
                </CardContent>
              </Card>
              
              {/* Account Information Card */}
              <Card elevation={6} sx={{ borderRadius: 3 }}>
                <CardHeader 
                  title="Account Information" 
                  titleTypographyProps={{ variant: 'h6', fontWeight: 'bold', color: '#1a365d' }}
                />
                <Divider />
                <CardContent sx={{ p: 4 }}>
                  <Box display="flex" alignItems="center" mb={3}>
                    <Typography variant="subtitle1" fontWeight="bold" color="#1a365d" sx={{ width: 180 }}>
                      Account Status:
                    </Typography>
                    <Box display="flex" alignItems="center">
                      <Box 
                        className="w-3 h-3 rounded-full mr-2" 
                        style={{ backgroundColor: '#4caf50' }}
                      ></Box>
                      <Typography variant="body1" fontWeight="bold">
                        Active
                      </Typography>
                    </Box>
                  </Box>
                  
                  <Box display="flex" alignItems="center">
                    <Typography variant="subtitle1" fontWeight="bold" color="#1a365d" sx={{ width: 180 }}>
                      Member Since:
                    </Typography>
                    <Typography variant="body1" fontWeight="bold">
                      {profile.createdAt ? new Date(profile.createdAt).toLocaleDateString() : 'Not available'}
                    </Typography>
                  </Box>
                </CardContent>
              </Card>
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
                  <Person className="mr-2" style={{ color: '#1a365d' }} />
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
                  <Email className="mr-2" style={{ color: '#1a365d' }} />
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
                  <CalendarToday className="mr-2" style={{ color: '#1a365d' }} />
                  <Typography variant="subtitle1" fontWeight="bold" color="#1a365d">
                    Date of Birth
                  </Typography>
                </Box>
                <TextField 
                  fullWidth 
                  name="dob" 
                  type="date" 
                  value={tempProfile.dob || ""} 
                  onChange={handleChange} 
                  variant="outlined"
                  size="small"
                  InputLabelProps={{ shrink: true }}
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
                  <Phone className="mr-2" style={{ color: '#1a365d' }} />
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
                  <Person className="mr-2" style={{ color: '#1a365d' }} />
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
              
              <Grid item xs={12} md={6}>
                <Box display="flex" alignItems="center" mb={2}>
                  <Person className="mr-2" style={{ color: '#1a365d' }} />
                  <Typography variant="subtitle1" fontWeight="bold" color="#1a365d">
                    Emergency Contact Name
                  </Typography>
                </Box>
                <TextField 
                  fullWidth 
                  name="emergencyContactName" 
                  value={tempProfile.emergencyContactName || ""} 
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
                  <Phone className="mr-2" style={{ color: '#1a365d' }} />
                  <Typography variant="subtitle1" fontWeight="bold" color="#1a365d">
                    Emergency Contact Phone
                  </Typography>
                </Box>
                <TextField 
                  fullWidth 
                  name="emergencyContactPhone" 
                  value={tempProfile.emergencyContactPhone || ""} 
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
            </Grid>
          </DialogContent>
          <DialogActions>
            <Button onClick={handleCancel} color="inherit">Cancel</Button>
            <Button 
              onClick={handleUpdate}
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

export default PatientProfile;