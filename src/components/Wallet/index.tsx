import * as React from "react";
import BoxUtils from "../../core/3box";
import { Widget } from "../../core/context";
import { createBrowserApp } from "@react-navigation/web";
import {
  createNavigator,
  SwitchRouter
} from "@react-navigation/core";
import { library } from "@fortawesome/fontawesome-svg-core";
import { faTools, faUserCircle, faWallet, faCaretRight } from "@fortawesome/free-solid-svg-icons";
import WalletContainer from "./WalletContainer";
import WalletScreen from "./WalletScreen";
import ProfileScreen from "./ProfileScreen";
import ToolsScreen from "./ToolsScreen";
import './styles.css'

library.add(faTools, faUserCircle, faWallet, faCaretRight)

interface IWalletProps {
  onLogOut: any
}

interface IWalletState {
  hasAccount: boolean
  canEdit: boolean
  boxProfile: any
  isAppProfileDefault: boolean
}

const WalletNavigator = createNavigator(
    WalletContainer,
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
      boxProfile: {},
      isAppProfileDefault: false
    }

    componentDidMount = async () => {
      const { mkplId, isBurner, account, processId, nextProcessStep }  = this.context;
      if(!isBurner) {
        nextProcessStep(1, processId);
        const boxProfile = account.length > 0 ? await BoxUtils.get3boxProfile(account):null;
        if (account.length > 0) BoxUtils.getSpaces(account);
        const space = await BoxUtils.getBoxSpace(account, mkplId);
        console.log('Marketplace space', mkplId, space)
        const isAppProfileDefault = space ? space.isAppProfileDefault:false;
        if (space && isAppProfileDefault) {
          boxProfile.sector = space.sector
        }
        this.setState({ 
          boxProfile: isAppProfileDefault ? Object.assign(boxProfile, space):(space ? Object.assign(space, boxProfile):boxProfile),
          isAppProfileDefault
        });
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
        const openedSpace = await BoxUtils.open3boxSpace(box, mkplId);
        updateState({ space: openedSpace });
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