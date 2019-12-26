import * as React from "react";
import moment from "moment";
import { getUserAssets } from "../../core/ocean";
import Spinner from "../Spinner";

interface IAssetsState {
	assets: Array<any>
}

interface IAssetsProps {
	account: string
	ocean: any
	graphqlClient: any
	owned: boolean
}

export default class Assets extends React.Component<IAssetsProps, IAssetsState> {

	state = {
		assets: []
	}

	componentDidMount = async () => {
		const { account, ocean, graphqlClient, owned } = this.props;
		// TODO: handle consumedAssets
		const fetchAssets = owned ? getUserAssets:getUserAssets;
		const assets = await fetchAssets(ocean, account, graphqlClient);
		this.setState({ assets });
	}

	render() {
		const { assets } = this.state
		return (
			<>
				{assets.length == 0 ? (
					<Spinner message="Getting Assets..." />
				):(
	                <>
	                  	{assets
	                      	.map((asset: any) => {
	                          	const { attributes } = asset.findServiceByType ? asset.findServiceByType('metadata') : asset
	                          	const { main } = attributes
	                          	return (
		                            <article className="assetList">
		                              	<a href={`/asset/${asset.id}`} target="_blank">
		                              		<div>
				                              	<div>{main.name}</div>
				                              	<div
				                              		className="date"
				                              		title={`Published on ${main.datePublished}`}>
			                              			{moment(main.datePublished, 'YYYYMMDD').fromNow()}
			                              		</div>
		                              		</div>
		                              	</a>
		                            </article>
	                          	)
	                      	}
	                  	)}
	                </>
              	)}
            </>
		)
	}
}