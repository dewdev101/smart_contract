import { HardhatRuntimeEnvironment } from 'hardhat/types';
import { DeployFunction } from 'hardhat-deploy/types';
import 'hardhat-deploy';
import { Contract } from 'ethers';
// Import the specific type for better safety and IntelliSense
import { NftSoulAccessoryV2 } from '../typechain-types';

// --- FIX: Define missing variables ---
// NOTE: REPLACE THESE WITH YOUR ACTUAL CONFIGURATION VALUES
const equippableRefId = 1;
const nftSoulAddress = '0x64A435A6A00dE5F69b3761E6D468d5be10291C2a'; // This seems to be the same as 'nftSoul' in args, but kept separate for clarity in the equippable function.
// const slotPartId = 2;

const func: DeployFunction = async function (hre: HardhatRuntimeEnvironment) {
  const { deployer } = await hre.getNamedAccounts();
  const { deploy, log } = hre.deployments;
  const { ethers } = hre; // Get ethers object for interaction

  const green = '\x1b[32m';
  const yellow = '\x1b[33m';
  const reset = '\x1b[0m';
  const cyan = '\x1b[36m';
  const bold = '\x1b[1m';

  log(`\n${bold}📦 Deploying the contracts with the account: ${yellow}${deployer}${reset}`);
  log('Account Balance:', (await ethers.provider.getBalance(deployer)).toString());
  log('----------------------------------------------------');

  const asaName = 'GadgetAccessory';
  const asaSymbol = 'GA';
  // Use the defined constant for the main contract constructor
  // const nftSoulForConstructor = '0xf1aa8620844525F36547B7B811C5da4575bD51a0'; // non-prod
  const catalogAddress = '0xf7Fc30dEd9eC5Bf5FFa4B85b29d6eaCe1FfE2b2C'; // non-prod
  const defaultNftSoulPartId_ = 26;
  const nftStation = '0x99e7177c6CD1660303ABD6fADda4FBFFd3213Cf4';
  // const gashaponv2 = ``

  // --- 1. DEPLOYMENT ---
  const nftSoulAccessoryDeployment = await deploy('NftSoulAccessoryV2', {
    from: deployer,
    args: [
      asaName,
      asaSymbol,
      nftSoulAddress, // Contract argument
      catalogAddress,
      defaultNftSoulPartId_,
    ],
    log: true,
  });

  const dep = nftSoulAccessoryDeployment; // Use the returned object

  log(
    `${cyan}Nft soul accessory  ${reset} address: ${green}${dep.address}${reset} network: ${hre.network.name}`,
  );
  console.log('solcInputHash:', dep.solcInputHash);
  console.log(
    `verify contract from json at path: deployments/${hre.network.name}/solcInputs/${yellow}${dep.solcInputHash}.json${reset}`,
  );

  log('----------------------------------------------------');

  // --- 2. CONTRACT INTERACTION (Setup) ---

  // FIX: Get a working contract instance from the deployed address
  // Use the typechain type for better safety
  const nftSoulAccessory: NftSoulAccessoryV2 = (await ethers.getContractAt(
    'NftSoulAccessoryV2',
    dep.address,
  )) as NftSoulAccessoryV2;

  console.log(`Setting up NftSoulAccessory on ${asaName}`);
  console.log('Added NftSoulAccessory asset');
  console.log('Setting up ValidParentForEquippableGroup...');

  // FIX: Call the transaction method on the retrieved contract instance
  let tx = await nftSoulAccessory.setValidParentForEquippableGroup(
    equippableRefId,
    nftSoulAddress,
    defaultNftSoulPartId_,
  );

  log(`Waiting for transaction ${tx.hash}...`);
  await tx.wait();

  console.log(`${green}ValidParentForEquippableGroup is set${reset}`);

  const metadataURIs = [
    'https://asterdemosa.blob.core.windows.net/main/metadata/accessory/2/0',
    'https://asterdemosa.blob.core.windows.net/main/metadata/accessory/6/0',
  ];
  tx = await nftSoulAccessory.bulkAddEquipableAssetEntries(metadataURIs);
  log(`Waiting for transaction ${tx.hash}...`);

  console.log(`${green}Metadata is set${reset}`);
  await tx.wait();

  tx = await nftSoulAccessory.manageContributor(nftStation, true);
  log(`Waiting for transaction ${tx.hash}...`);

  console.log(`${green}Grand nft station to be contributor successfully${reset}`);
  await tx.wait();

  // Note : must be owner or contributor of catalog contract
  const catalog = await ethers.getContractAt('NftSoulCatalog', catalogAddress);

  const isAuthorize = await catalog.isContributor(deployer);

  if (isAuthorize) {
    const parts = [
      {
        partId: defaultNftSoulPartId_,
        part: {
          itemType: 1, //
          z: 9, // look for value in devSheet
          equippable: [dep.address],
          metadataURI: 'gadget slot metadata',
        },
      },
      // Add more parts as needed
    ];

    log(`${cyan}Interacting with Catalog at:${reset} ${catalogAddress}`);

    // Get the Catalog contract instance
    // Note: Ensure you have the 'ICatalog' or 'Catalog' artifact/ABI in your project

    log('Adding parts to Catalog...');
    const catalogTx = await catalog.addPartList(parts);

    log(`Waiting for Catalog transaction ${catalogTx.hash}...`);
    await catalogTx.wait();

    log(`${green}Parts added to Catalog successfully!${reset}`);
  }

  log(`\n✅ Deployment and Setup successful!`);
  log('----------------------------------------------------');
};

export default func;
func.id = 'deploy_asa';
func.tags = ['all', 'asa'];
