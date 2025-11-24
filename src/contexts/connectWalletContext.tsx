import {
  createContext,
  FC,
  ReactNode,
  useContext,
  useEffect,
  useState,
} from "react";
import {
  Dialog,
  DialogContent,
  DialogOverlay,
  DialogPortal,
  DialogTitle,
} from "@/components/ui/dialog";
import { useMaskAddress } from "@/lib/utils";
import { METAMASK_DOWNLOAD_URL, WALLET_STORAGE_KEY } from "@/lib/constants";

interface ConnectWalletContextProps {
  connectedWallet: string;
  isConnectingWallet: boolean;
  openWalletModal: () => void;
}

const ConnectWalletContext = createContext<ConnectWalletContextProps>(
  {} as ConnectWalletContextProps
);

export const ConnectWalletProvider: FC<{ children: ReactNode }> = ({
  children,
}) => {
  const [connectedWallet, setConnectedWallet] = useState(() => {
    return localStorage.getItem(WALLET_STORAGE_KEY) || "";
  });
  const [showMetaInstallModal, setShowMetaInstallModal] = useState(false);
  const [isConnectingWallet, setIsConnectingWallet] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const [needsMetaWalletInstalled, setNeedsMetaWalletInstalled] =
    useState(false);

  useEffect(() => {
    if (connectedWallet) {
      localStorage.setItem(WALLET_STORAGE_KEY, connectedWallet);
    } else {
      localStorage.removeItem(WALLET_STORAGE_KEY);
    }
  }, [connectedWallet]);

  const openWalletModal = () => {
    setNeedsMetaWalletInstalled(false);
    setShowMetaInstallModal(true);
  };

  const handleConnectWallet = async () => {
    if (typeof window.ethereum === "undefined") {
      setNeedsMetaWalletInstalled(true);
      return;
    }

    setShowMetaInstallModal(false);
    setIsConnectingWallet(true);

    try {
      const walletAccounts = await window.ethereum.request({
        method: "eth_requestAccounts",
      });

      if (walletAccounts.length > 0) {
        const connectedWalletAddress = walletAccounts[0];
        const maskedWalletAdress = useMaskAddress(connectedWalletAddress);
        setConnectedWallet(maskedWalletAdress);
      }
    } catch (error) {
      console.log('err',error);
      
      if (error.code == 4001) {
        setErrorMessage(error.message);
        setShowMetaInstallModal(true);
      } else console.error("Error connecting to MetaMask:", error);
    } finally {
      setIsConnectingWallet(false);
    }
  };

  return (
    <ConnectWalletContext.Provider
      value={{
        connectedWallet,
        isConnectingWallet,
        openWalletModal,
      }}
    >
      {children}
      <Dialog
        open={showMetaInstallModal}
        onOpenChange={() => {
          setErrorMessage("");
          setShowMetaInstallModal(false);
        }}
      >
        <DialogPortal>
          <DialogOverlay />
          <DialogContent>
            <DialogTitle>
              {errorMessage
                ? errorMessage
                : needsMetaWalletInstalled
                ? "MetaMask Not Found"
                : "Select and Connect to any Wallet"}
            </DialogTitle>
            {errorMessage ? null : needsMetaWalletInstalled ? (
              <>
                <p className="mt-2">
                  Please install the MetaMask browser extension to connect.
                </p>
                <a
                  href={METAMASK_DOWNLOAD_URL}
                  target="_blank"
                  className="text-blue-500 font-bold mt-4 block"
                  onClick={() => setShowMetaInstallModal(false)}
                >
                  Click here to install MetaMask
                </a>
              </>
            ) : (
              <ul>
                <li
                  className="cursor-pointer text-lg p-2 hover:text-gray-200"
                  onClick={handleConnectWallet}
                >
                  MetaMask
                </li>
              </ul>
            )}
          </DialogContent>
        </DialogPortal>
      </Dialog>
    </ConnectWalletContext.Provider>
  );
};

export const useConnectWalletContext = () => useContext(ConnectWalletContext);
