import React, { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { fetchInvoiceById, createRazorpayOrder } from '../../../api/billingApi';

export default function InvoiceDetails() {
  const { invoiceId } = useParams();
  const [invoice, setInvoice] = useState(null);
  const navigate = useNavigate();

  useEffect(() => {
    const loadInvoice = async () => {
      try {
        const data = await fetchInvoiceById(invoiceId);
        setInvoice(data);
      } catch (error) {
        console.error("Error loading invoice:", error);
      }
    };
    loadInvoice();
  }, [invoiceId]);

  const handlePayment = async () => {
    try {
      const order = await createRazorpayOrder(invoice.totalAmount * 100); // amount in paise

      const options = {
        key: "rzp_test_RBVyp79cZylmGs", // Replace with your Razorpay Test Key
        amount: order.amount,
        currency: "INR",
        name: "Hospital Management",
        description: "Payment for Invoice",
        order_id: order.id,
        handler: function (response) {
          navigate(`/payment-success?paymentId=${response.razorpay_payment_id}`);
        },
        prefill: {
          name: invoice.patientName,
          email: invoice.patientEmail,
          contact: invoice.patientContact,
        },
        theme: {
          color: "#3399cc",
        },
      };

      const razorpay = new window.Razorpay(options);
      razorpay.open();
    } catch (error) {
      console.error("Error initiating payment:", error);
    }
  };

  if (!invoice) return <div>Loading...</div>;

  return (
    <div className="p-6">
      <h2 className="text-2xl font-bold mb-4">Invoice Details</h2>
      <div className="border p-4 rounded-lg">
        <p><strong>Invoice ID:</strong> {invoice.id}</p>
        <p><strong>Patient Name:</strong> {invoice.patientName}</p>
        <p><strong>Total Amount:</strong> ₹{invoice.totalAmount}</p>
        <p><strong>Status:</strong> {invoice.status}</p>

        {invoice.status === "UNPAID" && (
          <button
            onClick={handlePayment}
            className="mt-4 bg-green-600 text-white px-6 py-2 rounded"
          >
            Pay Now
          </button>
        )}
      </div>
    </div>
  );
}
