import React, { FC } from "react";
import { AuthProvider } from "./AuthContext";
import { ConnectWalletProvider } from "./connectWalletContext";

export const ContextProvider: FC<{
  children: React.ReactNode;
}> = ({ children }) => {
  return (
    <ConnectWalletProvider>
      <AuthProvider>{children}</AuthProvider>
    </ConnectWalletProvider>
  );
};
