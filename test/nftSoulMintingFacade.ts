// TODO: migrate to NftSoulMintingFacade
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
      expect(await nftSoul.name()).to.equal('NftSoulTest');
      expect(await nftSoul.symbol()).to.equal('AST');
    });
    it('can verify signature', async function () {
      const [, tokenOwner] = await ethers.getSigners();
      console.log('tokenOwner:', tokenOwner.address);
      expect(
        await nftSoulMintingFacade
          .connect(tokenOwner)
          .verifyAddressSigner(
            '0x6098eb3bf8afb627575f13d56491d98f44e98e950c2e37beb4227dc0ffc8b2f935f5195e73d3180d6a2fa454462f5525c194f477859ced07b75bf3dc95b04d951c',
            '0x7b2b2C058722F8c60eB9287D51C6716f04E442AE'.toLowerCase(),
          ),
      ).to.equal(true);
    });
  });

  describe('Minting NftSoul with NftSoulFacade', async function () {
    it('can mint NftSoul', async function () {
      const [, tokenOwner] = await ethers.getSigners();
      const amount = BigNumber.from('10000000000000000000000');
      let tx = await nftMockToken.mint(tokenOwner.address, amount);
      await tx.wait();
      tx = await nftMockToken.connect(tokenOwner).approve(nftSoulMintingFacade.address, amount);
      await tx.wait();
      const signature =
        '0xbd908094e1c1f877b3a4b84022a4876faa9599655b8ba5d40e579151ad3825fa0b44c96571a31bea7ead7ebc6f59f3a13dec7933a1d77f6bcfc6144c82f68a961b';
      tx = await nftSoulMintingFacade.connect(tokenOwner).mint(signature, {
        chosenNftSoulFaceAssetId: 10,
        chosenNftSoulEyesAssetId: 9,
        chosenNftSoulBubbleAssetId: 8,
        chosenNftSoulBodyAssetId: 7,
        chosenNftSoulBellyAssetId: 6,
        chosenNftSoulAntennaAssetId: 5,
      });
      await tx.wait();
      expect(await nftSoul.ownerOf(1)).to.equal(tokenOwner.address);
      expect(await nftSoulComponents.nftSoulAntennaComponent.ownerOf(1)).to.equal(
        tokenOwner.address,
      );
    });
    it('should emit Minted event', async function () {
      const [, tokenOwner] = await ethers.getSigners();
      const amount = BigNumber.from('10000000000000000000000');
      let tx = await nftMockToken.mint(tokenOwner.address, amount);
      await tx.wait();
      tx = await nftMockToken.connect(tokenOwner).approve(nftSoulMintingFacade.address, amount);
      await tx.wait();
      const signature =
        '0xbd908094e1c1f877b3a4b84022a4876faa9599655b8ba5d40e579151ad3825fa0b44c96571a31bea7ead7ebc6f59f3a13dec7933a1d77f6bcfc6144c82f68a961b';
      await expect(
        nftSoulMintingFacade.connect(tokenOwner).mint(signature, {
          chosenNftSoulFaceAssetId: 10,
          chosenNftSoulEyesAssetId: 9,
          chosenNftSoulBubbleAssetId: 8,
          chosenNftSoulBodyAssetId: 7,
          chosenNftSoulBellyAssetId: 6,
          chosenNftSoulAntennaAssetId: 5,
        }),
      )
        .to.emit(nftSoulMintingFacade, 'Minted')
        .withArgs(tokenOwner.address, 1, [10, 9, 8, 7, 6, 5]);
    });
    it('can not mint nftsoul directly if not owner or contributer', async function () {
      const [, , notOwner] = await ethers.getSigners();
      await expect(nftSoul.connect(notOwner).mint(notOwner.address)).to.be.reverted;
    });
    it('can not mint if not approved ERC20', async function () {
      const [, notApprovedTokenOwner] = await ethers.getSigners();
      const amount = BigNumber.from('10000000000000000000000');
      const tx = await nftMockToken.mint(notApprovedTokenOwner.address, amount);
      await tx.wait();
      const signature =
        '0xbd908094e1c1f877b3a4b84022a4876faa9599655b8ba5d40e579151ad3825fa0b44c96571a31bea7ead7ebc6f59f3a13dec7933a1d77f6bcfc6144c82f68a961b';
      await expect(
        nftSoulMintingFacade.connect(notApprovedTokenOwner).mint(signature, {
          chosenNftSoulFaceAssetId: 10,
          chosenNftSoulEyesAssetId: 9,
          chosenNftSoulBubbleAssetId: 8,
          chosenNftSoulBodyAssetId: 7,
          chosenNftSoulBellyAssetId: 6,
          chosenNftSoulAntennaAssetId: 5,
        }),
      ).to.be.reverted;
    });
    it('can not mint if insufficient ERC20', async function () {
      const [, inSufficientTokenOwner] = await ethers.getSigners();
      const amount = BigNumber.from('1');
      let tx = await nftMockToken.mint(inSufficientTokenOwner.address, amount);
      await tx.wait();
      tx = await nftMockToken
        .connect(inSufficientTokenOwner)
        .approve(nftSoulMintingFacade.address, amount);
      await tx.wait();
      const signature =
        '0xbd908094e1c1f877b3a4b84022a4876faa9599655b8ba5d40e579151ad3825fa0b44c96571a31bea7ead7ebc6f59f3a13dec7933a1d77f6bcfc6144c82f68a961b';
      await expect(
        nftSoulMintingFacade.connect(inSufficientTokenOwner).mint(signature, {
          chosenNftSoulFaceAssetId: 10,
          chosenNftSoulEyesAssetId: 9,
          chosenNftSoulBubbleAssetId: 8,
          chosenNftSoulBodyAssetId: 7,
          chosenNftSoulBellyAssetId: 6,
          chosenNftSoulAntennaAssetId: 5,
        }),
      ).to.be.reverted;
    });
    it('can not mint if invalid signature', async function () {
      const [, tokenOwner] = await ethers.getSigners();
      const amount = BigNumber.from('10000000000000000000000');
      let tx = await nftMockToken.mint(tokenOwner.address, amount);
      await tx.wait();
      tx = await nftMockToken.connect(tokenOwner).approve(nftSoulMintingFacade.address, amount);
      await tx.wait();
      const signature =
        '0xad908094e1c1f877b3a4b84022a4876faa9599655b8ba5d40e579151ad3825fa0b44c96571a31bea7ead7ebc6f59f3a13dec7933a1d77f6bcfc6144c82f68a961b';
      await expect(
        nftSoulMintingFacade.connect(tokenOwner).mint(signature, {
          chosenNftSoulFaceAssetId: 10,
          chosenNftSoulEyesAssetId: 9,
          chosenNftSoulBubbleAssetId: 8,
          chosenNftSoulBodyAssetId: 7,
          chosenNftSoulBellyAssetId: 6,
          chosenNftSoulAntennaAssetId: 5,
        }),
      ).to.be.reverted;
    });
    it('can not mint if invalid componentAssetId', async function () {
      const [, tokenOwner] = await ethers.getSigners();
      const amount = BigNumber.from('10000000000000000000000');
      let tx = await nftMockToken.mint(tokenOwner.address, amount);
      await tx.wait();
      tx = await nftMockToken.connect(tokenOwner).approve(nftSoulMintingFacade.address, amount);
      await tx.wait();
      const signature =
        '0xad908094e1c1f877b3a4b84022a4876faa9599655b8ba5d40e579151ad3825fa0b44c96571a31bea7ead7ebc6f59f3a13dec7933a1d77f6bcfc6144c82f68a961b';
      await expect(
        nftSoulMintingFacade.connect(tokenOwner).mint(signature, {
          chosenNftSoulFaceAssetId: 11,
          chosenNftSoulEyesAssetId: 11,
          chosenNftSoulBubbleAssetId: 11,
          chosenNftSoulBodyAssetId: 11,
          chosenNftSoulBellyAssetId: 11,
          chosenNftSoulAntennaAssetId: 11,
        }),
      ).to.be.reverted;
    });
  });
});
