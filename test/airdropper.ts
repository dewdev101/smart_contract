import { ethers } from 'hardhat';
import { Airdropper, MyToken } from '../typechain-types';
import { loadFixture } from '@nomicfoundation/hardhat-network-helpers';
import { utils } from 'ethers';
import { expect } from 'chai';

async function NewMockErc20(): Promise<MyToken> {
  const myTokenFactory = await ethers.getContractFactory('MyToken');
  const myToken: MyToken = await myTokenFactory.deploy();
  await myToken.deployed();
  return myToken;
}

async function fixture(): Promise<[Airdropper, MyToken]> {
  const token = await NewMockErc20();
  const airdropperFactory = await ethers.getContractFactory('Airdropper');
  const airdropper: Airdropper = await airdropperFactory.deploy();
  return [airdropper, token];
}

describe('Airdropper', async () => {
  let airdropper: Airdropper;
  let token: MyToken;
  beforeEach(async function () {
    [airdropper, token] = await loadFixture(fixture);
  });
  describe('Batch transfer', async function () {
    it('can do batch transfer', async function () {
      const [, tokenOwner, userA] = await ethers.getSigners();
      let tx = await token.connect(tokenOwner).mint(tokenOwner.address, 10000);
      await tx.wait();
      tx = await token.connect(tokenOwner).approve(airdropper.address, 1000);
      await tx.wait();
      const amount = 1;
      tx = await airdropper.batchTransfer(
        tokenOwner.address,
        token.address,
        [userA.address],
        [amount],
      );
      await tx.wait();
      expect(await token.balanceOf(userA.address)).to.equal(1);
    });
    it('can do 2000 batch transfer', async function () {
      const [, tokenOwner, userA] = await ethers.getSigners();
      let tx = await token.connect(tokenOwner).mint(tokenOwner.address, 10000);
      await tx.wait();
      tx = await token.connect(tokenOwner).approve(airdropper.address, 1000);
      await tx.wait();

      const amount = 1;
      const addresses: string[] = [];
      const amounts: number[] = [];
      for (let i = 0; i < 600; i++) {
        addresses.push(userA.address);
        amounts.push(amount);
      }
      tx = await airdropper.batchTransfer(tokenOwner.address, token.address, addresses, amounts);
      await tx.wait();
      expect(await token.balanceOf(userA.address)).to.equal(600);
    });
    it('can not do batch transfer when not approved', async function () {
      const [, tokenOwner, userA] = await ethers.getSigners();
      const tx = await token.connect(tokenOwner).mint(tokenOwner.address, 10000);
      await tx.wait();
      const amount = 1;
      await expect(
        airdropper.batchTransfer(tokenOwner.address, token.address, [userA.address], [amount]),
      ).to.be.reverted;
    });
  });
});
