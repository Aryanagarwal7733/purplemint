"use client";

import React, { createContext, useContext, useState, useSyncExternalStore } from "react";

const SESSION_STORAGE_KEY = "creators_app_session";

const DEFAULT_USER = {
  email: "aanya@example.com",
  phone: "+91 98765 43210",
  firstName: "Aanya",
  lastName: "Kapoor",
  username: "aanya",
  avatarUrl: null,
  themeColor: "Purple",
  themeFont: "Geist",
  isLoggedIn: false,
};

const AppContext = createContext(null);

export const INITIAL_WEEKLY_HOURS = {
  Monday: {
    enabled: true,
    slots: [
      { id: "mon-1", start: "10:00 AM", end: "1:00 PM" },
      { id: "mon-2", start: "3:00 PM", end: "6:00 PM" },
    ],
  },
  Tuesday: {
    enabled: true,
    slots: [
      { id: "tue-1", start: "10:00 AM", end: "1:00 PM" },
      { id: "tue-2", start: "2:00 PM", end: "6:00 PM" },
    ],
  },
  Wednesday: {
    enabled: true,
    slots: [{ id: "wed-1", start: "10:00 AM", end: "6:00 PM" }],
  },
  Thursday: {
    enabled: true,
    slots: [
      { id: "thu-1", start: "11:00 AM", end: "1:00 PM" },
      { id: "thu-2", start: "2:00 PM", end: "6:00 PM" },
    ],
  },
  Friday: {
    enabled: true,
    slots: [{ id: "fri-1", start: "10:00 AM", end: "4:00 PM" }],
  },
  Saturday: {
    enabled: true,
    slots: [{ id: "sat-1", start: "11:00 AM", end: "2:00 PM" }],
  },
  Sunday: {
    enabled: false,
    slots: [],
  },
};

export const INITIAL_REQUESTS = [
  {
    id: "req-1",
    initial: "P",
    name: "Priya Sharma",
    handle: "@priya.wellness",
    historyLabel: "First-time booking",
    callType: "Video",
    duration: "30 min",
    price: 1500,
    dateTime: "Thu, Oct 8 · 4:00 – 4:30 PM",
    dayTag: "THU",
    dayNumber: "8",
    timeRange: "4:00 – 4:30 PM",
    respondIn: "Respond in 22h",
    note: "Hi Aanya! I love your slow morning content and would love 1:1 advice on launching a wellness newsletter.",
  },
  {
    id: "req-2",
    initial: "R",
    name: "Rohan Mehta",
    handle: "@rohan.lifts",
    historyLabel: "Booked 2 calls before",
    callType: "Voice",
    duration: "15 min",
    price: 800,
    dateTime: "Fri, Oct 9 · 11:00 – 11:15 AM",
    dayTag: "FRI",
    dayNumber: "9",
    timeRange: "11:00 – 11:15 AM",
    respondIn: "Respond in 40h",
    note: "Quick check-in on sponsor rate card and brand outreach scripts before next week's pitch.",
  },
];

export const INITIAL_UPCOMING = [
  {
    id: "up-1",
    isToday: true,
    dayTag: "TODAY",
    dayNumber: "5",
    initial: "K",
    name: "Kabir Singh",
    timeRange: "4:00 – 4:30 PM",
    callType: "Video",
    duration: "30 min",
    price: 1500,
    startsIn: "Starts in 8 min",
    canJoin: true,
  },
  {
    id: "up-2",
    isToday: false,
    dayTag: "WED",
    dayNumber: "7",
    initial: "A",
    name: "Ananya Rao",
    timeRange: "6:00 – 6:15 PM",
    callType: "Voice",
    duration: "15 min",
    price: 800,
    canJoin: false,
  },
  {
    id: "up-3",
    isToday: false,
    dayTag: "SAT",
    dayNumber: "10",
    initial: "M",
    name: "Meera Iyer",
    timeRange: "12:00 – 12:30 PM",
    callType: "Video",
    duration: "30 min",
    price: 1500,
    canJoin: false,
  },
];

export const INITIAL_PAST_CALLS = [
  {
    id: "past-1",
    initial: "V",
    name: "Vikram Patel",
    handle: "@vikram.tech",
    callType: "Video",
    duration: "30 min",
    price: 1500,
    dateTime: "Tue, Oct 2 · 3:00 – 3:30 PM",
    status: "Completed",
  },
  {
    id: "past-2",
    initial: "S",
    name: "Sneha Verma",
    handle: "@sneha.creates",
    callType: "Voice",
    duration: "15 min",
    price: 800,
    dateTime: "Mon, Oct 1 · 11:30 – 11:45 AM",
    status: "Completed",
  },
];

