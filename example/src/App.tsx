import * as React from 'react'
import styled from 'styled-components'
import Web3 from 'web3'
import OPWallet from 'op-web3-wallet'
import Button from './components/Button'
import Column from './components/Column'
import Wrapper from './components/Wrapper'
// import Modal from './components/Modal'
import Header from './components/Header'
// import Loader from './components/Loader'
// import AccountAssets from './components/AccountAssets'
// import { apiGetAccountAssets } from './helpers/api'
// import {
//   hashPersonalMessage,
//   recoverPublicKey,
//   recoverPersonalSignature,
//   formatTestTransaction
// } from './helpers/utilities'
import { IAssetData } from './helpers/types'
import { fonts } from './styles'
import asset from './assets/asset'

import { opOptions, faucetURI } from './config'

const SLayout = styled.div`
  position: relative;
  width: 100%;
  min-height: 100vh;
  text-align: center;
`

const SContent = styled(Wrapper)`
  width: 100%;
  height: 100%;
  padding: 0 16px;
`

// const SContainer = styled.div`
//   height: 100%;
//   min-height: 200px;
//   display: flex;
//   flex-direction: column;
//   justify-content: center;
//   align-items: center;
//   word-break: break-word;
// `

// const SLanding = styled(Column)`
//   height: 600px;
// `
const SLanding = styled(Column)`
  height: 0px;
`

// const SModalContainer = styled.div`
//   width: 100%;
//   position: relative;
//   word-wrap: break-word;
// `

// const SModalTitle = styled.div`
//   margin: 1em 0;
//   font-size: 20px;
//   font-weight: 700;
// `

// const SModalParagraph = styled.p`
//   margin-top: 30px;
// `

// const SBalances = styled(SLanding)`
//   height: 100%;
//   & h3 {
//     padding-top: 30px;
//   }
// `

// const STable = styled(SContainer)`
//   flex-direction: column;
//   text-align: left;
// `

// const SRow = styled.div`
//   width: 100%;
//   display: flex;
//   margin: 6px 0;
// `

// const SKey = styled.div`
//   width: 30%;
//   font-weight: 700;
// `

// const SValue = styled.div`
//   width: 70%;
//   font-family: monospace;
// `

const STestButtonContainer = styled.div`
  width: 100%;
  display: flex;
  justify-content: center;
  align-items: center;
  flex-wrap: wrap;
`

const STestButton = styled(Button)`
  border-radius: 8px;
  font-size: ${fonts.size.medium};
  height: 44px;
  width: 100%;
  max-width: 175px;
  margin: 12px;
`

interface IAppState {
  fetching: boolean
  address: string
  web3: any
  connected: boolean
  chainId: number
  networkId: number
  assets: IAssetData[]
  showModal: boolean
  pendingRequest: boolean
  result: any | null
  wallet: any
  ocean: any
  ethBalance: number
  ocnBalance: number
  results: any[]
}

const INITIAL_STATE: IAppState = {
  fetching: false,
  address: '',
  web3: null,
  connected: false,
  chainId: -1,
  networkId: 1,
  assets: [],
  showModal: false,
  pendingRequest: false,
  result: null,
  wallet: null,
  ocean: null,
  ethBalance: 0,
  ocnBalance: 0,
  results: []
}

class App extends React.Component<any, any> {
  public state: IAppState = {
    ...INITIAL_STATE
  }

  public componentDidMount() {
    this.mountWallet();
    setInterval(() => this.getBalance(), 5000);
  }

  public mountWallet = () => {
    const wallet = new OPWallet.Core({
      mkplId: "DecentramindsMkpl",
      network: 'nile',
      walletOptions: {
        portisEnabled: process.env.REACT_APP_PORTIS_APP_ID ? true:false,
        portisAppId: process.env.REACT_APP_PORTIS_APP_ID,
        torusEnabled: true
      },
      oceanOptions: {
        enabled: true,
        settings: opOptions,
        faucetURI
      }
    })
    wallet.on("web3connected", (provider: any) => {
      this.onConnect(provider);
    });
    wallet.on("oceanconnected", (ocean: any) => {
      this.pluginOCean(ocean);
      this.getBalance();
    });
    wallet.on("boxconnected", (box: any) => {
      console.log('3box instance', box);
    });
    wallet.on("disconnect", () => {
      this.setState(this.setState({
        fetching: false,
        address: '',
        web3: null,
        connected: false,
        chainId: -1,
        networkId: 1,
        assets: [],
        showModal: false,
        pendingRequest: false,
        result: null,
        ocean: null,
        ethBalance: 0,
        ocnBalance: 0,
        results: []
      }), () => console.log('Disconnected from wallet'))
    });
    wallet.on("close", () => console.log('Wallet closed'));
    wallet.on("error", (error: Error) => {
      console.error(error); // tslint:disable-line
    });

    this.setState({ wallet })
  }

