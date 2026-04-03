"use client";
// Force fresh rebuild to fix hydration mismatch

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
        <div className="auth-logo">FinanceTracker</div>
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
