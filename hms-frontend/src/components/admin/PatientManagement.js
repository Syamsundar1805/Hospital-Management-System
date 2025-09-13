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
  TextField,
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
  InputAdornment,
  Tooltip,
  Grid,
  AppBar,
  Toolbar,
  Container,
  Drawer,
  Divider,
  Fab,
  Zoom,
  useScrollTrigger,
  FormControl,
  InputLabel,
  Select,
  MenuItem
} from '@mui/material';
import { 
  Search, Person, Email, Phone, Info, Delete, Edit, Menu as MenuIcon, 
  ArrowUpward, CalendarToday, ContactPhone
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

const PatientManagement = () => {
  const { user } = useAuth();
  const [patients, setPatients] = useState([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [selectedPatient, setSelectedPatient] = useState(null);
  const [detailDialogOpen, setDetailDialogOpen] = useState(false);
  const [editDialogOpen, setEditDialogOpen] = useState(false);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const sidebarRef = useRef(null);
  
  const [editPatient, setEditPatient] = useState({
    name: '',
    email: '',
    contact: '',
    gender: 'MALE',
    dob: '',
    emergencyContactName: '',
    emergencyContactPhone: ''
  });

  const fetchPatients = useCallback(async () => {
    setLoading(true);
    try {
      const params = { search: searchTerm };
      const response = await API.get('/admin/patients', { params });
      setPatients(response.data.content || []);
    } catch (error) {
      toast.error('Failed to fetch patients');
    } finally {
      setLoading(false);
    }
  }, [searchTerm]);

  useEffect(() => {
    fetchPatients();
  }, [fetchPatients]);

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

  const handleOpenDetails = (patient) => {
    setSelectedPatient(patient);
    setDetailDialogOpen(true);
  };

  const handleOpenEditDialog = (patient) => {
    setSelectedPatient(patient);
    setEditPatient({
      name: patient.name,
      email: patient.email,
      contact: patient.contact,
      gender: patient.gender,
      dob: patient.dob,
      emergencyContactName: patient.emergencyContactName,
      emergencyContactPhone: patient.emergencyContactPhone
    });
    setEditDialogOpen(true);
  };

  const handleOpenDeleteDialog = (patient) => {
    setSelectedPatient(patient);
    setDeleteDialogOpen(true);
  };

  const handleUpdatePatient = async () => {
    setSubmitting(true);
    try {
      await API.put(`/admin/patient/${selectedPatient.id}`, editPatient);
      toast.success('Patient updated successfully');
      fetchPatients();
      setEditDialogOpen(false);
    } catch (error) {
      toast.error('Failed to update patient');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDeletePatient = async () => {
    try {
      await API.delete(`/admin/patient/${selectedPatient.id}`);
      toast.success('Patient deleted successfully');
      fetchPatients();
      setDeleteDialogOpen(false);
    } catch (error) {
      toast.error('Failed to delete patient');
    }
  };

  const handleSearchChange = (e) => {
    setSearchTerm(e.target.value);
  };

  const handleSearchKeyPress = (e) => {
    if (e.key === 'Enter') {
      fetchPatients();
    }
  };

  const toggleSidebar = () => {
    setSidebarOpen(!sidebarOpen);
  };

  const handleSectionSelect = (section) => {
    setSidebarOpen(false);
  };

  const handleEditChange = (e) => {
    const { name, value } = e.target;
    setEditPatient({ ...editPatient, [name]: value });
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
              Patient Management
            </Typography>
            <Box display="flex" alignItems="center">
              <TextField
                placeholder="Search patients..."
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
                        <TableCell>Email</TableCell>
                        <TableCell>Contact</TableCell>
                        <TableCell>Gender</TableCell>
                        <TableCell>Actions</TableCell>
                      </TableRow>
                    </TableHead>
                    <TableBody>
                      {patients.length > 0 ? (
                        patients.map((patient) => (
                          <TableRow key={patient.id} hover>
                            <TableCell>
                              <Typography variant="body1" sx={{ fontWeight: 'bold' }}>
                                {patient.name}
                              </Typography>
                            </TableCell>
                            <TableCell>{patient.email}</TableCell>
                            <TableCell>{patient.contact}</TableCell>
                            <TableCell>{patient.gender}</TableCell>
                            <TableCell>
                              <Tooltip title="View Details">
                                <IconButton onClick={() => handleOpenDetails(patient)}>
                                  <Info />
                                </IconButton>
                              </Tooltip>
                              <Tooltip title="Edit">
                                <IconButton onClick={() => handleOpenEditDialog(patient)}>
                                  <Edit />
                                </IconButton>
                              </Tooltip>
                              <Tooltip title="Delete">
                                <IconButton onClick={() => handleOpenDeleteDialog(patient)} color="error">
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
                              No patients found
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
        
        {/* View Patient Dialog */}
        <Dialog 
          open={detailDialogOpen} 
          onClose={() => setDetailDialogOpen(false)} 
          fullWidth 
          maxWidth="sm"
          PaperProps={{
            sx: {
              maxHeight: '60vh', // Reduced height
              borderRadius: 3,
              boxShadow: '0 4px 20px rgba(0,0,0,0.2)'
            }
          }}
        >
          <DialogTitle sx={{ bgcolor: '#f5f5f5', color: '#424242' }}>
            Patient Details
          </DialogTitle>
          <DialogContent sx={{ padding: 2 }}>
            {selectedPatient && (
              <Grid container direction="column" spacing={1.5} sx={{ mt: 1 }}>
                <Grid item>
                  <Box display="flex" alignItems="center" mb={1}>
                    <Person className="mr-2" style={{ color: '#1a365d' }} />
                    <Typography variant="subtitle1" fontWeight="bold" color="#1a365d" sx={{ width: 180 }}>
                      Full Name:
                    </Typography>
                    <Typography variant="body1">
                      {selectedPatient.name}
                    </Typography>
                  </Box>
                </Grid>
                <Grid item>
                  <Box display="flex" alignItems="center" mb={1}>
                    <Email className="mr-2" style={{ color: '#1a365d' }} />
                    <Typography variant="subtitle1" fontWeight="bold" color="#1a365d" sx={{ width: 180 }}>
                      Email:
                    </Typography>
                    <Typography variant="body1">
                      {selectedPatient.email}
                    </Typography>
                  </Box>
                </Grid>
                <Grid item>
                  <Box display="flex" alignItems="center" mb={1}>
                    <Phone className="mr-2" style={{ color: '#1a365d' }} />
                    <Typography variant="subtitle1" fontWeight="bold" color="#1a365d" sx={{ width: 180 }}>
                      Contact:
                    </Typography>
                    <Typography variant="body1">
                      {selectedPatient.contact}
                    </Typography>
                  </Box>
                </Grid>
                <Grid item>
                  <Box display="flex" alignItems="center" mb={1}>
                    <Person className="mr-2" style={{ color: '#1a365d' }} />
                    <Typography variant="subtitle1" fontWeight="bold" color="#1a365d" sx={{ width: 180 }}>
                      Gender:
                    </Typography>
                    <Typography variant="body1">
                      {selectedPatient.gender}
                    </Typography>
                  </Box>
                </Grid>
                <Grid item>
                  <Box display="flex" alignItems="center" mb={1}>
                    <CalendarToday className="mr-2" style={{ color: '#1a365d' }} />
                    <Typography variant="subtitle1" fontWeight="bold" color="#1a365d" sx={{ width: 180 }}>
                      Date of Birth:
                    </Typography>
                    <Typography variant="body1">
                      {selectedPatient.dob || 'Not provided'}
                    </Typography>
                  </Box>
                </Grid>
                <Grid item>
                  <Box display="flex" alignItems="center" mb={1}>
                    <ContactPhone className="mr-2" style={{ color: '#1a365d' }} />
                    <Typography variant="subtitle1" fontWeight="bold" color="#1a365d" sx={{ width: 180 }}>
                      Emergency Contact Name:
                    </Typography>
                    <Typography variant="body1">
                      {selectedPatient.emergencyContactName || 'Not provided'}
                    </Typography>
                  </Box>
                </Grid>
                <Grid item>
                  <Box display="flex" alignItems="center" mb={1}>
                    <Phone className="mr-2" style={{ color: '#1a365d' }} />
                    <Typography variant="subtitle1" fontWeight="bold" color="#1a365d" sx={{ width: 180 }}>
                      Emergency Contact Phone:
                    </Typography>
                    <Typography variant="body1">
                      {selectedPatient.emergencyContactPhone || 'Not provided'}
                    </Typography>
                  </Box>
                </Grid>
              </Grid>
            )}
          </DialogContent>
          <DialogActions sx={{ p: 2 }}>
            <Button onClick={() => setDetailDialogOpen(false)} sx={{ borderRadius: 2 }}>
              Close
            </Button>
          </DialogActions>
        </Dialog>
        
        {/* Edit Patient Dialog */}
        <Dialog 
          open={editDialogOpen} 
          onClose={() => setEditDialogOpen(false)} 
          fullWidth 
          maxWidth="sm"
          PaperProps={{
            sx: {
              maxHeight: '60vh', // Reduced height
              borderRadius: 3,
              boxShadow: '0 4px 20px rgba(0,0,0,0.2)'
            }
          }}
        >
          <DialogTitle sx={{ bgcolor: '#f5f5f5', color: '#424242' }}>
            Edit Patient
          </DialogTitle>
          <DialogContent sx={{ padding: 2 }}>
            <Grid container direction="column" spacing={1.5} sx={{ mt: 1 }}>
              <Grid item>
                <Box display="flex" alignItems="center" mb={1}>
                  <Person className="mr-2" style={{ color: '#1a365d' }} />
                  <Typography variant="subtitle1" fontWeight="bold" color="#1a365d" sx={{ width: 180 }}>
                    Full Name:
                  </Typography>
                  <TextField
                    name="name"
                    value={editPatient.name}
                    onChange={handleEditChange}
                    variant="outlined"
                    size="small"
                    fullWidth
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
                <Box display="flex" alignItems="center" mb={1}>
                  <Email className="mr-2" style={{ color: '#1a365d' }} />
                  <Typography variant="subtitle1" fontWeight="bold" color="#1a365d" sx={{ width: 180 }}>
                    Email:
                  </Typography>
                  <TextField
                    name="email"
                    value={editPatient.email}
                    onChange={handleEditChange}
                    variant="outlined"
                    size="small"
                    fullWidth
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
                <Box display="flex" alignItems="center" mb={1}>
                  <Phone className="mr-2" style={{ color: '#1a365d' }} />
                  <Typography variant="subtitle1" fontWeight="bold" color="#1a365d" sx={{ width: 180 }}>
                    Contact:
                  </Typography>
                  <TextField
                    name="contact"
                    value={editPatient.contact}
                    onChange={handleEditChange}
                    variant="outlined"
                    size="small"
                    fullWidth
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
                <Box display="flex" alignItems="center" mb={1}>
                  <Person className="mr-2" style={{ color: '#1a365d' }} />
                  <Typography variant="subtitle1" fontWeight="bold" color="#1a365d" sx={{ width: 180 }}>
                    Gender:
                  </Typography>
                  <FormControl fullWidth size="small">
                    <InputLabel>Gender</InputLabel>
                    <Select
                      name="gender"
                      value={editPatient.gender}
                      onChange={handleEditChange}
                      label="Gender"
                      sx={{ borderRadius: 2 }}
                    >
                      <MenuItem value="MALE">Male</MenuItem>
                      <MenuItem value="FEMALE">Female</MenuItem>
                      <MenuItem value="OTHER">Other</MenuItem>
                    </Select>
                  </FormControl>
                </Box>
              </Grid>
              <Grid item>
                <Box display="flex" alignItems="center" mb={1}>
                  <CalendarToday className="mr-2" style={{ color: '#1a365d' }} />
                  <Typography variant="subtitle1" fontWeight="bold" color="#1a365d" sx={{ width: 180 }}>
                    Date of Birth:
                  </Typography>
                  <TextField
                    name="dob"
                    type="date"
                    value={editPatient.dob}
                    onChange={handleEditChange}
                    variant="outlined"
                    size="small"
                    fullWidth
                    InputLabelProps={{ shrink: true }}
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
                <Box display="flex" alignItems="center" mb={1}>
                  <ContactPhone className="mr-2" style={{ color: '#1a365d' }} />
                  <Typography variant="subtitle1" fontWeight="bold" color="#1a365d" sx={{ width: 180 }}>
                    Emergency Contact Name:
                  </Typography>
                  <TextField
                    name="emergencyContactName"
                    value={editPatient.emergencyContactName}
                    onChange={handleEditChange}
                    variant="outlined"
                    size="small"
                    fullWidth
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
                <Box display="flex" alignItems="center" mb={1}>
                  <Phone className="mr-2" style={{ color: '#1a365d' }} />
                  <Typography variant="subtitle1" fontWeight="bold" color="#1a365d" sx={{ width: 180 }}>
                    Emergency Contact Phone:
                  </Typography>
                  <TextField
                    name="emergencyContactPhone"
                    value={editPatient.emergencyContactPhone}
                    onChange={handleEditChange}
                    variant="outlined"
                    size="small"
                    fullWidth
                    sx={{ 
                      '& .MuiOutlinedInput-root': { 
                        borderRadius: 2,
                        '& fieldset': { borderColor: '#e2e8f0' }
                      }
                    }}
                  />
                </Box>
              </Grid>
            </Grid>
          </DialogContent>
          <DialogActions sx={{ p: 2 }}>
            <Button onClick={() => setEditDialogOpen(false)} sx={{ borderRadius: 2 }}>
              Cancel
            </Button>
            <Button 
              onClick={handleUpdatePatient} 
              disabled={submitting}
              variant="contained"
              sx={{ 
                borderRadius: 2,
                bgcolor: '#1a365d', 
                '&:hover': { bgcolor: '#2a4365' }
              }}
            >
              {submitting ? <CircularProgress size={20} /> : 'Update'}
            </Button>
          </DialogActions>
        </Dialog>
        
        {/* Delete Confirmation Dialog */}
        <Dialog open={deleteDialogOpen} onClose={() => setDeleteDialogOpen(false)}>
          <DialogTitle>Delete Patient</DialogTitle>
          <DialogContent>
            Are you sure you want to delete <strong>{selectedPatient?.name}</strong>?
          </DialogContent>
          <DialogActions sx={{ p: 2 }}>
            <Button onClick={() => setDeleteDialogOpen(false)} sx={{ borderRadius: 2 }}>
              Cancel
            </Button>
            <Button 
              color="error" 
              onClick={handleDeletePatient} 
              sx={{ borderRadius: 2 }}
            >
              Delete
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

export default PatientManagement;