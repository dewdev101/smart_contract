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

  const nftSoulTokenName = 'NftSoul';
  const nftSoulTokenSymbol = 'AS';
  const signerAddress = '0x506a675edd76dac9af65e50f3c8f5cc41af43763';

  // TODO :
  // prerequitsie
  // 1. deploy token
  // 2. deploy nft station
  // 3. deploy nft lab v2

  // 4. deploy nft soul
  // 5. deploy component + set metadata
  // 6. deploy asa + set metadata
  // 7. deploy catolog + register equipment
  // 8. deploy nft soul minting facade

  const NftSoul = await deploy('NftSoul', {
    from: deployer,
    args: [nftSoulTokenName, nftSoulTokenSymbol],
    log: true,
  });
  const dep = await hre.deployments.get('NftSoul');
  console.log('solcInputHash:', dep.solcInputHash);
  console.log(
    `verify contract from json at path: deployments/${hre.network.name}/solcInputs/${yellow}${dep.solcInputHash}.json${reset}`,
  );

  log(
    `${cyan}Nft Soul ${reset} address: ${green}${NftSoul.address}${reset} network: ${hre.network.name}`,
  );
  log(`✅ Deployment successful!`);
  log('----------------------------------------------------');
};

export default func;
func.id = 'deploy_nftSoul';
func.tags = ['all', 'nftSoul'];
