'use client';

import { X } from 'lucide-react';
import { useEffect, useId, useRef, useState, type ReactNode } from 'react';

/** Slides up from the bottom on a phone and in from the side on a computer. */
export function Drawer({ open, onClose, title, wide, children }: { open: boolean; onClose: () => void; title: string; wide?: boolean; children: ReactNode }) {
  const ref = useRef<HTMLDialogElement>(null);
  const typed = useRef(false);
  const id = useId();

  useEffect(() => {
    const d = ref.current;
    if (!d) return;
    if (open && !d.open) {
      typed.current = false;
      d.showModal();
      document.documentElement.style.overflow = 'hidden';
    } else if (!open && d.open) d.close();
    return () => {
      document.documentElement.style.overflow = '';
    };
  }, [open]);

  return (
    <dialog
      ref={ref}
      aria-labelledby={id}
      className={`drawer ${wide ? 'drawer-wide' : ''}`}
      onClose={() => {
        document.documentElement.style.overflow = '';
        onClose();
      }}
      onInput={() => (typed.current = true)}
      // A stray tap outside must not throw away what was typed.
      onPointerDown={(e) => {
        if (e.target === ref.current && !typed.current) ref.current?.close();
      }}
    >
      {open && (
        <>
          <div className="drawer-head">
            <h2 id={id} className="min-w-0 flex-1 truncate">{title}</h2>
            <button type="button" className="btn btn-quiet btn-icon" onClick={() => ref.current?.close()} aria-label="Close">
              <X />
            </button>
          </div>
          <div className="drawer-body">{children}</div>
        </>
      )}
    </dialog>
  );
}

/** A button together with the drawer it opens. */
export function DrawerButton({
  label, title, className = 'btn', icon, wide, children, ariaLabel, onClosed,
}: { label?: ReactNode; title: string; className?: string; icon?: ReactNode; wide?: boolean; ariaLabel?: string; onClosed?: () => void; children: (close: () => void) => ReactNode }) {
  const [open, setOpen] = useState(false);
  return (
    <>
      <button type="button" className={className} onClick={() => setOpen(true)} aria-label={ariaLabel}>
        {icon}
        {label}
      </button>
      <Drawer
        open={open} title={title} wide={wide}
        onClose={() => {
          setOpen(false);
          onClosed?.();
        }}
      >
        {children(() => setOpen(false))}
      </Drawer>
    </>
  );
}
