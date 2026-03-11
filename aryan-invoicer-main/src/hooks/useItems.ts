import { useState, useEffect } from 'react';
import { Item } from '@/types/invoice';

const STORAGE_KEY = 'aryan-agriculture-items';

const defaultItems: Item[] = [
  { id: '1', name: 'Urea Fertilizer', category: 'Agriculture', brand: 'IFFCO', unit: 'Bag', sellingPrice: 266 },
  { id: '2', name: 'DAP Fertilizer', category: 'Agriculture', brand: 'IFFCO', unit: 'Bag', sellingPrice: 1350 },
  { id: '3', name: 'Spray Pump', category: 'Agriculture', brand: 'Aspee', unit: 'Pcs', sellingPrice: 1850 },
  { id: '4', name: 'LED Bulb 9W', category: 'Electricals', brand: 'Havells', unit: 'Pcs', sellingPrice: 85 },
  { id: '5', name: 'Wire 1.5mm', category: 'Electricals', brand: 'Polycab', unit: 'Meter', sellingPrice: 28 },
  { id: '6', name: 'Switch Board', category: 'Electricals', brand: 'Anchor', unit: 'Pcs', sellingPrice: 145 },
  { id: '7', name: 'Cement', category: 'Hardware', brand: 'UltraTech', unit: 'Bag', sellingPrice: 380 },
  { id: '8', name: 'Iron Rod 12mm', category: 'Hardware', brand: 'Tata Tiscon', unit: 'Kg', sellingPrice: 72 },
];

export function useItems() {
  const [items, setItems] = useState<Item[]>([]);

  useEffect(() => {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (stored) {
      setItems(JSON.parse(stored));
    } else {
      setItems(defaultItems);
      localStorage.setItem(STORAGE_KEY, JSON.stringify(defaultItems));
    }
  }, []);

  const saveItems = (newItems: Item[]) => {
    setItems(newItems);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(newItems));
  };

  const addItem = (item: Omit<Item, 'id'>) => {
    const newItem = { ...item, id: Date.now().toString() };
    saveItems([...items, newItem]);
  };

  const updateItem = (id: string, updates: Partial<Item>) => {
    saveItems(items.map(item => item.id === id ? { ...item, ...updates } : item));
  };

  const deleteItem = (id: string) => {
    saveItems(items.filter(item => item.id !== id));
  };

  return { items, addItem, updateItem, deleteItem };
}
