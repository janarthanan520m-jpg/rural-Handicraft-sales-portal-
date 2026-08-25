import type { InputHTMLAttributes } from "react";

export function FormField({ label, hint, id, ...props }: InputHTMLAttributes<HTMLInputElement> & { label: string; hint?: string }) {
  return (
    <label htmlFor={id} className="block text-sm font-bold text-[#3d2c27]">
      <span className="mb-2 block">{label}</span>
      <input id={id} {...props} className="w-full rounded-xl border-2 border-[#3d2c27]/20 bg-[#fffaf2] px-4 py-3 text-[#3d2c27] outline-none transition focus:border-[#277c78] focus:ring-4 focus:ring-[#277c78]/15" />
      {hint && <span className="mt-2 block text-xs font-normal text-[#80665a]">{hint}</span>}
    </label>
  );
}
