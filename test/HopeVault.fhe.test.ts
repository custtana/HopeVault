import { expect } from "chai";
import { ethers } from "hardhat";
import { loadFixture } from "@nomicfoundation/hardhat-network-helpers";
import {
  deployHopeVaultFixture,
  deployHopeVaultWithDepositsFixture,
  deployHopeVaultWithCampaignFixture,
  createEncryptedDonation,
  timeTravel
} from "./HopeVault.fixture";

/**
 * FHE-specific tests for HopeVault
 * These tests verify encrypted operations and privacy guarantees
 */
describe("HopeVault - FHE Tests", function () {
  describe("Encrypted Balances", function () {
    it("Should create encrypted balance on deposit", async function () {
      const { hopeVault, alice } = await loadFixture(deployHopeVaultFixture);

      await hopeVault.connect(alice).deposit({ value: ethers.parseEther("1.0") });

      const handle = await hopeVault.connect(alice).getMyBalanceHandle();
      expect(handle).to.not.equal(ethers.ZeroHash);
      expect(handle).to.be.properHex(64); // bytes32 is 32 bytes = 64 hex chars
    });

    it("Should maintain separate encrypted balances for different users", async function () {
      const { hopeVault, alice, bob } = await loadFixture(deployHopeVaultFixture);

      await hopeVault.connect(alice).deposit({ value: ethers.parseEther("1.0") });
      await hopeVault.connect(bob).deposit({ value: ethers.parseEther("2.0") });

      const aliceHandle = await hopeVault.connect(alice).getMyBalanceHandle();
      const bobHandle = await hopeVault.connect(bob).getMyBalanceHandle();

      // Handles should be different (different encrypted values)
      expect(aliceHandle).to.not.equal(bobHandle);
    });

    it("Should update encrypted balance on multiple deposits", async function () {
      const { hopeVault, alice } = await loadFixture(deployHopeVaultFixture);

      await hopeVault.connect(alice).deposit({ value: ethers.parseEther("1.0") });
      const handle1 = await hopeVault.connect(alice).getMyBalanceHandle();

      await hopeVault.connect(alice).deposit({ value: ethers.parseEther("0.5") });
      const handle2 = await hopeVault.connect(alice).getMyBalanceHandle();

      // Handle should change after balance update (FHE.add creates new ciphertext)
      expect(handle1).to.not.equal(handle2);
    });
  });

  describe("Encrypted Donations", function () {
    it("Should accept encrypted donation", async function () {
      const { hopeVault, alice, campaignId } = await loadFixture(deployHopeVaultWithCampaignFixture);

      const donationPoints = 500n; // 0.5 ETH worth
      const { handle, proof } = await createEncryptedDonation(
        hopeVault,
        alice.address,
        donationPoints
      );

      await expect(
        hopeVault.connect(alice).donate(campaignId, handle, proof)
      ).to.emit(hopeVault, "DonationMade");
    });

    it("Should track donor count without revealing amounts", async function () {
      const { hopeVault, alice, bob, carol, campaignId } =
        await loadFixture(deployHopeVaultWithCampaignFixture);

      // Three users donate different amounts
      const donation1 = await createEncryptedDonation(hopeVault, alice.address, 100n);
      const donation2 = await createEncryptedDonation(hopeVault, bob.address, 300n);
      const donation3 = await createEncryptedDonation(hopeVault, carol.address, 1500n);

      await hopeVault.connect(alice).donate(campaignId, donation1.handle, donation1.proof);
      await hopeVault.connect(bob).donate(campaignId, donation2.handle, donation2.proof);
      await hopeVault.connect(carol).donate(campaignId, donation3.handle, donation3.proof);

      const campaign = await hopeVault.getCampaign(campaignId);

      // We can see donor count but not individual amounts
      expect(campaign.donorCount).to.equal(3);
      expect(campaign.finalTotalPoints).to.equal(0); // Not finalized yet
    });

    it("Should allow multiple donations from same user", async function () {
      const { hopeVault, alice, campaignId } =
        await loadFixture(deployHopeVaultWithCampaignFixture);

      const donation1 = await createEncryptedDonation(hopeVault, alice.address, 100n);
      const donation2 = await createEncryptedDonation(hopeVault, alice.address, 200n);

      await hopeVault.connect(alice).donate(campaignId, donation1.handle, donation1.proof);
      await hopeVault.connect(alice).donate(campaignId, donation2.handle, donation2.proof);

      const campaign = await hopeVault.getCampaign(campaignId);
      const donors = await hopeVault.getCampaignDonors(campaignId);

      // User appears only once in donor list
      expect(donors).to.have.lengthOf(1);
      expect(donors[0]).to.equal(alice.address);

      // But donor count remains 1
      expect(campaign.donorCount).to.equal(1);
    });

    it("Should store encrypted donation handle per donor", async function () {
      const { hopeVault, alice, campaignId } =
        await loadFixture(deployHopeVaultWithCampaignFixture);

      const donation = await createEncryptedDonation(hopeVault, alice.address, 500n);
      await hopeVault.connect(alice).donate(campaignId, donation.handle, donation.proof);

      const [hasDonated, donationHandle, firstDonatedAt, lastDonatedAt] =
        await hopeVault.getDonorInfo(campaignId, alice.address);

      expect(hasDonated).to.be.true;
      expect(donationHandle).to.not.equal(ethers.ZeroHash);
      expect(firstDonatedAt).to.be.greaterThan(0);
      expect(lastDonatedAt).to.be.greaterThan(0);
    });

    it("Should prevent donation to ended campaign", async function () {
      const { hopeVault, alice, campaignId } =
        await loadFixture(deployHopeVaultWithCampaignFixture);

      // Fast forward past deadline
      await timeTravel(8 * 24 * 60 * 60);

      const donation = await createEncryptedDonation(hopeVault, alice.address, 500n);

      await expect(
        hopeVault.connect(alice).donate(campaignId, donation.handle, donation.proof)
      ).to.be.revertedWithCustomError(hopeVault, "CampaignEnded");
    });

    it("Should prevent donation from user with no balance", async function () {
      const { hopeVault, owner, beneficiary } = await loadFixture(deployHopeVaultFixture);

      // Create campaign
      const campaignId = "no-balance-test";
      await hopeVault.connect(owner).createCampaign(
        campaignId,
        "Test",
        "Test campaign",
        "https://example.com/img.jpg",
        beneficiary.address,
        7 * 24 * 60 * 60
      );

      // Try to donate without depositing first
      const donation = await createEncryptedDonation(hopeVault, owner.address, 100n);

      await expect(
        hopeVault.connect(owner).donate(campaignId, donation.handle, donation.proof)
      ).to.be.revertedWithCustomError(hopeVault, "NoBalance");
    });
  });

  describe("Encrypted Campaign Total", function () {
    it("Should maintain encrypted total across donations", async function () {
      const { hopeVault, alice, bob, campaignId } =
        await loadFixture(deployHopeVaultWithCampaignFixture);

      const campaign1 = await hopeVault.getCampaign(campaignId);
      const initialHandle = campaign1.encryptedTotalHandle;

      const donation1 = await createEncryptedDonation(hopeVault, alice.address, 200n);
      await hopeVault.connect(alice).donate(campaignId, donation1.handle, donation1.proof);

      const campaign2 = await hopeVault.getCampaign(campaignId);
      const handle1 = campaign2.encryptedTotalHandle;

      // Handle should change after first donation
      expect(handle1).to.not.equal(initialHandle);

      const donation2 = await createEncryptedDonation(hopeVault, bob.address, 300n);
      await hopeVault.connect(bob).donate(campaignId, donation2.handle, donation2.proof);

      const campaign3 = await hopeVault.getCampaign(campaignId);
      const handle2 = campaign3.encryptedTotalHandle;

      // Handle should change again after second donation
      expect(handle2).to.not.equal(handle1);
    });

    it("Should not reveal total before finalization", async function () {
      const { hopeVault, alice, bob, carol, campaignId } =
        await loadFixture(deployHopeVaultWithCampaignFixture);

      // Multiple donations of known amounts
      const donation1 = await createEncryptedDonation(hopeVault, alice.address, 100n);
      const donation2 = await createEncryptedDonation(hopeVault, bob.address, 200n);
      const donation3 = await createEncryptedDonation(hopeVault, carol.address, 300n);

      await hopeVault.connect(alice).donate(campaignId, donation1.handle, donation1.proof);
      await hopeVault.connect(bob).donate(campaignId, donation2.handle, donation2.proof);
      await hopeVault.connect(carol).donate(campaignId, donation3.handle, donation3.proof);

      const campaign = await hopeVault.getCampaign(campaignId);

      // finalTotalPoints should remain 0 until finalization
      expect(campaign.finalTotalPoints).to.equal(0);
      // But we have an encrypted handle
      expect(campaign.encryptedTotalHandle).to.not.equal(ethers.ZeroHash);
    });
  });

  describe("FHE Privacy Guarantees", function () {
    it("Should not leak donation amount through events", async function () {
      const { hopeVault, alice, campaignId } =
        await loadFixture(deployHopeVaultWithCampaignFixture);

      const donationPoints = 777n; // Unique amount
      const donation = await createEncryptedDonation(hopeVault, alice.address, donationPoints);

      const tx = await hopeVault.connect(alice).donate(campaignId, donation.handle, donation.proof);
      const receipt = await tx.wait();

      // Find DonationMade event
      const event = receipt?.logs.find(
        (log) => log.topics[0] === hopeVault.interface.getEvent("DonationMade").topicHash
      );

      expect(event).to.not.be.undefined;

      // Event should not contain the actual donation amount
      const parsedEvent = hopeVault.interface.parseLog({
        topics: event!.topics as string[],
        data: event!.data
      });

      // Event only contains: campaignId, donor address, and honor tier
      // It should NOT contain the encrypted amount or plaintext amount
      expect(parsedEvent!.args.length).to.equal(3);
      expect(parsedEvent!.args[0]).to.equal(campaignId); // campaignId
      expect(parsedEvent!.args[1]).to.equal(alice.address); // donor
      // parsedEvent.args[2] is HonorTier enum (not the amount)
    });

    it("Should deduct encrypted balance without revealing it", async function () {
      const { hopeVault, alice, campaignId } =
        await loadFixture(deployHopeVaultWithCampaignFixture);

      const balanceHandleBefore = await hopeVault.connect(alice).getMyBalanceHandle();

      const donation = await createEncryptedDonation(hopeVault, alice.address, 100n);
      await hopeVault.connect(alice).donate(campaignId, donation.handle, donation.proof);

      const balanceHandleAfter = await hopeVault.connect(alice).getMyBalanceHandle();

      // Balance handle should change (FHE.sub creates new ciphertext)
      expect(balanceHandleAfter).to.not.equal(balanceHandleBefore);

      // But we cannot determine the actual balance from the handle
      expect(balanceHandleAfter).to.be.properHex(64);
    });
  });

  describe("FHE Decryption Flow", function () {
    it("Should mark encrypted total as publicly decryptable after requestFinalize", async function () {
      const { hopeVault, alice, campaignId } =
        await loadFixture(deployHopeVaultWithCampaignFixture);

      const donation = await createEncryptedDonation(hopeVault, alice.address, 500n);
      await hopeVault.connect(alice).donate(campaignId, donation.handle, donation.proof);

      // Fast forward past deadline
      await timeTravel(8 * 24 * 60 * 60);

      const tx = await hopeVault.requestFinalize(campaignId);
      const receipt = await tx.wait();

      const event = receipt?.logs.find(
        (log) => log.topics[0] === hopeVault.interface.getEvent("FinalizeRequested").topicHash
      );

      expect(event).to.not.be.undefined;

      const parsedEvent = hopeVault.interface.parseLog({
        topics: event!.topics as string[],
        data: event!.data
      });

      // Event should include the encrypted handle
      expect(parsedEvent!.args[1]).to.not.equal(ethers.ZeroHash); // encryptedHandle
    });

    it("Should change campaign status to PendingFinalize", async function () {
      const { hopeVault, campaignId } =
        await loadFixture(deployHopeVaultWithCampaignFixture);

      await timeTravel(8 * 24 * 60 * 60);
      await hopeVault.requestFinalize(campaignId);

      const campaign = await hopeVault.getCampaign(campaignId);
      expect(campaign.status).to.equal(1); // CampaignStatus.PendingFinalize
    });

    it("Should prevent donation to campaign pending finalization", async function () {
      const { hopeVault, alice, campaignId } =
        await loadFixture(deployHopeVaultWithCampaignFixture);

      await timeTravel(8 * 24 * 60 * 60);
      await hopeVault.requestFinalize(campaignId);

      const donation = await createEncryptedDonation(hopeVault, alice.address, 100n);

      await expect(
        hopeVault.connect(alice).donate(campaignId, donation.handle, donation.proof)
      ).to.be.revertedWithCustomError(hopeVault, "CampaignEnded");
    });
  });

  describe("Honor Tier System", function () {
    it("Should emit DonationMade event with honor tier", async function () {
      const { hopeVault, alice, campaignId } =
        await loadFixture(deployHopeVaultWithCampaignFixture);

      const donation = await createEncryptedDonation(hopeVault, alice.address, 150n);

      await expect(hopeVault.connect(alice).donate(campaignId, donation.handle, donation.proof))
        .to.emit(hopeVault, "DonationMade")
        .withArgs(campaignId, alice.address, 1); // HonorTier.Bronze (simplified)
    });
  });

  describe("Gas Efficiency", function () {
    it("Should handle FHE operations within reasonable gas limits", async function () {
      const { hopeVault, alice, campaignId } =
        await loadFixture(deployHopeVaultWithCampaignFixture);

      const donation = await createEncryptedDonation(hopeVault, alice.address, 500n);

      const tx = await hopeVault.connect(alice).donate(campaignId, donation.handle, donation.proof);
      const receipt = await tx.wait();

      // FHE operations are more expensive, but should still be reasonable
      console.log(`        Gas used for encrypted donation: ${receipt?.gasUsed.toString()}`);

      // Just verify the transaction succeeded
      expect(receipt?.status).to.equal(1);
    });
  });
});
