import { HardhatRuntimeEnvironment } from 'hardhat/types';
import { DeployFunction } from 'hardhat-deploy/types';
import 'hardhat-deploy';
import { COMPONENT_TRAITS } from './data/non-prd-component-metadata';
import { Deployment } from 'hardhat-deploy/types';
import { ACCESSORY_TRAITS } from './data/non-prd-asa-metadata';
import {
  COMPONENTS_CONFIG,
  ACCESSORY_CONFIG,
  COMPONENT_PART_ID,
  ACCESSORY_PART_ID,
  TOKEN_NON_PRD,
  NFT_SOUL_NON_PRD,
  NFT_STATION_NON_PRD,
  SIGNER_ADDRESS_NON_PRD,
  CATALOG_NON_PRD,
  REWARDITEMREDEEMER_NON_PRD,
  nftSoulMintingFacadePricePerMintInWei,
  GASAHPONV2_NON_PRD,
  ADMIN_ROLE,
} from './config';
import { logTokenInfo, logVerificationPath } from './util';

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

  const tokenName = TOKEN_NON_PRD.tokenName;
  const tokenSymbol = TOKEN_NON_PRD.tokenSymbol;
  const nftSoulTokenName = NFT_SOUL_NON_PRD.nftSoulTokenName;
  const nftSoulTokenSymbol = NFT_SOUL_NON_PRD.nftSoulTokenSymbol;
  const nftStationName = NFT_STATION_NON_PRD.name;
  const nftStationVersion = NFT_STATION_NON_PRD.version;
  const signerAddress = SIGNER_ADDRESS_NON_PRD;
  const catalogSymbol = CATALOG_NON_PRD.symbol;
  const catalogtype = CATALOG_NON_PRD.type;
  const rewardItemRedeemerName = REWARDITEMREDEEMER_NON_PRD.name;
  const rewardItemRedeemerversion = REWARDITEMREDEEMER_NON_PRD.version;
  const gashaponv2Name = GASAHPONV2_NON_PRD.name;
  const gashaponv2Versoin = GASAHPONV2_NON_PRD.version;
  const gashaponv2TicketPrice = hre.ethers.utils.parseEther('50');
  const OWNER = deployer;
  let deployNo = 1;

  // ---------- DEPLOY CONTRACTS ----------------------------------
  // ------------------------------------------------------------
  // 1. deploy token
  console.log(`${yellow}${bold}${deployNo}. Deploy Nft token${reset}`);
  const nftToken = await deploy('NftToken', {
    from: deployer,
    args: [tokenName, tokenSymbol],
    log: true,
  });
  deployNo += 1;

  // 2. deploy airdrop
  console.log(`${yellow}${bold}${deployNo}. Deploy airdrop${reset}`);
  const airdrop = await deploy('Airdrop', {
    from: deployer,
    args: [],
    log: true,
  });
  deployNo += 1;

  // 3. deploy airdrop
  console.log(`${yellow}${bold}${deployNo}. Deploy reward${reset}`);
  let treasury = deployer;
  const rewarder = deployer;
  const reward = await deploy('Reward', {
    from: deployer,
    args: [nftToken.address, treasury, rewarder],
    log: true,
  });
  deployNo += 1;

  // 4. deploy reward item redeemer
  console.log(`${yellow}${bold}${deployNo}. Deploy reward item redeemer ${reset}`);
  const signer = deployer;
  const token = nftToken.address;
  treasury = deployer; // admin : (wallet C)
  const rewardItemRedeemer = await deploy('RewardItemRedeemerV3', {
    from: deployer,
    args: [rewardItemRedeemerName, rewardItemRedeemerversion, signer, token, treasury],
    log: true,
  });
  deployNo += 1;

  // 5. deploy nft station
  console.log(`${yellow}${bold}${deployNo}. Deploy nft station${reset}`);
  const nftStation = await deploy('NftStationV2', {
    from: deployer,
    args: [nftStationName, nftStationVersion, signerAddress],
    log: true,
  });
  deployNo += 1;
  // 6. deploy nft soul
  console.log(`${yellow}${bold}${deployNo}. Deploy nft soul${reset}`);
  const nftSoul = await deploy('NftSoul', {
    from: deployer,
    args: [nftSoulTokenName, nftSoulTokenSymbol],
    log: true,
  });
  deployNo += 1;
  // 7. deploy nft lab v2
  console.log(`${yellow}${bold}${deployNo}. Deploy nft lab v2${reset}`);
  const nftLabV2 = await deploy('NftLabV2', {
    from: deployer,
    args: [],
    log: true,
  });
  deployNo += 1;
  // 8. deploy catalog
  console.log(`${yellow}${bold}${deployNo}. Deploy catalog${reset}`);
  const catalog = await deploy('NftSoulCatalog', {
    from: deployer,
    args: [catalogSymbol, catalogtype],
    log: true,
  });
  deployNo += 1;

  // 9. deploy component  + add asset entry
  console.log(`${yellow}${bold}${deployNo}. Deploy component  + add asset entry${reset}`);
  // Note: componenets : 1.face , 2.eye , 3.bubble , 4.body , 5.belly and 6.attenna
  const NftSoulComponent = await ethers.getContractFactory('NftSoulComponent');
  const equippableRefId = 1;

  const nftComponents: Record<string, Deployment> = {};
  for (const comp of COMPONENTS_CONFIG) {
    console.log(`Deploy ${comp.key} component contract`);
    nftComponents[comp.key] = await deploy('NftSoulComponent', {
      from: deployer,
      args: [`${comp.name} ${comp.suffix}`, `${comp.symPre}${comp.sym}`, nftSoul.address],
      log: true,
    });

    // add asset entry
    const componentContract = NftSoulComponent.attach(nftComponents[comp.key].address);
    const traitKey = comp.key.toUpperCase() as keyof typeof COMPONENT_TRAITS;
    const metadatUri = COMPONENT_TRAITS[traitKey];
    console.log('metadatUri', metadatUri);

    for (const uri of metadatUri) {
      console.log(`Adding asset entry for ${comp.key} with URI: ${uri}`);
      let success = false; // Initialize a flag
      try {
        const tx = await componentContract.addEquippableAssetEntry(
          equippableRefId, // Note: Ensure this increments if your contract doesn't do it automatically
          catalog.address,
          uri, // The individual metadata string
          [],
        );
        await tx.wait(1);

        success = true; //
      } catch (error: any) {
        console.error(
          `❌ Failed to AddEquippableAssetEntry for ${comp.key}: ${error.reason || error.message}`,
        );
      }
      if (success) {
        console.log(`${green}${bold}AddEquippableAssetEntry for ${comp.key} successfully${reset}`);
      }
    }
  }
  deployNo += 1;

  // 10. deploy asa  + addEquippableAssetEntry
  console.log(`${yellow}${bold}${deployNo}. Deploy asa  + addEquippableAssetEntry${reset}`);
  // Note: accessory part : 1.aura, 2.gadget, 3. suit, 4. necklace, 5.glasses, 6.hat ,7.tattoo,
  const accessoryDep: Record<string, Deployment> = {};
  for (const comp of ACCESSORY_CONFIG) {
    accessoryDep[comp.name] = await deploy('NftSoulAccessoryV2', {
      from: deployer,
      args: [
        comp.name,
        comp.symbol,
        nftSoul.address,
        catalog.address,
        comp.nftSoulDefaultPartId,
      ],
      log: true,
    });
  }
  deployNo += 1;
  // 11. deploy render utils
  console.log(`${yellow}${bold}${deployNo}. Deploy render utils${reset}`);
  const nftSoulRenderUtils = await deploy('NftSoulRenderUtils', {
    from: deployer,
    args: [],
    log: true,
  });
  deployNo += 1;

  // 12. deploy nft soul minting facade
  console.log(`${yellow}${bold}${deployNo}. Deploy nft soul minting facade${reset}`);

  const constructorArgs = [
    nftSoul.address,
    nftToken.address,
    nftSoulMintingFacadePricePerMintInWei,
    nftComponents.face.address,
    nftComponents.eyes.address,
    nftComponents.bubble.address,
    nftComponents.body.address,
    nftComponents.belly.address,
    nftComponents.antenna.address,
    signerAddress,
  ];
  const nftSoulMintingFacade = await deploy('NftSoulMintingFacade', {
    from: deployer,
    args: [constructorArgs],
    log: true,
  });
  deployNo += 1;

  // 13. deploy GashaponV2
  console.log(`${yellow}${bold}${deployNo}. Deploy GashaponV2${reset}`);
  const gashapon = await deploy('GashaponV2', {
    from: deployer,
    args: [
      gashaponv2Name, // name
      gashaponv2Versoin, // version
      signerAddress, // signer  non prod
      nftToken.address, // token
      treasury, // treasury
      gashaponv2TicketPrice, // ticket price (50 eth)
      accessoryDep.HatAccessory.address, // asa hat contract
      accessoryDep.GadgetAccessory.address, // asa jackpot gadget contract
    ],
    log: true,
  });
  deployNo += 1;

  // Grant role to a specific address

  const gashapon2 = await ethers.getContractAt('GashaponV2', gashapon.address);

  const DEFAULT_ADMIN_ROLE = ethers.constants.HashZero; // 0x000...000

  const deployerHasAdmin = await gashapon2.hasRole(DEFAULT_ADMIN_ROLE, deployer);
  console.log('Deployer has admin role:', deployerHasAdmin);

  log(`Granting role ${ADMIN_ROLE} to ${OWNER}`);
  let tx = await gashapon2.grantRole(ADMIN_ROLE, OWNER);
  await tx.wait();
  log('Grand role admin to owner successfully!');
  log('----------------------------------------------------');

  // Grant role to a specific address

  // Note : asset id = id in asa contract
  // Note : item id = running no in gashapon_items
  const asaAssetIds = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 1]; //
  const itemIds = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13]; //

  const probabilities = [
    8325, 16650, 24975, 33300, 41625, 49950, 58275, 66600, 74925, 83250, 91575, 99900, 100000,
  ];
  // Note : jackpot id = running no in gashapon_items
  const jackpotId = 13;

  // for test jackpot // non prod
  // const probabilities = [
  //   4166, 8332, 12498, 16664, 20830, 24996, 29162, 33328, 37494, 41660, 45826,
  //   49992, 100000,
  // ];

  log(
    `Set asa asset id : ${asaAssetIds} \nProbability : ${probabilities} \nItem id :${itemIds}\nSet jackpot id : ${jackpotId}`,
  );
  tx = await gashapon2.setASAAssetIdToRewardRate(asaAssetIds, itemIds, probabilities, jackpotId);
  await tx.wait();
  log(`${green}${bold}Set ASA AssetId To RewardRate successfully!${reset}`);
  log('----------------------------------------------------');

  // ---------- SET UP CATALOG ----------------------------------
  // ------------------------------------------------------------
  //  14. add part slot for component (addPartList) (1-6)
  console.log(
    `${yellow}${bold}${deployNo}. Add part slot for component (addPartList) (1-6)${reset}`,
  );
  log(`${bold}Set up catalog${reset}`);
  const nftSoulCatalogFactory = await ethers.getContractFactory('NftSoulCatalog');
  const nftSoulCatalog = nftSoulCatalogFactory.attach(catalog.address);
  let successComponentCatalog = false;
  try {
    console.log('Setting up Catalog for component');
    const tx = await nftSoulCatalog.addPartList([
      {
        partId: COMPONENT_PART_ID.face,
        part: {
          itemType: 1,
          z: 5,
          equippable: [nftComponents.face.address],
          metadataURI: `face slot`,
        },
      },
      {
        partId: COMPONENT_PART_ID.eyes,
        part: {
          itemType: 1,
          z: 6,
          equippable: [nftComponents.eyes.address],
          metadataURI: `eyes slot`,
        },
      },
      {
        partId: COMPONENT_PART_ID.bubble,
        part: {
          itemType: 1,
          z: 4,
          equippable: [nftComponents.bubble.address],
          metadataURI: `bubble slot`,
        },
      },
      {
        partId: COMPONENT_PART_ID.body,
        part: {
          itemType: 1,
          z: 2,
          equippable: [nftComponents.body.address],
          metadataURI: `body slot`,
        },
      },
      {
        partId: COMPONENT_PART_ID.belly,
        part: {
          itemType: 1,
          z: 3,
          equippable: [nftComponents.belly.address],
          metadataURI: `belly slot`,
        },
      },
      {
        partId: COMPONENT_PART_ID.antenna,
        part: {
          itemType: 1,
          z: 1,
          equippable: [nftComponents.antenna.address],
          metadataURI: `antenna slot`,
        },
      },
    ]);
    await tx.wait(1);
    console.log('Catalog is set');
    successComponentCatalog = true;
  } catch (error: any) {
    console.error(`❌ Failed to set Catalog for component: ${error.reason || error.message}`);
  }
  if (successComponentCatalog) {
    console.log(`${green}${bold}set Catalog for component successfully${reset}`);
  }
  deployNo += 1;

  // 15. add part slot for accessory (addPartList) (7-16)
  console.log(
    `${yellow}${bold}${deployNo}. Add part slot for accessory (addPartList) (7-16)${reset}`,
  );
  let successAsaCatalog = false;
  try {
    console.log('Setting up Catalog for accessory');
    const tx = await nftSoulCatalog.addPartList([
      {
        partId: ACCESSORY_PART_ID.aura,
        part: {
          itemType: 1,
          z: 8,
          equippable: [accessoryDep.AuraAccessory.address],
          metadataURI: `aura slot metadata`,
        },
      },
      {
        partId: ACCESSORY_PART_ID.gadget,
        part: {
          itemType: 1,
          z: 9,
          equippable: [accessoryDep.GadgetAccessory.address],
          metadataURI: `gadget slot metadata`,
        },
      },
      {
        partId: ACCESSORY_PART_ID.suit,
        part: {
          itemType: 1,
          z: 13,
          equippable: [accessoryDep.SuitAccessory.address],
          metadataURI: `suit slot metadata`,
        },
      },
      {
        partId: ACCESSORY_PART_ID.necklace,
        part: {
          itemType: 1,
          z: 10,
          equippable: [accessoryDep.NecklaceAccessory.address],
          metadataURI: `necklace slot metadata`,
        },
      },
      {
        partId: ACCESSORY_PART_ID.glasses,
        part: {
          itemType: 1,
          z: 11,
          equippable: [accessoryDep.GlassesAccessory.address],
          metadataURI: `glasses slot metadata`,
        },
      },
      {
        partId: ACCESSORY_PART_ID.hat,
        part: {
          itemType: 1,
          z: 12,
          equippable: [accessoryDep.HatAccessory.address],
          metadataURI: `hat slot metadata`,
        },
      },
      {
        partId: ACCESSORY_PART_ID.tattoo,
        part: {
          itemType: 1,
          z: 7,
          equippable: [accessoryDep.TattooAccessory.address],
          metadataURI: `tattoo slot metadata`,
        },
      },
      {
        partId: ACCESSORY_PART_ID.backpack,
        part: {
          itemType: 1,
          z: 1,
          equippable: [accessoryDep.BackpackAccessory.address],
          metadataURI: `backpack slot metadata`,
        },
      },
      {
        partId: ACCESSORY_PART_ID.background,
        part: {
          itemType: 1,
          z: 0,
          equippable: [accessoryDep.BackgroundAccessory.address],
          metadataURI: `background slot metadata`,
        },
      },
    ]);
    await tx.wait(1);
    successAsaCatalog = true;
  } catch (error: any) {
    console.error(`❌ Failed to set Catalog for accessory: ${error.reason || error.message}`);
  }
  if (successAsaCatalog) {
    console.log(`${green}${bold}set Catalog for accessory successfully${reset}`);
  }
  deployNo += 1;

  // ---------- SET UP NFT SOUL ----------------------------------
  // ------------------------------------------------------------
  // 16. add slot (addEquippableAssetEntry)  for component (1-6)
  console.log(
    `${yellow}${bold}${deployNo}. Add slot (addEquippableAssetEntry)  for component (1-6)${reset}`,
  );
  log(`${bold}Set up nft soul${reset}`);
  const nftSoulFactory = await ethers.getContractFactory('NftSoul');
  const nftSoul = nftSoulFactory.attach(nftSoul.address);
  console.log('Setting up AseterSoul for component');
  console.log('Adding NftSoul asset');
  let successComponentNftSoul = false;
  try {
    let tx = await nftSoul.addEquippableAssetEntry(
      0,
      catalog.address,
      'component slot',
      [1, 2, 3, 4, 5, 6],
    );
    await tx.wait(1);
    successComponentNftSoul = true;
  } catch (error: any) {
    console.error(`❌ Failed to set Nft soul for component: ${error.reason || error.message}`);
  }
  if (successComponentNftSoul) {
    console.log(`${green}${bold}set Nft soul for component slot successfully${reset}`);
  }
  deployNo += 1;
  // 17. add slot (addEquippableAssetEntry) for accessory (7-40)
  console.log(
    `${yellow}${bold}${deployNo}. Add slot (addEquippableAssetEntry) for accessory (7-40)${reset}`,
  );
  let successAsaNftSoul = false;
  try {
    let tx = await nftSoul.addEquippableAssetEntry(
      0,
      catalog.address,
      'accessories slot',
      [
        7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20, 21, 22, 23, 24, 25, 26, 27, 28, 29, 30,
        31, 32, 33, 34, 35, 36, 37, 38, 39, 40,
      ],
    );
    await tx.wait(1);
    successAsaNftSoul = true;
  } catch (error: any) {
    console.error(`❌ Failed to set Nft soul for accessory: ${error.reason || error.message}`);
  }
  if (successAsaNftSoul) {
    console.log(`${green}${bold}set Nft soul for accessory slot successfully${reset}`);
  }
  deployNo += 1;

  // ---------- SET UP COMPONENT -------------------------------
  // ------------------------------------------------------------

  // 18.  set ValidParentForEquippableGroup for component
  console.log(
    `${yellow}${bold}${deployNo}. Set ValidParentForEquippableGroup for component${reset}`,
  );
  // ---------- Set up setValidParentForEquippableGroup for component ---------------
  log(`${bold}Set up ValidParentForEquippableGroup for component(equippable)${reset}`);
  const componentContractFactory = await ethers.getContractFactory('NftSoulComponent');
  for (const comp of COMPONENTS_CONFIG) {
    const deployment = nftComponents[comp.key];

    if (!deployment) {
      console.error(`❌ No deployment found for ${comp.key}`);
      continue;
    }

    const componentContract = componentContractFactory.attach(deployment.address);

    let success = false;
    try {
      console.log(`Setting up Valid Parent for: ${comp.key} (Catalog Part ID: ${comp.partId})`);

      const tx = await componentContract.setValidParentForEquippableGroup(
        equippableRefId,
        nftSoul.address,
        comp.partId,
      );

      await tx.wait(1);
      success = true;
    } catch (error: any) {
      console.error(
        `❌ Failed to set ValidParent for ${comp.key} (Catalog PartID: ${comp.partId}): ${
          error.reason || error.message
        }`,
      );
    }

    if (success) {
      console.log(`${green}${bold}Successfully set ValidParent for ${comp.key}${reset}`);
    }
  }
  deployNo += 1;

  // ---------- SET UP ACCESSORY --------------------------------
  // ------------------------------------------------------------
  //  19. set ValidParentForEquippableGroup for asa
  console.log(`${yellow}${bold}${deployNo}. Set ValidParentForEquippableGroup for asa${reset}`);
  log(`${bold}Set up ValidParentForEquippableGroup for accessory(equippable)${reset}`);
  const accessoryContractFactory = await ethers.getContractFactory('NftSoulAccessoryV2');
  // ---------- Set up setValidParentForEquippableGroup for accessory ---------------
  for (const comp of ACCESSORY_CONFIG) {
    const deployment = accessoryDep[comp.name];
    if (!deployment) continue;

    const accessoryContract = accessoryContractFactory.attach(deployment.address);
    let success = false;
    const equippableRefId = 1;

    try {
      console.log(
        `Setting up Valid Parent for: ${comp.name} (Catalog Part ID: ${comp.nftSoulDefaultPartId})`,
      );

      const tx = await accessoryContract.setValidParentForEquippableGroup(
        equippableRefId,
        nftSoul.address,
        comp.nftSoulDefaultPartId,
      );

      await tx.wait(1);
      success = true;
    } catch (error: any) {
      console.error(
        `❌ Failed to set Valid Parent for ${comp.name}: ${error.reason || error.message}`,
      );
    }

    if (success) {
      console.log(`${green}${bold}Set up ValidParent for ${comp.name} successfully${reset}`);
    }
  }
  deployNo += 1;

  // ---------- SET UP CONTRIBUTOR --------------------------------
  // --------------------------------------------------------------

  // 20. Manage contributor in all asa for nft station
  log(`${bold}${yellow}${deployNo}. Manage contributor in all asa for nft station${reset}`);
  // ---------- Manage contributor asa for nft station ---------------
  for (const [key] of Object.entries(accessoryDep)) {
    const accessoryContractFactory = await ethers.getContractFactory('NftSoulAccessoryV2');
    const accessoryContract = accessoryContractFactory.attach(accessoryDep[key].address);
    let success = false;
    try {
      const tx = await accessoryContract.manageContributor(nftStation.address, true);
      await tx.wait(1);
      success = true;
    } catch (error: any) {
      console.error(
        `❌ Failed to Manage contributor ${key} to nft station v2: ${
          error.reason || error.message
        }`,
      );
    }
    if (success) {
      console.log(
        `${green}${bold}Manage contributor ${key} for nft station v2  successfully${reset}`,
      );
    }
  }
  deployNo += 1;

  // ---------- Manage contributor component for minting facade ---------------

  // 21. Manage contributor in nft soul for nft soul minting facade
  log(
    `${bold}${yellow}${deployNo}. Manage contributor in nft soul for nft soul minting facade${reset}`,
  );
  // ---------- Manage contributor nft soul for minting facade ---------------
  const NftSoulFactory = await ethers.getContractFactory('NftSoul');
  const nftSoulContract = NftSoulFactory.attach(nftSoul.address);
  let success = false;
  try {
    let tx = await nftSoulContract.manageContributor(
      nftSoulMintingFacade.address, // Note: Ensure this increments if your contract doesn't do it automatically
      true,
    );
    await tx.wait(1);
    success = true;
  } catch (error: any) {
    console.error(
      `❌ Failed to Manage contributor Nft soul for nftSoulMintingFacade: ${
        error.reason || error.message
      }`,
    );
  }
  if (success) {
    console.log(
      `${green}${bold}Manage contributor Nft soul to nftSoulMintingFacade  successfully${reset}`,
    );
  }
  deployNo += 1;

  // 22. manage contributor in nft soul for nftLab
  log(`${bold}${yellow}${deployNo}. Manage contributor in nft soul for nftLab${reset}`);
  let successNftLab = false;
  try {
    let tx = await nftSoulContract.manageContributor(nftLabV2.address, true);
    await tx.wait(1);
    successNftLab = true;
  } catch (error: any) {
    console.error(
      `❌ Failed to Manage contributor Nft soul for nft lab: ${error.reason || error.message}`,
    );
  }
  if (successNftLab) {
    console.log(`${green}${bold}Manage contributor Nft soul to nft lab successfully${reset}`);
  }
  deployNo += 1;

  // 23. manage contributor in component for nft soul minting facade
  log(
    `${bold}${yellow}${deployNo}. Manage contributor in component for nft soul minting facade${reset}`,
  );
  // manage contributor for component
  for (const [key] of Object.entries(nftComponents)) {
    let success = false;
    try {
      const componentContract = NftSoulComponent.attach(nftComponents[key].address);
      const tx = await componentContract.manageContributor(
        nftSoulMintingFacade.address, // Note: Ensure this increments if your contract doesn't do it automatically
        true,
      );
      await tx.wait(1);
      success = true;
    } catch (error: any) {
      console.error(
        `❌ Failed to Manage contributor Nft soul to nftSoulMintingFacade: ${
          error.reason || error.message
        }`,
      );
    }
    if (success) {
      console.log(
        `${green}${bold}Manage contributor ${key} for nftSoulMintingFacade  successfully${reset}`,
      );
    }
  }
  deployNo += 1;
  // 24. Manage contributor in hat accessory for gashaon v2
  log(`${bold}${yellow}${deployNo}. Manage contributor in hat accessory for gashaon v2${reset}`);
  const hatAsaFactory = await ethers.getContractFactory('NftSoulAccessoryV2');
  const hatAsaContract = hatAsaFactory.attach(accessoryDep.HatAccessory.address);
  let successGashaponv2Hat = false;
  try {
    let tx = await hatAsaContract.manageContributor(gashapon.address, true);
    await tx.wait(1);
    successGashaponv2Hat = true;
  } catch (error: any) {
    console.error(
      `❌ Failed to Manage contributor in hat accessory for gashaon v2: ${
        error.reason || error.message
      }`,
    );
  }
  if (successGashaponv2Hat) {
    console.log(
      `${green}${bold}Manage contributor in hat accessory for gashaon v2 successfully${reset}`,
    );
  }
  deployNo += 1;

  // 25. Manage contributor in gadget accessory for gashaon v2
  log(`${bold}${yellow}25. Manage contributor in gadget accessory for gashaon v2${reset}`);
  let successGashaponv2Gadget = false;
  const gadgetAsaFactory = await ethers.getContractFactory('NftSoulAccessoryV2');
  const gadgetAsaContract = gadgetAsaFactory.attach(accessoryDep.GadgetAccessory.address);
  try {
    let tx = await gadgetAsaContract.manageContributor(gashapon.address, true);
    await tx.wait(1);
    successGashaponv2Gadget = true;
  } catch (error: any) {
    console.error(
      `❌ Failed to Manage contributor in gadget accessory for gashaon v2: ${
        error.reason || error.message
      }`,
    );
  }
  if (successGashaponv2Gadget) {
    console.log(
      `${green}${bold}Manage contributor in gadget accessory for gashaon v2 successfully${reset}`,
    );
  }
  deployNo += 1;

  // 26. increase allowance for airdorp
  log(`${bold}${yellow}${deployNo}. increase allowance for airdorp${reset}`);
  let successAirdrop = false;
  try {
    const TokenComponent = await ethers.getContractFactory('NftToken');
    const TokencomponentContract = TokenComponent.attach(nftToken.address);
    const spender = airdrop.address;
    const allowanceToken = ethers.constants.MaxUint256;
    const tx = await TokencomponentContract.increaseAllowance(spender, allowanceToken);
    await tx.wait(1);
    successAirdrop = true;
  } catch (error: any) {
    console.error(`❌ Failed to increase allowance for airdorp : ${error.reason || error.message}`);
  }
  if (successAirdrop) {
    console.log(`${green}${bold}Increase allowance for airdrop  successfully${reset}`);
  }
  deployNo += 1;

  // 27. increase allowance for reward
  let successs = false;
  log(`${bold}${yellow}${deployNo}. increase allowance for reward${reset}`);
  try {
    // let success = false;
    const TokenComponent = await ethers.getContractFactory('NftToken');
    const TokencomponentContract = TokenComponent.attach(nftToken.address);
    const spender = reward.address;
    const allowanceToken = ethers.constants.MaxUint256;
    const tx = await TokencomponentContract.increaseAllowance(spender, allowanceToken);
    await tx.wait(1);
    successs = true;
  } catch (error: any) {
    console.error(`❌ Failed to increase allowance for reward : ${error.reason || error.message}`);
  }
  if (successs) {
    console.log(`${green}${bold}Increase allowance for reward  successfully${reset}`);
  }
  deployNo += 1;
  // 28. increase allowance for reward item redeemer
  log(`${bold}${yellow}28. increase allowance for reward item redeemer${reset}`);
  try {
    let success = false;
    const TokenComponent = await ethers.getContractFactory('NftToken');
    const TokencomponentContract = TokenComponent.attach(nftToken.address);
    const spender = rewardItemRedeemer.address;
    const allowanceToken = ethers.constants.MaxUint256;
    const tx = await TokencomponentContract.increaseAllowance(spender, allowanceToken);
    await tx.wait(1);
    success = true;
  } catch (error: any) {
    console.error(
      `❌ Failed to increase allowance for reward item redeemer : ${error.reason || error.message}`,
    );
  }
  if (success) {
    console.log(`${green}${bold}Increase allowance for reward item redeemer  successfully${reset}`);
  }

  // 29. Add 17 assets in asa
  log(`${bold}${yellow}${deployNo}. Add 17 assets in asa${reset}`);
  const accessoryHatContractFactory = await ethers.getContractFactory('NftSoulAccessoryV2');
  const accessoryHatContract = accessoryHatContractFactory.attach(
    accessoryDep.HatAccessory.address,
  );
  let asa1Success = false;
  try {
    const asset1 = ACCESSORY_TRAITS.ASSET_ID_1;
    const metataUri = asset1;
    const tx = await accessoryHatContract.bulkAddEquipableAssetEntries(metataUri);
    await tx.wait(1);
    asa1Success = true;
  } catch (error: any) {
    console.error(`❌ Failed to add asset 1 : ${error.reason || error.message}`);
  }
  if (asa1Success) {
    console.log(`${green}${bold}Add asset 1 successfully${reset}`);
  }

  const accessoryGadgetContractFactory = await ethers.getContractFactory('NftSoulAccessoryV2');
  const accessoryGadgetContract = accessoryGadgetContractFactory.attach(
    accessoryDep.GadgetAccessory.address,
  );
  let asa2Success = false;
  try {
    const asset2 = ACCESSORY_TRAITS.ASSET_ID_2;
    const metataUri = asset2;
    const tx = await accessoryGadgetContract.bulkAddEquipableAssetEntries(metataUri);
    await tx.wait(1);
    asa2Success = true;
  } catch (error: any) {
    console.error(`❌ Failed to add asset 2 : ${error.reason || error.message}`);
  }
  if (asa2Success) {
    console.log(`${green}${bold}Add asset 2 successfully${reset}`);
  }
  const accessoryAuraContractFactory = await ethers.getContractFactory('NftSoulAccessoryV2');
  const accessoryAuraContract = accessoryAuraContractFactory.attach(
    accessoryDep.AuraAccessory.address,
  );
  let asa3Success = false;
  try {
    const asset3 = ACCESSORY_TRAITS.ASSET_ID_3;
    const metataUri = asset3;
    const tx = await accessoryAuraContract.bulkAddEquipableAssetEntries(metataUri);
    await tx.wait(1);
    asa3Success = true;
  } catch (error: any) {
    console.error(`❌ Failed to add asset 3: ${error.reason || error.message}`);
  }
  if (asa3Success) {
    console.log(`${green}${bold}Add asset 3 successfully${reset}`);
  }

  const accessoryBackpackContractFactory = await ethers.getContractFactory('NftSoulAccessoryV2');
  const accessoryBackpackContract = accessoryBackpackContractFactory.attach(
    accessoryDep.BackpackAccessory.address,
  );
  let asa4Success = false;
  try {
    const asset4 = ACCESSORY_TRAITS.ASSET_ID_4;
    const metataUri = asset4;
    const tx = await accessoryBackpackContract.bulkAddEquipableAssetEntries(metataUri);
    await tx.wait(1);
    asa4Success = true;
  } catch (error: any) {
    console.error(`❌ Failed to add asset 4: ${error.reason || error.message}`);
  }
  if (asa4Success) {
    console.log(`${green}${bold}Add asset 4 successfully${reset}`);
  }

  const accessoryGlassesContractFactory = await ethers.getContractFactory('NftSoulAccessoryV2');
  const accessoryGlassesContract = accessoryGlassesContractFactory.attach(
    accessoryDep.GlassesAccessory.address,
  );
  let asa5Success = false;
  try {
    const asset5 = ACCESSORY_TRAITS.ASSET_ID_5;
    const metataUri = asset5;
    const tx = await accessoryGlassesContract.bulkAddEquipableAssetEntries(metataUri);
    await tx.wait(1);
    asa5Success = true;
  } catch (error: any) {
    console.error(`❌ Failed to add asset 5: ${error.reason || error.message}`);
  }
  if (asa5Success) {
    console.log(`${green}${bold}Add asset 5 successfully${reset}`);
  }

  let asa6Success = false;
  try {
    const asset6 = ACCESSORY_TRAITS.ASSET_ID_6;
    const metataUri = asset6;
    const tx = await accessoryGadgetContract.bulkAddEquipableAssetEntries(metataUri);
    await tx.wait(1);
    asa6Success = true;
  } catch (error: any) {
    console.error(`❌ Failed to add asset 6 : ${error.reason || error.message}`);
  }
  if (asa6Success) {
    console.log(`${green}${bold}Add asset 6 successfully${reset}`);
  }

  let asa7Success = false;
  try {
    const asset7 = ACCESSORY_TRAITS.ASSET_ID_7;
    const metataUri = asset7;
    const tx = await accessoryHatContract.bulkAddEquipableAssetEntries(metataUri);
    await tx.wait(1);
    asa7Success = true;
  } catch (error: any) {
    console.error(`❌ Failed to add asset 7 : ${error.reason || error.message}`);
  }
  if (asa7Success) {
    console.log(`${green}${bold}Add asset 7 successfully${reset}`);
  }

  const accessoryNecklaceContractFactory = await ethers.getContractFactory('NftSoulAccessoryV2');
  const accessoryNecklaceContract = accessoryNecklaceContractFactory.attach(
    accessoryDep.NecklaceAccessory.address,
  );
  let asa8Success = false;
  try {
    const asset8 = ACCESSORY_TRAITS.ASSET_ID_8;
    const metataUri = asset8;
    const tx = await accessoryNecklaceContract.bulkAddEquipableAssetEntries(metataUri);
    await tx.wait(1);
    asa8Success = true;
  } catch (error: any) {
    console.error(`❌ Failed to add asset 8 : ${error.reason || error.message}`);
  }
  if (asa8Success) {
    console.log(`${green}${bold}Add asset 8 successfully${reset}`);
  }

  const accessoryTattooContractFactory = await ethers.getContractFactory('NftSoulAccessoryV2');
  const accessoryTattooContract = accessoryTattooContractFactory.attach(
    accessoryDep.TattooAccessory.address,
  );
  let asa9Success = false;
  try {
    const asset9 = ACCESSORY_TRAITS.ASSET_ID_9;
    const metataUri = asset9;
    const tx = await accessoryTattooContract.bulkAddEquipableAssetEntries(metataUri);
    await tx.wait(1);
    asa9Success = true;
  } catch (error: any) {
    console.error(`❌ Failed to add asset 9 : ${error.reason || error.message}`);
  }
  if (asa9Success) {
    console.log(`${green}${bold}Add asset 9 successfully${reset}`);
  }

  let asa10Success = false;
  try {
    const asset10 = ACCESSORY_TRAITS.ASSET_ID_10;
    const metataUri = asset10;
    const tx = await accessoryAuraContract.bulkAddEquipableAssetEntries(metataUri);
    await tx.wait(1);
    asa10Success = true;
  } catch (error: any) {
    console.error(`❌ Failed to add asset 10 : ${error.reason || error.message}`);
  }
  if (asa10Success) {
    console.log(`${green}${bold}Add asset 10 successfully${reset}`);
  }

  const accessoryBackgroundContractFactory = await ethers.getContractFactory(
    'NftSoulAccessoryV2',
  );
  const accessoryBackgroundContract = accessoryBackgroundContractFactory.attach(
    accessoryDep.BackgroundAccessory.address,
  );
  let asa11Success = false;
  try {
    const asset11 = ACCESSORY_TRAITS.ASSET_ID_11;
    const metataUri = asset11;
    const tx = await accessoryBackgroundContract.bulkAddEquipableAssetEntries(metataUri);
    await tx.wait(1);
    asa11Success = true;
  } catch (error: any) {
    console.error(`❌ Failed to add asset 11 : ${error.reason || error.message}`);
  }
  if (asa11Success) {
    console.log(`${green}${bold}Add asset 11 successfully${reset}`);
  }

  let asa12Success = false;
  try {
    const asset12 = ACCESSORY_TRAITS.ASSET_ID_12;
    const metataUri = asset12;
    const tx = await accessoryBackpackContract.bulkAddEquipableAssetEntries(metataUri);
    await tx.wait(1);
    asa12Success = true;
  } catch (error: any) {
    console.error(`❌ Failed to add asset 12 : ${error.reason || error.message}`);
  }
  if (asa12Success) {
    console.log(`${green}${bold}Add asset 12 successfully${reset}`);
  }

  let asa13Success = false;
  try {
    const asset13 = ACCESSORY_TRAITS.ASSET_ID_13;
    const metataUri = asset13;
    const tx = await accessoryGlassesContract.bulkAddEquipableAssetEntries(metataUri);
    await tx.wait(1);
    asa13Success = true;
  } catch (error: any) {
    console.error(`❌ Failed to add asset 13 : ${error.reason || error.message}`);
  }
  if (asa13Success) {
    console.log(`${green}${bold}Add asset 13 successfully${reset}`);
  }

  let asa14Success = false;
  try {
    const asset14 = ACCESSORY_TRAITS.ASSET_ID_14;
    const metataUri = asset14;
    const tx = await accessoryGadgetContract.bulkAddEquipableAssetEntries(metataUri);
    await tx.wait(1);
    asa14Success = true;
  } catch (error: any) {
    console.error(`❌ Failed to add asset 14 : ${error.reason || error.message}`);
  }
  if (asa14Success) {
    console.log(`${green}${bold}Add asset 14 successfully${reset}`);
  }

  let asa15Success = false;
  try {
    const asset15 = ACCESSORY_TRAITS.ASSET_ID_15;
    const metataUri = asset15;
    const tx = await accessoryHatContract.bulkAddEquipableAssetEntries(metataUri);
    await tx.wait(1);
    asa15Success = true;
  } catch (error: any) {
    console.error(`❌ Failed to add asset 15 : ${error.reason || error.message}`);
  }
  if (asa15Success) {
    console.log(`${green}${bold}Add asset 15 successfully${reset}`);
  }

  let asa16Success = false;
  try {
    const asset16 = ACCESSORY_TRAITS.ASSET_ID_16;
    const metataUri = asset16;
    const tx = await accessoryNecklaceContract.bulkAddEquipableAssetEntries(metataUri);
    await tx.wait(1);
    asa16Success = true;
  } catch (error: any) {
    console.error(`❌ Failed to add asset 16 : ${error.reason || error.message}`);
  }
  if (asa16Success) {
    console.log(`${green}${bold}Add asset 16 successfully${reset}`);
  }

  let asa17Success = false;
  try {
    const asset17 = ACCESSORY_TRAITS.ASSET_ID_17;
    const metataUri = asset17;
    const tx = await accessoryTattooContract.bulkAddEquipableAssetEntries(metataUri);
    await tx.wait(1);
    asa17Success = true;
  } catch (error: any) {
    console.error(`❌ Failed to add asset 17 : ${error.reason || error.message}`);
  }
  if (asa17Success) {
    console.log(`${green}${bold}Add asset 17 successfully${reset}`);
  }
  deployNo += 1;

  log(`-----------------------------------------`);

  log(`${bold}${green}Deployment contract address ${reset}`);
  logTokenInfo(tokenName, nftToken.address, hre.network.name);
  logTokenInfo('Airdrop', airdrop.address, hre.network.name);
  logTokenInfo('Reward', reward.address, hre.network.name);
  logTokenInfo('Gashapon v2', gashapon.address, hre.network.name);
  logTokenInfo(rewardItemRedeemerName, rewardItemRedeemer.address, hre.network.name);
  logTokenInfo(nftSoulTokenName, nftSoul.address, hre.network.name);
  logTokenInfo(nftStationName, nftStation.address, hre.network.name);
  logTokenInfo('NftLab v2', nftLabV2.address, hre.network.name);
  logTokenInfo('Catalog', catalog.address, hre.network.name);
  logTokenInfo('Render util', nftSoulRenderUtils.address, hre.network.name);

  logTokenInfo('BaseFaceComponent', nftComponents.face.address, hre.network.name);
  logTokenInfo('BaseEyeComponent', nftComponents.eyes.address, hre.network.name);
  logTokenInfo('BaseBubbleComponent', nftComponents.bubble.address, hre.network.name);
  logTokenInfo('BaseBodyComponent', nftComponents.body.address, hre.network.name);
  logTokenInfo('BaseBellyComponent', nftComponents.belly.address, hre.network.name);
  logTokenInfo('BaseAntennaComponent', nftComponents.antenna.address, hre.network.name);

  logTokenInfo('Aura Accessory', accessoryDep.AuraAccessory.address, hre.network.name);
  logTokenInfo('Gadget Accessory', accessoryDep.GadgetAccessory.address, hre.network.name);
  logTokenInfo('Suit Accessory', accessoryDep.SuitAccessory.address, hre.network.name);
  logTokenInfo('Necklace Accessory', accessoryDep.NecklaceAccessory.address, hre.network.name);
  logTokenInfo('Glasses Accessory', accessoryDep.GlassesAccessory.address, hre.network.name);
  logTokenInfo('Hat Accessory', accessoryDep.HatAccessory.address, hre.network.name);
  logTokenInfo('Tattoo Accessory', accessoryDep.TattooAccessory.address, hre.network.name);
  logTokenInfo('Backpack Accessory', accessoryDep.BackpackAccessory.address, hre.network.name);
  logTokenInfo('Background Accessory', accessoryDep.BackgroundAccessory.address, hre.network.name);
  logTokenInfo('NftSoulMintingFacade', nftSoulMintingFacade.address, hre.network.name);

  log(`-----------------------------------------`);
  log(`${bold}${yellow}Verification json${reset}`);
  logVerificationPath(nftSoulTokenName, hre.network.name, nftSoul.solcInputHash);
  logVerificationPath(tokenName, hre.network.name, nftToken.solcInputHash);
  logVerificationPath('Airdrop', hre.network.name, airdrop.solcInputHash);
  logVerificationPath('Reward', hre.network.name, reward.solcInputHash);
  logVerificationPath('Gashapon v2', hre.network.name, gashapon.solcInputHash);
  logVerificationPath('Reward item redeemer', hre.network.name, rewardItemRedeemer.solcInputHash);
  logVerificationPath('NftLab v2', hre.network.name, nftLabV2.solcInputHash);
  logVerificationPath('Catalog', hre.network.name, catalog.solcInputHash);
  logVerificationPath('Render utils', hre.network.name, nftSoulRenderUtils.solcInputHash);
  logVerificationPath(`All Nft Components`, hre.network.name, nftComponents.face.solcInputHash);
  logVerificationPath(
    'All accessories',
    hre.network.name,
    accessoryDep.AuraAccessory.solcInputHash,
  );
  logVerificationPath(
    `NftSoulMintingFacade`,
    hre.network.name,
    nftSoulMintingFacade.solcInputHash,
  );

  log(`-----------------------------------------`);

  log(`${bold}${cyan}----------------- All deployments are done. ------------------------${reset}`);
  log(`${bold}${green} Relax and have a nice day!${reset}`);
};

export default func;
func.id = 'deploy_nft';
func.tags = ['all', 'nft-nonprd'];
