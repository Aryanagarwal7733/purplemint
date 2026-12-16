"use client";

import React, { useState } from "react";
import {
  ArrowUpRight,
  BarChart3,
  BookOpen,
  Calendar,
  CalendarClock,
  Check,
  Gem,
  MessageSquare,
  Send,
  TrendingUp,
  Wallet,
  Zap,
} from "lucide-react";
import { useApp } from "../app/context/AppContext";

export default function DashboardSections({ activeNav, onGoBookings }) {
  const { user, requests, upcomingCalls } = useApp();
  const firstName = user.firstName || "Aanya";

  // Messages state
  const [selectedThreadId, setSelectedThreadId] = useState("m1");
  const [replyText, setReplyText] = useState("");
  const [threads, setThreads] = useState([
    {
      id: "m1",
      name: "Priya Sharma",
      handle: "@priya.wellness",
      messages: [
        { from: "them", text: "Hi! Looking forward to our 1:1 session on Thu at 4:00 PM." },
      ],
    },
    {
      id: "m2",
      name: "Zomato Brand Team",
      handle: "brand@zomato.com",
      messages: [
        { from: "them", text: "We reviewed your AI summary and would love to lock in October dates." },
      ],
    },
    {
      id: "m3",
      name: "Rohan Mehta",
      handle: "@rohan.lifts",
      messages: [
        { from: "them", text: "Sent a voice call request for Friday morning!" },
      ],
    },
  ]);

  // DM Automation toggles
  const [automations, setAutomations] = useState([
    { id: "a1", title: "Booking Link Auto-Reply", trigger: 'Keyword "CALL" in DMs', enabled: true },
    { id: "a2", title: "Brand Collab Rate Card", trigger: 'Keyword "COLLAB" or "SPONSOR"', enabled: true },
    { id: "a3", title: "New Follower Welcome", trigger: "On new follow", enabled: false },
  ]);

  // Wallet withdraw state
  const [withdrawn, setWithdrawn] = useState(false);

  // Learn & Earn completed items
  const [completedGuides, setCompletedGuides] = useState(["g1"]);

  // Scheduling posts quick state
  const [newPostTitle, setNewPostTitle] = useState("");
  const [scheduledPosts, setScheduledPosts] = useState([
    { id: "p1", title: "Sunday market haul — studio bag", date: "Thu, Oct 8 · 10:00 AM", status: "Scheduled" },
    { id: "p2", title: "5-minute morning breathwork routine", date: "Sat, Oct 10 · 8:30 AM", status: "Scheduled" },
  ]);

  function handleSendMessage(e) {
    e.preventDefault();
    if (!replyText.trim()) return;
    setThreads((prev) =>
      prev.map((t) =>
        t.id === selectedThreadId
          ? { ...t, messages: [...t.messages, { from: "me", text: replyText.trim() }] }
          : t
      )
    );
    setReplyText("");
  }

  if (activeNav === "Home") {
    return (
      <div>
        <div className="page-header-row">
          <div>
            <h1 className="page-title">Good afternoon, {firstName}</h1>
            <p className="page-subtitle">Here&apos;s what&apos;s happening with your page today.</p>
          </div>
          <button type="button" className="dark-btn" onClick={onGoBookings}>
            <Calendar size={14} />
            <span>Open Bookings</span>
          </button>
        </div>

        <div className="stats-grid">
          {[
            { label: "Page visits", value: "4,820", delta: "+18%" },
            { label: "Pending requests", value: String(requests.length), delta: "Needs reply" },
            { label: "Upcoming calls", value: String(upcomingCalls.length), delta: "This week" },
            { label: "Earnings (30d)", value: "₹48,200", delta: "+24%" },
          ].map((s) => (
            <div key={s.label} className="stat-card">
              <div className="stat-card-inner">
                <div className="stat-card-label">{s.label}</div>
                <div className="stat-card-value">{s.value}</div>
              </div>
              <div className="stat-card-trend">
                <TrendingUp size={12} color="#16a34a" />
                <span className="stat-trend-up">{s.delta}</span>
              </div>
            </div>
          ))}
        </div>

        <div className="panel-card">
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 10 }}>
            <h2 style={{ fontSize: 15, fontWeight: 700 }}>Upcoming 1:1 Calls</h2>
            <button type="button" className="outline-btn" onClick={onGoBookings}>
              Manage in Bookings <ArrowUpRight size={13} />
            </button>
          </div>
          {upcomingCalls.map((c) => (
            <div key={c.id} className="upcoming-row" style={{ paddingLeft: 0, paddingRight: 0 }}>
              <div>
                <div style={{ fontSize: 13.5, fontWeight: 700 }}>{c.name}</div>
                <div style={{ fontSize: 12, color: "#71717a" }}>
                  {c.dayTag} {c.dayNumber} · {c.timeRange} · {c.callType} ({c.duration})
                </div>
              </div>
              <span style={{ fontSize: 13, fontWeight: 700 }}>₹{c.price.toLocaleString("en-IN")}</span>
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (activeNav === "Messages") {
    const activeThread = threads.find((t) => t.id === selectedThreadId) || threads[0];
    return (
      <div>
        <div className="page-header-row">
          <div>
            <h1 className="page-title">Messages</h1>
            <p className="page-subtitle">Direct messages from fans and brand partners.</p>
          </div>
        </div>

        <div className="availability-split" style={{ gridTemplateColumns: "0.9fr 1.6fr" }}>
          <div className="panel-card" style={{ padding: 10 }}>
            {threads.map((t) => (
              <button
                key={t.id}
                type="button"
                onClick={() => setSelectedThreadId(t.id)}
                style={{
                  width: "100%",
                  textAlign: "left",
                  padding: "10px 12px",
                  borderRadius: 8,
                  border: "none",
                  background: t.id === selectedThreadId ? "#f4f4f5" : "transparent",
                  marginBottom: 4,
                }}
              >
                <div style={{ fontSize: 13, fontWeight: 700 }}>{t.name}</div>
                <div style={{ fontSize: 11.5, color: "#71717a" }}>{t.handle}</div>
              </button>
            ))}
          </div>

          <div className="panel-card">
            <div style={{ borderBottom: "1px solid #e4e4e7", paddingBottom: 10, marginBottom: 14 }}>
              <div style={{ fontSize: 14.5, fontWeight: 700 }}>{activeThread.name}</div>
              <div style={{ fontSize: 12, color: "#71717a" }}>{activeThread.handle}</div>
            </div>

            <div style={{ display: "flex", flexDirection: "column", gap: 10, minHeight: 180, marginBottom: 14 }}>
              {activeThread.messages.map((m, i) => (
                <div
                  key={i}
                  style={{
                    alignSelf: m.from === "me" ? "flex-end" : "flex-start",
                    background: m.from === "me" ? "#18181b" : "#f4f4f5",
                    color: m.from === "me" ? "#ffffff" : "#18181b",
                    padding: "9px 12px",
                    borderRadius: 10,
                    fontSize: 12.5,
                    maxWidth: "78%",
                  }}
                >
                  {m.text}
                </div>
              ))}
            </div>

            <form onSubmit={handleSendMessage} style={{ display: "flex", gap: 8 }}>
              <input
                type="text"
                className="auth-input"
                placeholder={`Reply to ${activeThread.name}...`}
                value={replyText}
                onChange={(e) => setReplyText(e.target.value)}
              />
              <button type="submit" className="dark-btn">
                <Send size={13} />
                <span>Send</span>
              </button>
            </form>
          </div>
        </div>
      </div>
    );
  }

  if (activeNav === "Analytics") {
    return (
      <div>
        <div className="page-header-row">
          <div>
            <h1 className="page-title">Analytics</h1>
            <p className="page-subtitle">Audience growth, booking conversions, and revenue metrics.</p>
          </div>
        </div>
        <div className="stats-grid">
          {[
            { label: "Profile Views", value: "14,290", delta: "+22% vs last mo" },
            { label: "Booking Conversion", value: "6.4%", delta: "+1.1% vs last mo" },
            { label: "Avg. Call Rating", value: "4.95", delta: "92 reviews" },
            { label: "Repeat Callers", value: "38%", delta: "+5% vs last mo" },
          ].map((item) => (
            <div key={item.label} className="stat-card">
              <div className="stat-card-inner">
                <div className="stat-card-label">
                  <BarChart3 size={13} color="#7c3aed" />
                  <span>{item.label}</span>
                </div>
                <div className="stat-card-value">{item.value}</div>
              </div>
              <div className="stat-card-trend">
                <span className="stat-trend-up">{item.delta}</span>
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (activeNav === "Brands & Work") {
    return (
      <div>
        <div className="page-header-row">
          <div>
            <h1 className="page-title">Brands &amp; Work</h1>
            <p className="page-subtitle">3 active brand collaboration inquiries qualified by your AI agent.</p>
          </div>
        </div>

        <div style={{ display: "grid", gap: 12 }}>
          {[
            { brand: "Zomato", campaign: "Festive Food Reels (2 Reels + 1 Story)", budget: "₹45,000", status: "Ready for review" },
            { brand: "Lenskart", campaign: "Eyewear Autumn Collection Kickoff", budget: "₹30,000", status: "AI call completed" },
            { brand: "Nike", campaign: "Morning Run Club Collab Call", budget: "₹65,000", status: "New inquiry" },
          ].map((b) => (
            <div key={b.brand} className="request-card" style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
              <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
                <div className="avatar-circle-sm">
                  <Gem size={15} />
                </div>
                <div>
                  <div style={{ fontSize: 14, fontWeight: 700 }}>{b.brand}</div>
                  <div style={{ fontSize: 12, color: "#71717a" }}>{b.campaign}</div>
                </div>
              </div>
              <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
                <div style={{ textAlign: "right" }}>
                  <div style={{ fontSize: 14, fontWeight: 700 }}>{b.budget}</div>
                  <span className="starts-pill">{b.status}</span>
                </div>
                <button type="button" className="dark-btn" onClick={onGoBookings}>
                  Schedule Call
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (activeNav === "DM Automation") {
    return (
      <div>
        <div className="page-header-row">
          <div>
            <h1 className="page-title">DM Automation</h1>
            <p className="page-subtitle">Automatically share your booking link and media kit when fans or brands DM you.</p>
          </div>
        </div>
        <div style={{ display: "grid", gap: 12 }}>
          {automations.map((a) => (
            <div key={a.id} className="request-card" style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
              <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
                <div className="avatar-circle-sm">
                  <Zap size={15} />
                </div>
                <div>
                  <div style={{ fontSize: 14, fontWeight: 700 }}>{a.title}</div>
                  <div style={{ fontSize: 12, color: "#71717a" }}>{a.trigger}</div>
                </div>
              </div>
              <button
                type="button"
                className={a.enabled ? "dark-btn" : "outline-btn"}
                onClick={() =>
                  setAutomations((prev) =>
                    prev.map((item) => (item.id === a.id ? { ...item, enabled: !item.enabled } : item))
                  )
                }
              >
                {a.enabled ? "Active" : "Paused"}
              </button>
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (activeNav === "Scheduling Posts") {
    return (
      <div>
        <div className="page-header-row">
          <div>
            <h1 className="page-title">Scheduling Posts</h1>
            <p className="page-subtitle">Plan exclusive drops and public feed posts for your creator page.</p>
          </div>
        </div>
        <div className="panel-card">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (!newPostTitle.trim()) return;
              setScheduledPosts((p) => [
                { id: `p-${Date.now()}`, title: newPostTitle.trim(), date: "Mon, Oct 12 · 9:00 AM", status: "Scheduled" },
                ...p,
              ]);
              setNewPostTitle("");
            }}
            style={{ display: "flex", gap: 8, marginBottom: 16 }}
          >
            <input
              type="text"
              className="auth-input"
              placeholder="Write a new post title to schedule..."
              value={newPostTitle}
              onChange={(e) => setNewPostTitle(e.target.value)}
            />
            <button type="submit" className="dark-btn">
              <CalendarClock size={14} />
              <span>Schedule</span>
            </button>
          </form>

          {scheduledPosts.map((p) => (
            <div key={p.id} className="upcoming-row" style={{ paddingLeft: 0, paddingRight: 0 }}>
              <div>
                <div style={{ fontSize: 13.5, fontWeight: 700 }}>{p.title}</div>
                <div style={{ fontSize: 12, color: "#71717a" }}>{p.date}</div>
              </div>
              <span className="starts-pill">{p.status}</span>
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (activeNav === "Wallet & Earnings") {
    return (
      <div>
        <div className="page-header-row">
          <div>
            <h1 className="page-title">Wallet &amp; Earnings</h1>
            <p className="page-subtitle">Track payouts from 1:1 calls, memberships, and brand collaborations.</p>
          </div>
          <button
            type="button"
            className="dark-btn"
            onClick={() => setWithdrawn(true)}
            disabled={withdrawn}
          >
            <Wallet size={14} />
            <span>{withdrawn ? "Payout Requested" : "Withdraw to Bank"}</span>
          </button>
        </div>

        <div className="stats-grid" style={{ gridTemplateColumns: "repeat(3, 1fr)" }}>
          <div className="stat-card">
            <div className="stat-card-inner">
              <div className="stat-card-label">Available Balance</div>
              <div className="stat-card-value">{withdrawn ? "₹0" : "₹48,200"}</div>
            </div>
            <div className="stat-card-trend">Instant UPI &amp; NEFT</div>
          </div>
          <div className="stat-card">
            <div className="stat-card-inner">
              <div className="stat-card-label">Pending Escrow</div>
              <div className="stat-card-value">₹2,300</div>
            </div>
            <div className="stat-card-trend">Releases after call</div>
          </div>
          <div className="stat-card">
            <div className="stat-card-inner">
              <div className="stat-card-label">Lifetime Earnings</div>
              <div className="stat-card-value">₹2,14,500</div>
            </div>
            <div className="stat-card-trend">
              <span className="stat-trend-up">+24%</span> this quarter
            </div>
          </div>
        </div>

        <div className="panel-card">
          <h2 style={{ fontSize: 15, fontWeight: 700, marginBottom: 10 }}>Recent Transactions</h2>
          {[
            { name: "Kabir Singh · Video 30 min", date: "Today", amount: "+₹1,500" },
            { name: "Vikram Patel · Video 30 min", date: "Oct 2", amount: "+₹1,500" },
            { name: "Sneha Verma · Voice 15 min", date: "Oct 1", amount: "+₹800" },
          ].map((tx) => (
            <div key={tx.name} className="upcoming-row" style={{ paddingLeft: 0, paddingRight: 0 }}>
              <div>
                <div style={{ fontSize: 13, fontWeight: 600 }}>{tx.name}</div>
                <div style={{ fontSize: 11.5, color: "#71717a" }}>{tx.date}</div>
              </div>
              <span style={{ fontSize: 13.5, fontWeight: 700, color: "#15803d" }}>{tx.amount}</span>
            </div>
          ))}
        </div>
      </div>
    );
  }

  // Learn & Earn
  return (
    <div>
      <div className="page-header-row">
        <div>
          <h1 className="page-title">Learn &amp; Earn</h1>
          <p className="page-subtitle">Creator guides to grow bookings and brand revenue.</p>
        </div>
      </div>
      <div style={{ display: "grid", gap: 12 }}>
        {[
          { id: "g1", title: "Pricing your 1:1 video and voice calls", time: "3 min read" },
          { id: "g2", title: "Letting your AI agent qualify brand collab budgets", time: "4 min read" },
          { id: "g3", title: "Turning Instagram DMs into paid consultations", time: "5 min read" },
        ].map((g) => {
          const done = completedGuides.includes(g.id);
          return (
            <div key={g.id} className="request-card" style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
              <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
                <div className="avatar-circle-sm">
                  <BookOpen size={15} />
                </div>
                <div>
                  <div style={{ fontSize: 14, fontWeight: 700 }}>{g.title}</div>
                  <div style={{ fontSize: 12, color: "#71717a" }}>{g.time}</div>
                </div>
              </div>
              <button
                type="button"
                className={done ? "outline-btn" : "dark-btn"}
                onClick={() =>
                  setCompletedGuides((prev) =>
                    prev.includes(g.id) ? prev.filter((x) => x !== g.id) : [...prev, g.id]
                  )
                }
              >
                {done && <Check size={13} />}
                <span>{done ? "Completed" : "Mark Read"}</span>
              </button>
            </div>
          );
        })}
      </div>
    </div>
  );
}
