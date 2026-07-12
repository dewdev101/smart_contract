// SPDX-License-Identifier: Apache-2.0

pragma solidity ^0.8.16;

import "@openzeppelin/contracts/token/ERC721/IERC721.sol";
import "@openzeppelin/contracts/token/ERC721/IERC721Receiver.sol";
import "@rmrk-team/evm-contracts/contracts/RMRK/access/Ownable.sol";
import "@rmrk-team/evm-contracts/contracts/RMRK/equippable/IERC6220.sol";
import "@rmrk-team/evm-contracts/contracts/RMRK/nestable/IERC6059.sol";
import "./INftSoul.sol";
import "./INftSoulAccessory.sol";

// ! deprecated but still used for backward compatibility
// ! use NftLabV2.sol instead
contract NftLab is Ownable, IERC721Receiver {
    constructor() {}

    uint256 private _startChildIdx = 6;
    uint64 private _defaultAssetId = 2;
    uint64 private _startPartId = 8;
    struct IntakeEquipArgs {
        INftSoulAccessory childAddress;
        uint256 childId;
    }

    function getStartPartId() public view returns (uint64) {
        return _startPartId;
    }

    function setStartPartId(uint64 partId) public onlyOwnerOrContributor {
        _startPartId = partId;
    }

    function getDefaultAssetId() public view returns (uint64) {
        return _defaultAssetId;
    }

    function setDefaultAssetId(uint64 assetId) public onlyOwnerOrContributor {
        _defaultAssetId = assetId;
    }

    function getStartChildIdx() public view returns (uint256) {
        return _startChildIdx;
    }

    function setStartChildIdx(uint256 startIdx) public onlyOwnerOrContributor {
        _startChildIdx = startIdx;
    }

    function transferForm(
        address targetAddress,
        address from,
        address to,
        uint256 tokenId
    ) public {
        IERC721(targetAddress).transferFrom(from, to, tokenId);
    }

    function _beforeBulkEquip(address targetAddress, uint256 tokenId) internal {
        IERC721(targetAddress).transferFrom(msg.sender, address(this), tokenId);
    }

    function _afterBulkEquip(address targetAddress, uint256 tokenId) internal {
        IERC721(targetAddress).transferFrom(address(this), msg.sender, tokenId);
    }

    function upgradeNftSoul(address targetAddress, uint256 tokenId) public {
        _beforeBulkEquip(targetAddress, tokenId);
        INftSoul(targetAddress).addAssetToToken(tokenId, _defaultAssetId, 0);
        _afterBulkEquip(targetAddress, tokenId);
    }

    function unequipAll(address targetAddress, uint256 tokenId) public {
        _beforeBulkEquip(targetAddress, tokenId);
        _unequipAll(targetAddress, tokenId);
        _afterBulkEquip(targetAddress, tokenId);
    }

    function _unequipAll(address targetAddress, uint256 tokenId) internal {
        for (uint64 i = _startPartId; i <= _startPartId + 20; i++) {
            try
                IERC6220(targetAddress).unequip(tokenId, _defaultAssetId, i)
            {} catch {}
        }
    }

    function transferAllChildrenToOwner(
        address targetAddress,
        uint256 tokenId,
        uint startIdx
    ) public {
        _beforeBulkEquip(targetAddress, tokenId);
        _transferAllChildrenToOwner(targetAddress, tokenId, startIdx);
        _afterBulkEquip(targetAddress, tokenId);
    }

    function _transferAllChildrenToOwner(
        address targetAddress,
        uint256 tokenId,
        uint startIdx
    ) internal {
        IERC6059.Child[] memory children = IERC6059(targetAddress).childrenOf(
            tokenId
        );
        for (uint i = children.length - 1; i >= startIdx; i--) {
            IERC6059(address(targetAddress)).transferChild(
                tokenId,
                msg.sender,
                0,
                i,
                children[i].contractAddress,
                children[i].tokenId,
                false,
                ""
            );
        }
    }

    struct IntakeEquip {
        uint256 tokenId;
        uint256 childIndex;
        uint64 assetId;
        uint64 slotPartId;
        uint64 childAssetId;
    }

    function bulkEquip(
        address targetAddress,
        uint256 tokenId,
        uint64 assetId,
        IntakeEquipArgs[] memory equipArgs
    ) public {
        _beforeBulkEquip(targetAddress, tokenId);
        //unequip all + transfer back
        _unequipAll(targetAddress, tokenId);
        _transferAllChildrenToOwner(targetAddress, tokenId, _startChildIdx);
        _bulkEquip(targetAddress, tokenId, assetId, equipArgs);
        _afterBulkEquip(targetAddress, tokenId);
    }

    function _bulkEquip(
        address targetAddress,
        uint256 tokenId,
        uint64 assetId,
        IntakeEquipArgs[] memory equipArgs
    ) internal {
        for (uint i = 0; i < equipArgs.length; i++) {
            //nest transfer + accept child + equip
            //nest transfer to nft soul
            IERC6059(address(equipArgs[i].childAddress)).nestTransferFrom(
                msg.sender,
                targetAddress,
                equipArgs[i].childId,
                tokenId,
                ""
            );
            IERC6059(targetAddress).acceptChild(
                tokenId,
                0,
                address(equipArgs[i].childAddress),
                equipArgs[i].childId
            );
            //construct intakeEquip
            uint64 childAssetId = equipArgs[i].childAddress.tokenIdToAssetId(
                equipArgs[i].childId
            );
            uint64 slotPartId = equipArgs[i]
                .childAddress
                .getDefaultNftSoulPartId();
            IERC6220.IntakeEquip memory intakeEquip = IERC6220.IntakeEquip(
                tokenId,
                _startChildIdx + i,
                assetId,
                slotPartId,
                childAssetId
            );
            // perform equip
            IERC6220(targetAddress).equip(intakeEquip);
        }
    }

    function transferBack(address targetAddress, uint256 tokenId) public {
        _beforeBulkEquip(targetAddress, tokenId);
        _afterBulkEquip(targetAddress, tokenId);
    }

    function onERC721Received(
        address,
        address,
        uint256,
        bytes memory
    ) public virtual override returns (bytes4) {
        return this.onERC721Received.selector;
    }
}
