import React, { useEffect, useMemo, useState } from "react";
import { ArrowRight, Check, Heart, Leaf, Menu, Search, ShieldCheck, ShoppingBag, SlidersHorizontal, Sparkles, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { messages, type Language } from "../../../shared/i18n/messages";
import { Link } from "wouter";
import { artisanProfilePath } from "@/lib/artisanProfiles";
import { filterCraftPieces } from "@/lib/discovery";
import { imageForProduct, productFromCatalog, products, type CatalogProduct, type Product } from "@/lib/products";
import { addToLocalCart } from "@/lib/session";

const pieces = products.map((product, index) => ({ ...product, color: ["coral", "teal", "mustard"][index] ?? "coral", shape: ["circle", "square", "triangle"][index] ?? "circle" }));

export default function Home() {
  const [language, setLanguage] = useState<Language>("en");
  const [menuOpen, setMenuOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [craftFilter, setCraftFilter] = useState("All crafts");
  const [catalog, setCatalog] = useState<Product[]>(products);
  const [cartMessage, setCartMessage] = useState("");
  const t = useMemo(() => messages[language], [language]);
  useEffect(() => { void fetch("/api/products/catalog").then((response) => response.ok ? response.json() : Promise.reject()).then((items: CatalogProduct[]) => { if (items.length) setCatalog(items.map(productFromCatalog)); }).catch(() => undefined); }, []);
  const livePieces = useMemo(() => catalog.map((product, index) => ({ ...product, color: ["coral", "teal", "mustard"][index] ?? "coral", shape: ["circle", "square", "triangle"][index] ?? "circle" })), [catalog]);
  const craftFilters = useMemo(() => ["All crafts", ...Array.from(new Set(livePieces.map((piece) => piece.craft)))], [livePieces]);
  const filteredPieces = useMemo(() => filterCraftPieces(livePieces, query, craftFilter), [craftFilter, livePieces, query]);

  return (
    <div className="min-h-screen overflow-hidden bg-[#f7efe2] text-[#3d2c27]">
      <div className="paper-grain" aria-hidden="true" />
      <header className="relative z-20 border-b border-[#3d2c27]/10 bg-[#fffaf2]/85 backdrop-blur-sm">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-5 py-5 lg:px-10">
          <a href="#top" className="flex items-center gap-3" aria-label={t.brand}>
            <span className="brand-mark"><span /></span>
            <span><strong className="block font-display text-xl leading-none">{t.brand}</strong><small className="mt-1 block text-[10px] font-bold uppercase tracking-[0.2em] text-[#8a6758]">rural makers / modern homes</small></span>
          </a>
          <nav className="hidden items-center gap-8 text-sm font-bold lg:flex">
            <Link href="/products" className="nav-link">{t.navigation.shop}</Link><Link href={artisanProfilePath()} className="nav-link">{t.navigation.artisans}</Link><a href="#values" className="nav-link">{t.navigation.howItWorks}</a>
          </nav>
          <div className="hidden items-center gap-3 sm:flex">
            <button className="language-switch" onClick={() => setLanguage(language === "en" ? "ta" : "en")} aria-label="Switch language">{language === "en" ? "தமிழ்" : "EN"}</button>
            <button className="icon-button" aria-label="Search" onClick={() => document.getElementById("collection-search")?.focus()}><Search size={18} /></button><button className="icon-button" aria-label="Wishlist"><Heart size={18} /></button>
            <Button className="rounded-full bg-[#3d2c27] px-5 text-[#fffaf2] hover:bg-[#5c4339]">{t.navigation.signIn}</Button>
          </div>
          <button className="icon-button lg:hidden" onClick={() => setMenuOpen(!menuOpen)} aria-label="Toggle menu">{menuOpen ? <X size={20} /> : <Menu size={20} />}</button>
        </div>
        {menuOpen && <div className="border-t border-[#3d2c27]/10 px-5 py-5 lg:hidden"><div className="flex flex-col gap-4 text-sm font-bold"><Link href="/products" onClick={() => setMenuOpen(false)}>{t.navigation.shop}</Link><Link href={artisanProfilePath()} onClick={() => setMenuOpen(false)}>{t.navigation.artisans}</Link><a href="#values" onClick={() => setMenuOpen(false)}>{t.navigation.howItWorks}</a><button onClick={() => setLanguage(language === "en" ? "ta" : "en")} className="w-fit text-left text-[#da6e5f]">{t.footer.language}: {language === "en" ? "தமிழ்" : "English"}</button></div></div>}
      </header>

      <main id="top">
        <section className="relative mx-auto grid max-w-7xl gap-12 px-5 pb-20 pt-16 lg:grid-cols-[1.02fr_.98fr] lg:px-10 lg:pb-28 lg:pt-24">
          <div className="relative z-10 flex flex-col justify-center">
            <div className="mb-6 flex items-center gap-2 text-xs font-black uppercase tracking-[0.22em] text-[#da6e5f]"><Sparkles size={15} /> {t.hero.eyebrow}</div>
            <h1 className="max-w-2xl font-display text-6xl font-black leading-[.93] tracking-[-.045em] text-[#3d2c27] sm:text-7xl lg:text-[7.2rem]">{t.hero.title}</h1>
            <p className="mt-8 max-w-lg text-lg leading-8 text-[#70594e]">{t.hero.body}</p>
            <div className="mt-9 flex flex-wrap gap-3"><Link href="/products" className="inline-flex items-center gap-2 rounded-full bg-[#277c78] px-6 py-4 text-base font-bold text-white shadow-[5px_6px_0_#1e5d5a] transition hover:bg-[#206b68]">{t.hero.primary}<ArrowRight size={18} /></Link><Link href="/login" className="inline-flex items-center rounded-full border-2 border-[#3d2c27] px-6 py-3.5 text-base font-bold transition hover:bg-[#fffaf2]">{t.hero.secondary}</Link></div>
            <div className="mt-12 flex flex-wrap gap-5 text-xs font-bold text-[#80665a]"><span className="flex items-center gap-2"><ShieldCheck size={16} className="text-[#277c78]" /> {t.labels.secure}</span><span className="flex items-center gap-2"><Leaf size={16} className="text-[#da6e5f]" /> {t.labels.bilingual}</span></div>
          </div>
          <div className="relative min-h-[430px] lg:min-h-[590px]" aria-label="Decorative craft collage">
            <div className="collage-disc disc-coral" /><div className="collage-disc disc-teal" /><div className="collage-square" /><div className="collage-triangle" /><div className="collage-card"><div className="woven-art"><span /><span /><span /><span /></div><div className="flex items-end justify-between"><div><p className="text-[10px] font-black uppercase tracking-[.2em] text-[#da6e5f]">from the coast</p><h2 className="mt-1 font-display text-3xl font-bold">The quiet<br />beauty of useful things.</h2></div><div className="rounded-full bg-[#f1c85c] p-3 text-[#3d2c27]"><Heart size={20} fill="currentColor" /></div></div></div>
            <div className="sticker sticker-top">made<br />with care</div><div className="sticker sticker-bottom">01 / 03</div>
          </div>
        </section>

        <section id="collection" className="relative bg-[#fffaf2] px-5 py-20 lg:px-10 lg:py-28"><div className="mx-auto max-w-7xl"><div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-end"><div><p className="eyebrow">{t.labels.demo}</p><h2 className="section-title">{t.sections.featured}</h2></div><p className="max-w-sm text-sm leading-6 text-[#80665a]">{t.sections.featuredBody}</p></div><div className="mt-9 flex flex-col gap-4 rounded-[1.25rem] border-2 border-[#3d2c27]/15 bg-[#f7efe2] p-4 sm:flex-row sm:items-center sm:justify-between"><label className="relative flex min-w-0 flex-1 items-center gap-3" htmlFor="collection-search"><Search size={18} className="shrink-0 text-[#277c78]" /><span className="sr-only">Search the collection</span><input id="collection-search" value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search baskets, clay, textiles..." className="w-full bg-transparent text-sm font-bold outline-none placeholder:font-normal placeholder:text-[#9b8175]" /></label><div className="flex shrink-0 items-center gap-2 overflow-x-auto"><SlidersHorizontal size={16} className="text-[#da6e5f]" />{craftFilters.map((filter) => <button key={filter} type="button" onClick={() => setCraftFilter(filter)} className={`whitespace-nowrap rounded-full border px-3 py-1.5 text-xs font-bold transition ${craftFilter === filter ? "border-[#3d2c27] bg-[#3d2c27] text-[#fffaf2]" : "border-[#3d2c27]/25 hover:border-[#3d2c27]"}`}>{filter}</button>)}</div></div><div className="mt-12 grid gap-6 md:grid-cols-3">{filteredPieces.map((piece) => <article key={piece.id} className="group relative"><div className={`product-art ${piece.color} ${piece.shape}`}><img src={imageForProduct(piece)} alt={piece.alt} className="product-photo" loading="lazy" /><button type="button" className="absolute right-4 top-4 rounded-full bg-[#fffaf2]/80 p-2 text-[#3d2c27] transition hover:bg-white" aria-label={`Save ${piece.name}`}><Heart size={17} /></button></div><div className="mt-5 flex items-start justify-between gap-3"><div><h3 className="font-display text-2xl font-bold">{piece.name}</h3><p className="mt-1 text-sm text-[#80665a]">{piece.detail}</p></div><strong className="pt-1 text-sm">₹ {piece.price.toLocaleString("en-IN")}</strong></div><button type="button" onClick={() => { addToLocalCart(piece.slug); setCartMessage(`${piece.name} added to your basket.`); }} className="mt-4 inline-flex items-center gap-2 rounded-full bg-[#277c78] px-4 py-2 text-xs font-bold text-white"><ShoppingBag size={14} /> Add to basket</button></article>)}</div>{cartMessage && <p role="status" className="mt-5 flex items-center gap-2 text-sm font-bold text-[#277c78]"><ShoppingBag size={15} /> {cartMessage}</p>}{filteredPieces.length === 0 && <div className="mt-10 rounded-[1.5rem] border-2 border-dashed border-[#3d2c27]/30 bg-[#f7efe2] p-10 text-center"><p className="font-display text-2xl font-bold">No pieces match that search yet.</p><button type="button" onClick={() => { setQuery(""); setCraftFilter("All crafts"); }} className="mt-3 text-sm font-bold text-[#277c78] underline underline-offset-4">Clear filters</button></div>}</div></section>

        <section id="makers" className="bg-[#e9dff0] px-5 py-20 lg:px-10 lg:py-24"><div className="mx-auto grid max-w-7xl items-center gap-12 lg:grid-cols-[.8fr_1.2fr]"><div><p className="eyebrow text-[#8b6b9a]">the maker is part of the piece</p><h2 className="section-title max-w-xl">Craft has a place at the table.</h2><p className="mt-6 max-w-md leading-7 text-[#70596e]">{t.sections.valuesBody}</p><Link href={artisanProfilePath()} className="mt-8 inline-flex items-center gap-2 rounded-full border-2 border-[#3d2c27] px-5 py-2.5 text-sm font-bold transition hover:bg-[#fffaf2]">Meet Jackie <ArrowRight size={16} /></Link></div><div className="grid grid-cols-2 gap-4 sm:grid-cols-4"><div className="maker-tile tall bg-[#277c78]"><span>weave</span></div><div className="maker-tile bg-[#da6e5f]"><span>shape</span></div><div className="maker-tile bg-[#f1c85c]"><span>fire</span></div><div className="maker-tile tall bg-[#fffaf2]"><span>story</span></div></div></div></section>

        <section id="values" className="px-5 py-20 lg:px-10 lg:py-28"><div className="mx-auto max-w-7xl rounded-[2rem] bg-[#3d2c27] px-7 py-12 text-[#fffaf2] shadow-[10px_12px_0_#f1c85c] sm:px-12 lg:flex lg:items-end lg:justify-between"><div><p className="eyebrow text-[#f1c85c]">{t.navigation.howItWorks}</p><h2 className="mt-4 max-w-xl font-display text-5xl font-black leading-none sm:text-6xl">{t.sections.values}</h2></div><div className="mt-8 max-w-sm lg:mt-0"><p className="leading-7 text-[#ead9c8]">{t.sections.valuesBody}</p><div className="mt-6 flex items-center gap-3 text-sm font-bold"><span className="flex h-8 w-8 items-center justify-center rounded-full bg-[#277c78]"><Check size={16} /></span> Transparent from maker to doorstep</div></div></div></section>
      </main>
      <footer className="border-t border-[#3d2c27]/10 bg-[#fffaf2] px-5 py-8 lg:px-10"><div className="mx-auto flex max-w-7xl flex-col justify-between gap-4 text-sm text-[#80665a] sm:flex-row sm:items-center"><span className="font-display text-lg font-bold text-[#3d2c27]">{t.brand}</span><span>{t.footer.note}</span><span className="font-bold">© 2026</span></div></footer>
    </div>
  );
}
