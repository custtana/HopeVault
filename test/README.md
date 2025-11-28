# HopeVault Test Suite

This directory contains unit tests for the HopeVault smart contract.

## Test Files

### 1. HopeVault.fixture.ts
Deployment utilities and helper functions for tests:
- `deployHopeVaultFixture()` - Deploy clean HopeVault contract
- `deployHopeVaultWithDepositsFixture()` - Deploy with users who have deposited
- `deployHopeVaultWithCampaignFixture()` - Deploy with an active campaign
- `createEncryptedDonation()` - Helper to create encrypted donations
- `timeTravel()` - Fast forward blockchain time
- `getCurrentTimestamp()` - Get current block timestamp

### 2. HopeVault.test.ts
Basic functionality tests covering:
- **Deployment**: Contract initialization and state
- **Deposits**: ETH deposits, HOPE point minting, balance tracking
- **Campaign Creation**: Creating campaigns, validation, listing
- **Campaign Cancellation**: Canceling campaigns, permissions
- **View Functions**: Platform stats, donor info
- **Withdrawal**: Withdrawal restrictions
- **Finalization**: Request finalization after deadline

### 3. HopeVault.fhe.test.ts
FHE-specific tests covering:
- **Encrypted Balances**: Balance encryption, handle generation, updates
- **Encrypted Donations**: Donation encryption, donor tracking, restrictions
- **Encrypted Campaign Total**: Total aggregation without revealing amounts
- **FHE Privacy Guarantees**: Event privacy, balance privacy
- **FHE Decryption Flow**: Public decryption after campaign ends
- **Honor Tier System**: Tier assignment based on encrypted amounts
- **Gas Efficiency**: FHE operation gas usage

## Running Tests

```bash
# Run all tests
npm test

# Run basic tests only
npm run test:basic

# Run FHE tests only
npm run test:fhe
```

## Dependencies

The test suite requires:
- `hardhat` - Ethereum development environment
- `@nomicfoundation/hardhat-chai-matchers` - Chai matchers for testing
- `@nomicfoundation/hardhat-network-helpers` - Time travel and fixture helpers
- `@fhevm/hardhat-plugin` - FHE operations on local testnet
- `@typechain/hardhat` - TypeScript bindings for contracts
- `chai` - Assertion library
- `mocha` - Test framework
- `typescript` - TypeScript compiler
- `ts-node` - TypeScript execution

## Test Patterns

### Using Fixtures
```typescript
import { loadFixture } from "@nomicfoundation/hardhat-network-helpers";
import { deployHopeVaultFixture } from "./HopeVault.fixture";

it("Should test something", async function () {
  const { hopeVault, alice, bob } = await loadFixture(deployHopeVaultFixture);
  // ... test code
});
```

### Time Travel
```typescript
import { timeTravel } from "./HopeVault.fixture";

// Fast forward 7 days
await timeTravel(7 * 24 * 60 * 60);
```

### Testing Events
```typescript
await expect(hopeVault.connect(alice).deposit({ value: ethers.parseEther("1.0") }))
  .to.emit(hopeVault, "Deposited")
  .withArgs(alice.address, ethers.parseEther("1.0"), 1000n);
```

### Testing Reverts
```typescript
await expect(
  hopeVault.connect(alice).deposit({ value: ethers.parseEther("0.0001") })
).to.be.revertedWithCustomError(hopeVault, "InsufficientDeposit");
```

## Test Coverage

The test suite covers:
- ✅ Contract deployment
- ✅ ETH deposits and HOPE point minting
- ✅ Encrypted balance management
- ✅ Campaign creation and validation
- ✅ Encrypted donations
- ✅ Campaign finalization
- ✅ Beneficiary withdrawals
- ✅ Campaign cancellation
- ✅ Privacy guarantees
- ✅ Error handling and edge cases

## Notes

- All FHE operations use the Zama fhEVM plugin
- Tests run on Hardhat's local network with FHE support
- Encrypted values are tested via their handles (bytes32)
- Decryption requires campaign finalization first
- Time-dependent tests use `timeTravel()` helper
