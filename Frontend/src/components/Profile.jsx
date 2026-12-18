import { motion } from "framer-motion";
import { useDispatch, useSelector } from "react-redux";
import { LuCoins, LuLayoutDashboard, LuLogOut } from "react-icons/lu";
import { logout } from "../redux/userSlice";
import { useNavigate } from "react-router-dom";
import { apiClient } from "../config/api.js";

function Profile({ setprofile }) {
  const userData = useSelector((state) => state.user.userData);
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const Handlelogout = async () => {
    try {
      await apiClient.get("/auth/logout");
      dispatch(logout());
      setprofile(false);
      navigate("/");
    } catch (error) {
      console.error("Failed to logout:", error);
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.95, y: -8 }}
      animate={{ opacity: 1, scale: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.95, y: -8 }}
      transition={{ duration: 0.18 }}
      className="absolute right-0 mt-3 w-72 rounded-2xl border border-white/10 bg-zinc-900/95 backdrop-blur-xl p-4 shadow-2xl z-50"
    >
      <div className="flex items-center gap-3 border-b border-white/10 pb-3.5">
        <img
          src={
            userData?.avatar ||
            `https://ui-avatars.com/api/?name=${encodeURIComponent(
              userData?.name || "User",
            )}`
          }
          className="h-11 w-11 rounded-full border border-indigo-500/50 object-cover"
          alt="profile"
        />
        <div className="min-w-0">
          <p className="truncate text-sm font-semibold text-white">
            {userData?.name}
          </p>
          <p className="truncate text-xs text-zinc-400">{userData?.email}</p>
        </div>
      </div>

      <div className="mt-3 flex items-center justify-between rounded-xl border border-amber-500/20 bg-amber-500/10 px-3 py-2 text-xs">
        <span className="flex items-center gap-1.5 text-amber-200">
          <LuCoins size={15} className="text-amber-400" />
          Available Credits
        </span>
        <span className="font-bold text-amber-300 tabular-nums">
          {userData?.credit ?? 0}
        </span>
      </div>

      <div className="mt-3 space-y-2">
        <button
          onClick={() => {
            setprofile(false);
            navigate("/dashbord");
          }}
          className="flex w-full items-center justify-center gap-2 rounded-xl border border-white/10 bg-white/5 py-2 text-sm font-medium text-zinc-200 hover:bg-white/10 hover:text-white transition cursor-pointer"
        >
          <LuLayoutDashboard size={16} />
          Dashboard
        </button>

        <button
          onClick={Handlelogout}
          className="flex w-full items-center justify-center gap-2 rounded-xl bg-red-500/15 border border-red-500/30 py-2 text-sm font-medium text-red-300 hover:bg-red-500/25 transition cursor-pointer"
        >
          <LuLogOut size={16} />
          Sign Out
        </button>
      </div>
    </motion.div>
  );
}

export default Profile;
