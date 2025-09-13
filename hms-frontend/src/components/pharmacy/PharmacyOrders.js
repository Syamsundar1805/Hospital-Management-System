import React, { useEffect, useState, useCallback, useRef } from "react";
import { 
  Table, TableBody, TableCell, TableContainer, TableHead, TableRow, Paper,
  Button, Typography, Box, Select, MenuItem, FormControl, InputLabel, Chip,
  IconButton, Dialog, DialogTitle, DialogContent, DialogActions, Grid,
  TextField, InputAdornment, CircularProgress, List, ListItem, ListItemText,
  Card, Avatar, AppBar, Toolbar, Container, Fab, Zoom, useScrollTrigger, Drawer
} from "@mui/material";
import { 
  Search, Visibility, LocalPharmacy, Medication, Person,
  CheckCircle, Cancel, Pending, Close, Menu as MenuIcon,
  ArrowUpward
} from "@mui/icons-material";
import API from "../../api";
import toast from "react-hot-toast";
import Sidebar from "../../components/common/Sidebar";
import { useAuth } from "../../context/AuthContext";
import { motion } from "framer-motion";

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
      anchor.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
  };
  return (
    <Zoom in={trigger}>
      <Box onClick={handleClick} role="presentation" sx={{ position: 'fixed', bottom: 16, right: 16 }}>
        {children}
      </Box>
    </Zoom>
  );
}

