import React, { useState } from "react";
import * as yup from "yup";
import { Formik } from "formik";
import { useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import { Eye, EyeOff, Info, Loader2, Lock, Mail } from "lucide-react";
import { SERVER_URL, toastTheme } from "../../constants";
import { ChatState } from "../../context/ChatProvider";

const REMEMBERED_EMAIL_KEY = "mb_remembered_email";

const Login = ({ onSwitchToSignUp }) => {
  const navigate = useNavigate();
  const { setUser } = ChatState();
  const [showPass, setShowPass] = useState(false);
  const [rememberMe, setRememberMe] = useState(() =>
    Boolean(localStorage.getItem(REMEMBERED_EMAIL_KEY))
  );
  const [showForgotHelp, setShowForgotHelp] = useState(false);

  const initialValues = {
    email: localStorage.getItem(REMEMBERED_EMAIL_KEY) || "",
    password: "",
  };

  const schema = yup.object().shape({
    email: yup
      .string()
      .email("Enter a valid email address")
      .required("Email is required"),
    password: yup.string().required("Password is required"),
  });

  const handleFormSubmit = async (values) => {
    try {
      const response = await fetch(`${SERVER_URL}/api/users/login`, {
        method: "POST",
        body: JSON.stringify(values),
        headers: {
          "Content-Type": "application/json",
        },
      });
      const result = await response.json();

      if (response.ok) {
        if (rememberMe) {
          localStorage.setItem(REMEMBERED_EMAIL_KEY, values.email.trim());
        } else {
          localStorage.removeItem(REMEMBERED_EMAIL_KEY);
        }
        localStorage.setItem("userInfo", JSON.stringify(result));
        setUser(result);
        toast.success("Welcome back", toastTheme);
        navigate("/chats");
      } else {
        toast.error(result.message || "Invalid email or password", toastTheme);
      }
    } catch (error) {
      toast.error(error?.message || "Unable to login", toastTheme);
    }
  };

  return (
    <Formik
      initialValues={initialValues}
      validationSchema={schema}
      onSubmit={handleFormSubmit}
    >
      {({
        values,
        errors,
        touched,
        handleChange,
        handleBlur,
        handleSubmit,
        isSubmitting,
      }) => (
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-1.5">
            <label className="block text-xs font-medium text-[#94A3B8]">
              Email address
            </label>
            <div className="relative">
              <Mail className="w-4 h-4 text-[#64748B] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                className="w-full h-11 pl-10 pr-3.5 rounded-xl bg-[#070B14] border border-[rgba(148,163,184,0.14)] text-sm text-[#F1F5F9] placeholder:text-[#64748B] focus:outline-none focus:border-[#3B82F6] focus:ring-2 focus:ring-[#3B82F6]/20 transition"
                type="email"
                name="email"
                onChange={handleChange}
                onBlur={handleBlur}
                value={values.email}
                placeholder="you@company.com"
                autoComplete="email"
              />
            </div>
            {errors.email && touched.email && (
              <p className="text-xs text-[#F87171]">{errors.email}</p>
            )}
          </div>

          <div className="space-y-1.5">
            <label className="block text-xs font-medium text-[#94A3B8]">
              Password
            </label>
            <div className="relative">
              <Lock className="w-4 h-4 text-[#64748B] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                className="w-full h-11 pl-10 pr-10 rounded-xl bg-[#070B14] border border-[rgba(148,163,184,0.14)] text-sm text-[#F1F5F9] placeholder:text-[#64748B] focus:outline-none focus:border-[#3B82F6] focus:ring-2 focus:ring-[#3B82F6]/20 transition"
                type={showPass ? "text" : "password"}
                name="password"
                onChange={handleChange}
                onBlur={handleBlur}
                value={values.password}
                placeholder="Enter your password"
                autoComplete="current-password"
              />
              <button
                type="button"
                onClick={() => setShowPass(!showPass)}
                aria-label={showPass ? "Hide password" : "Show password"}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-[#64748B] hover:text-[#F1F5F9] transition"
              >
                {showPass ? (
                  <EyeOff className="w-4 h-4" />
                ) : (
                  <Eye className="w-4 h-4" />
                )}
              </button>
            </div>
            {errors.password && touched.password && (
              <p className="text-xs text-[#F87171]">{errors.password}</p>
            )}
          </div>

          <div className="flex items-center justify-between pt-0.5">
            <label className="inline-flex items-center gap-2 text-xs text-[#94A3B8] cursor-pointer select-none">
              <input
                type="checkbox"
                checked={rememberMe}
                onChange={(e) => setRememberMe(e.target.checked)}
                className="w-3.5 h-3.5 rounded border-[rgba(148,163,184,0.25)] bg-[#070B14] accent-[#3B82F6]"
              />
              Remember me
            </label>

            <button
              type="button"
              onClick={() => setShowForgotHelp((prev) => !prev)}
              className="text-xs text-[#3B82F6] hover:text-[#22D3EE] transition"
            >
              Forgot password?
            </button>
          </div>

          {showForgotHelp && (
            <div className="flex items-start gap-2.5 p-3 rounded-xl bg-[#101B2D] border border-[#3B82F6]/25 text-xs text-[#94A3B8]">
              <Info className="w-4 h-4 text-[#22D3EE] shrink-0 mt-0.5" />
              <div className="space-y-1">
                <p className="text-[#F1F5F9] font-medium">Password recovery</p>
                <p>
                  Email-based password resets are not configured on this server.
                  Contact your workspace admin or{" "}
                  <button
                    type="button"
                    onClick={onSwitchToSignUp}
                    className="text-[#3B82F6] hover:underline font-medium"
                  >
                    create a new account
                  </button>
                  .
                </p>
              </div>
            </div>
          )}

          <button
            type="submit"
            disabled={isSubmitting}
            className="w-full h-11 rounded-xl bg-gradient-to-r from-[#3B82F6] to-[#2563EB] hover:brightness-110 active:scale-[0.99] disabled:opacity-60 disabled:cursor-not-allowed text-white text-sm font-medium inline-flex items-center justify-center gap-2 transition shadow-[0_0_22px_rgba(59,130,246,0.32)]"
          >
            {isSubmitting ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                Signing in...
              </>
            ) : (
              "Sign in"
            )}
          </button>

          <p className="text-center text-xs text-[#64748B] pt-1">
            New to ChatKaro?{" "}
            <button
              type="button"
              onClick={onSwitchToSignUp}
              className="text-[#3B82F6] hover:text-[#22D3EE] font-medium transition"
            >
              Create an account
            </button>
          </p>
        </form>
      )}
    </Formik>
  );
};

export default Login;
