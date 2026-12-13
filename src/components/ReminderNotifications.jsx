import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { supabase } from "../lib/supabase";

// Display personal event reminders and due notifications.
export default function ReminderNotifications({ user }) {
  const [reminders, setReminders] = useState([]);
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [now, setNow] = useState(Date.now());

  // Retrieve reminders and refresh them periodically.
  useEffect(() => {
    if (!user?.id) return;

    let active = true;

    async function loadReminders() {
      const { data, error } = await supabase
        .from("event_reminders")
        .select(`
          id,
          event_id,
          offset_minutes,
          remind_at,
          events(title, starts_at, status),
          registrations(status)
        `)
        .eq("user_id", user.id)
        .order("remind_at", { ascending: true });

      if (!active) return;

      if (error) {
        setError("Unable to load reminders.");
        setReminders([]);
      } else {
        setError("");

        // Display reminders for active registrations.
        setReminders(
          (data || []).filter(
            (reminder) =>
              reminder.registrations?.status === "confirmed" &&
              reminder.events?.status === "published"
          )
        );
      }

      setNow(Date.now());
      setLoading(false);
    }

    loadReminders();

    const interval = setInterval(loadReminders, 15000);

    window.addEventListener("focus", loadReminders);

    return () => {
      active = false;
      clearInterval(interval);
      window.removeEventListener("focus", loadReminders);
    };
  }, [user?.id]);

  // Refresh reminder timing while the application is open.
  useEffect(() => {
    const interval = setInterval(() => {
      setNow(Date.now());
    }, 1000);

    return () => clearInterval(interval);
  }, []);

  // Identify reminders that are currently due.
  function isDue(reminder) {
    return (
      new Date(reminder.remind_at).getTime() <= now &&
      new Date(reminder.events?.starts_at).getTime() > now
    );
  }

  const dueCount = reminders.filter(isDue).length;

  // Format the selected reminder interval.
  function formatOffset(minutes) {
    if (minutes === 60) return "1 hour before";
    if (minutes === 1440) return "1 day before";
    if (minutes === 4320) return "3 days before";
    return `${minutes} minutes before`;
  }

  // Format reminder dates in the user's local time.
  function formatDate(value) {
    return new Date(value).toLocaleString("en-CA", {
      dateStyle: "medium",
      timeStyle: "short",
    });
  }

  if (!user) return null;

  return (
    <div className="relative">
      {/* Notification bell and due reminder badge */}
      <button
        type="button"
        aria-label={`Reminders, ${dueCount} due`}
        aria-expanded={open}
        title="Event Reminders"
        onClick={() => setOpen(!open)}
        className="relative flex items-center justify-center rounded-full p-2 text-slate-300 transition-colors hover:bg-white/10 hover:text-emerald-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-300"
      >
        <svg
          xmlns="http://www.w3.org/2000/svg"
          width="22"
          height="22"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9" />
          <path d="M10.3 21a1.94 1.94 0 0 0 3.4 0" />
        </svg>

        {dueCount > 0 && (
          <span
            aria-live="polite"
            className="absolute -right-1 -top-1 flex min-h-5 min-w-5 items-center justify-center rounded-full bg-orange-500 px-1 text-xs font-bold text-white"
          >
            {dueCount > 99 ? "99+" : dueCount}
          </span>
        )}
      </button>

      {/* Reminder notification panel */}
      {open && (
        <div className="absolute right-0 top-full z-50 mt-3 w-80 max-w-[85vw] overflow-hidden rounded-xl border border-slate-200 bg-white shadow-xl">
          <div className="flex items-center justify-between bg-[#102A2A] px-4 py-4">
            <div>
              <h3 className="font-bold text-emerald-300">
                Event Reminders
              </h3>

              <p className="mt-1 text-xs text-slate-300">
                {dueCount} due · {reminders.length} saved
              </p>
            </div>

            <button
              type="button"
              aria-label="Close reminders"
              onClick={() => setOpen(false)}
              className="rounded-full px-3 py-1 text-xl text-white hover:bg-white/10"
            >
              ×
            </button>
          </div>

          <div className="max-h-96 overflow-y-auto p-3">
            {loading ? (
              <p className="p-4 text-center text-sm text-slate-500">
                Loading reminders...
              </p>
            ) : error ? (
              <p role="alert" className="p-4 text-sm text-red-600">
                {error}
              </p>
            ) : reminders.length === 0 ? (
              <div className="p-5 text-center">
                <div className="mb-2 text-3xl">🔔</div>

                <p className="font-semibold text-slate-700">
                  No reminders yet
                </p>

                <p className="mt-2 text-xs text-slate-500">
                  Register for an event and set a reminder.
                </p>
              </div>
            ) : (
              reminders.map((reminder) => {
                const due = isDue(reminder);

                const past =
                  new Date(
                    reminder.events?.starts_at
                  ).getTime() <= now;

                return (
                  <Link
                    key={reminder.id}
                    to={`/events/${reminder.event_id}`}
                    onClick={() => setOpen(false)}
                    className={`mb-2 block rounded-lg border p-3 transition-colors hover:bg-emerald-50 ${
                      due
                        ? "border-orange-300 bg-orange-50"
                        : "border-slate-200 bg-slate-50"
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <h4 className="text-sm font-bold text-slate-800">
                        {reminder.events?.title || "Campus Event"}
                      </h4>

                      <span
                        className={`rounded-full px-2 py-1 text-xs font-semibold ${
                          due
                            ? "bg-orange-100 text-orange-700"
                            : past
                            ? "bg-slate-200 text-slate-600"
                            : "bg-emerald-100 text-emerald-700"
                        }`}
                      >
                        {past
                          ? "Past event"
                          : due
                          ? "Due now"
                          : "Scheduled"}
                      </span>
                    </div>

                    <p className="mt-2 text-xs text-slate-600">
                      {formatOffset(reminder.offset_minutes)}
                    </p>

                    <p className="mt-1 text-xs text-slate-500">
                      Reminder: {formatDate(reminder.remind_at)}
                    </p>

                    <p className="mt-2 text-xs font-semibold text-emerald-800">
                      View event →
                    </p>
                  </Link>
                );
              })
            )}
          </div>

          <div className="border-t border-slate-200 p-3 text-center">
            <Link
              to="/my-events"
              onClick={() => setOpen(false)}
              className="text-sm font-semibold text-emerald-800 hover:underline"
            >
              View My Events
            </Link>
          </div>
        </div>
      )}
    </div>
  );
}