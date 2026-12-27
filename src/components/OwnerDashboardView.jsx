function OwnerDashboardView({ orders = [], orderItems = [], menuItems = [], expenses = [], onNavigate }) {
    const formatRupiah = (nilai) =>
        new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', maximumFractionDigits: 0 }).format(nilai || 0);

    const totalOmset = orders.reduce((total, order) => total + Number(order.total || order.total_amount || 0), 0);
    const totalTransaksi = orders.length;
    const totalPengeluaran = expenses.reduce((total, expense) => total + Number(expense.amount || expense.nominal || 0), 0);
    const menuAktif = menuItems.filter((item) => item.is_active !== false && item.status !== 'nonaktif').length;
    const stokMenipis = menuItems.filter((item) => Number(item.stock ?? item.stok ?? 0) <= 5);

    const kartu = [
        { judul: 'Laporan Kasir', nilai: formatRupiah(totalOmset), keterangan: `${totalTransaksi} transaksi tercatat dari kasir` },
        { judul: 'Laporan Admin', nilai: `${menuAktif} menu aktif`, keterangan: `${stokMenipis.length} menu/bahan stoknya menipis` },
        { judul: 'Pengeluaran', nilai: formatRupiah(totalPengeluaran), keterangan: 'Dilaporkan melalui pengelolaan admin' },
        { judul: 'Item Terjual', nilai: orderItems.length, keterangan: 'Rincian item dari transaksi kasir' },
    ];

    return (
        <div className="flex-1 overflow-y-auto p-6 lg:p-10">
            <div className="max-w-6xl mx-auto space-y-6">
                <div>
                    <p className="text-xs font-bold tracking-widest text-purple-600 uppercase">Owner Dashboard</p>
                    <h2 className="text-3xl font-extrabold text-[#4A3728] mt-1">Pengawasan & Laporan</h2>
                    <p className="text-gray-500 mt-2">
                        Owner mengawasi admin serta menerima laporan penjualan dari kasir dan laporan pengelolaan dari admin.
                        Transaksi POS dikerjakan kasir, sedangkan inventori dan bahan dikelola admin.
                    </p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
                    {kartu.map((item) => (
                        <div key={item.judul} className="bg-white rounded-3xl border border-gray-100 shadow-sm p-6">
                            <p className="text-xs font-bold tracking-wider text-gray-400 uppercase">{item.judul}</p>
                            <p className="text-2xl font-extrabold text-[#4A3728] mt-3">{item.nilai}</p>
                            <p className="text-sm text-gray-500 mt-2">{item.keterangan}</p>
                        </div>
                    ))}
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                    <section className="bg-white rounded-3xl border border-gray-100 shadow-sm p-6 flex flex-col h-full">
                        <h3 className="text-lg font-extrabold text-[#4A3728]">Laporan dari Kasir</h3>
                        <p className="text-sm text-gray-500 mt-1">Ringkasan transaksi dan omset yang masuk dari POS kasir.</p>
                        <div className="mt-4 space-y-1 text-sm text-gray-600">
                            <p>Total transaksi: <span className="font-bold text-[#4A3728]">{totalTransaksi}</span></p>
                            <p>Total omset: <span className="font-bold text-[#4A3728]">{formatRupiah(totalOmset)}</span></p>
                        </div>
                        <button
                            onClick={() => onNavigate('report')}
                            className="mt-auto pt-5 text-left"><span className="inline-block px-5 py-3 rounded-2xl bg-[#4A3728] text-white font-bold hover:opacity-90"
                        >
                            Lihat Analisis & Omset
                        </span></button>
                    </section>

                    <section className="bg-white rounded-3xl border border-gray-100 shadow-sm p-6 flex flex-col h-full">
                        <h3 className="text-lg font-extrabold text-[#4A3728]">Pengawasan Admin</h3>
                        <p className="text-sm text-gray-500 mt-1">
                            Pantau pengelolaan menu, inventori, bahan, dan pengguna yang dilakukan admin.
                        </p>
                        <div className="mt-4 space-y-1 text-sm text-gray-600">
                            <p>Menu aktif: <span className="font-bold text-[#4A3728]">{menuAktif}</span></p>
                            <p>Stok menipis: <span className="font-bold text-[#4A3728]">{stokMenipis.length} menu/bahan</span></p>
                        </div>
                        <button
                            onClick={() => onNavigate('users')}
                            className="mt-auto pt-5 text-left"><span className="inline-block px-5 py-3 rounded-2xl bg-purple-600 text-white font-bold hover:opacity-90"
                        >
                            Awasi Pengguna
                        </span></button>
                    </section>
                </div>
            </div>
        </div>
    );
}

export default OwnerDashboardView;
