# HopeVault 🤝

> **Privacy-First Charity Platform Powered by Fully Homomorphic Encryption**

[![Live Demo](https://img.shields.io/badge/demo-live-success)](https://hopevault.vercel.app/)
[![Zama fhEVM](https://img.shields.io/badge/Zama-fhEVM%20v0.9.1-blue)](https://docs.zama.ai/fhevm)
[![License](https://img.shields.io/badge/license-MIT-green)](LICENSE)

HopeVault is a decentralized charity donation platform where individual donation amounts remain completely private through Fully Homomorphic Encryption (FHE), while campaign totals are transparently verifiable on-chain. Built on Zama's fhEVM technology, HopeVault ensures donors can support causes they care about without revealing their contribution amounts.

🌐 **Live Application**: [https://hopevault.vercel.app/](https://hopevault.vercel.app/)

---

## 🎯 Vision

### The Problem
Traditional charity platforms face a fundamental tension:
- **Privacy vs Transparency**: Donors want privacy over their contribution amounts, but charities need to prove they're collecting and using funds properly
- **Social Pressure**: Public donation amounts can create uncomfortable social dynamics
- **Data Privacy**: Personal financial information is often exposed unnecessarily
- **Trust Issues**: Centralized platforms require trusting intermediaries with both funds and data

### Our Solution
HopeVault leverages Fully Homomorphic Encryption (FHE) to solve this paradox:
- ✅ **Individual Privacy**: Donation amounts are encrypted end-to-end using FHE
- ✅ **Aggregate Transparency**: Campaign totals are publicly verifiable after decryption
- ✅ **Mathematical Guarantees**: Privacy is cryptographically proven, not promised
- ✅ **Decentralized Trust**: No intermediaries can access individual donation data

### Core Principles
1. **Privacy by Default**: Individual donation amounts are never revealed
2. **Transparency Where It Matters**: Total campaign funds are publicly verifiable
3. **Donor Empowerment**: Users maintain control over their financial privacy
4. **Accountability**: Beneficiaries can prove total funds raised and withdrawn

---

## 🏗️ Technical Architecture

### Technology Stack

#### Smart Contracts
- **Blockchain**: Ethereum Sepolia Testnet
- **FHE Framework**: Zama fhEVM v0.9.1 with ZamaEthereumConfig
- **Solidity Version**: 0.8.24 (Cancun EVM)
- **Encryption**: euint64 for balance and donation amounts
- **Decryption Model**: Self-relaying (no Oracle dependency)

#### Frontend
- **Framework**: React 19 + TypeScript
- **Build Tool**: Vite 7
- **Styling**: TailwindCSS + shadcn/ui
- **Wallet Integration**: RainbowKit + wagmi + viem
- **Contract Interaction**: ethers.js v6
- **FHE SDK**: @zama-fhe/relayer-sdk v0.3.0-5
- **Deployment**: Vercel

#### Testing
- **Framework**: Hardhat + Mocha + Chai
- **TypeScript Support**: ts-node + TypeChain
- **Coverage**: 50+ unit tests covering basic and FHE operations

### Architecture Overview

```
┌─────────────────────────────────────────────────────────────┐
│                       Frontend (React)                       │
│  ┌─────────────────────────────────────────────────────┐   │
│  │  User Interface (shadcn/ui)                          │   │
│  │  ├── Campaign Explorer                               │   │
│  │  ├── Donation Flow                                   │   │
│  │  ├── Wallet Management                               │   │
│  │  └── Campaign Creation                               │   │
│  └─────────────────────────────────────────────────────┘   │
│  ┌─────────────────────────────────────────────────────┐   │
│  │  FHE Layer (Zama SDK)                                │   │
│  │  ├── Encryption (createEncryptedInput)               │   │
│  │  ├── Decryption (publicDecrypt)                      │   │
│  │  └── Proof Generation                                │   │
│  └─────────────────────────────────────────────────────┘   │
│  ┌─────────────────────────────────────────────────────┐   │
│  │  Web3 Layer (RainbowKit + wagmi)                     │   │
│  │  ├── Wallet Connection                               │   │
│  │  ├── Transaction Signing                             │   │
│  │  └── Contract Calls                                  │   │
│  └─────────────────────────────────────────────────────┘   │
└─────────────────────────────────────────────────────────────┘
                           ↓↑ HTTPS/WSS
┌─────────────────────────────────────────────────────────────┐
│              Ethereum Sepolia Testnet                        │
│  ┌─────────────────────────────────────────────────────┐   │
│  │  HopeVault Smart Contract                            │   │
│  │  ├── User Balance Management (euint64)               │   │
│  │  ├── Campaign Management                             │   │
│  │  ├── Encrypted Donations (FHE.add)                   │   │
│  │  ├── Campaign Finalization (FHE.makePubliclyDecrypt) │   │
│  │  └── Beneficiary Withdrawals                         │   │
│  └─────────────────────────────────────────────────────┘   │
└─────────────────────────────────────────────────────────────┘
```

### FHE Data Flow

#### Deposit Flow
```
User → Deposit 1 ETH → Contract
                ↓
        Calculate: 1000 HOPE points
                ↓
        FHE.asEuint64(1000) → Encrypted Balance
                ↓
        Store: euint64 balance (encrypted)
                ↓
        Emit: Deposited(user, 1 ETH, 1000 points)
```

#### Donation Flow
```
User → Frontend: Select donation amount
        ↓
Frontend → FHE SDK: createEncryptedInput(points)
        ↓
FHE SDK → Generate: { handle, inputProof }
        ↓
User → Contract: donate(campaignId, handle, proof)
        ↓
Contract → Verify: FHE.fromExternal(handle, proof)
        ↓
Contract → Deduct: balance = FHE.sub(balance, points)
        ↓
Contract → Add: campaignTotal = FHE.add(total, points)
        ↓
Contract → Store: Updated encrypted values
        ↓
Emit: DonationMade(campaignId, donor, tier) // Amount NOT revealed
```

#### Finalization Flow
```
Campaign Deadline Passes
        ↓
Anyone → requestFinalize(campaignId)
        ↓
Contract → FHE.makePubliclyDecryptable(encryptedTotal)
        ↓
Status: PendingFinalize
        ↓
Anyone → Frontend: publicDecrypt(handle)
        ↓
Relayer SDK → Decrypt: Returns clearValue + proof
        ↓
Anyone → Contract: submitFinalizeProof(abiEncoded, proof)
        ↓
Contract → Verify: FHE.checkSignatures(handles, values, proof)
        ↓
Contract → Store: finalTotalPoints (plaintext)
        ↓
Status: Finalized
        ↓
Beneficiary → withdraw(campaignId)
        ↓
Contract → Transfer: ETH based on finalTotalPoints
```

### Key Features

#### Privacy Guarantees
- **Individual Amounts**: Never revealed on-chain or in events
- **Encrypted Storage**: All balances and donations use euint64
- **Zero-Knowledge Proofs**: FHE input proofs verify correctness without revealing values
- **Homomorphic Operations**: FHE.add/sub work on encrypted values directly

#### Transparency Mechanisms
- **Campaign Totals**: Publicly decrypted after deadline
- **Donor Count**: Visible without revealing individual amounts
- **Withdrawal Proof**: On-chain record of beneficiary withdrawals
- **Immutable Audit Trail**: All operations recorded on blockchain

#### Security Features
- **Re-entrancy Protection**: Checks-Effects-Interactions pattern
- **Access Control**: Role-based permissions for campaign operations
- **Input Validation**: Strict validation of all user inputs
- **Time Locks**: Campaigns cannot be modified after deadline
- **Proof Verification**: FHE proofs verified via checkSignatures

---

## 🚀 Getting Started

### Prerequisites
- Node.js 18+ and npm
- MetaMask or compatible Web3 wallet
- Sepolia testnet ETH (get from [faucet](https://sepoliafaucet.com/))

### Installation

```bash
# Clone repository
git clone https://github.com/yourusername/hopevault.git
cd hopevault

# Install contract dependencies
npm install

# Install frontend dependencies
cd frontend
npm install
```

### Running Locally

#### 1. Compile Contracts
```bash
npm run compile
```

#### 2. Run Tests
```bash
# All tests
npm test

# Basic functionality tests
npm run test:basic

# FHE-specific tests
npm run test:fhe
```

#### 3. Deploy to Sepolia
```bash
# Set environment variables
cp .env.example .env
# Edit .env with your PRIVATE_KEY and SEPOLIA_RPC_URL

# Deploy
npm run deploy
```

#### 4. Start Frontend
```bash
cd frontend
npm run dev
```

Visit `http://localhost:5173`

### Environment Variables

**Root `.env`** (for contract deployment):
```env
SEPOLIA_RPC_URL=https://ethereum-sepolia-rpc.publicnode.com
PRIVATE_KEY=your_private_key_here
STAKE_TOKEN=0x7ABDC2FF0966359e327Ef8f749fBB659eE2ba59C
```

**Frontend `.env`** (for frontend):
```env
VITE_HOPEVAULT_ADDRESS=deployed_contract_address
VITE_WALLETCONNECT_PROJECT_ID=your_project_id
```

---

## 📖 How It Works

### For Donors

1. **Connect Wallet**: Connect your MetaMask or compatible wallet to Sepolia testnet
2. **Deposit ETH**: Convert ETH to HOPE points (1 ETH = 1,000 HOPE)
   - Your balance is encrypted using FHE
   - You receive an encrypted balance handle
3. **Browse Campaigns**: Explore active charity campaigns
4. **Make Donation**: Choose amount and donate
   - Amount is encrypted before sending to blockchain
   - Your contribution remains private
   - Campaign sees donor count increase, not individual amounts
5. **Track Impact**: See total campaign progress after finalization

### For Campaign Creators

1. **Create Campaign**:
   - Set title, description, beneficiary address
   - Define duration (10 minutes to 30 days)
   - Upload campaign image
2. **Accept Donations**: Campaign accumulates encrypted donations
3. **Request Finalization**: After deadline, anyone can trigger decryption
4. **Verify Total**: Total donation amount is publicly revealed
5. **Withdraw Funds**: Beneficiary withdraws corresponding ETH

### For Auditors

1. **Verify Campaign**: Check campaign details on blockchain
2. **Monitor Donations**: Track donor count (not amounts)
3. **Verify Finalization**: After deadline, verify decryption proof
4. **Audit Withdrawal**: Verify beneficiary withdrawal matches total

---

## 🛣️ Development Roadmap

### Phase 1: Foundation ✅ **(Current)**
**Status**: Live on Sepolia Testnet

**Achievements**:
- ✅ Core HopeVault smart contract with FHE encryption
- ✅ Deposit and encrypted balance management
- ✅ Campaign creation and management
- ✅ Encrypted donation system
- ✅ Campaign finalization with public decryption
- ✅ Beneficiary withdrawal mechanism
- ✅ React frontend with RainbowKit integration
- ✅ Complete test suite (50+ tests)
- ✅ Deployment on Vercel
- ✅ Tutorial video and documentation

**Key Metrics**:
- Contract Address: `0xa7b61491dDdA04E98AfF59285Ac862076229C71B`
- Network: Ethereum Sepolia
- Frontend: https://hopevault.vercel.app/

---

### Phase 2: Enhanced Features
**Goal**: Improve user experience and add advanced functionality

**Planned Features**:
- **Campaign Categories**: Organize campaigns by cause (Health, Education, Environment, etc.)
- **Search & Filters**: Advanced campaign discovery
- **Donation History**: Personal donation tracking dashboard
- **Recurring Donations**: Set up automated recurring contributions
- **Campaign Updates**: Allow creators to post progress updates
- **Social Sharing**: Share campaigns on social media
- **Email Notifications**: Notify beneficiaries of donations and milestones
- **Multi-Currency Support**: Accept donations in multiple tokens (USDC, DAI, etc.)
- **Donation Matching**: Platform or third-party matching programs
- **Leaderboards**: Anonymous donor rankings by campaign (without revealing amounts)

**Technical Improvements**:
- Gas optimization for FHE operations
- Batch donation processing
- Enhanced error handling and user feedback
- Progressive Web App (PWA) support
- Mobile-optimized interface

---

### Phase 3: Governance & Decentralization
**Goal**: Community-driven platform governance

**Planned Features**:
- **DAO Structure**: Decentralized governance for platform decisions
- **HOPE Token**: Governance token for voting rights
- **Proposal System**: Community proposals for new features
- **Treasury Management**: Transparent platform fee management
- **Dispute Resolution**: Decentralized mechanism for handling disputes
- **Verification System**: Community-driven campaign verification
- **Stake Requirements**: Anti-spam measures for campaign creation
- **Reputation System**: Track campaign creator reliability

**Governance Scope**:
- Platform fee structure
- Feature prioritization
- Campaign verification criteria
- Emergency response procedures
- Grant allocations for development

---

### Phase 4: Ecosystem Expansion
**Goal**: Build comprehensive charity ecosystem

**Planned Features**:
- **Impact Tracking**: Measure and display real-world impact
- **Beneficiary Reporting**: Standardized impact reports
- **Third-Party Integration**:
  - Charity verification APIs (GuideStar, Charity Navigator)
  - Accounting software integration
  - Tax receipt generation
- **NFT Badges**: Commemorative NFTs for donors
- **Quadratic Funding**: Implement QF for public goods
- **Grant Programs**: Platform-sponsored initiatives
- **Partnership Network**: Verified charity partnerships
- **Analytics Dashboard**: Advanced analytics for campaigns

**Impact Measurement**:
- Lives impacted metrics
- Resources distributed
- Projects completed
- Geographic reach

---

### Phase 5: Mainnet & Scale
**Goal**: Production-ready deployment with global reach

**Planned Features**:
- **Mainnet Deployment**: Launch on Ethereum mainnet
- **L2 Integration**: Deploy on Optimism, Arbitrum, Base for lower fees
- **Cross-Chain Bridges**: Enable donations across multiple chains
- **Fiat On-Ramp**: Credit card donations via partners
- **Mobile Apps**: Native iOS and Android applications
- **Regional Expansion**: Multi-language support (10+ languages)
- **Legal Compliance**: Regulatory compliance framework
- **KYC/AML Options**: Optional verification for large donations
- **Tax Integration**: Automated tax receipt generation
- **Enterprise Partnerships**: Corporate CSR program integration

**Scaling Targets**:
- Support 10,000+ concurrent campaigns
- Process 100,000+ donations per day
- Serve users in 50+ countries
- $10M+ total donated

---

### Phase 6: Advanced Privacy Features
**Goal**: State-of-the-art privacy technology

**Planned Features**:
- **Private Campaigns**: Fully private campaigns (even totals hidden until end)
- **Anonymous Donations**: ZK-proof based identity privacy
- **Private Messaging**: Encrypted donor-beneficiary communication
- **Advanced FHE Operations**: Support for more complex encrypted computations
- **Zero-Knowledge Analytics**: Privacy-preserving analytics
- **Threshold Decryption**: Multi-party decryption for enhanced security
- **Time-Locked Encryption**: Future-dated decryption
- **Verifiable Shuffle**: Provably random donor selection for prizes

**Research Areas**:
- FHE circuit optimization
- ZK-SNARK integration
- Hybrid encryption schemes
- Privacy-preserving machine learning for fraud detection

---

### Phase 7: Institutional & Enterprise
**Goal**: Support for large-scale charitable operations

**Planned Features**:
- **Institutional Dashboard**: Advanced management for large organizations
- **Multi-Signature Wallets**: Enhanced security for large funds
- **Compliance Toolkit**: Built-in compliance and reporting tools
- **White-Label Solution**: Customizable platform for organizations
- **API Access**: Enterprise API for integrations
- **Bulk Operations**: Handle large-scale donation campaigns
- **Custom Workflows**: Configurable approval and disbursement flows
- **Advanced Reporting**: Detailed financial and impact reports
- **Audit Support**: Tools for external auditors
- **SLA Guarantees**: Enterprise-grade reliability

**Target Organizations**:
- International NGOs
- Corporate foundations
- Government programs
- Educational institutions
- Healthcare systems

---

## 🧪 Testing

### Test Suite Overview

We maintain comprehensive test coverage across three test files:

#### `test/HopeVault.test.ts` - Basic Functionality
- **Deployment**: Contract initialization and state
- **Deposits**: ETH deposits, HOPE minting, balance tracking
- **Campaign Creation**: Creation, validation, listing
- **Campaign Management**: Cancellation, permissions
- **Withdrawal**: Restrictions and validation
- **Finalization**: Request and timing validation

#### `test/HopeVault.fhe.test.ts` - FHE Operations
- **Encrypted Balances**: Handle generation and updates
- **Encrypted Donations**: Privacy guarantees
- **Encrypted Totals**: Aggregation without revealing amounts
- **Decryption Flow**: Public decryption process
- **Privacy Verification**: Event and storage privacy
- **Gas Efficiency**: FHE operation costs

#### `test/HopeVault.fixture.ts` - Test Utilities
Reusable fixtures and helpers for consistent testing

### Running Tests

```bash
# All tests
npm test

# Basic tests only
npm run test:basic

# FHE tests only
npm run test:fhe

# With coverage (if configured)
npm run test:coverage
```

---

## 🔒 Security

### Audit Status
- **Status**: Unaudited (testnet deployment)
- **Planned**: Professional security audit before mainnet

### Security Measures
- ✅ Re-entrancy protection (Checks-Effects-Interactions)
- ✅ Access control (role-based permissions)
- ✅ Input validation (comprehensive checks)
- ✅ Integer overflow protection (Solidity 0.8+)
- ✅ FHE proof verification
- ✅ Time-lock mechanisms
- ✅ Emergency pause functionality (planned)

### Responsible Disclosure
If you discover a security vulnerability, please email: [security@hopevault.org](mailto:security@hopevault.org)

---

## 📜 Smart Contract API

### Core Functions

#### Deposit Functions
```solidity
function deposit() external payable
function getMyBalanceHandle() external view returns (bytes32)
function getMyDepositStats() external view returns (uint256, uint256, bool)
```

#### Campaign Functions
```solidity
function createCampaign(
    string calldata campaignId,
    string calldata title,
    string calldata description,
    string calldata imageUrl,
    address beneficiary,
    uint256 duration
) external

function donate(
    string calldata campaignId,
    externalEuint64 encryptedPoints,
    bytes calldata proof
) external

function cancelCampaign(string calldata campaignId) external
```

#### Finalization Functions
```solidity
function requestFinalize(string calldata campaignId) external

function submitFinalizeProof(
    string calldata campaignId,
    bytes calldata abiEncodedTotal,
    bytes calldata decryptionProof
) external

function withdraw(string calldata campaignId) external
```

#### View Functions
```solidity
function getCampaign(string calldata campaignId) external view returns (CampaignView)
function listCampaignIds() external view returns (string[])
function getCampaignDonors(string calldata campaignId) external view returns (address[])
function getDonorInfo(string calldata, address) external view returns (bool, bytes32, uint256, uint256)
function getStats() external view returns (uint256, uint256, uint256)
```

---

## 🤝 Contributing

We welcome contributions from the community! Please see our [Contributing Guidelines](CONTRIBUTING.md) for details.

### Development Setup
1. Fork the repository
2. Create your feature branch: `git checkout -b feature/amazing-feature`
3. Commit your changes: `git commit -m 'Add amazing feature'`
4. Push to the branch: `git push origin feature/amazing-feature`
5. Open a Pull Request

### Code Style
- Follow Solidity style guide for smart contracts
- Use TypeScript strict mode for frontend
- Write comprehensive tests for new features
- Document public APIs with JSDoc/NatSpec

---

## 📝 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

---

## 🙏 Acknowledgments

- **Zama** - For the groundbreaking fhEVM technology
- **Ethereum Foundation** - For the robust blockchain platform
- **RainbowKit** - For excellent wallet integration
- **Vercel** - For seamless deployment
- **Open Source Community** - For the amazing tools and libraries

---

## 📞 Contact & Community

- **Website**: [https://hopevault.vercel.app/](https://hopevault.vercel.app/)
- **Documentation**: [https://docs.hopevault.org](https://docs.hopevault.org) *(Coming Soon)*
- **GitHub**: [https://github.com/yourusername/hopevault](https://github.com/yourusername/hopevault)
- **Discord**: [Join our community](https://discord.gg/hopevault) *(Coming Soon)*
- **Twitter**: [@HopeVault](https://twitter.com/hopevault) *(Coming Soon)*
- **Email**: [hello@hopevault.org](mailto:hello@hopevault.org)

---

## 🌟 Support the Project

If you believe in privacy-preserving charitable giving, consider:
- ⭐ Starring this repository
- 🐛 Reporting bugs and suggesting features
- 💻 Contributing code or documentation
- 📢 Sharing with your network
- 💰 Using the platform for your charitable campaigns

---

**Built with ❤️ using Zama fhEVM | Ensuring Privacy in Every Donation**
