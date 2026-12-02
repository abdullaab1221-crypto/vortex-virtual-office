import { AnimatePresence, motion } from 'framer-motion';
import { COMPANY_NAME } from '../data/config';
import { Mark } from './Brand';

export function Loader({ done }: { done: boolean }) {
  return (
    <AnimatePresence>
      {!done && (
        <motion.div className="loader" exit={{ opacity: 0 }} transition={{ duration: 0.7 }} role="status">
          <Mark size={74} />
          <b>VORTEX</b>
          <span>{COMPANY_NAME}</span>
          <i />
          <small>Preparing the virtual office…</small>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
