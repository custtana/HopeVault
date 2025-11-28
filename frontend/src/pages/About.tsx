import { PageContainer } from "@/components/layout/PageContainer";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { AspectRatio } from "@/components/ui/aspect-ratio";
import {
    Shield, Heart, Eye, Lock, Wallet, CheckCircle,
    Globe, Users, FileText, ArrowRight
} from "lucide-react";

export function About() {
    return (
        <PageContainer>
            <div className="max-w-4xl mx-auto space-y-12">
                {/* Hero Section */}
                <div className="text-center space-y-4">
                    <h1 className="text-4xl font-bold text-neutral-900">
                        About HopeVault
                    </h1>
                    <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
                        A transparent charity platform powered by Fully Homomorphic Encryption (FHE),
                        ensuring donor privacy while maintaining complete accountability.
                    </p>
                </div>

                {/* Tutorial Video */}
                <Card className="overflow-hidden">
                    <CardHeader>
                        <CardTitle className="flex items-center gap-2">
                            <Globe className="h-5 w-5 text-primary" />
                            How It Works
                        </CardTitle>
                    </CardHeader>
                    <CardContent>
                        <AspectRatio ratio={16 / 9} className="bg-muted rounded-lg overflow-hidden">
                            <video
                                controls
                                className="w-full h-full"
                                preload="metadata"
                            >
                                <source src="/usage.mp4" type="video/mp4" />
                                Your browser does not support the video tag.
                            </video>
                        </AspectRatio>
                        <p className="text-sm text-muted-foreground mt-4 text-center">
                            Watch our tutorial to learn how to use HopeVault for secure, private donations.
                        </p>
                    </CardContent>
                </Card>

                {/* Our Vision */}
                <Card>
                    <CardHeader>
                        <CardTitle className="flex items-center gap-2">
                            <Eye className="h-5 w-5 text-primary" />
                            Our Vision
                        </CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-4">
                        <p className="text-muted-foreground leading-relaxed">
                            HopeVault reimagines charitable giving by combining blockchain transparency
                            with cutting-edge privacy technology. We believe that donors should have
                            complete privacy over their contribution amounts while still ensuring
                            that charities remain fully accountable for how funds are used.
                        </p>
                        <div className="grid md:grid-cols-3 gap-4 pt-4">
                            <div className="flex flex-col items-center text-center p-4 bg-primary-50 rounded-lg">
                                <Shield className="h-8 w-8 text-primary mb-2" />
                                <h3 className="font-semibold">Privacy First</h3>
                                <p className="text-sm text-muted-foreground">
                                    Individual donation amounts are encrypted and never revealed
                                </p>
                            </div>
                            <div className="flex flex-col items-center text-center p-4 bg-secondary-50 rounded-lg">
                                <CheckCircle className="h-8 w-8 text-secondary-600 mb-2" />
                                <h3 className="font-semibold">Full Transparency</h3>
                                <p className="text-sm text-muted-foreground">
                                    Total funds raised are publicly verifiable on-chain
                                </p>
                            </div>
                            <div className="flex flex-col items-center text-center p-4 bg-accent-50 rounded-lg">
                                <Lock className="h-8 w-8 text-accent-600 mb-2" />
                                <h3 className="font-semibold">Trustless Security</h3>
                                <p className="text-sm text-muted-foreground">
                                    No central authority controls your donations
                                </p>
                            </div>
                        </div>
                    </CardContent>
                </Card>

                {/* How to Donate */}
                <Card>
                    <CardHeader>
                        <CardTitle className="flex items-center gap-2">
                            <Heart className="h-5 w-5 text-primary" />
                            How to Donate
                        </CardTitle>
                    </CardHeader>
                    <CardContent>
                        <div className="space-y-6">
                            <div className="flex items-start gap-4">
                                <div className="flex-shrink-0 w-10 h-10 rounded-full bg-primary text-white flex items-center justify-center font-bold">
                                    1
                                </div>
                                <div>
                                    <h3 className="font-semibold flex items-center gap-2">
                                        <Wallet className="h-4 w-4" />
                                        Connect Your Wallet
                                    </h3>
                                    <p className="text-muted-foreground">
                                        Use MetaMask, Rainbow, or any WalletConnect-compatible wallet
                                        to connect to HopeVault on Ethereum Sepolia testnet.
                                    </p>
                                </div>
                            </div>

                            <div className="flex items-start gap-4">
                                <div className="flex-shrink-0 w-10 h-10 rounded-full bg-primary text-white flex items-center justify-center font-bold">
                                    2
                                </div>
                                <div>
                                    <h3 className="font-semibold">Deposit ETH for HOPE Points</h3>
                                    <p className="text-muted-foreground">
                                        Navigate to "My Wallet" and deposit ETH to receive HOPE points.
                                        The exchange rate is 1 ETH = 1,000 HOPE points. Your balance
                                        is encrypted using FHE technology.
                                    </p>
                                </div>
                            </div>

                            <div className="flex items-start gap-4">
                                <div className="flex-shrink-0 w-10 h-10 rounded-full bg-primary text-white flex items-center justify-center font-bold">
                                    3
                                </div>
                                <div>
                                    <h3 className="font-semibold">Choose a Campaign</h3>
                                    <p className="text-muted-foreground">
                                        Browse active campaigns on the "Campaigns" page. Each campaign
                                        shows its goal, deadline, and the number of donors (but not
                                        individual amounts).
                                    </p>
                                </div>
                            </div>

                            <div className="flex items-start gap-4">
                                <div className="flex-shrink-0 w-10 h-10 rounded-full bg-primary text-white flex items-center justify-center font-bold">
                                    4
                                </div>
                                <div>
                                    <h3 className="font-semibold">Make Your Donation</h3>
                                    <p className="text-muted-foreground">
                                        Enter the amount of HOPE points you wish to donate. Your
                                        donation is encrypted before being sent to the blockchain,
                                        ensuring your contribution amount remains private.
                                    </p>
                                </div>
                            </div>

                            <div className="bg-primary-50 rounded-lg p-4 flex items-center gap-3">
                                <ArrowRight className="h-5 w-5 text-primary shrink-0" />
                                <p className="text-sm text-primary-700">
                                    <strong>Tip:</strong> You can donate multiple times to the same
                                    campaign. Each donation is independently encrypted.
                                </p>
                            </div>
                        </div>
                    </CardContent>
                </Card>

                {/* Fund Transparency */}
                <Card>
                    <CardHeader>
                        <CardTitle className="flex items-center gap-2">
                            <FileText className="h-5 w-5 text-primary" />
                            Fund Usage & Transparency
                        </CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-6">
                        <p className="text-muted-foreground leading-relaxed">
                            HopeVault ensures complete transparency in how donated funds are used
                            while preserving individual donor privacy. Here's how it works:
                        </p>

                        <div className="space-y-4">
                            <div className="border-l-4 border-primary pl-4">
                                <h3 className="font-semibold">Campaign Finalization</h3>
                                <p className="text-sm text-muted-foreground">
                                    When a campaign ends, the encrypted total is decrypted using
                                    FHE technology. This reveals only the aggregate amount raised,
                                    not individual contributions.
                                </p>
                            </div>

                            <div className="border-l-4 border-secondary pl-4">
                                <h3 className="font-semibold">On-Chain Records</h3>
                                <p className="text-sm text-muted-foreground">
                                    All transactions are recorded on the Ethereum blockchain.
                                    Anyone can verify the total funds raised, the beneficiary
                                    address, and when withdrawals occur.
                                </p>
                            </div>

                            <div className="border-l-4 border-accent pl-4">
                                <h3 className="font-semibold">Beneficiary Withdrawal</h3>
                                <p className="text-sm text-muted-foreground">
                                    After finalization, only the designated beneficiary can
                                    withdraw the funds. The withdrawal transaction is publicly
                                    visible on the blockchain.
                                </p>
                            </div>

                            <div className="border-l-4 border-green-500 pl-4">
                                <h3 className="font-semibold">Audit Trail</h3>
                                <p className="text-sm text-muted-foreground">
                                    Every action—donations, finalizations, withdrawals—creates
                                    an immutable record that can be audited by anyone, ensuring
                                    charities remain accountable.
                                </p>
                            </div>
                        </div>

                        <div className="bg-neutral-100 rounded-lg p-6 mt-6">
                            <h3 className="font-semibold flex items-center gap-2 mb-3">
                                <Users className="h-5 w-5" />
                                The FHE Advantage
                            </h3>
                            <p className="text-sm text-muted-foreground leading-relaxed">
                                Fully Homomorphic Encryption (FHE) allows us to perform
                                computations on encrypted data. This means we can calculate
                                the total donations without ever decrypting individual
                                amounts. Your privacy is mathematically guaranteed, not
                                just promised.
                            </p>
                        </div>
                    </CardContent>
                </Card>

                {/* Technology */}
                <Card>
                    <CardHeader>
                        <CardTitle className="flex items-center gap-2">
                            <Shield className="h-5 w-5 text-primary" />
                            Built with Zama fhEVM
                        </CardTitle>
                    </CardHeader>
                    <CardContent>
                        <p className="text-muted-foreground leading-relaxed mb-4">
                            HopeVault is built on Zama's fhEVM, which brings Fully Homomorphic
                            Encryption to the Ethereum Virtual Machine. This cutting-edge
                            technology enables:
                        </p>
                        <ul className="space-y-2 text-muted-foreground">
                            <li className="flex items-start gap-2">
                                <CheckCircle className="h-4 w-4 text-green-500 mt-1 shrink-0" />
                                <span>Encrypted on-chain computations without revealing underlying data</span>
                            </li>
                            <li className="flex items-start gap-2">
                                <CheckCircle className="h-4 w-4 text-green-500 mt-1 shrink-0" />
                                <span>Solidity-native encryption operations for seamless integration</span>
                            </li>
                            <li className="flex items-start gap-2">
                                <CheckCircle className="h-4 w-4 text-green-500 mt-1 shrink-0" />
                                <span>Mathematical proof of privacy, not trust-based promises</span>
                            </li>
                            <li className="flex items-start gap-2">
                                <CheckCircle className="h-4 w-4 text-green-500 mt-1 shrink-0" />
                                <span>Self-relaying decryption without centralized oracles</span>
                            </li>
                        </ul>
                    </CardContent>
                </Card>

                {/* Footer Note */}
                <div className="text-center text-sm text-muted-foreground pb-8">
                    <p>
                        HopeVault is a demonstration project showcasing the potential of
                        FHE technology in charitable applications.
                    </p>
                    <p className="mt-2">
                        Deployed on Ethereum Sepolia Testnet
                    </p>
                </div>
            </div>
        </PageContainer>
    );
}
