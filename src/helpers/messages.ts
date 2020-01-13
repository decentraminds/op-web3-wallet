// import { IProcessMessages } from './types'

const processMessages = {
  loginWallet: [
    "<br />Connecting to Wallet",
    "<br />Connecting to Marketplace Network",
    "<br />Getting 3box Profile"
  ],
  loginBurner: [
    "<br />Generating Burner Wallet",
    "<br />Connecting to the Network",
    "<br />Connecting to Marketplace Network",
    "<br />Getting 3box Profile"
  ],
  toggleUniswap: ["<br />Opening Uniswap Exchange"],
  openBox: [
    "<br />Requesting Access to 3box",
    "<br />Syncing data",
    "<br />Opening Marketplace Space"
  ],
  publishAsset: [
    "<br />Encrypting files",
    "<br />Generating proof",
    "<br />Registering DID",
    "<br />Storing DDO"
  ],
  consumeAsset: [
    "<br />Asking for agreement signature",
    "<br />Agreement initialized",
    "<br />Asking for two payment confirmations",
    "<br />Payment confirmed. Requesting access",
    "<br /> Access granted. Consuming file"
    // 'Decrypting file URL...',
  ]
};

export default processMessages;
