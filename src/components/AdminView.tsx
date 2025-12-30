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

export function AdminView() {
  const guests = useQuery(api.guests.list) || [];
  const createGuest = useMutation(api.guests.create);
  const updateGuest = useMutation(api.guests.update);
  const removeGuest = useMutation(api.guests.remove);

  const [isAddingGuest, setIsAddingGuest] = useState(false);
  const [editingGuest, setEditingGuest] = useState<Guest | null>(null);
  const [formData, setFormData] = useState({
    firstName: "",
    lastName: "",
    gender: "",
    description: "",
  });

  const resetForm = () => {
    setFormData({ firstName: "", lastName: "", gender: "", description: "" });
    setIsAddingGuest(false);
    setEditingGuest(null);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!formData.firstName.trim() || !formData.lastName.trim()) {
      toast.error("Le prénom et le nom de famille sont requis");
      return;
    }

    try {
      if (editingGuest) {
        await updateGuest({
          id: editingGuest._id,
          ...formData,
        });
        toast.success("Invité mis à jour avec succès");
      } else {
        await createGuest(formData);
        toast.success("Invité ajouté avec succès");
      }
      resetForm();
    } catch (error) {
      toast.error("Échec de l'enregistrement de l'invité");
    }
  };

  const handleEdit = (guest: Guest) => {
    setEditingGuest(guest);
    setFormData({
      firstName: guest.firstName,
      lastName: guest.lastName,
      gender: guest.gender,
      description: guest.description,
    });
    setIsAddingGuest(true);
  };

  const handleDelete = async (guest: Guest) => {
    if (confirm(`Êtes-vous sûr de vouloir supprimer ${guest.firstName} ${guest.lastName} ?`)) {
      try {
        await removeGuest({ id: guest._id });
        toast.success("Invité supprimé avec succès");
      } catch (error) {
        toast.error("Échec de la suppression de l'invité");
      }
    }
  };

  const visitedCount = guests.filter(g => g.visited).length;

  return (
    <div className="space-y-4 sm:space-y-6">
      <div className="bg-white rounded-lg shadow-sm border p-4 sm:p-6">
        <div className="flex flex-col gap-4">
          <div>
            <h2 className="text-xl sm:text-2xl font-bold text-gray-900">Gestion des Invités</h2>
            <p className="text-sm sm:text-base text-gray-600 mt-1">
              {guests.length} invités au total • {visitedCount} enregistrés
            </p>
          </div>
          <button
            onClick={() => setIsAddingGuest(true)}
            className="w-full sm:w-auto inline-flex items-center justify-center px-4 py-3 sm:py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 transition-colors font-medium text-base sm:text-sm"
          >
            Ajouter un Invité
          </button>
        </div>
      </div>

      {isAddingGuest && (
        <div className="bg-white rounded-lg shadow-sm border p-4 sm:p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">
            {editingGuest ? "Modifier l'Invité" : "Ajouter un Nouvel Invité"}
          </h3>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-1 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Prénom *
                </label>
                <input
                  type="text"
                  value={formData.firstName}
                  onChange={(e) => setFormData({ ...formData, firstName: e.target.value })}
                  className="w-full px-3 py-3 sm:py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none text-base sm:text-sm"
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Nom de Famille *
                </label>
                <input
                  type="text"
                  value={formData.lastName}
                  onChange={(e) => setFormData({ ...formData, lastName: e.target.value })}
                  className="w-full px-3 py-3 sm:py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none text-base sm:text-sm"
                  required
                />
              </div>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Genre
              </label>
              <select
                value={formData.gender}
                onChange={(e) => setFormData({ ...formData, gender: e.target.value })}
                className="w-full px-3 py-3 sm:py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none text-base sm:text-sm"
              >
                <option value="">Sélectionner le genre</option>
                <option value="Homme">Homme</option>
                <option value="Femme">Femme</option>
                <option value="Autre">Autre</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Description
              </label>
              <textarea
                value={formData.description}
                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                rows={3}
                className="w-full px-3 py-3 sm:py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none resize-none text-base sm:text-sm"
                placeholder="Notes ou description supplémentaires..."
              />
            </div>
            <div className="flex flex-col sm:flex-row gap-3">
              <button
                type="submit"
                className="w-full sm:w-auto px-4 py-3 sm:py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 transition-colors font-medium"
              >
                {editingGuest ? "Mettre à Jour l'Invité" : "Ajouter l'Invité"}
              </button>
              <button
                type="button"
                onClick={resetForm}
                className="w-full sm:w-auto px-4 py-3 sm:py-2 bg-gray-200 text-gray-700 rounded-md hover:bg-gray-300 transition-colors font-medium"
              >
                Annuler
              </button>
            </div>
          </form>
        </div>
      )}

      <div className="bg-white rounded-lg shadow-sm border overflow-hidden">
        {/* Mobile Card View */}
        <div className="block sm:hidden">
          {guests.length > 0 ? (
            <div className="divide-y divide-gray-200">
              {guests.map((guest) => (
                <div key={guest._id} className="p-4">
                  <div className="flex items-start justify-between mb-3">
                    <div className="flex-1 min-w-0">
                      <h3 className="font-semibold text-gray-900 text-base">
                        {guest.firstName} {guest.lastName}
                      </h3>
                      {guest.gender && (
                        <p className="text-sm text-gray-600 mt-1">Genre: {guest.gender}</p>
                      )}
                      {guest.description && (
                        <p className="text-sm text-gray-600 mt-1">{guest.description}</p>
                      )}
                    </div>
                    <div className="ml-3">
                      {guest.visited ? (
                        <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-green-100 text-green-800">
                          Enregistré
                        </span>
                      ) : (
                        <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-gray-100 text-gray-800">
                          Non Enregistré
                        </span>
                      )}
                    </div>
                  </div>
                  <div className="flex gap-2">
                    <button
                      onClick={() => handleEdit(guest)}
                      className="flex-1 px-3 py-2 text-sm font-medium text-blue-600 bg-blue-50 rounded-md hover:bg-blue-100 transition-colors"
                    >
                      Modifier
                    </button>
                    <button
                      onClick={() => handleDelete(guest)}
                      className="flex-1 px-3 py-2 text-sm font-medium text-red-600 bg-red-50 rounded-md hover:bg-red-100 transition-colors"
                    >
                      Supprimer
                    </button>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-12 px-4">
              <p className="text-gray-500">Aucun invité ajouté pour le moment. Cliquez sur "Ajouter un Invité" pour commencer.</p>
            </div>
          )}
        </div>

        {/* Desktop Table View */}
        <div className="hidden sm:block overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Nom
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Genre
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Description
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Statut
                </th>
                <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {guests.map((guest) => (
                <tr key={guest._id} className="hover:bg-gray-50">
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="font-medium text-gray-900">
                      {guest.firstName} {guest.lastName}
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-600">
                    {guest.gender || "—"}
                  </td>
                  <td className="px-6 py-4 text-sm text-gray-600 max-w-xs truncate">
                    {guest.description || "—"}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    {guest.visited ? (
                      <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-800">
                        Enregistré
                      </span>
                    ) : (
                      <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-gray-100 text-gray-800">
                        Non Enregistré
                      </span>
                    )}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                    <div className="flex justify-end gap-2">
                      <button
                        onClick={() => handleEdit(guest)}
                        className="text-blue-600 hover:text-blue-900 font-medium"
                      >
                        Modifier
                      </button>
                      <button
                        onClick={() => handleDelete(guest)}
                        className="text-red-600 hover:text-red-900 font-medium"
                      >
                        Supprimer
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          
          {guests.length === 0 && (
            <div className="text-center py-12">
              <p className="text-gray-500">Aucun invité ajouté pour le moment. Cliquez sur "Ajouter un Invité" pour commencer.</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
