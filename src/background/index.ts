import { onMessage, sendMessage } from 'webext-bridge/background'


// Sample code if using extensionpay.com
// import { extPay } from 'src/utils/payment/extPay'
// extPay.startBackground()

chrome.runtime.onInstalled.addListener(async (opt) => {
  // Check if reason is install or update. Eg: opt.reason === 'install' // If extension is installed.
  // opt.reason === 'update' // If extension is updated.
  if (opt.reason === "install") {
    chrome.tabs.create({
      active: true,
      // Open the setup page and append `?type=install` to the URL so frontend
      // can know if we need to show the install page or update page.
      url: chrome.runtime.getURL("src/ui/setup/index.html"),
    })

    return
  }

  if (opt.reason === "update") {
    chrome.tabs.create({
      active: true,
      url: chrome.runtime.getURL("src/ui/setup/index.html?type=update"),
    })

    return
  }
})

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
