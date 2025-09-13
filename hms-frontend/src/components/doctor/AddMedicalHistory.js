import React, { useState, useEffect, useRef } from 'react';
import {
  Typography,
  TextField,
  Button,
  Paper,
  Grid,
  InputAdornment,
  List,
  ListItem,
  ListItemText,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  CircularProgress,
  Drawer,
  Box,
  IconButton,
  Card,
  CardContent,
  Avatar,
  AppBar,
  Toolbar,
  Container,
  Fab,
  Zoom,
  useScrollTrigger
} from '@mui/material';
import { 
  Search, Send, Person, Menu as MenuIcon, ArrowUpward, 
  CalendarToday, Notes as NotesIcon, Healing, MedicalInformation
} from '@mui/icons-material';
import API from '../../api';
import toast from 'react-hot-toast';
import Sidebar from '../../components/common/Sidebar';
import moment from 'moment';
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

const AddMedicalHistory = () => {
  const { user } = useAuth();
  const [patientId, setPatientId] = useState('');
  const [diagnosis, setDiagnosis] = useState('');
  const [treatment, setTreatment] = useState('');
  const [notes, setNotes] = useState('');
  const [recordDate, setRecordDate] = useState(moment().format('YYYY-MM-DD'));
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

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!patientId || !diagnosis.trim()) return toast.error('Patient and diagnosis are required');
    setConfirmDialogOpen(true);
  };

  const confirmSubmit = async () => {
    setSubmitting(true);
    try {
      const medicalHistoryData = {
        patientId,
        diagnosis,
        treatment,
        notes,
        recordDate: moment(recordDate).endOf('day').format("YYYY-MM-DDTHH:mm:ssZ")
      };
      
      await API.post('/doctor/medical-history', medicalHistoryData);
      toast.success('Medical history added successfully');
      
      // Reset form
      setPatientId('');
      setPatientSearchTerm('');
      setDiagnosis('');
      setTreatment('');
      setNotes('');
      setRecordDate(moment().format('YYYY-MM-DD'));
    } catch (error) {
      toast.error('Failed to add medical history');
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
                  {/* Patient Selection */}
                  <Card sx={{ borderRadius: 2, bgcolor: '#f8f9fa', p: 3, mb: 3 }}>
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
                  </Card>
                  
                  {/* Record Date */}
                  <Card sx={{ borderRadius: 2, bgcolor: '#f8f9fa', p: 3, mb: 3 }}>
                    <Box display="flex" alignItems="center" mb={2}>
                      <Avatar sx={{ bgcolor: '#1a365d', mr: 2 }}>
                        <CalendarToday />
                      </Avatar>
                      <Typography variant="h6" sx={{ fontWeight: 'bold' }}>
                        Record Date
                      </Typography>
                    </Box>
                    
                    <TextField
                      fullWidth
                      type="date"
                      value={recordDate}
                      onChange={(e) => setRecordDate(e.target.value)}
                      variant="outlined"
                      InputLabelProps={{ shrink: true }}
                    />
                  </Card>
                  
                  {/* Diagnosis */}
                  <Card sx={{ borderRadius: 2, bgcolor: '#f8f9fa', p: 3, mb: 3 }}>
                    <Box display="flex" alignItems="center" mb={2}>
                      <Avatar sx={{ bgcolor: '#1a365d', mr: 2 }}>
                        <MedicalInformation />
                      </Avatar>
                      <Typography variant="h6" sx={{ fontWeight: 'bold' }}>
                        Diagnosis
                      </Typography>
                    </Box>
                    
                    <TextField
                      fullWidth
                      multiline
                      rows={3}
                      label="Diagnosis"
                      value={diagnosis}
                      onChange={(e) => setDiagnosis(e.target.value)}
                      variant="outlined"
                      required
                      placeholder="Enter the diagnosis..."
                    />
                  </Card>
                  
                  {/* Treatment */}
                  <Card sx={{ borderRadius: 2, bgcolor: '#f8f9fa', p: 3, mb: 3 }}>
                    <Box display="flex" alignItems="center" mb={2}>
                      <Avatar sx={{ bgcolor: '#1a365d', mr: 2 }}>
                        <Healing />
                      </Avatar>
                      <Typography variant="h6" sx={{ fontWeight: 'bold' }}>
                        Treatment
                      </Typography>
                    </Box>
                    
                    <TextField
                      fullWidth
                      multiline
                      rows={3}
                      label="Treatment"
                      value={treatment}
                      onChange={(e) => setTreatment(e.target.value)}
                      variant="outlined"
                      placeholder="Enter the treatment plan..."
                    />
                  </Card>
                  
                  {/* Notes */}
                  <Card sx={{ borderRadius: 2, bgcolor: '#f8f9fa', p: 3, mb: 3 }}>
                    <Box display="flex" alignItems="center" mb={2}>
                      <Avatar sx={{ bgcolor: '#1a365d', mr: 2 }}>
                        <NotesIcon />
                      </Avatar>
                      <Typography variant="h6" sx={{ fontWeight: 'bold' }}>
                        Additional Notes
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
                      placeholder="Enter any additional notes..."
                    />
                  </Card>
                  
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
                    {submitting ? 'Submitting...' : 'Add Medical History'}
                  </Button>
                </form>
              </Card>
            </motion.div>
          </Container>
        </Box>
        
        {/* Confirmation Dialog */}
        <Dialog open={confirmDialogOpen} onClose={() => setConfirmDialogOpen(false)}>
          <DialogTitle>Confirm Medical History</DialogTitle>
          <DialogContent>
            <Typography>Are you sure you want to add this medical history record?</Typography>
            <Box sx={{ mt: 2 }}>
              <Typography variant="subtitle2">Patient: {patientSearchTerm}</Typography>
              <Typography variant="subtitle2">Diagnosis: {diagnosis}</Typography>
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

export default AddMedicalHistory;