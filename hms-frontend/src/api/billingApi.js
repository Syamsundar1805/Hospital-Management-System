import API from "./index";

// Create a new bill
export const createBill = async (billData) => {
  const response = await API.post("/billing", billData);
  return response.data;
};

// Fetch all invoices for admin
export const fetchInvoices = async () => {
  const response = await API.get("/billing/invoices");
  return response.data;
};

// Fetch invoice details
export const fetchInvoiceById = async (invoiceId) => {
  const response = await API.get(`/billing/invoices/${invoiceId}`);
  return response.data;
};

// Create Razorpay order
export const createRazorpayOrder = async (amount) => {
  const response = await API.post("/billing/payment/create-order", { amount });
  return response.data;
};

// Verify Razorpay payment
export const verifyRazorpayPayment = async (paymentData) => {
  const response = await API.post("/billing/payment/verify", paymentData);
  return response.data;
};
