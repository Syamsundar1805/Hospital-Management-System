// src/components/admin/billing/BillingList.js
import React, { useEffect, useState } from "react";
import { BillingAPI } from "../../../api/billingApi";
import { useNavigate } from "react-router-dom";
import toast from "react-hot-toast";

const BillingList = () => {
  const [bills, setBills] = useState([]);
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const fetchBills = async () => {
    setLoading(true);
    try {
      const response = await BillingAPI.getBills(0, 10, "createdAt");
      setBills(response.data.content);
    } catch (error) {
      toast.error("Failed to fetch bills");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchBills();
  }, []);

  const handleView = (billId) => {
    navigate(`/admin-dashboard/billing/${billId}`);
  };

  const handleDelete = async (billId) => {
    if (window.confirm("Are you sure you want to delete this bill?")) {
      try {
        await BillingAPI.deleteBill(billId);
        toast.success("Bill deleted successfully!");
        fetchBills();
      } catch (error) {
        toast.error("Failed to delete bill");
      }
    }
  };

  return (
    <div className="bg-white shadow rounded p-4">
      <div className="flex justify-between mb-4">
        <h2 className="text-xl font-semibold">All Bills</h2>
        <button
          onClick={() => navigate("/admin-dashboard/billing/new")}
          className="bg-blue-500 text-white px-4 py-2 rounded"
        >
          Create New Bill
        </button>
      </div>

      {loading ? (
        <p>Loading bills...</p>
      ) : (
        <table className="w-full border">
          <thead>
            <tr className="bg-gray-100">
              <th className="border p-2">Bill ID</th>
              <th className="border p-2">Patient</th>
              <th className="border p-2">Total Amount</th>
              <th className="border p-2">Status</th>
              <th className="border p-2">Created At</th>
              <th className="border p-2">Actions</th>
            </tr>
          </thead>
          <tbody>
            {bills.length === 0 ? (
              <tr>
                <td colSpan="6" className="text-center p-4">
                  No bills found
                </td>
              </tr>
            ) : (
              bills.map((bill) => (
                <tr key={bill.id}>
                  <td className="border p-2">{bill.id}</td>
                  <td className="border p-2">{bill.patientName}</td>
                  <td className="border p-2">₹{bill.totalAmount}</td>
                  <td className="border p-2">{bill.status}</td>
                  <td className="border p-2">
                    {new Date(bill.createdAt).toLocaleDateString()}
                  </td>
                  <td className="border p-2">
                    <button
                      onClick={() => handleView(bill.id)}
                      className="bg-green-500 text-white px-3 py-1 rounded mr-2"
                    >
                      View
                    </button>
                    <button
                      onClick={() => handleDelete(bill.id)}
                      className="bg-red-500 text-white px-3 py-1 rounded"
                    >
                      Delete
                    </button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      )}
    </div>
  );
};

export default BillingList;
