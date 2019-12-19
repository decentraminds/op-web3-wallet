import * as React from "react";
import {
  createNavigator,
  SwitchRouter,
  SceneView
} from "@react-navigation/core";
import { createBrowserApp } from "@react-navigation/web";
import { library } from '@fortawesome/fontawesome-svg-core'
import { faTools, faUserCircle, faWallet, faCaretRight } from '@fortawesome/free-solid-svg-icons';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
// import { CopyToClipboard } from 'react-copy-to-clipboard';
import { EthAddress, Avatar, Blockie, Field, Input, Select } from "rimble-ui";
import '../assets/style.css'
import { Widget } from '../core/context';
import BoxUtils from '../core/3box';
import { getAccountTotalAssets, getConsumedAssets, requestFromFaucet, airdropOceanTokens } from '../core/ocean';
import Tool from './Tool';
// @ts-ignore
import Copy from "../assets/copy.png";
import Spinner from './Spinner';
import supportedChains from '../helpers/chains';
import Account from './Account'
import moment from 'moment'


library.add(faTools, faUserCircle, faWallet, faCaretRight)

interface IScreenProps {
  hasAccount: boolean
  logOut: any
  createAccount: any
  copied: boolean
  canEdit: boolean
  context: any
  boxProfile: any
}

interface IWalletMenuProps {
    descriptors: any
    navigation: any
    screenProps: IScreenProps
}

interface IWalletProps {
  onLogOut: any
}

interface IWalletState {
  hasAccount: boolean
  canEdit: boolean
  boxProfile: any
}

class MainMenu extends React.Component<any, any> {


    render() {
        const { navigation, logOut } = this.props
        let activeKey = navigation.state.key;
        return(
            <div>
                <div className="top">
                  <a className="btn logout-btn" onClick={() => { logOut(false); } }>Logout</a>
                </div>
                <div className="menu">
                <div className="menu-item">
                  <a onClick={() => navigation.navigate('WalletScreen')} className={activeKey == 'WalletScreen' ? "active" : ""}><FontAwesomeIcon icon="wallet" /></a>
                </div>
                <div className="menu-item">
                  <a onClick={() => navigation.navigate('ProfileScreen')} className={activeKey == 'ProfileScreen' ? "active" : ""}><FontAwesomeIcon icon="user-circle" /></a>
                </div>
                <div className="menu-item">
                  <a onClick={() => navigation.navigate('ToolsScreen')} className={activeKey == 'ToolsScreen' ? "active" : ""}><FontAwesomeIcon icon="tools" /></a>
                </div>
                </div>
            </div>
        )
    }
}

interface IWalletScreenProps {
    page: string
}

class WalletScreen extends React.Component<any, IWalletScreenProps> {

  navigationOptions = {
    title: "Wallet",
    linkName: "Wallet Page"
  };

  state: IWalletScreenProps = {
      page: ''
  };

  // componentDidMount = async () => {
  //   const { screenProps } = this.props
  //   console.log('WALLETSCREEN MOUNTED', this.props)
  //   console.log('WalletScreen with context', screenProps.context)
  // }

  togglePage = (page: string) => this.setState({ page })

  showScreen = () => {
    const { page } = this.state
    const { screenProps } = this.props
    const { account, settings } = screenProps.context

    let seedphrase = settings.getSeedphrase();
    switch(page) {
      case 'wallet_provider':
        return (
            <div className="default">
              <div className="top">
                <a className="btn back-btn" onClick={() => { this.togglePage('') } }>Back</a>
              </div>
              <div className="message">
                <Account account={account} seedphrase={seedphrase}/>
              </div>
            </div>
          )
      default:
        return (
            <div>
              <h3>ERROR</h3>
            </div>
          )
    }

  }

