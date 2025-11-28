import { getDefaultConfig } from '@rainbow-me/rainbowkit';
import { sepolia } from 'wagmi/chains';

export const config = getDefaultConfig({
  appName: 'HopeVault',
  projectId: 'hopevault-fhe-charity', // WalletConnect project ID (demo)
  chains: [sepolia],
  ssr: false,
});
