import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { api } from "../api";
import { useAuth } from "../context/AuthContext";
import AddaLogo from "../components/AddaLogo";

function BrandPanel() {
  return (
    <section className="hidden flex-col justify-between gap-10 bg-[#123C3A] p-12 text-white lg:flex xl:p-16">
      <AddaLogo className="w-44" />

      <div className="max-w-lg">
        <h2 className="text-5xl font-extrabold leading-tight">
          Make your profile feel like you.
        </h2>

        <p className="mt-4 text-lg text-teal-100">
          Your name, your story, your identity. Keep your Adda profile updated
          and let your friends know more about you.
        </p>
      </div>

      <div className="flex flex-col gap-4">
        <div className="flex items-center gap-4 rounded-3xl bg-white/10 p-5">
          <div className="flex size-14 shrink-0 items-center justify-center rounded-full bg-[#F4B63F] text-2xl font-bold text-[#123C3A]">
            {name?.charAt(0)?.toUpperCase() || "U"}
          </div>

          <div className="min-w-0">
            <p className="text-sm text-teal-100">Your Adda identity</p>
            <h3 className="truncate text-xl font-bold">
              {name || "Your Name"}
            </h3>
          </div>
        </div>

        <div className="flex gap-2">
          <span className="size-2 rounded-full bg-[#F4B63F]" />
          <span className="size-2 rounded-full bg-teal-200" />
          <span className="size-2 rounded-full bg-white/40" />
        </div>
      </div>
    </section>
  );
}

export default function EditProfile() {
  const navigate = useNavigate();

  // Extract user data from AuthContext
  const { setUser, user: me } = useAuth();

  const [name, setName] = useState(me?.name || "");
  const [bio, setBio] = useState(me?.bio || "");

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();

    setError("");
    setSuccess("");

    if (!name.trim()) {
      setError("Name cannot be empty");
      return;
    }

    try {
      setLoading(true);

      // Calling the API to update the profile
      const { data } = await api.put("/user/update-profile", {
        name: name.trim(),
        bio: bio.trim(),
      });

      console.log("Profile updated:", data);

      setUser((prev) => ({
        ...prev,
        name: data?.data?.name.trim(),
        bio: data?.data?.bio.trim(),
      }));

      setSuccess("Profile updated successfully!");
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Something went wrong. Please try again.",
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="grid min-h-screen bg-white lg:grid-cols-2">
      <BrandPanel name={name} />

      <section className="flex items-center justify-center px-6 py-10">
        <div className="w-full max-w-md">
          <div className="mb-10 flex justify-center lg:hidden">
            <AddaLogo className="w-36" />
          </div>

          <div className="mb-8">
            <button
              type="button"
              onClick={() => navigate(-1)}
              className="mb-6 flex items-center gap-2 text-sm font-semibold text-gray-500 transition hover:text-[#123C3A]"
            >
              <span className="text-lg">←</span>
              Back
            </button>

            <h1 className="text-3xl font-bold text-gray-900">
              Edit your profile
            </h1>

            <p className="mt-2 text-gray-600">
              Update your personal information and let people know you better.
            </p>
          </div>

          <div className="mb-8 flex items-center gap-4">
            <div className="flex size-20 shrink-0 items-center justify-center rounded-full bg-[#123C3A] text-3xl font-bold text-white ring-4 ring-teal-50">
              {name?.charAt(0)?.toUpperCase() || "U"}
            </div>

            <div className="min-w-0">
              <h2 className="truncate text-xl font-bold text-gray-900">
                {name || "Your Name"}
              </h2>

              <p className="mt-1 truncate text-sm text-gray-500">{me?.email}</p>

              <span className="mt-2 inline-block rounded-full bg-teal-50 px-3 py-1 text-xs font-semibold text-[#123C3A]">
                Adda Member
              </span>
            </div>
          </div>

          <form onSubmit={handleSubmit} className="flex flex-col gap-5">
            <label className="block text-sm font-medium text-gray-700">
              Full Name
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Enter your name"
                maxLength={60}
                required
                className="mt-2 block w-full rounded-md border border-gray-300 px-4 py-3 text-gray-900 shadow-sm outline-none transition placeholder:text-gray-400 focus:border-[#123C3A] focus:ring-2 focus:ring-[#123C3A]/20 sm:text-sm"
              />
            </label>

            <label className="block text-sm font-medium text-gray-700">
              About
              <textarea
                value={bio}
                onChange={(e) => setBio(e.target.value)}
                placeholder="Tell people something about yourself..."
                maxLength={150}
                rows={4}
                className="mt-2 block w-full resize-none rounded-md border border-gray-300 px-4 py-3 text-gray-900 shadow-sm outline-none transition placeholder:text-gray-400 focus:border-[#123C3A] focus:ring-2 focus:ring-[#123C3A]/20 sm:text-sm"
              />
              <span className="mt-1 block text-right text-xs text-gray-400">
                {bio.length}/150
              </span>
            </label>

            <label className="block text-sm font-medium text-gray-700">
              Email Address
              <input
                type="email"
                value={me?.email || ""}
                disabled
                className="mt-2 block w-full cursor-not-allowed rounded-md border border-gray-200 bg-gray-100 px-4 py-3 text-gray-500 sm:text-sm"
              />
            </label>

            <label className="block text-sm font-medium text-gray-700">
              Phone Number
              <input
                type="text"
                value={me?.phone_no || ""}
                disabled
                className="mt-2 block w-full cursor-not-allowed rounded-md border border-gray-200 bg-gray-100 px-4 py-3 text-gray-500 sm:text-sm"
              />
            </label>

            {error && (
              <p
                role="alert"
                className="rounded-md bg-red-50 p-3 text-sm text-red-600"
              >
                {error}
              </p>
            )}

            {success && (
              <p
                role="status"
                className="rounded-md bg-green-50 p-3 text-sm text-green-700"
              >
                {success}
              </p>
            )}

            <div className="mt-3 flex flex-col gap-3 sm:flex-row">
              <button
                type="button"
                onClick={() => navigate(-1)}
                className="flex-1 rounded-md border border-gray-300 px-4 py-3 font-semibold text-gray-700 transition hover:bg-gray-50"
              >
                Cancel
              </button>

              <button
                type="submit"
                disabled={loading}
                className="flex-1 rounded-md bg-[#123C3A] px-4 py-3 font-semibold text-white transition hover:bg-[#0f2e2d] focus:outline-none focus:ring-2 focus:ring-[#123C3A] focus:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {loading ? "Saving..." : "Save Changes"}
              </button>
            </div>
          </form>

          <p className="mt-8 text-center text-xs text-gray-400">
            Your Adda profile represents you. Keep it updated!
          </p>
        </div>
      </section>
    </main>
  );
}
