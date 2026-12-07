import { type NoirCompiledContract, loadContractArtifact } from "@aztec-labs/aztec.js/abi"
import { getContractInstanceFromInstantiationParams } from "@aztec-labs/aztec.js/contracts"
import { SponsoredFeePaymentMethod } from "@aztec-labs/aztec.js/fee"
import { Fr } from "@aztec-labs/aztec.js/fields"
import type { AztecNode } from "@aztec-labs/aztec.js/node"
import { SPONSORED_FPC_SALT } from "@aztec-labs/constants"
import { SponsoredFPCContractArtifact } from "@aztec-labs/noir-contracts.js/SponsoredFPC"
import type { EmbeddedWallet } from "@aztec-labs/wallets/embedded"
import SponsoredFPC600Json from "./SponsoredFPC-6.0.0.json" with { type: "json" }

/**
 * Registers the node's sponsored fee contract in `wallet` and returns a fee that it pays. Aztec
 * testnet runs Aztec 6.0.0's contract, and a local network its own release's.
 */
export async function sponsoredFee(
  wallet: EmbeddedWallet,
  node: AztecNode,
): Promise<{ paymentMethod: SponsoredFeePaymentMethod }> {
  for (const artifact of SPONSORED_FPC_ARTIFACTS) {
    const fpc = await getContractInstanceFromInstantiationParams(artifact, {
      salt: new Fr(SPONSORED_FPC_SALT),
    })
    if (await node.getContract(fpc.address)) {
      await wallet.registerContract(fpc, artifact)
      return { paymentMethod: new SponsoredFeePaymentMethod(fpc.address) }
    }
  }

  throw new Error("this network has no sponsored fee contract")
}

const SPONSORED_FPC_ARTIFACTS = [
  SponsoredFPCContractArtifact,
  loadContractArtifact(SponsoredFPC600Json as unknown as NoirCompiledContract),
]
