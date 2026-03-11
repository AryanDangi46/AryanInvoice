import { useParams, useNavigate } from 'react-router-dom';
import { useInvoices } from '@/hooks/useInvoices';
import { InvoiceDocument } from '@/components/invoice/InvoiceDocument';
import { Button } from '@/components/ui/button';
import { ArrowLeft, Printer, Download } from 'lucide-react';

export default function InvoicePreview() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { getInvoice } = useInvoices();

  const invoice = id ? getInvoice(id) : null;

  const handlePrint = () => {
    window.print();
  };

  if (!invoice) {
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
      {/* Action Bar */}
      <div className="no-print bg-card border-b sticky top-0 z-10">
        <div className="container flex items-center justify-between py-3">
          <Button variant="ghost" onClick={() => navigate('/')}>
            <ArrowLeft className="h-4 w-4 mr-2" />
            Back
          </Button>
          <div className="flex gap-2">
            <Button variant="outline" onClick={handlePrint}>
              <Printer className="h-4 w-4 mr-2" />
              Print
            </Button>
            <Button onClick={handlePrint}>
              <Download className="h-4 w-4 mr-2" />
              Save as PDF
            </Button>
          </div>
        </div>
      </div>

      {/* Invoice Preview */}
      <div className="container py-6">
        <InvoiceDocument invoice={invoice} />
      </div>
    </div>
  );
}
