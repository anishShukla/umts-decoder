const UMTSSystemInformationDecoder = require('./umts_decoder.js');

const decoder = new UMTSSystemInformationDecoder();
decoder.setDebugMode(false);

// Replace with your captured hex payloads (spaces and case are OK)
const samples = {
  MIB: '0000000000000000',
  SIB1: '00000000000000000000000000000000',
  SIB5: '0000000000000000'
};

const results = decoder.decodeAll(samples);
console.log(JSON.stringify(results, null, 2));
