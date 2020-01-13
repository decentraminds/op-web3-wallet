import React from 'react'

const Asset = ({
    asset,
    message,
    confirm,
    onConfirm,
    onCancel,
}: {
    asset: any,
    message?: string
    confirm?: boolean
    onConfirm?: () => void
    onCancel?: () => void
}) => {

    console.log('Asset being displayed', asset)
    // const { attributes } = ddo.findServiceByType('metadata')
    const attributes = {"main":{"type":"dataset","name":"Fang's test file","dateCreated":"2019-04-23T17:50:45Z","datePublished":"2019-11-15T14:09:02Z","author":"Fang","license":"Public Domain","price":"0","files":[{"contentLength":"16","contentType":"text/csv","compression":"none","index":0}]},"curation":{"rating":0,"numVotes":0,"isListed":true},"additionalInformation":{"updateFrequency":null,"structuredMarkup":[],"description":"this is Fang's testing dataset","copyrightHolder":"Fang","categories":["Engineering"],"contentUrls":[],"checksum":"0aac19445b65cd8a41b8b0b599dd7a37"},"encryptedFiles":"0x45a7b7e6f7c0bc01161175175a2543744efbff347366f89cbea8be954f9ef28134c3a7fe2417a48ca2fdeb4714c1a679855288e048280ba41785cd1ea2c9e793460e97d18d4ae62803b48fab7cd33b12d74c1fc9e6a2726916b38e064e29d409e2b57cad82c0ce29c9c3712e796b5ccc1bffadc228e099b83ed79c29ebd227781eae2385af2230a6268997d77b38d296c30c7fe9681d4ff5"}
    const ddo = {"id": "did:op:4c3a7fe2417a48ca2fdeb4714c1a679855288e048280ba41785cd1ea"}

    return (
        <div className="wallet">
            <div className="content">
                <h2 className="title">Marketplace transaction</h2>
                <h3 className="subtitle">Asset Details</h3>
                <div className="specs">
                    <h4>{attributes.main.name}</h4>
                    <p className="description">{attributes.additionalInformation.description}</p>
                    <span className="floatLeft">Author: </span><span className="floatRight">{ attributes.main.author }</span>
                    <span className="floatLeft">Type: </span><span className="floatRight">{ attributes.main.type }</span>
                    <span className="floatLeft">License: </span><span className="floatRight">{ attributes.main.license }</span>
                    <span className="floatLeft">Price: </span><span className="floatRight">{ attributes.main.price }</span>
                    <span className="floatLeft doubleLine">DID: </span><span className="floatRight breakWord">{ ddo.id }</span>
                    <span className="floatLeft">Categories: </span><span className="floatRight">{ attributes.additionalInformation.categories.join(', ') }</span>
                    <span className="floatLeft">Files: </span><span className="floatRight">{attributes.main.files.length} data files</span>
                </div>
            </div>
            {message && (
                <div>
                    <b>{message}</b>
                </div>
            )}
            {confirm && onConfirm && (
                <div className="row">
                    <a className="wbtn" onClick={() => onConfirm()}>Confirm</a>
                    {onCancel && (<a className="wbtn" onClick={() => onCancel()}>Cancel</a>)}
                </div>
            )}
            {!confirm && onCancel && (<a className="wbtn" onClick={() => onCancel()}>Close</a>)}
        </div>
    )
}

export default Asset
