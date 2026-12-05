"use client";

import { createContext, useContext, type ReactNode } from "react";
import type { CustomThemeAssets } from "@/lib/config-schema";

const ThemeAssetsContext = createContext<CustomThemeAssets | undefined>(
  undefined
);

export function ThemeAssetsProvider({
  assets,
  children,
}: {
  assets?: CustomThemeAssets;
  children: ReactNode;
}) {
  return (
    <ThemeAssetsContext.Provider value={assets}>
      {children}
    </ThemeAssetsContext.Provider>
  );
}

export function useCustomThemeAssets(): CustomThemeAssets | undefined {
  return useContext(ThemeAssetsContext);
}
