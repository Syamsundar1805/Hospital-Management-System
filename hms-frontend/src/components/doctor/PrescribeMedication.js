import React, { useState, useEffect, useRef } from 'react';
import {
  Typography,
  TextField,
  Button,
  Paper,
  Grid,
  Card,
  CardContent,
  InputAdornment,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  List,
  ListItem,
  ListItemText,
  Divider,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  CircularProgress,
  Drawer,
  Box,
  IconButton,
  Chip,
  AppBar,
  Toolbar,
  Container,
  Fab,
  Zoom,
  useScrollTrigger,
  Avatar
} from '@mui/material';
import { 
  Add, Delete, Medication, Search, Send, Person, Menu as MenuIcon,
  ArrowUpward, Notes as NotesIcon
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

const PrescribeMedication = () => {
  const { user } = useAuth();
  const [patientId, setPatientId] = useState('');
  const [notes, setNotes] = useState('');
  const [medicines, setMedicines] = useState([{ name: '', dosage: '', frequency: '', duration: '' }]);
  const [patientSearchTerm, setPatientSearchTerm] = useState('');
  const [patientSearchResults, setPatientSearchResults] = useState([]);
  const [searchingPatients, setSearchingPatients] = useState(false);
  const [submitting, setSubmitting] = useState(false);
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
    } catch {
      toast.error('Failed to search patients');
    } finally {
      setSearchingPatients(false);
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

  const handlePatientSelect = (patient) => {
    setPatientId(patient.id);
    setPatientSearchTerm(patient.name);
    setPatientSearchResults([]);
  };

  const handleAddMedicine = () => {
    setMedicines([...medicines, { name: '', dosage: '', frequency: '', duration: '' }]);
  };

  const handleRemoveMedicine = (index) => {
    if (medicines.length === 1) return toast.error('At least one medicine is required');
    const newMeds = medicines.filter((_, i) => i !== index);
    setMedicines(newMeds);
  };

  const handleMedicineChange = (index, e) => {
    const { name, value } = e.target;
    const newMeds = [...medicines];
    newMeds[index][name] = value;
    setMedicines(newMeds);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!patientId || !notes.trim()) return toast.error('Patient and notes are required');
    
    // Validate all medicine fields
    const isValidMedicine = medicines.every(med => 
      med.name.trim() && med.dosage.trim() && med.frequency.trim() && med.duration.trim()
    );
    
    if (!isValidMedicine) {
      return toast.error('All medicine fields are required');
    }
    
    setConfirmDialogOpen(true);
  };

  const confirmSubmit = async () => {
    setSubmitting(true);
    try {
      const prescriptionData = {
        patientId,
        notes,
        medicines: medicines.map(med => ({
          name: med.name,
          dosage: med.dosage,
          frequency: med.frequency,
          duration: med.duration
        }))
      };
      
      await API.post('/doctor/prescription', prescriptionData);
      toast.success('Prescription added successfully');
      
      // Reset form
      setPatientId('');
      setPatientSearchTerm('');
      setNotes('');
      setMedicines([{ name: '', dosage: '', frequency: '', duration: '' }]);
    } catch (error) {
      toast.error('Failed to add prescription');
      console.error(error);
    } finally {
      setSubmitting(false);
      setConfirmDialogOpen(false);
    }
  };

  const toggleSidebar = () => setSidebarOpen(!sidebarOpen);
  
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
        
        {/* Main Content */}
        <Box id="back-to-top-anchor" className="py-8 px-4">
          <Container maxWidth="md">
            <motion.div 
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5 }}
            >
             
              <Card sx={{ borderRadius: 2, boxShadow: '0 4px 12px rgba(0,0,0,0.1)', p: 4 }}>
                <form onSubmit={handleSubmit}>
                  {/* Patient Information Section */}
                  <Box mb={4}>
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
                      label="Search Patient by Name"
                      value={patientSearchTerm}
                      onChange={(e) => setPatientSearchTerm(e.target.value)}
                      InputProps={{
                        startAdornment: (
                          <InputAdornment position="start">
                            <Search />
                          </InputAdornment>
                        ),
                        endAdornment: (
                          <InputAdornment position="end">
                            {searchingPatients ? <CircularProgress size={20} /> : <Search />}
                          </InputAdornment>
                        ),
                      }}
                      variant="outlined"
                      sx={{ mb: 2 }}
                    />
                    {patientSearchResults.length > 0 && (
                      <Paper sx={{ maxHeight: 150, overflowY: 'auto', mt: 1 }}>
                        <List>
                          {patientSearchResults.map((p) => (
                            <ListItem button key={p.id} onClick={() => handlePatientSelect(p)}>
                              <ListItemText 
                                primary={p.name} 
                                secondary={`Age: ${p.age || 'N/A'}`} 
                              />
                            </ListItem>
                          ))}
                        </List>
                      </Paper>
                    )}
                  </Box>
                  
                  {/* Prescription Notes Section */}
                  <Box mb={4}>
                    <Box display="flex" alignItems="center" mb={2}>
                      <Avatar sx={{ bgcolor: '#1a365d', mr: 2 }}>
                        <NotesIcon />
                      </Avatar>
                      <Typography variant="h6" sx={{ fontWeight: 'bold' }}>
                        Prescription Notes
                      </Typography>
                    </Box>
                    <TextField
                      fullWidth
                      multiline
                      rows={3}
                      label="Notes"
                      value={notes}
                      onChange={(e) => setNotes(e.target.value)}
                      variant="outlined"
                      required
                      placeholder="Enter diagnosis and additional notes..."
                    />
                  </Box>
                  
                  {/* Medicines Section */}
                  <Box mb={4}>
                    <Box display="flex" justifyContent="space-between" alignItems="center" mb={2}>
                      <Box display="flex" alignItems="center">
                        <Avatar sx={{ bgcolor: '#1a365d', mr: 2 }}>
                          <Medication />
                        </Avatar>
                        <Typography variant="h6" sx={{ fontWeight: 'bold' }}>
                          Medicines
                        </Typography>
                      </Box>
                      <Chip label={`${medicines.length} medicine(s)`} color="primary" />
                    </Box>
                    {medicines.map((med, index) => (
                      <Card key={index} sx={{ mb: 2, borderRadius: 2, border: '1px solid #e0e0e0' }}>
                        <CardContent>
                          <Typography variant="subtitle1" sx={{ fontWeight: 'bold', mb: 2 }}>
                            Medicine {index + 1}
                          </Typography>
                          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
                            <TextField
                              fullWidth
                              label="Medicine Name"
                              name="name"
                              value={med.name}
                              onChange={(e) => handleMedicineChange(index, e)}
                              variant="outlined"
                              required
                              placeholder="e.g., Paracetamol"
                            />
                            <TextField
                              fullWidth
                              label="Dosage"
                              name="dosage"
                              value={med.dosage}
                              onChange={(e) => handleMedicineChange(index, e)}
                              variant="outlined"
                              required
                              placeholder="e.g., 500mg"
                            />
                            <FormControl fullWidth required>
                              <InputLabel>Frequency</InputLabel>
                              <Select
                                name="frequency"
                                value={med.frequency}
                                onChange={(e) => handleMedicineChange(index, e)}
                              >
                                <MenuItem value="Once daily">Once daily</MenuItem>
                                <MenuItem value="Twice daily">Twice daily</MenuItem>
                                <MenuItem value="Thrice daily">Thrice daily</MenuItem>
                                <MenuItem value="Four times daily">Four times daily</MenuItem>
                                <MenuItem value="As needed">As needed</MenuItem>
                              </Select>
                            </FormControl>
                            <FormControl fullWidth required>
                              <InputLabel>Duration</InputLabel>
                              <Select
                                name="duration"
                                value={med.duration}
                                onChange={(e) => handleMedicineChange(index, e)}
                              >
                                <MenuItem value="3 days">3 days</MenuItem>
                                <MenuItem value="5 days">5 days</MenuItem>
                                <MenuItem value="7 days">7 days</MenuItem>
                                <MenuItem value="10 days">10 days</MenuItem>
                                <MenuItem value="14 days">14 days</MenuItem>
                                <MenuItem value="1 month">1 month</MenuItem>
                              </Select>
                            </FormControl>
                            {medicines.length > 1 && (
                              <Button
                                color="error"
                                onClick={() => handleRemoveMedicine(index)}
                                startIcon={<Delete />}
                                variant="outlined"
                                size="small"
                              >
                                Remove Medicine
                              </Button>
                            )}
                          </Box>
                        </CardContent>
                      </Card>
                    ))}
                    <Button
                      variant="outlined"
                      onClick={handleAddMedicine}
                      startIcon={<Add />}
                      sx={{ mt: 2, borderRadius: 2 }}
                      fullWidth
                    >
                      Add Another Medicine
                    </Button>
                  </Box>
                  
                  {/* Submit Button */}
                  <Button
                    type="submit"
                    variant="contained"
                    fullWidth
                    sx={{ 
                      mt: 2,
                      borderRadius: 2,
                      bgcolor: '#1a365d', 
                      '&:hover': { bgcolor: '#2a4365' },
                      py: 1.5
                    }}
                    startIcon={submitting ? <CircularProgress size={20} /> : <Send />}
                    disabled={submitting}
                  >
                    {submitting ? 'Submitting...' : 'Submit Prescription'}
                  </Button>
                </form>
              </Card>
            </motion.div>
          </Container>
        </Box>
        
        {/* Confirmation Dialog */}
        <Dialog open={confirmDialogOpen} onClose={() => setConfirmDialogOpen(false)}>
          <DialogTitle>Confirm Prescription</DialogTitle>
          <DialogContent>
            <Typography>Are you sure you want to submit this prescription?</Typography>
            <Box sx={{ mt: 2 }}>
              <Typography variant="subtitle2">Patient: {patientSearchTerm}</Typography>
              <Typography variant="subtitle2">Medicines: {medicines.length}</Typography>
            </Box>
          </DialogContent>
          <DialogActions>
            <Button onClick={() => setConfirmDialogOpen(false)}>Cancel</Button>
            <Button onClick={confirmSubmit} color="primary" variant="contained">
              Confirm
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

export default PrescribeMedication;