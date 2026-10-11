function InventoryView({ menuItems, onDelete, onEdit, onOpenAddModal }) {
    return (
        <section id="view-inventory" className="flex-1 p-4 lg:p-10 overflow-y-auto custom-scroll">
            <div className="max-w-7xl mx-auto">
                <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-8 lg:mb-10">
                    <div>
                        <h2 className="text-2xl lg:text-4xl font-extrabold text-gray-900 tracking-tight">Stock Inventory</h2>
                        <p className="text-sm lg:text-lg text-gray-400 font-medium mt-1">Manage your menu offerings and stock levels</p>
                    </div>
                    <button
                        onClick={onOpenAddModal}
                        className="w-full sm:w-auto bg-[#4A3728] text-white px-6 lg:px-10 py-3.5 lg:py-4 rounded-xl lg:rounded-2xl font-bold text-base lg:text-lg shadow-lg shadow-amber-950/20 hover:bg-black transition-all flex items-center justify-center gap-2.5"
                    >
                        <svg className="w-5 h-5 lg:w-6 lg:h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 4v16m8-8H4" />
                        </svg>
                        Add New Item
                    </button>
                </div>

                <div className="bg-white rounded-[24px] lg:rounded-[32px] border border-gray-100 shadow-sm overflow-hidden overflow-x-auto no-scrollbar">
                    <table className="w-full text-left min-w-[700px] lg:min-w-full">
                        <thead>
                            <tr className="bg-gray-50/50 border-b border-gray-100">
                                <th className="px-6 lg:px-8 py-4 lg:py-6 text-xs lg:text-sm font-black text-gray-400 uppercase tracking-widest">Menu Details</th>
                                <th className="px-4 lg:px-6 py-4 lg:py-6 text-xs lg:text-sm font-black text-gray-400 uppercase tracking-widest text-center">Category</th>
                                <th className="px-4 lg:px-6 py-4 lg:py-6 text-xs lg:text-sm font-black text-gray-400 uppercase tracking-widest text-right">Unit Price</th>
                                <th className="px-4 lg:px-6 py-4 lg:py-6 text-xs lg:text-sm font-black text-gray-400 uppercase tracking-widest text-center">Status</th>
                                <th className="px-6 lg:px-8 py-4 lg:py-6 text-xs lg:text-sm font-black text-gray-400 uppercase tracking-widest text-center">Actions</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-50">
                            {menuItems.map(item => (
                                <tr key={item.id} className="hover:bg-gray-50/50 transition-colors">
                                    <td className="px-6 lg:px-8 py-5 lg:py-7">
                                        <div className="flex items-center gap-4 lg:gap-5">
                                            <div className="w-16 h-16 lg:w-20 lg:h-20 rounded-xl lg:rounded-2xl bg-gray-50 border border-gray-100 overflow-hidden flex-shrink-0">
                                                {item.image_url ? (
                                                    <img src={item.image_url} className="w-full h-full object-cover" alt={item.name} />
                                                ) : (
                                                    <div className="w-full h-full flex items-center justify-center opacity-20 text-2xl lg:text-3xl">☕</div>
                                                )}
                                            </div>
                                            <div>
                                                <p className="font-black text-base lg:text-lg text-gray-900">{item.name}</p>
                                                <p className="text-[11px] lg:text-xs text-gray-400 font-bold uppercase tracking-widest mt-0.5">ID: {String(item.id).slice(0, 8)}</p>
                                            </div>
                                        </div>
                                    </td>
                                    <td className="px-4 lg:px-6 py-5 lg:py-7 text-center">
                                        <span className={`px-4 py-1.5 lg:py-2 rounded-full text-xs lg:text-sm font-black uppercase whitespace-nowrap ${(item.category || 'makanan') === 'minuman'
                                            ? 'bg-blue-50 text-blue-600'
                                            : 'bg-amber-50 text-amber-700'
                                            }`}>
                                            {(item.category || 'makanan') === 'minuman' ? '☕ Minuman' : '🍔 Makanan'}
                                        </span>
                                    </td>
                                    <td className="px-4 lg:px-6 py-5 lg:py-7 text-right font-black text-[#4A3728] text-lg lg:text-xl whitespace-nowrap">Rp {Number(item.price).toLocaleString()}</td>
                                    <td className="px-4 lg:px-6 py-5 lg:py-7 text-center">
                                        <span className={`px-4 lg:px-5 py-1.5 lg:py-2 rounded-full text-xs lg:text-sm font-black uppercase whitespace-nowrap ${item.stock < 10 ? 'bg-red-50 text-red-600' : 'bg-green-50 text-green-600'}`}>
                                            {item.stock} Unit
                                        </span>
                                    </td>
                                    <td className="px-6 lg:px-8 py-5 lg:py-7 text-center">
                                        <div className="flex items-center justify-center gap-2 lg:gap-3">
                                            <button
                                                onClick={() => onEdit(item)}
                                                className="p-2.5 lg:p-3 hover:bg-blue-50 text-gray-300 hover:text-blue-500 rounded-xl transition-all"
                                                title="Edit"
                                            >
                                                <svg className="w-6 h-6 lg:w-7 lg:h-7" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                                                </svg>
                                            </button>
                                            <button
                                                onClick={() => onDelete(item.id, item.name)}
                                                className="p-2.5 lg:p-3 hover:bg-red-50 text-gray-300 hover:text-red-500 rounded-xl transition-all"
                                                title="Delete"
                                            >
                                                <svg className="w-6 h-6 lg:w-7 lg:h-7" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                                                </svg>
                                            </button>
                                        </div>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>
        </section>
    );
}

export default InventoryView;
