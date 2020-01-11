import * as React from "react";
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';

export default class WalletMenu extends React.Component<any, any> {


    render() {
        const { navigation, logOut } = this.props
        let activeKey = navigation.state.key;
        return(
            <div>
                <div className="top">
                  <a className="wbtn logout-btn" onClick={() => { logOut(false); } }>Logout</a>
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