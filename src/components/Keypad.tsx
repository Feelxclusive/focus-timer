"use client";

import { useState } from "react";
import type { Dart } from "@/core/types";
import { MISS } from "@/core/types";
import { sfx } from "@/lib/sound";

interface KeypadProps {
  onDart: (d: Dart) => void;
  onUndo: () => void;
  disabled?: boolean;
  undoDisabled?: boolean;
}

/**
 * The one input surface for every game mode. Flow copied from the fastest
 * scoring apps: optionally tap Double/Treble first, then the number — the
 * dart registers immediately, the multiplier snaps back to single.
 * Buttons are deliberately large: at the oche you have one hand free.
 */
export default function Keypad({ onDart, onUndo, disabled, undoDisabled }: KeypadProps) {
  const [mult, setMult] = useState<1 | 2 | 3>(1);

  function fire(seg: number) {
    onDart({ seg, mult });
    setMult(1);
    sfx.tap();
  }

  const multBtn = (m: 2 | 3, label: string) => (
    <button
      key={m}
      disabled={disabled}
      onClick={() => setMult((cur) => (cur === m ? 1 : m))}
      className={`h-14 flex-1 rounded-xl text-lg font-bold transition-colors ${
        mult === m ? "bg-accent text-surface-950" : "bg-surface-700 text-gray-200 active:bg-surface-600"
      } disabled:opacity-40`}
    >
      {label}
    </button>
  );

  return (
    <div className={`select-none space-y-1.5 ${disabled ? "pointer-events-none opacity-50" : ""}`} aria-disabled={disabled}>
      <div className="flex gap-1.5">
        {multBtn(2, "DOUBLE")}
        {multBtn(3, "TREBLE")}
        <button
          disabled={disabled || undoDisabled}
          onClick={onUndo}
          className="h-14 flex-1 rounded-xl bg-danger/20 text-lg font-bold text-danger active:bg-danger/40 disabled:opacity-40"
        >
          ⟲ UNDO
        </button>
      </div>
      <div className="grid grid-cols-5 gap-1.5">
        {Array.from({ length: 20 }, (_, i) => i + 1).map((n) => (
          <button
            key={n}
            disabled={disabled}
            onClick={() => fire(n)}
            className="h-14 rounded-xl bg-surface-700 text-xl font-bold text-white active:bg-accent active:text-surface-950"
          >
            {mult === 2 ? `D${n}` : mult === 3 ? `T${n}` : n}
          </button>
        ))}
        <button
          disabled={disabled || mult === 3}
          onClick={() => {
            onDart({ seg: 25, mult: mult === 2 ? 2 : 1 });
            setMult(1);
            sfx.tap();
          }}
          className="col-span-2 h-14 rounded-xl bg-emerald-900/70 text-lg font-bold text-emerald-200 active:bg-accent active:text-surface-950 disabled:opacity-40"
        >
          {mult === 2 ? "BULL 50" : "25"}
        </button>
        <button
          disabled={disabled || mult !== 1}
          onClick={() => {
            onDart({ seg: 25, mult: 2 });
            setMult(1);
            sfx.tap();
          }}
          className="col-span-2 h-14 rounded-xl bg-red-900/70 text-lg font-bold text-red-200 active:bg-accent active:text-surface-950 disabled:opacity-40"
        >
          BULL 50
        </button>
        <button
          disabled={disabled}
          onClick={() => {
            onDart(MISS);
            setMult(1);
            sfx.tap();
          }}
          className="h-14 rounded-xl bg-surface-800 text-lg font-bold text-gray-400 active:bg-surface-600"
        >
          ✕ 0
        </button>
      </div>
    </div>
  );
}
