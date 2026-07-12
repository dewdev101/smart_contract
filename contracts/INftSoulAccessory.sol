// SPDX-License-Identifier: Apache-2.0

pragma solidity ^0.8.16;


interface INftSoulAccessory {
   function tokenIdToAssetId(uint256 id) external view returns (uint64);
   function getAssetMetadata(uint256 tokenId,uint64 assetId) external returns (string memory);
   function getDefaultNftSoulPartId() external returns (uint64);
   function transferFrom(
        address from,
        address to,
        uint256 tokenId
    ) external;
}
