import React, { PureComponent, MouseEvent } from 'react'
import Dotdotdot from 'react-dotdotdot'
// @ts-ignore
import Caret from '../../assets/caret.svg'
import { Blockie } from "rimble-ui"
import { CopyToClipboard } from 'react-copy-to-clipboard'

export default class BurnerWalletView extends PureComponent<
    { account: string, seedphrase: string, burnWallet: () => void },
    { isAccountInfoOpen: boolean, copied: boolean, confirmBurn: boolean }
> {

    public state = {
        isAccountInfoOpen: false,
        copied: false,
        confirmBurn: false
    }

    private toggleAccountInfo(event: MouseEvent) {
        event.preventDefault()
        this.setState({ isAccountInfoOpen: !this.state.isAccountInfoOpen })
    }

    public render() {
        const { account, seedphrase, burnWallet } = this.props
        const { isAccountInfoOpen, copied, confirmBurn } = this.state


        return (
            <div className="account">
                {account ? (
                    <>
                        <Blockie opts={{seed: account, color: "#dfe", bgcolor: "#a71", size: 15, scale: 2, spotcolor: "#000"}} />
                        <Dotdotdot className="accountId" clamp={2}>
                            {account}
                        </Dotdotdot>
                    </>
                ) : (
                    <>
                        <em className="noAccount" onClick={event => this.toggleAccountInfo(event)}>
                            No account selected
                        </em>
                    </>
                )}
                <div className="accountType">
                    <button
                        className="toggle"
                        onClick={event => this.toggleAccountInfo(event)}
                        title="Show More Account Info"
                    >
                        Burner Wallet{' '}<img src={Caret} className={isAccountInfoOpen ? 'open' : ''} />{isAccountInfoOpen ? ' (hide)' : ' (show)'}
                    </button>
                </div>
                {seedphrase && isAccountInfoOpen && (
                    <>
                        <div className={confirmBurn ? "overlay": "hidden"}>
                            <div className="centered">
                                <p>Sure to burn?</p>
                                <a className="wbtn" onClick={() => burnWallet()}>Yes</a>
                                <a className="wbtn" onClick={() => this.setState({confirmBurn: false})}>No</a>
                            </div>
                        </div>
                        <div className="seedphrase">
                            <b>Mnemonic</b>
                            <CopyToClipboard text={seedphrase} onCopy={() => this.setState({copied: true})}><code>{seedphrase}</code></CopyToClipboard>
                            <span>{copied ? 'Seedphrase Copied to Clipboard!' : ''}</span>
                            <p className="seedphraseHelp">
                                You can use this seed phrase to import this burner wallet account into other wallets, e.g. MetaMask."
                            </p>
                        </div>
                        <div className="row center">
                            <a className="wbtn" onClick={() => this.setState({confirmBurn: true})}>🔥 Burn Wallet 🔥</a>
                        </div>
                    </>
                )}
            </div>
        )
    }
}
