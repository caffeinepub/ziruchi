import { ProductCategory } from '../backend';

export function getProductImage(category: ProductCategory): string {
  switch (category) {
    case ProductCategory.eauDeParfum:
      return '/assets/generated/product-edp.dim_600x600.png';
    case ProductCategory.eauDeToilette:
      return '/assets/generated/product-edt.dim_600x600.png';
    case ProductCategory.luxuryAttar:
      return '/assets/generated/product-attar.dim_600x600.png';
    case ProductCategory.bodyMist:
      return '/assets/generated/product-bodymist.dim_600x600.png';
    case ProductCategory.comboPack:
      return '/assets/generated/product-combo.dim_600x600.png';
    default:
      return '/assets/generated/product-edp.dim_600x600.png';
  }
}

export function getCategoryLabel(category: ProductCategory): string {
  switch (category) {
    case ProductCategory.eauDeParfum: return 'Eau de Parfum';
    case ProductCategory.eauDeToilette: return 'Eau de Toilette';
    case ProductCategory.luxuryAttar: return 'Luxury Attar';
    case ProductCategory.bodyMist: return 'Body Mist';
    case ProductCategory.comboPack: return 'Combo Pack';
    default: return 'Fragrance';
  }
}

export function formatPrice(paise: bigint): string {
  const rupees = Number(paise) / 100;
  return `₹${rupees.toLocaleString('en-IN')}`;
}
