import React, { useState, useEffect } from "react";
import {
  Container,
  Typography,
  Table,
  TableHead,
  TableRow,
  TableCell,
  TableBody,
  Paper,
  Button,
  CircularProgress,
} from "@mui/material";
import { toast } from "react-toastify";
import { useLocation } from "react-router-dom";
import {
  getPatientInvoices,
  getInvoice,
  createPaymentOrder,
  verifyPayment,
} from "../../api"; // Import API functions

const PatientPayments = () => {
  const location = useLocation();
  const selectedInvoiceId = location.state?.invoiceId || null;

  const [invoices, setInvoices] = useState([]);
  const [loading, setLoading] = useState(false);

  // Fetch invoices
  const fetchInvoices = async () => {
    setLoading(true);
    try {
      let response;
      if (selectedInvoiceId) {
        response = await getInvoice(selectedInvoiceId);
        const invoice = {
          invoiceId: response.data.invoiceId || response.data.id,
          amount: response.data.amount || response.data.totalAmount || 0,
          status: response.data.status || 'PENDING',
          currency: response.data.currency || 'INR',
        };
        setInvoices([invoice]);
      } else {
        response = await getPatientInvoices({ page:0, size:20, sortBy:'createdAt' });
        const list = (response.data.content || []).map(inv => ({
          invoiceId: inv.invoiceId || inv.id,
          amount: inv.amount || inv.totalAmount || 0,
          status: inv.status || 'PENDING',
          currency: inv.currency || 'INR',
        }));
        setInvoices(list);
      }
    } catch (error) {
      console.error("Error fetching invoices:", error);
      toast.error("Failed to load invoices");
    } finally { setLoading(false); }
  };

  useEffect(() => { fetchInvoices(); }, [selectedInvoiceId]);

  const loadRazorpayScript = () =>
    new Promise((resolve) => {
      if (window.Razorpay) { resolve(true); return; }
      const script = document.createElement("script");
      script.src = "https://checkout.razorpay.com/v1/checkout.js";
      script.onload = () => resolve(true);
      script.onerror = () => resolve(false);
      document.body.appendChild(script);
    });

  const handlePayNow = async (invoice) => {
    try {
      const scriptLoaded = await loadRazorpayScript();
      if (!scriptLoaded) { toast.error("Razorpay SDK failed to load."); return; }

      const orderRes = await createPaymentOrder({
        invoiceId: invoice.invoiceId,
        amount: invoice.amount * 100,
      });

      const { orderId, amount, currency, razorpayKey } = orderRes.data;
      if (!orderId) { toast.error("Failed to create Razorpay order."); return; }

      const options = {
        key: razorpayKey || "rzp_test_RBVyp79cZylmGs",
        amount: amount,
        currency: currency || "INR",
        name: "Hospital Management System",
        description: `Payment for Invoice #${invoice.invoiceId}`,
        order_id: orderId,
        handler: async function (response) {
          try {
            await verifyPayment({
              orderId: response.razorpay_order_id,
              invoiceId: invoice.invoiceId,
              paymentId: response.razorpay_payment_id,
              signature: response.razorpay_signature,
            });
            toast.success("Payment successful! 🎉");
            fetchInvoices();
          } catch (error) {
            console.error("Payment verification failed:", error);
            toast.error("Payment verification failed. Please contact support.");
          }
        },
        prefill: { email: localStorage.getItem("userEmail"), contact: "9876543210" },
        theme: { color: "#1976d2" },
      };

      const razorpayInstance = new window.Razorpay(options);
      razorpayInstance.open();
    } catch (error) {
      console.error("Error in payment process:", error);
      toast.error("Payment initiation failed. Please try again.");
    }
  };

  return (
    <Container>
      <Typography variant="h4" gutterBottom>My Payments</Typography>
      {loading ? <CircularProgress /> : (
        <Paper>
          <Table>
            <TableHead>
              <TableRow>
                <TableCell>Invoice ID</TableCell>
                <TableCell>Amount</TableCell>
                <TableCell>Status</TableCell>
                <TableCell>Action</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {invoices.length > 0 ? invoices.map((invoice) => (
                <TableRow key={invoice.invoiceId}>
                  <TableCell>{invoice.invoiceId}</TableCell>
                  <TableCell>₹{invoice.amount.toFixed(2)}</TableCell>
                  <TableCell>{invoice.status}</TableCell>
                  <TableCell>
                    {invoice.status !== "PAID" && <Button variant="contained" color="primary" onClick={() => handlePayNow(invoice)}>Pay Now</Button>}
                  </TableCell>
                </TableRow>
              )) : (
                <TableRow>
                  <TableCell colSpan={4} align="center">No invoices found.</TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </Paper>
      )}
    </Container>
  );
};

export default PatientPayments;
