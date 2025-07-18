import { sendMessage, onMessage } from 'webext-bridge/content-script'
import "./index.css"
import { name } from "~/package.json"

const injectScript = document.createElement('script')
injectScript.src = chrome.runtime.getURL('src/content-script/inject.js')
injectScript.onload = () => injectScript.remove()
document.documentElement.appendChild(injectScript)

window.addEventListener('message', (event) => {
  if (['KOL_BATCH_RESPONSE', 'KOL_SINGLE_RESPONSE'].includes(event.data?.type)) {
    console.log(`Received message in content 1: ${event.data.type}`, event.data)
    const type = `${event.data.type}_FOR_BACKGROUND`
    sendMessage(
      type,
      { type, url: event.data.url, body: event.data.body }
    )
  }
})

const FOR_CONTENT_EVENTS = [
  'KOL_BATCH_RESPONSE_FOR_CONTENT',
  'KOL_SINGLE_RESPONSE_FOR_CONTENT',
]

FOR_CONTENT_EVENTS.forEach(eventName => {
  onMessage(eventName, ({ data }: { data: any }) => {
    console.log(`Received message in content 2: ${eventName}`, data)
    const iframe = document.querySelector('.crx-iframe') as HTMLIFrameElement
    if (iframe && iframe.contentWindow) {
      iframe.contentWindow.postMessage({
        type: `${eventName.split('_FOR_CONTENT')[0]}_FOR_IFRAME`,
        url: data.url,
        body: data.body
      }, '*')
    }
  })
})

const src = chrome.runtime.getURL("src/ui/content-script-iframe/index.html")

const iframe = new DOMParser().parseFromString(
  `<iframe class="crx-iframe ${name}" src="${src}" title="${name}"></iframe>`,
  "text/html",
).body.firstElementChild

if (iframe) {
  document.body?.append(iframe)
}

self.onerror = function (message, source, lineno, colno, error) {
  console.info("Error: " + message)
  console.info("Source: " + source)
  console.info("Line: " + lineno)
  console.info("Column: " + colno)
  console.info("Error object: " + error)
}

console.info("hello world from content-script")
