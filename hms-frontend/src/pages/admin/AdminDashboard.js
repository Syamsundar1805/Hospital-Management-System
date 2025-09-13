import React, { useState, useEffect, useCallback, useRef } from 'react';
import {
  Box,
  Typography,
  Container,
  Paper,
  Breadcrumbs,
  Link as MuiLink,
  Card,
  CardContent,
  Grid,
  Avatar,
  IconButton,
  Tooltip,
  CircularProgress,
  Backdrop,
  Drawer,
  Divider,
  AppBar,
  Toolbar,
  Fab,
  Zoom,
  useScrollTrigger,
  Chip,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Button
} from "@mui/material";
import Sidebar from "../../components/common/Sidebar";
import AdminProfile from "../../components/admin/AdminProfile";
import DoctorManagement from "../../components/admin/DoctorManagement";
import PatientManagement from "../../components/admin/PatientManagement";
import PharmacyManagement from "../../components/admin/PharmacyManagement";
import AppointmentManagement from "../../components/admin/AppointmentManagement";
import MedicineManagement from "../../components/admin/MedicineManagement";
import InvoiceManagement from "../../components/admin/InvoiceManagement";
import { Link, useLocation, useNavigate } from "react-router-dom";
import {
  NavigateNext,
  Person,
  People,
  LocalPharmacy,
  CalendarToday,
  Medication,
  Receipt,
  Logout,
  Menu,
  Visibility,
  ArrowUpward,
  FileDownload,
  LocalHospital,
  EventAvailable,
  MedicalServices,
  AttachMoney,
  Assignment,
  CheckCircle
} from "@mui/icons-material";
import { useAuth } from "../../context/AuthContext";
import API from "../../api";
import { motion } from "framer-motion";
import toast from 'react-hot-toast';
import moment from 'moment';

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

