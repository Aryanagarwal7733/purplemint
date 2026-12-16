"use client";

import React, { useState } from "react";
import {
  ArrowLeft,
  ArrowUpRight,
  Calendar as CalendarIcon,
  Check,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Copy,
  Globe,
  Plus,
  Shield,
  Tag,
  X,
} from "lucide-react";
import { DEFAULT_BOOKING_RULES, useApp } from "../app/context/AppContext";

const DAYS_ORDER = [
  "Monday",
  "Tuesday",
  "Wednesday",
  "Thursday",
  "Friday",
  "Saturday",
  "Sunday",
];

const TIME_OPTIONS = [
  "9:00 AM",
  "9:30 AM",
  "10:00 AM",
  "10:30 AM",
  "11:00 AM",
  "11:30 AM",
  "12:00 PM",
  "12:30 PM",
  "1:00 PM",
  "1:30 PM",
  "2:00 PM",
  "2:30 PM",
  "3:00 PM",
  "3:30 PM",
  "4:00 PM",
  "4:30 PM",
  "5:00 PM",
  "5:30 PM",
  "6:00 PM",
  "6:30 PM",
  "7:00 PM",
  "7:30 PM",
  "8:00 PM",
  "8:30 PM",
  "9:00 PM",
  "9:30 PM",
];

