import { ethers } from 'hardhat';
import csv from 'csv-parser';
import fs from 'fs';
import { NftSoulAccessoryV2__factory } from '../typechain-types';

const old_to_new_asa_contract_map: Record<string, string> = {
  '0x1eb05e7864E129331e7746A94149E3E1791CE501': '0x8572F31f9A0255D84b1Af8aEF898B0fe5cBf5826', //aura
  '0x91cb06d38a32cc97Cba907A45F9360DA572F96F2': '0xc4Cb741229f3ceFd7c14d798e6280cFEb444d768', //tattoo
  '0xaD2Ce757F09b2ffA7AA06ED3062d8f4bd48C7869': '0xec56A032292733b33E4A343fCaa56E47BFa20b55', //suit
  '0xA08a4694fB2Ea484Ad2C0B4AB66d1Ad0A47D5a37': '0x1e8A42276E8F04be0752245fF5E3FDef5FAa2488', //backpack
  '0x8441b0569828B696dEcec2e88da1147494ae1a89': '0x497BE80bcEdfFe9948BA083552BB48a85595916d', //gadjet
  '0xA5373998c7DD87100f0EeB40EC38cc7044604C82': '0x673B51A2d251D620BF2A1E632BC221700717bD9a', //head-hat
  '0x993aDac09F4A41c86e034371f928B41E0781eC93': '0x5b9b98a3aFC86878Fa3C162ED6577533beca9C5B', //head-glasses
  '0xA58D91CD6f91D8939b711CA63bc52c19d1c1dAc6': '0x800Df7196A6f84f845d616353fDE4FC619A9463B', //head-necklace
  '0xEa3d6AA0200949D5F9D1D14B8EFacE15C0380945': '0xC37a37f6764b13B488A62E694755039A753ca045', //background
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
  const filePath = './scripts/data/nonprd-suit-tattoo-minting-list.csv'; // Replace with your CSV file path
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
