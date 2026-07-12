import { ethers } from 'hardhat';
import {
  NftSoul,
  NftSoulCatalog,
  NftSoulComponent,
  NftSoulMintingFacade,
  NftSoulRenderUtils,
} from '../../typechain-types';
import { COMPONENT_TRAITS } from './constant';
import { BigNumber } from 'ethers';

interface NftSoulComponents {
  nftSoulFaceComponent: NftSoulComponent;
  nftSoulEyesComponent: NftSoulComponent;
  nftSoulBubbleComponent: NftSoulComponent;
  nftSoulBodyComponent: NftSoulComponent;
  nftSoulBellyComponent: NftSoulComponent;
  nftSoulAntennaComponent: NftSoulComponent;
}

interface SetUpArgs {
  nftSoulTokenName: string;
  nftSoulTokenSymbol: string;
  nftSoulCatalogSymbol: string;
  nftSoulCatalogType: string;
  nftSoulComponentNameSuffix: string;
  nftSoulComponentSymbolSuffix: string;
  signerAddress: string;
  erc20TokenAddress: string;
  priceInWei: BigNumber;
}

export async function setUp(
  args: SetUpArgs,
): Promise<
  [NftSoul, NftSoulCatalog, NftSoulComponents, NftSoulRenderUtils, NftSoulMintingFacade]
> {
  const nftSoul = await NewNftSoul(args.nftSoulTokenName, args.nftSoulTokenSymbol);
  const nftSoulCatalog = await NewNftSoulCatalog(
    args.nftSoulCatalogSymbol,
    args.nftSoulCatalogType,
  );
  const nftSoulFaceComponent = await NewNftSoulComponent(
    `BaseFaceComponent ${args.nftSoulComponentNameSuffix}`,
    `BFC${args.nftSoulComponentSymbolSuffix}`,
    nftSoul.address,
  );
  const nftSoulEyesComponent = await NewNftSoulComponent(
    `BaseEyesComponent ${args.nftSoulComponentNameSuffix}`,
    `BEC${args.nftSoulComponentSymbolSuffix}`,
    nftSoul.address,
  );
  const nftSoulBubbleComponent = await NewNftSoulComponent(
    `BaseBubbleComponent ${args.nftSoulComponentNameSuffix}`,
    `BBC${args.nftSoulComponentSymbolSuffix}`,
    nftSoul.address,
  );
  const nftSoulBodyComponent = await NewNftSoulComponent(
    `BaseBodyComponent ${args.nftSoulComponentNameSuffix}`,
    `BBC${args.nftSoulComponentSymbolSuffix}`,
    nftSoul.address,
  );
  const nftSoulBellyComponent = await NewNftSoulComponent(
    `BaseBellyComponent${args.nftSoulComponentNameSuffix}`,
    `BBC${args.nftSoulComponentSymbolSuffix}`,
    nftSoul.address,
  );
  const nftSoulAntennaComponent = await NewNftSoulComponent(
    `BaseAntennaComponent${args.nftSoulComponentNameSuffix}`,
    `BAC${args.nftSoulComponentSymbolSuffix}`,
    nftSoul.address,
  );
  const nftSoulComponents: NftSoulComponents = {
    nftSoulFaceComponent,
    nftSoulEyesComponent,
    nftSoulBubbleComponent,
    nftSoulBodyComponent,
    nftSoulBellyComponent,
    nftSoulAntennaComponent,
  };
  const nftSoulRenderUtils = await NewNftSoulRenderUtils();
  const nftSoulMintingFacade = await NewNftSoulMintingFacade(
    nftSoul.address,
    nftSoulComponents,
    args.erc20TokenAddress,
    args.priceInWei,
    args.signerAddress,
  );
  await setUpCatalog(nftSoulCatalog, nftSoulComponents);
  await setUpNftSoul(nftSoul, nftSoulCatalog.address, nftSoulMintingFacade.address);
  await setUpNftSoulComponent(
    nftSoulFaceComponent,
    nftSoulCatalog.address,
    nftSoulMintingFacade.address,
    nftSoul.address,
    COMPONENT_TRAITS.FACE,
    1,
  );
  await setUpNftSoulComponent(
    nftSoulEyesComponent,
    nftSoulCatalog.address,
    nftSoulMintingFacade.address,
    nftSoul.address,
    COMPONENT_TRAITS.EYES,
    2,
  );
  await setUpNftSoulComponent(
    nftSoulBubbleComponent,
    nftSoulCatalog.address,
    nftSoulMintingFacade.address,
    nftSoul.address,
    COMPONENT_TRAITS.BUBBLE,
    3,
  );

  await setUpNftSoulComponent(
    nftSoulBodyComponent,
    nftSoulCatalog.address,
    nftSoulMintingFacade.address,
    nftSoul.address,
    COMPONENT_TRAITS.BODY,
    4,
  );

  await setUpNftSoulComponent(
    nftSoulBellyComponent,
    nftSoulCatalog.address,
    nftSoulMintingFacade.address,
    nftSoul.address,
    COMPONENT_TRAITS.BELLY,
    5,
  );

  await setUpNftSoulComponent(
    nftSoulAntennaComponent,
    nftSoulCatalog.address,
    nftSoulMintingFacade.address,
    nftSoul.address,
    COMPONENT_TRAITS.ANTENNA,
    6,
  );
  return [
    nftSoul,
    nftSoulCatalog,
    nftSoulComponents,
    nftSoulRenderUtils,
    nftSoulMintingFacade,
  ];
}

