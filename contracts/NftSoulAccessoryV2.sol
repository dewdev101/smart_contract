// SPDX-License-Identifier: Apache-2.0

pragma solidity ^0.8.16;

import "@rmrk-team/evm-contracts/contracts/RMRK/access/Ownable.sol";
import "./NftAccessoryEquippable.sol";
import "@openzeppelin/contracts/utils/Strings.sol";

contract NftSoulAccessoryV2 is Ownable, NftAccessoryEquippable {
    using Strings for uint64;
    uint256 private _totalSupply;
    uint256 private _totalAssets;
    address private _nftSoul;
    address private _catalogAddress;
    uint64 private _defaultNftSoulPartId;

    mapping(uint256 => uint64) private _tokenIdToAssetId;

    constructor(
        string memory name_,
        string memory symbol_,
        address nftSoul_,
        address catalogAddress_,
        uint64 defaultNftSoulPartId_
    ) NftAccessoryEquippable(name_, symbol_) {
        _nftSoul = nftSoul_;
        _catalogAddress = catalogAddress_;
        _defaultNftSoulPartId = defaultNftSoulPartId_;
    }

    function setDefaultNftSoulPartId(
        uint64 partId
    ) public onlyOwnerOrContributor {
        _defaultNftSoulPartId = partId;
    }

    function getDefaultNftSoulPartId() public view returns (uint64) {
        return _defaultNftSoulPartId;
    }

    function setAssetMetadata(
        uint64 id,
        string memory metadataURI
    ) public onlyOwnerOrContributor {
        _assets[id] = metadataURI;
    }

    function tokenURI(uint256 id) public view returns (string memory) {
        return getAssetMetadata(id, tokenIdToAssetId(id));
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

    function setCatalog(address catalog_) public onlyOwnerOrContributor {
        _catalogAddress = catalog_;
    }

    function revokeApprovalForAll(
        address owner,
        address operator
    ) public onlyOwnerOrContributor {
        super._revokeApprovalForAll(owner, operator);
    }

    function addAssetEntry(
        string memory metadataURI
    ) public onlyOwnerOrContributor returns (uint256) {
        unchecked {
            _totalAssets += 1;
        }
        _addAssetEntry(uint64(_totalAssets), metadataURI);
        return _totalAssets;
    }

    function bulkAddEquipableAssetEntries(
        string[] memory metadataURIs
    ) public onlyOwnerOrContributor {
        for (uint256 i = 0; i < metadataURIs.length; i++) {
            addEquippableAssetEntry(metadataURIs[i]);
        }
    }

    function addAssetToToken(
        uint256 tokenId,
        uint64 assetId,
        uint64 replacesAssetWithId
    ) public onlyOwnerOrContributor {
        _addAssetToToken(tokenId, assetId, replacesAssetWithId);
        if (_msgSender() == ownerOf(tokenId)) {
            _acceptAsset(tokenId, _pendingAssets[tokenId].length - 1, assetId);
        }
    }

    function addEquippableAssetEntry(
        string memory metadataURI
    ) public onlyOwnerOrContributor returns (uint256) {
        unchecked {
            _totalAssets += 1;
        }
        _addAssetEntry(
            uint64(_totalAssets),
            1,
            _catalogAddress,
            metadataURI,
            new uint64[](0)
        );
        return _totalAssets;
    }

    function addEquippableAssetEntry(
        uint64 equippableGroupId,
        address catalogAddress,
        string memory metadataURI,
        uint64[] calldata partIds
    ) public onlyOwnerOrContributor returns (uint256) {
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
    ) external onlyOwnerOrContributor {
        _setValidParentForEquippableGroup(
            equippableGroupId,
            parentAddress,
            slotPartId
        );
    }

    function mint(
        uint256 nftSoulTokenId,
        uint64 assetId,
        address targetAddress
    ) public onlyOwnerOrContributor returns (uint256) {
        return mint(targetAddress, nftSoulTokenId, assetId);
    }

    function mint(
        address to,
        uint64 assetId
    ) public onlyOwnerOrContributor returns (uint256) {
        return mint(to, assetId, "");
    }

    function mint(
        address to,
        uint64 assetId,
        bytes memory data
    ) public onlyOwnerOrContributor returns (uint256) {
        unchecked {
            _totalSupply += 1;
        }
        _mint(msg.sender, _totalSupply, data);
        _addAssetToToken(_totalSupply, assetId, 0);
        _acceptAsset(
            _totalSupply,
            _pendingAssets[_totalSupply].length - 1,
            assetId
        );
        _setTokenIdToAssetId(_totalSupply, assetId);
        transferFrom(msg.sender, to, _totalSupply);
        return _totalSupply;
    }

    function mint(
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
