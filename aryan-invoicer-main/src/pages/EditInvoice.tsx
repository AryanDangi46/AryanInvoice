import { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { Navigation } from '@/components/Navigation';
import { useItems } from '@/hooks/useItems';
import { useInvoices } from '@/hooks/useInvoices';
import { InvoiceItem } from '@/types/invoice';
import { numberToWords } from '@/lib/numberToWords';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { InvoiceItemRow } from '@/components/invoice/InvoiceItemRow';
import { Plus, FileText } from 'lucide-react';
import { toast } from 'sonner';

export default function EditInvoice() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { items } = useItems();
  const { getInvoice, updateInvoice } = useInvoices();

  const existingInvoice = id ? getInvoice(id) : null;

  const [customerName, setCustomerName] = useState('');
  const [customerMobile, setCustomerMobile] = useState('');
  const [invoiceDate, setInvoiceDate] = useState('');
  const [invoiceItems, setInvoiceItems] = useState<InvoiceItem[]>([]);
  const [selectedItemId, setSelectedItemId] = useState('');
  const [quantity, setQuantity] = useState('1');
  const [overallDiscount, setOverallDiscount] = useState(0);
  const [overallDiscountType, setOverallDiscountType] = useState<'amount' | 'percent'>('amount');

  useEffect(() => {
    if (existingInvoice) {
      setCustomerName(existingInvoice.customerName);
      setCustomerMobile(existingInvoice.customerMobile);
      setInvoiceDate(existingInvoice.invoiceDate);
      setOverallDiscount(existingInvoice.overallDiscount ?? 0);
      setOverallDiscountType(existingInvoice.overallDiscountType ?? 'amount');
      // Ensure old invoices have discount fields
      setInvoiceItems(existingInvoice.items.map(item => ({
        ...item,
        discount: item.discount ?? 0,
        discountType: item.discountType ?? 'amount',
      })));
    }
  }, [existingInvoice]);

  // Calculate totals with per-unit discount
  const subtotal = invoiceItems.reduce((sum, item) => sum + item.rate * item.quantity, 0);
  const totalItemDiscount = invoiceItems.reduce((sum, item) => {
    // Per-unit discount calculation
    const discountPerUnit = item.discountType === 'percent' 
      ? item.rate * (item.discount / 100) 
      : item.discount;
    return sum + (discountPerUnit * item.quantity);
  }, 0);
  const afterItemDiscount = subtotal - totalItemDiscount;
  const overallDiscountAmount = overallDiscountType === 'percent' 
    ? (afterItemDiscount * overallDiscount) / 100 
    : overallDiscount;
  const totalDiscount = totalItemDiscount + overallDiscountAmount;
  const grandTotal = Math.max(0, afterItemDiscount - overallDiscountAmount);

  const handleAddItem = () => {
    if (!selectedItemId) {
      toast.error('Please select an item');
      return;
    }

    const item = items.find((i) => i.id === selectedItemId);
    if (!item) return;

    const qty = parseFloat(quantity) || 1;
    const amount = item.sellingPrice * qty;

    const newInvoiceItem: InvoiceItem = {
      id: Date.now().toString(),
      itemId: item.id,
      itemName: item.name,
      brand: item.brand,
      rate: item.sellingPrice,
      quantity: qty,
      discount: 0,
      discountType: 'amount',
      amount,
    };

    setInvoiceItems([...invoiceItems, newInvoiceItem]);
    setSelectedItemId('');
    setQuantity('1');
  };

  const handleUpdateItem = (itemId: string, updates: Partial<InvoiceItem>) => {
    setInvoiceItems(
      invoiceItems.map((item) =>
        item.id === itemId ? { ...item, ...updates } : item
      )
    );
  };

  const handleRemoveItem = (itemId: string) => {
    setInvoiceItems(invoiceItems.filter((item) => item.id !== itemId));
  };

  const handleSubmit = () => {
    if (!customerName.trim()) {
      toast.error('Please enter customer name');
      return;
    }
    if (invoiceItems.length === 0) {
      toast.error('Please add at least one item');
      return;
    }
    if (!id) return;

    updateInvoice(id, {
      invoiceDate,
      customerName: customerName.trim(),
      customerMobile: customerMobile.trim(),
      items: invoiceItems,
      subtotal,
      totalItemDiscount,
      overallDiscount,
      overallDiscountType,
      totalDiscount,
      grandTotal,
      amountInWords: numberToWords(grandTotal),
    });

    toast.success('Invoice updated successfully');
    navigate(`/invoice/${id}`);
  };

  if (!existingInvoice) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <h2 className="text-xl font-semibold mb-2">Invoice not found</h2>
          <Button onClick={() => navigate('/')}>Go to Invoices</Button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-muted/30">
      <Navigation />
      <main className="container py-6">
        <div className="mb-6">
          <h2 className="text-xl font-semibold">Edit Invoice</h2>
          <p className="text-sm text-muted-foreground">
            Editing invoice #{existingInvoice.invoiceNumber}
          </p>
        </div>

        <div className="grid gap-6 lg:grid-cols-3">
          {/* Customer Details & Item Selection */}
          <div className="lg:col-span-2 space-y-6">
            {/* Customer Details */}
            <div className="bg-card p-4 rounded-lg border shadow-sm">
              <h3 className="text-sm font-medium mb-4">Customer Details</h3>
              <div className="grid gap-4 sm:grid-cols-3">
                <div className="space-y-2">
                  <Label htmlFor="date">Invoice Date</Label>
                  <Input
                    id="date"
                    type="date"
                    value={invoiceDate}
                    onChange={(e) => setInvoiceDate(e.target.value)}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="name">Customer Name</Label>
                  <Input
                    id="name"
                    value={customerName}
                    onChange={(e) => setCustomerName(e.target.value)}
                    placeholder="Enter customer name"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="mobile">Mobile Number</Label>
                  <Input
                    id="mobile"
                    value={customerMobile}
                    onChange={(e) => setCustomerMobile(e.target.value)}
                    placeholder="+91 98765 43210"
                  />
                </div>
              </div>
            </div>

            {/* Add Item */}
            <div className="bg-card p-4 rounded-lg border shadow-sm">
              <h3 className="text-sm font-medium mb-4">Add Items</h3>
              <div className="flex gap-3 items-end">
                <div className="flex-1 space-y-2">
                  <Label>Select Item</Label>
                  <Select value={selectedItemId} onValueChange={setSelectedItemId}>
                    <SelectTrigger>
                      <SelectValue placeholder="Choose an item..." />
                    </SelectTrigger>
                    <SelectContent>
                      {items.map((item) => (
                        <SelectItem key={item.id} value={item.id}>
                          {item.name} ({item.brand}) - ₹{item.sellingPrice}/{item.unit}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="w-24 space-y-2">
                  <Label>Quantity</Label>
                  <Input
                    type="number"
                    min="0.01"
                    step="0.01"
                    value={quantity}
                    onChange={(e) => setQuantity(e.target.value)}
                  />
                </div>
                <Button onClick={handleAddItem}>
                  <Plus className="h-4 w-4 mr-1" />
                  Add
                </Button>
              </div>
            </div>

            {/* Items Table */}
            <div className="bg-card p-4 rounded-lg border shadow-sm">
              <h3 className="text-sm font-medium mb-4">Invoice Items</h3>
              {invoiceItems.length === 0 ? (
                <div className="text-center py-8 text-muted-foreground">
                  <FileText className="h-12 w-12 mx-auto mb-2 opacity-30" />
                  <p>No items added yet</p>
                  <p className="text-xs">Select items from the dropdown above</p>
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-sm">
                    <thead>
                      <tr className="border-b bg-muted/50">
                        <th className="py-2 px-3 text-left font-medium">#</th>
                        <th className="py-2 px-3 text-left font-medium">Item Description</th>
                        <th className="py-2 px-3 text-right font-medium">Unit Price (₹)</th>
                        <th className="py-2 px-3 text-right font-medium">Qty</th>
                        <th className="py-2 px-3 text-right font-medium">Discount</th>
                        <th className="py-2 px-3 text-right font-medium">Amount (₹)</th>
                        <th className="py-2 px-3 w-10"></th>
                      </tr>
                    </thead>
                    <tbody>
                      {invoiceItems.map((item, index) => (
                        <InvoiceItemRow
                          key={item.id}
                          item={item}
                          index={index}
                          onUpdate={handleUpdateItem}
                          onRemove={handleRemoveItem}
                        />
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </div>

          {/* Summary */}
          <div className="lg:col-span-1">
            <div className="bg-card p-4 rounded-lg border shadow-sm sticky top-6">
              <h3 className="text-sm font-medium mb-4">Invoice Summary</h3>
              
              <div className="space-y-3 mb-6">
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">Items:</span>
                  <span>{invoiceItems.length}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">Total Quantity:</span>
                  <span>{invoiceItems.reduce((sum, i) => sum + i.quantity, 0)}</span>
                </div>
                <div className="border-t pt-3 space-y-2">
                  <div className="flex justify-between text-sm">
                    <span className="text-muted-foreground">Subtotal:</span>
                    <span>₹{subtotal.toFixed(2)}</span>
                  </div>
                  {totalItemDiscount > 0 && (
                    <div className="flex justify-between text-sm">
                      <span className="text-muted-foreground">Item Discounts:</span>
                      <span className="text-destructive">-₹{totalItemDiscount.toFixed(2)}</span>
                    </div>
                  )}
                </div>

                {/* Overall Invoice Discount */}
                <div className="border-t pt-3 space-y-2">
                  <Label className="text-xs">Overall Invoice Discount</Label>
                  <div className="flex items-center gap-2">
                    <Input
                      type="number"
                      min="0"
                      step="0.01"
                      className="h-8"
                      value={overallDiscount || ''}
                      onChange={(e) => setOverallDiscount(parseFloat(e.target.value) || 0)}
                      placeholder="0"
                    />
                    <Select 
                      value={overallDiscountType} 
                      onValueChange={(v) => setOverallDiscountType(v as 'amount' | 'percent')}
                    >
                      <SelectTrigger className="w-16 h-8">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="amount">₹</SelectItem>
                        <SelectItem value="percent">%</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  {overallDiscountAmount > 0 && (
                    <div className="flex justify-between text-sm">
                      <span className="text-muted-foreground">Overall Discount:</span>
                      <span className="text-destructive">-₹{overallDiscountAmount.toFixed(2)}</span>
                    </div>
                  )}
                </div>

                <div className="border-t pt-3 space-y-2">
                  {totalDiscount > 0 && (
                    <div className="flex justify-between text-sm">
                      <span className="text-muted-foreground">Total Discount:</span>
                      <span className="text-destructive">-₹{totalDiscount.toFixed(2)}</span>
                    </div>
                  )}
                  <div className="flex justify-between text-lg font-semibold">
                    <span>Grand Total:</span>
                    <span className="text-primary">₹{grandTotal.toFixed(2)}</span>
                  </div>
                </div>
                {grandTotal > 0 && (
                  <p className="text-xs text-muted-foreground">
                    {numberToWords(grandTotal)}
                  </p>
                )}
              </div>

              <div className="space-y-2">
                <Button
                  className="w-full"
                  size="lg"
                  onClick={handleSubmit}
                  disabled={invoiceItems.length === 0 || !customerName.trim()}
                >
                  <FileText className="h-4 w-4 mr-2" />
                  Update Invoice
                </Button>
                <Button
                  variant="outline"
                  className="w-full"
                  onClick={() => navigate('/')}
                >
                  Cancel
                </Button>
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
