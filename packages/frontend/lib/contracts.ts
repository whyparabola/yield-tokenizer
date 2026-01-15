/**
 * Smart Contract ABIs and Configuration
 * Auto-generated from Foundry compilation
 *
 * Update contract addresses in .env.local after deployment
 */

// ============================================
// NETWORK CONFIGURATION
// ============================================

export const NETWORK = {
  ID: 5003,
  NAME: 'Mantle Sepolia',
  RPC_URL: 'https://rpc.sepolia.mantle.xyz',
  EXPLORER_URL: 'https://sepolia.mantlescan.xyz',
} as const;

// ============================================
// CONTRACT ADDRESSES
// ============================================

export const CONTRACTS = {
  // mETH Liquid Staking Token (MockMETH deployed for testing)
  METH: '0x3750e90F14a7a18AfB6c90d1748aa38755792302',

  // YieldMETH Protocol Contracts (Redeployed on Sepolia with 1min oracle cooldown)
  ORACLE: '0x1EDB954E0a6df3d207E14be39A069B9C99AF7276',
  STREAMER: '0x57A514681df99d8C35236b4B2B6F8eE1cD805B92',
  VAULT: '0x9c5b7Ed60021c7884dDC6aD37329f4D461E90c1a',
} as const;

// ============================================
// CONTRACT ABIs
// ============================================

// IMETHToken ABI (mETH ERC20) - Extended with full ERC20 compatibility
export const METH_ABI = [
  // Standard ERC20 functions
  {
    name: 'name',
    type: 'function',
    inputs: [],
    outputs: [{ name: '', type: 'string' }],
    stateMutability: 'view',
  },
  {
    name: 'symbol',
    type: 'function',
    inputs: [],
    outputs: [{ name: '', type: 'string' }],
    stateMutability: 'view',
  },
  {
    name: 'decimals',
    type: 'function',
    inputs: [],
    outputs: [{ name: '', type: 'uint8' }],
    stateMutability: 'view',
  },
  {
    name: 'totalSupply',
    type: 'function',
    inputs: [],
    outputs: [{ name: '', type: 'uint256' }],
    stateMutability: 'view',
  },
  {
    name: 'balanceOf',
    type: 'function',
    inputs: [{ name: 'account', type: 'address' }],
    outputs: [{ name: '', type: 'uint256' }],
    stateMutability: 'view',
  },
  {
    name: 'transfer',
    type: 'function',
    inputs: [
      { name: 'to', type: 'address' },
      { name: 'amount', type: 'uint256' },
    ],
    outputs: [{ name: '', type: 'bool' }],
    stateMutability: 'nonpayable',
  },
  {
    name: 'allowance',
    type: 'function',
    inputs: [
      { name: 'owner', type: 'address' },
      { name: 'spender', type: 'address' },
    ],
    outputs: [{ name: '', type: 'uint256' }],
    stateMutability: 'view',
  },
  {
    name: 'approve',
    type: 'function',
    inputs: [
      { name: 'spender', type: 'address' },
      { name: 'amount', type: 'uint256' },
    ],
    outputs: [{ name: '', type: 'bool' }],
    stateMutability: 'nonpayable',
  },
  {
    name: 'transferFrom',
    type: 'function',
    inputs: [
      { name: 'from', type: 'address' },
      { name: 'to', type: 'address' },
      { name: 'amount', type: 'uint256' },
    ],
    outputs: [{ name: '', type: 'bool' }],
    stateMutability: 'nonpayable',
  },
  // mETH specific function
  {
    name: 'totalControlledETH',
    type: 'function',
    inputs: [],
    outputs: [{ name: '', type: 'uint256' }],
    stateMutability: 'view',
  },
  // MockMETH specific functions
  {
    name: 'mint',
    type: 'function',
    inputs: [
      { name: 'to', type: 'address' },
      { name: 'amount', type: 'uint256' }
    ],
    outputs: [],
    stateMutability: 'nonpayable',
  },
  {
    name: 'faucet',
    type: 'function',
    inputs: [],
    outputs: [],
    stateMutability: 'nonpayable',
  },
  {
    name: 'faucetAmount',
    type: 'function',
    inputs: [],
    outputs: [{ name: '', type: 'uint256' }],
    stateMutability: 'view',
  },
  {
    name: 'faucetCooldown',
    type: 'function',
    inputs: [],
    outputs: [{ name: '', type: 'uint256' }],
    stateMutability: 'view',
  },

  // ERC20 Events
  {
    name: 'Transfer',
    type: 'event',
    inputs: [
      { name: 'from', type: 'address', indexed: true },
      { name: 'to', type: 'address', indexed: true },
      { name: 'value', type: 'uint256', indexed: false },
    ],
  },
  {
    name: 'Approval',
    type: 'event',
    inputs: [
      { name: 'owner', type: 'address', indexed: true },
      { name: 'spender', type: 'address', indexed: true },
      { name: 'value', type: 'uint256', indexed: false },
    ],
  },
] as const;

