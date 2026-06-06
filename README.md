# UMTS System Information Decoder

A lightweight JavaScript library for decoding UMTS **MIB** and **SIB** hex payloads. It provides safe hex handling, best-effort PLMN detection, and structured placeholders for common system information blocks — without external dependencies.

> **Note:** UMTS SIBs are ASN.1 PER encoded per [3GPP TS 25.331](https://www.3gpp.org/DynaReport/25331.htm). Full spec-compliant decoding is complex. This module focuses on practical handling of raw hex captures with light metadata and PLMN scanning.

## Features

- **Zero dependencies** — pure JavaScript, works in Node.js and the browser
- **MIB and SIB1 PLMN detection** — byte-level BCD-style MCC/MNC scanning
- **Common SIB support** — MIB, SIB1, SIB2, SIB3, SIB5, SIB7, SIB11, SIB19, SB1
- **Batch decoding** — decode multiple blocks in one call via `decodeAll`
- **Robust hex input** — accepts spaced or unspaced hex strings; validates length and characters

## Requirements

- **Node.js** 12 or later (for `require` / `module.exports`)
- **Or any modern browser** when loaded as a script tag (no bundler required)

No `npm install` is needed — there are no runtime dependencies.

## Installation

### Node.js

Clone or copy this repository, then require the module:

```bash
git clone https://github.com/anishShukla/umts-decoder.git
cd umts-decoder
```

```javascript
const UMTSSystemInformationDecoder = require('./umts_decoder.js');
```

### Browser

```html
<script src="umts_decoder.js"></script>
<script>
  const decoder = new UMTSSystemInformationDecoder();
</script>
```

## Quick start

```javascript
const UMTSSystemInformationDecoder = require('./umts_decoder.js');

const decoder = new UMTSSystemInformationDecoder();

// Decode MIB with PLMN guess
const mib = decoder.decodeMIB('YOUR_MIB_HEX_HERE');
console.log(mib);

// Decode SIB1
const sib1 = decoder.decodeSIB1('YOUR_SIB1_HEX_HERE');
console.log(sib1.plmnGuess);

// Decode multiple blocks at once
const results = decoder.decodeAll({
  MIB: 'YOUR_MIB_HEX_HERE',
  SIB1: 'YOUR_SIB1_HEX_HERE',
  SIB5: 'YOUR_SIB5_HEX_HERE',
  SIB7: 'YOUR_SIB7_HEX_HERE'
});
console.log(results);
```

Run the included example:

```bash
node example.js
```

## API

### `new UMTSSystemInformationDecoder()`

Creates a decoder instance.

### `setDebugMode(enabled)`

Enable or disable debug logging.

### `hexToBytes(hex)` / `bytesToHex(bytes)`

Convert between hex strings and byte arrays.

### `decodeMIB(hex)`

Returns MIB metadata plus a best-effort `plmnGuess` from the payload.

### `decodeSIB1(hex)`

Returns SIB1 metadata plus a best-effort `plmnGuess`.

### Individual SIB decoders

| Method | Description |
|--------|-------------|
| `decodeSIB2(hex)` | SIB2 raw preview |
| `decodeSIB3(hex)` | SIB3 raw preview |
| `decodeSIB5(hex)` | SIB5 raw preview |
| `decodeSIB7(hex)` | SIB7 raw preview |
| `decodeSIB11(hex)` | SIB11 raw preview |
| `decodeSIB19(hex)` | SIB19 raw preview |
| `decodeSB1(hex)` | Scheduling Block SB1 raw preview |

### `decodeGeneric(name, hex)`

Safe decoder for any named block — returns length, hex, and a byte preview.

### `decodeAll(map)`

Decodes an object of block names to hex strings, e.g. `{ MIB: '...', SIB1: '...' }`.

Recognized keys: `MIB`, `SIB1`, `SIB2`, `SIB3`, `SIB5`, `SIB7`, `SIB11`, `SIB19`, `SB1`, and any custom name via `decodeGeneric`.

### `tryDecodePLMNFromBytes(bytes)`

Scans a byte array for GSM/UMTS-style BCD PLMN sequences. Returns `{ offset, mcc, mnc, country, operator }` or `null`.

## Response shape (examples)

**MIB / SIB1**

```json
{
  "name": "MIB",
  "lengthBytes": 8,
  "lengthBits": 64,
  "rawBytesPreview": [0, 0, 0, 0, 0, 0, 0, 0],
  "rawHex": "0000000000000000",
  "plmnGuess": {
    "offset": 0,
    "mcc": "604",
    "mnc": "00",
    "country": "Morocco",
    "operator": "Inwi"
  }
}
```

**Other SIBs (SIB5, SIB7, etc.)**

```json
{
  "name": "SIB5",
  "lengthBytes": 8,
  "lengthBits": 64,
  "rawBytesPreview": [0, 0, 0, 0, 0, 0, 0, 0],
  "rawHex": "0000000000000000"
}
```

## Limitations

- Does not perform full ASN.1 PER decode of UMTS RRC messages.
- PLMN detection is heuristic byte-level BCD scanning, not bit-aligned PER field extraction.
- MIB/SIB2+ return raw previews and metadata; detailed field parsing is not implemented.
- Built-in MCC/country and operator lookup tables cover a small subset of networks and can be extended in source.

## Project structure

```
umts-decoder/
├── umts_decoder.js   # Main decoder (single file, no dependencies)
├── example.js        # Usage example
├── package.json
├── README.md
└── .gitignore
```

## License

MIT

## Contributing

Issues and pull requests are welcome. When submitting hex samples, please use anonymized or synthetic payloads where possible.

## References

- [3GPP TS 25.331](https://www.3gpp.org/DynaReport/25331.htm) — UTRAN RRC Protocol specification
- [3GPP TS 25.213](https://www.3gpp.org/DynaReport/25213.htm) — Spreading and modulation (UMTS physical layer)
