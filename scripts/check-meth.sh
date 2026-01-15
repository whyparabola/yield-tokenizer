#!/bin/bash

# Check mETH Contract Status on Mantle Sepolia
# This script verifies if the mETH contract exists and is functional

METH_ADDRESS="0x08f44516d84eb6d0f057b1dd198b928aa7191abd"
RPC_URL="https://rpc.sepolia.mantle.xyz"

echo "================================================"
echo "Checking mETH Contract on Mantle Sepolia"
echo "================================================"
echo ""
echo "Contract Address: $METH_ADDRESS"
echo "Network: Mantle Sepolia"
echo "RPC: $RPC_URL"
echo ""

# Check if cast is installed
if ! command -v cast &> /dev/null; then
    echo "❌ Error: 'cast' (foundry) is not installed"
    echo "Install it with: curl -L https://foundry.paradigm.xyz | bash && foundryup"
    exit 1
fi

echo "1. Checking if contract exists..."
CODE=$(cast code $METH_ADDRESS --rpc-url $RPC_URL 2>&1)

if [ "$CODE" = "0x" ]; then
    echo "❌ Contract does NOT exist at this address"
    echo ""
    echo "This means:"
    echo "  - The address might be for Mainnet only"
    echo "  - OR mETH is not deployed on Sepolia testnet"
    echo ""
    echo "💡 Solution: Deploy a mock mETH token"
    echo "   See TROUBLESHOOTING.md for instructions"
    exit 1
else
    echo "✅ Contract exists!"
    echo ""
fi

echo "2. Checking if it's an ERC20 token..."

# Try to call name()
NAME=$(cast call $METH_ADDRESS "name()(string)" --rpc-url $RPC_URL 2>&1)
if [ $? -eq 0 ]; then
    echo "✅ Token Name: $NAME"
else
    echo "⚠️  Could not read name() - might not be standard ERC20"
fi

# Try to call symbol()
SYMBOL=$(cast call $METH_ADDRESS "symbol()(string)" --rpc-url $RPC_URL 2>&1)
if [ $? -eq 0 ]; then
    echo "✅ Token Symbol: $SYMBOL"
else
    echo "⚠️  Could not read symbol()"
fi

# Try to call totalSupply()
SUPPLY=$(cast call $METH_ADDRESS "totalSupply()(uint256)" --rpc-url $RPC_URL 2>&1)
if [ $? -eq 0 ]; then
    # Convert from wei to ETH
    SUPPLY_ETH=$(cast --to-unit $SUPPLY ether 2>&1)
    echo "✅ Total Supply: $SUPPLY_ETH mETH"
else
    echo "⚠️  Could not read totalSupply()"
fi

echo ""
echo "3. Checking if you have a balance..."

# Check if user address is provided
if [ -z "$1" ]; then
    echo "⚠️  No address provided"
    echo "   Usage: ./check-meth.sh YOUR_ADDRESS"
    echo ""
else
    USER_ADDRESS=$1
    BALANCE=$(cast call $METH_ADDRESS "balanceOf(address)(uint256)" $USER_ADDRESS --rpc-url $RPC_URL 2>&1)

    if [ $? -eq 0 ]; then
        BALANCE_ETH=$(cast --to-unit $BALANCE ether 2>&1)
        echo "✅ Your Balance: $BALANCE_ETH mETH"

        if [ "$BALANCE" = "0" ]; then
            echo ""
            echo "⚠️  You have 0 mETH!"
            echo "   You need mETH tokens to use the app"
            echo "   See TROUBLESHOOTING.md for solutions"
        fi
    else
        echo "❌ Could not read balance"
    fi
fi

echo ""
echo "================================================"
echo "Summary:"
echo "================================================"

if [ "$CODE" != "0x" ]; then
    echo "✅ mETH contract exists on Mantle Sepolia"

    if [ "$NAME" != "" ] && [ "$SYMBOL" != "" ]; then
        echo "✅ Contract appears to be a valid ERC20 token"

        if [ -n "$1" ] && [ "$BALANCE" != "0" ]; then
            echo "✅ You have mETH balance - ready to use!"
        elif [ -n "$1" ] && [ "$BALANCE" = "0" ]; then
            echo "⚠️  You need to get mETH tokens"
        else
            echo "ℹ️  Run with your address to check balance:"
            echo "   ./check-meth.sh YOUR_ADDRESS"
        fi
    else
        echo "⚠️  Contract might not be standard ERC20"
        echo "   Consider using a mock token for testing"
    fi
else
    echo "❌ mETH contract NOT found on Sepolia"
    echo "   Deploy a mock token to test the app"
fi

echo ""
echo "For more help, see TROUBLESHOOTING.md"
echo "================================================"
