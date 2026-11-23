// Static dummy data - replaces all database/API calls
export const initialMenuItems = [
    {
        id: 'item-001',
        name: 'Espresso Classic',
        price: 18000,
        cost_price: 6000,
        stock: 50,
        unit: 'cup',
        category: 'minuman',
        condition: 'Baik',
        image_url: 'https://images.unsplash.com/photo-1510707577719-ae7c14805e3a?w=400&h=300&fit=crop'
    },
    {
        id: 'item-002',
        name: 'Cappuccino',
        price: 25000,
        cost_price: 10000,
        stock: 40,
        unit: 'cup',
        category: 'minuman',
        condition: 'Baik',
        image_url: 'https://images.unsplash.com/photo-1572442388796-11668a67e53d?w=400&h=300&fit=crop'
    },
    {
        id: 'item-003',
        name: 'Caffe Latte',
        price: 28000,
        cost_price: 11000,
        stock: 35,
        unit: 'cup',
        category: 'minuman',
        condition: 'Baik',
        image_url: 'https://images.unsplash.com/photo-1461023058943-07fcbe16d735?w=400&h=300&fit=crop'
    },
    {
        id: 'item-004',
        name: 'Matcha Latte',
        price: 30000,
        cost_price: 12000,
        stock: 25,
        unit: 'cup',
        category: 'minuman',
        condition: 'Baik',
        image_url: 'https://images.unsplash.com/photo-1515823064-d6e0c04616a7?w=400&h=300&fit=crop'
    },
    {
        id: 'item-005',
        name: 'Americano',
        price: 20000,
        cost_price: 6000,
        stock: 45,
        unit: 'cup',
        category: 'minuman',
        condition: 'Baik',
        image_url: 'https://images.unsplash.com/photo-1551030173-122ade30e9c3?w=400&h=300&fit=crop'
    },
    {
        id: 'item-006',
        name: 'Mochaccino',
        price: 27000,
        cost_price: 11000,
        stock: 30,
        unit: 'cup',
        category: 'minuman',
        condition: 'Baik',
        image_url: 'https://images.unsplash.com/photo-1578314675249-a6910a80ca39?w=400&h=300&fit=crop'
    },
    {
        id: 'item-007',
        name: 'Es Kopi Susu',
        price: 22000,
        cost_price: 8500,
        stock: 60,
        unit: 'cup',
        category: 'minuman',
        condition: 'Baik',
        image_url: 'https://images.unsplash.com/photo-1509042239860-f550ce710b93?w=400&h=300&fit=crop'
    },
    {
        id: 'item-008',
        name: 'Thai Tea',
        price: 20000,
        cost_price: 7000,
        stock: 3,
        unit: 'cup',
        category: 'minuman',
        condition: 'Hampir Habis',
        image_url: 'https://images.unsplash.com/photo-1556679343-c7306c1976bc?w=400&h=300&fit=crop'
    },
    {
        id: 'item-009',
        name: 'Roti Bakar Coklat',
        price: 15000,
        cost_price: 6000,
        stock: 20,
        unit: 'porsi',
        category: 'makanan',
        condition: 'Baik',
        image_url: 'https://images.unsplash.com/photo-1528735602780-2552fd46c7af?w=400&h=300&fit=crop'
    }
];

// Contoh initial expenses (Pengeluaran Operasional)
export const initialExpenses = [
    {
        id: 'exp-001',
        title: 'Beli Es Batu Kristal 2 Karung',
        amount: 30000,
        category: 'operasional',
        date: new Date().toISOString().slice(0, 10),
        notes: 'Bar es'
    },
    {
        id: 'exp-002',
        title: 'Galon Air Minum 3 Tabung',
        amount: 54000,
        category: 'operasional',
        date: new Date().toISOString().slice(0, 10),
        notes: 'Seduh kopi & cuci alat'
    }
];

// Generate sample orders for the past 7 days
function generateSampleOrders() {
    const orders = [];
    for (let i = 6; i >= 0; i--) {
        const d = new Date();
        d.setDate(d.getDate() - i);
        const dateStr = d.toISOString().slice(0, 10);
        const numOrders = Math.floor(Math.random() * 8) + 3;
        for (let j = 0; j < numOrders; j++) {
            const total = Math.floor(Math.random() * 80000) + 15000;
            orders.push({
                id: `order-${dateStr}-${j}`,
                created_at: `${dateStr}T${String(8 + j).padStart(2, '0')}:00:00`,
                total: total,
                items: []
            });
        }
    }
    return orders;
}

export const initialOrders = generateSampleOrders();
