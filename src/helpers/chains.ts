import { IChainData } from "./types";

const supportedChains: IChainData[] = [
  {
    name: "Ethereum Mainnet",
    short_name: "eth",
    chain: "ETH",
    network: "mainnet",
    chain_id: 1,
    network_id: 1,
    marketplace_network: false,
    rpc_url: "https://mainnet.infura.io/v3/efe2d9ee8dd74c9b87b6c9e65bc785d7"
  },
  {
    name: "Ethereum Ropsten",
    short_name: "rop",
    chain: "ETH",
    network: "ropsten",
    chain_id: 3,
    network_id: 3,
    marketplace_network: false,
    rpc_url: "https://ropsten.infura.io/v3/"
  },
  {
    name: "Ethereum Rinkeby",
    short_name: "rin",
    chain: "ETH",
    network: "rinkeby",
    chain_id: 4,
    network_id: 4,
    marketplace_network: false,
    rpc_url: "https://rinkeby.infura.io/v3/"
  },
  {
    name: "Ethereum Görli",
    short_name: "gor",
    chain: "ETH",
    network: "goerli",
    chain_id: 5,
    network_id: 5,
    marketplace_network: false,
    rpc_url: "https://rpc.goerli.mudit.blog/v3/"
  },
  {
    name: "Ethereum Kovan",
    short_name: "kov",
    chain: "ETH",
    network: "kovan",
    chain_id: 42,
    network_id: 42,
    marketplace_network: false,
    rpc_url: "https://kovan.infura.io/v3/"
  },
  {
    name: "Ethereum Classic Mainnet",
    short_name: "etc",
    chain: "ETC",
    network: "mainnet",
    chain_id: 61,
    network_id: 1,
    marketplace_network: false,
    rpc_url: "https://ethereumclassic.network"
  },
  {
    name: "POA Network Sokol",
    short_name: "poa",
    chain: "POA",
    network: "sokol",
    chain_id: 77,
    network_id: 1,
    marketplace_network: false,
    rpc_url: "https://sokol.poa.network"
  },
  {
    name: "POA Network Core",
    short_name: "skl",
    chain: "POA",
    network: "core",
    chain_id: 99,
    network_id: 2,
    marketplace_network: false,
    rpc_url: "https://core.poa.network"
  },
  {
    name: "xDAI Chain",
    short_name: "xdai",
    chain: "xDAI",
    network: "xdai",
    chain_id: 100,
    network_id: 100,
    marketplace_network: false,
    rpc_url: "https://dai.poa.network"
  },
  {
    name: "Pacific (Ocean)",
    short_name: "eth",
    chain: "PETH",
    network: "pacific",
    chain_id: 846353,
    network_id: 846353,
    marketplace_network: true,
    rpc_url: "https://pacific.oceanprotocol.com",
    subgraph_graphql_endpoint:
      "http://127.0.0.1:8000/subgraphs/name/santteegt/oceanprotocol-subgraph"
  },
  {
    name: "Spree Testnet (Ocean)",
    short_name: "spree",
    chain: "SETH",
    network: "spree",
    chain_id: 8996,
    network_id: 8996,
    marketplace_network: true,
    rpc_url: "http://0.0.0.0:8545",
    subgraph_graphql_endpoint:
      "http://127.0.0.1:8000/subgraphs/name/santteegt/oceanprotocol-subgraph"
  },
  {
    name: "Nile Testnet (Ocean)",
    short_name: "nile",
    chain: "NETH",
    network: "nile",
    chain_id: 8995,
    network_id: 8995,
    marketplace_network: true,
    rpc_url: "https://nile.dev-ocean.com"
  },
  {
    name: "Unknown",
    short_name: "unknown",
    chain: "ETH",
    network: "local",
    chain_id: -1,
    network_id: -1,
    marketplace_network: true,
    rpc_url: "http://0.0.0.0:8545",
    subgraph_graphql_endpoint:
      "http://127.0.0.1:8000/subgraphs/name/santteegt/oceanprotocol-subgraph"
  }
];

export default supportedChains;
