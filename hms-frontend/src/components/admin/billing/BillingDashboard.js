import React, { useEffect, useState } from "react";
import { fetchInvoices } from '../../../api/billingApi';
import { useNavigate } from "react-router-dom";

export default function BillingDashboard() {
  const [invoices, setInvoices] = useState([]);
  const navigate = useNavigate();

  useEffect(() => {
    const loadInvoices = async () => {
      try {
        const data = await fetchInvoices();
        setInvoices(data);
      } catch (error) {
        console.error("Failed to fetch invoices", error);
      }
    };
    loadInvoices();
  }, []);

  return (
    <div className="p-6">
      <h2 className="text-2xl font-bold mb-4">Billing Dashboard</h2>
      <div className="overflow-x-auto">
        <table className="min-w-full bg-white border">
          <thead>
            <tr className="bg-gray-100">
              <th className="p-3 text-left">Invoice ID</th>
              <th className="p-3 text-left">Patient</th>
              <th className="p-3 text-left">Total Amount</th>
              <th className="p-3 text-left">Status</th>
              <th className="p-3 text-left">Actions</th>
            </tr>
          </thead>
          <tbody>
            {invoices.map((invoice) => (
              <tr key={invoice.id} className="border-b">
                <td className="p-3">{invoice.id}</td>
                <td className="p-3">{invoice.patientName}</td>
                <td className="p-3">₹{invoice.totalAmount}</td>
                <td className="p-3">{invoice.status}</td>
                <td className="p-3">
                  <button
                    className="bg-blue-500 text-white px-4 py-2 rounded"
                    onClick={() => navigate(`/billing/invoice/${invoice.id}`)}
                  >
                    View
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
