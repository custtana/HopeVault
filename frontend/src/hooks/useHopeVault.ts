import { useState, useCallback } from "react";
import { BrowserProvider, JsonRpcProvider, Contract, formatEther, parseEther } from "ethers";
import { HOPE_VAULT_ADDRESS, HOPE_VAULT_ABI, CampaignStatus } from "@/config/contracts";
import { encryptDonationPoints, publicDecryptHandles, initializeFHE } from "@/lib/fhe";
import { toastTxPending, toastTxSuccess, toastTxError } from "@/lib/transaction";

// Public RPC for read-only operations
const SEPOLIA_RPC_URL = "https://ethereum-sepolia-rpc.publicnode.com";

// Types
export interface Campaign {
  exists: boolean;
  campaignId: string;
  title: string;
  description: string;
  imageUrl: string;
  creator: string;
  beneficiary: string;
  deadline: bigint;
  createdAt: bigint;
  encryptedTotalHandle: string;
  donorCount: bigint;
  status: CampaignStatus;
  finalTotalPoints: bigint;
  withdrawn: boolean;
}

export interface DepositStats {
  totalDeposited: bigint;
  depositCount: bigint;
  hasBalance: boolean;
}

export interface PlatformStats {
  totalReserve: bigint;
  totalCampaigns: bigint;
  totalDonations: bigint;
}

export interface DonorInfo {
  hasDonated: boolean;
  donationHandle: string;
  firstDonatedAt: bigint;
  lastDonatedAt: bigint;
}

