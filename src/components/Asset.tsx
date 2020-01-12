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

    return (
        <div>
            <div>Asset Details</div>
            {message && (
                <div>
                    {message}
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
