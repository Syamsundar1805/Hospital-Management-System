import React, { useState, useEffect, useCallback, useRef } from "react";
import {
  Box,
  Typography,
  Container,
  Breadcrumbs,
  Link as MuiLink,
  Card,
  CardContent,
  Grid,
  Avatar,
  Button,
  IconButton,
  Tooltip,
  CircularProgress,
  Backdrop,
  Drawer,
  Divider,
  Stack,
  AppBar,
  Toolbar,
} from "@mui/material";
import {
  NavigateNext,
  Logout,
  Menu,
  ReceiptLong,
  Notifications,
  CalendarToday,
  Medication,
  History,
  Visibility,
} from "@mui/icons-material";
import { Link, useLocation, useNavigate } from "react-router-dom";
import Sidebar from "../../components/common/Sidebar";
import PatientProfile from "../../components/patient/PatientProfile";
import PatientAppointments from "../../components/patient/PatientAppointments";
import PatientMedicalHistory from "../../components/patient/PatientMedicalHistory";
import PatientPrescriptions from "../../components/patient/PatientPrescriptions";
import PatientInvoices from "../../components/patient/PatientInvoices";
import PatientNotifications from "../../components/patient/PatientNotifications";
import { useAuth } from "../../context/AuthContext";
import API from "../../api";
import moment from "moment";
import { motion } from 'framer-motion';

const grayCardSx = {
  width: "250px",
  height: "150px",
  bgcolor: "#f5f7fa",
  borderRadius: 3,
  boxShadow: "0 2px 10px rgba(0,0,0,0.06)",
  "&:hover": { boxShadow: "0 6px 16px rgba(0,0,0,0.10)" },
  cursor: "pointer",
  display: "flex",
  flexDirection: "column",
  justifyContent: "space-between",
};

const statTitleSx = { color: "#616161", fontWeight: 600, fontSize: '0.9rem' };
const statValueSx = { color: "#1a365d", fontWeight: 800, fontSize: '1.8rem' };