export function useHopeVault() {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Get public provider for read-only operations (no wallet needed)
  const getPublicProvider = useCallback(() => {
    return new JsonRpcProvider(SEPOLIA_RPC_URL);
  }, []);

  // Get browser provider (requires wallet)
  const getBrowserProvider = useCallback(async () => {
    if (!window.ethereum) {
      throw new Error("Please install MetaMask or another Web3 wallet");
    }
    return new BrowserProvider(window.ethereum);
  }, []);

  // Get contract - uses public provider for read, browser provider for write
  const getContract = useCallback(async (withSigner = false) => {
    if (withSigner) {
      const provider = await getBrowserProvider();
      const signer = await provider.getSigner();
      return new Contract(HOPE_VAULT_ADDRESS, HOPE_VAULT_ABI, signer);
    }
    // Use public provider for read-only operations
    const provider = getPublicProvider();
    return new Contract(HOPE_VAULT_ADDRESS, HOPE_VAULT_ABI, provider);
  }, [getBrowserProvider, getPublicProvider]);

  // Deposit ETH to get HOPE points
  const deposit = useCallback(async (ethAmount: string) => {
    setLoading(true);
    setError(null);
    let txHash: string | null = null;
    try {
      const contract = await getContract(true);
      const tx = await contract.deposit({ value: parseEther(ethAmount) });
      txHash = tx.hash;
      toastTxPending(txHash!, `Depositing ${ethAmount} ETH...`);
      const receipt = await tx.wait();
      toastTxSuccess(txHash!, `Successfully deposited ${ethAmount} ETH!`);
      return receipt;
    } catch (err: any) {
      if (err?.code === 4001 || err?.code === "ACTION_REJECTED") {
        setError("Transaction rejected");
      } else {
        setError(err.message || "Deposit failed");
        toastTxError(txHash, "Deposit failed", err);
      }
      throw err;
    } finally {
      setLoading(false);
    }
  }, [getContract]);

  // Get user's deposit stats
  const getMyDepositStats = useCallback(async (): Promise<DepositStats> => {
    const contract = await getContract(true);
    const [totalDeposited, depositCount, hasBalance] = await contract.getMyDepositStats();
    return { totalDeposited, depositCount, hasBalance };
  }, [getContract]);

  // Get user's encrypted balance handle
  const getMyBalanceHandle = useCallback(async (): Promise<string> => {
    const contract = await getContract(true);
    return await contract.getMyBalanceHandle();
  }, [getContract]);

  // Create a new campaign
  const createCampaign = useCallback(async (
    campaignId: string,
    title: string,
    description: string,
    imageUrl: string,
    beneficiary: string,
    durationSeconds: bigint
  ) => {
    setLoading(true);
    setError(null);
    let txHash: string | null = null;
    try {
      const contract = await getContract(true);
      const tx = await contract.createCampaign(
        campaignId,
        title,
        description,
        imageUrl,
        beneficiary,
        durationSeconds
      );
      txHash = tx.hash;
      toastTxPending(txHash!, "Creating campaign...");
      const receipt = await tx.wait();
      toastTxSuccess(txHash!, "Campaign created successfully!");
      return receipt;
    } catch (err: any) {
      if (err?.code === 4001 || err?.code === "ACTION_REJECTED") {
        setError("Transaction rejected");
      } else {
        setError(err.message || "Create campaign failed");
        toastTxError(txHash, "Failed to create campaign", err);
      }
      throw err;
    } finally {
      setLoading(false);
    }
  }, [getContract]);

  // Donate to a campaign
  const donate = useCallback(async (campaignId: string, points: bigint) => {
    setLoading(true);
    setError(null);
    let txHash: string | null = null;
    try {
      const provider = await getBrowserProvider();
      const signer = await provider.getSigner();
      const userAddress = await signer.getAddress();

      // Initialize FHE if needed
      await initializeFHE(window.ethereum);

      // Encrypt the donation amount
      const { handle, proof } = await encryptDonationPoints(points, userAddress);

      const contract = await getContract(true);
      const tx = await contract.donate(campaignId, handle, proof);
      txHash = tx.hash;
      toastTxPending(txHash!, "Processing donation...");
      const receipt = await tx.wait();
      toastTxSuccess(txHash!, "Donation successful!");
      return receipt;
    } catch (err: any) {
      if (err?.code === 4001 || err?.code === "ACTION_REJECTED") {
        setError("Transaction rejected");
      } else {
        setError(err.message || "Donation failed");
        toastTxError(txHash, "Donation failed", err);
      }
      throw err;
    } finally {
      setLoading(false);
    }
  }, [getContract, getBrowserProvider]);

  // Get campaign details
  const getCampaign = useCallback(async (campaignId: string): Promise<Campaign> => {
    const contract = await getContract();
    const result = await contract.getCampaign(campaignId);
    // ethers v6 returns struct as object with named properties
    return {
      exists: result.exists,
      campaignId: result.campaignId,
      title: result.title,
      description: result.description,
      imageUrl: result.imageUrl,
      creator: result.creator,
      beneficiary: result.beneficiary,
      deadline: result.deadline,
      createdAt: result.createdAt,
      encryptedTotalHandle: result.encryptedTotalHandle,
      donorCount: result.donorCount,
      status: Number(result.status) as CampaignStatus,
      finalTotalPoints: result.finalTotalPoints,
      withdrawn: result.withdrawn
    };
  }, [getContract]);

  // List all campaign IDs
  const listCampaignIds = useCallback(async (): Promise<string[]> => {
    const contract = await getContract();
    return await contract.listCampaignIds();
  }, [getContract]);

  // Get all campaigns
  const getAllCampaigns = useCallback(async (): Promise<Campaign[]> => {
    const contract = await getContract();
    const ids = await contract.listCampaignIds();
    const campaigns: Campaign[] = [];
    for (const id of ids) {
      const campaign = await getCampaign(id);
      campaigns.push(campaign);
    }
    return campaigns;
  }, [getContract, getCampaign]);

  // Get campaign donors
  const getCampaignDonors = useCallback(async (campaignId: string): Promise<string[]> => {
    const contract = await getContract();
    return await contract.getCampaignDonors(campaignId);
  }, [getContract]);

  // Get donor info
  const getDonorInfo = useCallback(async (campaignId: string, userAddress: string): Promise<DonorInfo> => {
    const contract = await getContract();
    const result = await contract.getDonorInfo(campaignId, userAddress);
    // Returns tuple: (hasDonated, donationHandle, firstDonatedAt, lastDonatedAt)
    return {
      hasDonated: result[0],
      donationHandle: result[1],
      firstDonatedAt: result[2],
      lastDonatedAt: result[3]
    };
  }, [getContract]);

  // Get platform stats
  const getStats = useCallback(async (): Promise<PlatformStats> => {
    const contract = await getContract();
    const [totalReserve, totalCampaigns, totalDonations] = await contract.getStats();
    return { totalReserve, totalCampaigns, totalDonations };
  }, [getContract]);

  // Request finalization
  const requestFinalize = useCallback(async (campaignId: string) => {
    setLoading(true);
    setError(null);
    let txHash: string | null = null;
    try {
      const contract = await getContract(true);
      const tx = await contract.requestFinalize(campaignId);
      txHash = tx.hash;
      toastTxPending(txHash!, "Requesting finalization...");
      const receipt = await tx.wait();
      toastTxSuccess(txHash!, "Finalization requested!");
      return receipt;
    } catch (err: any) {
      if (err?.code === 4001 || err?.code === "ACTION_REJECTED") {
        setError("Transaction rejected");
      } else {
        setError(err.message || "Request finalize failed");
        toastTxError(txHash, "Failed to request finalization", err);
      }
      throw err;
    } finally {
      setLoading(false);
    }
  }, [getContract]);

  // Submit finalize proof
  const submitFinalizeProof = useCallback(async (campaignId: string) => {
    setLoading(true);
    setError(null);
    let txHash: string | null = null;
    try {
      // Get campaign to get the encrypted handle
      const campaign = await getCampaign(campaignId);

      // Initialize FHE
      await initializeFHE(window.ethereum);

      // Decrypt the total
      const { abiEncoded, proof } = await publicDecryptHandles([campaign.encryptedTotalHandle as `0x${string}`]);

      const contract = await getContract(true);
      const tx = await contract.submitFinalizeProof(campaignId, abiEncoded, proof);
      txHash = tx.hash;
      toastTxPending(txHash!, "Submitting finalization proof...");
      const receipt = await tx.wait();
      toastTxSuccess(txHash!, "Campaign finalized!");
      return receipt;
    } catch (err: any) {
      if (err?.code === 4001 || err?.code === "ACTION_REJECTED") {
        setError("Transaction rejected");
      } else {
        setError(err.message || "Submit finalize proof failed");
        toastTxError(txHash, "Failed to finalize campaign", err);
      }
      throw err;
    } finally {
      setLoading(false);
    }
  }, [getContract, getCampaign]);

  // Withdraw funds
  const withdraw = useCallback(async (campaignId: string) => {
    setLoading(true);
    setError(null);
    let txHash: string | null = null;
    try {
      const contract = await getContract(true);
      const tx = await contract.withdraw(campaignId);
      txHash = tx.hash;
      toastTxPending(txHash!, "Processing withdrawal...");
      const receipt = await tx.wait();
      toastTxSuccess(txHash!, "Withdrawal successful!");
      return receipt;
    } catch (err: any) {
      if (err?.code === 4001 || err?.code === "ACTION_REJECTED") {
        setError("Transaction rejected");
      } else {
        setError(err.message || "Withdraw failed");
        toastTxError(txHash, "Withdrawal failed", err);
      }
      throw err;
    } finally {
      setLoading(false);
    }
  }, [getContract]);

  // Cancel campaign
  const cancelCampaign = useCallback(async (campaignId: string) => {
    setLoading(true);
    setError(null);
    let txHash: string | null = null;
    try {
      const contract = await getContract(true);
      const tx = await contract.cancelCampaign(campaignId);
      txHash = tx.hash;
      toastTxPending(txHash!, "Cancelling campaign...");
      const receipt = await tx.wait();
      toastTxSuccess(txHash!, "Campaign cancelled!");
      return receipt;
    } catch (err: any) {
      if (err?.code === 4001 || err?.code === "ACTION_REJECTED") {
        setError("Transaction rejected");
      } else {
        setError(err.message || "Cancel campaign failed");
        toastTxError(txHash, "Failed to cancel campaign", err);
      }
      throw err;
    } finally {
      setLoading(false);
    }
  }, [getContract]);

  return {
    loading,
    error,
    deposit,
    getMyDepositStats,
    getMyBalanceHandle,
    createCampaign,
    donate,
    getCampaign,
    listCampaignIds,
    getAllCampaigns,
    getCampaignDonors,
    getDonorInfo,
    getStats,
    requestFinalize,
    submitFinalizeProof,
    withdraw,
    cancelCampaign
  };
}

// Format helpers
export function formatPoints(points: bigint): string {
  return points.toLocaleString();
}

export function pointsToEth(points: bigint): string {
  return formatEther(points * BigInt(1e18) / 1000n);
}

export function ethToPoints(ethAmount: string): bigint {
  return parseEther(ethAmount) * 1000n / BigInt(1e18);
}
