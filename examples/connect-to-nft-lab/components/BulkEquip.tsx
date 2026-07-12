import { useAccount, useContractWrite } from "wagmi"
import { contracts } from "../contracts/constants"
import { ParentItem } from "../pages";

type BulkEquipProps = {
    contractAddress: `0x${string}`
    abi: any;
    name: string
   parentItems: ParentItem[]
}


export function BulkEquipBtn({contractAddress, abi, name, parentItems}: BulkEquipProps) {
    const { address, isConnected } = useAccount()
    const equipArgs = parentItems.filter((item) => item.isSelected).map((item) => ([item.childAddress, item.childTokenId]));
    const { data, isLoading, isSuccess, write } = useContractWrite({
        address: contractAddress,
        abi: abi,
        functionName: 'bulkEquip',
        args: [contracts['nftSoul'].address, 44, 2, equipArgs]
      })
    return (
        <div>
          <button onClick={() => write()}>Bulk Equip</button>
          {isLoading && <div>Loading...</div>}
          {isSuccess && <div>Transaction: {JSON.stringify(data)}</div>}
        </div>
      )
}
