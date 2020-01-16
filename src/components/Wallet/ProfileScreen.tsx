import * as React from "react";
import { Avatar, Blockie } from "rimble-ui";
import BoxUtils from "../../core/3box";
import { /*getAccountTotalAssets,*/getUserAssets, getConsumedAssets } from "../../core/ocean";
import Assets from "./Assets";
import Union from "./Union";
import WalletMenu from "./WalletMenu";
import Spinner from "../Spinner";

interface IProfileScreenState {
  boxRequest: boolean
  boxLoggedIn: boolean
  isLoading: boolean
  totalAssets: number
  totalConsumedAssets: number
  totalFollowingUnions: number
  page: string
}

export default class ProfileScreen extends React.Component<any, IProfileScreenState> {

    navigationOptions = {
      title: "Wallet",
      linkName: "Wallet Page"
    };

    state = {
      boxRequest: true,
      boxLoggedIn: false,
      isLoading: false,
      totalAssets: -1,
      totalConsumedAssets: -1,
      totalFollowingUnions: -1,
      page: ''
    }

    componentDidMount() {
      const { mkplId, account, ocean, graphqlClient } = this.props.screenProps.context;
      BoxUtils.isLoggedIn(account).then(boxLoggedIn => this.setState({ boxLoggedIn }));
      BoxUtils.getFollowingUnions(mkplId, account).then((unions: any) => this.setState({ totalFollowingUnions: unions.length }))
      if (ocean) {
        // getAccountTotalAssets(ocean, account, graphqlClient).then(
        //   (totalAssets) => this.setState({ totalAssets }));
        getUserAssets(ocean, account, graphqlClient).then(
          (assets) => this.setState({ totalAssets: assets.length }));

        // if (graphqlClient) {
        getConsumedAssets(ocean, account, graphqlClient)
          .then((assets) => this.setState({ totalConsumedAssets: assets.length }))
          // .catch((error) => console.log('Error with graphql', error));
        // }
      }

    }

    handleBoxRequest(boxRequest: boolean) {
      this.setState({ boxRequest });
    }

    toggleScreen = (page: string) => this.setState({ page })

    showScreen = () => {
      const { page } = this.state;
      const { mkplId, account, ocean, graphqlClient } = this.props.screenProps.context;

      switch(page) {

        case 'assets_owned': {
          return (
              <Assets ocean={ocean} account={account} graphqlClient={graphqlClient} owned={true}/>
            )
        }
        case 'assets_consumed':
          return (
              <Assets ocean={ocean} account={account} graphqlClient={graphqlClient} owned={false}/>
          )
        case 'data_coops':
            return (
                <Union mkplId={mkplId} account={account} />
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
        const { boxRequest, totalAssets, totalConsumedAssets, totalFollowingUnions, isLoading, page } = this.state;
        const { account, box, space, isBurner, settings } = screenProps.context;
        const { name, description, emoji, employer, location, image, job, sector } = screenProps.boxProfile;
        const profileImg = (image && image.length > 0) ? `https://ipfs.infura.io/ipfs/${image[0].contentUrl['/']}` : undefined;
        const avatarClass = (image && image.length > 0) ? 'hover-text' : 'hover-none';

        const fullName = `${name || "John Doe"} ${emoji || ""}`
        const institution = employer ? (employer + (sector ? (` - ${sector}`):'')):(sector ? sector:'')
        //console.log('screenProps in ProfileScreen', screenProps)
        // const hasAccount = screenProps.hasAccount;

        return (
        <>
            {page ? (
              <div className="default">
                <div className="top">
                  <a className="wbtn back-btn" onClick={() => { this.toggleScreen('') } }>Back</a>
                </div>
                {this.showScreen()}
              </div>
              ):(
                <div className="profile">
                <WalletMenu navigation={navigation} logOut={screenProps.logOut}/>
                {!box && !isBurner && (
                    <div className={boxRequest ? "overlay" : "hidden" } onClick={() => this.handleBoxRequest(false)}>
                    {name ? (
                        <a className="wbtn" onClick={() => {
                            this.setState({ isLoading: true });
                            screenProps.access3box().then((box) => this.setState({ isLoading: false }))
                            this.handleBoxRequest(false)
                        }}>Login to 3box</a>
                    ):(
                        <a className="wbtn" onClick={() => { console.log('Create 3box profile'); ; this.handleBoxRequest(false)}}>Create a 3box Profile</a>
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
                <span>{institution || location || "No Affiliate Institution"}</span>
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
                    <p><a onClick={() => {totalAssets > 0 && this.toggleScreen('assets_owned')}}><span className="number">{totalAssets >= 0 ? totalAssets.toString():'0'}</span>Datasets Owned</a></p>
                    <p><a onClick={() => {totalConsumedAssets > 0 && this.toggleScreen('assets_consumed')}}><span className="number">{totalConsumedAssets >= 0 ? totalConsumedAssets.toString():'0'}</span>Datasets Consumed</a></p>
                    <p><a onClick={() => {this.toggleScreen('data_coops')}}><span className="number">{totalFollowingUnions >= 0 ? totalFollowingUnions:'0'}</span>Following Groups</a></p>
                    </div>
                    <div className="row">
                    <p className="desc">{description || "Empty Bio"}</p>
                    {/* screenProps.canEdit ?
                        <a className="wbtn" onClick={() => {screenProps.setEdit(false)}}>Save Profile</a>
                        :
                        <a className="wbtn" href={`https://3box.io/${account}`} target="_blank">{name ? "Edit 3box Profile":"Create 3box Profile"}</a>
                        */}
                        {!box ?
                            (<a className={isBurner ? "wbtn disabled" : "wbtn"} onClick={async () => {
                                this.setState({ isLoading: true });
                                await screenProps.access3box()
                                this.setState({ isLoading: false });
                            }}>{isBurner ? '3box (Disabled)':(name ? 'Login to 3box':'Create a 3box Profile')}</a>
                        ):(
                            <a className="wbtn" onClick={async () => {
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
