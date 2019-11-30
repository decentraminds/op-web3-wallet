import * as React from "react";

interface IUniswapProps {
	tokenAddress: string
	onLoad: () => void
}

interface IUniswapState {

}

class UniswapExchange extends React.Component<IUniswapProps, IUniswapState> {

	styles: React.CSSProperties = {
	    border: 0,
	    position: 'absolute',
	    top: 0,
	    bottom: 0,
	    left: 0,
	    right: 0,
	    margin: 'auto',
	    zIndex: 2,
	    display: 'block',
	    borderRadius: '10px',
	    maxWidth: '500px',
	    minWidth: '250px',
	  }
	
	public render() {
		const { tokenAddress, onLoad } = this.props;
		return (
			<iframe
			  src={`https://uniswap.exchange/swap?outputCurrency=${tokenAddress}`}
			  height="620px"
			  width="100%"
			  style={this.styles}
			  id="uniswap-iframe"
			  onLoad={() => onLoad()}
			/>
		)

	}
}

export default UniswapExchange;