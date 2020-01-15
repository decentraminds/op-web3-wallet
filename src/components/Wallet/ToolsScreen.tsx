import * as React from "react";
import Web3 from 'web3';
import { Field, Input, Select } from "rimble-ui";
import { requestFromFaucet, airdropOceanTokens, getBalancefromOceanNetwork } from '../../core/ocean';
import supportedChains from "../../helpers/chains";
import WalletMenu from "./WalletMenu";
import Spinner from "../Spinner";
import Tool from "./Tool";

interface IToolScreenState {
  page: string,
  boxRequest: boolean,
  loadingStatus: string
  error: boolean
  confirm: boolean
}

interface IOptions {
    value: string
    label: string
}

export default class ToolsScreen extends React.Component<any, IToolScreenState> {

    navigationOptions = {
      title: "Wallet",
      linkName: "Wallet Page"
    };

    state = {
      page: '',
      boxRequest: false,
      loadingStatus: '',
      error: false,
      confirm: false
    }

    componentDidMount = () => {
        const script = document.createElement("script");
        script.src = "https://cdn.airswap.io/airswap-instant-widget.js";
        script.async = true;
        document.body.appendChild(script);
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
          const { context } = this.props.screenProps
          // const { network } = context
          console.log('SELECTED NETWORK', context)
          return (
              <div className="settings">
                <div className="top">
                  <a className="wbtn back-btn" onClick={() => { this.toggleSettingsPage('') } }>Back</a>
                </div>
                <h3>Settings Page</h3>
                <Field label="Marketplace ID:">
                  <Input type="text" disabled value={context.mkplId} />
                </Field>
                <Field label="Ethereum Network:">
                <Select required={true}
                  options={ethChains}
                  value={"mainnet"}
                />
                </Field>
                <Field label="Ocean Network:">
                <Select required={true}
                  disabled={!context.network}
                  options={oceanChains}
                  value={context.network}
                />
                </Field>
                <Field label="Pay with DAI">
                    <label className="switch">
                        <input type="checkbox" />
                        <span className="slider"></span>
                    </label>
                </Field>
                <div className="bottom">
                    <a className="wbtn">Update Settings</a>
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
      this.setState({ boxRequest, loadingStatus: '', error: false, confirm: false });
    }

    changeStatusMsg(loadingStatus: string, error?: boolean) {
        this.setState({ loadingStatus, error: error ? error:false });
    }

    requestFaucetTokens = async (faucetURI, ocean, account) => {
        const { context } = this.props.screenProps
        const { settings } = context
        console.log('requestFaucetTokens with Context', context)
        let errorRaised = false;
        try {
          this.changeStatusMsg('1/2 Dripping ETH for Gas...');
          const rs = await requestFromFaucet(account, settings.faucetURI);
          if (!rs.success) {
            errorRaised = true;
            this.changeStatusMsg(rs.message, true);
          } else {
            let ethBalance = 0;
            while (ethBalance === 0) {
              const balance = await getBalancefromOceanNetwork(ocean);
              ethBalance = parseFloat(Web3.utils.fromWei(balance.eth.toString(10), 'ether'));
            }
            // TODO: validate if functions is enabled on active network
            this.changeStatusMsg('2/2 Dripping Ocean tokens...');
            await airdropOceanTokens(ocean);
          }
          !errorRaised && this.changeStatusMsg('Done! Check your balance!');
          this.setState({confirm: !errorRaised});
        } catch (error) {
          console.log('ERROR ERROR', error)
          errorRaised = true;
          this.changeStatusMsg(`Faucet Request Failed: ${error.message}`, errorRaised);
        }
    }

    openAirswap = () => {
        /*window.AirSwapInstant.render(
          {
            onClose: function() {
              console.info('Widget closed.')
            },
          },
          'body'
      )*/
      console.log('airswap')
    }

    render() {
        const { navigation, screenProps } = this.props;
        const { settings, account, ocean, network } = screenProps.context;
        const { page, boxRequest, loadingStatus, error, confirm } = this.state

        return (
          <>
            {page ? this.showScreen():(
              <div className="tools">
                <WalletMenu navigation={navigation} logOut={screenProps.logOut}/>
                <div className="row">
                    <div className={boxRequest ? "overlay": "hidden"}>
                        <div className="centered">
                            {loadingStatus ? (
                                <>
                                  {error || confirm ? (
                                    <><p>{loadingStatus}</p>
                                    <a className="wbtn" onClick={() => this.handleBoxRequest(false)}>Ok</a></>
                                  ):(
                                    <Spinner message={loadingStatus} />
                                  )}
                                </>
                            ):(
                                <><p>{`Shower yourself with some ETH and OCEAN for Ocean's ${network.toUpperCase()} network.`}</p>
                                <a className="wbtn" onClick={() => this.requestFaucetTokens(settings.faucetURI, ocean, account)}>Yes</a>
                                <a className="wbtn" onClick={() => this.handleBoxRequest(false)}>Cancel</a></>
                            )}
                        </div>
                    </div>
                    <Tool name={"Token Bridge"} onClick={() => { console.log('pin'); }} disabled={true || !ocean}/>
                    <Tool name={"Faucet"} onClick={() => { this.handleBoxRequest(true); }} disabled={!settings.faucetURI}/>
                    <Tool name={"Uniswap"} onClick={() => { settings.toggleUniswap() }} disabled={false}/>
                    <Tool name={"Airswap Instant"} onClick={() => { this.openAirswap() }} disabled={false}/>
                    <Tool name={"My Data Assets"} onClick={() => { console.log('pin'); }} disabled={!ocean}/>
                    <Tool name={"Settings"} onClick={() => { this.toggleSettingsPage('settings') }}/>
                </div>
              </div>
            )}
          </>
        );
    }

}
