"use client";
import { useEffect, useState } from "react";
import { useParams, useNavigate, Link } from "react-router-dom";
import { API_URL } from "../api/config.ts";

type Technician = {
  id: number;
  name: string;
  email: string;
  phone: string;
};

type Slot = { start: string; end: string };
type DaySlots = { date: string; dayOfWeek: number; slots: Slot[] };

// "2026-12-16" -> local Date (avoids timezone shifts from new Date("2026-12-16"))
const parseDate = (d: string) => {
  const [y, m, day] = d.split("-").map(Number);
  return new Date(y, m - 1, day);
};

export default function TechnicianProfile() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();

  const [technician, setTechnician] = useState<Technician | null>(null);
  const [days, setDays] = useState<DaySlots[]>([]);
  const [slotsLoading, setSlotsLoading] = useState(true);
  const [selectedDate, setSelectedDate] = useState<string | null>(null);
  const [selectedStart, setSelectedStart] = useState<string | null>(null);
  const [description, setDescription] = useState("");
  const [booking, setBooking] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [menuOpen, setMenuOpen] = useState(false);

  const isLoggedIn = !!localStorage.getItem("user");

  // Clients AND technicians can book. The only rule: you can't book yourself.
  const currentUser = JSON.parse(localStorage.getItem("user") || "{}");
  const hasRole = currentUser?.role === "client" || currentUser?.role === "technician";
  const isOwnProfile = String(currentUser?.id) === String(id);

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    navigate("/");
    window.location.reload();
  };

  const loadSlots = async (keepSelection = false) => {
    setSlotsLoading(true);
    try {
      const res = await fetch(`${API_URL}/technicians/${id}/slots?days=14`);
      if (!res.ok) throw new Error("Failed to load times");
      const data = await res.json();
      const list: DaySlots[] = data.days || [];
      setDays(list);

      if (!keepSelection) {
        const first = list.find((d) => d.slots.length > 0);
        setSelectedDate(first ? first.date : null);
        setSelectedStart(null);
      } else {
        // keep the chosen date, but drop the time if it is gone
        setSelectedStart((prev) => {
          const day = list.find((d) => d.date === selectedDate);
          return prev && day?.slots.some((s) => s.start === prev) ? prev : null;
        });
      }
    } catch (err) {
      console.error("Error loading slots:", err);
    } finally {
      setSlotsLoading(false);
    }
  };

  useEffect(() => {
    const token = localStorage.getItem("token");
    if (!token) { navigate("/login"); return; }

    const loadTech = async () => {
      try {
        const res = await fetch(`${API_URL}/users/${id}`, {
          headers: { Authorization: `Bearer ${token}` },
        });
        if (!res.ok) throw new Error("Failed to fetch technician");
        setTechnician(await res.json());
      } catch (err) {
        console.error("Error loading technician:", err);
      }
    };

    loadTech();
    loadSlots();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id, navigate]);

  const createBooking = async () => {
    setError("");
    setSuccess("");

    const token = localStorage.getItem("token");
    const user = JSON.parse(localStorage.getItem("user") || "{}");

    if (!token || !user?.id) { navigate("/login"); return; }
    if (String(user.id) === String(id)) { setError("You can't book yourself."); return; }
    if (!description.trim()) { setError("Please describe your problem."); return; }
    if (!selectedDate || !selectedStart) { setError("Please pick a day and a time."); return; }

    setBooking(true);
    try {
      const res = await fetch(`${API_URL}/bookings`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          technician_id: Number(id),
          date:          selectedDate,
          start_time:    selectedStart,
          description:   description,
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Booking failed");
        if (res.status === 409) loadSlots(true); // someone took it — refresh the times
        return;
      }

      setSuccess("✅ Booking sent! You'll be notified once the technician sets a price.");
      setDescription("");
      setSelectedStart(null);
      loadSlots(true);
    } catch (err) {
      setError("Could not connect to server. Try again.");
    } finally {
      setBooking(false);
    }
  };

  const selectedDay = days.find((d) => d.date === selectedDate);
  const anyFree = days.some((d) => d.slots.length > 0);

  return (
    <div className="min-h-screen flex flex-col bg-gray-50">
      {/* NAVBAR */}
      <nav className="w-full bg-white shadow-sm py-4 px-6">
        <div className="flex justify-between items-center">
          <h1 className="text-2xl font-semibold text-blue-600 cursor-pointer" onClick={() => navigate("/")}>
            OneFixAL
          </h1>
          <div className="hidden md:flex items-center space-x-4">
            <Link to="/techprofiles" className="text-gray-700 hover:text-blue-600">Book a Tech</Link>
            <Link to="/myProfile" className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700">Profile</Link>
            {isLoggedIn ? (
              <button onClick={handleLogout} className="text-red-500 font-medium hover:bg-red-50 px-3 py-2 rounded-md transition">
                Logout 🚪
              </button>
            ) : (
              <Link to="/login" className="text-blue-600 font-medium hover:underline">Login</Link>
            )}
          </div>
          <button className="md:hidden flex flex-col justify-center items-center w-9 h-9 space-y-1.5" onClick={() => setMenuOpen((p) => !p)} aria-label="Toggle menu">
            <span className={`block h-0.5 w-6 bg-gray-700 transition-transform duration-300 ${menuOpen ? "rotate-45 translate-y-2" : ""}`} />
            <span className={`block h-0.5 w-6 bg-gray-700 transition-opacity duration-300 ${menuOpen ? "opacity-0" : ""}`} />
            <span className={`block h-0.5 w-6 bg-gray-700 transition-transform duration-300 ${menuOpen ? "-rotate-45 -translate-y-2" : ""}`} />
          </button>
        </div>
        {menuOpen && (
          <div className="md:hidden mt-4 flex flex-col space-y-3 border-t pt-4">
            <Link to="/techprofiles" className="text-gray-700 hover:text-blue-600 py-1" onClick={() => setMenuOpen(false)}>Book a Tech</Link>
            <Link to="/myProfile" className="bg-blue-600 text-white px-4 py-2 rounded-lg text-center" onClick={() => setMenuOpen(false)}>Profile</Link>
            {isLoggedIn ? (
              <button onClick={() => { setMenuOpen(false); handleLogout(); }} className="text-red-500 text-left px-3 py-2">Logout 🚪</button>
            ) : (
              <Link to="/login" className="text-blue-600 hover:underline py-1" onClick={() => setMenuOpen(false)}>Login</Link>
            )}
          </div>
        )}
      </nav>

      {/* PAGE CONTENT */}
      <main className="flex-1 flex justify-center px-4 py-10">
        {!technician ? (
          <p className="text-gray-400 mt-8 animate-pulse">Loading technician...</p>
        ) : (
          <div className="w-full max-w-2xl space-y-5">

            {/* Technician card */}
            <div className="bg-white border border-gray-200 rounded-xl shadow-sm p-6">
              <h2 className="text-2xl font-semibold text-gray-800">{technician.name}</h2>
              <p className="text-sm text-gray-400 mt-1">{technician.email}</p>
              <p className="text-sm text-gray-400">{technician.phone}</p>
            </div>

            {isOwnProfile ? (
              <div className="bg-white border border-gray-200 rounded-xl shadow-sm p-6 space-y-3">
                <h3 className="text-lg font-semibold text-gray-800">This is how others see your profile</h3>
                <p className="text-sm text-gray-500">
                  You can't book yourself. Clients and other technicians book you from this page, using your working hours.
                </p>
                <div className="flex flex-col sm:flex-row gap-2 pt-1">
                  <Link to="/availability" className="w-full sm:w-auto text-center bg-blue-600 text-white px-5 py-2.5 rounded-lg text-sm font-medium hover:bg-blue-700 transition">
                    Edit working hours
                  </Link>
                  <Link to="/myProfile" className="w-full sm:w-auto text-center border border-gray-200 text-gray-700 px-5 py-2.5 rounded-lg text-sm font-medium hover:bg-gray-50 transition">
                    Back to my profile
                  </Link>
                </div>
              </div>
            ) : (
              <div className="bg-white border border-gray-200 rounded-xl shadow-sm p-5 sm:p-6 space-y-5">
                <h3 className="text-lg font-semibold text-gray-800">Book this Technician</h3>

                {error && (
                  <div className="bg-red-50 border border-red-200 text-red-700 text-sm rounded-lg px-4 py-3">{error}</div>
                )}
                {success && (
                  <div className="bg-green-50 border border-green-200 text-green-700 text-sm rounded-lg px-4 py-3">{success}</div>
                )}
                {!hasRole && (
                  <div className="bg-yellow-50 border border-yellow-200 text-yellow-800 text-sm rounded-lg px-4 py-3">
                    Choose a role in <Link to="/myProfile" className="underline font-medium">your profile</Link> before booking.
                  </div>
                )}

                {/* Description */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Describe your problem</label>
                  <textarea
                    rows={3}
                    className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-400 resize-none"
                    placeholder="e.g. My sink is blocked and leaking water."
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                  />
                </div>

                {/* Day picker */}
                <div>
                  <h4 className="text-sm font-medium text-gray-700 mb-2">Pick a day</h4>

                  {slotsLoading ? (
                    <p className="text-gray-400 text-sm animate-pulse py-4">Loading available times…</p>
                  ) : !anyFree ? (
                    <p className="text-gray-400 text-sm text-center py-4">
                      No free times in the next two weeks.
                    </p>
                  ) : (
                    <>
                      <div className="flex gap-2 overflow-x-auto pb-2 -mx-1 px-1">
                        {days.map((d) => {
                          const date = parseDate(d.date);
                          const free = d.slots.length;
                          const active = d.date === selectedDate;
                          return (
                            <button
                              key={d.date}
                              type="button"
                              disabled={free === 0}
                              onClick={() => { setSelectedDate(d.date); setSelectedStart(null); }}
                              className={`shrink-0 w-16 py-2 rounded-lg border text-center transition ${
                                active
                                  ? "border-blue-500 bg-blue-50 text-blue-700"
                                  : free === 0
                                  ? "border-gray-100 bg-gray-50 text-gray-300 cursor-not-allowed"
                                  : "border-gray-200 bg-white text-gray-700 hover:border-blue-300"
                              }`}
                            >
                              <span className="block text-xs">
                                {date.toLocaleDateString("en-GB", { weekday: "short" })}
                              </span>
                              <span className="block text-lg font-semibold leading-tight">{date.getDate()}</span>
                              <span className="block text-[10px]">
                                {date.toLocaleDateString("en-GB", { month: "short" })}
                              </span>
                            </button>
                          );
                        })}
                      </div>

                      {/* Time picker */}
                      {selectedDay && selectedDay.slots.length > 0 && (
                        <div className="mt-4">
                          <h4 className="text-sm font-medium text-gray-700 mb-2">
                            Pick a time on{" "}
                            {parseDate(selectedDay.date).toLocaleDateString("en-GB", {
                              weekday: "long",
                              day: "numeric",
                              month: "long",
                            })}
                          </h4>
                          <div className="grid grid-cols-3 sm:grid-cols-4 gap-2">
                            {selectedDay.slots.map((s) => (
                              <button
                                key={s.start}
                                type="button"
                                onClick={() => setSelectedStart(s.start)}
                                className={`py-2 rounded-lg border text-sm font-medium transition ${
                                  selectedStart === s.start
                                    ? "border-blue-500 bg-blue-600 text-white"
                                    : "border-gray-200 bg-white text-gray-700 hover:border-blue-300"
                                }`}
                              >
                                {s.start}
                              </button>
                            ))}
                          </div>
                        </div>
                      )}
                    </>
                  )}
                </div>

                {/* Summary + button */}
                {selectedDate && selectedStart && selectedDay && (
                  <p className="text-sm text-gray-600 bg-blue-50 border border-blue-100 rounded-lg px-4 py-3">
                    🗓️{" "}
                    <span className="font-semibold">
                      {parseDate(selectedDate).toLocaleDateString("en-GB", { weekday: "long", day: "numeric", month: "long" })}
                    </span>
                    , {selectedStart}–{selectedDay.slots.find((s) => s.start === selectedStart)?.end}
                  </p>
                )}

                <button
                  onClick={createBooking}
                  disabled={booking || !selectedDate || !selectedStart || !hasRole}
                  className="w-full bg-green-600 hover:bg-green-700 disabled:opacity-50 text-white font-semibold py-2.5 rounded-lg transition"
                >
                  {booking ? "Sending booking..." : "Confirm Booking"}
                </button>
              </div>
            )}
          </div>
        )}
      </main>

      <footer className="bg-white shadow-inner py-6 text-center text-gray-500 text-sm">
        © {new Date().getFullYear()} OneFixAL – All rights reserved.
      </footer>
    </div>
  );
}