  render() {
    const { navigation, screenProps } = this.props
    console.log('WALLETSCREEN screenProps', screenProps)
    const { account, balance, mkplBalance, isBurner } = screenProps.context;
    const { page  } = this.state
    // const { name, description, emoji, employer, location, image, job, proof_did } = screenProps.boxProfile;
    const { name, emoji, employer, location, image, job } = screenProps.boxProfile;
    const profileImg = (image && image.length > 0) ? `https://ipfs.infura.io/ipfs/${image[0].contentUrl['/']}` : undefined;
    const avatarClass = (image && image.length > 0) ? 'hover-prof' : 'hover-none';

    const fullName = `${name || "John D. Doe"} ${emoji || ""}`

    return (
      <>{page ? this.showScreen():(<div>
        <MainMenu navigation={navigation} logOut={screenProps.logOut}/>
        <div className="profile-content-area">
          <div className="row user-info">
              <a className={avatarClass} onClick={() => navigation.navigate('ProfileScreen')}>
                {(image && image.length > 0) ? (<Avatar src={profileImg} size="70px"/>):(<Blockie opts={{seed: account, color: "#dfe", bgcolor: "#a71", size: 15, scale: 5, spotcolor: "#000"}} />)}

              </a>
              <div className="info">
                <p>{fullName}</p>
                <span>{job || "No Role"}</span>
                <span>{employer || location || "No Affiliate Institution"}</span>
              </div>
          </div>
        </div>
        <div className="info-content-area">
              <div className="row address">
                <div className="label">Address:</div>
                <EthAddress address={account} className="ethaddress"/>
                {/* <div className="value">
                    <CopyToClipboard text={account}
                      onCopy={ () => { screenProps.copied = true; }  }>
                        <div>
                            <span>{account}</span>
                            <img src={Copy} />
                        </div>
                    </CopyToClipboard>
                </div>
                <div className="action"></div> */}
              </div>
              <div className="row">
                <div className="label">Network:</div>
                <div className="value">Ethereum (Mainnet)<br />{balance.eth} ETH / {balance.ocn} OCEAN</div>
                <div className="action"><FontAwesomeIcon icon="caret-right" /></div>
              </div>
              <div className="row">
                <div className="label">Ocean Network:</div>
                <div className="value">Pacific<br />{mkplBalance.eth} PETH / {mkplBalance.ocn} OCN</div>
                <div className="action"><FontAwesomeIcon icon="caret-right" /></div>
              </div>
              <div className="row">
                  <a className="btn" onClick={() => {
                      if(isBurner) {
                          this.togglePage('wallet_provider')
                      }
                  }}>Open Wallet Provider</a>
              </div>
        </div>
      </div>)}</>
    );
  }
}


interface IProfileScreenState {
  boxRequest: boolean
  boxLoggedIn: boolean
  isLoading: boolean
  assets: Array<any>
  totalAssets: number
  consumedAssets: number
  page: string
}

interface IOptions {
    value: string
    label: string
}

class ProfileScreen extends React.Component<any, IProfileScreenState> {

    navigationOptions = {
      title: "Wallet",
      linkName: "Wallet Page"
    };

    state = {
      boxRequest: true,
      boxLoggedIn: false,
      isLoading: false,
      assets: [],
      totalAssets: -1,
      consumedAssets: -1,
      page: ''
    }

    componentDidMount() {
      const { account, ocean, graphqlClient } = this.props.screenProps.context;
      BoxUtils.isLoggedIn(account).then(boxLoggedIn => this.setState({ boxLoggedIn }));
      if (ocean) {
        getAccountTotalAssets(ocean, account, graphqlClient).then(
          (totalAssets) => this.setState({ totalAssets }));

        if (graphqlClient) {
          getConsumedAssets(ocean, account, graphqlClient)
            .then((assets) => this.setState({ consumedAssets: assets.length }))
            .catch((error) => console.log('Error with graphql', error));
        }
      }

    }

    handleBoxRequest(boxRequest: boolean) {
      this.setState({ boxRequest });
    }

    toggleScreen = (page: string) => this.setState({ page })

    showScreen () {
      const { page } = this.state;
      const { screenProps } = this.props
      const { account, ocean } = screenProps.context

      const results: any | never = []

      if (account) {
          ocean.keeper.didRegistry.contract.getPastEvents(
              'DIDAttributeRegistered',
              {
                  filter: { _owner: account },
                  fromBlock: 0,
                  toBlock: 'latest'
              },
              async (error: any, events: any) => {
                  if (error) {
                      console.log(error)
                  } else {
                      for (const event of events) {
                          const ddo: any = await ocean.assets.resolve(
                              `did:op:${event.returnValues._did.substring(2)}`
                          )
                          results.push(ddo)
                      }
                      console.log(results)
                  }
              }
          )
      }

      switch(page) {
        case 'history':
          return (
              <div className="default">
                  <div className="top">
                    <a className="btn back-btn" onClick={() => { this.toggleScreen('') } }>Back</a>
                  </div>
                  {results && results.length > 0 ? (<>
                      {results.slice(0, 5 || undefined)
                          .filter(asset => !!asset)
                          .map((asset: any) => {
                              const { attributes } = asset.findServiceByType ? asset.findServiceByType('metadata') : asset
                              const main = attributes
                              return (
                                  <article className="assetList">
                                  <a href={`/asset/${asset.id}`}>
                                  <h3>{main.name}</h3>
                                  <div
                                  className="date"
                                  title={`Published on ${main.datePublished}`}
                                  >
                                  {moment(main.datePublished, 'YYYYMMDD').fromNow()}
                                  </div>
                                  </a>
                                  </article>
                              )
                          }
                      )}</>
                  ):(<>
                      <p>No Datasets Found</p>
                      </>
                  )}
              </div>
            )
        default:
          return (
              <div>
                <h3>ERROR</h3>
              </div>
            )
      }

    }

