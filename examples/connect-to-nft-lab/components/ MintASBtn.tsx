import { useAccount, useContractWrite } from "wagmi"
import { contracts } from "../contracts/constants"


export function MintASBtn() {
    const { address, isConnected } = useAccount()
    const { data, isLoading, isSuccess, write } = useContractWrite({
        address: contracts.nftSoul.address,
        abi: contracts.nftSoul.abi,
        functionName: 'mint',
        args: [address]
      })
    return (
        <div>
          <button onClick={() => write()}>Mint AS</button>
          {isLoading && <div>Loading...</div>}
          {isSuccess && <div>Transaction: {JSON.stringify(data)}</div>}
        </div>
      )
}
