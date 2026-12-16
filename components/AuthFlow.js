"use client";

import React, { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import {
  AlertTriangle,
  ArrowLeft,
  Eye,
  EyeOff,
  Image as ImageIcon,
  Mail,
  Plus,
  Smartphone,
  SlidersHorizontal,
  User,
} from "lucide-react";
import { useApp } from "../app/context/AppContext";
import WebsitePreviewStep from "./WebsitePreviewStep";

const ADMIN_CREDENTIALS = {
  username: "aryanag",
  password: "aryanag",
};
const EXISTING_EMAILS = [
  ADMIN_CREDENTIALS.username,
  "aanya@example.com",
  "karinadang.design@gmail.com",
];
const TAKEN_USERNAMES = ["taken", "creator", "admin", "aanya_taken"];

function GoogleIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" aria-hidden="true">
      <path
        fill="#EA4335"
        d="M12 10.2v3.9h5.5c-.2 1.3-1.5 3.9-5.5 3.9-3.3 0-6-2.7-6-6s2.7-6 6-6c1.9 0 3.1.8 3.9 1.5l2.6-2.5C16.9 3.4 14.7 2.5 12 2.5 6.8 2.5 2.5 6.8 2.5 12s4.3 9.5 9.5 9.5c5.5 0 9.1-3.9 9.1-9.3 0-.6-.1-1.1-.2-2H12z"
      />
      <path
        fill="#34A853"
        d="M3.6 7.4l3.2 2.3C7.7 7.6 9.7 6 12 6c1.9 0 3.1.8 3.9 1.5l2.6-2.5C16.9 3.4 14.7 2.5 12 2.5 8.3 2.5 5.1 4.6 3.6 7.4z"
      />
      <path
        fill="#FBBC05"
        d="M12 21.5c2.6 0 4.8-.9 6.4-2.4l-3-2.5c-.8.6-1.9 1-3.4 1-2.6 0-4.8-1.7-5.6-4.1l-3.2 2.5c1.5 3.3 4.8 5.5 8.8 5.5z"
      />
      <path
        fill="#4285F4"
        d="M21.1 12.2c0-.6-.1-1.1-.2-2H12v3.9h5.5c-.3 1.4-1.1 2.4-2.1 3.1l3 2.5c1.8-1.7 2.7-4.1 2.7-7.5z"
      />
    </svg>
  );
}

function AppleIcon() {
  return (
    <svg width="15" height="16" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="M16.365 1.43c0 1.14-.493 2.27-1.177 3.08-.744.9-1.99 1.57-2.987 1.57-.12 0-.23-.02-.3-.03-.01-.06-.04-.22-.04-.39 0-1.15.572-2.27 1.206-2.98.804-.94 2.142-1.64 3.248-1.68.03.13.05.28.05.43zm4.565 15.71c-.03.07-.463 1.58-1.518 3.12-.945 1.34-1.94 2.71-3.43 2.71-1.517 0-1.9-.88-3.63-.88-1.698 0-2.302.91-3.67.91-1.377 0-2.332-1.26-3.428-2.8-1.287-1.82-2.323-4.63-2.323-7.28 0-4.28 2.797-6.55 5.552-6.55 1.448 0 2.675.95 3.6.95.865 0 2.222-1.01 3.902-1.01.613 0 2.886.06 4.374 2.19-.13.09-2.383 1.37-2.383 4.19 0 3.26 2.854 4.42 2.955 4.45z" />
    </svg>
  );
}

