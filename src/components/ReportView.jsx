import { useState, useMemo } from 'react';
import {
    Chart as ChartJS,
    CategoryScale,
    LinearScale,
    PointElement,
    LineElement,
    BarElement,
    Filler,
    Tooltip,
    Legend
} from 'chart.js';
import { Line, Bar } from 'react-chartjs-2';

ChartJS.register(CategoryScale, LinearScale, PointElement, LineElement, BarElement, Filler, Tooltip, Legend);

const FILTERS = [
    { key: 'day', label: '📅 Hari Ini', desc: 'Per Jam' },
    { key: 'week', label: '📆 7 Hari', desc: 'Mingguan' },
    { key: 'month', label: '🗓️ Bulan Ini', desc: 'Harian' },
    { key: 'year', label: '📊 Tahun Ini', desc: 'Bulanan' },
];

function getStartOfDay(date) {
    return new Date(date.getFullYear(), date.getMonth(), date.getDate());
}

function getItemQuantity(item) {
    const quantity = Number(item?.quantity ?? item?.qty ?? 1);
    return Number.isFinite(quantity) && quantity > 0 ? quantity : 1;
}

function getItemPrice(item) {
    const price = Number(item?.price ?? item?.unit_price ?? 0);
    return Number.isFinite(price) ? price : 0;
}

