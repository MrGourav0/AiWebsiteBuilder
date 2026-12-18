import { useEffect, useState } from "react";
import { FaRocket, FaExternalLinkAlt, FaCode } from "react-icons/fa";
import { RiAiGenerate } from "react-icons/ri";
import { LuGlobe, LuPlus } from "react-icons/lu";
import { motion } from "framer-motion";
import { useSelector } from "react-redux";
import { useNavigate } from "react-router-dom";
import Navbar from "../components/Navbar.jsx";
import { apiClient } from "../config/api.js";

function Dashbord() {
  const userData = useSelector((state) => state.user.userData);
  const navigate = useNavigate();

  const [websites, setWebsites] = useState([]);
  const [loading, setLoading] = useState(true);
  const [deployingId, setDeployingId] = useState(null);

  const handleWebsiteDeploy = async (id) => {
    setDeployingId(id);
    try {
      const result = await apiClient.get(`/website/deploy/${id}`);
      if (result.data.url) {
        setWebsites((prev) =>
          prev.map((site) =>
            site._id === id
              ? { ...site, deployed: true, deployUrl: result.data.url }
              : site,
          ),
        );
        window.open(result.data.url, "_blank", "noopener,noreferrer");
      }
    } catch (error) {
      console.error("Deploy error:", error?.response?.data?.message || error);
    } finally {
      setDeployingId(null);
    }
  };

  useEffect(() => {
    const fetchWebsites = async () => {
      try {
        const res = await apiClient.get("/website/getall");
        setWebsites(Array.isArray(res.data) ? res.data : []);
      } catch (err) {
        console.error(
          "Fetch websites error:",
          err?.response?.data?.message || err,
        );
      } finally {
        setLoading(false);
      }
    };

    fetchWebsites();
  }, []);

  return (
    <div className="min-h-screen bg-zinc-950 text-zinc-100 relative overflow-x-hidden">
      <div className="pointer-events-none fixed inset-0 bg-grid-subtle opacity-40" />

      <Navbar
        backTo="/"
        backLabel="Home"
        rightAction={
          <button
            onClick={() => navigate("/generate")}
            className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-indigo-500 to-violet-600 px-3.5 py-2 text-xs sm:text-sm font-semibold text-white shadow-lg shadow-indigo-500/20 hover:brightness-110 transition cursor-pointer"
          >
            <RiAiGenerate size={17} />
            <span>New Website</span>
          </button>
        }
      />

      <main className="relative z-10 max-w-6xl mx-auto px-5 py-12">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
          <div>
            <p className="text-xs font-semibold uppercase tracking-widest text-indigo-400 mb-1.5">
              Workspace
            </p>
            <h1 className="text-3xl sm:text-4xl font-bold tracking-tight text-white">
              Welcome back, {userData?.name || "Creator"}
            </h1>
            <p className="mt-1.5 text-sm text-zinc-400">
              Manage your generated websites, open the split AI editor, or
              publish a preview link.
            </p>
          </div>
          <div className="inline-flex items-center gap-2 self-start rounded-full border border-white/10 bg-zinc-900 px-4 py-1.5 text-xs font-medium text-zinc-300">
            <span>{websites.length}</span>
            <span>{websites.length === 1 ? "Project" : "Projects"}</span>
          </div>
        </div>

        {loading ? (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[1, 2, 3].map((item) => (
              <div
                key={item}
                className="h-80 rounded-2xl border border-white/10 bg-zinc-900/50 animate-pulse"
              />
            ))}
          </div>
        ) : websites.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-white/15 bg-zinc-900/40 p-12 text-center">
            <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-2xl bg-indigo-500/15 text-indigo-400">
              <LuGlobe size={24} />
            </div>
            <h2 className="text-lg font-semibold text-white">
              No websites generated yet
            </h2>
            <p className="mt-1 text-sm text-zinc-400 max-w-md mx-auto">
              Describe your first website idea in plain English and generate it
              with AI in seconds.
            </p>
            <button
              onClick={() => navigate("/generate")}
              className="mt-6 inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-indigo-500 to-violet-600 px-5 py-2.5 text-sm font-semibold text-white shadow-lg shadow-indigo-500/25 hover:brightness-110 transition cursor-pointer"
            >
              <LuPlus size={18} />
              Create First Website
            </button>
          </div>
        ) : (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {websites.map((site, index) => (
              <motion.div
                key={site._id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: Math.min(index * 0.06, 0.3) }}
                className="group flex flex-col rounded-2xl overflow-hidden border border-white/10 bg-zinc-900/75 backdrop-blur-xl hover:border-indigo-500/40 transition shadow-xl"
              >
                <div
                  onClick={() => navigate(`/editor/${site._id}`)}
                  className="relative w-full h-44 bg-zinc-950 overflow-hidden cursor-pointer border-b border-white/10"
                >
                  <div className="absolute top-0 left-0 w-full h-7 bg-zinc-900/95 border-b border-white/5 flex items-center justify-between px-3 z-10">
                    <div className="flex items-center gap-1.5">
                      <span className="w-2.5 h-2.5 rounded-full bg-red-500/80" />
                      <span className="w-2.5 h-2.5 rounded-full bg-amber-400/80" />
                      <span className="w-2.5 h-2.5 rounded-full bg-emerald-500/80" />
                    </div>
                    <span
                      className={`rounded-full px-2 py-0.5 text-[10px] font-semibold ${
                        site.deployed
                          ? "bg-emerald-500/15 text-emerald-300 border border-emerald-500/30"
                          : "bg-zinc-800 text-zinc-400"
                      }`}
                    >
                      {site.deployed ? "Live" : "Draft"}
                    </span>
                  </div>

                  <div className="absolute top-7 left-0 w-full h-[calc(100%-28px)] overflow-hidden bg-white">
                    <iframe
                      srcDoc={site.latestcode}
                      title={site.title || "preview"}
                      loading="lazy"
                      className="w-[1200px] h-[900px] scale-[0.32] origin-top-left pointer-events-none"
                    />
                  </div>
                </div>

                <div className="flex flex-1 flex-col p-5">
                  <h2 className="text-base font-semibold text-white line-clamp-2 mb-1">
                    {site.title}
                  </h2>

                  <p className="text-xs text-zinc-400 mb-5">
                    Created {new Date(site.createdAt).toLocaleDateString()}
                  </p>

                  <div className="mt-auto flex flex-wrap gap-2.5">
                    <button
                      onClick={() => navigate(`/editor/${site._id}`)}
                      className="flex-1 inline-flex items-center justify-center gap-2 px-3.5 py-2 rounded-xl text-xs font-semibold bg-gradient-to-r from-indigo-500 to-violet-600 text-white hover:brightness-110 transition cursor-pointer"
                    >
                      <FaCode size={13} />
                      Open Editor
                    </button>

                    {!site.deployed ? (
                      <button
                        disabled={deployingId === site._id}
                        className="inline-flex items-center justify-center gap-2 px-3.5 py-2 rounded-xl text-xs font-semibold border border-emerald-500/30 bg-emerald-500/15 text-emerald-300 hover:bg-emerald-500/25 transition cursor-pointer disabled:opacity-60"
                        onClick={() => handleWebsiteDeploy(site._id)}
                      >
                        <FaRocket size={12} />
                        {deployingId === site._id ? "Deploying..." : "Deploy"}
                      </button>
                    ) : (
                      <a
                        href={site.deployUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center justify-center gap-2 px-3.5 py-2 rounded-xl text-xs font-semibold border border-cyan-500/30 bg-cyan-500/15 text-cyan-300 hover:bg-cyan-500/25 transition"
                      >
                        <FaExternalLinkAlt size={11} />
                        Open Live
                      </a>
                    )}
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        )}
      </main>
    </div>
  );
}

export default Dashbord;
