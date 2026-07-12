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
import { catalog } from '../typechain-types/@rmrk-team/evm-contracts/contracts/RMRK';
/*
this will
- deploy nft soul, catalog, components, minting facade, renderutils
- deploy accessories, nftlab
- add nft lab as nft soul contributer to allow transferable functionality
- add asset slot for accessory to allow accessory to be equiped on slot
*/
const green = '\x1b[32m';
const yellow = '\x1b[33m';
const reset = '\x1b[0m';
const cyan = '\x1b[36m';
const bold = '\x1b[1m';
async function main() {
  console.log(`${cyan}${bold}Deploying smart simple equippable contract${reset}`);
  const contributors = [
    '0x506a675edd76dac9af65e50f3c8f5cc41af43763', // Admin
    // '0xffdd5cf30d1f56851ab13c33e1ebda7093feafe3',
    // '0xf159675c41856fc255c516435f13305a65dac2c9',
    // '0xf3bc505dcf74a8aef134ee19e592c56791bacad5',
  ];
  const signerAddress = '0x506a675edd76dac9af65e50f3c8f5cc41af43763';
  const nftStationAddress = '0x99e7177c6CD1660303ABD6fADda4FBFFd3213Cf4';
  const [nftSoul, nftSoulCatalog, _, nftSoulRenderUtils, nftSoulMintingFacade] =
    await setUpNftSoul({
      nftSoulTokenName: 'NFTSOUL',
      nftSoulTokenSymbol: 'AS',
      nftSoulCatalogSymbol: 'ASC',
      nftSoulCatalogType: 'JsonString',
      nftSoulComponentNameSuffix: '',
      nftSoulComponentSymbolSuffix: '',
      signerAddress: signerAddress,
      erc20TokenAddress: '0x270B4d6ad36ff1A4F8cE92DdC9a1e8AeF2360428',
      priceInWei: BigNumber.from('100000000000000000000'),
      componentTraits: PRD_COMPONENT_TRAITS,
    });
  //
  const nftSoulAddress = nftSoul.address;
  const catalogAddress = nftSoulCatalog.address;
  const accessories = await NewAccessories('', '', nftSoul, nftSoulCatalog);
  await setUpAccessories(
    accessories,
    signerAddress,
    nftStationAddress,
    nftSoulAddress,
    contributors,
  );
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
  // console.log('nftlab address:', nftLab.address);
  tx = await nftSoul.manageContributor(nftLab.address, true);
  await tx.wait();
  console.log(
    `${green}${bold}NftSoul${reset} contract deployed to ${yellow}${nftSoul.address}${reset}`,
  );
  console.log(
    `${green}${bold}NftSoulCatalog${reset} contract deployed to ${yellow}${nftSoulCatalog.address}${reset}`,
  );
  console.log(
    `${green}${bold}NftSoulRenderUtils${reset} contract deployed to ${yellow}${nftSoulRenderUtils.address}${reset}`,
  );
  console.log(
    `${green}${bold}NftSoulMintingFacade${reset} contract deployed to ${yellow}${nftSoulMintingFacade.address}${reset}`,
  );
  console.log(`${cyan}${bold}Setting up accessories${reset}`);
  console.log(
    `${green}${bold}Accessories aura${reset} contract deployed to ${yellow}${accessories.aura.address}${reset}`,
  );
  console.log(
    `${green}${bold}Accessories background${reset} contract deployed to ${yellow}${accessories.background.address}${reset}`,
  );
  console.log(
    `${green}${bold}Accessories backpack${reset} contract deployed to ${yellow}${accessories.backpack.address}${reset}`,
  );
  console.log(
    `${green}${bold}Accessories gadget${reset} contract deployed to ${yellow}${accessories.gadget.address}${reset}`,
  );
  console.log(
    `${green}${bold}Accessories glasses${reset} contract deployed to ${yellow}${accessories.glasses.address}${reset}`,
  );
  console.log(
    `${green}${bold}Accessories hat${reset} contract deployed to ${yellow}${accessories.hat.address}${reset}`,
  );
  console.log(
    `${green}${bold}Accessories necklace ${reset} contract deployed to ${yellow}${accessories.necklace.address}${reset}`,
  );
  console.log(
    `${green}${bold}Accessories suit ${reset} contract deployed to  ${yellow}${accessories.suit.address}${reset}`,
  );
  console.log(
    `${green}${bold}Accessories tattoo${reset} contract deployed to ${yellow}${accessories.tattoo.address}${reset}`,
  );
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
  contributors: string[],
): Promise<void> {
  type NftSoulAccessories = typeof accessories;
  const keys = Object.keys(accessories);
  for (const k of keys) {
    console.log(`${cyan}Setting up accessory of${reset}`, `${green}${bold}${k}${reset}`);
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
    for (const contributor of contributors) {
      tx = await accessory.manageContributor(contributor, true);
      await tx.wait();
      console.log(`contributor:${contributor} added as contributor`);
    }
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
    console.log('verify section');
    const isSignerContributor = await accessory.isContributor(signerAddress);
    const isStationContributor = await accessory.isContributor(stationAddress);
    if (isSignerContributor == false) {
      throw new Error('signer is not contributor');
    }
    if (isStationContributor == false) {
      throw new Error('station is not contributor');
    }
    console.log(`signer:${signerAddress} is contributor: ${isSignerContributor}`);
    console.log(`station:${stationAddress} is contributor: ${isStationContributor}`);
    for (const contributor of contributors) {
      const isContributor = await accessory.isContributor(contributor);
      console.log(`contributor:${contributor} is contributor: ${isContributor}`);
      if (isContributor == false) {
        throw new Error(`${contributor} is not contributor`);
      }
    }
    // const metadataLength = metadata_uris.length;
    // const latestMetadataFromConst = metadata_uris[metadataLength - 1];
    // const latestMetadataFromSC = await accessory['getAssetMetadata(uint64)'](metadataLength);
    // console.log(`metadata from const: ${latestMetadataFromConst}`);
    // console.log(`metadata from SC: ${latestMetadataFromSC}`);
    // if (latestMetadataFromConst != latestMetadataFromSC) {
    //   throw new Error('metadata mismatch');
    // }
  }
}

async function NewNftLab(): Promise<NftLabV2> {
  const nftLabFactory = await ethers.getContractFactory('NftLabV2');
  const nftLab: NftLabV2 = await nftLabFactory.deploy();
  await nftLab.deployed();
  console.log(
    `${green}${bold}Nftlab${reset} contract deployed to ${yellow}${nftLab.address}${reset}`,
  );
  return nftLab;
}

main();
