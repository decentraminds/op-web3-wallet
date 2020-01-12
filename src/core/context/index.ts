import React from 'react';

export const Widget = React.createContext({
    mkplId: '',
	isLoggedIn: false,
    isLoading: false,
    account: '',
    web3: null as any,
    ocean: null as any,
    box: null as any,
    space: null as any,
    graphqlClient: null as any,
    balance: {
        eth: 0,
        ocn: 0
    },
    mkplBalance: {
        eth: 0,
        ocn: 0
    },
    network: '',
    isBurner: false,
    openWalletProvider: () => {
        /* empty */
    },
    requestFromFaucet: () => {
        /* empty */
    },
    airdropOceanTokens: () => {
        /* empty */
    },
    loginWallet: () => {
        /* empty */
    },
    loginBurnerWallet: () => {
        /* empty */
    },
    logout: () => {
    	/* empty */
    },
    burnWallet: () => {
        /* empty */
    },
    setBoxInstance: (box: any) => {
        /* empty */
    },
    updateState: (state: any) => {
        /* empty */
    },
    settings: {
        faucetURI: '' as string,
        getSeedphrase: () => '' as string,
        renderUniswap: false,
        tokenAddress: '',
        toggleUniswap: () => {
            /* empty */
        },
        editProfile: false,
        toggleEditProfile: () => {
            /* empty */
        }
    },
    nextProcessStep: (step: number, processId?: string) => new Promise((resolve, reject) => {}),
    message: '',
    processId: '',
    processStep: -1,
    showAsset: false,
    asset: null as any,
    onConfirm: () => {
        /* empty */
    },
    onCancel: () => {
        /* empty */
    }


})