#!/bin/bash

# mETH Yield Tokenizer - Deployment Script
# This script guides you through deploying to Mantle Sepolia

set -e

echo "=========================================="
echo "mETH Yield Tokenizer - Testnet Deployment"
echo "=========================================="
echo ""

# Check if we're in the right directory
if [ ! -f "packages/contracts/script/Deploy.s.sol" ]; then
    echo "❌ Error: Must run from project root directory"
    echo "Run: cd yield-tokenizer && bash DEPLOY_NOW.sh"
    exit 1
fi

cd packages/contracts

# Step 1: Check Foundry is installed
echo "Step 1: Checking Foundry installation..."
if ! command -v forge &> /dev/null; then
    echo "❌ Foundry not found. Install it:"
    echo "   curl -L https://foundry.paradigm.xyz | bash"
    echo "   foundryup"
    exit 1
fi
echo "✅ Foundry is installed"
echo ""

# Step 2: Check .env file exists
echo "Step 2: Checking .env configuration..."
if [ ! -f ".env" ]; then
    echo "❌ .env file not found"
    echo ""
    echo "Creating .env from template..."
    cp .env.example .env
    echo "✅ Created .env file"
    echo ""
    echo "⚠️  IMPORTANT: Edit .env and add your values:"
    echo "   nano .env"
    echo ""
    echo "Required values:"
    echo "   DEPLOYER_PRIVATE_KEY=<your_private_key>"
    echo "   RPC_URL=https://rpc.sepolia.mantle.xyz"
    echo ""
    exit 0
else
    echo "✅ .env file exists"
fi
echo ""

# Step 3: Load environment variables
echo "Step 3: Loading environment variables..."
source .env

if [ -z "$DEPLOYER_PRIVATE_KEY" ]; then
    echo "❌ DEPLOYER_PRIVATE_KEY not set in .env"
    exit 1
fi

if [ -z "$RPC_URL" ]; then
    echo "RPC_URL not set, using default Mantle Sepolia"
    RPC_URL="https://rpc.sepolia.mantle.xyz"
fi

echo "✅ Environment loaded"
echo "   RPC: $RPC_URL"
echo ""

# Step 4: Build contracts
echo "Step 4: Building contracts..."
forge build
echo "✅ Contracts built successfully"
echo ""

# Step 5: Simulate deployment (optional)
echo "Step 5: Simulating deployment (safe, no gas used)..."
echo "This will show what happens without actually deploying..."
echo ""
forge script script/Deploy.s.sol:DeployScript \
  --rpc-url $RPC_URL \
  --private-key $DEPLOYER_PRIVATE_KEY

echo ""
echo "=========================================="
echo "Simulation Complete!"
echo "=========================================="
echo ""
echo "If everything looks good above, proceed to real deployment:"
echo ""
echo "To ACTUALLY DEPLOY (uses real gas):"
echo ""
echo "  source .env"
echo "  forge script script/Deploy.s.sol:DeployScript \\"
echo "    --rpc-url \$RPC_URL \\"
echo "    --private-key \$DEPLOYER_PRIVATE_KEY \\"
echo "    --broadcast \\"
echo "    --slow"
echo ""
echo "=========================================="
