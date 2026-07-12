import { ethers } from 'hardhat';
import { NftSoul, NftSoulCatalog, NftSoulAccessoryV2, NftLab } from '../../typechain-types';

export interface NftSoulAccessories {
  aura: NftSoulAccessoryV2;
  gadget: NftSoulAccessoryV2;
  suit: NftSoulAccessoryV2;
  necklace: NftSoulAccessoryV2;
  glasses: NftSoulAccessoryV2;
  hat: NftSoulAccessoryV2;
  tattoo: NftSoulAccessoryV2;
  backpack: NftSoulAccessoryV2;
  background: NftSoulAccessoryV2;
}

interface SetUpArgs {
  nftSoul: NftSoul;
  nftSoulCatalog: NftSoulCatalog;
  nftSoulAccessoryNameSuffix: string;
  nftSoulAccessorySymbolSuffix: string;
}

export async function setUp(args: SetUpArgs): Promise<[NftSoulAccessories, NftLab]> {
  const nftSoul = args.nftSoul;
  const nftSoulCatalog = args.nftSoulCatalog;
  const nftLab = await NewNftLab();
  const nftSoulAccessories = await NewAccessories(
    args.nftSoulAccessoryNameSuffix,
    args.nftSoulAccessorySymbolSuffix,
    nftSoul,
    nftSoulCatalog,
  );
  await SetUpCatalog(nftSoulCatalog, nftSoulAccessories);
  await SetUpNftSoul(nftSoul, nftSoulCatalog.address, nftLab.address);
  await SetUpAccessories(nftSoulAccessories, nftSoulCatalog, nftSoul);
  return [nftSoulAccessories, nftLab];
}

export async function NewNftSoulAccessory(
  accessoryName: string,
  accessorySymbol: string,
  nftSoulAddress: string,
  catalogAddress: string,
  partId: number,
): Promise<NftSoulAccessoryV2> {
  const nftSoulComponentFactory = await ethers.getContractFactory('NftSoulAccessoryV2');
  const nftSoulComponent: NftSoulAccessoryV2 = await nftSoulComponentFactory.deploy(
    accessoryName,
    accessorySymbol,
    nftSoulAddress,
    catalogAddress,
    partId,
  );
  await nftSoulComponent.deployed();
  console.log(`Deployed accessory: ${accessoryName} to ${nftSoulComponent.address}`);
  return nftSoulComponent;
}

export async function NewNftLab(): Promise<NftLab> {
  const nftLabFactory = await ethers.getContractFactory('NftLab');
  const nftLab: NftLab = await nftLabFactory.deploy();
  await nftLab.deployed();
  return nftLab;
}

export async function SetUpCatalog(
  nftSoulCatalog: NftSoulCatalog,
  accessories: NftSoulAccessories,
): Promise<void> {
  console.log('Setting up Catalog');
  const tx = await nftSoulCatalog.addPartList([
    {
      partId: 8,
      part: {
        itemType: 1,
        z: 8,
        equippable: [accessories.aura.address],
        metadataURI: `aura slot metadata`,
      },
    },
    {
      partId: 9,
      part: {
        itemType: 1,
        z: 9,
        equippable: [accessories.gadget.address],
        metadataURI: `gadget slot metadata`,
      },
    },
    {
      partId: 10,
      part: {
        itemType: 1,
        z: 13,
        equippable: [accessories.suit.address],
        metadataURI: `suit slot metadata`,
      },
    },
    {
      partId: 11,
      part: {
        itemType: 1,
        z: 10,
        equippable: [accessories.necklace.address],
        metadataURI: `necklace slot metadata`,
      },
    },
    {
      partId: 12,
      part: {
        itemType: 1,
        z: 11,
        equippable: [accessories.glasses.address],
        metadataURI: `glasses slot metadata`,
      },
    },
    {
      partId: 13,
      part: {
        itemType: 1,
        z: 12,
        equippable: [accessories.hat.address],
        metadataURI: `hat slot metadata`,
      },
    },
    {
      partId: 14,
      part: {
        itemType: 1,
        z: 7,
        equippable: [accessories.tattoo.address],
        metadataURI: `tattoo slot metadata`,
      },
    },
    {
      partId: 15,
      part: {
        itemType: 1,
        z: 1,
        equippable: [accessories.backpack.address],
        metadataURI: `backpack slot metadata`,
      },
    },
    {
      partId: 16,
      part: {
        itemType: 1,
        z: 0,
        equippable: [accessories.background.address],
        metadataURI: `background slot metadata`,
      },
    },
  ]);
  await tx.wait();
  console.log('Catalog is set');
}

