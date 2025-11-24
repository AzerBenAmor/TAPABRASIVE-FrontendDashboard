import { useState, useEffect } from 'react';
import { Package, Box, Calendar, LogOut, Layers, Cpu, ShoppingCart } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { supabase } from '../lib/supabase';
import { AIDetector } from './AIDetector';
import { PlaceOrder } from './PlaceOrder';

interface InventoryItem {
  id: string;
  type_name: string;
  stock_quantity: number;
  status: string;
  production_date: string;
  supplier: string;
}

export function UserDashboard() {
  const { user, logout } = useAuth();
  const [inventory, setInventory] = useState<InventoryItem[]>([]);
  const [productCount, setProductCount] = useState(0);
  const [lastUpdate, setLastUpdate] = useState('');
  const [loading, setLoading] = useState(true);
  const [showAIDetector, setShowAIDetector] = useState(false);
  const [showPlaceOrder, setShowPlaceOrder] = useState(false);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const { data: invData } = await supabase
        .from('abrasive_inventory')
        .select('*')
        .order('created_at', { ascending: false });

      const { data: typesData } = await supabase
        .from('abrasive_types')
        .select('*');

      if (invData) {
        setInventory(invData);
        setProductCount(typesData?.length || 0);

        if (invData.length > 0) {
          const latest = new Date(invData[0].created_at);
          setLastUpdate(latest.toLocaleDateString());
        }
      }
    } catch (error) {
      console.error('Error fetching data:', error);
    } finally {
      setLoading(false);
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'In Stock':
        return 'bg-green-100 text-green-700';
      case 'Low Stock':
        return 'bg-yellow-100 text-yellow-700';
      case 'Out of Stock':
        return 'bg-red-100 text-red-700';
      default:
        return 'bg-slate-100 text-slate-700';
    }
  };

  if (showAIDetector) {
    return <AIDetector onBack={() => setShowAIDetector(false)} />;
  }

  if (showPlaceOrder) {
    return <PlaceOrder onBack={() => setShowPlaceOrder(false)} onOrderPlaced={fetchData} />;
  }

  return (
    <div className="h-screen flex flex-col bg-slate-100 overflow-hidden">
      <div className="bg-slate-800 text-white px-6 py-3 flex items-center justify-between shadow-lg">
        <div className="flex items-center space-x-3">
          <Layers className="w-7 h-7 text-blue-400" />
          <span className="text-xl font-bold">TAP Abrasive - User Dashboard</span>
        </div>
        <div className="flex items-center space-x-4">
          <button
            onClick={() => setShowPlaceOrder(true)}
            className="flex items-center space-x-2 px-4 py-2 bg-green-600 hover:bg-green-700 rounded-lg transition-colors"
          >
            <ShoppingCart className="w-4 h-4" />
            <span className="text-sm">Place Order</span>
          </button>
          <button
            onClick={() => setShowAIDetector(true)}
            className="flex items-center space-x-2 px-4 py-2 bg-blue-600 hover:bg-blue-700 rounded-lg transition-colors"
          >
            <Cpu className="w-4 h-4" />
            <span className="text-sm">AI Detector</span>
          </button>
          <span className="text-sm text-slate-300">Welcome, {user?.username}</span>
          <button
            onClick={logout}
            className="flex items-center space-x-2 px-4 py-2 bg-slate-700 hover:bg-slate-600 rounded-lg transition-colors"
          >
            <LogOut className="w-4 h-4" />
            <span className="text-sm">Logout</span>
          </button>
        </div>
      </div>

      <main className="flex-1 overflow-auto p-8">
        <div className="max-w-7xl mx-auto">
          <div className="mb-8">
            <h1 className="text-3xl font-bold text-slate-800 mb-2">Welcome to TAP Abrasive System</h1>
            <p className="text-slate-600">View inventory status and abrasive types</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
            <div className="bg-white rounded-xl p-6 shadow-md border-l-4 border-blue-600">
              <div className="flex items-center justify-between mb-4">
                <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center">
                  <Package className="w-6 h-6 text-blue-600" />
                </div>
              </div>
              <h3 className="text-2xl font-bold text-slate-800 mb-1">{productCount}</h3>
              <p className="text-slate-600 text-sm">Abrasive Types</p>
            </div>

            <div className="bg-white rounded-xl p-6 shadow-md border-l-4 border-green-600">
              <div className="flex items-center justify-between mb-4">
                <div className="w-12 h-12 bg-green-100 rounded-lg flex items-center justify-center">
                  <Box className="w-6 h-6 text-green-600" />
                </div>
              </div>
              <h3 className="text-2xl font-bold text-slate-800 mb-1">{inventory.length}</h3>
              <p className="text-slate-600 text-sm">Inventory Items</p>
            </div>

            <div className="bg-white rounded-xl p-6 shadow-md border-l-4 border-purple-600">
              <div className="flex items-center justify-between mb-4">
                <div className="w-12 h-12 bg-purple-100 rounded-lg flex items-center justify-center">
                  <Calendar className="w-6 h-6 text-purple-600" />
                </div>
              </div>
              <h3 className="text-2xl font-bold text-slate-800 mb-1">{lastUpdate || 'N/A'}</h3>
              <p className="text-slate-600 text-sm">Last Production Update</p>
            </div>
          </div>

          <div className="bg-white rounded-xl shadow-md overflow-hidden">
            <div className="px-6 py-4 border-b border-slate-200 bg-slate-50">
              <h2 className="text-xl font-bold text-slate-800">Abrasive Inventory</h2>
            </div>

            {loading ? (
              <div className="p-12 text-center">
                <div className="inline-block w-8 h-8 border-4 border-blue-600 border-t-transparent rounded-full animate-spin"></div>
                <p className="text-slate-600 mt-4">Loading inventory...</p>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead className="bg-slate-50 border-b border-slate-200">
                    <tr>
                      <th className="px-6 py-3 text-left text-xs font-semibold text-slate-600 uppercase tracking-wider">
                        Abrasive Name
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-semibold text-slate-600 uppercase tracking-wider">
                        Type
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-semibold text-slate-600 uppercase tracking-wider">
                        Quantity
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-semibold text-slate-600 uppercase tracking-wider">
                        Status
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-semibold text-slate-600 uppercase tracking-wider">
                        Supplier
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-semibold text-slate-600 uppercase tracking-wider">
                        Production Date
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200">
                    {inventory.map((item) => (
                      <tr key={item.id} className="hover:bg-slate-50 transition-colors">
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div className="font-medium text-slate-800">{item.type_name}</div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-slate-600">
                          {item.type_name}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <span className="font-semibold text-slate-800">{item.stock_quantity}</span>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <span className={`px-3 py-1 rounded-full text-xs font-semibold ${getStatusColor(item.status)}`}>
                            {item.status}
                          </span>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-slate-600">
                          {item.supplier}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-slate-600">
                          {new Date(item.production_date).toLocaleDateString()}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>

                {inventory.length === 0 && (
                  <div className="p-12 text-center text-slate-500">
                    No inventory items found
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      </main>
    </div>
  );
}
