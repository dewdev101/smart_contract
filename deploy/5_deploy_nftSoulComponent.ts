import { HardhatRuntimeEnvironment } from 'hardhat/types';
import { DeployFunction } from 'hardhat-deploy/types';
import 'hardhat-deploy';
import path from 'path';
import { COMPONENT_TRAITS } from './data/prd-component-metadata';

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

  const nftSoulCompoenentName = 'BaseBellyComponent';
  const nftSoulCompoenentSymbol = 'BBC';
  const nftSoulContract = '0xACaC18886f7fC7e7FF07E567E203E1B109C342EC';
  const partId = 16;
  const equippableRefId = 1;
  const catalogAddress = '0x167b7a8fC0A2FCFf8b735419F3EdF2013d74E393';

  const NftSoulComponent = await deploy('NftSoulComponent', {
    from: deployer,
    args: [nftSoulCompoenentName, nftSoulCompoenentSymbol, nftSoulContract],
    log: true,
  });
  const dep = await hre.deployments.get('NftSoulComponent');
  console.log('solcInputHash:', dep.solcInputHash);
  console.log(
    `verify contract from json at path: deployments/${hre.network.name}/solcInputs/${yellow}${dep.solcInputHash}.json${reset}`,
  );

  log(
    `${cyan}NftSoulComponent ${reset} address: ${green}${NftSoulComponent.address}${reset} network: ${hre.network.name}`,
  );
  const NftSoulComponentFactory = await ethers.getContractFactory('NftSoulComponent');
  const componentContract = NftSoulComponentFactory.attach(NftSoulComponent.address);
  let success = false;
  try {
    console.log(
      `Setting up Valid Parent for: ${nftSoulCompoenentName} (Catalog Part ID: ${partId})`,
    );

    const tx = await componentContract.setValidParentForEquippableGroup(
      equippableRefId,
      nftSoulContract,
      partId,
    );

    await tx.wait(1);
    success = true;
  } catch (error: any) {
    console.error(
      `❌ Failed to set ValidParent for ${nftSoulCompoenentName} (Catalog PartID: ${partId}): ${
        error.reason || error.message
      }`,
    );
  }
  if (success) {
    console.log(
      `${green}${bold}Successfully set ValidParent for ${nftSoulCompoenentName}${reset}`,
    );
  }

  for (const uri of COMPONENT_TRAITS.BELLY) {
    console.log(`Adding asset entry for ${nftSoulCompoenentName} with URI: ${uri}`);
    let success = false; // Initialize a flag
    try {
      const tx = await componentContract.addEquippableAssetEntry(
        equippableRefId, // Note: Ensure this increments if your contract doesn't do it automatically
        catalogAddress,
        uri, // The individual metadata string
        [],
      );
      await tx.wait(1);

      success = true; //
    } catch (error: any) {
      console.error(
        `❌ Failed to AddEquippableAssetEntry for ${nftSoulCompoenentName}: ${
          error.reason || error.message
        }`,
      );
    }
    if (success) {
      console.log(
        `${green}${bold}AddEquippableAssetEntry for ${nftSoulCompoenentName} successfully${reset}`,
      );
    }
  }

  log(`✅ Deployment successful!`);
  log('----------------------------------------------------');
};

export default func;
func.id = 'deploy_nftSoulComponent';
func.tags = ['all', 'nftSoulComponent'];

// TODO : add part 16  for belly component in catalog
// TODO : add addEquippableAssetEntry in nftSoul for component slot 16
// TODO : manange contributor in nftSoulMintFacade for this component
