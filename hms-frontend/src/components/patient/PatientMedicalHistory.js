import React, { useState, useEffect, useCallback, useRef } from 'react';
import {
  Typography, Paper, Button, Dialog, DialogTitle, DialogContent, DialogActions,
  CircularProgress, Backdrop, IconButton, Accordion, AccordionSummary, AccordionDetails,
  List, ListItem, ListItemText, Tabs, Tab, Drawer, Chip, Box, Container, Grid,
  Card, CardHeader, CardContent, CardActions, AppBar, Toolbar, Avatar, Fab, Zoom,
  useScrollTrigger, Divider
} from '@mui/material';
import { Info, Close, ExpandMore, Menu as MenuIcon, CalendarToday, LocalHospital, Person, Add } from '@mui/icons-material';
import { useNavigate } from 'react-router-dom';
import moment from 'moment';
import API from '../../api';
import Sidebar from '../../components/common/Sidebar';
import { motion } from 'framer-motion';
import { useAuth } from '../../context/AuthContext';
import { ArrowUpward } from "@mui/icons-material";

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

const PatientMedicalHistory = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [history, setHistory] = useState([]);
  const [filteredHistory, setFilteredHistory] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedRecord, setSelectedRecord] = useState(null);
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
  // Enhance medical history with doctor names
  const enhanceHistoryWithDoctorNames = async (records) => {
    const enhanced = await Promise.all(
      records.map(async (record) => {
        if (record.doctorId) {
          const name = await fetchDoctorName(record.doctorId);
          return { ...record, doctorName: name };
        }
        return record;
      })
    );
    return enhanced;
  };

  const fetchMedicalHistory = async () => {
    setLoading(true);
    try {
      const response = await API.get('/patient/medical-history', { params: { page: 0, size: 200 } });
      const data = response.data?.content || response.data || [];
      const updated = data.map((r) => {
        const recordTime = moment(r.recordDate);
        const treatmentStatus = r.treatment ? 'COMPLETED' : (recordTime.isAfter(moment()) ? 'PENDING' : 'COMPLETED');
        return { ...r, treatmentStatus };
      });
      
      // Enhance with doctor names
      const withDoctorNames = await enhanceHistoryWithDoctorNames(updated);
      setHistory(withDoctorNames);
    } catch (error) {
      console.error('Error fetching medical history:', error);
    } finally {
      setLoading(false);
    }
  };

  const filterHistory = useCallback(() => {
    let result = [...history];
    const now = moment();
    if (tabValue === 1) {
      result = result.filter((r) => moment(r.recordDate).isAfter(now.clone().subtract(6, 'months')));
    } else if (tabValue === 2) {
      result = result.filter((r) => moment(r.recordDate).isAfter(now.clone().subtract(1, 'year')));
    } else if (tabValue === 3) {
      result = result.filter((r) => moment(r.recordDate).isBefore(now.clone().subtract(1, 'year')));
    }
    setFilteredHistory(result);
  }, [history, tabValue]);

  useEffect(() => {
    fetchMedicalHistory();
  }, []);

  useEffect(() => {
    filterHistory();
  }, [filterHistory]);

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

  const handleOpenDetails = (record) => {
    setSelectedRecord(record);
    setDetailDialogOpen(true);
  };

  const handleCloseDetails = () => {
    setDetailDialogOpen(false);
    setSelectedRecord(null);
  };

  const toggleSidebar = () => setSidebarOpen(!sidebarOpen);
  const handleSectionSelect = (section) => {
    if (section === 'home') navigate('/patient-dashboard');
    setSidebarOpen(false);
  };
  const handleBookAppointment = () => navigate('/');
  const username = user?.name || 'User';

  const getStatusColor = (status) => {
    switch (status) {
      case 'PENDING': return 'warning';
      case 'COMPLETED': return 'success';
      default: return 'default';
    }
  };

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
                          All Records
                        </Box>
                      }
                    />
                    <Tab
                      label={
                        <Box display="flex" alignItems="center">
                          <CalendarToday className="mr-2" />
                          Last 6 Months
                        </Box>
                      }
                    />
                    <Tab
                      label={
                        <Box display="flex" alignItems="center">
                          <CalendarToday className="mr-2" />
                          Last Year
                        </Box>
                      }
                    />
                    <Tab
                      label={
                        <Box display="flex" alignItems="center">
                          <CalendarToday className="mr-2" />
                          Older Records
                        </Box>
                      }
                    />
                  </Tabs>
                </CardContent>
              </Card>
              
              {/* Medical History Records */}
              {loading ? (
                <Box display="flex" justifyContent="center" alignItems="center" minHeight="300px">
                  <CircularProgress />
                </Box>
              ) : filteredHistory.length === 0 ? (
                <Card elevation={6} sx={{ borderRadius: 3, p: 6, textAlign: 'center' }}>
                  <Typography variant="h6" className="text-gray-600">
                    No medical records found in this category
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
                  {filteredHistory.map((record, idx) => (
                    <Grid item xs={12} md={6} lg={4} key={record.id || idx}>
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
                                {record.diagnosis || 'Medical Record'}
                              </Typography>
                            }
                            subheader={
                              <Box display="flex" alignItems="center" mt={1}>
                                <Chip
                                  label={record.treatmentStatus}
                                  color={getStatusColor(record.treatmentStatus)}
                                  size="small"
                                  sx={{ fontWeight: 'bold' }}
                                />
                              </Box>
                            }
                            action={
                              <Box display="flex">
                                <IconButton onClick={() => handleOpenDetails(record)}>
                                  <Info />
                                </IconButton>
                              </Box>
                            }
                          />
                          <Divider />
                          <CardContent>
                            <Box display="flex" alignItems="center" mb={2}>
                              <CalendarToday className="mr-2" style={{ color: '#1a365d' }} />
                              <Typography variant="body2">
                                {moment(record.recordDate).format('YYYY-MM-DD')}
                              </Typography>
                            </Box>
                            <Box display="flex" alignItems="center" mb={2}>
                              <Person className="mr-2" style={{ color: '#1a365d' }} />
                              {/* <Typography variant="body2" color="textSecondary">
                                Doctor: {record.doctor?.fullName || record.doctorName || 'Unknown'}
                              </Typography> */}
                               <Typography variant="body2">
                                        {record.doctorName || "Dr. " + record.doctorId || "N/A"}
                                </Typography>

                            </Box>
                            {record.treatment && (
                              <Box display="flex" alignItems="center" mb={2}>
                                <LocalHospital className="mr-2" style={{ color: '#1a365d' }} />
                                <Typography variant="body2">
                                  {record.treatment.substring(0, 50) + (record.treatment.length > 50 ? '...' : '')}
                                </Typography>
                              </Box>
                            )}
                            {record.notes && (
                              <Box display="flex" alignItems="center" mb={2}>
                                <LocalHospital className="mr-2" style={{ color: '#1a365d' }} />
                                <Typography variant="body2">
                                  {record.notes.substring(0, 50) + (record.notes.length > 50 ? '...' : '')}
                                </Typography>
                              </Box>
                            )}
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
          {selectedRecord && (
            <>
              <DialogTitle className="bg-blue-600 text-white">
                Medical Record Details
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
                    {moment(selectedRecord.recordDate).format('MMMM D, YYYY')}
                  </Typography>
                </Box>
                
                <Box display="flex" alignItems="center" mb={3}>
                  <Person className="mr-2" style={{ color: '#1a365d' }} />
                  <Typography variant="subtitle1" fontWeight="bold" color="#1a365d" sx={{ width: 180 }}>
                    Doctor:
                  </Typography>
                  {/* <Typography variant="body1">
                    {selectedRecord.doctorName || selectedRecord.doctorId || 'Unknown'}
                  </Typography> */}
                   <Typography variant="body2">
                        {selectedRecord.doctorName || "Dr. " + selectedRecord.doctorId || "N/A"}
                    </Typography>
                </Box>
                
                <Box display="flex" alignItems="center" mb={3}>
                  <LocalHospital className="mr-2" style={{ color: '#1a365d' }} />
                  <Typography variant="subtitle1" fontWeight="bold" color="#1a365d" sx={{ width: 180 }}>
                    Diagnosis:
                  </Typography>
                  <Typography variant="body1">
                    {selectedRecord.diagnosis || 'N/A'}
                  </Typography>
                </Box>
                
                <Box display="flex" alignItems="center" mb={3}>
                  <LocalHospital className="mr-2" style={{ color: '#1a365d' }} />
                  <Typography variant="subtitle1" fontWeight="bold" color="#1a365d" sx={{ width: 180 }}>
                    Treatment Status:
                  </Typography>
                  <Typography variant="body1">
                    {selectedRecord.treatmentStatus}
                  </Typography>
                </Box>
                
                {selectedRecord.treatment && (
                  <Box display="flex" alignItems="center" mb={3}>
                    <LocalHospital className="mr-2" style={{ color: '#1a365d' }} />
                    <Typography variant="subtitle1" fontWeight="bold" color="#1a365d" sx={{ width: 180 }}>
                      Treatment:
                    </Typography>
                    <Typography variant="body1">
                      {selectedRecord.treatment}
                    </Typography>
                  </Box>
                )}
                
                {selectedRecord.notes && (
                  <Box display="flex" alignItems="center" mb={3}>
                    <LocalHospital className="mr-2" style={{ color: '#1a365d' }} />
                    <Typography variant="subtitle1" fontWeight="bold" color="#1a365d" sx={{ width: 180 }}>
                      Doctor Notes:
                    </Typography>
                    <Typography variant="body1">
                      {selectedRecord.notes}
                    </Typography>
                  </Box>
                )}
                
                {selectedRecord.medications && selectedRecord.medications.length > 0 && (
                  <>
                    <Box display="flex" alignItems="center" mb={2}>
                      <LocalHospital className="mr-2" style={{ color: '#1a365d' }} />
                      <Typography variant="subtitle1" fontWeight="bold" color="#1a365d">
                        Medications ({selectedRecord.medications.length}):
                      </Typography>
                    </Box>
                    <Box ml={6}>
                      {selectedRecord.medications.map((med, idx) => (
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
                  onClick={handleCloseDetails}
                  sx={{ borderRadius: 50, color: '#1a365d' }}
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

export default PatientMedicalHistory;