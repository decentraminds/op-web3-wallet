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
						<h3>Datasets Owned</h3>
						<article className="assetList">
							<div className="row">
								<div className="twenty">Date</div>
								<div>Name</div>
								<div className="twenty">Datafiles</div>
								<div className="twenty">Type</div>
							</div>
	                  	{assets
	                      	.map((asset: any) => {
	                          	const { attributes } = asset.findServiceByType ? asset.findServiceByType('metadata') : asset
	                          	const { main } = attributes
	                          	return (
	                              	<a href={`/asset/${asset.id}`} target="_blank">
	                              		<div className="row">
											<div className="twenty">{moment(main.datePublished).format('DD/MM/YYYY')}</div>
			                              	<div>{main.name}</div>
											<div className="twenty">{main.files.length}</div>
											<div className="twenty">{main.type}</div>
	                              		</div>
	                              	</a>
	                          	)
	                      	}
	                  	)}
						</article>
	                </>
              	)}
            </>
		)
	}
}
