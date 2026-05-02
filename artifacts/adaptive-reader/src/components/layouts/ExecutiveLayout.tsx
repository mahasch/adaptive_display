import { motion } from "framer-motion";
import { articles } from "@/data/articles";

const container = {
  hidden: {},
  show: { transition: { staggerChildren: 0.06 } },
};
const item = {
  hidden: { opacity: 0, x: -12 },
  show: { opacity: 1, x: 0, transition: { duration: 0.3 } },
};

export default function ExecutiveLayout() {
  const categories = Array.from(new Set(articles.map((a) => a.category)));

  return (
    <div className="min-h-screen bg-[#f2f4f7] text-[#111] font-sans">
      <header className="bg-white border-b border-[#e0e4ed] px-6 py-4 flex items-center justify-between">
        <div>
          <span className="text-xs font-semibold tracking-widest uppercase text-[#0070f3]">Briefing</span>
          <p className="text-sm font-medium text-[#111] mt-0.5">
            {articles.length} stories · {new Date().toLocaleDateString("en-US", { month: "short", day: "numeric" })}
          </p>
        </div>
        <div className="hidden sm:flex gap-2">
          {categories.slice(0, 4).map((cat) => (
            <span
              key={cat}
              className="text-[11px] font-medium px-2 py-1 rounded bg-[#eef2ff] text-[#3b5bdb] cursor-pointer hover:bg-[#dbe4ff] transition-colors"
            >
              {cat}
            </span>
          ))}
        </div>
      </header>

      <motion.div
        className="max-w-5xl mx-auto px-4 py-6 space-y-3"
        variants={container}
        initial="hidden"
        animate="show"
      >
        {articles.map((article) => (
          <motion.div
            key={article.id}
            variants={item}
            data-article={article.id}
            className="bg-white rounded-lg border border-[#e0e4ed] p-5 hover:border-[#0070f3]/30 hover:shadow-sm transition-all cursor-pointer group"
          >
            <div className="flex items-start gap-4">
              <div
                className="flex-shrink-0 w-1 self-stretch rounded-full"
                style={{ backgroundColor: article.accentColor }}
              />
              <div className="flex-1 min-w-0">
                <div className="flex flex-wrap items-center gap-2 mb-2">
                  <span
                    className="text-[11px] font-bold tracking-widest uppercase"
                    style={{ color: article.accentColor }}
                  >
                    {article.category}
                  </span>
                  <span className="text-[11px] text-[#9098a9]">{article.readingTime}m read</span>
                </div>
                <h3 className="text-base font-semibold leading-snug text-[#111] group-hover:text-[#0070f3] transition-colors mb-3">
                  {article.title}
                </h3>
                <ul className="space-y-1.5">
                  {article.summary.map((point, i) => (
                    <li key={i} className="flex items-start gap-2">
                      <span className="flex-shrink-0 mt-1.5 w-1.5 h-1.5 rounded-full bg-[#cbd2e0]" />
                      <span className="text-sm text-[#4a5568] leading-snug">{point}</span>
                    </li>
                  ))}
                </ul>
              </div>
              <div className="flex-shrink-0 hidden sm:flex flex-col items-end gap-1 pt-0.5">
                <span className="text-xs font-mono text-[#9098a9]">#{articles.indexOf(article) + 1}</span>
              </div>
            </div>
          </motion.div>
        ))}
      </motion.div>
    </div>
  );
}
