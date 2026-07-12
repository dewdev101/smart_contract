import { Dispatch, SetStateAction, useEffect, useState } from "react";
import { useAccount, useContractRead } from "wagmi";
import { useEthersProvider } from "./ethers";
import { ethers } from "ethers";
import { contracts } from "../contracts/constants";
import { ApproveBtn } from "./ApproveBtn";
import { RevokeBtn } from "./RevokeBtn";
import { ParentItem } from "../pages";

type CollectionBackpackProps = {
  contractAddress: `0x${string}`;
  abi: any;
  name: string;
  parentItems: ParentItem[];
  setParentItems: Dispatch<SetStateAction<ParentItem[]>>;
};

type Item = {
  name: string;
  address: string;
  tokenId: string;
  metadata: string;
  isApproved: string;
};

export function CollectionBackpack({
  abi,
  contractAddress,
  name,
  setParentItems,
}: CollectionBackpackProps) {
  const provider = useEthersProvider();
  const { address, isConnected } = useAccount()
  const [items, setItems] = useState<Item[]>([]);

  useEffect(() => {
    const fetchItems = async () => {
      const accessory = new ethers.Contract(contractAddress, abi, provider);
      const items: Item[] = []
      const parentItems: ParentItem[] = []
      const totalSupply = await accessory.totalSupply();
      for (let i = 0; i < totalSupply; i++) {
        const metadata = await accessory.tokenURI(i+1);
        const isApproved = (await accessory.isApprovedForAll(address,contracts["lab"].address));
        const item: Item = {
            name: name,
            address: contractAddress,
            tokenId: (i+1).toString(),
            metadata: metadata,
            isApproved: isApproved ? "true" : "false",
          }
          parentItems.push({
            childAddress: contractAddress,
            childTokenId: (i+1).toString(),
            isSelected: false,
          })
          items.push(item)
      }
        setItems(items);
        setParentItems(parentItems);
    };
    fetchItems();
  }, []);
  return (
    <ol>
      {items.map((item: Item, i) => {
        if(item.address === contractAddress) {
        return (
        <li key={i}>
          name:{item.name},address:{item.address},tokenId:{item.tokenId}
          isApproved:{item.isApproved},metadata:{item.metadata}
        </li>
      )}}
      )}
    </ol>
  );
}
