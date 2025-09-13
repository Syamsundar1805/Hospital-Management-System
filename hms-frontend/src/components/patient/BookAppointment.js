// src/components/patient/BookAppointment.js
import React, { useState, useEffect } from 'react';
import {
  Typography,
  TextField,
  Button,
  Grid,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
} from '@mui/material';
import { LocalizationProvider, DatePicker, TimePicker } from '@mui/x-date-pickers';
import { AdapterDateFns } from '@mui/x-date-pickers/AdapterDateFns';
import moment from 'moment';
import API from '../../api';

const BookAppointment = () => {
  const [appointment, setAppointment] = useState({
    name: '',
    email: '',
    date: null,
    time: null,
    purpose: '',
    doctorId: '',
    department: '',
  });

  const [profile, setProfile] = useState({});
  const [doctors, setDoctors] = useState([]);
  const [departments] = useState([
    'Cardiology',
    'Neurology',
    'Pediatrics',
    'Orthopedics',
    'Oncology',
    'General Medicine',
  ]);
  const [availableSlots, setAvailableSlots] = useState([]);
  const [selectedSlot, setSelectedSlot] = useState(null);
  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);
  const [successDialogOpen, setSuccessDialogOpen] = useState(false);

  useEffect(() => {
    fetchProfile();
    fetchDoctors();
  }, []);

  useEffect(() => {
    if (appointment.doctorId && appointment.date) {
      fetchAvailableSlots();
    }
  }, [appointment.doctorId, appointment.date]);

  const fetchProfile = async () => {
    try {
      const response = await API.get('/patient/profile');
      setProfile(response.data);
      setAppointment((prev) => ({
        ...prev,
        name: response.data.name || '',
        email: response.data.email || '',
      }));
    } catch (error) {
      console.error('Error fetching profile:', error);
    }
  };

  const fetchDoctors = async () => {
    try {
      const response = await API.get('/doctors');
      setDoctors(response.data || []);
    } catch (error) {
      console.error('Error fetching doctors:', error);
    }
  };

  const fetchAvailableSlots = async () => {
    try {
      const formattedDate = moment(appointment.date).format('YYYY-MM-DD');
      const response = await API.get(`/doctor/available-slots?doctorId=${appointment.doctorId}&date=${formattedDate}`);
      setAvailableSlots(response.data || []);
      setSelectedSlot(null);
    } catch (error) {
      console.error('Error fetching slots:', error);
    }
  };

  const validateForm = () => {
    const newErrors = {};

    if (!appointment.name.trim()) newErrors.name = 'Name is required';
    if (!appointment.email.trim()) {
      newErrors.email = 'Email is required';
    } else if (!/\S+@\S+\.\S+/.test(appointment.email)) {
      newErrors.email = 'Invalid email';
    }
    if (!appointment.date) newErrors.date = 'Date is required';
    if (!appointment.time) newErrors.time = 'Time is required';
    if (!appointment.purpose.trim()) newErrors.purpose = 'Purpose is required';

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setAppointment({ ...appointment, [name]: value });
    if (errors[name]) {
      const newErrors = { ...errors };
      delete newErrors[name];
      setErrors(newErrors);
    }
  };

  const handleDateChange = (date) => {
    setAppointment({ ...appointment, date });
    if (errors.date) {
      const newErrors = { ...errors };
      delete newErrors.date;
      setErrors(newErrors);
    }
  };

  const handleTimeChange = (time) => {
    setAppointment({ ...appointment, time });
    if (errors.time) {
      const newErrors = { ...errors };
      delete newErrors.time;
      setErrors(newErrors);
    }
  };

  const handleSlotSelect = (slot) => {
    setSelectedSlot(slot);
    setAppointment({ ...appointment, time: moment(slot, 'HH:mm').toDate() });
    if (errors.time) {
      const newErrors = { ...errors };
      delete newErrors.time;
      setErrors(newErrors);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validateForm()) return;

    setSubmitting(true);
    try {
      const appointmentDateTime = moment(appointment.date)
        .hour(moment(appointment.time).hour())
        .minute(moment(appointment.time).minute())
        .format('YYYY-MM-DDTHH:mm:ss');

      const data = {
        purpose: appointment.purpose,
        appointmentDateTime,
        doctorId: appointment.doctorId,
        department: appointment.department,
      };

      await API.post('/patient/appointments', data);
      setSuccessDialogOpen(true);
      setAppointment({
        ...appointment,
        date: null,
        time: null,
        purpose: '',
        doctorId: '',
        department: '',
      });
      setSelectedSlot(null);
      setAvailableSlots([]);
    } catch (error) {
      console.error('Error booking appointment:', error);
    } finally {
      setSubmitting(false);
    }
  };

  const handleCloseSuccessDialog = () => {
    setSuccessDialogOpen(false);
  };

  return (
    <div>
      <form onSubmit={handleSubmit}>
        <Grid container spacing={2}>
          <Grid item xs={12} md={6}>
            <TextField
              fullWidth
              label="Full Name"
              name="name"
              value={appointment.name}
              onChange={handleChange}
              error={!!errors.name}
              helperText={errors.name}
            />
          </Grid>

          <Grid item xs={12} md={6}>
            <TextField
              fullWidth
              label="Email"
              name="email"
              type="email"
              value={appointment.email}
              onChange={handleChange}
              error={!!errors.email}
              helperText={errors.email}
            />
          </Grid>

          <Grid item xs={12} md={6}>
            <FormControl fullWidth>
              <InputLabel>Department</InputLabel>
              <Select
                name="department"
                value={appointment.department}
                onChange={handleChange}
              >
                {departments.map((dept) => (
                  <MenuItem key={dept} value={dept}>
                    {dept}
                  </MenuItem>
                ))}
              </Select>
            </FormControl>
          </Grid>

          <Grid item xs={12} md={6}>
            <FormControl fullWidth>
              <InputLabel>Doctor</InputLabel>
              <Select
                name="doctorId"
                value={appointment.doctorId}
                onChange={handleChange}
              >
                {doctors
                  .filter((doc) => doc.specialization === appointment.department)
                  .map((doc) => (
                    <MenuItem key={doc.id} value={doc.id}>
                      {doc.name}
                    </MenuItem>
                  ))}
              </Select>
            </FormControl>
          </Grid>

          <Grid item xs={12} md={6}>
            <LocalizationProvider dateAdapter={AdapterDateFns}>
              <DatePicker
                label="Appointment Date"
                value={appointment.date}
                onChange={handleDateChange}
                renderInput={(params) => (
                  <TextField
                    {...params}
                    fullWidth
                    error={!!errors.date}
                    helperText={errors.date}
                  />
                )}
              />
            </LocalizationProvider>
          </Grid>

          <Grid item xs={12} md={6}>
            <LocalizationProvider dateAdapter={AdapterDateFns}>
              <TimePicker
                label="Appointment Time"
                value={appointment.time}
                onChange={handleTimeChange}
                renderInput={(params) => (
                  <TextField
                    {...params}
                    fullWidth
                    error={!!errors.time}
                    helperText={errors.time}
                  />
                )}
              />
            </LocalizationProvider>
          </Grid>

          <Grid item xs={12}>
            <TextField
              fullWidth
              label="Purpose"
              name="purpose"
              value={appointment.purpose}
              onChange={handleChange}
              multiline
              rows={3}
              error={!!errors.purpose}
              helperText={errors.purpose}
            />
          </Grid>

          <Grid item xs={12}>
            <Button type="submit" variant="contained" disabled={submitting}>
              {submitting ? 'Booking...' : 'Book Appointment'}
            </Button>
          </Grid>
        </Grid>
      </form>

      <Dialog open={successDialogOpen} onClose={handleCloseSuccessDialog}>
        <DialogTitle>Appointment Booked</DialogTitle>
        <DialogContent>
          <Typography>Your appointment has been booked successfully.</Typography>
        </DialogContent>
        <DialogActions>
          <Button onClick={handleCloseSuccessDialog}>Close</Button>
        </DialogActions>
      </Dialog>
    </div>
  );
};

export default BookAppointment;
