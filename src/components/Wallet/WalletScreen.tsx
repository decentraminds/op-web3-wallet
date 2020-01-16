import * as React from "react";
import { EthAddress, Avatar, Blockie } from "rimble-ui";
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import BurnerWalletView from "./BurnerWalletView";
import WalletMenu from "./WalletMenu";
import supportedChains from '../../helpers/chains'


interface IWalletScreenProps {
    page: string
}

export default class WalletScreen extends React.Component<any, IWalletScreenProps> {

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
    const { account, burnWallet, settings } = screenProps.context

    let seedphrase = settings.getSeedphrase();
    switch(page) {
      case 'wallet_provider':
        return (
            <div className="default">
              <div className="top">
                <a className="wbtn back-btn" onClick={() => { this.togglePage('') } }>Back</a>
              </div>
              <div className="message">
                <BurnerWalletView account={account} seedphrase={seedphrase} burnWallet={burnWallet}/>
                <div className="row">
                    <a className="wbtn" onClick={() => console.log('offramp')}>🦄 Off-ramp / migrate 🦄</a>
                </div>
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
    // console.log('WALLETSCREEN screenProps', screenProps)
    const { account, balance, mkplBalance, isBurner, network } = screenProps.context;
    const { page  } = this.state
    // const { name, description, emoji, employer, location, image, job, proof_did } = screenProps.boxProfile;
    const { name, emoji, employer, location, image, job, sector } = screenProps.boxProfile;
    const profileImg = (image && image.length > 0) ? `https://ipfs.infura.io/ipfs/${image[0].contentUrl['/']}` : undefined;
    const avatarClass = (image && image.length > 0) ? 'hover-prof' : 'hover-none';

    const fullName = `${name || "John D. Doe"} ${emoji || ""}`
    const institution = employer ? (employer + (sector ? (` - ${sector}`):'')):(sector ? sector:'')

    return (
      <>{page ? this.showScreen():(<div>
        <WalletMenu navigation={navigation} logOut={screenProps.logOut}/>
        <div className="profile-content-area">
          <div className="row user-info">
              <a className={avatarClass} onClick={() => navigation.navigate('ProfileScreen')}>
                {(image && image.length > 0) ? (<Avatar src={profileImg} size="70px"/>):(<Blockie opts={{seed: account, color: "#dfe", bgcolor: "#a71", size: 15, scale: 5, spotcolor: "#000"}} />)}

              </a>
              <div className="info">
                <p>{fullName}</p>
                <span>{job || "No Role"}</span>
                <span>{institution || location || "No Affiliate Institution"}</span>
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
                <div className="value cap">{supportedChains.filter((chain: any) => chain.short_name === network).map((chain: any) => chain.name) }<br />{mkplBalance.eth} PETH / {mkplBalance.ocn} OCN</div>
                <div className="action"><FontAwesomeIcon icon="caret-right" /></div>
              </div>
              <div className="row">
                  <a className="wbtn" onClick={() => {
                      if(isBurner) {
                          this.togglePage('wallet_provider')
                      } else {
                        // TODO:
                      }
                  }}>Open Wallet Provider</a>
              </div>
        </div>
      </div>)}</>
    );
  }
}
