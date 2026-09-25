import { ArrowRight, Check, Crown, Hammer, Leaf, ShieldCheck, ShoppingBag, UserRound } from "lucide-react";
import React, { useEffect, useState } from "react";
import { Link, useLocation } from "wouter";
import { getSession, signIn, type AccountType } from "@/lib/session";

const roles: { id: AccountType; title: string; sub: string; icon: typeof Crown; color: string; destination: string; bullets: string[] }[] = [
  { id: "customer", title: "Customer", sub: "Shop meaningful pieces", icon: ShoppingBag, color: "#277c78", destination: "/profile", bullets: ["Browse rural-made products", "Save a delivery address", "Track every order"] },
  { id: "artisan", title: "Salesman / Artisan", sub: "Grow your craft business", icon: Hammer, color: "#da6e5f", destination: "/salesman", bullets: ["Showcase your craft profile", "Upload product photos", "See your sales pipeline"] },
  { id: "admin", title: "Administrator", sub: "Manage the marketplace", icon: Crown, color: "#8b6b9a", destination: "/admin", bullets: ["Review users and products", "Monitor all order statuses", "See daily and monthly sales"] },
];

const demoEmails: Record<AccountType, string> = { customer: "demo-customer@example.invalid", artisan: "demo-artisan@example.invalid", admin: "demo-admin@example.invalid" };
const demoPassword = "DemoOnly-ChangeMe-123";

export default function Login() {
  const [, navigate] = useLocation();
  const [selected, setSelected] = useState<AccountType>("customer");
  const [email, setEmail] = useState(demoEmails.customer);
  const [password, setPassword] = useState("");
  const [status, setStatus] = useState("");
  const [busy, setBusy] = useState(false);
  useEffect(() => {
    const session = getSession();
    if (session) navigate(roles.find((role) => role.id === session.user.accountType)?.destination || "/profile");
  }, [navigate]);
  const chooseRole = (role: AccountType) => { setSelected(role); setEmail(demoEmails[role]); setPassword(""); setStatus(""); };
  const submit = async (event: React.FormEvent) => {
    event.preventDefault();
    setBusy(true); setStatus("Checking your secure portal access…");
    try {
      const session = await signIn(email, password);
      if (session.user.accountType !== selected) { setStatus(`This account is registered as ${session.user.accountType === "artisan" ? "Salesman / Artisan" : session.user.accountType}. Showing the correct workspace.`); }
      navigate(roles.find((role) => role.id === session.user.accountType)?.destination || "/profile");
    } catch (error) { setStatus(error instanceof Error ? error.message : "We could not sign you in"); } finally { setBusy(false); }
  };
  const role = roles.find((item) => item.id === selected)!;
  return <main className="min-h-screen bg-[#f7efe2] text-[#3d2c27]"><div className="paper-grain" aria-hidden="true" /><header className="relative z-10 border-b border-[#3d2c27]/10 bg-[#fffaf2]/90 px-5 py-5 lg:px-10"><div className="mx-auto flex max-w-7xl items-center justify-between"><Link href="/" className="flex items-center gap-3"><span className="brand-mark"><span /></span><span><strong className="block font-display text-xl leading-none">Koodai &amp; Craft</strong><small className="mt-1 block text-[10px] font-bold uppercase tracking-[.2em] text-[#8a6758]">rural makers / modern homes</small></span></Link><Link href="/" className="text-sm font-bold text-[#80665a]">Back to storefront</Link></div></header><section className="relative z-10 mx-auto grid max-w-7xl gap-12 px-5 py-12 lg:grid-cols-[.85fr_1.15fr] lg:px-10 lg:py-20"><div className="flex flex-col justify-center"><p className="eyebrow">one portal, three ways to belong</p><h1 className="mt-4 max-w-xl font-display text-6xl font-black leading-[.92] tracking-[-.04em] sm:text-7xl">Welcome to the maker side.</h1><p className="mt-7 max-w-lg text-lg leading-8 text-[#70594e]">Sign in to keep a basket moving from a village studio to a thoughtful home—or to help the whole marketplace grow.</p><div className="mt-8 flex flex-wrap gap-3 text-xs font-bold text-[#80665a]"><span className="flex items-center gap-2"><ShieldCheck size={15} className="text-[#277c78]" /> Secure role access</span><span className="flex items-center gap-2"><Leaf size={15} className="text-[#da6e5f]" /> English + தமிழ்</span></div></div><div className="rounded-[2rem] border-2 border-[#3d2c27]/10 bg-[#fffaf2] p-5 shadow-[10px_12px_0_#f1c85c] sm:p-8"><div className="grid gap-3 sm:grid-cols-3">{roles.map(({ id, title, sub, icon: Icon, color }) => <button key={id} type="button" onClick={() => chooseRole(id)} className={`rounded-[1.25rem] border-2 p-4 text-left transition hover:-translate-y-1 ${selected === id ? "border-[#3d2c27] bg-[#f7efe2] shadow-[3px_4px_0_#3d2c27]" : "border-transparent bg-[#f7efe2]/60"}`}><span className="mb-4 flex h-9 w-9 items-center justify-center rounded-full text-white" style={{ backgroundColor: color }}><Icon size={17} /></span><strong className="block font-display text-xl">{title}</strong><span className="mt-1 block text-xs leading-5 text-[#80665a]">{sub}</span></button>)}</div><div className="mt-8 border-t border-[#3d2c27]/10 pt-7"><div className="flex items-center justify-between gap-4"><div><p className="eyebrow" style={{ color: role.color }}>{role.title} access</p><h2 className="mt-2 font-display text-3xl font-bold">{role.sub}</h2></div><UserRound size={25} className="text-[#9b8175]" /></div><ul className="mt-5 grid gap-2 sm:grid-cols-3">{role.bullets.map((bullet) => <li key={bullet} className="flex items-start gap-2 text-xs font-bold text-[#70594e]"><Check size={15} className="mt-0.5 shrink-0 text-[#277c78]" /> {bullet}</li>)}</ul><form onSubmit={submit} className="mt-7 grid gap-4"><label className="text-xs font-bold uppercase tracking-[.13em]">Email<input aria-label="Email" type="email" required value={email} onChange={(event) => setEmail(event.target.value)} className="review-input" /></label><label className="text-xs font-bold uppercase tracking-[.13em]">Password<input aria-label="Password" type="password" required value={password} onChange={(event) => setPassword(event.target.value)} className="review-input" placeholder="Enter your portal password" /></label><button disabled={busy} type="submit" className="mt-2 inline-flex items-center justify-center gap-2 rounded-full bg-[#3d2c27] px-5 py-3.5 font-bold text-[#fffaf2] transition hover:bg-[#5c4339] disabled:opacity-60">{busy ? "Signing in…" : `Sign in as ${role.title}`} <ArrowRight size={17} /></button>{status && <p role="status" className="rounded-xl bg-[#dcefea] px-4 py-3 text-sm font-bold text-[#277c78]">{status}</p>}</form><button type="button" onClick={() => setPassword(demoPassword)} className="mt-5 text-xs font-bold text-[#da6e5f] underline underline-offset-4">Use seeded demo password</button></div></div></section></main>;
}
