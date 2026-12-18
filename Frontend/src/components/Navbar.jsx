import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { useSelector } from "react-redux";
import { useNavigate } from "react-router-dom";
import { LuCoins, LuSparkles } from "react-icons/lu";
import { BiSolidLeftArrowSquare } from "react-icons/bi";
import Profile from "./Profile.jsx";

function Navbar({
  onOpenLogin,
  backTo,
  backLabel,
  rightAction,
}) {
  const userData = useSelector((state) => state.user.userData);
  const navigate = useNavigate();
  const [profileOpen, setProfileOpen] = useState(false);

  return (
    <header className="sticky top-0 z-40 w-full border-b border-white/10 bg-zinc-950/80 backdrop-blur-xl">
      <div className="max-w-6xl mx-auto flex items-center justify-between gap-4 px-5 py-3.5">
        <div className="flex items-center gap-3">
          {backTo ? (
            <button
              onClick={() => navigate(backTo)}
              className="flex items-center gap-2.5 text-zinc-300 hover:text-white transition cursor-pointer"
            >
              <BiSolidLeftArrowSquare size={24} className="text-indigo-400" />
              <span className="text-base font-semibold tracking-tight">
                {backLabel || "Back"}
              </span>
            </button>
          ) : (
            <button
              onClick={() => navigate("/")}
              className="flex items-center gap-2.5 group cursor-pointer"
            >
              <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-indigo-500 to-violet-600 text-white shadow-lg shadow-indigo-500/25">
                <LuSparkles size={18} />
              </span>
              <span className="text-lg font-bold tracking-tight text-white">
                AI Website Builder
              </span>
            </button>
          )}
        </div>

        <nav className="flex items-center gap-3 sm:gap-4">
          <button
            onClick={() => navigate("/pricing")}
            className="hidden sm:inline-flex px-3.5 py-2 rounded-lg text-sm font-medium text-zinc-300 hover:text-white hover:bg-white/5 transition cursor-pointer"
          >
            Pricing
          </button>

          {userData && (
            <button
              onClick={() => navigate("/dashbord")}
              className="hidden sm:inline-flex px-3.5 py-2 rounded-lg text-sm font-medium text-zinc-300 hover:text-white hover:bg-white/5 transition cursor-pointer"
            >
              Dashboard
            </button>
          )}

          {rightAction}

          {userData && (
            <div className="flex items-center gap-2 rounded-full border border-amber-500/30 bg-amber-500/10 px-3 py-1.5">
              <LuCoins size={16} className="text-amber-400" />
              <span className="hidden md:inline text-xs font-medium text-amber-200/80">
                Credits
              </span>
              <motion.span
                key={userData?.credit}
                initial={{ scale: 0.85 }}
                animate={{ scale: 1 }}
                className="text-xs font-bold text-amber-300 tabular-nums"
              >
                {userData?.credit ?? 0}
              </motion.span>
            </div>
          )}

          {!userData ? (
            onOpenLogin && (
              <button
                onClick={onOpenLogin}
                className="px-4 py-2 rounded-xl text-sm font-semibold bg-gradient-to-r from-indigo-500 to-violet-600 text-white shadow-lg shadow-indigo-500/25 hover:brightness-110 transition cursor-pointer"
              >
                Get Started
              </button>
            )
          ) : (
            <div className="relative">
              <button
                onClick={() => setProfileOpen((prev) => !prev)}
                className="relative flex h-10 w-10 items-center justify-center rounded-full cursor-pointer"
                aria-label="Open profile menu"
              >
                <span className="absolute inset-0 rounded-full border-2 border-indigo-500/70 animate-ringPulse pointer-events-none" />
                <img
                  className="h-9 w-9 rounded-full object-cover border border-white/20"
                  src={
                    userData?.avatar ||
                    `https://ui-avatars.com/api/?name=${encodeURIComponent(
                      userData?.name || "User",
                    )}`
                  }
                  alt="profile"
                />
              </button>

              <AnimatePresence>
                {profileOpen && <Profile setprofile={setProfileOpen} />}
              </AnimatePresence>
            </div>
          )}
        </nav>
      </div>
    </header>
  );
}

export default Navbar;
