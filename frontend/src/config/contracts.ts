// HopeVault contract configuration
// Contract will be deployed to Sepolia testnet
const DEPLOYED_ADDRESS = "0xa7b61491dDdA04E98AfF59285Ac862076229C71B" as const;
const envAddress = (import.meta as any).env?.VITE_HOPE_VAULT_ADDRESS as `0x${string}` | undefined;
export const HOPE_VAULT_ADDRESS =
  envAddress && envAddress.startsWith("0x")
    ? envAddress
    : (DEPLOYED_ADDRESS as `0x${string}`);

// Sepolia Chain ID
export const CHAIN_ID = 11155111;

// Contract ABI - extracted from artifacts/contracts/HopeVault.sol/HopeVault.json
export const HOPE_VAULT_ABI = [
  {
    inputs: [],
    name: "AlreadyFinalized",
    type: "error"
  },
  {
    inputs: [],
    name: "AlreadyWithdrawn",
    type: "error"
  },
  {
    inputs: [],
    name: "CampaignEnded",
    type: "error"
  },
  {
    inputs: [],
    name: "CampaignExists",
    type: "error"
  },
  {
    inputs: [],
    name: "CampaignNotEnded",
    type: "error"
  },
  {
    inputs: [],
    name: "CampaignNotFinalized",
    type: "error"
  },
  {
    inputs: [],
    name: "CampaignNotFound",
    type: "error"
  },
  {
    inputs: [],
    name: "InsufficientDeposit",
    type: "error"
  },
  {
    inputs: [],
    name: "InsufficientReserve",
    type: "error"
  },
  {
    inputs: [],
    name: "InvalidDuration",
    type: "error"
  },
  {
    inputs: [],
    name: "InvalidKMSSignatures",
    type: "error"
  },
  {
    inputs: [],
    name: "NoBalance",
    type: "error"
  },
  {
    inputs: [],
    name: "NotBeneficiary",
    type: "error"
  },
  {
    inputs: [],
    name: "NotCreator",
    type: "error"
  },
  {
    inputs: [],
    name: "TransferFailed",
    type: "error"
  },
  {
    inputs: [],
    name: "ZamaProtocolUnsupported",
    type: "error"
  },
  {
    anonymous: false,
    inputs: [
      {
        indexed: true,
        internalType: "string",
        name: "campaignId",
        type: "string"
      }
    ],
    name: "CampaignCancelled",
    type: "event"
  },
  {
    anonymous: false,
    inputs: [
      {
        indexed: true,
        internalType: "string",
        name: "campaignId",
        type: "string"
      },
      {
        indexed: false,
        internalType: "string",
        name: "title",
        type: "string"
      },
      {
        indexed: true,
        internalType: "address",
        name: "creator",
        type: "address"
      },
      {
        indexed: true,
        internalType: "address",
        name: "beneficiary",
        type: "address"
      },
      {
        indexed: false,
        internalType: "uint256",
        name: "deadline",
        type: "uint256"
      }
    ],
    name: "CampaignCreated",
    type: "event"
  },
  {
    anonymous: false,
    inputs: [
      {
        indexed: true,
        internalType: "string",
        name: "campaignId",
        type: "string"
      },
      {
        indexed: false,
        internalType: "uint64",
        name: "totalPoints",
        type: "uint64"
      }
    ],
    name: "CampaignFinalized",
    type: "event"
  },
  {
    anonymous: false,
    inputs: [
      {
        indexed: true,
        internalType: "address",
        name: "user",
        type: "address"
      },
      {
        indexed: false,
        internalType: "uint256",
        name: "ethAmount",
        type: "uint256"
      },
      {
        indexed: false,
        internalType: "uint64",
        name: "points",
        type: "uint64"
      }
    ],
    name: "Deposited",
    type: "event"
  },
  {
    anonymous: false,
    inputs: [
      {
        indexed: true,
        internalType: "string",
        name: "campaignId",
        type: "string"
      },
      {
        indexed: true,
        internalType: "address",
        name: "donor",
        type: "address"
      },
      {
        indexed: false,
        internalType: "enum HopeVault.HonorTier",
        name: "tier",
        type: "uint8"
      }
    ],
    name: "DonationMade",
    type: "event"
  },
  {
    anonymous: false,
    inputs: [
      {
        indexed: true,
        internalType: "string",
        name: "campaignId",
        type: "string"
      },
      {
        indexed: false,
        internalType: "bytes32",
        name: "encryptedHandle",
        type: "bytes32"
      }
    ],
    name: "FinalizeRequested",
    type: "event"
  },
  {
    anonymous: false,
    inputs: [
      {
        indexed: false,
        internalType: "bytes32[]",
        name: "handlesList",
        type: "bytes32[]"
      },
      {
        indexed: false,
        internalType: "bytes",
        name: "abiEncodedCleartexts",
        type: "bytes"
      }
    ],
    name: "PublicDecryptionVerified",
    type: "event"
  },
  {
    anonymous: false,
    inputs: [
      {
        indexed: true,
        internalType: "string",
        name: "campaignId",
        type: "string"
      },
      {
        indexed: true,
        internalType: "address",
        name: "donor",
        type: "address"
      },
      {
        indexed: false,
        internalType: "uint64",
        name: "points",
        type: "uint64"
      }
    ],
    name: "RefundClaimed",
    type: "event"
  },
  {
    anonymous: false,
    inputs: [
      {
        indexed: true,
        internalType: "string",
        name: "campaignId",
        type: "string"
      },
      {
        indexed: true,
        internalType: "address",
        name: "beneficiary",
        type: "address"
      },
      {
        indexed: false,
        internalType: "uint256",
        name: "ethAmount",
        type: "uint256"
      },
      {
        indexed: false,
        internalType: "uint64",
        name: "points",
        type: "uint64"
      }
    ],
    name: "Withdrawn",
    type: "event"
  },
  {
    inputs: [],
    name: "MAX_CAMPAIGN_DURATION",
    outputs: [
      {
        internalType: "uint256",
        name: "",
        type: "uint256"
      }
    ],
    stateMutability: "view",
    type: "function"
  },
  {
    inputs: [],
    name: "MIN_CAMPAIGN_DURATION",
    outputs: [
      {
        internalType: "uint256",
        name: "",
        type: "uint256"
      }
    ],
    stateMutability: "view",
    type: "function"
  },
  {
    inputs: [],
    name: "MIN_DEPOSIT",
    outputs: [
      {
        internalType: "uint256",
        name: "",
        type: "uint256"
      }
    ],
    stateMutability: "view",
    type: "function"
  },
  {
    inputs: [],
    name: "POINTS_PER_ETH",
    outputs: [
      {
        internalType: "uint256",
        name: "",
        type: "uint256"
      }
    ],
    stateMutability: "view",
    type: "function"
  },
  {
    inputs: [
      {
        internalType: "string",
        name: "campaignId",
        type: "string"
      }
    ],
    name: "cancelCampaign",
    outputs: [],
    stateMutability: "nonpayable",
    type: "function"
  },
  {
    inputs: [],
    name: "confidentialProtocolId",
    outputs: [
      {
        internalType: "uint256",
        name: "",
        type: "uint256"
      }
    ],
    stateMutability: "view",
    type: "function"
  },
  {
    inputs: [
      {
        internalType: "string",
        name: "campaignId",
        type: "string"
      },
      {
        internalType: "string",
        name: "title",
        type: "string"
      },
      {
        internalType: "string",
        name: "description",
        type: "string"
      },
      {
        internalType: "string",
        name: "imageUrl",
        type: "string"
      },
      {
        internalType: "address",
        name: "beneficiary",
        type: "address"
      },
      {
        internalType: "uint256",
        name: "duration",
        type: "uint256"
      }
    ],
    name: "createCampaign",
    outputs: [],
    stateMutability: "nonpayable",
    type: "function"
  },
  {
    inputs: [],
    name: "deposit",
    outputs: [],
    stateMutability: "payable",
    type: "function"
  },
  {
    inputs: [
      {
        internalType: "string",
        name: "campaignId",
        type: "string"
      },
      {
        internalType: "externalEuint64",
        name: "encryptedPoints",
        type: "bytes32"
      },
      {
        internalType: "bytes",
        name: "proof",
        type: "bytes"
      }
    ],
    name: "donate",
    outputs: [],
    stateMutability: "nonpayable",
    type: "function"
  },
  {
    inputs: [
      {
        internalType: "string",
        name: "campaignId",
        type: "string"
      }
    ],
    name: "getCampaign",
    outputs: [
      {
        components: [
          {
            internalType: "bool",
            name: "exists",
            type: "bool"
          },
          {
            internalType: "string",
            name: "campaignId",
            type: "string"
          },
          {
            internalType: "string",
            name: "title",
            type: "string"
          },
          {
            internalType: "string",
            name: "description",
            type: "string"
          },
          {
            internalType: "string",
            name: "imageUrl",
            type: "string"
          },
          {
            internalType: "address",
            name: "creator",
            type: "address"
          },
          {
            internalType: "address",
            name: "beneficiary",
            type: "address"
          },
          {
            internalType: "uint256",
            name: "deadline",
            type: "uint256"
          },
          {
            internalType: "uint256",
            name: "createdAt",
            type: "uint256"
          },
          {
            internalType: "bytes32",
            name: "encryptedTotalHandle",
            type: "bytes32"
          },
          {
            internalType: "uint256",
            name: "donorCount",
            type: "uint256"
          },
          {
            internalType: "enum HopeVault.CampaignStatus",
            name: "status",
            type: "uint8"
          },
          {
            internalType: "uint64",
            name: "finalTotalPoints",
            type: "uint64"
          },
          {
            internalType: "bool",
            name: "withdrawn",
            type: "bool"
          }
        ],
        internalType: "struct HopeVault.CampaignView",
        name: "",
        type: "tuple"
      }
    ],
    stateMutability: "view",
    type: "function"
  },
  {
    inputs: [
      {
        internalType: "string",
        name: "campaignId",
        type: "string"
      }
    ],
    name: "getCampaignDonors",
    outputs: [
      {
        internalType: "address[]",
        name: "",
        type: "address[]"
      }
    ],
    stateMutability: "view",
    type: "function"
  },
  {
    inputs: [
      {
        internalType: "string",
        name: "campaignId",
        type: "string"
      },
      {
        internalType: "address",
        name: "user",
        type: "address"
      }
    ],
    name: "getDonorInfo",
    outputs: [
      {
        internalType: "bool",
        name: "hasDonated",
        type: "bool"
      },
      {
        internalType: "bytes32",
        name: "donationHandle",
        type: "bytes32"
      },
      {
        internalType: "uint256",
        name: "firstDonatedAt",
        type: "uint256"
      },
      {
        internalType: "uint256",
        name: "lastDonatedAt",
        type: "uint256"
      }
    ],
    stateMutability: "view",
    type: "function"
  },
  {
    inputs: [],
    name: "getMyBalanceHandle",
    outputs: [
      {
        internalType: "bytes32",
        name: "handle",
        type: "bytes32"
      }
    ],
    stateMutability: "view",
    type: "function"
  },
  {
    inputs: [],
    name: "getMyDepositStats",
    outputs: [
      {
        internalType: "uint256",
        name: "totalDeposited",
        type: "uint256"
      },
      {
        internalType: "uint256",
        name: "depositCount",
        type: "uint256"
      },
      {
        internalType: "bool",
        name: "hasBalance",
        type: "bool"
      }
    ],
    stateMutability: "view",
    type: "function"
  },
  {
    inputs: [],
    name: "getStats",
    outputs: [
      {
        internalType: "uint256",
        name: "_totalReserve",
        type: "uint256"
      },
      {
        internalType: "uint256",
        name: "_totalCampaigns",
        type: "uint256"
      },
      {
        internalType: "uint256",
        name: "_totalDonations",
        type: "uint256"
      }
    ],
    stateMutability: "view",
    type: "function"
  },
  {
    inputs: [],
    name: "listCampaignIds",
    outputs: [
      {
        internalType: "string[]",
        name: "",
        type: "string[]"
      }
    ],
    stateMutability: "view",
    type: "function"
  },
  {
    inputs: [
      {
        internalType: "string",
        name: "campaignId",
        type: "string"
      }
    ],
    name: "requestFinalize",
    outputs: [],
    stateMutability: "nonpayable",
    type: "function"
  },
  {
    inputs: [
      {
        internalType: "string",
        name: "campaignId",
        type: "string"
      },
      {
        internalType: "bytes",
        name: "abiEncodedTotal",
        type: "bytes"
      },
      {
        internalType: "bytes",
        name: "decryptionProof",
        type: "bytes"
      }
    ],
    name: "submitFinalizeProof",
    outputs: [],
    stateMutability: "nonpayable",
    type: "function"
  },
  {
    inputs: [],
    name: "totalCampaigns",
    outputs: [
      {
        internalType: "uint256",
        name: "",
        type: "uint256"
      }
    ],
    stateMutability: "view",
    type: "function"
  },
  {
    inputs: [],
    name: "totalDonations",
    outputs: [
      {
        internalType: "uint256",
        name: "",
        type: "uint256"
      }
    ],
    stateMutability: "view",
    type: "function"
  },
  {
    inputs: [],
    name: "totalReserve",
    outputs: [
      {
        internalType: "uint256",
        name: "",
        type: "uint256"
      }
    ],
    stateMutability: "view",
    type: "function"
  },
  {
    inputs: [
      {
        internalType: "string",
        name: "campaignId",
        type: "string"
      }
    ],
    name: "withdraw",
    outputs: [],
    stateMutability: "nonpayable",
    type: "function"
  }
] as const;

// Campaign status
export const CampaignStatus = {
  Active: 0,
  PendingFinalize: 1,
  Finalized: 2,
  Withdrawn: 3,
  Cancelled: 4
} as const;
export type CampaignStatus = typeof CampaignStatus[keyof typeof CampaignStatus];

// Honor tier
export const HonorTier = {
  None: 0,
  Bronze: 1,
  Silver: 2,
  Gold: 3
} as const;
export type HonorTier = typeof HonorTier[keyof typeof HonorTier];

// Contract constants
export const POINTS_PER_ETH = 1000n;
export const MIN_DEPOSIT = 1000000000000000n; // 0.001 ETH
export const MIN_CAMPAIGN_DURATION = 600n; // 10 minutes
export const MAX_CAMPAIGN_DURATION = 2592000n; // 30 days
