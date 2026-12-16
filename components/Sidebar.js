"use client";

import React from "react";
import {
  BarChart3,
  BookOpen,
  Calendar,
  CalendarClock,
  ChevronRight,
  ChevronsUpDown,
  Gem,
  Home,
  MessageSquare,
  Wallet,
  Zap,
} from "lucide-react";
import { useApp } from "../app/context/AppContext";

export default function Sidebar({ onNavigate }) {
  const { user, activeNav } = useApp();

  const handle = user.username || "aanya";
  const initials =
    ((user.firstName?.[0] || "A") + (user.lastName?.[0] || "K")).toUpperCase();

  const displayFullName = user.isLoggedIn
    ? `${user.firstName || "Aanya"} ${user.lastName || "Kapoor"}`.trim()
    : "Karina Dang";
  const displayEmail = user.isLoggedIn
    ? user.email || "aanya@example.com"
    : "karinadang.design@gmail.com";
  const bottomInitials = user.isLoggedIn ? initials : "KD";

  const overviewItems = [
    { label: "Home", icon: Home },
    { label: "Bookings", icon: Calendar },
    { label: "Messages", icon: MessageSquare },
    { label: "Analytics", icon: BarChart3 },
  ];

  const mainItems = [
    { label: "Brands & Work", icon: Gem, badge: 3 },
    { label: "DM Automation", icon: Zap },
    { label: "Scheduling Posts", icon: CalendarClock },
  ];

  const moreItems = [
    { label: "Wallet & Earnings", icon: Wallet },
    { label: "Learn & Earn", icon: BookOpen },
  ];

  return (
    <aside className="sidebar">
      <div>
        <div className="sidebar-brand">
          <span className="sidebar-logo-sq" />
          <span>Creators.app</span>
        </div>

        <div className="sidebar-section-label">YOUR WEBSITE</div>
        <button
          type="button"
          className="sidebar-website-pill"
          style={{ width: "100%" }}
          onClick={() => onNavigate("WebsitePreview")}
        >
          <div className="sidebar-website-left">
            <span className="sidebar-mini-avatar">
              {user.avatarUrl ? (
                <img
                  src={user.avatarUrl}
                  alt={handle}
                  style={{ width: "100%", height: "100%", objectFit: "cover" }}
                />
              ) : (
                initials
              )}
            </span>
            <span
              style={{
                fontSize: 12,
                fontWeight: 500,
                overflow: "hidden",
                textOverflow: "ellipsis",
                whiteSpace: "nowrap",
              }}
            >
              creators.app/{handle}
            </span>
          </div>
          <ChevronRight size={14} color="#71717a" />
        </button>

        <div className="sidebar-section-label">OVERVIEW</div>
        {overviewItems.map((item) => {
          const Icon = item.icon;
          const active = activeNav === item.label;
          return (
            <button
              key={item.label}
              type="button"
              className={`sidebar-nav-item ${active ? "active" : ""}`}
              onClick={() => onNavigate(item.label)}
            >
              <span className="sidebar-nav-left">
                <Icon size={15} strokeWidth={1.9} />
                <span>{item.label}</span>
              </span>
            </button>
          );
        })}

        <div className="sidebar-section-label">MAIN</div>
        {mainItems.map((item) => {
          const Icon = item.icon;
          const active = activeNav === item.label;
          return (
            <button
              key={item.label}
              type="button"
              className={`sidebar-nav-item ${active ? "active" : ""}`}
              onClick={() => onNavigate(item.label)}
            >
              <span className="sidebar-nav-left">
                <Icon size={15} strokeWidth={1.9} />
                <span>{item.label}</span>
              </span>
              {item.badge && <span className="sidebar-badge-red">{item.badge}</span>}
            </button>
          );
        })}

        <div className="sidebar-section-label">MORE</div>
        {moreItems.map((item) => {
          const Icon = item.icon;
          const active = activeNav === item.label;
          return (
            <button
              key={item.label}
              type="button"
              className={`sidebar-nav-item ${active ? "active" : ""}`}
              onClick={() => onNavigate(item.label)}
            >
              <span className="sidebar-nav-left">
                <Icon size={15} strokeWidth={1.9} />
                <span>{item.label}</span>
              </span>
            </button>
          );
        })}
      </div>

      <div className="sidebar-user-card">
        <div className="sidebar-website-left">
          <span className="sidebar-mini-avatar">{bottomInitials}</span>
          <div style={{ minWidth: 0 }}>
            <div style={{ fontSize: 12, fontWeight: 600, color: "#18181b" }}>
              {displayFullName}
            </div>
            <div
              style={{
                fontSize: 10.5,
                color: "#71717a",
                overflow: "hidden",
                textOverflow: "ellipsis",
                whiteSpace: "nowrap",
              }}
            >
              {displayEmail}
            </div>
          </div>
        </div>
        <ChevronsUpDown size={14} color="#71717a" />
      </div>
    </aside>
  );
}
