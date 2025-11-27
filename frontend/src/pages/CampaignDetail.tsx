import { useState, useEffect } from "react";
import { useParams, Link } from "react-router-dom";
import { PageContainer } from "@/components/layout/PageContainer";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { AspectRatio } from "@/components/ui/aspect-ratio";
import { Separator } from "@/components/ui/separator";
import { useHopeVault } from "@/hooks/useHopeVault";
import type { Campaign } from "@/hooks/useHopeVault";
import { useWallet } from "@/hooks/useWallet";
import { CampaignStatus } from "@/config/contracts";
import { toast } from "sonner";
import {
    Users, Clock, MapPin, Heart, Lock, ArrowLeft,
    CheckCircle, XCircle, Loader2, Award
} from "lucide-react";

const STATUS_LABELS: Record<CampaignStatus, string> = {
    [CampaignStatus.Active]: "Active",
    [CampaignStatus.PendingFinalize]: "Awaiting Decryption",
    [CampaignStatus.Finalized]: "Finalized",
    [CampaignStatus.Withdrawn]: "Completed",
    [CampaignStatus.Cancelled]: "Cancelled"
};

const STATUS_COLORS: Record<CampaignStatus, string> = {
    [CampaignStatus.Active]: "bg-green-100 text-green-700",
    [CampaignStatus.PendingFinalize]: "bg-yellow-100 text-yellow-700",
    [CampaignStatus.Finalized]: "bg-blue-100 text-blue-700",
    [CampaignStatus.Withdrawn]: "bg-gray-100 text-gray-700",
    [CampaignStatus.Cancelled]: "bg-red-100 text-red-700"
};

