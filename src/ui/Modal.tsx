import { useEffect, useRef, type ReactNode } from 'react';
import { motion } from 'framer-motion';
import { Icon } from './Icons';

export function Modal({ title, kicker, onClose, children, wide }: { title: string; kicker: string; onClose: () => void; children: ReactNode; wide?: boolean }) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const before = document.activeElement as HTMLElement | null;
    ref.current?.focus();
    return () => before?.focus();
  }, []);
  const trap = (e: React.KeyboardEvent) => {
    if (e.key !== 'Tab') return;
    const f = [...ref.current!.querySelectorAll<HTMLElement>('button:not(:disabled), input, select, textarea, a[href]')];
    if (!f.length) return;
    const edge = e.shiftKey ? f[0] : f[f.length - 1];
    if (document.activeElement === edge || document.activeElement === ref.current) { e.preventDefault(); (e.shiftKey ? f[f.length - 1] : f[0]).focus(); }
  };
  return (
    <motion.div className="scrim" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={(e) => e.target === e.currentTarget && onClose()}>
      <motion.div
        ref={ref} tabIndex={-1} onKeyDown={trap}
        className={`modal glass${wide ? ' wide' : ''}`} role="dialog" aria-modal="true" aria-label={title}
        initial={{ y: 28, scale: 0.97 }} animate={{ y: 0, scale: 1 }} exit={{ y: 20, scale: 0.98 }}
      >
        <header>
          <div><p className="kicker">{kicker}</p><h2>{title}</h2></div>
          <button className="btn icon" onClick={onClose} aria-label="Close"><Icon name="close" /></button>
        </header>
        <div className="modal-body">{children}</div>
      </motion.div>
    </motion.div>
  );
}
