import React from "react";
import Web3 from "web3";
import styled from "styled-components";
import { Ocean, DDO } from '@oceanprotocol/squid';
import Web3Connect from "web3connect";
import Portis from "@portis/web3";
import Torus from "@toruslabs/torus-embed";
import ApolloClient, { InMemoryCache } from 'apollo-boost';
import EditProfile from '3box-profile-edit-react';
import { provideOcean, getBalancefromOceanNetwork } from "./ocean";
import BoxUtils from './3box';
import BurnerWalletProvider  from './providers/BurnerWalletProvider';
import supportedChains from '../helpers/chains';
import processMessages from '../helpers/messages';
import { Widget } from './context';
import Modal from "../components/Modal";
import UniswapExchange from "../components/UniswapExchange";
// import { IProviderOptions  IProviderCallback }
import { IWalletOptions, OceanOptions }from "../helpers/types";
// import {
  // isMobile,
  // getInjectedProviderName
// } from "../helpers/utils";
// import connectors from "./connectors";
import EventManager from "./events";
// import { providerPackages } from "../providers";

const WEB3_WALLET_MODAL_ID = "OCEAN_WALLET_MODAL_ID";

const BoxProfileModal = styled.div`
  position: fixed;
  z-index: 2;
  max-width: 500px;
  min-width: 250px;
  margin: 0 auto;
  top: 20px;
  left: 50%;
  transform: translateX(-50%);
  -webkit-transform: translateX(-50%);
  -ms-transform: translateX(-50%);
  -o-transform: translateX(-50%);
`

interface ICoreProps {
  mkplId: string
  network?: string
  modal?: boolean
  lightboxOpacity: number
  // providerOptions?: IProviderOptions;
  walletOptions?: IWalletOptions
  oceanOptions: OceanOptions
  eventManager: EventManager
  onClose: () => void
  injectMethods: (state: any, inject?: boolean) => Promise<void>
}

interface ISettings {
  faucetURI: string
  getSeedphrase: () => string
  renderUniswap: boolean
  tokenAddress: string
  toggleUniswap: () => void
  editProfile: boolean
  toggleEditProfile: () => void
}

interface ICoreState {
  mkplId: string
  isLoggedIn: boolean
  isLoading: boolean
  account: string
  web3: Web3 | undefined
  ocean: Ocean | undefined
  box: any | undefined
  space: any | undefined
  graphqlClient: any | undefined
  balance: any
  mkplBalance: any
  network: string
  isBurner: boolean
  openWalletProvider: () => void
  requestFromFaucet: () => void
  airdropOceanTokens: () => void
  loginWallet: () => void
  loginBurnerWallet: () => void
  logout: () => void
  burnWallet: () => void
  setBoxInstance: (box: any) => void
  updateState: (state: any) => void
  settings: ISettings
  nextProcessStep: (number, string?) => Promise<any>
  message: string
  processId: string
  processStep: number
  showAsset: boolean
  asset: any | undefined
  onConfirm: () => void
  onCancel: () => void
}

// const INITIAL_STATE = { show: false };

const INITIAL_WALLET_STATE = {
  isLoggedIn: false,
  isLoading: false,
  account: '',
  web3: undefined,
  ocean: undefined,
  box: undefined,
  balance: {
      eth: "0",
      ocn: "0"
  },
  mkplBalance: {
      eth: "0",
      ocn: "0"
  },
  network: '',
  isBurner: false,
  showAsset: false,
  asset: undefined
}


export default class WalletCore extends React.Component<ICoreProps, ICoreState> {

  // private show: boolean = INITIAL_STATE.show;
  private eventManager: EventManager;

  private network: string | undefined = undefined;
  // private lightboxOpacity: number = 0.4;

  private web3Connect: any = null;

  private burnerWalletConnect: BurnerWalletProvider | undefined;

  private oceanOptions: OceanOptions = {} as any;

  public state:ICoreState;

  private closeStyles: React.CSSProperties = {
      position: 'absolute',
      right: '-30px',
      top: '1.5rem',
      cursor: 'pointer',
      zIndex: 2,
      color: '#fff',
      border: '1px solid #fff',
      borderRadius: '5px',
      padding: '0px 5px'
  }