async function NewNftSoul(tokenName: string, tokenSymbol: string): Promise<NftSoul> {
  const nftSoulFactory = await ethers.getContractFactory('NftSoul');
  const nftSoul: NftSoul = await nftSoulFactory.deploy(tokenName, tokenSymbol);
  await nftSoul.deployed();
  return nftSoul;
}
async function NewNftSoulCatalog(name: string, type: string): Promise<NftSoulCatalog> {
  const nftSoulCatalogFactory = await ethers.getContractFactory('NftSoulCatalog');
  const nftSoulCatalog: NftSoulCatalog = await nftSoulCatalogFactory.deploy(name, type);
  await nftSoulCatalog.deployed();
  return nftSoulCatalog;
}

async function NewNftSoulComponent(
  componentName: string,
  componentSymbol: string,
  nftSoulAddress: string,
): Promise<NftSoulComponent> {
  const nftSoulComponentFactory = await ethers.getContractFactory('NftSoulComponent');
  const nftSoulComponent: NftSoulComponent = await nftSoulComponentFactory.deploy(
    componentName,
    componentSymbol,
    nftSoulAddress,
  );
  await nftSoulComponent.deployed();
  return nftSoulComponent;
}

async function NewNftSoulRenderUtils(): Promise<NftSoulRenderUtils> {
  const nftSoulRenderUtilstFactory = await ethers.getContractFactory('NftSoulRenderUtils');
  const nftSoulRenderUtils: NftSoulRenderUtils = await nftSoulRenderUtilstFactory.deploy();
  await nftSoulRenderUtils.deployed();
  return nftSoulRenderUtils;
}

async function NewNftSoulMintingFacade(
  nftSoulAddress: string,
  nftSoulComponents: NftSoulComponents,
  nftToken: string,
  pricePerMintInWei: BigNumber,
  adminSigner: string,
): Promise<NftSoulMintingFacade> {
  const nftSoulMintingFacadeFactory = await ethers.getContractFactory('NftSoulMintingFacade');
  const nftSoulMintingFacade: NftSoulMintingFacade = await nftSoulMintingFacadeFactory.deploy(
    {
      nftSoul_: nftSoulAddress,
      nftToken_: nftToken,
      adminSigner_: adminSigner,
      pricePerMintInWei_: pricePerMintInWei,
      nftSoulFace_: nftSoulComponents.nftSoulFaceComponent.address,
      nftSoulEyes_: nftSoulComponents.nftSoulEyesComponent.address,
      nftSoulBubble_: nftSoulComponents.nftSoulBubbleComponent.address,
      nftSoulBody_: nftSoulComponents.nftSoulBodyComponent.address,
      nftSoulBelly_: nftSoulComponents.nftSoulBellyComponent.address,
      nftSoulAntenna_: nftSoulComponents.nftSoulAntennaComponent.address,
    },
  );
  await nftSoulMintingFacade.deployed();
  return nftSoulMintingFacade;
}

