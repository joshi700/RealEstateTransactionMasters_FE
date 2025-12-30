import { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { leads as leadsAPI } from '../services/api';
import {
  LogOut, Search, Filter, TrendingUp, Clock, CheckCircle2,
  XCircle, AlertCircle, Eye, Calendar, MapPin, User, FileText
} from 'lucide-react';
import { PieChart, Pie, Cell, ResponsiveContainer, Legend, Tooltip } from 'recharts';

export default function BrokerDashboard() {
  const { user, logout } = useAuth();
  const [leads, setLeads] = useState([]);
  const [stats, setStats] = useState(null);
  const [statuses, setStatuses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState({ status: 'all', search: '' });
  const [selectedLead, setSelectedLead] = useState(null);

  useEffect(() => {
    loadData();
  }, [filters]);

  const loadData = async () => {
    try {
      const [leadsRes, statsRes, statusesRes] = await Promise.all([
        leadsAPI.getAll(filters),
        leadsAPI.getStats(),
        leadsAPI.getStatuses()
      ]);

      setLeads(leadsRes.data.leads);
      setStats(statsRes.data);
      setStatuses(statusesRes.data.statuses);
    } catch (error) {
      console.error('Failed to load data:', error);
    } finally {
      setLoading(false);
    }
  };

  const viewLeadDetails = async (leadId) => {
    try {
      const response = await leadsAPI.getById(leadId);
      setSelectedLead(response.data);
    } catch (error) {
      console.error('Failed to load lead details:', error);
    }
  };

  const getStatusIcon = (status) => {
    const icons = {
      'Offer Drafting in Progress': <FileText className="w-5 h-5" />,
      'Offer Submitted': <TrendingUp className="w-5 h-5" />,
      'Counter Offer Received': <AlertCircle className="w-5 h-5" />,
      'Offer Accepted': <CheckCircle2 className="w-5 h-5" />,
      'Offer Rejected': <XCircle className="w-5 h-5" />,
    };
    return icons[status] || <Clock className="w-5 h-5" />;
  };

  const chartData = stats?.byStatus.map(s => ({
    name: s.status,
    value: parseInt(s.count),
    color: s.color_code
  })) || [];

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="w-16 h-16 border-4 border-primary-600 border-t-transparent rounded-full animate-spin mx-auto"></div>
          <p className="mt-4 text-gray-600">Loading your dashboard...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100">
      {/* Header */}
      <header className="bg-white border-b border-gray-200 sticky top-0 z-10 shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-2xl font-bold text-gray-900">Broker Dashboard</h1>
              <p className="text-sm text-gray-600 mt-1">
                Welcome back, {user?.fullName || user?.email}
              </p>
            </div>
            <button
              onClick={logout}
              className="flex items-center gap-2 px-4 py-2 text-gray-700 hover:bg-gray-100 rounded-lg transition-colors"
            >
              <LogOut className="w-4 h-4" />
              Sign Out
            </button>
          </div>
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <div className="card bg-gradient-to-br from-primary-500 to-primary-600 text-white">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-primary-100 text-sm font-medium">Total Leads</p>
                <p className="text-4xl font-bold mt-2">{stats?.total || 0}</p>
              </div>
              <div className="w-14 h-14 bg-white/20 rounded-xl flex items-center justify-center">
                <TrendingUp className="w-7 h-7" />
              </div>
            </div>
          </div>

          {stats?.byStatus.map((stat, idx) => {
            const isAccepted = stat.status === 'Offer Accepted';
            const isRejected = stat.status === 'Offer Rejected';
            const bgColor = isAccepted ? 'from-green-500 to-green-600' : 
                           isRejected ? 'from-red-500 to-red-600' : 
                           'from-gray-700 to-gray-800';

            if (idx >= 3) return null; // Show only top 3 in cards

            return (
              <div key={stat.status} className={`card bg-gradient-to-br ${bgColor} text-white`}>
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-white/80 text-sm font-medium">{stat.status}</p>
                    <p className="text-4xl font-bold mt-2">{stat.count}</p>
                  </div>
                  <div className="w-14 h-14 bg-white/20 rounded-xl flex items-center justify-center">
                    {getStatusIcon(stat.status)}
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {/* Chart and Filters */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
          {/* Chart */}
          <div className="card lg:col-span-1">
            <h3 className="text-lg font-semibold mb-4">Status Distribution</h3>
            <ResponsiveContainer width="100%" height={250}>
              <PieChart>
                <Pie
                  data={chartData}
                  cx="50%"
                  cy="50%"
                  innerRadius={60}
                  outerRadius={80}
                  paddingAngle={5}
                  dataKey="value"
                >
                  {chartData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip />
                <Legend />
              </PieChart>
            </ResponsiveContainer>
          </div>

          {/* Filters */}
          <div className="card lg:col-span-2">
            <h3 className="text-lg font-semibold mb-4">Filter Leads</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="label">
                  <Filter className="w-4 h-4 inline mr-2" />
                  Status
                </label>
                <select
                  className="input"
                  value={filters.status}
                  onChange={(e) => setFilters({ ...filters, status: e.target.value })}
                >
                  <option value="all">All Statuses</option>
                  {statuses.map(s => (
                    <option key={s.id} value={s.status_name}>{s.status_name}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="label">
                  <Search className="w-4 h-4 inline mr-2" />
                  Search
                </label>
                <input
                  type="text"
                  className="input"
                  placeholder="Client name, address, or ID..."
                  value={filters.search}
                  onChange={(e) => setFilters({ ...filters, search: e.target.value })}
                />
              </div>
            </div>
          </div>
        </div>

        {/* Leads Table */}
        <div className="card">
          <div className="flex items-center justify-between mb-6">
            <h3 className="text-xl font-semibold">Your Leads</h3>
            <span className="text-sm text-gray-600">{leads.length} lead(s)</span>
          </div>

          {leads.length === 0 ? (
            <div className="text-center py-12">
              <AlertCircle className="w-16 h-16 text-gray-400 mx-auto mb-4" />
              <p className="text-gray-600">No leads found matching your filters</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-gray-200">
                    <th className="text-left py-3 px-4 font-semibold text-gray-700">Lead ID</th>
                    <th className="text-left py-3 px-4 font-semibold text-gray-700">Client</th>
                    <th className="text-left py-3 px-4 font-semibold text-gray-700">Property</th>
                    <th className="text-left py-3 px-4 font-semibold text-gray-700">Status</th>
                    <th className="text-left py-3 px-4 font-semibold text-gray-700">Last Updated</th>
                    <th className="text-left py-3 px-4 font-semibold text-gray-700">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {leads.map((lead) => (
                    <tr key={lead.id} className="border-b border-gray-100 hover:bg-gray-50 transition-colors">
                      <td className="py-4 px-4 font-mono text-sm">{lead.lead_id}</td>
                      <td className="py-4 px-4">
                        <div className="flex items-center gap-2">
                          <div className="w-8 h-8 bg-primary-100 rounded-full flex items-center justify-center">
                            <User className="w-4 h-4 text-primary-600" />
                          </div>
                          <span className="font-medium">{lead.client_name}</span>
                        </div>
                      </td>
                      <td className="py-4 px-4">
                        <div className="flex items-start gap-2">
                          <MapPin className="w-4 h-4 text-gray-400 mt-1 flex-shrink-0" />
                          <span className="text-sm text-gray-600">{lead.property_address}</span>
                        </div>
                      </td>
                      <td className="py-4 px-4">
                        <span
                          className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-sm font-medium"
                          style={{
                            backgroundColor: `${lead.color_code}20`,
                            color: lead.color_code
                          }}
                        >
                          {getStatusIcon(lead.status)}
                          {lead.status}
                        </span>
                      </td>
                      <td className="py-4 px-4">
                        <div className="flex items-center gap-2 text-sm text-gray-600">
                          <Calendar className="w-4 h-4" />
                          {new Date(lead.last_updated).toLocaleDateString()}
                        </div>
                      </td>
                      <td className="py-4 px-4">
                        <button
                          onClick={() => viewLeadDetails(lead.lead_id)}
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 text-sm font-medium text-primary-600 hover:bg-primary-50 rounded-lg transition-colors"
                        >
                          <Eye className="w-4 h-4" />
                          View
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>

      {/* Lead Details Modal */}
      {selectedLead && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50" onClick={() => setSelectedLead(null)}>
          <div className="bg-white rounded-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto" onClick={(e) => e.stopPropagation()}>
            <div className="p-6">
              <div className="flex items-start justify-between mb-6">
                <div>
                  <h2 className="text-2xl font-bold mb-1">{selectedLead.lead.client_name}</h2>
                  <p className="text-gray-600">Lead ID: {selectedLead.lead.lead_id}</p>
                </div>
                <button
                  onClick={() => setSelectedLead(null)}
                  className="text-gray-400 hover:text-gray-600"
                >
                  ✕
                </button>
              </div>

              <div className="space-y-4 mb-6">
                <div>
                  <label className="text-sm font-medium text-gray-500">Property Address</label>
                  <p className="text-gray-900 mt-1">{selectedLead.lead.property_address}</p>
                </div>

                <div>
                  <label className="text-sm font-medium text-gray-500">Current Status</label>
                  <div className="mt-2">
                    <span
                      className="inline-flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium"
                      style={{
                        backgroundColor: `${selectedLead.lead.color_code}20`,
                        color: selectedLead.lead.color_code
                      }}
                    >
                      {getStatusIcon(selectedLead.lead.status)}
                      {selectedLead.lead.status}
                    </span>
                  </div>
                  <p className="text-sm text-gray-600 mt-2">{selectedLead.lead.status_description}</p>
                </div>

                <div>
                  <label className="text-sm font-medium text-gray-500">Last Updated</label>
                  <p className="text-gray-900 mt-1">
                    {new Date(selectedLead.lead.last_updated).toLocaleDateString('en-US', {
                      year: 'numeric',
                      month: 'long',
                      day: 'numeric'
                    })}
                  </p>
                </div>
              </div>

              {selectedLead.history?.length > 0 && (
                <div>
                  <h3 className="text-lg font-semibold mb-4">Status History</h3>
                  <div className="space-y-3">
                    {selectedLead.history.map((h, idx) => (
                      <div key={h.id} className="flex items-start gap-3 p-3 bg-gray-50 rounded-lg">
                        <div className="w-8 h-8 bg-primary-100 rounded-full flex items-center justify-center flex-shrink-0">
                          <Clock className="w-4 h-4 text-primary-600" />
                        </div>
                        <div className="flex-1">
                          <div className="flex items-center gap-2">
                            {h.old_status && (
                              <span className="text-sm text-gray-500">{h.old_status}</span>
                            )}
                            {h.old_status && <span className="text-gray-400">→</span>}
                            <span className="text-sm font-medium text-gray-900">{h.new_status}</span>
                          </div>
                          <p className="text-xs text-gray-500 mt-1">
                            {new Date(h.changed_at).toLocaleString()}
                          </p>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
