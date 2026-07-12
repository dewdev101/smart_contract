import { ethers } from 'hardhat';
import {
  NftLab,
  NftSoulCatalog,
  NftSoulCatalog__factory,
  NftLabV2,
} from '../typechain-types';
import {
  NftSoulAccessories,
  NewAccessories,
  setUp as setupAccessories,
  SetUpAccessories,
  SetUpCatalog,
} from './nft-soul/setup-nft-soul-accessory';
import { setUp as setUpNftSoul } from './nft-soul/setup-nft-soul';
import { COMPONENT_TRAITS as PRD_COMPONENT_TRAITS } from './data/prd-component-metadata';
import { BigNumber } from 'ethers';
import { METADATA_MAP } from './data/prd-nftsoul-metadata';
/*
this will
- deploy nft soul, catalog, components, minting facade, renderutils
- deploy accessories, nftlab
- add nft lab as nft soul contributer to allow transferable functionality
- add asset slot for accessory to allow accessory to be equiped on slot
*/
async function main() {
  console.log('Deploying smart simple equippable contract');
  const signerAddress = '0x2F0389dE3199027810D51eC68149def6814F5554';
  const nftStationAddress = '0x78c29c678361FF3029383346943A60ce47bb4c02';
  const [nftSoul, nftSoulCatalog, _, nftSoulRenderUtils, nftSoulMintingFacade] =
    await setUpNftSoul({
      nftSoulTokenName: 'NftSoulNonPRD',
      nftSoulTokenSymbol: 'ASNP',
      nftSoulCatalogSymbol: 'ASCNP',
      nftSoulCatalogType: 'JsonString',
      nftSoulComponentNameSuffix: 'NP',
      nftSoulComponentSymbolSuffix: 'NP',
      signerAddress: signerAddress,
      erc20TokenAddress: '0x6EE49a1969e360BD99EC5b04F1E54798d44b269E',
      priceInWei: BigNumber.from('100000000000000000000'),
      componentTraits: PRD_COMPONENT_TRAITS,
    });
  //
  const nftSoulAddress = nftSoul.address;
  const catalogAddress = nftSoulCatalog.address;
  const accessories = await NewAccessories('', '', nftSoul, nftSoulCatalog);
  await setUpAccessories(accessories, signerAddress, nftStationAddress, nftSoulAddress);
  await SetUpCatalog(nftSoulCatalog, accessories);
  let tx = await nftSoul.addEquippableAssetEntry(
    0,
    catalogAddress,
    'asset for accessories',
    [
      8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20, 21, 22, 23, 24, 25, 26, 27, 28, 29, 30, 31,
      32, 33, 34, 35, 36, 37, 38, 39, 40,
    ],
  );
  await tx.wait();
  const nftLab = await NewNftLab();
  console.log('nftlab address:', nftLab.address);
  tx = await nftSoul.manageContributor(nftLab.address, true);
  await tx.wait();
  console.log(`NftSoul contracts deployed to ${nftSoul.address}.`);
  console.log(`NftSoulCatalog contracts deployed to ${nftSoulCatalog.address}.`);
  console.log(`NftSoulRenderUtils contracts deployed to ${nftSoulRenderUtils.address}.`);
  console.log(`NftSoulMintingFacade contracts deployed to ${nftSoulMintingFacade.address}.`);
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

async function NewNftLab(): Promise<NftLabV2> {
  const nftLabFactory = await ethers.getContractFactory('NftLabV2');
  const nftLab: NftLabV2 = await nftLabFactory.deploy();
  await nftLab.deployed();
  console.log(`Nftlab deployed to ${nftLab.address}`);
  return nftLab;
}

main();
