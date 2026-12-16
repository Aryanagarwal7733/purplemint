"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { BookOpen, CreditCard, Link2, Image as ImageIcon } from "lucide-react";
import { useApp } from "../app/context/AppContext";

const COLOR_OPTIONS = [
  { name: "Purple", hex: "#5b2eff" },
  { name: "Charcoal", hex: "#18181b" },
  { name: "Orange", hex: "#ea580c" },
  { name: "Red", hex: "#dc2626" },
];

const FONT_OPTIONS = [
  { name: "Geist", cssVar: "var(--font-geist), sans-serif" },
  { name: "Figtree", cssVar: "var(--font-figtree), sans-serif" },
  { name: "DM Sans", cssVar: "var(--font-dm-sans), sans-serif" },
  { name: "Urbanist", cssVar: "var(--font-urbanist), sans-serif" },
];

export default function WebsitePreviewStep({ onBack }) {
  const router = useRouter();
  const { user, setUser, setBookingsView } = useApp();
  const [feedFilter, setFeedFilter] = useState("All");
  const [reminderSet, setReminderSet] = useState(false);

  const selectedColorObj =
    COLOR_OPTIONS.find((c) => c.name === user.themeColor) || COLOR_OPTIONS[0];
  const selectedFontObj =
    FONT_OPTIONS.find((f) => f.name === user.themeFont) || FONT_OPTIONS[0];

  const displayName =
    [user.firstName, user.lastName].filter(Boolean).join(" ") || "Aanya Kapoor";
  const handle = user.username || "aanya";
  const initials =
    ((user.firstName?.[0] || "A") + (user.lastName?.[0] || "K")).toUpperCase();

  function finishOnboarding(targetView) {
    setUser((prev) => ({ ...prev, isLoggedIn: true }));
    setBookingsView(targetView);
    router.push("/bookings");
  }

  return (
    <div className="website-preview-page">
      <div style={{ width: "100%", maxWidth: 1080 }}>
        <div className="website-preview-shell">
          {/* Left: Live Browser Preview */}
          <div>
            <div
              className="browser-mockup"
              style={{
                "--site-accent": selectedColorObj.hex,
                fontFamily: selectedFontObj.cssVar,
              }}
            >
              <div className="browser-chrome">
                <div className="browser-dots">
                  <span className="browser-dot" style={{ background: "#ef4444" }} />
                  <span className="browser-dot" style={{ background: "#f59e0b" }} />
                  <span className="browser-dot" style={{ background: "#22c55e" }} />
                </div>
                <div className="browser-url-bar">creators.app/{handle}</div>
              </div>

              <div className="site-preview-body">
                <div className="site-nav">
                  <div className="site-nav-left">
                    <span>Home</span>
                    <span style={{ color: "#71717a" }}>Exclusive</span>
                  </div>
                  <div className="site-nav-right">
                    <span style={{ color: "#52525b" }}>Log in</span>
                    <span
                      style={{
                        background: selectedColorObj.hex,
                        color: "#ffffff",
                        padding: "4px 10px",
                        borderRadius: 9999,
                        fontSize: 10,
                        fontWeight: 600,
                      }}
                    >
                      Join
                    </span>
                    <span style={{ fontSize: 12, color: "#71717a" }}>☰</span>
                  </div>
                </div>

                <div className="site-grid">
                  {/* Profile Card */}
                  <div>
                    <div className="site-profile-card">
                      <div className="site-hero-banner" />
                      <div className="site-avatar-overlap">
                        {user.avatarUrl ? (
                          <img
                            src={user.avatarUrl}
                            alt={displayName}
                            style={{ width: "100%", height: "100%", objectFit: "cover" }}
                          />
                        ) : (
                          initials
                        )}
                      </div>
                      <div style={{ fontSize: 12, fontWeight: 700 }}>{displayName}</div>
                      <p
                        style={{
                          fontSize: 8.5,
                          color: "#71717a",
                          padding: "4px 10px 0",
                          lineHeight: 1.4,
                        }}
                      >
                        Creator & wellness coach — sharing slow living routines, daily
                        mindset notes, and 1:1 sessions.
                      </p>
                      <div className="site-action-row">
                        <button
                          type="button"
                          className="site-accent-btn"
                          style={{ background: selectedColorObj.hex }}
                        >
                          Send Enquiry
                        </button>
                        <button
                          type="button"
                          className="site-accent-btn"
                          style={{
                            background: "#f4f4f5",
                            color: "#18181b",
                          }}
                        >
                          Connect
                        </button>
                      </div>
                    </div>

                    <div
                      style={{
                        border: "1px solid #e4e4e7",
                        borderRadius: 10,
                        padding: 10,
                        marginTop: 10,
                      }}
                    >
                      <div
                        style={{
                          fontSize: 10,
                          fontWeight: 700,
                          marginBottom: 8,
                          textAlign: "left",
                        }}
                      >
                        Highlights
                      </div>
                      <div style={{ display: "grid", gridTemplateColumns: "repeat(4,1fr)", gap: 6 }}>
                        {["Yoga", "Recipes", "Routine", "Q&A"].map((item) => (
                          <div key={item} style={{ textAlign: "center" }}>
                            <div
                              style={{
                                height: 28,
                                borderRadius: 6,
                                background: "#f4f4f5",
                                marginBottom: 3,
                              }}
                            />
                            <span style={{ fontSize: 8, color: "#71717a" }}>{item}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>

                  {/* Center Feed */}
                  <div>
                    <div className="site-feed-pills">
                      {["All", "Members Only", "Public"].map((pill) => (
                        <button
                          key={pill}
                          type="button"
                          onClick={() => setFeedFilter(pill)}
                          className={`site-feed-pill ${feedFilter === pill ? "active" : ""}`}
                        >
                          {pill}
                        </button>
                      ))}
                    </div>

                    <div style={{ fontSize: 10, fontWeight: 700, marginBottom: 6 }}>Recent</div>
                    <div style={{ fontSize: 8.5, color: "#a1a1aa", marginBottom: 6 }}>
                      Pinned · 2h ago
                    </div>

                    <div
                      style={{
                        display: "grid",
                        gridTemplateColumns: "1.3fr 1fr",
                        gap: 6,
                        marginBottom: 6,
                      }}
                    >
                      <div className="site-post-placeholder" style={{ height: 112 }}>
                        <ImageIcon size={16} />
                      </div>
                      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 6 }}>
                        <div className="site-post-placeholder" style={{ height: 53 }}>
                          <ImageIcon size={12} />
                        </div>
                        <div className="site-post-placeholder" style={{ height: 53 }}>
                          <ImageIcon size={12} />
                        </div>
                        <div className="site-post-placeholder" style={{ height: 53 }}>
                          <ImageIcon size={12} />
                        </div>
                        <div
                          className="site-post-placeholder"
                          style={{
                            height: 53,
                            background: "#3f3f46",
                            color: "#ffffff",
                            fontSize: 11,
                            fontWeight: 700,
                          }}
                        >
                          +3
                        </div>
                      </div>
                    </div>

                    <div style={{ fontSize: 9.5, fontWeight: 600, marginBottom: 4 }}>
                      Sunday market haul — what&apos;s in my studio bag this week
                    </div>
                    <p style={{ fontSize: 8.5, color: "#71717a", lineHeight: 1.4, marginBottom: 10 }}>
                      Three things I wish someone told me before my first year of teaching
                      and creating online: your body will not look like your audience&apos;s expectations.
                    </p>

                    <div style={{ display: "grid", gridTemplateColumns: "1.2fr 1fr", gap: 6 }}>
                      <div className="site-post-placeholder" style={{ height: 82 }}>
                        <ImageIcon size={14} />
                      </div>
                      <div style={{ display: "grid", gap: 6 }}>
                        <div className="site-post-placeholder" style={{ height: 38 }}>
                          <ImageIcon size={12} />
                        </div>
                        <div className="site-post-placeholder" style={{ height: 38 }}>
                          <ImageIcon size={12} />
                        </div>
                      </div>
                    </div>
                    <div style={{ fontSize: 9.5, fontWeight: 600, marginTop: 6 }}>Studio shoot</div>
                  </div>

                  {/* Right Column */}
                  <div>
                    <div className="site-event-card">
                      <div
                        style={{
                          fontSize: 7.5,
                          letterSpacing: "0.08em",
                          textTransform: "uppercase",
                          opacity: 0.85,
                          marginBottom: 6,
                        }}
                      >
                        ● UPCOMING EVENT
                      </div>
                      <div style={{ fontSize: 11, fontWeight: 700, lineHeight: 1.3, marginBottom: 8 }}>
                        Live Q&amp;A: Building a Slow Morning Routine
                      </div>
                      <button
                        type="button"
                        onClick={() => setReminderSet((v) => !v)}
                        style={{
                          background: "#ffffff",
                          color: "#18181b",
                          border: "none",
                          borderRadius: 6,
                          fontSize: 9,
                          fontWeight: 600,
                          padding: "4px 9px",
                        }}
                      >
                        {reminderSet ? "✓ Reminder Set" : "Set Reminder"}
                      </button>
                    </div>

                    <div
                      style={{
                        display: "flex",
                        justifyContent: "space-between",
                        alignItems: "center",
                        marginBottom: 6,
                      }}
                    >
                      <span style={{ fontSize: 10, fontWeight: 700 }}>Subscriptions</span>
                      <span style={{ fontSize: 8.5, color: "#71717a" }}>View all ›</span>
                    </div>

                    {[
                      { name: "Community", price: "₹199", desc: "Community posts & Q&As" },
                      { name: "Inner Circle", price: "₹599", desc: "Everything + 1:1 access" },
                    ].map((tier) => (
                      <div key={tier.name} className="site-sub-card">
                        <div style={{ fontSize: 9.5, fontWeight: 600 }}>{tier.name}</div>
                        <div style={{ fontSize: 12, fontWeight: 700, margin: "2px 0" }}>
                          {tier.price}{" "}
                          <span style={{ fontSize: 8.5, fontWeight: 400, color: "#71717a" }}>
                            /mo
                          </span>
                        </div>
                        <div style={{ fontSize: 8, color: "#71717a", marginBottom: 6 }}>
                          {tier.desc}
                        </div>
                        <button
                          type="button"
                          style={{
                            width: "100%",
                            border: "none",
                            borderRadius: 5,
                            padding: "5px 0",
                            background: selectedColorObj.hex,
                            color: "#ffffff",
                            fontSize: 9,
                            fontWeight: 600,
                          }}
                        >
                          Subscribe
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>

            <div className="website-cta-bar">
              <button
                type="button"
                className="auth-btn-primary purple"
                style={{ width: "auto", padding: "0 22px", marginTop: 0 }}
                onClick={() => finishOnboarding("intro")}
              >
                Complete Building the Website
              </button>
              <button
                type="button"
                className="website-skip-btn"
                onClick={() => finishOnboarding("dashboard")}
              >
                Skip to Dashboard
              </button>
              {onBack && (
                <button
                  type="button"
                  onClick={onBack}
                  style={{
                    marginLeft: "auto",
                    background: "none",
                    border: "none",
                    fontSize: 12,
                    color: "#71717a",
                  }}
                >
                  ← Back to Profile
                </button>
              )}
            </div>
          </div>

          {/* Right: Make it yours Customizer */}
          <div>
            <div className="customize-card">
              <h2 style={{ fontSize: 16, fontWeight: 700, marginBottom: 4 }}>Make it yours</h2>
              <p style={{ fontSize: 12, color: "#71717a", marginBottom: 16 }}>
                Pick a look for your site. You can change this anytime.
              </p>

              <div style={{ fontSize: 11.5, fontWeight: 600 }}>Color</div>
              <div className="color-swatches-row">
                {COLOR_OPTIONS.map((c) => {
                  const selected = user.themeColor === c.name;
                  return (
                    <button
                      key={c.name}
                      type="button"
                      className="color-swatch-item"
                      onClick={() =>
                        setUser((prev) => ({ ...prev, themeColor: c.name }))
                      }
                    >
                      <span className={`color-circle ${selected ? "selected" : ""}`}>
                        <span
                          className="color-circle-inner"
                          style={{ background: c.hex }}
                        />
                      </span>
                      <span style={{ fontWeight: selected ? 600 : 400 }}>{c.name}</span>
                    </button>
                  );
                })}
              </div>

              <div style={{ fontSize: 11.5, fontWeight: 600 }}>Font</div>
              <div className="font-options-stack">
                {FONT_OPTIONS.map((f) => {
                  const selected = user.themeFont === f.name;
                  return (
                    <button
                      key={f.name}
                      type="button"
                      className={`font-option-btn ${selected ? "selected" : ""}`}
                      style={{ fontFamily: f.cssVar }}
                      onClick={() =>
                        setUser((prev) => ({ ...prev, themeFont: f.name }))
                      }
                    >
                      <span style={{ fontWeight: 600, color: "#71717a", width: 22 }}>Aa</span>
                      <span>{f.name}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="customize-card" style={{ padding: "16px 18px" }}>
              <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
                <div style={{ display: "flex", alignItems: "center", gap: 10, fontSize: 12.5, color: "#3f3f46" }}>
                  <BookOpen size={15} color="#71717a" />
                  <span>Post exclusive content for your subscribers</span>
                </div>
                <div style={{ display: "flex", alignItems: "center", gap: 10, fontSize: 12.5, color: "#3f3f46" }}>
                  <CreditCard size={15} color="#71717a" />
                  <span>Sell memberships &amp; one-off unlocks</span>
                </div>
                <div style={{ display: "flex", alignItems: "center", gap: 10, fontSize: 12.5, color: "#3f3f46" }}>
                  <Link2 size={15} color="#71717a" />
                  <span>Replace every other bio link with this one</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
