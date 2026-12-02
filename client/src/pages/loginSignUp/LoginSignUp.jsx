import React, { useState } from "react";
import { motion } from "framer-motion";
import { CheckCheck, Lock, ShieldCheck, Zap } from "lucide-react";
import Login from "./Login";
import SignUp from "./SignUp";
import Logo from "../../components/Logo";
import { fadeAnimation } from "../../configs/motion";

const LoginSignUp = () => {
  const [tab, setTab] = useState("Login");

  return (
    <div className="min-h-screen w-full bg-[#070B14] text-[#F1F5F9] flex relative overflow-hidden">
      {/* Subtle Midnight Blue ambient background */}
      <div className="absolute inset-0 midnight-radial pointer-events-none" />

      {/* Left Brand & Showcase Panel */}
      <div className="hidden lg:flex lg:w-[52%] relative overflow-hidden border-r border-[rgba(148,163,184,0.12)] bg-[#0A1020]/60 flex-col justify-between p-12">
        <div className="absolute inset-0 midnight-grid pointer-events-none" />
        <div className="absolute -top-36 -left-24 w-[480px] h-[480px] rounded-full bg-[#3B82F6]/[0.12] blur-[130px] pointer-events-none" />
        <div className="absolute -bottom-32 right-0 w-[360px] h-[360px] rounded-full bg-[#22D3EE]/[0.08] blur-[120px] pointer-events-none" />

        <div className="relative z-10 flex items-center gap-3">
          <Logo size="md" />
          <div>
            <span className="font-display text-base font-semibold tracking-tight text-[#F1F5F9]">
              ChatKaro
            </span>
            <p className="text-[11px] text-[#94A3B8]">
              Where conversations feel different.
            </p>
          </div>
        </div>

        <motion.div {...fadeAnimation} className="relative z-10 max-w-lg space-y-8">
          <div className="space-y-4">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#101B2D] border border-[rgba(148,163,184,0.15)] text-[11px] font-medium text-[#22D3EE]">
              <span className="w-1.5 h-1.5 rounded-full bg-[#22D3EE]" />
              Real-time messaging platform
            </div>
            <h1 className="font-display text-4xl font-semibold tracking-tight text-[#F1F5F9] leading-[1.14]">
              Where conversations feel{" "}
              <span className="text-[#3B82F6]">effortless</span> and focused.
            </h1>
            <p className="text-sm text-[#94A3B8] leading-relaxed max-w-md">
              Built for teams and direct conversations that value speed,
              clarity, and calm design—with instant presence, threaded replies,
              and native media sharing.
            </p>
          </div>

          {/* Curated Product Preview Card */}
          <div className="rounded-2xl border border-[rgba(148,163,184,0.14)] bg-[#0B1220]/90 backdrop-blur-xl shadow-[0_24px_60px_rgba(0,0,0,0.55),0_0_40px_rgba(59,130,246,0.08)] overflow-hidden">
            <div className="flex items-center justify-between px-4 py-3 border-b border-[rgba(148,163,184,0.1)] bg-[#101B2D]/60">
              <div className="flex items-center gap-2.5">
                <div className="relative w-8 h-8 rounded-full bg-[#3B82F6]/20 border border-[#3B82F6]/35 flex items-center justify-center text-[11px] font-semibold text-[#93C5FD]">
                  ER
                  <span className="absolute -bottom-0.5 -right-0.5 w-2.5 h-2.5 rounded-full bg-[#22C55E] ring-2 ring-[#0B1220]" />
                </div>
                <div>
                  <p className="text-xs font-semibold text-[#F1F5F9]">Elena Rostova</p>
                  <p className="text-[11px] text-[#22C55E]">Active now</p>
                </div>
              </div>
              <span className="text-[11px] font-mono text-[#64748B]">
                design-systems
              </span>
            </div>

            <div className="p-4 space-y-3 text-xs">
              <div className="flex items-end gap-2">
                <div className="max-w-[80%] rounded-2xl rounded-bl-sm bg-[#101B2D] border border-[rgba(148,163,184,0.12)] px-3.5 py-2.5 text-[#F1F5F9] leading-relaxed">
                  The new midnight workspace feels unreal. Ready for production QA?
                </div>
                <span className="text-[10px] font-mono text-[#64748B]">09:14</span>
              </div>

              <div className="flex items-end justify-end gap-2">
                <span className="text-[10px] font-mono text-[#64748B] inline-flex items-center gap-1">
                  09:15 <CheckCheck className="w-3.5 h-3.5 text-[#22D3EE]" />
                </span>
                <div className="max-w-[80%] rounded-2xl rounded-br-sm bg-gradient-to-br from-[#3B82F6] to-[#2563EB] px-3.5 py-2.5 text-white leading-relaxed shadow-[0_6px_20px_rgba(37,99,235,0.28)]">
                  Shipping it right now. Socket sync is sub-20ms.
                </div>
              </div>
            </div>
          </div>
        </motion.div>

        <div className="relative z-10 flex items-center gap-6 text-xs text-[#64748B]">
          <span className="inline-flex items-center gap-1.5">
            <Zap className="w-3.5 h-3.5 text-[#3B82F6]" />
            Real-time WebSockets
          </span>
          <span className="inline-flex items-center gap-1.5">
            <ShieldCheck className="w-3.5 h-3.5 text-[#22C55E]" />
            JWT secured
          </span>
          <span className="inline-flex items-center gap-1.5">
            <Lock className="w-3.5 h-3.5 text-[#22D3EE]" />
            Direct &amp; group rooms
          </span>
        </div>
      </div>

      {/* Right Auth Form Panel */}
      <div className="flex-1 flex flex-col justify-center items-center px-6 py-10 relative z-10">
        <div className="w-full max-w-[410px] space-y-6">
          {/* Mobile Brand Header */}
          <div className="flex lg:hidden flex-col items-center gap-2 text-center">
            <Logo size="md" />
            <div>
              <span className="font-display text-lg font-semibold tracking-tight text-[#F1F5F9]">
                ChatKaro
              </span>
              <p className="text-xs text-[#94A3B8]">
                Where conversations feel different.
              </p>
            </div>
          </div>

          <div className="rounded-2xl bg-[#0B1220]/90 border border-[rgba(148,163,184,0.12)] backdrop-blur-xl p-6 sm:p-7 shadow-[0_24px_60px_rgba(0,0,0,0.45)] space-y-6">
            <div className="space-y-1">
              <h2 className="font-display text-2xl font-semibold tracking-tight text-[#F1F5F9]">
                {tab === "Login" ? "Welcome back" : "Create your account"}
              </h2>
              <p className="text-xs text-[#94A3B8]">
                {tab === "Login"
                  ? "Sign in to continue your conversations."
                  : "Set up your profile and join the workspace."}
              </p>
            </div>

            {/* Segmented Pill Switcher */}
            <div className="grid grid-cols-2 p-1 rounded-xl bg-[#070B14] border border-[rgba(148,163,184,0.12)]">
              <button
                type="button"
                onClick={() => setTab("Login")}
                className={`relative py-2 text-xs font-medium rounded-lg transition-colors ${
                  tab === "Login"
                    ? "text-[#F1F5F9]"
                    : "text-[#94A3B8] hover:text-[#F1F5F9]"
                }`}
              >
                {tab === "Login" && (
                  <motion.span
                    layoutId="authTabPill"
                    transition={{ type: "spring", stiffness: 420, damping: 32 }}
                    className="absolute inset-0 rounded-lg bg-[#101B2D] border border-[#3B82F6]/30 shadow-[0_0_16px_rgba(59,130,246,0.15)]"
                  />
                )}
                <span className="relative z-10">Sign in</span>
              </button>

              <button
                type="button"
                onClick={() => setTab("SignUp")}
                className={`relative py-2 text-xs font-medium rounded-lg transition-colors ${
                  tab === "SignUp"
                    ? "text-[#F1F5F9]"
                    : "text-[#94A3B8] hover:text-[#F1F5F9]"
                }`}
              >
                {tab === "SignUp" && (
                  <motion.span
                    layoutId="authTabPill"
                    transition={{ type: "spring", stiffness: 420, damping: 32 }}
                    className="absolute inset-0 rounded-lg bg-[#101B2D] border border-[#3B82F6]/30 shadow-[0_0_16px_rgba(59,130,246,0.15)]"
                  />
                )}
                <span className="relative z-10">Create account</span>
              </button>
            </div>

            <div>
              {tab === "Login" ? (
                <Login onSwitchToSignUp={() => setTab("SignUp")} />
              ) : (
                <SignUp onSwitchToLogin={() => setTab("Login")} />
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default LoginSignUp;
