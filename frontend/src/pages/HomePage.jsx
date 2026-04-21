import { motion } from "framer-motion";
import { ArrowRight, ClipboardPlus, Leaf, Recycle, Search, ShieldCheck, Sparkles, Truck } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { Button } from "../components/ui/button";

const heroBadges = ["Neighborhood Verified", "Low-Waste Marketplace", "Pickup Tracking"];

const impactStats = [
  { label: "Items Recycled", value: "15,234" },
  { label: "Active Members", value: "8,942" },
  { label: "Waste Diverted", value: "23 tons" }
];

const steps = [
  {
    title: "Discover Better Choices",
    copy: "Browse quality pre-loved items in your area instead of buying new.",
    icon: Search
  },
  {
    title: "Request Pickup Fast",
    copy: "Submit recyclable waste requests in minutes with transparent status updates.",
    icon: Truck
  },
  {
    title: "Earn Community Rewards",
    copy: "Collect points for every successful contribution and climb the leaderboard.",
    icon: Sparkles
  }
];

const containerMotion = {
  hidden: { opacity: 0 },
  show: {
    opacity: 1,
    transition: {
      staggerChildren: 0.12,
      delayChildren: 0.1
    }
  }
};

const itemMotion = {
  hidden: { opacity: 0, y: 20 },
  show: {
    opacity: 1,
    y: 0,
    transition: {
      duration: 0.55,
      ease: [0.22, 1, 0.36, 1]
    }
  }
};

export default function HomePage() {
  const navigate = useNavigate();

  return (
    <motion.div variants={containerMotion} initial="hidden" animate="show" className="space-y-10 pb-6 sm:space-y-14">
      <motion.section
        variants={itemMotion}
        className="relative overflow-hidden rounded-3xl border border-emerald-100 bg-gradient-to-br from-emerald-50 via-white to-lime-50 px-5 py-12 shadow-[0_15px_60px_rgba(7,114,69,0.12)] sm:px-10 sm:py-16"
      >
        <motion.div
          aria-hidden
          className="pointer-events-none absolute -left-12 -top-12 h-40 w-40 rounded-full bg-emerald-200/70 blur-3xl"
          animate={{ scale: [1, 1.1, 1], opacity: [0.65, 0.85, 0.65] }}
          transition={{ duration: 8, repeat: Infinity, ease: "easeInOut" }}
        />
        <motion.div
          aria-hidden
          className="pointer-events-none absolute -bottom-10 right-0 h-56 w-56 rounded-full bg-lime-200/60 blur-3xl"
          animate={{ x: [0, -16, 0], y: [0, 8, 0] }}
          transition={{ duration: 10, repeat: Infinity, ease: "easeInOut" }}
        />

        <div className="relative z-10">
          <div className="flex flex-wrap items-center gap-2">
            {heroBadges.map((badge) => (
              <span
                key={badge}
                className="inline-flex items-center rounded-full border border-emerald-200 bg-white/80 px-3 py-1 text-xs font-semibold tracking-wide text-emerald-700"
              >
                <ShieldCheck className="mr-1 h-3.5 w-3.5" />
                {badge}
              </span>
            ))}
          </div>

          <h1 className="mt-5 max-w-4xl text-4xl font-extrabold leading-tight text-slate-900 sm:text-5xl lg:text-6xl">
            Turn Everyday Recycling Into a Community Power Move
          </h1>
          <p className="mt-5 max-w-2xl text-base text-slate-600 sm:text-lg">
            Buy smarter, recycle faster, and track your impact in one clean experience built for your neighborhood.
            Less waste. More value. Better streets.
          </p>

          <div className="mt-8 flex flex-wrap items-center gap-3">
            <Button className="group gap-2 px-5 py-2.5 text-sm" onClick={() => navigate("/items")}>
              <Search className="h-4 w-4" />
              Browse Items
              <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
            </Button>
            <Button variant="outline" className="gap-2 px-5 py-2.5 text-sm" onClick={() => navigate("/request")}>
              <ClipboardPlus className="h-4 w-4" />
              Create Pickup Request
            </Button>
          </div>

          <div className="mt-8 grid gap-3 sm:grid-cols-3">
            <div className="rounded-xl border border-slate-200 bg-white/80 p-3 backdrop-blur-sm">
              <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">Fast pickup flow</p>
              <p className="mt-1 text-sm font-medium text-slate-800">Submit in under 2 minutes</p>
            </div>
            <div className="rounded-xl border border-slate-200 bg-white/80 p-3 backdrop-blur-sm">
              <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">Trusted network</p>
              <p className="mt-1 text-sm font-medium text-slate-800">Verified local members</p>
            </div>
            <div className="rounded-xl border border-slate-200 bg-white/80 p-3 backdrop-blur-sm">
              <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">Visible impact</p>
              <p className="mt-1 text-sm font-medium text-slate-800">Live points and history</p>
            </div>
          </div>
        </div>
      </motion.section>

      <motion.section variants={itemMotion} className="grid gap-4 sm:grid-cols-3">
        {impactStats.map((stat) => (
          <motion.div
            key={stat.label}
            whileHover={{ y: -4, scale: 1.01 }}
            transition={{ type: "spring", stiffness: 260, damping: 18 }}
            className="rounded-2xl border border-emerald-100 bg-white p-5 shadow-[0_10px_30px_rgba(15,23,42,0.06)]"
          >
            <p className="text-4xl font-extrabold text-slate-900">{stat.value}</p>
            <p className="mt-2 text-sm font-medium tracking-wide text-slate-500">{stat.label}</p>
          </motion.div>
        ))}
      </motion.section>

      <motion.section variants={itemMotion} className="rounded-3xl border border-slate-200 bg-white p-5 shadow-card sm:p-8">
        <div className="mb-6 flex items-center justify-between gap-4">
          <div>
            <p className="text-sm font-semibold uppercase tracking-[0.18em] text-emerald-600">How It Works</p>
            <h2 className="mt-2 text-2xl font-bold text-slate-900 sm:text-3xl">A Premium Flow, End to End</h2>
          </div>
          <Leaf className="h-6 w-6 text-emerald-500" />
        </div>

        <div className="grid gap-4 md:grid-cols-3">
          {steps.map((step) => {
            const Icon = step.icon;
            return (
              <motion.article
                key={step.title}
                whileHover={{ y: -6 }}
                transition={{ type: "spring", stiffness: 240, damping: 20 }}
                className="rounded-2xl border border-slate-200 bg-gradient-to-b from-white to-slate-50 p-5"
              >
                <div className="inline-flex h-10 w-10 items-center justify-center rounded-lg bg-emerald-100 text-emerald-700">
                  <Icon className="h-5 w-5" />
                </div>
                <h3 className="mt-4 text-lg font-semibold text-slate-900">{step.title}</h3>
                <p className="mt-2 text-sm leading-6 text-slate-600">{step.copy}</p>
              </motion.article>
            );
          })}
        </div>
      </motion.section>

      <motion.section variants={itemMotion} className="rounded-2xl bg-slate-900 p-7 text-white sm:p-10">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="text-sm font-semibold uppercase tracking-[0.16em] text-emerald-300">Your Next Step</p>
            <h3 className="mt-2 text-2xl font-bold sm:text-3xl">Open your dashboard and track real impact</h3>
          </div>
          <Button
            className="group w-full justify-center gap-2 bg-white text-slate-900 hover:bg-emerald-100 sm:w-auto"
            onClick={() => navigate("/dashboard")}
          >
            <Recycle className="h-4 w-4 text-emerald-700" />
            Open Dashboard
            <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
          </Button>
        </div>
      </motion.section>
    </motion.div>
  );
}
