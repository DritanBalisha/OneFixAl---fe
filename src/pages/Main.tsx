import React, { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";

interface HomePageProps {
  user?: string | null;
}

export default function HomePage({ user }: HomePageProps) {
  const navigate = useNavigate();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const isLoggedIn = Boolean(localStorage.getItem("user"));

  useEffect(() => {
    const userData = localStorage.getItem("user");

    if (userData) {
      try {
        const parsedUser = JSON.parse(userData);

        if (parsedUser.role === "technician") {
          navigate("/home");
        } else if (parsedUser.role === "client") {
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
      {/* NAVBAR */}
      <nav className="w-full bg-white shadow-sm sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 flex justify-between items-center">
          {/* Brand Logo */}
          <Link to="/" className="text-xl sm:text-2xl font-semibold text-blue-600">
            OneFixAL
          </Link>

          {/* Desktop Navigation */}
          <div className="hidden md:flex items-center space-x-6">
            <Link
              to="/technicians"
              className="text-gray-700 hover:text-blue-600 transition-colors"
            >
              Technicians
            </Link>

            <Link
              to="/techprofiles"
              className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors"
            >
              Book a Tech
            </Link>

            {isLoggedIn ? (
              <button
                onClick={handleLogout}
                className="text-red-500 hover:text-red-600 font-medium transition-colors"
              >
                Logout
              </button>
            ) : (
              <Link
                to="/login"
                className="text-blue-600 hover:text-blue-700 font-medium transition-colors"
              >
                Login
              </Link>
            )}
          </div>

          {/* Mobile Hamburger Button */}
          <button
            type="button"
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="md:hidden inline-flex items-center justify-center p-2 rounded-md text-gray-700 hover:text-blue-600 hover:bg-gray-100 focus:outline-none"
            aria-label="Toggle navigation menu"
          >
            {mobileMenuOpen ? (
              <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            ) : (
              <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
              </svg>
            )}
          </button>
        </div>

        {/* Mobile Dropdown Menu */}
        {mobileMenuOpen && (
          <div className="md:hidden bg-white border-t border-gray-100 px-4 pt-3 pb-5 space-y-3 shadow-md">
            <Link
              to="/technicians"
              onClick={() => setMobileMenuOpen(false)}
              className="block py-2 text-gray-700 hover:text-blue-600 font-medium"
            >
              Technicians
            </Link>

            <Link
              to="/techprofiles"
              onClick={() => setMobileMenuOpen(false)}
              className="block w-full text-center bg-blue-600 text-white px-4 py-2.5 rounded-lg hover:bg-blue-700 font-medium"
            >
              Book a Tech
            </Link>

            {isLoggedIn ? (
              <button
                onClick={() => {
                  setMobileMenuOpen(false);
                  handleLogout();
                }}
                className="block w-full text-left py-2 text-red-500 font-medium"
              >
                Logout
              </button>
            ) : (
              <Link
                to="/login"
                onClick={() => setMobileMenuOpen(false)}
                className="block py-2 text-blue-600 font-medium"
              >
                Login
              </Link>
            )}
          </div>
        )}
      </nav>

      {/* BODY CONTENT (Only seen by Guests) */}
      <main className="flex-1 flex flex-col justify-center items-center text-center px-4 sm:px-6 lg:px-8 py-12 sm:py-16">
        <div className="w-full max-w-2xl mx-auto flex flex-col items-center">
          <h2 className="text-3xl sm:text-4xl md:text-5xl font-bold text-gray-800 mb-4 leading-tight">
            Welcome to OneFixAL
          </h2>

          {/* Note: Remove this banner once you're done testing Tailwind */}
          <div className="bg-blue-500 text-white text-sm sm:text-base px-4 py-2.5 sm:p-4 rounded-md mb-5">
            Tailwind Works!
          </div>

          <p className="text-base sm:text-lg text-gray-600 mb-8 leading-relaxed">
            Fast and easy platform to connect clients with professional technicians.
            Book a technician, manage appointments, and receive instant updates.
          </p>

          <Link
            to="/login"
            className="w-full sm:w-auto bg-blue-600 text-white px-8 py-3.5 rounded-lg font-medium hover:bg-blue-700 transition-colors shadow-sm"
          >
            Get Started
          </Link>
        </div>
      </main>

      {/* FOOTER */}
      <footer className="bg-white shadow-inner py-4 px-4 text-center text-xs sm:text-sm text-gray-500">
        © {new Date().getFullYear()} OneFixAL – All rights reserved.
      </footer>
    </div>
  );
}
