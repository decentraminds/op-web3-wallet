import * as React from "react";
import { SceneView } from "@react-navigation/core";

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

export default class WalletContainer extends React.Component<IWalletMenuProps> {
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