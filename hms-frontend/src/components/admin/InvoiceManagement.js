import React, { useState, useEffect, useCallback, useRef } from 'react';
import {
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  Button,
  TextField,
  Grid,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  CircularProgress,
  IconButton,
  Typography,
  Box,
  Chip,
  InputAdornment,
  Tooltip,
  AppBar,
  Toolbar,
  Container,
  Drawer,
  Fab,
  Zoom,
  useScrollTrigger,
  List,
  ListItem,
  ListItemText
} from '@mui/material';
import { 
  Add, Search, Receipt, Payment, Info, Close, Menu as MenuIcon, 
  ArrowUpward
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

const InvoiceManagement = () => {
  const { user } = useAuth();
  const [invoices, setInvoices] = useState([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [detailDialogOpen, setDetailDialogOpen] = useState(false);
  const [selectedInvoice, setSelectedInvoice] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [patientSearchTerm, setPatientSearchTerm] = useState('');
  const [patientSearchResults, setPatientSearchResults] = useState([]);
  const [searchingPatients, setSearchingPatients] = useState(false);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const sidebarRef = useRef(null);
  const [page] = useState(0);
  const rowsPerPage = 10;

  const [newInvoice, setNewInvoice] = useState({
    patientId: '',
    patientName: '',
    amount: '',
    description: '',
    dueDate: moment().add(30, 'days').format('YYYY-MM-DD')
  });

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
      if (patientSearchTerm && !newInvoice.patientId) {
        searchPatients(patientSearchTerm);
      }
    }, 300);
    return () => clearTimeout(timer);
  }, [patientSearchTerm, newInvoice.patientId]);

  const fetchInvoices = useCallback(async () => {
    setLoading(true);
    try {
      const params = {
        page,
        size: rowsPerPage,
        sortBy: 'createdAt',
        search: searchTerm
      };
      
      const response = await API.get('/admin/invoices', { params });
      setInvoices(response.data.content || []);
    } catch (error) {
      toast.error('Failed to fetch invoices');
    } finally {
      setLoading(false);
    }
  }, [page, rowsPerPage, searchTerm]);

  useEffect(() => {
    fetchInvoices();
  }, [fetchInvoices]);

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
    setNewInvoice({ ...newInvoice, patientId: patient.id, patientName: patient.name });
    setPatientSearchTerm(patient.name);
    setPatientSearchResults([]);
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setNewInvoice({ ...newInvoice, [name]: value });
  };

  const handleOpenDialog = () => {
    setSelectedInvoice(null);
    setNewInvoice({
      patientId: '',
      patientName: '',
      amount: '',
      description: '',
      dueDate: moment().add(30, 'days').format('YYYY-MM-DD')
    });
    setPatientSearchTerm('');
    setDialogOpen(true);
  };

  const handleCloseDialog = () => {
    setDialogOpen(false);
    setPatientSearchResults([]);
  };

  const handleSaveInvoice = async () => {
    if (!newInvoice.patientId || !newInvoice.amount || !newInvoice.description) {
      toast.error('Patient, amount, and description are required');
      return;
    }
    setSubmitting(true);
    try {
      await API.post('/admin/invoice/create', {
        patientId: newInvoice.patientId,
        amount: parseFloat(newInvoice.amount),
        description: newInvoice.description,
        dueDate: newInvoice.dueDate
      });
      toast.success('Invoice created successfully');
      fetchInvoices();
      handleCloseDialog();
    } catch (error) {
      toast.error('Failed to create invoice');
    } finally {
      setSubmitting(false);
    }
  };

  const handleOpenDetailDialog = (invoice) => {
    setSelectedInvoice(invoice);
    setDetailDialogOpen(true);
  };

  const handleCloseDetailDialog = () => {
    setDetailDialogOpen(false);
    setSelectedInvoice(null);
  };

  const handleUpdateStatus = async (id, status) => {
    try {
      await API.put(`/admin/invoice/${id}/status?status=${status}`);
      toast.success('Invoice status updated successfully');
      fetchInvoices();
    } catch (error) {
      toast.error('Failed to update invoice status');
    }
  };

  const handleSearchChange = (e) => {
    setSearchTerm(e.target.value);
  };

  const toggleSidebar = () => {
    setSidebarOpen(!sidebarOpen);
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'PAID': return 'success';
      case 'PENDING': return 'warning';
      case 'OVERDUE': return 'error';
      case 'CANCELLED': return 'default';
      default: return 'default';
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
              Invoice Management
            </Typography>
            <Box display="flex" alignItems="center">
              <TextField
                placeholder="Search invoices..."
                value={searchTerm}
                onChange={handleSearchChange}
                variant="outlined"
                size="small"
                sx={{ 
                  mr: 2,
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
                }}
              />
              <Button
                variant="contained"
                startIcon={<Add />}
                onClick={handleOpenDialog}
                sx={{ 
                  borderRadius: 50,
                  fontWeight: 'bold',
                  bgcolor: 'rgba(255, 255, 255, 0.2)', 
                  '&:hover': { bgcolor: 'rgba(255, 255, 255, 0.3)' }
                }}
              >
                Create Invoice
              </Button>
            </Box>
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
                <Box sx={{ display: 'flex', justifyContent: 'center', py: 4 }}>
                  <CircularProgress />
                </Box>
              ) : (
                <TableContainer component={Paper} sx={{ borderRadius: 2, boxShadow: '0 4px 12px rgba(0,0,0,0.1)' }}>
                  <Table>
                    <TableHead sx={{ bgcolor: '#f5f5f5' }}>
                      <TableRow>
                        <TableCell>Invoice ID</TableCell>
                        <TableCell>Patient Name</TableCell>
                        <TableCell>Amount</TableCell>
                        <TableCell>Due Date</TableCell>
                        <TableCell>Status</TableCell>
                        <TableCell>Actions</TableCell>
                      </TableRow>
                    </TableHead>
                    <TableBody>
                      {invoices.length > 0 ? (
                        invoices.map((invoice) => (
                          <TableRow key={invoice.id} hover>
                            <TableCell>
                              <Typography variant="body1" sx={{ fontWeight: 'bold' }}>
                                #{invoice.id}
                              </Typography>
                            </TableCell>
                            <TableCell>{invoice.patientName || 'Syam'}</TableCell>
                            <TableCell>${invoice.amount?.toFixed(2) || '0.00'}</TableCell>
                            <TableCell>
                              {moment(invoice.dueDate).format('MMM DD, YYYY')}
                            </TableCell>
                            <TableCell>
                              <Chip 
                                label={invoice.status} 
                                size="small" 
                                color={getStatusColor(invoice.status)}
                              />
                            </TableCell>
                            <TableCell>
                              <Tooltip title="View Details">
                                <IconButton onClick={() => handleOpenDetailDialog(invoice)}>
                                  <Info />
                                </IconButton>
                              </Tooltip>
                              {invoice.status === 'PENDING' && (
                                <Tooltip title="Mark as Paid">
                                  <IconButton 
                                    onClick={() => handleUpdateStatus(invoice.id, 'PAID')}
                                    sx={{ color: '#4caf50' }}
                                  >
                                    <Payment />
                                  </IconButton>
                                </Tooltip>
                              )}
                            </TableCell>
                          </TableRow>
                        ))
                      ) : (
                        <TableRow>
                          <TableCell colSpan={6} align="center">
                            <Typography variant="body2" color="text.secondary">
                              No invoices found
                            </Typography>
                          </TableCell>
                        </TableRow>
                      )}
                    </TableBody>
                  </Table>
                </TableContainer>
              )}
            </motion.div>
          </Container>
        </Box>
        
        {/* Create Invoice Dialog */}
        <Dialog open={dialogOpen} onClose={handleCloseDialog} fullWidth maxWidth="sm">
          <DialogTitle sx={{ bgcolor: '#f5f5f5', color: '#424242' }}>
            Create New Invoice
          </DialogTitle>
          <DialogContent>
            <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2, mt: 2 }}>
              <TextField
                label="Search Patient by Name"
                value={patientSearchTerm}
                onChange={(e) => setPatientSearchTerm(e.target.value)}
                fullWidth
                variant="outlined"
                InputProps={{
                  startAdornment: (
                    <InputAdornment position="start">
                      <Search />
                    </InputAdornment>
                  ),
                  endAdornment: (
                    <InputAdornment position="end">
                      {searchingPatients ? <CircularProgress size={20} /> : null}
                    </InputAdornment>
                  ),
                }}
              />
              {patientSearchResults.length > 0 && (
                <Paper sx={{ maxHeight: 150, overflowY: 'auto', mt: 1 }}>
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
              <TextField
                label="Selected Patient"
                value={newInvoice.patientName}
                fullWidth
                variant="outlined"
                disabled
              />
              <TextField
                label="Amount ($)"
                name="amount"
                type="number"
                fullWidth
                value={newInvoice.amount}
                onChange={handleChange}
                variant="outlined"
              />
              <TextField
                label="Description"
                name="description"
                fullWidth
                value={newInvoice.description}
                onChange={handleChange}
                variant="outlined"
                multiline
                rows={3}
              />
              <TextField
                label="Due Date"
                name="dueDate"
                type="date"
                fullWidth
                value={newInvoice.dueDate}
                onChange={handleChange}
                variant="outlined"
                InputLabelProps={{ shrink: true }}
              />
            </Box>
          </DialogContent>
          <DialogActions sx={{ p: 3 }}>
            <Button onClick={handleCloseDialog} sx={{ borderRadius: 2 }}>
              Cancel
            </Button>
            <Button 
              onClick={handleSaveInvoice} 
              disabled={submitting}
              variant="contained"
              sx={{ 
                borderRadius: 2,
                bgcolor: '#1a365d', 
                '&:hover': { bgcolor: '#2a4365' }
              }}
            >
              {submitting ? <CircularProgress size={20} /> : 'Create Invoice'}
            </Button>
          </DialogActions>
        </Dialog>
        
        {/* Invoice Details Dialog */}
        <Dialog open={detailDialogOpen} onClose={handleCloseDetailDialog} maxWidth="md" fullWidth>
          {selectedInvoice && (
            <>
              <DialogTitle sx={{ bgcolor: '#f5f5f5', color: '#424242', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                Invoice Details
                <IconButton onClick={handleCloseDetailDialog}>
                  <Close />
                </IconButton>
              </DialogTitle>
              <DialogContent>
                <Grid container spacing={2}>
                  <Grid item xs={12} md={6}>
                    <Typography variant="subtitle1" sx={{ fontWeight: 'bold', mb: 1 }}>
                      Invoice Information
                    </Typography>
                    <Box sx={{ display: 'flex', alignItems: 'center', mb: 1 }}>
                      <Receipt fontSize="small" sx={{ mr: 1, color: '#757575' }} />
                      <Typography variant="body1">
                        Invoice #{selectedInvoice.id}
                      </Typography>
                    </Box>
                    <Box sx={{ display: 'flex', alignItems: 'center', mb: 1 }}>
                      <Typography variant="body1">
                        Patient: {selectedInvoice.patientName || 'N/A'}
                      </Typography>
                    </Box>
                    <Box sx={{ display: 'flex', alignItems: 'center', mb: 1 }}>
                      <Typography variant="body1">
                        Created: {moment(selectedInvoice.createdAt).format('MMM DD, YYYY')}
                      </Typography>
                    </Box>
                    <Box sx={{ display: 'flex', alignItems: 'center', mb: 1 }}>
                      <Typography variant="body1">
                        Due Date: {moment(selectedInvoice.dueDate).format('MMM DD, YYYY')}
                      </Typography>
                    </Box>
                    <Box sx={{ display: 'flex', alignItems: 'center' }}>
                      <Chip 
                        label={selectedInvoice.status} 
                        size="small" 
                        color={getStatusColor(selectedInvoice.status)}
                      />
                    </Box>
                  </Grid>
                  
                  <Grid item xs={12} md={6}>
                    <Typography variant="subtitle1" sx={{ fontWeight: 'bold', mb: 1 }}>
                      Payment Details
                    </Typography>
                    <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 1 }}>
                      <Typography variant="body1">Subtotal:</Typography>
                      <Typography variant="body1">
                        ${(selectedInvoice.amount * 0.9).toFixed(2)}
                      </Typography>
                    </Box>
                    <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 1 }}>
                      <Typography variant="body1">Tax (10%):</Typography>
                      <Typography variant="body1">
                        ${(selectedInvoice.amount * 0.1).toFixed(2)}
                      </Typography>
                    </Box>
                    <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
                      <Typography variant="h6">Total:</Typography>
                      <Typography variant="h6">
                        ${selectedInvoice.amount?.toFixed(2) || '0.00'}
                      </Typography>
                    </Box>
                  </Grid>
                  
                  <Grid item xs={12}>
                    <Typography variant="subtitle1" sx={{ fontWeight: 'bold', mb: 1 }}>
                      Description
                    </Typography>
                    <Paper variant="outlined" sx={{ p: 2, bgcolor: '#fafafa' }}>
                      <Typography variant="body2">
                        {selectedInvoice.description || 'No description provided'}
                      </Typography>
                    </Paper>
                  </Grid>
                </Grid>
              </DialogContent>
              <DialogActions sx={{ p: 3 }}>
                <Button onClick={handleCloseDetailDialog} sx={{ borderRadius: 2 }}>
                  Close
                </Button>
                {selectedInvoice.status === 'PENDING' && (
                  <Button 
                    onClick={() => {
                      handleUpdateStatus(selectedInvoice.id, 'PAID');
                      handleCloseDetailDialog();
                    }}
                    variant="contained"
                    startIcon={<Payment />}
                    sx={{ 
                      borderRadius: 2,
                      bgcolor: '#1a365d', 
                      '&:hover': { bgcolor: '#2a4365' }
                    }}
                  >
                    Mark as Paid
                  </Button>
                )}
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

export default InvoiceManagement;