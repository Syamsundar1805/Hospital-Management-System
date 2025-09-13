import axios from 'axios';
import toast from 'react-hot-toast';

const API = axios.create({
  baseURL: 'http://localhost:8080/api',
  headers: { 'Content-Type': 'application/json' },
  timeout: 10000,
});

// ========================
// Request Interceptor
// ========================
API.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) config.headers['Authorization'] = `Bearer ${token}`;
    return config;
  },
  (error) => Promise.reject(error)
);

// ========================
// Response Interceptor
// ========================
API.interceptors.response.use(
  (response) => {
    if (response.data && response.data.message) toast.success(response.data.message);
    return response;
  },
  (error) => {
    if (error.response) {
      const { status, data } = error.response;
      if (status === 401) {
        toast.error('Session expired or unauthorized. Please log in again.');
        localStorage.clear();
        window.location.href = '/login';
      } else if (status === 403) {
        toast.error('Access denied. You do not have permission for this action.');
      } else if (data && data.message) {
        toast.error(data.message);
      } else {
        toast.error(`Error ${status}: ${error.response.statusText}`);
      }
    } else if (error.request) {
      toast.error('Network error. Please check your connection.');
    } else {
      toast.error('An unexpected error occurred.');
    }
    return Promise.reject(error);
  }
);

// Auth API
export const registerPatient = (data) => API.post('/auth/register/patient', data);
export const registerAdmin = (data) => API.post('/auth/register/admin', data);
export const verifyOtp = (data) => API.post('/auth/verify-otp', data);
export const login = (data) => API.post('/auth/login', data);
export const loginDoctor = (data) => API.post('/auth/login/doctor', data);
export const loginPharmacy = (data) => API.post('/auth/login/pharmacy', data);
export const refreshToken = (refreshToken) => API.post('/auth/refresh-token', { refreshToken });
export const createDoctorByAdmin = (data) => API.post('/auth/create/doctor', data);


// Admin API
export const getAdminProfile = () => API.get('/admin/profile');
export const createDoctor = (data) => API.post('/admin/doctor/create', data);
export const updateDoctor = (id, data) => API.put(`/admin/doctor/${id}`, data);
export const deleteDoctor = (id) => API.delete(`/admin/doctor/${id}`);
export const getDoctors = (params) => API.get('/admin/doctors', { params });
export const getSpecializations = () => API.get('/admin/specializations');
export const getPatients = (params) => API.get('/admin/patients', { params });
export const deletePatient = (id) => API.delete(`/admin/patient/${id}`);
export const createPharmacyByAdmin = (data) => API.post('/admin/pharmacy/create-by-admin', data);
export const updatePharmacy = (id, data) => API.put(`/admin/pharmacy/${id}`, data);
export const deletePharmacy = (id) => API.delete(`/admin/pharmacy/${id}`);
export const getPharmacies = (params) => API.get('/admin/pharmacies', { params });
export const assignAppointment = (id, doctorId) => API.put(`/admin/appointment/${id}/assign?doctorId=${doctorId}`);

export const getAppointments = (params) => API.get('/admin/appointments', { params });
export const createInvoice = (data) => API.post('/admin/invoice/create', data);
export const getInvoices = (params) => API.get('/admin/invoices', { params });
export const updateInvoiceStatus = (id, status) => API.put(`/admin/invoice/${id}/status?status=${status}`);
export const createMedicine = (data) => API.post('/admin/medicine/create', data);
export const getMedicines = () => API.get('/admin/medicines');
export const deleteMedicine = (id) => API.delete(`/admin/medicine/${id}`);
export const getStats = () => API.get('/admin/reports/stats');
export const generateExcelReport = () => API.get('/admin/reports/excel', { responseType: 'blob' });
export const generatePdfReport = () => API.get('/admin/reports/pdf', { responseType: 'blob' });
export const getDoctorStats = () => API.get('/admin/reports/doctors');
export const getDepartmentStats = () => API.get('/admin/reports/departments');
export const importFromExcel = (file, type) => {
  const formData = new FormData();
  formData.append('file', file);
  return API.post(`/admin/import/${type}`, formData, {
    headers: {
      'Content-Type': 'multipart/form-data'
    }
  });
};

// Patient API
export const getPatientProfile = () => API.get('/patient/profile');
export const updatePatientProfile = (data) => API.put('/patient/profile', data);
export const getPatientDashboard = () => API.get('/patient/dashboard');
export const bookAppointment = (data) => API.post('/patient/appointment/book', data);
export const cancelAppointment = (id) => API.put(`/patient/appointment/${id}/cancel`);
export const rescheduleAppointment = (id, data) => API.put(`/patient/appointment/${id}/reschedule`, data);
export const getPatientAppointments = (params) => API.get('/patient/appointments', { params });
export const getPatientPrescriptions = (params) => API.get('/patient/prescriptions', { params });
export const getPatientMedicalHistory = (params) => API.get('/patient/medical-history/my', { params });
export const getPatientInvoices = (params) => API.get('/invoice/my', { params });

// Doctor API
export const getDoctorProfile = () => API.get('/doctor/profile');
export const updateDoctorProfile = (data) => API.put('/doctor/profile', data);
export const setAvailability = (schedule) => API.put('/doctor/availability', schedule);
export const getDoctorAppointments = (params) => API.get('/doctor/appointments', { params });
export const acceptAppointment = (id) => API.put(`/doctor/appointment/${id}/accept`);
export const rejectAppointment = (id) => API.put(`/doctor/appointment/${id}/reject`);
export const addPrescription = (data) => API.post('/doctor/prescription', data);
export const addMedicalHistory = (data) => API.post('/doctor/medical-history', data);
export const getPatientHistory = (patientId, params) => API.get(`/doctor/patient/${patientId}/history`, { params });
export const searchPatients = (term) => API.get(`/doctor/patients/search?term=${term}`);
export const getAllDoctors = () => API.get('/doctor/all');

// Pharmacy API
export const getPharmacyProfile = () => API.get('/pharmacy/profile');
export const updatePharmacyProfile = (data) => API.put('/pharmacy/profile', data);

// Pharmacy Orders API
export const createPharmacyOrder = (data) => API.post('/pharmacy-orders', data);
export const updatePharmacyOrderStatus = (id, status) => API.put(`/pharmacy-orders/${id}/status?status=${status}`);
export const getPharmacyOrders = (params) => API.get('/pharmacy-orders', { params });
export const getPharmacyOrderById = (id) => API.get(`/pharmacy-orders/${id}`);

// Invoice API
export const getInvoice = (id) => API.get(`/invoice/${id}`);
export const createPaymentOrder = (data) => API.post('/payment/create-order', data);
export const verifyPayment = (data) => API.post('/payment/verify', data);
export const cancelPayment = (id) => API.put(`/payment/cancel/${id}`);

// Notification API
export const getUserNotifications = (params) => API.get('/notifications', { params });
export const markNotificationAsRead = (id) => API.put(`/notifications/${id}/read`);
export const notifyPharmacists = (message) => API.post('/notifications/broadcast/pharmacists', { message });
export const notifyAdmin = (message) => API.post('/notifications/broadcast/admins', { message });
export const notifyDoctor = (doctorId, message) => API.post(`/notifications/doctor/${doctorId}`, { message });
export const notifyPatient = (patientId, message) => API.post(`/notifications/patient/${patientId}`, { message });

export default API;