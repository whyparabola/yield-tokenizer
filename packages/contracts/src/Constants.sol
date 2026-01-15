// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

// Shared constants used across the mETH Yield Tokenizer protocol

uint256 constant PRECISION = 1e18;
uint256 constant MIN_DEPOSIT = 0.001 ether;
uint256 constant MAX_HISTORY = 100;
uint256 constant UPDATE_INTERVAL = 1 minutes; // Reduced for testing
