import React, { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";

interface HomePageProps {
  user?: string | null;
}

export default function HomePage({ user }: HomePageProps) {
  const navigate = useNavigate();
  const [menuOpen, setMenuOpen] = useState(false);
  const isLoggedIn = Boolean(localStorage.getItem("user"));

  useEffect(() => {
    const userData = localStorage.getItem("user");
    if (userData) {
      try {
        const parsedUser = JSON.parse(userData);
        if (parsedUser.role === "technician" || parsedUser.role === "client") {
          navigate("/home");
        }
      } catch (e) {
        console.error("Error parsing user for redirect", e);
      }
    }
  }, [navigate]);

  const handleLogout = () => {
    localStorage.removeItem("user");
    localStorage.removeItem("token");
    window.location.reload();
  };

  return (
    <div className="min-h-screen flex flex-col bg-gray-50">

      {/* ── NAVBAR ── */}
      <nav className="sticky top-0 z-50 w-full bg-white shadow-sm">
        <div className="flex items-center justify-between px-4 py-3 sm:px-6 sm:py-4">

          {/* Logo */}
          <span className="text-xl sm:text-2xl font-bold text-blue-600 tracking-tight select-none">
            OneFixAL
          </span>

          {/* Desktop nav links */}
          <div className="hidden md:flex items-center gap-4 lg:gap-6">
            <Link
              to="/technicians"
              className="text-gray-700 hover:text-blue-600 text-sm font-medium transition-colors"
            >
              Technicians
            </Link>
            <Link
              to="/techprofiles"
              className="bg-blue-600 text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-blue-700 transition-colors"
            >
              Book a Tech
            </Link>
            {isLoggedIn ? (
              <button
                onClick={handleLogout}
                className="text-red-500 font-medium text-sm hover:text-red-600 transition-colors"
              >
                Logout
              </button>
            ) : (
              <Link
                to="/login"
                className="text-blue-600 font-medium text-sm hover:text-blue-700 transition-colors"
              >
                Login
              </Link>
            )}
          </div>

          {/* Mobile: Login + Burger */}
          <div className="flex items-center gap-3 md:hidden">
            {isLoggedIn ? (
              <button
                onClick={handleLogout}
                className="text-red-500 font-medium text-sm"
              >
                Logout
              </button>
            ) : (
              <Link to="/login" className="text-blue-600 font-medium text-sm">
                Login
              </Link>
            )}
            <button
              onClick={() => setMenuOpen(!menuOpen)}
              className="p-2 rounded-md text-gray-600 hover:bg-gray-100 transition-colors"
              aria-label="Toggle menu"
            >
              {menuOpen ? (
                /* X icon */
                <svg className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
                </svg>
              ) : (
                /* Hamburger icon */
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
              to="/technicians"
              onClick={() => setMenuOpen(false)}
              className="block w-full text-left px-3 py-2 rounded-lg text-gray-700 hover:bg-gray-50 text-sm font-medium"
            >
              Technicians
            </Link>
            <Link
              to="/techprofiles"
              onClick={() => setMenuOpen(false)}
              className="block w-full text-center px-3 py-2 rounded-lg bg-blue-600 text-white text-sm font-medium hover:bg-blue-700"
            >
              Book a Tech
            </Link>
          </div>
        )}
      </nav>

      {/* ── HERO / MAIN ── */}
      <main className="flex-1 flex flex-col items-center justify-center text-center px-4 py-12 sm:py-16 md:py-24">

        {/* Badge */}
        <span className="inline-block bg-blue-100 text-blue-700 text-xs font-semibold px-3 py-1 rounded-full mb-4 tracking-wide">
          Tirana's #1 Technician Marketplace
        </span>

        {/* Headline */}
        <h1 className="text-3xl sm:text-4xl md:text-5xl font-bold text-gray-900 leading-tight mb-4 max-w-2xl">
          Welcome to <span className="text-blue-600">OneFixAL</span>
        </h1>

        {/* Subtext */}
        <p className="text-gray-600 text-base sm:text-lg max-w-xl mb-8 leading-relaxed">
          Connect with verified technicians in Tirana. Book fast, pay fair,
          and get the job done right.
        </p>

        {/* Trust pills */}
        <div className="flex flex-wrap justify-center gap-2 mb-8">
          {["✅ Verified Techs", "⚡ Fast Booking", "💬 Fair Pricing"].map((pill) => (
            <span
              key={pill}
              className="bg-white border border-gray-200 text-gray-700 text-xs sm:text-sm px-3 py-1.5 rounded-full shadow-sm"
            >
              {pill}
            </span>
          ))}
        </div>

        {/* CTA buttons — stacked on mobile, side-by-side on sm+ */}
        <div className="flex flex-col sm:flex-row gap-3 w-full max-w-xs sm:max-w-none sm:w-auto">
          <Link
            to="/login"
            className="w-full sm:w-auto text-center bg-blue-600 text-white px-7 py-3 rounded-lg font-semibold hover:bg-blue-700 transition-colors"
          >
            Get Started
          </Link>
          <Link
            to="/techprofiles"
            className="w-full sm:w-auto text-center bg-white text-blue-600 border border-blue-200 px-7 py-3 rounded-lg font-semibold hover:bg-blue-50 transition-colors"
          >
            Browse Technicians
          </Link>
        </div>

        {/* Stats strip */}
        <div className="mt-12 grid grid-cols-3 gap-2 w-full max-w-sm sm:max-w-md border-t border-gray-200 pt-8">
          {[
            { value: "200+", label: "Technicians" },
            { value: "1,500+", label: "Jobs Done" },
            { value: "4.9★", label: "Avg Rating" },
          ].map((s, i) => (
            <div key={s.label} className={`text-center ${i > 0 ? "border-l border-gray-200" : ""}`}>
              <p className="text-xl sm:text-2xl font-bold text-blue-600">{s.value}</p>
              <p className="text-xs text-gray-500 mt-0.5">{s.label}</p>
            </div>
          ))}
        </div>
      </main>

      {/* ── FOOTER ── */}
      <footer className="bg-white border-t border-gray-100 py-5 px-4">
        <div className="flex flex-col items-center gap-3 md:flex-row md:justify-between max-w-6xl mx-auto">
          <span className="text-sm font-semibold text-blue-600">OneFixAL</span>
          <div className="flex flex-wrap justify-center gap-4 text-sm text-gray-500">
            <Link to="/technicians" className="hover:text-blue-600 transition-colors">Technicians</Link>
            <Link to="/techprofiles" className="hover:text-blue-600 transition-colors">Book a Tech</Link>
            <Link to="/login" className="hover:text-blue-600 transition-colors">Login</Link>
          </div>
          <p className="text-xs text-gray-400 text-center md:text-right">
            © {new Date().getFullYear()} OneFixAL – All rights reserved.
          </p>
        </div>
      </footer>

    </div>
  );
}
