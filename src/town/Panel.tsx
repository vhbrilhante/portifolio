/* Janela que sobe do dock: chat e victor.log. */
import type { ReactNode } from "react"
import { motion } from "framer-motion"
import { XIcon } from "@phosphor-icons/react"

export function Panel({ title, onClose, closeLabel, children }: { title: string; onClose: () => void; closeLabel: string; children: ReactNode }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 16, scale: 0.96 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, y: 12, scale: 0.97 }}
      transition={{ type: "spring", stiffness: 340, damping: 28 }}
      className="fixed bottom-24 left-1/2 z-40 flex w-[min(380px,92vw)] -translate-x-1/2 flex-col overflow-hidden rounded-[10px] bg-panel shadow-[0_24px_48px_-20px_rgba(0,0,0,.4),0_0_0_1px_var(--c-ring)]"
    >
      <div className="flex items-center justify-between border-b border-line-soft px-4 py-2.5">
        <span className="font-label text-[12px] font-medium text-ink-2">{title}</span>
        <button type="button" onClick={onClose} aria-label={closeLabel} className="cursor-pointer text-faint hover:text-ink-2"><XIcon className="size-4" /></button>
      </div>
      {children}
    </motion.div>
  )
}