  public toggleWallet = () => {
    const { wallet } = this.state;
    if (wallet) {
      wallet.toggleModal();
    } else {
      this.mountWallet();
    }
  }

  public onConnect = async (provider: any) => {
    const web3: any = new Web3(provider)

    const accounts = await web3.eth.getAccounts()

    const address = accounts[0]

    const networkId = await web3.eth.net.getId()

    web3.eth.extend({
      methods: [
        {
          name: 'chainId',
          call: 'eth_chainId',
          outputFormatter: web3.utils.hexToNumber
        }
      ]
    })

    const chainId = await web3.eth.chainId()

    console.log('CHAINID', chainId)

    await this.setState({
      web3,
      connected: true,
      address,
      chainId,
      networkId
    })
    // await this.getAccountAssets()
  }

  public pluginOCean = async (ocean: any) => {
    await this.setState({ ocean })
  }

  // public getAccountAssets = async () => {
  //   const { address, chainId } = this.state
  //   this.setState({ fetching: true })
  //   try {
  //     // get account balances
  //     const assets = await apiGetAccountAssets(address, chainId)

  //     await this.setState({ fetching: false, assets })
  //   } catch (error) {
  //     console.error(error) // tslint:disable-line
  //     await this.setState({ fetching: false })
  //   }
  // }

  public toggleModal = () => this.setState({ showModal: !this.state.showModal })

  // public testSendTransaction = async () => {
  //   const { web3, address, chainId } = this.state

  //   if (!web3) {
  //     return
  //   }

  //   const tx = await formatTestTransaction(address, chainId)

  //   try {
  //     // open modal
  //     this.toggleModal()

  //     // toggle pending request indicator
  //     this.setState({ pendingRequest: true })

  //     // @ts-ignore
  //     function sendTransaction(_tx: any) {
  //       return new Promise((resolve, reject) => {
  //         web3.eth
  //           .sendTransaction(_tx)
  //           .once('transactionHash', (txHash: string) => resolve(txHash))
  //           .catch((err: any) => reject(err))
  //       })
  //     }

  //     // send transaction
  //     const result = await sendTransaction(tx)

  //     // format displayed result
  //     const formattedResult = {
  //       method: 'eth_sendTransaction',
  //       txHash: result,
  //       from: address,
  //       to: address,
  //       value: '0 ETH'
  //     }

  //     // display result
  //     this.setState({
  //       web3,
  //       pendingRequest: false,
  //       result: formattedResult || null
  //     })
  //   } catch (error) {
  //     console.error(error) // tslint:disable-line
  //     this.setState({ web3, pendingRequest: false, result: null })
  //   }
  // }

  // public testSignMessage = async () => {
  //   const { web3, address } = this.state

  //   if (!web3) {
  //     return
  //   }

  //   // test message
  //   const message = 'My email is john@doe.com - 1537836206101'

  //   // hash message
  //   const hash = hashPersonalMessage(message)

  //   try {
  //     // open modal
  //     this.toggleModal()

  //     // toggle pending request indicator
  //     this.setState({ pendingRequest: true })

  //     // send message
  //     const result = await web3.eth.sign(hash, address)

  //     // verify signature
  //     const signer = recoverPublicKey(result, hash)
  //     const verified = signer.toLowerCase() === address.toLowerCase()

  //     // format displayed result
  //     const formattedResult = {
  //       method: 'eth_sign',
  //       address,
  //       signer,
  //       verified,
  //       result
  //     }

