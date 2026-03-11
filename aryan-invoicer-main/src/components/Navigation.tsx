import { Link, useLocation } from 'react-router-dom';
import { FileText, Package, Plus, Settings } from 'lucide-react';
import { cn } from '@/lib/utils';

const navItems = [
  { path: '/', label: 'Invoices', icon: FileText },
  { path: '/create', label: 'New Invoice', icon: Plus },
  { path: '/items', label: 'Item Database', icon: Package },
  { path: '/settings', label: 'Settings', icon: Settings },
];

export function Navigation() {
  const location = useLocation();

  return (
    <nav className="no-print border-b bg-card">
      <div className="container flex items-center justify-between py-3">
        <div>
          <h1 className="text-lg font-bold text-primary">Aryan Agriculture</h1>
          <p className="text-xs text-muted-foreground">Hardware & Electricals</p>
        </div>
        <div className="flex gap-1">
          {navItems.map(({ path, label, icon: Icon }) => (
            <Link
              key={path}
              to={path}
              className={cn(
                'flex items-center gap-1.5 px-3 py-2 text-sm rounded-md transition-colors',
                location.pathname === path
                  ? 'bg-primary text-primary-foreground'
                  : 'text-muted-foreground hover:bg-accent hover:text-accent-foreground'
              )}
            >
              <Icon className="h-4 w-4" />
              {label}
            </Link>
          ))}
        </div>
      </div>
    </nav>
  );
}
