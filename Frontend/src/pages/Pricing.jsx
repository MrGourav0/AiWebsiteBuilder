import { motion } from "framer-motion";
import { LuCheck, LuCoins, LuSparkles } from "react-icons/lu";
import { useSelector } from "react-redux";
import { useNavigate } from "react-router-dom";
import Navbar from "../components/Navbar.jsx";

function Pricing() {
  const navigate = useNavigate();
  const userData = useSelector((state) => state.user.userData);

  const plans = [
    {
      id: 1,
      name: "Free",
      price: 0,
      credits: 500,
      description: "Great for exploring AI website generation and live editing.",
      features: [
        "500 starter credits included",
        "AI HTML/CSS/JS site generation",
        "Interactive AI modification chat",
        "Embedded Monaco code editor",
        "Slug-based live preview",
      ],
      popular: false,
      cta: userData ? "Go to Dashboard" : "Get Started Free",
    },
    {
      id: 2,
      name: "Pro",
      price: 49,
      credits: 1500,
      description:
        "Built for creators and freelancers shipping multiple client sites.",
      features: [
        "1,500 generation credits",
        "30 full site generations or 60 edits",
        "Full-screen & responsive previews",
        "Monaco editor formatting & code view",
        "Priority workspace workflow",
      ],
      popular: true,
      cta: "Coming Soon",
    },
    {
      id: 3,
      name: "Enterprise",
      price: 149,
      credits: 5000,
      description:
        "High-volume credit pack for agencies and product teams.",
      features: [
        "5,000 generation credits",
        "100 full site generations or 200 edits",
        "Unlimited stored projects",
        "Custom deployment workflows",
        "Dedicated support channel",
      ],
      popular: false,
      cta: "Contact Maintainer",
    },
  ];

  const handlePlanClick = (planId) => {
    if (planId === 1) {
      navigate(userData ? "/dashbord" : "/");
      return;
    }
    navigate(userData ? "/generate" : "/");
  };

  return (
    <div className="min-h-screen bg-zinc-950 text-zinc-100 relative overflow-x-hidden">
      <div className="pointer-events-none fixed inset-0 bg-grid-subtle opacity-40" />
      <div className="pointer-events-none fixed -top-36 left-1/2 -translate-x-1/2 h-96 w-[640px] rounded-full bg-indigo-600/15 blur-[120px]" />

      <Navbar
        backTo={userData ? "/dashbord" : "/"}
        backLabel={userData ? "Back to Dashboard" : "Back to Home"}
      />

      <main className="relative z-10 max-w-6xl mx-auto px-5 py-16">
        <div className="text-center max-w-2xl mx-auto mb-14">
          <div className="inline-flex items-center gap-2 rounded-full border border-indigo-500/30 bg-indigo-500/10 px-3.5 py-1 text-xs font-medium text-indigo-300 mb-4">
            <LuSparkles size={14} />
            Simple Credit-Based Plans
          </div>
          <h1 className="text-3xl sm:text-5xl font-extrabold tracking-tight text-white">
            Transparent Pricing
          </h1>
          <p className="mt-3 text-sm sm:text-base text-zinc-400">
            Start with 500 free credits upon Google sign-in. Generate sites for
            50 credits and refine them for 25 credits.
          </p>
        </div>

        <div className="grid md:grid-cols-3 gap-6 items-stretch">
          {plans.map((plan, index) => (
            <motion.div
              key={plan.id}
              initial={{ y: 24, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              transition={{ delay: index * 0.08, duration: 0.4 }}
              className={`relative flex flex-col rounded-2xl p-7 backdrop-blur-xl transition ${
                plan.popular
                  ? "border-2 border-indigo-500 bg-zinc-900/90 shadow-2xl shadow-indigo-500/15"
                  : "border border-white/10 bg-zinc-900/60 hover:border-white/20"
              }`}
            >
              {plan.popular && (
                <span className="mb-4 self-start rounded-full bg-gradient-to-r from-indigo-500 to-violet-500 px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-white">
                  Most Popular
                </span>
              )}

              <h2 className="text-xl font-bold text-white">{plan.name}</h2>
              <p className="mt-1.5 text-sm text-zinc-400 min-h-[40px]">
                {plan.description}
              </p>

              <div className="my-6 flex items-baseline gap-2 border-y border-white/10 py-5">
                <span className="text-4xl font-extrabold text-white">
                  ${plan.price}
                </span>
                <span className="inline-flex items-center gap-1 rounded-full bg-amber-500/10 border border-amber-500/20 px-2.5 py-0.5 text-xs font-medium text-amber-300">
                  <LuCoins size={12} />
                  {plan.credits} credits
                </span>
              </div>

              <ul className="flex-1 space-y-3 mb-8 text-sm text-zinc-300">
                {plan.features.map((feat, i) => (
                  <li key={i} className="flex items-start gap-2.5">
                    <LuCheck
                      size={16}
                      className="mt-0.5 shrink-0 text-indigo-400"
                    />
                    <span>{feat}</span>
                  </li>
                ))}
              </ul>

              <button
                onClick={() => handlePlanClick(plan.id)}
                className={`w-full rounded-xl py-3 text-sm font-semibold transition cursor-pointer ${
                  plan.popular
                    ? "bg-gradient-to-r from-indigo-500 to-violet-600 text-white shadow-lg shadow-indigo-500/25 hover:brightness-110"
                    : "border border-white/15 bg-white/5 text-zinc-200 hover:bg-white/10"
                }`}
              >
                {plan.cta}
              </button>
            </motion.div>
          ))}
        </div>
      </main>
    </div>
  );
}

export default Pricing;
