// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

import { FHE, euint64, externalEuint64, ebool } from "@fhevm/solidity/lib/FHE.sol";
import { ZamaEthereumConfig } from "@fhevm/solidity/config/ZamaConfig.sol";

/**
 * @title HopeVault - FHE Privacy-Preserving Charity Donation Platform
 * @notice A decentralized charity platform where donation amounts are encrypted
 * @dev Uses Zama fhEVM v0.9.1 for fully homomorphic encryption
 *
 * Flow:
 * 1. Users deposit ETH to get encrypted HOPE points (1 ETH = 1000 points)
 * 2. Users donate encrypted points to campaigns (amounts stay private)
 * 3. Campaign ends -> total points decrypted publicly
 * 4. Beneficiary withdraws ETH based on total points
 */
contract HopeVault is ZamaEthereumConfig {

    // ============ Constants ============
    uint256 public constant POINTS_PER_ETH = 1000;
    uint256 public constant MIN_DEPOSIT = 0.001 ether;
    uint256 public constant MIN_CAMPAIGN_DURATION = 10 minutes;
    uint256 public constant MAX_CAMPAIGN_DURATION = 30 days;

    // ============ Enums ============
    enum CampaignStatus {
        Active,
        PendingFinalize,
        Finalized,
        Withdrawn,
        Cancelled
    }

    enum HonorTier {
        None,
        Bronze,   // >= 100 points
        Silver,   // >= 500 points
        Gold      // >= 1000 points
    }

    // ============ Structs ============
    struct Campaign {
        bool exists;
        string campaignId;
        string title;
        string description;
        string imageUrl;
        address creator;
        address beneficiary;
        uint256 deadline;
        uint256 createdAt;
        euint64 encryptedTotal;
        uint256 donorCount;
        CampaignStatus status;
        uint64 finalTotalPoints;
        bool withdrawn;
    }

    struct CampaignView {
        bool exists;
        string campaignId;
        string title;
        string description;
        string imageUrl;
        address creator;
        address beneficiary;
        uint256 deadline;
        uint256 createdAt;
        bytes32 encryptedTotalHandle;
        uint256 donorCount;
        CampaignStatus status;
        uint64 finalTotalPoints;
        bool withdrawn;
    }

    struct Donor {
        bool hasDonated;
        euint64 encryptedAmount;
        uint256 firstDonatedAt;
        uint256 lastDonatedAt;
    }

    struct UserBalance {
        bool initialized;
        euint64 encryptedBalance;
        uint256 totalDeposited;
        uint256 depositCount;
    }

    // ============ State Variables ============
    mapping(address => UserBalance) private _userBalances;
    mapping(string => Campaign) private _campaigns;
    mapping(string => mapping(address => Donor)) private _donors;
    mapping(string => address[]) private _campaignDonors;

    string[] private _campaignIds;
    uint256 public totalReserve;
    uint256 public totalCampaigns;
    uint256 public totalDonations;

    // ============ Events ============
    event Deposited(address indexed user, uint256 ethAmount, uint64 points);
    event CampaignCreated(
        string indexed campaignId,
        string title,
        address indexed creator,
        address indexed beneficiary,
        uint256 deadline
    );
    event DonationMade(string indexed campaignId, address indexed donor, HonorTier tier);
    event FinalizeRequested(string indexed campaignId, bytes32 encryptedHandle);
    event CampaignFinalized(string indexed campaignId, uint64 totalPoints);
    event Withdrawn(string indexed campaignId, address indexed beneficiary, uint256 ethAmount, uint64 points);
    event CampaignCancelled(string indexed campaignId);
    event RefundClaimed(string indexed campaignId, address indexed donor, uint64 points);

    // ============ Errors ============
    error InsufficientDeposit();
    error CampaignNotFound();
    error CampaignExists();
    error CampaignEnded();
    error CampaignNotEnded();
    error CampaignNotFinalized();
    error AlreadyFinalized();
    error AlreadyWithdrawn();
    error NotBeneficiary();
    error NotCreator();
    error InvalidDuration();
    error InsufficientReserve();
    error NoBalance();
    error TransferFailed();

    // ============ Deposit Functions ============

    /**
     * @notice Deposit ETH to receive encrypted HOPE points
     * @dev 1 ETH = 1000 HOPE points, minimum 0.001 ETH
     */
    function deposit() external payable {
        if (msg.value < MIN_DEPOSIT) revert InsufficientDeposit();

        // Calculate points: 1 ETH = 1000 points
        uint64 points = uint64((msg.value * POINTS_PER_ETH) / 1 ether);
        euint64 encryptedPoints = FHE.asEuint64(points);

        UserBalance storage balance = _userBalances[msg.sender];

        if (balance.initialized) {
            // Add to existing balance
            balance.encryptedBalance = FHE.add(balance.encryptedBalance, encryptedPoints);
        } else {
            // Initialize new balance
            balance.initialized = true;
            balance.encryptedBalance = encryptedPoints;
        }

        balance.totalDeposited += msg.value;
        balance.depositCount++;

        // Grant permissions
        FHE.allow(balance.encryptedBalance, msg.sender);
        FHE.allowThis(balance.encryptedBalance);

        totalReserve += msg.value;

        emit Deposited(msg.sender, msg.value, points);
    }

    /**
     * @notice Get user's encrypted balance handle for off-chain decryption
     * @return handle The encrypted balance handle
     */
    function getMyBalanceHandle() external view returns (bytes32 handle) {
        UserBalance storage balance = _userBalances[msg.sender];
        if (!balance.initialized) revert NoBalance();
        return FHE.toBytes32(balance.encryptedBalance);
    }

    /**
     * @notice Get user's deposit statistics
     * @return totalDeposited Total ETH deposited
     * @return depositCount Number of deposits
     * @return hasBalance Whether user has initialized balance
     */
    function getMyDepositStats() external view returns (
        uint256 totalDeposited,
        uint256 depositCount,
        bool hasBalance
    ) {
        UserBalance storage balance = _userBalances[msg.sender];
        return (balance.totalDeposited, balance.depositCount, balance.initialized);
    }

    // ============ Campaign Functions ============

    /**
     * @notice Create a new charity campaign
     * @param campaignId Unique campaign identifier
     * @param title Campaign title
     * @param description Campaign description
     * @param imageUrl Campaign image URL
     * @param beneficiary Address to receive funds
     * @param duration Campaign duration in seconds
     */
    function createCampaign(
        string calldata campaignId,
        string calldata title,
        string calldata description,
        string calldata imageUrl,
        address beneficiary,
        uint256 duration
    ) external {
        if (_campaigns[campaignId].exists) revert CampaignExists();
        if (duration < MIN_CAMPAIGN_DURATION || duration > MAX_CAMPAIGN_DURATION) {
            revert InvalidDuration();
        }

        Campaign storage c = _campaigns[campaignId];
        c.exists = true;
        c.campaignId = campaignId;
        c.title = title;
        c.description = description;
        c.imageUrl = imageUrl;
        c.creator = msg.sender;
        c.beneficiary = beneficiary;
        c.deadline = block.timestamp + duration;
        c.createdAt = block.timestamp;
        c.status = CampaignStatus.Active;

        // Initialize encrypted total to 0
        c.encryptedTotal = FHE.asEuint64(0);
        FHE.allowThis(c.encryptedTotal);

        _campaignIds.push(campaignId);
        totalCampaigns++;

        emit CampaignCreated(campaignId, title, msg.sender, beneficiary, c.deadline);
    }

    /**
     * @notice Donate encrypted HOPE points to a campaign
     * @param campaignId Campaign to donate to
     * @param encryptedPoints Encrypted point amount
     * @param proof FHE input proof
     */
    function donate(
        string calldata campaignId,
        externalEuint64 encryptedPoints,
        bytes calldata proof
    ) external {
        Campaign storage c = _campaigns[campaignId];
        if (!c.exists) revert CampaignNotFound();
        if (c.status != CampaignStatus.Active) revert CampaignEnded();
        if (block.timestamp >= c.deadline) revert CampaignEnded();

        UserBalance storage balance = _userBalances[msg.sender];
        if (!balance.initialized) revert NoBalance();

        // Convert external encrypted input
        euint64 points = FHE.fromExternal(encryptedPoints, proof);

        // Deduct from user balance (assumes user is honest about having enough)
        // In production, you'd need ZK proof or other verification
        balance.encryptedBalance = FHE.sub(balance.encryptedBalance, points);
        FHE.allow(balance.encryptedBalance, msg.sender);
        FHE.allowThis(balance.encryptedBalance);

        // Add to campaign total
        c.encryptedTotal = FHE.add(c.encryptedTotal, points);
        FHE.allowThis(c.encryptedTotal);

        // Update donor record
        Donor storage d = _donors[campaignId][msg.sender];
        if (!d.hasDonated) {
            d.hasDonated = true;
            d.firstDonatedAt = block.timestamp;
            c.donorCount++;
            _campaignDonors[campaignId].push(msg.sender);
        }

        // Add to donor's encrypted amount for this campaign
        if (FHE.toBytes32(d.encryptedAmount) == bytes32(0)) {
            d.encryptedAmount = points;
        } else {
            d.encryptedAmount = FHE.add(d.encryptedAmount, points);
        }
        d.lastDonatedAt = block.timestamp;

        FHE.allow(d.encryptedAmount, msg.sender);
        FHE.allowThis(d.encryptedAmount);

        totalDonations++;

        // Determine honor tier based on encrypted amount comparison
        HonorTier tier = _calculateHonorTier(d.encryptedAmount);

        emit DonationMade(campaignId, msg.sender, tier);
    }

    /**
     * @notice Calculate honor tier (simplified - returns based on donation count)
     * @dev In full implementation, would use FHE.gte comparisons
     */
    function _calculateHonorTier(euint64 /* amount */) internal pure returns (HonorTier) {
        // Simplified: return Gold for demo purposes
        // In production: use FHE.gte to compare against thresholds
        return HonorTier.Bronze;
    }

    // ============ Finalization Functions ============

    /**
     * @notice Request decryption of campaign total (after deadline)
     * @param campaignId Campaign to finalize
     */
    function requestFinalize(string calldata campaignId) external {
        Campaign storage c = _campaigns[campaignId];
        if (!c.exists) revert CampaignNotFound();
        if (block.timestamp < c.deadline) revert CampaignNotEnded();
        if (c.status != CampaignStatus.Active) revert AlreadyFinalized();

        // Mark as pending finalization
        c.status = CampaignStatus.PendingFinalize;

        // v0.9: Mark encrypted total as publicly decryptable
        FHE.makePubliclyDecryptable(c.encryptedTotal);

        emit FinalizeRequested(campaignId, FHE.toBytes32(c.encryptedTotal));
    }

    /**
     * @notice Submit decryption proof to finalize campaign
     * @param campaignId Campaign to finalize
     * @param abiEncodedTotal ABI-encoded decrypted total
     * @param decryptionProof Proof from relayer-sdk
     */
    function submitFinalizeProof(
        string calldata campaignId,
        bytes calldata abiEncodedTotal,
        bytes calldata decryptionProof
    ) external {
        Campaign storage c = _campaigns[campaignId];
        if (!c.exists) revert CampaignNotFound();
        if (c.status != CampaignStatus.PendingFinalize) revert CampaignNotFound();

        // v0.9: Verify decryption signature
        bytes32[] memory handles = new bytes32[](1);
        handles[0] = FHE.toBytes32(c.encryptedTotal);
        FHE.checkSignatures(handles, abiEncodedTotal, decryptionProof);

        // Store decrypted total
        c.finalTotalPoints = abi.decode(abiEncodedTotal, (uint64));
        c.status = CampaignStatus.Finalized;

        emit CampaignFinalized(campaignId, c.finalTotalPoints);
    }

    // ============ Withdrawal Functions ============

    /**
     * @notice Beneficiary withdraws ETH based on total points
     * @param campaignId Campaign to withdraw from
     */
    function withdraw(string calldata campaignId) external {
        Campaign storage c = _campaigns[campaignId];
        if (!c.exists) revert CampaignNotFound();
        if (c.status != CampaignStatus.Finalized) revert CampaignNotFinalized();
        if (c.withdrawn) revert AlreadyWithdrawn();
        if (msg.sender != c.beneficiary) revert NotBeneficiary();

        // Calculate ETH amount: points / 1000 = ETH
        uint256 ethAmount = (uint256(c.finalTotalPoints) * 1 ether) / POINTS_PER_ETH;

        if (ethAmount > totalReserve) revert InsufficientReserve();

        c.withdrawn = true;
        c.status = CampaignStatus.Withdrawn;
        totalReserve -= ethAmount;

        (bool success, ) = payable(c.beneficiary).call{value: ethAmount}("");
        if (!success) revert TransferFailed();

        emit Withdrawn(campaignId, c.beneficiary, ethAmount, c.finalTotalPoints);
    }

    /**
     * @notice Cancel a campaign (only creator, before deadline)
     * @param campaignId Campaign to cancel
     */
    function cancelCampaign(string calldata campaignId) external {
        Campaign storage c = _campaigns[campaignId];
        if (!c.exists) revert CampaignNotFound();
        if (msg.sender != c.creator) revert NotCreator();
        if (c.status != CampaignStatus.Active) revert AlreadyFinalized();

        c.status = CampaignStatus.Cancelled;

        emit CampaignCancelled(campaignId);
    }

    // ============ View Functions ============

    /**
     * @notice Get campaign details
     * @param campaignId Campaign ID
     * @return view Campaign data
     */
    function getCampaign(string calldata campaignId) external view returns (CampaignView memory) {
        Campaign storage c = _campaigns[campaignId];
        if (!c.exists) revert CampaignNotFound();

        return CampaignView({
            exists: c.exists,
            campaignId: c.campaignId,
            title: c.title,
            description: c.description,
            imageUrl: c.imageUrl,
            creator: c.creator,
            beneficiary: c.beneficiary,
            deadline: c.deadline,
            createdAt: c.createdAt,
            encryptedTotalHandle: FHE.toBytes32(c.encryptedTotal),
            donorCount: c.donorCount,
            status: c.status,
            finalTotalPoints: c.finalTotalPoints,
            withdrawn: c.withdrawn
        });
    }

    /**
     * @notice List all campaign IDs
     * @return Array of campaign IDs
     */
    function listCampaignIds() external view returns (string[] memory) {
        return _campaignIds;
    }

    /**
     * @notice Get donors for a campaign
     * @param campaignId Campaign ID
     * @return Array of donor addresses
     */
    function getCampaignDonors(string calldata campaignId) external view returns (address[] memory) {
        return _campaignDonors[campaignId];
    }

    /**
     * @notice Check if user has donated to a campaign
     * @param campaignId Campaign ID
     * @param user User address
     * @return hasDonated Whether user has donated
     * @return donationHandle Encrypted donation handle
     */
    function getDonorInfo(string calldata campaignId, address user) external view returns (
        bool hasDonated,
        bytes32 donationHandle,
        uint256 firstDonatedAt,
        uint256 lastDonatedAt
    ) {
        Donor storage d = _donors[campaignId][user];
        return (
            d.hasDonated,
            d.hasDonated ? FHE.toBytes32(d.encryptedAmount) : bytes32(0),
            d.firstDonatedAt,
            d.lastDonatedAt
        );
    }

    /**
     * @notice Get platform statistics
     */
    function getStats() external view returns (
        uint256 _totalReserve,
        uint256 _totalCampaigns,
        uint256 _totalDonations
    ) {
        return (totalReserve, totalCampaigns, totalDonations);
    }
}
