import React, { useContext, useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { AuthContext } from '../App';
import axios from 'axios';
import { toast } from 'sonner';
import FullCalendar from '@fullcalendar/react';
import dayGridPlugin from '@fullcalendar/daygrid';
import timeGridPlugin from '@fullcalendar/timegrid';
import interactionPlugin from '@fullcalendar/interaction';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

const Appointments = () => {
  const navigate = useNavigate();
  const { user, logout } = useContext(AuthContext);
  const [appointments, setAppointments] = useState([]);
  const [showModal, setShowModal] = useState(false);
  const [selectedDate, setSelectedDate] = useState('');
  const [selectedTime, setSelectedTime] = useState('09:00');
  const [notes, setNotes] = useState('');

  useEffect(() => {
    fetchAppointments();
  }, []);

  const fetchAppointments = async () => {
    const token = localStorage.getItem('token');
    try {
      const response = await axios.get(`${API}/appointments`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setAppointments(response.data);
    } catch (error) {
      console.error('Error fetching appointments:', error);
    }
  };

  const handleDateClick = (arg) => {
    setSelectedDate(arg.dateStr);
    setShowModal(true);
  };

  const bookAppointment = async (e) => {
    e.preventDefault();
    const token = localStorage.getItem('token');
    
    try {
      await axios.post(`${API}/appointments`, {
        date: selectedDate,
        time: selectedTime,
        notes: notes
      }, {
        headers: { Authorization: `Bearer ${token}` }
      });
      
      toast.success('Appointment requested! Awaiting approval.');
      setShowModal(false);
      setNotes('');
      fetchAppointments();
    } catch (error) {
      toast.error('Failed to book appointment');
    }
  };

  // Convert appointments to calendar events
  const calendarEvents = appointments.map(apt => ({
    title: apt.status === 'approved' ? `✓ ${apt.time}` : `⏱ ${apt.time}`,
    date: apt.date,
    color: apt.status === 'approved' ? '#48bb78' : apt.status === 'rejected' ? '#f56565' : '#ed8936'
  }));

  return (
    <div className="dashboard" data-testid="appointments-page">
      {/* Navbar */}
      <nav className="navbar">
        <div className="navbar-container">
          <a href="/" className="navbar-brand" data-testid="appointments-brand">DermaCare</a>
          <div className="navbar-menu">
            <button onClick={() => navigate('/dashboard')} className="nav-link" data-testid="nav-dashboard">Dashboard</button>
            <button onClick={() => navigate('/appointments')} className="nav-link" data-testid="nav-appointments">Appointments</button>
            <button onClick={() => navigate('/shop')} className="nav-link" data-testid="nav-shop">Shop</button>
            <button onClick={logout} className="nav-btn" data-testid="nav-logout">Logout</button>
          </div>
        </div>
      </nav>

      <div className="dashboard-container">
        <h1 style={{fontSize: '2.5rem', marginBottom: '0.5rem', fontFamily: 'Spectral'}} data-testid="appointments-title">
          Book Appointment
        </h1>
        <p style={{color: '#718096', marginBottom: '2rem'}} data-testid="appointments-subtitle">
          Schedule a consultation with our dermatologists
        </p>

        {/* Calendar */}
        <div style={{background: 'white', padding: '2rem', borderRadius: '16px', boxShadow: '0 8px 30px rgba(0,0,0,0.06)'}} data-testid="calendar-container">
          <FullCalendar
            plugins={[dayGridPlugin, timeGridPlugin, interactionPlugin]}
            initialView="dayGridMonth"
            dateClick={handleDateClick}
            events={calendarEvents}
            headerToolbar={{
              left: 'prev,next today',
              center: 'title',
              right: 'dayGridMonth,timeGridWeek'
            }}
            height="auto"
          />
        </div>

        {/* Upcoming Appointments */}
        <div style={{marginTop: '3rem'}}>
          <h2 style={{fontSize: '2rem', marginBottom: '1.5rem', fontFamily: 'Spectral'}} data-testid="upcoming-title">
            My Appointments
          </h2>
          {appointments.length === 0 ? (
            <div className="dashboard-card" data-testid="no-appointments">
              <p style={{color: '#718096'}}>No appointments yet. Click on a date in the calendar to book.</p>
            </div>
          ) : (
            <div style={{display: 'grid', gap: '1rem'}}>
              {appointments.map(apt => (
                <div 
                  key={apt.id} 
                  className="dashboard-card"
                  style={{display: 'flex', justifyContent: 'space-between', alignItems: 'center'}}
                  data-testid={`appointment-item-${apt.id}`}
                >
                  <div>
                    <h3>{apt.date} at {apt.time}</h3>
                    <p style={{color: '#718096', marginTop: '0.5rem'}}>
                      Status: <span 
                        style={{
                          fontWeight: 600,
                          color: apt.status === 'approved' ? '#48bb78' : apt.status === 'rejected' ? '#f56565' : '#ed8936'
                        }}
                        data-testid={`status-${apt.id}`}
                      >
                        {apt.status}
                      </span>
                    </p>
                    {apt.notes && (
                      <p style={{color: '#718096', fontSize: '0.875rem', marginTop: '0.5rem'}}>
                        Notes: {apt.notes}
                      </p>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Booking Modal */}
      {showModal && (
        <div style={{
          position: 'fixed',
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          background: 'rgba(0,0,0,0.5)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          zIndex: 1000
        }} onClick={() => setShowModal(false)} data-testid="booking-modal-overlay">
          <div 
            style={{
              background: 'white',
              padding: '2rem',
              borderRadius: '16px',
              maxWidth: '500px',
              width: '90%'
            }} 
            onClick={(e) => e.stopPropagation()}
            data-testid="booking-modal"
          >
            <h2 style={{marginBottom: '1.5rem', fontFamily: 'Spectral'}} data-testid="modal-title">Book Appointment</h2>
            <form onSubmit={bookAppointment}>
              <div className="form-group">
                <label className="form-label" data-testid="modal-date-label">Date</label>
                <input
                  type="text"
                  className="form-input"
                  value={selectedDate}
                  readOnly
                  data-testid="modal-date-input"
                />
              </div>

              <div className="form-group">
                <label className="form-label" data-testid="modal-time-label">Time</label>
                <select
                  className="form-select"
                  value={selectedTime}
                  onChange={(e) => setSelectedTime(e.target.value)}
                  data-testid="modal-time-select"
                >
                  <option value="09:00">09:00 AM</option>
                  <option value="10:00">10:00 AM</option>
                  <option value="11:00">11:00 AM</option>
                  <option value="14:00">02:00 PM</option>
                  <option value="15:00">03:00 PM</option>
                  <option value="16:00">04:00 PM</option>
                </select>
              </div>

              <div className="form-group">
                <label className="form-label" data-testid="modal-notes-label">Notes (Optional)</label>
                <textarea
                  className="form-input"
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  rows={3}
                  placeholder="Any specific concerns?"
                  data-testid="modal-notes-input"
                />
              </div>

              <div style={{display: 'flex', gap: '1rem', marginTop: '1.5rem'}}>
                <button type="submit" className="btn-submit" data-testid="modal-submit-button">
                  Book Appointment
                </button>
                <button 
                  type="button" 
                  onClick={() => setShowModal(false)} 
                  style={{
                    width: '100%',
                    padding: '1rem',
                    background: '#e2e8f0',
                    color: '#2d3748',
                    border: 'none',
                    borderRadius: '12px',
                    fontWeight: 600,
                    cursor: 'pointer'
                  }}
                  data-testid="modal-cancel-button"
                >
                  Cancel
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Appointments;
