import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { articles, getRelated, type Article } from "@/data/articles";

const container = {
  hidden: {},
  show: { transition: { staggerChildren: 0.12 } },
};
const item = {
  hidden: { opacity: 0, y: 32 },
  show: { opacity: 1, y: 0, transition: { duration: 0.6, ease: [0.22, 1, 0.36, 1] } },
};

function ArticleCard({ article }: { article: Article }) {
  const [expanded, setExpanded] = useState(false);
  const related = getRelated(article);

  return (
    <motion.article
      variants={item}
      data-article={article.id}
      className="border border-white/8 rounded-xl overflow-hidden bg-[#0d0d1e]"
    >
      <div
        className="p-6 cursor-pointer"
        onClick={() => setExpanded((v) => !v)}
      >
        <div className="flex items-center gap-3 mb-3">
          <span
            className="text-[11px] font-semibold tracking-widest uppercase"
            style={{ color: article.accentColor }}
          >
            {article.category}
          </span>
          <span className="text-[11px] text-white/25 font-mono">{article.readingTime} min</span>
          <span className="ml-auto text-white/20 text-xs">{expanded ? "collapse ↑" : "expand ↓"}</span>
        </div>
        <h2 className="text-xl font-serif font-normal leading-snug text-[#d4d8f0] mb-3">
          {article.title}
        </h2>
        <p className="text-sm leading-relaxed text-[#8890b0]">
          {article.teaser}
        </p>
      </div>

      <AnimatePresence>
        {expanded && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
            className="overflow-hidden"
          >
            <div className="px-6 pb-6 border-t border-white/5 pt-6 space-y-4">
              {article.body.map((para, i) => (
                <p key={i} className="text-sm font-serif leading-relaxed text-[#9aa0c0]">
                  {para}
                </p>
              ))}

              <div className="pt-4 border-t border-white/5">
                <p className="text-[10px] tracking-widest uppercase text-white/25 mb-3 font-sans">Rabbit holes</p>
                <div className="flex flex-wrap gap-2">
                  {article.tags.map((tag) => (
                    <span
                      key={tag}
                      className="text-xs px-2.5 py-1 rounded-full border border-white/10 text-[#8890b0] hover:border-white/30 hover:text-white/70 transition-colors cursor-pointer font-sans"
                    >
                      {tag}
                    </span>
                  ))}
                </div>
              </div>

              {related.length > 0 && (
                <div className="pt-4 border-t border-white/5">
                  <p className="text-[10px] tracking-widest uppercase text-white/25 mb-3 font-sans">Related threads</p>
                  <div className="space-y-2">
                    {related.map((r) => (
                      <div key={r.id} className="flex items-start gap-2 group cursor-pointer">
                        <span
                          className="flex-shrink-0 mt-1.5 w-1.5 h-1.5 rounded-full"
                          style={{ backgroundColor: r.accentColor }}
                        />
                        <span className="text-sm text-[#7880a0] group-hover:text-[#aab0d0] transition-colors font-sans leading-snug">
                          {r.title}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.article>
  );
}

export default function DeepDiveLayout() {
  return (
    <div className="min-h-screen bg-[#07070f] text-[#d4d8f0] font-serif">
      <header className="max-w-3xl mx-auto px-6 pt-12 pb-8">
        <div className="flex items-baseline gap-4 mb-6">
          <h1 className="text-xs font-sans font-semibold tracking-widest uppercase text-[#f59e0b]">
            Deep Dive
          </h1>
          <div className="flex-1 h-px bg-gradient-to-r from-[#f59e0b]/20 to-transparent" />
        </div>
        <p className="text-3xl font-serif font-light text-[#c8ccec] leading-snug">
          You have time tonight.
          <br />
          <span className="text-[#6870a0]">Go down the rabbit hole.</span>
        </p>
      </header>

      <motion.div
        className="max-w-3xl mx-auto px-6 pb-20 space-y-4"
        variants={container}
        initial="hidden"
        animate="show"
      >
        {articles.map((article) => (
          <ArticleCard key={article.id} article={article} />
        ))}
      </motion.div>
    </div>
  );
}
