import { useState, useEffect } from 'react';
import { Layers, LogOut, Package, Box, ShoppingCart, BarChart3, Plus, Edit2, Trash2, X, Cpu, MessageCircle } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { supabase } from '../lib/supabase';
import { AIDetector } from './AIDetector';
import { ChatBot } from './ChatBot';
import { AbrasiveTypesTable } from './AbrasiveTypesTable';
import { InventoryTable } from './InventoryTable';
import { OrdersTable } from './OrdersTable';

type Section = 'types' | 'inventory' | 'orders' | 'analytics';

interface AbrasiveType {
  id: string;
  name: string;
  description: string;
}

interface InventoryItem {
  id: string;
  type_id: string;
  type_name: string;
  stock_quantity: number;
  production_date: string;
  supplier: string;
  status: string;
}

interface ClientOrder {
  id: string;
  order_id: string;
  client_name: string;
  product: string;
  quantity: number;
  status: string;
  order_date: string;
}

export function AdminDashboard() {
  const { user, logout } = useAuth();
  const [activeSection, setActiveSection] = useState<Section>('types');
  const [types, setTypes] = useState<AbrasiveType[]>([]);
  const [inventory, setInventory] = useState<InventoryItem[]>([]);
  const [orders, setOrders] = useState<ClientOrder[]>([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [modalType, setModalType] = useState<'add' | 'edit'>('add');
  const [editingId, setEditingId] = useState<string | null>(null);
  const [showAIDetector, setShowAIDetector] = useState(false);
  const [showChatBot, setShowChatBot] = useState(false);

  const [typeForm, setTypeForm] = useState({ name: '', description: '' });
  const [inventoryForm, setInventoryForm] = useState({
    type_name: '',
    stock_quantity: 0,
    production_date: '',
    supplier: '',
    status: 'In Stock'
  });
  const [orderForm, setOrderForm] = useState({
    order_id: '',
    client_name: '',
    product: '',
    quantity: 0,
    status: 'Pending',
    order_date: ''
  });

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    setLoading(true);
    try {
      const [typesRes, invRes, ordersRes] = await Promise.all([
        supabase.from('abrasive_types').select('*').order('created_at', { ascending: false }),
        supabase.from('abrasive_inventory').select('*').order('created_at', { ascending: false }),
        supabase.from('client_orders').select('*').order('created_at', { ascending: false })
      ]);

      if (typesRes.data) setTypes(typesRes.data);
      if (invRes.data) setInventory(invRes.data);
      if (ordersRes.data) setOrders(ordersRes.data);
    } catch (error) {
      console.error('Error fetching data:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleAddType = async () => {
    const { error } = await supabase.from('abrasive_types').insert([typeForm]);
    if (!error) {
      fetchData();
      setShowModal(false);
      setTypeForm({ name: '', description: '' });
    }
  };

  const handleEditType = async () => {
    if (!editingId) return;
    const { error } = await supabase.from('abrasive_types').update(typeForm).eq('id', editingId);
    if (!error) {
      fetchData();
      setShowModal(false);
      setTypeForm({ name: '', description: '' });
      setEditingId(null);
    }
  };

  const handleDeleteType = async (id: string) => {
    if (confirm('Are you sure you want to delete this type?')) {
      await supabase.from('abrasive_types').delete().eq('id', id);
      fetchData();
    }
  };

  const handleAddInventory = async () => {
    const { error } = await supabase.from('abrasive_inventory').insert([inventoryForm]);
    if (!error) {
      fetchData();
      setShowModal(false);
      setInventoryForm({ type_name: '', stock_quantity: 0, production_date: '', supplier: '', status: 'In Stock' });
    }
  };

  const handleEditInventory = async () => {
    if (!editingId) return;
    const { error } = await supabase.from('abrasive_inventory').update(inventoryForm).eq('id', editingId);
    if (!error) {
      fetchData();
      setShowModal(false);
      setInventoryForm({ type_name: '', stock_quantity: 0, production_date: '', supplier: '', status: 'In Stock' });
      setEditingId(null);
    }
  };

  const handleDeleteInventory = async (id: string) => {
    if (confirm('Are you sure you want to delete this inventory item?')) {
      await supabase.from('abrasive_inventory').delete().eq('id', id);
      fetchData();
    }
  };

  const handleAddOrder = async () => {
    const { error } = await supabase.from('client_orders').insert([orderForm]);
    if (!error) {
      fetchData();
      setShowModal(false);
      setOrderForm({ order_id: '', client_name: '', product: '', quantity: 0, status: 'Pending', order_date: '' });
    }
  };

  const handleEditOrder = async () => {
    if (!editingId) return;
    const { error } = await supabase.from('client_orders').update(orderForm).eq('id', editingId);
    if (!error) {
      fetchData();
      setShowModal(false);
      setOrderForm({ order_id: '', client_name: '', product: '', quantity: 0, status: 'Pending', order_date: '' });
      setEditingId(null);
    }
  };

  const handleDeleteOrder = async (id: string) => {
    if (confirm('Are you sure you want to delete this order?')) {
      await supabase.from('client_orders').delete().eq('id', id);
      fetchData();
    }
  };

  const openAddModal = (section: Section) => {
    setModalType('add');
    setEditingId(null);
    setShowModal(true);
  };

  const openEditModal = (section: Section, item: any) => {
    setModalType('edit');
    setEditingId(item.id);

    if (section === 'types') {
      setTypeForm({ name: item.name, description: item.description });
    } else if (section === 'inventory') {
      setInventoryForm({
        type_name: item.type_name,
        stock_quantity: item.stock_quantity,
        production_date: item.production_date,
        supplier: item.supplier,
        status: item.status
      });
    } else if (section === 'orders') {
      setOrderForm({
        order_id: item.order_id,
        client_name: item.client_name,
        product: item.product,
        quantity: item.quantity,
        status: item.status,
        order_date: item.order_date
      });
    }

    setShowModal(true);
  };

  const menuItems = [
    { id: 'types' as Section, label: 'Abrasive Types', icon: Package },
    { id: 'inventory' as Section, label: 'Inventory', icon: Box },
    { id: 'orders' as Section, label: 'Client Orders', icon: ShoppingCart },
    { id: 'analytics' as Section, label: 'Analytics', icon: BarChart3 }
  ];

  const totalStock = inventory.reduce((sum, item) => sum + item.stock_quantity, 0);
  const totalOrders = orders.length;
  const completedOrders = orders.filter(o => o.status === 'Completed').length;

  if (showAIDetector) {
    return <AIDetector onBack={() => setShowAIDetector(false)} />;
  }

  if (showChatBot) {
    return <ChatBot onBack={() => setShowChatBot(false)} />;
  }

  return (
    <div className="h-screen flex flex-col bg-slate-100 overflow-hidden">
      <div className="bg-slate-800 text-white px-6 py-3 flex items-center justify-between shadow-lg">
        <div className="flex items-center space-x-3">
          <Layers className="w-7 h-7 text-blue-400" />
          <span className="text-xl font-bold">TAP Abrasive - Admin Dashboard</span>
        </div>
        <div className="flex items-center space-x-4">
          <button
            onClick={() => setShowAIDetector(true)}
            className="flex items-center space-x-2 px-4 py-2 bg-blue-600 hover:bg-blue-700 rounded-lg transition-colors"
          >
            <Cpu className="w-4 h-4" />
            <span className="text-sm">AI Detector</span>
          </button>
          <button
            onClick={() => setShowChatBot(true)}
            className="flex items-center space-x-2 px-4 py-2 bg-green-600 hover:bg-green-700 rounded-lg transition-colors"
          >
            <MessageCircle className="w-4 h-4" />
            <span className="text-sm">Chat Assistant</span>
          </button>
          <span className="text-sm text-slate-300">Admin: {user?.username}</span>
          <button
            onClick={logout}
            className="flex items-center space-x-2 px-4 py-2 bg-slate-700 hover:bg-slate-600 rounded-lg transition-colors"
          >
            <LogOut className="w-4 h-4" />
            <span className="text-sm">Logout</span>
          </button>
        </div>
      </div>

      <div className="flex flex-1 overflow-hidden">
        <aside className="bg-slate-900 text-slate-300 w-64 overflow-y-auto">
          <nav className="p-4 space-y-1">
            {menuItems.map((item) => {
              const Icon = item.icon;
              return (
                <button
                  key={item.id}
                  onClick={() => setActiveSection(item.id)}
                  className={`w-full flex items-center space-x-3 px-4 py-3 rounded-lg transition-all ${
                    activeSection === item.id
                      ? 'bg-blue-600 text-white shadow-lg'
                      : 'hover:bg-slate-800 text-slate-400 hover:text-white'
                  }`}
                >
                  <Icon className="w-5 h-5" />
                  <span className="font-medium">{item.label}</span>
                </button>
              );
            })}
          </nav>
        </aside>

        <main className="flex-1 overflow-auto p-8">
          <div className="max-w-7xl mx-auto">
            {activeSection === 'types' && (
              <AbrasiveTypesTable
                types={types}
                onAdd={() => openAddModal('types')}
                onEdit={(item) => openEditModal('types', item)}
                onDelete={handleDeleteType}
              />
            )}

            {activeSection === 'inventory' && (
              <InventoryTable
                inventory={inventory}
                onAdd={() => openAddModal('inventory')}
                onEdit={(item) => openEditModal('inventory', item)}
                onDelete={handleDeleteInventory}
              />
            )}

            {activeSection === 'orders' && (
              <OrdersTable
                orders={orders}
                onAdd={() => openAddModal('orders')}
                onEdit={(item) => openEditModal('orders', item)}
                onDelete={handleDeleteOrder}
              />
            )}

            {activeSection === 'analytics' && (
              <div>
                <h2 className="text-3xl font-bold text-slate-800 mb-6">Analytics & Reports</h2>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
                  <div className="bg-white rounded-xl p-6 shadow-md border-l-4 border-blue-600">
                    <div className="flex items-center justify-between mb-4">
                      <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center">
                        <Box className="w-6 h-6 text-blue-600" />
                      </div>
                    </div>
                    <h3 className="text-2xl font-bold text-slate-800 mb-1">{totalStock}</h3>
                    <p className="text-slate-600 text-sm">Total Stock Units</p>
                  </div>

                  <div className="bg-white rounded-xl p-6 shadow-md border-l-4 border-green-600">
                    <div className="flex items-center justify-between mb-4">
                      <div className="w-12 h-12 bg-green-100 rounded-lg flex items-center justify-center">
                        <ShoppingCart className="w-6 h-6 text-green-600" />
                      </div>
                    </div>
                    <h3 className="text-2xl font-bold text-slate-800 mb-1">{totalOrders}</h3>
                    <p className="text-slate-600 text-sm">Total Orders</p>
                  </div>

                  <div className="bg-white rounded-xl p-6 shadow-md border-l-4 border-purple-600">
                    <div className="flex items-center justify-between mb-4">
                      <div className="w-12 h-12 bg-purple-100 rounded-lg flex items-center justify-center">
                        <BarChart3 className="w-6 h-6 text-purple-600" />
                      </div>
                    </div>
                    <h3 className="text-2xl font-bold text-slate-800 mb-1">{completedOrders}</h3>
                    <p className="text-slate-600 text-sm">Completed Orders</p>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="bg-white rounded-xl p-6 shadow-md">
                    <h3 className="text-lg font-bold text-slate-800 mb-4">Stock by Type</h3>
                    <div className="space-y-3">
                      {types.map((type) => {
                        const typeStock = inventory
                          .filter(i => i.type_name === type.name)
                          .reduce((sum, i) => sum + i.stock_quantity, 0);
                        return (
                          <div key={type.id}>
                            <div className="flex justify-between text-sm mb-1">
                              <span className="text-slate-700">{type.name}</span>
                              <span className="font-semibold text-slate-800">{typeStock}</span>
                            </div>
                            <div className="w-full bg-slate-200 rounded-full h-2">
                              <div
                                className="bg-blue-600 h-2 rounded-full"
                                style={{ width: `${(typeStock / totalStock) * 100}%` }}
                              ></div>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>

                  <div className="bg-white rounded-xl p-6 shadow-md">
                    <h3 className="text-lg font-bold text-slate-800 mb-4">Order Status Distribution</h3>
                    <div className="space-y-3">
                      {['Pending', 'Processing', 'Completed', 'Cancelled'].map((status) => {
                        const count = orders.filter(o => o.status === status).length;
                        return (
                          <div key={status}>
                            <div className="flex justify-between text-sm mb-1">
                              <span className="text-slate-700">{status}</span>
                              <span className="font-semibold text-slate-800">{count}</span>
                            </div>
                            <div className="w-full bg-slate-200 rounded-full h-2">
                              <div
                                className={`h-2 rounded-full ${
                                  status === 'Completed' ? 'bg-green-600' :
                                  status === 'Processing' ? 'bg-blue-600' :
                                  status === 'Cancelled' ? 'bg-red-600' :
                                  'bg-yellow-600'
                                }`}
                                style={{ width: `${(count / totalOrders) * 100}%` }}
                              ></div>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>
        </main>
      </div>

      {showModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-xl shadow-xl max-w-md w-full p-6">
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-xl font-bold text-slate-800">
                {modalType === 'add' ? 'Add New' : 'Edit'} {activeSection === 'types' ? 'Type' : activeSection === 'inventory' ? 'Inventory' : 'Order'}
              </h3>
              <button onClick={() => setShowModal(false)} className="text-slate-400 hover:text-slate-600">
                <X className="w-6 h-6" />
              </button>
            </div>

            {activeSection === 'types' && (
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-2">Name</label>
                  <input
                    type="text"
                    value={typeForm.name}
                    onChange={(e) => setTypeForm({ ...typeForm, name: e.target.value })}
                    className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-600 focus:border-transparent"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-2">Description</label>
                  <textarea
                    value={typeForm.description}
                    onChange={(e) => setTypeForm({ ...typeForm, description: e.target.value })}
                    className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-600 focus:border-transparent"
                    rows={3}
                  />
                </div>
                <button
                  onClick={modalType === 'add' ? handleAddType : handleEditType}
                  className="w-full bg-blue-600 text-white py-2 px-4 rounded-lg hover:bg-blue-700 transition-colors"
                >
                  {modalType === 'add' ? 'Add' : 'Update'} Type
                </button>
              </div>
            )}

            {activeSection === 'inventory' && (
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-2">Type Name</label>
                  <input
                    type="text"
                    value={inventoryForm.type_name}
                    onChange={(e) => setInventoryForm({ ...inventoryForm, type_name: e.target.value })}
                    className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-600 focus:border-transparent"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-2">Stock Quantity</label>
                  <input
                    type="number"
                    value={inventoryForm.stock_quantity}
                    onChange={(e) => setInventoryForm({ ...inventoryForm, stock_quantity: parseInt(e.target.value) })}
                    className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-600 focus:border-transparent"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-2">Production Date</label>
                  <input
                    type="date"
                    value={inventoryForm.production_date}
                    onChange={(e) => setInventoryForm({ ...inventoryForm, production_date: e.target.value })}
                    className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-600 focus:border-transparent"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-2">Supplier</label>
                  <input
                    type="text"
                    value={inventoryForm.supplier}
                    onChange={(e) => setInventoryForm({ ...inventoryForm, supplier: e.target.value })}
                    className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-600 focus:border-transparent"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-2">Status</label>
                  <select
                    value={inventoryForm.status}
                    onChange={(e) => setInventoryForm({ ...inventoryForm, status: e.target.value })}
                    className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-600 focus:border-transparent"
                  >
                    <option value="In Stock">In Stock</option>
                    <option value="Low Stock">Low Stock</option>
                    <option value="Out of Stock">Out of Stock</option>
                  </select>
                </div>
                <button
                  onClick={modalType === 'add' ? handleAddInventory : handleEditInventory}
                  className="w-full bg-blue-600 text-white py-2 px-4 rounded-lg hover:bg-blue-700 transition-colors"
                >
                  {modalType === 'add' ? 'Add' : 'Update'} Inventory
                </button>
              </div>
            )}

            {activeSection === 'orders' && (
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-2">Order ID</label>
                  <input
                    type="text"
                    value={orderForm.order_id}
                    onChange={(e) => setOrderForm({ ...orderForm, order_id: e.target.value })}
                    className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-600 focus:border-transparent"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-2">Client Name</label>
                  <input
                    type="text"
                    value={orderForm.client_name}
                    onChange={(e) => setOrderForm({ ...orderForm, client_name: e.target.value })}
                    className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-600 focus:border-transparent"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-2">Product</label>
                  <input
                    type="text"
                    value={orderForm.product}
                    onChange={(e) => setOrderForm({ ...orderForm, product: e.target.value })}
                    className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-600 focus:border-transparent"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-2">Quantity</label>
                  <input
                    type="number"
                    value={orderForm.quantity}
                    onChange={(e) => setOrderForm({ ...orderForm, quantity: parseInt(e.target.value) })}
                    className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-600 focus:border-transparent"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-2">Status</label>
                  <select
                    value={orderForm.status}
                    onChange={(e) => setOrderForm({ ...orderForm, status: e.target.value })}
                    className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-600 focus:border-transparent"
                  >
                    <option value="Pending">Pending</option>
                    <option value="Processing">Processing</option>
                    <option value="Completed">Completed</option>
                    <option value="Cancelled">Cancelled</option>
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-2">Order Date</label>
                  <input
                    type="date"
                    value={orderForm.order_date}
                    onChange={(e) => setOrderForm({ ...orderForm, order_date: e.target.value })}
                    className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-600 focus:border-transparent"
                  />
                </div>
                <button
                  onClick={modalType === 'add' ? handleAddOrder : handleEditOrder}
                  className="w-full bg-blue-600 text-white py-2 px-4 rounded-lg hover:bg-blue-700 transition-colors"
                >
                  {modalType === 'add' ? 'Add' : 'Update'} Order
                </button>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
