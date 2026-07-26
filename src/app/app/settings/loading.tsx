import { LoadingState } from "@/components/app/app-states";

export default function SettingsLoading() {
  return (
    <main className="px-4 py-8 sm:px-6 lg:px-8">
      <LoadingState title="Loading settings" />
    </main>
  );
}