  constructor(props: ICoreProps) {
    super(props);
    // this.injectedProvider = getInjectedProviderName();

    const providerOptions = {};
    console.log('opts', props)
    // if (opts) {
    this.eventManager = props.eventManager;
    this.network = props.network;
    // this.lightboxOpacity = props.lightboxOpacity || 0.4;
    // this.providerOptions = opts.providerOptions || {};
    this.oceanOptions = props.oceanOptions;

    if (!this.network) {
      // Default network for burner wallet
      this.network = 'local';
    }

    const chain = supportedChains.find((chain) => chain.network === this.network);
    console.log('CHAIN', chain, this.network)
    const chainDefault = supportedChains[supportedChains.length -1]


    if (props.walletOptions) {

      const walletOpts = props.walletOptions;

      if (walletOpts.portisEnabled && walletOpts.portisAppId) {
        providerOptions['portis'] = {
          package: Portis,
          options: {
            id: walletOpts.portisAppId,
            network: {
              nodeUrl: chain ? chain.rpc_url:chainDefault.rpc_url,
              chainId: chain ? chain.chain_id:chainDefault.chain_id
              // gasRelayHubAddress:
            },
            config: {
              scope: [ 'email' ],
              gasRelay: false,
              registerPageByDefault: false
            }
          }
        }
      }

      if (walletOpts.torusEnabled) {
        providerOptions['torus'] = {
          package: Torus, // required
          options: {
            network: {
              nodeUrl: chain ? chain.rpc_url:chainDefault.rpc_url,
              chainId: chain ? chain.chain_id:chainDefault.chain_id,
              networkName: this.network
            },
            enableLogging: false, // optional
            buttonPosition: "bottom-left", // optional
            buildEnv: "production", // optional
            showTorusButton: true, // optional
            enabledVerifiers: {
              google: true,
              facebook: true,
              reddit: false,
              twitch: false,
              discord: false
            }
          }
        }
      }
    }

    // get subgraph config
    let graphqlClient;
    if (chain && chain.subgraph_graphql_endpoint) {
      console.log("SUBGRAPH enabled",  chain.subgraph_graphql_endpoint)
      graphqlClient = new ApolloClient({
        uri: chain.subgraph_graphql_endpoint,
        cache: new InMemoryCache(),
      });
    }

    // get burner wallet provider
    this.burnerWalletConnect = new BurnerWalletProvider(WEB3_WALLET_MODAL_ID);
    // }

    // Injecting widget in the DOM
    // this.renderModal();

    // Loading Web3Connect
    this.web3Connect = new Web3Connect.Core({ providerOptions });

    // // subscribe to connect
    this.web3Connect.on("connect", (provider: any) => {
      // provider.isTorus
      console.log('PROVIDER', provider)
      this.onConnect(new Web3(provider), false);
    });

    // // subscribe to disconnect
    this.web3Connect.on("disconnect", (provider: any) => {
      this.finishProcess().then(() => this.resetState());
    });

    // // subscribe to close
    this.web3Connect.on("close", () => {
      // this.toggleModal();
      // this.eventManager.trigger("close");
      this.finishProcess().then(() => this.props.onClose());
    });

    // // subscribe to error
    this.web3Connect.on("error", (error: any) => {
      this.finishProcess().then(() => this.onError(error));
    });

    // this.providers = this.getProviders();

    // this.renderModal();
    this.state = {
      mkplId: props.mkplId,
      isLoggedIn: false,
      isLoading: false,
      account: '',
      web3: undefined,
      ocean: undefined,
      box: undefined,
      space: undefined,
      graphqlClient: graphqlClient ? graphqlClient:undefined,
      balance: {
          eth: "0",
          ocn: "0"
      },
      mkplBalance: {
          eth: "0",
          ocn: "0"
      },
      network: this.network,
      isBurner: false,
      openWalletProvider: () => {
          /* empty */
      },
      requestFromFaucet: () => {
          /* empty */
      },
      airdropOceanTokens: () => {
          /* empty */
      },
      loginWallet: this.connectWallet,
      loginBurnerWallet: this.connectBurner,
      logout: () => {
        this.resetState()
      },
      burnWallet: () => {
        if (this.burnerWalletConnect) {
          this.burnerWalletConnect.burn()
          this.resetState()
        }
      },
      setBoxInstance: this.setBoxInstance.bind(this),
      updateState: this.updateState,
      settings: {
        faucetURI: this.oceanOptions.faucetURI || '',
        getSeedphrase: this.burnerWalletConnect.getSeedphrase,
        renderUniswap: false,
        tokenAddress: '0x89d24a6b4ccb1b6faa2625fe562bdd9a23260359',
        toggleUniswap: this.toggleUniswap,
        editProfile: false,
        toggleEditProfile: this.toggleEditProfile
      },
      nextProcessStep: this.nextProcessStep,
      message: '',
      processId: '',
      processStep: -1,
      showAsset: false,
      asset: undefined,
      onConfirm: () => {
          /* empty */
      },
      onCancel: () => {
          /* empty */
      }
    }

    props.injectMethods({
      openBox: this.openBox,
      publishAsset: this.publishAsset,
      consumeAsset: this.consumeAsset
    }, true)
  }

