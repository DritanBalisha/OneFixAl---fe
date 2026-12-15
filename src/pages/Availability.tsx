import { useEffect, useMemo, useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { API_URL } from "../api/config.ts";

type DayRow = {
  dayOfWeek: number; // 0 = Sunday … 6 = Saturday
  enabled: boolean;
  startTime: string;
  endTime: string;
};

type TimeOff = { id: number; date: string; reason: string };

const DAY_LABELS = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
const DISPLAY_ORDER = [1, 2, 3, 4, 5, 6, 0]; // week starts on Monday
const SLOT_OPTIONS = [30, 45, 60, 90, 120];

const toMin = (t: string) => {
  const [h, m] = t.split(":").map(Number);
  return h * 60 + m;
};

const formatDate = (d: string) => {
  const [y, m, day] = d.split("-").map(Number);
  return new Date(y, m - 1, day).toLocaleDateString("en-GB", {
    weekday: "short",
    day: "numeric",
    month: "short",
    year: "numeric",
  });
};

const todayISO = () => new Date().toLocaleDateString("en-CA"); // YYYY-MM-DD in local time

export default function Availability() {
  const navigate = useNavigate();
  const [menuOpen, setMenuOpen] = useState(false);

  const [days, setDays] = useState<DayRow[]>([]);
  const [slotMinutes, setSlotMinutes] = useState(60);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [dirty, setDirty] = useState(false);
  const [message, setMessage] = useState<{ type: "ok" | "error"; text: string } | null>(null);

  const [timeOff, setTimeOff] = useState<TimeOff[]>([]);
  const [offDate, setOffDate] = useState("");
  const [offReason, setOffReason] = useState("");
  const [offNotice, setOffNotice] = useState<{ type: "ok" | "warn" | "error"; text: string } | null>(null);

  const isLoggedIn = !!localStorage.getItem("user");
  const token = localStorage.getItem("token");
  const authHeaders = {
    "Content-Type": "application/json",
    Authorization: `Bearer ${token}`,
  };

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    navigate("/");
    window.location.reload();
  };

  // ── load schedule + days off ────────────────────────────────────
  useEffect(() => {
    if (!token) {
      navigate("/login");
      return;
    }

    const load = async () => {
      try {
        const [schRes, offRes] = await Promise.all([
          fetch(`${API_URL}/schedule`, { headers: authHeaders }),
          fetch(`${API_URL}/time-off`, { headers: authHeaders }),
        ]);

        if (schRes.status === 401) { navigate("/login"); return; }
        if (schRes.status === 403) { navigate("/myProfile"); return; }
        if (!schRes.ok) throw new Error("Failed to load schedule");

        const sch = await schRes.json();
        setDays(sch.days);
        setSlotMinutes(sch.slotMinutes || 60);

        if (offRes.ok) setTimeOff(await offRes.json());
      } catch (err) {
        console.error(err);
        setMessage({ type: "error", text: "Could not load your schedule." });
      } finally {
        setLoading(false);
      }
    };

    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [navigate]);

  // ── editing helpers ─────────────────────────────────────────────
  const updateDays = (fn: (rows: DayRow[]) => DayRow[]) => {
    setDays((prev) => fn(prev));
    setDirty(true);
    setMessage(null);
  };

  const patchDay = (dayOfWeek: number, patch: Partial<DayRow>) =>
    updateDays((rows) => rows.map((r) => (r.dayOfWeek === dayOfWeek ? { ...r, ...patch } : r)));

  const applyPreset = (openDays: number[]) =>
    updateDays((rows) =>
      rows.map((r) =>
        openDays.includes(r.dayOfWeek)
          ? { ...r, enabled: true, startTime: "09:00", endTime: "17:00" }
          : { ...r, enabled: false }
      )
    );

  const copyToAllOpen = () =>
    updateDays((rows) => {
      const source = DISPLAY_ORDER.map((d) => rows.find((r) => r.dayOfWeek === d)!).find((r) => r.enabled);
      if (!source) return rows;
      return rows.map((r) =>
        r.enabled ? { ...r, startTime: source.startTime, endTime: source.endTime } : r
      );
    });

  const slotsPerWeek = useMemo(
    () =>
      days.reduce((sum, r) => {
        if (!r.enabled) return sum;
        const len = toMin(r.endTime) - toMin(r.startTime);
        return sum + (len > 0 ? Math.floor(len / slotMinutes) : 0);
      }, 0),
    [days, slotMinutes]
  );

  const anyOpen = days.some((r) => r.enabled);

  // ── save ────────────────────────────────────────────────────────
  const handleSave = async () => {
    for (const r of days) {
      if (!r.enabled) continue;
      if (toMin(r.endTime) - toMin(r.startTime) < slotMinutes) {
        setMessage({
          type: "error",
          text: `${DAY_LABELS[r.dayOfWeek]}: closing time must be at least ${slotMinutes} minutes after opening.`,
        });
        return;
      }
    }

    setSaving(true);
    setMessage(null);
    try {
      const res = await fetch(`${API_URL}/schedule`, {
        method: "PUT",
        headers: authHeaders,
        body: JSON.stringify({ slotMinutes, days }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.error || "Could not save");
      setDirty(false);
      setMessage({ type: "ok", text: "Saved. Clients can now book you in these hours." });
    } catch (err: any) {
      setMessage({ type: "error", text: err.message || "Could not save" });
    } finally {
      setSaving(false);
    }
  };

  // ── days off ────────────────────────────────────────────────────
  const addTimeOff = async () => {
    if (!offDate) return;
    setOffNotice(null);
    try {
      const res = await fetch(`${API_URL}/time-off`, {
        method: "POST",
        headers: authHeaders,
        body: JSON.stringify({ date: offDate, reason: offReason }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.error || "Could not add day off");

      setTimeOff((prev) => [...prev, data.timeOff].sort((a, b) => a.date.localeCompare(b.date)));
      setOffDate("");
      setOffReason("");

      if (data.conflicts > 0) {
        setOffNotice({
          type: "warn",
          text: `You already have ${data.conflicts} active booking${data.conflicts > 1 ? "s" : ""} on that day. They were not cancelled — check My Bookings.`,
        });
      }
    } catch (err: any) {
      setOffNotice({ type: "error", text: err.message || "Could not add day off" });
    }
  };

  const removeTimeOff = async (id: number) => {
    try {
      const res = await fetch(`${API_URL}/time-off/${id}`, { method: "DELETE", headers: authHeaders });
      if (!res.ok) throw new Error();
      setTimeOff((prev) => prev.filter((t) => t.id !== id));
    } catch {
      setOffNotice({ type: "error", text: "Could not remove day off" });
    }
  };

  // ── render ──────────────────────────────────────────────────────
  return (
    <div className="min-h-screen flex flex-col bg-gray-50">
      {/* NAVBAR */}
      <nav className="w-full bg-white shadow-sm py-4 px-6">
        <div className="flex justify-between items-center">
          <h1
            className="text-2xl font-semibold text-blue-600 cursor-pointer"
            onClick={() => navigate("/")}
          >
            OneFixAL
          </h1>

          <div className="hidden md:flex items-center space-x-4">
            <Link to="/techprofiles" className="text-gray-700 hover:text-blue-600">
              Book a Tech
            </Link>
            <Link
              to="/myProfile"
              className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700"
            >
              Profile
            </Link>
            {isLoggedIn ? (
              <button
                onClick={handleLogout}
                className="text-red-500 font-medium hover:bg-red-50 px-3 py-2 rounded-md transition"
              >
                Logout 🚪
              </button>
            ) : (
              <Link to="/login" className="text-blue-600 font-medium hover:underline">
                Login
              </Link>
            )}
          </div>

          <button
            className="md:hidden flex flex-col justify-center items-center w-9 h-9 space-y-1.5 focus:outline-none"
            onClick={() => setMenuOpen((prev) => !prev)}
            aria-label="Toggle menu"
          >
            <span className={`block h-0.5 w-6 bg-gray-700 transition-transform duration-300 ${menuOpen ? "rotate-45 translate-y-2" : ""}`} />
            <span className={`block h-0.5 w-6 bg-gray-700 transition-opacity duration-300 ${menuOpen ? "opacity-0" : ""}`} />
            <span className={`block h-0.5 w-6 bg-gray-700 transition-transform duration-300 ${menuOpen ? "-rotate-45 -translate-y-2" : ""}`} />
          </button>
        </div>

        {menuOpen && (
          <div className="md:hidden mt-4 flex flex-col space-y-3 border-t pt-4">
            <Link to="/techprofiles" className="text-gray-700 hover:text-blue-600 py-1" onClick={() => setMenuOpen(false)}>
              Book a Tech
            </Link>
            <Link to="/myProfile" className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 text-center" onClick={() => setMenuOpen(false)}>
              Profile
            </Link>
            {isLoggedIn ? (
              <button
                onClick={() => { setMenuOpen(false); handleLogout(); }}
                className="text-red-500 font-medium hover:bg-red-50 px-3 py-2 rounded-md transition text-left"
              >
                Logout 🚪
              </button>
            ) : (
              <Link to="/login" className="text-blue-600 font-medium hover:underline py-1" onClick={() => setMenuOpen(false)}>
                Login
              </Link>
            )}
          </div>
        )}
      </nav>

      {/* PAGE CONTENT */}
      <main className="flex-1 w-full max-w-2xl mx-auto px-4 py-8 space-y-6">
        {loading ? (
          <p className="text-gray-400 text-center py-16 animate-pulse">Loading your schedule…</p>
        ) : (
          <>
            {/* WORKING HOURS */}
            <section className="bg-white border border-gray-200 rounded-xl shadow-sm p-5 sm:p-6">
              <h2 className="text-xl font-semibold text-gray-800">Working hours</h2>
              <p className="text-sm text-gray-500 mt-1 mb-5">
                Set your week once. Clients see real dates and times they can book, and a time frees up again
                if a booking is cancelled.
              </p>

              {/* Presets */}
              <div className="flex flex-wrap gap-2 mb-5">
                <button
                  type="button"
                  onClick={() => applyPreset([1, 2, 3, 4, 5])}
                  className="px-3 py-1.5 rounded-full border border-blue-200 text-blue-700 text-sm font-medium hover:bg-blue-50"
                >
                  Mon–Fri, 09:00–17:00
                </button>
                <button
                  type="button"
                  onClick={() => applyPreset([1, 2, 3, 4, 5, 6])}
                  className="px-3 py-1.5 rounded-full border border-blue-200 text-blue-700 text-sm font-medium hover:bg-blue-50"
                >
                  Mon–Sat, 09:00–17:00
                </button>
                <button
                  type="button"
                  onClick={() => applyPreset([0, 1, 2, 3, 4, 5, 6])}
                  className="px-3 py-1.5 rounded-full border border-blue-200 text-blue-700 text-sm font-medium hover:bg-blue-50"
                >
                  Every day
                </button>
              </div>

              {/* Day rows */}
              <div className="space-y-2">
                {DISPLAY_ORDER.map((d) => {
                  const row = days.find((r) => r.dayOfWeek === d);
                  if (!row) return null;
                  return (
                    <div
                      key={d}
                      className={`flex flex-col sm:flex-row sm:items-center gap-3 px-4 py-3 rounded-lg border ${
                        row.enabled ? "border-blue-100 bg-blue-50" : "border-gray-200 bg-gray-50"
                      }`}
                    >
                      <label className="flex items-center gap-3 sm:w-40 cursor-pointer">
                        <input
                          type="checkbox"
                          checked={row.enabled}
                          onChange={(e) => patchDay(d, { enabled: e.target.checked })}
                          className="w-4 h-4 accent-blue-600"
                        />
                        <span className={`text-sm font-medium ${row.enabled ? "text-blue-700" : "text-gray-400"}`}>
                          {DAY_LABELS[d]}
                        </span>
                      </label>

                      {row.enabled ? (
                        <div className="flex items-center gap-2">
                          <input
                            type="time"
                            value={row.startTime}
                            onChange={(e) => patchDay(d, { startTime: e.target.value })}
                            className="border border-gray-300 bg-white px-3 py-1.5 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-400"
                          />
                          <span className="text-gray-400 text-sm">to</span>
                          <input
                            type="time"
                            value={row.endTime}
                            onChange={(e) => patchDay(d, { endTime: e.target.value })}
                            className="border border-gray-300 bg-white px-3 py-1.5 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-400"
                          />
                        </div>
                      ) : (
                        <span className="text-sm text-gray-400">Day off</span>
                      )}
                    </div>
                  );
                })}
              </div>

              {anyOpen && (
                <button
                  type="button"
                  onClick={copyToAllOpen}
                  className="mt-3 text-sm text-blue-600 hover:underline"
                >
                  Use the first open day's hours for all open days
                </button>
              )}

              {/* Slot length */}
              <div className="mt-5 flex flex-col sm:flex-row sm:items-center gap-2 sm:gap-4">
                <label className="text-sm font-medium text-gray-700" htmlFor="slot-length">
                  Length of each booking
                </label>
                <select
                  id="slot-length"
                  value={slotMinutes}
                  onChange={(e) => { setSlotMinutes(Number(e.target.value)); setDirty(true); setMessage(null); }}
                  className="border border-gray-300 bg-white px-3 py-2 rounded-lg text-sm w-full sm:w-auto focus:outline-none focus:ring-2 focus:ring-blue-400"
                >
                  {SLOT_OPTIONS.map((m) => (
                    <option key={m} value={m}>
                      {m < 60 ? `${m} minutes` : m === 60 ? "1 hour" : `${m / 60} hours`}
                    </option>
                  ))}
                </select>
              </div>

              <p className="text-sm text-gray-500 mt-4">
                {anyOpen
                  ? `Clients can book up to ${slotsPerWeek} time${slotsPerWeek === 1 ? "" : "s"} a week.`
                  : "No days are open yet — clients can't book you until you open at least one day."}
              </p>

              {message && (
                <div
                  className={`mt-4 text-sm rounded-lg px-4 py-3 border ${
                    message.type === "ok"
                      ? "bg-green-50 border-green-200 text-green-700"
                      : "bg-red-50 border-red-200 text-red-700"
                  }`}
                >
                  {message.text}
                </div>
              )}

              <button
                type="button"
                onClick={handleSave}
                disabled={saving || !dirty}
                className="mt-5 w-full sm:w-auto bg-blue-600 text-white px-6 py-2.5 rounded-lg text-sm font-semibold hover:bg-blue-700 disabled:opacity-50 transition"
              >
                {saving ? "Saving…" : dirty ? "Save working hours" : "Saved"}
              </button>
            </section>

            {/* DAYS OFF */}
            <section className="bg-white border border-gray-200 rounded-xl shadow-sm p-5 sm:p-6">
              <h2 className="text-xl font-semibold text-gray-800">Days off</h2>
              <p className="text-sm text-gray-500 mt-1 mb-4">
                Block a specific date — a holiday or a sick day — without changing your weekly hours.
              </p>

              <div className="flex flex-col sm:flex-row gap-2">
                <input
                  type="date"
                  min={todayISO()}
                  value={offDate}
                  onChange={(e) => setOffDate(e.target.value)}
                  className="border border-gray-300 bg-white px-3 py-2 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-400"
                />
                <input
                  type="text"
                  placeholder="Reason (optional)"
                  value={offReason}
                  onChange={(e) => setOffReason(e.target.value)}
                  maxLength={80}
                  className="flex-1 border border-gray-300 px-3 py-2 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-400"
                />
                <button
                  type="button"
                  onClick={addTimeOff}
                  disabled={!offDate}
                  className="bg-blue-600 text-white px-5 py-2 rounded-lg text-sm font-medium hover:bg-blue-700 disabled:opacity-50 transition"
                >
                  Add day off
                </button>
              </div>

              {offNotice && (
                <div
                  className={`mt-3 text-sm rounded-lg px-4 py-3 border ${
                    offNotice.type === "warn"
                      ? "bg-yellow-50 border-yellow-200 text-yellow-800"
                      : offNotice.type === "error"
                      ? "bg-red-50 border-red-200 text-red-700"
                      : "bg-green-50 border-green-200 text-green-700"
                  }`}
                >
                  {offNotice.text}
                </div>
              )}

              <div className="mt-4 space-y-2">
                {timeOff.length === 0 ? (
                  <p className="text-gray-400 text-sm text-center py-4">No upcoming days off.</p>
                ) : (
                  timeOff.map((t) => (
                    <div
                      key={t.id}
                      className="flex justify-between items-center gap-3 bg-gray-50 border border-gray-200 px-4 py-3 rounded-lg"
                    >
                      <div className="min-w-0">
                        <p className="text-sm font-medium text-gray-800">{formatDate(t.date)}</p>
                        {t.reason && <p className="text-xs text-gray-500 truncate">{t.reason}</p>}
                      </div>
                      <button
                        type="button"
                        onClick={() => removeTimeOff(t.id)}
                        className="text-red-500 text-sm font-medium hover:bg-red-50 px-3 py-1 rounded-md transition shrink-0"
                      >
                        Remove
                      </button>
                    </div>
                  ))
                )}
              </div>
            </section>
          </>
        )}
      </main>

      {/* FOOTER */}
      <footer className="bg-white shadow-inner py-6 text-center text-gray-500 text-sm">
        © {new Date().getFullYear()} OneFixAL – All rights reserved.
      </footer>
    </div>
  );
}
