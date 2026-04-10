// src/components/ToastContainer.jsx
import { motion, AnimatePresence } from "framer-motion";
import { CheckCircle, XCircle, Info, X } from "lucide-react";

const icons = {
  success: <CheckCircle size={18} />,
  error:   <XCircle    size={18} />,
  info:    <Info        size={18} />,
};

const styles = {
  success: "bg-emerald-500 text-white",
  error:   "bg-red-500   text-white",
  info:    "bg-primary-600 text-white",
};

export default function ToastContainer({ toasts, onDismiss }) {
  return (
    <div className="fixed top-5 right-5 z-[100] flex flex-col gap-2 w-80 pointer-events-none">
      <AnimatePresence>
        {toasts.map((t) => (
          <motion.div
            key={t.id}
            initial={{ opacity: 0, x: 40, scale: 0.95 }}
            animate={{ opacity: 1, x: 0,  scale: 1    }}
            exit={{   opacity: 0, x: 40,  scale: 0.95 }}
            transition={{ type: "spring", stiffness: 350, damping: 28 }}
            className={`flex items-center gap-3 px-4 py-3 rounded-2xl shadow-lg text-sm font-medium pointer-events-auto ${styles[t.type] || styles.info}`}
          >
            <span className="shrink-0">{icons[t.type] || icons.info}</span>
            <span className="flex-1">{t.message}</span>
            <button onClick={() => onDismiss(t.id)} className="shrink-0 opacity-70 hover:opacity-100 transition">
              <X size={15} />
            </button>
          </motion.div>
        ))}
      </AnimatePresence>
    </div>
  );
}
