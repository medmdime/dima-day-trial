import { Authenticated, Unauthenticated, useQuery } from "convex/react";
import { api } from "../convex/_generated/api";
import { SignInForm } from "./SignInForm";
import { SignOutButton } from "./SignOutButton";
import { Toaster } from "sonner";
import { useState } from "react";
import { AdminView } from "./components/AdminView";
import { UserView } from "./components/UserView";

export default function App() {
  const [currentView, setCurrentView] = useState<"admin" | "user">("user");

  return (
    <div className="min-h-screen flex flex-col bg-gray-50">
      <header className="sticky top-0 z-10 bg-white/95 backdrop-blur-sm border-b shadow-sm">
        <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8">
          <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center py-3 sm:py-0 sm:h-16">
            <div className="flex items-center justify-between mb-3 sm:mb-0">
              <h1 className="text-lg sm:text-xl font-bold text-gray-900">Gestionnaire d'Invités</h1>
              <div className="sm:hidden">
                <SignOutButton />
              </div>
            </div>
            <Authenticated>
              <nav className="flex space-x-2 sm:space-x-4">
                <button
                  onClick={() => setCurrentView("user")}
                  className={`flex-1 sm:flex-none px-3 py-2 rounded-md text-sm font-medium transition-colors ${
                    currentView === "user"
                      ? "bg-blue-100 text-blue-700"
                      : "text-gray-600 hover:text-gray-900 hover:bg-gray-100"
                  }`}
                >
                  Enregistrement
                </button>
                <button
                  onClick={() => setCurrentView("admin")}
                  className={`flex-1 sm:flex-none px-3 py-2 rounded-md text-sm font-medium transition-colors ${
                    currentView === "admin"
                      ? "bg-blue-100 text-blue-700"
                      : "text-gray-600 hover:text-gray-900 hover:bg-gray-100"
                  }`}
                >
                  Administration
                </button>
              </nav>
            </Authenticated>
            <div className="hidden sm:block">
              <SignOutButton />
            </div>
          </div>
        </div>
      </header>

      <main className="flex-1">
        <Content currentView={currentView} />
      </main>
      
      <Toaster position="top-right" />
    </div>
  );
}

function Content({ currentView }: { currentView: "admin" | "user" }) {
  const loggedInUser = useQuery(api.auth.loggedInUser);

  if (loggedInUser === undefined) {
    return (
      <div className="flex justify-center items-center min-h-96">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 py-4 sm:py-8">
      <Authenticated>
        {currentView === "admin" ? <AdminView /> : <UserView />}
      </Authenticated>
      
      <Unauthenticated>
        <div className="max-w-md mx-auto">
          <div className="text-center mb-8">
            <h2 className="text-2xl sm:text-3xl font-bold text-gray-900 mb-4">Bienvenue</h2>
            <p className="text-gray-600">Connectez-vous pour accéder au système de gestion des invités</p>
          </div>
          <SignInForm />
        </div>
      </Unauthenticated>
    </div>
  );
}
