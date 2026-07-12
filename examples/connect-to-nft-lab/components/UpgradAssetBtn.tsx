import { useAccount, useContractWrite } from "wagmi"
import { contracts } from "../contracts/constants"

type UpgradeAssetBtnProps = {
    contractAddress: `0x${string}`
    abi: any;
    name: string
}


export function UpgradeAssetBtn({contractAddress, abi, name}: UpgradeAssetBtnProps) {
    const { address, isConnected } = useAccount()
    const { data, isLoading, isSuccess, write } = useContractWrite({
        address: contractAddress,
        abi: abi,
        functionName: 'upgradeNftSoul',
        args: [contracts['nftSoul'].address, 44]
      })
    return (
        <div>
          <button onClick={() => write()}>Upgrade Asset for NftSoul</button>
          {isLoading && <div>Loading...</div>}
          {isSuccess && <div>Transaction: {JSON.stringify(data)}</div>}
        </div>
      )
}
