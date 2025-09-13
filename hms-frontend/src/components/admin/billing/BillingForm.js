import React, { useState } from "react";
import { createBill } from "../../../api/billingApi";  // Import the actual exported function
import toast from "react-hot-toast";
import { useNavigate } from "react-router-dom";

const BillingForm = () => {
  const [patientId, setPatientId] = useState("");
  const [items, setItems] = useState([{ name: "", quantity: 1, price: 0 }]);
  const navigate = useNavigate();

  const handleItemChange = (index, field, value) => {
    const updatedItems = [...items];
    updatedItems[index][field] = value;
    setItems(updatedItems);
  };

  const addItem = () => {
    setItems([...items, { name: "", quantity: 1, price: 0 }]);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const billData = { patientId, items };

    try {
      await createBill(billData);  // Use the exported function directly
      toast.success("Bill created successfully!");
      navigate("/admin-dashboard/billing");
    } catch (error) {
      toast.error("Failed to create bill");
    }
  };

  return (
    <form onSubmit={handleSubmit} className="bg-white p-6 shadow rounded">
      <h2 className="text-xl font-semibold mb-4">Create New Bill</h2>

      <div className="mb-4">
        <label className="block text-gray-700">Patient ID</label>
        <input
          type="text"
          value={patientId}
          onChange={(e) => setPatientId(e.target.value)}
          className="border rounded w-full p-2"
          required
        />
      </div>

      <div>
        <h3 className="font-semibold mb-2">Bill Items</h3>
        {items.map((item, index) => (
          <div key={index} className="grid grid-cols-3 gap-2 mb-2">
            <input
              type="text"
              placeholder="Item Name"
              value={item.name}
              onChange={(e) => handleItemChange(index, "name", e.target.value)}
              className="border rounded p-2"
              required
            />
            <input
              type="number"
              placeholder="Quantity"
              value={item.quantity}
              onChange={(e) => handleItemChange(index, "quantity", e.target.value)}
              className="border rounded p-2"
              required
            />
            <input
              type="number"
              placeholder="Price"
              value={item.price}
              onChange={(e) => handleItemChange(index, "price", e.target.value)}
              className="border rounded p-2"
              required
            />
          </div>
        ))}
        <button
          type="button"
          onClick={addItem}
          className="bg-gray-500 text-white px-3 py-1 rounded mt-2"
        >
          + Add Item
        </button>
      </div>

      <button
        type="submit"
        className="bg-blue-500 text-white px-4 py-2 rounded mt-4"
      >
        Create Bill
      </button>
    </form>
  );
};

export default BillingForm;