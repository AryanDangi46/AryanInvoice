import { Invoice } from '@/types/invoice';
import { useBusinessSettings } from '@/hooks/useBusinessSettings';

interface InvoiceDocumentProps {
  invoice: Invoice;
}

export function InvoiceDocument({ invoice }: InvoiceDocumentProps) {
  const { settings } = useBusinessSettings();

  return (
    <div className="invoice-container bg-card p-6 max-w-[210mm] mx-auto border shadow-sm">
      {/* Header */}
      <div className="text-center border-b pb-3 mb-3">
        {settings.logo && (
          <img src={settings.logo} alt="Logo" className="h-10 mx-auto mb-1 object-contain" />
        )}
        <h1 className="business-name text-primary mb-0.5">
          {settings.name}
        </h1>
        {settings.tagline && (
          <p className="business-tagline text-muted-foreground mb-1">
            {settings.tagline}
          </p>
        )}
        <p className="header-info text-muted-foreground">
          {settings.address} | Mobile: {settings.mobile}
        </p>
      </div>

      {/* Invoice Title */}
      <div className="text-center mb-3">
        <h2 className="invoice-title font-semibold uppercase tracking-wider">Tax Invoice</h2>
      </div>

      {/* Invoice Info - Tabular Two Column Layout */}
      <table className="w-full mb-4 text-sm">
        <tbody>
          <tr>
            <td className="w-1/2 align-top pr-4">
              <table className="w-full">
                <tbody>
                  <tr>
                    <td className="text-muted-foreground py-1 w-28">Invoice No:</td>
                    <td className="font-medium py-1">{invoice.invoiceNumber}</td>
                  </tr>
                  <tr>
                    <td className="text-muted-foreground py-1">Date:</td>
                    <td className="py-1">{new Date(invoice.invoiceDate).toLocaleDateString('en-IN')}</td>
                  </tr>
                </tbody>
              </table>
            </td>
            <td className="w-1/2 align-top pl-4">
              <table className="w-full">
                <tbody>
                  <tr>
                    <td className="text-muted-foreground py-1 w-28">Customer:</td>
                    <td className="font-medium py-1">{invoice.customerName}</td>
                  </tr>
                  <tr>
                    <td className="text-muted-foreground py-1">Mobile:</td>
                    <td className="py-1">{invoice.customerMobile || '-'}</td>
                  </tr>
                </tbody>
              </table>
            </td>
          </tr>
        </tbody>
      </table>

      {/* Items Table */}
      <table className="items-table w-full mb-4">
        <thead>
          <tr className="border-y bg-muted/50">
            <th className="py-1.5 px-2 text-left font-semibold w-8">#</th>
            <th className="py-1.5 px-2 text-left font-semibold">Item Description</th>
            <th className="py-1.5 px-2 text-right font-semibold w-20">Unit Price (₹)</th>
            <th className="py-1.5 px-2 text-right font-semibold w-12">Qty</th>
            <th className="py-1.5 px-2 text-right font-semibold w-20">Discount</th>
            <th className="py-1.5 px-2 text-right font-semibold w-24">Amount (₹)</th>
          </tr>
        </thead>
        <tbody>
          {invoice.items.map((item, index) => {
            const discountDisplay = item.discountType === 'percent' 
              ? `${item.discount}%` 
              : `₹${item.discount.toFixed(2)}`;
            return (
              <tr key={item.id} className="border-b border-muted">
                <td className="py-1.5 px-2">{index + 1}</td>
                <td className="py-1.5 px-2">
                  {item.itemName} {item.brand && `(${item.brand})`}
                </td>
                <td className="py-1.5 px-2 text-right">₹{item.rate.toFixed(2)}</td>
                <td className="py-1.5 px-2 text-right">{item.quantity}</td>
                <td className="py-1.5 px-2 text-right">{item.discount > 0 ? discountDisplay : '-'}</td>
                <td className="py-1.5 px-2 text-right">₹{item.amount.toFixed(2)}</td>
              </tr>
            );
          })}
          {/* Empty rows for minimum height */}
          {invoice.items.length < 5 &&
            Array.from({ length: 5 - invoice.items.length }).map((_, i) => (
              <tr key={`empty-${i}`} className="border-b border-muted">
                <td className="py-1.5 px-2">&nbsp;</td>
                <td className="py-1.5 px-2"></td>
                <td className="py-1.5 px-2"></td>
                <td className="py-1.5 px-2"></td>
                <td className="py-1.5 px-2"></td>
                <td className="py-1.5 px-2"></td>
              </tr>
            ))}
        </tbody>
      </table>

      {/* Totals Table */}
      <div className="flex justify-end mb-3">
        <table className="total-table w-72">
          <tbody>
            <tr>
              <td className="py-1 px-2 text-right text-muted-foreground">Subtotal:</td>
              <td className="py-1 px-2 text-right">₹{invoice.subtotal.toFixed(2)}</td>
            </tr>
            {(invoice.totalItemDiscount ?? 0) > 0 && (
              <tr>
                <td className="py-1 px-2 text-right text-muted-foreground">Item Discounts:</td>
                <td className="py-1 px-2 text-right text-destructive">-₹{(invoice.totalItemDiscount ?? 0).toFixed(2)}</td>
              </tr>
            )}
            {(invoice.overallDiscount ?? 0) > 0 && (
              <tr>
                <td className="py-1 px-2 text-right text-muted-foreground">
                  Overall Discount {invoice.overallDiscountType === 'percent' ? `(${invoice.overallDiscount}%)` : ''}:
                </td>
                <td className="py-1 px-2 text-right text-destructive">
                  -₹{(invoice.overallDiscountType === 'percent' 
                    ? ((invoice.subtotal - (invoice.totalItemDiscount ?? 0)) * invoice.overallDiscount / 100) 
                    : invoice.overallDiscount).toFixed(2)}
                </td>
              </tr>
            )}
            {invoice.totalDiscount > 0 && (
              <tr>
                <td className="py-1 px-2 text-right text-muted-foreground font-medium">Total Discount:</td>
                <td className="py-1 px-2 text-right text-destructive font-medium">-₹{invoice.totalDiscount.toFixed(2)}</td>
              </tr>
            )}
            <tr className="grand-total border-t">
              <td className="py-1.5 px-2 text-right font-semibold">Grand Total:</td>
              <td className="py-1.5 px-2 text-right font-semibold">₹{invoice.grandTotal.toFixed(2)}</td>
            </tr>
          </tbody>
        </table>
      </div>

      {/* Amount in Words */}
      <div className="amount-words border-y py-2 mb-4">
        <span className="text-muted-foreground">Amount in Words: </span>
        <span className="font-medium">{invoice.amountInWords}</span>
      </div>

      {/* Footer */}
      <div className="footer flex justify-between items-end pt-8">
        <div className="text-muted-foreground">
          <p>Thank you for your business!</p>
        </div>
        <div className="text-center">
          <div className="border-t border-foreground w-32 mb-1"></div>
          <p className="font-medium">Authorized Signatory</p>
          <p className="text-muted-foreground">
            For {settings.name}
          </p>
        </div>
      </div>
    </div>
  );
}
