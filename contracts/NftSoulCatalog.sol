// SPDX-License-Identifier: Apache-2.0

pragma solidity ^0.8.16;

import "@rmrk-team/evm-contracts/contracts/implementations/RMRKCatalogImpl.sol";
import "@rmrk-team/evm-contracts/contracts/RMRK/utils/RMRKEquipRenderUtils.sol";

// ! deprecated but still used for backward compatibility
// ! use NftSoulCatalog.sol instead
contract NftSoulCatalog is RMRKCatalogImpl {
    constructor(
        string memory symbol,
        string memory type_
    ) RMRKCatalogImpl(symbol, type_) {}
}