  public componentDidMount() {
    // console.log('CORE mounted')
    const el = document.getElementById('WEB3_CONNECT_MODAL_ID')
    if (el != null) {
      el.style.position = 'relative';
      el.style.zIndex = '100';
    }
  }

  private finishProcess = () => {
    return new Promise<any>((resolve, reject) => {
      this.setState({
        isLoading: false,
        message: '',
        processId: '',
        processStep: -1
      }, () => resolve())
    })
  }

  private getProcessMessage = (processId: string, step: number, total: number) =>
    (processMessages[processId] && processMessages[processId].length >= step)
      ? `${step + 1}/${total}<br />${processMessages[processId][step]}`:`Processing...`

  private nextProcessStep = (step: number, id?: string) => {
    let { processId, processStep } = this.state;
    console.log('nextProcessStep', processId, id, step, processStep)
    const _processId = id && processId !== id ? id : processId;
    const totalStep = processMessages[processId] ? processMessages[processId].length : 0;
    return new Promise<any>((resolve, reject) => {
      if (step >= 0) {
        this.setState({
          isLoading: true,
          message: this.getProcessMessage(processId, processStep + step, totalStep),
          processId: _processId,
          processStep: processStep + step
        }, () => resolve())
      } else {
        this.finishProcess();
        resolve();
      }
    })
  }

  // public toggleModal = async () => {
  //   const d = typeof window !== "undefined" ? document : "";
  //   const body = d ? d.body || d.getElementsByTagName("body")[0] : "";
  //   if (body) {
  //     if (this.show) {
  //       body.style.overflow = "";
  //     } else {
  //       body.style.overflow = "hidden";
  //     }
  //   }
  //   await this.updateState({ show: !this.show });
  // };

  private connectBurner = async () => {
    if(this.burnerWalletConnect) {
      let httpProviderURI;
      if (this.oceanOptions && this.oceanOptions.enabled) {
        httpProviderURI = this.oceanOptions.settings.nodeUri;
      } else {
        let chain = supportedChains.find((chain) => chain.network == this.network);
        httpProviderURI = chain ? chain.rpc_url : 'http://0.0.0.0:8545';
      }
      try {
        const web3 = await this.burnerWalletConnect.login(httpProviderURI, this.nextProcessStep);
        this.onConnect(web3, true);
      } catch (error) {
        this.onError(error);
      }

    }
    // this.onError(new Error("test error"))
  }

  private connectWallet = async () => {
    this.nextProcessStep(1, 'loginWallet');
    this.web3Connect.toggleModal()
  }

  private onError = async (error: any) => {
    this.eventManager.trigger("error", error);
  };

  // private isLoggedIn = () => {
  //   return !!this.web3;
  // }

