import React, { useEffect, useState } from 'react';
import {
  Box,
  List,
  ListItemButton,
  ListItemIcon,
  ListItemText,
  Typography,
  Badge,
} from '@mui/material';
import {
  Dashboard,
  People,
  EventNote,
  Healing,
  Person,
  Description,
  Home,
  Login,
  Logout,
  Medication,
  Receipt,
  Assessment,
  CalendarToday,
  History,
  LocalPharmacy,
  Assignment,
  Schedule,
  NoteAdd,
} from '@mui/icons-material';
import { useAuth } from '../../context/AuthContext';
import { useNavigate } from 'react-router-dom';
import API from '../../api';
import { motion } from 'framer-motion';
const Sidebar = ({ userRole, onSelect, closeSidebar }) => {
  const { logout } = useAuth();
  const navigate = useNavigate();
  const [pendingCount, setPendingCount] = useState(0);
  useEffect(() => {
    if (userRole === 'DOCTOR') fetchDoctorPending();
    if (userRole === 'PHARMACY') fetchPharmacyStats();
  }, [userRole]);
  const fetchDoctorPending = async () => {
    try {
      const res = await API.get('/doctor/appointments', {
        params: { status: 'PENDING', page: 0, size: 100 },
      });
      const pending =
        res.data?.content?.filter((a) => a.status === 'PENDING').length || 0;
      setPendingCount(pending);
    } catch (err) {
      console.error('Failed to fetch doctor pending appointments', err);
    }
  };
  const fetchPharmacyStats = async () => {
    try {
      const res = await API.get('/pharmacy-orders', {
        params: { status: 'PROCESSING', page: 0, size: 100 },
      });
      const processing =
        res.data?.content?.filter((o) => o.status === 'PROCESSING').length || 0;
      setPendingCount(processing);
    } catch (err) {
      console.error('Failed to fetch pharmacy processing orders', err);
    }
  };
  const getMenuItems = () => {
    if (userRole === 'GUEST') {
      return [
        {
          text: 'Home',
          icon: <Home sx={{ color: '#ffffff' }} />,
          section: 'home',
        },
        {
          text: 'Login',
          icon: <Login sx={{ color: '#ffffff' }} />,
          path: '/login',
        },
      ];
    }
    switch (userRole) {
      case 'ADMIN':
        return [
          {
            text: 'Dashboard',
            icon: <Dashboard sx={{ color: '#ffffff' }} />,
            path: '/admin-dashboard',
          },          
          {
            text: 'Doctor ',
            icon: <People sx={{ color: '#ffffff' }} />,
            path: '/admin-dashboard/doctors',
          },
          {
            text: 'Patient ',
            icon: <Person sx={{ color: '#ffffff' }} />,
            path: '/admin-dashboard/patients',
          },
          {
            text: 'Pharmacy ',
            icon: <LocalPharmacy sx={{ color: '#ffffff' }} />,
            path: '/admin-dashboard/pharmacies',
          },
          {
            text: 'Appointment ',
            icon: <CalendarToday sx={{ color: '#ffffff' }} />,
            path: '/admin-dashboard/appointments',
          },
          {
            text: 'Medicine ',
            icon: <Medication sx={{ color: '#ffffff' }} />,
            path: '/admin-dashboard/medicines',
          },
          {
            text: 'Invoice ',
            icon: <Receipt sx={{ color: '#ffffff' }} />,
            path: '/admin-dashboard/invoices',
          },
          {
            text: 'Reports',
            icon: <Assessment sx={{ color: '#ffffff' }} />,
            path: '/admin-dashboard/reports',
          },
        ];
      case 'DOCTOR':
        return [
          {
            text: 'Dashboard',
            icon: <Dashboard sx={{ color: '#ffffff' }} />,
            path: '/doctor-dashboard',
          },
          {
            text: 'Appointments',
            icon: <EventNote sx={{ color: '#ffffff' }} />,
            path: '/doctor-dashboard/appointments',
            badge: pendingCount,
          },
          {
            text: 'Prescribe Medication',
            icon: <Healing sx={{ color: '#ffffff' }} />,
            path: '/doctor-dashboard/prescribe',
          },
          {
            text: 'Add Medical History',
            icon: <NoteAdd sx={{ color: '#ffffff' }} />,
            path: '/doctor-dashboard/add-medical-history',
          },
          {
            text: 'Patient History',
            icon: <History sx={{ color: '#ffffff' }} />,
            path: '/doctor-dashboard/patient-history',
          },
          {
            text: 'Set Availability',
            icon: <Schedule sx={{ color: '#ffffff' }} />,
            path: '/doctor-dashboard/availability',
          },
          {
            text: 'Profile',
            icon: <Person sx={{ color: '#ffffff' }} />,
            path: '/doctor-dashboard/profile',
          },
        ];
      case 'PATIENT':
        return [
          {
            text: 'Dashboard',
            icon: <Dashboard sx={{ color: '#ffffff' }} />,
            path: '/patient-dashboard',
          },
          {
            text: 'My Profile',
            icon: <Person sx={{ color: '#ffffff' }} />,
            path: '/patient-dashboard/profile',
          },
          {
            text: 'Appointments',
            icon: <EventNote sx={{ color: '#ffffff' }} />,
            path: '/patient-dashboard/appointments',
          },
          {
            text: 'Medical History',
            icon: <Description sx={{ color: '#ffffff' }} />,
            path: '/patient-dashboard/medical-history',
          },
          {
            text: 'Prescriptions',
            icon: <Healing sx={{ color: '#ffffff' }} />,
            path: '/patient-dashboard/prescriptions',
          },
          {
            text: 'Invoices',
            icon: <Receipt sx={{ color: '#ffffff' }} />,
            path: '/patient-dashboard/invoices',
          },
         
        ];
      case 'PHARMACY':
        return [
          {
            text: 'Dashboard',
            icon: <Dashboard sx={{ color: '#ffffff' }} />,
            path: '/pharmacy-dashboard',
          },
          {
            text: 'Orders',
            icon: <Assignment sx={{ color: '#ffffff' }} />,
            path: '/pharmacy-dashboard/orders',
            badge: pendingCount,
          },
          {
            text: 'New Order',
            icon: <NoteAdd sx={{ color: '#ffffff' }} />,
            path: '/pharmacy-dashboard/new-order',
          },
          {
            text: 'Invoice',
            icon: <Receipt sx={{ color: '#ffffff' }} />,
            path: '/pharmacy-dashboard/invoice/:orderId', // Changed from 'invoices' to 'invoice'
          },
        ];
      default:
        return [];
    }
  };
  const handleItemClick = (item) => {
    if (item.path) {
      navigate(item.path);
    } else if (item.section && onSelect) {
      onSelect(item.section);
    }
    if (closeSidebar) {
      closeSidebar();
    }
  };
  return (
    <Box
      sx={{
        width: 260,
        background: 'linear-gradient(135deg, #1a365d 0%, #2a4365 100%)',
        color: '#ffffff',
        minHeight: '100vh',
        p: 2,
        display: 'flex',
        flexDirection: 'column',
      }}
    >
      {/* Apollo HMS title */}
      <Box
        sx={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          py: 3,
          cursor: 'pointer',
          borderBottom: '1px solid #f5f7fa',
          mb: 2,
        }}
        onClick={() => navigate('/')}
      >
        <Typography variant="h5" sx={{ fontWeight: 'bold', color: '#f5f7fa' }}>
          Apollo HMS
        </Typography>
      </Box>
      {/* Sidebar Menu */}
      <List>
        {getMenuItems().map((item) => (
          <motion.div
            key={item.text}
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
          >
            <ListItemButton
              onClick={() => handleItemClick(item)}
              sx={{
                my: 0.5,
                borderRadius: 2,
                '&:hover': { bgcolor: '#2a4365' },
              }}
            >
              <ListItemIcon sx={{ color: '#ffffff' }}>
                {item.badge ? (
                  <Badge badgeContent={item.badge} color="error">
                    {item.icon}
                  </Badge>
                ) : (
                  item.icon
                )}
              </ListItemIcon>
              <ListItemText
                primary={item.text}
                primaryTypographyProps={{
                  color: '#ffffff',
                  fontSize: '0.9rem',
                }}
              />
            </ListItemButton>
          </motion.div>
        ))}
      </List>
      {/* Footer Section */}
      <Box sx={{ mt: 'auto' }}>
        {userRole !== 'GUEST' && (
          <List>
            <motion.div whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}>
              <ListItemButton
                onClick={logout}
                sx={{
                  bgcolor: '#d32f2f',
                  borderRadius: 2,
                  '&:hover': { bgcolor: '#b71c1c' },
                }}
              >
                <ListItemIcon sx={{ color: '#ffffff' }}>
                  <Logout />
                </ListItemIcon>
                <ListItemText
                  primary="Log Out"
                  primaryTypographyProps={{
                    color: '#ffffff',
                    fontSize: '0.9rem',
                  }}
                />
              </ListItemButton>
            </motion.div>
          </List>
        )}
      </Box>
    </Box>
  );
};
export default Sidebar;