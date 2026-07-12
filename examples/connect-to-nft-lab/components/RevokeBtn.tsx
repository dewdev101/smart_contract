import { useAccount, useContractWrite } from "wagmi"
import { contracts } from "../contracts/constants"

type RevokeBtn = {
    contractAddress: `0x${string}`
    abi: any;
    name: string
}


export function RevokeBtn({contractAddress, abi, name}: RevokeBtn) {
    const { address, isConnected } = useAccount()
    const { data, isLoading, isSuccess, write } = useContractWrite({
        address: contractAddress,
        abi: abi,
        functionName: 'setApprovalForAll',
        args: [contracts['lab'].address, false]
      })
    return (
        <div>
          <button onClick={() => write()}>Revoke {name}</button>
          {isLoading && <div>Loading...</div>}
          {isSuccess && <div>Transaction: {JSON.stringify(data)}</div>}
        </div>
      )
}
