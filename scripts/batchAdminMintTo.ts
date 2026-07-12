import { ethers } from 'hardhat';
import csv from 'csv-parser';
import fs from 'fs';
import { NftSoul__factory, NftSoulMintingFacade__factory, NftSoulRenderUtils__factory } from '../typechain-types';

interface chosenComponentAsset {
    "": string
    nft_soul_token_id: string
    owner: string
    chosen_face_asset_id: string
    chosen_eyes_asset_id: string
    chosen_bubble_asset_id: string
    chosen_body_asset_id: string
    chosen_belly_asset_id: string
    chosen_antenna_asset_id: string
}

async function main() {
    console.log('Batch AdminMintTo');
    const filePath = './scripts/csv/NftSoulMintingList.csv';
    const data = (await loadCsvToJson(filePath)) as chosenComponentAsset[];
    console.log(data);
    await batchAdminMintTo(data);
}

async function batchAdminMintTo(mintingList: chosenComponentAsset[]) {
    const [signer] = await ethers.getSigners();
    for (const mintingRecord of mintingList) {
        const currentOwner = mintingRecord.owner;
        const currentTokenId = mintingRecord.nft_soul_token_id;
        const currentChosenNftSoul = {
            chosenNftSoulFaceAssetId: mintingRecord.chosen_face_asset_id,
            chosenNftSoulEyesAssetId: mintingRecord.chosen_eyes_asset_id,
            chosenNftSoulBubbleAssetId: mintingRecord.chosen_bubble_asset_id,
            chosenNftSoulAntennaAssetId: mintingRecord.chosen_antenna_asset_id,
            chosenNftSoulBellyAssetId: mintingRecord.chosen_belly_asset_id,
            chosenNftSoulBodyAssetId: mintingRecord.chosen_body_asset_id
        }
        console.log(
            `Minting Nft Soul; to ${currentOwner} with tokenId ${currentTokenId}`,
        );
        const nftSoul = await NftSoul__factory.connect("0x5FbDB2315678afecb367f032d93F642f64180aa3", signer);
        const mintingFacade = await NftSoulMintingFacade__factory.connect("0x8A791620dd6260079BF849Dc5567aDC3F2FdC318", signer);
        const renderUtils = await NftSoulRenderUtils__factory.connect("0x2279B7A0a67DB372996a5FaB50D91eAA73d2eBe6", signer)
        const mintingFacadeTx = await mintingFacade['adminMint'](currentChosenNftSoul, currentOwner);
        await mintingFacadeTx.wait();
        const newTokenId = await nftSoul.totalSupply();
        const newOwner = await nftSoul.ownerOf(newTokenId);
        const composeEquipable = await renderUtils.composeEquippables("0x5FbDB2315678afecb367f032d93F642f64180aa3", newTokenId, BigInt(1))
        const chosenNftSoul = composeEquipable[4].map(item => (item[1].toNumber()))
        const newChosenNftSoul = {
            chosenNftSoulFaceAssetId: chosenNftSoul[0].toString(),
            chosenNftSoulEyesAssetId: chosenNftSoul[1].toString(),
            chosenNftSoulBubbleAssetId: chosenNftSoul[2].toString(),
            chosenNftSoulAntennaAssetId: chosenNftSoul[5].toString(),
            chosenNftSoulBellyAssetId: chosenNftSoul[4].toString(),
            chosenNftSoulBodyAssetId: chosenNftSoul[3].toString()
        }
        if (JSON.stringify(newChosenNftSoul) != JSON.stringify(currentChosenNftSoul)) {
            throw new Error(`Chosen part mismatch: expected ${currentChosenNftSoul}, but got ${newChosenNftSoul}`);
        }
        if (newTokenId.toString() !== currentTokenId) {
            throw new Error(`Token ID mismatch: expected ${currentTokenId}, but got ${newTokenId}`);
        }
        if (newOwner !== currentOwner) {
            throw new Error(`Owner mismatch: expected ${currentOwner}, but got ${newOwner}`);
        }
        console.log(
            `----------------SUCCESS----------------`
        );
    }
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
