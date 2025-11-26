import { ethers } from "hardhat";
import type { HopeVault } from "../typechain-types";
import type { HardhatEthersSigner } from "@nomicfoundation/hardhat-ethers/signers";

/**
 * Deploy HopeVault contract fixture
 * @returns Deployed contract and test signers
 */
export async function deployHopeVaultFixture(): Promise<{
  hopeVault: HopeVault;
  owner: HardhatEthersSigner;
  alice: HardhatEthersSigner;
  bob: HardhatEthersSigner;
  carol: HardhatEthersSigner;
  beneficiary: HardhatEthersSigner;
}> {
  const [owner, alice, bob, carol, beneficiary] = await ethers.getSigners();

  const HopeVaultFactory = await ethers.getContractFactory("HopeVault");
  const hopeVault = await HopeVaultFactory.connect(owner).deploy();
  await hopeVault.waitForDeployment();

  return { hopeVault, owner, alice, bob, carol, beneficiary };
}

/**
 * Deploy HopeVault with initial deposits
 * @returns Deployed contract with users who have deposited
 */
export async function deployHopeVaultWithDepositsFixture(): Promise<{
  hopeVault: HopeVault;
  owner: HardhatEthersSigner;
  alice: HardhatEthersSigner;
  bob: HardhatEthersSigner;
  carol: HardhatEthersSigner;
  beneficiary: HardhatEthersSigner;
}> {
  const fixture = await deployHopeVaultFixture();
  const { hopeVault, alice, bob, carol } = fixture;

  // Alice deposits 1 ETH (gets 1000 points)
  await hopeVault.connect(alice).deposit({ value: ethers.parseEther("1.0") });

  // Bob deposits 0.5 ETH (gets 500 points)
  await hopeVault.connect(bob).deposit({ value: ethers.parseEther("0.5") });

  // Carol deposits 2 ETH (gets 2000 points)
  await hopeVault.connect(carol).deposit({ value: ethers.parseEther("2.0") });

  return fixture;
}

/**
 * Deploy HopeVault with a campaign
 * @returns Deployed contract with an active campaign
 */
export async function deployHopeVaultWithCampaignFixture(): Promise<{
  hopeVault: HopeVault;
  owner: HardhatEthersSigner;
  alice: HardhatEthersSigner;
  bob: HardhatEthersSigner;
  carol: HardhatEthersSigner;
  beneficiary: HardhatEthersSigner;
  campaignId: string;
}> {
  const fixture = await deployHopeVaultWithDepositsFixture();
  const { hopeVault, owner, beneficiary } = fixture;

  const campaignId = "test-campaign-001";
  const title = "Medical Fund for Alice";
  const description = "Help Alice with her medical expenses";
  const imageUrl = "https://example.com/image.jpg";
  const duration = 7 * 24 * 60 * 60; // 7 days

  await hopeVault.connect(owner).createCampaign(
    campaignId,
    title,
    description,
    imageUrl,
    beneficiary.address,
    duration
  );

  return { ...fixture, campaignId };
}

/**
 * Helper: Create encrypted input for donation
 * @param hopeVault Contract instance
 * @param userAddress User address
 * @param points Points to donate
 * @returns Encrypted handle and proof
 */
export async function createEncryptedDonation(
  hopeVault: HopeVault,
  userAddress: string,
  points: bigint
): Promise<{ handle: string; proof: string }> {
  const contractAddress = await hopeVault.getAddress();
  const hre = await import("hardhat");

  // @ts-ignore - fhevm types
  const input = await hre.default.fhevm.createEncryptedInput(contractAddress, userAddress);
  input.add64(points);
  const { handles, inputProof } = await input.encrypt();

  return {
    handle: handles[0],
    proof: inputProof
  };
}

/**
 * Helper: Time travel in hardhat
 * @param seconds Seconds to advance
 */
export async function timeTravel(seconds: number): Promise<void> {
  await ethers.provider.send("evm_increaseTime", [seconds]);
  await ethers.provider.send("evm_mine", []);
}

/**
 * Helper: Get current block timestamp
 */
export async function getCurrentTimestamp(): Promise<number> {
  const block = await ethers.provider.getBlock("latest");
  return block!.timestamp;
}