const PharmacyOrders = ({ onOrderUpdated }) => {
  const { user } = useAuth();
  const [orders, setOrders] = useState([]);
  const [statusFilter, setStatusFilter] = useState("");
  const [searchTerm, setSearchTerm] = useState("");
  const [loading, setLoading] = useState(false);
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [detailDialogOpen, setDetailDialogOpen] = useState(false);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const sidebarRef = useRef(null);

  const fetchOrders = useCallback(async () => {
    setLoading(true);
    try {
      const params = {};
      if (statusFilter) params.status = statusFilter;
      // backend returns Page<PharmacyOrder>
      const response = await API.get('/pharmacy-orders', { params });
      if (response.data.content) {
        setOrders(response.data.content);
      } else if (Array.isArray(response.data)) {
        setOrders(response.data);
      } else {
        setOrders([]);
      }
    } catch (error) {
      toast.error("Failed to fetch pharmacy orders.");
      console.error(error);
    } finally {
      setLoading(false);
    }
  }, [statusFilter]);

  useEffect(() => {
    fetchOrders();
  }, [fetchOrders]);

  useEffect(() => {
    const handleOutsideClick = (event) => {
      if (sidebarOpen && sidebarRef.current && !sidebarRef.current.contains(event.target)) {
        setSidebarOpen(false);
      }
    };
    document.addEventListener('mousedown', handleOutsideClick);
    return () => document.removeEventListener('mousedown', handleOutsideClick);
  }, [sidebarOpen]);

  const updateStatus = async (orderId, newStatus) => {
    try {
      await API.put(`/pharmacy-orders/${orderId}/status?status=${newStatus}`);
      toast.success(`Order status updated to ${newStatus}`);
      fetchOrders();
      if (onOrderUpdated) onOrderUpdated();
    } catch (error) {
      toast.error("Failed to update order status.");
      console.error(error);
    }
  };

  const handleOpenDetails = (order) => {
    setSelectedOrder(order);
    setDetailDialogOpen(true);
  };

  const handleCloseDetails = () => {
    setDetailDialogOpen(false);
    setSelectedOrder(null);
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'PROCESSING': return 'warning';
      case 'READY': return 'info';
      case 'DISPENSED': return 'success';
      case 'REJECTED': return 'error';
      default: return 'default';
    }
  };

  const getStatusIcon = (status) => {
    switch (status) {
      case 'PROCESSING': return <Pending />;
      case 'READY': return <Visibility />;
      case 'DISPENSED': return <CheckCircle />;
      case 'REJECTED': return <Cancel />;
      default: return <Medication />;
    }
  };

  const filteredOrders = orders.filter(order => {
    if (searchTerm) {
      const searchLower = searchTerm.toLowerCase();
      return (
        order.id?.toLowerCase().includes(searchLower) ||
        order.patientId?.toLowerCase().includes(searchLower) ||
        (order.medicines && order.medicines.some(med => med.toLowerCase().includes(searchLower)))
      );
    }
    return true;
  });

  const pharmacyName = user?.name || "Pharmacy Staff";

  return (
    <div className="flex min-h-screen flex-col" style={{ background: 'linear-gradient(135deg, #f5f7fa 0%, #e4e8f0 100%)' }}>
      {/* Sidebar */}
      <Drawer
        anchor="left"
        open={sidebarOpen}
        variant="persistent"
        onClose={() => setSidebarOpen(false)}
        sx={{ '& .MuiDrawer-paper': { width: 256, background: 'linear-gradient(180deg, #2c3e50 0%, #34495e 100%)', color: 'white' } }}
      >
        <div ref={sidebarRef}>
          <Sidebar userRole="PHARMACY" closeSidebar={() => setSidebarOpen(false)} />
        </div>
      </Drawer>

      {/* Main Content */}
      <div className={`flex-1 transition-all duration-300 ${sidebarOpen ? 'ml-64' : 'ml-0'}`}>
        {/* Header */}
        <AppBar position="static" className="shadow-lg" style={{ background: 'linear-gradient(90deg, #1a365d 0%, #2a4365 100%)' }}>
          <Toolbar>
            <IconButton edge="start" color="inherit" onClick={() => setSidebarOpen(!sidebarOpen)} className="mr-2">
              <MenuIcon />
            </IconButton>
            <Typography variant="h6" sx={{ flexGrow: 1, fontWeight: 'bold' }}>
              Pharmacy Orders
            </Typography>
            <Box display="flex" alignItems="center">
              <Avatar sx={{ bgcolor: 'rgba(255, 255, 255, 0.2)', mr: 2 }}>
                {pharmacyName.charAt(0).toUpperCase()}
              </Avatar>
              <Box>
                <Typography variant="body1" sx={{ fontWeight: 'bold' }}>{pharmacyName}</Typography>
                <Typography variant="body2" sx={{ fontSize: '0.8rem' }}>Pharmacy Staff</Typography>
              </Box>
            </Box>
          </Toolbar>
        </AppBar>

        {/* Orders Table */}
        <Box id="back-to-top-anchor" className="py-8 px-4">
          <Container maxWidth="xl">
            <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }}>
              <Card sx={{ borderRadius: 2, boxShadow: '0 4px 12px rgba(0,0,0,0.1)', p: 3 }}>
                {/* Search + Filter */}
                <Box mb={3} display="flex" gap={2} flexWrap="wrap">
                  <TextField
                    placeholder="Search orders..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    variant="outlined"
                    size="small"
                    InputProps={{ startAdornment: <InputAdornment position="start"><Search /></InputAdornment> }}
                    sx={{ flexGrow: 1 }}
                  />
                  <FormControl size="small" sx={{ minWidth: 160 }}>
                    <InputLabel>Status</InputLabel>
                    <Select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}>
                      <MenuItem value="">All</MenuItem>
                      <MenuItem value="PROCESSING">Processing</MenuItem>
                      <MenuItem value="READY">Ready</MenuItem>
                      <MenuItem value="DISPENSED">Dispensed</MenuItem>
                      <MenuItem value="REJECTED">Rejected</MenuItem>
                    </Select>
                  </FormControl>
                </Box>

                {loading ? (
                  <Box display="flex" justifyContent="center" py={4}><CircularProgress /></Box>
                ) : (
                  <TableContainer component={Paper} sx={{ borderRadius: 2 }}>
                    <Table>
                      <TableHead sx={{ bgcolor: '#f5f5f5' }}>
                        <TableRow>
                          <TableCell>Order ID</TableCell>
                          <TableCell>Patient ID</TableCell>
                          <TableCell>Medicines</TableCell>
                          <TableCell>Status</TableCell>
                          <TableCell>Date</TableCell>
                          <TableCell>Actions</TableCell>
                        </TableRow>
                      </TableHead>
                      <TableBody>
                        {filteredOrders.map((order) => (
                          <TableRow key={order.id} hover>
                            <TableCell>#{order.id?.substring(0, 8)}</TableCell>
                            <TableCell>{order.patientId}</TableCell>
                            <TableCell>{order.medicines?.join(", ")}</TableCell>
                            <TableCell>
                              <Chip icon={getStatusIcon(order.status)} label={order.status} color={getStatusColor(order.status)} size="small" />
                            </TableCell>
                            <TableCell>{new Date(order.createdAt).toLocaleDateString()}</TableCell>
                            <TableCell>
                              <IconButton onClick={() => handleOpenDetails(order)}><Visibility /></IconButton>
                              {order.status === "PROCESSING" && (
                                <>
                                  <Button onClick={() => updateStatus(order.id, "READY")} size="small" color="info" variant="contained">Mark Ready</Button>
                                  <Button onClick={() => updateStatus(order.id, "REJECTED")} size="small" color="error" variant="contained">Reject</Button>
                                </>
                              )}
                              {order.status === "READY" && (
                                <Button onClick={() => updateStatus(order.id, "DISPENSED")} size="small" color="success" variant="contained">Mark Dispensed</Button>
                              )}
                            </TableCell>
                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>
                  </TableContainer>
                )}
              </Card>
            </motion.div>
          </Container>
        </Box>

        {/* Scroll to Top */}
        <ScrollTop>
          <Fab sx={{ bgcolor: '#1a365d', '&:hover': { bgcolor: '#2a4365' } }} size="medium">
            <ArrowUpward />
          </Fab>
        </ScrollTop>
      </div>
    </div>
  );
};

export default PharmacyOrders;
