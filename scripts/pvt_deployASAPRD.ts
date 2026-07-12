import { ethers } from 'hardhat';
import {
  NftSoulAccessories,
  NewAccessoriesV2,
  setUpNftSoulAccessory,
} from './nft-soul/setup-nft-soul-accessory';
import { METADATA_MAP } from './data/prd-nftsoul-metadata';
import { NftSoul__factory } from '../typechain-types';
import { soulbound } from '../typechain-types/@rmrk-team/evm-contracts/contracts/RMRK/extension';
/*
this will
-- deploy accessories
-- and set only 
*/
async function main() {
  console.log('Deploying smart simple equippable contract');
  const signerAddress = '0xffdd5cf30d1f56851ab13c33e1ebda7093feafe3';
  const nftStationAddress = '0x447E9D8A954AFd836780c3d12303aD6C94543613';
  const nftSoulAddress = '0xf1aa8620844525F36547B7B811C5da4575bD51a0';
  const nftSoulCatalogAddress = '0x5793E30D9b17C6f9e07E0e3774E87bede853F357';

  try {
    const accessories = await NewAccessoriesV2('', '', nftSoulAddress, nftSoulCatalogAddress);
    await setUpAccessories(accessories, signerAddress, nftStationAddress, nftSoulAddress);
    const [signer] = await ethers.getSigners();
    const nftSoul = NftSoul__factory.connect(nftSoulAddress, signer);
    const totalSupply = await nftSoul.totalSupply();
    const newSlotPartId = totalSupply.add(1);

    let catalogtx;
    try {
      // addPart: ensure you're contributor of catalog
      const catalog = await ethers.getContractAt('NftSoulCatalog', nftSoulCatalogAddress);
      catalogtx = await catalog.addPart({
        partId: newSlotPartId,
        part: {
          itemType: 1,
          z: 8,
          equippable: [accessories.aura.address],
          metadataURI: `aura slot metadata`,
        },
      });
      await catalogtx.wait();
    } catch (error) {
      console.log('Fail add catalog part: ', error);
    }

    try {
      await setUpNftSoulAccessory(
        accessories.aura,
        nftSoulCatalogAddress,
        nftSoulAddress,
        newSlotPartId.toNumber(),
      );
      //   addEquippableAssetEntry: ensure you're contributor pf nftSoul
      const tx = await nftSoul.addEquippableAssetEntry(
        0,
        nftSoulCatalogAddress,
        'asset for accessories',
        [
          8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20, 21, 22, 23, 24, 25, 26, 27, 28, 29, 30,
          31, 32, 33, 34, 35, 36, 37, 38, 39, 40,
        ],
      );
      await tx.wait();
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
  signerAddress: string,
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
    console.log('accessory.getDefaultNftSoulPartId: ', partId);
    const name = await accessory.name();
    console.log(`attempt to setup ${name} at address: ${accessory.address}`);
    const metadata_uris = METADATA_MAP[k as keyof NftSoulAccessories];
    if (metadata_uris.length == 0) {
      continue;
    }
    let tx = await accessory.bulkAddEquipableAssetEntries(metadata_uris);
    await tx.wait();
    tx = await accessory.manageContributor(signerAddress, true);
    await tx.wait();
    console.log(`signer:${signerAddress} added as contributor`);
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
