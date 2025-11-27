import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { PageContainer } from "@/components/layout/PageContainer";
import { Card, CardContent, CardFooter, CardHeader } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Skeleton } from "@/components/ui/skeleton";
import { useHopeVault } from "@/hooks/useHopeVault";
import type { Campaign } from "@/hooks/useHopeVault";
import { CampaignStatus } from "@/config/contracts";
import { Search, Users, Clock, Plus, Heart } from "lucide-react";
import { AspectRatio } from "@/components/ui/aspect-ratio";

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
                    {STATUS_LABELS[campaign.status]}
                </Badge>
            </div>
            <CardHeader className="pb-2">
                <h3 className="font-semibold text-lg line-clamp-1">{campaign.title}</h3>
                <p className="text-sm text-muted-foreground line-clamp-2">{campaign.description}</p>
            </CardHeader>
            <CardContent className="pb-2">
                <div className="flex items-center justify-between text-sm text-muted-foreground">
                    <div className="flex items-center gap-1">
                        <Users className="h-4 w-4" />
                        <span>{campaign.donorCount.toString()} donors</span>
                    </div>
                    <div className="flex items-center gap-1">
                        <Clock className="h-4 w-4" />
                        <span>{isExpired ? "Ended" : `${daysLeft} days left`}</span>
                    </div>
                </div>
                {campaign.status === CampaignStatus.Finalized || campaign.status === CampaignStatus.Withdrawn ? (
                    <div className="mt-3 p-2 bg-accent-50 rounded-lg text-center">
                        <span className="text-sm text-accent-700">
                            Total: {campaign.finalTotalPoints.toLocaleString()} points
                        </span>
                    </div>
                ) : (
                    <div className="mt-3 p-2 bg-primary-50 rounded-lg text-center">
                        <span className="text-sm text-primary-700 flex items-center justify-center gap-1">
                            <Heart className="h-4 w-4" /> Encrypted Total
                        </span>
                    </div>
                )}
            </CardContent>
            <CardFooter>
                <Link to={`/campaigns/${campaign.campaignId}`} className="w-full">
                    <Button variant="outline" className="w-full">View Details</Button>
                </Link>
            </CardFooter>
        </Card>
    );
}

export function Campaigns() {
    const { getAllCampaigns } = useHopeVault();
    const [campaigns, setCampaigns] = useState<Campaign[]>([]);
    const [loading, setLoading] = useState(true);
    const [searchQuery, setSearchQuery] = useState("");
    const [activeTab, setActiveTab] = useState("all");

    useEffect(() => {
        loadCampaigns();
    }, []);

    const loadCampaigns = async () => {
        setLoading(true);
        try {
            const data = await getAllCampaigns();
            setCampaigns(data);
        } catch (err) {
            console.error("Failed to load campaigns:", err);
        } finally {
            setLoading(false);
        }
    };

    const filteredCampaigns = campaigns.filter(c => {
        const matchesSearch = c.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
            c.description.toLowerCase().includes(searchQuery.toLowerCase());

        if (!matchesSearch) return false;

        switch (activeTab) {
            case "active":
                return c.status === CampaignStatus.Active;
            case "completed":
                return c.status === CampaignStatus.Finalized || c.status === CampaignStatus.Withdrawn;
            default:
                return true;
        }
    });

    return (
        <PageContainer>
            <div className="space-y-6">
                {/* Header */}
                <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
                    <div>
                        <h1 className="text-3xl font-bold text-neutral-900">Charity Campaigns</h1>
                        <p className="text-muted-foreground mt-1">Support causes that matter with encrypted donations</p>
                    </div>
                    <Link to="/create">
                        <Button className="gap-2 bg-primary hover:bg-primary/90">
                            <Plus className="h-4 w-4" />
                            Create Campaign
                        </Button>
                    </Link>
                </div>

                {/* Search and Filter */}
                <div className="flex flex-col sm:flex-row gap-4">
                    <div className="relative flex-1">
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                        <Input
                            placeholder="Search campaigns..."
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                            className="pl-9"
                        />
                    </div>
                    <Tabs value={activeTab} onValueChange={setActiveTab}>
                        <TabsList>
                            <TabsTrigger value="all">All</TabsTrigger>
                            <TabsTrigger value="active">Active</TabsTrigger>
                            <TabsTrigger value="completed">Completed</TabsTrigger>
                        </TabsList>
                    </Tabs>
                </div>

                {/* Campaign Grid */}
                {loading ? (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                        {[1, 2, 3, 4, 5, 6].map((i) => (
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
                ) : filteredCampaigns.length === 0 ? (
                    <div className="text-center py-12">
                        <Heart className="h-16 w-16 text-muted-foreground mx-auto mb-4" />
                        <h3 className="text-xl font-semibold mb-2">No campaigns found</h3>
                        <p className="text-muted-foreground mb-4">
                            {searchQuery ? "Try a different search term" : "Be the first to create a campaign!"}
                        </p>
                        <Link to="/create">
                            <Button>Create Campaign</Button>
                        </Link>
                    </div>
                ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                        {filteredCampaigns.map((campaign) => (
                            <CampaignCard key={campaign.campaignId} campaign={campaign} />
                        ))}
                    </div>
                )}
            </div>
        </PageContainer>
    );
}