  //     // display result
  //     this.setState({
  //       web3,
  //       pendingRequest: false,
  //       result: formattedResult || null
  //     })
  //   } catch (error) {
  //     console.error(error) // tslint:disable-line
  //     this.setState({ web3, pendingRequest: false, result: null })
  //   }
  // }

  // public testSignPersonalMessage = async () => {
  //   const { web3, address } = this.state

  //   if (!web3) {
  //     return
  //   }

  //   // test message
  //   const message = 'My email is john@doe.com - 1537836206101'

  //   // encode message (hex)
  //   const hexMsg = convertUtf8ToHex(message)

  //   try {
  //     // open modal
  //     this.toggleModal()

  //     // toggle pending request indicator
  //     this.setState({ pendingRequest: true })

  //     // send message
  //     const result = await web3.eth.personal.sign(hexMsg, address)

  //     // verify signature
  //     const signer = recoverPersonalSignature(result, message)
  //     const verified = signer.toLowerCase() === address.toLowerCase()

  //     // format displayed result
  //     const formattedResult = {
  //       method: 'personal_sign',
  //       address,
  //       signer,
  //       verified,
  //       result
  //     }

  //     // display result
  //     this.setState({
  //       web3,
  //       pendingRequest: false,
  //       result: formattedResult || null
  //     })
  //   } catch (error) {
  //     console.error(error) // tslint:disable-line
  //     this.setState({ web3, pendingRequest: false, result: null })
  //   }
  // }

  public resetApp = async () => {
    const { web3 } = this.state
    console.log('web3.currentProvider', web3.currentProvider) // tslint:disable-line
    if (web3 && web3.currentProvider && web3.currentProvider.close) {
      await web3.currentProvider.close()
    }
    // this.setState({ ...INITIAL_STATE })
    this.setState({
      fetching: false,
      address: '',
      web3: null,
      connected: false,
      chainId: -1,
      networkId: 1,
      assets: [],
      showModal: false,
      pendingRequest: false,
      result: null,
      ocean: null,
      ethBalance: 0,
      ocnBalance: 0,
      results: []
    })
  }

  public registerAsset = async () => {
    const { wallet } = this.state;
    wallet.toggleModal()
    try {
      const ddo = await wallet.publishAsset(asset);
      wallet.toggleModal()
      console.log(ddo)
      alert(
        'Asset successfully submitted. Look into your console to see the response DDO object.'
      )
    } catch (error) {
      wallet.toggleModal()
      // make readable errors
      console.error('error:', error.message)
    }
  }

  public searchAssets = async () => {
    try {
      const searchQuery = {
          offset: 5,
          page: 1,
          query: {
              text: 'dataset'
          },
          sort: {
              created: -1
          }
      }
      const search = await this.state.ocean.assets.query(searchQuery)
      this.setState({ results: search.results })
      console.log(search)
      alert(
        'Asset successfully retrieved. Look into your console to see the search response.'
      )
    } catch (error) {
      console.error(error.message)
    }
  }

  public requestFromFaucet = async (account: string) => {
    if (faucetURI && faucetURI.length > 0) {
      try {
          const url = `${faucetURI}/faucet`
          const response = await fetch(url, {
              method: 'POST',
              headers: {
                  Accept: 'application/json',
                  'Content-Type': 'application/json'
              },
              body: JSON.stringify({
                  address: account,
                  agent: 'web'
              })
          })
          return response.json()
      } catch (error) {
          console.error('requestFromFaucet', error.message)
      }
    }
  }

  public requestTokens = async () => {
    try {
      const accounts = await this.state.ocean.accounts.list()
      const { ethBalance, ocnBalance } = this.state
      if (ethBalance === 0) {
        await this.requestFromFaucet(accounts[0].id)
      }
      if (ocnBalance === 0) {
        await this.state.ocean.accounts.requestTokens(accounts[0], 10)
      }
      // this.getBalance()
    } catch (error) {
      console.error(error.message)
    }
  }

  public getBalance = async () => {
    const { ocean } = this.state
    if (ocean) {
      const accounts = await this.state.ocean.accounts.list()
      const account = accounts[0]
      const balance = await account.getBalance()
      const { eth, ocn } = balance
      this.setState({ ethBalance: Web3.utils.fromWei(eth.toString(10), 'ether'), ocnBalance: ocn })
    }
  }