export const INITIAL_UNAVAILABLE = [
  {
    id: "unavail-1",
    month: "OCT",
    rangeLabel: "15–18",
    days: [15, 16, 17, 18],
    title: "Travelling",
    subtitle: "Unavailable all day",
  },
];

export const DEFAULT_BOOKING_RULES = {
  breakBetween: "15 min",
  noticeBefore: "24 hours",
  bookUpTo: "30 days ahead",
};

const emptySubscribe = () => () => {};

function readStoredUser() {
  if (typeof window === "undefined") return DEFAULT_USER;
  try {
    const raw = window.localStorage.getItem(SESSION_STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (parsed && typeof parsed === "object") {
        return { ...DEFAULT_USER, ...parsed };
      }
    }
  } catch {
    // ignore storage errors
  }
  return DEFAULT_USER;
}

export function AppProvider({ children }) {
  const authLoaded = useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false
  );

  // Creator auth & profile
  const [userState, setUserState] = useState(null);
  const user = userState ?? (authLoaded ? readStoredUser() : DEFAULT_USER);

  function setUser(updater) {
    setUserState((prev) => {
      const base = prev ?? readStoredUser();
      return typeof updater === "function" ? updater(base) : updater;
    });
  }

  function persistUser(nextUser) {
    try {
      if (nextUser?.isLoggedIn) {
        window.localStorage.setItem(SESSION_STORAGE_KEY, JSON.stringify(nextUser));
      } else {
        window.localStorage.removeItem(SESSION_STORAGE_KEY);
      }
    } catch {
      // ignore storage errors
    }
  }

  function loginUser(updates = {}) {
    setUserState((prev) => {
      const base = prev ?? readStoredUser();
      const next = { ...base, ...updates, isLoggedIn: true };
      persistUser(next);
      return next;
    });
  }

  function logout() {
    const reset = { ...DEFAULT_USER, isLoggedIn: false };
    setUserState(reset);
    persistUser(reset);
    setCallNotification("none");
  }

  // Bookings flow state
  const [bookingsView, setBookingsView] = useState("dashboard"); // 'intro' | 'dashboard' | 'availability'
  const [activeBookingsTab, setActiveBookingsTab] = useState("Availability"); // 'Availability' | 'Pricing'
  const [timezone, setTimezone] = useState("Asia/Kolkata (IST)");

  const [savedHours, setSavedHours] = useState(INITIAL_WEEKLY_HOURS);
  const [draftHours, setDraftHours] = useState(INITIAL_WEEKLY_HOURS);

  const [unavailableDays, setUnavailableDays] = useState(INITIAL_UNAVAILABLE);
  const [bookingRules, setBookingRules] = useState(DEFAULT_BOOKING_RULES);

  const [requests, setRequests] = useState(INITIAL_REQUESTS);
  const [upcomingCalls, setUpcomingCalls] = useState(INITIAL_UPCOMING);
  const [pastCalls] = useState(INITIAL_PAST_CALLS);

  const [pricing, setPricing] = useState({
    videoEnabled: true,
    videoPrice: 1500,
    videoDuration: "30 min",
    voiceEnabled: true,
    voicePrice: 800,
    voiceDuration: "15 min",
    brandCollabEnabled: true,
    aiBrandAgentEnabled: true,
  });

  // Top-right call notification toast ('none' | 'upcoming' | 'live')
  const [callNotification, setCallNotification] = useState("none");
  const [activeNav, setActiveNav] = useState("Bookings");

  const hasUnsavedAvailability = JSON.stringify(savedHours) !== JSON.stringify(draftHours);

  function saveAvailability() {
    setSavedHours(JSON.parse(JSON.stringify(draftHours)));
  }

  function discardAvailability() {
    setDraftHours(JSON.parse(JSON.stringify(savedHours)));
  }

  return (
    <AppContext.Provider
      value={{
        user,
        setUser,
        authLoaded,
        loginUser,
        logout,
        bookingsView,
        setBookingsView,
        activeBookingsTab,
        setActiveBookingsTab,
        timezone,
        setTimezone,
        savedHours,
        draftHours,
        setDraftHours,
        hasUnsavedAvailability,
        saveAvailability,
        discardAvailability,
        unavailableDays,
        setUnavailableDays,
        bookingRules,
        setBookingRules,
        requests,
        setRequests,
        upcomingCalls,
        setUpcomingCalls,
        pastCalls,
        pricing,
        setPricing,
        callNotification,
        setCallNotification,
        activeNav,
        setActiveNav,
      }}
    >
      {children}
    </AppContext.Provider>
  );
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error("useApp must be used inside AppProvider");
  return ctx;
}
