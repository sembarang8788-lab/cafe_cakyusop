import { useState } from 'react';

function PosView({ menuItems, onCheckout, onDeleteMenu, currentUser }) {
    const [cart, setCart] = useState([]);
    const [activeCategory, setActiveCategory] = useState('all');

    const [isCartOpen, setIsCartOpen] = useState(false);
    const [customerName, setCustomerName] = useState('');
    const [receiptData, setReceiptData] = useState(null);
    const [isCheckoutModalOpen, setIsCheckoutModalOpen] = useState(false);
    const [itemToDelete, setItemToDelete] = useState(null);
    
    const getLocalDatetimePattern = () => {
        const offset = (new Date()).getTimezoneOffset() * 60000;
        return (new Date(Date.now() - offset)).toISOString().slice(0, 16);
    };
    const [checkoutDate, setCheckoutDate] = useState(getLocalDatetimePattern());
    const [checkoutWifi, setCheckoutWifi] = useState('CAK_YUSOP123');

    const categoryLabels = {
        all: '📂 Semua Item',
        makanan: '🍔 Makanan',
        minuman: '☕ Minuman'
    };

    // Hanya tampilkan barang yang aktif (tidak dinonaktifkan) di POS
    // Kasir hanya menjual makanan/minuman; bahan baku dan alat dikelola admin di inventori
    const activeMenuItems = menuItems.filter(item =>
        item.is_active !== false && !['bahan_baku', 'alat'].includes(item.category)
    );

    const categories = ['all', ...new Set(activeMenuItems.map(item => item.category || 'makanan'))];

    const filteredItems = activeMenuItems.filter(item =>
        activeCategory === 'all' || (item.category || 'makanan') === activeCategory
    );

    const addToCart = (id) => {
        const item = menuItems.find(m => m.id === id);
        if (!item || item.stock <= 0) return;

        setCart(prev => {
            const existing = prev.find(i => i.id === id);
            if (existing) {
                return prev.map(i => i.id === id ? { ...i, qty: i.qty + 1 } : i);
            }
            return [...prev, { ...item, qty: 1 }];
        });
    };

    const updateQty = (id, delta) => {
        setCart(prev => {
            return prev.map(item => {
                if (item.id === id) {
                    const newQty = item.qty + delta;
                    return newQty > 0 ? { ...item, qty: newQty } : null;
                }
                return item;
            }).filter(Boolean);
        });
    };

    const clearCart = () => setCart([]);

    const handleCheckout = async () => {
        if (cart.length === 0) return;
        
        const currentCart = [...cart];
        const currentTotal = total;
        const name = customerName.trim() || 'Pelanggan';

        const success = await onCheckout(cart);
        
        if (success !== false) {
            const displayDate = new Date(checkoutDate).toLocaleString('id-ID', {
                dateStyle: 'medium',
                timeStyle: 'short'
            });

            const now = new Date();
            const dateCode = `${String(now.getFullYear()).slice(2)}${String(now.getMonth() + 1).padStart(2, '0')}${String(now.getDate()).padStart(2, '0')}`;
            const randomCode = Math.floor(1000 + Math.random() * 9000);
            const orderNo = `#CY-${dateCode}-${randomCode}`;
            
            setReceiptData({
                orderNo: orderNo,
                items: currentCart,
                total: currentTotal,
                customerName: name,
                cashier: currentUser?.label || currentUser?.username || 'Kasir',
                date: displayDate,
                wifiPass: checkoutWifi
            });
            clearCart();
            setIsCartOpen(false);
            setIsCheckoutModalOpen(false);
            setCustomerName('');
            setCheckoutDate(getLocalDatetimePattern());
        }
    };

    const itemCount = cart.reduce((sum, item) => sum + item.qty, 0);
    const total = cart.reduce((sum, item) => sum + item.price * item.qty, 0);

    // Restoration of logic within the return but with new responsive structure
    return (
        <section id="view-pos" className="flex-1 flex flex-col lg:flex-row overflow-hidden relative">
            {/* Menu Grid Container */}
            <div className="flex-1 p-4 lg:p-10 overflow-y-auto custom-scroll pb-24 lg:pb-10">
                <header className="mb-6 lg:mb-10 flex flex-col lg:flex-row justify-between items-start lg:items-end gap-4">
                    <div>
                        <h2 className="text-2xl lg:text-3xl font-extrabold text-gray-900 tracking-tight">Main Menu</h2>
                        <p className="text-sm lg:text-base text-gray-400 mt-1 font-medium">Select items to process customer orders</p>
                    </div>
                    <div className="flex gap-2 overflow-x-auto pb-2 lg:pb-0 w-full lg:w-auto -mx-4 px-4 lg:mx-0 lg:px-0 no-scrollbar">
                        {categories.map(cat => (
                            <button
                                key={cat}
                                onClick={() => setActiveCategory(cat)}
                                className={`whitespace-nowrap px-4 lg:px-5 py-2 lg:2.5 rounded-xl text-xs lg:text-sm font-bold shadow-sm transition-all duration-200 cursor-pointer
                                    ${activeCategory === cat
                                        ? 'bg-[#4A3728] text-white shadow-lg shadow-amber-950/20 scale-105'
                                        : 'bg-white text-gray-500 border border-gray-100 hover:bg-gray-50 hover:text-gray-700'
                                    }`}
                            >
                                {categoryLabels[cat] || cat}
                            </button>
                        ))}
                    </div>
                </header>

                <div id="pos-menu-grid" className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-2 xl:grid-cols-3 gap-4 lg:gap-6">
                    {filteredItems.map(item => {
                        const isOutOfStock = Number(item.stock) <= 0;
                        return (
                            <div
                                key={item.id}
                                onClick={() => !isOutOfStock && addToCart(item.id)}
                                className={`card-premium group p-4 lg:p-5 rounded-[24px] lg:rounded-[32px] relative transition-all duration-300 ${
                                    isOutOfStock 
                                        ? 'border-dashed border-red-200 bg-red-50/20 shadow-none' 
                                        : 'cursor-pointer hover:border-[#4A3728] hover:shadow-xl'
                                }`}
                            >
                                <div className="h-40 lg:h-44 w-full bg-gray-50 rounded-[18px] lg:rounded-[24px] mb-4 lg:mb-5 overflow-hidden border border-gray-100 relative">
                                    {item.image_url ? (
                                        <img 
                                            src={item.image_url} 
                                            className={`w-full h-full object-cover transition-transform duration-700 ${
                                                isOutOfStock ? 'grayscale-[70%] opacity-50' : 'group-hover:scale-110'
                                            }`} 
                                            alt={item.name} 
                                        />
                                    ) : (
                                        <div className="w-full h-full flex items-center justify-center text-3xl lg:text-4xl opacity-20">☕</div>
                                    )}

                                    {/* Badge Stok Habis */}
                                    {isOutOfStock && (
                                        <div className="absolute top-3 left-3 bg-red-600/90 backdrop-blur-sm text-white text-[10px] font-black uppercase tracking-wider px-2.5 py-1 rounded-full shadow-md flex items-center gap-1.5">
                                            <span className="w-1.5 h-1.5 rounded-full bg-white animate-pulse"></span>
                                            Stok Habis
                                        </div>
                                    )}

                                    {/* Tombol Hapus Cepat di atas gambar saat habis */}
                                    {isOutOfStock && (
                                        <button
                                            type="button"
                                            onClick={(e) => {
                                                e.stopPropagation();
                                                setItemToDelete(item);
                                            }}
                                            className="absolute top-3 right-3 w-8 h-8 rounded-full bg-white/90 hover:bg-red-500 text-red-500 hover:text-white backdrop-blur-sm flex items-center justify-center shadow-md transition-all active:scale-90 cursor-pointer"
                                            title="Hapus Menu"
                                        >
                                            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                                            </svg>
                                        </button>
                                    )}
                                </div>

                                <div className="flex justify-between items-start mb-1">
                                    <h4 className={`font-extrabold text-sm lg:text-base line-clamp-1 transition-colors ${
                                        isOutOfStock ? 'text-gray-400' : 'text-gray-900 group-hover:text-[#4A3728]'
                                    }`}>
                                        {item.name}
                                    </h4>
                                    <span className={`text-[9px] lg:text-[10px] font-black uppercase ${
                                        isOutOfStock ? 'text-red-500 font-extrabold' : item.stock < 5 ? 'text-amber-500' : 'text-gray-400'
                                    }`}>
                                        {isOutOfStock ? 'Habis (0)' : `Stock: ${item.stock}`}
                                    </span>
                                </div>

                                <div className="flex justify-between items-center">
                                    <p className={`text-lg lg:text-xl font-black ${isOutOfStock ? 'text-gray-400 line-through' : 'text-[#4A3728]'}`}>
                                        Rp {Number(item.price).toLocaleString()}
                                    </p>
                                    <span className="text-[9px] lg:text-[10px] font-bold text-gray-400 uppercase bg-gray-50 px-2 py-1 rounded-lg">
                                        {item.category || 'makanan'}
                                    </span>
                                </div>

                                {/* Area Aksi Bawah */}
                                {isOutOfStock ? (
                                    <div className="mt-3.5 pt-3 border-t border-red-100 flex items-center justify-between gap-2">
                                        <div className="flex items-center gap-1.5 text-red-500 font-bold text-[11px]">
                                            <span className="w-1.5 h-1.5 rounded-full bg-red-500"></span>
                                            Tidak Tersedia
                                        </div>
                                        <button
                                            type="button"
                                            onClick={(e) => {
                                                e.stopPropagation();
                                                setItemToDelete(item);
                                            }}
                                            className="px-3 py-1.5 bg-red-500 hover:bg-red-600 text-white rounded-xl text-xs font-bold transition-all shadow-md shadow-red-500/25 active:scale-95 flex items-center gap-1.5 cursor-pointer"
                                            title="Hapus menu yang sudah habis ini"
                                        >
                                            <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                                            </svg>
                                            Hapus Menu
                                        </button>
                                    </div>
                                ) : (
                                    <div className="absolute bottom-4 lg:bottom-5 right-4 lg:right-5 w-8 h-8 lg:w-10 lg:h-10 bg-white border border-gray-100 rounded-full flex items-center justify-center shadow-sm opacity-0 group-hover:opacity-100 translate-y-2 group-hover:translate-y-0 transition-all pointer-events-none">
                                        <svg className="w-4 h-4 lg:w-5 lg:h-5 text-[#4A3728]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M12 4v16m8-8H4" />
                                        </svg>
                                    </div>
                                )}
                            </div>
                        );
                    })}
                </div>
            </div>

            {/* Floating Cart Button for Mobile */}
            <div className="lg:hidden fixed bottom-6 right-6 z-30">
                <button
                    onClick={() => setIsCartOpen(true)}
                    className="relative bg-[#4A3728] text-white p-5 rounded-2xl shadow-2xl shadow-amber-950/40 active:scale-95 transition-all"
                >
                    <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z" />
                    </svg>
                    {itemCount > 0 && (
                        <span className="absolute -top-2 -right-2 bg-red-500 text-white text-[10px] font-black w-6 h-6 flex items-center justify-center rounded-full border-2 border-[#F9FAFB]">
                            {itemCount}
                        </span>
                    )}
                </button>
            </div>

            {/* Cart Sidebar / Drawer */}
            <div className={`
                fixed inset-y-0 right-0 z-50 lg:relative lg:z-10 w-full sm:w-[420px] lg:w-[420px] bg-white border-l border-gray-100 flex flex-col shadow-2xl transition-transform duration-300 ease-in-out
                ${isCartOpen ? 'translate-x-0' : 'translate-x-full lg:translate-x-0'}
            `}>
                {/* Mobile Cart Header */}
                <div className="lg:hidden p-6 flex items-center justify-between border-b border-gray-50">
                    <h3 className="text-xl font-extrabold text-gray-900">Your Cart</h3>
                    <button onClick={() => setIsCartOpen(false)} className="p-2 hover:bg-gray-100 rounded-xl">
                        <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" />
                        </svg>
                    </button>
                </div>

                <div className="p-6 lg:p-8 flex-1 flex flex-col overflow-hidden">
                    <div className="hidden lg:flex items-center justify-between mb-8">
                        <h3 className="text-xl font-extrabold text-gray-900">Current Order</h3>
                        <span className="bg-[#4A3728] text-white text-[10px] font-bold px-2 py-1 rounded-md">{itemCount} ITEMS</span>
                    </div>

                    <div className="flex-1 overflow-y-auto custom-scroll space-y-4 pr-1 lg:pr-2">
                        {cart.length === 0 ? (
                            <div className="h-full flex flex-col items-center justify-center text-center py-20 opacity-30">
                                <div className="text-5xl lg:text-6xl mb-4">🛒</div>
                                <p className="font-bold text-xs lg:text-sm tracking-widest uppercase text-gray-500">Cart is Empty</p>
                            </div>
                        ) : (
                            cart.map(item => (
                                <div key={item.id} className="flex items-center gap-3 lg:gap-4 bg-gray-50/80 p-3 lg:p-4 rounded-2xl border border-gray-100 group">
                                    <div className="w-10 h-10 lg:w-12 lg:h-12 rounded-xl bg-white flex-shrink-0 flex items-center justify-center font-bold text-[#4A3728] shadow-sm border border-gray-100">
                                        {item.qty}x
                                    </div>
                                    <div className="flex-1 min-w-0">
                                        <p className="font-bold text-gray-900 text-sm lg:text-base truncate">{item.name}</p>
                                        <p className="text-[10px] lg:text-xs font-bold text-gray-400">Rp {item.price.toLocaleString()}</p>
                                    </div>
                                    <div className="flex items-center gap-1 bg-white p-1 rounded-xl shadow-inner border border-gray-100">
                                        <button onClick={(e) => { e.stopPropagation(); updateQty(item.id, -1); }} className="w-7 h-7 lg:w-8 lg:h-8 flex items-center justify-center hover:bg-red-50 hover:text-red-500 rounded-lg transition-colors font-bold">-</button>
                                        <button onClick={(e) => { e.stopPropagation(); updateQty(item.id, 1); }} className="w-7 h-7 lg:w-8 lg:h-8 flex items-center justify-center hover:bg-green-50 hover:text-green-500 rounded-lg transition-colors font-bold">+</button>
                                    </div>
                                </div>
                            ))
                        )}
                    </div>
                </div>

                <div className="p-6 lg:p-8 bg-gray-50/50 border-t border-gray-100 shrink-0 mb-safe">
                    <div className="space-y-4 mb-6 lg:mb-8">
                        <div className="flex justify-between text-gray-400 font-medium text-sm">
                            <span>Order Subtotal</span>
                            <span className="text-gray-900 font-bold">Rp {total.toLocaleString()}</span>
                        </div>
                        <div className="flex justify-between items-center pt-3 border-t border-gray-100">
                            <span className="text-gray-900 font-extrabold text-base lg:text-lg">Grand Total</span>
                            <span className="text-xl lg:text-2xl font-black text-[#4A3728]">Rp {total.toLocaleString()}</span>
                        </div>
                    </div>

                    <button
                        onClick={() => setIsCheckoutModalOpen(true)}
                        disabled={cart.length === 0}
                        className="w-full bg-green-500 text-white py-4 lg:py-5 rounded-2xl font-bold text-base lg:text-lg hover:bg-green-600 transition-all shadow-xl shadow-green-500/30 active:scale-[0.98] disabled:opacity-50 disabled:pointer-events-none"
                    >
                        Complete Transaction
                    </button>
                    <button
                        onClick={clearCart}
                        className="w-full mt-4 py-1 text-gray-400 text-[10px] lg:text-xs font-bold hover:text-red-500 uppercase tracking-widest transition-colors"
                    >
                        Discard All Items
                    </button>
                </div>
            </div>

            {/* Checkout Details Modal */}
            {isCheckoutModalOpen && (
                <div className="fixed inset-0 z-[60] bg-black/60 flex items-center justify-center p-4 backdrop-blur-sm">
                    <div className="bg-white max-w-md w-full rounded-[32px] p-8 shadow-2xl relative border border-gray-100">
                        <h3 className="text-2xl font-black text-[#4A3728] mb-6">Detail Transaksi</h3>
                        
                        <div className="space-y-5 mb-8">
                            <div>
                                <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-2">Atas Nama</label>
                                <input 
                                    type="text" 
                                    value={customerName} 
                                    onChange={(e) => setCustomerName(e.target.value)} 
                                    placeholder="Misal: Budi" 
                                    className="w-full text-sm font-bold bg-gray-50 text-gray-900 border border-gray-200 rounded-xl px-4 py-3 focus:outline-none focus:bg-white focus:border-[#4A3728] focus:ring-2 focus:ring-[#4A3728]/20 transition-all" 
                                />
                            </div>
                            <div>
                                <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-2">Tanggal & Waktu</label>
                                <input 
                                    type="datetime-local" 
                                    value={checkoutDate} 
                                    onChange={(e) => setCheckoutDate(e.target.value)} 
                                    className="w-full text-sm font-bold bg-gray-50 text-gray-900 border border-gray-200 rounded-xl px-4 py-3 focus:outline-none focus:bg-white focus:border-[#4A3728] focus:ring-2 focus:ring-[#4A3728]/20 transition-all" 
                                />
                            </div>
                            <div>
                                <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-2">Password WiFi</label>
                                <input 
                                    type="text" 
                                    value={checkoutWifi} 
                                    onChange={(e) => setCheckoutWifi(e.target.value)} 
                                    className="w-full text-sm font-bold bg-gray-50 text-gray-900 border border-gray-200 rounded-xl px-4 py-3 focus:outline-none focus:bg-white focus:border-[#4A3728] focus:ring-2 focus:ring-[#4A3728]/20 transition-all" 
                                />
                            </div>
                        </div>

                        <div className="flex gap-3">
                            <button 
                                onClick={handleCheckout} 
                                className="flex-1 bg-green-500 text-white py-3.5 rounded-xl font-bold text-sm hover:bg-green-600 shadow-lg shadow-green-500/30 transition-all"
                            >
                                Selesai & Cetak
                            </button>
                            <button 
                                onClick={() => setIsCheckoutModalOpen(false)} 
                                className="flex-1 bg-gray-100 text-gray-700 py-3.5 rounded-xl font-bold text-sm hover:bg-gray-200 transition-all"
                            >
                                Batal
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {/* Receipt Modal */}
            {receiptData && (
                <div id="receipt-modal-overlay" className="fixed inset-0 z-[100] bg-black/60 flex items-center justify-center p-4 backdrop-blur-sm overflow-y-auto">
                    <div id="receipt-modal-card" className="bg-white max-w-sm w-full rounded-[28px] p-6 sm:p-7 shadow-2xl relative border border-gray-100 my-auto text-gray-900">
                        {/* Printable Receipt Area */}
                        <div className="printable-receipt font-mono text-xs">
                            {/* Header Kafe */}
                            <div className="text-center pb-3 border-b-2 border-dashed border-gray-300">
                                <div className="inline-block p-2 bg-[#4A3728] text-white rounded-xl mb-2 no-print shadow-sm">
                                    <span className="text-xl">☕</span>
                                </div>
                                <h2 className="text-lg font-black tracking-wider text-[#4A3728] uppercase">CAK YUSOP COFFEE</h2>
                                <p className="text-[11px] font-semibold text-gray-600 mt-0.5">Specialty Coffee & Eatery</p>
                                <p className="text-[10px] text-gray-500">Jl. Gayungsari Barat No. 12, Surabaya</p>
                                <p className="text-[10px] text-gray-500">Telp/WA: 0812-3456-7890</p>
                            </div>

                            {/* Info Transaksi */}
                            <div className="py-2.5 border-b border-dashed border-gray-300 space-y-1 text-[11px]">
                                <div className="flex justify-between">
                                    <span className="text-gray-500">No. Struk</span>
                                    <span className="font-bold text-gray-900">{receiptData.orderNo || '#CY-ORD'}</span>
                                </div>
                                <div className="flex justify-between">
                                    <span className="text-gray-500">Waktu</span>
                                    <span className="font-medium text-gray-800">{receiptData.date}</span>
                                </div>
                                <div className="flex justify-between">
                                    <span className="text-gray-500">Kasir</span>
                                    <span className="font-medium text-gray-800">{receiptData.cashier || 'Kasir'}</span>
                                </div>
                                <div className="flex justify-between">
                                    <span className="text-gray-500">Pelanggan</span>
                                    <span className="font-bold text-[#4A3728]">{receiptData.customerName}</span>
                                </div>
                            </div>

                            {/* Header Kolom Item */}
                            <div className="flex justify-between text-[10px] font-bold text-gray-400 uppercase tracking-wider py-1.5 border-b border-dashed border-gray-300">
                                <span>Item Menu</span>
                                <span>Total (Rp)</span>
                            </div>

                            {/* Daftar Item Pesanan */}
                            <div className="receipt-items-list divide-y divide-dashed divide-gray-100 py-1 max-h-[35vh] overflow-y-auto no-scrollbar">
                                {receiptData.items.map((item, idx) => (
                                    <div key={item.id || idx} className="py-2">
                                        <div className="flex justify-between items-start font-bold text-[12px] text-gray-900">
                                            <span className="flex-1 pr-2 leading-snug">{item.name}</span>
                                            <span className="text-right whitespace-nowrap">
                                                {(item.price * item.qty).toLocaleString('id-ID')}
                                            </span>
                                        </div>
                                        <div className="text-[11px] text-gray-500 mt-0.5">
                                            {item.qty} x {Number(item.price).toLocaleString('id-ID')}
                                        </div>
                                    </div>
                                ))}
                            </div>

                            {/* Rincian Pembayaran */}
                            <div className="border-t-2 border-dashed border-gray-300 pt-2.5 mt-2 space-y-1 text-[11px]">
                                <div className="flex justify-between text-gray-600">
                                    <span>Subtotal ({receiptData.items.reduce((s, i) => s + i.qty, 0)} item)</span>
                                    <span>Rp {receiptData.total.toLocaleString('id-ID')}</span>
                                </div>
                                <div className="flex justify-between text-gray-500">
                                    <span>Diskon</span>
                                    <span>Rp 0</span>
                                </div>
                                <div className="flex justify-between text-gray-500">
                                    <span>Pajak (PB1 0%)</span>
                                    <span>Rp 0</span>
                                </div>
                                <div className="border-t border-dashed border-gray-300 pt-2 flex justify-between items-center text-sm font-black text-gray-900">
                                    <span className="uppercase tracking-wider">TOTAL BAYAR</span>
                                    <span className="text-base text-[#4A3728]">
                                        Rp {receiptData.total.toLocaleString('id-ID')}
                                    </span>
                                </div>
                                <div className="flex justify-between text-[11px] pt-1 text-gray-600">
                                    <span>Metode Bayar</span>
                                    <span className="font-bold text-gray-800">Tunai / Cash</span>
                                </div>
                                <div className="flex justify-between text-[11px] text-emerald-700 font-bold">
                                    <span>Status</span>
                                    <span>LUNAS [PAID]</span>
                                </div>
                            </div>

                            {/* Box WiFi Pengunjung */}
                            <div className="border border-dashed border-gray-300 bg-amber-50/60 rounded-xl p-3 text-center my-3">
                                <p className="text-[9px] font-black text-gray-500 uppercase tracking-widest mb-0.5">
                                    📶 FREE HIGH-SPEED WI-FI
                                </p>
                                <p className="text-[10px] text-gray-600 font-bold">SSID: <span className="text-gray-900">CAK_YUSOP_GUEST</span></p>
                                <p className="text-xs font-mono font-black text-[#4A3728] tracking-widest mt-1 bg-white py-1 px-3 rounded-lg border border-amber-200/80 inline-block shadow-sm">
                                    {receiptData.wifiPass}
                                </p>
                            </div>

                            {/* Footer Ucapan */}
                            <div className="text-center pt-1 pb-1 text-[10px] text-gray-500 space-y-0.5 border-t border-dashed border-gray-300">
                                <p className="font-bold text-gray-700 pt-1">Terima kasih atas kunjungan Anda! ☕</p>
                                <p>Nikmati santai Anda bersama Cak Yusop</p>
                                <p className="text-[9px] text-gray-400">Instagram: @cafe_cakyusop</p>
                                <p className="text-[9px] text-gray-400 italic pt-1 border-t border-dotted border-gray-200">
                                    * Barang yang sudah dibeli tidak dapat ditukar *
                                </p>
                            </div>
                        </div>

                        {/* Action Buttons (Hidden when printing via .no-print class) */}
                        <div className="flex gap-2.5 no-print items-center pt-4 border-t border-gray-100 mt-2">
                            <button
                                onClick={() => window.print()}
                                className="flex-1 bg-[#4A3728] hover:bg-black text-white py-3 px-4 rounded-xl font-bold text-sm shadow-md shadow-amber-950/20 transition-all flex items-center justify-center gap-2 cursor-pointer"
                            >
                                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17 17h2a2 2 0 002-2v-4a2 2 0 00-2-2H5a2 2 0 00-2 2v4a2 2 0 002 2h2m2 4h6a2 2 0 002-2v-4a2 2 0 00-2-2H9a2 2 0 00-2 2v4a2 2 0 002 2zm8-12V5a2 2 0 00-2-2H9a2 2 0 00-2 2v4h10z" />
                                </svg>
                                Cetak Struk
                            </button>
                            <button
                                onClick={() => setReceiptData(null)}
                                className="flex-1 bg-gray-100 hover:bg-gray-200 text-gray-700 py-3 px-4 rounded-xl font-bold text-sm transition-all cursor-pointer text-center"
                            >
                                Selesai
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {/* Out of Stock Delete Confirmation Modal */}
            {itemToDelete && (
                <div className="fixed inset-0 z-[110] bg-black/60 flex items-center justify-center p-4 backdrop-blur-sm">
                    <div className="bg-white max-w-sm w-full rounded-[32px] p-6 lg:p-8 shadow-2xl relative border border-gray-100 text-center animate-in fade-in zoom-in-95 duration-200">
                        <div className="w-16 h-16 rounded-2xl bg-red-50 text-red-500 flex items-center justify-center mx-auto mb-4 border border-red-100">
                            <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                            </svg>
                        </div>
                        <h3 className="text-xl font-black text-gray-900 mb-2">Hapus Menu Habis?</h3>
                        <p className="text-xs text-gray-500 mb-6 leading-relaxed">
                            Stok menu <span className="font-extrabold text-gray-800">"{itemToDelete.name}"</span> sudah habis (0). Apakah Anda yakin ingin menghapus menu ini dari sistem?
                        </p>
                        <div className="flex gap-3">
                            <button
                                type="button"
                                onClick={() => setItemToDelete(null)}
                                className="flex-1 py-3.5 bg-gray-100 hover:bg-gray-200 text-gray-700 font-bold text-sm rounded-xl transition-all cursor-pointer"
                            >
                                Batal
                            </button>
                            <button
                                type="button"
                                onClick={async () => {
                                    const target = itemToDelete;
                                    setItemToDelete(null);
                                    setCart(prev => prev.filter(c => c.id !== target.id));
                                    if (onDeleteMenu) {
                                        await onDeleteMenu(target.id, target.name, true);
                                    }
                                }}
                                className="flex-1 py-3.5 bg-red-500 hover:bg-red-600 text-white font-bold text-sm rounded-xl shadow-lg shadow-red-500/30 transition-all cursor-pointer active:scale-95"
                            >
                                Ya, Hapus
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </section>
    );
}

export default PosView;


