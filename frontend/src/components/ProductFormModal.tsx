import { useState, useEffect } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Checkbox } from '@/components/ui/checkbox';
import { Loader2 } from 'lucide-react';
import { Product, ProductCategory, FragranceType } from '../backend';
import { useCreateProduct, useUpdateProduct } from '../hooks/useQueries';
import { toast } from 'sonner';

interface ProductFormModalProps {
  open: boolean;
  onClose: () => void;
  mode: 'create' | 'edit';
  product?: Product;
}

const defaultForm = {
  name: '',
  category: ProductCategory.eauDeParfum,
  fragranceType: FragranceType.fresh,
  longevity: '',
  usageTags: '',
  topNotes: '',
  heartNotes: '',
  baseNotes: '',
  price: '',
  stock: '',
  isLimitedEdition: false,
  isFeaturedCollection: false,
};

export default function ProductFormModal({ open, onClose, mode, product }: ProductFormModalProps) {
  const [form, setForm] = useState(defaultForm);
  const createProduct = useCreateProduct();
  const updateProduct = useUpdateProduct();

  useEffect(() => {
    if (mode === 'edit' && product) {
      setForm({
        name: product.name,
        category: product.category,
        fragranceType: product.fragranceType,
        longevity: product.longevity,
        usageTags: product.usageTags.join(', '),
        topNotes: product.topNotes.join(', '),
        heartNotes: product.heartNotes.join(', '),
        baseNotes: product.baseNotes.join(', '),
        price: (Number(product.price) / 100).toString(),
        stock: product.stock.toString(),
        isLimitedEdition: product.isLimitedEdition,
        isFeaturedCollection: product.isFeaturedCollection,
      });
    } else {
      setForm(defaultForm);
    }
  }, [mode, product, open]);

  const parseArray = (str: string) => str.split(',').map(s => s.trim()).filter(Boolean);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const priceInPaise = BigInt(Math.round(parseFloat(form.price) * 100));
    const stockNum = BigInt(parseInt(form.stock));

    try {
      if (mode === 'create') {
        await createProduct.mutateAsync({
          name: form.name,
          category: form.category,
          fragranceType: form.fragranceType,
          longevity: form.longevity,
          usageTags: parseArray(form.usageTags),
          topNotes: parseArray(form.topNotes),
          heartNotes: parseArray(form.heartNotes),
          baseNotes: parseArray(form.baseNotes),
          price: priceInPaise,
          stock: stockNum,
          isLimitedEdition: form.isLimitedEdition,
          isFeaturedCollection: form.isFeaturedCollection,
        });
        toast.success('Product created successfully!');
      } else if (product) {
        await updateProduct.mutateAsync({
          productId: product.id,
          update: {
            name: form.name,
            category: form.category,
            fragranceType: form.fragranceType,
            longevity: form.longevity,
            usageTags: parseArray(form.usageTags),
            topNotes: parseArray(form.topNotes),
            heartNotes: parseArray(form.heartNotes),
            baseNotes: parseArray(form.baseNotes),
            price: priceInPaise,
            stock: stockNum,
            isLimitedEdition: form.isLimitedEdition,
            isFeaturedCollection: form.isFeaturedCollection,
          },
        });
        toast.success('Product updated successfully!');
      }
      onClose();
    } catch (err: unknown) {
      const error = err as Error;
      toast.error(error?.message || 'Operation failed');
    }
  };

  const isPending = createProduct.isPending || updateProduct.isPending;

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="bg-luxury-surface border border-gold-subtle max-w-sm mx-4 max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="font-playfair text-lg text-foreground">
            {mode === 'create' ? 'Add New Product' : 'Edit Product'}
          </DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-3 mt-2">
          <div>
            <Label className="text-gold-light text-xs">Name</Label>
            <Input value={form.name} onChange={e => setForm(f => ({ ...f, name: e.target.value }))}
              className="mt-1 bg-luxury-black border-gold-subtle text-foreground text-sm" required />
          </div>
          <div className="grid grid-cols-2 gap-2">
            <div>
              <Label className="text-gold-light text-xs">Category</Label>
              <Select value={form.category} onValueChange={v => setForm(f => ({ ...f, category: v as ProductCategory }))}>
                <SelectTrigger className="mt-1 bg-luxury-black border-gold-subtle text-foreground text-xs h-9">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent className="bg-luxury-surface border-gold-subtle">
                  {Object.values(ProductCategory).map(c => (
                    <SelectItem key={c} value={c} className="text-foreground text-xs">{c}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label className="text-gold-light text-xs">Fragrance Type</Label>
              <Select value={form.fragranceType} onValueChange={v => setForm(f => ({ ...f, fragranceType: v as FragranceType }))}>
                <SelectTrigger className="mt-1 bg-luxury-black border-gold-subtle text-foreground text-xs h-9">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent className="bg-luxury-surface border-gold-subtle">
                  {Object.values(FragranceType).map(t => (
                    <SelectItem key={t} value={t} className="text-foreground text-xs">{t}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>
          <div>
            <Label className="text-gold-light text-xs">Longevity</Label>
            <Input value={form.longevity} onChange={e => setForm(f => ({ ...f, longevity: e.target.value }))}
              placeholder="e.g. 6-8 hours"
              className="mt-1 bg-luxury-black border-gold-subtle text-foreground text-sm" />
          </div>
          <div className="grid grid-cols-2 gap-2">
            <div>
              <Label className="text-gold-light text-xs">Price (₹)</Label>
              <Input type="number" value={form.price} onChange={e => setForm(f => ({ ...f, price: e.target.value }))}
                placeholder="999"
                className="mt-1 bg-luxury-black border-gold-subtle text-foreground text-sm" required />
            </div>
            <div>
              <Label className="text-gold-light text-xs">Stock</Label>
              <Input type="number" value={form.stock} onChange={e => setForm(f => ({ ...f, stock: e.target.value }))}
                placeholder="50"
                className="mt-1 bg-luxury-black border-gold-subtle text-foreground text-sm" required />
            </div>
          </div>
          <div>
            <Label className="text-gold-light text-xs">Top Notes (comma-separated)</Label>
            <Input value={form.topNotes} onChange={e => setForm(f => ({ ...f, topNotes: e.target.value }))}
              placeholder="bergamot, lemon"
              className="mt-1 bg-luxury-black border-gold-subtle text-foreground text-sm" />
          </div>
          <div>
            <Label className="text-gold-light text-xs">Heart Notes (comma-separated)</Label>
            <Input value={form.heartNotes} onChange={e => setForm(f => ({ ...f, heartNotes: e.target.value }))}
              placeholder="rose, jasmine"
              className="mt-1 bg-luxury-black border-gold-subtle text-foreground text-sm" />
          </div>
          <div>
            <Label className="text-gold-light text-xs">Base Notes (comma-separated)</Label>
            <Input value={form.baseNotes} onChange={e => setForm(f => ({ ...f, baseNotes: e.target.value }))}
              placeholder="sandalwood, musk"
              className="mt-1 bg-luxury-black border-gold-subtle text-foreground text-sm" />
          </div>
          <div>
            <Label className="text-gold-light text-xs">Usage Tags (comma-separated)</Label>
            <Input value={form.usageTags} onChange={e => setForm(f => ({ ...f, usageTags: e.target.value }))}
              placeholder="daily, evening"
              className="mt-1 bg-luxury-black border-gold-subtle text-foreground text-sm" />
          </div>
          <div className="flex gap-4">
            <label className="flex items-center gap-2 cursor-pointer">
              <Checkbox
                checked={form.isLimitedEdition}
                onCheckedChange={v => setForm(f => ({ ...f, isLimitedEdition: !!v }))}
                className="border-gold-subtle data-[state=checked]:bg-gold data-[state=checked]:border-gold"
              />
              <span className="text-xs text-gold-light font-inter">Limited Edition</span>
            </label>
            <label className="flex items-center gap-2 cursor-pointer">
              <Checkbox
                checked={form.isFeaturedCollection}
                onCheckedChange={v => setForm(f => ({ ...f, isFeaturedCollection: !!v }))}
                className="border-gold-subtle data-[state=checked]:bg-gold data-[state=checked]:border-gold"
              />
              <span className="text-xs text-gold-light font-inter">Featured</span>
            </label>
          </div>
          <button type="submit" disabled={isPending}
            className="btn-gold w-full py-2.5 rounded font-inter font-semibold flex items-center justify-center gap-2">
            {isPending && <Loader2 size={14} className="animate-spin" />}
            {mode === 'create' ? 'Create Product' : 'Update Product'}
          </button>
        </form>
      </DialogContent>
    </Dialog>
  );
}
