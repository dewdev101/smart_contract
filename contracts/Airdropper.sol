// SPDX-License-Identifier: Apache-2.0

pragma solidity ^0.8.16;

import "@openzeppelin/contracts/access/Ownable.sol";
import "@openzeppelin/contracts/token/ERC20/ERC20.sol";

contract Airdropper is Ownable {
    constructor() {}

    function batchTransfer(address _sourceAddress,address _token, address[] calldata addresses, uint256[] calldata amounts) external onlyOwner {
        require(addresses.length == amounts.length, "Invalid input parameters");
        ERC20 token = ERC20(_token);
        for (uint256 idx = 0 ; idx < addresses.length ; idx ++) {
            require(token.transferFrom(_sourceAddress, addresses[idx], amounts[idx]), "Unable to transfer token to the account");
        }
    }
}
