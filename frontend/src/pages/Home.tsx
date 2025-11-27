import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { LampContainer } from "@/components/aceternity/Lamp";
import { TextGenerateEffect } from "@/components/aceternity/TextGenerateEffect";
import { MagicCard } from "@/components/magic/MagicCard";
import { PageContainer } from "@/components/layout/PageContainer";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Badge } from "@/components/ui/badge";
import { AspectRatio } from "@/components/ui/aspect-ratio";
import { Lock, Heart, Zap, ShieldCheck, Users, Clock } from "lucide-react";
import { motion } from "framer-motion";
import { useHopeVault } from "@/hooks/useHopeVault";
import type { Campaign } from "@/hooks/useHopeVault";
import { CampaignStatus } from "@/config/contracts";

const STATUS_COLORS: Record<number, string> = {
    [CampaignStatus.Active]: "bg-green-100 text-green-700",
    [CampaignStatus.PendingFinalize]: "bg-yellow-100 text-yellow-700",
    [CampaignStatus.Finalized]: "bg-blue-100 text-blue-700",
    [CampaignStatus.Withdrawn]: "bg-gray-100 text-gray-700",
    [CampaignStatus.Cancelled]: "bg-red-100 text-red-700"
};

function CampaignCard({ campaign }: { campaign: Campaign }) {
    const deadline = new Date(Number(campaign.deadline) * 1000);
    const now = new Date();
    const isExpired = deadline < now;
    const daysLeft = Math.max(0, Math.ceil((deadline.getTime() - now.getTime()) / (1000 * 60 * 60 * 24)));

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
                    {campaign.status === CampaignStatus.Active ? "Active" : "Ended"}
                </Badge>
            </div>
            <CardHeader className="p-4">
                <CardTitle className="text-lg line-clamp-1">{campaign.title}</CardTitle>
            </CardHeader>
            <CardContent className="p-4 pt-0">
                <p className="text-sm text-muted-foreground line-clamp-2 mb-3">{campaign.description}</p>
                <div className="flex items-center justify-between text-sm text-muted-foreground">
                    <span className="flex items-center gap-1">
                        <Users className="h-3 w-3" />
                        {campaign.donorCount.toString()} donors
                    </span>
                    <span className="flex items-center gap-1">
                        <Clock className="h-3 w-3" />
                        {isExpired ? "Ended" : `${daysLeft}d left`}
                    </span>
                </div>
                <div className="mt-3 p-2 bg-primary-50 rounded-lg text-center">
                    <span className="text-sm text-primary-700 flex items-center justify-center gap-1">
                        <Lock className="h-3 w-3" /> Amount Encrypted
                    </span>
                </div>
            </CardContent>
            <CardFooter className="p-4 bg-slate-50 dark:bg-slate-900">
                <Link to={`/campaigns/${campaign.campaignId}`} className="w-full">
                    <Button className="w-full bg-primary hover:bg-primary/90">Donate Now</Button>
                </Link>
            </CardFooter>
        </Card>
    );
}

