import { HardhatRuntimeEnvironment } from 'hardhat/types';
import { DeployFunction } from 'hardhat-deploy/types';
import 'hardhat-deploy';

const REWARDS_DURATION_SECONDS = 30 * 24 * 60 * 60; // 30 days

const func: DeployFunction = async function (hre: HardhatRuntimeEnvironment) {
  const { deployer } = await hre.getNamedAccounts();
  const { deploy, log } = hre.deployments;

  const green = '\x1b[32m';
  const yellow = '\x1b[33m';
  const reset = '\x1b[0m';

  log(`📦 Deploying the contracts with the account: ${yellow}${deployer}${reset}`);
  log('Account Balance:', (await hre.ethers.provider.getBalance(deployer)).toString());

  const stakingToken = await deploy('StakingToken', {
    from: deployer,
    contract: 'StakingToken',
    args: ['Stake Token', 'STK', hre.ethers.utils.parseEther('1000000')],
    log: true,
  });
  log(`${green}StakingToken${reset} address: ${stakingToken.address}`);

  // Separate deployment name (same contract source) so both tokens persist
  // as distinct entries under deployments/<network>/.
  const rewardToken = await deploy('RewardToken', {
    from: deployer,
    contract: 'StakingToken',
    args: ['Reward Token', 'RWD', hre.ethers.utils.parseEther('1000000')],
    log: true,
  });
  log(`${green}RewardToken${reset} address: ${rewardToken.address}`);

  const stakingRewards = await deploy('StakingRewards', {
    from: deployer,
    args: [stakingToken.address, rewardToken.address, REWARDS_DURATION_SECONDS],
    log: true,
  });
  log(`${green}StakingRewards${reset} address: ${stakingRewards.address}`);

  log('✅ Deployment successful!');
  log('----------------------------------------------------');
};

export default func;
func.id = 'deploy_staking';
func.tags = ['all', 'staking'];
