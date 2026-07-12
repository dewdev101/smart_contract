// SPDX-License-Identifier: Apache-2.0

pragma solidity ^0.8.16;

import "@rmrk-team/evm-contracts/contracts/implementations/RMRKCatalogImpl.sol";
import "@rmrk-team/evm-contracts/contracts/implementations/erc20Pay/RMRKErc20Pay.sol";
import "@rmrk-team/evm-contracts/contracts/RMRK/utils/RMRKMintingUtils.sol";
import "@rmrk-team/evm-contracts/contracts/RMRK/equippable/IERC6220.sol";
import "@openzeppelin/contracts/token/ERC721/IERC721Receiver.sol";
import "@openzeppelin/contracts/utils/cryptography/ECDSA.sol";
import "./NftSoul.sol";
import "./INftSoulComponent.sol";

error InvalidSignature();

// ! deprecated but still used for backward compatibility
// ! use NftSoulMintingFacade.sol instead
contract NftSoulMintingFacade is Ownable, RMRKErc20Pay, IERC721Receiver {
    using ECDSA for bytes32;
    address private _nftSoul;
    address private _nftToken;
    uint256 private _pricePerMintInWei;
    address private _nftSoulFace;
    address private _nftSoulEyes;
    address private _nftSoulBubble;
    address private _nftSoulBody;
    address private _nftSoulBelly;
    address private _nftSoulAntenna;
    address private _adminSigner;

    struct InitData {
        address nftSoul_;
        address nftToken_;
        uint256 pricePerMintInWei_;
        address nftSoulFace_;
        address nftSoulEyes_;
        address nftSoulBubble_;
        address nftSoulBody_;
        address nftSoulBelly_;
        address nftSoulAntenna_;
        address adminSigner_;
    }

    struct IntakeComponentAssetIds {
        uint64 chosenNftSoulFaceAssetId;
        uint64 chosenNftSoulEyesAssetId;
        uint64 chosenNftSoulBubbleAssetId;
        uint64 chosenNftSoulBodyAssetId;
        uint64 chosenNftSoulBellyAssetId;
        uint64 chosenNftSoulAntennaAssetId;
    }

    event Minted(
        address indexed _from,
        uint256 _tokenId,
        IntakeComponentAssetIds _chosenComponentAssetIdMap
    );

    constructor(InitData memory data) RMRKErc20Pay(data.nftToken_) {
        _nftSoul = data.nftSoul_;
        _nftSoulFace = data.nftSoulFace_;
        _nftSoulEyes = data.nftSoulEyes_;
        _nftSoulBubble = data.nftSoulBubble_;
        _nftSoulBody = data.nftSoulBody_;
        _nftSoulBelly = data.nftSoulBelly_;
        _nftSoulAntenna = data.nftSoulAntenna_;
        _nftToken = data.nftToken_;
        _pricePerMintInWei = data.pricePerMintInWei_;
        _adminSigner = data.adminSigner_;
    }

    function nftToken() public view returns (address) {
        return _nftToken;
    }

    function pricePerMintInWei() public view returns (uint256) {
        return _pricePerMintInWei;
    }

    function setPricePerMintInWei(
        uint256 pricePerMintInWei_
    ) public onlyOwnerOrContributor {
        _pricePerMintInWei = pricePerMintInWei_;
    }

    function nftSoul() public view returns (address) {
        return _nftSoul;
    }

    function setNftSoul(address nftSoul_) public onlyOwnerOrContributor {
        _nftSoul = nftSoul_;
    }

    function adminSigner() public view returns (address) {
        return _adminSigner;
    }

    function setAdminSigner(
        address adminSigner_
    ) public onlyOwnerOrContributor {
        _adminSigner = adminSigner_;
    }

    function _mint(
        IntakeComponentAssetIds memory chosenComponentAssetIdMap,
        address to
    ) internal {
        uint256 nftSoulTokenId = NftSoul(_nftSoul).mint(address(this));
        uint256 componentTokenId = INftSoulComponent(_nftSoulFace).claim(
            nftSoulTokenId,
            chosenComponentAssetIdMap.chosenNftSoulFaceAssetId
        );
        NftSoul(_nftSoul).acceptChild(
            nftSoulTokenId,
            0,
            _nftSoulFace,
            componentTokenId
        );
        componentTokenId = INftSoulComponent(_nftSoulEyes).claim(
            nftSoulTokenId,
            chosenComponentAssetIdMap.chosenNftSoulEyesAssetId
        );
        NftSoul(_nftSoul).acceptChild(
            nftSoulTokenId,
            0,
            _nftSoulEyes,
            componentTokenId
        );
        componentTokenId = INftSoulComponent(_nftSoulBubble).claim(
            nftSoulTokenId,
            chosenComponentAssetIdMap.chosenNftSoulBubbleAssetId
        );
        NftSoul(_nftSoul).acceptChild(
            nftSoulTokenId,
            0,
            _nftSoulBubble,
            componentTokenId
        );
        componentTokenId = INftSoulComponent(_nftSoulBody).claim(
            nftSoulTokenId,
            chosenComponentAssetIdMap.chosenNftSoulBodyAssetId
        );
        NftSoul(_nftSoul).acceptChild(
            nftSoulTokenId,
            0,
            _nftSoulBody,
            componentTokenId
        );
        componentTokenId = INftSoulComponent(_nftSoulBelly).claim(
            nftSoulTokenId,
            chosenComponentAssetIdMap.chosenNftSoulBellyAssetId
        );
        NftSoul(_nftSoul).acceptChild(
            nftSoulTokenId,
            0,
            _nftSoulBelly,
            componentTokenId
        );
        componentTokenId = INftSoulComponent(_nftSoulAntenna).claim(
            nftSoulTokenId,
            chosenComponentAssetIdMap.chosenNftSoulAntennaAssetId
        );
        NftSoul(_nftSoul).acceptChild(
            nftSoulTokenId,
            0,
            _nftSoulAntenna,
            componentTokenId
        );
        IERC6220.IntakeEquip memory componentEquipParams = IERC6220.IntakeEquip(
            nftSoulTokenId,
            0,
            1,
            1,
            chosenComponentAssetIdMap.chosenNftSoulFaceAssetId
        );
        NftSoul(_nftSoul).equip(componentEquipParams);
        componentEquipParams = IERC6220.IntakeEquip(
            nftSoulTokenId,
            1,
            1,
            2,
            chosenComponentAssetIdMap.chosenNftSoulEyesAssetId
        );
        NftSoul(_nftSoul).equip(componentEquipParams);
        componentEquipParams = IERC6220.IntakeEquip(
            nftSoulTokenId,
            2,
            1,
            3,
            chosenComponentAssetIdMap.chosenNftSoulBubbleAssetId
        );
        NftSoul(_nftSoul).equip(componentEquipParams);
        componentEquipParams = IERC6220.IntakeEquip(
            nftSoulTokenId,
            3,
            1,
            4,
            chosenComponentAssetIdMap.chosenNftSoulBodyAssetId
        );
        NftSoul(_nftSoul).equip(componentEquipParams);
        componentEquipParams = IERC6220.IntakeEquip(
            nftSoulTokenId,
            4,
            1,
            5,
            chosenComponentAssetIdMap.chosenNftSoulBellyAssetId
        );
        NftSoul(_nftSoul).equip(componentEquipParams);
        componentEquipParams = IERC6220.IntakeEquip(
            nftSoulTokenId,
            5,
            1,
            6,
            chosenComponentAssetIdMap.chosenNftSoulAntennaAssetId
        );
        NftSoul(_nftSoul).equip(componentEquipParams);
        NftSoul(_nftSoul).transferFrom(address(this), to, nftSoulTokenId);
        emit Minted(to, nftSoulTokenId, chosenComponentAssetIdMap);
    }

    function mint(
        bytes memory signature,
        IntakeComponentAssetIds memory chosenComponentAssetIdMap
    ) public {
        if (!verifyAddressSigner(signature, msg.sender))
            revert InvalidSignature();
        if (
            NftSoul(_nftSoul).balanceOf(msg.sender) >=
            NftSoul(_nftSoul).amountLimitPerUser()
        ) revert NftSoulAlreadyClaimed();
        _charge(_pricePerMintInWei);
        _mint(chosenComponentAssetIdMap, msg.sender);
    }

    function adminMint(
        IntakeComponentAssetIds memory chosenComponentAssetIdMap,
        address to
    ) public onlyOwnerOrContributor {
        _mint(chosenComponentAssetIdMap, to);
    }

    function adminMintBatch(
        IntakeComponentAssetIds[] memory chosenComponentAssetIdMaps,
        address[] memory toAddresses
    ) public onlyOwnerOrContributor {
        require(
            chosenComponentAssetIdMaps.length == toAddresses.length,
            "Input array lengths must match"
        );

        for (uint256 i = 0; i < chosenComponentAssetIdMaps.length; i++) {
            _mint(chosenComponentAssetIdMaps[i], toAddresses[i]);
        }
    }

    function withdrawRaisedERC20(
        address erc20,
        address to,
        uint256 amount
    ) external onlyOwner {
        IERC20(erc20).transfer(to, amount);
    }

    function _charge(uint256 value) internal {
        _chargeFromToken(msg.sender, address(this), value);
    }

    function onERC721Received(
        address,
        address,
        uint256,
        bytes memory
    ) public virtual override returns (bytes4) {
        return this.onERC721Received.selector;
    }

    function verifyAddressSigner(
        bytes memory signature,
        address from
    ) public view returns (bool) {
        bytes32 messageHash = keccak256(abi.encodePacked(from));
        return
            _adminSigner ==
            messageHash.toEthSignedMessageHash().recover(signature);
    }
}
