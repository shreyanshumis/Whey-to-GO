import type { Metadata } from "next";
import { PublicInfoPage } from "@/components/layout/public-info-page";

export const metadata: Metadata = {
  title: "Privacy | WTG Home Fitness"
};

export default function PrivacyPage() {
  return (
    <PublicInfoPage eyebrow="Privacy" title="Your workout data should stay understandable and protected.">
      <section>
        <h2 className="text-2xl font-black text-[var(--ink)]">What WTG collects</h2>
        <p className="mt-3">
          WTG stores account details needed to run the app, including your profile choices, selected program, workout sessions, exercise logs, reminder preferences, and analytics consent setting.
        </p>
      </section>
      <section>
        <h2 className="text-2xl font-black text-[var(--ink)]">What WTG avoids</h2>
        <p className="mt-3">
          WTG does not ask for medical diagnosis details, body measurements, nutrition logs, GPS history, wearable data, or social-feed information.
        </p>
      </section>
      <section>
        <h2 className="text-2xl font-black text-[var(--ink)]">Analytics</h2>
        <p className="mt-3">
          Privacy-aware analytics only run after consent. Product analytics must not include names, emails, private workout notes, body measurements, secrets, or health-sensitive details.
        </p>
      </section>
      <section>
        <h2 className="text-2xl font-black text-[var(--ink)]">Data controls</h2>
        <p className="mt-3">
          Signed-in users can export their account data or request permanent deletion from the data controls page in settings. Deleted data cannot be restored.
        </p>
      </section>
    </PublicInfoPage>
  );
}
