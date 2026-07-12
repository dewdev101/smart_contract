const { ethers } = require('hardhat');

async function main() {
  // Get the first signer from the Hardhat accounts
  const [deployer] = await ethers.getSigners();

  // Get the current nonce for the deployer's address
  const currentNonce = await ethers.provider.getTransactionCount(deployer.address);

  console.log(`Deployer Address: ${deployer.address}`);
  console.log(`Current Nonce: ${currentNonce}`);

  // Example transaction using the current nonce
  const tx = {
    to: '0xB8E074198007D347D745cf46Beb6F2894A2B055e', // Replace with the recipient address
    value: ethers.utils.parseEther('0.0'), // Amount to send
    nonce: currentNonce, // Use the current nonce
  };

  const transaction = await deployer.sendTransaction(tx);
  console.log(`Transaction Hash: ${transaction.hash}`);

  // Wait for the transaction to be mined
  await transaction.wait();
  console.log('Transaction confirmed.');
}

main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error(error);
    process.exit(1);
  });
