import { Heart, ShoppingBag } from "lucide-react";
import { useState, type MouseEvent } from "react";
import { Link } from "wouter";
import { imageForProduct, type Product } from "@/lib/products";
import { getSavedPieces, toggleSavedPiece } from "@/lib/session";

export default function ProductCard({ product, onAdd }: { product: Product; onAdd?: (product: Product) => void }) {
  const [saved, setSaved] = useState(() => getSavedPieces().includes(product.slug));
  const save = (event: MouseEvent) => { event.preventDefault(); event.stopPropagation(); setSaved(toggleSavedPiece(product.slug).includes(product.slug)); };
  return <article className="product-card group overflow-hidden rounded-[1.5rem] border border-[#3d2c27]/10 bg-[#fffaf2]"><Link href={`/products/${product.slug}`} className="block"><div className="product-image-frame"><img src={imageForProduct(product)} alt={product.alt} className="product-image" loading="lazy" /><span className="product-craft-tag">{product.craft}</span><button type="button" className={`product-save ${saved ? "bg-[#f1c85c]" : ""}`} aria-label={`${saved ? "Remove" : "Save"} ${product.name}`} aria-pressed={saved} onClick={save}><Heart size={17} fill={saved ? "currentColor" : "none"} /></button></div><div className="p-5"><div className="flex items-start justify-between gap-3"><div><h3 className="font-display text-2xl font-bold text-[#3d2c27]">{product.name}</h3><p className="mt-1 text-sm text-[#80665a]">{product.detail}</p></div><strong className="whitespace-nowrap pt-1 text-sm text-[#3d2c27]">₹ {product.price.toLocaleString("en-IN")}</strong></div><p className="mt-4 text-xs font-bold uppercase tracking-[.16em] text-[#9b8175]">{product.location}</p></div></Link>{onAdd && <button type="button" className="mx-5 mb-5 flex items-center gap-2 rounded-full bg-[#277c78] px-4 py-2 text-sm font-bold text-white transition hover:bg-[#206b68]" onClick={() => onAdd(product)}><ShoppingBag size={15} /> Add to cart</button>}</article>;
}
