import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import ProtectedRoute from './routes/ProtectedRoute';
import { Toaster } from 'react-hot-toast';

// Pages
import HomePage from './pages/HomePage';
import LoginPage from './pages/LoginPage';
import RegisterPage from './pages/RegisterPage';

// Patient
import PatientDashboard from './pages/patient/PatientDashboard';
import PatientProfile from './components/patient/PatientProfile';
import PatientAppointments from './components/patient/PatientAppointments';
import PatientHistory from './components/patient/PatientMedicalHistory';
import PatientPrescriptions from './components/patient/PatientPrescriptions';
import PatientInvoices from './components/patient/PatientInvoices';
import PatientPayments from './components/patient/PatientPayments';

// Admin
import AdminDashboard from './pages/admin/AdminDashboard';
import AdminProfile from './components/admin/AdminProfile';
import AdminAppointments from './components/admin/AppointmentManagement';
import AdminDoctors from './components/admin/DoctorManagement';
import AdminPatients from './components/admin/PatientManagement';
import AdminPharmacies from './components/admin/PharmacyManagement';
import AdminMedicines from './components/admin/MedicineManagement';
import AdminInvoices from './components/admin/InvoiceManagement';
import AdminReports from './components/admin/HospitalReports';

// Doctor
import DoctorDashboard from './pages/doctor/DoctorDashboard';
import DoctorProfile from './components/doctor/DoctorProfile';
import DoctorAppointments from './components/doctor/DoctorAppointments';
import DoctorPrescribe from './components/doctor/PrescribeMedication';
import DoctorAvailability from './components/doctor/DoctorAvailability';
import DoctorMedicalHistory from './components/doctor/AddMedicalHistory';
import DoctorPatientHistory from './components/doctor/PatientHistory';

// Pharmacy
import PharmacyDashboard from './pages/pharmacy/PharmacyDashboard';
import PharmacyOrders from './components/pharmacy/PharmacyOrders';
import PharmacyOrderForm from './components/pharmacy/PharmacyOrderForm';
import PharmacyInvoice from './components/pharmacy/PharmacyInvoice';

// Billing
import BillingDashboard from './components/admin/billing/BillingDashboard';
import BillingForm from './components/admin/billing/BillingForm';
import BillingDetails from './components/admin/billing/BillingDetails';
import InvoiceDetails from './components/admin/billing/InvoiceDetails';


// NotFound
import NotFound from './pages/NotFound';

