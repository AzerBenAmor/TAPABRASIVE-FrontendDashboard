import { useState, useEffect } from 'react';
import { ArrowLeft, Plus, Trash2, CheckCircle, AlertCircle } from 'lucide-react';
import { supabase } from '../lib/supabase';
import { useAuth } from '../contexts/AuthContext';

interface InventoryItem {
  id: string;
  type_name: string;
  stock_quantity: number;
  status: string;
}

interface OrderItem {
  inventory_id: string;
  product_name: string;
  quantity: number;
  maxAvailable: number;
}

interface Props {
  onBack: () => void;
  onOrderPlaced?: () => void;
}

export function PlaceOrder({ onBack, onOrderPlaced }: Props) {
  const { user } = useAuth();
  const [inventory, setInventory] = useState<InventoryItem[]>([]);
  const [orderItems, setOrderItems] = useState<OrderItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState<string>('');
  const [selectedQuantity, setSelectedQuantity] = useState<number>(1);

  useEffect(() => {
    fetchInventory();
  }, []);

  const fetchInventory = async () => {
    try {
      const { data, error: err } = await supabase
        .from('abrasive_inventory')
        .select('*')
        .eq('status', 'In Stock')
        .order('type_name', { ascending: true });

      if (err) throw err;
      setInventory(data || []);
    } catch (err) {
      console.error('Error fetching inventory:', err);
      setError('Failed to load inventory');
    } finally {
      setLoading(false);
    }
  };

  const handleAddItem = () => {
    if (!selectedProduct) {
      setError('Please select a product');
      return;
    }

    const product = inventory.find(p => p.id === selectedProduct);
    if (!product) return;

    if (selectedQuantity <= 0 || selectedQuantity > product.stock_quantity) {
      setError(`Quantity must be between 1 and ${product.stock_quantity}`);
      return;
    }

    const existingItem = orderItems.find(item => item.inventory_id === selectedProduct);

    if (existingItem) {
      const newQuantity = existingItem.quantity + selectedQuantity;
      if (newQuantity > product.stock_quantity) {
        setError(`Total quantity cannot exceed ${product.stock_quantity} available units`);
        return;
      }
      setOrderItems(orderItems.map(item =>
        item.inventory_id === selectedProduct
          ? { ...item, quantity: newQuantity }
          : item
      ));
    } else {
      setOrderItems([...orderItems, {
        inventory_id: selectedProduct,
        product_name: product.type_name,
        quantity: selectedQuantity,
        maxAvailable: product.stock_quantity,
      }]);
    }

    setSelectedProduct('');
    setSelectedQuantity(1);
    setError(null);
  };

  const handleRemoveItem = (index: number) => {
    setOrderItems(orderItems.filter((_, i) => i !== index));
  };

  const handleUpdateQuantity = (index: number, newQuantity: number) => {
    if (newQuantity <= 0) {
      handleRemoveItem(index);
      return;
    }

    if (newQuantity > orderItems[index].maxAvailable) {
      setError(`Quantity cannot exceed ${orderItems[index].maxAvailable} available units`);
      return;
    }

    setOrderItems(orderItems.map((item, i) =>
      i === index ? { ...item, quantity: newQuantity } : item
    ));
    setError(null);
  };

  const handleSubmitOrder = async () => {
    if (orderItems.length === 0) {
      setError('Please add at least one product to your order');
      return;
    }

    setSubmitting(true);
    setError(null);

    try {
      const orderIds = await Promise.all(
        orderItems.map(async (item) => {
          const product = inventory.find(p => p.id === item.inventory_id);
          if (!product) throw new Error('Product not found');

          const { data, error: err } = await supabase
            .from('client_orders')
            .insert([
              {
                order_id: `ORD-${Date.now()}-${Math.random().toString(36).substr(2, 9).toUpperCase()}`,
                client_name: user?.username || 'Unknown Client',
                product: item.product_name,
                quantity: item.quantity,
                status: 'Pending',
                order_date: new Date().toISOString(),
              },
            ])
            .select('id');

          if (err) throw err;
          return data?.[0]?.id;
        })
      );

      setSuccess(true);
      setOrderItems([]);
      setSelectedProduct('');
      setSelectedQuantity(1);

      setTimeout(() => {
        onOrderPlaced?.();
        onBack();
      }, 2000);
    } catch (err) {
      console.error('Error placing order:', err);
      setError('Failed to place order. Please try again.');
      setSubmitting(false);
    }
  };

  const totalItems = orderItems.reduce((sum, item) => sum + item.quantity, 0);
  const availableProducts = inventory.filter(p => p.status === 'In Stock');

  if (loading) {
    return (
      <div className="h-screen flex items-center justify-center bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900">
        <div className="text-center">
          <div className="inline-block w-12 h-12 border-4 border-blue-600 border-t-transparent rounded-full animate-spin mb-4"></div>
          <p className="text-white">Loading inventory...</p>
        </div>
      </div>
    );
  }

  if (success) {
    return (
      <div className="h-screen flex items-center justify-center bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900">
        <div className="text-center">
          <CheckCircle className="w-16 h-16 text-green-500 mx-auto mb-4" />
          <h2 className="text-2xl font-bold text-white mb-2">Order Placed Successfully!</h2>
          <p className="text-slate-300">Your order has been submitted and is pending processing.</p>
          <p className="text-slate-400 text-sm mt-4">Redirecting...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="h-screen flex flex-col bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900">
      <div className="bg-slate-800 border-b border-slate-700 px-6 py-4">
        <button
          onClick={onBack}
          className="flex items-center space-x-2 text-slate-300 hover:text-white mb-4 transition-colors"
        >
          <ArrowLeft className="w-5 h-5" />
          <span>Back to Dashboard</span>
        </button>

        <div>
          <h1 className="text-2xl font-bold text-white">Place an Order</h1>
          <p className="text-slate-400 text-sm mt-1">Select abrasive products and quantities</p>
        </div>
      </div>

      <div className="flex-1 overflow-auto">
        <div className="p-6">
          <div className="container mx-auto max-w-6xl">
            {error && (
              <div className="mb-6 p-4 bg-red-900/20 border border-red-500 rounded-lg flex items-center space-x-3">
                <AlertCircle className="w-5 h-5 text-red-500 flex-shrink-0" />
                <p className="text-red-200 text-sm">{error}</p>
              </div>
            )}

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              <div className="lg:col-span-2">
                <div className="bg-white/10 backdrop-blur-sm rounded-xl border border-slate-700 p-6 mb-6">
                  <h2 className="text-lg font-semibold text-white mb-4">Add Products to Order</h2>

                  <div className="space-y-4">
                    <div>
                      <label className="block text-sm font-medium text-slate-300 mb-2">Select Product</label>
                      <select
                        value={selectedProduct}
                        onChange={(e) => setSelectedProduct(e.target.value)}
                        className="w-full px-4 py-2 bg-slate-800 border border-slate-600 rounded-lg text-white focus:ring-2 focus:ring-blue-600 focus:border-transparent"
                      >
                        <option value="">-- Choose a product --</option>
                        {availableProducts.map(product => (
                          <option key={product.id} value={product.id}>
                            {product.type_name} (Available: {product.stock_quantity} units)
                          </option>
                        ))}
                      </select>
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <label className="block text-sm font-medium text-slate-300 mb-2">Quantity</label>
                        <input
                          type="number"
                          min="1"
                          max={selectedProduct ? inventory.find(p => p.id === selectedProduct)?.stock_quantity || 1 : 1}
                          value={selectedQuantity}
                          onChange={(e) => setSelectedQuantity(Math.max(1, parseInt(e.target.value) || 1))}
                          className="w-full px-4 py-2 bg-slate-800 border border-slate-600 rounded-lg text-white focus:ring-2 focus:ring-blue-600 focus:border-transparent"
                        />
                      </div>

                      <div className="flex items-end">
                        <button
                          onClick={handleAddItem}
                          className="w-full px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg font-medium flex items-center justify-center space-x-2 transition-colors"
                        >
                          <Plus className="w-5 h-5" />
                          <span>Add to Order</span>
                        </button>
                      </div>
                    </div>
                  </div>
                </div>

                {orderItems.length > 0 ? (
                  <div className="bg-white/10 backdrop-blur-sm rounded-xl border border-slate-700 p-6">
                    <h2 className="text-lg font-semibold text-white mb-4">Order Summary ({totalItems} items)</h2>

                    <div className="space-y-3">
                      {orderItems.map((item, index) => (
                        <div key={index} className="flex items-center justify-between p-4 bg-slate-800/50 rounded-lg border border-slate-700">
                          <div className="flex-1">
                            <p className="text-white font-medium">{item.product_name}</p>
                            <p className="text-slate-400 text-sm">Available: {item.maxAvailable} units</p>
                          </div>

                          <div className="flex items-center space-x-3">
                            <div className="flex items-center space-x-2 bg-slate-800 rounded-lg p-1">
                              <button
                                onClick={() => handleUpdateQuantity(index, item.quantity - 1)}
                                className="px-2 py-1 text-slate-300 hover:text-white transition-colors"
                              >
                                −
                              </button>
                              <span className="w-8 text-center text-white font-medium">{item.quantity}</span>
                              <button
                                onClick={() => handleUpdateQuantity(index, item.quantity + 1)}
                                className="px-2 py-1 text-slate-300 hover:text-white transition-colors"
                              >
                                +
                              </button>
                            </div>

                            <button
                              onClick={() => handleRemoveItem(index)}
                              className="p-2 text-red-400 hover:bg-red-500/20 rounded-lg transition-colors"
                            >
                              <Trash2 className="w-5 h-5" />
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                ) : (
                  <div className="bg-white/10 backdrop-blur-sm rounded-xl border border-slate-700 p-12 text-center">
                    <p className="text-slate-400">No products added yet. Select a product to get started.</p>
                  </div>
                )}
              </div>

              <div>
                <div className="bg-white/10 backdrop-blur-sm rounded-xl border border-slate-700 p-6 sticky top-6">
                  <h2 className="text-lg font-semibold text-white mb-4">Order Details</h2>

                  <div className="space-y-4 mb-6">
                    <div>
                      <p className="text-slate-400 text-sm">Customer</p>
                      <p className="text-white font-medium">{user?.username || 'Unknown'}</p>
                    </div>

                    <div>
                      <p className="text-slate-400 text-sm">Total Items</p>
                      <p className="text-2xl font-bold text-blue-400">{totalItems}</p>
                    </div>

                    <div>
                      <p className="text-slate-400 text-sm">Status</p>
                      <p className="text-yellow-400 font-medium">Pending Submission</p>
                    </div>

                    <div className="pt-4 border-t border-slate-600">
                      <p className="text-slate-400 text-sm mb-2">Order Date</p>
                      <p className="text-white text-sm">{new Date().toLocaleDateString('en-US', {
                        weekday: 'long',
                        year: 'numeric',
                        month: 'long',
                        day: 'numeric'
                      })}</p>
                    </div>
                  </div>

                  <button
                    onClick={handleSubmitOrder}
                    disabled={orderItems.length === 0 || submitting}
                    className="w-full px-6 py-3 bg-green-600 hover:bg-green-700 disabled:bg-slate-700 disabled:cursor-not-allowed text-white rounded-lg font-semibold transition-colors"
                  >
                    {submitting ? 'Placing Order...' : 'Place Order'}
                  </button>

                  {availableProducts.length === 0 && (
                    <div className="mt-4 p-3 bg-yellow-900/20 border border-yellow-600 rounded-lg">
                      <p className="text-yellow-200 text-xs">No products currently available in stock</p>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
