import React from "react";
import { Zap } from "lucide-react";

/** Satu-satunya logo TROBOS. Pakai komponen ini di semua halaman. */
export function BrandMark({ size = 38 }: { size?: number }) {
  return (
    <span className="tr-brand-mark" aria-hidden="true"
      style={{ width: size, height: size, borderRadius: Math.round(size * 0.33) }}>
      <Zap size={Math.round(size * 0.5)} strokeWidth={2.7} />
    </span>
  );
}
