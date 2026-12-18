import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { FcGoogle } from "react-icons/fc";
import { FaTimes } from "react-icons/fa";
import { LuSparkles } from "react-icons/lu";
import { auth, provider } from "../firebase.jsx";
import { signInWithPopup } from "firebase/auth";
import { useDispatch } from "react-redux";
import { setUserData } from "../redux/userSlice.js";
import { apiClient, getApiErrorMessage } from "../config/api.js";

function Login({ open, closelogin, setopenlogin }) {
  const dispatch = useDispatch();
  const [authError, setAuthError] = useState("");
  const [loading, setLoading] = useState(false);

  const HandleGoogleauth = async () => {
    setAuthError("");
    setLoading(true);
    try {
      const result = await signInWithPopup(auth, provider);
      const idToken = await result.user.getIdToken();

      const response = await apiClient.post(
        "/auth/login",
        { idToken },
        { headers: { Authorization: `Bearer ${idToken}` } },
      );

      dispatch(setUserData(response.data.sabdata));
      setopenlogin(false);
    } catch (error) {
      const code = error?.code;
      const message =
        code === "auth/configuration-not-found"
          ? "Firebase Authentication is not enabled yet in Firebase Console."
          : error?.response
            ? getApiErrorMessage(error, "Google sign-in failed")
            : error?.code?.startsWith("auth/")
              ? error?.message || "Google sign-in failed"
              : getApiErrorMessage(error, "Google sign-in failed");
      setAuthError(message);
      console.error("Login error:", error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.25 }}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-md p-4"
          onClick={closelogin}
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.94, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.94, y: 20 }}
            transition={{ duration: 0.25, ease: "easeOut" }}
            onClick={(e) => e.stopPropagation()}
            className="relative w-full max-w-md rounded-2xl border border-white/10 bg-zinc-900/95 p-7 text-white shadow-2xl"
          >
            <button
              onClick={closelogin}
              aria-label="Close login modal"
              className="absolute right-4 top-4 rounded-lg p-2 text-zinc-400 hover:bg-white/10 hover:text-white transition cursor-pointer"
            >
              <FaTimes size={16} />
            </button>

            <div className="mb-6 text-center">
              <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-indigo-500 to-violet-600 shadow-lg shadow-indigo-500/25">
                <LuSparkles size={22} />
              </div>
              <h2 className="text-2xl font-bold tracking-tight">
                Welcome to{" "}
                <span className="bg-gradient-to-r from-indigo-400 to-violet-400 bg-clip-text text-transparent">
                  AI Website Builder
                </span>
              </h2>
              <p className="mt-1.5 text-sm text-zinc-400">
                Sign in with Google to get 500 free credits and start building.
              </p>
            </div>

            <button
              disabled={loading}
              className="w-full h-12 rounded-xl bg-white text-zinc-900 font-semibold shadow-md flex items-center justify-center gap-3 hover:bg-zinc-100 transition cursor-pointer disabled:opacity-60"
              onClick={HandleGoogleauth}
            >
              <FcGoogle size={22} />
              <span>{loading ? "Signing in..." : "Continue with Google"}</span>
            </button>

            {authError && (
              <p className="mt-3 rounded-lg border border-red-500/30 bg-red-500/10 px-3 py-2 text-xs text-red-300 text-center">
                {authError}
              </p>
            )}

            <button
              className="mt-3 w-full rounded-xl border border-white/10 bg-white/5 py-2.5 text-sm font-medium text-zinc-300 hover:bg-white/10 hover:text-white transition cursor-pointer"
              onClick={closelogin}
            >
              Cancel
            </button>

            <p className="mt-5 text-center text-xs text-zinc-500 leading-relaxed">
              By continuing, you agree to our{" "}
              <span className="text-zinc-300 underline underline-offset-2">
                Terms of Service
              </span>{" "}
              and{" "}
              <span className="text-zinc-300 underline underline-offset-2">
                Privacy Policy
              </span>
              .
            </p>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

export default Login;
