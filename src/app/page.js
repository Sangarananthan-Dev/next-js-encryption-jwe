"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { StudentApi } from "@/lib/api-client";

const initialForm = { name: "", email: "", age: "" };

export default function Home() {
  const [students, setStudents] = useState([]);
  const [form, setForm] = useState(initialForm);
  const [editingId, setEditingId] = useState(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  const title = useMemo(
    () =>
      editingId ? "Update Student (Encrypted)" : "Create Student (Encrypted)",
    [editingId],
  );

  const refreshStudents = useCallback(async () => {
    try {
      setLoading(true);
      setError("");
      const data = await StudentApi.list();
      setStudents(data ?? []);
    } catch (loadError) {
      setError(loadError.message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    refreshStudents();
  }, [refreshStudents]);

  async function onSubmit(event) {
    event.preventDefault();
    try {
      setSubmitting(true);
      setError("");
      setMessage("");
      const payload = {
        name: form.name.trim(),
        email: form.email.trim(),
        age: Number(form.age),
      };
      if (editingId) {
        await StudentApi.update(editingId, payload);
        setMessage("Student updated with encrypted request/response.");
      } else {
        await StudentApi.create(payload);
        setMessage("Student created with encrypted request/response.");
      }
      setForm(initialForm);
      setEditingId(null);
      await refreshStudents();
    } catch (submitError) {
      setError(submitError.message);
    } finally {
      setSubmitting(false);
    }
  }

  function onEdit(student) {
    setEditingId(student.id);
    setForm({
      name: student.name,
      email: student.email,
      age: String(student.age),
    });
    setMessage("");
    setError("");
  }

  async function onDelete(id) {
    try {
      setError("");
      setMessage("");
      await StudentApi.delete(id);
      setMessage("Student deleted.");
      if (editingId === id) {
        setEditingId(null);
        setForm(initialForm);
      }
      await refreshStudents();
    } catch (deleteError) {
      setError(deleteError.message);
    }
  }

  function onReset() {
    setEditingId(null);
    setForm(initialForm);
    setError("");
    setMessage("");
  }

  return (
    <main className="min-h-screen bg-slate-100 p-6 text-slate-900">
      <div className="mx-auto flex w-full max-w-5xl flex-col gap-6">
        <header className="rounded-xl bg-white p-6 shadow-sm">
          <h1 className="text-2xl font-semibold">
            Spring Boot + Next.js JWE Demo
          </h1>
          <p className="mt-2 text-sm text-slate-600">
            All Student API requests and responses use JWE over HTTPS with
            replay checks.
          </p>
        </header>

        <section className="rounded-xl bg-white p-6 shadow-sm">
          <h2 className="text-lg font-semibold">{title}</h2>
          <form className="mt-4 grid gap-3 sm:grid-cols-3" onSubmit={onSubmit}>
            <input
              className="rounded-md border border-slate-300 px-3 py-2"
              placeholder="Name"
              value={form.name}
              onChange={(event) =>
                setForm((prev) => ({ ...prev, name: event.target.value }))
              }
              required
            />
            <input
              className="rounded-md border border-slate-300 px-3 py-2"
              type="email"
              placeholder="Email"
              value={form.email}
              onChange={(event) =>
                setForm((prev) => ({ ...prev, email: event.target.value }))
              }
              required
            />
            <input
              className="rounded-md border border-slate-300 px-3 py-2"
              type="number"
              min="3"
              max="120"
              placeholder="Age"
              value={form.age}
              onChange={(event) =>
                setForm((prev) => ({ ...prev, age: event.target.value }))
              }
              required
            />
            <button
              className="rounded-md bg-slate-900 px-4 py-2 text-white disabled:opacity-60"
              type="submit"
              disabled={submitting}
            >
              {submitting ? "Submitting..." : editingId ? "Update" : "Create"}
            </button>
            <button
              className="rounded-md border border-slate-300 px-4 py-2"
              type="button"
              onClick={onReset}
            >
              Reset
            </button>
            <button
              className="rounded-md border border-slate-300 px-4 py-2"
              type="button"
              onClick={refreshStudents}
            >
              Refresh
            </button>
          </form>
          {error ? <p className="mt-3 text-sm text-red-600">{error}</p> : null}
          {message
            ? <p className="mt-3 text-sm text-emerald-700">{message}</p>
            : null}
        </section>

        <section className="rounded-xl bg-white p-6 shadow-sm">
          <h2 className="text-lg font-semibold">Students</h2>
          {loading
            ? <p className="mt-3 text-sm text-slate-600">
                Loading encrypted data...
              </p>
            : null}
          {!loading && students.length === 0
            ? <p className="mt-3 text-sm text-slate-600">No students yet.</p>
            : null}
          {!loading && students.length > 0
            ? <div className="mt-3 overflow-x-auto">
                <table className="w-full border-collapse text-sm">
                  <thead>
                    <tr className="border-b border-slate-200 text-left">
                      <th className="px-2 py-2">ID</th>
                      <th className="px-2 py-2">Name</th>
                      <th className="px-2 py-2">Email</th>
                      <th className="px-2 py-2">Age</th>
                      <th className="px-2 py-2">Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {students.map((student) => (
                      <tr
                        key={student.id}
                        className="border-b border-slate-100"
                      >
                        <td className="px-2 py-2">{student.id}</td>
                        <td className="px-2 py-2">{student.name}</td>
                        <td className="px-2 py-2">{student.email}</td>
                        <td className="px-2 py-2">{student.age}</td>
                        <td className="px-2 py-2">
                          <div className="flex gap-2">
                            <button
                              className="rounded border border-slate-300 px-3 py-1"
                              type="button"
                              onClick={() => onEdit(student)}
                            >
                              Edit
                            </button>
                            <button
                              className="rounded border border-red-300 px-3 py-1 text-red-600"
                              type="button"
                              onClick={() => onDelete(student.id)}
                            >
                              Delete
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            : null}
        </section>
      </div>
    </main>
  );
}
