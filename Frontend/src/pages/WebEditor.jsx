import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import {
  FaRocket,
  FaCode,
  FaEye,
  FaTimes,
  FaHome,
  FaArrowLeft,
} from "react-icons/fa";
import {
  LuLaptop,
  LuSend,
  LuSmartphone,
  LuSparkles,
  LuTablet,
} from "react-icons/lu";
import Editor from "@monaco-editor/react";
import { useDispatch, useSelector } from "react-redux";
import { apiClient } from "../config/api.js";
import { setUserData } from "../redux/userSlice.js";

const VIEWPORT_WIDTHS = {
  desktop: "w-full",
  tablet: "w-[768px] max-w-full",
  mobile: "w-[390px] max-w-full",
};

function WebEditor() {
  const { id } = useParams();
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const userData = useSelector((state) => state.user.userData);

  const [website, setWebsite] = useState(null);
  const [err, setError] = useState("");
  const [code, setCode] = useState("");
  const [message, setMessage] = useState([]);
  const [prompt, setPrompt] = useState("");
  const [loading, setLoading] = useState(false);
  const [deploying, setDeploying] = useState(false);
  const [showCodeDrawer, setShowCodeDrawer] = useState(false);
  const [showFullPreview, setShowFullPreview] = useState(false);
  const [viewport, setViewport] = useState("desktop");
  const [actionError, setActionError] = useState("");

  const handleUpdate = async () => {
    if (!prompt.trim() || loading) return;

    setActionError("");
    setLoading(true);
    const currentPrompt = prompt;
    setMessage((prev) => [...prev, { role: "user", content: currentPrompt }]);
    setPrompt("");

    try {
      const result = await apiClient.post(`/website/update/${id}`, {
        prompt: currentPrompt,
      });

      setMessage((prev) => [
        ...prev,
        { role: "ai", content: result.data.message },
      ]);
      setCode(result.data.code);

      if (typeof result.data?.remainingCredit === "number" && userData) {
        dispatch(
          setUserData({
            ...userData,
            credit: result.data.remainingCredit,
          }),
        );
      }
    } catch (error) {
      setActionError(
        error?.response?.data?.message || "Failed to update website.",
      );
    } finally {
      setLoading(false);
    }
  };

  const handleDeploy = async () => {
    setDeploying(true);
    setActionError("");
    try {
      const res = await apiClient.get(`/website/deploy/${id}`);
      if (res.data?.url) {
        setWebsite((prev) =>
          prev ? { ...prev, deployed: true, deployUrl: res.data.url } : prev,
        );
        window.open(res.data.url, "_blank", "noopener,noreferrer");
      }
    } catch (error) {
      setActionError(
        error?.response?.data?.message || "Failed to deploy website.",
      );
    } finally {
      setDeploying(false);
    }
  };

  useEffect(() => {
    const fetchWebsite = async () => {
      try {
        const res = await apiClient.get(`/website/getwebsite/${id}`);
        setWebsite(res.data);
        setCode(res.data.latestcode);
        setMessage(res.data.converasation || []);
      } catch (fetchErr) {
        setError(
          fetchErr?.response?.data?.message || "Error loading website",
        );
      }
    };

    fetchWebsite();
  }, [id]);

  if (err) {
    return (
      <div className="h-screen flex flex-col items-center justify-center gap-4 bg-zinc-950 text-zinc-200 px-4">
        <p className="text-red-400 text-base">{err}</p>
        <button
          onClick={() => navigate("/dashbord")}
          className="rounded-xl border border-white/15 bg-white/5 px-4 py-2 text-sm hover:bg-white/10 transition cursor-pointer"
        >
          Back to Dashboard
        </button>
      </div>
    );
  }

  if (!website) {
    return (
      <div className="h-screen flex items-center justify-center bg-zinc-950 text-zinc-400 text-sm">
        Loading editor...
      </div>
    );
  }

  return (
    <div className="h-screen flex flex-col bg-zinc-950 text-zinc-100 overflow-hidden">
      <header className="flex flex-wrap items-center justify-between gap-3 px-4 py-2.5 border-b border-white/10 bg-zinc-950/90 backdrop-blur-xl">
        <div className="flex items-center gap-3 min-w-0">
          <button
            onClick={() => navigate("/dashbord")}
            className="flex items-center gap-2 rounded-lg border border-white/10 bg-white/5 px-3 py-1.5 text-xs font-medium text-zinc-300 hover:bg-white/10 hover:text-white transition cursor-pointer"
          >
            <FaArrowLeft size={11} />
            Dashboard
          </button>
          <h2 className="truncate font-semibold text-sm sm:text-base text-white max-w-[220px] sm:max-w-xs">
            {website.title}
          </h2>
        </div>

        <div className="hidden md:flex items-center gap-1 rounded-xl border border-white/10 bg-zinc-900 p-1">
          {[
            { id: "desktop", icon: LuLaptop, label: "Desktop" },
            { id: "tablet", icon: LuTablet, label: "Tablet" },
            { id: "mobile", icon: LuSmartphone, label: "Mobile" },
          ].map((item) => {
            const Icon = item.icon;
            return (
              <button
                key={item.id}
                onClick={() => setViewport(item.id)}
                title={item.label}
                className={`rounded-lg p-1.5 transition cursor-pointer ${
                  viewport === item.id
                    ? "bg-indigo-500/20 text-indigo-300"
                    : "text-zinc-400 hover:text-white"
                }`}
              >
                <Icon size={16} />
              </button>
            );
          })}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            className="flex items-center gap-1.5 rounded-lg border border-white/10 bg-white/5 px-3 py-1.5 text-xs font-medium text-zinc-200 hover:bg-white/10 transition cursor-pointer"
            onClick={() => setShowFullPreview(true)}
          >
            <FaEye size={12} />
            Full Preview
          </button>

          <button
            className="flex items-center gap-1.5 rounded-lg border border-white/10 bg-white/5 px-3 py-1.5 text-xs font-medium text-zinc-200 hover:bg-white/10 transition cursor-pointer"
            onClick={() => setShowCodeDrawer(true)}
          >
            <FaCode size={12} />
            Code Editor
          </button>

          <button
            disabled={deploying}
            onClick={handleDeploy}
            className="flex items-center gap-1.5 rounded-lg bg-gradient-to-r from-indigo-500 to-violet-600 px-3.5 py-1.5 text-xs font-semibold text-white shadow-md shadow-indigo-500/20 hover:brightness-110 transition cursor-pointer disabled:opacity-60"
          >
            <FaRocket size={11} />
            {deploying ? "Deploying..." : "Deploy"}
          </button>

          <button
            className="flex items-center gap-1.5 rounded-lg border border-white/10 bg-white/5 px-3 py-1.5 text-xs font-medium text-zinc-300 hover:bg-white/10 transition cursor-pointer"
            onClick={() => navigate("/")}
          >
            <FaHome size={12} />
            Home
          </button>
        </div>
      </header>

      <div className="flex flex-1 flex-col lg:flex-row overflow-hidden">
        <aside className="w-full lg:w-[34%] h-[42%] lg:h-full border-b lg:border-b-0 lg:border-r border-white/10 bg-zinc-900/50 flex flex-col">
          <div className="flex items-center justify-between px-4 py-2.5 border-b border-white/10 text-xs text-zinc-400">
            <span className="flex items-center gap-1.5 font-semibold text-zinc-200">
              <LuSparkles size={14} className="text-indigo-400" />
              AI Design Assistant
            </span>
            <span>25 credits / update</span>
          </div>

          <div className="flex-1 overflow-y-auto p-4 space-y-3">
            {message.map((msg, index) => (
              <motion.div
                key={index}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.2 }}
                className={`rounded-2xl px-4 py-2.5 text-sm leading-relaxed max-w-[85%] ${
                  msg.role === "user"
                    ? "ml-auto bg-gradient-to-r from-indigo-500 to-violet-600 text-white"
                    : "border border-white/10 bg-zinc-800/80 text-zinc-200"
                }`}
              >
                {msg.content}
              </motion.div>
            ))}
          </div>

          {actionError && (
            <div className="mx-4 mb-2 rounded-lg border border-red-500/30 bg-red-500/10 px-3 py-2 text-xs text-red-300">
              {actionError}
            </div>
          )}

          <div className="p-3 border-t border-white/10 bg-zinc-950/60 flex gap-2">
            <input
              value={prompt}
              onChange={(e) => setPrompt(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter") handleUpdate();
              }}
              type="text"
              placeholder="Ask AI to modify layout, colors, or content..."
              className="flex-1 rounded-xl border border-white/10 bg-zinc-900 px-3.5 py-2.5 text-sm text-white placeholder:text-zinc-500 outline-none focus:border-indigo-500 transition"
            />

            <button
              onClick={handleUpdate}
              disabled={loading || !prompt.trim()}
              className="inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-indigo-500 to-violet-600 px-4 py-2.5 text-xs font-semibold text-white hover:brightness-110 transition cursor-pointer disabled:opacity-50"
            >
              <LuSend size={14} />
              {loading ? "Updating..." : "Ask"}
            </button>
          </div>
        </aside>

        <section className="flex-1 bg-zinc-950 p-3 sm:p-4 flex justify-center overflow-auto">
          <div
            className={`${VIEWPORT_WIDTHS[viewport]} h-full rounded-xl overflow-hidden border border-white/10 bg-white shadow-2xl transition-all duration-300`}
          >
            <iframe
              srcDoc={code}
              title="preview"
              className="w-full h-full border-none"
            />
          </div>
        </section>
      </div>

      <AnimatePresence>
        {showCodeDrawer && (
          <motion.div
            initial={{ x: "100%" }}
            animate={{ x: 0 }}
            exit={{ x: "100%" }}
            transition={{ duration: 0.25 }}
            className="fixed top-0 right-0 w-full md:w-[55%] h-full bg-zinc-950 border-l border-white/10 z-50 flex flex-col shadow-2xl"
          >
            <div className="flex justify-between items-center px-5 py-3.5 border-b border-white/10 bg-zinc-900">
              <h3 className="font-semibold text-sm text-white flex items-center gap-2">
                <FaCode className="text-indigo-400" />
                HTML Source Code
              </h3>

              <button
                onClick={() => setShowCodeDrawer(false)}
                className="rounded-lg p-1.5 text-zinc-400 hover:bg-white/10 hover:text-white transition cursor-pointer"
                aria-label="Close code editor"
              >
                <FaTimes />
              </button>
            </div>

            <div className="flex-1">
              <Editor
                height="100%"
                language="html"
                theme="vs-dark"
                value={code}
                onChange={(value) => setCode(value ?? "")}
                onMount={(editor) => {
                  setTimeout(() => {
                    editor.getAction("editor.action.formatDocument")?.run();
                  }, 200);
                }}
                options={{
                  wordWrap: "on",
                  minimap: { enabled: false },
                  fontSize: 14,
                  automaticLayout: true,
                }}
              />
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {showFullPreview && (
        <div className="fixed inset-0 bg-zinc-950 z-50 flex flex-col">
          <div className="flex justify-between items-center px-6 py-3 border-b border-white/10 bg-zinc-900 text-white">
            <h2 className="text-sm font-semibold">Full Preview — {website.title}</h2>

            <button
              onClick={() => setShowFullPreview(false)}
              className="rounded-lg bg-red-500/20 border border-red-500/30 px-4 py-1.5 text-xs font-semibold text-red-300 hover:bg-red-500/30 transition cursor-pointer"
            >
              Close
            </button>
          </div>

          <div className="flex-1 bg-white">
            <iframe
              srcDoc={code}
              title="fullpreview"
              className="w-full h-full border-none"
            />
          </div>
        </div>
      )}
    </div>
  );
}

export default WebEditor;
