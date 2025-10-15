import { useCallback, useEffect, useState } from "react";
import { Order } from "../../types";
import { OrderApi } from "../api/order.api";
import { normalizeForSearch } from "../string-utils";

export function useFilterOrders(
  data: Order[], 
  search: string, 
  vendeurSlug?: string,
  isProprietaire: boolean = true
) {
  const [filtred, setFiltred] = useState<Order[]>([]);
  const [isSearchingServer, setIsSearchingServer] = useState(false);
  const [serverResults, setServerResults] = useState<Order[]>([]);
  
  // Hook pour recherche serveur - utilise le bon endpoint selon le type d'utilisateur
  const [searchOnServer] = isProprietaire 
    ? OrderApi.useLazyOrdersQuery()
    : OrderApi.useLazySellerOrdersQuery();

  // Fonction de recherche locale améliorée pour les commandes
  const searchLocally = useCallback((orders: Order[], searchTerm: string) => {
    const s = normalizeForSearch(searchTerm);
    if (!s) return orders;

    return orders.filter((order) => {
      const searchableFields = {
        code: normalizeForSearch(order.code_commande || ""),
        nomClient: normalizeForSearch(order.nom_client || ""),
        prenomClient: normalizeForSearch(order.prenom_client || ""),
        telephone: normalizeForSearch(order.telephone || ""),
        statut: normalizeForSearch(order.statut || ""),
        paidStatut: normalizeForSearch(order.paid_statut || ""),
        modePaiement: normalizeForSearch(order.mode_de_paiement || ""),
        montantTotal: String(order.montant_total || 0),
        montantApresRemise: String(order.montant_total_apres_remise || 0),
      };

      return (
        searchableFields.code.includes(s) ||
        searchableFields.nomClient.includes(s) ||
        searchableFields.prenomClient.includes(s) ||
        searchableFields.telephone.includes(s) ||
        searchableFields.statut.includes(s) ||
        searchableFields.paidStatut.includes(s) ||
        searchableFields.modePaiement.includes(s) ||
        searchableFields.montantTotal.includes(s) ||
        searchableFields.montantApresRemise.includes(s)
      );
    });
  }, []);

  useEffect(() => {
    const s = normalizeForSearch(search);
    
    if (!s) {
      setFiltred(data);
      setServerResults([]);
      return;
    }

    // 1. D'abord chercher localement
    const localResults = searchLocally(data, search);
    
    // 2. Si on a des résultats locaux ET qu'on a assez de données, s'arrêter là
    if (localResults.length > 0 && data.length >= 20) {
      setFiltred(localResults);
      setServerResults([]);
      return;
    }

    // 3. Sinon, chercher aussi sur le serveur
    if (vendeurSlug && search.length >= 2) {
      setIsSearchingServer(true);
      
      searchOnServer({
        q: search, // Paramètre de recherche côté serveur
        slug: vendeurSlug,
      } as any)
        .unwrap()
        .then((response) => {
          const serverData = Array.isArray(response) ? response : response?.results || [];
          const serverFiltered = searchLocally(serverData, search);
          
          // Combiner résultats locaux et serveur (éviter doublons)
          const combined = [...localResults];
          const existingIds = new Set(localResults.map(o => o.id || o.slug));
          
          serverFiltered.forEach(order => {
            const key = order.id || order.slug;
            if (!existingIds.has(key)) {
              combined.push(order);
            }
          });
          
          setServerResults(serverFiltered);
          setFiltred(combined);
        })
        .catch((error) => {
          console.log("Recherche serveur échouée, utilisation locale:", error);
          setFiltred(localResults);
          setServerResults([]);
        })
        .finally(() => {
          setIsSearchingServer(false);
        });
    } else {
      // Pas de recherche serveur possible, utiliser seulement local
      setFiltred(localResults);
      setServerResults([]);
    }
  }, [data, search, vendeurSlug, searchLocally, searchOnServer, isProprietaire]);

  return {
    orders: filtred,
    isSearchingServer,
    hasServerResults: serverResults.length > 0,
    totalResults: filtred.length,
  };
}
