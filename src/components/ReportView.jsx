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
    { key: 'day', label: '📅 Hari', desc: 'Hari Ini' },
    { key: 'week', label: '📆 Minggu', desc: '7 Hari Terakhir' },
    { key: 'month', label: '🗓️ Bulan', desc: 'Bulan Ini' },
    { key: 'year', label: '📊 Tahun', desc: 'Tahun Ini' },
];

function getStartOfDay(date) {
    return new Date(date.getFullYear(), date.getMonth(), date.getDate());
}

function ReportView({ orders, orderItems = [], menuItems = [] }) {
    const [activeFilter, setActiveFilter] = useState('week');

    const now = new Date();

    // Compute filtered orders & chart data based on activeFilter
    const { filteredOrders, chartLabels, chartValues, periodLabel } = useMemo(() => {
        const todayStart = getStartOfDay(now);
        let filtered = [];
        let labels = [];
        let values = [];
        let periodLabel = '';

        if (activeFilter === 'day') {
            const todayStr = now.toISOString().slice(0, 10);
            filtered = orders.filter(o => o.created_at && o.created_at.startsWith(todayStr));
            periodLabel = 'Hari Ini';

            for (let h = 0; h < 24; h++) {
                labels.push(`${String(h).padStart(2, '0')}:00`);
                const hourSum = filtered
                    .filter(o => {
                        const d = new Date(o.created_at);
                        return d.getHours() === h;
                    })
                    .reduce((s, o) => s + Number(o.total_amount || 0), 0);
                values.push(hourSum);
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
                const daySum = orders
                    .filter(o => o.created_at && o.created_at.startsWith(dateStr))
                    .reduce((s, o) => s + Number(o.total_amount || 0), 0);
                values.push(daySum);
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
                const daySum = orders
                    .filter(o => o.created_at && o.created_at.startsWith(dateStr))
                    .reduce((s, o) => s + Number(o.total_amount || 0), 0);
                values.push(daySum);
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
                const monthSum = orders
                    .filter(o => o.created_at && o.created_at.startsWith(monthStr))
                    .reduce((s, o) => s + Number(o.total_amount || 0), 0);
                values.push(monthSum);
            }
        }

        return { filteredOrders: filtered, chartLabels: labels, chartValues: values, periodLabel };
    }, [orders, activeFilter]);

    // Compute top-selling products for the selected period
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
                    name: menuInfo?.name || item.products?.name || 'Unknown',
                    image_url: menuInfo?.image_url || item.products?.image_url || null,
                    totalQty: 0,
                    totalRevenue: 0
                };
            }
            productMap[pid].totalQty += item.quantity;
            productMap[pid].totalRevenue += item.quantity * Number(item.unit_price || 0);
        });

        return Object.values(productMap)
            .sort((a, b) => b.totalQty - a.totalQty)
            .slice(0, 5);
    }, [orderItems, filteredOrders, menuItems]);

    const totalRevenue = filteredOrders.reduce((sum, o) => sum + Number(o.total_amount || 0), 0);
    const totalOrders = filteredOrders.length;
    const avgPerOrder = totalOrders > 0 ? Math.round(totalRevenue / totalOrders) : 0;

    const useBarChart = activeFilter === 'year' || activeFilter === 'month';

    const chartConfig = {
        labels: chartLabels,
        datasets: [
            {
                label: 'Omset',
                data: chartValues,
                borderColor: '#4A3728',
                backgroundColor: useBarChart ? 'rgba(74, 55, 40, 0.7)' : 'rgba(74, 55, 40, 0.05)',
                fill: !useBarChart,
                tension: 0.4,
                borderWidth: useBarChart ? 0 : 4,
                pointRadius: 0,
                pointHoverRadius: 6,
                borderRadius: useBarChart ? 12 : 0,
            }
        ]
    };

    const chartOptions = {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
            legend: { display: false },
            tooltip: {
                backgroundColor: '#1F2937',
                titleFont: { weight: 'bold', size: 12 },
                bodyFont: { size: 12 },
                padding: 12,
                cornerRadius: 12,
                callbacks: {
                    label: (ctx) => `Rp ${Number(ctx.raw).toLocaleString()}`
                }
            }
        },
        scales: {
            y: {
                grid: { borderDash: [5, 5], color: '#F3F4F6' },
                ticks: {
                    font: { weight: 'bold', size: 10 },
                    callback: (v) => v >= 1000000 ? `${(v / 1000000).toFixed(1)}M` : v >= 1000 ? `${(v / 1000).toFixed(0)}K` : v
                }
            },
            x: {
                grid: { display: false },
                ticks: { font: { weight: 'bold', size: 10 }, maxRotation: 0 }
            }
        }
    };

    return (
        <section id="view-report" className="flex-1 p-4 lg:p-10 overflow-y-auto custom-scroll">
            <div className="max-w-6xl mx-auto">
                <header className="mb-8 lg:mb-10 flex flex-col lg:flex-row justify-between items-start lg:items-end gap-4">
                    <div>
                        <h2 className="text-2xl lg:text-3xl font-extrabold text-gray-900 tracking-tight">Analytics Dashboard</h2>
                        <p className="text-sm lg:text-base text-gray-400 font-medium">Real-time performance metrics</p>
                    </div>
                    <div className="flex gap-2 overflow-x-auto pb-2 lg:pb-0 w-full lg:w-auto -mx-4 px-4 lg:mx-0 lg:px-0 no-scrollbar">
                        {FILTERS.map(f => (
                            <button
                                key={f.key}
                                onClick={() => setActiveFilter(f.key)}
                                className={`whitespace-nowrap px-4 lg:px-5 py-2 lg:2.5 rounded-xl text-xs lg:text-sm font-bold shadow-sm transition-all duration-200 cursor-pointer
                                    ${activeFilter === f.key
                                        ? 'bg-[#4A3728] text-white shadow-lg shadow-amber-950/20 scale-105'
                                        : 'bg-white text-gray-500 border border-gray-100 hover:bg-gray-50 hover:text-gray-700'
                                    }`}
                            >
                                {f.label}
                            </button>
                        ))}
                    </div>
                </header>

                {/* Period Label */}
                <div className="mb-6">
                    <span className="px-4 py-2 bg-[#4A3728]/5 text-[#4A3728] rounded-full text-[10px] lg:text-xs font-bold">
                        📌 {periodLabel}
                    </span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 lg:gap-8 mb-8 lg:mb-10">
                    {/* Total Revenue */}
                    <div className="bg-white p-6 lg:p-8 rounded-[24px] lg:rounded-[32px] border border-gray-100 shadow-sm relative overflow-hidden group">
                        <div className="absolute top-0 right-0 p-4 opacity-5 lg:opacity-10 group-hover:scale-110 transition-transform">
                            <svg className="w-12 h-12 lg:w-16 lg:h-16 text-green-600" fill="currentColor" viewBox="0 0 20 20">
                                <path d="M2 11a1 1 0 011-1h2a1 1 0 011 1v5a1 1 0 01-1 1H3a1 1 0 01-1-1v-5zM8 7a1 1 0 011-1h2a1 1 0 011 1v9a1 1 0 01-1 1H9a1 1 0 01-1-1V7zM14 4a1 1 0 011-1h2a1 1 0 011 1v12a1 1 0 01-1 1h-2a1 1 0 01-1-1V4z" />
                            </svg>
                        </div>
                        <p className="text-[10px] lg:text-[11px] font-black text-gray-400 uppercase tracking-widest mb-2">Total Omset</p>
                        <h3 className="text-2xl lg:text-3xl font-black text-green-600">Rp {totalRevenue.toLocaleString()}</h3>
                        <p className="text-[10px] lg:text-xs text-gray-400 mt-2 font-medium">{periodLabel}</p>
                    </div>

                    {/* Total Orders */}
                    <div className="bg-white p-6 lg:p-8 rounded-[24px] lg:rounded-[32px] border border-gray-100 shadow-sm relative overflow-hidden group">
                        <div className="absolute top-0 right-0 p-4 opacity-5 lg:opacity-10 group-hover:scale-110 transition-transform">
                            <svg className="w-12 h-12 lg:w-16 lg:h-16 text-[#4A3728]" fill="currentColor" viewBox="0 0 20 20">
                                <path fillRule="evenodd" d="M6 2a2 2 0 00-2 2v12a2 2 0 002 2h8a2 2 0 002-2V7.414A2 2 0 0015.414 6L12 2.586A2 2 0 0010.586 2H6zm5 6a1 1 0 10-2 0v3.586l-1.293-1.293a1 1 0 10-1.414 1.414l3 3a1 1 0 001.414 0l3-3a1 1 0 00-1.414-1.414L11 11.586V8z" clipRule="evenodd" />
                            </svg>
                        </div>
                        <p className="text-[10px] lg:text-[11px] font-black text-gray-400 uppercase tracking-widest mb-2">Total Pesanan</p>
                        <h3 className="text-2xl lg:text-3xl font-black text-[#4A3728]">{totalOrders}</h3>
                        <p className="text-[10px] lg:text-xs text-gray-400 mt-2 font-medium">{periodLabel}</p>
                    </div>

                    {/* Average per Order */}
                    <div className="bg-white p-6 lg:p-8 rounded-[24px] lg:rounded-[32px] border border-gray-100 shadow-sm relative overflow-hidden group sm:col-span-2 lg:col-span-1">
                        <div className="absolute top-0 right-0 p-4 opacity-5 lg:opacity-10 group-hover:scale-110 transition-transform">
                            <svg className="w-12 h-12 lg:w-16 lg:h-16 text-blue-600" fill="currentColor" viewBox="0 0 20 20">
                                <path d="M10 2a8 8 0 100 16 8 8 0 000-16zm1 11H9v-2h2v2zm0-4H9V5h2v4z" />
                            </svg>
                        </div>
                        <p className="text-[10px] lg:text-[11px] font-black text-gray-400 uppercase tracking-widest mb-2">Rata-rata / Pesanan</p>
                        <h3 className="text-2xl lg:text-3xl font-black text-blue-600">Rp {avgPerOrder.toLocaleString()}</h3>
                        <p className="text-[10px] lg:text-xs text-gray-400 mt-2 font-medium">{periodLabel}</p>
                    </div>
                </div>

                {/* Revenue Trends Chart */}
                <div className="bg-white p-6 lg:p-10 rounded-[32px] lg:rounded-[40px] border border-gray-100 shadow-sm">
                    <div className="flex justify-between items-center mb-8 lg:mb-10">
                        <h4 className="text-lg lg:text-xl font-extrabold text-gray-900">Revenue Trends</h4>
                        <span className="text-[10px] lg:text-xs font-bold text-gray-400 bg-gray-50 px-3 lg:px-4 py-1.5 lg:py-2 rounded-xl">
                            {periodLabel}
                        </span>
                    </div>
                    <div className="h-64 lg:h-80 w-full">
                        {useBarChart ? (
                            <Bar data={chartConfig} options={chartOptions} />
                        ) : (
                            <Line data={chartConfig} options={chartOptions} />
                        )}
                    </div>
                </div>

                {/* Produk Terlaris */}
                <div className="bg-white p-6 lg:p-10 rounded-[32px] lg:rounded-[40px] border border-gray-100 shadow-sm mt-8 lg:mt-10 mb-10">
                    <div className="flex justify-between items-center mb-6 lg:mb-8">
                        <h4 className="text-lg lg:text-xl font-extrabold text-gray-900">🏆 Produk Terlaris</h4>
                        <span className="text-[10px] lg:text-xs font-bold text-gray-400 bg-gray-50 px-3 lg:px-4 py-1.5 lg:py-2 rounded-xl">
                            {periodLabel}
                        </span>
                    </div>

                    {topProducts.length === 0 ? (
                        <div className="text-center py-12 lg:py-16 opacity-30">
                            <div className="text-4xl lg:text-5xl mb-4">📦</div>
                            <p className="font-bold text-[10px] lg:text-sm tracking-widest uppercase">Belum ada data penjualan</p>
                        </div>
                    ) : (
                        <div className="space-y-4">
                            {topProducts.map((product, index) => {
                                const maxQty = topProducts[0]?.totalQty || 1;
                                const percentage = Math.round((product.totalQty / maxQty) * 100);
                                const medals = ['🥇', '🥈', '🥉'];
                                return (
                                    <div key={product.id} className="flex flex-col sm:flex-row sm:items-center gap-4 lg:gap-5 p-4 lg:p-5 rounded-2xl hover:bg-gray-50/80 transition-colors group">
                                        <div className="flex items-center gap-4 flex-1">
                                            {/* Rank */}
                                            <div className="w-8 h-8 lg:w-10 lg:h-10 flex items-center justify-center text-lg lg:text-xl flex-shrink-0">
                                                {index < 3 ? medals[index] : (
                                                    <span className="text-xs lg:text-sm font-black text-gray-300">#{index + 1}</span>
                                                )}
                                            </div>

                                            {/* Product Image */}
                                            <div className="w-12 h-12 lg:w-14 lg:h-14 rounded-xl lg:rounded-2xl bg-gray-50 border border-gray-100 overflow-hidden flex-shrink-0">
                                                {product.image_url ? (
                                                    <img src={product.image_url} className="w-full h-full object-cover" alt={product.name} />
                                                ) : (
                                                    <div className="w-full h-full flex items-center justify-center opacity-20 text-lg lg:text-xl">☕</div>
                                                )}
                                            </div>

                                            {/* Product Info + Progress Bar */}
                                            <div className="flex-1 min-w-0">
                                                <div className="flex justify-between items-center mb-1.5 lg:mb-2 text-sm lg:text-base">
                                                    <p className="font-black text-gray-900 truncate">{product.name}</p>
                                                    <p className="font-black text-[#4A3728] ml-2">
                                                        {product.totalQty} <span className="text-[10px] uppercase text-gray-400">Pcs</span>
                                                    </p>
                                                </div>
                                                <div className="w-full bg-gray-100 rounded-full h-2 lg:h-2.5">
                                                    <div
                                                        className="h-full rounded-full transition-all duration-700"
                                                        style={{
                                                            width: `${percentage}%`,
                                                            backgroundColor: index === 0 ? '#4A3728' : index === 1 ? '#8B7355' : index === 2 ? '#B8A088' : '#D4C4B0'
                                                        }}
                                                    />
                                                </div>
                                            </div>
                                        </div>

                                        {/* Revenue */}
                                        <div className="flex sm:block justify-between items-center pl-12 sm:pl-0 sm:text-right flex-shrink-0 sm:w-32 lg:w-36">
                                            <p className="text-sm lg:text-base font-black text-green-600">Rp {product.totalRevenue.toLocaleString()}</p>
                                            <p className="text-[8px] lg:text-[10px] font-bold text-gray-400 uppercase">Revenue</p>
                                        </div>
                                    </div>
                                );
                            })}
                        </div>
                    )}
                </div>
            </div>
        </section>
    );
}

export default ReportView;


