export type Product = {
  id: string;
  slug: string;
  name: string;
  detail: string;
  description: string;
  craft: string;
  location: string;
  price: number;
  stock: number;
  artisan: string;
  artisanSlug: string;
  imageUrl?: string;
  imageId?: number;
  alt: string;
};

export const fallbackProductImage = "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 800 600'%3E%3Crect width='800' height='600' fill='%23f3e6d4'/%3E%3Ccircle cx='400' cy='270' r='150' fill='%23277c78' opacity='.18'/%3E%3Cpath d='M275 380c60-120 190-120 250 0' fill='none' stroke='%233d2c27' stroke-width='18' stroke-linecap='round'/%3E%3Cpath d='M300 350c0-90 200-90 200 0' fill='none' stroke='%23da6e5f' stroke-width='18'/%3E%3Ctext x='400' y='490' text-anchor='middle' font-family='Georgia' font-size='28' fill='%233d2c27'%3EHandmade with care%3C/text%3E%3C/svg%3E";

export const products: Product[] = [
  {
    id: "palm-leaf-market-basket", slug: "palm-leaf-market-basket", name: "Palm-leaf market basket", detail: "Hand-braided carry basket", description: "A sturdy everyday basket woven from naturally fallen palm leaves and finished by hand in Jackie Chan's Karaikudi studio.", craft: "Weaving", location: "Karaikudi, Tamil Nadu", price: 800, stock: 12, artisan: "Jackie Chan Palm Works", artisanSlug: "meena-weaves", imageUrl: "/manus-storage/palm-leaf-market-basket_6a087cd3.jpg", alt: "Hand-braided natural palm-leaf market basket on a cream studio background",
  },
  {
    id: "tabletop-bread-tray", slug: "tabletop-bread-tray", name: "Tabletop bread tray", detail: "Soft-edged woven tray", description: "A low, warm-toned tray for bread, fruit, or the small rituals that make a table feel like home.", craft: "Weaving", location: "Karaikudi, Tamil Nadu", price: 800, stock: 8, artisan: "Jackie Chan Palm Works", artisanSlug: "meena-weaves", imageUrl: "/manus-storage/tabletop-bread-tray_c8ac6890.jpg", alt: "Low oval handwoven palm-leaf tabletop bread tray",
  },
  {
    id: "everyday-storage-bowl", slug: "everyday-storage-bowl", name: "Everyday storage bowl", detail: "Compact palm-leaf vessel", description: "A small, flexible vessel for keys, spices, or anything that deserves a beautiful place to land.", craft: "Weaving", location: "Karaikudi, Tamil Nadu", price: 720, stock: 15, artisan: "Jackie Chan Palm Works", artisanSlug: "meena-weaves", imageUrl: "/manus-storage/everyday-storage-bowl_003a319e.jpg", alt: "Compact rounded palm-leaf storage bowl with natural fiber texture",
  },
  {
    id: "indigo-clay-tumbler", slug: "indigo-clay-tumbler", name: "Indigo clay tumbler", detail: "Wheel-thrown ceramic cup", description: "A quietly irregular tumbler shaped on the wheel and finished with a deep indigo glaze by a small-batch pottery studio.", craft: "Pottery", location: "Manamadurai, Tamil Nadu", price: 680, stock: 20, artisan: "Manamadurai Clay Studio", artisanSlug: "meena-weaves", imageUrl: "/manus-storage/indigo-clay-tumbler_1f294d1e.jpg", alt: "Handmade indigo blue clay tumbler with matte glaze",
  },
  {
    id: "kalamkari-wall-hanging", slug: "kalamkari-wall-hanging", name: "Kalamkari wall hanging", detail: "Natural-dye hand-painted textile", description: "A hand-painted cotton textile carrying a restrained folk motif in natural dyes, made to bring a little story to a quiet wall.", craft: "Textiles", location: "Srikalahasti, Andhra Pradesh", price: 800, stock: 5, artisan: "Srikalahasti Kalamkari House", artisanSlug: "meena-weaves", imageUrl: "/manus-storage/kalamkari-wall-hanging_70a3b3c5.jpg", alt: "Hand-painted Kalamkari textile wall hanging in earthy natural dyes",
  },
  {
    id: "terracotta-diya-set", slug: "terracotta-diya-set", name: "Terracotta diya set", detail: "Hand-shaped festival lamps", description: "A set of six small terracotta lamps shaped by hand and fired in a village kiln for warm evenings and celebrations.", craft: "Pottery", location: "Manamadurai, Tamil Nadu", price: 360, stock: 24, artisan: "Manamadurai Clay Studio", artisanSlug: "meena-weaves", alt: "Handmade terracotta diya oil lamps",
  },
  {
    id: "bamboo-lattice-lamp", slug: "bamboo-lattice-lamp", name: "Bamboo lattice lamp", detail: "Hand-split bamboo shade", description: "A lightweight bamboo shade woven into a quiet lattice that brings a soft, natural glow to a reading corner.", craft: "Bamboo craft", location: "Assam, India", price: 780, stock: 7, artisan: "Brahmaputra Bamboo Collective", artisanSlug: "meena-weaves", alt: "Handwoven bamboo lattice lamp shade",
  },
  {
    id: "palm-leaf-hand-fan", slug: "palm-leaf-hand-fan", name: "Palm-leaf hand fan", detail: "Everyday woven cooling fan", description: "A practical hand fan braided from dried palm leaves, finished with a smooth natural-wood handle.", craft: "Weaving", location: "Karaikudi, Tamil Nadu", price: 240, stock: 30, artisan: "Jackie Chan Palm Works", artisanSlug: "meena-weaves", alt: "Handwoven palm-leaf hand fan",
  },
  {
    id: "terracotta-planter", slug: "terracotta-planter", name: "Terracotta herb planter", detail: "Small breathable clay pot", description: "A simple breathable planter for tulsi, herbs, or a windowsill cutting, with a softly uneven handmade rim.", craft: "Pottery", location: "Khurja, Uttar Pradesh", price: 420, stock: 18, artisan: "Khurja Village Pottery", artisanSlug: "meena-weaves", alt: "Small handmade terracotta herb planter",
  },
  {
    id: "cotton-loom-scarf", slug: "cotton-loom-scarf", name: "Cotton loom scarf", detail: "Soft handloom everyday wrap", description: "A light cotton scarf woven on a traditional handloom with an easy drape for everyday wear.", craft: "Handloom", location: "Erode, Tamil Nadu", price: 690, stock: 11, artisan: "Erode Handloom Circle", artisanSlug: "meena-weaves", alt: "Handloom cotton scarf in earthy colors",
  },
  {
    id: "wooden-spice-box", slug: "wooden-spice-box", name: "Wooden spice box", detail: "Six-compartment kitchen box", description: "A compact neem-wood spice box with six sections, sanded smooth and finished with food-safe oil.", craft: "Woodcraft", location: "Saharanpur, Uttar Pradesh", price: 760, stock: 9, artisan: "Saharanpur Woodcraft", artisanSlug: "meena-weaves", alt: "Handmade wooden spice box with compartments",
  },
];

export function getProduct(slug: string) {
  return products.find((product) => product.slug === slug);
}

export function imageForProduct(product: Pick<Product, "imageUrl">) {
  return product.imageUrl || fallbackProductImage;
}

export type CatalogProduct = {
  id: number;
  slug: string;
  nameEn: string;
  descriptionEn?: string | null;
  price: string | number;
  stockQuantity: number;
  artisanId?: number;
  image?: { fileUrl: string; altText?: string | null } | null;
};

export function productFromCatalog(product: CatalogProduct): Product {
  return {
    id: String(product.id),
    slug: product.slug,
    name: product.nameEn,
    detail: product.descriptionEn || "Handmade rural craft",
    description: product.descriptionEn || "A thoughtful handmade piece from a rural artisan studio.",
    craft: "Handmade",
    location: "Rural India",
    price: Number(product.price),
    stock: product.stockQuantity,
    artisan: "Rural artisan",
    artisanSlug: "meena-weaves",
    imageUrl: product.image?.fileUrl,
    alt: product.image?.altText || `${product.nameEn} handmade craft`,
  };
}