  public consumeAsset = async () => {
    try {
      const { /*ocean,*/ wallet } = this.state
      // // get all accounts
      // const accounts = await ocean.accounts.list()
      // // get first asset from search results
      const consumeAsset = this.state.results[0]
      console.log('consumeAsset', consumeAsset)
      // // get service we want to execute
      // const service = consumeAsset.findServiceByType('access')
      // // order service agreement
      // const agreements = await ocean.keeper.conditions.accessSecretStoreCondition.getGrantedDidByConsumer(
      //     accounts[0].id
      // )
      // const agreement = agreements.find((element: any) => {
      //     return element.did === consumeAsset.id
      // })
      // let agreementId

      // if (agreement) {
      //     ;({ agreementId } = agreement)
      // } else {
      //     agreementId = await ocean.assets
      //         .order(consumeAsset.id, service.index, accounts[0])
      //         .next((publishingStep: number) => console.log('Hit next', publishingStep))
      // }
      // // const agreement = await this.state.ocean.assets.order(
      // //   consumeAsset.id,
      // //   service.serviceDefinitionId,
      // //   accounts[0]
      // // ).next((publishingStep: number) => console.log('Hit next', publishingStep))

      // // consume it
      // const index = 0 // Just the first file
      // const path = await ocean.assets.consume(
      //   agreementId,
      //   consumeAsset.id,
      //   service.index,
      //   accounts[0],
      //   '',
      //   index
      // )

      console.log('Wallet', wallet)
      this.toggleWallet()
      const path = await wallet.consumeAsset(consumeAsset, 0)
      console.log('Consumed Asset path', path)
    } catch (error) {
      console.error(error.message)
    }
    this.toggleWallet()
  }

