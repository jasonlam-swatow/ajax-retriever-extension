import { onMessage, sendMessage } from 'webext-bridge/background'


// Sample code if using extensionpay.com
// import { extPay } from 'src/utils/payment/extPay'
// extPay.startBackground()



// chrome.runtime.onMessage.addListener((msg, sender, sendResponse) => {
//   const suffix = '_FOR_BACKGROUND'
//   if (msg.type.endsWith(suffix)) {
//     if (sender.tab?.id) {
//       chrome.tabs.sendMessage(sender.tab.id!, {
//         type: `${msg.type.split(suffix)[0]}_FOR_CONTENT`,
//         url: msg.url,
//         body: msg.body
//       })
//     }
//   }
//   return true
// })

const FOR_CONTENT_EVENTS = [
  'KOL_BATCH_RESPONSE_FOR_BACKGROUND',
  'KOL_SINGLE_RESPONSE_FOR_BACKGROUND',
]

FOR_CONTENT_EVENTS.forEach(eventName => {
  onMessage(eventName, async (msg) => {
    console.log(`Received message in background: ${eventName}`, msg.data)
    if (msg.sender.tabId) {
      const type = `${eventName.split('_FOR_BACKGROUND')[0]}_FOR_CONTENT`
      await sendMessage(
        type,
        { type, url: msg.data.url, body: msg.data.body },
        { context: 'content-script', tabId: msg.sender.tabId }
      )
    }
  })
})

self.onerror = function (message, source, lineno, colno, error) {
  console.info("Error: " + message)
  console.info("Source: " + source)
  console.info("Line: " + lineno)
  console.info("Column: " + colno)
  console.info("Error object: " + error)
}

console.info("hello world from background")

export {}
