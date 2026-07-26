import type { Metadata } from "next";
import { PublicInfoPage } from "@/components/layout/public-info-page";

export const metadata: Metadata = {
  title: "Accessibility | WTG Home Fitness"
};

export default function AccessibilityPage() {
  return (
    <PublicInfoPage eyebrow="Accessibility" title="WTG should be usable without perfect conditions.">
      <section>
        <h2 className="text-2xl font-black text-[var(--ink)]">Keyboard and screen-reader support</h2>
        <p className="mt-3">
          Interactive controls are designed for keyboard navigation with visible focus states. Workout timers, exercise figures, charts, navigation, and progress text include screen-reader labels or summaries.
        </p>
      </section>
      <section>
        <h2 className="text-2xl font-black text-[var(--ink)]">Motion preferences</h2>
        <p className="mt-3">
          Exercise illustrations respect reduced-motion preferences by showing static poses instead of continuous movement. The workout remains usable if animations do not run.
        </p>
      </section>
      <section>
        <h2 className="text-2xl font-black text-[var(--ink)]">Readable beginner experience</h2>
        <p className="mt-3">
          WTG avoids color-only feedback, keeps controls large enough for touch where practical, and uses plain language for safety notes, alternatives, and progress.
        </p>
      </section>
      <section>
        <h2 className="text-2xl font-black text-[var(--ink)]">Known limitations</h2>
        <p className="mt-3">
          This project should be manually tested before each deployment on desktop, mobile, keyboard-only navigation, slow connections, and missing environment-variable states.
        </p>
      </section>
    </PublicInfoPage>
  );
}
