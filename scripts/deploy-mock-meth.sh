#!/bin/bash

# Deploy MockMETH to Mantle Sepolia Testnet
# Usage: ./scripts/deploy-mock-meth.sh

set -e  # Exit on error

echo "================================================"
echo "MockMETH Deployment Script"
echo "================================================"
echo ""

# Check if required tools are installed
if ! command -v forge &> /dev/null; then
    echo "❌ Error: forge (foundry) is not installed"
    echo "Install it with: curl -L https://foundry.paradigm.xyz | bash && foundryup"
    exit 1
fi

if ! command -v cast &> /dev/null; then
    echo "❌ Error: cast (foundry) is not installed"
    echo "Install it with: curl -L https://foundry.paradigm.xyz | bash && foundryup"
    exit 1
fi

# Check if PRIVATE_KEY is set
if [ -z "$PRIVATE_KEY" ]; then
    echo "❌ Error: PRIVATE_KEY environment variable not set"
    echo "Set it with: export PRIVATE_KEY=your_private_key"
    exit 1
fi

# Network configuration
RPC_URL="https://rpc.sepolia.mantle.xyz"
CHAIN_ID=5003

echo "Network: Mantle Sepolia Testnet"
echo "Chain ID: $CHAIN_ID"
echo "RPC URL: $RPC_URL"
echo ""

# Get deployer address
DEPLOYER=$(cast wallet address $PRIVATE_KEY)
echo "Deployer Address: $DEPLOYER"

# Check deployer balance
BALANCE=$(cast balance $DEPLOYER --rpc-url $RPC_URL)
BALANCE_ETH=$(cast --to-unit $BALANCE ether)
echo "Deployer Balance: $BALANCE_ETH MNT"

if (( $(echo "$BALANCE_ETH < 0.01" | bc -l) )); then
    echo "⚠️  Warning: Low balance! Get more MNT from:"
    echo "   https://faucet.sepolia.mantle.xyz"
    echo ""
    read -p "Continue anyway? (y/n) " -n 1 -r
    echo
    if [[ ! $REPLY =~ ^[Yy]$ ]]; then
        exit 1
    fi
fi

echo ""
echo "================================================"
echo "Deploying MockMETH..."
echo "================================================"
echo ""

cd packages/contracts

# Deploy using forge script
forge script script/DeployMockMETH.s.sol:DeployMockMETH \
    --rpc-url $RPC_URL \
    --private-key $PRIVATE_KEY \
    --broadcast \
    --legacy \
    -vvv

# Check if deployment was successful
if [ $? -eq 0 ]; then
    echo ""
    echo "================================================"
    echo "✅ Deployment Successful!"
    echo "================================================"
    echo ""

    # Extract contract address from broadcast
    BROADCAST_FILE=$(ls -t broadcast/DeployMockMETH.s.sol/$CHAIN_ID/*.json 2>/dev/null | head -1)

    if [ -f "$BROADCAST_FILE" ]; then
        CONTRACT_ADDRESS=$(jq -r '.transactions[] | select(.contractName == "MockMETH") | .contractAddress' "$BROADCAST_FILE")

        if [ ! -z "$CONTRACT_ADDRESS" ] && [ "$CONTRACT_ADDRESS" != "null" ]; then
            echo "📍 MockMETH Address: $CONTRACT_ADDRESS"
            echo ""
            echo "🔗 View on Explorer:"
            echo "   https://sepolia.mantlescan.xyz/address/$CONTRACT_ADDRESS"
            echo ""
            echo "================================================"
            echo "Next Steps:"
            echo "================================================"
            echo ""
            echo "1. Mint tokens to yourself:"
            echo "   cast send $CONTRACT_ADDRESS \\"
            echo "     'mint(address,uint256)' \\"
            echo "     $DEPLOYER \\"
            echo "     100000000000000000000 \\"
            echo "     --rpc-url $RPC_URL \\"
            echo "     --private-key \$PRIVATE_KEY \\"
            echo "     --legacy"
            echo ""
            echo "2. Or use the faucet (100 mETH):"
            echo "   cast send $CONTRACT_ADDRESS \\"
            echo "     'faucet()' \\"
            echo "     --rpc-url $RPC_URL \\"
            echo "     --private-key \$PRIVATE_KEY \\"
            echo "     --legacy"
            echo ""
            echo "3. Update frontend .env.local:"
            echo "   NEXT_PUBLIC_METH_ADDRESS=$CONTRACT_ADDRESS"
            echo ""
            echo "4. Verify contract (optional):"
            echo "   forge verify-contract \\"
            echo "     $CONTRACT_ADDRESS \\"
            echo "     MockMETH \\"
            echo "     --chain-id $CHAIN_ID \\"
            echo "     --watch"
            echo ""
            echo "================================================"

            # Save address to file for easy access
            echo "$CONTRACT_ADDRESS" > .mock-meth-address
            echo "✅ Address saved to packages/contracts/.mock-meth-address"
        fi
    fi
else
    echo ""
    echo "================================================"
    echo "❌ Deployment Failed"
    echo "================================================"
    echo ""
    echo "Check the error messages above for details."
    exit 1
fi
