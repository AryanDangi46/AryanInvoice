import { InvoiceItem } from '@/types/invoice';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Trash2 } from 'lucide-react';

interface InvoiceItemRowProps {
  item: InvoiceItem;
  index: number;
  onUpdate: (id: string, updates: Partial<InvoiceItem>) => void;
  onRemove: (id: string) => void;
}

export function InvoiceItemRow({ item, index, onUpdate, onRemove }: InvoiceItemRowProps) {
  // Per-unit discount: discount is applied per unit, then multiplied by quantity
  const calculateAmount = (rate: number, qty: number, discount: number, discountType: 'amount' | 'percent') => {
    // For per-unit discount:
    // - If amount type: (rate - discount) * qty
    // - If percent type: rate * (1 - discount/100) * qty
    const effectiveRate = discountType === 'percent' 
      ? rate * (1 - discount / 100) 
      : rate - discount;
    return Math.max(0, effectiveRate * qty);
  };

  const handleRateChange = (value: string) => {
    const rate = parseFloat(value) || 0;
    const amount = calculateAmount(rate, item.quantity, item.discount, item.discountType);
    onUpdate(item.id, { rate, amount });
  };

  const handleQuantityChange = (value: string) => {
    const quantity = parseFloat(value) || 0;
    const amount = calculateAmount(item.rate, quantity, item.discount, item.discountType);
    onUpdate(item.id, { quantity, amount });
  };

  const handleDiscountChange = (value: string) => {
    const discount = parseFloat(value) || 0;
    const amount = calculateAmount(item.rate, item.quantity, discount, item.discountType);
    onUpdate(item.id, { discount, amount });
  };

  const handleDiscountTypeChange = (discountType: 'amount' | 'percent') => {
    const amount = calculateAmount(item.rate, item.quantity, item.discount, discountType);
    onUpdate(item.id, { discountType, amount });
  };

  return (
    <tr className="border-b">
      <td className="py-2 px-3">{index + 1}</td>
      <td className="py-2 px-3">
        {item.itemName} {item.brand && `(${item.brand})`}
      </td>
      <td className="py-2 px-3">
        <Input
          type="number"
          min="0"
          step="0.01"
          className="w-24 h-7 text-right"
          value={item.rate}
          onChange={(e) => handleRateChange(e.target.value)}
        />
      </td>
      <td className="py-2 px-3">
        <Input
          type="number"
          min="0.01"
          step="0.01"
          className="w-20 h-7 text-right"
          value={item.quantity}
          onChange={(e) => handleQuantityChange(e.target.value)}
        />
      </td>
      <td className="py-2 px-3">
        <div className="flex items-center gap-1">
          <Input
            type="number"
            min="0"
            step="0.01"
            className="w-16 h-7 text-right"
            value={item.discount}
            onChange={(e) => handleDiscountChange(e.target.value)}
          />
          <Select value={item.discountType} onValueChange={handleDiscountTypeChange}>
            <SelectTrigger className="w-14 h-7 text-xs">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="amount">₹</SelectItem>
              <SelectItem value="percent">%</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </td>
      <td className="py-2 px-3 text-right font-medium">
        ₹{item.amount.toFixed(2)}
      </td>
      <td className="py-2 px-3">
        <Button
          variant="ghost"
          size="icon"
          className="h-7 w-7 text-destructive"
          onClick={() => onRemove(item.id)}
        >
          <Trash2 className="h-4 w-4" />
        </Button>
      </td>
    </tr>
  );
}
