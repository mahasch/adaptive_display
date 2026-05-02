import { motion } from "framer-motion";
import { articles } from "@/data/articles";

const container = {
  hidden: {},
  show: { transition: { staggerChildren: 0.1 } },
};
const item = {
  hidden: { opacity: 0, y: 24 },
  show: { opacity: 1, y: 0, transition: { duration: 0.5, ease: [0.22, 1, 0.36, 1] } },
};

export default function FocusLayout() {
  return (
    <div className="min-h-screen bg-[#faf8f3] text-[#1a1a1a] font-serif">
      <header className="max-w-2xl mx-auto px-6 pt-12 pb-8 border-b border-[#e8e0d0]">
        <h1 className="text-xs font-sans font-semibold tracking-widest uppercase text-[#2d6a4f] mb-2">
          Morning Edition
        </h1>
        <p className="text-3xl font-serif font-light text-[#1a1a1a] leading-tight">
          {new Date().toLocaleDateString("en-US", { weekday: "long", month: "long", day: "numeric" })}
        </p>
      </header>

      <motion.div
        className="max-w-2xl mx-auto px-6 py-10 space-y-14"
        variants={container}
        initial="hidden"
        animate="show"
      >
        {articles.map((article) => (
          <motion.article
            key={article.id}
            variants={item}
            data-article={article.id}
            className="group cursor-pointer"
          >
            <div className="flex items-center gap-3 mb-3">
              <span
                className="text-xs font-sans font-semibold tracking-widest uppercase"
                style={{ color: article.accentColor }}
              >
                {article.category}
              </span>
              <span className="text-xs font-sans text-[#b0a898]">· {article.readingTime} min read</span>
            </div>
            <h2 className="text-2xl font-serif font-normal leading-snug mb-3 text-[#1a1a1a] group-hover:text-[#2d6a4f] transition-colors">
              {article.title}
            </h2>
            <p className="text-base font-serif leading-relaxed text-[#4a4237] line-clamp-3">
              {article.teaser}
            </p>
            <div className="mt-4 flex flex-wrap gap-2">
              {article.tags.slice(0, 3).map((tag) => (
                <span
                  key={tag}
                  className="text-[11px] font-sans px-2 py-0.5 rounded bg-[#f0ebe3] text-[#7a7065]"
                >
                  {tag}
                </span>
              ))}
            </div>
          </motion.article>
        ))}
      </motion.div>
    </div>
  );
}
