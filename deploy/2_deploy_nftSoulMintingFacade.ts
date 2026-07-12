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

  const nftSoul = '0x8A87fB1E29456bF5407612D05cB74d4FDdE57931';
  const nftToken = '0x7C87747647F487D62E1e6643f2F1354619772985';
  const pricePerMintInWei = '100000000000000000000';
  const nftSoulFace = '0xcaC742Aa706a4605a8C878D3E950738fc2c5e2bf';
  const nftSoulEyes = '0xA9cA90Bc521f84EF077c370c643Fcf16f8B77327';
  const nftSoulBubble = '0x27CcD48873880899fc773ba2Bf0Ba121D2d4c3DF';
  const nftSoulBody = '0xf101dA1f40474F45C2f766B98B5182D676e00f11';
  const nftSoulBelly = '0x89cdA2877f480cd0f70B46ce975aE72AFeFF2fa9';
  const nftSoulAntenna = '0x64776E83B88d11A554D8F5061b294665012fA4B6';
  const adminSigner = '0x506a675edd76dac9af65e50f3c8f5cc41af43763'; // worker 1 non-prod
  const args = {
    nftSoul_: nftSoul,
    nftToken_: nftToken,
    adminSigner_: adminSigner,
    pricePerMintInWei_: pricePerMintInWei,
    nftSoulFace_: nftSoulFace,
    nftSoulEyes_: nftSoulEyes,
    nftSoulBubble_: nftSoulBubble,
    nftSoulBody_: nftSoulBody,
    nftSoulBelly_: nftSoulBelly,
    nftSoulAntenna_: nftSoulAntenna,
  };

  const constructorArgs = [
    nftSoul,
    nftToken,
    pricePerMintInWei,
    nftSoulFace,
    nftSoulEyes,
    nftSoulBubble,
    nftSoulBody,
    nftSoulBelly,
    nftSoulAntenna,
    adminSigner,
  ];

  const initDataStruct = [
    nftSoul, // nftSoul_
    nftToken, // nftToken_
    pricePerMintInWei, // pricePerMintInWei_
    nftSoulFace, // nftSoulFace_
    nftSoulEyes, // nftSoulEyes_
    nftSoulBubble, // nftSoulBubble_
    nftSoulBody, // nftSoulBody_
    nftSoulBelly, // nftSoulBelly_
    nftSoulAntenna, // nftSoulAntenna_
    adminSigner, // adminSigner_
  ];

  const NftSoulMintingFacade = await deploy('NftSoulMintingFacade', {
    from: deployer,
    args: [initDataStruct],
    log: true,
    waitConfirmations: 1,
  });
  const dep = await hre.deployments.get('NftSoulMintingFacade');
  console.log('solcInputHash:', dep.solcInputHash);
  console.log(
    `verify contract from json at path: deployments/${hre.network.name}/solcInputs/${yellow}${dep.solcInputHash}.json${reset}`,
  );

  log(
    `${cyan}Nft Soul Minting Facade${reset} address: ${green}${NftSoulMintingFacade.address}${reset} network: ${hre.network.name}`,
  );
  log(`✅ Deployment successful!`);
  log('----------------------------------------------------');
};

export default func;
func.id = 'deploy_nftSoulMintingFacade';
func.tags = ['all', 'nftSoulMintingFacade'];
