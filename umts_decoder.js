// Minimal UMTS System Information Decoder (MIB/SIBs)
// Focus: safe hex handling, structure, and placeholders for key SIBs

class UMTSSystemInformationDecoder {
    constructor() {
        this.debug = false;
        this.mccCountries = {
            '604': 'Morocco',
            '234': 'United Kingdom',
            '262': 'Germany',
            '208': 'France',
            '310': 'United States'
        };
        this.operatorCodes = {
            '604': { '00': 'Inwi', '01': 'Orange Morocco', '02': 'Maroc Telecom', '20': 'Maroc Telecom' }
        };
    }

    setDebugMode(enabled) {
        this.debug = enabled;
    }

    hexToBytes(hex) {
        if (!hex || typeof hex !== 'string') {
            throw new Error('Hex input must be a non-empty string');
        }
        const clean = hex.replace(/\s+/g, '').toUpperCase();
        if (clean.length % 2 !== 0) {
            throw new Error(`Hex must have even length, got ${clean.length}`);
        }
        if (!/^[0-9A-F]*$/.test(clean)) {
            throw new Error('Hex contains invalid characters');
        }
        const out = [];
        for (let i = 0; i < clean.length; i += 2) {
            out.push(parseInt(clean.substr(i, 2), 16));
        }
        return out;
    }

    bytesToHex(bytes) {
        return bytes.map(b => b.toString(16).padStart(2, '0')).join('').toUpperCase();
    }

    // NOTE: UMTS SIBs are ASN.1 PER encoded. Full parsing is complex.
    // The following decoders validate and expose raw content with light metadata

    decodeGeneric(name, hex) {
        try {
            const bytes = this.hexToBytes(hex);
            return {
                name,
                lengthBytes: bytes.length,
                lengthBits: bytes.length * 8,
                rawBytesPreview: bytes.slice(0, 24),
                rawHex: hex
            };
        } catch (e) {
            return { name, error: e.message, rawHex: hex };
        }
    }

    // Very light PLMN try from BCD-like sequences (best-effort, not spec-robust)
    tryDecodePLMNFromBytes(bytes) {
        if (!bytes || bytes.length < 3) return null;
        const candidates = [];
        for (let i = 0; i <= bytes.length - 3; i++) {
            const b1 = bytes[i], b2 = bytes[i+1], b3 = bytes[i+2];
            const mcc1 = b1 & 0x0F, mcc2 = (b1 >> 4) & 0x0F, mcc3 = b2 & 0x0F;
            const mnc3 = (b2 >> 4) & 0x0F, mnc1 = b3 & 0x0F, mnc2 = (b3 >> 4) & 0x0F;
            const ok = [mcc1,mcc2,mcc3,mnc1,mnc2,mnc3].every(d => d <= 9 || d === 0xF);
            if (!ok) continue;
            const mcc = `${mcc2}${mcc1}${mcc3}`;
            const mnc = (mnc3 === 0xF || mnc3 > 9) ? `${mnc2}${mnc1}` : `${mnc2}${mnc1}${mnc3}`;
            if (/^\d{3}$/.test(mcc) && /^\d{2,3}$/.test(mnc)) {
                const country = this.mccCountries[mcc] || null;
                const operator = (this.operatorCodes[mcc] || {})[mnc] || null;
                candidates.push({ offset: i, mcc, mnc, country, operator });
            }
        }
        if (candidates.length === 0) return null;
        // Preference: if any candidate has MNC '00', prefer it (as per user note 60400)
        const mnc00 = candidates.find(c => c.mnc === '00');
        if (mnc00) return mnc00;
        return candidates[0];
    }

    decodeMIB(hex) {
        const base = this.decodeGeneric('MIB', hex);
        if (base.error) return base;
        const bytes = this.hexToBytes(hex);
        const plmnGuess = this.tryDecodePLMNFromBytes(bytes);
        return { ...base, plmnGuess };
    }

    decodeSIB1(hex) {
        const base = this.decodeGeneric('SIB1', hex);
        if (base.error) return base;
        const bytes = this.hexToBytes(hex);
        const plmnGuess = this.tryDecodePLMNFromBytes(bytes);
        return { ...base, plmnGuess };
    }

    decodeSIB2(hex) { return this.decodeGeneric('SIB2', hex); }
    decodeSIB3(hex) { return this.decodeGeneric('SIB3', hex); }
    decodeSIB5(hex) { return this.decodeGeneric('SIB5', hex); }
    decodeSIB7(hex) { return this.decodeGeneric('SIB7', hex); }
    decodeSIB11(hex) { return this.decodeGeneric('SIB11', hex); }
    decodeSIB19(hex) { return this.decodeGeneric('SIB19', hex); }
    decodeSB1(hex) { return this.decodeGeneric('SB1', hex); }

    decodeAll(inputMap) {
        const results = {};
        for (const [k, hex] of Object.entries(inputMap || {})) {
            try {
                switch (k.toUpperCase()) {
                    case 'MIB': results[k] = this.decodeMIB(hex); break;
                    case 'SIB1': results[k] = this.decodeSIB1(hex); break;
                    case 'SIB2': results[k] = this.decodeSIB2(hex); break;
                    case 'SIB3': results[k] = this.decodeSIB3(hex); break;
                    case 'SIB5': results[k] = this.decodeSIB5(hex); break;
                    case 'SIB7': results[k] = this.decodeSIB7(hex); break;
                    case 'SIB11': results[k] = this.decodeSIB11(hex); break;
                    case 'SIB19': results[k] = this.decodeSIB19(hex); break;
                    case 'SB1': results[k] = this.decodeSB1(hex); break;
                    default: results[k] = this.decodeGeneric(k, hex); break;
                }
            } catch (e) {
                results[k] = { name: k, error: e.message, rawHex: hex };
            }
        }
        return results;
    }
}

if (typeof module !== 'undefined' && module.exports) {
    module.exports = UMTSSystemInformationDecoder;
}


