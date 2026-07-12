// SPDX-License-Identifier: MIT

pragma solidity ^0.8.16;

import "@openzeppelin/contracts/access/Ownable.sol";

contract TestError is Ownable {
    address public _Owner;

    error NoAuthorization(address user);
    constructor() Ownable() {}

    function IsOwner(address _user) external view {
        if (_user != _Owner) {
            revert NoAuthorization(_user);
        }
    }
}
