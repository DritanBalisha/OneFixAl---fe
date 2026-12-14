// MyProfile.tsx
import React, { useEffect, useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { API_URL } from "../api/config.ts";

export default function MyProfile() {
  const [profile, setProfile] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);

  // ── delete account state ──
  const [showDelete, setShowDelete] = useState(false);
  const [deletePassword, setDeletePassword] = useState("");
  const [deleting, setDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState("");

  const navigate = useNavigate();

  const isLoggedIn = Boolean(
    profile || localStorage.getItem("user")
  );

  const clearSession = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    localStorage.removeItem("role");
  };

  const handleLogout = () => {
    clearSession();
    navigate("/");
    window.location.reload();
  };

  useEffect(() => {
    const fetchProfile = async () => {
      const token = localStorage.getItem("token");

      if (!token) {
        navigate("/login");
        return;
      }

      try {
        const res = await fetch(`${API_URL}/me`, {
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
        });

        if (res.ok) {
          const updatedUser = await res.json();

          setProfile(updatedUser);
          localStorage.setItem("user", JSON.stringify(updatedUser));
        } else {
          console.error("Failed to fetch profile");
        }
      } catch (err) {
        console.error("Error fetching profile:", err);
      } finally {
        setLoading(false);
      }
    };

    fetchProfile();
  }, [navigate]);

  const handleSetRole = async (role: string) => {
    const token = localStorage.getItem("token");

    if (!token) {
      navigate("/login");
      return;
    }

    try {
      setSaving(true);

      const res = await fetch(`${API_URL}/set-role`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ role }),
      });

      if (!res.ok) {
        throw new Error("Failed to update role");
      }

      const updatedUser = await res.json();

      setProfile(updatedUser);
      localStorage.setItem("user", JSON.stringify(updatedUser));

      navigate("/myProfile");
    } catch (err) {
      console.error("Error updating role:", err);
      alert("Failed to update role ❌");
    } finally {
      setSaving(false);
    }
  };

  // ── DELETE ACCOUNT ──────────────────────────────────────────────
  const closeDeleteModal = () => {
    if (deleting) return;
    setShowDelete(false);
    setDeletePassword("");
    setDeleteError("");
  };

  const handleDeleteAccount = async (e: React.FormEvent) => {
    e.preventDefault();
    setDeleteError("");

    const token = localStorage.getItem("token");
    if (!token) {
      navigate("/login");
      return;
    }

    if (!deletePassword) {
      setDeleteError("Enter your password to confirm");
      return;
    }

    try {
      setDeleting(true);

      const res = await fetch(`${API_URL}/auth/delete-account`, {
        method: "DELETE",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ password: deletePassword }),
      });

      const data = await res.json().catch(() => ({}));

      if (res.ok) {
        clearSession();
        navigate("/");
        window.location.reload();
      } else {
        setDeleteError(data.error || "Could not delete account");
      }
    } catch (err) {
      setDeleteError("Could not connect to server — please try again");
    } finally {
      setDeleting(false);
    }
  };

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

          {/* Desktop Links */}
          <div className="hidden md:flex items-center space-x-4">

            <Link
              to="/techprofiles"
              className="text-gray-700 hover:text-blue-600"
            >
              Book a Tech
            </Link>

            <Link
              to="/"
              className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700"
            >
              Home
            </Link>

            {isLoggedIn ? (
              <button
                type="button"
                onClick={handleLogout}
                className="text-red-500 font-medium hover:bg-red-50 px-3 py-2 rounded-md transition"
              >
                Logout 🚪
              </button>
            ) : (
              <Link
                to="/login"
                className="text-blue-600 font-medium hover:underline"
              >
                Login
              </Link>
            )}

          </div>

          {/* Mobile Hamburger */}
          <button
            type="button"
            className="md:hidden flex flex-col justify-center items-center w-9 h-9 space-y-1.5 focus:outline-none"
            onClick={() => setMenuOpen((prev) => !prev)}
            aria-label="Toggle menu"
            aria-expanded={menuOpen}
          >
            <span
              className={`block h-0.5 w-6 bg-gray-700 transition-transform duration-300 ${
                menuOpen
                  ? "rotate-45 translate-y-2"
                  : ""
              }`}
            />

            <span
              className={`block h-0.5 w-6 bg-gray-700 transition-opacity duration-300 ${
                menuOpen
                  ? "opacity-0"
                  : ""
              }`}
            />

            <span
              className={`block h-0.5 w-6 bg-gray-700 transition-transform duration-300 ${
                menuOpen
                  ? "-rotate-45 -translate-y-2"
                  : ""
              }`}
            />
          </button>

        </div>

        {/* Mobile Menu */}
        {menuOpen && (
          <div className="md:hidden mt-4 flex flex-col space-y-3 border-t pt-4">

            <Link
              to="/techprofiles"
              className="text-gray-700 hover:text-blue-600 py-1"
              onClick={() => setMenuOpen(false)}
            >
              Book a Tech
            </Link>

            <Link
              to="/myProfile"
              className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 text-center"
              onClick={() => setMenuOpen(false)}
            >
              Profile
            </Link>

            {isLoggedIn ? (
              <button
                type="button"
                onClick={() => {
                  setMenuOpen(false);
                  handleLogout();
                }}
                className="text-red-500 font-medium hover:bg-red-50 px-3 py-2 rounded-md transition text-left"
              >
                Logout 🚪
              </button>
            ) : (
              <Link
                to="/login"
                className="text-blue-600 font-medium hover:underline py-1"
                onClick={() => setMenuOpen(false)}
              >
                Login
              </Link>
            )}

          </div>
        )}
      </nav>

      {/* PAGE CONTENT */}
      <main className="flex-1 flex justify-center px-4 py-8">

        {loading ? (
          <p className="text-gray-500 mt-8">
            Loading profile...
          </p>
        ) : !profile ? (
          <p className="text-gray-500 mt-8">
            No profile found
          </p>
        ) : (
          <div className="w-full max-w-md p-6 border rounded-lg shadow bg-white h-fit">

            <h2 className="text-2xl font-semibold mb-4">
              My Profile
            </h2>

            <p>
              <b>Name:</b>{" "}
              {profile.name || "N/A"}
            </p>

            <p>
              <b>Email:</b>{" "}
              {profile.email || "N/A"}
            </p>

            <p>
              <b>Phone:</b>{" "}
              {profile.phone || "N/A"}
            </p>

            <p>
              <b>Role:</b>{" "}
              {profile.role || "Not set"}
            </p>

            {/* ROLE SELECTION */}
            {!profile.role && (
              <div className="mt-4">

                <p className="mb-2 font-medium">
                  Select your role:
                </p>

                <div className="flex gap-4">

                  <button
                    type="button"
                    onClick={() => handleSetRole("client")}
                    disabled={saving}
                    className="bg-blue-500 text-white px-4 py-2 rounded hover:bg-blue-600 disabled:opacity-50"
                  >
                    Client
                  </button>

                  <button
                    type="button"
                    onClick={() => handleSetRole("technician")}
                    disabled={saving}
                    className="bg-green-500 text-white px-4 py-2 rounded hover:bg-green-600 disabled:opacity-50"
                  >
                    Technician
                  </button>

                </div>

              </div>
            )}

            {/* CLIENT SECTION */}
            {profile.role === "client" && (
              <div className="mt-6 flex flex-col gap-3">

                <button
                  type="button"
                  className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700 transition"
                  onClick={() => navigate("/techprofiles")}
                >
                  🔍 Find a Technician
                </button>

                <button
                  type="button"
                  className="bg-indigo-600 text-white px-4 py-2 rounded hover:bg-indigo-700 transition"
                  onClick={() => navigate("/myBookings")}
                >
                  📋 My Bookings
                </button>

              </div>
            )}

            {/* TECHNICIAN SECTION */}
            {profile.role === "technician" && (
              <div className="mt-6">

                <h3 className="text-lg font-semibold mb-2">
                  Technician Details
                </h3>

                {profile.technicianProfile ? (
                  <>

                    {profile.technicianProfile.profession && (
                      <p>
                        <b>Profession:</b>{" "}
                        {profile.technicianProfile.profession}
                      </p>
                    )}

                    {profile.technicianProfile.bio && (
                      <p>
                        <b>Bio:</b>{" "}
                        {profile.technicianProfile.bio}
                      </p>
                    )}

                    {profile.technicianProfile.profile_picture && (
                      <img
                        src={profile.technicianProfile.profile_picture}
                        alt="Profile"
                        className="w-32 rounded mt-2"
                      />
                    )}

                    {profile.technicianProfile.certificate && (
                      <p className="mt-1">
                        <b>Certificate:</b>{" "}

                        <a
                          href={profile.technicianProfile.certificate}
                          target="_blank"
                          rel="noreferrer"
                          className="text-blue-600 underline"
                        >
                          View
                        </a>
                      </p>
                    )}

                    {profile.technicianProfile.experience && (
                      <p>
                        <b>Experience:</b>{" "}
                        {profile.technicianProfile.experience} years
                      </p>
                    )}

                  </>
                ) : (
                  <p className="text-sm text-gray-400 mb-2">
                    No details yet. Complete your profile to start
                    receiving bookings.
                  </p>
                )}

                {/* TECHNICIAN ACTION BUTTONS */}
                <div className="mt-4 flex flex-col gap-3">

                  <button
                    type="button"
                    className="bg-yellow-500 text-white px-4 py-2 rounded hover:bg-yellow-600 transition"
                    onClick={() => navigate("/profileupdatetech")}
                  >
                    {profile.technicianProfile
                      ? "✏️ Update Profile"
                      : "✏️ Complete Profile"}
                  </button>

                  {profile.technicianProfile && (
                    <button
                      type="button"
                      className="bg-green-600 text-white px-4 py-2 rounded hover:bg-green-700 transition"
                      onClick={() => navigate("/availability")}
                    >
                      🗓️ Manage Availability
                    </button>
                  )}

                  {profile.technicianProfile && (
                    <button
                      type="button"
                      className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700 transition"
                      onClick={() => navigate("/myBookings")}
                    >
                      📋 My Bookings
                    </button>
                  )}

                </div>

              </div>
            )}

            {/* DANGER ZONE — DELETE ACCOUNT */}
            <div className="mt-8 pt-6 border-t border-gray-200">
              <h3 className="text-sm font-semibold text-red-600 mb-1">
                Danger zone
              </h3>
              <p className="text-xs text-gray-500 mb-3">
                Permanently delete your account and data. Active bookings will
                be cancelled. This cannot be undone.
              </p>
              <button
                type="button"
                onClick={() => setShowDelete(true)}
                className="w-full border border-red-300 text-red-600 px-4 py-2 rounded hover:bg-red-50 transition text-sm font-medium"
              >
                🗑️ Delete my account
              </button>
            </div>

          </div>
        )}

      </main>

      {/* DELETE ACCOUNT MODAL */}
      {showDelete && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 px-4"
          onClick={closeDeleteModal}
        >
          <div
            className="bg-white rounded-xl shadow-xl w-full max-w-sm p-6"
            onClick={(e) => e.stopPropagation()}
            role="dialog"
            aria-modal="true"
            aria-labelledby="delete-title"
          >
            <h3 id="delete-title" className="text-lg font-semibold text-gray-900 mb-1">
              Delete your account?
            </h3>
            <p className="text-sm text-gray-500 mb-4">
              This permanently removes your account
              {profile?.role === "technician" ? ", technician profile" : ""} and
              cancels any active bookings. Enter your password to confirm.
            </p>

            {deleteError && (
              <div className="mb-3 bg-red-50 border border-red-200 text-red-700 text-sm rounded-lg px-3 py-2">
                {deleteError}
              </div>
            )}

            <form onSubmit={handleDeleteAccount} className="space-y-3">
              <input
                type="password"
                value={deletePassword}
                onChange={(e) => setDeletePassword(e.target.value)}
                placeholder="Your password"
                autoComplete="current-password"
                autoFocus
                className="w-full border border-gray-200 rounded-lg px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-red-400 focus:border-transparent"
              />

              <div className="flex flex-col-reverse sm:flex-row gap-2">
                <button
                  type="button"
                  onClick={closeDeleteModal}
                  disabled={deleting}
                  className="w-full sm:w-1/2 border border-gray-200 text-gray-700 py-2.5 rounded-lg text-sm font-medium hover:bg-gray-50 disabled:opacity-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={deleting || !deletePassword}
                  className="w-full sm:w-1/2 bg-red-600 text-white py-2.5 rounded-lg text-sm font-semibold hover:bg-red-700 disabled:opacity-50"
                >
                  {deleting ? "Deleting…" : "Delete account"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* FOOTER */}
      <footer className="bg-white shadow-inner py-6 text-center text-gray-500 text-sm">
        © {new Date().getFullYear()} OneFixAL – All rights reserved.
      </footer>

    </div>
  );
}