export default function AvailabilityView({
  onAttemptLeave,
  pendingLeaveModal,
  setPendingLeaveModal,
  onConfirmLeave,
}) {
  const {
    user,
    activeBookingsTab,
    setActiveBookingsTab,
    timezone,
    setTimezone,
    draftHours,
    setDraftHours,
    hasUnsavedAvailability,
    saveAvailability,
    discardAvailability,
    unavailableDays,
    setUnavailableDays,
    bookingRules,
    setBookingRules,
    pricing,
    setPricing,
  } = useApp();

  // Inline slot editor (C25)
  const [editingDay, setEditingDay] = useState(null);
  const [newStart, setNewStart] = useState("7:00 PM");
  const [newEnd, setNewEnd] = useState("9:00 PM");
  const [openTimeDropdown, setOpenTimeDropdown] = useState(null); // 'start' | 'end' | null

  // Copy popover (C26 / C26b)
  const [copySourceDay, setCopySourceDay] = useState(null);
  const [copyTargets, setCopyTargets] = useState({});

  // Add unavailable days modal (C27)
  const [showUnavailModal, setShowUnavailModal] = useState(false);
  const [selectedCalDays, setSelectedCalDays] = useState([20, 21, 22]);
  const [unavailReason, setUnavailReason] = useState("Travelling");

  // Tab-switch unsaved modal (C42)
  const [showTabUnsavedModal, setShowTabUnsavedModal] = useState(false);

  // Toast (C40b)
  const [showSaveToast, setShowSaveToast] = useState(false);
  const [copiedLinkToast, setCopiedLinkToast] = useState(false);
  const [tzOpen, setTzOpen] = useState(false);

  // Public booking page preview modal
  const [showBookingPageModal, setShowBookingPageModal] = useState(false);

  function triggerSaveToast() {
    saveAvailability();
    setShowSaveToast(true);
    setTimeout(() => setShowSaveToast(false), 3200);
  }

  function toggleDay(day) {
    setDraftHours((prev) => {
      const curr = prev[day];
      const nextEnabled = !curr.enabled;
      return {
        ...prev,
        [day]: {
          enabled: nextEnabled,
          slots:
            nextEnabled && curr.slots.length === 0
              ? [{ id: `${day}-${Date.now()}`, start: "10:00 AM", end: "1:00 PM" }]
              : curr.slots,
        },
      };
    });
  }

  function removeSlot(day, slotId) {
    setDraftHours((prev) => {
      const nextSlots = prev[day].slots.filter((s) => s.id !== slotId);
      return {
        ...prev,
        [day]: {
          enabled: nextSlots.length > 0 ? prev[day].enabled : false,
          slots: nextSlots,
        },
      };
    });
  }

  function openAddSlot(day) {
    setCopySourceDay(null);
    setEditingDay(day);
    setNewStart("7:00 PM");
    setNewEnd("9:00 PM");
    setOpenTimeDropdown(null);
  }

  function confirmAddSlot(day) {
    setDraftHours((prev) => ({
      ...prev,
      [day]: {
        enabled: true,
        slots: [
          ...prev[day].slots,
          { id: `${day}-${Date.now()}`, start: newStart, end: newEnd },
        ],
      },
    }));
    setEditingDay(null);
    setOpenTimeDropdown(null);
  }

  function slotsSignature(slots) {
    return slots.map((s) => `${s.start}-${s.end}`).join("|");
  }

  function openCopyPopover(day) {
    setEditingDay(null);
    if (copySourceDay === day) {
      setCopySourceDay(null);
      return;
    }
    const sourceSig = slotsSignature(draftHours[day].slots);
    const initialTargets = {};
    DAYS_ORDER.forEach((d) => {
      if (d === day) return;
      const same =
        draftHours[d].enabled && slotsSignature(draftHours[d].slots) === sourceSig;
      if (!same && d !== "Sunday" && d !== "Saturday") {
        initialTargets[d] = true;
      } else {
        initialTargets[d] = false;
      }
    });
    setCopyTargets(initialTargets);
    setCopySourceDay(day);
  }

  function applyCopy(sourceDay) {
    const sourceSlots = draftHours[sourceDay].slots;
    setDraftHours((prev) => {
      const next = { ...prev };
      DAYS_ORDER.forEach((d) => {
        if (d !== sourceDay && copyTargets[d]) {
          next[d] = {
            enabled: true,
            slots: sourceSlots.map((s, idx) => ({
              id: `${d}-cp-${Date.now()}-${idx}`,
              start: s.start,
              end: s.end,
            })),
          };
        }
      });
      return next;
    });
    setCopySourceDay(null);
  }

  function handleTabClick(targetTab) {
    if (targetTab === activeBookingsTab) return;
    if (activeBookingsTab === "Availability" && hasUnsavedAvailability) {
      setShowTabUnsavedModal(true);
      return;
    }
    setActiveBookingsTab(targetTab);
  }

  function isTimeInUse(day, timeStr) {
    return draftHours[day]?.slots.some(
      (s) => s.start === timeStr || s.end === timeStr
    );
  }

  // Existing unavailable day numbers in October 2026
  const alreadyUnavailableNumbers = unavailableDays.flatMap((u) => u.days);

  function toggleCalendarDay(dayNum) {
    if (alreadyUnavailableNumbers.includes(dayNum)) return;
    setSelectedCalDays((prev) =>
      prev.includes(dayNum)
        ? prev.filter((d) => d !== dayNum)
        : [...prev, dayNum].sort((a, b) => a - b)
    );
  }

  function saveUnavailableSelection() {
    if (selectedCalDays.length === 0) {
      setShowUnavailModal(false);
      return;
    }
    const sorted = [...selectedCalDays].sort((a, b) => a - b);
    const rangeLabel =
      sorted.length === 1
        ? `${sorted[0]}`
        : `${sorted[0]}–${sorted[sorted.length - 1]}`;
    setUnavailableDays((prev) => [
      ...prev,
      {
        id: `unavail-${Date.now()}`,
        month: "OCT",
        rangeLabel,
        days: sorted,
        title: unavailReason.trim() || "Unavailable",
        subtitle: "Unavailable all day",
      },
    ]);
    setSelectedCalDays([]);
    setShowUnavailModal(false);
  }

  const bookingHandle = user.username || "aanya";

  return (
    <div>
      {/* Back to Bookings */}
      <button
        type="button"
        onClick={() => onAttemptLeave("dashboard")}
        style={{
          background: "none",
          border: "none",
          display: "inline-flex",
          alignItems: "center",
          gap: 6,
          fontSize: 12.5,
          color: "#52525b",
          fontWeight: 500,
          marginBottom: 12,
        }}
      >
        <ArrowLeft size={14} />
        <span>Bookings</span>
      </button>

      {/* Header Row */}
      <div className="page-header-row">
        <div>
          <h1 className="page-title">Availability &amp; pricing</h1>
          <p className="page-subtitle">
            Set when people can book you, and what your calls cost.
          </p>

          <div className="segmented-tabs">
            <button
              type="button"
              className={`segmented-tab ${
                activeBookingsTab === "Availability" ? "active" : ""
              }`}
              onClick={() => handleTabClick("Availability")}
            >
              <CalendarIcon size={13} />
              <span>Availability</span>
            </button>
            <button
              type="button"
              className={`segmented-tab ${
                activeBookingsTab === "Pricing" ? "active" : ""
              }`}
              onClick={() => handleTabClick("Pricing")}
            >
              <Tag size={13} />
              <span>Pricing</span>
            </button>
          </div>
        </div>

        {activeBookingsTab === "Availability" && (
          <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
            <div style={{ position: "relative" }}>
              <button
                type="button"
                className="tz-dropdown-btn"
                onClick={() => setTzOpen((v) => !v)}
                aria-label="Timezone"
              >
                <Globe size={14} color="#71717a" />
                <span>{timezone}</span>
                <ChevronDown size={14} color="#71717a" />
              </button>
              {tzOpen && (
                <div className="tz-dropdown-menu">
                  {[
                    "Asia/Kolkata (IST)",
                    "America/New_York (EST)",
                    "Europe/London (GMT)",
                  ].map((tz) => (
                    <button
                      key={tz}
                      type="button"
                      className="time-dropdown-option"
                      onClick={() => {
                        setTimezone(tz);
                        setTzOpen(false);
                      }}
                    >
                      <span>{tz}</span>
                      {timezone === tz && <Check size={12} />}
                    </button>
                  ))}
                </div>
              )}
            </div>

            <button
              type="button"
              className="dark-btn"
              disabled={!hasUnsavedAvailability}
              onClick={triggerSaveToast}
            >
              Save availability
            </button>
          </div>
        )}
      </div>

      {/* AVAILABILITY TAB */}
      {activeBookingsTab === "Availability" ? (
        <div className="availability-split">
          {/* Left: Weekly Hours */}
          <div className="panel-card">
            <h2 style={{ fontSize: 15, fontWeight: 700, marginBottom: 4 }}>
              Weekly hours
            </h2>
            <p style={{ fontSize: 12, color: "#71717a", marginBottom: 14, lineHeight: 1.45 }}>
              Set when you&apos;re free. Fans and brands book from these hours — you
              approve every request. Brand calls follow your AI agent&apos;s hours while
              it&apos;s on.
            </p>

            <div>
              {DAYS_ORDER.map((day) => {
                const dayState = draftHours[day];
                const isEditingThis = editingDay === day;
                const isCopyingThis = copySourceDay === day;

                const sourceSig = slotsSignature(dayState.slots);
                const sameDays = DAYS_ORDER.filter(
                  (d) =>
                    d !== day &&
                    draftHours[d].enabled &&
                    slotsSignature(draftHours[d].slots) === sourceSig
                );
                const selectedCopyCount = DAYS_ORDER.filter(
                  (d) => d !== day && copyTargets[d]
                ).length;
                const selectedCopyNames = DAYS_ORDER.filter(
                  (d) => d !== day && copyTargets[d]
                );

                return (
                  <div key={day} className="day-row">
                    <div
                      className={`day-checkbox-label ${
                        !dayState.enabled ? "disabled" : ""
                      }`}
                      onClick={() => toggleDay(day)}
                    >
                      <span
                        className={`custom-checkbox ${
                          dayState.enabled ? "checked" : ""
                        }`}
                      >
                        {dayState.enabled && <Check size={11} strokeWidth={3} />}
                      </span>
                      <span>{day}</span>
                    </div>

                    <div className="time-slots-wrap">
                      <div className="time-slots-line">
                        {dayState.enabled ? (
                          <>
                            {dayState.slots.map((slot) => (
                              <div key={slot.id} className="time-chip">
                                <span>
                                  {slot.start} – {slot.end}
                                </span>
                                <button
                                  type="button"
                                  onClick={() => removeSlot(day, slot.id)}
                                  aria-label={`Remove ${slot.start} to ${slot.end}`}
                                  style={{
                                    background: "none",
                                    border: "none",
                                    color: "#a1a1aa",
                                    display: "inline-flex",
                                    padding: 0,
                                  }}
                                >
                                  <X size={11} />
                                </button>
                              </div>
                            ))}
                            {!isEditingThis && (
                              <button
                                type="button"
                                className="add-slot-btn"
                                onClick={() => openAddSlot(day)}
                                title="Add hours"
                              >
                                <Plus size={13} />
                              </button>
                            )}
                          </>
                        ) : (
                          <span style={{ fontSize: 12.5, color: "#a1a1aa", paddingTop: 4 }}>
                            Unavailable
                          </span>
                        )}
                      </div>

                      {/* C25: Inline add hours editor */}
                      {isEditingThis && (
                        <div className="inline-time-editor">
                          <div style={{ position: "relative" }}>
                            <button
                              type="button"
                              className="time-select-btn"
                              onClick={() =>
                                setOpenTimeDropdown((v) =>
                                  v === "start" ? null : "start"
                                )
                              }
                            >
                              <span>{newStart}</span>
                              <ChevronDown size={13} color="#71717a" />
                            </button>

                            {openTimeDropdown === "start" && (
                              <div className="time-dropdown-menu">
                                {TIME_OPTIONS.map((t) => {
                                  const inUse = isTimeInUse(day, t);
                                  const active = t === newStart;
                                  return (
                                    <button
                                      key={t}
                                      type="button"
                                      disabled={inUse}
                                      className="time-dropdown-option"
                                      onClick={() => {
                                        setNewStart(t);
                                        setOpenTimeDropdown(null);
                                      }}
                                    >
                                      <span>{t}</span>
                                      {inUse ? (
                                        <span style={{ fontSize: 10.5, color: "#a1a1aa" }}>
                                          In use
                                        </span>
                                      ) : active ? (
                                        <Check size={12} />
                                      ) : null}
                                    </button>
                                  );
                                })}
                                <div
                                  style={{
                                    borderTop: "1px solid #f4f4f5",
                                    marginTop: 4,
                                    padding: "6px 8px 2px",
                                    fontSize: 10.5,
                                    color: "#a1a1aa",
                                  }}
                                >
                                  Times already in your hours are greyed out.
                                </div>
                              </div>
                            )}
                          </div>

                          <span style={{ color: "#71717a", fontSize: 12 }}>–</span>

                          <div style={{ position: "relative" }}>
                            <button
                              type="button"
                              className="time-select-btn"
                              onClick={() =>
                                setOpenTimeDropdown((v) => (v === "end" ? null : "end"))
                              }
                            >
                              <span>{newEnd}</span>
                              <ChevronDown size={13} color="#71717a" />
                            </button>

                            {openTimeDropdown === "end" && (
                              <div className="time-dropdown-menu">
                                {TIME_OPTIONS.map((t) => (
                                  <button
                                    key={t}
                                    type="button"
                                    className="time-dropdown-option"
                                    onClick={() => {
                                      setNewEnd(t);
                                      setOpenTimeDropdown(null);
                                    }}
                                  >
                                    <span>{t}</span>
                                    {t === newEnd && <Check size={12} />}
                                  </button>
                                ))}
                              </div>
                            )}
                          </div>

                          <button
                            type="button"
                            onClick={() => confirmAddSlot(day)}
                            style={{
                              width: 30,
                              height: 30,
                              borderRadius: 7,
                              border: "none",
                              background: "#18181b",
                              color: "#ffffff",
                              display: "inline-flex",
                              alignItems: "center",
                              justifyContent: "center",
                            }}
                            title="Confirm hours"
                          >
                            <Check size={14} />
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              setEditingDay(null);
                              setOpenTimeDropdown(null);
                            }}
                            style={{
                              width: 30,
                              height: 30,
                              borderRadius: 7,
                              border: "1px solid #e4e4e7",
                              background: "#ffffff",
                              color: "#52525b",
                              display: "inline-flex",
                              alignItems: "center",
                              justifyContent: "center",
                            }}
                            title="Cancel"
                          >
                            <X size={14} />
                          </button>
                        </div>
                      )}
                    </div>

                    <button
                      type="button"
                      className="copy-day-btn"
                      onClick={() => openCopyPopover(day)}
                      disabled={!dayState.enabled || dayState.slots.length === 0}
                      style={{
                        opacity:
                          !dayState.enabled || dayState.slots.length === 0 ? 0.4 : 1,
                      }}
                    >
                      Copy
                    </button>

                    {/* C26 & C26b: Copy Hours Popover */}
                    {isCopyingThis && (
                      <div className="copy-popover">
                        <div style={{ fontSize: 13, fontWeight: 700, marginBottom: 3 }}>
                          Copy {day}&apos;s hours to
                        </div>
                        <div style={{ fontSize: 11, color: "#71717a", marginBottom: 10 }}>
                          {dayState.slots.map((s) => `${s.start} – ${s.end}`).join(", ")}
                        </div>

                        {sameDays.length > 0 && (
                          <div
                            style={{
                              background: "#f4f4f5",
                              borderRadius: 8,
                              padding: "8px 10px",
                              fontSize: 11,
                              color: "#52525b",
                              marginBottom: 10,
                              lineHeight: 1.35,
                            }}
                          >
                            {sameDays.map((d) => d.slice(0, 3)).join(", ")} already have
                            these hours — nothing to copy there.
                          </div>
                        )}

                        <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
                          {DAYS_ORDER.filter((d) => d !== day).map((targetDay) => {
                            const isSame = sameDays.includes(targetDay);
                            const checked = !!copyTargets[targetDay];
                            const isOff = !draftHours[targetDay].enabled;
                            return (
                              <label
                                key={targetDay}
                                style={{
                                  display: "flex",
                                  alignItems: "center",
                                  justifyContent: "space-between",
                                  fontSize: 12.5,
                                  color: isSame ? "#a1a1aa" : "#18181b",
                                  cursor: isSame ? "not-allowed" : "pointer",
                                }}
                                onClick={() => {
                                  if (isSame) return;
                                  setCopyTargets((prev) => ({
                                    ...prev,
                                    [targetDay]: !prev[targetDay],
                                  }));
                                }}
                              >
                                <span style={{ display: "flex", alignItems: "center", gap: 8 }}>
                                  <span
                                    className={`custom-checkbox ${
                                      checked && !isSame ? "checked" : ""
                                    }`}
                                    style={{
                                      opacity: isSame ? 0.5 : 1,
                                    }}
                                  >
                                    {checked && !isSame && (
                                      <Check size={11} strokeWidth={3} />
                                    )}
                                  </span>
                                  <span>{targetDay}</span>
                                </span>
                                {isSame ? (
                                  <span style={{ fontSize: 10.5, color: "#a1a1aa" }}>
                                    Same hours
                                  </span>
                                ) : isOff ? (
                                  <span style={{ fontSize: 10.5, color: "#a1a1aa" }}>
                                    Turns it on
                                  </span>
                                ) : null}
                              </label>
                            );
                          })}
                        </div>

                        <div
                          style={{
                            fontSize: 10.5,
                            color: "#a1a1aa",
                            marginTop: 10,
                            marginBottom: 10,
                          }}
                        >
                          Replaces the hours on the days you pick.
                        </div>

                        <div style={{ display: "flex", justifyContent: "flex-end", gap: 8 }}>
                          <button
                            type="button"
                            className="outline-btn"
                            style={{ height: 30, fontSize: 11.5 }}
                            onClick={() => setCopySourceDay(null)}
                          >
                            Cancel
                          </button>
                          <button
                            type="button"
                            className="dark-btn"
                            style={{ height: 30, fontSize: 11.5 }}
                            disabled={selectedCopyCount === 0}
                            onClick={() => applyCopy(day)}
                          >
                            {selectedCopyCount === 1
                              ? `Copy to ${selectedCopyNames[0]}`
                              : `Copy to ${selectedCopyCount} days`}
                          </button>
                        </div>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>

            <div className="shield-info-banner">
              <Shield size={15} style={{ flexShrink: 0, marginTop: 1 }} color="#71717a" />
              <span>
                Changes to your hours only apply to new bookings — calls already booked
                won&apos;t change. Every request needs your approval, and unanswered
                requests expire after 48h or 2h before the call.
              </span>
            </div>
          </div>

          {/* Right Column */}
          <div>
            {/* Unavailable days */}
            <div className="panel-card">
              <h3 style={{ fontSize: 14.5, fontWeight: 700, marginBottom: 4 }}>
                Unavailable days
              </h3>
              <p style={{ fontSize: 12, color: "#71717a", lineHeight: 1.45, marginBottom: 12 }}>
                No one can book you on these days. If your AI agent is on, it still takes
                brand calls.
              </p>

              <div style={{ display: "flex", flexDirection: "column", gap: 8, marginBottom: 12 }}>
                {unavailableDays.map((item) => (
                  <div
                    key={item.id}
                    style={{
                      background: "#f4f4f5",
                      borderRadius: 10,
                      padding: "10px 12px",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "space-between",
                    }}
                  >
                    <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
                      <div style={{ textAlign: "center", minWidth: 38 }}>
                        <div style={{ fontSize: 9.5, fontWeight: 700, color: "#71717a" }}>
                          {item.month}
                        </div>
                        <div style={{ fontSize: 13, fontWeight: 700, color: "#18181b" }}>
                          {item.rangeLabel}
                        </div>
                      </div>
                      <div>
                        <div style={{ fontSize: 12.5, fontWeight: 600, color: "#18181b" }}>
                          {item.title}
                        </div>
                        <div style={{ fontSize: 11, color: "#71717a" }}>
                          {item.subtitle}
                        </div>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() =>
                        setUnavailableDays((prev) =>
                          prev.filter((u) => u.id !== item.id)
                        )
                      }
                      style={{
                        background: "none",
                        border: "none",
                        color: "#71717a",
                        padding: 4,
                      }}
                      aria-label="Remove unavailable period"
                    >
                      <X size={14} />
                    </button>
                  </div>
                ))}
              </div>

              <button
                type="button"
                className="outline-btn"
                style={{ width: "100%", justifyContent: "center" }}
                onClick={() => setShowUnavailModal(true)}
              >
                Add unavailable days
              </button>
            </div>

            {/* Booking rules */}
            <div className="panel-card">
              <h3 style={{ fontSize: 14.5, fontWeight: 700, marginBottom: 4 }}>
                Booking rules
              </h3>
              <p style={{ fontSize: 12, color: "#71717a", marginBottom: 14 }}>
                Recommended settings — most creators keep these.
              </p>

              <div style={{ display: "flex", flexDirection: "column", gap: 11 }}>
                {[
                  {
                    key: "breakBetween",
                    label: "Break between calls",
                    options: ["5 min", "10 min", "15 min", "30 min"],
                  },
                  {
                    key: "noticeBefore",
                    label: "Notice before a booking",
                    options: ["2 hours", "12 hours", "24 hours", "48 hours"],
                  },
                  {
                    key: "bookUpTo",
                    label: "Book up to",
                    options: ["14 days ahead", "30 days ahead", "60 days ahead", "90 days ahead"],
                  },
                ].map((rule) => (
                  <div
                    key={rule.key}
                    style={{
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "space-between",
                      gap: 10,
                    }}
                  >
                    <span style={{ fontSize: 12.5, fontWeight: 500, color: "#18181b" }}>
                      {rule.label}
                    </span>
                    <select
                      value={bookingRules[rule.key]}
                      onChange={(e) =>
                        setBookingRules((prev) => ({
                          ...prev,
                          [rule.key]: e.target.value,
                        }))
                      }
                      style={{
                        height: 30,
                        padding: "0 10px",
                        borderRadius: 7,
                        border: "1px solid #e4e4e7",
                        background: "#f4f4f5",
                        fontSize: 12,
                        fontWeight: 500,
                        color: "#18181b",
                      }}
                    >
                      {rule.options.map((opt) => (
                        <option key={opt} value={opt}>
                          {opt}
                        </option>
                      ))}
                    </select>
                  </div>
                ))}
              </div>

              <button
                type="button"
                onClick={() => setBookingRules(DEFAULT_BOOKING_RULES)}
                style={{
                  background: "none",
                  border: "none",
                  fontSize: 12,
                  fontWeight: 600,
                  color: "#18181b",
                  marginTop: 14,
                }}
              >
                Reset to recommended
              </button>
            </div>

            {/* Barter collaborations */}
            <div className="panel-card">
              <h3 style={{ fontSize: 14.5, fontWeight: 700, marginBottom: 4 }}>
                Barter collaborations
              </h3>
              <p style={{ fontSize: 12, color: "#71717a", lineHeight: 1.45, marginBottom: 12 }}>
                Whether brands can offer a product-exchange deal instead of a paid one —
                based on your Instagram follower count.
              </p>
              <div
                style={{
                  fontSize: 12,
                  fontWeight: 600,
                  color: "#18181b",
                  display: "flex",
                  alignItems: "center",
                  gap: 6,
                  marginBottom: 8,
                }}
              >
                <span>●</span>
                <span>Available to you — under 10,000 Instagram followers</span>
              </div>
              <p style={{ fontSize: 11.5, color: "#71717a", lineHeight: 1.45 }}>
                AI never takes a barter call, even if your AI agent is on. You&apos;ll
                handle those yourself.
              </p>
            </div>

            {/* Booking Page Pill */}
            <div className="booking-page-float-wrap">
              <div className="booking-page-float">
                <Globe size={15} color="#71717a" />
                <div>
                  <div style={{ fontSize: 10, color: "#71717a" }}>Your booking page</div>
                  <div style={{ fontSize: 12, fontWeight: 700, color: "#18181b" }}>
                    creators.app/{bookingHandle}
                  </div>
                </div>
                <button
                  type="button"
                  className="outline-btn"
                  style={{ height: 28, padding: "0 10px", fontSize: 11.5 }}
                  onClick={() => {
                    navigator.clipboard?.writeText(`https://creators.app/${bookingHandle}`);
                    setCopiedLinkToast(true);
                    setTimeout(() => setCopiedLinkToast(false), 2000);
                  }}
                >
                  <Copy size={11} />
                  <span>{copiedLinkToast ? "Copied" : "Copy"}</span>
                </button>
                <button
                  type="button"
                  className="dark-btn"
                  style={{ height: 28, padding: "0 11px", fontSize: 11.5, borderRadius: 9999 }}
                  onClick={() => setShowBookingPageModal(true)}
                >
                  <ArrowUpRight size={12} />
                  <span>Open</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      ) : (
        /* PRICING TAB */
        <div className="availability-split">
          <div className="panel-card">
            <h2 style={{ fontSize: 15, fontWeight: 700, marginBottom: 4 }}>
              1:1 Call Pricing
            </h2>
            <p style={{ fontSize: 12, color: "#71717a", marginBottom: 16 }}>
              Set rates for fan video calls, voice calls, and brand discovery calls.
            </p>

            <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
              {[
                {
                  title: "Video Call (30 min)",
                  desc: "Face-to-face 1:1 session with fans or creators",
                  enabledKey: "videoEnabled",
                  priceKey: "videoPrice",
                },
                {
                  title: "Voice Call (15 min)",
                  desc: "Quick audio-only advice and feedback call",
                  enabledKey: "voiceEnabled",
                  priceKey: "voicePrice",
                },
              ].map((tier) => (
                <div
                  key={tier.title}
                  style={{
                    border: "1px solid #e4e4e7",
                    borderRadius: 12,
                    padding: 16,
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "space-between",
                    gap: 14,
                  }}
                >
                  <div>
                    <div style={{ fontSize: 13.5, fontWeight: 600 }}>{tier.title}</div>
                    <div style={{ fontSize: 12, color: "#71717a", marginTop: 2 }}>
                      {tier.desc}
                    </div>
                  </div>
                  <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                    <div style={{ position: "relative" }}>
                      <span
                        style={{
                          position: "absolute",
                          left: 10,
                          top: "50%",
                          transform: "translateY(-50%)",
                          fontSize: 12.5,
                          color: "#71717a",
                        }}
                      >
                        ₹
                      </span>
                      <input
                        type="number"
                        value={pricing[tier.priceKey]}
                        onChange={(e) =>
                          setPricing((p) => ({
                            ...p,
                            [tier.priceKey]: Number(e.target.value) || 0,
                          }))
                        }
                        style={{
                          width: 105,
                          height: 36,
                          borderRadius: 8,
                          border: "1px solid #e4e4e7",
                          padding: "0 10px 0 22px",
                          fontSize: 13,
                          fontWeight: 600,
                        }}
                      />
                    </div>
                    <button
                      type="button"
                      onClick={() =>
                        setPricing((p) => ({
                          ...p,
                          [tier.enabledKey]: !p[tier.enabledKey],
                        }))
                      }
                      className={pricing[tier.enabledKey] ? "dark-btn" : "outline-btn"}
                      style={{ height: 34 }}
                    >
                      {pricing[tier.enabledKey] ? "Enabled" : "Disabled"}
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="panel-card">
            <h3 style={{ fontSize: 14.5, fontWeight: 700, marginBottom: 6 }}>
              Brand Collab Calls
            </h3>
            <p style={{ fontSize: 12, color: "#71717a", lineHeight: 1.45, marginBottom: 14 }}>
              Let verified brands request collaboration calls or have your AI agent qualify
              budget and timeline first.
            </p>
            <button
              type="button"
              className={pricing.aiBrandAgentEnabled ? "dark-btn" : "outline-btn"}
              style={{ width: "100%", justifyContent: "center" }}
              onClick={() =>
                setPricing((p) => ({
                  ...p,
                  aiBrandAgentEnabled: !p.aiBrandAgentEnabled,
                }))
              }
            >
              {pricing.aiBrandAgentEnabled
                ? "AI Brand Agent: Active"
                : "Enable AI Brand Agent"}
            </button>
          </div>
        </div>
      )}

      {/* C40b: Green Save Toast */}
      {showSaveToast && (
        <div className="save-toast">
          <Check size={14} strokeWidth={2.5} />
          <span>Availability saved · Your booked calls stay as they are</span>
        </div>
      )}

      {/* C27: Add Unavailable Days Modal */}
      {showUnavailModal && (
        <div className="modal-overlay" onClick={() => setShowUnavailModal(false)}>
          <div
            className="modal-dialog"
            style={{ maxWidth: 380 }}
            onClick={(e) => e.stopPropagation()}
          >
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "flex-start",
                marginBottom: 8,
              }}
            >
              <div>
                <h3 style={{ fontSize: 16, fontWeight: 700 }}>Add unavailable days</h3>
                <p style={{ fontSize: 12, color: "#71717a", marginTop: 2 }}>
                  Pick the days you&apos;re not available. No one can book you on these
                  days.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setShowUnavailModal(false)}
                style={{ background: "none", border: "none", color: "#71717a" }}
              >
                <X size={16} />
              </button>
            </div>

            <div
              style={{
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                marginTop: 12,
                padding: "0 6px",
              }}
            >
              <ChevronLeft size={15} color="#71717a" />
              <span style={{ fontSize: 13, fontWeight: 700 }}>October 2026</span>
              <ChevronRight size={15} color="#71717a" />
            </div>

            <div className="calendar-grid">
              {["Mo", "Tu", "We", "Th", "Fr", "Sa", "Su"].map((wd) => (
                <div
                  key={wd}
                  style={{ fontSize: 11, color: "#a1a1aa", fontWeight: 600, paddingBottom: 4 }}
                >
                  {wd}
                </div>
              ))}
              {/* Oct 1, 2026 is Thursday => 3 empty cells before Thu */}
              <div />
              <div />
              <div />
              {Array.from({ length: 31 }, (_, i) => i + 1).map((dayNum) => {
                const isAlready = alreadyUnavailableNumbers.includes(dayNum);
                const isSelected = selectedCalDays.includes(dayNum);
                const minSel = Math.min(...selectedCalDays);
                const maxSel = Math.max(...selectedCalDays);
                const isInRange =
                  selectedCalDays.length > 1 &&
                  dayNum > minSel &&
                  dayNum < maxSel &&
                  !isAlready;

                return (
                  <button
                    key={dayNum}
                    type="button"
                    disabled={isAlready}
                    onClick={() => toggleCalendarDay(dayNum)}
                    className={`calendar-day-btn ${
                      isAlready
                        ? "already-unavail"
                        : isSelected
                        ? "selected"
                        : isInRange
                        ? "in-range"
                        : ""
                    }`}
                  >
                    {dayNum}
                  </button>
                );
              })}
            </div>

            {unavailableDays.length > 0 && (
              <div style={{ fontSize: 11, color: "#71717a", marginBottom: 10 }}>
                Oct {unavailableDays[0].rangeLabel} is already unavailable (
                {unavailableDays[0].title})
              </div>
            )}

            <input
              type="text"
              className="auth-input"
              placeholder="Reason (e.g. Travelling)"
              value={unavailReason}
              onChange={(e) => setUnavailReason(e.target.value)}
              style={{ height: 36, marginBottom: 14 }}
            />

            <div style={{ display: "flex", justifyContent: "flex-end", gap: 8 }}>
              <button
                type="button"
                className="outline-btn"
                onClick={() => setShowUnavailModal(false)}
              >
                Cancel
              </button>
              <button
                type="button"
                className="dark-btn"
                onClick={saveUnavailableSelection}
              >
                Save unavailable days
              </button>
            </div>
          </div>
        </div>
      )}

      {/* C41: Unsaved Changes Modal on Leaving */}
      {pendingLeaveModal && (
        <div className="modal-overlay" onClick={() => setPendingLeaveModal(false)}>
          <div className="modal-dialog" onClick={(e) => e.stopPropagation()}>
            <h3 style={{ fontSize: 16, fontWeight: 700, textAlign: "center" }}>
              Save changes to availability?
            </h3>
            <p
              style={{
                fontSize: 12.5,
                color: "#71717a",
                textAlign: "center",
                marginTop: 6,
                lineHeight: 1.45,
              }}
            >
              You changed your weekly hours. If you leave now, these changes won&apos;t
              be saved.
            </p>
            <div
              style={{
                display: "grid",
                gridTemplateColumns: "1fr 1fr",
                gap: 10,
                marginTop: 18,
              }}
            >
              <button
                type="button"
                className="outline-btn"
                style={{ justifyContent: "center" }}
                onClick={() => {
                  discardAvailability();
                  setPendingLeaveModal(false);
                  onConfirmLeave();
                }}
              >
                Discard
              </button>
              <button
                type="button"
                className="dark-btn"
                style={{ justifyContent: "center" }}
                onClick={() => {
                  triggerSaveToast();
                  setPendingLeaveModal(false);
                  onConfirmLeave();
                }}
              >
                Save and leave
              </button>
            </div>
            <button
              type="button"
              onClick={() => setPendingLeaveModal(false)}
              style={{
                width: "100%",
                background: "none",
                border: "none",
                fontSize: 12,
                fontWeight: 600,
                color: "#18181b",
                marginTop: 12,
              }}
            >
              Keep editing
            </button>
          </div>
        </div>
      )}

      {/* C42: Unsaved Changes Modal on Switching Tab */}
      {showTabUnsavedModal && (
        <div className="modal-overlay" onClick={() => setShowTabUnsavedModal(false)}>
          <div className="modal-dialog" onClick={(e) => e.stopPropagation()}>
            <h3 style={{ fontSize: 16, fontWeight: 700, textAlign: "center" }}>
              Save changes to availability?
            </h3>
            <p
              style={{
                fontSize: 12.5,
                color: "#71717a",
                textAlign: "center",
                marginTop: 6,
                lineHeight: 1.45,
              }}
            >
              You changed your weekly hours. Save them before you switch to Pricing, or
              they&apos;ll be lost.
            </p>
            <div
              style={{
                display: "grid",
                gridTemplateColumns: "1fr 1fr",
                gap: 10,
                marginTop: 18,
              }}
            >
              <button
                type="button"
                className="outline-btn"
                style={{ justifyContent: "center" }}
                onClick={() => {
                  discardAvailability();
                  setShowTabUnsavedModal(false);
                  setActiveBookingsTab("Pricing");
                }}
              >
                Discard
              </button>
              <button
                type="button"
                className="dark-btn"
                style={{ justifyContent: "center" }}
                onClick={() => {
                  triggerSaveToast();
                  setShowTabUnsavedModal(false);
                  setActiveBookingsTab("Pricing");
                }}
              >
                Save availability
              </button>
            </div>
            <button
              type="button"
              onClick={() => setShowTabUnsavedModal(false)}
              style={{
                width: "100%",
                background: "none",
                border: "none",
                fontSize: 12,
                fontWeight: 600,
                color: "#18181b",
                marginTop: 12,
              }}
            >
              Stay on Availability
            </button>
          </div>
        </div>
      )}

      {/* Public Booking Page Quick Preview Modal */}
      {showBookingPageModal && (
        <div className="modal-overlay" onClick={() => setShowBookingPageModal(false)}>
          <div
            className="modal-dialog"
            style={{ maxWidth: 420 }}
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
              <div>
                <div style={{ fontSize: 11, color: "#71717a" }}>Public Booking Link</div>
                <h3 style={{ fontSize: 16, fontWeight: 700 }}>
                  creators.app/{bookingHandle}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setShowBookingPageModal(false)}
                style={{ background: "none", border: "none", color: "#71717a" }}
              >
                <X size={16} />
              </button>
            </div>
            <p style={{ fontSize: 12.5, color: "#52525b", marginBottom: 14, lineHeight: 1.45 }}>
              Fans and brands can pick from your saved weekly hours ({timezone}) and
              request a call.
            </p>
            <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
              <div
                style={{
                  border: "1px solid #e4e4e7",
                  borderRadius: 10,
                  padding: "12px 14px",
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                }}
              >
                <div>
                  <div style={{ fontSize: 13, fontWeight: 600 }}>1:1 Video Call</div>
                  <div style={{ fontSize: 11.5, color: "#71717a" }}>
                    {pricing.videoDuration}
                  </div>
                </div>
                <span style={{ fontSize: 14, fontWeight: 700 }}>
                  ₹{pricing.videoPrice.toLocaleString("en-IN")}
                </span>
              </div>
              <div
                style={{
                  border: "1px solid #e4e4e7",
                  borderRadius: 10,
                  padding: "12px 14px",
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                }}
              >
                <div>
                  <div style={{ fontSize: 13, fontWeight: 600 }}>1:1 Voice Call</div>
                  <div style={{ fontSize: 11.5, color: "#71717a" }}>
                    {pricing.voiceDuration}
                  </div>
                </div>
                <span style={{ fontSize: 14, fontWeight: 700 }}>
                  ₹{pricing.voicePrice.toLocaleString("en-IN")}
                </span>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
