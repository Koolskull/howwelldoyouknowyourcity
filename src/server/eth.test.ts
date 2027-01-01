import { expect, test } from "bun:test";
import { secp256k1 } from "@noble/curves/secp256k1.js";
import { keccak_256 } from "@noble/hashes/sha3.js";
import { bytesToHex } from "@noble/hashes/utils.js";
import { ethMessageHash, recoverAddress, walletMessage } from "./eth";

test("an Ethereum personal_sign recovers the signer", () => {
  const { secretKey } = secp256k1.keygen();
  const pub = secp256k1.getPublicKey(secretKey, false);
  const expected = `0x${bytesToHex(keccak_256(pub.slice(1)).slice(-20))}`;
  const message = walletMessage("nonce-test");
  const hash = ethMessageHash(message);
  const recovered = secp256k1.sign(hash, secretKey, { prehash: false, format: "recovered" });
  const ethSig = new Uint8Array(65);
  ethSig.set(recovered.subarray(1), 0);
  ethSig[64] = recovered[0]! + 27;
  expect(recoverAddress(message, `0x${bytesToHex(ethSig)}`)).toBe(expected);
});
