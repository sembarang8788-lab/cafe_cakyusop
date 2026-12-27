import { useState, useEffect } from 'react';
import LoginPage from './components/LoginPage';
import Sidebar from './components/Sidebar';
import PosView from './components/PosView';
import InventoryView from './components/InventoryView';
import ReportView from './components/ReportView';
import OwnerDashboardView from './components/OwnerDashboardView';
import UserManagementView from './components/UserManagementView';
import AddMenuModal from './components/AddMenuModal';
import EditMenuModal from './components/EditMenuModal';
import UserProfileModal from './components/UserProfileModal';
import { initialMenuItems, initialOrders, initialExpenses } from './data';
import { supabase } from './supabaseClient';

function App() {
    // Auth State
    const [currentUser, setCurrentUser] = useState(() => {
        const saved = localStorage.getItem('cak_yusop_user');
        return saved ? JSON.parse(saved) : null;
    });

    const [isProfileModalOpen, setIsProfileModalOpen] = useState(false);
    const [activeView, setActiveView] = useState('pos');
    const [menuItems, setMenuItems] = useState([]);
    const [orders, setOrders] = useState([]);
    const [orderItems, setOrderItems] = useState([]);
    const [expenses, setExpenses] = useState(initialExpenses);
    const [isAddModalOpen, setIsAddModalOpen] = useState(false);
    const [editingItem, setEditingItem] = useState(null);
    const [loading, setLoading] = useState(true);

    const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

    // Login handler
    const handleLogin = (user) => {
        setCurrentUser(user);
        localStorage.setItem('cak_yusop_user', JSON.stringify(user));
        setActiveView(user.role === 'owner' ? 'owner-dashboard' : user.role === 'admin' ? 'inventory' : 'pos');
    };

    // Logout handler
    const handleLogout = () => {
        setCurrentUser(null);
        localStorage.removeItem('cak_yusop_user');
        setActiveView('pos');
        setIsMobileMenuOpen(false);
    };

    // Profile update handler
    const handleUserUpdated = (updatedUser) => {
        setCurrentUser(updatedUser);
        localStorage.setItem('cak_yusop_user', JSON.stringify(updatedUser));
    };

    useEffect(() => {
        if (currentUser) {
            fetchData();
        }
    }, [currentUser]);

    // Role protection: kasir hanya POS; owner mengawasi dan menerima laporan
    useEffect(() => {
        if (currentUser) {
            const role = currentUser.role;
            const isKasir = role === 'kasir' || role === 'user';
            const ownerViews = ['owner-dashboard', 'report', 'users'];

            if (isKasir && activeView !== 'pos') {
                setActiveView('pos');
            }
            if (role === 'owner' && !ownerViews.includes(activeView)) {
                setActiveView('owner-dashboard');
            }
            if (role === 'admin' && (activeView === 'report' || activeView === 'pos')) {
                setActiveView('inventory');
            }
        }
    }, [activeView, currentUser]);

    const fetchData = async () => {
        setLoading(true);
        try {
            // Fetch Products (tabel: products)
            const { data: menuData, error: menuError } = await supabase
                .from('products')
                .select('*')
                .order('name');

            if (menuError) throw menuError;
            setMenuItems(menuData || initialMenuItems);

            // Fetch Orders (tabel: orders)
            const { data: orderData, error: orderError } = await supabase
                .from('orders')
                .select('*')
                .order('created_at', { ascending: false });

            if (orderError) throw orderError;
            setOrders(orderData || initialOrders);

            // Fetch Order Items with product info
            const { data: itemsData, error: itemsError } = await supabase
                .from('order_items')
                .select('*, orders(created_at), products(name, image_url)')
                .order('id');

            if (!itemsError && itemsData) {
                setOrderItems(itemsData);
            }

            // Fetch Expenses (tabel: expenses - Biaya Operasional)
            const { data: expData, error: expError } = await supabase
                .from('expenses')
                .select('*')
                .order('date', { ascending: false });

            if (!expError && expData) {
                setExpenses(expData);
            } else {
                setExpenses(initialExpenses);
            }
        } catch (error) {
            console.error('Error fetching data:', error);
            // Fallback to initial data if Supabase tables are not ready
            setMenuItems(initialMenuItems);
            setOrders(initialOrders);
            setExpenses(initialExpenses);
        } finally {
            setLoading(false);
        }
    };

    const handleAddMenu = async (newItem) => {
        try {
            const { data, error } = await supabase
                .from('products')
                .insert([{ ...newItem }])
                .select();

            if (error) throw error;
            setMenuItems(prev => [...prev, data[0]]);
            setIsAddModalOpen(false);
        } catch (error) {
            alert('Error adding product: ' + error.message);
        }
    };

    const handleDeleteMenu = async (id, name = '', skipConfirm = false) => {
        if (!skipConfirm) {
            const confirmMsg = name ? `Hapus permanen barang "${name}"?` : 'Hapus permanen barang ini?';
            if (!window.confirm(confirmMsg)) return;
        }
        try {
            const { error } = await supabase
                .from('products')
                .delete()
                .eq('id', id);

            if (error) {
                if (String(id).startsWith('item-')) {
                    setMenuItems(prev => prev.filter(item => item.id !== id));
                    return;
                }
                throw error;
            }
            setMenuItems(prev => prev.filter(item => item.id !== id));
        } catch (error) {
            if (String(id).startsWith('item-')) {
                setMenuItems(prev => prev.filter(item => item.id !== id));
            } else {
                alert('Gagal menghapus produk: ' + error.message);
            }
        }
    };

    const handleEditMenu = async (id, updatedData) => {
        try {
            const { data, error } = await supabase
                .from('products')
                .update(updatedData)
                .eq('id', id)
                .select();

            if (error) throw error;
            setMenuItems(prev => prev.map(item => item.id === id ? data[0] : item));
            setEditingItem(null);
        } catch (error) {
            alert('Error updating product: ' + error.message);
        }
    };

    // Nonaktifkan / Aktifkan Kembali Barang
    const handleToggleStatusMenu = async (item) => {
        const nextActive = item.is_active === false ? true : false;
        const deactivated_at = nextActive ? null : new Date().toISOString();
        const actionLabel = nextActive ? 'mengaktifkan kembali' : 'menonaktifkan';

        if (!window.confirm(`Yakin ingin ${actionLabel} barang "${item.name}"?`)) {
            return;
        }

        try {
            const { error } = await supabase
                .from('products')
                .update({ is_active: nextActive, deactivated_at })
                .eq('id', item.id);

            if (error) throw error;

            setMenuItems(prev => prev.map(m => m.id === item.id ? { ...m, is_active: nextActive, deactivated_at } : m));
        } catch (err) {
            alert('Gagal mengubah status barang: ' + err.message);
        }
    };

    const handleAddExpense = async (newExp) => {
        try {
            const { data, error } = await supabase
                .from('expenses')
                .insert([{ ...newExp }])
                .select();
            if (error) throw error;
            setExpenses(prev => [data[0], ...prev]);
            return { success: true };
        } catch (err) {
            console.warn('Expense fallback local:', err.message);
            const localExp = { id: 'exp-' + Date.now(), ...newExp };
            setExpenses(prev => [localExp, ...prev]);
            return { success: true };
        }
    };

    const handleEditExpense = async (id, updatedExp) => {
        try {
            const { data, error } = await supabase
                .from('expenses')
                .update(updatedExp)
                .eq('id', id)
                .select();
            if (error) throw error;
            setExpenses(prev => prev.map(e => e.id === id ? data[0] : e));
            return { success: true };
        } catch (err) {
            console.warn('Expense edit fallback local:', err.message);
            setExpenses(prev => prev.map(e => e.id === id ? { ...e, ...updatedExp } : e));
            return { success: true };
        }
    };

    const handleDeleteExpense = async (id) => {
        try {
            await supabase.from('expenses').delete().eq('id', id);
        } catch (err) {}
        setExpenses(prev => prev.filter(e => e.id !== id));
    };

    const handleCheckout = async (cart) => {
        const total_amount = cart.reduce((sum, i) => sum + (Number(i.price) * i.qty), 0);

        try {
            // Gunakan RPC function create_order_and_reduce_stock
            const items = cart.map(item => ({
                product_id: item.id,
                quantity: item.qty,
                price: Number(item.price)
            }));

            const { data: orderId, error } = await supabase.rpc('create_order_and_reduce_stock', {
                p_user_id: null,
                p_items: items,
                p_total: total_amount
            });

            if (error) throw error;

            // Refresh data
            await fetchData();
            return true;
        } catch (error) {
            alert('Checkout failed: ' + error.message);
            return false;
        }
    };

    // Show login page if not authenticated
    if (!currentUser) {
        return <LoginPage onLogin={handleLogin} />;
    }

    const isKasir = currentUser.role === 'kasir' || currentUser.role === 'user';
    const canAccessManagement = currentUser.role === 'admin' || currentUser.role === 'owner';

    return (
        <div className="flex h-screen overflow-hidden bg-[#FAF7F2] relative text-gray-900 font-sans">
            {/* Mobile Overlay */}
            {isMobileMenuOpen && (
                <div
                    className="fixed inset-0 bg-black/50 z-40 lg:hidden backdrop-blur-sm"
                    onClick={() => setIsMobileMenuOpen(false)}
                />
            )}

            {/* Sidebar with mobile classes */}
            <div className={`
                fixed inset-y-0 left-0 z-50 transform lg:relative lg:translate-x-0 transition-transform duration-300 ease-in-out
                ${isMobileMenuOpen ? 'translate-x-0' : '-translate-x-full'}
            `}>
                <Sidebar
                    activeView={activeView}
                    onNavigate={(view) => {
                        setActiveView(view);
                        setIsMobileMenuOpen(false);
                    }}
                    userRole={currentUser.role}
                    userLabel={currentUser.label}
                    username={currentUser.username}
                    onLogout={handleLogout}
                    onOpenProfile={() => setIsProfileModalOpen(true)}
                />
            </div>

            <main className="flex-1 flex flex-col overflow-hidden relative">
                {/* Mobile Header */}
                <header className="lg:hidden flex items-center justify-between px-6 py-4 bg-white border-b border-gray-100 shadow-sm shrink-0">
                    <button
                        onClick={() => setIsMobileMenuOpen(true)}
                        className="p-2 -ml-2 hover:bg-gray-100 rounded-xl text-[#4A3728]"
                    >
                        <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 6h16M4 12h16M4 18h16" />
                        </svg>
                    </button>
                    <h1 className="text-xl font-black text-[#4A3728] tracking-tight">Cak Yusop</h1>
                    <div className="w-8"></div>
                </header>

                <div className="flex-1 overflow-hidden relative flex flex-col">
                    {/* View: Owner mengawasi admin dan menerima laporan kasir/admin */}
                    {activeView === 'owner-dashboard' && currentUser.role === 'owner' && (
                        <OwnerDashboardView
                            orders={orders}
                            orderItems={orderItems}
                            menuItems={menuItems}
                            expenses={expenses}
                            onNavigate={setActiveView}
                        />
                    )}

                    {/* View: POS (kasir/admin; owner tidak mengerjakan transaksi) */}
                    {activeView === 'pos' && isKasir && (
                        <PosView 
                            menuItems={menuItems} 
                            onCheckout={handleCheckout} 
                            onDeleteMenu={handleDeleteMenu} 
                            currentUser={currentUser}
                        />
                    )}

                    {/* View: Inventori (Hanya Admin & Owner, Kasir tidak bisa) */}
                    {activeView === 'inventory' && currentUser.role === 'admin' && (
                        <InventoryView
                            menuItems={menuItems}
                            onDelete={handleDeleteMenu}
                            onEdit={(item) => setEditingItem(item)}
                            onOpenAddModal={() => setIsAddModalOpen(true)}
                            onToggleStatus={handleToggleStatusMenu}
                        />
                    )}

                    {/* View: Analytics & Omset (Admin & Owner) */}
                    {activeView === 'report' && currentUser.role === 'owner' && (
                        <ReportView 
                            orders={orders} 
                            orderItems={orderItems} 
                            menuItems={menuItems}
                            expenses={expenses}
                            onAddExpense={handleAddExpense}
                            onEditExpense={handleEditExpense}
                            onDeleteExpense={handleDeleteExpense}
                        />
                    )}

                    {/* View: Manajemen Pengguna (Admin & Owner) */}
                    {activeView === 'users' && canAccessManagement && (
                        <UserManagementView currentUser={currentUser} />
                    )}
                </div>
            </main>

            <AddMenuModal
                isOpen={isAddModalOpen}
                onClose={() => setIsAddModalOpen(false)}
                onSave={handleAddMenu}
            />

            <EditMenuModal
                isOpen={!!editingItem}
                onClose={() => setEditingItem(null)}
                onSave={handleEditMenu}
                item={editingItem}
            />

            <UserProfileModal
                isOpen={isProfileModalOpen}
                onClose={() => setIsProfileModalOpen(false)}
                currentUser={currentUser}
                onUserUpdated={handleUserUpdated}
            />
        </div>
    );
}

export default App;