const PatientDashboard = () => {
  const [loading, setLoading] = useState(true);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [stats, setStats] = useState({
    pendingAppointments: 0,
    upcomingAppointments: 0,
    completedAppointments: 0,
    prescriptions: 0,
    medicalRecords: 0,
    invoicesUnpaid: 0,
    invoicesPaid: 0,
    unreadNotifications: 0,
  });

  const location = useLocation();
  const navigate = useNavigate();
  const { user, logout } = useAuth();
  const sidebarRef = useRef(null);

  const username = user?.email ? user.email.split('@')[0] : user?.name || 'User';

  const normalize = (data) =>
    data.map(appt => {
      const t = moment(appt.appointmentDateTime);
      if (appt.status === 'BOOKED') return { ...appt, status: 'PENDING' };
      if (appt.status === 'PENDING' && t.isBefore(moment())) return { ...appt, status: 'CANCELLED' };
      if (appt.status === 'CONFIRMED' && t.isBefore(moment())) return { ...appt, status: 'COMPLETED' };
      return appt;
    });

  const getActiveSectionFromPath = useCallback(() => {
    const path = location.pathname.toLowerCase();
    if (path.includes("/profile")) return "Profile";
    if (path.includes("/appointments")) return "Appointments";
    if (path.includes("/medical-history")) return "MedicalHistory";
    if (path.includes("/prescriptions")) return "Prescriptions";
    if (path.includes("/invoices")) return "Invoices";
    if (path.includes("/notifications")) return "Notifications";
    return null;
  }, [location.pathname]);

  const [activeSection, setActiveSection] = useState(getActiveSectionFromPath());

  useEffect(() => setActiveSection(getActiveSectionFromPath()), [getActiveSectionFromPath]);

  useEffect(() => {
    const load = async () => {
      try {
        setLoading(true);

        // Appointments
        const email = user?.email;
        if (!email) {
          console.warn("No email found for user. Cannot fetch appointments.");
          setStats((prev) => ({
            ...prev,
            pendingAppointments: 0,
            upcomingAppointments: 0,
            completedAppointments: 0,
          }));
        } else {
          const apptRes = await API.get(`/appointments/patient/email/${email}`);
          const appts = normalize(apptRes.data || []);
          const pendingAppointments = appts.filter(a => a.status === "PENDING").length;
          const upcomingAppointments = appts.filter(a => a.status === "CONFIRMED" && moment(a.appointmentDateTime).isAfter(moment())).length;
          const completedAppointments = appts.filter(a => a.status === "COMPLETED").length;

          setStats((prev) => ({
            ...prev,
            pendingAppointments,
            upcomingAppointments,
            completedAppointments,
          }));
        }

        // Prescriptions
        const presRes = await API.get("/patient/prescriptions", { params: { page: 0, size: 200 } });
        const prescriptions = presRes.data?.content || presRes.data || [];
        const prescriptionsCount = prescriptions.length;

        // Medical History
        const mhRes = await API.get("/patient/medical-history", { params: { page: 0, size: 200 } });
        const medicalRecords = (mhRes.data?.content || mhRes.data || []).length;

        // Invoices
        const invRes = await API.get("/invoice/my", { params: { page: 0, size: 200 } });
        const invoices = invRes.data?.content || invRes.data || [];
        const invoicesUnpaid = invoices.filter(i => (i.status || "").toUpperCase() !== "PAID").length;
        const invoicesPaid = invoices.filter(i => (i.status || "").toUpperCase() === "PAID").length;

        // Notifications
        const notiRes = await API.get("/notifications", { params: { page: 0, size: 200 } });
        const notifications = notiRes.data?.content || notiRes.data || [];
        const unreadNotifications = notifications.filter(n => !n.read).length;

        setStats((prev) => ({
          ...prev,
          pendingAppointments: stats.pendingAppointments,
          upcomingAppointments: stats.upcomingAppointments,
          completedAppointments: stats.completedAppointments,
          prescriptions: prescriptionsCount,
          medicalRecords,
          invoicesUnpaid,
          invoicesPaid,
          unreadNotifications,
        }));
      } catch (e) {
        console.error("Error loading dashboard data:", e);
      } finally {
        setLoading(false);
      }
    };
    load();
  }, [user]);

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
      Profile: "/patient-dashboard/profile",
      Appointments: "/patient-dashboard/appointments",
      MedicalHistory: "/patient-dashboard/medical-history",
      Prescriptions: "/patient-dashboard/prescriptions",
      Invoices: "/patient-dashboard/invoices",
      Notifications: "/patient-dashboard/notifications",
    };
    navigate(routes[section] || "/patient-dashboard");
    setSidebarOpen(false);
  };

  const toggleSidebar = () => setSidebarOpen(!sidebarOpen);
  const handleBookAppointment = () => navigate("/");

  const renderSection = () => {
    if (!activeSection) {
      const tiles = [
        {
          title: "Pending Appointments",
          value: stats.pendingAppointments,
          icon: <CalendarToday fontSize="small" sx={{ color: '#1a365d' }} />,
          route: "/patient-dashboard/appointments",
        },
        {
          title: "Upcoming Appointments",
          value: stats.upcomingAppointments,
          icon: <CalendarToday fontSize="small" sx={{ color: '#1a365d' }} />,
          route: "/patient-dashboard/appointments",
        },
        {
          title: "Total Visits",
          value: stats.completedAppointments,
          icon: <History fontSize="small" sx={{ color: '#1a365d' }} />,
          route: "/patient-dashboard/appointments",
        },
        {
          title: "Prescriptions",
          value: stats.prescriptions,
          icon: <Medication fontSize="small" sx={{ color: '#1a365d' }} />,
          route: "/patient-dashboard/prescriptions",
        },
        {
          title: "Medical Records",
          value: stats.medicalRecords,
          icon: <History fontSize="small" sx={{ color: '#1a365d' }} />,
          route: "/patient-dashboard/medical-history",
        },
        {
          title: "Unpaid Invoices",
          value: stats.invoicesUnpaid,
          icon: <ReceiptLong fontSize="small" sx={{ color: '#1a365d' }} />,
          route: "/patient-dashboard/invoices",
        },
        {
          title: "Paid Invoices",
          value: stats.invoicesPaid,
          icon: <ReceiptLong fontSize="small" sx={{ color: '#1a365d' }} />,
          route: "/patient-dashboard/invoices",
        },
       
      ];

      return (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
        >
          <Grid container spacing={3} justifyContent="center">
            {tiles.map((card, idx) => (
              <Grid item xs={12} sm={6} md={3} key={idx}>
                <motion.div whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}>
                  <Card sx={grayCardSx} onClick={() => navigate(card.route)}>
                    <CardContent sx={{ display: 'flex', flexDirection: 'column', height: '100%' }}>
                      <Box sx={{ flexGrow: 1 }}>
                        <Stack direction="row" spacing={1} alignItems="center" mb={1} color="#757575">
                          {card.icon}
                          <Typography sx={statTitleSx} variant="subtitle2">
                            {card.title}
                          </Typography>
                        </Stack>
                        <Typography sx={statValueSx} variant="h4">
                          {card.value}
                        </Typography>
                      </Box>
                      <Box sx={{ textAlign: 'right' }}>
                        <Tooltip title="View Details">
                          <IconButton onClick={() => navigate(card.route)} sx={{ color: '#1a365d' }}>
                            <Visibility />
                          </IconButton>
                        </Tooltip>
                      </Box>
                    </CardContent>
                  </Card>
                </motion.div>
              </Grid>
            ))}
          </Grid>
        </motion.div>
      );
    }

    switch (activeSection) {
      case "Profile":
        return <PatientProfile />;
      case "Appointments":
        return <PatientAppointments />;
      case "MedicalHistory":
        return <PatientMedicalHistory />;
      case "Prescriptions":
        return <PatientPrescriptions />;
      case "Invoices":
        return <PatientInvoices />;
      case "Notifications":
        return <PatientNotifications />;
      default:
        return null;
    }
  };

  const getSectionTitle = () => {
    switch (activeSection) {
      case "Profile": return "My Profile";
      case "Appointments": return "My Appointments";
      case "MedicalHistory": return "My Medical History";
      case "Prescriptions": return "My Prescriptions";
      case "Invoices": return "My Invoices";
      case "Notifications": return "Notifications";
      default: return "";
    }
  };

  return (
    <div className="flex min-h-screen" style={{ background: 'linear-gradient(135deg, #f5f7fa 0%, #e4e8f0 100%)' }}>
      <Drawer
        anchor="left"
        open={sidebarOpen}
        variant="persistent"
        sx={{ '& .MuiDrawer-paper': { width: 260, background: 'linear-gradient(135deg, #1a365d 0%, #2a4365 100%)', color: 'white' } }}
      >
        <div ref={sidebarRef}>
          <Sidebar userRole="PATIENT" onSelect={handleSectionSelect} />
        </div>
      </Drawer>

      <Box
        component="main"
        sx={{
          flexGrow: 1,
          transition: 'margin-left 0.3s',
          ml: sidebarOpen ? '260px' : '0',
        }}
        onClick={() => sidebarOpen && setSidebarOpen(false)}
      >
        <AppBar position="static" sx={{ background: 'linear-gradient(90deg, #1a365d 0%, #2a4365 100%)' }}>
          <Toolbar>
            <IconButton
              edge="start"
              color="inherit"
              aria-label="menu"
              onClick={toggleSidebar}
              sx={{ mr: 2 }}
            >
              <Menu />
            </IconButton>
            <Typography variant="h6" component="div" sx={{ flexGrow: 1, fontWeight: 'bold', color: '#f5f7fa' }}>
              Welcome, {user?.name || username}
            </Typography>
            <motion.div whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}>
              <Button
                onClick={handleBookAppointment}
                variant="contained"
                sx={{ 
                  ml: 2, 
                  bgcolor: '#ffffff', 
                  color: '#1a365d', 
                  '&:hover': { bgcolor: '#f5f7fa' },
                  borderRadius: 50,
                  fontWeight: 'bold',
                  fontSize: '0.8rem',
                }}
              >
                Book Appointment
              </Button>
            </motion.div>
            <Tooltip title="Logout">
              <motion.div whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}>
                <IconButton onClick={handleLogout} sx={{ color: '#ffffff', ml: 1 }}>
                  <Logout />
                </IconButton>
              </motion.div>
            </Tooltip>
          </Toolbar>
        </AppBar>

        <Container sx={{ py: 3 }}>
          <Backdrop open={loading} sx={{ color: "#fff", zIndex: (t) => t.zIndex.drawer + 1 }}>
            <CircularProgress color="inherit" />
          </Backdrop>

          {activeSection && (
            <Breadcrumbs separator={<NavigateNext fontSize="small" />} sx={{ mb: 2, color: "#757575" }}>
              <MuiLink component={Link} to="/patient-dashboard" underline="hover" color="#757575">
                Home
              </MuiLink>
              <Typography color="#424242">{getSectionTitle()}</Typography>
            </Breadcrumbs>
          )}

          <Box sx={{ py: 2 }}>{renderSection()}</Box>

          <Divider sx={{ mt: 4 }} />
          <Typography variant="body2" align="center" sx={{ mt: 2, color: "#9e9e9e" }}>
            © {new Date().getFullYear()} Apollo Hospital Management System
          </Typography>
        </Container>
      </Box>
    </div>
  );
};

export default PatientDashboard;