export function Home() {
    const { getAllCampaigns } = useHopeVault();
    const [campaigns, setCampaigns] = useState<Campaign[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        loadCampaigns();
    }, []);

    const loadCampaigns = async () => {
        setLoading(true);
        try {
            const data = await getAllCampaigns();
            // Show only active campaigns, max 4
            const activeCampaigns = data
                .filter(c => c.status === CampaignStatus.Active)
                .slice(0, 4);
            setCampaigns(activeCampaigns);
        } catch (err) {
            console.error("Failed to load campaigns:", err);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="flex flex-col min-h-screen">
            {/* Hero Section */}
            <LampContainer className="pt-32">
                <motion.h1
                    initial={{ opacity: 0.5, y: 100 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    transition={{
                        delay: 0.3,
                        duration: 0.8,
                        ease: "easeInOut",
                    }}
                    className="mt-8 bg-gradient-to-br from-slate-300 to-slate-500 py-4 bg-clip-text text-center text-4xl font-medium tracking-tight text-transparent md:text-7xl"
                >
                    HopeVault
                </motion.h1>
                <div className="mt-4 max-w-2xl text-center">
                    <TextGenerateEffect
                        words="Let love pass in privacy. FHE encryption protects every donation."
                        className="text-slate-300 font-normal text-lg md:text-xl"
                    />
                </div>
                <div className="mt-8 flex gap-4">
                    <Link to="/campaigns">
                        <Button size="lg" className="bg-primary hover:bg-primary-600 text-white font-bold">
                            Start Donating
                        </Button>
                    </Link>
                    <Link to="/create">
                        <Button size="lg" variant="outline" className="border-primary text-primary hover:bg-primary-50">
                            Create Campaign
                        </Button>
                    </Link>
                </div>
            </LampContainer>

            <PageContainer>
                {/* Features Section */}
                <section className="py-12">
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                        <MagicCard className="p-6 flex flex-col items-center text-center gap-4 bg-white dark:bg-slate-900">
                            <div className="p-3 rounded-full bg-primary-100 text-primary-600">
                                <ShieldCheck className="h-8 w-8" />
                            </div>
                            <h3 className="text-xl font-bold">Privacy Protected</h3>
                            <p className="text-muted-foreground">
                                Donation amounts are fully encrypted using FHE. Only the final total is revealed.
                            </p>
                        </MagicCard>
                        <MagicCard className="p-6 flex flex-col items-center text-center gap-4 bg-white dark:bg-slate-900">
                            <div className="p-3 rounded-full bg-secondary-100 text-secondary-600">
                                <Heart className="h-8 w-8" />
                            </div>
                            <h3 className="text-xl font-bold">Transparent Process</h3>
                            <p className="text-muted-foreground">
                                While amounts are hidden, the flow of funds is verifiable on-chain.
                            </p>
                        </MagicCard>
                        <MagicCard className="p-6 flex flex-col items-center text-center gap-4 bg-white dark:bg-slate-900">
                            <div className="p-3 rounded-full bg-accent-100 text-accent-600">
                                <Zap className="h-8 w-8" />
                            </div>
                            <h3 className="text-xl font-bold">Instant Impact</h3>
                            <p className="text-muted-foreground">
                                Smart contracts ensure funds reach beneficiaries automatically upon campaign end.
                            </p>
                        </MagicCard>
                    </div>
                </section>

                {/* Popular Campaigns Section */}
                <section className="py-12">
                    <div className="flex items-center justify-between mb-8">
                        <h2 className="text-3xl font-bold tracking-tight">Popular Campaigns</h2>
                        <Link to="/campaigns">
                            <Button variant="link" className="text-primary">View All &rarr;</Button>
                        </Link>
                    </div>

                    {loading ? (
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                            {[1, 2, 3, 4].map((i) => (
                                <Card key={i}>
                                    <Skeleton className="aspect-video w-full" />
                                    <CardHeader className="p-4">
                                        <Skeleton className="h-6 w-3/4" />
                                    </CardHeader>
                                    <CardContent className="p-4 pt-0">
                                        <Skeleton className="h-4 w-full mb-2" />
                                        <Skeleton className="h-4 w-2/3" />
                                    </CardContent>
                                    <CardFooter className="p-4">
                                        <Skeleton className="h-10 w-full" />
                                    </CardFooter>
                                </Card>
                            ))}
                        </div>
                    ) : campaigns.length === 0 ? (
                        <div className="text-center py-12">
                            <Heart className="h-16 w-16 text-muted-foreground mx-auto mb-4" />
                            <h3 className="text-xl font-semibold mb-2">No Active Campaigns</h3>
                            <p className="text-muted-foreground mb-4">
                                Be the first to create a campaign and make a difference!
                            </p>
                            <Link to="/create">
                                <Button>Create Campaign</Button>
                            </Link>
                        </div>
                    ) : (
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                            {campaigns.map((campaign) => (
                                <CampaignCard key={campaign.campaignId} campaign={campaign} />
                            ))}
                        </div>
                    )}
                </section>
            </PageContainer>
        </div>
    );
}
