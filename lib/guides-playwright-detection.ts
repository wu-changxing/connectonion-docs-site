import type { Guide } from './guides'

const title = 'Playwright Detection: Why Your Automated Click Gets Blocked'

export const playwrightDetection: Guide = {
  slug: 'playwright-detection',
  title,
  seoTitle: title,
  description: 'A manual click works in the same browser. Check whether Playwright reached the button, what the page saw and how the server responded.',
  answer: 'A manual click can work in the same tab because the page changes between attempts. For example, a loading overlay may cover the Save button when the script runs and disappear by the time you reach for the mouse. A site can also restrict automated actions. To tell the difference, follow one click from the button to the server.',
  steps: [
    {
      name: 'Check whether Playwright reached the button',
      text: 'Start with the call log for `locator.click()`. Playwright [waits for the button](https://playwright.dev/docs/actionability) to be visible, stable, enabled and able to receive pointer events. If the log says another element intercepts the click, inspect the page at that moment. In a test of your own app, wait for the loading overlay to close before clicking Save.',
    },
    {
      name: 'Check what the page observed',
      text: 'A page can listen for pointer movement, a press, a release and the resulting [click event](https://developer.mozilla.org/en-US/docs/Web/API/Element/click_event). The order and timing of those events can differ between attempts. On your own page, use a breakpoint in the Save handler to see whether it ran and whether form validation stopped it.\n\nThe page can also read browser signals. For example, [navigator.webdriver](https://developer.mozilla.org/en-US/docs/Web/API/Navigator/webdriver) can indicate that automation controls the browser. Its value alone cannot explain a rejection. If it stayed the same for both clicks, look for what changed.',
    },
    {
      name: 'Find the Save request in the Network panel',
      text: 'If the handler ran, look for the request that saves the form. A redirect to sign-in points to a session problem. A 403 means the server refused the request, but the status alone does not tell you why. For an app you run, match the request ID to the server logs and check which permission or policy applied. For a third-party site that restricts automation, stop and ask about a supported API.',
    },
    {
      name: 'Check which browser profile holds the login',
      text: 'Two windows of the same browser can use different profiles. If a browser automation tool opens a sign-in page, check which profile you signed into. For example, [co browser](/cli/browser-command) lets you select [WTF Browser](https://browser.openonion.ai) with `--engine wtf`. It has its own profile, so a login in system Chrome does not carry over automatically.',
    },
  ],
  faq: [
    ['Does a successful Playwright click mean the form was saved?', 'No. Check for a confirmation from the app, then reload the record and verify the saved value.'],
    ['Will switching browser engines reduce blocks?', 'We have no benchmark showing that WTF Browser reduces block rates. A signed-in session still has to follow the site’s access rules.'],
  ],
  related: [
    ['co browser command reference', '/cli/browser-command'],
    ['How to give an AI agent a logged-in browser', '/guides/ai-agent-browser'],
  ],
  keywords: ['Playwright detection', 'Playwright click blocked', 'browser automation tool', 'navigator.webdriver', 'co browser', 'WTF Browser'],
  updated: '2026-12-28',
  checked: 'Browser profile and engine details checked against the co browser reference.',
}