    render() {
        const { navigation, screenProps } = this.props;
        const { boxRequest, /*boxLoggedIn,*/ totalAssets, consumedAssets, isLoading, page } = this.state;
        const { account, box, space, isBurner, settings } = screenProps.context;
        const { name, description, emoji, employer, location, image, job } = screenProps.boxProfile;
        const profileImg = (image && image.length > 0) ? `https://ipfs.infura.io/ipfs/${image[0].contentUrl['/']}` : undefined;
        const avatarClass = (image && image.length > 0) ? 'hover-text' : 'hover-none';

        const fullName = `${name || "John Doe"} ${emoji || ""}`
        //console.log('screenProps in ProfileScreen', screenProps)
        // const hasAccount = screenProps.hasAccount;

        return (
        <>
            {page ? (this.showScreen()):(
                <div className="profile">
                <MainMenu navigation={navigation} logOut={screenProps.logOut}/>
                {!box && !isBurner && (
                    <div className={boxRequest ? "overlay" : "hidden" } onClick={() => this.handleBoxRequest(false)}>
                    {name ? (
                        <a className="btn" onClick={() => {
                            this.setState({ isLoading: true });
                            screenProps.access3box().then((box) => this.setState({ isLoading: false }))
                            this.handleBoxRequest(false)
                        }}>Login to 3box</a>
                    ):(
                        <a className="btn" onClick={() => { console.log('Create 3box profile'); ; this.handleBoxRequest(false)}}>Create a 3box Profile</a>
                    )}
                    </div>
                )}
                {isLoading && (
                    <div className="overlay">
                    <div className="centered">
                    <Spinner message="Loading..." />
                    </div>
                    </div>
                )}
                <div className="profile-content-area">
                <div className="row user-info">
                <a className={avatarClass} href={`https://3box.io/${account}`} target="_blank">
                {(image && image.length > 0) ? (<Avatar src={profileImg} size="70px"/>):(<Blockie opts={{seed: account, color: "#dfe", bgcolor: "#a71", size: 15, scale: 5, spotcolor: "#000"}} />)}
                </a>
                <div className="info">
                <p>{fullName}</p>
                <span>{job || "No Role"}</span>
                <span>{employer || location || "No Affiliate Institution"}</span>
                {!isBurner && box && space && (
                    <a onClick={() => settings.toggleEditProfile()}>Edit Profile</a>
                )}
                {!isBurner && (!box) && (
                    <a onClick={() => {
                        this.setState({ isLoading: true });
                        screenProps.access3box().then(async (box) => {
                            await screenProps.openBoxSpace();
                            settings.toggleEditProfile();
                            this.setState({ isLoading: false });
                        })

                    }}>Edit Profile</a>
                )}
                {!isBurner && (box && !space) && (
                    <a onClick={async () => {
                        this.setState({ isLoading: true });
                        await screenProps.openBoxSpace();
                        settings.toggleEditProfile();
                        this.setState({ isLoading: false });
                    }}>Edit Profile</a>
                )}
                </div>
                {/* !screenProps.canEdit ?
                    <div className="info">
                    <p>{fullName}</p>
                    <span>{job || "No Role"}</span>
                    <span>{employer || location || "No Affiliate Institution"}</span>
                    </div>
                    :
                    <div className="info">
                    <input name="name" placeholder="Your Name"/>
                    <input name="role" placeholder="Your Role"/>
                    <input name="institution" placeholder="Your Institution"/>
                    </div>
                    */}
                    </div>
                    <div className="row counters">
                    <p><a onClick={() => {this.toggleScreen('history')}}><span className="number">{totalAssets >= 0 ? totalAssets.toString():'--'}</span>Datasets Owned</a></p>
                    <p><span className="number">{consumedAssets >= 0 ? consumedAssets.toString():'--'}</span>Datasets Consumed</p>
                    <p><span className="number">{'--'}</span>Following Groups</p>
                    </div>
                    <div className="row">
                    <p className="desc">{description || "Empty Bio"}</p>
                    {/* screenProps.canEdit ?
                        <a className="btn" onClick={() => {screenProps.setEdit(false)}}>Save Profile</a>
                        :
                        <a className="btn" href={`https://3box.io/${account}`} target="_blank">{name ? "Edit 3box Profile":"Create 3box Profile"}</a>
                        */}
                        {!box ?
                            (<a className={isBurner ? "btn disabled" : "btn"} onClick={async () => {
                                this.setState({ isLoading: true });
                                await screenProps.access3box()
                                this.setState({ isLoading: false });
                            }}>{isBurner ? '3box (Disabled)':(name ? 'Login to 3box':'Create a 3box Profile')}</a>
                        ):(
                            <a className="btn" onClick={async () => {
                                this.setState({ isLoading: true });
                                await screenProps.openBoxSpace();
                                this.setState({ isLoading: false });
                            }}>{space ? 'Connected to Marketplace!':'Open Marketplace Space'}</a>
                        )
                    }
                    </div>
                    </div>
                </div>
            )}
            </>
        );
    }

}

