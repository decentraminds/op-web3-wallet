import * as React from "react";
import Spinner from "../Spinner";
import BoxUtils from "../../core/3box";

interface IUnionState {
	unions: Array<any>,
	error: boolean
}

interface IUnionProps {
	account: string
	mkplId: string
}

export default class Union extends React.Component<IUnionProps, IUnionState> {

	state = {
		unions: [],
		error: false
	}

	componentDidMount = async () => {
		const { account, mkplId } = this.props;
		try {
			BoxUtils.getFollowingUnions(mkplId, account).then((unions: any) => {this.setState({ unions }); console.log('unions',unions)})
		} catch (error) {
			this.setState({error: true})
		}
	}

	render() {
		const { unions, error } = this.state
		return (
			<>
				{error && (<div><h3>ERROR: Please try again later</h3></div>)}
				{unions.length == 0 ? (
					<Spinner message="Getting Groups..." />
				):(
	                <>
						<h3>Data Unions</h3>
						<article className="unionList">
							<div className="row">
								<div>Name</div>
								<div>Industry</div>
							</div>
	                  	{unions
	                      	.map((union: any) => {
	                          	return (
                              		<div className="row">
										<div>{union.legalName.value}</div>
										<div>{union.knowsAbout.value}</div>
                              		</div>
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
