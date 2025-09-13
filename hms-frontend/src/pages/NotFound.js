// src/pages/NotFound.js
import React, { useState } from 'react';
import { 
  Box, 
  Typography, 
  Button, 
  TextField, 
  InputAdornment, 
  Card, 
  Grid,
  Divider,
  Link,
} from '@mui/material';
import { Link as RouterLink, useNavigate } from 'react-router-dom';
import { Home, Search, ArrowBack, Email, Phone, LocationOn, ErrorOutline } from '@mui/icons-material';

const NotFound = () => {
  const navigate = useNavigate();
  const [searchQuery, setSearchQuery] = useState('');

  const handleSearch = (e) => {
    e.preventDefault();
    // Navigate to home or search results (simplified)
    navigate('/');
  };

  const handleGoBack = () => {
    navigate(-1);
  };

  return (
    <Box
      sx={{
        minHeight: '100vh',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        p: 3,
        background: 'linear-gradient(to bottom right, #e0f2fe, #c7d2fe)', // subtle blue gradient
      }}
    >
      <Card sx={{ maxWidth: 900, p: 4, borderRadius: 3 }}>
        <Grid container spacing={4} alignItems="center">
          {/* 404 Section */}
          <Grid item xs={12} md={6} sx={{ textAlign: 'center' }}>
            <Typography variant="h1" color="primary" gutterBottom>
              404 <ErrorOutline fontSize="inherit" />
            </Typography>
            <Typography variant="h5" fontWeight="bold" gutterBottom>
              Oops! Page Not Found
            </Typography>
            <Typography color="text.secondary">
              The page you're looking for might have been removed, changed, or is temporarily unavailable.
            </Typography>
          </Grid>

          {/* Actions Section */}
          <Grid item xs={12} md={6}>
            <Typography variant="h6" fontWeight="bold" gutterBottom>
              What can you do?
            </Typography>
            <Box component="form" onSubmit={handleSearch} mb={3}>
              <TextField
                fullWidth
                placeholder="Search for what you need..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                variant="outlined"
                InputProps={{
                  startAdornment: (
                    <InputAdornment position="start">
                      <Search />
                    </InputAdornment>
                  ),
                }}
                sx={{ mb: 2 }}
              />
              <Button
                type="submit"
                variant="contained"
                fullWidth
                startIcon={<Search />}
              >
                Search Our Site
              </Button>
            </Box>

            <Divider sx={{ my: 3 }} />

            <Button
              component={RouterLink}
              to="/"
              variant="outlined"
              fullWidth
              startIcon={<Home />}
              sx={{ mb: 2 }}
            >
              Go to Homepage
            </Button>

            <Button
              variant="outlined"
              fullWidth
              onClick={handleGoBack}
              startIcon={<ArrowBack />}
            >
              Go Back
            </Button>

            <Divider sx={{ my: 3 }} />

            <Typography variant="subtitle1" fontWeight="bold" gutterBottom>
              Need further assistance?
            </Typography>
            <Box>
              <Box sx={{ display: 'flex', alignItems: 'center', mb: 1 }}>
                <Email color="primary" sx={{ mr: 1 }} />
                <Link href="mailto:support@apollohms.com" color="primary" underline="hover">
                  support@apollohms.com
                </Link>
              </Box>
              <Box sx={{ display: 'flex', alignItems: 'center', mb: 1 }}>
                <Phone color="primary" sx={{ mr: 1 }} />
                <Typography>+1 (555) 123-4567</Typography>
              </Box>
              <Box sx={{ display: 'flex', alignItems: 'center' }}>
                <LocationOn color="primary" sx={{ mr: 1 }} />
                <Typography>123 Medical Center Dr, Health City</Typography>
              </Box>
            </Box>
          </Grid>
        </Grid>

        <Box mt={5} textAlign="center">
          <Typography variant="body2" color="text.secondary">
            © {new Date().getFullYear()} Apollo Hospital Management System. All rights reserved.
          </Typography>
        </Box>
      </Card>
    </Box>
  );
};

export default NotFound;