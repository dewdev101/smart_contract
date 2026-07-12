// TODO: migrate to NftSoul
import { ethers } from 'hardhat';
import { expect } from 'chai';
import { BigNumber, Wallet } from 'ethers';
import { loadFixture } from '@nomicfoundation/hardhat-network-helpers';

import {
  NftSoul,
  NftSoulCatalog,
  NftSoulComponent,
  NftSoulMintingFacade,
  NftSoulRenderUtils,
  MyToken,
  RMRKEquipRenderUtils,
} from '../typechain-types';
import { setUp } from '../scripts/nftSoul/setup';

interface NftSoulComponents {
  nftSoulFaceComponent: NftSoulComponent;
  nftSoulEyesComponent: NftSoulComponent;
  nftSoulBubbleComponent: NftSoulComponent;
  nftSoulBodyComponent: NftSoulComponent;
  nftSoulBellyComponent: NftSoulComponent;
  nftSoulAntennaComponent: NftSoulComponent;
}

export async function fixture(): Promise<
  [NftSoul, NftSoulCatalog, NftSoulComponents, NftSoulRenderUtils, NftSoulMintingFacade, MyToken]
> {
  const myToken = await NewMockErc20();
  const [nftSoul, nftSoulCatalog, nftSoulComponents, nftSoulRenderUtils, nftSoulMintingFacade] =
    await setUp({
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
  ];
}

async function NewMockErc20(): Promise<MyToken> {
  const myTokenFactory = await ethers.getContractFactory('MyToken');
  const myToken: MyToken = await myTokenFactory.deploy();
  await myToken.deployed();
  return myToken;
}

describe('NftSoul', async () => {
  let nftSoul: NftSoul;
  let nftSoulCatalog: NftSoulCatalog;
  let nftSoulComponents: NftSoulComponents;
  let nftSoulRenderUtils: NftSoulRenderUtils;
  let nftSoulMintingFacade: NftSoulMintingFacade;
  let nftMockToken: MyToken;
  beforeEach(async function () {
    [
      nftSoul,
      nftSoulCatalog,
      nftSoulComponents,
      nftSoulRenderUtils,
      nftSoulMintingFacade,
      nftMockToken,
    ] = await loadFixture(fixture);
  });

  describe('Init', async function () {
    it('can get names and symbols', async function () {
      expect(await nftSoul.name()).to.equal('NftSoulTest');
      expect(await nftSoul.symbol()).to.equal('AST');
    });
    it('can edit equippable slot', async function () {
      const tx = await nftSoul.addEquippableAssetEntry;
    });
  });

  describe('Minting NftSoul', async function () {
    it('can mint nftsoul directly if owner or contributer', async function () {
      const [owner] = await ethers.getSigners();
      const tx = await nftSoul.connect(owner).mint(owner.address);
      await tx.wait();
      expect(await nftSoul.ownerOf(1)).to.equal(owner.address);
    });
    it('can not mint nftsoul directly if not owner or contributer', async function () {
      const [, , notOwner] = await ethers.getSigners();
      await expect(nftSoul.connect(notOwner).mint(notOwner.address)).to.be.reverted;
    });
    it('can query nft token given owner address', async function () {
      const [owner] = await ethers.getSigners();
      const tx = await nftSoul.connect(owner).mint(owner.address);
      await tx.wait();
      expect(await nftSoul.ownerToTokenId(owner.address)).to.equal(1);
    });
  });

  describe('Semi Soulbound functionality', async function () {
    it('can transfer from owner or contributor to normal user and vice versa', async function () {
      const [owner, notOwner] = await ethers.getSigners();
      let tx = await nftSoul.connect(owner).mint(owner.address);
      await tx.wait();
      tx = await nftSoul.connect(owner).transferFrom(owner.address, notOwner.address, 1);
      await tx.wait();
      expect(await nftSoul.ownerOf(1)).to.equal(notOwner.address);
      tx = await nftSoul.connect(notOwner).transferFrom(notOwner.address, owner.address, 1);
      await tx.wait();
      expect(await nftSoul.ownerOf(1)).to.equal(owner.address);
    });
    it('can not transfer if from or to is not owner or contributor', async function () {
      const [owner, notOwnerA, notOwnerB] = await ethers.getSigners();
      const tx = await nftSoul.connect(owner).mint(notOwnerA.address);
      await tx.wait();
      await expect(nftSoul.connect(notOwnerA).transferFrom(notOwnerA.address, notOwnerB.address, 1))
        .to.be.reverted;
    });
  });
  describe('Equipping', async function () {
    it('can equip child', async function () {
      const [owner] = await ethers.getSigners();
      let tx = await nftSoul.connect(owner).mint(owner.address);
      await tx.wait();
      tx = await nftSoulComponents.nftSoulAntennaComponent
        .connect(owner)
        ['claim(uint256,uint64)'](1, 2);
      await tx.wait();
      tx = await nftSoul.acceptChild(1, 0, nftSoulComponents.nftSoulAntennaComponent.address, 1);
      await tx.wait();
      tx = await nftSoul.equip({
        tokenId: 1,
        childIndex: 0,
        assetId: 1,
        slotPartId: 6,
        childAssetId: 2,
      });
      await tx.wait();
      const equipment = await nftSoul.getEquipment(1, nftSoulCatalog.address, 6);
      expect(equipment.childEquippableAddress).to.be.equal(
        nftSoulComponents.nftSoulAntennaComponent.address,
      );
    });

    it('can unequip child', async function () {
      const [owner] = await ethers.getSigners();
      let tx = await nftSoul.connect(owner).mint(owner.address);
      await tx.wait();
      tx = await nftSoulComponents.nftSoulAntennaComponent
        .connect(owner)
        ['claim(uint256,uint64)'](1, 2);
      await tx.wait();
      tx = await nftSoul.acceptChild(1, 0, nftSoulComponents.nftSoulAntennaComponent.address, 1);
      await tx.wait();
      tx = await nftSoul.equip({
        tokenId: 1,
        childIndex: 0,
        assetId: 1,
        slotPartId: 6,
        childAssetId: 2,
      });
      await tx.wait();
      tx = await nftSoul.unequip(1, 1, 6);
      await tx.wait();
      const equipment = await nftSoul.getEquipment(1, nftSoulCatalog.address, 6);
      expect(equipment.childEquippableAddress).to.be.equal(ethers.constants.AddressZero);
    });
  });

  describe('Extend more asset', async function () {
    it('can equip child', async function () {
      const [owner] = await ethers.getSigners();
      let tx = await nftSoulCatalog.connect(owner).addPart({
        partId: 8,
        part: {
          itemType: 1,
          z: 7,
          equippable: [nftSoulComponents.nftSoulAntennaComponent.address],
          metadataURI: ``,
        },
      });
      await tx.wait();
      tx = await nftSoul.addEquippableAssetEntry(0, nftSoulCatalog.address, 'cape', [8]);
      await tx.wait();
      tx = await nftSoulComponents.nftSoulAntennaComponent
        .connect(owner)
        .setValidParentForEquippableGroup(1, nftSoul.address, 8);
      await tx.wait();
      tx = await nftSoul.connect(owner).mint(owner.address);
      await tx.wait();
      tx = await nftSoul.connect(owner).addAssetToToken(1, 2, 0);
      await tx.wait();
      tx = await nftSoulComponents.nftSoulAntennaComponent
        .connect(owner)
        ['claim(uint256,uint64)'](1, 2);
      await tx.wait();
      tx = await nftSoul
        .connect(owner)
        .acceptChild(1, 0, nftSoulComponents.nftSoulAntennaComponent.address, 1);
      await tx.wait();
      tx = await nftSoul.equip({
        tokenId: 1,
        childIndex: 0,
        assetId: 2,
        slotPartId: 8,
        childAssetId: 2,
      });
      await tx.wait();
      const equipment = await nftSoul.getEquipment(1, nftSoulCatalog.address, 8);
      expect(equipment.childEquippableAddress).to.be.equal(
        nftSoulComponents.nftSoulAntennaComponent.address,
      );
    });
  });
});
