// SPDX-License-Identifier: MIT

pragma solidity ^0.8.16;

interface IEventNFT {
    function totalMinted() external view returns (uint256);

    function mintedPerCampaign(uint256 _cId) external view returns (uint256);

    function cId(uint256 _tokenId) external view returns (uint256);

    function safeMint(address _to, uint256 _cId) external returns (uint256);

    function safeMintBatch(
        address _to,
        uint256 _amount,
        uint256[] calldata _cIds
    ) external returns (uint256[] memory ids);

    function burn(uint256 _tokenId) external;

    function burnBatch(uint256[] calldata _ids) external;
}
