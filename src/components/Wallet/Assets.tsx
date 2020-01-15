import * as React from "react";
import moment from "moment";
import { getUserAssets, getConsumedAssets } from "../../core/ocean";
import Spinner from "../Spinner";

interface IAssetsState {
	assets: Array<any>,
	error: boolean
}

interface IAssetsProps {
	account: string
	ocean: any
	graphqlClient: any
	owned: boolean
}

export default class Assets extends React.Component<IAssetsProps, IAssetsState> {

	state = {
		assets: [],
		error: false
	}

	componentDidMount = async () => {
		const { account, ocean, graphqlClient, owned } = this.props;
		// TODO: handle consumedAssets
		const fetchAssets = owned ? getUserAssets:getConsumedAssets;
		try {
			const assets = await fetchAssets(ocean, account, graphqlClient);
			this.setState({ assets });
		} catch (error) {
			this.setState({error: true})
		}
	}

	render() {
		const { owned } = this.props
		const { assets, error } = this.state
		return (
			<>
				{error && (<div><h3>ERROR: Please try again later</h3></div>)}
				{assets.length == 0 ? (
					<Spinner message="Getting Assets..." />
				):(
	                <>
						<h3>{owned ? ("Datasets Owned"):("Datasets Consumed")}</h3>
						<article className="assetList">
							<div className="row">
								<div className="twenty">Date</div>
								<div>Name</div>
								<div className="twenty">Datafiles</div>
								<div className="twenty">Type</div>
							</div>
	                  	{assets
	                      	.map((asset: any) => {
	                          	const { attributes } = asset && asset.findServiceByType ? asset.findServiceByType('metadata') : asset
								if( attributes && attributes.main  ) {
									const { main } = attributes
									return ( main && (
										<a href={`/asset/${asset.id}`} target="_blank">
										<div className="row">
										<div className="twenty">{moment(main.datePublished).format('DD/MM/YYYY')}</div>
										<div>{main.name}</div>
										<div className="twenty">{main.files.length}</div>
										<div className="twenty">{main.type}</div>
										</div>
										</a>
									)
									)
								} else {
									return (
										<a href={`/asset/${asset.id}`} target="_blank">
										<div className="row">No data found</div>
										</a>
									)

								}
	                      	}
	                  	)}
						</article>
	                </>
              	)}
            </>
		)
	}
}
