'use client';

import { Order, OrderItem, PaymentStatus } from '@/types';

const ORDERS_STORAGE_KEY = 'vitalforge_orders_v1';

export const INITIAL_SAMPLE_ORDERS: Order[] = [
  {
    id: 'ord-1001',
    orderNumber: 'VF-2025-8841',
    userId: 'usr-customer-demo',
    customerName: 'Arjun Verma',
    customerEmail: 'customer@vitalforge.fit',
    customerPhone: '+91 98765 43210',
    items: [
      {
        id: 'item-1',
        productId: 'prod-wl-02',
        productTitle: '30-Day Sustainable Weight Loss Plan',
        productSlug: '30-day-sustainable-weight-loss-plan',
        coverImage: 'https://images.unsplash.com/photo-1547592180-85f173990554?q=80&w=1000&auto=format&fit=crop',
        price: 999,
      },
    ],
    subtotal: 999,
    discount: 199.8,
    couponCode: 'VITAL20',
    total: 799.2,
    paymentStatus: 'paid',
    paymentMethod: 'razorpay',
    razorpayOrderId: 'order_test_98371982',
    razorpayPaymentId: 'pay_test_88123912',
    createdAt: '2025-02-15T14:30:00Z',
  },
  {
    id: 'ord-1002',
    orderNumber: 'VF-2025-8842',
    userId: 'usr-customer-2',
    customerName: 'Pooja Iyer',
    customerEmail: 'pooja.iyer@gmail.com',
    customerPhone: '+91 98111 22334',
    items: [
      {
        id: 'item-2',
        productId: 'prod-rm-04',
        productTitle: 'Ramadan Gym Nutrition Plan',
        productSlug: 'ramadan-gym-nutrition-plan',
        coverImage: 'https://images.unsplash.com/photo-1517838277536-f5f99be501cd?q=80&w=1000&auto=format&fit=crop',
        price: 899,
      },
      {
        id: 'item-3',
        productId: 'prod-rm-05',
        productTitle: 'Suhoor and Iftar Meal Guide',
        productSlug: 'suhoor-and-iftar-meal-guide',
        coverImage: 'https://images.unsplash.com/photo-1546548970-71785318a17b?q=80&w=1000&auto=format&fit=crop',
        price: 599,
      },
    ],
    subtotal: 1498,
    discount: 224.7,
    couponCode: 'RAMADAN50',
    total: 1273.3,
    paymentStatus: 'paid',
    paymentMethod: 'razorpay',
    razorpayOrderId: 'order_test_84719284',
    razorpayPaymentId: 'pay_test_77481923',
    createdAt: '2025-02-18T19:15:00Z',
  },
  {
    id: 'ord-1003',
    orderNumber: 'VF-2025-8843',
    userId: 'usr-customer-3',
    customerName: 'Rahul Khanna',
    customerEmail: 'rahul.khanna@outlook.com',
    customerPhone: '+91 99200 44556',
    items: [
      {
        id: 'item-4',
        productId: 'prod-wg-05',
        productTitle: 'Muscle-Building Nutrition Plan',
        productSlug: 'muscle-building-nutrition-plan',
        coverImage: 'https://images.unsplash.com/photo-1517838277536-f5f99be501cd?q=80&w=1000&auto=format&fit=crop',
        price: 1299,
      },
    ],
    subtotal: 1299,
    discount: 0,
    total: 1299,
    paymentStatus: 'paid',
    paymentMethod: 'razorpay',
    razorpayOrderId: 'order_test_10928374',
    razorpayPaymentId: 'pay_test_99283741',
    createdAt: '2025-02-20T11:22:00Z',
  },
];

export function getAllOrders(): Order[] {
  if (typeof window === 'undefined') return INITIAL_SAMPLE_ORDERS;
  try {
    const saved = localStorage.getItem(ORDERS_STORAGE_KEY);
    if (saved) {
      const parsed = JSON.parse(saved);
      if (Array.isArray(parsed) && parsed.length > 0) {
        return parsed;
      }
    }
  } catch (e) {
    console.error(e);
  }
  return INITIAL_SAMPLE_ORDERS;
}

export function saveOrders(orders: Order[]) {
  if (typeof window === 'undefined') return;
  try {
    localStorage.setItem(ORDERS_STORAGE_KEY, JSON.stringify(orders));
  } catch (e) {
    console.error(e);
  }
}

export function getUserOrders(emailOrUserId: string): Order[] {
  const all = getAllOrders();
  return all.filter(
    (o) =>
      o.userId === emailOrUserId ||
      o.customerEmail.toLowerCase() === emailOrUserId.toLowerCase()
  );
}

export function getOrderById(id: string): Order | undefined {
  const all = getAllOrders();
  return all.find((o) => o.id === id || o.orderNumber === id);
}

export function createOrder(orderData: Omit<Order, 'id' | 'orderNumber' | 'createdAt'>): Order {
  const all = getAllOrders();
  const randomSuffix = Math.floor(1000 + Math.random() * 9000);
  const newOrder: Order = {
    ...orderData,
    id: 'ord-' + Date.now(),
    orderNumber: `VF-${new Date().getFullYear()}-${randomSuffix}`,
    createdAt: new Date().toISOString(),
  };

  const updated = [newOrder, ...all];
  saveOrders(updated);
  return newOrder;
}