const AdminDashboard = () => {
  const [loading, setLoading] = useState(true);
  const [dashboardStats, setDashboardStats] = useState({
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
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const sidebarRef = useRef(null);
  const location = useLocation();
  const navigate = useNavigate();
  const { user, logout } = useAuth();

  const getActiveSectionFromPath = useCallback(() => {
    const path = location.pathname.toLowerCase();
    if (path.includes("/profile")) return "Profile";
    if (path.includes("/doctors")) return "Doctors";
    if (path.includes("/patients")) return "Patients";
    if (path.includes("/pharmacies")) return "Pharmacies";
    if (path.includes("/appointments")) return "Appointments";
    if (path.includes("/medicines")) return "Medicines";
    if (path.includes("/invoices")) return "Invoices";
    if (path.includes("/reports")) return "Reports";
    return null;
  }, [location.pathname]);

  const [activeSection, setActiveSection] = useState(getActiveSectionFromPath());

  useEffect(() => {
    setActiveSection(getActiveSectionFromPath());
  }, [location.pathname, getActiveSectionFromPath]);

  // ---- Fetch Dashboard Stats with robust key mapping ----
  useEffect(() => {
    const fetchDashboardStats = async () => {
      try {
        setLoading(true);
        const [statsRes, doctorRes, deptRes] = await Promise.all([
          API.get("/admin/reports/stats"),
          API.get("/admin/reports/doctors"),
          API.get("/admin/reports/departments")
        ]);
        const body = statsRes.data || {};
        const payload = body.data || body.stats || body;
        // helper to safely pick a number from multiple key candidates
        const pickNumber = (...keys) => {
          for (const k of keys) {
            if (payload && payload[k] != null) {
              const v = payload[k];
              const n = typeof v === 'number' ? v : Number(v);
              return Number.isFinite(n) ? n : 0;
            }
          }
          return 0;
        };
        const mappedStats = {
          totalDoctors: pickNumber('totalDoctors', 'doctors', 'doctorsCount', 'total_doctors'),
          totalPatients: pickNumber('totalPatients', 'patients', 'patientsCount', 'total_patients'),
          totalPharmacies: pickNumber('totalPharmacies', 'pharmacies', 'pharmaciesCount', 'total_pharmacies'),
          pendingAppointments: pickNumber('pendingAppointments', 'appointmentsPending', 'pending', 'pendingAppointmentsCount'),
          confirmedAppointments: pickNumber('confirmedAppointments', 'appointmentsConfirmed', 'confirmed', 'confirmedAppointmentsCount'),
          completedAppointments: pickNumber('completedAppointments', 'appointmentsCompleted', 'completed', 'completedAppointmentsCount'),
          cancelledAppointments: pickNumber('cancelledAppointments', 'appointmentsCancelled', 'cancelled', 'cancelledAppointmentsCount'),
          totalMedicines: pickNumber('totalMedicines', 'medicines', 'medicinesCount', 'total_medicines'),
          totalInvoices: pickNumber('totalInvoices', 'invoices', 'invoicesCount', 'total_invoices'),
          paidInvoices: pickNumber('paidInvoices', 'invoicesPaid', 'paid', 'paidInvoicesCount'),
          unpaidInvoices: pickNumber('unpaidInvoices', 'invoicesUnpaid', 'unpaid', 'unpaidInvoicesCount'),
        };
        setDashboardStats(mappedStats);
        setDoctorStats(doctorRes.data || []);
        setDepartmentStats(deptRes.data || []);
      } catch (error) {
        console.error("Error fetching dashboard stats:", error);
        toast.error('Failed to fetch hospital statistics.');
      } finally {
        setLoading(false);
      }
    };
    fetchDashboardStats();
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

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  const handleSectionSelect = (section) => {
    const routes = {
      Profile: "/admin-dashboard/profile",
      Doctors: "/admin-dashboard/doctors",
      Patients: "/admin-dashboard/patients",
      Pharmacies: "/admin-dashboard/pharmacies",
      Appointments: "/admin-dashboard/appointments",
      Medicines: "/admin-dashboard/medicines",
      Invoices: "/admin-dashboard/invoices",
      Reports: "/admin-dashboard/reports"
    };
    navigate(routes[section] || "/admin-dashboard");
    setSidebarOpen(false);
  };

  const toggleSidebar = () => setSidebarOpen(!sidebarOpen);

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

  const renderSection = () => {
    if (!activeSection) {
      return (
        <>
          {/* Motivational Section */}
          <Box sx={{ 
            background: 'linear-gradient(90deg, #1a365d 0%, #2a4365 100%)',
            py: 6,
            px: 4,
            color: 'white',
            textAlign: 'center'
          }}>
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.7 }}
            >
              <Typography variant="h4" sx={{ fontWeight: 'bold', mb: 2 }}>
                Welcome to Apollo Hospital Admin Portal
              </Typography>
              <Typography variant="h6" sx={{ maxWidth: '800px', mx: 'auto', lineHeight: 1.6 }}>
                Thank you for managing our hospital operations. Your leadership and oversight ensure the highest quality of care for our patients.
              </Typography>
            </motion.div>
          </Box>
          
          {/* Stats Cards */}
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
          >
            <Grid container spacing={3} sx={{ mb: 6, mt: 4 }}>
              <Grid item xs={12} sm={6} md={3}>
                <StatCard title="Total Doctors" value={dashboardStats.totalDoctors} icon={<People />} />
              </Grid>
              <Grid item xs={12} sm={6} md={3}>
                <StatCard title="Total Patients" value={dashboardStats.totalPatients} icon={<Person />} />
              </Grid>
             
            </Grid>
          </motion.div>
        </>
      );
    }
    
    if (activeSection === "Reports") {
      const statsData = [
        { title: 'Total Doctors', value: dashboardStats.totalDoctors, icon: <LocalHospital />, color: '#4caf50' },
        { title: 'Total Patients', value: dashboardStats.totalPatients, icon: <People />, color: '#2196f3' },
        { title: 'Pending Appointments', value: dashboardStats.pendingAppointments, icon: <EventAvailable />, color: '#f44336' },
      ];
      const appointmentStats = [
        { title: 'Pending Appointments', value: dashboardStats.pendingAppointments, color: 'warning' },
        { title: 'Confirmed Appointments', value: dashboardStats.confirmedAppointments, color: 'info' },
        { title: 'Completed Appointments', value: dashboardStats.completedAppointments, color: 'success' },
        { title: 'Cancelled Appointments', value: dashboardStats.cancelledAppointments, color: 'error' },
      ];
      const invoiceStats = [
        { title: 'Total Invoices', value: dashboardStats.totalInvoices, color: 'default' },
        { title: 'Paid Invoices', value: dashboardStats.paidInvoices, color: 'success' },
      ];
      
      return (
        <>
          <Grid container spacing={3} sx={{ mb: 3 }}>
            {statsData.map((stat, i) => (
              <Grid item xs={12} sm={6} md={4} lg={2} key={i}>
                <Card sx={{ borderRadius: 2, boxShadow: '0 4px 12px rgba(0,0,0,0.1)' }}>
                  <CardContent sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <Box>
                      <Typography variant="subtitle1">{stat.title}</Typography>
                      <Typography variant="h4" sx={{ fontWeight: 'bold' }}>{stat.value}</Typography>
                    </Box>
                    <Avatar sx={{ bgcolor: stat.color }}>
                      {stat.icon}
                    </Avatar>
                  </CardContent>
                </Card>
              </Grid>
            ))}
          </Grid>
          
          <Grid container spacing={3} sx={{ mb: 3 }}>
            <Grid item xs={12} md={6}>
              <Card sx={{ borderRadius: 2, boxShadow: '0 4px 12px rgba(0,0,0,0.1)' }}>
                <CardContent>
                  <Typography variant="h6" sx={{ fontWeight: 'bold', mb: 2 }}>
                    Appointment Statistics
                  </Typography>
                  <Grid container spacing={2}>
                    {appointmentStats.map((stat, i) => (
                      <Grid item xs={6} key={i}>
                        <Paper variant="outlined" sx={{ p: 2, textAlign: 'center' }}>
                          <Typography variant="h5" sx={{ fontWeight: 'bold' }}>
                            {stat.value}
                          </Typography>
                          <Typography variant="body2">
                            {stat.title}
                          </Typography>
                          <Chip 
                            label={stat.value} 
                            size="small" 
                            color={stat.color}
                            sx={{ mt: 1 }}
                          />
                        </Paper>
                      </Grid>
                    ))}
                  </Grid>
                </CardContent>
              </Card>
            </Grid>
            
            <Grid item xs={12} md={6}>
              <Card sx={{ borderRadius: 2, boxShadow: '0 4px 12px rgba(0,0,0,0.1)' }}>
                <CardContent>
                  <Typography variant="h6" sx={{ fontWeight: 'bold', mb: 2 }}>
                    Invoice Statistics
                  </Typography>
                  <Grid container spacing={2}>
                    {invoiceStats.map((stat, i) => (
                      <Grid item xs={6} key={i}>
                        <Paper variant="outlined" sx={{ p: 2, textAlign: 'center' }}>
                          <Typography variant="h5" sx={{ fontWeight: 'bold' }}>
                            {stat.value}
                          </Typography>
                          <Typography variant="body2">
                            {stat.title}
                          </Typography>
                          <Chip 
                            label={stat.value} 
                            size="small" 
                            color={stat.color}
                            sx={{ mt: 1 }}
                          />
                        </Paper>
                      </Grid>
                    ))}
                  </Grid>
                </CardContent>
              </Card>
            </Grid>
          </Grid>
          
          <Grid container spacing={3} sx={{ mb: 3 }}>
            <Grid item xs={12} md={6}>
              <Card sx={{ borderRadius: 2, boxShadow: '0 4px 12px rgba(0,0,0,0.1)' }}>
                <CardContent>
                  <Typography variant="h6" sx={{ fontWeight: 'bold', mb: 2 }}>
                    Doctor Performance
                  </Typography>
                  {doctorStats.length > 0 ? (
                    <TableContainer>
                      <Table size="small">
                        <TableHead>
                          <TableRow>
                            <TableCell>Doctor</TableCell>
                            <TableCell>Specialization</TableCell>
                            <TableCell>Appointments</TableCell>
                            <TableCell>Completed</TableCell>
                          </TableRow>
                        </TableHead>
                        <TableBody>
                          {doctorStats.map((doctor, index) => (
                            <TableRow key={index}>
                              <TableCell>Dr. {doctor.name}</TableCell>
                              <TableCell>{doctor.specialization}</TableCell>
                              <TableCell>{doctor.totalAppointments}</TableCell>
                              <TableCell>{doctor.completedAppointments}</TableCell>
                            </TableRow>
                          ))}
                        </TableBody>
                      </Table>
                    </TableContainer>
                  ) : (
                    <Typography variant="body2" color="text.secondary" textAlign="center" py={2}>
                      No doctor statistics available
                    </Typography>
                  )}
                </CardContent>
              </Card>
            </Grid>
            
            <Grid item xs={12} md={6}>
              <Card sx={{ borderRadius: 2, boxShadow: '0 4px 12px rgba(0,0,0,0.1)' }}>
                <CardContent>
                  <Typography variant="h6" sx={{ fontWeight: 'bold', mb: 2 }}>
                    Department Statistics
                  </Typography>
                  {departmentStats.length > 0 ? (
                    <TableContainer>
                      <Table size="small">
                        <TableHead>
                          <TableRow>
                            <TableCell>Department</TableCell>
                            <TableCell>Appointments</TableCell>
                            <TableCell>Completed</TableCell>
                            <TableCell>Completion Rate</TableCell>
                          </TableRow>
                        </TableHead>
                        <TableBody>
                          {departmentStats.map((dept, index) => (
                            <TableRow key={index}>
                              <TableCell>{dept.name}</TableCell>
                              <TableCell>{dept.totalAppointments}</TableCell>
                              <TableCell>{dept.completedAppointments}</TableCell>
                              <TableCell>
                                {dept.totalAppointments > 0 
                                  ? `${Math.round((dept.completedAppointments / dept.totalAppointments) * 100)}%` 
                                  : '0%'}
                              </TableCell>
                            </TableRow>
                          ))}
                        </TableBody>
                      </Table>
                    </TableContainer>
                  ) : (
                    <Typography variant="body2" color="text.secondary" textAlign="center" py={2}>
                      No department statistics available
                    </Typography>
                  )}
                </CardContent>
              </Card>
            </Grid>
          </Grid>
          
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
      );
    }
    
    switch (activeSection) {
      case "Profile": return <AdminProfile />;
      case "Doctors": return <DoctorManagement />;
      case "Patients": return <PatientManagement />;
      case "Pharmacies": return <PharmacyManagement />;
      case "Appointments": return <AppointmentManagement />;
      case "Medicines": return <MedicineManagement />;
      case "Invoices": return <InvoiceManagement />;
      default: return null;
    }
  };

  const getSectionTitle = () => {
    switch (activeSection) {
      case "Profile": return "Admin Profile";
      case "Doctors": return "Doctor Management";
      case "Patients": return "Patient Management";
      case "Pharmacies": return "Pharmacy Management";
      case "Appointments": return "Appointment Management";
      case "Medicines": return "Medicine Management";
      case "Invoices": return "Invoice Management";
      case "Reports": return "Hospital Reports & Statistics";
      default: return "";
    }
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
            onSelect={handleSectionSelect}
            closeSidebar={() => setSidebarOpen(false)}
          />
        </div>
      </Drawer>
      
      {/* Main Content */}
      <div
        className={`flex-1 transition-all duration-300 ${sidebarOpen ? 'ml-64' : 'ml-0'}`}
        onClick={() => sidebarOpen && setSidebarOpen(false)}
      >
        {/* Header */}
        <AppBar position="static" className="shadow-lg" style={{ background: 'linear-gradient(90deg, #1a365d 0%, #2a4365 100%)' }}>
          <Toolbar>
            <IconButton
              edge="start"
              color="inherit"
              aria-label="menu"
              onClick={toggleSidebar}
              className="mr-2"
            >
              <Menu />
            </IconButton>
            <Typography variant="h6" component="div" sx={{ flexGrow: 1, fontWeight: 'bold' }}>
              Welcome, {username}
            </Typography>
            <Box display="flex" alignItems="center">
              <Avatar sx={{ width: 32, height: 32, mr: 1, bgcolor: '#63b3ed' }}>
                {username.charAt(0).toUpperCase()}
              </Avatar>
              <Tooltip title="Logout">
                <IconButton onClick={handleLogout} sx={{ color: 'inherit' }}>
                  <Logout />
                </IconButton>
              </Tooltip>
            </Box>
          </Toolbar>
        </AppBar>
        
        {/* Main Content */}
        <Box id="back-to-top-anchor" className="py-8 px-4">
          <Container maxWidth="xl">
            <Backdrop open={loading} sx={{ color: '#fff', zIndex: (theme) => theme.zIndex.drawer + 1 }}>
              <CircularProgress color="inherit" />
            </Backdrop>
            
            {activeSection && (
              <Breadcrumbs
                separator={<NavigateNext fontSize="small" />}
                sx={{ mb: 3, color: '#9e9e9e' }}
              >
                <MuiLink
                  component={Link}
                  to="/admin-dashboard"
                  underline="hover"
                  sx={{ color: '#757575' }}
                >
                  Dashboard
                </MuiLink>
                <Typography sx={{ color: '#424242', fontWeight: 'bold' }}>
                  {getSectionTitle()}
                </Typography>
              </Breadcrumbs>
            )}
            
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5 }}
            >
              {renderSection()}
            </motion.div>
            
            <Divider sx={{ my: 3 }} />
            <Typography variant="body2" align="center" sx={{ color: '#9e9e9e' }}>
              © {new Date().getFullYear()} Apollo Hospital Management System
            </Typography>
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

export default AdminDashboard;