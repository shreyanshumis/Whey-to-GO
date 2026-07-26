type ReminderPreference = {
  email_opt_in: boolean;
  enabled: boolean;
  last_reminded_on: string | null;
  reminder_days: number[];
  reminder_time: string;
  timezone: string;
  user_id: string;
};

type CompletedSession = {
  completed_local_date: string | null;
  user_id: string;
};

type AuthUser = {
  email?: string;
  id: string;
};

type ReminderCandidate = {
  email: string;
  localDate: string;
  preference: ReminderPreference;
};

declare const Deno: {
  env: {
    get(name: string): string | undefined;
  };
  serve(handler: (request: Request) => Promise<Response> | Response): void;
};

const supabaseUrl = Deno.env.get("SUPABASE_URL") ?? "";
const serviceRoleKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? "";
const resendApiKey = Deno.env.get("RESEND_API_KEY") ?? "";
const emailFrom = Deno.env.get("EMAIL_FROM") ?? "";
const siteUrl = Deno.env.get("SITE_URL") ?? "";
const functionSecret = Deno.env.get("REMINDERS_FUNCTION_SECRET") ?? "";
const dryRun = (Deno.env.get("REMINDERS_DRY_RUN") ?? "false").toLowerCase() === "true";
const windowMinutes = Number(Deno.env.get("REMINDER_WINDOW_MINUTES") ?? "15");

function jsonResponse(body: Record<string, unknown>, status = 200): Response {
  return new Response(JSON.stringify(body), {
    headers: { "content-type": "application/json" },
    status
  });
}

function getLocalParts(date: Date, timeZone: string): { date: string; minutes: number; weekday: number } | null {
  try {
    const parts = new Intl.DateTimeFormat("en-US", {
      day: "2-digit",
      hour: "2-digit",
      hour12: false,
      minute: "2-digit",
      month: "2-digit",
      timeZone,
      weekday: "short",
      year: "numeric"
    }).formatToParts(date);
    const year = parts.find((part) => part.type === "year")?.value;
    const month = parts.find((part) => part.type === "month")?.value;
    const day = parts.find((part) => part.type === "day")?.value;
    const hour = Number(parts.find((part) => part.type === "hour")?.value ?? "0");
    const minute = Number(parts.find((part) => part.type === "minute")?.value ?? "0");
    const weekdayName = parts.find((part) => part.type === "weekday")?.value ?? "";
    const weekday = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].indexOf(weekdayName);

    if (!year || !month || !day || weekday === -1) {
      return null;
    }

    return {
      date: `${year}-${month}-${day}`,
      minutes: hour * 60 + minute,
      weekday
    };
  } catch {
    return null;
  }
}

function parseReminderMinutes(reminderTime: string): number {
  const [hour = "0", minute = "0"] = reminderTime.split(":");
  return Number(hour) * 60 + Number(minute);
}

function isInReminderWindow(currentMinutes: number, targetMinutes: number): boolean {
  const delta = currentMinutes - targetMinutes;
  return delta >= 0 && delta < windowMinutes;
}

async function supabaseFetch(path: string, init?: RequestInit): Promise<Response> {
  return fetch(`${supabaseUrl}${path}`, {
    ...init,
    headers: {
      apikey: serviceRoleKey,
      authorization: `Bearer ${serviceRoleKey}`,
      "content-type": "application/json",
      ...(init?.headers ?? {})
    }
  });
}

async function loadPreferences(): Promise<ReminderPreference[]> {
  const response = await supabaseFetch(
    "/rest/v1/reminder_preferences?select=user_id,enabled,reminder_time,reminder_days,timezone,email_opt_in,last_reminded_on&enabled=eq.true&email_opt_in=eq.true"
  );

  if (!response.ok) {
    console.error("Reminder preference query failed", { status: response.status });
    return [];
  }

  return (await response.json()) as ReminderPreference[];
}

async function loadCompletedSessions(localDates: string[]): Promise<CompletedSession[]> {
  if (localDates.length === 0) {
    return [];
  }

  const dateList = localDates.map((date) => `"${date}"`).join(",");
  const response = await supabaseFetch(`/rest/v1/workout_sessions?select=user_id,completed_local_date&status=eq.completed&completed_local_date=in.(${dateList})`);

  if (!response.ok) {
    console.error("Completed workout query failed", { status: response.status });
    return [];
  }

  return (await response.json()) as CompletedSession[];
}

async function loadAuthEmails(userIds: string[]): Promise<Map<string, string>> {
  const emails = new Map<string, string>();

  for (const userId of userIds) {
    const response = await supabaseFetch(`/auth/v1/admin/users/${userId}`);

    if (!response.ok) {
      console.error("Auth user lookup failed", { status: response.status, userId });
      continue;
    }

    const user = (await response.json()) as AuthUser;

    if (user.email) {
      emails.set(user.id, user.email);
    }
  }

  return emails;
}

