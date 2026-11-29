import React, { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";

interface HomePageProps {
  user?: string | null;
}

interface BookingNotification {
  id: number;
  technicianName: string;
  service: string;
  status: "pending" | "confirmed" | "completed" | "cancelled";
  date: string;
  time: string;
}

// Status badge colors + labels
const statusConfig = {
  pending:   { label: "Pending",   bg: "bg-yellow-100", text: "text-yellow-700", dot: "bg-yellow-400" },
  confirmed: { label: "Confirmed", bg: "bg-green-100",  text: "text-green-700",  dot: "bg-green-500"  },
  completed: { label: "Completed", bg: "bg-blue-100",   text: "text-blue-700",   dot: "bg-blue-500"   },
  cancelled: { label: "Cancelled", bg: "bg-red-100",    text: "text-red-700",    dot: "bg-red-400"    },
};

export default function HomePage({ user }: HomePageProps) {
  const navigate = useNavigate();
  const [menuOpen, setMenuOpen] = useState(false);
  const [userName, setUserName] = useState<string>("");

  // Mock bookings — replace with a real API call later
  const [bookings] = useState<BookingNotification[]>([
    {
      id: 1,
      technicianName: "Ardit Hoxha",
      service: "Electrical Repair",
      status: "confirmed",
      date: "2026-12-02",
      time: "10:00",
    },
    {
      id: 2,
      technicianName: "Blerim Koci",
      service: "Plumbing",
      status: "pending",
      date: "2026-12-05",
      time: "14:30",
    },
  ]);

  useEffect(() => {
    const userData = localStorage.getItem("user");
    if (userData) {
      try {
        const parsed = JSON.parse(userData);
        setUserName(parsed.name || parsed.email || "");
      } catch {}
    }
  }, []);

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    navigate("/");
    window.location.reload();
  };

  const isLoggedIn = !!(user || localStorage.getItem("user"));
  const displayName = userName ? userName.split(" ")[0] : "there";

  return (
    <div className="min-h-screen flex flex-col bg-gray-50">

      {/* ── NAVBAR ── */}
      <nav className="sticky top-0 z-50 bg-white border-b border-gray-100">
        <div className="flex items-center justify-between px-4 py-3 sm:px-6">

          {/* Logo */}
          <span
            className="text-xl font-bold text-blue-600 cursor-pointer tracking-tight"
            onClick={() => navigate("/")}
          >
            OneFixAL
          </span>

          {/* Desktop nav */}
          <div className="hidden md:flex items-center gap-3">
            <Link
              to="/techprofiles"
              className="text-gray-600 hover:text-blue-600 text-sm font-medium px-3 py-2 rounded-lg hover:bg-gray-50 transition-colors"
            >
              Book a Tech
            </Link>
            <Link
              to="/myProfile"
              className="text-gray-600 hover:text-blue-600 text-sm font-medium px-3 py-2 rounded-lg hover:bg-gray-50 transition-colors"
            >
              My Profile
            </Link>
            {isLoggedIn && (
              <button
                onClick={handleLogout}
                className="text-red-500 text-sm font-medium px-3 py-2 rounded-lg hover:bg-red-50 transition-colors"
              >
                Log out
              </button>
            )}
          </div>

          {/* Mobile: logout + burger */}
          <div className="flex items-center gap-2 md:hidden">
            {isLoggedIn && (
              <button
                onClick={handleLogout}
                className="text-red-500 text-sm font-medium px-2 py-1"
              >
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

        {/* Mobile dropdown */}
        {menuOpen && (
          <div className="md:hidden border-t border-gray-100 bg-white px-4 py-3 flex flex-col gap-2">
            <Link
              to="/techprofiles"
              onClick={() => setMenuOpen(false)}
              className="block w-full px-3 py-3 rounded-lg text-gray-700 hover:bg-gray-50 text-sm font-medium"
            >
              Book a Tech
            </Link>
            <Link
              to="/myProfile"
              onClick={() => setMenuOpen(false)}
              className="block w-full px-3 py-3 rounded-lg text-gray-700 hover:bg-gray-50 text-sm font-medium"
            >
              My Profile
            </Link>
          </div>
        )}
      </nav>

      {/* ── MAIN ── */}
      <main className="flex-1 w-full max-w-2xl mx-auto px-4 py-8 sm:py-10 flex flex-col gap-6">

        {/* Welcome */}
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold text-gray-900">
            Hey, {displayName} 👋
          </h1>
          <p className="text-gray-500 text-sm mt-1">
            Here's what's happening with your bookings.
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

        {/* ── BOOKINGS / NOTIFICATIONS ── */}
        <div>
          <div className="flex items-center justify-between mb-3">
            <h2 className="text-base font-bold text-gray-800">My Bookings</h2>
            <span className="text-xs text-gray-400">{bookings.length} active</span>
          </div>

          {bookings.length === 0 ? (
            <div className="bg-white border border-gray-100 rounded-xl px-5 py-10 text-center">
              <p className="text-gray-400 text-sm">No bookings yet.</p>
              <Link
                to="/techprofiles"
                className="mt-3 inline-block text-blue-600 text-sm font-medium hover:underline"
              >
                Find a technician →
              </Link>
            </div>
          ) : (
            <div className="flex flex-col gap-3">
              {bookings.map((b) => {
                const cfg = statusConfig[b.status];
                return (
                  <div
                    key={b.id}
                    className="bg-white border border-gray-100 rounded-xl px-4 py-4 flex flex-col gap-3 shadow-sm"
                  >
                    {/* Top row */}
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <p className="font-semibold text-gray-800 text-sm">{b.technicianName}</p>
                        <p className="text-gray-500 text-xs mt-0.5">{b.service}</p>
                      </div>
                      {/* Status badge */}
                      <span className={`flex items-center gap-1.5 text-xs font-semibold px-2.5 py-1 rounded-full shrink-0 ${cfg.bg} ${cfg.text}`}>
                        <span className={`w-1.5 h-1.5 rounded-full ${cfg.dot}`} />
                        {cfg.label}
                      </span>
                    </div>

                    {/* Date / time */}
                    <div className="flex items-center gap-4 text-xs text-gray-500">
                      <span className="flex items-center gap-1">
                        <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                        </svg>
                        {new Date(b.date).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" })}
                      </span>
                      <span className="flex items-center gap-1">
                        <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                        </svg>
                        {b.time}
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </main>

      {/* ── FOOTER ── */}
      <footer className="bg-white border-t border-gray-100 px-4 py-5 text-center text-xs text-gray-400">
        © {new Date().getFullYear()} OneFixAL – All rights reserved.
      </footer>

    </div>
  );
}
