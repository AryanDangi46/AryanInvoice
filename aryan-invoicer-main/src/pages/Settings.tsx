import { useState } from 'react';
import { Navigation } from '@/components/Navigation';
import { useBusinessSettings } from '@/hooks/useBusinessSettings';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Save, RotateCcw, Building2, Upload, X } from 'lucide-react';
import { toast } from 'sonner';

export default function Settings() {
  const { settings, updateSettings, resetSettings } = useBusinessSettings();
  const [name, setName] = useState(settings.name);
  const [tagline, setTagline] = useState(settings.tagline);
  const [address, setAddress] = useState(settings.address);
  const [mobile, setMobile] = useState(settings.mobile);
  const [logo, setLogo] = useState<string | null>(settings.logo);

  const handleSave = () => {
    updateSettings({
      name: name.trim(),
      tagline: tagline.trim(),
      address: address.trim(),
      mobile: mobile.trim(),
      logo,
    });
    toast.success('Business settings saved successfully');
  };

  const handleReset = () => {
    resetSettings();
    setName('Aryan Agriculture Hardware & Electricals');
    setTagline('Agriculture • Hardware • Electricals');
    setAddress('Village Road, Near Bus Stand, District Center');
    setMobile('+91 98765 43210');
    setLogo(null);
    toast.info('Settings reset to defaults');
  };

  const handleLogoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      if (file.size > 500000) {
        toast.error('Logo must be less than 500KB');
        return;
      }
      const reader = new FileReader();
      reader.onloadend = () => {
        setLogo(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleRemoveLogo = () => {
    setLogo(null);
  };

  return (
    <div className="min-h-screen bg-muted/30">
      <Navigation />
      <main className="container py-6">
        <div className="mb-6">
          <h2 className="text-xl font-semibold flex items-center gap-2">
            <Building2 className="h-5 w-5" />
            Business Settings
          </h2>
          <p className="text-sm text-muted-foreground">
            Customize your business details that appear on invoices
          </p>
        </div>

        <div className="grid gap-6 lg:grid-cols-2">
          {/* Business Details Form */}
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Business Details</CardTitle>
              <CardDescription>
                These details will appear on all your invoices
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="name">Business Name</Label>
                <Input
                  id="name"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Enter business name"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="tagline">Tagline (Optional)</Label>
                <Input
                  id="tagline"
                  value={tagline}
                  onChange={(e) => setTagline(e.target.value)}
                  placeholder="e.g., Agriculture • Hardware • Electricals"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="address">Address</Label>
                <Textarea
                  id="address"
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  placeholder="Enter business address"
                  rows={2}
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="mobile">Mobile Number</Label>
                <Input
                  id="mobile"
                  value={mobile}
                  onChange={(e) => setMobile(e.target.value)}
                  placeholder="+91 98765 43210"
                />
              </div>

              <div className="space-y-2">
                <Label>Business Logo (Optional)</Label>
                {logo ? (
                  <div className="flex items-center gap-4">
                    <img src={logo} alt="Business Logo" className="h-16 w-16 object-contain border rounded" />
                    <Button variant="outline" size="sm" onClick={handleRemoveLogo}>
                      <X className="h-4 w-4 mr-1" />
                      Remove
                    </Button>
                  </div>
                ) : (
                  <div className="flex items-center gap-2">
                    <Input
                      id="logo"
                      type="file"
                      accept="image/*"
                      onChange={handleLogoUpload}
                      className="hidden"
                    />
                    <Button variant="outline" asChild>
                      <label htmlFor="logo" className="cursor-pointer">
                        <Upload className="h-4 w-4 mr-2" />
                        Upload Logo
                      </label>
                    </Button>
                    <span className="text-xs text-muted-foreground">Max 500KB</span>
                  </div>
                )}
              </div>

              <div className="flex gap-2 pt-4">
                <Button onClick={handleSave} className="flex-1">
                  <Save className="h-4 w-4 mr-2" />
                  Save Settings
                </Button>
                <Button variant="outline" onClick={handleReset}>
                  <RotateCcw className="h-4 w-4 mr-2" />
                  Reset
                </Button>
              </div>
            </CardContent>
          </Card>

          {/* Preview */}
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Invoice Preview</CardTitle>
              <CardDescription>
                How your business details will appear on invoices
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="border rounded-lg p-6 bg-background">
                <div className="text-center">
                  {logo && (
                    <img src={logo} alt="Logo" className="h-12 mx-auto mb-2 object-contain" />
                  )}
                  <h3 className="text-base font-bold text-primary">{name || 'Business Name'}</h3>
                  {tagline && (
                    <p className="text-xs text-muted-foreground mt-0.5">{tagline}</p>
                  )}
                  <p className="text-xs text-muted-foreground mt-1">
                    {address || 'Address'} | Mobile: {mobile || 'Mobile'}
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </main>
    </div>
  );
}
