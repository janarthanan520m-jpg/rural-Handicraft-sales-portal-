import { ArrowLeft, Check, CreditCard, MapPin, ShieldCheck, ShoppingBag } from "lucide-react";
import React, { useEffect, useMemo, useState } from "react";
import { Link, useLocation } from "wouter";
import { apiRequest, formatCurrency, getLocalCart, getSession, type SessionUser } from "@/lib/session";

type ServerLine = { id: number; quantity: number; product: { id: number; slug: string; nameEn: string; descriptionEn?: string | null; price: string | number; image?: { fileUrl: string; altText?: string | null } | null } };
type Address = { id: number; recipientName: string; phone: string; addressLine1: string; addressLine2?: string | null; city: string; state: string; postalCode: string; isDefault: boolean };
type FormState = { recipientName: string; phone: string; addressLine1: string; addressLine2: string; city: string; state: string; postalCode: string };
const emptyForm: FormState = { recipientName: "", phone: "", addressLine1: "", addressLine2: "", city: "", state: "Tamil Nadu", postalCode: "" };

export default function Checkout() {
  const [, navigate] = useLocation();
  const [user, setUser] = useState<SessionUser | null>(null);
  const [lines, setLines] = useState<ServerLine[]>([]);
  const [addresses, setAddresses] = useState<Address[]>([]);
  const [addressId, setAddressId] = useState<number>();
  const [form, setForm] = useState<FormState>(emptyForm);
  const [paymentMethod, setPaymentMethod] = useState<"cod" | "online">("cod");
  const [status, setStatus] = useState("");
  const [busy, setBusy] = useState(false);
  useEffect(() => {
    const session = getSession();
    if (!session || session.user.accountType !== "customer") { window.location.assign("/login"); return; }
    setUser(session.user);
    const load = async () => {
      try {
        const local = getLocalCart();
        const nextLines = local.length ? await apiRequest<ServerLine[]>("/api/cart/sync", { method: "POST", body: JSON.stringify({ items: local }) }) : await apiRequest<ServerLine[]>("/api/cart");
        setLines(nextLines);
        const nextAddresses = await apiRequest<Address[]>("/api/addresses");
        setAddresses(nextAddresses);
        const preferred = nextAddresses.find((item) => item.isDefault) || nextAddresses[0];
        if (preferred) setAddressId(preferred.id);
      } catch (error) { setStatus(error instanceof Error ? error.message : "Checkout could not be loaded"); }
    };
    void load();
  }, []);
  const subtotal = useMemo(() => lines.reduce((sum, line) => sum + Number(line.product.price) * line.quantity, 0), [lines]);
  const shipping = subtotal >= 2000 ? 0 : subtotal ? 120 : 0;
  const total = subtotal + shipping;
  const updateForm = (key: keyof FormState, value: string) => setForm((current) => ({ ...current, [key]: value }));
  const submit = async (event: React.FormEvent) => {
    event.preventDefault(); setBusy(true); setStatus("Preparing your order…");
    try {
      let selectedAddress = addressId;
      if (!selectedAddress) { const created = await apiRequest<Address>("/api/addresses", { method: "POST", body: JSON.stringify({ ...form, label: "Home" }) }); selectedAddress = created.id; }
      const order = await apiRequest<{ orderNumber: string }>("/api/orders", { method: "POST", body: JSON.stringify({ addressId: selectedAddress, paymentMethod }) });
      setStatus(`Order ${order.orderNumber} placed successfully.`); setTimeout(() => navigate("/orders"), 700);
    } catch (error) { setStatus(error instanceof Error ? error.message : "We could not place this order"); }
    finally { setBusy(false); }
  };
  if (!user) return <div className="grid min-h-screen place-items-center bg-[#f7efe2] text-sm font-bold">Loading secure checkout…</div>;
  if (lines.length === 0) return <main className="grid min-h-screen place-items-center bg-[#f7efe2] px-5 text-center text-[#3d2c27]"><div><ShoppingBag size={34} className="mx-auto text-[#277c78]" /><h1 className="mt-5 font-display text-4xl font-bold">Your basket is empty.</h1><p className="mt-3 text-sm text-[#80665a]">Choose a handmade piece before you check out.</p><Link href="/products" className="mt-6 inline-flex rounded-full bg-[#277c78] px-5 py-3 text-sm font-bold text-white">Browse crafts</Link></div></main>;
  return <main className="min-h-screen bg-[#f7efe2] text-[#3d2c27]"><header className="border-b border-[#3d2c27]/10 bg-[#fffaf2] px-5 py-5 lg:px-10"><div className="mx-auto flex max-w-7xl items-center justify-between"><Link href="/cart" className="flex items-center gap-2 text-sm font-bold"><ArrowLeft size={16} /> Back to basket</Link><span className="flex items-center gap-2 text-xs font-bold text-[#277c78]"><ShieldCheck size={15} /> Secure checkout</span></div></header><section className="mx-auto max-w-7xl px-5 py-10 lg:px-10 lg:py-16"><p className="eyebrow">from a rural studio to you</p><h1 className="section-title mt-3">Finish the journey.</h1><form onSubmit={submit} className="mt-10 grid gap-8 lg:grid-cols-[1fr_360px]"><div className="space-y-6"><section className="rounded-[1.5rem] border border-[#3d2c27]/10 bg-[#fffaf2] p-6 sm:p-8"><div className="flex items-center gap-3"><span className="grid h-9 w-9 place-items-center rounded-full bg-[#f1c85c] font-display font-bold">1</span><div><p className="eyebrow">delivery address</p><h2 className="mt-1 font-display text-2xl font-bold">Where should we send it?</h2></div></div>{addresses.length > 0 && <div className="mt-6 grid gap-3 sm:grid-cols-2">{addresses.map((address) => <button key={address.id} type="button" onClick={() => setAddressId(address.id)} className={`rounded-xl border-2 p-4 text-left text-sm ${addressId === address.id ? "border-[#277c78] bg-[#dcefea]" : "border-[#3d2c27]/10"}`}><strong>{address.recipientName}</strong><span className="mt-1 block text-xs leading-5 text-[#80665a]">{address.addressLine1}, {address.city}, {address.state} {address.postalCode}</span></button>)}</div>}<p className="mt-6 text-xs font-bold uppercase tracking-[.12em] text-[#80665a]">{addressId ? "Or add a different address" : "Add your first address"}</p><div className="mt-3 grid gap-4 sm:grid-cols-2">{(["recipientName", "phone", "addressLine1", "addressLine2", "city", "state", "postalCode"] as const).map((key) => <label key={key} className={`${key === "addressLine1" || key === "addressLine2" ? "sm:col-span-2" : ""} text-xs font-bold uppercase tracking-[.11em]`}>{key === "recipientName" ? "Full name" : key === "addressLine1" ? "Address line" : key === "addressLine2" ? "Apartment / landmark (optional)" : key === "postalCode" ? "PIN code" : key}<input value={form[key]} onChange={(event) => updateForm(key, event.target.value)} required={!addressId && key !== "addressLine2"} className="review-input" /></label>)}</div></section><section className="rounded-[1.5rem] border border-[#3d2c27]/10 bg-[#fffaf2] p-6 sm:p-8"><div className="flex items-center gap-3"><span className="grid h-9 w-9 place-items-center rounded-full bg-[#f1c85c] font-display font-bold">2</span><div><p className="eyebrow">payment</p><h2 className="mt-1 font-display text-2xl font-bold">Choose how to pay.</h2></div></div><div className="mt-6 grid gap-3 sm:grid-cols-2"><label className={`flex cursor-pointer items-start gap-3 rounded-xl border-2 p-4 ${paymentMethod === "cod" ? "border-[#277c78] bg-[#dcefea]" : "border-[#3d2c27]/10"}`}><input type="radio" checked={paymentMethod === "cod"} onChange={() => setPaymentMethod("cod")} /> <span><strong>Cash on delivery</strong><small className="mt-1 block text-xs text-[#80665a]">Pay when your piece arrives.</small></span></label><label className={`flex cursor-pointer items-start gap-3 rounded-xl border-2 p-4 ${paymentMethod === "online" ? "border-[#277c78] bg-[#dcefea]" : "border-[#3d2c27]/10"}`}><input type="radio" checked={paymentMethod === "online"} onChange={() => setPaymentMethod("online")} /> <span><strong>Online payment</strong><small className="mt-1 block text-xs text-[#80665a]">Payment gateway ready for connection.</small></span></label></div></section></div><aside className="h-fit rounded-[1.5rem] bg-[#3d2c27] p-6 text-[#fffaf2] shadow-[8px_9px_0_#f1c85c] sm:p-7"><p className="eyebrow text-[#f1c85c]">order summary</p><div className="mt-6 space-y-4">{lines.map((line) => <div key={line.id} className="flex items-center justify-between gap-3 text-sm"><span className="text-[#ead9c8]">{line.product.nameEn} × {line.quantity}</span><strong>{formatCurrency(Number(line.product.price) * line.quantity)}</strong></div>)}</div><div className="my-6 border-t border-[#fffaf2]/20" /><div className="flex justify-between text-sm text-[#ead9c8]"><span>Subtotal</span><span>{formatCurrency(subtotal)}</span></div><div className="mt-3 flex justify-between text-sm text-[#ead9c8]"><span>Shipping</span><span>{shipping ? formatCurrency(shipping) : "Free"}</span></div><div className="mt-5 flex justify-between text-xl font-bold"><span>Total</span><span>{formatCurrency(total)}</span></div><button disabled={busy} type="submit" className="mt-8 flex w-full items-center justify-center gap-2 rounded-full bg-[#277c78] px-5 py-3.5 font-bold text-white disabled:opacity-60"><CreditCard size={17} /> {busy ? "Placing order…" : "Place order"}</button>{status && <p role="status" className="mt-4 flex items-start gap-2 text-xs font-bold text-[#f1c85c]"><Check size={15} className="shrink-0" /> {status}</p>}</aside></form></section></main>;
}
