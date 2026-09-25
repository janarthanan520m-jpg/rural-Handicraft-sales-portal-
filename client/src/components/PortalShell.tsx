import { ArrowLeft, LayoutDashboard, LogOut, Menu, Package, ShoppingBag, UserRound, X } from "lucide-react";
import React, { useState } from "react";
import { Link, useLocation } from "wouter";
import { clearSession, type AccountType, type SessionUser } from "@/lib/session";

type Props = { user: SessionUser; eyebrow: string; children: React.ReactNode };

const navFor = (accountType: AccountType) => {
  if (accountType === "admin") return [{ href: "/admin", label: "Overview", icon: LayoutDashboard }, { href: "/admin/products", label: "Product imagery", icon: Package }];
  if (accountType === "artisan") return [{ href: "/salesman", label: "My workspace", icon: LayoutDashboard }, { href: "/products", label: "Marketplace", icon: ShoppingBag }];
  return [{ href: "/profile", label: "My account", icon: UserRound }, { href: "/orders", label: "Orders", icon: Package }, { href: "/products", label: "Shop crafts", icon: ShoppingBag }];
};

export default function PortalShell({ user, eyebrow, children }: Props) {
  const [location, navigate] = useLocation();
  const [open, setOpen] = useState(false);
  const nav = navFor(user.accountType);
  const signOut = () => {
    clearSession();
    navigate("/login");
  };
  return (
    <div className="min-h-screen bg-[#f7efe2] text-[#3d2c27]">
      <header className="sticky top-0 z-30 border-b border-[#3d2c27]/10 bg-[#fffaf2]/95 backdrop-blur-sm">
        <div className="mx-auto flex max-w-[1500px] items-center justify-between gap-4 px-5 py-4 lg:px-8">
          <div className="flex items-center gap-3"><Link href="/" className="brand-mark" aria-label="Koodai & Craft"><span /></Link><Link href="/" className="hidden sm:block"><strong className="font-display text-xl">Koodai &amp; Craft</strong><small className="block text-[10px] font-bold uppercase tracking-[.18em] text-[#8a6758]">maker portal</small></Link></div>
          <div className="hidden items-center gap-3 lg:flex"><span className="rounded-full bg-[#e9dff0] px-3 py-1.5 text-xs font-bold">{user.accountType === "artisan" ? "Salesman / Artisan" : user.accountType[0].toUpperCase() + user.accountType.slice(1)}</span><span className="text-sm font-bold">{user.name || user.email}</span><button type="button" onClick={signOut} className="inline-flex items-center gap-2 rounded-full border border-[#3d2c27]/20 px-4 py-2 text-sm font-bold hover:bg-[#f7efe2]"><LogOut size={15} /> Sign out</button></div>
          <button type="button" className="icon-button lg:hidden" onClick={() => setOpen(!open)} aria-label="Toggle portal menu">{open ? <X size={20} /> : <Menu size={20} />}</button>
        </div>
        {open && <div className="border-t border-[#3d2c27]/10 bg-[#fffaf2] px-5 py-4 lg:hidden"><div className="flex flex-col gap-2">{nav.map(({ href, label, icon: Icon }) => <Link key={href} href={href} onClick={() => setOpen(false)} className={`flex items-center gap-3 rounded-xl px-3 py-3 text-sm font-bold ${location === href ? "bg-[#3d2c27] text-[#fffaf2]" : "hover:bg-[#f7efe2]"}`}><Icon size={16} /> {label}</Link>)}<button type="button" onClick={signOut} className="mt-2 flex items-center gap-3 rounded-xl px-3 py-3 text-left text-sm font-bold text-[#da6e5f]"><LogOut size={16} /> Sign out</button></div></div>}
      </header>
      <div className="mx-auto flex max-w-[1500px]">
        <aside className="hidden min-h-[calc(100vh-73px)] w-64 shrink-0 border-r border-[#3d2c27]/10 bg-[#fffaf2] p-5 lg:block"><p className="eyebrow px-3">{eyebrow}</p><nav className="mt-6 space-y-2">{nav.map(({ href, label, icon: Icon }) => <Link key={href} href={href} className={`flex items-center gap-3 rounded-xl px-3 py-3 text-sm font-bold transition ${location === href ? "bg-[#3d2c27] text-[#fffaf2] shadow-[4px_4px_0_#f1c85c]" : "hover:bg-[#f7efe2]"}`}><Icon size={17} /> {label}</Link>)}</nav><div className="mt-auto pt-12"><Link href="/" className="flex items-center gap-2 px-3 text-xs font-bold text-[#80665a]"><ArrowLeft size={14} /> Back to storefront</Link></div></aside>
        <main className="min-w-0 flex-1">{children}</main>
      </div>
    </div>
  );
}