interface IToolScreenState {
  page: string,
  boxRequest: boolean,
  loadingStatus: string
}

class ToolsScreen extends React.Component<any, IToolScreenState> {

    navigationOptions = {
      title: "Wallet",
      linkName: "Wallet Page"
    };

    state = {
      page: '',
      boxRequest: false,
      loadingStatus: ''
    }

    toggleSettingsPage = (page: string) => this.setState({ page })

    showScreen = () => {
      const { page } = this.state;

      let ethChains = supportedChains.filter(
        (chain: any) => !chain.marketplace_network
        ).map((el) => {
          let tempObj: IOptions = {value: el.short_name, label: el.name}
          return tempObj
      });

      let oceanChains = supportedChains.filter(
        (chain: any) => chain.marketplace_network
        ).map((el) => {
          let tempObj: IOptions = {value: el.short_name, label: el.name}
          return tempObj
      });
      switch(page) {
        case 'settings':
          return (
              <div className="settings">
                <div className="top">
                  <a className="btn back-btn" onClick={() => { this.toggleSettingsPage('') } }>Back</a>
                </div>
                <h3>Settings Page</h3>
                <Field label="Marketplace ID:">
                  <Input type="text" disabled={true} required={true} placeholder="3246546721314" />
                </Field>
                <Field label="Ethereum Network:">
                <Select required={true}
                  options={ethChains}
                />
                </Field>
                <Field label="Ocean Network:">
                <Select required={true}
                  options={oceanChains}
                />
                </Field>
                <Field label="Pay with DAI">
                    <label className="switch">
                        <input type="checkbox" />
                        <span className="slider"></span>
                    </label>
                </Field>
                <div className="bottom">
                    <a className="btn">Update Settings</a>
                </div>
              </div>
            )
        default:
          return (
              <div>
                <h3>ERROR</h3>
              </div>
            )
      }

    }

    handleBoxRequest(boxRequest: boolean) {
      this.setState({ boxRequest });
    }

    changeStatus(loadingStatus: string) {
        this.setState({ loadingStatus });
    }

    getTokens = async (account, ocean) => {
        console.log('getTokens', account)
        this.changeStatus('Requesting Eth...')
        await requestFromFaucet(account, 'https://faucet.oceanprotocol.com')
        this.changeStatus('Eth requested...')
        console.log('preocean')
        if(ocean) {
            console.log(ocean)
            this.changeStatus('Requesting Ocean...')
            await airdropOceanTokens(ocean);
            this.changeStatus('Ocean Tokens...')
        }
        this.changeStatus('')
        console.log('endTokens')
    }

