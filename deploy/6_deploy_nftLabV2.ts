import { HardhatRuntimeEnvironment } from 'hardhat/types';
import { DeployFunction } from 'hardhat-deploy/types';
import 'hardhat-deploy';
import path from 'path';

const func: DeployFunction = async function (hre: HardhatRuntimeEnvironment) {
  const { deployer } = await hre.getNamedAccounts();
  const { deploy, log } = hre.deployments;

  const green = '\x1b[32m';
  const yellow = '\x1b[33m';
  const reset = '\x1b[0m';
  const cyan = '\x1b[36m';
  const bold = '\x1b[1m';

  log(`📦 Deploying the contracts with the account: ${yellow}${deployer}${reset}`);
  log('Account Balance:', (await hre.ethers.provider.getBalance(deployer)).toString());

  const NftLabV2 = await deploy('NftLabV2', {
    from: deployer,
    args: [],
    log: true,
  });
  const dep = await hre.deployments.get('NftLabV2');
  console.log('solcInputHash:', dep.solcInputHash);
  console.log(
    `verify contract from json at path: deployments/${hre.network.name}/solcInputs/${yellow}${dep.solcInputHash}.json${reset}`,
  );

  log(
    `${cyan}NftLabV2 ${reset} address: ${green}${NftLabV2.address}${reset} network: ${hre.network.name}`,
  );
  log(`✅ Deployment successful!`);
  log('----------------------------------------------------');
};

export default func;
func.id = 'deploy_nftLabV2';
func.tags = ['all', 'nftLabV2'];