  private onConnect = async (web3: Web3, isBurner: boolean) => {
    web3.eth.getAccounts().then(accounts => {
      if (isBurner) {
        // TODO: inject web3 into the browser
        // window.ethereum = web3;
        // window.web3 = web3;
      }
      this.setState({ account: web3.utils.toChecksumAddress(accounts[0]), web3, isBurner });
      this.getBalanceOnMainnet(accounts[0]);
    })
    this.eventManager.trigger("web3connected", web3);
    this.nextProcessStep(1);
    if (this.oceanOptions && this.oceanOptions.enabled) {
      console.log('OP OPtions', this.oceanOptions.settings)
      provideOcean(web3, this.oceanOptions.settings).then((instance: Ocean) => {
        this.setState({ ocean: instance });
        this.eventManager.trigger("oceanconnected", instance);
        this.getBalance();
        setInterval(() => this.getBalance(), 5000);
      }).catch((error) => {
        this.finishProcess();
        this.onError(error);
      });
    } else {
      this.finishProcess();
    }
  };

  private setBoxInstance = (box) => {
    this.setState({ box });
    this.eventManager.trigger("boxconnected", box);
  }

  private getBalance = () => {
    const { ocean } = this.state;
    if (ocean) {
      getBalancefromOceanNetwork(ocean).then((balance) => {
        const { eth, ocn } = balance;
        this.setState({
          mkplBalance: {
            eth: Web3.utils.fromWei(eth.toString(10), 'ether'),
            ocn: ocn.toString(10)
          }
        })
      })
    }
  }

  private getBalanceOnMainnet = async (account) => {
    const chain = supportedChains.find((chain) => chain.network == 'mainnet');
    const web3 = new Web3(chain ? chain.rpc_url : 'http://0.0.0.0:8545');
    const balance = await web3.eth.getBalance(account, 'latest');
    this.setState({ balance: {
      eth: web3.utils.fromWei(balance, 'ether'),
      ocn: "0"
    }});
  }

  private

  private toggleUniswap = async () => {
    const { settings } = this.state;
    if(!settings.renderUniswap) this.nextProcessStep(1, 'toggleUniswap');
    settings.renderUniswap = !settings.renderUniswap;
    this.setState({ settings });
  }

  private toggleEditProfile = async () => {
    const { settings } = this.state;
    settings.editProfile = !settings.editProfile;
    this.setState({ settings });
  }

  // private onClose = async () => {
  //   console.log('onClose', this.show)
  //   if (this.show) {
  //     await this.toggleModal();
  //   }
  //   this.eventManager.trigger("close");
  // };

  private updateState = async (state: any) => {
    this.setState({ ...state });
    // Object.keys(state).forEach(key => {
    //   this[key] = state[key];
    // });
    // await window.updateOceanWalletModal(state);
  };

  private resetState = () => {
    // this.updateState({ ...INITIAL_STATE });
    this.setState( INITIAL_WALLET_STATE );
    this.eventManager.trigger("disconnect");
  }

  private resetConfirmModal = () => {
    this.setState({
      isLoading: false,
      showAsset: false,
      asset: undefined,
      onConfirm: () => {
        /* empty */
      },
      onCancel: () => {
          /* empty */
      }
    })
  }

  ////////////////////////////////
  ////
  ////  Ocean processes
  ////
  ///////////////////////////////
  public publishAsset = async (asset: any) => {
    const { ocean } = this.state;
    if (ocean) {
      this.nextProcessStep(1, 'publishAsset');
      const account = await ocean.accounts.list();
      const newAsset = await ocean.assets.create(asset, account[0])
        .next((publishingStep: number) => {
          if (publishingStep % 2 != 0) this.nextProcessStep(1, 'publishAsset');
        })
      this.finishProcess();
      return newAsset;
    } else {
      throw new Error('You are not connected to the Marketplace Network');
    }
  }

