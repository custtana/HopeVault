const { ethers } = require("hardhat");

async function main() {
  console.log("Deploying HopeVault contract...");

  const HopeVault = await ethers.getContractFactory("HopeVault");
  const hopeVault = await HopeVault.deploy();
  await hopeVault.waitForDeployment();

  const address = await hopeVault.getAddress();
  console.log("HopeVault deployed to:", address);
  console.log("\nUpdate your frontend's contracts.ts with:");
  console.log(`export const HOPE_VAULT_ADDRESS = "${address}";`);
}

main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error(error);
    process.exit(1);
  });
