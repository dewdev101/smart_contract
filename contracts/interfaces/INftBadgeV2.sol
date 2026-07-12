// SPDX-License-Identifier: MIT

pragma solidity ^0.8.16;

interface INftBadgeV2 {
    function mint(
        address _to,
        uint256 _cId,
        uint256 _tier
    ) external returns (uint256);

    function mintBatch(
        address _to,
        uint256 _amount,
        uint256 _cId,
        uint256 _tier
    ) external returns (uint256[] memory);

    function burn(uint256 _tokenId) external;

    function burnBatch(uint256[] calldata _ids) external;

    function tokenTierTransferable(
        uint256 _tokenId
    ) external view returns (bool);
}
