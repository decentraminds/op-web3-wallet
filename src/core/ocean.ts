import { Ocean, DDO, Logger } from "@oceanprotocol/squid";
import Web3 from "web3";
import { gql } from 'apollo-boost'
import { IOPSettings } from "../helpers/types";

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
  try {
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
  } catch (error) {
    Logger.error("requestFromFaucet", error.message);
  }
}

export async function airdropOceanTokens(ocean: Ocean, activeAccount: any) {
  // const { ocean } = provider
  await ocean.accounts.requestTokens(activeAccount, 10);
}

export async function getBalancefromOceanNetwork(ocean: Ocean) {
  const accounts = await ocean.accounts.list()
  const account = accounts[0]
  const balance = await account.getBalance()
  return balance;
}

const getDIDRegistryEvents = async (ocean:Ocean, account: string) => {
  try {
    return await ocean.keeper.didRegistry.getPastEvents('DIDAttributeRegistered',
      {
        _owner: account
      }
    );
  } catch (error) {
    throw new Error(error);
    
  }
}

export const getAccountTotalAssets = (ocean: Ocean, account: string, graphqlClient?: any) =>
  new Promise<number>( async (resolve, reject) => {
    // try {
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
          console.log('Error with graphql', error)
          try {
            const events = await getDIDRegistryEvents(ocean, account);
            resolve(events.length);
          } catch(error) {
            reject(error);
          }
        }
      }
  })

export const getAssetsByAccount = (ocean: Ocean, account: string, graphqlClient?: any) =>
  new Promise<DDO[]>( async (resolve, reject) => {
    // try {
      
      if(graphqlClient) {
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
          resolve( rs.data.didregistries.map( async (event) =>
              await ocean.assets.resolve(`did:op:${event.id.substring(2)}`) ) );
        } catch(error) {
          console.log('Error with graphql', error)
          try {
            const events = await getDIDRegistryEvents(ocean, account);
            resolve( events.map( async (event) =>
              await ocean.assets.resolve(`did:op:${event.returnValues._did.substring(2)}`) ) );
          } catch(error) {
            reject(error);
          }
        }
      }
  })

export const getAssetsConsumed = async (ocean: Ocean, account: string, graphqlClient: any) => {
    try {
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
    } catch(error) {
      throw new Error(error);
    }
}
