
"use client";

import { useEffect, useState, type ChangeEvent, type FormEvent } from "react";
import {
  UserRound,
  Mail,
  Phone,
  MapPin,
  Camera,
  Save,
  ShieldCheck,
  CalendarDays,
  LoaderCircle,
  CheckCircle2,
  AlertCircle,
} from "lucide-react";

import {
  getMyProfile,
  updateMyProfile,
  type User,
} from "@/services/user.service";

export default function ProfilePage() {
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    phone: "",
    address: "",
  });

  const [profile, setProfile] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  // ==========================================
  // LOAD PROFILE
  // ==========================================

  useEffect(() => {
    let isMounted = true;

    const loadProfile = async () => {
      try {
        const response = await getMyProfile();

        if (!isMounted) return;

        const user = response.data;

        setProfile(user);

        setFormData({
          name: user.name || "",
          email: user.email || "",
          phone: user.phone || "",
          address: user.address || "",
        });
      } catch (err: unknown) {
        if (!isMounted) return;

        setError(
          err instanceof Error
            ? err.message
            : "Failed to load profile information."
        );
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    };

    void loadProfile();

    return () => {
      isMounted = false;
    };
  }, []);

  // ==========================================
  // HANDLE INPUT
  // ==========================================

  const handleChange = (
    event: ChangeEvent<HTMLInputElement>
  ) => {
    const { name, value } = event.target;

    setFormData((previous) => ({
      ...previous,
      [name]: value,
    }));

    setSuccess("");
    setError("");
  };

  // ==========================================
  // UPDATE PROFILE
  // ==========================================

  const handleSubmit = async (
    event: FormEvent<HTMLFormElement>
  ) => {
    event.preventDefault();

    setError("");
    setSuccess("");

    if (formData.name.trim().length < 2) {
      setError("Name must contain at least 2 characters.");
      return;
    }

    setSaving(true);

    try {
      const response = await updateMyProfile({
        name: formData.name.trim(),
        phone: formData.phone.trim(),
        address: formData.address.trim(),
      });

      const updatedUser = response.data;

      setProfile(updatedUser);

      setFormData({
        name: updatedUser.name || "",
        email: updatedUser.email || "",
        phone: updatedUser.phone || "",
        address: updatedUser.address || "",
      });

      setSuccess("Your profile has been updated successfully.");
    } catch (err: unknown) {
      setError(
        err instanceof Error
          ? err.message
          : "Failed to update profile. Please try again."
      );
    } finally {
      setSaving(false);
    }
  };

  // ==========================================
  // ACCOUNT TYPE
  // ==========================================

  const accountType =
    profile?.role === "admin"
      ? "Administrator"
      : profile?.role === "seller"
        ? "Seller"
        : "Customer";

  const memberSince = profile?.createdAt
    ? new Date(profile.createdAt).toLocaleDateString("en-US", {
        month: "long",
        year: "numeric",
      })
    : "Information unavailable";

  // ==========================================
  // LOADING STATE
  // ==========================================

  if (loading) {
    return (
      <div className="flex min-h-[400px] items-center justify-center">
        <div className="text-center">
          <LoaderCircle
            size={36}
            className="mx-auto animate-spin text-[#ea580c]"
          />
          <p className="mt-4 text-sm text-[#9b8a7e]">
            Loading your profile...
          </p>
        </div>
      </div>
    );
  }

  // ==========================================
  // PAGE
  // ==========================================

  return (
    <div className="mx-auto max-w-5xl space-y-8">
      {/* Page Heading */}
      <section>
        <p className="text-sm font-semibold uppercase tracking-wider text-[#ea580c]">
          Account Settings
        </p>

        <h1 className="mt-2 text-2xl font-bold text-[#442719] sm:text-3xl">
          My Profile
        </h1>

        <p className="mt-2 text-sm text-[#9b8a7e]">
          Manage your personal information and account details.
        </p>
      </section>

      {/* Profile Header */}
      <section className="overflow-hidden rounded-2xl border border-[#eee4da] bg-white">
        <div className="h-32 bg-gradient-to-r from-[#442719] to-[#8b4a27]" />

        <div className="px-6 pb-6">
          <div className="-mt-12 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
            <div className="flex items-end gap-4">
              <div className="relative flex h-24 w-24 items-center justify-center overflow-hidden rounded-2xl border-4 border-white bg-[#fff0e5] text-[#ea580c] shadow-md">
                {profile?.image ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={profile.image}
                    alt="Profile"
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <UserRound size={42} />
                )}

                <button
                  type="button"
                  aria-label="Change profile photo"
                  disabled
                  title="Profile photo upload is not available yet"
                  className="absolute bottom-1 right-1 rounded-full bg-[#ea580c] p-2 text-white shadow-md opacity-70"
                >
                  <Camera size={15} />
                </button>
              </div>

              <div className="pb-1">
                <h2 className="text-xl font-bold text-[#442719]">
                  {profile?.name || "My Account"}
                </h2>

                <p className="text-sm text-[#9b8a7e]">
                  BazarLoop {accountType}
                </p>
              </div>
            </div>

            <div className="inline-flex items-center gap-2 self-start rounded-full bg-green-50 px-4 py-2 text-xs font-semibold text-green-700 sm:self-auto">
              <ShieldCheck size={16} />
              Account Profile
            </div>
          </div>
        </div>
      </section>

      {/* Profile Form */}
      <section className="rounded-2xl border border-[#eee4da] bg-white p-6 sm:p-8">
        <div className="mb-7 flex items-center gap-3">
          <div className="rounded-xl bg-[#fff0e5] p-3 text-[#ea580c]">
            <UserRound size={22} />
          </div>

          <div>
            <h2 className="text-lg font-bold text-[#442719]">
              Personal Information
            </h2>

            <p className="text-sm text-[#9b8a7e]">
              Update your personal details.
            </p>
          </div>
        </div>

        {/* Error Message */}
        {error && (
          <div className="mb-6 flex items-start gap-3 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
            <AlertCircle size={19} className="mt-0.5 shrink-0" />
            <p>{error}</p>
          </div>
        )}

        {/* Success Message */}
        {success && (
          <div className="mb-6 flex items-start gap-3 rounded-xl border border-green-200 bg-green-50 p-4 text-sm text-green-700">
            <CheckCircle2 size={19} className="mt-0.5 shrink-0" />
            <p>{success}</p>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="grid gap-5 sm:grid-cols-2">
            {/* Full Name */}
            <div>
              <label
                htmlFor="name"
                className="mb-2 block text-sm font-semibold text-[#442719]"
              >
                Full Name
              </label>

              <div className="flex items-center gap-3 rounded-xl border border-[#eee4da] px-4 py-3 focus-within:border-[#ea580c]">
                <UserRound size={18} className="text-[#a18d7e]" />

                <input
                  id="name"
                  name="name"
                  type="text"
                  required
                  minLength={2}
                  maxLength={100}
                  value={formData.name}
                  onChange={handleChange}
                  placeholder="Enter your full name"
                  className="w-full bg-transparent text-sm text-[#442719] outline-none"
                />
              </div>
            </div>

            {/* Email */}
            <div>
              <label
                htmlFor="email"
                className="mb-2 block text-sm font-semibold text-[#442719]"
              >
                Email Address
              </label>

              <div className="flex items-center gap-3 rounded-xl border border-[#eee4da] bg-[#faf7f2] px-4 py-3">
                <Mail size={18} className="text-[#a18d7e]" />

                <input
                  id="email"
                  name="email"
                  type="email"
                  value={formData.email}
                  readOnly
                  className="w-full cursor-not-allowed bg-transparent text-sm text-[#9b8a7e] outline-none"
                />
              </div>

              <p className="mt-2 text-xs text-[#9b8a7e]">
                Email address cannot be changed here.
              </p>
            </div>

            {/* Phone */}
            <div>
              <label
                htmlFor="phone"
                className="mb-2 block text-sm font-semibold text-[#442719]"
              >
                Phone Number
              </label>

              <div className="flex items-center gap-3 rounded-xl border border-[#eee4da] px-4 py-3 focus-within:border-[#ea580c]">
                <Phone size={18} className="text-[#a18d7e]" />

                <input
                  id="phone"
                  name="phone"
                  type="tel"
                  maxLength={30}
                  value={formData.phone}
                  onChange={handleChange}
                  placeholder="Enter your phone number"
                  className="w-full bg-transparent text-sm text-[#442719] outline-none"
                />
              </div>
            </div>

            {/* Address */}
            <div>
              <label
                htmlFor="address"
                className="mb-2 block text-sm font-semibold text-[#442719]"
              >
                Address
              </label>

              <div className="flex items-center gap-3 rounded-xl border border-[#eee4da] px-4 py-3 focus-within:border-[#ea580c]">
                <MapPin size={18} className="text-[#a18d7e]" />

                <input
                  id="address"
                  name="address"
                  type="text"
                  maxLength={300}
                  value={formData.address}
                  onChange={handleChange}
                  placeholder="Enter your delivery address"
                  className="w-full bg-transparent text-sm text-[#442719] outline-none"
                />
              </div>

              <p className="mt-2 text-xs text-[#9b8a7e]">
                This address will be used automatically during checkout.
              </p>
            </div>
          </div>

          {/* Account Information */}
          <div className="border-t border-[#eee4da] pt-6">
            <h3 className="mb-4 font-bold text-[#442719]">
              Account Information
            </h3>

            <div className="grid gap-4 sm:grid-cols-2">
              <div className="flex items-center gap-3 rounded-xl bg-[#faf7f2] p-4">
                <CalendarDays size={20} className="text-[#ea580c]" />

                <div>
                  <p className="text-xs text-[#9b8a7e]">
                    Member Since
                  </p>

                  <p className="mt-1 text-sm font-semibold text-[#442719]">
                    {memberSince}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-3 rounded-xl bg-[#faf7f2] p-4">
                <ShieldCheck size={20} className="text-green-600" />

                <div>
                  <p className="text-xs text-[#9b8a7e]">
                    Account Type
                  </p>

                  <p className="mt-1 text-sm font-semibold text-[#442719]">
                    {accountType}
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Save Button */}
          <div className="flex justify-end border-t border-[#eee4da] pt-6">
            <button
              type="submit"
              disabled={saving}
              className="inline-flex items-center gap-2 rounded-xl bg-[#ea580c] px-6 py-3 text-sm font-semibold text-white transition hover:bg-orange-700 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {saving ? (
                <>
                  <LoaderCircle size={18} className="animate-spin" />
                  Saving...
                </>
              ) : (
                <>
                  <Save size={18} />
                  Save Changes
                </>
              )}
            </button>
          </div>
        </form>
      </section>

      {/* Security Information */}
      <section className="flex items-start gap-3 rounded-2xl border border-green-100 bg-green-50 p-5">
        <ShieldCheck
          size={22}
          className="mt-0.5 shrink-0 text-green-600"
        />

        <div>
          <h3 className="font-semibold text-[#315b3b]">
            Your Account Security
          </h3>

          <p className="mt-1 text-sm leading-6 text-green-800/80">
            Keep your account information up to date. Never
            share your password with anyone.
          </p>
        </div>
      </section>
    </div>
  );
}
