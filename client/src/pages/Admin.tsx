import { BarChart3, Check, ClipboardList, Package, RefreshCw, ShieldCheck, ToggleLeft, ToggleRight, Users, type LucideIcon } from "lucide-react";
import React, { useCallback, useEffect, useState } from "react";
import PortalShell from "@/components/PortalShell";
import { apiRequest, formatCurrency, formatDate, getSession, type SessionUser } from "@/lib/session";

type Order = { id: number; orderNumber: string; status: string; total: string | number; createdAt: string };
type Overview = { stats: { customers: number; artisans: number; products: number; orders: number }; sales: { daily: { orders: number; total: number }; monthly: { orders: number; total: number } }; recentOrders: Order[] };
const statuses = ["pending", "confirmed", "packed", "shipped", "delivered", "cancelled", "refunded"];

export default function Admin() {
  const [user, setUser] = useState<SessionUser | null>(null);
  const [overview, setOverview] = useState<Overview>();
  const [users, setUsers] = useState<SessionUser[]>([]);
  const [status, setStatus] = useState("");
  const [busy, setBusy] = useState(false);
  const load = useCallback(async () => {
    setBusy(true);
    try {
      const [nextOverview, nextUsers] = await Promise.all([apiRequest<Overview>("/api/admin/overview"), apiRequest<SessionUser[]>("/api/admin/users")]);
      setOverview(nextOverview); setUsers(nextUsers); setStatus("");
    } catch (error) { setStatus(error instanceof Error ? error.message : "Admin data could not be loaded"); }
    finally { setBusy(false); }
  }, []);
  useEffect(() => {
    const session = getSession();
    if (!session || session.user.accountType !== "admin") { window.location.assign("/login"); return; }
    setUser(session.user); void load();
  }, [load]);
  if (!user) return <div className="grid min-h-screen place-items-center bg-[#f7efe2] text-sm font-bold">Loading admin workspace…</div>;
  const updateUser = async (target: SessionUser) => {
    try {
      const updated = await apiRequest<SessionUser>(`/api/admin/users/${target.id}/status`, { method: "PATCH", body: JSON.stringify({ isActive: !target.isActive }) });
      setUsers((current) => current.map((item) => item.id === updated.id ? updated : item));
    } catch (error) { setStatus(error instanceof Error ? error.message : "User status could not be updated"); }
  };
  const updateOrder = async (order: Order, nextStatus: string) => {
    try {
      const updated = await apiRequest<Order>(`/api/admin/orders/${order.id}/status`, { method: "PATCH", body: JSON.stringify({ status: nextStatus }) });
      setOverview((current) => current && ({ ...current, recentOrders: current.recentOrders.map((item) => item.id === updated.id ? updated : item) }));
    } catch (error) { setStatus(error instanceof Error ? error.message : "Order status could not be updated"); }
  };
  const cards: { label: string; value: number; Icon: LucideIcon; color: string }[] = [
    { label: "Customers", value: overview?.stats.customers ?? 0, Icon: Users, color: "#dcefea" },
    { label: "Artisans", value: overview?.stats.artisans ?? 0, Icon: ShieldCheck, color: "#e9dff0" },
    { label: "Products", value: overview?.stats.products ?? 0, Icon: Package, color: "#fbe5ba" },
    { label: "Orders", value: overview?.stats.orders ?? 0, Icon: ClipboardList, color: "#fce3dc" },
  ];
  return <PortalShell user={user} eyebrow="administrator workspace">
    <div className="px-5 py-8 lg:px-10 lg:py-12">
      <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-end"><div><p className="eyebrow">all the moving pieces</p><h1 className="section-title mt-3">Good morning, admin.</h1><p className="mt-4 max-w-2xl text-sm leading-6 text-[#80665a]">One calm view of customers, artisans, products, and orders—so every handmade piece stays supported from upload to doorstep.</p></div><button type="button" onClick={() => void load()} disabled={busy} className="inline-flex items-center justify-center gap-2 rounded-full border-2 border-[#3d2c27] px-4 py-2.5 text-sm font-bold hover:bg-[#fffaf2] disabled:opacity-60"><RefreshCw size={15} className={busy ? "animate-spin" : ""} /> Refresh data</button></div>
      {status && <p role="alert" className="mt-6 rounded-xl bg-[#fce3dc] px-4 py-3 text-sm font-bold text-[#a24c43]">{status}</p>}
      <div className="mt-10 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">{cards.map(({ label, value, Icon, color }) => <div key={label} className="rounded-[1.25rem] border border-[#3d2c27]/10 bg-[#fffaf2] p-5"><div className="flex items-start justify-between"><p className="text-xs font-black uppercase tracking-[.16em] text-[#80665a]">{label}</p><span className="grid h-9 w-9 place-items-center rounded-full" style={{ backgroundColor: color }}><Icon size={17} /></span></div><p className="mt-7 font-display text-4xl font-black">{value}</p></div>)}</div>
      <div className="mt-8 grid gap-5 lg:grid-cols-[1.1fr_.9fr]"><section className="rounded-[1.5rem] bg-[#3d2c27] p-6 text-[#fffaf2] shadow-[7px_8px_0_#f1c85c] sm:p-8"><div className="flex items-start justify-between gap-4"><div><p className="eyebrow text-[#f1c85c]">sales &amp; reports</p><h2 className="mt-3 font-display text-3xl font-bold">A simple pulse check.</h2></div><BarChart3 className="text-[#f1c85c]" /></div><div className="mt-8 grid gap-4 sm:grid-cols-2"><div className="rounded-[1.1rem] bg-[#fffaf2]/10 p-5"><p className="text-xs font-bold uppercase tracking-[.15em] text-[#ead9c8]">Today</p><p className="mt-3 font-display text-4xl font-black">{formatCurrency(overview?.sales.daily.total ?? 0)}</p><p className="mt-2 text-sm text-[#ead9c8]">{overview?.sales.daily.orders ?? 0} orders placed today</p></div><div className="rounded-[1.1rem] bg-[#fffaf2]/10 p-5"><p className="text-xs font-bold uppercase tracking-[.15em] text-[#ead9c8]">This month</p><p className="mt-3 font-display text-4xl font-black">{formatCurrency(overview?.sales.monthly.total ?? 0)}</p><p className="mt-2 text-sm text-[#ead9c8]">{overview?.sales.monthly.orders ?? 0} orders this month</p></div></div><p className="mt-7 text-sm leading-6 text-[#ead9c8]">Totals exclude cancelled and refunded orders. Shipping is included in the order total so reports match customer receipts.</p></section><section className="rounded-[1.5rem] border border-[#3d2c27]/10 bg-[#fffaf2] p-6 sm:p-8"><p className="eyebrow">quick controls</p><h2 className="mt-3 font-display text-3xl font-bold">Keep the shelf fresh.</h2><div className="mt-6 grid gap-3"><a href="/admin/products" className="flex items-center justify-between rounded-xl bg-[#e9dff0] px-4 py-4 text-sm font-bold transition hover:translate-x-1">Manage product imagery <span>→</span></a><a href="/products" className="flex items-center justify-between rounded-xl bg-[#dcefea] px-4 py-4 text-sm font-bold transition hover:translate-x-1">Preview storefront <span>→</span></a></div></section></div>
      <section className="mt-10 rounded-[1.5rem] border border-[#3d2c27]/10 bg-[#fffaf2] p-5 sm:p-7"><div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center"><div><p className="eyebrow">people &amp; access</p><h2 className="mt-2 font-display text-3xl font-bold">User management</h2></div><span className="text-xs font-bold text-[#80665a]">{users.length} registered accounts</span></div><div className="mt-6 overflow-x-auto"><table className="w-full min-w-[650px] text-left text-sm"><thead className="border-b border-[#3d2c27]/10 text-xs uppercase tracking-[.12em] text-[#80665a]"><tr><th className="pb-3">Person</th><th className="pb-3">Role</th><th className="pb-3">Status</th><th className="pb-3 text-right">Action</th></tr></thead><tbody>{users.map((item) => <tr key={item.id} className="border-b border-[#3d2c27]/10 last:border-0"><td className="py-4"><strong>{item.name || "Unnamed user"}</strong><span className="mt-1 block text-xs text-[#80665a]">{item.email}</span></td><td className="py-4 font-bold">{item.accountType === "artisan" ? "Salesman / Artisan" : item.accountType}</td><td className="py-4"><span className={`rounded-full px-3 py-1 text-xs font-bold ${item.isActive ? "bg-[#dcefea] text-[#277c78]" : "bg-[#fce3dc] text-[#a24c43]"}`}>{item.isActive ? "Active" : "Paused"}</span></td><td className="py-4 text-right"><button type="button" onClick={() => void updateUser(item)} className="inline-flex items-center gap-1 text-xs font-bold text-[#277c78]">{item.isActive ? <ToggleRight size={18} /> : <ToggleLeft size={18} />} {item.isActive ? "Pause" : "Activate"}</button></td></tr>)}</tbody></table></div></section>
      <section className="mt-8 rounded-[1.5rem] border border-[#3d2c27]/10 bg-[#fffaf2] p-5 sm:p-7"><div className="flex items-center justify-between gap-4"><div><p className="eyebrow">fulfilment desk</p><h2 className="mt-2 font-display text-3xl font-bold">Recent orders</h2></div><Check size={23} className="text-[#277c78]" /></div><div className="mt-6 space-y-3">{overview?.recentOrders?.length ? overview.recentOrders.map((order) => <div key={order.id} className="flex flex-col gap-3 rounded-xl bg-[#f7efe2] p-4 sm:flex-row sm:items-center sm:justify-between"><div><strong>{order.orderNumber}</strong><span className="ml-3 text-xs text-[#80665a]">{formatDate(order.createdAt)}</span><p className="mt-1 text-sm font-bold">{formatCurrency(order.total)}</p></div><select aria-label={`Update ${order.orderNumber}`} value={order.status} onChange={(event) => void updateOrder(order, event.target.value)} className="rounded-full border border-[#3d2c27]/20 bg-[#fffaf2] px-3 py-2 text-xs font-bold">{statuses.map((item) => <option key={item} value={item}>{item}</option>)}</select></div>) : <div className="rounded-xl border-2 border-dashed border-[#3d2c27]/20 p-8 text-center text-sm font-bold text-[#80665a]">Orders will appear here after your first checkout.</div>}</div></section>
    </div>
  </PortalShell>;
}
