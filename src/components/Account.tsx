import React, { PureComponent, MouseEvent } from 'react'
import Dotdotdot from 'react-dotdotdot'
// @ts-ignore
import Caret from '../assets/caret.svg'
import { Blockie } from "rimble-ui";

export default class Account extends PureComponent<
    { account: string, seedphrase: string },
    { isAccountInfoOpen: boolean }
> {

    public state = {
        isAccountInfoOpen: false
    }

    private toggleAccountInfo(event: MouseEvent) {
        event.preventDefault()
        this.setState({ isAccountInfoOpen: !this.state.isAccountInfoOpen })
    }

    public render() {
        const { account, seedphrase } = this.props
        const { isAccountInfoOpen } = this.state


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
                        <img src={Caret} className={isAccountInfoOpen ? 'open' : ''} />{' '}Burner Wallet
                    </button>
                </div>
                {seedphrase && isAccountInfoOpen && (
                    <div className="seedphrase">
                        <code>{seedphrase}</code>
                        <p className="seedphraseHelp">
                            You can use this seed phrase to import this burner wallet account into other wallets, e.g. MetaMask."
                        </p>
                    </div>
                )}
            </div>
        )
    }
}
