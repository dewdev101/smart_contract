// SPDX-License-Identifier: MIT

pragma solidity ^0.8.16;

import "@openzeppelin/contracts/token/ERC20/IERC20.sol";
import "@openzeppelin/contracts/token/ERC20/utils/SafeERC20.sol";
import "@openzeppelin/contracts/access/Ownable.sol";

contract Airdrop is Ownable {
    using SafeERC20 for IERC20;

    error InvalidLength();

    event SendAirdrop(
        uint256 indexed airdropRequestId,
        address indexed token,
        address indexed from,
        address[] recipients,
        uint256[] tokenAmounts
    );

    function sendAirdrop(
        uint256 _airdropRequestId,
        address _tokenAddress,
        address[] calldata _recipients,
        uint256[] calldata _tokenAmounts
    ) external {
        if (_recipients.length != _tokenAmounts.length) {
            revert InvalidLength();
        }

        for (uint256 i; i < _recipients.length; ++i) {
            IERC20(_tokenAddress).safeTransferFrom(
                msg.sender,
                _recipients[i],
                _tokenAmounts[i]
            );
        }
        emit SendAirdrop(
            _airdropRequestId,
            _tokenAddress,
            msg.sender,
            _recipients,
            _tokenAmounts
        );
    }

    function recoverERC20(address _tokenAddress) external onlyOwner {
        uint256 balance = IERC20(_tokenAddress).balanceOf(address(this));
        IERC20(_tokenAddress).safeTransfer(owner(), balance);
    }
}
