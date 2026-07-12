import { useAccount, useContractWrite } from "wagmi"
import { contracts } from "../contracts/constants"

type ApproveBtn = {
    contractAddress: `0x${string}`
    abi: any;
    name: string
}


export function ApproveBtn({contractAddress, abi, name}: ApproveBtn) {
    const { address, isConnected } = useAccount()
    const { data, isLoading, isSuccess, write } = useContractWrite({
        address: contractAddress,
        abi: abi,
        functionName: 'setApprovalForAll',
        args: [contracts['lab'].address, true]
      })
    return (
        <div>
          <button onClick={() => write()}>Approve {name}</button>
          {isLoading && <div>Loading...</div>}
          {isSuccess && <div>Transaction: {JSON.stringify(data)}</div>}
        </div>
      )
}
