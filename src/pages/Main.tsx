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
    <div className="min-h-screen flex flex-col bg-white">

      {/* ── NAVBAR ── */}
      <nav className="sticky top-0 z-50 w-full bg-white border-b border-gray-100">
        <div className="flex items-center justify-between px-4 py-3">

          {/* Logo */}
          <span className="text-xl font-bold text-blue-600 tracking-tight">
            OneFixAL
          </span>

          {/* Desktop nav */}
          <div className="hidden md:flex items-center gap-4">
            <Link to="/technicians" className="text-gray-600 hover:text-blue-600 text-sm font-medium">
              Technicians
            </Link>
            <Link to="/techprofiles" className="bg-blue-600 text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-blue-700">
              Book a Tech
            </Link>
            {isLoggedIn ? (
              <button onClick={handleLogout} className="text-red-500 text-sm font-medium hover:text-red-600">
                Logout
              </button>
            ) : (
              <Link to="/login" className="text-blue-600 text-sm font-medium hover:text-blue-700">
                Login
              </Link>
            )}
          </div>

          {/* Mobile: login + burger */}
          <div className="flex items-center gap-2 md:hidden">
            {isLoggedIn ? (
              <button onClick={handleLogout} className="text-red-500 text-sm font-medium px-2 py-1">
                Logout
              </button>
            ) : (
              <Link to="/login" className="text-blue-600 text-sm font-medium px-2 py-1">
                Login
              </Link>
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
              to="/technicians"
              onClick={() => setMenuOpen(false)}
              className="block w-full px-3 py-3 rounded-lg text-gray-700 hover:bg-gray-50 text-sm font-medium"
            >
              Technicians
            </Link>
            <Link
              to="/techprofiles"
              onClick={() => setMenuOpen(false)}
              className="block w-full text-center px-3 py-3 rounded-lg bg-blue-600 text-white text-sm font-medium hover:bg-blue-700"
            >
              Book a Tech
            </Link>
          </div>
        )}
      </nav>

      {/* ── HERO SECTION ── */}
      <section className="bg-gradient-to-b from-blue-600 to-blue-700 text-white px-4 pt-10 pb-12 sm:pt-14 sm:pb-16 md:pt-20 md:pb-24">
        <div className="max-w-2xl mx-auto text-center">

          {/* Badge */}
          <span className="inline-block bg-white/20 text-white text-xs font-semibold px-3 py-1 rounded-full mb-5 tracking-wide">
            Tirana's #1 Technician Marketplace
          </span>

          {/* Headline */}
          <h1 className="text-3xl sm:text-4xl md:text-5xl font-bold leading-tight mb-4">
            Welcome to <span className="text-blue-200">OneFixAL</span>
          </h1>

          {/* Subtext */}
          <p className="text-blue-100 text-base sm:text-lg mb-8 leading-relaxed max-w-md mx-auto">
            Connect with verified technicians in Tirana. Book fast, pay fair,
            and get the job done right.
          </p>

          {/* CTA Buttons */}
          <div className="flex flex-col sm:flex-row gap-3 justify-center">
            <Link
              to="/login"
              className="w-full sm:w-auto text-center bg-white text-blue-600 px-8 py-3 rounded-lg font-semibold hover:bg-blue-50 transition-colors"
            >
              Get Started
            </Link>
            <Link
              to="/techprofiles"
              className="w-full sm:w-auto text-center bg-transparent text-white border-2 border-white/60 px-8 py-3 rounded-lg font-semibold hover:bg-white/10 transition-colors"
            >
              Browse Technicians
            </Link>
          </div>
        </div>
      </section>

      {/* ── TRUST PILLS ── */}
      <section className="bg-white px-4 py-6 border-b border-gray-100">
        <div className="max-w-2xl mx-auto flex flex-wrap justify-center gap-3">
          {[
            { icon: "✅", label: "Verified Techs" },
            { icon: "⚡", label: "Fast Booking" },
            { icon: "💬", label: "Fair Pricing" },
            { icon: "🛡️", label: "Secure Payments" },
          ].map((pill) => (
            <span
              key={pill.label}
              className="flex items-center gap-1.5 bg-gray-50 border border-gray-200 text-gray-700 text-sm px-4 py-2 rounded-full"
            >
              <span>{pill.icon}</span>
              <span className="font-medium">{pill.label}</span>
            </span>
          ))}
        </div>
      </section>

      {/* ── STATS ── */}
      <section className="bg-white px-4 py-8 sm:py-10">
        <div className="max-w-2xl mx-auto grid grid-cols-3 divide-x divide-gray-200">
          {[
            { value: "200+", label: "Technicians" },
            { value: "1,500+", label: "Jobs Done" },
            { value: "4.9★", label: "Avg Rating" },
          ].map((s) => (
            <div key={s.label} className="text-center px-4 py-2">
              <p className="text-2xl sm:text-3xl font-bold text-blue-600">{s.value}</p>
              <p className="text-xs sm:text-sm text-gray-500 mt-1">{s.label}</p>
            </div>
          ))}
        </div>
      </section>

      {/* ── HOW IT WORKS ── */}
      <section className="bg-gray-50 px-4 py-10 sm:py-14">
        <div className="max-w-2xl mx-auto">
          <h2 className="text-xl sm:text-2xl font-bold text-gray-800 text-center mb-8">
            How it works
          </h2>

          {/* Mobile: vertical list */}
          <div className="flex flex-col gap-0 md:hidden">
            {[
              { step: "1", title: "Find a Technician", desc: "Browse verified technicians by category or location." },
              { step: "2", title: "Book Instantly", desc: "Pick a time that works for you and confirm in seconds." },
              { step: "3", title: "Get it Fixed", desc: "Your technician arrives on time and gets the job done." },
            ].map((item, idx, arr) => (
              <div key={item.step} className="flex gap-4">
                <div className="flex flex-col items-center shrink-0">
                  <div className="w-10 h-10 rounded-full bg-blue-600 text-white font-bold text-sm flex items-center justify-center">
                    {item.step}
                  </div>
                  {idx < arr.length - 1 && (
                    <div className="w-0.5 bg-blue-200 grow my-2" />
                  )}
                </div>
                <div className="pb-8 pt-1.5">
                  <p className="font-semibold text-gray-800 text-sm mb-1">{item.title}</p>
                  <p className="text-gray-500 text-sm leading-relaxed">{item.desc}</p>
                </div>
              </div>
            ))}
          </div>

          {/* Desktop: 3-column grid */}
          <div className="hidden md:grid grid-cols-3 gap-6">
            {[
              { step: "1", title: "Find a Technician", desc: "Browse verified technicians by category or location." },
              { step: "2", title: "Book Instantly", desc: "Pick a time that works for you and confirm in seconds." },
              { step: "3", title: "Get it Fixed", desc: "Your technician arrives on time and gets the job done." },
            ].map((item) => (
              <div key={item.step} className="bg-white rounded-xl p-6 text-center border border-gray-100 shadow-sm">
                <div className="w-12 h-12 rounded-full bg-blue-600 text-white font-bold text-lg flex items-center justify-center mx-auto mb-4">
                  {item.step}
                </div>
                <p className="font-semibold text-gray-800 mb-2">{item.title}</p>
                <p className="text-gray-500 text-sm leading-relaxed">{item.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── BOTTOM CTA ── */}
      <section className="bg-blue-600 px-4 py-10 sm:py-14 text-center text-white">
        <div className="max-w-xl mx-auto">
          <h2 className="text-xl sm:text-2xl font-bold mb-3">Ready to get started?</h2>
          <p className="text-blue-100 text-sm sm:text-base mb-6">
            Join thousands of customers who trust OneFixAL every day.
          </p>
          <div className="flex flex-col sm:flex-row gap-3 justify-center">
            <Link
              to="/login"
              className="w-full sm:w-auto text-center bg-white text-blue-600 px-7 py-3 rounded-lg font-semibold hover:bg-blue-50 transition-colors"
            >
              Create free account
            </Link>
            <Link
              to="/techprofiles"
              className="w-full sm:w-auto text-center border-2 border-white/60 text-white px-7 py-3 rounded-lg font-semibold hover:bg-white/10 transition-colors"
            >
              Browse technicians
            </Link>
          </div>
        </div>
      </section>

      {/* ── FOOTER ── */}
      <footer className="bg-white border-t border-gray-100 px-4 py-6">
        <div className="max-w-2xl mx-auto flex flex-col items-center gap-4 md:flex-row md:justify-between">
          <span className="text-sm font-bold text-blue-600">OneFixAL</span>
          <div className="flex flex-wrap justify-center gap-5 text-sm text-gray-500">
            <Link to="/technicians" className="hover:text-blue-600 transition-colors">Technicians</Link>
            <Link to="/techprofiles" className="hover:text-blue-600 transition-colors">Book a Tech</Link>
            <Link to="/login" className="hover:text-blue-600 transition-colors">Login</Link>
          </div>
          <p className="text-xs text-gray-400">
            © {new Date().getFullYear()} OneFixAL
          </p>
        </div>
      </footer>

    </div>
  );
}
