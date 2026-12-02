import React, { useState } from "react";
import * as yup from "yup";
import { Formik } from "formik";
import { useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import { Check, Eye, EyeOff, Loader2, Lock, Mail, User } from "lucide-react";
import { SERVER_URL, toastTheme } from "../../constants";
import { ChatState } from "../../context/ChatProvider";

const getPasswordMetrics = (password = "") => {
  const rules = [
    { label: "8+ chars", met: password.length >= 8 },
    { label: "Lowercase", met: /[a-z]/.test(password) },
    { label: "Uppercase", met: /[A-Z]/.test(password) },
    { label: "Number", met: /[0-9]/.test(password) },
  ];
  const score = rules.filter((r) => r.met).length;
  const labels = ["", "Weak", "Fair", "Good", "Strong"];
  const barColors = [
    "bg-[#101B2D]",
    "bg-[#F87171]",
    "bg-amber-400",
    "bg-[#3B82F6]",
    "bg-[#22C55E]",
  ];
  return { rules, score, label: labels[score], barColor: barColors[score] };
};

const SignUp = ({ onSwitchToLogin }) => {
  const initialValues = {
    name: "",
    email: "",
    password: "",
    confirmPassword: "",
  };

  const navigate = useNavigate();
  const { setUser } = ChatState();
  const [showPass, setShowPass] = useState(false);

  const getCharacterValidationError = (str) =>
    `Must include at least 1 ${str} character`;

  const schema = yup.object().shape({
    name: yup.string().trim().required("Name is required"),
    email: yup
      .string()
      .email("Enter a valid email address")
      .required("Email is required"),
    password: yup
      .string()
      .required("Password is required")
      .min(8, "Password must be at least 8 characters")
      .matches(/[0-9]/, getCharacterValidationError("digit"))
      .matches(/[a-z]/, getCharacterValidationError("lowercase"))
      .matches(/[A-Z]/, getCharacterValidationError("uppercase")),
    confirmPassword: yup
      .string()
      .required("Please confirm your password")
      .oneOf([yup.ref("password")], "Passwords do not match"),
  });

  const handleFormSubmit = async (values) => {
    try {
      const response = await fetch(`${SERVER_URL}/api/users/signup`, {
        method: "POST",
        body: JSON.stringify({
          name: values.name.trim(),
          email: values.email.trim(),
          password: values.password,
        }),
        headers: {
          "Content-Type": "application/json",
        },
      });
      const result = await response.json();

      if (response.ok) {
        localStorage.setItem("userInfo", JSON.stringify(result));
        setUser(result);
        toast.success("Account created", toastTheme);
        navigate("/chats");
      } else {
        toast.error(result?.message || "Email already registered", toastTheme);
      }
    } catch (error) {
      toast.error(error?.message || "Unable to register", toastTheme);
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
      }) => {
        const strength = getPasswordMetrics(values.password);
        return (
          <form onSubmit={handleSubmit} className="space-y-3.5">
            <div className="space-y-1.5">
              <label className="block text-xs font-medium text-[#94A3B8]">
                Full name
              </label>
              <div className="relative">
                <User className="w-4 h-4 text-[#64748B] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  className="w-full h-11 pl-10 pr-3.5 rounded-xl bg-[#070B14] border border-[rgba(148,163,184,0.14)] text-sm text-[#F1F5F9] placeholder:text-[#64748B] focus:outline-none focus:border-[#3B82F6] focus:ring-2 focus:ring-[#3B82F6]/20 transition"
                  type="text"
                  name="name"
                  onChange={handleChange}
                  onBlur={handleBlur}
                  value={values.name}
                  placeholder="Elena Rostova"
                  autoComplete="name"
                />
              </div>
              {errors.name && touched.name && (
                <p className="text-xs text-[#F87171]">{errors.name}</p>
              )}
            </div>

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

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <label className="block text-xs font-medium text-[#94A3B8]">
                  Password
                </label>
                <div className="relative">
                  <Lock className="w-4 h-4 text-[#64748B] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    className="w-full h-11 pl-9 pr-9 rounded-xl bg-[#070B14] border border-[rgba(148,163,184,0.14)] text-sm text-[#F1F5F9] placeholder:text-[#64748B] focus:outline-none focus:border-[#3B82F6] focus:ring-2 focus:ring-[#3B82F6]/20 transition"
                    type={showPass ? "text" : "password"}
                    name="password"
                    onChange={handleChange}
                    onBlur={handleBlur}
                    value={values.password}
                    placeholder="Min 8 chars"
                    autoComplete="new-password"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPass(!showPass)}
                    aria-label={showPass ? "Hide password" : "Show password"}
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[#64748B] hover:text-[#F1F5F9] transition"
                  >
                    {showPass ? (
                      <EyeOff className="w-4 h-4" />
                    ) : (
                      <Eye className="w-4 h-4" />
                    )}
                  </button>
                </div>
                {errors.password && touched.password && (
                  <p className="text-[11px] text-[#F87171]">{errors.password}</p>
                )}
              </div>

              <div className="space-y-1.5">
                <label className="block text-xs font-medium text-[#94A3B8]">
                  Confirm password
                </label>
                <div className="relative">
                  <Lock className="w-4 h-4 text-[#64748B] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    className="w-full h-11 pl-9 pr-3 rounded-xl bg-[#070B14] border border-[rgba(148,163,184,0.14)] text-sm text-[#F1F5F9] placeholder:text-[#64748B] focus:outline-none focus:border-[#3B82F6] focus:ring-2 focus:ring-[#3B82F6]/20 transition"
                    type={showPass ? "text" : "password"}
                    name="confirmPassword"
                    onChange={handleChange}
                    onBlur={handleBlur}
                    value={values.confirmPassword}
                    placeholder="Repeat password"
                    autoComplete="new-password"
                  />
                </div>
                {errors.confirmPassword && touched.confirmPassword && (
                  <p className="text-[11px] text-[#F87171]">
                    {errors.confirmPassword}
                  </p>
                )}
              </div>
            </div>

            {/* Live Password Strength Indicator */}
            {values.password && (
              <div className="space-y-2 p-3 rounded-xl bg-[#070B14]/80 border border-[rgba(148,163,184,0.1)]">
                <div className="flex items-center justify-between text-[11px]">
                  <span className="text-[#94A3B8]">Password strength</span>
                  <span className="font-medium text-[#F1F5F9]">
                    {strength.label}
                  </span>
                </div>
                <div className="grid grid-cols-4 gap-1.5">
                  {[1, 2, 3, 4].map((step) => (
                    <div
                      key={step}
                      className={`h-1 rounded-full transition-colors ${
                        strength.score >= step
                          ? strength.barColor
                          : "bg-[#101B2D]"
                      }`}
                    />
                  ))}
                </div>
                <div className="flex flex-wrap gap-x-3 gap-y-1 pt-0.5">
                  {strength.rules.map((rule) => (
                    <span
                      key={rule.label}
                      className={`inline-flex items-center gap-1 text-[10px] ${
                        rule.met ? "text-[#22C55E]" : "text-[#64748B]"
                      }`}
                    >
                      <Check className="w-2.5 h-2.5" />
                      {rule.label}
                    </span>
                  ))}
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
                  Creating account...
                </>
              ) : (
                "Create account"
              )}
            </button>

            <p className="text-center text-xs text-[#64748B] pt-1">
              Already have an account?{" "}
              <button
                type="button"
                onClick={onSwitchToLogin}
                className="text-[#3B82F6] hover:text-[#22D3EE] font-medium transition"
              >
                Sign in
              </button>
            </p>
          </form>
        );
      }}
    </Formik>
  );
};

export default SignUp;
