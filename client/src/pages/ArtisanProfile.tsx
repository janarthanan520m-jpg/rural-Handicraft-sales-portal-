import { ArrowLeft, ArrowRight, Check, Heart, MapPin, MessageCircle, Package, Send, Share2, Sparkles, Star } from "lucide-react";
import { Link, useRoute } from "wouter";
import React, { useState } from "react";
import { canSubmitReview, emptyReviewDraft, type ReviewDraft } from "@/lib/reviewDraft";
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
  const [reviewSubmitted, setReviewSubmitted] = useState(false);
  const [reviewDraft, setReviewDraft] = useState<ReviewDraft>(emptyReviewDraft);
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

        <section className="bg-[#e9dff0] px-5 py-20 lg:px-10 lg:py-24"><div className="mx-auto grid max-w-7xl gap-10 lg:grid-cols-[.85fr_1.15fr] lg:items-start"><div><p className="eyebrow text-[#8b6b9a]">Customer notes</p><h2 className="section-title max-w-xl">The people who bring her work home.</h2><div className="mt-7 rounded-[1.5rem] border-2 border-dashed border-[#3d2c27]/35 bg-[#fffaf2]/55 p-6"><MessageCircle className="text-[#277c78]" size={25} /><h3 className="mt-4 font-display text-2xl font-bold">No published notes yet.</h3><p className="mt-2 max-w-md text-sm leading-6 text-[#70596e]">Be the first customer to share how Meena’s work found a place in your home. Reviews from real customers will appear here after they are submitted and checked.</p></div></div><form className="rounded-[1.75rem] border-2 border-[#3d2c27] bg-[#fffaf2] p-6 shadow-[8px_9px_0_#3d2c27] sm:p-8" onSubmit={(event) => { event.preventDefault(); if (canSubmitReview(reviewDraft)) setReviewSubmitted(true); }}><div className="flex items-center justify-between gap-4"><div><p className="text-xs font-black uppercase tracking-[.18em] text-[#da6e5f]">Share your experience</p><h3 className="mt-2 font-display text-3xl font-bold">Tell the story in your words.</h3></div><span className="rounded-full bg-[#f1c85c] p-3"><Star size={19} /></span></div>{reviewSubmitted ? <div className="mt-7 rounded-2xl bg-[#e6f0e4] p-5 text-sm leading-6 text-[#315b45]"><div className="flex items-center gap-2 font-bold"><Check size={18} /> Your note is ready for review.</div><p className="mt-2">Publishing will connect to verified customer accounts in the next marketplace module.</p><button type="button" className="mt-4 text-sm font-bold text-[#277c78] underline underline-offset-4" onClick={() => { setReviewDraft(emptyReviewDraft); setReviewSubmitted(false); }}>Write another note</button></div> : <><label className="mt-7 block text-sm font-bold" htmlFor="review-name">Your name <span className="font-normal text-[#80665a]">(displayed with your note)</span></label><input id="review-name" name="name" required value={reviewDraft.name} onChange={(event) => setReviewDraft({ ...reviewDraft, name: event.target.value })} className="review-input" placeholder="e.g. Ananya" /><fieldset className="mt-5"><legend className="text-sm font-bold">How would you rate your experience?</legend><div className="mt-2 flex gap-1">{[1, 2, 3, 4, 5].map((star) => <button key={star} type="button" className={`review-star ${star <= reviewDraft.rating ? "selected" : ""}`} onClick={() => setReviewDraft({ ...reviewDraft, rating: star })} aria-label={`${star} star${star === 1 ? "" : "s"}`}><Star size={22} fill="currentColor" /></button>)}</div></fieldset><label className="mt-5 block text-sm font-bold" htmlFor="review-note">Your note</label><textarea id="review-note" name="note" required minLength={20} rows={4} value={reviewDraft.note} onChange={(event) => setReviewDraft({ ...reviewDraft, note: event.target.value })} className="review-input resize-none" placeholder="What do you love about the piece or the making story?" /><p className="mt-3 text-xs leading-5 text-[#80665a]">Please share an honest experience. Reviews will be tied to verified purchases when customer accounts are connected.</p><Button type="submit" disabled={!canSubmitReview(reviewDraft)} className="mt-5 rounded-full bg-[#277c78] px-5 py-5 font-bold text-white hover:bg-[#206b68] disabled:cursor-not-allowed disabled:opacity-50">Submit for review <Send size={16} /></Button></>}</form></div></section>

        <section id="collection" className="px-5 py-20 lg:px-10 lg:py-28"><div className="mx-auto max-w-7xl"><div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end"><div><p className="eyebrow">Made by {display.name.split(" ")[0]}</p><h2 className="section-title">Her current collection.</h2></div><p className="max-w-sm text-sm leading-6 text-[#80665a]">A small collection of useful forms, made in limited batches as materials become available.</p></div><div className="mt-12 grid gap-7 md:grid-cols-3">{products.map((product) => <article key={product.name} className="group"><div className={`artisan-product-art ${product.tone}`}><span>{product.mark}</span><button className="absolute right-4 top-4 rounded-full bg-[#fffaf2]/85 p-2 text-[#3d2c27] transition hover:bg-white" aria-label={`Save ${product.name}`}><Heart size={17} /></button><div className="absolute bottom-4 left-4 rounded-full bg-[#fffaf2] px-3 py-1 text-[10px] font-black uppercase tracking-[.14em]">Meena's studio</div></div><div className="mt-5 flex items-start justify-between gap-3"><div><h3 className="font-display text-2xl font-bold">{product.name}</h3><p className="mt-1 text-sm text-[#80665a]">{product.note}</p></div><strong className="pt-1 text-sm whitespace-nowrap">{product.price}</strong></div></article>)}</div></div></section>

        <section className="px-5 pb-20 lg:px-10 lg:pb-28"><div className="mx-auto flex max-w-7xl flex-col gap-6 rounded-[2rem] bg-[#277c78] px-8 py-10 text-white shadow-[10px_12px_0_#da6e5f] sm:flex-row sm:items-center sm:justify-between"><div><p className="text-xs font-black uppercase tracking-[.2em] text-[#f1c85c]">Follow a maker's work</p><h2 className="mt-3 font-display text-4xl font-bold leading-none">Keep Meena's next pieces<br />on your radar.</h2></div><Button onClick={() => setFollowing(!following)} className="w-fit rounded-full bg-[#fffaf2] px-6 py-6 font-bold text-[#3d2c27] hover:bg-[#f1c85c]">{following ? "Following Meena" : "Follow her studio"} <Package size={17} /></Button></div></section>
      </main>
    </div>
  );
}
