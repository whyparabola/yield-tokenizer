// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import "forge-std/Script.sol";
import "../src/MockMETH.sol";

/**
 * @title DeployMockMETH
 * @notice Deployment script for MockMETH token on testnet
 * @dev Run with: forge script script/DeployMockMETH.s.sol:DeployMockMETH --rpc-url $RPC_URL --broadcast --legacy
 */
contract DeployMockMETH is Script {
    function run() external {
        // Get deployer private key from environment
        uint256 deployerPrivateKey = vm.envUint("DEPLOYER_PRIVATE_KEY");

        // Start broadcasting transactions
        vm.startBroadcast(deployerPrivateKey);

        // Deploy MockMETH
        MockMETH mockMETH = new MockMETH();

        // Log deployment
        console.log("==============================================");
        console.log("MockMETH Deployment Summary");
        console.log("==============================================");
        console.log("MockMETH deployed to:", address(mockMETH));
        console.log("Deployer:", msg.sender);
        console.log("Initial Supply:", mockMETH.totalSupply() / 1e18, "mETH");
        console.log("Faucet Amount:", mockMETH.faucetAmount() / 1e18, "mETH");
        console.log("Faucet Cooldown:", mockMETH.faucetCooldown() / 3600, "hours");
        console.log("==============================================");
        console.log("");
        console.log("Next Steps:");
        console.log("1. Verify contract:");
        console.log("   forge verify-contract", address(mockMETH));
        console.log("   MockMETH --chain-id 5003");
        console.log("");
        console.log("2. Update frontend .env.local:");
        console.log("   NEXT_PUBLIC_METH_ADDRESS=", address(mockMETH));
        console.log("");
        console.log("3. Mint tokens to yourself:");
        console.log("   cast send", address(mockMETH));
        console.log("   'mint(address,uint256)'");
        console.log("   YOUR_ADDRESS 100000000000000000000");
        console.log("   --rpc-url $RPC_URL --private-key $PRIVATE_KEY --legacy");
        console.log("");
        console.log("4. Or use the faucet:");
        console.log("   cast send", address(mockMETH));
        console.log("   'faucet()'");
        console.log("   --rpc-url $RPC_URL --private-key $PRIVATE_KEY --legacy");
        console.log("==============================================");

        vm.stopBroadcast();
    }
}
