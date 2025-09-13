import React, { useState, useEffect, useRef } from 'react';
import {
  TextField,
  Button,
  Paper,
  Typography,
  Grid,
  Box,
  Card,
  CardContent,
  InputAdornment,
  IconButton,
  List,
  ListItem,
  ListItemText,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  CircularProgress,
  Avatar,
  AppBar,
  Toolbar,
  Container,
  Drawer,
  Chip,
} from '@mui/material';
import {
  Add,
  Delete,
  Send,
  Person,
  Search,
  Menu as MenuIcon,
  Medication,
  ShoppingCart,
} from '@mui/icons-material';
import API from '../../api';
import toast from 'react-hot-toast';
import Sidebar from '../../components/common/Sidebar';
import { useAuth } from '../../context/AuthContext';
import { motion } from 'framer-motion';

const PharmacyOrderForm = ({ onOrderCreated }) => {
  const { user } = useAuth();
  const [patientId, setPatientId] = useState('');
  const [patientSearchTerm, setPatientSearchTerm] = useState('');
  const [patientSearchResults, setPatientSearchResults] = useState([]);
  const [searchingPatients, setSearchingPatients] = useState(false);
  const [medicines, setMedicines] = useState([{ id: '', name: '', quantity: 1, price: 0 }]);
  const [medicineSearchTerm, setMedicineSearchTerm] = useState('');
  const [medicineSearchResults, setMedicineSearchResults] = useState([]);
  const [selectedMedicineIndex, setSelectedMedicineIndex] = useState(null);
  const [searchingMedicines, setSearchingMedicines] = useState(false);
  const [totalAmount, setTotalAmount] = useState(0);
  const [loading, setLoading] = useState(false);
  const [confirmDialogOpen, setConfirmDialogOpen] = useState(false);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const sidebarRef = useRef(null);

  const searchPatients = async (term) => {
    if (!term || term.length < 3) {
      setPatientSearchResults([]);
      return;
    }
    setSearchingPatients(true);
    try {
      const res = await API.get(`/doctor/patients/search?term=${term}`);
      setPatientSearchResults(res.data);
    } catch (error) {
      console.error('Patient search error:', error);
      toast.error('Failed to search patients');
    } finally {
      setSearchingPatients(false);
    }
  };

  const searchMedicines = async (term) => {
    if (!term || term.length < 2) {
      setMedicineSearchResults([]);
      setSearchingMedicines(false);
      return;
    }
    setSearchingMedicines(true);
    try {
      const res = await API.get(`/admin/medicines?search=${term}`);
      const filteredMedicines = res.data.filter((med) =>
        med.name.toLowerCase().includes(term.toLowerCase())
      );
      setMedicineSearchResults(filteredMedicines);
    } catch (error) {
      console.error('Medicine search error:', error);
      toast.error('Failed to search medicines');
    } finally {
      setSearchingMedicines(false);
    }
  };

  useEffect(() => {
    const timer = setTimeout(() => {
      if (patientSearchTerm && !patientId) {
        searchPatients(patientSearchTerm);
      }
    }, 300);
    return () => clearTimeout(timer);
  }, [patientSearchTerm, patientId]);

  useEffect(() => {
    const timer = setTimeout(() => {
      if (medicineSearchTerm && selectedMedicineIndex !== null) {
        searchMedicines(medicineSearchTerm);
      }
    }, 300);
    return () => clearTimeout(timer);
  }, [medicineSearchTerm, selectedMedicineIndex]);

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

  useEffect(() => {
    const total = medicines.reduce((sum, med) => sum + (med.price * med.quantity || 0), 0);
    setTotalAmount(total);
  }, [medicines]);

  const handlePatientSelect = (patient) => {
    setPatientId(patient.id);
    setPatientSearchTerm(`${patient.name} (${patient.id})`);
    setPatientSearchResults([]);
  };

  const handleAddMedicine = () => {
    setMedicines([...medicines, { id: '', name: '', quantity: 1, price: 0 }]);
  };

  const handleRemoveMedicine = (index) => {
    if (medicines.length === 1) return toast.error('At least one medicine is required');
    setMedicines(medicines.filter((_, i) => i !== index));
  };

  const handleMedicineChange = (index, field, value) => {
    const newMeds = [...medicines];
    if (field === 'quantity') {
      newMeds[index][field] = parseInt(value) || 1;
    } else if (field === 'price') {
      newMeds[index][field] = parseFloat(value) || 0;
    } else {
      newMeds[index][field] = value;
      if (field === 'name') {
        setMedicineSearchTerm(value);
      }
    }
    setMedicines(newMeds);
  };

  const handleOpenMedicineSearch = (index) => {
    setSelectedMedicineIndex(index);
    setMedicineSearchTerm(medicines[index].name);
  };

  const handleMedicineSelect = (medicine) => {
    if (selectedMedicineIndex !== null) {
      const newMeds = [...medicines];
      newMeds[selectedMedicineIndex] = {
        ...newMeds[selectedMedicineIndex],
        id: medicine.id,
        name: medicine.name,
      };
      setMedicines(newMeds);
      setSelectedMedicineIndex(null);
      setMedicineSearchTerm('');
      setMedicineSearchResults([]);
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!patientId) {
      return toast.error('Please select a patient');
    }
    if (!medicines.some((med) => med.id && med.name.trim())) {
      return toast.error('Please select at least one valid medicine');
    }
    if (totalAmount <= 0) {
      return toast.error('Total amount must be greater than zero');
    }
    setConfirmDialogOpen(true);
  };

  const confirmSubmit = async () => {
    setLoading(true);
    try {
      const orderData = {
        patientId,
        medicineIds: medicines.filter((med) => med.id && med.name.trim()).map((med) => med.id),
        totalAmount,
      };
      await API.post('/pharmacy-orders', orderData);
      toast.success('Order created successfully');
      setPatientId('');
      setPatientSearchTerm('');
      setMedicines([{ id: '', name: '', quantity: 1, price: 0 }]);
      setTotalAmount(0);
      if (onOrderCreated) {
        onOrderCreated();
      }
    } catch (error) {
      console.error('Order submission error:', error);
      toast.error('Failed to create order');
    } finally {
      setLoading(false);
      setConfirmDialogOpen(false);
    }
  };

  const toggleSidebar = () => {
    setSidebarOpen(!sidebarOpen);
  };

  const pharmacyName = user?.name || 'Pharmacy Staff';

  return (
    <div className="flex min-h-screen flex-col" style={{ background: 'linear-gradient(135deg, #f5f7fa 0%, #e4e8f0 100%)' }}>
      <Drawer
        anchor="left"
        open={sidebarOpen}
        variant="persistent"
        onClose={toggleSidebar}
        sx={{ '& .MuiDrawer-paper': { width: 256, background: 'linear-gradient(180deg, #2c3e50 0%, #34495e 100%)', color: 'white' } }}
      >
        <div ref={sidebarRef}>
          <Sidebar userRole="PHARMACY" closeSidebar={() => setSidebarOpen(false)} />
        </div>
      </Drawer>

      <div className={`flex-1 transition-all duration-300 ${sidebarOpen ? 'ml-64' : 'ml-0'}`} onClick={() => sidebarOpen && setSidebarOpen(false)}>
        <AppBar position="static" className="shadow-lg" style={{ background: 'linear-gradient(90deg, #1a365d 0%, #2a4365 100%)' }}>
          <Toolbar>
            <IconButton edge="start" color="inherit" aria-label="menu" onClick={toggleSidebar} className="mr-2">
              <MenuIcon />
            </IconButton>
            <Typography variant="h6" component="div" sx={{ flexGrow: 1, fontWeight: 'bold' }}>
              Create Pharmacy Order
            </Typography>
            <Box display="flex" alignItems="center">
              <Avatar sx={{ bgcolor: 'rgba(255, 255, 255, 0.2)', mr: 2 }}>{pharmacyName.charAt(0).toUpperCase()}</Avatar>
              <Box>
                <Typography variant="body1" sx={{ fontWeight: 'bold' }}>
                  {pharmacyName}
                </Typography>
                <Typography variant="body2" sx={{ fontSize: '0.8rem' }}>
                  Pharmacy Staff
                </Typography>
              </Box>
            </Box>
          </Toolbar>
        </AppBar>

        <Box className="py-8 px-4">
          <Container maxWidth="md">
            <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }}>
              <Card sx={{ borderRadius: 2, boxShadow: '0 4px 12px rgba(0,0,0,0.1)', p: 4 }}>
                <Box display="flex" alignItems="center" mb={3}>
                  <Avatar sx={{ bgcolor: '#1a365d', mr: 2 }}>
                    <ShoppingCart />
                  </Avatar>
                  <Typography variant="h5" sx={{ fontWeight: 'bold', color: '#424242' }}>
                    Create New Pharmacy Order
                  </Typography>
                </Box>

                <form onSubmit={handleSubmit}>
                  <Grid container spacing={3}>
                    <Grid item xs={12}>
                      <Card sx={{ borderRadius: 2, bgcolor: '#f8f9fa', p: 3 }}>
                        <Box display="flex" alignItems="center" mb={2}>
                          <Avatar sx={{ bgcolor: '#1a365d', mr: 2 }}>
                            <Person />
                          </Avatar>
                          <Typography variant="h6" sx={{ fontWeight: 'bold' }}>
                            Patient Information
                          </Typography>
                        </Box>
                        <TextField
                          fullWidth
                          label="Search Patient"
                          value={patientSearchTerm}
                          onChange={(e) => setPatientSearchTerm(e.target.value)}
                          variant="outlined"
                          InputProps={{
                            startAdornment: (
                              <InputAdornment position="start">
                                <Person />
                              </InputAdornment>
                            ),
                            endAdornment: (
                              <InputAdornment position="end">
                                {searchingPatients ? <CircularProgress size={20} /> : <Search />}
                              </InputAdornment>
                            ),
                          }}
                          sx={{
                            '& .MuiOutlinedInput-root': {
                              borderRadius: 2,
                              '& fieldset': { borderColor: '#e2e8f0' },
                            },
                          }}
                        />
                        {patientSearchResults.length > 0 && (
                          <Paper sx={{ maxHeight: 150, overflowY: 'auto', mt: 1, borderRadius: 2 }}>
                            <List>
                              {patientSearchResults.map((p) => (
                                <ListItem button key={p.id} onClick={() => handlePatientSelect(p)}>
                                  <ListItemText primary={p.name} secondary={`ID: ${p.id} | Age: ${p.age || 'N/A'}`} />
                                </ListItem>
                              ))}
                            </List>
                          </Paper>
                        )}
                      </Card>
                    </Grid>

                    <Grid item xs={12}>
                      <Card sx={{ borderRadius: 2, bgcolor: '#f8f9fa', p: 3 }}>
                        <Box display="flex" justifyContent="space-between" alignItems="center" mb={2}>
                          <Box display="flex" alignItems="center">
                            <Avatar sx={{ bgcolor: '#1a365d', mr: 2 }}>
                              <Medication />
                            </Avatar>
                            <Typography variant="h6" sx={{ fontWeight: 'bold' }}>
                              Medicines
                            </Typography>
                          </Box>
                          <Chip label={`${medicines.length} item(s)`} color="primary" />
                        </Box>

                        {medicines.map((med, index) => (
                          <Card key={index} sx={{ mb: 2, borderRadius: 2, border: '1px solid #e0e0e0' }}>
                            <CardContent>
                              <Grid container spacing={2}>
                                <Grid item xs={12} sm={4}>
                                  <TextField
                                    fullWidth
                                    label="Medicine Name"
                                    value={med.name}
                                    onChange={(e) => handleMedicineChange(index, 'name', e.target.value)}
                                    variant="outlined"
                                    required
                                    placeholder="Enter medicine name"
                                    InputProps={{
                                      endAdornment: (
                                        <InputAdornment position="end">
                                          <IconButton onClick={() => handleOpenMedicineSearch(index)} size="small" sx={{ color: '#1a365d' }}>
                                            {searchingMedicines && selectedMedicineIndex === index ? (
                                              <CircularProgress size={20} />
                                            ) : (
                                              <Search />
                                            )}
                                          </IconButton>
                                        </InputAdornment>
                                      ),
                                    }}
                                    sx={{
                                      '& .MuiOutlinedInput-root': {
                                        borderRadius: 2,
                                        '& fieldset': { borderColor: '#e2e8f0' },
                                      },
                                    }}
                                  />
                                  {selectedMedicineIndex === index && (
                                    <Paper sx={{ maxHeight: 150, overflowY: 'auto', mt: 1, borderRadius: 2 }}>
                                      {medicineSearchResults.length > 0 ? (
                                        <List>
                                          {medicineSearchResults.map((medicine) => (
                                            <ListItem button key={medicine.id} onClick={() => handleMedicineSelect(medicine)}>
                                              <ListItemText
                                                primary={medicine.name}
                                                secondary={`${medicine.dosage || 'N/A'} | ${medicine.manufacturer || 'N/A'}`}
                                              />
                                            </ListItem>
                                          ))}
                                        </List>
                                      ) : (
                                        <Typography sx={{ p: 2, color: '#666' }}>
                                          {searchingMedicines ? 'Searching...' : 'No medicines found'}
                                        </Typography>
                                      )}
                                    </Paper>
                                  )}
                                </Grid>
                                <Grid item xs={12} sm={3}>
                                  <TextField
                                    fullWidth
                                    label="Quantity"
                                    type="number"
                                    value={med.quantity}
                                    onChange={(e) => handleMedicineChange(index, 'quantity', e.target.value)}
                                    variant="outlined"
                                    inputProps={{ min: 1 }}
                                    required
                                    sx={{
                                      '& .MuiOutlinedInput-root': {
                                        borderRadius: 2,
                                        '& fieldset': { borderColor: '#e2e8f0' },
                                      },
                                    }}
                                  />
                                </Grid>
                                <Grid item xs={12} sm={3}>
                                  <TextField
                                    fullWidth
                                    label="Price ($)"
                                    type="number"
                                    value={med.price}
                                    onChange={(e) => handleMedicineChange(index, 'price', e.target.value)}
                                    variant="outlined"
                                    inputProps={{ min: 0, step: 0.01 }}
                                    required
                                    sx={{
                                      '& .MuiOutlinedInput-root': {
                                        borderRadius: 2,
                                        '& fieldset': { borderColor: '#e2e8f0' },
                                      },
                                    }}
                                  />
                                </Grid>
                                <Grid item xs={12} sm={2}>
                                  <Box sx={{ display: 'flex', justifyContent: 'flex-end', alignItems: 'center', height: '100%' }}>
                                    {medicines.length > 1 && (
                                      <IconButton
                                        onClick={() => handleRemoveMedicine(index)}
                                        color="error"
                                        sx={{
                                          bgcolor: 'rgba(244, 67, 54, 0.1)',
                                          '&:hover': { bgcolor: 'rgba(244, 67, 54, 0.2)' },
                                        }}
                                      >
                                        <Delete />
                                      </IconButton>
                                    )}
                                  </Box>
                                </Grid>
                              </Grid>
                            </CardContent>
                          </Card>
                        ))}

                        <Button
                          variant="outlined"
                          onClick={handleAddMedicine}
                          startIcon={<Add />}
                          sx={{
                            mt: 2,
                            borderRadius: 2,
                            borderColor: '#1a365d',
                            color: '#1a365d',
                            '&:hover': {
                              borderColor: '#2a4365',
                              bgcolor: 'rgba(26, 54, 93, 0.05)',
                            },
                          }}
                          fullWidth
                        >
                          Add Medicine
                        </Button>
                      </Card>
                    </Grid>

                    <Grid item xs={12}>
                      <Card sx={{ borderRadius: 2, bgcolor: '#f8f9fa', p: 3, mb: 3 }}>
                        <Typography variant="h6" sx={{ fontWeight: 'bold', mb: 2 }}>
                          Order Summary
                        </Typography>
                        <List>
                          <ListItem>
                            <ListItemText primary={`Patient: ${patientSearchTerm || 'Not selected'}`} />
                          </ListItem>
                          {medicines.map((med, index) => (
                            <ListItem key={index}>
                              <ListItemText
                                primary={`Medicine ${index + 1}: ${med.name || 'Not selected'}`}
                                secondary={`Quantity: ${med.quantity} | Price: $${med.price.toFixed(2)} | Subtotal: $${(med.quantity * med.price).toFixed(2)}`}
                              />
                            </ListItem>
                          ))}
                          <ListItem>
                            <ListItemText
                              primary={`Total Amount: $${totalAmount.toFixed(2)}`}
                              primaryTypographyProps={{ fontWeight: 'bold', color: '#424242' }}
                            />
                          </ListItem>
                        </List>
                      </Card>
                    </Grid>

                    <Grid item xs={12}>
                      <Button
                        type="submit"
                        variant="contained"
                        fullWidth
                        sx={{
                          mt: 2,
                          borderRadius: 2,
                          bgcolor: '#1a365d',
                          '&:hover': { bgcolor: '#2a4365' },
                          py: 1.5,
                        }}
                        startIcon={loading ? <CircularProgress size={20} /> : <Send />}
                        disabled={loading}
                      >
                        {loading ? 'Creating...' : 'Create Order'}
                      </Button>
                    </Grid>
                  </Grid>
                </form>
              </Card>
            </motion.div>
          </Container>
        </Box>

        <Dialog open={confirmDialogOpen} onClose={() => setConfirmDialogOpen(false)}>
          <DialogTitle>Confirm Order</DialogTitle>
          <DialogContent>
            <Typography>Are you sure you want to submit this order?</Typography>
            <Box sx={{ mt: 2 }}>
              <Typography variant="subtitle2">Patient: {patientSearchTerm}</Typography>
              {medicines.map((med, index) => (
                <Typography key={index} variant="subtitle2">
                  Medicine {index + 1}: {med.name} (Qty: {med.quantity}, Price: ${med.price.toFixed(2)})
                </Typography>
              ))}
              <Typography variant="subtitle2">Total Amount: ${totalAmount.toFixed(2)}</Typography>
            </Box>
          </DialogContent>
          <DialogActions>
            <Button onClick={() => setConfirmDialogOpen(false)}>Cancel</Button>
            <Button onClick={confirmSubmit} color="primary" variant="contained">
              Confirm
            </Button>
          </DialogActions>
        </Dialog>
      </div>
    </div>
  );
};

export default PharmacyOrderForm;