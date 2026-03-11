import { useState, useEffect } from 'react';
import { Invoice } from '@/types/invoice';

const STORAGE_KEY = 'aryan-agriculture-invoices';
const COUNTER_KEY = 'aryan-agriculture-invoice-counter';

export function useInvoices() {
  const [invoices, setInvoices] = useState<Invoice[]>([]);

  useEffect(() => {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (stored) {
      const parsed = JSON.parse(stored);
      // Migrate old invoices to new format with discount fields
      const migrated = parsed.map((inv: Invoice) => ({
        ...inv,
        subtotal: inv.subtotal ?? inv.grandTotal,
        totalItemDiscount: inv.totalItemDiscount ?? inv.totalDiscount ?? 0,
        overallDiscount: inv.overallDiscount ?? 0,
        overallDiscountType: inv.overallDiscountType ?? 'amount',
        totalDiscount: inv.totalDiscount ?? 0,
        items: inv.items.map(item => ({
          ...item,
          discount: item.discount ?? 0,
          discountType: item.discountType ?? 'amount',
        })),
      }));
      setInvoices(migrated);
    }
  }, []);

  const saveInvoices = (newInvoices: Invoice[]) => {
    setInvoices(newInvoices);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(newInvoices));
  };

  const generateInvoiceNumber = (): string => {
    const counter = parseInt(localStorage.getItem(COUNTER_KEY) || '0') + 1;
    localStorage.setItem(COUNTER_KEY, counter.toString());
    const date = new Date();
    const year = date.getFullYear().toString().slice(-2);
    const month = (date.getMonth() + 1).toString().padStart(2, '0');
    return `AAH${year}${month}${counter.toString().padStart(4, '0')}`;
  };

  const addInvoice = (invoice: Omit<Invoice, 'id' | 'invoiceNumber' | 'createdAt'>) => {
    const newInvoice: Invoice = {
      ...invoice,
      id: Date.now().toString(),
      invoiceNumber: generateInvoiceNumber(),
      createdAt: new Date().toISOString(),
    };
    saveInvoices([newInvoice, ...invoices]);
    return newInvoice;
  };

  const getInvoice = (id: string) => {
    return invoices.find(inv => inv.id === id);
  };

  const updateInvoice = (id: string, updates: Partial<Omit<Invoice, 'id' | 'invoiceNumber' | 'createdAt'>>) => {
    const updatedInvoices = invoices.map(inv => 
      inv.id === id ? { ...inv, ...updates } : inv
    );
    saveInvoices(updatedInvoices);
    return updatedInvoices.find(inv => inv.id === id);
  };

  const deleteInvoice = (id: string) => {
    saveInvoices(invoices.filter(inv => inv.id !== id));
  };

  return { invoices, addInvoice, getInvoice, updateInvoice, deleteInvoice, generateInvoiceNumber };
}
