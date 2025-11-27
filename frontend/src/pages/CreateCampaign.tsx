import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { PageContainer } from "@/components/layout/PageContainer";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useHopeVault } from "@/hooks/useHopeVault";
import { useWallet } from "@/hooks/useWallet";
import { toast } from "sonner";
import { Lock, PlusCircle, Loader2, Image as ImageIcon, Info } from "lucide-react";

const DURATION_OPTIONS = [
    { label: "1 Day", value: "86400" },
    { label: "3 Days", value: "259200" },
    { label: "7 Days", value: "604800" },
    { label: "14 Days", value: "1209600" },
    { label: "30 Days", value: "2592000" },
];

export function CreateCampaign() {
    const navigate = useNavigate();
    const { address, isConnected } = useWallet();
    const { createCampaign } = useHopeVault();

    const [title, setTitle] = useState("");
    const [description, setDescription] = useState("");
    const [imageUrl, setImageUrl] = useState("");
    const [beneficiary, setBeneficiary] = useState("");
    const [useMyAddress, setUseMyAddress] = useState(false);
    const [duration, setDuration] = useState("604800"); // Default 7 days
    const [processing, setProcessing] = useState(false);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();

        if (!title.trim()) {
            toast.error("Please enter a campaign title");
            return;
        }

        if (!description.trim()) {
            toast.error("Please enter a campaign description");
            return;
        }

        const actualBeneficiary = useMyAddress ? address : beneficiary;
        if (!actualBeneficiary || !actualBeneficiary.startsWith("0x")) {
            toast.error("Please enter a valid beneficiary address");
            return;
        }

        // Generate a unique campaign ID
        const campaignId = `campaign-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;

        setProcessing(true);
        try {
            await createCampaign(
                campaignId,
                title.trim(),
                description.trim(),
                imageUrl.trim() || "",
                actualBeneficiary,
                BigInt(duration)
            );
            // Toast notifications are handled by useHopeVault
            navigate(`/campaigns/${campaignId}`);
        } catch {
            // Error toast is handled by useHopeVault
        } finally {
            setProcessing(false);
        }
    };

    if (!isConnected) {
        return (
            <PageContainer>
                <div className="flex flex-col items-center justify-center min-h-[400px] text-center">
                    <Lock className="h-16 w-16 text-muted-foreground mb-4" />
                    <h2 className="text-2xl font-bold mb-2">Connect Your Wallet</h2>
                    <p className="text-muted-foreground">Please connect your wallet to create a campaign.</p>
                </div>
            </PageContainer>
        );
    }

    return (
        <PageContainer>
            <div className="max-w-2xl mx-auto space-y-6">
                <div>
                    <h1 className="text-3xl font-bold text-neutral-900">Create Campaign</h1>
                    <p className="text-muted-foreground mt-1">Start a new charity campaign with encrypted donations</p>
                </div>

                <form onSubmit={handleSubmit}>
                    <Card>
                        <CardHeader>
                            <CardTitle className="flex items-center gap-2">
                                <PlusCircle className="h-5 w-5" />
                                Campaign Details
                            </CardTitle>
                            <CardDescription>
                                Fill in the information about your charity campaign
                            </CardDescription>
                        </CardHeader>
                        <CardContent className="space-y-6">
                            {/* Title */}
                            <div className="space-y-2">
                                <Label htmlFor="title">Campaign Title *</Label>
                                <Input
                                    id="title"
                                    value={title}
                                    onChange={(e) => setTitle(e.target.value)}
                                    placeholder="e.g., Build a School in Rural Areas"
                                    maxLength={100}
                                />
                            </div>

                            {/* Description */}
                            <div className="space-y-2">
                                <Label htmlFor="description">Description *</Label>
                                <textarea
                                    id="description"
                                    value={description}
                                    onChange={(e) => setDescription(e.target.value)}
                                    placeholder="Describe your campaign and how the funds will be used..."
                                    className="w-full min-h-[120px] rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
                                    maxLength={1000}
                                />
                                <p className="text-xs text-muted-foreground text-right">
                                    {description.length}/1000
                                </p>
                            </div>

                            {/* Image URL */}
                            <div className="space-y-2">
                                <Label htmlFor="imageUrl" className="flex items-center gap-2">
                                    <ImageIcon className="h-4 w-4" />
                                    Cover Image URL (optional)
                                </Label>
                                <Input
                                    id="imageUrl"
                                    value={imageUrl}
                                    onChange={(e) => setImageUrl(e.target.value)}
                                    placeholder="https://example.com/image.jpg"
                                    type="url"
                                />
                            </div>

                            {/* Beneficiary */}
                            <div className="space-y-2">
                                <Label htmlFor="beneficiary">Beneficiary Address *</Label>
                                <Input
                                    id="beneficiary"
                                    value={useMyAddress ? address || "" : beneficiary}
                                    onChange={(e) => setBeneficiary(e.target.value)}
                                    placeholder="0x..."
                                    disabled={useMyAddress}
                                />
                                <div className="flex items-center space-x-2">
                                    <Checkbox
                                        id="useMyAddress"
                                        checked={useMyAddress}
                                        onCheckedChange={(checked) => setUseMyAddress(checked as boolean)}
                                    />
                                    <label
                                        htmlFor="useMyAddress"
                                        className="text-sm text-muted-foreground cursor-pointer"
                                    >
                                        Use my wallet address as beneficiary
                                    </label>
                                </div>
                            </div>

                            {/* Duration */}
                            <div className="space-y-2">
                                <Label htmlFor="duration">Campaign Duration *</Label>
                                <Select value={duration} onValueChange={setDuration}>
                                    <SelectTrigger>
                                        <SelectValue placeholder="Select duration" />
                                    </SelectTrigger>
                                    <SelectContent>
                                        {DURATION_OPTIONS.map((opt) => (
                                            <SelectItem key={opt.value} value={opt.value}>
                                                {opt.label}
                                            </SelectItem>
                                        ))}
                                    </SelectContent>
                                </Select>
                            </div>

                            {/* Info Box */}
                            <div className="bg-primary-50 rounded-lg p-4 flex gap-3">
                                <Info className="h-5 w-5 text-primary-600 shrink-0 mt-0.5" />
                                <div className="text-sm text-primary-700">
                                    <p className="font-medium mb-1">How it works:</p>
                                    <ul className="list-disc list-inside space-y-1 text-primary-600">
                                        <li>All donation amounts are encrypted using FHE</li>
                                        <li>The total is only revealed after the campaign ends</li>
                                        <li>The beneficiary can withdraw funds after finalization</li>
                                    </ul>
                                </div>
                            </div>

                            <Button
                                type="submit"
                                disabled={processing || !title || !description}
                                className="w-full bg-primary hover:bg-primary/90"
                                size="lg"
                            >
                                {processing ? (
                                    <>
                                        <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                                        Creating Campaign...
                                    </>
                                ) : (
                                    "Create Campaign"
                                )}
                            </Button>
                        </CardContent>
                    </Card>
                </form>
            </div>
        </PageContainer>
    );
}
