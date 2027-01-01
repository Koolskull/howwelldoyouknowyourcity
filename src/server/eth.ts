import { secp256k1 } from "@noble/curves/secp256k1.js";
import { keccak_256 } from "@noble/hashes/sha3.js";
import { bytesToHex, hexToBytes, utf8ToBytes } from "@noble/hashes/utils.js";

export function ethMessageHash(message: string): Uint8Array {
  const msg = utf8ToBytes(message);
  const prefix = utf8ToBytes(`\x19Ethereum Signed Message:\n${msg.length}`);
  const joined = new Uint8Array(prefix.length + msg.length);
  joined.set(prefix);
  joined.set(msg, prefix.length);
  return keccak_256(joined);
}

export function recoverAddress(message: string, signatureHex: string): string {
  const hex = signatureHex.startsWith("0x") ? signatureHex.slice(2) : signatureHex;
  const sig = hexToBytes(hex);
  if (sig.length !== 65) throw new Error("signature must be 65 bytes");
  let recovery = sig[64]!;
  if (recovery >= 27) recovery -= 27;
  if (recovery !== 0 && recovery !== 1) throw new Error("bad recovery id");
  const noble = new Uint8Array(65);
  noble[0] = recovery;
  noble.set(sig.subarray(0, 64), 1);
  const compressed = secp256k1.recoverPublicKey(noble, ethMessageHash(message), { prehash: false });
  const uncompressed = secp256k1.Point.fromBytes(compressed).toBytes(false);
  const addr = keccak_256(uncompressed.subarray(1)).slice(-20);
  return `0x${bytesToHex(addr)}`;
}

export function walletMessage(nonce: string): string {
  return `howwelldoyouknowyourcity.com wants you to sign in.\n\nNonce: ${nonce}`;
}