// "ANTENNA", "BODY", "STOMACH", "SLIME", "FACE", "EYES"
async function setUpCatalog(
  nftSoulCatalog: NftSoulCatalog,
  nftSoulComponents: NftSoulComponents,
): Promise<void> {
  console.log('Setting up Catalog');
  const tx = await nftSoulCatalog.addPartList([
    {
      partId: 1,
      part: {
        itemType: 1,
        z: 5,
        equippable: [nftSoulComponents.nftSoulFaceComponent.address],
        metadataURI: `{"trait_type": "FACE", "value": "default", "image":"https://aster-asset-nonprd.arisetech.dev/main/nft-generator/components/v1/face/000.png"}`,
      },
    },
    {
      partId: 2,
      part: {
        itemType: 1,
        z: 6,
        equippable: [nftSoulComponents.nftSoulEyesComponent.address],
        metadataURI: `{"trait_type": "EYES", "value": "default", "image":"https://aster-asset-nonprd.arisetech.dev/main/nft-generator/components/v1/eyes/000.png"}`,
      },
    },
    {
      partId: 3,
      part: {
        itemType: 1,
        z: 4,
        equippable: [nftSoulComponents.nftSoulBubbleComponent.address],
        metadataURI: `{"trait_type": "BUBBLE", "value": "default", "image":"https://aster-asset-nonprd.arisetech.dev/main/nft-generator/components/v1/bubble/000.png"}`,
      },
    },
    {
      partId: 4,
      part: {
        itemType: 1,
        z: 2,
        equippable: [nftSoulComponents.nftSoulBodyComponent.address],
        metadataURI: `{"trait_type": "BODY", "value": "default", "image":"https://aster-asset-nonprd.arisetech.dev/main/nft-generator/components/v1/body/000.png"}`,
      },
    },
    {
      partId: 5,
      part: {
        itemType: 1,
        z: 3,
        equippable: [nftSoulComponents.nftSoulBellyComponent.address],
        metadataURI: `{"trait_type": "BELLY", "value": "default", "image":"https://aster-asset-nonprd.arisetech.dev/main/nft-generator/components/v1/belly/000.png"}`,
      },
    },
    {
      partId: 6,
      part: {
        itemType: 1,
        z: 1,
        equippable: [nftSoulComponents.nftSoulAntennaComponent.address],
        metadataURI: `{"trait_type": "ANTENNA", "value": "default", "image":"https://aster-asset-nonprd.arisetech.dev/main/nft-generator/components/v1/antenna/000.png"}`,
      },
    },
    {
      partId: 7,
      part: {
        itemType: 1,
        z: 0,
        equippable: [],
        metadataURI: `{"trait_type": "BACKGROUND", "value": "default", "image":"https://storage.googleapis.com/aster_asset_sit/main/nft-generator/components/v1/background/000.png"}`,
      },
    },
  ]);
  await tx.wait();
  console.log('Catalog is set');
}
async function setUpNftSoul(
  nftSoul: NftSoul,
  nftSoulCatalogAddress: string,
  nftSoulMintingFacadeAddress: string,
): Promise<void> {
  console.log('Setting up NftSoul');
  console.log('Adding NftSoul asset');
  let tx = await nftSoul.addEquippableAssetEntry(
    0,
    nftSoulCatalogAddress,
    'metadata',
    [1, 2, 3, 4, 5, 6, 7],
  );
  await tx.wait();
  console.log('Added NftSoul asset');
  console.log('Adding NftSoulMintingFacade to contributor');
  tx = await nftSoul.manageContributor(nftSoulMintingFacadeAddress, true);
  await tx.wait();
  console.log('Added NftSoulMintingFacade to contributor');
  console.log('NftSoul is set');
}

async function setUpNftSoulComponent(
  nftSoulComponent: NftSoulComponent,
  nftSoulCatalogAddress: string,
  nftSoulMintingFacadeAddress: string,
  nftSoulAddress: string,
  metadataUris: string[],
  slotPartId: number,
): Promise<void> {
  console.log('Setting up NftSoulComponent');
  console.log('Adding NftSoulComponent asset');
  const equippableRefId = 1;
  for (const metadataUri of metadataUris) {
    const tx = await nftSoulComponent.addEquippableAssetEntry(
      equippableRefId,
      nftSoulCatalogAddress,
      metadataUri,
      [],
    );
    await tx.wait();
  }
  console.log('Added NftSoulComponent asset');
  console.log('Setting up ValidParentForEquippableGroup');
  let tx = await nftSoulComponent.setValidParentForEquippableGroup(
    equippableRefId,
    nftSoulAddress,
    slotPartId,
  );
  await tx.wait();
  console.log('ValidParentForEquippableGroup is set');
  console.log('Adding NftSoulMintingFacade to contributor');
  tx = await nftSoulComponent.manageContributor(nftSoulMintingFacadeAddress, true);
  await tx.wait();
  console.log('Added NftSoulMintingFacade to contributor');
  console.log('NftSoulComponent is set');
}
