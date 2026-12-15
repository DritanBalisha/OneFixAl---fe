import React, { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { API_URL } from "../api/config.ts";

type Booking = {
  id: number;
  technician_id: number;
  customer_id: number;
  availability_id: number;
  timeslot: string;
  booking_date?: string;
  start_time?: string;
  end_time?: string;
  description: string;
  status: string;
  payment_status: string;
  job_price: number;
  booking_fee: number;
  platform_fee: number;
  total_amount: number;
  created_at: string;
  technician?: { id: number; name: string; email: string; phone: string };
  customer?:   { id: number; name: string; email: string; phone: string };
};

const statusConfig: Record<string, { label: string; bg: string; text: string; dot: string }> = {
  pending:     { label: "Pending",     bg: "bg-yellow-100", text: "text-yellow-700", dot: "bg-yellow-400" },
  confirmed:   { label: "Confirmed",   bg: "bg-green-100",  text: "text-green-700",  dot: "bg-green-500"  },
  completed:   { label: "Completed",   bg: "bg-blue-100",   text: "text-blue-700",   dot: "bg-blue-500"   },
  cancelled:   { label: "Cancelled",   bg: "bg-red-100",    text: "text-red-700",    dot: "bg-red-400"    },
  in_progress: { label: "In Progress", bg: "bg-purple-100", text: "text-purple-700", dot: "bg-purple-500" },
  price_set:   { label: "Price Set",   bg: "bg-orange-100", text: "text-orange-700", dot: "bg-orange-400" },
};

interface HomePageProps {
  user?: string | null;
}

export default function HomePage({ user }: HomePageProps) {
  const navigate = useNavigate();
  const [menuOpen, setMenuOpen]   = useState(false);
  const [bookings, setBookings]   = useState<Booking[]>([]);
  const [loading, setLoading]     = useState(true);

  const storedUser  = JSON.parse(localStorage.getItem("user") || "{}");
  const token       = localStorage.getItem("token");
  const isLoggedIn  = !!token;
  const myId        = Number(storedUser.id);
  const displayName = storedUser.name?.split(" ")[0] || storedUser.email || "there";

  // ── fetch real bookings ──────────────────────────────────────────
  useEffect(() => {
    if (!token) { setLoading(false); return; }
    fetch(`${API_URL}/my-bookings`, {
      headers: { Authorization: `Bearer ${token}` },
    })
      .then(r => r.ok ? r.json() : Promise.reject())
      .then((data: Booking[]) => {
        const sorted = [...data].sort(
          (a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
        );
        setBookings(sorted);
      })
      .catch(() => {/* silently show empty state */})
      .finally(() => setLoading(false));
  }, [token]);

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    navigate("/");
    window.location.reload();
  };

  // keep status in sync after update
  const updateStatus = async (id: number, status: string) => {
    try {
      const res = await fetch(`${API_URL}/bookings/${id}/status`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ status }),
      });
      if (!res.ok) throw new Error();
      if (status === "cancelled") {
        setBookings(prev => prev.filter(b => b.id !== id));
      } else {
        const data = await res.json();
        setBookings(prev => prev.map(b => b.id === id ? data.booking : b));
      }
    } catch {
      alert("Failed to update booking ❌");
    }
  };

  // active bookings shown on dashboard (not completed / cancelled)
  const activeBookings = bookings.filter(b => !["completed", "cancelled"].includes(b.status));
  const pastBookings   = bookings.filter(b =>  ["completed", "cancelled"].includes(b.status));

  return (
    <div className="min-h-screen flex flex-col bg-gray-50">

      {/* ── NAVBAR ── */}
      <nav className="sticky top-0 z-50 bg-white border-b border-gray-100">
        <div className="flex items-center justify-between px-4 py-3 sm:px-6">
          <span
            className="text-xl font-bold text-blue-600 cursor-pointer tracking-tight"
            onClick={() => navigate("/")}
          >
            OneFixAL
          </span>

          {/* Desktop */}
          <div className="hidden md:flex items-center gap-3">
            <Link to="/techprofiles" className="text-sm font-medium text-gray-600 hover:text-blue-600 px-3 py-2 rounded-lg hover:bg-gray-50 transition-colors">
              Book a Tech
            </Link>
            <Link to="/myProfile" className="text-sm font-medium text-gray-600 hover:text-blue-600 px-3 py-2 rounded-lg hover:bg-gray-50 transition-colors">
              My Profile
            </Link>
            {isLoggedIn && (
              <button onClick={handleLogout} className="text-sm font-medium text-red-500 px-3 py-2 rounded-lg hover:bg-red-50 transition-colors">
                Log out
              </button>
            )}
          </div>

          {/* Mobile */}
          <div className="flex items-center gap-2 md:hidden">
            {isLoggedIn && (
              <button onClick={handleLogout} className="text-red-500 text-sm font-medium px-2 py-1">
                Log out
              </button>
            )}
            <button
              onClick={() => setMenuOpen(!menuOpen)}
              className="p-2 rounded-md text-gray-500 hover:bg-gray-100"
              aria-label="Toggle menu"
            >
              {menuOpen ? (
                <svg className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
                </svg>
              ) : (
                <svg className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M4 6h16M4 12h16M4 18h16" />
                </svg>
              )}
            </button>
          </div>
        </div>

        {menuOpen && (
          <div className="md:hidden border-t border-gray-100 bg-white px-4 py-3 flex flex-col gap-2">
            <Link to="/techprofiles" onClick={() => setMenuOpen(false)} className="block w-full px-3 py-3 rounded-lg text-gray-700 hover:bg-gray-50 text-sm font-medium">
              Book a Tech
            </Link>
            <Link to="/myProfile" onClick={() => setMenuOpen(false)} className="block w-full px-3 py-3 rounded-lg text-gray-700 hover:bg-gray-50 text-sm font-medium">
              My Profile
            </Link>
          </div>
        )}
      </nav>

      {/* ── MAIN ── */}
      <main className="flex-1 w-full max-w-2xl mx-auto px-4 py-8 flex flex-col gap-6">

        {/* Welcome */}
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold text-gray-900">
            Hey, {displayName} 👋
          </h1>
          <p className="text-gray-500 text-sm mt-1">
            Here are your active bookings and jobs.
          </p>
        </div>

        {/* Quick actions */}
        <div className="grid grid-cols-2 gap-3">
          <Link
            to="/techprofiles"
            className="flex flex-col items-center justify-center gap-2 bg-blue-600 text-white rounded-xl px-4 py-5 hover:bg-blue-700 transition-colors text-center"
          >
            <svg className="w-6 h-6" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" d="M12 4v16m8-8H4" />
            </svg>
            <span className="text-sm font-semibold">Book a Tech</span>
          </Link>
          <Link
            to="/myProfile"
            className="flex flex-col items-center justify-center gap-2 bg-white border border-gray-200 text-gray-700 rounded-xl px-4 py-5 hover:bg-gray-50 transition-colors text-center"
          >
            <svg className="w-6 h-6 text-blue-600" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
            </svg>
            <span className="text-sm font-semibold">My Profile</span>
          </Link>
        </div>

        {/* ── ACTIVE BOOKINGS ── */}
        <div>
          <div className="flex items-center justify-between mb-3">
            <h2 className="text-base font-bold text-gray-800">Active Bookings</h2>
            <Link to="/my-bookings" className="text-xs text-blue-600 hover:underline font-medium">
              View all →
            </Link>
          </div>

          {loading ? (
            <p className="text-gray-400 text-sm text-center py-8 animate-pulse">Loading bookings...</p>
          ) : activeBookings.length === 0 ? (
            <div className="bg-white border border-gray-100 rounded-xl px-5 py-10 text-center">
              <p className="text-gray-400 text-sm">No active bookings.</p>
              <Link to="/techprofiles" className="mt-3 inline-block text-blue-600 text-sm font-medium hover:underline">
                Find a technician →
              </Link>
            </div>
          ) : (
            <div className="flex flex-col gap-3">
              {activeBookings.map((b) => {
                const cfg = statusConfig[b.status] ?? statusConfig["pending"];
                // side is decided per booking, not by account role
                const iAmTech = Number(b.technician_id) === myId;
                const person = iAmTech ? b.customer : b.technician;
                const personLabel = iAmTech ? "Client" : "Technician";

                return (
                  <div key={b.id} className="bg-white border border-gray-100 rounded-xl p-4 shadow-sm flex flex-col gap-3">

                    {/* Top: person + status badge */}
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <p className="font-semibold text-gray-800 text-sm">
                          {person?.name ?? `${personLabel} #${b.technician_id}`}
                        </p>
                        {person?.phone && (
                          <p className="text-gray-400 text-xs mt-0.5">📞 {person.phone}</p>
                        )}
                      </div>
                      <span className={`flex items-center gap-1.5 text-xs font-semibold px-2.5 py-1 rounded-full shrink-0 ${cfg.bg} ${cfg.text}`}>
                        <span className={`w-1.5 h-1.5 rounded-full ${cfg.dot}`} />
                        {cfg.label}
                      </span>
                    </div>

                    {/* Description */}
                    {b.description && (
                      <p className="text-gray-500 text-xs leading-relaxed bg-gray-50 rounded-lg px-3 py-2">
                        {b.description}
                      </p>
                    )}

                    {/* Fee row (only if price is set) */}
                    {b.job_price > 0 && (
                      <div className="grid grid-cols-2 gap-2 text-xs text-gray-600 bg-gray-50 rounded-lg px-3 py-2">
                        <span>Job price</span>
                        <span className="text-right font-medium">{b.job_price.toLocaleString()} LEK</span>
                        <span>Deposit (10%)</span>
                        <span className="text-right font-medium text-blue-600">{b.booking_fee.toLocaleString()} LEK</span>
                        <span className="font-semibold text-gray-800">Total</span>
                        <span className="text-right font-semibold text-gray-800">{b.total_amount.toLocaleString()} LEK</span>
                      </div>
                    )}

                    {b.booking_date && (
                  <p className="text-sm font-semibold text-gray-800 mb-3">
                    🗓️ {new Date(b.booking_date + "T00:00:00").toLocaleDateString("en-GB", { weekday: "short", day: "numeric", month: "short" })} · {b.start_time}{b.end_time ? `–${b.end_time}` : ""}
                  </p>
                )}
                {/* Date */}
                    <p className="text-xs text-gray-400">
                      📅 Booked {new Date(b.created_at).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" })}
                    </p>

                    {/* Price-set alert for client */}
                    {b.status === "price_set" && !iAmTech && (
                      <div className="bg-yellow-50 border border-yellow-200 rounded-lg px-3 py-2 text-xs text-yellow-800 font-medium">
                        ⚠️ Technician set a price — go to{" "}
                        <Link to="/my-bookings" className="underline font-semibold">My Bookings</Link>{" "}
                        to accept or decline.
                      </div>
                    )}

                    {/* Quick action for technician */}
                    {iAmTech && b.status === "confirmed" && (
                      <button
                        onClick={() => updateStatus(b.id, "in_progress")}
                        className="w-full bg-purple-500 text-white py-2 rounded-lg text-xs font-semibold hover:bg-purple-600 transition-colors"
                      >
                        🔧 Mark In Progress
                      </button>
                    )}
                    {iAmTech && b.status === "in_progress" && (
                      <button
                        onClick={() => updateStatus(b.id, "completed")}
                        className="w-full bg-blue-500 text-white py-2 rounded-lg text-xs font-semibold hover:bg-blue-600 transition-colors"
                      >
                        🏁 Mark Completed
                      </button>
                    )}

                    {/* Cancel */}
                    {["pending", "price_set"].includes(b.status) && (
                      <button
                        onClick={() => updateStatus(b.id, "cancelled")}
                        className="w-full border border-red-200 text-red-500 py-2 rounded-lg text-xs font-semibold hover:bg-red-50 transition-colors"
                      >
                        Cancel booking
                      </button>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Past bookings count */}
        {!loading && pastBookings.length > 0 && (
          <div className="text-center">
            <Link to="/my-bookings" className="text-sm text-gray-400 hover:text-blue-600 transition-colors">
              {pastBookings.length} completed / cancelled booking{pastBookings.length > 1 ? "s" : ""} — view all →
            </Link>
          </div>
        )}

      </main>

      {/* ── FOOTER ── */}
      <footer className="bg-white border-t border-gray-100 px-4 py-5 text-center text-xs text-gray-400">
        © {new Date().getFullYear()} OneFixAL – All rights reserved.
      </footer>

    </div>
  );
}
