import { useAccount, useContractRead } from "wagmi";
import { contracts } from "../contracts/constants";
import { useState } from "react";

export function AStokenURI() {
    const { address, isConnected } = useAccount()
    const [ownerOf, setOwnerOf] = useState<string>('')
    const [isApproved, setIsApproved] = useState<string>('false')
    const { data, isError, isLoading } = useContractRead({
        abi: contracts.nftSoul.abi,
        address: contracts.nftSoul.address as `0x${string}`,
        functionName: 'ownerOf',
        args: [44],
        onSuccess(data: any) {

            console.log("ownerOf as token 1 data:", data)

            setOwnerOf(data)
        }
    })
    useContractRead({
        abi: contracts.nftSoul.abi,
        address: contracts.nftSoul.address as `0x${string}`,
        functionName: 'isApprovedForAll',
        args: [address, contracts['lab'].address],
        onSuccess(data: any) {
            console.log("approved:", data)
            setIsApproved(data ? "true" : "false")
        }
    })
    return (
        <div>
            <span>Current owner of AS token 1: {ownerOf}</span>
            <span>isApproved: {isApproved}</span>
        </div>
    )
}
