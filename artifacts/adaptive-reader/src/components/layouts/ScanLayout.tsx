import { motion } from "framer-motion";
import { articles } from "@/data/articles";

const container = {
  hidden: {},
  show: { transition: { staggerChildren: 0.04 } },
};
const item = {
  hidden: { opacity: 0, y: 16 },
  show: { opacity: 1, y: 0, transition: { duration: 0.25 } },
};

export default function ScanLayout() {
  return (
    <div className="min-h-screen bg-[#09090f] text-[#e0e0ef] font-sans">
      <header className="sticky top-0 z-10 bg-[#09090f]/90 backdrop-blur border-b border-white/5 px-4 py-3 flex items-center justify-between">
        <span className="text-xs font-semibold tracking-widest uppercase text-[#6c63ff]">Headlines</span>
        <span className="text-xs text-white/30">{new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}</span>
      </header>

      <motion.div
        className="px-3 py-3 space-y-[2px]"
        variants={container}
        initial="hidden"
        animate="show"
      >
        {articles.map((article, i) => (
          <motion.div
            key={article.id}
            variants={item}
            data-article={article.id}
            className="group flex items-start gap-3 px-3 py-3 rounded-lg hover:bg-white/5 cursor-pointer transition-colors"
          >
            <span
              className="mt-1 flex-shrink-0 w-2 h-2 rounded-full"
              style={{ backgroundColor: article.accentColor }}
            />
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2 mb-0.5">
                <span className="text-[10px] uppercase tracking-widest font-semibold" style={{ color: article.accentColor }}>
                  {article.category}
                </span>
                <span className="text-[10px] text-white/20">{article.readingTime}m</span>
              </div>
              <p className="text-sm font-medium leading-snug text-[#dde0ef] group-hover:text-white transition-colors line-clamp-2">
                {article.title}
              </p>
            </div>
            <span className="flex-shrink-0 text-xs text-white/15 font-mono pt-0.5">{String(i + 1).padStart(2, "0")}</span>
          </motion.div>
        ))}
      </motion.div>

      <div className="h-16" />
    </div>
  );
}
