import React, { useEffect, useState, useRef } from 'react';
import {
  Paper, Typography, Tabs, Tab, Button, Chip, Backdrop, CircularProgress,
  Box, Container, Grid, Card, CardHeader, CardContent, CardActions,
  AppBar, Toolbar, IconButton, Drawer, Avatar, Fab, Zoom, useScrollTrigger, Divider
} from '@mui/material';
import { Menu as MenuIcon, CalendarToday, MonetizationOn, Description, ArrowUpward, Add } from '@mui/icons-material';
import moment from 'moment';
import API, { createPaymentOrder, verifyPayment } from '../../api';
import Sidebar from '../../components/common/Sidebar';
import { motion } from 'framer-motion';
import { useAuth } from '../../context/AuthContext';
import { toast } from 'react-toastify';

function ScrollTop(props) {
  const { children, window } = props;
  const trigger = useScrollTrigger({
    target: window ? window() : undefined,
    disableHysteresis: true,
    threshold: 100,
  });
  const handleClick = (event) => {
    const anchor = (event.target.ownerDocument || document).querySelector('#back-to-top-anchor');
    if (anchor) anchor.scrollIntoView({ behavior: 'smooth', block: 'center' });
  };
  return <Zoom in={trigger}><Box onClick={handleClick} role="presentation" sx={{ position: 'fixed', bottom: 16, right: 16 }}>{children}</Box></Zoom>;
}

