import React, { useEffect, useState } from "react";
import { fetchInvoiceById } from "../../../api/billingApi";
import { useParams } from "react-router-dom";
import toast from "react-hot-toast";

const BillingDetails = () => {
  const { billId } = useParams();
  const [bill, setBill] = useState(null);

  const fetchBill = async () => {
    try {
      const response = await fetchInvoiceById(billId);
      setBill(response.data);
    } catch (error) {
      toast.error("Failed to fetch bill details");
    }
  };

  useEffect(() => {
    fetchBill();
  }, [billId, fetchBill]); // Added fetchBill to the dependency array

  if (!bill) return <p>Loading bill details...</p>;

  return (
    <div className="bg-white p-6 shadow rounded">
      <h2 className="text-2xl font-bold mb-4">Bill #{bill.id}</h2>
      <p><strong>Patient:</strong> {bill.patientName}</p>
      <p><strong>Total Amount:</strong> ₹{bill.totalAmount}</p>
      <p><strong>Status:</strong> {bill.status}</p>
      <p><strong>Date:</strong> {new Date(bill.createdAt).toLocaleString()}</p>

      <h3 className="mt-4 font-semibold">Items</h3>
      <ul className="list-disc ml-6">
        {bill.items && bill.items.map((item, index) => (
          <li key={index}>
            {item.name} - {item.quantity} x ₹{item.price}
          </li>
        ))}
      </ul>
    </div>
  );
};

export default BillingDetails;