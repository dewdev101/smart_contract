// TODO: Migrate test to NftSoulAccessoryV2
import { ethers } from 'hardhat';
import { expect } from 'chai';
import { BigNumber } from 'ethers';

import {
  NftLab,
  NftSoul,
  NftSoulCatalog,
  NftSoulMintingFacade,
  NftSoulRenderUtils,
  MyToken,
} from '../typechain-types';
import { NftSoulAccessories, setUp } from '../scripts/nft-soul/setup-nft-soul-accessory';
import { SignerWithAddress } from '@nomiclabs/hardhat-ethers/signers';

async function NewMockErc20(): Promise<MyToken> {
  const myTokenFactory = await ethers.getContractFactory('MyToken');
  const myToken: MyToken = await myTokenFactory.deploy();
  await myToken.deployed();
  return myToken;
}

export async function fixture(): Promise<
  [
    NftSoul,
    NftSoulCatalog,
    NftSoulAccessories,
    NftSoulRenderUtils,
    NftSoulMintingFacade,
    MyToken,
    NftLab,
  ]
> {
  const myToken = await NewMockErc20();
  const [
    nftSoul,
    nftSoulCatalog,
    nftSoulComponents,
    nftSoulRenderUtils,
    nftSoulMintingFacade,
    nftLab,
  ] = await setUp({
    nftSoulTokenName: 'NftSoulTest',
    nftSoulTokenSymbol: 'AST',
    nftSoulCatalogSymbol: 'ASCT',
    nftSoulCatalogType: 'JsonString',
    nftSoulComponentNameSuffix: 'Test',
    nftSoulComponentSymbolSuffix: 'T',
    signerAddress: '0xffdd5cf30d1f56851ab13c33e1ebda7093feafe3',
    erc20TokenAddress: myToken.address,
    priceInWei: BigNumber.from('100000000000000000000'),
  });

  return [
    nftSoul,
    nftSoulCatalog,
    nftSoulComponents,
    nftSoulRenderUtils,
    nftSoulMintingFacade,
    myToken,
    nftLab,
  ];
}

