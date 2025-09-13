import React, { useState, useEffect, useRef } from 'react';
import {
  Typography,
  Paper,
  Grid,
  Card,
  CardContent,
  Button,
  Box,
  Chip,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  CircularProgress,
  Avatar,
  AppBar,
  Toolbar,
  Container,
  Drawer,
  Fab,
  Zoom,
  useScrollTrigger,
  IconButton
} from '@mui/material';
import { 
  FileDownload, 
  People, 
  LocalHospital, 
  EventAvailable, 
  MedicalServices,
  AttachMoney,
  Menu as MenuIcon,
  ArrowUpward,
  Assignment,
  CheckCircle
} from '@mui/icons-material';
import API from '../../api';
import toast from 'react-hot-toast';
import moment from 'moment';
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

const HospitalReports = () => {
  const { user } = useAuth();
  const [stats, setStats] = useState({
    totalDoctors: 0,
    totalPatients: 0,
    totalPharmacies: 0,
    pendingAppointments: 0,
    confirmedAppointments: 0,
    completedAppointments: 0,
    cancelledAppointments: 0,
    totalMedicines: 0,
    totalInvoices: 0,
    paidInvoices: 0,
    unpaidInvoices: 0
  });
  const [doctorStats, setDoctorStats] = useState([]);
  const [departmentStats, setDepartmentStats] = useState([]);
  const [loading, setLoading] = useState(true);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const sidebarRef = useRef(null);

  useEffect(() => {
    const fetchStats = async () => {
      setLoading(true);
      try {
        const [statsRes, doctorRes, deptRes] = await Promise.all([
          API.get('/admin/reports/stats'),
          API.get('/admin/reports/doctors'),
          API.get('/admin/reports/departments')
        ]);
        
        setStats(statsRes.data);
        setDoctorStats(doctorRes.data || []);
        setDepartmentStats(deptRes.data || []);
      } catch (error) {
        toast.error('Failed to fetch hospital statistics.');
      } finally {
        setLoading(false);
      }
    };
    
    fetchStats();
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

  const handleDownloadReport = async (type) => {
    try {
      const res = await API.get(`/admin/reports/${type}`, { responseType: 'blob' });
      const url = window.URL.createObjectURL(new Blob([res.data], { type: res.headers['content-type'] }));
      const link = document.createElement('a');
      link.href = url;
      link.download = `hospital_report_${moment().format('YYYYMMDD')}.${type}`;
      link.click();
      toast.success(`${type.toUpperCase()} report downloaded successfully!`);
    } catch (error) {
      toast.error(`Failed to download ${type} report.`);
    }
  };

  const toggleSidebar = () => {
    setSidebarOpen(!sidebarOpen);
  };

  const StatCard = ({ title, value, icon }) => (
    <Card sx={{ 
      height: '150px', 
      width: '250px',
      borderRadius: 2, 
      boxShadow: '0 4px 12px rgba(0,0,0,0.1)',
      transition: 'transform 0.3s, box-shadow 0.3s',
      '&:hover': {
        transform: 'translateY(-5px)',
        boxShadow: '0 8px 16px rgba(0,0,0,0.15)'
      }
    }}>
      <CardContent>
        <Box display="flex" justifyContent="space-between" alignItems="center">
          <Box>
            <Typography variant="body2" color="textSecondary">{title}</Typography>
            <Typography variant="h5" sx={{ fontWeight: 'bold' }}>{value}</Typography>
          </Box>
          <Avatar sx={{ bgcolor: '#1a365d' }}>
            {icon}
          </Avatar>
        </Box>
      </CardContent>
    </Card>
  );

  const statsData = [
    { title: 'Total Doctors', value: stats.totalDoctors, icon: <LocalHospital /> },
    { title: 'Total Patients', value: stats.totalPatients, icon: <People /> },
    { title: 'Pending Appointments', value: stats.pendingAppointments, icon: <EventAvailable /> },
  ];

  const appointmentStats = [
    { title: 'Pending Appointments', value: stats.pendingAppointments, color: 'warning' },
    { title: 'Confirmed Appointments', value: stats.confirmedAppointments, color: 'info' },
    { title: 'Completed Appointments', value: stats.completedAppointments, color: 'success' },
    { title: 'Cancelled Appointments', value: stats.cancelledAppointments, color: 'error' },
  ];

  const invoiceStats = [
    { title: 'Total Invoices', value: stats.totalInvoices, color: 'default' },
    { title: 'Paid Invoices', value: stats.paidInvoices, color: 'success' },
    { title: 'Unpaid Invoices', value: stats.unpaidInvoices, color: 'error' },
  ];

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
              Hospital Reports & Statistics
            </Typography>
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
                <Box sx={{ display: 'flex', justifyContent: 'center', py: 8 }}>
                  <CircularProgress />
                </Box>
              ) : (
                <>
                  {/* Stats Cards with fixed dimensions */}
                  <Grid container spacing={3} sx={{ mb: 6 }}>
                    {statsData.map((stat, i) => (
                      <Grid item key={i}>
                        <StatCard 
                          title={stat.title} 
                          value={stat.value} 
                          icon={stat.icon} 
                        />
                      </Grid>
                    ))}
                  </Grid>
                  
                  {/* Appointment Statistics - Full Width */}
                  <Card sx={{ borderRadius: 2, boxShadow: '0 4px 12px rgba(0,0,0,0.1)', mb: 4 }}>
                    <CardContent>
                      <Typography variant="h6" sx={{ fontWeight: 'bold', mb: 2 }}>
                        Appointment Statistics
                      </Typography>
                      <Grid container spacing={2}>
                        {appointmentStats.map((stat, i) => (
                          <Grid item xs={12} sm={6} md={3} key={i}>
                            <Paper variant="outlined" sx={{ p: 3, textAlign: 'center', height: '100%' }}>
                              <Typography variant="h4" sx={{ fontWeight: 'bold' }}>
                                {stat.value}
                              </Typography>
                              <Typography variant="body1" sx={{ mt: 1 }}>
                                {stat.title}
                              </Typography>
                              <Chip 
                                label={stat.value} 
                                size="small" 
                                color={stat.color}
                                sx={{ mt: 2 }}
                              />
                            </Paper>
                          </Grid>
                        ))}
                      </Grid>
                    </CardContent>
                  </Card>
                  
                  {/* Invoice Statistics - Full Width */}
                  <Card sx={{ borderRadius: 2, boxShadow: '0 4px 12px rgba(0,0,0,0.1)', mb: 4 }}>
                    <CardContent>
                      <Typography variant="h6" sx={{ fontWeight: 'bold', mb: 2 }}>
                        Invoice Statistics
                      </Typography>
                      <Grid container spacing={2}>
                        {invoiceStats.map((stat, i) => (
                          <Grid item xs={12} sm={4} key={i}>
                            <Paper variant="outlined" sx={{ p: 3, textAlign: 'center', height: '100%' }}>
                              <Typography variant="h4" sx={{ fontWeight: 'bold' }}>
                                {stat.value}
                              </Typography>
                              <Typography variant="body1" sx={{ mt: 1 }}>
                                {stat.title}
                              </Typography>
                              <Chip 
                                label={stat.value} 
                                size="small" 
                                color={stat.color}
                                sx={{ mt: 2 }}
                              />
                            </Paper>
                          </Grid>
                        ))}
                      </Grid>
                    </CardContent>
                  </Card>
                  
                  {/* Download Reports */}
                  <Card sx={{ borderRadius: 2, boxShadow: '0 4px 12px rgba(0,0,0,0.1)' }}>
                    <CardContent>
                      <Typography variant="h6" sx={{ fontWeight: 'bold', mb: 2 }}>
                        Download Reports
                      </Typography>
                      <Box sx={{ display: 'flex', gap: 2 }}>
                        <Button 
                          variant="contained" 
                          startIcon={<FileDownload />} 
                          onClick={() => handleDownloadReport('excel')}
                          sx={{ 
                            borderRadius: 2,
                            bgcolor: '#1a365d', 
                            '&:hover': { bgcolor: '#2a4365' }
                          }}
                        >
                          Download Excel Report
                        </Button>
                        <Button 
                          variant="contained" 
                          startIcon={<FileDownload />} 
                          onClick={() => handleDownloadReport('pdf')}
                          sx={{ 
                            borderRadius: 2,
                            bgcolor: '#1a365d', 
                            '&:hover': { bgcolor: '#2a4365' }
                          }}
                        >
                          Download PDF Report
                        </Button>
                      </Box>
                    </CardContent>
                  </Card>
                </>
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
      </div>
    </div>
  );
};

export default HospitalReports;