export async function SetUpAccessories(
  nftSoulAccessories: NftSoulAccessories,
  nftSoulCatalog: NftSoulCatalog,
  nftSoul: NftSoul,
): Promise<void> {
  await setUpNftSoulAccessory(
    nftSoulAccessories.aura,
    nftSoulCatalog.address,
    nftSoul.address,
    8,
  );
  await setUpNftSoulAccessory(
    nftSoulAccessories.gadget,
    nftSoulCatalog.address,
    nftSoul.address,
    9,
  );
  await setUpNftSoulAccessory(
    nftSoulAccessories.suit,
    nftSoulCatalog.address,
    nftSoul.address,
    10,
  );
  await setUpNftSoulAccessory(
    nftSoulAccessories.necklace,
    nftSoulCatalog.address,
    nftSoul.address,
    11,
  );
  await setUpNftSoulAccessory(
    nftSoulAccessories.glasses,
    nftSoulCatalog.address,
    nftSoul.address,
    12,
  );
  await setUpNftSoulAccessory(
    nftSoulAccessories.hat,
    nftSoulCatalog.address,
    nftSoul.address,
    13,
  );
  await setUpNftSoulAccessory(
    nftSoulAccessories.tattoo,
    nftSoulCatalog.address,
    nftSoul.address,
    14,
  );
  await setUpNftSoulAccessory(
    nftSoulAccessories.backpack,
    nftSoulCatalog.address,
    nftSoul.address,
    15,
  );
  await setUpNftSoulAccessory(
    nftSoulAccessories.background,
    nftSoulCatalog.address,
    nftSoul.address,
    16,
  );
}

export async function NewAccessories(
  nameSuffix: string,
  symbolSuffix: string,
  nftSoul: NftSoul,
  nftSoulCatalog: NftSoulCatalog,
): Promise<NftSoulAccessories> {
  const aura = await NewNftSoulAccessory(
    `AuraAccessory${nameSuffix}`,
    `AA${symbolSuffix}`,
    nftSoul.address,
    nftSoulCatalog.address,
    8,
  );
  const gadget = await NewNftSoulAccessory(
    `GadgetAccessory${nameSuffix}`,
    `GA${symbolSuffix}`,
    nftSoul.address,
    nftSoulCatalog.address,
    9,
  );
  const suit = await NewNftSoulAccessory(
    `SuitAccessory${nameSuffix}`,
    `SA${symbolSuffix}`,
    nftSoul.address,
    nftSoulCatalog.address,
    10,
  );
  const necklace = await NewNftSoulAccessory(
    `NecklaceAccessory${nameSuffix}`,
    `NA${symbolSuffix}`,
    nftSoul.address,
    nftSoulCatalog.address,
    11,
  );
  const glasses = await NewNftSoulAccessory(
    `GlassesAccessory${nameSuffix}`,
    `GA${symbolSuffix}`,
    nftSoul.address,
    nftSoulCatalog.address,
    12,
  );
  const hat = await NewNftSoulAccessory(
    `HatAccessory${nameSuffix}`,
    `HA${symbolSuffix}`,
    nftSoul.address,
    nftSoulCatalog.address,
    13,
  );
  const tattoo = await NewNftSoulAccessory(
    `TattooAccessory${nameSuffix}`,
    `TA${symbolSuffix}`,
    nftSoul.address,
    nftSoulCatalog.address,
    14,
  );
  const backpack = await NewNftSoulAccessory(
    `BackpackAccessory${nameSuffix}`,
    `BA${symbolSuffix}`,
    nftSoul.address,
    nftSoulCatalog.address,
    15,
  );
  const background = await NewNftSoulAccessory(
    `BackgroundAccessory${nameSuffix}`,
    `BA${symbolSuffix}`,
    nftSoul.address,
    nftSoulCatalog.address,
    16,
  );
  const nftSoulAccessories: NftSoulAccessories = {
    aura: aura,
    gadget: gadget,
    suit: suit,
    necklace: necklace,
    glasses: glasses,
    hat: hat,
    tattoo: tattoo,
    backpack: backpack,
    background: background,
  };
  return nftSoulAccessories;
}

