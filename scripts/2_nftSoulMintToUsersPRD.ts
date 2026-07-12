import { ethers } from 'hardhat';
import csv from 'csv-parser';
import fs from 'fs';
import {
  NftSoul__factory,
  NftSoulMintingFacade__factory,
  NftSoulRenderUtils__factory,
} from '../typechain-types';

interface chosenComponentAsset {
  '': string;
  nft_soul_token_id: string;
  owner: string;
  chosen_face_asset_id: string;
  chosen_eyes_asset_id: string;
  chosen_bubble_asset_id: string;
  chosen_body_asset_id: string;
  chosen_belly_asset_id: string;
  chosen_antenna_asset_id: string;
}

async function main() {
  console.log('Batch AdminMintTo');
  const filePath = './scripts/data/prd-nftsoul-minting-list.csv';
  const data = (await loadCsvToJson(filePath)) as chosenComponentAsset[];
  //   console.log(data);
  await batchAdminMintTo(data);
}

async function batchAdminMintTo(mintingList: chosenComponentAsset[]) {
  const nftSoulAddress = '0xf1aa8620844525F36547B7B811C5da4575bD51a0';
  const mintingFacadeAddress = '0x0352BD563F9c3aA2eE59fbfc2D062CfA0061C581';
  const renderUtilsAddress = '0x57cF3A3c6Aa7f101883ca0C0476707Cdf253bc52';
  const [signer] = await ethers.getSigners();
  const nftSoul = NftSoul__factory.connect(nftSoulAddress, signer);
  const mintingFacade = NftSoulMintingFacade__factory.connect(mintingFacadeAddress, signer);
  const renderUtils = NftSoulRenderUtils__factory.connect(renderUtilsAddress, signer);
  for (const mintingRecord of mintingList) {
    const currentOwner = mintingRecord.owner;
    const currentTokenId = mintingRecord.nft_soul_token_id;
    const currentChosenNftSoul = {
      chosenNftSoulFaceAssetId: mintingRecord.chosen_face_asset_id,
      chosenNftSoulEyesAssetId: mintingRecord.chosen_eyes_asset_id,
      chosenNftSoulBubbleAssetId: mintingRecord.chosen_bubble_asset_id,
      chosenNftSoulAntennaAssetId: mintingRecord.chosen_antenna_asset_id,
      chosenNftSoulBellyAssetId: mintingRecord.chosen_belly_asset_id,
      chosenNftSoulBodyAssetId: mintingRecord.chosen_body_asset_id,
    };
    console.log(`Minting Nft Soul; to ${currentOwner} with tokenId ${currentTokenId}`);
    const mintingFacadeTx = await mintingFacade['adminMint'](currentChosenNftSoul, currentOwner);
    await mintingFacadeTx.wait();
    const newTokenId = await nftSoul.totalSupply();
    const newOwner = await nftSoul.ownerOf(newTokenId);
    const composeEquipable = await renderUtils.composeEquippables(
      nftSoulAddress,
      newTokenId,
      BigInt(1),
    );
    const chosenNftSoul = composeEquipable[4].map((item) => item[1].toNumber());
    const newChosenNftSoul = {
      chosenNftSoulFaceAssetId: chosenNftSoul[0].toString(),
      chosenNftSoulEyesAssetId: chosenNftSoul[1].toString(),
      chosenNftSoulBubbleAssetId: chosenNftSoul[2].toString(),
      chosenNftSoulAntennaAssetId: chosenNftSoul[5].toString(),
      chosenNftSoulBellyAssetId: chosenNftSoul[4].toString(),
      chosenNftSoulBodyAssetId: chosenNftSoul[3].toString(),
    };
    if (JSON.stringify(newChosenNftSoul) != JSON.stringify(currentChosenNftSoul)) {
      throw new Error(
        `Chosen part mismatch: expected ${currentChosenNftSoul}, but got ${newChosenNftSoul}`,
      );
    }
    if (newTokenId.toString() !== currentTokenId) {
      throw new Error(`Token ID mismatch: expected ${currentTokenId}, but got ${newTokenId}`);
    }
    if (newOwner !== currentOwner) {
      throw new Error(`Owner mismatch: expected ${currentOwner}, but got ${newOwner}`);
    }
    console.log(`----------------SUCCESS----------------`);
  }
  const totalSupply = await nftSoul.totalSupply();
  if (totalSupply.toNumber() != 390) {
    throw new Error(`Total supply mismatch: expected 390, but got ${totalSupply.toNumber()}`);
  }
  console.log(`Total supply: ${totalSupply}`);
}

// Function to load CSV file and convert to JSON
async function loadCsvToJson(filePath: string) {
  return new Promise((resolve, reject) => {
    const results: any = [];
    fs.createReadStream(filePath)
      .pipe(csv())
      .on('data', (data) => results.push(data))
      .on('end', () => {
        resolve(results);
      })
      .on('error', (error) => {
        reject(error);
      });
  });
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
