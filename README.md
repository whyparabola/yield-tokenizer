# mETH Yield Tokenizer

A hybrid ERC-4626 compliant vault and yield streaming protocol for mETH (Mantle's liquid staking token) on Mantle Network. This project enables users to deposit mETH, earn yield, and create continuous payment streams with their accrued yield.

## 📋 Table of Contents

- [Overview](#overview)
- [Features](#features)
- [Architecture](#architecture)
- [Tech Stack](#tech-stack)
- [Project Structure](#project-structure)
- [Installation](#installation)
- [Configuration](#configuration)
- [Deployment](#deployment)
- [Usage](#usage)
- [Testing](#testing)
- [Development](#development)
- [Security](#security)
- [Contributing](#contributing)
- [License](#license)

## 🎯 Overview

The mETH Yield Tokenizer is a DeFi protocol that combines:

1. **ERC-4626 Vault**: Standardized vault interface for depositing mETH and receiving yMETH (yield mETH) shares
2. **Yield Accrual**: Automatic yield tracking based on mETH exchange rate changes
3. **Yield Streaming**: Create continuous payment streams from accrued yield
4. **Oracle Integration**: Real-time exchange rate tracking and yield calculation

### How It Works

1. Users deposit mETH into the vault and receive yMETH shares (1:1 initially)
2. As mETH's exchange rate increases (from staking rewards), yield accrues to vault depositors
3. Users can claim their accrued yield at any time
4. Users can create continuous payment streams from their accrued yield
5. Users can withdraw their principal + yield by burning yMETH shares

## ✨ Features

### Core Features

- ✅ **ERC-4626 Compliant Vault**: Standard interface for deposits, withdrawals, and share management
- ✅ **Automatic Yield Accrual**: Yield automatically tracked based on mETH exchange rate changes
- ✅ **Yield Claiming**: Claim accrued yield at any time without withdrawing principal
- ✅ **Yield Streaming**: Create continuous payment streams from accrued yield
- ✅ **Real-time Oracle**: Exchange rate tracking with time-weighted averages
- ✅ **Flash Loan Protection**: Same-block deposit/withdraw protection
- ✅ **Gas Optimized**: Efficient yield accounting with minimal gas costs

### Frontend Features

- 🎨 **Modern UI**: Built with Next.js, React, and Tailwind CSS
- 🔌 **Wallet Integration**: RainbowKit for seamless wallet connections
- 📊 **Real-time Updates**: Live balance and yield tracking
- 📱 **Responsive Design**: Works on desktop and mobile devices
- 🧪 **Comprehensive Testing**: Unit tests for components and utilities

## 🏗️ Architecture

The protocol consists of three main smart contracts:

### 1. YieldMETHVault (ERC-4626)

The main vault contract that:
- Accepts mETH deposits and mints yMETH shares
- Tracks yield accrual per user using cumulative yield per share
- Allows yield claiming without withdrawing principal
- Enables yield streaming via integration with YieldStreamer
- Implements flash loan protection

**Key Functions:**
- `deposit(uint256 assets, address receiver)` - Deposit mETH, receive yMETH
- `withdraw(uint256 assets, address receiver, address owner)` - Withdraw mETH by burning yMETH
- `claimAccruedYield()` - Claim accumulated yield
- `startYieldStream(uint256 streamAmount, uint256 streamRate)` - Create a yield stream
- `getAccruedYield(address user)` - View unclaimed yield

### 2. YieldOracle

Tracks mETH exchange rate changes:
- Maintains historical rate snapshots
- Enforces monotonicity (rate can only increase)
- Provides time-weighted average rates
- Updates at configurable intervals (1 minute for testnet)

**Key Functions:**
- `getExchangeRate()` - Get current exchange rate
- `updateExchangeRate()` - Update rate from mETH contract
- `getTimeWeightedRate(uint256 period)` - Get average rate over period

### 3. YieldStreamer

Manages continuous payment streams:
- Creates streams with specified rate per second
- Allows recipients to claim streamed amounts
- Enables stream cancellation with refund
- Tracks active streams per user

**Key Functions:**
- `createStream(address recipient, uint256 ratePerSecond, uint256 duration)` - Create a stream
- `claimStream(uint256 streamId)` - Claim accumulated stream balance
- `cancelStream(uint256 streamId)` - Cancel and refund stream
- `getStreamableAmount(uint256 streamId)` - View claimable amount

## 🛠️ Tech Stack

### Smart Contracts
- **Solidity**: ^0.8.20
- **Foundry**: Development framework
- **OpenZeppelin**: Security-tested contracts
- **Forge**: Testing and deployment

### Frontend
- **Next.js 14**: React framework with App Router
- **React 18**: UI library
- **TypeScript**: Type safety
- **Tailwind CSS**: Styling
- **Wagmi**: Ethereum React hooks
- **RainbowKit**: Wallet connection UI
- **Viem**: Ethereum utilities
- **React Query**: Data fetching and caching
- **Jest**: Testing framework

### Development Tools
- **Turbo**: Monorepo build system
- **pnpm**: Package manager
- **Prettier**: Code formatting
- **ESLint**: Code linting

## 📁 Project Structure

```
yield-tokenizer/
├── packages/
│   ├── contracts/          # Smart contracts
│   │   ├── src/
│   │   │   ├── vault/      # YieldMETHVault.sol
│   │   │   ├── oracle/     # YieldOracle.sol
│   │   │   ├── streaming/  # YieldStreamer.sol
│   │   │   ├── interfaces/ # Contract interfaces
│   │   │   └── Constants.sol
│   │   ├── script/         # Deployment scripts
│   │   ├── test/           # Foundry tests
│   │   └── foundry.toml
│   │
│   └── frontend/           # Next.js frontend
│       ├── app/            # Next.js app directory
│       ├── components/     # React components
│       ├── hooks/          # Custom React hooks
│       ├── lib/            # Utilities and contracts
│       └── __tests__/      # Jest tests
│
├── scripts/                # Deployment helper scripts
├── turbo.json              # Turbo configuration
├── pnpm-workspace.yaml     # pnpm workspace config
└── package.json            # Root package.json
```

## 🚀 Installation

### Prerequisites

- **Node.js**: >= 20.0.0
- **pnpm**: >= 8.0.0
- **Foundry**: Latest version ([Install Foundry](https://book.getfoundry.sh/getting-started/installation))

### Setup Steps

1. **Clone the repository**
   ```bash
   git clone https://github.com/whyparabola/yield-tokenizer.git
   cd yield-tokenizer
   ```

2. **Install dependencies**
   ```bash
   pnpm install
   ```

3. **Install Foundry dependencies** (if not already installed)
   ```bash
   cd packages/contracts
   forge install
   ```

4. **Set up environment variables**

   For contracts:
   ```bash
   cd packages/contracts
   cp .env.example .env
   # Edit .env and add:
   # DEPLOYER_PRIVATE_KEY=your_private_key_here
   # RPC_URL=https://rpc.sepolia.mantle.xyz
   ```

   For frontend:
   ```bash
   cd packages/frontend
   cp .env.example .env.local
   # Edit .env.local with contract addresses after deployment
   ```

## ⚙️ Configuration

### Network Configuration

The project is configured for **Mantle Sepolia Testnet**:

- **Chain ID**: 5003
- **RPC URL**: `https://rpc.sepolia.mantle.xyz`
- **Explorer**: `https://sepolia.mantlescan.xyz`
- **Faucet**: `https://faucet.sepolia.mantle.xyz`

### Contract Addresses

After deployment, update `packages/frontend/lib/contracts.ts` with your deployed contract addresses:

```typescript
export const CONTRACTS = {
  METH: '0x...',      // mETH token address
  ORACLE: '0x...',    // YieldOracle address
  STREAMER: '0x...',  // YieldStreamer address
  VAULT: '0x...',     // YieldMETHVault address
} as const;
```

### Constants

Key protocol constants (in `packages/contracts/src/Constants.sol`):

- `PRECISION`: 1e18 (for decimal calculations)
- `MIN_DEPOSIT`: 0.001 ether (minimum deposit amount)
- `MAX_HISTORY`: 100 (max oracle rate snapshots)
- `UPDATE_INTERVAL`: 1 minute (oracle update cooldown)

## 📦 Deployment

### Prerequisites for Deployment

1. **Get Testnet MNT** (for gas fees)
   - Visit: https://faucet.sepolia.mantle.xyz
   - Request tokens to your wallet address

2. **Prepare Private Key**
   - Export from MetaMask (Settings → Security & Privacy)
   - Remove the `0x` prefix
   - Keep it secure!

### Deploy Contracts

1. **Navigate to contracts directory**
   ```bash
   cd packages/contracts
   ```

2. **Set up environment**
   ```bash
   source .env
   ```

3. **Simulate deployment** (dry run)
   ```bash
   forge script script/Deploy.s.sol:DeployScript \
     --rpc-url $RPC_URL \
     --private-key $DEPLOYER_PRIVATE_KEY
   ```

4. **Deploy contracts** (real deployment)
   ```bash
   forge script script/Deploy.s.sol:DeployScript \
     --rpc-url $RPC_URL \
     --private-key $DEPLOYER_PRIVATE_KEY \
     --broadcast \
     --slow
   ```

5. **Save deployment addresses**
   After deployment, you'll see three addresses:
   - YieldOracle
   - YieldStreamer
   - YieldMETHVault

   Update these in `packages/frontend/lib/contracts.ts`

### Deploy MockMETH (for testing)

If you need to deploy a mock mETH token for testing:

```bash
cd packages/contracts
forge script script/DeployMockMETH.s.sol:DeployMockMETHScript \
  --rpc-url $RPC_URL \
  --private-key $DEPLOYER_PRIVATE_KEY \
  --broadcast
```

## 💻 Usage

### Frontend Development

1. **Start development server**
   ```bash
   cd packages/frontend
   pnpm dev
   ```

2. **Open in browser**
   Navigate to `http://localhost:3000`

3. **Connect wallet**
   - Click "Connect Wallet"
   - Select your wallet (MetaMask recommended)
   - Switch to Mantle Sepolia network

### Using the Protocol

#### 1. Deposit mETH

1. Navigate to "Deposit" tab
2. Enter amount of mETH to deposit
3. Approve mETH spending (first time only)
4. Confirm deposit transaction
5. Receive yMETH shares

#### 2. View Accrued Yield

1. Go to "Dashboard" tab
2. View your accrued yield in real-time
3. Yield accrues automatically as mETH exchange rate increases

#### 3. Claim Yield

1. Navigate to "Dashboard"
2. Click "Claim Yield" button
3. Confirm transaction
4. Receive mETH yield to your wallet

#### 4. Create Yield Stream

1. Go to "Streams" tab
2. Enter stream amount and rate per second
3. Click "Create Stream"
4. Stream starts immediately
5. Recipient can claim streamed amounts

#### 5. Withdraw

1. Navigate to "Withdraw" tab
2. Enter amount to withdraw
3. Confirm transaction
4. Receive mETH (principal + any unclaimed yield)

## 🧪 Testing

### Smart Contract Tests

Run Foundry tests:

```bash
cd packages/contracts
forge test
```

Run with verbose output:

```bash
forge test -vvv
```

Run specific test file:

```bash
forge test --match-path test/vault/YieldMETHVault.t.sol
```

### Frontend Tests

Run Jest tests:

```bash
cd packages/frontend
pnpm test
```

Run in watch mode:

```bash
pnpm test:watch
```

Run with coverage:

```bash
pnpm test:coverage
```

### Test Coverage

The project includes comprehensive tests for:
- ✅ Vault deposit/withdraw functionality
- ✅ Yield accrual and claiming
- ✅ Oracle rate updates
- ✅ Stream creation and claiming
- ✅ Edge cases and error handling
- ✅ Frontend components
- ✅ Utility functions

## 🔧 Development

### Available Scripts

**Root level:**
```bash
pnpm build          # Build all packages
pnpm dev            # Start all dev servers
pnpm test           # Run all tests
pnpm lint           # Lint all packages
pnpm format         # Format code with Prettier
```

**Contracts:**
```bash
pnpm contracts:test     # Run contract tests
pnpm contracts:deploy   # Deploy contracts
```

**Frontend:**
```bash
pnpm frontend:dev      # Start Next.js dev server
pnpm frontend:build    # Build for production
```

### Code Style

- **Solidity**: Follow Solidity Style Guide
- **TypeScript/React**: ESLint + Prettier
- **Formatting**: Run `pnpm format` before committing

### Adding New Features

1. Create feature branch: `git checkout -b feature/new-feature`
2. Make changes
3. Write tests
4. Run tests: `pnpm test`
5. Format code: `pnpm format`
6. Commit changes
7. Push and create PR

## 🔒 Security

### Security Features

- ✅ **Reentrancy Protection**: All external functions use `nonReentrant`
- ✅ **Flash Loan Protection**: Same-block deposit/withdraw prevention
- ✅ **Input Validation**: All inputs validated before processing
- ✅ **Access Control**: Proper access checks on all functions
- ✅ **Safe Math**: Solidity 0.8+ built-in overflow protection
- ✅ **Oracle Rate Validation**: Monotonicity enforcement

### Security Considerations

⚠️ **Important Notes:**

- This is a testnet deployment for development/testing
- Contracts have not been audited for mainnet use
- Always test thoroughly before deploying to mainnet
- Review all code changes carefully
- Consider professional audit before mainnet deployment

### Best Practices

- Never commit `.env` files
- Use testnet for development
- Verify contracts on block explorer
- Test all edge cases
- Review OpenZeppelin contracts for security patterns

## 🤝 Contributing

Contributions are welcome! Please follow these steps:

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Make your changes
4. Write/update tests
5. Ensure all tests pass (`pnpm test`)
6. Format code (`pnpm format`)
7. Commit your changes (`git commit -m 'Add amazing feature'`)
8. Push to the branch (`git push origin feature/amazing-feature`)
9. Open a Pull Request

### Contribution Guidelines

- Follow existing code style
- Write clear commit messages
- Add tests for new features
- Update documentation as needed
- Ensure all CI checks pass

## 📄 License

This project is licensed under the MIT License - see the LICENSE file for details.

## 🔗 Links

- **Mantle Network**: https://www.mantle.xyz
- **Mantle Sepolia Explorer**: https://sepolia.mantlescan.xyz
- **Mantle Sepolia Faucet**: https://faucet.sepolia.mantle.xyz
- **ERC-4626 Standard**: https://eips.ethereum.org/EIPS/eip-4626

## 📞 Support

For questions, issues, or contributions:
- Open an issue on GitHub
- Check existing issues and discussions
- Review the documentation

## 🙏 Acknowledgments

- OpenZeppelin for security-tested contracts
- Foundry team for excellent development tools
- Mantle Network for the testnet infrastructure
- ERC-4626 standard authors

---

**Built with ❤️ for the Mantle ecosystem**
