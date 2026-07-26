import type { Metadata } from "next";
import { PublicInfoPage } from "@/components/layout/public-info-page";

export const metadata: Metadata = {
  title: "Contact | WTG Home Fitness"
};

export default function ContactPage() {
  return (
    <PublicInfoPage eyebrow="Contact" title="Need help with WTG?">
      <section>
        <h2 className="text-2xl font-black text-[var(--ink)]">Support placeholder</h2>
        <p className="mt-3">
          A production support inbox should be connected before launch. Until then, this page documents the intended support surface without pretending live support is already configured.
        </p>
      </section>
      <section>
        <h2 className="text-2xl font-black text-[var(--ink)]">Good reasons to contact support</h2>
        <ul className="mt-3 list-disc space-y-2 pl-5">
          <li>Account access or password reset problems.</li>
          <li>Data export or deletion questions.</li>
          <li>Accessibility issues that make the app difficult to use.</li>
          <li>Bug reports for workout saving, reminders, or progress display.</li>
        </ul>
      </section>
      <section>
        <h2 className="text-2xl font-black text-[var(--ink)]">Before production</h2>
        <p className="mt-3">
          Add a monitored support email address, update this page, and include the same address in Resend sender and reply-to configuration where appropriate.
        </p>
      </section>
    </PublicInfoPage>
  );
}
