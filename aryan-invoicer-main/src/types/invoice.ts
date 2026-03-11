export interface Item {
  id: string;
  name: string;
  category: string;
  brand: string;
  unit: string;
  sellingPrice: number;
}

export interface InvoiceItem {
  id: string;
  itemId: string;
  itemName: string;
  brand: string;
  rate: number;
  quantity: number;
  discount: number;
  discountType: 'amount' | 'percent';
  amount: number;
}

export interface Invoice {
  id: string;
  invoiceNumber: string;
  invoiceDate: string;
  customerName: string;
  customerMobile: string;
  items: InvoiceItem[];
  subtotal: number;
  totalItemDiscount: number;
  overallDiscount: number;
  overallDiscountType: 'amount' | 'percent';
  totalDiscount: number;
  grandTotal: number;
  amountInWords: string;
  createdAt: string;
}
