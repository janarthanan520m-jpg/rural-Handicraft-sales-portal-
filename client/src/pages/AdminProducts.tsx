import { Check, ImagePlus, ShieldCheck, Trash2, Upload } from "lucide-react";
import React, { useState } from "react";
import { imageForProduct, products, type Product } from "@/lib/products";

function AdminProductRow({ product, token }: { product: Product; token: string }) {
  const [imageUrl, setImageUrl] = useState(product.imageUrl);
  const [saved, setSaved] = useState(false);
  const [selectedFile, setSelectedFile] = useState<File>();
  const [imageId, setImageId] = useState<number | undefined>(product.imageId);
  const [status, setStatus] = useState("");
  const handleFile = (file?: File) => {
    if (!file || !file.type.startsWith("image/")) return;
    setSelectedFile(file);
    setImageUrl(typeof URL.createObjectURL === "function" ? URL.createObjectURL(file) : imageForProduct(product));
    setSaved(false);
    setStatus("");
  };
  const saveImage = async () => {
    if (!selectedFile) { setStatus("Choose an image first"); return; }
    setStatus("Uploading…");
    const dataBase64 = await new Promise<string>((resolve, reject) => { const reader = new FileReader(); reader.onload = () => resolve(String(reader.result).split(",")[1] ?? ""); reader.onerror = reject; reader.readAsDataURL(selectedFile); });
    const response = await fetch(`/api/admin/products/${product.slug}/image`, { method: "POST", headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` }, body: JSON.stringify({ filename: selectedFile.name, mimeType: selectedFile.type, dataBase64, altText: product.alt }) });
    if (!response.ok) { setStatus(response.status === 401 || response.status === 403 ? "Admin sign-in required to save" : "Upload could not be saved"); return; }
    const savedImage = await response.json() as { id?: number; fileUrl?: string };
    setImageUrl(savedImage.fileUrl || imageUrl);
    setImageId(savedImage.id);
    setSaved(true);
    setStatus("Saved to product imagery");
  };
  return <article className="admin-product-row"><div className="admin-product-thumb"><img src={imageUrl || imageForProduct(product)} alt={product.alt} /></div><div className="min-w-0 flex-1"><p className="text-xs font-bold uppercase tracking-[.16em] text-[#9b8175]">{product.craft} · {product.stock} in stock</p><h2 className="mt-1 truncate font-display text-2xl font-bold">{product.name}</h2><p className="mt-1 text-sm text-[#80665a]">{product.location}</p><p className="mt-3 break-all text-xs text-[#9b8175]">{status || (imageUrl ? "Storage reference ready" : "Using professional default placeholder")}</p></div><div className="flex flex-wrap items-center gap-2"><label className="admin-upload-button"><Upload size={15} /> {imageUrl ? "Change" : "Upload"}<input type="file" accept="image/jpeg,image/png,image/webp" className="sr-only" onChange={(event) => handleFile(event.target.files?.[0])} /></label>{imageUrl && <button type="button" className="admin-remove-button" onClick={async () => { if (imageId && token) { const response = await fetch(`/api/admin/products/${product.slug}/image/${imageId}`, { method: "DELETE", headers: { Authorization: `Bearer ${token}` } }); if (!response.ok) { setStatus("Admin sign-in required to remove"); return; } } setImageUrl(undefined); setImageId(undefined); setSaved(false); setStatus("Placeholder restored"); }} aria-label={`Remove image for ${product.name}`}><Trash2 size={15} /> Remove</button>}<button type="button" className="admin-save-button" onClick={saveImage}>{saved ? <><Check size={15} /> Saved</> : "Save image"}</button></div></article>;
}

type DbProduct = { id: number; slug: string; nameEn: string; descriptionEn?: string | null; price: string | number; stockQuantity: number; image?: { id: number; fileUrl: string; altText?: string | null } | null };

export default function AdminProducts() {
  const [token, setToken] = useState(() => sessionStorage.getItem("rural-admin-token") || "");
  const [catalog, setCatalog] = useState(products);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loginStatus, setLoginStatus] = useState("");
  const signIn = async (event: React.FormEvent) => { event.preventDefault(); setLoginStatus("Signing in…"); const response = await fetch("/api/auth/login", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ email, password }) }); if (!response.ok) { setLoginStatus("Admin credentials were not accepted"); return; } const data = await response.json() as { token?: string; user?: { accountType?: string } }; if (!data.token || data.user?.accountType !== "admin") { setLoginStatus("This account does not have admin access"); return; } sessionStorage.setItem("rural-admin-token", data.token); setToken(data.token); setPassword(""); const catalogResponse = await fetch("/api/admin/products", { headers: { Authorization: `Bearer ${data.token}` } }); if (catalogResponse.ok) { const rows = await catalogResponse.json() as DbProduct[]; if (rows.length) setCatalog(rows.map((row) => ({ id: String(row.id), slug: row.slug, name: row.nameEn, detail: row.descriptionEn || "Marketplace product", description: row.descriptionEn || "Handmade rural craft", craft: "Handmade", location: "India", price: Number(row.price), stock: row.stockQuantity, artisan: "Marketplace artisan", artisanSlug: "meena-weaves", imageUrl: row.image?.fileUrl, imageId: row.image?.id, alt: row.image?.altText || row.nameEn }))); } setLoginStatus("Admin session active"); };
  return <main className="min-h-screen bg-[#f7efe2] text-[#3d2c27]"><header className="border-b border-[#3d2c27]/10 bg-[#fffaf2] px-5 py-5 lg:px-10"><div className="mx-auto flex max-w-7xl items-center justify-between"><div><p className="eyebrow">admin workspace</p><h1 className="font-display text-2xl font-bold">Product imagery</h1></div><span className="flex items-center gap-2 rounded-full bg-[#e9dff0] px-4 py-2 text-xs font-bold"><ShieldCheck size={15} /> Admin-only</span></div></header><section className="mx-auto max-w-7xl px-5 py-12 lg:px-10 lg:py-16"><form onSubmit={signIn} className="mb-8 rounded-[1.25rem] border border-[#3d2c27]/10 bg-[#fffaf2] p-5"><div className="flex flex-col gap-3 sm:flex-row sm:items-end"><label className="flex-1 text-xs font-bold uppercase tracking-[.12em]">Admin email<input value={email} onChange={(event) => setEmail(event.target.value)} type="email" required className="review-input mt-2" placeholder="admin@example.com" /></label><label className="flex-1 text-xs font-bold uppercase tracking-[.12em]">Password<input value={password} onChange={(event) => setPassword(event.target.value)} type="password" required className="review-input mt-2" /></label><button type="submit" className="rounded-full bg-[#3d2c27] px-5 py-3 text-sm font-bold text-[#fffaf2]">{token ? "Refresh admin session" : "Admin sign in"}</button></div>{loginStatus && <p className="mt-3 text-xs font-bold text-[#277c78]">{loginStatus}</p>}</form><div className="rounded-[1.5rem] border-2 border-[#277c78]/20 bg-[#dcefea] p-6"><div className="flex gap-3"><ImagePlus className="mt-1 shrink-0 text-[#277c78]" /><div><h2 className="font-display text-2xl font-bold">Keep every product visual and honest.</h2><p className="mt-2 max-w-2xl text-sm leading-6 text-[#426b67]">Upload a clear product photo, replace an outdated one, or remove it to fall back to the professional placeholder. Accepted image types: JPEG, PNG, and WebP. The production upload flow stores only the secure object reference in MySQL.</p></div></div></div><div className="mt-8 space-y-4">{catalog.map((product) => <AdminProductRow key={product.id} product={product} token={token} />)}</div></section></main>;
}