  public render = () => {
    const {
      // assets,
      address,
      connected,
      chainId,
      // fetching,
      // showModal,
      // pendingRequest,
      // result,
      web3,
      ocean,
      ethBalance,
      ocnBalance,
      results
    } = this.state

    return (
      <SLayout>
        <Column maxWidth={1000} spanHeight>
          <Header
            connected={connected}
            address={address}
            chainId={chainId}
            killSession={this.resetApp}
            toggleWallet={this.toggleWallet}
          />
          <SContent>
              <SLanding center>
                <h3>
                  <span role="img" aria-label="squid">
                    🦑
                  </span>
                  <br /> My Little Ocean
                </h3>
              </SLanding>

              {!web3 ? (
                <SLanding center>
                  <STestButton left onClick={this.toggleWallet}>
                      {!ocean ? "Connect": "Connecting..."}
                  </STestButton>
                  {/* <OPWallet.Button
                    label={!ocean ? "Connect": "Connecting..."}
                    mkplId="DecentramindsMkpl"
                    network="nile"
                    walletOptions={{
                      portisEnabled: process.env.REACT_APP_PORTIS_APP_ID || false,
                      portisAppId: process.env.REACT_APP_PORTIS_APP_ID,
                      torusEnabled: true
                    }}
                    oceanOptions={{
                      enabled: true,
                      settings: opOptions,
                      faucetURI
                    }}
                    onWeb3Connected={(provider: any) => {
                      this.onConnect(provider)
                    }}
                    onOceanConnected={(ocean: any) => {
                      this.pluginOCean(ocean)
                      this.getBalance()
                    }}
                    onDisconnect={() => {
                      this.setState({
                        ocean: null, web3: null 
                      }, () => console.log('Disconnected from wallet'))
                    }}
                    onClose={() => {
                      // empty
                    }}
                    onError={(error: Error) => {
                      console.error(error) // tslint:disable-line
                    }}
                  /> */}
                </SLanding>
              ):(
                <>
                  <Column center>
                    <div style={{'marginTop': '50px'}}>
                      <span>
                        ETH Balance: {ethBalance}
                      </span>
                    </div>
                  </Column>
                  <Column center>
                    <div>
                      <span>
                        Ocean Tokens: {ocnBalance}
                      </span>
                    </div>
                  </Column>
                  <STestButtonContainer>
                    <STestButton left onClick={this.registerAsset} disabled={!ocean}>
                      {'Register Asset'}
                    </STestButton>

                    <STestButton left onClick={this.searchAssets} disabled={!ocean}>
                      {'Search assets'}
                    </STestButton>

                    <STestButton left onClick={this.requestTokens} disabled={!ocean || ocnBalance > 0}>
                      {'Ocean Faucet'}
                    </STestButton>

                    <STestButton left onClick={this.consumeAsset} disabled={!ocean || results.length === 0}>
                      {'Consume asset'}
                    </STestButton>
                  </STestButtonContainer>
                </>
              )}
          </SContent>
        </Column>
      </SLayout>

    )

    // return (
    //   <SLayout>
    //     <Column maxWidth={1000} spanHeight>
    //       <Header
    //         connected={connected}
    //         address={address}
    //         chainId={chainId}
    //         killSession={this.resetApp}
    //       />
    //       <SContent>
    //         {fetching ? (
    //           <Column center>
    //             <SContainer>
    //               <Loader />
    //             </SContainer>
    //           </Column>
    //         ) : !!assets && !!assets.length ? (
    //           <SBalances>
    //             <h3>Actions</h3>
    //             <Column center>
    //               <STestButtonContainer>
    //                 <STestButton left onClick={this.testSendTransaction}>
    //                   {'eth_sendTransaction'}
    //                 </STestButton>

    //                 <STestButton left onClick={this.testSignMessage}>
    //                   {'eth_sign'}
    //                 </STestButton>

    //                 <STestButton left onClick={this.testSignPersonalMessage}>
    //                   {'personal_sign'}
    //                 </STestButton>
    //               </STestButtonContainer>
    //             </Column>
    //             <h3>Balances</h3>
    //             <AccountAssets chainId={chainId} assets={assets} />{' '}
    //           </SBalances>
    //         ) : (
    //           <SLanding center>
    //             <h3>{`Test OP WEb3 Wallet`}</h3>
    //             <OPWallet.Button
    //               network="mainnet"
    //               providerOptions={{
    //                 // walletconnect: {
    //                 //   package: WalletConnectProvider,
    //                 //   options: {
    //                 //     infuraId: process.env.REACT_APP_INFURA_ID
    //                 //   }
    //                 // },
    //                 // portis: {
    //                 //   package: Portis,
    //                 //   options: {
    //                 //     id: process.env.REACT_APP_PORTIS_ID
    //                 //   }
    //                 // },
    //                 // fortmatic: {
    //                 //   package: Fortmatic,
    //                 //   options: {
    //                 //     key: process.env.REACT_APP_FORTMATIC_KEY
    //                 //   }
    //                 // }
    //                 // squarelink: {
    //                 //   package: Squarelink,
    //                 //   options: {
    //                 //     id: process.env.REACT_APP_SQUARELINK_ID
    //                 //   }
    //                 // },
    //                 // torus: {
    //                 //   package: Torus
    //                 // }
    //               }}
    //               onConnect={(provider: any) => {
    //                 this.onConnect(provider)
    //               }}
    //               onClose={() => {
    //                 // empty
    //               }}
    //               onError={(error: Error) => {
    //                 console.error(error) // tslint:disable-line
    //               }}
    //             />
    //           </SLanding>
    //         )}
    //       </SContent>
    //     </Column>
    //     <Modal show={showModal} toggleModal={this.toggleModal}>
    //       {pendingRequest ? (
    //         <SModalContainer>
    //           <SModalTitle>{'Pending Call Request'}</SModalTitle>
    //           <SContainer>
    //             <Loader />
    //             <SModalParagraph>
    //               {'Approve or reject request using your wallet'}
    //             </SModalParagraph>
    //           </SContainer>
    //         </SModalContainer>
    //       ) : result ? (
    //         <SModalContainer>
    //           <SModalTitle>{'Call Request Approved'}</SModalTitle>
    //           <STable>
    //             {Object.keys(result).map(key => (
    //               <SRow key={key}>
    //                 <SKey>{key}</SKey>
    //                 <SValue>{result[key].toString()}</SValue>
    //               </SRow>
    //             ))}
    //           </STable>
    //         </SModalContainer>
    //       ) : (
    //         <SModalContainer>
    //           <SModalTitle>{'Call Request Rejected'}</SModalTitle>
    //         </SModalContainer>
    //       )}
    //     </Modal>
    //   </SLayout>
    // )
  }
}

export default App
