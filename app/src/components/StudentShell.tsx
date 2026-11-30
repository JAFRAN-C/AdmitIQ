import { Header } from "./Header";

export function StudentShell({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen bg-ground flex flex-col">
      <Header />
      <main className="flex-1 w-full max-w-md mx-auto px-4 py-4 sm:max-w-xl md:max-w-3xl">
        {children}
      </main>
    </div>
  );
}
