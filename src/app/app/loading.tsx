import { LoadingState } from "@/components/app/app-states";

export default function AppLoading() {
  return (
    <main className="px-4 py-8 sm:px-6 lg:px-8">
      <LoadingState title="Loading your workout" />
    </main>
  );
}