const PatientInvoices = () => {
  const { user } = useAuth();
  const [loading, setLoading] = useState(true);
  const [invoices, setInvoices] = useState([]);
  const [tab, setTab] = useState(0);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const sidebarRef = useRef(null);

  const username = user?.name || 'User';

  // Fetch invoices
  const loadInvoices = async () => {
    setLoading(true);
    try {
      const res = await API.get('/invoice/my', { params: { page: 0, size: 200, sortBy: 'createdAt' } });
      const list = (res.data?.content || res.data || []).map(inv => ({
        invoiceId: inv.invoiceId || inv.id,
        amount: inv.amount || inv.totalAmount || 0,
        status: inv.status || 'PENDING',
        currency: inv.currency || 'INR',
        createdAt: inv.createdAt || inv.invoiceDate,
        notes: inv.notes || '',
      }));
      setInvoices(list);
    } catch (error) {
      console.error('Error fetching invoices:', error);
      toast.error('Failed to load invoices');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { loadInvoices(); }, []);

  useEffect(() => {
    const handleOutsideClick = e => {
      if (sidebarOpen && sidebarRef.current && !sidebarRef.current.contains(e.target)) setSidebarOpen(false);
    };
    document.addEventListener('mousedown', handleOutsideClick);
    return () => document.removeEventListener('mousedown', handleOutsideClick);
  }, [sidebarOpen]);

  const filteredInvoices = () => {
    if (tab === 1) return invoices.filter(i => i.status.toUpperCase() !== 'PAID');
    if (tab === 2) return invoices.filter(i => i.status.toUpperCase() === 'PAID');
    return invoices;
  };

  const statusChip = (status) => {
    const s = (status || '').toUpperCase();
    if (s === 'PAID') return <Chip label="Paid" color="success" size="small" sx={{ fontWeight:'bold' }} />;
    if (s === 'PENDING' || s==='UNPAID') return <Chip label="Unpaid" color="warning" size="small" sx={{ fontWeight:'bold' }} />;
    if (s==='CANCELLED') return <Chip label="Cancelled" size="small" sx={{ fontWeight:'bold' }} />;
    return <Chip label={s||'N/A'} size="small" sx={{ fontWeight:'bold' }} />;
  };

  const toggleSidebar = () => setSidebarOpen(!sidebarOpen);
  const handleSectionSelect = section => { if(section==='home') loadInvoices(); setSidebarOpen(false); };
  const handleBookAppointment = () => loadInvoices(); // Replace with navigate('/')

  // Load Razorpay script
  const loadRazorpayScript = () => new Promise(resolve => {
    if(window.Razorpay){ resolve(true); return; }
    const script = document.createElement('script');
    script.src = 'https://checkout.razorpay.com/v1/checkout.js';
    script.onload = () => resolve(true);
    script.onerror = () => resolve(false);
    document.body.appendChild(script);
  });

  // Pay now handler
  const handlePayNow = async (invoice) => {
    try {
      const scriptLoaded = await loadRazorpayScript();
      if(!scriptLoaded){ toast.error('Razorpay SDK failed to load.'); return; }

      const orderRes = await createPaymentOrder({ invoiceId: invoice.invoiceId, amount: invoice.amount*100 });
      const { orderId, amount, currency, razorpayKey } = orderRes.data;
      if(!orderId){ toast.error('Failed to create payment order.'); return; }

      const options = {
        key: razorpayKey || "rzp_test_RBVyp79cZylmGs",
        amount,
        currency: currency || 'INR',
        name: "Hospital Management System",
        description: `Payment for Invoice #${invoice.invoiceId}`,
        order_id: orderId,
        handler: async (response) => {
          try {
            await verifyPayment({
              orderId: response.razorpay_order_id,
              invoiceId: invoice.invoiceId,
              paymentId: response.razorpay_payment_id,
              signature: response.razorpay_signature,
            });
            toast.success("Payment successful! 🎉");
            loadInvoices();
          } catch (error) {
            console.error('Payment verification failed:', error);
            toast.error("Payment verification failed. Please contact support.");
          }
        },
        prefill: { email: localStorage.getItem('userEmail'), contact:'9876543210' },
        theme: { color:'#1976d2' },
      };

      const rzp = new window.Razorpay(options);
      rzp.open();
    } catch (error) {
      console.error(error);
      toast.error('Payment initiation failed.');
    }
  };

  return (
    <div className="flex min-h-screen flex-col" style={{ background: 'linear-gradient(135deg, #f5f7fa 0%, #e4e8f0 100%)' }}>
      <Drawer anchor="left" open={sidebarOpen} variant="persistent" onClose={toggleSidebar} sx={{ '& .MuiDrawer-paper': { width: 256, background:'linear-gradient(180deg, #2c3e50 0%, #34495e 100%)', color:'white' } }}>
        <div ref={sidebarRef}><Sidebar userRole="PATIENT" onSelect={handleSectionSelect} /></div>
      </Drawer>
      <div className={`flex-1 transition-all duration-300 ${sidebarOpen ? 'ml-64' : 'ml-0'}`} onClick={()=>sidebarOpen&&setSidebarOpen(false)}>
        <AppBar position="static" style={{ background:'linear-gradient(90deg, #1a365d 0%, #2a4365 100%)' }}>
          <Toolbar>
            <IconButton edge="start" color="inherit" onClick={toggleSidebar} className="mr-2"><MenuIcon /></IconButton>
            <Typography variant="h6" sx={{ flexGrow:1, fontWeight:'bold' }}>Welcome, {username}</Typography>
            <Box display="flex" alignItems="center">
              <Button variant="contained" startIcon={<Add />} onClick={handleBookAppointment} sx={{ mr:2, bgcolor:'rgba(255,255,255,0.2)', '&:hover':{bgcolor:'rgba(255,255,255,0.3)'}, borderRadius:50, fontWeight:'bold' }}>Book Appointment</Button>
              <Avatar sx={{ width:32, height:32, mr:1, bgcolor:'#63b3ed' }}>{username.charAt(0).toUpperCase()}</Avatar>
            </Box>
          </Toolbar>
        </AppBar>

        <Box id="back-to-top-anchor" className="py-8 px-4">
          <Container maxWidth="lg">
            <motion.div initial={{ opacity:0, y:30 }} animate={{ opacity:1, y:0 }} transition={{ duration:0.7 }}>
              <Card elevation={6} sx={{ borderRadius:3, mb:8 }}>
                <CardContent sx={{ p:0 }}>
                  <Tabs value={tab} onChange={(e,v)=>setTab(v)} variant="fullWidth" sx={{ '& .MuiTab-root':{fontWeight:'bold', py:3, '&.Mui-selected':{color:'#1a365d'}}, '& .MuiTabs-indicator':{backgroundColor:'#1a365d'} }}>
                    <Tab label={<Box display="flex" alignItems="center"><Description className="mr-2" />All ({invoices.length})</Box>} />
                    <Tab label={<Box display="flex" alignItems="center"><Description className="mr-2" />Unpaid ({invoices.filter(i=>i.status.toUpperCase()!=='PAID').length})</Box>} />
                    <Tab label={<Box display="flex" alignItems="center"><Description className="mr-2" />Paid ({invoices.filter(i=>i.status.toUpperCase()==='PAID').length})</Box>} />
                  </Tabs>
                </CardContent>
              </Card>

              {loading ? <Box display="flex" justifyContent="center" alignItems="center" minHeight="300px"><CircularProgress /></Box> :
              filteredInvoices().length===0 ? (
                <Card elevation={6} sx={{ borderRadius:3, p:6, textAlign:'center' }}>
                  <Typography variant="h6" className="text-gray-600">No invoices found in this category</Typography>
                  <Button variant="contained" onClick={handleBookAppointment} sx={{ mt:4, borderRadius:50, fontWeight:'bold', bgcolor:'#3b82f6', '&:hover':{bgcolor:'#2563eb'} }}>Book an Appointment</Button>
                </Card>
              ) : (
                <Grid container spacing={3}>
                  {filteredInvoices().map((inv, idx)=>(
                    <Grid item xs={12} md={6} lg={4} key={inv.invoiceId || idx}>
                      <motion.div initial={{ opacity:0, y:20 }} animate={{ opacity:1, y:0 }} transition={{ duration:0.3, delay:idx*0.1 }} whileHover={{ y:-10 }}>
                        <Card elevation={6} sx={{ borderRadius:3, overflow:'hidden', transition:'transform 0.3s, box-shadow 0.3s', '&:hover':{ transform:'translateY(-5px)', boxShadow:'0 10px 20px rgba(0,0,0,0.1)' } }}>
                          <CardHeader title={<Typography variant="h6" sx={{ fontWeight:'bold', color:'#1a365d' }}>Invoice</Typography>} subheader={<Box display="flex" alignItems="center" mt={1}>{statusChip(inv.status)}</Box>} />
                          <Divider />
                          <CardContent>
                            <Box display="flex" alignItems="center" mb={2}><CalendarToday className="mr-2" style={{ color:'#1a365d' }} /><Typography variant="body2">{moment(inv.createdAt).format('YYYY-MM-DD')}</Typography></Box>
                            <Box display="flex" alignItems="center" mb={2}><MonetizationOn className="mr-2" style={{ color:'#1a365d' }} /><Typography variant="body2">{inv.currency} {Number(inv.amount).toFixed(2)}</Typography></Box>
                            {inv.notes && <Box display="flex" alignItems="center" mb={2}><Description className="mr-2" style={{ color:'#1a365d' }} /><Typography variant="body2">{inv.notes.substring(0,50)+(inv.notes.length>50?'...':'')}</Typography></Box>}
                          </CardContent>
                          <CardActions sx={{ p:2, pt:0 }}>
                            {inv.status.toUpperCase()!=='PAID' ? 
                              <Button variant="contained" sx={{ borderRadius:50, fontWeight:'bold', bgcolor:'#3b82f6', '&:hover':{bgcolor:'#2563eb'} }} onClick={()=>handlePayNow(inv)}>Pay Now</Button>
                              : <Button variant="outlined" sx={{ borderRadius:50, color:'#1a365d', borderColor:'#1a365d' }}>Paid</Button>}
                          </CardActions>
                        </Card>
                      </motion.div>
                    </Grid>
                  ))}
                </Grid>
              )}
            </motion.div>
          </Container>
        </Box>

        <ScrollTop>
          <Fab sx={{ bgcolor:'#1a365d', '&:hover':{bgcolor:'#2a4365'}, boxShadow:'0 4px 20px rgba(0,0,0,0.2)' }} size="medium"><ArrowUpward /></Fab>
        </ScrollTop>

        <Backdrop open={loading}><CircularProgress color="inherit" /></Backdrop>
      </div>
    </div>
  );
};

export default PatientInvoices;
