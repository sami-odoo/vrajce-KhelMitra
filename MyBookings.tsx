import React, { useEffect, useState, useCallback } from 'react';
import { Calendar, Clock, MapPin, DollarSign, Users, X, CheckCircle, AlertCircle } from 'lucide-react';
import { Sidebar } from '../components/Sidebar';
import { getCurrentUser, getToken } from '../utils/auth';

interface Booking {
  id: string;
  booking_date: string;
  start_time: string;
  end_time: string;
  total_hours: number;
  total_amount: number;
  status: 'booked' | 'cancelled' | 'completed';
  notes: string;
  booking_time: string;
  court_name: string;
  sport_type: string;
  facility_name: string;
  facility_location: string;
}

const MyBookings: React.FC = () => {
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [cancellingId, setCancellingId] = useState<string | null>(null);
  const [filter, setFilter] = useState<'all' | 'upcoming' | 'past' | 'cancelled'>('all');

  const currentUser = getCurrentUser();

  const fetchBookings = useCallback(async () => {
    try {
      const token = getToken();
      if (!token) {
        setError('Please log in to view your bookings');
        return;
      }

      const response = await fetch('http://localhost:5000/api/bookings/user/bookings', {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });
      
      const data = await response.json();
      
      if (response.ok) {
        setBookings(data.bookings);
      } else {
        setError(data.error || 