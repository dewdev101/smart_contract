const nftSoulFaceComponentSuffix = '';
const nftSoulFaceComponentSymbol = '';
const nftSoulEyeComponentSuffix = '';
const nftSoulEyeComponentSymbol = '';
const nftSoulBubbleComponentSuffix = '';
const nftSoulBubbleComponentSymbol = '';
const nftSoulBodyComponentSuffix = '';
const nftSoulBodyComponentSymbol = '';
const nftSoulBellyComponentSuffix = '';
const nftSoulBellyComponentSymbol = '';
const nftSoulAntennaComponentSuffix = '';
const nftSoulAntennaComponentSymbol = '';
const componentFaceDefaultNftSoulPartId = 1;
const componentEyesDefaultNftSoulPartId = 2;
const componentBubbleDefaultNftSoulPartId = 3;
const componentBodyDefaultNftSoulPartId = 4;
const componentBellyDefaultNftSoulPartId = 5;
const componentAntennaDefaultNftSoulPartId = 6;
const asaAuraName = 'AuraAccessory';
const asaAuraSymbol = 'AA';
const asaAuraDefaultNftSoulPartId_ = 7;
const asaGadgetName = 'GadgetAccessory';
const asaGadgetSymbol = 'GA';
const asaGadgetDefaultNftSoulPartId_ = 8;
const asaSuitName = 'SuitAccessory';
const asaSuitSymbol = 'SA';
const asaSuitDefaultNftSoulPartId_ = 9;
const asaNecklaceName = 'NecklaceAccessory';
const asaNecklaceSymbol = 'NA';
const asaNecklaceDefaultNftSoulPartId_ = 10;
const asaGlassesName = 'GlassesAccessory';
const asaGlassesSymbol = 'GS';
const asaGlassesDefaultNftSoulPartId_ = 11;
const asaHatName = 'HatAccessory';
const asaHatSymbol = 'HA';
const asaHatDefaultNftSoulPartId_ = 12;
const asaTattooName = 'TattooAccessory';
const asaTattooSymbol = 'TA';
const asaTattooDefaultNftSoulPartId_ = 13;
const asaBackpackName = 'BackpackAccessory';
const asaBackpackSymbol = 'BA';
const asaBackpackDefaultNftSoulPartId_ = 14;
const asaBackgroundName = 'BackgroundAccessory';
const asaBackgroundSymbol = 'BG';
const asaBackgroundDefaultNftSoulPartId_ = 15;

// NON-PRD
const tokenNameNonPrd = 'WISESIGHT';
const tokenSymbolNonPrd = 'WISE';
const nftSoulTokenNameNonPrd = 'NftSoul';
const nftSoulTokenSymbolNonPrd = 'AS';
const nftStationNameNonPrd = 'NftStationV2';
const nftStationVersionNonPrd = '2.0.0';
const catalogSymbolNonPrd = 'ASC';
const catalogtype = 'JsonString';
const rewardItemRedeemerNameNonPrd = 'RewardItemRedeemerV3';
const rewardItemRedeemerversionNonPrd = '1.0.3';
const gashaponv2NameNonPrd = 'GashaponV2';
const gashaponv2VersoinNonPrd = '1.0.2';
// PRD
const tokenNamePrd = 'WISESIGHT';
const tokenSymbolPrd = 'WISE';
const nftSoulTokenNamePrd = 'NFTSOUL';
const nftSoulTokenSymbolPrd = 'AS';
const nftStationNamePrd = 'NftStationV2';
const nftStationVersionPrd = '2.0.0';
const catalogSymbolPrd = 'ASC';
const rewardItemRedeemerNamePrd = 'RewardItemRedeemerV3';
const rewardItemRedeemerversionPrd = '1.0.3';
const gashaponv2NamePrd = 'GashaponV2';
const gashaponv2VersoinPrd = '1.0.2';

