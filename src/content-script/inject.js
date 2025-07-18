(function() {
  console.log('Extension: Override fetch and XHR')
  // intercept fetch
  // const origFetch = window.fetch
  // window.fetch = async function(...args) {
  //   const response = await origFetch.apply(this, args)
  //   if (args[0].includes('/blogger/v2')) {
  //     response.clone().text().then(body => {
  //       window.postMessage({ type: 'API_RESPONSE', url: args[0], body }, '*')
  //     })
  //   }
  //   return response
  // }

  // intercept XHR
  const origOpen = XMLHttpRequest.prototype.open
  const origSend = XMLHttpRequest.prototype.send
  XMLHttpRequest.prototype.open = function(method, url, ...rest) {
    this._url = url
    return origOpen.apply(this, [method, url, ...rest])
  }
  XMLHttpRequest.prototype.send = function(...args) {
    this.addEventListener('load', function() {
      const isBloggerList = this._url.includes('/blogger/v2')
      const isBuyerList = this._url.includes('/live/buyers')
      if (this._url && (isBloggerList || isBuyerList)) {
        try {
          const response = JSON.parse(this.responseText)
          if (response.success || response.code === 0) {
            const body = response.data[isBloggerList ? 'kols': 'distributor_info_list']
            console.log(body)
            window.postMessage({
              type: 'KOL_BATCH_RESPONSE',
              url: this._url,
              body,
            }, '*')
          }
        } catch (error) {
          console.error('Failed to parse response:', error)
        }
      }
      if (this._url && this._url.includes('/cooperator/user/blogger')) {
        try {
          const response = JSON.parse(this.responseText)
          if (response.success || response.code === 0) {
            window.postMessage({
              type: 'KOL_SINGLE_RESPONSE',
              url: this._url,
              body: response.data
            }, '*')
          }
        } catch (error) {
          console.error('Failed to parse response:', error)
        }
      }
    })
    return origSend.apply(this, args)
  }
})()