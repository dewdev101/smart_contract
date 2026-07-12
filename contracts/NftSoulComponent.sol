// SPDX-License-Identifier: Apache-2.0

pragma solidity ^0.8.16;

import "@rmrk-team/evm-contracts/contracts/RMRK/access/Ownable.sol";
import "@rmrk-team/evm-contracts/contracts/RMRK/equippable/RMRKEquippable.sol";
import "@openzeppelin/contracts/utils/Strings.sol";

// ! deprecated but still used for backward compatibility
// ! use NftSoulComponent.sol instead
contract NftSoulComponent is Ownable, RMRKEquippable {
    using Strings for uint64;
    uint256 private _totalSupply;
    uint256 private _totalAssets;
    address private _nftSoul;
    string private _baseURI = "metadata://";
    string private _mimeType = ".json";
    mapping(uint256 => uint64) private _tokenIdToAssetId;

    constructor(
        string memory name_,
        string memory symbol_,
        address nftSoul_
    ) RMRKEquippable(name_, symbol_) {
        _nftSoul = nftSoul_;
    }

    function baseURI() public view returns (string memory) {
        return _baseURI;
    }

    function setBaseURI(string memory baseURI_) public onlyOwnerOrContributor {
        _baseURI = baseURI_;
    }

    function mimeType() public view returns (string memory) {
        return _mimeType;
    }

    function setMimeTypeURI(
        string memory mimeType_
    ) public onlyOwnerOrContributor {
        _mimeType = mimeType_;
    }

    function tokenURI(uint256 id) public view returns (string memory) {
        return
            string.concat(_baseURI, tokenIdToAssetId(id).toString(), _mimeType);
    }

    function tokenIdToAssetId(uint256 id) public view returns (uint64) {
        return _tokenIdToAssetId[id];
    }

    function setTokenIdToAssetId(
        uint256 id,
        uint64 assetId
    ) public onlyOwnerOrContributor {
        _setTokenIdToAssetId(id, assetId);
    }

    function _setTokenIdToAssetId(uint256 id, uint64 assetId) internal {
        _tokenIdToAssetId[id] = assetId;
    }

    function totalSupply() public view returns (uint256) {
        return _totalSupply;
    }

    function nftSoul() public view returns (address) {
        return _nftSoul;
    }

    function setNftSoul(address nftSoul_) public onlyOwnerOrContributor {
        _nftSoul = nftSoul_;
    }

    function addAssetEntry(
        string memory metadataURI
    ) public virtual onlyOwnerOrContributor returns (uint256) {
        unchecked {
            _totalAssets += 1;
        }
        _addAssetEntry(uint64(_totalAssets), metadataURI);
        return _totalAssets;
    }

    function addAssetToToken(
        uint256 tokenId,
        uint64 assetId,
        uint64 replacesAssetWithId
    ) public virtual onlyOwnerOrContributor {
        _addAssetToToken(tokenId, assetId, replacesAssetWithId);
        if (_msgSender() == ownerOf(tokenId)) {
            _acceptAsset(tokenId, _pendingAssets[tokenId].length - 1, assetId);
        }
    }

    function addEquippableAssetEntry(
        uint64 equippableGroupId,
        address catalogAddress,
        string memory metadataURI,
        uint64[] calldata partIds
    ) public virtual onlyOwnerOrContributor returns (uint256) {
        unchecked {
            _totalAssets += 1;
        }
        _addAssetEntry(
            uint64(_totalAssets),
            equippableGroupId,
            catalogAddress,
            metadataURI,
            partIds
        );
        return _totalAssets;
    }

    function setValidParentForEquippableGroup(
        uint64 equippableGroupId,
        address parentAddress,
        uint64 slotPartId
    ) external onlyOwner {
        _setValidParentForEquippableGroup(
            equippableGroupId,
            parentAddress,
            slotPartId
        );
    }

    function claim(
        uint256 nftSoulTokenId,
        uint64 assetId,
        address targetAddress
    ) public onlyOwnerOrContributor returns (uint256) {
        return _claim(targetAddress, nftSoulTokenId, assetId);
    }

    function claim(
        uint256 nftSoulTokenId,
        uint64 assetId
    ) public onlyOwnerOrContributor returns (uint256) {
        return _claim(_nftSoul, nftSoulTokenId, assetId);
    }

    function _claim(
        address targetAddress,
        uint256 nftSoulTokenId,
        uint64 assetId
    ) private returns (uint256) {
        _totalSupply += 1;
        _nestMint(targetAddress, _totalSupply, nftSoulTokenId, "");
        _addAssetToToken(_totalSupply, assetId, 0);
        _acceptAsset(
            _totalSupply,
            _pendingAssets[_totalSupply].length - 1,
            assetId
        );
        _setTokenIdToAssetId(_totalSupply, assetId);
        return _totalSupply;
    }
}
