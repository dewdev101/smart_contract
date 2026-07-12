import { useAccount, useContractWrite } from "wagmi"
import { contracts } from "../contracts/constants"

type MintASABtnProps = {
    contractAddress: `0x${string}`
    abi: any;
    name: string
    variant: number
}


export function MintASABtn({contractAddress, abi, name, variant}: MintASABtnProps) {
    const { address, isConnected } = useAccount()
    const { data, isLoading, isSuccess, write } = useContractWrite({
        address: contractAddress,
        abi: abi,
        functionName: 'mint',
        args: [address, variant]
      })
    return (
        <div>
          <button onClick={() => write()}>Mint ASA {name} varaint: {variant}</button>
          {isLoading && <div>Loading...</div>}
          {isSuccess && <div>Transaction: {JSON.stringify(data)}</div>}
        </div>
      )
}
