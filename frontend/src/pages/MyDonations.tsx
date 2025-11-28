import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { PageContainer } from "@/components/layout/PageContainer";
import { Card, CardContent, CardFooter, CardHeader } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { AspectRatio } from "@/components/ui/aspect-ratio";
import { useHopeVault } from "@/hooks/useHopeVault";
import type { Campaign, DonorInfo } from "@/hooks/useHopeVault";
import { useWallet } from "@/hooks/useWallet";
import { CampaignStatus } from "@/config/contracts";
import { Lock, Heart, Clock, ExternalLink, Award, Calendar } from "lucide-react";

interface MyDonation {
    campaign: Campaign;
    donorInfo: DonorInfo;
}

const STATUS_LABELS: Record<CampaignStatus, string> = {
    [CampaignStatus.Active]: "Active",
    [CampaignStatus.PendingFinalize]: "Pending",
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

function DonationCard({ donation }: { donation: MyDonation }) {
    const { campaign, donorInfo } = donation;
    const donatedAt = new Date(Number(donorInfo.firstDonatedAt) * 1000);

    return (
        <Card className="overflow-hidden hover:shadow-lg transition-shadow">
            <div className="relative">
                <AspectRatio ratio={16 / 9}>
                    <img
                        src={campaign.imageUrl || "https://images.unsplash.com/photo-1532629345422-7515f3d16bb6?w=800"}
                        alt={campaign.title}
                        className="object-cover w-full h-full"
                    />
                </AspectRatio>
                <Badge className={`absolute top-2 right-2 ${STATUS_COLORS[campaign.status]}`}>
                    {STATUS_LABELS[campaign.status]}
                </Badge>
                <div className="absolute top-2 left-2">
                    <Badge className="bg-primary-500 text-white">
                        <Heart className="h-3 w-3 mr-1 fill-current" />
                        Donated
                    </Badge>
                </div>
            </div>
            <CardHeader className="pb-2">
                <h3 className="font-semibold text-lg line-clamp-1">{campaign.title}</h3>
                <p className="text-sm text-muted-foreground line-clamp-2">{campaign.description}</p>
            </CardHeader>
            <CardContent className="pb-2 space-y-3">
                {/* Donation Info */}
                <div className="bg-primary-50 rounded-lg p-3">
                    <div className="flex items-center gap-2 text-primary-700">
                        <Lock className="h-4 w-4" />
                        <span className="text-sm font-medium">Your donation is encrypted</span>
                    </div>
                </div>

                {/* Donation Time */}
                <div className="flex items-center gap-2 text-sm text-muted-foreground">
                    <Calendar className="h-4 w-4" />
                    <span>Donated on {donatedAt.toLocaleDateString()}</span>
                </div>

                {/* Campaign Total (if finalized) */}
                {(campaign.status === CampaignStatus.Finalized || campaign.status === CampaignStatus.Withdrawn) && (
                    <div className="flex items-center justify-between p-2 bg-accent-50 rounded-lg">
                        <span className="text-sm text-accent-700">Campaign Total</span>
                        <span className="font-semibold text-accent-700">
                            {campaign.finalTotalPoints.toLocaleString()} HOPE
                        </span>
                    </div>
                )}
            </CardContent>
            <CardFooter>
                <Link to={`/campaigns/${campaign.campaignId}`} className="w-full">
                    <Button variant="outline" className="w-full gap-2">
                        <ExternalLink className="h-4 w-4" />
                        View Campaign
                    </Button>
                </Link>
            </CardFooter>
        </Card>
    );
}

export function MyDonations() {
    const { address, isConnected } = useWallet();
    const { getAllCampaigns, getDonorInfo } = useHopeVault();

    const [donations, setDonations] = useState<MyDonation[]>([]);
    const [loading, setLoading] = useState(true);
    const [stats, setStats] = useState({ totalDonations: 0, activeCampaigns: 0 });

    useEffect(() => {
        if (isConnected && address) {
            loadMyDonations();
        }
    }, [isConnected, address]);

    const loadMyDonations = async () => {
        if (!address) return;
        setLoading(true);
        try {
            const allCampaigns = await getAllCampaigns();
            const myDonations: MyDonation[] = [];

            for (const campaign of allCampaigns) {
                const donorInfo = await getDonorInfo(campaign.campaignId, address);
                if (donorInfo.hasDonated) {
                    myDonations.push({ campaign, donorInfo });
                }
            }

            // Sort by donation time (most recent first)
            myDonations.sort((a, b) =>
                Number(b.donorInfo.lastDonatedAt) - Number(a.donorInfo.lastDonatedAt)
            );

            setDonations(myDonations);

            // Calculate stats
            const activeCampaigns = myDonations.filter(
                d => d.campaign.status === CampaignStatus.Active
            ).length;
            setStats({
                totalDonations: myDonations.length,
                activeCampaigns
            });
        } catch (err) {
            console.error("Failed to load donations:", err);
        } finally {
            setLoading(false);
        }
    };

    if (!isConnected) {
        return (
            <PageContainer>
                <div className="flex flex-col items-center justify-center min-h-[400px] text-center">
                    <Lock className="h-16 w-16 text-muted-foreground mb-4" />
                    <h2 className="text-2xl font-bold mb-2">Connect Your Wallet</h2>
                    <p className="text-muted-foreground">Please connect your wallet to view your donations.</p>
                </div>
            </PageContainer>
        );
    }

    return (
        <PageContainer>
            <div className="space-y-6">
                {/* Header */}
                <div>
                    <h1 className="text-3xl font-bold text-neutral-900">My Donations</h1>
                    <p className="text-muted-foreground mt-1">Track all your charitable contributions</p>
                </div>

                {/* Stats Cards */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <Card className="bg-gradient-to-br from-primary-100 to-primary-50">
                        <CardContent className="p-4">
                            <div className="flex items-center gap-3">
                                <div className="p-2 bg-primary-200 rounded-lg">
                                    <Heart className="h-5 w-5 text-primary-700" />
                                </div>
                                <div>
                                    <p className="text-sm text-primary-600">Total Donations</p>
                                    <p className="text-2xl font-bold text-primary-700">
                                        {loading ? "..." : stats.totalDonations}
                                    </p>
                                </div>
                            </div>
                        </CardContent>
                    </Card>

                    <Card className="bg-gradient-to-br from-green-100 to-green-50">
                        <CardContent className="p-4">
                            <div className="flex items-center gap-3">
                                <div className="p-2 bg-green-200 rounded-lg">
                                    <Clock className="h-5 w-5 text-green-700" />
                                </div>
                                <div>
                                    <p className="text-sm text-green-600">Active Campaigns</p>
                                    <p className="text-2xl font-bold text-green-700">
                                        {loading ? "..." : stats.activeCampaigns}
                                    </p>
                                </div>
                            </div>
                        </CardContent>
                    </Card>

                    <Card className="bg-gradient-to-br from-accent-100 to-accent-50">
                        <CardContent className="p-4">
                            <div className="flex items-center gap-3">
                                <div className="p-2 bg-accent-200 rounded-lg">
                                    <Award className="h-5 w-5 text-accent-700" />
                                </div>
                                <div>
                                    <p className="text-sm text-accent-600">Privacy Status</p>
                                    <p className="text-lg font-bold text-accent-700 flex items-center gap-1">
                                        <Lock className="h-4 w-4" />
                                        Encrypted
                                    </p>
                                </div>
                            </div>
                        </CardContent>
                    </Card>
                </div>

                {/* Donations Grid */}
                {loading ? (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                        {[1, 2, 3].map((i) => (
                            <Card key={i}>
                                <Skeleton className="h-48 w-full" />
                                <CardHeader>
                                    <Skeleton className="h-6 w-3/4" />
                                    <Skeleton className="h-4 w-full mt-2" />
                                </CardHeader>
                                <CardFooter>
                                    <Skeleton className="h-10 w-full" />
                                </CardFooter>
                            </Card>
                        ))}
                    </div>
                ) : donations.length === 0 ? (
                    <Card className="py-12">
                        <div className="text-center">
                            <Heart className="h-16 w-16 text-muted-foreground mx-auto mb-4" />
                            <h3 className="text-xl font-semibold mb-2">No Donations Yet</h3>
                            <p className="text-muted-foreground mb-4">
                                Start making a difference by donating to a campaign
                            </p>
                            <Link to="/campaigns">
                                <Button className="gap-2">
                                    <Heart className="h-4 w-4" />
                                    Browse Campaigns
                                </Button>
                            </Link>
                        </div>
                    </Card>
                ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                        {donations.map((donation) => (
                            <DonationCard key={donation.campaign.campaignId} donation={donation} />
                        ))}
                    </div>
                )}
            </div>
        </PageContainer>
    );
}
