"use client";

import { FormEvent, useMemo, useState, useTransition } from "react";
import Link from "next/link";
import type { UserProfile } from "@/lib/actions/user-action";
import {
  createAdminUser,
  deleteAdminUser,
  listAdminUsers,
  updateAdminUser,
  type AdminUserInput,
  type UserListMeta,
} from "@/lib/actions/admin-user-action";

const emptyForm: AdminUserInput = {
  name: "",
  email: "",
  role: "student",
  password: "",
  confirmPassword: "",
};

type FormMode = "create" | "edit";

export default function AdminUsersPanel({
  initialUsers,
  initialMeta,
}: {
  initialUsers: UserProfile[];
  initialMeta: UserListMeta;
}) {
  const [users, setUsers] = useState(initialUsers);
  const [meta, setMeta] = useState(initialMeta);
  const [search, setSearch] = useState("");
  const [form, setForm] = useState<AdminUserInput>(emptyForm);
  const [mode, setMode] = useState<FormMode>("create");
  const [editingId, setEditingId] = useState<string | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<UserProfile | null>(null);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [isPending, startTransition] = useTransition();

  const title = useMemo(
    () => (mode === "create" ? "Create User" : "Edit User"),
    [mode]
  );

  function loadUsers(page = meta.page, nextSearch = search) {
    setError("");
    startTransition(async () => {
      try {
        const result = await listAdminUsers({
          page,
          limit: meta.limit,
          search: nextSearch || undefined,
        });
        setUsers(result.users);
        setMeta(result.meta);
      } catch (loadError) {
        setError(loadError instanceof Error ? loadError.message : "Could not load users");
      }
    });
  }

  function onSearch(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    loadUsers(1, search);
  }

  function validateForm() {
    if (form.name.trim().length < 2) return "Name must be at least 2 characters";
    if (!/^\S+@\S+\.\S+$/.test(form.email)) return "Enter a valid email address";
    if (mode === "create" && (!form.password || form.password.length < 8)) {
      return "Password must be at least 8 characters";
    }
    if (form.password && form.password.length < 8) {
      return "Password must be at least 8 characters";
    }
    if (form.password !== form.confirmPassword) return "Passwords do not match";
    return "";
  }

  function resetForm() {
    setMode("create");
    setEditingId(null);
    setForm(emptyForm);
  }

  function submitForm(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const validationError = validateForm();
    if (validationError) {
      setError(validationError);
      return;
    }

    setError("");
    setNotice("");
    startTransition(async () => {
      const result =
        mode === "edit" && editingId
          ? await updateAdminUser(editingId, form)
          : await createAdminUser(form);

      if (!result.success) {
        setError(result.message);
        return;
      }

      setNotice(result.message || "Saved");
      resetForm();
      loadUsers(mode === "create" ? 1 : meta.page);
    });
  }

  function startEdit(user: UserProfile) {
    setMode("edit");
    setEditingId(user._id);
    setForm({
      name: user.name,
      email: user.email,
      role: user.role,
      password: "",
      confirmPassword: "",
    });
    setError("");
    setNotice("");
  }

  function confirmDelete() {
    if (!deleteTarget) return;
    setError("");
    setNotice("");
    startTransition(async () => {
      const result = await deleteAdminUser(deleteTarget._id);
      if (!result.success) {
        setError(result.message);
        return;
      }
      setNotice(result.message || "Deleted");
      setDeleteTarget(null);
      loadUsers(users.length === 1 && meta.page > 1 ? meta.page - 1 : meta.page);
    });
  }

  return (
    <main className="min-h-screen bg-[#f4f7fb]">
      <header className="border-b border-slate-200 bg-white">
        <nav className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6">
          <Link href="/dashboard" className="text-lg font-black text-slate-950">
            SkillBoost Admin
          </Link>
          <Link href="/dashboard" className="text-sm font-bold text-cyan-700">
            Dashboard
          </Link>
        </nav>
      </header>

      <section className="mx-auto grid max-w-7xl gap-6 px-4 py-6 sm:px-6 lg:grid-cols-[minmax(0,1fr)_360px]">
        <div className="min-w-0">
          <div className="mb-5 flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="text-xs font-black uppercase tracking-[0.18em] text-cyan-700">
                User Management
              </p>
              <h1 className="mt-2 text-2xl font-black text-slate-950">Admin Users</h1>
            </div>
            <form onSubmit={onSearch} className="flex w-full gap-2 sm:w-auto">
              <input
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder="Search name or email"
                className="h-11 min-w-0 flex-1 rounded-lg border border-slate-300 px-3 text-sm outline-none focus:border-cyan-600 sm:w-72"
              />
              <button className="h-11 rounded-lg bg-cyan-700 px-4 text-sm font-bold text-white" type="submit">
                Search
              </button>
            </form>
          </div>

          {error && <div className="mb-4 rounded-lg border border-red-200 bg-red-50 p-3 text-sm font-bold text-red-700">{error}</div>}
          {notice && <div className="mb-4 rounded-lg border border-emerald-200 bg-emerald-50 p-3 text-sm font-bold text-emerald-700">{notice}</div>}

          <div className="overflow-hidden rounded-lg border border-slate-200 bg-white shadow-sm">
            <div className="overflow-x-auto">
              <table className="w-full min-w-[760px] text-left text-sm">
                <thead className="bg-slate-100 text-xs uppercase tracking-wide text-slate-600">
                  <tr>
                    <th className="px-4 py-3">ID</th>
                    <th className="px-4 py-3">Name</th>
                    <th className="px-4 py-3">Email</th>
                    <th className="px-4 py-3">Role</th>
                    <th className="px-4 py-3">Created</th>
                    <th className="px-4 py-3">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {isPending && users.length === 0 ? (
                    <tr><td colSpan={6} className="px-4 py-10 text-center font-semibold text-slate-500">Loading users...</td></tr>
                  ) : users.length === 0 ? (
                    <tr><td colSpan={6} className="px-4 py-10 text-center font-semibold text-slate-500">No users found.</td></tr>
                  ) : (
                    users.map((user) => (
                      <tr key={user._id} className="align-top">
                        <td className="px-4 py-3 font-mono text-xs text-slate-500">{user._id.slice(-8)}</td>
                        <td className="px-4 py-3 font-bold text-slate-950">{user.name}</td>
                        <td className="px-4 py-3 text-slate-600">{user.email}</td>
                        <td className="px-4 py-3"><span className="rounded-md bg-slate-100 px-2 py-1 text-xs font-black uppercase text-slate-700">{user.role}</span></td>
                        <td className="px-4 py-3 text-slate-600">{new Date(user.createdAt).toLocaleDateString()}</td>
                        <td className="px-4 py-3">
                          <div className="flex gap-2">
                            <button onClick={() => startEdit(user)} className="rounded-lg border border-slate-300 px-3 py-2 font-bold text-slate-700">Edit</button>
                            <button onClick={() => setDeleteTarget(user)} className="rounded-lg border border-red-200 px-3 py-2 font-bold text-red-700">Delete</button>
                          </div>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
            <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-200 px-4 py-3 text-sm">
              <span className="font-semibold text-slate-600">
                Page {meta.page} of {meta.totalPages} · {meta.total} users
              </span>
              <div className="flex gap-2">
                <button disabled={meta.page <= 1 || isPending} onClick={() => loadUsers(meta.page - 1)} className="rounded-lg border border-slate-300 px-3 py-2 font-bold disabled:opacity-40">Previous</button>
                <button disabled={meta.page >= meta.totalPages || isPending} onClick={() => loadUsers(meta.page + 1)} className="rounded-lg border border-slate-300 px-3 py-2 font-bold disabled:opacity-40">Next</button>
              </div>
            </div>
          </div>
        </div>

        <aside className="rounded-lg border border-slate-200 bg-white p-5 shadow-sm">
          <h2 className="text-lg font-black text-slate-950">{title}</h2>
          <form onSubmit={submitForm} className="mt-5 space-y-4">
            <label className="block text-sm font-bold text-slate-700">Name<input value={form.name} onChange={(event) => setForm({ ...form, name: event.target.value })} className="mt-1 h-11 w-full rounded-lg border border-slate-300 px-3 outline-none focus:border-cyan-600" /></label>
            <label className="block text-sm font-bold text-slate-700">Email<input value={form.email} onChange={(event) => setForm({ ...form, email: event.target.value })} className="mt-1 h-11 w-full rounded-lg border border-slate-300 px-3 outline-none focus:border-cyan-600" /></label>
            <label className="block text-sm font-bold text-slate-700">Role<select value={form.role} onChange={(event) => setForm({ ...form, role: event.target.value as AdminUserInput["role"] })} className="mt-1 h-11 w-full rounded-lg border border-slate-300 px-3 outline-none focus:border-cyan-600"><option value="student">Student</option><option value="tutor">Tutor</option><option value="admin">Admin</option></select></label>
            <label className="block text-sm font-bold text-slate-700">Password<input type="password" value={form.password} onChange={(event) => setForm({ ...form, password: event.target.value })} placeholder={mode === "edit" ? "Leave blank to keep current" : ""} className="mt-1 h-11 w-full rounded-lg border border-slate-300 px-3 outline-none focus:border-cyan-600" /></label>
            <label className="block text-sm font-bold text-slate-700">Confirm Password<input type="password" value={form.confirmPassword} onChange={(event) => setForm({ ...form, confirmPassword: event.target.value })} className="mt-1 h-11 w-full rounded-lg border border-slate-300 px-3 outline-none focus:border-cyan-600" /></label>
            <div className="flex gap-2">
              <button disabled={isPending} type="submit" className="h-11 flex-1 rounded-lg bg-cyan-700 px-4 text-sm font-black text-white disabled:opacity-60">{mode === "create" ? "Create" : "Save"}</button>
              {mode === "edit" && <button type="button" onClick={resetForm} className="h-11 rounded-lg border border-slate-300 px-4 text-sm font-black text-slate-700">Cancel</button>}
            </div>
          </form>
        </aside>
      </section>

      {deleteTarget && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 px-4">
          <div className="w-full max-w-sm rounded-lg bg-white p-5 shadow-2xl">
            <h2 className="text-lg font-black text-slate-950">Delete User</h2>
            <p className="mt-2 text-sm font-semibold leading-6 text-slate-600">
              Delete {deleteTarget.name}? This action cannot be undone.
            </p>
            <div className="mt-5 flex justify-end gap-2">
              <button onClick={() => setDeleteTarget(null)} className="rounded-lg border border-slate-300 px-4 py-2 font-bold text-slate-700">Cancel</button>
              <button onClick={confirmDelete} disabled={isPending} className="rounded-lg bg-red-600 px-4 py-2 font-bold text-white disabled:opacity-60">Delete</button>
            </div>
          </div>
        </div>
      )}
    </main>
  );
}
