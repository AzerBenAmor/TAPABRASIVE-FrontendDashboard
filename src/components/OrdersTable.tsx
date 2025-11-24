import { useState, useMemo } from 'react';
import { Edit2, Trash2, Plus, Search, ChevronUp, ChevronDown, Filter } from 'lucide-react';

interface ClientOrder {
  id: string;
  order_id: string;
  client_name: string;
  product: string;
  quantity: number;
  status: string;
  order_date: string;
}

interface Props {
  orders: ClientOrder[];
  onAdd: () => void;
  onEdit: (item: ClientOrder) => void;
  onDelete: (id: string) => void;
}

type SortField = 'order_id' | 'client_name' | 'quantity' | 'order_date' | 'status';
type SortOrder = 'asc' | 'desc';

export function OrdersTable({ orders, onAdd, onEdit, onDelete }: Props) {
  const [searchTerm, setSearchTerm] = useState('');
  const [sortField, setSortField] = useState<SortField>('order_date');
  const [sortOrder, setSortOrder] = useState<SortOrder>('desc');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [dateRangeStart, setDateRangeStart] = useState<string>('');
  const [dateRangeEnd, setDateRangeEnd] = useState<string>('');
  const [showFilters, setShowFilters] = useState(false);
  const [itemsPerPage, setItemsPerPage] = useState(10);
  const [currentPage, setCurrentPage] = useState(1);

  const statusOptions = ['Pending', 'Processing', 'Completed', 'Cancelled'];

  const filtered = useMemo(() => {
    let result = orders.filter(order => {
      const matchesSearch = order.order_id.toLowerCase().includes(searchTerm.toLowerCase()) ||
        order.client_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        order.product.toLowerCase().includes(searchTerm.toLowerCase());

      const matchesStatus = statusFilter === 'all' || order.status === statusFilter;

      let matchesDate = true;
      if (dateRangeStart) {
        matchesDate = matchesDate && new Date(order.order_date) >= new Date(dateRangeStart);
      }
      if (dateRangeEnd) {
        matchesDate = matchesDate && new Date(order.order_date) <= new Date(dateRangeEnd);
      }

      return matchesSearch && matchesStatus && matchesDate;
    });

    result.sort((a, b) => {
      let aVal: any = a[sortField];
      let bVal: any = b[sortField];

      if (typeof aVal === 'string') {
        aVal = aVal.toLowerCase();
        bVal = (bVal as string).toLowerCase();
      }

      if (sortOrder === 'asc') {
        return aVal > bVal ? 1 : -1;
      } else {
        return aVal < bVal ? 1 : -1;
      }
    });

    return result;
  }, [orders, searchTerm, sortField, sortOrder, statusFilter, dateRangeStart, dateRangeEnd]);

  const paginatedData = useMemo(() => {
    const start = (currentPage - 1) * itemsPerPage;
    return filtered.slice(start, start + itemsPerPage);
  }, [filtered, currentPage, itemsPerPage]);

  const totalPages = Math.ceil(filtered.length / itemsPerPage);

  const toggleSort = (field: SortField) => {
    if (sortField === field) {
      setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc');
    } else {
      setSortField(field);
      setSortOrder('asc');
    }
  };

  const SortIcon = ({ field }: { field: SortField }) => {
    if (sortField !== field) return <div className="w-4 h-4" />;
    return sortOrder === 'asc' ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />;
  };

  const hasActiveFilters = searchTerm || statusFilter !== 'all' || dateRangeStart || dateRangeEnd;

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'Completed':
        return 'bg-green-100 text-green-700';
      case 'Processing':
        return 'bg-blue-100 text-blue-700';
      case 'Cancelled':
        return 'bg-red-100 text-red-700';
      default:
        return 'bg-yellow-100 text-yellow-700';
    }
  };

  const stats = {
    total: filtered.length,
    pending: filtered.filter(o => o.status === 'Pending').length,
    processing: filtered.filter(o => o.status === 'Processing').length,
    completed: filtered.filter(o => o.status === 'Completed').length,
    cancelled: filtered.filter(o => o.status === 'Cancelled').length,
  };

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h2 className="text-3xl font-bold text-slate-800">Client Orders</h2>
          <p className="text-slate-600 mt-1">Manage customer orders and fulfillment</p>
        </div>
        <button
          onClick={onAdd}
          className="flex items-center space-x-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
        >
          <Plus className="w-5 h-5" />
          <span>Add Order</span>
        </button>
      </div>

      <div className="grid grid-cols-5 gap-4 mb-6">
        {[
          { label: 'Total', value: stats.total, color: 'bg-slate-50' },
          { label: 'Pending', value: stats.pending, color: 'bg-yellow-50' },
          { label: 'Processing', value: stats.processing, color: 'bg-blue-50' },
          { label: 'Completed', value: stats.completed, color: 'bg-green-50' },
          { label: 'Cancelled', value: stats.cancelled, color: 'bg-red-50' },
        ].map((stat) => (
          <div key={stat.label} className={`${stat.color} p-4 rounded-lg`}>
            <p className="text-xs text-slate-600 font-semibold mb-1">{stat.label}</p>
            <p className="text-2xl font-bold text-slate-800">{stat.value}</p>
          </div>
        ))}
      </div>

      <div className="bg-white rounded-xl shadow-md overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-200 space-y-4">
          <div className="flex items-center space-x-2 bg-slate-50 px-4 py-2 rounded-lg">
            <Search className="w-5 h-5 text-slate-400" />
            <input
              type="text"
              placeholder="Search by order ID, client name, or product..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="flex-1 bg-slate-50 border-0 focus:ring-0 text-sm focus:outline-none"
            />
            {searchTerm && (
              <button
                onClick={() => setSearchTerm('')}
                className="text-slate-400 hover:text-slate-600"
              >
                ✕
              </button>
            )}
          </div>

          <button
            onClick={() => setShowFilters(!showFilters)}
            className={`flex items-center space-x-2 px-4 py-2 rounded-lg transition-colors ${
              hasActiveFilters
                ? 'bg-blue-50 text-blue-700'
                : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
            }`}
          >
            <Filter className="w-4 h-4" />
            <span className="text-sm font-medium">Filters</span>
            {hasActiveFilters && <span className="text-xs bg-blue-600 text-white px-2 py-1 rounded-full">Active</span>}
          </button>

          {showFilters && (
            <div className="grid grid-cols-1 md:grid-cols-4 gap-3 bg-slate-50 p-4 rounded-lg">
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-2">Status</label>
                <select
                  value={statusFilter}
                  onChange={(e) => {
                    setStatusFilter(e.target.value);
                    setCurrentPage(1);
                  }}
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm focus:ring-2 focus:ring-blue-600 focus:border-transparent"
                >
                  <option value="all">All Status</option>
                  {statusOptions.map(s => (
                    <option key={s} value={s}>{s}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-2">Date From</label>
                <input
                  type="date"
                  value={dateRangeStart}
                  onChange={(e) => {
                    setDateRangeStart(e.target.value);
                    setCurrentPage(1);
                  }}
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm focus:ring-2 focus:ring-blue-600 focus:border-transparent"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-2">Date To</label>
                <input
                  type="date"
                  value={dateRangeEnd}
                  onChange={(e) => {
                    setDateRangeEnd(e.target.value);
                    setCurrentPage(1);
                  }}
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm focus:ring-2 focus:ring-blue-600 focus:border-transparent"
                />
              </div>

              <div className="flex items-end">
                <button
                  onClick={() => {
                    setStatusFilter('all');
                    setDateRangeStart('');
                    setDateRangeEnd('');
                    setCurrentPage(1);
                  }}
                  className="w-full px-3 py-2 bg-slate-200 hover:bg-slate-300 text-slate-700 rounded-lg text-sm font-medium transition-colors"
                >
                  Reset Filters
                </button>
              </div>
            </div>
          )}
        </div>

        {paginatedData.length === 0 ? (
          <div className="px-6 py-12 text-center">
            <p className="text-slate-500">No orders found. {hasActiveFilters && 'Try adjusting your filters.'}</p>
          </div>
        ) : (
          <table className="w-full">
            <thead className="bg-slate-50 border-b border-slate-200">
              <tr>
                <th className="px-6 py-3 text-left">
                  <button
                    onClick={() => toggleSort('order_id')}
                    className="flex items-center space-x-2 text-xs font-semibold text-slate-600 uppercase hover:text-slate-800 transition-colors"
                  >
                    <span>Order ID</span>
                    <SortIcon field="order_id" />
                  </button>
                </th>
                <th className="px-6 py-3 text-left">
                  <button
                    onClick={() => toggleSort('client_name')}
                    className="flex items-center space-x-2 text-xs font-semibold text-slate-600 uppercase hover:text-slate-800 transition-colors"
                  >
                    <span>Client</span>
                    <SortIcon field="client_name" />
                  </button>
                </th>
                <th className="px-6 py-3 text-left text-xs font-semibold text-slate-600 uppercase">Product</th>
                <th className="px-6 py-3 text-left">
                  <button
                    onClick={() => toggleSort('quantity')}
                    className="flex items-center space-x-2 text-xs font-semibold text-slate-600 uppercase hover:text-slate-800 transition-colors"
                  >
                    <span>Qty</span>
                    <SortIcon field="quantity" />
                  </button>
                </th>
                <th className="px-6 py-3 text-left">
                  <button
                    onClick={() => toggleSort('status')}
                    className="flex items-center space-x-2 text-xs font-semibold text-slate-600 uppercase hover:text-slate-800 transition-colors"
                  >
                    <span>Status</span>
                    <SortIcon field="status" />
                  </button>
                </th>
                <th className="px-6 py-3 text-left">
                  <button
                    onClick={() => toggleSort('order_date')}
                    className="flex items-center space-x-2 text-xs font-semibold text-slate-600 uppercase hover:text-slate-800 transition-colors"
                  >
                    <span>Date</span>
                    <SortIcon field="order_date" />
                  </button>
                </th>
                <th className="px-6 py-3 text-left text-xs font-semibold text-slate-600 uppercase">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200">
              {paginatedData.map((order) => (
                <tr key={order.id} className="hover:bg-slate-50 transition-colors">
                  <td className="px-6 py-4 font-medium text-slate-800">{order.order_id}</td>
                  <td className="px-6 py-4 text-slate-600">{order.client_name}</td>
                  <td className="px-6 py-4 text-slate-600">{order.product}</td>
                  <td className="px-6 py-4 text-slate-600">{order.quantity}</td>
                  <td className="px-6 py-4">
                    <span className={`px-3 py-1 rounded-full text-xs font-semibold ${getStatusColor(order.status)}`}>
                      {order.status}
                    </span>
                  </td>
                  <td className="px-6 py-4 text-slate-600">{new Date(order.order_date).toLocaleDateString()}</td>
                  <td className="px-6 py-4">
                    <div className="flex items-center space-x-2">
                      <button
                        onClick={() => onEdit(order)}
                        className="p-2 text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                      >
                        <Edit2 className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => onDelete(order.id)}
                        className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}

        <div className="px-6 py-3 bg-slate-50 border-t border-slate-200">
          <div className="flex items-center justify-between">
            <div className="text-sm text-slate-600">
              Showing {paginatedData.length > 0 ? (currentPage - 1) * itemsPerPage + 1 : 0} to {Math.min(currentPage * itemsPerPage, filtered.length)} of {filtered.length} orders
            </div>

            <div className="flex items-center space-x-3">
              <div className="flex items-center space-x-2">
                <label className="text-xs text-slate-600">Per page:</label>
                <select
                  value={itemsPerPage}
                  onChange={(e) => {
                    setItemsPerPage(parseInt(e.target.value));
                    setCurrentPage(1);
                  }}
                  className="px-2 py-1 border border-slate-300 rounded text-xs focus:ring-2 focus:ring-blue-600"
                >
                  <option value={5}>5</option>
                  <option value={10}>10</option>
                  <option value={25}>25</option>
                  <option value={50}>50</option>
                </select>
              </div>

              <div className="flex items-center space-x-2">
                <button
                  onClick={() => setCurrentPage(prev => Math.max(1, prev - 1))}
                  disabled={currentPage === 1}
                  className="px-3 py-1 border border-slate-300 rounded text-sm hover:bg-slate-100 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                >
                  Previous
                </button>
                <span className="text-sm text-slate-600">
                  Page {currentPage} of {totalPages || 1}
                </span>
                <button
                  onClick={() => setCurrentPage(prev => Math.min(totalPages, prev + 1))}
                  disabled={currentPage === totalPages}
                  className="px-3 py-1 border border-slate-300 rounded text-sm hover:bg-slate-100 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                >
                  Next
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
