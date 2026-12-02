import { createContext, useContext } from "react";

// False while a tab's panel is still being swept in by the wave; decoding
// headings hold their scramble until it turns true
export const PanelReadyContext = createContext(true);

export function usePanelReady() {
  return useContext(PanelReadyContext);
}
