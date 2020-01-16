# Web3 Wallet for Data Marketplaces

A Web3 Wallet to enchance the user onboarding & UX when interacting with decentralized data markets built with Ocean Protocol

## Installation for devs

```
npm unlink
rm -Rf node_modules package-lock.json lib/
npm install
npm link
Specify the .json in `require(multicodec/src/base-table)` under `node_modules/cids/src/index` && `node_modules/ipfs-bitswap/src/types/message/index.js` (in the latter chance `name-table` for `base-table`)

npm run dev
```

## Production

* Build Wallet component

```
npm run build
```

* Test it on an example App

```
cd example
npm install
npm start
```

## Jupyter integration

See README documentation at [data_wallet/README](data_wallet/README)


## Collaboration

### Code contributions are welcome ❤️❤️❤️!

If you wish to support a new provider submit a issue to the repo or fork this repo and create a pull request.