export const SIGNER_ADDRESS_NON_PRD = '0x506a675edd76dac9af65e50f3c8f5cc41af43763';
export const SIGNER_ADDRESS_PRD = '0x506a675edd76dac9af65e50f3c8f5cc41af43763';
export const ADMIN_ROLE = '0xa49807205ce4d355092ef5a8a18f56e8913cf4a201fbe287825b095693c21775';
export const nftSoulMintingFacadePricePerMintInWei = '100000000000000000000';

export interface gashaponv2 {
  name: string;
  version: string;
}
export const GASAHPONV2_NON_PRD: gashaponv2 = {
  name: gashaponv2NameNonPrd,
  version: gashaponv2VersoinNonPrd,
};

export const GASAHPONV2_PRD: gashaponv2 = {
  name: gashaponv2NamePrd,
  version: gashaponv2VersoinPrd,
};

export interface rewardItemRedeemer {
  name: string;
  version: string;
}
export const REWARDITEMREDEEMER_NON_PRD: rewardItemRedeemer = {
  name: rewardItemRedeemerNameNonPrd,
  version: rewardItemRedeemerversionNonPrd,
};

export const REWARDITEMREDEEMER_PRD: rewardItemRedeemer = {
  name: rewardItemRedeemerNamePrd,
  version: rewardItemRedeemerversionPrd,
};
export interface catalog {
  symbol: string;
  type: string;
}
export const CATALOG_NON_PRD: catalog = {
  symbol: catalogSymbolNonPrd,
  type: catalogtype,
};

export const CATALOG_PRD: catalog = {
  symbol: catalogSymbolPrd,
  type: catalogtype,
};
export interface nftStation {
  name: string;
  version: string;
}
export const NFT_STATION_NON_PRD: nftStation = {
  name: nftStationNameNonPrd,
  version: nftStationVersionNonPrd,
};

export const NFT_STATION_PRD: nftStation = {
  name: nftStationNamePrd,
  version: nftStationVersionPrd,
};

export interface token {
  tokenName: string;
  tokenSymbol: string;
}
export const TOKEN_NON_PRD: token = {
  tokenName: tokenNameNonPrd,
  tokenSymbol: tokenSymbolNonPrd,
};

export const TOKEN_PRD: token = {
  tokenName: tokenNamePrd,
  tokenSymbol: tokenSymbolPrd,
};

export interface nftSoul {
  nftSoulTokenName: string;
  nftSoulTokenSymbol: string;
}
export const NFT_SOUL_NON_PRD: nftSoul = {
  nftSoulTokenName: nftSoulTokenNameNonPrd,
  nftSoulTokenSymbol: nftSoulTokenSymbolNonPrd,
};
export const NFT_SOUL_PRD: nftSoul = {
  nftSoulTokenName: nftSoulTokenNamePrd,
  nftSoulTokenSymbol: nftSoulTokenSymbolPrd,
};
export interface ComponentPartId {
  face: number;
  eyes: number;
  bubble: number;
  body: number;
  belly: number;
  antenna: number;
}

export const COMPONENT_PART_ID: ComponentPartId = {
  face: componentFaceDefaultNftSoulPartId,
  eyes: componentEyesDefaultNftSoulPartId,
  bubble: componentBubbleDefaultNftSoulPartId,
  body: componentBodyDefaultNftSoulPartId,
  belly: componentBellyDefaultNftSoulPartId,
  antenna: componentAntennaDefaultNftSoulPartId,
};

export interface AccessoryPartId {
  aura: number;
  gadget: number;
  suit: number;
  necklace: number;
  glasses: number;
  hat: number;
  tattoo: number;
  backpack: number;
  background: number;
}

export const ACCESSORY_PART_ID: AccessoryPartId = {
  aura: asaAuraDefaultNftSoulPartId_,
  gadget: asaGadgetDefaultNftSoulPartId_,
  suit: asaSuitDefaultNftSoulPartId_,
  necklace: asaNecklaceDefaultNftSoulPartId_,
  glasses: asaGlassesDefaultNftSoulPartId_,
  hat: asaHatDefaultNftSoulPartId_,
  tattoo: asaTattooDefaultNftSoulPartId_,
  backpack: asaBackpackDefaultNftSoulPartId_,
  background: asaBackgroundDefaultNftSoulPartId_,
};

