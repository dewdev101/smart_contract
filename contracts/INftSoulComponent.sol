// SPDX-License-Identifier: Apache-2.0

pragma solidity ^0.8.16;

import "@rmrk-team/evm-contracts/contracts/RMRK/equippable/IERC6220.sol";

// ! deprecated but still used for backward compatibility
// ! use INftComponent.sol instead
interface INftSoulComponent is IERC6220 {
    function addEquippableAssetEntry(
        uint64 equippableGroupId,
        address catalogAddress,
        string memory metadataURI,
        uint64[] calldata partIds
    ) external returns (uint256);

    function addAssetToToken(
        uint256 tokenId,
        uint64 assetId,
        uint64 replacesAssetWithId
    ) external;

    function claim(
        uint256 nftSoulTokenId,
        uint64 assetId
    ) external returns (uint256);

    function claim(
        uint256 nftSoulTokenId,
        uint64 assetId,
        address targetAddress
    ) external returns (uint256);
}
