import React from "react";
import { useGetStatsGlobalesQuery } from "../utils/api/statistiques/statistique.api";
import { StatsVendeur } from "../types";

type Block = { label: string; data: number[]; labels: string[] };

// helpers de normalisation
const toNumArr = (arr: any, size?: number): number[] => {
  const base = Array.isArray(arr) ? arr.map((x) => Number(x) || 0) : [];
  if (!size) return base;
  if (base.length >= size) return base.slice(0, size);
  return [...base, ...Array(size - base.length).fill(0)];
};

const normalizeBlock = (stat: any, fallback: Block): Block => {
  const label =
    typeof stat?.label === "string" && stat.label.trim().length
      ? stat.label
      : fallback.label;

  const labels =
    Array.isArray(stat?.labels) && stat.labels.length
      ? stat.labels.map((s: any) => String(s))
      : fallback.labels;

  const size = labels.length || fallback.data.length || 0;
  const data = toNumArr(stat?.data, size);

  return { label, labels, data };
};

export const useStatistiques = (date_debut?: string, date_fin?: string) => {
  const { data, isLoading, error, refetch } = useGetStatsGlobalesQuery(
    date_debut && date_fin ? { date_debut, date_fin } : undefined
  );

  const transformedData = React.useMemo<StatsVendeur | null>(() => {
    // squelette par défaut (sécurise l’affichage en attendant l’API)
    const fallback: StatsVendeur = {
      jour: {
        label: "Évolution des ventes (Jour)",
        data: Array(24).fill(0),
        labels: Array.from({ length: 24 }, (_, i) =>
          `${i.toString().padStart(2, "0")}h`
        ),
      },
      semaine: {
        label: "Évolution des ventes (Semaine)",
        data: Array(7).fill(0),
        labels: ["Lun", "Mar", "Mer", "Jeu", "Ven", "Sam", "Dim"],
      },
      mois: {
        label: "Évolution des ventes (Mois)",
        data: Array(4).fill(0),
        labels: ["01-07", "08-14", "15-21", "22-28"], // l'API pourra renvoyer S5 si besoin
      },
      année: {
        label: "Évolution des ventes (Année)",
        data: Array(12).fill(0),
        labels: ["Jan", "Fév", "Mar", "Avr", "Mai", "Juin", "Juil", "Août", "Sep", "Oct", "Nov", "Déc"],
      },
    };

    if (!Array.isArray(data)) return fallback;

    // data attendu = [JOUR, SEMAINE, MOIS, ANNEE] (peu importe l’ordre exact, on indexe)
    const b0 = normalizeBlock(data[0], fallback.jour);
    const b1 = normalizeBlock(data[1], fallback.semaine);
    const b2 = normalizeBlock(data[2], fallback.mois);
    const b3 = normalizeBlock(data[3], fallback.année);

    // Si le backend renvoie une Semaine avec 5 labels (hebdo glissant),
    // on allonge/recadre dynamiquement la data :
    const semaineSize = b1.labels.length;
    const semaine = { ...b1, data: toNumArr(b1.data, semaineSize) };

    // Idem pour Mois (peut avoir 4 ou 5 semaines selon le mois)
    const moisSize = b2.labels.length;
    const mois = { ...b2, data: toNumArr(b2.data, moisSize) };

    // Année = 12 mois
    const annee = { ...b3, data: toNumArr(b3.data, 12), labels: fallback.année.labels };

    return {
      jour: b0,
      semaine,
      mois,
      année: annee,
    };
  }, [data]);

  return {
    statsVendeur: transformedData,
    isLoading,
    error,
    refetchStats: refetch,
  };
};