function buildEmail(): { html: string; text: string } {
  const settingsUrl = siteUrl ? `${siteUrl.replace(/\/$/, "")}/app/settings/reminders` : "/app/settings/reminders";
  const text = `Your WTG Home Fitness reminder: a short beginner-friendly workout is ready when you are. If today needs to be gentle, a seven-minute low-energy reset counts too.\n\nManage or disable reminders: ${settingsUrl}`;
  const html = `
    <div style="font-family: Arial, sans-serif; color: #1D2A17; line-height: 1.6;">
      <h1 style="margin: 0 0 12px;">WTG Home Fitness</h1>
      <p>A short beginner-friendly workout is ready when you are.</p>
      <p>If today needs to be gentle, a seven-minute low-energy reset counts too.</p>
      <p><a href="${settingsUrl}" style="color: #25301F; font-weight: 700;">Manage or disable reminders</a></p>
    </div>
  `;

  return { html, text };
}

async function sendReminder(candidate: ReminderCandidate): Promise<boolean> {
  if (!resendApiKey || !emailFrom) {
    console.error("Resend configuration is missing. Reminder send skipped.");
    return false;
  }

  const email = buildEmail();
  const response = await fetch("https://api.resend.com/emails", {
    body: JSON.stringify({
      from: emailFrom,
      html: email.html,
      subject: "Your WTG workout reminder",
      text: email.text,
      to: candidate.email
    }),
    headers: {
      authorization: `Bearer ${resendApiKey}`,
      "content-type": "application/json"
    },
    method: "POST"
  });

  if (!response.ok) {
    console.error("Resend email send failed", { status: response.status, userId: candidate.preference.user_id });
    return false;
  }

  return true;
}

async function markReminded(candidate: ReminderCandidate): Promise<void> {
  const response = await supabaseFetch(`/rest/v1/reminder_preferences?user_id=eq.${candidate.preference.user_id}`, {
    body: JSON.stringify({ last_reminded_on: candidate.localDate }),
    headers: { prefer: "return=minimal" },
    method: "PATCH"
  });

  if (!response.ok) {
    console.error("Failed to update last_reminded_on", { status: response.status, userId: candidate.preference.user_id });
  }
}

Deno.serve(async (request) => {
  if (!dryRun && !functionSecret) {
    console.error("Reminder invocation secret is missing.");
    return jsonResponse({ ok: false, message: "Function is not securely configured." }, 200);
  }

  if (functionSecret && request.headers.get("x-wtg-reminder-secret") !== functionSecret) {
    return jsonResponse({ ok: false, message: "Unauthorized." }, 401);
  }

  if (!supabaseUrl || !serviceRoleKey) {
    console.error("Supabase function configuration is missing.");
    return jsonResponse({ ok: false, message: "Function is not configured." }, 200);
  }

  const now = new Date();
  const preferences = await loadPreferences();
  const candidateContexts = preferences
    .map((preference) => {
      const local = getLocalParts(now, preference.timezone);
      return local ? { local, preference } : null;
    })
    .filter((item): item is { local: { date: string; minutes: number; weekday: number }; preference: ReminderPreference } => Boolean(item))
    .filter(({ local, preference }) => {
      return (
        preference.reminder_days.includes(local.weekday) &&
        preference.last_reminded_on !== local.date &&
        isInReminderWindow(local.minutes, parseReminderMinutes(preference.reminder_time))
      );
    });
  const completedSessions = await loadCompletedSessions(Array.from(new Set(candidateContexts.map((candidate) => candidate.local.date))));
  const completedByUserAndDate = new Set(completedSessions.map((session) => `${session.user_id}:${session.completed_local_date}`));
  const unsentContexts = candidateContexts.filter(({ local, preference }) => !completedByUserAndDate.has(`${preference.user_id}:${local.date}`));
  const emailsByUserId = await loadAuthEmails(unsentContexts.map((context) => context.preference.user_id));
  const candidates = unsentContexts
    .map((context): ReminderCandidate | null => {
      const email = emailsByUserId.get(context.preference.user_id);
      return email ? { email, localDate: context.local.date, preference: context.preference } : null;
    })
    .filter((candidate): candidate is ReminderCandidate => Boolean(candidate));
  let sent = 0;

  for (const candidate of candidates) {
    if (dryRun) {
      console.log("Dry-run reminder candidate", { localDate: candidate.localDate, userId: candidate.preference.user_id });
      sent += 1;
      continue;
    }

    const ok = await sendReminder(candidate);

    if (ok) {
      await markReminded(candidate);
      sent += 1;
    }
  }

  return jsonResponse({
    candidates: candidates.length,
    dryRun,
    ok: true,
    sent
  });
});
