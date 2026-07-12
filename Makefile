deploy-asa-prd:
	npx hardhat deploy --tags asa --network nftMainnet

compile :
	npx hardhat compile

clean :
	npx hardhat clean

deploy-nft-soul-prd :
	npx hardhat run scripts/1_deployNftSoulToLabPRD.ts --network nftMainnet

deploy-nft-nonprd :
	npx hardhat deploy --tags nft-nonprd --network nftMainnet
deploy-nft-prd :
	npx hardhat deploy --tags nft --network nftMainnet
