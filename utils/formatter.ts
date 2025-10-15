import "intl";
import "intl/locale-data/jsonp/fr";
import { useCallback } from "react";
import { useUser } from "../redux/root";
import { User } from "../types";

export function formatAmout(amount: string | number, devise: User["devise"]) {
  if (amount || amount === 0) {
    return new Intl.NumberFormat("fr-FR", {
      style: "currency",
      currency: devise,
      maximumFractionDigits: 2,
      minimumFractionDigits: 0,
    }).format(parseFloat(String(amount)));
    // .replace("CFA", "FCFA");
  }

  return "-";
}

export function useFormatAmount() {
  const user = useUser();
  const format = useCallback(
    (amount?: string | number) => {
      const devise_ = user?.proprietaire
        ? user?.proprietaire?.devise
        : user?.devise;
      const devise = devise_ || "XOF";
      const safeAmount = amount ?? 0;
      return formatAmout(safeAmount, devise);
    },
    [user?.devise, user?.proprietaire?.devise]
  );

  return format;
}

export function formatDecial(num?: string | number) {
  if (!num && num !== 0) return "";
  if (typeof num === "string") num = parseFloat(num);
  return parseFloat(num.toFixed(2)).toString();
}
