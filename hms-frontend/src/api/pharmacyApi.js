import API from "./index";

export const PharmacyAPI = {
  // Create a new order
  createOrder: (orderData) => API.post("/pharmacy-orders", orderData),
  
  // Update status of an order
  updateOrderStatus: (orderId, status) =>
    API.put(`/pharmacy-orders/${orderId}/status?status=${status}`),
  
  // Get all orders with pagination
  getOrders: (page = 0, size = 10, sortBy = "createdAt", status = "") =>
    API.get("/pharmacy-orders", {
      params: { page, size, sortBy, status },
    }),
  
  // Get specific order details
  getOrderById: (orderId) => API.get(`/pharmacy-orders/${orderId}`),
  
  // Generate invoice for an order
  generateInvoice: (orderId) => API.post(`/pharmacy-orders/${orderId}/invoice`),
};

export default PharmacyAPI;