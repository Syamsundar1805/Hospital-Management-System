// src/components/common/Footer.js
import React from 'react';
import { Box, Typography, Link as MuiLink, Grid, Container, Divider } from '@mui/material';
import { Facebook, Twitter, LinkedIn, Instagram, Phone, Email, LocationOn } from '@mui/icons-material';
import LocalHospitalIcon from '@mui/icons-material/LocalHospital';

const Footer = () => {
  return (
    <Box component="footer" className="bg-gray-800 text-white py-12 px-4">
      <Container maxWidth="lg">
        <Grid container spacing={8}>
          <Grid item xs={12} md={4}>
            <Typography variant="h6" className="font-bold text-teal-400 mb-4 flex items-center">
              <LocalHospitalIcon className="mr-2" />
              Apollo Hospital Management System
            </Typography>
            <Typography variant="body2" className="text-gray-300 mb-4">
              Providing world-class healthcare services with compassion and excellence since 2005.
            </Typography>
            <Box className="flex space-x-4">
              <MuiLink href="#" color="inherit" className="hover:text-teal-400">
                <Facebook />
              </MuiLink>
              <MuiLink href="#" color="inherit" className="hover:text-teal-400">
                <Twitter />
              </MuiLink>
              <MuiLink href="#" color="inherit" className="hover:text-teal-400">
                <LinkedIn />
              </MuiLink>
              <MuiLink href="#" color="inherit" className="hover:text-teal-400">
                <Instagram />
              </MuiLink>
            </Box>
          </Grid>
          
          <Grid item xs={12} md={4}>
            <Typography variant="h6" className="font-bold mb-4">Quick Links</Typography>
            <Box className="flex flex-col space-y-2">
              <MuiLink href="#" color="inherit" className="hover:text-teal-400">About Us</MuiLink>
              <MuiLink href="#" color="inherit" className="hover:text-teal-400">Services</MuiLink>
              <MuiLink href="#" color="inherit" className="hover:text-teal-400">Doctors</MuiLink>
              <MuiLink href="#" color="inherit" className="hover:text-teal-400">Departments</MuiLink>
              <MuiLink href="#" color="inherit" className="hover:text-teal-400">Contact</MuiLink>
            </Box>
          </Grid>
          
          <Grid item xs={12} md={4}>
            <Typography variant="h6" className="font-bold mb-4">Contact Us</Typography>
            <Box className="flex flex-col space-y-3">
              <Box className="flex items-center">
                <LocationOn className="mr-2 text-teal-400" />
                <Typography variant="body2">123 Medical Center Drive, Healthcare City</Typography>
              </Box>
              <Box className="flex items-center">
                <Phone className="mr-2 text-teal-400" />
                <Typography variant="body2">(123) 456-7890</Typography>
              </Box>
              <Box className="flex items-center">
                <Email className="mr-2 text-teal-400" />
                <Typography variant="body2">info@apollohospital.com</Typography>
              </Box>
            </Box>
          </Grid>
        </Grid>
        
        <Divider className="my-8 bg-gray-700" />
        
        <Box className="flex flex-col md:flex-row justify-between items-center">
          <Typography variant="body2" className="text-gray-400">
            &copy; 2025 Apollo Hospital Management System. All Rights Reserved.
          </Typography>
          <Box className="mt-4 md:mt-0 flex space-x-6">
            <MuiLink href="#" color="inherit" className="text-gray-400 hover:text-teal-400">Privacy Policy</MuiLink>
            <MuiLink href="#" color="inherit" className="text-gray-400 hover:text-teal-400">Terms of Service</MuiLink>
            <MuiLink href="#" color="inherit" className="text-gray-400 hover:text-teal-400">Sitemap</MuiLink>
          </Box>
        </Box>
      </Container>
    </Box>
  );
};

export default Footer;