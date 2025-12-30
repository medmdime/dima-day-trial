import { useState } from "react";
import { useQuery, useMutation } from "convex/react";
import { api } from "../../convex/_generated/api";
import { toast } from "sonner";
import { Id } from "../../convex/_generated/dataModel";

interface Guest {
  _id: Id<"guests">;
  firstName: string;
  lastName: string;
  gender: string;
  description: string;
  visited: boolean;
  visitedAt?: number;
}

export function UserView() {
  const [searchQuery, setSearchQuery] = useState("");
  const guests = useQuery(api.guests.search, { query: searchQuery }) || [];
  const markVisited = useMutation(api.guests.markVisited);
  const unmarkVisited = useMutation(api.guests.unmarkVisited);

  const handleVisitToggle = async (guest: Guest) => {
    if (guest.visited) {
      // Show confirmation dialog for unchecking
      const visitDate = guest.visitedAt ? new Date(guest.visitedAt).toLocaleString('fr-FR') : "heure inconnue";
      const confirmed = confirm(
        `Vous avez précédemment marqué cet invité comme présent le ${visitDate}. Êtes-vous sûr de vouloir décocher ?`
      );
      
      if (confirmed) {
        try {
          await unmarkVisited({ guestId: guest._id });
          toast.success(`${guest.firstName} ${guest.lastName} marqué comme non présent`);
        } catch (error) {
          toast.error("Échec de la désinscription de l'invité");
        }
      }
    } else {
      try {
        await markVisited({ guestId: guest._id });
        toast.success(`${guest.firstName} ${guest.lastName} enregistré avec succès`);
      } catch (error) {
        toast.error("Échec de l'enregistrement de l'invité");
      }
    }
  };

  const visitedCount = guests.filter(g => g.visited).length;

  return (
    <div className="space-y-4 sm:space-y-6">
      <div className="bg-white rounded-lg shadow-sm border p-4 sm:p-6">
        <div className="mb-4 sm:mb-6">
          <h2 className="text-xl sm:text-2xl font-bold text-gray-900">Enregistrement des Invités</h2>
          <p className="text-sm sm:text-base text-gray-600 mt-1">
            {guests.length} invités trouvés • {visitedCount} enregistrés
          </p>
        </div>
        
        <div className="relative">
          <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
            <svg className="h-5 w-5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
            </svg>
          </div>
          <input
            type="text"
            placeholder="Rechercher des invités par nom, genre ou description..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-10 pr-4 py-3 sm:py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none text-base sm:text-lg"
          />
        </div>
      </div>

      <div className="bg-white rounded-lg shadow-sm border overflow-hidden">
        {guests.length > 0 ? (
          <div className="divide-y divide-gray-200">
            {guests.map((guest) => (
              <div key={guest._id} className="p-4 sm:p-6 hover:bg-gray-50 transition-colors">
                <div className="flex items-start gap-4">
                  <div className="flex-1 min-w-0">
                    <h3 className="text-lg sm:text-lg font-semibold text-gray-900 mb-2">
                      {guest.firstName} {guest.lastName}
                    </h3>
                    
                    <div className="space-y-1 text-sm text-gray-600">
                      {guest.gender && (
                        <div className="flex items-center">
                          <span className="font-medium">Genre :</span>
                          <span className="ml-1">{guest.gender}</span>
                        </div>
                      )}
                      {guest.visited && guest.visitedAt && (
                        <div className="flex items-center text-green-600">
                          <span className="font-medium">Enregistré le :</span>
                          <span className="ml-1">{new Date(guest.visitedAt).toLocaleString('fr-FR')}</span>
                        </div>
                      )}
                    </div>
                    
                    {guest.description && (
                      <p className="mt-2 text-sm sm:text-base text-gray-700">{guest.description}</p>
                    )}
                  </div>
                  
                  <div className="flex-shrink-0">
                    <label className="flex flex-col items-center cursor-pointer">
                      <input
                        type="checkbox"
                        checked={guest.visited}
                        onChange={() => handleVisitToggle(guest)}
                        className="h-6 w-6 sm:h-5 sm:w-5 text-blue-600 border-gray-300 rounded focus:ring-blue-500 focus:ring-2 mb-1"
                      />
                      <span className="text-xs sm:text-sm font-medium text-gray-700 text-center">
                        {guest.visited ? "Enregistré" : "Enregistrer"}
                      </span>
                    </label>
                  </div>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="text-center py-12 px-4">
            <svg className="mx-auto h-12 w-12 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
            </svg>
            <p className="mt-4 text-gray-500 text-sm sm:text-base">
              {searchQuery ? "Aucun invité trouvé correspondant à votre recherche." : "Aucun invité disponible."}
            </p>
            {searchQuery && (
              <p className="text-xs sm:text-sm text-gray-400 mt-1">
                Essayez de rechercher avec des mots-clés différents ou vérifiez l'orthographe.
              </p>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
