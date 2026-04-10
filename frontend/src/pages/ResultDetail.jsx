// src/pages/ResultDetail.jsx
import { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { getResultById } from "../services/api";
import ResultCard from "../components/ResultCard";
import { ResultSkeleton } from "../components/Loader";
import { ArrowLeft, AlertTriangle } from "lucide-react";

export default function ResultDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [result,  setResult]  = useState(null);
  const [loading, setLoading] = useState(true);
  const [error,   setError]   = useState("");

  useEffect(() => {
    if (!id) return;
    (async () => {
      setLoading(true);
      try {
        const data = await getResultById(id);
        setResult(data);
      } catch (err) {
        setError(err.response?.data?.detail || "Result not found.");
      } finally {
        setLoading(false);
      }
    })();
  }, [id]);

  return (
    <div className="min-h-screen bg-surface-50 dark:bg-surface-900 pt-20">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <button
          onClick={() => navigate(-1)}
          className="flex items-center gap-2 text-sm text-slate-500 hover:text-slate-800 dark:hover:text-white mb-6 transition"
        >
          <ArrowLeft size={16} /> Back to History
        </button>

        {loading ? (
          <div className="card p-6"><ResultSkeleton /></div>
        ) : error ? (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="card p-12 text-center"
          >
            <AlertTriangle size={32} className="text-red-400 mx-auto mb-3" />
            <p className="font-semibold text-slate-700 dark:text-slate-300">{error}</p>
            <button onClick={() => navigate("/history")} className="btn-secondary btn-sm mt-5">
              Go to History
            </button>
          </motion.div>
        ) : (
          <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }}>
            <h1 className="section-title mb-6">Result Detail</h1>
            <ResultCard result={result} />
          </motion.div>
        )}
      </div>
    </div>
  );
}
