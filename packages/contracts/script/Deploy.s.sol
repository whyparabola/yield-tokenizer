// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import "forge-std/Script.sol";
import "../src/oracle/YieldOracle.sol";
import "../src/streaming/YieldStreamer.sol";
import "../src/vault/YieldMETHVault.sol";

contract DeployScript is Script {
    // Use MockMETH address (new deployment)
    address constant MOCK_METH = 0x3750e90F14a7a18AfB6c90d1748aa38755792302;

    function run() external {
        uint256 deployerPrivateKey = vm.envUint("DEPLOYER_PRIVATE_KEY");
        vm.startBroadcast(deployerPrivateKey);

        // Deploy Oracle with MockMETH
        YieldOracle oracle = new YieldOracle(MOCK_METH);
        console.log("YieldOracle deployed at:", address(oracle));

        // Deploy Streamer with MockMETH
        YieldStreamer streamer = new YieldStreamer(MOCK_METH);
        console.log("YieldStreamer deployed at:", address(streamer));

        // Deploy Vault with MockMETH, Oracle, and Streamer
        YieldMETHVault vault = new YieldMETHVault(
            MOCK_METH,
            address(oracle),
            address(streamer)
        );
        console.log("YieldMETHVault deployed at:", address(vault));

        vm.stopBroadcast();

        // Log addresses for reference
        console.log("\n=== Deployment Summary ===");
        console.log("YieldOracle:  ", address(oracle));
        console.log("YieldStreamer:", address(streamer));
        console.log("YieldMETHVault:", address(vault));
        console.log("MockMETH:     ", MOCK_METH);
    }
}