  public consumeAsset = async (ddo: DDO, index: number) =>
    new Promise<any>((resolve, reject) => {
      const { ocean } = this.state;
      if (ocean) {
        this.setState({
          isLoading: true,
          showAsset: true,
          asset: Object.assign({}, ddo),
          message: "Consume Asset",
          onConfirm: async () => {
            this.setState({
              showAsset: false,
              asset: undefined
            })
            try {
              // TODO:
              // const accounts = await ocean.accounts.list();

              // const service = ddo.findServiceByType('access');

              // const agreements = await ocean.keeper.conditions.accessSecretStoreCondition.getGrantedDidByConsumer(
              //     accounts[0].getId()
              // );
              // const agreement = agreements.find((element: any) => {
              //     return element.did === ddo.id
              // });

              // TODO:
              // let agreementId;

              // if (agreement) {
              //     ;({ agreementId } = agreement)
              // } else {
              //     // TODO: Argument of type 'number' is not assignable to parameter of type 'Account'
              //     // agreementId = await ocean.assets
              //     //   .order(ddo.id, service.index, accounts[0])
              //     //   .next((step: number) => this.nextProcessStep(1, 'consumeAsset'));
              // }
              this.nextProcessStep(1, 'consumeAsset');

              // TODO:
              // Overload 1 of 2, '(agreementId: string, did: string, consumerAccount: Account, resultPath: string, index?: number | undefined, useSecretStore?: boolean | undefined): Promise<string>', gave the following error.
              // Argument of type 'number' is not assignable to parameter of type 'Account'.
              // Overload 2 of 2, '(agreementId: string, did: string, consumerAccount: Account, resultPath?: null | undefined, index?: number | undefined, useSecretStore?: boolean | undefined): Promise<true>', gave the following error.
              // Argument of type 'number' is not assignable to parameter of type 'Account'.
              // const path = await ocean.assets.consume(
              //     agreementId,
              //     ddo.id,
              //     service.index,
              //     accounts[0],
              //     '',
              //     index
              // );
              this.finishProcess();
              this.resetConfirmModal();
              // TODO:
              // resolve(path)
            } catch (error) {
              this.finishProcess();
              this.resetConfirmModal();
              reject(new Error(error.message))

            }
          },
          onCancel: async () => {
            this.resetConfirmModal();
            resolve('')
          }
        })
      } else {
        reject(new Error('You are not connected to the Marketplace Network'))
      }
    })

  ////////////////////////////////
  ////
  ////  3box processes
  ////
  ///////////////////////////////

  public openBox = async () => {
    const { mkplId, account, web3, box, space } = this.state;
    try {
      let rs;
      if (!box) {
        console.log('Asking for a 3box instance');
        this.nextProcessStep(1, 'openBox');
        rs = await BoxUtils.requestAccessTo3box(account, web3!);
        this.setState({ box: rs.box });
        this.nextProcessStep(1, 'openBox');
        await rs.boxSyncPromise;
      } else {
        console.log('You already have a 3box instance!');
        this.nextProcessStep(2, 'openBox');
      }
      let spaceInstance;
      if (!space) {
        console.log('Asking for a 3box space');
        // const spaces = await BoxUtils.getSpaces(account);
        // if (spaces.includes(mkplId)) {
          this.nextProcessStep(1, 'openBox');
          spaceInstance = await BoxUtils.open3boxSpace(box || rs.box, mkplId);
          this.setState({ space: spaceInstance });
        // }
      }
      this.finishProcess();
      return { box: box || rs.box, space: space || spaceInstance }
    } catch (error) {
      console.log('ERROR trying to connect to 3box', error.message);
      this.finishProcess();
      return {};
    }
  }

  public render() {
    const { settings, box, space, account } = this.state;
    // setTimeout(() => this.consumeAsset({'an': 'asset'}, 0), 5000)
    return (
      <Widget.Provider value={this.state}>
        <Modal
        onClose={this.props.onClose}
        resetState={this.resetState}
        lightboxOpacity={this.props.lightboxOpacity}
        />

        {settings.renderUniswap && settings.tokenAddress.length > 0 && (
          <UniswapExchange tokenAddress={settings.tokenAddress} onLoad={this.finishProcess} onClose={this.toggleUniswap} />
        )}
        {settings.editProfile && (
          <BoxProfileModal>
            <a onClick={() => this.toggleEditProfile()} style={this.closeStyles}>X</a>
            <EditProfile
                box={box}
                space={space}
                currentUserAddr={account}
                customFields={BoxUtils.customSpaceFields as any}
                redirectFn={(address) => {this.toggleEditProfile(); return address;}}
            />
          </BoxProfileModal>
        )}
      </Widget.Provider>
    )
  }
}
