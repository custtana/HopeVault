import { toast } from "sonner";
import { ExternalLink } from "lucide-react";

const EXPLORER_URL = "https://sepolia.etherscan.io";

export function getExplorerTxUrl(txHash: string): string {
  return `${EXPLORER_URL}/tx/${txHash}`;
}

export function getExplorerAddressUrl(address: string): string {
  return `${EXPLORER_URL}/address/${address}`;
}

// Toast with transaction link
function TxLink({ hash, label }: { hash: string; label?: string }) {
  return (
    <a
      href={getExplorerTxUrl(hash)}
      target="_blank"
      rel="noopener noreferrer"
      className="inline-flex items-center gap-1 text-primary hover:underline font-medium"
    >
      {label || `${hash.slice(0, 6)}...${hash.slice(-4)}`}
      <ExternalLink className="h-3 w-3" />
    </a>
  );
}

// Show pending transaction toast
export function toastTxPending(txHash: string, message?: string) {
  return toast.loading(
    <div className="flex flex-col gap-1">
      <span>{message || "Transaction pending..."}</span>
      <TxLink hash={txHash} label="View on Explorer" />
    </div>,
    {
      id: txHash,
      duration: Infinity,
    }
  );
}

// Update to success
export function toastTxSuccess(txHash: string, message?: string) {
  return toast.success(
    <div className="flex flex-col gap-1">
      <span>{message || "Transaction confirmed!"}</span>
      <TxLink hash={txHash} label="View on Explorer" />
    </div>,
    {
      id: txHash,
      duration: 5000,
    }
  );
}

// Update to error
export function toastTxError(txHash: string | null, message?: string, error?: any) {
  const errorMessage = error?.reason || error?.message || message || "Transaction failed";

  if (txHash) {
    return toast.error(
      <div className="flex flex-col gap-1">
        <span>{errorMessage}</span>
        <TxLink hash={txHash} label="View on Explorer" />
      </div>,
      {
        id: txHash,
        duration: 8000,
      }
    );
  }

  return toast.error(errorMessage, { duration: 8000 });
}

// Dismiss a specific toast
export function dismissTxToast(txHash: string) {
  toast.dismiss(txHash);
}

// Helper to handle full transaction lifecycle
export async function handleTransaction<T>(
  txPromise: Promise<{ hash: string; wait: () => Promise<T> }>,
  options: {
    pendingMessage?: string;
    successMessage?: string;
    errorMessage?: string;
  } = {}
): Promise<T> {
  let txHash: string | null = null;

  try {
    const tx = await txPromise;
    txHash = tx.hash;

    // Show pending toast
    toastTxPending(txHash, options.pendingMessage || "Transaction submitted...");

    // Wait for confirmation
    const receipt = await tx.wait();

    // Show success toast
    toastTxSuccess(txHash, options.successMessage || "Transaction confirmed!");

    return receipt;
  } catch (error: any) {
    // Check if user rejected
    if (error?.code === 4001 || error?.code === "ACTION_REJECTED") {
      toast.error("Transaction rejected by user");
      throw error;
    }

    // Show error toast
    toastTxError(txHash, options.errorMessage, error);
    throw error;
  }
}
