import { createPublicClient, http } from "viem";
import { bsc, mainnet, base } from "viem/chains";
import { env } from "../../config/env.js";

const rpcMap: Record<string, string | undefined> = {
  "56": env.CHAIN_RPC_56,
  "1": env.CHAIN_RPC_1,
  "8453": env.CHAIN_RPC_8453
};

const chainMap: Record<string, any> = {
  "56": bsc,
  "1": mainnet,
  "8453": base
};

export const getClient = (chainId: string) => {
  const rpcUrl = rpcMap[chainId];
  const chain = chainMap[chainId];

  if (!rpcUrl || !chain) {
    throw new Error(`Unsupported or missing RPC for chainId=${chainId}`);
  }

  return createPublicClient({ chain, transport: http(rpcUrl) });
};
