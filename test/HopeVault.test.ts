import { expect } from "chai";
import { ethers } from "hardhat";
import { loadFixture } from "@nomicfoundation/hardhat-network-helpers";
import {
  deployHopeVaultFixture,
  deployHopeVaultWithDepositsFixture,
  deployHopeVaultWithCampaignFixture,
  timeTravel,
  getCurrentTimestamp
} from "./HopeVault.fixture";

describe("HopeVault", function () {
  describe("Deployment", function () {
    it("Should deploy successfully", async function () {
      const { hopeVault } = await loadFixture(deployHopeVaultFixture);
      expect(await hopeVault.getAddress()).to.be.properAddress;
    });

    it("Should initialize with zero reserves", async function () {
      const { hopeVault } = await loadFixture(deployHopeVaultFixture);
      const [totalReserve, totalCampaigns, totalDonations] = await hopeVault.getStats();
      expect(totalReserve).to.equal(0);
      expect(totalCampaigns).to.equal(0);
      expect(totalDonations).to.equal(0);
    });
  });

  describe("Deposits", function () {
    it("Should accept ETH deposit and mint HOPE points", async function () {
      const { hopeVault, alice } = await loadFixture(deployHopeVaultFixture);
      const depositAmount = ethers.parseEther("1.0");

      await expect(hopeVault.connect(alice).deposit({ value: depositAmount }))
        .to.emit(hopeVault, "Deposited")
        .withArgs(alice.address, depositAmount, 1000n);
    });

    it("Should reject deposits below minimum", async function () {
      const { hopeVault, alice } = await loadFixture(deployHopeVaultFixture);
      const depositAmount = ethers.parseEther("0.0001"); // Below MIN_DEPOSIT

      await expect(
        hopeVault.connect(alice).deposit({ value: depositAmount })
      ).to.be.revertedWithCustomError(hopeVault, "InsufficientDeposit");
    });

    it("Should track user deposit stats", async function () {
      const { hopeVault, alice } = await loadFixture(deployHopeVaultFixture);

      await hopeVault.connect(alice).deposit({ value: ethers.parseEther("1.0") });
      await hopeVault.connect(alice).deposit({ value: ethers.parseEther("0.5") });

      const [totalDeposited, depositCount, hasBalance] =
        await hopeVault.connect(alice).getMyDepositStats();

      expect(totalDeposited).to.equal(ethers.parseEther("1.5"));
      expect(depositCount).to.equal(2);
      expect(hasBalance).to.be.true;
    });

    it("Should update total reserve on deposit", async function () {
      const { hopeVault, alice } = await loadFixture(deployHopeVaultFixture);
      const depositAmount = ethers.parseEther("2.0");

      await hopeVault.connect(alice).deposit({ value: depositAmount });
      const [totalReserve] = await hopeVault.getStats();

      expect(totalReserve).to.equal(depositAmount);
    });

    it("Should return encrypted balance handle", async function () {
      const { hopeVault, alice } = await loadFixture(deployHopeVaultFixture);

      await hopeVault.connect(alice).deposit({ value: ethers.parseEther("1.0") });
      const handle = await hopeVault.connect(alice).getMyBalanceHandle();

      expect(handle).to.not.equal(ethers.ZeroHash);
    });

    it("Should revert when getting balance handle with no deposits", async function () {
      const { hopeVault, alice } = await loadFixture(deployHopeVaultFixture);

      await expect(
        hopeVault.connect(alice).getMyBalanceHandle()
      ).to.be.revertedWithCustomError(hopeVault, "NoBalance");
    });
  });

  describe("Campaign Creation", function () {
    it("Should create a new campaign", async function () {
      const { hopeVault, owner, beneficiary } = await loadFixture(deployHopeVaultFixture);

      const campaignId = "test-campaign";
      const title = "Test Campaign";
      const description = "A test campaign";
      const imageUrl = "https://example.com/image.jpg";
      const duration = 7 * 24 * 60 * 60; // 7 days

      await expect(
        hopeVault.connect(owner).createCampaign(
          campaignId,
          title,
          description,
          imageUrl,
          beneficiary.address,
          duration
        )
      ).to.emit(hopeVault, "CampaignCreated");
    });

    it("Should prevent duplicate campaign IDs", async function () {
      const { hopeVault, owner, beneficiary } = await loadFixture(deployHopeVaultFixture);

      const campaignId = "duplicate-test";
      const title = "Test Campaign";
      const description = "A test campaign";
      const imageUrl = "https://example.com/image.jpg";
      const duration = 7 * 24 * 60 * 60;

      await hopeVault.connect(owner).createCampaign(
        campaignId,
        title,
        description,
        imageUrl,
        beneficiary.address,
        duration
      );

      await expect(
        hopeVault.connect(owner).createCampaign(
          campaignId,
          title,
          description,
          imageUrl,
          beneficiary.address,
          duration
        )
      ).to.be.revertedWithCustomError(hopeVault, "CampaignExists");
    });

    it("Should reject invalid campaign duration", async function () {
      const { hopeVault, owner, beneficiary } = await loadFixture(deployHopeVaultFixture);

      const campaignId = "invalid-duration";
      const title = "Test Campaign";
      const description = "A test campaign";
      const imageUrl = "https://example.com/image.jpg";
      const tooShort = 5 * 60; // 5 minutes (below MIN_CAMPAIGN_DURATION)
      const tooLong = 31 * 24 * 60 * 60; // 31 days (above MAX_CAMPAIGN_DURATION)

      await expect(
        hopeVault.connect(owner).createCampaign(
          campaignId + "-short",
          title,
          description,
          imageUrl,
          beneficiary.address,
          tooShort
        )
      ).to.be.revertedWithCustomError(hopeVault, "InvalidDuration");

      await expect(
        hopeVault.connect(owner).createCampaign(
          campaignId + "-long",
          title,
          description,
          imageUrl,
          beneficiary.address,
          tooLong
        )
      ).to.be.revertedWithCustomError(hopeVault, "InvalidDuration");
    });

    it("Should list campaign IDs", async function () {
      const { hopeVault, owner, beneficiary } = await loadFixture(deployHopeVaultFixture);

      await hopeVault.connect(owner).createCampaign(
        "campaign-1",
        "Campaign 1",
        "Description 1",
        "https://example.com/1.jpg",
        beneficiary.address,
        7 * 24 * 60 * 60
      );

      await hopeVault.connect(owner).createCampaign(
        "campaign-2",
        "Campaign 2",
        "Description 2",
        "https://example.com/2.jpg",
        beneficiary.address,
        7 * 24 * 60 * 60
      );

      const ids = await hopeVault.listCampaignIds();
      expect(ids).to.have.lengthOf(2);
      expect(ids).to.include("campaign-1");
      expect(ids).to.include("campaign-2");
    });

    it("Should retrieve campaign details", async function () {
      const { hopeVault, owner, beneficiary } = await loadFixture(deployHopeVaultFixture);

      const campaignId = "detail-test";
      const title = "Detail Test Campaign";
      const description = "Testing campaign details";
      const imageUrl = "https://example.com/detail.jpg";
      const duration = 7 * 24 * 60 * 60;

      await hopeVault.connect(owner).createCampaign(
        campaignId,
        title,
        description,
        imageUrl,
        beneficiary.address,
        duration
      );

      const campaign = await hopeVault.getCampaign(campaignId);

      expect(campaign.exists).to.be.true;
      expect(campaign.campaignId).to.equal(campaignId);
      expect(campaign.title).to.equal(title);
      expect(campaign.description).to.equal(description);
      expect(campaign.imageUrl).to.equal(imageUrl);
      expect(campaign.creator).to.equal(owner.address);
      expect(campaign.beneficiary).to.equal(beneficiary.address);
      expect(campaign.status).to.equal(0); // CampaignStatus.Active
      expect(campaign.donorCount).to.equal(0);
      expect(campaign.withdrawn).to.be.false;
    });
  });

  describe("Campaign Cancellation", function () {
    it("Should allow creator to cancel active campaign", async function () {
      const { hopeVault, owner, campaignId } = await loadFixture(deployHopeVaultWithCampaignFixture);

      await expect(hopeVault.connect(owner).cancelCampaign(campaignId))
        .to.emit(hopeVault, "CampaignCancelled")
        .withArgs(campaignId);

      const campaign = await hopeVault.getCampaign(campaignId);
      expect(campaign.status).to.equal(4); // CampaignStatus.Cancelled
    });

    it("Should prevent non-creator from cancelling", async function () {
      const { hopeVault, alice, campaignId } = await loadFixture(deployHopeVaultWithCampaignFixture);

      await expect(
        hopeVault.connect(alice).cancelCampaign(campaignId)
      ).to.be.revertedWithCustomError(hopeVault, "NotCreator");
    });

    it("Should not allow cancelling non-existent campaign", async function () {
      const { hopeVault, owner } = await loadFixture(deployHopeVaultFixture);

      await expect(
        hopeVault.connect(owner).cancelCampaign("non-existent")
      ).to.be.revertedWithCustomError(hopeVault, "CampaignNotFound");
    });
  });

  describe("View Functions", function () {
    it("Should return platform statistics", async function () {
      const { hopeVault, alice, bob } = await loadFixture(deployHopeVaultWithDepositsFixture);

      const [totalReserve, totalCampaigns, totalDonations] = await hopeVault.getStats();

      // 1 ETH + 0.5 ETH + 2 ETH = 3.5 ETH from fixture
      expect(totalReserve).to.equal(ethers.parseEther("3.5"));
    });

    it("Should return empty donor list for new campaign", async function () {
      const { hopeVault, campaignId } = await loadFixture(deployHopeVaultWithCampaignFixture);

      const donors = await hopeVault.getCampaignDonors(campaignId);
      expect(donors).to.have.lengthOf(0);
    });

    it("Should check donor info for non-donor", async function () {
      const { hopeVault, alice, campaignId } = await loadFixture(deployHopeVaultWithCampaignFixture);

      const [hasDonated, donationHandle, firstDonatedAt, lastDonatedAt] =
        await hopeVault.getDonorInfo(campaignId, alice.address);

      expect(hasDonated).to.be.false;
      expect(donationHandle).to.equal(ethers.ZeroHash);
      expect(firstDonatedAt).to.equal(0);
      expect(lastDonatedAt).to.equal(0);
    });
  });

  describe("Withdrawal", function () {
    it("Should prevent withdrawal before finalization", async function () {
      const { hopeVault, beneficiary, campaignId } = await loadFixture(deployHopeVaultWithCampaignFixture);

      await expect(
        hopeVault.connect(beneficiary).withdraw(campaignId)
      ).to.be.revertedWithCustomError(hopeVault, "CampaignNotFinalized");
    });

    it("Should prevent non-beneficiary from withdrawing", async function () {
      const { hopeVault, alice, campaignId } = await loadFixture(deployHopeVaultWithCampaignFixture);

      await expect(
        hopeVault.connect(alice).withdraw(campaignId)
      ).to.be.revertedWithCustomError(hopeVault, "CampaignNotFinalized");
    });
  });

  describe("Finalization", function () {
    it("Should prevent finalization before deadline", async function () {
      const { hopeVault, campaignId } = await loadFixture(deployHopeVaultWithCampaignFixture);

      await expect(
        hopeVault.requestFinalize(campaignId)
      ).to.be.revertedWithCustomError(hopeVault, "CampaignNotEnded");
    });

    it("Should allow finalization request after deadline", async function () {
      const { hopeVault, campaignId } = await loadFixture(deployHopeVaultWithCampaignFixture);

      // Fast forward past deadline (7 days)
      await timeTravel(8 * 24 * 60 * 60);

      await expect(hopeVault.requestFinalize(campaignId))
        .to.emit(hopeVault, "FinalizeRequested");
    });

    it("Should not allow double finalization request", async function () {
      const { hopeVault, campaignId } = await loadFixture(deployHopeVaultWithCampaignFixture);

      await timeTravel(8 * 24 * 60 * 60);
      await hopeVault.requestFinalize(campaignId);

      await expect(
        hopeVault.requestFinalize(campaignId)
      ).to.be.revertedWithCustomError(hopeVault, "AlreadyFinalized");
    });
  });
});