export function CampaignDetail() {
    const { id } = useParams<{ id: string }>();
    const { address, isConnected } = useWallet();
    const {
        getCampaign, getCampaignDonors, getDonorInfo, donate,
        requestFinalize, submitFinalizeProof, withdraw, cancelCampaign
    } = useHopeVault();

    const [campaign, setCampaign] = useState<Campaign | null>(null);
    const [donors, setDonors] = useState<string[]>([]);
    const [myDonation, setMyDonation] = useState<{ hasDonated: boolean; donationHandle: string } | null>(null);
    const [loadingData, setLoadingData] = useState(true);
    const [donationAmount, setDonationAmount] = useState("");
    const [processing, setProcessing] = useState(false);

    useEffect(() => {
        if (id) {
            loadCampaignData();
        }
    }, [id, address]);

    const loadCampaignData = async () => {
        if (!id) return;
        setLoadingData(true);
        try {
            const c = await getCampaign(id);
            setCampaign(c);

            const d = await getCampaignDonors(id);
            setDonors(d);

            if (address) {
                const info = await getDonorInfo(id, address);
                setMyDonation(info);
            }
        } catch (err) {
            console.error("Failed to load campaign:", err);
            toast.error("Failed to load campaign data");
        } finally {
            setLoadingData(false);
        }
    };

    const handleDonate = async () => {
        if (!donationAmount || parseInt(donationAmount) <= 0) {
            toast.error("Please enter a valid amount");
            return;
        }
        if (!id) return;

        setProcessing(true);
        try {
            await donate(id, BigInt(donationAmount));
            toast.success("Donation successful!");
            setDonationAmount("");
            loadCampaignData();
        } catch (err: any) {
            toast.error(err.message || "Donation failed");
        } finally {
            setProcessing(false);
        }
    };

    const handleRequestFinalize = async () => {
        if (!id) return;
        setProcessing(true);
        try {
            await requestFinalize(id);
            toast.success("Finalization requested! Waiting for decryption...");
            loadCampaignData();
        } catch (err: any) {
            toast.error(err.message || "Failed to request finalization");
        } finally {
            setProcessing(false);
        }
    };

    const handleSubmitProof = async () => {
        if (!id) return;
        setProcessing(true);
        try {
            await submitFinalizeProof(id);
            toast.success("Campaign finalized!");
            loadCampaignData();
        } catch (err: any) {
            toast.error(err.message || "Failed to submit proof");
        } finally {
            setProcessing(false);
        }
    };

    const handleWithdraw = async () => {
        if (!id) return;
        setProcessing(true);
        try {
            await withdraw(id);
            toast.success("Withdrawal successful!");
            loadCampaignData();
        } catch (err: any) {
            toast.error(err.message || "Withdrawal failed");
        } finally {
            setProcessing(false);
        }
    };

    const handleCancel = async () => {
        if (!id) return;
        setProcessing(true);
        try {
            await cancelCampaign(id);
            toast.success("Campaign cancelled");
            loadCampaignData();
        } catch (err: any) {
            toast.error(err.message || "Failed to cancel campaign");
        } finally {
            setProcessing(false);
        }
    };

    if (loadingData) {
        return (
            <PageContainer>
                <div className="max-w-4xl mx-auto space-y-6">
                    <Skeleton className="h-8 w-48" />
                    <Skeleton className="h-64 w-full" />
                    <Skeleton className="h-32 w-full" />
                </div>
            </PageContainer>
        );
    }

    if (!campaign) {
        return (
            <PageContainer>
                <div className="text-center py-12">
                    <XCircle className="h-16 w-16 text-muted-foreground mx-auto mb-4" />
                    <h2 className="text-2xl font-bold mb-2">Campaign Not Found</h2>
                    <p className="text-muted-foreground mb-4">The campaign you're looking for doesn't exist.</p>
                    <Link to="/campaigns">
                        <Button>Back to Campaigns</Button>
                    </Link>
                </div>
            </PageContainer>
        );
    }

    const deadline = new Date(Number(campaign.deadline) * 1000);
    const now = new Date();
    const isExpired = deadline < now;
    const isCreator = address?.toLowerCase() === campaign.creator.toLowerCase();
    const isBeneficiary = address?.toLowerCase() === campaign.beneficiary.toLowerCase();
    const canDonate = campaign.status === CampaignStatus.Active && !isExpired;
    const canFinalize = isExpired && campaign.status === CampaignStatus.Active;
    const canSubmitProof = campaign.status === CampaignStatus.PendingFinalize;
    const canWithdraw = campaign.status === CampaignStatus.Finalized && isBeneficiary && !campaign.withdrawn;
    const canCancel = isCreator && campaign.status === CampaignStatus.Active;

    return (
        <PageContainer>
            <div className="max-w-4xl mx-auto space-y-6">
                {/* Back Button */}
                <Link to="/campaigns" className="inline-flex items-center gap-2 text-muted-foreground hover:text-foreground">
                    <ArrowLeft className="h-4 w-4" />
                    Back to Campaigns
                </Link>

                {/* Campaign Header */}
                <div className="grid md:grid-cols-2 gap-6">
                    <AspectRatio ratio={16 / 10} className="overflow-hidden rounded-lg">
                        <img
                            src={campaign.imageUrl || "https://images.unsplash.com/photo-1532629345422-7515f3d16bb6?w=800"}
                            alt={campaign.title}
                            className="object-cover w-full h-full"
                        />
                    </AspectRatio>

                    <div className="space-y-4">
                        <div className="flex items-start justify-between">
                            <h1 className="text-2xl font-bold">{campaign.title}</h1>
                            <Badge className={STATUS_COLORS[campaign.status]}>
                                {STATUS_LABELS[campaign.status]}
                            </Badge>
                        </div>

                        <p className="text-muted-foreground">{campaign.description}</p>

                        <Separator />

                        <div className="grid grid-cols-2 gap-4 text-sm">
                            <div className="flex items-center gap-2">
                                <Users className="h-4 w-4 text-muted-foreground" />
                                <span>{campaign.donorCount.toString()} donors</span>
                            </div>
                            <div className="flex items-center gap-2">
                                <Clock className="h-4 w-4 text-muted-foreground" />
                                <span>{isExpired ? "Ended" : deadline.toLocaleDateString()}</span>
                            </div>
                            <div className="flex items-center gap-2 col-span-2">
                                <MapPin className="h-4 w-4 text-muted-foreground" />
                                <span className="truncate">Beneficiary: {campaign.beneficiary.slice(0, 6)}...{campaign.beneficiary.slice(-4)}</span>
                            </div>
                        </div>

                        {/* Total Display */}
                        {campaign.status === CampaignStatus.Finalized || campaign.status === CampaignStatus.Withdrawn ? (
                            <Card className="bg-accent-50 border-accent-200">
                                <CardContent className="p-4">
                                    <div className="flex items-center justify-between">
                                        <span className="text-sm text-accent-700">Total Raised</span>
                                        <span className="text-2xl font-bold text-accent-700">
                                            {campaign.finalTotalPoints.toLocaleString()} HOPE
                                        </span>
                                    </div>
                                </CardContent>
                            </Card>
                        ) : (
                            <Card className="bg-primary-50 border-primary-200">
                                <CardContent className="p-4">
                                    <div className="flex items-center justify-center gap-2 text-primary-700">
                                        <Lock className="h-5 w-5" />
                                        <span>Total amount is encrypted until campaign ends</span>
                                    </div>
                                </CardContent>
                            </Card>
                        )}
                    </div>
                </div>

                {/* Donation Form */}
                {canDonate && isConnected && (
                    <Card>
                        <CardHeader>
                            <CardTitle className="flex items-center gap-2">
                                <Heart className="h-5 w-5 text-primary" />
                                Make a Donation
                            </CardTitle>
                            <CardDescription>
                                Your donation amount will be encrypted and kept private
                            </CardDescription>
                        </CardHeader>
                        <CardContent className="space-y-4">
                            <div className="space-y-2">
                                <Label htmlFor="points">HOPE Points</Label>
                                <Input
                                    id="points"
                                    type="number"
                                    min="1"
                                    value={donationAmount}
                                    onChange={(e) => setDonationAmount(e.target.value)}
                                    placeholder="Enter points to donate"
                                />
                            </div>
                            <Button
                                onClick={handleDonate}
                                disabled={processing || !donationAmount}
                                className="w-full bg-primary hover:bg-primary/90"
                            >
                                {processing ? (
                                    <>
                                        <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                                        Processing...
                                    </>
                                ) : (
                                    "Donate Now"
                                )}
                            </Button>

                            {myDonation?.hasDonated && (
                                <div className="flex items-center gap-2 p-3 bg-green-50 rounded-lg text-green-700">
                                    <CheckCircle className="h-4 w-4" />
                                    <span className="text-sm">You have already donated to this campaign</span>
                                </div>
                            )}
                        </CardContent>
                    </Card>
                )}

                {/* Action Buttons */}
                <div className="flex flex-wrap gap-3">
                    {canFinalize && (
                        <Button onClick={handleRequestFinalize} disabled={processing}>
                            {processing ? <Loader2 className="h-4 w-4 mr-2 animate-spin" /> : null}
                            Request Finalization
                        </Button>
                    )}

                    {canSubmitProof && (
                        <Button onClick={handleSubmitProof} disabled={processing}>
                            {processing ? <Loader2 className="h-4 w-4 mr-2 animate-spin" /> : null}
                            Submit Decryption Proof
                        </Button>
                    )}

                    {canWithdraw && (
                        <Button onClick={handleWithdraw} disabled={processing} className="bg-accent-600 hover:bg-accent-700">
                            {processing ? <Loader2 className="h-4 w-4 mr-2 animate-spin" /> : null}
                            Withdraw Funds
                        </Button>
                    )}

                    {canCancel && (
                        <Button onClick={handleCancel} disabled={processing} variant="destructive">
                            {processing ? <Loader2 className="h-4 w-4 mr-2 animate-spin" /> : null}
                            Cancel Campaign
                        </Button>
                    )}
                </div>

                {/* Donors List */}
                {donors.length > 0 && (
                    <Card>
                        <CardHeader>
                            <CardTitle className="flex items-center gap-2">
                                <Award className="h-5 w-5" />
                                Donors ({donors.length})
                            </CardTitle>
                        </CardHeader>
                        <CardContent>
                            <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                                {donors.slice(0, 12).map((donor, i) => (
                                    <div
                                        key={donor}
                                        className="flex items-center gap-2 p-2 bg-muted rounded-lg"
                                    >
                                        <div className="h-8 w-8 rounded-full bg-primary-100 flex items-center justify-center text-primary-700 font-semibold">
                                            {i + 1}
                                        </div>
                                        <span className="text-sm truncate">
                                            {donor.slice(0, 6)}...{donor.slice(-4)}
                                        </span>
                                    </div>
                                ))}
                            </div>
                            {donors.length > 12 && (
                                <p className="text-sm text-muted-foreground mt-3 text-center">
                                    +{donors.length - 12} more donors
                                </p>
                            )}
                        </CardContent>
                    </Card>
                )}
            </div>
        </PageContainer>
    );
}
