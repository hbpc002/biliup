import React, { useEffect, useState } from 'react'
import { fetcher, sendRequest, proxy } from '@/app/lib/api-streamer'
import { QRCodeSVG } from 'qrcode.react'
import { Notification, Spin, Typography } from '@douyinfe/semi-ui'

type QrcodeProps = {
  onSuccess: (e: string) => void
}

const Qrcode: React.FC<QrcodeProps> = ({ onSuccess }) => {
  const [url, setUrl] = useState('')
  useEffect(() => {
    // Create an instance.
    const controller = new AbortController()
    const signal = controller.signal
    // Register a listenr.
    signal.addEventListener('abort', () => {
      console.log('aborted!')
    })
      ; (async () => {
        let qrData = await fetcher('/v1/get_qrcode', undefined)
        if (qrData?.['data']?.['url']) {
          setUrl(qrData['data']['url'])
        } else {
          throw new Error('获取二维码失败')
        }
        console.log(qrData['data']['url'])
        let res = await proxy('/v1/login_by_qrcode', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify(qrData),
          signal: signal,
        })
        const data = await res.json()
        onSuccess(data['filename'])
      })().catch(e => {
        console.log(e)
        setUrl(e?.message || '请求失败')
        Notification.error({
          title: 'QRcode',
          content: <Typography.Paragraph style={{ maxWidth: 450 }}>{e.message}</Typography.Paragraph>,
          style: { width: 'min-content' },
        })
      })

    return () => {
      controller.abort('qrcode exit')
    }
  }, [onSuccess])
  if (url === '') {
    return <Spin />
  }

  if (!url || typeof url !== 'string' || !url.startsWith("http")) {
    return <> {url} </>
  }
  return (
    <div
      style={{
        marginTop: 30,
        marginLeft: 'auto',
        marginRight: 'auto',
        width: 'max-content',
      }}
    >
      <QRCodeSVG value={url} />
    </div>
  )
}

export default Qrcode