// Default sample portrait SVG data URI so Crop Photo works instantaneously without external assets
const SAMPLE_PORTRAIT_DATA_URI =
  "data:image/svg+xml;utf8," +
  encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" width="400" height="400" viewBox="0 0 400 400">
      <defs>
        <linearGradient id="bg" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stop-color="#f3d2c1"/>
          <stop offset="100%" stop-color="#8bd3dd"/>
        </linearGradient>
      </defs>
      <rect width="400" height="400" fill="url(#bg)"/>
      <circle cx="200" cy="155" r="70" fill="#fef6e4"/>
      <path d="M128 145c8-55 52-88 72-88s64 33 72 88c-18-24-40-36-72-36s-54 12-72 36z" fill="#18181b"/>
      <circle cx="176" cy="158" r="7" fill="#18181b"/>
      <circle cx="224" cy="158" r="7" fill="#18181b"/>
      <path d="M180 188c12 12 28 12 40 0" stroke="#c97a63" stroke-width="5" fill="none" stroke-linecap="round"/>
      <path d="M90 390c12-78 65-115 110-115s98 37 110 115z" fill="#27272a"/>
    </svg>`
  );

export default function AuthFlow() {
  const router = useRouter();
  const { user, setUser, setBookingsView } = useApp();

  // Steps: 'landing' | '3a-email' | '3a-phone' | '3b' | '3b-recovery-1' | '3b-recovery-2' | '3c' | '3e' | '3f' | '3f-crop' | '3f-upload-failed' | '3g'
  const [step, setStep] = useState("3a-email");
  const [emailInput, setEmailInput] = useState(ADMIN_CREDENTIALS.username);
  const [emailError, setEmailError] = useState("");

  const [phoneInput, setPhoneInput] = useState("");
  const [phoneError, setPhoneError] = useState("");

  const [passwordInput, setPasswordInput] = useState(ADMIN_CREDENTIALS.password);
  const [showPassword, setShowPassword] = useState(false);
  const [passwordError, setPasswordError] = useState("");
  const [resentMsg, setResentMsg] = useState(false);

  const [otpDigits, setOtpDigits] = useState(["", "", "", "", "", ""]);
  const [otpError, setOtpError] = useState("");
  const [otpTimer, setOtpTimer] = useState(30);
  const [otpTarget, setOtpTarget] = useState("+91 98765 43210");
  const otpRefs = useRef([]);

  const [firstName, setFirstName] = useState("Aanya");
  const [lastName, setLastName] = useState("Kapoor");
  const [username, setUsername] = useState("aanya");
  const [photoError, setPhotoError] = useState("");
  const [usernameError, setUsernameError] = useState("");

  const [pendingCropImage, setPendingCropImage] = useState(SAMPLE_PORTRAIT_DATA_URI);
  const [cropZoom, setCropZoom] = useState(1.1);
  const [savedAvatar, setSavedAvatar] = useState(null);
  const fileInputRef = useRef(null);

  const [demoMenuOpen, setDemoMenuOpen] = useState(false);

  // OTP countdown timer
  useEffect(() => {
    if (step !== "3e" || otpTimer <= 0) return;
    const t = setTimeout(() => setOtpTimer((s) => s - 1), 1000);
    return () => clearTimeout(t);
  }, [step, otpTimer]);

  function handleEmailSubmit(e) {
    e.preventDefault();
    const trimmed = emailInput.trim();
    const isAdminUser = trimmed.toLowerCase() === ADMIN_CREDENTIALS.username;
    const valid = isAdminUser || /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmed);
    if (!valid) {
      setEmailError("Please enter a valid email address.");
      return;
    }
    setEmailError("");
    setPasswordInput(isAdminUser ? ADMIN_CREDENTIALS.password : "");
    setPasswordError("");
    setUser((prev) => ({ ...prev, email: trimmed }));
    if (EXISTING_EMAILS.includes(trimmed.toLowerCase())) {
      setStep("3b");
    } else {
      setStep("3c");
    }
  }

  function handlePhoneSubmit(e) {
    e.preventDefault();
    const digits = phoneInput.replace(/\D/g, "");
    if (digits.length < 8) {
      setPhoneError("Please enter a valid mobile number.");
      return;
    }
    setPhoneError("");
    const formatted = phoneInput.trim();
    setOtpTarget(formatted);
    setUser((prev) => ({ ...prev, phone: formatted }));
    setOtpDigits(["", "", "", "", "", ""]);
    setOtpError("");
    setOtpTimer(30);
    setStep("3e");
  }

  function handleExistingLogin(e) {
    e.preventDefault();
    const isAdminUser =
      (user.email || "").toLowerCase() === ADMIN_CREDENTIALS.username;
    if (isAdminUser) {
      if (passwordInput !== ADMIN_CREDENTIALS.password) {
        setPasswordError("Incorrect password. Try again or reset it.");
        return;
      }
      setPasswordError("");
      setUser((prev) => ({
        ...prev,
        email: ADMIN_CREDENTIALS.username,
        username: ADMIN_CREDENTIALS.username,
        firstName: "Aryan",
        lastName: "Agarwal",
        isLoggedIn: true,
      }));
      setBookingsView("dashboard");
      router.push("/bookings");
      return;
    }
    if (passwordInput.trim().toLowerCase() === "wrong" || passwordInput.length < 6) {
      setPasswordError("Incorrect password. Try again or reset it.");
      return;
    }
    setPasswordError("");
    setUser((prev) => ({ ...prev, isLoggedIn: true }));
    setBookingsView("dashboard");
    router.push("/bookings");
  }

  function handleCreatePassword(e) {
    e.preventDefault();
    const hasLetter = /[a-zA-Z]/.test(passwordInput);
    const hasNumber = /\d/.test(passwordInput);
    const hasSymbol = /[^a-zA-Z0-9]/.test(passwordInput);
    if (passwordInput.length < 8 || !hasLetter || !hasNumber || !hasSymbol) {
      setPasswordError(
        "Password must be 8+ characters and include a letter, a number, and a symbol."
      );
      return;
    }
    setPasswordError("");
    setStep("3f");
  }

  function handleOtpChange(idx, val) {
    const clean = val.replace(/\D/g, "").slice(-1);
    const next = [...otpDigits];
    next[idx] = clean;
    setOtpDigits(next);
    setOtpError("");
    if (clean && idx < 5) {
      otpRefs.current[idx + 1]?.focus();
    }
  }

  function handleOtpKeyDown(idx, e) {
    if (e.key === "Backspace" && !otpDigits[idx] && idx > 0) {
      otpRefs.current[idx - 1]?.focus();
    }
  }

  function handleOtpPaste(e) {
    const pasted = e.clipboardData.getData("text").replace(/\D/g, "").slice(0, 6);
    if (pasted.length > 0) {
      e.preventDefault();
      const next = Array.from({ length: 6 }, (_, i) => pasted[i] || "");
      setOtpDigits(next);
      setOtpError("");
    }
  }

  function handleVerifyOtp(e) {
    e.preventDefault();
    const code = otpDigits.join("");
    if (code.length < 6) return;
    if (code === "000000") {
      setOtpError("That code didn't match. Try again.");
      return;
    }
    setOtpError("");
    setStep("3f");
  }

  function handleFileSelected(e) {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith("image/")) {
      setPhotoError("Please choose a valid PNG or JPG image.");
      return;
    }
    setPhotoError("");
    const reader = new FileReader();
    reader.onload = () => {
      setPendingCropImage(String(reader.result));
      setCropZoom(1.05);
      setStep("3f-crop");
    };
    reader.readAsDataURL(file);
  }

  function handleProfileContinue(e) {
    e.preventDefault();
    const cleanUsername = username.trim().toLowerCase();
    if (!firstName.trim() || !lastName.trim() || !cleanUsername) return;

    if (TAKEN_USERNAMES.includes(cleanUsername)) {
      setUsernameError("This username is already taken.");
      return;
    }
    setUsernameError("");
    setPhotoError("");
    setUser((prev) => ({
      ...prev,
      firstName: firstName.trim(),
      lastName: lastName.trim(),
      username: cleanUsername,
      avatarUrl: savedAvatar,
    }));
    setStep("3g");
  }

  if (step === "3g") {
    return (
      <>
        <WebsitePreviewStep onBack={() => setStep("3f")} />
        <DemoSwitcher
          open={demoMenuOpen}
          setOpen={setDemoMenuOpen}
          currentStep={step}
          onSelect={(target) => applyDemoPreset(target)}
          onGoBookings={() => router.push("/bookings")}
        />
      </>
    );
  }

  function applyDemoPreset(target) {
    setDemoMenuOpen(false);
    setEmailError("");
    setPhoneError("");
    setPasswordError("");
    setOtpError("");
    setPhotoError("");
    setUsernameError("");

    switch (target) {
      case "landing":
        setStep("landing");
        break;
      case "3a-email":
        setEmailInput("");
        setStep("3a-email");
        break;
      case "3a-email-error":
        setEmailInput("aanya.kapoor");
        setEmailError("Please enter a valid email address.");
        setStep("3a-email");
        break;
      case "3a-phone":
        setPhoneInput("+91 98765 43210");
        setStep("3a-phone");
        break;
      case "3b":
        setUser((p) => ({ ...p, email: "aanya@example.com" }));
        setPasswordInput("••••••••");
        setStep("3b");
        break;
      case "3b-error":
        setUser((p) => ({ ...p, email: "aanya@example.com" }));
        setPasswordInput("wrongpass");
        setPasswordError("Incorrect password. Try again or reset it.");
        setStep("3b");
        break;
      case "3b-recovery-1":
        setUser((p) => ({ ...p, email: "aanya@example.com" }));
        setStep("3b-recovery-1");
        break;
      case "3b-recovery-2":
        setUser((p) => ({ ...p, email: "aanya@example.com" }));
        setStep("3b-recovery-2");
        break;
      case "3c":
        setUser((p) => ({ ...p, email: "new.creator@example.com" }));
        setPasswordInput("weak123");
        setPasswordError(
          "Password must be 8+ characters and include a letter, a number, and a symbol."
        );
        setStep("3c");
        break;
      case "3e":
        setOtpTarget("+91 98765 43210");
        setOtpDigits(["4", "8", "2", "9", "1", "6"]);
        setStep("3e");
        break;
      case "3e-error":
        setOtpTarget("+91 98765 43210");
        setOtpDigits(["4", "8", "2", "9", "1", "6"]);
        setOtpError("That code didn't match. Try again.");
        setStep("3e");
        break;
      case "3f":
        setSavedAvatar(null);
        setStep("3f");
        break;
      case "3f-photo-error":
        setSavedAvatar(null);
        setPhotoError("A profile photo is required");
        setStep("3f");
        break;
      case "3f-username-error":
        setUsername("aanya");
        setUsernameError("This username is already taken.");
        setStep("3f");
        break;
      case "3f-crop":
        setPendingCropImage(SAMPLE_PORTRAIT_DATA_URI);
        setStep("3f-crop");
        break;
      case "3f-upload-failed":
        setStep("3f-upload-failed");
        break;
      case "3g":
        setSavedAvatar(SAMPLE_PORTRAIT_DATA_URI);
        setUser((p) => ({
          ...p,
          firstName: "Aanya",
          lastName: "Kapoor",
          username: "aanya",
          avatarUrl: SAMPLE_PORTRAIT_DATA_URI,
        }));
        setStep("3g");
        break;
      default:
        break;
    }
  }

  const isModalOpen = step !== "landing";

  return (
    <div className="auth-viewport">
      {/* Background: Lo-Fi Dummy Landing Page */}
      <div className={`lofi-landing ${isModalOpen ? "blurred" : ""}`}>
        <header className="lofi-topbar">
          <div className="lofi-brand">
            <span className="sidebar-logo-sq" />
            <span>Creators.app</span>
          </div>
          <nav className="lofi-nav-links">
            <span>Features</span>
            <span>Creators</span>
            <span>Pricing</span>
          </nav>
          <div className="lofi-nav-actions">
            <button
              type="button"
              className="lofi-btn-secondary"
              onClick={() => setStep("3a-email")}
            >
              Sign In
            </button>
            <button
              type="button"
              className="lofi-btn-primary"
              onClick={() => setStep("3a-email")}
            >
              Join as a Creator
            </button>
          </div>
        </header>

        <div className="lofi-eyebrow">PLACEHOLDER EYEBROW TEXT</div>
        <h1 className="lofi-headline">Lo-Fi Dummy Headline Goes Here</h1>
        <p className="lofi-subtitle">
          Placeholder supporting copy for the dummy landing page. This text stands in for
          real messaging until content is finalized.
        </p>

        <div className="lofi-cta-row">
          <button
            type="button"
            className="lofi-btn-primary"
            onClick={() => setStep("3a-email")}
          >
            Get Started
          </button>
          <button
            type="button"
            className="lofi-btn-secondary"
            onClick={() => setStep("3a-email")}
          >
            Learn More
          </button>
        </div>

        <div className="lofi-image-box">IMAGE PLACEHOLDER</div>
      </div>

      {/* Centered Auth Modal */}
      {isModalOpen && (
        <div className="auth-modal-backdrop">
          <div className="auth-card">
            {/* 3a — Email */}
            {step === "3a-email" && (
              <form onSubmit={handleEmailSubmit} noValidate>
                <div className="auth-avatar-mark" />
                <h2 className="auth-title auth-title-center">Welcome to Creators.app</h2>
                <p className="auth-subtitle auth-subtitle-center">
                  Please sign in or sign up below.
                </p>

                <div className="auth-field-header">
                  <label htmlFor="auth-email" className="auth-label">
                    Email
                  </label>
                  <button
                    type="button"
                    className="auth-switch-link"
                    onClick={() => {
                      setEmailError("");
                      setStep("3a-phone");
                    }}
                  >
                    <Smartphone size={13} />
                    <span>Use Mobile Number</span>
                  </button>
                </div>

                <input
                  id="auth-email"
                  type="text"
                  autoComplete="username"
                  className={`auth-input ${emailError ? "error" : ""}`}
                  placeholder="you@email.com"
                  value={emailInput}
                  onChange={(e) => {
                    setEmailInput(e.target.value);
                    if (emailError) setEmailError("");
                  }}
                />

                {emailError && (
                  <div className="auth-error-row">
                    <AlertTriangle size={13} style={{ flexShrink: 0, marginTop: 1 }} />
                    <span>{emailError}</span>
                  </div>
                )}

                <button
                  type="submit"
                  className="auth-btn-primary"
                  disabled={!emailInput.trim()}
                >
                  Continue with Email
                </button>

                <div className="auth-divider" />

                <div className="auth-social-stack">
                  <button
                    type="button"
                    className="auth-social-btn"
                    onClick={() => {
                      setUser((p) => ({ ...p, email: "aanya@example.com" }));
                      setStep("3f");
                    }}
                  >
                    <GoogleIcon />
                    <span>Sign in with Google</span>
                  </button>
                  <button
                    type="button"
                    className="auth-social-btn"
                    onClick={() => {
                      setUser((p) => ({ ...p, email: "aanya@icloud.com" }));
                      setStep("3f");
                    }}
                  >
                    <AppleIcon />
                    <span>Sign in with Apple</span>
                  </button>
                </div>
              </form>
            )}

            {/* 3a — Phone */}
            {step === "3a-phone" && (
              <form onSubmit={handlePhoneSubmit} noValidate>
                <div className="auth-avatar-mark" />
                <h2 className="auth-title auth-title-center">Welcome to Creators.app</h2>
                <p className="auth-subtitle auth-subtitle-center">
                  Please sign in or sign up below.
                </p>

                <div className="auth-field-header">
                  <label htmlFor="auth-phone" className="auth-label">
                    Mobile number
                  </label>
                  <button
                    type="button"
                    className="auth-switch-link"
                    onClick={() => {
                      setPhoneError("");
                      setStep("3a-email");
                    }}
                  >
                    <Mail size={13} />
                    <span>Use Email</span>
                  </button>
                </div>

                <input
                  id="auth-phone"
                  type="tel"
                  className={`auth-input ${phoneError ? "error" : ""}`}
                  placeholder="+91 00000 00000"
                  value={phoneInput}
                  onChange={(e) => {
                    setPhoneInput(e.target.value);
                    if (phoneError) setPhoneError("");
                  }}
                />

                {phoneError && (
                  <div className="auth-error-row">
                    <AlertTriangle size={13} style={{ flexShrink: 0, marginTop: 1 }} />
                    <span>{phoneError}</span>
                  </div>
                )}

                <button
                  type="submit"
                  className="auth-btn-primary"
                  disabled={!phoneInput.trim()}
                >
                  Send Code
                </button>
              </form>
            )}

            {/* 3b — Existing Account Password */}
            {step === "3b" && (
              <form onSubmit={handleExistingLogin} noValidate>
                <button
                  type="button"
                  className="auth-back-btn"
                  aria-label="Back"
                  onClick={() => setStep("3a-email")}
                >
                  <ArrowLeft size={16} />
                </button>

                <div className="auth-email-chip">
                  <span className="auth-email-chip-text">
                    {user.email || "aanya@example.com"}
                  </span>
                  <button
                    type="button"
                    className="auth-email-chip-edit"
                    onClick={() => setStep("3a-email")}
                  >
                    Edit
                  </button>
                </div>

                <h2 className="auth-title" style={{ fontSize: 16 }}>
                  Enter your password
                </h2>
                <p className="auth-subtitle" style={{ marginBottom: 14 }}>
                  Welcome back! Enter your password to continue.
                </p>

                <div className="auth-input-wrap">
                  <input
                    type={showPassword ? "text" : "password"}
                    className={`auth-input has-icon-right ${passwordError ? "error" : ""}`}
                    placeholder="Enter your password"
                    value={passwordInput}
                    onChange={(e) => {
                      setPasswordInput(e.target.value);
                      if (passwordError) setPasswordError("");
                    }}
                  />
                  <button
                    type="button"
                    className="auth-eye-btn"
                    onClick={() => setShowPassword((v) => !v)}
                    aria-label="Toggle password visibility"
                  >
                    {showPassword ? <EyeOff size={15} /> : <Eye size={15} />}
                  </button>
                </div>

                {passwordError && (
                  <div className="auth-error-row">
                    <AlertTriangle size={13} style={{ flexShrink: 0, marginTop: 1 }} />
                    <span>{passwordError}</span>
                  </div>
                )}

                <div className="auth-forgot-row">
                  <button
                    type="button"
                    className="auth-forgot-btn"
                    onClick={() => {
                      setResentMsg(false);
                      setStep("3b-recovery-1");
                    }}
                  >
                    Forgot password?
                  </button>
                </div>

                <button
                  type="submit"
                  className="auth-btn-primary"
                  disabled={!passwordInput}
                >
                  Log In
                </button>
              </form>
            )}

            {/* 3b-recovery-1 — Reset Password Request */}
            {step === "3b-recovery-1" && (
              <div>
                <button
                  type="button"
                  className="auth-back-btn"
                  aria-label="Back"
                  onClick={() => setStep("3b")}
                >
                  <ArrowLeft size={16} />
                </button>

                <div className="auth-email-chip">
                  <span className="auth-email-chip-text">
                    {user.email || "aanya@example.com"}
                  </span>
                  <button
                    type="button"
                    className="auth-email-chip-edit"
                    onClick={() => setStep("3a-email")}
                  >
                    Edit
                  </button>
                </div>

                <h2 className="auth-title" style={{ fontSize: 16 }}>
                  Reset your password
                </h2>
                <p className="auth-subtitle" style={{ marginBottom: 6 }}>
                  We&apos;ll send a reset link to the email above.
                </p>

                <button
                  type="button"
                  className="auth-btn-primary"
                  onClick={() => {
                    setResentMsg(false);
                    setStep("3b-recovery-2");
                  }}
                >
                  Send Reset Link
                </button>
              </div>
            )}

            {/* 3b-recovery-2 — Check Your Inbox */}
            {step === "3b-recovery-2" && (
              <div>
                <button
                  type="button"
                  className="auth-back-btn"
                  aria-label="Back"
                  onClick={() => setStep("3b-recovery-1")}
                >
                  <ArrowLeft size={16} />
                </button>

                <div className="auth-email-chip">
                  <span className="auth-email-chip-text">
                    {user.email || "aanya@example.com"}
                  </span>
                  <button
                    type="button"
                    className="auth-email-chip-edit"
                    onClick={() => setStep("3a-email")}
                  >
                    Edit
                  </button>
                </div>

                <h2 className="auth-title" style={{ fontSize: 16 }}>
                  Check your inbox
                </h2>
                <p className="auth-subtitle" style={{ marginBottom: 6 }}>
                  We&apos;ve sent a password reset link to{" "}
                  {user.email || "aanya@example.com"}.
                </p>

                <button
                  type="button"
                  className="auth-btn-primary"
                  onClick={() => setStep("3b")}
                >
                  Back to Log In
                </button>

                <div className="auth-resend-line">
                  Didn&apos;t get it?{" "}
                  <button
                    type="button"
                    className="auth-resend-btn"
                    onClick={() => setResentMsg(true)}
                  >
                    {resentMsg ? "Link resent!" : "Resend link"}
                  </button>
                </div>
              </div>
            )}

            {/* 3c — New Account Create Password */}
            {step === "3c" && (
              <form onSubmit={handleCreatePassword} noValidate>
                <button
                  type="button"
                  className="auth-back-btn"
                  aria-label="Back"
                  onClick={() => setStep("3a-email")}
                >
                  <ArrowLeft size={16} />
                </button>

                <div className="auth-email-chip">
                  <span className="auth-email-chip-text">
                    {user.email || "new.creator@example.com"}
                  </span>
                  <button
                    type="button"
                    className="auth-email-chip-edit"
                    onClick={() => setStep("3a-email")}
                  >
                    Edit
                  </button>
                </div>

                <h2 className="auth-title" style={{ fontSize: 16 }}>
                  Create a password
                </h2>
                <p className="auth-subtitle" style={{ marginBottom: 14 }}>
                  You&apos;re creating a new Creators.app account.
                </p>

                <div className="auth-input-wrap">
                  <input
                    type={showPassword ? "text" : "password"}
                    className={`auth-input has-icon-right ${passwordError ? "error" : ""}`}
                    placeholder="Create a password"
                    value={passwordInput}
                    onChange={(e) => {
                      setPasswordInput(e.target.value);
                      if (passwordError) setPasswordError("");
                    }}
                  />
                  <button
                    type="button"
                    className="auth-eye-btn"
                    onClick={() => setShowPassword((v) => !v)}
                    aria-label="Toggle password visibility"
                  >
                    {showPassword ? <EyeOff size={15} /> : <Eye size={15} />}
                  </button>
                </div>

                {passwordError ? (
                  <div className="auth-error-row">
                    <AlertTriangle size={13} style={{ flexShrink: 0, marginTop: 1 }} />
                    <span>{passwordError}</span>
                  </div>
                ) : (
                  <p className="auth-helper-text">
                    Use 8+ characters with a mix of letters, numbers &amp; symbols.
                  </p>
                )}

                <button
                  type="submit"
                  className="auth-btn-primary"
                  disabled={!passwordInput}
                >
                  Create Account
                </button>
              </form>
            )}

            {/* 3e — OTP Verification */}
            {step === "3e" && (
              <form onSubmit={handleVerifyOtp} noValidate>
                <button
                  type="button"
                  className="auth-back-btn"
                  aria-label="Back"
                  onClick={() => setStep("3a-phone")}
                >
                  <ArrowLeft size={16} />
                </button>

                <h2 className="auth-title" style={{ fontSize: 16 }}>
                  Enter verification code
                </h2>
                <p className="auth-subtitle">We sent a 6-digit code to {otpTarget}.</p>

                <div className="otp-row" onPaste={handleOtpPaste}>
                  {otpDigits.map((digit, i) => (
                    <input
                      key={i}
                      ref={(el) => {
                        otpRefs.current[i] = el;
                      }}
                      type="text"
                      inputMode="numeric"
                      maxLength={1}
                      className={`otp-box ${otpError ? "error" : ""}`}
                      value={digit}
                      onChange={(e) => handleOtpChange(i, e.target.value)}
                      onKeyDown={(e) => handleOtpKeyDown(i, e)}
                    />
                  ))}
                </div>

                {otpError && (
                  <div className="auth-error-row" style={{ marginTop: 10 }}>
                    <AlertTriangle size={13} style={{ flexShrink: 0, marginTop: 1 }} />
                    <span>{otpError}</span>
                  </div>
                )}

                <div className="auth-resend-line">
                  Didn&apos;t get a code?{" "}
                  {otpTimer > 0 ? (
                    <strong style={{ color: "#18181b" }}>
                      Resend in 00:{String(otpTimer).padStart(2, "0")}
                    </strong>
                  ) : (
                    <button
                      type="button"
                      className="auth-resend-btn"
                      onClick={() => setOtpTimer(30)}
                    >
                      Resend code
                    </button>
                  )}
                </div>

                <button
                  type="submit"
                  className="auth-btn-primary"
                  disabled={otpDigits.some((d) => !d)}
                >
                  Verify
                </button>
              </form>
            )}

            {/* 3f — Profile Completion */}
            {step === "3f" && (
              <form onSubmit={handleProfileContinue} noValidate>
                <h2 className="auth-title auth-title-center" style={{ fontSize: 20 }}>
                  Complete your profile
                </h2>
                <p className="auth-subtitle auth-subtitle-center">
                  This is how fans will see you.
                </p>

                <div className="profile-avatar-section">
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="image/png,image/jpeg,image/webp"
                    style={{ display: "none" }}
                    onChange={handleFileSelected}
                  />
                  <div
                    role="button"
                    tabIndex={0}
                    className={`profile-avatar-circle ${photoError ? "error" : ""}`}
                    onClick={() => fileInputRef.current?.click()}
                    onKeyDown={(e) => {
                      if (e.key === "Enter") fileInputRef.current?.click();
                    }}
                    title="Upload profile photo"
                  >
                    {savedAvatar ? (
                      <img
                        src={savedAvatar}
                        alt="Profile avatar"
                        className="profile-avatar-img"
                      />
                    ) : (
                      <User size={26} color="#52525b" />
                    )}
                    <span className="profile-avatar-plus">
                      <Plus size={12} strokeWidth={2.5} />
                    </span>
                  </div>

                  {savedAvatar ? (
                    <button
                      type="button"
                      className="replace-photo-btn"
                      onClick={() => fileInputRef.current?.click()}
                    >
                      Replace Photo
                    </button>
                  ) : (
                    <button
                      type="button"
                      className="replace-photo-btn"
                      style={{ color: "#71717a", textDecoration: "none", fontSize: 10.5 }}
                      onClick={() => {
                        setPendingCropImage(SAMPLE_PORTRAIT_DATA_URI);
                        setPhotoError("");
                        setStep("3f-crop");
                      }}
                    >
                      Use sample portrait
                    </button>
                  )}

                  {photoError && (
                    <div className="auth-error-row" style={{ justifyContent: "center" }}>
                      <AlertTriangle size={13} style={{ flexShrink: 0, marginTop: 1 }} />
                      <span>{photoError}</span>
                    </div>
                  )}
                </div>

                <div className="profile-name-grid">
                  <div>
                    <label className="profile-label-small">First Name</label>
                    <input
                      type="text"
                      className="auth-input"
                      placeholder="First name"
                      value={firstName}
                      onChange={(e) => setFirstName(e.target.value)}
                    />
                  </div>
                  <div>
                    <label className="profile-label-small">Last Name</label>
                    <input
                      type="text"
                      className="auth-input"
                      placeholder="Last name"
                      value={lastName}
                      onChange={(e) => setLastName(e.target.value)}
                    />
                  </div>
                </div>

                <div>
                  <label className="profile-label-small">Username</label>
                  <input
                    type="text"
                    className={`auth-input ${usernameError ? "error" : ""}`}
                    placeholder="Choose a username"
                    value={username}
                    onChange={(e) => {
                      setUsername(e.target.value);
                      if (usernameError) setUsernameError("");
                    }}
                  />
                  {usernameError && (
                    <>
                      <div className="auth-error-row">
                        <AlertTriangle size={13} style={{ flexShrink: 0, marginTop: 1 }} />
                        <span>{usernameError}</span>
                      </div>
                      <div className="username-suggestions">
                        <span>Try:</span>
                        {["aanya.kapoor", "aanya_k", "itsaanya"].map((sug) => (
                          <button
                            key={sug}
                            type="button"
                            className="username-pill"
                            onClick={() => {
                              setUsername(sug);
                              setUsernameError("");
                            }}
                          >
                            {sug}
                          </button>
                        ))}
                      </div>
                    </>
                  )}
                </div>

                <div className="creator-url-preview">
                  creators.app/{username.trim() || "username"}
                </div>

                <button
                  type="submit"
                  className={`auth-btn-primary ${
                    savedAvatar ? "purple" : photoError ? "muted-error" : ""
                  }`}
                  disabled={!firstName.trim() || !lastName.trim() || !username.trim()}
                >
                  Continue
                </button>
              </form>
            )}

            {/* 3f — Crop Photo Modal */}
            {step === "3f-crop" && (
              <div>
                <h2 className="auth-title auth-title-center" style={{ fontSize: 17 }}>
                  Crop your photo
                </h2>
                <p className="auth-subtitle auth-subtitle-center">
                  For best results, use a PNG or JPG image at least 300 × 300px.
                </p>

                <div className="crop-box">
                  <img
                    src={pendingCropImage}
                    alt="Crop preview"
                    style={{
                      width: "100%",
                      height: "100%",
                      objectFit: "cover",
                      transform: `scale(${cropZoom})`,
                      transition: "transform 0.1s ease",
                    }}
                  />
                  <div className="crop-circle-mask">
                    <div className="crop-circle-ring" />
                  </div>
                </div>

                <div className="crop-slider-row">
                  <ImageIcon size={14} />
                  <input
                    type="range"
                    min="1"
                    max="2"
                    step="0.05"
                    value={cropZoom}
                    onChange={(e) => setCropZoom(Number(e.target.value))}
                    className="crop-slider"
                  />
                  <ImageIcon size={18} />
                </div>

                <div className="crop-actions-row">
                  <button
                    type="button"
                    className="crop-cancel-btn"
                    onClick={() => setStep("3f")}
                  >
                    Cancel
                  </button>
                  <button
                    type="button"
                    className="crop-save-btn"
                    onClick={() => {
                      setSavedAvatar(pendingCropImage);
                      setStep("3f");
                    }}
                  >
                    Save Photo
                  </button>
                </div>
              </div>
            )}

            {/* 3f — Upload Failed Modal */}
            {step === "3f-upload-failed" && (
              <div>
                <h2 className="auth-title auth-title-center" style={{ fontSize: 17 }}>
                  Upload failed
                </h2>
                <p className="auth-subtitle auth-subtitle-center">
                  Check your connection and try again.
                </p>

                <div className="upload-failed-box">
                  <div className="upload-failed-icon">
                    <AlertTriangle size={18} />
                  </div>
                  <span>Upload failed</span>
                </div>

                <div className="crop-actions-row">
                  <button
                    type="button"
                    className="crop-cancel-btn"
                    onClick={() => setStep("3f")}
                  >
                    Cancel
                  </button>
                  <button
                    type="button"
                    className="crop-save-btn"
                    onClick={() => {
                      setPendingCropImage(SAMPLE_PORTRAIT_DATA_URI);
                      setStep("3f-crop");
                    }}
                  >
                    Try Again
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      <DemoSwitcher
        open={demoMenuOpen}
        setOpen={setDemoMenuOpen}
        currentStep={step}
        onSelect={applyDemoPreset}
        onGoBookings={() => router.push("/bookings")}
      />
    </div>
  );
}

function DemoSwitcher({ open, setOpen, currentStep, onSelect, onGoBookings }) {
  const items = [
    { id: "landing", label: "Landing Page (Lo-Fi)" },
    { id: "3a-email", label: "3a — Sign In (Email)" },
    { id: "3a-email-error", label: "3a — Invalid Email Error" },
    { id: "3a-phone", label: "3a — Sign In (Phone)" },
    { id: "3b", label: "3b — Existing Password" },
    { id: "3b-error", label: "3b — Incorrect Password" },
    { id: "3b-recovery-1", label: "3b — Reset Password" },
    { id: "3b-recovery-2", label: "3b — Check Inbox" },
    { id: "3c", label: "3c — Weak Password Error" },
    { id: "3e", label: "3e — OTP Verification" },
    { id: "3e-error", label: "3e — Incorrect OTP Error" },
    { id: "3f", label: "3f — Complete Profile" },
    { id: "3f-crop", label: "3f — Crop Photo Modal" },
    { id: "3f-upload-failed", label: "3f — Upload Failed" },
    { id: "3f-photo-error", label: "3f — Missing Photo Error" },
    { id: "3f-username-error", label: "3f — Username Taken" },
    { id: "3g", label: "3g — Website Preview" },
  ];

  return (
    <div className="demo-switcher-wrap">
      {open && (
        <div className="demo-switcher-panel">
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              marginBottom: 8,
            }}
          >
            <span style={{ fontSize: 11.5, fontWeight: 700 }}>Figma Screen States</span>
            <button
              type="button"
              onClick={onGoBookings}
              style={{
                background: "#18181b",
                color: "#fff",
                border: "none",
                borderRadius: 6,
                padding: "3px 8px",
                fontSize: 10.5,
                fontWeight: 600,
              }}
            >
              Bookings Flow →
            </button>
          </div>
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "1fr",
              gap: 4,
              maxHeight: 260,
              overflowY: "auto",
            }}
          >
            {items.map((it) => (
              <button
                key={it.id}
                type="button"
                onClick={() => onSelect(it.id)}
                style={{
                  textAlign: "left",
                  padding: "5px 8px",
                  borderRadius: 6,
                  border: "none",
                  fontSize: 11,
                  background: currentStep === it.id ? "#18181b" : "#f4f4f5",
                  color: currentStep === it.id ? "#ffffff" : "#18181b",
                  fontWeight: currentStep === it.id ? 600 : 500,
                }}
              >
                {it.label}
              </button>
            ))}
          </div>
        </div>
      )}
      <button
        type="button"
        className="demo-switcher-pill"
        onClick={() => setOpen((v) => !v)}
      >
        <SlidersHorizontal size={12} />
        <span>Figma States</span>
      </button>
    </div>
  );
}
