// SPDX-License-Identifier: MIT

pragma solidity ^0.8.16;

import "@openzeppelin/contracts/token/ERC20/IERC20.sol";
import "@openzeppelin/contracts/token/ERC20/utils/SafeERC20.sol";
import "@openzeppelin/contracts/access/Ownable.sol";

contract Reward is Ownable {
    using SafeERC20 for IERC20;

    struct ItemInfo {
        uint256 cost;
        uint256 quantity;
    }

    struct RewardInfo {
        uint256 amount;
        bool isClaimed;
    }

    IERC20 public token;

    address public treasury;
    address public rewarder;

    uint256 public currentItemId;

    mapping(uint256 => ItemInfo) public itemInfos;
    mapping(bytes32 => mapping(address => RewardInfo)) public rewardInfos;

    error NoAuthorization();
    error AlreadyClaimed();
    error NoReward();

    event Redeem(address indexed user, uint256 itemId, uint256 cost);

    event AddItem(uint256 indexed itemId, uint256 cost, uint256 quantity);

    event EditItem(uint256 indexed itemId, uint256 cost, uint256 quantity);

    event ClaimTokenReward(
        bytes32 indexed rewardId,
        address receiver,
        uint256 amount
    );

    event SetTokenReward(
        bytes32 indexed rewardId,
        address receiver,
        uint256 amount
    );

    constructor(address _token, address _treasury, address _rewarder) {
        token = IERC20(_token);
        treasury = _treasury;
        rewarder = _rewarder;
    }

    // reward item
    function redeem(uint256 _itemId) external {
        ItemInfo storage itemInfo = itemInfos[_itemId];

        token.safeTransferFrom(msg.sender, treasury, itemInfo.cost);

        itemInfo.quantity--;

        emit Redeem(msg.sender, _itemId, itemInfo.cost);
    }

    function addItem(uint256 _cost, uint256 _quantity) external onlyOwner {
        ItemInfo storage itemInfo = itemInfos[++currentItemId];
        itemInfo.cost = _cost;
        itemInfo.quantity = _quantity;

        emit AddItem(currentItemId, _cost, _quantity);
    }

    function setItemCost(uint256 _itemId, uint256 _cost) external onlyOwner {
        ItemInfo storage itemInfo = itemInfos[_itemId];
        itemInfo.cost = _cost;

        emit EditItem(_itemId, _cost, itemInfo.quantity);
    }

    function setItemQuantity(
        uint256 _itemId,
        uint256 _quantity
    ) external onlyOwner {
        ItemInfo storage itemInfo = itemInfos[_itemId];
        itemInfo.quantity = _quantity;

        emit EditItem(_itemId, itemInfo.cost, _quantity);
    }

    function getAllAvailableItems(
        uint256 _offset,
        uint256 _limit
    ) external view returns (uint256[] memory allAvailableItems, uint256) {
        if (_limit == 0) {
            _limit = 1;
        }

        uint256 lastItemOffset = currentItemId + 1;
        if (_limit > lastItemOffset - _offset) {
            _limit = lastItemOffset - _offset;
        }

        allAvailableItems = new uint256[](_limit);

        for (uint256 i; i < _limit; ++i) {
            allAvailableItems[i] = itemInfos[_offset + i].quantity;
        }
        return (allAvailableItems, _offset + _limit);
    }

    // reward token
    function setTokenReward(
        bytes32 _rewardId,
        address _receiver,
        uint256 _amount
    ) external onlyOwner {
        rewardInfos[_rewardId][_receiver].amount = _amount;

        emit SetTokenReward(_rewardId, _receiver, _amount);
    }

    function claimTokenReward(bytes32 _rewardId) external {
        RewardInfo storage rewardInfo = rewardInfos[_rewardId][msg.sender];

        if (rewardInfo.isClaimed) {
            revert AlreadyClaimed();
        }

        if (rewardInfo.amount < 1) {
            revert NoReward();
        }

        rewardInfo.isClaimed = true;

        token.safeTransferFrom(rewarder, msg.sender, rewardInfo.amount);

        emit ClaimTokenReward(_rewardId, msg.sender, rewardInfo.amount);
    }

    function getAvailableTokenRewardUsers(
        address _user,
        bytes32[] calldata _rewardIds
    ) external view returns (RewardInfo[] memory availableTokenRewardUsers) {
        uint256 length = _rewardIds.length;

        availableTokenRewardUsers = new RewardInfo[](length);

        for (uint256 i; i < length; ) {
            bytes32 rewardId = _rewardIds[i];
            availableTokenRewardUsers[i] = rewardInfos[rewardId][_user];

            unchecked {
                ++i;
            }
        }
    }
}
