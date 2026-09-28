import { ArrowLeft, Search, ShoppingBag } from "lucide-react";
import React, { useEffect, useMemo, useState } from "react";
import { Link } from "wouter";
import ProductCard from "@/components/ProductCard";
import { filterCraftPieces } from "@/lib/discovery";
import { productFromCatalog, products, type CatalogProduct, type Product } from "@/lib/products";
import { addToLocalCart } from "@/lib/session";

export default function Products() {
  const [catalog, setCatalog] = useState<Product[]>(products);
  const [query, setQuery] = useState("");
  const [craft, setCraft] = useState("All crafts");
  const [message, setMessage] = useState("");
  useEffect(() => { void fetch("/api/products/catalog").then((response) => response.ok ? response.json() : Promise.reject()).then((items: CatalogProduct[]) => { if (items.length) setCatalog(items.map(productFromCatalog)); }).catch(() => undefined); }, []);
  const crafts = useMemo(() => ["All crafts", ...Array.from(new Set(catalog.map((product) => product.craft)))], [catalog]);
  const visible = useMemo(() => filterCraftPieces(catalog, query, craft), [catalog, query, craft]);
  const add = (product: Product) => { addToLocalCart(product.slug); setMessage(`${product.name} added to your basket.`); };
  return <main className="min-h-screen bg-[#f7efe2] text-[#3d2c27]"><header className="border-b border-[#3d2c27]/10 bg-[#fffaf2] px-5 py-5 lg:px-10"><div className="mx-auto flex max-w-7xl items-center justify-between"><Link href="/" className="font-display text-xl font-bold">Koodai &amp; Craft</Link><div className="flex items-center gap-4"><Link href="/cart" className="flex items-center gap-2 text-sm font-bold"><ShoppingBag size={16} /> Basket</Link><Link href="/" className="flex items-center gap-2 text-sm font-bold"><ArrowLeft size={16} /> Back home</Link></div></div></header><section className="mx-auto max-w-7xl px-5 pb-10 pt-16 lg:px-10"><p className="eyebrow">the full collection</p><h1 className="section-title mt-3 max-w-3xl">Objects with a little more story.</h1><p className="mt-5 max-w-xl text-lg leading-8 text-[#70594e]">Browse small-batch pieces made in rural studios across South India. New artisan uploads appear here automatically.</p><div className="mt-10 flex flex-col gap-4 rounded-[1.25rem] border-2 border-[#3d2c27]/15 bg-[#fffaf2] p-4 sm:flex-row sm:items-center"><label className="flex flex-1 items-center gap-3" htmlFor="products-search"><Search size={18} className="text-[#277c78]" /><span className="sr-only">Search products</span><input id="products-search" value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search by product, place, or craft" className="w-full bg-transparent text-sm font-bold outline-none placeholder:font-normal placeholder:text-[#9b8175]" /></label><div className="flex gap-2 overflow-x-auto">{crafts.map((item) => <button key={item} type="button" onClick={() => setCraft(item)} className={`whitespace-nowrap rounded-full border px-3 py-1.5 text-xs font-bold ${craft === item ? "border-[#3d2c27] bg-[#3d2c27] text-[#fffaf2]" : "border-[#3d2c27]/20"}`}>{item}</button>)}</div></div>{message && <p role="status" className="mt-4 flex items-center gap-2 text-sm font-bold text-[#277c78]"><ShoppingBag size={15} /> {message}</p>}</section><section className="mx-auto grid max-w-7xl gap-6 px-5 pb-24 sm:grid-cols-2 lg:grid-cols-3 lg:px-10">{visible.map((product) => <ProductCard key={product.id} product={product} onAdd={add} />)}{visible.length === 0 && <div className="col-span-full rounded-[1.5rem] border-2 border-dashed border-[#3d2c27]/25 bg-[#fffaf2] p-12 text-center"><h2 className="font-display text-3xl font-bold">No handmade pieces found</h2><p className="mt-2 text-sm text-[#80665a]">Try another craft or search term.</p></div>}</section></main>;
}
