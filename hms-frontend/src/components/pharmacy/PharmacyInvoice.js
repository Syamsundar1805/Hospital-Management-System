import React, { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import PharmacyAPI from "../../api/pharmacyApi";
import {
  Container,
  Typography,
  CircularProgress,
  Paper,
  Table,
  TableHead,
  TableRow,
  TableCell,
  TableBody,
  Box,
  Divider,
} from "@mui/material";

const PharmacyInvoice = () => {
  const { orderId } = useParams(); // ✅ extract orderId from route
  const [invoice, setInvoice] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!orderId) {
      console.error("❌ No orderId provided in route params");
      setLoading(false);
      return;
    }

    const fetchOrderDetails = async () => {
      try {
        const response = await PharmacyAPI.getOrderById(orderId); // ✅ correct API call
        setInvoice(response.data);
      } catch (error) {
        console.error("❌ Error fetching order details:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchOrderDetails();
  }, [orderId]);

  if (loading) {
    return (
      <Container sx={{ mt: 5, textAlign: "center" }}>
        <CircularProgress />
        <Typography variant="body1" sx={{ mt: 2 }}>
          Loading invoice details...
        </Typography>
      </Container>
    );
  }

  if (!invoice) {
    return (
      <Container sx={{ mt: 5, textAlign: "center" }}>
        <Typography variant="h6" color="error">
          Order not found
        </Typography>
      </Container>
    );
  }

  return (
    <Container sx={{ mt: 5 }}>
      <Paper sx={{ p: 4 }}>
        <Typography variant="h4" gutterBottom>
          Pharmacy Invoice
        </Typography>

        <Divider sx={{ my: 2 }} />

        {/* Order Info */}
        <Box sx={{ mb: 3 }}>
          <Typography variant="subtitle1">
            <strong>Order ID:</strong> {invoice.id}
          </Typography>
          <Typography variant="subtitle1">
            <strong>Patient ID:</strong> {invoice.patientId}
          </Typography>
          <Typography variant="subtitle1">
            <strong>Status:</strong> {invoice.status}
          </Typography>
          <Typography variant="subtitle1">
            <strong>Created At:</strong>{" "}
            {new Date(invoice.createdAt).toLocaleString()}
          </Typography>
          <Typography variant="subtitle1">
            <strong>Updated At:</strong>{" "}
            {new Date(invoice.updatedAt).toLocaleString()}
          </Typography>
        </Box>

        {/* Medicines Table */}
        <Table>
          <TableHead>
            <TableRow>
              <TableCell><strong>Medicine</strong></TableCell>
              <TableCell><strong>Quantity</strong></TableCell>
              <TableCell><strong>Price ($)</strong></TableCell>
              <TableCell><strong>Total ($)</strong></TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {invoice.medicines && invoice.medicines.length > 0 ? (
              invoice.medicines.map((med, index) => (
                <TableRow key={index}>
                  <TableCell>{med.name}</TableCell>
                  <TableCell>{med.quantity}</TableCell>
                  <TableCell>{med.price}</TableCell>
                  <TableCell>{(med.quantity * med.price).toFixed(2)}</TableCell>
                </TableRow>
              ))
            ) : (
              <TableRow>
                <TableCell colSpan={4} align="center">
                  No medicines in this order
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>

        {/* Order Total */}
        <Divider sx={{ my: 2 }} />
        <Typography variant="h6" align="right">
          Total: $
          {invoice.medicines
            ? invoice.medicines
                .reduce((sum, med) => sum + med.quantity * med.price, 0)
                .toFixed(2)
            : "0.00"}
        </Typography>
      </Paper>
    </Container>
  );
};

export default PharmacyInvoice;
