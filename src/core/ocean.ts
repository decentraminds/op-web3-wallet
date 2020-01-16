import { Ocean, DDO /*, Logger*/ } from "@oceanprotocol/squid";
import axios from "axios";
import Web3 from "web3";
import { gql } from "apollo-boost";
import {
  IOPSettings,
  AquariusSearchQuery,
  AquariusQueryResult
} from "../helpers/types";

export async function provideOcean(web3Provider: Web3, opts: IOPSettings) {
  const config = {
    web3Provider,
    ...opts
  };
  return Ocean.getInstance(config);
}

//
// Faucet
//
export interface FaucetResponse {
  success: boolean;
  message: string;
  trxHash?: string;
}

export async function requestFromFaucet(account: string, faucetUri: string) {
  // try {
  const url = `${faucetUri}/faucet`;
  const response = await fetch(url, {
    method: "POST",
    headers: {
      Accept: "application/json",
      "Content-Type": "application/json"
    },
    body: JSON.stringify({
      address: account,
      agent: "commons"
    })
  });
  return response.json();
  // } catch (error) {
  //   Logger.error("requestFromFaucet", error.message);
  //   throw new Error(error);
  // }
}

export async function airdropOceanTokens(ocean: Ocean) {
  const accounts = await ocean.accounts.list();
  const activeAccount = accounts[0];
  await ocean.accounts.requestTokens(activeAccount, 10);
}

export async function getBalancefromOceanNetwork(ocean: Ocean) {
  const accounts = await ocean.accounts.list();
  const account = accounts[0];
  const balance = await account.getBalance();
  return balance;
}

const getDIDRegistryEvents = async (ocean: Ocean, account: string) => {
  try {
    return await ocean.keeper.didRegistry.getPastEvents(
      "DIDAttributeRegistered",
      {
        _owner: account
      }
    );
  } catch (error) {
    throw new Error(error);
  }
};

export const getAccountTotalAssets = (
  ocean: Ocean,
  account: string,
  graphqlClient?: any
) =>
  new Promise<number>(async (resolve, reject) => {
    if (graphqlClient) {
      try {
        const rs = await graphqlClient.query({
          query: gql`
            {
              didregistries(where: {owner: "${account}"}) {
                id
              }
            }
          `
        });
        resolve(rs.data.didregistries.length);
      } catch (error) {
        console.log("Error with graphql", error);
        getDIDRegistryEvents(ocean, account)
          .then(events => resolve(events.length))
          .catch(error => reject(error));
      }
    } else {
      getDIDRegistryEvents(ocean, account)
        .then(events => resolve(events.length))
        .catch(error => reject(error));
    }
  });

export const getAssetsByAccount = (
  ocean: Ocean,
  account: string,
  graphqlClient?: any
) =>
  new Promise<Array<any>>(async (resolve, reject) => {
    if (graphqlClient) {
      try {
        const rs = await graphqlClient.query({
          query: gql`
            {
              didregistries(where: {owner: "${account}"}) {
                id
                owner
                checksum
                value
                lastUpdatedBy
                providers
                lastBlockUpdated
              }
            }
          `
        });
        // resolve( rs.data.didregistries.map( async (event) => {
        //   return await ocean.assets.resolve(`did:op:${event.id.substring(2)}`)
        // }));
        resolve(rs.data.didregistries);
      } catch (error) {
        console.log("Error with graphql", error);
        // TODO: await ocean.assets.resolve(`did:op:${event.id.substring(2)}`)
        getDIDRegistryEvents(ocean, account)
          .then(events => resolve(events.map(event => event.returnValues)))
          .catch(error => reject(error));
      }
    } else {
      // TODO: await ocean.assets.resolve(`did:op:${event.id.substring(2)}`)
      getDIDRegistryEvents(ocean, account)
        .then(events =>
          resolve(
            events.map(event => {
              return {
                id: event.returnValues._did,
                owner: event.returnValues._owner,
                checksum: event.returnValues._checksum,
                value: event.returnValues._value,
                lastUpdatedBy: event.returnValues._lastUpdatedBy,
                lastBlockUpdated: event.returnValues._blockNumberUpdated
              };
            })
          )
        )
        .catch(error => reject(error));
    }
  });

export const getUserAssets = (
  ocean: Ocean,
  account: string,
  graphqlClient?: any
) =>
  new Promise<Array<DDO>>(async (resolve, reject) => {
    console.log("getUserAssets ****");
    try {
      const assetList = await getAssetsByAccount(ocean, account, graphqlClient);
      console.log("getUserAssets", assetList);
      const assets: Array<DDO> = [];
      for (const asset of assetList) {
        assets.push(
          await ocean.assets.resolve(`did:op:${asset.id.substring(2)}`)
        );
      }
      resolve(assets.filter((asset: DDO) => asset !== null));
    } catch (error) {
      reject(error);
    }
  });

export const getConsumedAssets = async (
  ocean: Ocean,
  account: string,
  graphqlClient: any
) => {
  try {
    if (graphqlClient) {
      const rs = await graphqlClient.query({
        query: gql`
          {
            serviceAgreements(where: {accessConsumer: "${account}"}, orderBy: lastBlockUpdated, orderDirection: desc) {
              id
              template
              did
              accessConsumer
              accessProvider
              lastBlockUpdated
            }
          }
        `
      });
      return rs.data.serviceAgreements;
    } else {
      // TODO: check if it works. Get DDOs as the fnc return DIDs only
      const assets =  await ocean.assets.consumerAssets(account);
      // return await Promise.all(assets.map((did:any) => ocean.aquarius.retrieveDDO(did)))
      const ddos = await Promise.all(assets.map(async (did:any) => {
          try {
              return await ocean.aquarius.retrieveDDO(did)
          } catch (err) {
              console.log(err)
              return null
          }
      }))
      return ddos.filter((did: any) => did !== null)
    }
  } catch (error) {
    throw new Error(error);
  }
};

// ============= Aquarius ============= //
const apiPath = "/api/v1/aquarius/assets/ddo";

const transformResult = (
  {
    results,
    page,
    total_pages: totalPages,
    total_results: totalResults
  }: any = {
    result: [],
    page: 0,
    total_pages: 0,
    total_results: 0
  }
): AquariusQueryResult => {
  return {
    results: (results || []).map(ddo => new DDO(ddo as DDO)),
    page,
    totalPages,
    totalResults
  };
};

export const queryMetadata = (
  query: AquariusSearchQuery,
  oceanOpts: IOPSettings
) =>
  new Promise<AquariusQueryResult>(async (resolve, reject) => {
    axios
      .post(`${oceanOpts.aquariusUri}${apiPath}/query`, query)
      .then((response: any) => {
        resolve(transformResult(...response.data));
      })
      .catch(error => reject(error));
  });

export const retrieveDDO = (did: string, oceanOpts: IOPSettings) =>
  new Promise<DDO>(async (resolve, reject) => {
    axios
      .get(`${oceanOpts.aquariusUri}${apiPath}/${did}`)
      .then((response: any) => {
        resolve(new DDO(response.data) as DDO);
      })
      .catch(error => reject(error));
  });
