"use client"

import { useState } from "react"
import { RotateCcw } from "lucide-react"
import ReapproveModal from "./ReapproveModal"
import type { PermitRow } from "./PermitTable"

export default function VendorReapproveButton({ permit }: { permit: PermitRow }) {
  const [open, setOpen] = useState(false)

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-amber-600 hover:bg-amber-700 text-white transition shadow-xs cursor-pointer"
      >
        <RotateCcw className="w-3.5 h-3.5" />
        Re-Approve
      </button>

      {open && (
        <ReapproveModal permit={permit} onClose={() => setOpen(false)} />
      )}
    </>
  )
}
