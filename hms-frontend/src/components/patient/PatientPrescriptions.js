import React, { useState, useEffect, useCallback, useRef } from 'react';
import {
  Typography, Paper, Box, Chip, List, ListItem, ListItemText, Button, IconButton, Dialog, DialogTitle,
  DialogContent, DialogActions, CircularProgress, Backdrop, Tab, Tabs,
  Drawer, Card, CardHeader, CardContent, CardActions, AppBar, Toolbar, Divider,
  Avatar, Fab, Zoom, useScrollTrigger, Container, Grid
} from '@mui/material';
import { ExpandMore, Print, PictureAsPdf, Close, Menu as MenuIcon, CalendarToday, Person, LocalHospital, Add, Visibility } from '@mui/icons-material';
import moment from 'moment';
import { useNavigate } from 'react-router-dom';
import API from '../../api';
import Sidebar from '../../components/common/Sidebar';
import { motion } from 'framer-motion';
import { useAuth } from '../../context/AuthContext';
import { Info, ArrowUpward } from "@mui/icons-material";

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

const PatientPrescriptions = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [prescriptions, setPrescriptions] = useState([]);
  const [filteredPrescriptions, setFilteredPrescriptions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedPrescription, setSelectedPrescription] = useState(null);
  const [detailDialogOpen, setDetailDialogOpen] = useState(false);
  const [tabValue, setTabValue] = useState(0);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const sidebarRef = useRef(null);

  // Fetch doctor name by ID
  const fetchDoctorName = async (doctorId) => {
    try {
      const res = await API.get(`/doctor/${doctorId}`);
      return res.data?.name || "Unknown";
    } catch (e) {
      console.error("❌ Error fetching doctor name:", e);
      return "Unknown";
    }
  };

  // Enhance prescriptions with doctorName
  const enhancePrescriptionsWithDoctorNames = async (prescriptions) => {
    const enhanced = await Promise.all(
      prescriptions.map(async (prescription) => {
        if (prescription.doctorId) {
          const name = await fetchDoctorName(prescription.doctorId);
          return { ...prescription, doctorName: name };
        }
        return prescription;
      })
    );
    return enhanced;
  };

  const fetchPrescriptions = useCallback(async () => {
    setLoading(true);
    try {
      const response = await API.get('/patient/prescriptions', { params: { page: 0, size: 200 } });
      const prescriptionsData = response.data.content || response.data || [];
      const withDoctorNames = await enhancePrescriptionsWithDoctorNames(prescriptionsData);
      setPrescriptions(withDoctorNames);
    } catch (error) {
      console.error('Error fetching prescriptions:', error);
    } finally {
      setLoading(false);
    }
  }, []);

  const filterPrescriptions = useCallback(() => {
    let result = [...prescriptions];
    if (tabValue === 1) {
      result = result.filter(p => moment().diff(moment(p.createdDate), 'days') <= 30);
    } else if (tabValue === 2) {
      result = result.filter(p => moment().diff(moment(p.createdDate), 'days') > 30);
    }
    setFilteredPrescriptions(result);
  }, [prescriptions, tabValue]);

  useEffect(() => {
    fetchPrescriptions();
  }, [fetchPrescriptions]);

  useEffect(() => {
    filterPrescriptions();
  }, [filterPrescriptions]);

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

  const handleOpenDetails = (prescription) => {
    setSelectedPrescription(prescription);
    setDetailDialogOpen(true);
  };

  const handleCloseDetails = () => {
    setDetailDialogOpen(false);
    setSelectedPrescription(null);
  };

  const handlePrint = () => window.print();
  const handleExportPDF = () => alert('PDF export functionality would be implemented here');
  const toggleSidebar = () => setSidebarOpen(!sidebarOpen);
  const handleSectionSelect = (section) => {
    if (section === 'home') navigate('/patient-dashboard');
    setSidebarOpen(false);
  };
  const handleBookAppointment = () => navigate('/');

  const username = user?.name || 'User';
  const getStatusColor = (createdDate) => {
    const daysDiff = moment().diff(moment(createdDate), 'days');
    if (daysDiff <= 30) return 'success';
    else if (daysDiff <= 90) return 'warning';
    else return 'default';
  };

  const getStatusText = (createdDate) => {
    const daysDiff = moment().diff(moment(createdDate), 'days');
    if (daysDiff <= 30) return 'Active';
    else if (daysDiff <= 90) return 'Expiring Soon';
    else return 'Expired';
  };

  const medsOf = (p) => p.medicines || p.items || [];
  const activeCount = prescriptions.filter(p => moment().diff(moment(p.createdDate), 'days') <= 30).length;
  const expiredCount = prescriptions.filter(p => moment().diff(moment(p.createdDate), 'days') > 30).length;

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
          <Sidebar userRole="PATIENT" onSelect={handleSectionSelect} />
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
              Welcome, {username}
            </Typography>
            <Box display="flex" alignItems="center">
              <Button
                variant="contained"
                startIcon={<Add />}
                onClick={handleBookAppointment}
                sx={{ 
                  mr: 2,
                  bgcolor: 'rgba(255, 255, 255, 0.2)', 
                  '&:hover': { bgcolor: 'rgba(255, 255, 255, 0.3)' },
                  borderRadius: 50,
                  fontWeight: 'bold'
                }}
              >
                Book Appointment
              </Button>
              <Avatar sx={{ width: 32, height: 32, mr: 1, bgcolor: '#63b3ed' }}>
                {username.charAt(0).toUpperCase()}
              </Avatar>
            </Box>
          </Toolbar>
        </AppBar>
        
        {/* Main Content */}
        <Box id="back-to-top-anchor" className="py-8 px-4">
          <Container maxWidth="lg">
            <motion.div
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.7 }}
            >
              {/* Tabs */}
              <Card elevation={6} className="mb-8" sx={{ borderRadius: 3 }}>
                <CardContent sx={{ p: 0 }}>
                  <Tabs
                    value={tabValue}
                    onChange={(e, v) => setTabValue(v)}
                    variant="fullWidth"
                    sx={{
                      '& .MuiTab-root': {
                        fontWeight: 'bold',
                        py: 3,
                        '&.Mui-selected': { color: '#1a365d' },
                      },
                      '& .MuiTabs-indicator': {
                        backgroundColor: '#1a365d',
                      },
                    }}
                  >
                    <Tab
                      label={
                        <Box display="flex" alignItems="center">
                          <CalendarToday className="mr-2" />
                          All ({prescriptions.length})
                        </Box>
                      }
                    />
                    <Tab
                      label={
                        <Box display="flex" alignItems="center">
                          <CalendarToday className="mr-2" />
                          Active ({activeCount})
                        </Box>
                      }
                    />
                    <Tab
                      label={
                        <Box display="flex" alignItems="center">
                          <CalendarToday className="mr-2" />
                          Expired ({expiredCount})
                        </Box>
                      }
                    />
                  </Tabs>
                </CardContent>
              </Card>
              
              {/* Prescription Cards */}
              {loading ? (
                <Box display="flex" justifyContent="center" alignItems="center" minHeight="300px">
                  <CircularProgress />
                </Box>
              ) : filteredPrescriptions.length === 0 ? (
                <Card elevation={6} sx={{ borderRadius: 3, p: 6, textAlign: 'center' }}>
                  <Typography variant="h6" className="text-gray-600">
                    No prescriptions found in this category
                  </Typography>
                  <Button
                    variant="contained"
                    className="mt-4 bg-blue-600 hover:bg-blue-700"
                    onClick={handleBookAppointment}
                    sx={{ borderRadius: 50, fontWeight: 'bold' }}
                  >
                    Book an Appointment
                  </Button>
                </Card>
              ) : (
                <Grid container spacing={3}>
                  {filteredPrescriptions.map((p, idx) => (
                    <Grid item xs={12} md={6} lg={4} key={p.id || idx}>
                      <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.3, delay: idx * 0.1 }}
                        whileHover={{ y: -10 }}
                      >
                        <Card
                          elevation={6}
                          className="h-full"
                          sx={{
                            borderRadius: 3,
                            overflow: 'hidden',
                            transition: 'transform 0.3s, box-shadow 0.3s',
                            '&:hover': {
                              transform: 'translateY(-5px)',
                              boxShadow: '0 10px 20px rgba(0,0,0,0.1)',
                            },
                          }}
                        >
                          <CardHeader
                            title={
                              <Typography variant="h6" className="font-bold" style={{ color: '#1a365d' }}>
                                Prescription
                              </Typography>
                            }
                            subheader={
                              <Box display="flex" alignItems="center" mt={1}>
                                <Chip
                                  label={getStatusText(p.createdDate)}
                                  color={getStatusColor(p.createdDate)}
                                  size="small"
                                  sx={{ fontWeight: 'bold' }}
                                />
                              </Box>
                            }
                            action={
                              <Box display="flex">
                                <IconButton onClick={() => handleOpenDetails(p)}>
                                  <Visibility />
                                </IconButton>
                              </Box>
                            }
                          />
                          <Divider />
                          <CardContent>
                            <Box display="flex" alignItems="center" mb={2}>
                              <CalendarToday className="mr-2" style={{ color: '#1a365d' }} />
                              <Typography variant="body2">
                                {moment(p.createdDate).format('YYYY-MM-DD')}
                              </Typography>
                            </Box>
                            <Box display="flex" alignItems="center" mb={2}>
                              <Person className="mr-2" style={{ color: '#1a365d' }} />
                              <Typography variant="body2">
                                {p.doctorName || 'Unknown'}
                              </Typography>
                            </Box>
                            <Box display="flex" alignItems="center" mb={2}>
                              <LocalHospital className="mr-2" style={{ color: '#1a365d' }} />
                              <Typography variant="body2">
                                {medsOf(p).length} Medication{medsOf(p).length !== 1 ? 's' : ''}
                              </Typography>
                            </Box>
                          </CardContent>
                        </Card>
                      </motion.div>
                    </Grid>
                  ))}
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
        
        {/* Details Dialog */}
        <Dialog
          open={detailDialogOpen}
          onClose={handleCloseDetails}
          maxWidth="md"
          fullWidth
          PaperProps={{ sx: { borderRadius: 3 } }}
        >
          {selectedPrescription && (
            <>
              <DialogTitle className="bg-blue-600 text-white">
                Prescription Details
                <IconButton onClick={handleCloseDetails} sx={{ position: "absolute", right: 8, top: 8, color: 'white' }}>
                  <Close />
                </IconButton>
              </DialogTitle>
              <DialogContent dividers>
                <Box display="flex" alignItems="center" mb={3}>
                  <CalendarToday className="mr-2" style={{ color: '#1a365d' }} />
                  <Typography variant="subtitle1" fontWeight="bold" color="#1a365d" sx={{ width: 180 }}>
                    Date:
                  </Typography>
                  <Typography variant="body1">
                    {moment(selectedPrescription.createdDate).format('MMMM D, YYYY')}
                  </Typography>
                </Box>
                
                <Box display="flex" alignItems="center" mb={3}>
                  <LocalHospital className="mr-2" style={{ color: '#1a365d' }} />
                  <Typography variant="subtitle1" fontWeight="bold" color="#1a365d" sx={{ width: 180 }}>
                    Status:
                  </Typography>
                  <Typography variant="body1">
                    {getStatusText(selectedPrescription.createdDate)}
                  </Typography>
                </Box>
                
                <Box display="flex" alignItems="center" mb={3}>
                  <Person className="mr-2" style={{ color: '#1a365d' }} />
                  <Typography variant="subtitle1" fontWeight="bold" color="#1a365d" sx={{ width: 180 }}>
                    Doctor:
                  </Typography>
                  <Typography variant="body1">
                    {selectedPrescription.doctorName || 'Unknown'}
                  </Typography>
                </Box>
                
                <Box display="flex" alignItems="center" mb={3}>
                  <LocalHospital className="mr-2" style={{ color: '#1a365d' }} />
                  <Typography variant="subtitle1" fontWeight="bold" color="#1a365d" sx={{ width: 180 }}>
                    Notes:
                  </Typography>
                  <Typography variant="body1">
                    {selectedPrescription.notes || 'No notes provided'}
                  </Typography>
                </Box>
                
                {medsOf(selectedPrescription).length > 0 && (
                  <>
                    <Box display="flex" alignItems="center" mb={2}>
                      <LocalHospital className="mr-2" style={{ color: '#1a365d' }} />
                      <Typography variant="subtitle1" fontWeight="bold" color="#1a365d">
                        Medications ({medsOf(selectedPrescription).length}):
                      </Typography>
                    </Box>
                    <Box ml={6}>
                      {medsOf(selectedPrescription).map((med, idx) => (
                        <Box key={idx} mb={2}>
                          <Typography variant="body1" fontWeight="bold">
                            {med.name}
                          </Typography>
                          <Typography variant="body2" color="text.secondary">
                            {med.dosage} - {med.frequency} for {med.duration}
                          </Typography>
                        </Box>
                      ))}
                    </Box>
                  </>
                )}
              </DialogContent>
              <DialogActions>
                <Button
                  onClick={handlePrint}
                  startIcon={<Print />}
                  sx={{ color: '#1a365d' }}
                >
                  Print
                </Button>
                <Button
                  onClick={handleExportPDF}
                  startIcon={<PictureAsPdf />}
                  sx={{ color: '#1a365d' }}
                >
                  Export PDF
                </Button>
                <Button
                  onClick={handleCloseDetails}
                  sx={{ color: '#1a365d' }}
                >
                  Close
                </Button>
              </DialogActions>
            </>
          )}
        </Dialog>
        
        {/* Backdrop */}
        <Backdrop open={loading}>
          <CircularProgress color="inherit" />
        </Backdrop>
      </div>
    </div>
  );
};

export default PatientPrescriptions;