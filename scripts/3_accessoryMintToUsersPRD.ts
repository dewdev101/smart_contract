import { ethers } from 'hardhat';
import csv from 'csv-parser';
import fs from 'fs';
import { NftSoulAccessoryV2__factory } from '../typechain-types';

const old_to_new_asa_contract_map: Record<string, string> = {
  '0x1eb05e7864E129331e7746A94149E3E1791CE501': '0x1A7017aa62550b0bfc11E0924322CA7E2C03048f', //aura
  '0x91cb06d38a32cc97Cba907A45F9360DA572F96F2': '0x89e0E49321aB2Adda92e8B664ecCd0020512814e', //tattoo
  '0xaD2Ce757F09b2ffA7AA06ED3062d8f4bd48C7869': '0xB42a2490a21F5d529e256E6Ae41EE27C9AE3af01', //suit
  '0xA08a4694fB2Ea484Ad2C0B4AB66d1Ad0A47D5a37': '0x008e7B10e9d603E6D67e82ab820BbD0BbE24b5ea', //backpack
  '0x8441b0569828B696dEcec2e88da1147494ae1a89': '0xd822c14292E8E44f603F4914b6A2bd189B185dff', //gadjet
  '0xA5373998c7DD87100f0EeB40EC38cc7044604C82': '0x46C6e85070b7E23e59a4062B2C9E65e753FfD669', //head-hat
  '0x993aDac09F4A41c86e034371f928B41E0781eC93': '0x73a078fB02d57c47c8a7B8BBFCfFaEe4E4597588', //head-glasses
  '0xA58D91CD6f91D8939b711CA63bc52c19d1c1dAc6': '0x9214399CDA710b4D8385Abd2065AE3a25A57e249', //head-necklace
  '0xEa3d6AA0200949D5F9D1D14B8EFacE15C0380945': '0x289F4D60f75Df36B072A0BDd56C6A201C7F8f315', //background
};

interface AsaMintingRecord {
  old_owner: string;
  current_owner: string;
  token_id: string;
  created_at: string;
  contract_address: string;
  direct_owner: string;
  asa_asset_id: string;
}

async function main() {
  console.log('Hello, world!');
  const filePath = './scripts/data/leftover-token-owners-asa-minting-list.csv'; // Replace with your CSV file path
  const data = (await loadCsvToJson(filePath)) as AsaMintingRecord[];
  //   console.log(data);
  await batchMintTo(data);
}

async function batchMintTo(mintingList: AsaMintingRecord[]) {
  const [signer] = await ethers.getSigners();
  for (const mintingRecord of mintingList) {
    const oldOwner = mintingRecord.old_owner;
    // const currentOwner = mintingRecord.current_owner;
    const tokenId = mintingRecord.token_id;
    const createdAt = mintingRecord.created_at;
    const contractAddress = mintingRecord.contract_address;
    const directOwner = mintingRecord.direct_owner;
    const asaAssetId = mintingRecord.asa_asset_id;
    const newContractAddress = old_to_new_asa_contract_map[contractAddress];
    if (!newContractAddress) {
      console.error(`Contract address ${contractAddress} not found in the map`);
      continue;
    }
    console.log(
      `Minting ASA ${asaAssetId} to ${directOwner} with tokenId ${tokenId} from ${oldOwner} at ${createdAt} at ${newContractAddress}`,
    );
    const asa = NftSoulAccessoryV2__factory.connect(newContractAddress, signer);
    const tx = await asa['mint(address,uint64)'](directOwner, asaAssetId);
    await tx.wait();
    const newTokenId = await asa.totalSupply();
    const newOwner = await asa.ownerOf(newTokenId);
    console.log(`Contract address: ${contractAddress} -> ${newContractAddress}`);
    console.log(`Direct owner: ${directOwner}`, `New owner: ${newOwner}`);
    console.log(`New token id: ${newTokenId}, old token id: ${tokenId}`);
    console.log('---');
    if (newTokenId.toString() !== tokenId) {
      throw new Error(`Token ID mismatch: expected ${tokenId}, but got ${newTokenId}`);
    }
    if (newOwner !== directOwner) {
      throw new Error(`Owner mismatch: expected ${directOwner}, but got ${newOwner}`);
    }
  }
  const backpackOldAddress = '0xA08a4694fB2Ea484Ad2C0B4AB66d1Ad0A47D5a37';
  const backpackNewAddress = old_to_new_asa_contract_map[backpackOldAddress];
  const backpackTotalSupply = await NftSoulAccessoryV2__factory.connect(
    backpackNewAddress,
    signer,
  );
  const tattooOldAddress = '0x91cb06d38a32cc97Cba907A45F9360DA572F96F2';
  const tattooNewAddress = old_to_new_asa_contract_map[tattooOldAddress];
  const tattooTotalSupply = await NftSoulAccessoryV2__factory.connect(tattooNewAddress, signer);
  const gadgetOldAddress = '0x8441b0569828B696dEcec2e88da1147494ae1a89';
  const gadgetNewAddress = old_to_new_asa_contract_map[gadgetOldAddress];
  const gadgetTotalSupply = await NftSoulAccessoryV2__factory.connect(gadgetNewAddress, signer);
  const auraOldAddress = '0x1eb05e7864E129331e7746A94149E3E1791CE501';
  const auraNewAddress = old_to_new_asa_contract_map[auraOldAddress];
  const auraTotalSupply = await NftSoulAccessoryV2__factory.connect(auraNewAddress, signer);
  const backgroundOldAddress = '0xEa3d6AA0200949D5F9D1D14B8EFacE15C0380945';
  const backgroundNewAddress = old_to_new_asa_contract_map[backgroundOldAddress];
  const backgroundTotalSupply = await NftSoulAccessoryV2__factory.connect(
    backgroundNewAddress,
    signer,
  );
  const necklaceOldAddress = '0xA58D91CD6f91D8939b711CA63bc52c19d1c1dAc6';
  const necklaceNewAddress = old_to_new_asa_contract_map[necklaceOldAddress];
  const necklaceTotalSupply = await NftSoulAccessoryV2__factory.connect(
    necklaceNewAddress,
    signer,
  );
  const suitOldAddress = '0xaD2Ce757F09b2ffA7AA06ED3062d8f4bd48C7869';
  const suitNewAddress = old_to_new_asa_contract_map[suitOldAddress];
  const suitTotalSupply = await NftSoulAccessoryV2__factory.connect(suitNewAddress, signer);
  console.log(`Suit total supply: ${await suitTotalSupply.totalSupply()}`);
  console.log(`Necklace total supply: ${await necklaceTotalSupply.totalSupply()}`);
  console.log(`Background total supply: ${await backgroundTotalSupply.totalSupply()}`);
  console.log(`Aura total supply: ${await auraTotalSupply.totalSupply()}`);
  console.log(`Gadget total supply: ${await gadgetTotalSupply.totalSupply()}`);
  console.log(`Tattoo total supply: ${await tattooTotalSupply.totalSupply()}`);
  console.log(`Backpack total supply: ${await backpackTotalSupply.totalSupply()}`);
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
