// SPDX-License-Identifier: MIT

pragma solidity ^0.8.16;

interface INftSoulAccessory {
    function mint(address _to, uint64 _assetId) external returns (uint256);
}