// YieldOracle ABI
export const ORACLE_ABI = [
  {
    name: 'getExchangeRate',
    type: 'function',
    inputs: [],
    outputs: [{ name: '', type: 'uint256' }],
    stateMutability: 'view',
  },
  {
    name: 'updateExchangeRate',
    type: 'function',
    inputs: [],
    outputs: [],
    stateMutability: 'nonpayable',
  },
  {
    name: 'getTimeWeightedRate',
    type: 'function',
    inputs: [{ name: 'period', type: 'uint256' }],
    outputs: [{ name: '', type: 'uint256' }],
    stateMutability: 'view',
  },
  {
    name: 'ExchangeRateUpdated',
    type: 'event',
    inputs: [
      { name: 'oldRate', type: 'uint256', indexed: true },
      { name: 'newRate', type: 'uint256', indexed: true },
      { name: 'timestamp', type: 'uint256', indexed: false },
    ],
  },
] as const;

// YieldStreamer ABI
export const STREAMER_ABI = [
  {
    name: 'createStream',
    type: 'function',
    inputs: [
      { name: 'recipient', type: 'address' },
      { name: 'amount', type: 'uint256' },
      { name: 'ratePerSecond', type: 'uint256' },
    ],
    outputs: [{ name: 'streamId', type: 'uint256' }],
    stateMutability: 'nonpayable',
  },
  {
    name: 'claimStream',
    type: 'function',
    inputs: [{ name: 'streamId', type: 'uint256' }],
    outputs: [{ name: 'amount', type: 'uint256' }],
    stateMutability: 'nonpayable',
  },
  {
    name: 'getStreamableAmount',
    type: 'function',
    inputs: [{ name: 'streamId', type: 'uint256' }],
    outputs: [{ name: '', type: 'uint256' }],
    stateMutability: 'view',
  },
  {
    name: 'cancelStream',
    type: 'function',
    inputs: [{ name: 'streamId', type: 'uint256' }],
    outputs: [],
    stateMutability: 'nonpayable',
  },
  {
    name: 'getStream',
    type: 'function',
    inputs: [{ name: 'streamId', type: 'uint256' }],
    outputs: [
      {
        name: '',
        type: 'tuple',
        components: [
          { name: 'sender', type: 'address' },
          { name: 'recipient', type: 'address' },
          { name: 'ratePerSecond', type: 'uint256' },
          { name: 'startTime', type: 'uint256' },
          { name: 'lastClaimTime', type: 'uint256' },
          { name: 'balance', type: 'uint256' },
          { name: 'active', type: 'bool' },
        ],
      },
    ],
    stateMutability: 'view',
  },
  {
    name: 'getUserStreams',
    type: 'function',
    inputs: [{ name: 'user', type: 'address' }],
    outputs: [{ name: '', type: 'uint256[]' }],
    stateMutability: 'view',
  },
  {
    name: 'StreamCreated',
    type: 'event',
    inputs: [
      { name: 'streamId', type: 'uint256', indexed: true },
      { name: 'sender', type: 'address', indexed: true },
      { name: 'recipient', type: 'address', indexed: true },
    ],
  },
  {
    name: 'StreamClaimed',
    type: 'event',
    inputs: [
      { name: 'streamId', type: 'uint256', indexed: true },
      { name: 'amount', type: 'uint256', indexed: false },
    ],
  },
  {
    name: 'StreamCancelled',
    type: 'event',
    inputs: [{ name: 'streamId', type: 'uint256', indexed: true }],
  },
] as const;

