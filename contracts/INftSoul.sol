// SPDX-License-Identifier: Apache-2.0

pragma solidity ^0.8.16;

// ! deprecated but still used for backward compatibility
// ! use INftSoul.sol instead
interface INftSoul {
    function mint(address to) external returns (uint256);

    function ownerToTokenId(address owner) external view returns (uint256);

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

    function acceptChild(
        uint256 parentId,
        uint256 childIndex,
        address childAddress,
        uint256 childId
    ) external;

    function setAmountLimitPerUser(uint256 amountLimitPerUser_) external;
}