function ReportView({ 
    orders = [], 
    orderItems = [], 
    menuItems = [], 
    expenses = [], 
    onAddExpense, 
    onEditExpense,
    onDeleteExpense 
}) {
    const [activeFilter, setActiveFilter] = useState('week');
    const [isExpenseModalOpen, setIsExpenseModalOpen] = useState(false);
    const [editingExpenseId, setEditingExpenseId] = useState(null);

    // Form Catat Pengeluaran
    const [expTitle, setExpTitle] = useState('');
    const [expAmount, setExpAmount] = useState('');
    const [expCategory, setExpCategory] = useState('operasional');
    const [expDate, setExpDate] = useState(() => new Date().toISOString().slice(0, 10));
    const [expNotes, setExpNotes] = useState('');

    const handleOpenAddExpense = () => {
        setEditingExpenseId(null);
        setExpTitle('');
        setExpAmount('');
        setExpCategory('operasional');
        setExpDate(new Date().toISOString().slice(0, 10));
        setExpNotes('');
        setIsExpenseModalOpen(true);
    };

    const handleOpenEditExpense = (exp) => {
        setEditingExpenseId(exp.id);
        setExpTitle(exp.title || '');
        setExpAmount(String(exp.amount || ''));
        setExpCategory(exp.category || 'operasional');
        setExpDate(exp.date ? String(exp.date).slice(0, 10) : new Date().toISOString().slice(0, 10));
        setExpNotes(exp.notes || '');
        setIsExpenseModalOpen(true);
    };

    const now = new Date();

    // 1. Filter Orders & compute chart values
    const { filteredOrders, chartLabels, chartRevenueValues, chartProfitValues, periodLabel, peakHour } = useMemo(() => {
        let filtered = [];
        let labels = [];
        let revenueValues = [];
        let profitValues = [];
        let periodLabel = '';
        let hourCounts = {};

        // Helper map item HPP
        const getHppOfItem = (pid, fallbackPrice) => {
            const menu = menuItems.find(m => m.id === pid);
            if (menu && menu.cost_price !== undefined && menu.cost_price !== null && Number(menu.cost_price) > 0) {
                return Number(menu.cost_price);
            }
            return Number(fallbackPrice || 0) * 0.4; // 40% default HPP jika belum diset
        };

        if (activeFilter === 'day') {
            const todayStr = now.toISOString().slice(0, 10);
            filtered = orders.filter(o => o.created_at && o.created_at.startsWith(todayStr));
            periodLabel = 'Hari Ini (' + now.toLocaleDateString('id-ID', { dateStyle: 'medium' }) + ')';

            for (let h = 0; h < 24; h++) {
                labels.push(`${String(h).padStart(2, '0')}:00`);
                const matchingOrders = filtered.filter(o => {
                    const d = new Date(o.created_at);
                    return d.getHours() === h;
                });
                const hourRev = matchingOrders.reduce((s, o) => s + Number(o.total || 0), 0);
                revenueValues.push(hourRev);

                // Hitung profit jam ini
                const matchingOrderIds = new Set(matchingOrders.map(o => o.id));
                const hourItems = orderItems.filter(item => matchingOrderIds.has(item.order_id));
                const hourCogs = hourItems.reduce((s, it) => s + getItemQuantity(it) * getHppOfItem(it.product_id, getItemPrice(it)), 0);
                profitValues.push(Math.max(0, hourRev - hourCogs));

                hourCounts[`${h}:00`] = matchingOrders.length;
            }
        } else if (activeFilter === 'week') {
            periodLabel = '7 Hari Terakhir';
            const weekAgo = new Date(now);
            weekAgo.setDate(weekAgo.getDate() - 6);
            const weekAgoStart = getStartOfDay(weekAgo);

            filtered = orders.filter(o => {
                if (!o.created_at) return false;
                return new Date(o.created_at) >= weekAgoStart;
            });

            for (let i = 6; i >= 0; i--) {
                const d = new Date(now);
                d.setDate(d.getDate() - i);
                const dateStr = d.toISOString().slice(0, 10);
                labels.push(d.toLocaleDateString('id-ID', { weekday: 'short', day: 'numeric' }));

                const dayOrders = orders.filter(o => o.created_at && o.created_at.startsWith(dateStr));
                const dayRev = dayOrders.reduce((s, o) => s + Number(o.total || 0), 0);
                revenueValues.push(dayRev);

                const dayOrderIds = new Set(dayOrders.map(o => o.id));
                const dayItems = orderItems.filter(item => dayOrderIds.has(item.order_id));
                const dayCogs = dayItems.reduce((s, it) => s + getItemQuantity(it) * getHppOfItem(it.product_id, getItemPrice(it)), 0);
                profitValues.push(Math.max(0, dayRev - dayCogs));
            }
        } else if (activeFilter === 'month') {
            const year = now.getFullYear();
            const month = now.getMonth();
            const daysInMonth = new Date(year, month + 1, 0).getDate();
            const monthStr = `${year}-${String(month + 1).padStart(2, '0')}`;
            periodLabel = now.toLocaleDateString('id-ID', { month: 'long', year: 'numeric' });

            filtered = orders.filter(o => o.created_at && o.created_at.startsWith(monthStr));

            for (let d = 1; d <= daysInMonth; d++) {
                const dateStr = `${monthStr}-${String(d).padStart(2, '0')}`;
                labels.push(String(d));

                const dayOrders = orders.filter(o => o.created_at && o.created_at.startsWith(dateStr));
                const dayRev = dayOrders.reduce((s, o) => s + Number(o.total || 0), 0);
                revenueValues.push(dayRev);

                const dayOrderIds = new Set(dayOrders.map(o => o.id));
                const dayItems = orderItems.filter(item => dayOrderIds.has(item.order_id));
                const dayCogs = dayItems.reduce((s, it) => s + getItemQuantity(it) * getHppOfItem(it.product_id, getItemPrice(it)), 0);
                profitValues.push(Math.max(0, dayRev - dayCogs));
            }
        } else if (activeFilter === 'year') {
            const year = now.getFullYear();
            const yearStr = String(year);
            periodLabel = `Tahun ${year}`;

            filtered = orders.filter(o => o.created_at && o.created_at.startsWith(yearStr));

            const monthNames = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'];
            for (let m = 0; m < 12; m++) {
                const monthStr = `${year}-${String(m + 1).padStart(2, '0')}`;
                labels.push(monthNames[m]);

                const monthOrders = orders.filter(o => o.created_at && o.created_at.startsWith(monthStr));
                const mRev = monthOrders.reduce((s, o) => s + Number(o.total || 0), 0);
                revenueValues.push(mRev);

                const mOrderIds = new Set(monthOrders.map(o => o.id));
                const mItems = orderItems.filter(item => mOrderIds.has(item.order_id));
                const mCogs = mItems.reduce((s, it) => s + getItemQuantity(it) * getHppOfItem(it.product_id, getItemPrice(it)), 0);
                profitValues.push(Math.max(0, mRev - mCogs));
            }
        }

        // Peak Hour
        let maxOrders = 0;
        let peakTime = '14:00 - 18:00';
        filtered.forEach(o => {
            if (o.created_at) {
                const hour = new Date(o.created_at).getHours();
                hourCounts[hour] = (hourCounts[hour] || 0) + 1;
                if (hourCounts[hour] > maxOrders) {
                    maxOrders = hourCounts[hour];
                    peakTime = `${String(hour).padStart(2, '0')}:00 - ${String(hour + 1).padStart(2, '0')}:00`;
                }
            }
        });

        return { 
            filteredOrders: filtered, 
            chartLabels: labels, 
            chartRevenueValues: revenueValues, 
            chartProfitValues: profitValues, 
            periodLabel, 
            peakHour: peakTime 
        };
    }, [orders, orderItems, menuItems, activeFilter]);

    // 2. Filter Expenses berdasarkan periode aktif
    const filteredExpenses = useMemo(() => {
        return expenses.filter(exp => {
            if (!exp.date) return false;
            const expDateStr = String(exp.date).slice(0, 10);

            if (activeFilter === 'day') {
                const todayStr = now.toISOString().slice(0, 10);
                return expDateStr === todayStr;
            } else if (activeFilter === 'week') {
                const weekAgo = new Date(now);
                weekAgo.setDate(weekAgo.getDate() - 6);
                return new Date(expDateStr) >= getStartOfDay(weekAgo);
            } else if (activeFilter === 'month') {
                const monthStr = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;
                return expDateStr.startsWith(monthStr);
            } else if (activeFilter === 'year') {
                return expDateStr.startsWith(String(now.getFullYear()));
            }
            return true;
        });
    }, [expenses, activeFilter]);

    // 3. KALKULASI LABA BERSIH (NET PROFIT CALCULATION)
    const financialStats = useMemo(() => {
        // Omset Kotor (Gross Revenue)
        const grossRevenue = filteredOrders.reduce((sum, o) => sum + Number(o.total || 0), 0);

        // Total HPP / Modal Bahan Baku (COGS)
        const filteredOrderIds = new Set(filteredOrders.map(o => o.id));
        let totalCOGS = 0;

        orderItems.forEach(item => {
            if (!filteredOrderIds.has(item.order_id)) return;
            const menu = menuItems.find(m => m.id === item.product_id);
            let hpp = 0;
            if (menu && menu.cost_price !== undefined && menu.cost_price !== null && Number(menu.cost_price) > 0) {
                hpp = Number(menu.cost_price);
            } else {
                hpp = getItemPrice(item) * 0.4; // Estimasi default jika belum diisi HPP
            }
            totalCOGS += getItemQuantity(item) * hpp;
        });

        // Laba Kotor (Gross Profit)
        const grossProfit = grossRevenue - totalCOGS;

        // Total Biaya Operasional (Expenses)
        const totalExpenses = filteredExpenses.reduce((sum, e) => sum + Number(e.amount || 0), 0);

        // LABA BERSIH RIIL (Net Profit)
        const netProfit = grossProfit - totalExpenses;

        // Margin Laba Bersih (%)
        const netMargin = grossRevenue > 0 ? Math.round((netProfit / grossRevenue) * 100) : 0;
        const grossMargin = grossRevenue > 0 ? Math.round((grossProfit / grossRevenue) * 100) : 0;

        return {
            grossRevenue,
            totalCOGS,
            grossProfit,
            totalExpenses,
            netProfit,
            netMargin,
            grossMargin
        };
    }, [filteredOrders, orderItems, menuItems, filteredExpenses]);

    // 4. Compute top-selling products
    const topProducts = useMemo(() => {
        const filteredOrderIds = new Set(filteredOrders.map(o => o.id));
        const productMap = {};
        orderItems.forEach(item => {
            if (!filteredOrderIds.has(item.order_id)) return;
            const pid = item.product_id;
            if (!productMap[pid]) {
                const menuInfo = menuItems.find(m => m.id === pid);
                productMap[pid] = {
                    id: pid,
                    name: menuInfo?.name || item.name || item.products?.name || 'Item Cafe',
                    image_url: menuInfo?.image_url || item.products?.image_url || null,
                    totalQty: 0,
                };
            }
            productMap[pid].totalQty += getItemQuantity(item);
        });

        return Object.values(productMap)
            .sort((a, b) => b.totalQty - a.totalQty)
            .slice(0, 5);
    }, [orderItems, filteredOrders, menuItems]);

    // Submit Expense
    const handleSaveExpense = async (e) => {
        e.preventDefault();
        if (!expTitle.trim() || !expAmount) return alert('Nama dan jumlah biaya wajib diisi!');

        const payload = {
            title: expTitle.trim(),
            amount: parseFloat(expAmount) || 0,
            category: expCategory,
            date: expDate,
            notes: expNotes.trim()
        };

        if (editingExpenseId && onEditExpense) {
            await onEditExpense(editingExpenseId, payload);
        } else if (onAddExpense) {
            await onAddExpense(payload);
        }

        setEditingExpenseId(null);
        setExpTitle('');
        setExpAmount('');
        setExpNotes('');
        setIsExpenseModalOpen(false);
    };

    const useBarChart = activeFilter === 'year' || activeFilter === 'month';

    // Chart Configuration: DUAL LINE (Omset Penjualan vs Laba Bersih)
    const chartConfig = {
        labels: chartLabels,
        datasets: [
            {
                label: 'Omset Penjualan (Rp)',
                data: chartRevenueValues,
                borderColor: '#4A3728',
                backgroundColor: useBarChart ? 'rgba(74, 55, 40, 0.85)' : 'rgba(74, 55, 40, 0.08)',
                fill: false,
                tension: 0.4,
                borderWidth: useBarChart ? 0 : 3.5,
                pointBackgroundColor: '#FFFFFF',
                pointBorderColor: '#4A3728',
                pointBorderWidth: 2,
                pointRadius: chartRevenueValues.length > 20 ? 0 : 4,
            },
            {
                label: 'Estimasi Laba Kotor (Rp)',
                data: chartProfitValues,
                borderColor: '#10B981',
                backgroundColor: useBarChart ? 'rgba(16, 185, 129, 0.85)' : 'rgba(16, 185, 129, 0.12)',
                fill: !useBarChart,
                tension: 0.4,
                borderWidth: useBarChart ? 0 : 3,
                pointBackgroundColor: '#FFFFFF',
                pointBorderColor: '#10B981',
                pointBorderWidth: 2,
                pointRadius: chartProfitValues.length > 20 ? 0 : 4,
            }
        ]
    };

    const chartOptions = {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
            legend: { 
                display: true,
                position: 'top',
                labels: {
                    font: { weight: 'bold', size: 11 },
                    color: '#4A3728',
                    usePointStyle: true,
                    boxWidth: 8
                }
            },
            tooltip: {
                backgroundColor: '#1E120A',
                titleColor: '#FBBF24',
                bodyColor: '#FFFFFF',
                titleFont: { weight: 'bold', size: 12 },
                bodyFont: { weight: 'bold', size: 12 },
                padding: 14,
                cornerRadius: 14,
                borderColor: 'rgba(245, 158, 11, 0.3)',
                borderWidth: 1,
                callbacks: {
                    label: (ctx) => ` ${ctx.dataset.label}: Rp ${Number(ctx.raw).toLocaleString('id-ID')}`
                }
            }
        },
        scales: {
            y: {
                grid: { borderDash: [4, 4], color: '#EBE5DF' },
                ticks: {
                    font: { weight: 'bold', size: 11 },
                    color: '#8A7A6E',
                    callback: (v) => v >= 1000000 ? `${(v / 1000000).toFixed(1)} Juta` : v >= 1000 ? `${(v / 1000).toFixed(0)} Rb` : v
                }
            },
            x: {
                grid: { display: false },
                ticks: { font: { weight: 'bold', size: 10 }, color: '#8A7A6E', maxRotation: 0 }
            }
        }
    };

    return (
        <section id="view-report" className="flex-1 p-4 lg:p-10 overflow-y-auto custom-scroll bg-[#FAF7F2] font-sans">
            <div className="max-w-7xl mx-auto space-y-8">
                
                {/* 1. HEADER DASHBOARD */}
                <header className="flex flex-col lg:flex-row justify-between items-start lg:items-end gap-5 bg-white p-6 sm:p-8 rounded-[32px] border border-amber-950/5 shadow-sm">
                    <div>
                        <div className="flex items-center gap-2 mb-1.5">
                            <span className="px-3 py-1 rounded-full bg-emerald-500/10 text-emerald-900 text-xs font-black uppercase tracking-wider flex items-center gap-1.5">
                                <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                                Profit & Loss Engine Active
                            </span>
                            <span className="text-xs text-gray-400 font-bold">•</span>
                            <span className="text-xs font-bold text-gray-500">Cak Yusop Cafe</span>
                        </div>
                        <h2 className="text-2xl sm:text-3xl lg:text-4xl font-black text-gray-900 tracking-tight">
                            Laporan Finansial & Laba Bersih
                        </h2>
                        <p className="text-sm text-gray-400 font-medium mt-1">
                            Perhitungan otomatis Omset, Modal Bahan (HPP), Biaya Operasional, dan Laba Bersih Riil
                        </p>
                    </div>

                    <div className="flex flex-wrap items-center gap-3">
                        {/* Tombol Catat Biaya Operasional */}
                        <button
                            onClick={handleOpenAddExpense}
                            className="px-4 py-2.5 bg-red-50 hover:bg-red-100 text-red-700 rounded-xl text-xs font-black border border-red-200 transition-all flex items-center gap-1.5 cursor-pointer shadow-sm"
                        >
                            <span>💸</span>
                            <span>+ Catat Biaya Toko</span>
                        </button>

                        {/* Filter Periode */}
                        <div className="flex gap-1 p-1 bg-[#F3EFEA] rounded-2xl border border-amber-900/5">
                            {FILTERS.map(f => (
                                <button
                                    key={f.key}
                                    onClick={() => setActiveFilter(f.key)}
                                    className={`px-3.5 sm:px-4 py-2 rounded-xl text-xs font-black transition-all cursor-pointer ${
                                        activeFilter === f.key
                                            ? 'bg-[#2D1B0E] text-amber-300 shadow-md'
                                            : 'text-gray-500 hover:text-gray-800'
                                    }`}
                                >
                                    {f.label}
                                </button>
                            ))}
                        </div>
                    </div>
                </header>

                {/* 2. KARTU RUMUS LABA BERSIH (4 KARTU BERKONTRAST TINGGI) */}
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
                    
                    {/* Card 1: TOTAL OMSET KOTOR */}
                    <div className="bg-white p-6 sm:p-7 rounded-[28px] border border-amber-900/10 shadow-sm relative overflow-hidden">
                        <div className="flex items-center justify-between mb-2">
                            <span className="text-[11px] font-black uppercase tracking-widest text-gray-400">
                                1. Omset Penjualan
                            </span>
                            <span className="text-lg">💰</span>
                        </div>
                        <h3 className="text-2xl font-black text-gray-900 tracking-tight">
                            Rp {financialStats.grossRevenue.toLocaleString('id-ID')}
                        </h3>
                        <p className="text-xs text-gray-400 mt-2 font-medium">
                            Total {filteredOrders.length} transaksi selesai
                        </p>
                    </div>

                    {/* Card 2: MODAL HPP MENU (COGS) */}
                    <div className="bg-white p-6 sm:p-7 rounded-[28px] border border-amber-900/10 shadow-sm relative overflow-hidden">
                        <div className="flex items-center justify-between mb-2">
                            <span className="text-[11px] font-black uppercase tracking-widest text-amber-800">
                                2. Modal Menu (HPP)
                            </span>
                            <span className="text-lg">🌾</span>
                        </div>
                        <h3 className="text-2xl font-black text-amber-900 tracking-tight">
                            -Rp {financialStats.totalCOGS.toLocaleString('id-ID')}
                        </h3>
                        <p className="text-xs text-gray-400 mt-2 font-medium">
                            Estimasi modal bahan baku menu
                        </p>
                    </div>

                    {/* Card 3: BIAYA OPERASIONAL (EXPENSES) */}
                    <div className="bg-white p-6 sm:p-7 rounded-[28px] border border-red-100 shadow-sm relative overflow-hidden">
                        <div className="flex items-center justify-between mb-2">
                            <span className="text-[11px] font-black uppercase tracking-widest text-red-600">
                                3. Beban Operasional
                            </span>
                            <span className="text-lg">🧾</span>
                        </div>
                        <h3 className="text-2xl font-black text-red-600 tracking-tight">
                            -Rp {financialStats.totalExpenses.toLocaleString('id-ID')}
                        </h3>
                        <p className="text-xs text-gray-400 mt-2 font-medium">
                            {filteredExpenses.length} pos biaya dicatat
                        </p>
                    </div>

                    {/* Card 4: LABA BERSIH RIIL (HERO RADIANT CARD) */}
                    <div className={`p-6 sm:p-7 rounded-[28px] text-white shadow-xl relative overflow-hidden group ${
                        financialStats.netProfit >= 0
                            ? 'bg-gradient-to-br from-[#064E3B] via-[#047857] to-[#065F46] border border-emerald-400/40 shadow-emerald-950/20'
                            : 'bg-gradient-to-br from-[#7F1D1D] to-[#991B1B] border border-red-400/40'
                    }`}>
                        <div className="flex items-center justify-between mb-2">
                            <span className="text-[11px] font-black uppercase tracking-widest text-emerald-200">
                                4. Laba Bersih Riil (Net Profit)
                            </span>
                            <span className="text-xs font-black px-2 py-0.5 rounded-full bg-white/20 text-white">
                                {financialStats.netMargin}% Margin
                            </span>
                        </div>
                        <h3 className="text-2xl sm:text-3xl font-black text-white tracking-tight">
                            Rp {financialStats.netProfit.toLocaleString('id-ID')}
                        </h3>
                        <p className="text-xs text-emerald-100/80 mt-2 font-medium flex items-center gap-1.5">
                            <span>✨</span>
                            <span>{financialStats.netProfit >= 0 ? 'Keuntungan bersih siap dinikmati' : 'Pengeluaran melebihi pemasukan'}</span>
                        </p>
                    </div>
                </div>

                {/* 3. DUA PANEL: GRAFIK OMSET VS PROFIT & PENCATATAN OPERASIONAL */}
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 sm:gap-8">
                    
                    {/* Grafik Tren (2/3 width) */}
                    <div className="lg:col-span-2 bg-white p-6 sm:p-8 rounded-[32px] border border-amber-900/5 shadow-sm flex flex-col justify-between">
                        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-2 mb-6">
                            <div>
                                <h4 className="text-lg sm:text-xl font-black text-gray-900">
                                    📈 Grafik Penjualan & Margin Keuntungan
                                </h4>
                                <p className="text-xs text-gray-400 font-medium mt-0.5">
                                    Garis Coklat = Omset Masuk • Garis Hijau = Estimasi Laba Kotor
                                </p>
                            </div>
                            <span className="text-xs font-bold text-[#4A3728] bg-amber-50 px-3 py-1.5 rounded-xl border border-amber-200/60">
                                📌 {periodLabel}
                            </span>
                        </div>

                        <div className="h-64 sm:h-80 w-full relative">
                            {useBarChart ? (
                                <Bar data={chartConfig} options={chartOptions} />
                            ) : (
                                <Line data={chartConfig} options={chartOptions} />
                            )}
                        </div>
                    </div>

                    {/* Ringkasan Beban Operasional Periode Ini (1/3 width) */}
                    <div className="bg-white p-6 sm:p-8 rounded-[32px] border border-amber-900/5 shadow-sm flex flex-col justify-between">
                        <div>
                            <div className="flex items-center justify-between mb-4">
                                <h4 className="text-base sm:text-lg font-black text-gray-900">
                                    🧾 Biaya Operasional Toko
                                </h4>
                                <button
                                    onClick={handleOpenAddExpense}
                                    className="text-xs font-bold text-red-600 hover:underline cursor-pointer"
                                >
                                    + Tambah
                                </button>
                            </div>
                            <p className="text-xs text-gray-400 font-medium mb-4">
                                Pengeluaran yang mengurangi laba kotor pada {periodLabel}
                            </p>

                            {/* List Biaya */}
                            {filteredExpenses.length === 0 ? (
                                <div className="text-center py-10 bg-gray-50 rounded-2xl border border-dashed border-gray-200">
                                    <p className="text-xs text-gray-400 font-bold">Belum ada biaya operasional dicatat</p>
                                    <button
                                        onClick={handleOpenAddExpense}
                                        className="mt-2 text-xs text-[#4A3728] font-bold underline cursor-pointer"
                                    >
                                        Catat biaya pertama Anda
                                    </button>
                                </div>
                            ) : (
                                <div className="space-y-2.5 max-h-[220px] overflow-y-auto custom-scroll pr-1">
                                    {filteredExpenses.map((exp) => (
                                        <div key={exp.id} className="p-3 rounded-xl bg-gray-50 border border-gray-100 flex items-center justify-between text-xs">
                                            <div>
                                                <p className="font-extrabold text-gray-800">{exp.title}</p>
                                                <p className="text-[10px] text-gray-400">
                                                    {exp.date} • <span className="capitalize">{exp.category || 'operasional'}</span>
                                                </p>
                                            </div>
                                            <div className="flex items-center gap-1.5">
                                                <span className="font-black text-red-600">
                                                    Rp {Number(exp.amount || 0).toLocaleString('id-ID')}
                                                </span>
                                                {/* Edit Button */}
                                                <button
                                                    onClick={() => handleOpenEditExpense(exp)}
                                                    className="text-gray-400 hover:text-green-600 hover:bg-green-50 p-1.5 rounded-lg transition-colors cursor-pointer"
                                                    title="Edit pos biaya ini"
                                                >
                                                    <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                                                    </svg>
                                                </button>
                                                {/* Delete Button */}
                                                {onDeleteExpense && (
                                                    <button
                                                        onClick={() => onDeleteExpense(exp.id)}
                                                        className="text-gray-300 hover:text-red-500 hover:bg-red-50 p-1.5 rounded-lg transition-colors cursor-pointer"
                                                        title="Hapus pos biaya ini"
                                                    >
                                                        ✕
                                                    </button>
                                                )}
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            )}
                        </div>

                        {/* Total Biaya Footer */}
                        <div className="mt-5 pt-4 border-t border-gray-100 flex items-center justify-between text-xs">
                            <span className="text-gray-500 font-bold">Total Pengeluaran:</span>
                            <span className="font-black text-red-600 text-sm">
                                Rp {financialStats.totalExpenses.toLocaleString('id-ID')}
                            </span>
                        </div>
                    </div>
                </div>

                {/* 4. TOP 5 MENU TERLARIS */}
                <div className="bg-white p-6 sm:p-8 rounded-[32px] border border-amber-900/5 shadow-sm">
                    <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-2 mb-6 pb-4 border-b border-gray-100">
                        <div>
                            <h4 className="text-lg sm:text-xl font-black text-gray-900 flex items-center gap-2">
                                <span>🏆 Top 5 Menu Terlaris</span>
                            </h4>
                            <p className="text-xs text-gray-400 font-medium mt-0.5">
                                Grafik batang berdasarkan jumlah item terjual
                            </p>
                        </div>
                        <span className="text-xs font-bold text-gray-500 bg-gray-50 px-3 py-1 rounded-xl">
                            Urutan: terjual terbanyak
                        </span>
                    </div>

                    {topProducts.length === 0 ? (
                        <div className="text-center py-14 opacity-40">
                            <div className="text-4xl mb-2">☕</div>
                            <p className="font-extrabold text-sm uppercase tracking-widest text-gray-600">
                                Belum ada data penjualan pada periode ini
                            </p>
                        </div>
                    ) : (
                        <div className="rounded-[24px] border border-amber-900/5 bg-[#FFFDFC] p-4 sm:p-6">
                                <div className="flex items-start justify-between gap-3 mb-5">
                                    <div>
                                        <p className="text-xs font-black uppercase tracking-widest text-[#8A7A6E]">📊 Grafik Batang</p>
                                        <p className="text-xs font-semibold text-gray-500 mt-1">Jumlah item terjual · {periodLabel}</p>
                                    </div>
                                    <div className="text-right">
                                        <p className="text-lg leading-none font-black text-[#4A3728]">
                                            {topProducts.reduce((total, product) => total + product.totalQty, 0).toLocaleString('id-ID')}
                                        </p>
                                        <p className="text-[9px] font-bold text-gray-400 uppercase mt-1">item terjual</p>
                                    </div>
                                </div>
                                <div className="h-72 sm:h-80">
                                    <Bar
                                        data={{
                                            labels: topProducts.map((product, index) => `${index + 1}. ${product.name}`),
                                            datasets: [{
                                                label: 'Jumlah Terjual',
                                                data: topProducts.map(product => product.totalQty),
                                                backgroundColor: ['#4A3728', '#6F5A49', '#927C69', '#B09A88', '#D3C3B5'],
                                                borderColor: ['#4A3728', '#6F5A49', '#927C69', '#B09A88', '#C4B3A3'],
                                                borderWidth: 1,
                                                borderRadius: 8,
                                                borderSkipped: false,
                                                maxBarThickness: 28,
                                                categoryPercentage: 0.72,
                                                barPercentage: 0.78,
                                            }],
                                        }}
                                        options={{
                                            indexAxis: 'y',
                                            maintainAspectRatio: false,
                                            responsive: true,
                                            animation: { duration: 700, easing: 'easeOutQuart' },
                                            layout: { padding: { right: 8 } },
                                            plugins: {
                                                legend: { display: false },
                                                tooltip: {
                                                    backgroundColor: '#1E120A',
                                                    titleColor: '#FBBF24',
                                                    bodyColor: '#FFFFFF',
                                                    titleFont: { weight: 'bold', size: 12 },
                                                    bodyFont: { weight: 'bold', size: 11 },
                                                    padding: 14,
                                                    cornerRadius: 14,
                                                    borderColor: 'rgba(245, 158, 11, 0.3)',
                                                    borderWidth: 1,
                                                    displayColors: false,
                                                    callbacks: {
                                                        label: context => ` Jumlah Terjual: ${Number(context.raw).toLocaleString('id-ID')} item`,
                                                    },
                                                },
                                            },
                                            scales: {
                                                x: {
                                                    beginAtZero: true,
                                                    ticks: {
                                                        precision: 0,
                                                        color: '#8A7A6E',
                                                        font: { weight: 'bold', size: 10 },
                                                    },
                                                    grid: { color: '#EBE5DF', borderDash: [4, 4], drawTicks: false },
                                                    border: { display: false },
                                                },
                                                y: {
                                                    grid: { display: false },
                                                    border: { display: false },
                                                    ticks: {
                                                        color: '#4A3728',
                                                        font: { weight: 'bold', size: 10 },
                                                        padding: 8,
                                                    },
                                                },
                                            },
                                        }}
                                    />
                                </div>
                        </div>
                    )}
                </div>
            </div>

            {/* MODAL CATAT BIAYA OPERASIONAL */}
            {isExpenseModalOpen && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm animate-fadeIn">
                    <div className="bg-white rounded-3xl p-6 sm:p-8 w-full max-w-md shadow-2xl border border-gray-100">
                        <div className="flex items-center justify-between pb-4 border-b border-gray-100 mb-5">
                            <div>
                                <h3 className="text-lg font-black text-gray-900">
                                    {editingExpenseId ? '✏️ Edit Pengeluaran Toko' : '💸 Catat Pengeluaran Cafe'}
                                </h3>
                                <p className="text-xs text-gray-400 font-medium">
                                    {editingExpenseId ? 'Perbarui rincian nominal, kategori, atau tanggal biaya' : 'Biaya operasional untuk menghitung Laba Bersih'}
                                </p>
                            </div>
                            <button
                                onClick={() => setIsExpenseModalOpen(false)}
                                className="text-gray-400 hover:text-gray-600 p-1.5 rounded-xl cursor-pointer"
                            >
                                ✕
                            </button>
                        </div>

                        <form onSubmit={handleSaveExpense} className="space-y-4">
                            {/* Keterangan */}
                            <div>
                                <label className="block text-xs font-bold text-gray-600 mb-1.5">Nama Pengeluaran / Biaya</label>
                                <input
                                    type="text"
                                    value={expTitle}
                                    onChange={e => setExpTitle(e.target.value)}
                                    placeholder="Contoh: Es Batu Kristal 2 Karung / Gas LPG"
                                    className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl text-sm font-semibold text-gray-800 outline-none focus:border-[#4A3728]"
                                    required
                                    autoFocus
                                />
                            </div>

                            {/* Jumlah Biaya */}
                            <div>
                                <label className="block text-xs font-bold text-gray-600 mb-1.5">Jumlah Biaya (Rp)</label>
                                <input
                                    type="number"
                                    value={expAmount}
                                    onChange={e => setExpAmount(e.target.value)}
                                    placeholder="0"
                                    className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl text-sm font-bold text-red-600 outline-none focus:border-[#4A3728]"
                                    required
                                />
                            </div>

                            {/* Kategori & Tanggal */}
                            <div className="grid grid-cols-2 gap-3">
                                <div>
                                    <label className="block text-xs font-bold text-gray-600 mb-1.5">Kategori</label>
                                    <select
                                        value={expCategory}
                                        onChange={e => setExpCategory(e.target.value)}
                                        className="w-full px-3 py-3 bg-gray-50 border border-gray-200 rounded-xl text-xs font-bold text-gray-700 outline-none focus:border-[#4A3728]"
                                    >
                                        <option value="operasional">Operasional Toko</option>
                                        <option value="bahan_darurat">Bahan Darurat</option>
                                        <option value="utilitas">Listrik / Air / Wifi</option>
                                        <option value="gaji">Uang Harian / Gaji</option>
                                        <option value="lainnya">Lain-lain</option>
                                    </select>
                                </div>
                                <div>
                                    <label className="block text-xs font-bold text-gray-600 mb-1.5">Tanggal</label>
                                    <input
                                        type="date"
                                        value={expDate}
                                        onChange={e => setExpDate(e.target.value)}
                                        className="w-full px-3 py-3 bg-gray-50 border border-gray-200 rounded-xl text-xs font-bold text-gray-700 outline-none focus:border-[#4A3728]"
                                        required
                                    />
                                </div>
                            </div>

                            {/* Catatan Tambahan */}
                            <div>
                                <label className="block text-xs font-bold text-gray-600 mb-1.5">Catatan Tambahan (Opsional)</label>
                                <input
                                    type="text"
                                    value={expNotes}
                                    onChange={e => setExpNotes(e.target.value)}
                                    placeholder="Keterangan singkat..."
                                    className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl text-xs font-semibold text-gray-800 outline-none focus:border-[#4A3728]"
                                />
                            </div>

                            {/* Buttons */}
                            <div className="pt-2 flex gap-2">
                                <button
                                    type="button"
                                    onClick={() => setIsExpenseModalOpen(false)}
                                    className="flex-1 py-3 bg-gray-100 hover:bg-gray-200 text-gray-700 text-xs font-bold rounded-xl"
                                >
                                    Batal
                                </button>
                                <button
                                    type="submit"
                                    className="flex-[2] py-3 bg-red-600 hover:bg-red-700 text-white text-xs font-bold rounded-xl shadow-md transition-all cursor-pointer"
                                >
                                    {editingExpenseId ? 'Simpan Perubahan Biaya' : 'Simpan Pengeluaran'}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </section>
    );
}

export default ReportView;
