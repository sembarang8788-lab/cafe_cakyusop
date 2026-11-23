import { useState } from 'react';

function AddMenuModal({ isOpen, onClose, onSave }) {
    const [name, setName] = useState('');
    const [price, setPrice] = useState('');
    const [costPrice, setCostPrice] = useState('');
    const [stock, setStock] = useState('');
    const [unit, setUnit] = useState('pcs');
    const [category, setCategory] = useState('bahan_baku');
    const [condition, setCondition] = useState('Baik');
    const [imageUrl, setImageUrl] = useState('');

    if (!isOpen) return null;

    const numPrice = parseFloat(price) || 0;
    const numCost = parseFloat(costPrice) || 0;
    const estimatedProfit = numPrice - numCost;
    const profitMargin = numPrice > 0 ? Math.round((estimatedProfit / numPrice) * 100) : 0;

    const handleSave = () => {
        if (!name.trim()) return alert('Nama barang wajib diisi!');
        onSave({
            name: name.trim(),
            price: numPrice,
            cost_price: numCost,
            stock: parseInt(stock) || 0,
            unit: unit || 'pcs',
            category: category || 'bahan_baku',
            condition: condition || 'Baik',
            image_url: imageUrl.trim() || null,
            is_active: true
        });
        resetForm();
    };

    const resetForm = () => {
        setName('');
        setPrice('');
        setCostPrice('');
        setStock('');
        setUnit('pcs');
        setCategory('bahan_baku');
        setCondition('Baik');
        setImageUrl('');
    };

    const handleClose = () => {
        resetForm();
        onClose();
    };

    return (
        <div className="fixed inset-0 bg-[#4A3728]/40 backdrop-blur-md flex items-center justify-center z-[100] p-4 lg:p-0 animate-fadeIn font-sans">
            <div className="bg-white w-full max-w-[560px] rounded-[32px] p-6 sm:p-8 shadow-2xl max-h-[92vh] overflow-y-auto custom-scroll border border-amber-900/10">
                <div className="mb-6">
                    <h3 className="text-xl sm:text-2xl font-black text-gray-900">Tambah Barang / Bahan Baru</h3>
                    <p className="text-xs sm:text-sm text-gray-400 font-medium">Input menu cafe, bahan baku, atau peralatan mesin</p>
                </div>

                <div className="space-y-4">
                    {/* Nama Barang */}
                    <div className="space-y-1.5">
                        <label className="text-[11px] font-black text-gray-400 uppercase tracking-widest ml-1">
                            Nama Barang / Bahan <span className="text-red-500">*</span>
                        </label>
                        <input
                            type="text"
                            value={name}
                            onChange={e => setName(e.target.value)}
                            placeholder="Contoh: Es Kopi Susu Gula Aren / Susu UHT"
                            className="w-full px-5 py-3.5 bg-gray-50 border border-gray-200 rounded-2xl font-semibold text-gray-800 placeholder:text-gray-300 outline-none focus:border-[#4A3728]"
                            required
                        />
                    </div>

                    {/* Kategori Pilihan */}
                    <div className="space-y-1.5">
                        <label className="text-[11px] font-black text-gray-400 uppercase tracking-widest ml-1">Kategori</label>
                        <div className="grid grid-cols-2 gap-2">
                            {[
                                { key: 'minuman', label: '☕ Minuman Jadi' },
                                { key: 'makanan', label: '🍔 Makanan Jadi' },
                                { key: 'bahan_baku', label: '🌾 Bahan Baku' },
                                { key: 'alat', label: '⚙️ Alat & Mesin' },
                            ].map(cat => (
                                <button
                                    key={cat.key}
                                    type="button"
                                    onClick={() => setCategory(cat.key)}
                                    className={`py-3 px-3 rounded-xl font-bold text-xs transition-all ${
                                        category === cat.key
                                            ? 'bg-[#4A3728] text-white shadow-md'
                                            : 'bg-gray-50 text-gray-600 border border-gray-200 hover:bg-gray-100'
                                    }`}
                                >
                                    {cat.label}
                                </button>
                            ))}
                        </div>
                    </div>

                    {/* HARGA JUAL & MODAL (HPP) - PENTING UNTUK LABA BERSIH */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 p-4 rounded-2xl bg-amber-50/50 border border-amber-200/60">
                        <div className="space-y-1.5">
                            <label className="text-[11px] font-black text-[#4A3728] uppercase tracking-widest ml-1">
                                💵 Harga Jual (Rp)
                            </label>
                            <input
                                type="number"
                                value={price}
                                onChange={e => setPrice(e.target.value)}
                                placeholder="0"
                                className="w-full px-4 py-3 bg-white border border-gray-200 rounded-xl font-bold text-[#4A3728] outline-none focus:border-[#4A3728]"
                            />
                        </div>
                        <div className="space-y-1.5">
                            <label className="text-[11px] font-black text-amber-900 uppercase tracking-widest ml-1">
                                📦 Modal / HPP per Porsi (Rp)
                            </label>
                            <input
                                type="number"
                                value={costPrice}
                                onChange={e => setCostPrice(e.target.value)}
                                placeholder="0"
                                className="w-full px-4 py-3 bg-white border border-gray-200 rounded-xl font-bold text-amber-800 outline-none focus:border-[#4A3728]"
                            />
                        </div>

                        {/* Live Gross Profit Calculation Banner */}
                        {numPrice > 0 && (
                            <div className="sm:col-span-2 pt-2 border-t border-amber-200/50 flex items-center justify-between text-xs">
                                <span className="text-gray-500 font-medium">Estimasi Laba Kotor:</span>
                                <span className="font-extrabold text-green-700 bg-green-50 px-2.5 py-1 rounded-lg border border-green-200">
                                    +Rp {estimatedProfit.toLocaleString('id-ID')} ({profitMargin}% margin)
                                </span>
                            </div>
                        )}
                    </div>

                    {/* Stok & Satuan */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        <div className="space-y-1.5">
                            <label className="text-[11px] font-black text-gray-400 uppercase tracking-widest ml-1">Jumlah Stok</label>
                            <input
                                type="number"
                                value={stock}
                                onChange={e => setStock(e.target.value)}
                                placeholder="0"
                                className="w-full px-5 py-3.5 bg-gray-50 border border-gray-200 rounded-2xl font-bold text-gray-800 outline-none focus:border-[#4A3728]"
                            />
                        </div>
                        <div className="space-y-1.5">
                            <label className="text-[11px] font-black text-gray-400 uppercase tracking-widest ml-1">Satuan</label>
                            <select
                                value={unit}
                                onChange={e => setUnit(e.target.value)}
                                className="w-full px-4 py-3.5 bg-gray-50 border border-gray-200 rounded-2xl font-bold text-gray-700 outline-none focus:border-[#4A3728]"
                            >
                                <option value="cup">cup (Gelas Kopi)</option>
                                <option value="porsi">porsi (Makanan)</option>
                                <option value="pcs">pcs / unit</option>
                                <option value="kg">kg (Kilogram)</option>
                                <option value="gram">gram</option>
                                <option value="liter">liter</option>
                                <option value="botol">botol</option>
                                <option value="pack">pack / dus</option>
                            </select>
                        </div>
                    </div>

                    {/* Kondisi & URL Foto */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        <div className="space-y-1.5">
                            <label className="text-[11px] font-black text-gray-400 uppercase tracking-widest ml-1">Kondisi Barang</label>
                            <select
                                value={condition}
                                onChange={e => setCondition(e.target.value)}
                                className="w-full px-4 py-3.5 bg-gray-50 border border-gray-200 rounded-2xl font-bold text-gray-700 outline-none focus:border-[#4A3728]"
                            >
                                <option value="Baik">🟢 Baik & Siap Pakai</option>
                                <option value="Hampir Habis">🟡 Hampir Habis</option>
                                <option value="Rusak">🔴 Rusak / Perlu Servis</option>
                                <option value="Kadaluarsa">🔴 Kadaluarsa</option>
                            </select>
                        </div>
                        <div className="space-y-1.5">
                            <label className="text-[11px] font-black text-gray-400 uppercase tracking-widest ml-1">URL Foto (Opsional)</label>
                            <input
                                type="text"
                                value={imageUrl}
                                onChange={e => setImageUrl(e.target.value)}
                                placeholder="https://..."
                                className="w-full px-4 py-3.5 bg-gray-50 border border-gray-200 rounded-2xl font-medium text-xs text-gray-600 outline-none focus:border-[#4A3728]"
                            />
                        </div>
                    </div>
                </div>

                {/* Buttons */}
                <div className="flex gap-3 mt-6">
                    <button
                        onClick={handleClose}
                        className="flex-1 py-3.5 text-gray-400 font-bold hover:bg-gray-50 rounded-2xl transition-all text-xs"
                    >
                        Batal
                    </button>
                    <button
                        onClick={handleSave}
                        className="flex-[2] py-3.5 bg-[#4A3728] hover:bg-[#382a1e] text-white font-bold rounded-2xl shadow-xl shadow-amber-950/20 hover:scale-[1.01] active:scale-[0.99] transition-all text-xs cursor-pointer"
                    >
                        Simpan Barang & HPP
                    </button>
                </div>
            </div>
        </div>
    );
}

export default AddMenuModal;
