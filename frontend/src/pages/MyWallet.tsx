import { useState, useEffect } from "react";
import { PageContainer } from "@/components/layout/PageContainer";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import { Skeleton } from "@/components/ui/skeleton";
import { useHopeVault, ethToPoints } from "@/hooks/useHopeVault";
import { useWallet } from "@/hooks/useWallet";
import { EncryptedValue } from "@/components/common/EncryptedValue";
import { Lock, Coins, ArrowDownToLine, Sparkles } from "lucide-react";
import { toast } from "sonner";
import { formatEther } from "ethers";

const QUICK_AMOUNTS = ["0.01", "0.05", "0.1", "0.5", "1.0"];

export function MyWallet() {
    const { address, isConnected } = useWallet();
    const { deposit, getMyDepositStats, loading } = useHopeVault();

    const [depositAmount, setDepositAmount] = useState("0.1");
    const [stats, setStats] = useState<{ totalDeposited: bigint; depositCount: bigint; hasBalance: boolean } | null>(null);
    const [loadingStats, setLoadingStats] = useState(false);

    useEffect(() => {
        if (isConnected && address) {
            loadStats();
        }
    }, [isConnected, address]);

    const loadStats = async () => {
        setLoadingStats(true);
        try {
            const s = await getMyDepositStats();
            setStats(s);
        } catch (err) {
            console.error("Failed to load stats:", err);
        } finally {
            setLoadingStats(false);
        }
    };

    const handleDeposit = async () => {
        if (!depositAmount || parseFloat(depositAmount) <= 0) {
            toast.error("Please enter a valid amount");
            return;
        }
        try {
            await deposit(depositAmount);
            // Toast notifications are handled by useHopeVault
            loadStats();
            setDepositAmount("0.1");
        } catch {
            // Error toast is handled by useHopeVault
        }
    };

    const estimatedPoints = depositAmount ? ethToPoints(depositAmount || "0") : 0n;

    if (!isConnected) {
        return (
            <PageContainer>
                <div className="flex flex-col items-center justify-center min-h-[400px] text-center">
                    <Lock className="h-16 w-16 text-muted-foreground mb-4" />
                    <h2 className="text-2xl font-bold mb-2">Connect Your Wallet</h2>
                    <p className="text-muted-foreground">Please connect your wallet to access your balance and deposit funds.</p>
                </div>
            </PageContainer>
        );
    }

    return (
        <PageContainer>
            <div className="max-w-4xl mx-auto space-y-8">
                <div>
                    <h1 className="text-3xl font-bold text-neutral-900">My Wallet</h1>
                    <p className="text-muted-foreground mt-1">Manage your HOPE points and deposit ETH</p>
                </div>

                {/* Balance Card */}
                <Card className="bg-gradient-to-br from-primary-100 to-secondary-100 border-none">
                    <CardHeader>
                        <CardTitle className="flex items-center gap-2">
                            <Coins className="h-5 w-5 text-primary-600" />
                            HOPE Points Balance
                        </CardTitle>
                        <CardDescription>Your encrypted balance for donations</CardDescription>
                    </CardHeader>
                    <CardContent>
                        {loadingStats ? (
                            <Skeleton className="h-16 w-48" />
                        ) : (
                            <div className="space-y-4">
                                <div className="flex items-center gap-4">
                                    <EncryptedValue
                                        label="Balance"
                                        hasValue={stats?.hasBalance || false}
                                        className="text-4xl font-bold text-primary-700"
                                    />
                                </div>
                                <div className="grid grid-cols-2 gap-4 pt-4 border-t border-primary-200">
                                    <div>
                                        <p className="text-sm text-muted-foreground">Total Deposited</p>
                                        <p className="text-lg font-semibold">
                                            {stats ? formatEther(stats.totalDeposited) : "0"} ETH
                                        </p>
                                    </div>
                                    <div>
                                        <p className="text-sm text-muted-foreground">Deposit Count</p>
                                        <p className="text-lg font-semibold">
                                            {stats ? stats.depositCount.toString() : "0"} times
                                        </p>
                                    </div>
                                </div>
                            </div>
                        )}
                    </CardContent>
                </Card>

                {/* Deposit Card */}
                <Card>
                    <CardHeader>
                        <CardTitle className="flex items-center gap-2">
                            <ArrowDownToLine className="h-5 w-5" />
                            Deposit ETH
                        </CardTitle>
                        <CardDescription>
                            Convert ETH to encrypted HOPE points (1 ETH = 1,000 points)
                        </CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-6">
                        <div className="space-y-2">
                            <Label htmlFor="amount">ETH Amount</Label>
                            <Input
                                id="amount"
                                type="number"
                                step="0.01"
                                min="0.001"
                                value={depositAmount}
                                onChange={(e) => setDepositAmount(e.target.value)}
                                placeholder="0.1"
                                className="text-lg"
                            />
                        </div>

                        <div className="space-y-2">
                            <Label>Quick Select</Label>
                            <ToggleGroup
                                type="single"
                                value={depositAmount}
                                onValueChange={(value) => value && setDepositAmount(value)}
                                className="justify-start flex-wrap"
                            >
                                {QUICK_AMOUNTS.map((amount) => (
                                    <ToggleGroupItem
                                        key={amount}
                                        value={amount}
                                        className="px-4"
                                    >
                                        {amount} ETH
                                    </ToggleGroupItem>
                                ))}
                            </ToggleGroup>
                        </div>

                        <div className="bg-accent-50 rounded-lg p-4 flex items-center justify-between">
                            <div className="flex items-center gap-2">
                                <Sparkles className="h-5 w-5 text-accent-600" />
                                <span className="text-sm text-accent-700">You will receive</span>
                            </div>
                            <span className="text-2xl font-bold text-accent-700">
                                {estimatedPoints.toLocaleString()} HOPE
                            </span>
                        </div>

                        <Button
                            onClick={handleDeposit}
                            disabled={loading || !depositAmount}
                            className="w-full bg-primary hover:bg-primary/90"
                            size="lg"
                        >
                            {loading ? "Processing..." : "Deposit Now"}
                        </Button>

                        <p className="text-xs text-center text-muted-foreground">
                            Minimum deposit: 0.001 ETH. Your points balance is encrypted and private.
                        </p>
                    </CardContent>
                </Card>
            </div>
        </PageContainer>
    );
}
