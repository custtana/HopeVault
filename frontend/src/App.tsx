import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { Home } from "@/pages/Home";
import { Campaigns } from "@/pages/Campaigns";
import { CampaignDetail } from "@/pages/CampaignDetail";
import { MyWallet } from "@/pages/MyWallet";
import { MyDonations } from "@/pages/MyDonations";
import { CreateCampaign } from "@/pages/CreateCampaign";
import { About } from "@/pages/About";
import { Toaster } from "@/components/ui/sonner";

function App() {
  return (
    <Router>
      <div className="flex min-h-screen flex-col bg-background font-sans antialiased">
        <Navbar />
        <main className="flex-1">
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/campaigns" element={<Campaigns />} />
            <Route path="/campaigns/:id" element={<CampaignDetail />} />
            <Route path="/wallet" element={<MyWallet />} />
            <Route path="/donations" element={<MyDonations />} />
            <Route path="/create" element={<CreateCampaign />} />
            <Route path="/about" element={<About />} />
          </Routes>
        </main>
        <Footer />
        <Toaster />
      </div>
    </Router>
  );
}

export default App;
