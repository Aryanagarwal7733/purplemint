"use client";

import React from "react";
import { Mic, Video, X } from "lucide-react";
import { useApp } from "../app/context/AppContext";

export default function CallNotifications({ onOpenLobby }) {
  const { callNotification, setCallNotification } = useApp();

  if (callNotification === "none") return null;

  const isLive = callNotification === "live";

  return (
    <div className="call-notif-toast" role="alert">
      <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", gap: 10 }}>
        <div style={{ display: "flex", alignItems: "flex-start", gap: 10 }}>
          <div className="avatar-circle-sm" style={{ marginTop: 2 }}>
            K
          </div>
          <div>
            {isLive ? (
              <div
                style={{
                  fontSize: 10,
                  fontWeight: 700,
                  color: "#dc2626",
                  letterSpacing: "0.05em",
                  marginBottom: 2,
                }}
              >
                ● LIVE NOW
              </div>
            ) : (
              <div
                style={{
                  fontSize: 10,
                  fontWeight: 700,
                  color: "#71717a",
                  letterSpacing: "0.05em",
                  marginBottom: 2,
                }}
              >
                STARTS IN 10 MIN
              </div>
            )}
            <div style={{ fontSize: 13, fontWeight: 700, color: "#18181b", lineHeight: 1.3 }}>
              {isLive
                ? "Kabir is waiting — your call has started"
                : "Your call with Kabir is coming up"}
            </div>
            <div style={{ fontSize: 11.5, color: "#71717a", marginTop: 2 }}>
              Kabir Singh · Video · 30 min
            </div>
          </div>
        </div>
        <button
          type="button"
          onClick={() => setCallNotification("none")}
          style={{
            background: "none",
            border: "none",
            color: "#71717a",
            padding: 2,
          }}
          aria-label="Close notification"
        >
          <X size={14} />
        </button>
      </div>

      <div
        style={{
          display: "grid",
          gridTemplateColumns: "1fr 1fr",
          gap: 8,
          marginTop: 12,
        }}
      >
        <button
          type="button"
          className="outline-btn"
          style={{ justifyContent: "center", height: 32, fontSize: 12 }}
          onClick={() => setCallNotification("none")}
        >
          {isLive ? "Dismiss" : "Remind me in 5 min"}
        </button>
        <button
          type="button"
          className="dark-btn"
          style={{
            justifyContent: "center",
            height: 32,
            fontSize: 12,
            background: isLive ? "#dc2626" : "#18181b",
          }}
          onClick={() => {
            setCallNotification("none");
            onOpenLobby();
          }}
        >
          <Video size={13} />
          <span>{isLive ? "Join now" : "Open lobby"}</span>
        </button>
      </div>
    </div>
  );
}

export function CallLobbyModal({ call, onClose }) {
  const [micOn, setMicOn] = React.useState(true);
  const [camOn, setCamOn] = React.useState(true);
  const [joined, setJoined] = React.useState(false);

  if (!call) return null;

  return (
    <div className="modal-overlay" onClick={onClose}>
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
          <div>
            <h3 style={{ fontSize: 16, fontWeight: 700 }}>
              {joined ? `In call with ${call.name}` : `Call lobby · ${call.name}`}
            </h3>
            <p style={{ fontSize: 12, color: "#71717a" }}>
              {call.callType} · {call.duration} · ₹{call.price.toLocaleString("en-IN")}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            style={{ background: "none", border: "none", color: "#71717a" }}
          >
            <X size={16} />
          </button>
        </div>

        <div
          style={{
            height: 200,
            borderRadius: 12,
            background: "#18181b",
            color: "#ffffff",
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            justifyContent: "center",
            gap: 8,
            marginBottom: 14,
          }}
        >
          <div
            style={{
              width: 56,
              height: 56,
              borderRadius: 9999,
              background: "#27272a",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              fontSize: 20,
              fontWeight: 700,
            }}
          >
            {call.initial}
          </div>
          <div style={{ fontSize: 12.5, color: "#d4d4d8" }}>
            {joined
              ? "Connected — audio & video active"
              : camOn
              ? "Camera preview ready"
              : "Camera is turned off"}
          </div>
        </div>

        <div style={{ display: "flex", justifyContent: "space-between", gap: 10 }}>
          <div style={{ display: "flex", gap: 8 }}>
            <button
              type="button"
              className="outline-btn"
              onClick={() => setMicOn((v) => !v)}
            >
              <Mic size={14} />
              <span>{micOn ? "Mic On" : "Muted"}</span>
            </button>
            <button
              type="button"
              className="outline-btn"
              onClick={() => setCamOn((v) => !v)}
            >
              <Video size={14} />
              <span>{camOn ? "Cam On" : "Cam Off"}</span>
            </button>
          </div>
          <button
            type="button"
            className="dark-btn"
            style={{ background: joined ? "#dc2626" : "#18181b" }}
            onClick={() => {
              if (joined) {
                onClose();
              } else {
                setJoined(true);
              }
            }}
          >
            {joined ? "End call" : "Enter call"}
          </button>
        </div>
      </div>
    </div>
  );
}
