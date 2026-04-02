"use client";

import { useState } from "react";
import LoginForm from "@/components/Auth/LoginForm";
import RegisterForm from "@/components/Auth/RegisterForm";
import { useRouter } from "next/navigation";

export default function LoginPage() {
  const [mode, setMode] = useState<"login" | "register">("login");
  const router = useRouter();

  const handleSuccess = () => {
    router.push("/");
  };

  return (
    <div className="auth-page">
      <div className="auth-container">
        {/* Left — Branding Panel */}
        <div className="auth-branding">
          <div className="brand-content">
            <div className="brand-logo">
              <svg width="48" height="48" viewBox="0 0 48 48" fill="none">
                <rect width="48" height="48" rx="12" fill="url(#brandGrad)" />
                <path d="M24 12v24M16 20h16M16 28h16" stroke="#fff" strokeWidth="2.5" strokeLinecap="round" />
                <defs>
                  <linearGradient id="brandGrad" x1="0" y1="0" x2="48" y2="48">
                    <stop stopColor="#10b981" />
                    <stop offset="1" stopColor="#059669" />
                  </linearGradient>
                </defs>
              </svg>
            </div>
            <h1>FinanceTracker</h1>
            <p>Take control of your financial future with intelligent tracking, beautiful visualizations, and actionable insights.</p>
            <div className="brand-features">
              <div className="feature">
                <span>📊</span>
                <span>Real-time dashboards</span>
              </div>
              <div className="feature">
                <span>🔒</span>
                <span>Secure &amp; private</span>
              </div>
              <div className="feature">
                <span>📈</span>
                <span>Smart categorization</span>
              </div>
            </div>
          </div>
        </div>

        {/* Right — Auth Form */}
        <div className="auth-form-panel">
          {mode === "login" ? (
            <LoginForm
              onSwitch={() => setMode("register")}
              onSuccess={handleSuccess}
            />
          ) : (
            <RegisterForm
              onSwitch={() => setMode("login")}
              onSuccess={handleSuccess}
            />
          )}
        </div>
      </div>
    </div>
  );
}
