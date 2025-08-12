import React, { useState, useRef, useEffect } from 'react';
import { Bell, Check, X, Clock, Users } from 'lucide-react';
import { getCurrentUser, getToken } from '../utils/auth';

interface JoinRequestNotification {
  request_id: number;
  match_id: number;
  user_id: number;
  fullname: string;
  phone_no: string;
  location: string;
  date_time: string;
  match_location: string;
  request_time: string;
  status: string;
}

export const NotificationDropdown: React.FC = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [requests, setRequests] = useState<JoinRequestNotification[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const dropdownRef = useRef<HTMLDivElement>(null);
  const user = getCurrentUser();
  const token = getToken();

  useEffect(() => {
    if (isOpen) {
      fetchRequests();
    }
    // eslint-disable-next-line
  }, [isOpen]);

  const fetchRequests = async () => {
    setLoading(true);
    setError('');
    try {
      const res = await fetch('http://localhost:5000/api/join-requests/for-my-matches', {
        headers: {
          'Content-Type': 'application/json',
          ...(token ? { 'Authorization': `Bearer ${token}` } : {})
        }
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.message || 'Failed to fetch join requests');
        setLoading(false);
        return;
      }
      setRequests(data.requests || []);
      setLoading(false);
    } catch (err) {
      setError('Network error');
      setLoading(false);
    }
  };

  const handleApprove = async (requestId: number) => {
    try {
      await fetch(`http://localhost:5000/api/join-requests/${requestId}/approve`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...(token ? { 'Authorization': `Bearer ${token}` } : {})
        }
      });
      fetchRequests();
    } catch (err) {
      alert('Error approving request');
    }
  };

  const handleReject = async (requestId: number) => {
    try {
      await fetch(`http://localhost:5000/api/join-requests/${requestId}/reject`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...(token ? { 'Authorization': `Bearer ${token}` } : {})
        }
      });
      fetchRequests();
    } catch (err) {
      alert('Error rejecting request');
    }
  };

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  return (
    <div className="relative" ref={dropdownRef}>
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="relative p-2 hover:bg-ocean-teal/80 rounded-lg transition-colors"
      >
        <Bell className="h-5 w-5" />
        {requests.length > 0 && (
          <span className="absolute -top-1 -right-1 bg-red-500 text-white text-xs rounded-full h-5 w-5 flex items-center justify-center">
            {requests.length > 9 ? '9+' : requests.length}
          </span>
        )}
      </button>

      {isOpen && (
        <div className="absolute right-0 mt-2 w-96 bg-white rounded-xl shadow-2xl border border-gray-200 z-50 max-h-96 overflow-y-auto">
          <div className="p-4 border-b border-gray-200">
            <h3 className="text-lg font-semibold text-deep-navy">Notifications</h3>
            {requests.length > 0 && (
              <p className="text-sm text-gray-600">{requests.length} pending join request(s)</p>
            )}
          </div>

          <div className="divide-y divide-gray-100">
            {loading ? (
              <div className="p-6 text-center text-gray-500">Loading...</div>
            ) : error ? (
              <div className="p-6 text-center text-red-500">{error}</div>
            ) : requests.length === 0 ? (
              <div className="p-6 text-center text-gray-500">
                <Bell className="h-12 w-12 mx-auto mb-2 text-gray-300" />
                <p>No notifications yet</p>
              </div>
            ) : (
              requests.map((req) => (
                <div key={req.request_id} className="p-4 hover:bg-gray-50 transition-colors">
                  <div className="flex items-start space-x-3">
                    <div className="flex-shrink-0 mt-1">
                      <Users className="h-4 w-4 text-ocean-teal" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between">
                        <p className="text-sm font-medium text-deep-navy truncate">
                          Join Request for Match
                        </p>
                        <div className="flex items-center text-xs text-gray-500">
                          <Clock className="h-3 w-3 mr-1" />
                          {new Date(req.request_time).toLocaleString()}
                        </div>
                      </div>
                      <p className="text-sm text-gray-600 mt-1">
                        <strong>Name:</strong> {req.fullname}<br />
                        <strong>Location:</strong> {req.location || 'N/A'}<br />
                        <strong>Phone:</strong> {req.phone_no || 'N/A'}
                      </p>
                      <p className="text-xs text-gray-500 mt-1">
                        <strong>Match Date:</strong> {new Date(req.date_time).toLocaleDateString()}<br />
                        <strong>Match Time:</strong> {new Date(req.date_time).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}<br />
                        <strong>Match Location:</strong> {req.match_location}
                      </p>
                      <div className="flex space-x-2 mt-3">
                        <button
                          onClick={() => handleApprove(req.request_id)}
                          className="flex items-center px-3 py-1 bg-green-100 text-green-800 rounded-lg text-xs font-medium hover:bg-green-200 transition-colors"
                        >
                          <Check className="h-3 w-3 mr-1" />
                          Approve
                        </button>
                        <button
                          onClick={() => handleReject(req.request_id)}
                          className="flex items-center px-3 py-1 bg-red-100 text-red-800 rounded-lg text-xs font-medium hover:bg-red-200 transition-colors"
                        >
                          <X className="h-3 w-3 mr-1" />
                          Reject
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      )}
    </div>
  );
};