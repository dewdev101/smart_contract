import { ethers } from 'hardhat';
import { StakingRewards, StakingToken } from '../typechain-types';
import { loadFixture, time } from '@nomicfoundation/hardhat-network-helpers';
import { expect } from 'chai';

const REWARDS_DURATION = 7 * 24 * 60 * 60; // 7 days

async function fixture(): Promise<[StakingRewards, StakingToken, StakingToken]> {
  const [deployer] = await ethers.getSigners();

  const tokenFactory = await ethers.getContractFactory('StakingToken');
  const stakingToken: StakingToken = await tokenFactory.deploy(
    'Stake Token',
    'STK',
    ethers.utils.parseEther('1000000'),
  );
  await stakingToken.deployed();

  const rewardToken: StakingToken = await tokenFactory.deploy(
    'Reward Token',
    'RWD',
    ethers.utils.parseEther('1000000'),
  );
  await rewardToken.deployed();

  const stakingRewardsFactory = await ethers.getContractFactory('StakingRewards');
  const stakingRewards: StakingRewards = await stakingRewardsFactory.deploy(
    stakingToken.address,
    rewardToken.address,
    REWARDS_DURATION,
  );
  await stakingRewards.deployed();

  // Seed the reward pool and start the first reward period.
  const rewardAmount = ethers.utils.parseEther('7000'); // 1000/day over 7 days
  let tx = await rewardToken.connect(deployer).transfer(stakingRewards.address, rewardAmount);
  await tx.wait();
  tx = await stakingRewards.connect(deployer).notifyRewardAmount(rewardAmount);
  await tx.wait();

  return [stakingRewards, stakingToken, rewardToken];
}

describe('StakingRewards', async () => {
  let stakingRewards: StakingRewards;
  let stakingToken: StakingToken;
  let rewardToken: StakingToken;

  beforeEach(async function () {
    [stakingRewards, stakingToken, rewardToken] = await loadFixture(fixture);
  });

  describe('Staking', async function () {
    it('lets a user stake and tracks their balance', async function () {
      const [, userA] = await ethers.getSigners();
      const amount = ethers.utils.parseEther('100');

      let tx = await stakingToken.mint(userA.address, amount);
      await tx.wait();
      tx = await stakingToken.connect(userA).approve(stakingRewards.address, amount);
      await tx.wait();
      tx = await stakingRewards.connect(userA).stake(amount);
      await tx.wait();

      expect(await stakingRewards.balanceOf(userA.address)).to.equal(amount);
      expect(await stakingRewards.totalSupply()).to.equal(amount);
      expect(await stakingToken.balanceOf(stakingRewards.address)).to.equal(amount);
    });

    it('rejects staking zero', async function () {
      const [, userA] = await ethers.getSigners();
      await expect(stakingRewards.connect(userA).stake(0)).to.be.revertedWith('amount = 0');
    });
  });

  describe('Rewards', async function () {
    it('accrues rewards over time proportional to stake', async function () {
      const [, userA] = await ethers.getSigners();
      const amount = ethers.utils.parseEther('100');

      let tx = await stakingToken.mint(userA.address, amount);
      await tx.wait();
      tx = await stakingToken.connect(userA).approve(stakingRewards.address, amount);
      await tx.wait();
      tx = await stakingRewards.connect(userA).stake(amount);
      await tx.wait();

      await time.increase(60 * 60); // 1 hour

      const earned = await stakingRewards.earned(userA.address);
      expect(earned).to.be.gt(0);
    });

    it('pays out reward tokens on getReward', async function () {
      const [, userA] = await ethers.getSigners();
      const amount = ethers.utils.parseEther('100');

      let tx = await stakingToken.mint(userA.address, amount);
      await tx.wait();
      tx = await stakingToken.connect(userA).approve(stakingRewards.address, amount);
      await tx.wait();
      tx = await stakingRewards.connect(userA).stake(amount);
      await tx.wait();

      await time.increase(60 * 60 * 24); // 1 day

      tx = await stakingRewards.connect(userA).getReward();
      await tx.wait();

      expect(await rewardToken.balanceOf(userA.address)).to.be.gt(0);
    });

    it('returns full stake and rewards on exit', async function () {
      const [, userA] = await ethers.getSigners();
      const amount = ethers.utils.parseEther('100');

      let tx = await stakingToken.mint(userA.address, amount);
      await tx.wait();
      tx = await stakingToken.connect(userA).approve(stakingRewards.address, amount);
      await tx.wait();
      tx = await stakingRewards.connect(userA).stake(amount);
      await tx.wait();

      await time.increase(60 * 60 * 24);

      tx = await stakingRewards.connect(userA).exit();
      await tx.wait();

      expect(await stakingRewards.balanceOf(userA.address)).to.equal(0);
      expect(await stakingToken.balanceOf(userA.address)).to.equal(amount);
      expect(await rewardToken.balanceOf(userA.address)).to.be.gt(0);
    });
  });

  describe('Access control', async function () {
    it('rejects notifyRewardAmount from non-owner', async function () {
      const [, userA] = await ethers.getSigners();
      await expect(stakingRewards.connect(userA).notifyRewardAmount(1)).to.be.revertedWith(
        'Ownable: caller is not the owner',
      );
    });
  });
});
