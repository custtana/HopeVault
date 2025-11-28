const { ethers } = require("hardhat");

const CAMPAIGNS = [
  {
    id: "hope-school-2024",
    title: "Build Hope School in Rural Kenya",
    description: "Help us build a school for 500 children in rural Kenya. Your donation provides education, meals, and a brighter future for underprivileged kids.",
    imageUrl: "https://images.unsplash.com/photo-1497486751825-1233686d5d80?w=800",
    duration: 30 * 24 * 60 * 60 // 30 days
  },
  {
    id: "clean-water-initiative",
    title: "Clean Water for Villages",
    description: "Provide clean drinking water to 10 villages in Southeast Asia. Each well serves 200+ families and prevents waterborne diseases.",
    imageUrl: "https://images.unsplash.com/photo-1541544537156-7627a7a4aa1c?w=800",
    duration: 14 * 24 * 60 * 60 // 14 days
  },
  {
    id: "medical-supplies-2024",
    title: "Emergency Medical Supplies",
    description: "Urgent medical supplies needed for disaster relief. Help us deliver medicine, first aid kits, and medical equipment to affected areas.",
    imageUrl: "https://images.unsplash.com/photo-1584515933487-779824d29309?w=800",
    duration: 7 * 24 * 60 * 60 // 7 days
  },
  {
    id: "food-bank-winter",
    title: "Winter Food Bank Drive",
    description: "No family should go hungry this winter. Support our food bank to provide nutritious meals to 1,000 families in need.",
    imageUrl: "https://images.unsplash.com/photo-1488521787991-ed7bbaae773c?w=800",
    duration: 21 * 24 * 60 * 60 // 21 days
  },
  {
    id: "refugee-shelter",
    title: "Shelter for Refugees",
    description: "Provide safe shelter and basic necessities for refugee families. Every donation helps rebuild lives and restore hope.",
    imageUrl: "https://images.unsplash.com/photo-1469571486292-0ba58a3f068b?w=800",
    duration: 30 * 24 * 60 * 60 // 30 days
  },
  {
    id: "animal-rescue-fund",
    title: "Animal Rescue & Care Fund",
    description: "Help rescue and rehabilitate abandoned animals. Your donation covers veterinary care, food, and shelter for rescued pets.",
    imageUrl: "https://images.unsplash.com/photo-1601758228041-f3b2795255f1?w=800",
    duration: 14 * 24 * 60 * 60 // 14 days
  }
];

async function main() {
  console.log("Seeding campaigns...\n");

  const [deployer] = await ethers.getSigners();
  console.log("Using account:", deployer.address);

  const contractAddress = process.env.HOPE_VAULT_ADDRESS;
  if (!contractAddress) {
    throw new Error("HOPE_VAULT_ADDRESS environment variable not set");
  }

  const HopeVault = await ethers.getContractFactory("HopeVault");
  const hopeVault = HopeVault.attach(contractAddress);

  // Create campaigns (no deposit required for creating campaigns)
  for (const campaign of CAMPAIGNS) {
    console.log(`Creating campaign: ${campaign.title}`);
    try {
      const tx = await hopeVault.createCampaign(
        campaign.id,
        campaign.title,
        campaign.description,
        campaign.imageUrl,
        deployer.address, // beneficiary is the deployer
        BigInt(campaign.duration)
      );
      await tx.wait();
      console.log(`  ✓ Created: ${campaign.id}`);
    } catch (err) {
      console.log(`  ✗ Failed: ${err.message}`);
    }
  }

  console.log("\n✅ Seed complete!");

  // List all campaigns
  const campaignIds = await hopeVault.listCampaignIds();
  console.log(`\nTotal campaigns: ${campaignIds.length}`);
  for (const id of campaignIds) {
    const c = await hopeVault.getCampaign(id);
    console.log(`  - ${c[2]} (${id})`);
  }
}

main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error(error);
    process.exit(1);
  });
