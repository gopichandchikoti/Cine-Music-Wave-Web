import { SiteFooter } from '../components/SiteFooter'
import { content as copy } from '../content.js'

const SOURCE_URL = 'https://github.com/gopichandchikoti/Cine-Music-Wave-Web#quick-start'

/** Shown where only the built client is hosted. Media and accounts live on the computer that runs the server. */
export function InterfaceOnlyPage() {
  return (
    <div className="legal-shell">
      <main className="legal-body" id="main">
        <h1>{copy.interfaceOnly.title}</h1>
        <p>{copy.interfaceOnly.whatItIs}</p>
        <p>{copy.interfaceOnly.howToTry}</p>
        <p>
          <a href={SOURCE_URL}>{copy.interfaceOnly.action}</a>
        </p>
        <SiteFooter />
      </main>
    </div>
  )
}
