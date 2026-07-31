// SPDX-License-Identifier: MIT
pragma solidity ^0.8.18;

import "@openzeppelin/contracts/token/ERC20/IERC20.sol";
import "@openzeppelin/contracts/token/ERC20/utils/SafeERC20.sol";
import "@openzeppelin/contracts/access/Ownable.sol";
import "@openzeppelin/contracts/security/ReentrancyGuard.sol";

/// @title StakingFixedAPR
/// @notice Users stake and earn rewards in the same `token` at a fixed
/// annual rate. Rewards are paid from a separately funded pool so the
/// staked principal is never touched. APR is fixed at deploy time so
/// accrued-but-unsettled rewards can never be repriced retroactively.
contract StakingFixedAPR is Ownable, ReentrancyGuard {
    using SafeERC20 for IERC20;

    uint256 private constant BPS_DENOMINATOR = 10_000;
    uint256 private constant SECONDS_PER_YEAR = 365 days;

    IERC20 public immutable token;
    uint256 public immutable aprBps; // e.g. 1000 = 10% per year

    /// @notice Minimum time a stake must remain before it can be withdrawn.
    /// Only affects stakes made after an update; existing stakes keep the
    /// unlock time recorded when they were made.
    uint256 public lockDuration;

    struct Stake {
        uint256 amount;
        uint256 rewardDebt; // accrued, unclaimed rewards
        uint256 lastUpdate; // last time rewardDebt was settled
        uint256 unlockTime; // earliest time `amount` can be withdrawn
    }

    mapping(address => Stake) public stakes;
    uint256 public totalStaked;

    event Staked(address indexed user, uint256 amount, uint256 unlockTime);
    event Withdrawn(address indexed user, uint256 amount);
    event RewardClaimed(address indexed user, uint256 amount);
    event EmergencyWithdrawn(address indexed user, uint256 amount, uint256 forfeitedReward);
    event RewardsFunded(address indexed from, uint256 amount);
    event LockDurationUpdated(uint256 lockDuration);

    constructor(address _token, uint256 _aprBps, uint256 _lockDuration) {
        require(_token != address(0), "zero address");
        require(_aprBps > 0, "apr = 0");
        token = IERC20(_token);
        aprBps = _aprBps;
        lockDuration = _lockDuration;
    }

    /// @notice Reward pool available to pay out, i.e. contract balance minus
    /// principal owed back to stakers.
    function availableRewardPool() public view returns (uint256) {
        uint256 balance = token.balanceOf(address(this));
        return balance > totalStaked ? balance - totalStaked : 0;
    }

    /// @notice Rewards accrued so far for `user`, including unsettled time.
    function pendingRewards(address user) public view returns (uint256) {
        Stake storage s = stakes[user];
        uint256 accrued = s.rewardDebt;
        if (s.amount > 0) {
            uint256 elapsed = block.timestamp - s.lastUpdate;
            accrued += (s.amount * aprBps * elapsed) / (SECONDS_PER_YEAR * BPS_DENOMINATOR);
        }
        return accrued;
    }

    function _settle(address user) private {
        Stake storage s = stakes[user];
        if (s.amount > 0) {
            uint256 elapsed = block.timestamp - s.lastUpdate;
            s.rewardDebt += (s.amount * aprBps * elapsed) / (SECONDS_PER_YEAR * BPS_DENOMINATOR);
        }
        s.lastUpdate = block.timestamp;
    }

    /// @notice Stake `amount` of `token` to start earning rewards.
    function stake(uint256 amount) external nonReentrant {
        require(amount > 0, "amount = 0");
        _settle(msg.sender);

        Stake storage s = stakes[msg.sender];
        s.amount += amount;
        s.unlockTime = block.timestamp + lockDuration;
        totalStaked += amount;

        token.safeTransferFrom(msg.sender, address(this), amount);
        emit Staked(msg.sender, amount, s.unlockTime);
    }

    /// @notice Withdraw `amount` of previously staked principal. Reverts if
    /// still within the lock period.
    function withdraw(uint256 amount) public nonReentrant {
        require(amount > 0, "amount = 0");
        Stake storage s = stakes[msg.sender];
        require(s.amount >= amount, "insufficient balance");
        require(block.timestamp >= s.unlockTime, "still locked");

        _settle(msg.sender);
        s.amount -= amount;
        totalStaked -= amount;

        token.safeTransfer(msg.sender, amount);
        emit Withdrawn(msg.sender, amount);
    }

    /// @notice Claim accrued rewards without touching staked principal.
    function claimRewards() public nonReentrant {
        _settle(msg.sender);
        Stake storage s = stakes[msg.sender];
        uint256 reward = s.rewardDebt;
        require(reward > 0, "no rewards");
        require(reward <= availableRewardPool(), "insufficient reward pool");

        s.rewardDebt = 0;
        token.safeTransfer(msg.sender, reward);
        emit RewardClaimed(msg.sender, reward);
    }

    /// @notice Withdraw full stake and claim rewards in one call. Still
    /// subject to the lock period.
    function exit() external {
        withdraw(stakes[msg.sender].amount);
        claimRewards();
    }

    /// @notice Withdraw principal immediately, bypassing the lock period,
    /// forfeiting any unclaimed rewards. Escape hatch if the reward pool is
    /// ever drained or the caller needs funds before unlock.
    function emergencyWithdraw() external nonReentrant {
        Stake storage s = stakes[msg.sender];
        uint256 amount = s.amount;
        require(amount > 0, "nothing staked");

        uint256 forfeited = pendingRewards(msg.sender);
        s.amount = 0;
        s.rewardDebt = 0;
        s.lastUpdate = block.timestamp;
        totalStaked -= amount;

        token.safeTransfer(msg.sender, amount);
        emit EmergencyWithdrawn(msg.sender, amount, forfeited);
    }

    /// @notice Top up the reward pool. Callable by anyone (e.g. the project
    /// treasury or a benefactor); does not grant the caller any claim.
    function fundRewards(uint256 amount) external {
        require(amount > 0, "amount = 0");
        token.safeTransferFrom(msg.sender, address(this), amount);
        emit RewardsFunded(msg.sender, amount);
    }

    /// @notice Update the lock period applied to stakes made from now on.
    function setLockDuration(uint256 _lockDuration) external onlyOwner {
        lockDuration = _lockDuration;
        emit LockDurationUpdated(_lockDuration);
    }

    /// @notice Rescue tokens accidentally sent to this contract, other than
    /// `token` (which always belongs to stakers and the reward pool).
    function recoverERC20(address tokenAddress, uint256 amount) external onlyOwner {
        require(tokenAddress != address(token), "cannot withdraw staking token");
        IERC20(tokenAddress).safeTransfer(owner(), amount);
    }
}
