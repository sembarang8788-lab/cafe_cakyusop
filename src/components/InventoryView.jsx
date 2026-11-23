import { useState, useMemo } from 'react';

function InventoryView({ menuItems, onDelete, onEdit, onOpenAddModal, onToggleStatus }) {
    const [selectedTab, setSelectedTab] = useState('all'); // 'all', 'bahan_baku', 'alat', 'makanan', 'minuman', 'inactive'
    const [searchQuery, setSearchQuery] = useState('');

    // Kategori mapping dengan icon
    const categoryConfig = {
        bahan_baku: { label: '🌾 Bahan Baku', color: 'bg-emerald-50 text-emerald-700 border-emerald-200' },
        alat: { label: '⚙️ Alat & Mesin', color: 'bg-purple-50 text-purple-700 border-purple-200' },
        makanan: { label: '🍔 Makanan', color: 'bg-amber-50 text-amber-700 border-amber-200' },
        minuman: { label: '☕ Minuman', color: 'bg-blue-50 text-blue-700 border-blue-200' },
    };

    // Kondisi mapping dengan icon
    const conditionConfig = {
        'Baik': { label: 'Baik', badge: 'bg-green-50 text-green-700 border-green-200' },
        'Hampir Habis': { label: 'Hampir Habis', badge: 'bg-amber-50 text-amber-700 border-amber-200' },
        'Rusak': { label: 'Rusak / Perlu Servis', badge: 'bg-red-50 text-red-700 border-red-200' },
        'Kadaluarsa': { label: 'Kadaluarsa', badge: 'bg-red-50 text-red-700 border-red-200' },
    };

    // Filtered items
    const filteredItems = useMemo(() => {
        return menuItems.filter(item => {
            const isInactive = item.is_active === false;

            // Tab filter
            if (selectedTab === 'inactive') {
                if (!isInactive) return false;
            } else {
                // If not in inactive tab, by default show active items
                if (isInactive) return false;

                if (selectedTab !== 'all') {
                    if ((item.category || 'makanan') !== selectedTab) return false;
                }
            }

            // Search filter
            if (searchQuery.trim()) {
                const term = searchQuery.toLowerCase();
                const matchName = (item.name || '').toLowerCase().includes(term);
                const matchCat = (item.category || '').toLowerCase().includes(term);
                return matchName || matchCat;
            }

            return true;
        });
    }, [menuItems, selectedTab, searchQuery]);

    // Count statistics
    const stats = useMemo(() => {
        const total = menuItems.length;
        const active = menuItems.filter(i => i.is_active !== false).length;
        const inactive = menuItems.filter(i => i.is_active === false).length;
        const bahanBaku = menuItems.filter(i => i.is_active !== false && i.category === 'bahan_baku').length;
        const alat = menuItems.filter(i => i.is_active !== false && i.category === 'alat').length;
        return { total, active, inactive, bahanBaku, alat };
    }, [menuItems]);

    return (
        <section id="view-inventory" className="flex-1 p-4 lg:p-10 overflow-y-auto custom-scroll">
            <div className="max-w-7xl mx-auto">
                {/* Header */}
                <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-8">
                    <div>
                        <h2 className="text-2xl lg:text-4xl font-extrabold text-gray-900 tracking-tight">
                            Inventori, Bahan & Alat
                        </h2>
                        <p className="text-sm lg:text-base text-gray-400 font-medium mt-1">
                            Kelola bahan baku kopi, peralatan mesin, stok & menu cafe
                        </p>
                    </div>

                    <button
                        onClick={onOpenAddModal}
                        className="w-full sm:w-auto bg-[#4A3728] hover:bg-[#382a1e] text-white px-6 py-3.5 rounded-2xl font-bold text-sm shadow-lg shadow-amber-950/20 transition-all flex items-center justify-center gap-2 cursor-pointer"
                    >
                        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 4v16m8-8H4" />
                        </svg>
                        <span>Tambah Barang / Bahan</span>
                    </button>
                </div>

                {/* Filter Tabs & Search */}
                <div className="flex flex-col sm:flex-row gap-4 justify-between items-stretch sm:items-center mb-6">
                    {/* Tabs */}
                    <div className="flex gap-2 overflow-x-auto pb-1 sm:pb-0 no-scrollbar">
                        <button
                            onClick={() => setSelectedTab('all')}
                            className={`px-4 py-2.5 rounded-xl text-xs font-bold transition-all ${
                                selectedTab === 'all'
                                    ? 'bg-[#4A3728] text-white shadow-md'
                                    : 'bg-white text-gray-500 hover:bg-gray-50 border border-gray-100'
                            }`}
                        >
                            Semua Aktif ({stats.active})
                        </button>

                        <button
                            onClick={() => setSelectedTab('bahan_baku')}
                            className={`px-4 py-2.5 rounded-xl text-xs font-bold transition-all ${
                                selectedTab === 'bahan_baku'
                                    ? 'bg-[#4A3728] text-white shadow-md'
                                    : 'bg-white text-gray-500 hover:bg-gray-50 border border-gray-100'
                            }`}
                        >
                            🌾 Bahan Baku ({stats.bahanBaku})
                        </button>

                        <button
                            onClick={() => setSelectedTab('alat')}
                            className={`px-4 py-2.5 rounded-xl text-xs font-bold transition-all ${
                                selectedTab === 'alat'
                                    ? 'bg-[#4A3728] text-white shadow-md'
                                    : 'bg-white text-gray-500 hover:bg-gray-50 border border-gray-100'
                            }`}
                        >
                            ⚙️ Alat & Mesin ({stats.alat})
                        </button>

                        <button
                            onClick={() => setSelectedTab('makanan')}
                            className={`px-4 py-2.5 rounded-xl text-xs font-bold transition-all ${
                                selectedTab === 'makanan'
                                    ? 'bg-[#4A3728] text-white shadow-md'
                                    : 'bg-white text-gray-500 hover:bg-gray-50 border border-gray-100'
                            }`}
                        >
                            🍔 Makanan
                        </button>

                        <button
                            onClick={() => setSelectedTab('minuman')}
                            className={`px-4 py-2.5 rounded-xl text-xs font-bold transition-all ${
                                selectedTab === 'minuman'
                                    ? 'bg-[#4A3728] text-white shadow-md'
                                    : 'bg-white text-gray-500 hover:bg-gray-50 border border-gray-100'
                            }`}
                        >
                            ☕ Minuman
                        </button>

                        <button
                            onClick={() => setSelectedTab('inactive')}
                            className={`px-4 py-2.5 rounded-xl text-xs font-bold transition-all ${
                                selectedTab === 'inactive'
                                    ? 'bg-[#4A3728] text-white shadow-md'
                                    : 'bg-white text-gray-500 hover:bg-gray-50 border border-gray-100'
                            }`}
                        >
                            🚫 Nonaktif ({stats.inactive})
                        </button>
                    </div>

                    {/* Search */}
                    <div className="relative min-w-[240px]">
                        <input
                            type="text"
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                            placeholder="Cari nama barang..."
                            className="w-full px-4 py-2.5 pl-9 bg-white border border-gray-200 rounded-xl text-xs font-semibold outline-none focus:border-[#4A3728]"
                        />
                        <svg className="w-4 h-4 text-gray-400 absolute left-3 top-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                        </svg>
                    </div>
                </div>

                {/* Table */}
                <div className="bg-white rounded-[28px] border border-gray-100 shadow-sm overflow-hidden">
                    <div className="overflow-x-auto">
                        <table className="w-full text-left min-w-[850px]">
                            <thead>
                                <tr className="bg-gray-50/70 border-b border-gray-100">
                                    <th className="px-6 py-4 text-xs font-black text-gray-400 uppercase tracking-widest">Detail Barang</th>
                                    <th className="px-4 py-4 text-xs font-black text-gray-400 uppercase tracking-widest text-center">Kategori</th>
                                    <th className="px-4 py-4 text-xs font-black text-gray-400 uppercase tracking-widest text-center">Kondisi</th>
                                    <th className="px-4 py-4 text-xs font-black text-gray-400 uppercase tracking-widest text-right">Harga & Modal HPP</th>
                                    <th className="px-4 py-4 text-xs font-black text-gray-400 uppercase tracking-widest text-center">Stok</th>
                                    <th className="px-4 py-4 text-xs font-black text-gray-400 uppercase tracking-widest text-center">Status</th>
                                    <th className="px-6 py-4 text-xs font-black text-gray-400 uppercase tracking-widest text-center">Aksi</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-gray-50 text-sm">
                                {filteredItems.length === 0 ? (
                                    <tr>
                                        <td colSpan="7" className="text-center py-14 text-gray-400 font-medium">
                                            Tidak ada barang pada kategori ini
                                        </td>
                                    </tr>
                                ) : (
                                    filteredItems.map(item => {
                                        const isInactive = item.is_active === false;
                                        const catObj = categoryConfig[item.category] || { label: item.category || 'Lainnya', color: 'bg-gray-50 text-gray-600' };
                                        const condition = item.condition || 'Baik';
                                        const condObj = conditionConfig[condition] || { label: condition, badge: 'bg-gray-50 text-gray-600 border-gray-200' };

                                        // Formatter tanggal nonaktif
                                        let deactivatedDateStr = null;
                                        if (isInactive && item.deactivated_at) {
                                            deactivatedDateStr = new Date(item.deactivated_at).toLocaleDateString('id-ID', {
                                                day: 'numeric',
                                                month: 'short',
                                                year: 'numeric'
                                            });
                                        }

                                        return (
                                            <tr key={item.id} className={`hover:bg-gray-50/50 transition-colors ${isInactive ? 'opacity-65 bg-gray-50/30' : ''}`}>
                                                {/* Details */}
                                                <td className="px-6 py-5">
                                                    <div className="flex items-center gap-4">
                                                        <div className="w-14 h-14 rounded-2xl bg-gray-50 border border-gray-100 overflow-hidden flex-shrink-0">
                                                            {item.image_url ? (
                                                                <img src={item.image_url} className="w-full h-full object-cover" alt={item.name} />
                                                            ) : (
                                                                <div className="w-full h-full flex items-center justify-center text-xl opacity-30">
                                                                    {item.category === 'bahan_baku' ? '🌾' : item.category === 'alat' ? '⚙️' : '☕'}
                                                                </div>
                                                            )}
                                                        </div>
                                                        <div>
                                                            <p className="font-extrabold text-gray-900">{item.name}</p>
                                                            <p className="text-[11px] text-gray-400 font-semibold uppercase tracking-wider">
                                                                ID: {String(item.id).slice(0, 8)}
                                                            </p>
                                                        </div>
                                                    </div>
                                                </td>

                                                {/* Category */}
                                                <td className="px-4 py-5 text-center">
                                                    <span className={`px-3 py-1 rounded-full text-xs font-bold border ${catObj.color} whitespace-nowrap`}>
                                                        {catObj.label}
                                                    </span>
                                                </td>

                                                {/* Condition */}
                                                <td className="px-4 py-5 text-center">
                                                    <span className={`px-3 py-1 rounded-full text-xs font-bold border ${condObj.badge} whitespace-nowrap`}>
                                                        {condObj.label}
                                                    </span>
                                                </td>

                                                {/* Price & HPP */}
                                                <td className="px-4 py-5 text-right whitespace-nowrap">
                                                    <p className="font-black text-[#4A3728] text-sm">
                                                        Rp {Number(item.price || 0).toLocaleString('id-ID')}
                                                    </p>
                                                    <p className="text-[10px] text-amber-800 font-bold">
                                                        HPP: Rp {Number(item.cost_price || 0).toLocaleString('id-ID')}
                                                    </p>
                                                </td>

                                                {/* Stock & Unit */}
                                                <td className="px-4 py-5 text-center">
                                                    <span className={`px-3.5 py-1 rounded-full text-xs font-bold whitespace-nowrap ${
                                                        Number(item.stock) <= 5 ? 'bg-red-50 text-red-600' : 'bg-green-50 text-green-600'
                                                    }`}>
                                                        {item.stock} {item.unit || 'unit'}
                                                    </span>
                                                </td>

                                                {/* Status (Aktif vs Nonaktif) */}
                                                <td className="px-4 py-5 text-center whitespace-nowrap">
                                                    {!isInactive ? (
                                                        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-green-50 text-green-700 border border-green-200">
                                                            <span className="w-1.5 h-1.5 rounded-full bg-green-500"></span>
                                                            Aktif
                                                        </span>
                                                    ) : (
                                                        <div className="flex flex-col items-center">
                                                            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-red-50 text-red-700 border border-red-200">
                                                                <span className="w-1.5 h-1.5 rounded-full bg-red-500"></span>
                                                                Nonaktif
                                                            </span>
                                                            {deactivatedDateStr && (
                                                                <span className="text-[10px] text-gray-400 mt-1">
                                                                    Sejak: {deactivatedDateStr}
                                                                </span>
                                                            )}
                                                        </div>
                                                    )}
                                                </td>

                                                {/* Actions */}
                                                <td className="px-6 py-5 text-center">
                                                    <div className="flex items-center justify-center gap-2">
                                                        {/* Edit (Hijau) */}
                                                        <button
                                                            onClick={() => onEdit(item)}
                                                            className="p-2.5 bg-green-50 text-green-600 hover:bg-green-100 rounded-xl transition-all cursor-pointer"
                                                            title="Edit Detail Barang"
                                                        >
                                                            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                                                            </svg>
                                                        </button>

                                                        {/* Nonaktifkan / Aktifkan Kembali (Kuning/Biru) */}
                                                        <button
                                                            onClick={() => onToggleStatus && onToggleStatus(item)}
                                                            className={`p-2.5 rounded-xl transition-all cursor-pointer ${
                                                                !isInactive
                                                                    ? 'bg-amber-50 text-amber-600 hover:bg-amber-100'
                                                                    : 'bg-blue-50 text-blue-600 hover:bg-blue-100'
                                                            }`}
                                                            title={!isInactive ? 'Nonaktifkan Barang (Tanpa Hapus)' : 'Aktifkan Kembali Barang'}
                                                        >
                                                            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13 10V3L4 14h7v7l9-11h-7z" />
                                                            </svg>
                                                        </button>

                                                        {/* Delete (Merah) */}
                                                        <button
                                                            onClick={() => onDelete(item.id, item.name)}
                                                            className="p-2.5 bg-red-50 text-red-500 hover:bg-red-100 hover:text-red-600 rounded-xl transition-all cursor-pointer"
                                                            title="Hapus Permanen"
                                                        >
                                                            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                                                            </svg>
                                                        </button>
                                                    </div>
                                                </td>
                                            </tr>
                                        );
                                    })
                                )}
                            </tbody>
                        </table>
                    </div>
                </div>
            </div>
        </section>
    );
}

export default InventoryView;