// YieldMETHVault ABI (ERC-4626)
export const VAULT_ABI = [
  {
    name: 'deposit',
    type: 'function',
    inputs: [
      { name: 'assets', type: 'uint256' },
      { name: 'receiver', type: 'address' },
    ],
    outputs: [{ name: 'shares', type: 'uint256' }],
    stateMutability: 'nonpayable',
  },
  {
    name: 'withdraw',
    type: 'function',
    inputs: [
      { name: 'assets', type: 'uint256' },
      { name: 'receiver', type: 'address' },
      { name: 'owner', type: 'address' },
    ],
    outputs: [{ name: 'shares', type: 'uint256' }],
    stateMutability: 'nonpayable',
  },
  {
    name: 'claimAccruedYield',
    type: 'function',
    inputs: [],
    outputs: [{ name: 'yieldAmount', type: 'uint256' }],
    stateMutability: 'nonpayable',
  },
  {
    name: 'getAccruedYield',
    type: 'function',
    inputs: [{ name: 'user', type: 'address' }],
    outputs: [{ name: '', type: 'uint256' }],
    stateMutability: 'view',
  },
  {
    name: 'startYieldStream',
    type: 'function',
    inputs: [
      { name: 'streamAmount', type: 'uint256' },
      { name: 'streamRate', type: 'uint256' }
    ],
    outputs: [{ name: 'streamId', type: 'uint256' }],
    stateMutability: 'nonpayable',
  },
  {
    name: 'withdrawAll',
    type: 'function',
    inputs: [{ name: 'receiver', type: 'address' }],
    outputs: [{ name: 'totalWithdrawn', type: 'uint256' }],
    stateMutability: 'nonpayable',
  },
  {
    name: 'totalAssets',
    type: 'function',
    inputs: [],
    outputs: [{ name: '', type: 'uint256' }],
    stateMutability: 'view',
  },
  {
    name: 'balanceOf',
    type: 'function',
    inputs: [{ name: 'account', type: 'address' }],
    outputs: [{ name: '', type: 'uint256' }],
    stateMutability: 'view',
  },
  {
    name: 'totalSupply',
    type: 'function',
    inputs: [],
    outputs: [{ name: '', type: 'uint256' }],
    stateMutability: 'view',
  },
  {
    name: 'getUserYieldInfo',
    type: 'function',
    inputs: [{ name: 'user', type: 'address' }],
    outputs: [
      {
        name: '',
        type: 'tuple',
        components: [
          { name: 'entryExchangeRate', type: 'uint256' },
          { name: 'yieldDebt', type: 'uint256' },
          { name: 'lastClaimTime', type: 'uint256' },
        ],
      },
    ],
    stateMutability: 'view',
  },
  {
    name: 'maxWithdraw',
    type: 'function',
    inputs: [{ name: 'owner', type: 'address' }],
    outputs: [{ name: '', type: 'uint256' }],
    stateMutability: 'view',
  },
  {
    name: 'approve',
    type: 'function',
    inputs: [
      { name: 'spender', type: 'address' },
      { name: 'amount', type: 'uint256' },
    ],
    outputs: [{ name: '', type: 'bool' }],
    stateMutability: 'nonpayable',
  },
  {
    name: 'allowance',
    type: 'function',
    inputs: [
      { name: 'owner', type: 'address' },
      { name: 'spender', type: 'address' },
    ],
    outputs: [{ name: '', type: 'uint256' }],
    stateMutability: 'view',
  },
  {
    name: 'Deposit',
    type: 'event',
    inputs: [
      { name: 'caller', type: 'address', indexed: true },
      { name: 'owner', type: 'address', indexed: true },
      { name: 'assets', type: 'uint256', indexed: false },
      { name: 'shares', type: 'uint256', indexed: false },
    ],
  },
  {
    name: 'Withdraw',
    type: 'event',
    inputs: [
      { name: 'caller', type: 'address', indexed: true },
      { name: 'receiver', type: 'address', indexed: true },
      { name: 'owner', type: 'address', indexed: true },
      { name: 'assets', type: 'uint256', indexed: false },
      { name: 'shares', type: 'uint256', indexed: false },
    ],
  },
  {
    name: 'YieldClaimed',
    type: 'event',
    inputs: [
      { name: 'user', type: 'address', indexed: true },
      { name: 'amount', type: 'uint256', indexed: false },
    ],
  },
  {
    name: 'YieldStreamStarted',
    type: 'event',
    inputs: [
      { name: 'user', type: 'address', indexed: true },
      { name: 'streamId', type: 'uint256', indexed: true },
      { name: 'rate', type: 'uint256', indexed: false },
    ],
  },
] as const;

// ============================================
// UTILITY FUNCTIONS
// ============================================

/**
 * Format wei to decimal (18 decimals for mETH/yMETH)
 */
export function formatAmount(wei: bigint | number): number {
  return Number(wei) / 1e18;
}

/**
 * Parse decimal to wei
 */
export function parseAmount(decimal: number): bigint {
  return BigInt(Math.floor(decimal * 1e18));
}

/**
 * Get contract URL on explorer
 */
export function getContractUrl(address: string): string {
  return `${NETWORK.EXPLORER_URL}/address/${address}`;
}

/**
 * Get transaction URL on explorer
 */
export function getTxUrl(hash: string): string {
  return `${NETWORK.EXPLORER_URL}/tx/${hash}`;
}

// ============================================
// TYPE DEFINITIONS
// ============================================

export type Stream = {
  sender: string;
  recipient: string;
  ratePerSecond: bigint;
  startTime: bigint;
  lastClaimTime: bigint;
  balance: bigint;
  active: boolean;
};

export type UserYieldInfo = {
  entryExchangeRate: bigint;
  yieldDebt: bigint;
  lastClaimTime: bigint;
};

export interface IContractConfig {
  network: typeof NETWORK;
  contracts: typeof CONTRACTS;
  abis: {
    meth: typeof METH_ABI;
    oracle: typeof ORACLE_ABI;
    streamer: typeof STREAMER_ABI;
    vault: typeof VAULT_ABI;
  };
}

export const contractConfig: IContractConfig = {
  network: NETWORK,
  contracts: CONTRACTS,
  abis: {
    meth: METH_ABI,
    oracle: ORACLE_ABI,
    streamer: STREAMER_ABI,
    vault: VAULT_ABI,
  },
};
