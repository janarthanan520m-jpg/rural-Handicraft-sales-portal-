import { ArrowLeft, ArrowRight, Check, Heart, MapPin, Package, Share2, Sparkles } from "lucide-react";
import { Link, useRoute } from "wouter";
import React, { useState } from "react";
import { Button } from "@/components/ui/button";
import { artisanProfile, getArtisanProfile } from "@/lib/artisanProfiles";

const products = [
  { name: "Palm-leaf market basket", price: "₹ 1,250", note: "Hand-braided carry basket", tone: "coral", mark: "◌" },
  { name: "Tabletop bread tray", price: "₹ 860", note: "Soft-edged woven tray", tone: "mustard", mark: "⌁" },
  { name: "Everyday storage bowl", price: "₹ 720", note: "Compact palm-leaf vessel", tone: "teal", mark: "◒" },
];

export default function ArtisanProfile() {
  const [, params] = useRoute("/artisans/:slug");
  const [following, setFollowing] = useState(false);
  const display = getArtisanProfile(params?.slug) ?? artisanProfile;

  return (
    <div className="min-h-screen overflow-hidden bg-[#f7efe2] text-[#3d2c27]">
      <div className="paper-grain" aria-hidden="true" />
      <header className="relative z-20 border-b border-[#3d2c27]/10 bg-[#fffaf2]/85 backdrop-blur-sm">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-5 py-5 lg:px-10">
          <Link href="/" className="flex items-center gap-3" aria-label="Koodai & Craft home"><span className="brand-mark"><span /></span><span><strong className="block font-display text-xl leading-none">Koodai & Craft</strong><small className="mt-1 block text-[10px] font-bold uppercase tracking-[0.2em] text-[#8a6758]">rural makers / modern homes</small></span></Link>
          <div className="flex items-center gap-3"><Link href="/" className="hidden text-sm font-bold text-[#70594e] transition hover:text-[#277c78] sm:inline-flex sm:items-center sm:gap-2"><ArrowLeft size={16} /> Back to home</Link><button className="icon-button rounded-full border border-[#3d2c27]/15 p-2" aria-label="Share artisan profile"><Share2 size={17} /></button></div>
        </div>
      </header>

      <main>
        <section className="relative mx-auto max-w-7xl px-5 pb-16 pt-10 lg:px-10 lg:pb-24 lg:pt-16">
          <div className="mb-8 flex items-center gap-2 text-xs font-black uppercase tracking-[.18em] text-[#8a6758]"><Link href="/" className="hover:text-[#277c78]">Home</Link><span>/</span><span>Artisans</span><span>/</span><span className="text-[#da6e5f]">{display.name}</span></div>
          <div className="grid items-center gap-12 lg:grid-cols-[.94fr_1.06fr]">
            <div className="relative min-h-[420px] sm:min-h-[520px]">
              <div className="profile-shape profile-sun" /><div className="profile-shape profile-lilac" /><div className="profile-shape profile-teal" />
              <div className="artisan-portrait"><div className="portrait-halo" /><div className="portrait-figure"><span className="portrait-hair" /><span className="portrait-face" /><span className="portrait-sari" /></div><div className="portrait-leaves"><i /><i /><i /><i /><i /></div></div>
              <div className="profile-note">palm leaf<br />stories</div><div className="profile-stamp"><Sparkles size={16} /> handmade<br />daily</div>
            </div>
            <div className="relative z-10">
              <p className="eyebrow">Maker profile / Tamil Nadu</p><h1 className="mt-4 font-display text-6xl font-black leading-[.9] tracking-[-.045em] sm:text-7xl lg:text-[6rem]">{display.name}</h1>
              <p className="mt-4 font-display text-2xl font-bold text-[#277c78]">{display.studio}</p>
              <div className="mt-6 flex flex-wrap gap-3 text-sm font-bold"><span className="profile-pill"><MapPin size={16} /> {display.location}</span><span className="profile-pill bg-[#f1c85c]"><Sparkles size={16} /> {display.craft}</span><span className="profile-pill bg-[#e9dff0]">{display.years}</span></div>
              <p className="mt-8 max-w-xl text-lg leading-8 text-[#70594e]">{display.story}</p>
              <div className="mt-9 flex flex-wrap gap-3"><Button onClick={() => setFollowing(!following)} className="rounded-full bg-[#3d2c27] px-6 py-6 text-base font-bold text-[#fffaf2] hover:bg-[#5c4339]">{following ? <><Check size={18} /> Following</> : <><Heart size={18} /> Follow Meena</>}</Button><a href="#collection" className="inline-flex items-center gap-2 rounded-full border-2 border-[#3d2c27] px-6 py-3 text-sm font-bold transition hover:bg-[#fffaf2]">View her work <ArrowRight size={16} /></a></div>
            </div>
          </div>
        </section>

        <section className="bg-[#fffaf2] px-5 py-16 lg:px-10 lg:py-24"><div className="mx-auto grid max-w-7xl gap-10 lg:grid-cols-[1.05fr_.95fr] lg:items-start"><div><p className="eyebrow">The story behind the weave</p><h2 className="section-title max-w-2xl">From the grove to the table.</h2><p className="mt-7 max-w-2xl text-lg leading-8 text-[#70594e]">{display.background}</p></div><aside className="rounded-[1.75rem] border-2 border-[#3d2c27] bg-[#e9dff0] p-7 shadow-[8px_9px_0_#3d2c27]"><p className="text-xs font-black uppercase tracking-[.18em] text-[#8b6b9a]">Her practice</p><div className="mt-6 space-y-5"><div className="process-row"><b>01</b><span><strong>Gather</strong><small>Fallen palm leaves from nearby groves</small></span></div><div className="process-row"><b>02</b><span><strong>Prepare</strong><small>Soften, trim, and sort by hand</small></span></div><div className="process-row"><b>03</b><span><strong>Weave</strong><small>Build each shape over patient sittings</small></span></div></div></aside></div></section>

        <section id="collection" className="px-5 py-20 lg:px-10 lg:py-28"><div className="mx-auto max-w-7xl"><div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end"><div><p className="eyebrow">Made by {display.name.split(" ")[0]}</p><h2 className="section-title">Her current collection.</h2></div><p className="max-w-sm text-sm leading-6 text-[#80665a]">A small collection of useful forms, made in limited batches as materials become available.</p></div><div className="mt-12 grid gap-7 md:grid-cols-3">{products.map((product) => <article key={product.name} className="group"><div className={`artisan-product-art ${product.tone}`}><span>{product.mark}</span><button className="absolute right-4 top-4 rounded-full bg-[#fffaf2]/85 p-2 text-[#3d2c27] transition hover:bg-white" aria-label={`Save ${product.name}`}><Heart size={17} /></button><div className="absolute bottom-4 left-4 rounded-full bg-[#fffaf2] px-3 py-1 text-[10px] font-black uppercase tracking-[.14em]">Meena's studio</div></div><div className="mt-5 flex items-start justify-between gap-3"><div><h3 className="font-display text-2xl font-bold">{product.name}</h3><p className="mt-1 text-sm text-[#80665a]">{product.note}</p></div><strong className="pt-1 text-sm whitespace-nowrap">{product.price}</strong></div></article>)}</div></div></section>

        <section className="px-5 pb-20 lg:px-10 lg:pb-28"><div className="mx-auto flex max-w-7xl flex-col gap-6 rounded-[2rem] bg-[#277c78] px-8 py-10 text-white shadow-[10px_12px_0_#da6e5f] sm:flex-row sm:items-center sm:justify-between"><div><p className="text-xs font-black uppercase tracking-[.2em] text-[#f1c85c]">Follow a maker's work</p><h2 className="mt-3 font-display text-4xl font-bold leading-none">Keep Meena's next pieces<br />on your radar.</h2></div><Button onClick={() => setFollowing(!following)} className="w-fit rounded-full bg-[#fffaf2] px-6 py-6 font-bold text-[#3d2c27] hover:bg-[#f1c85c]">{following ? "Following Meena" : "Follow her studio"} <Package size={17} /></Button></div></section>
      </main>
    </div>
  );
}
