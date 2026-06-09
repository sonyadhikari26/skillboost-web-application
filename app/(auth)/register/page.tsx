// src/app/register/page.tsx
"use client";

import Link from "next/link";
import { useState } from "react";

export default function RegisterPage() {
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    password: "",
    role: "student",
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    if (
      !formData.name ||
      !formData.email ||
      !formData.password
    ) {
      alert("Please fill all fields");
      return;
    }

    console.log("Registering user:", formData);

    // Save user data
    localStorage.setItem(
      "registeredUser",
      JSON.stringify(formData)
    );

    alert("Account created successfully!");

    // Clear form after submit
    setFormData({
      name: "",
      email: "",
      password: "",
      role: "student",
    });
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-slate-50 px-4">
      <div className="w-full max-w-md rounded-2xl bg-white p-8 shadow-xl border border-slate-100">
        <div className="text-center mb-8">
          <h2 className="text-3xl font-extrabold text-slate-900 tracking-tight">
            SkillBoost
          </h2>

          <p className="mt-2 text-sm text-slate-600">
            Create your account to start learning or teaching.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-5">
          {/* Student / Tutor Selector */}
          <div>
            <label className="block text-sm font-semibold text-slate-700 mb-2">
              I want to join as a:
            </label>

            <div className="grid grid-cols-2 gap-3">
              <button
                type="button"
                className={`rounded-xl border p-3 text-sm font-medium transition ${
                  formData.role === "student"
                    ? "border-indigo-600 bg-indigo-50 text-indigo-600 ring-2 ring-indigo-100"
                    : "border-slate-200 bg-white text-slate-700 hover:bg-slate-50"
                }`}
                onClick={() =>
                  setFormData({
                    ...formData,
                    role: "student",
                  })
                }
              >
                🎓 Student
              </button>

              <button
                type="button"
                className={`rounded-xl border p-3 text-sm font-medium transition ${
                  formData.role === "tutor"
                    ? "border-indigo-600 bg-indigo-50 text-indigo-600 ring-2 ring-indigo-100"
                    : "border-slate-200 bg-white text-slate-700 hover:bg-slate-50"
                }`}
                onClick={() =>
                  setFormData({
                    ...formData,
                    role: "tutor",
                  })
                }
              >
                👨‍🏫 Tutor
              </button>
            </div>
          </div>

          <div>
            <label className="block text-sm font-semibold text-slate-700 mb-1.5">
              Full Name
            </label>

            <input
              type="text"
              required
              placeholder="John Doe"
              className="w-full rounded-xl border border-slate-200 p-3 text-sm text-slate-900 outline-none transition focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
              value={formData.name}
              onChange={(e) =>
                setFormData({
                  ...formData,
                  name: e.target.value,
                })
              }
            />
          </div>

          <div>
            <label className="block text-sm font-semibold text-slate-700 mb-1.5">
              Email Address
            </label>

            <input
              type="email"
              required
              placeholder="you@example.com"
              className="w-full rounded-xl border border-slate-200 p-3 text-sm text-slate-900 outline-none transition focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
              value={formData.email}
              onChange={(e) =>
                setFormData({
                  ...formData,
                  email: e.target.value,
                })
              }
            />
          </div>

          <div>
            <label className="block text-sm font-semibold text-slate-700 mb-1.5">
              Password
            </label>

            <input
              type="password"
              required
              placeholder="Create a password"
              className="w-full rounded-xl border border-slate-200 p-3 text-sm text-slate-900 outline-none transition focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
              value={formData.password}
              onChange={(e) =>
                setFormData({
                  ...formData,
                  password: e.target.value,
                })
              }
            />
          </div>

          <button
            type="submit"
            className="w-full rounded-xl bg-indigo-600 p-3 text-sm font-semibold text-white transition hover:bg-indigo-700 active:scale-[0.98]"
          >
            Create Account
          </button>
        </form>

        <div className="mt-6 text-center text-sm text-slate-600">
          Already have an account?{" "}
          <Link
            href="/login"
            className="font-semibold text-indigo-600 hover:text-indigo-500 transition"
          >
            Sign in here
          </Link>
        </div>
      </div>
    </div>
  );
}