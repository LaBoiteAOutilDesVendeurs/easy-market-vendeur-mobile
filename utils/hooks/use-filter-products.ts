import { useCallback, useEffect, useState } from "react";
import { Product } from "../../types";
import { ProductApi } from "../api/product.api";
import { normalizeForSearch } from "../string-utils";

export function useFilterProducts(data: Product[], search: string, vendeurSlug?: string) {
  const [filtred, setFiltred] = useState<Product[]>([]);
  const [isSearchingServer, setIsSearchingServer] = useState(false);
  const [serverResults, setServerResults] = useState<Product[]>([]);
  
  // Hook pour recherche serveur  
  const [searchOnServer] = ProductApi.useLazyProductsQuery();

  // Fonction de recherche locale améliorée
  const searchLocally = useCallback((products: Product[], searchTerm: string) => {
    const s = normalizeForSearch(searchTerm);
    if (!s) return products;

    return products.filter((p) => {
      const normalizedNom = normalizeForSearch(p.nom);
      const normalizedDescription = p.description ? normalizeForSearch(p.description) : "";
      const normalizedCategorie = normalizeForSearch(p.categorie.nom);
      const normalizedSousCategorie = p.sous_categorie && typeof p.sous_categorie === 'object' && 'nom' in p.sous_categorie 
        ? normalizeForSearch(p.sous_categorie.nom) 
        : "";
      const sku = (p as any).sku ? normalizeForSearch((p as any).sku) : "";
      const reference = (p as any).reference ? normalizeForSearch((p as any).reference) : "";

      return (
        normalizedNom.includes(s) ||
        normalizedDescription.includes(s) ||
        normalizedCategorie.includes(s) ||
        normalizedSousCategorie.includes(s) ||
        String(p.prix).includes(s) ||
        ((p as any).prix_promo && String((p as any).prix_promo).includes(s)) ||
        sku.includes(s) ||
        reference.includes(s)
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
        q: search,
        slug: vendeurSlug,
      } as any)
        .unwrap()
        .then((response) => {
          const serverData = Array.isArray(response) ? response : response?.results || [];
          const serverFiltered = searchLocally(serverData, search);
          
          // Combiner résultats locaux et serveur (éviter doublons)
          const combined = [...localResults];
          const existingIds = new Set(localResults.map(p => p.id || p.slug));
          
          serverFiltered.forEach(product => {
            const key = product.id || product.slug;
            if (!existingIds.has(key)) {
              combined.push(product);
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
  }, [data, search, vendeurSlug, searchLocally, searchOnServer]);

  return {
    products: filtred,
    isSearchingServer,
    hasServerResults: serverResults.length > 0,
    totalResults: filtred.length,
  };
}
