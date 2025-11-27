import { useAccount } from "wagmi";

// Wallet connection hook - uses wagmi/RainbowKit
export function useWallet() {
  const { address, isConnected, isConnecting } = useAccount();

  return {
    address: address || null,
    isConnected,
    loading: isConnecting,
  };
}
