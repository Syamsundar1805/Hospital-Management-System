import React, { useState, useEffect, useRef } from 'react';
import {
  Typography,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  Button,
  Box,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Grid,
  IconButton,
  Drawer,
  InputAdornment,
  TextField,
  CircularProgress,
  List,
  ListItem,
  ListItemText,
  AppBar,
  Toolbar,
  Container,
  Fab,
  Zoom,
  useScrollTrigger,
  Avatar,
  Card,
  CardContent
} from '@mui/material';
import { 
  Search, 
  Info, 
  CalendarToday, 
  Person, 
  Menu as MenuIcon,
  Close,
  ArrowUpward,
  MedicalInformation,
  Healing,
  Notes as NotesIcon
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

const PatientHistory = () => {
  const { user } = useAuth();
  const [patientId, setPatientId] = useState('');
  const [patientSearchTerm, setPatientSearchTerm] = useState('');
  const [patientSearchResults, setPatientSearchResults] = useState([]);
  const [searchingPatients, setSearchingPatients] = useState(false);
  const [medicalHistory, setMedicalHistory] = useState([]);
  const [loading, setLoading] = useState(false);
  const [selectedRecord, setSelectedRecord] = useState(null);
  const [detailDialogOpen, setDetailDialogOpen] = useState(false);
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
    fetchPatientHistory(patient.id);
  };

  const fetchPatientHistory = async (id) => {
    if (!id) return;
    
    setLoading(true);
    try {
      const response = await API.get(`/doctor/patient/${id}/history`);
      setMedicalHistory(response.data.content || []);
    } catch (error) {
      toast.error('Failed to fetch patient history');
    } finally {
      setLoading(false);
    }
  };

  const handleOpenDetails = (record) => {
    setSelectedRecord(record);
    setDetailDialogOpen(true);
  };

  const handleCloseDetails = () => {
    setDetailDialogOpen(false);
    setSelectedRecord(null);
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
              <TextField
                placeholder="Search patients by name..."
                value={patientSearchTerm}
                onChange={(e) => setPatientSearchTerm(e.target.value)}
                variant="outlined"
                size="small"
                sx={{ 
                  mr: 2,
                  width: 300,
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
                  endAdornment: (
                    <InputAdornment position="end">
                      {searchingPatients ? <CircularProgress size={20} /> : null}
                    </InputAdornment>
                  ),
                }}
              />
              <Avatar sx={{ bgcolor: 'rgba(255, 255, 255, 0.2)' }}>
                {doctorName.charAt(0).toUpperCase()}
              </Avatar>
            </Box>
          </Toolbar>
        </AppBar>
        
        {/* Patient Search Results Dropdown */}
        {patientSearchResults.length > 0 && (
          <Paper sx={{ 
            position: 'absolute', 
            top: '64px', 
            right: '20px', 
            width: '300px', 
            zIndex: 1000,
            maxHeight: 200,
            overflowY: 'auto',
            borderRadius: 2,
            boxShadow: '0 4px 12px rgba(0,0,0,0.15)'
          }}>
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
        
        {/* Main Content */}
        <Box id="back-to-top-anchor" className="py-8 px-4">
          <Container maxWidth="xl">
            <motion.div 
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5 }}
            >
              {patientId ? (
                <>
                  <Card sx={{ borderRadius: 2, boxShadow: '0 4px 12px rgba(0,0,0,0.1)', p: 3, mb: 3 }}>
                    <Box display="flex" alignItems="center">
                      <Avatar sx={{ bgcolor: '#1a365d', mr: 2 }}>
                        <Person />
                      </Avatar>
                      <Box>
                        <Typography variant="h5" sx={{ fontWeight: 'bold' }}>
                          Medical History for {patientSearchTerm}
                        </Typography>
                        <Typography variant="body2" color="text.secondary">
                          Showing all medical records
                        </Typography>
                      </Box>
                    </Box>
                  </Card>
                  
                  {loading ? (
                    <Box sx={{ display: 'flex', justifyContent: 'center', py: 4 }}>
                      <CircularProgress />
                    </Box>
                  ) : medicalHistory.length > 0 ? (
                    <TableContainer component={Paper} sx={{ borderRadius: 2, boxShadow: '0 4px 12px rgba(0,0,0,0.1)' }}>
                      <Table>
                        <TableHead sx={{ bgcolor: '#f5f5f5' }}>
                          <TableRow>
                            <TableCell>Date</TableCell>
                            <TableCell>Diagnosis</TableCell>
                            <TableCell>Treatment</TableCell>
                            <TableCell>Doctor</TableCell>
                            <TableCell>Actions</TableCell>
                          </TableRow>
                        </TableHead>
                        <TableBody>
                          {medicalHistory.map((record) => (
                            <TableRow key={record.id} hover>
                              <TableCell>
                                {moment(record.recordDate).format('MMM DD, YYYY')}
                              </TableCell>
                              <TableCell>
                                <Typography variant="body1" sx={{ fontWeight: 'bold' }}>
                                  {record.diagnosis}
                                </Typography>
                              </TableCell>
                              <TableCell>
                                {record.treatment || 'N/A'}
                              </TableCell>
                              <TableCell>
                                Dr. {record.doctorName || 'N/A'}
                              </TableCell>
                              <TableCell>
                                <IconButton onClick={() => handleOpenDetails(record)} sx={{ color: '#1a365d' }}>
                                  <Info />
                                </IconButton>
                              </TableCell>
                            </TableRow>
                          ))}
                        </TableBody>
                      </Table>
                    </TableContainer>
                  ) : (
                    <Card sx={{ p: 4, textAlign: 'center', borderRadius: 2, boxShadow: '0 4px 12px rgba(0,0,0,0.1)' }}>
                      <Typography variant="h6" color="text.secondary">
                        No medical history records found
                      </Typography>
                    </Card>
                  )}
                </>
              ) : (
                <Card sx={{ p: 6, textAlign: 'center', borderRadius: 2, boxShadow: '0 4px 12px rgba(0,0,0,0.1)' }}>
                  <Avatar sx={{ bgcolor: '#1a365d', width: 64, height: 64, margin: 'auto', mb: 2 }}>
                    <Person sx={{ fontSize: 32 }} />
                  </Avatar>
                  <Typography variant="h5" sx={{ fontWeight: 'bold', mb: 2 }}>
                    Patient Medical History
                  </Typography>
                  <Typography variant="body1" color="text.secondary" sx={{ mb: 3 }}>
                    Search for a patient in the search bar above to view their medical history
                  </Typography>
                </Card>
              )}
            </motion.div>
          </Container>
        </Box>
        
        {/* Medical Record Details Dialog */}
        <Dialog open={detailDialogOpen} onClose={handleCloseDetails} maxWidth="md" fullWidth>
          {selectedRecord && (
            <>
              <DialogTitle sx={{ bgcolor: '#f5f5f5', color: '#424242', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                Medical Record Details
                <IconButton onClick={handleCloseDetails}>
                  <Close />
                </IconButton>
              </DialogTitle>
              <DialogContent>
                <Grid container spacing={2} sx={{ mt: 1 }}>
                  <Grid item xs={12} md={6}>
                    <Typography variant="subtitle1" sx={{ fontWeight: 'bold', mb: 1 }}>
                      Record Information
                    </Typography>
                    <Box sx={{ display: 'flex', alignItems: 'center', mb: 1 }}>
                      <CalendarToday fontSize="small" sx={{ mr: 1, color: '#757575' }} />
                      <Typography variant="body1">
                        {moment(selectedRecord.recordDate).format('dddd, MMMM DD, YYYY')}
                      </Typography>
                    </Box>
                    <Box sx={{ display: 'flex', alignItems: 'center' }}>
                      <Person fontSize="small" sx={{ mr: 1, color: '#757575' }} />
                      <Typography variant="body1">
                        Dr. {selectedRecord.doctorName || 'Unknown'}
                      </Typography>
                    </Box>
                  </Grid>
                  
                  <Grid item xs={12}>
                    <Typography variant="subtitle1" sx={{ fontWeight: 'bold', mb: 1 }}>
                      Diagnosis
                    </Typography>
                    <Paper variant="outlined" sx={{ p: 2, bgcolor: '#fafafa', mb: 2 }}>
                      <Box display="flex" alignItems="center" mb={1}>
                        <MedicalInformation fontSize="small" sx={{ mr: 1, color: '#1a365d' }} />
                        <Typography variant="body1" sx={{ fontWeight: 'bold' }}>
                          {selectedRecord.diagnosis}
                        </Typography>
                      </Box>
                    </Paper>
                  </Grid>
                  
                  {selectedRecord.treatment && (
                    <Grid item xs={12}>
                      <Typography variant="subtitle1" sx={{ fontWeight: 'bold', mb: 1 }}>
                        Treatment
                      </Typography>
                      <Paper variant="outlined" sx={{ p: 2, bgcolor: '#fafafa', mb: 2 }}>
                        <Box display="flex" alignItems="center" mb={1}>
                          <Healing fontSize="small" sx={{ mr: 1, color: '#1a365d' }} />
                          <Typography variant="body1">
                            {selectedRecord.treatment}
                          </Typography>
                        </Box>
                      </Paper>
                    </Grid>
                  )}
                  
                  {selectedRecord.notes && (
                    <Grid item xs={12}>
                      <Typography variant="subtitle1" sx={{ fontWeight: 'bold', mb: 1 }}>
                        Notes
                      </Typography>
                      <Paper variant="outlined" sx={{ p: 2, bgcolor: '#fafafa' }}>
                        <Box display="flex" alignItems="flex-start" mb={1}>
                          <NotesIcon fontSize="small" sx={{ mr: 1, color: '#1a365d', mt: 0.2 }} />
                          <Typography variant="body1">
                            {selectedRecord.notes}
                          </Typography>
                        </Box>
                      </Paper>
                    </Grid>
                  )}
                </Grid>
              </DialogContent>
              <DialogActions sx={{ p: 3 }}>
                <Button onClick={handleCloseDetails} sx={{ borderRadius: 2 }}>
                  Close
                </Button>
              </DialogActions>
            </>
          )}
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

export default PatientHistory;