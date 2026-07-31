// SPDX-License-Identifier: MIT
pragma solidity ^0.8.18;

import "@openzeppelin/contracts/token/ERC20/ERC20.sol";
import "@openzeppelin/contracts/access/Ownable.sol";

/// @title StakingToken
/// @notice Simple mintable ERC20, usable as either the staked asset or the
/// reward asset for StakingRewards. Deploy two instances if you want distinct
/// staking and reward tokens, or reuse one contract's address for both.
contract StakingToken is ERC20, Ownable {
    constructor(
        string memory name_,
        string memory symbol_,
        uint256 initialSupply
    ) ERC20(name_, symbol_) {
        if (initialSupply > 0) {
            _mint(msg.sender, initialSupply);
        }
    }

    /// @notice Mint additional tokens, e.g. to top up the reward pool.
    function mint(address to, uint256 amount) external onlyOwner {
        _mint(to, amount);
    }
}
