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
  Chip,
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
  Add, Edit, Delete, Search, LocalPharmacy, Person, Email, Phone, 
  Menu as MenuIcon, ArrowUpward, LocationOn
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

const PharmacyManagement = () => {
  const { user } = useAuth();
  const [pharmacies, setPharmacies] = useState([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [selectedPharmacy, setSelectedPharmacy] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const sidebarRef = useRef(null);
  
  const [newPharmacy, setNewPharmacy] = useState({
    name: '',
    contact: '',
    email: '',
    gender: 'MALE',
    address: '',
    uniqueId: ''
  });

  useEffect(() => {
    fetchPharmacies();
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

  const fetchPharmacies = async () => {
    setLoading(true);
    try {
      const params = {
        page: 0,
        size: 100,
        sortBy: 'id',
        search: searchTerm
      };
      
      const response = await API.get('/admin/pharmacies', { params });
      setPharmacies(response.data.content || []);
    } catch (error) {
      toast.error('Failed to fetch pharmacies');
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setNewPharmacy({ ...newPharmacy, [name]: value });
  };

  const handleOpenDialog = (pharmacy = null) => {
    if (pharmacy) {
      setSelectedPharmacy(pharmacy);
      setNewPharmacy({ ...pharmacy });
    } else {
      setSelectedPharmacy(null);
      setNewPharmacy({
        name: '',
        contact: '',
        email: '',
        gender: 'MALE',
        address: '',
        uniqueId: ''
      });
    }
    setDialogOpen(true);
  };

  const handleCloseDialog = () => {
    setDialogOpen(false);
  };

  const handleSavePharmacy = async () => {
    setSubmitting(true);
    try {
      if (selectedPharmacy) {
        await API.put(`/admin/pharmacy/${selectedPharmacy.id}`, newPharmacy);
        toast.success('Pharmacy updated successfully');
      } else {
        await API.post('/admin/pharmacy/create-by-admin', newPharmacy);
        toast.success('Pharmacy added successfully');
      }
      fetchPharmacies();
      handleCloseDialog();
    } catch (error) {
      toast.error('Failed to save pharmacy');
    } finally {
      setSubmitting(false);
    }
  };

  const handleOpenDeleteDialog = (pharmacy) => {
    setSelectedPharmacy(pharmacy);
    setDeleteDialogOpen(true);
  };

  const handleCloseDeleteDialog = () => {
    setDeleteDialogOpen(false);
  };

  const handleDeletePharmacy = async () => {
    setSubmitting(true);
    try {
      await API.delete(`/admin/pharmacy/${selectedPharmacy.id}`);
      toast.success('Pharmacy deleted successfully');
      fetchPharmacies();
      handleCloseDeleteDialog();
    } catch (error) {
      toast.error('Failed to delete pharmacy');
    } finally {
      setSubmitting(false);
    }
  };

  const handleSearchChange = (e) => {
    setSearchTerm(e.target.value);
  };

  const handleSearchKeyPress = (e) => {
    if (e.key === 'Enter') {
      fetchPharmacies();
    }
  };

  const toggleSidebar = () => {
    setSidebarOpen(!sidebarOpen);
  };

  const handleSectionSelect = (section) => {
    // This would typically navigate to different sections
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
              Pharmacy Management
            </Typography>
            <Box display="flex" alignItems="center">
              <TextField
                placeholder="Search pharmacies..."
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
                Add Pharmacy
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
                        <TableCell>Email</TableCell>
                        <TableCell>Contact</TableCell>
                        <TableCell>Unique ID</TableCell>
                        <TableCell>Status</TableCell>
                        <TableCell>Actions</TableCell>
                      </TableRow>
                    </TableHead>
                    <TableBody>
                      {pharmacies.length > 0 ? (
                        pharmacies.map((pharmacy) => (
                          <TableRow key={pharmacy.id} hover>
                            <TableCell>
                              <Typography variant="body1" sx={{ fontWeight: 'bold' }}>
                                {pharmacy.name}
                              </Typography>
                            </TableCell>
                            <TableCell>{pharmacy.email}</TableCell>
                            <TableCell>{pharmacy.contact}</TableCell>
                            <TableCell>
                              <Typography variant="body2" sx={{ fontFamily: 'monospace' }}>
                                {pharmacy.uniqueId}
                              </Typography>
                            </TableCell>
                            <TableCell>
                              <Chip 
                                label={pharmacy.isActive ? 'Active' : 'Inactive'} 
                                size="small" 
                                color={pharmacy.isActive ? 'success' : 'error'}
                              />
                            </TableCell>
                            <TableCell>
                              <Tooltip title="Edit">
                                <IconButton onClick={() => handleOpenDialog(pharmacy)}>
                                  <Edit />
                                </IconButton>
                              </Tooltip>
                              <Tooltip title="Delete">
                                <IconButton onClick={() => handleOpenDeleteDialog(pharmacy)} color="error">
                                  <Delete />
                                </IconButton>
                              </Tooltip>
                            </TableCell>
                          </TableRow>
                        ))
                      ) : (
                        <TableRow>
                          <TableCell colSpan={6} align="center">
                            <Typography variant="body2" color="text.secondary">
                              No pharmacies found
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
        <Dialog open={dialogOpen} onClose={handleCloseDialog} fullWidth maxWidth="sm">
          <DialogTitle sx={{ bgcolor: '#f5f5f5', color: '#424242' }}>
            {selectedPharmacy ? 'Edit Pharmacy' : 'Add Pharmacy'}
          </DialogTitle>
          <DialogContent>
            <Grid container spacing={2} sx={{ mt: 1 }}>
              <Grid item xs={12}>
                <Box display="flex" alignItems="center" mb={2}>
                  <LocalPharmacy className="mr-2" style={{ color: '#1a365d' }} />
                  <Typography variant="subtitle1" fontWeight="bold" color="#1a365d" sx={{ width: 180 }}>
                    Pharmacy Name:
                  </Typography>
                  <TextField
                    name="name"
                    value={newPharmacy.name}
                    onChange={handleChange}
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
              
              <Grid item xs={12}>
                <Box display="flex" alignItems="center" mb={2}>
                  <Email className="mr-2" style={{ color: '#1a365d' }} />
                  <Typography variant="subtitle1" fontWeight="bold" color="#1a365d" sx={{ width: 180 }}>
                    Email:
                  </Typography>
                  <TextField
                    name="email"
                    value={newPharmacy.email}
                    onChange={handleChange}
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
              
              <Grid item xs={12}>
                <Box display="flex" alignItems="center" mb={2}>
                  <Phone className="mr-2" style={{ color: '#1a365d' }} />
                  <Typography variant="subtitle1" fontWeight="bold" color="#1a365d" sx={{ width: 180 }}>
                    Contact:
                  </Typography>
                  <TextField
                    name="contact"
                    value={newPharmacy.contact}
                    onChange={handleChange}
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
              
              <Grid item xs={12}>
                <Box display="flex" alignItems="center" mb={2}>
                  <LocationOn className="mr-2" style={{ color: '#1a365d' }} />
                  <Typography variant="subtitle1" fontWeight="bold" color="#1a365d" sx={{ width: 180 }}>
                    Address:
                  </Typography>
                  <TextField
                    name="address"
                    value={newPharmacy.address}
                    onChange={handleChange}
                    variant="outlined"
                    size="small"
                    fullWidth
                    multiline
                    rows={3}
                    sx={{ 
                      '& .MuiOutlinedInput-root': { 
                        borderRadius: 2,
                        '& fieldset': { borderColor: '#e2e8f0' }
                      }
                    }}
                  />
                </Box>
              </Grid>
              
              <Grid item xs={12}>
                <Box display="flex" alignItems="center" mb={2}>
                  <Person className="mr-2" style={{ color: '#1a365d' }} />
                  <Typography variant="subtitle1" fontWeight="bold" color="#1a365d" sx={{ width: 180 }}>
                    Gender:
                  </Typography>
                  <FormControl fullWidth size="small">
                    <InputLabel>Gender</InputLabel>
                    <Select
                      name="gender"
                      value={newPharmacy.gender}
                      onChange={handleChange}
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
              
              <Grid item xs={12}>
                <Box display="flex" alignItems="center" mb={2}>
                  <Person className="mr-2" style={{ color: '#1a365d' }} />
                  <Typography variant="subtitle1" fontWeight="bold" color="#1a365d" sx={{ width: 180 }}>
                    Unique ID:
                  </Typography>
                  <TextField
                    name="uniqueId"
                    value={newPharmacy.uniqueId}
                    onChange={handleChange}
                    variant="outlined"
                    size="small"
                    fullWidth
                    disabled={!!selectedPharmacy}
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
          <DialogActions sx={{ p: 3 }}>
            <Button onClick={handleCloseDialog} sx={{ borderRadius: 2 }}>
              Cancel
            </Button>
            <Button 
              onClick={handleSavePharmacy} 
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
          <DialogTitle>Delete Pharmacy</DialogTitle>
          <DialogContent>
            Are you sure you want to delete {selectedPharmacy?.name}?
          </DialogContent>
          <DialogActions sx={{ p: 3 }}>
            <Button onClick={handleCloseDeleteDialog} sx={{ borderRadius: 2 }}>
              Cancel
            </Button>
            <Button
              onClick={handleDeletePharmacy}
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

export default PharmacyManagement;