export async function NewAccessoriesV2(
  nameSuffix: string,
  symbolSuffix: string,
  nftSoulAddress: string,
  nftSoulCatalogAddress: string,
): Promise<NftSoulAccessories> {
  const aura = await NewNftSoulAccessory(
    `AuraAccessory${nameSuffix}`,
    `AA${symbolSuffix}`,
    nftSoulAddress,
    nftSoulCatalogAddress,
    8,
  );
  const gadget = await NewNftSoulAccessory(
    `GadgetAccessory${nameSuffix}`,
    `GA${symbolSuffix}`,
    nftSoulAddress,
    nftSoulCatalogAddress,
    9,
  );
  const suit = await NewNftSoulAccessory(
    `SuitAccessory${nameSuffix}`,
    `SA${symbolSuffix}`,
    nftSoulAddress,
    nftSoulCatalogAddress,
    10,
  );
  const necklace = await NewNftSoulAccessory(
    `NecklaceAccessory${nameSuffix}`,
    `NA${symbolSuffix}`,
    nftSoulAddress,
    nftSoulCatalogAddress,
    11,
  );
  const glasses = await NewNftSoulAccessory(
    `GlassesAccessory${nameSuffix}`,
    `GL${symbolSuffix}`,
    nftSoulAddress,
    nftSoulCatalogAddress,
    12,
  );
  const hat = await NewNftSoulAccessory(
    `HatAccessory${nameSuffix}`,
    `HA${symbolSuffix}`,
    nftSoulAddress,
    nftSoulCatalogAddress,
    13,
  );
  const tattoo = await NewNftSoulAccessory(
    `TattooAccessory${nameSuffix}`,
    `TA${symbolSuffix}`,
    nftSoulAddress,
    nftSoulCatalogAddress,
    14,
  );
  const backpack = await NewNftSoulAccessory(
    `BackpackAccessory${nameSuffix}`,
    `BA${symbolSuffix}`,
    nftSoulAddress,
    nftSoulCatalogAddress,
    15,
  );
  const background = await NewNftSoulAccessory(
    `BackgroundAccessory${nameSuffix}`,
    `BA${symbolSuffix}`,
    nftSoulAddress,
    nftSoulCatalogAddress,
    16,
  );
  const nftSoulAccessories: NftSoulAccessories = {
    aura: aura,
    gadget: gadget,
    suit: suit,
    necklace: necklace,
    glasses: glasses,
    hat: hat,
    tattoo: tattoo,
    backpack: backpack,
    background: background,
  };
  return nftSoulAccessories;
}

export async function SetUpNftSoul(
  nftSoul: NftSoul,
  nftSoulCatalogAddress: string,
  nftSoulMintingFacadeAddress: string,
): Promise<void> {
  console.log('Setting up NftSoul');
  console.log('Adding NftSoul asset');
  let tx = await nftSoul.addEquippableAssetEntry(
    0,
    nftSoulCatalogAddress,
    'accessories slot',
    [
      8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20, 21, 22, 23, 24, 25, 26, 27, 28, 29, 30, 31,
      32, 33, 34, 35, 36, 37, 38, 39, 40,
    ],
  );

  await tx.wait();
  console.log('Added NftSoul asset');
  console.log('Adding NftSoulMintingFacade to contributor');
  tx = await nftSoul.manageContributor(nftSoulMintingFacadeAddress, true);
  await tx.wait();
  console.log('Added NftSoulMintingFacade to contributor');
  console.log('NftSoul is set');
}

export async function setUpNftSoulAccessory(
  nftSoulAccessory: NftSoulAccessoryV2,
  nftSoulCatalogAddress: string,
  nftSoulAddress: string,
  slotPartId: number,
): Promise<void> {
  const name = await nftSoulAccessory.name();
  console.log(`Setting up NftSoulAccessory on ${name}`);
  const equippableRefId = 1;
  //   console.log('Adding NftSoulAccessory asset');
  //   const metadataUris = [
  //     `{json metadata of slotPartId: ${slotPartId} variant 1}`,
  //     `{json metadata of slotPartId: ${slotPartId} variant 2}`,
  //   ];
  //   for (const metadataUri of metadataUris) {
  //     const tx = await nftSoulAccessory['addEquippableAssetEntry(uint64,address,string,uint64[])'](
  //       equippableRefId,
  //       nftSoulCatalogAddress,
  //       metadataUri,
  //       [],
  //     );
  //     await tx.wait();
  //   }
  console.log('Added NftSoulAccessory asset');
  console.log('Setting up ValidParentForEquippableGroup');
  const tx = await nftSoulAccessory.setValidParentForEquippableGroup(
    equippableRefId,
    nftSoulAddress,
    slotPartId,
  );
  await tx.wait();
  console.log('ValidParentForEquippableGroup is set');
  console.log('NftSoulComponent is set');
}
