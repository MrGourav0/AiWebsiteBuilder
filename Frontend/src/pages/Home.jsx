import { useState } from "react";
import { motion } from "framer-motion";
import { useSelector } from "react-redux";
import { useNavigate } from "react-router-dom";
import {
  LuCode,
  LuGlobe,
  LuLayers,
  LuSparkles,
  LuWand,
  LuZap,
} from "react-icons/lu";
import Login from "../components/Login.jsx";
import Navbar from "../components/Navbar.jsx";

function Home() {
  const features = [
    {
      icon: LuWand,
      title: "Prompt to Complete Code",
      description:
        "Describe your layout, palette, and sections in plain English and generate clean, single-file HTML, CSS, and JS.",
    },
    {
      icon: LuCode,
      title: "Live Split IDE & Monaco",
      description:
        "Preview changes instantly alongside an embedded Monaco HTML editor and iterative AI modification chat.",
    },
    {
      icon: LuGlobe,
      title: "One-Click Slug Preview",
      description:
        "Publish any project to a shareable preview route with responsive layout adaptation out of the box.",
    },
  ];

  const [openlogin, setopenlogin] = useState(false);
  const userData = useSelector((state) => state.user.userData);
  const navigate = useNavigate();

  return (
    <div className="min-h-screen flex flex-col bg-zinc-950 text-zinc-100 relative overflow-x-hidden">
      <div className="pointer-events-none fixed inset-0 bg-grid-subtle opacity-60" />
      <div className="pointer-events-none fixed -top-40 left-1/2 -translate-x-1/2 h-[420px] w-[720px] rounded-full bg-indigo-600/20 blur-[120px]" />

      <Navbar onOpenLogin={() => setopenlogin(true)} />

      <main className="relative z-10 flex-1 max-w-6xl w-full mx-auto px-5 pt-16 pb-20">
        <section className="text-center max-w-3xl mx-auto">
          <motion.div
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4 }}
            className="inline-flex items-center gap-2 rounded-full border border-indigo-500/30 bg-indigo-500/10 px-4 py-1.5 text-xs font-medium text-indigo-300 mb-6"
          >
            <LuZap size={14} className="text-indigo-400" />
            Powered by Groq AI & Monaco Editor
          </motion.div>

          <motion.h1
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.05 }}
            className="text-4xl sm:text-6xl font-extrabold tracking-tight text-white leading-[1.1]"
          >
            Build Stunning Websites With{" "}
            <span className="bg-gradient-to-r from-indigo-400 via-violet-400 to-fuchsia-400 bg-clip-text text-transparent">
              AI Website Builder
            </span>
          </motion.h1>

          <motion.p
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.12 }}
            className="mt-5 text-base sm:text-lg text-zinc-400 leading-relaxed"
          >
            Describe your idea and generate a responsive, production-ready
            website in seconds—then refine it with AI chat and live code editing.
          </motion.p>

          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.18 }}
            className="mt-8 flex flex-wrap items-center justify-center gap-4"
          >
            {!userData ? (
              <button
                onClick={() => setopenlogin(true)}
                className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-indigo-500 to-violet-600 px-6 py-3 text-sm font-semibold text-white shadow-lg shadow-indigo-500/25 hover:brightness-110 transition cursor-pointer"
              >
                <LuSparkles size={17} />
                Get Started Free
              </button>
            ) : (
              <button
                onClick={() => navigate("/dashbord")}
                className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-indigo-500 to-violet-600 px-6 py-3 text-sm font-semibold text-white shadow-lg shadow-indigo-500/25 hover:brightness-110 transition cursor-pointer"
              >
                <LuLayers size={17} />
                Go to Dashboard
              </button>
            )}

            <button
              onClick={() =>
                userData ? navigate("/generate") : navigate("/pricing")
              }
              className="inline-flex items-center gap-2 rounded-xl border border-white/15 bg-white/5 px-6 py-3 text-sm font-semibold text-zinc-200 hover:bg-white/10 transition cursor-pointer"
            >
              {userData ? "New Prompt" : "View Pricing"}
            </button>
          </motion.div>
        </section>

        <motion.section
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.55, delay: 0.24 }}
          className="mt-16 rounded-2xl border border-white/10 bg-zinc-900/70 p-2 backdrop-blur-xl shadow-2xl"
        >
          <div className="flex items-center justify-between border-b border-white/10 px-4 py-2.5">
            <div className="flex items-center gap-2">
              <span className="h-3 w-3 rounded-full bg-red-500/80" />
              <span className="h-3 w-3 rounded-full bg-amber-400/80" />
              <span className="h-3 w-3 rounded-full bg-emerald-500/80" />
            </div>
            <span className="rounded-md bg-white/5 px-3 py-1 text-xs text-zinc-400 font-mono">
              prompt → live-preview → deploy
            </span>
            <div className="w-10" />
          </div>
          <div className="grid md:grid-cols-3 gap-5 p-6">
            {features.map((feat, idx) => {
              const Icon = feat.icon;
              return (
                <div
                  key={idx}
                  className="rounded-xl border border-white/10 bg-zinc-950/70 p-6 text-left hover:border-indigo-500/40 transition"
                >
                  <div className="mb-4 flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-500/15 text-indigo-400 border border-indigo-500/20">
                    <Icon size={20} />
                  </div>
                  <h3 className="text-base font-semibold text-white mb-2">
                    {feat.title}
                  </h3>
                  <p className="text-sm text-zinc-400 leading-relaxed">
                    {feat.description}
                  </p>
                </div>
              );
            })}
          </div>
        </motion.section>
      </main>

      <footer className="relative z-10 border-t border-white/10 py-6 text-center text-xs text-zinc-500">
        &copy; {new Date().getFullYear()}{" "}
        <span className="text-zinc-300 font-medium">AI Website Builder</span> ·
        Maintained by Gourav Verma
      </footer>

      {openlogin && (
        <Login
          open={openlogin}
          closelogin={() => setopenlogin(false)}
          setopenlogin={setopenlogin}
        />
      )}
    </div>
  );
}

export default Home;
