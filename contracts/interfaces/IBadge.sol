// SPDX-License-Identifier: MIT

pragma solidity ^0.8.16;

interface IBadge {
    function mint(address _to, uint256 _cId) external returns (uint256);

    function ownerOf(uint256 _tokenId) external view returns (address);
}
