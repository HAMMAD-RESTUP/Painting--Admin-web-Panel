import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useMutation } from "@tanstack/react-query";

import api from "../lib/api";

function Login() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");

  const navigate = useNavigate();

  const loginMutation = useMutation({
    mutationFn: async (loginCredentials) => {
      const response = await api.post(
        "/auth/login",
        loginCredentials
      );

      return response.data;
    },

    onSuccess: (data) => {
      if (!data?.success) {
        setError(data?.message || "Login failed");
        return;
      }

      setError("");

      navigate("/", {
        replace: true,
      });
    },

    onError: (err) => {
      console.error("Login error:", err);

      setError(
        err.response?.data?.message ||
          err.message ||
          "Invalid email or password"
      );
    },
  });

  const handleSubmit = (event) => {
    event.preventDefault();
    setError("");

    const trimmedEmail = email.trim();

    if (!trimmedEmail) {
      setError("Email is required");
      return;
    }

    if (!password.trim()) {
      setError("Password is required");
      return;
    }

    loginMutation.mutate({
      email: trimmedEmail,
      password,
    });
  };

  const handleEmailChange = (event) => {
    setEmail(event.target.value);

    if (error) {
      setError("");
    }
  };

  const handlePasswordChange = (event) => {
    setPassword(event.target.value);

    if (error) {
      setError("");
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-[#f6f8fc] px-4 py-8">
      <div className="w-full max-w-[440px]">
        <div className="rounded-2xl border border-[#e1e6ef] bg-white p-6 shadow-[0_8px_30px_rgba(18,37,68,0.08)] sm:p-9">
          {/* Heading */}
          <div className="mb-8 text-center">
            <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-[#f0edff] text-[#694cff]">
              <svg
                viewBox="0 0 24 24"
                fill="none"
                className="h-7 w-7"
                stroke="currentColor"
                strokeWidth="1.8"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M7 10V8a5 5 0 0 1 10 0v2m-9 10h8a3 3 0 0 0 3-3v-4a3 3 0 0 0-3-3H8a3 3 0 0 0-3 3v4a3 3 0 0 0 3 3Z"
                />
              </svg>
            </div>

            <h1 className="text-3xl font-bold text-[#0b1b3b]">
              Admin Login
            </h1>

            <p className="mt-2 text-sm text-[#76839b]">
              Enter your credentials to access the dashboard
            </p>
          </div>

          {/* Error */}
          {error && (
            <div
              role="alert"
              className="mb-5 flex items-center gap-3 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-600"
            >
              <div className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-red-100">
                <svg
                  viewBox="0 0 24 24"
                  fill="none"
                  className="h-4 w-4"
                  stroke="currentColor"
                  strokeWidth="2"
                >
                  <circle cx="12" cy="12" r="9" />

                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M12 8v5m0 3h.01"
                  />
                </svg>
              </div>

              <span>{error}</span>
            </div>
          )}

          <form
            onSubmit={handleSubmit}
            className="space-y-5"
          >
            {/* Email */}
            <div>
              <label
                htmlFor="email"
                className="mb-2 block text-sm font-semibold text-[#283957]"
              >
                Email address
              </label>

              <div className="relative">
                <span className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-4 text-[#8793a8]">
                  <svg
                    viewBox="0 0 24 24"
                    fill="none"
                    className="h-5 w-5"
                    stroke="currentColor"
                    strokeWidth="1.8"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      d="m3 7 7.6 5.6a2.4 2.4 0 0 0 2.8 0L21 7M5 19h14a2 2 0 0 0 2-2V7a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2v10a2 2 0 0 0 2 2Z"
                    />
                  </svg>
                </span>

                <input
                  id="email"
                  type="email"
                  placeholder="Enter your email"
                  value={email}
                  onChange={handleEmailChange}
                  disabled={loginMutation.isPending}
                  autoComplete="email"
                  className="h-14 w-full rounded-xl border border-[#dce2ec] bg-white pl-12 pr-4 text-sm text-[#172745] outline-none transition placeholder:text-[#a0a9b9] focus:border-[#694cff] focus:ring-4 focus:ring-[#694cff]/10 disabled:cursor-not-allowed disabled:bg-[#f6f7fa] disabled:opacity-70"
                  required
                />
              </div>
            </div>

            {/* Password */}
            <div>
              <label
                htmlFor="password"
                className="mb-2 block text-sm font-semibold text-[#283957]"
              >
                Password
              </label>

              <div className="relative">
                <span className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-4 text-[#8793a8]">
                  <svg
                    viewBox="0 0 24 24"
                    fill="none"
                    className="h-5 w-5"
                    stroke="currentColor"
                    strokeWidth="1.8"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      d="M7 10V8a5 5 0 0 1 10 0v2m-9 10h8a3 3 0 0 0 3-3v-4a3 3 0 0 0-3-3H8a3 3 0 0 0-3 3v4a3 3 0 0 0 3 3Z"
                    />
                  </svg>
                </span>

                <input
                  id="password"
                  type={showPassword ? "text" : "password"}
                  placeholder="Enter your password"
                  value={password}
                  onChange={handlePasswordChange}
                  disabled={loginMutation.isPending}
                  autoComplete="current-password"
                  className="h-14 w-full rounded-xl border border-[#dce2ec] bg-white pl-12 pr-12 text-sm text-[#172745] outline-none transition placeholder:text-[#a0a9b9] focus:border-[#694cff] focus:ring-4 focus:ring-[#694cff]/10 disabled:cursor-not-allowed disabled:bg-[#f6f7fa] disabled:opacity-70"
                  required
                />

                <button
                  type="button"
                  onClick={() =>
                    setShowPassword((previous) => !previous)
                  }
                  disabled={loginMutation.isPending}
                  aria-label={
                    showPassword
                      ? "Hide password"
                      : "Show password"
                  }
                  className="absolute inset-y-0 right-0 flex items-center px-4 text-[#8793a8] transition hover:text-[#694cff]"
                >
                  {showPassword ? (
                    <svg
                      viewBox="0 0 24 24"
                      fill="none"
                      className="h-5 w-5"
                      stroke="currentColor"
                      strokeWidth="1.8"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        d="m3 3 18 18M10.6 10.7a2 2 0 0 0 2.7 2.7M9.9 4.2A10.8 10.8 0 0 1 12 4c5.5 0 9 5 9 5a16.6 16.6 0 0 1-3 3.5M6.2 6.2C4.1 7.6 3 9 3 9s3.5 5 9 5c.7 0 1.4-.1 2-.2"
                      />
                    </svg>
                  ) : (
                    <svg
                      viewBox="0 0 24 24"
                      fill="none"
                      className="h-5 w-5"
                      stroke="currentColor"
                      strokeWidth="1.8"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        d="M3 12s3.5-5 9-5 9 5 9 5-3.5 5-9 5-9-5-9-5Z"
                      />

                      <circle
                        cx="12"
                        cy="12"
                        r="2.5"
                      />
                    </svg>
                  )}
                </button>
              </div>
            </div>

            {/* Login Button */}
            <button
              type="submit"
              disabled={loginMutation.isPending}
              className="flex h-14 w-full items-center justify-center gap-2 rounded-xl bg-[#694cff] px-5 text-sm font-semibold text-white shadow-[0_8px_18px_rgba(105,76,255,0.22)] transition hover:bg-[#5840e6] hover:shadow-[0_10px_22px_rgba(105,76,255,0.28)] disabled:cursor-not-allowed disabled:bg-[#aaa1ef] disabled:shadow-none"
            >
              {loginMutation.isPending ? (
                <>
                  <span className="h-5 w-5 animate-spin rounded-full border-2 border-white/40 border-t-white" />
                  Logging in...
                </>
              ) : (
                <>
                  Login

                  <svg
                    viewBox="0 0 24 24"
                    fill="none"
                    className="h-5 w-5"
                    stroke="currentColor"
                    strokeWidth="1.8"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      d="M5 12h14m-5-5 5 5-5 5"
                    />
                  </svg>
                </>
              )}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}

export default Login;