describe('NftSoulAccessory', async () => {
  let nftSoul: NftSoul;
  let nftSoulCatalog: NftSoulCatalog;
  let nftSoulAccessories: NftSoulAccessories;
  let nftSoulRenderUtils: NftSoulRenderUtils;
  let nftSoulMintingFacade: NftSoulMintingFacade;
  let nftMockToken: MyToken;
  let nftLab: NftLab;
  beforeEach(async function () {
    [
      nftSoul,
      nftSoulCatalog,
      nftSoulAccessories,
      nftSoulRenderUtils,
      nftSoulMintingFacade,
      nftMockToken,
      nftLab,
    ] = await fixture();
  });

  describe('Init', async function () {
    it('can get names and symbols', async function () {
      const nftSoulHeadAccessory = nftSoulAccessories.aura;
      expect(await nftSoulHeadAccessory.name()).to.equal('AuraAccessoryTest');
      expect(await nftSoulHeadAccessory.symbol()).to.equal('AAT');
    });
  });
  describe('when creating asset via UI', async function () {
    it('can add more asset when submited asset create form', async function () {
      const latestAssetId = 3;
      const want = 'new metadata';
      await expect(nftSoulAccessories.aura['addEquippableAssetEntry(string)'](want))
        .to.emit(nftSoulAccessories.aura, 'AssetSet')
        .withArgs(latestAssetId);
      const got = await nftSoulAccessories.aura['getAssetMetadata(uint64)'](latestAssetId);
      expect(got).to.equal(want);
    });
    it('can bulk add more asset when submited asset create form', async function () {
      await expect(
        nftSoulAccessories.aura.bulkAddEquipableAssetEntries(['new metadata1', 'new metadata2']),
      )
        .to.emit(nftSoulAccessories.aura, 'AssetSet')
        .withArgs(4);
    });
  });
  describe('when white-listing token to user', async function () {
    it('can be minted with any address that is owner or contributor (NftStation)', async function () {
      const [owner, notOwner] = await ethers.getSigners();
      const assetId = 1;
      const tokenId = 1;
      const metadataValue = `{json metadata of slotPartId: 8 variant 1}`;
      const tx = await nftSoulAccessories.aura
        .connect(owner)
        ['mint(address,uint64)'](notOwner.address, assetId);
      await tx.wait();
      expect(await nftSoulAccessories.aura.ownerOf(tokenId)).to.equal(notOwner.address);
      expect(
        await nftSoulAccessories.aura['getAssetMetadata(uint256,uint64)'](tokenId, assetId),
      ).to.equal(metadataValue);
      expect(await nftSoulAccessories.aura.tokenURI(tokenId)).to.equal(metadataValue);
    });
  });
  describe('when transfering token to backpack (NftSoul)', async function () {
    it('can be transfered directly to NftSoul token', async function () {
      const [contractOwner, tokenOwner] = await ethers.getSigners();
      const defaultAccessoryAssetId = 1;
      const defaultTokenId = 1;
      const assetIdForAccessorySlots = 2;
      await mintAndApproveAccessories(
        contractOwner,
        tokenOwner,
        nftSoulAccessories,
        defaultAccessoryAssetId,
        nftLab.address,
      );
      expect(await nftSoulAccessories.aura.ownerOf(1)).to.equal(tokenOwner.address);
      expect(await nftSoulAccessories.aura.isApprovedForAll(tokenOwner.address, nftLab.address))
        .to.be.true;
      let tx = await nftSoulAccessories.gadget
        .connect(tokenOwner)
        .setApprovalForAll(nftLab.address, true);
      await tx.wait();
      tx = await nftSoulMintingFacade
        .connect(contractOwner)
        .manageContributor(tokenOwner.address, true);
      await tx.wait();
      tx = await nftSoulMintingFacade.connect(tokenOwner).adminMint({
        chosenNftSoulFaceAssetId: 1,
        chosenNftSoulEyesAssetId: 1,
        chosenNftSoulBubbleAssetId: 1,
        chosenNftSoulBodyAssetId: 1,
        chosenNftSoulBellyAssetId: 1,
        chosenNftSoulAntennaAssetId: 1,
      });
      await tx.wait();
      tx = await nftSoul.connect(tokenOwner).setApprovalForAll(nftLab.address, true);
      await tx.wait();
      tx = await nftLab.connect(tokenOwner).upgradeNftSoul(nftSoul.address, 1);
      await tx.wait();
      expect(await nftSoul.getAssetMetadata(defaultTokenId, assetIdForAccessorySlots)).not.to.be
        .reverted;
      const equipAllArgs = [
        {
          childAddress: nftSoulAccessories.aura.address,
          childId: defaultTokenId,
        },
        {
          childAddress: nftSoulAccessories.gadget.address,
          childId: defaultTokenId,
        },
        {
          childAddress: nftSoulAccessories.suit.address,
          childId: defaultTokenId,
        },
        {
          childAddress: nftSoulAccessories.necklace.address,
          childId: defaultTokenId,
        },
        {
          childAddress: nftSoulAccessories.glasses.address,
          childId: defaultTokenId,
        },
        {
          childAddress: nftSoulAccessories.hat.address,
          childId: defaultTokenId,
        },
        {
          childAddress: nftSoulAccessories.tattoo.address,
          childId: defaultTokenId,
        },
        {
          childAddress: nftSoulAccessories.backpack.address,
          childId: defaultTokenId,
        },
        {
          childAddress: nftSoulAccessories.background.address,
          childId: defaultTokenId,
        },
      ];
      tx = await nftLab.connect(tokenOwner).bulkEquip(nftSoul.address, 1, 2, equipAllArgs);
      await tx.wait();
      // retry full equips
      tx = await nftLab.connect(tokenOwner).bulkEquip(nftSoul.address, 1, 2, equipAllArgs);
      await tx.wait();
      const auraSlotPartId = await nftSoulAccessories.aura.getDefaultNftSoulPartId();
      let equipment = await nftSoul.getEquipment(
        defaultTokenId,
        nftSoulCatalog.address,
        auraSlotPartId,
      );
      console.log('equipment:', equipment);
      expect(equipment.childEquippableAddress).to.be.equal(nftSoulAccessories.aura.address);
      tx = await nftLab.connect(tokenOwner).bulkEquip(nftSoul.address, 1, 2, []);
      await tx.wait();
      equipment = await nftSoul.getEquipment(1, nftSoulCatalog.address, auraSlotPartId);
      expect(equipment.childEquippableAddress).to.be.equal(ethers.constants.AddressZero);
    });
  });
  describe('Test Approval mechanism', async function () {
    it('nft soul approve one time but can transfer multiple times', async function () {
      const [contractOwner, tokenOwner] = await ethers.getSigners();
      let tx = await nftSoul.connect(contractOwner).mint(tokenOwner.address);
      await tx.wait();
      tx = await nftSoul.connect(contractOwner).manageContributor(nftLab.address, true);
      await tx.wait();
      tx = await nftSoul.connect(tokenOwner).setApprovalForAll(nftLab.address, true);
      await tx.wait();
      tx = await nftLab.connect(tokenOwner).transferBack(nftSoul.address, 1);
      await tx.wait();
      tx = await nftLab.connect(tokenOwner).transferBack(nftSoul.address, 1);
      await tx.wait();
    });
    it('should approve one time but can transfer multiple', async function () {
      const [contractOwner, tokenOwner] = await ethers.getSigners();
      const assetId = 1;
      const tokenId = 1;
      let tx = await nftSoulAccessories.aura
        .connect(contractOwner)
        ['mint(address,uint64)'](tokenOwner.address, assetId);
      await tx.wait();
      tx = await nftSoulAccessories.aura
        .connect(tokenOwner)
        .setApprovalForAll(nftLab.address, true);
      await tx.wait();
      const isApprovedForAll = await nftSoulAccessories.aura.isApprovedForAll(
        tokenOwner.address,
        nftLab.address,
      );
      expect(isApprovedForAll).to.be.true;
      tx = await nftLab
        .connect(tokenOwner)
        .transferBack(nftSoulAccessories.aura.address, tokenId);
      await tx.wait();
      tx = await nftLab
        .connect(tokenOwner)
        .transferBack(nftSoulAccessories.aura.address, tokenId);
      await tx.wait();
    });
  });
});

async function mintAndApproveAccessories(
  contractOwner: SignerWithAddress,
  tokenOwner: SignerWithAddress,
  accessories: NftSoulAccessories,
  assetId: 1,
  nftLabAddress: string,
): Promise<void> {
  for (const accessory of Object.values(accessories)) {
    let tx = await accessory
      .connect(contractOwner)
      ['mint(address,uint64)'](tokenOwner.address, assetId);
    await tx.wait();
    tx = await accessory.connect(tokenOwner).setApprovalForAll(nftLabAddress, true);
    await tx.wait();
  }
}
