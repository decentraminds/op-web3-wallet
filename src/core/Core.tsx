import React from "react";
import Web3 from "web3";
import { Ocean } from '@oceanprotocol/squid';
import Web3Connect from "web3connect";
import Portis from "@portis/web3";
import Torus from "@toruslabs/torus-embed";
import { provideOcean } from "./ocean";
import BurnerWalletProvider  from './providers/BurnerWalletProvider';
import supportedChains from '../helpers/chains';
import { Widget } from './context';
import Modal from "../components/Modal";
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

interface ICoreProps {
  network?: string
  modal?: boolean
  lightboxOpacity: number
  // providerOptions?: IProviderOptions;
  walletOptions?: IWalletOptions
  oceanOptions: OceanOptions
  eventManager: EventManager
  onClose: () => void
}

interface ICoreState {
  isLoggedIn: boolean
  isLoading: boolean
  account: string
  web3: Web3 | undefined
  ocean: Ocean | undefined
  box: any | undefined
  balance: any
  network: string
  openWalletProvider: () => void
  requestFromFaucet: () => void
  airdropOceanTokens: () => void
  loginWallet: () => void
  loginBurnerWallet: () => void
  logout: () => void
  message: string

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
      eth: 0,
      ocn: 0
  },
  network: ''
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

    if (props.walletOptions) {

      const walletOpts = props.walletOptions;

      if (walletOpts.portisEnabled && walletOpts.portisAppId) {
        providerOptions['portis'] = {
          package: Portis,
          options: {
            id: walletOpts.portisAppId
          }
        }
      }

      if (walletOpts.torusEnabled) {
        providerOptions['torus'] = {
          package: Torus, // required
          options: {
            enableLogging: false, // optional
            buttonPosition: "bottom-left", // optional
            buildEnv: "production", // optional
            showTorusButton: true // optional
          }
        }
      }
    }

    if (!this.network) {
      // Default network for burner wallet
      this.network = 'local';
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
      console.log('CONNECT TO WALLET', provider)
      this.onConnect(new Web3(provider));
    });

    // // subscribe to close
    this.web3Connect.on("close", () => {
      console.log("Web3Connect Modal Closed"); // modal has closed
      // this.toggleModal();
      // this.eventManager.trigger("close");
      this.props.onClose()
    });

    // // subscribe to error
    this.web3Connect.on("close", (error: any) => {
      console.log("Web3Connect ERROR", error); // modal has closed
      this.onError(error);
    });

    // this.providers = this.getProviders();

    // this.renderModal();
    this.state = {
      isLoggedIn: false,
      isLoading: false,
      account: '',
      web3: undefined,
      ocean: undefined,
      box: undefined,
      balance: {
          eth: 0,
          ocn: 0
      },
      network: '',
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
        console.log('Calling logout')
        this.resetState()
      },
      message: ''
    }
  }

  public componentDidMount() {
    console.log('CORE mounted')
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
    console.log('==connectBurner')
    if(this.burnerWalletConnect) {
      let httpProviderURI;
      if (this.oceanOptions && this.oceanOptions.enabled) {
        httpProviderURI = this.oceanOptions.settings.nodeUri;
      } else {
        let chain = supportedChains.find((chain) => chain.network == this.network);
        httpProviderURI = chain ? chain.rpc_url : 'http://0.0.0.0:8545';
      }
      console.log('==connectBurner provider', httpProviderURI)
      try {
        const web3 = await this.burnerWalletConnect.login(httpProviderURI);
        this.onConnect(web3);
      } catch (error) {
        this.onError(error);
      }
      
    }
    // this.onError(new Error("test error"))
  }

  private connectWallet = async () => {
    console.log('==connectWallet==')
    this.web3Connect.toggleModal()
  }

  private onError = async (error: any) => {
    console.log('onError', error)
  //   if (this.show) {
  //     await this.toggleModal();
  //   }
    this.eventManager.trigger("error", error);
  };

  // private isLoggedIn = () => {
  //   return !!this.web3;
  // }

  private onConnect = async (web3: Web3) => {
    console.log('onConnect')
    // this.web3 = web3;
    web3.eth.getAccounts().then(accounts => {
      console.log('ACCOUNTS', accounts)
      this.setState({ account: accounts[0], web3 })
    })
    this.eventManager.trigger("web3connected", web3);
    if (this.oceanOptions && this.oceanOptions.enabled) {
      console.log('OP OPtions', this.oceanOptions.settings)
      provideOcean(web3, this.oceanOptions.settings).then((instance: Ocean) => {
        this.setState({ ocean: instance })
        this.eventManager.trigger("oceanconnected", instance);
      }).catch((error) => this.onError(error));
    }
  };

  // private onClose = async () => {
  //   console.log('onClose', this.show)
  //   if (this.show) {
  //     await this.toggleModal();
  //   }
  //   this.eventManager.trigger("close");
  // };

  // private updateState = async (state: any) => {
  //   Object.keys(state).forEach(key => {
  //     this[key] = state[key];
  //   });
  //   await window.updateOceanWalletModal(state);
  // };

  private resetState = () => {
    console.log('CALLING resetState')
    // this.updateState({ ...INITIAL_STATE });
    this.setState( INITIAL_WALLET_STATE );
  }

  public render() {

    console.log('WalletCore state', this.state)

    return (
      <Widget.Provider value={this.state}>
        <Modal
        onClose={this.props.onClose}
        resetState={this.resetState}
        lightboxOpacity={this.props.lightboxOpacity}
        />
      </Widget.Provider>
    )
  }
}
