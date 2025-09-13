// src/components/layout/Header.js
import React, { useState } from 'react';
import {
  AppBar,
  Toolbar,
  Typography,
  Button,
  Box,
  IconButton,
  Menu,
  MenuItem,
  Avatar,
  Badge
} from '@mui/material';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import MenuIcon from '@mui/icons-material/Menu';
import {
  Home,
  Login,
  HowToReg,
  Logout,
  Notifications,
  Dashboard,
  MedicalServices,
  EventAvailable,
  LocalHospital,
  Person
} from '@mui/icons-material';
import { useAuth } from '../../context/AuthContext';

const Header = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [anchorEl, setAnchorEl] = useState(null);
  const [notificationEl, setNotificationEl] = useState(null);

  const navItems = [
    { text: 'Home', path: '/', icon: <Home /> },
    { text: 'Doctors', path: '/doctors', icon: <LocalHospital /> },
    { text: 'Services', path: '/services', icon: <MedicalServices /> },
    { text: 'Appointments', path: '/appointments', icon: <EventAvailable /> },
  ];

  if (user) {
    if (user.role === 'ADMIN') {
      navItems.push({ text: 'Admin Dashboard', path: '/admin-dashboard', icon: <Dashboard /> });
    } else if (user.role === 'DOCTOR') {
      navItems.push({ text: 'Doctor Dashboard', path: '/doctor-dashboard', icon: <Dashboard /> });
    } else if (user.role === 'PATIENT') {
      navItems.push({ text: 'Patient Dashboard', path: '/patient-dashboard', icon: <Dashboard /> });
    }
  }

  const handleMenuOpen = (e) => setAnchorEl(e.currentTarget);
  const handleMenuClose = () => setAnchorEl(null);
  const handleNotificationOpen = (e) => setNotificationEl(e.currentTarget);
  const handleNotificationClose = () => setNotificationEl(null);

  const handleLogout = () => {
    logout();
    handleMenuClose();
  };

  const isActive = (path) => location.pathname === path;

  return (
    <AppBar position="static">
      <Toolbar>
        {/* Logo */}
        <Typography
          variant="h6"
          component={Link}
          to="/"
          style={{ textDecoration: 'none', color: 'white', flexGrow: 1 }}
        >
          Apollo HMS
        </Typography>

        {/* Navigation Links */}
        {navItems.map((item) => (
          <Button
            key={item.text}
            color="inherit"
            component={Link}
            to={item.path}
            startIcon={item.icon}
            style={{
              backgroundColor: isActive(item.path) ? '#1565c0' : 'transparent',
              marginRight: 5,
            }}
          >
            {item.text}
          </Button>
        ))}

        {/* User Actions */}
        {user ? (
          <>
            <IconButton color="inherit" onClick={handleNotificationOpen}>
              <Badge badgeContent={3} color="error">
                <Notifications />
              </Badge>
            </IconButton>

            <IconButton color="inherit" onClick={handleMenuOpen}>
              <Avatar>{user.name ? user.name.charAt(0).toUpperCase() : 'U'}</Avatar>
            </IconButton>
          </>
        ) : (
          <>
            <Button
              color="inherit"
              component={Link}
              to="/login"
              startIcon={<Login />}
            >
              Login
            </Button>
            <Button
              color="inherit"
              component={Link}
              to="/register"
              startIcon={<HowToReg />}
            >
              Register
            </Button>
          </>
        )}
      </Toolbar>

      {/* User Menu */}
      <Menu anchorEl={anchorEl} open={Boolean(anchorEl)} onClose={handleMenuClose}>
        <MenuItem onClick={handleMenuClose}>
          <Person style={{ marginRight: 8 }} />
          {user?.name}
        </MenuItem>
        <MenuItem onClick={handleLogout}>
          <Logout style={{ marginRight: 8 }} />
          Logout
        </MenuItem>
      </Menu>

      {/* Notification Menu */}
      <Menu
        anchorEl={notificationEl}
        open={Boolean(notificationEl)}
        onClose={handleNotificationClose}
      >
        <MenuItem>Appointment Reminder</MenuItem>
        <MenuItem>Prescription Ready</MenuItem>
        <MenuItem>Test Results Available</MenuItem>
      </Menu>
    </AppBar>
  );
};

export default Header;