export interface ComponentConfig {
  key: string;
  name: string;
  symPre: string;
  suffix: string;
  sym: string;
  partId: number;
}
export interface AccesoryConfig {
  name: string;
  symbol: string;
  nftSoulDefaultPartId: number;
}

export const COMPONENTS_CONFIG: ComponentConfig[] = [
  {
    key: 'face',
    name: 'BaseFaceComponent',
    symPre: 'BFC',
    suffix: nftSoulFaceComponentSuffix,
    sym: nftSoulFaceComponentSymbol,
    partId: componentFaceDefaultNftSoulPartId,
  },
  {
    key: 'eyes',
    name: 'BaseEyesComponent',
    symPre: 'BEC',
    suffix: nftSoulEyeComponentSuffix,
    sym: nftSoulEyeComponentSymbol,
    partId: componentEyesDefaultNftSoulPartId,
  },
  {
    key: 'bubble',
    name: 'BaseBubbleComponent',
    symPre: 'BBC',
    suffix: nftSoulBubbleComponentSuffix,
    sym: nftSoulBubbleComponentSymbol,
    partId: componentBubbleDefaultNftSoulPartId,
  },
  {
    key: 'body',
    name: 'BaseBodyComponent',
    symPre: 'BBC',
    suffix: nftSoulBodyComponentSuffix,
    sym: nftSoulBodyComponentSymbol,
    partId: componentBodyDefaultNftSoulPartId,
  },
  {
    key: 'belly',
    name: 'BaseBellyComponent',
    symPre: 'BBC',
    suffix: nftSoulBellyComponentSuffix,
    sym: nftSoulBellyComponentSymbol,
    partId: componentBellyDefaultNftSoulPartId,
  },
  {
    key: 'antenna',
    name: 'BaseAntennaComponent',
    symPre: 'BAC',
    suffix: nftSoulAntennaComponentSuffix,
    sym: nftSoulAntennaComponentSymbol,
    partId: componentAntennaDefaultNftSoulPartId,
  },
];

export const ACCESSORY_CONFIG: AccesoryConfig[] = [
  {
    name: asaAuraName,
    symbol: asaAuraSymbol,
    nftSoulDefaultPartId: asaAuraDefaultNftSoulPartId_,
  },
  {
    name: asaGadgetName,
    symbol: asaGadgetSymbol,
    nftSoulDefaultPartId: asaGadgetDefaultNftSoulPartId_,
  },
  {
    name: asaSuitName,
    symbol: asaSuitSymbol,
    nftSoulDefaultPartId: asaSuitDefaultNftSoulPartId_,
  },
  {
    name: asaNecklaceName,
    symbol: asaNecklaceSymbol,
    nftSoulDefaultPartId: asaNecklaceDefaultNftSoulPartId_,
  },
  {
    name: asaGlassesName,
    symbol: asaGlassesSymbol,
    nftSoulDefaultPartId: asaGlassesDefaultNftSoulPartId_,
  },
  {
    name: asaHatName,
    symbol: asaHatSymbol,
    nftSoulDefaultPartId: asaHatDefaultNftSoulPartId_,
  },
  {
    name: asaTattooName,
    symbol: asaTattooSymbol,
    nftSoulDefaultPartId: asaTattooDefaultNftSoulPartId_,
  },
  {
    name: asaBackpackName,
    symbol: asaBackpackSymbol,
    nftSoulDefaultPartId: asaBackpackDefaultNftSoulPartId_,
  },
  {
    name: asaBackgroundName,
    symbol: asaBackgroundSymbol,
    nftSoulDefaultPartId: asaBackgroundDefaultNftSoulPartId_,
  },
];
