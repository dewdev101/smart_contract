// SPDX-License-Identifier: MIT

pragma solidity ^0.8.16;

import {Ownable} from "@openzeppelin/contracts/access/Ownable.sol";
import {AccessControl} from "@openzeppelin/contracts/access/AccessControl.sol";
import {
    ECDSA,
    EIP712
} from "@openzeppelin/contracts/utils/cryptography/EIP712.sol";
import "@openzeppelin/contracts/token/ERC20/extensions/ERC20Burnable.sol";

/// @title Reward redeem contract
/// @author Nft Team
/// @notice It is the core contract of the Reward redeeming.
/// @dev Reward redeem contract is currently implemented with redeeming
contract RewardItemRedeemerV3 is AccessControl, Ownable, EIP712 {
    using ECDSA for bytes32;

    mapping(uint256 => bool) public hasRedeemed;
    mapping(bytes32 => bool) public privilegeUsageHistory;

    ERC20Burnable public immutable token;
    address public treasury;
    address public adminSigner;

    bytes32 public constant ADMIN_ROLE =
        0xa49807205ce4d355092ef5a8a18f56e8913cf4a201fbe287825b095693c21775; // keccak256("ADMIN_ROLE")

    bytes32 public constant REDEEM_TYPEHASH =
        0x6bf4a24d22a2db07c7fcef53255e84e121a76d92a11685e000042ad22af27832;
    // keccak256("Redeem(address user,uint256 trackingId,uint256 amount,uint256 expireTime)")

    bytes32 public constant REDEEM_WITH_PRIVILEGE_TYPEHASH =
        0xf26581b65037815780daed9cbe09c5ed824675f852eaeb8458c1373596d33e90;
    // keccak256("RedeemWithPrivilege(address user,uint256 trackingId,bytes32 hashPrivilegeUsage,uint256 amount,uint256 unitPrice,uint256 expireTime)")

    event Redeem(address indexed user, uint256 trackingId, uint256 amount);
    event RedeemWithPrivilege(
        address indexed user,
        uint256 trackingId,
        uint256 amount,
        uint256 unitPrice
    );

    error AlreadyRedeemed();
    error InvalidSignature();
    error SecretExpired();
    error InvalidWalletAddress();
    error PrivilegeAlreadyUse();
    error InvalidArguments();

    constructor(
        string memory _name,
        string memory _version,
        address _signer,
        address _token,
        address _treasury
    ) EIP712(_name, _version) {
        _setupRole(DEFAULT_ADMIN_ROLE, msg.sender);
        adminSigner = _signer;
        token = ERC20Burnable(_token);
        treasury = _treasury;
    }

    function redeem(
        address _user,
        uint256 _trackingId,
        uint256 _amount,
        uint256 _expireTime,
        bytes calldata _signature
    ) external {
        if (_user != msg.sender) {
            revert InvalidWalletAddress();
        }

        if (hasRedeemed[_trackingId]) {
            revert AlreadyRedeemed();
        }

        if (
            !verifyRedeemSignature(
                _user, // user address
                _trackingId,
                _amount,
                _expireTime,
                _signature
            )
        ) {
            revert InvalidSignature();
        }

        if (_expireTime < block.timestamp) {
            revert SecretExpired();
        }

        hasRedeemed[_trackingId] = true;
        // only burn from user
        token.burnFrom(msg.sender, _amount);

        emit Redeem(msg.sender, _trackingId, _amount);
    }

    function redeemWithPrivilege(
        address _user,
        uint256 _trackingId,
        bytes32 _hashPrivilegeUsage, // keccak(privileg id + token id + contract address + count(privilege usage+1))
        uint256 _amount,
        uint256 _unitPrice,
        uint256 _expireTime,
        bytes calldata _signature
    ) external {
        if (_user != msg.sender) {
            revert InvalidWalletAddress();
        }
        if (_amount > _unitPrice) {
            revert InvalidArguments();
        }

        if (hasRedeemed[_trackingId]) {
            revert AlreadyRedeemed();
        }
        // check hashPrivilege exist
        if (privilegeUsageHistory[_hashPrivilegeUsage]) {
            revert PrivilegeAlreadyUse();
        }
        if (
            !verifyRedeemWithPrivilegeSignature(
                _user, // user address
                _trackingId,
                _hashPrivilegeUsage,
                _amount,
                _unitPrice,
                _expireTime,
                _signature
            )
        ) {
            revert InvalidSignature();
        }

        if (_expireTime < block.timestamp) {
            revert SecretExpired();
        }

        hasRedeemed[_trackingId] = true;

        privilegeUsageHistory[_hashPrivilegeUsage] = true;

        // user
        token.burnFrom(msg.sender, _amount);
        // platform
        uint256 platformBurn = _unitPrice - _amount;
        token.burnFrom(treasury, platformBurn);

        emit RedeemWithPrivilege(msg.sender, _trackingId, _amount, _unitPrice);
    }

    function verifyRedeemSignature(
        address _user,
        uint256 _trackingId,
        uint256 _amount,
        uint256 _expireTime,
        bytes calldata _signature
    ) public view returns (bool) {
        return
            _hashTypedDataV4(
                keccak256(
                    abi.encode(
                        REDEEM_TYPEHASH,
                        _user,
                        _trackingId,
                        _amount,
                        _expireTime
                    )
                )
            ).recover(_signature) == adminSigner;
    }

    function verifyRedeemWithPrivilegeSignature(
        address _user,
        uint256 _trackingId,
        bytes32 _hashPrivilegeUsage,
        uint256 _amount,
        uint256 _unitPrice,
        uint256 _expireTime,
        bytes calldata _signature
    ) public view returns (bool) {
        return
            _hashTypedDataV4(
                keccak256(
                    abi.encode(
                        REDEEM_WITH_PRIVILEGE_TYPEHASH,
                        _user,
                        _trackingId,
                        _hashPrivilegeUsage, //(represent = privilege id + token id + asset contract address + count(privilege usage+1))
                        _amount,
                        _unitPrice,
                        _expireTime
                    )
                )
            ).recover(_signature) == adminSigner;
    }
}
