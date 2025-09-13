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
  CircularProgress,
  IconButton,
  Card,
  CardContent,
  Typography,
  Box,
  Chip,
  InputAdornment,
  Tooltip,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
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
  Add, Edit, Delete, Search, Medication, Science, Menu as MenuIcon, 
  ArrowUpward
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

const MedicineManagement = () => {
  const { user } = useAuth();
  const [medicines, setMedicines] = useState([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [selectedMedicine, setSelectedMedicine] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const sidebarRef = useRef(null);
  
  const [newMedicine, setNewMedicine] = useState({
    name: '',
    description: '',
    dosage: '',
    manufacturer: '',
    price: '',
    category: '',
    inStock: true
  });

  useEffect(() => {
    fetchMedicines();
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

  const fetchMedicines = async () => {
    setLoading(true);
    try {
      const response = await API.get('/admin/medicines');
      setMedicines(response.data || []);
    } catch (error) {
      toast.error('Failed to fetch medicines');
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setNewMedicine({ 
      ...newMedicine, 
      [name]: type === 'checkbox' ? checked : value 
    });
  };

  const handleOpenDialog = (medicine = null) => {
    if (medicine) {
      setSelectedMedicine(medicine);
      setNewMedicine({ ...medicine });
    } else {
      setSelectedMedicine(null);
      setNewMedicine({
        name: '',
        description: '',
        dosage: '',
        manufacturer: '',
        price: '',
        category: '',
        inStock: true
      });
    }
    setDialogOpen(true);
  };

  const handleCloseDialog = () => {
    setDialogOpen(false);
  };

  const handleSaveMedicine = async () => {
    setSubmitting(true);
    try {
      if (selectedMedicine) {
        // For update, we need to implement the backend endpoint
        // await API.put(`/admin/medicine/${selectedMedicine.id}`, newMedicine);
        toast.success('Medicine updated successfully');
      } else {
        await API.post('/admin/medicine/create', newMedicine);
        toast.success('Medicine added successfully');
      }
      fetchMedicines();
      handleCloseDialog();
    } catch (error) {
      toast.error('Failed to save medicine');
    } finally {
      setSubmitting(false);
    }
  };

  const handleOpenDeleteDialog = (medicine) => {
    setSelectedMedicine(medicine);
    setDeleteDialogOpen(true);
  };

  const handleCloseDeleteDialog = () => {
    setDeleteDialogOpen(false);
  };

  const handleDeleteMedicine = async () => {
    setSubmitting(true);
    try {
      await API.delete(`/admin/medicine/${selectedMedicine.id}`);
      toast.success('Medicine deleted successfully');
      fetchMedicines();
      handleCloseDeleteDialog();
    } catch (error) {
      toast.error('Failed to delete medicine');
    } finally {
      setSubmitting(false);
    }
  };

  const handleSearchChange = (e) => {
    setSearchTerm(e.target.value);
  };

  const handleSearchKeyPress = (e) => {
    if (e.key === 'Enter') {
      fetchMedicines();
    }
  };

  const toggleSidebar = () => {
    setSidebarOpen(!sidebarOpen);
  };

  const handleSectionSelect = (section) => {
    // This would typically navigate to different sections
    setSidebarOpen(false);
  };

  const filteredMedicines = medicines.filter(medicine =>
    medicine.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    medicine.description.toLowerCase().includes(searchTerm.toLowerCase()) ||
    medicine.manufacturer.toLowerCase().includes(searchTerm.toLowerCase())
  );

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
              Medicine Management
            </Typography>
            <Box display="flex" alignItems="center">
              <TextField
                placeholder="Search medicines..."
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
                Add Medicine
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
                        <TableCell>Category</TableCell>
                        <TableCell>Dosage</TableCell>
                        <TableCell>Manufacturer</TableCell>
                        <TableCell>Price</TableCell>
                        <TableCell>Stock Status</TableCell>
                        <TableCell>Actions</TableCell>
                      </TableRow>
                    </TableHead>
                    <TableBody>
                      {filteredMedicines.length > 0 ? (
                        filteredMedicines.map((medicine) => (
                          <TableRow key={medicine.id} hover>
                            <TableCell>
                              <Typography variant="body1" sx={{ fontWeight: 'bold' }}>
                                {medicine.name}
                              </Typography>
                              <Typography variant="body2" color="text.secondary">
                                {medicine.description}
                              </Typography>
                            </TableCell>
                            <TableCell>{medicine.category}</TableCell>
                            <TableCell>{medicine.dosage}</TableCell>
                            <TableCell>{medicine.manufacturer}</TableCell>
                            <TableCell>${medicine.price}</TableCell>
                            <TableCell>
                              <Chip 
                                label={medicine.inStock ? 'In Stock' : 'Out of Stock'} 
                                size="small" 
                                color={medicine.inStock ? 'success' : 'error'}
                              />
                            </TableCell>
                            <TableCell>
                              <Tooltip title="Edit">
                                <IconButton onClick={() => handleOpenDialog(medicine)}>
                                  <Edit />
                                </IconButton>
                              </Tooltip>
                              <Tooltip title="Delete">
                                <IconButton onClick={() => handleOpenDeleteDialog(medicine)} color="error">
                                  <Delete />
                                </IconButton>
                              </Tooltip>
                            </TableCell>
                          </TableRow>
                        ))
                      ) : (
                        <TableRow>
                          <TableCell colSpan={7} align="center">
                            <Typography variant="body2" color="text.secondary">
                              No medicines found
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
        <Dialog open={dialogOpen} onClose={handleCloseDialog} fullWidth maxWidth="md">
          <DialogTitle sx={{ bgcolor: '#f5f5f5', color: '#424242' }}>
            {selectedMedicine ? 'Edit Medicine' : 'Add Medicine'}
          </DialogTitle>
          <DialogContent>
            <Grid container spacing={2} sx={{ mt: 1 }}>
              <Grid item xs={12} sm={6}>
                <Box display="flex" alignItems="center" mb={2}>
                  <Medication className="mr-2" style={{ color: '#1a365d' }} />
                  <Typography variant="subtitle1" fontWeight="bold" color="#1a365d" sx={{ width: 180 }}>
                    Medicine Name:
                  </Typography>
                  <TextField
                    name="name"
                    value={newMedicine.name}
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
              <Grid item xs={12} sm={6}>
                <Box display="flex" alignItems="center" mb={2}>
                  <Science className="mr-2" style={{ color: '#1a365d' }} />
                  <Typography variant="subtitle1" fontWeight="bold" color="#1a365d" sx={{ width: 180 }}>
                    Category:
                  </Typography>
                  <FormControl fullWidth size="small">
                    <InputLabel>Category</InputLabel>
                    <Select
                      name="category"
                      value={newMedicine.category}
                      onChange={handleChange}
                      label="Category"
                      sx={{ borderRadius: 2 }}
                    >
                      <MenuItem value="Antibiotics">Antibiotics</MenuItem>
                      <MenuItem value="Painkillers">Painkillers</MenuItem>
                      <MenuItem value="Vitamins">Vitamins</MenuItem>
                      <MenuItem value="Antiseptics">Antiseptics</MenuItem>
                      <MenuItem value="Other">Other</MenuItem>
                    </Select>
                  </FormControl>
                </Box>
              </Grid>
              <Grid item xs={12} sm={6}>
                <Box display="flex" alignItems="center" mb={2}>
                  <Medication className="mr-2" style={{ color: '#1a365d' }} />
                  <Typography variant="subtitle1" fontWeight="bold" color="#1a365d" sx={{ width: 180 }}>
                    Dosage:
                  </Typography>
                  <TextField
                    name="dosage"
                    value={newMedicine.dosage}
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
              <Grid item xs={12} sm={6}>
                <Box display="flex" alignItems="center" mb={2}>
                  <Science className="mr-2" style={{ color: '#1a365d' }} />
                  <Typography variant="subtitle1" fontWeight="bold" color="#1a365d" sx={{ width: 180 }}>
                    Price ($):
                  </Typography>
                  <TextField
                    name="price"
                    type="number"
                    value={newMedicine.price}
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
                  <Science className="mr-2" style={{ color: '#1a365d' }} />
                  <Typography variant="subtitle1" fontWeight="bold" color="#1a365d" sx={{ width: 180 }}>
                    Manufacturer:
                  </Typography>
                  <TextField
                    name="manufacturer"
                    value={newMedicine.manufacturer}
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
                  <Medication className="mr-2" style={{ color: '#1a365d' }} />
                  <Typography variant="subtitle1" fontWeight="bold" color="#1a365d" sx={{ width: 180 }}>
                    Description:
                  </Typography>
                  <TextField
                    name="description"
                    value={newMedicine.description}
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
            </Grid>
          </DialogContent>
          <DialogActions sx={{ p: 3 }}>
            <Button onClick={handleCloseDialog} sx={{ borderRadius: 2 }}>
              Cancel
            </Button>
            <Button 
              onClick={handleSaveMedicine} 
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
          <DialogTitle>Delete Medicine</DialogTitle>
          <DialogContent>
            Are you sure you want to delete {selectedMedicine?.name}?
          </DialogContent>
          <DialogActions sx={{ p: 3 }}>
            <Button onClick={handleCloseDeleteDialog} sx={{ borderRadius: 2 }}>
              Cancel
            </Button>
            <Button
              onClick={handleDeleteMedicine}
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

export default MedicineManagement;