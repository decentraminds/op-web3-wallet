import * as React from "react";

interface IUniswapProps {
	tokenAddress: string
	onLoad: () => void
	onClose: () => void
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

	boxStyles: React.CSSProperties = {
		position: 'absolute',
		top: '0',
		width: '100%',
		margin: '0 auto',
		height: '100%'
	}

	closeStyles: React.CSSProperties = {
	    position: 'absolute',
		right: 'calc((100vw - 500px) / 2 - 25px)',
		top: '1.5rem',
		cursor: 'pointer',
		zIndex: 2,
		color: '#fff',
		border: '1px solid #fff',
		borderRadius: '5px',
		padding: '0px 5px'
	}

	public render() {
		const { tokenAddress, onLoad, onClose } = this.props;
		return (
			<div style={this.boxStyles}>
				<a onClick={() => onClose()} style={this.closeStyles}>X</a>
				<iframe
				  src={`https://uniswap.exchange/swap?outputCurrency=${tokenAddress}`}
				  height="620px"
				  width="100%"
				  style={this.styles}
				  id="uniswap-iframe"
				  onLoad={() => onLoad()}
				/>
			</div>
		)

	}
}

export default UniswapExchange;
