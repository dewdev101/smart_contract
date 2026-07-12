import { ethers } from 'hardhat';
import {
  NftSoulAccessories,
  NewAccessoriesV2,
  setUpNftSoulAccessory,
  SetUpCatalog,
} from './nft-soul/setup-nft-soul-accessory';
import { METADATA_MAP } from './data/prd-nftsoul-metadata';
import { NftSoul__factory } from '../typechain-types';
/*
this will
-- deploy accessories
-- and set only 
*/
async function main() {
  console.log('Deploying smart simple equippable contract');
  const signerAddress = '0xbBE0c470803578F9c919fd022B5985b8d1bab882';
  const nftStationAddress = '0x78c29c678361FF3029383346943A60ce47bb4c02';
  const nftSoulAddress = '0x71926087fbC08E9Be3c77B7356c1143B1C478AB1';
  const nftSoulCatalogAddress = '0x1FFBbB3709E46FaC4888D645C7Ef4fF0e3A40c2c';

  try {
    const accessories = await NewAccessoriesV2(
      '-PVT',
      '-PVT',
      nftSoulAddress,
      nftSoulCatalogAddress,
    );
    await setUpAccessories(accessories, signerAddress, nftStationAddress, nftSoulAddress);

    try {
      await setUpNftSoulAccessory(accessories.aura, nftSoulCatalogAddress, nftSoulAddress, 8);
    } catch (error) {
      console.log('Fail setUpNftSoulAccessory: ', error);
    }

    console.log('Setting up accessories');
    console.log(`accessories.aura deployed to ${accessories.aura.address}`);
    console.log(`accessories.background deployed to ${accessories.background.address}`);
    console.log(`accessories.backpack deployed to ${accessories.backpack.address}`);
    console.log(`accessories.gadget deployed to ${accessories.gadget.address}`);
    console.log(`accessories.glasses deployed to ${accessories.glasses.address}`);
    console.log(`accessories.hat deployed to ${accessories.hat.address}`);
    console.log(`accessories.necklace deployed to ${accessories.necklace.address}`);
    console.log(`accessories.suit deployed to ${accessories.suit.address}`);
    console.log(`accessories.tattoo. deployed to ${accessories.tattoo.address}`);

    const deploymentInfo = {
      network: await ethers.provider.getNetwork(),
      deployer: signerAddress,
      contracts: {
        accessories: {
          aura: accessories.aura.address,
          background: accessories.background.address,
          backpack: accessories.backpack.address,
          gadget: accessories.gadget.address,
          glasses: accessories.glasses.address,
          hat: accessories.hat.address,
          necklace: accessories.necklace.address,
          suit: accessories.suit.address,
          tattoo: accessories.tattoo.address,
        },
      },
    };

    console.log('\n📝 Deployment info:');
    console.log(JSON.stringify(deploymentInfo, null, 2));
    // once mint and claimed, check if it canbe equipped with canTokenBeEquippedWithAssetIntoSlot
  } catch (error) {
    console.error('❌ Deployment failed:', error);
    throw error;
  }
}
/*
accessory must
- add signer as contributer due to allow to modify or upgrade accessory (ex: addEquippableAssetEntry when creating accessory)
- add nft station as contributer due to allow minting accessory
- be added to catalog as a part with given partId and z value
- set valid parent for equippable group
*/
async function setUpAccessories(
  accessories: NftSoulAccessories,
  contributor: string,
  stationAddress: string,
  nftSoulAddress: string,
): Promise<void> {
  type NftSoulAccessories = typeof accessories;
  const keys = Object.keys(accessories);
  for (const k of keys) {
    console.log('Setting up accessory of ', k);
    const defaultEquippableGroupId = 1;
    const accessory = accessories[k as keyof NftSoulAccessories];
    const partId = await accessory.getDefaultNftSoulPartId();
    const name = await accessory.name();
    console.log(`attempt to setup ${name} at address: ${accessory.address}`);
    const metadata_uris = METADATA_MAP[k as keyof NftSoulAccessories];
    if (metadata_uris.length == 0) {
      continue;
    }
    let tx = await accessory.bulkAddEquipableAssetEntries(metadata_uris);
    await tx.wait();
    tx = await accessory.manageContributor(contributor, true);
    await tx.wait();
    console.log(`signer:${contributor} added as contributor`);
    tx = await accessory.manageContributor(stationAddress, true);
    await tx.wait();
    console.log(`station:${stationAddress} added as contributor`);
    tx = await accessory.setValidParentForEquippableGroup(
      defaultEquippableGroupId,
      nftSoulAddress,
      partId,
    );
    await tx.wait();
    console.log(`valid parent set at ${name} with address: ${accessory.address}`);
  }
}

main();

// Steps after deploy accessory
// 1. For each deployed accessory contract: add platformWalletAddress as a contributor
// Go to -> ethGatwayClient config and get NETWORK_ACCOUNTS of that index to get "platformWalletAddress"
// PS. index can be found at admin-service (walletID)
// const accessory = await ethers.getContractAt('AccessoryContract', accessoryAddress);
// await accessory.manageContributor(platformWalletAddress, true);

// 2.1 Check "getDefaultNftSoulPartId" (at Accessory contract)
// must get have value of correct slotPartId
// 2.2 Else "setDefaultNftSoulPartId" (at Accessory contract) with the desire slotPartId (must not same as existing)

// 3.  "addPart" at Catalog contract
// For instance, [17,[1,8,[0x9caB2EEB32DC78e5B4CA1f60B366824Ce7642E6D],aura slot metadata]]

// 4. For detect claimed event
// Kustomize event-service (for detect claim events)
// Add new address to ERC721_CONTRACT_ADDRESS  with one the above <AURA_ADDRESS>
