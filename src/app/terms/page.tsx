import type { Metadata } from "next";
import { PublicInfoPage } from "@/components/layout/public-info-page";

export const metadata: Metadata = {
  title: "Terms | WTG Home Fitness"
};

export default function TermsPage() {
  return (
    <PublicInfoPage eyebrow="Terms" title="Use WTG as a supportive fitness guide.">
      <section>
        <h2 className="text-2xl font-black text-[var(--ink)]">General fitness information</h2>
        <p className="mt-3">
          WTG provides general beginner fitness information. It is not medical advice, diagnosis, treatment, or a replacement for a qualified professional.
        </p>
      </section>
      <section>
        <h2 className="text-2xl font-black text-[var(--ink)]">Safety first</h2>
        <p className="mt-3">
          Stop if you feel sharp pain, dizziness, chest pain, or unusual shortness of breath. Choose easier alternatives when a movement feels too difficult.
        </p>
      </section>
      <section>
        <h2 className="text-2xl font-black text-[var(--ink)]">Account responsibility</h2>
        <p className="mt-3">
          Keep your sign-in details private. Do not use WTG to upload harmful content, attempt unauthorized access, or interfere with the service.
        </p>
      </section>
      <section>
        <h2 className="text-2xl font-black text-[var(--ink)]">Availability</h2>
        <p className="mt-3">
          WTG is prepared for production deployment, but service availability depends on configured hosting, Supabase, email, analytics, and monitoring providers.
        </p>
      </section>
    </PublicInfoPage>
  );
}
