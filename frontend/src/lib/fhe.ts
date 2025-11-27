import { HOPE_VAULT_ADDRESS } from "@/config/contracts";
import { getAddress } from "ethers";

declare global {
  interface Window {
    RelayerSDK?: any;
    relayerSDK?: any;
    ethereum?: any;
    okxwallet?: any;
  }
}

let fhevmInstance: any = null;

/**
 * Get SDK from window (loaded via static script tag in HTML)
 * SDK 0.3.0-5 is loaded via static script tag in index.html
 */
const getSDK = (): any => {
  if (typeof window === "undefined") {
    throw new Error("FHE SDK requires browser environment");
  }

  const sdk = window.RelayerSDK || window.relayerSDK;

  if (!sdk) {
    throw new Error("RelayerSDK not loaded. Please ensure the script tag is in your HTML.");
  }

  return sdk;
};

/**
 * Initialize FHE instance (singleton pattern)
 */
export const initializeFHE = async (provider?: any): Promise<any> => {
  if (fhevmInstance) {
    return fhevmInstance;
  }

  if (typeof window === "undefined") {
    throw new Error("FHE SDK requires browser environment");
  }

  const ethereumProvider = provider ||
    window.ethereum ||
    window.okxwallet?.provider ||
    window.okxwallet;

  if (!ethereumProvider) {
    throw new Error("No Ethereum provider found. Please connect your wallet first.");
  }

  try {
    const sdk = getSDK();
    const { initSDK, createInstance, SepoliaConfig } = sdk;

    await initSDK();

    const config = { ...SepoliaConfig, network: ethereumProvider };
    fhevmInstance = await createInstance(config);

    return fhevmInstance;
  } catch (error) {
    console.error("[FHE] Initialization failed:", error);
    throw error;
  }
};

/**
 * Get FHE instance if it exists
 */
export const getFHEInstance = (): any => {
  return fhevmInstance;
};

/**
 * Check if FHE is ready
 */
export const isFheReady = (): boolean => {
  return fhevmInstance !== null;
};

/**
 * Encrypt donation points (euint64)
 */
export async function encryptDonationPoints(
  points: bigint,
  userAddress: string
): Promise<{
  handle: `0x${string}`;
  proof: `0x${string}`;
}> {
  if (!isFheReady()) {
    await initializeFHE();
  }
  const instance = getFHEInstance();
  if (!instance) {
    throw new Error("FHE SDK not initialized");
  }

  const contractAddr = getAddress(HOPE_VAULT_ADDRESS);
  const userAddr = getAddress(userAddress);

  const input = instance.createEncryptedInput(contractAddr, userAddr);
  input.add64(points);

  const { handles, inputProof } = await input.encrypt();

  // Convert Uint8Array to hex string
  const handleHex = `0x${Array.from(handles[0] as Uint8Array).map(b => b.toString(16).padStart(2, '0')).join('')}` as `0x${string}`;
  const proofHex = `0x${Array.from(inputProof as Uint8Array).map(b => b.toString(16).padStart(2, '0')).join('')}` as `0x${string}`;

  return {
    handle: handleHex,
    proof: proofHex
  };
}

/**
 * Decrypt publicly available handles using the relayer SDK
 */
export async function publicDecryptHandles(handles: `0x${string}`[]): Promise<{
  values: (number | bigint)[];
  abiEncoded: `0x${string}`;
  proof: `0x${string}`;
}> {
  if (handles.length === 0) {
    throw new Error("No handles provided for public decryption");
  }

  if (!isFheReady()) {
    await initializeFHE();
  }

  const instance = getFHEInstance();
  if (!instance) {
    throw new Error("FHE SDK not initialized");
  }

  const result = await instance.publicDecrypt(handles);

  const normalized: Record<string, number | bigint> = {};
  Object.entries(result.clearValues || {}).forEach(([handle, value]) => {
    const key = handle.toLowerCase();
    normalized[key] = typeof value === "bigint" ? value : Number(value);
  });

  const values = handles.map((handle) => normalized[handle.toLowerCase()] ?? 0n);

  return {
    values,
    abiEncoded: result.abiEncodedClearValues as `0x${string}`,
    proof: result.decryptionProof as `0x${string}`
  };
}

/**
 * Check if RelayerSDK is loaded
 */
export function isSDKLoaded(): boolean {
  return typeof window !== "undefined" && (window.RelayerSDK || window.relayerSDK);
}

/**
 * Wait for SDK to load
 */
export async function waitForSDK(timeout = 10000): Promise<void> {
  const start = Date.now();
  while (!isSDKLoaded()) {
    if (Date.now() - start > timeout) {
      throw new Error("Timeout waiting for RelayerSDK to load");
    }
    await new Promise(resolve => setTimeout(resolve, 100));
  }
}
