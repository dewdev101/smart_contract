import { ethers } from "hardhat";
import { Airdropper } from "../typechain-types";

async function main() {
    await deployContracts();
}

async function deployContracts(): Promise<void> {
    console.log('Deploying airdropper contract')
    const contractFactory = await ethers.getContractFactory('Airdropper');
    const airdropper: Airdropper = await contractFactory.deploy();
    await airdropper.deployed();
    console.log(`Sample contracts deployed to ${airdropper.address}.`);
}

main().catch((error) => {
    console.error(error);
    process.exitCode = 1;
  });
