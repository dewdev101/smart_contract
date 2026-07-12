// TODO: migrate to NftSoulComponent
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

describe('NftSoulMintingFacade', async () => {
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
      expect(await nftSoulComponents.nftSoulAntennaComponent.name()).to.equal(
        'BaseAntennaComponentTest',
      );
      expect(await nftSoulComponents.nftSoulAntennaComponent.symbol()).to.equal('BACT');
    });
  });

  describe('Minting', async function () {
    it('can not mint if not owner or contributor', async function () {
      const [owner, notOwner] = await ethers.getSigners();
      const tx = await nftSoul.connect(owner).mint(notOwner.address);
      await tx.wait();
      await expect(
        nftSoulComponents.nftSoulAntennaComponent.connect(notOwner)['claim(uint256,uint64)'](1, 1),
      ).to.be.reverted;
    });
    it('can mint into nftSoul if owner or contributor', async function () {
      const [owner] = await ethers.getSigners();
      let tx = await nftSoul.connect(owner).mint(owner.address);
      await tx.wait();
      tx = await nftSoulComponents.nftSoulAntennaComponent
        .connect(owner)
        ['claim(uint256,uint64)'](1, 1);
      await tx.wait();
      expect(await nftSoulComponents.nftSoulAntennaComponent.ownerOf(1)).to.be.equal(owner.address);
    });
  });

  describe('Metadata', async function () {
    it('can get metadata of token', async function () {
      const [owner] = await ethers.getSigners();
      let tx = await nftSoul.connect(owner).mint(owner.address);
      await tx.wait();
      tx = await nftSoulComponents.nftSoulAntennaComponent
        .connect(owner)
        ['claim(uint256,uint64)'](1, 2);
      await tx.wait();
      const want = (await nftSoulComponents.nftSoulAntennaComponent.baseURI()) + '2.json';
      expect(await nftSoulComponents.nftSoulAntennaComponent.tokenURI(1)).to.be.equal(want);
    });
  });
});
