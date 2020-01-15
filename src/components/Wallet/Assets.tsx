import * as React from "react";
import moment from "moment";
import { getUserAssets, getConsumedAssets } from "../../core/ocean";
import Spinner from "../Spinner";
import { DDO } from '@oceanprotocol/squid';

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

	public consumeAsset = async (ddo: DDO, index: number) =>
      new Promise<any>(async (resolve, reject) => {
		const { ocean } = this.props
        if (ocean) {
		  console.log(ddo);
		  const accounts = await ocean.accounts.list();
  		  const service = ddo.findServiceByType('access');

  		  const agreements = await ocean.keeper.conditions.accessSecretStoreCondition.getGrantedDidByConsumer(
  			  accounts[0].getId()
  		  );
  		  const agreement = agreements.find((element: any) => {
  			  return element.did === ddo.id
  		  });

  		  let agreementId;

  		  if (agreement) {
  			  ;({ agreementId } = agreement)
  		  } else {
  			  agreementId = await ocean.assets
  				.order(ddo.id, service.index, accounts[0]);
  		  }

  		  const path = await ocean.assets.consume(
  			  agreementId,
  			  ddo.id,
  			  service.index,
  			  accounts[0],
  			  '',
  			  index
  		  );
  		  resolve(path)
        } else {
          reject(new Error('You are not connected to the Marketplace Network'))
        }
      })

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
								console.log(attributes)
								if( attributes && attributes.main  ) {
									const { main } = attributes
									return ( main && (
										<a href={owned ? `/asset/${asset.id}` : '#'} onClick={ (event: any) => {
											if (!owned) {
													event.preventDefault()
													this.consumeAsset(asset, 0)
											}
										}} target="_blank">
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
