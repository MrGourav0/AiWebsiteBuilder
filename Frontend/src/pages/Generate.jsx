import { useEffect, useRef, useState } from "react";
import { motion } from "framer-motion";
import { useDispatch, useSelector } from "react-redux";
import { useNavigate } from "react-router-dom";
import { LuCoins, LuSparkles, LuWand } from "react-icons/lu";
import Navbar from "../components/Navbar.jsx";
import { apiClient, getApiErrorMessage } from "../config/api.js";
import { setUserData } from "../redux/userSlice.js";

const SAMPLE_PROMPTS = [
  "Create a modern specialty coffee shop website with menu, story, and contact form",
  "Build a clean SaaS analytics landing page with pricing tiers and interactive FAQ",
  "Design a developer portfolio showcasing full-stack projects, skills, and contact section",
  "Create a boutique fitness studio website with class schedule, trainers, and membership plans",
];

const GENERATION_STAGES = [
  "Analyzing your prompt...",
  "Designing responsive layout & typography...",
  "Writing HTML, CSS, and interactive JS...",
  "Polishing mobile breakpoints...",
  "Saving website to your workspace...",
];

function Generate() {
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const userData = useSelector((state) => state.user.userData);

  const [prompt, setPrompt] = useState("");
  const [progress, setProgress] = useState(0);
  const [statusMessage, setStatusMessage] = useState("");
  const [errorMessage, setErrorMessage] = useState("");
  const [isGenerating, setIsGenerating] = useState(false);
  const timerRef = useRef(null);

  useEffect(() => {
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, []);

  const Handlegeneratewebsite = async () => {
    if (!prompt.trim() || isGenerating) return;

    setErrorMessage("");
    setIsGenerating(true);
    setProgress(12);
    setStatusMessage(GENERATION_STAGES[0]);

    let stageIndex = 0;
    timerRef.current = setInterval(() => {
      stageIndex = Math.min(stageIndex + 1, GENERATION_STAGES.length - 1);
      setStatusMessage(GENERATION_STAGES[stageIndex]);
      setProgress((prev) => Math.min(prev + 16, 90));
    }, 1400);

    try {
      const result = await apiClient.post("/website/generate", { prompt });

      if (timerRef.current) clearInterval(timerRef.current);
      setProgress(100);
      setStatusMessage("Website ready! Opening editor...");

      if (typeof result.data?.remainingCredit === "number" && userData) {
        dispatch(
          setUserData({
            ...userData,
            credit: result.data.remainingCredit,
          }),
        );
      }

      setTimeout(() => {
        setIsGenerating(false);
        setProgress(0);
        setStatusMessage("");
        if (result.data?.websiteId) {
          navigate(`/editor/${result.data.websiteId}`);
        } else {
          navigate("/dashbord");
        }
      }, 600);
    } catch (error) {
      if (timerRef.current) clearInterval(timerRef.current);
      const msg = getApiErrorMessage(
        error,
        "Failed to generate website. Please try again.",
      );
      setErrorMessage(msg);
      setIsGenerating(false);
      setProgress(0);
      setStatusMessage("");
    }
  };

  return (
    <div className="min-h-screen bg-zinc-950 text-zinc-100 relative overflow-x-hidden">
      <div className="pointer-events-none fixed inset-0 bg-grid-subtle opacity-50" />
      <div className="pointer-events-none fixed -top-36 left-1/2 -translate-x-1/2 h-96 w-[640px] rounded-full bg-violet-600/15 blur-[120px]" />

      <Navbar backTo="/dashbord" backLabel="Back to Dashboard" />

      <main className="relative z-10 max-w-4xl mx-auto px-5 py-14">
        <div className="text-center mb-10">
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            className="inline-flex items-center gap-2 rounded-full border border-indigo-500/30 bg-indigo-500/10 px-3.5 py-1 text-xs font-medium text-indigo-300 mb-4"
          >
            <LuCoins size={14} className="text-amber-400" />
            50 credits per generation
          </motion.div>

          <motion.h1
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45 }}
            className="text-3xl sm:text-5xl font-extrabold tracking-tight text-white"
          >
            Build Websites With{" "}
            <span className="bg-gradient-to-r from-indigo-400 to-violet-400 bg-clip-text text-transparent">
              Real AI Power
            </span>
          </motion.h1>

          <motion.p
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.15 }}
            className="mt-3 text-sm sm:text-base text-zinc-400 max-w-xl mx-auto"
          >
            Describe your website idea and let AI generate it instantly with AI
            Website Builder.
          </motion.p>
        </div>

        <motion.div
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45 }}
          className="rounded-2xl border border-white/10 bg-zinc-900/75 backdrop-blur-xl p-6 shadow-2xl"
        >
          <label
            htmlFor="website-prompt"
            className="block text-xs font-semibold uppercase tracking-wider text-zinc-400 mb-2.5"
          >
            Website Prompt
          </label>
          <textarea
            id="website-prompt"
            value={prompt}
            onChange={(e) => setPrompt(e.target.value)}
            placeholder="Describe your brand, sections, color palette, and features..."
            className="w-full h-40 rounded-xl border border-white/10 bg-zinc-950 p-4 text-sm text-white placeholder:text-zinc-500 outline-none focus:border-indigo-500 transition resize-none"
          />

          <div className="mt-4 flex flex-wrap gap-2">
            {SAMPLE_PROMPTS.map((sample, idx) => (
              <button
                key={idx}
                type="button"
                disabled={isGenerating}
                onClick={() => setPrompt(sample)}
                className="rounded-lg border border-white/10 bg-white/5 px-3 py-1.5 text-xs text-zinc-300 hover:border-indigo-500/40 hover:bg-indigo-500/10 hover:text-white transition cursor-pointer disabled:opacity-50 text-left"
              >
                <LuWand className="inline mr-1.5 text-indigo-400" size={12} />
                {sample.slice(0, 48)}...
              </button>
            ))}
          </div>

          {errorMessage && (
            <div className="mt-4 rounded-xl border border-red-500/30 bg-red-500/10 px-4 py-2.5 text-sm text-red-300">
              {errorMessage}
            </div>
          )}

          <div className="mt-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <span className="text-xs text-zinc-400">
              Generates a responsive single-file HTML/CSS/JS site with live
              preview.
            </span>

            <button
              onClick={Handlegeneratewebsite}
              disabled={isGenerating || !prompt.trim()}
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-indigo-500 to-violet-600 px-6 py-3 text-sm font-semibold text-white shadow-lg shadow-indigo-500/25 hover:brightness-110 transition cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <LuSparkles size={17} />
              {isGenerating ? "Generating..." : "Generate Website"}
            </button>
          </div>

          {isGenerating && (
            <div className="mt-6 border-t border-white/10 pt-5">
              <div className="flex items-center justify-between text-xs text-zinc-300 mb-2">
                <span>{statusMessage}</span>
                <span className="tabular-nums text-indigo-300 font-semibold">
                  {Math.round(progress)}%
                </span>
              </div>
              <div className="w-full h-2.5 bg-white/10 rounded-full overflow-hidden">
                <motion.div
                  className="h-2.5 rounded-full bg-gradient-to-r from-indigo-500 via-violet-500 to-fuchsia-500"
                  initial={{ width: 0 }}
                  animate={{ width: `${progress}%` }}
                  transition={{ ease: "easeInOut", duration: 0.4 }}
                />
              </div>
            </div>
          )}
        </motion.div>
      </main>
    </div>
  );
}

export default Generate;
