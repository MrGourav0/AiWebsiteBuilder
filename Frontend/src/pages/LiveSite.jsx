import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { BiSolidLeftArrowSquare } from "react-icons/bi";
import { LuCheck, LuCopy, LuGlobe } from "react-icons/lu";
import { apiClient, getApiErrorMessage } from "../config/api.js";

function LiveSite() {
  const { id } = useParams();
  const [html, setHtml] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [copied, setCopied] = useState(false);
  const navigate = useNavigate();

  const liveUrl = `${window.location.origin}/site/${id}`;

  useEffect(() => {
    const fetchWebsite = async () => {
      try {
        const res = await apiClient.get(`/website/getbyslug/${id}`);
        setHtml(res.data.latestcode);
      } catch (err) {
        setError(
          getApiErrorMessage(err, "Website Not Found or Error Loading"),
        );
      } finally {
        setLoading(false);
      }
    };
    fetchWebsite();
  }, [id]);

  const handleCopyUrl = async () => {
    try {
      await navigator.clipboard.writeText(liveUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-zinc-950 text-zinc-400 text-sm">
        Loading live preview...
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center gap-4 bg-zinc-950 text-zinc-200 px-4">
        <p className="text-red-400 text-base">{error}</p>
        <button
          onClick={() => navigate("/dashbord")}
          className="rounded-xl border border-white/15 bg-white/5 px-4 py-2 text-sm hover:bg-white/10 transition cursor-pointer"
        >
          Back to Dashboard
        </button>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col bg-zinc-950 text-white">
      <header className="sticky top-0 z-50 border-b border-white/10 bg-zinc-950/90 backdrop-blur-xl">
        <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-3 px-5 py-3">
          <button
            className="flex items-center gap-2 text-sm font-semibold text-zinc-300 hover:text-white transition cursor-pointer"
            onClick={() => navigate("/dashbord")}
          >
            <BiSolidLeftArrowSquare size={24} className="text-indigo-400" />
            <span>Dashboard</span>
          </button>

          <div className="hidden sm:flex items-center gap-2 rounded-full border border-white/10 bg-zinc-900 px-4 py-1.5 text-xs text-zinc-300">
            <LuGlobe size={14} className="text-emerald-400" />
            <span className="truncate max-w-xs font-mono">{liveUrl}</span>
          </div>

          <button
            onClick={handleCopyUrl}
            className="inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-indigo-500 to-violet-600 px-4 py-2 text-xs font-semibold text-white hover:brightness-110 transition cursor-pointer"
          >
            {copied ? <LuCheck size={14} /> : <LuCopy size={14} />}
            {copied ? "Copied!" : "Copy URL"}
          </button>
        </div>
      </header>

      <main className="flex-1 p-3 sm:p-5">
        <div className="max-w-7xl mx-auto h-[calc(100vh-88px)] rounded-2xl border border-white/10 overflow-hidden bg-white shadow-2xl">
          <iframe
            srcDoc={html}
            title="Live Website"
            className="w-full h-full border-none"
            sandbox="allow-same-origin allow-scripts allow-popups allow-forms"
          />
        </div>
      </main>
    </div>
  );
}

export default LiveSite;
