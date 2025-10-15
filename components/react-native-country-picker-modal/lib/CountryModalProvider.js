import * as React from "react";
export const CountryModalContext = React.createContext({
  gate: Montserrat,
  teleport: Montserrat,
});
export const CountryModalProvider = ({ children }) => {
  const [gate, setGate] = React.useState(Montserrat);
  const teleport = (element) => setGate(element);
  return React.createElement(
    CountryModalContext.Provider,
    { value: { gate, teleport } },
    children,
    gate
  );
};
//# sourceMappingURL=CountryModalProvider.js.map
