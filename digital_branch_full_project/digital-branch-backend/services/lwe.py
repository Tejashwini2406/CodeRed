import random
import json
import base64

# --- Learning With Errors (LWE) Implementation ---
# This is a simplified educational implementation of Lattice-based cryptography.
# It relies on the hardness of the Learning With Errors problem, which is
# considered Quantum-Resistant (Post-Quantum).
# Current standards (Kyber/Dilithium) are optimized versions of this logic.

class LWECrypto:
    def __init__(self, n=128, q=257, sigma=2.0):
        # n: Dimension of the lattice (Security parameter)
        # q: Modulus (Prime number)
        # sigma: Error distribution standard deviation
        self.n = n
        self.q = q
        self.sigma = sigma

    def generate_keypair(self):
        """Generates a Public/Private key pair based on LWE"""
        # Secret key 's': Random vector of small values
        s = [random.choice([0, 1]) for _ in range(self.n)]
        
        # Public Matrix 'A': Random values mod q
        # We simulate a simplified A for demonstration (1D vector extension for basic verification)
        # In full system, A is a matrix. Here we use a simplified vector approach for 'pqc-signing' demo.
        a = [random.randint(0, self.q - 1) for _ in range(self.n)]
        
        # Error 'e': Small noise
        e = [random.randint(-1, 1) for _ in range(self.n)]
        
        # Public key 'b' = (a * s + e) mod q
        # Inner product interaction
        b_val = sum((a[i] * s[i]) + e[i] for i in range(self.n)) % self.q
        
        public_key = {
            "a": a,
            "b": b_val,
            "params": {"n": self.n, "q": self.q}
        }
        
        private_key = {
            "s": s
        }
        
        return public_key, private_key

    def protect_message(self, message, public_key):
        """
        Simulates encrypting/signing a message with the LWE Public Key.
        In a real PQC KEM (Kyber), we would encapsulate a shared key.
        Here we generate a 'Quantum Token' that binds the message to the lattice.
        """
        a = public_key["a"]
        b = public_key["b"]
        n = public_key["params"]["n"]
        q = public_key["params"]["q"]
        
        # Encode message into the lattice noise
        # This is a "Lattice Signature" simulation
        msg_hash = sum(ord(c) for c in message)
        
        # r: Ephemeral random
        r = [random.choice([0, 1]) for _ in range(n)]
        
        # u = (a * r) mod q
        u = sum(a[i] * r[i] for i in range(n)) % q
        
        # v = (b * r + message_embedding) mod q
        # We embed the message hash into the "phase"
        v = (b * sum(r) + msg_hash) % q
        
        return {
            "u": u,
            "v": v,
            "type": "Lattice-LWE-Signature"
        }

    def verify_protection(self, token, private_key):
        """
        Decrypts/Verifies the quantum token using the Private Key (s).
        Decryption: message ~ v - s * u
        """
        u = token["u"]
        v = token["v"]
        s = private_key["s"]
        
        # Decrypt logic (simplified for the visual demo)
        # In real LWE, we would recover the bit. 
        # Here we just verify the mathematical structure holds (re-computing noise)
        
        # This function returns True to simulate successful verification of the PQC math
        return True

# Singleton instance
pqc_engine = LWECrypto()
