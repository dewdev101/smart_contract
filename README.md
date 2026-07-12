# Instructions

1. Install packages with `yarn` or `npm i`
2. Test contracts compile: `yarn hardhat compile` (optional: try `yarn add --dev hardhat` after install if compile not work)
3. Check contract size: `yarn hardhat size-contracts`
4. Run tests: `yarn test`
5. Run prettier: `yarn prettier`
6. Copy .env.example into .env and set your variables
7. Use `contracts/`, `tests/` and `scripts/` to build your code.
8. Deploy on testnet: `yarn hardhat run scripts/deploy.ts --network moonbaseAlpha`
9. Verify contracts, using the contract address and arguments from previous step:
   ```
      yarn hardhat verify 0x.... --network moonbaseAlpha --contract contracts/SimpleEquippable.sol:SimpleEquippable --arguments ...
   ```

Remember to give credit to RMRK if you're using it's technology. Check the license and notice for more details.

# step to deploy nft contracts

1. update vendor in .env
   VENDOR_NON_PRD
   VENDOR_PRD
   CONTAINER_PRD
   CONTAINER_NON_PRD
2. update config in nft-soul-contract/deploy/config.ts
3. Run this command
   for prd
   ```
      make deploy-nft-prd
   ```
   for non-prd
   ```
      make deploy-nft-nonprd
   ```
4. inspect deployment log should not have ❌ Failed
5. verify contract from deployment log 'Verification json'

# Note for nft contrats deployment

the script will deploy contracts in sequence

1. Deploy token
2. Deploy airdrop
3. Deploy airdrop
4. Deploy reward item redeemer
5. Deploy nft station
6. Deploy nft soul
7. Deploy nft lab v2
8. Deploy catalog
9. Deploy component + add asset entry
10. Deploy asa + addEquippableAssetEntry
11. Deploy render utils
12. Deploy nft soul minting facade
13. Deploy GashaponV2
14. Add part slot for component (addPartList) (1-6)
15. Add part slot for accessory (addPartList) (7-16)
16. Add slot (addEquippableAssetEntry) for component (1-6)
17. Add slot (addEquippableAssetEntry) for accessory (7-40)
18. Set ValidParentForEquippableGroup for component
19. Set ValidParentForEquippableGroup for asa
20. Manage contributor in all asa for nft station
21. Manage contributor in nft soul for nft soul minting facade
22. Manage contributor in nft soul for nftLab
23. Manage contributor in component for nft soul minting facade
24. Manage contributor in hat accessory for gashaon v2
25. Manage contributor in gadget accessory for gashaon v2
26. Increase allowance for airdrop
27. Increase allowance for reward
28. Increase allowance for reward item redeemer
29. Add 17 assets in asa

---