    render() {
        const { navigation, screenProps } = this.props;
        const { settings, account, ocean } = screenProps.context;
        const { page, boxRequest, loadingStatus  } = this.state
        console.log('context:', screenProps.context)
        return (
          <>
            {page ? this.showScreen():(
              <div className="tools">
                <MainMenu navigation={navigation} logOut={screenProps.logOut}/>
                <div className="row">
                    <div className={boxRequest ? "overlay": "hidden"}>
                        <div className="centered">
                            {loadingStatus ? (
                                <Spinner message={loadingStatus} />
                            ):(
                                <><p>Shower yourself with some ETH and OCEAN for Ocean's Nile network.</p>
                                <a className="btn" onClick={() => {  this.getTokens(account, ocean); this.handleBoxRequest(false); }}>Yes</a>
                                <a className="btn" onClick={() => { this.handleBoxRequest(false); }}>No</a></>
                            )}
                        </div>
                    </div>
                    <Tool name={"Token Bridge"} onClick={() => { console.log('pin'); }} disabled={true}/>
                    <Tool name={"Faucet"} onClick={() => { this.handleBoxRequest(true); }} disabled={false}/>
                    <Tool name={"Uniswap"} onClick={() => { settings.toggleUniswap() }} disabled={false}/>
                    <Tool name={"Airswap Instant"} onClick={() => { console.log('pin'); }} disabled={false}/>
                    <Tool name={"My Data Assets"} onClick={() => { console.log('pin'); }} disabled={false}/>
                    <Tool name={"Settings"} onClick={() => { this.toggleSettingsPage('settings') }} disabled={false}/>
                </div>
              </div>
            )}
          </>
        );
    }

}


class WalletMenu extends React.Component<IWalletMenuProps> {
    render() {
        // console.log('===***', this.props)
        const { descriptors, navigation, screenProps } = this.props;
        // console.log('====+++===', this.props)
        const activeKey = navigation.state.routes[navigation.state.index].key;
        const descriptor = descriptors[activeKey];
        // const hasAccount =
        return (
        <div className="wallet">
          <div className="content">
              <SceneView
                component={descriptor.getComponent()}
                navigation={descriptor.navigation}
                screenProps={screenProps}
              />
              </div>
        </div>
        );
  }
}

const WalletNavigator = createNavigator(
    WalletMenu,
    SwitchRouter({
      WalletScreen: {
        screen: WalletScreen,
        path: ''
      },
      ProfileScreen: {
        screen: ProfileScreen,
        path: ''
      },
      ToolsScreen: {
        screen: ToolsScreen,
        path: ''
      }
    }),
    {
        initialRouteName: "WalletScreen"
    }
);

const AppContainer = createBrowserApp(WalletNavigator);

class Wallet extends React.Component<IWalletProps, IWalletState> {

    public static contextType = Widget

    state: IWalletState = {
      hasAccount: false,
      canEdit: false,
      boxProfile: {}
    }

    componentDidMount = async () => {
      const { mkplId, isBurner, account, processId, nextProcessStep }  = this.context;
      if(!isBurner) {
        nextProcessStep(1, processId);
        const boxProfile = account.length > 0 ? await BoxUtils.get3boxProfile(account):null;
        if (account.length > 0) BoxUtils.getSpaces(account);
        const space = await BoxUtils.getBoxSpace(account, mkplId);
        console.log('Marketplace space', mkplId, space)

        this.setState({ boxProfile });
      }
      nextProcessStep(-1);
    }

    createAccount = () => {
        // TODO: manage account creation
        this.setState({hasAccount: true})
    }

    setEdit = (canEdit: boolean) => {
        this.setState({canEdit});
        console.log('state', this.state);
    }

    access3box = async () => {
      const { account, web3, isBurner, setBoxInstance } = this.context;
      if (!isBurner) {
        const rs = await BoxUtils.requestAccessTo3box(account, web3);
        setBoxInstance(rs.box);
      }
    }

    openBoxSpace = async () => {
      const { mkplId, isBurner, box, space, updateState } = this.context;
      if (box && !space && !isBurner) {
        updateState({ space: await BoxUtils.open3boxSpace(box, mkplId) });
      }
    }

    public render = () => {
        const { onLogOut } = this.props;
        const { boxProfile } = this.state;
        return (
            <AppContainer screenProps={{
              hasAccount: this.state.hasAccount,
              logOut: onLogOut, createAccount:
              this.createAccount,
              copied: false,
              canEdit: this.state.canEdit,
              setEdit: this.setEdit,
              context: this.context,
              openBoxSpace: this.openBoxSpace,
              access3box: this.access3box,
              boxProfile
            }}/>
        );
    };
}

export default Wallet;
