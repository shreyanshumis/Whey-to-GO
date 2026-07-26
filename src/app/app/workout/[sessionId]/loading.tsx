import { LoadingState } from "@/components/app/app-states";

export default function WorkoutLoading() {
  return (
    <main className="px-4 py-8 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-7xl">
        <LoadingState title="Loading your guided workout" />
      </div>
    </main>
  );
}
