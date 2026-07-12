// SPDX-License-Identifier: MIT

pragma solidity ^0.8.16;

import "@openzeppelin/contracts/utils/cryptography/EIP712.sol";
import "@openzeppelin/contracts/access/Ownable.sol";
import "@openzeppelin/contracts/token/ERC721/utils/ERC721Holder.sol";

import "./interfaces/INftBadge.sol";
import "./interfaces/INftSoulAccessory.sol";

contract NftStationV2 is Ownable, EIP712, ERC721Holder {
    using ECDSA for bytes32;

    mapping(bytes32 => bool) public hasMinted; // check reuse signId

    address public adminSigner;

    bytes32 public constant NFTCLAIM_TYPEHASH =
        keccak256("NFT(uint256 uId,address nft,bytes32 signId,address mintTo)");

    bytes32 public constant NFTCLAIMBATCH_TYPEHASH =
        keccak256(
            "NFT(uint256 uId,address nft,bytes32[] signIds,address mintTo)"
        );
    bytes32 public constant NFTNFTSOULACCESSORYCLAIM_TYPEHASH =
        keccak256(
            "NFT(uint256 uId,address nft,bytes32 signId,address mintTo,uint64 nftSoulAccessoryAssetId)"
        );

    error AlreadyMinted();
    error InvalidSignature();

    event ClaimBadgeNFT(
        uint256 uId,
        uint256 nftId,
        bytes32 signId,
        address indexed nft,
        address mintTo
    );

    event ClaimBadgeNFTBatch(
        uint256 uId,
        uint256[] nftIds,
        bytes32[] signIds,
        address indexed nft,
        address mintTo
    );

    event ClaimNftSoulAccessory(
        uint256 uId,
        uint256 nftId,
        bytes32 signId,
        address indexed nft,
        address mintTo,
        uint64 nftSoulAccessoryAssetId
    );

    constructor(
        string memory _name,
        string memory _version,
        address _signer
    ) EIP712(_name, _version) {
        adminSigner = _signer;
    }

    function claimBadgeNFT(
        uint256 _uId,
        INftBadge _nft,
        bytes32 _signId,
        address _mintTo,
        bytes calldata _signature
    ) external {
        if (hasMinted[_signId]) {
            revert AlreadyMinted();
        }

        if (!verifyClaimBadgeNFT(_uId, _nft, _signId, _mintTo, _signature)) {
            revert InvalidSignature();
        }

        hasMinted[_signId] = true;
        uint256 nftId = _nft.mint(_mintTo, _uId);

        emit ClaimBadgeNFT(_uId, nftId, _signId, address(_nft), _mintTo);
    }

    function claimNftSoulAccessory(
        uint256 _uId,
        INftSoulAccessory _nft,
        bytes32 _signId,
        address _mintTo,
        uint64 _nftSoulAccessoryAssetId,
        bytes calldata _signature
    ) external {
        if (hasMinted[_signId]) {
            revert AlreadyMinted();
        }

        if (
            !verifyClaimNftSoulAccessory(
                _uId,
                _nft,
                _signId,
                _mintTo,
                _signature,
                _nftSoulAccessoryAssetId
            )
        ) {
            revert InvalidSignature();
        }

        hasMinted[_signId] = true;
        uint256 nftId = _nft.mint(_mintTo, _nftSoulAccessoryAssetId);
        emit ClaimNftSoulAccessory(
            _uId,
            nftId,
            _signId,
            address(_nft),
            _mintTo,
            _nftSoulAccessoryAssetId
        );
    }

    function claimBadgeNFTBatch(
        uint256 _uId, //whitelist id
        INftBadge _nft,
        bytes32[] calldata _signIds,
        address _mintTo,
        bytes calldata _signature
    ) external {
        uint256 amount = _signIds.length;
        for (uint256 i; i < amount; ++i) {
            bytes32 signId = _signIds[i];
            if (hasMinted[signId]) {
                revert AlreadyMinted();
            }
            hasMinted[signId] = true;
        }

        if (
            !verifyClaimBadgeNFTBatch(_uId, _nft, _signIds, _mintTo, _signature)
        ) {
            revert InvalidSignature();
        }

        uint256[] memory nftIds = _nft.mintBatch(_mintTo, amount, _uId);

        emit ClaimBadgeNFTBatch(_uId, nftIds, _signIds, address(_nft), _mintTo);
    }

    function verifyClaimBadgeNFT(
        uint256 _uId,
        INftBadge _nft,
        bytes32 _signId,
        address _mintTo,
        bytes calldata _signature
    ) public view returns (bool) {
        return
            _hashTypedDataV4(
                keccak256(
                    abi.encode(NFTCLAIM_TYPEHASH, _uId, _nft, _signId, _mintTo)
                )
            ).recover(_signature) == adminSigner;
    }

    function verifyClaimNftSoulAccessory(
        uint256 _uId,
        INftSoulAccessory _nft,
        bytes32 _signId,
        address _mintTo,
        bytes calldata _signature,
        uint64 _nftSoulAccessoryAssetId
    ) public view returns (bool) {
        return
            _hashTypedDataV4(
                keccak256(
                    abi.encode(
                        NFTNFTSOULACCESSORYCLAIM_TYPEHASH,
                        _uId,
                        _nft,
                        _signId,
                        _mintTo,
                        _nftSoulAccessoryAssetId
                    )
                )
            ).recover(_signature) == adminSigner;
    }

    function verifyClaimBadgeNFTBatch(
        uint256 _uId,
        INftBadge _nft,
        bytes32[] calldata _signIds,
        address _mintTo,
        bytes calldata _signature
    ) public view returns (bool) {
        return
            _hashTypedDataV4(
                keccak256(
                    abi.encode(
                        NFTCLAIMBATCH_TYPEHASH,
                        _uId,
                        _nft,
                        keccak256(abi.encodePacked(_signIds)),
                        _mintTo
                    )
                )
            ).recover(_signature) == adminSigner;
    }

    function updateAdminSigner(address _signer) external onlyOwner {
        adminSigner = _signer;
    }
}