function App() {
  return (
    <Router>
      <AuthProvider>
        <Toaster position="top-right" reverseOrder={false} />
        <Routes>
          {/* Public Routes */}
          <Route path="/" element={<HomePage />} />
          <Route path="/login" element={<LoginPage />} />
          <Route path="/register" element={<RegisterPage />} />
          
          {/* Patient Dashboard Routes */}
          <Route
            path="/patient-dashboard"
            element={
              <ProtectedRoute requiredRole="PATIENT">
                <PatientDashboard />
              </ProtectedRoute>
            }
          />
          <Route
            path="/patient-dashboard/profile"
            element={
              <ProtectedRoute requiredRole="PATIENT">
                <PatientProfile />
              </ProtectedRoute>
            }
          />
          <Route
            path="/patient-dashboard/appointments"
            element={
              <ProtectedRoute requiredRole="PATIENT">
                <PatientAppointments />
              </ProtectedRoute>
            }
          />
          <Route
            path="/patient-dashboard/medical-history"
            element={
              <ProtectedRoute requiredRole="PATIENT">
                <PatientHistory />
              </ProtectedRoute>
            }
          />
          <Route
            path="/patient-dashboard/prescriptions"
            element={
              <ProtectedRoute requiredRole="PATIENT">
                <PatientPrescriptions />
              </ProtectedRoute>
            }
          />
          <Route
            path="/patient-dashboard/invoices"
            element={
              <ProtectedRoute requiredRole="PATIENT">
                <PatientInvoices />
              </ProtectedRoute>
            }
          />
          <Route
            path="/patient-dashboard/payments"
            element={
              <ProtectedRoute requiredRole="PATIENT">
                <PatientPayments />
              </ProtectedRoute>
            }
          />
          
          {/* Admin Dashboard Routes */}
          <Route
            path="/admin-dashboard"
            element={
              <ProtectedRoute requiredRole="ADMIN">
                <AdminDashboard />
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin-dashboard/profile"
            element={
              <ProtectedRoute requiredRole="ADMIN">
                <AdminProfile />
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin-dashboard/appointments"
            element={
              <ProtectedRoute requiredRole="ADMIN">
                <AdminAppointments />
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin-dashboard/doctors"
            element={
              <ProtectedRoute requiredRole="ADMIN">
                <AdminDoctors />
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin-dashboard/patients"
            element={
              <ProtectedRoute requiredRole="ADMIN">
                <AdminPatients />
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin-dashboard/pharmacies"
            element={
              <ProtectedRoute requiredRole="ADMIN">
                <AdminPharmacies />
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin-dashboard/medicines"
            element={
              <ProtectedRoute requiredRole="ADMIN">
                <AdminMedicines />
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin-dashboard/invoices"
            element={
              <ProtectedRoute requiredRole="ADMIN">
                <AdminInvoices />
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin-dashboard/reports"
            element={
              <ProtectedRoute requiredRole="ADMIN">
                <AdminReports />
              </ProtectedRoute>
            }
          />
          
          {/* Doctor Dashboard Routes */}
          <Route
            path="/doctor-dashboard"
            element={
              <ProtectedRoute requiredRole="DOCTOR">
                <DoctorDashboard />
              </ProtectedRoute>
            }
          />
          <Route
            path="/doctor-dashboard/profile"
            element={
              <ProtectedRoute requiredRole="DOCTOR">
                <DoctorProfile />
              </ProtectedRoute>
            }
          />
          <Route
            path="/doctor-dashboard/appointments"
            element={
              <ProtectedRoute requiredRole="DOCTOR">
                <DoctorAppointments />
              </ProtectedRoute>
            }
          />
          <Route
            path="/doctor-dashboard/prescribe"
            element={
              <ProtectedRoute requiredRole="DOCTOR">
                <DoctorPrescribe />
              </ProtectedRoute>
            }
          />
          <Route
            path="/doctor-dashboard/availability"
            element={
              <ProtectedRoute requiredRole="DOCTOR">
                <DoctorAvailability />
              </ProtectedRoute>
            }
          />
          <Route
            path="/doctor-dashboard/add-medical-history"
            element={
              <ProtectedRoute requiredRole="DOCTOR">
                <DoctorMedicalHistory />
              </ProtectedRoute>
            }
          />
          <Route
            path="/doctor-dashboard/patient-history"
            element={
              <ProtectedRoute requiredRole="DOCTOR">
                <DoctorPatientHistory />
              </ProtectedRoute>
            }
          />
          
          {/* Pharmacy Dashboard Routes */}
          <Route
            path="/pharmacy-dashboard"
            element={
              <ProtectedRoute requiredRole="PHARMACY">
                <PharmacyDashboard />
              </ProtectedRoute>
            }
          />
          <Route
            path="/pharmacy-dashboard/orders"
            element={
              <ProtectedRoute requiredRole="PHARMACY">
                <PharmacyOrders />
              </ProtectedRoute>
            }
          />
          <Route
            path="/pharmacy-dashboard/new-order"
            element={
              <ProtectedRoute requiredRole="PHARMACY">
                <PharmacyOrderForm />
              </ProtectedRoute>
            }
          />
          <Route
            path="/pharmacy-dashboard/invoice/:orderId"
            element={
              <ProtectedRoute requiredRole="PHARMACY">
                <PharmacyInvoice />
              </ProtectedRoute>
            }
          />
          
          {/* Billing Routes */}
          <Route
            path="/billing-dashboard"
            element={
              <ProtectedRoute requiredRole="ADMIN">
                <BillingDashboard />
              </ProtectedRoute>
            }
          />
          <Route
            path="/billing-dashboard/new"
            element={
              <ProtectedRoute requiredRole="ADMIN">
                <BillingForm />
              </ProtectedRoute>
            }
          />
          <Route
            path="/billing-dashboard/:billId"
            element={
              <ProtectedRoute requiredRole="ADMIN">
                <BillingDetails />
              </ProtectedRoute>
            }
          />
          <Route
            path="/billing/invoice/:invoiceId"
            element={
              <ProtectedRoute requiredRole="PATIENT">
                <InvoiceDetails />
              </ProtectedRoute>
            }
          />
        
          
          
          {/* Fallback */}
          <Route path="*" element={<NotFound />} />
        </Routes>
      </AuthProvider>
    </Router>
  );
}

export default App;