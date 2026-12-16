"use client";

import React, { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import {
  ArrowUpRight,
  Calendar,
  ChevronRight,
  Clock,
  Heart,
  MoreHorizontal,
  Phone,
  Podcast,
  SlidersHorizontal,
  Sparkles,
  TrendingUp,
  Video,
  X,
} from "lucide-react";
import { useApp } from "../app/context/AppContext";
import Sidebar from "./Sidebar";
import AvailabilityView from "./AvailabilityView";
import DashboardSections from "./DashboardSections";
import CallNotifications, { CallLobbyModal } from "./CallNotifications";

export default function BookingsFlow() {
  const router = useRouter();
  const {
    user,
    authLoaded,
    logout,
    bookingsView,
    setBookingsView,
    setActiveBookingsTab,
    hasUnsavedAvailability,
    requests,
    setRequests,
    upcomingCalls,
    setUpcomingCalls,
    pastCalls,
    callNotification,
    setCallNotification,
    activeNav,
    setActiveNav,
  } = useApp();

  useEffect(() => {
    if (authLoaded && !user.isLoggedIn) {
      router.replace("/");
    }
  }, [authLoaded, user.isLoggedIn, router]);

  const [pendingLeaveModal, setPendingLeaveModal] = useState(false);
  const [pendingLeaveTarget, setPendingLeaveTarget] = useState(null);

  const [detailItem, setDetailItem] = useState(null);
  const [showPastModal, setShowPastModal] = useState(false);
  const [showAiModal, setShowAiModal] = useState(false);
  const [lobbyCall, setLobbyCall] = useState(null);
  const [demoMenuOpen, setDemoMenuOpen] = useState(false);

  function handleNavigateSidebar(navName) {
    if (navName === "WebsitePreview") {
      router.push("/");
      return;
    }
    if (activeNav === "Bookings" && bookingsView === "availability" && hasUnsavedAvailability) {
      setPendingLeaveTarget({ type: "nav", navName });
      setPendingLeaveModal(true);
      return;
    }
    if (navName === "Logout") {
      logout();
      router.push("/");
      return;
    }
    setActiveNav(navName);
    if (navName === "Bookings") {
      setBookingsView("dashboard");
    }
  }

  function handleAttemptLeaveAvailability(targetView) {
    if (hasUnsavedAvailability) {
      setPendingLeaveTarget({ type: "view", view: targetView });
      setPendingLeaveModal(true);
      return;
    }
    setBookingsView(targetView);
  }

  function executePendingLeave() {
    if (!pendingLeaveTarget) return;
    if (pendingLeaveTarget.type === "view") {
      setBookingsView(pendingLeaveTarget.view);
    } else if (pendingLeaveTarget.type === "nav") {
      if (pendingLeaveTarget.navName === "Logout") {
        logout();
        router.push("/");
      } else {
        setActiveNav(pendingLeaveTarget.navName);
        if (pendingLeaveTarget.navName === "Bookings") {
          setBookingsView("dashboard");
        }
      }
    }
    setPendingLeaveTarget(null);
  }

  function handleAcceptRequest(req) {
    setRequests((prev) => prev.filter((r) => r.id !== req.id));
    setUpcomingCalls((prev) => [
      ...prev,
      {
        id: `up-${req.id}`,
        isToday: false,
        dayTag: req.dayTag,
        dayNumber: req.dayNumber,
        initial: req.initial,
        name: req.name,
        timeRange: req.timeRange,
        callType: req.callType,
        duration: req.duration,
        price: req.price,
        canJoin: false,
      },
    ]);
  }

  function handleDeclineRequest(reqId) {
    setRequests((prev) => prev.filter((r) => r.id !== reqId));
  }

  const nextCall = upcomingCalls[0];

  if (!authLoaded || !user.isLoggedIn) {
    return null;
  }

  return (
    <div className="app-shell">
      <Sidebar onNavigate={handleNavigateSidebar} />

      <main className="main-content">
        {/* Top-right floating notifications (C51 / C51b) */}
        <CallNotifications
          onOpenLobby={() =>
            setLobbyCall(
              nextCall || {
                initial: "K",
                name: "Kabir Singh",
                callType: "Video",
                duration: "30 min",
                price: 1500,
              }
            )
          }
        />

        {/* NON-BOOKINGS SIDEBAR VIEWS */}
        {activeNav !== "Bookings" && (
          <DashboardSections
            activeNav={activeNav}
            onGoBookings={() => {
              setActiveNav("Bookings");
              setBookingsView("dashboard");
            }}
          />
        )}

        {/* VIEW 1: C0 (alt) — Bookings: First-time intro */}
        {activeNav === "Bookings" && bookingsView === "intro" && (
          <div>
            <div className="page-header-row">
              <div>
                <h1 className="page-title">Bookings</h1>
                <p className="page-subtitle">
                  Get booked for 1:1 calls by fans and brands.
                </p>
              </div>
              <button
                type="button"
                className="outline-btn"
                onClick={() => setBookingsView("dashboard")}
              >
                View active dashboard →
              </button>
            </div>

            <div className="bookings-hero-card">
              <div>
                <div className="bookings-hero-eyebrow">BOOKINGS · 1:1 CALLS</div>
                <h2 className="bookings-hero-title">
                  Get paid for your time, and let brands come to you
                </h2>
                <p className="bookings-hero-copy">
                  Fans book paid video or voice calls with you. Brands book calls to
                  talk collabs. You set the hours and prices — and approve every
                  request.
                </p>
                <button
                  type="button"
                  className="bookings-hero-cta"
                  onClick={() => {
                    setActiveBookingsTab("Availability");
                    setBookingsView("availability");
                  }}
                >
                  <span>Set up bookings</span>
                  <ArrowUpRight size={15} />
                </button>
                <div className="bookings-hero-footnote">
                  Takes about 3 minutes. Nothing goes live until you share your link.
                </div>
              </div>

              <div style={{ display: "flex", flexDirection: "column", alignItems: "flex-end" }}>
                <div className="hero-preview-card">
                  <div
                    style={{
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "space-between",
                      marginBottom: 12,
                    }}
                  >
                    <div style={{ display: "flex", alignItems: "center", gap: 9 }}>
                      <div className="avatar-circle-sm">P</div>
                      <div>
                        <div style={{ fontSize: 13, fontWeight: 700 }}>Priya Sharma</div>
                        <div style={{ fontSize: 11, color: "#71717a" }}>
                          Video · 30 min · Thu 4:00 PM
                        </div>
                      </div>
                    </div>
                    <span style={{ fontSize: 13.5, fontWeight: 700 }}>₹1,500</span>
                  </div>
                  <div
                    style={{
                      display: "grid",
                      gridTemplateColumns: "1fr 1fr",
                      gap: 8,
                    }}
                  >
                    <button
                      type="button"
                      className="outline-btn"
                      style={{ justifyContent: "center", height: 32 }}
                    >
                      Decline
                    </button>
                    <button
                      type="button"
                      className="dark-btn"
                      style={{ justifyContent: "center", height: 32 }}
                    >
                      Accept
                    </button>
                  </div>
                </div>

                <div className="hero-collab-pill">
                  <Heart size={12} fill="#18181b" />
                  <span>Nike wants a collab call</span>
                </div>
              </div>
            </div>

            <div className="get-started-card">
              <div className="get-started-header">
                <span>GET STARTED · 2 STEPS + 2 OPTIONAL</span>
                <span style={{ display: "inline-flex", alignItems: "center", gap: 8 }}>
                  <span
                    style={{
                      width: 24,
                      height: 3,
                      borderRadius: 99,
                      background: "#e4e4e7",
                      display: "inline-block",
                    }}
                  />
                  <span
                    style={{
                      width: 24,
                      height: 3,
                      borderRadius: 99,
                      background: "#e4e4e7",
                      display: "inline-block",
                    }}
                  />
                  <span>0 of 2 done</span>
                </span>
              </div>

              <div className="get-started-grid">
                <div className="get-started-step">
                  <div
                    style={{
                      width: 22,
                      height: 22,
                      borderRadius: 6,
                      background: "#f4f4f5",
                      fontSize: 11,
                      fontWeight: 700,
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      marginBottom: 12,
                    }}
                  >
                    1
                  </div>
                  <h3 style={{ fontSize: 14, fontWeight: 700, marginBottom: 4 }}>
                    Set your hours &amp; prices
                  </h3>
                  <p style={{ fontSize: 12, color: "#71717a", marginBottom: 14, lineHeight: 1.45 }}>
                    Pick when people can book you and what each call costs — all on one
                    page.
                  </p>
                  <button
                    type="button"
                    className="dark-btn"
                    onClick={() => {
                      setActiveBookingsTab("Availability");
                      setBookingsView("availability");
                    }}
                  >
                    <Calendar size={14} />
                    <span>Set hours &amp; prices</span>
                  </button>
                </div>

                <div className="get-started-step">
                  <div
                    style={{
                      width: 22,
                      height: 22,
                      borderRadius: 6,
                      background: "#f4f4f5",
                      fontSize: 11,
                      fontWeight: 700,
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      marginBottom: 12,
                    }}
                  >
                    2
                  </div>
                  <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 4 }}>
                    <h3 style={{ fontSize: 14, fontWeight: 700 }}>
                      Let AI take brand calls
                    </h3>
                    <span
                      style={{
                        fontSize: 10,
                        fontWeight: 600,
                        background: "#f4f4f5",
                        color: "#71717a",
                        padding: "2px 7px",
                        borderRadius: 6,
                      }}
                    >
                      Optional
                    </span>
                  </div>
                  <p style={{ fontSize: 12, color: "#71717a", lineHeight: 1.45 }}>
                    Your AI agent talks in your voice, finds out budget and timeline, and
                    sends you a summary.
                  </p>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* VIEW 2: C48 — Bookings Main Dashboard */}
        {activeNav === "Bookings" && bookingsView === "dashboard" && (
          <div>
            <div className="page-header-row">
              <div>
                <h1 className="page-title">Bookings</h1>
                <p className="page-subtitle">
                  Manage 1:1 call requests from fans and brands, and your upcoming calls.
                </p>
              </div>
              <button
                type="button"
                className="outline-btn"
                onClick={() => {
                  setActiveBookingsTab("Availability");
                  setBookingsView("availability");
                }}
              >
                <Calendar size={14} />
                <span>Manage availability &amp; Pricing</span>
              </button>
            </div>

            {/* 4 Stat Cards */}
            <div className="stats-grid">
              {[
                { label: "Total live streams", value: "1,000", icon: Podcast, tint: "#7c3aed" },
                { label: "Total video calls", value: "1,000", icon: Video, tint: "#7c3aed" },
                { label: "Total audio calls", value: "1,000", icon: Phone, tint: "#7c3aed" },
                { label: "Total bookings", value: "1,000", icon: Calendar, tint: "#7c3aed" },
              ].map((stat) => {
                const Icon = stat.icon;
                return (
                  <div key={stat.label} className="stat-card">
                    <div className="stat-card-inner">
                      <div className="stat-card-label">
                        <Icon size={13} color={stat.tint} />
                        <span>{stat.label}</span>
                      </div>
                      <div className="stat-card-value">{stat.value}</div>
                    </div>
                    <div className="stat-card-trend">
                      <TrendingUp size={12} color="#16a34a" />
                      <span className="stat-trend-up">+12</span>
                      <span>from last week</span>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Main 2-column grid */}
            <div className="dashboard-split">
              {/* Left Column */}
              <div>
                <div style={{ display: "flex", justifyContent: "flex-end", marginBottom: 6 }}>
                  <button
                    type="button"
                    onClick={() => setShowPastModal(true)}
                    style={{
                      background: "none",
                      border: "none",
                      fontSize: 12,
                      fontWeight: 600,
                      color: "#18181b",
                      display: "inline-flex",
                      alignItems: "center",
                      gap: 3,
                    }}
                  >
                    <span>Past calls</span>
                    <ChevronRight size={13} />
                  </button>
                </div>

                <div className="section-bar">
                  <div className="section-label-caps">
                    <span>NEEDS YOUR RESPONSE</span>
                    <span className="count-pill">{requests.length}</span>
                  </div>
                  <span style={{ fontSize: 11, color: "#a1a1aa" }}>
                    Unanswered requests expire after 48h, or 2h before the call
                  </span>
                </div>

                {requests.length === 0 ? (
                  <div
                    className="request-card"
                    style={{ textAlign: "center", color: "#71717a", fontSize: 13 }}
                  >
                    All caught up — no pending call requests.
                  </div>
                ) : (
                  requests.map((req) => (
                    <div key={req.id} className="request-card">
                      <div className="request-card-top">
                        <div style={{ display: "flex", gap: 12 }}>
                          <div className="avatar-circle-sm">{req.initial}</div>
                          <div>
                            <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                              <span style={{ fontSize: 13.5, fontWeight: 700 }}>
                                {req.name}
                              </span>
                              <span
                                style={{
                                  fontSize: 11.5,
                                  color: "#71717a",
                                  display: "inline-flex",
                                  alignItems: "center",
                                  gap: 4,
                                }}
                              >
                                {req.callType === "Video" ? (
                                  <Video size={12} />
                                ) : (
                                  <Phone size={12} />
                                )}
                                {req.callType} · {req.duration}
                              </span>
                            </div>
                            <div style={{ fontSize: 12, color: "#71717a", marginTop: 2 }}>
                              {req.handle} · {req.historyLabel}
                            </div>
                            <div
                              style={{
                                fontSize: 12,
                                color: "#18181b",
                                fontWeight: 500,
                                marginTop: 8,
                                display: "flex",
                                alignItems: "center",
                                gap: 6,
                              }}
                            >
                              <Calendar size={12} color="#71717a" />
                              <span>{req.dateTime}</span>
                            </div>
                          </div>
                        </div>

                        <div style={{ textAlign: "right" }}>
                          <div style={{ fontSize: 14, fontWeight: 700, marginBottom: 4 }}>
                            ₹{req.price.toLocaleString("en-IN")}
                          </div>
                          <span className="respond-pill">
                            <Clock size={11} />
                            <span>{req.respondIn}</span>
                          </span>
                        </div>
                      </div>

                      <div
                        style={{
                          display: "flex",
                          alignItems: "center",
                          justifyContent: "space-between",
                          marginTop: 14,
                        }}
                      >
                        <button
                          type="button"
                          onClick={() => setDetailItem(req)}
                          style={{
                            background: "none",
                            border: "none",
                            fontSize: 12,
                            fontWeight: 600,
                            color: "#18181b",
                            display: "inline-flex",
                            alignItems: "center",
                            gap: 3,
                          }}
                        >
                          <span>View details</span>
                          <ChevronRight size={13} />
                        </button>

                        <div style={{ display: "flex", gap: 8 }}>
                          <button
                            type="button"
                            className="outline-btn"
                            style={{ height: 32, padding: "0 14px", fontSize: 12 }}
                            onClick={() => handleDeclineRequest(req.id)}
                          >
                            Decline
                          </button>
                          <button
                            type="button"
                            className="dark-btn"
                            style={{ height: 32, padding: "0 14px", fontSize: 12 }}
                            onClick={() => handleAcceptRequest(req)}
                          >
                            Accept
                          </button>
                        </div>
                      </div>
                    </div>
                  ))
                )}

                {/* UPCOMING */}
                <div className="section-bar" style={{ marginTop: 22 }}>
                  <div className="section-label-caps">
                    <span>UPCOMING</span>
                    <span className="count-pill">{upcomingCalls.length}</span>
                  </div>
                </div>

                <div className="upcoming-list-card">
                  {upcomingCalls.map((call) => (
                    <div key={call.id} className="upcoming-row">
                      <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
                        <div className={`date-tile ${call.isToday ? "today" : ""}`}>
                          <span style={{ fontSize: 9, fontWeight: 700, opacity: 0.85 }}>
                            {call.dayTag}
                          </span>
                          <span style={{ fontSize: 15, fontWeight: 700, lineHeight: 1.1 }}>
                            {call.dayNumber}
                          </span>
                        </div>

                        <div className="avatar-circle-sm">{call.initial}</div>

                        <div>
                          <div style={{ fontSize: 13.5, fontWeight: 700 }}>{call.name}</div>
                          <div
                            style={{
                              fontSize: 11.5,
                              color: "#71717a",
                              display: "flex",
                              alignItems: "center",
                              gap: 5,
                              marginTop: 2,
                            }}
                          >
                            {call.callType === "Video" ? (
                              <Video size={11} />
                            ) : (
                              <Phone size={11} />
                            )}
                            <span>
                              {call.timeRange} · {call.callType} · {call.duration} · ₹
                              {call.price.toLocaleString("en-IN")}
                            </span>
                          </div>
                        </div>
                      </div>

                      <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                        {call.startsIn && (
                          <span className="starts-pill">
                            <Clock size={11} />
                            <span>{call.startsIn}</span>
                          </span>
                        )}

                        {call.canJoin ? (
                          <button
                            type="button"
                            className="dark-btn"
                            style={{ height: 32, padding: "0 13px", fontSize: 12 }}
                            onClick={() => setLobbyCall(call)}
                          >
                            <Video size={13} />
                            <span>Join</span>
                          </button>
                        ) : (
                          <button
                            type="button"
                            className="outline-btn"
                            style={{ height: 32, padding: "0 13px", fontSize: 12 }}
                            onClick={() => setDetailItem(call)}
                          >
                            Details
                          </button>
                        )}

                        <button
                          type="button"
                          style={{
                            background: "none",
                            border: "none",
                            color: "#71717a",
                            padding: 4,
                          }}
                          aria-label="More options"
                        >
                          <MoreHorizontal size={15} />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Right Column */}
              <div>
                {nextCall && (
                  <div className="next-call-dark-card">
                    <div
                      style={{
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "space-between",
                        marginBottom: 14,
                      }}
                    >
                      <span
                        style={{
                          background: "#27272a",
                          color: "#d4d4d8",
                          fontSize: 10.5,
                          fontWeight: 600,
                          padding: "3px 9px",
                          borderRadius: 9999,
                        }}
                      >
                        Next call
                      </span>
                      <span style={{ fontSize: 11.5, color: "#a1a1aa", fontWeight: 500 }}>
                        in 8 min
                      </span>
                    </div>

                    <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 16 }}>
                      <div
                        className="avatar-circle-sm"
                        style={{ background: "#27272a", color: "#ffffff" }}
                      >
                        {nextCall.initial}
                      </div>
                      <div>
                        <div style={{ fontSize: 14, fontWeight: 700 }}>{nextCall.name}</div>
                        <div style={{ fontSize: 11.5, color: "#a1a1aa" }}>
                          Today · 4:00 PM · {nextCall.callType} · {nextCall.duration}
                        </div>
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={() => setLobbyCall(nextCall)}
                      style={{
                        width: "100%",
                        height: 38,
                        borderRadius: 8,
                        border: "none",
                        background: "#ffffff",
                        color: "#18181b",
                        fontSize: 13,
                        fontWeight: 700,
                      }}
                    >
                      Join call
                    </button>

                    <div
                      style={{
                        fontSize: 10.5,
                        color: "#71717a",
                        marginTop: 10,
                        textAlign: "center",
                      }}
                    >
                      Check your camera and mic in the lobby before{" "}
                      {nextCall.name.split(" ")[0]} joins.
                    </div>
                  </div>
                )}

                <div className="ai-summary-card">
                  <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                    <Sparkles size={16} color="#52525b" />
                    <span style={{ fontSize: 12, fontWeight: 600, lineHeight: 1.35 }}>
                      Your AI agent spoke with 2 brands — Zomato and Lenskart
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() => setShowAiModal(true)}
                    style={{
                      background: "none",
                      border: "none",
                      fontSize: 12,
                      fontWeight: 600,
                      color: "#18181b",
                      whiteSpace: "nowrap",
                      display: "inline-flex",
                      alignItems: "center",
                      gap: 2,
                    }}
                  >
                    <span>View all</span>
                    <ChevronRight size={13} />
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* VIEW 3: C5 / C25 / C26 / C26b / C27 / C40 / C40b / C41 / C42 — Availability & Pricing */}
        {activeNav === "Bookings" && bookingsView === "availability" && (
          <AvailabilityView
            onAttemptLeave={handleAttemptLeaveAvailability}
            pendingLeaveModal={pendingLeaveModal}
            setPendingLeaveModal={setPendingLeaveModal}
            onConfirmLeave={executePendingLeave}
          />
        )}
      </main>

      {/* Details Modal */}
      {detailItem && (
        <div className="modal-overlay" onClick={() => setDetailItem(null)}>
          <div className="modal-dialog" onClick={(e) => e.stopPropagation()}>
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                marginBottom: 12,
              }}
            >
              <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                <div className="avatar-circle-sm">{detailItem.initial}</div>
                <div>
                  <h3 style={{ fontSize: 15, fontWeight: 700 }}>{detailItem.name}</h3>
                  <div style={{ fontSize: 12, color: "#71717a" }}>
                    {detailItem.handle || `${detailItem.callType} · ${detailItem.duration}`}
                  </div>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setDetailItem(null)}
                style={{ background: "none", border: "none", color: "#71717a" }}
              >
                <X size={16} />
              </button>
            </div>
            <div
              style={{
                background: "#f4f4f5",
                borderRadius: 10,
                padding: 12,
                fontSize: 12.5,
                lineHeight: 1.5,
                color: "#3f3f46",
                marginBottom: 14,
              }}
            >
              <div>
                <strong>Schedule:</strong> {detailItem.dateTime || detailItem.timeRange}
              </div>
              <div>
                <strong>Session:</strong> {detailItem.callType} · {detailItem.duration} · ₹
                {detailItem.price.toLocaleString("en-IN")}
              </div>
              {detailItem.note && (
                <div style={{ marginTop: 6 }}>
                  <strong>Note:</strong> {detailItem.note}
                </div>
              )}
            </div>
            <div style={{ display: "flex", justifyContent: "flex-end" }}>
              <button
                type="button"
                className="dark-btn"
                onClick={() => setDetailItem(null)}
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Past Calls Modal */}
      {showPastModal && (
        <div className="modal-overlay" onClick={() => setShowPastModal(false)}>
          <div
            className="modal-dialog"
            style={{ maxWidth: 460 }}
            onClick={(e) => e.stopPropagation()}
          >
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                marginBottom: 14,
              }}
            >
              <h3 style={{ fontSize: 16, fontWeight: 700 }}>Past calls</h3>
              <button
                type="button"
                onClick={() => setShowPastModal(false)}
                style={{ background: "none", border: "none", color: "#71717a" }}
              >
                <X size={16} />
              </button>
            </div>
            <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
              {pastCalls.map((c) => (
                <div
                  key={c.id}
                  style={{
                    border: "1px solid #e4e4e7",
                    borderRadius: 10,
                    padding: 12,
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "center",
                  }}
                >
                  <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                    <div className="avatar-circle-sm">{c.initial}</div>
                    <div>
                      <div style={{ fontSize: 13, fontWeight: 700 }}>{c.name}</div>
                      <div style={{ fontSize: 11.5, color: "#71717a" }}>{c.dateTime}</div>
                    </div>
                  </div>
                  <div style={{ textAlign: "right" }}>
                    <div style={{ fontSize: 13, fontWeight: 700 }}>
                      ₹{c.price.toLocaleString("en-IN")}
                    </div>
                    <span className="starts-pill" style={{ fontSize: 10 }}>
                      {c.status}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* AI Brand Calls Summary Modal */}
      {showAiModal && (
        <div className="modal-overlay" onClick={() => setShowAiModal(false)}>
          <div
            className="modal-dialog"
            style={{ maxWidth: 440 }}
            onClick={(e) => e.stopPropagation()}
          >
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                marginBottom: 12,
              }}
            >
              <h3 style={{ fontSize: 16, fontWeight: 700 }}>AI Brand Agent Summaries</h3>
              <button
                type="button"
                onClick={() => setShowAiModal(false)}
                style={{ background: "none", border: "none", color: "#71717a" }}
              >
                <X size={16} />
              </button>
            </div>
            <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
              {[
                {
                  brand: "Zomato",
                  summary:
                    "Looking for 2 Reels + 1 Story integration in October. Estimated budget ₹45,000.",
                },
                {
                  brand: "Lenskart",
                  summary:
                    "Eyewear festive campaign collab call. Wants 30-min kickoff next week; budget ₹30,000.",
                },
              ].map((b) => (
                <div
                  key={b.brand}
                  style={{
                    border: "1px solid #e4e4e7",
                    borderRadius: 10,
                    padding: 12,
                  }}
                >
                  <div style={{ fontSize: 13.5, fontWeight: 700, marginBottom: 4 }}>
                    {b.brand}
                  </div>
                  <div style={{ fontSize: 12, color: "#52525b", lineHeight: 1.45 }}>
                    {b.summary}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Call Lobby Modal */}
      <CallLobbyModal call={lobbyCall} onClose={() => setLobbyCall(null)} />

      {/* Discreet Figma States Switcher */}
      <div className="demo-switcher-wrap dashboard-offset">
        {demoMenuOpen && (
          <div className="demo-switcher-panel">
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                marginBottom: 8,
              }}
            >
              <span style={{ fontSize: 11.5, fontWeight: 700 }}>Bookings States</span>
              <button
                type="button"
                onClick={() => router.push("/")}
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
                ← Login Flow
              </button>
            </div>
            <div style={{ display: "grid", gap: 4 }}>
              {[
                {
                  label: "C0 — First-time Intro",
                  action: () => {
                    setActiveNav("Bookings");
                    setBookingsView("intro");
                  },
                },
                {
                  label: "C48 — Bookings Dashboard",
                  action: () => {
                    setActiveNav("Bookings");
                    setBookingsView("dashboard");
                  },
                },
                {
                  label: "C5 — Availability Tab",
                  action: () => {
                    setActiveNav("Bookings");
                    setActiveBookingsTab("Availability");
                    setBookingsView("availability");
                  },
                },
                {
                  label: "Pricing Tab",
                  action: () => {
                    setActiveNav("Bookings");
                    setActiveBookingsTab("Pricing");
                    setBookingsView("availability");
                  },
                },
                {
                  label: "C51 — Call Coming Up (10m)",
                  action: () =>
                    setCallNotification(
                      callNotification === "upcoming" ? "none" : "upcoming"
                    ),
                },
                {
                  label: "C51b — Live Call Started",
                  action: () =>
                    setCallNotification(callNotification === "live" ? "none" : "live"),
                },
              ].map((it) => (
                <button
                  key={it.label}
                  type="button"
                  onClick={() => {
                    it.action();
                    setDemoMenuOpen(false);
                  }}
                  style={{
                    textAlign: "left",
                    padding: "6px 8px",
                    borderRadius: 6,
                    border: "none",
                    fontSize: 11,
                    background: "#f4f4f5",
                    color: "#18181b",
                    fontWeight: 500,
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
          onClick={() => setDemoMenuOpen((v) => !v)}
        >
          <SlidersHorizontal size={12} />
          <span>Figma States</span>
        </button>
      </div>
    </div>
  );
}
