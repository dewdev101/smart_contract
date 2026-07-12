import { BigNumber, Wallet, providers } from "ethers";
import { Airdropper } from "../../typechain-types";
import { ethers } from "hardhat";

async function main() {
    // const rpc =  await new providers.JsonRpcProvider('https://aster-rpc-nonprd.arisetech.dev')
    // const wallet = new Wallet( process.env.PRIVATE_KEY ?? '', rpc);
    // const airdropper: Airdropper = new Airdropper()
    const airdropperFactory = await ethers.getContractFactory("Airdropper")
    const airdropper: Airdropper = airdropperFactory.attach('0xE8673dc9520600516c449EC040af2e2A1732060C')
    const addresses: string[] = []
    const amounts: number[] = []
    for (let i = 0 ; i < 5000 ; i ++ ){
        addresses.push('0xC01AeE67e6c70939D770619Acf19c7758d7Bc838')
        amounts.push(1)
    }
    const tx = await airdropper.batchTransfer("","",addresses, amounts, {
        gasLimit: BigNumber.from("0x1fffffffffffff")
    });
    await tx.wait();
    console.log("tx", tx)
}



main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
