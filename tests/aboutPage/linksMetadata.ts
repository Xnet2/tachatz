type LinkTest = {
  name: string
  linkName: string
  expectedHref?: string
  expectedURL?: string | RegExp
  expectedHeading?: string
}

const linkTests: LinkTest[] = [
  {
    name: 'CC BY-SA license link',
    linkName: 'רישיון CC BY-SA',
    expectedHref: 'https://creativecommons.org/licenses/by-sa/4.0/',
  },
  {
    name: 'Creative Commons link',
    linkName: 'Creative Commons',
    expectedHref: 'https://creativecommons.org/',
  },
  {
    name: 'Open API link',
    linkName: 'Open API',
    expectedHref: 'https://open-bus-stride-api.hasadna.org.il/docs',
  },
]

export default linkTests
