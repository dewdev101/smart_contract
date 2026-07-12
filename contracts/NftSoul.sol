// SPDX-License-Identifier: Apache-2.0
pragma solidity ^0.8.16;
import "@rmrk-team/evm-contracts/contracts/RMRK/access/Ownable.sol";
import "@rmrk-team/evm-contracts/contracts/RMRK/extension/soulbound/RMRKSoulbound.sol";
import "@rmrk-team/evm-contracts/contracts/RMRK/utils/RMRKMintingUtils.sol";
import "@rmrk-team/evm-contracts/contracts/implementations/IRMRKInitData.sol";
import "@rmrk-team/evm-contracts/contracts/implementations/erc20Pay/RMRKErc20Pay.sol";
import "./NftAccessoryEquippable.sol";
import "./INftSoul.sol";

error NftSoulAlreadyClaimed();
error NoNftSoulOnGivenAddress();

contract NftSoul is
    INftSoul,
    Ownable,
    RMRKSoulbound,
    NftAccessoryEquippable
{
    mapping(address => uint256) private _ownerToTokenId;
    uint256 private _totalSupply;
    uint256 private _totalAssets;
    uint256 private _amountLimitPerUser = 1;

    constructor(
        string memory name_,
        string memory symbol_
    ) NftAccessoryEquippable(name_, symbol_) {}

    function totalSupply() public view returns (uint256) {
        return _totalSupply;
    }

    function totalAssets() public view returns (uint256) {
        return _totalAssets;
    }

    function amountLimitPerUser() public view returns (uint256) {
        return _amountLimitPerUser;
    }

    function ownerToTokenId(address owner) public view returns (uint256) {
        if (_ownerToTokenId[owner] == 0) revert NoNftSoulOnGivenAddress();
        return _ownerToTokenId[owner];
    }

    function setAmountLimitPerUser(
        uint256 amountLimitPerUser_
    ) public onlyOwnerOrContributor {
        _amountLimitPerUser = amountLimitPerUser_;
    }

    function revokeApprovalForAll(
        address owner,
        address operator
    ) public onlyOwnerOrContributor {
        super._revokeApprovalForAll(owner, operator);
    }

    function mint(
        address to
    ) external onlyOwnerOrContributor returns (uint256) {
        if (balanceOf(to) >= _amountLimitPerUser)
            revert NftSoulAlreadyClaimed();
        uint256 nextToken = totalSupply() + 1;
        _ownerToTokenId[to] = nextToken;
        _safeMint(to, nextToken, "");
        _addAssetToToken(nextToken, 1, 0);
        _acceptAsset(nextToken, _pendingAssets[nextToken].length - 1, 1);
        _totalSupply = nextToken;
        return nextToken;
    }

    function supportsInterface(
        bytes4 interfaceId
    )
        public
        view
        virtual
        override(RMRKSoulbound, NftAccessoryEquippable)
        returns (bool)
    {
        return
            RMRKSoulbound.supportsInterface(interfaceId) ||
            super.supportsInterface(interfaceId);
    }

    function _beforeTokenTransfer(
        address from,
        address to,
        uint256 tokenId
    ) internal virtual override(RMRKCore, RMRKSoulbound) {
        if (!isTransferable(tokenId, from, to))
            revert RMRKCannotTransferSoulbound();
        super._beforeTokenTransfer(from, to, tokenId);
        _ownerToTokenId[from] = 0;
        _ownerToTokenId[to] = tokenId;
    }

    function isTransferable(
        uint256,
        address from,
        address to
    ) public view virtual override returns (bool) {
        return ((from == address(0) || // Exclude minting
            to == address(0)) ||
            owner() == from ||
            owner() == to ||
            isContributor(from) ||
            (isContributor(to) && from != to)); // Exclude Burning // Besides the obvious transfer to self, if both are address 0 (general transferability check), it returns false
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

    function acceptChild(
        uint256 parentId,
        uint256 childIndex,
        address childAddress,
        uint256 childId
    ) public override(INftSoul, NftNestable) {
        super.acceptChild(parentId, childIndex, childAddress, childId);
    }
}
